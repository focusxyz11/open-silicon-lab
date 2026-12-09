/* The path (docs/PATH.md; src/data/path.js, src/engines/path.js): seven rungs from the atom to the mind, each made of
   the contract the rung below hands up (#443); a recipe of the architecture engine as a set of forks in the stack, with
   one figure against today's computer (#444); the three faces of every rung, as designed, as made and as used (#454);
   the fab handing its spread and yield up the carry (#455). */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as D from '../src/data/path.js';
import * as P from '../src/engines/path.js';
import * as A from '../src/engines/arch.js';
import * as SW from '../src/engines/switch.js';
import { FIDS, ENGINES, STATUS_MAX, rankOf, GUESSES } from '../src/data/fidelity.js';
import { SHAPE_AT } from '../src/engines/tiers.js';
import * as Z from '../src/engines/tiers.js';
import { LAYERS } from '../src/data/lattice.js';
import { WORLDS, DEPTHS } from '../src/data/weave.js';
import { TWINS } from '../src/data/atlas.js';
import { STAGES } from '../src/engines/way.js';
import * as LI from '../src/engines/litho.js';
import * as FL from '../src/engines/fabline.js';
import * as CH from '../src/engines/chip.js';
import { AREA_FIXED } from '../src/engines/bet.js';
import { PRINT_SHARE } from '../src/engines/stations.js';

const FACTS = new Set(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => f.id));
const depthsOf = id => WORLDS.find(w => w.id === id).depths;
const close = (a, b, why) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(Math.abs(a), Math.abs(b)), why + ': ' + a + ' against ' + b);
const UNITS = ['eV', 'cm2/Vs', 'per cm2 eV', 'V', 'mV', 'x', 'yes', 's', 'J', 'p', 'n', 'share', 'Hz', 'per s', 'W', 'cm2', 'W/cm2'];
const ex = (f, g = A.TODAY, aim) => P.carry(P.stackOf(g, f, aim));
const H = (R, r) => R.rungs[r].hands;

/* ---- the path 1: the carry (#443) ---- */
test('seven rungs from the atom to the mind, on the dive\'s levels and the lattice\'s layers: one ladder', () => {
  assert.deepEqual(D.RUNGS, ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind']);
  assert.deepEqual(D.RUNGS.map(r => D.LAYER[r]), LAYERS, 'the lattice\'s layers, in order');
  for (const r of ['atom', 'switch', 'gate', 'block', 'chip']) assert.deepEqual(D.LEVELS[r], [r], r + ' is the dive\'s own level');
  for (const lv of D.LEVELS.machine) assert.ok(DEPTHS[lv] && depthsOf('datacentre').includes(lv), 'the machine is seen at the data centre\'s ' + lv);
  assert.deepEqual(D.LEVELS.mind, ['mind'], 'mind is the one new level');
  assert.deepEqual(D.PARTS, { block: ['sums', 'memory'], chip: ['core'] }, 'sums and memory are parts of the block, the core part of the chip');
});

test('every rung hands up named fields with units, and names the engine behind it and its mark of how true', () => {
  for (const r of D.RUNGS) {
    assert.ok(D.HANDS[r].length >= 3, r + ' hands up a contract');
    assert.equal(new Set(D.fieldsOf(r)).size, D.HANDS[r].length, r + ': each field once');
    for (const [k, u] of D.HANDS[r]) assert.ok(UNITS.includes(u), r + '.' + k + ': unit ' + u);
    assert.ok(ENGINES[D.BY[r]], r + ': ' + D.BY[r] + ' is an engine of ENGINES');
    assert.ok(FIDS.includes(D.FID[r]), r + ': a mark of FIDS');
  }
  assert.equal(D.BY.switch, 'switch'); assert.equal(D.FID.switch, 'computed');
  assert.ok(ENGINES[D.FORK_BY]);
  assert.ok(D.GENE_RUNGS && D.FINE_OF && D.EXAMPLE, 'the gene-to-rung table, the fine settings and the example');
});

test('the lab\'s example carries from the atom to the mind without errors, every rung handing up its whole contract', () => {
  const R = P.X0;
  assert.equal(R.broken, null);
  for (const r of D.RUNGS) {
    const h = H(R, r), x = R.rungs[r];
    assert.deepEqual(Object.keys(h).sort(), D.fieldsOf(r).slice().sort(), r + ' hands up its fields');
    for (const [k, u] of D.HANDS[r]) assert.ok(u === 'yes' ? typeof h[k] === 'boolean' : Number.isFinite(h[k]), r + '.' + k + ' = ' + h[k]);
    assert.ok(!x.fork && !x.passed && !x.broken, r);
    assert.deepEqual(x.fid, r === 'atom' ? { f: 'figures', by: 'switch', fact: 'mat-si' } : { f: D.FID[r], by: D.BY[r] }, r + ': its mark');
  }
  for (const [r, k] of [['gate', 'fail'], ['block', 'aluWrong'], ['block', 'readWrong'], ['chip', 'wrong'], ['machine', 'wrong']]) assert.ok(H(R, r)[k] < 1e-15, r + '.' + k + ' ' + H(R, r)[k]);
  assert.ok(H(R, 'mind').right > 0.95, 'the example\'s mind is right ' + H(R, 'mind').right);
  assert.deepEqual(P.carry(P.stackOf(A.TODAY, D.EXAMPLE)).rungs, R.rungs, 'the example is today\'s recipe with the example\'s settings');
});

test('the switch rung\'s numbers are the switch engine\'s, for every material, shape and way of switching', () => {
  for (const mat of SW.MATERIAL_IDS) for (const shape of SW.SHAPE_IDS) for (const mech of SW.MECH_IDS) {
    const R = ex({ mat, shape, mech }), spec = SW.normal({ mat, shape, mech }), sw = SW.switchOf(spec), h = H(R, 'switch');
    for (const k of D.fieldsOf('switch').filter(k => k !== 'moving' && k !== 'heat')) assert.ok(Object.is(h[k], sw[k]), mat + '/' + shape + '/' + mech + ' ' + k + ': ' + h[k] + ' against ' + sw[k]);
    assert.deepEqual(H(R, 'atom'), { gap: sw.mat.eg, electrons: sw.mat.me, holes: sw.mat.mh, traps: sw.mat.dit, moving: 0, heat: 0 }, mat + ': the atom is the engine\'s material');
    assert.ok(FACTS.has(R.rungs.atom.fid.fact), mat + ': the atom\'s figures have a source');
    assert.equal(R.broken, sw.clean ? null : 'switch', mat + '/' + shape + '/' + mech);
  }
});

test('graphene never turns off, and breaks every rung above the switch', () => {
  for (const shape of SW.SHAPE_IDS) for (const mech of SW.MECH_IDS) {
    const R = ex({ mat: 'graphene', shape, mech });
    assert.equal(R.broken, 'switch');
    assert.ok(!R.rungs.atom.broken && !R.rungs.switch.broken && H(R, 'switch'), 'the atom and the switch are still there to look at');
    for (const r of D.RUNGS.slice(2)) assert.ok(R.rungs[r].broken && R.rungs[r].hands === null, r + ' cannot be built');
  }
});

test('below the lowest clean voltage, wrong answers rise at the gate, the block, the chip and the mind', () => {
  for (const mat of ['si', 'ge', 'gan']) {
    const sw = SW.switchOf(SW.normal({ mat })), hi = ex({ mat, V: 0.7 }), lo = ex({ mat, V: sw.vmin - 0.01 }), lower = ex({ mat, V: sw.vmin - 0.04 });
    assert.ok(0.7 > sw.vmin && sw.vmin - 0.04 > D.V_RANGE[0], mat);
    for (const [a, b, strict] of [[hi, lo, true], [lo, lower, false]]) {
      const up = (x, y, why) => assert.ok(strict ? y > x : y >= x, mat + ': ' + why + ' ' + x + ' then ' + y);
      assert.ok(H(b, 'gate').fail > H(a, 'gate').fail, mat + ': the gate');
      assert.ok(H(b, 'block').aluWrong > H(a, 'block').aluWrong, mat + ': the block');
      up(H(a, 'chip').wrong, H(b, 'chip').wrong, 'the chip');
      up(1 - H(a, 'mind').right, 1 - H(b, 'mind').right, 'the mind');
    }
    assert.ok(H(lower, 'mind').right < 0.9, mat + ': the mind forgets ' + H(lower, 'mind').right);
    assert.ok(H(lo, 'gate').energy < H(hi, 'gate').energy, mat + ': and it spends less on every gate');
  }
});

test('each rung is made of the rungs below: a rung\'s fine setting changes nothing beneath it', () => {
  const other = { mat: 'ge', shape: 'gaa', mech: 'nc', V: 0.55, care: 0, lib: 'rich', metal: 'rugap', power: 'back', adder: 'look', vote: 1, regs: 8, tier: 'oxide', route: 'mono', cell: 'stt', stages: 5, ui: 2, bits: 2, format: 'mxfp4', pitch: 20, sink: 'silicon', print: 'multi', resist: 'dry', dose: 20, mem: 'pim' };
  /* the package's two (#500) bite where tiers are bonded and heat is shed: on the stacked shape, computing near its
     memory, the bonds once the heat is shed (on today's one die they change nothing, a test below) */
  const STACKED = { pitch: { sink: 'silicon' }, sink: {} }, gOf = k => (STACKED[k] ? Object.assign({}, A.TODAY, { shape: 'stack', where: 'near' }) : A.TODAY);
  /* the memory tier's route and its device bite once a tier is named (#692, #697) */
  const BASE = Object.assign({ route: { tier: 'mos2' }, cell: { tier: 'mos2' } }, STACKED);
  for (const r of D.RUNGS) for (const k of D.FINE_OF[r]) {
    const g = gOf(k), base = BASE[k] || {}, R = ex(Object.assign({}, base, { [k]: other[k] }), g), R0 = ex(base, g);
    for (const below of D.RUNGS.slice(0, D.RUNGS.indexOf(r))) assert.deepEqual(H(R, below), H(R0, below), k + ' (at ' + r + ') changed ' + below);
    assert.notDeepEqual(D.RUNGS.slice(D.RUNGS.indexOf(r)).map(x => H(R, x)), D.RUNGS.slice(D.RUNGS.indexOf(r)).map(x => H(R0, x)), k + ' changes its rung or one above');
  }
});

test('fine settings are made whole: every setting on one rung, unknown values back to the example, the voltage in its range', () => {
  const all = D.RUNGS.flatMap(r => D.FINE_OF[r]);
  assert.deepEqual(all.slice().sort(), Object.keys(D.EXAMPLE).sort(), 'each fine setting on one rung');
  assert.deepEqual(P.normalFine(D.EXAMPLE), D.EXAMPLE);
  assert.deepEqual(P.normalFine({ lib: 'gold', regs: 7, bits: '4', V: 9 }), Object.assign({}, D.EXAMPLE, { bits: 4, V: D.V_RANGE[1] }));
  assert.equal(P.normalFine({ V: -1 }).V, D.V_RANGE[0]);
  assert.equal(P.normalFine({ mat: 'mos2' }).shape, 'gaa', 'a shape the material comes in');
  assert.equal(P.normalFine({ tier: 'unobtainium' }).tier, 'none'); assert.equal(P.normalFine({ tier: 'own' }).tier, 'none', 'an invented matter has no making heat');
  assert.equal(P.normalFine({ tier: 'oxide', route: 'glue' }).route, 'bond');
});

test('an invented material carries, a guess from the atom up', () => {
  const R = ex({ mat: 'own', own: { eg: 1.2, me: 2000, mh: 600, dit: 1e10 } });
  assert.equal(R.broken, null);
  for (const r of D.RUNGS) assert.equal(R.rungs[r].fid.status, 'guess', r);
  assert.deepEqual(P.recipeOf(P.stackOf(A.TODAY, R.fine)), A.TODAY);
  assert.equal(P.fineOf(P.stackOf(A.TODAY, R.fine)).own.me, 2000);
});

/* ---- the path 2: one model for the stack and the recipe (#444) ---- */
test('the gene-to-rung table: every gene of the architecture engine chooses rungs of the stack', () => {
  assert.deepEqual(Object.keys(D.GENE_RUNGS).sort(), A.GENES.slice().sort());
  for (const [g, rs] of Object.entries(D.GENE_RUNGS)) for (const r of rs) assert.ok(D.RUNGS.includes(r), g + ': ' + r);
  assert.deepEqual(D.GENE_RUNGS.carrier, ['atom', 'switch', 'gate']);
  assert.ok(D.GENE_RUNGS.where.includes('block') && D.GENE_RUNGS.where.includes('machine'));
});

/* 560 since season 3 added two carriers (#700) */
test('recipeOf(stackOf(r)) is r for all 560 recipes, and a stack keeps its fine settings and its need', () => {
  const all = A.allRecipes();
  assert.equal(all.length, 560);
  for (const g of all) {
    const s = P.stackOf(g, { V: 0.6, bits: 4 }, 'radio');
    assert.deepEqual(P.recipeOf(s), g, A.keyOf(g));
    for (const [gene, rs] of Object.entries(D.GENE_RUNGS)) for (const r of rs) assert.equal(s.rungs[r].genes[gene], g[gene]);
    assert.deepEqual(P.stackOf(P.recipeOf(s), P.fineOf(s), s.aim), s, A.keyOf(g) + ': laid out again the same');
  }
  assert.deepEqual(P.recipeOf({}), A.TODAY, 'an empty stack is today\'s computer');
  assert.equal(P.stackOf(A.TODAY, {}, 'nothing').aim, D.AIM, 'the need starts on any program');
});

test('one figure against today\'s computer: the stack\'s for a need is the architecture engine\'s scoreOf', () => {
  for (const g of A.allRecipes()) for (const n of A.NEEDS) {
    const R = ex({}, g, n), sc = A.scoreOf(A.start(g))[n];
    assert.deepEqual(R.against, { need: n, now: sc.now, could: sc.could, can: sc.can, wins: sc.wins, year: 0 }, A.keyOf(g) + ' ' + n);
    if (A.novelty(g)) assert.equal(R.against.could, A.potentialOf(g, n), A.keyOf(g) + ' ' + n + ': once polished');
  }
  /* grown: the stack's figure follows the state grown in its recipe, year by year */
  const g = { where: 'near', carrier: 'charge', told: 'events', shape: 'swarm' }, s = P.stackOf(g, {}, 'wildfire');
  let st = A.start(g);
  for (let y = 0; y < 15; y++) {
    st = A.year(st, ['people', 'device']);
    for (const n of A.NEEDS) assert.equal(P.againstToday(s, n, st).now, A.scoreOf(st)[n].now, 'year ' + st.year + ' ' + n);
  }
  assert.equal(P.againstToday(s, null, st).need, 'wildfire', 'its own need by default');
  assert.equal(P.againstToday(s, 'any', A.start(A.TODAY)).now, A.scoreOf(A.start(g)).any.now, 'a state of another recipe is not this stack\'s');
});

test('a forked rung hands up the same fields as the rung it replaces, its energy divided by the engine\'s own factor', () => {
  for (const g of A.allRecipes()) for (const n of ['any', 'hearing']) {
    const R = ex({}, g, n);
    for (const r of D.RUNGS) {
      const x = R.rungs[r];
      if (x.hands) assert.deepEqual(Object.keys(x.hands).sort(), D.fieldsOf(r).slice().sort(), A.keyOf(g) + ' ' + r);
      for (const [k, u] of D.HANDS[r]) if (x.hands && u !== 'yes' && x.hands[k] !== null) assert.ok(Number.isFinite(x.hands[k]) && x.hands[k] >= 0, A.keyOf(g) + ' ' + r + '.' + k);
    }
    for (const r of ['machine', 'mind']) assert.ok(R.rungs[r].hands, A.keyOf(g) + ': ' + r + ' is always built');
  }
  for (const n of A.NEEDS) {
    const X = ex({}, A.TODAY, n), one = (k, o) => ex({}, Object.assign({}, A.TODAY, { [k]: o }), n);
    for (const o of A.OPTIONS.carrier) if (!(A.CARRY.carrier[o].skips || []).length) close(H(one('carrier', o), 'gate').energy, H(X, 'gate').energy / A.forkEnergy('carrier', o, n), 'carrier ' + o + ' ' + n);
    for (const o of A.OPTIONS.told) close(H(one('told', o), 'chip').energy, H(X, 'chip').energy / A.forkEnergy('told', o, n), 'told ' + o + ' ' + n);
    for (const o of A.OPTIONS.shape) close(H(one('shape', o), 'machine').energy, H(X, 'machine').energy / A.forkEnergy('shape', o, n), 'shape ' + o + ' ' + n);
    for (const o of A.OPTIONS.where) close(one('where', o).rungs.machine.more.move, X.rungs.machine.more.move / A.forkEnergy('where', o, n), 'where ' + o + ' ' + n);
    for (const k of A.GENES) close(A.forkEnergy(k, A.TODAY[k], n), 1, k + ': today\'s option divides by nothing');
  }
});

test('every fork\'s contract is a guess, and so is every rung built on one', () => {
  for (const k of A.GENES) for (const o of A.OPTIONS[k]) if (A.isFork(k, o)) assert.equal(A.forkFact(k, o), null, k + ' ' + o + ' has no fact behind it yet');
  for (const g of A.allRecipes()) {
    const R = ex({}, g); let below = false;
    for (const r of D.RUNGS) {
      const x = R.rungs[r], forks = A.GENES.filter(k => D.GENE_RUNGS[k].includes(r) && g[k] !== A.TODAY[k]);
      assert.deepEqual(x.forks, forks, A.keyOf(g) + ' ' + r);
      if (forks.length) { assert.deepEqual(x.fid, { f: 'idea', by: D.FORK_BY, status: 'guess' }, A.keyOf(g) + ' ' + r); below = true; }
      else if (below) assert.equal(x.fid.status, 'guess', A.keyOf(g) + ' ' + r + ' rests on a guess');
      else assert.ok(!x.fid.status, A.keyOf(g) + ' ' + r);
      assert.ok(FIDS.includes(x.fid.f) && ENGINES[x.fid.by], A.keyOf(g) + ' ' + r + ': a mark and an engine');
      if (x.fid.status === 'guess') assert.ok(rankOf(x.fid.f) <= rankOf(STATUS_MAX.guess), 'a guess is never more than an idea drawn');
    }
  }
});

test('a carrier that skips rungs passes them by instead of forcing them, handing its contract up at the last', () => {
  for (const o of A.OPTIONS.carrier) {
    const skips = A.CARRY.carrier[o].skips || [], R = ex({}, Object.assign({}, A.TODAY, { carrier: o }));
    for (const r of D.RUNGS) assert.equal(R.rungs[r].passed, skips.includes(r), o + ' ' + r);
    if (!skips.length) continue;
    skips.slice(0, -1).forEach(r => assert.equal(R.rungs[r].hands, null, o + ': ' + r + ' is passed by'));
    const last = skips[skips.length - 1];
    assert.ok(H(R, last), o + ': its contract reaches the rung above at ' + last);
    assert.equal(H(R, last).clock, H(P.X0, last).clock / A.CARRY.carrier[o].delay, o + ': slowed by its own delay');
    assert.ok(H(R, 'mind').aps < H(P.X0, 'mind').aps, o + ': a slower mind');
  }
});

/* ---- faces 1: the three faces (#454) ---- */
test('every rung names its three faces, as designed, as made and as used, or says why it has none', () => {
  const studio = depthsOf('design'), line = depthsOf('journey'), WHY = ['chosen', 'outside', 'assembled', 'trained'];
  assert.deepEqual(D.FACES, ['design', 'make', 'use']);
  for (const f of D.FACES) assert.ok(STAGES.includes(D.FACE_STAGE[f]), f + ' is seen at a stage of the loop');
  for (const r of D.RUNGS) {
    assert.deepEqual(Object.keys(D.FACE_OF[r]).sort(), D.FACES.slice().sort(), r);
    for (const f of D.FACES) {
      const F = D.FACE_OF[r][f];
      if (F.none) { assert.ok(WHY.includes(F.none), r + ' as ' + f + ': why ' + F.none); assert.ok(!P.hasFace(r, f)); continue; }
      assert.ok(P.hasFace(r, f));
      if (f === 'use') { assert.ok(D.LEVELS[r].includes(F.home), r + ' as used is at its own level'); continue; }
      const row = f === 'design' ? studio : line;
      assert.ok(row.includes(F.home), r + ' as ' + f + ': home ' + F.home);
      assert.ok(F.steps.length && F.steps.some(s => s.at === F.home), r + ' as ' + f + ': a step at its home');
      for (const s of F.steps) { assert.ok(row.includes(s.at), r + ' ' + s.id + ' at ' + s.at); assert.ok(ENGINES[s.by], r + ' ' + s.id + ': engine ' + s.by); }
    }
  }
  /* the studio is chip to switch, the fab atom to chip, the dive every rung */
  assert.deepEqual(D.RUNGS.filter(r => P.hasFace(r, 'design')), ['switch', 'gate', 'block', 'chip']);
  assert.deepEqual(D.RUNGS.filter(r => P.hasFace(r, 'make')), ['atom', 'switch', 'gate', 'block', 'chip']);
  assert.deepEqual(D.RUNGS.filter(r => P.hasFace(r, 'use')), D.RUNGS);
  assert.equal(D.FACE_OF.mind.make.none, 'trained', 'mind as made says so');
  /* every step of the studio is a step of some rung as designed; arrange is the recipe's own genes */
  for (const d of studio) assert.ok(D.RUNGS.some(r => P.hasFace(r, 'design') && D.FACE_OF[r].design.steps.some(s => s.at === d)), d + ' belongs to a rung as designed');
  assert.ok(D.ARRANGE.every(k => A.GENES.includes(k)) && D.FACE_OF.chip.design.steps.some(s => s.id === 'arrange' && s.by === 'arch'));
});

test('the faces agree with the atlas\'s Turn: the same level designed, made and used', () => {
  for (const tw of TWINS) {
    const r = tw.used;
    assert.equal(D.FACE_OF[r].use.home, r);
    if (tw.designed) assert.equal(D.FACE_OF[r].design.home, tw.designed, r + ' as designed');
    assert.ok(tw.made.includes(D.FACE_OF[r].make.home), r + ' as made: ' + D.FACE_OF[r].make.home);
    for (const m of tw.made) assert.ok(D.FACE_OF[r].make.steps.some(s => s.at === m), r + ' as made has ' + m);
  }
});

test('along keeps the rung across Design, Make and Use', () => {
  for (const r of D.RUNGS) {
    for (const stage of ['design', 'make', 'use']) {
      const a = P.alongTo(r, stage), F = D.FACE_OF[r][stage];
      assert.equal(a.rung, r, r + ' at ' + stage); assert.equal(a.stage, stage); assert.equal(a.face, stage);
      if (F.none) assert.equal(a.none, F.none); else { assert.equal(a.home, F.home); assert.deepEqual(a.steps, (F.steps || []).map(s => s.id)); }
    }
    for (const stage of STAGES.filter(s => !Object.values(D.FACE_STAGE).includes(s))) assert.deepEqual(P.alongTo(r, stage), { rung: r, stage, face: null }, r + ' at ' + stage + ' turns nothing');
  }
  assert.deepEqual(P.alongTo('gate', 'make'), { rung: 'gate', stage: 'make', face: 'make', home: 'print', steps: ['print'] });
  assert.equal(P.alongTo('mind', 'make').none, 'trained');
  assert.equal(P.alongTo('cloud', 'use'), null);
  assert.equal(P.faceOf('gate', 'nowhere'), null);
});

/* ---- faces 2: the fab hands its spread and yield up the carry (#455) ---- */
const atCare = (care, f = {}) => ex(Object.assign({}, f, { care }));
test('the line\'s care is a setting of the fab\'s engines, today\'s care their own defaults', () => {
  assert.deepEqual(D.CHOICES.care, [0, 1, 2]);
  assert.ok(D.FINE_OF.switch.includes('care'), 'the line\'s care is held at the switch, where the line makes the copies');
  assert.equal(D.CARE.dose[D.EXAMPLE.care], LI.EUV_DEFAULTS.dose, 'today\'s dose is the scanner\'s own');
  assert.equal(D.CARE.clean[D.EXAMPLE.care], FL.CLEAN_CLASSES[FL.CLEAN_DEFAULT].n, 'today\'s air is the typical cleanroom');
  for (const d of D.CARE.dose) assert.ok(d >= LI.EUV_RANGE.dose[0] && d <= LI.EUV_RANGE.dose[1], 'a dose the scanner can be set to: ' + d);
  assert.ok(FACTS.has(D.DENSITY.fact), 'the density of the die has a source');
  assert.equal(P.normalFine({ care: 7 }).care, D.EXAMPLE.care, 'an unknown care is today\'s');
  /* every number of the line names the engine behind it, or its figure, with its mark */
  for (const c of D.CHOICES.care) {
    const L = P.lineOf(c);
    for (const [k, rec] of Object.entries(L.fid)) {
      assert.ok(FIDS.includes(rec.f), c + ' ' + k + ': a mark');
      if (rec.by) assert.ok(ENGINES[rec.by], c + ' ' + k + ': engine ' + rec.by);
      if (rec.f === 'figures' || rec.f === 'checked') assert.ok(FACTS.has(rec.fact), c + ' ' + k + ': a figure with a source');
    }
    for (const k of ['spread', 'pace', 'defects']) assert.ok(Number.isFinite(L[k]) && L[k] > 0, c + ' ' + k);
  }
});

/* the specks (#885): the air's, with the print's share laid down again at the care's dose (today's resist), so they go as
   the air's and as the dose against its sweet spot; at today's care, today's specks exactly */
test('the line\'s spread comes from the print, its specks from the air and the print\'s dose, its dies from the chip engine', () => {
  const L0 = P.lineOf(D.EXAMPLE.care);
  assert.equal(L0.spread, 1); assert.equal(L0.pace, 1);
  assert.equal(L0.defects, CH.defectsOf(CH.START.gen), 'today\'s line has the chip engine\'s defects for today\'s process');
  for (const c of D.CHOICES.care) {
    const L = P.lineOf(c), print = LI.euv({ dose: D.CARE.dose[c] });
    close(L.spread, print.noisePct / LI.euv({ dose: LI.EUV_DEFAULTS.dose }).noisePct, c + ': the spread is the print\'s photon noise');
    close(L.pace, print.wph / LI.euv({ dose: LI.EUV_DEFAULTS.dose }).wph, c + ': the pace is the scanner\'s wafers an hour');
    const D0 = CH.defectsOf(CH.START.gen), air = D0 * FL.isoLimit(D.CARE.clean[c]) / FL.isoLimit(5), dose = LI.doseDefects(D.CARE.dose[c]) / LI.doseDefects(LI.EUV_DEFAULTS.dose);
    close(L.defects, air * (1 - PRINT_SHARE) + D0 * PRINT_SHARE * dose, c + ': the specks go as the air\'s, the print\'s share as its dose');
    const R = atCare(c), K = H(R, 'chip'), die = CH.dieOf(P.areaOf(K.gates, H(R, 'gate').switches), L.defects, L.pace);
    assert.deepEqual(R.fab, L, c + ': the carry carries its line');
    close(K.area, die.area, c + ': the die is its gates and its pads');
    assert.ok(K.area > AREA_FIXED / 100, 'every die has its pads and edges');
    close(K.yield, die.yield, c + ': the yield is the chip engine\'s');
    close(K.cost, die.cost / X0die().cost, c + ': the cost of a good die against the lab\'s example');
  }
  assert.equal(H(P.X0, 'chip').cost, 1, 'the example\'s good die is the measure');
  /* the chip engine's die: Poisson, fewer whole dies as specks or area grow, dearer as the line slows */
  const a = CH.dieOf(1, 0.1), b = CH.dieOf(1, 0.5), c = CH.dieOf(2, 0.1), d = CH.dieOf(1, 0.1, 0.5);
  close(a.yield, Math.exp(-0.1), 'one speck in ten square centimetres');
  assert.ok(b.yield < a.yield && c.yield < a.yield && c.dies < a.dies, 'more specks or a bigger die, fewer whole dies');
  assert.ok(d.cost > a.cost && d.yield === a.yield, 'a slower line, a dearer wafer');
});
const X0die = () => P.X0.rungs.chip.more.die;

test('the line\'s care changes the copies wrong at the gate, and yield and cost at the chip', () => {
  const [hurried, today, careful] = D.CHOICES.care.map(c => atCare(c));
  assert.deepEqual(today.rungs, P.X0.rungs, 'today\'s care is the example');
  /* the switch as made: a wider spread, a higher lowest clean voltage, the threshold where the design put it */
  assert.ok(H(hurried, 'switch').sigma > H(today, 'switch').sigma && H(today, 'switch').sigma > H(careful, 'switch').sigma, 'the copies spread less with care');
  assert.ok(H(hurried, 'switch').vmin > H(today, 'switch').vmin && H(today, 'switch').vmin > H(careful, 'switch').vmin, 'a wider spread needs more voltage');
  for (const R of [hurried, careful]) {
    assert.equal(H(R, 'switch').vt, H(today, 'switch').vt);
    assert.deepEqual(H(R, 'atom'), H(today, 'atom'), 'the line changes nothing in the matter');
    assert.equal(R.rungs.switch.more.designed.sigma, H(today, 'switch').sigma, 'the switch as designed is the same');
  }
  for (const V of [0.33, 0.34, 0.35, 0.7]) {
    const [h, t, c] = D.CHOICES.care.map(k => atCare(k, { V }));
    assert.ok(H(h, 'gate').fail > H(t, 'gate').fail && H(t, 'gate').fail >= H(c, 'gate').fail, V + ' V: more copies of a gate go wrong on a hurried line');
    assert.ok(H(h, 'chip').wrong >= H(t, 'chip').wrong && H(t, 'chip').wrong >= H(c, 'chip').wrong, V + ' V: the chip');
    assert.ok(H(h, 'mind').right <= H(t, 'mind').right && H(t, 'mind').right <= H(c, 'mind').right, V + ' V: the mind');
  }
  const lo = D.CHOICES.care.map(k => atCare(k, { V: 0.33 }));
  assert.ok(H(lo[0], 'mind').right < 0.9 && H(lo[2], 'mind').right > 0.95, 'at a low voltage a hurried line\'s mind forgets, a careful one\'s holds: ' + lo.map(R => H(R, 'mind').right));
  assert.ok(H(lo[0], 'gate').fail > 100 * H(lo[2], 'gate').fail, 'a hundred times more wrong copies');
  /* the chip: fewer whole dies on a hurried line; care costs scanner time, so a small die is cheapest at today's care */
  assert.ok(H(hurried, 'chip').yield < H(today, 'chip').yield && H(today, 'chip').yield < H(careful, 'chip').yield, 'yield rises with care');
  assert.ok(H(hurried, 'chip').cost > 1 && H(careful, 'chip').cost > 1, 'a hurried line loses dies, a careful one wafers an hour: ' + [H(hurried, 'chip').cost, H(careful, 'chip').cost]);
  assert.equal(H(hurried, 'chip').area, H(today, 'chip').area, 'the die is the same design');
  /* a bigger design (three copies voting, a look-ahead adder) is a bigger die, so fewer of it come out whole */
  const big = atCare(0, { vote: 1, adder: 'look' });
  assert.ok(H(big, 'chip').area > H(hurried, 'chip').area && H(big, 'chip').yield < H(hurried, 'chip').yield);
});

test('the line\'s numbers stay whole under every recipe', () => {
  for (const g of A.allRecipes()) for (const care of D.CHOICES.care) {
    const R = ex({ care }, g), K = R.rungs.chip;
    assert.equal(R.fab.care, care);
    if (!K.hands) continue;
    for (const k of ['area', 'yield', 'cost']) assert.ok(Number.isFinite(K.hands[k]) && K.hands[k] > 0, A.keyOf(g) + ' ' + care + ' ' + k);
    assert.ok(K.hands.yield <= 1);
  }
  assert.equal(ex({ mat: 'graphene', care: 0 }).rungs.chip.hands, null, 'a broken switch makes no die');
});

/* ---- the path 9: challenges as stepping stones on their rungs (#451) ---- */
test('every challenge sits on one rung, read from where the lattice places it', async () => {
  const { CHALLENGES } = await import('../src/v2/loop.js');
  const left = CHALLENGES.filter(c => !D.RUNGS.includes(P.rungOfChallenge(c.id))).map(c => c.id);
  assert.deepEqual(left, [], 'challenges without a rung (place them in src/data/lattice.js PLACED)');
  /* the challenges that raise a direction once (arch.js STONES) are challenges, each on a rung */
  for (const ids of Object.values(A.STONES)) for (const id of ids) if (id !== A.KEPT_SWITCH && id !== A.LEDGER_ENTRY) assert.ok(CHALLENGES.some(c => c.id === id) && P.rungOfChallenge(id), id);
  assert.equal(P.rungOfChallenge('no-such-challenge'), null);
});

test('stepping stones never win a need alone', () => {
  /* every stone brought, on every recipe nobody has built: each direction raised once, no further than today's level,
     and no need won before a single year is grown; brought in the middle of a start, the same */
  const all = Object.fromEntries(Object.entries(A.STONES).map(([d, ids]) => [d, ids[0]]));
  for (const g of A.allRecipes()) {
    if (!A.novelty(g) || A.knownOf(g)) continue;
    const bare = A.start(g), st = A.start(g, all), later = A.bring(bare, all);
    assert.deepEqual(A.winsOf(st), [], A.keyOf(g) + ' wins with stones alone');
    assert.deepEqual(A.winsOf(later), [], A.keyOf(g) + ' wins with stones brought later');
    for (const d of A.DIRS) { assert.ok(st.start[d] <= 1 && st.start[d] <= bare.start[d] * A.STONE + 1e-12, d); close(A.bring(later, all).start[d], later.start[d], 'a stone raises its direction once'); }
  }
});

test('every face the stack turns to is drawn, says its steps, and hands up whole figures (#456)', async () => {
  const { readWords } = await import('../scripts/words.mjs'), W = readWords();
  const { useTexts } = await import('../src/core/i18n.js'); useTexts(W);
  const FX = await import('../src/v2/stack/faces.js');
  const ctx = new Proxy({}, { get: () => () => {} }), C = new Proxy({}, { get: () => () => 'rgba(0,0,0,1)' });
  const pen = { ctx, lo: false, dash: [], fit: () => 1, q: () => [0, 0], M() {}, L() {}, seg() {}, quad() {}, wall() {}, dot() {}, begin() {}, stroke() {}, fill() {} };
  for (const g of [A.TODAY, Object.assign({}, A.TODAY, { carrier: 'light' })]) for (const care of D.CHOICES.care) {
    const R = P.carry(P.stackOf(g, { care }, 'any')), sw = SW.switchOf(SW.normal({ mat: 'si', shape: 'fin', mech: 'therm' }));
    const Dd = { F: R.fine, g, sw, spec: SW.normal({ mat: 'si', shape: 'fin', mech: 'therm' }), M: SW.MATERIALS.find(m => m.id === 'si') };
    for (const r of D.RUNGS) for (const f of ['design', 'make']) {
      const fa = FX.faceAt(R, r, f), word = FX.wayOf(R, r, f, fa.home);
      assert.ok(word && !/^sk\.|undefined/.test(word), r + ' ' + f + ' says what it is: ' + word);
      if (fa.none) { assert.ok(W['sk.face.why.' + fa.none] && W['sk.face.none.' + fa.none], 'why ' + fa.none); continue; }
      for (const [k, s] of fa.steps.entries()) {
        assert.ok(W['sk.step.' + s + '.d'], 'what ' + s + ' does'); assert.ok(!/^(sk|depth)\./.test(FX.stepName(s)), 'the name of ' + s);
        /* a charge rung's face is drawn and hands up figures that are whole */
        assert.equal(FX.drawFace(f, r, pen, C, R, Dd, 0, 1, k), !fa.fork, r + ' ' + f + ' ' + s + ' is drawn');
        for (const x of FX.figsOf(R, r, f, k)) assert.ok(x[0] && x[1] && !/NaN|undefined|Infinity/.test(x[1]), r + ' ' + f + ' ' + s + ': ' + x.join(' '));
      }
    }
  }
});

/* ---- the carry moves bits too: data movement and heat up every rung (#494) ---- */
test('every rung hands up the share it spends moving bits and its heat, and the guesses behind them are marked', () => {
  const R = P.X0;
  for (const r of D.RUNGS) { const h = H(R, r); assert.ok(h.moving >= 0 && h.moving <= 1, r + '.moving ' + h.moving); assert.ok(h.heat >= 0 && Number.isFinite(h.heat), r + '.heat ' + h.heat); }
  assert.ok(H(R, 'atom').moving === 0 && H(R, 'switch').moving === 0, 'a switch makes a bit and moves none');
  assert.ok(H(R, 'machine').moving >= H(R, 'machine').moveShare, 'the machine\'s moving counts its memory and its chips\' own wires');
  for (const k of ['gate-wire', 'block-trip', 'heat-limit']) assert.ok(GUESSES[k] && GUESSES[k].status === 'guess' && ENGINES[GUESSES[k].by], k + ' is marked a guess');
});

test('forking where it computes from far to near shrinks the moving share at the block and the chip', () => {
  const at = w => ex({}, Object.assign({}, A.TODAY, { where: w })), order = ['far', 'near', 'flow', 'in'];
  for (const r of ['block', 'chip', 'machine']) for (let i = 1; i < order.length; i++) {
    /* at the machine, computing in the memory runs on its measured 1.63 since season 3 (#700), below flow's guessed 2, so
       its sums spend less than flow's and the moving share they leave is a little larger: it still moves less than near */
    if (r === 'machine' && order[i] === 'in') { assert.ok(H(at('in'), r).moving < H(at('near'), r).moving, 'machine: in moves less than near'); continue; }
    assert.ok(H(at(order[i]), r).moving < H(at(order[i - 1]), r).moving, r + ': ' + order[i] + ' moves less than ' + order[i - 1]);
  }
  assert.ok(H(at('far'), 'block').moving - H(at('near'), 'block').moving > 0.08, 'visibly');
});

test('heat rises with stacked shapes: tiers on one footprint add their heat', () => {
  const at = s => ex({}, Object.assign({}, A.TODAY, { shape: s }));
  assert.ok(H(at('stack'), 'machine').heat > H(at('few'), 'machine').heat * 2, 'the stack of tiers runs hotter than a few big cores');
  assert.ok(H(at('stack'), 'machine').heat > P.HEAT_LIMIT, 'hotter than a cold plate takes');
  assert.ok(H(at('few'), 'machine').heat < P.HEAT_LIMIT, 'today\'s machine is not');
  assert.equal(H(at('stack'), 'mind').heat, H(at('stack'), 'machine').heat, 'the mind runs on the machine\'s heat');
  assert.equal(P.TIERS.stack, SHAPE_AT.tiers, 'the stack shape has the tiers lab\'s tiers');
  /* a gate at full speed burns more than any chip can shed; the chip at its clock and a quarter of its gates does not */
  assert.ok(H(P.X0, 'gate').heat > 10 * P.HEAT_LIMIT && H(P.X0, 'chip').heat < P.HEAT_LIMIT);
});

/* ---- the package (#500): its bonds and its cooling show up the carry ---- */
test('the package: a stack under a cold plate slows to what it sheds, coolant in the silicon lets it run, and its bonds hold it then', () => {
  const g = Object.assign({}, A.TODAY, { shape: 'stack', where: 'near' }), M = f => ex(f, g).rungs.machine;
  const plate = M({}), wet = M({ sink: 'silicon' }), bumps = M({ sink: 'silicon', pitch: 20 }), fine = M({ sink: 'silicon', pitch: 4.5 });
  assert.ok(plate.hands.heat > P.HEAT_LIMIT * plate.more.pack.shed, 'four tiers make more heat than a cold plate sheds off their footprint');
  assert.ok(plate.more.pack.pace < 1 && plate.more.pack.by === 'heat', 'so the machine runs below its pace');
  assert.ok(Math.abs(plate.hands.ips - plate.more.pack.full * plate.more.pack.pace) < 1e-6 * plate.hands.ips);
  assert.ok(wet.more.pack.shed > plate.more.pack.shed && wet.more.pack.pace === 1 && wet.hands.ips > plate.hands.ips, 'coolant in the silicon: full pace');
  assert.ok(wet.hands.power > plate.hands.power && wet.hands.energy === plate.hands.energy, 'more power, the same energy an instruction');
  assert.equal(wet.hands.heat, plate.hands.heat, 'its heat is what it makes at full pace');
  assert.ok(bumps.more.pack.links < wet.more.pack.links && bumps.more.pack.by === 'links' && bumps.hands.ips < wet.hands.ips, 'microbumps: the tiers wait on their links');
  assert.ok(fine.more.pack.links > wet.more.pack.links && fine.hands.ips === wet.hands.ips, 'a finer pitch: more links, nothing more to carry');
  assert.ok(ex({ sink: 'silicon' }, g).rungs.mind.hands.aps > ex({}, g).rungs.mind.hands.aps, 'the mind answers faster with it');
  /* today's one die: no tiers to bond, all its heat shed; neither setting changes it */
  for (const f of [{ pitch: 20 }, { sink: 'silicon' }]) assert.deepEqual(ex(f).rungs.machine.hands, H(P.X0, 'machine'), JSON.stringify(f));
  assert.equal(P.X0.rungs.machine.more.pack.pace, 1);
  assert.ok(GUESSES['bond-rate'] && GUESSES['heat-limit'], 'the guesses behind it are marked');
});

/* ---- what if (#572, docs/ONE-WORLD.md §4): the guesses as parameters, a what-if never kept ---- */
test('with no what-if, the carry is exactly today\'s, for every recipe and every fine setting', () => {
  const stacks = A.allRecipes().map(g => P.stackOf(g, {}, A.NEEDS[1]));
  for (const k of Object.keys(D.CHOICES)) for (const c of D.CHOICES[k]) stacks.push(P.stackOf(A.TODAY, { [k]: c }));
  for (const V of [0.25, 0.32, 0.4, 0.7, 1]) stacks.push(P.stackOf(A.TODAY, { V }), P.stackOf(Object.assign({}, A.TODAY, { shape: 'stack' }), { V, sink: 'plate' }));
  stacks.push(P.stackOf(A.TODAY, { mat: 'graphene' }));
  for (const st of stacks) {
    const R = P.carry(st);
    assert.ok(!('assumed' in R), 'today\'s carry holds no what-if');
    for (const o of [undefined, {}, { assume: null }, { assume: {} }, { assume: { nope: 2, 'bond-rate': 'fast' } }, { assume: { 'heat-limit': 'hot' } }, { assume: [300] }])
      assert.deepEqual(P.carry(st, o), R, 'no guess it takes: ' + JSON.stringify(o));
    assert.deepEqual(P.carryWith(st, null), R);
  }
  assert.equal(P.guessesOf(undefined), P.GUESSED);
  assert.deepEqual([P.GUESSED.gateWire, P.GUESSED.trip, P.GUESSED.heatLimit, P.GUESSED.bondRate], [P.GATE_WIRE, P.TRIP, P.HEAT_LIMIT, P.guessNow('bond-rate')], 'today\'s guesses are the engine\'s constants');
});

test('every guess has a range a dial can know, today\'s value inside it, and the carry takes every one by id', () => {
  for (const [id, G] of Object.entries(GUESSES)) assert.ok(Array.isArray(G.range) && G.range.length === 2 && G.range[0] < G.range[1], id + ' has a range');
  assert.deepEqual(P.ASSUMES, ['gate-wire', 'block-trip', 'heat-limit', 'bond-rate']);
  for (const id of P.ASSUMES) {
    assert.ok(['path', 'tiers'].includes(GUESSES[id].by), id + ' is the path\'s, or the tiers model\'s the path reads (#618)');
    const now = P.guessNow(id), r = GUESSES[id].range;
    for (const v of typeof now === 'object' ? Object.values(now) : [now]) assert.ok(v >= r[0] && v <= r[1], id + ': today\'s ' + v + ' within ' + r);
  }
  assert.ok(Object.keys(GUESSES).every(id => P.ASSUMES.includes(id)), 'every guess the carry leans on is a parameter of it');
});

test('what if a cold plate took 300 W a cm²: at 1 V the machine runs at full pace, today at 59%, and the answer says it was assumed', () => {
  const st = P.stackOf(A.TODAY, { V: 1 }), R = P.carry(st), W = P.carry(st, { assume: { 'heat-limit': 300 } });
  assert.ok(Math.abs(R.rungs.machine.more.pack.pace - 0.59) < 0.01 && R.rungs.machine.more.pack.by === 'heat', 'today: 59% of its pace, held by its heat');
  assert.equal(W.rungs.machine.more.pack.pace, 1, 'what if: full pace');
  assert.equal(W.rungs.machine.more.pack.by, null);
  assert.deepEqual(W.assumed, { 'heat-limit': 300 });
  assert.ok(Math.abs(W.rungs.machine.hands.ips / R.rungs.machine.hands.ips - 1 / R.rungs.machine.more.pack.pace) < 1e-9, 'its instructions a second rise as its pace');
  assert.ok(W.rungs.mind.hands.aps > R.rungs.mind.hands.aps, 'and the mind answers faster');
  for (const r of ['atom', 'switch', 'gate', 'block', 'chip']) assert.deepEqual(W.rungs[r], R.rungs[r], r + ': a guess at the machine changes nothing below it');
  assert.equal(W.rungs.machine.hands.heat, R.rungs.machine.hands.heat, 'the heat it makes is the same: only what it may shed is assumed');
  /* the same rule as the prototype's whatIf (docs/prototypes/one-world/src/model.js, before #572): the engine's own pace */
  const pk = R.rungs.machine.more.pack;
  for (const L of [50, 120, 200, 450]) assert.ok(Math.abs(P.carry(st, { assume: { 'heat-limit': L } }).rungs.machine.more.pack.pace - Math.min(1, pk.linked, L * pk.shed / R.rungs.machine.hands.heat)) < 1e-12, 'pace at ' + L);
  /* a value outside the range is held to it */
  assert.deepEqual(P.carry(st, { assume: { 'heat-limit': 1e6 } }).assumed, { 'heat-limit': GUESSES['heat-limit'].range[1] });
  assert.deepEqual(P.carry(st, { assume: { 'heat-limit': -5 } }).assumed, { 'heat-limit': GUESSES['heat-limit'].range[0] });
});

test('what if one bond carried more bits a second (#618): a stack on microbumps waits less on its links, today\'s one die not at all, and the line\'s record is packaged again', async () => {
  const g = Object.assign({}, A.TODAY, { shape: 'stack', where: 'near' }), st = P.stackOf(g, { sink: 'silicon', pitch: 20 });
  const R = P.carry(st), W = P.carry(st, { assume: { 'bond-rate': 1e10 } }), pk = R.rungs.machine.more.pack, wk = W.rungs.machine.more.pack;
  assert.ok(pk.by === 'links' && pk.linked < 1, 'today: the tiers wait on their links');
  assert.ok(wk.linked > pk.linked && wk.pace > pk.pace && W.rungs.machine.hands.ips > R.rungs.machine.hands.ips, 'ten times the rate: more of their signals cross, and the machine runs faster');
  assert.equal(wk.links, pk.links, 'the bonds a mm² are the pitch\'s, not the rate\'s');
  assert.deepEqual(W.assumed, { 'bond-rate': 1e10 });
  assert.ok(P.carry(st, { assume: { 'bond-rate': 1e8 } }).rungs.machine.more.pack.linked < pk.linked, 'a tenth of it: fewer');
  for (const r of ['atom', 'switch', 'gate', 'block', 'chip']) assert.deepEqual(W.rungs[r], R.rungs[r], r + ': the bond\'s rate changes nothing below the machine');
  /* today's one die has no tiers to join: every rung as the lab carries it */
  const one = P.stackOf(A.TODAY, {}), O = P.carry(one, { assume: { 'bond-rate': 1e10 } });
  assert.deepEqual(O.rungs, P.carry(one).rungs);
  /* held to its range */
  assert.deepEqual(P.carry(st, { assume: { 'bond-rate': 1e15 } }).assumed, { 'bond-rate': GUESSES['bond-rate'].range[1] });
  /* the made chip's own package (its record's line, read by carryWith) is packaged again under the what-if */
  const { recordOf } = await import('../src/engines/chiprecord.js'), rec = recordOf(st, null), made = rec.made;
  assert.deepEqual(P.carryWith(st, made).rungs.machine.more.pack, rec.used.rungs.machine.more.pack, 'with no what-if, the record\'s own package');
  assert.deepEqual(P.carryWith(st, made, { assume: { 'bond-rate': 1e10 } }).rungs.machine.more.pack, wk, 'under it, the same as the carry\'s');
  assert.equal(P.guessNow('bond-rate'), 1e9);
});

test('what if the gate\'s wire or the block\'s trip were otherwise: the moving shares follow, and a fork stands on today\'s example under the same what-if', () => {
  const st = P.stackOf(A.TODAY, {}), R = P.carry(st);
  const W = P.carry(st, { assume: { 'gate-wire': 0.6 } });
  assert.ok(H(W, 'gate').moving > H(R, 'gate').moving && H(W, 'block').moving > H(R, 'block').moving, 'a hungrier wire moves more');
  for (const k of ['delay', 'energy', 'fail']) assert.equal(H(W, 'gate')[k], H(R, 'gate')[k], 'gate.' + k + ' is not a guess');
  const T = P.carry(st, { assume: { 'block-trip': 0.1 } }), Tf = P.carry(st, { assume: { 'block-trip': { far: 0.1, nowhere: 1 } } });
  assert.ok(H(T, 'block').moving < H(R, 'block').moving, 'a shorter trip moves less');
  assert.deepEqual(Tf.rungs, T.rungs, 'one share wherever it computes, or by where: the same for a stack that computes far');
  assert.deepEqual(Tf.assumed, { 'block-trip': { far: 0.1 } }, 'only the places it knows');
  assert.deepEqual(P.carry(st, { assume: { 'block-trip': { near: 0.1 } } }).rungs, R.rungs, 'the trip from near does not touch a stack that computes far');
  /* a fork's contract under a what-if: today's example carried under it */
  const light = P.stackOf(Object.assign({}, A.TODAY, { carrier: 'light' }), {}), Lw = P.carry(light, { assume: { 'gate-wire': 0.6 } });
  assert.equal(H(Lw, 'gate').moving, H(P.carry(P.stackOf(A.TODAY, {}), { assume: { 'gate-wire': 0.6 } }), 'gate').moving);
  assert.notEqual(H(Lw, 'gate').moving, H(P.carry(light), 'gate').moving);
  assert.deepEqual(Lw.assumed, { 'gate-wire': 0.6 });
  /* a wrecked stack says what it assumed too */
  assert.deepEqual(P.carry(P.stackOf(A.TODAY, { mat: 'graphene' }), { assume: { 'heat-limit': 200 } }).assumed, { 'heat-limit': 200 });
});

test('a what-if is never kept: the record refuses to be built on one, kept from one or made again from one, and the ledger refuses an entry that holds one', async () => {
  const { recordOf, keepOf, fromKept, assumedOf } = await import('../src/engines/chiprecord.js');
  const { tryEntry, draft } = await import('../src/engines/ledger.js');
  const st = P.stackOf(A.TODAY, { V: 1 }), rec = recordOf(st, null);
  assert.ok(rec && keepOf(rec) && fromKept(keepOf(rec)), 'your own record keeps and comes back');
  assert.equal(assumedOf(rec), null);
  assert.equal(recordOf(st, null, null, { assume: { 'heat-limit': 300 } }), null, 'no record is built on a what-if');
  const W = Object.assign({}, rec, { used: P.carryWith(st, rec.made, { assume: { 'heat-limit': 300 } }) });
  assert.deepEqual(assumedOf(W), { 'heat-limit': 300 });
  assert.equal(keepOf(W), null, 'a record holding a what-if is not kept');
  assert.equal(fromKept(Object.assign({}, keepOf(rec), { assume: { 'heat-limit': 300 } })), null, 'nor made again from one that names it');
  /* the ledger: an entry that passes, and the same entry with a what-if in it, at its top or deep inside */
  const q = draft({ kind: 'question', at: 'gate', q: 'If a cold plate could take twice the heat, what would the machine do with it?', noticed: 'At 1 V the machine waits on its heat.', by: 'A tester', made: 'person' }, 'what if');
  assert.equal(tryEntry(q).ok, true, 'the question itself is fine');
  assert.equal(tryEntry(Object.assign({}, q, { assumed: { 'heat-limit': 300 } })).reason, 'assumed');
  const a = draft({ kind: 'try', puzzle: 'energy', plan: { clock: 2 }, by: 'A tester', made: 'person' }, 'what if');
  assert.equal(tryEntry(Object.assign({}, a, { plan: { clock: 2, assume: { 'heat-limit': 300 } } })).reason, 'assumed');
  assert.equal(tryEntry(Object.assign({}, a, { words: 'what if', facts: [{ used: { assumed: { 'gate-wire': 0.6 } } }] })).reason, 'assumed');
});

/* what moved most (#576, docs/ONE-WORLD.md §5): two carries compared, the cause first and where it lands next */
test('what moved most: from 0.70 V to 0.32 V the gate\'s copies go wrong and the mind\'s answers a second fall, among the first', () => {
  const at = V => P.carry(P.stackOf(A.TODAY, Object.assign({}, D.EXAMPLE, { V })));
  const a = at(0.70), b = at(0.32), m = P.movedMost(a, b, 2);
  assert.equal(m.length, 2, 'never more than two');
  assert.deepEqual(m.map(x => x.rung + '.' + x.field), ['gate.fail', 'mind.aps']);
  assert.ok(m[0].chance && m[0].to > 1e-6 && m[0].from < P.NEVER, 'copies wrong: from never to about one in 200,000');
  assert.ok(m[1].ratio > 0.03 && m[1].ratio < 0.08, 'answers a second fall about 95%: ' + m[1].ratio);
  assert.ok(P.movedMost(a, b, 9).length <= new Set(P.MOVED.map(f => f[0])).size, 'one a rung');
  assert.deepEqual(P.movedMost(a, a), [], 'nothing changed, nothing moved');
  assert.equal(P.stillOf(a, b), null, 'a break matters more than what barely moved');
  for (const x of P.movesOf(a, b)) assert.ok(x.score >= 0 && Number.isFinite(x.score) && x.ratio > 0, x.rung + '.' + x.field);
});
test('what barely moved: from 0.70 V to 0.40 V the chip\'s energy an instruction falls 67%, the mind\'s energy an answer about 2%', () => {
  const at = V => P.carry(P.stackOf(A.TODAY, Object.assign({}, D.EXAMPLE, { V })));
  const a = at(0.70), b = at(0.40), s = P.stillOf(a, b);
  assert.ok(s, 'the pair is named');
  assert.equal(s.moved.rung + '.' + s.moved.field, 'chip.energy');
  assert.equal(Math.round(100 * (1 - s.moved.ratio)), 67);
  assert.equal(s.still.rung + '.' + s.still.field, 'mind.energy');
  assert.ok(1 - s.still.ratio > 0 && 1 - s.still.ratio < 0.05, 'energy an answer barely moves: ' + s.still.ratio);
  assert.equal(s.why, 'moving');
  assert.ok(s.share > 0.9, 'most of it goes to moving numbers');
  /* a chance that stays below never has not moved; a fork's missing figures are passed over, never NaN */
  assert.ok(!P.movesOf(a, b).some(x => x.chance && x.score >= P.MOVED_MIN), 'copies wrong stays never at 0.40 V');
  const fk = P.carry(P.stackOf(Object.assign({}, A.TODAY, { carrier: A.OPTIONS.carrier.find(o => o !== A.TODAY.carrier) }), D.EXAMPLE));
  for (const x of P.movedMost(a, fk, 2)) assert.ok(Number.isFinite(x.score), 'a fork compares cleanly');
});

/* ---- each tier its own matter (#692; docs/PATH.md, "Each tier its own matter") ---- */
const near = x => Math.abs(x[0] / x[1] - 1) <= 0.1;
test('silicon logic with a tier of memory built cold above it carries, and the machine moves less of its energy', () => {
  for (const tier of ['mos2', 'oxide', 'cnt']) for (const route of ['mono', 'bond']) {
    const R = ex({ tier, route });
    assert.equal(R.broken, null); assert.equal(R.refused, undefined, tier + '/' + route);
    assert.deepEqual(P.recipeOf(P.stackOf(A.TODAY, R.fine)), A.TODAY, 'the recipe is today\'s: the tier is how it is built');
    assert.ok(H(R, 'machine').moving < H(P.X0, 'machine').moving && H(R, 'machine').moveShare < H(P.X0, 'machine').moveShare, tier + '/' + route + ': the machine moves less');
    assert.ok(H(R, 'mind').energy < H(P.X0, 'mind').energy * 0.75, tier + '/' + route + ': energy an answer falls by over a quarter');
    assert.equal(H(R, 'chip').clock, H(P.X0, 'chip').clock, 'the logic is today\'s silicon');
    for (const r of ['atom', 'switch', 'gate']) assert.deepEqual(H(R, r), H(P.X0, r), r + ' is untouched');
    for (const r of ['block', 'chip', 'machine', 'mind']) assert.equal(R.rungs[r].fid.status, 'guess', r + ': the near place\'s factor is a guess');
    const st = R.rungs.machine.more.stack;
    assert.ok(st.ok && st.list.at(-1).role === 'memory' && st.list.at(-1).mat === tier && st.list.at(-1).route === route);
    assert.equal(R.rungs.block.more.place, 'near');
  }
  /* bonded pays its join and its bond; built in place pays neither */
  const mono = ex({ tier: 'mos2', route: 'mono' }), bond = ex({ tier: 'mos2', route: 'bond' });
  assert.equal(H(mono, 'chip').yield, H(P.X0, 'chip').yield);
  close(H(bond, 'chip').yield, H(P.X0, 'chip').yield * 0.99, 'a bonded tier holds with the join');
  assert.ok(H(bond, 'chip').cost > H(mono, 'chip').cost && H(bond, 'mind').energy > H(mono, 'mind').energy, 'and costs a little more');
  /* a tier is the near place built: the same trip, distance and energy as the where gene's near */
  const gNear = ex({}, Object.assign({}, A.TODAY, { where: 'near' }));
  for (const r of ['block', 'chip', 'machine', 'mind']) assert.deepEqual(H(mono, r), H(gNear, r), r + ': a tier and the where gene share one factor');
  /* a stack already computing in its memory keeps its place */
  const gIn = Object.assign({}, A.TODAY, { where: 'in' });
  assert.deepEqual(H(ex({ tier: 'oxide', route: 'mono' }, gIn), 'mind'), H(ex({}, gIn), 'mind'));
});

test('a silicon tier built in place above the wiring is refused, and the carry says why: its 1,050 °C against the back end\'s 400 °C', () => {
  const R = ex({ tier: 'si', route: 'mono' });
  assert.deepEqual(R.refused, { rung: 'block', part: 'memory', mat: 'si', route: 'mono', why: 'heat', make: 1050, limit: 400 });
  assert.equal(R.broken, null, 'the rest of the stack still stands');
  for (const r of D.RUNGS) assert.deepEqual(H(R, r), H(P.X0, r), r + ': carried as without the tier');
  assert.equal(R.rungs.machine.more.stack.refused[0].why, 'heat');
  /* bonded on instead, silicon memory goes: made on its own wafer */
  assert.equal(ex({ tier: 'si', route: 'bond' }).refused, undefined);
  assert.equal(ex({ tier: 'graphene', route: 'mono' }).refused.why, 'off');
});

test('the MoS2 prototype\'s cases come out of the engine (docs/prototypes/ripple-mos2, 30 November 2026)', () => {
  const X = P.X0, swap = ex({ mat: 'mos2' }), up = ex({ tier: 'mos2', route: 'mono' }), inn = ex({ tier: 'mos2', route: 'mono' }, Object.assign({}, A.TODAY, { where: 'in' }));
  /* today: 731 MHz, 13.4 pJ with memory, 82 W/cm², 425 k answers a second, 97 nJ an answer */
  for (const x of [[H(X, 'chip').clock, 731e6], [H(X, 'machine').energy, 13.4e-12], [H(X, 'machine').heat, 82], [H(X, 'mind').aps, 425e3], [H(X, 'mind').energy, 97e-9]]) assert.ok(near(x), 'today ' + x);
  /* as a swap, worse at every rung: 30 MHz, 2.3 pJ an instruction, 15.1 pJ with memory, 27 k answers, 105 nJ */
  for (const x of [[H(swap, 'chip').clock, 30e6], [H(swap, 'chip').energy, 2.3e-12], [H(swap, 'machine').energy, 15.1e-12], [H(swap, 'mind').aps, 27e3], [H(swap, 'mind').energy, 105e-9]]) assert.ok(near(x), 'swap ' + x);
  /* above the wiring as memory near the logic: 9.1 pJ, 127 W/cm², 659 k answers, 66 nJ (32% less) */
  for (const x of [[H(up, 'machine').energy, 9.1e-12], [H(up, 'machine').heat, 127], [H(up, 'mind').aps, 659e3], [H(up, 'mind').energy, 66e-9]]) assert.ok(near(x), 'above ' + x);
  assert.ok(near([1 - H(up, 'mind').energy / H(X, 'mind').energy, 0.32]), 'about 32% less energy an answer');
  /* with the sums in that memory: 8.4 pJ, 61 nJ (38% less). The prototype's 4.8 pJ and 34 nJ (65% less) used the guessed
     factor 3 for computing in the memory; since season 3 (#700) it runs on what was measured, IBM Hermes's 1.63 */
  for (const x of [[H(inn, 'machine').energy, 8.4e-12], [H(inn, 'mind').energy, 61e-9]]) assert.ok(near(x), 'in ' + x);
});

/* ---- heat: average and hotspot (#695); wire metal and backside power (#696) ---- */
test('average and hotspot: today\'s example is unchanged at the lidded plate, and a better cooler lets the machine run faster', () => {
  const X = ex({}), V1 = ex({ V: 1 }), pk = V1.rungs.machine.more.pack;
  assert.equal(X.rungs.machine.more.pack.sink, 'plate'); assert.equal(X.rungs.machine.more.pack.heatBy, 'average', 'today the average binds first, or ties');
  assert.ok(Math.abs(pk.pace - 0.59) < 0.01 && pk.by === 'heat', 'at 1 V the plate still holds it at 59%');
  assert.ok(Math.abs(pk.hot / V1.rungs.machine.hands.heat - 4.6) < 1e-12 && pk.hotLimit === pk.limit * 4.6, 'hotspots at 4.6 times the average, the plate takes them alike');
  const up = ['single', 'twophase', 'direct'].map(sink => ex({ V: 1, sink }).rungs.machine);
  assert.ok(up[0].more.pack.pace > pk.pace && up[1].more.pack.pace === 1 && up[2].more.pack.pace === 1, 'a better plate, two-phase, water on the silicon: faster, then full pace');
  assert.equal(up[2].more.pack.heatBy, 'hotspot', 'on the silicon, the hotspots are what it would meet first (1,460 against 4.6 times 320)');
  for (const m of up) assert.equal(m.hands.heat, V1.rungs.machine.hands.heat, 'a cooler changes what is shed, not what is made');
});

test('wire metal: cutting capacitance lowers the gate\'s energy and moving share, cutting resistance only its delay', () => {
  const g0 = H(ex({}), 'gate'), gap = H(ex({ metal: 'rugap' }), 'gate'), liner = H(ex({ metal: 'ruco' }), 'gate');
  assert.ok(gap.moving < g0.moving && gap.energy < g0.energy && gap.delay < g0.delay, 'ruthenium with air gaps: less moving, less energy, a little faster');
  assert.equal(liner.energy, g0.energy); assert.equal(liner.moving, g0.moving); assert.ok(liner.delay < g0.delay, 'a thinner liner: faster only');
  const d = m => H(ex({ metal: m }), 'gate').delay / g0.delay;
  assert.ok(d('ruvia') < d('mo') && d('mo') < d('ruco') && d('ruco') < 1, 'more resistance cut, more delay saved');
  assert.ok(1 - d('ruvia') < 0.2, 'a 60% cut on one layer is far less at the gate: the wire is a part of its delay');
  assert.ok(1 - H(ex({ metal: 'rugap' }), 'chip').clock / H(ex({}), 'chip').clock < 0, 'and the chip runs faster for it');
  assert.ok(GUESSES['gate-wire'], 'the wire share it rests on stays a guess');
});

test('backside power at the chip: faster and denser, and hotter hotspots, in one carry', () => {
  const X = ex({}), B = ex({ power: 'back' }), c0 = H(X, 'chip'), c1 = H(B, 'chip');
  assert.ok(Math.abs(c1.clock / c0.clock - 1.08) < 1e-9, 'its clock: the claimed 8% (the cautious end)');
  assert.ok(Math.abs(c1.area / c0.area - 1 / 1.07) < 1e-9, 'its area: 7% denser');
  assert.ok(c1.cost > c0.cost, 'its wafer costs more (a guess)');
  assert.equal(B.rungs.chip.fid.status, 'guess', 'so the chip is marked a guess');
  assert.ok(c1.heat > c0.heat, 'the same energy faster on less silicon: more heat a cm²');
  const p0 = X.rungs.machine.more.pack, p1 = B.rungs.machine.more.pack;
  assert.ok(p1.hot / B.rungs.machine.hands.heat > p0.hot / X.rungs.machine.hands.heat, 'its hotspots run hotter against its average (imec\'s +14 °C)');
  assert.ok(Math.abs(p1.hot / B.rungs.machine.hands.heat / 4.6 - 89 / 75) < 1e-9, 'by the entry\'s own number: 89/75');
  assert.ok(H(B, 'machine').ips > H(X, 'machine').ips, 'today\'s one die sheds it all, so the faster clock reaches the machine');
  /* at 1 V the plate already holds the machine back: its hotspots now bind first, and it runs slower than with power from the front */
  const V0 = ex({ V: 1 }).rungs.machine.more.pack, V1 = ex({ V: 1, power: 'back' }).rungs.machine.more.pack;
  assert.equal(V1.heatBy, 'hotspot'); assert.ok(V1.pace < V0.pace, 'hot hotspots: a slower pace under the same plate');
  for (const r of ['atom', 'switch', 'gate', 'block']) assert.deepEqual(H(B, r), H(X, r), r + ': unchanged below the chip');
});

/* ---- memory devices and a placement curve (#697) ---- */
test('memory devices: a tier above the logic holds one, judged for where it is made, its wear and its heat', () => {
  const at = f => ex(Object.assign({ tier: 'oxide', route: 'mono' }, f));
  const sot = at({ cell: 'sot' });
  assert.equal(sot.refused, undefined, 'SOT-MRAM built in place above the wiring carries: 10^12 writes outlast five years as working memory');
  assert.ok(sot.rungs.block.more.tier.ok && sot.rungs.block.more.tier.device.entry === 'sot-mram');
  /* the endurance refusal, as switch.js refuses graphene that never turns off */
  const stt = at({ cell: 'stt' });
  assert.equal(stt.refused.why, 'wear', 'STT-MRAM as a cache wears out');
  assert.ok(stt.refused.cycles === 1e6 && stt.refused.life < 3600, 'its 10^6 writes last under an hour at a thousand a second');
  assert.deepEqual(H(stt, 'machine'), H(ex({}), 'machine'), 'refused, it is left out: the machine is today\'s');
  assert.equal(at({ cell: 'igzo' }).refused.why, 'wear', 'the IGZO cell: 10^11 writes, about three years, short of five');
  assert.equal(at({ cell: 'pcm' }).refused.why, 'unknown', 'no source gives phase-change memory\'s writes: never let through');
  assert.equal(at({ cell: 'sram' }).refused.why, 'stage', 'SRAM is made in the crystal: not above the wiring');
  assert.equal(ex({ tier: 'si', cell: 'sram' }).refused, undefined, 'bonded on, it can be');
  assert.equal(at({ cell: 'dram' }).refused.why, 'stage', '4F² DRAM needs its periphery bonded under it');
  const D = Z.deviceOf('stt', 'mono', 'store');
  assert.ok(D.ok, 'kept as a store, written seldom, STT-MRAM is fine (its 20 years at 150 °C)');
  assert.ok(Z.deviceOf('stt').tmax === 150 && Z.deviceOf('pcm', 'mono', 'store').tmax === 165, 'and its heat is checked against the chip\'s limit');
  assert.equal(at({ cell: 'gain' }).refused, undefined, 'the default, a gain cell of the tier\'s own switches, as before');
  assert.deepEqual(at({ cell: 'gain' }).rungs, at({}).rungs);
});

test('memory closer: the machine moves less and its hotspots run hotter, in one carry; the curve has its anchors', () => {
  const X = ex({}), T = ex({ tier: 'oxide', route: 'mono', cell: 'sot' }), p0 = X.rungs.machine.more.pack, p1 = T.rungs.machine.more.pack;
  assert.ok(H(T, 'machine').moving < H(X, 'machine').moving, 'memory on a tier: less of the machine\'s energy moves data');
  assert.ok(p1.hot / H(T, 'machine').heat > p0.hot / H(X, 'machine').heat, 'and the tier in the heat\'s path makes its hotspots hotter');
  assert.ok(p1.hot > p0.hot, 'hotter hotspots in W a cm²');
  assert.ok(Z.memOver(9) > 1 && Z.memOver(20) > Z.memOver(9), 'microbumps in the path, hotter still');
  /* the placement curve: 7 pJ a bit across a standard 6.5 mm channel (within 12% of ETH's independent 6.24 to 6.73), the
     array alone close by, Marvell's 1.5 mm between */
  const far = Z.placeOf(Z.CHANNEL), custom = Z.placeOf(Z.CUSTOM), on = Z.placeOf(0);
  assert.equal(far.pj, Z.MEM_BESIDE); assert.equal(on.pj, Z.MEM_CORE);
  assert.ok(Z.MEM_BESIDE / 6.73 - 1 < 0.12 && Z.MEM_BESIDE / 6.24 - 1 < 0.13, 'MEM_BESIDE sits by the independent model');
  assert.ok(custom.pj < far.pj && custom.pj > on.pj && custom.over === 1 && far.over === 1, 'a shorter channel, less energy, no heat on the logic');
  assert.ok(on.over > 1, 'on top: in the logic\'s heat');
  assert.ok(FACTS.has(Z.FACTS.besideModel) && FACTS.has(Z.FACTS.besideClaim) && FACTS.has(Z.FACTS.channel), 'the anchor, the claim and the channel are facts');
});

/* ---- the memory beside the chip (#1164) ---- */
test('the memory beside the chip: sums inside it on their measured side, a claim counted only when the claims are, refused once the memory sits on the logic', () => {
  const X = ex({}), Pm = ex({ mem: 'pim' }), m = Pm.rungs.machine.more.mem;
  assert.equal(D.EXAMPLE.mem, 'hbm'); assert.ok(D.FINE_OF.machine.includes('mem')); assert.deepEqual(D.CHOICES.mem, ['hbm', 'pim', 'zhbm']);
  assert.equal(P.normalFine({}).mem, 'hbm', 'an old saved state with no mem reads today\'s HBM'); assert.equal(P.normalFine({ mem: 'hmc' }).mem, 'hbm');
  assert.equal(X.rungs.machine.more.mem, null, 'today\'s HBM: nothing applied');
  assert.ok(Math.abs(H(Pm, 'machine').energy / H(X, 'machine').energy - 0.38) < 1e-12, 'its machine energy: the measured 62% less (hbm-pim)');
  assert.ok(Math.abs(H(Pm, 'machine').power / H(Pm, 'machine').ips - H(Pm, 'machine').energy) < 1e-24, 'its power follows its energy');
  assert.ok(Math.abs(H(Pm, 'mind').energy / H(X, 'mind').energy - 0.38) < 1e-9, 'and the mind\'s energy an answer with it: the whole energy of the workload');
  assert.equal(H(Pm, 'mind').right, H(X, 'mind').right, 'as often right');
  assert.equal(Pm.rungs.machine.fid.status, 'guess', 'one workload: the machine is marked a guess');
  assert.deepEqual([m.entry, m.refused, m.applied], ['hbm-pim', null, ['machine.energy', 'machine.fetch']]);
  for (const r of ['atom', 'switch', 'gate', 'block', 'chip']) assert.deepEqual(H(Pm, r), H(X, r), r + ': unchanged below the machine');
  /* refused while the memory already sits on the logic: a tier made on it, or computing near or in it */
  for (const [f, g] of [[{ tier: 'mos2' }, A.TODAY], [{}, Object.assign({}, A.TODAY, { where: 'near' })], [{}, Object.assign({}, A.TODAY, { where: 'in' })]]) {
    const R0 = ex(f, g), R1 = ex(Object.assign({ mem: 'pim' }, f), g);
    assert.equal(R1.rungs.machine.more.mem.refused, 'placed', JSON.stringify(f) + ' ' + g.where);
    assert.deepEqual(H(R1, 'machine'), H(R0, 'machine'), 'refused: unchanged'); assert.deepEqual(H(R1, 'mind'), H(R0, 'mind'));
  }
  /* a tier the engine refuses leaves the memory beside the chip: there it applies */
  assert.equal(ex({ tier: 'si', route: 'mono', mem: 'pim' }).rungs.machine.more.mem.refused, null);
  /* memory bonded on: a claim, nothing moves on the verdict; it stands beside, counted only when the claims are */
  const Zb = ex({ mem: 'zhbm' }), z = Zb.rungs.machine.more.mem;
  assert.deepEqual(H(Zb, 'machine'), H(X, 'machine')); assert.deepEqual(H(Zb, 'mind'), H(X, 'mind'));
  assert.equal(Zb.rungs.machine.fid.status, X.rungs.machine.fid.status, 'nothing counted, nothing marked');
  assert.deepEqual(z.beside, [{ at: 'machine.fetch', value: 1 / 3, fact: 'mem-zhbm' }], 'its claim stands beside');
  const Zc = P.carry(P.stackOf(A.TODAY, { mem: 'zhbm' }), { claims: true });
  assert.ok(Math.abs(H(Zc, 'machine').fetch / H(X, 'machine').fetch - 1 / 3) < 1e-12 && H(Zc, 'mind').energy < H(X, 'mind').energy, 'counted with the claims: each fetch a third');
  assert.deepEqual(Zc.rungs.machine.more.mem.beside, []);
  assert.deepEqual(P.carry(P.stackOf(A.TODAY, {}), { claims: true }), X, 'with nothing claimed, counting the claims changes nothing');
});

/* ---- the bond route at the machine (#698) ---- */
test('the bond route reaches the machine: wafers joined at 0.2 µm, more links and fewer whole stacks; the chip below unchanged', () => {
  const g = Object.assign({}, A.TODAY, { shape: 'stack', where: 'near' }), M = f => P.carry(P.stackOf(g, Object.assign({ sink: 'silicon' }, f))).rungs;
  const d = M({ pitch: 1 }), w = M({ pitch: 0.2 }), ex9 = M({});
  assert.equal(ex9.machine.more.pack.bond, 'd2w', 'today\'s: die-to-wafer');
  assert.equal(w.machine.more.pack.bond, 'w2w');
  assert.ok(w.machine.more.pack.links > d.machine.more.pack.links, 'wafer-to-wafer wins on links');
  assert.ok(w.machine.more.pack.whole < d.machine.more.pack.whole, 'and loses on whole stacks: ' + w.machine.more.pack.whole.toFixed(2) + ' against ' + d.machine.more.pack.whole.toFixed(2));
  assert.deepEqual(w.chip.hands, d.chip.hands, 'a machine setting changes nothing beneath it');
  assert.equal(P.X0.rungs.machine.more.pack.whole, P.X0.rungs.chip.hands.yield, 'one die: nothing joined, its stack as whole as the chip');
});

/* ---- number formats at the mind (#700) ---- */
test('the mind\'s number formats: their accuracy rules, their shared scale fetched, a direct cast to MXFP4 shown collapsed', async () => {
  const facts = JSON.parse((await import('node:fs')).readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts;
  const mind = f => P.carry(P.stackOf(A.TODAY, f)).rungs.mind;
  const today = mind({}), int4 = mind({ bits: 4 });
  assert.deepEqual(today.hands, P.X0.rungs.mind.hands, 'plain integers are today\'s');
  assert.equal(today.more.format, undefined, 'and name no format');
  const [mx8, mx6, mx4, nv4] = ['mxint8', 'mxfp6', 'mxfp4', 'nvfp4'].map(f => mind({ format: f }));
  assert.ok(Math.abs(mx8.hands.right - today.hands.right) < 1e-12, 'MXINT8 about full width');
  assert.ok(mx8.hands.energy > today.hands.energy, 'its shared scale is fetched too');
  assert.equal(mx6.more.bits, 6); assert.equal(mx6.more.after, 'finetune'); assert.ok(Math.abs(mx6.hands.right - today.hands.right) < 1e-12, 'MXFP6 about full width, once finetuned');
  assert.ok(mx4.more.collapsed && Math.abs(mx4.hands.right - 0.1) < 1e-3, 'MXFP4 cast directly collapses the small network to a guess');
  assert.ok(nv4.hands.right > int4.hands.right && !nv4.more.collapsed && nv4.more.after === 'recipe', 'NVFP4 about eight bits, with its recipe');
  assert.ok(nv4.more.weightBits > mx4.more.weightBits, 'a scale every 16 weights costs more than every 32');
  assert.ok(nv4.hands.energy < today.hands.energy, 'four bits: less to fetch and compute than eight');
  for (const f of Object.values(D.FORMATS).filter(x => x.fact)) assert.equal(facts.find(x => x.id === f.fact)?.kind, 'reported', f.fact + ': measured, in preprints');
  /* energy an answer at Google's two boundaries: the chips' and the whole system's (a claim) */
  assert.equal(today.more.boundary.chips, today.hands.energy);
  assert.ok(Math.abs(today.more.boundary.system / today.more.boundary.chips - 2.4) < 1e-12);
  assert.equal(facts.find(x => x.id === D.ANSWER_WH.fact)?.kind, 'claim');
});

/* the line's own moves (#824): a print route or a resist let go moves the copies' spread or the cost of a billion
   transistors, which MOVED (the rungs' contract) may not hold; madeMoves names them, both better lower */
test('a print route or a resist let go: what the line moved, scored and said better or worse', () => {
  const a = P.carry(P.stackOf()), hi = P.carry(P.stackOf(undefined, { print: 'high' })), dry = P.carry(P.stackOf(undefined, { resist: 'dry' }));
  const m = P.madeMoves(a, hi);
  assert.deepEqual(m.map(x => x.rung + '.' + x.field), ['chip.perBillion'], 'High-NA moves the price, not the spread');
  assert.equal(m[0].better, false); assert.ok(m[0].ratio > 1);
  const d = P.madeMoves(a, dry);
  assert.deepEqual(d.map(x => x.rung + '.' + x.field), ['switch.sigma'], 'dry resist moves the spread, not the price');
  assert.equal(d[0].better, true);
  assert.deepEqual(P.madeMoves(a, P.carry(P.stackOf(undefined, { print: 'single', resist: 'car' }))), [], 'today\'s chosen moves nothing');
  assert.deepEqual(P.normalFine({ print: 'nope', resist: 7 }).print, 'single');
});
