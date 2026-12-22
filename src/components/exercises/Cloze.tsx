import { useState } from 'react';
import type { ClozeExercise, ExerciseComponentProps } from '../../types';
import { playSfx } from '../../lib/sfx';
import { ExerciseTitle, SpecialChars } from './parts';
import { useTextAnswer } from './useTextAnswer';
import './exercises.css';

/** Fill the gap: type the missing word(s) (latin scripts) or pick them from four options. */
export default function Cloze({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<ClozeExercise>) {
  const { sentence, before, after, choices } = exercise;
  const [picked, setPicked] = useState<string | null>(null);
  const { value, ref, change, insert } = useTextAnswer<HTMLInputElement>(onResponseChange);
  const filled = choices ? picked : value.trim();
  const gapWidth = `${Math.max(3, exercise.answer.length + 1)}ch`;

  const pick = (choice: string) => {
    if (locked) return;
    playSfx('tap');
    setPicked(choice);
    onResponseChange(choice);
  };

  return (
    <div className="ex">
      <ExerciseTitle>Fill in the missing {exercise.answer.includes(' ') ? 'words' : 'word'}</ExerciseTitle>
      <div className="card ex-cloze-card">
        <p className="ex-cloze-sentence" lang={course.speechLang}>
          {before}
          <span className={`ex-cloze-gap${filled ? ' is-filled' : ''}`} style={{ minWidth: gapWidth }}>
            {filled || <span className="sr-only">blank</span>}
          </span>
          {after}
        </p>
        <p className="ex-cloze-meaning" lang="en">
          {sentence.translation}
        </p>
      </div>

      {choices ? (
        <div className="ex-choices" role="radiogroup" aria-label="Choices">
          {choices.map((c, i) => (
            <button
              key={`${c}-${i}`}
              type="button"
              role="radio"
              aria-checked={picked === c}
              className={`ex-choice${picked === c ? ' is-selected' : ''}`}
              disabled={locked}
              onClick={() => pick(c)}
            >
              <span className="ex-choice-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="ex-choice-label" lang={course.speechLang}>
                {c}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <label className="sr-only" htmlFor={`${exercise.id}-input`}>
            Missing word
          </label>
          <input
            id={`${exercise.id}-input`}
            ref={ref}
            className="ex-input"
            lang={course.speechLang}
            placeholder={`Type the missing ${course.name} word`}
            value={value}
            readOnly={locked}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => change(e.target.value)}
          />
          <SpecialChars chars={course.specialChars} disabled={locked} onInsert={insert} />
        </>
      )}
    </div>
  );
}
