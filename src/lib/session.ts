// Session generation (lesson → exercise list) and central grading.

import type {
  ClozeExercise,
  Course,
  Exercise,
  ExerciseResult,
  Letter,
  LetterIntroExercise,
  ListenTilesExercise,
  ListenTypeExercise,
  MatchPairsExercise,
  SelectMeaningExercise,
  SelectWordExercise,
  Sentence,
  Session,
  SessionMode,
  SpeakExercise,
  TranslateTilesExercise,
  TypeTranslationExercise,
  Word,
} from '../types';
import { acceptAnswer, normalize, sample, shuffle, tokenize } from './text';
import { allLessons, allLetters, findAlphabetLesson, findLesson, findNode, findUnit, getItemIndex, learnedItemIds } from './course';
import { pickForReview, type AnswerKind, type SrsEntry } from './srs';

export interface BuildContext {
  srs: Record<string, SrsEntry>;
  completed: Record<string, unknown>;
  /** False when the browser can't recognise speech or the learner paused speaking. */
  speakingAllowed: boolean;
}

let seq = 0;
const uid = (kind: string) => `${kind}-${++seq}`;

const isJa = (c: Course) => c.script === 'japanese';
const canType = (c: Course) => c.script === 'latin';
const targetTiles = (_course: Course, s: Sentence) => (s.tokens && s.tokens.length ? s.tokens : tokenize(s.text));
const englishTiles = (s: Sentence) => tokenize(s.translation);
const acceptedTarget = (s: { text: string; altTexts?: string[] }) => [s.text, ...(s.altTexts ?? [])];
const acceptedEnglish = (s: Sentence) => [s.translation, ...(s.altTranslations ?? [])];

// ─── Distractor pools ────────────────────────────────────────────────────────

function allWords(course: Course): Word[] {
  return allLessons(course).flatMap((l) => l.words);
}

function englishTokenPool(course: Course): string[] {
  const set = new Map<string, string>();
  for (const l of allLessons(course)) {
    for (const s of l.sentences) for (const t of englishTiles(s)) set.set(t.toLowerCase(), t);
    for (const w of l.words) for (const t of tokenize(w.translation)) set.set(t.toLowerCase(), t);
  }
  return [...set.values()];
}

function targetTokenPool(course: Course): string[] {
  const set = new Map<string, string>();
  for (const l of allLessons(course)) {
    for (const s of l.sentences) for (const t of targetTiles(course, s)) set.set(t.toLowerCase(), t);
    for (const w of l.words) {
      if (isJa(course)) set.set(w.text, w.text);
      else for (const t of tokenize(w.text)) set.set(t.toLowerCase(), t);
    }
  }
  return [...set.values()];
}

function distractorTiles(correct: string[], pool: string[]): string[] {
  const taken = new Set(correct.map((t) => t.toLowerCase()));
  const n = Math.min(5, Math.max(3, Math.ceil(correct.length * 0.6)));
  return sample(
    pool.filter((t) => !taken.has(t.toLowerCase())),
    n,
  );
}

// ─── Exercise makers ─────────────────────────────────────────────────────────

function selectMeaning(word: Word, pool: Word[]): SelectMeaningExercise {
  const answerKey = normalize(word.translation, 'en');
  const seen = new Set([answerKey, ...(word.alt ?? []).map((a) => normalize(a, 'en'))]);
  const others: string[] = [];
  for (const w of shuffle(pool)) {
    const k = normalize(w.translation, 'en');
    if (seen.has(k)) continue;
    // Skip near-synonyms: a distractor whose own alternates include the answer.
    if ((w.alt ?? []).some((a) => normalize(a, 'en') === answerKey)) continue;
    seen.add(k);
    others.push(w.translation);
    if (others.length === 3) break;
  }
  return {
    kind: 'select-meaning',
    id: uid('sm'),
    itemIds: [word.id],
    word,
    choices: shuffle([word.translation, ...others]),
    answer: word.translation,
  };
}

function selectWord(word: Word, pool: Word[]): SelectWordExercise {
  const wantEmoji = Boolean(word.emoji);
  const candidates = shuffle(pool).filter(
    (w) =>
      w.id !== word.id &&
      normalize(w.text) !== normalize(word.text) &&
      normalize(w.translation, 'en') !== normalize(word.translation, 'en') &&
      !(w.alt ?? []).some((a) => normalize(a, 'en') === normalize(word.translation, 'en')) &&
      !(word.alt ?? []).some((a) => normalize(a, 'en') === normalize(w.translation, 'en')),
  );
  const preferred = wantEmoji ? candidates.filter((w) => w.emoji) : candidates;
  const picked: Word[] = [];
  for (const w of [...preferred, ...candidates]) {
    if (picked.length === 3) break;
    if (!picked.includes(w)) picked.push(w);
  }
  return {
    kind: 'select-word',
    id: uid('sw'),
    itemIds: [word.id],
    prompt: word.translation,
    choices: shuffle([word, ...picked]),
    answerId: word.id,
  };
}

function translateTiles(course: Course, s: Sentence, direction: 'to-en' | 'to-target'): TranslateTilesExercise {
  const toEn = direction === 'to-en';
  const correct = toEn ? englishTiles(s) : targetTiles(course, s);
  const pool = toEn ? englishTokenPool(course) : targetTokenPool(course);
  return {
    kind: 'translate-tiles',
    id: uid('tt'),
    itemIds: [s.id],
    direction,
    sentence: s,
    prompt: toEn ? s.text : s.translation,
    tiles: shuffle([...correct, ...distractorTiles(correct, pool)]),
    accepted: toEn ? acceptedEnglish(s) : acceptedTarget(s),
  };
}

function typeTranslation(s: Sentence, direction: 'to-en' | 'to-target'): TypeTranslationExercise {
  const toEn = direction === 'to-en';
  return {
    kind: 'type-translation',
    id: uid('ty'),
    itemIds: [s.id],
    direction,
    sentence: s,
    prompt: toEn ? s.text : s.translation,
    accepted: toEn ? acceptedEnglish(s) : acceptedTarget(s),
  };
}

function listenTiles(course: Course, s: Sentence): ListenTilesExercise {
  const correct = targetTiles(course, s);
  return {
    kind: 'listen-tiles',
    id: uid('lt'),
    itemIds: [s.id],
    sentence: s,
    tiles: shuffle([...correct, ...distractorTiles(correct, targetTokenPool(course))]),
    accepted: acceptedTarget(s),
  };
}

function listenType(item: Word | Sentence): ListenTypeExercise {
  return {
    kind: 'listen-type',
    id: uid('ly'),
    itemIds: [item.id],
    text: item.text,
    translation: item.translation,
    accepted: acceptedTarget(item),
  };
}

function speak(item: Word | Sentence, fromMemory = false): SpeakExercise {
  return {
    kind: 'speak',
    id: uid('sp'),
    itemIds: [item.id],
    text: item.text,
    translation: item.translation,
    romanization: item.romanization,
    accepted: acceptedTarget(item),
    ...(fromMemory ? { fromMemory: true } : {}),
  };
}

const ARTICLES: Partial<Record<string, string[]>> = {
  es: ['el', 'la', 'los', 'las', 'un', 'una'],
  fr: ['le', 'la', 'les', 'un', 'une', "l'"],
  de: ['der', 'die', 'das', 'ein', 'eine'],
  it: ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', "l'"],
};

/** Forms accepted when recalling a word: the word itself, alternates, and the noun without its article. */
export function recallForms(course: Course, w: { text: string; altTexts?: string[] }): string[] {
  const forms = [w.text, ...(w.altTexts ?? [])];
  const articles = ARTICLES[course.id] ?? [];
  for (const f of [...forms]) {
    const lower = f.toLowerCase();
    for (const a of articles) {
      const rest = a.endsWith("'") ? (lower.startsWith(a) ? f.slice(a.length) : '') : lower.startsWith(a + ' ') ? f.slice(a.length + 1) : '';
      if (rest.trim()) forms.push(rest.trim());
    }
  }
  return [...new Set(forms)];
}

/** See the English, type the word from memory (latin scripts). */
function recallWord(course: Course, w: Word): TypeTranslationExercise {
  const forms = recallForms(course, w);
  return {
    kind: 'type-translation',
    id: uid('rc'),
    itemIds: [w.id],
    direction: 'to-target',
    sentence: { id: w.id, text: w.text, translation: w.translation, romanization: w.romanization, altTexts: forms.slice(1) },
    prompt: w.translation,
    accepted: forms,
  };
}

// ─── Cloze (fill the gap) ────────────────────────────────────────────────────

const EDGE_PUNCT_START = /^[¿¡"«(“]+/;
const EDGE_PUNCT_END = /[.,!?;:"»)”…。、！？]+$/;
/** Korean particles and endings that may follow a word inside one spaced token. */
const KO_SUFFIXES = ['이에요', '예요', '에서', '은', '는', '이', '가', '을', '를', '도', '에', '요', '와', '과', '랑', '이랑', '하고', '의', '로', '으로'];

const same = (a: string, b: string) => a.normalize('NFC').toLowerCase() === b.normalize('NFC').toLowerCase();

interface Gap {
  before: string;
  answer: string;
  after: string;
  word?: Word;
}

function findGap(course: Course, s: Sentence, words: Word[]): Gap | null {
  const byLength = [...words].sort((a, b) => b.text.length - a.text.length);
  if (isJa(course)) {
    const toks = s.tokens && s.tokens.length ? s.tokens : [s.text];
    const clean = toks.map((t) => t.replace(EDGE_PUNCT_END, '').replace(EDGE_PUNCT_START, ''));
    const at = (i: number, word?: Word): Gap => {
      const trail = toks[i].slice(toks[i].indexOf(clean[i]) + clean[i].length);
      return { before: toks.slice(0, i).join(''), answer: clean[i], after: trail + toks.slice(i + 1).join(''), word };
    };
    for (const w of byLength) {
      const i = clean.findIndex((c) => c && [w.text, ...(w.altTexts ?? [])].some((f) => same(f, c)));
      if (i >= 0) return at(i, w);
    }
    let best = -1;
    clean.forEach((c, i) => {
      if (c.length >= 2 && (best < 0 || c.length > clean[best].length)) best = i;
    });
    return best >= 0 ? at(best) : null;
  }

  const raw = s.text.split(/\s+/).filter(Boolean);
  const clean = raw.map((t) => t.replace(EDGE_PUNCT_START, '').replace(EDGE_PUNCT_END, ''));
  const lead = (i: number) => raw[i].match(EDGE_PUNCT_START)?.[0] ?? '';
  const trail = (i: number) => raw[i].match(EDGE_PUNCT_END)?.[0] ?? '';
  const join = (parts: string[]) => parts.join(' ');
  const span = (i: number, j: number, word?: Word): Gap => ({
    before: join(raw.slice(0, i)) + (i > 0 ? ' ' : '') + lead(i),
    answer: join(clean.slice(i, j + 1)),
    after: trail(j) + (j + 1 < raw.length ? ' ' + join(raw.slice(j + 1)) : ''),
    word,
  });

  for (const w of byLength) {
    for (const form of recallForms(course, w)) {
      const parts = tokenize(form);
      if (!parts.length) continue;
      for (let i = 0; i + parts.length <= clean.length; i++) {
        if (parts.every((p, k) => same(p, clean[i + k]))) return span(i, i + parts.length - 1, w);
      }
    }
    if (course.script === 'korean') {
      // A noun with a particle attached: blank just the noun ("물을" → "___을").
      for (let i = 0; i < clean.length; i++) {
        const c = clean[i];
        if (c.length > w.text.length && c.startsWith(w.text) && KO_SUFFIXES.includes(c.slice(w.text.length))) {
          const rest = c.slice(w.text.length);
          return {
            before: join(raw.slice(0, i)) + (i > 0 ? ' ' : '') + lead(i),
            answer: w.text,
            after: rest + trail(i) + (i + 1 < raw.length ? ' ' + join(raw.slice(i + 1)) : ''),
            word: w,
          };
        }
      }
    }
  }
  const minLen = canType(course) ? 3 : 2;
  let best = -1;
  clean.forEach((c, i) => {
    if (c.length >= minLen && (best < 0 || c.length > clean[best].length)) best = i;
  });
  return best >= 0 ? span(best, best) : null;
}

/** Fill the missing word(s) in a sentence. Typed in latin scripts, picked from 4 options otherwise. */
export function cloze(course: Course, s: Sentence, words: Word[]): ClozeExercise | null {
  const gap = findGap(course, s, words);
  if (!gap || !gap.answer) return null;
  const accepted = gap.word ? recallForms(course, gap.word).filter((f) => tokenize(f).length === tokenize(gap.answer).length || isJa(course)) : [];
  if (!accepted.some((a) => same(a, gap.answer))) accepted.unshift(gap.answer);
  const ex: ClozeExercise = {
    kind: 'cloze',
    id: uid('cz'),
    itemIds: gap.word ? [s.id, gap.word.id] : [s.id],
    sentence: s,
    before: gap.before,
    after: gap.after,
    answer: gap.answer,
    accepted,
  };
  if (!canType(course)) {
    const pool = [...new Set([...words.map((w) => w.text), ...targetTokenPool(course)])].filter(
      (t) => !accepted.some((a) => same(a, t)) && !same(t, gap.answer),
    );
    const others = sample(pool, 3);
    if (others.length < 3) return null;
    ex.choices = shuffle([gap.answer, ...others]);
  }
  return ex;
}

/** Whether an exercise made the learner produce language (typed, built, spoken) or pick it from options. */
export function answerKind(ex: Exercise): AnswerKind {
  switch (ex.kind) {
    case 'letter-intro':
    case 'select-meaning':
    case 'select-word':
    case 'match-pairs':
      return 'recognised';
    case 'translate-tiles':
      return ex.direction === 'to-target' ? 'produced' : 'recognised';
    case 'cloze':
      return ex.choices ? 'recognised' : 'produced';
    case 'type-translation':
    case 'listen-tiles':
    case 'listen-type':
    case 'speak':
      return 'produced';
  }
}

function matchPairs(words: Word[]): MatchPairsExercise | null {
  const seenT = new Set<string>();
  const seenE = new Set<string>();
  const pairs: MatchPairsExercise['pairs'] = [];
  for (const w of shuffle(words)) {
    const t = normalize(w.text);
    const e = normalize(w.translation, 'en');
    if (seenT.has(t) || seenE.has(e)) continue;
    // Words spelled the same in both languages ("no" → "no") would show two identical
    // cards, and could be confused with another pair's card.
    if (t === e || seenE.has(t) || seenT.has(e)) continue;
    seenT.add(t);
    seenE.add(e);
    pairs.push({ id: w.id, target: w.text, english: w.translation, romanization: w.romanization });
    if (pairs.length === 5) break;
  }
  if (pairs.length < 3) return null;
  return { kind: 'match-pairs', id: uid('mp'), itemIds: pairs.map((p) => p.id), pairs };
}

/** A varied exercise for one item, used by reviews. `hard` favours production over recognition. */
function exerciseForItem(course: Course, item: Word | Sentence, isWord: boolean, pool: Word[], ctx: BuildContext, hard: boolean): Exercise {
  const latin = canType(course);
  if (isWord) {
    const w = item as Word;
    const opts: (() => Exercise)[] = [() => selectMeaning(w, pool), () => selectWord(w, pool)];
    if (hard && latin) opts.push(() => listenType(w), () => recallWord(course, w), () => recallWord(course, w));
    if (ctx.speakingAllowed) opts.push(() => speak(w, hard));
    return opts[Math.floor(Math.random() * opts.length)]();
  }
  const s = item as Sentence;
  const opts: (() => Exercise)[] = [
    () => translateTiles(course, s, 'to-en'),
    () => translateTiles(course, s, 'to-target'),
    () => listenTiles(course, s),
  ];
  if (hard) {
    opts.push(() => typeTranslation(s, 'to-en'));
    if (latin) opts.push(() => typeTranslation(s, 'to-target'), () => listenType(s));
    const cz = cloze(course, s, pool);
    if (cz) opts.push(() => cz, () => cz);
  }
  if (ctx.speakingAllowed && targetTiles(course, s).length <= 7) opts.push(() => speak(s));
  return opts[Math.floor(Math.random() * opts.length)]();
}

// ─── Session builders ────────────────────────────────────────────────────────

// ─── Alphabet lessons ────────────────────────────────────────────────────────

/** A letter as a Word: its character is the "text", its sound the "translation". */
const letterWord = (l: Letter): Word => ({ id: l.id, text: l.char, translation: l.sound });

function letterIntro(l: Letter): LetterIntroExercise {
  return { kind: 'letter-intro', id: uid('li'), itemIds: [l.id], letter: l, voice: 'letter' };
}

/** See a letter (and hear it), pick its sound. */
function letterSound(l: Letter, pool: Letter[]): SelectMeaningExercise {
  return { ...selectMeaning(letterWord(l), pool.map(letterWord)), title: 'What sound does this make?', voice: 'letter' };
}

/** See a sound, pick the letter. */
function soundLetter(l: Letter, pool: Letter[]): SelectWordExercise {
  return { ...selectWord(letterWord(l), pool.map(letterWord)), title: 'Which letter makes the sound “{prompt}”?', voice: 'letter' };
}

/** Hear a letter, pick it. */
function hearLetter(l: Letter, pool: Letter[]): SelectWordExercise {
  // Letters read aloud the same way (Korean ㅇ and ㅏ are both "아") can't both be choices.
  const distinct = pool.filter((x) => x.say.trim() !== l.say.trim());
  return { ...selectWord(letterWord(l), distinct.map(letterWord)), title: 'Tap the letter you hear', listen: true, voice: 'letter' };
}

/** Read a whole word written in the new script: pick its pronunciation (non-latin scripts). */
function readWord(l: Letter, pool: Letter[]): SelectMeaningExercise | null {
  const asWord = (x: Letter): Word | null =>
    x.example.romanization ? { id: x.id, text: x.example.text, translation: x.example.romanization } : null;
  const target = asWord(l);
  if (!target) return null;
  const others = pool.filter((x) => x.example.text !== l.example.text).map(asWord).filter((w): w is Word => w !== null);
  if (others.length < 3) return null;
  return { ...selectMeaning(target, others), title: 'How do you read this word?' };
}

/** Hear the example word, type it (latin scripts): practises spelling the new sounds. */
function spellWord(l: Letter): ListenTypeExercise {
  return {
    ...listenType({ id: l.id, text: l.example.text, translation: l.example.translation }),
    itemIds: [l.id],
  };
}

function alphabetSession(course: Course, lessonId: string, ctx: BuildContext): Session | null {
  const found = findAlphabetLesson(course, lessonId);
  if (!found) return null;
  const { lesson, index } = found;
  const letters = lesson.letters;
  // Distractors come from letters taught so far; early on, borrow from the rest of the alphabet.
  const soFar = course.alphabet.lessons.slice(0, index + 1).flatMap((l) => l.letters);
  const pool = soFar.length >= 8 ? soFar : allLetters(course);
  const latin = canType(course);
  const repeat = Boolean(ctx.completed[lessonId]);
  const ex: Exercise[] = [];

  if (!repeat) {
    // Meet each letter, then check it straight away.
    for (const l of letters) {
      ex.push(letterIntro(l));
      ex.push(letterSound(l, pool));
    }
  } else {
    for (const l of shuffle(letters)) ex.push(letterSound(l, pool));
  }
  const mp = matchPairs(letters.map(letterWord));
  if (mp) ex.push({ ...mp, voice: 'letter' });
  for (const l of sample(letters, repeat ? 3 : 2)) ex.push(soundLetter(l, pool));
  for (const l of sample(letters, repeat ? 3 : 2)) ex.push(hearLetter(l, pool));
  for (const l of sample(letters, 2)) {
    const r = latin ? spellWord(l) : readWord(l, pool);
    if (r) ex.push(r);
  }
  return { mode: 'lesson', title: lesson.title, nodeId: lessonId, exercises: ex, costsHearts: true };
}

function lessonSession(course: Course, lessonId: string, ctx: BuildContext): Session | null {
  if (findAlphabetLesson(course, lessonId)) return alphabetSession(course, lessonId, ctx);
  const found = findLesson(course, lessonId);
  if (!found) return null;
  const { lesson, unit } = found;
  const latin = canType(course);
  const repeat = Boolean(ctx.completed[lessonId]);
  const unitWords = unit.lessons.flatMap((l) => l.words);
  const pool = unitWords.length >= 6 ? unitWords : allWords(course);
  const ex: Exercise[] = [];
  const words = lesson.words;
  const sentences = shuffle(lesson.sentences);

  if (!repeat) {
    // 1) Introduce every new word (picture cards when possible), speak the first one.
    words.forEach((w, i) => {
      ex.push(w.emoji && i % 2 === 0 ? selectWord(w, pool) : selectMeaning(w, pool));
      if (i === 0 && ctx.speakingAllowed) ex.push(speak(w));
    });
    // 2) Consolidate with a matching round.
    const mp = matchPairs(words);
    if (mp) ex.push(mp);
    // 3) Sentences: recognition → production → listening.
    const kinds = ['tiles-en', 'tiles-target', 'listen', 'type-en'] as const;
    sentences.slice(0, 4).forEach((s, i) => {
      const k = kinds[i % kinds.length];
      if (k === 'tiles-en') ex.push(translateTiles(course, s, 'to-en'));
      else if (k === 'tiles-target') ex.push(translateTiles(course, s, 'to-target'));
      else if (k === 'listen') ex.push(listenTiles(course, s));
      else ex.push(typeTranslation(s, 'to-en'));
    });
    // 4) Fill a gap: recall a word inside a sentence.
    const gapSentence = sentences[4] ?? sentences[sentences.length - 1];
    const cz = gapSentence ? cloze(course, gapSentence, unitWords) : null;
    if (cz) ex.push(cz);
    // 5) Say a full sentence out loud.
    const sayable = sentences.find((s) => targetTiles(course, s).length <= 6) ?? sentences[0];
    if (sayable && ctx.speakingAllowed) ex.push(speak(sayable));
    // 6) Dictation of one word, then recall another from its meaning alone.
    if (latin && words.length) ex.push(listenType(words[words.length - 1]));
    if (words.length > 1) {
      if (latin) ex.push(recallWord(course, words[1]));
      else if (ctx.speakingAllowed) ex.push(speak(words[1], true));
    }
  } else {
    // Replay: harder mix, production-heavy.
    sample(words, 2).forEach((w) => ex.push(latin ? listenType(w) : selectMeaning(w, pool)));
    const mp = matchPairs(words);
    if (mp) ex.push(mp);
    sentences.forEach((s, i) => {
      if (i % 3 === 0) ex.push(latin ? typeTranslation(s, 'to-target') : translateTiles(course, s, 'to-target'));
      else if (i % 3 === 1) ex.push(typeTranslation(s, 'to-en'));
      else ex.push(latin ? listenType(s) : listenTiles(course, s));
    });
    for (const s of sample(sentences, 2)) {
      const cz = cloze(course, s, unitWords);
      if (cz) ex.push(cz);
    }
    if (latin) sample(words, 1).forEach((w) => ex.push(recallWord(course, w)));
    if (ctx.speakingAllowed) {
      sample(words, 1).forEach((w) => ex.push(speak(w, true)));
      const sayable = sentences.find((s) => targetTiles(course, s).length <= 7);
      if (sayable) ex.push(speak(sayable));
    }
  }

  return { mode: 'lesson', title: lesson.title, nodeId: lessonId, exercises: ex, costsHearts: true };
}

function unitReviewSession(course: Course, unitId: string, ctx: BuildContext): Session | null {
  const unit = findUnit(course, unitId);
  if (!unit) return null;
  const words = unit.lessons.flatMap((l) => l.words);
  const sentences = unit.lessons.flatMap((l) => l.sentences);
  const items: { item: Word | Sentence; isWord: boolean }[] = [
    ...sample(words, 6).map((w) => ({ item: w as Word | Sentence, isWord: true })),
    ...sample(sentences, 8).map((s) => ({ item: s as Word | Sentence, isWord: false })),
  ];
  const ex = shuffle(items).map(({ item, isWord }) => exerciseForItem(course, item, isWord, words, ctx, true));
  const mp = matchPairs(words);
  if (mp) ex.splice(Math.min(4, ex.length), 0, mp);
  return { mode: 'unit-review', title: `${unit.title} — Unit review`, nodeId: `${unitId}:review`, exercises: ex, costsHearts: true };
}

function srsReviewSession(course: Course, ctx: BuildContext): Session | null {
  const { words, sentences } = learnedItemIds(course, ctx.completed);
  const candidates = [...words, ...sentences];
  if (candidates.length === 0) return null;
  const idx = getItemIndex(course);
  const pool = allWords(course).filter((w) => words.includes(w.id));
  const pickPool = pool.length >= 4 ? pool : allWords(course);
  const ids = pickForReview(ctx.srs, candidates, 10);
  const ex = ids.map((id) => {
    // Once an item has lasted a few days, ask for it from memory rather than from options.
    const hard = (ctx.srs[id]?.s ?? 0) >= 3;
    const w = idx.words.get(id);
    if (w) return exerciseForItem(course, w, true, pickPool, ctx, hard);
    return exerciseForItem(course, idx.sentences.get(id)!, false, pickPool, ctx, hard);
  });
  return { mode: 'review', title: 'Smart review', exercises: ex, costsHearts: false };
}

function speakSession(course: Course, ctx: BuildContext): Session | null {
  if (!ctx.speakingAllowed) return null;
  const { words, sentences } = learnedItemIds(course, ctx.completed);
  const idx = getItemIndex(course);
  // Before any lesson is done, drill the first lesson's words so voice works from day one.
  const wordIds = words.length ? words : (allLessons(course)[0]?.words.map((w) => w.id) ?? []);
  const shortSentences = sentences.filter((id) => targetTiles(course, idx.sentences.get(id)!).length <= 6);
  const picked = [...pickForReview(ctx.srs, wordIds, 6), ...pickForReview(ctx.srs, shortSentences, 3)];
  if (picked.length === 0) return null;
  const ex = picked.map((id) => speak(idx.words.get(id) ?? idx.sentences.get(id)!));
  return { mode: 'speak', title: 'Pronunciation drill', exercises: ex, costsHearts: false };
}

function listenSession(course: Course, ctx: BuildContext): Session | null {
  const { words, sentences } = learnedItemIds(course, ctx.completed);
  if (words.length + sentences.length === 0) return null;
  const idx = getItemIndex(course);
  const latin = canType(course);
  const ex: Exercise[] = [];
  pickForReview(ctx.srs, sentences, 7).forEach((id, i) => {
    const s = idx.sentences.get(id)!;
    ex.push(latin && i % 2 === 1 ? listenType(s) : listenTiles(course, s));
  });
  const wordPool = words.map((id) => idx.words.get(id)!);
  pickForReview(ctx.srs, words, 10 - ex.length).forEach((id) => {
    const w = idx.words.get(id)!;
    ex.push(latin ? listenType(w) : selectMeaning(w, wordPool.length >= 4 ? wordPool : allWords(course)));
  });
  return { mode: 'listen', title: 'Listening practice', exercises: shuffle(ex), costsHearts: false };
}

/**
 * Build a playable session. Returns null when the session can't be built
 * (unknown node, nothing learned yet, or speaking unavailable for a speak drill).
 * - lesson:       nodeId = lesson id
 * - unit-review:  nodeId = `${unitId}:review`
 * - review | speak | listen: no nodeId
 */
export function buildSession(mode: SessionMode, course: Course, ctx: BuildContext, nodeId?: string): Session | null {
  switch (mode) {
    case 'lesson':
      return nodeId ? lessonSession(course, nodeId, ctx) : null;
    case 'unit-review': {
      const node = nodeId ? findNode(course, nodeId) : undefined;
      return node && node.kind === 'review' ? unitReviewSession(course, node.unitId, ctx) : null;
    }
    case 'review':
      return srsReviewSession(course, ctx);
    case 'speak':
      return speakSession(course, ctx);
    case 'listen':
      return listenSession(course, ctx);
  }
}

// ─── Grading ─────────────────────────────────────────────────────────────────

/**
 * Grade a check-based exercise. `response` formats:
 * - select-meaning: the chosen English string
 * - select-word:    the chosen Word id
 * - *-tiles:        the chosen tiles joined with a single space
 * - type / listen-type: the typed text
 * Self-graded kinds (speak, match-pairs) grade themselves; calling this for
 * them returns `correct: false`.
 */
export function gradeExercise(ex: Exercise, response: string, course: Course): ExerciseResult {
  const ja = isJa(course);
  switch (ex.kind) {
    case 'letter-intro':
      return { correct: true, response, correctAnswer: '' };
    case 'select-meaning':
      return { correct: response === ex.answer, response, correctAnswer: ex.answer };
    case 'select-word': {
      const answer = ex.choices.find((c) => c.id === ex.answerId)!;
      const chosen = ex.choices.find((c) => c.id === response);
      return { correct: response === ex.answerId, response: chosen?.text ?? response, correctAnswer: answer.text };
    }
    case 'translate-tiles':
    case 'type-translation': {
      const toEn = ex.direction === 'to-en';
      return fromAccept(response, ex.accepted, toEn ? 'en' : course.id, !toEn && ja, ex.kind === 'type-translation');
    }
    case 'listen-tiles':
      return fromAccept(response, ex.accepted, course.id, ja, false);
    case 'listen-type':
      return fromAccept(response, ex.accepted, course.id, ja, true);
    case 'cloze': {
      if (ex.choices) return { correct: response === ex.answer, response, correctAnswer: ex.sentence.text };
      const r = fromAccept(response, ex.accepted, course.id, false, true);
      return { ...r, correctAnswer: ex.sentence.text };
    }
    case 'speak':
    case 'match-pairs':
      return { correct: false, response, correctAnswer: ex.kind === 'speak' ? ex.text : '' };
  }
}

function fromAccept(response: string, accepted: string[], lang: string, spaceless: boolean, typed: boolean): ExerciseResult {
  const r = acceptAnswer(response, accepted, lang, spaceless);
  const primary = accepted[0] ?? '';
  switch (r.quality) {
    case 'exact':
      return { correct: true, response, correctAnswer: primary };
    case 'accent':
      return { correct: true, response, correctAnswer: r.matched, note: `Watch the accents: ${r.matched}` };
    case 'typo':
      return typed
        ? { correct: true, response, correctAnswer: r.matched, note: `You have a typo: ${r.matched}` }
        : { correct: false, response, correctAnswer: primary };
    case 'wrong':
      return { correct: false, response, correctAnswer: primary };
  }
}
