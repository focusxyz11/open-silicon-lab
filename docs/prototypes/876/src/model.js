/* The prototype's model (#876, #852). Nothing here computes a figure of its own: every number comes from the lab's
   engines, run on your stack (src/engines/path.js carry, with the switch engine under it), and every pinned figure is a
   record of src/data/facts.json. What this file adds is only how a register is allowed to show them (docs/ONE-WORLD.md
   §4, Registers): Explain shows none, Structure names only, Trade-off ratios against the lab's example, Build exact
   sourced figures, System how often. */
import { carry, stackOf, HEAT_LIMIT } from '../../../../src/engines/path.js';
import { TODAY } from '../../../../src/engines/arch.js';
import { EXAMPLE, V_RANGE } from '../../../../src/data/path.js';
import FACTS from '../../../../src/data/facts.json';
import { fan } from '../../../../src/engines/vote.js';

export { V_RANGE, HEAT_LIMIT };
export const V0 = EXAMPLE.V;                       // the lab's example, 0.70 V: the ratios are against it
export const carryAt = V => carry(stackOf(TODAY, { ...EXAMPLE, V }));
export const BASE = carryAt(V0);
export const factOf = id => FACTS.facts.find(f => f.id === id) || null;

/* ---- the five registers, and the seven turns (docs/ONE-WORLD.md §4 and §5) ---- */
export const REGS = [
  { id: 'explain', name: 'Explain', asks: 'How does it work?', shows: 'no numbers' },
  { id: 'structure', name: 'Structure', asks: 'What is it made of, what does it hand up?', shows: 'names only' },
  { id: 'tradeoff', name: 'Trade-off', asks: 'What if I change it, and what binds?', shows: 'ratios against today' },
  { id: 'build', name: 'Build', asks: 'What does a real tool say?', shows: 'exact, from the tool' },
  { id: 'system', name: 'System', asks: 'What happens when many copies work together?', shows: 'how often' }
];
export const TURNS = [
  { id: 'shrink', name: 'Shrink', kind: 'story', judge: 'Watch what keeps getting cheaper.' },
  { id: 'walls', name: 'Walls', kind: 'story', judge: 'Which wall binds for what you care about?' },
  { id: 'moving', name: 'Moving bits', kind: 'play', judge: 'Predict what a change moves, then check.' },
  { id: 'fork', name: 'Fork', kind: 'play', judge: 'Which first principle do you change, and why?' },
  { id: 'worse', name: 'Worse first', kind: 'play', judge: 'Worse in principle, or only unpolished?' },
  { id: 'niche', name: 'Niche', kind: 'play', judge: 'Which need, and is the evidence good enough?' },
  { id: 'front', name: 'Open front', kind: 'play', judge: 'What to try next, and what to believe.' }
];
/* the lab's ghost run reaches these (src/data/thread.js: lower, edge, then a fork of the carrier) */
export const GHOST_REACH = 3;

/* ---- Structure: what each rung hands up, by name (docs/PATH.md, The carry) ---- */
export const RUNG_IDS = ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'];
export const RUNG_NAME = { atom: 'Atom', switch: 'Switch', gate: 'Gate', block: 'Block', chip: 'Chip', machine: 'Machine', mind: 'Mind' };
export const HANDS = {
  atom: 'gap · electrons and holes · traps',
  switch: 'lowest clean voltage · threshold · swing · spread',
  gate: 'delay · energy · chance a copy fails',
  block: 'the sums’ delay and energy · wrong sums',
  chip: 'clock · energy an instruction · wrong instructions',
  machine: 'instructions a second · share spent moving data',
  mind: 'answers a second · energy an answer · how often right'
};

/* ---- Trade-off: a ratio against the lab's example, in words a person reads at a glance ---- */
const sig1 = x => { const p = Math.pow(10, Math.floor(Math.log10(x))); return Math.round(x / p) * p; };
export function ratio(now, base, { lowerIsBetter = true } = {}) {
  const r = now / base, better = lowerIsBetter ? r < 1 : r > 1;
  let txt;
  if (r > 0.95 && r < 1.05) txt = r === 1 ? 'same' : (r < 1 ? '−' : '+') + Math.abs(Math.round((r - 1) * 100)) + '%';
  else if (r < 1) txt = r > 0.6 ? '−' + Math.round((1 - r) * 100) + '%' : '×1/' + fmtSig(sig1(1 / r));
  else txt = r < 1.6 ? '+' + Math.round((r - 1) * 100) + '%' : '×' + fmtSig(sig1(r));
  return { r, txt, tone: Math.abs(r - 1) < 0.05 ? 'same' : better ? 'good' : 'bad' };
}
const fmtSig = x => (x >= 1000 ? Math.round(x).toLocaleString('en') : String(+x.toPrecision(1)));
/* how often, as a person says it */
export function oneIn(p) {
  if (!(p > 0) || p < 1e-15) return 'never';
  if (p >= 0.4) return 'about half';
  if (p > 0.01) return 'one in ' + Math.round(1 / p);
  const e = Math.round(-Math.log10(p));
  return e <= 6 ? 'one in ' + sig1(1 / p).toLocaleString('en') : 'one in 10' + sup(e);
}
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c] || c).join('');

const H = (R, k) => R.rungs[k].hands;
/* the gate, in Trade-off: its energy and speed, and copies that fail */
export function gateTrade(V) {
  const R = carryAt(V), g = H(R, 'gate'), g0 = H(BASE, 'gate'), s = H(R, 'switch');
  return {
    V, vmin: s.vmin,
    energy: ratio(g.energy, g0.energy),
    speed: ratio(1 / g.delay, 1 / g0.delay, { lowerIsBetter: false }),
    fail: g.fail, failTxt: oneIn(g.fail), failBad: g.fail > 1e-12,
    binds: V < s.vmin + 0.005 ? 'copies of the gate fail' : V > 0.84 ? 'heat, higher up' : 'speed'
  };
}
/* every rung, in Trade-off: one or two figures as ratios, the binding limit as a wall on its rung */
export function stackTrade(V) {
  const R = carryAt(V), b = BASE, r = {};
  const s = H(R, 'switch');
  r.atom = [['gap', 'same', 'same']];
  r.switch = [['your voltage', V.toFixed(2) + ' V', V < s.vmin ? 'bad' : 'same']];
  const e = (k, f) => ratio(H(R, k)[f], H(b, k)[f]);
  const sp = (k, f) => ratio(H(R, k)[f], H(b, k)[f], { lowerIsBetter: false });
  const pick = (lab, x) => [lab, x.txt, x.tone];
  r.gate = [pick('energy', e('gate', 'energy')), pick('speed', ratio(1 / H(R, 'gate').delay, 1 / H(b, 'gate').delay, { lowerIsBetter: false })), ['copies failing', oneIn(H(R, 'gate').fail), H(R, 'gate').fail > 1e-12 ? 'bad' : 'same']];
  r.block = [pick('energy a sum', e('block', 'aluEnergy'))];
  r.chip = [pick('energy an instruction', e('chip', 'energy')), pick('clock', sp('chip', 'clock'))];
  r.machine = [pick('energy an instruction', e('machine', 'energy')), ['moving data', Math.round(100 * H(R, 'machine').moveShare) + '%', 'same']];
  const pk = R.rungs.machine.more && R.rungs.machine.more.pack;
  if (pk && pk.pace < 0.999) r.machine.push(['pace (too hot)', Math.round(100 * pk.pace) + '%', 'bad']);
  r.mind = [pick('energy an answer', e('mind', 'energy')), pick('answers a second', sp('mind', 'aps')), ['right', Math.round(100 * H(R, 'mind').right) + '%', H(R, 'mind').right < 0.9 ? 'bad' : 'same']];
  let wall = null;
  if (H(R, 'gate').fail > 1e-12) wall = { rung: 'gate', why: 'below the lowest clean voltage, copies of the gate fail' };
  else if (pk && pk.pace < 0.999) wall = { rung: 'machine', why: 'too hot: more heat than a cold plate takes off' };
  return { V, figs: r, wall };
}
/* the energy each rung spends for its unit of work, against the example: what the prediction is checked against */
export const ENERGY_RUNGS = [['gate', 'energy', 'a switch of a gate'], ['block', 'aluEnergy', 'a sum'], ['chip', 'energy', 'an instruction, on the chip'], ['machine', 'energy', 'an instruction, with memory'], ['mind', 'energy', 'an answer']];
export function energyKept(V) {
  const R = carryAt(V);
  return ENERGY_RUNGS.map(([k, f, what]) => ({ rung: k, what, kept: H(R, k)[f] / H(BASE, k)[f] }));
}
export const moveShareAt = V => H(carryAt(V), 'machine').moveShare;

/* ---- System: the copies' spread, from the switch engine; how often, from the carry ---- */
export function systemAt(V) {
  const R = carryAt(V), s = H(R, 'switch');
  return { vt: s.vt, sigma: s.sigma, gateFail: oneIn(H(R, 'gate').fail), chipWrong: oneIn(H(R, 'chip').wrong), right: H(R, 'mind').right, gates: H(R, 'chip').gates };
}

/* ---- Build: exact figures, each a record with its source; a model's number is refused here ---- */
export const PINS = [
  { id: 'switch-60mv', mv: 60, kind: 'line', short: '60 mV: the limit for carriers over a barrier' },
  { id: 'tfet-2d', mv: 31.1, kind: 'pin', short: '31.1 mV: a tunnelling switch, in a lab (2015)' },
  { id: 'ncfet', mv: null, kind: 'band', short: 'steeper than 60 mV, in a lab (2018): no single figure, so no pin' }
];
export const MODEL_SWING = () => H(BASE, 'switch').swing;   // shown only as what Build refuses: a model's figure

/* ---- Build, for the gate: a real Yosys run (docs/prototypes/876/reality-nand.mjs, with the Reality Port's own helpers
   in src/engines/reality.js): its synthesis, its count of cells, and a SAT proof against the truth table alone ---- */
export const REALITY = { tool: 'Yosys', version: '0.70+188', cells: 1, type: '$_NAND_', proved: true, ran: '3 December 2026' };
export const TRUTH = [[0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]];

/* ---- System, for the gate: copies that vote (src/engines/vote.js, #802, von Neumann 1956). The part error is the
   gate's chance to fail at your voltage, from the carry; a chain of fifty gates, a fan of a hundred seeded histories ---- */
export function gateSystem(V, copies) {
  const p = H(carryAt(V), 'gate').fail, error = Math.min(0.2, p);
  if (!(p > 1e-6)) return { p, quiet: true };
  const f = fan({ error, copies });
  return { p, quiet: false, right: f.right, bareRight: f.bareRight, k: f.k, uses: f.cost / f.bareCost };
}
