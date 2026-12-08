/* Together at the world (#1084): many people and agents each trying a kind of computer, and the world's model deciding
   which survive. The world's level of parts acting together (docs/TOGETHER.md), built on src/engines/together.js and
   wrapping src/engines/world.js (#731, read only: the market's rules live there and nowhere else). Each history is
   seeded, a fan is 100 of them, and nothing here calls Math.random. No view yet: it stands alone.

   The question is the world's: can a new kind of computer survive long enough to get good? world.js answers it for one
   newcomer against today's computer. This engine adds what it lacks: many tries (a try is a team, a person's or an
   agent's, working on one carrier), several carriers (arch.js OPTIONS.carrier) and a budget of tries to share out.

   A history, given a split of your tries over the carriers and the field's tries (the others', given):
     - each carrier's true limit is drawn: its expected one is today's computer's divided by its energy factor
       (arch.js EFFECT, measured where inventions.js CARRIERS has a measurement, else the architecture model's guess),
       times a lognormal spread (SPREAD, or SPREAD_SEEN when it is measured): nobody knows before it is made;
     - your tries go out in `rounds` batches (feedback); the field's all go in the first. Each try draws whether it finds a
       first niche (a market that needs what only that carrier does, as games were for graphics chips): with chance LUCK,
       less for a carrier whose true limit is worse than the world's newcomer's (LUCK x EDGE / limit, at most LUCK), so a
       found niche is a signal, a noisy one. A niche found teaches its carrier NICHE_TRY of first market, LATE times less
       for each round it started late (a later start teaches its carrier less over the horizon); a carrier's first
       niches together approach NICHE_CAP and never pass it (there are only so many: NICHE_CAP x (1 - e^(-taught /
       NICHE_CAP))), so the hundredth try on a crowded carrier is worth less than the first on an empty one;
     - after each round the results are seen (information exchange): a share `exchange` of the next batch follows them,
       going where niches were found (yours and the field's), the rest keeps your split;
     - then each carrier anyone tried runs once in world.js against today's computer, with its niche, its drawn limit
       (edge) and its first cost (gap: world.js's GAP, more for a narrower carrier, flex ^ -FLEX_GAP). The carriers do not
       fight each other: each faces today's computer alone (the world's model is one market; a simplification, said).
       Tries on charge go to today's computer: they make no new kind.
   The seeded lottery: the same seed draws the same limits and the same luck, try by try in the order they are placed, so
   one more try on a carrier only adds draws; one history is the lottery, the fan says how often.

   The judge (#668: never one dial's position; #755: credited when it beats your own best or the field's):
     a history ends with a new kind alive when some new carrier survived (world.js survived: more than 2% of the main
     market still takes it at the horizon, outside its niche): `share`, of the fan's histories, the question's own
     test. Whether one also won (what others took passed one half) is counted beside it (`won`), not judged: piling
     every try on one carrier gives it the best chance to take the market, spreading keeps more kinds alive, and the
     two pull apart (a trade-off a person weighs).
     loses    your tries add nothing: no better than the field's tries alone (none)
     pays     better than the field alone, not better than the field's best
     beats    better than the field's best: the best, at your budget, in one round and nobody following, of the field's
              own split (by its counts, charge included), every carrier alone, and the two rules spread and gaps,
              worked out by the engine (best)
   credited: better than the field's best or than `own` (your best share), if given. All run on the same seeds.

   The four dials of Emergence: scale (tries, the budget), organization (split: rule all, spread or gaps, or counts),
   information exchange (exchange: the share of each later batch that follows the results), feedback (rounds). Given:
   the field's tries (fieldOf: the built recipes' landmarks, arch.js KNOWN through population.js, and the open season's
   attempts in the ledger, when its entries are passed; their words are data, only their recipes are read).

   What it gives:
     CARRIERS, NEW, RULES, DIALS, GUESSES, PARTS
     dialsOf(o)                 the dials with defaults filled in and held to their ranges
     fieldOf(entries)           the field's tries by carrier { charge: 8, light: 1, ... }
     carrierOf(c)               a carrier's expected world: { edge, gap, measured, spread } (cached)
     splitOf(o, field)          your tries by carrier, whole numbers summing to the budget
     model(o)                   the history in together.js's form { periods: rounds, start, step, end }
     history(o, seed)           one history { seed, alive, won, by: { carrier: { tries, mine, found, niche, edge, survived, won } } }
     marketCurve(c, seed, row)  a tried carrier's market in that history, as world.js gives it (its share curve too)
     outcome(o, { k, seed })    a fan { runs, alive, won (counts), share, wonShare, range, by: { carrier: share survived } }
     best(tries, { k, seed })   the field's best at a budget { share, won, split } (cached)
     judge(o, { own, k, seed }) { verdict, credited, beatsOwn, beatsField, share, won, none, field, range, by, dials, split }
   Every call takes `field` ({ carrier: tries }) in its options to stand in for the field's tries (fieldOf() by default).
   No English here: a view names the ids. */

import { run, fan, rng, range, HISTORIES } from './together.js';
import * as World from './world.js';
import { OPTIONS, TODAY, EFFECT } from './arch.js';
import { CARRIERS as SEEN } from '../data/inventions.js';
import { builtAttempts, ledgerAttempts } from './population.js';

export const CARRIERS = OPTIONS.carrier;                         // charge (today's) first, then the new kinds
export const NEW = CARRIERS.filter(c => c !== TODAY.carrier);
export const RULES = ['all', 'spread', 'gaps'];

export const DIALS = {
  tries:    { min: 0, max: 64, def: 16 },              // scale: your tries, the budget (none: the field alone)
  rule:     { ids: RULES, def: 'all' },                // organization: all on one carrier, evenly over the new, by the field's gaps
  on:       { ids: CARRIERS, def: TODAY.carrier },     // ... the carrier `all` piles on (today's, at the start: today's habit)
  exchange: { min: 0, max: 1, def: 0 },                // information exchange: the share of a later batch that follows the results
  rounds:   { min: 1, max: 4, def: 1 }                 // feedback: the batches your tries go out in
};

/* ---- the guesses (a registry, as src/data/fidelity.js keeps them: each where it is set and its range) ---- */
export const LUCK = 0.3;          // the chance a try on a carrier as good as the world's newcomer finds a first niche
export const NICHE_TRY = 0.02;    // the first niche one try finds, as a share of the main market (world.js NICHE is 0.02)
export const NICHE_CAP = 0.2;     // all the first niches one carrier can find, as a share of the main market
export const LATE = 0.85;         // what a niche found a round late teaches its carrier, against one found in the first
export const SPREAD = 0.8;        // how unsure a carrier's limit is before it is made (a lognormal's spread), a guessed energy
export const SPREAD_SEEN = 0.3;   // ... and a measured one
export const FLEX_GAP = 0.25;     // how a narrower carrier's first cost rises with its narrowness: gap x flex ^ -FLEX_GAP
const GUESS = (at, range) => ({ f: 'idea', status: 'guess', by: 'together-world', at, range });
export const GUESSES = {
  /* from a niche being rare (one try in twenty) to more often than not */
  'world-try-luck': GUESS('LUCK', [0.05, 0.6]),
  /* from a lab's few customers to a fifth of the world's own guess for a whole newcomer's niche (world-niche, up to 0.3) */
  'world-try-niche': GUESS('NICHE_TRY', [0.002, 0.06]),
  /* from a few labs' customers to the whole of the world's guess at its widest (world-niche, up to 0.3) */
  'world-try-cap': GUESS('NICHE_CAP', [0.05, 0.3]),
  /* from a late start costing half to costing nothing */
  'world-try-late': GUESS('LATE', [0.5, 1]),
  /* a factor of about 2.2 either way at one spread, from a near-certain guess to a factor of five */
  'world-try-spread': GUESS('SPREAD', [0.3, 1.6]),
  'world-try-spread-seen': GUESS('SPREAD_SEEN', [0.1, 0.6]),
  /* from narrowness costing nothing at the start to a carrier a tenth as flexible starting ten times dearer */
  'world-try-flex': GUESS('FLEX_GAP', [0, 1])
};
/* the guesses each part leans on; the market itself is world.js's (its guesses, WORLD_GUESSES in src/data/fidelity.js) */
export const PARTS = {
  luck: ['world-try-luck', 'world-try-niche', 'world-try-cap', 'world-try-late'],
  limit: ['world-try-spread', 'world-try-spread-seen'],
  start: ['world-try-flex']
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);

export function dialsOf(o = {}) {
  const tries = Math.round(clamp(num(o.tries, DIALS.tries.def), DIALS.tries.min, DIALS.tries.max));
  const rounds = Math.round(clamp(num(o.rounds, DIALS.rounds.def), DIALS.rounds.min, DIALS.rounds.max));
  const exchange = clamp(num(o.exchange, DIALS.exchange.def), 0, 1);
  const rule = RULES.includes(o.rule) ? o.rule : DIALS.rule.def, on = CARRIERS.includes(o.on) ? o.on : DIALS.on.def;
  const d = { tries, rule, on, exchange, rounds };
  /* a split by counts: whole numbers, known carriers only, at least one try (it then sets the proportions) */
  if (o.split && typeof o.split === 'object') {
    const s = {}; let n = 0;
    for (const c of CARRIERS) { const v = Math.max(0, Math.round(num(o.split[c], 0))); if (v) { s[c] = v; n += v; } }
    if (n > 0) d.split = s;
  }
  return d;
}

/* the field's tries by carrier: the built recipes' landmarks (each a team that made one), and the open season's attempts
   in the ledger (population.js ledgerAttempts keeps only the open season's scored ones) */
export function fieldOf(entries = []) {
  const f = Object.fromEntries(CARRIERS.map(c => [c, 0]));
  for (const a of builtAttempts()) if (a.g && f[a.g.carrier] != null) f[a.g.carrier] += a.landmarks.length;
  for (const a of ledgerAttempts(entries)) if (a.g && f[a.g.carrier] != null) f[a.g.carrier] += 1;
  return f;
}
let FIELD = null;
const fieldIn = f => {
  if (f && typeof f === 'object') return Object.fromEntries(CARRIERS.map(c => [c, Math.max(0, Math.round(num(f[c], 0)))]));
  return FIELD || (FIELD = fieldOf());
};

/* a carrier's expected world: its limit against today's computer (one over its energy factor), its first cost (world.js's
   gap, more for a narrower carrier) and how unsure its limit is (a measured energy is surer) */
const CARRIER = new Map();
export function carrierOf(c) {
  if (CARRIER.has(c)) return CARRIER.get(c);
  const e = EFFECT.carrier[c] || {}, measured = !!(SEEN['carrier.' + c] && SEEN['carrier.' + c].measured);
  const w = { edge: 1 / (e.energy || 1), gap: World.GAP * Math.pow(e.flex || 1, -FLEX_GAP), measured, spread: measured ? SPREAD_SEEN : SPREAD };
  CARRIER.set(c, w); return w;
}

/* whole numbers by weight summing to n: largest remainder, ties to the earlier carrier (deterministic) */
function apportion(n, weights) {
  const ks = CARRIERS.filter(c => weights[c] > 0), out = {};
  const sum = ks.reduce((a, c) => a + weights[c], 0);
  if (!(n > 0) || !(sum > 0)) return out;
  let left = n; const rest = [];
  for (const c of ks) { const x = n * weights[c] / sum, i = Math.floor(x); if (i) out[c] = i; left -= i; rest.push([c, x - i]); }
  rest.sort((a, b) => b[1] - a[1] || CARRIERS.indexOf(a[0]) - CARRIERS.indexOf(b[0]));
  for (let i = 0; i < left; i++) out[rest[i][0]] = (out[rest[i][0]] || 0) + 1;
  return out;
}

/* your split's weights: by counts, or by its rule (all on one, evenly over the new kinds, or the more where the field
   has tried less) */
function weightsOf(d, field) {
  if (d.split) return d.split;
  if (d.rule === 'all') return { [d.on]: 1 };
  if (d.rule === 'spread') return Object.fromEntries(NEW.map(c => [c, 1]));
  return Object.fromEntries(NEW.map(c => [c, 1 / (1 + field[c])]));
}
export const splitOf = (o = {}, f = null) => { const d = dialsOf(o); return apportion(d.tries, weightsOf(d, fieldIn(f))); };

/* a carrier's own stream in one history: its limit first, then each try's luck in the order the tries are placed */
const streamOf = (seed, i) => rng(Math.imul(seed, 2246822519) + 7919 * (i + 1));
const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const worldSeed = (seed, i) => Math.imul(seed, 31) + 1009 * (i + 1);

/* a carrier's market, cached by carrier, history and niche (moving a dial does not run unchanged carriers again) */
const MARKET = new Map();
function marketOf(c, seed, niche, edge) {
  const key = c + ':' + seed + ':' + niche.toFixed(9);
  let m = MARKET.get(key);
  if (!m) {
    if (MARKET.size > 50000) MARKET.clear();
    const w = carrierOf(c), h = World.history({ niche, edge, gap: w.gap }, worldSeed(seed, CARRIERS.indexOf(c)));
    m = { survived: h.survived, won: h.won }; MARKET.set(key, m);
  }
  return m;
}

/* the history in together.js's form: a period is a round. start draws the limits and places the field's tries; each
   step places one batch of yours (after the first, a share follows the niches found so far) and draws its luck; end runs
   every tried new carrier's market in world.js */
export function model(o = {}, f = null) {
  const d = dialsOf(o), field = fieldIn(f), weights = weightsOf(d, field), R = d.rounds;
  const batch = Array.from({ length: R }, (_, r) => Math.floor(d.tries / R) + (r < d.tries % R ? 1 : 0));
  const tryOn = (st, c, n, r, mine) => {
    const k = st.by[c], q = c === TODAY.carrier ? 0 : LUCK * Math.min(1, World.EDGE / k.edge);
    for (let i = 0; i < n; i++) { if (k.r() < q) { k.found++; k.taught += NICHE_TRY * Math.pow(LATE, r); } }
    k.niche = NICHE_CAP * (1 - Math.exp(-k.taught / NICHE_CAP));
    k.tries += n; if (mine) k.mine += n;
  };
  return {
    periods: R,
    start(seed) {
      const by = {};
      CARRIERS.forEach((c, i) => {
        const w = carrierOf(c), r = streamOf(seed, i);
        by[c] = { r, edge: w.edge * Math.exp(w.spread * normal(r)), tries: 0, mine: 0, found: 0, taught: 0, niche: 0 };
      });
      const st = { seed, by, plan: {}, planned: 0 };
      for (const c of CARRIERS) if (field[c]) tryOn(st, c, field[c], 0, false);
      return st;
    },
    step(st, t) {
      const n = batch[t]; if (!n) return;
      let follow = 0, found = null;
      if (t > 0 && d.exchange > 0) {
        found = Object.fromEntries(NEW.map(c => [c, st.by[c].found]));
        if (NEW.some(c => found[c] > 0)) follow = Math.round(n * d.exchange);
      }
      /* the split's part, apportioned on the running total so that batches add up to the split itself */
      const plan = apportion(st.planned + n - follow, weights), place = {};
      let over = -(n - follow);
      for (const c of CARRIERS) { const v = (plan[c] || 0) - (st.plan[c] || 0); if (v > 0) { place[c] = v; over += v; } }
      for (let i = CARRIERS.length - 1; i >= 0 && over > 0; i--) { const c = CARRIERS[i], cut = Math.min(over, place[c] || 0); if (cut) { place[c] -= cut; over -= cut; } }
      for (const c of CARRIERS) if (place[c]) st.plan[c] = (st.plan[c] || 0) + place[c];
      st.planned += n - follow;
      for (const [c, v] of Object.entries(follow ? apportion(follow, found) : {})) place[c] = (place[c] || 0) + v;
      for (const c of CARRIERS) if (place[c]) tryOn(st, c, place[c], t, true);
    },
    end(st) {
      const by = {}; let won = false, alive = false;
      for (const c of CARRIERS) {
        const k = st.by[c], row = { tries: k.tries, mine: k.mine, found: k.found, niche: k.niche, edge: k.edge, survived: false, won: false };
        if (c !== TODAY.carrier && k.tries > 0) {
          const m = marketOf(c, st.seed, k.niche, k.edge); row.survived = m.survived; row.won = m.won;
          if (m.survived) alive = true; if (m.survived && m.won) won = true;
        }
        by[c] = row;
      }
      return { seed: st.seed, alive, won, by };
    }
  };
}
export const history = (o = {}, seed = 1, f = null) => run(model(o, f), seed);

/* a carrier's market in one history, curve and all: the same world.js run the history's end judged (marketOf keeps only
   survived and won); for the view's fan and picture (#1064). row: the history's by[c] */
export function marketCurve(c, seed, row) {
  const w = carrierOf(c);
  return World.history({ niche: row.niche, edge: row.edge, gap: w.gap }, worldSeed(seed, CARRIERS.indexOf(c)));
}

export function outcome(o = {}, { k = HISTORIES, seed = 1, field = null } = {}) {
  const runs = fan(model(o, field), k, seed), alive = runs.filter(h => h.alive).length, won = runs.filter(h => h.won).length;
  const by = Object.fromEntries(NEW.map(c => [c, runs.filter(h => h.by[c].survived).length / k]));
  return { runs, alive, won, share: alive / k, wonShare: won / k, range: range(alive, k), by };
}

/* the field's best at a budget: the field's own split, every carrier alone, spread and gaps, in one round, nobody
   following; the best share kept (the first of equals, in that order) */
const BEST = new Map();
export function best(triesIn, { k = HISTORIES, seed = 1, field = null } = {}) {
  const f = fieldIn(field), tries = dialsOf({ tries: triesIn }).tries, key = [tries, k, seed, CARRIERS.map(c => f[c]).join(',')].join(':');
  if (BEST.has(key)) return BEST.get(key);
  const own = CARRIERS.some(c => f[c] > 0) ? { split: f } : { rule: 'spread' };
  const tries1 = [own].concat(CARRIERS.map(c => ({ rule: 'all', on: c })), [{ rule: 'spread' }, { rule: 'gaps' }]);
  let b = null;
  for (const t of tries1) {
    const d = Object.assign({ tries, rounds: 1, exchange: 0 }, t), r = outcome(d, { k, seed, field: f });
    if (!b || r.alive > b.alive) b = { alive: r.alive, share: r.share, won: r.wonShare, split: splitOf(d, f) };
  }
  BEST.set(key, b); return b;
}

export function judge(o = {}, { own = null, k = HISTORIES, seed = 1, field = null } = {}) {
  const d = dialsOf(o), f = fieldIn(field), mine = outcome(d, { k, seed, field: f });
  const none = outcome({ tries: 0 }, { k, seed, field: f }).share, top = best(d.tries, { k, seed, field: f });
  const beatsField = mine.share > top.share, beatsOwn = Number.isFinite(own) && mine.share > own;
  const verdict = beatsField ? 'beats' : mine.share > none ? 'pays' : 'loses';
  return { verdict, credited: beatsField || beatsOwn, beatsOwn, beatsField, share: mine.share, won: mine.wonShare, none, field: top,
    range: mine.range, by: mine.by, k, dials: d, split: splitOf(d, f) };
}
