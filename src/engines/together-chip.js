/* Together at the chip (#1057): one job split over many cores, judged by what it costs in time and energy at the same
   answer. The chip's level of parts acting together (docs/TOGETHER.md), built on src/engines/together.js: each history
   is seeded, a fan is 100 of them, and nothing here calls Math.random. No view yet: it stands alone.

   The job: the gate's density task (src/engines/cells.js), scaled to cores. A ring of n cells (odd), each 0 or 1 by a
   coin flip, runs the GKL rule (cells.js 'lean' at reach 3) until every cell holds one value, or until 2 n rounds have
   gone (then it has no answer; a job ends at a check, so the first one at or after them). On one core the job is a plain loop. On c cores each core holds a stretch of the ring
   (n / c cells) and must hear the cells its neighbours hold at its edges: every `depth` rounds the cores exchange a
   halo of depth x 3 cells each side and recompute its shrinking edge themselves (more work, fewer exchanges: a real
   trade-off, ghost cells), and every `check` exchanges they ask together whether the ring has agreed (a reduction
   up and down a tree of cores). The answer must be the one core's on the same start; time x energy is the judge.

   How the cores share their edges (organization):
     halo     each core sends its edge to its two neighbours as a message and waits for theirs: a message costs a few
              instructions to send and receive, one hop of wire and its latency.
     shared   the ring lives in one coherent shared memory: no instructions for a message, but a neighbour's edge comes
              as a whole cache line through the line's home in the mesh (three legs: ask the home, the home asks the
              owner, the owner sends), with an invalidation besides; farther as the mesh grows.
     stale    messages as halo, but no core waits for them: each computes with the edge its neighbours sent a window
              before. No waiting, and a different ring: its answer may not be one core's, and the judge says so.

   What it costs (every figure computed from the carry's chip, src/engines/path.js, and the marked guesses below):
     compute  every cell update (CELL_INSTR instructions) at the chip's energy an instruction; the edge recomputed
              (reach x depth x (depth - 1) updates a core a window) counts too
     sync     the messages' instructions, their bits on the wire (WIRE_BIT a bit a mm, the core pitch from the carry's
              die area) and their latency (HOP_CYCLES a hop), or the shared lines' bits and legs
     check    the agreement scan (a 32-bit word of cells an instruction) and the reduction's messages
     idle     a core waiting (for the slowest, for a message, for the check) draws IDLE of its running power
   The one core runs no sync and no reduction. Nothing here is measured: the costs are the carry's and the guesses',
   and a figure with no engine behind it is a guess in GUESSES (where it is set, its range), never hidden.

   The judge (#668: never one dial's position; #755: credited when it beats your own best or the field's):
     wrong    a history's answer is not the one core's on the same start (stale can do this)
     loses    the same answers, and time x energy no better than one core's: the split does not pay
     pays     better than one core, not better than the field's best
     beats    better than the field's best: the textbook split (halo, an exchange and a check every round) at the best
              number of cores of CORES_FIELD, worked out by the engine (field)
   credited: the same answers, and better than the field's best or than `own` (your best, a time x energy), if given.
   The fan's time x energy is its mean time times its mean energy (the hundred jobs run one after another).

   The four dials of Emergence: scale (cores), organization (share), information exchange (depth: rounds between
   exchanges), feedback (check: exchanges between agreement checks). Given: n, the job's size.

   What it gives:
     SHARES, DIALS, CORES_FIELD, GUESSES, PARTS, REACH
     dialsOf(o)                the dials with defaults filled in and held to their ranges (n odd)
     chipOf(o)                 the core the job runs on: o.chip ({ clock, cpi, energy, area }, the carry's chip hands),
                               or today's stack's carry
     capOf(n)                  the rounds a job may take (2 n); it ends at the first check at or after it (endOf(n, w))
     reference(n, seed, upto)  the one core's ring { at (the round it agreed, or -1 if not by upto), value }, cached
     roundsOf(at, n, w)        the rounds a job runs when checks fall every w rounds
     answerOf(n, seed, w)      the one core's job with checks every w rounds { at, answer (0, 1 or null), rounds }
     model(o)                  the split in together.js's form { periods: windows, start, step, end }, cell by cell
     history(o, seed)          one job { seed, answer, same, rounds, time, energy, parts: { time {..}, energy {..} } }
     cost(o, { k, seed })      a fan { runs, same, time, energy, product, parts (means) }
     field(n)                  the field's best { product, cores } (cached)
     judge(o, { own, k, seed }) { verdict, credited, beatsOwn, beatsField, product, one, field, parts, same, k }
   No English here: a view names the ids. */

import { run, fan, HISTORIES } from './together.js';
import { startOf, stepRow } from './cells.js';
import { carry, stackOf } from './path.js';

export const SHARES = ['halo', 'shared', 'stale'];
export const REACH = 3;                      // the GKL rule reads three cells away (cells.js 'lean' at reach 3)
const RULE = { rule: 'lean', reach: REACH };

export const DIALS = {
  cores: { min: 1,  max: 64,  def: 8 },          // scale: how many cores share the job
  share: { ids: SHARES, def: 'halo' },          // organization: how the cores share their edges
  depth: { min: 1,  max: 32,  def: 1 },          // information exchange: rounds between exchanges
  check: { min: 1,  max: 32,  def: 1 },          // feedback: exchanges between agreement checks
  n:     { min: 49, max: 599, def: 599 }         // given: the job's cells (odd)
};
/* the field's split: the textbook (halo, depth 1, check 1) at each of these core counts, the best kept */
export const CORES_FIELD = [1, 2, 4, 8, 16, 32, 64];

/* ---- the guesses (a registry, as src/data/fidelity.js keeps them: each where it is set and its range) ---- */
export const CELL_INSTR = 4;          // instructions one cell's update takes (read three cells, a majority, a store)
export const MSG_INSTR = 40;          // instructions a message takes to send and receive (software, both ends)
export const HOP_CYCLES = 20;         // clock cycles a message takes one hop between neighbouring cores
export const WIRE_BIT = 0.1e-12;      // joules to move one bit one millimetre on the chip
export const HEADER_BITS = 64;        // a message's address and kind, besides its load
export const LINE_BITS = 512;         // a cache line, the least a coherent memory moves
export const IDLE = 0.3;              // the share of a core's running power it draws while it waits
const GUESS = (at, range) => ({ f: 'idea', status: 'guess', by: 'together-chip', at, range });
export const GUESSES = {
  /* from a hand-packed word of cells (fewer) to a plain loop with a load per cell read (more) */
  'chip-cell-instr': GUESS('CELL_INSTR', [2, 12]),
  /* from a core with a message unit in hardware to a software stack's send and receive */
  'chip-msg-instr': GUESS('MSG_INSTR', [5, 400]),
  /* from one router and a short link to a slow network on chip */
  'chip-hop-cycles': GUESS('HOP_CYCLES', [3, 100]),
  /* the energy of a bit a millimetre on an on-chip wire, from a low-swing link to a long full-swing one */
  'chip-wire-bit': GUESS('WIRE_BIT', [0.02e-12, 0.5e-12]),
  'chip-header-bits': GUESS('HEADER_BITS', [16, 128]),
  'chip-line-bits': GUESS('LINE_BITS', [256, 1024]),
  /* from a core whose clock and supply are gated while it waits to one that only stops switching */
  'chip-idle': GUESS('IDLE', [0.05, 0.6])
};
/* the guesses each part of the cost leans on (the carry's chip is the path engine's, computed or marked there) */
export const PARTS = {
  compute: ['chip-cell-instr'],
  sync: ['chip-msg-instr', 'chip-hop-cycles', 'chip-wire-bit', 'chip-header-bits', 'chip-line-bits'],
  check: ['chip-msg-instr', 'chip-hop-cycles', 'chip-wire-bit', 'chip-header-bits'],
  idle: ['chip-idle']
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);
const int = (v, D) => Math.round(clamp(num(v, D.def), D.min, D.max));

export function dialsOf(o = {}) {
  let n = int(o.n, DIALS.n); if (n % 2 === 0) n = n + 1 > DIALS.n.max ? n - 1 : n + 1;
  const share = SHARES.includes(o.share) ? o.share : DIALS.share.def;
  return { cores: int(o.cores, DIALS.cores), share, depth: int(o.depth, DIALS.depth), check: int(o.check, DIALS.check), n };
}

/* the core: the carry's chip hands, yours or today's stack's (computed once) */
let TODAY = null;
export function chipOf(o = {}) {
  const c = o.chip;
  if (c && c.clock > 0 && c.energy > 0 && c.area > 0) return { clock: c.clock, cpi: c.cpi > 0 ? c.cpi : 1, energy: c.energy, area: c.area };
  if (!TODAY) { const h = carry(stackOf()).rungs.chip.hands; TODAY = { clock: h.clock, cpi: h.cpi, energy: h.energy, area: h.area }; }
  return TODAY;
}

export const capOf = n => 2 * n;

/* the one core's ring, stepped round by round until it agrees, as far as asked (cached by size and seed, extended on
   demand): { at (the round the ring first held one value, or -1 if not by `upto`), value (0 or 1, or null) } */
const REF = new Map();
export function reference(nIn, seed = 1, upto = capOf(dialsOf({ n: nIn }).n)) {
  const n = dialsOf({ n: nIn }).n, key = n + ':' + seed, one = r => { const v = r[0]; for (let i = 1; i < r.length; i++) if (r[i] !== v) return -1; return v; };
  let R = REF.get(key);
  if (!R) { const row = startOf(n, seed), v = one(row); R = { row, t: 0, at: v >= 0 ? 0 : -1, value: v >= 0 ? v : null }; REF.set(key, R); }
  while (R.at < 0 && R.t < upto) { R.row = stepRow(R.row, RULE, R.t); R.t++; const v = one(R.row); if (v >= 0) { R.at = R.t; R.value = v; } }
  return R.at >= 0 && R.at <= upto ? { at: R.at, value: R.value } : { at: -1, value: null };
}

/* the job ends at the first check that sees the ring agreed, or at the first check at or after the cap (checks fall
   every w rounds): the rounds it runs, and its answer (the value agreed, or null), the same on one core or many */
export const endOf = (n, w) => Math.ceil(capOf(n) / w) * w;
export function roundsOf(at, n, w) { const end = endOf(n, w); return at >= 0 && at <= end ? Math.max(w, Math.ceil(at / w) * w) : end; }
export function answerOf(nIn, seed, w) { const n = dialsOf({ n: nIn }).n, r = reference(n, seed, endOf(n, w)); return { at: r.at, answer: r.value, rounds: roundsOf(r.at, n, w) }; }

/* the stretches: core i holds cells [start, start + len) */
const stretches = (n, c) => Array.from({ length: c }, (_, i) => { const a = Math.floor(i * n / c), b = Math.floor((i + 1) * n / c); return { start: a, len: b - a }; });

/* the split itself, in together.js's form: a period is a window of `depth` rounds. Each core copies its stretch and a
   halo of depth x reach cells each side (from the ring as it stands, or, stale, as it stood a window before), steps
   its copy `depth` rounds (the edge going wrong by reach a round, exactly the halo's width) and writes its stretch
   back. Agreement is seen only at a check. The history's generator is not drawn from: the job is deterministic from
   its start, so the fan's spread is the starts' */
export function model(o = {}) {
  const d = dialsOf(o), n = d.n, H = d.depth * REACH, S = stretches(n, d.cores), w = d.depth * d.check;
  const periods = endOf(n, w) / d.depth;
  return {
    periods,
    start(seed) { const row = startOf(n, seed); return { seed, row, prev: row, rounds: 0, at: -1, answer: null }; },
    step(st) {
      if (st.at >= 0 || st.rounds >= endOf(n, w)) return;
      const cur = st.row, src = d.share === 'stale' ? st.prev : cur, next = new Uint8Array(n);
      if (d.cores === 1) { let r = cur; for (let j = 0; j < d.depth; j++) r = stepRow(r, RULE, st.rounds + j); next.set(r); }
      else for (const s of S) {
        const L = s.len + 2 * H; let ext = new Uint8Array(L);
        for (let j = 0; j < L; j++) { const g = ((s.start - H + j) % n + n) % n, mine = j >= H && j < H + s.len; ext[j] = mine ? cur[g] : src[g]; }
        for (let j = 0; j < d.depth; j++) ext = stepRow(ext, RULE, st.rounds + j);
        next.set(ext.subarray(H, H + s.len), s.start);
      }
      st.prev = cur; st.row = next; st.rounds += d.depth;
      if (st.rounds % w === 0) { const v = next[0]; if (next.every(x => x === v)) { st.at = st.rounds; st.answer = v; } }
    },
    end: st => ({ seed: st.seed, answer: st.answer, rounds: st.at >= 0 ? st.at : st.rounds, row: st.row })
  };
}

/* what a job of `rounds` rounds costs on the split (the parts in seconds and joules) */
function costOf(d, rounds, chip) {
  const { cores: c, depth: s, check: k, n, share } = d, H = s * REACH;
  const tI = chip.cpi / chip.clock, tC = 1 / chip.clock, P = chip.energy / tI, pitch = Math.sqrt(chip.area * 100);   // mm, the area in cm²
  const windows = rounds / s, checks = rounds / (s * k), seg = Math.ceil(n / c);
  /* compute: each core's stretch, and its recomputed edge (reach x (s - 1 + s - 2 + ... + 0) x 2 sides) */
  const edge = c > 1 ? REACH * s * (s - 1) : 0, coreInstr = CELL_INSTR * (s * seg + edge), allInstr = CELL_INSTR * (s * n + c * edge);
  const tCompute = windows * coreInstr * tI, eCompute = windows * allInstr * chip.energy;
  /* sync: the halo, once a window */
  let tSync = 0, eSync = 0, busySync = 0;
  if (c > 1) {
    const hops = Math.max(1, Math.ceil(H / seg));
    if (share === 'shared') {
      const legs = 3, far = Math.max(1, (2 / 3) * Math.sqrt(c)), lines = Math.ceil(H / LINE_BITS);
      tSync = windows * legs * HOP_CYCLES * far * hops * tC;
      eSync = windows * c * 2 * (lines * LINE_BITS + 2 * HEADER_BITS) * far * hops * pitch * WIRE_BIT;
    } else {
      busySync = windows * 2 * MSG_INSTR * tI;
      tSync = busySync + (share === 'stale' ? 0 : windows * HOP_CYCLES * hops * tC);
      eSync = windows * c * (2 * MSG_INSTR * chip.energy + 2 * (H + HEADER_BITS) * hops * pitch * WIRE_BIT);
    }
  }
  /* check: a scan of the stretch a word at a time, and a reduction up and down a tree of cores */
  const scan = Math.ceil(seg / 32), levels = c > 1 ? Math.ceil(Math.log2(c)) : 0, msgs = c > 1 ? 2 * (c - 1) : 0;
  const tCheck = checks * (scan * tI + levels * 2 * (HOP_CYCLES * tC + MSG_INSTR * tI));
  const eCheck = checks * (Math.ceil(n / 32) * chip.energy + msgs * (MSG_INSTR * chip.energy + HEADER_BITS * pitch * WIRE_BIT));
  const time = tCompute + tSync + tCheck;
  /* idle: every core is powered the whole time; what it does not spend working it spends waiting */
  const busyAll = windows * allInstr * tI + c * busySync + checks * (c * scan + msgs * MSG_INSTR) * tI;
  const eIdle = c > 1 ? IDLE * P * Math.max(0, c * time - busyAll) : 0;
  const energy = eCompute + eSync + eCheck + eIdle;
  return { time, energy, parts: { time: { compute: tCompute, sync: tSync, check: tCheck }, energy: { compute: eCompute, sync: eSync, check: eCheck, idle: eIdle } } };
}

/* one job: the split's answer (exact halos give the one core's ring, so they read its cached history; stale runs the
   split cell by cell) and what it cost */
export function history(o = {}, seed = 1) {
  const d = dialsOf(o), ref = answerOf(d.n, seed, d.depth * d.check);
  let { answer, rounds } = ref;
  if (d.share === 'stale' && d.cores > 1) ({ answer, rounds } = run(model(d), seed));
  return Object.assign({ seed, answer, same: answer === ref.answer, rounds }, costOf(d, rounds, chipOf(o)));
}

const fanOf = (o, k, seed) => fan({ periods: 0, start: s => s, step() {}, end: s => history(o, s) }, k, seed);

export function cost(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const runs = fanOf(o, k, seed), m = f => runs.reduce((a, h) => a + f(h), 0) / runs.length;
  const time = m(h => h.time), energy = m(h => h.energy);
  const parts = { time: {}, energy: {} };
  for (const g of ['time', 'energy']) for (const p of Object.keys(runs[0].parts[g])) parts[g][p] = m(h => h.parts[g][p]);
  return { runs, same: runs.filter(h => h.same).length, time, energy, product: time * energy, parts };
}

/* the field's best: the textbook split at the best core count, on today's chip or the one given */
const FIELD = new Map();
export function field(nIn, o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const n = dialsOf({ n: nIn }).n, chip = chipOf(o), key = [n, chip.clock, chip.cpi, chip.energy, chip.area, k, seed].join(':');
  if (FIELD.has(key)) return FIELD.get(key);
  let best = null;
  for (const cores of CORES_FIELD) {
    const f = cost({ n, cores, share: 'halo', depth: 1, check: 1, chip }, { k, seed });
    if (!best || f.product < best.product) best = { product: f.product, cores, time: f.time, energy: f.energy };
  }
  FIELD.set(key, best); return best;
}

export function judge(o = {}, { own = null, k = HISTORIES, seed = 1 } = {}) {
  const d = dialsOf(o), chip = chipOf(o), f = cost(Object.assign({}, d, { chip }), { k, seed });
  const one = cost({ n: d.n, cores: 1, share: 'halo', depth: 1, check: 1, chip }, { k, seed }).product, best = field(d.n, { chip }, { k, seed });
  const same = f.same === f.runs.length, beatsField = same && f.product < best.product, beatsOwn = same && Number.isFinite(own) && f.product < own;
  const verdict = !same ? 'wrong' : beatsField ? 'beats' : f.product < one ? 'pays' : 'loses';
  return { verdict, credited: beatsField || beatsOwn, beatsOwn, beatsField, product: f.product, time: f.time, energy: f.energy, one, field: best, parts: f.parts, same: f.same, k: f.runs.length, dials: d };
}
