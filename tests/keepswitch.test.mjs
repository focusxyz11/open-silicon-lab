// Your switch becomes your chip's switch (#611): the switch invented at the switch level (src/v2/labs/switch.js) is kept
// in the one record (src/v2/stack/keep.js keepSwitch, osl-stack), the carry above takes its voltage, energy and speed
// from it through the engines (src/engines/path.js carry), a known material the line would melt cracks its rung
// (src/v2/stack/model.js cracksOf), and the address carries it (src/engines/focus.js versionOf, versionKey).
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keepSwitch, switchKept, stackKept, switchOfFine, KEY } from '../src/v2/stack/keep.js';
import { carry, cracksOf, meltsOf, see, A, X0 } from '../src/v2/stack/model.js';
import * as P from '../src/engines/path.js';
import * as SW from '../src/engines/switch.js';
import { heatAfter } from '../src/engines/fabline.js';
import { versionOf, versionKey, focusOf, addressOf } from '../src/engines/focus.js';
import { EXAMPLE } from '../src/data/path.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

useTexts(readWords());
const store = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
const carryKept = s => P.carry(stackKept(s));

test('an invented clean switch kept changes the switch rung and the mind; back to silicon restores them exactly', () => {
  const s = store(), spec = { mat: 'si', shape: 'gaa', mech: 'nc' };
  assert.equal(switchKept(s), SW.specKey(SW.START));
  const R = P.carry(keepSwitch(s, spec)), m0 = X0.rungs.mind.hands, m = R.rungs.mind.hands;
  assert.equal(switchKept(s), SW.specKey(spec));
  assert.equal(R.rungs.switch.more.spec, SW.specKey(spec));
  /* the switch's own figure, from the switch engine, and the mind's three figures move with it */
  assert.ok(Math.abs(R.rungs.switch.hands.vmin - SW.switchOf(spec).vmin) < 1e-12);
  assert.notEqual(R.rungs.switch.hands.vmin, X0.rungs.switch.hands.vmin);
  assert.ok(m.aps > m0.aps, 'a steeper switch answers faster at the same voltage');
  /* at the same voltage each switch takes the same charge (C V squared): the gain is the voltage it lets you go down to.
     Below silicon's lowest clean voltage, silicon's answers go wrong and yours stay right, for less energy */
  const lo = V => Object.assign({}, EXAMPLE, { V }), v = 0.3, mine = carry(Object.assign(lo(v), spec), A.TODAY, 'any').rungs.mind.hands, si = carry(lo(v), A.TODAY, 'any').rungs.mind.hands;
  assert.ok(SW.switchOf(spec).vmin < v && v < SW.SILICON.vmin);
  assert.ok(mine.right > si.right, 'yours stays right where silicon goes wrong'); assert.ok(mine.energy < m0.energy);
  assert.deepEqual(carryKept(s).rungs.switch.hands, R.rungs.switch.hands, 'read back from the keeping, the same carry');
  /* the switch it replaced is kept beside it, for what moved most */
  assert.equal(JSON.parse(s.getItem(KEY)).swFrom, SW.specKey(SW.START));
  /* back to silicon: today's carry, exactly */
  const B = P.carry(keepSwitch(s, SW.START));
  assert.deepEqual(B.rungs, X0.rungs);
  assert.equal(switchKept(s), SW.specKey(SW.START));
});

test('keeping a switch changes only the switch: the voltage and every other fine setting stay', () => {
  const s = store();
  s.setItem(KEY, JSON.stringify({ F: Object.assign({}, EXAMPLE, { V: 0.55, lib: 'rich', regs: 8 }), aim: 'any', A: A.start(A.TODAY, {}), T: A.treeOf(A.TODAY) }));
  const F = P.fineOf(keepSwitch(s, { mat: 'ge', shape: 'gaa', mech: 'therm' }));
  assert.equal(F.V, 0.55); assert.equal(F.lib, 'rich'); assert.equal(F.regs, 8);
  assert.equal(F.mat, 'ge'); assert.equal(F.shape, 'gaa'); assert.equal(F.own, undefined);
});

test('an invented material climbs the stack as a guess, wins nothing, and never cracks as melted', () => {
  const s = store(), own = { mat: 'own', shape: 'fin', mech: 'therm', own: { eg: 1.2, me: 1500, mh: 500, dit: 1e10 } };
  const R = P.carry(keepSwitch(s, own));
  assert.equal(P.fineOf(stackKept(s)).own.eg, 1.2);
  assert.ok(R.rungs.switch.more.spec.startsWith('own:'));
  assert.equal(R.rungs.switch.fid.status, 'guess'); assert.equal(R.rungs.atom.fid.status, 'guess');
  assert.equal(R.rungs.mind.fid.status, 'guess', 'everything above a guessed switch is a guess too');
  assert.equal(meltsOf(R), false); assert.ok(!cracksOf(R).includes('switch'));
  /* outside the band, the lab's guess: it wins none of the goals */
  const out = SW.switchOf({ mat: 'own', shape: 'fin', mech: 'therm', own: { eg: 2.5, me: 1e5, mh: 1e5, dit: 1e10 } });
  assert.equal(out.fair, false); assert.ok(SW.GOALS.every(k => !out.goals[k]));
  /* its spec read back from the keeping is the same short word */
  assert.equal(switchKept(s), SW.specKey(own));
  assert.equal(SW.specKey(switchOfFine(P.fineOf(stackKept(s)))), SW.specKey(own));
});

test('a known material the hottest step after it would melt cracks its rung; one that survives does not', () => {
  const ge = SW.materialOf('ge');
  assert.ok(ge.melt < heatAfter(ge.stage), 'germanium melts in the anneal');
  const R = carry(Object.assign({}, EXAMPLE, { mat: 'ge', shape: 'fin', mech: 'therm' }), A.TODAY, 'any');
  assert.equal(R.rungs.switch.hands.survives, false);
  assert.ok(meltsOf(R)); assert.equal(cracksOf(R)[0], 'switch'); assert.ok(cracksOf(R).length <= 3);
  const V = see(R); assert.ok(V.fig.switch.some(f => f[2] && /937/.test(f[1])), 'the switch says where it melts');
  for (const mat of ['si', 'ingaas', 'gan', 'cnt']) assert.ok(!cracksOf(carry(Object.assign({}, EXAMPLE, { mat, shape: SW.normal({ mat, shape: 'gaa' }).shape }), A.TODAY, 'any')).includes('switch'), mat);
  assert.deepEqual(cracksOf(X0), []);
});

test('the address carries your switch: a version is a recipe, and after an @ the switch it is made of', () => {
  assert.deepEqual(versionOf('far/light/program/few'), { recipe: 'far/light/program/few', sw: null });
  assert.deepEqual(versionOf(null), { recipe: null, sw: null });
  const key = SW.specKey({ mat: 'own', shape: 'gaa', mech: 'nc', own: { eg: 1.3, me: 900, mh: 300, dit: 1e11 } }), v = versionKey(A.keyOf(A.TODAY), key);
  assert.deepEqual(versionOf(v), { recipe: A.keyOf(A.TODAY), sw: key });
  assert.equal(SW.specKey(SW.specOf(versionOf(v).sw)), key, 'the switch read back from the address is the same switch');
  assert.equal(versionKey(null, null), null); assert.equal(versionKey('far/charge/program/few', null), 'far/charge/program/few');
  /* written in the stack's address and read back whole */
  const h = '#/stack/switch?version=' + encodeURIComponent(v), f = focusOf(h);
  assert.equal(f.version, v); assert.equal(addressOf(f), h);
});
