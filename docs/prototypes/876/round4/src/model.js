/* Round four of #876: five complete levels comparing two structures, memory beside the chip and memory on the logic.
   Every level has its own picture, calculation, parameters and comparison; nothing here invents a figure:
   Concept   closed forms on three sourced energies (src/data/facts.json)
   Mechanism a toy, right in kind (directions from the carry), no numbers shown
   Model     the lab's carry (src/engines/path.js) with a memory tier on the logic (#692)
   Real      measured records only, exact arithmetic on them; claims and projections kept apart
   System    the world model (src/engines/world.js, #731): can a dearer newcomer survive long enough to get good? */
import { carry, stackOf, HEAT_LIMIT } from '../../../../../src/engines/path.js';
import { TODAY } from '../../../../../src/engines/arch.js';
import { EXAMPLE } from '../../../../../src/data/path.js';
import { fan as worldFan, PERIODS, GUESSED } from '../../../../../src/engines/world.js';
import FACTS from '../../../../../src/data/facts.json';

export { HEAT_LIMIT, PERIODS, GUESSED };
export const factOf = id => FACTS.facts.find(f => f.id === id) || null;
export const LEVELS = [
  { id: 'concept', name: 'Concept', goal: 'why it must be so' },
  { id: 'mechanism', name: 'Mechanism', goal: 'how it works' },
  { id: 'model', name: 'Model', goal: 'what binds' },
  { id: 'real', name: 'Real', goal: 'will it work as a chip' },
  { id: 'system', name: 'System', goal: 'how the whole evolves' }
];

/* ---- Concept: energy of one add, its operands fetched from memory. Per 16-bit word, from the sources ---- */
export const E_ADD = 0.18;                               // pJ, a 16-bit add (energy-moving-data, 45 nm)
export const FAR = {
  dram: { pj: 640, label: 'DRAM on the board', fact: 'energy-moving-data', note: '640 pJ to read 16 bits' },
  hbm: { pj: 64, label: 'stacked memory beside it', fact: 'hbm2-energy', note: 'about 4 pJ a bit × 16' }
};
export const NEAR = { pj: 0.32, label: 'a hybrid bond up to the tier', fact: 'hybrid-bond-pjbit', note: '0.02 pJ a bit × 16' };
export function concept(words, far) {
  const f = FAR[far], b = { compute: E_ADD, moving: words * f.pj }, n = { compute: E_ADD, moving: words * NEAR.pj };
  b.total = b.compute + b.moving; n.total = n.compute + n.moving;
  return { beside: b, near: n, ratio: b.total / n.total, crossBeside: E_ADD / f.pj, crossNear: E_ADD / NEAR.pj };
}

/* ---- Model: your stack both ways (memory beside: no tier; on the logic: an oxide tier, built in place or bonded) ---- */
const runAt = (V, o) => { const R = carry(stackOf(TODAY, { ...EXAMPLE, V, ...o })), m = R.rungs, pk = m.machine.more && m.machine.more.pack;
  return { E: m.mind.hands.energy, aps: m.mind.hands.aps, heat: m.machine.hands.heat, pace: pk ? pk.pace : 1, cost: m.chip.hands.cost, yld: m.chip.hands.yield }; };
const REF = runAt(EXAMPLE.V, {});
export function model(V, route, sink) {
  const b = runAt(V, { sink }), n = runAt(V, { sink, tier: route === 'bond' ? 'si' : 'oxide', route });
  const rel = x => ({ ...x, Er: x.E / REF.E, apsr: x.aps / REF.aps });
  return { beside: rel(b), near: rel(n) };
}
export const V_GRID = Array.from({ length: 21 }, (_, i) => +(0.45 + i * 0.025).toFixed(3));
export const modelCurve = (route, sink) => V_GRID.map(V => ({ V, ...model(V, route, sink) }));

/* ---- Real: measured records only (a model's figure or a maker's claim never counts here) ---- */
export const REAL = {
  beside: [
    { fact: 'mem-hbm4-eth', lo: 6.24, hi: 6.73, what: 'HBM4, measured independently' },
    { fact: 'hbm2-energy', lo: 4, hi: 4, approx: true, what: 'HBM2, a bit read' },
    { fact: 'energy-moving-data', lo: 40, hi: 40, what: 'DRAM: 640 pJ for 16 bits' }
  ],
  near: [
    { fact: 'hybrid-bond-pjbit', lo: 0.02, hi: 0.02, what: 'crossing one hybrid bond (the memory’s own read not included)' },
    { fact: 'memory-on-logic', lo: null, hi: null, what: 'a chip with memory above the logic exists; no energy figure published' }
  ],
  apart: ['mem-zhbm', 'heat-hbm-on-gpu', 'mem-hbm-pim']
};

/* ---- System: the newcomer (memory on the logic) against the incumbent (beside), a fan of 100 histories ---- */
export function system(niche, follow) {
  const f = worldFan({ niche, follow });
  return { curves: f.curves.map(c => Array.from(c)), median: Array.from(f.median), survived: f.survived, won: f.won };
}
