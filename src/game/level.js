import { COLS, ROWS, START, dayDifficulty } from './config.js';
import { KINDS } from './kinds.js';
import { BHAWANS } from '../data/bhawans.js';
import { MENUS } from '../data/menus.js';
import { createRng } from '../engine/rng.js';

// Things in a lane wrap round from x = -2 to x = COLS + 2, just off the board.
export const SPAN = COLS + 4;
const PACK_GAP = 0.25; // space between dogs in one pack
const MOVING = { road: true, track: true, path: true };

// Builds one day: the lanes between LHC and the mess, and what's on them.
export function generateDay(day, seed) {
  const rng = createRng((Math.imul(seed >>> 0, 31) + day * 7919) >>> 0);
  const diff = dayDifficulty(day);
  const lanes = [{ type: 'mess' }];

  let dir = rng.next() < 0.5 ? 1 : -1;
  for (const type of laneTypes(rng, diff.maxRoads)) {
    const lane = {
      type,
      tufts: Array.from({ length: 12 }, () => ({ x: rng.range(0, COLS), y: rng.range(0.15, 0.85) })),
    };
    if (type === 'grass') {
      lane.trees = [];
      const count = rng.next() < 0.75 ? rng.int(1, 2) : 0;
      while (lane.trees.length < count) {
        const col = rng.int(0, COLS - 1);
        if (!lane.trees.includes(col)) lane.trees.push(col);
      }
    } else {
      dir = -dir;
      const kinds = Object.keys(KINDS).filter((k) => KINDS[k].lane === type && KINDS[k].from <= day);
      const kind = rng.pick(kinds);
      const k = KINDS[kind];
      lane.kind = kind;
      lane.dir = dir;
      lane.speed = k.speed * diff.speed * rng.range(0.85, 1.15);
      lane.ents = fillLane(rng, k, diff.gap);
      if (k.naps) lane.nap = { sleeping: rng.next() < 0.5, timer: rng.range(0.5, 2) };
    }
    lanes.push(lane);
  }
  lanes.push({ type: 'lhc' });

  lanes.forEach((lane, r) => {
    if (lane.type === 'grass') lane.lamps = [lanes[r - 1], lanes[r + 1]].some((n) => n && MOVING[n.type]);
  });
  if (!hasRoute(lanes)) for (const lane of lanes) if (lane.trees) lane.trees.length = 0;

  const s = seed >>> 0;
  return {
    day,
    seed: s,
    bhawan: BHAWANS[(day - 1 + (s % BHAWANS.length)) % BHAWANS.length],
    menu: rng.pick(MENUS),
    seconds: diff.seconds,
    lanes,
  };
}

// Lane types from just under the mess down to just above LHC.
function laneTypes(rng, maxRoads) {
  const count = ROWS - 2;
  const out = ['grass']; // a breather under the mess
  while (out.length < count) {
    const r = rng.next();
    const group = r < 0.5 ? Array(rng.int(1, maxRoads)).fill('road') : r < 0.75 ? ['track'] : ['path'];
    for (const t of group) if (out.length < count) out.push(t);
    if (out.length < count && (group.length > 1 || rng.next() < 0.55)) out.push('grass');
  }
  return out;
}

// Spreads things along a lane. The last gap, across the wrap, is never
// smaller than `gap` either.
function fillLane(rng, k, gap) {
  const ents = [];
  const end = COLS + 2 - gap;
  let x = -2 + rng.range(0, 1.5);
  for (;;) {
    const pack = rng.int(1, k.pack || 1);
    const width = pack * k.len + (pack - 1) * PACK_GAP;
    if (x + width > end) break;
    for (let i = 0; i < pack; i++) {
      ents.push({ x: x + i * (k.len + PACK_GAP), len: k.len, phase: rng.range(0, 6), look: rng.int(0, 3) });
    }
    x += width + rng.range(gap, gap + 2.6);
  }
  return ents;
}

// Moves everything on the board forward by dt seconds.
export function advanceLanes(lanes, dt, rng) {
  for (const lane of lanes) {
    if (!lane.ents) continue;
    let v = lane.speed * lane.dir;
    if (lane.nap) {
      lane.nap.timer -= dt;
      if (lane.nap.timer <= 0) {
        lane.nap.sleeping = !lane.nap.sleeping;
        lane.nap.timer = lane.nap.sleeping ? rng.range(1.2, 2.8) : rng.range(1, 2.4);
      }
      if (lane.nap.sleeping) v = 0;
    }
    for (const e of lane.ents) {
      e.x += v * dt;
      if (v) e.phase += dt;
      if (lane.dir > 0 && e.x >= COLS + 2) e.x -= SPAN;
      else if (lane.dir < 0 && e.x < -2) e.x += SPAN;
    }
  }
}

// The thing in this lane that overlaps a student standing in `col`, if any.
export function hitAt(lane, col) {
  if (!lane || !lane.ents) return null;
  const left = col + 0.2;
  const right = col + 0.8;
  return lane.ents.find((e) => right > e.x + 0.1 && left < e.x + e.len - 0.1) || null;
}

export function isTree(lane, col) {
  return !!(lane && lane.trees && lane.trees.includes(col));
}

// True if trees leave some way from LHC to the mess.
export function hasRoute(lanes) {
  const seen = new Set([`${START.col},${START.row}`]);
  const queue = [[START.col, START.row]];
  while (queue.length) {
    const [c, r] = queue.shift();
    if (r === 0) return true;
    for (const [dc, dr] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
      const nc = c + dc;
      const nr = r + dr;
      const key = `${nc},${nr}`;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS || seen.has(key) || isTree(lanes[nr], nc)) continue;
      seen.add(key);
      queue.push([nc, nr]);
    }
  }
  return false;
}
