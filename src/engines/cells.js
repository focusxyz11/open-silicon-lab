/* Cells (#1021): a row of cells, each looking only at its neighbours, where a rule nobody wrote for the whole row
   computes for it. The gate's level of parts acting together (docs/TOGETHER.md), built on src/engines/together.js:
   each history is seeded, a fan is 100 of them, and nothing here calls Math.random.

   The task: the density task (majority classification, Gacs, Kurdyumov and Levin 1978; Packard 1988; Mitchell,
   Crutchfield and Das 1996). n cells on a ring (n odd), each 0 or 1 by a coin flip at the start. Every round each
   cell looks at the cells within `reach` of it and becomes 0 or 1 by the rule. The row has done it when every cell
   holds what most of the cells held at the start. No cell can count the row; a rule must carry that news round the
   ring. No rule of two states does it for every start (Land and Belew 1995); the best known agree about 89 times in
   100 at 149 cells (facts.json density-best), the classic GKL rule about 82 (density-gkl).

   The rules (organization: how a cell reads what it sees):
     vote    the cell becomes what most of the 2 reach + 1 cells round it hold (a local majority). Blocks of one
             value freeze where they meet: it rarely agrees.
     lean    a 0 reads leftwards, a 1 rightwards: it becomes what most of itself, its next cell on that side and the
             cell `reach` away on that side hold (at reach 3, exactly the GKL rule; at reach 1 it reads its next cell
             twice). Each value pushes in its own direction, and where they meet the larger side wins.
     relay   two rules in turn (Fuks 1997): every cell runs elementary rule 184 (traffic: a 1 moves right into a 0)
             for floor((n - 2) / 2) rounds, then the local majority of reach 1 (rule 232). It always agrees in time,
             but every cell must switch at the same round: a clock all of them hear, which no cell's neighbours can
             give it (clocked). reach does not change it. The two elementary rules are src/engines/automaton.js's.
   Noise (what the level is given): each round every cell's signal is wrong with a chance `noise`, as a real part's
   now and then is: what it and its neighbours read of it that round is turned over (the cell's own next value is
   still its rule's, so a row that has agreed is judged on what its rule made of what it read).

   The four dials of Emergence: scale (n), organization (rule), information exchange (reach), feedback (rounds: how
   many rounds the row gets to correct itself, as a multiple of n).

   What it gives:
     DIALS, RULES                 the dials' ranges and defaults; the rules' ids
     dialsOf(o)                   the dials with defaults filled in and held to their ranges (n odd)
     periodsOf(o)                 the rounds of a history: round(rounds * n)
     clocked(o)                   whether the rule needs a clock every cell hears (relay)
     switchAt(n)                  the round relay switches at
     startOf(n, seed)             the start: n cells, each a coin flip, from the seed
     majorityOf(row)              what most of the row holds
     stepRow(row, o, t)           the next row by the rule, before noise (t: the round, for relay)
     readsOf(o, row, i, t)        the cells cell i reads at round t (offsets from i, in order)
     model(o)                     the model in together.js's form { periods, start, step, end }
     history(o, seed)             one history { seed, maj, share (Float64Array of periods + 1: the share of cells
                                  holding the majority), agreed, wrongWay (every cell holding the minority) }
     agree(o, { k, seed })        a fan of k histories { runs, agreed, wrongWay, median }
   No English here: the view names the ids. */

import { rng, run, fan, median, HISTORIES } from './together.js';
import { next as elementary } from './automaton.js';

export const RULES = ['vote', 'lean', 'relay'];

export const DIALS = {
  n:      { min: 9,    max: 599, def: 149 },   // scale: how many cells (odd)
  rule:   { ids: RULES, def: 'lean' },        // organization: how a cell reads what it sees
  reach:  { min: 1,    max: 3,   def: 3 },     // information exchange: how far a cell sees on each side
  rounds: { min: 0.25, max: 4,   def: 2 },     // feedback: the rounds the row gets, as a multiple of n
  noise:  { min: 0,    max: 0.05, def: 0 }     // given: the chance a cell turns over after each round
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (v, d) => (v == null || v === '' || isNaN(+v) ? d : +v);

export function dialsOf(o = {}) {
  let n = Math.round(clamp(num(o.n, DIALS.n.def), DIALS.n.min, DIALS.n.max)); if (n % 2 === 0) n = n + 1 > DIALS.n.max ? n - 1 : n + 1;
  const rule = RULES.includes(o.rule) ? o.rule : DIALS.rule.def;
  const reach = Math.round(clamp(num(o.reach, DIALS.reach.def), DIALS.reach.min, DIALS.reach.max));
  const rounds = clamp(num(o.rounds, DIALS.rounds.def), DIALS.rounds.min, DIALS.rounds.max);
  const noise = clamp(num(o.noise, DIALS.noise.def), DIALS.noise.min, DIALS.noise.max);
  return { n, rule, reach, rounds, noise };
}

export const periodsOf = o => { const d = dialsOf(o); return Math.max(1, Math.round(d.rounds * d.n)); };
export const clocked = o => dialsOf(o).rule === 'relay';
export const switchAt = n => Math.floor((n - 2) / 2);

/* n cells, each a coin flip, from the seed (its own stream, apart from the history's noise) */
export function startOf(n, seed = 1) {
  const r = rng(Math.imul(seed, 2654435769) + 13), row = new Uint8Array(n);
  for (let i = 0; i < n; i++) row[i] = r() < 0.5 ? 1 : 0;
  return row;
}
export function majorityOf(row) { let s = 0; for (let i = 0; i < row.length; i++) s += row[i]; return 2 * s > row.length ? 1 : 0; }

/* the cells cell i reads at round t, as offsets from i: the rule's neighbourhood, drawn */
export function readsOf(o, row, i, t = 0) {
  const { n, rule, reach } = dialsOf(Object.assign({}, o, { n: row.length }));
  if (rule === 'relay') return [-1, 0, 1];
  if (rule === 'lean') { const s = row[((i % n) + n) % n] ? 1 : -1; return [0, s, s * reach]; }
  const out = []; for (let d = -reach; d <= reach; d++) out.push(d); return out;
}

/* the next row by the rule, before noise */
export function stepRow(row, o, t = 0) {
  const n = row.length, { rule, reach } = dialsOf(Object.assign({}, o, { n }));
  if (rule === 'relay') return elementary(row, t < switchAt(n) ? 184 : 232);
  const b = new Uint8Array(n), at = j => row[(j % n + n) % n];
  if (rule === 'lean') {
    for (let i = 0; i < n; i++) { const s = row[i] ? 1 : -1; b[i] = row[i] + at(i + s) + at(i + s * reach) >= 2 ? 1 : 0; }
    return b;
  }
  for (let i = 0; i < n; i++) { let c = 0; for (let d = -reach; d <= reach; d++) c += at(i + d); b[i] = c > reach ? 1 : 0; }
  return b;
}

const shareOf = (row, maj) => { let c = 0; for (let i = 0; i < row.length; i++) if (row[i] === maj) c++; return c / row.length; };

/* the model in together.js's form: the start from the history's seed, the noise from its own generator */
export function model(o = {}) {
  const d = dialsOf(o), T = periodsOf(d);
  return {
    periods: T,
    start(seed) {
      const row = startOf(d.n, seed), maj = majorityOf(row), share = new Float64Array(T + 1);
      share[0] = shareOf(row, maj);
      return { seed, row, maj, share };
    },
    step(st, t, r) {
      let seen = st.row;
      if (d.noise > 0) { seen = Uint8Array.from(seen); for (let i = 0; i < seen.length; i++) if (r() < d.noise) seen[i] ^= 1; }
      const b = stepRow(seen, d, t);
      st.row = b; st.share[t + 1] = shareOf(b, st.maj);
    },
    end: st => ({ seed: st.seed, maj: st.maj, share: st.share, agreed: st.share[T] === 1, wrongWay: st.share[T] === 0, row: st.row })
  };
}

export const history = (o, seed = 1) => run(model(o), seed);

export function agree(o = {}, { k = HISTORIES, seed = 1 } = {}) {
  const M = model(o), runs = fan(M, k, seed);
  return { runs, agreed: runs.filter(h => h.agreed).length, wrongWay: runs.filter(h => h.wrongWay).length, median: median(runs.map(h => h.share), M.periods + 1) };
}
