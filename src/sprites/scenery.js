import { circle, ellipse, box } from './shapes.js';
import { COLS } from '../game/config.js';

// Lanes, trees, lamps and the two buildings. Ground functions draw in pixels
// (T is one tile in pixels) so the signs' lettering stays crisp.

const GROUND = {
  grass: '#22432d',
  road: '#353941',
  track: '#6b5739',
  path: '#4a4f48',
};

export function drawGround(ctx, T, lanes, r, level) {
  const lane = lanes[r];
  const y = r * T;
  const W = COLS * T;

  if (lane.type === 'mess') return drawMess(ctx, T, level.bhawan);
  if (lane.type === 'lhc') return drawLhc(ctx, T, y);

  ctx.fillStyle = GROUND[lane.type];
  ctx.fillRect(0, y, W, T);

  if (lane.type === 'grass') {
    ctx.strokeStyle = '#30603f';
    ctx.lineWidth = Math.max(1, T * 0.03);
    ctx.beginPath();
    for (const t of lane.tufts) {
      const x = t.x * T;
      const ty = y + t.y * T;
      ctx.moveTo(x - T * 0.05, ty);
      ctx.lineTo(x, ty - T * 0.08);
      ctx.lineTo(x + T * 0.05, ty);
    }
    ctx.stroke();
  } else if (lane.type === 'road') {
    const above = lanes[r - 1] && lanes[r - 1].type;
    const below = lanes[r + 1] && lanes[r + 1].type;
    ctx.fillStyle = '#767b73';
    if (above !== 'road') ctx.fillRect(0, y, W, T * 0.07);
    if (below !== 'road') ctx.fillRect(0, y + T * 0.93, W, T * 0.07);
    if (above === 'road') {
      ctx.fillStyle = 'rgba(217,212,195,0.55)';
      for (let x = T * 0.2; x < W; x += T * 0.8) ctx.fillRect(x, y - T * 0.02, T * 0.4, T * 0.04);
    }
  } else if (lane.type === 'track') {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y + T * 0.28, W, T * 0.06);
    ctx.fillRect(0, y + T * 0.66, W, T * 0.06);
    ctx.fillStyle = '#80694a';
    for (const t of lane.tufts) {
      ctx.beginPath();
      ctx.arc(t.x * T, y + t.y * T, T * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lane.type === 'path') {
    ctx.fillStyle = '#40453e';
    for (let x = 0; x < W; x += T * 0.5) ctx.fillRect(x, y, 1, T);
    ctx.fillRect(0, y + T * 0.55, W, 1);
    ctx.fillStyle = '#8e4a35';
    ctx.fillRect(0, y, W, T * 0.1);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 0; x < W; x += T * 0.33) ctx.fillRect(x, y, 1, T * 0.1);
  }
}

function fitText(ctx, text, maxWidth, size, weight) {
  let px = size;
  do {
    ctx.font = `${weight} ${px}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    px -= 1;
  } while (ctx.measureText(text).width > maxWidth && px > 8);
}

function drawMess(ctx, T, bhawan) {
  const W = COLS * T;
  ctx.fillStyle = '#93402e';
  ctx.fillRect(0, 0, W, T);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  for (let k = 1; k < 6; k++) ctx.fillRect(0, (k * T) / 6, W, 1);
  ctx.fillStyle = '#6b2c20';
  ctx.fillRect(0, 0, W, T * 0.1);

  [0, 1, 2, 6, 7, 8].forEach((c, i) => {
    const lit = (i + bhawan.length) % 3 !== 0;
    box(ctx, c * T + T * 0.22, T * 0.26, T * 0.56, T * 0.42, T * 0.06, '#4a1f16');
    box(ctx, c * T + T * 0.27, T * 0.31, T * 0.46, T * 0.32, T * 0.04, lit ? '#ffd98a' : '#2a2430');
    ctx.fillStyle = '#4a1f16';
    ctx.fillRect(c * T + T * 0.49, T * 0.31, T * 0.02, T * 0.32);
  });

  box(ctx, T * 3.05, T * 0.12, T * 2.9, T * 0.36, T * 0.06, '#f4efe4');
  const sign = `${bhawan.toUpperCase()} MESS`;
  ctx.fillStyle = '#5a2418';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitText(ctx, sign, T * 2.7, Math.round(T * 0.26), 800);
  ctx.fillText(sign, T * 4.5, T * 0.31);

  box(ctx, T * 3.85, T * 0.54, T * 1.3, T * 0.46, T * 0.1, '#4a1f16');
  box(ctx, T * 3.93, T * 0.6, T * 1.14, T * 0.4, T * 0.08, '#ffcf7a');
  ctx.fillStyle = '#b9a58a';
  ctx.fillRect(0, T * 0.92, W, T * 0.08);
}

function drawLhc(ctx, T, y) {
  const W = COLS * T;
  ctx.fillStyle = '#7d8279';
  ctx.fillRect(0, y, W, T);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < W; x += T * 0.5) ctx.fillRect(x, y, 1, T);
  ctx.fillRect(0, y + T * 0.5, W, 1);
  ctx.fillStyle = '#5a5f57';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  fitText(ctx, 'LHC', T * 1.6, Math.round(T * 0.46), 800);
  ctx.fillText('LHC', T * 0.25, y + T * 0.52);
}

// Trees and lamps draw in tile units, with (0, 0) at the tile's top-left.
export function drawTree(ctx) {
  ellipse(ctx, 0.58, 0.66, 0.36, 0.16, 'rgba(0,0,0,0.35)');
  circle(ctx, 0.5, 0.46, 0.38, '#1c5530');
  circle(ctx, 0.42, 0.38, 0.26, '#2a7343');
  circle(ctx, 0.35, 0.3, 0.1, '#3f9a59');
}

export function drawLamp(ctx) {
  circle(ctx, 0, 0, 0.09, '#1d2420');
  circle(ctx, 0, 0, 0.055, '#ffe7a3');
}
