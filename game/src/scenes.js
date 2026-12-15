// Twinlight Trail — six original scenes, each painted in code in a 600x600
// panel. A scene's draw(g, v) paints the left picture when v is empty and
// the right picture when v holds every difference id: each difference is a
// single conditional in the painting, so the two pictures can never drift
// apart anywhere else, and the click targets below are exact.

import {
  scatter, grad, rr, fillRR, circ, ell, poly, line, curve, text, star,
  cloud, bird, pine, roundTree, flower, lampPost, cat, person, windowPane,
  bunting, shadow,
} from './art.js';

const waves = scatter(11, 46, 16, 356, 584, 512);
const fireflies = scatter(23, 26, 24, 300, 576, 540);
const cobbles = scatter(37, 70, 14, 470, 586, 588);
const starsA = scatter(41, 130, 8, 8, 592, 330);
const grassTufts = scatter(53, 60, 12, 452, 588, 592);
const gardenFlowers = scatter(67, 44, 16, 470, 584, 590);

// ---------------------------------------------------------------- harbor
function drawHarbor(g, v) {
  g.fillStyle = grad(g, 0, 0, 0, 350, [[0, '#5d6bb5'], [0.45, '#c97b9b'], [0.78, '#f2a56b'], [1, '#ffd9a0']]);
  g.fillRect(0, 0, 600, 352);
  // sun (difference: smaller on the right)
  const sunR = v.has('sun') ? 33 : 47;
  const glow = g.createRadialGradient(208, 302, 6, 208, 302, 130);
  glow.addColorStop(0, 'rgba(255,224,150,0.95)');
  glow.addColorStop(1, 'rgba(255,224,150,0)');
  g.fillStyle = glow;
  g.fillRect(60, 160, 300, 200);
  circ(g, 208, 302, sunR, '#ffe9b0');
  circ(g, 208, 302, sunR * 0.82, '#fff3c9');
  cloud(g, 96, 84, 1.05, 'rgba(255,214,205,0.92)');
  cloud(g, 330, 60, 0.8, 'rgba(255,205,205,0.85)');
  cloud(g, 512, 118, 0.9, 'rgba(255,220,200,0.9)');
  cloud(g, 160, 168, 0.62, 'rgba(255,196,190,0.75)');
  // gulls (difference: one gull gone)
  bird(g, 86, 150, 1, '#3c3f63');
  if (!v.has('gull')) bird(g, 142, 112, 1.15, '#3c3f63');
  bird(g, 196, 140, 0.85, '#4a4d75');
  bird(g, 420, 88, 0.9, '#3c3f63');
  // far hills + shore houses (left)
  poly(g, [[0, 352], [0, 300], [90, 272], [180, 306], [250, 352]], '#7d6a9e');
  poly(g, [[600, 352], [600, 292], [520, 268], [452, 310], [420, 352]], '#8a739f');
  const house = (x, y, w, h, wall, roof) => {
    fillRR(g, x, y, w, h, 3, wall);
    poly(g, [[x - 6, y + 2], [x + w + 6, y + 2], [x + w / 2, y - h * 0.52]], roof);
  };
  house(18, 296, 62, 56, '#f3e2c7', '#b5524c');
  house(88, 308, 54, 44, '#e8d7ef', '#6d5a8f');
  house(148, 316, 46, 36, '#f7ecd2', '#c46a4a');
  windowPane(g, 36, 314, 16, 20, true);
  // difference: this window goes dark
  windowPane(g, 102, 322, 15, 18, !v.has('window'));
  windowPane(g, 162, 328, 13, 15, true);
  // lighthouse on rocks (right)
  poly(g, [[428, 356], [452, 322], [512, 318], [540, 356]], '#5d5470');
  poly(g, [[452, 330], [486, 312], [516, 330], [500, 356], [466, 356]], '#6e6384');
  const lhX = 484;
  poly(g, [[lhX - 21, 322], [lhX + 21, 322], [lhX + 15, 196], [lhX - 15, 196]], '#f6efe2');
  // difference: middle band changes colour
  poly(g, [[lhX - 19.4, 288], [lhX + 19.4, 288], [lhX + 17.8, 256], [lhX - 17.8, 256]], '#c64b4b');
  poly(g, [[lhX - 16.6, 232], [lhX + 16.6, 232], [lhX + 15.4, 206], [lhX - 15.4, 206]], v.has('lighthouse') ? '#2e4a7a' : '#c64b4b');
  fillRR(g, lhX - 18, 182, 36, 16, 3, '#333a52');
  fillRR(g, lhX - 11, 160, 22, 24, 3, '#ffe3a1');
  poly(g, [[lhX - 16, 162], [lhX + 16, 162], [lhX, 140]], '#333a52');
  circ(g, lhX, 136, 4, '#333a52');
  const beam = g.createLinearGradient(lhX - 10, 172, 300, 150);
  beam.addColorStop(0, 'rgba(255,227,161,0.5)');
  beam.addColorStop(1, 'rgba(255,227,161,0)');
  g.fillStyle = beam;
  poly(g, [[lhX - 10, 162], [292, 128], [292, 196], [lhX - 10, 184]], 'rgba(255,227,161,0.20)');
  windowPane(g, lhX - 7, 296, 14, 18, true, '#8a7a63');
  // sea
  g.fillStyle = grad(g, 0, 350, 0, 600, [[0, '#e8907c'], [0.18, '#7d7fae'], [0.45, '#3f6d96'], [1, '#274b73']]);
  g.fillRect(0, 350, 600, 250);
  // sun glitter path
  for (let i = 0; i < 26; i++) {
    const y = 358 + i * 6.4;
    const w = 16 + i * 3.4;
    const off = ((i * 37) % 29) - 14;
    ell(g, 208 + off, y, w, 2.4, `rgba(255,214,140,${0.55 - i * 0.016})`);
  }
  for (const [x, y, r] of waves) {
    curve(g, [[x - 12, y], [x, y - 4 - r * 3], [x + 12, y]], 'rgba(220,238,255,0.35)', 2);
  }
  // sailboat (centre)
  shadow(g, 302, 472, 74, 10);
  ell(g, 302, 468, 78, 8, 'rgba(20,40,80,0.35)');
  line(g, 302, 322, 302, 446, '#5b4636', 5);
  // difference: sail colour
  poly(g, [[308, 330], [308, 438], [366, 438]], v.has('sail') ? '#2fa8a0' : '#e85d4f');
  poly(g, [[296, 342], [296, 438], [248, 438]], '#fdf6e3');
  poly(g, [[308, 330], [308, 438], [366, 438]], 'rgba(0,0,0,0)');
  line(g, 308, 372, 340, 438, 'rgba(120,40,30,0.35)', 2);
  line(g, 296, 380, 268, 438, 'rgba(150,130,90,0.4)', 2);
  // difference: mast flag gone
  if (!v.has('flag')) poly(g, [[302, 320], [330, 327], [302, 336]], '#ffd166');
  poly(g, [[238, 440], [372, 440], [348, 470], [262, 470]], '#8a5a3b');
  poly(g, [[238, 440], [372, 440], [366, 452], [246, 452]], '#a06a42');
  fillRR(g, 282, 424, 40, 18, 4, '#6d5a8f');
  person(g, 302, 444, 0.62, '#ffd166');
  // small rowboat (left)
  poly(g, [[58, 434], [150, 434], [132, 458], [76, 458]], '#4f7d8c');
  fillRR(g, 62, 426, 84, 10, 4, '#6d9dab');
  line(g, 128, 430, 162, 460, '#8a5a3b', 4);
  circ(g, 96, 420, 11, '#e85d4f');
  circ(g, 96, 420, 6, '#fdf6e3');
  // buoy (difference: colour)
  const buoy = v.has('buoy') ? '#8b5cc7' : '#f2762e';
  poly(g, [[506, 486], [534, 486], [526, 456], [514, 456]], buoy);
  fillRR(g, 509, 466, 22, 8, 2, '#fdf6e3');
  circ(g, 520, 450, 6, buoy);
  ell(g, 520, 490, 30, 5, 'rgba(220,238,255,0.4)');
  // dock foreground
  poly(g, [[0, 600], [0, 528], [600, 512], [600, 600]], '#7a5638');
  for (let i = 0; i < 9; i++) {
    const y = 526 + i * 9;
    line(g, 0, y + 6, 600, y - 8, 'rgba(60,38,20,0.55)', 2);
  }
  for (let i = 0; i < 12; i++) line(g, 30 + i * 50, 524, 18 + i * 50, 600, 'rgba(60,38,20,0.35)', 2);
  fillRR(g, 24, 500, 12, 44, 3, '#5f4128');
  fillRR(g, 556, 492, 12, 44, 3, '#5f4128');
  curve(g, [[30, 508], [300, 528], [562, 500]], 'rgba(240,220,180,0.8)', 3);
  // crates + barrels
  fillRR(g, 176, 512, 52, 40, 3, '#a97a4a');
  line(g, 176, 512, 228, 552, '#7d5830', 3);
  line(g, 228, 512, 176, 552, '#7d5830', 3);
  fillRR(g, 190, 482, 44, 34, 3, '#bb8a55');
  line(g, 190, 482, 234, 516, '#8a6538', 3);
  ell(g, 212, 482, 22, 6, '#c99a63');
  for (const bx of [262, 300]) {
    fillRR(g, bx, 510, 34, 44, 8, '#8a5a3b');
    ell(g, bx + 17, 512, 17, 6, '#a06a42');
    line(g, bx + 2, 526, bx + 32, 526, '#5f4128', 3);
    line(g, bx + 2, 542, bx + 32, 542, '#5f4128', 3);
  }
  // pier sign (difference: number)
  fillRR(g, 104, 496, 8, 58, 3, '#5f4128');
  fillRR(g, 66, 492, 86, 34, 6, '#fdf6e3');
  rr(g, 66, 492, 86, 34, 6);
  g.strokeStyle = '#b5524c'; g.lineWidth = 3; g.stroke();
  text(g, v.has('sign') ? 'PIER 3' : 'PIER 7', 109, 510, 19, '#7a3b34');
  lampPost(g, 410, 556, 0.92, true);
  // difference: dock cat gone
  if (!v.has('cat')) cat(g, 462, 558, 0.95, '#33304d');
  // coiled rope + fish basket
  g.beginPath(); g.ellipse(368, 560, 26, 9, 0, 0, Math.PI * 2);
  g.strokeStyle = '#d9b878'; g.lineWidth = 5; g.stroke();
  g.beginPath(); g.ellipse(368, 560, 15, 5, 0, 0, Math.PI * 2); g.stroke();
  poly(g, [[492, 540], [536, 540], [528, 566], [500, 566]], '#b98a55');
  ell(g, 514, 538, 20, 7, '#9fc6dd');
  poly(g, [[500, 536], [486, 528], [488, 542]], '#7fb2cc');
  circ(g, 524, 536, 2.6, '#274b73');
}

// ---------------------------------------------------------------- cabin
function drawCabin(g, v) {
  g.fillStyle = grad(g, 0, 0, 0, 600, [[0, '#2c4a6e'], [0.5, '#4d7d8c'], [0.78, '#a8c6a2'], [1, '#7fae7a']]);
  g.fillRect(0, 0, 600, 600);
  circ(g, 508, 78, 30, '#f6efce');
  circ(g, 496, 70, 26, '#33557a');
  for (const [x, y, r] of starsA.slice(0, 60)) {
    if (y < 240) circ(g, x, y, 1 + r * 1.6, `rgba(255,250,220,${0.35 + r * 0.6})`);
  }
  cloud(g, 120, 70, 0.85, 'rgba(220,235,240,0.55)');
  cloud(g, 330, 110, 0.65, 'rgba(220,235,240,0.45)');
  // distant pine ridge
  poly(g, [[0, 360], [0, 268], [120, 232], [260, 262], [400, 228], [520, 262], [600, 240], [600, 360]], '#3d6b63');
  for (let i = 0; i < 14; i++) pine(g, 22 + i * 43, 330 - ((i * 29) % 34), 0.62, '#2f5a52', '#3d7264');
  // meadow
  g.fillStyle = grad(g, 0, 350, 0, 600, [[0, '#6fa96f'], [1, '#41784c']]);
  g.fillRect(0, 350, 600, 250);
  ell(g, 300, 372, 340, 42, '#7fb877');
  // stone path
  poly(g, [[252, 600], [292, 448], [330, 448], [392, 600]], '#c9b48c');
  const stones = [[308, 478, 26], [318, 512, 34], [306, 550, 42], [330, 584, 50]];
  for (const [x, y, w] of stones) ell(g, x, y, w / 2, w / 5.2, '#b8a37e');
  // cabin
  shadow(g, 268, 462, 170, 20);
  fillRR(g, 138, 300, 260, 152, 6, '#8a5f3d');
  for (let i = 0; i < 7; i++) line(g, 140, 322 + i * 20, 396, 322 + i * 20, 'rgba(70,44,22,0.5)', 3);
  for (const lx of [138, 384]) for (let i = 0; i < 7; i++) circ(g, lx + 7, 312 + i * 20, 7, '#a97a4a');
  poly(g, [[112, 306], [424, 306], [356, 216], [180, 216]], '#6d4630');
  poly(g, [[112, 306], [424, 306], [404, 284], [132, 284]], '#7d5236');
  for (let i = 0; i < 8; i++) line(g, 150 + i * 34, 300, 196 + i * 24, 224, 'rgba(50,30,16,0.35)', 3);
  fillRR(g, 190, 196, 34, 62, 3, '#9a8d84');       // chimney
  fillRR(g, 184, 188, 46, 14, 3, '#7d7168');
  // difference: smoke puffs shrink to one
  const puffs = v.has('smoke') ? [[214, 168, 13]] : [[212, 170, 13], [228, 146, 17], [252, 120, 22], [284, 98, 27]];
  for (const [x, y, r] of puffs) circ(g, x, y, r, 'rgba(240,244,248,0.85)');
  // door + wreath (difference: wreath gone)
  fillRR(g, 292, 356, 58, 96, 26, '#5f7d5a');
  rr(g, 292, 356, 58, 96, 26); g.strokeStyle = '#47603f'; g.lineWidth = 4; g.stroke();
  line(g, 321, 362, 321, 448, 'rgba(40,60,36,0.6)', 3);
  circ(g, 340, 406, 4.5, '#ffd166');
  if (!v.has('wreath')) {
    g.beginPath(); g.arc(321, 384, 15, 0, Math.PI * 2);
    g.strokeStyle = '#3e7d44'; g.lineWidth = 8; g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(g, 321 + Math.cos(a) * 15, 384 + Math.sin(a) * 15, 3.4, '#e85d4f');
    }
    poly(g, [[321, 402], [310, 414], [332, 414]], '#e85d4f');
  }
  // windows with curtains (difference: curtain colour)
  const curtain = v.has('curtain') ? '#3fae8c' : '#e85d4f';
  windowPane(g, 168, 340, 62, 66, true, '#5f4128');
  poly(g, [[170, 342], [192, 342], [186, 404], [170, 404]], curtain);
  poly(g, [[228, 342], [206, 342], [212, 404], [228, 404]], curtain);
  fillRR(g, 160, 408, 78, 12, 4, '#6d4630');
  flower(g, 178, 412, 0.9, '#f28bb4');
  flower(g, 199, 414, 0.9, '#ffd166');
  flower(g, 220, 412, 0.9, '#f28bb4');
  windowPane(g, 362, 330, 30, 40, true, '#5f4128');
  // porch lantern (difference: unlit)
  line(g, 272, 318, 272, 340, '#333a52', 3);
  const lit = !v.has('lantern');
  if (lit) {
    const gr = g.createRadialGradient(272, 356, 2, 272, 356, 52);
    gr.addColorStop(0, 'rgba(255,214,120,0.9)');
    gr.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(272, 356, 52, 0, Math.PI * 2); g.fill();
  }
  fillRR(g, 260, 340, 24, 32, 5, lit ? '#ffe3a1' : '#8d97b8');
  poly(g, [[256, 342], [288, 342], [272, 328]], '#333a52');
  // woodpile (difference: an extra row of logs)
  const rows = v.has('woodpile') ? 4 : 3;
  for (let rI = 0; rI < rows; rI++) {
    for (let i = 0; i < 4 - (rI === 3 ? 1 : 0); i++) {
      const x = 84 + i * 26 + (rI % 2) * 8, y = 446 - rI * 21;
      circ(g, x, y, 12, '#a97a4a');
      circ(g, x, y, 7.5, '#c99a63');
      circ(g, x, y, 3.4, '#a97a4a');
    }
  }
  fillRR(g, 58, 452, 112, 8, 3, '#6d4630');
  // fence + birdhouse (difference: birdhouse colour)
  for (let i = 0; i < 5; i++) {
    const x = 438 + i * 34;
    fillRR(g, x, 428, 9, 52, 3, '#a97a4a');
    poly(g, [[x - 1, 430], [x + 10, 430], [x + 4.5, 418]], '#a97a4a');
  }
  line(g, 434, 444, 584, 444, '#8a6538', 6);
  line(g, 434, 466, 584, 466, '#8a6538', 6);
  fillRR(g, 448, 368, 44, 48, 4, v.has('birdhouse') ? '#f28bb4' : '#ffd166');
  poly(g, [[442, 372], [498, 372], [470, 344]], '#b5524c');
  circ(g, 470, 390, 10, '#5f4128');
  line(g, 458, 408, 482, 408, '#5f4128', 4);
  bird(g, 470, 338, 0.8, '#3c3f63');
  // big pine right with owl (difference: owl gone)
  pine(g, 548, 420, 1.9, '#2f5a46', '#3d7260');
  if (!v.has('owl')) {
    ell(g, 522, 300, 13, 17, '#8a6538');
    circ(g, 517, 292, 6.5, '#f6efce');
    circ(g, 528, 292, 6.5, '#f6efce');
    circ(g, 517, 292, 3, '#33304d');
    circ(g, 528, 292, 3, '#33304d');
    poly(g, [[519, 298], [526, 298], [522.5, 303]], '#f2762e');
    poly(g, [[511, 282], [514, 272], [519, 281]], '#8a6538');
    poly(g, [[526, 281], [531, 272], [534, 282]], '#8a6538');
  }
  pine(g, 52, 452, 1.55, '#2f5a46', '#3d7260');
  roundTree(g, 96, 470, 0.9, '#3e7d44', '#57a05a', '#e85d4f');
  // mushrooms (difference: two extra)
  const shroom = (x, y, s) => {
    fillRR(g, x - 4 * s, y - 14 * s, 8 * s, 15 * s, 3 * s, '#f3e2c7');
    g.beginPath(); g.arc(x, y - 13 * s, 13 * s, Math.PI, 0); g.closePath();
    g.fillStyle = '#e85d4f'; g.fill();
    circ(g, x - 6 * s, y - 19 * s, 2.6 * s, '#fdf6e3');
    circ(g, x + 5 * s, y - 22 * s, 2.2 * s, '#fdf6e3');
  };
  shroom(428, 528, 1.15);
  shroom(458, 540, 0.85);
  if (v.has('mushrooms')) { shroom(398, 546, 0.95); shroom(486, 524, 0.75); }
  // bushes, flowers, fireflies, grass
  for (const [x, y, s] of [[150, 486, 1], [420, 492, 1.1], [540, 516, 1.2], [70, 540, 1.1]]) {
    circ(g, x, y, 26 * s, '#35704a');
    circ(g, x - 22 * s, y + 6 * s, 19 * s, '#417f52');
    circ(g, x + 22 * s, y + 6 * s, 19 * s, '#2f6440');
  }
  const petalCols = ['#f28bb4', '#ffd166', '#fdf6e3', '#c39bd3'];
  gardenFlowers.slice(0, 26).forEach(([x, y, r], i) => {
    if (x > 240 && x < 400 && y > 470) return;
    flower(g, x, y + 40, 0.8 + r * 0.5, petalCols[i % 4]);
  });
  for (const [x, y, r] of fireflies) {
    circ(g, x, y, 2.2, `rgba(255,240,170,${0.5 + r * 0.5})`);
    circ(g, x, y, 5, 'rgba(255,240,170,0.18)');
  }
  for (const [x, y, r] of grassTufts.slice(0, 34)) {
    line(g, x, y + 30, x - 4, y + 14 - r * 8, '#2f6440', 2.4);
    line(g, x + 4, y + 30, x + 7, y + 16 - r * 6, '#35704a', 2.4);
  }
  cat(g, 196, 492, 0.9, '#4a3226', -1);
}

export const SCENES_PART1 = [drawHarbor, drawCabin];

// ---------------------------------------------------------------- market
function drawMarket(g, v) {
  g.fillStyle = grad(g, 0, 0, 0, 460, [[0, '#7ec3e8'], [0.7, '#cdeef7'], [1, '#fdf3d8']]);
  g.fillRect(0, 0, 600, 470);
  circ(g, 74, 66, 30, '#ffe9a8');
  circ(g, 74, 66, 23, '#fff3c9');
  cloud(g, 210, 62, 0.9, 'rgba(255,255,255,0.95)');
  cloud(g, 470, 48, 0.75, 'rgba(255,255,255,0.9)');
  bird(g, 330, 96, 0.85, '#4a6d8c');
  bird(g, 378, 78, 0.7, '#4a6d8c');
  // clock tower (centre back)
  fillRR(g, 268, 120, 64, 300, 4, '#e8d7b8');
  for (let i = 0; i < 8; i++) line(g, 270, 150 + i * 34, 330, 150 + i * 34, 'rgba(160,130,90,0.4)', 2);
  poly(g, [[258, 124], [342, 124], [300, 62]], '#b5524c');
  circ(g, 300, 56, 5, '#ffd166');
  circ(g, 300, 168, 27, '#fdf6e3');
  g.beginPath(); g.arc(300, 168, 27, 0, Math.PI * 2);
  g.strokeStyle = '#7a5638'; g.lineWidth = 5; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(g, 300 + Math.cos(a) * 20, 168 + Math.sin(a) * 20, 1.8, '#7a5638');
  }
  // difference: clock hands move
  const [hA, mA] = v.has('clock') ? [2.2, 4.4] : [-1.05, 1.05];
  line(g, 300, 168, 300 + Math.cos(hA) * 13, 168 + Math.sin(hA) * 13, '#33304d', 4.5);
  line(g, 300, 168, 300 + Math.cos(mA) * 19, 168 + Math.sin(mA) * 19, '#33304d', 3.2);
  circ(g, 300, 168, 3.4, '#b5524c');
  windowPane(g, 288, 232, 24, 44, false, '#7a5638');
  fillRR(g, 284, 356, 32, 64, 14, '#6d4630');
  // buildings left + right
  const building = (x, w, top, wall, roof) => {
    fillRR(g, x, top, w, 420 - top, 3, wall);
    poly(g, [[x - 8, top + 4], [x + w + 8, top + 4], [x + w / 2, top - 44]], roof);
  };
  building(6, 128, 168, '#f6c177', '#b5524c');
  building(142, 118, 196, '#a8d8c8', '#4f7d8c');
  building(340, 118, 188, '#f3e2c7', '#c46a4a');
  building(466, 128, 160, '#e8b4c8', '#8f5a7a');
  windowPane(g, 34, 196, 34, 44, false, '#8a5a3b');
  windowPane(g, 84, 196, 34, 44, false, '#8a5a3b');
  // difference: cat in the upper window gone
  windowPane(g, 168, 224, 36, 46, false, '#4f6d63');
  if (!v.has('windowCat')) cat(g, 186, 268, 0.62, '#33304d');
  windowPane(g, 366, 216, 34, 44, false, '#8a5a3b');
  windowPane(g, 494, 190, 34, 44, false, '#7a4a63');
  windowPane(g, 544, 190, 34, 44, false, '#7a4a63');
  // flower boxes (difference: bloom colour on the right building)
  const flowerBox = (x, y, col) => {
    fillRR(g, x - 4, y, 46, 12, 3, '#6d4630');
    for (let i = 0; i < 4; i++) flower(g, x + 4 + i * 12, y + 4, 0.72, col);
  };
  flowerBox(32, 244, '#e85d4f');
  flowerBox(492, 238, v.has('flowers') ? '#ffd166' : '#f28bb4');
  // shop signs (difference: CAFE becomes CAFF)
  const sign = (x, y, w, label, bg, fg) => {
    fillRR(g, x, y, w, 38, 7, bg);
    text(g, label, x + w / 2, y + 20, 25, fg);
  };
  sign(18, 292, 104, 'BAKERY', '#7a3b34', '#fdf6e3');
  sign(156, 306, 92, v.has('sign') ? 'CAFF' : 'CAFE', '#2f6d63', '#fdf6e3');
  sign(356, 300, 88, 'BOOKS', '#5d4a8f', '#fdf6e3');
  sign(486, 288, 96, 'TOYS', '#b5524c', '#fdf6e3');
  windowPane(g, 30, 338, 80, 66, true, '#8a5a3b');
  windowPane(g, 164, 352, 64, 54, true, '#4f6d63');
  windowPane(g, 364, 346, 72, 60, true, '#8a5a3b');
  windowPane(g, 494, 334, 80, 70, true, '#7a4a63');
  // bunting across the street (difference: centre flag colour)
  const flagCols = ['#e85d4f', '#ffd166', '#2fa8a0', '#f28bb4'];
  const cols2 = Array.from({ length: 11 }, (_, i) => flagCols[i % 4]);
  if (v.has('bunting')) cols2[5] = '#8b5cc7';
  bunting(g, 8, 150, 300, 118, 44, cols2, 11, 1.05);
  bunting(g, 300, 118, 592, 146, 44, flagCols, 11, 1.05);
  // street
  g.fillStyle = grad(g, 0, 420, 0, 600, [[0, '#cbb59a'], [1, '#a68a6d']]);
  g.fillRect(0, 420, 600, 180);
  for (const [x, y, r] of cobbles) {
    ell(g, x, y, 13 + r * 9, 5 + r * 3, 'rgba(120,95,70,0.35)');
    ell(g, x - 2, y - 2, 10 + r * 7, 4 + r * 2, 'rgba(240,226,200,0.5)');
  }
  // left stall (difference: awning stripe colour)
  shadow(g, 104, 548, 104, 14);
  fillRR(g, 22, 470, 164, 74, 5, '#8a5a3b');
  fillRR(g, 22, 470, 164, 14, 5, '#a97a4a');
  for (const px of [30, 170]) fillRR(g, px, 404, 8, 74, 3, '#6d4630');
  const awn = v.has('awning') ? '#2fa8a0' : '#e85d4f';
  for (let i = 0; i < 7; i++) {
    const x = 12 + i * 27;
    poly(g, [[x, 404], [x + 27, 404], [x + 32, 436], [x - 5, 436]], i % 2 ? '#fdf6e3' : awn);
    ell(g, x + 13.5, 438, 14, 7, i % 2 ? '#fdf6e3' : awn);
  }
  // fruit crates (difference: apples turn green)
  const crate = (x, y, fruit) => {
    fillRR(g, x, y, 56, 34, 3, '#bb8a55');
    line(g, x, y + 12, x + 56, y + 12, '#8a6538', 3);
    for (let i = 0; i < 4; i++) {
      circ(g, x + 10 + i * 13, y - 2, 8, fruit);
      ell(g, x + 13 + i * 13, y - 10, 4.5, 2.4, '#57a05a', -0.5);
    }
  };
  crate(34, 492, v.has('apples') ? '#8fce62' : '#e8433f');
  crate(104, 492, '#f2994a');
  crate(68, 448, '#ffd166');
  // right stall: flowers + bread
  shadow(g, 500, 548, 104, 14);
  fillRR(g, 418, 470, 164, 74, 5, '#7a5638');
  fillRR(g, 418, 470, 164, 14, 5, '#97714a');
  for (const px of [426, 566]) fillRR(g, px, 404, 8, 74, 3, '#5f4128');
  for (let i = 0; i < 7; i++) {
    const x = 408 + i * 27;
    poly(g, [[x, 404], [x + 27, 404], [x + 32, 436], [x - 5, 436]], i % 2 ? '#8b5cc7' : '#fdf6e3');
    ell(g, x + 13.5, 438, 14, 7, i % 2 ? '#8b5cc7' : '#fdf6e3');
  }
  const bucket = (x, col) => {
    poly(g, [[x, 470], [x + 40, 470], [x + 34, 500], [x + 6, 500]], '#7d8ca3');
    for (let i = 0; i < 5; i++) flower(g, x + 6 + i * 8, 470, 0.95, col);
  };
  bucket(432, '#f28bb4');
  bucket(486, '#ffd166');
  bucket(536, '#e85d4f');
  for (let i = 0; i < 3; i++) {
    if (v.has('bread') && i === 1) continue;
    ell(g, 452 + i * 42, 524, 19, 10, '#e0a458');
  }
  // balloons (difference: the purple one is gone)
  const balloon = (x, y, col) => {
    curve(g, [[300, 520], [x + 14, (y + 520) / 2], [x, y + 34]], 'rgba(70,60,90,0.7)', 1.8);
    ell(g, x, y, 21, 26, col);
    ell(g, x - 7, y - 9, 6, 10, 'rgba(255,255,255,0.5)', -0.4);
    poly(g, [[x - 4, y + 25], [x + 4, y + 25], [x, y + 33]], col);
  };
  balloon(252, 420, '#e85d4f');
  balloon(300, 398, '#ffd166');
  if (!v.has('balloon')) balloon(348, 422, '#8b5cc7');
  // people (difference: hat gone)
  person(g, 300, 584, 1.05, '#2fa8a0');
  if (!v.has('hat')) {
    ell(g, 300, 510, 21, 6, '#f2c94c');
    fillRR(g, 287, 492, 26, 17, 6, '#f2c94c');
    fillRR(g, 287, 504, 26, 6, 2, '#e85d4f');
  }
  person(g, 214, 566, 0.92, '#e85d4f', '#c98a5e', '#22223a');
  person(g, 392, 570, 0.95, '#5d7dc7', '#f2c49b', '#7a4a2a');
  fillRR(g, 402, 516, 26, 30, 5, '#ffd166');   // shopping bag
  line(g, 408, 516, 415, 502, '#8a6538', 3);
  // bicycle (right foreground)
  const wheel = (x, y) => {
    g.beginPath(); g.arc(x, y, 21, 0, Math.PI * 2);
    g.strokeStyle = '#33304d'; g.lineWidth = 4; g.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      line(g, x - Math.cos(a) * 19, y - Math.sin(a) * 19, x + Math.cos(a) * 19, y + Math.sin(a) * 19, 'rgba(90,95,120,0.7)', 1.6);
    }
  };
  wheel(492, 572); wheel(552, 572);
  line(g, 492, 572, 518, 536, '#c64b4b', 4.5);
  line(g, 518, 536, 552, 572, '#c64b4b', 4.5);
  line(g, 492, 572, 524, 570, '#c64b4b', 4.5);
  line(g, 518, 536, 524, 570, '#c64b4b', 4.5);
  line(g, 512, 530, 528, 530, '#33304d', 5);
  line(g, 548, 536, 562, 530, '#33304d', 4);
  poly(g, [[540, 538], [572, 538], [566, 558], [546, 558]], '#bb8a55');
  flower(g, 550, 540, 0.85, '#f28bb4');
  flower(g, 562, 542, 0.85, '#ffd166');
  lampPost(g, 196, 540, 0.9, false);
  cat(g, 128, 576, 0.85, '#e08a3c', -1);
}

// ---------------------------------------------------------------- bakery
function drawBakery(g, v) {
  g.fillStyle = grad(g, 0, 0, 0, 600, [[0, '#f7e3c3'], [0.72, '#f3d3a8'], [1, '#d9a877']]);
  g.fillRect(0, 0, 600, 600);
  // wallpaper dots + wainscot
  for (let x = 24; x < 600; x += 48) for (let y = 26; y < 400; y += 48) circ(g, x, y, 3, 'rgba(190,130,80,0.28)');
  fillRR(g, 0, 404, 600, 10, 0, '#b57e52');
  // floor boards
  g.fillStyle = grad(g, 0, 414, 0, 600, [[0, '#c68d5a'], [1, '#9a683c']]);
  g.fillRect(0, 414, 600, 186);
  for (let i = 0; i < 7; i++) line(g, 0, 440 + i * 26, 600, 440 + i * 26, 'rgba(110,70,36,0.5)', 2.5);
  for (let i = 0; i < 8; i++) line(g, 40 + i * 76, 414, 10 + i * 76, 600, 'rgba(110,70,36,0.32)', 2.5);
  // big window (left) with street view + OPEN sign (difference)
  fillRR(g, 30, 56, 196, 252, 10, '#7a5638');
  g.save();
  rr(g, 42, 68, 172, 228, 7); g.clip();
  g.fillStyle = grad(g, 0, 68, 0, 296, [[0, '#8fd0ee'], [1, '#fdf3d8']]);
  g.fillRect(42, 68, 172, 228);
  circ(g, 76, 104, 19, '#ffe9a8');
  cloud(g, 150, 104, 0.62, 'rgba(255,255,255,0.95)');
  poly(g, [[42, 296], [42, 226], [96, 200], [150, 232], [214, 210], [214, 296]], '#8fb8a8');
  fillRR(g, 58, 222, 52, 74, 3, '#f6c177');
  poly(g, [[52, 226], [116, 226], [84, 196]], '#b5524c');
  fillRR(g, 150, 238, 46, 58, 3, '#e8b4c8');
  poly(g, [[144, 242], [202, 242], [173, 216]], '#8f5a7a');
  roundTree(g, 128, 300, 0.62, '#3e7d44', '#57a05a');
  g.restore();
  line(g, 128, 68, 128, 296, '#7a5638', 7);
  line(g, 42, 182, 214, 182, '#7a5638', 7);
  const open = !v.has('openSign');
  fillRR(g, 84, 238, 88, 36, 8, open ? '#2f6d63' : '#b5524c');
  text(g, open ? 'OPEN' : 'CLOSED', 128, 257, 19, '#fdf6e3');
  // awning valance over window
  for (let i = 0; i < 6; i++) {
    const x = 26 + i * 34;
    poly(g, [[x, 40], [x + 34, 40], [x + 30, 66], [x + 4, 66]], i % 2 ? '#fdf6e3' : '#e85d4f');
    ell(g, x + 17, 67, 15, 7, i % 2 ? '#fdf6e3' : '#e85d4f');
  }
  // menu board (difference: croissant price)
  fillRR(g, 252, 84, 150, 172, 8, '#3d4a42');
  rr(g, 252, 84, 150, 172, 8); g.strokeStyle = '#8a5a3b'; g.lineWidth = 7; g.stroke();
  text(g, '— MENU —', 327, 112, 21, '#ffd98a');
  const menu = [['Sourdough', '6'], ['Croissant', v.has('price') ? '8' : '3'], ['Berry tart', '5'], ['Cocoa', '4'], ['Day cake', '7']];
  menu.forEach(([item, price], i) => {
    const y = 144 + i * 23;
    text(g, item, 272, y, 18, '#f3ead8', 'left', 600);
    text(g, price, 382, y, 19, '#ffd98a', 'right', 700);
    line(g, 272, y + 11, 382, y + 11, 'rgba(243,234,216,0.25)', 1.4);
  });
  star(g, 327, 246, 8, '#ffd166');
  // clock (difference: hands)
  circ(g, 468, 104, 34, '#fdf6e3');
  g.beginPath(); g.arc(468, 104, 34, 0, Math.PI * 2);
  g.strokeStyle = '#7a5638'; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(g, 468 + Math.cos(a) * 25, 104 + Math.sin(a) * 25, 2, '#7a5638');
  }
  const [hA, mA] = v.has('clock') ? [0.6, -2.4] : [-1.9, 0.5];
  line(g, 468, 104, 468 + Math.cos(hA) * 16, 104 + Math.sin(hA) * 16, '#33304d', 4.5);
  line(g, 468, 104, 468 + Math.cos(mA) * 23, 104 + Math.sin(mA) * 23, '#33304d', 3.2);
  circ(g, 468, 104, 3.6, '#b5524c');
  // poster
  fillRR(g, 528, 66, 56, 76, 4, '#fdf6e3');
  circ(g, 556, 94, 15, '#f2994a');
  poly(g, [[536, 134], [556, 112], [576, 134]], '#57a05a');
  text(g, 'FRESH', 556, 152, 13, '#7a3b34');
  // shelves with jars (right; difference: one jar's contents)
  const jar = (x, y, col, lid = '#b5524c') => {
    fillRR(g, x, y, 30, 42, 6, 'rgba(220,240,248,0.75)');
    fillRR(g, x + 3, y + 12, 24, 27, 5, col);
    fillRR(g, x - 2, y - 7, 34, 10, 3, lid);
    poly(g, [[x + 6, y + 36], [x + 14, y + 4], [x + 19, y + 4], [x + 11, y + 36]], 'rgba(255,255,255,0.4)');
  };
  fillRR(g, 428, 238, 156, 10, 3, '#8a5a3b');
  jar(438, 190, '#e85d4f');
  jar(482, 190, v.has('jar') ? '#5d7dc7' : '#f28bb4');
  jar(526, 190, '#f2994a');
  fillRR(g, 428, 330, 156, 10, 3, '#8a5a3b');
  jar(438, 282, '#8fce62', '#2f6d63');
  jar(482, 282, '#ffd166', '#2f6d63');
  // loaves on lower shelf
  for (let i = 0; i < 2; i++) {
    ell(g, 540 + i * 4, 316 - i * 20, 24, 13, '#d99a55');
    line(g, 528 + i * 4, 310 - i * 20, 540 + i * 4, 304 - i * 20, '#b57e52', 3);
    line(g, 542 + i * 4, 310 - i * 20, 554 + i * 4, 304 - i * 20, '#b57e52', 3);
  }
  // hanging lamps (difference: middle shade colour)
  const lamp = (x, shade) => {
    line(g, x, 0, x, 58, '#5f4630', 3);
    const gr = g.createRadialGradient(x, 92, 2, x, 92, 62);
    gr.addColorStop(0, 'rgba(255,214,120,0.75)');
    gr.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, 92, 62, 0, Math.PI * 2); g.fill();
    poly(g, [[x - 30, 88], [x + 30, 88], [x + 12, 56], [x - 12, 56]], shade);
    circ(g, x, 92, 8, '#ffe3a1');
  };
  lamp(128, '#c46a4a');
  lamp(327, v.has('lamp') ? '#2fa8a0' : '#c46a4a');
  // counter with display case
  shadow(g, 300, 556, 262, 18);
  fillRR(g, 52, 430, 496, 118, 8, '#7a4a34');
  for (let i = 0; i < 6; i++) fillRR(g, 72 + i * 80, 448, 62, 82, 6, '#8a5a3f');
  bunting(g, 66, 446, 534, 446, 20, ['#e85d4f', '#ffd166', '#2fa8a0', '#f28bb4'], 13, 0.9);
  fillRR(g, 40, 414, 520, 22, 7, '#a97a4a');
  // glass case left: pastries
  fillRR(g, 66, 330, 190, 86, 8, 'rgba(205,235,248,0.5)');
  rr(g, 66, 330, 190, 86, 8); g.strokeStyle = '#8a5a3b'; g.lineWidth = 4; g.stroke();
  line(g, 66, 374, 256, 374, '#8a5a3b', 3);
  const cupcake = (x, y, icing) => {
    poly(g, [[x - 13, y], [x + 13, y], [x + 9, y + 18], [x - 9, y + 18]], '#c46a4a');
    circ(g, x - 8, y - 4, 8, icing); circ(g, x + 8, y - 4, 8, icing); circ(g, x, y - 11, 9, icing);
    circ(g, x, y - 20, 4, '#e8433f');
  };
  cupcake(102, 356, '#f28bb4'); cupcake(146, 356, '#fdf6e3'); cupcake(190, 356, '#8b5cc7'); cupcake(228, 356, '#ffd166');
  // croissant tray (difference: one croissant gone)
  ell(g, 160, 404, 74, 12, '#d9d3c8');
  const croissant = (x, y) => {
    ell(g, x, y, 20, 10, '#e0a458');
    ell(g, x - 14, y + 2, 9, 6, '#c98a42', 0.5);
    ell(g, x + 14, y + 2, 9, 6, '#c98a42', -0.5);
    line(g, x - 7, y - 8, x - 5, y + 7, '#b57e52', 2.4);
    line(g, x + 6, y - 8, x + 5, y + 7, '#b57e52', 2.4);
  };
  croissant(112, 396); croissant(152, 392);
  if (!v.has('croissant')) croissant(194, 396);
  croissant(228, 392);
  // tiered cake on stand (centre; difference: top cherry gone)
  line(g, 356, 414, 356, 388, '#8d97b8', 6);
  ell(g, 356, 390, 62, 10, '#d9d3c8');
  fillRR(g, 306, 346, 100, 42, 8, '#f6c6d8');
  fillRR(g, 306, 346, 100, 14, 7, '#fdf6e3');
  fillRR(g, 322, 310, 68, 38, 8, '#f28bb4');
  fillRR(g, 322, 310, 68, 13, 6, '#fdf6e3');
  for (let i = 0; i < 6; i++) circ(g, 318 + i * 16, 366, 4.5, '#e8433f');
  if (!v.has('cherry')) {
    circ(g, 356, 300, 9, '#e8433f');
    curve(g, [[356, 293], [362, 282], [370, 280]], '#3e7d44', 2.6);
    ell(g, 374, 282, 7, 3.6, '#57a05a', -0.4);
  }
  circ(g, 334, 304, 6, '#e8433f');
  circ(g, 378, 304, 6, '#e8433f');
  // till + plant (difference: plant bloom gone)
  fillRR(g, 452, 366, 62, 48, 6, '#4f6d63');
  fillRR(g, 462, 344, 42, 28, 5, '#fdf6e3');
  text(g, '12.50', 483, 359, 15, '#33304d');
  for (let rI = 0; rI < 2; rI++) for (let i = 0; i < 4; i++) circ(g, 466 + i * 12, 386 + rI * 14, 4, '#ffd98a');
  poly(g, [[536, 414], [572, 414], [564, 378], [544, 378]], '#c46a4a');
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    ell(g, 554 + Math.cos(a) * 22, 372 + Math.sin(a) * 22, 13, 6, i % 2 ? '#57a05a' : '#3e7d44', a);
  }
  if (!v.has('bloom')) flower(g, 554, 356, 1.15, '#f28bb4');
  // rug + sleeping cat (difference: cat gone)
  ell(g, 300, 572, 190, 24, '#b5524c');
  ell(g, 300, 572, 158, 18, '#c96a5e');
  ell(g, 300, 572, 120, 13, '#d98a7a');
  if (!v.has('cat')) {
    ell(g, 168, 566, 34, 15, '#e08a3c');
    circ(g, 198, 558, 14, '#e08a3c');
    poly(g, [[188, 548], [186, 534], [198, 544]], '#e08a3c');
    poly(g, [[202, 544], [210, 532], [212, 548]], '#e08a3c');
    curve(g, [[138, 570], [116, 566], [122, 550]], '#e08a3c', 7);
    line(g, 152, 554, 156, 572, 'rgba(140,80,30,0.7)', 4);
    line(g, 168, 552, 172, 572, 'rgba(140,80,30,0.7)', 4);
    curve(g, [[192, 558], [196, 561], [200, 558]], '#7a4a2a', 2.2);
    text(g, 'z', 222, 536, 17, '#8a6d9e');
    text(g, 'z', 236, 520, 13, '#8a6d9e');
  }
  person(g, 452, 560, 0.98, '#f28bb4', '#c98a5e', '#22223a');
  fillRR(g, 440, 506, 24, 34, 6, '#fdf6e3');   // apron
  bunting(g, 246, 262, 420, 252, 26, ['#e85d4f', '#ffd166', '#2fa8a0'], 7, 0.85);
}

// ---------------------------------------------------------------- observatory
function drawObservatory(g, v) {
  g.fillStyle = grad(g, 0, 0, 0, 600, [[0, '#141a3d'], [0.55, '#2c3468'], [0.82, '#5d4a8f'], [1, '#3d4a6e']]);
  g.fillRect(0, 0, 600, 600);
  // milky way band
  g.save();
  g.translate(300, 170); g.rotate(-0.5);
  const mw = g.createLinearGradient(0, -70, 0, 70);
  mw.addColorStop(0, 'rgba(200,205,255,0)');
  mw.addColorStop(0.5, 'rgba(200,205,255,0.20)');
  mw.addColorStop(1, 'rgba(200,205,255,0)');
  g.fillStyle = mw;
  g.fillRect(-420, -70, 840, 140);
  g.restore();
  for (const [x, y, r] of starsA) {
    circ(g, x, y, 0.8 + r * 1.9, `rgba(255,252,230,${0.4 + r * 0.6})`);
    if (r > 0.93) star(g, x, y, 6, 'rgba(255,240,190,0.9)');
  }
  // constellation (difference: an extra star joins it)
  const cons = [[96, 196], [140, 160], [188, 178], [226, 132], [272, 148]];
  for (let i = 0; i + 1 < cons.length; i++) {
    line(g, cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], 'rgba(190,205,255,0.55)', 1.8);
  }
  for (const [x, y] of cons) { circ(g, x, y, 4.4, '#fff3c9'); circ(g, x, y, 9, 'rgba(255,243,201,0.25)'); }
  if (v.has('constellation')) {
    line(g, 188, 178, 196, 226, 'rgba(190,205,255,0.55)', 1.8);
    circ(g, 196, 226, 4.4, '#fff3c9');
    circ(g, 196, 226, 9, 'rgba(255,243,201,0.25)');
  }
  // moon (difference: bigger shadow bite)
  circ(g, 500, 92, 38, '#f6efce');
  circ(g, 486, 84, 7, '#e3d9b8');
  circ(g, 512, 108, 5.5, '#e3d9b8');
  circ(g, 518, 76, 4.5, '#e3d9b8');
  if (v.has('moon')) circ(g, 472, 82, 30, '#1d2450');
  circ(g, 500, 92, 52, 'rgba(246,239,206,0.10)');
  // ringed planet (difference: ring gone)
  circ(g, 96, 84, 24, '#e8a87c');
  ell(g, 88, 76, 16, 6, '#f2c49b', -0.3);
  ell(g, 104, 94, 14, 5, '#d98a5e', -0.3);
  if (!v.has('ring')) {
    g.beginPath(); g.ellipse(96, 84, 44, 13, -0.32, 0, Math.PI * 2);
    g.strokeStyle = '#ffd98a'; g.lineWidth = 6; g.stroke();
  }
  circ(g, 150, 52, 7, '#a8d8c8');
  // comet (difference: gone)
  if (!v.has('comet')) {
    const tail = g.createLinearGradient(392, 70, 316, 128);
    tail.addColorStop(0, 'rgba(190,240,255,0.95)');
    tail.addColorStop(1, 'rgba(190,240,255,0)');
    g.fillStyle = tail;
    poly(g, [[392, 62], [310, 140], [330, 146], [398, 80]], 'rgba(170,225,255,0.55)');
    circ(g, 394, 70, 9, '#eafcff');
    circ(g, 394, 70, 16, 'rgba(190,240,255,0.35)');
  }
  // snowy hills
  poly(g, [[0, 430], [0, 356], [140, 316], [300, 352], [460, 318], [600, 356], [600, 430]], '#4a5a8c');
  poly(g, [[0, 430], [0, 392], [160, 360], [340, 390], [500, 362], [600, 390], [600, 430]], '#5d6fa3');
  g.fillStyle = grad(g, 0, 420, 0, 600, [[0, '#8fa3cc'], [1, '#dfe8f8']]);
  g.fillRect(0, 420, 600, 180);
  ell(g, 300, 436, 340, 34, '#aebfe0');
  // observatory building + dome
  shadow(g, 392, 512, 150, 18);
  fillRR(g, 292, 392, 204, 118, 8, '#e8e2d4');
  for (let i = 0; i < 5; i++) line(g, 294, 416 + i * 22, 494, 416 + i * 22, 'rgba(150,140,120,0.45)', 2.5);
  fillRR(g, 284, 378, 220, 20, 6, '#8d97b8');
  g.beginPath(); g.arc(394, 382, 96, Math.PI, 0); g.closePath();
  g.fillStyle = grad(g, 300, 286, 500, 382, [[0, '#c8d2e8'], [1, '#8d97b8']]);
  g.fill();
  g.beginPath(); g.arc(394, 382, 96, Math.PI, 0);
  g.strokeStyle = 'rgba(70,80,120,0.6)'; g.lineWidth = 3; g.stroke();
  for (let i = 1; i < 5; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    line(g, 394, 382, 394 + Math.cos(a) * 96, 382 + Math.sin(a) * 96, 'rgba(110,122,160,0.5)', 2.5);
  }
  // dome slit + telescope (difference: telescope colour)
  poly(g, [[374, 382], [414, 382], [404, 292], [384, 292]], '#232a52');
  const scope = v.has('telescope') ? '#c8ccd8' : '#c9973f';
  g.save();
  g.translate(394, 356); g.rotate(-0.72);
  fillRR(g, -16, -118, 32, 128, 10, scope);
  fillRR(g, -19, -128, 38, 20, 7, '#333a52');
  fillRR(g, -16, -70, 32, 10, 3, '#333a52');
  fillRR(g, -8, 8, 16, 26, 5, '#333a52');
  g.restore();
  circ(g, 394, 356, 13, '#333a52');
  // door, windows (difference: one window dark), sign (difference: number)
  fillRR(g, 368, 438, 52, 72, 22, '#5d4a8f');
  circ(g, 410, 476, 4.5, '#ffd166');
  windowPane(g, 314, 424, 34, 44, true, '#7a7264');
  windowPane(g, 442, 424, 34, 44, !v.has('window'), '#7a7264');
  fillRR(g, 440, 478, 52, 28, 5, '#333a52');
  text(g, v.has('sign') ? 'OBS 21' : 'OBS 12', 466, 493, 15, '#ffd98a');
  // keeper's cabin (left)
  shadow(g, 128, 508, 108, 14);
  fillRR(g, 52, 408, 152, 96, 6, '#7a5638');
  for (let i = 0; i < 4; i++) line(g, 54, 430 + i * 20, 202, 430 + i * 20, 'rgba(60,38,20,0.5)', 3);
  poly(g, [[36, 412], [220, 412], [176, 352], [80, 352]], '#5d4030');
  poly(g, [[36, 412], [220, 412], [204, 394], [52, 394]], '#f0f4fc');
  fillRR(g, 156, 330, 26, 40, 3, '#9a8d84');
  circ(g, 172, 316, 11, 'rgba(240,244,248,0.8)');
  circ(g, 188, 296, 15, 'rgba(240,244,248,0.65)');
  windowPane(g, 76, 432, 44, 48, true, '#5f4128');
  fillRR(g, 146, 436, 40, 68, 16, '#4f7d8c');
  circ(g, 178, 472, 4, '#ffd166');
  // path + lanterns (difference: right lantern unlit)
  poly(g, [[352, 600], [380, 510], [408, 510], [448, 600]], '#c4d2ec');
  lampPost(g, 300, 570, 0.88, true);
  lampPost(g, 500, 570, 0.88, !v.has('lantern'));
  // pines with snow + owl (difference: owl gone)
  const snowPine = (x, y, s) => {
    pine(g, x, y, s, '#274b5e', '#35657a');
    poly(g, [[x - 13 * s, y - 112 * s], [x + 13 * s, y - 112 * s], [x, y - 128 * s]], '#f0f4fc');
    ell(g, x - 16 * s, y - 66 * s, 15 * s, 5 * s, 'rgba(240,244,252,0.85)');
    ell(g, x + 18 * s, y - 40 * s, 17 * s, 5 * s, 'rgba(240,244,252,0.8)');
  };
  snowPine(36, 486, 1.25);
  snowPine(240, 472, 1.05);
  snowPine(556, 500, 1.5);
  snowPine(512, 452, 0.95);
  if (!v.has('owl')) {
    ell(g, 540, 392, 12, 16, '#6d5638');
    circ(g, 535, 384, 6, '#f6efce');
    circ(g, 545, 384, 6, '#f6efce');
    circ(g, 535, 384, 2.8, '#232a52');
    circ(g, 545, 384, 2.8, '#232a52');
    poly(g, [[537, 390], [543, 390], [540, 395]], '#f2762e');
  }
  // snowman + fox tracks + stars on snow
  circ(g, 250, 540, 26, '#f4f8ff');
  circ(g, 250, 502, 18, '#f4f8ff');
  circ(g, 244, 498, 2.6, '#232a52');
  circ(g, 256, 498, 2.6, '#232a52');
  poly(g, [[250, 502], [268, 506], [250, 509]], '#f2762e');
  fillRR(g, 232, 472, 36, 8, 3, '#333a52');
  fillRR(g, 239, 448, 22, 26, 3, '#333a52');
  fillRR(g, 239, 466, 22, 7, 2, v.has('scarf') ? '#2fa8a0' : '#e85d4f');
  circ(g, 250, 526, 3.4, '#333a52');
  circ(g, 250, 540, 3.4, '#333a52');
  line(g, 228, 516, 196, 496, '#8a6538', 4);
  line(g, 272, 516, 302, 492, '#8a6538', 4);
  for (const [x, y, r] of scatter(97, 40, 16, 448, 584, 592)) {
    star(g, x, y, 2.4 + r * 2.4, 'rgba(255,255,255,0.75)');
  }
  cat(g, 128, 540, 0.9, '#232a52');
}

// ---------------------------------------------------------------- garden
function drawGarden(g, v) {
  g.fillStyle = grad(g, 0, 0, 0, 440, [[0, '#6fc3e8'], [0.75, '#cdeef7'], [1, '#fdf3d8']]);
  g.fillRect(0, 0, 600, 450);
  circ(g, 528, 70, 34, '#ffe9a8');
  circ(g, 528, 70, 26, '#fff3c9');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(g, 528 + Math.cos(a) * 42, 70 + Math.sin(a) * 42, 528 + Math.cos(a) * 54, 70 + Math.sin(a) * 54, '#ffd166', 4);
  }
  cloud(g, 120, 66, 0.95, 'rgba(255,255,255,0.96)');
  cloud(g, 340, 48, 0.7, 'rgba(255,255,255,0.9)');
  bird(g, 238, 104, 0.9, '#4a6d8c');
  bird(g, 286, 84, 0.75, '#4a6d8c');
  bird(g, 392, 128, 0.7, '#4a6d8c');
  poly(g, [[0, 348], [0, 308], [150, 276], [320, 312], [470, 282], [600, 314], [600, 348]], '#a8d8b0');
  // a kite drifting over the party
  poly(g, [[150, 150], [186, 196], [150, 252], [114, 196]], '#e85d4f');
  poly(g, [[150, 150], [186, 196], [150, 196]], '#ffd166');
  poly(g, [[150, 196], [114, 196], [150, 252]], '#f28bb4');
  line(g, 150, 150, 150, 252, 'rgba(120,60,40,0.5)', 2);
  line(g, 114, 196, 186, 196, 'rgba(120,60,40,0.5)', 2);
  curve(g, [[150, 252], [138, 292], [158, 330]], 'rgba(70,60,90,0.7)', 2);
  for (const [kx, ky] of [[143, 278], [150, 306], [156, 332]]) {
    poly(g, [[kx, ky], [kx - 9, ky - 6], [kx - 9, ky + 6]], '#2fa8a0');
    poly(g, [[kx, ky], [kx + 9, ky - 6], [kx + 9, ky + 6]], '#2fa8a0');
  }
  curve(g, [[186, 196], [250, 260], [330, 330]], 'rgba(70,60,90,0.45)', 1.6);
  // hedge + lawn
  g.fillStyle = grad(g, 0, 330, 0, 600, [[0, '#7cc47a'], [1, '#47854e']]);
  g.fillRect(0, 330, 600, 270);
  for (let i = 0; i < 9; i++) {
    circ(g, 34 + i * 68, 344, 40, i % 2 ? '#3e7d44' : '#35704a');
    circ(g, 58 + i * 68, 326, 30, '#47854e');
  }
  for (const [x, y, r] of gardenFlowers.slice(0, 18)) {
    if (y > 500) continue;
    flower(g, x, y - 96, 0.75 + r * 0.4, ['#f28bb4', '#ffd166', '#fdf6e3'][Math.floor(r * 3) % 3]);
  }
  // trees (difference: apples gone from the left tree)
  roundTree(g, 84, 430, 1.5, '#35704a', '#57a05a', v.has('apples') ? null : '#e8433f');
  roundTree(g, 522, 436, 1.42, '#35704a', '#57a05a', '#f2994a');
  // bunting between trees
  bunting(g, 96, 300, 300, 268, 52, ['#e85d4f', '#ffd166', '#2fa8a0', '#f28bb4'], 9, 1.15);
  bunting(g, 300, 268, 508, 304, 52, ['#f28bb4', '#2fa8a0', '#ffd166', '#e85d4f'], 9, 1.15);
  // string lanterns (difference: one lantern changes colour)
  const lanternCols = ['#ffd166', '#f28bb4', '#8fd0ee', '#ffb27a', '#b8e6a0'];
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const x = 120 + t * 360;
    const y = 352 + Math.sin(t * Math.PI) * 30;
    line(g, x, y - 16, x, y, 'rgba(70,60,90,0.7)', 2);
    const col = i === 2 && v.has('lantern') ? '#8b5cc7' : lanternCols[i];
    ell(g, x, y + 14, 15, 18, col);
    line(g, x - 15, y + 14, x + 15, y + 14, 'rgba(120,80,40,0.45)', 2);
    ell(g, x, y + 14, 8, 18, 'rgba(255,255,255,0.28)');
  }
  curve(g, [[110, 340], [300, 392], [492, 344]], 'rgba(70,60,90,0.65)', 2.2);
  // picnic blanket (difference: check colour)
  shadow(g, 212, 548, 150, 16);
  const check = v.has('blanket') ? '#8b5cc7' : '#e85d4f';
  g.save();
  poly(g, [[84, 492], [330, 478], [366, 574], [110, 590]], '#fdf6e3');
  g.clip();
  for (let i = 0; i < 7; i++) fillRR(g, 84 + i * 42, 470, 21, 130, 0, check);
  g.globalAlpha = 0.55;
  for (let i = 0; i < 4; i++) fillRR(g, 70, 484 + i * 30, 320, 15, 0, check);
  g.globalAlpha = 1;
  g.restore();
  // picnic food: basket, sandwiches, jug
  fillRR(g, 118, 500, 62, 42, 6, '#bb8a55');
  curve(g, [[124, 502], [149, 470], [174, 502]], '#8a6538', 5);
  fillRR(g, 118, 514, 62, 9, 3, '#97714a');
  poly(g, [[206, 528], [240, 528], [223, 508]], '#fdf6e3');
  poly(g, [[206, 528], [240, 528], [223, 518]], '#8fce62');
  poly(g, [[238, 540], [272, 540], [255, 520]], '#fdf6e3');
  poly(g, [[238, 540], [272, 540], [255, 530]], '#f28bb4');
  fillRR(g, 292, 502, 30, 44, 8, '#8fd0ee');
  ell(g, 307, 504, 15, 6, '#cdeef7');
  circ(g, 300, 520, 5, '#ffd166');
  circ(g, 314, 534, 5, '#ffd166');
  // party table with cake (difference: one candle fewer)
  shadow(g, 462, 560, 118, 14);
  fillRR(g, 376, 470, 176, 16, 6, '#fdf6e3');
  poly(g, [[384, 486], [544, 486], [530, 548], [398, 548]], '#f6c6d8');
  for (let i = 0; i < 6; i++) ell(g, 400 + i * 27, 548, 14, 9, '#f6c6d8');
  fillRR(g, 428, 428, 84, 44, 8, '#fdf6e3');
  fillRR(g, 428, 428, 84, 15, 7, '#f28bb4');
  for (let i = 0; i < 5; i++) circ(g, 440 + i * 16, 456, 4.6, '#e8433f');
  const candles = v.has('candles') ? [444, 470, 496] : [440, 456, 470, 486, 500];
  for (const cx of candles) {
    fillRR(g, cx - 3, 402, 6, 26, 2, '#8fd0ee');
    ell(g, cx, 394, 4.6, 8, '#ffb27a');
    ell(g, cx, 396, 2.2, 4.4, '#ffe9a8');
  }
  // teapot + cups (difference: teapot colour)
  const pot = v.has('teapot') ? '#7fd8c8' : '#e87a5d';
  ell(g, 404, 452, 22, 17, pot);
  poly(g, [[384, 448], [366, 438], [382, 462]], pot);
  curve(g, [[424, 442], [442, 450], [424, 462]], pot, 5);
  circ(g, 404, 434, 6, pot);
  ell(g, 522, 464, 13, 8, '#fdf6e3');
  ell(g, 522, 461, 10, 5, '#c98a5e');
  // balloons tied to table (difference: one balloon colour)
  const balloon = (x, y, col) => {
    curve(g, [[540, 478], [x + 10, (y + 478) / 2], [x, y + 32]], 'rgba(70,60,90,0.65)', 1.8);
    ell(g, x, y, 20, 25, col);
    ell(g, x - 7, y - 8, 6, 10, 'rgba(255,255,255,0.5)', -0.4);
    poly(g, [[x - 4, y + 24], [x + 4, y + 24], [x, y + 32]], col);
  };
  balloon(556, 372, v.has('balloon') ? '#5d7dc7' : '#f28bb4');
  balloon(512, 348, '#ffd166');
  balloon(576, 416, '#2fa8a0');
  // birdbath with bird (difference: bird gone)
  fillRR(g, 306, 512, 12, 52, 4, '#b8c4d4');
  ell(g, 312, 566, 30, 8, '#9fb0c4');
  ell(g, 312, 508, 40, 12, '#c8d4e4');
  ell(g, 312, 505, 32, 8, '#8fd0ee');
  if (!v.has('bird')) {
    ell(g, 312, 488, 15, 11, '#5d7dc7', -0.25);
    circ(g, 326, 480, 8.5, '#5d7dc7');
    poly(g, [[333, 478], [344, 482], [333, 486]], '#f2994a');
    poly(g, [[298, 492], [282, 484], [292, 500]], '#4a68a8');
    ell(g, 310, 490, 9, 6, '#a8c4ee', -0.4);
    circ(g, 328, 478, 2.2, '#232a52');
  }
  // dog (difference: gone), butterfly (difference: gone)
  if (!v.has('dog')) {
    shadow(g, 150, 470, 42, 8);
    ell(g, 150, 446, 34, 20, '#e8d7b8');
    circ(g, 184, 430, 17, '#e8d7b8');
    ell(g, 176, 424, 8, 15, '#b57e52', 0.5);
    ell(g, 196, 438, 10, 7, '#f3e2c7');
    circ(g, 203, 434, 3.6, '#33304d');
    circ(g, 188, 426, 2.8, '#33304d');
    curve(g, [[118, 438], [98, 424], [104, 404]], '#e8d7b8', 8);
    for (const lx of [128, 142, 162, 174]) fillRR(g, lx, 458, 9, 16, 4, '#e8d7b8');
    circ(g, 146, 442, 9, '#d9b878');
    fillRR(g, 168, 440, 20, 7, 3, '#e85d4f');
  }
  if (!v.has('butterfly')) {
    ell(g, 238, 416, 14, 9, '#c39bd3', -0.6);
    ell(g, 262, 416, 14, 9, '#c39bd3', 0.6);
    ell(g, 240, 430, 10, 7, '#a87fc4', 0.6);
    ell(g, 260, 430, 10, 7, '#a87fc4', -0.6);
    ell(g, 250, 424, 4, 13, '#5d4a8f');
    curve(g, [[250, 412], [242, 400], [236, 398]], '#5d4a8f', 2);
    curve(g, [[250, 412], [258, 400], [264, 398]], '#5d4a8f', 2);
  }
  // tulip beds (difference: bloom colour on the left bed)
  const tulip = (x, y, col) => {
    line(g, x, y, x, y - 20, '#35704a', 3);
    poly(g, [[x - 7, y - 34], [x - 2, y - 24], [x, y - 36], [x + 3, y - 24], [x + 7, y - 34], [x + 6, y - 18], [x - 6, y - 18]], col);
    ell(g, x - 7, y - 8, 8, 3.6, '#47854e', -0.6);
  };
  ell(g, 92, 584, 96, 18, '#6d4a30');
  ell(g, 508, 584, 96, 18, '#6d4a30');
  for (let i = 0; i < 6; i++) tulip(36 + i * 24, 588, v.has('tulips') ? '#ffd166' : '#e8433f');
  for (let i = 0; i < 6; i++) tulip(452 + i * 24, 588, '#f28bb4');
  for (const [x, y, r] of grassTufts.slice(0, 30)) {
    line(g, x, y + 44, x - 4, y + 28 - r * 8, '#35704a', 2.4);
    line(g, x + 4, y + 44, x + 7, y + 30 - r * 6, '#47854e', 2.4);
  }
  person(g, 356, 470, 0.9, '#ffd166', '#f2c49b', '#4a3226');
  cat(g, 64, 496, 0.85, '#33304d', -1);
}

// ---------------------------------------------------------------- levels
export const LEVELS = [
  {
    id: 'harbor', name: 'Dawn Harbor', sub: 'First light on the pier', time: 210, draw: drawHarbor,
    diffs: [
      { id: 'sail', x: 336, y: 392, r: 40, label: 'the sail changed colour' },
      { id: 'flag', x: 314, y: 328, r: 26, label: 'the mast flag is gone' },
      { id: 'lighthouse', x: 484, y: 219, r: 30, label: 'a lighthouse band changed colour' },
      { id: 'gull', x: 142, y: 112, r: 28, label: 'a gull flew away' },
      { id: 'window', x: 110, y: 331, r: 26, label: 'a shore window went dark' },
      { id: 'buoy', x: 520, y: 468, r: 32, label: 'the buoy changed colour' },
      { id: 'sign', x: 109, y: 509, r: 34, label: 'the pier number changed' },
      { id: 'cat', x: 462, y: 540, r: 34, label: 'the dock cat is gone' },
      { id: 'sun', x: 208, y: 302, r: 50, label: 'the sun shrank' },
    ],
  },
  {
    id: 'cabin', name: 'Forest Cabin', sub: 'Dusk, woodsmoke and fireflies', time: 210, draw: drawCabin,
    diffs: [
      { id: 'smoke', x: 248, y: 124, r: 44, label: 'the chimney smoke thinned' },
      { id: 'curtain', x: 199, y: 373, r: 38, label: 'the curtains changed colour' },
      { id: 'wreath', x: 321, y: 384, r: 30, label: 'the door wreath is gone' },
      { id: 'owl', x: 522, y: 296, r: 32, label: 'the owl left the pine' },
      { id: 'mushrooms', x: 442, y: 532, r: 52, label: 'extra mushrooms sprouted' },
      { id: 'lantern', x: 272, y: 356, r: 30, label: 'the porch lantern went out' },
      { id: 'woodpile', x: 106, y: 416, r: 40, label: 'the woodpile grew a row' },
      { id: 'birdhouse', x: 470, y: 390, r: 36, label: 'the birdhouse changed colour' },
    ],
  },
  {
    id: 'market', name: 'Market Street', sub: 'Bunting, balloons and busy stalls', time: 260, draw: drawMarket,
    diffs: [
      { id: 'awning', x: 104, y: 420, r: 46, label: 'the stall awning changed colour' },
      { id: 'sign', x: 202, y: 323, r: 36, label: 'the cafe sign lost a letter' },
      { id: 'clock', x: 300, y: 168, r: 34, label: 'the tower clock shows a new time' },
      { id: 'balloon', x: 348, y: 422, r: 36, label: 'the purple balloon is gone' },
      { id: 'bunting', x: 154, y: 188, r: 36, label: 'a bunting flag changed colour' },
      { id: 'windowCat', x: 186, y: 250, r: 34, label: 'the window cat is gone' },
      { id: 'apples', x: 62, y: 498, r: 38, label: 'the apples turned green' },
      { id: 'flowers', x: 514, y: 238, r: 38, label: 'the window flowers changed colour' },
      { id: 'hat', x: 300, y: 502, r: 32, label: 'the straw hat is gone' },
      { id: 'bread', x: 494, y: 524, r: 34, label: 'a loaf was taken from the stall' },
    ],
  },
  {
    id: 'bakery', name: 'The Little Bakery', sub: 'Warm lamps and a sleeping cat', time: 260, draw: drawBakery,
    diffs: [
      { id: 'cherry', x: 356, y: 298, r: 30, label: 'the top cherry is gone' },
      { id: 'price', x: 372, y: 167, r: 32, label: 'the croissant price changed' },
      { id: 'lamp', x: 327, y: 74, r: 36, label: 'the middle lamp changed colour' },
      { id: 'cat', x: 172, y: 560, r: 46, label: 'the sleeping cat is gone' },
      { id: 'jar', x: 497, y: 212, r: 34, label: 'a jar changed colour' },
      { id: 'croissant', x: 194, y: 396, r: 32, label: 'a croissant was taken' },
      { id: 'openSign', x: 128, y: 256, r: 40, label: 'the shop sign flipped' },
      { id: 'clock', x: 468, y: 104, r: 38, label: 'the wall clock shows a new time' },
      { id: 'bloom', x: 554, y: 348, r: 32, label: 'the plant lost its bloom' },
    ],
  },
  {
    id: 'observatory', name: 'Observatory Night', sub: 'Comets, snow and a brass telescope', time: 290, draw: drawObservatory,
    diffs: [
      { id: 'moon', x: 486, y: 88, r: 42, label: 'the moon shadow grew' },
      { id: 'ring', x: 96, y: 84, r: 46, label: 'the planet lost its ring' },
      { id: 'comet', x: 356, y: 104, r: 48, label: 'the comet is gone' },
      { id: 'constellation', x: 196, y: 222, r: 32, label: 'a new star joined the constellation' },
      { id: 'telescope', x: 358, y: 312, r: 50, label: 'the telescope changed colour' },
      { id: 'window', x: 459, y: 446, r: 34, label: 'an observatory window went dark' },
      { id: 'sign', x: 466, y: 492, r: 34, label: 'the observatory number changed' },
      { id: 'owl', x: 540, y: 390, r: 32, label: 'the owl left the snowy pine' },
      { id: 'lantern', x: 500, y: 478, r: 36, label: 'a path lantern went out' },
      { id: 'scarf', x: 250, y: 470, r: 32, label: "the snowman's scarf changed colour" },
    ],
  },
  {
    id: 'garden', name: 'Garden Party', sub: 'Cake, bunting and one good dog', time: 290, draw: drawGarden,
    diffs: [
      { id: 'candles', x: 470, y: 416, r: 42, label: 'the cake has fewer candles' },
      { id: 'balloon', x: 556, y: 372, r: 36, label: 'a balloon changed colour' },
      { id: 'butterfly', x: 250, y: 420, r: 34, label: 'the butterfly fluttered off' },
      { id: 'teapot', x: 404, y: 448, r: 36, label: 'the teapot changed colour' },
      { id: 'blanket', x: 222, y: 534, r: 54, label: 'the picnic blanket changed colour' },
      { id: 'dog', x: 156, y: 438, r: 46, label: 'the dog wandered off' },
      { id: 'tulips', x: 92, y: 566, r: 50, label: 'the tulips changed colour' },
      { id: 'lantern', x: 300, y: 396, r: 34, label: 'a party lantern changed colour' },
      { id: 'bird', x: 312, y: 488, r: 34, label: 'the bird left the birdbath' },
      { id: 'apples', x: 84, y: 306, r: 52, label: 'the tree lost its apples' },
    ],
  },
];
