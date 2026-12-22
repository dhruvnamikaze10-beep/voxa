import type { CourseExtras } from '../../types';

// Korean extras: speaking missions, graded stories and sound training.
// 해요체 throughout; romanization follows the Revised Romanization (pronunciation-based), like the course.

export const koreanExtras: CourseExtras = {
  missions: {
    'ko-u1': {
      canDo: "I can greet someone, say my name and where I'm from, and say goodbye.",
      intents: [
        'Greet them back and say your name',
        "Return the greeting and say where you're from",
        "Thank them for the compliment and say you're still learning",
        'Agree to see them again',
      ],
    },
    'ko-u2': {
      canDo: 'I can accept an invitation to eat, say what food I like, order and say the food is good.',
      intents: [
        'Accept the invitation',
        'Say which food you like',
        'Ask for some water as well',
        'Tell them the food is really good',
      ],
    },
    'ko-u3': {
      canDo: "I can ask about someone's family and ages, describe a person and talk about my siblings.",
      intents: [
        'Ask how many people are in their family',
        'Ask how old their younger siblings are',
        'Comment on how tall their dad is',
        'Say how many younger siblings you have',
      ],
    },
    'ko-u4': {
      canDo: 'I can make simple plans, suggest how to travel and ask where a place is.',
      intents: [
        "Say you're free today",
        'Agree and suggest how to get there',
        'Ask where the station is',
        "Say you're leaving right now",
      ],
    },
  },

  stories: [
    {
      id: 'ko-st-1',
      unitId: 'ko-u1',
      title: 'The New Student',
      emoji: '👋',
      lines: [
        { text: "민수 씨는 한국어 선생님이에요.", romanization: "minsu ssineun hangugeo seonsaengnimieyo.", translation: "Minsu is a Korean teacher." },
        { text: "엠마 씨는 학생이에요.", romanization: "emma ssineun haksaengieyo.", translation: "Emma is a student." },
        { text: "“안녕하세요! 이름이 뭐예요?”", romanization: "annyeonghaseyo! ireumi mwoyeyo?", translation: "“Hello! What's your name?”" },
        { text: "“저는 엠마예요. 만나서 반가워요.”", romanization: "jeoneun emmayeyo. mannaseo bangawoyo.", translation: "“I'm Emma. Nice to meet you.”" },
        { text: "“엠마 씨는 어느 나라 사람이에요?”", romanization: "emma ssineun eoneu nara saramieyo?", translation: "“Where are you from, Emma?”" },
        { text: "“저는 미국 사람이에요.”", romanization: "jeoneun miguk saramieyo.", translation: "“I'm American.”" },
        { text: "“와, 한국어 잘해요!”", romanization: "wa, hangugeo jalhaeyo!", translation: "“Wow, you speak Korean well!”" },
        { text: "“감사합니다, 선생님!”", romanization: "gamsahamnida, seonsaengnim!", translation: "“Thank you, teacher!”" },
        { text: "“또 만나요, 엠마 씨!”", romanization: "tto mannayo, emma ssi!", translation: "“See you again, Emma!”" },
      ],
      questions: [
        { question: 'What does Minsu teach?', choices: ['Korean', 'English', 'Music'], answer: 'Korean' },
        { question: 'Where is Emma from?', choices: ['Korea', 'America', 'Japan'], answer: 'America' },
        {
          question: "What does Minsu say about Emma's Korean?",
          choices: ['She speaks it well', 'She speaks too fast', 'She needs to study more'],
          answer: 'She speaks it well',
        },
      ],
    },
    {
      id: 'ko-st-2',
      unitId: 'ko-u2',
      title: 'Too Spicy!',
      emoji: '🌶️',
      lines: [
        { text: "엠마 씨는 배고파요.", romanization: "emma ssineun baegopayo.", translation: "Emma is hungry." },
        { text: "민수 씨하고 같이 밥 먹어요.", romanization: "minsu ssihago gachi bap meogeoyo.", translation: "She has a meal with Minsu." },
        { text: "“여기요! 메뉴 주세요.”", romanization: "yeogiyo! menyu juseyo.", translation: "“Excuse me! The menu, please.”" },
        { text: "“떡볶이 있어요?”", romanization: "tteokbokki isseoyo?", translation: "“Do you have tteokbokki?”" },
        { text: "“네, 있어요. 그런데 조금 매워요.”", romanization: "ne, isseoyo. geureonde jogeum maewoyo.", translation: "“Yes, we do. But it's a little spicy.”" },
        { text: "“괜찮아요! 떡볶이 좋아해요.”", romanization: "gwaenchanayo! tteokbokki joahaeyo.", translation: "“That's okay! I like tteokbokki.”" },
        { text: "민수 씨는 비빔밥을 먹어요.", romanization: "minsu ssineun bibimbabeul meogeoyo.", translation: "Minsu eats bibimbap." },
        { text: "떡볶이는 진짜 매워요!", romanization: "tteokbokkineun jinjja maewoyo!", translation: "The tteokbokki is really spicy!" },
        { text: "“물 주세요! 우유도 주세요!”", romanization: "mul juseyo! uyudo juseyo!", translation: "“Water, please! Milk too, please!”" },
        { text: "그래도 진짜 맛있어요!", romanization: "geuraedo jinjja masisseoyo!", translation: "But it's still really delicious!" },
      ],
      questions: [
        { question: 'What does Emma order?', choices: ['Tteokbokki', 'Bulgogi', 'Ramen'], answer: 'Tteokbokki' },
        { question: 'What does Minsu eat?', choices: ['Kimchi', 'Tteokbokki', 'Bibimbap'], answer: 'Bibimbap' },
        {
          question: 'What does Emma ask for when the food is too spicy?',
          choices: ['Coffee and tea', 'Water and milk', 'More kimchi'],
          answer: 'Water and milk',
        },
      ],
    },
    {
      id: 'ko-st-3',
      unitId: 'ko-u3',
      title: "Minsu's Family",
      emoji: '👨‍👩‍👧‍👦',
      lines: [
        { text: "이거 우리 가족 사진이에요.", romanization: "igeo uri gajok sajinieyo.", translation: "This is a photo of my family." },
        { text: "우리 가족은 다섯 명이에요.", romanization: "uri gajogeun daseot myeongieyo.", translation: "There are five people in my family." },
        { text: "엄마, 아빠, 저, 그리고 동생 두 명이에요.", romanization: "eomma, appa, jeo, geurigo dongsaeng du myeongieyo.", translation: "Mom, Dad, me and my two younger siblings." },
        { text: "우리 아빠는 키가 커요.", romanization: "uri appaneun kiga keoyo.", translation: "My dad is tall." },
        { text: "엄마는 선생님이에요. 진짜 친절해요.", romanization: "eommaneun seonsaengnimieyo. jinjja chinjeolhaeyo.", translation: "My mom is a teacher. She's really kind." },
        { text: "동생 지호는 열 살이에요.", romanization: "dongsaeng jihoneun yeol sarieyo.", translation: "My younger brother Jiho is ten." },
        { text: "동생 유나는 여덟 살이에요.", romanization: "dongsaeng yunaneun yeodeol sarieyo.", translation: "My younger sister Yuna is eight." },
        { text: "지호는 진짜 재미있어요!", romanization: "jihoneun jinjja jaemiisseoyo!", translation: "Jiho is really funny!" },
        { text: "유나는 노래를 잘해요. 멋있어요!", romanization: "yunaneun noraereul jalhaeyo. meosisseoyo!", translation: "Yuna sings well. She's so cool!" },
        { text: "우리 가족이 진짜 좋아요!", romanization: "uri gajogi jinjja joayo!", translation: "I really love my family!" },
      ],
      questions: [
        { question: "How many people are in Minsu's family?", choices: ['Four', 'Five', 'Three'], answer: 'Five' },
        { question: 'How old is Yuna?', choices: ['Ten', 'Five', 'Eight'], answer: 'Eight' },
        {
          question: "What does Minsu's mom do?",
          choices: ["She's a student", "She's a teacher", "She's a singer"],
          answer: "She's a teacher",
        },
      ],
    },
    {
      id: 'ko-st-4',
      unitId: 'ko-u4',
      title: 'Weekend in Myeongdong',
      emoji: '🚇',
      lines: [
        { text: "오늘은 주말이에요.", romanization: "oneureun jumarieyo.", translation: "Today is the weekend." },
        { text: "엠마 씨는 민수 씨하고 명동에 가요.", romanization: "emma ssineun minsu ssihago myeongdonge gayo.", translation: "Emma is going to Myeongdong with Minsu." },
        { text: "“명동은 멀어요? 택시 타요?”", romanization: "myeongdongeun meoreoyo? taeksi tayo?", translation: "“Is Myeongdong far? Shall we take a taxi?”" },
        { text: "“아니요, 가까워요. 지하철 타요!”", romanization: "aniyo, gakkawoyo. jihacheol tayo!", translation: "“No, it's close. Let's take the subway!”" },
        { text: "역은 편의점 앞에 있어요.", romanization: "yeogeun pyeonuijeom ape isseoyo.", translation: "The station is in front of the convenience store." },
        { text: "두 사람은 세 시에 만나요.", romanization: "du sarameun se sie mannayo.", translation: "The two of them meet at three." },
        { text: "그런데 민수 씨가 안 와요.", romanization: "geureonde minsu ssiga an wayo.", translation: "But Minsu doesn't come." },
        { text: "“여보세요? 민수 씨, 어디예요?”", romanization: "yeoboseyo? minsu ssi, eodiyeyo?", translation: "“Hello? Minsu, where are you?”" },
        { text: "“죄송합니다! 지금 가요!”", romanization: "joesonghamnida! jigeum gayo!", translation: "“I'm so sorry! I'm on my way now!”" },
        { text: "민수 씨가 빨리 와요. 같이 명동에 가요!", romanization: "minsu ssiga ppalli wayo. gachi myeongdonge gayo!", translation: "Minsu comes quickly. They go to Myeongdong together!" },
      ],
      questions: [
        { question: 'How do they get to Myeongdong?', choices: ['By taxi', 'By bus', 'By subway'], answer: 'By subway' },
        {
          question: 'Where is the station?',
          choices: ['In front of the convenience store', 'Next to the school', 'Behind the office'],
          answer: 'In front of the convenience store',
        },
        { question: 'Why does Emma call Minsu?', choices: ['He is late', 'She is lost', 'She wants a taxi'], answer: 'He is late' },
      ],
    },
  ],

  sounds: [
    {
      id: 'ko-snd-1',
      title: 'ㄱ · ㄲ · ㅋ',
      tip: 'Plain ㄱ is soft, with a light breath and a lower vowel pitch. Tense ㄲ is tight with no breath at all. Aspirated ㅋ has a strong puff of air. Both ㄲ and ㅋ start the vowel high.',
      labels: ['plain ㄱ', 'tense ㄲ', 'aspirated ㅋ'],
      sets: [
        [
          { text: '기', romanization: 'gi', meaning: 'energy, vital force' },
          { text: '끼', romanization: 'kki', meaning: 'flair, natural talent' },
          { text: '키', romanization: 'ki', meaning: 'height' },
        ],
        [
          { text: '개다', romanization: 'gaeda', meaning: 'to fold (clothes)' },
          { text: '깨다', romanization: 'kkaeda', meaning: 'to wake up; to break' },
          { text: '캐다', romanization: 'kaeda', meaning: 'to dig up' },
        ],
        [
          { text: '근', romanization: 'geun', meaning: 'geun (a unit of weight)' },
          { text: '끈', romanization: 'kkeun', meaning: 'string, strap' },
          { text: '큰', romanization: 'keun', meaning: 'big (before a noun)' },
        ],
        [
          { text: '국', romanization: 'guk', meaning: 'soup' },
          { text: '꾹', romanization: 'kkuk', meaning: '(press) firmly' },
          { text: '쿡', romanization: 'kuk', meaning: '(poke) with a jab' },
        ],
      ],
    },
    {
      id: 'ko-snd-2',
      title: 'ㄷ · ㄸ · ㅌ',
      tip: 'Plain ㄷ sounds soft, almost like a light "d", with a lower vowel. Tense ㄸ is a tight, clipped "t" with no air. Aspirated ㅌ has a clear puff of breath, like English "t" in "top".',
      labels: ['plain ㄷ', 'tense ㄸ', 'aspirated ㅌ'],
      sets: [
        [
          { text: '달', romanization: 'dal', meaning: 'moon' },
          { text: '딸', romanization: 'ttal', meaning: 'daughter' },
          { text: '탈', romanization: 'tal', meaning: 'mask' },
        ],
        [
          { text: '덕', romanization: 'deok', meaning: 'virtue; thanks to' },
          { text: '떡', romanization: 'tteok', meaning: 'rice cake' },
          { text: '턱', romanization: 'teok', meaning: 'chin' },
        ],
        [
          { text: '동', romanization: 'dong', meaning: 'east' },
          { text: '똥', romanization: 'ttong', meaning: 'poop' },
          { text: '통', romanization: 'tong', meaning: 'container, tub' },
        ],
        [
          { text: '들', romanization: 'deul', meaning: 'field' },
          { text: '뜰', romanization: 'tteul', meaning: 'yard, garden' },
          { text: '틀', romanization: 'teul', meaning: 'frame, mold' },
        ],
      ],
    },
    {
      id: 'ko-snd-3',
      title: 'ㅂ · ㅃ · ㅍ',
      tip: 'Plain ㅂ is soft and low-pitched. Tense ㅃ is pressed tight with no breath, like the "p" in "spin". Aspirated ㅍ bursts out with air, like "p" in "pin". Hold a hand to your mouth to feel it.',
      labels: ['plain ㅂ', 'tense ㅃ', 'aspirated ㅍ'],
      sets: [
        [
          { text: '불', romanization: 'bul', meaning: 'fire' },
          { text: '뿔', romanization: 'ppul', meaning: 'horn' },
          { text: '풀', romanization: 'pul', meaning: 'grass; glue' },
        ],
        [
          { text: '비', romanization: 'bi', meaning: 'rain' },
          { text: '삐', romanization: 'ppi', meaning: 'beep (sound)' },
          { text: '피', romanization: 'pi', meaning: 'blood' },
        ],
        [
          { text: '비다', romanization: 'bida', meaning: 'to be empty' },
          { text: '삐다', romanization: 'ppida', meaning: 'to sprain' },
          { text: '피다', romanization: 'pida', meaning: 'to bloom' },
        ],
        [
          { text: '배다', romanization: 'baeda', meaning: 'to soak in (a smell)' },
          { text: '빼다', romanization: 'ppaeda', meaning: 'to take out' },
          { text: '패다', romanization: 'paeda', meaning: 'to chop (wood)' },
        ],
      ],
    },
    {
      id: 'ko-snd-4',
      title: 'ㅈ · ㅉ · ㅊ',
      tip: 'Plain ㅈ is a soft "j" with a lower vowel. Tense ㅉ is a tight, sharp "jj" with no air. Aspirated ㅊ is a breathy "ch" with a puff of air. The vowel after ㅉ and ㅊ starts higher.',
      labels: ['plain ㅈ', 'tense ㅉ', 'aspirated ㅊ'],
      sets: [
        [
          { text: '자다', romanization: 'jada', meaning: 'to sleep' },
          { text: '짜다', romanization: 'jjada', meaning: 'to be salty' },
          { text: '차다', romanization: 'chada', meaning: 'to be cold; to kick' },
        ],
        [
          { text: '지다', romanization: 'jida', meaning: 'to lose (a game)' },
          { text: '찌다', romanization: 'jjida', meaning: 'to steam; to gain weight' },
          { text: '치다', romanization: 'chida', meaning: 'to hit' },
        ],
        [
          { text: '잠', romanization: 'jam', meaning: 'sleep' },
          { text: '짬', romanization: 'jjam', meaning: 'a spare moment' },
          { text: '참', romanization: 'cham', meaning: 'truly, really' },
        ],
        [
          { text: '짐', romanization: 'jim', meaning: 'luggage' },
          { text: '찜', romanization: 'jjim', meaning: 'steamed dish' },
          { text: '침', romanization: 'chim', meaning: 'saliva' },
        ],
      ],
    },
    {
      id: 'ko-snd-5',
      title: 'ㅅ vs ㅆ',
      tip: 'Plain ㅅ is a soft, slightly breathy "s". Tense ㅆ is a long, sharp, hissing "ss" made with tight muscles, and the vowel after it starts higher.',
      labels: ['plain ㅅ', 'tense ㅆ'],
      sets: [
        [
          { text: '사요', romanization: 'sayo', meaning: 'I buy' },
          { text: '싸요', romanization: 'ssayo', meaning: "it's cheap" },
        ],
        [
          { text: '살', romanization: 'sal', meaning: 'flesh; years old' },
          { text: '쌀', romanization: 'ssal', meaning: 'uncooked rice' },
        ],
        [
          { text: '시', romanization: 'si', meaning: "poem; o'clock" },
          { text: '씨', romanization: 'ssi', meaning: 'seed; Mr./Ms.' },
        ],
        [
          { text: '서요', romanization: 'seoyo', meaning: 'I stand' },
          { text: '써요', romanization: 'sseoyo', meaning: "I write; it's bitter" },
        ],
        [
          { text: '상', romanization: 'sang', meaning: 'table; prize' },
          { text: '쌍', romanization: 'ssang', meaning: 'pair' },
        ],
      ],
    },
    {
      id: 'ko-snd-6',
      title: 'ㅓ vs ㅗ',
      tip: 'ㅓ is an open "uh" sound, like "u" in "cup", with relaxed, unrounded lips. ㅗ is a pure "o" with lips rounded and pushed forward. Round lips mean ㅗ.',
      labels: ['ㅓ (eo)', 'ㅗ (o)'],
      sets: [
        [
          { text: '거기', romanization: 'geogi', meaning: 'there' },
          { text: '고기', romanization: 'gogi', meaning: 'meat' },
        ],
        [
          { text: '벌', romanization: 'beol', meaning: 'bee' },
          { text: '볼', romanization: 'bol', meaning: 'cheek' },
        ],
        [
          { text: '섬', romanization: 'seom', meaning: 'island' },
          { text: '솜', romanization: 'som', meaning: 'cotton' },
        ],
        [
          { text: '범', romanization: 'beom', meaning: 'tiger' },
          { text: '봄', romanization: 'bom', meaning: 'spring (season)' },
        ],
        [
          { text: '정', romanization: 'jeong', meaning: 'affection' },
          { text: '종', romanization: 'jong', meaning: 'bell' },
        ],
      ],
    },
  ],
};
