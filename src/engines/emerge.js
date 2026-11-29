/* Emergence: what parts can do together that none can alone (the core question home.q.emerge; its card at #/q/emerge,
   its lens at the block and on your stack). Two small models, pure, no DOM; tests in tests/emerge.test.mjs.

   1. A field of parts (bond percolation on a square grid). n by n parts, each joined to its right and lower neighbour
      by a link that is there with a chance p (exchange). No part reaches across the field; a group of joined parts
      may. Each link carries a fixed random number of its own (seeded), and is there when that number is under p, so
      raising p only ever adds links: the field you see grows, it is never drawn again.
        field(n, p, seed)   the links there, every part's group, the biggest group and whether a group joins the left
                            edge to the right one (spans), with the parts of that way across
        threshold(n, seed)  the exchange at which this field first spans: the links added in order of their numbers
                            until the two edges join
        chance(n, p, k)     of k fields of this size (seeds 1..k), the share that span at exchange p
      On an endless grid the step is exactly at a half (Kesten 1980, facts.json emerge-kesten-1980); a small field
      steps early or late at random, and the bigger the field, the sharper the step.

   2. Gates that do together what none does alone, simulated gate by gate (for the lens at the block):
        latch(loop)        two NOR gates, the output of each into the other when the loop is closed: set, then let go.
                           It still holds its 1 only when the loop is closed (feedback).
        adder(k, a, b)     k full adders of nine NAND gates each, the carry of each into the next: one adds two bits,
                           k chained add two numbers of k bits.
        widest(k)          checks the chain against every sum (k up to 6) or 400 seeded ones, and gives the largest
                           number it adds right (0 if any sum is wrong). */

export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* the links of a field: across (h, (n - 1) per row) and down (v, (n - 1) per column), each its own number in [0, 1) */
const LINKS = new Map();
export function links(n, seed = 1) {
  const key = n + '/' + seed; if (LINKS.has(key)) return LINKS.get(key);
  const r = rng(seed * 7919 + n), h = new Float64Array(n * (n - 1)), v = new Float64Array(n * (n - 1));
  for (let i = 0; i < h.length; i++) { h[i] = r(); v[i] = r(); }
  const out = { n, h, v }; if (LINKS.size > 400) LINKS.clear(); LINKS.set(key, out); return out;
}
/* across: the link from part (x, y) to (x + 1, y) is h[y * (n - 1) + x]; down: from (x, y) to (x, y + 1) is v[x * (n - 1) + y] */
const hAt = (n, x, y) => y * (n - 1) + x, vAt = (n, x, y) => x * (n - 1) + y;

function groups(size) {
  const up = Int32Array.from({ length: size }, (_, i) => i);
  const find = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  return { up, find, join: (a, b) => { a = find(a); b = find(b); if (a !== b) up[a] = b; return a !== b; } };
}

export function field(n, p, seed = 1) {
  n = Math.max(2, Math.round(n));
  const L = links(n, seed), N = n * n, G = groups(N), h = new Uint8Array(L.h.length), v = new Uint8Array(L.v.length);
  for (let y = 0; y < n; y++) for (let x = 0; x < n - 1; x++) if (L.h[hAt(n, x, y)] < p) { h[hAt(n, x, y)] = 1; G.join(y * n + x, y * n + x + 1); }
  for (let x = 0; x < n; x++) for (let y = 0; y < n - 1; y++) if (L.v[vAt(n, x, y)] < p) { v[vAt(n, x, y)] = 1; G.join(y * n + x, (y + 1) * n + x); }
  const of = Int32Array.from({ length: N }, (_, i) => G.find(i)), size = new Map();
  for (let i = 0; i < N; i++) size.set(of[i], (size.get(of[i]) || 0) + 1);
  let big = of[0]; for (const [k, s] of size) if (s > size.get(big)) big = k;
  /* a way across: a group with a part on the left edge and a part on the right */
  const left = new Set(); for (let y = 0; y < n; y++) left.add(of[y * n]);
  let across = -1; for (let y = 0; y < n; y++) if (left.has(of[y * n + n - 1])) { across = of[y * n + n - 1]; break; }
  return { n, p, h, v, of, big, bigSize: size.get(big), share: size.get(big) / N, spans: across >= 0, across };
}

const TH = new Map();
export function threshold(n, seed = 1) {
  n = Math.max(2, Math.round(n));
  const key = n + '/' + seed; if (TH.has(key)) return TH.get(key);
  const L = links(n, seed), N = n * n, G = groups(N + 2), LEFT = N, RIGHT = N + 1, all = [];
  for (let y = 0; y < n; y++) { G.join(y * n, LEFT); G.join(y * n + n - 1, RIGHT); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n - 1; x++) all.push([L.h[hAt(n, x, y)], y * n + x, y * n + x + 1]);
  for (let x = 0; x < n; x++) for (let y = 0; y < n - 1; y++) all.push([L.v[vAt(n, x, y)], y * n + x, (y + 1) * n + x]);
  all.sort((a, b) => a[0] - b[0]);
  let at = 1; for (const [r, a, b] of all) { G.join(a, b); if (G.find(LEFT) === G.find(RIGHT)) { at = r; break; } }
  if (TH.size > 4000) TH.clear(); TH.set(key, at); return at;
}
/* the share of k fields of size n that span at exchange p (a field spans once p passes its threshold: its link is there
   when its number is under p) */
export const FIELDS = 200;
export function chance(n, p, k = FIELDS) { let s = 0; for (let i = 1; i <= k; i++) if (threshold(n, i) < p) s++; return s / k; }
/* how sharp the step is: the exchange between which the chance climbs from a tenth to nine tenths */
export function step(n, k = FIELDS) {
  const t = Array.from({ length: k }, (_, i) => threshold(n, i + 1)).sort((a, b) => a - b);
  return { lo: t[Math.floor(0.1 * (k - 1))], mid: t[Math.floor(0.5 * (k - 1))], hi: t[Math.ceil(0.9 * (k - 1))] };
}

/* ---- gates that do together what none does alone ---- */
const NOR = (a, b) => (a | b) ^ 1, NAND = (a, b) => (a & b) ^ 1;
/* two NOR gates: q = NOR(reset, q̄), q̄ = NOR(set, q fed back, or 0 when the loop is open). Set for three ticks, then
   let go for five: does q still hold its 1? trace is q at every tick */
export function latch(loop = true) {
  let q = 0, qb = 1; const trace = [];
  const tick = (s, r) => { for (let k = 0; k < 4; k++) { const q2 = NOR(r, qb), qb2 = NOR(s, loop ? q2 : 0); q = q2; qb = qb2; } trace.push(q); };
  for (let i = 0; i < 3; i++) tick(1, 0);
  for (let i = 0; i < 5; i++) tick(0, 0);
  return { held: q === 1, trace };
}
/* one full adder of nine NAND gates */
function full(a, b, c) {
  const n1 = NAND(a, b), n2 = NAND(a, n1), n3 = NAND(b, n1), x = NAND(n2, n3), n5 = NAND(x, c), n6 = NAND(x, n5), n7 = NAND(c, n5);
  return { s: NAND(n6, n7), c: NAND(n5, n1) };
}
export const GATES_PER_ADDER = 9;
export function adder(k, a, b) {
  let c = 0, s = 0;
  for (let i = 0; i < k; i++) { const r = full((a / 2 ** i) & 1, (b / 2 ** i) & 1, c); s += r.s * 2 ** i; c = r.c; }
  return s + c * 2 ** k;
}
export function widest(k) {
  const top = 2 ** k, r = rng(31 + k), pairs = [];
  if (k <= 6) { for (let a = 0; a < top; a++) for (let b = 0; b < top; b++) pairs.push([a, b]); }
  else for (let i = 0; i < 400; i++) pairs.push([Math.floor(r() * top), Math.floor(r() * top)]);
  pairs.push([top - 1, top - 1]);
  return pairs.every(([a, b]) => adder(k, a, b) === a + b) ? top - 1 : 0;
}
