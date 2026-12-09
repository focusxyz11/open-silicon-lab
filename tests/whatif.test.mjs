/* What if, through the open port (#572, docs/ONE-WORLD.md §4; src/engines/api.js whatIf, the MCP tool what_if): an agent
   may ask what a guess would change, read-only. Nothing it gets back can be kept or submitted. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { useTexts } from '../src/core/i18n.js';
import { readWords } from '../scripts/words.mjs';
import * as API from '../src/engines/api.js';
import { GUESSES } from '../src/data/fidelity.js';

useTexts(readWords(), 'en');

test('an agent asks what if a cold plate took 300 W a cm², and gets the engine\'s answer beside the lab\'s, kept nowhere', () => {
  const R = API.whatIf({ fine: { V: 1 }, assume: { 'heat-limit': 300 } });
  assert.equal(R.kept, false); assert.ok(R.note && R.how);
  assert.deepEqual(R.assumed, { 'heat-limit': 300 });
  assert.ok(R.yours.pace.pace < 0.6 && R.yours.pace.by === 'heat', 'the lab\'s carry: held by its heat');
  assert.equal(R.whatIf.pace.pace, 1, 'the what-if: full pace');
  assert.equal(R.whatIf.pace.heatLimit, 300);
  assert.deepEqual(R.guesses.map(g => g.id), ['gate-wire', 'block-trip', 'heat-limit', 'bond-rate']);
  for (const g of R.guesses) assert.deepEqual(g.range, GUESSES[g.id].range, g.id + ': its range, as a dial knows it');
  assert.equal(R.guesses.find(g => g.id === 'heat-limit').assumed, 300);
});

test('a bonded stack asked with a low bond-rate is held by its links, and the port says by how much', () => {
  const R = API.whatIf({ recipe: { shape: 'stack' }, assume: { 'bond-rate': 1e8 } });
  assert.equal(R.whatIf.pace.by, 'links');
  assert.ok(R.whatIf.pace.linked < 1);
  assert.equal(R.whatIf.pace.pace, R.whatIf.pace.linked, 'when the links bind, the pace is the linked share');
  assert.equal(typeof R.yours.pace.linked, 'number', 'the lab\'s own carry gives it too');
  assert.ok(R.yours.pace.linked > R.whatIf.pace.linked, 'and keeps its own value');
});

test('with no what-if the port gives the lab\'s carry alone; a what-if of nothing it takes is refused with a reason', () => {
  const R = API.whatIf({});
  assert.equal(R.whatIf, null); assert.equal(R.assumed, null); assert.equal(R.yours.broken, null);
  assert.ok(R.yours.rungs.mind.aps > 0);
  assert.equal(API.whatIf({ fine: { mem: 'pim' } }).fine.mem, 'pim', 'the memory beside the chip is a fine setting the port takes (#1164)');
  const N = API.whatIf({ assume: { 'cold-plate': 2e9, 'bond-rate': 'fast' } });
  assert.equal(N.ok, false); assert.ok(N.reason);
});

test('no tool of the port submits a what-if: none takes an assume but what_if, and every proposal goes through the ledger, which refuses one', () => {
  const src = readFileSync(new URL('../scripts/mcp.mjs', import.meta.url), 'utf8');
  const tools = src.slice(src.indexOf('const TOOLS = ['), src.indexOf('];', src.indexOf('const TOOLS = [')));
  const lines = tools.split('\n  { name: ').slice(1);
  assert.ok(lines.length > 20);
  for (const l of lines) assert.equal(/assume/i.test(l), l.startsWith("'what_if'"), l.slice(0, 30) + ': takes an assume only if it is what_if');
});

/* the port says linked (#825): every answer with a package gives the share of the signals between tiers the bonds carry,
   yours and the what-if's; a bond-rate what-if moves the what-if's alone. Your stack's dotted dials ask the same carry
   (src/v2/stack/model.js carry with assume, src/v2/stack/guess.js), each value held to its range */
test('linked is in every answer with a package, and a bond-rate what-if moves only the what-if\'s', async () => {
  for (const shape of ['few', 'grid', 'stack', 'swarm']) {
    const R = API.whatIf({ recipe: { shape }, assume: { 'bond-rate': 1e8 } });
    for (const side of [R.yours, R.whatIf]) if (side.pace) assert.equal(typeof side.pace.linked, 'number', shape + ': linked is said');
  }
  const a = API.whatIf({ recipe: { shape: 'stack' } }), b = API.whatIf({ recipe: { shape: 'stack' }, assume: { 'bond-rate': 1e8 } });
  assert.deepEqual(b.yours.pace, a.yours.pace, 'yours unchanged by the what-if');
  assert.ok(b.whatIf.pace.linked < a.yours.pace.linked, 'the what-if\'s linked moved');
  const G = await import('../src/v2/stack/guess.js');
  for (const id of G.DIALS) {
    const [lo, hi] = GUESSES[id].range;
    assert.ok(Math.abs(G.valueAt(id, 0) - lo) < 1e-9 * hi && Math.abs(G.valueAt(id, G.STEPS) - hi) < 1e-9 * hi, id + ': the dial spans its range');
    assert.equal(G.posOf(id, G.valueAt(id, 73)), 73, id + ': a position and its value agree');
  }
  assert.ok(Math.abs(G.valueAt('bond-rate', G.STEPS / 2) - 1e9) < 1, 'the bond rate on a scale of powers of ten');
});
