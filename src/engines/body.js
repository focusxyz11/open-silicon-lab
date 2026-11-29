/* Body and world: where the work of seeing is done (the core question home.q.body; its card at #/q/body, its lens at the
   block and on your stack). A small model, pure, no DOM; tests in tests/body.test.mjs.

   A scene seen twice by a small camera, 64 by 48 pixels of 8 bits, as a bright thing (a hand) passes 3 pixels to the
   right over a still, textured background. The job: find where the thing is now. The same job, with the work in three
   places:
     inside  the camera sends every pixel of every frame; the processor finds what changed
     sensor  each pixel compares itself with its last value, in the sensor, and sends only a change bigger than a
             step (its address and its sign), as an event camera does; the processor only adds them up
     lens    the optics blur the light over squares of 4 by 4 pixels before it lands (the material does that work, for
             no energy), and the sensor's 16 by 12 squares send their changes the same way
   sense(where) -> { sent (bits a frame across the wire), events, ops: { edge, inside }, energy: { move, compute, total }
   in pJ, moving (the share of the energy spent moving data), lost (the share of the scene's pixels whose value never
   reaches the processor), detail (the finest thing the processor can tell apart, in pixels), found, err (how far the
   place found is from the middle of the ground the thing has newly covered, in pixels), seen (what the processor gets: the frame, or the events) }.
   Energies from the lab's table (src/engines/paradigms.js E16, after Horowitz's 45 nm figures, facts.json
   energy-moving-data): a bit sent off the sensor costed as a sixteenth of a 16-bit read from far memory, an operation
   as a 16-bit add, wherever it is done. Round numbers, a model, not a camera's datasheet. */
import { E16 } from './paradigms.js';

export const SCENE = { w: 64, h: 48, r: 6, x0: 22, y: 24, shift: 3, bright: 235, depth: 8, step: 24, pool: 4 };
export const WHERE = ['inside', 'sensor', 'lens'];
export const E_BIT = E16.dram / 16, E_OP = E16.add;

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
let FRAMES = null;
/* the two frames: a smooth texture (a few seeded bumps) between 60 and 150, and the bright disc, 3 pixels further on */
export function frames() {
  if (FRAMES) return FRAMES;
  const { w, h, r, x0, y, shift, bright } = SCENE, R = rng(17), bumps = Array.from({ length: 14 }, () => [R() * w, R() * h, 4 + R() * 9, R() - 0.5]);
  const bg = new Float64Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bg[j * w + i] = 105 + bumps.reduce((s, [bx, by, br, a]) => s + 90 * a * Math.exp(-((i - bx) ** 2 + (j - by) ** 2) / (2 * br * br)), 0);
  const frame = cx => Uint8Array.from(bg, (v, k) => { const i = k % w, j = Math.floor(k / w); return (i - cx) ** 2 + (j - y) ** 2 <= r * r ? bright : Math.max(60, Math.min(150, Math.round(v))); });
  /* where it arrives: the middle of the pixels inside the disc now and not before (pixel centres at i + 0.5) */
  let ax = 0, ay = 0, an = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const inB = (i - x0 - shift) ** 2 + (j - y) ** 2 <= r * r, inA = (i - x0) ** 2 + (j - y) ** 2 <= r * r; if (inB && !inA) { ax += i + 0.5; ay += j + 0.5; an++; } }
  FRAMES = { a: frame(x0), b: frame(x0 + shift), at: [x0 + shift, y], arrive: [ax / an, ay / an] };
  return FRAMES;
}
const bitsFor = n => Math.ceil(Math.log2(n));
/* the frames blurred over squares of k by k (what a lens that pools the light lands on the sensor) */
function pooled(f, k) {
  const { w, h } = SCENE, W = w / k, H = h / k, out = new Float64Array(W * H);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out[Math.floor(j / k) * W + Math.floor(i / k)] += f[j * w + i] / (k * k);
  return { px: out, W, H };
}

export function sense(where = 'inside') {
  const F = frames(), { w, h, depth, step, pool } = SCENE, N = w * h;
  const k = where === 'lens' ? pool : 1, A = k > 1 ? pooled(F.a, k) : { px: F.a, W: w, H: h }, B = k > 1 ? pooled(F.b, k) : { px: F.b, W: w, H: h }, M = A.W * A.H;
  /* the changes bigger than a step: where the thing has come (brighter) and where it has left (darker) */
  const events = [];
  for (let q = 0; q < M; q++) { const d = B.px[q] - A.px[q]; if (Math.abs(d) > step / (k > 1 ? 2 : 1)) events.push({ x: (q % A.W) * k + k / 2, y: Math.floor(q / A.W) * k + k / 2, on: d > 0 ? 1 : 0, d }); }
  /* where the thing is now: the middle of the changes that brightened */
  const on = events.filter(e => e.on && e.d > 0), found = on.length ? [on.reduce((s, e) => s + e.x, 0) / on.length, on.reduce((s, e) => s + e.y, 0) / on.length] : [NaN, NaN];
  /* how far that is from the middle of the ground the thing has truly newly covered (from the scene itself) */
  const err = Math.hypot(found[0] - F.arrive[0], found[1] - F.arrive[1]);
  let sent, ops, lost;
  if (where === 'inside') { sent = N * depth; ops = { edge: 0, inside: 2 * N }; lost = 0; }
  else { sent = events.length * (bitsFor(M) + 1); ops = { edge: M, inside: events.length }; lost = 1 - events.length * k * k / N; }
  const move = sent * E_BIT, compute = (ops.edge + ops.inside) * E_OP, total = move + compute;
  return { where, sent, events, ops, energy: { move, compute, total }, moving: move / total, lost: Math.max(0, lost), detail: k, found, err, seen: where === 'inside' ? 'frame' : 'events' };
}
