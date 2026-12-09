import { circle, ellipse, box } from './shapes.js';
import { drawStudent } from './student.js';
import { drawDog } from './dog.js';

// Dinner, played out on the board itself when the student reaches the mess:
// they walk to a table outside the mess door, a thali lands on it, and they
// eat until the next day starts. Everything here is in pixels with the
// camera already applied; `T` is the tile size.

const FONT = 'Lato, "Helvetica Neue", Arial, sans-serif';
const WALK = 0.6; // seconds to walk to the table
const BITE = 0.8; // seconds per spoonful
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const ease = (k) => 1 - (1 - k) ** 2;

// Where the seat and table are, in tiles: just below the mess door.
// In the mess that is the mess door; after closing, the canteen counter.
export function dinnerSpot(cols, place = 'mess') {
  const mid = Math.floor(cols / 2);
  return { x: place === 'canteen' ? mid + 3.5 : mid + 0.5, seatY: 1.08, tableY: 1.56 };
}

function inTiles(ctx, T, x, y, draw) {
  ctx.save();
  ctx.translate(x * T, y * T);
  ctx.scale(T, T);
  draw();
  ctx.restore();
}

function katori(ctx, x, y, food, left) {
  circle(ctx, x, y, 0.075, '#9aa2ad');
  circle(ctx, x, y, 0.062, '#d3d8de');
  if (left > 0.05) circle(ctx, x, y, 0.05 * (0.35 + 0.65 * left), food);
}

// A steel thali seen from above, centred on (0, 0), one tile = 1: dal,
// rajma and kheer in katoris, rice and a roti. It empties as `eaten` goes
// from 0 to 1.
function thali(ctx, eaten) {
  const left = 1 - 0.8 * eaten;
  circle(ctx, 0, 0, 0.27, '#9aa2ad');
  circle(ctx, 0, 0, 0.24, '#dde1e6');
  katori(ctx, -0.13, -0.1, '#e8b23a', left);
  katori(ctx, 0.02, -0.15, '#8f3a22', left);
  katori(ctx, 0.15, -0.06, '#f4ecd8', left);
  if (left > 0.05) ellipse(ctx, -0.07, 0.1, 0.1 * left, 0.06 * left, '#fbf8f0');
  const roti = 0.075 * (0.4 + 0.6 * left);
  circle(ctx, 0.11, 0.1, roti, '#e2b97c');
  circle(ctx, 0.11 + roti * 0.3, 0.1 - roti * 0.2, 0.012, '#b5783f');
  circle(ctx, 0.11 - roti * 0.4, 0.1 + roti * 0.3, 0.012, '#b5783f');
}

// Canteen dinner, centred on (0, 0): a steel bowl of Maggi and a kulhad of
// chai. The Maggi goes as `eaten` goes from 0 to 1.
function canteenPlate(ctx, eaten) {
  const left = 1 - 0.8 * eaten;
  circle(ctx, -0.05, 0, 0.22, '#9aa2ad');
  circle(ctx, -0.05, 0, 0.19, '#dde1e6');
  if (left > 0.05) {
    circle(ctx, -0.05, 0, 0.16 * (0.4 + 0.6 * left), '#f2c94c');
    ctx.strokeStyle = '#d9a52c';
    ctx.lineWidth = 0.018;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1;
      const r = 0.1 * left;
      ctx.beginPath();
      ctx.arc(-0.05 + Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.45, a, a + 2.2);
      ctx.stroke();
    }
    circle(ctx, -0.09, -0.04, 0.018 * left, '#5aa64a');
    circle(ctx, 0.0, 0.05, 0.018 * left, '#d6453b');
  }
  ctx.fillStyle = '#b5532e';
  ctx.beginPath();
  ctx.moveTo(0.22, -0.08);
  ctx.lineTo(0.38, -0.08);
  ctx.lineTo(0.35, 0.1);
  ctx.lineTo(0.25, 0.1);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0.3, -0.08, 0.08, 0.03, '#c98a52');
}

// The student, the table and the food. `el` is seconds since arriving,
// `total` how long dinner lasts, `from` where the student stood ({x, y} in
// tiles), `still` true when the visitor prefers reduced motion.
export function drawDinner(ctx, T, cols, el, total, from, still, place = 'mess') {
  const spot = dinnerSpot(cols, place);
  const walk = still ? 1 : ease(Math.min(1, el / WALK));
  const sx = from.x + (spot.x - from.x) * walk;
  const sy = from.y + (spot.seatY - from.y) * walk;
  const seated = walk >= 1;
  const eating = seated ? Math.max(0, el - WALK) / (total - WALK) : 0;

  if (seated) {
    const bob = still ? 0 : Math.abs(Math.sin(el * 7)) * 0.03;
    inTiles(ctx, T, sx, sy, () => {
      ctx.scale(1.25, 1.25);
      drawStudent(ctx, 2, bob);
    });
  } else {
    const sideways = Math.abs(spot.x - from.x) > Math.abs(spot.seatY - from.y);
    const face = sideways ? (spot.x > from.x ? 1 : 3) : 2;
    inTiles(ctx, T, sx, sy, () => drawStudent(ctx, face, Math.abs(Math.sin(el * 14)) * 0.08));
  }

  // The table pops in, with the thali on it once the student sits down.
  const pop = still ? 1 : Math.min(1, el / 0.3);
  const grow = 0.6 + 0.4 * pop + 0.12 * Math.sin(pop * Math.PI);
  inTiles(ctx, T, spot.x, spot.tableY, () => {
    ctx.scale(grow, grow);
    ellipse(ctx, 0, 0.38, 0.82, 0.08, 'rgba(0,0,0,0.35)');
    box(ctx, -0.85, -0.34, 1.7, 0.7, 0.07, '#7a4a2a');
    box(ctx, -0.8, -0.3, 1.6, 0.62, 0.06, '#a86f43');
    for (const y of [-0.14, 0.02, 0.18]) box(ctx, -0.8, y, 1.6, 0.015, 0, 'rgba(90,50,25,0.35)');
    circle(ctx, 0.6, -0.1, 0.08, '#9aa2ad'); // a steel glass of water
    circle(ctx, 0.6, -0.1, 0.062, '#cfe6f2');
    if (seated) {
      ctx.translate(0, 0.02);
      ctx.scale(1.25, 1.25);
      if (place === 'canteen') canteenPlate(ctx, Math.min(1, eating * 1.1));
      else thali(ctx, Math.min(1, eating * 1.1));
    }
  });
  // A campus dog smells dinner, trots over and sits by the table, wagging.
  if (el > 0.8) {
    const come = still ? 1 : ease(Math.min(1, (el - 0.8) / 1.1));
    const dx = spot.x + 1.3 + (1 - come) * 4;
    const dog = { phase: come < 1 ? el * 1.6 : 0, look: 0, len: 1 };
    inTiles(ctx, T, dx, spot.tableY + 0.05, () => {
      ctx.scale(-0.85, 0.85);
      drawDog(ctx, dog, {});
      if (come >= 1 && !still) {
        ctx.strokeStyle = '#c8a27a';
        ctx.lineWidth = 0.06;
        ctx.lineCap = 'round';
        const wag = Math.sin(el * 18) * 0.5;
        ctx.beginPath();
        ctx.moveTo(-0.34, -0.02);
        ctx.lineTo(-0.34 - Math.cos(1 + wag) * 0.18, -0.02 - Math.sin(1 + wag) * 0.18);
        ctx.stroke();
      }
    });
  }

  if (!seated) return;

  // Hearts drift up: dinner is good.
  if (!still) {
    for (let i = 0; i < 2; i++) {
      const k = ((el - WALK) * 0.6 + i * 0.5) % 1;
      const hx = (spot.x - 0.35 + i * 0.7 + Math.sin(k * 6 + i) * 0.06) * T;
      const hy = (spot.seatY - 0.2 - k * 0.6) * T;
      ctx.save();
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
      ctx.translate(hx, hy);
      ctx.scale(T * 0.5, T * 0.5);
      ctx.fillStyle = '#ff7a8c';
      ctx.beginPath();
      ctx.moveTo(0, 0.16);
      ctx.bezierCurveTo(-0.26, -0.02, -0.14, -0.26, 0, -0.1);
      ctx.bezierCurveTo(0.14, -0.26, 0.26, -0.02, 0, 0.16);
      ctx.fill();
      ctx.restore();
    }
  }

  // Steam off the food.
  ctx.save();
  ctx.strokeStyle = 'rgba(235,240,255,0.55)';
  ctx.lineWidth = Math.max(1.5, T * 0.025);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const rise = still ? 0.15 : ((el * 0.5 + i * 0.33) % 1) * 0.35;
    const bx = (spot.x - 0.12 + i * 0.12) * T;
    const by = (spot.tableY - 0.05 - rise) * T;
    ctx.globalAlpha = 1 - rise / 0.35;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + 0.05 * T, by - 0.05 * T, bx, by - 0.1 * T);
    ctx.quadraticCurveTo(bx - 0.05 * T, by - 0.15 * T, bx, by - 0.2 * T);
    ctx.stroke();
  }
  ctx.restore();

  // The right arm carries spoonfuls from the thali up to the mouth.
  const phase = still ? 0.3 : ((el - WALK) / BITE) % 1;
  const lift = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
  const hx = spot.x + 0.04 - 0.04 * lift;
  const hy = spot.tableY + 0.02 - (spot.tableY - spot.seatY - 0.05) * lift;
  inTiles(ctx, T, 0, 0, () => {
    ctx.strokeStyle = '#3fb6a8';
    ctx.lineWidth = 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(spot.x + 0.3, spot.seatY + 0.05);
    ctx.lineTo(hx - 0.07, hy + 0.04);
    ctx.stroke();
    circle(ctx, hx - 0.07, hy + 0.04, 0.05, '#c68a5e');
    ctx.strokeStyle = '#8f97a3';
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.moveTo(hx - 0.07, hy + 0.04);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ellipse(ctx, hx, hy, 0.045, 0.03, '#c9ced6');
    if (lift > 0.1 && phase < 0.5) circle(ctx, hx, hy, 0.022, '#fbf8f0');
  });
}

function bubble(ctx, x0, y, text, size, edge) {
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + size * 1.1;
  const x = Math.min(x0, edge - w - 6); // keep it on the board
  const h = size * 1.7;
  box(ctx, x, y - h, w, h, h / 2, '#fff');
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  const tail = Math.max(x, Math.min(x0, x + w - size * 1.4)); // points at the speaker
  ctx.moveTo(tail + size * 0.5, y - 1);
  ctx.lineTo(tail + size * 0.1, y + size * 0.55);
  ctx.lineTo(tail + size * 1.1, y - 1);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.87)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + size * 0.55, y - h / 2);
}

// The words over the scene: the menu in a speech bubble, the points
// floating up, and a "yum!" now and then. Drawn after the night lighting so
// they stay crisp.
export function drawDinnerText(ctx, T, cols, el, meal, still) {
  if (el < WALK) return;
  const spot = dinnerSpot(cols, meal.place);
  const size = Math.max(12, Math.min(22, T * 0.24));
  const k = el - WALK;
  ctx.save();

  const appear = still ? 1 : Math.min(1, k / 0.25);
  ctx.globalAlpha = appear;
  bubble(ctx, (spot.x + 0.22) * T, (spot.seatY - 0.22) * T - (1 - appear) * 6, meal.place === 'canteen' ? `${cap(meal.menu)} it is.` : `${cap(meal.menu)}!`, size, cols * T);

  ctx.lineWidth = size * 0.28;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(14,12,34,0.8)';
  ctx.textBaseline = 'middle';

  const rise = still ? 0.3 : Math.min(1, k / 2.4);
  ctx.globalAlpha = 1 - rise * 0.6;
  ctx.font = `900 ${size * 1.1}px ${FONT}`;
  ctx.textAlign = 'right';
  const px = (spot.x - 0.95) * T;
  const py = (spot.tableY - rise * 0.45) * T;
  ctx.strokeText(`+${meal.bonus}`, px, py);
  ctx.fillStyle = '#ffd36b';
  ctx.fillText(`+${meal.bonus}`, px, py);

  const phase = (k / BITE) % 1;
  if (!still && phase > 0.45 && phase < 0.9 && Math.floor(k / BITE) % 2 === 1) {
    ctx.globalAlpha = 1 - (phase - 0.45) / 0.45;
    ctx.font = `900 ${size}px ${FONT}`;
    ctx.textAlign = 'left';
    const yx = (spot.x + 0.92) * T;
    const yy = (spot.tableY + 0.1 - (phase - 0.45) * 0.4) * T;
    ctx.strokeText('yum!', yx, yy);
    ctx.fillStyle = '#fff';
    ctx.fillText('yum!', yx, yy);
  }
  ctx.restore();
}
