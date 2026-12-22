// Checks src/data/alphabets/<code>.ts files against the rules in src/types.ts.
// Usage: npx --yes tsx scripts/validate-alphabet.ts [codes...]

import { existsSync } from 'node:fs';
import type { Alphabet } from '../src/types';

const FILES: Record<string, [string, string]> = {
  es: ['es', 'spanishAlphabet'],
  fr: ['fr', 'frenchAlphabet'],
  de: ['de', 'germanAlphabet'],
  it: ['it', 'italianAlphabet'],
  ja: ['ja', 'japaneseAlphabet'],
  ko: ['ko', 'koreanAlphabet'],
};

const want = process.argv.slice(2);
let failed = false;

for (const [code, [file, name]] of Object.entries(FILES)) {
  if (want.length && !want.includes(code)) continue;
  const path = `src/data/alphabets/${file}.ts`;
  if (!existsSync(path)) {
    console.log(`- ${code}: ${path} not written yet`);
    continue;
  }
  const mod = (await import(`../${path}`)) as Record<string, Alphabet>;
  const a = mod[name];
  const errors: string[] = [];
  const err = (m: string) => errors.push(m);
  if (!a) {
    console.log(`✗ ${code}: missing export ${name}`);
    failed = true;
    continue;
  }
  if (!a.title?.trim()) err('title is empty');
  if (!a.description?.trim()) err('description is empty');
  if (!a.intro?.length) err('intro is empty');
  if (a.lessons.length < 2) err('need at least 2 lessons');

  const ids = new Set<string>();
  const chars = new Map<string, string>();
  const sounds = new Map<string, string>();
  const norm = (s: string) => s.normalize('NFC').trim().toLowerCase();
  a.lessons.forEach((lesson, li) => {
    if (lesson.id !== `${code}-abc-${li + 1}`) err(`lesson ${li + 1} id should be "${code}-abc-${li + 1}" (is "${lesson.id}")`);
    if (!lesson.title?.trim()) err(`${lesson.id}: empty title`);
    if (lesson.letters.length < 4 || lesson.letters.length > 6) err(`${lesson.id}: has ${lesson.letters.length} letters (want 4–6)`);
    for (const l of lesson.letters) {
      const at = `${lesson.id} "${l.char}"`;
      if (!l.id.startsWith(`${code}-l-`)) err(`${at}: id "${l.id}" must start with "${code}-l-"`);
      if (ids.has(l.id)) err(`${at}: duplicate id ${l.id}`);
      ids.add(l.id);
      for (const f of ['char', 'sound', 'say', 'hint'] as const) if (!l[f]?.trim()) err(`${at}: empty ${f}`);
      if (!l.example?.text?.trim() || !l.example?.translation?.trim()) err(`${at}: example needs text and translation`);
      if ((code === 'ja' || code === 'ko') && !l.example?.romanization?.trim()) err(`${at}: example needs romanization`);
      if (norm(l.sound) === norm(l.char)) err(`${at}: sound must differ from char`);
      const c = chars.get(norm(l.char));
      if (c) err(`${at}: char repeats (also in ${c})`);
      chars.set(norm(l.char), lesson.id);
      const s = sounds.get(norm(l.sound));
      if (s) err(`${at}: sound "${l.sound}" repeats (also in ${s}); sounds must be unique`);
      sounds.set(norm(l.sound), at);
      // Every sound label is also used as an answer in "match the pairs": it must not equal another letter.
      if (l.hint.length > 140) err(`${at}: hint is long (${l.hint.length} chars, keep it ≤ 140)`);
    }
  });
  for (const [s, at] of sounds) if (chars.has(s)) err(`${at}: sound "${s}" equals another letter's char`);

  if (errors.length) {
    failed = true;
    console.log(`✗ ${code}: ${errors.length} problem(s)`);
    for (const e of errors) console.log('   ', e);
  } else {
    const n = a.lessons.reduce((k, l) => k + l.letters.length, 0);
    console.log(`✓ ${code}: ${a.title}: ${a.lessons.length} lessons, ${n} letters`);
  }
}
process.exit(failed ? 1 : 0);
