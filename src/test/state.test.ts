import { afterEach, describe, expect, it, vi } from 'vitest';
import { DAY_MS } from '../lib/date';
import { initialState, migrate, reducer, type AppState } from '../store/state';

const T0 = Date.UTC(2026, 0, 10, 9);

function withCourse(): AppState {
  return reducer(initialState(T0), { type: 'onboard', name: 'Sam', course: 'es', dailyGoal: 20 });
}

afterEach(() => vi.useRealTimers());

describe('migrating saves', () => {
  it('converts Leitner reviews and fills new fields on an old save', () => {
    const old = {
      ...initialState(T0),
      onboarded: true,
      activeCourse: 'es',
      courses: {
        es: {
          completed: { 'es-u1-l1': { times: 1, bestAccuracy: 1, lastAt: T0 } },
          srs: { w1: { box: 2, due: T0 + DAY_MS, seen: 3, correct: 3, lastSeen: T0 - DAY_MS } },
          xp: 10,
          startedAt: T0,
        },
      },
    };
    const s = migrate(JSON.parse(JSON.stringify(old)));
    const es = s.courses.es!;
    expect(es.srs.w1.s).toBe(3);
    expect(es.srs.w1.due).toBe(T0 + DAY_MS);
    expect(es.memory).toEqual({ recall7: { n: 0, ok: 0 }, recall30: { n: 0, ok: 0 }, produced: 0, recognised: 0 });
    expect(es.sounds).toEqual({});
    expect(es.stories).toEqual({});
    expect(es.missions).toEqual({});
    expect(es.completed['es-abc-1']).toBeDefined();
    expect(migrate(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('ignores garbage', () => {
    expect(migrate(null).onboarded).toBe(false);
    expect(migrate({ version: 1, courses: { es: null, xx: {} } }).courses).toEqual({});
  });
});

describe('memory stats', () => {
  it('counts a delayed-recall check only when the item was last seen 7+ days ago', () => {
    vi.useFakeTimers();
    vi.setSystemTime(T0);
    let s = withCourse();
    s = reducer(s, { type: 'answer', itemIds: ['w1'], correct: true, kind: 'produced' });
    vi.setSystemTime(T0 + 2 * DAY_MS);
    s = reducer(s, { type: 'answer', itemIds: ['w1'], correct: true, kind: 'recognised' });
    expect(s.courses.es!.memory.recall7.n).toBe(0);
    vi.setSystemTime(T0 + 10 * DAY_MS);
    s = reducer(s, { type: 'answer', itemIds: ['w1'], correct: false, kind: 'produced' });
    const m = s.courses.es!.memory;
    expect(m.recall7).toEqual({ n: 1, ok: 0 });
    expect(m.recall30.n).toBe(0);
    expect(m.produced).toBe(2);
    expect(m.recognised).toBe(1);
  });

  it('records sound rounds, stories and missions', () => {
    let s = withCourse();
    s = reducer(s, { type: 'sound-round', contrastId: 'es-snd-1', trials: 10, correct: 7 });
    s = reducer(s, { type: 'sound-round', contrastId: 'es-snd-1', trials: 10, correct: 9 });
    s = reducer(s, { type: 'story-read', storyId: 'es-st-1' });
    s = reducer(s, { type: 'mission-done', unitId: 'es-u1', unaided: 0.5 });
    s = reducer(s, { type: 'mission-done', unitId: 'es-u1', unaided: 0.25 });
    const es = s.courses.es!;
    expect(es.sounds['es-snd-1']).toMatchObject({ trials: 20, correct: 16, best: 0.9 });
    expect(es.stories['es-st-1']).toBeGreaterThan(0);
    expect(es.missions['es-u1']).toBe(0.5);
  });
});
