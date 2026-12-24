// Synthesised sound for Ashsail Reach: wind, chimes and sail cloth, no files.

let ctx = null;
let windGain = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  // Looping filtered noise is the ash wind; its gain follows sail speed.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 480; filter.Q.value = 0.6;
  windGain = ctx.createGain(); windGain.gain.value = 0.015;
  src.connect(filter).connect(windGain).connect(ctx.destination);
  src.start();
}

export function setWindLevel(level) {
  if (!ctx || !windGain) return;
  const target = muted ? 0 : 0.012 + Math.min(0.11, level * 0.1);
  windGain.gain.setTargetAtTime(target, ctx.currentTime, 0.25);
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export function chimeShard() { tone(1318, 0.35, 'sine', 0.07); tone(1975, 0.4, 'sine', 0.05, 0.07); }
export function chimeDiscover() { tone(659, 0.5, 'triangle', 0.07); tone(988, 0.6, 'triangle', 0.06, 0.12); }
export function chimeShrine() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, 'triangle', 0.08, i * 0.13));
}
export function thud() { tone(90, 0.18, 'sine', 0.12); }
export function toggleMute() { muted = !muted; if (muted) setWindLevel(0); return muted; }
export function isMuted() { return muted; }
