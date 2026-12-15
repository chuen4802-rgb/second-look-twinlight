// Shared painting primitives. Every scene is built from these small pieces so
// the six pictures read as one storybook: soft gradients, thin ink outlines,
// gentle shadows. All coordinates are scene-local (560x420).

import { PALETTE } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

export function sky(ctx, stops, h = 420) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 560, h);
}

export function sun(ctx, x, y, r, core = '#ffd873', glow = 'rgba(255,196,86,0.35)') {
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.1);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,196,86,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 3.1, y - r * 3.1, r * 6.2, r * 6.2);
  circle(ctx, x, y, r, core);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(180,120,40,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}

export function moon(ctx, x, y, r, bite = '#16233f') {
  circle(ctx, x, y, r, '#f4ead0');
  circle(ctx, x + r * 0.45, y - r * 0.25, r * 0.85, bite);
  circle(ctx, x - r * 0.35, y + r * 0.3, r * 0.12, 'rgba(190,170,130,0.5)');
}

export function cloud(ctx, x, y, s, color = 'rgba(255,252,244,0.92)') {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-27, 5, 19], [8, -11, 20]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  rr(ctx, x - 44 * s, y - 2 * s, 90 * s, 20 * s, 10 * s); ctx.fill();
}

export function star(ctx, x, y, r, color = '#ffe9a8') {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

export function bird(ctx, x, y, s, color = '#2c3e5e') {
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y);
  ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y);
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; ctx.stroke();
}

export function pine(ctx, x, y, s, dark = '#27594a', light = '#35755f') {
  fillRR(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 3 * s, '#6b4a2f');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s, bot = y - (30 - i * 4) * s - i * 22 * s;
    poly(ctx, [[x - w / 2, bot], [x + w / 2, bot], [x, top]], i % 2 ? light : dark);
  }
}

export function leafTree(ctx, x, y, s, greens = ['#4d8a52', '#5fa364', '#3e7a48']) {
  fillRR(ctx, x - 5 * s, y - 52 * s, 10 * s, 54 * s, 4 * s, '#7a5636');
  const blobs = [[0, -86, 40], [-34, -64, 30], [34, -64, 30], [-14, -104, 28], [18, -100, 26]];
  blobs.forEach(([dx, dy, r], i) => circle(ctx, x + dx * s, y + dy * s, r * s, greens[i % greens.length]));
}

export function lantern(ctx, x, y, s, color = '#e2543e', lit = true) {
  line(ctx, x, y - 26 * s, x, y - 12 * s, '#5a4632', 2 * s);
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 34 * s);
    g.addColorStop(0, 'rgba(255,190,90,0.5)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 34 * s, y - 34 * s, 68 * s, 68 * s);
  }
  ellipse(ctx, x, y, 13 * s, 16 * s, color);
  ctx.strokeStyle = 'rgba(90,40,20,0.45)'; ctx.lineWidth = 1.4 * s;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(13 * k) * s + 0.1, 16 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  fillRR(ctx, x - 6 * s, y - 19 * s, 12 * s, 5 * s, 2 * s, '#8a6a35');
  line(ctx, x, y + 16 * s, x, y + 26 * s, '#c99a3c', 2.4 * s);
}

export function flag(ctx, x, y, s, color, flip = 1) {
  line(ctx, x, y, x, y + 44 * s, '#6b5136', 3 * s);
  ctx.beginPath();
  ctx.moveTo(x, y + 2 * s);
  ctx.quadraticCurveTo(x + 20 * s * flip, y - 3 * s, x + 38 * s * flip, y + 6 * s);
  ctx.quadraticCurveTo(x + 20 * s * flip, y + 13 * s, x, y + 18 * s);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

export function bunting(ctx, x1, y1, x2, y2, colors, count = 9, sag = 26) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(70,54,34,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(ctx, [[px - 9, py], [px + 9, py], [px, py + 20]], colors[i % colors.length]);
  }
}

export function cat(ctx, x, y, s, fur = '#3a3f4a', belly = '#f2e8d8') {
  ellipse(ctx, x, y, 20 * s, 13 * s, fur);                       // body
  circle(ctx, x + 19 * s, y - 11 * s, 11 * s, fur);              // head
  poly(ctx, [[x + 11 * s, y - 19 * s], [x + 15 * s, y - 30 * s], [x + 19 * s, y - 19 * s]], fur);
  poly(ctx, [[x + 21 * s, y - 20 * s], [x + 27 * s, y - 29 * s], [x + 29 * s, y - 17 * s]], fur);
  ellipse(ctx, x + 6 * s, y + 5 * s, 9 * s, 5.5 * s, belly);
  ctx.beginPath();                                              // tail curl
  ctx.moveTo(x - 19 * s, y + 2 * s);
  ctx.quadraticCurveTo(x - 34 * s, y - 4 * s, x - 30 * s, y - 20 * s);
  ctx.strokeStyle = fur; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; ctx.stroke();
  circle(ctx, x + 23 * s, y - 12 * s, 1.8 * s, '#ffd873');       // eye
}

export function flower(ctx, x, y, s, petal = '#e88bb0', center = '#ffd166') {
  line(ctx, x, y, x, y + 22 * s, '#4d8a52', 2.4 * s);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 5.5 * s, petal);
  }
  circle(ctx, x, y, 4 * s, center);
}

export function butterfly(ctx, x, y, s, color = '#7b6fd0') {
  ellipse(ctx, x - 9 * s, y - 5 * s, 10 * s, 7 * s, color, -0.6);
  ellipse(ctx, x + 9 * s, y - 5 * s, 10 * s, 7 * s, color, 0.6);
  ellipse(ctx, x - 7 * s, y + 6 * s, 8 * s, 6 * s, color, 0.5);
  ellipse(ctx, x + 7 * s, y + 6 * s, 8 * s, 6 * s, color, -0.5);
  ellipse(ctx, x, y, 2.6 * s, 10 * s, '#2c2c38');
}

export function windowPane(ctx, x, y, w, h, lit = '#ffd98a') {
  fillRR(ctx, x, y, w, h, 3, lit);
  ctx.strokeStyle = 'rgba(90,70,40,0.65)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 3); ctx.stroke();
  line(ctx, x + w / 2, y, x + w / 2, y + h, 'rgba(90,70,40,0.5)', 1.6);
  line(ctx, x, y + h / 2, x + w, y + h / 2, 'rgba(90,70,40,0.5)', 1.6);
}

export function shadow(ctx, x, y, rx, ry = rx * 0.28) {
  ellipse(ctx, x, y, rx, ry, 'rgba(40,34,20,0.18)');
}

export function inkOutline(ctx, drawPath, width = 2) {
  drawPath();
  ctx.strokeStyle = 'rgba(29,42,68,0.35)'; ctx.lineWidth = width; ctx.stroke();
}

export { PALETTE };
