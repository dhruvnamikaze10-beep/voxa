import type { AppState } from '../store/state';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: (s: AppState) => boolean;
  /** 0–1 progress toward unlocking, for profile meters. */
  progress: (s: AppState) => number;
}

const ratio = (v: number, target: number) => Math.min(1, v / target);
const reviewsDone = (s: AppState) =>
  Object.values(s.courses).reduce((acc, c) => acc + Object.keys(c?.completed ?? {}).filter((k) => k.endsWith(':review')).length, 0);

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-steps',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: '👣',
    isUnlocked: (s) => s.stats.lessonsCompleted >= 1,
    progress: (s) => ratio(s.stats.lessonsCompleted, 1),
  },
  {
    id: 'scholar',
    title: 'Scholar',
    description: 'Complete 10 lessons',
    icon: '📚',
    isUnlocked: (s) => s.stats.lessonsCompleted >= 10,
    progress: (s) => ratio(s.stats.lessonsCompleted, 10),
  },
  {
    id: 'sage',
    title: 'Sage',
    description: 'Complete 50 lessons',
    icon: '🦉',
    isUnlocked: (s) => s.stats.lessonsCompleted >= 50,
    progress: (s) => ratio(s.stats.lessonsCompleted, 50),
  },
  {
    id: 'flawless',
    title: 'Flawless',
    description: 'Finish a lesson without a single mistake',
    icon: '💎',
    isUnlocked: (s) => s.stats.perfectLessons >= 1,
    progress: (s) => ratio(s.stats.perfectLessons, 1),
  },
  {
    id: 'first-words',
    title: 'First Words',
    description: 'Pass your first speaking exercise',
    icon: '🎙️',
    isUnlocked: (s) => s.stats.phrasesSpoken >= 1,
    progress: (s) => ratio(s.stats.phrasesSpoken, 1),
  },
  {
    id: 'chatterbox',
    title: 'Chatterbox',
    description: 'Say 50 phrases correctly out loud',
    icon: '🗣️',
    isUnlocked: (s) => s.stats.phrasesSpoken >= 50,
    progress: (s) => ratio(s.stats.phrasesSpoken, 50),
  },
  {
    id: 'conversationalist',
    title: 'Conversationalist',
    description: 'Complete a voice conversation with the coach',
    icon: '💬',
    isUnlocked: (s) => s.stats.talksCompleted >= 1,
    progress: (s) => ratio(s.stats.talksCompleted, 1),
  },
  {
    id: 'unit-master',
    title: 'Unit Master',
    description: 'Pass a unit review',
    icon: '🏆',
    isUnlocked: (s) => reviewsDone(s) >= 1,
    progress: (s) => ratio(reviewsDone(s), 1),
  },
  {
    id: 'on-fire',
    title: 'On Fire',
    description: 'Reach a 3-day streak',
    icon: '🔥',
    isUnlocked: (s) => s.streak.longest >= 3,
    progress: (s) => ratio(s.streak.longest, 3),
  },
  {
    id: 'week-warrior',
    title: 'Week Warrior',
    description: 'Reach a 7-day streak',
    icon: '⚡',
    isUnlocked: (s) => s.streak.longest >= 7,
    progress: (s) => ratio(s.streak.longest, 7),
  },
  {
    id: 'xp-500',
    title: 'Rising Star',
    description: 'Earn 500 XP',
    icon: '⭐',
    isUnlocked: (s) => s.totalXp >= 500,
    progress: (s) => ratio(s.totalXp, 500),
  },
  {
    id: 'practice-makes-perfect',
    title: 'Practice Makes Perfect',
    description: 'Complete 5 practice sessions',
    icon: '🎯',
    isUnlocked: (s) => s.stats.reviewsCompleted >= 5,
    progress: (s) => ratio(s.stats.reviewsCompleted, 5),
  },
  {
    id: 'polyglot',
    title: 'Polyglot',
    description: 'Start learning two languages',
    icon: '🌍',
    isUnlocked: (s) => Object.keys(s.courses).length >= 2,
    progress: (s) => ratio(Object.keys(s.courses).length, 2),
  },
];

export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
