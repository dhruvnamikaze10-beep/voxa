// App state model + pure-ish reducer. Persisted to localStorage by AppStore.tsx.

import type { LanguageCode, SessionMode } from '../types';
import { RECALL_CHECK_DAYS, daysSinceReview, review, upgradeEntry, type AnswerKind, type SrsEntry } from '../lib/srs';
import { dayKey, daysBetween } from '../lib/date';
import { ACHIEVEMENTS } from '../data/achievements';
import { getCourse, isLanguageCode } from '../data/courses';

// ─── Tunables ────────────────────────────────────────────────────────────────

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 30 * 60 * 1000;
export const STARTING_GEMS = 500;
export const PRICES = { refillHearts: 300, streakFreeze: 200 } as const;
export const MAX_FREEZES = 2;
export const SPEAK_PAUSE_MS = 15 * 60 * 1000;
export const DAILY_GOALS = [
  { xp: 10, label: 'Casual', minutes: 5 },
  { xp: 20, label: 'Regular', minutes: 10 },
  { xp: 30, label: 'Serious', minutes: 15 },
  { xp: 50, label: 'Intense', minutes: 20 },
] as const;

/** XP for finishing a session. */
export function sessionXp(mode: FinishMode, mistakes: number): number {
  const base = mode === 'lesson' ? 10 : mode === 'unit-review' ? 20 : mode === 'talk' ? 15 : 8;
  const perfectBonus = mistakes === 0 && (mode === 'lesson' || mode === 'unit-review') ? 5 : 0;
  return base + perfectBonus;
}

// ─── Types ───────────────────────────────────────────────────────────────────

/** 'drill': sound training, shadowing or a story (practice outside the lesson player). */
export type FinishMode = SessionMode | 'talk' | 'drill';

export interface NodeRecord {
  times: number;
  bestAccuracy: number;
  lastAt: number;
}

/** Evidence that learning sticks (shown on the Profile and Practice screens). */
export interface MemoryStats {
  /** Answers given 7+ days after the item's previous review, and how many were right. */
  recall7: { n: number; ok: number };
  /** Answers given 30+ days after the item's previous review, and how many were right. */
  recall30: { n: number; ok: number };
  /** Answers that had to be produced (typed, built or spoken). */
  produced: number;
  /** Answers picked from options. */
  recognised: number;
}

/** Results of minimal-pair sound training, per contrast id. */
export interface SoundRecord {
  trials: number;
  correct: number;
  /** Best round accuracy, 0–1. */
  best: number;
  lastAt: number;
}

export interface CourseProgress {
  /** Completed path nodes (lesson ids, `${unit}:talk`, `${unit}:review`). */
  completed: Record<string, NodeRecord>;
  srs: Record<string, SrsEntry>;
  memory: MemoryStats;
  sounds: Record<string, SoundRecord>;
  /** Stories read to the end (story id → epoch ms). */
  stories: Record<string, number>;
  /** Missions completed from memory (unit id → best share of lines said without hints, 0–1). */
  missions: Record<string, number>;
  xp: number;
  startedAt: number;
}

export const emptyMemory = (): MemoryStats => ({ recall7: { n: 0, ok: 0 }, recall30: { n: 0, ok: 0 }, produced: 0, recognised: 0 });

export interface Settings {
  soundEffects: boolean;
  /** Play target audio automatically when an exercise appears. */
  autoPlayAudio: boolean;
  /** Include speaking exercises. */
  speakingEnabled: boolean;
  /** Epoch ms until which speaking is paused ("Can't speak now"). */
  speakingPausedUntil: number;
  /** TTS speed, 0.5–1.5. */
  voiceRate: number;
  /** Preferred TTS voice per course (used when no human recording exists). */
  voiceURIs: Partial<Record<LanguageCode, string>>;
  /** Play the bundled human voice recordings instead of the device voice. */
  humanVoice: boolean;
  /** Colour theme: follow the device, or force light/dark. */
  theme: 'system' | 'light' | 'dark';
  /** After a mistake, the coach reads the correct answer aloud. */
  coachFeedback: boolean;
  showRomanization: boolean;
  /** Casual mode: mistakes never cost hearts. */
  unlimitedHearts: boolean;
  /** Anthropic API key for the AI conversation partner (stored only in this browser). */
  aiApiKey: string;
  /** Claude model id used by the AI conversation partner. */
  aiModel: string;
}

export interface Stats {
  lessonsCompleted: number;
  perfectLessons: number;
  exercisesAnswered: number;
  exercisesCorrect: number;
  /** Speaking attempts that passed. */
  phrasesSpoken: number;
  talksCompleted: number;
  reviewsCompleted: number;
  secondsLearned: number;
}

export interface AppState {
  version: 1;
  onboarded: boolean;
  name: string;
  createdAt: number;
  activeCourse: LanguageCode | null;
  courses: Partial<Record<LanguageCode, CourseProgress>>;
  totalXp: number;
  /** XP earned per local day ("YYYY-MM-DD"). */
  xpByDay: Record<string, number>;
  streak: { current: number; longest: number; lastDay: string | null; freezes: number };
  hearts: { count: number; updatedAt: number };
  gems: number;
  dailyGoal: number;
  /** achievement id → unlocked at (epoch ms) */
  achievements: Record<string, number>;
  /** Achievement ids unlocked but not yet announced (toasts). */
  pendingToasts: string[];
  stats: Stats;
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  soundEffects: true,
  autoPlayAudio: true,
  speakingEnabled: true,
  speakingPausedUntil: 0,
  voiceRate: 0.95,
  voiceURIs: {},
  humanVoice: true,
  theme: 'system',
  coachFeedback: true,
  showRomanization: true,
  // Mistakes are part of learning: hearts are an opt-in challenge. Older saves keep their setting (see migrate).
  unlimitedHearts: true,
  aiApiKey: '',
  aiModel: 'claude-opus-5-5',
};

export const DEFAULT_STATS: Stats = {
  lessonsCompleted: 0,
  perfectLessons: 0,
  exercisesAnswered: 0,
  exercisesCorrect: 0,
  phrasesSpoken: 0,
  talksCompleted: 0,
  reviewsCompleted: 0,
  secondsLearned: 0,
};

export function initialState(now = Date.now()): AppState {
  return {
    version: 1,
    onboarded: false,
    name: '',
    createdAt: now,
    activeCourse: null,
    courses: {},
    totalXp: 0,
    xpByDay: {},
    streak: { current: 0, longest: 0, lastDay: null, freezes: 0 },
    hearts: { count: MAX_HEARTS, updatedAt: now },
    gems: STARTING_GEMS,
    dailyGoal: 20,
    achievements: {},
    pendingToasts: [],
    stats: { ...DEFAULT_STATS },
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function newCourseProgress(now = Date.now()): CourseProgress {
  return { completed: {}, srs: {}, memory: emptyMemory(), sounds: {}, stories: {}, missions: {}, xp: 0, startedAt: now };
}

// ─── Derived values (also exported via selectors.ts) ─────────────────────────

/** Hearts after passive regeneration. */
export function regenHearts(h: AppState['hearts'], now = Date.now()): AppState['hearts'] {
  if (h.count >= MAX_HEARTS) return { count: MAX_HEARTS, updatedAt: now };
  const gained = Math.floor((now - h.updatedAt) / HEART_REGEN_MS);
  if (gained <= 0) return h;
  const count = Math.min(MAX_HEARTS, h.count + gained);
  return { count, updatedAt: count >= MAX_HEARTS ? now : h.updatedAt + gained * HEART_REGEN_MS };
}

function nextStreak(s: AppState['streak'], today: string): AppState['streak'] {
  if (s.lastDay === today) return s;
  if (!s.lastDay) return { ...s, current: 1, longest: Math.max(s.longest, 1), lastDay: today };
  const gap = daysBetween(s.lastDay, today);
  if (gap <= 0) return { ...s, lastDay: today };
  let { current, freezes } = s;
  if (gap === 1) current += 1;
  else if (freezes >= gap - 1) {
    freezes -= gap - 1;
    current += 1;
  } else current = 1;
  return { current, longest: Math.max(s.longest, current), lastDay: today, freezes };
}

function withAchievements(state: AppState, now: number): AppState {
  const fresh = ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.isUnlocked(state)).map((a) => a.id);
  if (!fresh.length) return state;
  const achievements = { ...state.achievements };
  fresh.forEach((id) => (achievements[id] = now));
  return { ...state, achievements, pendingToasts: [...state.pendingToasts, ...fresh] };
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export type Action =
  | { type: 'onboard'; name: string; course: LanguageCode; dailyGoal: number }
  /** Start (if needed) and switch to a course. */
  | { type: 'set-course'; course: LanguageCode }
  /** Record one graded answer for spaced repetition + stats. */
  | { type: 'answer'; itemIds: string[]; correct: boolean; kind?: AnswerKind }
  /** One round of sound training finished. */
  | { type: 'sound-round'; contrastId: string; trials: number; correct: number }
  /** A story was read to the end. */
  | { type: 'story-read'; storyId: string }
  /** A mission (Talk from memory) was completed; `unaided` = share of lines said without hints. */
  | { type: 'mission-done'; unitId: string; unaided: number }
  | { type: 'lose-heart' }
  /** A speaking attempt passed. */
  | { type: 'spoke' }
  | {
      type: 'finish-session';
      mode: FinishMode;
      /** Path node completed (lesson id, `${unit}:talk`, `${unit}:review`). */
      nodeId?: string;
      /** 0–1 share of first-try correct answers. */
      accuracy: number;
      mistakes: number;
      seconds: number;
    }
  | { type: 'buy'; item: 'refill-hearts' | 'streak-freeze' }
  | { type: 'update-settings'; patch: Partial<Settings> }
  | { type: 'pause-speaking' }
  | { type: 'set-daily-goal'; xp: number }
  | { type: 'set-name'; name: string }
  | { type: 'dismiss-toast'; id: string }
  | { type: 'skip-alphabet'; code: LanguageCode }
  | { type: 'reset' }
  /** Replace state wholesale (cross-tab sync). */
  | { type: 'hydrate'; state: AppState };

function updateCourse(state: AppState, fn: (c: CourseProgress) => CourseProgress): AppState {
  const code = state.activeCourse;
  if (!code) return state;
  const cur = state.courses[code] ?? newCourseProgress();
  return { ...state, courses: { ...state.courses, [code]: fn(cur) } };
}

export function reducer(state: AppState, action: Action): AppState {
  const now = Date.now();
  switch (action.type) {
    case 'onboard': {
      const s: AppState = {
        ...state,
        onboarded: true,
        name: action.name.trim() || 'Learner',
        dailyGoal: action.dailyGoal,
        activeCourse: action.course,
        courses: { ...state.courses, [action.course]: state.courses[action.course] ?? newCourseProgress(now) },
      };
      return withAchievements(s, now);
    }
    case 'set-course': {
      const s: AppState = {
        ...state,
        activeCourse: action.course,
        courses: { ...state.courses, [action.course]: state.courses[action.course] ?? newCourseProgress(now) },
      };
      return withAchievements(s, now);
    }
    case 'answer': {
      const kind = action.kind ?? 'produced';
      const s = updateCourse(state, (c) => {
        const srs = { ...c.srs };
        const memory = { ...c.memory, recall7: { ...c.memory.recall7 }, recall30: { ...c.memory.recall30 } };
        // A delayed-recall check counts once per answer (by its oldest item).
        const gap = Math.max(0, ...action.itemIds.map((id) => (srs[id]?.last ? daysSinceReview(srs[id], now) : 0)));
        if (gap >= RECALL_CHECK_DAYS) {
          memory.recall7.n++;
          if (action.correct) memory.recall7.ok++;
        }
        if (gap >= 30) {
          memory.recall30.n++;
          if (action.correct) memory.recall30.ok++;
        }
        if (kind === 'produced') memory.produced++;
        else memory.recognised++;
        action.itemIds.forEach((id) => (srs[id] = review(srs[id], action.correct, kind, now)));
        return { ...c, srs, memory };
      });
      return {
        ...s,
        stats: {
          ...s.stats,
          exercisesAnswered: s.stats.exercisesAnswered + 1,
          exercisesCorrect: s.stats.exercisesCorrect + (action.correct ? 1 : 0),
        },
      };
    }
    case 'sound-round':
      return updateCourse(state, (c) => {
        const prev = c.sounds[action.contrastId];
        const accuracy = action.trials ? action.correct / action.trials : 0;
        return {
          ...c,
          sounds: {
            ...c.sounds,
            [action.contrastId]: {
              trials: (prev?.trials ?? 0) + action.trials,
              correct: (prev?.correct ?? 0) + action.correct,
              best: Math.max(prev?.best ?? 0, accuracy),
              lastAt: now,
            },
          },
        };
      });
    case 'story-read':
      return updateCourse(state, (c) => ({ ...c, stories: { ...c.stories, [action.storyId]: now } }));
    case 'mission-done':
      return updateCourse(state, (c) => ({
        ...c,
        missions: { ...c.missions, [action.unitId]: Math.max(c.missions[action.unitId] ?? 0, action.unaided) },
      }));
    case 'lose-heart': {
      if (state.settings.unlimitedHearts) return state;
      const h = regenHearts(state.hearts, now);
      if (h.count <= 0) return { ...state, hearts: h };
      const wasFull = h.count >= MAX_HEARTS;
      return { ...state, hearts: { count: h.count - 1, updatedAt: wasFull ? now : h.updatedAt } };
    }
    case 'spoke':
      return withAchievements({ ...state, stats: { ...state.stats, phrasesSpoken: state.stats.phrasesSpoken + 1 } }, now);
    case 'finish-session': {
      const { mode, nodeId, accuracy, mistakes, seconds } = action;
      const xp = sessionXp(mode, mistakes);
      const today = dayKey(now);
      let s = updateCourse(state, (c) => {
        const completed = { ...c.completed };
        if (nodeId) {
          const prev = completed[nodeId];
          completed[nodeId] = {
            times: (prev?.times ?? 0) + 1,
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
            lastAt: now,
          };
        }
        return { ...c, completed, xp: c.xp + xp };
      });
      const isLessonLike = mode === 'lesson' || mode === 'unit-review';
      const isPractice = mode === 'review' || mode === 'speak' || mode === 'listen' || mode === 'drill';
      const hearts = regenHearts(s.hearts, now);
      s = {
        ...s,
        totalXp: s.totalXp + xp,
        xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + xp },
        streak: nextStreak(s.streak, today),
        gems: s.gems + (isLessonLike ? 10 + (mistakes === 0 ? 5 : 0) : 5),
        // Practising earns a heart back.
        hearts: isPractice && hearts.count < MAX_HEARTS ? { count: hearts.count + 1, updatedAt: hearts.updatedAt } : hearts,
        stats: {
          ...s.stats,
          lessonsCompleted: s.stats.lessonsCompleted + (isLessonLike ? 1 : 0),
          perfectLessons: s.stats.perfectLessons + (isLessonLike && mistakes === 0 ? 1 : 0),
          talksCompleted: s.stats.talksCompleted + (mode === 'talk' ? 1 : 0),
          reviewsCompleted: s.stats.reviewsCompleted + (isPractice ? 1 : 0),
          secondsLearned: s.stats.secondsLearned + Math.max(0, Math.round(seconds)),
        },
      };
      return withAchievements(s, now);
    }
    case 'buy': {
      if (action.item === 'refill-hearts') {
        const h = regenHearts(state.hearts, now);
        if (state.gems < PRICES.refillHearts || h.count >= MAX_HEARTS) return state;
        return { ...state, gems: state.gems - PRICES.refillHearts, hearts: { count: MAX_HEARTS, updatedAt: now } };
      }
      if (state.gems < PRICES.streakFreeze || state.streak.freezes >= MAX_FREEZES) return state;
      return { ...state, gems: state.gems - PRICES.streakFreeze, streak: { ...state.streak, freezes: state.streak.freezes + 1 } };
    }
    case 'update-settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'pause-speaking':
      return { ...state, settings: { ...state.settings, speakingPausedUntil: now + SPEAK_PAUSE_MS } };
    case 'set-daily-goal':
      return { ...state, dailyGoal: action.xp };
    case 'set-name':
      return { ...state, name: action.name.trim() || state.name };
    case 'dismiss-toast':
      return { ...state, pendingToasts: state.pendingToasts.filter((t) => t !== action.id) };
    case 'skip-alphabet': {
      const progress = state.courses[action.code];
      if (!progress) return state;
      return { ...state, courses: { ...state.courses, [action.code]: withAlphabetSkipped(progress, action.code) } };
    }
    case 'reset':
      return initialState(now);
    case 'hydrate':
      return action.state;
  }
}

/** Marks unfinished alphabet lessons as passed (times: 0 = skipped, not played). */
function withAlphabetSkipped(progress: CourseProgress, code: LanguageCode): CourseProgress {
  const completed = { ...progress.completed };
  for (const lesson of getCourse(code).alphabet.lessons) {
    completed[lesson.id] ??= { times: 0, bestAccuracy: 0, lastAt: 0 };
  }
  return { ...progress, completed };
}

/**
 * The alphabet section was added in front of every course. Learners who had already
 * started the phrases keep their place: their alphabet lessons count as skipped.
 */
function migrateAlphabet(courses: Partial<Record<LanguageCode, CourseProgress>>): Partial<Record<LanguageCode, CourseProgress>> {
  const out = { ...courses };
  for (const [code, progress] of Object.entries(courses)) {
    if (!progress || !isLanguageCode(code)) continue;
    const startedPhrases = Object.keys(progress.completed).some((id) => !/-abc-\d+$/.test(id));
    if (startedPhrases) out[code] = withAlphabetSkipped(progress, code);
  }
  return out;
}

/** Fill fields added after a save was made, and convert old Leitner reviews to FSRS. */
function migrateCourses(courses: Partial<Record<LanguageCode, CourseProgress>>): Partial<Record<LanguageCode, CourseProgress>> {
  const out: Partial<Record<LanguageCode, CourseProgress>> = {};
  for (const [code, raw] of Object.entries(courses)) {
    if (!raw || typeof raw !== 'object' || !isLanguageCode(code)) continue;
    const p = raw as Partial<CourseProgress>;
    const base = newCourseProgress(typeof p.startedAt === 'number' ? p.startedAt : Date.now());
    const srs: Record<string, SrsEntry> = {};
    for (const [id, e] of Object.entries(p.srs ?? {})) srs[id] = upgradeEntry(e);
    const mem = p.memory;
    out[code] = {
      ...base,
      ...p,
      completed: p.completed ?? {},
      srs,
      memory: {
        recall7: { ...base.memory.recall7, ...mem?.recall7 },
        recall30: { ...base.memory.recall30, ...mem?.recall30 },
        produced: mem?.produced ?? 0,
        recognised: mem?.recognised ?? 0,
      },
      sounds: p.sounds ?? {},
      stories: p.stories ?? {},
      missions: p.missions ?? {},
      xp: typeof p.xp === 'number' ? p.xp : 0,
    };
  }
  return out;
}

/** Whether parsed data is a save this version understands. */
export function isReadableSave(raw: unknown): boolean {
  return typeof raw === 'object' && raw !== null && (raw as Partial<AppState>).version === 1;
}

const finite = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

function migrateHearts(raw: Partial<AppState['hearts']> | undefined, now: number): AppState['hearts'] {
  return {
    count: Math.min(MAX_HEARTS, Math.max(0, finite(raw?.count, MAX_HEARTS))),
    // A time in the future (the clock was changed) would stop hearts from refilling.
    updatedAt: Math.min(now, finite(raw?.updatedAt, now)),
  };
}

/** Merge persisted data over defaults so older saves gain new fields. */
export function migrate(raw: unknown): AppState {
  const base = initialState();
  if (!isReadableSave(raw)) return base;
  const r = raw as Partial<AppState>;
  return {
    ...base,
    ...r,
    streak: { ...base.streak, ...r.streak },
    hearts: migrateHearts(r.hearts, Date.now()),
    gems: Math.max(0, finite(r.gems, 0)),
    totalXp: Math.max(0, finite(r.totalXp, 0)),
    stats: { ...DEFAULT_STATS, ...r.stats },
    settings: { ...DEFAULT_SETTINGS, ...r.settings, unlimitedHearts: r.settings?.unlimitedHearts ?? false },
    courses: migrateAlphabet(migrateCourses(r.courses ?? {})),
    xpByDay: r.xpByDay ?? {},
    achievements: r.achievements ?? {},
    pendingToasts: r.pendingToasts ?? [],
  };
}
