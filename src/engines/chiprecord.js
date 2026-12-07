/* Your chip's record (#505, docs/CHIP.md): one record that the studio, the line and its machines, the simulations and
   the stack's carry all read, and none keeps a copy of. Its shape and the line's order are src/data/chiprecord.js.
   Pure: every number comes from an engine, and the record is plain data, kept as its inputs (osl-chip).

   - designedOf(stack, design): as designed: the recipe, the fine settings and the aim of your stack; the studio's
     design built (design.js, build: the netlist placed and routed) and its masks (rules.js, maskSet); and the die
     your stack makes (the carry's core: its gates at the line's density, path.js areaOf). What stops the line is
     said here: no design yet (empty), a design that does not do its job (design), a switch that never turns off
     (switch).
   - recordOf(stack, design, care): the record: as designed, as made (the line's stations run in order on a chip
     that carries what the design asks, src/engines/stations.js) and as used (the carry reading the made part,
     path.js carryWith). A care, if given, is set on the stack first, so the line and the carry run with the same.
   - madeAt(record, step): your chip after a step of the line, with that step's report.
   - The plan asks the line what your stack chose beyond the design (#749): a print route, resist and dose (printOf, #824,
     #885), and through, the innovations whose station is the bond (throughOf: backside power,
     power 'back'), so its record passes through the bond between the wires and Test (stationsOf, stepsOf). A record
     that asks neither is the record of before.
   - keepOf(record) and fromKept(kept): the record kept as its inputs and made again from them.
   - Your calls (#852, src/engines/calls.js): recordOf(stack, design, care, { calls }) keeps what you said a change
     would do to energy beside what the engine found, as the optional calls (normalCalls: numbers and ids, the newest
     twenty); keepOf keeps them and fromKept gives them back. A record without them is the record of before (v stays 1);
     they are never part of an id (lineage) nor of the ledger.
   - A what-if is never kept (#572, docs/ONE-WORLD.md §4): a carry run with a guess assumed (path.js carry(stack,
     { assume }), its R.assumed set) is the engine's answer to a question, not your chip. recordOf refuses to be built on
     one (null), keepOf refuses a record that holds one (null), and fromKept refuses a kept record that names one.
   - Lineage (#665, src/engines/lineage.js, docs/CHIP.md "Lineage"): partsOf(stack, design) the parts your chip is made of
     (your switch, your design and, for a core, its slice and program, and the chip itself), each with its id; the
     record's designed names them (from: the ids it was made from, part: the chip's own id). They are derived, never
     kept: keepOf keeps the inputs, and the same inputs make the same ids. figuresOf(stack, design) every figure the
     carry hands up, with the part it was read off and every id below it. */
import { build, normalDesign } from './design.js';
import { maskSet, checkRules } from './rules.js';
import { floorplanOf, heatOf } from './floorplan.js';
import { handOf, normalPlace, timeLayout, clocksOf, wireOf, CLOCKS, CLOCK_EXAMPLE } from './placer.js';
import { stackOf, recipeOf, fineOf, aimOf, carry, carryWith, areaOf, TIERS, PRINT_FINE, printOf } from './path.js';
import { STATION_FNS, runLine, bareChip, careOf, BOND } from './stations.js';
import { ROUTE0, RESIST0 } from './litho.js';
import { KIND, VERSION, stationsFor } from '../data/chiprecord.js';
import { RUNGS, CHOICES } from '../data/path.js';
import { innovationsAt } from '../data/inventions.js';
import { partOf, designParts, lineIds } from './lineage.js';
import { normalCalls } from './calls.js';

export { STATION_FNS as stationFns };

const C = by => ({ f: 'computed', by });

/* the studio's input, as the record keeps it */
function designIn(design) {
  if (!design) return null;
  const d = normalDesign(design), out = { p: d.p, code: d.code };
  if (d.p === 'core' && typeof design.slice === 'string') out.slice = design.slice;
  if (d.p === 'core' && design.regs) out.regs = { bit: typeof design.regs.bit === 'string' ? design.regs.bit : null, select: typeof design.regs.select === 'string' ? design.regs.select : null };
  /* your placement (cell by cell: its site and row) and the clock you set (one of CLOCKS), if you changed them (#508) */
  if (design.place && typeof design.place === 'object') out.place = Object.fromEntries(Object.entries(design.place).map(([i, p]) => [i, { x: +p.x, r: +p.r }]));
  if (Number.isInteger(design.clock) && design.clock >= 0 && design.clock < CLOCKS.length) out.clock = design.clock;
  return out;
}

/* a stack with the line's care set (the care is a fine setting of the switch rung) */
export function withCare(stack, care) {
  const c = careOf(care), s = JSON.parse(JSON.stringify(stack || stackOf()));
  s.rungs.switch.fine = Object.assign({}, s.rungs.switch.fine, { care: c });
  return s;
}

/* the cell a point of the routed tile stands by (grid units: a row's pins at r x TR + 2, a cell from 2 + its site) */
function cellNear(B, p) {
  const P = B.PL, row = Math.max(0, Math.min((Array.isArray(P.rows) ? P.rows.length : P.rows) - 1, Math.round((p.y - 2) / P.TR)));
  let best = null, d = Infinity;
  Object.entries(P.pos).forEach(([i, q]) => { if (q.r !== row) return; const e = p.x < 2 + q.x ? 2 + q.x - p.x : p.x > 2 + q.x + q.w ? p.x - 2 - q.x - q.w : 0; if (e < d) { d = e; best = +i; } });
  return best;
}

/* ---- the parts your chip is made of (#665) ----
   Your switch, when the carry builds the chip of it (a charge carrier: the switch rung's spec is the switch engine's);
   a carrier that replaces the atom, the switch and the gate is made of no switch, so its chip names none. Your design
   (lineage.js designParts: the ALU's is the slice, the core's is the core made of its slice, with its program). The chip:
   its own settings (the recipe, the aim, the fine settings but the switch's, your placement and clock), made from those
   parts. R, if given, is the stack's carry already run */
const SWITCH_KEYS = ['mat', 'shape', 'mech', 'own'];
/* the print route and the resist as today's (#824), and the dose as the care's (#885), ask nothing new, so they leave
   the chip's id as it was before they were choices; chosen, they are the chip's own settings like any other */
const PRINT_TODAY = { print: ROUTE0, resist: RESIST0, dose: null };
export function partsOf(stack, design, R) {
  const st = stack || stackOf(), C = R || carry(st), F = fineOf(st), d = designIn(design);
  const spec = C.rungs.switch && C.rungs.switch.more && C.rungs.switch.more.spec;
  const sw = spec ? partOf({ kind: 'switch', of: spec }) : null, D = designParts(d);
  const own = Object.fromEntries(Object.entries(F).filter(([k, v]) => !SWITCH_KEYS.includes(k) && PRINT_TODAY[k] !== v));
  const chip = partOf({ kind: 'chip', of: { recipe: recipeOf(st), aim: aimOf(st), fine: own, place: (d && d.place) || null, clock: d && d.clock != null ? d.clock : null },
    from: [sw, D.design, D.program].filter(Boolean).map(p => p.id) });
  return { switch: sw, design: D.design, slice: D.slice, program: D.program, chip };
}
/* every figure the carry hands up (R: the stack's carry, or a record's used), rung by rung: its value, the part it was
   read off (the atom's figures are the switch's material; every rung above is the chip's) and the ids it comes from,
   that part's first */
export function figuresOf(stack, design, R) {
  const st = stack || stackOf(), C = R || carry(st), P = partsOf(st, design, C), out = [];
  for (const r of RUNGS) {
    const h = C.rungs[r] && C.rungs[r].hands; if (!h) continue;
    const part = r === 'atom' && P.switch ? P.switch : P.chip, lineage = lineIds(part.id);
    for (const [field, value] of Object.entries(h)) if (typeof value === 'number' || typeof value === 'boolean') out.push({ rung: r, field, value, part: part.id, lineage });
  }
  return out;
}

/* ---- as designed ---- */
export function designedOf(stack, design) {
  const st = stack || stackOf(), R = carry(st), d = designIn(design), B = d ? build(d) : null, P = partsOf(st, design, R);
  const K = R.rungs.chip && R.rungs.chip.hands, G = R.rungs.gate && R.rungs.gate.hands;
  const die = K && Number.isFinite(K.gates) && G && Number.isFinite(G.switches) ? { gates: K.gates, switches: G.switches, area: areaOf(K.gates, G.switches, G.area) } : null;
  const built = !!(B && B.M);
  /* the block placed (yours, or by hand: the lab's example) and timed on its layout against the clock you set (#508) */
  const place = built ? normalPlace(B, d.place) || handOf(B) : null, ck = d && d.clock != null ? d.clock : CLOCK_EXAMPLE;
  const timing = built && !B.M.regs.length ? timeLayout(B, place, clocksOf(B)[ck]) : null;
  const cells = built ? B.M.cells.map((c, i) => ({ id: 'c' + i, type: c.type, ins: c.ins.slice(), out: c.out, slot: { x: place[i].x, r: place[i].r, w: place[i].w } })) : [];
  const M = built ? maskSet(B) : null;
  /* the design rules, checked on the tile the design engine placed and routed (the same tile the masks are drawn from),
     each break with the cells it stands by, named by id so a view marks them wherever you placed them (#509) */
  const rules = built && B.PL && B.RT ? checkRules(B.PL, B.RT, B.M).map(r => ({ id: r.id, kind: r.kind, ok: r.ok, n: r.n, cells: [...new Set(r.at.map(p => cellNear(B, p)).filter(i => i != null))].map(i => 'c' + i) })) : [];
  const masks = M ? { total: M.total, drawn: M.drawn, cells: M.cells, groups: M.groups.map(g => ({ id: g.id, masks: g.masks.slice(), n: g.n, drawn: g.drawn.slice() })) } : null;
  const broken = R.broken === 'switch' ? 'switch' : !B ? 'empty' : !B.ok ? 'design' : null;
  /* the floorplan your recipe lays out, and its heat and trips (src/engines/floorplan.js, #507) */
  const fp = floorplanOf(recipeOf(st), fineOf(st)), heat = heatOf(fp);
  return {
    recipe: recipeOf(st), fine: fineOf(st), aim: aimOf(st), design: d, ok: !broken, broken, errs: B ? B.errs.slice() : [],
    /* the ids it was made from (your switch in fine, your design in design) and its own (#665): derived, never kept */
    from: { switch: P.switch ? P.switch.id : null, design: P.design ? P.design.id : null, slice: P.slice ? P.slice.id : null, program: P.program ? P.program.id : null }, part: P.chip.id,
    cells, vias: built && B.RT ? B.RT.vias : 0, coverage: built && Number.isFinite(B.coverage) ? B.coverage : null,
    transistors: built && Number.isFinite(B.transistors) ? B.transistors : null, area: built ? B.area : null, masks, die, floorplan: fp, heat,
    rules, place, wire: built ? { now: wireOf(B, place), hand: wireOf(B, handOf(B)) } : null, clock: ck,
    timing: timing ? { path: timing.path.map(i => 'c' + i), arrival: timing.arrival, period: timing.period, slack: timing.slack, meets: timing.meets, wire: timing.wire } : null, late: !!timing && !timing.meets,
    fid: { cells: C('design'), vias: C('design'), coverage: C('design'), transistors: C('design'), area: C('design'), masks: C('rules'), die: { f: 'idea', by: 'bet' }, hottest: heat.fid.hottest, trip: heat.fid.trip, timing: { f: 'idea', by: 'placer' }, wire: { f: 'computed', by: 'placer' }, rules: C('rules'), shuttle: { f: 'figures', fact: 'tt-sky26b' } }
  };
}

/* the guesses a carry, a record or a kept record assumes, or null: a what-if is never kept */
export const assumedOf = x => !x || typeof x !== 'object' ? null : x.assumed || x.assume || (x.used && x.used.assumed) || null;

/* ---- what your stack asks of the line beyond the design (#749) ----
   The print route, its resist and its dose (stations.js print: litho.js ROUTES, RESISTS), from the fine settings of
   your stack named print, resist and dose (#824, #885, src/data/path.js CHOICES; the stack's route is its memory
   tier's, not the print's; a dose of none is the care's):
   printOf in src/engines/path.js, which the carry's line reads too. Today's route and resist leave the plan as before,
   so Print is exactly today's.
   through: the innovations your stack chose whose station is the bond (src/data/inventions.js station 'bond', each taken
   by a fine setting: backside power by power 'back'); the line runs the bond after the wires for them (stations.js
   runLine), and none leaves the plan as before. Each is put in the plan only when it is there, so a record that asks
   nothing new is today's to the byte */
export { PRINT_FINE, printOf };
export const throughOf = fine => innovationsAt({ station: BOND.id }).filter(e => e.station === BOND.id && e.choice && fine && String(fine[e.choice.fine]) === String(e.choice.value)).map(e => e.id);

/* ---- the record ---- */
export function recordOf(stack, design, care, opts) {
  if ((opts && opts.assume != null) || assumedOf(stack)) return null;
  const st = care == null ? (stack || stackOf()) : withCare(stack, care), c = fineOf(st).care, D = designedOf(st, design);
  /* the package your stack sets (#500): the bonds' pitch and the cooling, for the tiers your shape stacks */
  const pack = { pitch: D.fine.pitch, sink: D.fine.sink, tiers: TIERS[D.recipe.shape] || 1 }, through = throughOf(D.fine);
  const plan = Object.assign({ area: D.die ? D.die.area : null, cells: D.cells.map(x => ({ id: x.id, type: x.type })), masks: D.masks ? { drawn: D.masks.drawn, total: D.masks.total } : null, vias: D.vias, broken: D.broken, late: D.late, pack },
    printOf(D.fine), through.length ? { through } : {});
  const made = runLine(bareChip(plan), c);
  const rec = { kind: KIND, v: VERSION, care: c, designed: D, made, used: carryWith(st, made) };
  /* your calls (#852, src/engines/calls.js): what you said a change would do to energy, beside what the engine found */
  const calls = normalCalls(opts && opts.calls); if (calls.length) rec.calls = calls;
  return rec;
}

/* your chip after a step of the line (the chip and its report), or null for a step it has not reached */
export const madeAt = (record, step) => (record && record.made.find(m => m.step === step)) || null;
/* the innovations a record's line passes through at the bond (none: an empty list) */
export const bondedOf = record => { const p = record && record.made && record.made[0] && record.made[0].chip.plan; return (p && p.through) || []; };
/* the record's stations, the bond among them when its plan passes through it (src/data/chiprecord.js stationsFor), and
   the steps of the line, in order, that this record's line has run */
export const stationsOf = record => stationsFor(bondedOf(record));
export const stepsOf = record => stationsOf(record).map(s => s.id).filter(s => !!madeAt(record, s));

/* ---- kept as data ---- */
export const keepOf = record => (assumedOf(record) ? null : Object.assign({ kind: KIND, v: VERSION, recipe: record.designed.recipe, fine: record.designed.fine, aim: record.designed.aim, design: record.designed.design, care: record.care },
  record.calls && record.calls.length ? { calls: normalCalls(record.calls) } : {}));
export function fromKept(kept) {
  if (!kept || kept.kind !== KIND || kept.v !== VERSION || assumedOf(kept)) return null;
  return recordOf(stackOf(kept.recipe, kept.fine, kept.aim), kept.design, kept.care, kept.calls ? { calls: kept.calls } : undefined);
}
