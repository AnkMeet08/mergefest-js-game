// The walk from the lecture halls to the bhawan mess, from the top of the map
// (the mess) down to the bottom (where you start). Each entry is one lane.
//
//   type:      mess, grass, road, track (dirt, dogs), lawn (dogs), path
//              (footpath, monkeys), ground (LBS running track, joggers),
//              field (LBS cricket field), start
//   area:      the part of campus the lane belongs to, shown while you're in it
//   landmarks: buildings standing on a grass lane (see src/data/places.js)
//
// The order follows the real campus: the APJ and Gargi blocks of the lecture
// hall complex sit beside MGCL, and MGCL faces the Main Building across the
// main road. If something is in the wrong place, fix it here.
export const ROUTE = [
  { type: 'mess', area: 'the mess' },
  { type: 'grass', area: 'the bhawan gate' },
  { type: 'road', area: 'the bhawan gate' },
  { type: 'road', area: 'the bhawan gate' },
  { type: 'grass', area: 'the bhawan gate' },
  { type: 'track', area: 'the bhawan gate' },
  { type: 'grass', area: 'the bhawan gate' },
  { type: 'path', area: 'the bhawan gate' },
  { type: 'road', area: 'the bhawan gate' },
  { type: 'grass', area: 'LBS ground' },
  { type: 'ground', area: 'LBS ground' },
  { type: 'field', area: 'LBS ground' },
  { type: 'ground', area: 'LBS ground' },
  { type: 'grass', area: 'LBS ground' },
  { type: 'road', area: 'the Main Building' },
  { type: 'grass', area: 'the Main Building', landmarks: ['thomason'] },
  { type: 'lawn', area: 'the Main Building' },
  { type: 'grass', area: 'the Main Building' },
  { type: 'road', area: 'the main road' },
  { type: 'road', area: 'the main road' },
  { type: 'grass', area: 'MGCL', landmarks: ['mgcl'] },
  { type: 'path', area: 'MGCL' },
  { type: 'road', area: 'the LHC' },
  { type: 'grass', area: 'the LHC', landmarks: ['apj', 'gargi'] },
  { type: 'start', area: 'the LHC' },
];
