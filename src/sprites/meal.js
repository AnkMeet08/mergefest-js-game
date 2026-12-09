import { circle, ellipse, box } from './shapes.js';

const FONT = 'Lato, "Helvetica Neue", Arial, sans-serif';
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function face(ctx, x, y, r, chew) {
  ellipse(ctx, x, y + r * 1.75, r * 1.55, r * 0.8, '#3fb6a8');
  circle(ctx, x, y - r * 0.08, r * 1.02, '#2a1d17');
  circle(ctx, x, y + r * 0.06, r * 0.92, '#c68a5e');
  ellipse(ctx, x, y - r * 0.55, r * 0.86, r * 0.38, '#2a1d17');
  ctx.strokeStyle = '#2a1d17';
  ctx.lineWidth = Math.max(2, r * 0.08);
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + side * r * 0.36, y + r * 0.04, r * 0.14, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    circle(ctx, x + side * r * 0.56, y + r * 0.3, r * 0.14, 'rgba(232,106,146,0.45)');
  }
  ellipse(ctx, x, y + r * 0.52, r * 0.22, r * (0.06 + 0.14 * chew), '#7a2e22');
}

function bowl(ctx, x, y, r, food, left) {
  circle(ctx, x, y, r, '#aab1ba');
  circle(ctx, x, y, r * 0.86, '#d3d8de');
  if (left > 0.05) circle(ctx, x, y, r * 0.74 * (0.35 + 0.65 * left), food);
}

// A steel thali with dal, rajma and kheer in katoris, a heap of rice and a
// roti. `eaten` runs from 0 (full) to 1 (mostly gone).
function thali(ctx, x, y, R, eaten) {
  const left = 1 - 0.75 * eaten;
  ellipse(ctx, x, y + R * 0.95, R * 0.95, R * 0.14, 'rgba(0,0,0,0.12)');
  circle(ctx, x, y, R, '#a9b0b9');
  circle(ctx, x, y, R * 0.9, '#dde1e6');
  circle(ctx, x - R * 0.2, y - R * 0.25, R * 0.5, 'rgba(255,255,255,0.35)');
  bowl(ctx, x - R * 0.46, y - R * 0.32, R * 0.25, '#e8b23a', left);
  bowl(ctx, x + R * 0.04, y - R * 0.5, R * 0.25, '#8f3a22', left);
  bowl(ctx, x + R * 0.5, y - R * 0.22, R * 0.25, '#f4ecd8', left);
  if (left > 0.05) {
    ellipse(ctx, x - R * 0.24, y + R * 0.36, R * 0.38 * left, R * 0.2 * left, '#fbf8f0');
    for (let i = 0; i < 7; i++) {
      ellipse(ctx, x - R * 0.24 + Math.cos(i * 2.4) * R * 0.22 * left, y + R * 0.36 + Math.sin(i * 2.4) * R * 0.1 * left, R * 0.04, R * 0.02, '#e6dfcb');
    }
  }
  const roti = R * 0.27 * (0.45 + 0.55 * left);
  circle(ctx, x + R * 0.42, y + R * 0.32, roti, '#e2b97c');
  for (let i = 0; i < 4; i++) circle(ctx, x + R * 0.42 + Math.cos(i * 1.7) * roti * 0.5, y + R * 0.32 + Math.sin(i * 1.7) * roti * 0.5, R * 0.03, '#b5783f');
}

// The dinner scene when the student reaches the mess: a card over the board
// with the student happily chewing, a spoon going from thali to mouth, steam,
// and the day's menu. `progress` runs 0 to 1 over the dinner; `time` drives
// the little loops; `still` (reduced motion) freezes them.
export function drawMeal(ctx, W, H, meal, progress, time, still, accent) {
  const t = still ? 0.4 : time;
  ctx.save();
  ctx.globalAlpha = Math.min(1, progress * 6);
  ctx.fillStyle = 'rgba(10,8,30,0.6)';
  ctx.fillRect(0, 0, W, H);

  const cw = Math.min(W - 32, 360);
  const ch = Math.min(H - 32, 350);
  const S = Math.min(cw / 360, ch / 350);
  const x0 = (W - cw) / 2;
  const y0 = (H - ch) / 2;
  const pop = still ? 1 : 0.92 + 0.08 * Math.min(1, progress * 8);
  ctx.translate(W / 2, H / 2);
  ctx.scale(pop, pop);
  ctx.translate(-W / 2, -H / 2);
  box(ctx, x0, y0, cw, ch, 8, '#fff');

  const cx = W / 2;
  const faceY = y0 + 104 * S;
  const plateY = y0 + 222 * S;
  const r = 32 * S;
  const R = 66 * S;
  const chew = still ? 0.3 : 0.5 + 0.5 * Math.sin(t * 12);

  face(ctx, cx, faceY, r, chew);

  ctx.strokeStyle = 'rgba(170,182,200,0.8)';
  ctx.lineWidth = 2 * S;
  for (let i = 0; i < 3; i++) {
    const rise = ((t * 18 + i * 11) % 26) * S;
    const bx = cx + (i - 1) * R * 0.48;
    const by = plateY - R * 0.62 - rise;
    ctx.globalAlpha = Math.min(1, progress * 6) * (1 - rise / (26 * S));
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + 6 * S, by - 6 * S, bx, by - 12 * S);
    ctx.quadraticCurveTo(bx - 6 * S, by - 18 * S, bx, by - 24 * S);
    ctx.stroke();
  }
  ctx.globalAlpha = Math.min(1, progress * 6);

  thali(ctx, cx, plateY, R, Math.min(1, progress * 1.15));

  const phase = still ? 0.25 : (t * 1.4) % 1;
  const s = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
  const sx = cx - R * 0.2 + (R * 0.2 - r * 0.05) * s;
  const sy = plateY + R * 0.1 + (faceY + r * 0.62 - plateY - R * 0.1) * s;
  ctx.strokeStyle = '#8f97a3';
  ctx.lineWidth = 4 * S;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx + 6 * S, sy + 2 * S);
  ctx.lineTo(sx + R * 0.7, sy + R * 0.3);
  ctx.stroke();
  ellipse(ctx, sx, sy, 9 * S, 5.5 * S, '#c9ced6');
  if (phase < 0.5) circle(ctx, sx, sy - 1.5 * S, 4 * S, '#fbf8f0');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,0,0,0.87)';
  ctx.font = `900 ${Math.round(20 * Math.max(0.8, S))}px ${FONT}`;
  ctx.fillText('Made it! Dinner is served', cx, y0 + 34 * S);
  ctx.font = `700 ${Math.round(15 * Math.max(0.85, S))}px ${FONT}`;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillText(`${cap(meal.menu)} at ${meal.bhawan} mess`, cx, y0 + ch - 34 * S);
  ctx.fillStyle = accent;
  ctx.fillText(`+${meal.bonus} points`, cx, y0 + ch - 12 * S);

  const pop2 = Math.min(1, progress * 2);
  ctx.globalAlpha = Math.min(1, progress * 6) * (1 - pop2 * 0.6);
  ctx.font = `900 ${Math.round(16 * Math.max(0.85, S))}px ${FONT}`;
  ctx.fillStyle = accent;
  ctx.fillText('yum!', cx + r * 1.9, faceY - r * 0.6 - pop2 * 14 * S);
  ctx.restore();
}
