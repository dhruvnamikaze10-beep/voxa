// Tiny synthesized sound effects (Web Audio) — no audio assets required.

type Sfx = 'correct' | 'wrong' | 'complete' | 'tap' | 'heart' | 'unlock';

let ctx: AudioContext | null = null;
let enabled = true;

export function setSfxEnabled(on: boolean): void {
  enabled = on;
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18): void {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playSfx(name: Sfx): void {
  if (!enabled) return;
  try {
    switch (name) {
      case 'correct':
        tone(660, 0, 0.12, 'triangle');
        tone(990, 0.09, 0.22, 'triangle');
        break;
      case 'wrong':
        tone(220, 0, 0.18, 'square', 0.08);
        tone(165, 0.12, 0.28, 'square', 0.08);
        break;
      case 'complete':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle'));
        break;
      case 'tap':
        tone(880, 0, 0.05, 'sine', 0.06);
        break;
      case 'heart':
        tone(440, 0, 0.1, 'sine');
        tone(880, 0.08, 0.2, 'sine');
        break;
      case 'unlock':
        [392, 523, 659].forEach((f, i) => tone(f, i * 0.08, 0.25, 'triangle'));
        break;
    }
  } catch {
    /* audio unavailable — ignore */
  }
}
