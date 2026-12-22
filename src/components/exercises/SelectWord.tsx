import { useState } from 'react';
import type { ExerciseComponentProps, SelectWordExercise } from '../../types';
import { useVoice } from '../../hooks/useVoice';
import SpeakerButton from '../SpeakerButton';
import { playSfx } from '../../lib/sfx';
import { ExerciseTitle, TargetText } from './parts';
import './exercises.css';

export default function SelectWord({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<SelectWordExercise>) {
  const [selected, setSelected] = useState<string | null>(null);
  const { say } = useVoice();
  const pictures = exercise.choices.some((w) => w.emoji);
  const answer = exercise.choices.find((w) => w.id === exercise.answerId);

  const pick = (id: string, text: string) => {
    if (locked) return;
    playSfx('tap');
    // In listening mode the choices stay silent, or they would give the answer away.
    if (!exercise.listen) void say(text, { voice: exercise.voice });
    setSelected(id);
    onResponseChange(id);
  };

  return (
    <div className="ex">
      <ExerciseTitle>{renderTitle(exercise.title ?? 'Which one is “{prompt}”?', exercise.prompt)}</ExerciseTitle>
      {exercise.listen && answer && (
        <div className="ex-prompt-row ex-listen-row">
          <SpeakerButton text={answer.text} voice={exercise.voice} size="lg" autoPlay slowButton />
        </div>
      )}
      <div className={`ex-cards${pictures ? '' : ' is-text'}`} role="radiogroup" aria-label="Choices">
        {exercise.choices.map((w) => (
          <button
            key={w.id}
            type="button"
            role="radio"
            aria-checked={selected === w.id}
            className={`ex-card${selected === w.id ? ' is-selected' : ''}`}
            disabled={locked}
            onClick={() => pick(w.id, w.text)}
          >
            {pictures && (
              <span className="ex-card-emoji" aria-hidden="true">
                {w.emoji ?? '💬'}
              </span>
            )}
            <TargetText text={w.text} romanization={w.romanization} lang={course.speechLang} className="ex-card-text" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Puts the highlighted prompt where the title says `{prompt}`. */
function renderTitle(title: string, prompt: string) {
  const at = title.indexOf('{prompt}');
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at)}
      <span className="ex-title-em">{prompt}</span>
      {title.slice(at + '{prompt}'.length)}
    </>
  );
}
