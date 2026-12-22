import type { CourseExtras } from '../../types';

export const germanExtras: CourseExtras = {
  missions: {
    'de-u1': {
      canDo: 'I can greet someone, say my name and ask how they are.',
      intents: ['Tell her your name', 'Say how you are and ask her back', 'Accept the coffee', 'Thank her and say goodbye'],
    },
    'de-u2': {
      canDo: 'I can order a drink at a café and ask for the bill.',
      intents: [
        'Order a coffee',
        'Say yes to milk and add a water',
        'Turn down the cake and ask for the bill',
        'Thank the waiter and say goodbye',
      ],
    },
    'de-u3': {
      canDo: 'I can talk about my family and say how old someone is.',
      intents: ['Say something about how he looks', 'Say you have a brother', "Say your brother's age", "Tell him your mother's name"],
    },
    'de-u4': {
      canDo: 'I can ask for directions and say when my train leaves.',
      intents: ['Ask where the train station is', 'Ask if it is far', 'Say what time your train is', 'Thank them and say goodbye'],
    },
  },

  stories: [
    {
      id: 'de-st-1',
      unitId: 'de-u1',
      title: 'Hello, Mia!',
      emoji: '👋',
      lines: [
        { text: 'Guten Morgen! Ich bin Tom.', translation: "Good morning! I'm Tom." },
        { text: 'Hallo, Tom! Ich heiße Mia.', translation: 'Hello, Tom! My name is Mia.' },
        { text: "Freut mich, Mia! Wie geht's?", translation: 'Nice to meet you, Mia! How are you?' },
        { text: 'Nicht schlecht, danke. Und du?', translation: 'Not bad, thanks. And you?' },
        { text: 'Sehr gut! Möchtest du einen Kaffee?', translation: 'Very good! Would you like a coffee?' },
        { text: 'Ja, bitte! Danke, Tom.', translation: 'Yes, please! Thanks, Tom.' },
        { text: 'Entschuldigung, ich muss los.', translation: 'Sorry, I have to go.' },
        { text: 'Kein Problem. Tschüss, Mia!', translation: 'No problem. Bye, Mia!' },
        { text: 'Tschüss, Tom! Und danke!', translation: 'Bye, Tom! And thanks!' },
      ],
      questions: [
        { question: "What is the woman's name?", choices: ['Mia', 'Lena', 'Anna'], answer: 'Mia' },
        { question: 'How is Mia?', choices: ['Very good', 'Not bad', 'Bad'], answer: 'Not bad' },
        { question: 'What does Tom offer Mia?', choices: ['A tea', 'A water', 'A coffee'], answer: 'A coffee' },
      ],
    },
    {
      id: 'de-st-2',
      unitId: 'de-u2',
      title: 'Cake at the café',
      emoji: '🍰',
      lines: [
        { text: 'Ich bin mit Paul im Café.', translation: "I'm at the café with Paul." },
        { text: 'Ich möchte einen Kaffee mit Milch.', translation: "I'd like a coffee with milk." },
        { text: 'Paul trinkt gern Tee.', translation: 'Paul likes drinking tea.' },
        { text: 'Ich esse Apfelkuchen.', translation: "I'm eating apple cake." },
        { text: 'Der Apfelkuchen ist sehr lecker!', translation: 'The apple cake is very tasty!' },
        { text: 'Paul isst Brot mit Käse.', translation: 'Paul eats bread with cheese.' },
        { text: 'Die Rechnung, bitte!', translation: 'The bill, please!' },
        { text: 'Ich zahle. Danke und tschüss!', translation: "I'm paying. Thanks and bye!" },
      ],
      questions: [
        { question: 'What does Paul drink?', choices: ['Coffee', 'Tea', 'Beer'], answer: 'Tea' },
        { question: 'What does the narrator eat?', choices: ['Soup', 'Bread with cheese', 'Apple cake'], answer: 'Apple cake' },
        { question: 'How is the apple cake?', choices: ['Very tasty', 'Not good', 'Too small'], answer: 'Very tasty' },
      ],
    },
    {
      id: 'de-st-3',
      unitId: 'de-u3',
      title: "Lisa's family",
      emoji: '👪',
      lines: [
        { text: 'Hallo! Ich heiße Lisa.', translation: 'Hi! My name is Lisa.' },
        { text: 'Ich bin neun Jahre alt.', translation: "I'm nine years old." },
        { text: 'Das ist meine Familie.', translation: 'This is my family.' },
        { text: 'Mein Vater heißt Peter. Er ist sehr groß.', translation: "My father's name is Peter. He's very tall." },
        { text: 'Meine Mutter heißt Eva. Sie trinkt gern Tee.', translation: "My mother's name is Eva. She likes drinking tea." },
        { text: 'Ich habe einen Bruder und eine Schwester.', translation: 'I have a brother and a sister.' },
        { text: 'Mein Bruder Leo ist sechs. Er ist klein.', translation: "My brother Leo is six. He's small." },
        { text: 'Meine Schwester Mia ist zwei. Sie ist ein Baby!', translation: "My sister Mia is two. She's a baby!" },
        { text: 'Ich liebe meine Familie!', translation: 'I love my family!' },
      ],
      questions: [
        { question: 'How old is Lisa?', choices: ['Six', 'Nine', 'Two'], answer: 'Nine' },
        { question: 'Who is very tall?', choices: ['Her father', 'Her brother', 'Her mother'], answer: 'Her father' },
        { question: 'How many siblings does Lisa have?', choices: ['One', 'Two', 'Three'], answer: 'Two' },
      ],
    },
    {
      id: 'de-st-4',
      unitId: 'de-u4',
      title: 'A day in Munich',
      emoji: '🚲',
      lines: [
        { text: 'Heute bin ich in München.', translation: "Today I'm in Munich." },
        { text: 'Mein Hotel ist hier.', translation: 'My hotel is here.' },
        { text: 'Ich möchte das Museum sehen.', translation: "I'd like to see the museum." },
        { text: 'Entschuldigung, wo ist das Museum?', translation: 'Excuse me, where is the museum?' },
        { text: 'Geradeaus, dann rechts. Es ist nicht weit.', translation: "Straight ahead, then right. It isn't far." },
        { text: 'Ich fahre mit dem Fahrrad. Das ist schnell!', translation: "I go by bike. That's fast!" },
        { text: 'Das Museum ist groß und schön!', translation: 'The museum is big and beautiful!' },
        { text: 'Morgen fahre ich mit dem Zug nach Berlin.', translation: "Tomorrow I'm taking the train to Berlin." },
        { text: 'Der Zug fährt um neun Uhr.', translation: "The train leaves at nine o'clock." },
      ],
      questions: [
        { question: 'How does the narrator get to the museum?', choices: ['By bus', 'By bike', 'By taxi'], answer: 'By bike' },
        {
          question: 'Where is the museum?',
          choices: ['Straight ahead, then right', 'Straight ahead, then left', 'Next to the bank'],
          answer: 'Straight ahead, then right',
        },
        { question: 'When does the train leave tomorrow?', choices: ['At eight', 'At nine', 'At ten'], answer: 'At nine' },
      ],
    },
  ],

  sounds: [
    {
      id: 'de-snd-1',
      title: 'Long vs short vowels',
      tip: 'Long vowels are stretched and tense; short ones are clipped, with the next consonant coming fast. A double consonant after the vowel (Mitte, offen) usually means short.',
      labels: ['long vowel', 'short vowel'],
      sets: [
        [
          { text: 'Miete', meaning: 'rent' },
          { text: 'Mitte', meaning: 'middle' },
        ],
        [
          { text: 'Staat', meaning: 'state, country' },
          { text: 'Stadt', meaning: 'city, town' },
        ],
        [
          { text: 'Kehle', meaning: 'throat' },
          { text: 'Kelle', meaning: 'ladle' },
        ],
        [
          { text: 'Ofen', meaning: 'oven' },
          { text: 'offen', meaning: 'open' },
        ],
        [
          { text: 'Höhle', meaning: 'cave' },
          { text: 'Hölle', meaning: 'hell' },
        ],
        [
          { text: 'Hüte', meaning: 'hats' },
          { text: 'Hütte', meaning: 'hut, cabin' },
        ],
      ],
    },
    {
      id: 'de-snd-2',
      title: 'u · ü',
      tip: 'Plain u is dark and deep, like "oo". For ü, say "ee" but round your lips as for "oo" — it sounds brighter and higher.',
      labels: ['u', 'ü'],
      sets: [
        [
          { text: 'Mutter', meaning: 'mother' },
          { text: 'Mütter', meaning: 'mothers' },
        ],
        [
          { text: 'Bruder', meaning: 'brother' },
          { text: 'Brüder', meaning: 'brothers' },
        ],
        [
          { text: 'Kuchen', meaning: 'cake' },
          { text: 'Küchen', meaning: 'kitchens' },
        ],
        [
          { text: 'fuhr', meaning: 'drove, went' },
          { text: 'für', meaning: 'for' },
        ],
        [
          { text: 'wurde', meaning: 'became' },
          { text: 'würde', meaning: 'would' },
        ],
      ],
    },
    {
      id: 'de-snd-3',
      title: 'o · ö',
      tip: 'o is dark and round, made at the back of the mouth. For ö, say the German e (as in "eh") with your lips rounded as for o — it sounds brighter and further forward.',
      labels: ['o', 'ö'],
      sets: [
        [
          { text: 'schon', meaning: 'already' },
          { text: 'schön', meaning: 'beautiful' },
        ],
        [
          { text: 'Ofen', meaning: 'oven' },
          { text: 'Öfen', meaning: 'ovens' },
        ],
        [
          { text: 'Vogel', meaning: 'bird' },
          { text: 'Vögel', meaning: 'birds' },
        ],
        [
          { text: 'Tochter', meaning: 'daughter' },
          { text: 'Töchter', meaning: 'daughters' },
        ],
        [
          { text: 'konnte', meaning: 'was able to' },
          { text: 'könnte', meaning: 'could, might' },
        ],
      ],
    },
    {
      id: 'de-snd-4',
      title: 'i · ü',
      tip: 'Both are high and bright, but ü has rounded, pushed-out lips, which makes it sound slightly muffled. If the lips are spread in a smile, it is i.',
      labels: ['i', 'ü'],
      sets: [
        [
          { text: 'Kiste', meaning: 'box, crate' },
          { text: 'Küste', meaning: 'coast' },
        ],
        [
          { text: 'Tier', meaning: 'animal' },
          { text: 'Tür', meaning: 'door' },
        ],
        [
          { text: 'vier', meaning: 'four' },
          { text: 'für', meaning: 'for' },
        ],
        [
          { text: 'Kissen', meaning: 'pillow' },
          { text: 'küssen', meaning: 'to kiss' },
        ],
        [
          { text: 'liegen', meaning: 'to lie (down)' },
          { text: 'lügen', meaning: 'to tell lies' },
        ],
        [
          { text: 'spielen', meaning: 'to play' },
          { text: 'spülen', meaning: 'to rinse' },
        ],
      ],
    },
    {
      id: 'de-snd-5',
      title: 'ch · k',
      tip: 'ch is a continuous hiss — the air never stops flowing. k is a short stop and pop: the air is blocked for a moment, then released.',
      labels: ['ch', 'k'],
      sets: [
        [
          { text: 'Nacht', meaning: 'night' },
          { text: 'nackt', meaning: 'naked' },
        ],
        [
          { text: 'acht', meaning: 'eight' },
          { text: 'Akt', meaning: 'act' },
        ],
        [
          { text: 'lochen', meaning: 'to punch holes' },
          { text: 'locken', meaning: 'to lure' },
        ],
        [
          { text: 'dich', meaning: 'you' },
          { text: 'dick', meaning: 'thick, fat' },
        ],
        [
          { text: 'Strich', meaning: 'line, stroke' },
          { text: 'Strick', meaning: 'rope' },
        ],
        [
          { text: 'stechen', meaning: 'to sting' },
          { text: 'stecken', meaning: 'to stick, put' },
        ],
      ],
    },
    {
      id: 'de-snd-6',
      title: 'ch · sch',
      tip: 'The soft ch (as in ich) is a thin, high hiss with the tongue flat and lips relaxed. sch is deeper and rounder, with the lips pushed forward like English "sh".',
      labels: ['soft ch', 'sch'],
      sets: [
        [
          { text: 'Kirche', meaning: 'church' },
          { text: 'Kirsche', meaning: 'cherry' },
        ],
        [
          { text: 'mich', meaning: 'me' },
          { text: 'misch', meaning: 'mix!' },
        ],
        [
          { text: 'Fichte', meaning: 'spruce' },
          { text: 'fischte', meaning: 'fished' },
        ],
        [
          { text: 'Löcher', meaning: 'holes' },
          { text: 'Löscher', meaning: 'extinguisher' },
        ],
        [
          { text: 'Gicht', meaning: 'gout' },
          { text: 'Gischt', meaning: 'sea spray' },
        ],
      ],
    },
  ],
};
