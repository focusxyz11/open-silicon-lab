// Body and world (src/engines/body.js): the same seeing with its work in the processor, the sensor or the lens; the
// data and energy fall as the work moves out, and what the processor never gets rises.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sense, frames, SCENE, WHERE, E_BIT, E_OP } from '../src/engines/body.js';
import { E16 } from '../src/engines/paradigms.js';

test('moving the work out of the processor moves less data, spends less energy, and loses more', () => {
  const [a, b, c] = WHERE.map(sense);
  assert.equal(a.sent, SCENE.w * SCENE.h * SCENE.depth, 'inside: every pixel of the frame crosses the wire');
  assert.equal(a.lost, 0); assert.equal(a.detail, 1);
  assert.ok(b.sent < a.sent / 10 && c.sent < b.sent, 'the sensor sends its changes; with the lens, fewer still');
  assert.ok(b.energy.total < a.energy.total && c.energy.total < b.energy.total);
  assert.ok(b.lost > 0.9, 'the still scene never leaves the sensor');
  assert.equal(c.detail, SCENE.pool, 'the lens pools the light: detail finer than its squares is gone');
  for (const s of [a, b, c]) {
    assert.ok(s.err < 3, s.where + ': the hand is found (' + s.err + ' px off)');
    assert.ok(Math.abs(s.energy.move - s.sent * E_BIT) < 1e-9 && Math.abs(s.energy.compute - (s.ops.edge + s.ops.inside) * E_OP) < 1e-9);
    assert.ok(s.moving > 0.9, s.where + ': moving data costs most of the energy');
  }
  assert.ok(c.err >= b.err, 'found less finely through the lens');
  assert.equal(E_BIT, E16.dram / 16); assert.equal(E_OP, E16.add);
});

test('the scene: the same two frames every time, the hand a few pixels on', () => {
  const F = frames(); assert.equal(F.a.length, SCENE.w * SCENE.h); assert.deepEqual(F.at, [SCENE.x0 + SCENE.shift, SCENE.y]);
  assert.ok(F.a.some((v, i) => v !== F.b[i]), 'something changed'); assert.strictEqual(frames(), F);
});
