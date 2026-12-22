import { useEffect, useRef, useState } from 'react';
import type { ExerciseComponentProps, MatchPairsExercise } from '../../types';
import { useVoice } from '../../hooks/useVoice';
import { playSfx } from '../../lib/sfx';
import { shuffle } from '../../lib/text';
import { ExerciseTitle, TargetText } from './parts';
import './exercises.css';

type Side = 'target' | 'english';

export default function MatchPairs({ exercise, course, locked, onResult }: ExerciseComponentProps<MatchPairsExercise>) {
  const { say } = useVoice();
  const [columns] = useState(() => ({ target: shuffle(exercise.pairs), english: shuffle(exercise.pairs) }));
  const [picked, setPicked] = useState<{ target: string | null; english: string | null }>({ target: null, english: null });
  const [matched, setMatched] = useState<ReadonlySet<string>>(() => new Set());
  const [wrong, setWrong] = useState<{ target: string; english: string } | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reported = useRef(false);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const tap = (side: Side, id: string, text: string) => {
    if (locked || matched.has(id)) return;
    if (side === 'target') void say(text, { voice: exercise.voice });
    else playSfx('tap');

    const next = { ...picked, [side]: picked[side] === id ? null : id };
    if (!next.target || !next.english) {
      setPicked(next);
      return;
    }

    if (next.target === next.english) {
      const nowMatched = new Set(matched).add(id);
      setMatched(nowMatched);
      setPicked({ target: null, english: null });
      if (nowMatched.size === exercise.pairs.length && !reported.current) {
        reported.current = true;
        onResult({ correct: true, correctAnswer: '' });
      } else {
        playSfx('tap');
      }
    } else {
      playSfx('wrong');
      setWrong({ target: next.target, english: next.english });
      setPicked({ target: null, english: null });
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setWrong(null), 600);
    }
  };

  const cls = (side: Side, id: string) => {
    if (matched.has(id)) return 'ex-match is-matched';
    if (wrong && wrong[side] === id) return 'ex-match is-wrong';
    if (picked[side] === id) return 'ex-match is-selected';
    return 'ex-match';
  };

  return (
    <div className="ex">
      <ExerciseTitle>Tap the matching pairs</ExerciseTitle>
      <div className="ex-match-grid">
        <div className="ex-match-col" role="group" aria-label={course.name}>
          {columns.target.map((p) => (
            <button
              key={p.id}
              type="button"
              className={cls('target', p.id)}
              disabled={locked || matched.has(p.id)}
              aria-pressed={picked.target === p.id}
              onClick={() => tap('target', p.id, p.target)}
            >
              <TargetText text={p.target} romanization={p.romanization} lang={course.speechLang} />
            </button>
          ))}
        </div>
        <div className="ex-match-col" role="group" aria-label="English">
          {columns.english.map((p) => (
            <button
              key={p.id}
              type="button"
              className={cls('english', p.id)}
              disabled={locked || matched.has(p.id)}
              aria-pressed={picked.english === p.id}
              onClick={() => tap('english', p.id, p.english)}
            >
              <span lang="en">{p.english}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
