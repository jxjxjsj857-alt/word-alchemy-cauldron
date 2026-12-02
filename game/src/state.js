// state.js — the game itself: rounds, score, brewing, curses, and the end of a game.
// Pure logic: no DOM here, so the rules can be read (and tested) on their own.
import { CONFIG, rankFor, scoreWord, seededRandom } from './config.js';
import { burnPicked, canSpell, isCursed, newCauldron, pickedSpells } from './letters.js';
import { isKnownWord } from './words.js';

export const SCREENS = ['title', 'playing', 'roundEnd', 'gameOver'];

export function newGame(seed) {
  const random = seededRandom(seed ?? (Date.now() % 2147483647));
  return {
    random,
    screen: 'title',
    round: 1,
    score: 0,
    roundScore: 0,
    secondsLeft: CONFIG.roundSeconds,
    cauldron: newCauldron(random),
    current: '', // the word being spelled right now
    brewed: [], // { word, points, cursed, grand } newest first
    feedback: '', // the last brew result, shown under the cauldron
    feedbackKind: '', // 'good' | 'bad' | 'info'
    cursedLost: 0, // points lost to cursed letters left at the last round end
    brewedWords: new Set(), // a word brews only once per game
    over: false,
  };
}

export function startRound(game) {
  game.screen = 'playing';
  game.roundScore = 0;
  game.secondsLeft = CONFIG.roundSeconds;
  game.cauldron = newCauldron(game.random);
  game.current = '';
  game.feedback = `Round ${game.round} — brew words from the cauldron!`;
  game.feedbackKind = 'info';
  game.cursedLost = 0;
}

// Try to brew the word the player has spelled. Returns true when it brewed.
export function brewWord(game) {
  const word = game.current.trim().toUpperCase();
  if (word.length < CONFIG.minWordLength) {
    game.feedback = `"${word || '…'}" is too short — brew words of ${CONFIG.minWordLength} letters or more.`;
    game.feedbackKind = 'bad';
    return false;
  }
  if (!pickedSpells(game.cauldron, word)) {
    game.feedback = `"${word}" cannot be spelled from the letters in the cauldron.`;
    game.feedbackKind = 'bad';
    return false;
  }
  if (!isKnownWord(word)) {
    game.feedback = `"${word}" is not in the lexicon — try another word.`;
    game.feedbackKind = 'bad';
    return false;
  }
  if (game.brewedWords.has(word)) {
    game.feedback = `"${word}" already brewed — each word brews only once per game.`;
    game.feedbackKind = 'bad';
    return false;
  }
  const usedCursed = game.cauldron.picked.some((i) => isCursed(game.cauldron, i));
  let points = scoreWord(word, usedCursed);
  const grand = word.length >= CONFIG.grandWordLength;
  if (grand) points += CONFIG.grandBonus;
  game.brewedWords.add(word);
  game.brewed.unshift({ word, points, cursed: usedCursed, grand });
  game.score += points;
  game.roundScore += points;
  burnPicked(game.cauldron, game.random);
  game.current = '';
  game.feedback = grand
    ? `✦ GRAND TRANSMUTATION! "${word}" brews for ${points} points!`
    : usedCursed
      ? `☠ Cursed brew! "${word}" is worth double: ${points} points!`
      : `"${word}" brewed for ${points} points!`;
  game.feedbackKind = 'good';
  return true;
}

// One timer tick (called once a second while playing).
export function tick(game) {
  if (game.screen !== 'playing') return;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) endRound(game);
}

export function endRound(game) {
  game.secondsLeft = 0;
  // Every cursed letter still bubbling in the cauldron explodes.
  const left = [...game.cauldron.cursed].filter((i) => !game.cauldron.picked.includes(i));
  game.cursedLost = left.length * CONFIG.cursedLeftPenalty;
  game.score -= game.cursedLost;
  game.roundScore -= game.cursedLost;
  game.screen = game.round >= CONFIG.rounds ? 'gameOver' : 'roundEnd';
  game.over = game.screen === 'gameOver';
}

export function nextRound(game) {
  game.round += 1;
  startRound(game);
}

export function finalRank(game) {
  return rankFor(game.score);
}

export function timeLeft(game) {
  const s = Math.max(0, game.secondsLeft);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
