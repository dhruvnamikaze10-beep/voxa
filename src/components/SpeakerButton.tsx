import { useEffect, useRef, useState } from 'react';
import { useVoice } from '../hooks/useVoice';
import { useAppState } from '../store/AppStore';
import type { ClipVoice } from '../lib/clipKey';
import './SpeakerButton.css';

interface SpeakerButtonProps {
  text: string;
  size?: 'md' | 'lg';
  /** Play once on mount when the learner has `autoPlayAudio` enabled. */
  autoPlay?: boolean;
  /** Adds a turtle button that plays the text slowly. */
  slowButton?: boolean;
  /** Which recordings to use ('letter' for alphabet letters). */
  voice?: ClipVoice;
}

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true" focusable="false">
      <path d="M4 9.5h3.2L12 5.4v13.2l-4.8-4.1H4z" fill="currentColor" />
      <path
        d="M15.3 8.6a4.6 4.6 0 0 1 0 6.8M17.9 6a8.3 8.3 0 0 1 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Plays target-language `text` through the voice coach. */
export default function SpeakerButton({ text, size = 'md', autoPlay = false, slowButton = false, voice }: SpeakerButtonProps) {
  const { say } = useVoice();
  const { settings } = useAppState();
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);
  const run = useRef(0);

  // Latest values for the mount-only autoplay effect.
  const latest = useRef({ say, text, voice, autoPlay, enabled: settings.autoPlayAudio });
  useEffect(() => {
    latest.current = { say, text, voice, autoPlay, enabled: settings.autoPlayAudio };
  });

  useEffect(() => {
    const { say: speakNow, text: t, voice: v, autoPlay: wantAuto, enabled } = latest.current;
    if (wantAuto && enabled) void speakNow(t, { voice: v });
  }, []);

  const play = (slow: boolean) => {
    const id = ++run.current;
    setPlaying(slow ? 'slow' : 'normal');
    void say(text, { slow, voice }).then(() => {
      if (run.current === id) setPlaying(null);
    });
  };

  return (
    <span className={`speaker speaker-${size}`}>
      <button
        type="button"
        className={`speaker-btn${playing === 'normal' ? ' is-playing' : ''}`}
        onClick={() => play(false)}
        aria-label="Play audio"
      >
        <SpeakerIcon />
      </button>
      {slowButton && (
        <button
          type="button"
          className={`speaker-btn speaker-slow${playing === 'slow' ? ' is-playing' : ''}`}
          onClick={() => play(true)}
          aria-label="Play audio slowly"
        >
          <span aria-hidden="true">🐢</span>
        </button>
      )}
    </span>
  );
}
