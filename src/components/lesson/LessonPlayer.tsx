import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SELF_GRADED_KINDS, type Course, type Exercise, type ExerciseResult, type Session } from '../../types';
import { useAppState, useDispatch } from '../../store/AppStore';
import { heartsNow } from '../../store/selectors';
import { answerKind, gradeExercise } from '../../lib/session';
import { playSfx } from '../../lib/sfx';
import { useVoice } from '../../hooks/useVoice';
import { useNow } from '../../hooks/useNow';
import ProgressBar from '../ProgressBar';
import ExerciseRenderer from './ExerciseRenderer';
import FeedbackFooter from './FeedbackFooter';
import LessonComplete, { type MissedItem } from './LessonComplete';
import OutOfHeartsModal from './OutOfHeartsModal';
import QuitConfirm from './QuitConfirm';
import ComboBadge from './ComboBadge';
import './LessonPlayer.css';

interface LessonPlayerProps {
  /** Built once by the page; never rebuilt during play. */
  session: Session;
  course: Course;
}

interface Summary {
  accuracy: number;
  mistakes: number;
  seconds: number;
  missed: MissedItem[];
}

/** What to show in "Review your mistakes" for a missed exercise (target text + meaning). */
function missedItemFor(ex: Exercise): MissedItem | null {
  switch (ex.kind) {
    case 'letter-intro':
      return null;
    case 'select-meaning':
      return { id: ex.word.id, text: ex.word.text, translation: ex.word.translation, romanization: ex.word.romanization };
    case 'select-word': {
      const w = ex.choices.find((c) => c.id === ex.answerId);
      return w ? { id: w.id, text: w.text, translation: w.translation, romanization: w.romanization } : null;
    }
    case 'translate-tiles':
    case 'type-translation':
    case 'listen-tiles':
    case 'cloze':
      return { id: ex.sentence.id, text: ex.sentence.text, translation: ex.sentence.translation, romanization: ex.sentence.romanization };
    case 'listen-type':
      return { id: ex.itemIds[0] ?? ex.id, text: ex.text, translation: ex.translation };
    case 'speak':
      return { id: ex.itemIds[0] ?? ex.id, text: ex.text, translation: ex.translation, romanization: ex.romanization };
    case 'match-pairs':
      return null;
  }
}

const PRAISE = ['Nice!', 'Great job!', 'Excellent!', 'Correct!', 'You got it!', 'Amazing!'];

/** Whether the exercise's correct answer is target-language text (so the coach can read it aloud). */
function answerIsTarget(ex: Exercise): boolean {
  switch (ex.kind) {
    case 'letter-intro':
      return false;
    case 'select-word':
    case 'listen-tiles':
    case 'listen-type':
    case 'speak':
    case 'cloze':
      return true;
    case 'translate-tiles':
    case 'type-translation':
      return ex.direction === 'to-target';
    case 'select-meaning':
    case 'match-pairs':
      return false;
  }
}

export default function LessonPlayer({ session, course }: LessonPlayerProps) {
  const state = useAppState();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { say } = useVoice();
  const { settings } = state;
  const lessonLike = session.mode === 'lesson' || session.mode === 'unit-review';
  const exitPath = lessonLike ? '/learn' : '/practice';

  const [queue, setQueue] = useState<Exercise[]>(session.exercises);
  const [pos, setPos] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<string | null>(null);
  const [result, setResult] = useState<ExerciseResult | null>(null);
  /** Unique exercises in the session (shrinks if speaking is switched off). */
  const [total, setTotal] = useState(session.exercises.length);
  /** Exercise ids finished (answered correctly, or skipped twice). */
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const [answered, setAnswered] = useState(0);
  const [combo, setCombo] = useState(0);
  const [praise, setPraise] = useState(PRAISE[0]);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [startedAt] = useState(() => Date.now());

  // Mutable bookkeeping that never drives rendering.
  const stats = useRef({
    firstTry: new Map<string, boolean>(),
    mistakes: 0,
    skips: new Map<string, number>(),
    missed: new Map<string, MissedItem>(),
  });
  const attemptRef = useRef(0);
  const gradedRef = useRef(false);
  const finishedRef = useRef(false);

  const current = queue[pos];
  // Tick so a regenerated heart unblocks the lesson (and the out-of-hearts screen closes).
  const now = useNow(session.costsHearts ? 5_000 : 3_600_000);
  const hearts = heartsNow(state, now);
  const outOfHearts = session.costsHearts && hearts <= 0 && !result && !summary;
  const selfGraded = current ? SELF_GRADED_KINDS.includes(current.kind) : false;

  // ─── Flow ──────────────────────────────────────────────────────────────────

  const finish = (uniqueTotal: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    let firstCorrect = 0;
    stats.current.firstTry.forEach((ok) => (firstCorrect += ok ? 1 : 0));
    const accuracy = uniqueTotal > 0 ? Math.min(1, firstCorrect / uniqueTotal) : 1;
    const { mistakes } = stats.current;
    dispatch({ type: 'finish-session', mode: session.mode, nodeId: session.nodeId, accuracy, mistakes, seconds });
    playSfx('complete');
    setSummary({ accuracy, mistakes, seconds, missed: [...stats.current.missed.values()] });
  };

  const advance = (nextQueue: Exercise[], nextPos: number, uniqueTotal: number) => {
    if (nextPos >= nextQueue.length) {
      finish(uniqueTotal);
      return;
    }
    attemptRef.current += 1;
    gradedRef.current = false;
    setQueue(nextQueue);
    setPos(nextPos);
    setAttempt(attemptRef.current);
    setResponse(null);
    setResult(null);
  };

  const applyResult = (r: ExerciseResult, forAttempt: number) => {
    // Ignore late or duplicate results (e.g. async callbacks from a previous exercise).
    if (forAttempt !== attemptRef.current || gradedRef.current || finishedRef.current || !current) return;
    gradedRef.current = true;
    const ex = current;
    const s = stats.current;
    setResult(r);

    if (r.skipped) {
      if (!s.firstTry.has(ex.id)) s.firstTry.set(ex.id, false);
      setCombo(0);
      return;
    }

    dispatch({ type: 'answer', itemIds: ex.itemIds, correct: r.correct, kind: r.assisted ? 'recognised' : answerKind(ex) });
    if (!s.firstTry.has(ex.id)) s.firstTry.set(ex.id, r.correct);
    setAnswered((n) => n + 1);

    // SpeakExercise plays its own sounds; don't double them.
    const ownSfx = ex.kind === 'speak';

    if (r.correct) {
      if (!ownSfx) playSfx('correct');
      setCombo((c) => c + 1);
      setDone((d) => new Set(d).add(ex.id));
      setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      return;
    }

    if (!ownSfx) playSfx('wrong');
    s.mistakes += 1;
    const missed = missedItemFor(ex);
    if (missed && !s.missed.has(missed.id)) s.missed.set(missed.id, { ...missed, voice: ex.voice });
    setCombo(0);
    if (session.costsHearts) dispatch({ type: 'lose-heart' });
    if (settings.coachFeedback && answerIsTarget(ex) && r.correctAnswer) void say(r.correctAnswer, { voice: ex.voice });
  };

  const check = () => {
    if (!current || result || response == null || selfGraded) return;
    if (current.kind === 'letter-intro') {
      // A teaching card: nothing to grade, just move on.
      stats.current.firstTry.set(current.id, true);
      setDone((d) => new Set(d).add(current.id));
      advance(queue, pos + 1, total);
      return;
    }
    applyResult(gradeExercise(current, response, course), attemptRef.current);
  };

  const continueNext = () => {
    if (!result || !current) return;
    let nextQueue = queue;
    if (!result.correct) {
      if (result.skipped) {
        const n = (stats.current.skips.get(current.id) ?? 0) + 1;
        stats.current.skips.set(current.id, n);
        if (n <= 1) nextQueue = [...queue, current];
        else setDone((d) => new Set(d).add(current.id)); // second skip: move on for good
      } else {
        nextQueue = [...queue, current]; // try again at the end
      }
    }
    advance(nextQueue, pos + 1, total);
  };

  const disableSpeaking = () => {
    dispatch({ type: 'pause-speaking' });
    const ahead = queue.slice(pos);
    const dropped = new Set(ahead.filter((e) => e.kind === 'speak' && !done.has(e.id)).map((e) => e.id));
    const nextQueue = [...queue.slice(0, pos), ...ahead.filter((e) => e.kind !== 'speak')];
    const nextTotal = Math.max(0, total - dropped.size);
    setTotal(nextTotal);
    if (pos >= nextQueue.length && answered === 0) {
      // Nothing left and nothing done (e.g. a pure speaking drill): just leave.
      finishedRef.current = true;
      navigate(exitPath);
      return;
    }
    // Re-show the same position, now holding the next non-speaking exercise.
    advance(nextQueue, pos, nextTotal);
  };

  const quit = useCallback(() => navigate(exitPath), [navigate, exitPath]);
  const stay = useCallback(() => setConfirmQuit(false), []);

  // ─── Keyboard: Enter = Check / Continue, Escape = quit ─────────────────────

  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyHandler.current = (e: KeyboardEvent) => {
      if (summary || confirmQuit || outOfHearts) return;
      if (e.key === 'Escape') {
        setConfirmQuit(true);
        return;
      }
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229 || e.repeat) return;
      // Enter on a focused speaker or close button presses that button.
      if (e.target instanceof Element && e.target.closest('.speaker-btn, .lp-close')) return;
      if (result) {
        e.preventDefault(); // also stops a focused button from "clicking" a second time
        continueNext();
      } else if (!selfGraded && response != null) {
        e.preventDefault();
        check();
      }
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ─── Render ────────────────────────────────────────────────────────────────

  if (summary) {
    return (
      <LessonComplete
        mode={session.mode}
        mistakes={summary.mistakes}
        accuracy={summary.accuracy}
        seconds={summary.seconds}
        missed={summary.missed}
        onContinue={() => navigate(exitPath)}
      />
    );
  }

  if (!current) return null;

  const progress = total > 0 ? done.size / total : 0;
  const tone = result ? (result.skipped ? '' : result.correct ? ' is-correct' : ' is-wrong') : '';
  const thisAttempt = attempt;

  return (
    <div className="lp">
      <header className="lp-header">
        <div className="lp-header-inner">
          <button type="button" className="icon-btn lp-close" aria-label="Quit session" onClick={() => setConfirmQuit(true)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>
          <ProgressBar value={progress} />
          {session.costsHearts && (
            <span
              className={`lp-hearts${!settings.unlimitedHearts && hearts <= 1 ? ' is-low' : ''}`}
              aria-label={settings.unlimitedHearts ? 'Unlimited hearts' : `${hearts} hearts left`}
            >
              <span className="lp-heart-icon" key={hearts} aria-hidden="true">
                ❤️
              </span>
              <span aria-hidden="true">{settings.unlimitedHearts ? '∞' : hearts}</span>
            </span>
          )}
        </div>
      </header>

      <main className={`lp-main${tone}`}>
        <div className="lp-column">
          <ComboBadge count={combo} />
          <div className={result && !result.correct && !result.skipped ? 'lp-shake' : undefined}>
            {/* Not mounted behind the out-of-hearts modal, so audio doesn't autoplay there. */}
            {!outOfHearts && <ExerciseRenderer
              key={`${attempt}-${current.id}`}
              exercise={current}
              course={course}
              locked={result != null}
              onResponseChange={setResponse}
              onResult={(r) => applyResult(r, thisAttempt)}
              onDisableSpeaking={disableSpeaking}
            />}
          </div>
        </div>
      </main>

      <FeedbackFooter
        result={result}
        showCheck={!selfGraded}
        canCheck={response != null}
        praise={praise}
        speakAnswer={result && answerIsTarget(current) ? result.correctAnswer : undefined}
        lang={course.speechLang}
        onCheck={check}
        checkLabel={current.kind === 'letter-intro' ? 'Continue' : 'Check'}
        speakVoice={current.voice}
        onContinue={continueNext}
      />

      {outOfHearts && (
        <OutOfHeartsModal
          beforeStart={answered === 0}
          onUnlimited={() => dispatch({ type: 'update-settings', patch: { unlimitedHearts: true } })}
          onRefill={() => {
            dispatch({ type: 'buy', item: 'refill-hearts' });
            playSfx('heart');
          }}
          onPractice={() => navigate('/practice')}
          onQuit={quit}
        />
      )}
      {confirmQuit && !outOfHearts && <QuitConfirm isLesson={lessonLike} onStay={stay} onQuit={quit} />}
    </div>
  );
}
