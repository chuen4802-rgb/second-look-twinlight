// The six Twinlight paintings. Each scene is painted twice from the same
// code: once as the Original (twin=false) and once as The Twin (twin=true),
// where a handful of details quietly change. Every change is registered in
// `diffs` with the exact spot a player must click, a fair radius, and the
// name that joins the collection list once found.
//
// Difficulty climbs across the gallery: early differences are whole objects
// and bold colours; later ones are a clock hand, a book spine, a cherry.

import {
  rr, fillRR, circle, ellipse, line, poly, sky, sun, moon, cloud, star, bird,
  pine, leafTree, lantern, flag, bunting, cat, flower, butterfly, windowPane, shadow,
} from './draw.js';

/* ------------------------------------------------------------------ */
/* 1. Harbor at Dawn                                                   */
/* ------------------------------------------------------------------ */
function drawHarbor(ctx, T) {
  sky(ctx, [[0, '#8fb8d8'], [0.45, '#f2c99a'], [0.72, '#f7ddae'], [1, '#f7ddae']]);
  sun(ctx, 452, 76, T ? 21 : 30);                                   // diff: sun
  cloud(ctx, 120, 52, 0.8, 'rgba(255,244,224,0.9)');
  cloud(ctx, T ? 288 : 252, 58, 0.62, 'rgba(255,244,224,0.85)');   // diff: cloud
  cloud(ctx, 392, 128, 0.5, 'rgba(255,240,218,0.75)');
  bird(ctx, 168, 64, 1);                                            // diff: gull
  if (!T) bird(ctx, 210, 88, 0.8);
  bird(ctx, 340, 46, 0.9);
  bird(ctx, 96, 118, 0.7);
  // distant headland
  poly(ctx, [[300, 262], [420, 214], [560, 248], [560, 272], [300, 272]], '#7d94a8');
  poly(ctx, [[380, 262], [480, 228], [560, 252], [560, 272], [380, 272]], '#6b849c');
  // sea
  const sea = ctx.createLinearGradient(0, 262, 0, 420);
  sea.addColorStop(0, '#5d97b5'); sea.addColorStop(1, '#2f6d8f');
  ctx.fillStyle = sea; ctx.fillRect(0, 262, 560, 158);
  ctx.strokeStyle = 'rgba(255,240,205,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {                                    // sun glitter path
    const y = 276 + i * 16, w = 26 + i * 9;
    ctx.beginPath(); ctx.moveTo(452 - w / 2 + (i % 2 ? 8 : -6), y); ctx.lineTo(452 + w / 2, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (const [x, y, w] of [[60, 300, 44], [180, 322, 56], [250, 286, 38], [90, 356, 60], [380, 386, 52], [200, 392, 46]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y); ctx.stroke();
  }
  // lighthouse on its rock
  poly(ctx, [[18, 420], [44, 330], [92, 306], [142, 336], [158, 420]], '#5d6470');
  poly(ctx, [[44, 330], [92, 306], [110, 420], [58, 420]], '#6e7682');
  const band = T ? '#1f7a8c' : '#c0392b';                          // diff: band
  poly(ctx, [[72, 316], [112, 316], [106, 168], [78, 168]], '#f4ecd9');
  poly(ctx, [[75, 262], [109, 262], [107, 216], [77, 216]], band);
  poly(ctx, [[77, 196], [107, 196], [106, 168], [78, 168]], band);
  fillRR(ctx, 70, 150, 44, 18, 4, '#33456b');
  fillRR(ctx, 80, 122, 24, 30, 3, '#ffd98a');
  line(ctx, 92, 122, 92, 152, '#33456b', 3);
  poly(ctx, [[72, 122], [112, 122], [92, 96]], '#c0392b');
  circle(ctx, 92, 92, 5, '#c99a3c');
  fillRR(ctx, 84, 282, 16, 34, 7, '#33456b');                      // door
  windowPane(ctx, 86, 232, 12, 14, '#ffe2a0');
  // keeper's cottage
  fillRR(ctx, 128, 322, 62, 44, 3, '#f0e2c8');
  poly(ctx, [[122, 324], [196, 324], [159, 296]], '#a8552f');
  windowPane(ctx, 138, 334, 16, 18);
  windowPane(ctx, 164, 334, 16, 18, T ? '#8fb8d8' : '#ffd98a');     // diff: cottage window
  // sailboat
  shadow(ctx, 302, 356, 78, 10);
  line(ctx, 302, 196, 302, 326, '#6b5136', 4);
  poly(ctx, [[308, 210], [308, 318], [362, 318]], '#fdf6e3');
  poly(ctx, [[296, 222], [296, 318], [252, 318]], '#f3dfba');
  ctx.strokeStyle = 'rgba(160,120,70,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(308, 252); ctx.lineTo(344, 318); ctx.stroke();
  flag(ctx, 302, 196, 0.72, T ? '#2e7d5b' : '#c0392b');            // diff: sail flag
  poly(ctx, [[238, 322], [372, 322], [348, 356], [262, 356]], '#8a5a34');
  poly(ctx, [[238, 322], [372, 322], [366, 334], [244, 334]], '#a8743f');
  const ports = T ? [282, 322] : [282, 302, 322];                  // diff: porthole
  for (const px of ports) { circle(ctx, px, 343, 6, '#ffd98a'); circle(ctx, px, 343, 6, 'rgba(0,0,0,0)'); }
  for (const px of ports) { ctx.beginPath(); ctx.arc(px, 343, 6, 0, Math.PI * 2); ctx.strokeStyle = '#5d3d20'; ctx.lineWidth = 2; ctx.stroke(); }
  // channel buoy, bobbing clear of the pier crates
  ellipse(ctx, 404, 370, 26, 7, 'rgba(255,255,255,0.35)');
  poly(ctx, [[388, 364], [420, 364], [412, 338], [396, 338]], T ? '#2e7d5b' : '#c0392b'); // diff: buoy
  fillRR(ctx, 398, 324, 12, 16, 3, '#33456b');
  circle(ctx, 404, 320, 6, '#ffd166');
  // pier + crates
  ctx.fillStyle = '#7a5c3e'; ctx.fillRect(392, 392, 168, 28);
  ctx.fillStyle = '#8d6d49'; ctx.fillRect(392, 392, 168, 7);
  for (let i = 0; i < 5; i++) line(ctx, 404 + i * 36, 399, 404 + i * 36, 420, 'rgba(60,40,20,0.4)', 2);
  const crate = (x, y, s, c) => {
    fillRR(ctx, x, y, s, s, 3, c);
    ctx.strokeStyle = 'rgba(80,54,26,0.7)'; ctx.lineWidth = 2.4;
    rr(ctx, x, y, s, s, 3); ctx.stroke();
    line(ctx, x, y, x + s, y + s, 'rgba(80,54,26,0.55)', 2);
    line(ctx, x + s, y, x, y + s, 'rgba(80,54,26,0.55)', 2);
  };
  crate(428, 356, 36, '#b98a52');
  crate(466, 356, 36, '#a87c46');
  crate(447, 322, 34, '#c2945c');
  if (T) crate(504, 356, 36, '#b98a52');                           // diff: extra crate
  // barrels + rope coil on the left quay
  ctx.fillStyle = '#6e5a44'; ctx.fillRect(0, 396, 210, 24);
  ellipse(ctx, 176, 392, 17, 6, '#c9a86a');
  ellipse(ctx, 176, 392, 10, 3.6, '#b08d4f');
  fillRR(ctx, 196, 366, 26, 32, 6, '#8a5a34');
  line(ctx, 196, 376, 222, 376, '#5d3d20', 3);
  line(ctx, 196, 388, 222, 388, '#5d3d20', 3);
}

/* ------------------------------------------------------------------ */
/* 2. The Market Square                                                */
/* ------------------------------------------------------------------ */
function drawMarket(ctx, T) {
  sky(ctx, [[0, '#a8d3e8'], [0.55, '#dcefd8'], [1, '#f4e9c8']]);
  sun(ctx, 66, 58, 24);
  cloud(ctx, 210, 46, 0.66);
  cloud(ctx, 452, 40, 0.55);
  // rooftops behind the square
  const house = (x, w, h, wall, roof) => {
    fillRR(ctx, x, 250 - h, w, h, 2, wall);
    poly(ctx, [[x - 6, 252 - h], [x + w + 6, 252 - h], [x + w / 2, 252 - h - 42]], roof);
    windowPane(ctx, x + 12, 250 - h + 22, 18, 24, '#cfe6ef');
    windowPane(ctx, x + w - 30, 250 - h + 22, 18, 24, '#cfe6ef');
  };
  house(8, 104, 118, '#f2dfc0', '#b45a38');
  house(238, 118, 142, '#f7ecd4', '#8a5a7a');
  house(452, 100, 108, '#eeddbe', '#a8552f');
  // clock tower with its pennant
  fillRR(ctx, 486, 96, 44, 156, 3, '#e8d3ac');
  poly(ctx, [[480, 98], [536, 98], [508, 58]], '#33456b');
  flag(ctx, 508, 58, 0.66, T ? '#7b6fd0' : '#e8a13c', -1);          // diff: tower pennant
  circle(ctx, 508, 132, 17, '#fdf6e3');
  ctx.beginPath(); ctx.arc(508, 132, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, 508, 132, 508, 120, '#33456b', 3);
  line(ctx, 508, 132, 517, 136, '#33456b', 3);
  // square paving
  ctx.fillStyle = '#d9c49c'; ctx.fillRect(0, 252, 560, 168);
  ctx.strokeStyle = 'rgba(150,124,84,0.45)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 282 + i * 26); ctx.lineTo(560, 282 + i * 26); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 70 - 20, 252); ctx.lineTo(i * 70 - 44, 420); ctx.stroke(); }
  // bunting across the square (one pennant changes colour)
  const pennants = ['#e2543e', '#e8a13c', '#2e7d5b', '#1f7a8c', '#e88bb0', '#7b6fd0', '#e2543e', '#e8a13c', '#2e7d5b'];
  if (T) pennants[5] = '#e8a13c';                                  // diff: pennant
  bunting(ctx, 30, 96, 530, 84, pennants, 9, 34);
  // lantern string, the third lantern is the odd one
  ctx.beginPath(); ctx.moveTo(60, 150);
  ctx.quadraticCurveTo(280, 188, 500, 146);
  ctx.strokeStyle = 'rgba(70,54,34,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  const lanternAt = (t) => {
    const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 280 + t * t * 500;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 188 + t * t * 146;
    return [x, y + 30];
  };
  [0.08, 0.27, 0.46, 0.65, 0.84].forEach((t, i) => {
    const [x, y] = lanternAt(t);
    const colors = ['#e2543e', '#e8a13c', T ? '#1f7a8c' : '#e2543e', '#e8a13c', '#e2543e'];
    lantern(ctx, x, y, 0.92, colors[i], false);
  });
  // left stall: striped awning, fruit
  const stall = (x, awningA, awningB) => {
    fillRR(ctx, x + 4, 230, 160, 76, 3, '#f2e4c4');               // stall back panel
    fillRR(ctx, x, 300, 168, 74, 4, '#a87c46');
    fillRR(ctx, x, 300, 168, 14, 4, '#8a5a34');
    line(ctx, x + 8, 300, x + 8, 216, '#6b5136', 5);
    line(ctx, x + 160, 300, x + 160, 216, '#6b5136', 5);
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x - 8 + i * 31, 232], [x + 23 + i * 31, 232], [x + 16 + i * 31, 204], [x - 1 + i * 31, 204]],
        i % 2 ? awningB : awningA);
    }
    ctx.fillStyle = 'rgba(90,60,30,0.25)';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + 7 + i * 31, 232, 15, 0, Math.PI); ctx.fill(); }
  };
  stall(26, T ? '#1f7a8c' : '#c0392b', '#fdf6e3');                 // diff: awning
  const fruitPile = (x, y, color, n = 7) => {
    const spots = [[0, 0], [17, 2], [34, 0], [8, -13], [25, -13], [16, -25], [42, 4]];
    spots.slice(0, n).forEach(([dx, dy]) => {
      circle(ctx, x + dx, y + dy, 10, color);
      circle(ctx, x + dx - 3, y + dy - 3, 3, 'rgba(255,255,255,0.55)');
    });
  };
  fruitPile(46, 292, '#e2543e');
  fruitPile(112, 292, '#e8a13c');
  // centre table with the odd apple
  fillRR(ctx, 228, 316, 128, 58, 4, '#8a5a7a');
  fillRR(ctx, 228, 316, 128, 12, 4, '#75506a');
  fruitPile(244, 308, '#7fb069');
  circle(ctx, 322, 300, 10, T ? '#e8a13c' : '#e2543e');             // diff: the odd apple
  circle(ctx, 319, 297, 3, 'rgba(255,255,255,0.55)');
  line(ctx, 322, 291, 326, 284, '#5d7a3a', 2.4);
  fillRR(ctx, 262, 338, 60, 26, 3, '#fdf6e3');
  ctx.fillStyle = '#8a5a7a'; ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText('FRESH', 292, 356);
  // right stall: bread
  stall(372, '#2e7d5b', '#fdf6e3');
  const loaf = (x, y) => {
    ellipse(ctx, x, y, 19, 11, '#d9a45c');
    ctx.strokeStyle = 'rgba(140,90,40,0.7)'; ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x + dx - 3, y - 6); ctx.lineTo(x + dx + 3, y - 1); ctx.stroke(); }
  };
  loaf(404, 292); loaf(448, 292); loaf(492, 292);
  loaf(426, 272); loaf(470, 272);
  if (T) loaf(514, 272);                                           // diff: extra loaf
  // hanging shop sign: sun becomes a star
  line(ctx, 452, 196, 452, 216, '#6b5136', 3);
  circle(ctx, 452, 238, 23, '#33456b');
  ctx.beginPath(); ctx.arc(452, 238, 23, 0, Math.PI * 2);
  ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 3; ctx.stroke();
  if (T) star(ctx, 452, 238, 13, '#e8bc5a');                        // diff: shop sign
  else { circle(ctx, 452, 238, 9, '#e8bc5a'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(ctx, 452 + Math.cos(a) * 12, 238 + Math.sin(a) * 12, 452 + Math.cos(a) * 16, 238 + Math.sin(a) * 16, '#e8bc5a', 2.4); } }
  // crates, barrels, and the market cat
  fillRR(ctx, 52, 378, 44, 34, 3, '#b98a52');
  ctx.strokeStyle = 'rgba(80,54,26,0.7)'; ctx.lineWidth = 2.4; rr(ctx, 52, 378, 44, 34, 3); ctx.stroke();
  fillRR(ctx, 470, 380, 30, 34, 7, '#8a5a34');
  line(ctx, 470, 390, 500, 390, '#5d3d20', 3);
  if (!T) cat(ctx, 120, 392, 1.05);                                // diff: market cat
  shadow(ctx, 292, 398, 70, 9);
  ellipse(ctx, 292, 392, 52, 12, '#b8a888');                       // fountain rim hint
  ellipse(ctx, 292, 389, 44, 9, '#9fd0dd');
}

/* ------------------------------------------------------------------ */
/* 3. Observatory Hill                                                 */
/* ------------------------------------------------------------------ */
function drawObservatory(ctx, T) {
  sky(ctx, [[0, '#101c36'], [0.6, '#1d2f52'], [1, '#2c4468']]);
  // starfield (fixed pattern so both pictures match)
  const stars = [[40, 40], [96, 84], [150, 34], [206, 66], [262, 30], [318, 78], [372, 38],
    [428, 92], [512, 44], [64, 140], [180, 122], [300, 132], [396, 150], [530, 128],
    [120, 176], [470, 176], [28, 210], [540, 200], [240, 96], [348, 108]];
  stars.forEach(([x, y], i) => {
    if (i % 4 === 0) star(ctx, x, y, 6, '#ffe9a8');
    else circle(ctx, x, y, i % 3 === 0 ? 2.2 : 1.5, 'rgba(240,240,255,0.9)');
  });
  if (T) star(ctx, 428, 140, 8, '#fff3cf');                         // diff: new star
  moon(ctx, 486, 66, T ? 30 : 24, '#16233f');                       // diff: moon grows
  // comet with a tail (gone in the twin)
  if (!T) {                                                        // diff: comet
    poly(ctx, [[36, 16], [116, 56], [108, 72], [30, 34]], 'rgba(160,215,250,0.5)');
    poly(ctx, [[56, 26], [116, 58], [112, 68], [52, 38]], 'rgba(200,235,255,0.65)');
    circle(ctx, 118, 64, 15, 'rgba(190,230,255,0.35)');
    circle(ctx, 118, 64, 9, '#eaf6ff');
  }
  // ringed planet, low over the pines
  circle(ctx, 84, 150, 15, '#d9b48a');
  ctx.beginPath(); ctx.ellipse(84, 150, 30, 9, -0.32, 0, Math.PI * 2);
  ctx.strokeStyle = T ? '#e88bb0' : '#c9d6e8'; ctx.lineWidth = 4; ctx.stroke(); // diff: ring
  // hill
  poly(ctx, [[0, 420], [0, 322], [150, 282], [330, 272], [480, 300], [560, 330], [560, 420]], '#24402f');
  poly(ctx, [[0, 420], [0, 352], [200, 318], [420, 330], [560, 360], [560, 420]], '#1c3527');
  // winding path with stepping stones
  ctx.strokeStyle = '#cbb98f'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(268, 420);
  ctx.quadraticCurveTo(300, 372, 282, 338); ctx.stroke();
  ctx.fillStyle = '#b3a17c';
  for (const [x, y] of [[272, 404], [292, 380], [286, 356]]) ellipse(ctx, x, y, 13, 6, '#b3a17c');
  // observatory: drum, dome, slit
  fillRR(ctx, 196, 238, 150, 104, 6, '#e8dcc2');
  fillRR(ctx, 196, 238, 150, 14, 6, '#d5c4a0');
  ctx.beginPath(); ctx.arc(271, 240, 78, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#7d94a8'; ctx.fill();
  ctx.strokeStyle = 'rgba(40,60,90,0.5)'; ctx.lineWidth = 2;
  for (const dx of [-52, -26, 26, 52]) {
    ctx.beginPath(); ctx.moveTo(271 + dx, 240);
    ctx.quadraticCurveTo(271 + dx * 0.9, 196, 271 + dx * 0.35, 172); ctx.stroke();
  }
  fillRR(ctx, 258, 164, 26, 78, 6, '#2c3e5e');                     // dome slit
  fillRR(ctx, 258, 164, 26, 12, 6, '#e8bc5a');
  // telescope poking from the slit, angled differently in the twin
  ctx.save();
  ctx.translate(271, 196); ctx.rotate(T ? -0.32 : -0.62);          // diff: telescope
  fillRR(ctx, -9, -64, 18, 66, 7, '#c99a3c');
  fillRR(ctx, -12, -72, 24, 14, 5, '#8a6a35');
  circle(ctx, 0, -70, 7, '#bfe3f2');
  ctx.restore();
  windowPane(ctx, 216, 272, 24, 32, T ? '#33456b' : '#ffd98a');     // diff: lit window
  windowPane(ctx, 302, 272, 24, 32, '#ffd98a');
  fillRR(ctx, 258, 292, 28, 50, 12, T ? '#7a3b4f' : '#4a6b8a');     // diff: door
  circle(ctx, 280, 318, 3, '#e8bc5a');
  // pines framing the hill (one extra sapling in the twin)
  pine(ctx, 52, 392, 1.5); pine(ctx, 108, 404, 1.15);
  pine(ctx, 452, 398, 1.45); pine(ctx, 510, 410, 1.1);
  pine(ctx, 404, 372, 0.85);
  if (T) pine(ctx, 150, 398, 0.62);                                // diff: sapling
  // lantern posts along the path
  const post = (x, y, lit) => {
    line(ctx, x, y, x, y - 44, '#3a3f4a', 4);
    lantern(ctx, x, y - 52, 0.8, '#e8a13c', lit);
  };
  post(238, 392, true);
  post(330, 366, true);
  // a small tent + campfire for the night watchers
  poly(ctx, [[396, 402], [448, 402], [422, 356]], '#b45a38');
  poly(ctx, [[414, 402], [430, 402], [422, 372]], '#7a3b22');
  circle(ctx, 372, 398, 7, '#ffb35c');
  circle(ctx, 372, 394, 4.5, '#ffe29a');
  line(ctx, 356, 406, 388, 406, '#6b4a2f', 5);
  // owl on a branch, eyes open or shut
  line(ctx, 44, 268, 96, 256, '#5d4630', 6);
  ellipse(ctx, 70, 238, 15, 19, '#8a6a4a');
  circle(ctx, 70, 222, 13, '#a07c54');
  poly(ctx, [[59, 214], [63, 202], [68, 213]], '#8a6a4a');
  poly(ctx, [[72, 213], [77, 202], [81, 214]], '#8a6a4a');
  if (T) {                                                         // diff: owl eyes
    line(ctx, 60, 222, 68, 222, '#2c2c38', 2.4);
    line(ctx, 72, 222, 80, 222, '#2c2c38', 2.4);
  } else {
    circle(ctx, 64, 222, 4.6, '#fdf6e3'); circle(ctx, 76, 222, 4.6, '#fdf6e3');
    circle(ctx, 64, 222, 2.2, '#2c2c38'); circle(ctx, 76, 222, 2.2, '#2c2c38');
  }
  poly(ctx, [[67, 228], [73, 228], [70, 233]], '#e8a13c');
}

/* ------------------------------------------------------------------ */
/* 4. Garden Tea Party                                                 */
/* ------------------------------------------------------------------ */
function drawGarden(ctx, T) {
  sky(ctx, [[0, '#bfe3ee'], [0.5, '#e6f2d8'], [1, '#f7efdd']]);
  sun(ctx, 504, 56, 23);
  cloud(ctx, 110, 48, 0.72);
  cloud(ctx, 330, 38, 0.55);
  // cottage corner behind the hedge
  fillRR(ctx, 430, 108, 130, 110, 4, '#f7ecd4');
  poly(ctx, [[420, 112], [566, 112], [496, 66]], '#a8552f');
  windowPane(ctx, 462, 134, 30, 38, '#cfe6ef');
  windowPane(ctx, 512, 134, 30, 38, '#cfe6ef');
  // hedge + lawn
  ctx.fillStyle = '#5d9a5e'; ctx.fillRect(0, 212, 560, 52);
  for (let i = 0; i < 14; i++) circle(ctx, 20 + i * 40, 216, 26, i % 2 ? '#4d8a52' : '#6aab6c');
  const lawn = ctx.createLinearGradient(0, 258, 0, 420);
  lawn.addColorStop(0, '#8fc47a'); lawn.addColorStop(1, '#639a52');
  ctx.fillStyle = lawn; ctx.fillRect(0, 258, 560, 162);
  // picket fence (one picket painted in the twin)
  for (let i = 0; i < 12; i++) {
    const x = 14 + i * 26;
    const painted = T && i === 3;                                  // diff: picket
    fillRR(ctx, x, 196, 13, 62, 5, painted ? '#e88bb0' : '#fdf6e3');
    poly(ctx, [[x, 200], [x + 13, 200], [x + 6.5, 188]], painted ? '#e88bb0' : '#fdf6e3');
  }
  fillRR(ctx, 8, 216, 322, 7, 3, '#f0e2c8');
  fillRR(ctx, 8, 240, 322, 7, 3, '#f0e2c8');
  // apple tree with fruit
  leafTree(ctx, 86, 300, 1.25);
  const apples = [[58, 196], [104, 182], [128, 216], [76, 232], [112, 240], [44, 224]];
  apples.forEach(([x, y], i) => {
    if (T && i === 2) return;                                      // diff: missing apple
    circle(ctx, x, y, 7, '#e2543e');
    circle(ctx, x - 2, y - 2, 2.2, 'rgba(255,255,255,0.6)');
  });
  // bunting from tree to cottage
  bunting(ctx, 118, 168, 448, 128, ['#e88bb0', '#fdf6e3', '#7fc8a9', '#e8bc5a'], 10, 40);
  // tea table
  shadow(ctx, 292, 386, 128, 14);
  fillRR(ctx, 196, 300, 196, 16, 6, '#fdf6e3');                    // cloth top
  poly(ctx, [[196, 314], [392, 314], [376, 352], [212, 352]], '#f7e8ee');
  ctx.fillStyle = 'rgba(232,139,176,0.5)';
  for (let i = 0; i < 7; i++) circle(ctx, 222 + i * 24, 334, 4, 'rgba(232,139,176,0.55)');
  line(ctx, 228, 352, 220, 392, '#8a6a4a', 6);
  line(ctx, 360, 352, 368, 392, '#8a6a4a', 6);
  // teapot (changes colour)
  const pot = T ? '#1f7a8c' : '#e2543e';                           // diff: teapot
  ellipse(ctx, 252, 284, 30, 21, pot);
  poly(ctx, [[224, 280], [202, 266], [226, 268]], pot);
  ctx.beginPath(); ctx.arc(286, 282, 13, -1.2, 1.2);
  ctx.strokeStyle = pot; ctx.lineWidth = 6; ctx.stroke();
  fillRR(ctx, 240, 260, 24, 8, 4, pot);
  circle(ctx, 252, 256, 6, '#c99a3c');
  ellipse(ctx, 243, 276, 9, 5, 'rgba(255,255,255,0.45)', -0.5);
  // steam curls
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-8, 6]) {
    ctx.beginPath(); ctx.moveTo(252 + dx, 246);
    ctx.quadraticCurveTo(244 + dx, 232, 254 + dx, 220); ctx.stroke();
  }
  // cake stand with cherries
  line(ctx, 340, 300, 340, 282, '#c99a3c', 4);
  ellipse(ctx, 340, 282, 42, 7, '#e8dcc2');
  fillRR(ctx, 308, 252, 64, 28, 6, '#fdf0f4');
  fillRR(ctx, 308, 252, 64, 10, 5, '#e88bb0');
  const cherries = T ? [322, 340, 358, 331] : [322, 340, 358];    // diff: extra cherry
  cherries.forEach((x, i) => {
    circle(ctx, x, i === 3 ? 240 : 246, 6.5, '#c0392b');
    circle(ctx, x - 2, (i === 3 ? 240 : 246) - 2, 2, 'rgba(255,255,255,0.7)');
  });
  // cups (one vanishes in the twin)
  const cup = (x, y, c) => {
    fillRR(ctx, x - 13, y - 10, 26, 17, 5, c);
    ctx.beginPath(); ctx.arc(x + 15, y - 2, 7, -1.2, 1.2);
    ctx.strokeStyle = c; ctx.lineWidth = 3.4; ctx.stroke();
    ellipse(ctx, x, y + 10, 17, 4, '#e8dcc2');
  };
  cup(300, 292, '#7fb3d5');
  if (!T) cup(210, 292, '#a8d5a2');                                // diff: missing cup
  // chairs + a sun hat left on one
  const chair = (x, flip) => {
    fillRR(ctx, x, 308, 12, 62, 4, '#a87c46');
    fillRR(ctx, x + (flip ? -34 : 12), 344, 46, 10, 4, '#b98a52');
    line(ctx, x + (flip ? -28 : 40), 354, x + (flip ? -28 : 40), 390, '#8a6a4a', 5);
    fillRR(ctx, x - 2, 300, 16, 12, 5, '#b98a52');
  };
  chair(168, false);
  chair(416, true);
  ellipse(ctx, 402, 340, 26, 8, '#f2d492');                        // diff: sun hat band
  ellipse(ctx, 402, 334, 15, 9, '#f7e2ac');
  fillRR(ctx, 388, 336, 28, 6, 3, T ? '#1f7a8c' : '#e2543e');
  // flower beds
  const bed = (x0, colors) => {
    for (let i = 0; i < 6; i++) {
      flower(ctx, x0 + i * 26, 384 + (i % 2) * 12, 0.95, colors[i % colors.length]);
    }
  };
  bed(28, ['#e88bb0', '#fdf6e3', '#e8bc5a']);
  bed(420, ['#b39ddb', '#e88bb0', '#fdf6e3']);
  flower(ctx, 196, 396, 1.05, T ? '#7b6fd0' : '#e2543e');          // diff: lone flower
  // butterfly + bee
  butterfly(ctx, 452, 196, 1.05, T ? '#e8a13c' : '#7b6fd0');       // diff: butterfly
  if (!T) {                                                        // diff: bee
    ellipse(ctx, 150, 150, 10, 7, '#f2c94c');
    line(ctx, 148, 144, 148, 156, '#2c2c38', 3.4);
    line(ctx, 154, 144, 154, 156, '#2c2c38', 3.4);
    ellipse(ctx, 146, 140, 8, 4.6, 'rgba(255,255,255,0.8)', -0.5);
  }
  // watering can by the bed
  fillRR(ctx, 492, 368, 34, 28, 6, '#7fb3d5');
  poly(ctx, [[492, 378], [468, 362], [474, 356], [494, 368]], '#6a9fc4');
  ctx.beginPath(); ctx.arc(509, 366, 13, Math.PI, 0);
  ctx.strokeStyle = '#6a9fc4'; ctx.lineWidth = 4.4; ctx.stroke();
  cat(ctx, 470, 322, 0.85, '#e8a13c', '#fdf6e3');
}

/* ------------------------------------------------------------------ */
/* 5. The Night Train                                                  */
/* ------------------------------------------------------------------ */
function drawTrain(ctx, T) {
  sky(ctx, [[0, '#141f3a'], [0.62, '#24365c'], [1, '#3a4a6e']]);
  const stars = [[36, 36], [110, 66], [188, 30], [300, 52], [392, 34], [520, 80], [64, 110], [452, 118], [246, 92]];
  stars.forEach(([x, y], i) => (i % 3 === 0 ? star(ctx, x, y, 5.5) : circle(ctx, x, y, 1.7, 'rgba(240,240,255,0.9)')));
  moon(ctx, 512, 52, 21, '#1a2947');
  // station building + clock tower
  fillRR(ctx, 18, 168, 190, 150, 4, '#4a3f4e');
  poly(ctx, [[8, 170], [218, 170], [178, 128], [48, 128]], '#332a3a');
  fillRR(ctx, 84, 66, 58, 104, 4, '#574a5e');
  poly(ctx, [[76, 68], [150, 68], [113, 30]], '#2c2434');
  circle(ctx, 113, 104, 24, '#fdf6e3');
  ctx.beginPath(); ctx.arc(113, 104, 24, 0, Math.PI * 2);
  ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 113 + Math.sin(a) * 19, 104 - Math.cos(a) * 19, 1.8, '#33456b');
  }
  // clock hands: 11:55 becomes 12:05 in the twin
  const hourA = (T ? 0.1 : 11.9) / 12 * Math.PI * 2;               // diff: clock
  const minA = (T ? 5 : 55) / 60 * Math.PI * 2;
  line(ctx, 113, 104, 113 + Math.sin(hourA) * 12, 104 - Math.cos(hourA) * 12, '#1d2a44', 4);
  line(ctx, 113, 104, 113 + Math.sin(minA) * 18, 104 - Math.cos(minA) * 18, '#1d2a44', 3);
  circle(ctx, 113, 104, 3, '#c0392b');
  windowPane(ctx, 38, 196, 34, 46, '#ffd98a');
  windowPane(ctx, 152, 196, 34, 46, '#ffd98a');
  fillRR(ctx, 94, 238, 38, 80, 14, '#2c2434');
  circle(ctx, 124, 280, 3.4, '#e8bc5a');
  // poster on the station wall: sun becomes a moon
  fillRR(ctx, 40, 262, 40, 52, 3, '#f7efdd');
  fillRR(ctx, 44, 266, 32, 30, 2, '#24365c');
  if (T) moon(ctx, 60, 281, 9, '#24365c');                          // diff: poster
  else sun(ctx, 60, 281, 8);
  ctx.fillStyle = '#33456b'; ctx.font = '700 8px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SEASIDE', 60, 306);
  // platform + canopy
  ctx.fillStyle = '#5d5566'; ctx.fillRect(0, 318, 560, 102);
  ctx.fillStyle = '#6e6577'; ctx.fillRect(0, 318, 560, 10);
  ctx.strokeStyle = 'rgba(230,220,240,0.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 76, 330); ctx.lineTo(i * 76 - 18, 420); ctx.stroke(); }
  poly(ctx, [[214, 196], [560, 176], [560, 196], [214, 218]], '#332a3a');
  for (const x of [250, 380, 510]) line(ctx, x, 210, x, 318, '#2c2434', 6);
  // platform lamps (the middle one is out in the twin)
  const lamp = (x, lit) => {
    line(ctx, x, 318, x, 232, '#241d2c', 5);
    if (lit) {
      const g = ctx.createRadialGradient(x, 224, 4, x, 224, 52);
      g.addColorStop(0, 'rgba(255,205,110,0.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 52, 172, 104, 104);
    }
    circle(ctx, x, 224, 11, lit ? '#ffe2a0' : '#6e6577');
    poly(ctx, [[x - 15, 218], [x + 15, 218], [x, 202]], '#241d2c');
  };
  lamp(238, true);
  lamp(392, !T);                                                   // diff: platform lamp
  lamp(528, true);
  // the train itself
  shadow(ctx, 392, 356, 168, 12);
  fillRR(ctx, 232, 238, 316, 96, 14, '#2e5e6b');
  fillRR(ctx, 232, 238, 316, 20, 10, '#3a7484');
  fillRR(ctx, 232, 300, 316, 12, 4, T ? '#e8a13c' : '#c99a3c');     // diff: train stripe
  poly(ctx, [[548, 252], [560, 282], [560, 334], [548, 334]], '#2e5e6b');
  // carriage windows, one with a passenger
  for (let i = 0; i < 5; i++) {
    const x = 252 + i * 58;
    windowPane(ctx, x, 262, 40, 34, '#ffe2a0');
    if (i === 2 && !T) {                                           // diff: passenger
      circle(ctx, x + 20, 282, 8, '#4a3f4e');
      ellipse(ctx, x + 20, 298, 11, 8, '#4a3f4e');
      fillRR(ctx, x + 8, 270, 24, 6, 3, '#4a3f4e');                // her hat brim
    }
    if (i === 4) {                                                 // a cat rides along
      circle(ctx, x + 20, 286, 7, '#3a3f4a');
      poly(ctx, [[x + 14, 281], [x + 16, 273], [x + 19, 280]], '#3a3f4a');
      poly(ctx, [[x + 21, 280], [x + 25, 273], [x + 26, 281]], '#3a3f4a');
    }
  }
  // wheels + rods
  for (const x of [268, 330, 428, 500]) {
    circle(ctx, x, 344, 17, '#241d2c');
    circle(ctx, x, 344, 7, '#8a94a8');
  }
  line(ctx, 268, 344, 500, 344, '#c99a3c', 4);
  // steam from the far end
  const puff = (x, y, r, a) => circle(ctx, x, y, r, `rgba(240,244,250,${a})`);
  puff(536, 214, 16, 0.85); puff(520, 192, 21, 0.7); puff(496, 172, 26, 0.5);
  if (!T) puff(466, 156, 20, 0.38);                                // diff: steam puff
  // signal gantry
  line(ctx, 206, 318, 206, 222, '#241d2c', 6);
  fillRR(ctx, 192, 196, 28, 52, 6, '#241d2c');
  circle(ctx, 206, 210, 8, T ? '#3a3f4a' : '#e2543e');             // diff: signal
  circle(ctx, 206, 232, 8, T ? '#57c785' : '#3a3f4a');
  // luggage stack + bench + forgotten book
  const case_ = (x, y, w, h, c) => {
    fillRR(ctx, x, y, w, h, 5, c);
    line(ctx, x + w / 2, y, x + w / 2, y + h, 'rgba(40,28,16,0.55)', 4);
    fillRR(ctx, x + w / 2 - 11, y - 7, 22, 8, 4, 'rgba(40,28,16,0.7)');
  };
  case_(36, 356, 66, 40, '#8a5a34');
  case_(48, 324, 52, 34, T ? '#7a3b4f' : '#2e7d5b');               // diff: suitcase
  case_(118, 366, 48, 30, '#33456b');
  fillRR(ctx, 420, 368, 104, 10, 4, '#6b5136');
  fillRR(ctx, 420, 346, 104, 8, 4, '#7a5c3e');
  line(ctx, 432, 378, 432, 402, '#241d2c', 5);
  line(ctx, 512, 378, 512, 402, '#241d2c', 5);
  if (!T) {                                                        // diff: forgotten book
    fillRR(ctx, 456, 356, 30, 10, 2, '#c0392b');
    fillRR(ctx, 459, 358, 24, 6, 2, '#fdf6e3');
  }
  cat(ctx, 196, 392, 0.9, '#2c2c38', '#e8dcc2');
}

/* ------------------------------------------------------------------ */
/* 6. Lighthouse Library                                               */
/* ------------------------------------------------------------------ */
function drawLibrary(ctx, T) {
  sky(ctx, [[0, '#5d4a3a'], [1, '#4a3a2e']]);
  ctx.fillStyle = '#6e5844'; ctx.fillRect(0, 330, 560, 90);        // floor
  ctx.strokeStyle = 'rgba(40,28,16,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(0, 344 + i * 12); ctx.lineTo(560, 344 + i * 12); ctx.stroke(); }
  // round window onto the sea, with a sailboat that may not be there
  circle(ctx, 452, 128, 74, '#8a6a35');
  ctx.save();
  ctx.beginPath(); ctx.arc(452, 128, 66, 0, Math.PI * 2); ctx.clip();
  const seaSky = ctx.createLinearGradient(0, 62, 0, 194);
  seaSky.addColorStop(0, '#f2c99a'); seaSky.addColorStop(0.55, '#f7ddae'); seaSky.addColorStop(0.56, '#5d97b5'); seaSky.addColorStop(1, '#2f6d8f');
  ctx.fillStyle = seaSky; ctx.fillRect(386, 62, 132, 132);
  sun(ctx, 486, 96, 15);
  if (!T) {                                                        // diff: window sailboat
    line(ctx, 432, 128, 432, 156, '#6b5136', 3);
    poly(ctx, [[436, 132], [436, 154], [456, 154]], '#fdf6e3');
    poly(ctx, [[428, 136], [428, 154], [412, 154]], '#f3dfba');
    poly(ctx, [[408, 156], [460, 156], [450, 166], [416, 166]], '#8a5a34');
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(452, 128, 66, 0, Math.PI * 2);
  ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 4; ctx.stroke();
  line(ctx, 452, 62, 452, 194, '#8a6a35', 5);
  line(ctx, 386, 128, 518, 128, '#8a6a35', 5);
  // bookshelves: three bays of spines, one spine changes colour
  const spineColors = ['#a8442f', '#2e6b7a', '#c99a3c', '#5d7a4a', '#7a4a6b', '#33456b', '#b45a38', '#4a7a8a'];
  const shelf = (x, y, w, seed) => {
    fillRR(ctx, x, y, w, 8, 3, '#4a3421');
    let bx = x + 4, i = seed;
    while (bx < x + w - 14) {
      const bw = 11 + ((i * 7) % 8), bh = 40 + ((i * 11) % 16);
      let color = spineColors[i % spineColors.length];
      if (T && seed === 5 && i === 9) color = '#e8e3d3';           // diff: pale spine
      fillRR(ctx, bx, y - bh, bw, bh, 2, color);
      line(ctx, bx + 2, y - bh + 8, bx + bw - 2, y - bh + 8, 'rgba(255,240,200,0.65)', 2);
      bx += bw + 2.5; i++;
    }
  };
  fillRR(ctx, 22, 52, 252, 292, 6, '#3e2c1c');
  shelf(30, 128, 236, 0);
  shelf(30, 196, 236, 5);
  shelf(30, 264, 236, 11);
  shelf(30, 332, 236, 17);
  // rolling ladder, shifted in the twin
  const ladderX = T ? 196 : 172;                                   // diff: ladder
  ctx.save(); ctx.translate(ladderX, 0); ctx.rotate(0.1);
  line(ctx, 0, 66, 0, 344, '#8a6a35', 6);
  line(ctx, 34, 66, 34, 344, '#8a6a35', 6);
  for (let i = 0; i < 8; i++) line(ctx, 0, 96 + i * 34, 34, 96 + i * 34, '#a87c46', 5);
  ctx.restore();
  // globe on its stand (a continent drifts)
  line(ctx, 330, 344, 330, 300, '#4a3421', 7);
  ellipse(ctx, 330, 348, 30, 8, '#4a3421');
  circle(ctx, 330, 258, 42, '#7fb3d5');
  ctx.save();
  ctx.beginPath(); ctx.arc(330, 258, 42, 0, Math.PI * 2); ctx.clip();
  ellipse(ctx, T ? 316 : 306, 242, 20, 14, '#7fb069', -0.4);        // diff: continent
  ellipse(ctx, 348, 276, 17, 12, '#639a52', 0.4);
  ellipse(ctx, 322, 284, 12, 9, '#8fc47a');
  ctx.strokeStyle = 'rgba(70,110,150,0.55)'; ctx.lineWidth = 1.6;
  for (const dy of [-24, 0, 24]) { ctx.beginPath(); ctx.ellipse(330, 258 + dy, 42, 12, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(330, 258, 42, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(330, 258, 48, 46, 0.42, 0, Math.PI * 2);
  ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 3.4; ctx.stroke();
  // reading armchair + side table + lamp
  shadow(ctx, 452, 398, 84, 12);
  fillRR(ctx, 402, 282, 92, 86, 18, '#7a3b4f');
  fillRR(ctx, 390, 318, 28, 56, 12, '#8a465c');
  fillRR(ctx, 478, 318, 28, 56, 12, '#8a465c');
  fillRR(ctx, 414, 330, 68, 30, 10, '#96536a');
  fillRR(ctx, 428, 296, 40, 40, 8, '#c99a3c');                      // cushion
  fillRR(ctx, 292, 330, 52, 10, 4, '#4a3421');
  line(ctx, 318, 340, 318, 386, '#4a3421', 6);
  // open book + teacup on the table (cup vanishes)
  poly(ctx, [[296, 330], [316, 324], [316, 314], [296, 318]], '#fdf6e3');
  poly(ctx, [[336, 330], [316, 324], [316, 314], [336, 318]], '#f7ecd4');
  if (!T) {                                                        // diff: teacup
    fillRR(ctx, 330, 336, 20, 13, 4, '#7fb3d5');
    ctx.beginPath(); ctx.arc(352, 342, 6, -1.2, 1.2);
    ctx.strokeStyle = '#7fb3d5'; ctx.lineWidth = 3; ctx.stroke();
  }
  // floor lamp with a shade that changes colour
  line(ctx, 530, 398, 530, 262, '#33241a', 5);
  ellipse(ctx, 530, 400, 18, 6, '#33241a');
  const glow = ctx.createRadialGradient(530, 240, 6, 530, 240, 86);
  glow.addColorStop(0, 'rgba(255,205,110,0.5)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(444, 154, 172, 172);
  poly(ctx, [[506, 258], [554, 258], [544, 216], [516, 216]], T ? '#2e7d5b' : '#e8a13c'); // diff: lampshade
  // owl bookend on the top shelf, eyes open or shut
  ellipse(ctx, 250, 104, 14, 18, '#8a6a4a');
  circle(ctx, 250, 88, 12, '#a07c54');
  poly(ctx, [[240, 80], [243, 70], [248, 79]], '#8a6a4a');
  poly(ctx, [[252, 79], [257, 70], [260, 80]], '#8a6a4a');
  if (T) {                                                         // diff: owl eyes
    line(ctx, 241, 88, 248, 88, '#2c2c38', 2.2);
    line(ctx, 252, 88, 259, 88, '#2c2c38', 2.2);
  } else {
    circle(ctx, 245, 88, 4.2, '#fdf6e3'); circle(ctx, 255, 88, 4.2, '#fdf6e3');
    circle(ctx, 245, 88, 2, '#2c2c38'); circle(ctx, 255, 88, 2, '#2c2c38');
  }
  poly(ctx, [[247, 93], [253, 93], [250, 98]], '#e8a13c');
  // rug with a diamond that loses its heart
  ellipse(ctx, 300, 392, 150, 26, '#7a3b4f');
  ellipse(ctx, 300, 392, 128, 20, '#8a465c');
  poly(ctx, [[300, 378], [326, 392], [300, 406], [274, 392]], '#c99a3c');
  if (!T) poly(ctx, [[300, 385], [313, 392], [300, 399], [287, 392]], '#7a3b4f'); // diff: rug heart
  // potted plant, one leaf fewer in the twin
  poly(ctx, [[56, 398], [92, 398], [86, 366], [62, 366]], '#b45a38');
  const leaves = [[74, 336, -0.5], [58, 346, -1], [90, 346, 1], [66, 326, -0.2], [84, 328, 0.35]];
  leaves.forEach(([x, y, rot], i) => {
    if (T && i === 3) return;                                      // diff: plant leaf
    ellipse(ctx, x, y, 9, 20, i % 2 ? '#4d8a52' : '#639a52', rot);
  });
  // framed seascape above the chair: its tiny lighthouse loses its light
  fillRR(ctx, 386, 216, 84, 58, 4, '#8a6a35');
  fillRR(ctx, 392, 222, 72, 46, 2, '#bcd8e8');
  poly(ctx, [[392, 268], [464, 268], [464, 250], [392, 256]], '#5d97b5');
  poly(ctx, [[440, 254], [452, 254], [450, 232], [442, 232]], '#f4ecd9');
  poly(ctx, [[441, 244], [451, 244], [450, 236], [442, 236]], '#c0392b');
  if (!T) circle(ctx, 446, 229, 4, '#ffd166');                     // diff: painted light
  cat(ctx, 150, 396, 0.95, '#3a3f4a', '#f2e8d8');
}

export const SCENES = [
  {
    id: 'harbor', title: 'Harbor at Dawn', subtitle: 'The first light, twice painted',
    time: 150, draw: drawHarbor,
    diffs: [
      { x: 452, y: 76, r: 38, name: 'the morning sun' },
      { x: 210, y: 88, r: 28, name: 'a harbour gull' },
      { x: 268, y: 58, r: 36, name: 'a drifting cloud' },
      { x: 92, y: 238, r: 32, name: 'the lighthouse band' },
      { x: 302, y: 204, r: 26, name: 'the sail flag' },
      { x: 302, y: 343, r: 24, name: 'a porthole' },
      { x: 404, y: 346, r: 28, name: 'the channel buoy' },
      { x: 522, y: 374, r: 32, name: 'a harbour crate' },
      { x: 172, y: 343, r: 26, name: 'the cottage window' },
    ],
  },
  {
    id: 'market', title: 'The Market Square', subtitle: 'Lanterns, loaves and one odd apple',
    time: 165, draw: drawMarket,
    diffs: [
      { x: 262, y: 198, r: 30, name: 'the third lantern' },
      { x: 336, y: 116, r: 26, name: 'a bunting pennant' },
      { x: 486, y: 66, r: 26, name: 'the tower pennant' },
      { x: 110, y: 218, r: 34, name: 'the striped awning' },
      { x: 322, y: 300, r: 24, name: 'the odd apple' },
      { x: 514, y: 272, r: 26, name: 'a spare loaf' },
      { x: 452, y: 238, r: 28, name: 'the shop sign' },
      { x: 120, y: 392, r: 34, name: 'the market cat' },
    ],
  },
  {
    id: 'observatory', title: 'Observatory Hill', subtitle: 'A comet, an owl, and patient stars',
    time: 175, draw: drawObservatory,
    diffs: [
      { x: 118, y: 64, r: 34, name: 'the comet' },
      { x: 486, y: 66, r: 38, name: 'the growing moon' },
      { x: 428, y: 140, r: 24, name: 'a new star' },
      { x: 84, y: 150, r: 34, name: 'the planet ring' },
      { x: 240, y: 140, r: 34, name: 'the telescope aim' },
      { x: 228, y: 288, r: 26, name: 'the lit window' },
      { x: 272, y: 317, r: 28, name: 'the observatory door' },
      { x: 150, y: 372, r: 30, name: 'a pine sapling' },
      { x: 70, y: 222, r: 26, name: 'the owl\u2019s eyes' },
    ],
  },
  {
    id: 'garden', title: 'Garden Tea Party', subtitle: 'Cherries, steam and a wandering bee',
    time: 180, draw: drawGarden,
    diffs: [
      { x: 252, y: 282, r: 34, name: 'the teapot' },
      { x: 331, y: 242, r: 24, name: 'an extra cherry' },
      { x: 210, y: 292, r: 24, name: 'a missing cup' },
      { x: 128, y: 216, r: 24, name: 'an apple on the tree' },
      { x: 98, y: 224, r: 26, name: 'a painted picket' },
      { x: 402, y: 338, r: 28, name: 'the sun-hat band' },
      { x: 196, y: 396, r: 24, name: 'the lone flower' },
      { x: 452, y: 196, r: 28, name: 'the butterfly' },
      { x: 150, y: 150, r: 26, name: 'the garden bee' },
    ],
  },
  {
    id: 'train', title: 'The Night Train', subtitle: 'Eleven fifty-five, or is it five past?',
    time: 190, draw: drawTrain,
    diffs: [
      { x: 113, y: 104, r: 30, name: 'the station clock' },
      { x: 60, y: 281, r: 26, name: 'the seaside poster' },
      { x: 392, y: 224, r: 28, name: 'a platform lamp' },
      { x: 206, y: 221, r: 28, name: 'the signal light' },
      { x: 282, y: 306, r: 28, name: 'the carriage stripe' },
      { x: 388, y: 284, r: 28, name: 'the lady passenger' },
      { x: 466, y: 156, r: 30, name: 'a puff of steam' },
      { x: 74, y: 341, r: 30, name: 'the green suitcase' },
      { x: 471, y: 361, r: 26, name: 'the forgotten book' },
    ],
  },
  {
    id: 'library', title: 'Lighthouse Library', subtitle: 'The last room, the quietest changes',
    time: 200, draw: drawLibrary,
    diffs: [
      { x: 432, y: 146, r: 34, name: 'the window sailboat' },
      { x: 103, y: 174, r: 30, name: 'a pale book spine' },
      { x: 196, y: 210, r: 34, name: 'the rolling ladder' },
      { x: 311, y: 242, r: 30, name: 'a drifting continent' },
      { x: 340, y: 342, r: 24, name: 'the teacup' },
      { x: 530, y: 238, r: 32, name: 'the lampshade' },
      { x: 250, y: 88, r: 26, name: 'the owl bookend' },
      { x: 300, y: 392, r: 28, name: 'the rug\u2019s heart' },
      { x: 66, y: 326, r: 26, name: 'a plant leaf' },
      { x: 446, y: 240, r: 26, name: 'the painted light' },
    ],
  },
];
