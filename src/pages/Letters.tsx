import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useVoice } from '../hooks/useVoice';
import { strength } from '../lib/srs';
import { useActiveCourse } from '../store/AppStore';
import type { Letter } from '../types';
import './Letters.css';

/** The alphabet chart: every letter with its sound, tap to hear it and see an example. */
export default function Letters() {
  const active = useActiveCourse();
  const { say } = useVoice();
  const [openId, setOpenId] = useState<string | null>(null);
  if (!active) return null;
  const { course, progress } = active;
  const { alphabet } = course;

  const tap = (l: Letter) => {
    setOpenId(l.id);
    void say(l.char, { voice: 'letter' });
  };

  return (
    <div className="letters">
      <header>
        <h1 className="letters-title">{alphabet.title}</h1>
        {alphabet.intro.map((p, i) => (
          <p key={i} className="letters-intro">
            {p}
          </p>
        ))}
      </header>

      {alphabet.lessons.map((lesson) => (
        <section key={lesson.id} className="card letters-group" aria-labelledby={`letters-${lesson.id}`}>
          <div className="letters-group-head">
            <h2 id={`letters-${lesson.id}`} className="letters-group-title">
              {lesson.title}
            </h2>
            <Link to={`/lesson/${lesson.id}`} className="btn btn-sm">
              Practise
            </Link>
          </div>
          <ul className="letters-grid">
            {lesson.letters.map((l) => {
              const s = strength(progress.srs[l.id]);
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    className={'letters-cell' + (openId === l.id ? ' is-open' : '')}
                    onClick={() => tap(l)}
                    aria-label={`${l.char}, sounds like ${l.sound}`}
                  >
                    <span className="letters-char" lang={course.speechLang}>
                      {l.char}
                    </span>
                    <span className="letters-sound">{l.sound}</span>
                    <span className="letters-bar" aria-hidden="true">
                      <span style={{ width: `${Math.round(s * 100)}%` }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {lesson.letters
            .filter((l) => l.id === openId)
            .map((l) => (
              <button key={l.id} type="button" className="letters-detail" onClick={() => void say(l.example.text)}>
                <span className="letters-detail-hint">{l.hint}</span>
                <span className="letters-detail-ex">
                  <span aria-hidden="true">🔊 </span>
                  <span lang={course.speechLang}>{l.example.text}</span>
                  {l.example.romanization && <span className="letters-detail-roman"> · {l.example.romanization}</span>}
                  <span className="letters-detail-en"> · {l.example.translation}</span>
                </span>
              </button>
            ))}
        </section>
      ))}
    </div>
  );
}
