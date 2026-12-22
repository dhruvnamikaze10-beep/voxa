import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import { SpeakerIcon } from '../components/MicCheck';
import { useVoice } from '../hooks/useVoice';
import { getItemIndex, learnedItemIds } from '../lib/course';
import { contourOf, contourPath, decodeAudio, type Contour } from '../lib/pitch';
import { isRecordingSupported, recordingError, startRecording, type Recording } from '../lib/recorder';
import { playSfx } from '../lib/sfx';
import { recordingUrl } from '../lib/speech';
import { shuffle, tokenize } from '../lib/text';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import type { Course } from '../types';
import './drills.css';

interface Line {
  id: string;
  text: string;
  translation: string;
  romanization?: string;
}

const PER_ROUND = 5;

/** Sentences the learner already understands: shadowing works best on known material. */
function shadowLines(course: Course, completed: Record<string, unknown>): Line[] {
  const { sentences } = learnedItemIds(course, completed);
  const idx = getItemIndex(course);
  const lines: Line[] = [];
  for (const id of sentences) {
    const s = idx.sentences.get(id);
    if (s && (course.script === 'japanese' ? (s.tokens?.length ?? 1) : tokenize(s.text).length) <= 10) lines.push(s);
  }
  for (const unit of course.units) {
    if (!completed[`${unit.id}:talk`]) continue;
    unit.dialogue.turns.forEach((t, i) => lines.push({ id: `${unit.id}-turn-${i}`, text: t.text, translation: t.translation, romanization: t.romanization }));
  }
  return lines;
}

type Phase = 'listen' | 'recording' | 'analysing' | 'compare';
type Mode = 'after' | 'along';

/** Shadowing: hear a native line, say it the same way, then compare melodies. */
export default function Shadow() {
  const active = useActiveCourse();
  if (!active) return null;
  const { course, progress } = active;
  const lines = shadowLines(course, progress.completed);

  if (!isRecordingSupported()) {
    return (
      <ShadowShell>
        <p className="drill-note">This device can’t record audio here, so shadowing isn’t available. Try the Windows app or Chrome.</p>
      </ShadowShell>
    );
  }
  if (lines.length === 0) {
    return (
      <ShadowShell>
        <p className="drill-note">Finish your first lesson, then come back: you’ll shadow sentences you already understand.</p>
      </ShadowShell>
    );
  }
  return <ShadowRound course={course} lines={lines} />;
}

function ShadowShell({ children }: { children: ReactNode }) {
  return (
    <div className="drill">
      <header>
        <Link to="/practice" className="drill-back">
          ← Practice
        </Link>
        <h1 className="drill-title">Shadowing</h1>
      </header>
      {children}
    </div>
  );
}

function ShadowRound({ course, lines }: { course: Course; lines: Line[] }) {
  const { say, stop } = useVoice();
  const dispatch = useDispatch();
  const { settings } = useAppState();
  const round = useMemo(() => shuffle(lines).slice(0, PER_ROUND), [lines]);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('listen');
  const [mode, setMode] = useState<Mode>('after');
  const [error, setError] = useState('');
  const [native, setNative] = useState<Contour | null>(null);
  const [mine, setMine] = useState<Contour | null>(null);
  const [myUrl, setMyUrl] = useState<string | null>(null);
  const [close, setClose] = useState(0);
  const [finished, setFinished] = useState(false);
  const recRef = useRef<Recording | null>(null);
  const aliveRef = useRef(true);
  const [startedAt] = useState(() => Date.now());
  const line = round[i];

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      recRef.current?.cancel();
      stop();
    };
  }, [stop]);

  // Free the previous recording's memory.
  useEffect(() => () => {
    if (myUrl) URL.revokeObjectURL(myUrl);
  }, [myUrl]);

  // Analyse the native recording's melody once per line.
  useEffect(() => {
    let cancelled = false;
    setNative(null);
    void (async () => {
      const url = await recordingUrl(line.text, course.speechLang);
      if (!url) return;
      try {
        const buf = await (await fetch(url)).arrayBuffer();
        const { samples, rate } = await decodeAudio(buf);
        if (!cancelled) setNative(contourOf(samples, rate));
      } catch {
        // No graph for this line; listening and recording still work.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [line.text, course.speechLang]);

  // Play the line when it appears.
  useEffect(() => {
    if (finished) return;
    const t = setTimeout(() => void say(line.text, { recordings: true }), 300);
    return () => clearTimeout(t);
  }, [line.text, finished, say]);

  async function record() {
    setError('');
    setMine(null);
    if (myUrl) URL.revokeObjectURL(myUrl);
    setMyUrl(null);
    const words = Math.max(1, course.script === 'japanese' ? line.text.length / 3 : tokenize(line.text).length);
    const maxMs = Math.min(15000, 2500 + words * 900);
    try {
      if (mode === 'after') {
        // Hear it, then speak.
        await say(line.text, { recordings: true });
        if (!aliveRef.current) return;
        playSfx('tap');
      }
      const rec = await startRecording({ maxMs, silenceMs: mode === 'along' ? 0 : 1300 });
      recRef.current = rec;
      setPhase('recording');
      if (mode === 'along') {
        // Speak at the same time as the voice (best with headphones), then stop shortly after it ends.
        await say(line.text, { recordings: true });
        window.setTimeout(() => rec.stop(), 900);
      }
      const blob = await rec.done;
      recRef.current = null;
      if (!aliveRef.current) return;
      setPhase('analysing');
      setMyUrl(URL.createObjectURL(blob));
      try {
        const { samples, rate } = await decodeAudio(await blob.arrayBuffer());
        setMine(contourOf(samples, rate));
      } catch {
        setMine(null);
      }
      if (aliveRef.current) setPhase('compare');
    } catch (e) {
      recRef.current = null;
      if (!aliveRef.current || (e as Error)?.message === 'cancelled') return;
      setError(recordingError(e));
      setPhase('listen');
    }
  }

  function playMine() {
    if (!myUrl) return;
    stop();
    void new Audio(myUrl).play().catch(() => undefined);
  }

  async function playBoth() {
    await say(line.text, { recordings: true });
    if (!aliveRef.current || !myUrl) return;
    const a = new Audio(myUrl);
    void a.play().catch(() => undefined);
  }

  function next(wasClose: boolean) {
    const nextClose = close + (wasClose ? 1 : 0);
    setClose(nextClose);
    if (i + 1 >= round.length) {
      const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      dispatch({ type: 'finish-session', mode: 'drill', accuracy: nextClose / round.length, mistakes: round.length - nextClose, seconds });
      playSfx('complete');
      setFinished(true);
      return;
    }
    setI(i + 1);
    setPhase('listen');
    setMine(null);
    setMyUrl(null);
    setError('');
  }

  if (finished) {
    return (
      <div className="drill">
        <section className="card drill-done">
          <span className="drill-done-emoji" aria-hidden="true">
            🗣️
          </span>
          <h1 className="drill-title">Nice shadowing!</h1>
          <p className="drill-intro">
            You copied {round.length} native lines. Shadowing builds rhythm and melody: do a round on several days and you’ll
            sound more natural in conversations.
          </p>
          <div className="drill-actions">
            <Link to="/practice" className="btn btn-primary">
              Done
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const showRoman = settings.showRomanization && line.romanization;
  const W = 320;
  const H = 120;

  return (
    <div className="drill">
      <header className="drill-round-head">
        <Link to="/practice" className="icon-btn" aria-label="Quit shadowing">
          ✕
        </Link>
        <ProgressBar value={(i + (phase === 'compare' ? 1 : 0)) / round.length} />
      </header>

      <div className="card drill-line">
        <p className="drill-line-text" lang={course.speechLang}>
          {line.text}
        </p>
        {showRoman && <p className="drill-line-roman">{line.romanization}</p>}
        <p className="drill-line-meaning">{line.translation}</p>
        <div className="drill-line-tools">
          <button type="button" className="drill-option-play" onClick={() => void say(line.text, { recordings: true })} aria-label="Play">
            <SpeakerIcon />
          </button>
          <button
            type="button"
            className="drill-option-play"
            onClick={() => void say(line.text, { recordings: true, rate: 0.7 })}
            aria-label="Play slowly"
          >
            <span aria-hidden="true">🐢</span>
          </button>
        </div>
      </div>

      {phase !== 'compare' && (
        <>
          <div className="drill-mode" role="radiogroup" aria-label="How to shadow">
            <button type="button" role="radio" aria-checked={mode === 'after'} className={`chip${mode === 'after' ? ' is-active' : ''}`} onClick={() => setMode('after')}>
              Repeat after
            </button>
            <button type="button" role="radio" aria-checked={mode === 'along'} className={`chip${mode === 'along' ? ' is-active' : ''}`} onClick={() => setMode('along')}>
              Speak along 🎧
            </button>
          </div>
          <p className="drill-intro">
            {mode === 'after'
              ? 'Tap record: you’ll hear the line, then say it straight away, copying the rhythm and melody.'
              : 'Tap record and speak at the same time as the voice, like an echo. Use headphones for this one.'}
          </p>
          {phase === 'recording' ? (
            <button type="button" className="btn btn-primary btn-lg btn-block drill-rec is-on" onClick={() => recRef.current?.stop()}>
              ● Recording… tap to stop
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg btn-block drill-rec" onClick={() => void record()} disabled={phase === 'analysing'}>
              {phase === 'analysing' ? 'Comparing…' : '🎙️ Record'}
            </button>
          )}
          {error && (
            <p className="drill-note" role="alert">
              {error}
            </p>
          )}
        </>
      )}

      {phase === 'compare' && (
        <section className="card drill-compare" aria-label="Compare your melody">
          <h2 className="drill-h2">Melody</h2>
          {native || mine ? (
            <svg viewBox={`0 0 ${W} ${H}`} className="drill-graph" role="img" aria-label="Pitch of the native speaker and of you">
              <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="drill-graph-mid" />
              {native && <path d={contourPath(native, W, H)} className="drill-graph-native" />}
              {mine && <path d={contourPath(mine, W, H)} className="drill-graph-mine" />}
            </svg>
          ) : (
            <p className="drill-note">Couldn’t draw the melody for this line, but you can still listen and compare.</p>
          )}
          <p className="drill-legend">
            <span className="drill-key drill-key-native" /> Native <span className="drill-key drill-key-mine" /> You
            {mine && native && (
              <span className="drill-legend-time">
                {' '}
                · native {native.duration.toFixed(1)}s, you {mine.duration.toFixed(1)}s
              </span>
            )}
          </p>
          <p className="drill-help">Rises and falls in the same places matter more than matching exactly. Your own voice can be higher or lower.</p>
          <div className="drill-actions">
            <button type="button" className="btn btn-sm" onClick={() => void say(line.text, { recordings: true })}>
              ▶ Native
            </button>
            <button type="button" className="btn btn-sm" onClick={playMine} disabled={!myUrl}>
              ▶ You
            </button>
            <button type="button" className="btn btn-sm" onClick={() => void playBoth()} disabled={!myUrl}>
              ▶ Both
            </button>
          </div>
          <div className="drill-actions">
            <button type="button" className="btn" onClick={() => setPhase('listen')}>
              Try again
            </button>
            <button type="button" className="btn btn-primary" onClick={() => next(true)}>
              Sounded close →
            </button>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => next(false)}>
            Move on anyway
          </button>
        </section>
      )}
    </div>
  );
}
