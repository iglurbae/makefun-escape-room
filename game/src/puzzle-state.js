// Pure puzzle logic for The Clockmaker's Vault v3: seven chained locks in
// one transforming room.
// Lock 1: desk drawer (brass key hidden in the plant pot).
// Lock 2: keypad cabinet (code is the stopped clock's time, 7:42 -> 0742).
// Lock 3: dial safe (SUN 12, MOON 4, STAR 27; crank fitted first) -> PRISM.
// Lock 4: harbour light through the prism: rotate 3 mirrors so the beam
//         bounces window -> mirror -> mirror -> mirror -> clock face.
//         The lit clock face drops its MOON GEAR.
// Lock 5: screwdriver opens the clock panel, moon gear restarts the clock,
//         then repeat the 5-bell chime it plays -> pouch of brass WEIGHTS.
// Lock 6: the desk balance: weights summing to exactly 11 open its
//         counterweight drawer -> STAR KEY (winds the orrery).
// Lock 7: the orrery under the Sun/Moon/Star prints: wind it with the star
//         key, then rotate its three rings (8 stops each) until Sun, Moon
//         and Star stand in one line -> the glass case opens: IRON KEY.

export const KEYPAD_CODE = '0742';
export const DIAL_COMBO = [12, 4, 27];
export const CLOCK_TIME = '7:42';
export const MIRROR_SOLUTION = [2, 0, 3];      // each mirror 0..3 (45-degree steps)
export const CHIME_SEQ = [2, 0, 3, 1, 2];      // bells 0..3, low to high
export const BELL_NAMES = ['Harbour bell', 'Chapel bell', 'Clock bell', 'Gull bell'];
export const WEIGHTS = [1, 2, 3, 5, 8];
export const SCALE_TARGET = 11;
export const ORRERY_RINGS = ['Sun ring', 'Moon ring', 'Star ring'];
export const ORRERY_SOLUTION = [0, 0, 0];      // all three at the top stop: one line
export const ORRERY_START = [4, 2, 6];

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm, smells of soil.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, well used. Panels fear it.' },
  note: { name: 'Drawer note', blurb: '"Sun first, then Moon, then Star."' },
  pocketWatch: { name: 'Pocket watch', blurb: 'Stopped at 7:42, like everything here.' },
  crank: { name: 'Crank handle', blurb: 'Fits something round and stubborn.' },
  prism: { name: 'Sun prism', blurb: 'It splits harbour light into a ribbon.' },
  moonGear: { name: 'Moon gear', blurb: 'Silver teeth, one moon engraved.' },
  weights: { name: 'Brass weights', blurb: '1, 2, 3, 5 and 8. For a balance.' },
  starKey: { name: 'Star key', blurb: 'A winding key, its bow a tiny star.' },
  ironKey: { name: 'Iron key', blurb: 'Heavy. This is the way out.' },
};

export function newGame() {
  return {
    items: [], selected: null,
    plantSearched: false, drawerOpen: false, cabinetOpen: false,
    crankFitted: false, safeOpen: false, doorOpen: false,
    clockRead: false, printsRead: false,
    keypadEntry: '', dialValue: 0, dialProgress: [],
    prismFitted: false, mirrorAngles: [0, 1, 2], mirrorSolved: false,
    panelOpen: false, gearFitted: false, chimeProgress: [], chimeSolved: false,
    scaleSelected: [], scaleSolved: false,
    orreryWound: false, orreryRings: [...ORRERY_START], orrerySolved: false,
    clues: [], hintsUsed: 0, moves: 0, won: false,
    message: 'The clockmaker locked you in with his clocks. Seven locks. Find a way out.',
    lastProgressAt: 0,
  };
}

function say(state, message) { state.message = message; return state; }
function progress(state, now) { state.lastProgressAt = now; state.moves += 1; }
function give(state, id) { if (!state.items.includes(id)) state.items.push(id); }
function take(state, id) {
  state.items = state.items.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}
export function has(state, id) { return state.items.includes(id); }
// Journal: every clue the room teaches is written down (J / JOURNAL button).
export function clue(state, line) {
  if (!state.clues.includes(line)) state.clues.push(line);
}
export function locksOpen(state) {
  return [state.drawerOpen, state.cabinetOpen, state.safeOpen,
    state.mirrorSolved, state.chimeSolved, state.scaleSolved, state.orrerySolved];
}
export function score(state, elapsedSec) {
  const base = 7000 - Math.floor(elapsedSec) * 2 - state.hintsUsed * 250 - state.moves * 5
    + state.clues.length * 25;
  return Math.max(100, base);
}
export function grade(state, elapsedSec) {
  const s = score(state, elapsedSec);
  if (state.hintsUsed === 0 && elapsedSec < 480) return 'S — Master of the Vault';
  if (s >= 5200) return 'A — Sharp as a clock hand';
  if (s >= 3700) return 'B — The gulls approve';
  return 'C — Out is out';
}

export function clickHotspot(state, spot, now = 0) {
  if (state.won && spot !== 'door') { say(state, 'Daylight. You are out.'); return 'info'; }
  switch (spot) {
    case 'plant': {
      if (!state.plantSearched) {
        state.plantSearched = true; give(state, 'brassKey'); progress(state, now);
        say(state, 'Buried in the plant pot: a small BRASS KEY. Someone hid it in plain sight.');
        return 'pickup';
      }
      say(state, 'Just soil and one very patient fern now.');
      return 'info';
    }
    case 'clock': {
      state.clockRead = true;
      clue(state, `The grandfather clock stopped at ${CLOCK_TIME}.`);
      if (state.chimeSolved) { say(state, 'The clock ticks again, smug as a cat. 7:43, and counting.'); return 'info'; }
      if (state.gearFitted) {
        say(state, 'The restarted clock plays five bells. Listen, then ring them back in order.');
        return 'open-chime';
      }
      if (state.selected === 'moonGear') {
        if (!state.panelOpen) {
          say(state, 'The moon gear belongs inside the clock, but its panel is screwed shut.');
          return 'error';
        }
        state.gearFitted = true; take(state, 'moonGear'); progress(state, now);
        say(state, 'The moon gear seats with a silver click. The pendulum shudders — then the clock CHIMES five bells.');
        return 'open-chime';
      }
      if (state.selected === 'screwdriver' && state.mirrorSolved && !state.panelOpen) {
        state.panelOpen = true; progress(state, now);
        say(state, 'Four screws, one panel. Inside the clock: an empty gear socket shaped like a crescent moon.');
        return 'unlock';
      }
      say(state, state.mirrorSolved
        ? `The grandfather clock stopped at ${CLOCK_TIME}. Its back panel has four flat screws.`
        : `The grandfather clock stopped at ${CLOCK_TIME}. Its pendulum hangs perfectly still.`);
      return 'info';
    }
    case 'prints': {
      state.printsRead = true;
      clue(state, 'Prints: SUN 12 · MOON 4 · STAR 27 — "light, then bells, then balance, then the line."');
      if (state.orrerySolved) { say(state, 'Sun, Moon and Star stand in one line above the open glass case.'); return 'info'; }
      if (state.orreryWound) {
        say(state, 'The orrery turns under the prints. Rotate its three rings until Sun, Moon and Star stand in one line.');
        return 'open-orrery';
      }
      if (state.selected === 'starKey') {
        state.orreryWound = true; take(state, 'starKey'); progress(state, now);
        clue(state, 'Orrery: wind with the star key; align Sun, Moon, Star in one line.');
        say(state, 'The star key winds the ORRERY under the prints — three brass rings, Sun, Moon and Star, waiting to stand in one line.');
        return 'open-orrery';
      }
      say(state, has(state, 'starKey')
        ? 'Under the prints sits a glass-cased ORRERY. Select the star key, then click it to wind.'
        : 'Three framed prints: SUN 12 · MOON 4 · STAR 27. Tiny script: "light, then bells, then balance, then the line." Below them, a glass-cased orrery sleeps.');
      return 'info';
    }
    case 'drawer': {
      if (state.drawerOpen) { say(state, 'The drawer is open and empty now.'); return 'info'; }
      if (state.selected === 'brassKey') {
        state.drawerOpen = true; take(state, 'brassKey');
        give(state, 'screwdriver'); give(state, 'note'); progress(state, now);
        clue(state, 'Drawer note: "Sun first, then Moon, then Star."');
        say(state, 'LOCK 1 OPEN. Inside: a SCREWDRIVER and a note — "Sun first, then Moon, then Star."');
        return 'unlock';
      }
      say(state, has(state, 'brassKey')
        ? 'A locked desk drawer. Select the brass key, then click the drawer.'
        : 'A locked desk drawer. The keyhole is small and brass-rimmed.');
      return has(state, 'brassKey') ? 'info' : 'error';
    }
    case 'cabinet': {
      if (state.cabinetOpen) { say(state, 'The cabinet stands open. Gears, oil, silence.'); return 'info'; }
      say(state, state.clockRead
        ? 'A steel cabinet with a 4-digit KEYPAD. The stopped clock keeps its code.'
        : 'A steel cabinet with a 4-digit KEYPAD. Four digits, from somewhere in this room.');
      return 'open-keypad';
    }
    case 'safe': {
      if (state.safeOpen) { say(state, 'The safe is open. Velvet, and the shape of what it kept.'); return 'info'; }
      if (!state.crankFitted) {
        if (state.selected === 'crank') {
          state.crankFitted = true; take(state, 'crank'); progress(state, now);
          say(state, 'The crank clicks into the safe door. Now the DIAL can turn. Three numbers.');
          return 'unlock';
        }
        say(state, has(state, 'crank')
          ? 'The dial will not turn — its handle is missing. Select the crank, then click the safe.'
          : 'A heavy dial safe. Its turning handle is missing; the dial is frozen.');
        return has(state, 'crank') ? 'info' : 'error';
      }
      say(state, 'Turn the dial: three numbers, in the order the room remembers.');
      return 'open-dial';
    }
    case 'window': {
      if (state.mirrorSolved) { say(state, 'The beam rests on the clock face, warm and steady.'); return 'info'; }
      if (state.selected === 'prism' || state.prismFitted) {
        if (!state.prismFitted) {
          state.prismFitted = true; take(state, 'prism'); progress(state, now);
          say(state, 'The prism mounts on the sill and throws a ribbon of light at three tilted MIRRORS. Bounce it onto the clock face.');
        } else {
          say(state, 'Three mirrors, one beam. Click a mirror to tilt it; land the light on the clock face.');
        }
        return 'open-mirror';
      }
      say(state, has(state, 'prism')
        ? 'Morning light pours in. Select the sun prism, then click the window.'
        : 'Pale morning over the harbour. The gulls are up. You should be too.');
      return 'info';
    }
    case 'door': {
      if (state.doorOpen) { say(state, 'Morning, and the whole street waking up.'); return 'info'; }
      if (state.selected === 'ironKey') {
        state.doorOpen = true; state.won = true; take(state, 'ironKey'); progress(state, now);
        say(state, 'Seven locks, one key, and the iron key turns like it was oiled yesterday. You are out.');
        return 'win';
      }
      say(state, has(state, 'ironKey')
        ? 'The door. Select the iron key, then click it.'
        : 'The door is locked with a heavy iron lock. No key in sight — yet.');
      return has(state, 'ironKey') ? 'info' : 'error';
    }
    case 'desk': {
      if (state.scaleSolved) { say(state, 'The balance sits level, its drawer open and empty.'); return 'info'; }
      if (has(state, 'weights')) {
        say(state, `A brass BALANCE on the desk, one pan holding a stone marked ${SCALE_TARGET}. Match it exactly.`);
        return 'open-scale';
      }
      if (!has(state, 'pocketWatch')) {
        give(state, 'pocketWatch'); progress(state, now);
        say(state, 'On the desk: a POCKET WATCH stopped at 7:42, cold tea, and a brass balance with a stone marked 11.');
        return 'pickup';
      }
      say(state, 'Tea, gone cold. A brass balance waits, one pan holding a stone marked 11.');
      return 'info';
    }
    default:
      return 'info';
  }
}

export function pressKeypad(state, digit, now = 0) {
  if (digit === 'clear') { state.keypadEntry = ''; return 'info'; }
  if (digit === 'enter') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.cabinetOpen = true; give(state, 'crank'); progress(state, now);
      state.keypadEntry = '';
      say(state, 'LOCK 2 OPEN — 0742, the hour the clock stopped. Inside: a CRANK HANDLE.');
      return 'unlock';
    }
    state.keypadEntry = '';
    say(state, 'The keypad buzzes, unimpressed. Four digits — what in this room counts time?');
    return 'error';
  }
  if (/^[0-9]$/.test(digit) && state.keypadEntry.length < 4) {
    state.keypadEntry += digit;
    if (state.keypadEntry.length === 4) return pressKeypad(state, 'enter', now);
    return 'click';
  }
  return 'info';
}

export function turnDial(state, delta) {
  state.dialValue = ((state.dialValue + delta) % 40 + 40) % 40;
  return 'click';
}

export function commitDial(state, now = 0) {
  const want = DIAL_COMBO[state.dialProgress.length];
  if (state.dialValue === want) {
    state.dialProgress.push(state.dialValue);
    if (state.dialProgress.length === DIAL_COMBO.length) {
      state.safeOpen = true; give(state, 'prism'); progress(state, now);
      say(state, 'LOCK 3 OPEN — Sun, Moon, Star. On velvet inside: a SUN PRISM, not a key. The room is not done with you.');
      return 'unlock';
    }
    say(state, `A deep clunk. ${state.dialProgress.length} of 3 numbers set. Keep going.`);
    return 'click';
  }
  state.dialProgress = [];
  say(state, 'The mechanism resets with a sigh. Wrong number — the prints remember the order.');
  return 'error';
}

// Lock 4: rotate one mirror by a 45-degree step; solved when all three
// angles bounce the beam onto the clock face.
export function mirrorBeam(state) {
  // how many mirrors are correctly angled, for beam-length feedback
  let n = 0;
  while (n < 3 && state.mirrorAngles[n] === MIRROR_SOLUTION[n]) n += 1;
  return n;
}
export function rotateMirror(state, i, now = 0) {
  if (state.mirrorSolved) return 'info';
  state.mirrorAngles[i] = (state.mirrorAngles[i] + 1) % 4;
  if (state.mirrorAngles.every((a, j) => a === MIRROR_SOLUTION[j])) {
    state.mirrorSolved = true; give(state, 'moonGear'); progress(state, now);
    say(state, 'LOCK 4 OPEN — the beam lands on the clock face, and a MOON GEAR drops into your hand.');
    return 'unlock';
  }
  const n = mirrorBeam(state);
  say(state, n === 0
    ? 'The beam splashes against the wall. Tilt the first mirror.'
    : `The beam bounces through ${n} mirror${n > 1 ? 's' : ''}… and misses. Keep tilting.`);
  return 'click';
}

// Lock 5: ring the bells back in the clock's order.
export function pressBell(state, bell, now = 0) {
  if (state.chimeSolved) return 'info';
  if (bell === CHIME_SEQ[state.chimeProgress.length]) {
    state.chimeProgress.push(bell);
    if (state.chimeProgress.length === CHIME_SEQ.length) {
      state.chimeSolved = true; give(state, 'weights'); progress(state, now);
      say(state, 'LOCK 5 OPEN — five bells, perfectly echoed. A drawer under the clock pops: BRASS WEIGHTS, 1 to 8.');
      return 'unlock';
    }
    say(state, `${BELL_NAMES[bell]} rings true. ${state.chimeProgress.length} of 5.`);
    return `bell:${bell}`;
  }
  state.chimeProgress = [];
  say(state, `${BELL_NAMES[bell]} clangs wrong and the clock sulks. Watch it play the five bells again.`);
  return 'error';
}

// Lock 6: choose weights summing to the stone's 11.
export function toggleWeight(state, w) {
  if (state.scaleSolved) return 'info';
  state.scaleSelected = state.scaleSelected.includes(w)
    ? state.scaleSelected.filter((x) => x !== w)
    : [...state.scaleSelected, w];
  const sum = state.scaleSelected.reduce((a, b) => a + b, 0);
  say(state, sum === 0 ? 'The pan is empty. The stone says 11.'
    : `Pan holds ${sum}. The stone says ${SCALE_TARGET}.${sum === SCALE_TARGET ? ' Level — pull the lever!' : ''}`);
  return 'click';
}
export function submitScale(state, now = 0) {
  const sum = state.scaleSelected.reduce((a, b) => a + b, 0);
  if (sum === SCALE_TARGET) {
    state.scaleSolved = true; give(state, 'starKey'); progress(state, now);
    clue(state, 'Balance drawer: a star key — it winds something under the prints.');
    say(state, 'LOCK 6 OPEN — perfectly balanced. The counterweight drawer slides out: a STAR KEY, not the iron one. One lock left.');
    return 'unlock';
  }
  say(state, sum < SCALE_TARGET
    ? `Too light: ${sum} against ${SCALE_TARGET}. The drawer stays shut.`
    : `Too heavy: ${sum} against ${SCALE_TARGET}. The beam slams down.`);
  return 'error';
}

// Lock 7: rotate one orrery ring by one 45-degree stop; solved when all
// three rings stand at their alignment stops in one line.
export function orreryAligned(state) {
  return state.orreryRings.filter((r, i) => r === ORRERY_SOLUTION[i]).length;
}
export function rotateRing(state, i, dir = 1, now = 0) {
  if (state.orrerySolved) return 'info';
  if (!state.orreryWound) { say(state, 'The orrery is asleep. It needs winding first.'); return 'error'; }
  state.orreryRings[i] = ((state.orreryRings[i] + dir) % 8 + 8) % 8;
  if (state.orreryRings.every((r, j) => r === ORRERY_SOLUTION[j])) {
    state.orrerySolved = true; give(state, 'ironKey'); progress(state, now);
    say(state, 'LOCK 7 OPEN — Sun, Moon and Star in one line. The glass case sighs open: the IRON KEY.');
    return 'unlock';
  }
  const n = orreryAligned(state);
  say(state, n === 0
    ? `The ${ORRERY_RINGS[i].toLowerCase()} clicks to stop ${state.orreryRings[i]}. Nothing lines up yet.`
    : `${n} of 3 rings in line. The case hums, almost awake.`);
  return 'click';
}

export function selectItem(state, id) {
  state.selected = state.selected === id ? null : id;
  if (state.selected) say(state, `${ITEMS[id].name} selected. ${ITEMS[id].blurb} Now click where it belongs.`);
  return 'click';
}

export function nextHint(state) {
  if (state.won) return 'You are already out.';
  if (!state.plantSearched) return 'Search the room. Something small is hidden in plain sight — check the plant.';
  if (!state.drawerOpen) return 'Select the brass key in your inventory, then click the desk drawer.';
  if (!state.clockRead) return 'Read the grandfather clock. It stopped at a very specific time.';
  if (!state.cabinetOpen) return `The keypad wants the stopped time as four digits: ${CLOCK_TIME} becomes 0742.`;
  if (!state.crankFitted) return 'Select the crank handle, then click the dial safe to fit it.';
  if (!state.safeOpen) return 'Dial the prints in the note\'s order: SUN 12, MOON 4, STAR 27. Commit each number.';
  if (!state.prismFitted) return 'Select the sun prism, then click the window to mount it in the light.';
  if (!state.mirrorSolved) return 'Click each mirror to tilt it. The beam must bounce through all three onto the clock face — watch how far it gets.';
  if (!state.panelOpen) return 'Select the screwdriver, then click the clock to open its back panel.';
  if (!state.gearFitted) return 'Select the moon gear, then click the clock to fit it in the crescent socket.';
  if (!state.chimeSolved) return 'Watch the clock flash its five bells, then ring the same five in order.';
  if (!state.scaleSolved) return 'Click the desk balance. Choose brass weights that sum to exactly 11, then pull the lever.';
  if (!state.orreryWound) return 'Select the star key, then click the orrery under the Sun/Moon/Star prints to wind it.';
  if (!state.orrerySolved) return 'Rotate each orrery ring (click a ring, or keys 1-3) until Sun, Moon and Star stand in one line — the panel shows how many rings are in line.';
  if (!state.doorOpen) return 'Select the iron key, then click the door.';
  return 'Walk out.';
}

export function useHint(state) {
  state.hintsUsed += 1;
  say(state, `Hint: ${nextHint(state)}`);
  return 'info';
}

// Deterministic mid-game states for screenshots (real game, preset state).
export function shotState(name) {
  const s = newGame();
  s.lastProgressAt = 10000;
  const base = () => {
    s.plantSearched = true; s.drawerOpen = true; s.clockRead = true; s.printsRead = true;
    s.cabinetOpen = true; s.crankFitted = true; s.safeOpen = true;
    s.dialProgress = [...DIAL_COMBO];
  };
  if (name === 'cover') {
    base(); s.prismFitted = true; s.mirrorAngles = [2, 0, 1];
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.message = 'The prism throws harbour light at three mirrors. One more tilt…';
    s.moves = 16;
  } else if (name === 'mirror') {
    base(); s.prismFitted = true; s.mirrorAngles = [2, 1, 2];
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.message = 'Bounce the beam through all three mirrors onto the clock face.';
    s.moves = 15;
  } else if (name === 'chime') {
    base(); s.prismFitted = true; s.mirrorAngles = [...MIRROR_SOLUTION]; s.mirrorSolved = true;
    s.panelOpen = true; s.gearFitted = true; s.chimeProgress = [2, 0];
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.message = 'The clock chimes five bells. Ring them back in order.';
    s.moves = 21;
  } else if (name === 'scale') {
    base(); s.prismFitted = true; s.mirrorAngles = [...MIRROR_SOLUTION]; s.mirrorSolved = true;
    s.panelOpen = true; s.gearFitted = true; s.chimeProgress = [...CHIME_SEQ]; s.chimeSolved = true;
    s.items = ['screwdriver', 'note', 'pocketWatch', 'weights'];
    s.scaleSelected = [8, 2];
    s.message = 'Pan holds 10. The stone says 11. One more weight…';
    s.moves = 26;
  } else if (name === 'orrery') {
    base(); s.prismFitted = true; s.mirrorAngles = [...MIRROR_SOLUTION]; s.mirrorSolved = true;
    s.panelOpen = true; s.gearFitted = true; s.chimeProgress = [...CHIME_SEQ]; s.chimeSolved = true;
    s.scaleSelected = [8, 3]; s.scaleSolved = true;
    s.orreryWound = true; s.orreryRings = [0, 3, 0];
    s.items = ['screwdriver', 'note', 'pocketWatch', 'weights'];
    s.clues = ['Prints: SUN 12 · MOON 4 · STAR 27', 'Orrery: align Sun, Moon, Star in one line.'];
    s.message = 'Two rings in line. One more turn of the Moon ring…';
    s.moves = 31;
  } else if (name === 'win') {
    base(); s.prismFitted = true; s.mirrorAngles = [...MIRROR_SOLUTION]; s.mirrorSolved = true;
    s.panelOpen = true; s.gearFitted = true; s.chimeProgress = [...CHIME_SEQ]; s.chimeSolved = true;
    s.scaleSelected = [8, 3]; s.scaleSolved = true;
    s.orreryWound = true; s.orreryRings = [...ORRERY_SOLUTION]; s.orrerySolved = true;
    s.doorOpen = true; s.won = true;
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.clues = ['Prints: SUN 12 · MOON 4 · STAR 27', 'Orrery: Sun, Moon, Star in one line.'];
    s.message = 'Seven locks, one key, and the iron key turns like it was oiled yesterday.';
    s.moves = 34;
  }
  return s;
}
