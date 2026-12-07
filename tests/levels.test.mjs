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
import { focusOf, addressOf, RUNGS } from '../src/engines/focus.js';
import { whereOf, stepsOf } from '../src/engines/way.js';
import { challengeOf } from '../src/v2/loop.js';
import { WORLDS } from '../src/data/weave.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const FOCUS = readFileSync(new URL('../src/engines/focus.js', import.meta.url), 'utf8');
/* the views src/engines/focus.js reads by name (focusOf's `k === '<view>'`), and its reading pages */
const DECLARED = new Set([...FOCUS.matchAll(/\bk === '(\w+)'/g)].map(m => m[1])
  .concat(JSON.parse(/const READING = (\[[^\]]*\])/.exec(FOCUS)[1].replace(/'/g, '"'))));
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
  /* a cell with no place says so: the fab's Ensemble stays null until a view is built (#895); the transistor's
     row is whole since Intuition's model and what you set there are the level view's toy (#876, #1009) */
  assert.ok(PART_IDS.every(p => cellOf('fab', 'ensemble', p).open));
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
  assert.equal(moveLevel({ thing: 'atom', level: 'intuition', part: 'model' }, 'exact'), null);
  assert.equal(moveLevel({ thing: 'fab', level: 'intuition', part: 'colour' }, 'exact'), null);
  assert.equal(moveLevel(null, 'exact'), null);
  assert.equal(cellOf('toString', 'exact', 'model'), null);
});

/* the dive is an Intuition view (#877): at the gate, the block and the chip its every part is the dive (a lens's rough toy
   model and its control too), and the Level move to Engineering lands on Your stack's rung, the same thing, where the
   exact figures are; the other levels draw none of them yet */
test('the dive\'s gate, block and chip: Intuition on the dive, Engineering on Your stack\'s rung', () => {
  for (const x of ['gate', 'block', 'chip']) {
    assert.ok(THING_IDS.includes(x), x);
    for (const p of PART_IDS) {
      assert.equal(cellOf(x, 'intuition', p).address, '#/dive/' + x);
      assert.equal(moveLevel({ thing: x, level: 'intuition', part: p }, 'engineering').address, '#/stack/' + x);
    }
    for (const l of ['principle', 'exact', 'ensemble']) assert.ok(PART_IDS.every(p => cellOf(x, l, p).open), x + ' at ' + l);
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

test('a view near a level is real, and no cell of the grid', () => {
  for (const x of THING_IDS) for (const [l, list] of Object.entries(NEAR[x] || {})) {
    assert.ok(LEVEL_IDS.includes(l), x + ': ' + l);
    for (const a of list) { assert.equal(addressOf(focusOf(a)), a, a); assert.ok(!ADDRESSES.includes(a), a + ' is a cell, not a neighbour'); }
  }
  assert.ok(NEAR.transistor.principle.includes('#/hold/leak'));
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
