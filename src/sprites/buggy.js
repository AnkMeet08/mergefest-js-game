import { circle, box, line, wheel } from './shapes.js';

const SHIRTS = ['#5aa9e6', '#f2b134', '#e86a92', '#9bd27a', '#a333c8'];

function rider(ctx, x, i) {
  box(ctx, x - 0.08, -0.2, 0.16, 0.2, 0.05, SHIRTS[i % SHIRTS.length]);
  circle(ctx, x, -0.28, 0.07, i % 2 ? '#4a3426' : '#2a1d17');
  circle(ctx, x + 0.02, -0.26, 0.055, '#c68a5e');
}

// The campus e-buggy: a long white electric shuttle with rows of bench seats
// under a flat white roof. Side view, facing right, centred on (0, 0).
export function drawBuggy(ctx, e) {
  box(ctx, -1.26, -0.54, 2.36, 0.09, 0.04, '#f6f6f4');
  box(ctx, -1.26, -0.47, 2.36, 0.02, 0.01, '#cfd2cc');
  for (const x of [-1.2, -0.42, 0.36, 0.96]) line(ctx, [[x, -0.46], [x, 0.02]], '#9aa0a6', 0.03);
  box(ctx, 1.0, -0.44, 0.06, 0.3, 0.02, '#9fc7d8');

  for (const [i, x] of [-0.95, -0.62, -0.18, 0.14].entries()) {
    if ((e.look + i) % 4 !== 3) rider(ctx, x, e.look + i);
  }
  rider(ctx, 0.72, 4);
  for (const x of [-1.08, -0.3, 0.5]) box(ctx, x, -0.22, 0.06, 0.24, 0.02, '#3a3f47');

  box(ctx, -1.3, 0.0, 2.32, 0.2, 0.08, '#f4f4f2');
  box(ctx, 0.88, -0.14, 0.42, 0.36, 0.1, '#f4f4f2');
  box(ctx, -1.3, 0.08, 2.6, 0.035, 0.01, '#21ba45');
  wheel(ctx, -0.9, 0.27, 0.1);
  wheel(ctx, 0.98, 0.27, 0.1);
  circle(ctx, 1.27, -0.04, 0.04, '#fff3c4');
}
