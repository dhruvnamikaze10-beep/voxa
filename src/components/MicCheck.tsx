import { useEffect, useState } from 'react';
import { useSpeechInput, type SpeechInputState } from '../hooks/useSpeechInput';
import { playSfx } from '../lib/sfx';
import {
  isRecognitionSupported,
  LISTEN_ERROR_MESSAGES,
  requestMicPermission,
  scorePronunciation,
  speak,
  stopSpeaking,
  type ListenErrorCode,
  type PronunciationScore,
} from '../lib/speech';
import './MicCheck.css';

// ─── Shared voice UI bits (also used by SpeakExercise and TalkPage) ─────────

export function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
      <rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" strokeLinejoin="round" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export interface MicButtonProps {
  state: SpeechInputState;
  /** Called on click / Space / Enter: start when idle, stop when listening. */
  onPress: () => void;
  disabled?: boolean;
  size?: 'md' | 'lg';
  /** Accessible label when idle (default "Tap to speak"). */
  label?: string;
}

/** Big round microphone button with a pulse ring while listening. */
export function MicButton({ state, onPress, disabled, size = 'lg', label = 'Tap to speak' }: MicButtonProps) {
  const listening = state === 'listening';
  const processing = state === 'processing';
  const name = listening ? 'Stop listening' : processing ? 'Checking what you said' : label;
  return (
    <button
      type="button"
      className={`mic-btn mic-btn-${size}${listening ? ' is-listening' : ''}${processing ? ' is-processing' : ''}`}
      onClick={onPress}
      disabled={disabled || processing}
      aria-label={name}
      aria-pressed={listening}
    >
      {processing ? <span className="mic-spinner" aria-hidden="true" /> : <MicIcon />}
    </button>
  );
}

// ─── Mic check card ──────────────────────────────────────────────────────────

type Step = 'intro' | 'requesting' | 'ready' | 'passed';

export default function MicCheck(props: { lang: string; sample: string; onDone?: (ok: boolean) => void }) {
  const { lang, sample, onDone } = props;
  const supported = isRecognitionSupported();
  const speech = useSpeechInput(lang);
  const [step, setStep] = useState<Step>('intro');
  const [problem, setProblem] = useState<ListenErrorCode | null>(null);
  const [result, setResult] = useState<PronunciationScore | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const spaceless = lang.toLowerCase().startsWith('ja');

  useEffect(() => () => stopSpeaking(), []);

  if (!supported) {
    return (
      <section className="card mic-card" aria-labelledby="mic-check-title">
        <div className="mic-head">
          <span className="mic-emoji" aria-hidden="true">🎙️</span>
          <h3 id="mic-check-title">Microphone check</h3>
        </div>
        <p className="mic-note mic-note-warn" role="note">
          {LISTEN_ERROR_MESSAGES.unsupported} You can still learn: speaking exercises will be replaced by typing and listening.
        </p>
      </section>
    );
  }

  async function allowMic() {
    setStep('requesting');
    setProblem(null);
    const res = await requestMicPermission();
    if (res === 'granted') {
      setStep('ready');
      setAnnouncement('Microphone ready. Listen, then say the phrase.');
      void speak(sample, lang);
      return;
    }
    setStep('intro');
    const code: ListenErrorCode = res === 'denied' ? 'not-allowed' : 'audio-capture';
    setProblem(code);
    setAnnouncement(LISTEN_ERROR_MESSAGES[code]);
  }

  async function pressMic() {
    if (speech.state === 'listening') {
      speech.stop();
      return;
    }
    setProblem(null);
    setResult(null);
    const outcome = await speech.start();
    if (outcome.error) {
      if (outcome.error === 'aborted') return;
      setProblem(outcome.error);
      setAnnouncement(LISTEN_ERROR_MESSAGES[outcome.error]);
      return;
    }
    const score = scorePronunciation(outcome.transcripts, [sample], spaceless);
    setResult(score);
    if (score.passed) {
      playSfx('correct');
      setStep('passed');
      setAnnouncement(`Great, your microphone works! Score ${score.score} percent.`);
      onDone?.(true);
    } else {
      playSfx('wrong');
      setAnnouncement(`I heard: ${score.heard || 'nothing clear'}. Listen and try again.`);
    }
  }

  return (
    <section className="card mic-card" aria-labelledby="mic-check-title">
      <div className="mic-head">
        <span className="mic-emoji" aria-hidden="true">{step === 'passed' ? '✅' : '🎙️'}</span>
        <h3 id="mic-check-title">Microphone check</h3>
      </div>

      {step === 'intro' || step === 'requesting' ? (
        <div className="stack mic-body">
          <p className="mic-text">
            Voxa listens while you speak so you can practise out loud. Your browser will ask to use the microphone —
            audio is only used for recognising your speech.
          </p>
          <button type="button" className="btn btn-primary btn-block" onClick={allowMic} disabled={step === 'requesting'}>
            {step === 'requesting' ? 'Waiting for permission…' : 'Allow microphone'}
          </button>
        </div>
      ) : (
        <div className="stack mic-body">
          <p className="mic-text">{step === 'passed' ? 'You sound great. Speaking exercises are ready!' : 'Listen, then say this:'}</p>
          <div className="mic-sample">
            <button
              type="button"
              className="icon-btn mic-speaker"
              onClick={() => void speak(sample, lang)}
              aria-label={`Play "${sample}"`}
            >
              <SpeakerIcon />
            </button>
            <span className="mic-sample-text" lang={lang}>
              {sample}
            </span>
          </div>

          {step === 'ready' && (
            <div className="mic-action">
              <MicButton state={speech.state} onPress={pressMic} size="md" label={`Say "${sample}"`} />
              <p className="mic-live" aria-hidden="true">
                {speech.state === 'listening' ? speech.interim || 'Listening…' : 'Tap the mic and speak'}
              </p>
            </div>
          )}

          {result && (
            <p className={`mic-result ${result.passed ? 'is-pass' : 'is-fail'}`}>
              <strong>{result.passed ? 'Passed' : 'Not quite'}</strong> · {result.score}%
              {result.heard ? <> · I heard “{result.heard}”</> : null}
            </p>
          )}
        </div>
      )}

      {problem && (
        <p className="mic-note mic-note-warn" role="alert">
          {LISTEN_ERROR_MESSAGES[problem]}
        </p>
      )}

      {onDone && step !== 'passed' && (problem || (result && !result.passed)) && (
        <button type="button" className="btn btn-ghost btn-sm mic-skip" onClick={() => onDone(false)}>
          Skip mic check
        </button>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
