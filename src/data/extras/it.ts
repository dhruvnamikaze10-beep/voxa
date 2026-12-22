import type { CourseExtras } from '../../types';

export const italianExtras: CourseExtras = {
  missions: {
    'it-u1': {
      canDo: 'I can introduce myself, ask how someone is and politely accept an offer.',
      intents: ['Tell her your name', 'Say how you are and ask about her', 'Accept the coffee she offers', 'Thank her and say goodbye'],
    },
    'it-u2': {
      canDo: 'I can order food and a drink in a restaurant and ask for the bill.',
      intents: ['Order something to eat', 'Order something to drink', 'Say you like the food', 'Decline anything else and ask for the bill'],
    },
    'it-u3': {
      canDo: 'I can talk about my family and say how old someone is.',
      intents: ['Comment on how he looks', 'Say whether you have a sibling', 'Say how old he is', "Tell her your mother's name"],
    },
    'it-u4': {
      canDo: 'I can ask the way to a place, check if it is far and say when my train leaves.',
      intents: ['Ask the way to the station', "Ask whether it's far", 'Say what time your train leaves', 'Thank them and say goodbye'],
    },
  },

  stories: [
    {
      id: 'it-st-1',
      unitId: 'it-u1',
      title: 'Coffee with Anna',
      emoji: '☕',
      lines: [
        { text: 'Buongiorno! Mi chiamo Marco.', translation: 'Good morning! My name is Marco.' },
        { text: 'Ciao, Marco! Io sono Anna.', translation: "Hi, Marco! I'm Anna." },
        { text: 'Piacere, Anna! Come stai?', translation: 'Nice to meet you, Anna! How are you?' },
        { text: 'Molto bene, grazie! E tu?', translation: 'Very well, thanks! And you?' },
        { text: 'Bene, grazie. Vuoi un caffè?', translation: 'Fine, thanks. Would you like a coffee?' },
        { text: 'Sì, per favore!', translation: 'Yes, please!' },
        { text: 'Ecco a te, Anna.', translation: 'Here you go, Anna.' },
        { text: 'Grazie mille, Marco!', translation: 'Thanks a lot, Marco!' },
        { text: 'Prego! Ciao, a presto!', translation: "You're welcome! Bye, see you soon!" },
      ],
      questions: [
        { question: "What is the woman's name?", choices: ['Giulia', 'Anna', 'Sofia'], answer: 'Anna' },
        { question: 'How is Anna today?', choices: ['Very well', 'Not very well', 'Tired'], answer: 'Very well' },
        { question: 'What does Marco offer Anna?', choices: ['A tea', 'A pizza', 'A coffee'], answer: 'A coffee' },
      ],
    },
    {
      id: 'it-st-2',
      unitId: 'it-u2',
      title: 'Lunch in Florence',
      emoji: '🍕',
      lines: [
        { text: 'Sono in una trattoria a Firenze.', translation: "I'm at a trattoria in Florence." },
        { text: 'Vorrei una pizza, per favore.', translation: "I'd like a pizza, please." },
        { text: 'Non bevo vino. Bevo acqua.', translation: "I don't drink wine. I drink water." },
        { text: 'La pizza è molto buona!', translation: 'The pizza is very good!' },
        { text: 'Mi piace il formaggio.', translation: 'I like cheese.' },
        { text: 'Mangio anche una mela.', translation: 'I also eat an apple.' },
        { text: 'Un caffè? Sì, grazie!', translation: 'A coffee? Yes, thanks!' },
        { text: 'Il caffè è delizioso.', translation: 'The coffee is delicious.' },
        { text: 'Il conto, per favore. Grazie e arrivederci!', translation: 'The bill, please. Thank you and goodbye!' },
      ],
      questions: [
        { question: 'Where is the narrator?', choices: ['At a café in Rome', 'At a trattoria in Florence', 'At home'], answer: 'At a trattoria in Florence' },
        { question: 'What does the narrator drink with the pizza?', choices: ['Water', 'Wine', 'Beer'], answer: 'Water' },
        { question: 'What else does the narrator eat?', choices: ['Bread', 'An apple', 'Pasta'], answer: 'An apple' },
      ],
    },
    {
      id: 'it-st-3',
      unitId: 'it-u3',
      title: "Luca's Family",
      emoji: '👨‍👩‍👧‍👦',
      lines: [
        { text: 'Mi chiamo Luca e ho dieci anni.', translation: "My name is Luca and I'm ten years old." },
        { text: 'Mia madre si chiama Anna.', translation: "My mother's name is Anna." },
        { text: 'Mio padre si chiama Marco. È molto alto.', translation: "My father's name is Marco. He's very tall." },
        { text: 'Ho una sorella e un fratello.', translation: 'I have a sister and a brother.' },
        { text: 'Mia sorella Sofia ha sette anni.', translation: 'My sister Sofia is seven years old.' },
        { text: 'Mio fratello Paolo ha tre anni. È piccolo!', translation: "My brother Paolo is three. He's little!" },
        { text: 'Mia madre beve il tè, mio padre il caffè.', translation: 'My mother drinks tea, my father coffee.' },
        { text: 'Io bevo il latte!', translation: 'I drink milk!' },
        { text: 'Amo la mia famiglia!', translation: 'I love my family!' },
      ],
      questions: [
        { question: 'How old is Luca?', choices: ['Eight', 'Ten', 'Seven'], answer: 'Ten' },
        { question: 'Who is very tall?', choices: ['His father', 'His mother', 'His sister'], answer: 'His father' },
        { question: 'What does Luca drink?', choices: ['Tea', 'Coffee', 'Milk'], answer: 'Milk' },
      ],
    },
    {
      id: 'it-st-4',
      unitId: 'it-u4',
      title: 'A Trip to the Museum',
      emoji: '🚆',
      lines: [
        { text: 'Oggi vado al museo.', translation: "Today I'm going to the museum." },
        { text: 'Il museo è lontano.', translation: 'The museum is far away.' },
        { text: 'Vado in treno. Il treno è veloce.', translation: "I'm going by train. The train is fast." },
        { text: "Scusi, signora! Dov'è la stazione?", translation: "Excuse me, madam! Where's the station?" },
        { text: 'Dritto, poi a destra. È qui vicino.', translation: "Straight ahead, then right. It's near here." },
        { text: 'Grazie! Il treno parte alle nove.', translation: 'Thanks! The train leaves at nine.' },
        { text: 'Adesso sono le otto e mezza.', translation: "It's half past eight now." },
        { text: 'Ho tempo per un caffè!', translation: 'I have time for a coffee!' },
      ],
      questions: [
        { question: 'Where is the narrator going today?', choices: ['To the bank', 'To the hotel', 'To the museum'], answer: 'To the museum' },
        { question: 'How is the narrator travelling?', choices: ['By train', 'By bus', 'By bike'], answer: 'By train' },
        { question: 'What time does the train leave?', choices: ['At eight', 'At nine', 'At ten'], answer: 'At nine' },
      ],
    },
  ],

  sounds: [
    {
      id: 'it-snd-1',
      title: 't vs tt',
      tip: 'A double tt is held longer: the tongue blocks the air for a brief pause before letting go, and the vowel before it is shorter. Sette has that pause; sete does not.',
      labels: ['single t', 'double tt'],
      sets: [
        [
          { text: 'sete', meaning: 'thirst' },
          { text: 'sette', meaning: 'seven' },
        ],
        [
          { text: 'fato', meaning: 'fate' },
          { text: 'fatto', meaning: 'done; fact' },
        ],
        [
          { text: 'fata', meaning: 'fairy' },
          { text: 'fatta', meaning: 'made (feminine)' },
        ],
        [
          { text: 'dita', meaning: 'fingers' },
          { text: 'ditta', meaning: 'company, firm' },
        ],
        [
          { text: 'tuta', meaning: 'tracksuit' },
          { text: 'tutta', meaning: 'all, whole (feminine)' },
        ],
      ],
    },
    {
      id: 'it-snd-2',
      title: 'n vs nn',
      tip: 'Double nn is a longer, humming n, and the vowel before it is clipped short. In nonno the n is stretched; in nono it is quick and the first o is long.',
      labels: ['single n', 'double nn'],
      sets: [
        [
          { text: 'nono', meaning: 'ninth' },
          { text: 'nonno', meaning: 'grandfather' },
        ],
        [
          { text: 'pena', meaning: 'pity, sorrow' },
          { text: 'penna', meaning: 'pen' },
        ],
        [
          { text: 'sono', meaning: 'I am' },
          { text: 'sonno', meaning: 'sleepiness' },
        ],
        [
          { text: 'cane', meaning: 'dog' },
          { text: 'canne', meaning: 'reeds, canes' },
        ],
        [
          { text: 'sano', meaning: 'healthy' },
          { text: 'sanno', meaning: 'they know' },
        ],
      ],
    },
    {
      id: 'it-snd-3',
      title: 'l vs ll',
      tip: 'Double ll is held noticeably longer, and the vowel before it is shorter. Palla lingers on the l; pala glides quickly past it.',
      labels: ['single l', 'double ll'],
      sets: [
        [
          { text: 'pala', meaning: 'shovel' },
          { text: 'palla', meaning: 'ball' },
        ],
        [
          { text: 'polo', meaning: 'pole (North Pole)' },
          { text: 'pollo', meaning: 'chicken' },
        ],
        [
          { text: 'calo', meaning: 'drop, decrease' },
          { text: 'callo', meaning: 'callus' },
        ],
        [
          { text: 'vale', meaning: 'is worth' },
          { text: 'valle', meaning: 'valley' },
        ],
        [
          { text: 'vile', meaning: 'cowardly' },
          { text: 'ville', meaning: 'villas' },
        ],
      ],
    },
    {
      id: 'it-snd-4',
      title: 'r vs rr',
      tip: 'Single r is one quick tap of the tongue; double rr is a rolled trill with several taps. Caro has a light flick, carro a clear rattle.',
      labels: ['tapped r', 'rolled rr'],
      sets: [
        [
          { text: 'caro', meaning: 'dear; expensive' },
          { text: 'carro', meaning: 'cart, wagon' },
        ],
        [
          { text: 'sera', meaning: 'evening' },
          { text: 'serra', meaning: 'greenhouse' },
        ],
        [
          { text: 'coro', meaning: 'choir' },
          { text: 'corro', meaning: 'I run' },
        ],
        [
          { text: 'poro', meaning: 'pore' },
          { text: 'porro', meaning: 'leek' },
        ],
      ],
    },
    {
      id: 'it-snd-5',
      title: 'p, m vs pp, mm',
      tip: 'With double pp or mm the lips stay closed a beat longer before opening. In cappello you hear a short silence before the p; in capello you do not.',
      labels: ['single p / m', 'double pp / mm'],
      sets: [
        [
          { text: 'papa', meaning: 'pope' },
          { text: 'pappa', meaning: 'baby food' },
        ],
        [
          { text: 'copia', meaning: 'copy' },
          { text: 'coppia', meaning: 'couple' },
        ],
        [
          { text: 'capello', meaning: 'a hair (on the head)' },
          { text: 'cappello', meaning: 'hat' },
        ],
        [
          { text: 'camino', meaning: 'fireplace' },
          { text: 'cammino', meaning: 'path; I walk' },
        ],
      ],
    },
    {
      id: 'it-snd-6',
      title: 'gn vs n',
      tip: 'Gn is one soft sound, like the ny in canyon, and it is always long between vowels. Plain n is crisp like English n: sono is short and clean, sogno has a stretched ny.',
      labels: ['gn (ny)', 'plain n'],
      sets: [
        [
          { text: 'sogno', meaning: 'dream' },
          { text: 'sono', meaning: 'I am' },
        ],
        [
          { text: 'signora', meaning: 'madam' },
          { text: 'sinora', meaning: 'so far' },
        ],
        [
          { text: 'campagna', meaning: 'countryside' },
          { text: 'campana', meaning: 'bell' },
        ],
        [
          { text: 'agnello', meaning: 'lamb' },
          { text: 'anello', meaning: 'ring' },
        ],
      ],
    },
  ],
};
