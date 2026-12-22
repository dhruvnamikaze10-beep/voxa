import type { CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import SpeakerButton from '../components/SpeakerButton';
import { useNow } from '../hooks/useNow';
import { findUnit, nodeStatus } from '../lib/course';
import { strength } from '../lib/srs';
import { useActiveCourse, useAppState } from '../store/AppStore';
import './Guide.css';

function Roman({ text, show }: { text?: string; show: boolean }) {
  if (!show || !text) return null;
  return <span className="guide-roman">{text}</span>;
}

export default function Guide() {
  const { unitId = '' } = useParams();
  const { settings } = useAppState();
  const active = useActiveCourse();
  const now = useNow(60_000);
  if (!active) return null;

  const { course, progress } = active;
  const unit = findUnit(course, unitId);
  const unitIndex = course.units.findIndex((u) => u.id === unitId);
  const showRoman = settings.showRomanization;
  const lang = course.speechLang;

  if (!unit) {
    return (
      <div className="guide stack">
        <Link to="/learn" className="guide-back">
          <span aria-hidden="true">←</span> Back to path
        </Link>
        <div className="card guide-empty">
          <span aria-hidden="true">🧭</span>
          <h1 className="guide-h2">We couldn't find that unit</h1>
          <p className="muted">It may belong to a different course.</p>
        </div>
      </div>
    );
  }

  const talkId = `${unit.id}:talk`;
  const talkOpen = nodeStatus(course, progress.completed, talkId) !== 'locked';

  return (
    <div className="guide stack" style={{ '--unit-color': `var(--unit-${unitIndex % 6})` } as CSSProperties}>
      <Link to="/learn" className="guide-back">
        <span aria-hidden="true">←</span> Back to path
      </Link>

      <header className="guide-head">
        <p className="guide-kicker">
          Unit {unitIndex + 1} guide · {course.flag} {course.name}
        </p>
        <h1 className="guide-title">{unit.title}</h1>
        <p className="guide-desc">{unit.description}</p>
      </header>

      <section className="card guide-section" aria-labelledby="guide-tip">
        <h2 id="guide-tip" className="guide-h2">
          <span aria-hidden="true">💡</span> {unit.tip.title}
        </h2>
        {unit.tip.body.map((p, i) => (
          <p key={i} className="guide-para">
            {p}
          </p>
        ))}
        {unit.tip.examples.length > 0 && (
          <ul className="guide-examples">
            {unit.tip.examples.map((ex, i) => (
              <li key={i} className="guide-example">
                <SpeakerButton text={ex.text} />
                <span className="guide-example-text">
                  <span className="guide-target" lang={lang}>
                    {ex.text}
                  </span>
                  <Roman text={ex.romanization} show={showRoman} />
                  <span className="guide-en">{ex.translation}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="guide-section-plain" aria-labelledby="guide-vocab">
        <h2 id="guide-vocab" className="guide-h2">
          Vocabulary
        </h2>
        {unit.lessons.map((lesson, li) => (
          <div key={lesson.id} className="card guide-lesson">
            <h3 className="guide-h3">
              <span className="guide-lesson-num">Lesson {li + 1}</span> {lesson.title}
              {progress.completed[lesson.id] && (
                <span className="guide-done" aria-label="completed">
                  ✓
                </span>
              )}
            </h3>
            <ul className="guide-words">
              {lesson.words.map((w) => {
                const s = strength(progress.srs[w.id], now);
                return (
                  <li key={w.id} className="guide-word">
                    <span className="guide-word-emoji" aria-hidden="true">
                      {w.emoji ?? '•'}
                    </span>
                    <span className="guide-word-text">
                      <span className="guide-target" lang={lang}>
                        {w.text}
                      </span>
                      <Roman text={w.romanization} show={showRoman} />
                      <span className="guide-en">{w.translation}</span>
                    </span>
                    <div
                      className="meter guide-meter"
                      role="meter"
                      aria-label={`Strength of ${w.text}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(s * 100)}
                    >
                      <span style={{ width: `${s * 100}%` }} />
                    </div>
                    <SpeakerButton text={w.text} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section className="card guide-section" aria-labelledby="guide-dialogue">
        <h2 id="guide-dialogue" className="guide-h2">
          <span aria-hidden="true">💬</span> Conversation: {unit.dialogue.title}
        </h2>
        <p className="guide-para muted">{unit.dialogue.scene}</p>
        <ol className="guide-chat">
          {unit.dialogue.turns.map((t, i) => (
            <li key={i} className={`guide-turn guide-turn--${t.speaker}`}>
              <span className="sr-only">{t.speaker === 'coach' ? 'Coach:' : 'You:'}</span>
              <div className="guide-bubble">
                <span className="guide-target" lang={lang}>
                  {t.text}
                </span>
                <Roman text={t.romanization} show={showRoman} />
                <span className="guide-en">{t.translation}</span>
              </div>
              <SpeakerButton text={t.text} />
            </li>
          ))}
        </ol>
        {talkOpen ? (
          <Link to={`/talk/${unit.id}`} className="btn btn-primary btn-block">
            <span aria-hidden="true">🎙️</span> Practise this conversation
          </Link>
        ) : (
          <p className="guide-hint">Finish the unit's lessons to practise this conversation out loud.</p>
        )}
      </section>
    </div>
  );
}
