import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SpeakerIcon } from '../components/MicCheck';
import { useNow } from '../hooks/useNow';
import { useVoice } from '../hooks/useVoice';
import { learnedItemIds } from '../lib/course';
import { strength } from '../lib/srs';
import { stripAccents } from '../lib/text';
import { useActiveCourse, useAppState } from '../store/AppStore';
import './Words.css';

type Filter = 'all' | 'words' | 'phrases' | 'weak';

interface Entry {
  id: string;
  kind: 'word' | 'phrase';
  text: string;
  translation: string;
  romanization?: string;
  emoji?: string;
  strength: number;
}

const FILTERS: [Filter, string][] = [
  ['all', 'All'],
  ['words', 'Words'],
  ['phrases', 'Phrases'],
  ['weak', 'Needs practice'],
];

const fold = (s: string) => stripAccents(s.toLowerCase());

/** Phrasebook: everything learned so far in the active course, with audio and strength. */
export default function Words() {
  const active = useActiveCourse();
  const { settings } = useAppState();
  const { say } = useVoice();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [playing, setPlaying] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const now = useNow(60_000);
  const course = active?.course;
  const progress = active?.progress;
  const units = useMemo(() => {
    if (!course || !progress) return [];
    const learned = learnedItemIds(course, progress.completed);
    const words = new Set(learned.words);
    const sentences = new Set(learned.sentences);
    return course.units
      .map((unit) => {
        const entries: Entry[] = [];
        for (const lesson of unit.lessons) {
          for (const w of lesson.words)
            if (words.has(w.id))
              entries.push({ id: w.id, kind: 'word', text: w.text, translation: w.translation, romanization: w.romanization, emoji: w.emoji, strength: strength(progress.srs[w.id], now) });
          for (const s of lesson.sentences)
            if (sentences.has(s.id))
              entries.push({ id: s.id, kind: 'phrase', text: s.text, translation: s.translation, romanization: s.romanization, strength: strength(progress.srs[s.id], now) });
        }
        return { unit, entries };
      })
      .filter((u) => u.entries.length > 0);
  }, [course, progress, now]);

  if (!course) return null;
  const showRoman = settings.showRomanization;
  const q = fold(deferredQuery.trim());
  const total = units.reduce((n, u) => n + u.entries.length, 0);

  const visible = units
    .map(({ unit, entries }) => ({
      unit,
      entries: entries.filter((e) => {
        if (filter === 'words' && e.kind !== 'word') return false;
        if (filter === 'phrases' && e.kind !== 'phrase') return false;
        if (filter === 'weak' && e.strength >= 0.5) return false;
        if (!q) return true;
        return [e.text, e.translation, e.romanization ?? ''].some((f) => fold(f).includes(q));
      }),
    }))
    .filter((u) => u.entries.length > 0);

  const play = async (e: Entry, slow = false) => {
    const key = e.id + (slow ? ':slow' : '');
    setPlaying(key);
    await say(e.text, { slow });
    setPlaying((p) => (p === key ? null : p));
  };

  return (
    <div className="words">
      <header className="words-head">
        <h1 className="words-title">My words</h1>
        <p className="muted">
          {total === 0
            ? `Finish your first ${course.name} lesson and its words will appear here.`
            : `${total} ${course.name} words and phrases you've learned. Tap one to hear it.`}
        </p>
      </header>

      {total > 0 && (
        <>
          <div className="words-tools">
            <label className="sr-only" htmlFor="words-search">
              Search your words
            </label>
            <input
              id="words-search"
              className="words-search"
              type="search"
              placeholder={`Search in English or ${course.name}…`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
            <div className="words-filters" role="group" aria-label="Show">
              {FILTERS.map(([f, label]) => (
                <button
                  key={f}
                  type="button"
                  className={'chip words-filter' + (filter === f ? ' is-active' : '')}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="muted words-empty">
              {filter === 'weak' && !q ? 'Nothing needs practice right now. Nice work!' : 'No matches.'}
            </p>
          ) : (
            visible.map(({ unit, entries }) => (
              <section key={unit.id} className="card words-unit" aria-labelledby={`words-${unit.id}`}>
                <h2 id={`words-${unit.id}`} className="words-unit-title">
                  {unit.title}
                </h2>
                <ul className="words-list">
                  {entries.map((e) => (
                    <li key={e.id} className={`words-item words-item--${e.kind}`}>
                      <button
                        type="button"
                        className={'words-play' + (playing === e.id ? ' is-playing' : '')}
                        onClick={() => void play(e)}
                        aria-label={`Play ${e.text}`}
                      >
                        {e.emoji ? (
                          <span className="words-emoji" aria-hidden="true">
                            {e.emoji}
                          </span>
                        ) : (
                          <SpeakerIcon />
                        )}
                      </button>
                      <button type="button" className="words-text" onClick={() => void play(e)}>
                        <span className="words-target" lang={course.speechLang}>
                          {e.text}
                        </span>
                        {showRoman && e.romanization && <span className="words-roman">{e.romanization}</span>}
                        <span className="words-en">{e.translation}</span>
                      </button>
                      <button
                        type="button"
                        className={'words-slow' + (playing === e.id + ':slow' ? ' is-playing' : '')}
                        onClick={() => void play(e, true)}
                        aria-label={`Play ${e.text} slowly`}
                        title="Slow"
                      >
                        <span aria-hidden="true">🐢</span>
                      </button>
                      <span
                        className={'words-strength' + (e.strength < 0.34 ? ' is-weak' : e.strength < 0.67 ? ' is-mid' : '')}
                        role="meter"
                        aria-label={`Strength of ${e.text}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(e.strength * 100)}
                        title={`Strength ${Math.round(e.strength * 100)}%`}
                      >
                        <span style={{ height: `${Math.max(12, e.strength * 100)}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}

          <Link to="/practice/review" className="btn btn-primary btn-block words-cta">
            Practise weak words
          </Link>
        </>
      )}
    </div>
  );
}
