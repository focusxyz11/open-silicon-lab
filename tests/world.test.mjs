// The world's model (src/engines/world.js, #731): can a new kind of computer survive long enough to get good? Seeded
// histories of two architectures learning down Wright's curve while adopters choose with a little chance and a little
// following of others. The model says what happens if its guesses hold, never the answer; history checks it: under
// some setting inside its guesses' ranges it must tell the hardware lottery's story (a long wait, then a sudden
// takeover), or say it cannot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
  const imports = src.match(/^import .*$/gm) || [];
  assert.deepEqual(imports.map(l => l.match(/from '([^']+)'/)[1]), ['./together.js'], 'the engine imports only the shared loop (#801): its caller passes the ranges');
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

/* the proof of #801: these were recorded from world.js before it was rebuilt on src/engines/together.js, for fixed
   seeds; the rebuilt engine must give them back value for value. neo: how many of the 40 adopters took the newcomer
   each period (the share times 40, exact); cost, curves, median: a digest of the exact doubles (little-endian) */
const digest = (...arrs) => { const h = createHash('sha256'); for (const a of arrs) { const b = Buffer.alloc(8 * a.length); a.forEach((x, i) => b.writeDoubleLE(x, 8 * i)); h.update(b); } return h.digest('hex').slice(0, 32); };
const RECORDED_HISTORIES = [
  {"o": {}, "seed": 1, "neo": "0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,2,0,0,0,1,0,0,1,0,0,1,2,0,0,0,0,0,0,1,2,0,0,0,0,0,0,1,0,1,1,1,1,0,0,2,0,1,2,0,0,0,1,0,0,0,0,1,2,0,0,2,1,2", "cost": "f062b141da172acd8a58ad0c5eb03df7", "survived": false, "won": false},
  {"o": {}, "seed": 7, "neo": "0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,1,0,0,1,0,0,2,0,0,2,0,0,0,1,0,1,0,1,1,0,1,0,0,2,1,0,0,1,1,0,1,1,1,2,1,1,1,1,0,0,1,0,3,0,0,0,0,1,0,1,1,0,2,1,1,2,2,0,0,0", "cost": "8608ce01b18db96b6310bae496362be8", "survived": true, "won": false},
  {"o": {"niche": 0.05}, "seed": 3, "neo": "0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,2,0,1,0,0,0,0,2,1,0,0,0,1,0,0,0,1,0,1,2,1,2,1,0,0,0,1,1,3,1,2,1,2,0,1,2,1,1,1,1,1,1,2,0,1,3,2,2,4,3,2,2,1,1,2,0,1,3,7,5,2,3,6,1,1,4,2,5,0,2,1,2,7,6,7,7,15,15,15,21,34,39,39,39,40,40,40,40,40,40", "cost": "17d9bb633509869791edd0841e7e4e4b", "survived": true, "won": true},
  {"o": {"niche": 0.3, "follow": 0.5}, "seed": 42, "neo": "0,3,1,4,6,7,8,16,17,18,31,35,37,39,40,39,40,39,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,39,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,39,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40", "cost": "5d1e6b33fd60d899a52f1eb5bd0c4337", "survived": true, "won": true},
  {"o": {"follow": 2, "noise": 0.05}, "seed": 1001, "neo": "0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0", "cost": "4f89f1d6293f371c1933e674a53bebf8", "survived": false, "won": false}
];
const RECORDED_FANS = [
  {"o": {}, "k": 100, "seed": 1, "curves": "4ba2f7514106b60495605c39f49cdb26", "median": "96fdf72a1ac51e3fa7fcff7bb436a44f", "survived": 0.3, "won": 0},
  {"o": {"niche": 0.05}, "k": 100, "seed": 3, "curves": "235598f81dbbf7e80df4a5bedecdad61", "median": "6f3fd4a38c81d9ba2f59581d2512c22c", "survived": 1, "won": 0.47},
  {"o": {"niche": 0.1, "follow": 1.5}, "k": 25, "seed": 9, "curves": "71953e1428f95bbf069a10c1f08e58b0", "median": "3dc463a76fc170607c07b104c3cb5313", "survived": 0, "won": 0}
];
const RECORDED_LOTTERY = {"checked": true, "setting": {"learn": 0.7416645234354655, "niche": 0.025526324833463877, "follow": 0.3194545537191443, "noise": 0.1, "adopters": 40, "edge": 0.3464792435590411, "gap": 7.853319635735824}, "shape": {"wait": 0.7, "rise": 0.14166666666666666, "has": true, "miss": 0}, "survived": 1, "won": 1, "tried": 354, "samples": 300, "rare": 0};
const RECORDED_LOTTERY_WALK = {"checked": true, "setting": {"learn": 0.7642986673371343, "niche": 0.23273654376680492, "follow": 1.155291103214258, "noise": 0.11203340011800175, "adopters": 40, "edge": 0.13193118139094442, "gap": 6.826057950670366}, "shape": {"wait": 0.7, "rise": 0.10833333333333334, "has": true, "miss": 0}, "survived": 1, "won": 1, "tried": 64, "samples": 40, "rare": 0};
const RECORDED_LOTTERY_SAMPLED = {"checked":true,"setting":{"learn":0.7415953935624566,"niche":0.025067081662593412,"follow":0.3239840835565701,"noise":0.10013476240681485,"adopters":40,"edge":0.3473749662865884,"gap":7.890306473337114},"shape":{"wait":0.75,"rise":0.13333333333333333,"has":true,"miss":0},"survived":1,"won":1,"tried":20,"samples":20,"rare":0.7};
const RECORDED_LOTTERY_NONE = {"checked": false, "setting": null, "shape": null, "tried": 40, "samples": 20, "rare": 0, "miss": 1.425};

test('rebuilt on the shared loop (#801): the same histories, fans and lottery finding as before, value for value', () => {
  for (const R of RECORDED_HISTORIES) {
    const h = W.history(R.o, R.seed), at = JSON.stringify(R.o) + ' seed ' + R.seed;
    assert.equal(Array.from(h.share, s => s * 40).join(','), R.neo, at + ': shares');
    assert.equal(digest(h.cost.inc, h.cost.neo), R.cost, at + ': costs');
    assert.equal(h.survived, R.survived, at); assert.equal(h.won, R.won, at);
  }
  for (const R of RECORDED_FANS) {
    const F = W.fan(R.o, R.k, R.seed), at = JSON.stringify(R.o) + ' fan ' + R.k + ' seed ' + R.seed;
    assert.equal(digest(...F.curves), R.curves, at + ': curves');
    assert.equal(digest(F.median), R.median, at + ': median');
    assert.equal(F.survived, R.survived, at); assert.equal(F.won, R.won, at);
  }
  assert.deepEqual(W.lottery(WORLD_GUESSES), RECORDED_LOTTERY, 'the lottery finding (#731), found by the walk');
  assert.deepEqual(W.lottery(WORLD_GUESSES, { samples: 40, walk: 40, k: 10, seed: 5 }), RECORDED_LOTTERY_WALK, 'a smaller search, found by the walk');
  const near = { ...WORLD_GUESSES, 'world-learn': { range: [0.74, 0.745] }, 'world-niche': { range: [0.025, 0.026] }, 'world-follow': { range: [0.31, 0.33] }, 'world-noise': { range: [0.1, 0.101] }, 'world-edge': { range: [0.34, 0.35] }, 'world-gap': { range: [7.8, 7.9] } };
  assert.deepEqual(W.lottery(near, { samples: 20, walk: 20, k: 25, seed: 3 }), RECORDED_LOTTERY_SAMPLED, 'a box around the finding: found among the samples, and common there');
  const none = { ...WORLD_GUESSES, 'world-niche': { range: [0, 0.001] }, 'world-follow': { range: [2, 2.5] } };
  assert.deepEqual(W.lottery(none, { samples: 20, walk: 20, k: 10, seed: 2 }), RECORDED_LOTTERY_NONE, 'not found, and how far it fell');
});
