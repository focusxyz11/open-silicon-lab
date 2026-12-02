/* A wanted poster (#732; decided 1 December 2026, #705, docs/DECISIONS.md): the spec of a missing part, worked back from
   an open need, a live version of the roadmap's red bricks. Pure logic, no DOM, no words (ids only); tests in
   tests/poster.test.mjs. A poster is found by sweeping an engine (the switch first), pinned by the engine only (no region
   is drawn by hand), at most one per open need, and names the guesses it rests on.

   The route, in the engines' own terms:
   - An open need: a need of the architecture engine (src/engines/arch.js NEEDS) that no recipe the switch carries wins
     now from a new start (scoreOf(start(g))[need].wins), though one could do it at all (potentialOf > 0). The switch is
     the charge carrier's (CARRY.carrier.charge: the switch engine's); another carrier replaces it, so a recipe of another
     carrier is not one a switch can help (living cells win hearing now, and no switch is in them). Wildfire is won
     already, by a circuit wired for one job (arch.js LANDMARKS asic): it has no poster.
   - The recipe it starts from: among the recipes the switch carries and that differ from today's computer, the one
     closest to winning the need now (its now; the first in allRecipes' order on a tie). For hearing, a grid of today's
     cores at 0.80 of today's computer.
   - The sweep: every switch of the switch engine's tables (MATERIALS x shapesFor x MECHS), and invented materials on a
     grid (OWN_GAPS gaps, each with the most mobility the known materials allow at that gap, so inside the band; OWN_TRAPS
     trap densities across OWN_RANGE: the continuous axis that moves the swing and the spread of the copies, so the
     energy), in that order. One gap is enough: a gap that turns the switch off cleanly changes its speed, not its swing
     or its energy (switch.js raw). Each is put in a stack of
     the recipe (path.js stackOf) at its own lowest clean voltage (its vmin, held to V_RANGE: a switch is run as low as it
     switches cleanly, the point of a better switch) and carried (path.js carry), against the silicon fin carried the
     same way, at its own vmin.
   - Carried up: the carry's chip hands up the energy an instruction (READ), and the switch's gain is the silicon fin's
     against yours. The need reads it as its energy trait: the recipe wins now when now x gain^w >= 1, w the power the
     need raises energy to (arch.js WANT). That reading is the poster's own guess (src/data/fidelity.js POSTER_GUESSES
     need-chip): the architecture engine's traits never read the switch, and carried on to the mind, fetching weights
     from memory takes nearly all of an answer's energy (the carry's machine moveShare, 99% for hearing's recipe), so the
     answer moves by under 1%: the poster says that too (answer), never hides it. Today's computer keeps today's silicon
     fin (today-fin): if it took the same switch, nothing would be won.
   - The band: the swept switches that win (fair: an invented material inside the band; it turns off cleanly), between
     the least and the most swing among them, at energies (against the silicon fin) at or under the line, the energy at
     which a switch with both carriers just wins once carried (1 / want: on the carry's chip the energy an instruction
     goes as the gate's, the square of the voltage, as the switch engine's energy does; the tests check every swept
     switch with both carriers on its side of it). When the band's most swing is under the 60 mV line (switch.js
     swingLimit), no switch that works over a barrier wins: it requires another mechanism, the ways the band found
     (tunnelling, negative capacitance: switch.js MECHS).
   - Its guesses: each guess of the carry (path.js ASSUMES, src/data/fidelity.js GUESSES) whose what-if at either end of
     its range moves the band, then the poster's own (POSTER_GUESSES). A guess that moves nothing is not listed. */
import * as A from './arch.js';
import * as SW from './switch.js';
import { stackOf, carry, ASSUMES } from './path.js';
import { V_RANGE } from '../data/path.js';
import { GUESSES, POSTER_GUESSES } from '../data/fidelity.js';

/* the carrier a switch is part of, the rung whose energy the need reads, and the grid of invented materials */
export const CARRIER = 'charge', READ = 'chip';
export const OWN_GAPS = [1.12], OWN_TRAPS = 13;
/* the poster drawn on the switch lab's 60 mV front (the prototype, #732): one need */
export const DRAWN = 'hearing';
const EPS = 1e-9;

/* ---- the open needs, and where each poster starts ---- */
const RECIPES = A.allRecipes().filter(g => g.carrier === CARRIER && A.novelty(g));
const SCORES = new Map();
const nowOf = (g, need) => { const k = A.keyOf(g); if (!SCORES.has(k)) SCORES.set(k, A.scoreOf(A.start(g))); return SCORES.get(k)[need]; };
/* is a need open to the switch: no recipe it carries wins it now, and one could do it at all */
export const isOpen = need => A.NEEDS.includes(need) && !RECIPES.some(g => nowOf(g, need).wins) && RECIPES.some(g => nowOf(g, need).can);
export const openNeeds = () => A.NEEDS.filter(isOpen);
/* the recipe the switch carries that comes closest to winning the need now, and its now */
export function nearestOf(need) {
  let best = null;
  for (const g of RECIPES) { const s = nowOf(g, need); if (s.can && (!best || s.now > best.now)) best = { g, now: s.now }; }
  return best;
}

/* ---- the sweep ---- */
/* every switch the sweep tries, in order: the switch engine's tables, then the invented materials' grid */
export function specs() {
  const out = [];
  for (const mat of SW.MATERIAL_IDS) for (const shape of SW.shapesFor(SW.materialOf(mat))) for (const mech of SW.MECH_IDS) out.push({ mat, shape, mech });
  const R = SW.OWN_RANGE.dit, lo = Math.log10(R[0]), hi = Math.log10(R[1]);
  for (const eg of OWN_GAPS) {
    const B = SW.band(eg), me = +(B.me * 0.99).toPrecision(3), mh = +(B.mh * 0.99).toPrecision(3), shapes = SW.shapesFor(SW.ownOf({ eg }));
    for (let i = 0; i < OWN_TRAPS; i++) {
      const dit = +Math.pow(10, lo + (hi - lo) * i / (OWN_TRAPS - 1)).toPrecision(3);
      for (const shape of shapes) for (const mech of SW.MECH_IDS) out.push({ mat: 'own', shape, mech, own: { eg, me, mh, dit } });
    }
  }
  return out;
}
const SPECS = specs();
/* a switch carried in a stack of the recipe at its own lowest clean voltage: the switch, and the carry (null when it
   never turns off cleanly: nothing to carry) */
function carried(g, need, spec, assume) {
  const r = SW.switchOf(spec);
  if (!r.clean) return { r, R: null };
  const V = Math.min(V_RANGE[1], Math.max(V_RANGE[0], r.vmin));
  return { r, R: carry(stackOf(g, Object.assign({}, spec, { V }), need), assume ? { assume } : undefined) };
}
const energyAt = (R, rung) => (R && !R.broken && R.rungs[rung] && R.rungs[rung].hands ? R.rungs[rung].hands.energy : NaN);
/* the sweep of a need from its recipe: every point, the gain the need wants, the line and the band; assume: a what-if of
   the carry (path.js ASSUMES), to see whether a guess moves the band */
export function sweepOf(need, assume) {
  const near = nearestOf(need);
  if (!near) return null;
  const { g, now } = near, w = A.WANT[need].w.energy || 0, base = carried(g, need, SW.START, assume).R;
  const want = w > 0 ? Math.pow(1 / now, 1 / w) : Infinity, line = 1 / want;
  const points = SPECS.map(spec => {
    const { r, R } = carried(g, need, spec, assume), chip = energyAt(base, READ) / energyAt(R, READ), answer = energyAt(base, 'mind') / energyAt(R, 'mind');
    const wins = !!R && r.fair && Number.isFinite(chip) && now * Math.pow(chip, w) >= 1 - EPS;
    return { sw: SW.specKey(r.spec), mat: r.spec.mat, shape: r.spec.shape, mech: r.spec.mech, own: r.own, status: r.own ? 'guess' : r.status, fair: r.fair, clean: r.clean, pair: r.pair,
      swing: r.swing, energy: r.clean ? r.energy : NaN, chip: Number.isFinite(chip) ? chip : NaN, answer: Number.isFinite(answer) ? answer : NaN, wins };
  });
  const won = points.filter(p => p.wins), lim = SW.swingLimit();
  const band = won.length ? { lo: Math.min(...won.map(p => p.swing)), hi: Math.max(...won.map(p => p.swing)), top: line, least: Math.min(...won.map(p => p.energy)) } : null;
  return { need, recipe: g, key: A.keyOf(g), now, w, want, line, limit: lim, points, band, moving: base.rungs.machine.hands.moveShare };
}
/* two sweeps draw the same band: the same switches win and the band's edges agree */
const sameBand = (a, b) => a.points.every((p, i) => p.wins === b.points[i].wins) && JSON.stringify(a.band && [a.band.lo, a.band.hi, +a.band.top.toPrecision(9)]) === JSON.stringify(b.band && [b.band.lo, b.band.hi, +b.band.top.toPrecision(9)]);

/* ---- the poster ---- */
/* the guesses a sweep rests on: each of the carry's whose what-if at either end of its range moves the band, then the
   poster's own */
function restsOf(need, S) {
  const moved = ASSUMES.filter(id => GUESSES[id] && GUESSES[id].range.some(v => { const W = sweepOf(need, { [id]: v }); return W && !sameBand(S, W); }));
  return moved.concat(Object.keys(POSTER_GUESSES));
}
const POSTERS = new Map();
/* the poster of an open need, or null for a need that is not open (won already, or that no recipe could do):
   { need, recipe, key, now, w, want, line, limit, points, band, verdict ('none': no swept switch wins; 'beyond': every
   one that wins is steeper than the 60 mV line; 'within': some switch over a barrier wins), mechs (the ways of switching
   among the winners), requires (the other ways it requires when beyond), known (the winners of known materials, by
   their specKey), answer (the most an answer's energy moves, carried on to the mind, among the winners, or over every
   switch carried when none wins), moving (the share of an answer's energy spent moving data on that recipe), rests (the
   guesses it rests on, by id) } */
export function posterOf(need) {
  if (!isOpen(need)) return null;
  if (POSTERS.has(need)) return POSTERS.get(need);
  const S = sweepOf(need), won = S.points.filter(p => p.wins);
  const verdict = !S.band ? 'none' : S.band.hi < S.limit ? 'beyond' : 'within';
  const mechs = SW.MECH_IDS.filter(m => won.some(p => p.mech === m)), carriedAll = S.points.filter(p => Number.isFinite(p.answer));
  const P = Object.assign(S, { verdict, mechs, requires: verdict === 'beyond' ? mechs.filter(m => m !== 'therm') : [], known: won.filter(p => !p.own).map(p => p.sw),
    answer: Math.max(...(won.length ? won : carriedAll).map(p => p.answer)), rests: restsOf(need, S) });
  POSTERS.set(need, P);
  return P;
}
/* every poster the engine pins: one for each open need, in NEEDS' order */
export const postersOf = () => openNeeds().map(posterOf);
