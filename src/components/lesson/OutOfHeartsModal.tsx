import { useRef } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useAppState } from '../../store/AppStore';
import { msToNextHeart } from '../../store/selectors';
import { PRICES } from '../../store/state';
import { formatDuration } from '../../lib/date';
import { useNow } from '../../hooks/useNow';
import './OutOfHeartsModal.css';

interface OutOfHeartsModalProps {
  /** True before the lesson has started (copy changes slightly). */
  beforeStart: boolean;
  /** Turn hearts off and carry on with the lesson. */
  onUnlimited: () => void;
  onRefill: () => void;
  onPractice: () => void;
  onQuit: () => void;
}

export default function OutOfHeartsModal({ beforeStart, onUnlimited, onRefill, onPractice, onQuit }: OutOfHeartsModalProps) {
  const state = useAppState();
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef);
  const now = useNow(1000);
  const wait = msToNextHeart(state, now);
  const canAfford = state.gems >= PRICES.refillHearts;

  return (
    <div className="overlay">
      <div ref={dialogRef} className="modal ooh" role="alertdialog" aria-modal="true" aria-labelledby="ooh-title" aria-describedby="ooh-body">
        <div className="ooh-heart" aria-hidden="true">
          💔
        </div>
        <h2 id="ooh-title">You ran out of hearts</h2>
        <p id="ooh-body" className="ooh-body">
          {beforeStart ? 'You need at least one heart to start a lesson. ' : 'Mistakes cost hearts. '}
          Turn hearts off to keep learning, practise to earn one back, or refill.
          {wait != null && (
            <>
              {' '}
              Next free heart in <strong>{formatDuration(wait)}</strong>.
            </>
          )}
        </p>
        <div className="ooh-actions">
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onUnlimited} autoFocus>
            Keep going without hearts
          </button>
          <button type="button" className="btn btn-accent btn-block" onClick={onRefill} disabled={!canAfford}>
            <span aria-hidden="true">❤️</span> Refill hearts
            <span className="ooh-price">
              <span aria-hidden="true">💎</span> {PRICES.refillHearts}
            </span>
          </button>
          {!canAfford && (
            <p className="ooh-hint">
              You have {state.gems} gems — not enough for a refill.
            </p>
          )}
          <button type="button" className="btn btn-block" onClick={onPractice}>
            Practise to earn hearts
          </button>
          <button type="button" className="btn btn-ghost btn-block" onClick={onQuit}>
            {beforeStart ? 'Back' : 'Quit lesson'}
          </button>
        </div>
        <p className="ooh-hint">You can turn hearts back on in Settings.</p>
      </div>
    </div>
  );
}
