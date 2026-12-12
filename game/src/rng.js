// Seedable random number generator: every run is reproducible from its seed,
// so ?seed=123 always deals the same map, enemies and card rewards.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
    sample(list, count) { return this.shuffle(list).slice(0, count); },
  };
}

export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('seed');
  if (raw !== null && raw !== '' && Number.isFinite(Number(raw))) return Number(raw) >>> 0;
  return Math.floor(Math.random() * 1000000000);
}

export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot') || '';
}
