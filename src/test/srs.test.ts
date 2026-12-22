import { describe, expect, it } from 'vitest';
import { DAY_MS } from '../lib/date';
import { countDue, newEntry, pickForReview, retrievability, review, strength, upgradeEntry, type SrsEntry } from '../lib/srs';

const T0 = Date.UTC(2026, 0, 1, 9);

describe('FSRS scheduling', () => {
  it('schedules a new item further out when it was produced than when it was only recognised', () => {
    const produced = review(undefined, true, 'produced', T0);
    const recognised = review(undefined, true, 'recognised', T0);
    expect(produced.due).toBeGreaterThan(recognised.due);
    expect(produced.due).toBeGreaterThanOrEqual(T0 + DAY_MS);
    expect(produced.s).toBeGreaterThan(recognised.s);
  });

  it('brings a missed item back within a day', () => {
    const missed = review(undefined, false, 'produced', T0);
    expect(missed.due - T0).toBeLessThanOrEqual(DAY_MS);
    expect(missed.correct).toBe(0);
    expect(missed.seen).toBe(1);
  });

  it('grows the interval with each on-time correct review', () => {
    let e: SrsEntry | undefined;
    let t = T0;
    const gaps: number[] = [];
    for (let i = 0; i < 5; i++) {
      e = review(e, true, 'produced', t);
      gaps.push(e.due - t);
      t = e.due;
    }
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
  });

  it('weakens memory after a lapse', () => {
    let e = review(undefined, true, 'produced', T0);
    e = review(e, true, 'produced', e.due);
    const before = e.s;
    e = review(e, false, 'produced', e.due);
    expect(e.s).toBeLessThan(before);
    expect(e.lapses).toBe(1);
  });

  it('does not let cramming on the same day inflate memory much', () => {
    const first = review(undefined, true, 'produced', T0);
    let e = first;
    for (let i = 1; i <= 5; i++) e = review(e, true, 'produced', T0 + i * 60_000);
    expect(e.s).toBeLessThan(first.s * 3);
  });

  it('reports ~90% recall one stability-interval after a review', () => {
    const e = review(undefined, true, 'produced', T0);
    expect(retrievability(e, T0)).toBeCloseTo(1, 5);
    expect(retrievability(e, T0 + e.s * DAY_MS)).toBeCloseTo(0.9, 2);
    expect(strength(e, T0)).toBeGreaterThan(0);
    expect(strength(undefined, T0)).toBe(0);
  });
});

describe('upgrading old Leitner saves', () => {
  const old = { box: 3, due: T0 + 5 * DAY_MS, seen: 6, correct: 5, lastSeen: T0 - 2 * DAY_MS };

  it('keeps the old due date and history', () => {
    const e = upgradeEntry(old);
    expect(e.due).toBe(old.due);
    expect(e.seen).toBe(6);
    expect(e.correct).toBe(5);
    expect(e.last).toBe(old.lastSeen);
    expect(e.s).toBe(7);
    expect(e.d).toBeGreaterThanOrEqual(1);
    expect(e.d).toBeLessThanOrEqual(10);
  });

  it('is safe to run twice', () => {
    const once = upgradeEntry(old);
    expect(upgradeEntry(once)).toEqual(once);
  });

  it('survives junk', () => {
    for (const junk of [null, undefined, 42, 'x', {}, { box: 'a', seen: -3 }]) {
      const e = upgradeEntry(junk);
      expect(Number.isFinite(e.due)).toBe(true);
      expect(e.seen).toBeGreaterThanOrEqual(0);
      expect(() => review(e, true, 'produced', T0)).not.toThrow();
    }
  });

  it('treats a never-answered old entry as new', () => {
    const e = upgradeEntry({ box: 0, due: T0, seen: 0, correct: 0, lastSeen: T0 });
    expect(e.s).toBe(0);
    expect(e.last).toBe(0);
  });
});

describe('picking reviews', () => {
  it('puts due items first, most forgotten first, and counts them', () => {
    const fresh = review(undefined, true, 'produced', T0);
    const srs: Record<string, SrsEntry> = {
      later: { ...fresh, due: T0 + 10 * DAY_MS },
      dueA: { ...fresh, due: T0 - DAY_MS, last: T0 - 3 * DAY_MS },
      dueB: { ...fresh, due: T0 - DAY_MS, last: T0 - 30 * DAY_MS },
    };
    expect(pickForReview(srs, ['later', 'dueA', 'dueB'], 3, T0)).toEqual(['dueB', 'dueA', 'later']);
    expect(countDue(srs, ['later', 'dueA', 'dueB'], T0)).toBe(2);
    expect(pickForReview(srs, ['later', 'unseen'], 1, T0)).toEqual(['unseen']);
    expect(newEntry(T0).st).toBe(0);
  });
});

describe('what a review session serves', () => {
  const now = Date.UTC(2026, 0, 10, 9);
  const entry = (due: number, s: number, last: number): SrsEntry => ({
    due, s, d: 5, st: 2, sd: s, last, reps: 2, lapses: 0, seen: 2, correct: 2, lastSeen: last,
  });

  it('puts due items (most forgotten first) before never-reviewed ones, then the rest', () => {
    const srs = {
      fresh: entry(now + 5 * DAY_MS, 5, now),
      overdue: entry(now - 8 * DAY_MS, 2, now - 10 * DAY_MS),
      due: entry(now - 1, 2, now - 2 * DAY_MS),
    };
    expect(pickForReview(srs, ['new1', 'fresh', 'due', 'new2', 'overdue'], 5, now)).toEqual(['overdue', 'due', 'new1', 'new2', 'fresh']);
  });

  it('spends the session on due items, so the due count goes down', () => {
    const srs = { a: entry(now - 1, 2, now - 2 * DAY_MS), b: entry(now - 1, 2, now - 2 * DAY_MS) };
    const picked = pickForReview(srs, ['n1', 'n2', 'n3', 'a', 'b'], 2, now);
    expect(countDue(srs, picked, now)).toBe(2);
  });
});
