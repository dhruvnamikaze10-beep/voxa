// Lists every phrase the app can speak, per language, for scripts/gen_audio.py.
// Usage: npx --yes tsx scripts/dump-speech.ts  → writes .audio-cache/texts.json

import { mkdirSync, writeFileSync } from 'node:fs';
import type { Course, LanguageCode } from '../src/types';
import { tokenize } from '../src/lib/text';
import { clipId, clipKey, type ClipVoice } from '../src/lib/clipKey';
import { OPENERS } from '../src/data/personas';
import { EXTRAS, SOUND_VOICES } from '../src/data/extras';

const loaders: Record<LanguageCode, () => Promise<Course>> = {
  es: async () => (await import('../src/data/courses/es')).spanish,
  fr: async () => (await import('../src/data/courses/fr')).french,
  de: async () => (await import('../src/data/courses/de')).german,
  it: async () => (await import('../src/data/courses/it')).italian,
  ja: async () => (await import('../src/data/courses/ja')).japanese,
  ko: async () => (await import('../src/data/courses/ko')).korean,
};

/**
 * Free Microsoft neural voices (via edge-tts): a teacher voice, a second person for
 * dialogues, and (where a good one exists) a third speaker for sound training.
 */
const VOICES: Record<LanguageCode, { main: string; partner: string; extra?: string }> = {
  es: { main: 'es-ES-ElviraNeural', partner: 'es-ES-AlvaroNeural', extra: 'es-ES-XimenaNeural' },
  fr: { main: 'fr-FR-YvetteNeural', partner: 'fr-FR-YvesNeural' },
  de: { main: 'de-DE-TanjaNeural', partner: 'de-DE-ChristophNeural', extra: 'de-AT-IngridNeural' },
  it: { main: 'it-IT-IsabellaNeural', partner: 'it-IT-DiegoNeural' },
  ja: { main: 'ja-JP-NanamiNeural', partner: 'ja-JP-KeitaNeural' },
  ko: { main: 'ko-KR-SunHiNeural', partner: 'ko-KR-InJoonNeural', extra: 'ko-KR-HyunsuMultilingualNeural' },
};

interface Item {
  id: string;
  key: string;
  text: string;
  voice: string;
}

const out: Record<string, { items: Item[] }> = {};
let total = 0;

for (const code of Object.keys(loaders) as LanguageCode[]) {
  const course = await loaders[code]();
  const items = new Map<string, Item>();
  const add = (text: string | undefined, voice: ClipVoice = 'main', spoken = text) => {
    if (!text || !text.trim() || !spoken?.trim()) return;
    const key = clipKey(text, voice);
    if (items.has(key)) return;
    // Letters are read by the teaching voice, as written in `say`.
    const speaker = voice === 'letter' ? 'main' : voice;
    const name = VOICES[code][speaker];
    if (!name) throw new Error(`${code}: no "${speaker}" voice configured`);
    items.set(key, { id: clipId(key), key, text: spoken.trim(), voice: name });
  };
  const tiles = (text: string, tokens?: string[]) => (tokens?.length ? tokens : tokenize(text)).forEach((t) => add(t));

  add(course.nativeName);
  for (const lesson of course.alphabet.lessons) {
    for (const l of lesson.letters) {
      add(l.char, 'letter', l.say);
      add(l.example.text);
    }
  }
  for (const unit of course.units) {
    for (const ex of unit.tip.examples) add(ex.text);
    for (const lesson of unit.lessons) {
      for (const w of lesson.words) {
        add(w.text);
        w.altTexts?.forEach((t) => add(t));
        tiles(w.text);
      }
      for (const s of lesson.sentences) {
        add(s.text);
        s.altTexts?.forEach((t) => add(t));
        tiles(s.text, s.tokens);
      }
    }
    for (const turn of unit.dialogue.turns) {
      // The coach is the other person in the conversation; "you" lines are models for the learner.
      add(turn.text, turn.speaker === 'coach' ? 'partner' : 'main');
      if (turn.speaker === 'you') turn.altTexts?.forEach((t) => add(t));
      tiles(turn.text);
    }
  }
  for (const o of OPENERS[code]) add(o.text);
  const extras = EXTRAS[code];
  for (const story of extras.stories) {
    for (const line of story.lines) {
      add(line.text);
      // Tappable words, split and cleaned exactly as the Stories reader does.
      const words = code === 'ja' && line.tokens?.length ? line.tokens : line.text.split(/\s+/);
      for (const w of words) add(w.replace(/[.,!?;:¿¡"«»“”…。、！？]/g, ''));
    }
  }
  for (const contrast of extras.sounds) {
    for (const set of contrast.sets) for (const w of set) for (const v of SOUND_VOICES[code]) add(w.text, v);
  }

  // Two different phrases must never share a file name.
  const ids = new Map<string, string>();
  for (const it of items.values()) {
    const prev = ids.get(it.id);
    if (prev && prev !== it.key) throw new Error(`clip id collision in ${code}: "${prev}" vs "${it.key}"`);
    ids.set(it.id, it.key);
  }

  out[code] = { items: [...items.values()] };
  total += items.size;
  console.log(`${code}: ${items.size} clips`);
}

mkdirSync('.audio-cache', { recursive: true });
writeFileSync('.audio-cache/texts.json', JSON.stringify(out, null, 1));
console.log(`total: ${total} clips → .audio-cache/texts.json`);
