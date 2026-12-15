// Transient juice: sparkle bursts, floating score text, hint pulses,
// misclick crosses and the expanding ring that celebrates a find.
// Effects live in picture-local coordinates plus which frame they belong to,
// so a find can bloom on both pictures at once.

const particles = [];
const floaters = [];
const rings = [];
const crosses = [];
let hintPulse = null; // {x, y, r, startedAt, until}

export function clearEffects() {
  particles.length = 0; floaters.length = 0; rings.length = 0; crosses.length = 0;
  hintPulse = null;
}

export function burst(frame, x, y, colors = ['#e8bc5a', '#fff3cf', '#7fc8a9']) {
  for (let i = 0; i < 26; i++) {
    const ang = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    particles.push({
      frame, x, y,
      vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 46,
      life: 0, ttl: 0.55 + Math.random() * 0.5,
      size: 2 + Math.random() * 3.4,
      color: colors[i % colors.length],
      spin: Math.random() * Math.PI,
    });
  }
}

export function celebrateFind(x, y, r, label, scoreText) {
  for (const frame of [0, 1]) {
    burst(frame, x, y);
    rings.push({ frame, x, y, r0: r * 0.5, r1: r + 26, life: 0, ttl: 0.55 });
  }
  floaters.push({ frame: 1, x, y: y - r - 14, text: scoreText, life: 0, ttl: 1.15, kind: 'score' });
  floaters.push({ frame: 0, x, y: y - r - 14, text: label, life: 0, ttl: 1.5, kind: 'label' });
}

export function wrongCross(frame, x, y) {
  crosses.push({ frame, x, y, life: 0, ttl: 0.6 });
}

export function showHintPulse(x, y, r, now, frozen = false) {
  hintPulse = { x, y, r, startedAt: now, until: frozen ? Infinity : now + 2600, frozen };
}
export function activeHint(now) {
  if (hintPulse && now < hintPulse.until) return hintPulse;
  hintPulse = null;
  return null;
}

export function updateEffects(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.ttl) { particles.splice(i, 1); continue; }
    p.vy += 260 * dt;                       // gentle gravity, confetti-like
    p.vx *= (1 - 1.6 * dt);
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.spin += dt * 6;
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.life += dt; f.y -= 30 * dt;
    if (f.life >= f.ttl) floaters.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    rings[i].life += dt;
    if (rings[i].life >= rings[i].ttl) rings.splice(i, 1);
  }
  for (let i = crosses.length - 1; i >= 0; i--) {
    crosses[i].life += dt;
    if (crosses[i].life >= crosses[i].ttl) crosses.splice(i, 1);
  }
}

// Drawn inside each picture's clip, in local coordinates.
export function drawFrameEffects(ctx, frame, now) {
  for (const ring of rings) {
    if (ring.frame !== frame) continue;
    const t = ring.life / ring.ttl;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r0 + (ring.r1 - ring.r0) * t, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(232,188,90,${0.9 * (1 - t)})`;
    ctx.lineWidth = 3.5 * (1 - t) + 0.5;
    ctx.stroke();
  }
  for (const p of particles) {
    if (p.frame !== frame) continue;
    const t = p.life / p.ttl;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.spin);
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const c of crosses) {
    if (c.frame !== frame) continue;
    const t = c.life / c.ttl;
    const shake = Math.sin(c.life * 46) * 4 * (1 - t);
    const s = 13;
    ctx.save();
    ctx.translate(c.x + shake, c.y);
    ctx.globalAlpha = 1 - t * 0.55;
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s, -s); ctx.lineTo(s, s);
    ctx.moveTo(s, -s); ctx.lineTo(-s, s);
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  const hint = activeHint(now);
  if (hint) {
    // A breathing halo over the neighbourhood only — it never points at the
    // exact spot, so the player still has to do the looking.
    const phase = (now - hint.startedAt) / 2600;
    const breathe = 1 + Math.sin(now / 210) * 0.09;
    const alpha = hint.frozen ? 0.95 : Math.min(1, phase * 6) * Math.min(1, (1 - phase) * 4);
    for (const scale of [1, 0.72]) {
      ctx.beginPath();
      ctx.arc(hint.x, hint.y, hint.r * scale * breathe, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(31,122,140,${0.75 * alpha})`;
      ctx.lineWidth = scale === 1 ? 3.5 : 2;
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -now / 34;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.arc(hint.x, hint.y, hint.r * breathe, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(127,200,201,${0.13 * alpha})`;
    ctx.fill();
  }
}

// Floating text is drawn after both pictures so it can overflow the frame.
export function drawFloaters(ctx, origins) {
  for (const f of floaters) {
    const o = origins[f.frame];
    const t = f.life / f.ttl;
    ctx.save();
    ctx.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (f.kind === 'score') {
      ctx.font = '800 25px "Segoe UI", Arial, sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(29,42,68,0.85)';
      ctx.strokeText(f.text, o.x + f.x, o.y + f.y);
      ctx.fillStyle = '#e8bc5a';
      ctx.fillText(f.text, o.x + f.x, o.y + f.y);
    } else {
      ctx.font = 'italic 600 17px Georgia, serif';
      const w = ctx.measureText(f.text).width + 22;
      ctx.fillStyle = 'rgba(29,42,68,0.88)';
      ctx.beginPath();
      ctx.roundRect(o.x + f.x - w / 2, o.y + f.y - 15, w, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#f7efdd';
      ctx.fillText(f.text, o.x + f.x, o.y + f.y + 1);
    }
    ctx.restore();
  }
}
