/* Settle (#803): coupled spins that settle store memories and recall them, the bottom of the stack where AI-native and
   physics-native meet. The same model is a magnet and a memory (Hopfield 1982). Built on src/engines/together.js: each
   history is seeded, a fan is 100 of them, and nothing here calls Math.random.

   The model:
     n binary spins (+1 or -1) on a square grid, each hearing `hears` others: anyone at all (wiring 'all', a random
     choice of others; everyone when hears is n - 1) or its nearest neighbours on the grid (wiring 'near', as wires
     on a real chip would be). P patterns are stored in the couplings by the Hebbian rule: J_ij = sum over patterns of
     x_i x_j (cells that agree in a pattern pull each other the same way).
     A history starts from the first stored pattern with a share `flip` of its spins turned over. Each period every
     spin is visited once in a random order and turns towards its local field h_i = (1/hears) sum_j J_ij s_j, with
     noise: it points up with chance 1 / (1 + e^(-2 follow h_i)) (Glauber). `follow` is how strongly a spin follows the
     others against the noise (an inverse temperature: little noise when it is large).
     The history is its overlap with the stored pattern each period, m = (1/n) sum_i x_i s_i: 1 is perfect recall.
     A history recalls when its last overlap is at least RECALLED.

   The four dials of Emergence (docs/TOGETHER.md): scale (n), organization (wiring), information exchange (hears),
   feedback (follow). Plus how many patterns are stored (`patterns`) and how damaged the cue is (`flip`).

   What it gives:
     DIALS, RECALLED, PERIODS     the dials' ranges and defaults, the recall threshold, the periods of a history
     dialsOf(o)                   the dials with their defaults filled in and held to their ranges
     neighbours(o, seed)          who each spin hears, a flat Int32Array of n * hears
     patternsOf(n, P, seed)       the stored patterns, drawn one after another so that storing more never changes the
                                  first ones
     model(o, { slow })           the model in together.js's form { periods, start, step, end }
     history(o, seed)             one history { seed, m (Float64Array of periods + 1), recalled, spins (the end state) }
     recall(o, { k, seed })       a fan of k histories { runs, recalled (how many of k), median }
     capacity(o, { need, k, seed, max })  the most patterns the spins hold with at least `need` of k histories recalling
     collapse(o, { k, seed, from, to })   the load (patterns per spin) where recall collapses: the first count of
                                  patterns at which fewer than half of the histories recall, divided by n
   No English here: the view names the ids. */

import { rng, run, fan, median, HISTORIES } from './together.js';

export const RECALLED = 0.9;       // a history recalls when its last overlap is at least this
export const PERIODS = 20;         // sweeps of every spin in a history

export const DIALS = {
  n:        { min: 16,  max: 1024, def: 144 },   // scale: how many spins
  wiring:   { ids: ['all', 'near'], def: 'all' }, // organization: anyone at all, or neighbours on the grid
  hears:    { min: 4,   max: 1023, def: 143 },   // information exchange: how many others each spin hears
  follow:   { min: 0.2, max: 20,  def: 10 },    // feedback: how strongly a spin follows the others against the noise
  patterns: { min: 1,   max: 300, def: 8 },     // how many patterns are stored
  flip:     { min: 0,   max: 0.45, def: 0.1 }   // the share of the cue's spins turned over
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* the dials with defaults filled in and held to their ranges (hears at most n - 1) */
export function dialsOf(o = {}) {
  const n = Math.round(clamp(o.n ?? DIALS.n.def, DIALS.n.min, DIALS.n.max));
  const wiring = DIALS.wiring.ids.includes(o.wiring) ? o.wiring : DIALS.wiring.def;
  const hears = Math.round(clamp(o.hears ?? n - 1, DIALS.hears.min, n - 1));
  const follow = clamp(o.follow ?? DIALS.follow.def, DIALS.follow.min, DIALS.follow.max);
  const patterns = Math.round(clamp(o.patterns ?? DIALS.patterns.def, DIALS.patterns.min, DIALS.patterns.max));
  const flip = clamp(o.flip ?? DIALS.flip.def, DIALS.flip.min, DIALS.flip.max);
  return { n, wiring, hears, follow, patterns, flip };
}

/* the grid's width: spins sit row by row, side = ceil(sqrt(n)) */
export const sideOf = n => Math.ceil(Math.sqrt(n));

const NEAR = new Map();   // the nearest-neighbour lists already worked out, by spins and how many each hears (never written to)

/* who each spin hears: hears others, as a flat list (spin i's are at i * hears .. i * hears + hears - 1).
   'near': the nearest on the grid (wrapped round at the edges, so every spin has as many), ties broken by index.
   'all': a random choice of others from the whole grid, from `seed` (everyone, in order, when hears is n - 1). */
export function neighbours(o, seed = 1) {
  const { n, wiring, hears } = dialsOf(o), out = new Int32Array(n * hears);
  if (hears === n - 1) {
    for (let i = 0; i < n; i++) { let c = 0; for (let j = 0; j < n; j++) if (j !== i) out[i * hears + c++] = j; }
    return out;
  }
  if (wiring === 'near') {
    const key = n + ':' + hears;                   // the same for every history: worked out once and kept
    if (NEAR.has(key)) return NEAR.get(key);
    const w = sideOf(n), h = Math.ceil(n / w), d = new Float64Array(n), idx = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const xi = i % w, yi = (i / w) | 0;
      for (let j = 0; j < n; j++) {
        let dx = Math.abs(xi - j % w), dy = Math.abs(yi - ((j / w) | 0));
        dx = Math.min(dx, w - dx); dy = Math.min(dy, h - dy);
        d[j] = j === i ? Infinity : dx * dx + dy * dy; idx[j] = j;
      }
      const order = Array.from(idx).sort((a, b) => d[a] - d[b] || a - b);
      for (let c = 0; c < hears; c++) out[i * hears + c] = order[c];
    }
    if (NEAR.size > 64) NEAR.clear();
    NEAR.set(key, out);
    return out;
  }
  const r = rng(Math.imul(seed, 2246822519) + 7), pool = new Int32Array(n - 1);
  for (let i = 0; i < n; i++) {
    let c = 0; for (let j = 0; j < n; j++) if (j !== i) pool[c++] = j;
    for (let c2 = 0; c2 < hears; c2++) {          // a partial shuffle: the first `hears` of the pool, drawn in turn
      const k = c2 + Math.floor(r() * (n - 1 - c2)), t = pool[c2]; pool[c2] = pool[k]; pool[k] = t;
      out[i * hears + c2] = pool[c2];
    }
  }
  return out;
}

/* P patterns of n spins each (Int8Array of P * n), drawn one after another from `seed`: the first ones are the same
   however many are stored */
export function patternsOf(n, P, seed = 1) {
  const r = rng(Math.imul(seed, 3266489917) + 3), x = new Int8Array(P * n);
  for (let k = 0; k < P * n; k++) x[k] = r() < 0.5 ? 1 : -1;
  return x;
}

/* the Hebbian couplings, only where a spin hears another: J (Int16Array, aligned with the neighbour list) */
function hebb(x, n, P, nb, hears) {
  const J = new Int16Array(n * hears);
  for (let i = 0; i < n; i++) for (let c = 0; c < hears; c++) {
    const j = nb[i * hears + c]; let s = 0;
    for (let p = 0; p < P; p++) s += x[p * n + i] * x[p * n + j];
    J[i * hears + c] = s;
  }
  return J;
}

const overlap = (s, x, n) => { let m = 0; for (let i = 0; i < n; i++) m += s[i] * x[i]; return m / n; };

/* the model in together.js's form. Patterns, wiring and the damaged cue come from the history's seed in `start`; the
   noisy settling uses the history's own generator in `step`.
   With everyone wired to everyone the field is reckoned from the patterns' overlaps instead of the couplings:
   sum_j J_ij s_j = sum_p x_i^p (M_p - x_i^p s_i), with M_p = sum_j x_j^p s_j kept up to date as spins turn. The sums
   are whole numbers, so the result is the same, value for value, as through the couplings (`slow` forces that way;
   the test checks they agree), only quicker. */
export function model(o = {}, { slow = false } = {}) {
  const d = dialsOf(o), { n, hears, follow, patterns: P, flip } = d, quick = !slow && hears === n - 1;
  return {
    periods: PERIODS,
    start(seed) {
      const x = patternsOf(n, P, seed);
      const r = rng(Math.imul(seed, 668265263) + 5), s = new Int8Array(n), order = new Int32Array(n);
      for (let i = 0; i < n; i++) { s[i] = r() < flip ? -x[i] : x[i]; order[i] = i; }
      const m = new Float64Array(PERIODS + 1); m[0] = overlap(s, x, n);
      const st = { seed, x, s, order, m };
      if (quick) {
        st.xt = new Int8Array(n * P); st.M = new Int32Array(P);
        for (let p = 0; p < P; p++) for (let i = 0; i < n; i++) { st.xt[i * P + p] = x[p * n + i]; st.M[p] += x[p * n + i] * s[i]; }
      } else { st.nb = neighbours(d, seed); st.J = hebb(x, n, P, st.nb, hears); }
      return st;
    },
    step(st, t, r) {
      const { s, order } = st;
      for (let i = n - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)), q = order[i]; order[i] = order[k]; order[k] = q; }
      for (let a = 0; a < n; a++) {
        const i = order[a]; let h = 0;
        if (quick) {
          const { xt, M } = st, base = i * P, si = s[i];
          for (let p = 0; p < P; p++) { const xi = xt[base + p]; h += xi * (M[p] - xi * si); }
          h /= hears;
          const to = r() < 1 / (1 + Math.exp(-2 * follow * h)) ? 1 : -1;
          if (to !== si) { s[i] = to; for (let p = 0; p < P; p++) M[p] += 2 * to * xt[base + p]; }
        } else {
          const { nb, J } = st, base = i * hears;
          for (let c = 0; c < hears; c++) h += J[base + c] * s[nb[base + c]];
          h /= hears;
          s[i] = r() < 1 / (1 + Math.exp(-2 * follow * h)) ? 1 : -1;
        }
      }
      st.m[t + 1] = overlap(s, st.x, n);
    },
    end: st => ({ seed: st.seed, m: st.m, recalled: st.m[PERIODS] >= RECALLED, spins: st.s })
  };
}

/* one seeded history (together.run: the same history as the fan's of this seed) */
export const history = (o, seed = 1, how) => run(model(o, how), seed);

/* a fan of k histories: how many recall, and the median overlap each period */
export function recall(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const runs = fan(model(o), k, seed);
  return { runs, recalled: runs.filter(h => h.recalled).length, median: median(runs.map(h => h.m), PERIODS + 1) };
}

/* the most patterns the spins hold with at least `need` of k histories recalling (0 if not even one). Counts up from
   one pattern and stops at the first count that fails; `perSpin` is that over n */
export function capacity(o = {}, { need = 90, k = HISTORIES, seed = 1, max = DIALS.patterns.max } = {}) {
  const d = dialsOf(o); let held = 0; const counts = [];
  for (let P = 1; P <= max; P++) {
    const got = recall({ ...d, patterns: P }, { k, seed }).recalled; counts.push(got);
    if (got < need) break;
    held = P;
  }
  return { held, perSpin: held / d.n, counts };
}

/* the load where recall collapses: the first count of patterns, from `from` up to `to`, at which fewer than half of k
   histories recall, over n. `counts` holds how many recalled at each count tried */
export function collapse(o = {}, { k = HISTORIES, seed = 1, from = 1, to = DIALS.patterns.max } = {}) {
  const d = dialsOf(o), counts = [];
  for (let P = from; P <= to; P++) {
    const got = recall({ ...d, patterns: P }, { k, seed }).recalled; counts.push({ P, got });
    if (got < k / 2) return { P, load: P / d.n, counts };
  }
  return { P: null, load: null, counts };
}
