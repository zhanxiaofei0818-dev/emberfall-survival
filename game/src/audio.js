// audio.js — tiny WebAudio blips: harvest, hit, pickup, growl and the dawn chime. No files.
export function createAudio() {
  let ctx = null, muted = false;
  const ensure = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (freq, dur, type = 'square', gain = 0.05, slide = 0) => {
    if (muted) return;
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  };
  return {
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    blip(f) { tone(f, 0.07, 'triangle', 0.04); },
    pickup() { tone(660, 0.08, 'sine', 0.05); setTimeout(() => tone(990, 0.09, 'sine', 0.04), 60); },
    hit() { tone(140, 0.12, 'sawtooth', 0.06, -70); },
    thud() { tone(80, 0.14, 'sine', 0.08, -30); },
    growl() { tone(65, 0.5, 'sawtooth', 0.05, 25); },
    dawn() { tone(523, 0.16, 'sine', 0.05); setTimeout(() => tone(784, 0.22, 'sine', 0.05), 140); },
    death() { tone(220, 0.7, 'triangle', 0.06, -160); },
  };
}
