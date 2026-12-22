import { useEffect, useRef, useState } from 'react';
import type { ExerciseComponentProps, SpeakExercise as SpeakExerciseData } from '../../types';
import { useSpeechInput } from '../../hooks/useSpeechInput';
import { useVoice } from '../../hooks/useVoice';
import { isSpaceless } from '../../lib/course';
import { playSfx } from '../../lib/sfx';
import { LISTEN_ERROR_MESSAGES, scorePronunciation, type ListenErrorCode, type PronunciationScore, type WordScore } from '../../lib/speech';
import { useAppState, useDispatch } from '../../store/AppStore';
import { MicButton, SpeakerIcon } from '../MicCheck';
import './SpeakExercise.css';

/** Failed attempts before "Skip for now" appears. */
const SKIP_AFTER = 3;

function encouragement(score: number, fails: number): string {
  if (score >= 55) return 'Almost! Listen and try again.';
  if (fails >= SKIP_AFTER) return 'Keep going — slow down and copy the coach.';
  return 'Not quite. Listen and try again.';
}

export default function SpeakExercise(props: ExerciseComponentProps<SpeakExerciseData>) {
  const { exercise, course, locked, onResult, onDisableSpeaking } = props;
  const { settings } = useAppState();
  const dispatch = useDispatch();
  const { say } = useVoice();
  const speech = useSpeechInput(course.speechLang);
  // Read inside async callbacks, after awaits, where the render's values are stale.
  const aliveRef = useRef(true);
  const speechStateRef = useRef(speech.state);
  useEffect(() => {
    speechStateRef.current = speech.state;
  }, [speech.state]);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);
  const spaceless = isSpaceless(course);

  const [fails, setFails] = useState(0);
  /** Pass/fail decision against every accepted form. */
  const [result, setResult] = useState<PronunciationScore | null>(null);
  /** Per-word colouring against the displayed text. */
  const [scoredChips, setScoredChips] = useState<WordScore[] | null>(null);
  const [micError, setMicError] = useState<ListenErrorCode | null>(null);
  const [message, setMessage] = useState('');
  const [passed, setPassed] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const disabled = locked || passed;
  // From memory: only the meaning shows until the learner asks for a hint or misses once.
  const fromMemory = Boolean(exercise.fromMemory);
  const [revealed, setRevealed] = useState(!fromMemory);
  const revealedRef = useRef(!fromMemory);
  const reveal = () => {
    revealedRef.current = true;
    setRevealed(true);
  };
  const autoPlay = settings.autoPlayAudio && !fromMemory;

  // Play the target once when the exercise appears (a StrictMode re-run just
  // restarts the same audio: speak() cancels the previous utterance).
  useEffect(() => {
    if (!autoPlay) return;
    void say(exercise.text);
  }, [autoPlay, exercise.text, say]);

  async function pressMic() {
    if (disabled) return;
    if (speech.state === 'listening') {
      speech.stop();
      return;
    }
    setMicError(null);
    setMessage('');
    const outcome = await speech.start();
    if (outcome.error) {
      if (outcome.error === 'aborted') return;
      // Mic problems (incl. silence) never count as an attempt.
      setMicError(outcome.error);
      setAnnouncement(LISTEN_ERROR_MESSAGES[outcome.error]);
      return;
    }

    const score = scorePronunciation(outcome.transcripts, exercise.accepted, spaceless);
    const display = scorePronunciation(outcome.transcripts, [exercise.text], spaceless);
    setResult(score);
    setScoredChips(score.passed ? display.words.map((w) => ({ ...w, matched: true })) : display.words);

    if (score.passed) {
      setPassed(true);
      setMessage('Great pronunciation!');
      setAnnouncement(`Correct! ${score.score} percent. I heard: ${score.heard}`);
      playSfx('correct');
      dispatch({ type: 'spoke' });
      const assisted = fromMemory && revealedRef.current;
      reveal();
      onResult({ correct: true, correctAnswer: exercise.text, response: score.heard, assisted });
      return;
    }

    const nextFails = fails + 1;
    setFails(nextFails);
    reveal();
    const msg = encouragement(score.score, nextFails);
    setMessage(msg);
    setAnnouncement(`${score.score} percent. I heard: ${score.heard || 'nothing clear'}. ${msg}`);
    playSfx('wrong');
    // The coach models the line again, slowly.
    await new Promise((r) => setTimeout(r, 350));
    // Not if the learner moved on, or already opened the mic again (it would hear the coach).
    if (!aliveRef.current || speechStateRef.current === 'listening') return;
    void say(exercise.text, { slow: true });
  }

  function skip() {
    if (locked) return;
    onResult({ correct: false, skipped: true, correctAnswer: exercise.text });
  }

  const listening = speech.state === 'listening';
  const chipsScored = scoredChips !== null;
  const chips = scoredChips ?? scorePronunciation([], [exercise.text], spaceless).words;
  const showRomaji = settings.showRomanization && !!exercise.romanization;

  return (
    <div className="speak">
      <h2 className="speak-title">{fromMemory ? `Say it in ${course.name}` : 'Speak this sentence'}</h2>

      {!revealed ? (
        <div className="card speak-card speak-memory">
          <p className="speak-memory-label">From memory</p>
          <p className="speak-memory-meaning" lang="en">
            “{exercise.translation}”
          </p>
          <button
            type="button"
            className="btn btn-sm"
            disabled={disabled}
            onClick={() => {
              reveal();
              void say(exercise.text);
            }}
          >
            Show hint
          </button>
        </div>
      ) : (
      <div className="card speak-card">
        <div className="speak-audio">
          <button
            type="button"
            className="speak-audio-btn"
            onClick={() => void say(exercise.text)}
            disabled={locked}
            aria-label="Play sentence"
          >
            <SpeakerIcon />
          </button>
          <button
            type="button"
            className="speak-audio-btn speak-audio-slow"
            onClick={() => void say(exercise.text, { slow: true })}
            disabled={locked}
            aria-label="Play sentence slowly"
          >
            <span aria-hidden="true">🐢</span>
          </button>
        </div>

        <div className="speak-target">
          <p className="sr-only" lang={course.speechLang}>
            {exercise.text}
          </p>
          <ul className={`speak-chips${spaceless ? ' is-spaceless' : ''}`} aria-hidden="true">
            {chips.map((w, i) => (
              <li
                key={i}
                className={`speak-chip${chipsScored ? (w.matched ? ' is-hit' : ' is-miss') : ''}`}
                lang={course.speechLang}
              >
                {w.word}
              </li>
            ))}
          </ul>
          {showRomaji && <p className="speak-romaji">{exercise.romanization}</p>}
          <p className="speak-translation">{exercise.translation}</p>
        </div>
      </div>
      )}

      <div className="speak-mic">
        <MicButton state={speech.state} onPress={pressMic} disabled={disabled} label="Tap to speak the sentence" />
        <p className={`speak-live${listening ? ' is-on' : ''}`} aria-hidden="true">
          {listening
            ? speech.interim || 'Listening…'
            : passed
              ? ''
              : speech.state === 'processing'
                ? 'Checking…'
                : revealed
                  ? 'Tap the mic and repeat'
                  : 'Tap the mic and say it'}
        </p>
      </div>

      {result && (
        <div className={`speak-result ${result.passed ? 'is-pass' : 'is-fail'}`}>
          <div className="speak-score">
            <span className="speak-score-num">{result.score}%</span>
            <div className="meter speak-meter" aria-hidden="true">
              <span style={{ width: `${result.score}%` }} />
            </div>
          </div>
          <p className="speak-heard">
            I heard: <strong lang={course.speechLang}>{result.heard ? `“${result.heard}”` : '…'}</strong>
          </p>
          {message && <p className="speak-message">{message}</p>}
          {!result.passed && fails > 0 && (
            <p className="speak-attempts muted">
              Attempt {fails}
              {fails < SKIP_AFTER ? ' — keep trying, you can do it!' : ''}
            </p>
          )}
        </div>
      )}

      {micError && (
        <div className="speak-error" role="alert">
          <p>{LISTEN_ERROR_MESSAGES[micError]}</p>
          {micError === 'not-allowed' && (
            <>
              <p className="speak-error-help">
                Click the lock or mic icon in the address bar, set Microphone to “Allow”, then reload the page.
              </p>
              {onDisableSpeaking && (
                <button type="button" className="btn btn-sm" onClick={onDisableSpeaking} disabled={locked}>
                  Can’t speak now
                </button>
              )}
            </>
          )}
        </div>
      )}

      <div className="speak-footer">
        {fails >= SKIP_AFTER && !passed && (
          <button type="button" className="btn btn-sm" onClick={skip} disabled={locked}>
            Skip for now
          </button>
        )}
        {onDisableSpeaking && (
          <button type="button" className="btn btn-ghost btn-sm speak-cant" onClick={onDisableSpeaking} disabled={disabled}>
            Can’t speak now
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
