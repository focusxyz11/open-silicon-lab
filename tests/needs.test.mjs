/* Machines' needs as challenges (#674, src/data/blocks.js NEED_CHALLENGES): each need's challenge is gathered into the
   game's challenges as a lab's is, won only when the engine says every goal of the need is won, and grows a model at
   the Lab that stands on a spot of its own. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { NEEDS, GOALS, NEED_CHALLENGES, needChallengeOf, needWon } from '../src/data/blocks.js';
import { CHALLENGES, OPENS, GROWTH, PLACES, isDone, readState } from '../src/v2/game.js';
import { LAB_CHALLENGES, challengeOnly, labOfKind } from '../src/data/labs/index.js';
import { EXPERIMENTS } from '../src/data/experiments/index.js';
import { STOPS } from '../src/data/weave.js';
import { FILED } from '../src/data/frame.js';
import * as M from '../src/engines/machine.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('every need has one challenge, gathered whole into the game\'s challenges', () => {
  assert.deepEqual(NEED_CHALLENGES.map(c => c.machine), NEEDS.map(n => n.id), 'one challenge per need, in the needs\' order');
  const ids = CHALLENGES.map(c => c.id);
  for (const c of NEED_CHALLENGES) {
    assert.equal(needChallengeOf(c.machine), c);
    assert.deepEqual(CHALLENGES.find(x => x.id === c.id), challengeOnly(c), c.id + ' is read by the loop as declared');
    assert.equal(ids.filter(x => x === c.id).length, 1, c.id + ' once');
    assert.ok(!LAB_CHALLENGES.some(x => x.id === c.id), c.id + ' is no lab\'s');
    assert.equal(labOfKind(c.kind), null, 'no lab plays the kind ' + c.kind + ': the machine itself does');
    assert.ok(PLACES.includes(c.place) && c.place === 'lab', c.id + ' stands at the Lab');
    assert.equal(c.step, 'design');
    assert.ok(STOPS[c.opens], c.id + ' opens a stop: ' + c.opens); assert.equal(OPENS[c.id], c.opens);
    assert.equal(EXPERIMENTS.filter(e => (e.ch || []).includes(c.id)).length, 1, c.id + ' is in exactly one experiment');
    assert.ok(EXPERIMENTS.find(e => e.id === c.exp).ch.includes(c.id));
    for (const k of ['t', 'goal', 'why']) assert.ok(EN['game.ch.' + c.id + '.' + k], c.id + ': game.ch.' + c.id + '.' + k);
    assert.ok(EN['grow.' + c.grows], c.id + ': grow.' + c.grows);
    assert.ok(FILED.challenges[c.id], c.id + ' is filed under its questions');
  }
});

test('a need\'s challenge is a challenge: the machine as it starts wins no goal, and every goal can be won', () => {
  for (const n of NEEDS) {
    assert.ok((GOALS[n.id] || []).length >= 2, n.id + ' has its goals');
    for (const g of GOALS[n.id]) {
      assert.equal(M.play(n.id, M.startPlan(n.id), g).won, false, n.id + '.' + g.id + ' is won as the machine starts');
      const b = M.bestFor(n.id, g); assert.ok(b, n.id + '.' + g.id + ' cannot be won');
      assert.equal(M.play(n.id, b.plan, g).won, true, n.id + '.' + g.id + ': the least machine wins');
    }
  }
});

test('the need is won when every goal is, and a won need is kept like any challenge', () => {
  const W = {};
  for (const n of NEEDS) {
    assert.equal(needWon(n.id, W), false);
    GOALS[n.id].forEach((g, i) => { W[n.id + '.' + g.id] = true; assert.equal(needWon(n.id, W), i === GOALS[n.id].length - 1, n.id + ' after goal ' + g.id); });
  }
  assert.equal(needWon('no-such-need', W), false);
  const s = readState({ done: { 'machine-hearing': true } });
  assert.ok(isDone(s, 'machine-hearing'), 'a need\'s win survives a reload');
});

test('each need grows a model at the Lab, on a spot no other growth there takes', () => {
  const src = read('src/v2/growers/machines.js');
  /* every grower's spot, by its growth: the lab's own files and the island's (map3d.js GROW_SPOT) */
  const spot = {};
  for (const f of readdirSync(new URL('../src/v2/growers/', import.meta.url))) for (const m of read('src/v2/growers/' + f).matchAll(/'([\w-]+)': \{ at: \[(-?[\d.]+), (-?[\d.]+)/g)) spot[m[1]] = [+m[2], +m[3]];
  const gs = /GROW_SPOT = \{([^}]*)\}/.exec(read('src/v2/map3d.js'))[1];
  for (const m of gs.matchAll(/'?([\w-]+)'?: \[(-?[\d.]+), (-?[\d.]+)/g)) spot[m[1]] = [+m[2], +m[3]];
  const atLab = GROWTH.filter(g => g.at === 'lab').map(g => g.id);
  for (const c of NEED_CHALLENGES) {
    const g = GROWTH.find(x => x.by === c.id);
    assert.equal(g.id, c.grows); assert.equal(g.at, 'lab');
    assert.match(src, new RegExp("'" + c.grows + "': \\{ at: \\[-?[\\d.]+, -?[\\d.]+\\], grow: \\(g, "), c.grows + ' is grown in src/v2/growers/machines.js');
    /* a model stands in about 4 by 2.2 units (x from -2.3 to 1.6 of its spot): no other growth at the Lab within 3 */
    const [x, z] = spot[c.grows];
    for (const o of atLab.filter(id => id !== c.grows && spot[id])) {
      const [ox, oz] = spot[o], d = Math.hypot(ox - x, oz - z);
      assert.ok(d >= 3, c.grows + ' stands within ' + d.toFixed(1) + ' of ' + o);
    }
  }
});
