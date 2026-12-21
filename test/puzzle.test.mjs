// Logic tests: full solve path, wrong-code paths, hint chain.
import assert from 'node:assert';
import {
  newGame, clickHotspot, pressKeypad, turnDial, commitDial,
  selectItem, nextHint, shotState, has,
} from '../game/src/puzzle-state.js';

let s = newGame();
assert.match(nextHint(s), /plant/);
// Lock 1: drawer refuses without key, plant hides brass key
assert.equal(clickHotspot(s, 'drawer'), 'error');
assert.equal(clickHotspot(s, 'plant'), 'pickup');
assert.ok(has(s, 'brassKey'));
assert.equal(clickHotspot(s, 'drawer'), 'info'); // key not selected yet
selectItem(s, 'brassKey');
assert.equal(clickHotspot(s, 'drawer'), 'unlock');
assert.ok(has(s, 'screwdriver') && has(s, 'note') && !has(s, 'brassKey'));
// desk pocket watch
assert.equal(clickHotspot(s, 'desk'), 'pickup');
assert.ok(has(s, 'pocketWatch'));
// Lock 2: wrong code rejected, clock clue, 0742 opens
clickHotspot(s, 'clock');
for (const d of '1234') pressKeypad(s, d);
assert.equal(s.cabinetOpen, false);
let ev;
for (const d of '0742') ev = pressKeypad(s, d);
assert.equal(ev, 'unlock');
assert.ok(has(s, 'crank'));
// Lock 3: dial frozen until crank fitted
assert.equal(clickHotspot(s, 'safe'), 'info');
selectItem(s, 'crank');
assert.equal(clickHotspot(s, 'safe'), 'unlock');
assert.equal(clickHotspot(s, 'safe'), 'open-dial');
// wrong first number resets
turnDial(s, 5);
assert.equal(commitDial(s), 'error');
assert.deepEqual(s.dialProgress, []);
// correct combo 12, 4, 27 (dial wraps mod 40)
s.dialValue = 0; turnDial(s, 12); assert.equal(commitDial(s), 'click');
turnDial(s, -8); assert.equal(s.dialValue, 4); assert.equal(commitDial(s), 'click');
turnDial(s, 23); assert.equal(s.dialValue, 27); assert.equal(commitDial(s), 'unlock');
assert.ok(has(s, 'ironKey'));
// door
assert.equal(clickHotspot(s, 'door'), 'info');
selectItem(s, 'ironKey');
assert.equal(clickHotspot(s, 'door'), 'win');
assert.equal(s.won, true);
// shot presets are consistent
for (const name of ['cover', 'keypad', 'dial', 'win']) {
  const st = shotState(name);
  assert.ok(st.items.length >= 2, name);
}
assert.equal(shotState('cover').items.length, 3);
assert.equal(shotState('win').won, true);
console.log('all puzzle tests passed');
