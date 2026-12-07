// Synthesized sound for The Clockmaker's Attic.
//
// No audio files ship with the game: every effect is a few oscillators
// shaped by the Web Audio API. The context is created lazily, on the
// first sound, so loading the page never trips a browser autoplay rule,
// and every call is wrapped so a headless or silent environment simply
// hears nothing instead of crashing the game.

let context = null;
let muted = false;

// The one shared AudioContext, built on first use. Null when audio is
// unavailable (a server-side run, or a browser without Web Audio).
function audioContext() {
  if (context) return context;
  try {
    const Ctor =
      typeof window !== 'undefined'
        ? window.AudioContext || window.webkitAudioContext
        : null;
    if (!Ctor) return null;
    context = new Ctor();
  } catch (err) {
    context = null;
  }
  return context;
}

// One short tone: a frequency, a waveform, a start delay, a length and a
// peak volume, fading out so it never clicks.
function tone(when, freq, kind, length, volume, slideTo) {
  const ctx = audioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + when);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + when + length);
    }
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + length + 0.05);
  } catch (err) {
    // A failed tone is never worth breaking the game over.
  }
}

// A bell-like chime: a strike plus two quiet harmonics that ring out.
function chime() {
  tone(0, 523.25, 'sine', 1.4, 0.22);
  tone(0, 784.0, 'sine', 1.1, 0.12);
  tone(0, 1046.5, 'sine', 0.9, 0.07);
  tone(0.35, 659.25, 'sine', 1.2, 0.16);
  tone(0.7, 880.0, 'sine', 1.3, 0.14);
}

// The five sounds the puzzle rules can ask for, keyed by the name the
// action result carries in its `sound` field.
const SCORES = {
  click: () => tone(0, 660, 'square', 0.06, 0.08),
  pickup: () => {
    tone(0, 659.25, 'triangle', 0.09, 0.14);
    tone(0.09, 880.0, 'triangle', 0.14, 0.14);
  },
  success: () => {
    tone(0, 523.25, 'triangle', 0.12, 0.14);
    tone(0.1, 659.25, 'triangle', 0.12, 0.14);
    tone(0.2, 783.99, 'triangle', 0.22, 0.16);
  },
  error: () => tone(0, 110, 'sawtooth', 0.18, 0.1, 82),
  chime,
};

// Play one named effect. Unknown names and silent environments are
// ignored; the game never waits on sound.
export function playSound(name) {
  if (muted) return;
  const score = SCORES[name];
  if (!score) return;
  const ctx = audioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  score();
}

// Silence every effect until unmuted. Returns the new muted state.
export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}
