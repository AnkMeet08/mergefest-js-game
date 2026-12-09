import { circle, ellipse, line } from './shapes.js';

// A monkey bounding along the footpath, side view, facing right, centred on (0, 0).
export function drawMonkey(ctx, e) {
  const bob = -Math.abs(Math.sin(e.phase * 9)) * 0.14;
  ctx.save();
  ctx.translate(0, bob);
  ctx.strokeStyle = '#6b4428';
  ctx.lineWidth = 0.045;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.18, 0.04);
  ctx.quadraticCurveTo(-0.48, -0.05, -0.36, -0.32);
  ctx.stroke();
  line(ctx, [[-0.12, 0.1], [-0.18, 0.26]], '#6b4428', 0.05);
  line(ctx, [[0.08, 0.1], [0.14, 0.26]], '#6b4428', 0.05);
  ellipse(ctx, -0.03, 0.03, 0.2, 0.14, '#8a5a36');
  circle(ctx, 0.2, -0.12, 0.13, '#8a5a36');
  circle(ctx, 0.12, -0.15, 0.04, '#e3a58c');
  ellipse(ctx, 0.25, -0.1, 0.08, 0.075, '#e3a58c');
  circle(ctx, 0.27, -0.13, 0.016, '#1a1210');
  ctx.restore();
}
