/* The fab at Ensemble: fabs around the world and a new fab ramping up over years (#895, docs/ONE-WORLD.md §4, "The
   fab, at every level"). Pure, no DOM; tests in tests/fabworld.test.mjs; drawn by src/v2/fab5/view.js.

   Ensemble answers how often, never one history: a plan is counted over many cases, and every number a case is made of
   is a figure of src/data/facts.json, each at both ends of its range:
     REGIONS   the days from the start of construction to production, the average of the fabs each region built from
               1990 to 2020 (fab-build-region; WORLD, the world's average);
     MODULE    one fab module: about $25 to 35 billion for about 20,000 wafers a month (fab-module-cost);
     BUDGET    a year of TSMC's capital spending, $60 to 64 billion (tsmc-capex): what you have set aside for each year
               you wait before you start;
     CYCLE     a layer takes 1 to 1.5 days in the fab (fab-cycle-time), so the first wafers come out that many days a
               layer after the fab is built; LAYERS, the about 100 layers of a 5 nm chip (fab-cycle-time);
     TARGET    TSMC's aim of about two years a fab in Arizona (fab-build-time): a target, not yet the norm;
     SHARES    the advanced capacity (16/14 nm and below) in Taiwan and the US, 2024 and as projected for 2027
               (adv-capacity); the rest of the world is what is left of a hundred.
   What no source gives, and how this model fills it, said where it is shown: how far one fab strays from its region's
   average (the cases borrow the spread between the regions, the fastest's and the slowest's average against the
   world's: SPREAD), how the cases fall inside each range (evenly, the ends included), and how fast a built fab's output
   climbs from its first wafers to full (not drawn as a line: Ensemble shows where it is not known). So the level is
   marked an idea drawn (src/data/fidelity.js GRID.fab.ensemble), however much it counts.

   planOf({ region, modules, start })  the cases of a plan: you start building on 1 January of `start`, in `region`,
                                      `modules` fab modules, with a year's budget for each year from NOW to start;
                                      { cases: [{ cost, budget, build, cycle, out, fits, late }], fits, inTime, ok
                                      (shares of the cases), out: [first, last] (years), budget, cost: [least, most]
                                      ($ billion), wpm (wafers a month at full) }
   passes(plan)                        Ensemble's challenge: the first wafers out before ENS_GOAL.by, in budget, in at
                                      least nine cases of ten; scored by the wafers a month at full */

export const NOW = 2026;
export const WORLD = { days: 682, fact: 'fab-build-region' };
export const REGIONS = [
  { id: 'jp', days: 584 }, { id: 'kr', days: 620 }, { id: 'tw', days: 654 }, { id: 'eu', days: 690 },
  { id: 'cn', days: 701 }, { id: 'us', days: 736 }, { id: 'sea', days: 781 }
].map(r => Object.assign(r, { fact: 'fab-build-region' }));
export const MODULE = { usd: [25, 35], wpm: 20000, fact: 'fab-module-cost' };
export const BUDGET = { usd: [60, 64], fact: 'tsmc-capex' };
export const CYCLE = { perLayer: [1, 1.5], fact: 'fab-cycle-time' };
export const LAYERS = { n: 100, fact: 'fab-cycle-time' };
export const TARGET = { years: 2, fact: 'fab-build-time' };
export const SHARES = { years: [2024, 2027], tw: [66, 55], us: [10, 22], fact: 'adv-capacity' };
export const restOf = i => 100 - SHARES.tw[i] - SHARES.us[i];
/* how far one fab strays from its region's average: no source says; the cases borrow the spread between the regions'
   averages, the fastest's and the slowest's against the world's (an assumption, said on the picture) */
const lo = Math.min(...REGIONS.map(r => r.days)), hi = Math.max(...REGIONS.map(r => r.days));
export const SPREAD = [lo / WORLD.days, hi / WORLD.days];
export const YEAR_DAYS = 365.25;

/* the cases: every range at evenly spaced points, its ends included */
const pts = ([a, b], k) => Array.from({ length: k }, (_, i) => a + (b - a) * i / (k - 1));
const K = { cost: 6, budget: 3, build: 7, cycle: 6 };
export const regionOf = id => REGIONS.find(r => r.id === id) || REGIONS.find(r => r.id === 'tw');
export const ENS_START = { region: 'tw', modules: 1, start: 2027 };
export const ENS_GOAL = { by: 2030.5, share: 0.9 };
export const LIMITS = { modules: [1, 8], start: [2027, 2030] };

export function planOf(p) {
  const R = regionOf(p && p.region), m = Math.max(1, Math.round((p && p.modules) || 1)), s = Math.round((p && p.start) || ENS_START.start), years = Math.max(1, s - NOW);
  const cases = [];
  for (const c of pts(MODULE.usd, K.cost)) for (const b of pts(BUDGET.usd, K.budget)) for (const f of pts(SPREAD, K.build)) for (const d of pts(CYCLE.perLayer, K.cycle)) {
    const build = R.days * f, out = s + (build + LAYERS.n * d) / YEAR_DAYS, fits = m * c <= b * years + 1e-9;
    cases.push({ cost: m * c, budget: b * years, build, cycle: d, out, fits, late: out >= ENS_GOAL.by });
  }
  const share = f => cases.filter(f).length / cases.length, outs = cases.map(x => x.out);
  return { region: R.id, days: R.days, modules: m, start: s, years, cases, fits: share(x => x.fits), inTime: share(x => !x.late), ok: share(x => x.fits && !x.late),
    out: [Math.min(...outs), Math.max(...outs)], build: [R.days * SPREAD[0], R.days * SPREAD[1]], budget: [BUDGET.usd[0] * years, BUDGET.usd[1] * years],
    cost: [m * MODULE.usd[0], m * MODULE.usd[1]], wpm: m * MODULE.wpm };
}
export const passes = P => P.ok >= ENS_GOAL.share;
