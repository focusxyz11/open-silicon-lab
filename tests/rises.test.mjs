// The rises of the two questions added on 28 November (#568, RISES in src/data/frame.js): each row of Emergence rises
// under a real condition of what you built (it holds on a stack that has it, and not on one that lacks it), at a rung
// where the question lives, and today's stack keeps its three marks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RISES, RUNG_LENS } from '../src/data/frame.js';
import { createLenses, stackLenses, stackMarks, whenOf } from '../src/engines/frame.js';
import * as P from '../src/engines/path.js';
import { TODAY } from '../src/engines/arch.js';
import { EXPERIMENTS } from '../src/engines/experiments.js';
import { STOPS } from '../src/data/weave.js';
import { CHALLENGES } from '../src/v2/game.js';
import { doHome } from '../src/engines/way.js';

const L = createLenses({ experiments: EXPERIMENTS, stops: STOPS, challenges: CHALLENGES, doHome });
const carry = (fine, genes) => P.carry(P.stackOf(Object.assign({}, TODAY, genes || {}), fine || {}));
const row = say => { const r = RISES.find(x => x.say === say); assert.ok(r, say + ' is a row of RISES'); return r; };
const holds = (say, R) => whenOf(row(say).when, R, P.X0);
const risen = (say, R) => stackLenses(L.lensesAt, R, P.X0)[row(say).rung].find(m => m.id === row(say).q);

test('every row of the new questions is for a question that lives at its rung', () => {
  for (const say of ['emergeLoop', 'emergeIn', 'emergeMind', 'bodyEvents', 'selfLearns']) {
    const r = row(say);
    assert.ok(RUNG_LENS[r.rung].some(lv => L.lensesAt(lv).includes(r.q)), r.q + ' lives at ' + r.rung);
  }
});

test('Emergence at the gate: memory built from a loop of gates that holds its bits', () => {
  /* today's register file is gates in loops, and they hold */
  assert.ok(holds('emergeLoop', P.X0));
  assert.equal(risen('emergeLoop', P.X0).say, 'emergeLoop');
  /* a living carrier passes the block by: no memory of gates */
  const live = carry({}, { carrier: 'living' });
  assert.equal(live.rungs.block.passed, true);
  assert.ok(!holds('emergeLoop', live), 'cells grown, not gates in loops');
  /* at 0.3 V the gates' copies fail and the loops lose their bits */
  const low = carry({ V: 0.3 });
  assert.ok(low.rungs.block.hands.readWrong > 1e-9 && !holds('emergeLoop', low), 'loops that cannot hold a bit');
  /* a wrecked stack builds no memory at all */
  assert.ok(!holds('emergeLoop', carry({ mat: 'graphene' })));
});

test('Emergence at the gate rises further when the sums happen inside the memory', () => {
  const inMem = carry({}, { where: 'in' });
  assert.ok(holds('emergeIn', inMem) && !holds('emergeIn', P.X0));
  const m = risen('emergeIn', inMem);
  assert.equal(m.say, 'emergeIn');
  assert.ok(m.w > risen('emergeLoop', P.X0).w + 2, 'it weighs more than the loop alone');
  assert.ok(stackMarks(stackLenses(L.lensesAt, inMem, P.X0)).some(x => x.id === 'emerge' && x.rung === 'gate'), 'and it takes a mark on the stack');
});

test('Emergence at the mind: the network answers far above a guess, which no part of it does', () => {
  assert.equal(row('emergeMind').rung, 'mind', 'it rises where it lives, the mind (Brooks, #564)');
  assert.ok(P.X0.rungs.mind.hands.right > 0.9 && holds('emergeMind', P.X0));
  assert.equal(risen('emergeMind', P.X0).say, 'emergeMind');
  /* at 0.3 V wrong instructions pile up and it answers no better than a guess */
  const low = carry({ V: 0.3 });
  assert.ok(low.rungs.mind.hands.right < 0.2 && !holds('emergeMind', low));
});

test('Body and world at the mind: a stack told by events, which the world drives, and that still answers', () => {
  assert.equal(row('bodyEvents').rung, 'mind');
  /* today's stack is told by a program: it works through every input whatever happens */
  assert.ok(!holds('bodyEvents', P.X0));
  const ev = carry({}, { told: 'events' });
  assert.ok(holds('bodyEvents', ev));
  assert.equal(risen('bodyEvents', ev).say, 'bodyEvents');
  assert.ok(stackMarks(stackLenses(L.lensesAt, ev, P.X0)).some(x => x.id === 'body' && x.rung === 'mind'), 'and it takes a mark on the stack\'s top rung');
  /* told by learning or wired for one job is not driven by the world's changes */
  assert.ok(!holds('bodyEvents', carry({}, { told: 'learns' })) && !holds('bodyEvents', carry({}, { told: 'fixed' })));
  /* at 0.3 V nothing of the world gets through: it answers no better than a guess */
  assert.ok(!holds('bodyEvents', carry({ V: 0.3 }, { told: 'events' })));
});

/* Machines that build machines (#865, #911): at the mind, where it lives through the Darwin Gödel Machine, when your
   stack is told by learning, set by what it was shown rather than drawn */
test('Machines that build machines at the mind: a stack told by learning', () => {
  const r = row('selfLearns');
  assert.equal(r.rung, 'mind'); assert.equal(r.q, 'self');
  assert.ok(!holds('selfLearns', P.X0), 'today\'s stack is told by a program');
  const learns = carry({}, { told: 'learns' });
  assert.ok(holds('selfLearns', learns));
  assert.equal(risen('selfLearns', learns).say, 'selfLearns');
  assert.ok(stackMarks(stackLenses(L.lensesAt, learns, P.X0)).some(x => x.id === 'self' && x.rung === 'mind'), 'and it takes a mark on the stack\'s top rung');
  for (const told of ['fixed', 'events']) assert.ok(!holds('selfLearns', carry({}, { told })), 'not on a stack told ' + told);
});

test('today\'s stack keeps its three marks', () => {
  assert.deepEqual(stackMarks(stackLenses(L.lensesAt, P.X0, P.X0)).map(m => m.id + '@' + m.rung), ['geo@machine', 'trust@chip', 'dig@atom']);
});
