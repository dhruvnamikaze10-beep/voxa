import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import MicCheck from '../components/MicCheck';
import { useNow } from '../hooks/useNow';
import { useVoice } from '../hooks/useVoice';
import { AI_MODELS } from '../lib/aiModels';
import BackupSection from '../components/BackupSection';
import { isRecognitionSupported, isTTSSupported, loadVoices, voicesFor } from '../lib/speech';
import { clearSavedCopies } from '../store/persist';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import { DAILY_GOALS, type Settings as SettingsT } from '../store/state';
import './Settings.css';

type BoolKey = {
  [K in keyof SettingsT]: SettingsT[K] extends boolean ? K : never;
}[keyof SettingsT];

function Toggle({ k, label, description, children }: { k: BoolKey; label: string; description?: string; children?: ReactNode }) {
  const { settings } = useAppState();
  const dispatch = useDispatch();
  const id = useId();
  return (
    <div className="settings-toggle">
      <label className="settings-toggle-row" htmlFor={id}>
        <span className="settings-toggle-text">
          <span className="settings-toggle-label">{label}</span>
          {description && (
            <span className="settings-toggle-desc" id={`${id}-desc`}>
              {description}
            </span>
          )}
        </span>
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="settings-switch"
          checked={settings[k]}
          aria-describedby={description ? `${id}-desc` : undefined}
          onChange={(e) => dispatch({ type: 'update-settings', patch: { [k]: e.target.checked } })}
        />
      </label>
      {children}
    </div>
  );
}

function clockTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Settings() {
  const state = useAppState();
  const { settings } = state;
  const dispatch = useDispatch();
  const active = useActiveCourse();
  const navigate = useNavigate();
  const now = useNow(15_000);
  const { say } = useVoice();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  const [showKey, setShowKey] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const lang = active?.course.speechLang ?? 'en-US';
  useEffect(() => {
    let cancelled = false;
    void loadVoices().then(() => {
      if (!cancelled) setVoices(voicesFor(lang));
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  if (!active) return null;
  const { course, code } = active;
  const sample = course.units[0]?.lessons[0]?.words[0]?.text ?? course.nativeName;
  const paused = settings.speakingPausedUntil > now;
  const recognition = isRecognitionSupported();
  const tts = isTTSSupported();
  const set = (patch: Partial<SettingsT>) => dispatch({ type: 'update-settings', patch });

  const setVoice = (uri: string) => {
    const next = { ...settings.voiceURIs };
    if (uri) next[code] = uri;
    else delete next[code];
    set({ voiceURIs: next });
  };

  const models = AI_MODELS.some((m) => m.id === settings.aiModel)
    ? AI_MODELS
    : [...AI_MODELS, { id: settings.aiModel, label: settings.aiModel }];

  return (
    <div className="settings stack">
      <h1 className="settings-title">Settings</h1>

      <section className="card settings-section" aria-labelledby="settings-lessons">
        <h2 id="settings-lessons" className="settings-h2">
          Lessons
        </h2>
        <Toggle k="soundEffects" label="Sound effects" />
        <Toggle k="autoPlayAudio" label="Auto-play audio" description="Play the voice when a new exercise appears." />
        <Toggle
          k="humanVoice"
          label="Human voice"
          description="Use natural recordings of native-sounding voices. Turn off to use your device's voice instead."
        />
        <Toggle k="speakingEnabled" label="Speaking exercises" description="Repeat words and phrases out loud.">
          {!recognition && (
            <p className="settings-notice" role="note">
              This browser can't recognise speech, so speaking exercises are skipped. Use Chrome, Edge or Safari to
              practise speaking.
            </p>
          )}
          {paused && settings.speakingEnabled && (
            <div className="settings-notice settings-notice--row" role="status">
              <span>Speaking paused until {clockTime(settings.speakingPausedUntil)}.</span>
              <button type="button" className="btn btn-sm" onClick={() => set({ speakingPausedUntil: 0 })}>
                Resume now
              </button>
            </div>
          )}
        </Toggle>
        <Toggle
          k="coachFeedback"
          label="Coach reads corrections aloud"
          description="After a mistake, hear the right answer."
        />
        <Toggle
          k="showRomanization"
          label="Show romanization"
          description="Latin letters under Japanese and Korean text."
        />
        <Toggle
          k="unlimitedHearts"
          label="Unlimited hearts"
          description="Mistakes never stop a lesson. Turn this off for a challenge: 5 hearts, and each mistake costs one."
        />
      </section>

      <section className="card settings-section" aria-labelledby="settings-voice">
        <h2 id="settings-voice" className="settings-h2">
          Voice
        </h2>
        {!tts && (
          <p className="settings-notice" role="note">
            This browser can't speak text aloud. Audio exercises will show text instead.
          </p>
        )}
        <div className="settings-field">
          <div className="settings-field-head">
            <label htmlFor="settings-rate" className="settings-field-label">
              Voice speed
            </label>
            <output htmlFor="settings-rate" className="settings-rate-value">
              {settings.voiceRate.toFixed(2)}×
            </output>
          </div>
          <input
            id="settings-rate"
            className="settings-range"
            type="range"
            min={0.6}
            max={1.3}
            step={0.05}
            value={settings.voiceRate}
            onChange={(e) => set({ voiceRate: Number(e.target.value) })}
          />
          <div className="settings-range-ends" aria-hidden="true">
            <span>🐢 Slower</span>
            <span>Faster 🐇</span>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="settings-voice-select" className="settings-field-label">
            {course.name} device voice (when no recording exists)
          </label>
          <select
            id="settings-voice-select"
            className="settings-select"
            value={settings.voiceURIs[code] ?? ''}
            onChange={(e) => setVoice(e.target.value)}
            disabled={!tts}
          >
            <option value="">Automatic</option>
            {(voices ?? []).map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          {voices !== null && voices.length === 0 && tts && (
            <p className="settings-hint">No {course.name} voices are installed. Your browser's default will be used.</p>
          )}
        </div>

        <button type="button" className="btn btn-sm settings-test" onClick={() => void say(sample)} disabled={!tts}>
          <span aria-hidden="true">🔊</span> Test voice: <span lang={course.speechLang}>{sample}</span>
        </button>
      </section>

      <section className="card settings-section" aria-labelledby="settings-goal">
        <fieldset className="settings-fieldset">
          <legend id="settings-goal" className="settings-h2">
            Daily goal
          </legend>
          <div className="settings-goals">
            {DAILY_GOALS.map((g) => (
              <label key={g.xp} className={'settings-goal' + (state.dailyGoal === g.xp ? ' is-selected' : '')}>
                <input
                  type="radio"
                  name="daily-goal"
                  className="sr-only"
                  value={g.xp}
                  checked={state.dailyGoal === g.xp}
                  onChange={() => dispatch({ type: 'set-daily-goal', xp: g.xp })}
                />
                <span className="settings-goal-label">{g.label}</span>
                <span className="settings-goal-meta">
                  {g.xp} XP · {g.minutes} min
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="card settings-section" aria-labelledby="settings-theme">
        <fieldset className="settings-fieldset">
          <legend id="settings-theme" className="settings-h2">
            Appearance
          </legend>
          <div className="settings-goals">
            {(
              [
                ['system', 'Automatic', 'Match your device'],
                ['light', 'Light', 'Bright and clear'],
                ['dark', 'Dark', 'Easy on the eyes at night'],
              ] as const
            ).map(([value, label, meta]) => (
              <label key={value} className={'settings-goal' + (settings.theme === value ? ' is-selected' : '')}>
                <input
                  type="radio"
                  name="theme"
                  className="sr-only"
                  value={value}
                  checked={settings.theme === value}
                  onChange={() => set({ theme: value })}
                />
                <span className="settings-goal-label">{label}</span>
                <span className="settings-goal-meta">{meta}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="card settings-section" aria-labelledby="settings-ai">
        <h2 id="settings-ai" className="settings-h2">
          AI conversation partner
        </h2>
        <p className="settings-hint">
          Chat by voice or text with a friendly native speaker. Needs your own Anthropic API key.
        </p>
        <div className="settings-field">
          <label htmlFor="settings-ai-key" className="settings-field-label">
            Anthropic API key
          </label>
          <div className="settings-key-row">
            <input
              id="settings-ai-key"
              className="settings-input"
              type={showKey ? 'text' : 'password'}
              value={settings.aiApiKey}
              onChange={(e) => set({ aiApiKey: e.target.value.trim() })}
              placeholder="sk-ant-…"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="settings-ai-note"
            />
            <button
              type="button"
              className="btn btn-sm"
              aria-pressed={showKey}
              onClick={() => setShowKey((v) => !v)}
            >
              {showKey ? 'Hide' : 'Show'}
              <span className="sr-only"> API key</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              disabled={!settings.aiApiKey}
              onClick={() => set({ aiApiKey: '' })}
            >
              Clear
              <span className="sr-only"> API key</span>
            </button>
          </div>
          <p id="settings-ai-note" className="settings-hint">
            Stored only in this browser and sent only to Anthropic's API.{' '}
            <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer noopener">
              Get a key<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        <div className="settings-field">
          <label htmlFor="settings-ai-model" className="settings-field-label">
            Model
          </label>
          <select
            id="settings-ai-model"
            className="settings-select"
            value={settings.aiModel}
            onChange={(e) => set({ aiModel: e.target.value })}
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="card settings-section" aria-labelledby="settings-mic">
        <h2 id="settings-mic" className="settings-h2">
          Microphone check
        </h2>
        <MicCheck lang={course.speechLang} sample={sample} />
      </section>

      <BackupSection />

      <section className="card settings-section settings-danger" aria-labelledby="settings-danger">
        <h2 id="settings-danger" className="settings-h2">
          Danger zone
        </h2>
        <p className="settings-hint">Erase all courses, XP, streaks and settings on this device. This can't be undone.</p>
        <button type="button" className="btn btn-danger" onClick={() => dialogRef.current?.showModal()}>
          Reset all progress
        </button>
      </section>

      <dialog
        ref={dialogRef}
        className="modal settings-dialog"
        aria-labelledby="settings-dialog-title"
        aria-describedby="settings-dialog-desc"
      >
        <span className="settings-dialog-art" aria-hidden="true">
          ⚠️
        </span>
        <h2 id="settings-dialog-title" className="settings-h2">
          Reset everything?
        </h2>
        <p id="settings-dialog-desc" className="settings-hint">
          You'll lose all progress in every course and start over from the welcome screen.
        </p>
        <div className="settings-dialog-actions">
          <button type="button" className="btn" autoFocus onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              dialogRef.current?.close();
              // Saved AI conversations live under their own keys: erase them too.
              for (const k of Object.keys(localStorage)) if (k.startsWith('voxa:chat:')) localStorage.removeItem(k);
              clearSavedCopies(localStorage);
              dispatch({ type: 'reset' });
              navigate('/welcome', { replace: true });
            }}
          >
            Reset
          </button>
        </div>
      </dialog>
    </div>
  );
}
