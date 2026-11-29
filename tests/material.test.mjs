// The stage is a material (#573, docs/ONE-WORLD.md §4; src/v2/material.js): as designed a drawn line, as made solid
// matter, in use lit and flowing, on one axis so along eases between them; plates turn from the bottom up, at once when
// still. One helper for every view: no other module of the stack, the studio, the line's stations or the island sets a
// stage's weights itself. And the ground (#574): grain for how sure, the model horizon where the engines stop; the mind's
// heartbeat and the breaks on the carry (#575), all from the carry alone.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { material, valueOf, createTurn, DESIGNED, MADE, USED, PRINTED, DASH, stroke, fill, slab, threeOf } from '../src/v2/material.js';
import { grainOf, horizonAt, GRAIN } from '../src/v2/fid.js';
import { carry, beatOf, cracksOf, A, X0 } from '../src/v2/stack/model.js';
import { EXAMPLE, RUNGS } from '../src/data/path.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

useTexts(readWords());
const root = new URL('..', import.meta.url);
const C = { bg: '#0b1120', ink: '#eef2f8', muted: '#9aa8bd', accent: '#5aa9ff', panel: '#111a2b' };

test('designed is a drawn line, made is solid matter, in use is lit and flowing', () => {
  assert.deepEqual(DESIGNED.dash, DASH.drawn); assert.equal(DESIGNED.solid, 0); assert.equal(DESIGNED.lit, 0); assert.equal(DESIGNED.moves, false);
  assert.deepEqual(MADE.dash, []); assert.equal(MADE.solid, 1); assert.equal(MADE.lit, 0); assert.equal(MADE.moves, false);
  assert.deepEqual(USED.dash, []); assert.equal(USED.solid, 1); assert.equal(USED.lit, 1); assert.equal(USED.moves, true);
  /* open is a ghost, tested is probed, shipped is sealed: each made matter or a line, never lit */
  assert.ok(material('open').ghost && material('open').alpha < 1 && material('open').dash === DASH.ghost);
  assert.ok(material('test').probed && material('ship').sealed && material('test').lit === 0);
  /* the resist: printed, not yet cut, between the two; and the weights move one way along the axis */
  const pr = material(PRINTED); assert.ok(pr.solid === 0 && pr.dash.length === 0);
  let last = -1; for (let v = 0; v <= 2.0001; v += 0.1) { const m = material(v); assert.ok(m.fill >= last); last = m.fill; }
  assert.equal(valueOf('design'), 0); assert.equal(valueOf('make'), 1); assert.equal(valueOf('use'), 2);
  /* the colours are the palette's: accent while drawn, ink once solid; no fill as drawn, the panel as made */
  assert.match(stroke(DESIGNED, C), /^rgba\(90,169,255,/); assert.match(stroke(MADE, C), /^rgba\(238,242,248,/);
  assert.match(fill(DESIGNED, C), /,0\)$/); assert.equal(fill(MADE, C), C.panel);
  assert.ok(slab(DESIGNED, C).dash.length && !slab(MADE, C).dash.length);
  assert.ok(threeOf(DESIGNED).emissiveIntensity === 0 && threeOf(USED).emissiveIntensity === 1 && threeOf(DESIGNED).opacity < threeOf(MADE).opacity);
});

test('along turns the plates from the bottom up, with no cut, and at once when still', () => {
  const T = createTurn(7, 'use');
  T.set('design', 0);
  T.step(80, 0.016); assert.ok(T.vals[0] < 2 && T.vals[6] === 2, 'the bottom plate turns first');
  for (let now = 96; now < 3000; now += 16) T.step(now, 0.016);
  assert.ok(T.vals.every(v => v === 0), 'every plate reaches as designed');
  /* through the stages between: from as used to as designed it passes as made */
  const U = createTurn(1, 'use'), seen = []; U.set('design', 0); for (let now = 0; now < 2000; now += 16) { U.step(now, 0.016); seen.push(U.vals[0]); }
  assert.ok(seen.some(v => v > 0.9 && v < 1.1), 'no cut: the value passes as made');
  const S = createTurn(7, 'use'); S.set('make', 0, true); assert.ok(S.vals.every(v => v === 1));
});

test('no other module sets a stage\'s weights: the drawn line\'s dash and the stage\'s look come from material.js', () => {
  const files = ['src/v2/stack', 'src/v2/studio'].flatMap(d => readdirSync(new URL(d, root)).filter(f => f.endsWith('.js')).map(f => d + '/' + f)).concat(['src/v2/map3d.js']);
  /* the drawn line's dashes ([6, 4] the studio's, [7, 5] a plate's, [4, 3] a face's), written anywhere but the helper */
  const STAGE_DASH = /(setLineDash\(|dash\s*=\s*)\[\s*(6,\s*4|7,\s*5|4,\s*3)\s*\]/;
  for (const f of files) { const src = readFileSync(new URL(f, root), 'utf8'); assert.ok(!STAGE_DASH.test(src), f + ' sets the drawn line\'s dash itself: take it from src/v2/material.js'); }
  /* and the views that draw a stage read it from the helper */
  for (const f of ['src/v2/stack/view.js', 'src/v2/stack/faces.js', 'src/v2/studio/draw.js', 'src/v2/studio/made.js', 'src/v2/map3d.js'])
    assert.match(readFileSync(new URL(f, root), 'utf8'), /from '\.\.?\/(\.\.\/)?material\.js'/, f + ' does not draw its stage through src/v2/material.js');
  /* the island: nothing designed glows. Its growths at the studio lose their glow when they are built */
  assert.match(readFileSync(new URL('src/v2/map3d.js', root), 'utf8'), /asDesigned\(gr\)/);
  /* and the first page never loads it */
  for (const f of readdirSync(new URL('src/v2', root)).filter(f => /^hold.*\.js$/.test(f))) assert.ok(!/material\.js/.test(readFileSync(new URL('src/v2/' + f, root), 'utf8')), f + ' loads the material helper');
});

test('grain for how sure, and the model horizon between the switch and the gate', () => {
  assert.ok(GRAIN.idea > GRAIN.computed && GRAIN.computed > 0 && GRAIN.figures === 0 && GRAIN.checked === 0);
  assert.equal(grainOf({ f: 'figures' }), 0); assert.equal(grainOf({ f: 'idea', status: 'guess' }), GRAIN.idea);
  const R = carry(EXAMPLE, A.TODAY, 'any'), recs = RUNGS.map(r => R.rungs[r].fid);
  /* matter clean, the switch faint, the rungs above grainy */
  assert.equal(grainOf(R.rungs.atom.fid), 0); assert.equal(grainOf(R.rungs.switch.fid), GRAIN.computed);
  for (const r of RUNGS.slice(2)) assert.equal(grainOf(R.rungs[r].fid), GRAIN.idea, r);
  assert.equal(RUNGS[horizonAt(recs) - 1], 'switch'); assert.equal(RUNGS[horizonAt(recs)], 'gate');
  assert.equal(horizonAt([{ f: 'idea' }, { f: 'idea' }]), -1);
});

test('the mind\'s heartbeat: even on the lab\'s example, faltering at 0.32 V with the mind right 24% of the time', () => {
  const ex = beatOf(carry(EXAMPLE, A.TODAY, 'any'));
  assert.ok(!ex.falters && !ex.wreck && ex.clean === 1 && ex.bpm > 30, 'the example beats evenly');
  assert.deepEqual(cracksOf(carry(EXAMPLE, A.TODAY, 'any')), []);
  const lo = carry(Object.assign({}, EXAMPLE, { V: 0.32 }), A.TODAY, 'any'), b = beatOf(lo);
  assert.ok(b.falters && !b.wreck, 'at 0.32 V it falters');
  assert.equal(Math.round(b.right * 100), 24);
  assert.ok(b.bpm < ex.bpm && b.pitch < ex.pitch, 'fewer answers a second beat slower; a slower clock lower');
  const k = cracksOf(lo); assert.equal(k[0], 'gate'); assert.ok(k.length <= 3);
  /* today's computer, the ghost beside it, is the lab's example */
  assert.equal(beatOf(X0).clean, 1);
});
