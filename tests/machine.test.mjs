// Machines from shared blocks (src/data/blocks.js, src/engines/machine.js) and the kinds of new matter beyond today's
// chip (src/data/inventions.js): the grammar holds, the forms cost what their sources say, every claim says how sure it
// is, physics sets the floor, and the agent offers only machines that pass and that nothing beats.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { BLOCKS, NEEDS, PORTS, FORMS, GOALS, blockOf, needOf } from '../src/data/blocks.js';
import { MATTERS, STATUS, KINDS, ACTIVITY } from '../src/data/inventions.js';
import { FABS, TRY_DAYS, YEAR, fabOf } from '../src/data/fabs.js';
import { LIQUIDS, ON as LIQUID_ON, RESHAPE, FALLBACK } from '../src/data/liquid.js';
import * as M from '../src/engines/machine.js';
import { E16 } from '../src/engines/paradigms.js';
import { landauer, bitsErased, T_ROOM } from '../src/engines/floor.js';
import { ENVIRONMENT_IDS } from '../src/engines/errors.js';
import { NEEDS as PLAN_NEEDS } from '../src/data/build.js';
import { plan as buildPlan } from '../src/engines/build.js';

const root = new URL('..', import.meta.url);
const facts = JSON.parse(readFileSync(new URL('src/data/facts.json', root), 'utf8')).facts;
const factOf = id => facts.find(f => f.id === id);
const clone = o => JSON.parse(JSON.stringify(o));

test('blocks: known ports and forms, each checked by a piece of the plan or a lab', () => {
  for (const b of BLOCKS) {
    [...b.in, ...b.out].forEach(k => assert.ok(PORTS.includes(k), b.id + ' port ' + k));
    assert.ok(b.forms.length && b.forms.every(f => FORMS.includes(f) && f !== 'matter'), b.id + ' forms (new matter comes from src/data/inventions.js)');
    assert.ok(b.need || b.lab, b.id + ' needs a check');
    if (b.need) assert.ok(PLAN_NEEDS.some(n => n.id === b.need), b.id + ' names a need the plan does not have: ' + b.need);
  }
  assert.ok(BLOCKS.some(b => b.runs && b.forms.includes('circuit')), 'something can run software');
});

test('needs: real blocks, unique parts, a place from the errors engine, an activity, rules on their own parts', () => {
  for (const n of NEEDS) {
    const ids = n.parts.map(p => p.id);
    assert.equal(new Set(ids).size, ids.length, n.id + ' parts are unique');
    n.parts.forEach(p => { assert.ok(blockOf(p.block), n.id + '.' + p.id); assert.ok(p.work > 0); });
    assert.ok(ENVIRONMENT_IDS.includes(n.env), n.id + ' env');
    assert.ok(n.activity in ACTIVITY, n.id + ' activity');
    [...n.change, ...n.exact].forEach(id => assert.ok(ids.includes(id), n.id + ' rule on ' + id));
  }
});

test('kinds of new matter: real blocks, and every claim says how sure it is and what it rests on', () => {
  for (const m of MATTERS) {
    assert.ok(m.on.length && m.on.every(id => blockOf(id)), m.id + ' is made into real blocks');
    assert.ok(m.floor === 'op' || (Number.isInteger(m.floor) && m.floor > 0), m.id + ' floor');
    assert.ok(m.claims.some(c => c.kind === 'gain'), m.id + ' claims a gain');
    for (const c of m.claims) {
      assert.ok(STATUS.includes(c.status) && KINDS.includes(c.kind), c.id);
      if (c.kind === 'note') assert.equal(c.energy, undefined, c.id + ': a note changes no number');
      else assert.ok(typeof c.energy === 'number' ? c.energy >= 0 : ['cim', 'activity', 'switch'].includes(c.energy), c.id + ' energy');
      if (c.status !== 'guess') assert.ok(c.fact || c.engine, c.id + ': what is not a guess rests on a source or an engine');
      if (c.fact) assert.ok(factOf(c.fact), c.id + ' names a fact facts.json does not have: ' + c.fact);
      if (c.engine) assert.ok(existsSync(new URL(c.engine, root)), c.id + ' names a file that does not exist: ' + c.engine);
    }
  }
  assert.ok(MATTERS.some(m => m.exact) && MATTERS.some(m => !m.exact), 'some matter is exact, some is not');
});

test('every machine starts out following the grammar', () => {
  for (const n of NEEDS) assert.deepEqual(M.machine(n.id).check.breaks, [], n.id);
});

test('the cost of the forms comes from their sources and points the right way', () => {
  const f = factOf('asic-vs-cpu');
  assert.ok(f && /500/.test(f.value), 'facts.json asic-vs-cpu holds the 500×');
  const c = k => M.costOf(k, needOf('hearing'));
  assert.equal(c('software').high, 500);
  assert.equal(c('circuit').high, 1);
  assert.ok(c('matter:cim').high < 1 && c('matter:cim').low === c('matter:cim').high, 'in memory rests on no guess');
  assert.ok(factOf('vaire-ice-river') && /1\.41/.test(factOf('vaire-ice-river').value));
  assert.ok(Math.abs(c('matter:reversible').high - 1 / 1.41) < 1e-9, 'reversible, guesses failing: the test chip\'s recovery');
  for (const m of MATTERS) for (const n of NEEDS) { const r = M.costOf('matter:' + m.id, n); assert.ok(r.low <= r.high, m.id + ' ' + n.id + ' range'); }
  assert.ok(M.changes('software') && !M.changes('circuit') && M.exact('circuit'));
});

test('the floor: no claim goes below erasing its bits, and a guess of nothing stops there', () => {
  const op = bitsErased(16) * landauer(T_ROOM) * 1e12 / (E16.add + E16.mul);
  assert.ok(Math.abs(M.floorOf({ floor: 'op' }) - op) / op < 1e-12);
  const r = M.costOf('matter:reversible', needOf('wildfire'));
  assert.equal(r.wall, true, 'the guess of nothing hits the floor');
  assert.equal(r.low, M.floorOf(MATTERS.find(m => m.id === 'reversible')));
  for (const m of MATTERS) assert.ok(M.costOf('matter:' + m.id, needOf('rover')).low >= M.floorOf(m));
  assert.ok(M.machine('wildfire', { check: 'matter:reversible' }).score.walls.includes('check'));
});

test('spikes cost little when the need is quiet', () => {
  assert.ok(M.costOf('matter:spikes', needOf('wildfire')).high < M.costOf('matter:spikes', needOf('hearing')).high);
});

test('the grammar catches a missing form, a wrong kind, an unfed input and software with nothing to run on', () => {
  const need = needOf('wildfire'), plan = M.startPlan('wildfire');
  assert.ok(M.check(need, Object.assign({}, plan, { smoke: 'software' })).breaks.some(b => b.rule === 'form' && b.part === 'smoke'));
  assert.ok(M.check(need, Object.assign({}, plan, { smoke: 'matter:light' })).breaks.some(b => b.rule === 'form' && b.part === 'smoke'), 'a sensor cannot be made of light here');
  const kind = clone(need); kind.wires.push(['check.out0', 'detect.in0']);
  assert.ok(M.check(kind, plan).breaks.some(b => b.rule === 'kind'));
  const unfed = clone(need); unfed.wires = unfed.wires.filter(([, to]) => to !== 'check.in0');
  assert.ok(M.check(unfed, plan).breaks.some(b => b.rule === 'fed' && b.port === 'check.in0'));
  const nocore = clone(need); nocore.parts = nocore.parts.filter(p => p.id !== 'ctl'); nocore.wires = nocore.wires.filter(([f, t]) => !/^ctl\./.test(f) && !/^ctl\./.test(t));
  assert.ok(M.check(nocore, Object.assign({}, plan, { clock: 'software' })).breaks.some(b => b.rule === 'core' && b.part === 'clock'));
  assert.equal(M.check(nocore, plan).ok, true, 'without software, no core is needed');
});

test('a need\'s rules: what must change cannot be fixed, what must be exact cannot be approximate', () => {
  assert.ok(M.machine('hearing').meets.misses.some(m => m.rule === 'change' && m.part === 'filter'));
  assert.equal(M.machine('hearing', { filter: 'software' }).ok, true);
  assert.equal(M.machine('rover', { nav: 'matter' }).ok, true, '"matter" alone is in memory');
  assert.equal(M.machine('rover', { nav: 'matter:light' }).ok, true);
  assert.equal(M.machine('rover', { vote: 'matter:reversible' }).meets.ok, false, 'the rover\'s guide must still change');
  assert.equal(M.machine('rover', { nav: 'matter:cim', vote: 'matter:reversible' }).ok, true, 'reversible logic is exact');
  const r = needOf('rover');
  assert.ok(M.meets(r, Object.assign(M.startPlan('rover'), { nav: 'matter:cim', ctl: 'matter:cim' })).misses.some(m => m.rule === 'exact' && m.part === 'ctl'));
});

test('score: all circuits is the yardstick; software costs more, new matter can cost less', () => {
  for (const n of NEEDS) {
    const s = M.machine(n.id).score;
    assert.equal(s.energy, 1, n.id); assert.equal(s.low, 1); assert.equal(s.high, 1);
    assert.equal(s.changes, 0); assert.equal(s.exact, n.parts.length);
  }
  assert.ok(M.machine('wildfire', { clock: 'software' }).score.energy > 1);
  assert.ok(M.machine('wildfire', { detect: 'matter:cim' }).score.energy < 1);
  const living = M.machine('wildfire', { detect: 'matter:living' }).score;
  assert.ok(living.low < 1 && living.high > 1, 'living neurons: cheaper if the guesses hold, far dearer if they fail');
  assert.equal(M.machine('wildfire', { detect: 'matter:living' }, true).score.energy, living.low);
});

test('the agent tries every plan and offers only machines that pass and that nothing beats, cheapest first', () => {
  for (const guesses of [false, true]) for (const n of NEEDS) {
    const A = M.assemble(n.id, 99, guesses), every = n.parts.reduce((k, p) => k * M.formsOf(p.block).length, FABS.length);
    assert.equal(A.tried, every, n.id + ' tried every plan in every fab');
    assert.ok(A.picks.length >= 2, n.id + ' offers a real choice');
    assert.equal(A.picks.length, A.front);
    A.picks.forEach(p => assert.ok(M.machine(n.id, p.plan, guesses).ok, n.id + ' pick passes'));
    A.picks.forEach(a => A.picks.forEach(b => assert.ok(a === b || !M.beats(a.score, b.score), n.id + ' no pick beats another')));
    for (let i = 1; i < A.picks.length; i++) assert.ok(A.picks[i - 1].score.energy <= A.picks[i].score.energy);
  }
  /* the hearing aid's filter must change: counting only what is shown, a fabric rewired after it is made (exact, about
     14 times a circuit, a try a day) or in memory and approximate (cheap, but months a try);
     counting guesses, living neurons come first, with a range that shows the gamble */
  assert.deepEqual(M.assemble('hearing').picks.map(p => p.plan.filter).sort(), ['liquid:fpga', 'matter:cim']);
  const g = M.assemble('hearing', 4, true).picks[0];
  assert.equal(g.plan.filter, 'matter:living');
  assert.ok(g.score.high > 1);
  assert.ok(M.assemble('wildfire', 2).picks.length <= 2);
});

test('fabs: every place makes circuits, says how sure its days are, and rests on a source', () => {
  const kinds = ['days', 'cost', 'line', 'note'];
  for (const F of FABS) {
    assert.ok(F.makes.includes('circuit'), F.id + ' makes circuits');
    F.makes.forEach(f => assert.ok(f === 'circuit' || MATTERS.some(m => 'matter:' + m.id === f && !m.grown), F.id + ' makes ' + f));
    assert.equal(F.claims.filter(c => c.kind === 'days').length, 1, F.id + ' has one claim about days');
    assert.equal(F.claims.filter(c => c.kind === 'line').length, 1, F.id + ' has one claim about its line (#928)');
    F.claims.forEach(c => {
      assert.ok(STATUS.includes(c.status) && kinds.includes(c.kind), F.id + '.' + c.id);
      if (c.fact) assert.ok(factOf(c.fact) && factOf(c.fact).url, F.id + '.' + c.id + ' rests on ' + c.fact);
      if (c.status !== 'guess' && c.kind !== 'note' && c.id !== 'giantCost') assert.ok(c.fact, F.id + '.' + c.id + ': a number shown in a product or a lab needs its source');
      if (c.kind === 'days') assert.ok(c.value[0] >= 1 && c.value[0] <= c.value[1], F.id + ' days');
    });
  }
  assert.ok(MATTERS.filter(m => m.grown).every(m => !FABS.some(F => F.makes.includes('matter:' + m.id))), 'grown matter is made in no fab');
  /* the giant fab takes months; a flexible line, shown in products, days */
  assert.ok(M.daysOf('flexible').high < M.daysOf('giant').low / 10);
  /* a guess about days, if it fails, leaves them unknown */
  assert.equal(M.daysOf('desk').high, Infinity);
  assert.ok(M.daysOf('desk').low <= M.daysOf('flexible').low);
});

test('a try: software and bought parts take a day; made parts wait on their fab; grown parts on nobody knows', () => {
  const H = needOf('hearing');
  assert.deepEqual(M.made(H, M.startPlan('hearing')), ['filter'], 'the mic, the memory and the core are bought');
  assert.deepEqual(M.tryDays(H, Object.assign(M.startPlan('hearing'), { filter: 'software' })), { low: TRY_DAYS, high: TRY_DAYS });
  const giant = M.machine('hearing', { filter: 'matter:cim' }).score;
  assert.equal(giant.fab, 'giant');
  assert.ok(giant.days > 100 && giant.tries < 3);
  const flex = M.machine('rover', { nav: 'software', fab: 'flexible' });
  assert.equal(flex.ok, true);
  assert.equal(flex.score.tries, YEAR / M.daysOf('flexible').high);
  assert.equal(M.machine('hearing', { filter: 'matter:living' }).score.days, Infinity);
  assert.equal(M.machine('hearing', { filter: 'software' }).score.fab, null, 'nothing to make: no fab');
});

test('the rule fab: a place makes only what it makes; software, bought and grown parts are never stopped by it', () => {
  const W = M.machine('wildfire', { detect: 'matter:cim', fab: 'desk' });
  assert.ok(W.check.breaks.some(b => b.rule === 'fab' && b.part === 'detect'));
  assert.ok(!W.check.breaks.some(b => b.rule === 'fab' && b.part === 'smoke'), 'the smoke sensor is bought');
  assert.equal(M.machine('wildfire', { detect: 'matter:living', fab: 'desk' }).check.ok, true, 'living matter is grown');
  assert.equal(M.machine('wildfire', { fab: 'desk' }).check.ok, true);
  assert.equal(M.machine('wildfire', { fab: 'nowhere' }).check.ok, false);
  assert.ok(M.RULES.includes('fab'));
});

test('the agent weighs days and the line\'s energy: a fast line buys tries with energy, and a fabric bought beats it', () => {
  /* the same machine, all circuits, in each place: a faster line costs more energy (#928) */
  const at = fab => M.machine('wildfire', { fab }).score, G = at('giant'), F = at('flexible');
  assert.equal(G.energy, 1);
  assert.ok(F.days < G.days / 10 && F.energy > 50 * G.energy, 'days for energy: a flexible line is weeks faster and far dearer a step');
  /* on today's lines, a fabric configured in a day (an FPGA, about 14 times a circuit) beats every part made on a fast
     line (about 150 times a step and more): no fast line stays on the front, guesses or not. A finding of the sourced
     figures, not a rule of the engine. Except where a part can only be made (the outbreak test's probe, #983, below):
     there no fabric can stand in, and every plan waits on a fab */
  const madeOnly = n => n.parts.some(p => !blockOf(p.block).stock && M.formsOf(p.block).every(f => f === 'circuit'));
  assert.deepEqual(NEEDS.filter(madeOnly).map(n => n.id), ['outbreak'], 'one need has a part only a fab can make');
  for (const guesses of [false, true]) for (const n of NEEDS.filter(x => !madeOnly(x))) {
    const picks = M.assemble(n.id, 99, guesses).picks;
    assert.ok(!picks.some(p => p.score.fab && p.score.fab !== 'giant'), n.id + (guesses ? ' (guesses)' : '') + ': a fast line on the front');
    assert.ok(picks.some(p => p.score.fab === 'giant') && picks.some(p => p.score.days <= TRY_DAYS), n.id + ': the giant fab\'s cheapest beside a try a day');
  }
  /* and a plan that waits on a fast line is beaten by one with a fabric in its place */
  const flex = M.machine('wildfire', { fab: 'flexible' }).score, fpga = M.machine('wildfire', { detect: 'liquid:fpga', check: 'liquid:fpga', clock: 'liquid:fpga' }).score;
  assert.ok(M.beats(fpga, flex), 'a fabric bought and configured beats circuits made on a flexible line');
});

/* a need where a fast line's tries matter more than its energy (#983): the outbreak test's probe is made for a marker
   nobody sells a probe for, and no fabric or new matter can sense, so every plan waits on a fab; within a week, only a
   flexible line makes it (2 to 7 days, in products), at about 150 times a giant fab's energy a step */
test('the outbreak test: a probe only a fab can make, so a fast line is the way to a try within a week, at an energy the front shows', () => {
  const N = needOf('outbreak'), P = blockOf('probe');
  assert.deepEqual(M.formsOf('probe'), ['circuit'], 'a circuit is the probe\'s only form: no fabric or new matter senses');
  assert.ok(!P.stock && !LIQUID_ON.includes('probe') && !MATTERS.some(m => m.on.includes('probe')), 'nobody sells it: it is made');
  assert.ok(N.parts.some(p => p.block === 'probe') && (N.change || []).includes('read'), 'its reader must learn again');
  /* the default front (what is in products or shown in a lab): the giant fab's cheapest beside the flexible line's
     week; every plan makes the probe, so no try takes a day; a small fab's or a desk's days are guesses, so never */
  const A = M.assemble('outbreak', 99), fab = f => A.picks.filter(p => p.score.fab === f);
  assert.ok(A.picks.every(p => p.score.fab), 'every plan on the front makes the probe');
  assert.ok(fab('giant').length && fab('flexible').length, 'a giant-fab plan and a flexible-line plan on the front');
  assert.ok(!fab('small').length && !fab('desk').length, 'no plan resting on guessed days');
  const G = fab('giant')[0].score, F = fab('flexible')[0].score;
  assert.ok(F.days <= 7 && G.days > 70, 'the flexible line within a week, the giant fab months');
  assert.ok(F.energy > 50 * G.energy, 'the week paid for in energy: ' + F.energy.toFixed(1) + ' against ' + G.energy.toFixed(2));
  /* by hand: the probe made on the line (its factor, C V²), the reader a fabric bought and configured (an FPGA, 14), the
     memory and the core bought */
  const w = id => N.parts.find(p => p.id === id).work, base = N.parts.reduce((a, p) => a + p.work, 0);
  const flex = M.machine('outbreak', { read: 'liquid:fpga', fab: 'flexible' }).score;
  const want = (w('probe') * M.lineFactor('flexible').value + w('read') * M.costOf('liquid:fpga').high + w('mem') + w('ctl')) / base;
  assert.ok(Math.abs(flex.energy - want) < 1e-9, 'the flexible-line plan\'s energy by hand');
  assert.ok(fab('flexible').some(p => Math.abs(p.score.energy - flex.energy) < 1e-9), 'it is the front\'s week');
  /* counting guesses, a fab on a desk stands too (a day a try, if its guess holds), the small fab never: the flexible
     line beats it on days (2 against 3) and on energy (about 150 against 250 a step) */
  const Q = M.assemble('outbreak', 99, true), qf = f => Q.picks.filter(p => p.score.fab === f);
  assert.ok(qf('giant').length && qf('flexible').length && qf('desk').length, 'guesses: the giant fab, the flexible line and the desk');
  assert.ok(qf('desk').every(p => p.score.days === 1) && !qf('small').length);
  const sm = M.machine('outbreak', { read: 'liquid:fpga', fab: 'small' }, true).score, fx = M.machine('outbreak', { read: 'liquid:fpga', fab: 'flexible' }, true).score;
  assert.ok(M.beats(fx, sm), 'the flexible line beats the small fab for the same plan');
  /* its goals: the least energy in a giant fab, a try within a week only on the flexible line; won, the week paid in
     energy (red) and gained in days (green) against today's machine */
  const [least, week] = GOALS.outbreak, bl = M.bestFor('outbreak', least), bw = M.bestFor('outbreak', week);
  assert.equal(bl.plan.fab, 'giant'); assert.equal(bw.plan.fab, 'flexible'); assert.ok(bw.energy > 50 * bl.energy);
  const v = M.goalVerdict('outbreak', bw.plan, week), fig = id => v.figures.find(f => f.id === id).change;
  assert.equal(v.won, true); assert.equal(fig('energy'), 'worse'); assert.equal(fig('days'), 'better');
  for (const f of ['giant', 'small', 'desk']) assert.deepEqual(M.goalVerdict('outbreak', Object.assign({}, bw.plan, { fab: f }), week).binding, { by: 'goal', rule: 'days', part: null }, f + ': not within a week, counting only what is shown');
});

/* a part's energy depends on where it is made (#928): a step costs about C V², C grows with the feature, so a line's
   factor against the giant fab's is (feature / 45 nm) (supply / 0.9 V)², from sourced lines; a guessed supply widens it */
test('the line\'s factor: the giant fab exactly 1, coarser lines more, from their sources; nothing made, nothing changes', async () => {
  const { FAB_GUESSES } = await import('../src/data/fidelity.js'), line = id => fabOf(id).claims.find(c => c.kind === 'line');
  for (const F of FABS) {
    const c = line(F.id);
    assert.ok(c.value.nm > 0 && [].concat(c.value.volts).every(v => v > 0), F.id + ' line');
    assert.ok(c.fact && factOf(c.fact) && factOf(c.fact).url, F.id + ': its feature rests on a source');
    if (c.vfact) assert.ok(factOf(c.vfact) && factOf(c.vfact).url, F.id + ': its supply rests on a source');
    if (c.guess) { assert.equal(c.status, 'guess'); const g = FAB_GUESSES[c.guess]; assert.ok(g && g.range[0] <= c.value.volts && c.value.volts <= g.range[1], F.id + ': its guess in FAB_GUESSES, its value in range'); }
    const L = M.lineFactor(F.id);
    assert.ok(L.low <= L.value && L.value <= L.high, F.id + ' range');
    if (!c.guess) assert.equal(L.low, L.high, F.id + ': a sourced line is one number');
  }
  /* the sources: the 45 nm table at 0.9 V; Flex-RV, 0.6 µm at 3 V; Minimal Fab's finest gate, 1 µm, at up to 3 V; the
     garage chip, 10 µm */
  assert.match(factOf('horowitz-45nm').value, /45 nm at 0\.9 V/);
  assert.match(factOf('flex-rv').value, /0\.6 µm/); assert.match(factOf('flex-rv').value, /3 V/);
  assert.match(factOf('minimal-fab-gate').value, /1 µm/); assert.match(factOf('minimal-fab-volts').value, /3 V to 1\.7 V/);
  assert.match(factOf('zeloof-garage').value, /10 µm/);
  const f = id => M.lineFactor(id).value;
  assert.equal(f('giant'), 1, 'the giant fab is the yardstick, exactly');
  assert.ok(Math.abs(f('flexible') - (600 / 45) * Math.pow(3 / 0.9, 2)) < 1e-9, 'C V²: 13 times the feature, 11 times V²');
  assert.ok(Math.abs(f('small') - (1000 / 45) * Math.pow(3 / 0.9, 2)) < 1e-9, 'a sourced range of supply read at its dearer end');
  assert.ok(f('desk') > f('small') && f('small') > f('flexible') && f('flexible') > f('giant'), 'coarser lines cost more a step');
  const D = M.lineFactor('desk');
  assert.ok(D.low < D.value && D.value < D.high, 'a guessed supply widens the range');
  assert.equal(M.lineFactor('nowhere').value, Infinity);
  assert.equal(M.DESK_VOLTS, line('desk').value.volts, 'the guess lives once, in fabs.js, exported by the engine');
  /* only made parts pay it: a plan with nothing to make scores the same in every fab */
  const soft = { filter: 'software' };
  for (const F of FABS) assert.deepEqual(M.machine('hearing', Object.assign({ fab: F.id }, soft)).score.energy, M.machine('hearing', soft).score.energy, F.id + ': nothing made, nothing changes');
  for (const F of FABS) assert.equal(M.machine('hearing', { filter: 'liquid:fpga', fab: F.id }).score.energy, M.machine('hearing', { filter: 'liquid:fpga' }).score.energy, F.id + ': a fabric is bought');
  /* a made part pays its line, bought parts do not: the wildfire's made parts in a flexible line */
  const W = needOf('wildfire'), plan = Object.assign(M.startPlan('wildfire'), { fab: 'flexible' }), mk = M.made(W, plan);
  const want = W.parts.reduce((s, p) => s + p.work * (mk.includes(p.id) ? f('flexible') : 1), 0) / W.parts.reduce((s, p) => s + p.work, 0);
  assert.ok(Math.abs(M.machine('wildfire', { fab: 'flexible' }).score.energy - want) < 1e-9);
  /* a guessed line: the cheap end if the guesses hold, the dear end if they fail */
  const desk = M.machine('wildfire', { fab: 'desk' }).score, at = k => W.parts.reduce((s, p) => s + p.work * (mk.includes(p.id) ? k : 1), 0) / W.parts.reduce((s, p) => s + p.work, 0);
  assert.ok(Math.abs(desk.low - at(D.low)) < 1e-9 && Math.abs(desk.high - at(D.high)) < 1e-9, 'the desk\'s range spans its guessed supply');
});

test('liquid fabrics: real blocks, every number says how sure it is, and a shown number rests on a source', () => {
  LIQUID_ON.forEach(id => { assert.ok(blockOf(id), id); assert.ok(!blockOf(id).stock, id + ' is logic, not a bought part'); });
  for (const L of LIQUIDS) {
    for (const k of ['energy', 'reshape']) {
      const c = L[k];
      assert.ok(STATUS.includes(c.status), L.id + '.' + k);
      if (c.status !== 'guess') assert.ok(c.fact && factOf(c.fact) && factOf(c.fact).url, L.id + '.' + k + ' rests on a source');
    }
    assert.ok(L.energy.value >= 1, L.id + ': no fabric beats a circuit made for the job');
    assert.ok(L.reshape.value[0] > 0 && L.reshape.value[0] <= L.reshape.value[1]);
    L.notes.forEach(n => { assert.ok(STATUS.includes(n.status)); if (n.fact) assert.ok(factOf(n.fact), n.id); });
  }
  assert.equal(LIQUIDS.find(l => l.id === FALLBACK).energy.status, 'product', 'a failed guess falls back to what is in products');
});

test('a liquid part: exact like a circuit, changes like software, bought and configured, not made in a fab', () => {
  const H = needOf('hearing'), f = 'liquid:fpga';
  assert.ok(M.formsOf('learner').includes(f) && !M.formsOf('sensor').includes(f));
  assert.equal(M.changes(f), true); assert.equal(M.exact(f), true);
  assert.deepEqual(M.costOf(f, H), { low: 14, high: 14, wall: false });
  assert.equal(M.machine('hearing', { filter: f }).ok, true);
  assert.deepEqual(M.made(H, Object.assign(M.startPlan('hearing'), { filter: f })), []);
  assert.equal(M.machine('hearing', { filter: f }).score.days, TRY_DAYS, 'a try is a new configuration, a day');
  /* a guessed fabric: as hoped if the guesses hold, no better than an FPGA if they fail */
  const g = M.costOf('liquid:goal', H);
  assert.ok(g.low < 2 && g.high === 14);
  assert.ok(M.reshapeOf('liquid:goal').high > M.reshapeOf('liquid:goal').low);
  assert.equal(M.reshapeOf('circuit').high, Infinity);
  assert.equal(M.reshapeOf('software').low, RESHAPE.software);
});

test('keep up: when a need\'s job changes every 100 ns, only what reshapes that fast meets it', () => {
  const R = needOf('radio');
  assert.ok(R.every > 0 && M.MISSES.includes('keep'));
  const miss = plan => M.machine('radio', plan).meets.misses.filter(m => m.rule === 'keep').map(m => m.part);
  assert.deepEqual(miss({ find: 'software', mix: 'software' }), ['find', 'mix'], 'software switches programs in about a microsecond');
  assert.deepEqual(miss({ find: 'liquid:fpga', mix: 'liquid:fpga' }), ['find', 'mix'], 'an FPGA rewires in microseconds at best');
  assert.equal(M.machine('radio', { find: 'liquid:cgra', mix: 'liquid:cgra' }).ok, true, 'an array rewired every tick, shown in a lab');
  assert.equal(M.machine('radio', { find: 'liquid:goal', mix: 'liquid:goal' }).ok, false, 'the 50 ns goal is a guess');
  assert.equal(M.machine('radio', { find: 'liquid:goal', mix: 'liquid:goal' }, true).ok, true, 'it holds if the guesses hold');
  assert.ok(M.machine('radio', { find: 'matter:cim', mix: 'liquid:cgra' }).meets.misses.some(m => m.part === 'find' && m.rule === 'keep'));
  /* needs with no changing job have no such rule */
  assert.ok(!M.machine('hearing', { filter: 'software' }).meets.misses.length);
  assert.ok(M.assemble('radio').picks.every(p => p.plan.find === 'liquid:cgra'));
});

test('a block is checked by its piece of the plan, or by a lab', () => {
  const P = buildPlan();
  BLOCKS.forEach(b => { const c = M.checkOf(b.id, P); assert.ok(c); if (b.need) assert.ok(['built', 'open', 'partly', 'engine'].includes(c.state), b.id); else assert.equal(c.state, 'lab'); });
  assert.equal(M.checkOf('nope'), null);
});

test('a challenge per need: two goals, each with a least energy some machine reaches, and the start never wins', () => {
  for (const n of NEEDS) {
    const G = GOALS[n.id];
    assert.ok(G && G.length === 2 && G[0].id === 'least', n.id + ' has two goals, the first the least energy');
    G.forEach(g => {
      const b = M.bestFor(n.id, g);
      assert.ok(b && isFinite(b.energy), n.id + '.' + g.id + ' can be met');
      const P = M.play(n.id, b.plan, g);
      assert.ok(P.ok && P.won, n.id + '.' + g.id + ': the best plan wins');
      assert.equal(M.play(n.id, M.startPlan(n.id), g).won, false, n.id + '.' + g.id + ': every part a circuit in a giant fab is not the answer');
      (g.exact || []).forEach(id => assert.ok(n.parts.some(p => p.id === id), n.id + ' goal names its own part ' + id));
    });
    /* the least energy is the agent's cheapest offer: the same engine, the same scoring */
    assert.ok(Math.abs(M.bestFor(n.id, G[0]).energy - M.assemble(n.id, 1).picks[0].score.energy) < 1e-12, n.id + ': the least is the agent\'s cheapest');
    /* a harder goal never costs less than the first */
    assert.ok(M.bestFor(n.id, G[1]).energy >= M.bestFor(n.id, G[0]).energy - 1e-12, n.id + ': the second goal is harder');
  }
  /* the hearing aid within a week: memory that computes waits months on a giant fab, a fabric rewired is bought and
     configured in a day */
  const wk = GOALS.hearing[1];
  assert.deepEqual(M.goalMisses(needOf('hearing'), M.machine('hearing', { filter: 'matter:cim' }).plan, wk), [{ rule: 'days' }]);
  assert.equal(M.play('hearing', { filter: 'liquid:fpga' }, wk).won, true);
  /* the rover's guide exact too: memory that computes misses it */
  assert.ok(M.play('rover', { nav: 'matter:cim', vote: 'matter:reversible', clock: 'matter:reversible' }, GOALS.rover[1]).extra.some(x => x.rule === 'exact' && x.part === 'nav'));
});

/* p-bits and superconducting logic as kinds of new matter (#926): the architecture engine's two carriers of season 3,
   now blocks of a machine. Their energy is the model's guess, the same factor as the architecture engine's (so the two
   homes never disagree), and their makers' claims stand beside it, never counted */
test('p-bits sample and can change; superconducting logic is exact and fixed; their guesses are the architecture engine\'s', async () => {
  const A = await import('../src/engines/arch.js'), kind = id => MATTERS.find(m => m.id === id);
  const gain = id => kind(id).claims.find(c => c.kind === 'gain');
  assert.ok(Math.abs(1 / gain('pbit').energy - A.EFFECT.carrier.pbit.energy) < 1e-12, 'the p-bit\'s guess is EFFECT\'s');
  assert.ok(Math.abs(1 / gain('superconducting').energy - A.EFFECT.carrier.superconducting.energy) < 1e-12, 'superconducting logic\'s guess is EFFECT\'s');
  for (const id of ['pbit', 'superconducting']) {
    const g = gain(id);
    assert.equal(g.status, 'guess', id + ': nothing about its energy is measured');
    assert.ok(g.claimed && factOf(g.claimed.fact) && ['claim', 'estimate', 'projection'].includes(factOf(g.claimed.fact).kind), id + ': its makers\' figure is a claim beside it');
    const c = M.costOf('matter:' + id, needOf('rover'));
    assert.equal(c.high, 1, id + ': if the guesses fail, no better than a circuit');
    assert.equal(c.low, g.energy, id + ': if they hold, the guess, never the claim');
    assert.ok(c.low > g.claimed.value, id + ': the claim is not counted');
    assert.equal(c.wall, false);
  }
  assert.equal(gain('superconducting').claimed.without, 'cooling', 'imec\'s figure leaves the coolers out');
  /* the p-bit: on the learner, changes, never exact; refused where a learner must be exact */
  assert.deepEqual(kind('pbit').on, ['learner']);
  assert.equal(M.changes('matter:pbit'), true); assert.equal(M.exact('matter:pbit'), false);
  assert.equal(M.machine('rover', { nav: 'matter:pbit' }).ok, true, 'the rover\'s guide must change, and p-bits can');
  assert.ok(M.play('rover', { nav: 'matter:pbit' }, GOALS.rover[1]).extra.some(x => x.rule === 'exact' && x.part === 'nav'), 'the rover\'s guide exact too: p-bits miss it');
  const exactFilter = Object.assign(clone(needOf('hearing')), { exact: ['filter'] });
  assert.ok(M.meets(exactFilter, Object.assign(M.startPlan('hearing'), { filter: 'matter:pbit' })).misses.some(x => x.rule === 'exact' && x.part === 'filter'));
  assert.ok(M.check(needOf('rover'), Object.assign(M.startPlan('rover'), { vote: 'matter:pbit' })).breaks.some(b => b.rule === 'form' && b.part === 'vote'), 'a voter is never made of p-bits');
  /* superconducting logic: on the exact blocks, exact, fixed once made; refused where a part must change */
  assert.deepEqual(kind('superconducting').on, kind('reversible').on);
  assert.equal(M.changes('matter:superconducting'), false); assert.equal(M.exact('matter:superconducting'), true);
  assert.equal(M.machine('rover', { nav: 'matter:cim', vote: 'matter:superconducting', clock: 'matter:superconducting' }).ok, true);
  assert.ok(M.machine('radio', { find: 'liquid:cgra', mix: 'matter:superconducting' }).meets.misses.some(x => x.rule === 'change' && x.part === 'mix'), 'the radio\'s mixer must change');
  /* both made in the giant fab, neither on a flexible line */
  for (const [need, part, f] of [['wildfire', 'detect', 'matter:pbit'], ['wildfire', 'check', 'matter:superconducting']]) {
    assert.equal(M.machine(need, { [part]: f }).check.ok, true, f + ' is made in the giant fab');
    assert.ok(M.machine(need, { [part]: f, fab: 'flexible' }).check.breaks.some(b => b.rule === 'fab' && b.part === part), f + ' is not made on a flexible line');
  }
  /* the agent sees them, and nothing it offers by default rests on their guesses */
  assert.ok(M.formsOf('learner').includes('matter:pbit') && M.formsOf('counter').includes('matter:superconducting'));
  for (const n of NEEDS) M.assemble(n.id, 99).picks.forEach(p => assert.ok(!Object.values(p.plan).some(f => f === 'matter:pbit' || f === 'matter:superconducting'), n.id + ': a pick on a guess alone'));
});

/* the energy and errors puzzles score machines (#985): computing in memory costs what the energy puzzle's own answer says
   for the place the need lives, and the wrong answers that escape unseen are the errors puzzle's, with the protection the
   machine's own parts give. Nothing written twice: the machine engine calls the two engines */
test('the energy puzzle prices computing in memory where the need lives; the errors puzzle counts its silent answers', async () => {
  const { budget } = await import('../src/engines/budget.js'), E = await import('../src/engines/errors.js');
  for (const env of E.ENVIRONMENT_IDS) {
    const X = E.ENVIRONMENTS[env], want = budget(X.job, Object.assign({}, X.run, { cim: true })).total / budget(X.job, X.run).total;
    assert.equal(M.cimCost(env), want, env + ': the budget engine\'s ratio');
    assert.ok(want > 0 && want < 1, env + ': the arrays save some of the answer, never all');
  }
  /* where the numbers stream from memory chips (a phone) the arrays save little; where they sit on the chip (a car), most */
  assert.ok(M.cimCost('phone') > 0.9 && M.cimCost('car') < 0.05, 'the place decides');
  for (const n of NEEDS) {
    const c = M.costOf('matter:cim', n);
    assert.equal(c.low, M.cimCost(n.env)); assert.equal(c.high, M.cimCost(n.env));
    /* a machine with its learner in memory: its energy by hand, from the engine's ratio */
    const L = n.parts.find(p => p.block === 'learner'), plan = { [L.id]: 'matter:cim' }, s = M.machine(n.id, plan).score;
    const base = n.parts.reduce((a, p) => a + p.work, 0), want = n.parts.reduce((a, p) => a + p.work * (p.id === L.id ? M.cimCost(n.env) : 1), 0) / base;
    assert.ok(Math.abs(s.energy - want) < 1e-12, n.id + ': energy from the budget engine');
    /* the silent answers: the errors engine's, for the need's place and the protection its parts give */
    const P = M.protectionOf(n), r = E.errors(n.env, P);
    assert.ok(r.ok, n.id + ': a plan the errors engine runs');
    assert.equal(s.silent, r.perBillion.silent, n.id + ': silent from the errors engine');
    assert.equal(M.machine(n.id).score.silent, s.silent, n.id + ': the protection is the parts\', whatever their form');
  }
  assert.deepEqual(M.protectionOf(needOf('rover')), { logic: 'tmr' }, 'a voter votes');
  assert.deepEqual(M.protectionOf(needOf('wildfire')), { memory: 'parity' }, 'a parity check checks what is stored');
  assert.deepEqual(M.protectionOf(needOf('hearing')), {});
  /* shown, never weighed: two machines alike but for silent answers or pace beat neither */
  const a = M.machine('hearing', { filter: 'software' }).score;
  assert.equal(M.beats(Object.assign({}, a, { silent: 0, pace: 1 }), Object.assign({}, a, { silent: 1e6, pace: 0.1 })), false);
  /* the open port gives the same energy as the engine */
  const API = await import('../src/engines/api.js');
  for (const n of NEEDS) {
    const L = n.parts.find(p => p.block === 'learner'), plan = { [L.id]: 'matter:cim' }, out = API.machinePlan({ need: n.id, plan }), s = M.machine(n.id, plan).score;
    assert.ok(out.ok, n.id);
    assert.ok(Math.abs(out.yours.score.energy.high - s.high) <= 1e-3 * s.high, n.id + ': machine_plan\'s energy is the engine\'s');
    const f = out.parts.find(p => p.id === L.id).forms.find(x => x.form === 'matter:cim');
    assert.ok(Math.abs(f.energy.high - M.cimCost(n.env)) <= 1e-3 * M.cimCost(n.env), n.id + ': machine_plan\'s form cost is the budget engine\'s');
  }
});

/* a fabric's rewiring time is spent (#984): a part that must change rewires as often as the job changes and does no work
   meanwhile; the machine's pace is what is left. Nothing reshaping, nothing spent */
test('rewiring: a part that rewires does no work meanwhile; nothing reshaping keeps the whole pace in every fab', () => {
  for (const n of NEEDS) for (const F of FABS) {
    const s = M.machine(n.id, { fab: F.id }).score;
    /* today's machine, every part a circuit: nothing reshapes, in every fab (the radio's misses its rule instead) */
    assert.equal(s.pace, 1, n.id + ' ' + F.id + ': nothing reshaping');
    assert.deepEqual(M.rewiring(n, M.machine(n.id, { fab: F.id }).plan), { low: 0, high: 0, parts: [] });
  }
  /* every need but the radio has no changing job: whatever its plan, it works all its time */
  for (const n of NEEDS.filter(x => !x.every)) for (const p of M.assemble(n.id, 99).picks) assert.equal(p.score.pace, 1, n.id);
  /* the radio's arrays rewired every tick: each loses 1 ns in every 100 ns, weighed by its share of the work */
  const R = needOf('radio'), base = R.parts.reduce((a, p) => a + p.work, 0), w = id => R.parts.find(p => p.id === id).work;
  const plan = { find: 'liquid:cgra', mix: 'liquid:cgra' }, s = M.machine('radio', plan).score, lost = (w('find') + w('mix')) / base * (1e-9 / R.every);
  assert.ok(Math.abs(s.pace - (1 - lost)) < 1e-12, 'the radio\'s pace by hand');
  assert.equal(s.paceLow, s.paceHigh, 'a figure shown in a lab: one number');
  const RW = M.rewiring(R, M.machine('radio', plan).plan);
  assert.deepEqual(RW.parts.map(x => x.part), ['find', 'mix']);
  assert.ok(Math.abs(RW.parts[0].high - 0.01) < 1e-12, 'an array loses a hundredth of its time');
  /* the guessed fabric (50 ns of every 100): if the guesses hold it keeps up, and loses half its parts' time */
  const g = M.machine('radio', { find: 'liquid:goal', mix: 'liquid:goal' }, true).score;
  assert.ok(Math.abs(g.pace - (1 - (w('find') + w('mix')) / base * 0.5)) < 1e-12);
  assert.ok(g.paceLow < g.pace && g.pace === g.paceHigh, 'if the guesses fail, it is an FPGA, and loses more');
  /* a share is never more than all the time */
  for (const f of ['software', 'liquid:fpga']) { const x = M.machine('radio', { find: f, mix: f }).score; assert.ok(x.pace >= 0 && x.pace <= 1, f); }
  /* the pace is shown, never weighed: the radio's front and goals are the same with it */
  assert.ok(M.assemble('radio').picks.every(p => p.plan.find === 'liquid:cgra'));
});

/* the open port gives what a person sees (#1010): machine_plan's score carries the silent answers per billion and the
   pace, the engine's own (rounded as the port rounds every number), for your plan and for each of the agent's picks */
test('the open port returns a machine\'s silent errors and pace, the engine\'s own', async () => {
  const API = await import('../src/engines/api.js'), fin = x => (Number.isFinite(x) ? +x.toPrecision(4) : null);
  const same = (o, s, tag) => {
    assert.equal(o.silentPerBillion, fin(s.silent), tag + ': silent answers per billion');
    assert.deepEqual(o.pace, { low: fin(s.paceLow), high: fin(s.paceHigh) }, tag + ': pace');
  };
  for (const n of NEEDS) for (const guesses of [false, true]) {
    const out = API.machinePlan({ need: n.id, guesses });
    assert.ok(out.ok, n.id);
    same(out.yours.score, M.machine(n.id, {}, guesses).score, n.id + ' today\'s');
    out.agent.picks.forEach((p, i) => same(p.score, M.machine(n.id, p.plan, guesses).score, n.id + ' pick ' + i));
  }
  /* a plan that rewires: the radio's arrays lose a little of their time; counting guesses, the 50 ns goal loses more */
  const plan = { find: 'liquid:goal', mix: 'liquid:goal' }, o = API.machinePlan({ need: 'radio', plan, guesses: true }).yours.score, s = M.machine('radio', plan, true).score;
  same(o, s, 'radio'); assert.ok(o.pace.low < o.pace.high && o.pace.high < 1, 'a range, below the whole');
});
