/**
 * Deterministic Mulberry32 PRNG and seeded sampling helpers.
 */

export function createRng(seed = 1) {
  let state = (seed >>> 0) || 1;

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function range(min, max) {
    return min + next() * (max - min);
  }

  function int(min, maxInclusive) {
    return Math.floor(range(min, maxInclusive + 1));
  }

  function pick(items) {
    return items[Math.floor(next() * items.length)];
  }

  function weightedPick(entries) {
    let total = 0;
    for (const item of entries) total += item.weight;
    let roll = next() * total;
    for (const item of entries) {
      roll -= item.weight;
      if (roll <= 0) return item.value;
    }
    return entries[entries.length - 1].value;
  }

  return { next, range, int, pick, weightedPick };
}
