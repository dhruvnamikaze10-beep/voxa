import type { ExerciseComponentProps, ListenTypeExercise } from '../../types';
import SpeakerButton from '../SpeakerButton';
import { canTypeTarget } from '../../lib/course';
import { ExerciseTitle, SpecialChars } from './parts';
import { useTextAnswer } from './useTextAnswer';
import './exercises.css';

export default function ListenType({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<ListenTypeExercise>) {
  const { value, ref, change, insert } = useTextAnswer<HTMLInputElement>(onResponseChange);

  return (
    <div className="ex">
      <ExerciseTitle>Type what you hear</ExerciseTitle>
      <div className="ex-listen">
        <SpeakerButton text={exercise.text} size="lg" autoPlay slowButton />
      </div>
      <label className="sr-only" htmlFor={`${exercise.id}-input`}>
        What you heard
      </label>
      <input
        id={`${exercise.id}-input`}
        ref={ref}
        type="text"
        className="ex-input"
        lang={course.speechLang}
        placeholder={`Type in ${course.name}`}
        value={value}
        readOnly={locked}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => change(e.target.value)}
      />
      {canTypeTarget(course) && <SpecialChars chars={course.specialChars} disabled={locked} onInsert={insert} />}
    </div>
  );
}
