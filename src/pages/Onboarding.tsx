import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import MicCheck from '../components/MicCheck';
import { COURSE_LIST } from '../data/courses';
import { courseStats } from '../lib/course';
import { isRecognitionSupported } from '../lib/speech';
import { useAppState, useDispatch } from '../store/AppStore';
import { DAILY_GOALS } from '../store/state';
import type { Course } from '../types';
import './Onboarding.css';

type Step = 'welcome' | 'language' | 'goal' | 'name' | 'mic';
const STEPS: Step[] = ['welcome', 'language', 'goal', 'name', 'mic'];

function sampleFor(course: Course): string {
  return course.units[0]?.lessons[0]?.words[0]?.text ?? course.nativeName;
}

export default function Onboarding() {
  const state = useAppState();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('welcome');
  const [course, setCourse] = useState<Course | null>(null);
  const [goal, setGoal] = useState<number>(20);
  const [name, setName] = useState('');
  const [micDone, setMicDone] = useState(false);

  if (state.onboarded && state.activeCourse) return <Navigate to="/learn" replace />;

  const index = STEPS.indexOf(step);
  const go = (s: Step) => setStep(s);
  const back = () => setStep(STEPS[Math.max(0, index - 1)]);

  const finish = () => {
    if (!course) return;
    dispatch({ type: 'onboard', name, course: course.id, dailyGoal: goal });
    navigate('/learn', { replace: true });
  };

  const onNameSubmit = (e: FormEvent) => {
    e.preventDefault();
    go('mic');
  };

  return (
    <div className="onb">
      {step !== 'welcome' && (
        <div className="onb-top">
          <button type="button" className="icon-btn onb-back" onClick={back} aria-label="Back">
            <span aria-hidden="true">←</span>
          </button>
          <div
            className="meter onb-progress"
            role="progressbar"
            aria-label="Setup progress"
            aria-valuemin={0}
            aria-valuemax={STEPS.length - 1}
            aria-valuenow={index}
          >
            <span style={{ width: `${(index / (STEPS.length - 1)) * 100}%` }} />
          </div>
        </div>
      )}

      <main className="onb-main" key={step}>
        {step === 'welcome' && (
          <section className="onb-hero" aria-labelledby="onb-hero-title">
            <div className="onb-hero-art" aria-hidden="true">
              <span className="onb-hero-bubble onb-hero-bubble--a">¡Hola!</span>
              <span className="onb-hero-mic">🎙️</span>
              <span className="onb-hero-bubble onb-hero-bubble--b">こんにちは</span>
              <span className="onb-hero-bubble onb-hero-bubble--c">Bonjour</span>
            </div>
            <p className="onb-wordmark">Voxa</p>
            <h1 id="onb-hero-title" className="onb-title">
              Speak a new language from day one
            </h1>
            <p className="onb-lead">
              Bite-sized lessons, a voice coach that listens, and practice that remembers what you forget.
            </p>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => go('language')}>
              Get started
            </button>
          </section>
        )}

        {step === 'language' && (
          <section className="onb-step" aria-labelledby="onb-lang-title">
            <h1 id="onb-lang-title" className="onb-step-title">
              What do you want to learn?
            </h1>
            <ul className="onb-langs">
              {COURSE_LIST.map((c) => {
                const selected = course?.id === c.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={'onb-lang' + (selected ? ' is-selected' : '')}
                      aria-pressed={selected}
                      onClick={() => setCourse(c)}
                    >
                      <span className="onb-lang-flag" aria-hidden="true">
                        {c.flag}
                      </span>
                      <span className="onb-lang-name">{c.name}</span>
                      <span className="onb-lang-native">{c.nativeName}</span>
                      <span className="chip">{courseStats(c).words} words</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="onb-actions">
              <button type="button" className="btn btn-primary btn-block" disabled={!course} onClick={() => go('goal')}>
                Continue
              </button>
            </div>
          </section>
        )}

        {step === 'goal' && (
          <section className="onb-step" aria-labelledby="onb-goal-title">
            <h1 id="onb-goal-title" className="onb-step-title">
              Pick a daily goal
            </h1>
            <p className="muted">You can change this any time in Settings.</p>
            <ul className="onb-goals">
              {DAILY_GOALS.map((g) => {
                const selected = goal === g.xp;
                return (
                  <li key={g.xp}>
                    <button
                      type="button"
                      className={'onb-goal' + (selected ? ' is-selected' : '')}
                      aria-pressed={selected}
                      onClick={() => setGoal(g.xp)}
                    >
                      <span className="onb-goal-label">{g.label}</span>
                      <span className="onb-goal-meta">
                        {g.minutes} min / day · {g.xp} XP
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="onb-actions">
              <button type="button" className="btn btn-primary btn-block" onClick={() => go('name')}>
                Continue
              </button>
            </div>
          </section>
        )}

        {step === 'name' && (
          <form className="onb-step" aria-labelledby="onb-name-title" onSubmit={onNameSubmit}>
            <h1 id="onb-name-title" className="onb-step-title">
              What should we call you?
            </h1>
            <label className="onb-field">
              <span className="sr-only">Your name</span>
              <input
                className="onb-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={24}
                autoComplete="given-name"
                autoFocus
              />
            </label>
            <p className="muted">Shown on your profile and the weekly league.</p>
            <div className="onb-actions">
              <button type="submit" className="btn btn-primary btn-block">
                Continue
              </button>
            </div>
          </form>
        )}

        {step === 'mic' && course && (
          <section className="onb-step" aria-labelledby="onb-mic-title">
            <h1 id="onb-mic-title" className="onb-step-title">
              Let's test your microphone
            </h1>
            <p className="muted">
              Voxa listens while you speak {course.name}. Try saying the word below. This step is optional.
            </p>
            {!isRecognitionSupported() && (
              <p className="onb-note" role="note">
                This browser can't recognise speech. Use Chrome, Edge or Safari for speaking exercises. Everything
                else works here.
              </p>
            )}
            <MicCheck lang={course.speechLang} sample={sampleFor(course)} onDone={() => setMicDone(true)} />
            <div className="onb-actions onb-actions--split">
              {!micDone && (
                <button type="button" className="btn btn-ghost" onClick={finish}>
                  Skip
                </button>
              )}
              <button type="button" className="btn btn-primary onb-grow" onClick={finish}>
                Start learning
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
