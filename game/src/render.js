/* WORDLINK rendering: turns a game state into DOM. No game rules live here,
   only presentation. main.js owns input, the timer and screen switching. */

import { formatTime, lastLetter, MAX_COMBO } from "./logic.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statsBar(state) {
  const pct = Math.max(0, Math.min(100, (state.timeLeft / 90) * 100));
  return (
    '<div class="stats">' +
    '<div class="stat"><span class="stat-label">Score</span><span class="stat-value" id="stat-score">' + state.score + '</span></div>' +
    '<div class="stat"><span class="stat-label">Words</span><span class="stat-value" id="stat-words">' + state.acceptedCount + '</span></div>' +
    '<div class="stat"><span class="stat-label">Combo</span><span class="stat-value" id="stat-combo">x' + state.combo + '</span></div>' +
    '<div class="stat"><span class="stat-label">Best combo</span><span class="stat-value">x' + state.bestCombo + '</span></div>' +
    '<div class="stat timer-stat"><span class="stat-label">Time left</span><span class="stat-value" id="stat-time">' + formatTime(state.timeLeft) + '</span>' +
    '<div class="timebar"><div class="timebar-fill" id="timebar-fill" style="width:' + pct + '%"></div></div></div>' +
    '</div>'
  );
}

function bannedPanel(state) {
  return (
    '<div class="banned-panel">' +
    '<span class="banned-label">Banned letter</span>' +
    '<span class="banned-letter" id="banned-letter">' + escapeHtml(state.bannedLetter) + '</span>' +
    '<span class="banned-note">No word may contain it. It changes every 3 accepted words.</span>' +
    '</div>'
  );
}

function chainList(state) {
  const items = state.chain.map(function (word, i) {
    const cls = i === state.chain.length - 1 ? "chain-word current" : "chain-word";
    const arrow = i === 0 ? "" : '<span class="chain-arrow">&rarr;</span>';
    return arrow + '<span class="' + cls + '">' + escapeHtml(word) + '</span>';
  }).join("");
  return '<div class="chain" id="chain">' + items + '</div>';
}

function feedbackLine(state) {
  if (!state.feedback) {
    return '<p class="feedback idle" id="feedback">Type a word to grow the chain.</p>';
  }
  const cls = state.feedback.kind === "ok" ? "feedback ok" : "feedback error";
  return '<p class="' + cls + '" id="feedback">' + escapeHtml(state.feedback.text) + '</p>';
}

export function renderStart(root, state) {
  root.innerHTML =
    '<header class="hero">' +
    '<h1 class="logo">WORD<span>LINK</span></h1>' +
    '<p class="tagline">Chain the words. Dodge the banned letter. Beat the clock.</p>' +
    '</header>' +
    '<section class="howto">' +
    '<h2>How to play</h2>' +
    '<ol>' +
    '<li><strong>Link words:</strong> every word must start with the last letter of the previous word. APPLE &rarr; EAGLE &rarr; ELEPHANT.</li>' +
    '<li><strong>Real words only:</strong> your word must be in the built-in list of 1,000+ common English words.</li>' +
    '<li><strong>Dodge the banned letter:</strong> the big letter on screen is forbidden. It changes every 3 accepted words, so plan ahead.</li>' +
    '<li><strong>No repeats:</strong> each word can be used only once per game.</li>' +
    '<li><strong>Beat the clock:</strong> you have 90 seconds. Longer words score more, and a streak of valid words builds your combo multiplier up to x' + MAX_COMBO + '.</li>' +
    '</ol>' +
    '<h3>Controls</h3>' +
    '<p>Type a word on your keyboard and press <strong>Enter</strong> or the <strong>Submit</strong> button. A wrong word breaks your combo, so think before you type.</p>' +
    '<h3>The twist</h3>' +
    '<p>The banned letter is the real enemy: a perfect chain can die on one forbidden letter. Short words keep the chain alive; long words win the points. Balance them.</p>' +
    '<button class="big-btn" id="btn-start" type="button">START</button>' +
    '<p class="start-word-note">First word: <strong>' + escapeHtml(state.startWord) + '</strong> &middot; Banned letter: <strong>' + escapeHtml(state.bannedLetter) + '</strong></p>' +
    '</section>';
}

export function renderPlay(root, state) {
  const required = lastLetter(state.chain[state.chain.length - 1]);
  root.innerHTML =
    '<header class="game-head">' +
    '<h1 class="logo small">WORD<span>LINK</span></h1>' +
    statsBar(state) +
    '</header>' +
    '<main class="board">' +
    bannedPanel(state) +
    '<p class="prompt">Next word must start with <strong class="required-letter">' + escapeHtml(required) + '</strong></p>' +
    chainList(state) +
    '<div class="input-row">' +
    '<input id="word-input" type="text" placeholder="Type a word starting with ' + escapeHtml(required) + '" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" />' +
    '<button class="big-btn" id="btn-submit" type="button">Submit</button>' +
    '</div>' +
    feedbackLine(state) +
    '</main>';
}

export function renderEnd(root, state) {
  root.innerHTML =
    '<header class="hero">' +
    '<h1 class="logo">TIME&rsquo;S UP</h1>' +
    '<p class="tagline">Your chain is complete. Here is how it went.</p>' +
    '</header>' +
    '<section class="results">' +
    '<div class="final-score"><span class="stat-label">Final score</span><span class="final-score-value" id="final-score">' + state.score + '</span></div>' +
    '<div class="result-grid">' +
    '<div class="result-cell"><span class="stat-label">Words linked</span><span class="stat-value">' + state.acceptedCount + '</span></div>' +
    '<div class="result-cell"><span class="stat-label">Longest word</span><span class="stat-value">' + escapeHtml(state.longestWord) + '</span></div>' +
    '<div class="result-cell"><span class="stat-label">Best combo</span><span class="stat-value">x' + state.bestCombo + '</span></div>' +
    '<div class="result-cell"><span class="stat-label">Chain length</span><span class="stat-value">' + state.chain.length + '</span></div>' +
    '</div>' +
    chainList(state) +
    '<button class="big-btn" id="btn-again" type="button">Play Again</button>' +
    '</section>';
}

export function render(root, state) {
  if (state.status === "start") renderStart(root, state);
  else if (state.status === "playing") renderPlay(root, state);
  else renderEnd(root, state);
}
