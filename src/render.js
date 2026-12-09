import { COLS, ROWS } from './game/config.js';
import { isBlocked } from './game/level.js';
import { SPRITES, drawStudent, drawGround, drawTree, drawLamp, drawLandmark, glow } from './sprites/index.js';

const LAMP = 'rgba(255,196,110,0.22)';
const HEADLIGHT = 'rgba(255,240,190,0.16)';
const FLOOD = 'rgba(210,225,255,0.16)';

// Draws the whole board from the game state, once per frame.
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let size = { width: 0, height: 0, dpr: 1 };

  // Runs `draw` with tile units: (0, 0) at (x, y) tiles, one tile = 1.
  function inTiles(T, x, y, flip, draw) {
    ctx.save();
    ctx.translate(x * T, y * T);
    ctx.scale(flip ? -T : T, T);
    draw();
    ctx.restore();
  }

  function draw(state) {
    if (!size.width) return;
    const T = size.width / COLS;
    const W = COLS * T;
    const H = ROWS * T;
    const { lanes } = state.level;
    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);

    lanes.forEach((_, r) => drawGround(ctx, T, lanes, r, state.level));

    lanes.forEach((lane, r) => {
      if (lane.trees) for (const c of lane.trees) inTiles(T, c, r, false, () => drawTree(ctx));
      if (lane.blocks) for (const b of lane.blocks) drawLandmark(ctx, T, b.id, b.col, r, b.w);
      if (lane.lamps) {
        if (!isBlocked(lane, 0)) inTiles(T, 0.2, r + 0.5, false, () => drawLamp(ctx));
        if (!isBlocked(lane, COLS - 1)) inTiles(T, COLS - 0.2, r + 0.5, false, () => drawLamp(ctx));
      }
      if (!lane.ents) return;
      const sprite = SPRITES[lane.kind];
      for (const e of lane.ents) {
        if (e.x > COLS + 0.2 || e.x + e.len < -0.2) continue;
        inTiles(T, e.x + e.len / 2, r + 0.5, lane.dir < 0, () => sprite(ctx, e, lane));
      }
    });

    const p = state.player;
    const blink = state.safe > 0 && Math.floor(state.safe * 10) % 2 === 1;
    if (!blink) {
      const t = 1 - (1 - p.hop) ** 2;
      const x = p.fromCol + (p.col - p.fromCol) * t + 0.5;
      const y = p.fromRow + (p.row - p.fromRow) * t + 0.5;
      inTiles(T, x, y, false, () => drawStudent(ctx, p.face, Math.sin(p.hop * Math.PI) * 0.16));
    }

    // Night lighting: lamps, headlights and the mess door, then a vignette.
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 4.5 * T, 0.8 * T, 1.8 * T, 'rgba(255,180,90,0.24)');
    lanes.forEach((lane, r) => {
      const y = (r + 0.5) * T;
      if (lane.lamps) {
        glow(ctx, 0.2 * T, y, 1.3 * T, LAMP);
        glow(ctx, (COLS - 0.2) * T, y, 1.3 * T, LAMP);
      }
      if (lane.type === 'ground') {
        glow(ctx, 0.3 * T, y, 2 * T, FLOOD);
        glow(ctx, (COLS - 0.3) * T, y, 2 * T, FLOOD);
      }
      for (const b of lane.blocks || []) {
        const gold = b.id === 'thomason';
        glow(ctx, (b.col + b.w / 2) * T, y, (b.w / 2 + 0.6) * T, gold ? 'rgba(255,200,90,0.22)' : 'rgba(255,210,150,0.12)');
      }
      if (lane.kind === 'rickshaw' || lane.kind === 'scooter') {
        for (const e of lane.ents) {
          const front = lane.dir > 0 ? e.x + e.len : e.x;
          glow(ctx, (front + lane.dir * 0.35) * T, y, 0.8 * T, HEADLIGHT);
        }
      }
    });
    ctx.globalCompositeOperation = 'source-over';

    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.78);
    v.addColorStop(0, 'rgba(18,14,44,0)');
    v.addColorStop(1, 'rgba(18,14,44,0.5)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  return {
    resize(next) {
      size = next;
    },
    draw,
  };
}
