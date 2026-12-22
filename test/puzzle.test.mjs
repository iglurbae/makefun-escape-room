// Logic tests: full seven-lock solve path, wrong paths, hint chain, shots.
import assert from 'node:assert';
import {
  newGame, clickHotspot, pressKeypad, turnDial, commitDial,
  rotateMirror, mirrorBeam, pressBell, toggleWeight, submitScale,
  rotateRing, orreryAligned,
  selectItem, nextHint, shotState, locksOpen, score, grade, has,
  MIRROR_SOLUTION, CHIME_SEQ, ORRERY_SOLUTION,
} from '../game/src/puzzle-state.js';

let s = newGame();
assert.match(nextHint(s), /plant/);
assert.deepEqual(locksOpen(s), [false, false, false, false, false, false, false]);
// Lock 1
assert.equal(clickHotspot(s, 'drawer'), 'error');
assert.equal(clickHotspot(s, 'plant'), 'pickup');
selectItem(s, 'brassKey');
assert.equal(clickHotspot(s, 'drawer'), 'unlock');
assert.ok(has(s, 'screwdriver') && has(s, 'note'));
assert.equal(clickHotspot(s, 'desk'), 'pickup');
// Lock 2
clickHotspot(s, 'clock');
for (const d of '1234') pressKeypad(s, d);
assert.equal(s.cabinetOpen, false);
let ev;
for (const d of '0742') ev = pressKeypad(s, d);
assert.equal(ev, 'unlock');
// Lock 3
selectItem(s, 'crank');
assert.equal(clickHotspot(s, 'safe'), 'unlock');
assert.equal(clickHotspot(s, 'safe'), 'open-dial');
turnDial(s, 5); assert.equal(commitDial(s), 'error');
s.dialValue = 0; turnDial(s, 12); commitDial(s);
turnDial(s, -8); commitDial(s);
turnDial(s, 23); assert.equal(commitDial(s), 'unlock');
assert.ok(has(s, 'prism') && !has(s, 'ironKey'));
// Lock 4: prism on window, rotate mirrors to solution
assert.match(nextHint(s), /prism/);
selectItem(s, 'prism');
assert.equal(clickHotspot(s, 'window'), 'open-mirror');
assert.equal(mirrorBeam(s), 0);
for (let i = 0; i < 3; i++) {
  while (s.mirrorAngles[i] !== MIRROR_SOLUTION[i]) ev = rotateMirror(s, i);
}
assert.equal(ev, 'unlock');
assert.ok(s.mirrorSolved && has(s, 'moonGear'));
// Lock 5: gear refused until panel unscrewed, then chime sequence
selectItem(s, 'moonGear');
assert.equal(clickHotspot(s, 'clock'), 'error');
selectItem(s, 'moonGear'); // deselect
selectItem(s, 'screwdriver');
assert.equal(clickHotspot(s, 'clock'), 'unlock');
assert.ok(s.panelOpen);
selectItem(s, 'moonGear');
assert.equal(clickHotspot(s, 'clock'), 'open-chime');
assert.equal(pressBell(s, (CHIME_SEQ[0] + 1) % 4), 'error');
assert.deepEqual(s.chimeProgress, []);
for (const b of CHIME_SEQ) ev = pressBell(s, b);
assert.equal(ev, 'unlock');
assert.ok(s.chimeSolved && has(s, 'weights'));
// Lock 6: balance to exactly 11
assert.equal(clickHotspot(s, 'desk'), 'open-scale');
toggleWeight(s, 8); toggleWeight(s, 2);
assert.equal(submitScale(s), 'error'); // 10, too light
toggleWeight(s, 2); toggleWeight(s, 3);
assert.equal(submitScale(s), 'unlock'); // 8+3=11
assert.ok(has(s, 'starKey') && !has(s, 'ironKey'));
// Lock 7: wind the orrery with the star key, align the three rings
assert.match(nextHint(s), /star key/);
assert.equal(rotateRing(s, 0), 'error'); // not wound yet
selectItem(s, 'starKey');
assert.equal(clickHotspot(s, 'prints'), 'open-orrery');
assert.ok(s.orreryWound && !has(s, 'starKey'));
assert.ok(s.clues.length >= 3); // journal collected clock/note/prints clues
for (let i = 0; i < 3; i++) {
  while (s.orreryRings[i] !== ORRERY_SOLUTION[i]) ev = rotateRing(s, i, 1);
}
assert.equal(ev, 'unlock');
assert.equal(orreryAligned(s), 3);
assert.ok(s.orrerySolved && has(s, 'ironKey'));
assert.deepEqual(locksOpen(s), [true, true, true, true, true, true, true]);
// Door + score/grade
selectItem(s, 'ironKey');
assert.equal(clickHotspot(s, 'door'), 'win');
assert.equal(s.won, true);
assert.ok(score(s, 600) > 100);
assert.match(grade(s, 300), /^[SABC] —/);
// shot presets consistent
for (const name of ['cover', 'mirror', 'chime', 'scale', 'orrery', 'win']) {
  const st = shotState(name);
  assert.ok(st.items.length >= 2, name);
}
assert.equal(shotState('win').won, true);
assert.equal(shotState('scale').scaleSelected.reduce((a, b) => a + b, 0), 10);
assert.equal(orreryAligned(shotState('orrery')), 2);
assert.equal(shotState('win').orrerySolved, true);
console.log('all puzzle tests passed');
