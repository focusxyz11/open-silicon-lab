/* The world (#731, decided 1 December 2026, #689): the level above the mind where the chip's loop meets Use and Need.
   Its first model asks the lab's main thread, "can a new kind of computer survive long enough to get good?", and never
   answers it: it says what the model says if its guesses hold. A prototype, judged by looking (docs/prototypes/731/).

   Two kinds of computer: the incumbent (inc), made for decades and close to the limit of its kind, and a newcomer
   (neo), dearer today but with a lower limit. Each gets cheaper the more of it is made (Wright's law, 1936: every
   doubling of all units ever made multiplies the cost above its limit by the learning rate; facts.json wright-law).
   Every period:
     - the newcomer's niche, a first market of its own that needs what only it does (as games were for graphics
       chips), buys it whatever it costs: that teaches it (it counts in what it has made) but is no share of the main
       market;
     - in the main market a crowd of adopters each weighs both: the cost of each (its log, so a ratio counts the same
       at any price) and how many others took it over the last few periods (following others, Arthur 1989:
       increasing returns can lock a market in), with a little chance (a logit's noise; a probability held between
       0.001 and 0.999 so it never saturates).
   More niche never makes a history worse for the newcomer: every history draws the same numbers whatever the dials,
   so a cheaper newcomer is taken by every adopter who took it before, and more.
   What it takes and what it says:
     history(o, seed)   one seeded history: the newcomer's share of the main market each period, the two costs,
                        whether it survived (more than FLOOR_SHARE of the main market over the LAST periods: it lives
                        outside its niche) and whether it won (what others took passed one half at some time).
     fan(o, k, seed)    k seeded histories (100 by default): every share curve, the median one, and the fractions that
                        survive and win.
     lottery(ranges)    history as the checker: searches the guesses' ranges for a setting whose median history has
                        the hardware lottery's shape (Hooker 2020): a long wait under 5% for at least 60% of the time,
                        then past one half within the next 15%. checked: false if none in range has it, and then the
                        model's claims are the weaker for it; rare: how many of the settings drawn at random had it.
   No English here: a view names the ids. Every figure the model leans on is a guess, with its range, in
   src/data/fidelity.js (WORLD_GUESSES); the constants below are those guesses' values today. Seeded: the same seed
   gives the same history, and nothing here calls Math.random. */

/* the same seeded generator as src/engines/emerge.js (xorshift32) */
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* ---- the guesses (src/data/fidelity.js WORLD_GUESSES), today's values ---- */
export const LEARN = 0.8;       // the cost above the limit kept at each doubling of units made (0.8: a fifth less)
export const NICHE = 0.02;      // its first niche: a market of its own that takes it whatever, as a share of this one
export const FOLLOW = 1;        // how much a whole market taking one weighs, against the log of the two costs' ratio
export const NOISE = 0.2;       // the logit's spread: how much chance there is in each adopter's choice
export const ADOPTERS = 40;     // adopters a period, each buying an equal part of that period's market
export const EDGE = 0.25;       // the newcomer's limit, as a share of the incumbent's
export const GAP = 4;           // how many times dearer the newcomer is at the start

/* ---- the structure (not dials) ---- */
export const PERIODS = 120;      // the horizon, in periods (read as quarters of a year: 30 years)
export const HISTORIES = 100;    // the fan
export const MEMORY = 4;         // following looks at what others took over the last 4 periods
export const FLOOR_SHARE = 0.02; // survived: more than 2% of this market still takes it ...
export const LAST = 12;          // ... over the last 12 periods (it lives outside its niche)
export const INC_LIMIT = 1;      // the incumbent's limit: the unit of cost
export const INC_ABOVE = 0.25;   // how far above its limit the incumbent starts (close: it has been made for decades)
export const INC_MADE = 50;      // what the incumbent has made, in whole periods' markets
export const NEO_MADE = 0.01;    // what the newcomer has made at the start (its prototypes), in the same unit

/* the dials a view may turn: the newcomer's first niche, and how strongly adopters follow others */
export const DIALS = ['niche', 'follow'];
export const GUESSED = { learn: LEARN, niche: NICHE, follow: FOLLOW, noise: NOISE, adopters: ADOPTERS, edge: EDGE, gap: GAP };
/* each parameter's guess in WORLD_GUESSES, by id */
export const GUESS_OF = { learn: 'world-learn', niche: 'world-niche', follow: 'world-follow', noise: 'world-noise', adopters: 'world-adopters', edge: 'world-edge', gap: 'world-gap' };

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/* Wright's law: the cost above the limit, c0 at n0 units made, at n units, for a learning rate: each doubling of n
   multiplies it by the rate (b = log2(1 / rate)) */
export const exponent = rate => Math.log2(1 / rate);
export const wright = (n, n0, c0, rate) => c0 * Math.pow(n / n0, -exponent(rate));

/* a parameter set: today's guesses with any given; with ranges ({ 'world-niche': [lo, hi], ... }: the engine imports
   nothing, its caller passes WORLD_GUESSES), each held to its range */
export function params(o = {}, ranges = null) {
  const p = { ...GUESSED };
  for (const k of Object.keys(GUESSED)) if (Number.isFinite(o[k])) p[k] = o[k];
  if (ranges) for (const k of Object.keys(p)) { const g = ranges[GUESS_OF[k]], r = g && (g.range || g); if (r) p[k] = clamp(p[k], r[0], r[1]); }
  p.niche = clamp(p.niche, 0, 1); p.noise = Math.max(1e-3, p.noise); p.learn = clamp(p.learn, 0.01, 1);
  p.adopters = Math.max(1, Math.round(p.adopters));
  return p;
}

/* the two costs at a moment, from what each has made (in whole periods' markets) */
export function costs(p, made) {
  const inc = INC_LIMIT + wright(made.inc, INC_MADE, INC_ABOVE * INC_LIMIT, p.learn);
  const neoStart = p.gap * (INC_LIMIT + INC_ABOVE * INC_LIMIT), neoLimit = p.edge * INC_LIMIT;
  const neo = neoLimit + wright(made.neo, NEO_MADE, Math.max(0, neoStart - neoLimit), p.learn);
  return { inc, neo };
}

/* the chance one adopter who weighs both takes the newcomer: utility = -log(cost) + follow * share others took */
export function choose(p, cost, share) {
  const d = Math.log(cost.inc / cost.neo) + p.follow * (share - (1 - share));
  return clamp(1 / (1 + Math.exp(-d / p.noise)), 0.001, 0.999);
}

/* one history: the newcomer's share of each period's adopters in this market, and the two costs, period by period.
   Its niche is a market of its own (a first use that needs what only it does, as games were for graphics chips): what
   it buys there teaches it (it counts in what it has made) but is not a share of this market */
export function history(o = {}, seed = 1) {
  const p = params(o), r = rng(Math.imul(seed, 2654435761) + 97), N = p.adopters, T = PERIODS;
  const made = { inc: INC_MADE, neo: NEO_MADE };
  const share = new Float64Array(T), cInc = new Float64Array(T), cNeo = new Float64Array(T);
  let won = false;
  for (let t = 0; t < T; t++) {
    /* what others took over the last MEMORY periods (none before the start) */
    let seen = 0; for (let j = Math.max(0, t - MEMORY); j < t; j++) seen += share[j];
    const others = t ? seen / Math.min(t, MEMORY) : 0;
    if (others > 0.5) won = true;
    const c = costs(p, made), q = choose(p, c, others);
    let neo = 0;
    for (let i = 0; i < N; i++) if (r() < q) neo++;
    const s = neo / N;
    share[t] = s; cInc[t] = c.inc; cNeo[t] = c.neo;
    made.neo += s + p.niche; made.inc += 1 - s;
  }
  let tail = 0; for (let t = T - LAST; t < T; t++) tail += share[t];
  return { share, cost: { inc: cInc, neo: cNeo }, survived: tail / LAST > FLOOR_SHARE, won };
}

/* the median of each period across histories */
function medianOf(curves, T) {
  const m = new Float64Array(T), col = new Float64Array(curves.length);
  for (let t = 0; t < T; t++) {
    for (let i = 0; i < curves.length; i++) col[i] = curves[i][t];
    col.sort(); const k = col.length;
    m[t] = k % 2 ? col[(k - 1) >> 1] : (col[k / 2 - 1] + col[k / 2]) / 2;
  }
  return m;
}

/* k seeded histories: every share curve, the median, which survived (alive), the fractions that survive and win */
export function fan(o = {}, k = HISTORIES, seed = 1) {
  const runs = [];
  for (let i = 0; i < k; i++) runs.push(history(o, seed * 1000 + i + 1));
  const curves = runs.map(h => h.share);
  return {
    curves, median: medianOf(curves, PERIODS),
    alive: runs.map(h => h.survived), survived: runs.filter(h => h.survived).length / k, won: runs.filter(h => h.won).length / k,
    params: params(o)
  };
}

/* the hardware lottery's shape in one curve: under 5% for at least 60% of the time, then past one half within the
   next 15% (both counted in periods of the horizon). Returns the shape's two numbers, whether it has it, and how far
   it is from it (miss: 0 when it has it; a curve that never passes one half is further off by how short it fell) */
export const SHAPE = { low: 0.05, high: 0.5, wait: 0.6, rise: 0.15 };
export function shapeOf(curve) {
  const T = curve.length;
  let t5 = -1, t50 = -1, top = 0;
  for (let t = 0; t < T; t++) { top = Math.max(top, curve[t]); if (t5 < 0 && curve[t] >= SHAPE.low) t5 = t; if (t50 < 0 && curve[t] > SHAPE.high) t50 = t; }
  const wait = (t5 < 0 ? T : t5) / T, rise = t5 >= 0 && t50 >= 0 ? (t50 - t5) / T : null;
  const miss = Math.max(0, SHAPE.wait - wait) + (rise === null ? 1 + SHAPE.high - top : Math.max(0, rise - SHAPE.rise));
  return { wait, rise, has: miss === 0, miss };
}

/* history as the checker: looks inside the guesses' ranges (passed in: WORLD_GUESSES, or { 'world-niche': [lo, hi],
   ... }) for a setting whose median history has the lottery's shape, over every guess but the number of adopters
   (which sets how much chance there is in a period, not how the market moves). Seeded, so it always looks in the same
   places: first `samples` settings drawn evenly at random (how many of them have the shape says how common it is in
   the model's plausible box: rare), then a walk from the nearest of them, each step a smaller one, kept when it comes
   closer. A setting with the shape over k histories is confirmed on the full fan of 100 (the one a view draws) before
   it counts. Returns the first confirmed (checked: true), or checked: false: then no setting the model finds
   plausible tells history's story, and its claims are the weaker for it */
export const SEARCHED = ['learn', 'niche', 'follow', 'noise', 'edge', 'gap'];
export function lottery(ranges, { samples = 300, walk = 300, k = 25, seed = 1 } = {}) {
  const r = rng(Math.imul(seed, 40503) + 11);
  const box = SEARCHED.map(id => { const g = ranges[GUESS_OF[id]]; return g.range || g; });
  const at = u => params(Object.fromEntries(SEARCHED.map((id, i) => [id, box[i][0] + (box[i][1] - box[i][0]) * u[i]])), ranges);
  const confirm = p => { const F = fan(p, HISTORIES, 1), shape = shapeOf(F.median); return shape.has ? { survived: F.survived, won: F.won, shape } : null; };
  let best = null, hits = 0, tried = 0, found = null;
  for (let i = 0; i < samples; i++) {
    const u = SEARCHED.map(() => r()), s = shapeOf(fan(at(u), k, seed).median); tried++;
    if (s.has) { hits++; if (!found) { const c = confirm(at(u)); if (c) found = { u, ...c }; } }
    if (!best || s.miss < best.miss) best = { u, miss: s.miss };
  }
  const rare = hits / samples;
  for (let i = 0; i < walk && !found; i++) {
    const step = 0.15 * (1 - i / walk) + 0.01;
    const u = best.u.map(x => Math.max(0, Math.min(1, x + step * (2 * r() - 1)))), s = shapeOf(fan(at(u), k, seed).median); tried++;
    if (s.has) { const c = confirm(at(u)); if (c) { found = { u, ...c }; break; } }
    if (s.miss < best.miss) best = { u, miss: s.miss };
  }
  if (!found) return { checked: false, setting: null, shape: null, tried, samples, rare, miss: best.miss };
  return { checked: true, setting: at(found.u), shape: found.shape, survived: found.survived, won: found.won, tried, samples, rare };
}
