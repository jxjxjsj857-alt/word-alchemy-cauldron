// config.js — the tuning knobs of Word Alchemy, one place, plain numbers.
export const CONFIG = {
  cauldronSize: 9, // letters bubbling in the cauldron at once
  roundSeconds: 60, // seconds per round
  rounds: 3, // rounds per game
  minWordLength: 3, // shorter words never brew
  grandWordLength: 7, // a word this long triggers a Grand Transmutation
  grandBonus: 50, // bonus points for a Grand Transmutation
  cursedCount: 2, // cursed letters per round
  cursedLeftPenalty: 15, // points lost per cursed letter left when a round ends
  ranks: [
    { min: 0, title: 'Apprentice Brewer' },
    { min: 150, title: 'Journeyman Wordsmith' },
    { min: 350, title: 'Master Alchemist' },
    { min: 600, title: 'Grand Lexicon Mage' },
  ],
};

// Seeded random (mulberry32) so screenshot shots are reproducible.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A hand of letters the player can actually brew with: at least two vowels,
// no more than three of any one letter, and no cursed letter twice.
export function drawCauldron(random) {
  const bag = 'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';
  const letters = [];
  while (letters.length < CONFIG.cauldronSize) {
    const ch = bag[Math.floor(random() * bag.length)];
    const same = letters.filter((l) => l === ch).length;
    if (same >= 3) continue;
    letters.push(ch);
  }
  const vowels = letters.filter((l) => 'AEIOU'.includes(l)).length;
  if (vowels < 2) {
    // Swap two consonants for vowels so the round is playable.
    let swapped = 0;
    for (let i = 0; i < letters.length && swapped < 2; i++) {
      if (!'AEIOU'.includes(letters[i])) {
        letters[i] = 'AEIOU'[Math.floor(random() * 5)];
        swapped++;
      }
    }
  }
  return letters;
}

export function pickCursed(letters, random) {
  const indexes = letters.map((_, i) => i);
  const cursed = new Set();
  while (cursed.size < Math.min(CONFIG.cursedCount, letters.length)) {
    cursed.add(indexes.splice(Math.floor(random() * indexes.length), 1)[0]);
  }
  return cursed;
}

// Points for a brewed word: length squared, doubled when it uses a cursed letter.
export function scoreWord(word, usedCursed) {
  const base = word.length * word.length;
  return usedCursed ? base * 2 : base;
}

export function rankFor(score) {
  let rank = CONFIG.ranks[0];
  for (const r of CONFIG.ranks) if (score >= r.min) rank = r;
  return rank.title;
}
