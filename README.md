# The Clockmaker's Vault — Six Locks

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/iglurbae/makefun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/iglurbae/makefun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room point-and-click escape game in plain canvas JavaScript — no
libraries, no network, no build step. Open `game/index.html` (or run
`node serve.ts`) and play.

Locked in a clockmaker's bright harbour-side study, you chain **six locks**,
and the room transforms as they fall:

1. **Desk drawer** — its brass key hides in the fern.
2. **Keypad cabinet** — coded by the stopped clock (7:42).
3. **Dial safe** — Sun 12, Moon 4, Star 27, crank fitted first. It holds
   not a key but a **sun prism**.
4. **Harbour light** — mount the prism and tilt three mirrors to bounce
   the beam across the room onto the clock face. A moon gear drops.
5. **The five bells** — screwdriver opens the clock panel, the moon gear
   restarts it, and you ring its five-bell chime back in order.
6. **The balance** — brass weights summing to exactly 11 open the
   counterweight drawer: the iron key, and the morning.

- Click hotspots to search; click an inventory item to select it, then
  click where it belongs. Keys 1–6 select items, H asks for a hint,
  digits type on the keypad, arrows turn the dial, 1–3 tilt mirrors,
  1–4 ring bells (R replays the chime), weight digits toggle, Esc closes.
- The hint button only glows after 45 seconds without progress.
- Procedural WebAudio sound (real bell tones for the chime lock), timer,
  score and S/A/B/C grade on escape, deterministic
  `?shot=cover|mirror|chime|scale|win` states for screenshots.

Source layout: `game/src/puzzle-state.js` (pure six-lock logic, tested by
`test/puzzle.test.mjs`), `room-art.js` (the transforming room),
`lock-overlays.js` (keypad, dial, mirrors, bells, balance close-ups),
`sound.js`, `main.js` (HUD and input). `main.ts` hands the entry in with
the vendored make.fun library.
