import type { CourseExtras } from '../../types';

export const japaneseExtras: CourseExtras = {
  missions: {
    'ja-u1': {
      canDo: "I can greet someone, say my name, say I'm a student and say goodbye.",
      intents: [
        'Greet them back and say your name',
        'Confirm that you are a student',
        'Return the polite greeting',
        'Say goodbye to the teacher',
      ],
    },
    'ja-u2': {
      canDo: 'I can order a drink and a snack at a café and say I enjoy the food.',
      intents: [
        'Order a drink',
        'Accept the offer and say how many',
        'Thank them',
        'Say how much you like the taste',
      ],
    },
    'ja-u3': {
      canDo: 'I can ask about people in a photo and say simple things about my family.',
      intents: [
        'Ask who the person is',
        'Ask about her job',
        "Say how old your little sister is",
        'Agree and say she is full of energy',
      ],
    },
    'ja-u4': {
      canDo: "I can ask the way to a place, check if it's near and say how I'm travelling.",
      intents: [
        'Politely ask where the station is',
        'Ask if it is close',
        'Say where you are going and how',
        'Thank them for their help',
      ],
    },
  },

  stories: [
    {
      id: 'ja-st-1',
      unitId: 'ja-u1',
      title: 'My friends',
      emoji: '🤝',
      lines: [
        {
          text: 'こんにちは！わたしはケンです。',
          translation: "Hello! I'm Ken.",
          romanization: 'Konnichiwa! Watashi wa Ken desu.',
          tokens: ['こんにちは！', 'わたし', 'は', 'ケン', 'です。'],
        },
        {
          text: 'わたしはにほんじんです。がくせいです。',
          translation: "I'm Japanese. I'm a student.",
          romanization: 'Watashi wa nihonjin desu. Gakusei desu.',
          tokens: ['わたし', 'は', 'にほんじん', 'です。', 'がくせい', 'です。'],
        },
        {
          text: 'わたしのともだちはアンナさんです。',
          translation: 'My friend is Anna.',
          romanization: 'Watashi no tomodachi wa Anna-san desu.',
          tokens: ['わたし', 'の', 'ともだち', 'は', 'アンナ', 'さん', 'です。'],
        },
        {
          text: 'アンナさんはがくせいですか。',
          translation: 'Is Anna a student?',
          romanization: 'Anna-san wa gakusei desu ka.',
          tokens: ['アンナ', 'さん', 'は', 'がくせい', 'です', 'か。'],
        },
        {
          text: 'いいえ、せんせいです。',
          translation: "No, she's a teacher.",
          romanization: 'Iie, sensei desu.',
          tokens: ['いいえ、', 'せんせい', 'です。'],
        },
        {
          text: 'アンナさんのともだちはトムさんです。',
          translation: "Anna's friend is Tom.",
          romanization: 'Anna-san no tomodachi wa Tomu-san desu.',
          tokens: ['アンナ', 'さん', 'の', 'ともだち', 'は', 'トム', 'さん', 'です。'],
        },
        {
          text: 'トムさんもがくせいです。',
          translation: 'Tom is a student too.',
          romanization: 'Tomu-san mo gakusei desu.',
          tokens: ['トム', 'さん', 'も', 'がくせい', 'です。'],
        },
        {
          text: 'はじめまして、トムさん！よろしくおねがいします。',
          translation: 'Nice to meet you, Tom! Pleased to meet you.',
          romanization: 'Hajimemashite, Tomu-san! Yoroshiku onegaishimasu.',
          tokens: ['はじめまして、', 'トム', 'さん！', 'よろしくおねがいします。'],
        },
      ],
      questions: [
        {
          question: 'What does Anna do?',
          choices: ["She's a student", "She's a teacher", "She's a doctor"],
          answer: "She's a teacher",
        },
        {
          question: 'Who is Tom?',
          choices: ["Ken's brother", "Anna's teacher", "Anna's friend"],
          answer: "Anna's friend",
        },
        {
          question: 'What is Ken?',
          choices: ['A Japanese student', 'A Japanese teacher', 'An American student'],
          answer: 'A Japanese student',
        },
      ],
    },
    {
      id: 'ja-st-2',
      unitId: 'ja-u2',
      title: 'Cake at the café',
      emoji: '🍰',
      lines: [
        {
          text: 'ケンさんとアンナさんはカフェにいます。',
          translation: 'Ken and Anna are at a café.',
          romanization: 'Ken-san to Anna-san wa kafe ni imasu.',
          tokens: ['ケン', 'さん', 'と', 'アンナ', 'さん', 'は', 'カフェ', 'に', 'います。'],
        },
        {
          text: 'アンナさんはコーヒーをのみます。',
          translation: 'Anna drinks coffee.',
          romanization: 'Anna-san wa kōhī o nomimasu.',
          tokens: ['アンナ', 'さん', 'は', 'コーヒー', 'を', 'のみます。'],
        },
        {
          text: 'ケンさんはコーヒーがきらいです。',
          translation: "Ken doesn't like coffee.",
          romanization: 'Ken-san wa kōhī ga kirai desu.',
          tokens: ['ケン', 'さん', 'は', 'コーヒー', 'が', 'きらい', 'です。'],
        },
        {
          text: 'ケンさんはおちゃをのみます。',
          translation: 'Ken drinks tea.',
          romanization: 'Ken-san wa ocha o nomimasu.',
          tokens: ['ケン', 'さん', 'は', 'おちゃ', 'を', 'のみます。'],
        },
        {
          text: 'アンナさんはケーキをひとつたべます。',
          translation: 'Anna eats a piece of cake.',
          romanization: 'Anna-san wa kēki o hitotsu tabemasu.',
          tokens: ['アンナ', 'さん', 'は', 'ケーキ', 'を', 'ひとつ', 'たべます。'],
        },
        {
          text: 'ケーキはとてもおいしいです。',
          translation: 'The cake is very delicious.',
          romanization: 'Kēki wa totemo oishii desu.',
          tokens: ['ケーキ', 'は', 'とても', 'おいしい', 'です。'],
        },
        {
          text: 'ケンさんもケーキをひとつたべます。',
          translation: 'Ken eats a piece of cake too.',
          romanization: 'Ken-san mo kēki o hitotsu tabemasu.',
          tokens: ['ケン', 'さん', 'も', 'ケーキ', 'を', 'ひとつ', 'たべます。'],
        },
        {
          text: 'ケンさんもケーキがすきです！',
          translation: 'Ken likes cake too!',
          romanization: 'Ken-san mo kēki ga suki desu!',
          tokens: ['ケン', 'さん', 'も', 'ケーキ', 'が', 'すき', 'です！'],
        },
      ],
      questions: [
        {
          question: 'What does Anna drink?',
          choices: ['Tea', 'Coffee', 'Juice'],
          answer: 'Coffee',
        },
        {
          question: "Why doesn't Ken drink coffee?",
          choices: ["He doesn't like it", "It's too expensive", "The café doesn't have any"],
          answer: "He doesn't like it",
        },
        {
          question: 'What do Ken and Anna both eat?',
          choices: ['Fish', 'Bread and eggs', 'Cake'],
          answer: 'Cake',
        },
      ],
    },
    {
      id: 'ja-st-3',
      unitId: 'ja-u3',
      title: "Yuki's family",
      emoji: '👨‍👩‍👧‍👦',
      lines: [
        {
          text: 'わたしはゆきです。これはわたしのかぞくです。',
          translation: "I'm Yuki. This is my family.",
          romanization: 'Watashi wa Yuki desu. Kore wa watashi no kazoku desu.',
          tokens: ['わたし', 'は', 'ゆき', 'です。', 'これ', 'は', 'わたし', 'の', 'かぞく', 'です。'],
        },
        {
          text: 'ちちはとてもおおきいです。',
          translation: 'My father is very big.',
          romanization: 'Chichi wa totemo ōkii desu.',
          tokens: ['ちち', 'は', 'とても', 'おおきい', 'です。'],
        },
        {
          text: 'はははせんせいです。やさしいです。',
          translation: 'My mother is a teacher. She is kind.',
          romanization: 'Haha wa sensei desu. Yasashii desu.',
          tokens: ['はは', 'は', 'せんせい', 'です。', 'やさしい', 'です。'],
        },
        {
          text: 'あにはがくせいです。じゅうきゅうさいです。',
          translation: 'My older brother is a student. He is nineteen.',
          romanization: 'Ani wa gakusei desu. Jūkyūsai desu.',
          tokens: ['あに', 'は', 'がくせい', 'です。', 'じゅうきゅうさい', 'です。'],
        },
        {
          text: 'おとうとはろくさいです。',
          translation: 'My younger brother is six.',
          romanization: 'Otōto wa rokusai desu.',
          tokens: ['おとうと', 'は', 'ろくさい', 'です。'],
        },
        {
          text: 'いもうとはごさいです。とてもちいさいです。',
          translation: 'My younger sister is five. She is very small.',
          romanization: 'Imōto wa gosai desu. Totemo chiisai desu.',
          tokens: ['いもうと', 'は', 'ごさい', 'です。', 'とても', 'ちいさい', 'です。'],
        },
        {
          text: 'いもうとはケーキがすきです。',
          translation: 'My younger sister likes cake.',
          romanization: 'Imōto wa kēki ga suki desu.',
          tokens: ['いもうと', 'は', 'ケーキ', 'が', 'すき', 'です。'],
        },
        {
          text: 'わたしのかぞくはとてもげんきです！',
          translation: 'My family is full of energy!',
          romanization: 'Watashi no kazoku wa totemo genki desu!',
          tokens: ['わたし', 'の', 'かぞく', 'は', 'とても', 'げんき', 'です！'],
        },
      ],
      questions: [
        {
          question: "How old is Yuki's younger brother?",
          choices: ['Five', 'Six', 'Nineteen'],
          answer: 'Six',
        },
        {
          question: "What does Yuki's mother do?",
          choices: ["She's a teacher", "She's a student", "She's a doctor"],
          answer: "She's a teacher",
        },
        {
          question: "What does Yuki's younger sister like?",
          choices: ['Fish', 'Cake', 'Coffee'],
          answer: 'Cake',
        },
      ],
    },
    {
      id: 'ja-st-4',
      unitId: 'ja-u4',
      title: 'A trip to the bank',
      emoji: '🏦',
      lines: [
        {
          text: 'きょう、サムさんはぎんこうにいきます。',
          translation: 'Today, Sam is going to the bank.',
          romanization: 'Kyō, Samu-san wa ginkō ni ikimasu.',
          tokens: ['きょう、', 'サム', 'さん', 'は', 'ぎんこう', 'に', 'いきます。'],
        },
        {
          text: 'いま、あさのはちじです。',
          translation: "It's eight o'clock in the morning now.",
          romanization: 'Ima, asa no hachiji desu.',
          tokens: ['いま、', 'あさ', 'の', 'はちじ', 'です。'],
        },
        {
          text: 'ぎんこうはホテルからとおいです。',
          translation: 'The bank is far from the hotel.',
          romanization: 'Ginkō wa hoteru kara tōi desu.',
          tokens: ['ぎんこう', 'は', 'ホテル', 'から', 'とおい', 'です。'],
        },
        {
          text: 'サムさんはバスでえきにいきます。',
          translation: 'Sam goes to the station by bus.',
          romanization: 'Samu-san wa basu de eki ni ikimasu.',
          tokens: ['サム', 'さん', 'は', 'バス', 'で', 'えき', 'に', 'いきます。'],
        },
        {
          text: 'ぎんこうはえきのちかくです。',
          translation: 'The bank is near the station.',
          romanization: 'Ginkō wa eki no chikaku desu.',
          tokens: ['ぎんこう', 'は', 'えき', 'の', 'ちかく', 'です。'],
        },
        {
          text: 'えきからまっすぐいって、ひだりです。',
          translation: "From the station, you go straight, and it's on the left.",
          romanization: 'Eki kara massugu itte, hidari desu.',
          tokens: ['えき', 'から', 'まっすぐ', 'いって、', 'ひだり', 'です。'],
        },
        {
          text: 'あ、ぎんこうはあそこです！',
          translation: 'Oh, the bank is over there!',
          romanization: 'A, ginkō wa asoko desu!',
          tokens: ['あ、', 'ぎんこう', 'は', 'あそこ', 'です！'],
        },
        {
          text: 'あした、サムさんはでんしゃでがっこうにいきます。',
          translation: 'Tomorrow, Sam will go to school by train.',
          romanization: 'Ashita, Samu-san wa densha de gakkō ni ikimasu.',
          tokens: ['あした、', 'サム', 'さん', 'は', 'でんしゃ', 'で', 'がっこう', 'に', 'いきます。'],
        },
      ],
      questions: [
        {
          question: 'Where is Sam going today?',
          choices: ['To the hospital', 'To the bank', 'To school'],
          answer: 'To the bank',
        },
        {
          question: 'How does Sam get to the station?',
          choices: ['By bus', 'By train', 'By taxi'],
          answer: 'By bus',
        },
        {
          question: 'Where is the bank?',
          choices: ['Next to the hotel', 'Near the station', 'Right of the station'],
          answer: 'Near the station',
        },
      ],
    },
  ],

  sounds: [
    {
      id: 'ja-snd-1',
      title: 'Short vs long vowels',
      tip: 'A long vowel lasts a full extra beat. Clap the beats: おばさん has 4 (お・ば・さ・ん), おばあさん has 5. That length alone changes the word.',
      labels: ['short vowel', 'long vowel'],
      sets: [
        [
          { text: 'おばさん', meaning: 'aunt', romanization: 'obasan' },
          { text: 'おばあさん', meaning: 'grandmother', romanization: 'obāsan' },
        ],
        [
          { text: 'おじさん', meaning: 'uncle', romanization: 'ojisan' },
          { text: 'おじいさん', meaning: 'grandfather', romanization: 'ojiisan' },
        ],
        [
          { text: 'ビル', meaning: 'building', romanization: 'biru' },
          { text: 'ビール', meaning: 'beer', romanization: 'bīru' },
        ],
        [
          { text: 'ゆき', meaning: 'snow', romanization: 'yuki' },
          { text: 'ゆうき', meaning: 'courage', romanization: 'yūki' },
        ],
        [
          { text: 'とり', meaning: 'bird', romanization: 'tori' },
          { text: 'とおり', meaning: 'street', romanization: 'tōri' },
        ],
        [
          { text: 'ちず', meaning: 'map', romanization: 'chizu' },
          { text: 'チーズ', meaning: 'cheese', romanization: 'chīzu' },
        ],
      ],
    },
    {
      id: 'ja-snd-2',
      title: 'Single vs double consonants (っ)',
      tip: 'Small っ is a silent beat: the sound stops for a moment before the next consonant. Listen for that tiny pause, as in さっか (sa-k-ka), which さか does not have.',
      labels: ['single', 'double (っ)'],
      sets: [
        [
          { text: 'さか', meaning: 'slope', romanization: 'saka' },
          { text: 'さっか', meaning: 'writer', romanization: 'sakka' },
        ],
        [
          { text: 'おと', meaning: 'sound', romanization: 'oto' },
          { text: 'おっと', meaning: 'husband', romanization: 'otto' },
        ],
        [
          { text: 'かこ', meaning: 'the past', romanization: 'kako' },
          { text: 'かっこ', meaning: 'brackets', romanization: 'kakko' },
        ],
        [
          { text: 'ぶか', meaning: 'subordinate (at work)', romanization: 'buka' },
          { text: 'ぶっか', meaning: 'prices (cost of living)', romanization: 'bukka' },
        ],
        [
          { text: 'しかく', meaning: 'square', romanization: 'shikaku' },
          { text: 'しっかく', meaning: 'disqualification', romanization: 'shikkaku' },
        ],
      ],
    },
    {
      id: 'ja-snd-3',
      title: 'や/ゆ/よ vs small ゃ/ゅ/ょ',
      tip: 'A big や/ゆ/よ is a beat of its own (ひ・や・く), while a small ゃ/ゅ/ょ melts into the sound before it (ひゃ・く). The small version is one beat shorter.',
      labels: ['big や/ゆ/よ', 'small ゃ/ゅ/ょ'],
      sets: [
        [
          { text: 'びよういん', meaning: 'hair salon', romanization: 'biyōin' },
          { text: 'びょういん', meaning: 'hospital', romanization: 'byōin' },
        ],
        [
          { text: 'じゆう', meaning: 'freedom', romanization: 'jiyū' },
          { text: 'じゅう', meaning: 'ten', romanization: 'jū' },
        ],
        [
          { text: 'ひやく', meaning: 'leap', romanization: 'hiyaku' },
          { text: 'ひゃく', meaning: 'hundred', romanization: 'hyaku' },
        ],
        [
          { text: 'りよう', meaning: 'use', romanization: 'riyō' },
          { text: 'りょう', meaning: 'dormitory', romanization: 'ryō' },
        ],
        [
          { text: 'きやく', meaning: 'rules, terms', romanization: 'kiyaku' },
          { text: 'きゃく', meaning: 'guest, customer', romanization: 'kyaku' },
        ],
      ],
    },
    {
      id: 'ja-snd-4',
      title: 'つ vs す',
      tip: "つ starts with a quick t, like the end of English 'cats'; す is a plain hiss with no t. Listen for that tiny stop at the start of the sound.",
      labels: ['tsu (つ)', 'su (す)'],
      sets: [
        [
          { text: 'つき', meaning: 'moon', romanization: 'tsuki' },
          { text: 'すき', meaning: 'like', romanization: 'suki' },
        ],
        [
          { text: 'つな', meaning: 'rope', romanization: 'tsuna' },
          { text: 'すな', meaning: 'sand', romanization: 'suna' },
        ],
        [
          { text: 'なつ', meaning: 'summer', romanization: 'natsu' },
          { text: 'なす', meaning: 'eggplant', romanization: 'nasu' },
        ],
        [
          { text: 'いつ', meaning: 'when', romanization: 'itsu' },
          { text: 'いす', meaning: 'chair', romanization: 'isu' },
        ],
        [
          { text: 'つぎ', meaning: 'next', romanization: 'tsugi' },
          { text: 'すぎ', meaning: 'cedar tree', romanization: 'sugi' },
        ],
      ],
    },
    {
      id: 'ja-snd-5',
      title: 'With or without ん',
      tip: 'ん is a full beat of its own: the n-sound is held for one beat before moving on. こんな has three beats (こ・ん・な), こな only two.',
      labels: ['no ん', 'with ん'],
      sets: [
        [
          { text: 'こな', meaning: 'powder, flour', romanization: 'kona' },
          { text: 'こんな', meaning: 'like this', romanization: 'konna' },
        ],
        [
          { text: 'かな', meaning: 'kana (Japanese letters)', romanization: 'kana' },
          { text: 'かんな', meaning: 'wood plane (tool)', romanization: 'kanna' },
        ],
        [
          { text: 'たにん', meaning: 'stranger', romanization: 'tanin' },
          { text: 'たんにん', meaning: 'homeroom teacher', romanization: 'tannin' },
        ],
        [
          { text: 'きにゅう', meaning: 'filling in (a form)', romanization: 'kinyū' },
          { text: 'きんゆう', meaning: 'finance', romanization: "kin'yū" },
        ],
        [
          { text: 'かにゅう', meaning: 'joining (a club, plan)', romanization: 'kanyū' },
          { text: 'かんゆう', meaning: 'solicitation, invitation', romanization: "kan'yū" },
        ],
      ],
    },
  ],
};
