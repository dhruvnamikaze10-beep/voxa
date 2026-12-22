// Voice engine: text-to-speech (speechSynthesis) + speech recognition
// (Web Speech API) + pronunciation scoring. Browser-only, no backend.
//
// Speech recognition works in Chrome, Edge and Safari (Chrome/Edge stream the
// audio to the vendor's servers, so it needs a network connection). Firefox has
// no recognition: callers must check `isRecognitionSupported()` and degrade.

import { compact, normalize, similarity, stripAccents } from './text';
import { isNative, nativeListen, nativeRequestMic, nativeSpeak, nativeStopSpeaking } from './nativeSpeech';
import { clipKey, type ClipVoice } from './clipKey';

// ─── Text to speech ──────────────────────────────────────────────────────────

export function isTTSSupported(): boolean {
  if (isNative()) return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

let voicesCache: SpeechSynthesisVoice[] = [];
let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;

/** Resolves with the voice list (Chrome loads it asynchronously). */
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (isNative() || !isTTSSupported()) return Promise.resolve([]);
  if (voicesReady) return voicesReady;
  voicesReady = new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const done = () => {
      voicesCache = synth.getVoices();
      resolve(voicesCache);
    };
    const initial = synth.getVoices();
    if (initial.length) {
      voicesCache = initial;
      resolve(initial);
      return;
    }
    synth.addEventListener('voiceschanged', done, { once: true });
    // Some browsers never fire voiceschanged — fall back after a moment.
    setTimeout(done, 1500);
  });
  return voicesReady;
}

/** Voices for a BCP-47 tag like "es-ES" (exact region first, then same language). */
export function voicesFor(lang: string): SpeechSynthesisVoice[] {
  if (isNative()) return [];
  const base = lang.split('-')[0].toLowerCase();
  const all = voicesCache.length ? voicesCache : isTTSSupported() ? window.speechSynthesis.getVoices() : [];
  const exact = all.filter((v) => v.lang.toLowerCase().replace('_', '-') === lang.toLowerCase());
  const same = all.filter((v) => v.lang.toLowerCase().startsWith(base) && !exact.includes(v));
  // Prefer natural/online voices, which sound much better.
  const rank = (v: SpeechSynthesisVoice) => (/natural|neural|online|google|premium|enhanced/i.test(v.name) ? 0 : 1);
  return [...exact.sort((a, b) => rank(a) - rank(b)), ...same.sort((a, b) => rank(a) - rank(b))];
}

export interface SpeakOptions {
  /** 0.5–1.5; 1 is natural speed. */
  rate?: number;
  /** Preferred voice URI (from settings), used when no recording exists. */
  voiceURI?: string;
  /** Recorded voice to use: 'partner' is the other person in a dialogue. */
  voice?: ClipVoice;
  /** Play human recordings when available (default true). */
  recordings?: boolean;
}

// ─── Human voice recordings ─────────────────────────────────────────────────
// Every course phrase is pre-recorded with natural neural voices
// (scripts/gen_audio.py) and shipped in public/audio/<lang>/. Text that was
// not recorded (e.g. live AI chat replies) falls back to the device voice.

const manifests = new Map<string, Promise<Record<string, string> | null>>();

/** Loads (once) the phrase → clip index for a language like "ko-KR". */
export function preloadRecordings(lang: string): Promise<Record<string, string> | null> {
  const code = lang.split('-')[0].toLowerCase();
  let p = manifests.get(code);
  if (!p) {
    p = fetch(`/audio/${code}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : null))
      .catch(() => null);
    manifests.set(code, p);
  }
  return p;
}

/** URL of the recording for `text` (falls back to the main voice), or null when there is none. */
export async function recordingUrl(text: string, lang: string, voice: ClipVoice = 'main'): Promise<string | null> {
  return findRecording(text, lang, voice);
}

async function findRecording(text: string, lang: string, voice: ClipVoice): Promise<string | null> {
  if (lang.toLowerCase().startsWith('en')) return null;
  const index = await preloadRecordings(lang);
  if (!index) return null;
  const id = index[clipKey(text, voice)] ?? (voice !== 'main' ? index[clipKey(text)] : undefined);
  return id ? `/audio/${lang.split('-')[0].toLowerCase()}/${id}.mp3` : null;
}

/** The clip playing now, with a way to finish its promise when it is stopped. */
let current: { audio: HTMLAudioElement; finish: () => void } | null = null;

/** Plays a clip; resolves true when it played to the end (or was stopped), false if it couldn't play. */
function playRecording(src: string, rate: number): Promise<boolean> {
  stopRecording();
  // A fresh element per clip, so late events from an old clip can never end this one.
  const audio = new Audio(src);
  audio.preservesPitch = true;
  audio.defaultPlaybackRate = audio.playbackRate = rate;
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (current?.audio === audio) current = null;
      resolve(ok);
    };
    current = { audio, finish: () => done(true) };
    audio.addEventListener('ended', () => done(true), { once: true });
    audio.addEventListener('error', () => done(false), { once: true });
    audio.play().catch(() => done(false));
  });
}

function stopRecording(): void {
  if (!current) return;
  const { audio, finish } = current;
  current = null;
  audio.pause();
  finish();
}

let speakToken = 0;

/**
 * Speak `text` in `lang`. Resolves when finished (or cancelled / failed —
 * it never rejects, so UI code can simply `await` it).
 */
export async function speak(text: string, lang: string, opts: SpeakOptions = {}): Promise<void> {
  if (!text.trim()) return;
  const rate = Math.min(1.5, Math.max(0.5, opts.rate ?? 1));
  // One token for the whole call: a later speak() or stopSpeaking() during any await wins.
  const token = ++speakToken;
  const superseded = () => token !== speakToken;
  stopRecording();
  if (isTTSSupported()) {
    if (isNative()) void nativeStopSpeaking();
    else window.speechSynthesis.cancel();
  }

  if (opts.recordings !== false) {
    const clip = await findRecording(text, lang, opts.voice ?? 'main');
    if (superseded()) return;
    // Below ~0.7× time-stretched speech starts to sound smeared.
    if (clip && (await playRecording(clip, Math.max(0.7, rate)))) return;
    if (superseded()) return;
  }

  if (!isTTSSupported()) return;
  if (isNative()) return nativeSpeak(text, lang, rate);

  await loadVoices();
  if (superseded()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  // Chrome sometimes ignores speak() right after cancel(); a tiny delay fixes it.
  await new Promise((r) => setTimeout(r, 40));
  if (superseded()) return;

  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    const voices = voicesFor(lang);
    const chosen = (opts.voiceURI && voices.find((v) => v.voiceURI === opts.voiceURI)) || voices[0];
    if (chosen) u.voice = chosen;
    // Safety net: Chrome occasionally never fires onend.
    const guard = setTimeout(resolve, 1500 + (text.length * 120) / u.rate);
    const finish = () => {
      clearTimeout(guard);
      resolve();
    };
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
  });
}

export function stopSpeaking(): void {
  speakToken++;
  stopRecording();
  if (isNative()) return nativeStopSpeaking();
  if (isTTSSupported()) window.speechSynthesis.cancel();
}

// ─── Speech recognition ──────────────────────────────────────────────────────

interface RecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface RecognitionResult {
  readonly length: number;
  isFinal: boolean;
  [index: number]: RecognitionAlternative;
}
interface RecognitionEvent {
  resultIndex: number;
  results: { readonly length: number; [index: number]: RecognitionResult };
}
interface RecognitionErrorEvent {
  error: string;
}
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecognitionSupported(): boolean {
  if (isNative()) return true;
  return getRecognitionCtor() !== null;
}

export type ListenErrorCode =
  | 'unsupported'
  | 'not-allowed' // mic permission denied
  | 'no-speech' // heard nothing
  | 'audio-capture' // no microphone
  | 'network' // recognition service unreachable
  | 'aborted'
  | 'unknown';

export interface ListenOutcome {
  /** All candidate transcripts, best first. Empty on error. */
  transcripts: string[];
  error?: ListenErrorCode;
}

export interface ListenHandle {
  /** Resolves once recognition ends. Never rejects. */
  result: Promise<ListenOutcome>;
  /** Stop listening and resolve with what was heard so far. */
  stop(): void;
  /** Cancel without a result (resolves with error 'aborted'). */
  abort(): void;
}

export interface ListenOptions {
  /** Live partial transcript while the learner is talking. */
  onInterim?: (text: string) => void;
  /** Hard stop after this many ms (default 7000). */
  maxMs?: number;
}

export const LISTEN_ERROR_MESSAGES: Record<ListenErrorCode, string> = {
  unsupported: "Your browser can't do speech recognition. Try Chrome, Edge or Safari.",
  'not-allowed': 'Microphone access is blocked. Allow the mic in your browser’s site settings, then try again.',
  'no-speech': "I didn't hear anything. Tap the mic and speak clearly.",
  'audio-capture': 'No microphone was found. Plug one in or check your system settings.',
  network: 'The speech service is unreachable. Check your internet connection.',
  aborted: 'Listening was cancelled.',
  unknown: 'Something went wrong with the microphone. Please try again.',
};

/** Start listening in `lang`. Only one recognition runs at a time. */
let active: RecognitionLike | null = null;

export function listen(lang: string, opts: ListenOptions = {}): ListenHandle {
  if (isNative()) {
    stopSpeaking();
    return nativeListen(lang, { onInterim: opts.onInterim, maxMs: opts.maxMs ?? 7000 });
  }
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    return { result: Promise.resolve({ transcripts: [], error: 'unsupported' }), stop() {}, abort() {} };
  }
  if (active) {
    try {
      active.abort();
    } catch {
      /* ignore */
    }
  }
  stopSpeaking(); // never record our own TTS

  const rec = new Ctor();
  active = rec;
  rec.lang = lang;
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 5;

  let finals: string[] = [];
  let interim = '';
  let error: ListenErrorCode | undefined;
  let aborted = false;

  const result = new Promise<ListenOutcome>((resolve) => {
    const timer = setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
    }, opts.maxMs ?? 7000);

    rec.onresult = (e) => {
      interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          const alts: string[] = [];
          for (let k = 0; k < res.length; k++) alts.push(res[k].transcript.trim());
          finals = alts.filter(Boolean);
        } else {
          interim += res[0]?.transcript ?? '';
        }
      }
      opts.onInterim?.(interim || finals[0] || '');
    };
    rec.onerror = (e) => {
      const known: ListenErrorCode[] = ['not-allowed', 'no-speech', 'audio-capture', 'network', 'aborted'];
      error = (known as string[]).includes(e.error)
        ? (e.error as ListenErrorCode)
        : e.error === 'service-not-allowed'
          ? 'not-allowed'
          : 'unknown';
    };
    rec.onend = () => {
      clearTimeout(timer);
      if (active === rec) active = null;
      if (aborted) return resolve({ transcripts: [], error: 'aborted' });
      const transcripts = finals.length ? finals : interim.trim() ? [interim.trim()] : [];
      if (transcripts.length) return resolve({ transcripts });
      resolve({ transcripts: [], error: error ?? 'no-speech' });
    };
    try {
      rec.start();
    } catch {
      clearTimeout(timer);
      resolve({ transcripts: [], error: 'unknown' });
    }
  });

  return {
    result,
    stop() {
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
    },
    abort() {
      aborted = true;
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
    },
  };
}

/** Ask for microphone permission up front (used by the mic check). */
export async function requestMicPermission(): Promise<'granted' | 'denied' | 'unavailable'> {
  if (isNative()) return nativeRequestMic();
  if (!navigator.mediaDevices?.getUserMedia) return 'unavailable';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return 'granted';
  } catch (err) {
    const name = (err as DOMException)?.name;
    return name === 'NotFoundError' ? 'unavailable' : 'denied';
  }
}

// ─── Pronunciation scoring ───────────────────────────────────────────────────

export interface WordScore {
  word: string;
  matched: boolean;
}

export interface PronunciationScore {
  /** 0–100 */
  score: number;
  passed: boolean;
  /** Best transcript the score was computed from. */
  heard: string;
  /** Per-word breakdown of the target (per-character chunks for Japanese). */
  words: WordScore[];
}

/** Score needed to pass a speaking exercise. */
export const PASS_SCORE = 75;

/**
 * Compare recognition transcripts against the accepted target texts.
 * Accent-insensitive (recognisers are inconsistent with accents) and
 * punctuation-insensitive. For space-less scripts we compare characters.
 */
export function scorePronunciation(
  transcripts: string[],
  accepted: string[],
  spaceless = false,
): PronunciationScore {
  const prep = (s: string) => stripAccents(normalize(s));
  let best: PronunciationScore = {
    score: 0,
    passed: false,
    heard: transcripts[0] ?? '',
    words: tokensOf(accepted[0] ?? '', spaceless).map((w) => ({ word: w, matched: false })),
  };

  for (const target of accepted) {
    const tWords = tokensOf(target, spaceless);
    const tNorm = tWords.map(prep);
    for (const heardRaw of transcripts) {
      const h = prep(heardRaw);
      let score: number;
      let words: WordScore[];
      if (spaceless) {
        const tc = compact(tNorm.join(''));
        const hc = compact(h);
        score = Math.round(similarity(tc, hc) * 100);
        // Character-level highlight: a target char is matched if it appears in the heard text.
        words = tWords.map((w) => ({ word: w, matched: hc.includes(prep(w)) }));
      } else {
        const hWords = h.split(' ').filter(Boolean);
        const used = new Set<number>();
        words = tWords.map((w, i) => {
          const t = tNorm[i];
          let hit = -1;
          for (let k = 0; k < hWords.length; k++) {
            if (used.has(k)) continue;
            if (hWords[k] === t || (t.length > 3 && similarity(hWords[k], t) >= 0.75)) {
              hit = k;
              break;
            }
          }
          if (hit >= 0) used.add(hit);
          return { word: w, matched: hit >= 0 };
        });
        const wordRatio = words.length ? words.filter((w) => w.matched).length / words.length : 0;
        const whole = similarity(tNorm.join(' '), h);
        score = Math.round(Math.max(wordRatio, whole) * 100);
      }
      if (score > best.score) best = { score, passed: score >= PASS_SCORE, heard: heardRaw, words };
    }
  }
  return best;
}

function tokensOf(text: string, spaceless: boolean): string[] {
  const clean = text.trim();
  if (!spaceless) return clean.split(/\s+/).filter((w) => normalize(w) !== '');
  // Japanese: show each non-punctuation character as its own chunk.
  return Array.from(clean).filter((c) => !/[\s。、！？「」・,.!?]/.test(c));
}
