import { useCallback, useEffect, useRef, useState } from 'react';
import { isRecognitionSupported, listen, type ListenErrorCode, type ListenHandle, type ListenOutcome } from '../lib/speech';

export type SpeechInputState = 'idle' | 'listening' | 'processing';

export interface SpeechInput {
  state: SpeechInputState;
  /** Live partial transcript of the current (or last) attempt. */
  interim: string;
  /** Error code of the last attempt ('aborted' is never reported here). */
  error: ListenErrorCode | null;
  supported: boolean;
  /**
   * Start listening. Resolves with the outcome once recognition ends. If the
   * attempt is superseded or the component unmounts, it resolves with
   * `error: 'aborted'` — callers should ignore those outcomes.
   */
  start: () => Promise<ListenOutcome>;
  /** Stop listening and grade what was heard so far. */
  stop: () => void;
  /** Cancel the current attempt without a result. */
  abort: () => void;
  /** Clear interim transcript and error. */
  reset: () => void;
}

/**
 * React wrapper around `listen()` from lib/speech: tracks listening state, the
 * live interim transcript and the last error. Aborts recognition on unmount.
 */
export function useSpeechInput(lang: string, opts: { maxMs?: number } = {}): SpeechInput {
  const { maxMs } = opts;
  const [state, setState] = useState<SpeechInputState>('idle');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<ListenErrorCode | null>(null);
  const handleRef = useRef<ListenHandle | null>(null);
  const tokenRef = useRef(0);

  useEffect(
    () => () => {
      tokenRef.current++;
      handleRef.current?.abort();
      handleRef.current = null;
    },
    [],
  );

  const start = useCallback(async (): Promise<ListenOutcome> => {
    handleRef.current?.abort();
    const token = ++tokenRef.current;
    setInterim('');
    setError(null);
    setState('listening');
    const handle = listen(lang, {
      maxMs,
      onInterim: (text) => {
        if (tokenRef.current === token) setInterim(text);
      },
    });
    handleRef.current = handle;
    const outcome = await handle.result;
    if (tokenRef.current === token) {
      handleRef.current = null;
      setState('idle');
      setError(outcome.error && outcome.error !== 'aborted' ? outcome.error : null);
    }
    return outcome;
  }, [lang, maxMs]);

  const stop = useCallback(() => {
    const h = handleRef.current;
    if (!h) return;
    setState('processing');
    h.stop();
  }, []);

  const abort = useCallback(() => {
    const h = handleRef.current;
    tokenRef.current++;
    handleRef.current = null;
    h?.abort();
    setState('idle');
  }, []);

  const reset = useCallback(() => {
    setInterim('');
    setError(null);
  }, []);

  return { state, interim, error, supported: isRecognitionSupported(), start, stop, abort, reset };
}
