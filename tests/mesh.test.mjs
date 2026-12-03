// A table of weights in one pass of light (#827, src/engines/mesh.js): a rectangular mesh of the light lab's own
// interferometers sets any unitary table exactly, the noise of each phase adds up along the light's path, so a bigger
// mesh needs a quieter phase, and the light lab's second challenge is the engine's own check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/engines/mesh.js';
import * as P from '../src/engines/paradigms.js';
import { LAB_CHALLENGES } from '../src/data/labs/index.js';

const isUnitary = U => U.every((r, i) => U.every((q, j) => {
  let re = 0, im = 0; for (let k = 0; k < U.length; k++) { re += r[k].re * q[k].re + r[k].im * q[k].im; im += r[k].im * q[k].re - r[k].re * q[k].im; }
  return Math.abs(re - (i === j ? 1 : 0)) < 1e-12 && Math.abs(im) < 1e-12;
}));

test('the rectangle: n(n−1)/2 interferometers in n columns, each on two neighbouring guides', () => {
  for (const n of [2, 3, 4, 5, 8]) {
    const L = M.meshOf(n), D = M.decompose(M.randomUnitary(n));
    assert.equal(L.cells.length, n * (n - 1) / 2); assert.equal(L.cols, n);
    assert.equal(D.cells.length, n * (n - 1) / 2, n + ': the decomposition fills the rectangle');
    assert.ok(D.cols <= n, n + ': in n columns at most (' + D.cols + ')');
    for (const c of D.cells) assert.ok(c.m >= 0 && c.m + 1 < n && c.col >= 0 && c.col < D.cols);
    /* no two interferometers of one column share a guide */
    for (let col = 0; col < D.cols; col++) { const g = D.cells.filter(c => c.col === col).flatMap(c => [c.m, c.m + 1]); assert.equal(new Set(g).size, g.length); }
  }
});

test('with no noise the mesh is exact: fidelity 1 within 1e-9 for a random unitary of each size', () => {
  for (const n of [2, 3, 4, 5, 6, 8]) for (const seed of [1, 2, 7, 23]) {
    const U = M.randomUnitary(n, seed); assert.ok(isUnitary(U), n + ': the table loses no light');
    const mesh = M.decompose(U), Uh = M.tableOf(mesh);
    assert.ok(Math.abs(M.fidelity(U, Uh) - 1) < 1e-9, n + ', seed ' + seed + ': ' + M.fidelity(U, Uh));
    /* light through it column by column gives the exact product, its power kept at every column */
    const x = Array.from({ length: n }, (_, i) => Math.sqrt((i + 1) / (n * (n + 1) / 2))), r = M.run(mesh, x), want = M.product(U, x);
    r.amp.forEach((a, i) => assert.ok(Math.abs(a.re - want[i].re) < 1e-9 && Math.abs(a.im - want[i].im) < 1e-9, n + ': output ' + i));
    for (const s of r.stages) assert.ok(Math.abs(s.reduce((a, b) => a + b, 0) - 1) < 1e-9, n + ': no light lost on the way');
  }
});

test('the interferometer is the light lab\'s own: each block is paradigms.js mzi', () => {
  for (const [th, ph] of [[0, 0], [1.1, 0.3], [Math.PI, 2]]) {
    const B = M.block(th, ph), a = P.mzi([0.6, 0.8], th, ph).amp;
    const out = [0, 1].map(i => ({ re: B[i][0].re * 0.6 + B[i][1].re * 0.8, im: B[i][0].im * 0.6 + B[i][1].im * 0.8 }));
    out.forEach((o, i) => assert.ok(Math.abs(o.re - a[i].re) < 1e-12 && Math.abs(o.im - a[i].im) < 1e-12));
  }
});

test('fidelity falls with noise and with size', () => {
  const at = (n, d) => M.meshFidelity({ n, noise: P.rad(d) });
  for (const n of M.MESH_SIZES) {
    assert.ok(Math.abs(at(n, 0) - 1) < 1e-9, n + ': exact without noise');
    for (let k = 1; k < 6; k++) assert.ok(at(n, k) < at(n, k - 1), n + ': ' + k + '° is worse than ' + (k - 1) + '°');
  }
  for (const d of [1, 2, 3, 5]) assert.ok(at(8, d) < at(4, d) && at(4, d) < at(2, d), d + '°: the bigger mesh is less exact');
  /* the most noise each size bears falls with its size */
  const e = M.MESH_SIZES.map(M.edgeOf);
  assert.ok(e[0] > e[1] && e[1] > e[2], 'edges ' + e.map(i => P.LIGHT_NOISES[i] + '°'));
});

test('both goals are reachable and not met at the start', () => {
  const s = M.meshGoal(M.MESH_START);
  assert.ok(!s.table && !s.size && !s.ok, 'nothing is met at the start');
  assert.equal(M.checkLightMesh(M.MESH_START), false);
  const e = M.edgeOf(4);
  assert.ok(e != null && e < P.LIGHT_NOISES.length - 1, 'the 4×4 has an edge inside the steps');
  const one = M.meshGoal({ n: 4, noise: e });
  assert.ok(one.table && one.tableNow && !one.size && !one.ok, 'the 4×4 at its edge meets the first goal only');
  assert.ok(!M.meshGoal({ n: 4, noise: e - 1 }).tableNow && !M.meshGoal({ n: 4, noise: e + 1 }).tableNow, 'one step either side is not the edge');
  assert.ok(!M.meshGoal({ n: 2, noise: e }).tableNow, 'the first goal is the 4×4\'s');
  /* the second: at the same noise the 8×8 stops being exact (the desktop), or one step more the 4×4 does (the phone) */
  assert.ok(M.checkLightMesh({ n: 8, noise: e, table: e }), 'the 8×8 at the 4×4\'s edge');
  assert.ok(M.checkLightMesh({ n: 4, noise: e + 1, table: e }), 'the 4×4 one step past its edge, the 2×2 still exact');
  assert.ok(!M.checkLightMesh({ n: 8, noise: e }), 'the first goal must have been found');
  assert.ok(!M.checkLightMesh({ n: 8, noise: e, table: e + 1 }), 'a step that is not the edge is not trusted');
  assert.ok(!M.checkLightMesh({ n: 2, noise: e, table: e }), 'the smallest has no size below it');
});

test('it is seeded and deterministic', () => {
  assert.deepEqual(M.randomUnitary(4, 5), M.randomUnitary(4, 5));
  assert.notDeepEqual(M.randomUnitary(4, 5), M.randomUnitary(4, 6));
  const mesh = M.meshFor(4), a = M.tableOf(mesh, { noise: 0.05, seed: 3, pass: 1 }), b = M.tableOf(mesh, { noise: 0.05, seed: 3, pass: 1 });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, M.tableOf(mesh, { noise: 0.05, seed: 3, pass: 2 }), 'each pass has its own noise');
  const f = M.meshPasses({ n: 4, noise: P.rad(2), runs: 50, seed: 9 }), g = M.meshPasses({ n: 4, noise: P.rad(2), runs: 50, seed: 9 });
  assert.deepEqual(f.slice(), g.slice());
  assert.equal(M.meshPasses({ n: 4, noise: P.rad(2) }).length, P.LIGHT_RUNS);
});

test('the light lab\'s second challenge is the mesh, grown by the first', () => {
  const c = LAB_CHALLENGES.find(x => x.id === 'light-mesh');
  assert.ok(c, 'light-mesh is a challenge');
  assert.equal(c.kind, 'lightmesh'); assert.equal(c.grows, 'way-light-mesh');
});
