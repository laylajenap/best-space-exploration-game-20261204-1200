// audio.js — tiny synthesised sound effects for Signalwake.
// Pure WebAudio oscillators: no audio files, no network.

let audioCtx = null;
let muted = false;

function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch (err) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq, dur, type, vol, when) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol || 0.08, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function soundScan() {
  beep(660, 0.12, 'sine', 0.09, 0);
  beep(990, 0.16, 'sine', 0.09, 0.1);
}

function soundPickup() {
  beep(880, 0.08, 'triangle', 0.07, 0);
  beep(1320, 0.1, 'triangle', 0.06, 0.06);
}

function soundRefuel() {
  beep(440, 0.1, 'sine', 0.08, 0);
  beep(550, 0.1, 'sine', 0.08, 0.09);
  beep(660, 0.14, 'sine', 0.08, 0.18);
}

function soundWin() {
  [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, 'sine', 0.09, i * 0.12));
}

function soundLose() {
  beep(220, 0.3, 'sawtooth', 0.05, 0);
  beep(165, 0.4, 'sawtooth', 0.05, 0.2);
}

function soundDenied() {
  beep(180, 0.12, 'square', 0.04, 0);
}

function toggleMute() {
  muted = !muted;
  return muted;
}
