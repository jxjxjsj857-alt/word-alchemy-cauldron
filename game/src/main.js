// main.js — wires Word Alchemy together: input, the round timer, and the
// deterministic screenshot shots (?shot=start|play|end&seed=N) the maker uses
// to photograph the game for the judges.
import { CONFIG, seededRandom } from './config.js';
import { canSpell, pickLetter, unpickIndex, unpickLast } from './letters.js';
import { render } from './render.js';
import { brewWord, endRound, newGame, nextRound, startRound, tick } from './state.js';
import { isKnownWord } from './words.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');

const game = newGame(seed);
let timer = null;

function draw() {
  render(game, root);
  wireButtons();
}

function startTimer() {
  stopTimer();
  timer = setInterval(() => {
    tick(game);
    draw();
    if (game.screen !== 'playing') stopTimer();
  }, 1000);
}

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function typeLetter(ch) {
  if (game.screen !== 'playing') return;
  const idx = pickLetter(game.cauldron, ch);
  if (idx !== -1) {
    game.current += ch.toUpperCase();
    draw();
  }
}

function brew() {
  if (game.screen !== 'playing') return;
  brewWord(game);
  draw();
}

function clearCurrent() {
  while (game.cauldron.picked.length) unpickLast(game.cauldron);
  game.current = '';
  draw();
}

function shuffleCauldron() {
  if (game.screen !== 'playing') return;
  const order = game.cauldron.letters.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(game.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const remap = new Map(order.map((oldIndex, newIndex) => [oldIndex, newIndex]));
  game.cauldron.letters = order.map((i) => game.cauldron.letters[i]);
  game.cauldron.cursed = new Set([...game.cauldron.cursed].map((i) => remap.get(i)));
  game.cauldron.picked = game.cauldron.picked.map((i) => remap.get(i));
  draw();
}

function wireButtons() {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };
  on('startBtn', () => {
    startRound(game);
    draw();
    startTimer();
  });
  on('nextBtn', () => {
    nextRound(game);
    draw();
    startTimer();
  });
  on('againBtn', () => {
    const fresh = newGame(Math.floor(Math.random() * 2147483647));
    Object.assign(game, fresh);
    startRound(game);
    draw();
    startTimer();
  });
  on('brewBtn', brew);
  on('clearBtn', clearCurrent);
  on('shuffleBtn', shuffleCauldron);
  on('howBtn', () => {
    const how = document.getElementById('howto');
    if (how) how.hidden = !how.hidden;
  });
  root.querySelectorAll('[data-tile]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const i = Number(tile.dataset.tile);
      if (game.cauldron.picked.includes(i)) {
        const at = game.cauldron.picked.indexOf(i);
        unpickIndex(game.cauldron, i);
        game.current = game.current.slice(0, at) + game.current.slice(at + 1);
      } else {
        typeLetter(game.cauldron.letters[i]);
        return;
      }
      draw();
    });
  });
}

document.addEventListener('keydown', (event) => {
  if (game.screen !== 'playing') return;
  if (event.key === 'Enter') {
    brew();
  } else if (event.key === 'Backspace') {
    unpickLast(game.cauldron);
    game.current = game.current.slice(0, -1);
    draw();
  } else if (event.key === 'Escape') {
    clearCurrent();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    typeLetter(event.key);
  }
});

// ---- screenshot shots: the same code paths a player uses, frozen in time ----
// A few short words to brew for the mid-game shot, in try order.
const SHOT_WORDS = [
  'CAT', 'DOG', 'SUN', 'RUN', 'FUN', 'SEA', 'TEA', 'BIG', 'RED', 'HOT', 'CAR', 'ART',
  'EAR', 'EAT', 'BED', 'BEE', 'BOX', 'BOY', 'BUS', 'CAB', 'CAN', 'CAP', 'COW', 'CRY',
  'CUP', 'DAY', 'DID', 'DOT', 'DRY', 'EGG', 'FAN', 'FAR', 'FAT', 'FIG', 'FIN', 'FIT',
  'FLY', 'FOG', 'FOX', 'GAP', 'GAS', 'GEM', 'GET', 'GOD', 'GUM', 'GUN', 'HAD', 'HAM',
  'HAT', 'HEN', 'HER', 'HID', 'HIM', 'HIP', 'HIT', 'HOG', 'HOP', 'HUG', 'ICE', 'INK',
  'JAM', 'JAR', 'JET', 'JOB', 'JOG', 'JOY', 'JUG', 'KID', 'KIN', 'KIT', 'LAB', 'LAD',
  'LAG', 'LAP', 'LAW', 'LAY', 'LEG', 'LET', 'LID', 'LIE', 'LIP', 'LOG', 'LOT', 'LOW',
  'MAD', 'MAN', 'MAP', 'MAT', 'MAY', 'MEN', 'MET', 'MIX', 'MOB', 'MOM', 'MUD', 'MUG',
  'NAP', 'NET', 'NEW', 'NOD', 'NOT', 'NOW', 'NUT', 'OAK', 'OAT', 'ODD', 'OFF', 'OIL',
  'OLD', 'ONE', 'ORB', 'ORE', 'OUR', 'OUT', 'OWL', 'OWN', 'PAD', 'PAL', 'PAN', 'PAR',
  'PAT', 'PAW', 'PAY', 'PEA', 'PEN', 'PET', 'PIE', 'PIG', 'PIN', 'PIT', 'POD', 'POP',
  'POT', 'PUB', 'PUP', 'PUT', 'RAG', 'RAM', 'RAN', 'RAP', 'RAT', 'RAW', 'RAY', 'RIB',
  'RID', 'RIG', 'RIM', 'RIP', 'ROB', 'ROD', 'ROT', 'ROW', 'RUB', 'RUG', 'RUM', 'RUT',
  'SAD', 'SAG', 'SAP', 'SAT', 'SAW', 'SAY', 'SEE', 'SET', 'SEW', 'SHE', 'SHY', 'SIN',
  'SIP', 'SIR', 'SIT', 'SIX', 'SKI', 'SKY', 'SLY', 'SOB', 'SON', 'SOW', 'SOY', 'SPA',
  'SPY', 'STY', 'SUB', 'SUE', 'SUM', 'SUP', 'TAB', 'TAG', 'TAN', 'TAP', 'TAR', 'TEN',
  'THE', 'TIE', 'TIN', 'TIP', 'TOE', 'TON', 'TOP', 'TOT', 'TOW', 'TOY', 'TRY', 'TUB',
  'TUG', 'TWO', 'USE', 'VAN', 'VAT', 'VET', 'VOW', 'WAG', 'WAR', 'WAS', 'WAX', 'WAY',
  'WEB', 'WED', 'WET', 'WHO', 'WHY', 'WIN', 'WIT', 'WOK', 'WON', 'WOW', 'YAK', 'YAM',
  'YAP', 'YAW', 'YES', 'YET', 'YOU', 'ZAP', 'ZEN', 'ZOO',
];

function brewForShot(word) {
  if (!canSpell(game.cauldron, word) || !isKnownWord(word)) return false;
  game.current = '';
  for (const ch of word) {
    pickLetter(game.cauldron, ch);
    game.current += ch;
  }
  return brewWord(game);
}

function playShot(brewCount) {
  startRound(game);
  let brewed = 0;
  for (const word of SHOT_WORDS) {
    if (brewed >= brewCount) break;
    if (brewForShot(word)) brewed++;
  }
  // Leave a word half-spelled so the shot shows the current word too:
  // any listed word whose first two letters the cauldron can still spell.
  for (const word of SHOT_WORDS) {
    if (word.length >= 3 && canSpell(game.cauldron, word.slice(0, 2))) {
      for (const ch of word.slice(0, 2)) {
        pickLetter(game.cauldron, ch);
        game.current += ch;
      }
      break;
    }
  }
  game.secondsLeft = 37;
  if (!game.feedbackKind || game.feedbackKind === 'info') {
    game.feedback = 'Nice brewing — keep going, the cauldron is bubbling!';
    game.feedbackKind = 'good';
  }
}

if (shot === 'play') {
  playShot(3);
} else if (shot === 'end') {
  game.round = CONFIG.rounds;
  playShot(6);
  game.secondsLeft = 0;
  endRound(game);
}
// The title shot is the fresh game: nothing to do. No timer runs in any shot mode.
draw();
