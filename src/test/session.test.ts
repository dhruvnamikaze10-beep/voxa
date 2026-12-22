import { describe, expect, it } from 'vitest';
import { COURSE_LIST } from '../data/courses';
import { allLessons } from '../lib/course';
import { answerKind, buildSession, cloze, gradeExercise, recallForms } from '../lib/session';
import type { ClozeExercise, Exercise } from '../types';

const ctx = { srs: {}, completed: {}, speakingAllowed: true };

describe('cloze (fill the gap)', () => {
  for (const course of COURSE_LIST) {
    it(`${course.name}: every gap rebuilds the original sentence and accepts its answer`, () => {
      const words = allLessons(course).flatMap((l) => l.words);
      let built = 0;
      for (const lesson of allLessons(course)) {
        for (const s of lesson.sentences) {
          const ex = cloze(course, s, words);
          if (!ex) continue;
          built++;
          const original = course.script === 'japanese' ? (s.tokens?.join('') ?? s.text) : s.text;
          expect(ex.before + ex.answer + ex.after).toBe(original);
          expect(gradeExercise(ex, ex.answer, course).correct).toBe(true);
          expect(gradeExercise(ex, 'zzzz', course).correct).toBe(false);
          if (ex.choices) {
            expect(ex.choices).toHaveLength(4);
            expect(ex.choices).toContain(ex.answer);
            expect(new Set(ex.choices).size).toBe(4);
          }
        }
      }
      const total = allLessons(course).reduce((n, l) => n + l.sentences.length, 0);
      expect(built / total).toBeGreaterThan(0.9);
    });
  }

  it('shows the full sentence as the correct answer', () => {
    const course = COURSE_LIST[0];
    const s = allLessons(course)[0].sentences[0];
    const ex = cloze(course, s, allLessons(course)[0].words) as ClozeExercise;
    expect(gradeExercise(ex, 'nope', course).correctAnswer).toBe(s.text);
  });
});

describe('recall forms', () => {
  it('accepts a noun without its article', () => {
    const es = COURSE_LIST.find((c) => c.id === 'es')!;
    expect(recallForms(es, { text: 'el agua' })).toEqual(['el agua', 'agua']);
    const fr = COURSE_LIST.find((c) => c.id === 'fr')!;
    expect(recallForms(fr, { text: "l'eau" })).toContain('eau');
    const ja = COURSE_LIST.find((c) => c.id === 'ja')!;
    expect(recallForms(ja, { text: 'みず' })).toEqual(['みず']);
  });
});

describe('sessions', () => {
  for (const course of COURSE_LIST) {
    it(`${course.name}: lessons include production practice`, () => {
      const lesson = allLessons(course)[0];
      const session = buildSession('lesson', course, ctx, lesson.id)!;
      expect(session).toBeTruthy();
      const kinds = session.exercises.map((e) => e.kind);
      expect(kinds).toContain('cloze');
      const produced = session.exercises.filter((e) => answerKind(e) === 'produced').length;
      expect(produced).toBeGreaterThanOrEqual(4);
    });
  }

  it('classifies recognition and production', () => {
    const base = { id: 'x', itemIds: [] };
    expect(answerKind({ ...base, kind: 'match-pairs', pairs: [] } as Exercise)).toBe('recognised');
    expect(answerKind({ ...base, kind: 'speak', text: 'a', translation: 'a', accepted: ['a'] } as Exercise)).toBe('produced');
  });
});
