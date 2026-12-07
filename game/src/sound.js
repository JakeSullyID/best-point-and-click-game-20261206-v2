// sound.js — tiny WebAudio synth: click blip, success chime, lantern
// lighting swell, refusal buzz and a win fanfare. No audio files.

export function createSound(getMuted) {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, t0, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || getMuted()) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ac.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, ac.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol, ac.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(ac.currentTime + t0);
    o.stop(ac.currentTime + t0 + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    blip() { tone(660, 0, 0.09, 'triangle', 0.12); },
    pickup() {
      tone(880, 0, 0.08, 'triangle', 0.12);
      tone(1174.66, 0.06, 0.14, 'triangle', 0.1);
    },
    buzz() { tone(140, 0, 0.18, 'sawtooth', 0.07, 90); },
    chime() {
      tone(523.25, 0, 0.22, 'sine', 0.14);
      tone(659.25, 0.07, 0.22, 'sine', 0.14);
      tone(783.99, 0.14, 0.34, 'sine', 0.14);
    },
    swell() {
      tone(392, 0, 0.5, 'sine', 0.12, 784);
      tone(523.25, 0.1, 0.5, 'sine', 0.1, 1046);
      tone(1046, 0.2, 0.7, 'triangle', 0.08);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.14));
      tone(1318.5, 0.6, 0.8, 'sine', 0.12);
    },
  };
}
