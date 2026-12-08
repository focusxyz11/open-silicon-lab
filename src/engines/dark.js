/* The dark silicon budget (#1163): a die holds more transistors than its power budget can switch at once, so part of it
   stays dark (Esmaeilzadeh, Blem, St. Amant, Sankaralingam and Burger, Dark Silicon and the End of Multicore Scaling,
   ISCA 2011, the origin of the idea; facts.json dark-silicon-share). Pure logic, no DOM, no English (ids only; the words
   come with the view, #1160); tests in tests/dark.test.mjs.

   A layout is how many copies of each block sit on one die of DIE_MM2 (BLOCKS: a general core, a vector unit, a matrix
   unit, a video codec, a sensor processor, a cache). A need (NEEDS: a camera, a language model, a sensor) is a mix of
   kinds of work, each a job size in core-seconds (the seconds one general core takes at the reference clock). Running a
   need (runNeed) takes its kinds one after another; for each, one kind of block runs it, every copy of it lit, with the
   cache lit beside it, and everything else dark (power-gated, drawing nothing). Which kind runs it is computed, never
   chosen: the one present whose run costs least time x energy. A specialist is fast and frugal on its one kind of work
   and useless on the rest (speed 0), the same reading as the custom chip against the general one in
   src/engines/machine.js (facts.json asic-vs-cpu, about 500 times for video; every specialist here stays under it); the
   general core carries whatever no specialist on the die suits.

   The die and its limit (dieOf): the lit blocks' power at their density, and the hottest region's: each block keeps
   LOCAL of its own density and shares the rest with the die (blocks lit together heat each other; dark silicon around a
   hot block spreads its heat, the idea of src/engines/floorplan.js heatOf in one number, not its grid). The limit is
   what a cold plate takes off a chip, HEAT_LIMIT of src/engines/path.js (read, not restated; facts.json
   heat-cooler-plate, 147 W a cm², and the guess heat-limit). Past it the clock steps down (clockOf) until the hottest
   region fits, the power at each clock from src/engines/clockpower.js (power at the lowest safe voltage: P = aCV²f plus
   leakage, the voltage falling with the clock), never a drawn curve. The clock never rises above the reference.

   Moving data costs too (facts.json energy-moving-data, Pedram et al., 45 nm): every two bytes a need reads cost a
   memory chip's 640 pJ, or an on-chip memory's about 10 pJ for the share the lit cache catches.

   Judged open-ended (#668, #755): a layout's score for a need is its time x energy, lower is better; no dial's position
   is ever read. best(need) tries every layout (ALL, small enough to try them all, so the search is exact and needs no
   seed) and says which wins and by how much against the best generalist (cores and cache only, today's bar); credit
   says whether a score beats the visitor's own best or the field's.

   What is a guess (GUESSED, an idea drawn, never measured): the blocks' areas, densities and speed-ups, LOCAL, the
   cache's catch, the needs' sizes and bytes. The densities sit between a cold plate's limit and the hotspots measured
   under coolant on the silicon (facts.json heat-direct-si, about 1,460 W a cm²). Not modelled: blocks of two kinds lit
   together in one phase, a clock above the reference, the leakage of dark blocks, where on the die each block sits. */

import { power, lowestSafe, POWER_INPUTS } from './clockpower.js';
import { HEAT_LIMIT } from './path.js';

/* the fact ids this engine leans on (facts.json) */
export const FIGURES = ['dark-silicon-share', 'heat-cooler-plate', 'heat-direct-si', 'energy-moving-data', 'asic-vs-cpu'];

/* the field's projection, for the picture beside the engine's: the share of a fixed-size die that must stay dark
   (facts.json dark-silicon-share; at 8 nm the paper says more than half) */
export const DARK_SHARE = [{ nm: 22, dark: 0.21 }, { nm: 8, dark: 0.5, more: true }];

export const DIE_MM2 = 100;                                   // one die, 1 cm²
export const LIMIT = HEAT_LIMIT;                              // W a cm², what a cold plate takes off
export const KINDS = ['scalar', 'vector', 'matrix', 'video', 'signal'];
export const MAX_COPIES = 4;

/* each block: its area (mm²), its density when lit at the reference clock (W a cm²) and its speed on each kind of work,
   against one general core (1). The cache runs no work: it catches reads (CATCH). All guesses (GUESSED). */
export const BLOCKS = [
  { id: 'core', area: 12, density: 220, speed: { scalar: 1, vector: 1, matrix: 1, video: 1, signal: 1 } },
  { id: 'vector', area: 8, density: 260, speed: { scalar: 0, vector: 6, matrix: 3, video: 2, signal: 2 } },
  { id: 'matrix', area: 16, density: 300, speed: { scalar: 0, vector: 0, matrix: 40, video: 0, signal: 0 } },
  { id: 'codec', area: 6, density: 120, speed: { scalar: 0, vector: 0, matrix: 0, video: 30, signal: 0 } },
  { id: 'sensor', area: 4, density: 80, speed: { scalar: 0, vector: 0, matrix: 0, video: 0, signal: 12 } },
  { id: 'cache', area: 10, density: 30, speed: { scalar: 0, vector: 0, matrix: 0, video: 0, signal: 0 } }
];
export const blockOf = id => BLOCKS.find(b => b.id === id) || null;
const IDS = BLOCKS.map(b => b.id), SPECIALISTS = ['vector', 'matrix', 'codec', 'sensor'];

/* each need: its work in core-seconds per kind, and the bytes it reads per core-second of work (guesses) */
export const NEEDS = [
  { id: 'camera', work: { video: 6, signal: 3, scalar: 1 }, bytes: 4e9 },
  { id: 'language', work: { matrix: 8, vector: 1, scalar: 1 }, bytes: 40e9 },
  { id: 'sensor', work: { signal: 4, scalar: 2 }, bytes: 0.5e9 }
];
export const needOf = id => NEEDS.find(n => n.id === id) || null;

/* moving data (facts.json energy-moving-data): a 16-bit read from a memory chip, and from on-chip memory (8 to 11 pJ) */
export const READ_PJ = { far: 640, near: 10 };
export const LOCAL = 0.6;                                     // the share of its own density a block keeps
export const CATCH = 0.5;                                     // each copy of the cache halves the reads that go far
export const GUESSED = { blocks: BLOCKS, needs: NEEDS, local: LOCAL, catch: CATCH };

/* the clock: the reference, the step and the floor of the lab's power curve (clockpower.js), and the power at each clock
   against the power at the reference, at the lowest safe voltage */
const A = POWER_INPUTS.a.start, F0 = POWER_INPUTS.f.start, STEP = POWER_INPUTS.f.step, FMIN = POWER_INPUTS.f.min;
const P0 = power(A, lowestSafe(F0), F0).total;
const CLOCKS = [];
for (let i = 0; ; i++) { const f = Math.round((F0 - i * STEP) * 1000) / 1000; if (f < FMIN - 1e-9) break; CLOCKS.push({ f, v: lowestSafe(f), r: power(A, lowestSafe(f), f).total / P0 }); }
export const REFERENCE = { f: F0, v: lowestSafe(F0) };
const ratioAt = f => { const c = CLOCKS.find(x => Math.abs(x.f - f) < 1e-9); return c ? c.r : power(A, lowestSafe(f), f).total / P0; };

/* a layout, made whole: counts 0 to MAX_COPIES, at least one core */
export function normal(layout) {
  const o = {};
  for (const id of IDS) { const n = layout && Number.isInteger(layout[id]) ? layout[id] : 0; o[id] = Math.max(0, Math.min(MAX_COPIES, n)); }
  o.core = Math.max(1, o.core);
  return o;
}
export const areaOf = layout => IDS.reduce((s, id) => s + (layout[id] || 0) * blockOf(id).area, 0);
export const fits = layout => areaOf(normal(layout)) <= DIE_MM2;
export const keyOf = layout => IDS.map(id => layout[id] || 0).join('');
/* generalist: no specialist on the die (cores and cache only) */
export const kindOf = layout => SPECIALISTS.some(id => (layout[id] || 0) > 0) ? 'specialist' : 'generalist';

/* every layout that fits the die */
export const ALL = (() => {
  const out = [], rec = (i, cur) => {
    if (i === IDS.length) { const l = normal(cur); if (l.core === cur.core && areaOf(l) <= DIE_MM2) out.push(l); return; }
    for (let n = IDS[i] === 'core' ? 1 : 0; n <= MAX_COPIES; n++) rec(i + 1, Object.assign({}, cur, { [IDS[i]]: n }));
  };
  rec(0, {}); return out;
})();

/* the die with some blocks lit (lit: copies lit per block id; by default all present) at clock f: its lit area (mm²),
   the share dark, the power (W), the mean density and the hottest region's (W a cm²), and whether it is under the limit */
export function dieOf(layout, lit = null, f = F0) {
  const L = normal(layout), r = ratioAt(f);
  let litArea = 0, watts = 0, top = 0;
  for (const id of IDS) {
    const n = lit ? Math.max(0, Math.min(L[id], Number.isInteger(lit[id]) ? lit[id] : 0)) : L[id], b = blockOf(id);
    if (!n) continue;
    litArea += n * b.area; watts += n * b.area / 100 * b.density * r; top = Math.max(top, b.density * r);
  }
  const mean = watts / (DIE_MM2 / 100), hottest = litArea ? LOCAL * top + (1 - LOCAL) * mean : 0;
  return { area: areaOf(L), litArea, dark: 1 - litArea / DIE_MM2, power: watts, mean, hottest, ok: hottest <= LIMIT + 1e-9 };
}

/* the clock step-down: the fastest clock (at most the reference) at which the lit blocks fit under the limit, or null */
const CLOCK_MEMO = new Map();
export function clockOf(layout, lit = null) {
  const key = keyOf(normal(layout)) + '|' + (lit ? keyOf(lit) : '*');
  if (CLOCK_MEMO.has(key)) return CLOCK_MEMO.get(key);
  let out = null;
  for (const c of CLOCKS) { const d = dieOf(layout, lit, c.f); if (d.ok) { out = { f: c.f, v: c.v, die: d, stepped: c.f < F0 }; break; } }
  CLOCK_MEMO.set(key, out); return out;
}

/* one kind of work run by one kind of block (every copy lit, with the cache): its time (s), energy (J), clock, die */
function phase(L, kind, work, bytes, by) {
  const n = L[by], s = blockOf(by).speed[kind];
  if (!n || !s) return null;
  const lit = { [by]: n, cache: L.cache }, c = clockOf(L, lit);
  if (!c) return null;
  const time = work / (n * s * c.f / F0), far = Math.pow(CATCH, L.cache);
  const move = work * bytes / 2 * (far * READ_PJ.far + (1 - far) * READ_PJ.near) * 1e-12;
  return { kind, by, time, energy: c.die.power * time + move, move, clock: c.f, v: c.v, lit: c.die.litArea, hottest: c.die.hottest, power: c.die.power };
}

/* a need run on a layout: { time, energy, lit, hottest, clock, ok, score, phases }. lit is the lit area weighted by time
   (mm²), clock the time-weighted clock (GHz), hottest the hottest region over the run (W a cm²) */
export function runNeed(layout, need) {
  const L = normal(layout), N = typeof need === 'string' ? needOf(need) : need, phases = [];
  let ok = true;
  for (const kind of KINDS) {
    const w = N.work[kind];
    if (!w) continue;
    const tries = IDS.map(by => phase(L, kind, w, N.bytes, by)).filter(Boolean);
    if (!tries.length) { ok = false; continue; }
    tries.sort((a, b) => a.time * a.energy - b.time * b.energy || a.lit - b.lit);
    phases.push(tries[0]);
  }
  const time = phases.reduce((s, p) => s + p.time, 0), energy = phases.reduce((s, p) => s + p.energy, 0);
  const lit = time ? phases.reduce((s, p) => s + p.lit * p.time, 0) / time : 0, clock = time ? phases.reduce((s, p) => s + p.clock * p.time, 0) / time : 0;
  const hottest = Math.max(0, ...phases.map(p => p.hottest));
  ok = ok && areaOf(L) <= DIE_MM2;
  return { need: N.id, layout: L, time, energy, lit, dark: 1 - lit / DIE_MM2, hottest, clock, ok, score: ok ? time * energy : Infinity, phases };
}
export const scoreOf = (layout, need) => runNeed(layout, need).score;

/* lower score wins; ties go to the smaller lit area, then to ALL's order */
const better = (a, b) => a.score - b.score || a.lit - b.lit;

/* the best layout for a need, found by trying every one, and the best generalist (today's bar) with the margin between */
const BEST = new Map();
export function best(need) {
  const id = typeof need === 'string' ? need : need.id;
  if (BEST.has(id)) return BEST.get(id);
  let top = null, gen = null;
  for (const l of ALL) {
    const r = runNeed(l, id);
    if (!r.ok) continue;
    if (!top || better(r, top) < 0) top = r;
    if (kindOf(l) === 'generalist' && (!gen || better(r, gen) < 0)) gen = r;
  }
  const out = { need: id, layout: top.layout, run: top, score: top.score, kind: kindOf(top.layout),
    generalist: { layout: gen.layout, run: gen, score: gen.score }, margin: gen.score / top.score };
  BEST.set(id, out); return out;
}

/* credit (#755): a score against the visitor's own best and the field's (scores, lower is better; null when there is none
   yet). ids: 'first' (no best of your own yet), 'beats-mine', 'beats-field' */
export function credit(yours, mine = null, field = null) {
  const y = typeof yours === 'number' ? yours : Infinity, has = x => typeof x === 'number' && Number.isFinite(x);
  const beatsMine = Number.isFinite(y) && (!has(mine) || y < mine), beatsField = Number.isFinite(y) && (!has(field) || y < field);
  const ids = [];
  if (Number.isFinite(y) && !has(mine)) ids.push('first');
  if (beatsMine && has(mine)) ids.push('beats-mine');
  if (beatsField) ids.push('beats-field');
  return { beatsMine, beatsField, ids, againstMine: has(mine) && Number.isFinite(y) ? mine / y : null, againstField: has(field) && Number.isFinite(y) ? field / y : null };
}

/* the challenges, one a need: a layout that runs the need for less time x energy than the best generalist (today's bar).
   Open-ended: passing is the start; credit says whether a layout beats your best or the field's. */
const bar = id => best(id).generalist.score;
export const CHALLENGES = Object.fromEntries(NEEDS.map(n => [n.id, { id: 'dark-' + n.id, need: n.id, check: layout => { const r = runNeed(layout, n.id); return r.ok && r.score < bar(n.id); } }]));
