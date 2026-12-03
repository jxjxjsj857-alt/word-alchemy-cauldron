# ⚗️ Word Alchemy

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jxjxjsj857-alt/word-alchemy-cauldron/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jxjxjsj857-alt/word-alchemy-cauldron/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**The word game where letters burn and curses pay double.**

A small, complete, original word game that runs in desktop Chrome from static files — no install, no network. Serve `game/` with any static server and open `index.html`, or run `node serve.ts` and open http://localhost:8080.

## The twist

Most word games hand you a fixed rack of letters. Here the letters are alive: **every word you brew burns its letters out of the cauldron**, and fresh letters bubble up to replace them — so each word you spell reshapes what you can spell next. Planning a word is also planning the cauldron you will be left with.

## How to play

1. **Brew words** from the 9 letters bubbling in the cauldron — type them on the keyboard, or click the letter tiles.
2. A word scores **length × length** points (3 letters = 9, 5 letters = 25).
3. **☠ Cursed letters** (purple) score **double** when brewed — but every cursed letter still in the cauldron when the round ends **explodes for −15 points**.
4. A word of **7+ letters** triggers a **Grand Transmutation: +50 points** and a fresh cauldron.
5. Each word brews only once per game. **3 rounds × 60 seconds** — the highest total wins a rank, from Apprentice Brewer to Grand Lexicon Mage.

## Controls

- Type letters on the keyboard (or click tiles) to spell a word
- **Enter** — brew the word · **Backspace** — take a letter back · **Esc** — clear
- **BREW / Clear / Shuffle** buttons, plus a **? How to play** panel during play

## Files

- `game/index.html` + `game/style.css` — the page and its look
- `game/src/config.js` — tuning knobs (rounds, scoring, curses) and the seeded letter dealer
- `game/src/words.js` — the lexicon: everyday English words the game accepts
- `game/src/letters.js` — the cauldron: dealing, picking, burning, cursed letters
- `game/src/state.js` — the rules: brewing, scoring, rounds, the timer
- `game/src/render.js` — everything the player sees
- `game/src/main.js` — input, timer, and the `?shot=` screenshot modes
- `main.ts` — hands `game/` and `screenshots/` in as the entry (writes `dossier.json`)
- `screenshots/` — 3 real renders of the game: the how-to-play screen, a round in progress, the end of the game

## Screenshots

The three shots are taken from the game itself with `?shot=start|play|end&seed=7` — the same code paths a player uses, frozen in time:

1. `1-start.jpg` — title screen with the rules and controls
2. `2-play.jpg` — a round in progress: brewed words on the potion shelf, a word half-spelled, a cursed letter in play
3. `3-end.jpg` — the end of the game with the final score and rank

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=r3kzxg9p&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards — see the [bounty page](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)</sub>
