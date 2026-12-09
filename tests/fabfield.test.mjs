/* The field at the factory row's Ensemble (#1222; src/engines/fabworld.js fieldMap): every fab placed by the finest half
   pitch its light prints against its tries a year, by the one turnaround model; each landmark's evidence read from its
   fact (a claim drawn dashed, #706); Terafab a direction only; your way among them. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as WY from '../src/engines/fabway.js';
import * as FL from '../src/engines/fabloop.js';
import { fieldMap, fineOf, LANDMARKS, ARROWS, NOTES, CORNER } from '../src/engines/fabworld.js';

const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));

test('each place\'s tries a year is the one turnaround model\'s; its fineness its light\'s single print or its fact\'s line', () => {
  const M = fieldMap({ product: 'ai', print: 'xray' });
  for (const p of M.points) {
    const L = LANDMARKS.find(x => x.id === p.id), way = p.mine ? { product: 'ai', print: 'xray' } : p.today ? { product: 'ai' } : L.way;
    assert.equal(p.tries, WY.runOf(way).turn.tries, p.id);
    assert.equal(p.nm, L && L.line ? L.line.nm : FL.singleHalfPitch(WY.wayOf(way).print), p.id);
  }
  assert.equal(M.points.filter(p => p.mine).length, 1); assert.equal(M.points.filter(p => p.today).length, 1);
  assert.equal(fineOf({ print: 'xray' }), FL.NEW_SINGLE.xray);
});

test('every landmark rests on a fact in, whose kind is its evidence; a fact\'s own line read back in its words', () => {
  const need = ['terafab', 'rapidus-single-wafer', 'xray-litho', 'xlight-fel', 'canon-nil', 'wafer-space', 'minimal-fab', 'fab2'];
  const used = new Set(LANDMARKS.map(l => l.fact).concat(ARROWS.map(a => a.fact), NOTES.map(n => n.fact)));
  for (const id of need) { assert.ok(FACT[id], id + ' is filed'); assert.ok(used.has(id), id + ' is drawn'); }
  for (const L of LANDMARKS) {
    assert.ok(FACT[L.fact] && FACT[L.fact].kind, L.id);
    if (L.line) { assert.ok(FACT[L.line.fact], L.id); }
  }
  assert.match(FACT['minimal-fab-gate'].value, /1 µm/); assert.match(FACT['wafer-space'].value, /GF180/);
  assert.equal(LANDMARKS.find(l => l.id === 'minimal').line.nm, 1000); assert.equal(LANDMARKS.find(l => l.id === 'waferspace').line.nm, 180);
  /* the claims are claims: drawn dashed (the view reads the kind) */
  for (const id of ['terafab', 'rapidus-single-wafer', 'xray-litho', 'canon-nil', 'minimal-fab', 'xlight-fel', 'fab2']) assert.equal(FACT[id].kind, 'claim', id);
  /* Terafab is a direction, never a point: no figure for its loop */
  assert.ok(!LANDMARKS.some(l => l.fact === 'terafab'));
});

test('the corner of fine and fast is empty: no landmark there, today\'s line outside it', () => {
  const M = fieldMap({}), inCorner = p => p.tries >= CORNER.tries && p.nm <= CORNER.nm;
  assert.equal(CORNER.nm, FL.PITCH.phone.nm / 2);
  for (const p of M.points) if (!p.mine) assert.ok(!inCorner(p), p.id + ' sits in the empty corner');
  /* the fast places are coarse, the fine places slow */
  const minimal = M.points.find(p => p.id === 'minimal'), today = M.points.find(p => p.today);
  assert.ok(minimal.tries > 10 * today.tries && minimal.nm > 50 * today.nm);
});
