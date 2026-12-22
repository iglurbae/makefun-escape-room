// Close-up lock panels: the keypad and the dial, drawn over the room.
// Each draw returns its buttons [{id, x, y, w, h}] for hit-testing.
import { rr, text, INK, CREAM, TEAL, TEAL_D, BRASS, BRASS_L, CORAL, WOOD } from './room-art.js';

function panel(c, x, y, w, h, title, sub) {
  c.fillStyle = 'rgba(20,34,40,0.45)'; c.fillRect(0, 104, 1280, 532);
  c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 28; c.shadowOffsetY = 10;
  rr(c, x, y, w, h, 18); c.fillStyle = '#f6ead2'; c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = BRASS; c.lineWidth = 4; rr(c, x, y, w, h, 18); c.stroke();
  text(c, title, x + w / 2, y + 34, 27, INK);
  text(c, sub, x + w / 2, y + 64, 16, '#5a6a72', 'center', '400');
  // close button
  const close = { id: 'close', x: x + w - 52, y: y + 14, w: 38, h: 38 };
  rr(c, close.x, close.y, close.w, close.h, 19); c.fillStyle = CORAL; c.fill();
  text(c, '✕', close.x + 19, close.y + 20, 19, '#fff');
  return [close];
}

function button(c, b, label, bg, fg, size = 24) {
  rr(c, b.x, b.y, b.w, b.h, 10); c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(33,50,58,0.25)'; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 10); c.stroke();
  text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, fg, 'center', '700', 'monospace');
  return b;
}

export function drawKeypad(c, state, shake = 0) {
  const w = 380, h = 452, x = 640 - w / 2 + shake, y = 128;
  const buttons = panel(c, x, y, w, h, 'LOCK 2 · KEYPAD',
    state.clockRead ? 'The clock stopped at 7:42. Four digits.' : 'Four digits. Something in this room counts time.');
  // display
  rr(c, x + 60, y + 88, w - 120, 58, 10); c.fillStyle = '#173d24'; c.fill();
  const shown = (state.keypadEntry + '····').slice(0, 4).split('').join('  ');
  text(c, shown, x + w / 2, y + 118, 36, '#9fe8ae', 'center', '700', 'monospace');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
  keys.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const b = { id: `key:${k}`, x: x + 52 + col * 96, y: y + 166 + row * 66, w: 84, h: 56 };
    const label = k === 'clear' ? 'CLR' : k === 'enter' ? '↵' : k;
    const bg = k === 'enter' ? TEAL : k === 'clear' ? '#e8d5ae' : '#22323a';
    const fg = k === 'clear' ? INK : CREAM;
    buttons.push(button(c, b, label, bg, fg, k === 'clear' ? 19 : 27));
  });
  text(c, 'Type digits on your keyboard, or click. Esc closes.', x + w / 2, y + h - 18, 14, '#5a6a72', 'center', '400');
  return buttons;
}

export function drawDial(c, state, shake = 0) {
  const w = 460, h = 452, x = 640 - w / 2 + shake, y = 128;
  const buttons = panel(c, x, y, w, h, 'LOCK 3 · DIAL SAFE',
    'Three numbers, in the order the room remembers.');
  const cx = x + w / 2, cy = y + 212, r = 104;
  c.fillStyle = '#22323a'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2, big = i % 5 === 0;
    c.strokeStyle = big ? BRASS_L : 'rgba(246,234,210,0.55)'; c.lineWidth = big ? 4 : 2;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * (r - (big ? 20 : 13)), cy - Math.cos(a) * (r - (big ? 20 : 13)));
    c.lineTo(cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6));
    c.stroke();
    if (i % 5 === 0) text(c, String(i), cx + Math.sin(a) * (r - 38), cy - Math.cos(a) * (r - 38), 17, CREAM, 'center', '700', 'monospace');
  }
  // pointer + hub + crank
  const a = (state.dialValue / 40) * Math.PI * 2;
  c.strokeStyle = CORAL; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * (r - 26), cy - Math.cos(a) * (r - 26)); c.stroke();
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 24, 0, 7); c.fill();
  c.strokeStyle = BRASS_L; c.lineWidth = 9;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 58, cy + 52); c.lineTo(cx + 58, cy + 92); c.stroke();
  c.fillStyle = WOOD; rr(c, cx + 46, cy + 86, 24, 42, 11); c.fill();
  text(c, String(state.dialValue), cx, cy + 2, 26, INK, 'center', '700', 'monospace');
  // progress: SUN 12 / MOON 4 / STAR 27 slots (values hidden until set)
  const names = ['☀ SUN', '☾ MOON', '★ STAR'];
  names.forEach((n, i) => {
    const bx = x + 52 + i * 124, by = y + 338;
    const done = i < state.dialProgress.length;
    rr(c, bx, by, 112, 44, 10); c.fillStyle = done ? TEAL : '#e8d5ae'; c.fill();
    text(c, done ? `${n} ${state.dialProgress[i]}` : n, bx + 56, by + 23, 17, done ? CREAM : INK);
  });
  const defs = [
    { id: 'dial:-10', label: '−10' }, { id: 'dial:-1', label: '−1' },
    { id: 'dial:commit', label: 'SET NUMBER' },
    { id: 'dial:+1', label: '+1' }, { id: 'dial:+10', label: '+10' },
  ];
  defs.forEach((d, i) => {
    const b = { id: d.id, x: x + 30 + i * 82, y: y + 394, w: i === 2 ? 150 : 72, h: 44 };
    if (i > 2) b.x += 78;
    buttons.push(button(c, b, d.label, d.id === 'dial:commit' ? CORAL : '#22323a', CREAM, d.id === 'dial:commit' ? 17 : 20));
  });
  return buttons;
}

// Lock 4: prism + three tilting mirrors. Beam drawn through the correctly
// angled prefix; the first wrong mirror splashes it off at an angle.
export function drawMirror(c, state, beamCount, t = 0) {
  const w = 880, h = 452, x = 640 - w / 2, y = 128;
  const buttons = panel(c, x, y, w, h, 'LOCK 4 · HARBOUR LIGHT',
    'Click a mirror to tilt it. Bounce the beam onto the clock face.');
  const prism = { x: x + 92, y: y + 322 };
  const mirrors = [
    { x: x + 300, y: y + 322 }, { x: x + 505, y: y + 188 }, { x: x + 688, y: y + 322 },
  ];
  const target = { x: x + 792, y: y + 168 };
  // window light source + prism
  c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(prism.x - 34, prism.y - 66, 26, 0, 7); c.fill();
  c.fillStyle = 'rgba(242,193,78,0.35)'; c.beginPath(); c.arc(prism.x - 34, prism.y - 66, 42 + Math.sin(t * 3) * 4, 0, 7); c.fill();
  c.fillStyle = '#bfe3ea'; c.strokeStyle = TEAL; c.lineWidth = 3;
  c.beginPath(); c.moveTo(prism.x, prism.y - 34); c.lineTo(prism.x + 32, prism.y + 26); c.lineTo(prism.x - 32, prism.y + 26); c.closePath(); c.fill(); c.stroke();
  text(c, 'PRISM', prism.x, prism.y + 52, 14, INK);
  // clock face target
  c.fillStyle = state.mirrorSolved ? '#ffe9a8' : '#22323a';
  c.beginPath(); c.arc(target.x, target.y, 46, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 6; c.beginPath(); c.arc(target.x, target.y, 46, 0, 7); c.stroke();
  c.strokeStyle = state.mirrorSolved ? INK : CREAM; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(target.x, target.y); c.lineTo(target.x - 8, target.y - 28);
  c.moveTo(target.x, target.y); c.lineTo(target.x + 24, target.y + 12); c.stroke();
  text(c, 'CLOCK FACE', target.x, target.y + 70, 14, INK);
  // beam
  const pts = [prism, ...mirrors.slice(0, beamCount)];
  if (state.mirrorSolved) pts.push(target);
  c.strokeStyle = 'rgba(242,193,78,0.45)'; c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
  c.strokeStyle = '#ffd94d'; c.lineWidth = 5;
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
  if (!state.mirrorSolved && beamCount < 3) {
    const from = pts[pts.length - 1];
    const wrong = mirrors[beamCount];
    const a = Math.atan2(wrong.y - from.y, wrong.x - from.x) + 0.9;
    c.strokeStyle = 'rgba(242,193,78,0.8)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(from.x, from.y);
    c.lineTo(wrong.x, wrong.y); c.lineTo(wrong.x + Math.cos(a) * 84, wrong.y + Math.sin(a) * 84); c.stroke();
    text(c, '✦', wrong.x + Math.cos(a) * 96, wrong.y + Math.sin(a) * 96, 26, CORAL);
  }
  mirrors.forEach((m, i) => {
    const b = { id: `mirror:${i}`, x: m.x - 56, y: m.y - 56, w: 112, h: 112 };
    const ang = (state.mirrorAngles[i] * Math.PI) / 4 + Math.PI / 5;
    c.save(); c.translate(m.x, m.y); c.rotate(ang);
    rr(c, -46, -9, 92, 18, 8); c.fillStyle = '#cfe8ee'; c.fill();
    c.strokeStyle = TEAL; c.lineWidth = 3; rr(c, -46, -9, 92, 18, 8); c.stroke();
    c.fillStyle = BRASS; c.fillRect(-46, 6, 92, 6);
    c.restore();
    c.fillStyle = BRASS; c.beginPath(); c.arc(m.x, m.y, 9, 0, 7); c.fill();
    text(c, `MIRROR ${i + 1} · tilt ${state.mirrorAngles[i]}`, m.x, m.y + 76, 14, i < beamCount ? '#2e7d5b' : INK);
    buttons.push(b);
  });
  text(c, state.mirrorSolved ? 'The beam rests on the clock face.' : `Beam through ${beamCount} of 3 mirrors.`,
    x + w / 2, y + h - 20, 16, '#5a6a72', 'center', '400');
  return buttons;
}

// Lock 5: four bells; `flash` is the bell currently ringing in playback.
export function drawChime(c, state, flash = -1, playing = false) {
  const w = 760, h = 452, x = 640 - w / 2, y = 128;
  const buttons = panel(c, x, y, w, h, 'LOCK 5 · THE FIVE BELLS',
    playing ? 'Listen… the clock is playing its five bells.' : 'Ring the five bells back in the clock\'s order.');
  const names = ['HARBOUR', 'CHAPEL', 'CLOCK', 'GULL'];
  const cols = ['#2e7d5b', '#38618c', CORAL, '#8a5aa0'];
  names.forEach((n, i) => {
    const bx = x + 56 + i * 168, by = y + 120, bw = 140, bh = 196;
    const lit = flash === i;
    rr(c, bx, by, bw, bh, 16); c.fillStyle = lit ? '#ffe9a8' : '#e8d5ae'; c.fill();
    c.strokeStyle = lit ? CORAL : 'rgba(33,50,58,0.3)'; c.lineWidth = lit ? 5 : 2;
    rr(c, bx, by, bw, bh, 16); c.stroke();
    const cx = bx + bw / 2, cy = by + 92, r = 44 - i * 5;
    c.fillStyle = cols[i];
    c.beginPath(); c.moveTo(cx - r, cy + r * 0.75);
    c.quadraticCurveTo(cx - r * 0.8, cy - r, cx, cy - r);
    c.quadraticCurveTo(cx + r * 0.8, cy - r, cx + r, cy + r * 0.75);
    c.closePath(); c.fill();
    c.fillRect(cx - r - 6, cy + r * 0.75, (r + 6) * 2, 10);
    c.beginPath(); c.arc(cx, cy + r * 0.75 + 22, 10, 0, 7); c.fillStyle = BRASS; c.fill();
    text(c, '🔔', cx, cy - r - 18, 24, INK);
    text(c, n, cx, by + bh - 34, 17, INK);
    text(c, String(i + 1), cx, by + bh - 12, 14, '#5a6a72', 'center', '700', 'monospace');
    buttons.push({ id: `bell:${i}`, x: bx, y: by, w: bw, h: bh });
  });
  for (let i = 0; i < 5; i++) {
    const cx = x + w / 2 - 88 + i * 44, cy = y + 356;
    c.beginPath(); c.arc(cx, cy, 14, 0, 7);
    c.fillStyle = i < state.chimeProgress.length ? '#2e7d5b' : 'rgba(33,50,58,0.15)'; c.fill();
    if (i < state.chimeProgress.length) text(c, '♪', cx, cy + 1, 16, CREAM);
  }
  const replay = { id: 'chime:replay', x: x + w / 2 - 110, y: y + 386, w: 220, h: 44 };
  buttons.push(button(c, replay, '▶ HEAR IT AGAIN', TEAL, CREAM, 17));
  return buttons;
}

// Lock 6: balance scale, weights toggle onto the pan, lever submits.
export function drawScale(c, state, weights, target) {
  const w = 820, h = 452, x = 640 - w / 2, y = 128;
  const buttons = panel(c, x, y, w, h, 'LOCK 6 · THE BALANCE',
    `Choose weights summing to exactly ${target}, then pull the lever.`);
  const sum = state.scaleSelected.reduce((a, b) => a + b, 0);
  const tilt = Math.max(-1, Math.min(1, (sum - target) / 8)) * 0.16;
  const cx = x + w / 2, topY = y + 118, arm = 238;
  c.strokeStyle = INK; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx, topY); c.lineTo(cx, y + 300); c.stroke();
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, topY, 16, 0, 7); c.fill();
  rr(c, cx - 90, y + 300, 180, 20, 8); c.fillStyle = WOOD; c.fill();
  const lx = cx - Math.cos(tilt) * arm, ly = topY - Math.sin(tilt) * arm;
  const rx = cx + Math.cos(tilt) * arm, ry = topY + Math.sin(tilt) * arm;
  c.strokeStyle = BRASS; c.lineWidth = 8;
  c.beginPath(); c.moveTo(lx, ly); c.lineTo(rx, ry); c.stroke();
  const pan = (px, py, label, fill) => {
    c.strokeStyle = 'rgba(33,50,58,0.6)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(px, py); c.lineTo(px - 62, py + 58); c.moveTo(px, py); c.lineTo(px + 62, py + 58); c.stroke();
    c.fillStyle = fill; c.beginPath(); c.arc(px, py + 58, 68, 0.15 * Math.PI, 0.85 * Math.PI); c.fill();
    text(c, label, px, py + 44, 30, INK, 'center', '700', 'monospace');
  };
  pan(lx, ly, String(sum), sum === target ? '#9fe8ae' : '#e8d5ae');
  pan(rx, ry, `🪨 ${target}`, '#cfd8dc');
  text(c, sum === target ? 'LEVEL!' : sum < target ? 'too light…' : 'too heavy!', cx, y + 352, 19,
    sum === target ? '#2e7d5b' : CORAL);
  weights.forEach((wt, i) => {
    const on = state.scaleSelected.includes(wt);
    const b = { id: `weight:${wt}`, x: x + 70 + i * 104, y: y + 372, w: 92, h: 52 };
    buttons.push(button(c, b, on ? `✓ ${wt}` : String(wt), on ? TEAL : '#22323a', CREAM, 24));
  });
  const lever = { id: 'scale:submit', x: x + w - 196, y: y + 372, w: 150, h: 52 };
  buttons.push(button(c, lever, '⚖ LEVER', CORAL, '#fff', 19));
  return buttons;
}

// Lock 7: the orrery — three concentric rings (Sun/Moon/Star), 8 stops
// each. Click a ring (or its ◀ ▶ buttons) to rotate it one stop; the
// alignment line at the top lights up as rings fall into line.
export function drawOrrery(c, state, aligned, t = 0) {
  const w = 820, h = 452, x = 640 - w / 2, y = 128;
  const buttons = panel(c, x, y, w, h, 'LOCK 7 · THE ORRERY',
    'Rotate each ring until Sun, Moon and Star stand in one line.');
  const cx = x + 300, cy = y + 238;
  const rings = [
    { r: 148, col: '#f2c14e', glyph: '☀', name: 'SUN' },
    { r: 108, col: '#9db8c9', glyph: '☾', name: 'MOON' },
    { r: 68, col: '#8a5aa0', glyph: '★', name: 'STAR' },
  ];
  // alignment line (the "one line" the prints promise)
  c.strokeStyle = aligned === 3 ? '#2e7d5b' : 'rgba(217,106,74,0.55)';
  c.lineWidth = aligned === 3 ? 5 : 3; c.setLineDash([8, 6]);
  c.beginPath(); c.moveTo(cx, cy - 178); c.lineTo(cx, cy + 178); c.stroke(); c.setLineDash([]);
  text(c, 'THE LINE', cx + 56, cy + 172, 13, CORAL);
  rings.forEach((ring, i) => {
    c.strokeStyle = ring.col; c.lineWidth = 7;
    c.beginPath(); c.arc(cx, cy, ring.r, 0, 7); c.stroke();
    for (let sIdx = 0; sIdx < 8; sIdx++) {
      const a = (sIdx / 8) * Math.PI * 2 - Math.PI / 2;
      c.fillStyle = 'rgba(33,50,58,0.35)';
      c.beginPath(); c.arc(cx + Math.cos(a) * ring.r, cy + Math.sin(a) * ring.r, 4, 0, 7); c.fill();
    }
    const a = (state.orreryRings[i] / 8) * Math.PI * 2 - Math.PI / 2
      + Math.sin(t * 2 + i) * 0.01;
    const gx = cx + Math.cos(a) * ring.r, gy = cy + Math.sin(a) * ring.r;
    c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(gx, gy, 25, 0, 7); c.fill();
    c.strokeStyle = ring.col; c.lineWidth = 4; c.beginPath(); c.arc(gx, gy, 25, 0, 7); c.stroke();
    text(c, ring.glyph, gx, gy + 2, 30, ring.col === '#f2c14e' ? '#c98a2d' : ring.col);
    // whole ring is clickable (annulus approximated by its bounding box,
    // outer rings listed first so inner rings win overlaps in main.js)
    buttons.push({ id: `ring:${i}`, x: cx - ring.r - 16, y: cy - ring.r - 16, w: (ring.r + 16) * 2, h: (ring.r + 16) * 2 });
  });
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.fill();
  text(c, '✦', cx, cy + 1, 20, INK);
  // side controls + progress
  const sx = x + 540;
  text(c, `${aligned} of 3 rings in line`, sx + 110, y + 118, 21, aligned === 3 ? '#2e7d5b' : INK);
  rings.forEach((ring, i) => {
    const by = y + 148 + i * 78;
    text(c, `${ring.glyph} ${ring.name} · stop ${state.orreryRings[i]}`, sx + 110, by + 16, 17, INK);
    const back = { id: `ringback:${i}`, x: sx + 24, y: by + 30, w: 80, h: 40 };
    const fwd = { id: `ring:${i}`, x: sx + 116, y: by + 30, w: 80, h: 40 };
    buttons.push(button(c, back, '◀', '#22323a', CREAM, 20));
    buttons.push(button(c, fwd, '▶', TEAL, CREAM, 20));
    text(c, String(i + 1), sx + 6, by + 51, 14, '#5a6a72', 'center', '700', 'monospace');
  });
  text(c, 'Click a ring or use 1–3 (Shift+1–3 turns back).', x + w / 2, y + h - 18, 14, '#5a6a72', 'center', '400');
  return buttons;
}

// Journal: every clue the room has taught, written down.
export function drawJournal(c, state) {
  const w = 760, h = 452, x = 640 - w / 2, y = 128;
  const buttons = panel(c, x, y, w, h, '📓 JOURNAL',
    'Everything the room has told you, in order. (J or Esc closes)');
  const lines = state.clues.length ? state.clues
    : ['Nothing written yet. Search the room; clues land here.'];
  lines.slice(-9).forEach((line, i) => {
    const ly = y + 118 + i * 36;
    rr(c, x + 48, ly - 22, w - 96, 32, 8);
    c.fillStyle = i % 2 ? '#efe0bd' : '#fbf3dd'; c.fill();
    text(c, `• ${line}`, x + 68, ly - 5, 16, INK, 'left', '400');
  });
  text(c, `Clues found: ${state.clues.length} · each one is worth +25 score`, x + w / 2, y + h - 20, 15, '#5a6a72', 'center', '400');
  return buttons;
}

export { TEAL_D };
