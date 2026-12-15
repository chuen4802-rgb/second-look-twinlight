// Rendering: the gallery wall, two framed paintings, markers, the
// collection list, menus and settlement panels. Scene art itself is
// painted once per scene into offscreen canvases (Original + Twin) and
// blitted each frame — that cache also feeds menu thumbnails and the
// loupe's magnified comparison, so all three always agree.

import { VIEW, PIC, PALETTE, FONT, DIFFICULTIES, DIFFICULTY_ORDER, RULES, formatClock, clamp } from './config.js';
import { rr, fillRR, circle, line, star } from './draw.js';
import { SCENES } from './scenes.js';
import { state, scene, remaining, timed, totalStars } from './state.js';
import { drawFrameEffects, drawFloaters } from './effects.js';
import { isMuted } from './audio.js';

const artCache = new Map();
export function sceneArt(index) {
  if (!artCache.has(index)) {
    const pair = [false, true].map((twin) => {
      const c = document.createElement('canvas');
      c.width = PIC.w; c.height = PIC.h;
      SCENES[index].draw(c.getContext('2d'), twin);
      return c;
    });
    artCache.set(index, pair);
  }
  return artCache.get(index);
}
export const frameOrigin = (frame) => ({ x: frame === 0 ? PIC.leftX : PIC.rightX, y: PIC.y });

/* ---------------- buttons (shared by render + input) ---------------- */
export function getButtons() {
  const buttons = [];
  if (state.mode === 'menu') {
    DIFFICULTY_ORDER.forEach((key, i) => {
      buttons.push({ id: `diff-${key}`, x: 452 + i * 132, y: 150, w: 120, h: 40, label: DIFFICULTIES[key].label, active: state.difficulty === key });
    });
    SCENES.forEach((s, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      buttons.push({ id: `scene-${i}`, x: 44 + col * 404, y: 214 + row * 222, w: 384, h: 204, card: i });
    });
    return buttons;
  }
  buttons.push({ id: 'mute', x: 1212, y: 16, w: 44, h: 40, label: isMuted() ? '✕♪' : '♪' });
  if (state.mode === 'playing' || state.mode === 'paused') {
    const defs = [
      ['hint', `Hint`, `${state.hintsLeft} left · H`],
      ['loupe', 'Loupe', 'hold / L'],
      ['pause', state.mode === 'paused' ? 'Resume' : 'Pause', 'P'],
      ['restart', 'Restart', 'R'],
      ['menu', 'Gallery', 'scenes'],
    ];
    defs.forEach(([id, label, sub], i) => {
      buttons.push({ id, x: 812 + i * 90, y: 578, w: 84, h: 58, label, sub, active: id === 'loupe' && (state.loupe.on || state.loupe.held) });
    });
  }
  if (state.mode === 'won') {
    const hasNext = state.sceneIndex < SCENES.length - 1;
    if (hasNext) buttons.push({ id: 'next', x: 470, y: 532, w: 160, h: 52, label: 'Next painting ›', primary: true });
    buttons.push({ id: 'restart', x: hasNext ? 646 : 470, y: 532, w: 140, h: 52, label: 'Replay' });
    buttons.push({ id: 'menu', x: hasNext ? 802 : 626, y: 532, w: 140, h: 52, label: 'Gallery' });
  }
  if (state.mode === 'lost') {
    buttons.push({ id: 'restart', x: 470, y: 532, w: 160, h: 52, label: 'Try again', primary: true });
    buttons.push({ id: 'menu', x: 646, y: 532, w: 140, h: 52, label: 'Gallery' });
  }
  if (state.mode === 'paused') {
    buttons.push({ id: 'pause', x: 520, y: 400, w: 240, h: 54, label: 'Resume', primary: true });
  }
  return buttons;
}

function drawButton(ctx, b, now) {
  const hover = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w &&
                state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
  ctx.save();
  if (b.card !== undefined) { drawSceneCard(ctx, b, hover); ctx.restore(); return; }
  const cooling = b.id === 'hint' && now < state.hintReadyAt;
  fillRR(ctx, b.x, b.y + 3, b.w, b.h, 12, 'rgba(90,70,40,0.35)');
  fillRR(ctx, b.x, b.y, b.w, b.h, 12,
    b.primary ? PALETTE.gold : b.active ? PALETTE.ink : hover ? '#fff8e8' : PALETTE.cream);
  ctx.strokeStyle = b.primary ? '#a87c2a' : PALETTE.gold;
  ctx.lineWidth = 2; rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
  if (cooling) {
    const t = 1 - (state.hintReadyAt - now) / RULES.hintCooldownMs;
    ctx.save(); rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.clip();
    ctx.fillStyle = 'rgba(31,122,140,0.28)';
    ctx.fillRect(b.x, b.y + b.h * (1 - t), b.w, b.h * t);
    ctx.restore();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = b.primary ? '#fff8e8' : b.active ? PALETTE.cream : PALETTE.ink;
  ctx.font = `700 ${b.w > 130 ? 19 : 16}px ${FONT.body}`;
  ctx.fillText(b.label, b.x + b.w / 2, b.y + (b.sub ? b.h / 2 - 10 : b.h / 2 + 1));
  if (b.sub) {
    ctx.font = `500 12px ${FONT.body}`;
    ctx.fillStyle = b.active ? '#d9c49c' : '#8a7a5c';
    ctx.fillText(b.sub, b.x + b.w / 2, b.y + b.h / 2 + 15);
  }
  ctx.restore();
}

function drawSceneCard(ctx, b, hover) {
  const s = SCENES[b.card];
  const locked = b.card >= state.save.unlocked;
  const best = state.save.best[s.id];
  fillRR(ctx, b.x, b.y + 4, b.w, b.h, 14, 'rgba(90,70,40,0.4)');
  fillRR(ctx, b.x, b.y, b.w, b.h, 14, PALETTE.cream);
  ctx.strokeStyle = hover && !locked ? PALETTE.goldBright : PALETTE.gold;
  ctx.lineWidth = hover && !locked ? 3.5 : 2;
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  ctx.save();
  rr(ctx, b.x + 10, b.y + 10, b.w - 20, 128, 8); ctx.clip();
  ctx.drawImage(sceneArt(b.card)[1], 0, 62, PIC.w, 198, b.x + 10, b.y + 10, b.w - 20, 128);
  if (locked) { ctx.fillStyle = 'rgba(29,42,68,0.62)'; ctx.fillRect(b.x + 10, b.y + 10, b.w - 20, 128); }
  ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 20px ${FONT.display}`;
  ctx.fillText(`${b.card + 1}. ${s.title}`, b.x + 16, b.y + 160);
  ctx.font = `500 14px ${FONT.body}`;
  ctx.fillStyle = '#8a7a5c';
  ctx.fillText(locked ? 'Finish the painting before this one' : `${s.diffs.length} differences · ${s.subtitle}`, b.x + 16, b.y + 186);
  if (locked) {
    ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.cream;
    ctx.font = `700 30px ${FONT.body}`;
    ctx.fillText('🔒', b.x + b.w / 2, b.y + 74);
  } else if (best) {
    for (let i = 0; i < 3; i++) {
      star(ctx, b.x + b.w - 76 + i * 26, b.y + 160, 11, i < best.stars ? PALETTE.goldBright : '#d9cdb2');
    }
  }
}

/* ---------------- gallery chrome ---------------- */
function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#f0e4c9'); g.addColorStop(0.7, '#e9dcC4'); g.addColorStop(1, '#ddc9a2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(160,130,84,0.13)';
  for (let x = 0; x < VIEW.w; x += 64) ctx.fillRect(x, 0, 2, VIEW.h);   // wall panels
  const v = ctx.createRadialGradient(640, 340, 320, 640, 340, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,64,30,0.18)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function drawHeader(ctx, now) {
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 34px ${FONT.display}`;
  ctx.fillText('Second Look', 28, 36);
  ctx.font = `italic 600 17px ${FONT.display}`;
  ctx.fillStyle = '#8a6a35';
  ctx.fillText('— The Twinlight Gallery', 28, 68);
  ctx.font = `600 15px ${FONT.body}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`${state.sceneIndex + 1} / ${SCENES.length} · ${scene().title}`, 28, 92);

  // The counter is the loudest thing on the wall: what is left to find.
  const left = remaining();
  const pulse = 1 + Math.sin(now / 420) * 0.012;
  ctx.save();
  ctx.translate(640, 52); ctx.scale(pulse, pulse);
  fillRR(ctx, -148, -40, 296, 80, 40, PALETTE.ink);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
  rr(ctx, -148, -40, 296, 80, 40); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = `800 52px ${FONT.display}`;
  ctx.fillText(String(left), -52, 3);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 25px ${FONT.body}`;
  ctx.fillText(left === 1 ? 'TO FIND' : 'TO FIND', 52, 3);
  ctx.restore();
  // progress dots under the counter
  const total = scene().diffs.length;
  for (let i = 0; i < total; i++) {
    const x = 640 + (i - (total - 1) / 2) * 22;
    circle(ctx, x, 102, 6, i < state.found.size ? PALETTE.gold : 'rgba(120,100,64,0.35)');
    if (i < state.found.size) { ctx.strokeStyle = '#a87c2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, 102, 6, 0, Math.PI * 2); ctx.stroke(); }
  }

  // clock + score, right side
  ctx.textAlign = 'right';
  const danger = timed() && state.timeLeft <= 10.5 && state.mode === 'playing';
  ctx.save();
  if (danger) { const s = 1 + Math.sin(now / 90) * 0.07; ctx.translate(1150, 38); ctx.scale(s, s); ctx.translate(-1150, -38); }
  ctx.fillStyle = danger ? PALETTE.red : PALETTE.ink;
  ctx.font = `800 40px ${FONT.body}`;
  ctx.fillText(timed() ? formatClock(state.timeLeft) : '∞', 1150, 38);
  ctx.restore();
  ctx.font = `600 14px ${FONT.body}`; ctx.fillStyle = '#8a7a5c';
  ctx.fillText(timed() ? 'time left' : 'relaxed — no clock', 1150, 66);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 24px ${FONT.body}`;
  ctx.fillText(`${state.score.toLocaleString()} pts`, 1150, 92);
  if (state.combo > 1) {
    ctx.fillStyle = '#c0392b';
    ctx.font = `800 17px ${FONT.body}`;
    ctx.textAlign = 'left';
    ctx.fillText(`combo ×${Math.min(1 + (state.combo - 1) * RULES.comboStep, RULES.comboMax)}`, 1162, 92);
  }
}

function drawPicture(ctx, frame, now) {
  const o = frameOrigin(frame);
  // frame + mat + art
  fillRR(ctx, o.x - 10, o.y - 10, PIC.w + 20, PIC.h + 20, 10, 'rgba(90,64,30,0.35)');
  fillRR(ctx, o.x - 12, o.y - 14, PIC.w + 24, PIC.h + 24, 10, '#8a6a35');
  fillRR(ctx, o.x - 6, o.y - 8, PIC.w + 12, PIC.h + 12, 7, PALETTE.gold);
  ctx.save();
  rr(ctx, o.x, o.y, PIC.w, PIC.h, 4); ctx.clip();
  ctx.drawImage(sceneArt(state.sceneIndex)[frame], o.x, o.y);
  ctx.translate(o.x, o.y);
  // found markers: gold ring on both paintings, with a tick badge
  for (const i of state.found) {
    const d = scene().diffs[i];
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,248,232,0.95)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.goldBright; ctx.lineWidth = 3.4; ctx.stroke();
    const bx = d.x + d.r * 0.58, by = d.y - d.r * 0.58;
    circle(ctx, bx, by, 11, PALETTE.green);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5); ctx.stroke();
  }
  drawFrameEffects(ctx, frame, now);
  // keyboard crosshair, mirrored on both paintings
  if (state.crosshair.active && state.mode === 'playing') {
    const { x, y } = state.crosshair;
    ctx.strokeStyle = 'rgba(29,42,68,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = PALETTE.goldBright;
    line(ctx, x - 26, y, x - 8, y, PALETTE.goldBright, 3);
    line(ctx, x + 8, y, x + 26, y, PALETTE.goldBright, 3);
    line(ctx, x, y - 26, x, y - 8, PALETTE.goldBright, 3);
    line(ctx, x, y + 8, x, y + 26, PALETTE.goldBright, 3);
    circle(ctx, x, y, 2.6, PALETTE.red);
  }
  ctx.restore();
  // brass nameplate
  const label = frame === 0 ? 'ORIGINAL' : 'THE TWIN';
  ctx.font = `800 15px ${FONT.body}`;
  const w = ctx.measureText(label).width + 36;
  fillRR(ctx, o.x + PIC.w / 2 - w / 2, o.y - 24, w, 28, 8, PALETTE.ink);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  rr(ctx, o.x + PIC.w / 2 - w / 2, o.y - 24, w, 28, 8); ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, o.x + PIC.w / 2, o.y - 9);
}

function drawFooter(ctx, now) {
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 16px ${FONT.display}`;
  ctx.fillText('Collection', 28, 580);
  ctx.font = `500 13px ${FONT.body}`; ctx.fillStyle = '#8a7a5c';
  ctx.fillText(state.found.size === 0 ? 'found differences are catalogued here' : `${state.found.size} of ${scene().diffs.length} catalogued`, 118, 580);
  // chips of found names, wrapping over two rows
  let x = 28, y = 610;
  ctx.font = `600 14.5px ${FONT.body}`;
  for (const i of state.found) {
    const label = `✓ ${scene().diffs[i].name}`;
    const w = ctx.measureText(label).width + 24;
    if (x + w > 792) { x = 28; y += 36; }
    fillRR(ctx, x, y - 14, w, 28, 14, 'rgba(46,125,91,0.16)');
    ctx.strokeStyle = 'rgba(46,125,91,0.55)'; ctx.lineWidth = 1.6;
    rr(ctx, x, y - 14, w, 28, 14); ctx.stroke();
    ctx.fillStyle = '#1f5c40';
    ctx.fillText(label, x + 12, y + 1);
    x += w + 9;
  }
  for (let i = state.found.size; i < scene().diffs.length; i++) {
    const w = 44;
    if (x + w > 792) { x = 28; y += 36; }
    fillRR(ctx, x, y - 14, w, 28, 14, 'rgba(120,100,64,0.12)');
    ctx.strokeStyle = 'rgba(120,100,64,0.4)'; ctx.setLineDash([4, 4]);
    rr(ctx, x, y - 14, w, 28, 14); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#a08a64'; ctx.textAlign = 'center';
    ctx.fillText('?', x + w / 2, y + 1);
    ctx.textAlign = 'left';
    x += w + 9;
  }
  ctx.font = `500 13.5px ${FONT.body}`; ctx.fillStyle = '#8a7a5c';
  ctx.fillText('Click either painting · hold mouse = loupe', 812, 656);
  ctx.fillText('H hint · L loupe · arrows + Enter · P pause · R restart', 812, 680);
  if (state.mistakes > 0) {
    ctx.fillStyle = PALETTE.red; ctx.font = `700 14px ${FONT.body}`;
    ctx.fillText(`${state.mistakes} misclick${state.mistakes > 1 ? 's' : ''}`, 28, 700);
  }
  void now;
}

function drawLoupe(ctx) {
  if (!(state.loupe.on || state.loupe.held) || state.mode !== 'playing') return;
  const { x, y } = state.loupe;
  const R = RULES.loupeRadius, zoom = RULES.loupeZoom;
  const src = (2 * R) / zoom;
  // The comparison pair floats above the inspected spot, clamped on-screen.
  const cy = clamp(PIC.y + y - R - 26, R + 64, 560);
  const cx = clamp(640 + (x - 280) * 0.55, 2 * R + 30, VIEW.w - 2 * R - 30);
  const art = sceneArt(state.sceneIndex);
  [0, 1].forEach((frame) => {
    const px = cx + (frame === 0 ? -R - 8 : R + 8);
    ctx.save();
    ctx.beginPath(); ctx.arc(px, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = PALETTE.cream; ctx.fillRect(px - R, cy - R, 2 * R, 2 * R);
    ctx.drawImage(art[frame], clamp(x - src / 2, 0, PIC.w - src), clamp(y - src / 2, 0, PIC.h - src),
      src, src, px - R, cy - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.beginPath(); ctx.arc(px, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, cy, R - 4, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, px - 12, cy, px + 12, cy, 'rgba(192,57,43,0.75)', 2);
    line(ctx, px, cy - 12, px, cy + 12, 'rgba(192,57,43,0.75)', 2);
    ctx.font = `800 13px ${FONT.body}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const label = frame === 0 ? 'ORIGINAL' : 'THE TWIN';
    const w = ctx.measureText(label).width + 22;
    fillRR(ctx, px - w / 2, cy + R - 14, w, 24, 8, PALETTE.ink);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillText(label, px, cy + R - 1);
  });
  ctx.font = `700 14px ${FONT.body}`; ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('loupe — same spot, both paintings', cx, cy - R - 16);
}

function drawToast(ctx, now) {
  if (!state.message || now > state.messageUntil) return;
  const fade = clamp((state.messageUntil - now) / 400, 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.font = `italic 600 19px ${FONT.display}`;
  const w = ctx.measureText(state.message).width + 44;
  fillRR(ctx, 640 - w / 2, 542, w, 36, 18, 'rgba(29,42,68,0.92)');
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1.8;
  rr(ctx, 640 - w / 2, 542, w, 36, 18); ctx.stroke();
  ctx.fillStyle = PALETTE.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 640, 561);
  ctx.restore();
}

function drawMenu(ctx) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 58px ${FONT.display}`;
  ctx.fillText('Second Look', 640, 62);
  ctx.font = `italic 600 24px ${FONT.display}`;
  ctx.fillStyle = '#8a6a35';
  ctx.fillText('— The Twinlight Gallery —', 640, 108);
  ctx.font = `500 16.5px ${FONT.body}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Six paintings hang twice. Find every quiet change between the Original and its Twin.', 640, 134);
  if (totalStars() > 0) {
    ctx.font = `700 15px ${FONT.body}`; ctx.fillStyle = '#a87c2a';
    ctx.fillText(`★ ${totalStars()} / ${SCENES.length * 3} stars collected`, 1080, 62);
  }
}

function drawSettlement(ctx, now) {
  ctx.fillStyle = 'rgba(29,42,68,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const r = state.result;
  const px = 360, py = 104, pw = 560, ph = 500;
  fillRR(ctx, px, py + 6, pw, ph, 20, 'rgba(60,44,20,0.45)');
  fillRR(ctx, px, py, pw, ph, 20, PALETTE.cream);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
  rr(ctx, px, py, pw, ph, 20); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 40px ${FONT.display}`;
  const title = !r.won ? 'The lights dim…' : r.allDone ? 'The gallery is yours' : 'Painting complete';
  ctx.fillText(title, 640, py + 52);
  ctx.font = `italic 600 18px ${FONT.display}`; ctx.fillStyle = '#8a6a35';
  ctx.fillText(r.won
    ? (r.allDone ? 'All six twins, every difference catalogued.' : `${scene().title} — every difference found.`)
    : `${r.left} difference${r.left > 1 ? 's' : ''} stayed hidden in ${scene().title}.`, 640, py + 90);
  if (r.won) {
    for (let i = 0; i < 3; i++) {
      const bob = Math.sin(now / 300 + i) * 3;
      star(ctx, 640 + (i - 1) * 74, py + 148 + bob, 30, i < r.stars ? PALETTE.goldBright : '#ddd0b4');
      ctx.beginPath();
      // outline pass for empty stars
      if (i >= r.stars) { ctx.strokeStyle = '#c9b98f'; ctx.lineWidth = 2; }
    }
  }
  const rows = [
    ['Score', `${r.score.toLocaleString()} pts`],
    ...(r.won && r.timeBonus ? [['Time bonus', `+${r.timeBonus}`]] : []),
    ['Time', formatClock(r.elapsed)],
    ['Misclicks', String(r.mistakes)],
    ['Hints used', String(r.hintsUsed)],
    ['Best combo', `×${Math.min(1 + Math.max(0, r.bestCombo - 1) * RULES.comboStep, RULES.comboMax)}`],
  ];
  ctx.font = `600 19px ${FONT.body}`;
  rows.forEach(([k, v], i) => {
    const y = py + 204 + i * 34;
    ctx.textAlign = 'left'; ctx.fillStyle = '#8a7a5c';
    ctx.fillText(k, px + 90, y);
    ctx.textAlign = 'right'; ctx.fillStyle = PALETTE.ink;
    ctx.fillText(v, px + pw - 90, y);
    ctx.strokeStyle = 'rgba(160,130,84,0.3)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(px + 90, y + 17); ctx.lineTo(px + pw - 90, y + 17); ctx.stroke();
  });
  const best = state.save.best[scene().id];
  if (best) {
    ctx.textAlign = 'center';
    ctx.font = `600 15px ${FONT.body}`; ctx.fillStyle = '#a87c2a';
    ctx.fillText(`Best on this painting: ${best.score.toLocaleString()} pts`, 640, py + 204 + rows.length * 34 + 6);
  }
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(29,42,68,0.5)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 52px ${FONT.display}`;
  ctx.fillText('Paused', 640, 320);
  ctx.font = `italic 600 19px ${FONT.display}`;
  ctx.fillStyle = '#d9c49c';
  ctx.fillText('The twins wait patiently.', 640, 362);
}

export function render(ctx, now) {
  drawWall(ctx);
  if (state.mode === 'menu') {
    drawMenu(ctx);
  } else {
    drawHeader(ctx, now);
    drawPicture(ctx, 0, now);
    drawPicture(ctx, 1, now);
    drawFooter(ctx, now);
    drawFloaters(ctx, [frameOrigin(0), frameOrigin(1)]);
    drawLoupe(ctx);
    drawToast(ctx, now);
    if (state.mode === 'won' || state.mode === 'lost') drawSettlement(ctx, now);
    if (state.mode === 'paused') drawPaused(ctx);
  }
  for (const b of getButtons()) drawButton(ctx, b, now);
}
