// letters.js — the cauldron: which letters are in play, which are cursed,
// which the player has picked for the word they are spelling now.
import { CONFIG, drawCauldron, pickCursed } from './config.js';

export function newCauldron(random) {
  const letters = drawCauldron(random);
  return {
    letters,
    cursed: pickCursed(letters, random),
    // indexes of letters already picked for the current word
    picked: [],
  };
}

// Can this word be spelled from the letters still in the cauldron?
// (A letter already picked for the current word counts as used.)
export function canSpell(cauldron, word) {
  const available = {};
  cauldron.letters.forEach((letter, i) => {
    if (!cauldron.picked.includes(i)) available[letter] = (available[letter] || 0) + 1;
  });
  for (const ch of word.toUpperCase()) {
    if (!available[ch]) return false;
    available[ch]--;
  }
  return true;
}

// Add one letter to the word being spelled: returns the cauldron index used, or -1.
export function pickLetter(cauldron, ch) {
  const upper = ch.toUpperCase();
  for (let i = 0; i < cauldron.letters.length; i++) {
    if (cauldron.letters[i] === upper && !cauldron.picked.includes(i)) {
      cauldron.picked.push(i);
      return i;
    }
  }
  return -1;
}

// Take the last picked letter back.
export function unpickLast(cauldron) {
  return cauldron.picked.pop();
}

// Do the letters picked for the word being spelled spell exactly this word?
// (The word is built from picks, so this is the check brewWord needs: canSpell
// answers a different question — whether a word could be spelled from the
// letters still free in the cauldron.)
export function pickedSpells(cauldron, word) {
  if (cauldron.picked.length !== word.length) return false;
  const picked = cauldron.picked.map((i) => cauldron.letters[i]).join('');
  return picked === word.toUpperCase();
}
export function unpickIndex(cauldron, index) {
  const at = cauldron.picked.indexOf(index);
  if (at !== -1) cauldron.picked.splice(at, 1);
}

// Burn the picked letters out of the cauldron and bubble fresh ones up to refill it.
export function burnPicked(cauldron, random) {
  const used = new Set(cauldron.picked);
  const kept = cauldron.letters.filter((_, i) => !used.has(i));
  const fresh = drawCauldron(random).slice(0, CONFIG.cauldronSize - kept.length);
  cauldron.letters = [...kept, ...fresh];
  // Cursed marks do not survive a burn: re-curse two of the fresh letters.
  const freshIndexes = cauldron.letters.map((_, i) => i).filter((i) => i >= kept.length);
  cauldron.cursed = new Set();
  while (cauldron.cursed.size < Math.min(CONFIG.cursedCount, freshIndexes.length) && freshIndexes.length) {
    cauldron.cursed.add(freshIndexes.splice(Math.floor(random() * freshIndexes.length), 1)[0]);
  }
  cauldron.picked = [];
  return fresh;
}

export function isCursed(cauldron, index) {
  return cauldron.cursed.has(index);
}
