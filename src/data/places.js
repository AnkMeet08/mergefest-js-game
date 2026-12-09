// Campus places. Each day starts in front of one of the STARTS (the bottom
// row), and one or two LANDMARKS stand on the grass on the way to the mess,
// blocking the path like trees. `w` is a landmark's width in tiles.
// Their drawings are in src/sprites/places.js.
export const PLACES = {
  apj: { name: 'APJ block', w: 3 }, // APJ Abdul Kalam block, lecture hall complex
  gargi: { name: 'Gargi block', w: 3 }, // the other lecture hall complex block
  mgcl: { name: 'MGCL', w: 3 }, // Mahatma Gandhi Central Library
  thomason: { name: 'Main Building', w: 4 }, // James Thomason Building
};

const withId = (id) => ({ id, ...PLACES[id] });

export const STARTS = ['apj', 'mgcl', 'gargi', 'thomason'].map(withId);
export const LANDMARKS = ['mgcl', 'thomason', 'apj', 'gargi'].map(withId);

export function placeName(id) {
  return (PLACES[id] && PLACES[id].name) || 'the start';
}
