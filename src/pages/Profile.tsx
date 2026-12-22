import { useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ACHIEVEMENTS } from '../data/achievements';
import { getCourse, isLanguageCode } from '../data/courses';
import { useNow } from '../hooks/useNow';
import { getPath } from '../lib/course';
import { parseDayKey } from '../lib/date';
import { useAppState, useDispatch } from '../store/AppStore';
import { accuracy, displayStreak, xpHistory } from '../store/selectors';
import type { LanguageCode } from '../types';
import MemoryCard from '../components/MemoryCard';
import './Profile.css';

function formatLearned(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function NameEditor({ name }: { name: string }) {
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.trim()) dispatch({ type: 'set-name', name: draft });
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="profile-name-row">
        <h1 className="profile-name">{name || 'Learner'}</h1>
        <button
          type="button"
          className="icon-btn profile-edit"
          aria-label="Edit name"
          onClick={() => {
            setDraft(name);
            setEditing(true);
          }}
        >
          <span aria-hidden="true">✏️</span>
        </button>
      </div>
    );
  }

  return (
    <form className="profile-name-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="profile-name-input">
        Your name
      </label>
      <input
        id="profile-name-input"
        className="profile-name-input"
        value={draft}
        maxLength={24}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setEditing(false);
        }}
        autoFocus
      />
      <button type="submit" className="btn btn-primary btn-sm" disabled={!draft.trim()}>
        Save
      </button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
        Cancel
      </button>
    </form>
  );
}

export default function Profile() {
  const state = useAppState();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const now = useNow(60_000);

  const initial = (state.name || 'L').trim().charAt(0).toUpperCase();
  const since = new Date(state.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const streak = displayStreak(state, now);
  const history = xpHistory(state, 7, now);
  const max = Math.max(state.dailyGoal, ...history.map((d) => d.xp), 1);
  const weekTotal = history.reduce((a, d) => a + d.xp, 0);
  const courseCodes = Object.keys(state.courses).filter(isLanguageCode);
  const unlockedCount = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;

  const tiles = [
    { icon: '🔥', value: String(streak), label: 'Day streak', sub: `Longest: ${state.streak.longest}` },
    { icon: '⚡', value: String(state.totalXp), label: 'Total XP' },
    { icon: '📘', value: String(state.stats.lessonsCompleted), label: 'Lessons' },
    { icon: '🎯', value: `${Math.round(accuracy(state) * 100)}%`, label: 'Accuracy' },
    { icon: '🗣️', value: String(state.stats.phrasesSpoken), label: 'Phrases spoken' },
    { icon: '⏱️', value: formatLearned(state.stats.secondsLearned), label: 'Time learned' },
  ];

  const switchTo = (code: LanguageCode) => {
    dispatch({ type: 'set-course', course: code });
    navigate('/learn');
  };

  return (
    <div className="profile stack">
      <header className="card profile-head">
        <span className="profile-avatar" aria-hidden="true">
          {initial}
        </span>
        <div className="profile-head-text">
          <NameEditor key={state.name} name={state.name} />
          <p className="muted profile-since">Learning since {since}</p>
        </div>
        <Link to="/settings" className="icon-btn profile-settings" aria-label="Settings">
          <span aria-hidden="true">⚙️</span>
        </Link>
      </header>

      <section aria-labelledby="profile-stats">
        <h2 id="profile-stats" className="profile-h2">
          Statistics
        </h2>
        <ul className="profile-tiles">
          {tiles.map((t) => (
            <li key={t.label} className="profile-tile">
              <span className="profile-tile-icon" aria-hidden="true">
                {t.icon}
              </span>
              <span className="profile-tile-value">{t.value}</span>
              <span className="profile-tile-label">{t.label}</span>
              {t.sub && <span className="profile-tile-sub">{t.sub}</span>}
            </li>
          ))}
        </ul>
      </section>

      {state.activeCourse && state.courses[state.activeCourse] && (
        <MemoryCard progress={state.courses[state.activeCourse]!} now={now} />
      )}

      <section className="card profile-chart" aria-labelledby="profile-chart-title">
        <div className="profile-chart-head">
          <h2 id="profile-chart-title" className="profile-h2">
            Last 7 days
          </h2>
          <span className="profile-chart-total">{weekTotal} XP</span>
        </div>
        <div className="profile-bars" style={{ '--goal-ratio': state.dailyGoal / max } as CSSProperties}>
          <span className="profile-goal-line" aria-hidden="true">
            <span className="profile-goal-tag">Goal {state.dailyGoal}</span>
          </span>
          <ul className="profile-bar-list">
            {history.map((d, i) => {
              const date = parseDayKey(d.day);
              const short = i === history.length - 1 ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'short' });
              const long = date.toLocaleDateString(undefined, { weekday: 'long' });
              const met = d.xp >= state.dailyGoal;
              return (
                <li key={d.day} className="profile-bar-col">
                  <span className="sr-only">
                    {long}: {d.xp} XP{met ? ', goal met' : ''}
                  </span>
                  <span className="profile-bar-track" aria-hidden="true">
                    {d.xp > 0 && <span className="profile-bar-value">{d.xp}</span>}
                    <span
                      className={'profile-bar' + (met ? ' is-met' : '')}
                      style={{ height: `${(d.xp / max) * 100}%` }}
                    />
                  </span>
                  <span className="profile-bar-day" aria-hidden="true">
                    {short}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="card profile-section" aria-labelledby="profile-courses">
        <h2 id="profile-courses" className="profile-h2">
          My courses
        </h2>
        <ul className="profile-courses">
          {courseCodes.map((code) => {
            const c = getCourse(code);
            const p = state.courses[code];
            if (!c || !p) return null;
            const path = getPath(c);
            const done = path.filter((n) => p.completed[n.id]).length;
            const pct = path.length ? done / path.length : 0;
            const isActive = state.activeCourse === code;
            return (
              <li key={code} className="profile-course">
                <span className="profile-course-flag" aria-hidden="true">
                  {c.flag}
                </span>
                <div className="profile-course-body">
                  <p className="profile-course-name">
                    {c.name} <span className="profile-course-xp">· {p.xp} XP</span>
                  </p>
                  <div
                    className="meter profile-course-meter"
                    role="progressbar"
                    aria-label={`${c.name} progress`}
                    aria-valuemin={0}
                    aria-valuemax={path.length}
                    aria-valuenow={done}
                    aria-valuetext={`${done} of ${path.length} steps`}
                  >
                    <span style={{ width: `${pct * 100}%` }} />
                  </div>
                  <p className="profile-course-meta">
                    {done} / {path.length} steps
                  </p>
                </div>
                {isActive ? (
                  <span className="chip profile-course-active">Learning</span>
                ) : (
                  <button type="button" className="btn btn-sm" onClick={() => switchTo(code)}>
                    Switch
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="muted profile-add">Add another language from the flag menu at the top.</p>
      </section>

      <section className="profile-section" aria-labelledby="profile-ach">
        <div className="profile-chart-head">
          <h2 id="profile-ach" className="profile-h2">
            Achievements
          </h2>
          <span className="profile-chart-total">
            {unlockedCount}/{ACHIEVEMENTS.length}
          </span>
        </div>
        <ul className="profile-ach-grid">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = !!state.achievements[a.id];
            const prog = unlocked ? 1 : a.progress(state);
            return (
              <li key={a.id} className={'profile-ach' + (unlocked ? ' is-unlocked' : '')}>
                <span className="profile-ach-icon" aria-hidden="true">
                  {a.icon}
                </span>
                <div className="profile-ach-body">
                  <p className="profile-ach-title">
                    {a.title}
                    <span className="sr-only">{unlocked ? ', unlocked' : ', locked'}</span>
                  </p>
                  <p className="profile-ach-desc">{a.description}</p>
                  {!unlocked && (
                    <div
                      className="meter profile-ach-meter"
                      role="progressbar"
                      aria-label={`${a.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(prog * 100)}
                    >
                      <span style={{ width: `${prog * 100}%` }} />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
