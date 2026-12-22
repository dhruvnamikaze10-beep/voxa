# Voxa — product spec & build contract

Voxa is a browser language-learning app inspired by Duolingo, Babbel and Busuu, with a strong focus on
**speaking out loud**. Learners follow a path of bite-sized lessons, earn XP, keep streaks, spend
hearts on mistakes and practise weak words with spaced repetition. A **voice coach** reads everything aloud
(text-to-speech) and listens to the learner (speech recognition). Speaking exercises make the learner
**repeat a word or phrase until it is recognised**.

Stack: Vite 8 + React 19 + TypeScript 7 (strict, `verbatimModuleSyntax`, `erasableSyntaxOnly`: use
`import type`, **no enums, no parameter properties, no namespaces**), react-router-dom v7, plain CSS.
No backend: everything persists in `localStorage`. Voice uses the Web Speech API (Chrome/Edge/Safari).

## Courses

Spanish (es), French (fr), German (de), Italian (it), Japanese (ja). Each course has **4 units × 4 lessons**.
Per unit the learning path is: `lesson 1 → lesson 2 → lesson 3 → lesson 4 → Talk (voice conversation) → Unit review`.
Nodes unlock sequentially (`src/lib/course.ts`).

Unit themes (same for every language, adapted culturally):
1. **First words**: greetings, introductions, yes/no/please/thank you, basic pronouns
2. **Food & drink**: café/restaurant, ordering, likes/dislikes
3. **People & family**: family members, describing people, numbers 1–10
4. **Getting around**: city places, directions, transport, time words

## Core modules (already written — READ them, do NOT rewrite them)

| File | What it gives you |
|---|---|
| `src/types.ts` | All domain types: `Course`, `Unit`, `Lesson`, `Word`, `Sentence`, `Dialogue`, `Exercise` union, `ExerciseComponentProps`, `ExerciseResult`, `Session`, `SELF_GRADED_KINDS` |
| `src/lib/text.ts` | `normalize`, `acceptAnswer`, `tokenize`, `shuffle`, `sample`, `similarity` |
| `src/lib/speech.ts` | TTS `speak/stopSpeaking/loadVoices/voicesFor/isTTSSupported`; recognition `listen()` → `{result, stop, abort}`, `isRecognitionSupported`, `requestMicPermission`, `LISTEN_ERROR_MESSAGES`; `scorePronunciation(transcripts, accepted, spaceless)` → `{score, passed, heard, words[]}`, `PASS_SCORE` |
| `src/lib/sfx.ts` | `playSfx('correct'|'wrong'|'complete'|'tap'|'heart'|'unlock')` |
| `src/lib/srs.ts` | Leitner spaced repetition: `strength(entry)`, `countDue`, `pickForReview` |
| `src/lib/date.ts` | `dayKey`, `lastNDays`, `formatDuration`, `weekId` … |
| `src/lib/course.ts` | `getPath(course)`, `nodeStatus(course, completed, nodeId)`, `currentNode`, `findNode`, `findUnit`, `findLesson`, `getItemIndex`, `learnedItemIds`, `courseStats` |
| `src/lib/session.ts` | `buildSession(mode, course, ctx, nodeId?)` → `Session \| null`; `gradeExercise(ex, response, course)` → `ExerciseResult` |
| `src/store/state.ts` | `AppState`, `Action` union, constants (`MAX_HEARTS`, `PRICES`, `DAILY_GOALS`, `MAX_FREEZES`, `sessionXp`) |
| `src/store/AppStore.tsx` | `useAppState()`, `useDispatch()`, `useActiveCourse()` → `{code, course, progress} \| null` |
| `src/store/selectors.ts` | `heartsNow`, `msToNextHeart`, `displayStreak`, `xpToday`, `dailyGoalProgress`, `xpHistory`, `weeklyXp`, `speakingAvailable`, `accuracy`, `leagueStandings`, `PROMOTION_ZONE`, `DEMOTION_ZONE` |
| `src/hooks/useVoice.ts` | `const { say, sayEnglish, stop, lang } = useVoice(); say(text, { slow: true })` |
| `src/hooks/useNow.ts` | `useNow(ms)` ticking clock for countdowns |
| `src/data/achievements.ts` | `ACHIEVEMENTS` (`id,title,description,icon,isUnlocked,progress`), `getAchievement` |
| `src/data/courses/index.ts` | `COURSES`, `COURSE_LIST`, `getCourse`, `isLanguageCode` |
| `src/index.css` | Design tokens (CSS variables) + shared primitives: `.btn .btn-primary .btn-correct .btn-danger .btn-accent .btn-ghost .btn-sm .btn-lg .btn-block`, `.icon-btn`, `.card`, `.chip`, `.meter > span`, `.overlay .modal`, `.stack .row .muted .sr-only`, keyframes `shake pop-in fade-in pulse-ring` |
| `src/App.tsx` | Routes (see below) |

If you believe a core module has a bug or needs a new export, **don't edit it**: work around it locally
and describe the needed change in your final report.

## Routes (src/App.tsx)

| Path | File (default export) | Owner |
|---|---|---|
| `/welcome` | `src/pages/Onboarding.tsx` | screens |
| layout for tab pages | `src/components/AppShell.tsx` (renders `<Outlet/>`) | screens |
| `/learn` | `src/pages/Learn.tsx` | screens |
| `/practice` | `src/pages/Practice.tsx` | screens |
| `/leaderboard` | `src/pages/Leaderboard.tsx` | screens |
| `/shop` | `src/pages/Shop.tsx` | screens |
| `/profile` | `src/pages/Profile.tsx` | screens |
| `/settings` | `src/pages/Settings.tsx` | screens |
| `/guide/:unitId` | `src/pages/Guide.tsx` | screens |
| global | `src/components/AchievementToasts.tsx` | screens |
| `/lesson/:nodeId` (lesson id or `${unitId}:review`) | `src/pages/SessionPage.tsx` | lesson |
| `/practice/:mode` (`review` \| `speak` \| `listen`) | `src/pages/SessionPage.tsx` | lesson |
| `/talk/:unitId` | `src/pages/TalkPage.tsx` | voice |

Node ids contain `:` — always build links with `encodeURIComponent(nodeId)`; react-router decodes params.

## Shared component contracts (between agents)

- **`src/components/exercises/SpeakExercise.tsx`** (voice agent) — `export default function SpeakExercise(props: ExerciseComponentProps<SpeakExercise>)`.
  Self-graded: calls `props.onResult({ correct: true, correctAnswer, response: heard })` once the learner passes, or
  `props.onResult({ correct: false, skipped: true, correctAnswer })` when they press "Skip for now" (available after 3 failed attempts).
  Calls `props.onDisableSpeaking?.()` for "Can't speak now". Dispatches `{type:'spoke'}` on each pass. Never costs hearts.
- **`src/components/MicCheck.tsx`** (voice agent) — `export default function MicCheck(props: { lang: string; sample: string; onDone?: (ok: boolean) => void })`:
  a small self-contained card that asks for mic permission, lets the learner say `sample`, shows the result. Used by Onboarding and Settings.
- **`src/components/SpeakerButton.tsx`** (lesson agent) — `export default function SpeakerButton(props: { text: string; size?: 'md' | 'lg'; autoPlay?: boolean; slowButton?: boolean })`:
  plays `text` through `useVoice().say`. `autoPlay` plays once on mount if `settings.autoPlayAudio`. `slowButton` adds a turtle (slow) button. Others may import it.
- **`src/components/ProgressBar.tsx`** (lesson agent) — `export default function ProgressBar(props: { value: number /*0–1*/; color?: string })`.

## Lesson player rules (lesson agent)

- `SessionPage` reads route params, builds the session ONCE with `buildSession(mode, course, { srs: progress.srs, completed: progress.completed, speakingAllowed: speakingAvailable(state) }, nodeId)`. If `null`, show a friendly empty state with a link back.
- Lesson/unit-review sessions with `heartsNow(state) === 0` at start → show the out-of-hearts modal before starting.
- Bottom footer: `Check` button (disabled while response is `null`), then a feedback banner (green/red, shows `correctAnswer` + `note`) with `Continue`. Enter key = Check/Continue. Hide `Check` for `SELF_GRADED_KINDS`.
- On every graded answer: `dispatch({type:'answer', itemIds, correct})`, `playSfx`. Wrong (not skipped) + `session.costsHearts` → `dispatch({type:'lose-heart'})` and push the exercise to the end of the queue. Skipped → push to end once (second skip: just move on). If coachFeedback setting is on and the answer was wrong, `say(correctAnswer)` when it's target-language text.
- Hearts reach 0 mid-lesson → out-of-hearts modal: refill for gems (`dispatch({type:'buy', item:'refill-hearts'})`), practise to earn hearts (go to `/practice`), or quit.
- Progress bar = exercises answered correctly / initial exercise count. Show a combo badge at 3+ correct in a row.
- `onDisableSpeaking` → `dispatch({type:'pause-speaking'})` and drop the remaining speak exercises from the queue.
- Finish → `dispatch({type:'finish-session', mode, nodeId, accuracy, mistakes, seconds})` exactly once, then a celebration screen: XP (`sessionXp`), accuracy, time, streak, daily-goal progress; Continue → `/learn` (or `/practice` for practice modes).
- Quit (X) asks for confirmation. Tiles may contain duplicate strings — key them by index.
- Tiles response = chosen tiles joined with a single space (also for Japanese — the grader handles it).

## Design direction

Friendly, tactile and calm: white cards on a soft grey-blue background, chunky 3D buttons (`.btn`), rounded
Nunito type, bright but restrained colour (brand blue, amber for XP/streak, green/red only for feedback).
Mobile-first (360px+) and also good on desktop (left sidebar ≥ 900px, bottom tab bar below).
Use **CSS variables from index.css only**, one co-located `.css` file per component/page (e.g. `Learn.tsx` + `Learn.css`),
class names prefixed by component (`.learn-…`) to avoid collisions. Emoji are fine as illustrations. No gradients
on text, no glow effects, no purple-gradient hero blobs. Respect `prefers-reduced-motion` (handled globally).
Accessible: real `<button>`s, labels on icon buttons (`aria-label`), visible focus, 44px touch targets.

## Content format (content agents)

File `src/data/courses/<code>.ts` exports a `Course` const (`spanish`, `french`, `german`, `italian`, `japanese`).
ID scheme (must be unique within the course): unit `es-u1`, lesson `es-u1-l1`, word `es-w-agua`, sentence `es-s-u1l1-1`.
A word is introduced **once** per course. Sentences use only words from the current and earlier lessons
(plus obvious names like "Ana"). Keep sentences short (2–7 words), natural and correct. Provide `altTranslations`
for natural English variants (contractions are handled automatically: "I'm" = "I am"). Give `altTexts` when the
target sentence has a common alternative (e.g. with/without subject pronoun in es/it). Add `emoji` to concrete nouns.

Example (abridged):

```ts
import type { Course } from '../../types';

export const spanish: Course = {
  id: 'es',
  name: 'Spanish',
  nativeName: 'Español',
  flag: '🇪🇸',
  speechLang: 'es-ES',
  script: 'latin',
  specialChars: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'],
  units: [
    {
      id: 'es-u1',
      title: 'First words',
      description: 'Say hello, introduce yourself and be polite.',
      tip: {
        title: 'Formal and informal "you"',
        body: ['Spanish has two ways to say "you": tú (friends) and usted (formal).'],
        examples: [
          { text: '¿Cómo estás?', translation: 'How are you? (informal)' },
          { text: '¿Cómo está usted?', translation: 'How are you? (formal)' },
        ],
      },
      lessons: [
        {
          id: 'es-u1-l1',
          title: 'Hello!',
          words: [
            { id: 'es-w-hola', text: 'hola', translation: 'hello', alt: ['hi'], emoji: '👋' },
            { id: 'es-w-adios', text: 'adiós', translation: 'goodbye', alt: ['bye'] },
            // …
          ],
          sentences: [
            { id: 'es-s-u1l1-1', text: 'Hola, soy Ana.', translation: "Hi, I'm Ana.", altTranslations: ["Hello, I'm Ana.", 'Hello, I am Ana.'] },
            // …
          ],
        },
      ],
      dialogue: {
        title: 'Meet Lucía',
        scene: 'You meet Lucía at a language café.',
        turns: [
          { speaker: 'coach', text: '¡Hola! Me llamo Lucía. ¿Cómo te llamas?', translation: "Hi! I'm Lucía. What's your name?" },
          { speaker: 'you', text: 'Me llamo Sam.', translation: 'My name is Sam.', altTexts: ['Soy Sam.'] },
          // … 6–8 turns, alternating, starting with coach. "you" turns are what the learner must SAY:
          // keep them short (≤ 6 words) and use vocabulary from the unit.
        ],
      },
    },
  ],
};
```

Japanese specifics: `script: 'japanese'`, `speechLang: 'ja-JP'`, `specialChars: []`. Write text in natural Japanese
(hiragana/katakana + only common kanji). **Every** word, sentence and dialogue turn needs `romanization` (Hepburn).
**Every sentence needs `tokens`** whose concatenation equals the text minus punctuation/spaces
(e.g. text `わたしは アンナです。` → tokens `['わたし','は','アンナ','です']`). For words and "you" dialogue turns, list kana/kanji
variants in `altTexts` (speech recognition often returns kanji: `ねこ` → altTexts `['猫']`).

**Validate** with: `npx --yes tsx scripts/validate-content.ts <code>` — must print ✓ with zero problems.
