// Deterministic randomness for The Clockmaker's Attic.
//
// The game itself never rolls dice, but the scenery does: the stars over
// the balcony, the dust motes in the attic light, the faint flicker of the
// lanterns. Those decorations must look the same every time a screenshot
// is taken with the same seed, so they come from a tiny seeded generator
// instead of Math.random.

// Turn any seed — a number, or a short string such as '1' — into a
// 32-bit integer the generator below can start from.
export function seedNumber(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return seed >>> 0;
  }
  const text = String(seed ?? 'clockmaker');
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Mulberry32: a small, fast generator with a long period. Returns a
// function that yields a fresh number in [0, 1) on every call.
export function makeRng(seed) {
  let a = seedNumber(seed);
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A number between low (inclusive) and high (exclusive) from the generator.
export function range(rng, low, high) {
  return low + rng() * (high - low);
}

// One element of an array, picked by the generator.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A fresh ordering of the array's elements, decided by the generator.
// The input array is left untouched.
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const held = out[i];
    out[i] = out[j];
    out[j] = held;
  }
  return out;
}
