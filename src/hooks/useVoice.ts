import { useCallback, useEffect } from 'react';
import { preloadRecordings, speak, stopSpeaking, type SpeakOptions } from '../lib/speech';
import { useActiveCourse, useAppState } from '../store/AppStore';

/**
 * Text-to-speech bound to the active course language and the learner's voice
 * settings. `say(text)` speaks target-language text; `say(text, { slow: true })`
 * uses the turtle speed; `sayEnglish` is for coach lines in English.
 * Speech stops automatically when the component unmounts.
 */
export function useVoice() {
  const active = useActiveCourse();
  const { settings } = useAppState();
  const lang = active?.course.speechLang ?? 'en-US';
  const voiceURI = active ? settings.voiceURIs[active.code] : undefined;

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (settings.humanVoice) void preloadRecordings(lang);
  }, [lang, settings.humanVoice]);

  const say = useCallback(
    (text: string, opts: { slow?: boolean } & SpeakOptions = {}) =>
      speak(text, lang, {
        rate: opts.rate ?? (opts.slow ? 0.6 : settings.voiceRate),
        voiceURI: opts.voiceURI ?? voiceURI,
        voice: opts.voice,
        recordings: opts.recordings ?? settings.humanVoice,
      }),
    [lang, settings.voiceRate, settings.humanVoice, voiceURI],
  );

  const sayEnglish = useCallback((text: string) => speak(text, 'en-US', { rate: 1 }), []);

  return { say, sayEnglish, stop: stopSpeaking, lang };
}
