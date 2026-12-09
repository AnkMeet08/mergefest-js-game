// Everything that moves on the board.
//   lane:  the lane type it appears on
//   len:   length in tiles
//   speed: tiles per second on day 1
//   from:  the first day it shows up
//   pack:  most that travel together
//   naps:  stops and starts at random
export const KINDS = {
  cycle: { lane: 'road', len: 1, speed: 2.3, from: 1 },
  rickshaw: { lane: 'road', len: 1.45, speed: 1.5, from: 1 },
  scooter: { lane: 'road', len: 1.3, speed: 3.2, from: 2 },
  dog: { lane: 'track', len: 1, speed: 3.2, from: 1, pack: 3, naps: true },
  monkey: { lane: 'path', len: 0.8, speed: 2.6, from: 1 },
  jogger: { lane: 'ground', len: 0.7, speed: 1.9, from: 1, pack: 2 },
};
