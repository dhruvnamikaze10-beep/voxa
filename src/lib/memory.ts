// "Is it sticking?" — learning measures computed on the device from FSRS state.

import type { CourseProgress } from '../store/state';
import { isLongTerm, retrievability } from './srs';

export interface MemorySummary {
  /** Items reviewed at least once. */
  learned: number;
  /** Items whose memory lasts 3+ weeks (FSRS stability ≥ 21 days). */
  longTerm: number;
  /** Average chance (0–1) of recalling a learned item right now. */
  recallNow: number;
  /** Delayed-recall checks: answers 7+ days after the previous review. */
  recall7: { n: number; ok: number };
  recall30: { n: number; ok: number };
  /** Share (0–1) of answers that were typed, built or spoken. */
  producedShare: number;
  answers: number;
}

/** Fewest delayed checks before a percentage is shown. */
export const MIN_CHECKS = 5;

export function memorySummary(progress: CourseProgress, now = Date.now()): MemorySummary {
  let learned = 0;
  let longTerm = 0;
  let rSum = 0;
  for (const e of Object.values(progress.srs)) {
    if (!e.last) continue;
    learned++;
    if (isLongTerm(e)) longTerm++;
    rSum += retrievability(e, now);
  }
  const { produced, recognised, recall7, recall30 } = progress.memory;
  const answers = produced + recognised;
  return {
    learned,
    longTerm,
    recallNow: learned ? rSum / learned : 0,
    recall7,
    recall30,
    producedShare: answers ? produced / answers : 0,
    answers,
  };
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;
