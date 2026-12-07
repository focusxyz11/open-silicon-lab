/* Your chip's record (#505, docs/CHIP.md): one record, every machine a function, the carry reading what the line made. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/engines/chiprecord.js';
import * as S from '../src/engines/stations.js';
import * as P from '../src/engines/path.js';
import * as D from '../src/data/chiprecord.js';
import { CARE, CHOICES, EXAMPLE } from '../src/data/path.js';
import { WORLDS } from '../src/data/weave.js';
import { FIDS, ENGINES } from '../src/data/fidelity.js';
import { TWINS } from '../src/data/atlas.js';
import { euv } from '../src/engines/litho.js';
import { dieOf } from '../src/engines/chip.js';
import { solutionOf } from '../src/engines/design.js';

const close = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), msg + ': ' + a + ' against ' + b);
const ST = P.stackOf();
/* a design that does its job (the project's own solution) */
const ok = p => ({ p, code: solutionOf(p) });
const rec = (design = ok('half'), care, stack = ST) => R.recordOf(stack, design, care);
const at = (r, step) => R.madeAt(r, step).chip;

test('the record has three parts: as designed, as made station by station, as used', () => {
  const r = rec();
  assert.equal(r.kind, D.KIND); assert.equal(r.v, D.VERSION); assert.equal(r.care, EXAMPLE.care);
  assert.ok(r.designed && Array.isArray(r.made) && r.used && r.used.rungs, 'designed, made, used');
  /* one state and one report per station, in the line's order; Package is the eighth (#500) */
  const withFn = D.STEPS.filter(s => S.STATION_FNS[s]);
  assert.deepEqual(r.made.map(m => m.step), withFn);
  assert.deepEqual(R.stepsOf(r), withFn);
  assert.deepEqual(withFn, ['crystal', 'deposit', 'print', 'etch', 'implant', 'wires', 'test', 'pkg']);
  assert.deepEqual(withFn, D.STEPS, 'every station has its function');
  assert.equal(D.stationOf('pkg').by, 'tiers', 'Package runs the tiers model (#500)');
  assert.equal(D.STEPS[D.STEPS.length - 1], 'pkg', 'and is the eighth station');
  assert.equal(R.stationFns, S.STATION_FNS);
  for (const m of r.made) {
    assert.equal(m.report.step, m.step);
    assert.deepEqual(m.chip.done, withFn.slice(0, withFn.indexOf(m.step) + 1), m.step + ': the chip keeps what every step before it did');
    for (const k of m.report.adds) assert.ok(k in m.chip, m.step + ' adds ' + k);
  }
  assert.equal(R.madeAt(r, 'ship'), null, 'a step the line does not have');
});

test('the line\'s order is the atlas\'s', () => {
  const journey = WORLDS.find(w => w.id === 'journey').depths;
  const idx = D.STEPS.map(s => journey.indexOf(s));
  assert.ok(idx.every(i => i >= 0), 'every station is a step of the journey: ' + D.STEPS);
  assert.ok(idx.every((i, k) => k === 0 || i > idx[k - 1]), 'in the journey\'s order');
  /* the made steps the Turn names are stations of the record, crystal before implant */
  for (const tw of TWINS) for (const m of tw.made) assert.ok(D.STEPS.includes(m), 'the Turn\'s made step ' + m);
  for (const s of D.STATIONS) if (s.by) assert.ok(ENGINES[s.by], s.id + ': its engine ' + s.by);
});

test('every station is a pure function of the chip so far and the care', () => {
  const r = rec(ok('full'), 0);
  let chip = S.bareChip(R.madeAt(r, 'crystal').chip.plan);
  for (const id of r.made.map(m => m.step)) {
    const before = JSON.stringify(chip), a = S.STATION_FNS[id](chip, 0), b = S.STATION_FNS[id](chip, 0);
    assert.equal(JSON.stringify(chip), before, id + ' leaves the chip it was given alone');
    assert.deepEqual(a, b, id + ': the same chip and care, the same chip after and report');
    assert.deepEqual(a, { chip: R.madeAt(r, id).chip, report: R.madeAt(r, id).report }, id + ': the line is these functions in order');
    chip = a.chip;
  }
});

test('every number a station reports carries its mark', () => {
  for (const care of CHOICES.care) for (const m of rec(ok('full'), care).made) {
    for (const k of Object.keys(m.report.figures)) {
      assert.ok(Number.isFinite(m.report.figures[k]), m.step + ' ' + k + ' is a number');
      assert.ok(m.report.fid[k], m.step + ' ' + k + ': a mark');
    }
    for (const [k, f] of Object.entries(m.report.fid)) {
      assert.ok(FIDS.includes(f.f), m.step + ' ' + k + ': a mark of fidelity.js');
      if (f.by) assert.ok(ENGINES[f.by], m.step + ' ' + k + ': engine ' + f.by);
    }
    if (m.report.mark) assert.equal(m.report.mark, D.stationOf(m.step).mark);
  }
  const d = rec().designed;
  for (const [k, f] of Object.entries(d.fid)) { assert.ok(FIDS.includes(f.f), 'designed ' + k); if (f.by) assert.ok(ENGINES[f.by], 'designed ' + k + ' ' + f.by); }
});

test('changing the design changes the masks and what Print leaves', () => {
  const a = rec(ok('half')), b = rec(ok('full'));
  assert.notDeepEqual(a.designed.cells, b.designed.cells, 'another netlist');
  assert.notDeepEqual(a.designed.masks, b.designed.masks, 'other masks');
  const pa = at(a, 'print'), pb = at(b, 'print');
  assert.deepEqual(pa.cells.map(c => c.type), a.designed.cells.map(c => c.type), 'Print prints the design\'s cells');
  assert.deepEqual(pb.cells.map(c => c.type), b.designed.cells.map(c => c.type));
  assert.notDeepEqual(pa.cells, pb.cells, 'what Print leaves follows the design');
  assert.deepEqual(pa.masks, { drawn: a.designed.masks.drawn, total: a.designed.masks.total }, 'Print reads the design\'s masks');
  /* the vias the routing drew are those the Wires station lands */
  assert.equal(at(b, 'wires').wiring.vias, b.designed.vias);
  /* the line's own numbers do not depend on the design */
  assert.equal(pa.spread, pb.spread); assert.equal(at(a, 'deposit').specks, at(b, 'deposit').specks);
});

test('changing the care changes the spread, the yield and the cost, and the carry above them', () => {
  const R0 = rec(ok('full'), 0), R1 = rec(ok('full'), 1), R2 = rec(ok('full'), 2);
  const sp = r => at(r, 'print').spread, T = r => at(r, 'test').test;
  close(sp(R1), 1, 'today\'s care is today\'s spread');
  close(sp(R0), euv({ dose: CARE.dose[0] }).noisePct / euv({ dose: CARE.dose[1] }).noisePct, 'the spread is the print\'s photon noise');
  assert.ok(sp(R0) > sp(R1) && sp(R1) > sp(R2), 'a lower dose, a wider spread');
  assert.ok(T(R0).yield < T(R1).yield && T(R1).yield < T(R2).yield, 'cleaner air, more whole dies');
  assert.notEqual(T(R0).cost, T(R1).cost); assert.notEqual(T(R2).cost, T(R1).cost);
  for (const r of [R0, R1, R2]) {
    const K = r.used.rungs.chip.hands, t = T(r), d = dieOf(t.area, at(r, 'print').specks, at(r, 'print').pace);
    assert.equal(r.used.fab.spread, sp(r), 'the carry reads the made spread');
    /* the made specks are those Print leaves (#885): the air's, and the print's share at the care's dose */
    assert.equal(r.used.fab.defects, at(r, 'print').specks, 'and the made specks');
    assert.equal(K.yield, t.yield, 'and the yield Test found');
    close(K.area, r.designed.die.area, 'the die tested is the die designed');
    close(t.yield, d.yield, 'Test\'s yield is the chip engine\'s'); close(t.cost, d.cost, 'and its cost');
    assert.equal(t.good.length, D.WAFER_DIES);
  }
  assert.ok(R0.used.rungs.switch.hands.sigma > R1.used.rungs.switch.hands.sigma, 'the switch\'s copies spread wider above a hurried line');
  assert.notEqual(R0.used.rungs.chip.hands.cost, R1.used.rungs.chip.hands.cost, 'and the chip\'s good die costs otherwise');
  /* the carry with no record runs the same line: the same numbers */
  for (const care of CHOICES.care) assert.deepEqual(P.carry(R.withCare(ST, care)), rec(ok('full'), care).used, 'carry and the record agree at care ' + care);
});

test('every copy strays by its own seed, at every station and every visit', () => {
  const wid = (r, s) => Object.fromEntries(at(r, s).cells.map(c => [c.id, c.jit]));
  const a = rec(ok('full'), 0), b = rec(ok('full'), 0), c = rec(ok('full'), 2);
  assert.deepEqual(wid(a, 'print'), wid(b, 'print'), 'the same copy on every visit');
  assert.deepEqual(wid(a, 'print'), wid(a, 'test'), 'and at every station after Print');
  for (const id of Object.keys(wid(a, 'print'))) {
    close(wid(a, 'print')[id] / at(a, 'print').spread, wid(c, 'print')[id] / at(c, 'print').spread, id + ': its own hash, scaled by the spread');
    close(at(a, 'print').cells.find(x => x.id === id).width, 1 + wid(a, 'print')[id] * D.WIDTH, id + ': its width');
  }
  assert.equal(S.hashOf('c3'), S.hashOf('c3')); assert.notEqual(S.hashOf('c3'), S.hashOf('c4'));
  /* today's line strays no copy; a hurried one strays some, and Etch says how many */
  const many = rec(ok('alu'), 1), hurried = rec(ok('alu'), 0);
  assert.ok(at(many, 'etch').cells.length > 10, 'a design of many cells');
  assert.equal(at(many, 'etch').cells.filter(x => x.stray).length, 0, 'no copy strays on today\'s line');
  const n = at(hurried, 'etch').cells.filter(x => x.stray).length;
  assert.ok(n > 0, 'a hurried line strays some copies');
  assert.deepEqual(R.madeAt(hurried, 'etch').report.wrong, [{ what: 'stray', n }]);
  assert.equal(at(hurried, 'test').test.strays, n);
});

test('an empty or broken design stops the line from Print on; the line still runs', () => {
  const empty = rec(null), broken = rec({ p: 'half', code: 'nonsense =' });
  assert.equal(empty.designed.broken, 'empty'); assert.equal(broken.designed.broken, 'design');
  for (const r of [empty, broken]) {
    assert.equal(at(r, 'crystal').stopped, null, 'nothing stops before Print');
    const p = at(r, 'print');
    assert.equal(p.stopped, r.designed.broken); assert.deepEqual(p.cells, []); assert.equal(p.masks, null);
    assert.deepEqual(R.madeAt(r, 'print').report.wrong, [{ what: r.designed.broken }]);
    assert.equal(at(r, 'wires').wiring.vias, 0);
    assert.ok(at(r, 'test').test.yield > 0, 'the line still makes the die your stack holds');
    assert.ok(Number.isFinite(r.used.rungs.chip.hands.cost));
  }
  /* a switch that never turns off (graphene has no gap): the stack breaks there and the line patterns nothing */
  const off = P.stackOf(undefined, { mat: 'graphene' });
  assert.equal(P.carry(off).broken, 'switch');
  const r = R.recordOf(off, ok('half'));
  assert.equal(r.designed.broken, 'switch'); assert.equal(at(r, 'print').stopped, 'switch'); assert.deepEqual(at(r, 'print').cells, []);
  assert.equal(r.designed.die, null, 'no die to make'); assert.equal(at(r, 'test').test, null);
  assert.deepEqual(R.madeAt(r, 'test').report.wrong, [{ what: 'noDie' }]);
});

test('the record is pure data and round-trips as osl-chip', () => {
  for (const [design, care] of [[ok('full'), 1], [ok('alu'), 0], [null, 2]]) {
    const r = rec(design, care);
    assert.deepEqual(JSON.parse(JSON.stringify(r)), r, 'plain data');
    const kept = JSON.parse(JSON.stringify(R.keepOf(r)));
    assert.equal(kept.kind, 'osl-chip');
    assert.deepEqual(R.fromKept(kept), r, 'made again from what was kept');
  }
  assert.equal(R.fromKept({ kind: 'something-else' }), null);
  assert.equal(R.fromKept({ kind: D.KIND, v: D.VERSION + 1 }), null, 'a later version is not read as this one');
  /* a care on the record is the stack's care, so the line and the carry run with the same */
  const r = rec(ok('half'), 2);
  assert.equal(r.care, 2); assert.equal(r.designed.fine.care, 2); assert.equal(r.used.fab.care, 2);
});

/* ---- Package (#500): the eighth station bonds your die to the tiers your shape stacks and cools them ---- */
test('Package bonds and cools your die: its figures are the tiers model\'s, and the carry reads them from the record', async () => {
  const Z = await import('../src/engines/tiers.js'), A = await import('../src/engines/arch.js');
  const stacked = f => P.stackOf(Object.assign({}, A.TODAY, { shape: 'stack', where: 'near' }), f);
  const r = R.recordOf(stacked({}), ok('full')), m = R.madeAt(r, 'pkg'), K = m.chip.pack;
  assert.deepEqual(m.chip.done, D.STEPS, 'Package comes last and keeps what every step did');
  assert.equal(K.tiers, P.TIERS.stack, 'the tiers your shape stacks');
  assert.equal(K.pitch, EXAMPLE.pitch); assert.equal(K.sink, EXAMPLE.sink);
  assert.equal(K.links, Z.linksOf(K.tiers, K.pitch).perMm2); assert.equal(K.shed, Z.shedOf(K.tiers, K.sink));
  /* the carry reads the record's package: the same numbers as with no record */
  assert.deepEqual(r.used.rungs.machine, P.carry(stacked({})).rungs.machine);
  /* a finer pitch raises the links, coolant in the silicon the heat the package sheds; both reach the carry */
  const fine = R.madeAt(R.recordOf(stacked({ pitch: 4.5 }), ok('full')), 'pkg').chip.pack, wet = R.recordOf(stacked({ sink: 'silicon' }), ok('full'));
  assert.ok(fine.links > K.links, 'more links at 4.5 µm');
  assert.ok(R.madeAt(wet, 'pkg').chip.pack.shed > K.shed, 'more heat shed through the silicon');
  assert.ok(wet.used.rungs.machine.hands.ips > r.used.rungs.machine.hands.ips, 'and the machine runs faster');
  const bumps = R.recordOf(stacked({ pitch: 20, sink: 'silicon' }), ok('full'));
  assert.ok(R.madeAt(bumps, 'pkg').report.wrong.some(w => w.what === 'links'), 'microbumps: the report says the tiers wait on their links');
  assert.ok(bumps.used.rungs.machine.hands.ips < wet.used.rungs.machine.hands.ips && bumps.used.rungs.machine.more.pack.by === 'links');
  /* a design that stops the line leaves nothing to package */
  assert.equal(R.madeAt(R.recordOf(null, null), 'pkg').chip.pack, null);
});

/* ---- the print route, the bond and the cost of a transistor reach your chip's record (#749) ---- */
/* the plan the record gave the line before #749, to hold every record that asks nothing new equal to it */
const planBefore = r => { const D = r.designed; return { area: D.die ? D.die.area : null, cells: D.cells.map(x => ({ id: x.id, type: x.type })), masks: D.masks ? { drawn: D.masks.drawn, total: D.masks.total } : null, vias: D.vias, broken: D.broken, late: D.late, pack: { pitch: D.fine.pitch, sink: D.fine.sink, tiers: P.TIERS[D.recipe.shape] || 1 } }; };

test('a record of a chip with backside power passes through the bond, between the wires and Test, with its anneal report', () => {
  const back = P.stackOf(undefined, { power: 'back' }), r = R.recordOf(back, ok('full')), steps = r.made.map(m => m.step);
  assert.deepEqual(R.throughOf(r.designed.fine), ['bspdn'], 'backside power is the innovation whose station is the bond');
  assert.deepEqual(R.bondedOf(r), ['bspdn'], 'and the plan passes through it');
  assert.deepEqual(steps, ['crystal', 'deposit', 'print', 'etch', 'implant', 'wires', 'bond', 'test', 'pkg']);
  assert.deepEqual(R.stepsOf(r), steps, 'the record\'s steps name the bond');
  assert.deepEqual(R.stationsOf(r).map(s => s.id), steps, 'and so do its stations');
  assert.deepEqual(D.stationsFor(['bspdn']).map(s => s.id), steps);
  assert.equal(D.stationOf('bond'), D.BONDED);
  assert.ok(ENGINES[D.BONDED.by], 'the bond runs an engine of the lab');
  assert.deepEqual([D.BONDED.id, D.BONDED.after, D.BONDED.by], [S.BOND.id, S.BOND.after, S.BOND.by], 'the record\'s bond is the line\'s');
  /* its report: the anneal against the heat the wires allow, every figure marked */
  const B = R.madeAt(r, 'bond');
  assert.deepEqual(B.chip.bonded.through, ['bspdn']);
  assert.deepEqual(B.report.figures, { anneal: S.BOND.anneal[1], budget: B.chip.bonded.budget });
  assert.ok(B.report.figures.anneal < B.report.figures.budget && B.report.wrong.length === 0, 'the anneal stays under what the wires allow');
  for (const k of Object.keys(B.report.figures)) assert.ok(FIDS.includes(B.report.fid[k].f), 'bond ' + k + ': a mark');
  assert.deepEqual(B.chip.done, steps.slice(0, 7), 'the chip keeps what every step before it did');
  assert.deepEqual(R.madeAt(r, 'pkg').chip.done, steps);
  /* the bond adds no cost of its own yet: the carry reading the record is the carry of the stack */
  assert.deepEqual(r.used, P.carry(back), 'the carry and the record agree');
  /* kept and made again, it passes through the bond again */
  assert.deepEqual(R.fromKept(JSON.parse(JSON.stringify(R.keepOf(r)))), r);
});

test('a record that asks nothing new passes through no bond and equals the record of before', async () => {
  const A = await import('../src/engines/arch.js');
  const stacks = [ST, P.stackOf(undefined, { power: 'front' }), P.stackOf(Object.assign({}, A.TODAY, { shape: 'stack', where: 'near' })), P.stackOf(undefined, { metal: 'ruco', tier: 'oxide', route: 'mono' })];
  for (const st of stacks) for (const [design, care] of [[ok('full'), 1], [ok('alu'), 0], [null, 2]]) {
    const r = R.recordOf(st, design, care);
    assert.deepEqual(R.bondedOf(r), []); assert.equal(R.madeAt(r, 'bond'), null, 'no bond');
    assert.deepEqual(R.stepsOf(r), D.STEPS, 'the eight stations'); assert.equal(R.stationsOf(r), D.STATIONS);
    assert.deepEqual(r.made, S.runLine(S.bareChip(planBefore(r)), r.care), 'made exactly as before');
    assert.ok(!('through' in r.made[0].chip.plan) && !('route' in r.made[0].chip.plan) && !('resist' in r.made[0].chip.plan), 'the plan names nothing new');
  }
  /* the print route and its resist (#824): fine settings of the stack now, today's left out of the plan, so the record is
     today's to the byte */
  assert.ok(CHOICES[R.PRINT_FINE.route] && CHOICES[R.PRINT_FINE.resist], 'the print route and the resist are the stack\'s choices');
  assert.deepEqual(R.printOf(EXAMPLE), {}, 'today\'s route and resist ask nothing new'); assert.deepEqual(R.printOf({ route: 'bond' }), {}, 'the memory tier\'s route is not the print\'s');
  assert.deepEqual(R.printOf({ print: 'single', resist: 'car' }), {});
  assert.deepEqual(R.printOf({ print: 'high', resist: 'dry' }), { route: 'high', resist: 'dry' });
  assert.deepEqual(R.throughOf(EXAMPLE), [], 'today\'s chip passes through no bond');
});

test('the chip rung carries what a billion transistors cost, read from the made report', () => {
  for (const st of [ST, P.stackOf(undefined, { power: 'back' })]) for (const care of CHOICES.care) {
    const r = R.recordOf(st, ok('full'), care), T = at(r, 'test').test;
    assert.ok(Number.isFinite(T.perBillion) && T.perBillion > 0);
    assert.equal(r.used.rungs.chip.more.die.perBillion, T.perBillion, 'the carry reads Test\'s perBillion, with the die');
    assert.equal(P.carry(R.withCare(st, care)).rungs.chip.more.die.perBillion, T.perBillion, 'and with no record, the Test station gives the same');
    assert.ok(!('perBillion' in r.used.rungs.chip.hands), 'a price, not part of the contract the rungs above are made of');
  }
  const R0 = R.recordOf(ST, ok('full'), 0), R2 = R.recordOf(ST, ok('full'), 2);
  const k0 = R0.used.rungs.chip, k2 = R2.used.rungs.chip;
  assert.notEqual(k0.more.die.perBillion, k2.more.die.perBillion, 'the line\'s care moves what a transistor costs');
  close(k0.more.die.perBillion / k2.more.die.perBillion, k0.hands.cost / k2.hands.cost, 'as it moves the cost of a good die of the same area');
});

/* the print route and the resist as dials (#824): High-NA puts route 'high' in the plan, Print reports it, and the carry's
   cost of a billion transistors is the Test station's, with a record and without; dry resist moves the spread and the
   sweet spot. Today's chosen is the record of before */
test('a print route or a resist chosen goes into the plan; the carry prices it as the Test station does', () => {
  const today = R.recordOf(P.stackOf(undefined, { print: 'single', resist: 'car' }), ok('full'), 1);
  assert.deepEqual(today.made, R.recordOf(ST, ok('full'), 1).made, 'today\'s chosen: made as before');
  assert.ok(!('route' in today.made[0].chip.plan) && !('resist' in today.made[0].chip.plan));
  for (const care of CHOICES.care) {
    const st = P.stackOf(undefined, { print: 'high' }), r = R.recordOf(st, ok('full'), care), T = at(r, 'test').test, T0 = at(R.recordOf(ST, ok('full'), care), 'test').test;
    assert.equal(r.made[0].chip.plan.route, 'high', 'the plan names the route'); assert.equal(at(r, 'print').route.id, 'high', 'Print reports it');
    assert.ok(R.madeAt(r, 'print').report.adds.includes('route'));
    assert.ok(T.perBillion > T0.perBillion, 'High-NA: a dearer tool, a dearer transistor');
    assert.equal(r.used.rungs.chip.more.die.perBillion, T.perBillion, 'the record\'s carry reads Test');
    close(P.carry(R.withCare(st, care)).rungs.chip.more.die.perBillion, T.perBillion, 'with no record, the carry prices the route as Test does');
    close(P.carry(R.withCare(st, care)).rungs.chip.hands.cost, r.used.rungs.chip.hands.cost, 'and the die\'s cost');
  }
  const dry = R.recordOf(P.stackOf(undefined, { resist: 'dry' }), ok('full'), 1), base = R.recordOf(ST, ok('full'), 1);
  assert.equal(dry.made[0].chip.plan.resist, 'dry'); assert.ok(!('route' in dry.made[0].chip.plan), 'the route stays today\'s');
  assert.ok(at(dry, 'print').spread < at(base, 'print').spread, 'dry resist catches more light: the copies spread less');
  assert.ok(at(dry, 'print').route.sweet < 60 && at(dry, 'print').route.resist === 'dry', 'and its sweet spot moves lower');
  assert.ok(P.carry(P.stackOf(undefined, { resist: 'dry' })).rungs.switch.hands.sigma < P.carry(ST).rungs.switch.hands.sigma, 'the carry\'s switch spreads less too');
});

/* the dose as a dial (#885): a dose set goes into the plan and Print prints at it; none is the care's, the record of
   before and the chip of before; the carry with no record runs the same line */
test('a dose set apart from the care goes into the plan; none is the care\'s, the record and chip of before', () => {
  const none = R.recordOf(P.stackOf(undefined, { dose: null }), ok('full'), 1);
  assert.deepEqual(none.made, R.recordOf(ST, ok('full'), 1).made, 'the care\'s dose: made as before');
  assert.ok(!('dose' in none.made[0].chip.plan), 'the plan names no dose');
  assert.equal(R.partsOf(P.stackOf(undefined, { dose: null }), ok('full')).chip.id, R.partsOf(ST, ok('full')).chip.id, 'and the chip keeps its id');
  assert.deepEqual(R.printOf({ dose: 20 }), { dose: 20 }); assert.deepEqual(R.printOf({ dose: null }), {}); assert.deepEqual(R.printOf({ dose: 7 }), {}, 'a dose the lab has not got asks nothing');
  for (const care of CHOICES.care) {
    const st = P.stackOf(undefined, { resist: 'dry', dose: 20 }), r = R.recordOf(st, ok('full'), care);
    assert.equal(r.made[0].chip.plan.dose, 20, 'the plan names the dose'); assert.equal(at(r, 'print').print.dose, 20, 'Print prints at it');
    assert.equal(r.used.fab.dose, 20, 'the carry reads it');
    assert.deepEqual(P.carry(R.withCare(st, care)), r.used, 'carry and the record agree at care ' + care);
    const atCare = R.recordOf(P.stackOf(undefined, { resist: 'dry' }), ok('full'), care);
    assert.ok(at(r, 'test').test.yield > at(atCare, 'test').test.yield, care + ': a dry resist at its sweet spot yields more than at the care\'s dose');
  }
  assert.notEqual(R.partsOf(P.stackOf(undefined, { dose: 20 }), ok('full')).chip.id, R.partsOf(ST, ok('full')).chip.id, 'a dose set is the chip\'s own setting');
});

/* ---- the bond drawn (#929): the steps the line's views walk are the record's own, the bond among them only for a chip
   that passes it; a record without it keeps the eight, as before ---- */
test('the stations inside the line walk the record\'s own steps: the bond after the wires only for a chip that passes it', async () => {
  const PL = await import('../src/v2/studio/plan.js'), MD = await import('../src/v2/studio/made.js'), { readFileSync } = await import('node:fs');
  const back = R.recordOf(P.stackOf(undefined, { power: 'back' }), ok('full')), today = R.recordOf(ST, ok('full'));
  /* the drawings' one list of steps is the record's (no copy of the eight left), and a step's state is its index there */
  assert.equal(PL.MADE_STEPS, D.STEPS); assert.equal(MD.MADE_STEPS, D.STEPS);
  /* the studio's glue reads its steps along from the record, never a list of its own */
  const glue = readFileSync(new URL('../src/v2/glue/studio.js', import.meta.url), 'utf8');
  assert.match(glue, /fabStepsOf = record => stationsOf\(record\)\.map\(s => s\.id\)/, 'the steps along are the record\'s stations');
  assert.ok(!/\['crystal', 'deposit', 'print'/.test(glue + readFileSync(new URL('../src/v2/studio/plan.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/v2/studio/made.js', import.meta.url), 'utf8')), 'no copy of the eight steps is written out');
  assert.deepEqual(R.stationsOf(today).map(s => s.id), ['crystal', 'deposit', 'print', 'etch', 'implant', 'wires', 'test', 'pkg'], 'without the bond: the eight, as before');
  assert.deepEqual(R.stationsOf(back).map(s => s.id), ['crystal', 'deposit', 'print', 'etch', 'implant', 'wires', 'bond', 'test', 'pkg'], 'with it: the bond between the wires and Test');
  /* each step's drawing: the bond draws your die as after the wires; Test and Package keep their own states */
  assert.deepEqual(R.stationsOf(back).map(s => PL.madeIndex(s.id)), [0, 1, 2, 3, 4, 5, 5, 6, 7]);
  assert.deepEqual(R.stationsOf(today).map(s => PL.madeIndex(s.id)), [0, 1, 2, 3, 4, 5, 6, 7]);
  /* inside the bond: the station with its report, the figure the picture marks; a record without it has none to show */
  const B = PL.planOf(back, 'bond').station;
  assert.equal(B.step, 'bond'); assert.equal(B.f, PL.madeIndex('wires'));
  assert.deepEqual(B.report, R.madeAt(back, 'bond').report, 'the station draws the record\'s report');
  assert.ok(B.report.fid.anneal && B.report.figures.anneal === S.BOND.anneal[1], 'its figure is the report\'s, marked');
  assert.equal(PL.planOf(today, 'bond').station.report, null, 'no bond in the record: nothing made there');
  for (const s of ['test', 'pkg']) assert.deepEqual(PL.planOf(back, s).station.f, PL.planOf(today, s).station.f, s + ' is drawn in its own state with or without the bond');
});

test('your calls (#852) ride in the record as an optional field: kept, made again, never in an id, v stays 1', async () => {
  const { callOf, keptOf } = await import('../src/engines/calls.js');
  const c = keptOf(callOf({ gate: 0.5, chip: 0.5, mind: 0.9 }, P.carry(ST), P.carry(P.stackOf(undefined, { V: 0.5 }))), { V: [0.7, 0.5] }, '2026-12-07T21:00:00.000Z');
  const plain = rec(ok('half')), mine = R.recordOf(ST, ok('half'), undefined, { calls: [c] });
  assert.equal(plain.calls, undefined, 'a record without calls is the record of before');
  assert.deepEqual(mine.calls, [c]); assert.equal(mine.v, 1);
  assert.deepEqual(Object.assign({}, mine, { calls: undefined }), Object.assign({}, plain, { calls: undefined }), 'nothing else changes');
  const kept = JSON.parse(JSON.stringify(R.keepOf(mine)));
  assert.deepEqual(kept.calls, [c]); assert.equal(kept.v, D.VERSION);
  assert.deepEqual(R.fromKept(kept), mine, 'made again with its calls');
  assert.equal('calls' in R.keepOf(plain), false);
  assert.equal(R.partsOf(ST, ok('half')).chip.id, R.partsOf(ST, ok('half')).chip.id);
  assert.ok(!JSON.stringify(mine.designed).includes('"calls"'), 'never in what an id is made from');
});
