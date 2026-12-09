import { COLS, ROWS, START, dayDifficulty } from './config.js';
import { KINDS } from './kinds.js';
import { BHAWANS } from '../data/bhawans.js';
import { MENUS } from '../data/menus.js';
import { STARTS, LANDMARKS } from '../data/places.js';
import { createRng } from '../engine/rng.js';

// Things in a lane wrap round from x = -2 to x = COLS + 2, just off the board.
export const SPAN = COLS + 4;
const PACK_GAP = 0.25; // space between dogs in one pack
const MOVING = { road: true, track: true, path: true, ground: true };

// Builds one day: where it starts, the lanes up to the mess, and what's on them.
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
  lanes.push({ type: 'start' });

  const start = STARTS[(day - 1) % STARTS.length];
  placeLandmarks(rng, lanes, LANDMARKS.filter((p) => p.id !== start.id));

  lanes.forEach((lane, r) => {
    if (lane.type === 'grass') lane.lamps = [lanes[r - 1], lanes[r + 1]].some((n) => n && MOVING[n.type]);
  });
  if (!hasRoute(lanes)) {
    for (const lane of lanes) {
      if (lane.trees) lane.trees.length = 0;
      if (lane.blocks) lane.blocks.length = 0;
    }
  }

  const s = seed >>> 0;
  return {
    day,
    seed: s,
    bhawan: BHAWANS[(day - 1 + (s % BHAWANS.length)) % BHAWANS.length],
    menu: rng.pick(MENUS),
    seconds: diff.seconds,
    start: start.id,
    lanes,
  };
}

// Lane types from just under the mess down to just above the start.
// LBS ground shows up at most once a day.
function laneTypes(rng, maxRoads) {
  const count = ROWS - 2;
  const out = ['grass']; // a breather under the mess
  let ground = false;
  while (out.length < count) {
    const r = rng.next();
    let group = r < 0.45 ? Array(rng.int(1, maxRoads)).fill('road') : r < 0.65 ? ['track'] : r < 0.85 ? ['path'] : ['ground'];
    if (group[0] === 'ground') {
      if (ground) group = ['path'];
      ground = true;
    }
    // Two dog tracks, footpaths or grounds in a row read as one big lane.
    if (group[0] !== 'road' && out[out.length - 1] === group[0] && out.length < count) out.push('grass');
    for (const t of group) if (out.length < count) out.push(t);
    if (out.length < count && (group.length > 1 || rng.next() < 0.55)) out.push('grass');
  }
  return out;
}

// Puts one or two campus landmarks on grass lanes, where they block the way
// like trees do. Trees under a landmark are cleared.
function placeLandmarks(rng, lanes, choices) {
  const grass = lanes.map((lane, r) => (lane.type === 'grass' && r > 1 ? r : -1)).filter((r) => r > 0);
  const count = Math.min(grass.length, rng.int(1, 2));
  const pool = [...choices];
  for (let i = 0; i < count && pool.length; i++) {
    const r = grass.splice(rng.int(0, grass.length - 1), 1)[0];
    const place = pool.splice(rng.int(0, pool.length - 1), 1)[0];
    const col = rng.int(0, COLS - place.w);
    const lane = lanes[r];
    lane.blocks = [{ id: place.id, col, w: place.w }];
    lane.trees = lane.trees.filter((c) => c < col - 1 || c > col + place.w);
  }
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

// Trees and landmarks can't be walked through.
export function isBlocked(lane, col) {
  if (!lane) return false;
  if (lane.trees && lane.trees.includes(col)) return true;
  return !!(lane.blocks && lane.blocks.some((b) => col >= b.col && col < b.col + b.w));
}

// True if trees and landmarks leave some way from the start to the mess.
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
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS || seen.has(key) || isBlocked(lanes[nr], nc)) continue;
      seen.add(key);
      queue.push([nc, nr]);
    }
  }
  return false;
}
