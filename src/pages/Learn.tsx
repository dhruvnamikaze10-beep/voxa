import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { useNow } from '../hooks/useNow';
import { ALPHABET_UNIT, alphabetDone, currentNode, getPath, learnedItemIds, nodeStatus } from '../lib/course';
import { useActiveCourse, useAppState, useDispatch, type ActiveCourse } from '../store/AppStore';
import { dueReviews, leagueStandings, xpToday } from '../store/selectors';
import type { NodeRecord } from '../store/state';
import type { Course, NodeStatus, PathNode } from '../types';
import './Learn.css';

/** Gentle zig-zag: horizontal offset (px) for the i-th node of a unit. */
function offsetFor(i: number): number {
  return Math.round(Math.sin((i * Math.PI) / 3.2) * 64);
}

function kindLabel(course: Course, node: PathNode): string {
  if (node.kind === 'alphabet') {
    const li = course.alphabet.lessons.findIndex((l) => l.id === node.id);
    return `${course.alphabet.title} ${li + 1} of ${course.alphabet.lessons.length}`;
  }
  if (node.kind === 'talk') return 'Voice conversation';
  if (node.kind === 'review') return 'Unit review';
  const unit = course.units[node.unitIndex];
  const li = unit ? unit.lessons.findIndex((l) => l.id === node.id) : -1;
  return `Lesson ${li + 1} of ${unit?.lessons.length ?? 0}`;
}

function nodeHref(node: PathNode): string {
  return node.kind === 'talk' ? `/talk/${node.unitId}` : `/lesson/${encodeURIComponent(node.id)}`;
}

function NodeIcon({ node, status }: { node: PathNode; status: NodeStatus }) {
  if (node.kind === 'talk') return <>🎙️</>;
  if (node.kind === 'review') return <>🏆</>;
  if (status === 'completed') return <span className="learn-node-glyph">✓</span>;
  if (status === 'locked') return <span className="learn-node-glyph">🔒</span>;
  return <span className="learn-node-glyph">★</span>;
}

interface NodeProps {
  course: Course;
  node: PathNode;
  i: number;
  status: NodeStatus;
  record: NodeRecord | undefined;
  isCurrent: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  currentRef: RefObject<HTMLButtonElement | null>;
}

function PathNodeView({ course, node, i, status, record, isCurrent, open, onToggle, onClose, currentRef }: NodeProps) {
  const wrapRef = useRef<HTMLLIElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popId = `learn-pop-${node.id.replace(/[^a-z0-9-]/gi, '-')}`;
  const label = kindLabel(course, node);
  const statusText = status === 'locked' ? 'locked' : status === 'completed' ? 'completed' : 'ready to start';

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        btnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <li
      ref={wrapRef}
      className={`learn-node-wrap is-${status}` + (isCurrent ? ' is-current' : '') + (open ? ' is-open' : '')}
      style={{ '--x': `${offsetFor(i)}px` } as CSSProperties}
    >
      {isCurrent && (
        <span className="learn-start" aria-hidden="true">
          Start
        </span>
      )}
      <button
        ref={(el) => {
          btnRef.current = el;
          if (isCurrent) currentRef.current = el;
        }}
        type="button"
        className={`learn-node learn-node--${node.kind}`}
        aria-label={`${node.title}, ${label}, ${statusText}`}
        aria-expanded={open}
        aria-controls={popId}
        onClick={onToggle}
      >
        <span className="learn-node-face" aria-hidden="true">
          <NodeIcon node={node} status={status} />
        </span>
        {status === 'completed' && node.kind !== 'lesson' && (
          <span className="learn-node-badge" aria-hidden="true">
            ✓
          </span>
        )}
      </button>

      {open && (
        <div id={popId} className="learn-pop" role="group" aria-label={node.title}>
          {status === 'locked' ? (
            <>
              <p className="learn-pop-title">{node.title}</p>
              <p className="learn-pop-text">Complete the previous step to unlock.</p>
            </>
          ) : (
            <>
              <p className="learn-pop-kind">{label}</p>
              <p className="learn-pop-title">{node.title}</p>
              {record && record.times > 0 && <p className="learn-pop-text">Best accuracy: {Math.round(record.bestAccuracy * 100)}%</p>}
              {record && record.times === 0 && <p className="learn-pop-text">Skipped. You can still take it any time.</p>}
              <Link to={nodeHref(node)} className="btn btn-block learn-pop-btn">
                {status === 'completed' && record?.times !== 0 ? 'Practice again' : node.kind === 'talk' ? 'Start talking' : 'Start'}
              </Link>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function Rail() {
  const state = useAppState();
  const active = useActiveCourse();
  const now = useNow(60_000);
  if (!active) return null;

  const today = xpToday(state, now);
  const goal = state.dailyGoal;
  const learned = learnedItemIds(active.course, active.progress.completed);
  const due = dueReviews(active.course, active.progress, now);
  const standings = leagueStandings(state, now);
  const rank = standings.findIndex((e) => e.isYou) + 1;
  const goalMet = today >= goal;

  return (
    <aside className="learn-rail" aria-label="Today">
      <section className="card learn-rail-card">
        <div className="row learn-rail-head">
          <span className="learn-rail-icon" aria-hidden="true">
            {goalMet ? '✅' : '⚡'}
          </span>
          <h2 className="learn-rail-title">Daily goal</h2>
          <span className="learn-rail-value">
            {Math.min(today, goal)}/{goal} XP
          </span>
        </div>
        <div
          className="meter learn-goal-meter"
          role="progressbar"
          aria-label="Daily goal progress"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={Math.min(today, goal)}
        >
          <span style={{ width: `${Math.min(1, today / Math.max(1, goal)) * 100}%` }} />
        </div>
        <p className="muted learn-rail-sub">{goalMet ? 'Goal reached. Nice work!' : `${goal - today} XP to go today`}</p>
      </section>

      <section className="card learn-rail-card">
        <div className="row learn-rail-head">
          <span className="learn-rail-icon" aria-hidden="true">
            🧠
          </span>
          <h2 className="learn-rail-title">Words due for review</h2>
          <span className="learn-rail-value">{due}</span>
        </div>
        <p className="muted learn-rail-sub">
          {learned.words.length === 0
            ? 'Finish a lesson to start building your review deck.'
            : due > 0
              ? 'Review now to keep them fresh.'
              : 'All caught up. Come back later.'}
        </p>
        {learned.words.length > 0 && (
          <Link to={due > 0 ? '/practice/review' : '/practice'} className="btn btn-sm btn-block">
            {due > 0 ? 'Review now' : 'Practice'}
          </Link>
        )}
      </section>

      <section className="card learn-rail-card">
        <div className="row learn-rail-head">
          <span className="learn-rail-icon" aria-hidden="true">
            🏅
          </span>
          <h2 className="learn-rail-title">Weekly league</h2>
          <span className="learn-rail-value">#{rank}</span>
        </div>
        <p className="muted learn-rail-sub">
          You're ranked #{rank} of {standings.length} this week.
        </p>
        <Link to="/leaderboard" className="btn btn-sm btn-block">
          View league
        </Link>
      </section>
    </aside>
  );
}

/** Small screens: the page opens scrolled to the current lesson, so the due reviews stay in view here. */
function ReviewNudge({ active }: { active: ActiveCourse }) {
  const due = dueReviews(active.course, active.progress, useNow(60_000));
  if (due === 0) return null;
  return (
    <Link to="/practice/review" className="learn-nudge">
      <span aria-hidden="true">🧠</span>
      <span className="learn-nudge-text">{due === 1 ? '1 item is ready to review' : `${due} items are ready to review`}</span>
      <span className="learn-nudge-go">Review</span>
    </Link>
  );
}

export default function Learn() {
  const active = useActiveCourse();
  const dispatch = useDispatch();
  const [openId, setOpenId] = useState<string | null>(null);
  const currentRef = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setOpenId(null), []);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  if (!active) return null;
  const { course, progress } = active;
  const completed = progress.completed;
  const path = getPath(course);
  const cur = currentNode(course, completed);
  const doneCount = path.filter((n) => completed[n.id]).length;

  return (
    <div className="learn">
      <Rail />
      <ReviewNudge active={active} />

      <div className="learn-path">
        <h1 className="sr-only">
          {course.name} learning path, {doneCount} of {path.length} steps complete
        </h1>
        <section
          className="learn-unit learn-unit--abc"
          style={{ '--unit-color': 'var(--unit-5)' } as CSSProperties}
          aria-labelledby="learn-unit-abc"
        >
          <header className="learn-banner">
            <div className="learn-banner-text">
              <p className="learn-banner-kicker">Start here</p>
              <h2 id="learn-unit-abc" className="learn-banner-title">
                {course.alphabet.title}
              </h2>
              <p className="learn-banner-desc">{course.alphabet.description}</p>
            </div>
            <Link to="/letters" className="learn-guide" aria-label={`${course.alphabet.title} chart`}>
              <span aria-hidden="true">🔤</span>
              <span className="learn-guide-label">Chart</span>
            </Link>
          </header>

          <ol className="learn-nodes">
            {path
              .filter((n) => n.unitId === ALPHABET_UNIT)
              .map((node, i) => (
                <PathNodeView
                  key={node.id}
                  course={course}
                  node={node}
                  i={i}
                  status={nodeStatus(course, completed, node.id)}
                  record={completed[node.id]}
                  isCurrent={cur?.id === node.id}
                  open={openId === node.id}
                  onToggle={() => setOpenId((o) => (o === node.id ? null : node.id))}
                  onClose={close}
                  currentRef={currentRef}
                />
              ))}
          </ol>
          {!alphabetDone(course, completed) && (
            <p className="learn-skip">
              Already know {course.alphabet.title}?{' '}
              <button type="button" className="learn-skip-btn" onClick={() => dispatch({ type: 'skip-alphabet', code: active.code })}>
                Skip to phrases
              </button>
            </p>
          )}
        </section>

        {course.units.map((unit, ui) => {
          const nodes = path.filter((n) => n.unitId === unit.id);
          return (
            <section
              key={unit.id}
              className="learn-unit"
              style={{ '--unit-color': `var(--unit-${ui % 6})` } as CSSProperties}
              aria-labelledby={`learn-unit-${unit.id}`}
            >
              <header className="learn-banner">
                <div className="learn-banner-text">
                  <p className="learn-banner-kicker">Unit {ui + 1}</p>
                  <h2 id={`learn-unit-${unit.id}`} className="learn-banner-title">
                    {unit.title}
                  </h2>
                  <p className="learn-banner-desc">{unit.description}</p>
                </div>
                <Link to={`/guide/${unit.id}`} className="learn-guide" aria-label={`Guide for unit ${ui + 1}: ${unit.title}`}>
                  <span aria-hidden="true">📖</span>
                  <span className="learn-guide-label">Guide</span>
                </Link>
              </header>

              <ol className="learn-nodes">
                {nodes.map((node, i) => (
                  <PathNodeView
                    key={node.id}
                    course={course}
                    node={node}
                    i={i}
                    status={nodeStatus(course, completed, node.id)}
                    record={completed[node.id]}
                    isCurrent={cur?.id === node.id}
                    open={openId === node.id}
                    onToggle={() => setOpenId((o) => (o === node.id ? null : node.id))}
                    onClose={close}
                    currentRef={currentRef}
                  />
                ))}
              </ol>
            </section>
          );
        })}

        {!cur && (
          <section className="card learn-done" aria-labelledby="learn-done-title">
            <span className="learn-done-art" aria-hidden="true">
              🎉
            </span>
            <h2 id="learn-done-title">You finished the {course.name} course!</h2>
            <p className="muted">Keep your skills sharp with practice, or replay any step above.</p>
            <div className="learn-done-actions">
              <Link to="/practice" className="btn btn-primary">
                Practice
              </Link>
              <Link to="/profile" className="btn">
                Try another language
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
