/* The carry's links (#1199; #1187, decision 1): every figure one rung hands up to the next has one entry in
   src/data/fidelity.js LINKS, in the shape a guess takes (its mark, the engine it comes from, its unit and the range it
   holds in), and a figure carried outside its range is flagged in the carry's answer (src/engines/path.js outsideOf,
   carry().outside), never clamped. docs/PATH.md, "The links". */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/data/path.js';
import * as P from '../src/engines/path.js';
import * as A from '../src/engines/arch.js';
import * as SW from '../src/engines/switch.js';
import { LINKS, GUESSES, FIDS, ENGINES, rankOf } from '../src/data/fidelity.js';

const keyOf = (r, k) => r + '.' + k;
const inRange = (v, r) => v >= r[0] && v <= r[1];

test('every figure a rung hands up has one link: its unit (the carry\'s own), its range, its engine and its mark', () => {
  const fields = D.RUNGS.flatMap(r => D.HANDS[r].map(([k]) => keyOf(r, k)));
  assert.deepEqual(Object.keys(LINKS).sort(), fields.slice().sort(), 'one link for each field of HANDS, no more');
  for (const r of D.RUNGS) for (const [k, u] of D.HANDS[r]) {
    const L = LINKS[keyOf(r, k)], at = keyOf(r, k);
    assert.equal(L.unit, u, at + ': the unit HANDS gives it');
    assert.ok(FIDS.includes(L.f), at + ': a mark of FIDS');
    assert.ok(rankOf(L.f) <= rankOf(D.FID[r]), at + ': never marked above its rung (' + D.FID[r] + ')');
    assert.ok(ENGINES[L.by], at + ': ' + L.by + ' is an engine of ENGINES');
    if (u === 'yes') { assert.equal(L.range, null, at + ': a yes or no has no range'); continue; }
    assert.ok(Array.isArray(L.range) && L.range.length === 2 && L.range.every(Number.isFinite) && L.range[0] <= L.range[1], at + ': [least, most]');
    if (u === 'share' || u === 'p') assert.ok(L.range[0] >= 0 && L.range[1] <= 1, at + ': a share or a chance holds within nothing and all');
    if (u !== 'eV') assert.ok(L.range[0] >= 0, at + ': nothing carried below nothing');
  }
});

test('a link takes the shape a guess takes, and reads the guess it rests on rather than copying it', () => {
  const guessKeys = new Set(Object.keys(GUESSES['gate-wire']));
  for (const [id, L] of Object.entries(LINKS)) for (const k of ['f', 'by', 'range']) assert.ok(guessKeys.has(k) && k in L, id + ': ' + k);
  assert.equal(LINKS['gate.moving'].range, GUESSES['gate-wire'].range, 'the gate\'s wire share holds where the gate-wire guess does');
});

test('the atom\'s links hold every material of the switch engine and every material of your own', () => {
  const span = { gap: 'eg', electrons: 'me', holes: 'mh', traps: 'dit' };
  for (const [k, m] of Object.entries(span)) {
    const R = LINKS[keyOf('atom', k)].range;
    for (const M of SW.MATERIALS) if (M[m] != null) assert.ok(inRange(M[m], R), M.id + ' ' + k + ' ' + M[m]);
    assert.ok(inRange(SW.OWN_RANGE[m][0], R) && inRange(SW.OWN_RANGE[m][1], R), 'a material of your own: ' + k);
  }
});

test('the lab\'s example, and every one setting changed, carries inside every range', () => {
  assert.equal(P.X0.outside, undefined, 'today\'s example: ' + JSON.stringify(P.X0.outside));
  assert.deepEqual(P.outsideOf(P.X0), []);
  for (const [k, cs] of Object.entries(D.CHOICES)) for (const c of cs) {
    const R = P.carry(P.stackOf(A.TODAY, { [k]: c }));
    assert.equal(R.outside, undefined, k + ' ' + c + ': ' + JSON.stringify(R.outside));
  }
  for (const V of [0.2, 0.3, 0.5, 1]) assert.equal(P.carry(P.stackOf(A.TODAY, { V })).outside, undefined, V + ' V');
  /* every recipe of a carrier of charge, at the example's settings */
  for (const where of A.OPTIONS.where) for (const told of A.OPTIONS.told) for (const shape of A.OPTIONS.shape) {
    const R = P.carry(P.stackOf({ where, carrier: 'charge', told, shape }, {}));
    assert.equal(R.outside, undefined, [where, told, shape].join('/') + ': ' + JSON.stringify(R.outside));
  }
});

test('over the recipes, settings and what-ifs, every carried figure is inside its range or flagged, and only those', () => {
  const recipes = [];
  for (const where of A.OPTIONS.where) for (const carrier of A.OPTIONS.carrier) for (const told of A.OPTIONS.told) for (const shape of A.OPTIONS.shape) recipes.push({ where, carrier, told, shape });
  const fines = [{}, { V: 0.15 }, { V: 1 }, { lib: 'rich', vote: 1, adder: 'look', stages: 5, regs: 8, bits: 1 }, { tier: 'mos2', route: 'mono' }, { mem: 'pim' }, { pitch: 20, sink: 'plate' }];
  const opts = [undefined, { claims: true }, { assume: { 'gate-wire': 0.7, 'block-trip': 0.9, 'heat-limit': 50, 'bond-rate': 1e8 } }];
  const runs = [];
  for (const g of recipes) for (const f of fines) runs.push([g, f, opts[runs.length % opts.length]]);
  for (const mat of SW.MATERIAL_IDS) for (const shape of SW.SHAPE_IDS) for (const mech of SW.MECH_IDS) for (const V of [0.3, 0.7, 1]) runs.push([A.TODAY, { mat, shape, mech, V }]);
  runs.push([A.TODAY, { mat: 'own', own: { eg: 0, me: 10, mh: 1, dit: 1e13 } }], [A.TODAY, { mat: 'own', own: { eg: 3.4, me: 1e5, mh: 1e5, dit: 1e10 } }]);
  let flagged = 0;
  for (const [g, f, o] of runs) {
    const R = P.carry(P.stackOf(g, f), o), at = JSON.stringify([g, f, o]), out = R.outside || [];
    assert.ok(!R.outside || R.outside.length > 0, at + ': an empty list is left out');
    assert.deepEqual(out, P.outsideOf(R), at);
    const named = new Set(out.map(x => keyOf(x.rung, x.field)));
    for (const r of D.RUNGS) {
      const h = R.rungs[r].hands;
      if (!h) continue;
      for (const [k, u] of D.HANDS[r]) {
        const L = LINKS[keyOf(r, k)], v = h[k];
        assert.ok(L, at + ' ' + keyOf(r, k) + ': a link');
        if (u === 'yes' || v === null) continue;
        if (!Number.isFinite(v) && R.broken === r) { assert.ok(!named.has(keyOf(r, k)), at + ': the rung that broke says so itself'); continue; }
        assert.equal(inRange(v, L.range), !named.has(keyOf(r, k)), at + ' ' + keyOf(r, k) + ' = ' + v + ' in ' + L.range);
      }
    }
    for (const x of out) assert.ok(Object.is(x.value, R.rungs[x.rung].hands[x.field]), at + ': flagged as carried, never clamped');
    if (out.length) flagged++;
  }
  assert.ok(flagged > 0 && flagged < runs.length / 2, 'some carries leave a range, most do not: ' + flagged + ' of ' + runs.length);
});

test('a figure outside its range is flagged where the model stopped holding, and still carried', () => {
  /* deep below the threshold, the gate is about two thousand times today's: past where the model counts its leak */
  const low = P.carry(P.stackOf(A.TODAY, { V: 0.15 }));
  assert.ok(low.outside && low.outside[0].rung === 'gate' && low.outside[0].field === 'delay', JSON.stringify(low.outside));
  assert.ok(low.rungs.gate.hands.delay > LINKS['gate.delay'].range[1] && low.rungs.mind.hands.right >= 0.1, 'carried on to the mind');
  /* tunnelling through gallium nitride's wide gap: the switch's current is the model's shape alone */
  const gan = P.carry(P.stackOf(A.TODAY, { mat: 'gan', shape: 'planar', mech: 'tunnel', V: 0.3 }));
  assert.ok(gan.outside && gan.outside[0].rung === 'switch' && gan.outside[0].field === 'ion', JSON.stringify(gan.outside));
  /* living cells hand up today's chip a million times slower, far below any chip the model draws */
  const cells = P.carry(P.stackOf(Object.assign({}, A.TODAY, { carrier: 'living' }), {}));
  assert.ok(cells.outside && cells.outside.some(x => x.rung === 'chip' && x.field === 'clock'), JSON.stringify(cells.outside));
  /* a switch that never runs clean breaks the carry; its missing lowest clean voltage is that break, not a flag */
  const mat = SW.MATERIAL_IDS.find(m => !SW.switchOf(SW.normal({ mat: m, shape: 'fin', mech: 'therm' })).clean);
  assert.ok(mat, 'graphene never turns off');
  const R = P.carry(P.stackOf(A.TODAY, { mat }));
  assert.equal(R.broken, 'switch', mat);
  assert.ok(!(R.outside || []).some(x => x.rung === 'switch' && x.field === 'vmin'), mat + ': ' + JSON.stringify(R.outside));
});
