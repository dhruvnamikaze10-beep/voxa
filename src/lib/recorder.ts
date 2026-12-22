// Microphone recording for shadowing (MediaRecorder), with automatic stop after the
// learner finishes speaking.

export function isRecordingSupported(): boolean {
  return typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

export interface Recording {
  /** Resolves with the audio once recording stops (by `stop()`, silence or the time limit). */
  done: Promise<Blob>;
  stop: () => void;
  /** Stop and throw the audio away. */
  cancel: () => void;
}

export interface RecordOptions {
  /** Hard limit in ms. */
  maxMs: number;
  /** Stop after this much silence once the learner has started speaking (ms). 0 = never. */
  silenceMs?: number;
}

/** Starts recording. Rejects if the microphone is unavailable or blocked. */
export async function startRecording({ maxMs, silenceMs = 1300 }: RecordOptions): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  let cancelled = false;
  let ctx: AudioContext | null = null;
  let timer = 0;
  let poll = 0;

  const cleanup = () => {
    window.clearTimeout(timer);
    window.clearInterval(poll);
    stream.getTracks().forEach((t) => t.stop());
    void ctx?.close().catch(() => undefined);
    ctx = null;
  };

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => {
      cleanup();
      if (cancelled) reject(new Error('cancelled'));
      else resolve(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
    };
    recorder.onerror = () => {
      cleanup();
      reject(new Error('recorder error'));
    };
  });

  const stop = () => {
    if (recorder.state !== 'inactive') recorder.stop();
  };
  recorder.start();
  timer = window.setTimeout(stop, maxMs);

  // Watch the level: stop shortly after the learner stops talking.
  if (silenceMs > 0) {
    try {
      ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      let heard = false;
      let quietSince = 0;
      poll = window.setInterval(() => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length);
        const now = performance.now();
        if (rms > 0.02) {
          heard = true;
          quietSince = 0;
        } else if (heard) {
          if (!quietSince) quietSince = now;
          else if (now - quietSince > silenceMs) stop();
        }
      }, 100);
    } catch {
      // No level meter: the time limit or the Stop button ends the recording.
    }
  }

  return {
    done,
    stop,
    cancel: () => {
      cancelled = true;
      stop();
    },
  };
}

/** Plain-English reason for a microphone failure. */
export function recordingError(e: unknown): string {
  const name = (e as { name?: string })?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Microphone access is blocked. Allow the microphone for this app and try again.';
  if (name === 'NotFoundError') return 'No microphone was found.';
  return 'The microphone could not start. Check that no other app is using it.';
}
