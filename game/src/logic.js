/* WORDLINK rules, validation and scoring.
   Pure logic: no DOM, no network, no randomness outside the seeded picker.
   The browser and the Node test both import this module. */

import { WORD_SET } from "./words.js";

export const GAME_DURATION_SECONDS = 90;
export const MAX_COMBO = 5;
export const MIN_WORD_LENGTH = 3;

/* The banned letter rotates after this many accepted words. */
export const BAN_ROTATION = 3;

/* Banned letters are picked from rare letters only, so a chain stays possible. */
export const RARE_LETTERS = ["Z", "Q", "X", "J", "K", "V"];

/* Possible opening words. Seed 1 always opens with APPLE. */
export const START_WORDS = ["APPLE", "MANGO", "LEMON", "TIGER", "OCEAN", "PIZZA"];

/* The fixed demo chain used by the deterministic ?shot=play and ?shot=end states. */
export const DEMO_CHAIN = ["EAGLE", "ELEPHANT", "TIGER", "RABBIT", "TULIP"];

export function lastLetter(word) {
  return word[word.length - 1];
}

/* Banned letter for a given seed and rotation round. Deterministic by design:
   seed 1 gives Q for round 0 and K for round 1, neither of which blocks DEMO_CHAIN. */
export function bannedLetterForRound(seed, round, requiredStart) {
  const n = RARE_LETTERS.length;
  let letter = RARE_LETTERS[((seed + round * 3) % n + n) % n];
  if (requiredStart && letter === requiredStart) {
    letter = RARE_LETTERS[(RARE_LETTERS.indexOf(letter) + 1) % n];
  }
  return letter;
}

export function createGame(seed) {
  const safeSeed = Number.isInteger(seed) && seed > 0 ? seed : 1;
  const startWord = START_WORDS[(safeSeed - 1) % START_WORDS.length];
  const state = {
    seed: safeSeed,
    status: "start",
    startWord: startWord,
    chain: [startWord],
    used: new Set([startWord]),
    acceptedCount: 0,
    streak: 0,
    combo: 1,
    bestCombo: 1,
    score: 0,
    longestWord: startWord,
    timeLeft: GAME_DURATION_SECONDS,
    bannedLetter: bannedLetterForRound(safeSeed, 0, lastLetter(startWord)),
    feedback: null,
    lastPoints: 0,
  };
  return state;
}

/* Points for one accepted word: its length times the current combo multiplier. */
export function pointsFor(word, combo) {
  return word.length * Math.min(combo, MAX_COMBO);
}

/* Check one typed word against the rules. Returns { ok, word, reason }.
   reason is a short human-readable message for the feedback line. */
export function validateWord(state, raw) {
  const word = String(raw == null ? "" : raw).trim().toUpperCase();
  if (word.length === 0) {
    return { ok: false, word: word, reason: "Type a word first." };
  }
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, word: word, reason: "Too short - use at least 3 letters." };
  }
  if (!/^[A-Z]+$/.test(word)) {
    return { ok: false, word: word, reason: "Letters only, please." };
  }
  const required = lastLetter(state.chain[state.chain.length - 1]);
  if (word[0] !== required) {
    return { ok: false, word: word, reason: "Must start with '" + required + "'." };
  }
  if (word.indexOf(state.bannedLetter) !== -1) {
    return { ok: false, word: word, reason: "Contains the banned letter '" + state.bannedLetter + "'." };
  }
  if (state.used.has(word)) {
    return { ok: false, word: word, reason: "Already used - try a new word." };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, word: word, reason: '"' + word + '" is not in the word list.' };
  }
  return { ok: true, word: word, reason: "" };
}

/* Apply a word that already passed validateWord. Mutates and returns the state. */
export function applyWord(state, word) {
  const combo = Math.min(state.streak + 1, MAX_COMBO);
  const points = pointsFor(word, combo);
  state.streak += 1;
  state.combo = combo;
  if (combo > state.bestCombo) state.bestCombo = combo;
  state.score += points;
  state.lastPoints = points;
  state.acceptedCount += 1;
  state.chain.push(word);
  state.used.add(word);
  if (word.length > state.longestWord.length) state.longestWord = word;
  const round = Math.floor(state.acceptedCount / BAN_ROTATION);
  state.bannedLetter = bannedLetterForRound(state.seed, round, lastLetter(word));
  state.feedback = {
    kind: "ok",
    text: "+" + points + " points! " + word + " links from " + state.chain[state.chain.length - 2] + ".",
  };
  return state;
}

/* One submitted guess: validate, then apply or punish. Returns the check result. */
export function submitWord(state, raw) {
  const check = validateWord(state, raw);
  if (!check.ok) {
    state.streak = 0;
    state.combo = 1;
    state.feedback = { kind: "error", text: check.reason };
    return check;
  }
  applyWord(state, check.word);
  return check;
}

export function endGame(state) {
  state.status = "over";
  state.timeLeft = 0;
  return state;
}

/* Deterministic mid-game state for ?shot=play: seed 1, five accepted words, 47s left. */
export function demoPlayState(seed) {
  const state = createGame(seed);
  state.status = "playing";
  state.timeLeft = 47;
  for (const word of DEMO_CHAIN) {
    applyWord(state, word);
  }
  return state;
}

/* Deterministic game-over state for ?shot=end: the demo chain, clock at zero. */
export function demoEndState(seed) {
  const state = demoPlayState(seed);
  state.status = "over";
  state.timeLeft = 0;
  return state;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ":" + String(r).padStart(2, "0");
}
