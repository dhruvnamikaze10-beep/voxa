import type { ExerciseComponentProps, ListenTilesExercise } from '../../types';
import SpeakerButton from '../SpeakerButton';
import { ExerciseTitle, TileBoard } from './parts';
import './exercises.css';

export default function ListenTiles({ exercise, course, locked, onResponseChange }: ExerciseComponentProps<ListenTilesExercise>) {
  return (
    <div className="ex">
      <ExerciseTitle>Tap what you hear</ExerciseTitle>
      <div className="ex-listen">
        <SpeakerButton text={exercise.sentence.text} size="lg" autoPlay slowButton />
      </div>
      <TileBoard tiles={exercise.tiles} locked={locked} lang={course.speechLang} onResponseChange={onResponseChange} />
    </div>
  );
}
