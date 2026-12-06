/* Vote (#802): how can a whole be more reliable than its parts? (von Neumann 1956, the `vn` lens). Parts acting
   together at the block, on the shared engine (src/engines/together.js, #801). A prototype, judged by looking
   (docs/prototypes/802/ on the branch claude/proto-802); this model merges, the picture waits there.

   A computation is a chain of GATES gates. A bit goes through them one after another; each gate, each time it is used,
   fails with a small chance (the parts' error, `error`): it flips the bit. Without copies the chain is right at the
   end only if an even number of gates failed.

   Each gate can be copied into a bundle of `copies` lines (von Neumann's multiplexing): every line goes through its
   own copy of the gate, and then through `stages` restoring stages, each a row of majority voters, one per line, each
   reading `inputs` lines of the bundle and giving the majority of what it read. The voters are parts too: each fails
   with the same chance. At the end one output voter reads the whole bundle and gives its majority; it is a part too
   and fails with the same chance (a bare chain needs no output voter).

   The four dials are the four of the Emergence question (docs/TOGETHER.md):
     copies   scale: how many lines in a bundle (odd, 1 to MAX_COPIES);
     wiring   organization: how each voter is wired to the bundle (WIRINGS):
                random  each row reads the bundle through `inputs` fresh random orderings, so every line is read
                        `inputs` times and no two voters lean on the same neighbours (von Neumann's permutations);
                ring    each voter reads its own line and its nearest neighbours: errors that sit side by side vote
                        together;
                shared  every voter reads the same first `inputs` lines: one vote, copied;
     inputs   information exchange: how many lines each voter reads (odd, 1 to MAX_INPUTS; never more than copies);
     stages   feedback: how many restoring rows after each gate (0 to MAX_STAGES).

   What it takes and what it says:
     history(o, seed)   one seeded history: the share of wrong lines after each gate, whether the chain ended right.
     fan(o, k, seed)    k seeded histories (100 by default): how many ended right, beside the same chain with no
                        copies (the bare chain, on the same seeds), each history's curve and the cost of both.
     cost(o)            the energy of one pass through the chain, counted in gate uses: copies x (1 + stages x a
                        voter's cost) for each gate, and the output voter. A voter reading k lines costs (k + 1) / 2
                        gate uses (a guess: it grows with what it reads, a 3-input voter as two gates).
     slope(o)           how steeply one gate and its restoring rows pull a bundle away from half wrong, for a bundle
                        so large its voters read independent lines (the random wiring as copies grow); the bundle can
                        be held near right only while this is above 1.
     threshold(o)       where slope(o) is exactly 1: the largest part error copies can still beat, in that large
                        bundle. Its limit as stages grow is limit(inputs), the threshold of noisy k-input majority
                        voting: 1/2 - 2^(k-2) / (k * C(k-1, (k-1)/2)), 1/6 for three inputs.
     meanField(o)       the share of wrong lines after each gate in that large bundle (the curve the fan follows).
     found(o, opts)     the threshold found by the fan itself: the smallest part error at which a large bundle no
                        longer ends right in most histories (the scan's steps, and the fan at each).
     verdict(o, k, seed) the challenge: right in at least GOAL of the fan's histories, and at what cost. The engine's
                        verdict is the result, never a dial's position (#668).
     cheapest(error, o) the cheapest winning setting on the dials' grid (GRID), for the note and the test.
     model(o)           the model as the shared engine runs it (together.js): its state, its step and its history.
   No English here: a view names the ids. Seeded: the same seed gives the same history, and nothing here calls
   Math.random. */

import { rng, HISTORIES, run, fan as fanOf } from './together.js';

export { rng, HISTORIES };

export const GATES = 50;           // the chain's length
export const MAX_COPIES = 99, MAX_INPUTS = 9, MAX_STAGES = 4;
export const WIRINGS = ['random', 'ring', 'shared'];
export const GOAL = 90;            // the challenge: right in at least 90 of 100 histories
export const CHALLENGE_ERROR = 0.02; // the challenge's parts: one use in fifty fails
export const DEFAULTS = { error: 0.02, copies: 1, wiring: 'random', inputs: 3, stages: 1, gates: GATES };

/* the dials' grid the challenge is searched on (cheapest) */
export const GRID = {
  copies: [1, 3, 5, 7, 9, 11, 15, 21, 31, 49, 99],
  wiring: WIRINGS,
  inputs: [3, 5, 7, 9],
  stages: [0, 1, 2, 3, 4]
};

const odd = (x, lo, hi) => { let v = Math.round(x); if (v % 2 === 0) v += 1; return Math.max(lo, Math.min(hi, v)); };

/* a setting held to the dials' ranges: odd copies and inputs, never more inputs than lines */
export function setting(o = {}) {
  const s = { ...DEFAULTS, ...o };
  const copies = odd(s.copies, 1, MAX_COPIES);
  const inputs = Math.min(odd(s.inputs, 1, MAX_INPUTS), copies);
  const stages = Math.max(0, Math.min(MAX_STAGES, Math.round(s.stages)));
  const wiring = WIRINGS.includes(s.wiring) ? s.wiring : 'random';
  const error = Math.max(0, Math.min(0.5, +s.error || 0));
  const gates = Math.max(1, Math.round(s.gates));
  return { error, copies, wiring, inputs, stages, gates };
}

/* the same chain with no copies and no voters */
export const bare = o => setting({ ...setting(o), copies: 1, inputs: 1, stages: 0 });

/* does this setting restore at all (one line, or one-input voters, or no rows, restore nothing) */
const restores = s => s.copies > 1 && s.inputs > 1 && s.stages > 0;

/* ---- the model, as the shared engine runs it ---- */
export function model(o = {}) {
  const s = setting(o), n = s.copies, k = s.inputs, h = (k - 1) >> 1;
  return {
    periods: s.gates,
    start: seed => ({ seed, lines: new Uint8Array(n), next: new Uint8Array(n), perm: new Uint16Array(n), reads: new Uint8Array(n), wrong: new Float64Array(s.gates) }),
    step(st, t, r) {
      st.r = r;
      const { lines, next, perm, reads } = st;
      for (let i = 0; i < n; i++) if (r() < s.error) lines[i] ^= 1;            // each line's own gate
      if (restores(s)) for (let row = 0; row < s.stages; row++) {
        if (s.wiring === 'random') {
          reads.fill(0);
          for (let p = 0; p < k; p++) {                                         // one fresh ordering per input
            for (let i = 0; i < n; i++) perm[i] = i;
            for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = perm[i]; perm[i] = perm[j]; perm[j] = x; }
            for (let i = 0; i < n; i++) reads[i] += lines[perm[i]];
          }
          for (let i = 0; i < n; i++) next[i] = (reads[i] > h ? 1 : 0) ^ (r() < s.error ? 1 : 0);
        } else if (s.wiring === 'ring') {
          for (let i = 0; i < n; i++) {
            let w = 0; for (let d = -h; d <= h; d++) w += lines[(i + d + n) % n];
            next[i] = (w > h ? 1 : 0) ^ (r() < s.error ? 1 : 0);
          }
        } else {
          let w = 0; for (let d = 0; d < k; d++) w += lines[d];
          const v = w > h ? 1 : 0;
          for (let i = 0; i < n; i++) next[i] = v ^ (r() < s.error ? 1 : 0);
        }
        lines.set(next);
      }
      let w = 0; for (let i = 0; i < n; i++) w += lines[i];
      st.wrong[t] = w / n;
    },
    end(st) {
      let w = 0; for (let i = 0; i < n; i++) w += st.lines[i];
      const out = (2 * w > n ? 1 : 0) ^ (n > 1 && st.r() < s.error ? 1 : 0);   // the output voter, a part too
      return { seed: st.seed, wrong: st.wrong, right: out === 0 };
    }
  };
}

/* one seeded history */
export const history = (o, seed = 1) => run(model(o), seed);

/* the energy of one pass, in gate uses */
export const VOTER_PER_INPUT = 0.5;   // a guess (VOTE_GUESSES): gate uses a voter adds for each input it reads (k + 1 of them)
export const voterCost = k => (k + 1) * VOTER_PER_INPUT;
export function cost(o = {}) {
  const s = setting(o);
  return s.gates * s.copies * (1 + (restores(s) ? s.stages * voterCost(s.inputs) : 0)) + (s.copies > 1 ? voterCost(s.copies) : 0);
}

/* k seeded histories, beside the bare chain on the same seeds */
export function fan(o = {}, k = HISTORIES, seed = 1) {
  const s = setting(o), runs = fanOf(model(s), k, seed), plain = fanOf(model(bare(s)), k, seed);
  return {
    setting: s, histories: runs,
    right: runs.filter(h => h.right).length,
    bareRight: plain.filter(h => h.right).length,
    k, cost: cost(s), bareCost: cost(bare(s))
  };
}

/* ---- the large bundle (its voters read independent lines): the curve, its slope at half wrong, its threshold ---- */
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return c; };
/* the chance that most of k independent lines, each wrong with chance x, are wrong */
export function majority(k, x) { let p = 0; for (let j = (k + 1) >> 1; j <= k; j++) p += choose(k, j) * x ** j * (1 - x) ** (k - j); return p; }
/* its slope at x = 1/2 */
export const majoritySlope = k => k * choose(k - 1, (k - 1) >> 1) / 2 ** (k - 1);

export function meanField(o = {}) {
  const s = setting(o), out = new Float64Array(s.gates);
  let x = 0;
  for (let t = 0; t < s.gates; t++) {
    x = x + s.error * (1 - 2 * x);
    if (restores(s)) for (let i = 0; i < s.stages; i++) x = s.error + (1 - 2 * s.error) * majority(s.inputs, x);
    out[t] = x;
  }
  return out;
}

/* the slope of one gate and its rows at half wrong: (1 - 2e) for the gate, (1 - 2e) M'(1/2) for each row */
export function slope(o = {}) {
  const s = setting(o), g = 1 - 2 * s.error;
  return restores(s) ? g * (g * majoritySlope(s.inputs)) ** s.stages : g;
}

/* the part error at which slope is 1: (1 - 2e)^(R+1) M'^R = 1. Zero when the setting restores nothing */
export function threshold(o = {}) {
  const s = setting(o);
  if (!restores(s)) return 0;
  const R = s.stages, m = majoritySlope(s.inputs);
  return (1 - m ** (-R / (R + 1))) / 2;
}

/* the limit as the rows grow: the threshold of noisy k-input majority voting (1/6 for k = 3) */
export const limit = k => 0.5 - 2 ** (k - 2) / (k * choose(k - 1, (k - 1) >> 1));

/* the threshold found by the fan: scan the part error upward, and the first at which a large bundle ends right in
   fewer than `most` of its histories is where copying stopped saving the whole */
export function found(o = {}, { from = 0.01, to = 0.2, step = 0.005, k = 40, seed = 1, most = 0.75 } = {}) {
  const steps = [];
  for (let e = from; e <= to + 1e-9; e += step) {
    const f = fan({ ...o, error: +e.toFixed(4) }, k, seed);
    steps.push({ error: +e.toFixed(4), right: f.right / k, bareRight: f.bareRight / k });
    if (f.right / k < most) return { at: +e.toFixed(4), steps };
  }
  return { at: null, steps };
}

/* the challenge's verdict */
export function verdict(o = {}, k = HISTORIES, seed = 1) {
  const f = fan(o, k, seed);
  return { won: f.right >= GOAL * k / HISTORIES, right: f.right, bareRight: f.bareRight, cost: f.cost, bareCost: f.bareCost, setting: f.setting };
}

/* the cheapest winning setting on the grid, the dials' error held */
export function cheapest(error = CHALLENGE_ERROR, o = {}, k = HISTORIES, seed = 1) {
  const seen = new Set(), tries = [];
  for (const copies of GRID.copies) for (const wiring of GRID.wiring) for (const inputs of GRID.inputs) for (const stages of GRID.stages) {
    const s = setting({ ...o, error, copies, wiring, inputs, stages }), key = JSON.stringify(s);
    if (!seen.has(key)) { seen.add(key); tries.push(s); }
  }
  tries.sort((a, b) => cost(a) - cost(b));
  let tried = 0;
  for (const s of tries) { tried++; const v = verdict(s, k, seed); if (v.won) return { ...v, tried }; }
  return { won: false, tried };
}
