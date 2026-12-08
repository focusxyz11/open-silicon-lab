/* Levels × parts (src/data/levels.js, src/engines/levels.js, docs/ONE-WORLD.md §4, #980): five levels by five parts
   for each thing; the Level move keeps the thing and the part; the judge an idea climbs stops at the first level that
   says no, and an idea with no real tool at Engineering; every cell names a real address of src/engines/focus.js, or
   says it has none. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS, LEVEL_IDS, PARTS, PART_IDS, THINGS, THING_IDS, CELLS, SITUATIONS, NEAR, THING_AT, levelAddress } from '../src/data/levels.js';
import { cellOf, moveLevel, climb, levelBySituation } from '../src/engines/levels.js';
import { focusOf, addressOf, RUNGS, ROUTES } from '../src/engines/focus.js';
import { whereOf, stepsOf, ENSEMBLE_AT, ENSEMBLE_ALL, ensembleOf } from '../src/engines/way.js';
import { challengeOf } from '../src/v2/loop.js';
import { WORLDS } from '../src/data/weave.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const FOCUS = readFileSync(new URL('../src/engines/focus.js', import.meta.url), 'utf8');
/* the views src/engines/focus.js reads by name (focusOf's `k === '<view>'`), its reading pages, and the views its routes
   name (parts acting together, #/together/<level>, is the ensemble route's) */
const DECLARED = new Set([...FOCUS.matchAll(/\bk === '(\w+)'/g)].map(m => m[1])
  .concat(JSON.parse(/const READING = (\[[^\]]*\])/.exec(FOCUS)[1].replace(/'/g, '"')))
  .concat(Object.values(ROUTES).flatMap(R => R.views || [])));
const ADDRESSES = THING_IDS.flatMap(x => LEVEL_IDS.flatMap(l => PART_IDS.map(p => CELLS[x][l][p]))).filter(a => a != null);

test('five levels in the order an idea climbs, five parts, each with its words', () => {
  assert.deepEqual(LEVEL_IDS, ['principle', 'intuition', 'engineering', 'exact', 'ensemble']);
  assert.deepEqual(PART_IDS, ['looks', 'concept', 'mechanism', 'model', 'set']);
  for (const L of LEVELS) for (const k of ['name', 'goal', 'gives', 'judge']) assert.ok(L[k] in EN, L.id + ': ' + L[k] + ' is not a word in src/i18n/en/');
  for (const P of PARTS) assert.ok(P.name in EN, P.id + ': ' + P.name);
  for (const X of THINGS) assert.ok(X.name in EN, X.id + ': ' + X.name);
  for (const L of LEVELS) assert.match(EN[L.judge], /\?$/, L.id + "'s judge asks a question");
});

test('the transistor and the fab: every level holds the same five parts, each an address or null', () => {
  assert.deepEqual(Object.keys(CELLS).sort(), THING_IDS.slice().sort());
  assert.ok(THING_IDS.includes('transistor') && THING_IDS.includes('fab'));
  for (const x of THING_IDS) {
    assert.deepEqual(Object.keys(CELLS[x]), LEVEL_IDS, x);
    for (const l of LEVEL_IDS) {
      assert.deepEqual(Object.keys(CELLS[x][l]), PART_IDS, x + ' at ' + l);
      for (const p of PART_IDS) { const a = CELLS[x][l][p]; assert.ok(a === null || (typeof a === 'string' && a.startsWith('#/')), x + '/' + l + '/' + p + ': ' + a); }
    }
  }
  /* a cell with no place says so: the fab's row is drawn at every level (#895); the transistor's row is whole since
     Intuition's model and what you set there are the level view's toy (#876, #1009) */
  assert.deepEqual(LEVEL_IDS.flatMap(l => PART_IDS.filter(p => cellOf('fab', l, p).open).map(p => l + '.' + p)), []);
  assert.deepEqual(LEVEL_IDS.flatMap(l => PART_IDS.filter(p => cellOf('transistor', l, p).open).map(p => l + '.' + p)), []);
  assert.equal(cellOf('transistor', 'intuition', 'model').address, '#/level/transistor/intuition/model');
  assert.equal(cellOf('transistor', 'engineering', 'model').address, '#/do/transistor');
  assert.equal(cellOf('transistor', 'engineering', 'model').open, false);
});

test('every address in CELLS is a declared route of src/engines/focus.js, and real', () => {
  assert.ok(ADDRESSES.length > 0);
  const journey = WORLDS.find(w => w.id === 'journey').depths, depthsOf = id => (WORLDS.find(w => w.id === id) || { depths: [] }).depths;
  for (const a of ADDRESSES) {
    const f = focusOf(a), v = f.camera.view, W = whereOf(a);
    assert.ok(DECLARED.has(a.replace(/^#\//, '').split(/[/?]/)[0]), a + ': no view focus.js declares');
    assert.equal(addressOf(f), a, a + ' does not read back unchanged');
    if (v === 'hold') assert.ok('hd.card.' + f.thing + '.1' in EN, a + ': no block of Hold');
    else if (v === 'do') { assert.ok(challengeOf(f.thing), a + ': no challenge'); assert.ok(W.level, a + ': no level'); }
    else if (v === 'dive') assert.ok(depthsOf(W.world).includes(W.level), a + ': ' + W.level + ' is not a depth of the dive ' + W.world);
    else if (v === 'line') assert.ok(stepsOf('line').includes(W.level), a + ': no step of the line');
    else if (v === 'fab') assert.ok(journey.includes(W.step) && !f.camera.level, a + ': no station of the line');
    else if (v === 'stack') assert.ok(RUNGS.includes(W.level), a + ': no rung');
    /* parts acting together draws its own level, many at a time: the same rung as the address says */
    else if (v === 'together') assert.ok(ENSEMBLE_ALL.includes(W.level) && a === '#/together/' + W.level && f.rung === W.level, a + ': not a level parts acting together draws');
    /* the level view draws its own cell, and only its own: the thing, the level and the part of the address */
    else if (v === 'level') { const [, thing, level, part] = a.slice(2).split('/'); assert.equal(CELLS[thing][level][part], a, a + ': drawn as another cell'); assert.equal(levelAddress(thing, level, part), a); }
    else assert.fail(a + ': a view this test does not check yet (' + v + ')');
  }
});

test('the Level move keeps the thing and the part, for every pair of levels', () => {
  for (const thing of THING_IDS) for (const part of PART_IDS) for (const level of LEVEL_IDS) for (const to of LEVEL_IDS) {
    const c = moveLevel({ thing, level, part }, to);
    assert.deepEqual([c.thing, c.part, c.level], [thing, part, to], thing + '/' + part + ' ' + level + '→' + to);
    assert.equal(c.address, CELLS[thing][to][part]);
    assert.equal(c.open, CELLS[thing][to][part] == null);
  }
  /* never leaves the thing, never invents a level */
  assert.equal(moveLevel({ thing: 'transistor', level: 'intuition', part: 'model' }, 'real'), null);
  assert.equal(moveLevel({ thing: 'quark', level: 'intuition', part: 'model' }, 'exact'), null);
  assert.equal(moveLevel({ thing: 'fab', level: 'intuition', part: 'colour' }, 'exact'), null);
  assert.equal(moveLevel(null, 'exact'), null);
  assert.equal(cellOf('toString', 'exact', 'model'), null);
});

/* the dive is an Intuition view (#877): at the gate, the block and the chip its every part is the dive (a lens's rough toy
   model and its control too), and the Level move to Engineering lands on Your stack's rung, the same thing, where the
   exact figures are; the other levels draw none of them yet */
test('the dive\'s gate, block, chip and atom: Intuition on the dive, Engineering on Your stack\'s rung', () => {
  for (const x of ['gate', 'block', 'chip', 'atom']) {
    assert.ok(THING_IDS.includes(x), x);
    for (const p of PART_IDS) {
      assert.equal(cellOf(x, 'intuition', p).address, '#/dive/' + x);
      assert.equal(moveLevel({ thing: x, level: 'intuition', part: p }, 'engineering').address, '#/stack/' + x);
    }
    /* Ensemble is parts acting together where it draws that level (#1020), open elsewhere */
    for (const l of ['principle', 'exact'].concat(ENSEMBLE_AT.includes(x) ? [] : ['ensemble'])) assert.ok(PART_IDS.every(p => cellOf(x, l, p).open), x + ' at ' + l);
    assert.equal(THING_AT[x], x);
  }
  assert.equal(THING_AT.switch, 'transistor');
  for (const [lv, x] of Object.entries(THING_AT)) assert.ok(CELLS[x].intuition.looks.endsWith('/' + lv), lv + ': the dive at ' + lv + ' is ' + x + '\'s Intuition');
});

test('climb stops at the first level whose judge says no', () => {
  assert.deepEqual(climb({ principle: false }), { at: 'principle', verdict: 'no', passed: [] });
  assert.deepEqual(climb({ principle: true, intuition: true, engineering: false, exact: true }), { at: 'engineering', verdict: 'no', passed: ['principle', 'intuition'] });
  for (let i = 0; i < LEVEL_IDS.length; i++) {
    const v = Object.fromEntries(LEVEL_IDS.map((l, j) => [l, j !== i]));
    assert.equal(climb(v).at, LEVEL_IDS[i]); assert.equal(climb(v).verdict, 'no');
  }
  assert.deepEqual(climb(Object.fromEntries(LEVEL_IDS.map(l => [l, true]))), { at: 'ensemble', verdict: 'yes', passed: LEVEL_IDS });
});

test('an idea with no real tool yet stops honestly at Engineering, the empty step open', () => {
  const c = climb({ principle: true, intuition: true, engineering: true, exact: null, ensemble: true });
  assert.deepEqual(c, { at: 'engineering', verdict: 'open', next: 'exact', passed: ['principle', 'intuition', 'engineering'] });
  assert.deepEqual(climb({ principle: true, intuition: true, engineering: true }).at, 'engineering');
  assert.deepEqual(climb({}), { at: null, verdict: 'open', next: 'principle', passed: [] });
});

test('by situation: what the visitor is doing opens one cell', () => {
  assert.deepEqual(levelBySituation('challenge'), { level: 'engineering', part: 'model' });
  assert.deepEqual(levelBySituation('why'), { level: 'principle', part: 'concept' });
  assert.deepEqual(levelBySituation('show'), { level: 'intuition', part: 'mechanism' });
  assert.deepEqual(levelBySituation('check'), { level: 'exact', part: 'model' });
  assert.deepEqual(levelBySituation('all'), { level: 'ensemble', part: 'model' });
  assert.deepEqual(levelBySituation('stopped', { principle: true, intuition: false }), { level: 'intuition', part: 'concept' });
  /* nothing stopped it (still climbing, or open at a step with no judge): no level said no */
  assert.equal(levelBySituation('stopped', { principle: true, intuition: true, engineering: true }), null);
  assert.equal(levelBySituation('dance'), null);
  for (const [k, S] of Object.entries(SITUATIONS)) { assert.ok(S.level === null || LEVEL_IDS.includes(S.level), k); assert.ok(PART_IDS.includes(S.part), k); }
});

/* parts acting together is the Ensemble of the block and the atom (#1020, #849): every part, so the strip and its keys
   reach it from the dive and Your stack, and come back */
test('the chip\'s, the block\'s, the gate\'s and the atom\'s Ensemble is parts acting together, every part', () => {
  assert.deepEqual(ENSEMBLE_AT.slice().sort(), ['atom', 'block', 'chip', 'gate', 'switch']);
  /* the switch (#1022) is the transistor's row, whose Ensemble stays the level view's copies: p-bits are its neighbour */
  assert.equal(THING_AT.switch, 'transistor');
  assert.equal(cellOf('transistor', 'ensemble', 'looks').address, '#/level/transistor/ensemble/looks');
  assert.ok(NEAR.transistor.ensemble.includes('#/together/switch'));
  assert.equal(ensembleOf(whereOf('#/dive/switch')), '#/together/switch');
  for (const x of ENSEMBLE_AT.filter(x => x !== 'switch')) {
    for (const p of PART_IDS) {
      assert.equal(cellOf(x, 'ensemble', p).address, '#/together/' + x, x + '/' + p);
      for (const from of ['intuition', 'engineering']) assert.equal(moveLevel({ thing: x, level: from, part: p }, 'ensemble').address, '#/together/' + x);
      assert.equal(moveLevel({ thing: x, level: 'ensemble', part: p }, 'intuition').address, '#/dive/' + x, 'and back to the dive');
    }
    /* the door on the dive leads to the same cell */
    assert.equal(ensembleOf(whereOf('#/dive/' + x)), CELLS[x].ensemble.looks);
  }
  /* the chip joined (#1061): its cores sharing one job, every part */
  assert.ok(PART_IDS.every(p => cellOf('chip', 'ensemble', p).address === '#/together/chip'));
});

test('a view near a level is real, and no cell of the grid', () => {
  for (const x of THING_IDS) for (const [l, list] of Object.entries(NEAR[x] || {})) {
    assert.ok(LEVEL_IDS.includes(l), x + ': ' + l);
    for (const a of list) { assert.equal(addressOf(focusOf(a)), a, a); assert.ok(!ADDRESSES.includes(a), a + ' is a cell, not a neighbour'); }
  }
  assert.ok(NEAR.transistor.principle.includes('#/hold/leak'));
  /* Your stack's rungs that are no cell (#1007): the switch rung, and every rung of the grid turned to a face along the
     chip's life, near Engineering (the switch as made near Ensemble), each a rung of the stack */
  assert.deepEqual(NEAR.transistor.engineering, ['#/stack/switch', '#/stack/design/switch']);
  assert.ok(NEAR.transistor.ensemble.includes('#/stack/make/switch'));
  for (const x of ['gate', 'block', 'chip', 'atom']) assert.deepEqual(NEAR[x].engineering, ['#/stack/design/' + x, '#/stack/make/' + x], x);
  for (const x of THING_IDS) for (const list of Object.values(NEAR[x] || {})) for (const a of list.filter(a => a.startsWith('#/stack/'))) assert.ok(RUNGS.includes(whereOf(a).level), a + ': no rung');
});

/* three levels the level view draws (#876, src/engines/levelmodel.js; Intuition's toy: tests/levelmodel.test.mjs):
   each at its own fidelity, and they agree in direction where they should (Principle's floor under Exact's swing) */
import * as LM from '../src/engines/levelmodel.js';
import { swingLimit } from '../src/engines/switch.js';
const SKY = JSON.parse(readFileSync(new URL('../src/v2/levels/sky130.json', import.meta.url), 'utf8'));
const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));

test('Principle is the closed form: tenfold for every (kT/q)·ln 10', () => {
  const p = LM.principle(0.3, 300);
  assert.ok(Math.abs(p.S - swingLimit(300)) < 1e-12 && Math.abs(p.S - 59.5) < 0.1);
  assert.ok(Math.abs(Math.log10(p.ratio) - 300 / p.S) < 1e-9);
  assert.ok(LM.principle(0, 400).S > LM.principle(0, 300).S, 'heat makes it less steep');
});

test('Exact is SkyWater\'s kit as ngspice ran it, said with its figure in facts.json', () => {
  assert.equal(SKY.tool.name, 'ngspice'); assert.match(SKY.models.commit, /^f62031a/); assert.equal(SKY.models.device, 'sky130_fd_pr__nfet_01v8');
  const x = LM.exactOf(SKY, 'tt', 27, 1, 0.15), long = LM.exactOf(SKY, 'tt', 27, 1, 1);
  const said = FACT['sky130-nfet-ngspice'].value;
  for (const v of [Math.round(x.ion * 1e6), +(x.ioff * 1e12).toFixed(2), x.ss, long.ss]) assert.ok(said.includes(String(v)), v + ' is not in the fact: ' + said);
  /* every run of the grid is there, and no run is steeper than Principle's floor at its temperature */
  for (const c of SKY.corners) for (const T of SKY.T) for (const W of SKY.W) for (const L of SKY.L) {
    const r = LM.exactOf(SKY, c, T, W, L); assert.ok(r && r.curve.length === SKY.vg.length, c + T + W + L);
    assert.ok(r.ss >= swingLimit(T + 273.15) - 0.5, c + ' ' + T + ' °C: ' + r.ss + ' mV is steeper than the floor');
  }
  assert.ok(LM.exactOf(SKY, 'ff', 27, 1, 0.15).ion > x.ion && LM.exactOf(SKY, 'ss', 27, 1, 0.15).ion < x.ion, 'the fast corner is faster');
  assert.equal(LM.exactOf(SKY, 'tt', 30, 1, 0.15), null);
});

test('Ensemble: seeded, the worst decides, a higher voltage keeps more chips alive', () => {
  const o = Object.assign({}, LM.ENSEMBLE_START), a = LM.ensemble(SKY, o), b = LM.ensemble(SKY, o);
  assert.deepEqual(a.chips, b.chips, 'the same chips each time');
  assert.equal(a.chips.length, LM.CHIPS);
  assert.ok(LM.ensemble(SKY, Object.assign({}, o, { V: 1.4 })).alive >= a.alive);
  assert.ok(LM.ensemble(SKY, Object.assign({}, o, { copies: 1e3 })).alive >= a.alive, 'fewer copies, fewer worst cases');
  assert.ok(Math.abs(LM.avtOf(SKY) - 6.3) < 0.05, 'the spread is the fact\'s');
  assert.ok(!LM.passes(SKY, o) && LM.passes(SKY, Object.assign({}, o, { V: 1.8 })), 'the challenge is neither won at the start nor out of reach');
});

test('the climb: silicon clears every level, a switch with no real tool stops honestly at Engineering', () => {
  assert.equal(climb(LM.verdictsOf({ mat: 'si', shape: 'fin', mech: 'therm' }, SKY)).verdict, 'yes');
  /* a new way to switch on silicon beats the fin in the switch engine, and no real kit can run it yet */
  assert.deepEqual(climb(LM.verdictsOf({ mat: 'si', shape: 'gaa', mech: 'nc' }, SKY)), { at: 'engineering', verdict: 'open', next: 'exact', passed: ['principle', 'intuition', 'engineering'] });
  /* a flat silicon switch does not beat today's fin: the judge at Engineering says no */
  assert.equal(climb(LM.verdictsOf({ mat: 'si', shape: 'planar', mech: 'therm' }, SKY)).at, 'engineering');
  /* graphene never turns off: physics does not allow it as a switch */
  assert.deepEqual(climb(LM.verdictsOf({ mat: 'graphene', shape: 'sheet', mech: 'therm' }, SKY)).at, 'principle');
  /* without the runs there is no judge at Exact */
  assert.equal(LM.verdictsOf({ mat: 'si', shape: 'fin', mech: 'therm' }, null).exact, null);
});

/* the level strip on Your stack (#1007) and its steps to parts acting together (#1020), src/v2/levelstrip.js: a rung of
   the grid holds its cell, the part said in the tail kept; a rung that is no cell is near a level, ringed; a step goes
   over a level that shows nothing of the part yet, never onto it */
test('the strip on Your stack\'s rungs, and its steps over an open level to parts acting together', async () => {
  const S = await import('../src/v2/levelstrip.js');
  for (const x of ['gate', 'block', 'chip', 'atom']) {
    assert.deepEqual(S.heldAt('#/stack/' + x + '?version=far&lv=engineering.model'), { thing: x, level: 'engineering', part: 'model' }, x);
    assert.deepEqual(S.heldAt('#/stack/make/' + x + '?lv=engineering.set'), { thing: x, level: 'engineering', part: 'set', near: true }, x + ' as made');
  }
  assert.deepEqual(S.heldAt('#/stack/switch?lv=engineering.mechanism'), { thing: 'transistor', level: 'engineering', part: 'mechanism', near: true });
  assert.deepEqual(S.heldAt('#/stack/make/switch?lv=ensemble.looks'), { thing: 'transistor', level: 'ensemble', part: 'looks', near: true });
  /* Your stack whole, the field, a rung of no thing, and the ways in hold no cell and show no strip */
  for (const a of ['#/stack', '#/stack/field', '#/stack/machine', '#/stack/mind', '#/hold/leak', '#/line/print']) assert.equal(S.heldAt(a), null, a);
  /* from the switch rung, the transistor at every level, the part kept */
  assert.equal(S.hrefOf(moveLevel(S.heldAt('#/stack/switch?lv=engineering.mechanism'), 'exact')), '#/level/transistor/exact/mechanism');
  /* the block: the dive, Your stack's rung, then over the open Exact to parts acting together, and back */
  assert.equal(S.keyTo('#/dive/block?lv=intuition.model', 1), '#/stack/block?lv=engineering.model');
  assert.equal(S.keyTo('#/stack/block?lv=engineering.model', 1), '#/together/block?lv=ensemble.model');
  assert.equal(S.keyTo('#/together/atom?lv=ensemble.concept', -1), '#/stack/atom?lv=engineering.concept');
  assert.equal(S.keyTo('#/together/block?lv=ensemble.looks', 1), null, 'nothing above Ensemble');
  /* the gate: over the open Exact to parts acting together (#1021); the chip the same (#1061), and nothing under the
     dive */
  assert.equal(S.keyTo('#/stack/gate?lv=engineering.looks', 1), '#/together/gate?lv=ensemble.looks');
  assert.equal(S.keyTo('#/stack/chip?lv=engineering.looks', 1), '#/together/chip?lv=ensemble.looks');
  assert.equal(S.keyTo('#/dive/chip?lv=intuition.looks', -1), null);
  for (const x of THING_IDS) for (const l of LEVEL_IDS) for (const p of PART_IDS) for (const d of [-1, 1]) {
    const c = S.stepTo({ thing: x, level: l, part: p }, d); if (!c) continue;
    const i = LEVEL_IDS.indexOf(l), j = LEVEL_IDS.indexOf(c.level);
    assert.ok(Math.sign(j - i) === d && c.address === CELLS[x][c.level][p] && c.part === p && c.thing === x, x + ' ' + l + ' ' + p + ' ' + d);
    for (let k = i + d; k !== j; k += d) assert.equal(CELLS[x][LEVEL_IDS[k]][p], null, 'stepped over a level that shows the part');
  }
});
