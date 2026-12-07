// The map of the future (#867, src/v2/stack/map.js): Every attempt laid out by the rungs a recipe keeps (across) and
// when its structure is set (up), from the architecture engine's coordinates (src/engines/arch.js routeOf, setOf;
// src/engines/population.js mapOf). Today's computer bottom left, every built point a mark, yours among them, an
// agent's attempt in the row found by a search, the four families of routes (one not on the map yet), and the top
// right empty and said so.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapModel, mapHtml, familyOf, FAMILIES, CAP } from '../src/v2/stack/map.js';
import { A, F } from '../src/v2/stack/model.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

useTexts(readWords());
const BUILT = F.builtAttempts();
const mineOf = g => ({ key: A.keyOf(g), g, mine: true });
const living = BUILT.find(a => a.id === 'living').g, photonic = BUILT.find(a => a.id === 'photonic').g;
/* an attempt kept in the ledger, as population.js ledgerAttempts makes it */
const kept = (g, made, id) => ({ key: A.keyOf(g), g, by: 'ledger', id, who: 'someone', made, agent: made === 'ai', route: A.routeOf(g), set: A.setOf(g, { made }) });

test('today\'s computer stands bottom left, every built recipe is a mark, and yours is among them', () => {
  const M = mapModel(BUILT, mineOf(A.TODAY)), bottom = M.rows.length - 1;
  assert.deepEqual(M.rows, ['use', 'search', 'people']);
  assert.equal(M.cols[0].k, A.routeOf(A.TODAY).length, 'all seven rungs at the left');
  const td = M.groups.filter(g => g.today);
  assert.equal(td.length, 1); assert.equal(td[0].c, 0); assert.equal(td[0].r, bottom);
  assert.deepEqual(new Set(M.groups.filter(g => g.built).map(g => g.key)), new Set(BUILT.map(a => a.key)), 'one mark a built recipe');
  assert.ok(td[0].mine, 'yours, still today\'s computer, stands on it');
  /* yours moved: living neurons keep three rungs and change themselves in use */
  const L = mapModel(BUILT, mineOf(living));
  assert.deepEqual([L.mine.c, L.mine.r], [L.cols.findIndex(c => c.k === 3), 0]);
  assert.ok(L.groups.some(g => g.mine && g.c === L.mine.c && g.r === 0));
});

test('an agent\'s attempt stands in the row found by a search; a person\'s where its recipe sets it', () => {
  const M = mapModel(BUILT.concat([kept(photonic, 'ai', 'a1'), kept(photonic, 'human', 'p1')]), null);
  const c5 = M.cols.findIndex(c => c.k === 5);
  assert.ok(M.groups.some(g => g.c === c5 && g.r === 1 && g.ledger.length === 1 && g.ledger[0].agent));
  assert.ok(M.groups.some(g => g.c === c5 && g.r === 2 && g.built && g.ledger.length === 1));
});

test('the families of routes cover every recipe once; molecules to living logic is not on the map yet', () => {
  const M = mapModel(BUILT, null);
  assert.deepEqual(M.fams.map(f => f.id), FAMILIES);
  assert.equal(M.fams.reduce((s, f) => s + f.recipes, 0), A.allRecipes().length);
  assert.equal(familyOf(A.TODAY), 'riscv'); assert.equal(familyOf(photonic), 'physics'); assert.equal(familyOf(living), 'things');
  const lv = M.fams.find(f => f.id === 'living'); assert.equal(lv.recipes, 0); assert.ok(lv.c1 < 0);
});

test('the top right is empty and says so: no point in the corner, the seventeenth question there', () => {
  const M = mapModel(BUILT, mineOf(A.TODAY)), last = M.cols.length - 1;
  assert.equal(M.cols[last].k, 0, 'a column past the fewest rungs any recipe keeps');
  assert.ok(!M.groups.some(g => g.c === last), 'nothing stands where no recipe reaches');
  assert.deepEqual(M.top, F.mapOf(BUILT).topRight);
  for (const ph of [false, true]) {
    const h = mapHtml(M, ph ? 366 : 1240, ph ? 460 : 400, ph);
    assert.match(h, /href="#\/q\/self"/);
    assert.equal((h.match(/data-built=""/g) || []).length, new Set(BUILT.map(a => a.key)).size);
    assert.equal((h.match(/data-mine=""/g) || []).length, 1);
    assert.equal((h.match(/data-today=""/g) || []).length, 1);
    assert.equal(/class="sk-maproutes"/.test(h), ph, 'the list of routes on a phone only');
  }
});

test('a crowded cell draws at most its room and counts the rest', () => {
  const many = A.allRecipes().filter(g => A.routeOf(g).length === 7 && A.setOf(g, null) === 'people').slice(0, CAP + 40).map((g, i) => kept(g, 'human', 'x' + i));
  const M = mapModel(BUILT.concat(many), null), h = mapHtml(M, 1240, 400, false);
  const drawn = (h.match(/data-cell="0,2"/g) || []).length - 1;   /* the cell itself carries it once */
  assert.ok(drawn < M.cells.find(c => c.c === 0 && c.r === 2).groups.length);
  assert.match(h, /class="more"[^>]*>\+\d+</);
});
