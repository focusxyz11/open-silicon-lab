/* Parts acting together, the levels' models in the view's one language (#849, docs/TOGETHER.md). No drawing and no
   words here: each level's own engine (src/engines/vote.js, src/engines/settle.js) on the shared one
   (src/engines/together.js), read the same way at every level:
     a part is in line when it agrees with the whole's right answer (a line carrying the right bit; a spin agreeing
     with the stored pattern), a history is the share of parts in line each period, and it ends well or not by the
     level's own judge (the chain ends right; the pattern is recalled).

   settingOf(level, S)    the engine's setting from what the view holds (S: the level's dials and terms)
   fanRunner(level, S)    the fan of FAN.k seeded histories, run a chunk at a time ({ step(n) -> done }), the same
                          histories as the engine's own fan (vote.fan, settle.recall), value for value
   summary(level, R)      how often it ended well (k of n, and the Wilson range), the median history, and at the block
                          the same chain with no copies on the same seeds, and the cost of both
   agentsOf(level, S)     the first history of the fan seen part by part: which parts are in line before the first
                          period and after each, the grid they sit on, and who one part in the middle listens to
                          (at the gate a row, kind 'row', drawn as rows over time; at the switch the graph, kind
                          'graph', each p-bit's side kept too)
   switchOf(S)            at the switch: the graph, the biggest cut, the clock's ticks and the textbook's bar
   readsAt(A, f)          at the gate: the cells the middle cell read to make its value at moment f (offsets from it,
                          in the row before), by its rule (src/engines/cells.js readsOf) */
import * as Vote from '../../engines/vote.js';
import * as Settle from '../../engines/settle.js';
import * as Cells from '../../engines/cells.js';
import * as Pbit from '../../engines/pbitnet.js';
import { run, trace, fanSeed, median, range, rng } from '../../engines/together.js';
import { FAN, LEVELS } from '../../data/together.js';

export function settingOf(level, S) {
  if (level === 'block') return Vote.setting(S);
  if (level === 'gate') return Cells.dialsOf(S);
  if (level === 'switch') return Pbit.dialsOf(S);
  const n = Settle.dialsOf({ n: S.n }).n;
  return Settle.dialsOf(Object.assign({}, S, { hears: S.hears === 'all' ? n - 1 : Math.min(+S.hears, n - 1) }));
}
const modelOf = (level, s) => (level === 'block' ? Vote.model(s) : level === 'gate' ? Cells.model(s) : level === 'switch' ? Pbit.model(s) : Settle.model(s));
/* a history as the share of parts in line, from before the first period: the block's lines all start right; the
   gate's cells holding the start's majority; at the switch the cut each sweep as a share of the biggest */
export const curveOf = (level, h) => (level === 'switch' ? Float64Array.from(h.cut, c => c / Pbit.bestOf(h.m.length).cut) : level === 'block' ? Float64Array.from([1].concat(Array.from(h.wrong, w => 1 - w))) : level === 'gate' ? Float64Array.from(h.share) : Float64Array.from(h.m, m => (1 + m) / 2));
export const okOf = (level, h) => (level === 'switch' ? h.found : level === 'block' ? h.right : level === 'gate' ? h.agreed : h.recalled);
/* the share in line a history must end at or above to count, where the level's judge reads one (a recall's overlap;
   every cell, at the gate; the biggest cut, at the switch) */
export const barOf = level => (level === 'atom' ? (1 + Settle.RECALLED) / 2 : level === 'gate' || level === 'switch' ? 1 : 0.5);

export function fanRunner(level, S) {
  const s = settingOf(level, S), M = modelOf(level, s), B = level === 'block' ? Vote.model(Vote.bare(s)) : null;
  const R = { level, s, k: FAN.k, curves: [], ok: [], bareOk: [], wrong: [], at: [], i: 0 };
  R.step = (n = FAN.chunk) => {
    for (let j = 0; j < n && R.i < R.k; j++, R.i++) {
      const seed = fanSeed(FAN.seed, R.i), h = run(M, seed);
      R.curves.push(curveOf(level, h)); R.ok.push(okOf(level, h));
      if (B) R.bareOk.push(run(B, seed).right);
      if (level === 'gate') R.wrong.push(h.wrongWay);
      if (level === 'switch') { R.bareOk.push(h.blindFound); R.at.push(h.at); }
    }
    return R.i >= R.k;
  };
  return R;
}

export function summary(level, R) {
  const n = R.curves.length, good = R.ok.filter(Boolean).length, T = n ? R.curves[0].length : 0;
  const out = { n, good, range: range(good, n), median: n ? median(R.curves, T) : new Float64Array(0) };
  if (level === 'gate') Object.assign(out, { wrongWay: R.wrong.filter(Boolean).length, periods: T - 1, clocked: Cells.clocked(R.s) });
  /* the switch: the blind search on the same seeds and tries, the median sweep the found ones first held it, and the
     clock's ticks */
  if (level === 'switch') { const at = R.at.filter(x => x >= 0).sort((a, b) => a - b);
    Object.assign(out, { bare: R.bareOk.filter(Boolean).length, firstAt: at.length ? at[(at.length - 1) >> 1] : null, ticks: Pbit.ticksOf(R.s), pass: Pbit.PASS }); }
  if (level === 'block') Object.assign(out, { bare: R.bareOk.filter(Boolean).length, cost: Vote.cost(R.s), bareCost: Vote.cost(Vote.bare(R.s)) });
  return out;
}

export function agentsOf(level, S) {
  const s = settingOf(level, S), seed = fanSeed(FAN.seed, 0);
  let n, listens = [];
  if (level === 'block') {
    n = s.copies;
    const tr = trace(Vote.model(s), seed, st => Uint8Array.from(st.lines, v => 1 - v));
    const side = Math.ceil(Math.sqrt(n)), mid = Math.min(n - 1, (side >> 1) * side + (side >> 1)), k = s.inputs, h = (k - 1) >> 1;
    /* who one voter reads: its neighbours round the bundle (ring), the same first lines as every voter (shared), or
       lines drawn at random (random: a fresh draw each row in the model; one draw shown) */
    if (n > 1 && k > 1 && s.stages > 0) {
      if (s.wiring === 'ring') for (let d = -h; d <= h; d++) listens.push((mid + d + n) % n);
      else if (s.wiring === 'shared') for (let d = 0; d < k; d++) listens.push(d);
      else { const r = rng(seed); for (let d = 0; d < k; d++) listens.push(Math.floor(r() * n)); }
    }
    return { n, side, mid, listens: listens.filter(j => j !== mid), frames: tr.frames, ok: tr.history.right };
  }
  if (level === 'switch') {
    /* the graph, not a grid: each p-bit in line when most of its bonds are cut; side keeps each frame's +1 / -1, so
       the picture can draw which bonds are cut. The p-bit ringed is the first (drawn at the top) */
    const G = Pbit.graphOf(s.n), side = [];
    const tr = trace(Pbit.model(s), seed, st => { side.push(Int8Array.from(st.m)); return Uint8Array.from(st.m, (v, i) => (2 * G.nb[i].filter(j => st.m[j] !== v).length > G.nb[i].length ? 1 : 0)); });
    return { kind: 'graph', n: s.n, side: s.n, mid: 0, G, sides: side, s, listens: G.nb[0].slice(), frames: tr.frames, ok: tr.history.found };
  }
  if (level === 'gate') {
    /* a row, not a grid: the parts drawn as rows over time (each frame one round), the cell in the middle ringed;
       raw keeps each frame's values, so the cells it reads are its rule's (readsAt) */
    n = s.n; let maj = 0;
    const raw = [], tr = trace(Cells.model(s), seed, st => { maj = st.maj; raw.push(st.row); return Uint8Array.from(st.row, v => (v === st.maj ? 1 : 0)); });
    return { kind: 'row', n, side: n, mid: n >> 1, maj, raw, s, listens: [], frames: tr.frames, ok: tr.history.agreed };
  }
  n = s.n;
  let nb = null;
  const tr = trace(Settle.model(s), seed, (st, t) => { if (t < 0 && st.nb) nb = st.nb; const x = st.x, out = new Uint8Array(n); for (let i = 0; i < n; i++) out[i] = st.s[i] === x[i] ? 1 : 0; return out; });
  const side = Settle.sideOf(n), mid = Math.min(n - 1, (side >> 1) * side + (side >> 1));
  if (nb) for (let c = 0; c < s.hears; c++) listens.push(nb[mid * s.hears + c]);
  else for (let j = 0; j < n; j++) if (j !== mid) listens.push(j);
  return { n, side, mid, listens, frames: tr.frames, ok: tr.history.recalled };
}

export function readsAt(A, f) {
  if (!A || A.kind !== 'row' || f <= 0) return [];
  return Cells.readsOf(A.s, A.raw[f - 1], A.mid, f - 1);
}

export function switchOf(S) {
  const s = settingOf('switch', S), G = Pbit.graphOf(s.n), C = LEVELS.switch.challenge;
  return { s, G, best: Pbit.bestOf(s.n), ticks: Pbit.ticksOf(s), perSweep: Pbit.ticksOf(s) / s.sweeps, textbook: C.textbook[s.n] == null ? null : C.textbook[s.n], pass: Pbit.PASS };
}
