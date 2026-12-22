// Derived values computed from AppState. Pure functions — pass `now` for timers.

import { addDays, dayKey, daysBetween, weekId } from '../lib/date';
import { learnedItemIds } from '../lib/course';
import { isRecognitionSupported } from '../lib/speech';
import { countDue } from '../lib/srs';
import type { Course } from '../types';
import { HEART_REGEN_MS, MAX_HEARTS, regenHearts, type AppState, type CourseProgress } from './state';

export function heartsNow(state: AppState, now = Date.now()): number {
  if (state.settings.unlimitedHearts) return MAX_HEARTS;
  return regenHearts(state.hearts, now).count;
}

/** ms until the next heart regenerates, or null when full. */
export function msToNextHeart(state: AppState, now = Date.now()): number | null {
  const h = regenHearts(state.hearts, now);
  if (state.settings.unlimitedHearts || h.count >= MAX_HEARTS) return null;
  return Math.max(0, HEART_REGEN_MS - (now - h.updatedAt));
}

/** Streak as it should be displayed today (0 if it has lapsed beyond freezes). */
export function displayStreak(state: AppState, now = Date.now()): number {
  const { lastDay, current, freezes } = state.streak;
  if (!lastDay) return 0;
  const gap = daysBetween(lastDay, dayKey(now));
  if (gap <= 1) return current;
  return gap - 1 <= freezes ? current : 0;
}

/** Learned words and sentences due for review now (the same items Smart review picks from). */
export function dueReviews(course: Course, progress: CourseProgress, now = Date.now()): number {
  const { words, sentences } = learnedItemIds(course, progress.completed);
  return countDue(progress.srs, [...words, ...sentences], now);
}

export function practicedToday(state: AppState, now = Date.now()): boolean {
  return state.streak.lastDay === dayKey(now);
}

export function xpToday(state: AppState, now = Date.now()): number {
  return state.xpByDay[dayKey(now)] ?? 0;
}

export function dailyGoalProgress(state: AppState, now = Date.now()): number {
  return Math.min(1, xpToday(state, now) / Math.max(1, state.dailyGoal));
}

/** XP per day for the last `n` days, oldest first. */
export function xpHistory(state: AppState, n = 7, now = Date.now()): { day: string; xp: number }[] {
  const today = dayKey(now);
  return Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - (n - 1));
    return { day, xp: state.xpByDay[day] ?? 0 };
  });
}

export function weeklyXp(state: AppState, now = Date.now()): number {
  const start = weekId(now);
  const today = dayKey(now);
  let total = 0;
  for (let d = start; daysBetween(d, today) >= 0; d = addDays(d, 1)) total += state.xpByDay[d] ?? 0;
  return total;
}

/** Whether speaking exercises should be offered right now. */
export function speakingAvailable(state: AppState, now = Date.now()): boolean {
  return isRecognitionSupported() && state.settings.speakingEnabled && now >= state.settings.speakingPausedUntil;
}

export function accuracy(state: AppState): number {
  const { exercisesAnswered, exercisesCorrect } = state.stats;
  return exercisesAnswered ? exercisesCorrect / exercisesAnswered : 0;
}

// ─── Weekly league (local, simulated rivals) ─────────────────────────────────

export interface LeagueEntry {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  isYou: boolean;
}

const RIVALS = [
  ['Amara', '🦊'], ['Kenji', '🐼'], ['Lucía', '🦜'], ['Noah', '🐢'], ['Priya', '🦚'],
  ['Mateo', '🐯'], ['Sofia', '🐨'], ['Liam', '🐧'], ['Yuna', '🐰'], ['Omar', '🦁'],
  ['Elena', '🦋'], ['Jonas', '🐻'], ['Chloé', '🐱'], ['Diego', '🐸'],
] as const;

function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * This week's league table: you + 14 rivals whose XP grows through the week
 * deterministically (same numbers on every reload). Sorted by XP desc.
 */
export function leagueStandings(state: AppState, now = Date.now()): LeagueEntry[] {
  const week = weekId(now);
  const rand = seeded(week);
  const weekStart = new Date(`${week}T00:00:00`).getTime();
  const elapsed = Math.min(1, Math.max(0.02, (now - weekStart) / (7 * 24 * 3600 * 1000)));
  const rivals: LeagueEntry[] = RIVALS.map(([name, avatar], i) => {
    const pace = 40 + rand() * 360; // weekly XP target
    const jitter = 0.75 + rand() * 0.5;
    return { id: `rival-${i}`, name, avatar, xp: Math.round(pace * elapsed * jitter), isYou: false };
  });
  const you: LeagueEntry = { id: 'you', name: state.name || 'You', avatar: '⭐', xp: weeklyXp(state, now), isYou: true };
  return [...rivals, you].sort((a, b) => b.xp - a.xp || (a.isYou ? -1 : 1));
}

export const PROMOTION_ZONE = 3;
export const DEMOTION_ZONE = 3;
