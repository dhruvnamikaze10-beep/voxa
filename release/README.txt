VOXA - how to test
==================

WINDOWS (Voxa.exe)
- Double-click Voxa.exe. It opens Voxa in its own Microsoft Edge window.
- SmartScreen may warn about an unknown publisher (the exe is unsigned):
  click "More info" -> "Run anyway".
- The first time you use a speaking exercise, Edge asks for microphone
  permission. Click Allow.
- Speech recognition in Edge uses an online service, so voice exercises
  need internet. Everything else works offline.
- Progress is saved in %LOCALAPPDATA%\Voxa\BrowserProfile.

ANDROID (Voxa.apk)
- Copy Voxa.apk to the phone and open it. Allow "Install unknown apps" for
  the app you opened it from (Files, Chrome, etc.).
- It is a debug build: Play Protect may warn. Choose "Install anyway".
- Requires Android 8.0 or newer. Allow the microphone when asked.
- Voice uses the phone's built-in Google speech services. For Korean or
  Japanese, the matching speech/TTS language pack may need downloading
  (Settings -> System -> Languages -> Text-to-speech / Speech).

AI CONVERSATION PARTNER (optional)
- The Chat tab works without a key: it shows "how to start a conversation"
  openers. Live chat with the AI partner needs your own Anthropic API key.
- Get one at console.anthropic.com -> API Keys, then paste it in
  Voxa -> Settings -> AI conversation partner.
- The key stays on your device and is only sent to api.anthropic.com.
  Usage is billed to your Anthropic account.

HUMAN VOICE
- Every word, phrase, story and sound-training word is a real recording of a natural neural voice, built
  into the app, so it plays offline on both Windows and Android. Talk
  conversations use a second voice for the other person.
- Only live AI chat replies use your device's voice.
- To use the device voice everywhere, turn off Settings -> Human voice.

THINGS TO TRY
1. Onboarding: pick Korean (or any language), pick a daily goal.
2. Learn tab: the course starts with the alphabet (Korean Hangul, Japanese
   Hiragana, or the special letters and sounds of Spanish/French/German/
   Italian). Tap the "abc" button on the banner for the full letters chart.
   Already know it? Press "Skip to phrases".
   Then do Lesson 1. Speaking exercises make you repeat a phrase
   until your pronunciation passes; "Can't speak now" skips them.
3. Finish a unit's lessons to unlock its "Talk" (guided conversation) and
   unit review.
4. Practice tab: speaking drill, listening drill, spaced-repetition review.
5. Chat tab: conversation openers, plus the AI partner if a key is set.
6. Practice -> "All my words & phrases": a searchable phrasebook with audio,
   a slow (turtle) replay, and how strong each word is.
7. Finish a lesson with a mistake: "Review your mistakes" lets you replay them.
8. Settings -> Appearance: Automatic / Light / Dark.
9. Settings -> Backup & restore: save your progress to a file and restore it
   on another device (your API key is never included).

NEW IN THIS VERSION
- Hearts are off for new learners. If you already use Voxa, your setting is
  kept: Settings -> Unlimited hearts.
- The Learn tab shows how many items are ready to review; tap to start.
- If a save gets damaged, Voxa restores an earlier copy and tells you.

LEARNING THAT STICKS
10. Lessons now ask you to produce words, not just pick them: fill in the
    missing word, type it from memory, or say it from memory (only the
    English is shown; "Show hint" if you are stuck).
11. Practice -> "Is it sticking?": how many words are in long-term memory,
    how much you still recall a week later, and how often you produced
    the answer yourself.
12. Practice -> Sound training: hear one word, pick which of 2-3 similar
    sounds it was (e.g. Spanish r / rr, Korean ㄱ / ㄲ / ㅋ), in different
    voices.
13. Practice -> Shadowing: hear a line, say it straight after (or along
    with it), and compare the melody of your voice with the native one.
    Needs microphone permission.
14. Practice -> Stories: short stories made of words you know. Listen,
    tap any word to hear it and see its meaning, then answer 2-3 questions.
    One story unlocks with the first lesson of each unit.
15. After a unit's Talk, Practice shows "Mission from memory": the same
    conversation, but you only see your goal, not the words. With an API
    key, "Free chat with AI" role-plays the same situation.
