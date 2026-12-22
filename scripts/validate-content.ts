// Content validator. Run:  npx --yes tsx scripts/validate-content.ts [es fr de it ja]
// Checks schema/ID rules AND round-trips every generated exercise through the
// grader: the canonical answer must always be graded correct.

import type { Course, Exercise } from '../src/types';
import { buildSession, gradeExercise, type BuildContext } from '../src/lib/session';
import { scorePronunciation } from '../src/lib/speech';
import { tokenize } from '../src/lib/text';
import { getPath } from '../src/lib/course';

const loaders: Record<string, () => Promise<Course>> = {
  es: async () => (await import('../src/data/courses/es')).spanish,
  fr: async () => (await import('../src/data/courses/fr')).french,
  de: async () => (await import('../src/data/courses/de')).german,
  it: async () => (await import('../src/data/courses/it')).italian,
  ja: async () => (await import('../src/data/courses/ja')).japanese,
  ko: async () => (await import('../src/data/courses/ko')).korean,
};

const stripPunct = (s: string) => s.replace(/[\s。、！？「」・,.!?¿¡]/g, '');

function validateCourse(course: Course): string[] {
  const errors: string[] = [];
  const err = (m: string) => errors.push(`[${course.id}] ${m}`);
  const ids = new Set<string>();
  const uniq = (id: string, what: string) => {
    if (!id) err(`missing id on ${what}`);
    else if (ids.has(id)) err(`duplicate id "${id}" (${what})`);
    ids.add(id);
  };
  const ja = course.script === 'japanese';
  const needsRoman = course.script !== 'latin';

  if (course.units.length < 4) err(`expected ≥4 units, got ${course.units.length}`);
  for (const u of course.units) {
    uniq(u.id, 'unit');
    if (!u.title || !u.description) err(`unit ${u.id} missing title/description`);
    if (!u.tip?.body?.length || (u.tip.examples?.length ?? 0) < 2) err(`unit ${u.id} tip needs body + ≥2 examples`);
    if (u.lessons.length < 4) err(`unit ${u.id} expected ≥4 lessons`);
    const d = u.dialogue;
    if (!d || d.turns.length < 6 || d.turns.length > 10) err(`unit ${u.id} dialogue needs 6–10 turns`);
    else {
      if (d.turns[0].speaker !== 'coach') err(`unit ${u.id} dialogue must start with coach`);
      d.turns.forEach((t, i) => {
        if (i > 0 && t.speaker === d.turns[i - 1].speaker) err(`unit ${u.id} dialogue turn ${i} does not alternate`);
        if (!t.text || !t.translation) err(`unit ${u.id} dialogue turn ${i} missing text/translation`);
        if (needsRoman && !t.romanization) err(`unit ${u.id} dialogue turn ${i} missing romanization`);
        if (t.speaker === 'you') {
          const r = scorePronunciation([t.text], [t.text, ...(t.altTexts ?? [])], ja);
          if (!r.passed) err(`unit ${u.id} dialogue turn ${i} fails self-pronunciation check`);
        }
      });
    }
    for (const l of u.lessons) {
      uniq(l.id, 'lesson');
      if (l.words.length < 4 || l.words.length > 7) err(`lesson ${l.id} needs 4–7 words (has ${l.words.length})`);
      if (l.sentences.length < 4 || l.sentences.length > 6) err(`lesson ${l.id} needs 4–6 sentences (has ${l.sentences.length})`);
      for (const w of l.words) {
        uniq(w.id, `word in ${l.id}`);
        if (!w.text || !w.translation) err(`word ${w.id} missing text/translation`);
        if (needsRoman && !w.romanization) err(`word ${w.id} missing romanization`);
      }
      for (const s of l.sentences) {
        uniq(s.id, `sentence in ${l.id}`);
        if (!s.text || !s.translation) err(`sentence ${s.id} missing text/translation`);
        if (needsRoman && !s.romanization) err(`sentence ${s.id} missing romanization`);
        if (ja) {
          if (!s.tokens?.length) err(`sentence ${s.id} missing tokens`);
          else if (stripPunct(s.tokens.join('')) !== stripPunct(s.text))
            err(`sentence ${s.id} tokens "${s.tokens.join('|')}" don't rebuild text "${s.text}"`);
        } else if (s.tokens && s.tokens.join(' ') !== tokenize(s.text).join(' ')) {
          err(`sentence ${s.id} tokens don't match text`);
        }
        if (tokenize(s.translation).length > 12) err(`sentence ${s.id} English is too long for tiles`);
      }
    }
  }
  return errors;
}

/** The response a perfect learner would give. */
function perfectResponse(ex: Exercise, course: Course): string | null {
  switch (ex.kind) {
    case 'select-meaning':
      return ex.answer;
    case 'select-word':
      return ex.answerId;
    case 'translate-tiles':
    case 'listen-tiles': {
      const s = ex.sentence;
      const toEn = ex.kind === 'translate-tiles' && ex.direction === 'to-en';
      const correct = toEn ? tokenize(s.translation) : s.tokens?.length ? s.tokens : tokenize(s.text);
      const bag = [...ex.tiles];
      for (const t of correct) {
        const i = bag.indexOf(t);
        if (i < 0) return `__MISSING_TILE__${t}`;
        bag.splice(i, 1);
      }
      return correct.join(' ');
    }
    case 'type-translation':
    case 'listen-type':
      return ex.accepted[0];
    default:
      void course;
      return null;
  }
}

function roundTrip(course: Course): string[] {
  const errors: string[] = [];
  const completedAll: Record<string, unknown> = {};
  getPath(course).forEach((n) => (completedAll[n.id] = true));
  const contexts: BuildContext[] = [
    { srs: {}, completed: {}, speakingAllowed: true },
    { srs: {}, completed: completedAll, speakingAllowed: true },
  ];
  for (const ctx of contexts) {
    const sessions = [
      ...getPath(course)
        .filter((n) => n.kind !== 'talk')
        .map((n) => buildSession(n.kind === 'review' ? 'unit-review' : 'lesson', course, ctx, n.id)),
      ...(Object.keys(ctx.completed).length ? (['review', 'speak', 'listen'] as const).map((m) => buildSession(m, course, ctx)) : []),
    ];
    for (const s of sessions) {
      if (!s) {
        errors.push(`[${course.id}] a session failed to build`);
        continue;
      }
      if (s.exercises.length < 5) errors.push(`[${course.id}] session "${s.title}" has only ${s.exercises.length} exercises`);
      for (const ex of s.exercises) {
        if (ex.kind === 'speak') {
          const r = scorePronunciation([ex.text], ex.accepted, course.script === 'japanese');
          if (!r.passed) errors.push(`[${course.id}] speak "${ex.text}" fails self-check (${r.score})`);
          continue;
        }
        if (ex.kind === 'match-pairs') {
          if (ex.pairs.length < 3) errors.push(`[${course.id}] match-pairs too small`);
          continue;
        }
        if (ex.kind === 'select-meaning' && ex.choices.length < 2) errors.push(`[${course.id}] select-meaning "${ex.word.text}" has <2 choices`);
        if (ex.kind === 'select-word' && ex.choices.length < 2) errors.push(`[${course.id}] select-word "${ex.prompt}" has <2 choices`);
        const resp = perfectResponse(ex, course);
        if (resp === null) continue;
        if (resp.startsWith('__MISSING_TILE__')) {
          errors.push(`[${course.id}] ${ex.kind} ${ex.itemIds[0]} missing tile "${resp.slice(16)}"`);
          continue;
        }
        const g = gradeExercise(ex, resp, course);
        if (!g.correct) errors.push(`[${course.id}] ${ex.kind} ${ex.itemIds[0]}: perfect answer "${resp}" graded wrong`);
      }
    }
  }
  return errors;
}

async function main() {
  const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(loaders);
  let failed = false;
  for (const code of wanted) {
    const load = loaders[code];
    if (!load) {
      console.error(`unknown course ${code}`);
      failed = true;
      continue;
    }
    let course: Course;
    try {
      course = await load();
    } catch (e) {
      console.error(`[${code}] failed to load: ${(e as Error).message}`);
      failed = true;
      continue;
    }
    const errors = [...validateCourse(course), ...roundTrip(course)];
    const lessons = course.units.reduce((a, u) => a + u.lessons.length, 0);
    const words = course.units.reduce((a, u) => a + u.lessons.reduce((b, l) => b + l.words.length, 0), 0);
    if (errors.length) {
      failed = true;
      console.log(`✗ ${code}: ${errors.length} problem(s)`);
      [...new Set(errors)].slice(0, 60).forEach((e) => console.log('  ' + e));
    } else {
      console.log(`✓ ${code}: ${course.units.length} units, ${lessons} lessons, ${words} words — all checks pass`);
    }
  }
  process.exit(failed ? 1 : 0);
}

void main();
