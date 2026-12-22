# Voxa

Voxa is a language-learning app built around **speaking out loud**. It teaches Spanish, French,
German, Italian, Japanese and Korean through short lessons, and it asks you to repeat a phrase
until your pronunciation passes.

It runs in the browser, as a Windows app and as an Android app. There is no server and no account:
your progress stays on your device.

## What it does

- **Lessons:** each course starts with its alphabet or special sounds, then has 4 units of 4 lessons
  (about 96 words per course). Exercises include typing, building sentences, listening, filling in
  blanks and speaking.
- **Recorded voices:** course phrases play from bundled clips made with natural neural voices, so
  they work offline.
- **Spaced repetition:** the [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) scheduler
  brings words back when you are about to forget them.
- **Speaking practice:** pronunciation drills, shadowing with a pitch comparison, training for
  similar sounds, and a guided conversation for each unit.
- **Stories:** four short stories per language. Tap a word to hear it and see its meaning.
- **AI conversation partner (optional):** chat with a native-speaker character using your own
  [Anthropic API key](https://platform.claude.com/). Usage is billed to your Anthropic account.
- **Motivation:** XP, streaks, achievements and a simulated weekly league. Heart limits are optional
  and off for new learners.
- **Backup:** save your progress to a file and restore it on another device.

## Run it

You need [Node.js](https://nodejs.org/) 24 or newer.

```bash
git clone https://github.com/dhruvnamikaze10-beep/voxa.git
cd voxa
npm install
npm run dev
```

Open the address it prints. Use Chrome, Edge or Safari for speaking exercises, because other
browsers may not support speech recognition.

## Test it

```bash
npm test
npm run lint
npx tsx scripts/validate-content.ts
npx tsx scripts/validate-alphabet.ts
npx tsx scripts/validate-extras.ts
```

The three `validate` scripts check the course content. Run them after changing anything in `src/data`.

## Build it

**Web:** `npm run build` writes the site to `dist/`.

**Windows:** run this on Windows. It uses the C# compiler that comes with .NET Framework 4.

```bash
node scripts/build-exe.mjs
```

The result is `release/Voxa.exe`. It opens Voxa in a Microsoft Edge window. It is unsigned, so
SmartScreen may show a warning.

**Android:** you need a JDK (21 or newer) and the Android SDK with Platform 36. Set `ANDROID_HOME`
to the SDK folder.

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The result is `android/app/build/outputs/apk/debug/app-debug.apk`. It is a debug build for Android 8.0
or newer.

## Privacy

- Progress and settings are stored only on your device.
- Your API key is stored on your device, sent only to Anthropic, and left out of backup files.
- Speech recognition uses your browser's or phone's own service, which may send audio online.

## Known limits

- The courses were written with AI and checked by scripts, not by native speakers.
- Live microphone use and the AI chat with a real key have not been fully tested, and the Android app
  has not been tested on a physical phone.

## Project layout

| Path | Contents |
|---|---|
| `src/data` | Courses, alphabets, stories and AI characters |
| `src/lib` | Lesson building, grading, speech, spaced repetition and AI chat |
| `src/pages`, `src/components` | Screens and exercises |
| `src/store` | App state and saving |
| `public/audio` | Recorded clips |
| `android`, `desktop` | Android project and Windows launcher |
| `docs/PROJECT_CONTEXT.md` | Detailed history and design notes |

Built with React, TypeScript, Vite and Capacitor.
