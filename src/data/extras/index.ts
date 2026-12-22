import type { CourseExtras, LanguageCode } from '../../types';
import type { ClipVoice } from '../../lib/clipKey';
import { spanishExtras } from './es';
import { frenchExtras } from './fr';
import { germanExtras } from './de';
import { italianExtras } from './it';
import { japaneseExtras } from './ja';
import { koreanExtras } from './ko';

/** Missions, stories and sound training per course. */
export const EXTRAS: Record<LanguageCode, CourseExtras> = {
  es: spanishExtras,
  fr: frenchExtras,
  de: germanExtras,
  it: italianExtras,
  ja: japaneseExtras,
  ko: koreanExtras,
};

export const getExtras = (code: LanguageCode): CourseExtras => EXTRAS[code];

/**
 * Voices that read the sound-training words. Hearing several speakers helps the ear
 * learn the sound itself, not one person's voice. Only courses with a suitable third
 * free voice get one.
 */
export const SOUND_VOICES: Record<LanguageCode, ClipVoice[]> = {
  es: ['main', 'partner', 'extra'],
  fr: ['main', 'partner'],
  de: ['main', 'partner', 'extra'],
  it: ['main', 'partner'],
  ja: ['main', 'partner'],
  ko: ['main', 'partner', 'extra'],
};
