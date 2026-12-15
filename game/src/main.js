// Twinlight Trail — a spot-the-difference campaign of six painted scenes.
//
// Two near-identical pictures sit side by side. Click a difference in either
// one and it is ringed on both; the counter in the HUD says how many remain.
// Beat the clock, protect your streak, spend hints wisely, zoom with the
// magnifier, earn stars and unlock the trail. Keyboard-only play works too:
// arrows move the ring, Tab switches picture, Enter guesses, H hints,
// L lens, P pause, M mute, ? help.
//
// Static files only: no library, no network request, no external asset.
// Progress is kept in localStorage. ?shot=cover|market|lens|map renders the
// deterministic states the screenshots were taken from (see shots.js).

import { LEVELS } from './scenes.js';
import { SHOTS } from './shots.js';
import { Sound } from './audio.js';
import { grad, rr, fillRR, circ, ell, poly, line, text, star, bunting, shadow } from './art.js';

const W = 1280, H = 800, PANEL = 600;
const PANEL_Y = 104, LEFT_X = 28, RIGHT_X = 652;
const SAVE_KEY = 'twinlight-trail-v1';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shot = shotName ? SHOTS[shotName] : null;
const sound = new Sound();

// --------------------------------------------------------------- save data
function freshSave() {
  return { unlocked: 1, stars: LEVELS.map(() => 0), best: LEVELS.map(() => 0), muted: false };
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const s = { ...freshSave(), ...JSON.parse(raw) };
    s.unlocked = Math.min(Math.max(1, s.unlocked | 0), LEVELS.length);
    return s;
  } catch { return freshSave(); }
}
const save = loadSave();
sound.muted = !!save.muted;
function persist() {
  if (shot) return; // screenshot presets never touch the player's save
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

// --------------------------------------------------------------- state
const state = {
  screen: 'map',           // map | play
  overlay: null,           // null | pause | help | complete | timeout | finale
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),      // id -> timestamp, for the marker pop
  score: 0, streak: 0, bestStreak: 0, mistakes: 0,
  hintsLeft: 3, hintsUsed: 0,
  timeLeft: 0, lastTickSecond: -1,
  message: '',
  hintId: null, hintUntil: 0,
  lensOn: false, lens: null,       // {side, x, y} in scene coords
  cursor: { side: 1, x: 300, y: 300 },
  keyboardCursor: false,
  mouse: { x: -100, y: -100 },
  flashes: [],             // wrong-click X marks {side,x,y,until}
  floaters: [],            // floating score text {side,x,y,text,until,color}
  result: null,            // level-complete breakdown
  startedAt: 0,
};
let buttons = [];          // rebuilt every frame: {x,y,w,h,label,action,style}
let panelCache = [null, null];
const thumbCache = new Map();

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.length - state.found.size;
const now = () => (shot ? 900 : performance.now());

function renderScene(lv, variant) {
  const c = document.createElement('canvas');
  c.width = PANEL; c.height = PANEL;
  lv.draw(c.getContext('2d'), variant);
  return c;
}
function thumbnail(i) {
  if (!thumbCache.has(i)) thumbCache.set(i, renderScene(LEVELS[i], new Set()));
  return thumbCache.get(i);
}

function startLevel(i) {
  state.levelIndex = i;
  state.screen = 'play';
  state.overlay = null;
  state.found = new Set();
  state.foundAt = new Map();
  state.score = 0; state.streak = 0; state.bestStreak = 0; state.mistakes = 0;
  state.hintsLeft = 3; state.hintsUsed = 0;
  state.timeLeft = level().time;
  state.lastTickSecond = -1;
  state.hintId = null;
  state.lensOn = false; state.lens = null;
  state.flashes = []; state.floaters = [];
  state.result = null;
  state.cursor = { side: 1, x: 300, y: 300 };
  state.message = `${level().diffs.length} differences hide in ${level().name}. Click one in either picture!`;
  panelCache = [renderScene(level(), new Set()), renderScene(level(), new Set(level().diffs.map((d) => d.id)))];
  state.startedAt = performance.now();
}

function guess(side, x, y) {
  if (state.screen !== 'play' || state.overlay) return 'ignored';
  const hit = level().diffs.find((d) => !state.found.has(d.id)
    && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 26));
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, now());
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    if (state.hintId === hit.id) state.hintId = null;
    state.floaters.push({ side, x: hit.x, y: hit.y - 14, text: `+${points}`, until: now() + 1300, color: '#2f9e63' });
    sound.found(state.streak);
    if (remaining() === 0) { completeLevel(); return 'complete'; }
    state.message = state.streak >= 3
      ? `Streak x${state.streak}! ${remaining()} to go — ${hit.label}.`
      : `Found it — ${hit.label}. ${remaining()} to go.`;
    return 'found';
  }
  // A click on an already-found difference is not a mistake.
  const already = level().diffs.some((d) => state.found.has(d.id)
    && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 26));
  if (already) { state.message = 'That one is already ringed. Keep hunting!'; return 'already'; }
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 30);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.flashes.push({ side, x, y, until: now() + 750 });
  state.floaters.push({ side, x, y: y - 16, text: '-5s', until: now() + 1100, color: '#d64545' });
  state.message = 'Not there — minus five seconds. Look again…';
  sound.wrong();
  if (state.timeLeft <= 0) timeoutLevel();
  return 'wrong';
}

function useHint() {
  if (state.screen !== 'play' || state.overlay) return false;
  if (state.hintsLeft <= 0) { state.message = 'No hints left — trust your eyes!'; return false; }
  const pool = level().diffs.filter((d) => !state.found.has(d.id));
  if (!pool.length) return false;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = pick.id;
  state.hintUntil = now() + 2600;
  state.message = 'Hint spent — follow the pulsing rings.';
  sound.hint();
  return true;
}

function starsFor() {
  if (state.mistakes <= 1 && state.hintsUsed <= 1) return 3;
  if (state.mistakes <= 4 && state.hintsUsed <= 2) return 2;
  return 1;
}

function completeLevel() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  const stars = starsFor();
  state.score += timeBonus;
  state.result = {
    stars, timeBonus, mistakes: state.mistakes, hintsUsed: state.hintsUsed,
    bestStreak: state.bestStreak, score: state.score,
    timeUsed: level().time - state.timeLeft,
  };
  const i = state.levelIndex;
  save.stars[i] = Math.max(save.stars[i], stars);
  save.best[i] = Math.max(save.best[i], state.score);
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, i + 2));
  persist();
  state.overlay = i === LEVELS.length - 1 ? 'finale' : 'complete';
  state.message = 'Every difference found!';
  sound.complete();
}

function timeoutLevel() {
  state.overlay = 'timeout';
  state.message = "Time's up!";
  sound.timeout();
}

function goMap() {
  state.screen = 'map';
  state.overlay = null;
  sound.click();
}

// --------------------------------------------------------------- drawing
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function button(x, y, w, h, label, action, style = {}) {
  buttons.push({ x, y, w, h, label, action });
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  fillRR(g, x, y + 3, w, h, 12, 'rgba(10,12,34,0.45)');
  fillRR(g, x, y, w, h, 12, style.bg || (hover ? '#4a5aa8' : '#39477f'));
  if (style.ring) { rr(g, x, y, w, h, 12); g.strokeStyle = style.ring; g.lineWidth = 2.5; g.stroke(); }
  text(g, label, x + w / 2, y + h / 2 + 1, style.size || 16, style.fg || '#f2f4ff');
}

function drawBackground() {
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, '#232a55'], [0.6, '#1a2048'], [1, '#141a38']]);
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 120;
    circ(g, x, y, 1.4, 'rgba(255,244,200,0.35)');
  }
}

function drawHUD() {
  const lv = level();
  text(g, 'TWINLIGHT TRAIL', 30, 30, 21, '#ffd98a', 'left');
  text(g, `Level ${state.levelIndex + 1} · ${lv.name}`, 30, 60, 19, '#f2f4ff', 'left');
  text(g, lv.sub, 30, 83, 13.5, '#aab4e8', 'left', 600);
  // the remaining counter — the heart of the brief, big and central
  const cx = W / 2;
  fillRR(g, cx - 118, 12, 236, 66, 18, '#ffd166');
  fillRR(g, cx - 118, 12, 236, 66, 18, 'rgba(255,255,255,0)');
  rr(g, cx - 118, 12, 236, 66, 18); g.strokeStyle = '#e8a33d'; g.lineWidth = 3; g.stroke();
  text(g, String(remaining()), cx - 52, 46, 46, '#5d3a10');
  text(g, remaining() === 1 ? 'DIFFERENCE' : 'DIFFERENCES', cx + 42, 34, 15, '#7a4d14');
  text(g, 'LEFT TO FIND', cx + 42, 56, 15, '#7a4d14');
  // timer + score
  const urgent = state.timeLeft <= 30;
  text(g, fmtTime(state.timeLeft), 806, 34, 30, urgent ? '#ff8a7a' : '#f2f4ff', 'left');
  text(g, 'TIME', 806, 62, 12, '#aab4e8', 'left', 700);
  const frac = Math.max(0, Math.min(1, state.timeLeft / lv.time));
  fillRR(g, 806, 72, 150, 9, 5, '#39477f');
  fillRR(g, 806, 72, 150 * frac, 9, 5, urgent ? '#ff8a7a' : '#7fd8c8');
  text(g, state.score.toLocaleString('en-US'), 980, 34, 30, '#ffd98a', 'left');
  text(g, state.streak >= 2 ? `STREAK x${state.streak}` : 'SCORE', 980, 62, 12, '#aab4e8', 'left', 700);
  // buttons row (top right)
  button(1096, 14, 74, 34, `HINT ${state.hintsLeft}`, () => useHint(), { bg: state.hintsLeft ? '#2f6d63' : '#4a4d6e', size: 15 });
  button(1178, 14, 74, 34, 'LENS', () => { state.lensOn = !state.lensOn; sound.click(); }, { bg: state.lensOn ? '#b57e2e' : '#39477f', size: 15 });
  button(1096, 54, 74, 34, 'PAUSE', () => { state.overlay = 'pause'; sound.click(); }, { size: 15 });
  button(1178, 54, 74, 34, sound.muted ? 'MUTED' : 'SOUND', toggleMute, { size: 15 });
}

function toggleMute() {
  sound.muted = !sound.muted;
  save.muted = sound.muted;
  persist();
  if (!sound.muted) sound.click();
}

function panelFrame(x, label) {
  fillRR(g, x - 5, PANEL_Y - 5, PANEL + 10, PANEL + 10, 18, 'rgba(8,10,28,0.65)');
  g.save();
  rr(g, x, PANEL_Y, PANEL, PANEL, 14);
  g.clip();
}

function drawMarker(cx, cy, r, t, pop) {
  const scale = pop < 1 ? 0.4 + 0.6 * (1 - Math.pow(1 - pop, 3)) : 1;
  const rad = Math.max(21, r * 0.64) * scale;
  g.beginPath(); g.arc(cx, cy, rad + 5, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(20,40,30,0.45)'; g.lineWidth = 7; g.stroke();
  g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.strokeStyle = '#2fe08a'; g.lineWidth = 5; g.stroke();
  g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; g.stroke();
  // tick badge
  circ(g, cx + rad * 0.72, cy - rad * 0.72, 11, '#2f9e63');
  g.beginPath(); g.arc(cx + rad * 0.72, cy - rad * 0.72, 11, 0, Math.PI * 2);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.stroke();
  line(g, cx + rad * 0.72 - 5, cy - rad * 0.72, cx + rad * 0.72 - 1.5, cy - rad * 0.72 + 4, '#ffffff', 3);
  line(g, cx + rad * 0.72 - 1.5, cy - rad * 0.72 + 4, cx + rad * 0.72 + 5.5, cy - rad * 0.72 - 4.5, '#ffffff', 3);
}

function drawPanels(t) {
  const lv = level();
  [LEFT_X, RIGHT_X].forEach((px, side) => {
    panelFrame(px);
    g.drawImage(panelCache[side], px, PANEL_Y);
    // found markers ringed on BOTH pictures
    for (const d of lv.diffs) {
      if (!state.found.has(d.id)) continue;
      const pop = Math.min(1, (t - (state.foundAt.get(d.id) || 0)) / 380);
      drawMarker(px + d.x, PANEL_Y + d.y, d.r, t, pop);
    }
    // hint pulse
    if (state.hintId && t < state.hintUntil) {
      const d = lv.diffs.find((x) => x.id === state.hintId);
      if (d) {
        for (let i = 0; i < 3; i++) {
          const phase = ((t / 650) + i / 3) % 1;
          g.beginPath();
          g.arc(px + d.x, PANEL_Y + d.y, 18 + phase * 46, 0, Math.PI * 2);
          g.strokeStyle = `rgba(255,190,60,${0.95 - phase * 0.85})`;
          g.lineWidth = 5 - phase * 3;
          g.stroke();
        }
        circ(g, px + d.x, PANEL_Y + d.y, 6, '#ffbe3c');
      }
    }
    // wrong-click flashes
    state.flashes = state.flashes.filter((f) => f.until > t);
    for (const f of state.flashes) {
      if (f.side !== side) continue;
      const a = Math.max(0, (f.until - t) / 750);
      line(g, px + f.x - 15, PANEL_Y + f.y - 15, px + f.x + 15, PANEL_Y + f.y + 15, `rgba(230,60,60,${a})`, 6);
      line(g, px + f.x + 15, PANEL_Y + f.y - 15, px + f.x - 15, PANEL_Y + f.y + 15, `rgba(230,60,60,${a})`, 6);
    }
    // keyboard cursor ring
    if (state.keyboardCursor && state.cursor.side === side && !state.overlay) {
      const cxp = px + state.cursor.x, cyp = PANEL_Y + state.cursor.y;
      g.beginPath(); g.arc(cxp, cyp, 24, 0, Math.PI * 2);
      g.strokeStyle = '#ffffff'; g.lineWidth = 3.4; g.stroke();
      g.beginPath(); g.arc(cxp, cyp, 24, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(35,42,85,0.8)'; g.lineWidth = 1.4; g.stroke();
      circ(g, cxp, cyp, 3.4, '#ffffff');
      for (const [dx, dy] of [[0, -32], [0, 32], [-32, 0], [32, 0]]) {
        line(g, cxp + dx * 0.78, cyp + dy * 0.78, cxp + dx, cyp + dy, '#ffffff', 3.4);
      }
    }
    g.restore();
    // picture label chip
    fillRR(g, px + 14, PANEL_Y + 14, side === 0 ? 118 : 168, 30, 15, 'rgba(20,26,56,0.78)');
    text(g, side === 0 ? 'A · ORIGINAL' : 'B · SPOT IT HERE', px + (side === 0 ? 73 : 98), PANEL_Y + 30, 14, '#f2f4ff');
  });
  // magnifier lens over whichever picture the pointer is on
  if (state.lensOn && state.lens && !state.overlay) drawLens(state.lens);
  // floating score text
  state.floaters = state.floaters.filter((f) => f.until > t);
  for (const f of state.floaters) {
    const px = f.side === 0 ? LEFT_X : RIGHT_X;
    const rise = (1300 - (f.until - t)) / 1300;
    g.globalAlpha = Math.max(0, 1 - rise * 0.9);
    text(g, f.text, px + f.x, PANEL_Y + f.y - rise * 42, 25, f.color);
    g.globalAlpha = 1;
  }
}

function drawLens(lens) {
  const px = lens.side === 0 ? LEFT_X : RIGHT_X;
  const cx = px + lens.x, cy = PANEL_Y + lens.y;
  const R = 94, zoom = 1.65, src = (R * 2) / zoom;
  g.save();
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
  g.drawImage(panelCache[lens.side],
    lens.x - src / 2, lens.y - src / 2, src, src,
    cx - R, cy - R, R * 2, R * 2);
  // markers inside the lens, magnified too
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const mx = cx + (d.x - lens.x) * zoom, my = cy + (d.y - lens.y) * zoom;
    if (Math.hypot(mx - cx, my - cy) < R + 30) drawMarker(mx, my, d.r * zoom * 0.8, now(), 1);
  }
  const sheen = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.fillStyle = sheen;
  g.fillRect(cx - R, cy - R, R * 2, R * 2);
  g.restore();
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2);
  g.strokeStyle = '#ffd166'; g.lineWidth = 7; g.stroke();
  g.beginPath(); g.arc(cx, cy, R + 5, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(20,26,56,0.85)'; g.lineWidth = 3; g.stroke();
  line(g, cx + R * 0.72, cy + R * 0.72, cx + R * 0.72 + 44, cy + R * 0.72 + 44, '#8a5a3b', 17);
  line(g, cx + R * 0.72, cy + R * 0.72, cx + R * 0.72 + 44, cy + R * 0.72 + 44, '#a97a4a', 11);
  fillRR(g, cx - 52, cy - R - 34, 104, 26, 13, 'rgba(20,26,56,0.85)');
  text(g, 'MAGNIFIER x1.65', cx, cy - R - 20, 13, '#ffd98a');
}

function drawFooter() {
  const lv = level();
  // progress pips
  const total = lv.diffs.length;
  const startX = 30;
  text(g, `FOUND ${state.found.size}/${total}`, startX, 726, 14, '#aab4e8', 'left');
  for (let i = 0; i < total; i++) {
    const x = startX + 16 + i * 30, y = 756;
    if (i < state.found.size) {
      circ(g, x, y, 11, '#2f9e63');
      line(g, x - 5, y, x - 1.5, y + 4, '#ffffff', 3);
      line(g, x - 1.5, y + 4, x + 5.5, y - 4.5, '#ffffff', 3);
    } else {
      g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2);
      g.strokeStyle = '#5d6bb5'; g.lineWidth = 2.6; g.stroke();
      text(g, '?', x, y + 1, 14, '#8d97c8');
    }
  }
  text(g, state.message, W / 2 + 60, 742, 18, '#f2f4ff');
  text(g, 'Click either picture · H hint · L lens · Arrows+Enter · P pause · M mute', W - 30, 772, 13.5, '#8d97c8', 'right', 600);
  button(W - 150, 716, 120, 38, 'TRAIL MAP', goMap, { size: 15 });
}

function drawMap(t) {
  drawBackground();
  bunting(g, 40, 26, 430, 10, 34, ['#e85d4f', '#ffd166', '#2fa8a0', '#f28bb4'], 9, 1);
  bunting(g, 850, 10, 1240, 26, 34, ['#f28bb4', '#2fa8a0', '#ffd166', '#e85d4f'], 9, 1);
  text(g, 'TWINLIGHT TRAIL', W / 2, 58, 52, '#ffd98a');
  text(g, 'Six painted places, each hiding a handful of changes. Spot them all before the clock runs out.', W / 2, 100, 17.5, '#cdd6ff', 'center', 600);
  const totalStars = save.stars.reduce((a, b) => a + b, 0);
  const totalBest = save.best.reduce((a, b) => a + b, 0);
  fillRR(g, W / 2 - 210, 118, 420, 34, 17, 'rgba(57,71,127,0.75)');
  star(g, W / 2 - 168, 136, 11, '#ffd166');
  text(g, `${totalStars} / ${LEVELS.length * 3} stars      Best trail score ${totalBest.toLocaleString('en-US')}`, W / 2 + 14, 136, 16, '#f2f4ff');
  const cardW = 392, cardH = 246, gapX = 24, gapY = 20, x0 = (W - cardW * 3 - gapX * 2) / 2, y0 = 168;
  LEVELS.forEach((lv, i) => {
    const x = x0 + (i % 3) * (cardW + gapX);
    const y = y0 + Math.floor(i / 3) * (cardH + gapY);
    const unlocked = i < save.unlocked;
    const hover = unlocked && state.mouse.x >= x && state.mouse.x <= x + cardW && state.mouse.y >= y && state.mouse.y <= y + cardH;
    shadow(g, x + cardW / 2, y + cardH + 8, cardW / 2 - 16, 12);
    fillRR(g, x, y, cardW, cardH, 18, hover ? '#39477f' : '#2a3468');
    rr(g, x, y, cardW, cardH, 18);
    g.strokeStyle = hover ? '#ffd166' : '#46538f'; g.lineWidth = hover ? 3.4 : 2; g.stroke();
    g.save();
    rr(g, x + 12, y + 12, cardW - 24, 138, 12); g.clip();
    // a wide crop of the real scene painting
    g.drawImage(thumbnail(i), 0, 150, PANEL, 300, x + 12, y + 12, cardW - 24, 138);
    if (!unlocked) {
      g.fillStyle = 'rgba(16,20,46,0.72)';
      g.fillRect(x + 12, y + 12, cardW - 24, 138);
    }
    g.restore();
    fillRR(g, x + 24, y + 24, 86, 28, 14, 'rgba(20,26,56,0.82)');
    text(g, `LEVEL ${i + 1}`, x + 67, y + 39, 14, '#ffd98a');
    if (!unlocked) {
      circ(g, x + cardW / 2, y + 74, 24, 'rgba(20,26,56,0.9)');
      rr(g, x + cardW / 2 - 13, y + 72, 26, 20, 4);
      g.strokeStyle = '#ffd98a'; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(x + cardW / 2, y + 72, 10, Math.PI, 0);
      g.strokeStyle = '#ffd98a'; g.lineWidth = 4; g.stroke();
      circ(g, x + cardW / 2, y + 82, 3.6, '#ffd98a');
      text(g, 'Finish the level before to unlock', x + cardW / 2, y + 124, 15, '#cdd6ff');
    }
    text(g, lv.name, x + 24, y + 176, 24, '#f2f4ff', 'left');
    text(g, `${lv.diffs.length} differences · ${fmtTime(lv.time)} clock`, x + 24, y + 204, 15, '#aab4e8', 'left', 600);
    for (let s = 0; s < 3; s++) {
      star(g, x + cardW - 92 + s * 34, y + 178, 14, s < save.stars[i] ? '#ffd166' : '#46538f');
    }
    text(g, save.best[i] ? `Best ${save.best[i].toLocaleString('en-US')}` : 'Not played yet', x + cardW - 24, y + 206, 14.5, '#ffd98a', 'right', 700);
    if (unlocked) buttons.push({ x, y, w: cardW, h: cardH, label: lv.name, action: () => { sound.click(); startLevel(i); } });
  });
  text(g, 'Click a place to play · Keys 1-6 jump straight in · Click a difference in either picture — it rings on both', W / 2, 716, 16, '#cdd6ff', 'center', 600);
  text(g, 'Wrong clicks cost 5 seconds · Hints pulse the hiding place · L opens the magnifier · Streaks multiply your score', W / 2, 744, 15, '#8d97c8', 'center', 600);
  button(W - 150, 756, 120, 34, sound.muted ? 'MUTED' : 'SOUND', toggleMute, { size: 14 });
}

function overlayPanel(w, h) {
  g.fillStyle = 'rgba(10,13,34,0.68)';
  g.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  shadow(g, W / 2, y + h + 12, w / 2 - 20, 14);
  fillRR(g, x, y, w, h, 24, '#f7efdd');
  rr(g, x, y, w, h, 24); g.strokeStyle = '#e8a33d'; g.lineWidth = 4; g.stroke();
  return { x, y };
}

function drawOverlay(t) {
  if (!state.overlay) return;
  if (state.overlay === 'pause' || state.overlay === 'help') {
    if (state.overlay === 'pause') {
      // cover both pictures while paused — no studying them for free
      fillRR(g, LEFT_X, PANEL_Y, PANEL, PANEL, 14, '#232a55');
      fillRR(g, RIGHT_X, PANEL_Y, PANEL, PANEL, 14, '#232a55');
      text(g, 'PAUSED', LEFT_X + PANEL / 2, PANEL_Y + PANEL / 2, 44, '#46538f');
      text(g, 'PAUSED', RIGHT_X + PANEL / 2, PANEL_Y + PANEL / 2, 44, '#46538f');
    }
    const { x, y } = overlayPanel(560, state.overlay === 'help' ? 470 : 360);
    text(g, state.overlay === 'help' ? 'HOW TO PLAY' : 'PAUSED', W / 2, y + 52, 36, '#5d3a10');
    if (state.overlay === 'help') {
      const lines = [
        'Two pictures, a few sneaky changes.',
        'Click a difference in EITHER picture —',
        'it is ringed on both, and the counter drops.',
        '',
        'Wrong click: -5 seconds and your streak ends.',
        'Hint (H): pulses a hiding place, costs 50.',
        'Magnifier (L): zoom in while you hunt.',
        'Arrows + Tab + Enter play by keyboard.',
        'Finish fast and clean for three stars.',
      ];
      lines.forEach((ln, i) => text(g, ln, W / 2, y + 104 + i * 27, 17.5, '#4a3a28', 'center', 600));
      button(W / 2 - 110, y + 392, 220, 48, 'BACK TO IT', () => { state.overlay = null; sound.click(); }, { bg: '#2f9e63', size: 18 });
    } else {
      text(g, `${level().name} is waiting. The pictures are covered — no peeking!`, W / 2, y + 104, 16.5, '#4a3a28', 'center', 600);
      text(g, `${remaining()} differences left · ${fmtTime(state.timeLeft)} on the clock`, W / 2, y + 134, 16.5, '#4a3a28', 'center', 600);
      button(W / 2 - 230, y + 196, 210, 52, 'RESUME', () => { state.overlay = null; sound.click(); }, { bg: '#2f9e63', size: 18 });
      button(W / 2 + 20, y + 196, 210, 52, 'RESTART', () => startLevel(state.levelIndex), { size: 18 });
      button(W / 2 - 110, y + 268, 220, 48, 'TRAIL MAP', goMap, { size: 17 });
    }
    return;
  }
  if (state.overlay === 'timeout') {
    const { y } = overlayPanel(560, 380);
    text(g, "TIME'S UP", W / 2, y + 58, 42, '#b5524c');
    text(g, `You found ${state.found.size} of ${level().diffs.length} in ${level().name}.`, W / 2, y + 116, 19, '#4a3a28', 'center', 600);
    text(g, 'The remaining rings show where they were hiding.', W / 2, y + 148, 16.5, '#7a6a52', 'center', 600);
    // reveal the unfound ones behind the panel edges is impossible; list them
    const missed = level().diffs.filter((d) => !state.found.has(d.id)).slice(0, 3);
    missed.forEach((d, i) => text(g, `· ${d.label}`, W / 2, y + 186 + i * 26, 16, '#7a6a52', 'center', 600));
    button(W / 2 - 230, y + 278, 210, 52, 'TRY AGAIN', () => startLevel(state.levelIndex), { bg: '#2f9e63', size: 18 });
    button(W / 2 + 20, y + 278, 210, 52, 'TRAIL MAP', goMap, { size: 18 });
    return;
  }
  // complete / finale
  const r = state.result;
  const finale = state.overlay === 'finale';
  const { y } = overlayPanel(620, finale ? 500 : 460);
  text(g, finale ? 'TRAIL COMPLETE!' : 'LEVEL COMPLETE!', W / 2, y + 54, 40, '#5d3a10');
  text(g, finale ? 'Every painted place, every sneaky change — found.' : `${level().name} — every difference found.`, W / 2, y + 94, 17, '#7a6a52', 'center', 600);
  for (let s = 0; s < 3; s++) {
    const pop = shot ? 1 : Math.min(1, Math.max(0, (t - state.foundAt.get(level().diffs[level().diffs.length - 1].id) - s * 260) / 320));
    const scale = 0.3 + 0.7 * pop;
    star(g, W / 2 - 76 + s * 76, y + 150, 34 * scale, s < r.stars ? '#ffb52e' : '#d9cdb2');
    if (s < r.stars) star(g, W / 2 - 76 + s * 76, y + 150, 34 * scale, 'rgba(255,255,255,0)');
  }
  const rows = [
    ['Differences found', `${level().diffs.length} / ${level().diffs.length}`],
    ['Time', fmtTime(r.timeUsed)],
    ['Mistakes', String(r.mistakes)],
    ['Hints used', String(r.hintsUsed)],
    ['Best streak', `x${r.bestStreak}`],
    ['Time bonus', `+${r.timeBonus}`],
  ];
  if (finale) {
    rows.push(['Trail stars', `${save.stars.reduce((a, b) => a + b, 0)} / ${LEVELS.length * 3}`]);
    rows.push(['Best trail score', save.best.reduce((a, b) => a + b, 0).toLocaleString('en-US')]);
  }
  rows.forEach(([k, val], i) => {
    const ry = y + 206 + i * 30;
    text(g, k, W / 2 - 170, ry, 17, '#7a6a52', 'left', 600);
    text(g, val, W / 2 + 170, ry, 17, '#4a3a28', 'right', 700);
  });
  const scoreY = y + 206 + rows.length * 30 + 8;
  text(g, `SCORE  ${r.score.toLocaleString('en-US')}`, W / 2, scoreY, 30, '#b57e2e');
  const btnY = scoreY + 30;
  if (!finale) {
    button(W / 2 - 300, btnY, 190, 52, 'NEXT LEVEL', () => startLevel(state.levelIndex + 1), { bg: '#2f9e63', size: 18 });
    button(W / 2 - 95, btnY, 190, 52, 'REPLAY', () => startLevel(state.levelIndex), { size: 18 });
    button(W / 2 + 110, btnY, 190, 52, 'TRAIL MAP', goMap, { size: 18 });
  } else {
    button(W / 2 - 230, btnY, 210, 52, 'PLAY AGAIN', () => startLevel(0), { bg: '#2f9e63', size: 18 });
    button(W / 2 + 20, btnY, 210, 52, 'TRAIL MAP', goMap, { size: 18 });
  }
}

// --------------------------------------------------------------- input
function toGameCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL) return { side: 0, x: x - LEFT_X, y: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL) return { side: 1, x: x - RIGHT_X, y: y - PANEL_Y };
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGameCoords(ev);
  state.mouse = p;
  const panel = panelAt(p.x, p.y);
  if (panel && state.screen === 'play') {
    state.lens = panel;
    state.cursor = { side: panel.side, x: panel.x, y: panel.y };
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  sound.ensure();
  const p = toGameCoords(ev);
  state.mouse = p;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.screen === 'play' && !state.overlay) {
    const panel = panelAt(p.x, p.y);
    if (panel) {
      state.keyboardCursor = false;
      guess(panel.side, panel.x, panel.y);
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  sound.ensure();
  if (key === 'm') { toggleMute(); return; }
  if (state.screen === 'map') {
    const n = Number(key);
    if (n >= 1 && n <= LEVELS.length && n <= save.unlocked) startLevel(n - 1);
    return;
  }
  if (key === 'p' || key === 'escape') {
    state.overlay = state.overlay === 'pause' ? null : (state.overlay ? state.overlay : 'pause');
    if (key === 'escape' && state.overlay === 'help') state.overlay = null;
    return;
  }
  if (key === '?') { state.overlay = state.overlay === 'help' ? null : 'help'; return; }
  if (state.overlay) {
    if (key === 'enter' && state.overlay === 'complete') startLevel(state.levelIndex + 1);
    if (key === 'enter' && state.overlay === 'timeout') startLevel(state.levelIndex);
    return;
  }
  const step = ev.shiftKey ? 4 : 15;
  const move = (dx, dy) => {
    state.keyboardCursor = true;
    state.cursor.x = Math.max(8, Math.min(PANEL - 8, state.cursor.x + dx));
    state.cursor.y = Math.max(8, Math.min(PANEL - 8, state.cursor.y + dy));
    state.lens = { ...state.cursor };
  };
  if (key === 'arrowleft' || key === 'a') move(-step, 0);
  else if (key === 'arrowright' || key === 'd') move(step, 0);
  else if (key === 'arrowup' || key === 'w') move(0, -step);
  else if (key === 'arrowdown' || key === 's') move(0, step);
  else if (key === 'tab') { ev.preventDefault(); state.keyboardCursor = true; state.cursor.side = 1 - state.cursor.side; state.lens = { ...state.cursor }; }
  else if (key === 'enter' || key === ' ') guess(state.cursor.side, state.cursor.x, state.cursor.y);
  else if (key === 'h') useHint();
  else if (key === 'l') { state.lensOn = !state.lensOn; state.lens = { ...state.cursor }; }
});

// --------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(tms) {
  const dt = Math.min(0.1, (tms - lastFrame) / 1000);
  lastFrame = tms;
  const t = shot ? 900 : tms;
  if (!shot && state.screen === 'play' && !state.overlay) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      if (sec <= 10 && sec > 0) sound.tick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeoutLevel(); }
  }
  buttons = [];
  if (state.screen === 'map') {
    drawMap(t);
  } else {
    drawBackground();
    drawHUD();
    drawPanels(t);
    drawFooter();
    drawOverlay(t);
  }
  requestAnimationFrame(frame);
}

// --------------------------------------------------------------- boot
if (shot) {
  if (shot.screen === 'map') {
    save.unlocked = shot.unlocked;
    save.stars = [...shot.stars];
    save.best = [...shot.best];
    state.screen = 'map';
  } else {
    startLevel(shot.level);
    for (const id of shot.found) { state.found.add(id); state.foundAt.set(id, 0); }
    state.score = shot.score;
    state.streak = shot.streak;
    state.bestStreak = shot.streak;
    state.mistakes = shot.mistakes;
    state.hintsLeft = shot.hintsLeft;
    state.hintsUsed = 3 - shot.hintsLeft;
    state.timeLeft = shot.timeLeft;
    state.message = shot.message;
    if (shot.cursor) { state.cursor = { ...shot.cursor }; state.keyboardCursor = true; }
    if (shot.hintId) { state.hintId = shot.hintId; state.hintUntil = 100000; }
    if (shot.lens) { state.lensOn = true; state.lens = { ...shot.lens }; }
  }
} else {
  const startParam = Number(params.get('level'));
  if (startParam >= 1 && startParam <= LEVELS.length) startLevel(startParam - 1);
}
document.getElementById('fallback').remove();
requestAnimationFrame(frame);

// Small test hook: lets a scripted playthrough drive the real game logic.
window.__twinlight = {
  snapshot: () => ({
    screen: state.screen, overlay: state.overlay, level: state.levelIndex,
    found: [...state.found], remaining: state.screen === 'play' ? remaining() : null,
    score: state.score, streak: state.streak, mistakes: state.mistakes,
    hintsLeft: state.hintsLeft, timeLeft: Math.round(state.timeLeft),
    unlocked: save.unlocked, stars: [...save.stars],
  }),
  diffs: () => level().diffs.map((d) => ({ ...d })),
  startLevel: (i) => startLevel(i),
  guess: (side, x, y) => guess(side, x, y),
  hint: () => useHint(),
  levels: () => LEVELS.map((l) => ({ name: l.name, diffs: l.diffs.length, time: l.time })),
};
