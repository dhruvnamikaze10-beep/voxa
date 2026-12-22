import type { CourseExtras } from '../../types';

export const spanishExtras: CourseExtras = {
  missions: {
    'es-u1': {
      canDo: 'I can greet someone, say my name, ask how they are and say goodbye.',
      intents: ['Greet them back', 'Tell them your name', 'Say how you are and ask them back', 'Say goodbye'],
    },
    'es-u2': {
      canDo: 'I can order a drink and a snack in a café and ask for the bill.',
      intents: ['Order a drink', 'Say how you take your coffee', 'Order something to eat', 'Say no to more and ask for the bill'],
    },
    'es-u3': {
      canDo: "I can talk about my family: who's in it, how old they are and what they're like.",
      intents: ['Say whether you have brothers or sisters', 'Say what your sister is like', 'Say how old she is', "Describe your father's height"],
    },
    'es-u4': {
      canDo: "I can ask for directions, check what I heard and say how I'm travelling.",
      intents: ['Accept the help and ask where the station is', 'Check the direction and thank them', "Say how you're travelling today", 'Thank them and say goodbye'],
    },
  },

  stories: [
    {
      id: 'es-st-1',
      unitId: 'es-u1',
      title: 'Good morning, Pablo!',
      emoji: '👋',
      lines: [
        { text: 'Buenos días. ¿Cómo te llamas?', translation: "Good morning. What's your name?" },
        { text: 'Hola. Me llamo Pablo. ¿Y tú?', translation: 'Hi. My name is Pablo. And you?' },
        { text: 'Yo soy Ana. Mucho gusto, Pablo.', translation: "I'm Ana. Nice to meet you, Pablo." },
        { text: 'Mucho gusto, Ana. ¿Qué tal?', translation: 'Nice to meet you, Ana. How are you?' },
        { text: 'Muy bien, gracias. ¿Y tú?', translation: 'Very well, thanks. And you?' },
        { text: 'Bien, gracias. Ella es Marta.', translation: 'Fine, thanks. This is Marta.' },
        { text: 'Hola, Marta. ¿Eres de Madrid?', translation: 'Hi, Marta. Are you from Madrid?' },
        { text: 'No, soy de México. ¡Adiós, Ana!', translation: "No, I'm from Mexico. Bye, Ana!" },
        { text: '¡Adiós, Marta! ¡Adiós, Pablo!', translation: 'Bye, Marta! Bye, Pablo!' },
      ],
      questions: [
        { question: 'What time of day is it?', choices: ['Morning', 'Afternoon', 'Night'], answer: 'Morning' },
        { question: 'How is Ana?', choices: ['Very well', 'Not so good', 'Tired'], answer: 'Very well' },
        { question: 'Where is Marta from?', choices: ['Madrid', 'Mexico', 'Seville'], answer: 'Mexico' },
      ],
    },
    {
      id: 'es-st-2',
      unitId: 'es-u2',
      title: 'Lunch for two',
      emoji: '🍽️',
      lines: [
        { text: 'Buenas tardes. La carta, por favor.', translation: 'Good afternoon. The menu, please.' },
        { text: 'Pablo, ¿te gusta el pescado?', translation: 'Pablo, do you like fish?' },
        { text: 'No, no me gusta. Para mí, el pollo.', translation: "No, I don't like it. For me, the chicken." },
        { text: 'Yo quiero una ensalada con queso.', translation: "I'd like a salad with cheese." },
        { text: '¿Y para beber?', translation: 'And to drink?' },
        { text: 'Agua, por favor. Y pan, gracias.', translation: 'Water, please. And some bread, thanks.' },
        { text: '¡Mmm! Me gusta mucho el pollo.', translation: 'Mmm! I really like the chicken.' },
        { text: 'Y a mí me gusta la ensalada.', translation: 'And I like the salad.' },
        { text: '¡La cuenta, por favor!', translation: 'The bill, please!' },
      ],
      questions: [
        { question: "What doesn't Pablo like?", choices: ['Fish', 'Chicken', 'Soup'], answer: 'Fish' },
        {
          question: 'What does Ana order?',
          choices: ['A salad with cheese', 'Soup and chicken', 'Fish'],
          answer: 'A salad with cheese',
        },
        { question: 'What do they drink?', choices: ['Water', 'Milk', 'Tea'], answer: 'Water' },
      ],
    },
    {
      id: 'es-st-3',
      unitId: 'es-u3',
      title: "Lucía's family",
      emoji: '👪',
      lines: [
        { text: 'Me llamo Lucía y tengo diez años.', translation: "My name is Lucía and I'm ten years old." },
        { text: 'Mi madre se llama Carmen.', translation: "My mother's name is Carmen." },
        { text: 'Es alta y muy simpática.', translation: "She's tall and very nice." },
        { text: 'Mi padre se llama Luis. Es bajo y simpático.', translation: "My father's name is Luis. He's short and nice." },
        { text: 'Tengo un hermano y una hermana.', translation: 'I have a brother and a sister.' },
        { text: 'Mi hermano Pedro tiene ocho años.', translation: 'My brother Pedro is eight years old.' },
        { text: 'Mi hermana Sara es muy joven: tiene dos años.', translation: "My sister Sara is very young: she's two." },
        { text: 'Me gusta mucho mi familia.', translation: 'I really love my family.' },
        { text: '¿Y tú? ¿Tienes hermanos?', translation: 'What about you? Do you have any brothers or sisters?' },
      ],
      questions: [
        { question: 'How old is Lucía?', choices: ['Ten', 'Eight', 'Two'], answer: 'Ten' },
        {
          question: "What is Lucía's father like?",
          choices: ['Short and nice', 'Tall and young', 'Tall and nice'],
          answer: 'Short and nice',
        },
        { question: 'How many brothers and sisters does Lucía have?', choices: ['One', 'Two', 'Three'], answer: 'Two' },
      ],
    },
    {
      id: 'es-st-4',
      unitId: 'es-u4',
      title: 'A day in Madrid',
      emoji: '🚇',
      lines: [
        { text: 'Hoy estoy en Madrid con mi hermana.', translation: "Today I'm in Madrid with my sister." },
        { text: 'El hotel está cerca de la estación.', translation: 'The hotel is near the station.' },
        { text: 'Perdón, ¿dónde está el museo?', translation: 'Excuse me, where is the museum?' },
        { text: 'Todo recto y a la izquierda. Está cerca.', translation: "Straight ahead and then left. It's close." },
        { text: 'El museo es muy bonito.', translation: 'The museum is very beautiful.' },
        { text: 'Ahora es tarde. Voy al hotel en metro.', translation: "Now it's late. I'm going to the hotel by metro." },
        { text: 'Mañana voy a Toledo en tren.', translation: "Tomorrow I'm going to Toledo by train." },
        { text: '¿A qué hora sale el tren?', translation: 'What time does the train leave?' },
        { text: 'El tren sale a las nueve.', translation: 'The train leaves at nine.' },
      ],
      questions: [
        { question: 'Who is in Madrid with the narrator?', choices: ['A sister', 'A brother', 'A friend'], answer: 'A sister' },
        {
          question: 'Where is the museum?',
          choices: ['Straight ahead and then left', 'Straight ahead and then right', 'Next to the hotel'],
          answer: 'Straight ahead and then left',
        },
        { question: 'What time does the train to Toledo leave?', choices: ['At eight', 'At nine', 'At ten'], answer: 'At nine' },
      ],
    },
  ],

  sounds: [
    {
      id: 'es-snd-1',
      title: 'r vs rr',
      tip: "The single r is one quick tap of the tongue, like the tt in American 'butter'. The rr is a trill: several fast taps in a row, so it sounds longer and buzzier.",
      labels: ['single r', 'rolled rr'],
      sets: [
        [{ text: 'pero', meaning: 'but' }, { text: 'perro', meaning: 'dog' }],
        [{ text: 'caro', meaning: 'expensive' }, { text: 'carro', meaning: 'cart' }],
        [{ text: 'cero', meaning: 'zero' }, { text: 'cerro', meaning: 'hill' }],
        [{ text: 'pera', meaning: 'pear' }, { text: 'perra', meaning: 'female dog' }],
        [{ text: 'para', meaning: 'for' }, { text: 'parra', meaning: 'grapevine' }],
      ],
    },
    {
      id: 'es-snd-2',
      title: 'n vs ñ',
      tip: "Plain n is made with the tongue tip behind the top teeth. For ñ the middle of the tongue presses the roof of the mouth, like the ny in 'canyon'.",
      labels: ['n', 'ñ'],
      sets: [
        [{ text: 'cana', meaning: 'grey hair' }, { text: 'caña', meaning: 'cane; small beer' }],
        [{ text: 'pena', meaning: 'sorrow' }, { text: 'peña', meaning: 'rock; group of friends' }],
        [{ text: 'mono', meaning: 'monkey; cute' }, { text: 'moño', meaning: 'hair bun' }],
        [{ text: 'una', meaning: 'one (feminine)' }, { text: 'uña', meaning: 'fingernail' }],
      ],
    },
    {
      id: 'es-snd-3',
      title: 'l vs ll',
      tip: "For l the tongue tip touches just behind the top teeth. In most of Spain ll sounds like the y in 'yes': the middle of the tongue rises towards the palate.",
      labels: ['l', 'll'],
      sets: [
        [{ text: 'polo', meaning: 'pole; polo shirt' }, { text: 'pollo', meaning: 'chicken' }],
        [{ text: 'ola', meaning: 'wave' }, { text: 'olla', meaning: 'cooking pot' }],
        [{ text: 'mala', meaning: 'bad (feminine)' }, { text: 'malla', meaning: 'mesh' }],
        [{ text: 'lana', meaning: 'wool' }, { text: 'llana', meaning: 'flat (feminine)' }],
      ],
    },
    {
      id: 'es-snd-4',
      title: 'Word stress',
      tip: 'Listen for the louder, longer syllable. The same letters can be a different word when the stress moves to the end, which the written accent marks.',
      labels: ['stress first', 'stress last'],
      sets: [
        [{ text: 'papa', meaning: 'Pope' }, { text: 'papá', meaning: 'dad' }],
        [{ text: 'hablo', meaning: 'I speak' }, { text: 'habló', meaning: 'he spoke' }],
        [{ text: 'esta', meaning: 'this (feminine)' }, { text: 'está', meaning: 'is (location)' }],
        [{ text: 'tomo', meaning: 'I take' }, { text: 'tomó', meaning: 'she took' }],
        [{ text: 'llamo', meaning: 'I call' }, { text: 'llamó', meaning: 'he called' }],
      ],
    },
    {
      id: 'es-snd-5',
      title: 'e vs i',
      tip: "Spanish e is short and pure, like the e in 'bet' with no glide into 'ay'. Spanish i is like the ee in 'see', but shorter, with the lips spread.",
      labels: ['e', 'i'],
      sets: [
        [{ text: 'mesa', meaning: 'table' }, { text: 'misa', meaning: 'Mass' }],
        [{ text: 'peso', meaning: 'weight' }, { text: 'piso', meaning: 'flat; floor' }],
        [{ text: 'mes', meaning: 'month' }, { text: 'mis', meaning: 'my (plural)' }],
        [{ text: 'peña', meaning: 'rock' }, { text: 'piña', meaning: 'pineapple' }],
        [{ text: 'fecha', meaning: 'date' }, { text: 'ficha', meaning: 'token; card' }],
      ],
    },
    {
      id: 'es-snd-6',
      title: 'o vs u',
      tip: "Spanish o is short and pure, like the o in 'go' without the glide into 'w'. For u the lips are pushed further forward and tighter, like the oo in 'food'.",
      labels: ['o', 'u'],
      sets: [
        [{ text: 'modo', meaning: 'way; mode' }, { text: 'mudo', meaning: 'mute' }],
        [{ text: 'rosa', meaning: 'rose' }, { text: 'rusa', meaning: 'Russian (feminine)' }],
        [{ text: 'oso', meaning: 'bear' }, { text: 'uso', meaning: 'I use' }],
        [{ text: 'loto', meaning: 'lotus' }, { text: 'luto', meaning: 'mourning' }],
      ],
    },
  ],
};
