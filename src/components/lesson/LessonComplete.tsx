import type { SessionMode } from '../../types';
import { useAppState } from '../../store/AppStore';
import { dailyGoalProgress, displayStreak, xpToday } from '../../store/selectors';
import { sessionXp } from '../../store/state';
import { formatDuration } from '../../lib/date';
import ProgressBar from '../ProgressBar';
import { SpeakerIcon } from '../MicCheck';
import { useVoice } from '../../hooks/useVoice';
import type { ClipVoice } from '../../lib/clipKey';
import './LessonComplete.css';

interface LessonCompleteProps {
  mode: SessionMode;
  mistakes: number;
  /** 0–1 */
  accuracy: number;
  seconds: number;
  /** Items the learner got wrong at least once, to review before leaving. */
  missed?: MissedItem[];
  onContinue: () => void;
}

export interface MissedItem {
  id: string;
  /** Recordings to replay it with ('letter' for alphabet letters). */
  voice?: ClipVoice;
  text: string;
  translation: string;
  romanization?: string;
}

const TITLES: Record<SessionMode, string> = {
  lesson: 'Lesson complete!',
  'unit-review': 'Unit review passed!',
  review: 'Review complete!',
  speak: 'Great speaking!',
  listen: 'Sharp ears!',
};

export default function LessonComplete({ mode, mistakes, accuracy, seconds, missed = [], onContinue }: LessonCompleteProps) {
  const state = useAppState();
  const { say } = useVoice();
  const showRoman = state.settings.showRomanization;
  const xp = sessionXp(mode, mistakes);
  const lessonLike = mode === 'lesson' || mode === 'unit-review';
  const perfect = mistakes === 0;
  const gems = lessonLike ? 10 + (perfect ? 5 : 0) : 5;
  const streak = displayStreak(state);
  const today = xpToday(state);
  const goal = dailyGoalProgress(state);
  const pct = Math.round(accuracy * 100);

  return (
    <main className="lc">
      <div className="lc-body">
        <div className="lc-hero" aria-hidden="true">
          <span className="lc-confetti lc-c1">✦</span>
          <span className="lc-confetti lc-c2">●</span>
          <span className="lc-confetti lc-c3">▲</span>
          <span className="lc-confetti lc-c4">✦</span>
          <span className="lc-trophy">{perfect && lessonLike ? '🏆' : '🎉'}</span>
        </div>
        <h1 className="lc-title">{perfect && lessonLike ? 'Perfect lesson!' : TITLES[mode]}</h1>
        <p className="lc-sub">
          {perfect ? 'Not a single mistake. Brilliant work.' : 'Every mistake is a step forward. Keep it up!'}
        </p>

        <ul className="lc-stats">
          <li className="lc-stat lc-stat-xp">
            <span className="lc-stat-label">Total XP</span>
            <span className="lc-stat-value">
              <span aria-hidden="true">⚡</span> {xp}
            </span>
          </li>
          <li className="lc-stat lc-stat-acc">
            <span className="lc-stat-label">{pct >= 90 ? 'Amazing' : pct >= 70 ? 'Good' : 'Accuracy'}</span>
            <span className="lc-stat-value">
              <span aria-hidden="true">🎯</span> {pct}%
            </span>
          </li>
          <li className="lc-stat lc-stat-time">
            <span className="lc-stat-label">Time</span>
            <span className="lc-stat-value">
              <span aria-hidden="true">⏱️</span> {formatDuration(seconds * 1000)}
            </span>
          </li>
        </ul>

        <div className="lc-extras">
          <div className="lc-row">
            <span className="lc-row-icon" aria-hidden="true">
              🔥
            </span>
            <span className="lc-row-text">
              <strong>{streak} day streak</strong>
              <span className="muted">{streak > 1 ? 'Come back tomorrow to keep it going.' : 'Your streak starts today!'}</span>
            </span>
          </div>
          <div className="lc-row">
            <span className="lc-row-icon" aria-hidden="true">
              🎯
            </span>
            <span className="lc-row-text lc-goal">
              <span className="lc-goal-head">
                <strong>Daily goal</strong>
                <span className="muted">
                  {Math.min(today, state.dailyGoal)}/{state.dailyGoal} XP
                </span>
              </span>
              <ProgressBar value={goal} color="var(--accent)" />
            </span>
          </div>
          <div className="lc-chips">
            <span className="chip">
              <span aria-hidden="true">💎</span> +{gems} gems
            </span>
          </div>
        </div>

        {missed.length > 0 && (
          <section className="lc-missed" aria-labelledby="lc-missed-title">
            <h2 id="lc-missed-title" className="lc-missed-title">
              Review your mistakes
            </h2>
            <ul className="lc-missed-list">
              {missed.map((m) => (
                <li key={m.id}>
                  <button type="button" className="lc-missed-item" onClick={() => void say(m.text, { voice: m.voice })}>
                    <span className="lc-missed-play" aria-hidden="true">
                      <SpeakerIcon />
                    </span>
                    <span className="lc-missed-text">
                      <span className="lc-missed-target">{m.text}</span>
                      {showRoman && m.romanization && <span className="lc-missed-roman">{m.romanization}</span>}
                      <span className="lc-missed-en">{m.translation}</span>
                    </span>
                    <span className="sr-only">Play</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <footer className="lc-footer">
        <button type="button" className="btn btn-primary btn-lg lc-continue" onClick={onContinue} autoFocus>
          Continue
        </button>
      </footer>
    </main>
  );
}
