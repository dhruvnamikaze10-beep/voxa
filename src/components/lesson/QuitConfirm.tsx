import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import './QuitConfirm.css';

interface QuitConfirmProps {
  /** Practice sessions get gentler copy. */
  isLesson: boolean;
  onStay: () => void;
  onQuit: () => void;
}

export default function QuitConfirm({ isLesson, onStay, onQuit }: QuitConfirmProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStay]);

  return (
    <div className="overlay" onClick={onStay}>
      <div
        ref={dialogRef}
        className="modal qc"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="qc-title"
        aria-describedby="qc-body"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="qc-emoji" aria-hidden="true">
          🦜
        </div>
        <h2 id="qc-title">Wait, don't go yet!</h2>
        <p id="qc-body" className="qc-body">
          {isLesson
            ? "You're doing great. If you quit now, you'll lose your progress in this lesson."
            : "If you quit now, this practice session won't count."}
        </p>
        <div className="qc-actions">
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onStay} autoFocus>
            Keep learning
          </button>
          <button type="button" className="btn btn-ghost btn-block qc-quit" onClick={onQuit}>
            End session
          </button>
        </div>
      </div>
    </div>
  );
}
