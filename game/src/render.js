// render.js — everything the player sees: the cauldron, the word being spelled,
// the potion shelf, the timer, and the title / round-end / game-over panels.
// It only reads the game state and writes DOM; the rules live in state.js.
import { CONFIG } from './config.js';
import { isCursed } from './letters.js';
import { finalRank, timeLeft } from './state.js';

const HOW_TO = `
  <h2>How to play</h2>
  <ol>
    <li><b>Brew words</b> from the letters bubbling in the cauldron — type them, or click the tiles.</li>
    <li>A word scores its <b>length × length</b> points: 3 letters = 9, 5 letters = 25.</li>
    <li><b>The twist:</b> brewed letters <b>burn away</b> and fresh ones bubble up — so every word reshapes the cauldron.</li>
    <li><b>☠ Cursed letters</b> (purple) score <b>double</b> when brewed — but each one left when the round ends explodes for −15.</li>
    <li>A word of <b>7+ letters</b> triggers a <b>Grand Transmutation: +50</b> and a fresh cauldron.</li>
    <li>Each word brews only once per game. 3 rounds × 60 seconds — brew the most points!</li>
  </ol>
  <p class="keys">⌨️ Type letters · Enter brews · Backspace takes a letter back · Esc clears</p>
`;

function tileHtml(game, letter, i) {
  const cursed = isCursed(game.cauldron, i);
  const picked = game.cauldron.picked.includes(i);
  const cls = `tile${cursed ? ' cursed' : ''}${picked ? ' picked' : ''}`;
  const mark = cursed ? '<span class="curse">☠</span>' : '';
  return `<button class="${cls}" data-tile="${i}" ${picked ? 'disabled' : ''} aria-label="letter ${letter}${cursed ? ', cursed' : ''}">${mark}${letter}</button>`;
}

export function render(game, root) {
  const shelf = game.brewed
    .map((b) => `<li class="${b.grand ? 'grand' : b.cursed ? 'cursed-brew' : ''}"><b>${b.word}</b><span>${b.grand ? '✦ ' : b.cursed ? '☠ ' : ''}+${b.points}</span></li>`)
    .join('');
  const current = game.current
    ? game.current.split('').map((ch) => `<span class="current-letter">${ch}</span>`).join('')
    : '<span class="current-empty">type or click letters…</span>';

  let panel = '';
  if (game.screen === 'title') {
    panel = `
      <section class="panel title-panel">
        <p class="tagline">Brew words. Burn letters. Beware the curse.</p>
        ${HOW_TO}
        <button class="big" id="startBtn">▶ Start brewing — Round 1</button>
        <p class="fine">A small, complete word game. No install, no network — just letters and nerve.</p>
      </section>`;
  } else if (game.screen === 'roundEnd') {
    panel = `
      <section class="panel">
        <h2>Round ${game.round} over!</h2>
        <p class="big-number">Round score: <b>${game.roundScore}</b></p>
        ${game.cursedLost > 0 ? `<p class="bad">💥 ${game.cursedLost / CONFIG.cursedLeftPenalty} cursed letter(s) left behind exploded: −${game.cursedLost}</p>` : '<p class="good">No cursed letters left behind — clean round!</p>'}
        <p>Total score: <b>${game.score}</b></p>
        <button class="big" id="nextBtn">▶ Round ${game.round + 1} — fresh cauldron</button>
      </section>`;
  } else if (game.screen === 'gameOver') {
    panel = `
      <section class="panel">
        <h2>🏆 The cauldron cools…</h2>
        <p class="big-number">Final score: <b>${game.score}</b></p>
        <p class="rank">Your rank: <b>${finalRank(game)}</b></p>
        <p>${game.brewed.length} word${game.brewed.length === 1 ? '' : 's'} brewed across 3 rounds.</p>
        <button class="big" id="againBtn">↻ Brew again</button>
      </section>`;
  }

  const inGame = game.screen === 'playing' || game.screen === 'roundEnd' || game.screen === 'gameOver';
  root.innerHTML = `
    <header>
      <h1>⚗️ WORD ALCHEMY</h1>
      <p class="subtitle">the word game where letters burn and curses pay double</p>
    </header>
    <div class="status">
      <span>Round <b>${game.round}/${CONFIG.rounds}</b></span>
      <span>Score <b>${game.score}</b></span>
      <span class="timer ${game.secondsLeft <= 10 && game.screen === 'playing' ? 'low' : ''}">⏱ ${timeLeft(game)}</span>
    </div>
    ${game.screen === 'playing' ? `<div class="timerbar"><div style="width:${(game.secondsLeft / CONFIG.roundSeconds) * 100}%"></div></div>` : ''}
    ${panel}
    ${inGame && game.screen === 'playing' ? `
    <section class="cauldron-wrap">
      <h2>The cauldron <span class="hint">— click tiles or type · ☠ cursed = double points, −15 if left</span></h2>
      <div class="cauldron">${game.cauldron.letters.map((l, i) => tileHtml(game, l, i)).join('')}</div>
      <div class="current">${current}</div>
      <div class="actions">
        <button class="brew" id="brewBtn">⚗️ BREW (${game.current.length || '—'})</button>
        <button id="clearBtn">Clear</button>
        <button id="shuffleBtn">⇄ Shuffle</button>
        <button id="howBtn">? How to play</button>
      </div>
      <p class="feedback ${game.feedbackKind}">${game.feedback}</p>
    </section>
    <section class="shelf-wrap">
      <h2>🧪 Potion shelf <span class="hint">— words you brewed</span></h2>
      ${game.brewed.length ? `<ul class="shelf">${shelf}</ul>` : '<p class="hint">Nothing brewed yet — your first word goes here.</p>'}
    </section>
    <div class="howto" id="howto" hidden>${HOW_TO}</div>` : ''}
    <footer>Word Alchemy — an original word game · 3 rounds × 60 seconds · letters burn, curses pay double</footer>`;
}
