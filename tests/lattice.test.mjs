/* The lattice (#411, src/data/lattice.js): the Map arranged by matter and layers. Everything it places is a thing the
   lab has, read by id; every cell is something (the lab's, real elsewhere with a source, open with its question, or
   passed by); every path runs through cells that exist; and its words are whole, saying no number no fact holds. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MATTERS, LAYERS, PLACED, PAGES, CELLS, PATHS, PAST, cellOf, cellKey, itemOf, pathCells, passedBy } from '../src/data/lattice.js';
import { CHALLENGES, INSIDE, PLACES } from '../src/v2/game.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const FACTS = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8'));
const FACT = Object.fromEntries(FACTS.facts.map(f => [f.id, f]));
const KEYS = new Set(MATTERS.flatMap(m => LAYERS.map(l => cellKey(m, l))));

test('every thing placed is a thing the lab has: a challenge, a level or a page, each in a cell that exists, once', () => {
  const seen = new Set();
  for (const [what, m, l] of PLACED) {
    assert.ok(KEYS.has(cellKey(m, l)), what + ': no cell ' + m + '.' + l);
    const [k, id] = itemOf(what);
    if (k === 'ch') assert.ok(CHALLENGES.some(c => c.id === id), what + ': no such challenge');
    else if (k === 'lv') { const [p, d] = id.split('/'); assert.ok(PLACES.includes(p) && (INSIDE[p] || []).some(x => x.depth === d), what + ': no such level'); }
    else if (k === 'go') { assert.ok(PAGES[id], what + ': no such page'); assert.match(PAGES[id].href, /^#\//); assert.ok(EN[PAGES[id].word], what + ': no words ' + PAGES[id].word); }
    else assert.fail(what + ': a thing is ch:, lv: or go:');
    if (k !== 'go') { assert.ok(!seen.has(what), what + ' is placed twice'); seen.add(what); }
  }
});

test('every cell is something: the lab\'s, real elsewhere with its source, open with its question, or passed by', () => {
  for (const k of Object.keys(CELLS)) {
    assert.ok(KEYS.has(k), 'CELLS names ' + k + ', which is no cell');
    const c = CELLS[k];
    const direct = c !== null && typeof c === 'object' && !Array.isArray(c);
    if (direct) assert.ok(Object.keys(c).join() === 'past' && Array.isArray(c.past) && c.past.length, k + ': passed directly, by one fact or more');
    else assert.ok(Array.isArray(c) ? c.length : ['open', 'past'].includes(c), k + ': a list of facts, open or past');
  }
  for (const m of MATTERS) for (const l of LAYERS) {
    const key = cellKey(m, l), c = cellOf(m, l);
    assert.ok(c.has.length || c.real.length || c.open || c.past, key + ' is nothing');
    for (const id of c.real) {
      const f = FACT[id]; assert.ok(f, key + ': no fact ' + id);
      assert.ok(f.value && f.label && f.source && /^https:\/\//.test(f.url) && /^\d{4}-\d{2}-\d{2}$/.test(f.verified) && f.kind in FACTS.kinds, id + ': a value, a label, a source, a link, a kind and the date it was checked');
    }
    if (c.open) assert.ok(EN['page.lat.q.' + key] || EN['page.lat.q.' + m], key + ' is open, and asks no question');
    if (c.past) assert.ok(!c.has.length && l !== 'physics' && l !== 'intelligence', key + ': a matter passes by a layer between its physics and what it reaches');
  }
  /* not every matter climbs every layer, and that is part of the picture: neurons and DNA learn without gates */
  for (const m of ['neurons', 'molecules']) assert.ok(LAYERS.some(l => cellOf(m, l).past), m + ' passes a layer by');
  /* why a layer is passed (#888): learning is the living matters' alone; anywhere else, the physics computes directly,
     and only a fact whose kind was measured or refereed can say so, never a claim or a guess */
  for (const m of MATTERS) for (const l of LAYERS) {
    const c = cellOf(m, l);
    assert.equal(c.past, PAST.includes(c.how), m + '.' + l + ': passed by, and why');
    if (c.how === 'learns') assert.ok(['neurons', 'molecules'].includes(m), m + '.' + l + ': only living matter learns without gates');
    if (c.how === 'direct') {
      assert.ok(c.real.length, m + '.' + l + ': passed directly, so a fact shows it');
      for (const id of c.real) assert.ok(['peer', 'reported'].includes(FACT[id].kind), id + ': measured or refereed, never a claim');
    }
    assert.deepEqual(passedBy(m).includes(l), c.past);
    for (const h of PAST) assert.deepEqual(passedBy(m, h).includes(l), c.how === h);
  }
  /* light passes the switch and the gate (diffraction and interference do the sums); superconducting logic builds its
     gates and stays open there, a fact or nothing */
  assert.deepEqual(passedBy('light', 'direct'), ['switch', 'logic']);
  assert.deepEqual(passedBy('superconductors'), []);
  assert.deepEqual(passedBy('neurons', 'direct'), []);
  /* p-bits (#910): a column of their own beside silicon, the matter they are made in; real as a device and in small
     networks, but every network so far sums its bits' votes in a microcontroller, so they pass no layer yet: each
     cell real by a refereed fact or open with its question */
  assert.equal(MATTERS.indexOf('pbits'), MATTERS.indexOf('silicon') + 1, 'p-bits stand beside silicon');
  assert.deepEqual(passedBy('pbits'), []);
  for (const l of LAYERS) { const c = cellOf('pbits', l); assert.ok(c.open || (c.real.length && c.real.every(id => id.startsWith('pbits-') && FACT[id].kind === 'peer')), 'pbits.' + l + ': open, or real by a refereed fact of its own'); }
  assert.ok(LAYERS.filter(l => cellOf('pbits', l).real.length).length >= 3, 'p-bits are real at several layers');
  assert.ok(cellOf('pbits', 'logic').open && EN['page.lat.q.pbits.logic'], 'the gates between the bits: the open question');
  /* the last column is open, for a matter nobody has put in the lab yet */
  assert.equal(MATTERS[MATTERS.length - 1], 'yours');
  for (const l of LAYERS) assert.ok(cellOf('yours', l).open, 'yours.' + l + ' is open');
});

test('the six paths run through cells that exist, and light only things that are on them', () => {
  assert.deepEqual(PATHS.map(p => p.id), ['nand', 'riscv', 'physics', 'things', 'living', 'spec']);
  for (const p of PATHS) {
    assert.ok(EN['page.lat.path.' + p.id + '.t'] && EN['page.lat.path.' + p.id + '.d'], p.id + ': words');
    for (const s of p.strands) { assert.ok(s.length >= 2, p.id + ': a strand has two cells or more'); s.forEach(k => assert.ok(KEYS.has(k), p.id + ': no cell ' + k)); }
    const cells = pathCells(p.id);
    for (const mk of p.marks) assert.ok(PLACED.some(([w, m, l]) => w === mk && cells.includes(cellKey(m, l))), p.id + ': ' + mk + ' is not in a cell of the path');
  }
});

test('the lattice\'s words are whole, and say no number no fact holds', () => {
  for (const m of MATTERS) assert.ok(EN['page.lat.m.' + m + '.t'] && EN['page.lat.m.' + m + '.d'], m + ': words');
  for (const l of LAYERS) assert.ok(EN['page.lat.l.' + l + '.t'] && EN['page.lat.l.' + l + '.d'], l + ': words');
  for (const k of ['page.map.arrange', 'page.map.byLife', 'page.map.byMatter', 'page.lat.lead', 'page.lat.real', 'page.lat.open', 'page.lat.past', 'page.lat.pastD', 'page.lat.paths', 'page.lat.pathHint', 'page.lat.tabs', 'page.lat.step', 'page.lat.more', 'page.lat.levels', 'page.lat.source', 'page.lat.propose'])
    assert.ok(EN[k], 'no words ' + k);
  const held = new Set(FACTS.facts.flatMap(f => (String(f.value) + ' ' + f.label).match(/\d[\d,.]*/g) || []));
  const bad = Object.entries(EN).filter(([k]) => k.startsWith('page.lat.')).flatMap(([k, v]) => (String(v).match(/\d[\d,.]*/g) || []).filter(n => !held.has(n)).map(n => k + ': ' + n));
  assert.deepEqual(bad, []);
});

/* one ladder (#450, docs/PATH.md "How it joins the lab"): the lattice is not a picture of its own but an arrangement of
   Your stack's ladder. Its layers are the stack's rungs, drawn as plates from the mind down to the atom, each opening
   its rung; silicon, the stack's matter, stands beside them as the spine and every other matter is a fork of it; and
   every cell opens the rung of its row */
test('the lattice is an arrangement of your stack\'s ladder: every layer and every cell opens its rung, silicon the spine', async () => {
  const { useTexts } = await import('../src/core/i18n.js'); useTexts(EN, 'en');
  const { latticeHtml } = await import('../src/v2/lattice.js');
  const { RUNGS, LAYER } = await import('../src/data/path.js');
  assert.deepEqual(RUNGS.map(r => LAYER[r]), LAYERS, 'the layers, from the bottom up, are the rungs, from the atom up');
  assert.equal(MATTERS[0], 'silicon', 'silicon stands next to the rungs, as the spine');
  const h = latticeHtml({ path: null, matter: 'silicon', FACT, been: {}, chOf: id => CHALLENGES.find(c => c.id === id) || null, titleOf: c => c.id, doHref: c => '#/do/' + c.id, isDone: () => false, levelHref: (p, d) => '#/dive/' + d, proposals: [] });
  /* the plates, top down: mind to atom, each a way onto its rung, named as the stack names it */
  const plates = [...h.matchAll(/<a class="lat-lh" data-l="(\w+)" data-rung="(\w+)" href="([^"]+)"[^>]*><span class="lat-plate"><b>([^<]+)<\/b>/g)];
  assert.deepEqual(plates.map(m => m[2]), RUNGS.slice().reverse(), 'one plate per rung, from the mind down');
  for (const [, l, r, href, nm] of plates) { assert.equal(LAYER[r], l); assert.equal(href, '#/stack/' + r); assert.equal(nm, r === 'machine' ? EN['page.lat.machine'] : EN['depth.' + r + '.name']); }
  /* every cell carries its row's rung */
  const rows = h.split('<a class="lat-lh"').slice(1);
  assert.equal(rows.length, LAYERS.length);
  rows.forEach((row, i) => { const r = plates[i][2], tags = [...row.matchAll(/<a class="lat-rt" href="([^"]+)"/g)].map(m => m[1]);
    assert.equal(tags.length, MATTERS.length, r + ': every cell opens its rung'); assert.ok(tags.every(x => x === '#/stack/' + r), r); });
  /* silicon the spine, the others its forks: said once each at the head of its column */
  const heads = [...h.matchAll(/<div class="lat-mh[^"]*" data-m="(\w+)"><span class="lat-sp">([^<]+)<\/span>/g)];
  assert.deepEqual(heads.map(m => m[1]), MATTERS);
  heads.forEach(([, m, w]) => assert.equal(w, EN[m === 'silicon' ? 'page.lat.spine' : 'page.lat.fork'], m));
});

/* one map of many (#614): each cell says what you made there and how many attempts the ledger keeps there, each a way
   back to where it was made, and your own stack can be lit as a path. The lattice owns none of it: it reads your stack
   as kept, your switch and the ledger's settled entries (src/v2/lattice.js mineOf, attemptsOf) */
test('what is yours: nothing kept, nothing marked; a switch stands in its matter\'s cell, a recipe where it leaves today\'s computer', async () => {
  const { mineOf, switchCell, recipeCell, stackPath } = await import('../src/v2/lattice.js');
  const { TODAY } = await import('../src/engines/arch.js');
  const { EXAMPLE, RUNGS, LAYER } = await import('../src/data/path.js');
  for (const o of [undefined, {}, { recipe: TODAY, fine: EXAMPLE, sw: null, attempts: [] }]) assert.deepEqual(mineOf(o), { cells: {}, path: null }, 'nothing kept marks nothing');
  /* a switch: silicon's own cell, or the open column for any other material, the lab's way back to the switch's lab */
  assert.equal(switchCell('si/gaa/therm'), 'silicon.switch');
  for (const sw of ['gan/fin/therm', 'cnt/gaa/tunnel', 'own:1.5:3000:800:10000000000/fin/therm']) assert.equal(switchCell(sw), 'yours.switch', sw);
  let M = mineOf({ sw: 'si/gaa/therm' });
  assert.deepEqual(M.cells, { 'silicon.switch': { yours: [{ k: 'switch', href: '#/do/transistor' }], tried: [] } });
  M = mineOf({ sw: 'gan/fin/therm' });
  assert.deepEqual(Object.keys(M.cells), ['yours.switch']); assert.equal(M.cells['yours.switch'].yours[0].href, '#/do/transistor');
  /* the stack's own switch counts when it is not today's fin, and leads to the stack; the lab's, when kept, is the one */
  M = mineOf({ recipe: TODAY, fine: Object.assign({}, EXAMPLE, { mat: 'ge' }) });
  assert.deepEqual(M.cells['yours.switch'].yours, [{ k: 'switch', href: '#/stack/switch' }]);
  M = mineOf({ recipe: TODAY, fine: Object.assign({}, EXAMPLE, { mat: 'ge' }), sw: 'gan/fin/therm' });
  assert.equal(Object.values(M.cells).flatMap(c => c.yours).length, 1, 'one switch, never two');
  /* a recipe: in its carrier's matter, at the lowest rung it changes (the atom only when the matter does) */
  const r = g => recipeCell(Object.assign({}, TODAY, g));
  assert.equal(r({}), null, 'today\'s own recipe stands nowhere');
  assert.deepEqual(r({ carrier: 'living' }), { cell: 'neurons.physics', rung: 'atom' });
  assert.deepEqual(r({ carrier: 'light', where: 'near' }), { cell: 'light.physics', rung: 'atom' });
  assert.deepEqual(r({ carrier: 'spikes' }), { cell: 'silicon.switch', rung: 'switch' });
  assert.deepEqual(r({ where: 'near', shape: 'swarm' }), { cell: 'silicon.sums', rung: 'block' });
  assert.deepEqual(r({ told: 'events' }), { cell: 'silicon.processor', rung: 'chip' });
  M = mineOf({ recipe: Object.assign({}, TODAY, { told: 'events' }), fine: EXAMPLE });
  assert.deepEqual(M.cells, { 'silicon.processor': { yours: [{ k: 'recipe', href: '#/stack/chip' }], tried: [] } });
  /* your path: the seven rungs in their matter, a living recipe passing switch to chip by */
  assert.deepEqual(M.path.strands, [RUNGS.map(x => 'silicon.' + LAYER[x])]);
  assert.deepEqual(stackPath(Object.assign({}, TODAY, { carrier: 'living' })).strands, [['neurons.physics', 'neurons.machine', 'neurons.intelligence']]);
  assert.deepEqual(stackPath(Object.assign({}, TODAY, { carrier: 'light' })).strands[0], RUNGS.map(x => 'light.' + LAYER[x]));
  /* a stack of silicon on a switch of another material: the atom and the switch in the open column, the rest silicon */
  assert.deepEqual(stackPath(TODAY, Object.assign({}, EXAMPLE, { mat: 'gan' })).strands[0].slice(0, 3), ['yours.physics', 'yours.switch', 'silicon.logic']);
  /* every cell of every path is a cell of the lattice */
  /* p-bits stand in their own column (#910), made in silicon, so they leave today's computer at the switch */
  assert.deepEqual(r({ carrier: 'pbit' }), { cell: 'pbits.switch', rung: 'switch' });
  assert.deepEqual(stackPath(Object.assign({}, TODAY, { carrier: 'pbit' })).strands[0], RUNGS.map(x => 'pbits.' + LAYER[x]));
  for (const g of [{}, { carrier: 'living' }, { carrier: 'light' }, { carrier: 'reversible' }, { carrier: 'pbit' }]) stackPath(Object.assign({}, TODAY, g)).strands.flat().forEach(k => assert.ok(KEYS.has(k), k));
});

test('the ledger\'s attempts: each counted once, in one cell, read by what it carries, drafts left out', async () => {
  await import('./ledger.setup.mjs');
  const { collect } = await import('../scripts/ledger.mjs');
  const { settle } = await import('../src/engines/ledger.js');
  const { ledgerAttempts } = await import('../src/engines/population.js');
  const { mineOf, attemptsOf, attemptCell, recipeCell } = await import('../src/v2/lattice.js');
  const { VERSION } = await import('../src/engines/arch.js');
  /* the current season's attempts only (a closed season's are its record, src/engines/population.js); the examples kept
     today are of a closed season, so they are read again as this season's */
  const W = settle(collect()), past = W.entries.filter(e => e.arch && e.past);
  assert.deepEqual(attemptsOf(past), [], 'a closed season\'s attempts are history, not counted');
  const now = past.map(e => { const x = Object.assign({}, e, { season: VERSION }); delete x.past; delete x.ok; return x; });
  const atts = attemptsOf(W.entries.concat(now));
  assert.equal(new Set(atts.map(a => a.id)).size, atts.length, 'an attempt is read once');
  /* the ledger may already hold this season's attempts (a switch tried, #612): they are read too, once */
  const base = attemptsOf(W.entries).length;
  assert.equal(atts.length, base + now.length, 'every attempt of this season is read');
  assert.ok(atts.length >= 2, 'the ledger keeps attempts at an architecture');
  const placed = atts.filter(a => attemptCell(a)), M = mineOf({ attempts: atts });
  const counted = Object.values(M.cells).flatMap(c => c.tried).reduce((n, x) => n + x.n, 0);
  assert.equal(counted, placed.length, 'each attempt counted once, in one cell');
  assert.equal(M.path, null, 'what others tried is not yours: no path');
  for (const a of ledgerAttempts(now)) { const c = recipeCell(a.g); if (c) assert.equal(M.cells[c.cell].tried.find(x => x.href === '#/stack/field').n >= 1, true, a.id); }
  /* drafts are yours and not yet kept: left out */
  const first = W.entries.find(e => e.arch);
  assert.equal(attemptsOf([Object.assign({}, first, { draft: true })]).length, 0);
  /* read by what an attempt carries, not by its kind: a switch tried (as #612 keeps one), or a cell named */
  const sw = attemptsOf([{ id: '2026-11-30-try-x-switch-aaaa', kind: 'try', sw: 'gan/fin/therm' }]);
  assert.deepEqual(sw, [{ id: '2026-11-30-try-x-switch-aaaa', sw: 'gan/fin/therm', at: '#/do/transistor' }]);
  assert.deepEqual(mineOf({ attempts: sw.concat(sw) }).cells, { 'yours.switch': { yours: [], tried: [{ href: '#/do/transistor', n: 2 }] } });
  assert.equal(attemptCell({ matter: 'light', layer: 'logic' }), 'light.logic');
  assert.equal(attemptCell({ matter: 'stone', layer: 'logic' }), null);
  assert.equal(attemptCell({ kind: 'try' }), null);
});

test('the lattice with nothing yours is drawn as it was; with something, it stands in its cell, leads back, and your path lights', async () => {
  const { useTexts } = await import('../src/core/i18n.js'); useTexts(EN, 'en');
  const { latticeHtml, mineOf } = await import('../src/v2/lattice.js');
  const { TODAY } = await import('../src/engines/arch.js');
  const { EXAMPLE } = await import('../src/data/path.js');
  const base = { path: null, matter: 'silicon', FACT, been: {}, chOf: id => CHALLENGES.find(c => c.id === id) || null, titleOf: c => c.id, doHref: c => '#/do/' + c.id, isDone: () => false, levelHref: (p, d) => '#/dive/' + d, proposals: [] };
  const today = latticeHtml(base);
  assert.equal(latticeHtml(Object.assign({}, base, { mine: mineOf({}) })), today, 'nothing kept: byte for byte as before');
  assert.equal(latticeHtml(Object.assign({}, base, { mine: mineOf({ recipe: TODAY, fine: EXAMPLE }) })), today);
  assert.equal(latticeHtml(Object.assign({}, base, { path: 'yours', mine: mineOf({}) })), today, 'your path asked for with nothing yours lights nothing');
  assert.ok(!today.includes('data-latpath="yours"'));
  /* a switch kept and a recipe grown: both in their cells, each a way back */
  const mine = mineOf({ recipe: Object.assign({}, TODAY, { carrier: 'living' }), fine: EXAMPLE, sw: 'gan/fin/therm', attempts: [{ sw: 'cnt/gaa/therm', at: '#/do/transistor' }] });
  const h = latticeHtml(Object.assign({}, base, { mine })), cell = k => h.split('data-cell="' + k + '"')[1].split('<div class="lat-c')[0];
  assert.match(cell('yours.switch'), /<a class="lat-yr" href="#\/do\/transistor">/);
  assert.match(cell('yours.switch'), new RegExp('<a class="lat-tried" href="#/do/transistor"[^>]*>' + EN['page.lat.tried'].one.replace('{n}', '1') + '</a>'));
  assert.match(cell('neurons.physics'), /<a class="lat-yr" href="#\/stack\/atom">/);
  assert.match(h, /class="lat-c [^"]*mine" data-cell="yours.switch"/);
  assert.equal((h.match(/class="lat-yr"/g) || []).length, 2, 'each thing of yours once');
  assert.match(h, /data-latpath="yours" aria-pressed="false"/);
  assert.equal((h.match(/class="lat-c [^"]*\blit\b/g) || []).length, 0, 'yours is never lit unless chosen');
  /* lit: the cells your stack crosses, numbered, kept on the lattice for its wire */
  const lit = latticeHtml(Object.assign({}, base, { path: 'yours', matter: 'neurons', mine }));
  assert.match(lit, /data-path="yours" data-strand="neurons.physics neurons.machine neurons.intelligence"/);
  assert.deepEqual([...lit.matchAll(/class="lat-c[^"]* lit[^"]*" data-cell="([\w.]+)"/g)].map(m => m[1]).sort(), ['neurons.intelligence', 'neurons.machine', 'neurons.physics']);
  assert.match(lit, /data-latpath="yours" aria-pressed="true"/);
  /* 7 layers by 9 matters: superconductors joined as a column in season 3 (#700), p-bits on 4 December 2026 (#910) */
  assert.equal((lit.match(/class="lat-c[ "]/g) || []).length, LAYERS.length * MATTERS.length);
  assert.equal(MATTERS.length, 9);
});
