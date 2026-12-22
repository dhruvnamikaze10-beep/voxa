import { useEffect, useRef } from 'react';
import { getAchievement } from '../data/achievements';
import { playSfx } from '../lib/sfx';
import { useAppState, useDispatch } from '../store/AppStore';
import './AchievementToasts.css';

const TOAST_MS = 3500;

/** Announces newly unlocked achievements one at a time. Lives outside the shell so it shows during lessons too. */
export default function AchievementToasts() {
  const { pendingToasts } = useAppState();
  const dispatch = useDispatch();
  const id = pendingToasts[0];
  const played = useRef<string | null>(null);

  useEffect(() => {
    if (!id) return;
    if (!getAchievement(id)) {
      dispatch({ type: 'dismiss-toast', id });
      return;
    }
    if (played.current !== id) {
      played.current = id;
      playSfx('unlock');
    }
    const t = setTimeout(() => dispatch({ type: 'dismiss-toast', id }), TOAST_MS);
    return () => clearTimeout(t);
  }, [id, dispatch]);

  if (!id) return null;
  const a = getAchievement(id);
  if (!a) return null;

  return (
    <div className="achtoast-region" role="status" aria-live="polite">
      <button
        key={id}
        type="button"
        className="achtoast"
        onClick={() => dispatch({ type: 'dismiss-toast', id })}
        aria-label={`Achievement unlocked: ${a.title}. ${a.description}. Dismiss`}
      >
        <span className="achtoast-icon" aria-hidden="true">
          {a.icon}
        </span>
        <span className="achtoast-text" aria-hidden="true">
          <span className="achtoast-kicker">Achievement unlocked</span>
          <span className="achtoast-title">{a.title}</span>
        </span>
      </button>
    </div>
  );
}
