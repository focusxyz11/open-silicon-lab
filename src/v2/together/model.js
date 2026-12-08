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
                          in the row before), by its rule (src/engines/cells.js readsOf)
   judgeOf(level, S, own) at a level its engine judges (the chip, #1061; the machine, #1062): the engine's own judge,
                          in one shape { verdict, credited, beatsOwn, beatsField, score (less is better), field, ... },
                          own your best score; bestAt(level, s) the setting your best is kept by (LEVELS challenge.at)
   yOf(level)             the share the fan's axis runs from and to (the machine's accuracy lives near the top)

   At the chip (#1061) a history is a job: its curve is the share of cells holding the one core's answer against TIME
   (the axis runs to the longest a job may take, the split's or one core's), so a split that pays finishes left of one
   core's mean time (summary ref); it ends well with the one core's answer, for less time x energy than one core on the
   same start. The split's ring is the one core's, cell for cell, unless it is stale (the engine's test checks), so an
   exact split's curve is read from the one core's ring. At the machine (#1062) a history is a stream of sounds: its
   curve is the share answered right so far, and it ends well at the accuracy asked. At the mind (#1063) a history is a
   stream of questions: its curve is the energy a right answer so far against the big model alone's (accuracy and energy
   in one number), and it ends well as right as the big model, cheaper a right answer. At the world (#1064) a history is
   thirty years of the market: its curve is the furthest new kind's share over the last three years (square-rooted, yOf
   sq), and it ends well with a new kind alive; worldField, useField and splitOf hold the field of others and your split
   (judgeOf's score there is a share, higherOf). */
import * as Vote from '../../engines/vote.js';
import * as Settle from '../../engines/settle.js';
import * as Cells from '../../engines/cells.js';
import * as Pbit from '../../engines/pbitnet.js';
import * as Chip from '../../engines/together-chip.js';
import * as Mach from '../../engines/together-machine.js';
import * as Mind from '../../engines/together-mind.js';
import * as Wld from '../../engines/together-world.js';
import { FLOOR_SHARE, LAST, PERIODS as QUARTERS } from '../../engines/world.js';
import { needOf } from '../../data/blocks.js';
import { run, trace, fanSeed, median, range, rng } from '../../engines/together.js';
import { FAN, LEVELS } from '../../data/together.js';

/* the world's split as the view holds it: a rule, or your own counts (rule 'split', set on the carriers in the picture);
   'all' is today's habit, every try on today's computer (a pile on another carrier is a split by hand) */
const worldOpts = S => Object.assign({ tries: S.tries, exchange: S.exchange, rounds: S.rounds },
  S.rule === 'split' && S.split ? { split: S.split } : S.rule === 'spread' || S.rule === 'gaps' ? { rule: S.rule } : { rule: 'all', on: Wld.CARRIERS[0] });
/* the field of others at the world (the built recipes' landmarks, and the open season's ledger attempts once the view
   has them: useField, through population.js, whose replay reads only their recipes) */
let FIELD = null;
export const worldField = () => FIELD || (FIELD = Wld.fieldOf([]));
export function useField(entries) { const f = Wld.fieldOf(entries), was = worldField(); FIELD = f; return Wld.CARRIERS.some(c => f[c] !== was[c]); }
/* your tries by carrier at the world, whole numbers summing to the budget (what the picture draws and a step moves) */
export const splitOf = S => Wld.splitOf(worldOpts(S), worldField());

export function settingOf(level, S) {
  if (level === 'world') return Wld.dialsOf(worldOpts(S));
  if (level === 'mind') return Mind.dialsOf(S);
  if (level === 'chip') return Chip.dialsOf(S);
  if (level === 'machine') return Mach.dialsOf(S);
  if (level === 'block') return Vote.setting(S);
  if (level === 'gate') return Cells.dialsOf(S);
  if (level === 'switch') return Pbit.dialsOf(S);
  const n = Settle.dialsOf({ n: S.n }).n;
  return Settle.dialsOf(Object.assign({}, S, { hears: S.hears === 'all' ? n - 1 : Math.min(+S.hears, n - 1) }));
}
const modelOf = (level, s) => (level === 'world' ? Wld.model(s, worldField()) : level === 'mind' ? Mind.model(s) : level === 'machine' ? Mach.model(s) : level === 'block' ? Vote.model(s) : level === 'gate' ? Cells.model(s) : level === 'switch' ? Pbit.model(s) : Settle.model(s));
/* a history as the share of parts in line, from before the first period: the block's lines all start right; the
   gate's cells holding the start's majority; at the switch the cut each sweep as a share of the biggest */
export const curveOf = (level, h) => (level === 'world' || level === 'mind' || level === 'machine' ? Float64Array.from(h.curve) : level === 'switch' ? Float64Array.from(h.cut, c => c / Pbit.bestOf(h.m.length).cut) : level === 'block' ? Float64Array.from([1].concat(Array.from(h.wrong, w => 1 - w))) : level === 'gate' ? Float64Array.from(h.share) : Float64Array.from(h.m, m => (1 + m) / 2));
export const okOf = (level, h, s) => (level === 'world' ? h.alive : level === 'mind' ? mindPays(h) : level === 'machine' ? h.right / h.sounds >= s.bar : level === 'switch' ? h.found : level === 'block' ? h.right : level === 'gate' ? h.agreed : h.recalled);
/* the share in line a history must end at or above to count, where the level's judge reads one (a recall's overlap;
   every cell, at the gate; the biggest cut, at the switch) */
export const barOf = (level, s) => (level === 'world' ? Math.sqrt(FLOOR_SHARE) : level === 'mind' ? 1 : level === 'machine' ? (s ? s.bar : Mach.DIALS.bar.def) : level === 'atom' ? (1 + Settle.RECALLED) / 2 : level === 'gate' || level === 'switch' || level === 'chip' ? 1 : 0.5);
export const yOf = level => (level === 'machine' ? { lo: 0.9, hi: 1 } : level === 'mind' ? { lo: 0, hi: 2, x: true } : level === 'world' ? { lo: 0, hi: 1, sq: true } : { lo: 0, hi: 1 });
/* a level whose best is a share that more of is better (the world); elsewhere the best is a cost */
export const higherOf = level => !!(LEVELS[level].challenge || {}).higher;

/* ---- the mind: a stream of questions; its curve is the energy a right answer so far, as a share of the big model
   alone's on the same questions (accuracy and energy in one number: fewer right or more joules both raise it), the big
   model alone the bar at 1; until both have a right answer it stands at the top ---- */
/* a history ends well when it is as right as the big model alone on its questions, for less energy a right answer */
const mindPays = h => h.right > 0 && h.right >= h.bigRight && h.joules * h.bigRight < h.bigJoules * h.right;
export const MIND_TOP = 2;
function mindHistory(Md, seed, s) {
  const eS = Mind.joulesOf(s.small, s.plan), eB = Mind.joulesOf(Mind.BIG, s.plan);
  const tr = trace(Md, seed, st => (!st.asked ? 1 : st.right && st.bigRight ? Math.min(MIND_TOP, ((st.small * eS + st.big * eB) / st.right) / (st.asked * eB / st.bigRight)) : MIND_TOP));
  return Object.assign({ curve: tr.frames }, tr.history);
}

/* ---- the world: each history's new kind that went furthest, its share of the main market over thirty years ---- */
/* the share drawn on the fan and the bars is its square root, so a kind that lives on a few per cent stands clear of
   one that died (yOf sq: the axis says shares) */
function worldLead(h) {
  let best = null;
  for (const c of Wld.NEW) {
    const k = h.by[c]; if (!k.tries) continue;
    const m = Wld.marketCurve(c, h.seed, k); let tail = 0;
    for (let t = QUARTERS - 12; t < QUARTERS; t++) tail += m.share[t];
    if (!best || tail > best.tail) best = { c, tail, share: m.share };
  }
  return best;
}
/* the curve: the share over the last LAST quarters (the window world.js judges survival by), so it ends above the floor
   exactly when the kind lived */
export function tailOf(share) {
  const out = new Float64Array(share.length + 1); let sum = 0;
  for (let t = 0; t < share.length; t++) { sum += share[t] - (t >= LAST ? share[t - LAST] : 0); out[t + 1] = Math.max(0, sum / Math.min(t + 1, LAST)); }
  return out;
}
function worldHistory(Md, seed) {
  const h = run(Md, seed), L = worldLead(h), curve = L ? tailOf(L.share).map(Math.sqrt) : new Float64Array(QUARTERS + 1);
  return Object.assign({ curve, lead: L ? L.c : null }, h);
}

/* ---- the chip: a job's ring against time ---- */
const CHIP_ONE = n => ({ n, cores: 1, share: 'halo', depth: 1, check: 1 });
const chipExact = s => s.share !== 'stale' || s.cores === 1;
/* the ring as it runs, window by window: the cells holding 1 before the first window and after each, and the one core's
   answer the parts are in line with (when one core never agrees, the start's majority) */
function chipRing(s, seed, keep) {
  const M = Chip.model(chipExact(s) ? Object.assign({}, s, { cores: 1 }) : s), ones = [], rows = keep ? [] : null;
  const count = r => { let k = 0; for (let i = 0; i < r.length; i++) k += r[i]; return k; };
  const tr = trace(M, seed, st => { ones.push(count(st.row)); if (rows) rows.push(st.row); return null; });
  const ref = Chip.answerOf(s.n, seed, 1).answer, answer = ref == null ? (2 * ones[0] > s.n ? 1 : 0) : ref;
  return { ones, rows, answer, end: tr.history };
}
export const CURVE = 120;   // points a chip's curve is drawn with, over its time axis

function chipRunner(R) {
  const s = R.s, one = CHIP_ONE(s.n), s0 = fanSeed(FAN.seed, 0), h0 = Chip.history(s, s0), o0 = Chip.history(one, s0);
  /* time is spent evenly round by round in a setting (every cost is a number of windows and checks), so a job's time is
     its rate times its rounds (the one core's ring is cached by the engine, so this reads it, it does not run it
     again) */
  const rate = h0.time / h0.rounds, oneRate = o0.time / o0.rounds, w = s.depth * s.check;
  let mine = 0, ones = 0;
  for (let i = 0; i < R.k; i++) { const sd = fanSeed(FAN.seed, i); mine += rate * Chip.answerOf(s.n, sd, w).rounds; ones += oneRate * Chip.answerOf(s.n, sd, 1).rounds; }
  /* twice the slower mean: both fans' bulk in view (a job that never agrees runs on past the edge) */
  R.axis = 2 * Math.max(mine, ones) / R.k;
  Object.assign(R, { time: [], energy: [], oneTime: [], oneEnergy: [], same: [], parts: [] });
  return (seed, i) => {
    const h = i === 0 ? h0 : Chip.history(s, seed), o = i === 0 ? o0 : Chip.history(one, seed), g = chipRing(s, seed, false);
    const tw = h.time / (h.rounds / s.depth), last = g.ones.length - 1, c = new Float64Array(CURVE + 1);
    for (let j = 0; j <= CURVE; j++) { const w = Math.min(last, Math.floor((j / CURVE) * R.axis / tw)), k = g.ones[w]; c[j] = (g.answer ? k : s.n - k) / s.n; }
    R.time.push(h.time); R.energy.push(h.energy); R.oneTime.push(o.time); R.oneEnergy.push(o.energy); R.same.push(h.same); R.parts.push(h.parts);
    return { curve: c, ok: h.same && h.time * h.energy < o.time * o.energy };
  };
}

/* ---- the machine: a stream of sounds, the share answered right so far ---- */
function machineHistory(M, seed) {
  const tr = trace(M, seed, st => (st.t ? st.right / st.t : 1));
  return Object.assign({ curve: tr.frames }, tr.history);
}

/* how many histories a chunk runs: a stale split runs its ring cell by cell on every core (the slowest fan) */
export const chunkOf = (level, s) => (level === 'chip' && !chipExact(s) ? Math.max(1, Math.round(FAN.chunk * 4 / s.cores)) : FAN.chunk);

export function fanRunner(level, S) {
  const s = settingOf(level, S), M = level === 'chip' ? null : modelOf(level, s), B = level === 'block' ? Vote.model(Vote.bare(s)) : null;
  const R = { level, s, k: FAN.k, curves: [], ok: [], bareOk: [], wrong: [], at: [], i: 0 };
  const chip = level === 'chip' ? chipRunner(R) : null;
  if (level === 'machine') Object.assign(R, { right: 0, sounds: 0, energy: [], uses: [], wakes: 0 });
  if (level === 'mind') Object.assign(R, { right: 0, bigRight: 0, asked: 0, joules: 0, bigJoules: 0, small: 0, big: 0, up: 0 });
  if (level === 'world') Object.assign(R, { won: 0, by: Object.fromEntries(Wld.NEW.map(c => [c, 0])), lead: {} });
  R.step = (n = chunkOf(level, s)) => {
    for (let j = 0; j < n && R.i < R.k; j++, R.i++) {
      const seed = fanSeed(FAN.seed, R.i);
      if (chip) { const c = chip(seed, R.i); R.curves.push(c.curve); R.ok.push(c.ok); continue; }
      const h = level === 'machine' ? machineHistory(M, seed) : level === 'mind' ? mindHistory(M, seed, s) : level === 'world' ? worldHistory(M, seed) : run(M, seed);
      R.curves.push(curveOf(level, h)); R.ok.push(okOf(level, h, s));
      if (level === 'mind') { R.right += h.right; R.bigRight += h.bigRight; R.asked += h.asked; R.joules += h.joules; R.bigJoules += h.bigJoules; R.small += h.ran.small; R.big += h.ran.big; R.up += h.up; }
      if (level === 'world') { R.won += h.won; for (const c of Wld.NEW) R.by[c] += h.by[c].survived; if (h.lead) R.lead[h.lead] = (R.lead[h.lead] || 0) + 1; }
      if (level === 'machine') { R.right += h.right; R.sounds += h.sounds; R.energy.push(h.energy); R.uses.push(h.uses); R.wakes += h.wakes; }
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
  /* the chip: the fan's time x energy (its mean time times its mean energy, as the engine's judge reads it) against one
     core's on the same starts, the cost parts (means), and one core's mean time on the time axis */
  if (level === 'chip' && n) { const m = a => a.reduce((x, y) => x + y, 0) / a.length, parts = { time: {}, energy: {} };
    for (const g of ['time', 'energy']) for (const p of Object.keys(R.parts[0][g])) parts[g][p] = m(R.parts.map(x => x[g][p]));
    const time = m(R.time), energy = m(R.energy), oneTime = m(R.oneTime), oneEnergy = m(R.oneEnergy);
    Object.assign(out, { time, energy, product: time * energy, oneTime, oneEnergy, one: oneTime * oneEnergy, same: R.same.filter(Boolean).length, parts, axis: R.axis, ref: oneTime / R.axis }); }
  /* the machine: every sound of the fan, right or not, with its range; the energy a sound (mean), how often each form
     computed a sound, and how often a sound woke a dearer form */
  if (level === 'machine' && n) { const m = a => a.reduce((x, y) => x + y, 0) / a.length, uses = {};
    for (const f of R.s.forms) uses[f] = m(R.uses.map(u => u[f]));
    Object.assign(out, { right: R.right, sounds: R.sounds, accuracy: range(R.right, R.sounds), energy: m(R.energy), uses, wakes: R.wakes / R.sounds, bar: R.s.bar }); }
  /* the mind: every question of the fan, right or not, with its range, beside the big model alone on the same questions;
     the energy a right answer of both, and how often the big model was asked */
  if (level === 'mind' && n) Object.assign(out, { right: R.right, bigRight: R.bigRight, asked: R.asked, joules: R.joules, bigJoules: R.bigJoules,
    perRight: R.right ? R.joules / R.right : Infinity, bigPerRight: R.bigRight ? R.bigJoules / R.bigRight : Infinity,
    often: range(R.right, R.asked), bigOften: range(R.bigRight, R.asked), ran: { small: R.small, big: R.big }, up: R.up });
  /* the world: how often a new kind lived (good) and took the market, and how often each carrier lived */
  if (level === 'world' && n) Object.assign(out, { won: R.won, by: Object.fromEntries(Wld.NEW.map(c => [c, R.by[c]])), lead: R.lead });
  return out;
}

/* the engine's judge in one shape. own: your best score (a time x energy at the chip, an energy a sound at the machine) */
export function judgeOf(level, S, own = null) {
  const s = settingOf(level, S), o = Number.isFinite(own) ? own : null;
  if (level === 'chip') { const j = Chip.judge(s, { own: o, k: FAN.k, seed: FAN.seed });
    return Object.assign({}, j, { score: j.product, ratio: j.product / j.one, fieldRatio: j.field.product / j.one }); }
  if (level === 'machine') { const j = Mach.judge(s, { own: o, k: FAN.k, seed: FAN.seed });
    return Object.assign({}, j, { score: j.energy }); }
  if (level === 'mind') { const j = Mind.judge(s, { own: o, k: FAN.k, seed: FAN.seed });
    return Object.assign({}, j, { score: j.perRight, ratio: j.perRight / j.big, fieldRatio: j.field.perRight / j.big }); }
  if (level === 'world') { const j = Wld.judge(s, { own: o, k: FAN.k, seed: FAN.seed, field: worldField() });
    return Object.assign({}, j, { score: j.share }); }
  return null;
}
export const bestAt = (level, s) => ((LEVELS[level].challenge || {}).at || []).map(k => s[k]).join('|');

/* a ring of cores laid on a square mesh in a snake, so neighbours round the ring sit side by side (the last and the
   first apart: the ring's long wire); core i at column x, row y */
export function meshOf(c) {
  const side = Math.ceil(Math.sqrt(c)), at = [];
  for (let i = 0; i < c; i++) { const y = Math.floor(i / side), x = y % 2 ? side - 1 - (i % side) : i % side; at.push([x, y]); }
  return { side, rows: Math.ceil(c / side), at };
}

export function agentsOf(level, S) {
  const s = settingOf(level, S), seed = fanSeed(FAN.seed, 0);
  let n, listens = [];
  if (level === 'mind') {
    /* the models: k small ones and the big one; at each question, which of them answered, right or wrong, whether one
       copied the answers before it, and whether the big one was asked (by a cascade, or alone); the energy so far of
       the models that ran beside the big model alone's on the same questions, and the right answers of both */
    const eS = Mind.joulesOf(s.small), eB = Mind.joulesOf(Mind.BIG);
    const tr = trace(Mind.model(s), seed, st => ({ t: st.asked, right: st.right, bigRight: st.bigRight, joules: st.small * eS + st.big * eB, bigJoules: st.asked * eB,
      last: st.last ? { hard: st.last.hard, answers: st.last.answers.slice(), copied: st.last.copied.slice(), up: st.last.up, big: st.last.big, ok: st.last.answer === 0, bigOk: st.last.bigAnswer === 0 } : null }));
    return { kind: 'models', n: s.k, s, eS, eB, frames: tr.frames, listens: [], ok: mindPays(tr.history) };
  }
  if (level === 'world') {
    /* the carriers in a row, each with the field's tries and yours, the niches found, its limit as this history drew it,
       and, quarter by quarter, its share of the main market (none for today's computer: its tries make no new kind) */
    const plan = splitOf(S), h = run(Wld.model(s, worldField()), seed);
    /* plan: your split; mine: the tries this history placed there (following the results moves some of a later batch) */
    const rows = Wld.CARRIERS.map(c => { const k = h.by[c], m = c !== Wld.CARRIERS[0] && k.tries > 0 ? Wld.marketCurve(c, seed, k) : null;
      return { c, plan: plan[c] || 0, mine: k.mine, field: k.tries - k.mine, tries: k.tries, found: k.found, edge: k.edge, survived: k.survived, won: k.won, share: m ? m.share : null }; });
    const tails = rows.map(r => (r.share ? tailOf(r.share) : null));
    const frames = Array.from({ length: QUARTERS + 1 }, (_, t) => Float64Array.from(tails, x => (x ? x[t] : 0)));
    return { kind: 'carriers', n: rows.length, rows, frames, s, listens: [], ok: h.alive, step: Math.max(1, Math.round(s.tries / 8)) };
  }
  if (level === 'chip') {
    /* the cores, each holding a stretch of the ring: a core in line when every cell of its stretch holds the one
       core's answer; cells keeps each frame's cells in line, so the picture can draw every core's stretch. The core in
       the middle is ringed, with its two neighbours round the ring (and, with one shared memory, the home of the lines
       it asks for: a core a third of the way round) */
    const c = s.cores, g = chipRing(s, seed, true), st = Array.from({ length: c }, (_, i) => [Math.floor(i * s.n / c), Math.floor((i + 1) * s.n / c)]);
    const cells = g.rows.map(r => Uint8Array.from(r, v => (v === g.answer ? 1 : 0)));
    const frames = cells.map(r => Uint8Array.from(st, ([a, b]) => { for (let i = a; i < b; i++) if (!r[i]) return 0; return 1; }));
    const mid = c >> 1, h = Chip.history(s, seed);
    if (c > 1) listens.push((mid + c - 1) % c); if (c > 2) listens.push((mid + 1) % c);
    const home = s.share === 'shared' && c > 3 ? (mid + Math.max(2, Math.round(c / 3))) % c : null;
    return { kind: 'cores', n: c, side: meshOf(c).side, mesh: meshOf(c), mid, listens, home, stretch: st, cells, frames, s, cost: h, ok: h.same, at: Math.round(g.end.rounds / s.depth) };
  }
  if (level === 'machine') {
    /* the need's parts as boxes along its wires, the team's forms in its learner's box: each sound, which form computed
       it, how sure each was, and whether the answer came out right */
    const U = Mach.unitsOf(s), need = needOf(s.need), tr = trace(Mach.model(s), seed, st => (st.last ? { hard: st.last.hard, by: st.last.by.slice(), ok: st.last.ok, conf: st.last.conf.slice(), right: st.right, t: st.t } : { right: 0, t: 0 }));
    return { kind: 'blocks', n: s.forms.length, need, part: U.part, forms: s.forms.map(f => U.forms[f]), frames: tr.frames, s, listens: [], ok: tr.history.right / tr.history.sounds >= s.bar };
  }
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
