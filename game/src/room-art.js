// All room artwork, drawn with canvas paths: one bright, uneasy room.
// Palette: cream daylight, deep teal, brass, one coral accent.
export const W = 1280, H = 720;
export const INK = '#21323a', CREAM = '#f6ead2', TEAL = '#175e63', TEAL_D = '#0f4247';
export const BRASS = '#c98a2d', BRASS_L = '#e8b45a', CORAL = '#d96a4a', WOOD = '#8a5a34', WOOD_D = '#6b4226';

export const HOTSPOTS = [
  { id: 'window', x: 36, y: 124, w: 250, h: 346, label: 'Window' },
  { id: 'clock', x: 306, y: 124, w: 130, h: 512, label: 'Stopped clock · 7:42' },
  { id: 'prints', x: 462, y: 124, w: 350, h: 128, label: 'Prints · orrery below' },
  { id: 'plant', x: 462, y: 348, w: 92, h: 108, label: 'Fern in a clay pot' },
  { id: 'desk', x: 560, y: 380, w: 262, h: 76, label: 'Desk' },
  { id: 'drawer', x: 560, y: 482, w: 200, h: 78, label: 'LOCK 1 · Desk drawer' },
  { id: 'cabinet', x: 842, y: 150, w: 170, h: 280, label: 'LOCK 2 · Keypad cabinet' },
  { id: 'safe', x: 842, y: 446, w: 170, h: 190, label: 'LOCK 3 · Dial safe' },
  { id: 'door', x: 1032, y: 124, w: 212, h: 512, label: 'Locked door' },
];

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function fill(c, color) { c.fillStyle = color; c.fill(); }
function text(c, str, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
export { text };

function gear(c, x, y, r, teeth, color, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = color; c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = Math.PI / teeth;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a + step * 0.5) * r * 1.22, Math.sin(a + step * 0.5) * r * 1.22);
    c.lineTo(Math.cos(a + step) * r, Math.sin(a + step) * r);
  }
  c.closePath(); c.fill();
  c.fillStyle = CREAM; c.beginPath(); c.arc(0, 0, r * 0.42, 0, 7); c.fill();
  c.fillStyle = color; c.beginPath(); c.arc(0, 0, r * 0.18, 0, 7); c.fill();
  c.restore();
}

function plate(c, x, y, str) {
  c.font = '700 13px Georgia, serif';
  const w = c.measureText(str).width + 18;
  rr(c, x - w / 2, y - 11, w, 22, 11); fill(c, 'rgba(33,50,58,0.88)');
  text(c, str, x, y + 1, 13, '#f6ead2');
}

function drawWindow(c, t) {
  const x = 36, y = 124, w = 250, h = 346;
  // daylight sky + harbour
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#bfe3e8'); g.addColorStop(0.55, '#f7e3b0'); g.addColorStop(1, '#7fb5ad');
  c.save(); rr(c, x, y, w, h, 90); c.clip(); fill(c, '#bfe3e8');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x + 62, y + 78, 34, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,243,196,0.5)'; c.beginPath(); c.arc(x + 62, y + 78, 52, 0, 7); c.fill();
  // sea + lighthouse silhouette
  c.fillStyle = '#4d8f96'; c.fillRect(x, y + 248, w, h - 248);
  c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 10) c.lineTo(x + px, y + 262 + i * 18 + Math.sin(px / 22 + t * 0.7 + i) * 3);
    c.stroke();
  }
  c.fillStyle = '#33565e';
  c.beginPath(); c.moveTo(x + 196, y + 248); c.lineTo(x + 208, y + 150); c.lineTo(x + 226, y + 150); c.lineTo(x + 238, y + 248); c.closePath(); c.fill();
  c.fillStyle = CORAL; c.fillRect(x + 204, y + 182, 26, 14); c.fillRect(x + 200, y + 214, 34, 14);
  c.fillStyle = '#ffe9a3'; c.fillRect(x + 208, y + 132, 18, 18);
  // gulls
  c.strokeStyle = '#33565e'; c.lineWidth = 2.4;
  [[120, 70], [158, 96], [96, 118]].forEach(([gx, gy], i) => {
    const f = Math.sin(t * 2 + i * 2) * 4;
    c.beginPath(); c.moveTo(x + gx - 12, y + gy + f); c.quadraticCurveTo(x + gx, y + gy - 6, x + gx + 2, y + gy);
    c.quadraticCurveTo(x + gx + 6, y + gy - 6, x + gx + 16, y + gy + f); c.stroke();
  });
  c.restore();
  c.strokeStyle = TEAL_D; c.lineWidth = 10; rr(c, x, y, w, h, 90); c.stroke();
  c.lineWidth = 6; c.beginPath();
  c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h - 4);
  c.moveTo(x + 4, y + 190); c.lineTo(x + w - 4, y + 190); c.stroke();
  // skewed shadow: the light falls the wrong way (unease)
  c.fillStyle = 'rgba(23,94,99,0.13)';
  c.beginPath(); c.moveTo(x + 20, y + h); c.lineTo(x + w + 130, 636); c.lineTo(x + w - 10, 636); c.lineTo(x - 10, y + h); c.closePath(); c.fill();
}

function drawClock(c, state) {
  const x = 306, y = 124, w = 130, h = 512;
  rr(c, x, y, w, h, 18); fill(c, WOOD_D);
  rr(c, x + 8, y + 8, w - 16, h - 16, 14); fill(c, WOOD);
  // face
  const cx = x + w / 2, cy = y + 84;
  c.fillStyle = CREAM; c.beginPath(); c.arc(cx, cy, 52, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, 52, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.fillStyle = INK; c.beginPath();
    c.arc(cx + Math.sin(a) * 42, cy - Math.cos(a) * 42, i % 3 === 0 ? 4 : 2.2, 0, 7); c.fill();
  }
  // hands stopped at 7:42
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2, minA = (42 / 60) * Math.PI * 2;
  c.strokeStyle = INK; c.lineCap = 'round';
  c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(hourA) * 28, cy - Math.cos(hourA) * 28); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(minA) * 42, cy - Math.cos(minA) * 42); c.stroke();
  c.fillStyle = CORAL; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill();
  text(c, '7:42', cx, cy + 74, 25, BRASS_L);
  // glass trunk + still pendulum, frozen mid-swing
  rr(c, x + 22, y + 196, w - 44, 240, 10); fill(c, '#274b52');
  c.strokeStyle = 'rgba(246,234,210,0.35)'; c.lineWidth = 3; rr(c, x + 22, y + 196, w - 44, 240, 10); c.stroke();
  const px = cx + 26, py = y + 392;
  c.strokeStyle = BRASS_L; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, y + 210); c.lineTo(px, py); c.stroke();
  c.fillStyle = BRASS; c.beginPath(); c.arc(px, py + 16, 20, 0, 7); c.fill();
  c.fillStyle = BRASS_L; c.beginPath(); c.arc(px - 6, py + 9, 7, 0, 7); c.fill();
  gear(c, cx - 24, y + 252, 15, 8, 'rgba(232,180,90,0.75)', 0.4);
  gear(c, cx + 20, y + 286, 11, 8, 'rgba(232,180,90,0.55)', 1.1);
  plate(c, cx, y + h - 24, state.clockRead ? 'STOPPED · 7:42' : 'GRANDFATHER CLOCK');
}

function drawPrints(c) {
  const data = [
    { name: 'SUN', num: '12', bg: '#f2c14e', fg: '#8a5a12' },
    { name: 'MOON', num: '4', bg: '#2c5f6e', fg: '#f6ead2' },
    { name: 'STAR', num: '27', bg: '#7a3b4f', fg: '#f6ead2' },
  ];
  data.forEach((p, i) => {
    const x = 462 + i * 122, y = 124, w = 106, h = 128;
    rr(c, x, y, w, h, 8); fill(c, WOOD_D);
    rr(c, x + 7, y + 7, w - 14, h - 14, 5); fill(c, p.bg);
    const cx = x + w / 2;
    if (i === 0) { // sun face
      c.strokeStyle = p.fg; c.lineWidth = 4; c.lineCap = 'round';
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        c.beginPath(); c.moveTo(cx + Math.cos(a) * 24, y + 44 + Math.sin(a) * 24);
        c.lineTo(cx + Math.cos(a) * 33, y + 44 + Math.sin(a) * 33); c.stroke();
      }
      c.fillStyle = '#f7d774'; c.beginPath(); c.arc(cx, y + 44, 22, 0, 7); c.fill();
      c.fillStyle = p.fg;
      c.beginPath(); c.arc(cx - 7, y + 40, 2.6, 0, 7); c.arc(cx + 7, y + 40, 2.6, 0, 7); c.fill();
      c.strokeStyle = p.fg; c.lineWidth = 2.6; c.beginPath(); c.arc(cx, y + 46, 8, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    } else if (i === 1) { // crescent moon
      c.fillStyle = '#f6ead2'; c.beginPath(); c.arc(cx, y + 44, 24, 0, 7); c.fill();
      c.fillStyle = p.bg; c.beginPath(); c.arc(cx + 13, y + 36, 20, 0, 7); c.fill();
      c.fillStyle = p.fg; c.beginPath(); c.arc(cx - 10, y + 42, 2.6, 0, 7); c.fill();
    } else { // star
      c.fillStyle = '#f2c14e'; c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k / 10) * Math.PI * 2, r = k % 2 ? 13 : 30;
        const px = cx + Math.cos(a) * r, py = y + 44 + Math.sin(a) * r;
        k ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath(); c.fill();
      c.fillStyle = '#7a3b4f';
      c.beginPath(); c.arc(cx - 5, y + 42, 2.4, 0, 7); c.arc(cx + 5, y + 42, 2.4, 0, 7); c.fill();
    }
    text(c, p.name, cx, y + 88, 17, p.fg);
    text(c, p.num, cx, y + 110, 24, p.fg);
  });
}

function drawDesk(c, state, t) {
  // plant on the desk
  const px = 508, py = 452;
  c.strokeStyle = '#2e7d5b'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38, sway = Math.sin(t * 1.2 + i) * 3;
    c.beginPath(); c.moveTo(px, py - 44);
    c.quadraticCurveTo(px + Math.cos(a) * 34, py - 44 + Math.sin(a) * 40, px + Math.cos(a) * 52 + sway, py - 44 + Math.sin(a) * 66);
    c.stroke();
  }
  c.fillStyle = CORAL;
  c.beginPath(); c.moveTo(px - 34, py - 48); c.lineTo(px + 34, py - 48); c.lineTo(px + 26, py); c.lineTo(px - 26, py); c.closePath(); c.fill();
  c.fillStyle = '#b84e33'; c.fillRect(px - 38, py - 58, 76, 13);
  c.fillStyle = state.plantSearched ? '#5a4030' : '#6b4a33';
  c.beginPath(); c.ellipse(px, py - 58, 34, 6, 0, 0, 7); c.fill();
  if (!state.plantSearched) { // a glint in the soil: clue in plain sight
    const glint = 0.55 + Math.sin(t * 3) * 0.45;
    c.fillStyle = `rgba(255,224,130,${glint})`;
    c.beginPath(); c.arc(px + 16, py - 60, 4.5, 0, 7); c.fill();
  }
  // desk body
  rr(c, 452, 452, 370, 184, 8); fill(c, WOOD);
  c.fillStyle = WOOD_D; c.fillRect(452, 452, 370, 16);
  // books + teacup + ledger on top
  const bookCols = [TEAL, CORAL, '#7a3b4f', BRASS];
  bookCols.forEach((col, i) => { c.fillStyle = col; c.fillRect(778 - i * 4, 452 - 16 - i * 13, 40, 12); });
  c.fillStyle = CREAM; c.beginPath(); c.ellipse(640, 444, 22, 9, 0, 0, 7); c.fill();
  c.fillStyle = '#a86a3a'; c.beginPath(); c.ellipse(640, 442, 17, 6, 0, 0, 7); c.fill();
  c.strokeStyle = CREAM; c.lineWidth = 4; c.beginPath(); c.arc(664, 442, 8, -1.2, 1.2); c.stroke();
  rr(c, 676, 424, 74, 28, 3); fill(c, '#efe0bd');
  c.strokeStyle = 'rgba(33,50,58,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(684, 433 + i * 7); c.lineTo(742, 433 + i * 7); c.stroke(); }
  // lamp
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(584, 452); c.lineTo(584, 398); c.stroke();
  c.fillStyle = TEAL; c.beginPath(); c.moveTo(556, 400); c.lineTo(612, 400); c.lineTo(598, 366); c.lineTo(570, 366); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,233,163,0.85)'; c.beginPath(); c.ellipse(584, 402, 26, 6, 0, 0, 7); c.fill();
  // drawer (lock 1)
  const dx = 560, dy = 482, dw = 200, dh = 78;
  if (state.drawerOpen) {
    rr(c, dx - 6, dy + 26, dw + 12, dh, 6); fill(c, WOOD_D);
    rr(c, dx, dy + 32, dw, dh - 14, 5); fill(c, '#a9743f');
    rr(c, dx + 10, dy + 42, 46, 36, 3); fill(c, '#efe0bd');
    c.strokeStyle = 'rgba(33,50,58,0.5)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(dx + 17, dy + 51 + i * 9); c.lineTo(dx + 49, dy + 51 + i * 9); c.stroke(); }
    gear(c, dx + dw - 26, dy + 60, 14, 9, BRASS, 0.5);
    text(c, 'OPEN', dx + dw / 2, dy + 62, 17, CREAM);
    rr(c, dx, dy - 8, dw, 40, 6); fill(c, '#7c4f2a');
  } else {
    rr(c, dx, dy, dw, dh, 6); fill(c, '#7c4f2a');
    c.strokeStyle = WOOD_D; c.lineWidth = 4; rr(c, dx + 10, dy + 10, dw - 20, dh - 20, 5); c.stroke();
    // padlock
    c.strokeStyle = '#9aa7ad'; c.lineWidth = 6;
    c.beginPath(); c.arc(dx + dw / 2, dy + 30, 13, Math.PI, 0); c.stroke();
    rr(c, dx + dw / 2 - 17, dy + 28, 34, 30, 6); fill(c, BRASS);
    c.fillStyle = INK; c.beginPath(); c.arc(dx + dw / 2, dy + 40, 5, 0, 7); c.fill();
    c.fillRect(dx + dw / 2 - 2.5, dy + 40, 5, 9);
  }
  plate(c, dx + dw / 2, dy + dh + 22, state.drawerOpen ? 'LOCK 1 · OPEN' : 'LOCK 1 · DRAWER');
  // side cupboard lines
  c.strokeStyle = 'rgba(107,66,38,0.8)'; c.lineWidth = 3;
  rr(c, 466, 482, 80, 140, 6); c.stroke();
  rr(c, 774, 482, 36, 140, 6); c.stroke();
}

function drawCabinet(c, state) {
  const x = 842, y = 150, w = 170, h = 280;
  rr(c, x, y, w, h, 10); fill(c, TEAL_D);
  rr(c, x + 8, y + 8, w - 16, h - 16, 8); fill(c, TEAL);
  if (state.cabinetOpen) {
    rr(c, x + 18, y + 18, w - 36, h - 90, 6); fill(c, '#0b3237');
    gear(c, x + 58, y + 74, 26, 9, BRASS, 0.3);
    gear(c, x + 112, y + 116, 19, 8, BRASS_L, 1.2);
    gear(c, x + 62, y + 152, 15, 8, '#9aa7ad', 0.8);
    text(c, 'OPEN', x + w / 2, y + h - 46, 19, BRASS_L);
  } else {
    // keypad plate
    rr(c, x + 38, y + 52, 94, 150, 10); fill(c, '#22323a');
    rr(c, x + 48, y + 62, 74, 30, 5); fill(c, '#bfe3c8');
    const shown = (state.keypadEntry + '----').slice(0, 4).split('').join(' ');
    text(c, shown, x + w / 2, y + 78, 15, '#173d24', 'center', '700', 'monospace');
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      const bx = x + 52 + col * 28, by = y + 104 + r * 24;
      rr(c, bx, by, 22, 18, 4); fill(c, '#3c545e');
      text(c, String(r * 3 + col + 1 > 9 ? (col === 1 ? '0' : '·') : r * 3 + col + 1), bx + 11, by + 10, 12, CREAM, 'center', '700', 'monospace');
    }
    text(c, 'KEYPAD', x + w / 2, y + 30, 16, BRASS_L);
  }
  plate(c, x + w / 2, y + h + 4, state.cabinetOpen ? 'LOCK 2 · OPEN' : 'LOCK 2 · KEYPAD');
}

function drawSafe(c, state) {
  const x = 842, y = 446, w = 170, h = 190;
  rr(c, x, y, w, h, 12); fill(c, '#33454e');
  rr(c, x + 9, y + 9, w - 18, h - 18, 9); fill(c, '#41565f');
  const cx = x + w / 2, cy = y + 82;
  if (state.safeOpen) {
    rr(c, x + 20, y + 20, w - 40, h - 70, 8); fill(c, '#1d2b32');
    c.fillStyle = '#7a3b4f'; c.beginPath(); c.ellipse(cx, cy + 34, 46, 14, 0, 0, 7); c.fill();
    text(c, 'OPEN', cx, cy - 6, 20, BRASS_L);
  } else {
    // dial ring with numbers
    c.fillStyle = '#22323a'; c.beginPath(); c.arc(cx, cy, 56, 0, 7); c.fill();
    c.strokeStyle = BRASS; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 56, 0, 7); c.stroke();
    for (let i = 0; i < 40; i += 2) {
      const a = (i / 40) * Math.PI * 2;
      c.fillStyle = i % 10 === 0 ? BRASS_L : 'rgba(246,234,210,0.7)';
      c.beginPath(); c.arc(cx + Math.sin(a) * 46, cy - Math.cos(a) * 46, i % 10 === 0 ? 3 : 1.8, 0, 7); c.fill();
    }
    text(c, '0', cx, cy - 32, 13, CREAM); text(c, '10', cx + 31, cy, 13, CREAM);
    text(c, '20', cx, cy + 33, 13, CREAM); text(c, '30', cx - 31, cy, 13, CREAM);
    // pointer at current dial value
    const a = (state.dialValue / 40) * Math.PI * 2;
    c.strokeStyle = CORAL; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * 40, cy - Math.cos(a) * 40); c.stroke();
    c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 13, 0, 7); c.fill();
    if (state.crankFitted) { // crank handle fitted
      c.strokeStyle = BRASS_L; c.lineWidth = 7;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 34, cy + 30); c.lineTo(cx + 34, cy + 52); c.stroke();
      c.fillStyle = WOOD; rr(c, cx + 26, cy + 48, 16, 26, 7); c.fill();
    } else {
      text(c, 'NO HANDLE', cx, cy + 72, 14, '#e8b45a');
    }
    // combo progress dots
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i < state.dialProgress.length ? '#7fd08a' : 'rgba(246,234,210,0.35)';
      c.beginPath(); c.arc(cx - 22 + i * 22, y + h - 34, 7, 0, 7); c.fill();
    }
  }
  plate(c, cx, y + h - 12, state.safeOpen ? 'LOCK 3 · OPEN' : 'LOCK 3 · DIAL SAFE');
}

function drawDoor(c, state, t) {
  const x = 1032, y = 124, w = 212, h = 512;
  rr(c, x - 8, y - 8, w + 16, h + 8, 10); fill(c, WOOD_D);
  if (state.doorOpen) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ffe9a3'); g.addColorStop(0.6, '#f7c873'); g.addColorStop(1, '#d96a4a');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x + w / 2, y + 190, 52, 0, 7); c.fill();
    c.fillStyle = '#8a4a3a';
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 60, y + 330); c.lineTo(x + 120, y + h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + 90, y + h); c.lineTo(x + 160, y + 360); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    // open door leaf swung toward viewer
    c.fillStyle = TEAL;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 64, y + 44); c.lineTo(x - 64, y + h - 30); c.lineTo(x, y + h); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,233,163,0.35)';
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w - 90, 700); c.lineTo(x - 150, 700); c.closePath(); c.fill();
    plate(c, x + w / 2, y + h - 26, 'OUT · MORNING');
  } else {
    rr(c, x, y, w, h, 6); fill(c, TEAL);
    c.strokeStyle = TEAL_D; c.lineWidth = 5;
    rr(c, x + 24, y + 30, w - 48, 180, 8); c.stroke();
    rr(c, x + 24, y + 240, w - 48, 180, 8); c.stroke();
    // tiny painted door inside the top panel (unease)
    c.fillStyle = 'rgba(246,234,210,0.16)'; c.fillRect(x + w / 2 - 17, y + 96, 34, 62);
    c.fillStyle = BRASS_L; c.beginPath(); c.arc(x + w / 2 + 10, y + 128, 3, 0, 7); c.fill();
    // heavy iron lock
    const lx = x + 34, ly = y + 252;
    c.fillStyle = BRASS; c.beginPath(); c.arc(lx, ly, 17, 0, 7); c.fill();
    c.fillStyle = INK; c.beginPath(); c.arc(lx, ly - 3, 6, 0, 7); c.fill();
    c.fillRect(lx - 3, ly - 3, 6, 13);
    rr(c, lx - 24, ly + 34, 48, 40, 7); fill(c, '#33454e');
    c.strokeStyle = '#9aa7ad'; c.lineWidth = 6;
    c.beginPath(); c.arc(lx, ly + 34, 14, Math.PI, 0); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(lx, ly + 50, 5, 0, 7); c.fill();
    c.fillRect(lx - 2.5, ly + 50, 5, 10);
    plate(c, x + w / 2, y + h - 26, 'FINAL LOCK · DOOR');
  }
}

export function drawRoom(c, state, t, hoverId) {
  // wall
  const g = c.createLinearGradient(0, 104, 0, 636);
  g.addColorStop(0, '#f3e2bd'); g.addColorStop(0.75, '#ecd3a4'); g.addColorStop(1, '#dfc08c');
  c.fillStyle = g; c.fillRect(0, 104, W, 532);
  // wallpaper stripes + wainscot
  c.fillStyle = 'rgba(23,94,99,0.07)';
  for (let x = 12; x < W; x += 56) c.fillRect(x, 104, 22, 380);
  c.fillStyle = TEAL; c.fillRect(0, 484, W, 8);
  c.fillStyle = 'rgba(23,94,99,0.16)'; c.fillRect(0, 492, W, 68);
  // floor
  c.fillStyle = '#a9743f'; c.fillRect(0, 560, W, 76);
  c.strokeStyle = 'rgba(107,66,38,0.55)'; c.lineWidth = 2;
  for (let x = -80; x < W; x += 92) { c.beginPath(); c.moveTo(x, 636); c.lineTo(x + 44, 560); c.stroke(); }
  c.beginPath(); c.moveTo(0, 560); c.lineTo(W, 560); c.stroke();
  // rug
  c.fillStyle = '#7a3b4f'; c.beginPath(); c.ellipse(640, 612, 300, 26, 0, 0, 7); c.fill();
  c.strokeStyle = BRASS_L; c.lineWidth = 3; c.beginPath(); c.ellipse(640, 612, 272, 19, 0, 0, 7); c.stroke();
  // wall gears between prints and cabinet
  gear(c, 824, 132, 17, 9, 'rgba(138,90,52,0.8)', t * 0.05);
  drawWindow(c, t);
  drawClock(c, state);
  drawPrints(c);
  drawDesk(c, state, t);
  drawCabinet(c, state);
  drawSafe(c, state);
  drawDoor(c, state, t);
  // v2 transformation: prism beam across the room once fitted; the room
  // visibly wakes up as locks 4-6 fall (beam steadies, gears spin up).
  if (state.prismFitted) {
    const a = state.mirrorSolved ? 0.5 : 0.22 + Math.sin(t * 4) * 0.06;
    c.strokeStyle = `rgba(255,217,77,${a})`; c.lineWidth = state.mirrorSolved ? 9 : 6;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(150, 300); c.lineTo(430, 430); c.lineTo(700, 250); c.lineTo(880, 400);
    if (state.mirrorSolved) c.lineTo(300, 250);
    c.stroke();
    c.fillStyle = '#bfe3ea'; c.strokeStyle = TEAL; c.lineWidth = 3;
    c.beginPath(); c.moveTo(150, 272); c.lineTo(176, 322); c.lineTo(124, 322); c.closePath(); c.fill(); c.stroke();
  }
  if (state.chimeSolved) {
    gear(c, 824, 132, 17, 9, 'rgba(201,138,45,0.95)', t * 1.4);
    gear(c, 1180, 150, 22, 10, 'rgba(138,90,52,0.85)', -t * 0.9);
    text(c, '♪', 300 + Math.sin(t * 2) * 8, 190 - (t % 2) * 18, 30, 'rgba(122,59,79,0.8)');
    text(c, '♫', 360 + Math.cos(t * 1.7) * 8, 210 - ((t + 1) % 2) * 18, 24, 'rgba(23,94,99,0.8)');
  }
  if (state.orrerySolved) plate(c, 640, 150, '★ ALL SEVEN LOCKS OPEN ★');
  else if (state.scaleSolved) plate(c, 640, 150, '★ SIX DOWN — THE ORRERY WAITS ★');
  // hover highlight
  const spot = HOTSPOTS.find((s) => s.id === hoverId);
  if (spot) {
    c.strokeStyle = 'rgba(201,138,45,0.95)'; c.lineWidth = 4; c.setLineDash([10, 7]);
    rr(c, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 14); c.stroke(); c.setLineDash([]);
    plate(c, spot.x + spot.w / 2, Math.max(120, spot.y - 18), spot.label);
  }
}

// Inventory item icons, drawn centred at (x, y) within size s.
export function drawItemIcon(c, id, x, y, s) {
  c.save(); c.translate(x, y); const u = s / 48;
  if (id === 'brassKey' || id === 'ironKey') {
    const col = id === 'brassKey' ? BRASS : '#5a6a72';
    c.strokeStyle = col; c.lineWidth = 5 * u; c.lineCap = 'round';
    c.beginPath(); c.arc(-11 * u, 0, 9 * u, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-3 * u, 0); c.lineTo(19 * u, 0); c.stroke();
    c.beginPath(); c.moveTo(12 * u, 0); c.lineTo(12 * u, 8 * u); c.moveTo(19 * u, 0); c.lineTo(19 * u, 10 * u); c.stroke();
  } else if (id === 'screwdriver') {
    c.strokeStyle = '#9aa7ad'; c.lineWidth = 5 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2 * u, 2 * u); c.lineTo(18 * u, -14 * u); c.stroke();
    c.strokeStyle = CORAL; c.lineWidth = 10 * u;
    c.beginPath(); c.moveTo(-16 * u, 14 * u); c.lineTo(-3 * u, 3 * u); c.stroke();
  } else if (id === 'note') {
    rr(c, -14 * u, -17 * u, 28 * u, 34 * u, 3 * u); fill(c, '#efe0bd');
    c.strokeStyle = 'rgba(33,50,58,0.6)'; c.lineWidth = 2 * u;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-9 * u, (-9 + i * 7) * u); c.lineTo(9 * u, (-9 + i * 7) * u); c.stroke(); }
    text(c, '☀ ☾ ★', 0, 14 * u, 10 * u, '#7a3b4f');
  } else if (id === 'pocketWatch') {
    c.strokeStyle = BRASS; c.lineWidth = 3 * u;
    c.beginPath(); c.arc(0, -17 * u, 5 * u, 0, 7); c.stroke();
    c.fillStyle = CREAM; c.beginPath(); c.arc(0, 3 * u, 16 * u, 0, 7); c.fill();
    c.strokeStyle = BRASS; c.lineWidth = 4 * u; c.beginPath(); c.arc(0, 3 * u, 16 * u, 0, 7); c.stroke();
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 3 * u;
    c.beginPath(); c.moveTo(0, 3 * u); c.lineTo(-6 * u, 10 * u); c.stroke();
    c.beginPath(); c.moveTo(0, 3 * u); c.lineTo(-9 * u, -4 * u); c.stroke();
  } else if (id === 'crank') {
    c.strokeStyle = BRASS; c.lineWidth = 6 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-16 * u, -12 * u); c.lineTo(2 * u, -12 * u); c.lineTo(2 * u, 6 * u); c.stroke();
    c.fillStyle = WOOD; rr(c, -5 * u, 4 * u, 14 * u, 16 * u, 6 * u); c.fill();
    c.fillStyle = BRASS; c.beginPath(); c.arc(-16 * u, -12 * u, 6 * u, 0, 7); c.fill();
  } else if (id === 'prism') {
    c.fillStyle = '#bfe3ea'; c.strokeStyle = TEAL; c.lineWidth = 3 * u;
    c.beginPath(); c.moveTo(0, -18 * u); c.lineTo(17 * u, 14 * u); c.lineTo(-17 * u, 14 * u); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#ffd94d'; c.lineWidth = 4 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20 * u, -8 * u); c.lineTo(-6 * u, 0); c.stroke();
    c.strokeStyle = CORAL; c.beginPath(); c.moveTo(7 * u, 2 * u); c.lineTo(21 * u, -4 * u); c.stroke();
    c.strokeStyle = TEAL; c.beginPath(); c.moveTo(7 * u, 6 * u); c.lineTo(21 * u, 10 * u); c.stroke();
  } else if (id === 'moonGear') {
    gear(c, 0, 0, 17 * u, 9, '#9aa7ad', 0.4);
    text(c, '☾', 0, 1 * u, 20 * u, INK);
  } else if (id === 'starKey') {
    c.strokeStyle = BRASS; c.lineWidth = 5 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4 * u, 0); c.lineTo(19 * u, 0); c.stroke();
    c.beginPath(); c.moveTo(12 * u, 0); c.lineTo(12 * u, 8 * u); c.moveTo(19 * u, 0); c.lineTo(19 * u, 10 * u); c.stroke();
    text(c, '★', -13 * u, 1 * u, 24 * u, '#f2c14e');
  } else if (id === 'weights') {
    c.fillStyle = BRASS;
    rr(c, -18 * u, 2 * u, 15 * u, 15 * u, 3 * u); c.fill();
    rr(c, -2 * u, -6 * u, 17 * u, 23 * u, 3 * u); c.fill();
    text(c, '8', 6 * u, 6 * u, 15 * u, INK, 'center', '700', 'monospace');
    text(c, '3', -10 * u, 10 * u, 12 * u, INK, 'center', '700', 'monospace');
  }
  c.restore();
}
