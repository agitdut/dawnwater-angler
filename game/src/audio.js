// Tiny synthesized sound kit: no audio files, every cue is an oscillator
// or a burst of filtered noise made on the spot.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain || 0.12, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain, filterFreq) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 900;
  const amp = ac.createGain();
  amp.gain.value = gain || 0.15;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noise(0.35, 0.06, 2400); },
  plop() { tone(420, 0.18, 'sine', 0.14, 130); noise(0.12, 0.08, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.05); },
  bite() { tone(1320, 0.16, 'triangle', 0.16); tone(1760, 0.22, 'triangle', 0.12); noise(0.2, 0.12, 1100); },
  hook() { tone(660, 0.12, 'square', 0.06, 990); },
  splash() { noise(0.3, 0.14, 800); },
  reel() { tone(1900, 0.03, 'square', 0.02); },
  strain() { tone(240, 0.2, 'sawtooth', 0.035, 330); },
  snap() { noise(0.08, 0.2, 3200); tone(180, 0.3, 'sine', 0.1, 70); },
  escape() { tone(520, 0.35, 'sine', 0.09, 240); },
  catchFish(rarity) {
    const base = 523 + rarity * 60;
    tone(base, 0.16, 'triangle', 0.14);
    setTimeout(() => tone(base * 1.25, 0.16, 'triangle', 0.14), 110);
    setTimeout(() => tone(base * 1.5, 0.3, 'triangle', 0.16), 220);
    if (rarity >= 4) setTimeout(() => tone(base * 2, 0.45, 'triangle', 0.16), 360);
  },
  coin() { tone(1568, 0.1, 'square', 0.05); setTimeout(() => tone(2093, 0.18, 'square', 0.05), 70); },
  buy() { tone(784, 0.12, 'triangle', 0.12); setTimeout(() => tone(1175, 0.2, 'triangle', 0.12), 90); },
  denied() { tone(196, 0.2, 'square', 0.06); },
  page() { noise(0.08, 0.05, 1800); },
};
