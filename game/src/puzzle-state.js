// Pure puzzle logic for The Clockmaker's Vault: three chained locks.
// Lock 1: desk drawer (brass key hidden in the plant pot).
// Lock 2: keypad cabinet (code is the stopped clock's time, 7:42 -> 0742).
// Lock 3: dial safe (SUN 12, MOON 4, STAR 27, order from the drawer note;
//         the crank from the cabinet must be fitted before the dial turns).
// Final:  iron key from the safe opens the door.

export const KEYPAD_CODE = '0742';
export const DIAL_COMBO = [12, 4, 27];
export const CLOCK_TIME = '7:42';

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm, smells of soil.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, well used.' },
  note: { name: 'Drawer note', blurb: '"Sun first, then Moon, then Star."' },
  pocketWatch: { name: 'Pocket watch', blurb: 'Stopped at 7:42, like everything here.' },
  crank: { name: 'Crank handle', blurb: 'Fits something round and stubborn.' },
  ironKey: { name: 'Iron key', blurb: 'Heavy. This is the way out.' },
};

export function newGame() {
  return {
    items: [],            // inventory ids, in pickup order
    selected: null,       // selected inventory id
    plantSearched: false,
    drawerOpen: false,
    cabinetOpen: false,
    crankFitted: false,
    safeOpen: false,
    doorOpen: false,
    clockRead: false,
    printsRead: false,
    keypadEntry: '',
    dialValue: 0,
    dialProgress: [],     // committed dial numbers
    hintsUsed: 0,
    moves: 0,
    won: false,
    message: 'The clockmaker locked you in with his clocks. Find a way out.',
    lastProgressAt: 0,    // seconds since start, for the stall hint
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

// Clicking a room hotspot. `now` is elapsed seconds. Returns an event tag
// the presentation layer turns into sound/animation: 'pickup', 'unlock',
// 'error', 'open', 'win', 'info'.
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
      say(state, `The grandfather clock stopped at ${CLOCK_TIME}. Its pendulum hangs perfectly still.`);
      return 'info';
    }
    case 'prints': {
      state.printsRead = true;
      say(state, 'Three framed prints: SUN 12 · MOON 4 · STAR 27. The faces are watching the safe.');
      return 'info';
    }
    case 'drawer': {
      if (state.drawerOpen) { say(state, 'The drawer is open and empty now.'); return 'info'; }
      if (state.selected === 'brassKey') {
        state.drawerOpen = true; take(state, 'brassKey');
        give(state, 'screwdriver'); give(state, 'note'); progress(state, now);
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
      if (state.safeOpen) { say(state, 'The safe is open. It kept one thing only.'); return 'info'; }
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
    case 'door': {
      if (state.doorOpen) { say(state, 'Morning, and the whole street waking up.'); return 'info'; }
      if (state.selected === 'ironKey') {
        state.doorOpen = true; state.won = true; take(state, 'ironKey'); progress(state, now);
        say(state, 'The iron key turns like it was oiled yesterday. You are out.');
        return 'win';
      }
      say(state, has(state, 'ironKey')
        ? 'The door. Select the iron key, then click it.'
        : 'The door is locked with a heavy iron lock. No key in sight — yet.');
      return has(state, 'ironKey') ? 'info' : 'error';
    }
    case 'window': {
      say(state, 'Pale morning over the harbour. The gulls are up. You should be too.');
      return 'info';
    }
    case 'desk': {
      if (!has(state, 'pocketWatch')) {
        give(state, 'pocketWatch'); progress(state, now);
        say(state, 'On the desk: a POCKET WATCH, stopped at 7:42. Cold tea, and a ledger dated the same day on every page.');
        return 'pickup';
      }
      say(state, 'Tea, gone cold. A ledger of repairs, every page dated the same day.');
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
      state.safeOpen = true; give(state, 'ironKey'); progress(state, now);
      say(state, 'LOCK 3 OPEN — Sun, Moon, Star. On velvet inside: the IRON KEY.');
      return 'unlock';
    }
    say(state, `A deep clunk. ${state.dialProgress.length} of 3 numbers set. Keep going.`);
    return 'click';
  }
  state.dialProgress = [];
  say(state, 'The mechanism resets with a sigh. Wrong number — the prints remember the order.');
  return 'error';
}

export function selectItem(state, id) {
  state.selected = state.selected === id ? null : id;
  if (state.selected) say(state, `${ITEMS[id].name} selected. ${ITEMS[id].blurb} Now click where it belongs.`);
  return 'click';
}

// The next useful step, for the stall hint. Ordered by the lock chain.
export function nextHint(state) {
  if (state.won) return 'You are already out.';
  if (!state.plantSearched) return 'Search the room. Something small is hidden in plain sight — check the plant.';
  if (!state.drawerOpen) return 'Select the brass key in your inventory, then click the desk drawer.';
  if (!state.clockRead) return 'Read the grandfather clock. It stopped at a very specific time.';
  if (!state.cabinetOpen) return `The keypad wants the stopped time as four digits: ${CLOCK_TIME} becomes 0742.`;
  if (!state.crankFitted) return 'Select the crank handle, then click the dial safe to fit it.';
  if (!state.safeOpen) return 'Dial the prints in the note\'s order: SUN 12, MOON 4, STAR 27. Commit each number.';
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
  s.lastProgressAt = 10000; // never stalled in a screenshot
  if (name === 'cover' || name === 'keypad') {
    s.plantSearched = true; s.drawerOpen = true; s.clockRead = true; s.printsRead = true;
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.keypadEntry = name === 'cover' ? '07' : '074';
    s.message = name === 'cover'
      ? 'The clock stopped at 7:42. The cabinet keypad wants four digits…'
      : '074… one more digit. The stopped clock is the code.';
    s.moves = 6;
  } else if (name === 'dial') {
    s.plantSearched = true; s.drawerOpen = true; s.clockRead = true; s.printsRead = true;
    s.cabinetOpen = true; s.crankFitted = true;
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.dialValue = 4; s.dialProgress = [12];
    s.message = 'Sun 12 is set. Now Moon… the prints are watching.';
    s.moves = 11;
  } else if (name === 'win') {
    s.plantSearched = true; s.drawerOpen = true; s.clockRead = true; s.printsRead = true;
    s.cabinetOpen = true; s.crankFitted = true; s.safeOpen = true;
    s.doorOpen = true; s.won = true;
    s.items = ['screwdriver', 'note', 'pocketWatch'];
    s.dialProgress = [...DIAL_COMBO];
    s.message = 'The iron key turns like it was oiled yesterday. You are out.';
    s.moves = 14;
  }
  return s;
}
