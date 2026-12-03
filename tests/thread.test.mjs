/* The lab's ghost run (#577, docs/ONE-WORLD.md §5; src/data/thread.js): every link played on the lab's example through
   the carry (src/engines/path.js) and the carry conditions (RISES in src/data/frame.js, read by whenOf in
   src/engines/frame.js). A link whose expectation or rising question the engines do not compute fails here, and so
   would a chain that drifted: the test also breaks links on purpose and checks it notices. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THREAD, START, TOL } from '../src/data/thread.js';
import { carry, stackOf, fineOf, recipeOf, aimOf, alongTo, X0 } from '../src/engines/path.js';
import { TODAY, GENES, OPTIONS } from '../src/engines/arch.js';
import { RUNGS, FINE_OF, CHOICES, V_RANGE } from '../src/data/path.js';
import { RISES, QUESTIONS } from '../src/data/frame.js';
import { whenOf } from '../src/engines/frame.js';
import { GUESSES } from '../src/data/fidelity.js';
import { TURNS, THREAD_NOT } from '../src/data/turns.js';
import { turnOf } from '../src/engines/turns.js';

const pick = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
const valueOf = (R, c) => { if (c.hand) { const [r, f] = c.hand.split('.'); return pick(R, 'rungs.' + r + '.hands.' + f); } const [r, ...p] = c.more.split('.'); return pick(R, ['rungs', r, 'more'].concat(p).join('.')); };
const within = (v, want, tol) => Number.isFinite(v) && Math.abs(v - want) <= tol * Math.abs(want);
/* one condition on a carry R, Rb the carry before the link */
function holds(c, R, Rb) {
  const tol = c.tol ?? TOL;
  if ('near' in c) return within(valueOf(R, c), c.near, tol);
  if ('fell' in c || 'rose' in c) { const a = valueOf(Rb, c), b = valueOf(R, c); if (!(Math.abs(a) > 0)) return false; const share = 'fell' in c ? (a - b) / a : (b - a) / a; return within(share, 'fell' in c ? c.fell : c.rose, tol); }
  return whenOf(c, R, X0);
}
/* the questions risen on a carry, each as q@rung: the rows of RISES that hold, with the wreck's rule (on a wrecked stack
   only the matter and the wreck speak), as src/engines/frame.js stackLenses reads them */
const risen = R => new Set(RISES.filter(x => !(R.broken && x.rung !== 'atom' && !(x.when && x.when.broken)) && whenOf(x.when, R, X0)).map(x => x.q + '@' + x.rung));
const key = x => x.q + '@' + x.at;
const sorted = s => [...s].sort();
/* a stack with one change: a fine setting or a gene */
function changed(st, d) {
  const g = recipeOf(st), F = fineOf(st);
  return d.gene ? stackOf(Object.assign({}, g, { [d.gene]: d.value }), F, aimOf(st)) : stackOf(g, Object.assign({}, F, { [d.fine]: d.value }), aimOf(st));
}
/* play a thread: the failures, each in words a person can read (empty: every link holds) */
function play(thread) {
  const bad = [], st0 = stackOf(TODAY, START.fine), R0 = carry(st0), at = { start: { st: st0, R: R0 } };
  if (JSON.stringify(sorted(risen(R0))) !== JSON.stringify(sorted(START.holds.map(key)))) bad.push('start: risen ' + sorted(risen(R0)) + ', the thread says ' + sorted(START.holds.map(key)));
  if (turnOf(st0, [], { R: R0 }) !== START.turn) bad.push('start: reaches the turn ' + turnOf(st0, [], { R: R0 }) + ', the thread says ' + START.turn);
  let prev = at.start;
  for (const L of thread) {
    const before = L.from ? at[L.from] : prev;
    if (!before) { bad.push(L.id + ': branches from ' + L.from + ', not a link before it'); continue; }
    const st = changed(before.st, L.do), R = carry(st), Rb = before.R;
    /* the turn the link reaches (#850): read from the stack once taken, never said by the link alone */
    const turn = turnOf(st, [], { R });
    if (turn !== L.turn) bad.push(L.id + ': reaches the turn ' + turn + ', the thread says ' + L.turn);
    for (const c of L.expect) if (!holds(c, R, Rb)) bad.push(L.id + ': ' + JSON.stringify(c) + ' does not hold (' + (c.hand || c.more ? valueOf(R, c) : '') + ')');
    const now = risen(R), was = risen(Rb), fresh = sorted([...now].filter(k => !was.has(k)));
    if (JSON.stringify(fresh) !== JSON.stringify(sorted(L.rises.map(key)))) bad.push(L.id + ': rises ' + fresh + ', the thread says ' + sorted(L.rises.map(key)));
    for (const h of L.holds || []) if (!now.has(key(h))) bad.push(L.id + ': ' + key(h) + ' no longer stands');
    if (L.whatIf) {
      const W = carry(st, { assume: L.whatIf.assume });
      if (!W.assumed) bad.push(L.id + ': the what-if assumed nothing');
      for (const c of L.whatIf.expect) if (!holds(c, W, R)) bad.push(L.id + ' what if: ' + JSON.stringify(c) + ' does not hold (' + valueOf(W, c) + ')');
    }
    prev = at[L.id] = { st, R };
  }
  return bad;
}
const clone = x => JSON.parse(JSON.stringify(x));

test('every link of the ghost run is what the engines compute', () => {
  assert.deepEqual(play(THREAD), []);
});

test('the ghost run is well formed: each link changes one setting the stack has, looks at a rung, names real questions', () => {
  const QIDS = QUESTIONS.map(q => q.id), FINES = Object.values(FINE_OF).flat(), ids = new Set();
  assert.equal(START.recipe, 'today'); assert.deepEqual(START.fine, {}, 'the ghost starts on the lab\'s example');
  for (const L of THREAD) {
    assert.ok(/^[a-z]+$/.test(L.id) && !ids.has(L.id), L.id + ': a name of its own'); ids.add(L.id);
    assert.ok(!L.from || L.from === 'start' || ids.has(L.from), L.id + ': branches from the start or a link before it');
    const d = L.do;
    if (d.fine) {
      assert.ok(FINES.includes(d.fine), L.id + ': ' + d.fine + ' is a fine setting');
      assert.ok(d.fine === 'V' ? d.value >= V_RANGE[0] && d.value <= V_RANGE[1] : (CHOICES[d.fine] || []).includes(d.value), L.id + ': a value the setting takes');
    } else assert.ok(GENES.includes(d.gene) && OPTIONS[d.gene].includes(d.value), L.id + ': a gene and one of its options');
    assert.ok(RUNGS.includes(L.at.rung), L.id + ': looks at a rung');
    if (L.at.stage) { const a = alongTo(L.at.rung, L.at.stage); assert.ok(a && a.face && !a.none, L.id + ': the ' + L.at.rung + ' has a face at ' + L.at.stage); }
    assert.ok(L.expect.length >= 1, L.id + ': says what the engines answer');
    for (const x of L.rises.concat(L.holds || [])) assert.ok(QIDS.includes(x.q) && RUNGS.includes(x.at) && RISES.some(r => r.q === x.q && r.rung === x.at), L.id + ': ' + key(x) + ' is a row of RISES');
    if (L.whatIf) for (const id of Object.keys(L.whatIf.assume)) assert.ok(GUESSES[id], L.id + ': ' + id + ' is a guess');
  }
  assert.ok(THREAD.some(L => L.at.stage), 'the chain crosses the chip\'s life');
  assert.ok(THREAD.some(L => L.from === 'start'), 'one link on a branch of its own');
});

test('the test notices a chain that drifts: a wreck that no longer raises Perfect fails, a direction turned, a question that does not rise', () => {
  /* the wreck at 0.36 V instead of 0.32 V: Perfect fails no longer stands at the gate */
  const soft = clone(THREAD); soft.find(L => L.id === 'wreck').do.value = 0.36;
  assert.ok(play(soft).some(s => s.startsWith('wreck: perfect@gate no longer stands')));
  /* Perfect fails said to rise at the gate on the wreck instead of the edge */
  const late = clone(THREAD); late.find(L => L.id === 'edge').rises = []; late.find(L => L.id === 'wreck').rises.push({ q: 'perfect', at: 'gate' });
  assert.ok(play(late).some(s => s.startsWith('edge: rises')) && play(late).some(s => s.startsWith('wreck: rises')));
  /* the chip's energy said to rise as the voltage falls */
  const up = clone(THREAD); up[0].expect.push({ hand: 'chip.energy', rose: 0.67 });
  assert.ok(play(up).some(s => s.startsWith('lower: {"hand":"chip.energy","rose"')));
  /* a link the carry does not compute: memory moved near making heat (the first draft's, Fable's review) */
  const near = clone(THREAD); near.push({ id: 'near', from: 'start', do: { gene: 'where', value: 'near' }, at: { rung: 'machine' }, expect: [{ hand: 'machine.heat', rose: 0.5 }], rises: [] });
  assert.ok(play(near).some(s => s.startsWith('near: ')));
  /* the what-if asked at today's own heat limit: the machine still waits on its heat */
  const cool = clone(THREAD); cool.find(L => L.id === 'hot').whatIf.assume = { 'heat-limit': 150 };
  assert.ok(play(cool).some(s => s.startsWith('hot what if')));
  /* the 1 V branch said to raise nothing: Geometry rises at the chip when the heat is over the limit (#618) */
  const still = clone(THREAD); still.find(L => L.id === 'hot').rises = [];
  assert.ok(play(still).some(s => s.startsWith('hot: rises geo@chip')));
  /* a link said to reach a turn its stack does not: the voltage forks nothing (#850) */
  const forked = clone(THREAD); forked.find(L => L.id === 'lower').turn = 'fork';
  assert.ok(play(forked).some(s => s.startsWith('lower: reaches the turn moving')));
});

test('a what-if on the ghost run is asked and never kept: the next link stands on the carry as the lab computes it', () => {
  const hot = THREAD.find(L => L.whatIf), st = changed(stackOf(TODAY, {}), hot.do), W = carry(st, { assume: hot.whatIf.assume });
  assert.ok(W.assumed && !('assumed' in carry(st)));
});

test('the ghost run names its turns (#850): each a turn of the thread, and every turn it does not reach says why', () => {
  const ids = TURNS.map(T => T.id), reached = new Set([START.turn, ...THREAD.map(L => L.turn)]);
  for (const id of reached) assert.ok(ids.includes(id), id + ': a turn of the thread');
  assert.deepEqual(ids.filter(id => !reached.has(id)), Object.keys(THREAD_NOT), 'the turns not reached are the ones THREAD_NOT names, in order');
  for (const L of THREAD) assert.ok(ids.indexOf(L.turn) >= ids.indexOf(START.turn), L.id + ': never before the start\'s turn');
});
