/* The transistor's levels as an engine (#1009, src/engines/levelmodel.js; Principle, Exact, Ensemble and the climb are
   checked in tests/levels.test.mjs): pure, so the open port could ask it, and the view only draws it. Intuition's toy:
   larger than life and rough, yet right in what it is for (a short channel leaks, a long one is all gate), its
   challenge neither won at the start nor out of reach, and its numbers read by no other level (CLAUDE.md, Levels ×
   parts). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import * as LM from '../src/engines/levelmodel.js';
import { swingLimit, DECADES } from '../src/engines/switch.js';
import { CELLS } from '../src/data/levels.js';
import { GRID } from '../src/data/fidelity.js';

const ROOT = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, ROOT), 'utf8');
const SRC = read('src/engines/levelmodel.js');

test('the model is an engine: no DOM, and the view imports it from there', () => {
  assert.doesNotMatch(SRC.replace(/\/\*[\s\S]*?\*\//g, ''), /\b(document|window|localStorage|fetch)\b/, 'an engine computes, it touches no page');
  assert.ok(!existsSync(new URL('src/v2/levels/model.js', ROOT)), 'the model left the view\'s folder');
  assert.match(read('src/v2/levels/view.js'), /from '\.\.\/\.\.\/engines\/levelmodel\.js'/);
});

test('Intuition\'s toy: a long channel is all gate, a short one leaks', () => {
  const long = LM.intuition(0.8, 50), start = LM.intuition(LM.TOY.ref.V, LM.TOY.ref.L), short = LM.intuition(0.8, 5);
  /* where you began is the measure: one time as fast, one time the energy */
  assert.ok(Math.abs(start.speed - 1) < 1e-12 && Math.abs(start.energy - 1) < 1e-12);
  /* a long channel's swing is near Principle's floor, never under it; a short one's well above */
  assert.ok(long.swing >= swingLimit(300) - 1 && long.swing < 1.05 * swingLimit(300), long.swing + ' mV');
  assert.ok(short.swing > 1.4 * long.swing);
  /* shorter, at the same voltage: the drain pulls harder, fewer tenfolds between off and on, faster and cheaper */
  let prev = null;
  for (const L of [50, 30, 20, 15, 10, 8, 5, 3]) {
    const r = LM.intuition(0.8, L);
    if (prev) {
      assert.ok(r.pull > prev.pull, L + ' nm: the drain pulls harder');
      assert.ok(r.tens < prev.tens, L + ' nm: it leaks more');
      assert.ok(r.speed > prev.speed && r.energy < prev.energy, L + ' nm: faster and cheaper');
    }
    prev = r;
  }
  /* the curve climbs from off to on, and says the same ends */
  const c = start.curve;
  assert.equal(c.length, 41); assert.ok(c.every((v, i) => i === 0 || v >= c[i - 1] - 1e-12));
  assert.ok(Math.abs(c[0] - start.logOff) < 1e-9 && Math.abs(c[40] - start.logOn) < 1e-9 && Math.abs(start.logOn) < 1e-9);
  /* a hill a few nanometres thin is gone through; a long one is not */
  assert.equal(LM.intuition(0.3, 3).tunnels, true); assert.equal(long.tunnels, false);
  assert.equal(start.dead, false); assert.ok(LM.intuition(1.2, 3).tens < 2, 'too short and too high: hardly a switch');
  assert.deepEqual(LM.intuition(0.66, 12), LM.intuition(0.66, 12), 'the same every time');
});

test('Intuition\'s challenge is the toy\'s to judge, and needs both dials', () => {
  const [v0, v1] = LM.TOY_RANGE.V, [l0, l1] = LM.TOY_RANGE.L;
  assert.equal(LM.TOY_GOAL.tens, DECADES, 'a clean switch, as the switch engine says');
  assert.ok(!LM.toyPasses(LM.TOY.ref.V, LM.TOY.ref.L), 'not won where you begin');
  let best = null;
  for (let i = Math.round(v0 * 100); i <= Math.round(v1 * 100); i++) for (let L = l0; L <= l1; L++) {
    const V = i / 100; if (!LM.toyPasses(V, L)) continue;
    const r = LM.intuition(V, L); assert.ok(r.speed >= 2 && r.tens >= DECADES);
    if (!best || r.energy < best.energy) best = { V, L, energy: r.energy };
  }
  assert.ok(best, 'within reach of the dials');
  assert.ok(best.V !== LM.TOY.ref.V && best.L !== LM.TOY.ref.L, 'the least energy moves both dials: ' + JSON.stringify(best));
  assert.ok(best.energy < 0.5);
});

test('the toy feeds no other level, and is marked an idea drawn', () => {
  /* inside the engine: the other levels' functions never read the toy */
  const rest = SRC.slice(SRC.indexOf('/* ---------- Exact ---------- */'));
  assert.doesNotMatch(rest, /\bTOY\b|intuition\(|toyPasses/);
  /* outside it: only the level view reads the toy */
  const walk = d => readdirSync(new URL(d, ROOT)).flatMap(f => { const p = d + f; return statSync(new URL(p, ROOT)).isDirectory() ? walk(p + '/') : p.endsWith('.js') ? [p] : []; });
  const toy = /\b\w+\.(intuition|toyPasses|TOY\w*)\b|\{[^}]*\b(intuition|toyPasses|TOY\w*)\b[^}]*\}\s*from '[^']*levelmodel\.js'/;
  const readers = walk('src/').filter(f => f !== 'src/engines/levelmodel.js' && /levelmodel\.js'/.test(read(f)) && toy.test(read(f)));
  assert.deepEqual(readers, ['src/v2/levels/view.js']);
  assert.equal(CELLS.transistor.intuition.model, '#/level/transistor/intuition/model');
  assert.equal(CELLS.transistor.intuition.set, '#/level/transistor/intuition/set');
  assert.equal(GRID.transistor.intuition.f, 'idea');
});
