import { ROUTE } from '../data/route.js';

export const COLS = 15;
export const ROWS = ROUTE.length; // row 0 is the mess, the last row is the start
export const START = { col: Math.floor(COLS / 2), row: ROWS - 1 };

export const LIVES = 3;
export const HOP_TIME = 0.11; // seconds for one step
export const SAFE_TIME = 1.2; // seconds of safety after being sent back to the start
export const WIN_PAUSE = 2.2; // seconds to enjoy dinner before the next day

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
