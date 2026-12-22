import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, RECOVERY_KEY, STORAGE_KEY, clearSavedCopies, loadState, saveState, type KeyValueStore } from '../store/persist';
import { MAX_HEARTS, initialState, migrate, reducer, type AppState } from '../store/state';

const T0 = Date.UTC(2026, 0, 10, 9);
/** Stands in for a learner's key: the spare copy must never contain it. */
const PLACEHOLDER = 'placeholder-value';

/** In-memory localStorage; `limit` is the total number of characters it can hold. */
function fakeStorage(entries: Record<string, string> = {}, limit = Infinity): KeyValueStore & { data: Map<string, string> } {
  const data = new Map(Object.entries(entries));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => {
      const others = [...data].reduce((n, [key, val]) => n + (key === k ? 0 : val.length), 0);
      if (others + v.length > limit) throw new Error('QuotaExceededError');
      data.set(k, v);
    },
  };
}

function learner(xp = 120): AppState {
  const s = reducer(initialState(T0), { type: 'onboard', name: 'Sam', course: 'es', dailyGoal: 20 });
  return { ...s, totalXp: xp, settings: { ...s.settings, aiApiKey: PLACEHOLDER } };
}

describe('loading a save', () => {
  it('starts fresh, without a warning, when there is no save', () => {
    const { state, problem } = loadState(fakeStorage());
    expect(state.onboarded).toBe(false);
    expect(problem).toBeNull();
  });

  it('loads a good save and keeps a spare copy without the API key', () => {
    const store = fakeStorage({ [STORAGE_KEY]: JSON.stringify(learner()) });
    const { state, problem } = loadState(store);
    expect(problem).toBeNull();
    expect(state.totalXp).toBe(120);
    expect(state.settings.aiApiKey).toBe(PLACEHOLDER);
    expect(store.data.get(BACKUP_KEY)).toContain('"totalXp":120');
    expect(store.data.get(BACKUP_KEY)).not.toContain(PLACEHOLDER);
  });

  it.each([
    ['cut-off JSON', '{"version":1,"onboarded":true,"tot'],
    ['a save from a newer app version', '{"version":2,"onboarded":true}'],
    ['not a save', '"hello"'],
  ])('restores the spare copy and keeps the unreadable text: %s', (_name, raw) => {
    const store = fakeStorage({ [STORAGE_KEY]: raw, [BACKUP_KEY]: JSON.stringify(learner(90)) });
    const { state, problem } = loadState(store);
    expect(problem).toBe('restored');
    expect(state.totalXp).toBe(90);
    expect(store.data.get(RECOVERY_KEY)).toBe(raw);
  });

  it('says so when nothing can be restored, and still keeps the text', () => {
    const store = fakeStorage({ [STORAGE_KEY]: '{oops' });
    const { state, problem } = loadState(store);
    expect(problem).toBe('unreadable');
    expect(state.onboarded).toBe(false);
    expect(store.data.get(RECOVERY_KEY)).toBe('{oops');
  });

  it('survives storage that throws', () => {
    const blocked: KeyValueStore = {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
      removeItem: () => {},
    };
    expect(loadState(blocked).state.onboarded).toBe(false);
    expect(saveState(blocked, learner())).toBe(false);
  });
});

describe('saving', () => {
  it('gives up the spare copy when that makes room for the real save', () => {
    const text = JSON.stringify(learner());
    const store = fakeStorage({ [BACKUP_KEY]: text }, text.length + 10);
    expect(saveState(store, learner())).toBe(true);
    expect(store.data.has(BACKUP_KEY)).toBe(false);
  });

  it('reports a save that does not fit', () => {
    expect(saveState(fakeStorage({}, 10), learner())).toBe(false);
  });

  it('reset removes the copies too', () => {
    const store = fakeStorage({ [BACKUP_KEY]: 'a', [RECOVERY_KEY]: 'b', other: 'c' });
    clearSavedCopies(store);
    expect([...store.data.keys()]).toEqual(['other']);
  });
});

describe('hearts and damaged numbers', () => {
  it('new learners start without heart limits', () => {
    expect(initialState(T0).settings.unlimitedHearts).toBe(true);
  });

  it('existing learners keep the setting they had', () => {
    const save = (unlimitedHearts?: boolean) => migrate({ version: 1, onboarded: true, settings: { unlimitedHearts } });
    expect(save(false).settings.unlimitedHearts).toBe(false);
    expect(save(true).settings.unlimitedHearts).toBe(true);
    expect(save(undefined).settings.unlimitedHearts).toBe(false);
    expect(migrate({ version: 1, onboarded: true }).settings.unlimitedHearts).toBe(false);
  });

  it('repairs broken hearts, gems and XP instead of locking the learner out', () => {
    const s = migrate({ version: 1, onboarded: true, hearts: { count: null, updatedAt: 'x' }, gems: null, totalXp: 'NaN' });
    expect(s.hearts.count).toBe(MAX_HEARTS);
    expect(Number.isFinite(s.hearts.updatedAt)).toBe(true);
    expect(s.gems).toBeGreaterThanOrEqual(0);
    expect(s.totalXp).toBe(0);
  });

  it('a heart timer set in the future (clock change) still refills', () => {
    const s = migrate({ version: 1, onboarded: true, hearts: { count: 0, updatedAt: Date.now() + 1e10 } });
    expect(s.hearts.count).toBe(0);
    expect(s.hearts.updatedAt).toBeLessThanOrEqual(Date.now());
  });
});
