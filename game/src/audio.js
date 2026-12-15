// All sound is synthesised with WebAudio: no audio files, nothing to load.
// The context is created lazily on the first user gesture (browser policy),
// and every cue is a tiny oscillator recipe so the game stays offline.

let ctx = null;
let master = null;
let muted = false;
let ambienceNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.02);
}
export function isMuted() { return muted; }

function tone({ freq, freqEnd, type = 'sine', dur = 0.18, gain = 0.22, delay = 0 }) {
  if (!ensureAudio() || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.12, delay = 0, lowpass = 900 }) {
  if (!ensureAudio() || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

// A found difference: a bright two-note chime that climbs with the combo.
export function sfxFind(combo = 1) {
  const lift = Math.min(combo - 1, 5) * 60;
  tone({ freq: 880 + lift, type: 'sine', dur: 0.16, gain: 0.2 });
  tone({ freq: 1318 + lift, type: 'sine', dur: 0.26, gain: 0.2, delay: 0.07 });
  tone({ freq: 2637 + lift, type: 'triangle', dur: 0.18, gain: 0.06, delay: 0.07 });
}

// A misclick: a dull thud, deliberately unmusical.
export function sfxWrong() {
  tone({ freq: 160, freqEnd: 70, type: 'sine', dur: 0.22, gain: 0.3 });
  noiseBurst({ dur: 0.1, gain: 0.1, lowpass: 500 });
}

export function sfxHint() {
  tone({ freq: 1568, type: 'triangle', dur: 0.3, gain: 0.14 });
  tone({ freq: 2093, type: 'sine', dur: 0.4, gain: 0.1, delay: 0.1 });
}

export function sfxTick(urgent = false) {
  tone({ freq: urgent ? 1180 : 980, type: 'square', dur: 0.045, gain: urgent ? 0.07 : 0.04 });
}

export function sfxClick() {
  tone({ freq: 620, type: 'triangle', dur: 0.07, gain: 0.1 });
}

export function sfxLoupe() {
  noiseBurst({ dur: 0.16, gain: 0.05, lowpass: 2400 });
  tone({ freq: 520, freqEnd: 780, type: 'sine', dur: 0.14, gain: 0.05 });
}

// Scene complete: a short rising melody, then a soft chord to land on.
export function sfxWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.34, gain: 0.18, delay: i * 0.13 }));
  [523.25, 659.25, 783.99].forEach((f) => tone({ freq: f, type: 'sine', dur: 0.9, gain: 0.08, delay: 0.55 }));
}

export function sfxLose() {
  [392, 349.23, 311.13].forEach((f, i) =>
    tone({ freq: f, type: 'triangle', dur: 0.34, gain: 0.16, delay: i * 0.18 }));
}

// A barely-there gallery room tone: filtered noise breathing very slowly.
// Started on first play, stopped when muted; never loud enough to notice
// consciously, just enough that silence does not feel dead.
export function startAmbience() {
  if (!ensureAudio() || ambienceNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {           // pinkish: integrate white noise
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.035;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
  ambienceNodes = { src, lfo, g };
}
