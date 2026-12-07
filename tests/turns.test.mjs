/* The main thread's seven turns (#850, docs/ONE-WORLD.md §5; src/data/turns.js, src/engines/turns.js): the table well
   formed, every id it names real, and turnOf read from the state of a machine, turn by turn, with each refinement the
   data records checked against the engines. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TURNS, ACTS, KINDS, BACK, THREAD_NOT } from '../src/data/turns.js';
import { turnOf, turnsOf, holdsTurn } from '../src/engines/turns.js';
import { stackOf, carry } from '../src/engines/path.js';
import * as A from '../src/engines/arch.js';
import { EXAMPLE, CHOICES, V_RANGE } from '../src/data/path.js';
import { QUESTIONS } from '../src/data/frame.js';
import { PARTS, CHALS } from '../src/data/hold.js';
import { LAB_CHALLENGES } from '../src/data/labs/index.js';
import { MATERIALS, SHAPES, MECHS } from '../src/engines/switch.js';
import { population, census } from '../src/engines/population.js';

const IDS = TURNS.map(T => T.id);
const at = (fine, recipe = A.TODAY) => stackOf(recipe, fine);
/* a state grown in a recipe: n years, people and one direction a year in turn */
const grown = (g, n) => { let s = A.start(g); for (let y = 0; y < n; y++) s = A.year(s, ['people', A.DIRS[y % A.DIRS.length]]); return s; };
const years = n => Array.from({ length: n }, (_, y) => ['people', A.DIRS[y % A.DIRS.length]]);

test('the seven turns, in the thread\'s order, each in its act, played by ids the lab has', () => {
  assert.deepEqual(IDS, ['shrink', 'walls', 'moving', 'fork', 'worse', 'niche', 'front']);
  assert.deepEqual(TURNS.map(T => T.act), ['hold', 'hold', 'stack', 'stack', 'field', 'field', 'field']);
  const QIDS = QUESTIONS.map(q => q.id), HOLD = PARTS.map(p => p[0]), CH = LAB_CHALLENGES.map(c => c.id);
  for (const T of TURNS) {
    assert.ok(ACTS.includes(T.act) && KINDS.includes(T.kind), T.id + ': an act and a kind');
    assert.ok(T.q.length >= 1 && T.q.length <= 3 && T.q.every(q => QIDS.includes(q)), T.id + ': one to three core questions');
    assert.ok(Object.keys(T.by).length, T.id + ': played by something');
    for (const [k, list] of Object.entries(T.by)) {
      assert.ok(['hold', 'fronts', 'challenges', 'engines'].includes(k), T.id + ': ' + k + ' is a kind of player');
      for (const id of list) {
        if (k === 'hold') assert.ok(HOLD.includes(id), T.id + ': ' + id + ' is a part of Hold');
        if (k === 'fronts') assert.ok(CHALS.includes(id), T.id + ': ' + id + ' is a wall of Hold');
        if (k === 'challenges') assert.ok(CH.includes(id), T.id + ': ' + id + ' is a challenge');
        if (k === 'engines') assert.ok(existsSync(new URL('../src/engines/' + id + '.js', import.meta.url)), T.id + ': ' + id + ' is an engine');
      }
    }
    assert.ok(Array.isArray(T.why) && T.why.length && T.why.every(w => /^[a-z][a-zA-Z]+$/.test(w)), T.id + ': its refinements recorded');
  }
  assert.deepEqual(TURNS.map(T => T.kind).slice(0, 2), ['story', 'ends'], 'the first two are told');
  assert.ok(TURNS.slice(2).every(T => T.kind === 'challenge'), 'the five after are played');
  for (const [a, b] of Object.entries(BACK)) assert.ok(IDS.includes(a) && IDS.includes(b));
  for (const id of Object.keys(THREAD_NOT)) assert.ok(IDS.includes(id));
});

test('every condition is one of the forms the data names, on settings and genes the lab has', () => {
  const FINE_VALUES = Object.assign({ mat: MATERIALS.map(m => m.id), shape: SHAPES.map(s => s.id), mech: MECHS.map(m => m.id), tier: ['none', ...MATERIALS.map(m => m.id)] }, CHOICES, { dose: [null, ...CHOICES.dose] });
  const walk = (c, id) => {
    if (c == null) return;
    if (c.all || c.any) { (c.all || c.any).forEach(x => walk(x, id)); return; }
    if (c.gene) { assert.ok(A.GENES.includes(c.gene) && A.OPTIONS[c.gene].includes(c.is ?? c.not), id + ': ' + JSON.stringify(c)); return; }
    if (c.fine) {
      const v = c.is ?? c.not;
      assert.ok(c.fine in EXAMPLE, id + ': ' + c.fine + ' is a fine setting');
      assert.ok(c.fine === 'V' ? v >= V_RANGE[0] && v <= V_RANGE[1] : FINE_VALUES[c.fine].includes(v), id + ': ' + JSON.stringify(c) + ' a value it takes');
      return;
    }
    assert.ok(c.stack === true || (A.NEEDS.includes(c.against) && ('under' in c || 'over' in c)) || c.wins === true || c.field === 'best', id + ': ' + JSON.stringify(c));
  };
  for (const T of TURNS) walk(T.when, T.id);
  assert.equal(TURNS[0].when, null, 'the first turn is the floor');
});

test('shrink before the wall, walls on the lab\'s example, moving once a fine setting moves', () => {
  assert.equal(turnOf(null), 'shrink');
  assert.equal(turnOf(at({})), 'walls');
  assert.equal(turnOf(at(Object.assign({}, EXAMPLE))), 'walls', 'the example written out is still the example');
  assert.equal(turnOf(at({ V: 0.4 })), 'moving');
  assert.equal(turnOf(at({ bits: 4 })), 'moving');
  assert.equal(turnOf(at({ care: 2 })), 'moving');
  assert.equal(turnOf(at({ dose: 20 })), 'moving', 'a dose set apart from the care (#885)');
  assert.equal(turnOf(at({ dose: null })), 'walls', 'the care\'s own dose is the example\'s');
  /* the carry's own settings: a voltage past the range is held to it, a choice the lab has not got is the example's */
  assert.equal(turnOf(at({ V: 2 })), 'moving');
  assert.equal(turnOf(at({ regs: 7 })), 'walls');
  assert.deepEqual(turnsOf(at({ V: 0.4 })), ['shrink', 'walls', 'moving'], 'the turns reached, in order');
});

test('fork: a gene, the switch invented, a memory tier or an innovation; never the example\'s own values, nor a cell alone', () => {
  assert.equal(turnOf(at({}, Object.assign({}, A.TODAY, { where: 'in' }))), 'worse', 'a recipe away from today forks, and is behind');
  for (const F of [{ mat: MATERIALS.find(m => m.id !== 'si').id }, { mech: MECHS.find(m => m.id !== 'therm').id }, { tier: 'si' }, { power: 'back' }, { pitch: 1 }, { metal: 'ruvia' }, { sink: 'twophase' }, { print: 'high' }, { resist: 'dry' }])
    assert.equal(turnOf(at(F)), 'fork', JSON.stringify(F) + ' forks');
  assert.equal(turnOf(at({ cell: 'sram' })), 'moving', 'a memory device with no tier to hold it forks nothing');
  assert.equal(turnOf(at({ pitch: 6 })), 'moving', 'a bond pitch in products is a setting, not an innovation');
  assert.equal(turnOf(at({ sink: 'plate', metal: 'cu', power: 'front' })), 'walls');
});

test('worse needs a recipe away from today: a fork by the fine settings alone keeps today\'s recipe, level with today', () => {
  for (const F of [{ tier: 'si' }, { power: 'back' }, { mat: MATERIALS.find(m => m.id !== 'si').id }]) assert.ok(!turnsOf(at(F)).includes('worse'), JSON.stringify(F));
  const g = A.normal({ where: 'in', carrier: 'charge', told: 'program', shape: 'few' });
  assert.ok(A.scoreOf(A.start(g)).any.now < 1);
  assert.deepEqual(turnsOf(at({}, g)), ['shrink', 'walls', 'fork', 'worse']);
});

/* an unbuilt recipe that, grown, wins a need above every built point of its niche (the field with no ledger) */
function aWinner() {
  const built = new Set(A.FIELD_LANDMARKS.map(p => p.key)), cen = census(population([]));
  for (const g of A.allRecipes()) {
    if (!A.novelty(g) || built.has(A.keyOf(g)) || A.winsOf(A.start(g)).length) continue;
    const s = grown(g, 30), sc = A.scoreOf(s), d = A.novelty(g);
    const n = A.NEEDS.findIndex((need, ni) => sc[need].wins && (!cen.champ[ni][d] || sc[need].now > cen.champ[ni][d].now));
    if (n >= 0) return { g, s, need: A.NEEDS[n] };
  }
  return null;
}

test('niche: the stack\'s figure wins a need, on the state grown in its recipe; a state of another recipe is not yours', () => {
  const W = aWinner(); assert.ok(W, 'some unbuilt recipe wins a need once grown');
  assert.ok(!turnsOf(at({}, W.g), []).includes('niche'), 'a new start of it wins nothing');
  assert.ok(turnsOf(at({}, W.g), [], { grown: W.s }).includes('niche'));
  const other = A.normal(Object.assign({}, W.g, { told: W.g.told === 'program' ? 'fixed' : 'program' }));
  assert.equal(turnOf(at({}, other), [], { grown: W.s }), turnOf(at({}, other), []), 'grown in another recipe: left out');
  /* a built recipe that wins already on a new start reaches niche, and stands level with its own built point, not above */
  const B = A.allRecipes().find(g => A.novelty(g) && A.winsOf(A.start(g)).length);
  assert.equal(turnOf(at({}, B), []), 'niche');
});

test('front: above the niche\'s champion on the current season\'s field; an attempt in the ledger that stands higher takes it back', () => {
  const W = aWinner(), st = at({}, W.g);
  assert.equal(turnOf(st, [], { grown: W.s }), 'front', 'above every built point of its niche, and nobody in the ledger');
  /* the same recipe grown for the years that serve the need best (today's computer gains each year too), kept in the
     ledger this season: the field's best is now above yours */
  const hist = n => ({ start: A.keyOf(W.g), stones: {}, years: years(n), changes: [] });
  const nowOf = h => A.scoreOf(A.replay(h).st)[W.need].now;
  let h = hist(1); for (let n = 2; n <= A.HIST_YEARS; n++) if (nowOf(hist(n)) > nowOf(h)) h = hist(n);
  const R = A.replay(h);
  assert.ok(A.scoreOf(R.st)[W.need].now > A.scoreOf(W.s)[W.need].now);
  const entry = { id: '2026-12-03-turns-test', kind: 'try', season: A.VERSION, by: 'test', made: 'program', arch: A.histClaim(h, R.wins) };
  assert.equal(turnOf(st, [entry], { grown: W.s }), 'niche');
  /* a closed season's attempt is history: not on this season's field */
  assert.equal(turnOf(st, [Object.assign({}, entry, { season: A.VERSION - 1 })], { grown: W.s }), 'front');
  assert.deepEqual(BACK, { front: 'fork' });
});

test('turnOf is pure and reads a carry given to it as its own', () => {
  const st = at({ V: 0.35, tier: 'si' }), before = JSON.stringify(st);
  assert.equal(turnOf(st), 'fork'); assert.equal(JSON.stringify(st), before);
  assert.equal(turnOf(st, [], { R: carry(st) }), turnOf(st));
  assert.equal(holdsTurn(null, { stack: null }), true, 'no condition: the floor');
  assert.equal(holdsTurn({ fine: 'V', not: 0.7 }, { stack: null }), false, 'no stack: nothing but the floor');
});

test('the bar\'s thread and the Map read your turn from one place, and the first page never fetches it (#852)', async () => {
  const { readFileSync } = await import('node:fs');
  const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  /* the told turns are the dotted marks: the act of Hold */
  assert.deepEqual(TURNS.filter(T => T.act === 'hold').map(T => T.id), ['shrink', 'walls']);
  const th = src('src/v2/thread.js'), pages = src('src/v2/glue/pages.js'), shell = src('src/v2/shell.js'), html = src('index.html');
  for (const f of ['turnModsIn', 'turnMods', 'turnNow', 'turnIn', 'needIn', 'heldPast', 'mountThread']) assert.match(th, new RegExp('export (const|function) ' + f + '\\b'), f);
  assert.match(pages, /import \{[^}]*turnNow[^}]*\} from '\.\.\/thread\.js'/, 'the Map imports the bar\'s turn');
  assert.doesNotMatch(pages, /function turnNow|const turnIn =|import\('[./]*engines\/turns\.js'\)/, 'the Map keeps no turn of its own');
  assert.doesNotMatch(shell, /^\s*import[^(]*thread\.js/m, 'the shell never imports the thread statically');
  assert.match(shell, /import\('\.\/thread\.js'\)/);
  assert.match(html, /id="barnow"><\/div>\s*<!--[^>]*-->\s*<nav class="thread" id="thread" hidden><\/nav>/, 'the thread stands beside where you are');
});
