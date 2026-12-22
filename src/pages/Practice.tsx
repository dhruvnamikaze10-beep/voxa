import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import SpeakerButton from '../components/SpeakerButton';
import { useNow } from '../hooks/useNow';
import { findNode, getItemIndex, learnedItemIds, nodeStatus } from '../lib/course';
import { isRecognitionSupported } from '../lib/speech';
import { strength } from '../lib/srs';
import MemoryCard from '../components/MemoryCard';
import { getExtras } from '../data/extras';
import { isRecordingSupported } from '../lib/recorder';
import { storyUnlocked } from '../lib/drills';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import { dueReviews, speakingAvailable } from '../store/selectors';
import type { Word } from '../types';
import './Practice.css';

function clockTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function PracticeCard(props: {
  icon: string;
  title: string;
  text: string;
  to: string;
  disabledReason?: ReactNode;
  badge?: string;
}) {
  const disabled = props.disabledReason != null;
  const body = (
    <>
      <span className="practice-card-icon" aria-hidden="true">
        {props.icon}
      </span>
      <span className="practice-card-text">
        <span className="practice-card-title">
          {props.title}
          {props.badge && <span className="chip practice-card-badge">{props.badge}</span>}
        </span>
        <span className="practice-card-desc">{props.text}</span>
      </span>
      {!disabled && (
        <span className="practice-card-go" aria-hidden="true">
          ›
        </span>
      )}
    </>
  );
  return (
    <li className="practice-card-item">
      {disabled ? (
        <div className="practice-card is-disabled" aria-disabled="true">
          {body}
        </div>
      ) : (
        <Link to={props.to} className="practice-card">
          {body}
        </Link>
      )}
      {disabled && <div className="practice-card-reason">{props.disabledReason}</div>}
    </li>
  );
}

export default function Practice() {
  const state = useAppState();
  const dispatch = useDispatch();
  const active = useActiveCourse();
  const now = useNow(30_000);
  if (!active) return null;

  const { course, progress } = active;
  const learned = learnedItemIds(course, progress.completed);
  const hasLessons = learned.words.length > 0;
  const due = dueReviews(course, progress, now);
  const showRoman = state.settings.showRomanization;
  const noLessonsHint = 'Finish your first lesson to unlock this.';

  let speakReason: ReactNode = null;
  if (!hasLessons) speakReason = noLessonsHint;
  else if (!speakingAvailable(state, now)) {
    if (!isRecognitionSupported())
      speakReason = "This browser can't recognise speech. Try Chrome, Edge or Safari.";
    else if (!state.settings.speakingEnabled)
      speakReason = (
        <>
          Speaking exercises are turned off. <Link to="/settings">Turn them on in Settings</Link>
        </>
      );
    else
      speakReason = (
        <>
          Speaking is paused until {clockTime(state.settings.speakingPausedUntil)}.{' '}
          <button
            type="button"
            className="practice-inline-btn"
            onClick={() => dispatch({ type: 'update-settings', patch: { speakingPausedUntil: 0 } })}
          >
            Resume now
          </button>
        </>
      );
  }

  const talks = course.units
    .map((unit, ui) => ({ unit, ui, id: `${unit.id}:talk` }))
    .filter(({ id }) => findNode(course, id) && nodeStatus(course, progress.completed, id) !== 'locked');

  const extras = getExtras(course.id);
  const storiesOpen = extras.stories.filter((s) => storyUnlocked(course, s, progress.completed)).length;
  const storiesUnread = extras.stories.filter((s) => storyUnlocked(course, s, progress.completed) && !progress.stories[s.id]).length;
  const soundsNew = extras.sounds.filter((c) => !progress.sounds[c.id]).length;

  const index = getItemIndex(course);
  const weakest = learned.words
    .map((id) => index.words.get(id))
    .filter((w): w is Word => !!w)
    .map((w) => ({ w, s: strength(progress.srs[w.id], now) }))
    .sort((a, b) => a.s - b.s)
    .slice(0, 12);

  return (
    <div className="practice stack">
      <header className="practice-head">
        <h1 className="practice-title">Practice</h1>
        <p className="muted">Strengthen what you've learned.{!state.settings.unlimitedHearts && ' Practice sessions earn a heart back.'}</p>
      </header>

      {hasLessons && <MemoryCard progress={progress} now={now} />}

      <ul className="practice-cards">
        <PracticeCard
          icon="🧠"
          title="Smart review"
          badge={hasLessons && due > 0 ? `${due} due` : undefined}
          text={due > 0 ? 'Review the words you are about to forget.' : 'Mix of your weakest words and phrases.'}
          to="/practice/review"
          disabledReason={hasLessons ? undefined : noLessonsHint}
        />
        <PracticeCard
          icon="🎙️"
          title="Pronunciation drill"
          text="Say words and phrases out loud until the coach understands you."
          to="/practice/speak"
          disabledReason={speakReason}
        />
        <PracticeCard
          icon="🎧"
          title="Listening practice"
          text="Train your ear: listen and build what you hear."
          to="/practice/listen"
          disabledReason={hasLessons ? undefined : noLessonsHint}
        />
        <PracticeCard
          icon="👂"
          title="Sound training"
          badge={soundsNew > 0 ? `${soundsNew} new` : undefined}
          text="Learn to hear the sounds that are easy to mix up, with several different voices."
          to="/sounds"
        />
        <PracticeCard
          icon="🗣️"
          title="Shadowing"
          text="Copy native speakers line by line and compare your melody with theirs."
          to="/shadow"
          disabledReason={
            !hasLessons ? noLessonsHint : isRecordingSupported() ? undefined : 'This device can’t record audio here.'
          }
        />
        <PracticeCard
          icon="📚"
          title="Stories"
          badge={storiesUnread > 0 ? `${storiesUnread} new` : undefined}
          text="Listen while you read short stories made from words you know."
          to="/stories"
          disabledReason={storiesOpen > 0 ? undefined : noLessonsHint}
        />
      </ul>

      <section className="card practice-section" aria-labelledby="practice-talks">
        <h2 id="practice-talks" className="practice-h2">
          Conversations
        </h2>
        {talks.length === 0 ? (
          <p className="muted">Finish the lessons of Unit 1 to unlock your first voice conversation.</p>
        ) : (
          <ul className="practice-list">
            {talks.map(({ unit, ui, id }) => (
              <li key={unit.id}>
                <Link to={`/talk/${unit.id}`} className="practice-talk">
                  <span className="practice-talk-icon" aria-hidden="true">
                    💬
                  </span>
                  <span className="practice-talk-text">
                    <span className="practice-talk-title">{unit.dialogue.title}</span>
                    <span className="practice-talk-scene">
                      Unit {ui + 1} · {unit.dialogue.scene}
                    </span>
                  </span>
                  {progress.completed[id] && (
                    <span className="practice-talk-done" aria-label="Completed">
                      ✓
                    </span>
                  )}
                </Link>
                {progress.completed[id] && extras.missions[unit.id] && (
                  <div className="practice-mission">
                    <p className="practice-mission-cando">
                      <span aria-hidden="true">🎯</span> {extras.missions[unit.id].canDo}
                      {progress.missions[unit.id] !== undefined && (
                        <span className="practice-mission-best"> · best {Math.round(progress.missions[unit.id] * 100)}% from memory</span>
                      )}
                    </p>
                    <div className="practice-mission-actions">
                      <Link to={`/talk/${unit.id}?mode=mission`} className="btn btn-sm">
                        Mission from memory
                      </Link>
                      {state.settings.aiApiKey.trim() && (
                        <Link to={`/chat?mission=${unit.id}`} className="btn btn-sm">
                          Free chat with AI
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card practice-section" aria-labelledby="practice-weak">
        <h2 id="practice-weak" className="practice-h2">
          Words to strengthen
        </h2>
        {weakest.length === 0 ? (
          <p className="muted">Words you learn will appear here, weakest first.</p>
        ) : (
          <ul className="practice-list">
            {weakest.map(({ w, s }) => (
              <li key={w.id} className="practice-word">
                <span className="practice-word-emoji" aria-hidden="true">
                  {w.emoji ?? '•'}
                </span>
                <span className="practice-word-text">
                  <span className="practice-word-target" lang={course.speechLang}>
                    {w.text}
                  </span>
                  {showRoman && w.romanization && <span className="practice-word-roman">{w.romanization}</span>}
                  <span className="practice-word-en">{w.translation}</span>
                </span>
                <div
                  className="meter practice-word-meter"
                  role="meter"
                  aria-label={`Strength of ${w.text}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(s * 100)}
                >
                  <span
                    className={s < 0.34 ? 'is-weak' : s < 0.67 ? 'is-mid' : undefined}
                    style={{ width: `${Math.max(6, s * 100)}%` }}
                  />
                </div>
                <SpeakerButton text={w.text} />
              </li>
            ))}
          </ul>
        )}
        <Link to="/words" className="btn btn-sm btn-block practice-all-words">
          📖 All my words &amp; phrases
        </Link>
      </section>
    </div>
  );
}
