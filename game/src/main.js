/* WORDLINK entry point: input wiring, the 90-second timer and the
   deterministic ?shot= states used for screenshots.
   Shot states never start the timer, so a screenshot is always the same. */

import {
  createGame,
  demoEndState,
  demoPlayState,
  endGame,
  formatTime,
  submitWord,
} from "./logic.js";
import { render } from "./render.js";

const root = document.getElementById("app");
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seed = parseInt(params.get("seed") || "1", 10) || 1;

let state = createGame(seed);
let timerId = null;

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(function () {
    state.timeLeft -= 1;
    const timeEl = document.getElementById("stat-time");
    if (timeEl) timeEl.textContent = formatTime(state.timeLeft);
    const barEl = document.getElementById("timebar-fill");
    if (barEl) {
      barEl.style.width = Math.max(0, (state.timeLeft / 90) * 100) + "%";
      if (state.timeLeft <= 15) barEl.classList.add("low");
    }
    if (state.timeLeft <= 0) {
      stopTimer();
      endGame(state);
      render(root, state);
    }
  }, 1000);
}

function focusInput() {
  const input = document.getElementById("word-input");
  if (input) input.focus();
}

function handleSubmit() {
  const input = document.getElementById("word-input");
  if (!input || state.status !== "playing") return;
  submitWord(state, input.value);
  render(root, state);
  if (state.status === "playing") focusInput();
}

function startNewGame() {
  stopTimer();
  state = createGame(seed);
  state.status = "playing";
  render(root, state);
  focusInput();
  startTimer();
}

root.addEventListener("click", function (event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.id === "btn-start") startNewGame();
  else if (target.id === "btn-submit") handleSubmit();
  else if (target.id === "btn-again") startNewGame();
});

root.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && event.target && event.target.id === "word-input") {
    event.preventDefault();
    handleSubmit();
  }
});

if (shot === "play") {
  state = demoPlayState(seed);
  render(root, state);
} else if (shot === "end") {
  state = demoEndState(seed);
  render(root, state);
} else {
  render(root, state);
}
