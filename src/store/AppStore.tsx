import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { getCourse } from '../data/courses';
import type { Course, LanguageCode } from '../types';
import { setSfxEnabled } from '../lib/sfx';
import { loadState, parseSave, saveState, STORAGE_KEY, type LoadProblem } from './persist';
import { newCourseProgress, reducer, type Action, type AppState, type CourseProgress } from './state';

export type StorageProblem = LoadProblem | 'not-saving';

const StateCtx = createContext<AppState | null>(null);
const DispatchCtx = createContext<Dispatch<Action> | null>(null);
const StorageCtx = createContext<{ problem: StorageProblem | null; dismiss: () => void }>({ problem: null, dismiss: () => {} });

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(() => loadState(localStorage));
  const [state, dispatch] = useReducer(reducer, loaded.state);
  const [problem, setProblem] = useState<StorageProblem | null>(loaded.problem);
  const saveFailed = useRef(false);
  const skipSave = useRef(false);

  // Persist on every change.
  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const failed = !saveState(localStorage, state);
    // Warn once when saving stops working, not after every answer.
    if (failed && !saveFailed.current) setProblem('not-saving');
    if (!failed && saveFailed.current) setProblem((p) => (p === 'not-saving' ? null : p));
    saveFailed.current = failed;
  }, [state]);

  // Cross-tab sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      const next = e.key === STORAGE_KEY ? parseSave(e.newValue) : null;
      if (!next) return;
      skipSave.current = true;
      dispatch({ type: 'hydrate', state: next });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => setSfxEnabled(state.settings.soundEffects), [state.settings.soundEffects]);

  const storage = useMemo(() => ({ problem, dismiss: () => setProblem(null) }), [problem]);

  return (
    <StateCtx.Provider value={state}>
      <DispatchCtx.Provider value={dispatch}>
        <StorageCtx.Provider value={storage}>{children}</StorageCtx.Provider>
      </DispatchCtx.Provider>
    </StateCtx.Provider>
  );
}

export function useAppState(): AppState {
  const s = useContext(StateCtx);
  if (!s) throw new Error('useAppState must be used inside <AppStoreProvider>');
  return s;
}

export function useDispatch(): Dispatch<Action> {
  const d = useContext(DispatchCtx);
  if (!d) throw new Error('useDispatch must be used inside <AppStoreProvider>');
  return d;
}

export const useStorageProblem = () => useContext(StorageCtx);

export interface ActiveCourse {
  code: LanguageCode;
  course: Course;
  progress: CourseProgress;
}

/** The course being learned, or null before onboarding. */
export function useActiveCourse(): ActiveCourse | null {
  const state = useAppState();
  const code = state.activeCourse;
  if (!code) return null;
  return { code, course: getCourse(code), progress: state.courses[code] ?? EMPTY_PROGRESS };
}

const EMPTY_PROGRESS = newCourseProgress(0);
