import type { ExerciseComponentProps, TranslateTilesExercise } from '../../types';
import SpeakerButton from '../SpeakerButton';
import { ExerciseTitle, TargetText, TileBoard } from './parts';
import './exercises.css';

export default function TranslateTiles({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<TranslateTilesExercise>) {
  const toEn = exercise.direction === 'to-en';
  const { sentence } = exercise;

  return (
    <div className="ex">
      <ExerciseTitle>{toEn ? 'Translate this sentence' : `Write this in ${course.name}`}</ExerciseTitle>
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
      <TileBoard
        tiles={exercise.tiles}
        locked={locked}
        lang={toEn ? 'en' : course.speechLang}
        speakTiles={!toEn}
        onResponseChange={onResponseChange}
      />
    </div>
  );
}
