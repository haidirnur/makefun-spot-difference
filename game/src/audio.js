// Tiny WebAudio synth for Twinlight Atelier: every sound is oscillators,
// no audio files. The context starts on the first user gesture, as browsers
// require; mute is remembered by the caller.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

// A bright two-note chime that climbs with the streak.
export function playFound(streak = 1) {
  const base = 660 * Math.pow(1.059, Math.min(streak - 1, 8));
  tone(base, 0, 0.22, 'triangle', 0.2);
  tone(base * 1.5, 0.09, 0.3, 'triangle', 0.18);
}

export function playWrong() {
  tone(160, 0, 0.25, 'sawtooth', 0.09);
  tone(118, 0.05, 0.3, 'sawtooth', 0.08);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.14);
  tone(1174, 0.12, 0.22, 'sine', 0.12);
}

export function playClick() { tone(520, 0, 0.08, 'triangle', 0.1); }

export function playFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.18));
  tone(1318, 0.56, 0.6, 'triangle', 0.16);
}

export function playGameOver() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, 'triangle', 0.15));
}
