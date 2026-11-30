/* The lab's ghost run beside your stack (#615, src/engines/thread.js): followed link by link from the lab's example, the
   ghost walks the whole chain of src/data/thread.js and the engines give the answers tests/thread.test.mjs checks; a
   change of your own that makes a link no longer apply makes the ghost pass it by, computed, never scripted. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THREAD, START, holdsOn, risenOn, applied, stepOf, nextLink, targetOf } from '../src/engines/thread.js';
import { carry, stackOf, fineOf } from '../src/engines/path.js';
import { TODAY } from '../src/engines/arch.js';

const key = x => x.q + '@' + x.at;
const sorted = s => [...s].sort();
const example = () => stackOf(TODAY, START.fine);

test('following the ghost from the lab\'s example walks every link, in order, with the answers the chain says', () => {
  let st = example(); const taken = [];
  for (;;) {
    const n = nextLink(st, taken); if (!n) break;
    const L = n.link, R = carry(n.to), Rb = carry(n.base), was = carry(st);
    for (const c of L.expect) assert.ok(holdsOn(c, R, Rb), L.id + ': ' + JSON.stringify(c));
    /* what rises at the link is RISES on the carry, against the ground the link stands on */
    const now = risenOn(R), fresh = sorted([...now].filter(k => !risenOn(Rb).has(k)));
    assert.deepEqual(fresh, sorted(L.rises.map(key)), L.id + ': what rises');
    for (const h of L.holds || []) assert.ok(now.has(key(h)), L.id + ': ' + key(h) + ' stands');
    /* the stack once taken is the chain's own at that link */
    assert.deepEqual(fineOf(n.to), fineOf(targetOf(L.id)), L.id + ': the chain\'s stack');
    assert.ok(n.changes.length >= 1 && n.changes.every(c => String(c.was) === String(fineOf(st)[c.fine])), L.id + ': changes what your stack has');
    assert.ok(was !== R);
    taken.push(L.id); st = n.to;
  }
  assert.deepEqual(taken, THREAD.map(L => L.id), 'every link, in the chain\'s order');
});

test('a link that branches puts back what the chain moved since: hot after careful moves the voltage and the care together', () => {
  const careful = targetOf('careful'), s = stepOf(careful, THREAD.find(L => L.id === 'hot'));
  assert.deepEqual(s.changes.map(c => c.fine + '=' + c.value).sort(), ['V=1', 'care=1']);
  assert.deepEqual(fineOf(s.base), fineOf(example()), 'it stands on the lab\'s example');
});

test('a branch keeps what else you changed: only the settings the chain moves are put back', () => {
  const mine = applied(targetOf('careful'), { fine: 'bits', value: 4 }), s = stepOf(mine, THREAD.find(L => L.id === 'hot'));
  assert.equal(fineOf(s.to).bits, 4);
  assert.deepEqual(s.changes.map(c => c.fine).sort(), ['V', 'care']);
});

test('the ghost follows your machine: a change of your own that makes a link no longer apply is passed by', () => {
  /* you set 0.40 V yourself: lower has nothing left to change, the ghost goes on to the edge */
  const at40 = applied(example(), { fine: 'V', value: 0.40 });
  assert.equal(nextLink(at40, []).link.id, 'edge');
  /* the line's care set careful by you at the wreck: careful has nothing left to change, the ghost goes on to the branch */
  assert.equal(nextLink(applied(targetOf('wreck'), { fine: 'care', value: 2 }), ['lower', 'edge', 'wreck']).link.id, 'hot');
  /* the voltage moved off the wreck's 0.32 V by you: careful's expectation of 0.32 V no longer holds, so it is passed by */
  assert.equal(nextLink(applied(targetOf('wreck'), { fine: 'V', value: 0.5 }), ['lower', 'edge', 'wreck']).link.id, 'hot');
  /* every link taken: no ghost */
  assert.equal(nextLink(targetOf('hot'), THREAD.map(L => L.id)), null);
});

test('the ghost is never the default: on the lab\'s example nothing has been taken and the stack is the example\'s', () => {
  const n = nextLink(example(), []);
  assert.equal(n.link.id, THREAD[0].id);
  assert.deepEqual(fineOf(n.base), fineOf(example()));
});
