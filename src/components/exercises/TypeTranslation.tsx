import type { ExerciseComponentProps, TypeTranslationExercise } from '../../types';
import SpeakerButton from '../SpeakerButton';
import { canTypeTarget } from '../../lib/course';
import { ExerciseTitle, SpecialChars, TargetText } from './parts';
import { useTextAnswer } from './useTextAnswer';
import './exercises.css';

export default function TypeTranslation({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<TypeTranslationExercise>) {
  const toEn = exercise.direction === 'to-en';
  const { sentence } = exercise;
  const { value, ref, change, insert } = useTextAnswer<HTMLTextAreaElement>(onResponseChange);
  const showChars = !toEn && canTypeTarget(course);

  return (
    <div className="ex">
      <ExerciseTitle>{toEn ? 'Write this in English' : `Write this in ${course.name}`}</ExerciseTitle>
      <div className="ex-bubble-row">
        <span className="ex-coach" aria-hidden="true">
          🦜
        </span>
        <div className="ex-bubble">
          {toEn ? (
            <>
              <SpeakerButton text={sentence.text} autoPlay />
              <TargetText text={sentence.text} romanization={sentence.romanization} lang={course.speechLang} />
            </>
          ) : (
            <span lang="en">{exercise.prompt}</span>
          )}
        </div>
      </div>
      <label className="sr-only" htmlFor={`${exercise.id}-input`}>
        Your translation
      </label>
      <textarea
        id={`${exercise.id}-input`}
        ref={ref}
        className="ex-textarea"
        lang={toEn ? 'en' : course.speechLang}
        placeholder={toEn ? 'Type in English' : `Type in ${course.name}`}
        value={value}
        readOnly={locked}
        rows={3}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => {
          // Enter submits (handled by the lesson player); Shift+Enter adds a newline.
          if (e.key === 'Enter' && !e.shiftKey) e.preventDefault();
        }}
      />
      {showChars && <SpecialChars chars={course.specialChars} disabled={locked} onInsert={insert} />}
    </div>
  );
}
