/* The factory's bay at Exact (#1219, src/engines/fabbay.js): every size and count it reads from a fact is that fact's
   own number, read back in its words; what no source gives is a plain block marked ~, each naming the fact that leaves
   it out; no block is drawn without one or the other; the way of making changes the bay only where a real line runs it
   (Rapidus's one wafer at a time, a claim; Minimal Fab's small tools with no clean room), else today's bay and the
   choices no line runs. And the island's factory and Exact's bay are one scene: both built by src/v2/fabbay.js from the
   engine's one layout, neither drawing a bay of its own. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOOLS, RAIL, CARRIERS, ISLAND, SOURCED, MARKED, bayOf, sizesOf, levelHeight, buildingHeight } from '../src/engines/fabbay.js';
import { FIELD } from '../src/engines/fabway.js';

const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
const src = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const WORD = { 4: 'four' };
/* a number as a fact writes it: 1,440 or 1440; four as a word */
const said = (fact, v) => { const s = FACT[fact].value.toLowerCase(), k = String(v), comma = Number.isInteger(v) ? v.toLocaleString('en-US') : k;
  return new RegExp('(^|[^\\d.,])(' + k.replace('.', '\\.') + '|' + comma.replace(/[.,]/g, m => '\\' + m) + ')(?![\\d])').test(s) || (WORD[v] && s.includes(WORD[v])); };

test('every size and count the bay reads is its fact\'s own number, in the fact\'s words', () => {
  for (const [k, S] of Object.entries(SOURCED)) {
    assert.ok(FACT[S.fact], k + ': its fact ' + S.fact + ' is filed');
    for (const [f, v] of Object.entries(S)) {
      if (f === 'fact') continue;
      for (const x of [].concat(v)) assert.ok(said(S.fact, x), k + '.' + f + ' = ' + x + ' is not in the words of ' + S.fact + ': ' + FACT[S.fact].value);
    }
  }
  assert.ok(Math.abs(buildingHeight() - 70 * 0.3048) < 1e-9 && Math.abs(levelHeight() * SOURCED.levels.n - buildingHeight()) < 1e-9, 'the four levels share the sourced height');
});

test('what no source gives is marked, each naming the fact that leaves it out; no block drawn without a source or a mark', () => {
  for (const [k, M] of Object.entries(MARKED)) assert.ok(M.why === null || FACT[M.why], k + ': marked for a fact that is filed (' + M.why + ')');
  const ways = [{}, { lot: 1 }, { wafer: 'half', print: 'write', product: 'mature', die: 0 }, { print: 'xray' }, { print: 'highna' }, { print: 'duv' }, { lot: 3 }, { wafer: 'w200' }];
  for (const w of ways) for (const b of sizesOf(bayOf(w))) {
    assert.ok(b.from === '~' || SOURCED[b.from], JSON.stringify(w) + ': ' + b.id + ' has neither a source nor a mark');
    assert.ok(b.m.length === 3 && b.m.every(v => v > 0 && Number.isFinite(v)), b.id + ': a size in metres');
    if (b.from === '~') assert.ok(MARKED[b.id], b.id + ': a marked block is listed in MARKED');
  }
  /* the carrier is the sourced one, at its size in metres */
  assert.deepEqual(bayOf({}).carrier, { id: 'foup', m: [0.426, 0.355, 0.338], from: 'foup' });
  assert.equal(bayOf({}).wafers, SOURCED.foup.wafers);
});

test('your way changes the bay only where a real line runs it; else today\'s bay and the choices no line runs', () => {
  const today = bayOf({});
  assert.equal(today.way, 'today'); assert.equal(today.transport, 'loop'); assert.equal(today.real, true); assert.equal(today.minimal, null); assert.equal(today.scanner, 'euv');
  /* Rapidus: one wafer at a time on a free grid, a claim; no carrier is published, so its pod is marked */
  const one = bayOf(FIELD.find(f => f.id === 'rapidus').way);
  assert.equal(one.way, 'single'); assert.equal(one.transport, 'grid'); assert.equal(one.claim, true); assert.equal(one.carrier.from, '~'); assert.equal(one.wafers, 1);
  assert.ok(one.none.includes('lot'), 'one wafer at a time is still the frontier: a pilot line only');
  /* Minimal Fab: its tools at their sourced size, with no clean room, beside today's bay */
  const mf = bayOf(FIELD.find(f => f.id === 'minimal').way);
  assert.equal(mf.way, 'minimal'); assert.equal(mf.minimal.tool.from, 'minimal'); assert.deepEqual(mf.minimal.tool.m, [0.294, 0.45, 1.44]); assert.equal(mf.transport, 'loop');
  /* no real line: today's bay, the choice said */
  for (const [w, none] of [[{ print: 'xray' }, 'xray'], [{ lot: 3 }, 'lot'], [{ wafer: 'w200' }, 'w200']]) {
    const B = bayOf(w); assert.equal(B.way, 'today', JSON.stringify(w)); assert.equal(B.transport, 'loop'); assert.ok(B.none.includes(none), JSON.stringify(w) + ' says ' + none); assert.equal(B.real, false);
    assert.equal(B.wafers, SOURCED.foup.wafers, 'today\'s bay carries today\'s lots');
  }
  assert.equal(bayOf({ print: 'highna' }).scanner, 'highna'); assert.equal(bayOf({ print: 'duv' }).scanner, 'duv');
});

test('the island\'s factory and Exact\'s bay are one scene: one layout, one builder, no bay of their own', () => {
  assert.deepEqual(TOOLS.map(T => T[0]), ['clean', 'deposit', 'print', 'etch', 'implant', 'wires'], 'the loop\'s six tools, in the order a wafer meets them');
  assert.ok(TOOLS.every(([, s, r]) => [-1, 0, 1].includes(s) && [-1, 1].includes(r)) && RAIL.length >= 4 && CARRIERS > 0 && ISLAND.slot > 0);
  const map = src('src/v2/map3d.js'), exa = src('src/v2/fab5/bay3d.js'), view = src('src/v2/fab5/view.js'), bay = src('src/v2/fabbay.js');
  assert.match(map, /import \{ buildBay \} from '\.\/fabbay\.js'/, 'the island builds its bay with the one builder');
  assert.match(map, /buildBay\(IN, \{/, 'the island\'s factory calls it for its inside');
  assert.match(map, /TOOLS as BAY_TOOLS\b[^\n]*'\.\.\/engines\/fabbay\.js'/, 'the island names its tools from the one layout');
  assert.match(exa, /import \{ buildBay \} from '\.\.\/fabbay\.js'/, 'Exact builds its bay with the same builder');
  assert.match(exa, /buildBay\(root, \{[^}]*real: B/, 'Exact asks for it at real proportions');
  assert.match(view, /bayOf\(way\(\)\)/, 'Exact\'s bay is your way\'s');
  /* neither draws a bay of its own: no load ports, track or carriers outside the builder */
  for (const [f, s] of [['map3d.js', map], ['bay3d.js', exa]]) {
    assert.doesNotMatch(s, /TubeGeometry\(rail|CatmullRomCurve3\(railPts|\['clean', -8, -1\]/, f + ' draws no track or tool row of its own');
  }
  assert.match(bay, /import \{ TOOLS, RAIL, CARRIERS, ISLAND, MARKED \} from '\.\.\/engines\/fabbay\.js'/, 'the builder reads the one layout');
  /* no size is written in Exact's half of the builder that is not read from the engine (MARKED, the bay, its carrier) */
  const exact = bay.slice(bay.indexOf('function exactBay'));
  assert.doesNotMatch(exact, /\b(426|355|338|294|1440|0\.426|0\.294|1\.44)\b/, 'the sourced sizes are read from the engine, never written in the builder');
});
