import { useEffect } from 'react';
import type { ExerciseComponentProps, LetterIntroExercise } from '../../types';
import SpeakerButton from '../SpeakerButton';
import { useVoice } from '../../hooks/useVoice';
import { SpeakerIcon } from '../MicCheck';
import { ExerciseTitle } from './parts';
import './LetterIntro.css';

/** Teaching card: meet a new letter, hear it, see it in a word. */
export default function LetterIntro({ exercise, course, onResponseChange }: ExerciseComponentProps<LetterIntroExercise>) {
  const { letter } = exercise;
  const { say } = useVoice();

  // Nothing to answer: the footer's button is ready straight away.
  useEffect(() => {
    onResponseChange('seen');
  }, [onResponseChange]);

  return (
    <div className="ex li">
      <ExerciseTitle>New letter</ExerciseTitle>
      <div className="li-card">
        <span className="li-char" lang={course.speechLang}>
          {letter.char}
        </span>
        <div className="li-sound-row">
          <SpeakerButton text={letter.char} voice="letter" size="lg" autoPlay slowButton />
          <span className="li-sound">
            <span className="sr-only">Sounds like </span>“{letter.sound}”
          </span>
        </div>
        <p className="li-hint">{letter.hint}</p>
      </div>

      <button type="button" className="li-example" onClick={() => void say(letter.example.text)}>
        <span className="li-example-play" aria-hidden="true">
          <SpeakerIcon />
        </span>
        <span className="li-example-text">
          <span className="li-example-kicker">Example</span>
          <span className="li-example-word" lang={course.speechLang}>
            {letter.example.text}
          </span>
          {letter.example.romanization && <span className="li-example-roman">{letter.example.romanization}</span>}
          <span className="li-example-en">{letter.example.translation}</span>
        </span>
        <span className="sr-only">Play the example</span>
      </button>
    </div>
  );
}
