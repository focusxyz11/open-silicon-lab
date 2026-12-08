/* Together at the world (#1084, src/engines/together-world.js): a budget of tries shared over the carriers, each
   carrier's market run by the world's model (src/engines/world.js, read only). Seeded and pure; the lottery repeats
   exactly; the judge is honest both ways: at a small budget spreading over two carriers does worse than piling on one,
   and today's habit (every try on charge) adds nothing; at a larger budget the same spread beats the field's best. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/engines/together-world.js';
import * as World from '../src/engines/world.js';
import { fan, run, trace, HISTORIES } from '../src/engines/together.js';
import { OPTIONS, TODAY } from '../src/engines/arch.js';

test('the dials are held to their ranges, the split sums to the budget, and the field is the built recipes\' landmarks', () => {
  assert.deepEqual(T.dialsOf({}), { tries: 16, rule: 'all', on: 'charge', exchange: 0, rounds: 1 });
  assert.deepEqual(T.dialsOf({ tries: 999, rounds: 0, exchange: 3, rule: 'nope', on: 'nope' }), { tries: 64, rule: 'all', on: 'charge', exchange: 1, rounds: 1 });
  assert.deepEqual(T.dialsOf({ split: { pbit: 2.4, nope: 5, light: -1 } }).split, { pbit: 2 });
  assert.deepEqual(T.CARRIERS, OPTIONS.carrier); assert.ok(!T.NEW.includes(TODAY.carrier));
  for (const o of [{ tries: 13, rule: 'spread' }, { tries: 7, rule: 'gaps' }, { tries: 9, split: { pbit: 1, living: 2 } }, { tries: 5, rule: 'all', on: 'living' }]) {
    const s = T.splitOf(o), n = Object.values(s).reduce((a, b) => a + b, 0);
    assert.equal(n, o.tries, JSON.stringify(o) + ' sums to the budget');
  }
  assert.deepEqual(T.splitOf({ tries: 9, split: { pbit: 1, living: 2 } }), { living: 6, pbit: 3 });
  /* gaps: the more where the field has tried less */
  const g = T.splitOf({ tries: 12, rule: 'gaps' }, { charge: 8, light: 5, spikes: 0, reversible: 0, living: 0, pbit: 0, superconducting: 0 });
  assert.ok(g.light < g.pbit, JSON.stringify(g));
  const f = T.fieldOf();
  assert.ok(f.charge > 0 && Object.keys(f).length === T.CARRIERS.length, 'today\'s computer is the crowded carrier: ' + JSON.stringify(f));
  assert.deepEqual(T.fieldOf([{ id: 'x', words: 'not a recipe' }, null, 'junk']), f, 'entries without a recipe add nothing');
});

test('seeded, no Math.random, on the shared engine and wrapping world.js; every guess in the registry, in its range, and a part names it', () => {
  const o = { tries: 12, rule: 'spread', rounds: 3, exchange: 0.5 };
  assert.deepEqual(T.history(o, 7), T.history(o, 7));
  const src = readFileSync(new URL('../src/engines/together-world.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  assert.ok(/from '\.\/together\.js'/.test(src) && /from '\.\/world\.js'/.test(src), 'on the shared engine, over the world\'s model');
  for (const [id, g] of Object.entries(T.GUESSES)) {
    assert.equal(g.status, 'guess'); assert.equal(g.f, 'idea'); assert.equal(g.by, 'together-world');
    assert.equal(typeof T[g.at], 'number', id + ': ' + g.at + ' is an export');
    assert.ok(g.range[0] < g.range[1] && T[g.at] >= g.range[0] && T[g.at] <= g.range[1], id + ': in its range');
    assert.ok(Object.values(T.PARTS).some(l => l.includes(id)), id + ': a part leans on it');
  }
  for (const l of Object.values(T.PARTS)) for (const id of l) assert.ok(T.GUESSES[id], id + ' is in the registry');
});

test('the fan is together.js\'s value for value, the trace its history, and the seeded lottery repeats exactly', () => {
  const o = { tries: 16, split: { superconducting: 1, pbit: 1 }, rounds: 2, exchange: 0.5 };
  const F = T.outcome(o, { k: 20, seed: 3 }), G = fan(T.model(o), 20, 3);
  assert.deepEqual(F.runs, G, 'the fan, value for value');
  assert.equal(F.alive, G.filter(h => h.alive).length);
  assert.deepEqual(trace(T.model(o), 5, st => st.by.pbit.tries).history, run(T.model(o), 5), 'the trace is the same history');
  /* the lottery: the same seed draws the same limits and luck; another seed draws others */
  const a = T.history(o, 11), b = T.history(o, 11), c = T.history(o, 12);
  assert.deepEqual(a, b);
  assert.notDeepEqual(T.NEW.map(k => a.by[k].edge), T.NEW.map(k => c.by[k].edge));
  /* one more try on a carrier only adds draws: it never finds fewer niches, and the field's tries are counted */
  for (let s = 1; s <= 30; s++) {
    const n = T.history({ tries: 6, rule: 'all', on: 'pbit' }, s).by.pbit, m = T.history({ tries: 7, rule: 'all', on: 'pbit' }, s).by.pbit;
    assert.ok(m.found >= n.found && m.niche >= n.niche, 'seed ' + s);
  }
  const h = T.history({ tries: 4, rule: 'all', on: 'living' }, 2);
  assert.equal(h.by.living.mine, 4); assert.equal(h.by.living.tries, 4 + T.fieldOf().living);
  /* a carrier's niches approach the cap and never pass it */
  const big = T.history({ tries: 64, rule: 'all', on: 'superconducting' }, 4).by.superconducting;
  assert.ok(big.niche <= T.NICHE_CAP && big.niche < big.found * T.NICHE_TRY, 'saturates: ' + big.niche + ' of ' + big.found + ' found');
});

test('the market is world.js\'s: a carrier\'s survival is the world\'s model run with its niche and drawn limit', () => {
  const o = { tries: 10, rule: 'all', on: 'superconducting' };
  for (const seed of [1, 2, 3]) {
    const h = T.history(o, seed), k = h.by.superconducting, w = T.carrierOf('superconducting');
    const ws = Math.imul(seed, 31) + 1009 * (T.CARRIERS.indexOf('superconducting') + 1);
    const m = World.history({ niche: k.niche, edge: k.edge, gap: w.gap }, ws);
    assert.equal(k.survived, m.survived); assert.equal(k.won, m.won);
  }
  /* tries on today's computer make no new kind */
  const c = T.history({ tries: 16 }, 1);
  assert.equal(c.by.charge.survived, false); assert.equal(c.by.charge.found, 0);
  /* measured energies are surer than guessed ones; light, measured worse than today's chips, has a limit above it */
  assert.ok(T.carrierOf('light').measured && T.carrierOf('light').edge > 1);
  assert.ok(T.carrierOf('light').spread < T.carrierOf('living').spread);
});

test('acting together loses: today\'s habit adds nothing, and at a small budget spreading over two carriers is worse than piling on one', () => {
  const habit = T.judge({});
  assert.equal(habit.k, HISTORIES); assert.equal(habit.verdict, 'loses'); assert.equal(habit.credited, false);
  assert.equal(habit.share, habit.none, 'every try on charge: no better than the field alone');
  assert.equal(T.judge({ tries: 16, rule: 'all', on: 'light' }).verdict, 'loses', 'light, measured worse than today, never lives');
  const pile = T.judge({ tries: 8, rule: 'all', on: 'superconducting' }), spread = T.judge({ tries: 8, split: { superconducting: 1, pbit: 1 } });
  assert.equal(pile.field.split.superconducting, 8, 'at eight tries the field\'s best is to pile on one carrier');
  assert.ok(spread.share < pile.share, 'spread ' + spread.share + ' against piled ' + pile.share);
  assert.equal(spread.verdict, 'pays'); assert.equal(spread.credited, false);
  /* credit is also against your own best (#755): a worse best of your own is beaten, though the field is not */
  const own = T.judge({ tries: 8, split: { superconducting: 1, pbit: 1 } }, { own: spread.share - 0.05 });
  assert.ok(own.beatsOwn && own.credited && !own.beatsField);
});

test('acting together pays: at 32 tries the same spread keeps a new kind alive more often than the field\'s best', () => {
  const t0 = Date.now(), b = T.best(32);
  assert.ok(Object.keys(b.split).length === 1, 'the field\'s best at 32 is one carrier alone: ' + JSON.stringify(b.split));
  const j = T.judge({ tries: 32, split: { superconducting: 2, pbit: 3 } });
  assert.equal(j.verdict, 'beats'); assert.ok(j.credited && j.beatsField);
  assert.ok(j.share >= b.share + 0.05, 'alive in ' + j.share + ' against the field\'s best ' + b.share);
  assert.ok(j.range.lo < j.share && j.share < j.range.hi, 'how often, as a range');
  assert.ok(j.won > b.won, 'and it takes the market more often too: ' + j.won + ' against ' + b.won);
  /* your own best is a bar too, and a result no better than it is credited only for beating the field */
  const again = T.judge({ tries: 32, split: { superconducting: 2, pbit: 3 } }, { own: j.share });
  assert.equal(again.beatsOwn, false); assert.equal(again.credited, true);
  assert.ok(Date.now() - t0 < 20000, 'a few seconds');
});
