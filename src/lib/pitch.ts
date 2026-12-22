// Intonation contours for shadowing: pitch over time, in semitones around the speaker's
// own middle pitch, so a low and a high voice can be compared by their melody.

export interface Contour {
  /** Semitones relative to the speaker's median pitch; null where there is no voice. */
  points: (number | null)[];
  /** Seconds of speech (from first to last voiced frame). */
  duration: number;
}

const MIN_HZ = 70;
const MAX_HZ = 450;

/** Decodes an audio file (mp3, webm, …) to mono samples. */
export async function decodeAudio(data: ArrayBuffer): Promise<{ samples: Float32Array; rate: number }> {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  try {
    const audio = await ctx.decodeAudioData(data.slice(0));
    const ch = audio.getChannelData(0);
    return { samples: new Float32Array(ch), rate: audio.sampleRate };
  } finally {
    void ctx.close().catch(() => undefined);
  }
}

/** Averages samples down to roughly `target` Hz (enough for voice pitch). */
function downsample(samples: Float32Array, rate: number, target = 11025): { s: Float32Array; rate: number } {
  const f = Math.max(1, Math.floor(rate / target));
  if (f === 1) return { s: samples, rate };
  const out = new Float32Array(Math.floor(samples.length / f));
  for (let i = 0; i < out.length; i++) {
    let acc = 0;
    for (let k = 0; k < f; k++) acc += samples[i * f + k];
    out[i] = acc / f;
  }
  return { s: out, rate: rate / f };
}

/** Pitch (Hz) of one frame by normalised autocorrelation, or null if unvoiced. */
function framePitch(frame: Float32Array, rate: number): number | null {
  const minLag = Math.floor(rate / MAX_HZ);
  const maxLag = Math.min(frame.length - 1, Math.ceil(rate / MIN_HZ));
  let energy = 0;
  for (const v of frame) energy += v * v;
  if (energy <= 0) return null;
  let best = 0;
  let bestLag = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let c = 0;
    let e2 = 0;
    for (let i = 0; i + lag < frame.length; i++) {
      c += frame[i] * frame[i + lag];
      e2 += frame[i + lag] * frame[i + lag];
    }
    const r = c / Math.sqrt(energy * e2 || 1);
    if (r > best) {
      best = r;
      bestLag = lag;
    }
  }
  return best > 0.55 && bestLag ? rate / bestLag : null;
}

const median = (xs: number[]) => {
  const a = [...xs].sort((x, y) => x - y);
  return a.length ? a[Math.floor(a.length / 2)] : 0;
};

/** Pitch contour of a recording. */
export function contourOf(samples: Float32Array, sampleRate: number): Contour {
  const { s, rate } = downsample(samples, sampleRate);
  const size = Math.round(rate * 0.04); // 40 ms frames
  const hop = Math.round(rate * 0.01); // every 10 ms
  const frames: { rms: number; hz: number | null }[] = [];
  for (let start = 0; start + size <= s.length; start += hop) {
    const frame = s.subarray(start, start + size);
    let sum = 0;
    for (const v of frame) sum += v * v;
    frames.push({ rms: Math.sqrt(sum / size), hz: null });
  }
  if (!frames.length) return { points: [], duration: 0 };
  const loud = Math.max(...frames.map((f) => f.rms));
  const gate = loud * 0.12;
  frames.forEach((f, i) => {
    if (f.rms >= gate) f.hz = framePitch(s.subarray(i * hop, i * hop + size), rate);
  });
  // Trim silence at both ends.
  const first = frames.findIndex((f) => f.rms >= gate);
  let last = frames.length - 1;
  while (last > first && frames[last].rms < gate) last--;
  const span = frames.slice(Math.max(0, first), last + 1);
  const voiced = span.map((f) => f.hz).filter((h): h is number => h !== null);
  if (voiced.length < 3) return { points: span.map(() => null), duration: (span.length * hop) / rate };
  const mid = median(voiced);
  // Fold octave errors back towards the speaker's range, then smooth with a median of 5.
  const raw = span.map((f) => {
    if (f.hz === null) return null;
    let hz = f.hz;
    while (hz > mid * 1.8) hz /= 2;
    while (hz < mid / 1.8) hz *= 2;
    return 12 * Math.log2(hz / mid);
  });
  const points = raw.map((v, i) => {
    if (v === null) return null;
    const win = raw.slice(Math.max(0, i - 2), i + 3).filter((x): x is number => x !== null);
    return median(win);
  });
  return { points, duration: (span.length * hop) / rate };
}

/** SVG path for a contour in a w×h box (semitones −range…+range, time stretched to the width). */
export function contourPath(c: Contour, w: number, h: number, range = 9): string {
  const n = c.points.length;
  if (n < 2) return '';
  let d = '';
  let pen = false;
  c.points.forEach((p, i) => {
    if (p === null) {
      pen = false;
      return;
    }
    const x = (i / (n - 1)) * w;
    const y = h / 2 - (Math.max(-range, Math.min(range, p)) / range) * (h / 2 - 4);
    d += `${pen ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)} `;
    pen = true;
  });
  return d.trim();
}
