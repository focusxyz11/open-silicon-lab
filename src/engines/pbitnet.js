/* P-bit networks (#1022): probabilistic bits that flip at random, each leaning by what its neighbours hold, sampling
   the answers of a hard problem: the switch's level of parts acting together (docs/TOGETHER.md), built on
   src/engines/together.js: each history is seeded, a fan is 100 of them, and nothing here calls Math.random.

   The problem: the biggest cut of a graph (max-cut). n p-bits (n even), each +1 or -1, sit on a fixed graph of three
   bonds each: a ring with chords drawn at random (seeded by n, so a scale always gives the same graph). A bond is cut
   when its two ends differ; the answer is a split cutting as many bonds as can be (found here for sure by trying every
   split, in Gray-code order). Max-cut is one of the hard problems (NP-hard, Karp 1972); a p-bit network does not try
   the splits in turn, it walks among them, visiting good ones more often.

   A p-bit (Camsari et al. 2017): m_i = sign(tanh(I_i) - u), u drawn evenly in (-1, 1), its input
   I_i = beta * (-(sum of its neighbours' m) + b_i): it leans away from what its neighbours hold, by beta (how strongly
   it hears them; 0 is a fair coin). b_i is the p-bit's own offset (a real device's mismatch), drawn once per history
   evenly in +-spread * 3 (each history a different chip). The network never stops: it keeps sampling, and the read is
   the best split it visited.

   How the p-bits take turns (organization):
     turn    one at a time, in order (the textbook, Gibbs sampling): a sweep is n ticks of the clock.
     all     all at once, each from what the others held a tick before: a sweep is one tick, but neighbours that move
             together undo each other (they swing between two splits).
     colour  the graph coloured so no two neighbours share a colour (greedy), each colour at once, in turn (Aadit et
             al. 2022): a sweep is as many ticks as colours, and it samples as the textbook does.
   The blind search beside it: every sweep a fresh split by coin flips, the same number of tries, on the same seeds.

   The four dials of Emergence: scale (n), organization (order), information exchange (beta), feedback (sweeps).
   Given: spread (how much each p-bit's own offset can pull, in bonds).

   What it gives:
     ORDERS, DIALS             the orders' ids; the dials' ranges and defaults
     dialsOf(o)                the dials with defaults filled in and held to their ranges (n even)
     graphOf(n)                { n, edges [[i, j]], nb (neighbours of each), colours (each p-bit's), k (colours) },
                               cached
     cutOf(G, m)               the bonds a split cuts
     bestOf(n)                 { cut, ways }: the biggest cut, and how many splits make it (counting both ends' sides)
     ticksOf(o)                the clock's ticks for the whole history: sweeps * ticks a sweep
     model(o)                  the model in together.js's form { periods: sweeps, start, step, end }
     history(o, seed)          one history { seed, cut (Int16Array of sweeps + 1), best, found, at (the first sweep
                               it held the biggest cut, or -1), blind, blindAt }
     sample(o, { k, seed })    a fan of k histories { runs, found, blind, median (each sweep's cut as a share of the
                               biggest) }
     textbook(n, grid)         the fewest ticks one at a time finds the biggest cut in PASS histories of 100, over a
                               grid of beta and sweeps ({ ticks, beta, sweeps } or null)
   No English here: the view names the ids. */

import { rng, run, fan, median, HISTORIES } from './together.js';

export const ORDERS = ['turn', 'all', 'colour'];

export const DIALS = {
  n:      { min: 6,  max: 20,  def: 16 },        // scale: how many p-bits (even)
  order:  { ids: ORDERS, def: 'turn' },          // organization: how the p-bits take turns
  beta:   { min: 0,  max: 8,   def: 1 },         // information exchange: how strongly a p-bit hears its neighbours
  sweeps: { min: 1,  max: 400, def: 50 },        // feedback: sweeps the network gets
  spread: { min: 0,  max: 1,   def: 0 }          // given: how far a p-bit's own offset pulls, in bonds (times 3)
};
/* a history is judged found when its best split cut the biggest cut; the challenge needs PASS of 100 */
export const PASS = 90;

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);

export function dialsOf(o = {}) {
  let n = Math.round(clamp(num(o.n, DIALS.n.def), DIALS.n.min, DIALS.n.max)); if (n % 2) n = n + 1 > DIALS.n.max ? n - 1 : n + 1;
  const order = ORDERS.includes(o.order) ? o.order : DIALS.order.def;
  const beta = clamp(num(o.beta, DIALS.beta.def), DIALS.beta.min, DIALS.beta.max);
  const sweeps = Math.round(clamp(num(o.sweeps, DIALS.sweeps.def), DIALS.sweeps.min, DIALS.sweeps.max));
  const spread = clamp(num(o.spread, DIALS.spread.def), DIALS.spread.min, DIALS.spread.max);
  return { n, order, beta, sweeps, spread };
}

/* the graph of a scale: a ring, and chords matching the p-bits in pairs at random (no chord doubling a ring bond, nor
   joining a p-bit to itself), so every p-bit has three bonds; then a greedy colouring */
const GRAPHS = {};
export function graphOf(nIn) {
  const n = dialsOf({ n: nIn }).n; if (GRAPHS[n]) return GRAPHS[n];
  const r = rng(Math.imul(n, 2246822519) + 7), ring = (a, b) => Math.abs(a - b) === 1 || Math.abs(a - b) === n - 1;
  let chords = null;
  for (let tries = 0; tries < 1000 && !chords; tries++) {
    const p = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    const c = []; for (let i = 0; i < n; i += 2) c.push([Math.min(p[i], p[i + 1]), Math.max(p[i], p[i + 1])]);
    if (c.every(([a, b]) => !ring(a, b))) chords = c;
  }
  const edges = []; for (let i = 0; i < n; i++) edges.push([Math.min(i, (i + 1) % n), Math.max(i, (i + 1) % n)]);
  edges.push(...chords);
  const nb = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { nb[a].push(b); nb[b].push(a); }
  const colours = new Int8Array(n).fill(-1);
  for (let i = 0; i < n; i++) { let c = 0; while (nb[i].some(j => colours[j] === c)) c++; colours[i] = c; }
  const k = Math.max(...colours) + 1, groups = Array.from({ length: k }, (_, c) => []);
  for (let i = 0; i < n; i++) groups[colours[i]].push(i);
  return (GRAPHS[n] = { n, edges, nb, colours, k, groups });
}

export function cutOf(G, m) { let c = 0; for (const [a, b] of G.edges) if (m[a] !== m[b]) c++; return c; }

/* every split tried, in Gray-code order (one p-bit turned each step), so the biggest cut is known for sure */
const BEST = {};
export function bestOf(nIn) {
  const G = graphOf(nIn), n = G.n; if (BEST[n]) return BEST[n];
  const m = new Int8Array(n).fill(1); let cut = 0, best = 0, ways = 0;
  for (let s = 0; s < 1 << n; s++) {
    if (s) { const i = 31 - Math.clz32(s & -s); for (const j of G.nb[i]) cut += m[i] === m[j] ? 1 : -1; m[i] = -m[i]; }
    if (cut > best) { best = cut; ways = 1; } else if (cut === best) ways++;
  }
  return (BEST[n] = { cut: best, ways });
}

export const ticksOf = o => { const d = dialsOf(o); return d.sweeps * (d.order === 'turn' ? d.n : d.order === 'colour' ? graphOf(d.n).k : 1); };

/* the p-bit's choice: +1 when tanh of its input beats an even draw in (-1, 1) */
const flip = (I, r) => (Math.tanh(I) > 2 * r() - 1 ? 1 : -1);

export function model(o = {}) {
  const d = dialsOf(o), G = graphOf(d.n), B = bestOf(d.n), T = d.sweeps, n = d.n;
  const input = (m, b, i) => { let s = 0; for (const j of G.nb[i]) s += m[j]; return d.beta * (b[i] - s); };
  return {
    periods: T,
    start(seed) {
      /* the start and the chip's offsets from their own stream; the blind search from another, so the p-bits' noise
         (the history's generator) is the same whatever the blind search draws */
      const r0 = rng(Math.imul(seed, 2654435769) + 29), m = new Int8Array(n), b = new Float64Array(n);
      for (let i = 0; i < n; i++) m[i] = r0() < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) b[i] = d.spread * 3 * (2 * r0() - 1);
      const cut = new Int16Array(T + 1), c0 = cutOf(G, m); cut[0] = c0;
      const st = { seed, m, b, cut, best: c0, at: c0 === B.cut ? 0 : -1, blindR: rng(Math.imul(seed, 1597334677) + 41), blind: c0, blindAt: c0 === B.cut ? 0 : -1 };
      return st;
    },
    step(st, t, r) {
      const m = st.m, b = st.b;
      if (d.order === 'turn') for (let i = 0; i < n; i++) m[i] = flip(input(m, b, i), r);
      else if (d.order === 'all') { const I = new Float64Array(n); for (let i = 0; i < n; i++) I[i] = input(m, b, i); for (let i = 0; i < n; i++) m[i] = flip(I[i], r); }
      else for (const g of G.groups) for (const i of g) m[i] = flip(input(m, b, i), r);   // a colour's p-bits share no bond: at once is the same as in turn
      const c = cutOf(G, m); st.cut[t + 1] = c;
      if (c > st.best) st.best = c;
      if (st.at < 0 && c === B.cut) st.at = t + 1;
      /* the blind search: a fresh split by coin flips */
      const x = new Int8Array(n); for (let i = 0; i < n; i++) x[i] = st.blindR() < 0.5 ? 1 : -1;
      const bc = cutOf(G, x); if (bc > st.blind) st.blind = bc; if (st.blindAt < 0 && bc === B.cut) st.blindAt = t + 1;
    },
    end: st => ({ seed: st.seed, cut: st.cut, best: st.best, found: st.at >= 0, at: st.at, blind: st.blind, blindFound: st.blindAt >= 0, blindAt: st.blindAt, m: st.m })
  };
}

export const history = (o, seed = 1) => run(model(o), seed);

export function sample(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const d = dialsOf(o), M = model(d), runs = fan(M, k, seed), top = bestOf(d.n).cut;
  return { runs, found: runs.filter(h => h.found).length, blind: runs.filter(h => h.blindFound).length, median: median(runs.map(h => Float64Array.from(h.cut, c => c / top)), M.periods + 1) };
}

/* the textbook's bar at a scale: one p-bit at a time, the fewest ticks that find the biggest cut in PASS of 100, over
   the grid the view offers (its betas and sweeps), at no offset */
export function textbook(n, grid) {
  let out = null;
  for (const sweeps of grid.sweeps.slice().sort((a, b) => a - b)) {
    for (const beta of grid.beta) {
      const o = { n, order: 'turn', beta, sweeps, spread: 0 }, ticks = ticksOf(o);
      if (out && ticks >= out.ticks) continue;
      if (sample(o).found >= PASS) out = { ticks, beta, sweeps };
    }
    if (out) break;
  }
  return out;
}
