import { useEffect, useRef, useState } from 'react';
import type { AiPhrase, AiReply } from '../../lib/ai';
import { AI_MODELS } from '../../lib/aiModels';
import { LISTEN_ERROR_MESSAGES, PASS_SCORE, listen, scorePronunciation, type ListenHandle } from '../../lib/speech';
import SpeakerButton from '../SpeakerButton';
import { MicIcon, StopIcon } from './ChatIcons';
import './ChatBubbles.css';

/** "claude-opus-5" → "Claude Opus 5", "claude-opus-4-8" → "Claude Opus 4.8". */
function modelName(id: string): string {
  const known = AI_MODELS.find((m) => m.id === id);
  if (known) return known.label.replace(/ \(.*\)$/, '');
  const parts = id.replace(/^claude-/, '').split('-');
  const words = parts.filter((p) => !/^\d+$/.test(p)).map((w) => w[0].toUpperCase() + w.slice(1));
  const version = parts.filter((p) => /^\d+$/.test(p) && p.length < 4).join('.');
  return ['Claude', ...words, version].filter(Boolean).join(' ');
}

// ─── Persona message ─────────────────────────────────────────────────────────

interface PersonaBubbleProps {
  avatar: string;
  name: string;
  text: string;
  data?: AiReply;
  lang: string;
  showRomanization: boolean;
  /** Model that answered when it wasn't the one chosen in Settings (a refusal fallback). */
  servedBy?: string;
  translationShown: boolean;
  onToggleTranslation: () => void;
}

export function PersonaBubble({ avatar, name, text, data, lang, showRomanization, servedBy, translationShown, onToggleTranslation }: PersonaBubbleProps) {
  const romanization = data?.romanization.trim();
  const tip = data?.tip.trim();
  return (
    <div className="chat-msg chat-msg-persona">
      <span className="chat-msg-avatar" aria-hidden="true">
        {avatar}
      </span>
      <div className="chat-msg-col">
        <div className="chat-bubble chat-bubble-persona">
          <span className="sr-only">{name} says: </span>
          <div className="chat-bubble-row">
            <p className="chat-bubble-text" lang={lang}>
              {text}
            </p>
            <SpeakerButton text={text} />
          </div>
          {showRomanization && romanization && <p className="chat-bubble-roman">{romanization}</p>}
          {data?.translation && (
            <>
              <button type="button" className="chat-bubble-translate" aria-expanded={translationShown} onClick={onToggleTranslation}>
                {translationShown ? 'Hide translation' : 'Show translation'}
              </button>
              {translationShown && <p className="chat-bubble-translation">{data.translation}</p>}
            </>
          )}
        </div>
        {tip && (
          <p className="chat-tip">
            <span aria-hidden="true">💡 </span>
            <span className="sr-only">Tip: </span>
            {tip}
          </p>
        )}
        {servedBy && (
          <p className="chat-servedby">
            Answered by {modelName(servedBy)}, the backup model
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Learner message (+ correction card) ─────────────────────────────────────

interface LearnerBubbleProps {
  text: string;
  viaMic?: boolean;
  correction?: AiReply['correction'];
  lang: string;
}

export function LearnerBubble({ text, viaMic, correction, lang }: LearnerBubbleProps) {
  const fix = correction?.hasMistake && correction.corrected.trim() ? correction : null;
  return (
    <div className="chat-msg chat-msg-learner">
      <div className="chat-msg-col">
        <div className="chat-bubble chat-bubble-learner">
          <span className="sr-only">You said: </span>
          <p className="chat-bubble-text">{text}</p>
          {viaMic && (
            <span className="chat-bubble-via">
              <span aria-hidden="true">🎤</span> spoken
            </span>
          )}
        </div>
        {fix && (
          <div className="chat-correction">
            <div className="chat-correction-row">
              <p className="chat-correction-text">
                <span className="chat-correction-label">More natural:</span>{' '}
                <strong lang={lang}>{fix.corrected}</strong>
              </p>
              <SpeakerButton text={fix.corrected} />
            </div>
            {fix.explanation && <p className="chat-correction-why">{fix.explanation}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Typing indicator ────────────────────────────────────────────────────────

export function TypingIndicator({ avatar, name }: { avatar: string; name: string }) {
  return (
    <div className="chat-msg chat-msg-persona">
      <span className="chat-msg-avatar" aria-hidden="true">
        {avatar}
      </span>
      <div className="chat-typing">
        <span className="chat-typing-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="chat-typing-label">{name} is typing…</span>
      </div>
    </div>
  );
}

// ─── Suggestion chips ────────────────────────────────────────────────────────

interface SuggestionChipsProps {
  suggestions: AiPhrase[];
  lang: string;
  spaceless: boolean;
  showRomanization: boolean;
  micSupported: boolean;
  disabled: boolean;
  /** Put the suggestion in the input box. */
  onPick: (text: string) => void;
  /** The learner said the suggestion well enough: send it. */
  onSpoken: (text: string) => void;
}

type ChipPractice = { index: number; status: 'listening'; heard: string } | { index: number; status: 'retry'; message: string };

export function SuggestionChips({ suggestions, lang, spaceless, showRomanization, micSupported, disabled, onPick, onSpoken }: SuggestionChipsProps) {
  const [practice, setPractice] = useState<ChipPractice | null>(null);
  const handleRef = useRef<ListenHandle | null>(null);

  useEffect(
    () => () => {
      handleRef.current?.abort();
      handleRef.current = null;
    },
    [],
  );

  const sayIt = async (index: number) => {
    if (handleRef.current) {
      const wasThis = practice?.index === index && practice.status === 'listening';
      if (wasThis) {
        handleRef.current.stop();
        return;
      }
      handleRef.current.abort();
    }
    const phrase = suggestions[index];
    setPractice({ index, status: 'listening', heard: '' });
    const handle = listen(lang, {
      onInterim: (heard) => setPractice((p) => (p?.index === index && p.status === 'listening' ? { ...p, heard } : p)),
    });
    handleRef.current = handle;
    const outcome = await handle.result;
    if (handleRef.current !== handle) return; // superseded or unmounted
    handleRef.current = null;
    if (outcome.error === 'aborted') {
      setPractice(null);
      return;
    }
    if (outcome.error || outcome.transcripts.length === 0) {
      setPractice({ index, status: 'retry', message: LISTEN_ERROR_MESSAGES[outcome.error ?? 'no-speech'] });
      return;
    }
    const result = scorePronunciation(outcome.transcripts, [phrase.text], spaceless);
    if (result.score >= PASS_SCORE) {
      setPractice(null);
      onSpoken(phrase.text);
    } else {
      setPractice({ index, status: 'retry', message: `I heard “${result.heard}” (${result.score}%). Try once more!` });
    }
  };

  if (suggestions.length === 0) return null;

  return (
    <div className="chat-suggestions">
      <p className="chat-suggestions-label">Ideas for your reply</p>
      <ul className="chat-suggestions-list">
        {suggestions.map((s, index) => {
          const listening = practice?.index === index && practice.status === 'listening';
          return (
            <li key={`${index}-${s.text}`} className={`chat-chip${listening ? ' is-listening' : ''}`}>
              <button type="button" className="chat-chip-main" onClick={() => onPick(s.text)} disabled={disabled}>
                <span className="chat-chip-text" lang={lang}>
                  {s.text}
                </span>
                {showRomanization && s.romanization.trim() && <span className="chat-chip-roman">{s.romanization}</span>}
                <span className="chat-chip-translation">{s.translation}</span>
              </button>
              <button
                type="button"
                className="chat-chip-mic"
                onClick={() => void sayIt(index)}
                disabled={disabled || !micSupported}
                title={micSupported ? undefined : LISTEN_ERROR_MESSAGES.unsupported}
                aria-label={listening ? 'Stop listening' : `Say it out loud: ${s.text}`}
              >
                {listening ? <StopIcon /> : <MicIcon />}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="chat-suggestions-feedback" aria-live="polite">
        {practice?.status === 'listening' && <p className="chat-suggestions-heard">{practice.heard ? `“${practice.heard}”` : 'Listening… say it now'}</p>}
        {practice?.status === 'retry' && <p className="chat-suggestions-retry">{practice.message}</p>}
      </div>
    </div>
  );
}
