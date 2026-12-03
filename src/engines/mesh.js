/* A table of weights in one pass of light (#827): a mesh of Mach-Zehnder interferometers that multiplies a whole vector
   by a table of weights as the light crosses it, the second challenge of the light lab (src/v2/labs/light.js, kind
   'lightmesh'). Pure logic, no DOM, no words.

   The interferometer is the light lab's own, paradigms.js mzi(): its 2×2 transfer matrix is read from two calls (light
   in the top, then light in the bottom) with the same seed, so the same noisy phases; paradigms.js stays unchanged
   (budget.js, which is core, imports it). The few complex helpers below are copied, not imported: paradigms.js keeps
   its own private.

   The mesh is the rectangular arrangement (Clements et al., Optica 3, 1460, 2016; facts.json clements-mesh): n inputs,
   n(n−1)/2 interferometers in n columns, each acting on two neighbouring waveguides, then one phase on each output. Any
   table that loses no light (a unitary U) is set on it exactly by decompose(U): each interferometer's θ and φ. With
   phase noise (each θ and φ shifted at random on every pass, the light lab's steps in degrees, LIGHT_NOISES) the table
   the light carries out drifts from U; fidelity(U, Û) = |tr(U†Û)|² / n² says how close (1: exact). Each phase's error
   adds up along the light's path, so a bigger mesh needs a quieter phase: the lab's point.

   The challenge (meshGoal): (1) the 4×4 table exact (fidelity ≥ MESH_EXACT on at least LIGHT_EXACT of LIGHT_RUNS passes)
   at the most noise it bears, no longer at one step more; (2) a size at which the same noise stops being exact, the size
   below still exact. */
import { mzi, rng, gauss, LIGHT_NOISES, LIGHT_RUNS, LIGHT_EXACT, rad } from './paradigms.js';

/* a pass is exact when the table it carried out is this close to the one asked for */
export const MESH_EXACT = 0.99;
/* the sizes the lab offers (the phone: the first two, docs/PHONE.md), where it starts and the seed of its tables */
export const MESH_SIZES = [2, 4, 8];
export const MESH_START = { n: 4, noise: 0 };
export const MESH_SEED = 23;
export { LIGHT_NOISES as MESH_NOISES, LIGHT_RUNS as MESH_RUNS, LIGHT_EXACT as MESH_SHARE };

/* ---- complex numbers, as paradigms.js keeps them ({ re, im }) ---- */
const cx = (re, im = 0) => ({ re, im });
const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cadd = (a, b) => cx(a.re + b.re, a.im + b.im);
const conj = a => cx(a.re, -a.im);
const abs2 = a => a.re * a.re + a.im * a.im;
const cdiv = (a, b) => { const d = abs2(b); return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
const ex = p => cx(Math.cos(p), Math.sin(p));
const arg = a => Math.atan2(a.im, a.re);
const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => cx(i === j ? 1 : 0)));
const copy = M => M.map(r => r.slice());
const dagger = M => M[0].map((_, j) => M.map(r => conj(r[j])));

/* the interferometer's 2×2 transfer matrix, the engine's own: column k is what leaves when light enters at k */
export function block(theta, phi, { phaseNoise = 0, seed = 1 } = {}) {
  const a = mzi([1, 0], theta, phi, { phaseNoise, seed }).amp, b = mzi([0, 1], theta, phi, { phaseNoise, seed }).amp;
  return [[a[0], b[0]], [a[1], b[1]]];
}
/* rows m and m+1 of M, multiplied from the left by a 2×2 T (light through an interferometer on those two guides) */
function left(M, m, T) {
  for (let j = 0; j < M[0].length; j++) {
    const a = M[m][j], b = M[m + 1][j];
    M[m][j] = cadd(cmul(T[0][0], a), cmul(T[0][1], b)); M[m + 1][j] = cadd(cmul(T[1][0], a), cmul(T[1][1], b));
  }
  return M;
}
/* columns m and m+1 of M, multiplied from the right by a 2×2 T */
function right(M, m, T) {
  for (const r of M) {
    const a = r[m], b = r[m + 1];
    r[m] = cadd(cmul(a, T[0][0]), cmul(b, T[1][0])); r[m + 1] = cadd(cmul(a, T[0][1]), cmul(b, T[1][1]));
  }
  return M;
}
const inv2 = T => [[conj(T[0][0]), conj(T[1][0])], [conj(T[0][1]), conj(T[1][1])]];

/* ---- seeded tables: a random unitary, the QR of a seeded complex Gaussian (Gram-Schmidt, its phases fixed) ---- */
export function randomUnitary(n, seed = MESH_SEED) {
  const r = rng(seed * 131 + n), cols = [];
  for (let j = 0; j < n; j++) {
    let v = Array.from({ length: n }, () => cx(gauss(r), gauss(r)));
    for (const q of cols) { let d = cx(0); for (let i = 0; i < n; i++) d = cadd(d, cmul(conj(q[i]), v[i])); v = v.map((x, i) => cadd(x, cmul(cx(-d.re, -d.im), q[i]))); }
    const norm = Math.sqrt(v.reduce((s, x) => s + abs2(x), 0)); cols.push(v.map(x => cx(x.re / norm, x.im / norm)));
  }
  return Array.from({ length: n }, (_, i) => cols.map(c => c[i]));
}

/* ---- the layout: n(n−1)/2 interferometers on neighbouring guides in n columns (the rectangle) ---- */
export function meshOf(n) {
  const cells = [];
  for (let c = 0; c < n; c++) for (let m = c % 2; m + 1 < n; m += 2) cells.push({ col: c, m });
  return { n, cols: n, cells };
}

/* ---- the decomposition (Clements et al. 2016): null U's lower triangle one element at a time, alternately from the
   right (T⁻¹ on two columns) and from the left (T on two rows), which leaves a diagonal D; then each left T is moved
   through D (T⁻¹D = D'T'), so that U = D' · (interferometers in the order the light meets them). Returns the mesh with
   each cell's θ and φ and the output phases ---- */
/* θ, φ such that (U·T(θ,φ)⁻¹) nulls U[r][m] (T on columns m, m+1) */
function nullRight(U, r, m) {
  const a = U[r][m], b = U[r][m + 1];
  return { theta: 2 * Math.atan2(Math.sqrt(abs2(b)), Math.sqrt(abs2(a))), phi: abs2(a) < 1e-30 || abs2(b) < 1e-30 ? 0 : arg(a) - arg(cx(-b.re, -b.im)) };
}
/* θ, φ such that (T(θ,φ)·U) nulls U[m+1][c] (T on rows m, m+1) */
function nullLeft(U, m, c) {
  const a = U[m][c], b = U[m + 1][c];
  return { theta: 2 * Math.atan2(Math.sqrt(abs2(a)), Math.sqrt(abs2(b))), phi: abs2(a) < 1e-30 || abs2(b) < 1e-30 ? 0 : arg(b) - arg(a) };
}
/* a 2×2 unitary M as diag(a, b) · T(θ, φ): T(θ,φ) = i·e^{iθ/2}·[[e^{iφ}·s, c], [e^{iφ}·c, −s]], s = sin(θ/2), c = cos(θ/2) */
function factor(M) {
  const s = Math.min(1, Math.sqrt(abs2(M[0][0]))), c = Math.sqrt(Math.max(0, 1 - s * s)), theta = 2 * Math.asin(s), T0 = block(theta, 0);
  /* M = diag(a, b) · T0 · diag(e^{iφ}, 1), T0 = T(θ, 0): the second column gives a (from its top, c) and b (from its
     foot, s); the first column then gives the phase */
  if (c > 1e-8 && s > 1e-8) { const a = cdiv(M[0][1], T0[0][1]), b = cdiv(M[1][1], T0[1][1]); return { theta, phi: arg(cdiv(M[0][0], cmul(a, T0[0][0]))), a, b }; }
  /* all the light crosses (θ = π) or none does (θ = 0): φ cannot be told from a and b, so it is 0 */
  if (c <= 1e-8) return { theta, phi: 0, a: cdiv(M[0][0], T0[0][0]), b: cdiv(M[1][1], T0[1][1]) };
  return { theta, phi: 0, a: cdiv(M[0][1], T0[0][1]), b: cdiv(M[1][0], T0[1][0]) };
}
export function decompose(U) {
  const n = U.length, W = copy(U), R = [], L = [];
  for (let i = 1; i < n; i++) {
    if (i % 2) for (let j = 0; j < i; j++) { const r = n - 1 - j, m = i - 1 - j, p = nullRight(W, r, m); right(W, m, inv2(block(p.theta, p.phi))); R.push({ m, ...p }); }
    else for (let j = 1; j <= i; j++) { const r = n - 1 + j - i, c = j - 1, m = r - 1, p = nullLeft(W, m, c); left(W, m, block(p.theta, p.phi)); L.push({ m, ...p }); }
  }
  /* W = (L_k … L_1) U (R_1⁻¹ … R_m⁻¹) is diagonal: U = L_1⁻¹ … L_k⁻¹ · W · R_m … R_1 */
  const D = W.map((r, i) => r[i]), moved = [];
  for (let k = L.length - 1; k >= 0; k--) {
    const { m } = L[k], Ti = inv2(block(L[k].theta, L[k].phi));
    const M = [[cmul(Ti[0][0], D[m]), cmul(Ti[0][1], D[m + 1])], [cmul(Ti[1][0], D[m]), cmul(Ti[1][1], D[m + 1])]], f = factor(M);
    D[m] = f.a; D[m + 1] = f.b; moved.unshift({ m, theta: f.theta, phi: f.phi });
  }
  /* the order the light meets them: R_1 first … R_m, then the moved ones T'_1 … T'_k from the right, i.e. T'_k first */
  const order = R.concat(moved.slice().reverse());
  /* each in its column: the first column free on both its guides */
  const last = Array(n).fill(-1);
  const cells = order.map(o => { const col = Math.max(last[o.m], last[o.m + 1]) + 1; last[o.m] = last[o.m + 1] = col; return { col, m: o.m, theta: o.theta, phi: o.phi }; });
  return { n, cols: Math.max(1, ...cells.map(c => c.col + 1)), cells, out: D.map(arg) };
}

/* the seed of interferometer k on pass p: spread out, so every phase's noise is its own */
const cellSeed = (seed, p, k) => (Math.imul(Math.imul(seed + 1, 2654435761) ^ (p * 7919 + k * 104729 + 1), 2246822519) >>> 0) || 1;

/* the table the light carries out on one pass (noise: the spread of every phase, in radians) */
export function tableOf(mesh, { noise = 0, seed = MESH_SEED, pass = 0 } = {}) {
  const M = eye(mesh.n);
  mesh.cells.forEach((c, k) => left(M, c.m, block(c.theta, c.phi, { phaseNoise: noise, seed: cellSeed(seed, pass, k) })));
  return M.map((r, i) => r.map(v => cmul(ex(mesh.out[i]), v)));
}
/* light through the mesh: inputs (amplitudes) in, what leaves out, and the power on every guide after each column */
export function run(mesh, inputs, { noise = 0, seed = MESH_SEED, pass = 0 } = {}) {
  let a = inputs.map(v => (typeof v === 'number' ? cx(v) : v));
  const stages = [a.map(abs2)];
  for (let col = 0; col < mesh.cols; col++) {
    mesh.cells.forEach((c, k) => { if (c.col !== col) return;
      const T = block(c.theta, c.phi, { phaseNoise: noise, seed: cellSeed(seed, pass, k) }), x = a[c.m], y = a[c.m + 1];
      a = a.slice(); a[c.m] = cadd(cmul(T[0][0], x), cmul(T[0][1], y)); a[c.m + 1] = cadd(cmul(T[1][0], x), cmul(T[1][1], y)); });
    stages.push(a.map(abs2));
  }
  const out = a.map((v, i) => cmul(ex(mesh.out[i]), v));
  return { amp: out, power: out.map(abs2), stages };
}
/* the exact product, for comparison */
export const product = (U, inputs) => U.map(r => r.reduce((s, u, k) => cadd(s, cmul(u, typeof inputs[k] === 'number' ? cx(inputs[k]) : inputs[k])), cx(0)));
/* how close a table carried out is to the one asked for: |tr(U†Û)|² / n² (1: the same, up to one phase for all) */
export function fidelity(U, Uh) {
  const n = U.length; let tr = cx(0);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) tr = cadd(tr, cmul(conj(U[k][i]), Uh[k][i]));
  return abs2(tr) / (n * n);
}

/* ---- the lab's numbers, kept by their settings (each 8×8 at a noise is 200 passes of 28 interferometers) ---- */
const MESHES = {}, PASSES = {};
export const tableFor = n => (MESHES[n] || (MESHES[n] = (() => { const U = randomUnitary(n); return { U, mesh: decompose(U) }; })())).U;
export const meshFor = n => { tableFor(n); return MESHES[n].mesh; };
/* the fidelity of each of `runs` passes of the n×n table at a phase noise (radians) */
export function meshPasses({ n = 4, noise = 0, runs = LIGHT_RUNS, seed = MESH_SEED } = {}) {
  const key = n + ':' + noise + ':' + runs + ':' + seed;
  if (PASSES[key]) return PASSES[key];
  const U = tableFor(n), mesh = meshFor(n);
  return (PASSES[key] = Array.from({ length: runs }, (_, p) => fidelity(U, tableOf(mesh, { noise, seed, pass: p }))));
}
/* the share of passes exact (fidelity at least MESH_EXACT) */
export const meshExact = o => { const f = meshPasses(o); return f.filter(v => v >= MESH_EXACT).length / f.length; };
/* the mean fidelity over the passes (the model card's output) */
export const meshFidelity = o => { const f = meshPasses(o); return f.reduce((s, v) => s + v, 0) / f.length; };
/* is the n×n table exact at the noise step i (an index of LIGHT_NOISES) */
const clampI = i => Math.max(0, Math.min(LIGHT_NOISES.length - 1, i | 0));
export const holdsAt = (n, i) => meshExact({ n, noise: rad(LIGHT_NOISES[clampI(i)]) }) >= LIGHT_EXACT;
/* the most noise (a step) the n×n table stays exact at, every step below it too (null: not even without noise) */
export function edgeOf(n) { let at = null; for (let i = 0; i < LIGHT_NOISES.length; i++) { if (holdsAt(n, i)) at = i; else break; } return at; }

/* The two goals. state: { n, noise (a step), table (the step at which the 4×4 was found at its edge, or null) }.
   table: the 4×4 exact at that step and no longer at one step more (the engine checks the step, never trusts it);
   size: at this noise the n×n table is not exact while the size below it is (n ≥ 4: the sizes of MESH_SIZES). */
export function meshGoal({ n = MESH_START.n, noise = MESH_START.noise, table = null } = {}) {
  const i = clampI(noise), edge4 = s => s != null && s < LIGHT_NOISES.length - 1 && holdsAt(4, s) && !holdsAt(4, s + 1);
  const tableNow = n === 4 && edge4(i), tableOk = edge4(table == null ? null : clampI(table)) || tableNow;
  const k = MESH_SIZES.indexOf(n), below = k > 0 ? MESH_SIZES[k - 1] : null;
  const size = below != null && !holdsAt(n, i) && holdsAt(below, i);
  return { table: tableOk, tableNow, size, below, exact: meshExact({ n, noise: rad(LIGHT_NOISES[i]) }), ok: tableOk && size };
}
export const checkLightMesh = state => meshGoal(state || {}).ok;
