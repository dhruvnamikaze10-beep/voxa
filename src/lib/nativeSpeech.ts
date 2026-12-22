// Native voice bridge for the Android app (Capacitor). Android's WebView has no
// Web Speech API, so speech recognition and TTS go through native plugins.
// lib/speech.ts calls into this module only when `isNative()` is true.

import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

export async function nativeSpeak(text: string, lang: string, rate: number): Promise<void> {
  try {
    await TextToSpeech.speak({ text, lang, rate, pitch: 1, volume: 1 });
  } catch {
    /* no TTS engine / language data — fail silently like the web path */
  }
}

export function nativeStopSpeaking(): void {
  void TextToSpeech.stop().catch(() => undefined);
}

export async function nativeRequestMic(): Promise<'granted' | 'denied' | 'unavailable'> {
  try {
    const { available } = await SpeechRecognition.available();
    if (!available) return 'unavailable';
    const status = await SpeechRecognition.requestPermissions();
    return status.speechRecognition === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

export interface NativeListenCallbacks {
  onInterim?: (text: string) => void;
  maxMs: number;
}

export type NativeListenResult = { transcripts: string[]; error?: 'not-allowed' | 'no-speech' | 'unsupported' | 'aborted' | 'unknown' };

/** Listen once. Returns a controller compatible with lib/speech ListenHandle. */
export function nativeListen(lang: string, cb: NativeListenCallbacks) {
  let latest: string[] = [];
  let aborted = false;
  let settled = false;
  const handles: PluginListenerHandle[] = [];
  let resolveFn: (r: NativeListenResult) => void = () => undefined;

  const cleanup = () => {
    handles.forEach((h) => void h.remove());
    handles.length = 0;
  };
  const finish = (r: NativeListenResult) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    cleanup();
    resolveFn(r);
  };
  const stopNative = () => void SpeechRecognition.stop().catch(() => undefined);
  const timer = setTimeout(stopNative, cb.maxMs);

  const result = new Promise<NativeListenResult>((resolve) => {
    resolveFn = resolve;
    void (async () => {
      try {
        const { available } = await SpeechRecognition.available();
        if (!available) return finish({ transcripts: [], error: 'unsupported' });
        let perm = await SpeechRecognition.checkPermissions();
        if (perm.speechRecognition !== 'granted') perm = await SpeechRecognition.requestPermissions();
        if (perm.speechRecognition !== 'granted') return finish({ transcripts: [], error: 'not-allowed' });

        handles.push(
          await SpeechRecognition.addListener('partialResults', (data) => {
            const matches = (data.matches ?? []).map((m) => m.trim()).filter(Boolean);
            if (matches.length) {
              latest = matches;
              cb.onInterim?.(matches[0]);
            }
          }),
        );
        handles.push(
          await SpeechRecognition.addListener('listeningState', (data) => {
            if (data.status !== 'stopped') return;
            if (aborted) return finish({ transcripts: [], error: 'aborted' });
            finish(latest.length ? { transcripts: latest } : { transcripts: [], error: 'no-speech' });
          }),
        );
        if (aborted) return finish({ transcripts: [], error: 'aborted' });
        const res = await SpeechRecognition.start({ language: lang, maxResults: 5, partialResults: true, popup: false });
        // Some devices return final matches directly instead of via events.
        if (res?.matches?.length) {
          latest = res.matches;
          finish({ transcripts: latest });
        }
      } catch (err) {
        const msg = String((err as Error)?.message ?? err).toLowerCase();
        if (aborted) return finish({ transcripts: [], error: 'aborted' });
        if (latest.length) return finish({ transcripts: latest });
        if (msg.includes('permission')) return finish({ transcripts: [], error: 'not-allowed' });
        if (msg.includes('no match') || msg.includes('speech')) return finish({ transcripts: [], error: 'no-speech' });
        finish({ transcripts: [], error: 'unknown' });
      }
    })();
  });

  return {
    result,
    stop: stopNative,
    abort() {
      aborted = true;
      stopNative();
      // Guarantee resolution even if the plugin never reports "stopped".
      setTimeout(() => finish({ transcripts: [], error: 'aborted' }), 400);
    },
  };
}
