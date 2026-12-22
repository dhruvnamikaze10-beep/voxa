import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { COURSE_LIST, getCourse, isLanguageCode } from '../data/courses';
import { useNow } from '../hooks/useNow';
import { formatDuration } from '../lib/date';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import { displayStreak, heartsNow, msToNextHeart, practicedToday } from '../store/selectors';
import { HEART_REGEN_MS, MAX_HEARTS } from '../store/state';
import type { LanguageCode } from '../types';
import './TopBar.css';

/** Disclosure button + floating panel. Closes on outside click, focus leaving, or Escape (focus returns to trigger). */
function Dropdown(props: {
  id: string;
  label: string;
  triggerClass: string;
  trigger: ReactNode;
  align?: 'start' | 'end';
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      className="topbar-dd"
      ref={wrap}
      onBlur={(e) => {
        if (open && e.relatedTarget && !wrap.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={btn}
        type="button"
        className={props.triggerClass}
        aria-label={props.label}
        aria-expanded={open}
        aria-controls={props.id}
        onClick={() => setOpen((o) => !o)}
      >
        {props.trigger}
      </button>
      {open && (
        <div id={props.id} className={'topbar-panel topbar-panel--' + (props.align ?? 'start')}>
          {props.children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function HeartsPanel({ close }: { close: () => void }) {
  const state = useAppState();
  const now = useNow(1000);
  const hearts = heartsNow(state, now);
  const next = msToNextHeart(state, now);

  if (state.settings.unlimitedHearts) {
    return (
      <div className="topbar-hearts">
        <p className="topbar-panel-title">Unlimited hearts</p>
        <p className="muted">Casual mode is on, so mistakes never cost hearts. You can change this in Settings.</p>
      </div>
    );
  }

  const full = next === null;
  const missing = MAX_HEARTS - hearts;
  return (
    <div className="topbar-hearts">
      <p className="topbar-panel-title">Hearts</p>
      <div className="topbar-hearts-row" aria-label={`${hearts} of ${MAX_HEARTS} hearts`} role="img">
        {Array.from({ length: MAX_HEARTS }, (_, i) => (
          <span key={i} className={'topbar-heart' + (i < hearts ? '' : ' is-empty')} aria-hidden="true">
            ❤️
          </span>
        ))}
      </div>
      {full ? (
        <p className="muted">You have full hearts. Keep going!</p>
      ) : (
        <>
          <p>
            Next heart in <strong className="topbar-countdown">{formatDuration(next)}</strong>
          </p>
          {missing > 1 && (
            <p className="muted">Full in {formatDuration(next + (missing - 1) * HEART_REGEN_MS)}</p>
          )}
          <p className="muted topbar-hint">Practice sessions also earn hearts back.</p>
          <Link to="/shop" className="btn btn-primary btn-sm btn-block" onClick={close}>
            Refill hearts
          </Link>
        </>
      )}
    </div>
  );
}

export default function TopBar() {
  const state = useAppState();
  const dispatch = useDispatch();
  const active = useActiveCourse();
  const navigate = useNavigate();
  const now = useNow(30_000);

  if (!active) return null;

  const streak = displayStreak(state, now);
  const doneToday = practicedToday(state, now);
  const hearts = heartsNow(state, now);
  const unlimited = state.settings.unlimitedHearts;

  const started = Object.keys(state.courses).filter(isLanguageCode);
  const notStarted = COURSE_LIST.filter((c) => !started.includes(c.id));

  const switchTo = (code: LanguageCode, close: () => void) => {
    if (code !== active.code) dispatch({ type: 'set-course', course: code });
    close();
    navigate('/learn');
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Dropdown
          id="topbar-courses"
          label={`Course: ${active.course.name}. Switch course`}
          triggerClass="topbar-stat topbar-flag"
          trigger={
            <>
              <span className="topbar-flag-emoji" aria-hidden="true">
                {active.course.flag}
              </span>
              <span className="topbar-caret" aria-hidden="true">
                ▾
              </span>
            </>
          }
        >
          {(close) => (
            <div className="topbar-courses">
              <p className="topbar-panel-title">My courses</p>
              <ul className="topbar-course-list">
                {started.map((code) => {
                  const c = getCourse(code);
                  if (!c) return null;
                  const isActive = code === active.code;
                  return (
                    <li key={code}>
                      <button
                        type="button"
                        className={'topbar-course' + (isActive ? ' is-active' : '')}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => switchTo(code, close)}
                      >
                        <span className="topbar-course-flag" aria-hidden="true">
                          {c.flag}
                        </span>
                        <span className="topbar-course-name">{c.name}</span>
                        <span className="topbar-course-meta">{state.courses[code]?.xp ?? 0} XP</span>
                        {isActive && (
                          <span className="topbar-course-check" aria-hidden="true">
                            ✓
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {notStarted.length > 0 && (
                <>
                  <p className="topbar-panel-title">Start a new course</p>
                  <ul className="topbar-course-list">
                    {notStarted.map((c) => (
                      <li key={c.id}>
                        <button type="button" className="topbar-course" onClick={() => switchTo(c.id, close)}>
                          <span className="topbar-course-flag" aria-hidden="true">
                            {c.flag}
                          </span>
                          <span className="topbar-course-name">{c.name}</span>
                          <span className="topbar-course-meta">{c.nativeName}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </Dropdown>

        <Link
          to="/profile"
          className={'topbar-stat topbar-streak' + (doneToday ? '' : ' is-dim')}
          aria-label={`${streak} day streak${doneToday ? '' : ', practise today to keep it'}`}
          title={doneToday ? 'Streak extended today' : 'Practise today to extend your streak'}
        >
          <span aria-hidden="true">🔥</span>
          <span className="topbar-value">{streak}</span>
        </Link>

        <Link to="/shop" className="topbar-stat topbar-gems" aria-label={`${state.gems} gems. Open shop`}>
          <span aria-hidden="true">💎</span>
          <span className="topbar-value">{state.gems}</span>
        </Link>

        <Dropdown
          id="topbar-hearts"
          align="end"
          label={unlimited ? 'Unlimited hearts' : `${hearts} hearts. Show refill time`}
          triggerClass={'topbar-stat topbar-hearts-btn' + (!unlimited && hearts === 0 ? ' is-empty' : '')}
          trigger={
            <>
              <span aria-hidden="true">❤️</span>
              <span className="topbar-value">{unlimited ? '∞' : hearts}</span>
            </>
          }
        >
          {(close) => <HeartsPanel close={close} />}
        </Dropdown>
      </div>
    </header>
  );
}
