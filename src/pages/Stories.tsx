import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SpeakerIcon } from '../components/MicCheck';
import { getExtras } from '../data/extras';
import { useVoice } from '../hooks/useVoice';
import { glossary, lookupGloss, storyUnlocked } from '../lib/drills';
import { playSfx } from '../lib/sfx';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import type { Course, Story, StoryLine } from '../types';
import './drills.css';

/** Short stories built from the words you know: listen while you read, tap words for meanings. */
export default function Stories() {
  const { storyId } = useParams();
  const active = useActiveCourse();
  if (!active) return null;
  const { course, progress } = active;
  const stories = getExtras(course.id).stories;
  const story = storyId ? stories.find((s) => s.id === storyId) : undefined;
  if (story && storyUnlocked(course, story, progress.completed)) return <StoryReader key={story.id} course={course} story={story} />;

  return (
    <div className="drill">
      <header>
        <Link to="/practice" className="drill-back">
          ← Practice
        </Link>
        <h1 className="drill-title">Stories</h1>
        <p className="drill-intro">
          Short stories that use the words you’ve learned. Listen first without the English, then read along. Lots of easy
          listening and reading is how new words stick.
        </p>
      </header>
      <ul className="drill-list">
        {stories.map((s) => {
          const unitIndex = course.units.findIndex((u) => u.id === s.unitId);
          const open = storyUnlocked(course, s, progress.completed);
          const read = progress.stories[s.id];
          return (
            <li key={s.id}>
              {open ? (
                <Link to={`/stories/${s.id}`} className="card drill-item">
                  <span className="drill-item-icon" aria-hidden="true">
                    {s.emoji}
                  </span>
                  <span className="drill-item-text">
                    <span className="drill-item-title">{s.title}</span>
                    <span className="drill-item-sub">
                      Unit {unitIndex + 1} · {s.lines.length} lines
                    </span>
                  </span>
                  <span className="drill-item-meta">{read ? <strong aria-label="Read">✓</strong> : <span>New</span>}</span>
                </Link>
              ) : (
                <div className="card drill-item is-locked" aria-disabled="true">
                  <span className="drill-item-icon" aria-hidden="true">
                    🔒
                  </span>
                  <span className="drill-item-text">
                    <span className="drill-item-title">{s.title}</span>
                    <span className="drill-item-sub">Unlocks after the first lesson of Unit {unitIndex + 1}</span>
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Splits a line into tappable words (tiles for Japanese). */
function wordsOf(course: Course, line: StoryLine): string[] {
  if (course.script === 'japanese' && line.tokens?.length) return line.tokens;
  return line.text.split(/\s+/).filter(Boolean);
}

function StoryReader({ course, story }: { course: Course; story: Story }) {
  const { say, stop } = useVoice();
  const dispatch = useDispatch();
  const { settings } = useAppState();
  const gloss = useMemo(() => glossary(course), [course]);
  const [showEnglish, setShowEnglish] = useState(false);
  const [shown, setShown] = useState<ReadonlySet<number>>(() => new Set());
  const [playing, setPlaying] = useState<number | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [tapped, setTapped] = useState<{ line: number; word: string; meaning?: string } | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [saved, setSaved] = useState(false);
  const aliveRef = useRef(true);
  const runRef = useRef(0);
  const [startedAt] = useState(() => Date.now());
  const spaceless = course.script === 'japanese';

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      runRef.current++;
      stop();
    };
  }, [stop]);

  async function playLine(k: number) {
    runRef.current++;
    setAutoplay(false);
    setPlaying(k);
    await say(story.lines[k].text, { recordings: true });
    if (aliveRef.current) setPlaying((p) => (p === k ? null : p));
  }

  async function playAll() {
    const run = ++runRef.current;
    setAutoplay(true);
    for (let k = 0; k < story.lines.length; k++) {
      if (!aliveRef.current || run !== runRef.current) return;
      setPlaying(k);
      document.getElementById(`${story.id}-line-${k}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      await say(story.lines[k].text, { recordings: true });
      await new Promise((r) => setTimeout(r, 450));
    }
    if (aliveRef.current && run === runRef.current) {
      setPlaying(null);
      setAutoplay(false);
    }
  }

  function stopAll() {
    runRef.current++;
    stop();
    setPlaying(null);
    setAutoplay(false);
  }

  function tapWord(line: number, word: string) {
    const clean = word.replace(/[.,!?;:¿¡"«»“”…。、！？]/g, '');
    setTapped({ line, word: clean, meaning: lookupGloss(gloss, word) });
    void say(clean, { recordings: true });
  }

  function answer(q: number, choice: string) {
    if (answers[q] !== undefined) return;
    const right = choice === story.questions[q].answer;
    playSfx(right ? 'correct' : 'wrong');
    const next = { ...answers, [q]: choice };
    setAnswers(next);
    if (Object.keys(next).length === story.questions.length && !saved) {
      const correct = story.questions.filter((qq, k) => next[k] === qq.answer).length;
      const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      dispatch({ type: 'story-read', storyId: story.id });
      dispatch({ type: 'finish-session', mode: 'drill', accuracy: correct / story.questions.length, mistakes: story.questions.length - correct, seconds });
      setSaved(true);
    }
  }

  const correctCount = story.questions.filter((q, k) => answers[k] === q.answer).length;
  const allAnswered = Object.keys(answers).length === story.questions.length;

  return (
    <div className="drill">
      <header>
        <Link to="/stories" className="drill-back">
          ← Stories
        </Link>
        <h1 className="drill-title">
          <span aria-hidden="true">{story.emoji}</span> {story.title}
        </h1>
      </header>

      <div className="drill-toolbar">
        {autoplay ? (
          <button type="button" className="btn btn-sm" onClick={stopAll}>
            ■ Stop
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => void playAll()}>
            ▶ Listen to the story
          </button>
        )}
        <label className="drill-switch">
          <input type="checkbox" checked={showEnglish} onChange={(e) => setShowEnglish(e.target.checked)} /> English
        </label>
      </div>
      <p className="drill-help">Tap any word to hear it and see what it means.</p>

      <ol className="card drill-story">
        {story.lines.map((line, k) => {
          const english = showEnglish || shown.has(k);
          return (
            <li key={k} id={`${story.id}-line-${k}`} className={`drill-story-line${playing === k ? ' is-playing' : ''}`}>
              <button type="button" className="drill-option-play" onClick={() => void playLine(k)} aria-label={`Play line ${k + 1}`}>
                <SpeakerIcon />
              </button>
              <div className="drill-story-body">
                <p className={`drill-story-text${spaceless ? ' is-spaceless' : ''}`} lang={course.speechLang}>
                  {wordsOf(course, line).map((w, wi) => (
                    <button key={wi} type="button" className="drill-word" onClick={() => tapWord(k, w)}>
                      {w}
                    </button>
                  ))}
                </p>
                {settings.showRomanization && line.romanization && <p className="drill-line-roman">{line.romanization}</p>}
                {tapped?.line === k && (
                  <p className="drill-gloss" role="status">
                    <strong lang={course.speechLang}>{tapped.word}</strong> — {tapped.meaning ?? 'not in your word list yet (see the English below)'}
                  </p>
                )}
                {english ? (
                  <p className="drill-line-meaning">{line.translation}</p>
                ) : (
                  <button type="button" className="drill-reveal" onClick={() => setShown(new Set(shown).add(k))}>
                    Show English
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <section className="card drill-quiz" aria-labelledby="quiz-title">
        <h2 id="quiz-title" className="drill-h2">
          Did you follow it?
        </h2>
        {story.questions.map((q, k) => (
          <div key={k} className="drill-question">
            <p className="drill-question-text">{q.question}</p>
            <div className="drill-question-choices">
              {q.choices.map((c) => {
                const chosen = answers[k];
                const state = chosen === undefined ? '' : c === q.answer ? ' is-right' : c === chosen ? ' is-wrong' : ' is-dim';
                return (
                  <button key={c} type="button" className={`drill-choice${state}`} onClick={() => answer(k, c)} disabled={chosen !== undefined}>
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {allAnswered && (
          <p className="drill-result" role="status">
            {correctCount === story.questions.length ? '🎉 All right! ' : `${correctCount} of ${story.questions.length} right. `}
            Listen once more tomorrow: rereading easy stories is how words stick.
          </p>
        )}
      </section>
    </div>
  );
}
