// Procedural WebAudio sounds: no audio files, everything synthesized.
let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function clunk(start = 0, freq = 90) {
  tone(freq, start, 0.18, 'triangle', 0.25);
  tone(freq * 2.7, start, 0.07, 'square', 0.05);
}

export function playSound(event) {
  switch (event) {
    case 'click': tone(660, 0, 0.05, 'triangle', 0.06); break;
    case 'pickup': tone(880, 0, 0.09, 'sine', 0.1); tone(1320, 0.07, 0.14, 'sine', 0.1); break;
    case 'unlock': clunk(0, 110); tone(523, 0.1, 0.12, 'triangle', 0.12); tone(784, 0.2, 0.2, 'triangle', 0.12); break;
    case 'error': tone(160, 0, 0.16, 'sawtooth', 0.06); tone(140, 0.05, 0.16, 'sawtooth', 0.05); break;
    case 'open-keypad': case 'open-dial': case 'open-mirror': case 'open-scale':
      tone(440, 0, 0.06, 'triangle', 0.07); tone(587, 0.05, 0.08, 'triangle', 0.07); break;
    case 'open-chime': break; // main.js plays the five bells itself
    case 'win':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.13));
      clunk(0, 80);
      break;
    default:
      if (event.startsWith('bell:')) bellTone(Number(event.slice(5)));
      break;
  }
}

// One bell of the chime lock, low to high, with a long decay.
export function bellTone(i) {
  const freqs = [392, 494, 587, 784];
  tone(freqs[i] ?? 440, 0, 0.9, 'sine', 0.16);
  tone((freqs[i] ?? 440) * 2.76, 0, 0.35, 'sine', 0.04);
}

// A soft clock tick each second while the room is still locked.
export function tickSound() { tone(1200, 0, 0.03, 'square', 0.015); }
