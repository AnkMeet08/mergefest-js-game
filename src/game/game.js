import { COLS, ROWS, START, LIVES, HOP_TIME, SAFE_TIME, WIN_PAUSE, CLOCK } from './config.js';
import { generateDay, advanceLanes, hitAt, isBlocked } from './level.js';
import { createRng } from '../engine/rng.js';
import { HIT, CLOSED } from '../data/messages.js';
import { placeName } from '../data/places.js';

// The rules of the game, with no drawing and no DOM, so they can be tested.
// Modes: ready (traffic runs, waiting for the first move), play, won (eating),
// over (out of lives or out of time).
export function createGame({ seed = 1, best = 0, onEvent = () => {} } = {}) {
  const rng = createRng(seed ^ 0x5bd1e995);
  const state = {
    mode: 'ready',
    paused: false,
    day: 1,
    lives: LIVES,
    score: 0,
    best,
    level: generateDay(1, seed),
    player: newPlayer(),
    clock: 0,
    safe: 0,
    wait: 0,
    furthest: START.row,
    queued: null,
  };
  const emit = (type, data) => onEvent(type, data);

  function start() {
    if (state.mode !== 'ready') return;
    state.mode = 'play';
    emit('start');
  }

  function restart() {
    Object.assign(state, {
      mode: 'play',
      paused: false,
      day: 1,
      lives: LIVES,
      score: 0,
      level: generateDay(1, rng.int(1, 2147483646)),
      player: newPlayer(),
      clock: 0,
      safe: 0,
      wait: 0,
      furthest: START.row,
      queued: null,
    });
    emit('start');
  }

  function pause() {
    if (state.mode !== 'play' || state.paused) return;
    state.paused = true;
    state.queued = null;
    emit('pause');
  }

  function resume() {
    if (!state.paused) return;
    state.paused = false;
    emit('resume');
  }

  function move(dc, dr) {
    if (state.paused) return;
    if (state.mode === 'ready') start();
    if (state.mode !== 'play') return;

    const p = state.player;
    if (p.hop < 1) {
      state.queued = [dc, dr]; // remember one move made mid-hop
      return;
    }
    p.face = dr < 0 ? 0 : dc > 0 ? 1 : dr > 0 ? 2 : 3;
    const col = p.col + dc;
    const row = p.row + dr;
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    if (isBlocked(state.level.lanes[row], col)) return;

    Object.assign(p, { fromCol: p.col, fromRow: p.row, col, row, hop: 0 });
    if (row < state.furthest) {
      state.score += 10 * (state.furthest - row);
      state.furthest = row;
    }
    if (row === 0) arrive();
  }

  function arrive() {
    const bonus = 100 + Math.round((state.level.seconds - state.clock) * 5);
    state.score += bonus;
    state.mode = 'won';
    state.wait = WIN_PAUSE;
    const { menu, bhawan } = state.level;
    emit('toast', `Made it! ${menu[0].toUpperCase()}${menu.slice(1)} at ${bhawan} Bhawan, +${bonus} points.`);
  }

  function nextDay() {
    state.day += 1;
    state.level = generateDay(state.day, state.level.seed);
    state.player = newPlayer();
    state.clock = 0;
    state.safe = 0;
    state.furthest = START.row;
    state.queued = null;
    state.mode = 'play';
    emit('day', state.day);
  }

  function hit(lane, thing) {
    const kind = thing.kind || lane.kind;
    const asleep = kind === 'dog' && lane.nap && lane.nap.sleeping;
    const text = rng.pick(HIT[asleep ? 'dogAsleep' : kind] || ['Ouch.']);
    state.lives -= 1;
    if (state.lives <= 0) return end('Out of lives', text);
    emit('toast', `${text} Back to ${placeName(state.level.start)}.`);
    state.player = newPlayer();
    state.queued = null;
    state.safe = SAFE_TIME;
  }

  function end(title, text) {
    state.mode = 'over';
    state.queued = null;
    state.best = Math.max(state.best, state.score);
    emit('over', {
      title,
      text: `${text} You reached day ${state.day} with ${state.score} points.`,
      best: state.best,
    });
  }

  function step(dt) {
    if (state.paused) return;
    advanceLanes(state.level.lanes, dt, rng);

    const p = state.player;
    if (p.hop < 1) {
      p.hop = Math.min(1, p.hop + dt / HOP_TIME);
      if (p.hop === 1 && state.queued) {
        const [dc, dr] = state.queued;
        state.queued = null;
        move(dc, dr);
      }
    }

    if (state.mode === 'won') {
      state.wait -= dt;
      if (state.wait <= 0) nextDay();
      return;
    }
    if (state.mode !== 'play') return;

    state.clock += dt;
    if (state.safe > 0) state.safe -= dt;
    if (state.clock >= state.level.seconds) {
      state.clock = state.level.seconds;
      end('The mess is shut', rng.pick(CLOSED));
      return;
    }
    if (state.safe <= 0) {
      const lane = state.level.lanes[p.row];
      const thing = hitAt(lane, p.col);
      if (thing) hit(lane, thing);
    }
  }

  return { state, start, restart, pause, resume, move, step };
}

function newPlayer() {
  return { col: START.col, row: START.row, fromCol: START.col, fromRow: START.row, hop: 1, face: 0 };
}

// "9:10 pm" up to "9:30 pm".
export function clockText(clock, seconds) {
  const span = CLOCK.close - CLOCK.open;
  const minutes = Math.min(CLOCK.close, CLOCK.open + Math.floor((span * clock) / seconds));
  return `9:${String(minutes).padStart(2, '0')} pm`;
}
