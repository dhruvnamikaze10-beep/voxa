import type { ClipVoice } from '../../lib/clipKey';
import type { ExerciseResult } from '../../types';
import SpeakerButton from '../SpeakerButton';
import './FeedbackFooter.css';

interface FeedbackFooterProps {
  /** Graded result, or null while the learner is answering. */
  result: ExerciseResult | null;
  /** Show the Check button (false for self-graded exercises). */
  showCheck: boolean;
  canCheck: boolean;
  /** Headline used when the answer is correct (e.g. "Nice!"). */
  praise: string;
  /** Target-language correct answer that can be replayed, if any. */
  speakAnswer?: string;
  /** Recordings for `speakAnswer` ('letter' in alphabet lessons). */
  speakVoice?: ClipVoice;
  lang: string;
  onCheck: () => void;
  onContinue: () => void;
  /** Label of the check button (teaching cards say "Continue"). */
  checkLabel?: string;
}

export default function FeedbackFooter({ result, showCheck, canCheck, praise, speakAnswer, lang, onCheck, onContinue, checkLabel = 'Check', speakVoice }: FeedbackFooterProps) {
  if (!result) {
    return (
      <footer className="ff">
        <div className="ff-inner">
          {showCheck ? (
            <button type="button" className="btn btn-primary btn-lg ff-action" disabled={!canCheck} onClick={onCheck}>
              {checkLabel}
            </button>
          ) : (
            <span className="ff-spacer" aria-hidden="true" />
          )}
        </div>
      </footer>
    );
  }

  const tone = result.skipped ? 'skip' : result.correct ? 'correct' : 'wrong';
  const showAnswer = !result.correct && !result.skipped && result.correctAnswer;
  const icon = tone === 'correct' ? '✓' : tone === 'wrong' ? '✕' : '↻';
  const title =
    tone === 'correct' ? praise : tone === 'wrong' ? (showAnswer ? 'Correct solution:' : 'Not quite') : "No problem — we'll come back to it";

  return (
    <footer className={`ff ff-${tone}`}>
      <div className="ff-inner ff-feedback" role="status" aria-live="assertive">
        <div className="ff-message">
          <span className="ff-icon" aria-hidden="true">
            {icon}
          </span>
          <div className="ff-text">
            <h2 className="ff-title">{title}</h2>
            {showAnswer && (
              <p className="ff-answer">
                {speakAnswer && <SpeakerButton text={speakAnswer} voice={speakVoice} />}
                <span lang={speakAnswer ? lang : undefined}>{result.correctAnswer}</span>
              </p>
            )}
            {result.note && <p className="ff-note">{result.note}</p>}
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-lg ff-action ${tone === 'wrong' ? 'btn-danger' : tone === 'correct' ? 'btn-correct' : 'btn-primary'}`}
          onClick={onContinue}
          autoFocus
        >
          {tone === 'wrong' ? 'Got it' : 'Continue'}
        </button>
      </div>
    </footer>
  );
}
