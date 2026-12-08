/* Together at the mind (#1083, src/engines/together-mind.js): small models and a big one answering the same questions,
   judged by accuracy and the energy of a right answer together. Seeded and pure; the energy is budget.js's, scaled by
   parameters; the accuracy curve is a marked guess; and the judge is honest both ways: a vote of many small models
   costs more than the big model alone and is right less often, a cascade on a mostly easy stream beats the field. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as M from '../src/engines/together-mind.js';
import { run, fan, HISTORIES, range } from '../src/engines/together.js';
import { score, JOB, PLAN } from '../src/engines/budget.js';

test('the dials are held to their ranges, and the big model is the budget\'s job', () => {
  assert.deepEqual(M.dialsOf({}), { k: 5, org: 'vote', exchange: 0, agree: 0.5, hard: 0.3, small: 8e9 });
  const d = M.dialsOf({ k: 99, org: 'nope', exchange: 2, agree: 0, hard: -1, small: 5 });
  assert.deepEqual(d, { k: 15, org: 'vote', exchange: 0.9, agree: 0.5, hard: 0, small: 8e9 });
  assert.equal(M.dialsOf({ k: 0 }).k, 1);
  assert.equal(M.need(M.dialsOf({ k: 5, agree: 0.5 })), 3); assert.equal(M.need(M.dialsOf({ k: 5, agree: 1 })), 5);
  assert.equal(M.need(M.dialsOf({ k: 1, agree: 0.5 })), 1);
  assert.equal(M.TOKENS, 500);
  assert.deepEqual(M.jobOf(M.BIG), JOB, 'the big model\'s job is the budget\'s own');
  assert.equal(M.joulesOf(M.BIG), score(JOB, PLAN).joules);
  for (const p of M.SIZES) assert.ok(Math.abs(M.joulesOf(p) / M.joulesOf(M.BIG) - p / M.BIG) < 1e-9, 'scaled by parameters');
  assert.ok(M.joulesOf(M.BIG, { ...PLAN, precision: 'fp8' }) < M.joulesOf(M.BIG), 'your plan, when given');
});

test('seeded, no Math.random, on the shared engine; every guess is in the registry, in its range, and a part names it', () => {
  const o = { org: 'cascade', k: 4, agree: 0.75, exchange: 0.2 };
  assert.deepEqual(M.history(o, 7), M.history(o, 7));
  assert.deepEqual(M.history(o, 7), run(M.model(o), 7));
  assert.deepEqual(M.cost(o, { k: 20 }).runs, fan(M.model(o), 20, 1), 'the fan is together.js\'s, value for value');
  const src = readFileSync(new URL('../src/engines/together-mind.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  assert.ok(/from '\.\/together\.js'/.test(src), 'on the shared engine');
  assert.ok(/from '\.\/budget\.js'/.test(src), 'the energy is the budget\'s');
  assert.ok(!/generations\.js/.test(src), 'not a model of answers');
  for (const [id, g] of Object.entries(M.GUESSES)) {
    assert.equal(g.status, 'guess'); assert.equal(g.f, 'idea'); assert.equal(g.by, 'together-mind');
    assert.equal(typeof M[g.at], 'number', id + ': ' + g.at + ' is an export');
    assert.ok(g.range[0] < g.range[1] && M[g.at] >= g.range[0] && M[g.at] <= g.range[1], id + ': in its range');
    assert.ok(Object.values(M.PARTS).some(l => l.includes(id)), id + ': a part leans on it');
  }
  for (const l of Object.values(M.PARTS)) for (const id of l) assert.ok(M.GUESSES[id], id + ' is in the registry');
});

test('the curve moves the right way: a bigger model is right more often, a harder question less, never below a guess', () => {
  const caps = M.SIZES.map(M.capacity);
  for (let i = 1; i < caps.length; i++) assert.ok(caps[i] > caps[i - 1]);
  assert.ok(M.capacity(M.BIG) > caps[caps.length - 1]);
  assert.ok(M.chance(0.5, 0.2) > M.chance(0.5, 0.8));
  assert.ok(M.chance(0.5, 1) > 1 / M.OPTIONS && M.chance(0.5, 0) < 1);
});

test('every organization answers the same questions with the same coins: alone is the bar, a cascade asks it', () => {
  const alone = M.cost({ org: 'alone' }), cas = M.cost({ org: 'cascade', k: 3, agree: 1 });
  assert.equal(alone.asked, HISTORIES * M.QUESTIONS);
  assert.equal(alone.right, alone.bigRight); assert.equal(alone.joules, alone.bigJoules);
  assert.equal(cas.bigRight, alone.right, 'the same questions, the same big answers');
  assert.equal(cas.ran.big, cas.up, 'a cascade pays the big model only when it asks it');
  assert.deepEqual(alone.often, range(alone.right, alone.asked));
  /* information exchange: models that copy the answers before them agree sooner (a vote stops earlier, a cascade asks
     the big model less: cheaper a right answer), but their errors copy too (fewer right): a trade-off, not a best */
  const own = M.cost({ org: 'cascade', k: 5, agree: 1, exchange: 0 }), copy = M.cost({ org: 'cascade', k: 5, agree: 1, exchange: 0.5 });
  assert.ok(copy.up < own.up && copy.perRight < own.perRight && copy.right < own.right);
  const vOwn = M.cost({ org: 'vote', k: 9, exchange: 0 }), vCopy = M.cost({ org: 'vote', k: 9, exchange: 0.5 });
  assert.ok(vCopy.ran.small < vOwn.ran.small && vCopy.right < vOwn.right);
});

test('acting together that loses: a vote of fifteen of the largest small models costs more a right answer and is right less often', () => {
  const j = M.judge({ org: 'vote', k: 15, small: 13e9 });
  assert.equal(j.k, HISTORIES); assert.equal(j.up, 0);
  assert.equal(j.verdict, 'worse'); assert.equal(j.credited, false);
  assert.ok(j.joules > j.bigJoules, 'more energy than the big model alone: ' + (j.joules / j.bigJoules).toFixed(2));
  assert.ok(j.right < j.bigRight - 100, 'and fewer right: ' + j.right + ' against ' + j.bigRight);
  assert.ok(j.often.hi < j.bigRight / j.asked, 'clearly fewer: the range stays below the big model\'s share');
  /* even when the questions are easy and the vote is as right, it does not pay */
  const easy = M.judge({ org: 'vote', k: 15, small: 13e9, hard: 0 });
  assert.equal(easy.verdict, 'loses'); assert.ok(easy.holds && easy.perRight > 1.4 * easy.big);
  /* and the routers' cascade on a hard stream asks the big model so often that the small ones are paid for nothing */
  const hard = M.judge({ org: 'cascade', k: 5, small: 13e9, agree: 1, hard: 0.6 });
  assert.equal(hard.verdict, 'loses'); assert.ok(hard.perRight > 1.2 * hard.big);
  assert.equal(hard.field.org, 'alone', 'on that stream the field\'s best is the big model alone');
});

test('acting together that pays: a cascade of many small models on a mostly easy stream beats the field\'s best', () => {
  const f = M.field({ hard: 0.1 });
  assert.equal(f.org, 'cascade', 'the field routes an easy stream (' + f.k + ' small models)');
  const routers = M.judge({ org: 'cascade', k: f.k, small: f.small, agree: 1, exchange: 0, hard: 0.1 });
  assert.equal(routers.verdict, 'pays'); assert.equal(routers.credited, false, 'the field itself is not credited');
  const j = M.judge({ org: 'cascade', k: 12, small: 3e9, agree: 0.6, hard: 0.1 });
  assert.ok(j.holds && j.right >= j.bigRight); assert.equal(j.verdict, 'beats'); assert.ok(j.credited && j.beatsField);
  assert.ok(j.perRight < 0.9 * f.perRight, 'under nine tenths of the field\'s: ' + (j.perRight / f.perRight).toFixed(2));
  assert.ok(j.perRight < 0.65 * j.big, 'and under two thirds of the big model alone\'s: ' + (j.perRight / j.big).toFixed(2));
  /* your own best is a bar too (#755) */
  const again = M.judge({ org: 'cascade', k: 12, small: 3e9, agree: 0.6, hard: 0.1 }, { own: j.perRight });
  assert.equal(again.beatsOwn, false); assert.equal(again.credited, true);
  const yours = M.judge({ org: 'cascade', k: 5, small: 8e9, agree: 1, hard: 0.1 }, { own: NaN });
  assert.equal(yours.beatsOwn, false, 'a best that is not a number is no bar');
  const worse = M.judge({ org: 'vote', k: 15, small: 13e9 }, { own: 1e12 });
  assert.equal(worse.credited, false, 'fewer right is never credited, however cheap');
});
