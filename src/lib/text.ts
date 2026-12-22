// Text normalisation, similarity and answer acceptance.

const EN_CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am',
  "you're": 'you are',
  "we're": 'we are',
  "they're": 'they are',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "that's": 'that is',
  "what's": 'what is',
  "where's": 'where is',
  "who's": 'who is',
  "there's": 'there is',
  "here's": 'here is',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'cannot',
  "won't": 'will not',
  "i've": 'i have',
  "you've": 'you have',
  "we've": 'we have',
  "they've": 'they have',
  "i'll": 'i will',
  "you'll": 'you will',
  "we'll": 'we will',
  "i'd": 'i would',
  "let's": 'let us',
};

/** Strip diacritics: "está" → "esta", "ß" stays, Japanese untouched (only combining marks removed in latin). */
export function stripAccents(s: string): string {
  // Only strip combining marks that follow latin letters, so Japanese dakuten (が) survive NFD→NFC.
  return s
    .normalize('NFD')
    .replace(/([a-zA-Z])[\u0300-\u036f]+/g, '$1')
    .normalize('NFC');
}

/**
 * Canonical comparison form: lowercase, curly quotes → straight, punctuation
 * removed, whitespace collapsed. English contractions are expanded when `lang === 'en'`.
 */
export function normalize(input: string, lang: string = 'xx'): string {
  let s = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`´]/g, "'")
    .replace(/[\u201c\u201d«»„]/g, '"');

  if (lang === 'en') {
    s = s
      .split(/\s+/)
      .map((w) => EN_CONTRACTIONS[w.replace(/[.,!?;:"]/g, '')] ?? w)
      .join(' ');
  }

  s = s
    // Remove punctuation (latin + CJK + Spanish inverted marks). Keep apostrophes inside words (French l'eau).
    .replace(/[.,!?;:"¿¡()[\]{}…\-–—/\\。、！？「」『』・～〜]/g, ' ')
    .replace(/(^|\s)'|'(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

/** Remove all spaces — used for scripts without word boundaries. */
export function compact(s: string): string {
  return s.replace(/\s+/g, '');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

/** 0..1 similarity based on edit distance. */
export function similarity(a: string, b: string): number {
  if (!a && !b) return 1;
  const max = Math.max(a.length, b.length);
  return 1 - levenshtein(a, b) / max;
}

export type MatchQuality = 'exact' | 'accent' | 'typo' | 'wrong';

export interface AcceptResult {
  quality: MatchQuality;
  /** The accepted answer the response was matched against (or the first accepted). */
  matched: string;
}

/**
 * Compare a learner response with all accepted answers.
 * - exact: identical after normalisation
 * - accent: identical once accents are stripped (counts as correct, with a note)
 * - typo: one edit away on an answer of ≥ 5 letters (counts as correct, with a note)
 * `lang` is 'en' for English answers, or the course code for target-language answers.
 * `spaceless` compares with spaces removed (Japanese).
 */
export function acceptAnswer(
  response: string,
  accepted: string[],
  lang: string,
  spaceless = false,
): AcceptResult {
  const prep = (s: string) => {
    const n = normalize(s, lang);
    return spaceless ? compact(n) : n;
  };
  const r = prep(response);
  const answers = accepted.filter(Boolean);
  if (!r || answers.length === 0) return { quality: 'wrong', matched: answers[0] ?? '' };

  for (const a of answers) if (prep(a) === r) return { quality: 'exact', matched: a };

  const rs = stripAccents(r);
  for (const a of answers) if (stripAccents(prep(a)) === rs) return { quality: 'accent', matched: a };

  // Written without spaces, a one-character change is usually a different word or particle.
  if (!spaceless) {
    for (const a of answers) {
      if (isTypo(stripAccents(prep(a)), rs, lang === 'en')) return { quality: 'typo', matched: a };
    }
  }
  return { quality: 'wrong', matched: answers[0] };
}

/**
 * A forgivable slip: the same words except one, and that word is one letter off.
 * Short words never count ("she"/"he", "cat"/"car" change the meaning), and in the
 * target language a change in the last two letters is a different ending
 * ("habla"/"hablo"), which is grammar, not a typo.
 */
function isTypo(answer: string, response: string, english: boolean): boolean {
  const aw = answer.split(' ');
  const rw = response.split(' ');
  if (aw.length !== rw.length) return false;
  let diffAt = -1;
  for (let i = 0; i < aw.length; i++) {
    if (aw[i] === rw[i]) continue;
    if (diffAt !== -1) return false;
    diffAt = i;
  }
  if (diffAt === -1) return false;
  const a = aw[diffAt];
  const r = rw[diffAt];
  if (a.length < (english ? 5 : 6) || levenshtein(a, r) !== 1) return false;
  if (english) return true;
  let i = 0;
  while (i < a.length && i < r.length && a[i] === r[i]) i++;
  return i < Math.min(a.length, r.length) - 2;
}

/** Split a target sentence into tiles: words without surrounding punctuation. */
export function tokenize(text: string): string[] {
  return text
    .split(/\s+/)
    .map((w) => w.replace(/^[¿¡"«(“]+|[.,!?;:"»)”…。、！？]+$/g, ''))
    .filter(Boolean);
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}
