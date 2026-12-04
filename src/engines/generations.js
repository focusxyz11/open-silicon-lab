/* Machines that build machines (#865; docs/QUESTIONS.md, content/self.md "The visual system: Generations"): a machine
   that builds a copy of itself from its description, and the copy's copy, generation after generation. Pure, no DOM,
   no words (ids only; the card's words are qc.self.* in src/i18n/en/cards.json). Tests in tests/generations.test.mjs.

   A machine is a row of NAND gates (src/engines/evolve.js writes the same row: a gate reads two earlier things, the
   three inputs a, b, c or a gate before it; here every gate is a NAND, the one gate the Avida world gives its digital
   organisms and the one src/engines/nandsearch.js searches with). Its description is the row itself: for each gate,
   the two things it reads.

   How rich a machine is (richOf): how many of the twelve JOBS it does, a job being a truth table over the inputs that
   at least one of its gates computes. The jobs climb from one gate (NOT, NAND) to eight (the parity of three): the nine
   logic functions of two inputs (NOT, NAND, AND, OR-NOT, OR, AND-NOT, NOR, XOR, EQU, the nine tasks of the Avida
   experiments) and three of three inputs (a choice of a or b by c, the majority, the parity), in the order of the
   fewest gates each needs (NANDS, found by this engine's own search over every circuit that small, fewest()). Every
   gate is evaluated on all eight patterns at once, as evolve.js run() does.

   Building (build): the machine reads its description and builds a child, copying each of its parts (the two inputs of
   each gate) and getting one wrong with the chance err (a wrong part reads any earlier thing, at random). The test
   (next): it builds `choose` children and keeps the one that does the most jobs (the first of equals); with choose 1
   there is no test, and whatever was built builds next. The parent is never kept: each generation is built by the one
   before. FIRST is the first machine: a person's design that does seven of the jobs (NOT, NAND, AND, OR, NOR, XOR, and
   OR-NOT on the way to XOR) on nine gates, its other fifteen spare (each a NOT of a).

   line(err, choose, seed) runs GENS generations and gives each one's machine and jobs; law(err, choose) runs RUNS
   seeds and gives how many ended richer, poorer or the same as the first. Seeded (rng, below), so the picture stands
   still under the same hands. What it shows, run by the tests: copied without a mistake, every generation is the
   first; copied with mistakes and no test, the line grows poorer; with a test choosing among a few copies and few
   mistakes it grows richer than the person's design; with too many mistakes even the test cannot hold it. */
/* seeded numbers (xorshift, as evolve.js rng: that engine belongs to the labs, so it is written again here, not imported) */
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

export const INPUTS = { a: 0xF0, b: 0xCC, c: 0xAA };
const IN = [INPUTS.a, INPUTS.b, INPUTS.c], I = IN.length, MASK = 0xFF;
const { a: A, b: B, c: C } = INPUTS;
export const JOBS = [
  { id: 'not', f: ~A & MASK },
  { id: 'nand', f: ~(A & B) & MASK },
  { id: 'and', f: A & B },
  { id: 'orn', f: (A | ~B) & MASK },
  { id: 'or', f: A | B },
  { id: 'andn', f: A & ~B & MASK },
  { id: 'nor', f: ~(A | B) & MASK },
  { id: 'xor', f: A ^ B },
  { id: 'mux', f: (C & A) | (~C & B & MASK) },
  { id: 'equ', f: ~(A ^ B) & MASK },
  { id: 'maj', f: (A & B) | (B & C) | (A & C) },
  { id: 'par', f: A ^ B ^ C }
];
/* the fewest NAND gates each job needs, from fewest(): a test checks every one up to six; the parity of three needs eight
   (two XORs of four), and fewest(par, 7) finds none of seven (about six seconds, run once, too slow for the tests: they
   check none of six does and that eight do) */
export const NANDS = { not: 1, nand: 1, and: 2, orn: 2, or: 3, andn: 3, nor: 4, xor: 4, equ: 5, mux: 4, maj: 6, par: 8 };

export const SIZE = 24, GENS = 60, RUNS = 12;
/* the person's design: NOT a, NOT b, NAND, AND, OR, NOR, then XOR from four NANDs; fifteen spare gates, each NOT a */
export const FIRST = [[0, 0], [1, 1], [0, 1], [5, 5], [3, 4], [7, 7], [0, 5], [1, 5], [9, 10]].concat(Array.from({ length: SIZE - 9 }, () => [0, 0]));

/* every gate's truth table, all eight patterns at once */
export function tables(m) {
  const v = IN.slice();
  for (const [x, y] of m) v.push(~(v[x] & v[y]) & MASK);
  return v.slice(I);
}
/* the jobs a machine does: for each job, the first gate that computes it, or -1 */
export function jobsOf(m) {
  const T = tables(m);
  return JOBS.map(j => T.indexOf(j.f));
}
export const richOf = m => jobsOf(m).filter(k => k >= 0).length;

/* a child built from the description, each part copied wrong with the chance err */
export function build(m, err, r) {
  return m.map(([x, y], k) => [r() < err ? Math.floor(r() * (I + k)) : x, r() < err ? Math.floor(r() * (I + k)) : y]);
}
/* one generation: choose children built, the richest kept (the first of equals) */
export function next(m, err, choose, r) {
  let best = null, rb = -1;
  for (let i = 0; i < Math.max(1, choose); i++) { const c = build(m, err, r), rc = richOf(c); if (rc > rb) { best = c; rb = rc; } }
  return best;
}
/* one run: every generation's machine, the jobs it does (jobsOf) and how many (rich) */
export function line(err, choose, seed = 1, gens = GENS) {
  const r = rng(seed), out = [];
  let m = FIRST;
  for (let g = 0; g <= gens; g++) { if (g) m = next(m, err, choose, r); const jobs = jobsOf(m); out.push({ m, jobs, rich: jobs.filter(k => k >= 0).length }); }
  return out;
}
/* RUNS seeds: the first run whole (one), each run's jobs generation by generation, and how many ended richer, poorer or
   the same as the first machine. Kept by its hands, so a picture asks again for nothing */
const KEPT = new Map();
export function law(err, choose, runs = RUNS, gens = GENS) {
  const key = [err, choose, runs, gens].join(); if (KEPT.has(key)) return KEPT.get(key);
  const first = richOf(FIRST), one = line(err, choose, 1, gens), all = [one.map(g => g.rich)];
  for (let s = 2; s <= runs; s++) all.push(line(err, choose, s, gens).map(g => g.rich));
  const end = all.map(x => x[x.length - 1]);
  const L = { err, choose, first, one, runs: all, richer: end.filter(n => n > first).length, poorer: end.filter(n => n < first).length, same: end.filter(n => n === first).length, mean: end.reduce((s, n) => s + n, 0) / end.length };
  if (KEPT.size > 64) KEPT.clear();
  KEPT.set(key, L); return L;
}

/* the card's two hands (src/v2/qcpics4.js PICS.self): how often a part is copied wrong (↔) and how many copies the test
   chooses from (↕; one: no test) */
export const ERRS = [0, 0.005, 0.01, 0.02, 0.03, 0.05, 0.08, 0.12, 0.2, 0.3];
export const CHOOSE = [1, 2, 4, 8, 16];
const at = (list, u) => list[Math.round(Math.max(0, Math.min(1, u)) * (list.length - 1))];
export const errAt = u => at(ERRS, u);
export const chooseAt = v => at(CHOOSE, v);

/* the fewest NAND gates that compute a truth table, by trying every circuit of 1, 2, … gates (each gate reading two
   earlier things) until one has a gate that computes it; up to most gates (null: more than that) */
export function fewest(f, most = 8) {
  const seen = new Set();
  function grow(v, left) {
    if (!left) return false;
    for (let x = 0; x < v.length; x++) for (let y = x; y < v.length; y++) {
      const g = ~(v[x] & v[y]) & MASK;
      if (g === f) return true;
      if (v.includes(g)) continue;
      const key = left + ':' + v.concat(g).slice(I).sort((p, q) => p - q).join(',');
      if (seen.has(key)) continue; seen.add(key);
      if (grow(v.concat(g), left - 1)) return true;
    }
    return false;
  }
  if (IN.includes(f)) return 0;
  for (let n = 1; n <= most; n++) { seen.clear(); if (grow(IN.slice(), n)) return n; }
  return null;
}
