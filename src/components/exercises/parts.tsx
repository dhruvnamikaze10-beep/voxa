// Small building blocks shared by the exercise components.

import { useState, type ReactNode } from 'react';
import { useAppState } from '../../store/AppStore';
import { useVoice } from '../../hooks/useVoice';
import { playSfx } from '../../lib/sfx';

export function ExerciseTitle({ children }: { children: ReactNode }) {
  return <h1 className="ex-title">{children}</h1>;
}

/** Target-language text with its romanization underneath (when present and enabled). */
export function TargetText({
  text,
  romanization,
  lang,
  className = '',
}: {
  text: string;
  romanization?: string;
  lang: string;
  className?: string;
}) {
  const { settings } = useAppState();
  return (
    <span className={`ex-target ${className}`}>
      <span lang={lang}>{text}</span>
      {romanization && settings.showRomanization && <span className="ex-roman">{romanization}</span>}
    </span>
  );
}

/** Buttons that insert accented characters into the focused text field. */
export function SpecialChars({
  chars,
  disabled,
  onInsert,
}: {
  chars: readonly string[];
  disabled: boolean;
  onInsert: (ch: string) => void;
}) {
  if (!chars.length) return null;
  return (
    <div className="ex-chars" role="group" aria-label="Special characters">
      {chars.map((ch) => (
        <button
          key={ch}
          type="button"
          className="ex-char"
          disabled={disabled}
          // Keep focus (and the caret) in the text field.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(ch)}
        >
          {ch}
        </button>
      ))}
    </div>
  );
}

/**
 * Answer line + word bank. Tiles are keyed by index (duplicates allowed).
 * Reports the chosen tiles joined by a single space, or null when empty.
 */
export function TileBoard({
  tiles,
  locked,
  lang,
  speakTiles = false,
  onResponseChange,
}: {
  tiles: string[];
  locked: boolean;
  /** Language of the tiles (for the `lang` attribute). */
  lang: string;
  /** Read each tile aloud when tapped (target-language tiles). */
  speakTiles?: boolean;
  onResponseChange: (response: string | null) => void;
}) {
  const [chosen, setChosen] = useState<number[]>([]);
  const { say } = useVoice();

  const update = (next: number[]) => {
    setChosen(next);
    onResponseChange(next.length ? next.map((i) => tiles[i]).join(' ') : null);
  };

  const add = (i: number) => {
    if (locked || chosen.includes(i)) return;
    playSfx('tap');
    if (speakTiles) void say(tiles[i]);
    update([...chosen, i]);
  };

  const remove = (i: number) => {
    if (locked) return;
    update(chosen.filter((c) => c !== i));
  };

  return (
    <div className="ex-tiles">
      <div className="ex-answer-line" aria-label="Your answer" aria-live="polite">
        {chosen.map((i) => (
          <button
            key={i}
            type="button"
            className="ex-tile"
            lang={lang}
            disabled={locked}
            onClick={() => remove(i)}
            aria-label={`Remove ${tiles[i]}`}
          >
            {tiles[i]}
          </button>
        ))}
      </div>
      <div className="ex-bank" role="group" aria-label="Word bank">
        {tiles.map((t, i) => {
          const used = chosen.includes(i);
          return (
            <span key={i} className="ex-tile-slot">
              <button
                type="button"
                className={`ex-tile${used ? ' is-used' : ''}`}
                lang={lang}
                disabled={locked || used}
                aria-hidden={used || undefined}
                tabIndex={used ? -1 : undefined}
                onClick={() => add(i)}
              >
                {t}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
