// The lenses repaint the picture (#304): each core question that lives at a level paints it from its parts' facts
// (src/data/partfacts.js) with a model of an engine (src/engines/lens.js), drawn by src/v2/lenspaint.js. Every part the
// level names has its facts; every lens living there has a model and a paint; every control moves what it should; the
// words are there; and the layer is pinned onto the picture by a projective map that takes the plan's corners home.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, factsOf, KINDS, MAKERS } from '../src/data/partfacts.js';
import { MODELS } from '../src/engines/lens.js';
import { PAINT, paints, squareTo } from '../src/v2/lenspaint.js';
import { partsOf } from '../src/app/scenes.js';
import { createLenses } from '../src/engines/frame.js';
import { EXPERIMENTS } from '../src/engines/experiments.js';
import { STOPS } from '../src/data/weave.js';
import { CHALLENGES } from '../src/v2/game.js';
import { doHome } from '../src/engines/way.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

const EN = readWords(); useTexts(EN);
const L = createLenses({ experiments: EXPERIMENTS, stops: STOPS, challenges: CHALLENGES, doHome });

test('every part a level with facts names has its facts: a kind and a maker', () => {
  for (const [level, F] of Object.entries(FACTS)) {
    for (const key of Object.keys(partsOf(level))) assert.ok(F[key], level + ': the part ' + key + ' has no facts');
    for (const [key, f] of Object.entries(F)) { assert.ok(KINDS.includes(f.kind), level + '.' + key + ' kind'); assert.ok(MAKERS.includes(f.by), level + '.' + key + ' maker'); }
    for (const p of factsOf(level).parts) assert.ok(p.rects.length || p.paths.length, level + '.' + p.key + ' has no shape to paint');
  }
});

test('at the block, every lens that lives there repaints it, with a control and measures from an engine', () => {
  const here = L.lensesAt('block');
  assert.equal(here.length, 6);
  assert.ok(here.includes('emerge'), 'Emergence lives at the block, home of Hopfield\'s question (#564), and repaints it with its own paint');
  for (const q of here) {
    assert.ok(paints(q, 'block'), q + ' does not paint the block');
    const M = MODELS[q], F = factsOf('block');
    assert.ok(M.control.values.includes(M.control.start), q + ' starts off its control');
    for (const v of M.control.values) {
      const m = M.run(F, v);
      for (const id of M.measures) assert.ok(Number.isFinite(m.measures[id]), q + ' at ' + v + ': ' + id + ' is ' + m.measures[id]);
      const svg = PAINT[q](F, m);
      assert.match(svg, /<(rect|path|circle|line)\b/, q + ' at ' + v + ' paints nothing');
      assert.doesNotMatch(svg, /<text\b/, q + ': words are never painted on the picture');
    }
    for (const w of ['ctl', 'lo', 'hi', 'at'].map(k => 'lp.' + q + '.' + k).concat(M.measures.map(id => 'lp.' + q + '.m.' + id))) assert.ok(w in EN, w);
  }
});

test('each control moves what its lens says it moves', () => {
  const F = factsOf('block'), at = (q, v) => MODELS[q].run(F, v).measures, ends = q => [MODELS[q].control.values[0], MODELS[q].control.values.at(-1)];
  { const [a, b] = ends('geo'); assert.ok(at('geo', b).trip < at('geo', a).trip, 'packing shortens the trip'); assert.ok(at('geo', b).heat > at('geo', a).heat, 'packing concentrates the heat'); }
  { const [a, b] = ends('eff'); assert.ok(at('eff', b).energy < at('eff', a).energy); assert.ok(at('eff', b).power > at('eff', a).power, 'cheaper answers, more power drawn: the rebound'); }
  /* Efficiency's rival (#669): served together, an answer costs less than one at a time, at every step alike, and its
     line runs from the main measure down to the served answer */
  for (const v of MODELS.eff.control.values) { const m = MODELS.eff.run(F, v), S = m.served, L = S.line;
    assert.ok(S.energy > 0 && S.energy < m.measures.energy, 'served together is cheaper at step ' + v);
    assert.ok(Math.abs(L[0].energy - m.measures.energy) / m.measures.energy < 0.05 && Math.abs(L.at(-1).energy - S.energy) / S.energy < 0.05, 'the line joins the two at step ' + v);
    assert.ok(L.every((p, i) => !i || p.energy < L[i - 1].energy), 'more people sharing each reading, less energy an answer'); }
  { const [a, b] = ends('copy'); assert.ok(at('copy', b).energy < at('copy', a).energy); assert.ok(at('copy', b).copied < at('copy', a).copied, 'memory in the logic does not copy'); }
  { const [a, b] = ends('dig'); assert.equal(at('dig', a).wrong, 0); assert.ok(at('dig', b).wrong > 0.01); }
  { const [a, b] = ends('physics'); assert.ok(at('physics', b).off > at('physics', a).off, 'hotter, more answers off'); assert.ok(at('physics', a).use < at('physics', a).fight, 'using physics is cheaper per sum'); }
  { const [a, b] = ends('perfect'); assert.ok(at('perfect', b).late > at('perfect', a).late); }
  { const [a, b] = ends('emerge'); assert.ok(at('emerge', b).sum > at('emerge', a).sum, 'more adders chained add bigger numbers'); assert.ok(at('emerge', b).held > at('emerge', a).held, 'more loops hold more bits'); }
  { const [a, b] = ends('body'); assert.ok(at('body', b).data < at('body', a).data, 'work at the edge carries less in'); assert.ok(at('body', b).unseen > at('body', a).unseen, 'and the logic sees less'); }
  { const m = at('human', 8); assert.equal(m.drawn, 8); assert.equal(m.pass, 8, 'every layout the program draws still gives every right answer'); assert.ok(m.longest >= m.shortest); }
});

test('the paint is pinned by a projective map that takes the plan\'s corners to the picture\'s', () => {
  const C = [[120, 80], [900, 110], [980, 700], [60, 640]], m = squareTo(C);
  const apply = (x, y) => { const X = m[0] * x + m[4] * y + m[12], Y = m[1] * x + m[5] * y + m[13], W = m[3] * x + m[7] * y + m[15]; return [X / W, Y / W]; };
  [[0, 0], [1000, 0], [1000, 1000], [0, 1000]].forEach((p, i) => { const [x, y] = apply(...p); assert.ok(Math.abs(x - C[i][0]) < 1e-6 && Math.abs(y - C[i][1]) < 1e-6, 'corner ' + i); });
});

/* #878: the clean-1 chain's results are a real wire's, from sourced figures; the picture keeps its exaggeration, which
   no result reads */
test('the chain computes a real wire, √(kT/C) against today\'s supply, and only draws the larger noise', async () => {
  const L = await import('../src/engines/lens.js'), { ni } = await import('../src/engines/dope.js'), { CIM_ERR } = await import('../src/engines/bits.js');
  const { readFileSync } = await import('node:fs'), FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
  /* every figure it reads has a source, and the source says the figure */
  for (const id of L.REAL_FACTS) assert.ok(FACT[id] && FACT[id].url && FACT[id].source && FACT[id].verified, id + ': a sourced fact');
  assert.match(FACT['leak-wire-cap'].value, /0\.2 fF/); assert.equal(L.WIRE_CAP, 0.2e-15);
  assert.match(FACT['leak-vdd'].value, /0\.65 V in 2025/); assert.equal(L.VDD, 0.65);
  assert.match(FACT['leak-ktc'].value, /2 mV on 1 fF/);
  /* the formula agrees with the source's own figure: about 2 mV on 1 fF at 300 K */
  assert.ok(Math.abs(Math.sqrt(L.K_BOLTZMANN * 300 / 1e-15) - 2e-3) < 0.05e-3);
  const F = factsOf('block'), um = L.shakiest(F);
  assert.ok(um > 1 && um < 1000, 'the block\'s shortest wire, in µm');
  for (const c of [25, 65, 105]) for (const sw of L.SWING) {
    const C = L.cleanOne(F, c, sw), sigma = Math.sqrt(L.K_BOLTZMANN * (c + 273.15) / (L.WIRE_CAP * um)) / L.VDD / sw;
    assert.ok(Math.abs(C.noise - sigma) < 1e-15, c + ' °C, ×' + sw + ': the noise is √(kT/C) against the swing');
    assert.equal(C.measures.misread, L.misread(C.noise)); assert.equal(C.measures.energy, sw * sw);
    /* the picture's noise: the earlier model, unchanged, and many times a real wire's */
    assert.ok(Math.abs(C.drawn - CIM_ERR * Math.sqrt(ni(c + 273.15) / ni(298.15)) / sw) < 1e-15, 'the drawing is kept as it was');
    assert.ok(C.drawn > 10 * C.noise && Math.abs(C.larger - C.drawn / C.noise) < 1e-9);
    /* the steps are a real wire's: heat lights the first, and nothing past it at any heat a chip survives */
    assert.deepEqual(C.steps.map(x => x.lit), [c > 25, false, false, false], c + ' °C, ×' + sw + ': the steps');
  }
  /* the margin is the lesson: about a thousandth of the swing */
  const R = L.realNoise(F, 25); assert.ok(R.share > 3e-4 && R.share < 3e-3, 'about a thousandth of the swing');
  /* the paint takes the drawing; the card's numbers and the pins take the real wire (src/v2/lenspaint.js) */
  const src = readFileSync(new URL('../src/v2/lenspaint.js', import.meta.url), 'utf8');
  assert.match(src, /PAINT\.dig\(F, digital\(F, C\.drawn\)\)/, 'the chain\'s picture draws the drawn noise');
  assert.ok(!/C\.drawn\)?\s*[<>]/.test(src) && !/sci\(C\.drawn/.test(src), 'no result reads the drawing');
  for (const k of ['lp.chain.drawnPin', 'lp.chain.drawnPinL', 'lp.chain.drawn']) assert.ok(EN[k], k + ': the mark has its words');
});

/* #909: the analog array's error with heat no longer reads the drawn noise. physics() and memoryFork() grow each cell's
   error by a measured array's spread between cells (facts.json leak2-rram-tc), the shift every cell shares taken out by
   one scale for the array (leak2-array-scale), on the room's error, a marked guess held to its range (CIM_GUESSES) */
test('the analog array\'s error with heat is a measured array\'s spread on a guessed room error, never the drawn noise', async () => {
  const L = await import('../src/engines/lens.js'), { CIM_GUESSES } = await import('../src/data/fidelity.js'), { CIM_ERR } = await import('../src/engines/bits.js');
  const { readFileSync } = await import('node:fs'), FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
  /* every figure it reads has a source, and the source says the figure */
  for (const id of L.CIM_FACTS.concat('leak2-neurram-relax')) assert.ok(FACT[id] && FACT[id].url && FACT[id].source && FACT[id].verified && FACT[id].kind === 'peer', id + ': a refereed, sourced fact');
  assert.match(FACT['leak2-rram-tc'].value, /−0\.004 per K/); assert.equal(L.CIM_TC, 0.004);
  assert.match(FACT['leak2-rram-tc'].value, /5\.48%/); assert.equal(L.CIM_TC_CV, 0.0548);
  assert.match(FACT['leak2-array-scale'].value, /array-level scaling/);
  /* the room's error is the guess, its value inside its range, and a what-if is held to it */
  const g = CIM_GUESSES['cim-room'];
  assert.equal(g.status, 'guess'); assert.equal(g.at, 'CIM_ROOM'); assert.equal(L.CIM_ROOM, CIM_ERR);
  assert.ok(g.range[0] < L.CIM_ROOM && L.CIM_ROOM < g.range[1]);
  assert.equal(L.cimSigma(25).assumed, null);
  assert.deepEqual(L.cimSigma(25, { 'cim-room': 9 }).assumed, { 'cim-room': g.range[1] }, 'held to its range');
  assert.equal(L.cimSigma(25, { 'cim-room': -1 }).room, g.range[0]);
  const F = factsOf('block');
  for (const c of L.HOT) {
    const S = L.cimSigma(c), P = L.physics(F, c), K = L.memoryFork(F, c);
    /* the room's error and the heat's spread, independent, their squares added */
    const heat = L.CIM_TC * L.CIM_TC_CV * Math.abs(c - 25);
    assert.ok(Math.abs(S.heat - heat) < 1e-15 && Math.abs(S.sigma - Math.hypot(L.CIM_ROOM, heat)) < 1e-15, c + ' °C: the error is the room\'s and the heat\'s spread');
    assert.equal(P.sigma, S.sigma); assert.deepEqual(P.facts, L.CIM_FACTS);
    /* the fork's answers off are physics()'s */
    assert.equal(K.computes.off, P.measures.off); assert.deepEqual(K.cim, P.cim); assert.equal(K.exact.off, 0);
    /* never the drawing: above room temperature the drawn noise is many times larger */
    if (c > 25) assert.ok(L.drawnNoise(c) > 1.5 * P.sigma, c + ' °C: the result does not read the drawn noise');
  }
  /* what a learner sees: a fifth of a percent of spread for every ten degrees; a few more answers off when hot, most of
     them off from the room's error already; the drawing's growth would have put every answer off by 85 °C */
  assert.ok(Math.abs(L.cimSigma(35).heat - 0.0022) < 0.0001);
  const off = c => L.physics(F, c).measures.off;
  assert.ok(off(105) > off(25) && off(105) < 0.5, 'hotter, a few more answers off, not all');
  assert.ok(L.HOT.every((c, i) => !i || off(c) >= off(L.HOT[i - 1])), 'never fewer as it heats');
  assert.equal(L.physics(F, 105, { 'cim-room': g.range[0] }).assumed['cim-room'], g.range[0]);
  assert.ok(L.physics(F, 25, { 'cim-room': g.range[1] }).measures.off > off(25), 'a worse room error, as a what-if, more off');
  /* no result in lens.js reads the drawn noise: its formula lives only in drawnNoise, read by cleanOne's drawn */
  const src = readFileSync(new URL('../src/engines/lens.js', import.meta.url), 'utf8');
  assert.equal((src.match(/ni\(/g) || []).length, 2, 'silicon\'s own carriers are read only by the drawing (drawnNoise)');
  assert.match(src, /drawnNoise = \(celsius = 25\) => CIM_ERR \* Math\.sqrt\(ni\(celsius \+ 273\.15\) \/ ni\(298\.15\)\)/);
  assert.equal((src.match(/drawnNoise\(/g) || []).length, 1, 'drawnNoise is read once: by cleanOne, as its drawing');
  /* the card says so, with its words */
  assert.ok(EN['lp.physics.cim'] && /\{pp\}/.test(EN['lp.physics.cim']) && /guess/.test(EN['lp.physics.cim']), 'the fork card marks the source and the guess');
});

/* a lens is opened on Intuition views (the dive, a flight), so a figure shows rough, never as the engine's exact
   readout (#877): to its order of magnitude, to one figure, or (a count the picture draws) as it is; every measure says
   which, and the instrument keeps the engine's figure on the page for checks */
import { orderOf, roughOf } from '../src/engines/lens.js';
import { instrument } from '../src/v2/lenspaint.js';
test('a lens\'s figure on an Intuition view is rough: an order of magnitude, one figure, or a count kept', () => {
  assert.equal(orderOf(300), 100); assert.equal(orderOf(400), 1000); assert.equal(orderOf(2500), 1000); assert.equal(orderOf(0.002), 0.001); assert.equal(orderOf(0.004), 0.01); assert.equal(orderOf(-50), -100); assert.equal(orderOf(0), 0);
  assert.equal(roughOf(0.37, 'rough'), 0.4); assert.equal(roughOf(1.79, 'rough'), 2); assert.equal(roughOf(37, 'keep'), 37); assert.equal(roughOf(640, 'order'), 1000);
  for (const [q, M] of Object.entries(MODELS)) {
    assert.deepEqual(Object.keys(M.rough || {}).sort(), M.measures.slice().sort(), q + ': every measure says how it is rounded');
    for (const how of Object.values(M.rough)) assert.ok(['order', 'rough', 'keep'].includes(how), q + ': ' + how);
  }
  assert.ok('lp.rough' in EN && 'lp.rough.note' in EN && 'lp.rough.exact' in EN);
  /* at the block: Geometry's trip shows to its order, marked ~, with the engine's figure beside it and the way to Engineering */
  const h = instrument('geo', 'block'), trip = /data-lpm="trip" data-lpv="([^"]+)">([^<]+)</.exec(h);
  assert.ok(trip, 'the trip carries its raw figure'); assert.ok(trip[2].startsWith('~'), trip[2]);
  const shown = +trip[2].replace(/[^0-9.]/g, ''), raw = +trip[1];
  assert.equal(shown, orderOf(raw), trip[2] + ' is not ' + raw + ' to its order');
  assert.match(h, /data-lpexact href="#\/stack\/block\?lv=engineering\.model"|href="#\/stack\/block\?lv=engineering\.model" data-lpexact/);
});
