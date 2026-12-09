// The ledger credits a climb (#1236): a way of making (the factory row) and the flagship's machines (core, snn, cim)
// kept as climbs, each judged again by its row's own engine from its setting alone (src/engines/ledger.js climbsAt,
// fabway.js climbOf, speclevels.js climbOf); the field's best and the credit read from the entries alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './ledger.setup.mjs';
import { collect } from '../scripts/ledger.mjs';
import { settle, checkEntry, draft, fileOf, tryEntry, climbsAt, climbWould, climbPlanOk, CLIMBS, CLIMB_CREDIT } from '../src/engines/ledger.js';
import { wayOf, climbOf as wayClimb, judged } from '../src/engines/fabway.js';
import * as SL from '../src/engines/speclevels.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const climb = (thing, plan, by = 'Ada', day = '2026-12-10', o = {}) => draft(Object.assign({ kind: 'try', climb: thing, plan, by, made: 'person', words: '' }, o), by + ' climb ' + thing, day);
const way = w => wayOf(w);
const XRAY = way({ product: 'ai', print: 'xray' }), FEW = way({ product: 'ai', lot: 5 }), TODAY = way({}), DUV = way({ product: 'ai', print: 'duv' });

test('the climbs\' rows, and a climb in the form fileOf writes, kept by the replay as an attempt', () => {
  assert.deepEqual(CLIMBS, ['fab', 'core', 'snn', 'cim']);
  const e = climb('fab', XRAY), W = settle(collect());
  const back = JSON.parse(fileOf(e).text);
  assert.equal(back.climb, 'fab'); assert.deepEqual(back.plan, XRAY);
  assert.equal(fileOf(Object.assign({ id: e.id }, back)).text, fileOf(e).text, 'the file reads back as it was written');
  assert.deepEqual(checkEntry(e, W), { ok: true, facts: {} });
  assert.equal(tryEntry(e).ok, true);
  const W1 = settle(collect().concat([e]));
  assert.deepEqual(W1.climbs.fab, [e.id]);
  assert.equal(W1.byId[e.id].state, 'stands');
  assert.ok(EN['ledger.state.stands']);
});

test('a climb is refused with another attempt\'s fields, an unknown row, a setting out of form, or the same setting again', () => {
  const W = settle(collect()), no = e => checkEntry(e, W).reason;
  assert.equal(no(climb('fab', XRAY, 'Ada', '2026-12-10', { sw: 'si/fin/mos' })), 'fields');
  assert.equal(no(climb('fab', XRAY, 'Ada', '2026-12-10', { machine: 'phone' })), 'fields');
  assert.equal(no(climb('stack', XRAY)), 'climb');
  assert.equal(no(climb('constructor', XRAY)), 'climb');
  for (const bad of [null, [], {}, { product: '<b>' }, { product: 'x'.repeat(13) }, { tools: { litho: 1.5 } }, { tools: { 'Li-tho': 2 } }, { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9, j: 10, k: 11, l: 12, m: 13 }])
    assert.equal(no(climb('fab', bad)), 'climbPlan', JSON.stringify(bad));
  assert.equal(climbPlanOk(XRAY), true);
  assert.equal(climbPlanOk({ th: 16, kf: 1, kb: 3, bits: 3 }), true);
  const a = climb('fab', XRAY), b = climb('fab', Object.fromEntries(Object.entries(XRAY).reverse()), 'Bea');
  const W2 = settle(collect().concat([a, b]));
  assert.equal(W2.refused.find(x => x.id === b.id).reason, 'same', 'the same way written in another order is the same');
  for (const r of ['climb', 'climbPlan']) assert.ok(EN['ledger.no.' + r], r + ' has words');
});

test('old entries replay unchanged beside a climb', () => {
  const L = collect(), before = settle(L), after = settle(L.concat([climb('fab', XRAY), climb('cim', { n: 1, g: 8, th: 48 })])), state = W => W.entries.map(e => [e.id, e.state, JSON.stringify(e.facts)]);
  assert.deepEqual(state(after).filter(([id]) => before.byId[id]), state(before));
  assert.deepEqual(after.refused.map(e => e.id), before.refused.map(e => e.id));
  assert.equal(Object.keys(before.climbs).length, 0, 'no climb is kept yet');
});

test('the factory row\'s climbs: judged again from the way alone; today\'s line is the bar; a climb that beats the field is credited', () => {
  assert.equal(wayClimb(TODAY).today, true);
  assert.equal(wayClimb(Object.assign({}, TODAY, { lot: 3, wafer: 'half' })), null, 'a way the engine would read otherwise is not read');
  assert.equal(wayClimb(Object.assign({}, XRAY, { tools: { litho: 0 } })), null);
  assert.equal(wayClimb(Object.assign({}, XRAY, { colour: 'red' })), null);
  const jx = wayClimb(XRAY);
  assert.equal(jx.height, judged(XRAY).c.passed.length);
  assert.equal(jx.height, CLIMB_CREDIT, 'X-rays clear Engineering, and no real line can judge them yet');
  const E = [climb('fab', TODAY, 'Today'), climb('fab', XRAY, 'Ada'), climb('fab', DUV, 'Bea'), climb('fab', FEW, 'Cy'), climb('fab', Object.assign({}, XRAY, { lot: 24 }), 'Dee', '2026-12-11')];
  const W = settle(collect().concat(E)), C = climbsAt(W, 'fab', wayClimb), by = Object.fromEntries(C.all.map(a => [a.by, a]));
  assert.equal(by.Today.state, 'bar'); assert.equal(by.Today.credited, false);
  assert.equal(by.Ada.credited, true, 'the first climb past Engineering is credited');
  /* the rest, by the engine's own judgement: credited exactly when nothing kept before it climbs higher, or as high and no worse on both counts */
  const field = C.all.filter(a => a.state !== 'bar');
  for (const a of field) {
    const before = field.filter(o => o.n < a.n), beats = o => o.j.height > a.j.height || (o.j.height === a.j.height && o.j.axes[0][0] >= a.j.axes[0][0] && o.j.axes[1][0] <= a.j.axes[1][0]);
    assert.equal(a.credited, a.j.height >= CLIMB_CREDIT && !before.some(beats), a.by);
  }
  assert.ok(C.best && C.best.j.height === Math.max(...field.map(a => a.j.height)), 'the field\'s best climbs highest');
  assert.equal(by.Cy.j.height, 4, 'five wafers together on today\'s scanners: a real line runs it, so Exact judges it');
  assert.equal(C.best.by, 'Cy');
  /* where a way would stand, kept now */
  const w = climbWould(W, 'fab', wayClimb, XRAY);
  assert.equal(w.state, 'same'); assert.equal(w.same.by, 'Ada');
  const w2 = climbWould(W, 'fab', wayClimb, way({ product: 'ai', print: 'stamp' }));
  assert.equal(w2.credited, false); assert.ok(w2.beatenBy, 'a lower climb is beaten by the field\'s best');
});

test('the flagship\'s machines\' climbs: Engineering is the challenge on your setting; Exact the core\'s real tool; Ensemble the frontier', () => {
  const W = settle(collect());
  const pass = SL.settingsOf('cim').find(p => SL.challengeOf('cim', p).passes), fail = SL.settingsOf('cim').find(p => !SL.challengeOf('cim', p).passes);
  const jp = SL.climbOf('cim', pass, W), jf = SL.climbOf('cim', fail, W);
  assert.deepEqual([jp.height, jp.at, jp.verdict, jp.next], [3, 'engineering', 'open', 'exact'], 'no real tool runs compute in memory: Exact is the frontier');
  assert.equal(jf.height, 2); assert.equal(jf.verdict, 'no');
  assert.equal(SL.climbOf('cim', Object.assign({}, pass, { n: 3 }), W), null, 'a setting off the challenge\'s grid is not read');
  assert.equal(SL.climbOf('cim', Object.assign({}, pass, { x: 1 }), W), null);
  const core = SL.settingsOf('core').find(p => SL.challengeOf('core', p).passes), jc = SL.climbOf('core', core, W);
  assert.equal(jc.height, SL.coreExact(W).state === 'checked' ? 4 : 3, 'the core climbs to Exact where a real tool checked its ALU');
  assert.notEqual(jc.verdict, 'yes', 'Ensemble\'s copies run the harness\'s setting, never yours');
  const E = [climb('cim', fail, 'Ada'), climb('cim', pass, 'Bea'), climb('cim', pass, 'Cy', '2026-12-11')];
  const W1 = settle(collect().concat(E)), C = climbsAt(W1, 'cim', p => SL.climbOf('cim', p, W1));
  assert.equal(W1.refused.find(x => x.id === E[2].id).reason, 'same');
  assert.deepEqual(C.all.map(a => [a.by, a.credited]), [['Ada', false], ['Bea', true]]);
  assert.equal(C.best.by, 'Bea');
  assert.deepEqual(C.best.j.axes.map(a => a[1]), ['lower', 'lower'], 'energy and delay, the trade the person chooses');
});
