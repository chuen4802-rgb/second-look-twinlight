// Deterministic screenshot states (?shot=cover|play|hint|win).
// Each one freezes the clock and pre-places markers, score and messages so
// the four hand-in screenshots always show the same honest moment of play:
// the twin paintings side by side, found differences ringed, and the
// remaining counter doing its loud job in the header.

import { state, startScene } from './state.js';
import { showHintPulse, clearEffects } from './effects.js';

export function applyShot(name) {
  const now = performance.now();
  state.shot = name;
  state.save.unlocked = 6; // screenshots may visit any painting
  if (name === 'cover') {
    startScene(0, now);
    state.found = new Set([0, 3, 6]);          // sun, lighthouse band, buoy
    state.score = 1450; state.combo = 2; state.bestCombo = 2;
    state.timeLeft = 102; state.elapsed = 48; state.hintsLeft = 3;
    state.message = 'the channel buoy — 6 to find';
    state.messageUntil = now + 60000;
  } else if (name === 'play') {
    startScene(1, now);
    state.found = new Set([0, 3, 4, 7]);       // lantern, awning, apple, cat
    state.score = 1980; state.combo = 3; state.bestCombo = 3;
    state.timeLeft = 96; state.elapsed = 69; state.hintsLeft = 2;
    state.mistakes = 1;
    state.message = 'the market cat — 4 to find';
    state.messageUntil = now + 60000;
  } else if (name === 'hint') {
    startScene(3, now);
    state.found = new Set([0, 1, 7]);          // teapot, cherry, butterfly
    state.score = 1240; state.combo = 0;
    state.timeLeft = 118; state.elapsed = 62; state.hintsLeft = 2; state.hintsUsed = 1;
    // Halo near the missing cup; loupe inspecting the apple tree.
    showHintPulse(228, 278, 74, now - 700, true);
    state.loupe.on = true;
    state.loupe.x = 96; state.loupe.y = 214; state.loupe.frame = 0;
    state.message = 'Somewhere inside the teal halo…';
    state.messageUntil = now + 60000;
  } else if (name === 'win') {
    startScene(2, now);
    state.found = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.score = 3410; state.combo = 5; state.bestCombo = 5;
    state.timeLeft = 74; state.elapsed = 101; state.hintsLeft = 3;
    state.result = {
      won: true, stars: 3, score: 3410, timeBonus: 740,
      elapsed: 101, mistakes: 1, hintsUsed: 0, bestCombo: 5, allDone: false,
    };
    state.save.best.observatory = { score: 3410, stars: 3 };
    state.mode = 'won';
    state.message = '';
  } else if (/^scene[1-6]$/.test(name)) {
    // Preview any painting mid-game: ?shot=scene5 and friends.
    startScene(Number(name.slice(5)) - 1, now);
    state.found = new Set([0, 1, 2]);
    state.score = 1100; state.timeLeft = 100; state.elapsed = 55;
    state.message = '';
  } else {
    state.shot = null;
    return false;
  }
  if (name !== 'hint') clearEffects();
  state.shot = name;
  return true;
}
