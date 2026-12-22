# Voxa: project context

A complete handoff for anyone (person or AI assistant) picking up this project.
Last updated: 2026-12-22.

## 1. What Voxa is

Voxa is a language-learning app inspired by Duolingo and similar apps. It teaches
**Spanish, French, German, Italian, Japanese and Korean** through short lessons, a
skill path, voice practice where you repeat words until your pronunciation passes,
guided spoken conversations, and an optional AI conversation partner you can chat
with casually, like talking to a native speaker.

It runs as a web app, a Windows `.exe` and an Android `.apk`. There is no backend:
all progress lives on the device.

Project folder: the root of this repository.

## 2. The prompts that shaped it (verbatim, in order)

1. "Hello. Okay, I want to start a full-blown app that is about learning languages. I want you to swarm it and make everything functional. And I want you to call it any name, just like any name. Get some inspiration in Duolingo. Every app learner based app, get some inspiration in those. I want you to swarm it, make no mistakes, make the app functional. The functionality needs to be good, and I want and voice assistance. I want the user to repeat the words until it gets it, and be more practical about making it, and then use the ECC skills. Also, yeah, that's it. Just do it, and then we'll debug it later."
2. "And I want the app to be able to handle conversations so the user can talk to it like it's a person, like it's like a normal person. Like for example, like a Korean person, like when you're talking to a Korean person, just like casual talks, how to start a conversatioit that is easy to understand, right?"
3. "After you've done all that, send me a downloadable exe file or APK file, and then I want to test it."
4. "CONTINUE" (after a usage-limit interruption)
5. "send me the apk when it's done"
6. "is the apk done yet"
7. "open the release folder"
8. "run the exe"
9. "fix any bugs and improve the app use like a human and have features any human wants and create our own audio when playing the audio file the voice should human too find any free tools that provide that"
10. "give me a context about all the app that we made including prompts"
11. "I want to add learning the alphabet first, then phrases."
12. `/ecc:dev-team` "harness more features and make the langauge easy to learn grab more info on webisites on techniuqes on how to learn languages i want my users to able achieve mre and actually learning it"
13. "yes build all three steps" (approving the 3-step plan in section 11)
14. "continue"
15. `/ecc:agent-architecture-audit` (with the argument "/ecc:evolve"): audit of the AI partner (section 12)
16. "yes fix them and rebuild the exe and apk"
17. `/ecc:dev-team` "update and improve anything on this app use the web for searching any improvements"

## 3. Features

**Learning path**
- Each course has 4 units × 4 lessons (about 96 words per course). Each unit ends with a
  **Talk** node (guided spoken role-play) and a **Unit review**. Nodes unlock in order.
- Unit **Guide** pages: grammar and culture tips with examples.

**Exercise types** (generated from the lesson content each session)
- Pick the meaning, pick the word, build the translation from tiles, type the translation,
  listen and build tiles, listen and type, **speak** (pronunciation), match pairs.
- The grader accepts accent slips and small typos, and tells you about them.
- Wrong answers return later in the same lesson until you get them right.

**Voice**
- Text-to-speech for every target phrase, with a slow "turtle" replay.
- Speech recognition scores your pronunciation (Levenshtein similarity, pass mark 75).
  You repeat until you pass. "Can't speak now" pauses speaking exercises for 15 minutes.
- Mic check during onboarding.

**Conversations**
- **Talk** screen: a scripted dialogue per unit. You speak your lines (or use tiles or
  typing as a fallback).
- **Chat** screen: an AI native-speaker persona per language (Korean: Ji-woo, 24, Seoul;
  Japanese: Yui; Spanish: Lucía; French: Julien; German: Lena; Italian: Marco). Five
  scenarios (meeting someone, café, weekend, hobbies, city). Offline
  "how to start a conversation" openers with romanization work without a key. The live AI
  chat needs the learner's own Anthropic API key (Settings). Replies come with translation,
  romanization, a gentle correction of your mistakes, and 3 suggested replies you can say
  aloud. Hands-free voice mode.

**Motivation**
- XP, daily goal, streak with streak freezes, hearts (5, one regenerates every 30 min),
  gems and a shop (heart refill, streak freeze), a simulated weekly league,
  13 achievements, a profile with stats.

**Review**
- Leitner spaced repetition (boxes at 0/1/3/7/16/35 days). The Practice tab has a
  review session, a speaking drill and a listening drill.

## 4. Tech stack

- Vite 8, React 19, TypeScript (strict), react-router-dom 7, plain CSS with design tokens.
- State: a React reducer persisted to `localStorage` key `voxa:v1`.
- Voice: Web Speech API in browsers. On Android, Capacitor plugins
  `@capacitor-community/speech-recognition` and `@capacitor-community/text-to-speech`,
  because Android WebView has no Web Speech API.
- AI chat: `@anthropic-ai/sdk` in the browser with structured output (zod schema).
  Default model `claude-opus-5-5`; the user can pick Sonnet 5.5 or Haiku 5.5 in Settings.
  Server-side refusal fallbacks are enabled on non-Haiku models.
- Android: Capacitor 9.2, app id `app.voxa.learn`, minSdk 26, compile/target SDK 36.
- Windows: a small C# launcher compiled with the built-in .NET Framework `csc.exe`.
  It embeds the built app, serves it on `localhost:47823`, and opens it in an Edge
  app window (Edge supports speech recognition; Electron would not).

## 5. Code map

| Path | What it holds |
|---|---|
| `src/types.ts` | All domain types (Course, Unit, Lesson, Word, Sentence, Dialogue, Exercise…) |
| `src/data/courses/{es,fr,de,it,ja,ko}.ts` | Course content |
| `src/data/personas.ts` | AI personas, chat scenarios, conversation openers |
| `src/data/achievements.ts` | Achievements |
| `src/lib/session.ts` | Builds lesson sessions; grades answers |
| `src/lib/text.ts` | Normalising, accent stripping, similarity, answer acceptance |
| `src/lib/speech.ts` | TTS, speech recognition, pronunciation scoring |
| `src/lib/nativeSpeech.ts` | Android (Capacitor) speech bridge |
| `src/lib/srs.ts`, `course.ts`, `date.ts`, `sfx.ts` | Spaced repetition, path logic, dates, sound effects |
| `src/lib/ai.ts` | AI conversation partner (prompt, schema, API call, error mapping) |
| `src/store/` | App state, reducer, selectors, persistence |
| `src/pages/` | Screens: Onboarding, Learn, Practice, Chat, Leaderboard, Shop, Profile, Settings, Guide, Session, Talk |
| `src/components/` | Lesson player, exercises, mic/speaker controls, chat bubbles, app shell |
| `scripts/validate-content.ts` | Checks every course and that each exercise's perfect answer grades correct |
| `scripts/build-exe.mjs`, `desktop/VoxaLauncher.cs` | Windows exe build |
| `android/` | Capacitor Android project |
| `docs/SPEC.md` | Original build spec |
| `release/` | Deliverables: `Voxa.exe`, `Voxa.apk`, `README.txt` |

## 6. The AI conversation prompt

System prompt template (`src/lib/ai.ts`, `systemPrompt()`), one paragraph per line:

```
You are ${persona.name}, a ${persona.age}-year-old from ${persona.city} who speaks ${course.name} natively. ${persona.bio} Personality: ${persona.personality}

You are chatting with a ${course.name} learner who wants to practise real, casual conversation with a native speaker, the way they would talk to a new friend.

Situation: ${scenario.brief}

Learner level: ${LEVEL_GUIDE[level]}

Language rules: always reply in ${course.name}. ${REGISTER[course.id]} Keep every reply to 1–2 short sentences and keep the conversation going, usually by asking one simple question about the learner. Sound like a real person (react, share small details about your life), not a teacher.

Teaching rules: if the learner's message has a real mistake, or they wrote English because they didn't know how to say something, fill in `correction` with the natural way to say it and a brief friendly explanation, but keep your `reply` conversational. Learner messages may come from speech recognition, so ignore missing punctuation, capitalisation and obvious transcription glitches. Always give exactly 3 `suggestions`: varied, short replies the learner could realistically say next at their level.

Stay in character as ${persona.name}. If the learner sincerely asks whether they are talking to an AI, say honestly that you are an AI conversation partner, then carry on.
```

Level guide (chosen from how many path nodes the learner has finished: under 6, under 18, then above):
- beginner: "Absolute beginner (A0–A1): use only very common words, 3–8 word sentences, present tense, one idea per sentence."
- elementary: "Elementary (A1–A2): common everyday vocabulary, short sentences, present and simple past."
- intermediate: "Pre-intermediate (A2–B1): everyday conversation at natural but slightly slowed complexity."

Register per language:
- ko: "Use casual-polite 해요체 (not 반말, not formal 합니다체 except fixed phrases). Write in Hangul with standard spacing."
- ja: "Use polite です/ます form. Use hiragana/katakana and only very common kanji."
- es: "Use informal tú, Spain Spanish." · fr: "Use informal tu, standard French." · de: "Use informal du, standard German." · it: "Use informal tu, standard Italian."

Hidden first user message that starts every chat:
`[The learner just opened the chat. Greet them in character and start the conversation for this situation with one easy question.]`

Structured reply schema: `reply`, `romanization`, `translation`,
`correction { hasMistake, corrected, explanation }`,
`suggestions[3] { text, romanization, translation }`, `tip`.

## 7. Build and run

```bash
npm install
npm run dev                                   # web dev server
npm run build                                 # type-check + production build to dist/
npx --yes tsx scripts/validate-content.ts     # validate all course content
node scripts/build-exe.mjs                    # build release/Voxa.exe (add --skip-build to reuse dist/)

# Android APK (Capacitor CLI 9 needs Node 24; this machine has Node 22)
npm run build
npx -y node@24 node_modules/@capacitor/cli/bin/capacitor sync android
cd android && ./gradlew.bat assembleDebug     # → android/app/build/outputs/apk/debug/app-debug.apk
```

Android notes: Android SDK Platform 37 isn't installed (its download hung), so
`android/variables.gradle` targets SDK 36, and AndroidX libraries are pinned to the
SDK-36 line (core 1.17.0, activity 1.11.0, appcompat 1.7.1, fragment 1.8.9,
webkit 1.14.0), with a `resolutionStrategy.force` for core in `android/build.gradle`.

## 8. What has been verified

- TypeScript build is clean; lint shows only 3 harmless fast-refresh warnings.
- Content validator passes for all six courses.
- Browser end-to-end run: onboarding, a full Korean lesson (every exercise type),
  hearts, streak, gems, daily goal, unlocking, a Talk conversation, every route,
  the Chat page without a key. No console errors.
- `Voxa.exe` launches, serves the app and opens the Edge window; closing the window
  exits the launcher.
- `Voxa.apk` builds; its manifest (Voxa, Android 8.0+, mic permission) and bundled app
  files were checked.

- Round 2: full lessons walked in Spanish and Korean in Edge (Playwright, phone-sized
  window): every exercise type, the mistake review, My words, dark mode, backup download,
  recorded clips playing, no console errors. The exe serves MP3s as audio/mpeg.

Not yet verified: live microphone flows, the AI chat with a real API key, and the APK on
a real phone (no device or emulator on the build machine).

## 9. Round 2 (request 9): human voice, bug fixes, new features

**Human voice.** Every phrase in the courses, plus the chat openers (2,307 clips),
is pre-recorded with **edge-tts**, a free open-source tool for Microsoft's neural voices.
It covers all six languages; offline engines like Piper and Kokoro lack Korean and German.
The clips ship in `public/audio/<lang>/*.mp3` with a `public/audio/<lang>.json` index.
`speak()` in `src/lib/speech.ts` plays the clip when one exists and falls back to the device
voice otherwise (for example live AI replies). Talk dialogues use a second "partner" voice.
Settings → Human voice turns it off. Voices: es Elvira/Alvaro, fr Yvette/Yves,
de Tanja/Christoph, it Isabella/Diego, ja Nanami/Keita, ko SunHi/InJoon.
Regenerate after editing content:
`npx --yes tsx scripts/dump-speech.ts && python scripts/gen_audio.py` (needs `pip install edge-tts`).

**Bugs fixed**
- Typed answers with a different meaning were accepted as "typos" ("He is a teacher" for
  "She is a teacher", "hablo" for "habla"). Now only one long word may be one letter off, and
  never in its ending in the target language.
- The out-of-hearts screen never closed when a heart regenerated.
- "Reset all progress" left old AI chats behind.
- Windows exe: MP3s had no audio content type, and clip indexes were cached forever.
- Voice race conditions: stop or a newer phrase could be ignored; the slow replay after a
  missed attempt could play over the next exercise or into an open mic.
- Match-pairs could show identical cards ("no" = "no").
- The main bundle no longer loads the AI SDK at startup (1.13 MB → 600 KB).

**New features:** My words phrasebook (`/words`, linked from Practice), Review your mistakes
on the lesson-complete screen, dark mode (Settings → Appearance), and Backup & restore
(Settings; the API key is never included in backups).

## 10. Round 3 (request 11): alphabet first, then phrases

Every course now opens with a **"Start here" alphabet section** above Unit 1:

| Course | Alphabet | Lessons | Letters |
|---|---|---|---|
| Korean | Hangul | 8 | 39 (basic, double and combined) |
| Japanese | Hiragana | 9 | all 46 kana |
| Spanish / French / German / Italian | Letters & sounds | 4 each | 19 to 22 sounds that differ from English (ñ, ll, ç, eu, ü, ß, gli, ...) |

- **New letters** are introduced on a card: the letter, its recorded sound (with a slow replay),
  a plain-English hint and a tappable example word.
- **Practice exercises:** letter → sound, sound → letter, "tap the letter you hear", match pairs,
  then reading a real word (Korean/Japanese) or spelling a heard word (Latin alphabets).
  Letters go into spaced-repetition review like words do. Mistakes cost hearts.
- **Letters chart** (`/letters`, the "abc" button on the alphabet banner): every letter with
  its sound and strength; tap to hear it and see the example. Each group has a Practise button.
- **Skip to phrases:** a button under the alphabet marks it skipped (no fake scores; skipped
  lessons can still be taken). Learners who had already started phrases are migrated to
  "skipped" automatically, so nobody is sent back.
- 273 new recordings (letter sounds and example words): 2,580 clips in total.

Code: content in `src/data/alphabets/*.ts`; types `Letter`/`Alphabet`/`LetterIntroExercise` in
`src/types.ts`; path nodes in `src/lib/course.ts` (`buildPath`, unit id `abc`); sessions in
`src/lib/session.ts` (`alphabetSession`); `src/components/exercises/LetterIntro.tsx`;
`src/pages/Letters.tsx`; skip and migration in `src/store/state.ts` (`skip-alphabet`,
`migrateAlphabet`). Content check: `npx --yes tsx scripts/validate-alphabet.ts`.

Verified in the browser: a new Korean and a new Spanish learner each finished the first
alphabet lesson (Korean 95%, Spanish 94%; every exercise type appeared, all audio clips played,
no errors). Skip to phrases and the existing-learner migration were both checked.

## 11. Round 4 (requests 12-14): learning techniques that make words stick

Research first (summary of what the evidence says, sources below), then a PM/Architect/Developer/QA
review, then three steps.

**What the research says, and what Voxa now does about it**

| Finding | In Voxa |
|---|---|
| Spaced retrieval beats re-study, and FSRS predicts forgetting better than Leitner/SM-2 | Scheduler replaced with **FSRS** (`ts-fsrs`, 90% target retention, 365-day cap). Old Leitner boxes are converted, keeping due dates. |
| Producing a word (recall) builds stronger memory than recognising it (output hypothesis) | New **fill-in-the-blank** (cloze) exercise, **type it from memory** (English → target), **say it from memory** (only the English is shown; "Show hint" counts as aided). Every lesson has at least 4 produced answers. Recognised-only answers are graded "Hard", produced ones "Good". |
| Learners overestimate learning; show real retention | **"Is it sticking?"** card on Practice and Profile: long-term items (3+ weeks), recall a week later (after 5 checks), share of produced answers, recall-right-now meter. |
| High-variability phonetic training (many voices, minimal pairs) improves hearing and speaking | **Sound training** (`/sounds`): 5-6 minimal-pair contrasts per language (e.g. Spanish r/rr, Korean ㄱ/ㄲ/ㅋ, Japanese long/short vowels), 12-trial rounds, 2-3 different voices, compare buttons, most-missed summary. |
| Shadowing improves fluency and prosody | **Shadowing** (`/shadow`): learned lines, "repeat after" or "speak along", records you and draws your pitch melody against the native one; replay native/you/both. |
| Lots of easy, comprehensible input (extensive reading/listening) | **Stories** (`/stories`): 4 short stories per language (one per unit, unlocked by its first lesson), listen with line highlighting, tap a word to hear it and see its meaning, English per line, 2-3 comprehension questions. |
| Task-based speaking: use language for a goal, without a script | **Missions**: after a unit's guided Talk, redo it "from memory": only your goal is shown ("Ask how she is"), hints cost the "unaided" score. With an API key, **Free chat with AI** opens a role-play of the same mission. |

**Content:** `src/data/extras/{es,fr,de,it,ja,ko}.ts` (missions, stories, sound contrasts), checked by
`npx --yes tsx scripts/validate-extras.ts`. Audio: 1,154 new recordings (story lines, every tappable
story word, sound-training words in 2-3 voices, adding es-MX Ximena, de-AT Ingrid and ko Hyunsu):
**3,734 clips** in total.

**Code:** `src/lib/srs.ts` (FSRS), `src/lib/memory.ts` + `src/components/MemoryCard.tsx`,
`src/components/exercises/Cloze.tsx`, from-memory mode in `SpeakExercise.tsx`, cloze/recall in
`src/lib/session.ts`, `src/lib/drills.ts`, `src/lib/recorder.ts` (MediaRecorder, silence auto-stop),
`src/lib/pitch.ts` (autocorrelation pitch tracking), `src/pages/{Sounds,Shadow,Stories}.tsx` +
`drills.css`, mission mode in `TalkPage.tsx` (`?mode=mission`), mission role-play in `Chat.tsx`
(`?mission=<unitId>`). New state (`memory`, `sounds`, `stories`, `missions`) is added by
`migrateCourses()`, so old saves keep working. Android manifest now requests `RECORD_AUDIO`.

**Tests:** `npm test` (Vitest, 30 tests: FSRS grading and migration, every sentence in every course
can be turned into a cloze, lessons contain production exercises, save migration is idempotent and
garbage-safe, delayed-recall counting).

**Verified in the browser** (headless Edge, phone size, fake microphone), Spanish and Korean:
new and repeated lessons with cloze and recall answered correctly, memory card, a full sound
round, a story with word gloss and a perfect quiz, a shadowing recording with both melody lines
drawn, mission intro and hints, chat mission without a key (0 requests to the API), dark mode.
All audio requests succeeded; no console errors.

**Sources (selection)**
- FSRS vs SM-2 benchmark: https://expertium.github.io/Benchmark.html, https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm
- Retrieval practice and spacing in L2 vocabulary: https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-repeated-practice-make-perfect-the-effects-of-withinsession-repeated-retrieval-on-second-language-vocabulary-learning/F14BA8A576CD2563D14CEA46E35D842E
- Lag effect: https://resolve-he.cambridge.org/core/journals/applied-psycholinguistics/article/testing-the-reminding-account-of-the-lag-effect-in-l2-vocabulary-learning/4D03D1F5169B719D90F14BBE474015F5
- High-variability phonetic training meta-analysis: https://resolve.cambridge.org/core/journals/studies-in-second-language-acquisition/article/high-variability-phonetic-training-hvpt-a-metaanalysis-of-l2-perceptual-training-studies/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader
- HVPT and production: https://www.cambridge.org/core/product/E38D8F5CE65DC708137B0E95F97C6BC7
- Extensive reading and vocabulary (Waring & Takaki 2003): https://www.wgtn.ac.nz/__data/assets/pdf_file/0008/1626146/Waring-Takaki-2003.pdf
- Output hypothesis: https://www.wikipedia.com/wiki/Output_hypothesis
- Shadowing: https://journals.sagepub.com/doi/10.1177/0033688218771380
- Critiques of gamified apps (why recognition alone is not enough): https://ianv.substack.com/p/against-duolingo, https://learn.g2.com/does-duolingo-work

## 12. AI partner audit and fixes (requests 15-16)

An architecture audit of the AI conversation partner (`src/lib/ai.ts`, `src/pages/Chat.tsx`) found
no critical issues: one system prompt, no memory or summary layers, reply shape enforced by a JSON
schema, no hidden retry loops, replies shown as received, and no thinking blocks replayed (so the
history-editing check of Opus 5.5 cannot reject a request). Fixed:

- **Stop reason before parsing.** `nextReply` now calls `client.beta.messages.create` and checks
  `stop_reason` first: a refusal and a cut-off reply (`max_tokens`, now 4096 because thinking counts
  towards it) each get their own message instead of "Something went wrong". The JSON is then
  validated with `ReplySchema` in our code.
- **Saved chats are validated** on load (`isAiReply`); a malformed persona turn is dropped instead
  of crashing the Chat screen.
- **Mission links ask first** ("Start the mission" / "Keep this chat") when a conversation with
  learner messages is in progress, instead of silently clearing it.
- **Fallback model shown:** when the server-side refusal fallback answers, the bubble says
  "Answered by Claude Opus 5, the backup model".
- **No automatic re-send after a rejected key or rate limit:** the failure is saved with the chat;
  opening Chat shows it with Retry instead of sending again.
- **Trimmed history** (over 30 turns) starts with a "earlier messages were left out" note instead of
  "the learner just opened the chat"; requests carry top-level `cache_control` so long chats reuse
  the cached prefix.

Tests: `src/test/ai.test.ts` (stubbed fetch, no real API calls): 39 tests in total. Browser-checked
with api.anthropic.com mocked by Playwright: all six flows above behaved as intended.

## 13. Round 5 (request 17): safer saves, no lockout, reviews that get done

A PM/Architect/Developer/QA review put safer saves first, then hearts, then a review nudge.

- **Saves are protected** (`src/store/persist.ts`). Before, a save that couldn't be read was replaced by a
  blank one straight away. Now its text is kept under `voxa:v1:unreadable`, and the spare copy written at each
  good start (`voxa:v1:backup`, without the API key) is restored. `StorageNotice.tsx` tells the learner, also
  when storage is full and progress isn't being saved. Reset removes the copies. Broken numbers (hearts, gems,
  XP, a heart timer in the future) are repaired on load.
- **Hearts are opt-in for new learners.** Existing learners keep their setting. The out-of-hearts screen now
  offers "Keep going without hearts". Reason: lockouts and energy are the most common complaint found about Duolingo
  (https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/).
- **Bug fixed: Smart review served never-reviewed items before overdue ones**, so words being forgotten could
  be crowded out. Order is now overdue (most forgotten first), never reviewed, then weakest.
- **Review nudge** on the Learn screen (phones and tablets) starts Smart review in one tap when items are due.
- **Keyboard:** Tab stays inside the quit and out-of-hearts dialogs and focus returns afterwards; Enter on a
  speaker or close button presses that button.
- **AI models:** Claude Opus 5.6 and Sonnet 5.6 can be chosen in Settings (default unchanged). The new stop
  reason `schema_enforcement_failed` is handled. Not tested with a real API key.

Not done on purpose: lazy-loaded courses (exists in `voxa-v2`; little gain for an app that loads locally),
more course content (needs a native speaker), major dependency upgrades. `npm audit` reports a `plist` issue in
`@capacitor/cli`, a build tool that is not shipped in the app.

## 14. Known limitations

- Speech recognition in Edge and Chrome needs internet. On Android it uses the phone's
  Google speech services (Korean/Japanese may need a language pack).
- Flag emoji show as letters on Windows.
- The weekly league is simulated (no server).
- The `.exe` is unsigned (SmartScreen warning). The `.apk` is debug-signed (Play Protect warning).
- The AI key is stored in the device's local storage and sent only to api.anthropic.com.
- Shadowing and sound-training recordings were tested with a simulated microphone only;
  live recording on a real phone is untested. The pitch graph is a guide, not a score.
- Korean and Japanese stories and minimal pairs were written by AI and validated by script,
  not by a native speaker. A few story words are not in the course word list (tapping them
  says so). Korean ㄱ/ㄷ/ㅂ/ㅈ trios have 4 sets each (few real minimal triplets exist).
- With speaking paused ("Can't speak now"), Japanese/Korean lessons lose their say-it-from-memory
  step (typing those scripts is not asked for), so recall practice there is lighter.
- "Recalled a week later" needs real time to pass: it shows "Soon" for the first week.
