import type { ClipVoice } from './lib/clipKey';
// ─────────────────────────────────────────────────────────────────────────────
// Voxa — shared domain types. EVERY module imports from here. Do not fork.
// ─────────────────────────────────────────────────────────────────────────────

export type LanguageCode = 'es' | 'fr' | 'de' | 'it' | 'ja' | 'ko';

/** A vocabulary item. `id` must be unique across the whole course. */
export interface Word {
  id: string;
  /** Target-language form, e.g. "el agua", "ねこ". */
  text: string;
  /** Primary English meaning, e.g. "water". */
  translation: string;
  /** Other accepted English meanings. */
  alt?: string[];
  /** Other accepted target-language spellings (e.g. kanji/kana variants). */
  altTexts?: string[];
  /** Emoji used for picture cards (concrete nouns/verbs only). */
  emoji?: string;
  /** Latin transliteration for non-latin scripts (required for ja and ko). */
  romanization?: string;
}

/** A sentence/phrase. `id` must be unique across the whole course. */
export interface Sentence {
  id: string;
  text: string;
  translation: string;
  /** Other accepted English translations. */
  altTranslations?: string[];
  /** Other accepted target-language forms. */
  altTexts?: string[];
  romanization?: string;
  /**
   * Target-language word tiles in order. REQUIRED for languages written
   * without spaces (ja). For spaced languages (incl. ko) it is derived from `text`.
   */
  tokens?: string[];
}

export interface Lesson {
  id: string;
  title: string;
  /** New words introduced in this lesson (4–7). */
  words: Word[];
  /** Practice sentences that use this and earlier lessons' words (4–6). */
  sentences: Sentence[];
}

export interface DialogueTurn {
  speaker: 'coach' | 'you';
  text: string;
  translation: string;
  romanization?: string;
  altTexts?: string[];
}

/** A short spoken role-play used by the Talk (voice conversation) screen. */
export interface Dialogue {
  title: string;
  /** One English sentence setting the scene. */
  scene: string;
  /** Alternate coach/you turns, 6–8 total, starting with the coach. */
  turns: DialogueTurn[];
}

export interface UnitTip {
  title: string;
  /** Short paragraphs explaining grammar/culture for this unit. */
  body: string[];
  examples: { text: string; translation: string; romanization?: string }[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  tip: UnitTip;
  lessons: Lesson[];
  dialogue: Dialogue;
}

export interface Course {
  id: LanguageCode;
  /** English name, e.g. "Spanish". */
  name: string;
  /** Endonym, e.g. "Español". */
  nativeName: string;
  flag: string;
  /** BCP-47 tag used for both TTS and speech recognition, e.g. "es-ES". */
  speechLang: string;
  /**
   * 'latin' courses allow free typing in the target language.
   * 'japanese' and 'korean' use tiles instead of target-language typing.
   * Only 'japanese' is written without spaces (compare with spaces removed).
   * Helpers: `canTypeTarget(course)`, `isSpaceless(course)` in src/lib/course.ts.
   */
  script: 'latin' | 'japanese' | 'korean';
  /** Extra characters offered as on-screen buttons when typing. */
  specialChars: string[];
  /** Letters and sounds, taught before the first unit. */
  alphabet: Alphabet;
  units: Unit[];
}

// ─── Alphabet ────────────────────────────────────────────────────────────────

/** One letter (or letter combination) taught in the alphabet section. */
export interface Letter {
  /** Unique id, e.g. "ko-l-g", "ja-l-ka", "es-l-enye". */
  id: string;
  /** As written: "ㄱ", "か", "ñ", "ch", "é". */
  char: string;
  /**
   * How it sounds, in simple English letters: "g/k", "ka", "ny", "ay".
   * Shown as the answer, so it must be unique within the course's alphabet
   * and must not be identical to `char`.
   */
  sound: string;
  /** What the voice reads for this letter: a syllable or the letter's name ("가", "か", "eñe"). */
  say: string;
  /** One short pronunciation tip in English. */
  hint: string;
  /** A common, easy word that uses the letter. */
  example: { text: string; translation: string; romanization?: string };
}

export interface AlphabetLesson {
  /** e.g. "ko-abc-1". */
  id: string;
  title: string;
  /** 4–6 letters. */
  letters: Letter[];
}

export interface Alphabet {
  /** e.g. "Hangul", "Hiragana", "Spanish letters & sounds". */
  title: string;
  /** One-line description shown on the path banner. */
  description: string;
  /** Short English paragraphs for the letter chart page. */
  intro: string[];
  lessons: AlphabetLesson[];
}

// ─── Path nodes ──────────────────────────────────────────────────────────────

export type NodeKind = 'alphabet' | 'lesson' | 'talk' | 'review';

export interface PathNode {
  /** Lesson id, `${unitId}:talk` or `${unitId}:review`. */
  id: string;
  kind: NodeKind;
  unitId: string;
  unitIndex: number;
  title: string;
  /** Index of this node in the flat course path. */
  index: number;
}

export type NodeStatus = 'locked' | 'available' | 'completed';

// ─── Exercises ───────────────────────────────────────────────────────────────

interface ExerciseBase {
  /** Unique within a session. */
  id: string;
  /** Which recordings to play for its target text ('letter' in alphabet lessons). */
  voice?: ClipVoice;
  /** Word/sentence ids exercised — used for spaced repetition. */
  itemIds: string[];
}

/** See a target word, pick its English meaning. */
export interface SelectMeaningExercise extends ExerciseBase {
  kind: 'select-meaning';
  /** Question shown above the word (default "What does this mean?"). */
  title?: string;
  word: Word;
  choices: string[];
  answer: string;
}

/** See an English word, pick the target word (picture cards when emoji exist). */
export interface SelectWordExercise extends ExerciseBase {
  kind: 'select-word';
  /** Custom question; `{prompt}` is replaced by the highlighted prompt. */
  title?: string;
  /** Listening mode: play the answer's audio instead of showing the prompt; choices stay silent. */
  listen?: boolean;
  prompt: string;
  choices: Word[];
  /** id of the correct Word in `choices`. */
  answerId: string;
}

/** Build a translation from word tiles. */
export interface TranslateTilesExercise extends ExerciseBase {
  kind: 'translate-tiles';
  direction: 'to-en' | 'to-target';
  sentence: Sentence;
  /** Text shown to the learner (source side). */
  prompt: string;
  /** Shuffled tiles (correct ones + distractors). */
  tiles: string[];
  /** All accepted answers in the answer language. */
  accepted: string[];
}

/** Type a translation freely. */
export interface TypeTranslationExercise extends ExerciseBase {
  kind: 'type-translation';
  direction: 'to-en' | 'to-target';
  sentence: Sentence;
  prompt: string;
  accepted: string[];
}

/** Hear target audio, build what you heard from tiles. */
export interface ListenTilesExercise extends ExerciseBase {
  kind: 'listen-tiles';
  sentence: Sentence;
  tiles: string[];
  accepted: string[];
}

/** Hear target audio, type what you heard (latin scripts only). */
export interface ListenTypeExercise extends ExerciseBase {
  kind: 'listen-type';
  text: string;
  translation: string;
  accepted: string[];
}

/** Repeat a word/sentence out loud until it is recognised. */
export interface SpeakExercise extends ExerciseBase {
  kind: 'speak';
  text: string;
  translation: string;
  romanization?: string;
  /** Accepted target-language forms (text + altTexts). */
  accepted: string[];
  /**
   * Say it from memory: only the English meaning is shown. The words and audio stay
   * hidden until the learner asks for a hint or misses an attempt.
   */
  fromMemory?: boolean;
}

/** Fill the gap in a sentence: typed (latin scripts) or picked from choices. */
export interface ClozeExercise extends ExerciseBase {
  kind: 'cloze';
  sentence: Sentence;
  /** Text before and after the gap, exactly as written. */
  before: string;
  after: string;
  /** The missing words, without punctuation. */
  answer: string;
  /** Accepted fillers (typed mode). */
  accepted: string[];
  /** Picked mode: 4 options including `answer`. Absent = type the answer. */
  choices?: string[];
}

/** Tap matching target/English pairs. */
export interface MatchPairsExercise extends ExerciseBase {
  kind: 'match-pairs';
  pairs: { id: string; target: string; english: string; romanization?: string }[];
}

/** A teaching card that introduces one letter (nothing to grade). */
export interface LetterIntroExercise extends ExerciseBase {
  kind: 'letter-intro';
  letter: Letter;
}

export type Exercise =
  | LetterIntroExercise
  | SelectMeaningExercise
  | SelectWordExercise
  | TranslateTilesExercise
  | TypeTranslationExercise
  | ListenTilesExercise
  | ListenTypeExercise
  | SpeakExercise
  | ClozeExercise
  | MatchPairsExercise;

export type ExerciseKind = Exercise['kind'];

/** Exercises that grade themselves and call `onResult` (no Check button). */
export const SELF_GRADED_KINDS: readonly ExerciseKind[] = ['speak', 'match-pairs'];

export interface ExerciseResult {
  correct: boolean;
  /** What the learner answered (for display). */
  response?: string;
  /** Canonical correct answer to show on mistakes. */
  correctAnswer: string;
  /** Extra feedback, e.g. "Watch the accents: está". */
  note?: string;
  /** Learner skipped (speak: "skip for now") — requeue, no heart lost. */
  skipped?: boolean;
  /** Right, but only after a hint or a modelled answer: counts as recognised, not produced. */
  assisted?: boolean;
}

/**
 * Contract every exercise component implements.
 * Check-graded kinds call `onResponseChange` (null = nothing to check yet) and
 * the player grades with `gradeExercise()` when the learner presses Check.
 * Self-graded kinds (speak, match-pairs) call `onResult` exactly once.
 */
export interface ExerciseComponentProps<E extends Exercise = Exercise> {
  exercise: E;
  course: Course;
  /** True once the exercise has been graded — disable all inputs. */
  locked: boolean;
  onResponseChange: (response: string | null) => void;
  onResult: (result: ExerciseResult) => void;
  /** Speak only: learner pressed "Can't speak now" (pauses speaking 15 min). */
  onDisableSpeaking?: () => void;
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export type SessionMode = 'lesson' | 'unit-review' | 'review' | 'speak' | 'listen';

export interface Session {
  mode: SessionMode;
  title: string;
  /** Path node being played (lesson & unit-review modes). */
  nodeId?: string;
  exercises: Exercise[];
  /** Whether wrong answers cost hearts (false for practice modes). */
  costsHearts: boolean;
}

// ─── Extras: missions, stories, sound training ───────────────────────────────

/** Turns a unit's Talk dialogue into a speaking mission (say it from your own memory). */
export interface Mission {
  /** Can-do statement, e.g. "I can greet someone and say my name." */
  canDo: string;
  /**
   * One short English goal per `you` turn of the unit dialogue, in the same order,
   * e.g. "Greet them", "Ask what they'd like". Describes the goal, never the exact words.
   */
  intents: string[];
}

export interface StoryLine {
  text: string;
  translation: string;
  /** Required for ja and ko. */
  romanization?: string;
  /** Word tiles in order. Required for ja (written without spaces). */
  tokens?: string[];
}

export interface StoryQuestion {
  /** English question about the story. */
  question: string;
  /** Exactly 3 English choices. */
  choices: string[];
  /** Must equal one of `choices`. */
  answer: string;
}

/** A short graded story for listen-while-reading, unlocked after `unitId`'s lessons. */
export interface Story {
  /** e.g. "es-st-1". */
  id: string;
  unitId: string;
  /** English title. */
  title: string;
  emoji: string;
  /** 6–10 lines. */
  lines: StoryLine[];
  /** 2–3 comprehension questions. */
  questions: StoryQuestion[];
}

export interface SoundItem {
  /** A real word, written in the target script. */
  text: string;
  /** Short English meaning. */
  meaning: string;
  /** Required for ja and ko. */
  romanization?: string;
}

/** A pair (or trio) of sounds learners mix up, trained with minimal pairs. */
export interface SoundContrast {
  /** e.g. "ko-snd-1". */
  id: string;
  /** e.g. "ㄱ · ㄲ · ㅋ" or "r vs rr". */
  title: string;
  /** 1–2 short English sentences on how to hear the difference. */
  tip: string;
  /** One label per sound, 2 or 3, e.g. ["single r", "rolled rr"]. */
  labels: string[];
  /** 4–6 sets; each set has exactly one word per label, in label order. */
  sets: SoundItem[][];
}

export interface CourseExtras {
  /** Keyed by unit id. One per unit. */
  missions: Record<string, Mission>;
  /** One story per unit. */
  stories: Story[];
  /** 4–6 contrasts. */
  sounds: SoundContrast[];
}
