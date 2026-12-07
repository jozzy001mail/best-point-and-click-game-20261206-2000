// Sounds, synthesized with WebAudio — no audio files, no network.
// Every call is guarded: if the browser has no audio, the game stays silent
// instead of throwing. The context is created on the first user gesture.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(ac, freq, at, dur, type = 'sine', gain = 0.12) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

export function playSound(kind) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  try {
    if (kind === 'click') {
      tone(ac, 520, t, 0.07, 'square', 0.05);
    } else if (kind === 'pickup') {
      tone(ac, 660, t, 0.12, 'sine', 0.1);
      tone(ac, 880, t + 0.09, 0.16, 'sine', 0.1);
    } else if (kind === 'success') {
      tone(ac, 523, t, 0.12, 'triangle', 0.1);
      tone(ac, 659, t + 0.1, 0.12, 'triangle', 0.1);
      tone(ac, 784, t + 0.2, 0.2, 'triangle', 0.1);
    } else if (kind === 'chime') {
      // Seven bell strikes for seven o'clock, then a warm chord.
      for (let i = 0; i < 7; i += 1) {
        tone(ac, 1046, t + i * 0.45, 0.5, 'sine', 0.14);
        tone(ac, 523, t + i * 0.45, 0.5, 'sine', 0.06);
      }
      tone(ac, 392, t + 3.3, 1.2, 'triangle', 0.08);
      tone(ac, 494, t + 3.3, 1.2, 'triangle', 0.08);
      tone(ac, 587, t + 3.3, 1.2, 'triangle', 0.08);
    } else {
      tone(ac, 180, t, 0.12, 'square', 0.05);
    }
  } catch {
    // A sound that cannot play is never worth breaking the game over.
  }
}
