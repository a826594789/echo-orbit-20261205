// All sounds are synthesized with WebAudio: no audio files, no network.
// A sonar ping for scans, a soft click for buttons, a low thud for salvage,
// a two-tone alarm when fuel runs low. Created lazily on first user
// gesture (browser autoplay policy); M toggles mute.
let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq0, freq1, dur, type, gain) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 660, 0.06, 'sine', 0.08); },
  ping() { tone(880, 440, 0.5, 'sine', 0.12); setTimeout(() => tone(880, 440, 0.5, 'sine', 0.07), 160); },
  jump() { tone(220, 660, 0.35, 'triangle', 0.1); },
  salvage() { tone(160, 60, 0.3, 'sine', 0.16); },
  repair() { tone(440, 520, 0.15, 'triangle', 0.08); },
  alarm() { tone(520, 520, 0.12, 'square', 0.06); setTimeout(() => tone(520, 520, 0.12, 'square', 0.06), 180); },
  found() { tone(523, 523, 0.1, 'sine', 0.1); setTimeout(() => tone(784, 784, 0.18, 'sine', 0.1), 120); },
};
