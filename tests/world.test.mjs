// The world's model (src/engines/world.js, #731): can a new kind of computer survive long enough to get good? Seeded
// histories of two architectures learning down Wright's curve while adopters choose with a little chance and a little
// following of others. The model says what happens if its guesses hold, never the answer; history checks it: under
// some setting inside its guesses' ranges it must tell the hardware lottery's story (a long wait, then a sudden
// takeover), or say it cannot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as W from '../src/engines/world.js';
import { WORLD_GUESSES, GUESSES } from '../src/data/fidelity.js';

test('seeded: the same seed gives the same history and the same fan, and the engine never calls Math.random', () => {
  assert.deepEqual(W.history({}, 7), W.history({}, 7));
  assert.notDeepEqual(W.history({}, 7).share, W.history({}, 8).share, 'another seed, another history');
  const a = W.fan({ niche: 0.05 }, 100, 3), b = W.fan({ niche: 0.05 }, 100, 3);
  assert.deepEqual(a, b);
  assert.equal(a.curves.length, 100); assert.equal(a.median.length, W.PERIODS);
  for (const c of a.curves) for (const s of c) assert.ok(s >= 0 && s <= 1);
  assert.ok(a.survived >= 0 && a.survived <= 1, 'a fraction');
  assert.equal(a.alive.filter(Boolean).length / 100, a.survived, 'alive says which histories survived');
  const src = readFileSync(new URL('../src/engines/world.js', import.meta.url), 'utf8');
  assert.ok(!/Math\.random/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), 'no Math.random in the engine');
  assert.ok(!/^import /m.test(src), 'the engine imports nothing: its caller passes the ranges');
});

test('Wright\'s law: each doubling of what was made multiplies the cost above the limit by the learning rate', () => {
  for (const rate of [0.7, 0.8, 0.9, 0.95]) {
    for (const n of [1, 3, 40, 1000]) assert.ok(Math.abs(W.wright(2 * n, 1, 5, rate) / W.wright(n, 1, 5, rate) - rate) < 1e-12, rate + ' at ' + n);
    assert.ok(Math.abs(W.wright(7, 7, 2.5, rate) - 2.5) < 1e-12, 'its cost at the start is its start');
  }
  /* in the model: the newcomer's cost above its limit, doubled from its start */
  const p = W.params(), lim = p.edge * W.INC_LIMIT;
  const c1 = W.costs(p, { inc: W.INC_MADE, neo: W.NEO_MADE }).neo - lim, c2 = W.costs(p, { inc: W.INC_MADE, neo: 2 * W.NEO_MADE }).neo - lim;
  assert.ok(Math.abs(c2 / c1 - p.learn) < 1e-12);
  assert.ok(Math.abs(W.costs(p, { inc: W.INC_MADE, neo: W.NEO_MADE }).neo / W.costs(p, { inc: W.INC_MADE, neo: W.NEO_MADE }).inc - p.gap) < 1e-12, 'the newcomer starts GAP times dearer');
  /* a cost never falls under its limit, however much is made */
  const far = W.costs(p, { inc: 1e12, neo: 1e12 });
  assert.ok(far.inc > W.INC_LIMIT && far.neo > lim && far.neo < far.inc, 'the newcomer\'s limit is the lower one');
});

test('a choice is a little chance and a little following: never quite certain, and following pulls to what others took', () => {
  const p = W.params({ noise: 0.1 });
  assert.equal(W.choose(p, { inc: 1, neo: 100 }, 0), 0.001, 'held above zero');
  assert.equal(W.choose(p, { inc: 100, neo: 1 }, 1), 0.999, 'held below one');
  const c = { inc: 1, neo: 1 };
  assert.ok(Math.abs(W.choose(p, c, 0.5) - 0.5) < 1e-12, 'the same cost and an even market: a coin');
  assert.ok(W.choose(p, c, 0.8) > 0.5 && W.choose(p, c, 0.2) < 0.5);
  assert.ok(Math.abs(W.choose(W.params({ follow: 0 }), c, 0.9) - 0.5) < 1e-12, 'no following: what others took does not count');
});

test('more niche never lowers the newcomer\'s survival, history by history, over 100 seeds', () => {
  for (const follow of [0.5, 1, 1.5]) {
    let was = null;
    for (const niche of [0, 0.02, 0.05, 0.1, 0.2, 0.3]) {
      const F = W.fan({ niche, follow }, 100, 1);
      const mean = F.curves.reduce((s, c) => s + c.reduce((a, x) => a + x, 0), 0);
      if (was) {
        assert.ok(F.survived >= was.survived, 'follow ' + follow + ', niche ' + niche + ': survival ' + F.survived + ' >= ' + was.survived);
        assert.ok(F.won >= was.won, 'follow ' + follow + ', niche ' + niche + ': wins');
        assert.ok(mean >= was.mean - 1e-9, 'follow ' + follow + ', niche ' + niche + ': share');
        for (let i = 0; i < 100; i++) for (let t = 0; t < W.PERIODS; t++) assert.ok(F.curves[i][t] >= was.curves[i][t], 'history ' + i + ' at ' + t);
      }
      was = { survived: F.survived, won: F.won, mean, curves: F.curves };
    }
  }
  /* the dials move the answer across the whole range: neither dial is decoration */
  assert.equal(W.fan({ niche: 0, follow: 1.5 }).survived, 0);
  assert.equal(W.fan({ niche: 0.3, follow: 0.5 }).survived, 1);
  assert.ok(W.fan({ niche: 0.05, follow: 0 }).won > W.fan({ niche: 0.05, follow: 2 }).won, 'strong following locks the incumbent in');
});

test('the shape of the hardware lottery: a long wait under 5%, then past one half within 15% of the time', () => {
  const T = W.PERIODS, curve = (t5, t50) => Array.from({ length: T }, (_, t) => (t < t5 ? 0.01 : t < t50 ? 0.2 : 0.9));
  assert.equal(W.shapeOf(curve(80, 90)).has, true);
  assert.equal(W.shapeOf(curve(80, 80 + Math.floor(0.15 * T))).has, true, 'exactly 15% is in');
  assert.equal(W.shapeOf(curve(40, 50)).has, false, 'too short a wait');
  assert.equal(W.shapeOf(curve(80, 110)).has, false, 'too slow a takeover');
  assert.equal(W.shapeOf(Array(T).fill(0.01)).has, false, 'no takeover');
  const stall = top => Array.from({ length: T }, (_, t) => (t < 80 ? 0.01 : top));
  assert.ok(W.shapeOf(stall(0.2)).miss > W.shapeOf(stall(0.4)).miss, 'stalling closer to one half, nearer the shape');
});

/* the honest finding (#731): the checker looks inside the guesses' ranges. Whichever way it goes, it is kept here:
   found, with what it found and how rare it is; or not found, and then the model's claims are the weaker */
test('history as the checker: inside its guesses\' ranges the model finds the lottery\'s shape, rarely', () => {
  const L = W.lottery(WORLD_GUESSES);
  assert.deepEqual(L, W.lottery(WORLD_GUESSES), 'seeded: the checker looks in the same places every time');
  assert.equal(L.checked, true, 'no setting in range tells the lottery\'s story: the model\'s claims must be marked weaker');
  for (const [k, v] of Object.entries(L.setting)) {
    const r = WORLD_GUESSES[W.GUESS_OF[k]].range;
    assert.ok(v >= r[0] && v <= r[1], k + ' = ' + v + ' inside ' + r);
  }
  const F = W.fan(L.setting), s = W.shapeOf(F.median);
  assert.ok(s.has && s.wait >= 0.6 && s.rise <= 0.15, 'confirmed on the full fan of 100 a view draws');
  assert.deepEqual(s, L.shape);
  /* how rare: none of the settings drawn evenly at random had it; the walk found it near the edge of the box */
  assert.ok(L.rare < 0.05, 'rare in the plausible box (' + L.rare + ')');
  /* today's guesses do not tell it */
  assert.equal(W.shapeOf(W.fan({}).median).has, false);
});

test('every guess the model leans on has a row: its engine, the constant it sets, a range holding today\'s value', () => {
  assert.deepEqual(Object.keys(WORLD_GUESSES).sort(), Object.values(W.GUESS_OF).sort());
  for (const [k, id] of Object.entries(W.GUESS_OF)) {
    const G = WORLD_GUESSES[id];
    assert.equal(G.f, 'idea'); assert.equal(G.status, 'guess'); assert.equal(G.by, 'world');
    assert.ok(Array.isArray(G.range) && G.range.length === 2 && G.range[0] < G.range[1], id + ' has a range');
    assert.equal(W[G.at], W.GUESSED[k], id + ': world.js ' + G.at + ' is today\'s value');
    assert.ok(W[G.at] >= G.range[0] && W[G.at] <= G.range[1], id + ': today\'s value inside its range');
    assert.ok(!GUESSES[id], id + ' is not one of the carry\'s guesses');
  }
  for (const d of W.DIALS) assert.ok(W.GUESS_OF[d], d + ' is a guess');
  /* a value given outside its range is held to it */
  assert.equal(W.params({ niche: 5 }, WORLD_GUESSES).niche, WORLD_GUESSES['world-niche'].range[1]);
  assert.equal(W.params({ follow: -1 }, WORLD_GUESSES).follow, 0);
});
