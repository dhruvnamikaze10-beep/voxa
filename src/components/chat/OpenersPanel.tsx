import { useEffect, useId, useRef, useState } from 'react';
import type { Opener } from '../../data/personas';
import { LISTEN_ERROR_MESSAGES, listen, scorePronunciation, type ListenHandle } from '../../lib/speech';
import SpeakerButton from '../SpeakerButton';
import { ChevronIcon, MicIcon, StopIcon } from './ChatIcons';
import './OpenersPanel.css';

interface OpenersPanelProps {
  openers: Opener[];
  /** BCP-47 tag for speech recognition. */
  lang: string;
  spaceless: boolean;
  showRomanization: boolean;
  micSupported: boolean;
  open: boolean;
  onToggle: () => void;
  personaName: string;
  /** Sends the opener as the learner's chat message. Omit when chat is unavailable (no API key). */
  onSend?: (text: string) => void;
  sendDisabled?: boolean;
  /** Called each time the learner says an opener correctly. */
  onPassed: () => void;
}

type Practice =
  | { status: 'listening'; heard: string }
  | { status: 'passed'; heard: string }
  | { status: 'retry'; heard: string; score: number }
  | { status: 'error'; message: string };

/** "How to start a conversation": openers to hear, practise out loud and send. */
export default function OpenersPanel(props: OpenersPanelProps) {
  const { openers, lang, spaceless, showRomanization, micSupported, open, onToggle, personaName, onSend, sendDisabled, onPassed } = props;
  const regionId = useId();
  const [practice, setPractice] = useState<Record<number, Practice>>({});
  const handleRef = useRef<{ index: number; handle: ListenHandle } | null>(null);

  // Never leave the microphone running after leaving the screen.
  useEffect(
    () => () => {
      handleRef.current?.handle.abort();
      handleRef.current = null;
    },
    [],
  );

  const setOne = (index: number, value: Practice | null) =>
    setPractice((prev) => {
      const next = { ...prev };
      if (value) next[index] = value;
      else delete next[index];
      return next;
    });

  const practise = async (index: number) => {
    const current = handleRef.current;
    if (current) {
      // Tapping again while listening finishes the attempt early.
      if (current.index === index) {
        current.handle.stop();
        return;
      }
      current.handle.abort();
    }
    const opener = openers[index];
    setOne(index, { status: 'listening', heard: '' });
    const handle = listen(lang, {
      onInterim: (text) => setPractice((prev) => (prev[index]?.status === 'listening' ? { ...prev, [index]: { status: 'listening', heard: text } } : prev)),
    });
    handleRef.current = { index, handle };
    const outcome = await handle.result;
    if (handleRef.current?.handle === handle) handleRef.current = null;

    if (outcome.error === 'aborted') {
      setPractice((prev) => {
        if (prev[index]?.status !== 'listening') return prev;
        const next = { ...prev };
        delete next[index];
        return next;
      });
      return;
    }
    if (outcome.error || outcome.transcripts.length === 0) {
      setOne(index, { status: 'error', message: LISTEN_ERROR_MESSAGES[outcome.error ?? 'no-speech'] });
      return;
    }
    const result = scorePronunciation(outcome.transcripts, [opener.text], spaceless);
    if (result.passed) {
      setOne(index, { status: 'passed', heard: result.heard });
      onPassed();
    } else {
      setOne(index, { status: 'retry', heard: result.heard, score: result.score });
    }
  };

  return (
    <section className="chat-openers card" aria-label="How to start a conversation">
      <h2 className="chat-openers-heading">
        <button type="button" className="chat-openers-toggle" aria-expanded={open} aria-controls={regionId} onClick={onToggle}>
          <span className="chat-openers-title">
            <span aria-hidden="true">💬</span> How to start a conversation
          </span>
          <span className={`chat-openers-chevron${open ? ' is-open' : ''}`}>
            <ChevronIcon />
          </span>
        </button>
      </h2>

      <div id={regionId} hidden={!open}>
        <p className="chat-openers-intro muted">
          Easy, natural openers a native speaker would use. Listen, then say each one out loud until it turns green.
        </p>
        <ol className="chat-openers-list">
          {openers.map((opener, index) => {
            const p = practice[index];
            const listening = p?.status === 'listening';
            return (
              <li key={opener.text} className={`chat-opener${p?.status === 'passed' ? ' is-passed' : ''}`}>
                <div className="chat-opener-main">
                  <div className="chat-opener-text">
                    <p className="chat-opener-target" lang={lang}>
                      {opener.text}
                      {p?.status === 'passed' && (
                        <span className="chat-opener-check" role="img" aria-label="Said correctly">
                          ✓
                        </span>
                      )}
                    </p>
                    {showRomanization && opener.romanization && <p className="chat-opener-roman">{opener.romanization}</p>}
                    <p className="chat-opener-translation">{opener.translation}</p>
                    <p className="chat-opener-usage">
                      <span aria-hidden="true">👉 </span>
                      {opener.usage}
                    </p>
                  </div>
                  <div className="chat-opener-actions">
                    <SpeakerButton text={opener.text} />
                    <button
                      type="button"
                      className={`chat-opener-mic${listening ? ' is-listening' : ''}`}
                      onClick={() => void practise(index)}
                      disabled={!micSupported}
                      title={micSupported ? undefined : LISTEN_ERROR_MESSAGES.unsupported}
                      aria-label={listening ? 'Stop listening' : `Practise saying: ${opener.text}`}
                    >
                      {listening ? <StopIcon /> : <MicIcon />}
                    </button>
                  </div>
                </div>

                <div className="chat-opener-feedback" aria-live="polite">
                  {listening && <p className="chat-opener-heard">{p.heard ? `“${p.heard}”` : 'Listening… say it now'}</p>}
                  {p?.status === 'passed' && <p className="chat-opener-ok">Great pronunciation! You said it.</p>}
                  {p?.status === 'retry' && (
                    <p className="chat-opener-retry">
                      I heard <strong lang={lang}>“{p.heard}”</strong> ({p.score}%). Listen once more and try again.
                    </p>
                  )}
                  {p?.status === 'error' && <p className="chat-opener-retry">{p.message}</p>}
                </div>

                {onSend && (
                  <button type="button" className="btn btn-sm chat-opener-send" onClick={() => onSend(opener.text)} disabled={sendDisabled}>
                    Say it to {personaName}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
