// Input: mouse, keyboard and the loupe. A quick click is a guess; holding
// the mouse down (or pressing L) raises the loupe, which shows the same
// spot of both paintings side by side, magnified. Arrow keys move a
// crosshair that is mirrored on both frames; Enter guesses there.

import { PIC, RULES, clamp } from './config.js';
import { state, startScene, guess, useHint, scene } from './state.js';
import { getButtons, frameOrigin } from './render.js';
import { ensureAudio, setMuted, isMuted, sfxClick, sfxLoupe, startAmbience } from './audio.js';
import { SCENES } from './scenes.js';

let holdTimer = null;
let downAt = null;

function toLocal(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x, y };
}

function frameAt(x, y) {
  for (const frame of [0, 1]) {
    const o = frameOrigin(frame);
    if (x >= o.x && x <= o.x + PIC.w && y >= o.y && y <= o.y + PIC.h) {
      return { frame, lx: x - o.x, ly: y - o.y };
    }
  }
  return null;
}

export function handleButton(id) {
  ensureAudio(); startAmbience();
  if (id.startsWith('diff-')) { state.difficulty = id.slice(5); sfxClick(); return; }
  if (id.startsWith('scene-')) {
    const index = Number(id.slice(6));
    if (index < state.save.unlocked) { startScene(index); sfxClick(); }
    return;
  }
  switch (id) {
    case 'hint': useHint(); break;
    case 'loupe':
      state.loupe.on = !state.loupe.on;
      if (state.loupe.on) sfxLoupe();
      break;
    case 'pause':
      if (state.mode === 'playing') state.mode = 'paused';
      else if (state.mode === 'paused') state.mode = 'playing';
      sfxClick();
      break;
    case 'restart': startScene(state.sceneIndex); sfxClick(); break;
    case 'next': startScene(Math.min(SCENES.length - 1, state.sceneIndex + 1)); sfxClick(); break;
    case 'menu': state.mode = 'menu'; sfxClick(); break;
    case 'mute': setMuted(!isMuted()); break;
  }
}

export function attachInput(canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toLocal(canvas, event);
    state.mouse.x = x; state.mouse.y = y;
    const hit = frameAt(x, y);
    state.mouse.frame = hit ? hit.frame : -1;
    if (hit) {
      state.loupe.x = hit.lx; state.loupe.y = hit.ly; state.loupe.frame = hit.frame;
      if (state.loupe.on || state.loupe.held) state.crosshair.active = false;
    }
    canvas.style.cursor = hit && state.mode === 'playing' ? 'crosshair' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio(); startAmbience();
    const { x, y } = toLocal(canvas, event);
    const button = getButtons().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (button) { handleButton(button.id); return; }
    if (state.mode !== 'playing') return;
    const hit = frameAt(x, y);
    if (!hit) return;
    downAt = { ...hit, at: performance.now() };
    state.loupe.x = hit.lx; state.loupe.y = hit.ly; state.loupe.frame = hit.frame;
    // Holding still raises the loupe instead of guessing.
    holdTimer = setTimeout(() => {
      if (downAt) { state.loupe.held = true; sfxLoupe(); }
    }, 260);
  });

  const release = (event) => {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    if (!downAt) return;
    const wasHeld = state.loupe.held;
    state.loupe.held = false;
    const { x, y } = toLocal(canvas, event);
    const hit = frameAt(x, y);
    downAt = null;
    if (wasHeld || state.mode !== 'playing' || !hit) return;
    state.crosshair.active = false;
    guess(hit.lx, hit.ly, hit.frame);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', () => {
    if (holdTimer) clearTimeout(holdTimer);
    state.loupe.held = false;
    downAt = null;
    state.mouse.x = -100; state.mouse.y = -100;
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    ensureAudio();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === 'm') { setMuted(!isMuted()); return; }
    if (state.mode === 'menu') {
      const n = Number(key);
      if (n >= 1 && n <= SCENES.length && n - 1 < state.save.unlocked) { startAmbience(); startScene(n - 1); }
      return;
    }
    if (key === 'p' || key === 'escape') { handleButton('pause'); return; }
    if (key === 'r') { startScene(state.sceneIndex); return; }
    if (state.mode !== 'playing') {
      if (key === 'enter' && state.mode === 'won' && state.sceneIndex < SCENES.length - 1) handleButton('next');
      return;
    }
    const step = event.shiftKey ? RULES.crosshairStepFast : RULES.crosshairStep;
    const c = state.crosshair;
    if (key.startsWith('arrow')) {
      c.active = true;
      if (key === 'arrowleft') c.x -= step;
      if (key === 'arrowright') c.x += step;
      if (key === 'arrowup') c.y -= step;
      if (key === 'arrowdown') c.y += step;
      c.x = clamp(c.x, 8, PIC.w - 8);
      c.y = clamp(c.y, 8, PIC.h - 8);
      state.loupe.x = c.x; state.loupe.y = c.y;
    } else if (key === 'enter' || key === ' ') {
      c.active = true;
      guess(c.x, c.y, 0);
    } else if (key === 'h') {
      useHint();
    } else if (key === 'l') {
      state.loupe.on = !state.loupe.on;
      if (state.loupe.on) { state.loupe.x = c.x; state.loupe.y = c.y; sfxLoupe(); }
    } else {
      const n = Number(key);
      if (n >= 1 && n <= SCENES.length && n - 1 < state.save.unlocked) startScene(n - 1);
    }
    void scene;
  });
}
