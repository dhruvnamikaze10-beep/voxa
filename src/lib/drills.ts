// Pure helpers for the practice drills (sound training, shadowing, stories, missions).

import type { ClipVoice } from './clipKey';
import type { Course, CourseExtras, SoundContrast, Story } from '../types';
import { shuffle } from './text';
import { allLessons } from './course';

export interface SoundTrial {
  /** Which set of the contrast. */
  set: number;
  /** Index (label) of the word that is played. */
  answer: number;
  /** Who says it. */
  voice: ClipVoice;
}

/**
 * A round of minimal-pair trials: every label is the answer equally often, sets and
 * voices rotate, and the same set never comes twice in a row when there is a choice.
 */
export function soundTrials(contrast: SoundContrast, voices: readonly ClipVoice[], n = 12): SoundTrial[] {
  const labels = contrast.labels.length;
  const sets = contrast.sets.length;
  const vs = voices.length ? voices : (['main'] as ClipVoice[]);
  const setOrder = shuffle([...Array(sets).keys()]);
  const voiceOrder = shuffle([...vs]);
  const trials: SoundTrial[] = [];
  for (let i = 0; i < n; i++) {
    trials.push({ set: setOrder[i % sets], answer: i % labels, voice: voiceOrder[i % voiceOrder.length] });
  }
  const mixed = shuffle(trials);
  // Break up back-to-back repeats of the same set.
  for (let i = 1; i < mixed.length; i++) {
    if (mixed[i].set !== mixed[i - 1].set) continue;
    const j = mixed.findIndex((t, k) => k > i && t.set !== mixed[i - 1].set && (k + 1 >= mixed.length || mixed[k + 1].set !== mixed[i].set));
    if (j > 0) [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

/** Stories the learner can read: a story unlocks once its unit's first lesson is done. */
export function storyUnlocked(course: Course, story: Story, completed: Record<string, unknown>): boolean {
  const unit = course.units.find((u) => u.id === story.unitId);
  const first = unit?.lessons[0];
  return Boolean(first && completed[first.id]);
}

/** Map of target-language word → English meaning, for tap-to-gloss in stories. */
export function glossary(course: Course): Map<string, string> {
  const map = new Map<string, string>();
  const key = (s: string) => s.normalize('NFC').toLowerCase().replace(/[.,!?;:¿¡"«»“”…。、！？]/g, '').trim();
  for (const l of allLessons(course)) {
    for (const w of l.words) {
      for (const t of [w.text, ...(w.altTexts ?? [])]) {
        if (!map.has(key(t))) map.set(key(t), w.translation);
        // Also the noun without an article ("el agua" → "agua").
        const parts = t.split(/\s+/);
        if (parts.length === 2 && !map.has(key(parts[1]))) map.set(key(parts[1]), w.translation);
      }
    }
  }
  return map;
}

export function lookupGloss(map: Map<string, string>, token: string): string | undefined {
  const k = token.normalize('NFC').toLowerCase().replace(/[.,!?;:¿¡"«»“”…。、！？]/g, '').trim();
  return map.get(k);
}

/** Missions a learner can try: the unit's guided Talk has been completed once. */
export function missionUnlocked(unitId: string, completed: Record<string, unknown>): boolean {
  return Boolean(completed[`${unitId}:talk`]);
}

export const hasExtras = (x: CourseExtras | undefined): x is CourseExtras => Boolean(x);
