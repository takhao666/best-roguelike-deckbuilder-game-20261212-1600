// Synthesized sound effects with WebAudio: no audio files, no network.
// Every cue is a short oscillator/noise envelope shaped for its action.
let ctx = null;
let muted = false;
let unlocked = false;

function ensureContext() {
  if (!unlocked) return null; // never create AudioContext before a user gesture
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  unlock() {
    unlocked = true;
    const ac = ensureContext();
    if (ac && ac.state === 'suspended') ac.resume();
  },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
  card() { tone(520, 0.09, 'triangle', 0.08, 880); },
  draw() { noiseBurst(0.07, 0.05); },
  slash() { noiseBurst(0.14, 0.16); tone(220, 0.12, 'sawtooth', 0.05, 70); },
  heavy() { noiseBurst(0.25, 0.22); tone(110, 0.3, 'sawtooth', 0.12, 45); },
  block() { tone(340, 0.14, 'square', 0.06, 240); tone(680, 0.1, 'sine', 0.05); },
  poison() { tone(300, 0.22, 'sine', 0.09, 140); tone(450, 0.18, 'sine', 0.06, 200, 0.06); },
  power() { tone(392, 0.16, 'triangle', 0.1); tone(587, 0.2, 'triangle', 0.1, null, 0.09); },
  hurt() { tone(180, 0.18, 'sawtooth', 0.1, 90); },
  gold() { tone(988, 0.09, 'sine', 0.08); tone(1319, 0.14, 'sine', 0.08, null, 0.07); },
  heal() { tone(523, 0.2, 'sine', 0.09); tone(784, 0.26, 'sine', 0.09, null, 0.12); },
  death() { tone(320, 0.4, 'triangle', 0.12, 60); noiseBurst(0.3, 0.1, 0.05); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)); },
  click() { tone(700, 0.05, 'triangle', 0.05); },
  turn() { tone(440, 0.1, 'triangle', 0.07, 330); },
};
