// Boot and main loop. One canvas, requestAnimationFrame, delta-time
// updates; the clock, effects and the last-ten-seconds tick all advance
// here so rendering stays a pure function of state + time.

import { VIEW } from './config.js';
import { state, tick } from './state.js';
import { render, sceneArt } from './render.js';
import { attachInput } from './input.js';
import { updateEffects } from './effects.js';
import { applyShot } from './shots.js';
import { sfxTick } from './audio.js';
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

// Pre-paint every painting up front: menu thumbnails and scene switches
// then never hitch, and the loupe always has art to magnify.
for (let i = 0; i < SCENES.length; i++) sceneArt(i);

attachInput(canvas);

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (tick(dt, now) === 'tick') sfxTick(state.timeLeft <= 5.5);
  updateEffects(dt);
  render(ctx, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
