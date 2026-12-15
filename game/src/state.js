// Game state and rules: scoring, combo, hints, the clock, unlocks and
// best records in localStorage. Rendering reads this; input mutates it
// only through the functions here, so the rules live in one place.

import { DIFFICULTIES, RULES, STORAGE_KEY, clamp } from './config.js';
import { SCENES } from './scenes.js';
import { clearEffects, celebrateFind, wrongCross, showHintPulse } from './effects.js';
import { sfxFind, sfxWrong, sfxHint, sfxWin, sfxLose } from './audio.js';

export const state = {
  mode: 'menu',            // menu | playing | paused | won | lost
  sceneIndex: 0,
  difficulty: 'classic',
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  elapsed: 0,
  hintReadyAt: 0,
  lastTickSecond: -1,
  message: '',
  messageUntil: 0,
  crosshair: { x: 280, y: 210, active: false },
  loupe: { on: false, held: false, x: 280, y: 210, frame: 0 },
  mouse: { x: -100, y: -100, frame: -1 },
  shot: null,              // screenshot mode name, freezes the clock
  save: loadSave(),
  result: null,            // filled on win/lose for the settlement panel
};

export function scene() { return SCENES[state.sceneIndex]; }
export function remaining() { return scene().diffs.length - state.found.size; }
export function difficulty() { return DIFFICULTIES[state.difficulty]; }
export function timed() { return difficulty().timeScale > 0; }

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { unlocked: clamp(parsed.unlocked ?? 1, 1, SCENES.length), best: parsed.best ?? {} };
      }
    }
  } catch { /* private mode etc: play without saving */ }
  return { unlocked: 1, best: {} };
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save)); } catch { /* ignore */ }
}

export function say(text, now, ms = 2600) {
  state.message = text;
  state.messageUntil = now + ms;
}

export function startScene(index, now = performance.now()) {
  state.sceneIndex = clamp(index, 0, SCENES.length - 1);
  const diff = difficulty();
  state.found = new Set();
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintsLeft = diff.hints;
  state.elapsed = 0;
  state.timeLeft = timed() ? Math.round(scene().time * diff.timeScale) : 0;
  state.lastTickSecond = -1;
  state.hintReadyAt = 0;
  state.result = null;
  state.crosshair = { x: 280, y: 210, active: false };
  state.loupe.on = false; state.loupe.held = false;
  clearEffects();
  state.mode = 'playing';
  say(`${scene().title} — find ${scene().diffs.length} differences`, now, 3200);
}

// A guess at picture-local (x, y) on either frame. Returns what happened
// so input can react; sound and celebration are fired from here.
export function guess(x, y, frame, now = performance.now()) {
  if (state.mode !== 'playing') return 'ignored';
  const scale = difficulty().radiusScale;
  let best = -1, bestDist = Infinity;
  scene().diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * scale + 6 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best === -1) {
    state.mistakes++;
    state.combo = 0;
    if (timed()) state.timeLeft = Math.max(0, state.timeLeft - RULES.wrongPenaltySeconds);
    wrongCross(frame, x, y);
    sfxWrong();
    say(timed() ? `Not there — minus ${RULES.wrongPenaltySeconds} seconds` : 'Not there — keep looking', now, 1800);
    if (timed() && state.timeLeft <= 0) lose(now);
    return 'wrong';
  }
  const d = scene().diffs[best];
  state.found.add(best);
  state.combo++;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const multiplier = Math.min(1 + (state.combo - 1) * RULES.comboStep, RULES.comboMax);
  const gained = Math.round(RULES.baseFindScore * multiplier * difficulty().scoreScale);
  state.score += gained;
  celebrateFind(d.x, d.y, d.r, d.name, `+${gained}${state.combo > 1 ? `  ×${multiplier}` : ''}`);
  sfxFind(state.combo);
  if (remaining() === 0) win(now);
  else say(`${d.name} — ${remaining()} to find`, now, 2200);
  return 'found';
}

export function useHint(now = performance.now()) {
  if (state.mode !== 'playing') return false;
  if (state.hintsLeft <= 0) { say('No hints left in this painting', now); return false; }
  if (now < state.hintReadyAt) {
    say(`Hint recharging — ${Math.ceil((state.hintReadyAt - now) / 1000)}s`, now, 1400);
    return false;
  }
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return false;
  const d = scene().diffs[open[Math.floor(Math.random() * open.length)]];
  // The halo is centred near, never exactly on, the difference.
  const jitter = () => (Math.random() - 0.5) * 46;
  showHintPulse(clamp(d.x + jitter(), 40, 520), clamp(d.y + jitter(), 40, 380), 74, now);
  state.hintsLeft--;
  state.hintsUsed++;
  state.hintReadyAt = now + RULES.hintCooldownMs;
  state.score = Math.max(0, state.score - RULES.hintScoreCost);
  state.combo = 0;
  sfxHint();
  say('Somewhere inside the teal halo…', now, 2400);
  return true;
}

export function starsFor() {
  // Three stars wants a clean eye: few mistakes, no hints, time to spare.
  let stars = 3;
  if (state.mistakes >= 3 || state.hintsUsed >= 2) stars = 2;
  if (state.mistakes >= 7 || state.hintsUsed >= 3) stars = 1;
  if (timed() && state.timeLeft < scene().time * 0.12 && stars === 3) stars = 2;
  return Math.max(1, stars);
}

function win(now) {
  const timeBonus = timed() ? Math.round(state.timeLeft) * 10 : 0;
  state.score += timeBonus;
  const stars = starsFor();
  state.result = {
    won: true, stars, score: state.score, timeBonus,
    elapsed: state.elapsed, mistakes: state.mistakes,
    hintsUsed: state.hintsUsed, bestCombo: state.bestCombo,
    allDone: state.sceneIndex === SCENES.length - 1,
  };
  const id = scene().id;
  const prev = state.save.best[id];
  if (!prev || state.score > prev.score) state.save.best[id] = { score: state.score, stars };
  state.save.unlocked = Math.max(state.save.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  persist();
  state.mode = 'won';
  sfxWin();
  say('Every difference found', now, 4000);
}

function lose(now) {
  state.result = {
    won: false, stars: 0, score: state.score, timeBonus: 0,
    elapsed: state.elapsed, mistakes: state.mistakes,
    hintsUsed: state.hintsUsed, bestCombo: state.bestCombo,
    left: remaining(),
  };
  state.mode = 'lost';
  sfxLose();
  say('The gallery lights dim…', now, 4000);
}

// Advance the clock. Returns 'tick' when the last-ten-seconds tick is due.
export function tick(dt, now = performance.now()) {
  if (state.mode !== 'playing' || state.shot) return null;
  state.elapsed += dt;
  if (!timed()) return null;
  state.timeLeft -= dt;
  const whole = Math.ceil(state.timeLeft);
  if (state.timeLeft <= 10.5 && whole !== state.lastTickSecond && whole > 0) {
    state.lastTickSecond = whole;
    return 'tick';
  }
  if (state.timeLeft <= 0) { state.timeLeft = 0; lose(now); }
  return null;
}

export function totalStars() {
  return SCENES.reduce((sum, s) => sum + (state.save.best[s.id]?.stars ?? 0), 0);
}
