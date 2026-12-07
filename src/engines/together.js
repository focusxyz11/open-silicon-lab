/* Together (#801): the shared machinery of the lab's agent-based models, parts acting together at any level of the
   stack. Pulled out of src/engines/world.js (#731) so every level uses the same loop and the same honesty rules:
   seeded agents that act each period, a fan of histories, a check of the fan's shape, and a search inside the
   guesses' ranges. It knows nothing of any one model: a model brings its own state and step.

   What it gives:
     rng(seed)               a seeded generator (xorshift32, the same as src/engines/emerge.js); nothing here calls
                             Math.random, so the same seed always gives the same numbers.
     takers(r, n, q)         n agents each taking one thing with chance q: how many took it (n draws, in order).
     run(model, seed)        one seeded history of a model { periods, start(seed), step(state, t, r), end(state) }:
                             start makes the state, step acts once each period with the history's own generator,
                             end turns the state into the history (by default the state itself).
     fanSeed(seed, i)        the seed of the i-th history of a fan: every history has its own, so a fan comes out the
                             same, value for value, whatever order its histories are run in.
     fan(model, k, seed)     k seeded histories (HISTORIES, 100, by default), in order.
     trace(model, seed, snap) the same history as run(model, seed), with what snap(state) says of its agents before the
                             first period and after each one (the Ensemble view's picture of the parts, #849).
     range(k, n)             how often, as a range: the Wilson interval (95%) round k of n histories, as shares.
     median(curves, T)       the median of each period across curves.
     shapeOf(curve, shape)   whether a curve has a shape: a long wait under `low` for at least `wait` of the time, then
                             past `high` within the next `rise` (fractions of the horizon), and how far it is from it.
     search(o)               the two-step search: `samples` settings drawn evenly at random inside a box of `dims`
                             numbers in [0, 1] (how many have the shape says how rare it is), then a walk from the
                             nearest, each step smaller, kept when it comes closer. A setting that scores as having
                             the shape counts only once `confirm` agrees (on the full fan); the first confirmed wins.
   No English here: a model's view names its ids. */

/* the same seeded generator as src/engines/emerge.js (xorshift32) */
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

export const HISTORIES = 100;    // a fan, by default

/* a history's generator from its seed: spread so that neighbouring seeds start far apart */
export const historyRng = seed => rng(Math.imul(seed, 2654435761) + 97);

/* n agents, each taking one thing with chance q, drawn in order from r: how many took it */
export function takers(r, n, q) { let k = 0; for (let i = 0; i < n; i++) if (r() < q) k++; return k; }

/* one seeded history: the model's state, acted on once each period with this history's own generator */
export function run(model, seed = 1) {
  const r = historyRng(seed), state = model.start(seed);
  for (let t = 0; t < model.periods; t++) model.step(state, t, r);
  return model.end ? model.end(state) : state;
}

/* one seeded history, its agents seen before the first period and after each: the same history as run's */
export function trace(model, seed = 1, snap = st => st) {
  const r = historyRng(seed), state = model.start(seed), frames = [snap(state, -1)];
  for (let t = 0; t < model.periods; t++) { model.step(state, t, r); frames.push(snap(state, t)); }
  return { history: model.end ? model.end(state) : state, frames };
}

/* how often, never what will happen: the Wilson interval (95%) round k of n, as shares { lo, mid, hi } */
export function range(k, n, z = 1.96) {
  if (!(n > 0)) return { lo: 0, mid: 0, hi: 1 };
  const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return { lo: Math.max(0, c - w), mid: p, hi: Math.min(1, c + w) };
}

/* the i-th history's seed in a fan of seed `seed` */
export const fanSeed = (seed, i) => seed * 1000 + i + 1;

/* k seeded histories, in order; each from its own seed, so the order they run in does not matter */
export function fan(model, k = HISTORIES, seed = 1) {
  const runs = [];
  for (let i = 0; i < k; i++) runs.push(run(model, fanSeed(seed, i)));
  return runs;
}

/* the median of each period across curves */
export function median(curves, T) {
  const m = new Float64Array(T), col = new Float64Array(curves.length);
  for (let t = 0; t < T; t++) {
    for (let i = 0; i < curves.length; i++) col[i] = curves[i][t];
    col.sort(); const k = col.length;
    m[t] = k % 2 ? col[(k - 1) >> 1] : (col[k / 2 - 1] + col[k / 2]) / 2;
  }
  return m;
}

/* a shape in one curve: under `low` for at least `wait` of the time, then past `high` within the next `rise` (both
   counted in periods of the horizon). Returns the shape's two numbers, whether it has it, and how far it is from it
   (miss: 0 when it has it; a curve that never passes `high` is further off by how short it fell) */
export function shapeOf(curve, shape) {
  const T = curve.length;
  let t5 = -1, t50 = -1, top = 0;
  for (let t = 0; t < T; t++) { top = Math.max(top, curve[t]); if (t5 < 0 && curve[t] >= shape.low) t5 = t; if (t50 < 0 && curve[t] > shape.high) t50 = t; }
  const wait = (t5 < 0 ? T : t5) / T, rise = t5 >= 0 && t50 >= 0 ? (t50 - t5) / T : null;
  const miss = Math.max(0, shape.wait - wait) + (rise === null ? 1 + shape.high - top : Math.max(0, rise - shape.rise));
  return { wait, rise, has: miss === 0, miss };
}

/* the two-step search over a box of `dims` numbers, each in [0, 1]. score(u) says how a setting looks on a small fan
   ({ has, miss }); confirm(u) checks one that has it on the full fan (a result, or null). Seeded, so it always looks
   in the same places. Returns { found: { u, ...confirmed } or null, tried, samples, rare, miss } */
export function search({ dims, score, confirm, samples = 300, walk = 300, seed = 1 }) {
  const r = rng(Math.imul(seed, 40503) + 11), draw = () => Array.from({ length: dims }, () => r());
  let best = null, hits = 0, tried = 0, found = null;
  for (let i = 0; i < samples; i++) {
    const u = draw(), s = score(u); tried++;
    if (s.has) { hits++; if (!found) { const c = confirm(u); if (c) found = { u, ...c }; } }
    if (!best || s.miss < best.miss) best = { u, miss: s.miss };
  }
  const rare = hits / samples;
  for (let i = 0; i < walk && !found; i++) {
    const step = 0.15 * (1 - i / walk) + 0.01;
    const u = best.u.map(x => Math.max(0, Math.min(1, x + step * (2 * r() - 1)))), s = score(u); tried++;
    if (s.has) { const c = confirm(u); if (c) { found = { u, ...c }; break; } }
    if (s.miss < best.miss) best = { u, miss: s.miss };
  }
  return { found, tried, samples, rare, miss: best.miss };
}
