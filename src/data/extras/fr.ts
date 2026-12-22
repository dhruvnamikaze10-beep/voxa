import type { CourseExtras } from '../../types';

export const frenchExtras: CourseExtras = {
  missions: {
    'fr-u1': {
      canDo: "I can introduce myself, ask how someone is and say where I'm from.",
      intents: [
        'Tell her your name',
        "Say how you're doing and ask her back",
        "Say where you're from",
        'Say goodbye to Camille',
      ],
    },
    'fr-u2': {
      canDo: 'I can order a drink and a snack in a café and ask for the bill.',
      intents: [
        'Order a hot drink',
        'Say how you take it',
        'Order something to eat',
        'Thank the waiter and ask to pay',
      ],
    },
    'fr-u3': {
      canDo: 'I can answer simple questions about my family and describe someone.',
      intents: [
        'Say whether you have brothers or sisters',
        "Say what she's like",
        'Say how old she is',
        'Say whether your father is tall',
      ],
    },
    'fr-u4': {
      canDo: "I can ask the way, check the directions and say how I'm travelling.",
      intents: [
        'Accept the help and ask for the station',
        'Check the direction and thank them',
        "Say how you're travelling",
        'Thank them and say goodbye',
      ],
    },
  },

  stories: [
    {
      id: 'fr-st-1',
      unitId: 'fr-u1',
      title: 'Good evening, Nina!',
      emoji: '👋',
      lines: [
        { text: "Bonsoir ! Je m'appelle Léo.", translation: 'Good evening! My name is Léo.' },
        { text: "Et c'est Nina.", translation: 'And this is Nina.' },
        { text: '« Salut, Nina ! Ça va ? »', translation: '"Hi, Nina! How are you?"' },
        { text: '« Très bien, merci. Et toi ? »', translation: '"Very well, thanks. And you?"' },
        { text: '« Ça va bien. »', translation: '"I\'m fine."' },
        { text: '« Tu es de Paris, Léo ? »', translation: '"Are you from Paris, Léo?"' },
        { text: '« Non, je suis de Lyon. Et toi ? »', translation: '"No, I\'m from Lyon. And you?"' },
        { text: '« Je suis de Paris. Enchantée, Léo ! »', translation: '"I\'m from Paris. Nice to meet you, Léo!"' },
        { text: '« Enchanté, Nina ! »', translation: '"Nice to meet you, Nina!"' },
      ],
      questions: [
        { question: 'Where is Léo from?', choices: ['Paris', 'Lyon', 'London'], answer: 'Lyon' },
        { question: 'How is Nina?', choices: ['Very well', 'Not very well', 'Tired'], answer: 'Very well' },
        { question: 'What time of day is it?', choices: ['Morning', 'Afternoon', 'Evening'], answer: 'Evening' },
      ],
    },
    {
      id: 'fr-st-2',
      unitId: 'fr-u2',
      title: 'Lunch for two',
      emoji: '🍽️',
      lines: [
        { text: 'Marie et Paul sont au restaurant.', translation: 'Marie and Paul are at the restaurant.' },
        { text: "« La carte, s'il vous plaît ! »", translation: '"The menu, please!"' },
        { text: 'Paul aime beaucoup le poisson.', translation: 'Paul really likes fish.' },
        { text: '« Pour moi, le poisson avec une salade. »', translation: '"For me, the fish with a salad."' },
        { text: "Marie n'aime pas le poisson.", translation: "Marie doesn't like fish." },
        { text: "« Je voudrais le poulet, s'il vous plaît. »", translation: '"I\'d like the chicken, please."' },
        { text: "« Et de l'eau, merci. »", translation: '"And some water, thanks."' },
        { text: "« Un café et un chocolat, s'il vous plaît. »", translation: '"A coffee and a hot chocolate, please."' },
        { text: "« L'addition, s'il vous plaît ! »", translation: '"The bill, please!"' },
      ],
      questions: [
        {
          question: 'What does Paul order?',
          choices: ['Fish with a salad', 'Chicken with a salad', 'Soup'],
          answer: 'Fish with a salad',
        },
        {
          question: 'Why does Marie order the chicken?',
          choices: ["She doesn't like fish", "She isn't hungry", 'There is no soup'],
          answer: "She doesn't like fish",
        },
        { question: 'What do they drink with the meal?', choices: ['Milk', 'Water', 'Tea'], answer: 'Water' },
      ],
    },
    {
      id: 'fr-st-3',
      unitId: 'fr-u3',
      title: "Lucas's family",
      emoji: '👨‍👩‍👧‍👦',
      lines: [
        { text: "Je m'appelle Lucas. J'ai neuf ans.", translation: "My name is Lucas. I'm nine years old." },
        { text: "C'est ma famille.", translation: 'This is my family.' },
        { text: 'Mon père est grand et très sympa.', translation: 'My father is tall and very nice.' },
        { text: 'Ma mère est petite et jeune.', translation: 'My mother is short and young.' },
        { text: "J'ai une sœur et deux frères, Tom et Max.", translation: 'I have a sister and two brothers, Tom and Max.' },
        { text: 'Ma sœur Léa a six ans.', translation: 'My sister Léa is six years old.' },
        { text: 'Tom a quatre ans et Max a dix ans.', translation: 'Tom is four and Max is ten.' },
        { text: 'Max est grand, mais Tom est petit !', translation: 'Max is tall, but Tom is little!' },
        { text: 'Et toi, tu as des frères et sœurs ?', translation: 'And you, do you have any brothers or sisters?' },
      ],
      questions: [
        { question: 'How old is Lucas?', choices: ['Six', 'Nine', 'Ten'], answer: 'Nine' },
        { question: 'How many brothers does Lucas have?', choices: ['One', 'Two', 'Three'], answer: 'Two' },
        {
          question: "What is Lucas's father like?",
          choices: ['Tall and very nice', 'Short and young', 'Short but nice'],
          answer: 'Tall and very nice',
        },
      ],
    },
    {
      id: 'fr-st-4',
      unitId: 'fr-u4',
      title: 'A day in Paris',
      emoji: '🚇',
      lines: [
        { text: "Aujourd'hui, Emma est à Paris.", translation: 'Today Emma is in Paris.' },
        { text: '« Pardon, où est la boulangerie ? »', translation: '"Excuse me, where is the bakery?"' },
        { text: "« C'est près. Tout droit, puis à gauche. »", translation: '"It\'s close. Straight ahead, then left."' },
        { text: "« Un croissant, s'il vous plaît ! »", translation: '"A croissant, please!"' },
        { text: 'Maintenant, elle va au musée en métro.', translation: "Now she's going to the museum by metro." },
        { text: 'Mais le métro est en retard !', translation: 'But the metro is late!' },
        { text: 'Alors, elle va au musée en taxi.', translation: 'So she goes to the museum by taxi.' },
        { text: 'Demain, Emma va à Lyon en train.', translation: "Tomorrow Emma is going to Lyon by train." },
        { text: 'Bon voyage, Emma !', translation: 'Have a good trip, Emma!' },
      ],
      questions: [
        {
          question: 'Where is the bakery?',
          choices: ['Straight ahead, then left', 'Straight ahead, then right', 'Over there, on the right'],
          answer: 'Straight ahead, then left',
        },
        {
          question: 'Why does Emma take a taxi?',
          choices: ['The metro is late', 'The museum is far', 'She is tired'],
          answer: 'The metro is late',
        },
        { question: 'How is Emma going to Lyon tomorrow?', choices: ['By bus', 'By taxi', 'By train'], answer: 'By train' },
      ],
    },
  ],

  sounds: [
    {
      id: 'fr-snd-1',
      title: 'u vs ou',
      tip: "ou is like the 'oo' in 'food'. For u, say 'ee' but round your lips tightly: it sounds thinner and brighter than ou.",
      labels: ['u (round lips)', 'ou'],
      sets: [
        [
          { text: 'vu', meaning: 'seen' },
          { text: 'vous', meaning: 'you (formal)' },
        ],
        [
          { text: 'tu', meaning: 'you (informal)' },
          { text: 'tout', meaning: 'all' },
        ],
        [
          { text: 'rue', meaning: 'street' },
          { text: 'roue', meaning: 'wheel' },
        ],
        [
          { text: 'dessus', meaning: 'on top' },
          { text: 'dessous', meaning: 'underneath' },
        ],
        [
          { text: 'pur', meaning: 'pure' },
          { text: 'pour', meaning: 'for' },
        ],
        [
          { text: 'lu', meaning: 'read (past)' },
          { text: 'loup', meaning: 'wolf' },
        ],
      ],
    },
    {
      id: 'fr-snd-2',
      title: 'an · on · in',
      tip: "All three hum through the nose with no 'n' at the end. an: mouth wide open, like 'ah'. on: lips rounded, like 'oh'. in: lips spread, like 'eh'.",
      labels: ['an / en', 'on', 'in / ain'],
      sets: [
        [
          { text: 'vent', meaning: 'wind' },
          { text: 'vont', meaning: '(they) go' },
          { text: 'vin', meaning: 'wine' },
        ],
        [
          { text: 'lent', meaning: 'slow' },
          { text: 'long', meaning: 'long' },
          { text: 'lin', meaning: 'linen' },
        ],
        [
          { text: 'banc', meaning: 'bench' },
          { text: 'bon', meaning: 'good' },
          { text: 'bain', meaning: 'bath' },
        ],
        [
          { text: 'sans', meaning: 'without' },
          { text: 'son', meaning: 'sound' },
          { text: 'saint', meaning: 'saint' },
        ],
        [
          { text: 'temps', meaning: 'time; weather' },
          { text: 'ton', meaning: 'your' },
          { text: 'teint', meaning: 'complexion' },
        ],
      ],
    },
    {
      id: 'fr-snd-3',
      title: 'Plain vs nasal vowels',
      tip: "A nasal vowel lets air out through the nose and has no 'n' sound at the end. chat sounds clear and crisp; chant sounds hummed and muffled.",
      labels: ['plain vowel', 'nasal vowel'],
      sets: [
        [
          { text: 'chat', meaning: 'cat' },
          { text: 'chant', meaning: 'song' },
        ],
        [
          { text: 'sa', meaning: 'his / her' },
          { text: 'sans', meaning: 'without' },
        ],
        [
          { text: 'beau', meaning: 'beautiful' },
          { text: 'bon', meaning: 'good' },
        ],
        [
          { text: 'mot', meaning: 'word' },
          { text: 'mon', meaning: 'my' },
        ],
        [
          { text: 'mais', meaning: 'but' },
          { text: 'main', meaning: 'hand' },
        ],
        [
          { text: 'lait', meaning: 'milk' },
          { text: 'lin', meaning: 'linen' },
        ],
      ],
    },
    {
      id: 'fr-snd-4',
      title: 'eu · ou · u',
      tip: "All three use rounded lips. ou is deep, like 'oo'. u is 'ee' with round lips. eu sits in between: say 'ay' with round lips.",
      labels: ['eu', 'ou', 'u'],
      sets: [
        [
          { text: 'deux', meaning: 'two' },
          { text: 'doux', meaning: 'soft' },
          { text: 'du', meaning: 'some (of the)' },
        ],
        [
          { text: 'jeu', meaning: 'game' },
          { text: 'joue', meaning: 'cheek' },
          { text: 'jus', meaning: 'juice' },
        ],
        [
          { text: 'veut', meaning: 'wants' },
          { text: 'vous', meaning: 'you (formal)' },
          { text: 'vu', meaning: 'seen' },
        ],
        [
          { text: 'nœud', meaning: 'knot' },
          { text: 'nous', meaning: 'we' },
          { text: 'nu', meaning: 'bare' },
        ],
        [
          { text: 'peu', meaning: 'not much' },
          { text: 'pou', meaning: 'louse' },
          { text: 'pu', meaning: 'been able' },
        ],
      ],
    },
    {
      id: 'fr-snd-5',
      title: 'le vs les',
      tip: "le has a short, relaxed 'uh'. les has a tense 'ay' with spread lips. Often this vowel is the only clue that a noun is plural.",
      labels: ['e (uh)', 'es (ay)'],
      sets: [
        [
          { text: 'le', meaning: 'the (one)' },
          { text: 'les', meaning: 'the (several)' },
        ],
        [
          { text: 'ce', meaning: 'this' },
          { text: 'ces', meaning: 'these' },
        ],
        [
          { text: 'de', meaning: 'of; from' },
          { text: 'des', meaning: 'some (plural)' },
        ],
        [
          { text: 'me', meaning: 'me' },
          { text: 'mes', meaning: 'my (plural)' },
        ],
        [
          { text: 'te', meaning: 'you (object)' },
          { text: 'tes', meaning: 'your (plural)' },
        ],
      ],
    },
    {
      id: 'fr-snd-6',
      title: 'Silent or spoken ending',
      tip: "In the masculine form the last consonant is silent. In the feminine form you hear it: 'peti' vs 'petite'. Listen to the very end of the word.",
      labels: ['silent ending', 'ending heard'],
      sets: [
        [
          { text: 'petit', meaning: 'small (masc.)' },
          { text: 'petite', meaning: 'small (fem.)' },
        ],
        [
          { text: 'grand', meaning: 'tall (masc.)' },
          { text: 'grande', meaning: 'tall (fem.)' },
        ],
        [
          { text: 'vert', meaning: 'green (masc.)' },
          { text: 'verte', meaning: 'green (fem.)' },
        ],
        [
          { text: 'gris', meaning: 'grey (masc.)' },
          { text: 'grise', meaning: 'grey (fem.)' },
        ],
        [
          { text: 'chaud', meaning: 'hot (masc.)' },
          { text: 'chaude', meaning: 'hot (fem.)' },
        ],
        [
          { text: 'blond', meaning: 'blond (masc.)' },
          { text: 'blonde', meaning: 'blonde (fem.)' },
        ],
      ],
    },
  ],
};
