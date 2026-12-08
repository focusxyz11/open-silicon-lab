// Grow an architecture that does not exist yet (src/engines/arch.js, played by src/v2/labs/arch.js): the 560 recipes (400 before season 3),
// what each could become, how a new one starts far behind and grows with attempts, forks, the agents' proposals,
// people who join a win, and the two goals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../src/engines/arch.js';

const facts = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts;
const factOf = id => facts.find(f => f.id === id);
const fresh = () => A.allRecipes().filter(g => A.novelty(g) >= 2 && !A.knownOf(g));
/* a sensible way to play: people first for some years, then what the engine suggests */
function play(g, goal, peopleYears = 10) {
  let s = A.start(g); const G = A.GOALS[goal];
  for (let y = 0; y < G.years; y++) {
    const { dirs } = A.suggest(s, goal);
    s = A.year(s, y < peopleYears ? ['people', dirs[0]] : dirs);
    if (A.goalOf(s, goal).met) return { year: y + 1, s };
  }
  return null;
}

/* 4 x 7 x 5 x 4: p-bits and superconducting logic joined the carriers in season 3 (#700), so 560 where there were 400 */
test('four genes make 560 recipes; today\'s computer is one of them, and a few others have been built', () => {
  assert.equal(A.RECIPES, 560);
  assert.equal(A.allRecipes().length, 560);
  assert.equal(new Set(A.allRecipes().map(A.keyOf)).size, 560);
  assert.equal(A.novelty(A.TODAY), 0);
  assert.ok(A.KNOWN.length >= 8 && A.KNOWN.length < 20, 'a few built, the rest open');
  assert.equal(new Set(A.KNOWN.map(k => A.keyOf(k.g))).size, A.KNOWN.length, 'each built recipe once');
  for (const k of A.LANDMARKS) {
    assert.ok(['product', 'lab'].includes(k.status), k.id);
    if (k.fact) assert.ok(factOf(k.fact), k.id + ': facts.json ' + k.fact);
    for (const g of A.GENES) assert.ok(A.OPTIONS[g].includes(k.g[g]), k.id + ' ' + g);
  }
  assert.ok(factOf(A.FIXED_FACT) && factOf(A.GROWTH_FACT), 'the two figures the model leans on are sourced');
});

test('today\'s computer is level with itself in every need, whatever the year, and never wins', () => {
  let s = A.start(A.TODAY);
  for (let y = 0; y < 30; y++) s = A.year(s, ['device', 'tools']);
  for (const n of A.NEEDS) { const r = A.scoreOf(s)[n]; assert.equal(r.now, 1); assert.equal(r.wins, false); }
  assert.equal(A.goalOf(s, 'archniche').met, false);
});

test('a new architecture is not efficient at first: no recipe nobody has built wins a need on day one', () => {
  for (const g of fresh()) { const sc = A.scoreOf(A.start(g)); for (const n of A.NEEDS) assert.ok(sc[n].now < 1, A.keyOf(g) + ' ' + n + ' ' + sc[n].now); }
  /* and most start far behind */
  const best = fresh().map(g => Math.max(...A.NEEDS.map(n => A.scoreOf(A.start(g))[n].now))).sort((a, b) => a - b);
  assert.ok(best[Math.floor(best.length / 2)] < 0.3, 'the median recipe starts below a third of today\'s computer in its best need');
});

test('it gets better only through attempts, and each direction stops at today\'s level', () => {
  const g = { where: 'flow', carrier: 'charge', told: 'graph', shape: 'swarm' };
  let s = A.start(g), last = A.scoreOf(s).rover.now;
  for (let y = 0; y < 15; y++) { s = A.year(s, ['errors', 'device']); const v = A.scoreOf(s).rover.now; assert.ok(v >= last * A.todayAt(1) ** -1 - 1e-12, 'never worse but for today\'s own gain'); last = v; }
  assert.ok(A.grow(0.01, 1e12) === 1 && A.grow(0.5, 0) === 0.5);
  /* Wright's law's shape: each doubling of attempts multiplies it by the same factor */
  const r1 = A.grow(0.001, 1000) / A.grow(0.001, 500), r2 = A.grow(0.001, 4000) / A.grow(0.001, 2000);
  assert.ok(Math.abs(r1 - r2) < 0.02 && Math.abs(r1 - 2 ** A.GROWTH) < 0.03);
  /* a year with no focus changes nothing but the year */
  const s0 = A.start(g), s1 = A.year(s0, []);
  assert.deepEqual(s1.tries, s0.tries); assert.equal(s1.year, 1);
});

test('needs are diverse: each has recipes that could beat today\'s computer, any program the fewest', () => {
  const R = A.allRecipes(), over = n => R.filter(g => A.potentialOf(g, n) > 1).length;
  for (const n of A.NEEDS) assert.ok(over(n) > 0, n);
  assert.ok(A.NEEDS.every(n => n === 'any' || over(n) > over('any')), 'any program is today\'s computer\'s home ground');
  assert.ok(over('any') <= 5);
  /* a need with a rule some recipes cannot keep */
  assert.equal(A.potentialOf({ where: 'in', carrier: 'charge', told: 'program', shape: 'few' }, 'rover'), 0, 'answers that are not exact cannot guide a rover');
  assert.deepEqual(A.missesOf({ where: 'far', carrier: 'charge', told: 'fixed', shape: 'few' }, 'hearing'), ['adapt'], 'a circuit wired for one job cannot be tuned to one person\'s hearing');
});

test('what spends only when there is something to do gains most where a need is rarely busy', () => {
  const g = { where: 'far', carrier: 'spikes', told: 'events', shape: 'few' };
  assert.ok(A.traitsOf(g, 'wildfire').energy > A.traitsOf(g, 'model').energy * 2);
  assert.equal(A.traitsOf(A.TODAY, 'wildfire').energy, A.traitsOf(A.TODAY, 'model').energy);
});

test('a fork keeps what it can: only the directions the changed gene leads lose what was learned', () => {
  let s = A.start({ where: 'near', carrier: 'light', told: 'graph', shape: 'stack' });
  for (let y = 0; y < 5; y++) s = A.year(s, ['device', 'tools']);
  const f = A.forkOf(s, 'shape', 'grid');
  assert.equal(f.g.shape, 'grid');
  for (const d of A.DIRS) assert.equal(f.tries[d], A.LINK.shape.includes(d) ? 0 : s.tries[d], d);
  assert.ok(f.tries.device > 0 && f.tries.tools > 0, 'the light and the graph keep their attempts');
  /* before the first year, choosing is free: a fresh start */
  const c = A.choose(A.start(A.TODAY), 'carrier', 'light');
  assert.equal(c.year, 0); assert.equal(c.g.carrier, 'light');
});

/* since season 3 (#700) computing in the memory runs on what was measured (IBM Hermes, 1.63) and light on Lightmatter's
   0.13, where seasons 1 and 2 guessed 3 and 2: no recipe spreads to three needs on the suggestions alone any more, so the
   suggestions are followed with the stepping stones won (one challenge a direction), by a recipe of charge */
test('the engine suggests the need to work on and the directions that raise it most', () => {
  const g = { where: 'flow', carrier: 'charge', told: 'graph', shape: 'swarm' }, stones = Object.fromEntries(Object.entries(A.STONES).map(([d, l]) => [d, l[0]]));
  let s = A.start(g, stones);
  const sg = A.suggest(s, 'archspread');
  assert.ok(A.NEEDS.includes(sg.need) && sg.dirs.length >= 1 && sg.dirs.every(d => A.DIRS.includes(d)));
  /* following it, five years at a time, people first, spreads to three needs in time */
  while (s.year < A.GOALS.archspread.years && !A.goalOf(s, 'archspread').met) { const { dirs } = A.suggest(s, 'archspread'), f = s.year < 10 ? ['people', dirs[0]] : dirs; for (let i = 0; i < 5; i++) s = A.year(s, f); }
  assert.ok(A.goalOf(s, 'archspread').met, A.keyOf(g) + ' spreads by year ' + s.year);
});

test('agents propose forks within the goals\' rule; they decide nothing', () => {
  let s = A.start({ where: 'flow', carrier: 'charge', told: 'graph', shape: 'stack' });
  for (let y = 0; y < 3; y++) s = A.year(s, ['people', 'device']);
  const F = A.agentForks(s);
  assert.ok(F.length && F.length <= 3);
  for (const c of F) { const g = Object.assign({}, s.g, { [c.gene]: c.option }); assert.ok(!A.knownOf(g) && A.novelty(g) >= 2, A.keyOf(g)); }
  assert.equal(new Set(F.map(c => c.gene)).size, F.length, 'each a different gene');
  assert.deepEqual(s.g, { where: 'flow', carrier: 'charge', told: 'graph', shape: 'stack' }, 'the recipe is unchanged until the person forks');
});

test('people join an architecture that wins a need', () => {
  const r = play({ where: 'in', carrier: 'spikes', told: 'fixed', shape: 'swarm' }, 'archniche');
  assert.ok(r, 'it wins');
  const log = r.s.log, at = log.findIndex(e => e.fresh.length);
  assert.ok(at >= 0);
  /* the year of the win, people grew more than a year of investing alone brings */
  assert.ok(r.s.people > A.PEOPLE_START);
});

test('both goals can be met by a recipe nobody has built, the second far more rarely; a built recipe never meets them', () => {
  /* every third recipe nobody has built, to keep the test quick */
  const R = fresh().filter((g, i) => i % 3 === 0), niche = R.filter(g => play(g, 'archniche')), spread = niche.filter(g => play(g, 'archspread'));
  assert.ok(niche.length > R.length / 3, 'a niche is within reach of many: ' + niche.length);
  assert.ok(spread.length > 0 && spread.length < niche.length / 3, 'spreading to three needs is rare: ' + spread.length);
  /* investing in people pays: the same play without them wins far less often */
  assert.ok(R.filter(g => play(g, 'archniche', 0)).length < niche.length / 3);
  for (const k of A.KNOWN) { let s = A.start(k.g); for (let y = 0; y < 30; y++) s = A.year(s, ['device', 'memory']); assert.equal(A.goalOf(s, 'archniche').met, false, k.id); }
  /* within the years only */
  const won = play(niche[0], 'archniche');
  assert.ok(won.year <= A.GOALS.archniche.years);
});

/* ---- stepping stones (#408): each direction improved in the lab that teaches it ---- */
const ALL = A.broughtOf(Object.values(A.STONES).flat());

test('a challenge won in a direction\'s lab is a stepping stone for that direction, the first of its list', () => {
  assert.deepEqual(A.broughtOf({}), {});
  assert.deepEqual(A.broughtOf({ flaky: true, dataflow: true, 'nobody-knows': true }), { errors: 'flaky', memory: 'dataflow' });
  assert.deepEqual(A.broughtOf(['cim', 'dataflow', A.KEPT_SWITCH]), { memory: 'cim', device: A.KEPT_SWITCH });
  assert.deepEqual(Object.keys(A.STONES).sort(), [...A.DIRS, 'people'].sort(), 'the six directions, no more');
  assert.deepEqual(Object.keys(ALL).sort(), Object.keys(A.STONES).sort());
  /* a stone named for another direction counts for nothing */
  const s = A.start({ where: 'in', carrier: 'light', told: 'graph', shape: 'grid' }, { device: 'flaky' });
  assert.deepEqual(s.stones, {});
});

test('a stone raises its direction\'s start once, whatever the recipe, and keeps it through a fork', () => {
  const g = { where: 'in', carrier: 'spikes', told: 'graph', shape: 'grid' }, plain = A.start(g), st = A.start(g, { device: 'transistor', people: A.LEDGER_ENTRY });
  assert.ok(Math.abs(st.start.device - Math.min(1, plain.start.device * A.STONE)) < 1e-12);
  for (const d of A.DIRS) if (d !== 'device') assert.equal(st.start[d], plain.start[d], d);
  assert.equal(st.people, A.PEOPLE_START * A.STONE_PEOPLE);
  /* brought back in the middle of a game: once */
  let s = A.year(A.start(g), ['memory']);
  const b1 = A.bring(s, { device: 'transistor' }), b2 = A.bring(b1, { device: 'transistor' });
  assert.ok(Math.abs(b1.start.device - s.start.device * A.STONE) < 1e-12);
  assert.deepEqual(b2.start, b1.start);
  /* a fork that loses the devices starts them again, with the stone */
  for (let y = 0; y < 4; y++) s = A.year(A.bring(s, { device: 'transistor' }), ['device']);
  const f = A.forkOf(s, 'carrier', 'light');
  assert.equal(f.tries.device, 0);
  assert.ok(Math.abs(f.start.device - A.startOf(f.g, f.stones).device) < 1e-12 && f.start.device > A.startOf(f.g).device);
  assert.deepEqual(A.choose(A.start(A.TODAY, ALL), 'carrier', 'light').stones, ALL, 'a new recipe chosen before the first year keeps them');
});

test('the stones help, but no recipe meets a goal from stones alone: it still has to be grown', () => {
  for (const g of fresh()) {
    let s = A.start(g, ALL);
    for (const n of A.NEEDS) assert.ok(A.scoreOf(s)[n].now < 1, A.keyOf(g) + ' ' + n + ' wins on day one');
    for (let y = 0; y < A.GOALS.archniche.years; y++) { s = A.year(s, []); assert.equal(A.goalOf(s, 'archniche').met, false, A.keyOf(g) + ' wins with no attempts'); }
  }
  const R = fresh().filter((g, i) => i % 3 === 0);
  const playWith = (g, stones) => { let s = A.start(g, stones); for (let y = 0; y < A.GOALS.archniche.years; y++) { s = A.year(s, y < 10 ? ['people', A.suggest(s, 'archniche').dirs[0]] : A.suggest(s, 'archniche').dirs); if (A.goalOf(s, 'archniche').met) return y + 1; } return null; };
  const without = R.map(g => playWith(g, {})), withAll = R.map(g => playWith(g, ALL));
  assert.ok(withAll.filter(Boolean).length > without.filter(Boolean).length, 'more recipes win a need with the stones');
  assert.ok(R.every((g, i) => !without[i] || (withAll[i] && withAll[i] <= without[i])), 'and none later');
});

/* ---- the family tree (#409) ---- */
test('the family tree keeps every start and fork as plain data, and the line the current recipe grew along', () => {
  const a = { where: 'in', carrier: 'charge', told: 'graph', shape: 'stack' }, b = Object.assign({}, a, { shape: 'grid' });
  let T = A.treeOf(A.TODAY);
  /* choosing before the first year changes the start in place */
  T = A.treeStart(T, a);
  assert.equal(T.nodes.length, 1); assert.equal(T.nodes[0].g, A.keyOf(a));
  T = A.treeYear(A.treeYear(T, []), ['wildfire']);
  T = A.treeFork(T, b, 2);
  assert.deepEqual(T.nodes.map(n => [n.id, n.from, n.how, n.at]), [[0, null, 'start', 0], [1, 0, 'fork', 2]]);
  assert.deepEqual(T.nodes[0].won, ['wildfire']); assert.equal(T.nodes[0].grown, 2);
  T = A.treeYear(T, ['wildfire', 'hearing']);
  assert.deepEqual(A.lineOf(T).map(n => n.id), [0, 1]);
  /* back to the first: a new start from it */
  T = A.treeStart(T, A.recipeOf(T.nodes[0].g), 0);
  assert.deepEqual(T.nodes.map(n => [n.id, n.from, n.how]), [[0, null, 'start'], [1, 0, 'fork'], [2, 0, 'back']]);
  assert.deepEqual(A.lineOf(T).map(n => n.id), [2]);
  assert.deepEqual(A.recipeOf(A.keyOf(b)), b);
  /* nothing grown on it yet: a start from the map takes its place */
  T = A.treeStart(T, b);
  assert.equal(T.nodes.length, 3); assert.equal(T.nodes[2].g, A.keyOf(b)); assert.equal(T.nodes[2].from, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(T)), T, 'plain data');
  /* every year's line says the best need's score after it */
  const s = A.year(A.start(a), ['device']);
  assert.equal(s.log[0].best, Math.max(...A.NEEDS.map(n => A.scoreOf(s)[n].now)));
});

/* a recipe is a set of forks in your stack (#444, src/engines/path.js): each option's carry contract beside its traits */
test('every option has a carry contract beside its traits, its energy only in EFFECT, a guess until a fact backs it', async () => {
  const { CHOICES, LAYER, RUNGS } = await import('../src/data/path.js');
  const { MATTERS, cellOf } = await import('../src/data/lattice.js');
  for (const k of A.GENES) {
    assert.deepEqual(Object.keys(A.CARRY[k]).sort(), A.OPTIONS[k].slice().sort(), k + ': a contract for every option');
    for (const o of A.OPTIONS[k]) {
      const c = A.CARRY[k][o];
      assert.ok(!('energy' in c), k + ' ' + o + ': its energy is EFFECT\'s, never written twice');
      if (A.isFork(k, o)) { assert.ok('fact' in c, k + ' ' + o + ': a fork says what backs it'); if (c.fact) assert.ok(factOf(c.fact), k + ' ' + o + ': ' + c.fact); assert.equal(A.forkFact(k, o), c.fact || null); }
      else assert.ok(!('fact' in c) && A.forkFact(k, o) === null, k + ' ' + o + ' is today\'s option, not a fork');
      assert.equal(A.forkEnergy(k, o), A.traitsOf(Object.assign({}, A.TODAY, { [k]: o })).energy, k + ' ' + o + ': the option alone');
    }
  }
  for (const o of A.OPTIONS.where) assert.ok(A.CARRY.where[o].latency > 0 && A.CARRY.where[o].latency <= A.CARRY.where.far.latency, o + ': memory no further than far');
  for (const o of A.OPTIONS.shape) assert.equal(A.CARRY.shape[o].units.length, CHOICES.ui.length, o + ': units at each of the stack\'s settings');
  assert.equal(A.CARRY.told.program.stages, true);
  for (const o of A.OPTIONS.carrier) {
    const c = A.CARRY.carrier[o];
    assert.ok(MATTERS.includes(c.matter), o + ': made of a matter of the lattice');
    assert.ok(o === 'charge' || c.delay > 0, o + ': a delay');
    /* the rungs it skips are the cells the lattice marks passed by learning for its matter (#888: a cell passed because
       the physics computes directly is the map's until a season adopts it, so never in skips yet) */
    const past = RUNGS.filter(r => cellOf(c.matter, LAYER[r]).how === 'learns');
    assert.deepEqual(c.skips || [], past, o + ' (' + c.matter + ') skips the cells the lattice passes by learning');
    assert.ok((c.skips || []).every(r => cellOf(c.matter, LAYER[r]).how !== 'direct'), o + ': no rung passed directly is in its contract yet');
  }
  assert.ok(A.CARRY.carrier.living.skips.length, 'living cells learn without gates');
});

/* the stacked shape (#482): its trait effects are the tiers lab's model's (src/engines/tiers.js stackShape), rounded to two
   places, and so its mark is computed, not a guess; every other fork's effects are still the engine's own guess. Its
   contract (units) is still the model's choice, a guess until a fact backs it */
test('the stacked shape takes its numbers from the tiers lab\'s model, and its mark is computed', async () => {
  const Z = await import('../src/engines/tiers.js'), F = await import('../src/data/fidelity.js');
  const S = Z.stackShape(), r2 = x => Math.round(x * 100) / 100;
  assert.deepEqual(A.STACK_EFFECT, { energy: r2(S.energy), rugged: r2(S.rugged) }, 'arch.js STACK_EFFECT follows tiers.js stackShape(): update it, and open a new season');
  assert.deepEqual(A.EFFECT.shape.stack, A.STACK_EFFECT, 'the stacked shape\'s traits are those numbers, and nothing else');
  assert.deepEqual(A.EFFECT.shape.stack, { energy: 1.63, rugged: 0.18 });
  /* stacking saves energy and costs headroom against a few big cores, so it bears faults and harsh places worse */
  assert.ok(A.EFFECT.shape.stack.energy > 1 && A.EFFECT.shape.stack.rugged < 1);
  assert.deepEqual(A.effectFid('shape', 'stack'), { f: 'computed', by: 'tiers' });
  assert.ok(Object.hasOwn(F.ENGINES, 'tiers'));
  for (const [k, rec] of Object.entries(F.EFFECTS)) { const [g, o] = k.split('.'); assert.ok(A.isFork(g, o) && A.OPTIONS[g].includes(o), k + ' is a fork of the engine'); assert.ok(F.FIDS.includes(rec.f) && Object.hasOwn(F.ENGINES, rec.by), k); }
  for (const g of A.GENES) for (const o of A.OPTIONS[g]) {
    if (!A.isFork(g, o)) assert.equal(A.effectFid(g, o), null, g + ' ' + o + ' is today\'s');
    else if (!Object.hasOwn(F.EFFECTS, g + '.' + o)) assert.deepEqual(A.effectFid(g, o), { f: 'idea', by: 'arch', status: 'guess' }, g + ' ' + o + ' is still a guess');
  }
  assert.equal(A.effectFid('shape', 'blob'), null);
  assert.equal(A.forkFact('shape', 'stack'), null, 'its contract is still the model\'s choice');
  /* it counts from season 2: season 1 scored the guesses, and its record keeps that */
  assert.ok(A.VERSION >= 2 && A.SEASONS[1].from === '2026-11-28');
});

/* seasons (#480): a season's print is kept here once its season is open. Changing the engine's tables changes the
   print: raise VERSION, add the new season to SEASONS with its print (after closing the old one with
   scripts/season.mjs), and add its print here. A past season's print never changes */
const PRINTS = ['65fe208e', '86784a8d', '75096409'];
test('the engine\'s tables are fingerprinted: changing them without raising VERSION fails here', () => {
  assert.equal(A.VERSION, A.SEASONS.length);
  A.SEASONS.forEach((s, i) => { assert.equal(s.v, i + 1); assert.equal(s.print, PRINTS[i], 'season ' + s.v + '\'s print never changes'); assert.match(s.from, /^\d{4}-\d{2}-\d{2}$/); });
  assert.equal(PRINTS.length, A.VERSION, 'every season\'s print is kept here');
  assert.equal(A.tablesPrint(), A.SEASONS[A.VERSION - 1].print, 'the engine\'s tables changed: raise VERSION (src/engines/arch.js SEASONS), closing season ' + A.VERSION + ' first with scripts/season.mjs');
  /* the print notices a change in any table, and not the order keys were written in */
  const was = A.WANT.model.w.energy; A.WANT.model.w.energy = was + 0.01; const changed = A.tablesPrint(); A.WANT.model.w.energy = was;
  assert.notEqual(changed, A.tablesPrint()); assert.equal(A.tablesPrint(), PRINTS[A.VERSION - 1]);
});

/* ---- measured against claimed, and two new carriers (#700, season 3) ----
   Every carrier's energy factor carries two numbers, kept apart (src/data/inventions.js CARRIERS): the scores run on what
   was measured, at its cautious end, and on the model's guess where nothing is measured; a claim is only shown beside it.
   Written by Claude Opus 5.5, 1 December 2026 */
test('every carrier\'s energy: measured and claimed apart, the scores on measured, a claim never read by them', async () => {
  const { CARRIERS, cautious } = await import('../src/data/inventions.js');
  const MEASURED = ['reported'], CLAIMED = ['claim', 'estimate', 'projection'];
  for (const [key, E] of Object.entries(CARRIERS)) {
    const [g, o] = key.split('.');
    assert.ok(A.GENES.includes(g) && A.OPTIONS[g].includes(o) && A.isFork(g, o), key + ': a fork of the engine');
    assert.ok(E.measured || E.claimed, key + ': at least one side');
    for (const [side, kinds] of [['measured', MEASURED], ['claimed', CLAIMED]]) if (E[side]) {
      const f = factOf(E[side].fact); assert.ok(f, key + ' ' + side + ': no fact ' + E[side].fact);
      assert.ok(kinds.includes(f.kind), key + ' ' + side + ' rests on a fact of kind ' + f.kind);
      const v = [].concat(E[side].value); assert.ok(v.length <= 2 && v.every(x => Number.isFinite(x) && x > 0), key + ' ' + side + ': a factor or a range');
    }
    const ev = A.energyEvidence(g, o), e = A.EFFECT[g][o].energy;
    assert.equal(ev.value, e);
    if (E.measured) { assert.equal(ev.runs, 'measured'); assert.equal(e, Math.round(100 * cautious(E.measured.value)) / 100, key + ': the scores run on measured, at its cautious end'); }
    else assert.equal(ev.runs, 'guess', key + ': nothing measured, so the guess');
    if (E.claimed) assert.notEqual(e, cautious(E.claimed.value), key + ': a claim is never the number the scores read');
    /* the lesson learners meet: where both exist, the claim is many times what was measured */
    if (E.measured && E.claimed) assert.ok(ev.claimed.lo / ev.measured.lo >= 10, key + ': claimed against measured');
  }
  /* the figures behind it: light measured below today's chips, computing in the memory 1.63, reversible 1.41 */
  assert.deepEqual([A.EFFECT.carrier.light.energy, A.EFFECT.where.in.energy, A.EFFECT.carrier.reversible.energy], [0.13, 1.63, 1.41]);
  /* a claim moves no score: changing one leaves the print alone */
  const was = A.tablesPrint(), keep = CARRIERS['carrier.light'].claimed.value;
  CARRIERS['carrier.light'].claimed.value = 9000; assert.equal(A.tablesPrint(), was); CARRIERS['carrier.light'].claimed.value = keep;
  /* today's own options have no evidence row: they are the yardstick */
  for (const g of A.GENES) assert.equal(A.energyEvidence(g, A.TODAY[g]), null);
});

test('p-bits and superconducting logic join the carriers: guesses until measured, their claims beside them, made of a lattice column', async () => {
  const { MATTERS } = await import('../src/data/lattice.js');
  for (const o of ['pbit', 'superconducting']) {
    assert.ok(A.OPTIONS.carrier.includes(o)); const ev = A.energyEvidence('carrier', o);
    assert.equal(ev.runs, 'guess', o + ': nothing measured yet'); assert.ok(ev.claimed && ev.claimed.lo >= 100, o + ': a large claim beside it');
    assert.ok(ev.value <= 3, o + ': the guess stays within what new physics has measured (3 to 10 times at best)');
    assert.deepEqual(A.effectFid('carrier', o), { f: 'idea', by: 'arch', status: 'guess' });
  }
  assert.equal(A.CARRY.carrier.pbit.matter, 'silicon', 'p-bits are made in silicon (Extropic Z1, plain CMOS)');
  assert.equal(A.CARRY.carrier.superconducting.matter, 'superconductors'); assert.ok(MATTERS.includes('superconductors'));
  assert.equal(A.energyEvidence('carrier', 'superconducting').claimed.without, 'cooling', 'its claim leaves out the coolers, and says so');
  /* p-bits sample: never exact enough for a need that must be exact; superconducting logic is exact but fragile when warm */
  for (const n of ['any', 'rover', 'radio']) assert.ok(A.missesOf({ where: 'far', carrier: 'pbit', told: 'program', shape: 'few' }, n).includes('exact'), n);
  assert.ok(A.traitsOf(Object.assign({}, A.TODAY, { carrier: 'superconducting' })).exact === 1 && A.EFFECT.carrier.superconducting.rugged < 1);
  /* the goals still play: a recipe of each new carrier reaches the first goal */
  for (const o of ['pbit', 'superconducting']) assert.ok(fresh().some(g => g.carrier === o && play(g, 'archniche')), o + ' can win a need');
});

// Every architecture on one map (#866): the rungs a recipe keeps (route) and when its structure is set (set), derived
// from the recipe, the lattice and the ledger entry, never typed per recipe, and never read by the scores.
test('every recipe has a route, the rungs it keeps, from its carrier\'s matter and the lattice', async () => {
  const { RUNGS, LAYER } = await import('../src/data/path.js');
  const { passedBy } = await import('../src/data/lattice.js');
  assert.deepEqual(A.routeOf(A.TODAY), RUNGS, 'today\'s computer keeps all seven rungs');
  for (const g of A.allRecipes()) {
    const r = A.routeOf(g), p = A.passedOf(g), C = A.CARRY.carrier[g.carrier];
    assert.ok(r.length >= 1 && r.length <= RUNGS.length);
    assert.deepEqual(RUNGS.filter(x => r.includes(x) || p.includes(x)), RUNGS, 'kept and passed make the ladder, in order');
    assert.ok(r.every(x => !p.includes(x)));
    /* the lattice's cells marked past by learning and the carry contract's skips say the same thing; the cells passed
       directly add to the route only (#888) */
    assert.deepEqual(A.passedOf(g, 'learns'), C.skips || [], g.carrier + ': the lattice and CARRY agree');
    assert.deepEqual(p, RUNGS.filter(x => A.passedOf(g, 'learns').includes(x) || A.passedOf(g, 'direct').includes(x)), 'passed by learning or directly');
    assert.deepEqual(p.map(x => LAYER[x]), passedBy(A.columnOf(g)));
    /* its column: its matter's, or its own where the lattice gives it one (#910) */
    assert.equal(A.columnOf(g), A.COLUMN[g.carrier] || C.matter);
    /* the route follows the carrier alone: the other genes choose rungs, they never pass one */
    assert.deepEqual(r, A.routeOf({ carrier: g.carrier }));
  }
  assert.deepEqual(A.routeOf({ carrier: 'living' }), ['atom', 'machine', 'mind'], 'living neurons learn without gates');
  /* where the physics computes directly (#888): light passes the switch and the gate, by facts that show it (diffraction
     and interference do the sums); superconducting logic builds its gates, and p-bits are silicon's, so both keep seven */
  assert.deepEqual(A.routeOf({ carrier: 'light' }), ['atom', 'block', 'chip', 'machine', 'mind'], 'light weighs and adds without switch or gate');
  assert.deepEqual(A.passedOf({ carrier: 'light' }, 'direct'), ['switch', 'gate']);
  /* the photonic landmark, built, stands there: fewer rungs, set by people */
  const ph = A.LANDMARKS.find(k => k.id === 'photonic');
  assert.deepEqual(A.placeOf(ph.g, null), { route: A.routeOf({ carrier: 'light' }), set: 'people' });
  assert.deepEqual(A.passedOf({ carrier: 'light' }, 'learns'), []);
  assert.deepEqual(A.passedOf({ carrier: 'living' }, 'direct'), []);
  for (const c of ['pbit', 'superconducting', 'charge', 'spikes', 'reversible']) assert.equal(A.routeOf({ carrier: c }).length, RUNGS.length, c + ' keeps all seven');
  /* p-bits (#910): made in silicon (CARRY, unchanged) but read in their own column, so their route follows its cells,
     not silicon's; it passes none yet, every network so far summing its bits in a microcontroller */
  const { MATTERS, CELLS } = await import('../src/data/lattice.js');
  assert.equal(A.CARRY.carrier.pbit.matter, 'silicon');
  assert.equal(A.columnOf({ carrier: 'pbit' }), 'pbits'); assert.ok(MATTERS.includes('pbits'));
  for (const o of A.OPTIONS.carrier) assert.ok(MATTERS.includes(A.columnOf({ carrier: o })), o + ': a column of the lattice');
  assert.deepEqual(A.passedOf({ carrier: 'pbit' }).map(x => LAYER[x]), passedBy('pbits'));
  /* were a fact to show p-bits doing the gates' work directly, their route would lose the gate, and silicon's would not */
  const keep = CELLS['pbits.logic']; CELLS['pbits.logic'] = { past: ['pbits-factor-2019'] };
  try {
    assert.deepEqual(A.routeOf({ carrier: 'pbit' }), RUNGS.filter(x => x !== 'gate'));
    assert.deepEqual(A.passedOf({ carrier: 'pbit' }, 'direct'), ['gate']);
    assert.equal(A.setOf({ carrier: 'pbit', told: 'program' }, null), 'people', 'computing directly is set once, not in use');
    for (const c of ['charge', 'spikes', 'reversible']) assert.equal(A.routeOf({ carrier: c }).length, RUNGS.length, c + ': silicon keeps its gates');
  } finally { CELLS['pbits.logic'] = keep; }
  assert.equal(A.routeOf({ carrier: 'pbit' }).length, RUNGS.length);
  /* the route is the map's: the scores and the stack read CARRY, which is unchanged, so light's contract skips nothing */
  assert.deepEqual(A.CARRY.carrier.light.skips || [], []);
});

test('every recipe and attempt has a set: people by design, search by an agent, use while it runs', () => {
  assert.deepEqual(A.SETS, ['people', 'search', 'use']);
  assert.equal(A.setOf(A.TODAY), 'people');
  assert.equal(A.setOf(A.TODAY, { made: 'person' }), 'people');
  assert.equal(A.setOf(A.TODAY, { made: 'both' }), 'people', 'a person chose');
  assert.equal(A.setOf(A.TODAY, { made: 'ai' }), 'search');
  assert.equal(A.setOf(A.TODAY, { made: 'program' }), 'search');
  /* learning in use is the last to set it, whoever found the recipe */
  assert.equal(A.setOf({ told: 'learns' }, { made: 'ai' }), 'use');
  assert.equal(A.setOf({ carrier: 'living', told: 'program' }, null), 'use');
  /* a matter that computes directly is set once, like a gate, not in use (#888): light passes rungs and is set by whoever
     set its weights, unless it learns */
  assert.ok(A.passedOf({ carrier: 'light' }).length > 0);
  assert.equal(A.setOf({ carrier: 'light', told: 'program' }, null), 'people');
  assert.equal(A.setOf({ carrier: 'light', told: 'graph' }, { made: 'person' }), 'people');
  assert.equal(A.setOf({ carrier: 'light', told: 'program' }, { made: 'ai' }), 'search');
  assert.equal(A.setOf({ carrier: 'light', told: 'learns' }, { made: 'ai' }), 'use', 'learning still sets it in use');
  /* p-bits (#910): set once by whoever set their couplings, by search when an agent found them, in use only by learning */
  assert.equal(A.setOf({ carrier: 'pbit', told: 'program' }, null), 'people');
  assert.equal(A.setOf({ carrier: 'pbit', told: 'graph' }, { made: 'ai' }), 'search');
  assert.equal(A.setOf({ carrier: 'pbit', told: 'learns' }, null), 'use');
  assert.deepEqual(A.placeOf({ carrier: 'pbit' }, null), { route: A.routeOf({ carrier: 'pbit' }), set: 'people' });
  for (const g of A.allRecipes()) {
    const s = A.setOf(g);
    assert.ok(A.SETS.includes(s) && s !== 'search', 'without an entry nobody searched');
    assert.equal(s === 'use', g.told === 'learns' || A.passedOf(g, 'learns').length > 0);
    assert.deepEqual(A.placeOf(g, { made: 'ai' }), { route: A.routeOf(g), set: s === 'use' ? 'use' : 'search' });
  }
  /* the landmarks: the compute-in-memory learner and the living-neuron computer change while they run */
  assert.deepEqual(A.LANDMARKS.filter(k => A.setOf(k.g) === 'use').map(k => k.id), ['cim', 'living']);
});

test('the map\'s coordinates move no season: they are not among the tables the scores read', () => {
  const T = A.tables();
  for (const k of ['SETS', 'SEARCH_MADE', 'RUNGS']) assert.ok(!Object.hasOwn(T, k));
  assert.equal(A.tablesPrint(), A.SEASONS[A.SEASONS.length - 1].print);
});

/* a need of Machines' own (src/data/blocks.js NEEDS) moves no season (#983): the tables list the activity of the machine
   needs the architecture engine scores (its NEEDS) only, so a need added to Machines leaves the print as it was */
test('a need added to Machines moves no season: the tables list only the architecture engine\'s own needs', async () => {
  const { NEEDS: MACHINE_NEEDS } = await import('../src/data/blocks.js');
  assert.deepEqual(A.tables().MACHINE.map(m => m[0]), MACHINE_NEEDS.map(n => n.id).filter(id => A.NEEDS.includes(id)));
  assert.ok(MACHINE_NEEDS.some(n => !A.NEEDS.includes(n.id)), 'Machines has a need the architecture engine does not score');
  const was = A.tablesPrint();
  MACHINE_NEEDS.push({ id: 'no-such-need', activity: 'rare', parts: [], wires: [] });
  try { assert.equal(A.tablesPrint(), was); } finally { MACHINE_NEEDS.pop(); }
});

/* the graveyard of machines (#1162): lost machines as recipes of the same space, judged by the engine against an era's
   bar and work. The genome is coarse, the honest limit: the Lisp machine and Itanium make today's computer's four
   choices, so their grave is level with today's computer and never climbs; what killed them is outside the four genes */
test('the graves are recipes of the space, each with a death year and a cause sourced in facts.json or marked a guess', () => {
  const keys = new Set(A.allRecipes().map(A.keyOf));
  assert.ok(A.GRAVES.length >= 5);
  assert.equal(new Set(A.GRAVES.map(k => k.id)).size, A.GRAVES.length);
  for (const k of A.GRAVES) {
    assert.ok(keys.has(A.keyOf(k.g)), k.id);
    assert.ok(Number.isInteger(k.died) && k.died >= 1950 && k.died <= 2026, k.id);
    assert.ok(['sourced', 'guess'].includes(k.cause.kind), k.id);
    if (k.cause.kind === 'sourced') { const f = factOf(k.cause.fact); assert.ok(f && f.source && f.url && f.verified && Object.hasOwn(A.EVIDENCE_OF, f.kind), k.id); }
    /* a death year not marked about is the year its fact states */
    if (!k.about) assert.ok(k.cause.kind === 'sourced' && (factOf(k.cause.fact).detail + factOf(k.cause.fact).value).includes(String(k.died)), k.id);
  }
  assert.deepEqual(A.GRAVES.filter(k => k.about).map(k => k.id), ['lisp', 'dataflow']);
  const e = factOf(A.ERA_FACT); assert.ok(e && e.source && e.url && e.verified && factOf('dual-core-2005'));
  assert.deepEqual(A.ERA_GUESS, ['year', 'w']);
  /* the Lisp machine and Itanium stand on today's point: level, never above */
  assert.deepEqual(A.GRAVES.filter(k => !A.novelty(k.g)).map(k => k.id), ['lisp', 'itanium']);
});

test('no grave joins the landmarks or the built recipes, and the engine\'s tables and season stay as they were', () => {
  const ids = A.GRAVES.map(k => k.id);
  assert.ok(!A.LANDMARKS.some(k => ids.includes(k.id)) && !A.KNOWN.some(k => ids.includes(k.id)));
  const T = A.tables();
  for (const k of ['GRAVES', 'ERA', 'ERA_LEAD']) assert.ok(!Object.hasOwn(T, k));
  assert.equal(A.tablesPrint(), PRINTS[PRINTS.length - 1]);
  assert.equal(A.VERSION, PRINTS.length);
});

test('a grave is judged in a calendar year by the engine: the same input the same verdict, and what climbs changes with the era', () => {
  const climbs = y => A.GRAVES.filter(k => A.graveAt(k, y).climbs.length).map(k => k.id);
  for (const k of A.GRAVES) for (const y of [1990, 2008, 2026]) assert.deepEqual(A.graveAt(k, y), A.graveAt(k, y));
  /* while today's computer got half again faster each year, no lost machine could catch it; at about 3% a year, two do */
  assert.deepEqual(climbs(1990), []);
  assert.deepEqual(climbs(2026), ['dataflow', 'cm']);
  assert.notDeepEqual(climbs(1990), climbs(2026));
  assert.deepEqual(A.graveAt(A.GRAVES.find(k => k.id === 'cm'), 2026).climbs, ['rover']);
  assert.deepEqual(A.graveAt(A.GRAVES.find(k => k.id === 'dataflow'), 2026).climbs, ['wildfire']);
  /* the eras: a year falls in the last era begun by then, and the bar falls as today's computer slows */
  assert.equal(A.graveAt(A.GRAVES[0], 1990).era, 1985);
  assert.equal(A.graveAt(A.GRAVES[0], 2008).era, 2005);
  assert.ok(A.ERA.every((e, i) => !i || A.eraBar(e) < A.eraBar(A.ERA[i - 1])));
  /* only the needs an era weighs are judged; a large model only in the last */
  assert.ok(!('model' in A.graveAt(A.GRAVES[2], 1990).now) && 'model' in A.graveAt(A.GRAVES[2], 2026).now);
  /* today's recipe is level with today's computer in every era, never above: killed by something outside the genes */
  for (const id of ['lisp', 'itanium']) for (const y of [1990, 2026]) {
    const r = A.graveAt(A.GRAVES.find(k => k.id === id), y);
    assert.ok(r.level && !r.climbs.length && Object.values(r.now).every(v => v === 1), id);
  }
  /* dead: from its year on */
  const it = A.GRAVES.find(k => k.id === 'itanium');
  assert.ok(!A.graveAt(it, 2008).dead && A.graveAt(it, 2026).dead);
});
