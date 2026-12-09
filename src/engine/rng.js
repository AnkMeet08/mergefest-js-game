// Seeded random numbers. The same seed always gives the same day, which keeps
// levels reproducible in tests and in bug reports.
export function createRng(seed) {
  let s = (seed >>> 0) % 2147483647;
  if (s <= 0) s += 2147483646;

  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;

  return {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
  };
}
