// Validate src/data/extras/<lang>.ts against its course.
// Usage: npx --yes tsx scripts/validate-extras.ts [lang ...]   (no args = all six)

import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import type { Course, CourseExtras, LanguageCode } from '../src/types';

const LANGS: LanguageCode[] = ['es', 'fr', 'de', 'it', 'ja', 'ko'];
const NAMES: Record<LanguageCode, string> = { es: 'spanish', fr: 'french', de: 'german', it: 'italian', ja: 'japanese', ko: 'korean' };

const norm = (s: string) => s.normalize('NFC').trim().toLowerCase();

async function load<T>(file: string, exportName: string): Promise<T> {
  const mod = (await import(pathToFileURL(path.resolve(file)).href)) as Record<string, unknown>;
  const v = mod[exportName];
  if (!v) throw new Error(`${file} must export \`${exportName}\``);
  return v as T;
}

async function check(lang: LanguageCode): Promise<string[]> {
  const errs: string[] = [];
  const file = `src/data/extras/${lang}.ts`;
  if (!fs.existsSync(file)) return [`${file} does not exist`];
  const course = await load<Course>(`src/data/courses/${lang}.ts`, NAMES[lang]);
  const extras = await load<CourseExtras>(file, `${NAMES[lang]}Extras`);
  const needRoman = lang === 'ja' || lang === 'ko';

  // Missions
  for (const unit of course.units) {
    const m = extras.missions[unit.id];
    if (!m) {
      errs.push(`missions: no mission for unit ${unit.id}`);
      continue;
    }
    const you = unit.dialogue.turns.filter((t) => t.speaker === 'you');
    if (!/^I can /.test(m.canDo)) errs.push(`missions.${unit.id}: canDo must start with "I can "`);
    if (m.intents.length !== you.length) errs.push(`missions.${unit.id}: ${m.intents.length} intents but the dialogue has ${you.length} 'you' turns`);
    m.intents.forEach((intent, i) => {
      if (!intent.trim()) errs.push(`missions.${unit.id}.intents[${i}] is empty`);
      if (intent.length > 70) errs.push(`missions.${unit.id}.intents[${i}] is longer than 70 characters`);
      const t = you[i];
      if (t && norm(intent).replace(/[.!?]$/, '') === norm(t.translation).replace(/[.!?]$/, '')) {
        errs.push(`missions.${unit.id}.intents[${i}] just repeats the translation; describe the goal instead`);
      }
    });
  }
  for (const id of Object.keys(extras.missions)) {
    if (!course.units.some((u) => u.id === id)) errs.push(`missions: unknown unit id ${id}`);
  }

  // Stories
  const storyIds = new Set<string>();
  const storyUnits = new Set<string>();
  extras.stories.forEach((s, si) => {
    const at = `stories[${si}] (${s.id})`;
    if (!new RegExp(`^${lang}-st-\\d+$`).test(s.id)) errs.push(`${at}: id must look like ${lang}-st-1`);
    if (storyIds.has(s.id)) errs.push(`${at}: duplicate id`);
    storyIds.add(s.id);
    if (!course.units.some((u) => u.id === s.unitId)) errs.push(`${at}: unknown unitId ${s.unitId}`);
    storyUnits.add(s.unitId);
    if (!s.title.trim() || !s.emoji.trim()) errs.push(`${at}: title and emoji are required`);
    if (s.lines.length < 6 || s.lines.length > 10) errs.push(`${at}: needs 6–10 lines, has ${s.lines.length}`);
    s.lines.forEach((l, li) => {
      if (!l.text.trim() || !l.translation.trim()) errs.push(`${at}.lines[${li}]: text and translation are required`);
      if (needRoman && !l.romanization) errs.push(`${at}.lines[${li}]: romanization is required`);
      if (lang === 'ja') {
        if (!l.tokens?.length) errs.push(`${at}.lines[${li}]: tokens are required for Japanese`);
        else if (l.tokens.join('') !== l.text.replace(/\s/g, '')) errs.push(`${at}.lines[${li}]: tokens joined ("${l.tokens.join('')}") must equal text without spaces`);
      }
      if (l.text.length > 90) errs.push(`${at}.lines[${li}]: line is too long for a beginner (max 90 characters)`);
    });
    if (s.questions.length < 2 || s.questions.length > 3) errs.push(`${at}: needs 2–3 questions`);
    s.questions.forEach((q, qi) => {
      if (q.choices.length !== 3) errs.push(`${at}.questions[${qi}]: needs exactly 3 choices`);
      if (!q.choices.includes(q.answer)) errs.push(`${at}.questions[${qi}]: answer must be one of the choices`);
      if (new Set(q.choices.map(norm)).size !== q.choices.length) errs.push(`${at}.questions[${qi}]: duplicate choices`);
    });
  });
  for (const unit of course.units) if (!storyUnits.has(unit.id)) errs.push(`stories: no story for unit ${unit.id}`);

  // Sounds
  if (extras.sounds.length < 4 || extras.sounds.length > 6) errs.push(`sounds: needs 4–6 contrasts, has ${extras.sounds.length}`);
  const soundIds = new Set<string>();
  extras.sounds.forEach((c, ci) => {
    const at = `sounds[${ci}] (${c.id})`;
    if (!new RegExp(`^${lang}-snd-\\d+$`).test(c.id)) errs.push(`${at}: id must look like ${lang}-snd-1`);
    if (soundIds.has(c.id)) errs.push(`${at}: duplicate id`);
    soundIds.add(c.id);
    if (c.labels.length < 2 || c.labels.length > 3) errs.push(`${at}: needs 2 or 3 labels`);
    if (c.tip.length > 220) errs.push(`${at}: tip is longer than 220 characters`);
    if (c.sets.length < 4 || c.sets.length > 6) errs.push(`${at}: needs 4–6 sets, has ${c.sets.length}`);
    c.sets.forEach((set, si) => {
      if (set.length !== c.labels.length) errs.push(`${at}.sets[${si}]: needs ${c.labels.length} words (one per label), has ${set.length}`);
      if (new Set(set.map((w) => norm(w.text))).size !== set.length) errs.push(`${at}.sets[${si}]: words in a set must differ`);
      set.forEach((w, wi) => {
        if (!w.text.trim() || !w.meaning.trim()) errs.push(`${at}.sets[${si}][${wi}]: text and meaning are required`);
        if (needRoman && !w.romanization) errs.push(`${at}.sets[${si}][${wi}]: romanization is required`);
      });
    });
  });
  return errs;
}

const langs = (process.argv.slice(2) as LanguageCode[]).filter((l) => LANGS.includes(l));
let failed = false;
for (const lang of langs.length ? langs : LANGS) {
  try {
    const errs = await check(lang);
    if (errs.length) {
      failed = true;
      console.log(`✗ ${lang}: ${errs.length} problem(s)`);
      for (const e of errs) console.log(`   - ${e}`);
    } else console.log(`✓ ${lang}: extras OK`);
  } catch (e) {
    failed = true;
    console.log(`✗ ${lang}: ${(e as Error).message}`);
  }
}
process.exit(failed ? 1 : 0);
