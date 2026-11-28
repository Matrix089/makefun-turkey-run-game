// A tiny seeded random source (mulberry32) so a ?seed=N run always plays
// the same farm: the same obstacles, the same corn, the same screenshots.
export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return {
    /** A float in [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** An integer in [min, max]. */
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    /** Pick one entry from a weighted table of [value, weight] pairs. */
    weighted(table) {
      let total = 0;
      for (const [, weight] of table) total += weight;
      let roll = this.next() * total;
      for (const [value, weight] of table) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      return table[table.length - 1][0];
    },
  };
}
