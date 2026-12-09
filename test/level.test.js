import test from 'node:test';
import assert from 'node:assert/strict';
import { generateDay, advanceLanes, hasRoute, isBlocked, SPAN } from '../src/game/level.js';
import { ROWS, COLS, dayDifficulty } from '../src/game/config.js';
import { createRng } from '../src/engine/rng.js';
import { KINDS } from '../src/game/kinds.js';

const SEEDS = Array.from({ length: 150 }, (_, i) => i * 7717 + 3);
const DAYS = [1, 2, 3, 5, 8, 12];

// Empty stretches between things in a lane, including the one across the wrap.
function gaps(lane) {
  const ents = [...lane.ents].sort((a, b) => a.x - b.x);
  return ents.map((e, i) => {
    const next = i + 1 < ents.length ? ents[i + 1].x : ents[0].x + SPAN;
    return next - (e.x + e.len);
  });
}

test('the same seed gives the same day', () => {
  assert.deepEqual(generateDay(3, 42), generateDay(3, 42));
  assert.notDeepEqual(generateDay(3, 42), generateDay(3, 43));
});

test('the mess is at the top, the start at the bottom, lanes in between', () => {
  for (const seed of SEEDS) {
    const { lanes } = generateDay(1, seed);
    assert.equal(lanes.length, ROWS);
    assert.equal(lanes[0].type, 'mess');
    assert.equal(lanes[ROWS - 1].type, 'start');
    assert.equal(lanes[1].type, 'grass');
    for (const lane of lanes.slice(1, -1)) assert.ok(['grass', 'road', 'track', 'path', 'ground'].includes(lane.type));
    assert.ok(lanes.filter((l) => l.type === 'ground').length <= 1, 'LBS ground at most once');
    lanes.forEach((l, r) => {
      if (r > 0 && l.type !== 'road' && l.type !== 'grass') assert.notEqual(lanes[r - 1].type, l.type);
    });
  }
});

test('the first day starts at the APJ block', () => {
  for (const seed of SEEDS) assert.equal(generateDay(1, seed).start, 'apj');
});

test('landmarks sit on grass, inside the board, never on the start place', () => {
  let seen = 0;
  for (const seed of SEEDS) {
    for (const day of DAYS) {
      const { lanes, start } = generateDay(day, seed);
      for (const lane of lanes) {
        for (const b of lane.blocks || []) {
          seen += 1;
          assert.equal(lane.type, 'grass');
          assert.ok(b.col >= 0 && b.col + b.w <= COLS);
          assert.notEqual(b.id, start);
          for (const t of lane.trees) assert.ok(t < b.col || t >= b.col + b.w, 'tree inside a landmark');
          assert.ok(isBlocked(lane, b.col) && isBlocked(lane, b.col + b.w - 1));
        }
      }
    }
  }
  assert.ok(seen > SEEDS.length, 'landmarks should be common');
});

test('trees and landmarks never wall off the mess', () => {
  for (const seed of SEEDS) for (const day of DAYS) assert.ok(hasRoute(generateDay(day, seed).lanes));
});

test('no scooters on day 1', () => {
  for (const seed of SEEDS) {
    for (const lane of generateDay(1, seed).lanes) assert.notEqual(lane.kind, 'scooter');
  }
});

test('every lane leaves room to stand between things', () => {
  for (const seed of SEEDS) {
    for (const day of DAYS) {
      const { gap } = dayDifficulty(day);
      for (const lane of generateDay(day, seed).lanes) {
        if (!lane.ents) continue;
        assert.ok(lane.ents.length > 0, `empty ${lane.type} lane`);
        for (const g of gaps(lane)) {
          if (KINDS[lane.kind].pack && g < 0.3) continue; // dogs or joggers in one pack
          assert.ok(g >= gap - 1e-9, `gap ${g} < ${gap} on day ${day}`);
        }
      }
    }
  }
});

test('gaps stay the same as things move and wrap', () => {
  const { lanes } = generateDay(4, 99);
  const before = lanes.map((l) => (l.ents ? gaps(l).sort() : null));
  const rng = createRng(7);
  for (let i = 0; i < 60 * 20; i++) advanceLanes(lanes, 1 / 60, rng);
  lanes.forEach((lane, r) => {
    if (!lane.ents) return;
    gaps(lane)
      .sort()
      .forEach((g, i) => assert.ok(Math.abs(g - before[r][i]) < 1e-6));
  });
});
