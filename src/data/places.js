// Campus places. Landmarks stand on grass lanes of the route (see
// src/data/route.js) and block the way like trees. `w` is a landmark's width
// in tiles. Drawings are in src/sprites/places.js.
export const PLACES = {
  lhc: { name: 'LHC' }, // where every day starts
  apj: { name: 'APJ block', w: 3 }, // APJ Abdul Kalam block, lecture hall complex
  gargi: { name: 'Gargi block', w: 3 }, // the other lecture hall complex block
  mgcl: { name: 'MGCL', w: 4 }, // Mahatma Gandhi Central Library
  thomason: { name: 'Main Building', w: 5 }, // James Thomason Building
};

export function placeName(id) {
  return (PLACES[id] && PLACES[id].name) || 'the start';
}
