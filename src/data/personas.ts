// Conversation partners for the AI chat + offline "how to start a conversation" openers.

import type { LanguageCode } from '../types';

export interface Persona {
  name: string;
  age: number;
  city: string;
  avatar: string;
  /** One-line English bio shown on the chat screen. */
  bio: string;
  /** Personality notes for the model. */
  personality: string;
}

export interface Opener {
  text: string;
  romanization?: string;
  translation: string;
  /** When to use it, in English. */
  usage: string;
}

export interface Scenario {
  id: string;
  title: string;
  emoji: string;
  /** Instruction to the model describing the situation. */
  brief: string;
}

export const PERSONAS: Record<LanguageCode, Persona> = {
  es: {
    name: 'Lucía',
    age: 26,
    city: 'Madrid',
    avatar: '👩🏽',
    bio: 'Graphic designer in Madrid who loves tapas, football and travelling.',
    personality: 'Warm, chatty, laughs easily, curious about where people are from.',
  },
  fr: {
    name: 'Julien',
    age: 31,
    city: 'Lyon',
    avatar: '👨🏻',
    bio: 'Runs a small café in Lyon, into cooking, cycling and old films.',
    personality: 'Friendly, a bit witty, patient, proud of French food.',
  },
  de: {
    name: 'Lena',
    age: 24,
    city: 'Berlin',
    avatar: '👩🏼',
    bio: 'Physics student in Berlin who plays guitar and hikes on weekends.',
    personality: 'Direct but kind, enthusiastic about music and nature.',
  },
  it: {
    name: 'Marco',
    age: 29,
    city: 'Bologna',
    avatar: '👨🏻‍🦱',
    bio: 'Chef in Bologna, obsessed with pasta, Vespas and family dinners.',
    personality: 'Expressive, generous, loves to talk about food and family.',
  },
  ja: {
    name: 'Yui',
    age: 23,
    city: 'Tokyo',
    avatar: '👩🏻',
    bio: 'University student in Tokyo who likes anime, cafés and photography.',
    personality: 'Polite, cheerful, encouraging, uses simple polite Japanese (です/ます).',
  },
  ko: {
    name: 'Ji-woo',
    age: 24,
    city: 'Seoul',
    avatar: '🧑🏻',
    bio: 'University student in Seoul who loves K-dramas, street food and the Han River.',
    personality: 'Friendly, upbeat, curious about foreigners, speaks casual-polite Korean (해요체).',
  },
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'meet',
    title: 'Getting to know each other',
    emoji: '👋',
    brief: 'You have just met the learner at a language-exchange meetup. Introduce yourself and get to know them: name, where they are from, what they do, hobbies.',
  },
  {
    id: 'cafe',
    title: 'At a café',
    emoji: '☕',
    brief: 'You and the learner are sitting in a café in your city. Chat about drinks, food and what you like to eat.',
  },
  {
    id: 'weekend',
    title: 'Weekend plans',
    emoji: '📅',
    brief: 'You are friends catching up. Ask what the learner did last weekend and what they will do this weekend; share your own plans.',
  },
  {
    id: 'hobbies',
    title: 'Hobbies & free time',
    emoji: '🎸',
    brief: 'Chat about hobbies, music, films, sports and what you both like to do in your free time.',
  },
  {
    id: 'city',
    title: 'Showing you my city',
    emoji: '🗺️',
    brief: 'The learner is visiting your city for the first time. Recommend places, food and how to get around, and ask what they want to see.',
  },
];

/** Five natural ways to open a conversation, per language (used offline too). */
export const OPENERS: Record<LanguageCode, Opener[]> = {
  es: [
    { text: '¡Hola! ¿Qué tal?', translation: "Hi! How's it going?", usage: 'Casual greeting with anyone your age' },
    { text: 'Me llamo Sam. ¿Y tú?', translation: "My name is Sam. And you?", usage: 'Introduce yourself and ask their name' },
    { text: '¿De dónde eres?', translation: 'Where are you from?', usage: 'Easy follow-up question' },
    { text: '¿A qué te dedicas?', translation: 'What do you do (for work)?', usage: 'Ask about work or studies' },
    { text: 'Encantado de conocerte.', translation: 'Nice to meet you.', usage: 'Say it after introductions (encantada if you are female)' },
  ],
  fr: [
    { text: 'Salut ! Ça va ?', translation: 'Hi! How are you?', usage: 'Casual greeting with friends or people your age' },
    { text: 'Je m’appelle Sam. Et toi ?', translation: 'My name is Sam. And you?', usage: 'Introduce yourself' },
    { text: 'Tu viens d’où ?', translation: 'Where are you from?', usage: 'Easy casual follow-up' },
    { text: 'Qu’est-ce que tu fais dans la vie ?', translation: 'What do you do for a living?', usage: 'Ask about work' },
    { text: 'Enchanté !', translation: 'Nice to meet you!', usage: 'After introductions (enchantée if you are female)' },
  ],
  de: [
    { text: 'Hallo! Wie geht’s?', translation: "Hi! How's it going?", usage: 'Casual greeting' },
    { text: 'Ich heiße Sam. Und du?', translation: 'My name is Sam. And you?', usage: 'Introduce yourself' },
    { text: 'Woher kommst du?', translation: 'Where are you from?', usage: 'Easy follow-up question' },
    { text: 'Was machst du beruflich?', translation: 'What do you do for work?', usage: 'Ask about work' },
    { text: 'Freut mich!', translation: 'Nice to meet you!', usage: 'After introductions' },
  ],
  it: [
    { text: 'Ciao! Come stai?', translation: 'Hi! How are you?', usage: 'Casual greeting' },
    { text: 'Mi chiamo Sam. E tu?', translation: 'My name is Sam. And you?', usage: 'Introduce yourself' },
    { text: 'Di dove sei?', translation: 'Where are you from?', usage: 'Easy follow-up question' },
    { text: 'Che lavoro fai?', translation: 'What do you do for work?', usage: 'Ask about work' },
    { text: 'Piacere!', translation: 'Nice to meet you!', usage: 'After introductions' },
  ],
  ja: [
    { text: 'こんにちは！', romanization: 'Konnichiwa!', translation: 'Hello!', usage: 'Standard daytime greeting' },
    { text: 'はじめまして。サムです。', romanization: 'Hajimemashite. Samu desu.', translation: "Nice to meet you. I'm Sam.", usage: 'First time meeting someone' },
    { text: 'お名前は何ですか？', romanization: 'Onamae wa nan desu ka?', translation: 'What is your name?', usage: 'Politely ask their name' },
    { text: 'どこから来ましたか？', romanization: 'Doko kara kimashita ka?', translation: 'Where are you from?', usage: 'Easy follow-up question' },
    { text: 'よろしくお願いします。', romanization: 'Yoroshiku onegaishimasu.', translation: 'Nice to meet you / I look forward to knowing you.', usage: 'End an introduction politely' },
  ],
  ko: [
    { text: '안녕하세요!', romanization: 'Annyeonghaseyo!', translation: 'Hello!', usage: 'Polite greeting for anyone, any time' },
    { text: '처음 뵙겠습니다. 저는 샘이에요.', romanization: 'Cheoeum boepgetseumnida. Jeoneun Saem-ieyo.', translation: "Nice to meet you. I'm Sam.", usage: 'First time meeting someone' },
    { text: '이름이 뭐예요?', romanization: 'Ireumi mwoyeyo?', translation: "What's your name?", usage: 'Ask their name (casual-polite)' },
    { text: '어디에서 왔어요?', romanization: 'Eodieseo wasseoyo?', translation: 'Where are you from?', usage: 'Easy follow-up question' },
    { text: '만나서 반가워요.', romanization: 'Mannaseo bangawoyo.', translation: 'Nice to meet you.', usage: 'Say it after introductions' },
  ],
};
