import type { Course, LanguageCode } from '../../types';
import { spanish } from './es';
import { french } from './fr';
import { german } from './de';
import { italian } from './it';
import { japanese } from './ja';
import { korean } from './ko';

export const COURSES: Record<LanguageCode, Course> = {
  es: spanish,
  fr: french,
  de: german,
  it: italian,
  ja: japanese,
  ko: korean,
};

export const COURSE_LIST: Course[] = [spanish, french, german, italian, japanese, korean];

export function getCourse(code: LanguageCode): Course {
  return COURSES[code];
}

export function isLanguageCode(v: unknown): v is LanguageCode {
  return typeof v === 'string' && v in COURSES;
}
