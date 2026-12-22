import type { ExerciseComponentProps } from '../../types';
import SelectMeaning from '../exercises/SelectMeaning';
import SelectWord from '../exercises/SelectWord';
import TranslateTiles from '../exercises/TranslateTiles';
import TypeTranslation from '../exercises/TypeTranslation';
import ListenTiles from '../exercises/ListenTiles';
import ListenType from '../exercises/ListenType';
import MatchPairs from '../exercises/MatchPairs';
import SpeakExerciseView from '../exercises/SpeakExercise';
import LetterIntro from '../exercises/LetterIntro';
import Cloze from '../exercises/Cloze';
import './ExerciseRenderer.css';

/** Picks the component for `exercise.kind`. Re-key it per attempt so state resets. */
export default function ExerciseRenderer(props: ExerciseComponentProps) {
  const { exercise, ...rest } = props;
  let body;
  switch (exercise.kind) {
    case 'letter-intro':
      body = <LetterIntro {...rest} exercise={exercise} />;
      break;
    case 'select-meaning':
      body = <SelectMeaning {...rest} exercise={exercise} />;
      break;
    case 'select-word':
      body = <SelectWord {...rest} exercise={exercise} />;
      break;
    case 'translate-tiles':
      body = <TranslateTiles {...rest} exercise={exercise} />;
      break;
    case 'type-translation':
      body = <TypeTranslation {...rest} exercise={exercise} />;
      break;
    case 'listen-tiles':
      body = <ListenTiles {...rest} exercise={exercise} />;
      break;
    case 'listen-type':
      body = <ListenType {...rest} exercise={exercise} />;
      break;
    case 'speak':
      body = <SpeakExerciseView {...rest} exercise={exercise} />;
      break;
    case 'match-pairs':
      body = <MatchPairs {...rest} exercise={exercise} />;
      break;
    case 'cloze':
      body = <Cloze {...rest} exercise={exercise} />;
      break;
  }
  return <div className="exr">{body}</div>;
}
