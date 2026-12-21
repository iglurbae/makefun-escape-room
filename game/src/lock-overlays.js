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

export { TEAL_D };
