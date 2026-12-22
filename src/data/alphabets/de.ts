import type { Alphabet } from '../../types';

// German letters & sounds (standard German), taught before any phrases.
// Learners already read the Latin alphabet, so this teaches how letters SOUND in German:
// umlauts and ß, vowel pairs, the consonants that shift, and ch/sch.
// `say` is what the TTS voice reads: a short syllable or the example word, so the sound is audible.

export const germanAlphabet: Alphabet = {
  title: 'German letters & sounds',
  description: 'Umlauts, ß, ei vs. ie and the two kinds of ch: read German words with confidence.',
  intro: [
    'German is very regular: once you know the rules, you can read almost any word aloud. Most letters sound much like they do in English.',
    'The new things are the umlauts ä, ö, ü, the letter ß, a few letter teams like ei, ie, sch and ch, and some consonants that shift: w sounds like v, v like f, and z like ts.',
    'All German nouns start with a capital letter: Käse, Frau, Brot. That is a spelling rule only; it does not change how the word sounds.',
  ],
  lessons: [
    {
      id: 'de-abc-1',
      title: 'Umlauts & ß',
      letters: [
        {
          id: 'de-l-ae',
          char: 'ä',
          sound: 'eh',
          say: 'ä, Käse',
          hint: "Like the e in 'bed', held longer in Käse. Can't type ä? Write ae instead.",
          example: { text: 'Käse', translation: 'cheese' },
        },
        {
          id: 'de-l-oe',
          char: 'ö',
          sound: 'ay + round lips',
          say: 'ö, schön',
          hint: "Say 'ay' as in 'say', keep your tongue there and round your lips: schön, hören.",
          example: { text: 'schön', translation: 'beautiful' },
        },
        {
          id: 'de-l-ue',
          char: 'ü',
          sound: 'ee + round lips',
          say: 'ü, fünf',
          hint: "Say 'ee', then round your lips tightly as if to whistle: fünf, für, müde.",
          example: { text: 'fünf', translation: 'five' },
        },
        {
          id: 'de-l-sz',
          char: 'ß',
          sound: 'ss',
          say: 'groß',
          hint: "A sharp, hissing ss, used after long vowels and ei/au: groß, heißen. In capitals it's often written SS.",
          example: { text: 'groß', translation: 'big' },
        },
      ],
    },
    {
      id: 'de-abc-2',
      title: 'Vowel pairs',
      letters: [
        {
          id: 'de-l-ei',
          char: 'ei',
          sound: 'eye',
          say: 'nein',
          hint: "Ei sounds like 'eye': nein, drei. Trick: ei and ie sound like the English name of their second letter.",
          example: { text: 'nein', translation: 'no' },
        },
        {
          id: 'de-l-ie',
          char: 'ie',
          sound: 'ee',
          say: 'Bier',
          hint: "Ie is a long 'ee': Bier, vier, sie. Don't swap it with ei: Wien (Vienna) vs. Wein (wine).",
          example: { text: 'Bier', translation: 'beer' },
        },
        {
          id: 'de-l-eu',
          char: 'eu/äu',
          sound: 'oy',
          say: 'neun',
          hint: "Both spellings sound like 'oy' in 'boy': neun, heute, Häuser.",
          example: { text: 'neun', translation: 'nine' },
        },
        {
          id: 'de-l-au',
          char: 'au',
          sound: 'ow',
          say: 'Frau',
          hint: "Like 'ow' in 'cow': Frau, Haus, auch.",
          example: { text: 'Frau', translation: 'woman' },
        },
      ],
    },
    {
      id: 'de-abc-3',
      title: 'Consonants that shift',
      letters: [
        {
          id: 'de-l-w',
          char: 'w',
          sound: 'v (van)',
          say: 'wie',
          hint: "Like v in 'van': wie, Wasser. German has no English w sound.",
          example: { text: 'wie', translation: 'how' },
        },
        {
          id: 'de-l-v',
          char: 'v',
          sound: 'f (fun)',
          say: 'vier',
          hint: "In most German words v sounds like f: vier, Vater. Some borrowed words keep a v: Vase.",
          example: { text: 'vier', translation: 'four' },
        },
        {
          id: 'de-l-z',
          char: 'z',
          sound: 'ts',
          say: 'zwei',
          hint: "Always 'ts' as in 'cats', even at the start of a word: zwei, Zeit.",
          example: { text: 'zwei', translation: 'two' },
        },
        {
          id: 'de-l-j',
          char: 'j',
          sound: 'y (yes)',
          say: 'ja',
          hint: "Like the y in 'yes': ja, jung. Never the English j sound.",
          example: { text: 'ja', translation: 'yes' },
        },
        {
          id: 'de-l-s',
          char: 's',
          sound: 'z (zoo)',
          say: 'sieben',
          hint: "Before a vowel, s buzzes like z in 'zoo': sieben, Suppe. At the end of a word it's a hissing s: das.",
          example: { text: 'sieben', translation: 'seven' },
        },
        {
          id: 'de-l-r',
          char: 'r',
          sound: 'r (throaty)',
          say: 'rot',
          hint: "Usually made in the throat, like a soft gargle. After a vowel it often softens to 'uh': vier sounds like 'fee-uh'.",
          example: { text: 'rot', translation: 'red' },
        },
      ],
    },
    {
      id: 'de-abc-4',
      title: 'ch, sch & word endings',
      letters: [
        {
          id: 'de-l-sch',
          char: 'sch',
          sound: 'sh',
          say: 'Fisch',
          hint: "Like sh in 'shoe': Fisch, schön, Schule.",
          example: { text: 'Fisch', translation: 'fish' },
        },
        {
          id: 'de-l-ach',
          char: 'ach',
          sound: 'kh (loch)',
          say: 'acht',
          hint: "After a, o, u and au, ch is a rough sound from the back of the throat, as in Scottish 'loch': acht, Buch.",
          example: { text: 'acht', translation: 'eight' },
        },
        {
          id: 'de-l-ich',
          char: 'ich',
          sound: 'h (huge)',
          say: 'ich',
          hint: "After e, i, ä, ö, ü and consonants, ch is a soft hiss, like a strong h in 'huge': ich, nicht, Milch.",
          example: { text: 'ich', translation: 'I' },
        },
        {
          id: 'de-l-st',
          char: 'st/sp',
          sound: 'sht / shp',
          say: 'Sport',
          hint: "At the start of a word or word part, st and sp sound like 'sht' and 'shp': Sport, Straße, verstehen.",
          example: { text: 'Sport', translation: 'sport' },
        },
        {
          id: 'de-l-final-d',
          char: '-d',
          sound: 't (word end)',
          say: 'und',
          hint: "At the end of a word or syllable, d, b, g harden to t, p, k: und sounds like 'unt', gelb like 'gelp'.",
          example: { text: 'und', translation: 'and' },
        },
      ],
    },
  ],
};
