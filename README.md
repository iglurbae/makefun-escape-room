# The Clockmaker's Vault

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/iglurbae/makefun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/iglurbae/makefun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room point-and-click escape game in plain canvas JavaScript — no
libraries, no network, no build step. Open `game/index.html` (or run
`node serve.ts`) and play.

Locked in a clockmaker's bright harbour-side study, you chain three locks:
a desk drawer whose brass key hides in the fern, a keypad cabinet coded by
the stopped clock (7:42), and a dial safe whose combination is written on
the Sun, Moon and Star prints — then the iron key and the morning.

- Click hotspots to search; click an inventory item to select it, then
  click where it belongs. Keys 1–6 select items, H asks for a hint,
  digits type on the keypad, arrows turn the dial, Esc closes a lock.
- The hint button only glows after 45 seconds without progress.
- Procedural WebAudio sound; deterministic `?shot=cover|keypad|dial|win`
  states for screenshots.

Source layout: `game/src/puzzle-state.js` (pure lock-chain logic, tested by
`test/puzzle.test.mjs`), `room-art.js` (the room), `lock-overlays.js`
(keypad and dial close-ups), `sound.js`, `main.js` (HUD and input).
`main.ts` hands the entry in with the vendored make.fun library.
