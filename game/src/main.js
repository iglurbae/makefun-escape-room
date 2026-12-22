// The Clockmaker's Vault v3 — one transforming room, seven chained locks:
// drawer, keypad, dial safe, harbour-light mirrors, five bells, balance,
// and the orrery alignment. Plus a clue journal and win confetti.
// Canvas point-and-click: hotspots, inventory select-and-use, close-up
// lock panels, tiered stall hint, timer, score, procedural sound, keyboard.
import {
  newGame, clickHotspot, pressKeypad, turnDial, commitDial,
  rotateMirror, mirrorBeam, pressBell, toggleWeight, submitScale,
  rotateRing, orreryAligned,
  selectItem, useHint, shotState, locksOpen, score, grade,
  ITEMS, CHIME_SEQ, WEIGHTS, SCALE_TARGET,
} from './puzzle-state.js';
import { W, H, HOTSPOTS, drawRoom, drawItemIcon, rr, text, INK, CREAM, TEAL, TEAL_D, BRASS, BRASS_L, CORAL } from './room-art.js';
import { drawKeypad, drawDial, drawMirror, drawChime, drawScale, drawOrrery, drawJournal } from './lock-overlays.js';
import { playSound, tickSound, bellTone } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = shot ? shotState(shot) : newGame();
let overlay = ['keypad', 'dial', 'mirror', 'chime', 'scale', 'orrery'].includes(shot) ? shot : null;
let overlayButtons = [];
let hoverId = null;
let chimePlayAt = null; // performance.now() when bell playback started
let startedAt = performance.now();
let frozenElapsed = shot === 'cover' ? 354 : shot === 'mirror' ? 412 : shot === 'chime' ? 528 : shot === 'scale' ? 611 : shot === 'orrery' ? 702 : shot === 'win' ? 764 : null;
let winElapsed = frozenElapsed;
let shakeUntil = 0;
let floaters = []; // {str, x, y, born}
let confetti = []; // {x, y, vx, vy, rot, col, born} — win celebration
function burstConfetti(now) {
  const cols = ['#f2c14e', '#d96a4a', '#2e7d5b', '#38618c', '#8a5aa0', '#f6ead2'];
  for (let i = 0; i < 140; i++) {
    confetti.push({
      x: 640 + (Math.random() - 0.5) * 240, y: 300,
      vx: (Math.random() - 0.5) * 520, vy: -(180 + Math.random() * 340),
      rot: Math.random() * 6.28, col: cols[i % cols.length], born: now,
    });
  }
}
let lastTickSecond = -1;
let lastBellStep = -1;

function elapsed() {
  if (frozenElapsed !== null && shot) return frozenElapsed;
  if (state.won && winElapsed !== null) return winElapsed;
  return (performance.now() - startedAt) / 1000;
}
function fmt(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
function announce() { if (statusEl) statusEl.textContent = state.message; }
announce();

function playChime() { chimePlayAt = performance.now(); }
function act(event) {
  playSound(event);
  if (event === 'error') {
    shakeUntil = performance.now() + 320;
    if (overlay === 'chime') playChime(); // clock replays after a wrong bell
  }
  if (event === 'open-keypad') overlay = 'keypad';
  if (event === 'open-dial') overlay = 'dial';
  if (event === 'open-mirror') overlay = 'mirror';
  if (event === 'open-scale') overlay = 'scale';
  if (event === 'open-orrery') overlay = 'orrery';
  if (event === 'open-chime') { overlay = 'chime'; playChime(); }
  if (event === 'unlock') {
    overlay = null;
    floaters.push({ str: 'UNLOCKED', x: 640, y: 300, born: performance.now() });
  }
  if (event === 'pickup') {
    const id = state.items[state.items.length - 1];
    floaters.push({ str: `+ ${ITEMS[id].name}`, x: 640, y: 330, born: performance.now() });
  }
  if (event === 'win') { overlay = null; winElapsed = elapsed(); burstConfetti(performance.now()); }
  announce();
}

function restart() {
  state = newGame(); overlay = null; floaters = []; confetti = [];
  startedAt = performance.now(); winElapsed = null; frozenElapsed = null;
  announce();
}

// ---------- HUD ----------
function drawHud(now) {
  // top bar
  ctx.fillStyle = TEAL_D; ctx.fillRect(0, 0, W, 60);
  text(ctx, 'CLOCKMAKER’S VAULT', 24, 31, 23, CREAM, 'left');
  text(ctx, '7 locks · light · bells · balance · orrery · 1 way out', 24, 52, 13, BRASS_L, 'left', '400');
  const locks = locksOpen(state);
  locks.forEach((open, i) => {
    const x = 372 + i * 72;
    rr(ctx, x, 12, 64, 36, 18); ctx.fillStyle = open ? '#2e7d5b' : 'rgba(246,234,210,0.14)'; ctx.fill();
    text(ctx, `${open ? '✓' : '🔒'} ${i + 1}`, x + 32, 31, 15, CREAM);
  });
  text(ctx, `⏱ ${fmt(elapsed())}`, 928, 31, 22, CREAM, 'center', '700', 'monospace');
  rr(ctx, 972, 10, 88, 40, 20); ctx.fillStyle = overlay === 'journal' ? TEAL : 'rgba(246,234,210,0.16)'; ctx.fill();
  text(ctx, `📓 ${state.clues.length}`, 1016, 31, 16, CREAM);
  // hint button: glows only when the player has stalled
  const stalled = !state.won && elapsed() - state.lastProgressAt > 45;
  const pulse = stalled ? 0.65 + Math.sin(now / 220) * 0.35 : 1;
  rr(ctx, 1068, 10, 88, 40, 20);
  ctx.fillStyle = stalled ? `rgba(217,106,74,${pulse})` : 'rgba(246,234,210,0.16)'; ctx.fill();
  text(ctx, '💡 HINT', 1112, 31, 16, CREAM);
  rr(ctx, 1164, 10, 100, 40, 20); ctx.fillStyle = 'rgba(246,234,210,0.16)'; ctx.fill();
  text(ctx, '↺ NEW', 1214, 31, 16, CREAM);
  // message strip
  ctx.fillStyle = '#22323a'; ctx.fillRect(0, 60, W, 44);
  ctx.fillStyle = BRASS; ctx.fillRect(0, 60, 6, 44);
  text(ctx, state.message, 24, 83, 20, CREAM, 'left', '400');
  // inventory bar
  ctx.fillStyle = TEAL_D; ctx.fillRect(0, 636, W, 84);
  text(ctx, 'INVENTORY', 24, 664, 15, BRASS_L, 'left');
  text(ctx, state.selected ? `Using: ${ITEMS[state.selected].name} — click where it belongs` : 'Click an item to select it, then click the room',
    24, 692, 14, 'rgba(246,234,210,0.75)', 'left', '400');
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 430 + i * 104, y = 646, w = 92, h = 64;
    const id = state.items[i];
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = id && state.selected === id ? '#f2c14e' : 'rgba(246,234,210,0.12)'; ctx.fill();
    if (id && state.selected === id) { ctx.strokeStyle = CORAL; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 12); ctx.stroke(); }
    if (id) {
      drawItemIcon(ctx, id, x + w / 2, y + 26, 44);
      text(ctx, ITEMS[id].name, x + w / 2, y + 54, 13, state.selected === id ? INK : CREAM);
      text(ctx, String(i + 1), x + 12, y + 12, 12, state.selected === id ? INK : 'rgba(246,234,210,0.6)', 'center', '700', 'monospace');
    }
  }
  text(ctx, `Hints ${state.hintsUsed}`, 1240, 664, 14, 'rgba(246,234,210,0.75)', 'right', '400');
  text(ctx, 'H hint · J journal · Esc close', 1240, 692, 13, 'rgba(246,234,210,0.55)', 'right', '400');
}

function drawWin(now) {
  if (!state.won) return;
  const a = Math.min(1, (now - (winShownAt || now)) / 600);
  ctx.fillStyle = `rgba(20,34,40,${0.42 * a})`; ctx.fillRect(0, 104, W, 532);
  const w = 560, h = 300, x = 640 - w / 2, y = 258;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, 20); ctx.fillStyle = CREAM; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 20); ctx.stroke();
  text(ctx, '☀ YOU ESCAPED ☀', 640, y + 62, 44, TEAL);
  text(ctx, 'Light, bells, balance and the aligned orrery let you go.', 640, y + 112, 18, INK, 'center', '400');
  const secs = winElapsed ?? elapsed();
  text(ctx, `Time ${fmt(secs)} · Hints ${state.hintsUsed} · Moves ${state.moves} · Clues ${state.clues.length}`, 640, y + 150, 18, INK, 'center', '700', 'monospace');
  text(ctx, `SCORE ${score(state, secs).toLocaleString('en-US')}`, 640, y + 186, 26, CORAL, 'center', '700', 'monospace');
  text(ctx, grade(state, secs), 640, y + 216, 18, '#5a6a72', 'center', '400');
  rr(ctx, 640 - 130, y + 228, 260, 52, 26); ctx.fillStyle = CORAL; ctx.fill();
  text(ctx, '↺ PLAY AGAIN', 640, y + 255, 21, '#fff');
}
let winShownAt = shot === 'win' ? 0 : null;

// ---------- render loop ----------
function frame(now) {
  const t = shot ? 2.4 : now / 1000;
  ctx.save();
  if (now < shakeUntil) ctx.translate(Math.sin(now / 18) * 5, 0);
  drawRoom(ctx, state, t, overlay ? null : hoverId);
  ctx.restore();
  overlayButtons = [];
  const shake = now < shakeUntil ? Math.sin(now / 16) * 6 : 0;
  if (overlay === 'keypad') overlayButtons = drawKeypad(ctx, state, shake);
  if (overlay === 'dial') overlayButtons = drawDial(ctx, state, shake);
  if (overlay === 'mirror') overlayButtons = drawMirror(ctx, state, mirrorBeam(state), t);
  if (overlay === 'scale') overlayButtons = drawScale(ctx, state, WEIGHTS, SCALE_TARGET);
  if (overlay === 'orrery') overlayButtons = drawOrrery(ctx, state, orreryAligned(state), t);
  if (overlay === 'journal') overlayButtons = drawJournal(ctx, state);
  if (overlay === 'chime') {
    // playback: five bells, 650ms apart, flash + tone on each beat
    let flash = shot === 'chime' ? CHIME_SEQ[2] : -1, playing = false;
    if (chimePlayAt !== null && !shot) {
      const step = Math.floor((now - chimePlayAt) / 650);
      if (step < CHIME_SEQ.length) {
        playing = true; flash = CHIME_SEQ[step];
        if (step !== lastBellStep) { lastBellStep = step; bellTone(flash); }
      } else { chimePlayAt = null; lastBellStep = -1; }
    }
    overlayButtons = drawChime(ctx, state, flash, playing);
  }
  drawHud(now);
  if (state.won && winShownAt === null) winShownAt = now;
  drawWin(now);
  // confetti physics (deterministic-ish celebration, ~2.6s)
  if (shot === 'win' && confetti.length === 0) burstConfetti(now - 700);
  confetti = confetti.filter((p) => now - p.born < 2600);
  for (const p of confetti) {
    const dt = (now - p.born) / 1000;
    const px = p.x + p.vx * dt, py = p.y + p.vy * dt + 420 * dt * dt;
    ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot + dt * 6);
    ctx.globalAlpha = Math.max(0, 1 - dt / 2.6);
    ctx.fillStyle = p.col; ctx.fillRect(-6, -3, 12, 6);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // floaters
  floaters = floaters.filter((f) => now - f.born < 1500);
  for (const f of floaters) {
    const k = (now - f.born) / 1500;
    ctx.globalAlpha = 1 - k;
    text(ctx, f.str, f.x, f.y - k * 56, 34, '#fff3c4');
    ctx.globalAlpha = 1;
  }
  // soft clock tick while locked in
  const sec = Math.floor(elapsed());
  if (!shot && !state.won && sec !== lastTickSecond) { lastTickSecond = sec; if (sec > 0) tickSound(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- input ----------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  const spot = [...HOTSPOTS].reverse().find((s) => inRect(p, s));
  hoverId = overlay ? null : spot?.id ?? null;
  canvas.style.cursor = (hoverId || overlayButtons.some((b) => inRect(p, b)) || p.y > 636 || p.y < 60) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  // win panel button
  if (state.won && inRect(p, { x: 510, y: 486, w: 260, h: 52 })) { winShownAt = null; restart(); playSound('click'); return; }
  // HUD buttons
  if (inRect(p, { x: 972, y: 10, w: 88, h: 40 })) { overlay = overlay === 'journal' ? null : 'journal'; playSound('click'); return; }
  if (inRect(p, { x: 1068, y: 10, w: 88, h: 40 })) { act(useHint(state)); return; }
  if (inRect(p, { x: 1164, y: 10, w: 100, h: 40 })) { winShownAt = null; restart(); playSound('click'); return; }
  // inventory slots
  if (p.y > 636) {
    for (let i = 0; i < state.items.length; i++) {
      if (inRect(p, { x: 430 + i * 104, y: 646, w: 92, h: 64 })) { act(selectItem(state, state.items[i])); return; }
    }
    return;
  }
  // overlay buttons
  if (overlay) {
    // later buttons win overlaps (orrery inner rings over outer rings)
    const b = [...overlayButtons].reverse().find((btn) => inRect(p, btn));
    if (!b) return;
    if (b.id === 'close') { overlay = null; playSound('click'); return; }
    if (b.id.startsWith('key:')) { act(pressKeypad(state, b.id.slice(4), elapsed())); return; }
    if (b.id === 'dial:commit') { act(commitDial(state, elapsed())); return; }
    if (b.id.startsWith('dial:')) { act(turnDial(state, Number(b.id.slice(5)))); return; }
    if (b.id.startsWith('mirror:')) { act(rotateMirror(state, Number(b.id.slice(7)), elapsed())); return; }
    if (b.id === 'chime:replay') { playChime(); return; }
    if (b.id.startsWith('bell:')) {
      if (chimePlayAt !== null) return; // still listening
      act(pressBell(state, Number(b.id.slice(5)), elapsed())); return;
    }
    if (b.id.startsWith('weight:')) { act(toggleWeight(state, Number(b.id.slice(7)))); return; }
    if (b.id === 'scale:submit') { act(submitScale(state, elapsed())); return; }
    if (b.id.startsWith('ringback:')) { act(rotateRing(state, Number(b.id.slice(9)), -1, elapsed())); return; }
    if (b.id.startsWith('ring:')) { act(rotateRing(state, Number(b.id.slice(5)), 1, elapsed())); return; }
    return;
  }
  // room hotspots (later entries win overlaps: plant/desk over desk body)
  const spot = [...HOTSPOTS].reverse().find((s) => inRect(p, s));
  if (spot) act(clickHotspot(state, spot.id, elapsed()));
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { overlay = null; return; }
  if (e.key === 'h' || e.key === 'H') { act(useHint(state)); return; }
  if (e.key === 'j' || e.key === 'J') { overlay = overlay === 'journal' ? null : 'journal'; return; }
  if (overlay === 'keypad') {
    if (/^[0-9]$/.test(e.key)) act(pressKeypad(state, e.key, elapsed()));
    else if (e.key === 'Enter') act(pressKeypad(state, 'enter', elapsed()));
    else if (e.key === 'Backspace') act(pressKeypad(state, 'clear', elapsed()));
    return;
  }
  if (overlay === 'dial') {
    if (e.key === 'ArrowLeft') act(turnDial(state, -1));
    else if (e.key === 'ArrowRight') act(turnDial(state, 1));
    else if (e.key === 'Enter') act(commitDial(state, elapsed()));
    return;
  }
  if (overlay === 'mirror') {
    const n = Number(e.key);
    if (n >= 1 && n <= 3) act(rotateMirror(state, n - 1, elapsed()));
    return;
  }
  if (overlay === 'chime') {
    const n = Number(e.key);
    if (n >= 1 && n <= 4 && chimePlayAt === null) act(pressBell(state, n - 1, elapsed()));
    else if (e.key === 'r' || e.key === 'R') playChime();
    return;
  }
  if (overlay === 'orrery') {
    const m = /^Digit([1-3])$/.exec(e.code || '');
    if (m) act(rotateRing(state, Number(m[1]) - 1, e.shiftKey ? -1 : 1, elapsed()));
    return;
  }
  if (overlay === 'scale') {
    if (e.key === 'Enter') act(submitScale(state, elapsed()));
    else if (WEIGHTS.includes(Number(e.key))) act(toggleWeight(state, Number(e.key)));
    return;
  }
  const n = Number(e.key);
  if (n >= 1 && n <= state.items.length) act(selectItem(state, state.items[n - 1]));
});
