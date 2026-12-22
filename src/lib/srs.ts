// Spaced repetition with FSRS (Free Spaced Repetition Scheduler, via ts-fsrs).
//
// Each word/sentence/letter has a memory state: stability (days until recall drops to
// 90%) and difficulty (1–10). Answers are graded:
//   wrong                          → Again (memory weakens, comes back soon)
//   right, but only recognised     → Hard  (small step: picking from options is easy)
//   right, produced from memory    → Good  (typed, built or spoken: the real test)
// so long intervals are earned by producing language, not by tapping the right card.

import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs';
import { DAY_MS } from './date';

export interface SrsEntry {
  /** Epoch ms when the item is next due for review. */
  due: number;
  /** FSRS stability in days (time until recall probability falls to 90%). */
  s: number;
  /** FSRS difficulty, 1 (easy) – 10 (hard). */
  d: number;
  /** FSRS state: 0 new, 1 learning, 2 review, 3 relearning. */
  st: number;
  /** Days the last review scheduled. */
  sd: number;
  /** Epoch ms of the last review (0 = never). */
  last: number;
  reps: number;
  lapses: number;
  seen: number;
  correct: number;
  /** Same as `last`; kept for older code and backups. */
  lastSeen: number;
}

/** How an answer was given. */
export type AnswerKind = 'recognised' | 'produced';

/** Stability (days) at which an item counts as "in long-term memory". */
export const LONG_TERM_DAYS = 21;
/** A review this long after the previous one counts as a delayed-recall check. */
export const RECALL_CHECK_DAYS = 7;

const scheduler = fsrs({
  request_retention: 0.9,
  maximum_interval: 365,
  enable_fuzz: false,
  // Lessons already repeat items within a session; FSRS handles days, not minutes.
  enable_short_term: false,
});

export function newEntry(now = Date.now()): SrsEntry {
  return { due: now, s: 0, d: 0, st: State.New, sd: 0, last: 0, reps: 0, lapses: 0, seen: 0, correct: 0, lastSeen: 0 };
}

function toCard(e: SrsEntry, now: number): Card {
  if (e.st === State.New || e.s <= 0) return createEmptyCard(new Date(now));
  return {
    due: new Date(e.due),
    stability: e.s,
    difficulty: e.d,
    elapsed_days: e.last ? Math.max(0, Math.floor((now - e.last) / DAY_MS)) : 0,
    scheduled_days: e.sd,
    learning_steps: 0,
    reps: e.reps,
    lapses: e.lapses,
    state: e.st as State,
    last_review: e.last ? new Date(e.last) : undefined,
  };
}

export function gradeFor(correct: boolean, kind: AnswerKind): Grade {
  if (!correct) return Rating.Again;
  return kind === 'produced' ? Rating.Good : Rating.Hard;
}

/** Return the entry after an answer. */
export function review(entry: SrsEntry | undefined, correct: boolean, kind: AnswerKind = 'produced', now = Date.now()): SrsEntry {
  const e = entry ? upgradeEntry(entry) : newEntry(now);
  const card = scheduler.next(toCard(e, now), new Date(now), gradeFor(correct, kind)).card;
  return {
    due: card.due.getTime(),
    s: card.stability,
    d: card.difficulty,
    st: card.state,
    sd: card.scheduled_days,
    last: now,
    reps: card.reps,
    lapses: card.lapses,
    seen: e.seen + 1,
    correct: e.correct + (correct ? 1 : 0),
    lastSeen: now,
  };
}

/** Probability (0–1) the learner can recall the item right now. */
export function retrievability(entry: SrsEntry | undefined, now = Date.now()): number {
  if (!entry || !entry.last || entry.s <= 0) return 0;
  const days = Math.max(0, (now - entry.last) / DAY_MS);
  return scheduler.forgetting_curve(days, entry.s);
}

/** Days since the item was last reviewed (Infinity if never). */
export function daysSinceReview(entry: SrsEntry | undefined, now = Date.now()): number {
  return entry?.last ? (now - entry.last) / DAY_MS : Infinity;
}

/**
 * 0–1 strength for UI meters: how long the memory lasts (stability, full at ~2 months)
 * times how much of it is left today (retrievability).
 */
export function strength(entry: SrsEntry | undefined, now = Date.now()): number {
  if (!entry || entry.s <= 0) return 0;
  const lasting = Math.min(1, Math.log1p(entry.s) / Math.log1p(60));
  return Math.max(0, Math.min(1, lasting * retrievability(entry, now)));
}

export function isLongTerm(entry: SrsEntry | undefined): boolean {
  return Boolean(entry && entry.s >= LONG_TERM_DAYS);
}

/**
 * Pick up to `n` item ids to review: due items first (the most forgotten first), then
 * items never reviewed, then the weakest. `candidates` restricts to items the learner has met.
 */
export function pickForReview(
  srs: Record<string, SrsEntry>,
  candidates: string[],
  n: number,
  now = Date.now(),
): string[] {
  const scored = candidates.map((id) => {
    const e = srs[id];
    const due = !e || e.due <= now;
    return { id, due, isNew: !e, r: retrievability(e, now), s: e?.s ?? 0 };
  });
  scored.sort((a, b) => {
    if (a.due !== b.due) return a.due ? -1 : 1;
    if (a.isNew !== b.isNew) return a.isNew ? 1 : -1;
    if (a.due) return a.r - b.r;
    return a.s - b.s;
  });
  return scored.slice(0, n).map((x) => x.id);
}

export function countDue(srs: Record<string, SrsEntry>, candidates: string[], now = Date.now()): number {
  return candidates.reduce((acc, id) => acc + (srs[id] && srs[id].due <= now ? 1 : 0), 0);
}

// ─── Older saves ─────────────────────────────────────────────────────────────

/** Leitner box intervals the app used before FSRS (days), index = box. */
const LEITNER_DAYS = [0.4, 1, 3, 7, 16, 35];

/**
 * Convert an entry from the old Leitner-box format. The old due date is kept, so a
 * returning learner doesn't find everything due at once. Already-converted entries
 * (and anything unreadable) pass through safely.
 */
export function upgradeEntry(raw: unknown): SrsEntry {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SrsEntry> & { box?: number };
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  const seen = Math.max(0, num(r.seen, 0));
  const correct = Math.min(seen, Math.max(0, num(r.correct, 0)));
  const lastSeen = num(r.lastSeen, num(r.last, 0));
  if (typeof r.s === 'number' && typeof r.st === 'number') {
    return {
      due: num(r.due, Date.now()),
      s: Math.max(0, num(r.s, 0)),
      d: Math.min(10, Math.max(0, num(r.d, 0))),
      st: r.st,
      sd: Math.max(0, num(r.sd, 0)),
      last: num(r.last, lastSeen),
      reps: num(r.reps, seen),
      lapses: num(r.lapses, seen - correct),
      seen,
      correct,
      lastSeen,
    };
  }
  const box = Math.min(LEITNER_DAYS.length - 1, Math.max(0, Math.round(num(r.box, 0))));
  if (seen === 0) return { ...newEntry(num(r.due, Date.now())), due: num(r.due, Date.now()) };
  const accuracy = correct / seen;
  return {
    due: num(r.due, Date.now()),
    s: LEITNER_DAYS[box],
    d: Math.min(10, Math.max(1, 7 - 4 * accuracy)),
    st: State.Review,
    sd: Math.round(LEITNER_DAYS[box]),
    last: lastSeen,
    reps: seen,
    lapses: seen - correct,
    seen,
    correct,
    lastSeen,
  };
}
