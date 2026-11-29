// Think before the data moves (src/engines/sensor.js): sending every pixel costs most on the trip; thinking at the
// sensor moves almost nothing but misses more; the goal is reached only by thinking at the sensor on the large picture
// with just enough frames to catch a glance.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/engines/sensor.js';
import { E16 } from '../src/engines/paradigms.js';

const all = () => M.WHERE.flatMap(where => M.FPS.flatMap(fps => Object.keys(M.RES).map(res => ({ where, fps, res }))));

test('its energies are the shared 45 nm table', () => {
  assert.equal(M.PJ.link, E16.dram);
  assert.equal(M.PJ.macCpu, E16.mul + E16.add + E16.sram32k / 4);
});

test('sending every pixel spends most of its energy moving it', () => {
  for (const res of Object.keys(M.RES)) {
    const r = M.evaluate({ where: 'raw', fps: 30, res });
    assert.ok(r.parts.move > 0.8 * r.power, res + ': moving is ' + Math.round(100 * r.parts.move / r.power) + '%');
    assert.equal(r.bytes, M.RES[res] * 30);
  }
});

test('the further the thinking moves towards the pixels, the less power and the less data across the board', () => {
  for (const fps of M.FPS) for (const res of Object.keys(M.RES)) {
    const C = M.compare({ fps, res });
    assert.ok(C.raw.power > C.changes.power && C.changes.power > C.detect.power, fps + ' ' + res);
    assert.ok(C.raw.bytes > C.changes.bytes && C.changes.bytes > C.detect.bytes);
    assert.deepEqual([C.raw.reach, C.changes.reach, C.detect.reach], ['frames', 'changes', 'answers']);
  }
});

test('what never leaves the sensor cannot be looked at again: its small network misses more', () => {
  for (const res of Object.keys(M.RES)) assert.ok(M.RECALL.sensor[res] < M.RECALL.cpu[res]);
  assert.ok(M.evaluate({ where: 'detect', fps: 5, res: 'low' }).caught < M.GOAL.caught, 'a small picture misses too many faces');
  assert.ok(M.evaluate({ where: 'detect', fps: 1, res: 'high' }).seen < 1, 'one frame a second misses glances');
});

test('the goal is met only by thinking at the sensor, on the large picture, at 5 frames a second', () => {
  const won = all().filter(o => M.evaluate(o).met);
  assert.deepEqual(won, [{ where: 'detect', fps: 5, res: 'high' }]);
  assert.equal(M.evaluate(M.start()).met, false, 'the lab does not open won');
});

test('dials out of range fall back to the start', () => {
  assert.deepEqual(M.normal({ where: 'nowhere', fps: 7, res: 'huge' }), M.start());
});
