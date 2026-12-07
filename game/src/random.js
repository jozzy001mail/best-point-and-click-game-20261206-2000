// A tiny seeded RNG (mulberry32) so the painted sky is identical on every
// run: the stars never jump between a screenshot and the game itself.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic star field for a scene: [x, y, radius, twinkleDelay].
export function starField(seed, count, width, height) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.round(rand() * width * 10) / 10,
      y: Math.round(rand() * height * 10) / 10,
      r: Math.round((0.8 + rand() * 1.8) * 10) / 10,
      delay: Math.round(rand() * 3 * 10) / 10,
    });
  }
  return stars;
}
