// The field of every attempt (#448, src/engines/population.js): every point comes from the ledger (or is a recipe
// someone has built), each niche has its champion, the first attempt at an untried recipe is credited, and what changed
// since your last visit (new attempts, a champion deposed) is read against what the browser kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../src/engines/arch.js';
import * as F from '../src/engines/population.js';
import { useLedger, settle, settled, draft, archAttempts } from '../src/engines/ledger.js';
import { collect } from '../scripts/ledger.mjs';
import { PAST } from '../src/data/field.js';

useLedger(collect());
const day = '2026-11-27';
/* an attempt written as the lab, the port and the agent write one: in the current season (none would mean the first, #480) */
const at = (h, name, extra) => draft(Object.assign({ kind: 'try', arch: A.histClaim(h, A.replay(Object.assign({ wins: [] }, h)).wins), season: A.VERSION, by: 'Ada', made: 'person', words: 'An attempt.' }, extra || {}), name, day);
const kept = W => (W.arch || []).map(id => W.byId[id]);
/* the ledger with season 1's examples grown again in the current season, as their authors could keep them again: the
   same history in another season is another attempt (#480), so the current season has attempts of its own to read */
const again = () => { const ex = archAttempts(settled()).past.filter(e => A.seasonOf(e) === 1);
  return settle(collect().concat(ex.map(e => draft({ kind: 'try', arch: e.arch, season: A.VERSION, by: e.by, made: e.made, ai: e.ai || '', words: '' }, 'again ' + e.id, day)))); };

test('every point on the field is a built recipe or an attempt the ledger keeps, grown again by the engine', () => {
  const W = settled(), P = F.population(kept(W));
  /* one point per recipe someone has built, however many landmarks stand on it (#495) */
  assert.equal(P.filter(a => a.built).length, A.FIELD_LANDMARKS.length);
  assert.equal(new Set(P.filter(a => a.built).map(a => a.key)).size, A.FIELD_LANDMARKS.length);
  assert.equal(P.filter(a => a.built).reduce((n, a) => n + a.landmarks.length, 0), A.LANDMARKS.length, 'every landmark on the field');
  const L = P.filter(a => a.by === 'ledger');
  assert.equal(L.length, W.arch.length, 'one point per attempt kept');
  for (const a of L) {
    const e = W.byId[a.id];
    assert.equal(a.key, e.facts.g, 'the replay lands where the ledger says');
    assert.equal(a.who, e.by); assert.equal(a.agent, F.ARCH_AGENTS.includes(e.made)); assert.match(a.day, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.ok(P.every(a => a.built || a.by === 'ledger'), 'nothing else: the lab runs no agent');
  /* a record that is not an attempt is left out, never thrown on */
  assert.deepEqual(F.ledgerAttempts([null, 5, { id: 'x' }, { id: 'y', arch: { start: 'far/charge/magic/few', years: [['people']] } }]), []);
});

test('each niche shows its champion: the best standing there, never one leaderboard', () => {
  const P = F.population(kept(settled())), C = F.census(P), ch = F.champions(C);
  assert.ok(ch.length > 0);
  for (const c of ch) {
    const ni = A.NEEDS.indexOf(c.need);
    for (const [key, e] of C.at[ni]) if (A.novelty(e.a.g) === c.d) assert.ok(e.now <= c.now, key + ' beats the champion of ' + c.need + ' at ' + c.d);
    assert.ok(c.d > 0 && c.d <= 4);
  }
  /* niches differ: no single attempt holds every one */
  assert.ok(new Set(ch.map(c => c.key)).size > 1);
  /* yours always stands on your plot */
  const best = ch.find(c => c.a.by === 'ledger') || ch[0], mine = { key: best.key, g: best.a.g, st: A.year(best.a.st, ['tools']), by: 'you', mine: true };
  assert.equal(F.census(P.concat([mine])).at[A.NEEDS.indexOf(best.need)].get(best.key).a, mine);
});

test('the first attempt at a recipe nobody has built is credited, read from the entries alone', () => {
  const h = { start: 'in/charge/graph/stack', years: [['people', 'memory'], ['people', 'tools'], ['memory', 'tools']] };
  const a = at(h, 'ada first'), b = at(Object.assign({}, h, { years: h.years.concat([['tools']]) }), 'bo second', { by: 'Bo', made: 'program', ai: 'A search program.' });
  const built = at({ start: 'flow/charge/graph/grid', years: [['people']] }, 'cy built', { by: 'Cy' });
  const W = settle(collect().concat([a, b, built]));
  assert.deepEqual(W.refused.map(e => e.id + ' ' + e.reason), []);
  const was = archAttempts(settled()).tried['in/charge/graph/stack'];
  assert.equal(W.byId[a.id].firstTry, !was, 'the first to try it');
  assert.equal(W.byId[b.id].firstTry, false, 'a later attempt at the same recipe is not first');
  assert.equal(W.byId[built.id].firstTry, false, 'a recipe someone has built is never a first try');
  assert.equal(archAttempts(W).tried['in/charge/graph/stack'], was || a.id);
  const P = F.population(kept(W));
  assert.equal(P.find(x => x.id === a.id).first, !was);
  assert.equal(P.find(x => x.id === b.id).agent, true);
  /* the attempts already kept: each recipe's first try is the earliest attempt at it, in the current season */
  for (const e of kept(settled())) if (!e.facts.built) assert.equal(e.firstTry, settled().archTried[e.facts.g] === e.id);
  const W2 = again();
  for (const e of kept(W2)) if (!e.facts.built) assert.equal(e.firstTry, W2.archTried[e.facts.g] === e.id);
  assert.ok(kept(W2).some(e => e.firstTry), 'the ledger credits a first try');
  /* and a closed season keeps the first tries its record credited, as history */
  assert.ok(archAttempts(settled()).past.some(e => e.firstTry), 'season 1\'s record credits its first tries');
});

test('what changed since your last visit: the attempts kept since, and the champions deposed', () => {
  const W = again(), P = F.population(kept(W)), C = F.census(P);
  assert.equal(F.since(null, P, C).first, true, 'nothing kept: a first visit');
  assert.equal(F.since({ ids: 'x' }, P, C).first, true, 'a broken keep is a first visit, never thrown on');
  const now = F.snapOf(P, C, day);
  assert.deepEqual(now.ids, P.filter(a => a.by === 'ledger').map(a => a.id));
  const same = F.since(JSON.parse(JSON.stringify(now)), P, C);
  assert.equal(same.first, false); assert.deepEqual(same.fresh, []); assert.deepEqual(same.deposed, []); assert.equal(same.at, day);
  /* an attempt kept since, and a champion that was someone else's */
  const lc = F.champions(C).find(c => c.a.by === 'ledger');
  assert.ok(lc, 'an attempt in the ledger holds a niche');
  const k = lc.need + '.' + lc.d, prev = { at: '2026-11-20', season: now.season, ids: now.ids.filter(id => id !== lc.a.id), champ: Object.assign({}, now.champ, { [k]: 'cpu' }) };
  const S = F.since(prev, P, C);
  assert.deepEqual(S.fresh.map(a => a.id), [lc.a.id]);
  assert.ok(S.deposed.some(x => x.need === lc.need && x.d === lc.d && x.was === 'cpu' && x.now === lc.a));
  /* a visit kept in an earlier season saw its champions, now history: nobody deposed them, the season closed */
  const older = Object.assign({}, prev, { season: A.VERSION - 1 }), S0 = F.since(older, P, C);
  assert.equal(S0.season, A.VERSION - 1); assert.deepEqual(S0.deposed, []); assert.deepEqual(S0.fresh.map(a => a.id), [lc.a.id]);
  const { season: _s, ...noSeason } = prev; if (A.VERSION > 1) assert.equal(F.since(noSeason, P, C).season, 1, 'a visit kept before seasons were kept was in the first');
  assert.equal(now.season, A.VERSION); assert.equal(S.season, undefined, 'a visit in this season');
  /* the first page's line counts every season so far: a recipe tried, or one that beat today's computer, in a closed
     season still counts, so the line never falls when a season closes */
  const sm = F.summary(kept(settled())), sm0 = F.summary(kept(settled()), {});
  assert.equal(sm.season, A.VERSION); assert.equal(sm.of, A.RECIPES);
  const pastG = Object.values(PAST).flatMap(R => Object.values(R.facts || {}));
  assert.equal(sm.tried, new Set(F.population(kept(settled())).map(a => a.key).concat(pastG.map(f => f.g))).size);
  assert.ok(sm.tried >= sm0.tried && sm.beat >= sm0.beat && sm.beat <= sm.tried);
  assert.ok(pastG.filter(f => f.wins.length && f.novelty > 0).every(f => sm.beat >= sm0.beat + (F.census(F.population(kept(settled()))).beatKeys.has(f.g) ? 0 : 1)), 'a recipe that beat today\'s computer in a closed season counts');
  /* your own attempt is never kept as a holder */
  const C2 = F.census(P.concat([{ key: A.keyOf(lc.a.g), g: lc.a.g, st: A.year(lc.a.st, ['tools']), by: 'you', mine: true }]));
  assert.ok(!Object.values(F.snapOf(P, C2, day).champ).includes('you'));
});

// Every architecture on one map (#866): every point on the field carries the rungs it keeps and when its structure is set
test('every point on the field has route and set, and the map counts them; its top right is mostly empty', async () => {
  const W = again(), P = F.population(kept(W)), { RUNGS } = await import('../src/data/path.js');
  assert.ok(P.some(a => a.by === 'ledger'), 'attempts to read');
  for (const a of P) {
    assert.deepEqual(a.route, A.routeOf(a.g)); assert.ok(A.SETS.includes(a.set));
    if (a.built) assert.equal(a.set, A.setOf(a.g, null), 'a built recipe has no entry');
    else assert.equal(a.set, A.setOf(a.g, W.byId[a.id]), 'from the ledger entry');
  }
  /* an agent's attempt is set by search, unless its recipe learns in use */
  for (const a of P.filter(x => x.by === 'ledger')) if (a.agent) assert.equal(a.set, A.setOf(a.g) === 'use' ? 'use' : 'search');
  const M = F.mapOf(P);
  assert.equal(M.full, RUNGS.length); assert.deepEqual(M.sets, A.SETS);
  assert.equal(M.cells.length, M.kept.length * A.SETS.length);
  assert.equal(M.cells.reduce((s, c) => s + c.built + c.attempts, 0), P.length, 'every point in one cell');
  assert.equal(M.cells.filter(c => c.set !== 'search').reduce((s, c) => s + c.recipes, 0), A.RECIPES, 'every recipe once, besides search');
  /* the top right, physics-native and self-evolving: some recipes, almost nothing standing there, nothing filled in */
  assert.ok(M.topRight.recipes > 0);
  assert.ok(M.topRight.built + M.topRight.attempts < P.length / 4, 'mostly empty');
  assert.equal(M.topRight.built, P.filter(a => a.built && a.route.length < RUNGS.length && a.set === 'use').length);
  assert.deepEqual(F.mapOf([]).topRight, Object.assign({}, M.topRight, { built: 0, attempts: 0 }));
});
