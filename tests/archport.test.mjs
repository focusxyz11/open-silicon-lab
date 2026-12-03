// Grow an architecture, its attempts in the ledger and through the open port (#613): the port's answers are the lab's
// for the same recipe (the stack scores your growth with the same engine: src/v2/stack/grow.js and view.js read
// src/engines/arch.js scoreOf, winsOf, goalOf), the ledger's attempts at a recipe are drawn on its race as other runs
// (grow.js curveHtml, from src/engines/population.js), and the port's attempt is an entry the ledger accepts.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Arch from '../src/engines/arch.js';
import * as API from '../src/engines/api.js';
import { settled, settle, archAttempts, tryEntry } from '../src/engines/ledger.js';
import { collect } from '../scripts/ledger.mjs';
import { population } from '../src/engines/population.js';
import { curveHtml, growHtml } from '../src/v2/stack/grow.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

useTexts(readWords(), 'en');
const sig = x => +x.toPrecision(4);
/* the histories the ledger keeps (the examples are a closed season's: grown here by today's engine on both sides), and
   one an agent might bring */
const histories = () => { const L = archAttempts(settled()); return L.all.concat(L.past).map(e => e.arch).concat([{ start: 'near/spikes/events/grid', years: [['people'], ['people', 'device'], ['tools']], changes: [] }]); };
/* a history grown by the engine's suggestion until its recipe wins a need */
function grown(start) {
  let h = { start, years: [['people'], ['people'], ['people']], changes: [] };
  for (let i = 0; i < 30; i++) { const G = API.growArchitecture(h); if (G.wins.length) break; h = Object.assign({}, h, { years: h.years.concat([G.suggest.dirs]) }); }
  return h;
}
/* this season's attempts, as fixtures (the ledger guard allows one new entry file a pull request): a person's and an agent's */
const fixture = (h, who, kind, ai) => { const R = API.submitArchitecture(Object.assign({}, h, { author: who, kind, ai })); return Object.assign({ id: R.entry.id }, JSON.parse(R.entry.file)); };

test('the port grows a history exactly as the lab does: the same year, wins, needs and goals', () => {
  const H = histories(); assert.ok(H.length >= 3, 'the example attempts are in the ledger');
  for (const h of H) {
    const G = API.growArchitecture(h), st = Arch.replay(h).st, sc = Arch.scoreOf(st);
    assert.equal(G.recipe.key, Arch.keyOf(st.g)); assert.equal(G.year, st.year);
    assert.deepEqual(G.wins, Arch.winsOf(st), h.start);
    assert.deepEqual(G.needs.map(n => [n.need, n.now, n.could, n.wins]), Arch.NEEDS.map(n => [n, sig(sc[n].now), sig(sc[n].could), sc[n].wins]));
    for (const id of Object.keys(Arch.GOALS)) assert.deepEqual(G.goals[id], Arch.goalOf(st, id));
  }
});

test('the ledger\'s attempts at a recipe are other runs on its race, never ranked; yours is drawn over them', () => {
  const h = grown('near/spikes/events/grid'), h2 = Object.assign({}, h, { years: h.years.concat([['people']]) });
  const W = settle(collect().concat([fixture(h, 'Ada', 'person', ''), fixture(h2, 'Sweep', 'program', 'A search program sweeping the years.')]));
  assert.deepEqual(W.refused.map(e => e.reason), []);
  const POP = population(archAttempts(W).all), key = Arch.keyOf(Arch.replay(h).st.g), ghosts = POP.filter(a => a.by === 'ledger' && a.key === key);
  assert.equal(ghosts.length, 2, 'both attempts at the recipe, grown again by the engine'); assert.deepEqual(ghosts.map(a => a.agent), [false, true]);
  const mine = Arch.replay(Object.assign({}, h, { years: h.years.concat([['tools'], ['tools']]) })).st;
  const html = curveHtml(mine, Arch.treeOf(mine.g), ghosts);
  assert.equal((html.match(/class="gh/g) || []).length, ghosts.length, 'one faint run each');
  assert.ok(html.includes('class="cv"'), 'yours drawn'); assert.ok(html.includes('sk-ghosts'));
  /* people's and agents' apart, by how they were made */
  assert.equal((html.match(/class="gh ag/g) || []).length, ghosts.filter(a => a.agent).length);
  /* with none, the curve is as before */
  assert.ok(!curveHtml(mine, Arch.treeOf(mine.g), []).includes('class="gh'));
  assert.ok(growHtml({ st: mine, tree: Arch.treeOf(mine.g), done: () => false, title: id => id, keep: null, ghosts }).includes('class="gh'));
});

test('the port\'s attempt is the entry the lab\'s Keep writes, and the ledger accepts it', () => {
  const h = grown('near/spikes/events/grid');
  const st = Arch.replay(h).st, R = API.submitArchitecture(Object.assign({}, h, { author: 'Port test', kind: 'ai', ai: 'Grown by a test through the open port.' }));
  assert.equal(R.ok, true, R.reason); assert.deepEqual(R.reached, Arch.winsOf(st));
  const f = JSON.parse(R.entry.file);
  /* the lab keeps Arch.histClaim(history, wins) with the engine's season: the same shape */
  assert.deepEqual(f.arch, Arch.histClaim(h, Arch.winsOf(st))); assert.equal(f.season, Arch.VERSION);
  const e = Object.assign({ id: R.entry.id }, f), r = tryEntry(e);
  assert.equal(r.ok, true, r.reason); assert.deepEqual(r.facts.wins, Arch.winsOf(st));
});

// Every architecture on one map (#866): the port's field gives every attempt and every built recipe the rungs it keeps
// and when its structure is set, as the field does, and the map they make, its top right mostly empty
test('architecture_field returns route and set for every point, and the map', () => {
  const Fd = API.architectureField(), P = population(archAttempts(settled()).all);
  assert.equal(Fd.built.length, Arch.FIELD_LANDMARKS.length);
  for (const a of Fd.built.concat(Fd.attempts)) { assert.ok(Array.isArray(a.route) && a.route.length >= 1); assert.ok(Arch.SETS.includes(a.set)); }
  for (const b of Fd.built) { const g = Arch.FIELD_LANDMARKS.find(p => p.landmarks[0].id === b.built).g; assert.deepEqual([b.route, b.set], [Arch.routeOf(g), Arch.setOf(g, null)]); }
  assert.ok(Fd.niches.every(n => !n.champion || (n.champion.route && n.champion.set)));
  assert.deepEqual(Fd.map.sets, Arch.SETS); assert.ok(Fd.map.topRight.recipes > 0);
  assert.equal(Fd.map.cells.reduce((s, c) => s + c.built + c.attempts, 0), P.length);
});
