import { circle, box, wheel } from './shapes.js';

const BODIES = [
  ['#2f9e5a', '#23784a'],
  ['#2f7fd1', '#2462a3'],
  ['#d9a32b', '#b0811b'],
  ['#2f9e5a', '#23784a'],
];

function head(ctx, x, y, hair) {
  circle(ctx, x, y, 0.09, hair);
  circle(ctx, x + 0.02, y + 0.02, 0.07, '#c68a5e');
}

// An e-rickshaw, two tiles long, side view, facing right, centred on (0, 0).
export function drawRickshaw(ctx, e) {
  const [body, nose] = BODIES[e.look % BODIES.length];
  box(ctx, -0.9, -0.44, 1.6, 0.1, 0.04, '#e9e2d0');
  box(ctx, -0.87, -0.36, 0.05, 0.3, 0.02, '#2a2f33');
  box(ctx, 0.58, -0.36, 0.05, 0.3, 0.02, '#2a2f33');
  head(ctx, -0.5, -0.2, '#2a1d17');
  head(ctx, -0.18, -0.2, '#4a3426');
  head(ctx, 0.42, -0.2, '#1c1410');
  box(ctx, -0.95, -0.1, 1.7, 0.34, 0.1, body);
  box(ctx, 0.62, -0.18, 0.34, 0.42, 0.12, nose);
  box(ctx, 0.68, -0.36, 0.07, 0.2, 0.03, '#9fc7d8');
  wheel(ctx, -0.6, 0.27, 0.12);
  wheel(ctx, 0.72, 0.27, 0.12);
  circle(ctx, 0.95, -0.02, 0.045, '#fff3c4');
}
