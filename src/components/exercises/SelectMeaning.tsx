import { useState } from 'react';
import type { ExerciseComponentProps, SelectMeaningExercise } from '../../types';
import SpeakerButton from '../SpeakerButton';
import { playSfx } from '../../lib/sfx';
import { ExerciseTitle, TargetText } from './parts';
import './exercises.css';

export default function SelectMeaning({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<SelectMeaningExercise>) {
  const [selected, setSelected] = useState<string | null>(null);
  const { word } = exercise;

  const pick = (choice: string) => {
    if (locked) return;
    playSfx('tap');
    setSelected(choice);
    onResponseChange(choice);
  };

  return (
    <div className="ex">
      <ExerciseTitle>{exercise.title ?? 'What does this mean?'}</ExerciseTitle>
      <div className="ex-prompt-row">
        <SpeakerButton text={word.text} voice={exercise.voice} autoPlay />
        <TargetText text={word.text} romanization={word.romanization} lang={course.speechLang} className="ex-target-xl" />
      </div>
      <div className="ex-choices" role="radiogroup" aria-label="Choices">
        {exercise.choices.map((c, i) => (
          <button
            key={`${c}-${i}`}
            type="button"
            role="radio"
            aria-checked={selected === c}
            className={`ex-choice${selected === c ? ' is-selected' : ''}`}
            disabled={locked}
            onClick={() => pick(c)}
          >
            <span className="ex-choice-num" aria-hidden="true">
              {i + 1}
            </span>
            <span className="ex-choice-label">{c}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
