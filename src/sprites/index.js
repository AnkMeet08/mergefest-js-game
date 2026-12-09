import { drawCycle } from './cycle.js';
import { drawRickshaw } from './rickshaw.js';
import { drawScooter } from './scooter.js';
import { drawDog } from './dog.js';
import { drawMonkey } from './monkey.js';

// One drawing function per kind in src/game/kinds.js.
export const SPRITES = {
  cycle: drawCycle,
  rickshaw: drawRickshaw,
  scooter: drawScooter,
  dog: drawDog,
  monkey: drawMonkey,
};

export { drawStudent } from './student.js';
export { drawGround, drawTree, drawLamp } from './scenery.js';
export { glow } from './shapes.js';
