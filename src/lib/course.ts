// Course helpers: flat learning path, node status, item lookup.

import type { AlphabetLesson, Course, Letter, Lesson, NodeStatus, PathNode, Sentence, Unit, Word } from '../types';

/** `unitId` of the alphabet section's path nodes. */
export const ALPHABET_UNIT = 'abc';

/**
 * The flat learning path for a course: the alphabet lessons first, then per unit:
 *   lesson 1 … lesson N → talk (voice conversation) → review (unit checkpoint)
 */
export function buildPath(course: Course): PathNode[] {
  const nodes: PathNode[] = [];
  for (const lesson of course.alphabet.lessons) {
    nodes.push({ id: lesson.id, kind: 'alphabet', unitId: ALPHABET_UNIT, unitIndex: -1, title: lesson.title, index: nodes.length });
  }
  course.units.forEach((unit, unitIndex) => {
    for (const lesson of unit.lessons) {
      nodes.push({ id: lesson.id, kind: 'lesson', unitId: unit.id, unitIndex, title: lesson.title, index: nodes.length });
    }
    nodes.push({ id: `${unit.id}:talk`, kind: 'talk', unitId: unit.id, unitIndex, title: unit.dialogue.title, index: nodes.length });
    nodes.push({ id: `${unit.id}:review`, kind: 'review', unitId: unit.id, unitIndex, title: `${unit.title} review`, index: nodes.length });
  });
  return nodes;
}

const pathCache = new WeakMap<Course, PathNode[]>();
export function getPath(course: Course): PathNode[] {
  let p = pathCache.get(course);
  if (!p) {
    p = buildPath(course);
    pathCache.set(course, p);
  }
  return p;
}

/** Sequential unlock: a node is available once every earlier node is completed. */
export function nodeStatus(course: Course, completed: Record<string, unknown>, nodeId: string): NodeStatus {
  const path = getPath(course);
  const idx = path.findIndex((n) => n.id === nodeId);
  if (idx < 0) return 'locked';
  if (completed[nodeId]) return 'completed';
  for (let i = 0; i < idx; i++) if (!completed[path[i].id]) return 'locked';
  return 'available';
}

/** The first node that isn't completed yet (the learner's current position). */
export function currentNode(course: Course, completed: Record<string, unknown>): PathNode | undefined {
  return getPath(course).find((n) => !completed[n.id]);
}

export function findNode(course: Course, nodeId: string): PathNode | undefined {
  return getPath(course).find((n) => n.id === nodeId);
}

export function findUnit(course: Course, unitId: string): Unit | undefined {
  return course.units.find((u) => u.id === unitId);
}

export function findLesson(course: Course, lessonId: string): { unit: Unit; lesson: Lesson; unitIndex: number; lessonIndex: number } | undefined {
  for (let ui = 0; ui < course.units.length; ui++) {
    const unit = course.units[ui];
    const li = unit.lessons.findIndex((l) => l.id === lessonId);
    if (li >= 0) return { unit, lesson: unit.lessons[li], unitIndex: ui, lessonIndex: li };
  }
  return undefined;
}

export interface ItemIndex {
  words: Map<string, Word>;
  sentences: Map<string, Sentence>;
  /** item id → lesson id it belongs to */
  lessonOf: Map<string, string>;
}

const indexCache = new WeakMap<Course, ItemIndex>();
export function getItemIndex(course: Course): ItemIndex {
  let idx = indexCache.get(course);
  if (idx) return idx;
  idx = { words: new Map(), sentences: new Map(), lessonOf: new Map() };
  for (const unit of course.units) {
    for (const lesson of unit.lessons) {
      for (const w of lesson.words) {
        idx.words.set(w.id, w);
        idx.lessonOf.set(w.id, lesson.id);
      }
      for (const s of lesson.sentences) {
        idx.sentences.set(s.id, s);
        idx.lessonOf.set(s.id, lesson.id);
      }
    }
  }
  indexCache.set(course, idx);
  return idx;
}

/** All lessons in path order. */
export function allLessons(course: Course): Lesson[] {
  return course.units.flatMap((u) => u.lessons);
}

/** Word & sentence ids from lessons the learner has completed. */
export function learnedItemIds(course: Course, completed: Record<string, unknown>): { words: string[]; sentences: string[] } {
  const words: string[] = [];
  const sentences: string[] = [];
  for (const lesson of allLessons(course)) {
    if (!completed[lesson.id]) continue;
    lesson.words.forEach((w) => words.push(w.id));
    lesson.sentences.forEach((s) => sentences.push(s.id));
  }
  return { words, sentences };
}

export function courseStats(course: Course): { units: number; lessons: number; words: number; sentences: number } {
  const lessons = allLessons(course);
  return {
    units: course.units.length,
    lessons: lessons.length,
    words: lessons.reduce((a, l) => a + l.words.length, 0),
    sentences: lessons.reduce((a, l) => a + l.sentences.length, 0),
  };
}

/** True when the learner can free-type the target language (latin scripts). */
export function canTypeTarget(course: Course): boolean {
  return course.script === 'latin';
}

/** True for scripts written without spaces (Japanese): compare with spaces removed. */
export function isSpaceless(course: Course): boolean {
  return course.script === 'japanese';
}

// ─── Alphabet ────────────────────────────────────────────────────────────────

export function findAlphabetLesson(course: Course, lessonId: string): { lesson: AlphabetLesson; index: number } | undefined {
  const index = course.alphabet.lessons.findIndex((l) => l.id === lessonId);
  return index >= 0 ? { lesson: course.alphabet.lessons[index], index } : undefined;
}

export function allLetters(course: Course): Letter[] {
  return course.alphabet.lessons.flatMap((l) => l.letters);
}

/** True once every alphabet lesson is completed (or was skipped). */
export function alphabetDone(course: Course, completed: Record<string, unknown>): boolean {
  return course.alphabet.lessons.every((l) => completed[l.id]);
}
