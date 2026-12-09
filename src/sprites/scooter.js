import { circle, box, line, wheel } from './shapes.js';

// A prof on a scooter, side view, facing right, centred on (0, 0).
export function drawScooter(ctx) {
  wheel(ctx, -0.42, 0.24, 0.13);
  wheel(ctx, 0.42, 0.24, 0.13);
  box(ctx, -0.52, 0.0, 0.66, 0.2, 0.08, '#d6d0c4');
  box(ctx, 0.2, -0.2, 0.15, 0.42, 0.06, '#d6d0c4');
  line(ctx, [[0.28, -0.2], [0.24, -0.3], [0.12, -0.3]], '#4a4f57', 0.04);
  box(ctx, -0.24, -0.38, 0.2, 0.38, 0.07, '#efe6d2');
  line(ctx, [[-0.08, -0.28], [0.14, -0.28]], '#efe6d2', 0.06);
  circle(ctx, -0.13, -0.46, 0.11, '#3567c4');
  box(ctx, -0.06, -0.5, 0.07, 0.07, 0.02, '#9fc7d8');
  circle(ctx, 0.36, -0.12, 0.04, '#fff3c4');
}
