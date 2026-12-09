import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, clockText } from '../src/game/game.js';
import { ROWS, LIVES, START, WIN_PAUSE } from '../src/game/config.js';

// Clears the board so a test can place exactly what it needs.
function emptyBoard(game) {
  for (const lane of game.state.level.lanes) {
    if (lane.ents) lane.ents = [];
    if (lane.snacks) lane.snacks = [];
    if (lane.trees) lane.trees = [];
  }
}

function run(game, seconds) {
  for (let t = 0; t < seconds; t += 1 / 60) game.step(1 / 60);
}

test('the first move starts the game', () => {
  const game = createGame({ seed: 5 });
  emptyBoard(game);
  assert.equal(game.state.mode, 'ready');
  game.move(0, -1);
  assert.equal(game.state.mode, 'play');
  assert.equal(game.state.player.row, ROWS - 2);
});

test('a tree blocks the way', () => {
  const game = createGame({ seed: 5 });
  emptyBoard(game);
  game.state.level.lanes[ROWS - 2] = { type: 'grass', trees: [START.col], tufts: [] };
  game.move(0, -1);
  assert.equal(game.state.player.row, ROWS - 1);
});

test('reaching the mess scores and starts the next day', () => {
  const events = [];
  const game = createGame({ seed: 5, onEvent: (type) => events.push(type) });
  emptyBoard(game);
  for (const lane of game.state.level.lanes) if (lane.blocks) lane.blocks = [];
  for (let i = 0; i < ROWS - 1; i++) {
    game.move(0, -1);
    run(game, 0.15);
  }
  assert.equal(game.state.mode, 'won');
  assert.ok(game.state.score >= 10 * (ROWS - 1) + 100);
  assert.ok(events.includes('arrive'));
  assert.equal(game.state.meal.bhawan, game.state.level.bhawan);
  run(game, WIN_PAUSE + 0.2);
  assert.equal(game.state.day, 2);
  assert.equal(game.state.mode, 'play');
  assert.equal(game.state.player.row, ROWS - 1);
  assert.ok(events.includes('day'));
});

test('an e-buggy among the e-rickshaws hits like itself', () => {
  const said = [];
  const game = createGame({ seed: 5, onEvent: (type, text) => type === 'toast' && said.push(text) });
  emptyBoard(game);
  game.state.level.lanes[ROWS - 2] = {
    type: 'road',
    kind: 'rickshaw',
    dir: 1,
    speed: 0,
    ents: [{ x: START.col - 1, len: 2.6, phase: 0, look: 0, kind: 'buggy' }],
    tufts: [],
  };
  game.move(0, -1);
  run(game, 0.05);
  assert.equal(game.state.lives, LIVES - 1);
  assert.match(said[0], /e-buggy/);
});

test('getting hit costs a life and sends you back to the start', () => {
  const game = createGame({ seed: 5 });
  emptyBoard(game);
  game.state.level.lanes[ROWS - 2] = {
    type: 'road',
    kind: 'cycle',
    dir: 1,
    speed: 0,
    ents: [{ x: START.col, len: 1, phase: 0, look: 0 }],
    tufts: [],
  };
  game.move(0, -1);
  run(game, 0.05);
  assert.equal(game.state.lives, LIVES - 1);
  assert.equal(game.state.player.row, ROWS - 2, 'lies flat where they were hit');
  game.move(0, -1);
  assert.equal(game.state.player.row, ROWS - 2, 'cannot move while knocked down');
  run(game, 1);
  assert.equal(game.state.player.row, ROWS - 1);
});

test('running out of lives ends the run', () => {
  let over = null;
  const game = createGame({ seed: 5, onEvent: (type, data) => type === 'over' && (over = data) });
  emptyBoard(game);
  game.state.level.lanes[ROWS - 2] = {
    type: 'path',
    kind: 'monkey',
    dir: 1,
    speed: 0,
    ents: [{ x: START.col, len: 1, phase: 0, look: 0 }],
    tufts: [],
  };
  for (let i = 0; i < LIVES; i++) {
    game.move(0, -1);
    run(game, 2.5);
  }
  assert.equal(game.state.mode, 'over');
  assert.equal(over.title, 'Out of lives');
});

test('the mess shuts at 9:30', () => {
  const game = createGame({ seed: 5 });
  emptyBoard(game);
  game.start();
  assert.equal(clockText(0, game.state.level.seconds), '9:10 pm');
  run(game, game.state.level.seconds + 0.1);
  assert.equal(game.state.mode, 'over');
  assert.equal(clockText(game.state.clock, game.state.level.seconds), '9:30 pm');
});

test('pausing stops the clock', () => {
  const game = createGame({ seed: 5 });
  game.start();
  game.pause();
  run(game, 5);
  assert.equal(game.state.clock, 0);
  game.resume();
  run(game, 1);
  assert.ok(game.state.clock > 0.9);
});

test('a high score carries over', () => {
  const game = createGame({ seed: 5, best: 500 });
  emptyBoard(game);
  game.start();
  run(game, game.state.level.seconds + 1);
  assert.equal(game.state.best, 500);
});

function snackGame(kind) {
  const game = createGame({ seed: 5 });
  emptyBoard(game);
  game.state.level.lanes[ROWS - 2] = { type: 'grass', trees: [], blocks: [], tufts: [], snacks: [{ col: START.col, kind }] };
  return game;
}

test('a samosa is worth points, and is eaten once', () => {
  const game = snackGame('samosa');
  game.move(0, -1);
  assert.equal(game.state.score, 10 + 50);
  assert.equal(game.state.level.lanes[ROWS - 2].snacks.length, 0);
});

test('chai winds the mess clock back', () => {
  const game = snackGame('chai');
  game.start();
  run(game, 10);
  const before = game.state.clock;
  game.move(0, -1);
  assert.ok(game.state.clock < before - 7);
});

test('a spare life comes back after a hit, but never past three', () => {
  const game = snackGame('life');
  game.state.lives = 2;
  game.move(0, -1);
  assert.equal(game.state.lives, 3);
  const full = snackGame('life');
  full.move(0, -1);
  assert.equal(full.state.lives, LIVES);
  assert.equal(full.state.score, 10 + 100);
});

test('quick steps forward build a rush that doubles the points', () => {
  const game = createGame({ seed: 5 });
  emptyBoard(game);
  for (const lane of game.state.level.lanes) if (lane.blocks) lane.blocks = [];
  const scores = [];
  for (let i = 0; i < 5; i++) {
    const before = game.state.score;
    game.move(0, -1);
    scores.push(game.state.score - before);
    run(game, 0.15);
  }
  assert.deepEqual(scores, [10, 10, 10, 20, 20]);
  run(game, 1);
  const before = game.state.score;
  game.move(0, -1);
  assert.equal(game.state.score - before, 10, 'a pause ends the rush');
});
