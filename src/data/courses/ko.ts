import type { Course, DialogueTurn, Sentence, Word } from '../../types';
import { koreanAlphabet } from '../alphabets/ko';

// Korean course: practical, conversational 해요체 (casual-polite) Korean.
// Romanization follows the Revised Romanization of Korean (pronunciation-based).
// Tiles are split on spaces, so particles stay attached to their word (저는, 커피를).

const w = (slug: string, text: string, romanization: string, translation: string, extra: Partial<Word> = {}): Word => ({
  id: `ko-w-${slug}`,
  text,
  romanization,
  translation,
  ...extra,
});

const s = (
  id: string,
  text: string,
  romanization: string,
  translation: string,
  extra: Partial<Sentence> = {},
): Sentence => ({
  id: `ko-s-${id}`,
  text,
  romanization,
  translation,
  ...extra,
});

const coach = (text: string, romanization: string, translation: string): DialogueTurn => ({
  speaker: 'coach',
  text,
  romanization,
  translation,
});

const you = (text: string, romanization: string, translation: string, altTexts?: string[]): DialogueTurn => ({
  speaker: 'you',
  text,
  romanization,
  translation,
  ...(altTexts ? { altTexts } : {}),
});

export const korean: Course = {
  id: 'ko',
  name: 'Korean',
  nativeName: '한국어',
  flag: '🇰🇷',
  speechLang: 'ko-KR',
  script: 'korean',
  specialChars: [],
  alphabet: koreanAlphabet,
  units: [
    // ─── Unit 1 ──────────────────────────────────────────────────────────────
    {
      id: 'ko-u1',
      title: 'First words',
      description: 'Say hello, introduce yourself and start a friendly chat.',
      tip: {
        title: 'Polite 요-speech, 은/는 and 이에요/예요',
        body: [
          'Korean changes the end of a sentence depending on who you talk to. With new friends, shop staff and strangers, use the casual-polite 요-form (해요체): sentences end in -요, like 좋아요 or 반가워요. Close friends drop the 요 (반말), but wait until a Korean friend suggests it.',
          '"I am X" is X + 이에요 after a consonant (학생이에요) and X + 예요 after a vowel (지수예요). The topic particle works the same way: 은 after a consonant, 는 after a vowel (저는, 한국은).',
          'Koreans often leave out "I" and "you" when it is clear: 학생이에요 alone means "I\'m a student." Instead of "you", use the person\'s name + 씨: 샘 씨.',
        ],
        examples: [
          { text: '저는 학생이에요.', romanization: 'jeoneun haksaengieyo.', translation: "I'm a student." },
          { text: '저는 지수예요.', romanization: 'jeoneun jisuyeyo.', translation: "I'm Jisu." },
          { text: '좋아요! / 좋아!', romanization: 'joayo! / joa!', translation: 'Good! (polite / casual with close friends)' },
        ],
      },
      lessons: [
        {
          id: 'ko-u1-l1',
          title: 'Hello!',
          words: [
            w('annyeonghaseyo', '안녕하세요', 'annyeonghaseyo', 'hello', { alt: ['hi', 'good morning', 'good afternoon'], emoji: '👋' }),
            w('gamsahamnida', '감사합니다', 'gamsahamnida', 'thank you', { alt: ['thanks'], emoji: '🙏' }),
            w('ne', '네', 'ne', 'yes', { alt: ['yeah', 'okay'], altTexts: ['예'] }),
            w('aniyo', '아니요', 'aniyo', 'no', { altTexts: ['아뇨'] }),
            w('gwaenchanayo', '괜찮아요', 'gwaenchanayo', "it's okay", { alt: ["I'm fine", "that's okay", 'no problem', 'are you okay?'] }),
            w('joesonghamnida', '죄송합니다', 'joesonghamnida', "I'm sorry", { alt: ['sorry', 'excuse me'] }),
          ],
          sentences: [
            s('u1l1-1', '네, 감사합니다.', 'ne, gamsahamnida.', 'Yes, thank you.', {
              altTranslations: ['Yes, thanks.', 'Yes thank you.'],
              altTexts: ['예, 감사합니다.'],
            }),
            s('u1l1-2', '아니요, 괜찮아요.', 'aniyo, gwaenchanayo.', "No, it's okay.", {
              altTranslations: ["No, I'm fine.", "No, I'm okay.", "No, that's okay.", "No, it's fine.", 'No, it is okay.', 'No thanks, I am fine.'],
              altTexts: ['아뇨, 괜찮아요.'],
            }),
            s('u1l1-3', '죄송합니다! 괜찮아요?', 'joesonghamnida! gwaenchanayo?', 'Sorry! Are you okay?', {
              altTranslations: ["I'm sorry! Are you okay?", 'Sorry! Are you all right?', "I'm sorry! Are you all right?", 'Sorry! Are you alright?'],
            }),
            s('u1l1-4', '네, 괜찮아요. 감사합니다.', 'ne, gwaenchanayo. gamsahamnida.', "Yes, I'm okay. Thank you.", {
              altTranslations: ["Yes, I'm fine. Thank you.", "Yes, I'm okay. Thanks.", "Yes, I'm fine. Thanks.", "Yes, it's okay. Thank you."],
              altTexts: ['예, 괜찮아요. 감사합니다.'],
            }),
            s('u1l1-5', '아니요, 죄송합니다.', 'aniyo, joesonghamnida.', "No, I'm sorry.", {
              altTranslations: ['No, sorry.', 'No, I am sorry.'],
              altTexts: ['아뇨, 죄송합니다.'],
            }),
          ],
        },
        {
          id: 'ko-u1-l2',
          title: 'Nice to meet you',
          words: [
            w('jeo', '저', 'jeo', 'I', { alt: ['me'] }),
            w('ireum', '이름', 'ireum', 'name', { emoji: '📛' }),
            w('haksaeng', '학생', 'haksaeng', 'student', { emoji: '🧑‍🎓' }),
            w('seonsaengnim', '선생님', 'seonsaengnim', 'teacher', { emoji: '🧑‍🏫' }),
            w('mannaseo-bangawoyo', '만나서 반가워요', 'mannaseo bangawoyo', 'nice to meet you', { alt: ['pleased to meet you', 'glad to meet you'], emoji: '🤝' }),
            w('mwo', '뭐', 'mwo', 'what'),
          ],
          sentences: [
            s('u1l2-1', '저는 학생이에요.', 'jeoneun haksaengieyo.', "I'm a student.", {
              altTranslations: ['I am a student.'],
              altTexts: ['학생이에요.'],
            }),
            s('u1l2-2', '안녕하세요, 저는 민수예요.', 'annyeonghaseyo, jeoneun minsuyeyo.', "Hi, I'm Minsu.", {
              altTranslations: ["Hello, I'm Minsu.", 'Hello, I am Minsu.', 'Hi, I am Minsu.'],
              altTexts: ['안녕하세요, 민수예요.'],
            }),
            s('u1l2-3', '이름이 뭐예요?', 'ireumi mwoyeyo?', "What's your name?", {
              altTranslations: ['What is your name?'],
            }),
            s('u1l2-4', '저도 만나서 반가워요.', 'jeodo mannaseo bangawoyo.', 'Nice to meet you too.', {
              altTranslations: ['Nice to meet you, too.', 'Pleased to meet you too.', 'Glad to meet you too.', "I'm glad to meet you too."],
              altTexts: ['저도 반가워요.'],
            }),
            s('u1l2-5', '저는 선생님이에요.', 'jeoneun seonsaengnimieyo.', "I'm a teacher.", {
              altTranslations: ['I am a teacher.'],
              altTexts: ['선생님이에요.'],
            }),
          ],
        },
        {
          id: 'ko-u1-l3',
          title: 'Where are you from?',
          words: [
            w('hanguk', '한국', 'hanguk', 'Korea', { alt: ['South Korea'], emoji: '🇰🇷' }),
            w('miguk', '미국', 'miguk', 'America', { alt: ['the US', 'the USA', 'the United States'], emoji: '🇺🇸' }),
            w('saram', '사람', 'saram', 'person', { alt: ['people'], emoji: '🧑' }),
            w('nara', '나라', 'nara', 'country', { alt: ['nation'], emoji: '🌏' }),
            w('eoneu', '어느', 'eoneu', 'which'),
            w('hangugeo', '한국어', 'hangugeo', 'Korean language', { alt: ['Korean'], emoji: '🗣️' }),
          ],
          sentences: [
            s('u1l3-1', '어느 나라 사람이에요?', 'eoneu nara saramieyo?', 'Where are you from?', {
              altTranslations: ['Which country are you from?', 'What country are you from?'],
            }),
            s('u1l3-2', '저는 미국 사람이에요.', 'jeoneun miguk saramieyo.', "I'm American.", {
              altTranslations: ['I am American.', "I'm from America.", 'I am from America.', "I'm from the US.", "I'm an American."],
              altTexts: ['미국 사람이에요.'],
            }),
            s('u1l3-3', '한국 사람이에요?', 'hanguk saramieyo?', 'Are you Korean?', {
              altTranslations: ['Are you from Korea?', 'Is he Korean?', 'Is she Korean?'],
            }),
            s('u1l3-4', '네, 저는 한국 사람이에요.', 'ne, jeoneun hanguk saramieyo.', "Yes, I'm Korean.", {
              altTranslations: ['Yes, I am Korean.', "Yes, I'm from Korea.", 'Yes, I am from Korea.'],
              altTexts: ['네, 한국 사람이에요.', '예, 저는 한국 사람이에요.', '예, 한국 사람이에요.'],
            }),
            s('u1l3-5', '한국어 선생님이에요.', 'hangugeo seonsaengnimieyo.', "I'm a Korean teacher.", {
              altTranslations: ['I am a Korean teacher.', "I'm a Korean language teacher.", 'I am a Korean language teacher.', "She's a Korean teacher.", "He's a Korean teacher."],
            }),
          ],
        },
        {
          id: 'ko-u1-l4',
          title: 'Small talk',
          words: [
            w('jal-jinaeyo', '잘 지내요?', 'jal jinaeyo?', 'how are you?', { alt: ['how are you doing?', 'are you doing well?'] }),
            w('joayo', '좋아요', 'joayo', 'good', { alt: ['great', 'nice', 'sounds good'], emoji: '👍' }),
            w('jinjjayo', '진짜요?', 'jinjjayo?', 'really?', { alt: ['seriously?', 'for real?'] }),
            w('jalhaeyo', '잘해요', 'jalhaeyo', "you're good at it", { alt: ['do well', 'good at'] }),
            w('ajik', '아직', 'ajik', 'still', { alt: ['yet', 'not yet'] }),
            w('tto-mannayo', '또 만나요', 'tto mannayo', 'see you again', { alt: ['see you', 'see you later'] }),
          ],
          sentences: [
            s('u1l4-1', '네, 잘 지내요.', 'ne, jal jinaeyo.', "Yes, I'm doing well.", {
              altTranslations: ["Yes, I'm doing fine.", "Yes, I'm well.", "Yes, I'm good.", 'Yes, I am doing well.', "Yes, I'm fine."],
              altTexts: ['예, 잘 지내요.'],
            }),
            s('u1l4-2', '한국어 잘해요!', 'hangugeo jalhaeyo!', 'You speak Korean well!', {
              altTranslations: ["You're good at Korean!", 'You are good at Korean!', 'Your Korean is good!', 'Your Korean is great!'],
              altTexts: ['한국어 잘하네요!'],
            }),
            s('u1l4-3', '아니요, 아직 학생이에요.', 'aniyo, ajik haksaengieyo.', "No, I'm still a student.", {
              altTranslations: ['No, I am still a student.', "No, I'm still just a student."],
              altTexts: ['아뇨, 아직 학생이에요.'],
            }),
            s('u1l4-4', '진짜요? 좋아요!', 'jinjjayo? joayo!', 'Really? Great!', {
              altTranslations: ["Really? That's great!", 'Really? Good!', 'Really? Nice!', "Really? That's good!", 'Really? That is great!'],
              altTexts: ['정말요? 좋아요!'],
            }),
            s('u1l4-5', '감사합니다. 또 만나요!', 'gamsahamnida. tto mannayo!', 'Thank you. See you again!', {
              altTranslations: ['Thanks. See you again!', 'Thank you. See you!', 'Thanks. See you!', 'Thank you. See you later!', 'Thanks. See you later!'],
            }),
          ],
        },
      ],
      dialogue: {
        title: 'Meet Jisu',
        scene: 'You meet Jisu, a friendly local, at a café in Seoul.',
        turns: [
          coach('안녕하세요! 저는 지수예요. 이름이 뭐예요?', 'annyeonghaseyo! jeoneun jisuyeyo. ireumi mwoyeyo?', "Hello! I'm Jisu. What's your name?"),
          you('안녕하세요! 저는 샘이에요.', 'annyeonghaseyo! jeoneun saemieyo.', "Hello! I'm Sam.", ['저는 샘이에요.', '샘이에요.', '안녕하세요! 샘이에요.']),
          coach('만나서 반가워요, 샘 씨! 어느 나라 사람이에요?', 'mannaseo bangawoyo, saem ssi! eoneu nara saramieyo?', 'Nice to meet you, Sam! Where are you from?'),
          you('저도 반가워요. 미국 사람이에요.', 'jeodo bangawoyo. miguk saramieyo.', "Nice to meet you too. I'm American.", [
            '저도 만나서 반가워요. 미국 사람이에요.',
            '저도 반가워요. 저는 미국 사람이에요.',
          ]),
          coach('와, 한국어 잘해요!', 'wa, hangugeo jalhaeyo!', 'Wow, you speak Korean well!'),
          you('감사합니다! 아직 학생이에요.', 'gamsahamnida! ajik haksaengieyo.', "Thank you! I'm still a student.", ['고마워요! 아직 학생이에요.', '감사합니다! 저는 아직 학생이에요.']),
          coach('진짜요? 좋아요! 또 만나요, 샘 씨!', 'jinjjayo? joayo! tto mannayo, saem ssi!', 'Really? Great! See you again, Sam!'),
          you('네, 또 만나요!', 'ne, tto mannayo!', 'Yes, see you again!', ['또 만나요!', '예, 또 만나요!']),
        ],
      },
    },

    // ─── Unit 2 ──────────────────────────────────────────────────────────────
    {
      id: 'ko-u2',
      title: 'Food & drink',
      description: 'Order at a café or restaurant and say what you like.',
      tip: {
        title: 'Ordering with 주세요 and the particle 을/를',
        body: [
          '주세요 means "please give me". Put what you want in front of it: 커피 주세요 (coffee, please). It is the most useful phrase in any Korean café or restaurant. To call the staff, just say 여기요! (or 저기요!).',
          'The object particle 을/를 marks what you eat, drink or like: 을 after a consonant (라면을), 를 after a vowel (커피를). In casual conversation it is often dropped: 커피 주세요, 라면 좋아해요.',
          '밥 먹었어요? ("Have you eaten?") is a warm everyday greeting between friends — it shows you care. Answer 네! or, if you haven\'t eaten, 아직이요.',
        ],
        examples: [
          { text: '물 주세요.', romanization: 'mul juseyo.', translation: 'Water, please.' },
          { text: '저는 커피를 좋아해요.', romanization: 'jeoneun keopireul joahaeyo.', translation: 'I like coffee.' },
          { text: '밥 먹었어요?', romanization: 'bap meogeosseoyo?', translation: 'Have you eaten? (a friendly greeting)' },
        ],
      },
      lessons: [
        {
          id: 'ko-u2-l1',
          title: 'At the café',
          words: [
            w('keopi', '커피', 'keopi', 'coffee', { emoji: '☕' }),
            w('mul', '물', 'mul', 'water', { emoji: '💧' }),
            w('cha', '차', 'cha', 'tea', { emoji: '🍵' }),
            w('uyu', '우유', 'uyu', 'milk', { emoji: '🥛' }),
            w('juseyo', '주세요', 'juseyo', 'please give me', { alt: ['please', 'give me'] }),
            w('yeogiyo', '여기요', 'yeogiyo', 'excuse me', { alt: ['over here'], altTexts: ['저기요'] }),
          ],
          sentences: [
            s('u2l1-1', '커피 주세요.', 'keopi juseyo.', 'Coffee, please.', {
              altTranslations: ['A coffee, please.', 'Please give me coffee.', 'Give me coffee, please.', 'Please give me a coffee.'],
              altTexts: ['커피를 주세요.'],
            }),
            s('u2l1-2', '여기요! 물 주세요.', 'yeogiyo! mul juseyo.', 'Excuse me! Water, please.', {
              altTranslations: ['Excuse me! Some water, please.', 'Excuse me! Please give me water.', 'Over here! Water, please.', 'Excuse me! Please give me some water.'],
              altTexts: ['저기요! 물 주세요.'],
            }),
            s('u2l1-3', '우유도 주세요.', 'uyudo juseyo.', 'Milk too, please.', {
              altTranslations: ['Some milk too, please.', 'Milk as well, please.', 'Please give me milk too.', 'Please give me some milk too.'],
            }),
            s('u2l1-4', '아니요, 차 주세요.', 'aniyo, cha juseyo.', 'No, tea, please.', {
              altTranslations: ['No, tea please.', 'No, please give me tea.', 'No, give me tea, please.', "No, I'd like tea."],
              altTexts: ['아뇨, 차 주세요.', '아니요, 차를 주세요.'],
            }),
            s('u2l1-5', '차 좋아요!', 'cha joayo!', 'Tea sounds good!', {
              altTranslations: ['Tea is good!', 'Tea is great!', 'Tea would be good!'],
            }),
          ],
        },
        {
          id: 'ko-u2-l2',
          title: 'At the restaurant',
          words: [
            w('gimchi', '김치', 'gimchi', 'kimchi', { emoji: '🥬' }),
            w('bibimbap', '비빔밥', 'bibimbap', 'bibimbap', { alt: ['mixed rice'], emoji: '🍲' }),
            w('bulgogi', '불고기', 'bulgogi', 'bulgogi', { alt: ['marinated beef'], emoji: '🥩' }),
            w('menyu', '메뉴', 'menyu', 'menu', { altTexts: ['메뉴판'], emoji: '📋' }),
            w('igeo', '이거', 'igeo', 'this', { alt: ['this one'], emoji: '👉' }),
            w('isseoyo', '있어요', 'isseoyo', 'there is', { alt: ['have', 'to have', 'there are'] }),
          ],
          sentences: [
            s('u2l2-1', '메뉴 주세요.', 'menyu juseyo.', 'The menu, please.', {
              altTranslations: ['Menu, please.', 'A menu, please.', 'Please give me the menu.', 'Can I have the menu?', 'Menu please.'],
              altTexts: ['메뉴판 주세요.'],
            }),
            s('u2l2-2', '이거 주세요.', 'igeo juseyo.', 'This one, please.', {
              altTranslations: ['This, please.', "I'll have this.", "I'll have this one.", 'Please give me this.', 'Please give me this one.'],
            }),
            s('u2l2-3', '불고기 있어요?', 'bulgogi isseoyo?', 'Do you have bulgogi?', {
              altTranslations: ['Is there bulgogi?', 'Do you have any bulgogi?', 'Have you got bulgogi?'],
            }),
            s('u2l2-4', '네, 비빔밥 있어요.', 'ne, bibimbap isseoyo.', 'Yes, we have bibimbap.', {
              altTranslations: ['Yes, there is bibimbap.', "Yes, we've got bibimbap.", "Yes, there's bibimbap."],
              altTexts: ['예, 비빔밥 있어요.'],
            }),
            s('u2l2-5', '여기요, 김치 주세요.', 'yeogiyo, gimchi juseyo.', 'Excuse me, kimchi, please.', {
              altTranslations: ['Excuse me, kimchi please.', 'Excuse me, some kimchi, please.', 'Excuse me, please give me kimchi.', 'Over here, kimchi, please.'],
              altTexts: ['저기요, 김치 주세요.'],
            }),
          ],
        },
        {
          id: 'ko-u2-l3',
          title: 'Delicious!',
          words: [
            w('masisseoyo', '맛있어요', 'masisseoyo', "it's delicious", { alt: ['delicious', 'tasty', "it's tasty", "it's good"], emoji: '😋' }),
            w('meogeoyo', '먹어요', 'meogeoyo', 'eat', { alt: ['eats', 'I eat', 'to eat'], emoji: '🍽️' }),
            w('masyeoyo', '마셔요', 'masyeoyo', 'drink', { alt: ['drinks', 'I drink', 'to drink'], emoji: '🥤' }),
            w('bap', '밥', 'bap', 'rice', { alt: ['meal', 'food'], emoji: '🍚' }),
            w('baegopayo', '배고파요', 'baegopayo', "I'm hungry", { alt: ['hungry'] }),
            w('gachi', '같이', 'gachi', 'together', { alt: ['with'] }),
          ],
          sentences: [
            s('u2l3-1', '김치 맛있어요!', 'gimchi masisseoyo!', 'The kimchi is delicious!', {
              altTranslations: ['Kimchi is delicious!', 'Kimchi is tasty!', 'The kimchi is tasty!', 'The kimchi is good!', 'Kimchi is good!'],
              altTexts: ['김치가 맛있어요!'],
            }),
            s('u2l3-2', '밥 먹었어요?', 'bap meogeosseoyo?', 'Have you eaten?', {
              altTranslations: ['Did you eat?', 'Have you eaten yet?', 'Did you have a meal?', 'Have you had a meal?'],
            }),
            s('u2l3-3', '배고파요? 같이 먹어요!', 'baegopayo? gachi meogeoyo!', "Are you hungry? Let's eat together!", {
              altTranslations: ["Hungry? Let's eat together!", 'Are you hungry? Let us eat together!'],
            }),
            s('u2l3-4', '저는 커피를 마셔요.', 'jeoneun keopireul masyeoyo.', 'I drink coffee.', {
              altTranslations: ["I'm drinking coffee.", 'I am drinking coffee.'],
              altTexts: ['커피를 마셔요.', '저는 커피 마셔요.', '커피 마셔요.'],
            }),
            s('u2l3-5', '비빔밥 진짜 맛있어요!', 'bibimbap jinjja masisseoyo!', 'The bibimbap is really delicious!', {
              altTranslations: ['Bibimbap is really delicious!', 'The bibimbap is really tasty!', 'Bibimbap is really tasty!', 'The bibimbap is really good!', 'Bibimbap is really good!'],
              altTexts: ['비빔밥 정말 맛있어요!', '비빔밥이 진짜 맛있어요!'],
            }),
          ],
        },
        {
          id: 'ko-u2-l4',
          title: 'Likes & dislikes',
          words: [
            w('joahaeyo', '좋아해요', 'joahaeyo', 'like', { alt: ['likes', 'I like', 'love'], emoji: '❤️' }),
            w('sireohaeyo', '싫어해요', 'sireohaeyo', 'dislike', { alt: ["don't like", 'hate'], emoji: '🙅' }),
            w('maewoyo', '매워요', 'maewoyo', "it's spicy", { alt: ['spicy', 'hot'], emoji: '🌶️' }),
            w('ramyeon', '라면', 'ramyeon', 'ramen', { alt: ['ramyeon', 'instant noodles'], emoji: '🍜' }),
            w('tteokbokki', '떡볶이', 'tteokbokki', 'tteokbokki', { alt: ['spicy rice cakes'], emoji: '🍢' }),
            w('jogeum', '조금', 'jogeum', 'a little', { alt: ['a bit', 'a little bit'], altTexts: ['좀'] }),
          ],
          sentences: [
            s('u2l4-1', '저는 라면을 좋아해요.', 'jeoneun ramyeoneul joahaeyo.', 'I like ramen.', {
              altTranslations: ['I like ramyeon.', 'I like instant noodles.', 'I love ramen.'],
              altTexts: ['라면을 좋아해요.', '저는 라면 좋아해요.', '라면 좋아해요.'],
            }),
            s('u2l4-2', '뭐 좋아해요?', 'mwo joahaeyo?', 'What do you like?', {
              altTranslations: ['What do you like to eat?'],
              altTexts: ['뭘 좋아해요?', '뭐를 좋아해요?'],
            }),
            s('u2l4-3', '떡볶이 매워요?', 'tteokbokki maewoyo?', 'Is tteokbokki spicy?', {
              altTranslations: ['Is the tteokbokki spicy?', 'Is tteokbokki hot?', 'Is the tteokbokki hot?'],
              altTexts: ['떡볶이가 매워요?'],
            }),
            s('u2l4-4', '네, 조금 매워요.', 'ne, jogeum maewoyo.', "Yes, it's a little spicy.", {
              altTranslations: ['Yes, it is a little spicy.', "Yes, it's a bit spicy.", 'Yes, it is a bit spicy.', 'Yes, a little spicy.', 'Yes, a bit spicy.'],
              altTexts: ['예, 조금 매워요.', '네, 좀 매워요.'],
            }),
            s('u2l4-5', '저는 우유를 싫어해요.', 'jeoneun uyureul sireohaeyo.', "I don't like milk.", {
              altTranslations: ['I do not like milk.', 'I dislike milk.', 'I hate milk.'],
              altTexts: ['우유를 싫어해요.', '저는 우유 싫어해요.', '우유 싫어해요.'],
            }),
          ],
        },
      ],
      dialogue: {
        title: 'Lunch with Jisu',
        scene: 'Jisu takes you to her favourite little Korean restaurant.',
        turns: [
          coach('배고파요? 같이 먹어요!', 'baegopayo? gachi meogeoyo!', "Are you hungry? Let's eat together!"),
          you('네, 좋아요!', 'ne, joayo!', 'Yes, sounds good!', ['좋아요!', '예, 좋아요!']),
          coach('뭐 좋아해요? 여기 비빔밥 진짜 맛있어요.', 'mwo joahaeyo? yeogi bibimbap jinjja masisseoyo.', 'What do you like? The bibimbap here is really good.'),
          you('저는 불고기를 좋아해요.', 'jeoneun bulgogireul joahaeyo.', 'I like bulgogi.', ['불고기를 좋아해요.', '저는 불고기 좋아해요.', '불고기 좋아해요.']),
          coach('여기요! 불고기하고 비빔밥 주세요.', 'yeogiyo! bulgogihago bibimbap juseyo.', 'Excuse me! Bulgogi and bibimbap, please.'),
          you('물도 주세요!', 'muldo juseyo!', 'Water too, please!', ['물 주세요!', '물도 주세요.', '여기요, 물도 주세요!']),
          coach('어때요? 맛있어요?', 'eottaeyo? masisseoyo?', 'How is it? Is it good?'),
          you('네, 진짜 맛있어요!', 'ne, jinjja masisseoyo!', "Yes, it's really delicious!", ['진짜 맛있어요!', '예, 진짜 맛있어요!', '네, 정말 맛있어요!']),
        ],
      },
    },

    // ─── Unit 3 ──────────────────────────────────────────────────────────────
    {
      id: 'ko-u3',
      title: 'People & family',
      description: 'Talk about your family, describe people and count to ten.',
      tip: {
        title: 'Two sets of numbers',
        body: [
          'Korean has two number systems. Native Korean numbers (하나, 둘, 셋 …) are for counting things and people, and for age: 여덟 살 (8 years old). Sino-Korean numbers (일, 이, 삼 …) are for money, dates, minutes and phone numbers.',
          'Before a counter word, the first four native numbers get shorter: 하나 → 한, 둘 → 두, 셋 → 세, 넷 → 네. So "one person" is 한 명 and "four people" is 네 명.',
          'For family, Koreans say 우리 ("our") instead of "my": 우리 엄마, 우리 가족. Older siblings have special words that depend on your gender: 언니/누나 (older sister), 오빠/형 (older brother).',
        ],
        examples: [
          { text: '한 명, 두 명, 세 명', romanization: 'han myeong, du myeong, se myeong', translation: 'one person, two people, three people' },
          { text: '동생은 여덟 살이에요.', romanization: 'dongsaengeun yeodeol sarieyo.', translation: 'My younger sibling is eight.' },
          { text: '우리 엄마예요.', romanization: 'uri eommayeyo.', translation: 'This is my mom.' },
        ],
      },
      lessons: [
        {
          id: 'ko-u3-l1',
          title: 'My family',
          words: [
            w('gajok', '가족', 'gajok', 'family', { emoji: '👨‍👩‍👧' }),
            w('eomma', '엄마', 'eomma', 'mom', { alt: ['mum', 'mother', 'mommy'], emoji: '👩' }),
            w('appa', '아빠', 'appa', 'dad', { alt: ['father', 'daddy'], emoji: '👨' }),
            w('dongsaeng', '동생', 'dongsaeng', 'younger sibling', { alt: ['younger brother', 'younger sister', 'little brother', 'little sister'], emoji: '🧒' }),
            w('chingu', '친구', 'chingu', 'friend', { emoji: '🧑‍🤝‍🧑' }),
            w('uri', '우리', 'uri', 'our', { alt: ['we', 'us', 'my'] }),
          ],
          sentences: [
            s('u3l1-1', '우리 엄마예요.', 'uri eommayeyo.', 'This is my mom.', {
              altTranslations: ['This is my mother.', 'This is my mum.', "She's my mom.", 'She is my mom.', "She's my mother.", "It's my mom."],
            }),
            s('u3l1-2', '우리 가족이에요.', 'uri gajogieyo.', 'This is my family.', {
              altTranslations: ['This is our family.', "It's my family.", "They're my family.", 'They are my family.'],
            }),
            s('u3l1-3', '동생 있어요?', 'dongsaeng isseoyo?', 'Do you have a younger sibling?', {
              altTranslations: [
                'Do you have a younger brother?',
                'Do you have a younger sister?',
                'Do you have a little brother?',
                'Do you have a little sister?',
                'Do you have younger siblings?',
              ],
              altTexts: ['동생이 있어요?'],
            }),
            s('u3l1-4', '아빠는 선생님이에요.', 'appaneun seonsaengnimieyo.', 'My dad is a teacher.', {
              altTranslations: ['My father is a teacher.', "My dad's a teacher.", 'Dad is a teacher.'],
              altTexts: ['우리 아빠는 선생님이에요.'],
            }),
            s('u3l1-5', '친구도 학생이에요.', 'chingudo haksaengieyo.', 'My friend is a student too.', {
              altTranslations: ['My friend is also a student.', 'My friend is a student, too.', "My friend's a student too.", 'The friend is also a student.'],
            }),
          ],
        },
        {
          id: 'ko-u3-l2',
          title: 'Describing people',
          words: [
            w('ki', '키', 'ki', 'height', { emoji: '📏' }),
            w('keoyo', '커요', 'keoyo', 'big', { alt: ['tall', "it's big"] }),
            w('jagayo', '작아요', 'jagayo', 'small', { alt: ['short', 'little', "it's small"] }),
            w('chinjeolhaeyo', '친절해요', 'chinjeolhaeyo', 'kind', { alt: ['nice', 'friendly'] }),
            w('jaemiisseoyo', '재미있어요', 'jaemiisseoyo', 'fun', { alt: ['funny', 'interesting'], altTexts: ['재밌어요'], emoji: '😄' }),
            w('meosisseoyo', '멋있어요', 'meosisseoyo', 'cool', { alt: ['stylish', 'handsome', 'awesome'], emoji: '😎' }),
          ],
          sentences: [
            s('u3l2-1', '우리 아빠는 키가 커요.', 'uri appaneun kiga keoyo.', 'My dad is tall.', {
              altTranslations: ['My father is tall.', 'Dad is tall.'],
              altTexts: ['아빠는 키가 커요.', '우리 아빠 키가 커요.'],
            }),
            s('u3l2-2', '동생은 키가 작아요.', 'dongsaengeun kiga jagayo.', 'My younger sibling is short.', {
              altTranslations: [
                'My little brother is short.',
                'My little sister is short.',
                'My younger brother is short.',
                'My younger sister is short.',
              ],
              altTexts: ['동생은 키가 작아요'],
            }),
            s('u3l2-3', '지수 씨는 진짜 친절해요.', 'jisu ssineun jinjja chinjeolhaeyo.', 'Jisu is really kind.', {
              altTranslations: ['Jisu is really nice.', 'Jisu is so kind.', 'Jisu is very kind.', 'Jisu is really friendly.'],
              altTexts: ['지수 씨는 정말 친절해요.'],
            }),
            s('u3l2-4', '우리 엄마는 재미있어요.', 'uri eommaneun jaemiisseoyo.', 'My mom is fun.', {
              altTranslations: ['My mom is funny.', 'My mother is fun.', 'My mother is funny.', 'My mum is fun.', 'My mum is funny.'],
              altTexts: ['우리 엄마는 재밌어요.', '엄마는 재미있어요.'],
            }),
            s('u3l2-5', '와, 멋있어요!', 'wa, meosisseoyo!', "Wow, that's cool!", {
              altTranslations: ['Wow, cool!', 'Wow, so cool!', 'Wow, that is cool!', 'Wow, you look cool!'],
              altTexts: ['우와, 멋있어요!'],
            }),
          ],
        },
        {
          id: 'ko-u3-l3',
          title: 'Numbers 1–5',
          words: [
            w('hana', '하나', 'hana', 'one', { alt: ['1'], altTexts: ['1'], emoji: '1️⃣' }),
            w('dul', '둘', 'dul', 'two', { alt: ['2'], altTexts: ['2'], emoji: '2️⃣' }),
            w('set', '셋', 'set', 'three', { alt: ['3'], altTexts: ['3'], emoji: '3️⃣' }),
            w('net', '넷', 'net', 'four', { alt: ['4'], altTexts: ['4'], emoji: '4️⃣' }),
            w('daseot', '다섯', 'daseot', 'five', { alt: ['5'], altTexts: ['5'], emoji: '5️⃣' }),
            w('myeong', '명', 'myeong', 'people (counter)', { alt: ['person', 'people'], emoji: '👥' }),
          ],
          sentences: [
            s('u3l3-1', '하나, 둘, 셋!', 'hana, dul, set!', 'One, two, three!', {
              altTranslations: ['1, 2, 3!', 'One two three!'],
              altTexts: ['1, 2, 3!', '하나 둘 셋'],
            }),
            s('u3l3-2', '우리 가족은 네 명이에요.', 'uri gajogeun ne myeongieyo.', 'There are four people in my family.', {
              altTranslations: ['My family has four people.', 'We are a family of four.', 'There are 4 people in my family.', 'My family has 4 people.'],
              altTexts: ['우리 가족은 4명이에요.', '우리 가족은 4 명이에요.'],
            }),
            s('u3l3-3', '동생이 두 명 있어요.', 'dongsaengi du myeong isseoyo.', 'I have two younger siblings.', {
              altTranslations: ['I have 2 younger siblings.', 'I have two little siblings.', 'There are two younger siblings.'],
              altTexts: ['동생이 2명 있어요.', '동생이 2 명 있어요.', '동생 두 명 있어요.'],
            }),
            s('u3l3-4', '친구가 다섯 명 있어요.', 'chinguga daseot myeong isseoyo.', 'I have five friends.', {
              altTranslations: ['I have 5 friends.', 'There are five friends.', 'There are 5 friends.'],
              altTexts: ['친구가 5명 있어요.', '친구가 5 명 있어요.', '친구 다섯 명 있어요.'],
            }),
            s('u3l3-5', '이거 하나 주세요.', 'igeo hana juseyo.', 'One of these, please.', {
              altTranslations: ['One of this, please.', 'One of these please.', 'Please give me one of these.', 'Give me one of these, please.'],
              altTexts: ['이거 1 주세요.', '이거 한 개 주세요.', '이거 1개 주세요.'],
            }),
          ],
        },
        {
          id: 'ko-u3-l4',
          title: 'Numbers 6–10 & age',
          words: [
            w('yeoseot', '여섯', 'yeoseot', 'six', { alt: ['6'], altTexts: ['6'], emoji: '6️⃣' }),
            w('ilgop', '일곱', 'ilgop', 'seven', { alt: ['7'], altTexts: ['7'], emoji: '7️⃣' }),
            w('yeodeol', '여덟', 'yeodeol', 'eight', { alt: ['8'], altTexts: ['8'], emoji: '8️⃣' }),
            w('ahop', '아홉', 'ahop', 'nine', { alt: ['9'], altTexts: ['9'], emoji: '9️⃣' }),
            w('yeol', '열', 'yeol', 'ten', { alt: ['10'], altTexts: ['10'], emoji: '🔟' }),
            w('sal', '살', 'sal', 'years old', { alt: ['years', 'age'], emoji: '🎂' }),
          ],
          sentences: [
            s('u3l4-1', '몇 살이에요?', 'myeot sarieyo?', 'How old are you?', {
              altTranslations: ['How old is he?', 'How old is she?', 'What is your age?'],
            }),
            s('u3l4-2', '동생은 여덟 살이에요.', 'dongsaengeun yeodeol sarieyo.', 'My younger sibling is eight years old.', {
              altTranslations: [
                'My younger sibling is eight.',
                'My little brother is eight.',
                'My little sister is eight.',
                'My little brother is eight years old.',
                'My little sister is eight years old.',
                'My younger sibling is 8 years old.',
                'My younger sibling is 8.',
              ],
              altTexts: ['동생은 8살이에요.', '동생은 8 살이에요.'],
            }),
            s('u3l4-3', '여섯, 일곱, 여덟, 아홉, 열!', 'yeoseot, ilgop, yeodeol, ahop, yeol!', 'Six, seven, eight, nine, ten!', {
              altTranslations: ['6, 7, 8, 9, 10!', 'Six seven eight nine ten!'],
              altTexts: ['6, 7, 8, 9, 10!', '여섯 일곱 여덟 아홉 열'],
            }),
            s('u3l4-4', '학생이 열 명 있어요.', 'haksaengi yeol myeong isseoyo.', 'There are ten students.', {
              altTranslations: ['There are 10 students.', 'I have ten students.', 'I have 10 students.', 'We have ten students.'],
              altTexts: ['학생이 10명 있어요.', '학생이 10 명 있어요.'],
            }),
          ],
        },
      ],
      dialogue: {
        title: "Jisu's family photo",
        scene: 'Jisu shows you a photo of her family on her phone.',
        turns: [
          coach('이거 우리 가족 사진이에요!', 'igeo uri gajok sajinieyo!', 'This is a photo of my family!'),
          you('와, 가족이 몇 명이에요?', 'wa, gajogi myeot myeongieyo?', 'Wow, how many are in your family?', ['가족이 몇 명이에요?', '우와, 가족이 몇 명이에요?']),
          coach('다섯 명이에요. 엄마, 아빠, 그리고 동생 두 명!', 'daseot myeongieyo. eomma, appa, geurigo dongsaeng du myeong!', 'Five. Mom, dad and my two younger siblings!'),
          you('동생은 몇 살이에요?', 'dongsaengeun myeot sarieyo?', 'How old are your younger siblings?', ['동생들은 몇 살이에요?']),
          coach('열 살하고 여덟 살이에요. 진짜 재미있어요!', 'yeol salhago yeodeol sarieyo. jinjja jaemiisseoyo!', "They're ten and eight. They're really fun!"),
          you('아빠는 키가 커요!', 'appaneun kiga keoyo!', 'Your dad is tall!', ['아빠 키가 커요!', '아버지는 키가 커요!']),
          coach('네, 맞아요! 동생 있어요?', 'ne, majayo! dongsaeng isseoyo?', "Yes, that's right! Do you have a younger sibling?"),
          you('네, 동생이 한 명 있어요.', 'ne, dongsaengi han myeong isseoyo.', 'Yes, I have one younger sibling.', [
            '네, 동생이 1명 있어요.',
            '동생이 한 명 있어요.',
            '예, 동생이 한 명 있어요.',
            '네, 한 명 있어요.',
          ]),
        ],
      },
    },

    // ─── Unit 4 ──────────────────────────────────────────────────────────────
    {
      id: 'ko-u4',
      title: 'Getting around',
      description: 'Ask where things are, take the subway and make plans.',
      tip: {
        title: 'Where? 어디예요? and the particle 에',
        body: [
          'To ask where something is, put it before 어디예요?: 화장실이 어디예요? (Where is the bathroom?). Answers are short: 여기예요 (it\'s here), 저기예요 (it\'s over there).',
          'The particle 에 marks where you are going: 학교에 가요 (I\'m going to school), 집에 가요 (I\'m going home). With time words it means "at/on": 주말에 (on the weekend), 세 시에 (at three o\'clock). 오늘 and 내일 don\'t need 에.',
          'One 요-sentence can be a statement, a question or an invitation — only your tone changes: 가요. (I\'m going.) 가요? (Are you going?) 같이 가요! (Let\'s go together!) Friends often greet each other with 어디 가요? — it simply means "Hi, where are you off to?"',
        ],
        examples: [
          { text: '역이 어디예요?', romanization: 'yeogi eodiyeyo?', translation: 'Where is the station?' },
          { text: '지금 집에 가요.', romanization: 'jigeum jibe gayo.', translation: "I'm going home now." },
          { text: '세 시에 만나요!', romanization: 'se sie mannayo!', translation: "Let's meet at three!" },
        ],
      },
      lessons: [
        {
          id: 'ko-u4-l1',
          title: 'Where is it?',
          words: [
            w('eodi', '어디', 'eodi', 'where', { emoji: '📍' }),
            w('hwajangsil', '화장실', 'hwajangsil', 'bathroom', { alt: ['restroom', 'toilet'], emoji: '🚻' }),
            w('yeok', '역', 'yeok', 'station', { alt: ['train station', 'subway station'], emoji: '🚉' }),
            w('yeogi', '여기', 'yeogi', 'here'),
            w('jeogi', '저기', 'jeogi', 'over there', { alt: ['there'] }),
            w('pyeonuijeom', '편의점', 'pyeonuijeom', 'convenience store', { emoji: '🏪' }),
          ],
          sentences: [
            s('u4l1-1', '화장실이 어디예요?', 'hwajangsiri eodiyeyo?', 'Where is the bathroom?', {
              altTranslations: ["Where's the bathroom?", 'Where is the restroom?', "Where's the restroom?", 'Where is the toilet?', "Where's the toilet?"],
              altTexts: ['화장실 어디예요?', '화장실은 어디예요?'],
            }),
            s('u4l1-2', '화장실은 저기예요.', 'hwajangsireun jeogiyeyo.', 'The bathroom is over there.', {
              altTranslations: ["The bathroom's over there.", 'The restroom is over there.', 'The toilet is over there.'],
              altTexts: ['화장실 저기예요.', '화장실은 저기 있어요.'],
            }),
            s('u4l1-3', '여기가 역이에요?', 'yeogiga yeogieyo?', 'Is this the station?', {
              altTranslations: ['Is this the train station?', 'Is this the subway station?', 'Is here the station?'],
            }),
            s('u4l1-4', '여기 편의점이 있어요.', 'yeogi pyeonuijeomi isseoyo.', "There's a convenience store here.", {
              altTranslations: ['There is a convenience store here.', 'Here is a convenience store.', "Here's a convenience store."],
              altTexts: ['여기 편의점 있어요.'],
            }),
            s('u4l1-5', '지수 씨, 어디예요?', 'jisu ssi, eodiyeyo?', 'Jisu, where are you?', {
              altTranslations: ['Where are you, Jisu?'],
              altTexts: ['지수 씨 어디예요?', '지수 씨, 어디에 있어요?'],
            }),
          ],
        },
        {
          id: 'ko-u4-l2',
          title: 'Going places',
          words: [
            w('gayo', '가요', 'gayo', 'go', { alt: ['goes', 'I go', 'going'], emoji: '🚶' }),
            w('wayo', '와요', 'wayo', 'come', { alt: ['comes', 'I come', 'coming'] }),
            w('hakgyo', '학교', 'hakgyo', 'school', { emoji: '🏫' }),
            w('jip', '집', 'jip', 'home', { alt: ['house'], emoji: '🏠' }),
            w('hoesa', '회사', 'hoesa', 'office', { alt: ['company', 'work'], emoji: '🏢' }),
            w('jigeum', '지금', 'jigeum', 'now', { alt: ['right now'] }),
          ],
          sentences: [
            s('u4l2-1', '어디 가요?', 'eodi gayo?', 'Where are you going?', {
              altTranslations: ['Where are you off to?', 'Where do you go?'],
              altTexts: ['어디에 가요?'],
            }),
            s('u4l2-2', '지금 집에 가요.', 'jigeum jibe gayo.', "I'm going home now.", {
              altTranslations: ['I am going home now.', "Now I'm going home.", 'I go home now.'],
              altTexts: ['저는 지금 집에 가요.'],
            }),
            s('u4l2-3', '학교에 가요?', 'hakgyoe gayo?', 'Are you going to school?', {
              altTranslations: ['Do you go to school?', 'Going to school?'],
            }),
            s('u4l2-4', '아니요, 회사에 가요.', 'aniyo, hoesae gayo.', "No, I'm going to work.", {
              altTranslations: ["No, I'm going to the office.", 'No, I am going to work.', 'No, I am going to the office.', 'No, I go to work.'],
              altTexts: ['아뇨, 회사에 가요.', '아니요, 회사 가요.'],
            }),
            s('u4l2-5', '친구가 집에 와요.', 'chinguga jibe wayo.', 'My friend is coming to my house.', {
              altTranslations: ['A friend is coming to my house.', 'My friend is coming over.', 'A friend is coming over.', 'My friend comes to my house.'],
              altTexts: ['친구가 우리 집에 와요.'],
            }),
          ],
        },
        {
          id: 'ko-u4-l3',
          title: 'Transport',
          words: [
            w('jihacheol', '지하철', 'jihacheol', 'subway', { alt: ['metro', 'underground'], emoji: '🚇' }),
            w('beoseu', '버스', 'beoseu', 'bus', { emoji: '🚌' }),
            w('taeksi', '택시', 'taeksi', 'taxi', { alt: ['cab'], emoji: '🚕' }),
            w('tayo', '타요', 'tayo', 'take (a ride)', { alt: ['ride', 'get on', 'take'] }),
            w('meoreoyo', '멀어요', 'meoreoyo', "it's far", { alt: ['far', 'far away'] }),
            w('gakkawoyo', '가까워요', 'gakkawoyo', "it's close", { alt: ['close', 'near', "it's near", 'nearby'] }),
          ],
          sentences: [
            s('u4l3-1', '지하철을 타요.', 'jihacheoreul tayo.', 'I take the subway.', {
              altTranslations: ['I ride the subway.', "I'm taking the subway.", 'I am taking the subway.', 'I take the metro.'],
              altTexts: ['지하철 타요.', '저는 지하철을 타요.'],
            }),
            s('u4l3-2', '버스 타요?', 'beoseu tayo?', 'Are you taking the bus?', {
              altTranslations: ['Do you take the bus?', 'Shall we take the bus?', 'Do you ride the bus?'],
              altTexts: ['버스를 타요?'],
            }),
            s('u4l3-3', '역이 멀어요?', 'yeogi meoreoyo?', 'Is the station far?', {
              altTranslations: ['Is the station far away?', 'Is the station far from here?'],
              altTexts: ['역 멀어요?'],
            }),
            s('u4l3-4', '아니요, 가까워요.', 'aniyo, gakkawoyo.', "No, it's close.", {
              altTranslations: ["No, it's near.", 'No, it is close.', 'No, it is near.', "No, it's nearby.", "No, it's close by."],
              altTexts: ['아뇨, 가까워요.'],
            }),
            s('u4l3-5', '택시 타요! 멀어요.', 'taeksi tayo! meoreoyo.', "Let's take a taxi! It's far.", {
              altTranslations: ["Let's take a cab! It's far.", "Let us take a taxi! It's far.", "Let's take a taxi! It is far."],
              altTexts: ['택시를 타요! 멀어요.'],
            }),
          ],
        },
        {
          id: 'ko-u4-l4',
          title: 'Making plans',
          words: [
            w('oneul', '오늘', 'oneul', 'today', { emoji: '📅' }),
            w('naeil', '내일', 'naeil', 'tomorrow'),
            w('jumal', '주말', 'jumal', 'weekend', { emoji: '🎉' }),
            w('sigan', '시간', 'sigan', 'time', { alt: ['hour', 'hours'], emoji: '⏳' }),
            w('myeot-si', '몇 시', 'myeot si', 'what time', { emoji: '🕒' }),
            w('ppalli', '빨리', 'ppalli', 'quickly', { alt: ['fast', 'hurry'] }),
          ],
          sentences: [
            s('u4l4-1', '지금 몇 시예요?', 'jigeum myeot siyeyo?', 'What time is it now?', {
              altTranslations: ['What time is it?', "What's the time now?", 'What is the time now?'],
              altTexts: ['몇 시예요?'],
            }),
            s('u4l4-2', '내일 만나요!', 'naeil mannayo!', 'See you tomorrow!', {
              altTranslations: ["Let's meet tomorrow!", 'Let us meet tomorrow!'],
            }),
            s('u4l4-3', '오늘 시간 있어요?', 'oneul sigan isseoyo?', 'Do you have time today?', {
              altTranslations: ['Are you free today?', 'Have you got time today?', 'Do you have any time today?'],
              altTexts: ['오늘 시간이 있어요?'],
            }),
            s('u4l4-4', '주말에 같이 가요!', 'jumare gachi gayo!', "Let's go together on the weekend!", {
              altTranslations: ["Let's go together this weekend!", "Let's go together at the weekend!", 'Let us go together on the weekend!', "Let's go on the weekend together!"],
            }),
            s('u4l4-5', '빨리 와요!', 'ppalli wayo!', 'Come quickly!', {
              altTranslations: ['Come quick!', 'Come fast!', 'Hurry and come!', 'Come here quickly!', 'Hurry up and come!'],
              altTexts: ['빨리 오세요!'],
            }),
          ],
        },
      ],
      dialogue: {
        title: 'Plans with Jisu',
        scene: 'Jisu calls you to make plans for the afternoon.',
        turns: [
          coach('여보세요? 오늘 시간 있어요?', 'yeoboseyo? oneul sigan isseoyo?', 'Hello? Do you have time today?'),
          you('네, 시간 있어요!', 'ne, sigan isseoyo!', 'Yes, I have time!', ['시간 있어요!', '예, 시간 있어요!', '네, 있어요!']),
          coach('좋아요! 같이 명동에 가요.', 'joayo! gachi myeongdonge gayo.', "Great! Let's go to Myeongdong together."),
          you('좋아요! 지하철 타요?', 'joayo! jihacheol tayo?', 'Great! Shall we take the subway?', ['지하철 타요?', '좋아요! 지하철을 타요?']),
          coach('네, 역이 가까워요. 세 시에 만나요!', 'ne, yeogi gakkawoyo. se sie mannayo!', "Yes, the station is close. Let's meet at three!"),
          you('네, 역이 어디예요?', 'ne, yeogi eodiyeyo?', 'Okay, where is the station?', ['역이 어디예요?', '예, 역이 어디예요?', '역 어디예요?']),
          coach('편의점 앞이에요. 빨리 와요!', 'pyeonuijeom apieyo. ppalli wayo!', "It's in front of the convenience store. Come quickly!"),
          you('네, 지금 가요!', 'ne, jigeum gayo!', "Okay, I'm on my way now!", ['지금 가요!', '예, 지금 가요!']),
        ],
      },
    },
  ],
};
