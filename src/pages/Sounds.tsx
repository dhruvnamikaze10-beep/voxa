import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import { SpeakerIcon } from '../components/MicCheck';
import { getExtras, SOUND_VOICES } from '../data/extras';
import { useVoice } from '../hooks/useVoice';
import { soundTrials, type SoundTrial } from '../lib/drills';
import { playSfx } from '../lib/sfx';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import type { Course, SoundContrast } from '../types';
import './drills.css';

/** Sound training: minimal pairs read by several voices, with instant feedback. */
export default function Sounds() {
  const { contrastId } = useParams();
  const active = useActiveCourse();
  if (!active) return null;
  const { course, progress } = active;
  const extras = getExtras(course.id);
  const contrast = contrastId ? extras.sounds.find((c) => c.id === contrastId) : undefined;
  if (contrastId && contrast) return <SoundRound key={contrast.id} course={course} contrast={contrast} />;

  return (
    <div className="drill">
      <header>
        <Link to="/practice" className="drill-back">
          ← Practice
        </Link>
        <h1 className="drill-title">Sound training</h1>
        <p className="drill-intro">
          Some {course.name} sounds are easy to mix up at first. Listen to a word, pick which one you heard, and get
          instant feedback. Different voices say the words, so your ear learns the sound itself. A few minutes on several
          days works best.
        </p>
      </header>
      <ul className="drill-list">
        {extras.sounds.map((c) => {
          const rec = progress.sounds[c.id];
          return (
            <li key={c.id}>
              <Link to={`/sounds/${c.id}`} className="card drill-item">
                <span className="drill-item-icon" aria-hidden="true">
                  👂
                </span>
                <span className="drill-item-text">
                  <span className="drill-item-title" lang={course.speechLang}>
                    {c.title}
                  </span>
                  <span className="drill-item-sub">{c.labels.join(' · ')}</span>
                </span>
                <span className="drill-item-meta">
                  {rec ? (
                    <>
                      <strong>{Math.round(rec.best * 100)}%</strong>
                      <span>best</span>
                    </>
                  ) : (
                    <span>New</span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SoundRound({ course, contrast }: { course: Course; contrast: SoundContrast }) {
  const { say, stop } = useVoice();
  const dispatch = useDispatch();
  const { settings } = useAppState();
  const voices = SOUND_VOICES[course.id];
  const [trials, setTrials] = useState<SoundTrial[]>(() => soundTrials(contrast, voices));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [missedLabels, setMissedLabels] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const showRoman = settings.showRomanization;

  const trial = trials[i];
  const set = trial ? contrast.sets[trial.set] : [];
  const play = (text: string, voice = trial?.voice) => void say(text, { voice, recordings: true });

  // Play the word when each trial appears.
  useEffect(() => {
    if (done || !trial) return;
    const t = setTimeout(() => void say(contrast.sets[trial.set][trial.answer].text, { voice: trial.voice, recordings: true }), 250);
    return () => clearTimeout(t);
  }, [i, done, trial, contrast, say]);

  useEffect(() => () => stop(), [stop]);

  function pick(k: number) {
    if (picked !== null || !trial) return;
    setPicked(k);
    if (k === trial.answer) {
      setCorrect((c) => c + 1);
      playSfx('correct');
    } else {
      setMissedLabels((m) => [...m, trial.answer]);
      playSfx('wrong');
    }
  }

  function next() {
    if (i + 1 >= trials.length) {
      const total = trials.length;
      const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      dispatch({ type: 'sound-round', contrastId: contrast.id, trials: total, correct });
      dispatch({ type: 'finish-session', mode: 'drill', accuracy: correct / total, mistakes: total - correct, seconds });
      playSfx('complete');
      setDone(true);
      return;
    }
    setPicked(null);
    setI(i + 1);
  }

  function again() {
    setTrials(soundTrials(contrast, voices));
    setI(0);
    setPicked(null);
    setCorrect(0);
    setMissedLabels([]);
    setDone(false);
    setStartedAt(Date.now());
  }

  if (done) {
    const pctScore = Math.round((correct / trials.length) * 100);
    const hardest = contrast.labels
      .map((label, k) => ({ label, misses: missedLabels.filter((m) => m === k).length }))
      .filter((x) => x.misses > 0)
      .sort((a, b) => b.misses - a.misses);
    return (
      <div className="drill">
        <section className="card drill-done" aria-live="polite">
          <span className="drill-done-emoji" aria-hidden="true">
            {pctScore >= 90 ? '🎉' : pctScore >= 70 ? '👏' : '💪'}
          </span>
          <h1 className="drill-title">{pctScore}% heard right</h1>
          <p className="drill-intro">
            {pctScore >= 90
              ? 'Your ear has this one. Come back in a few days to keep it.'
              : pctScore >= 70
                ? 'Good progress. Another round tomorrow will lock it in.'
                : 'These sounds are hard at first. Short rounds on different days work better than one long one.'}
          </p>
          {hardest.length > 0 && <p className="drill-note">Most missed: {hardest.map((h) => h.label).join(', ')}</p>}
          <p className="drill-tip">{contrast.tip}</p>
          <div className="drill-actions">
            <button type="button" className="btn btn-primary" onClick={again}>
              Another round
            </button>
            <Link to="/sounds" className="btn">
              All sounds
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="drill">
      <header className="drill-round-head">
        <Link to="/sounds" className="icon-btn" aria-label="Back to sound training">
          ✕
        </Link>
        <ProgressBar value={(i + (picked !== null ? 1 : 0)) / trials.length} />
      </header>
      <h1 className="drill-title drill-title-sm" lang={course.speechLang}>
        {contrast.title}
      </h1>
      <p className="drill-intro">{contrast.tip}</p>

      <div className="drill-play-wrap">
        <button
          type="button"
          className="drill-play"
          onClick={() => play(set[trial.answer].text)}
          aria-label="Play the word again"
        >
          <SpeakerIcon />
        </button>
        <p className="drill-play-label">Which word did you hear?</p>
      </div>

      <div className="drill-options" role="group" aria-label="Choices">
        {set.map((w, k) => {
          const state = picked === null ? '' : k === trial.answer ? ' is-right' : k === picked ? ' is-wrong' : ' is-dim';
          return (
            <div key={k} className={`drill-option${state}`}>
              <button type="button" className="drill-option-main" onClick={() => pick(k)} disabled={picked !== null}>
                <span className="drill-option-label">{contrast.labels[k]}</span>
                <span className="drill-option-text" lang={course.speechLang}>
                  {w.text}
                </span>
                {showRoman && w.romanization && <span className="drill-option-roman">{w.romanization}</span>}
                {picked !== null && <span className="drill-option-meaning">{w.meaning}</span>}
              </button>
              {picked !== null && (
                <button type="button" className="drill-option-play" onClick={() => play(w.text)} aria-label={`Play ${w.text}`}>
                  <SpeakerIcon />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {picked !== null && (
        <div className={`drill-feedback ${picked === trial.answer ? 'is-right' : 'is-wrong'}`} role="status">
          <p>
            {picked === trial.answer
              ? 'Right!'
              : `That was “${set[trial.answer].text}” (${contrast.labels[trial.answer]}). Tap the speakers to compare.`}
          </p>
          <button type="button" className="btn btn-primary btn-block" onClick={next} autoFocus>
            {i + 1 >= trials.length ? 'See results' : 'Continue'}
          </button>
        </div>
      )}
    </div>
  );
}
