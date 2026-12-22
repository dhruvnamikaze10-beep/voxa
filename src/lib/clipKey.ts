// Shared between the app and scripts/dump-speech.ts so both agree on how a
// phrase maps to its pre-recorded clip.

/**
 * Which recording: 'main' teaches, 'partner' plays the other person in dialogues,
 * 'letter' is how a letter of the alphabet is read (e.g. "ou" → "ou, vous"), kept
 * apart because the same characters can also be a word with its own recording.
 * 'extra' is a third speaker used in sound training (some courses only).
 */
export type ClipVoice = 'main' | 'partner' | 'letter' | 'extra';

/** Lookup key for a phrase: same text in any case or spacing finds the same clip. */
export function clipKey(text: string, voice: ClipVoice = 'main'): string {
  const t = text.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  return voice === 'main' ? t : `${voice}|${t}`;
}

/** Short stable id for a key (FNV-1a, 32-bit, base36): used as the file name. */
export function clipId(key: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
