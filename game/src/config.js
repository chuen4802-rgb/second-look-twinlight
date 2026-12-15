// Second Look — The Twinlight Gallery: shared constants.
// The whole game is drawn on one logical 1280x720 canvas and scaled by CSS,
// so screenshots, layout maths and hit-testing never depend on window size.

export const VIEW = { w: 1280, h: 720 };

// The two framed pictures. Scene art is painted in local 560x420 coordinates
// and translated to these origins; both frames share the same local space,
// which is what makes a difference coordinate valid on either picture.
export const PIC = { w: 560, h: 420, y: 118, leftX: 28, rightX: 692 };
export const HEADER_H = 104;
export const FOOTER_Y = 556;

export const PALETTE = {
  ink: '#1d2a44',        // deep ink blue, the gallery's signature
  inkSoft: '#33456b',
  gold: '#c99a3c',
  goldBright: '#e8bc5a',
  cream: '#f7efdd',
  paper: '#efe3cb',
  wall: '#e9dcC4',
  wallDark: '#dcc9a4',
  red: '#c0392b',
  green: '#2e7d5b',
  teal: '#1f7a8c',
};

export const FONT = {
  display: 'Georgia, "Times New Roman", serif',
  body: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
};

// Difficulty changes three things only: the clock, how generous a click is,
// and how many hints you may spend. Relaxed has no clock at all.
export const DIFFICULTIES = {
  relaxed: { label: 'Relaxed', timeScale: 0, radiusScale: 1.35, hints: 5, scoreScale: 0.7 },
  classic: { label: 'Classic', timeScale: 1, radiusScale: 1, hints: 3, scoreScale: 1 },
  expert: { label: 'Expert', timeScale: 0.72, radiusScale: 0.72, hints: 2, scoreScale: 1.5 },
};
export const DIFFICULTY_ORDER = ['relaxed', 'classic', 'expert'];

export const RULES = {
  wrongPenaltySeconds: 8,     // a misclick costs time, not lives
  hintCooldownMs: 6000,
  hintScoreCost: 150,
  baseFindScore: 200,
  comboStep: 0.5,             // each chained find adds half again
  comboMax: 4,
  loupeZoom: 2.1,
  loupeRadius: 92,
  crosshairStep: 14,
  crosshairStepFast: 42,
};

export const STORAGE_KEY = 'second-look-twinlight-v1';

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
