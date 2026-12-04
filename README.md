# WORDLINK — Chain the Words, Dodge the Banned Letter

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/SamuraiCodeX/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/SamuraiCodeX/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on [make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## The game

WORDLINK is a 90-second word-chain game. You start from a word like APPLE and keep the chain alive: every new word must start with the last letter of the previous word (APPLE → EAGLE → ELEPHANT), must be a real word from the built-in list of 1,000+ common English words, and must not have been used before.

## The twist

A **banned letter** is shown big on screen, and no word may contain it. It rotates every 3 accepted words, so a perfect chain can die on one forbidden letter. Short words keep the chain alive; long words win the points. That tension is the whole game.

## Rules and scoring

- **Link:** each word starts with the last letter of the previous word.
- **Real words only:** the word must be in the built-in word list.
- **No repeats:** each word can be used once per game.
- **Banned letter:** the displayed letter is forbidden in every word; it changes every 3 accepted words.
- **Score:** word length × combo multiplier. A streak of valid words builds the combo up to ×5; one wrong word resets it to ×1.
- **Timer:** 90 seconds, with a countdown bar. When time runs out you see your final score, words linked, longest word, and best combo.

## Controls

Type a word on your keyboard and press **Enter** or the **Submit** button. Every guess gets instant feedback: green with the points earned, or red with the exact reason it failed.

## Play locally

Serve the `game/` folder and open `index.html`:

```sh
python3 -m http.server 8123 --directory game
```

Then open `http://localhost:8123/` in a desktop browser. No libraries, no network, no build step — plain HTML, CSS, and vanilla JavaScript.

Deterministic screenshot states: `?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=end&seed=1`.
