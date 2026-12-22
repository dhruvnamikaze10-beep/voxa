// Reading and writing the save in localStorage. It is the learner's only copy, so:
//  - a save that can't be read is set aside, never silently overwritten;
//  - the last good save is kept as a spare and restored when the main one is damaged.

import { initialState, isReadableSave, migrate, type AppState } from './state';

export const STORAGE_KEY = 'voxa:v1';
/** The save as it was the last time the app opened without problems (no API key). */
export const BACKUP_KEY = 'voxa:v1:backup';
/** The raw text of the last save that couldn't be read. */
export const RECOVERY_KEY = 'voxa:v1:unreadable';

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** 'restored': the spare copy was used. 'unreadable': there was no usable spare. */
export type LoadProblem = 'restored' | 'unreadable';

/** The state in a piece of saved text, or null when it isn't a save this version can read. */
export function parseSave(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isReadableSave(parsed) ? migrate(parsed) : null;
  } catch {
    return null;
  }
}

function attempt<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

export function loadState(store: KeyValueStore): { state: AppState; problem: LoadProblem | null } {
  const raw = attempt(() => store.getItem(STORAGE_KEY));
  if (!raw) return { state: initialState(), problem: null };

  const state = parseSave(raw);
  if (state) {
    if (state.onboarded) {
      const spare: AppState = { ...state, settings: { ...state.settings, aiApiKey: '' } };
      attempt(() => store.setItem(BACKUP_KEY, JSON.stringify(spare)));
    }
    return { state, problem: null };
  }

  attempt(() => store.setItem(RECOVERY_KEY, raw));
  const spare = parseSave(attempt(() => store.getItem(BACKUP_KEY)));
  return spare ? { state: spare, problem: 'restored' } : { state: initialState(), problem: 'unreadable' };
}

/** Returns false when the progress could not be stored. */
export function saveState(store: KeyValueStore, state: AppState): boolean {
  const text = JSON.stringify(state);
  const write = () => {
    store.setItem(STORAGE_KEY, text);
    return true;
  };
  if (attempt(write)) return true;
  // Out of space: the current progress matters more than the spare copy.
  attempt(() => store.removeItem(BACKUP_KEY));
  return attempt(write) ?? false;
}

/** "Reset all progress" must not leave old copies behind. */
export function clearSavedCopies(store: KeyValueStore): void {
  attempt(() => store.removeItem(BACKUP_KEY));
  attempt(() => store.removeItem(RECOVERY_KEY));
}
