import { ROUTE } from '../data/route.js';

export const COLS = 15;
export const ROWS = ROUTE.length; // row 0 is the mess, the last row is the start
export const START = { col: Math.floor(COLS / 2), row: ROWS - 1 };

export const LIVES = 3;
export const HOP_TIME = 0.11; // seconds for one step
export const SAFE_TIME = 1.2; // seconds of safety after being sent back to the start
export const WIN_PAUSE = 3.4; // seconds of dinner before the next day
export const HURT_TIME = 0.8; // seconds lying flat after a hit, before going back
export const RUSH_GAP = 0.45; // forward steps this close together keep a rush going

// Snacks lying on the grass. `odds` is how likely a grass lane is to have one.
export const SNACKS = {
  odds: 0.45,
  samosa: { points: 50 },
  chai: { seconds: 8 }, // winds the mess clock back
  life: { points: 100 }, // a spare life, or points when you have all three
};

// The clock runs from 9:10 pm to 9:30 pm, when the mess shuts.
export const CLOCK = { open: 10, close: 30 };

// How hard a day is. Day 1 is gentle; it gets faster and busier from there.
export function dayDifficulty(day) {
  const d = day - 1;
  return {
    speed: Math.min(2.2, 1 + 0.1 * d), // multiplies every hazard's speed
    gap: Math.max(1.6, 3.2 - 0.15 * d), // smallest empty stretch in a lane, in tiles
    seconds: Math.max(45, 80 - 4 * d), // real seconds from 9:10 to 9:30
  };
}
