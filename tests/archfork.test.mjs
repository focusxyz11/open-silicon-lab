// Agents propose forks on the open port (#823): a fork of a kept attempt is a try entry with arch and forkOf, checked by
// the ledger against its parent with the same engine (src/engines/ledger.js forkWhy); the port proposes it
// (src/engines/api.js proposeFork, the tool propose_fork) and lists the ledger's forks on a history (archForks) and the
// attempts no fork has tried (frontier, kind fork); Your stack offers it beside the engine's forks
// (src/v2/stack/grow.js ledgerForks), and taking it is the same fork (arch.js forkOf). Fixtures only: no file is written
// into community/ledger.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Arch from '../src/engines/arch.js';
import * as API from '../src/engines/api.js';
import { settle, settled, archAttempts, forksOn, forksAt, useLedger, draft } from '../src/engines/ledger.js';
import { collect } from '../scripts/ledger.mjs';
import { ledgerForks } from '../src/v2/stack/grow.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts, t } from '../src/core/i18n.js';

useTexts(readWords(), 'en');
const BASE = collect();
/* a history grown by the engine's suggestion until its recipe wins a need */
function grown(start) {
  let h = { start, years: [['people'], ['people'], ['people']], changes: [] };
  for (let i = 0; i < 30; i++) { const G = API.growArchitecture(h); if (G.wins.length) break; h = Object.assign({}, h, { years: h.years.concat([G.suggest.dirs]) }); }
  return h;
}
const asEntry = R => Object.assign({ id: R.entry.id }, JSON.parse(R.entry.file));
/* the parent: this season's attempt, kept by a person; the ledger holds it while the port proposes on it */
const H = grown('near/spikes/events/grid');
const PARENT = asEntry(API.submitArchitecture(Object.assign({}, H, { author: 'Ada', kind: 'person', ai: '' })));
const AT = 2;
/* the engine's best fork at that year, so the fork is one a stack there would be offered */
const BEFORE = Arch.replay({ start: H.start, stones: {}, years: H.years.slice(0, AT), changes: [] }).st;
const PICK = Arch.agentForks(BEFORE)[0];
useLedger(BASE.concat([PARENT]));
const FORK = API.proposeFork({ on: PARENT.id, year: AT, gene: PICK.gene, option: PICK.option, author: 'Fork agent', kind: 'ai', ai: 'A test agent forking through the open port.' });
useLedger(BASE);
const forkEntry = () => asEntry(FORK);
/* a fork entry written by hand from a history: a draft as the port writes it */
const handFork = (arch, extra) => draft(Object.assign({ kind: 'try', arch, season: Arch.VERSION, forkOf: PARENT.id, by: 'Hand fork', made: 'person', ai: '' }, extra || {}), 'hand fork ' + JSON.stringify(arch).length);
const claim = h => Object.assign(Arch.histClaim(h, []), { wins: Arch.replay(h).wins });

test('a fork of a kept attempt replays: the parent\'s history to the year, one gene changed, the facts name it', () => {
  assert.equal(FORK.ok, true, FORK.reason);
  const f = forkEntry();
  assert.equal(f.forkOf, PARENT.id); assert.equal(f.season, Arch.VERSION);
  assert.deepEqual(f.arch.years, H.years.slice(0, AT));
  assert.deepEqual(f.arch.changes, [{ at: AT, gene: PICK.gene, option: PICK.option }]);
  const W = settle(BASE.concat([PARENT, f]));
  assert.deepEqual(W.refused.filter(e => [PARENT.id, f.id].includes(e.id)).map(e => e.reason), []);
  const e = W.byId[f.id];
  assert.deepEqual(e.facts.fork, { of: PARENT.id, at: AT, gene: PICK.gene, option: PICK.option, from: Arch.keyOf(BEFORE.g) });
  /* people's and agents' apart */
  const on = forksOn(W, PARENT.id);
  assert.deepEqual(on.all.map(x => x.id), [f.id]); assert.deepEqual(on.agents.map(x => x.id), [f.id]); assert.deepEqual(on.people, []);
  assert.deepEqual(forksAt(archAttempts(W).all, Arch.keyOf(BEFORE.g)).map(x => x.id), [f.id]);
});

test('each wrong fork is refused with its reason', () => {
  const pre = { start: H.start, stones: {}, years: H.years.slice(0, AT), changes: [] };
  const other = Arch.GENES.find(k => k !== PICK.gene), otherOpt = Arch.OPTIONS[other].find(o => o !== BEFORE.g[other]);
  const cases = [
    /* two genes changed at the fork's year */
    ['forkGenes', handFork(claim(Object.assign({}, pre, { changes: [{ at: AT, gene: PICK.gene, option: PICK.option }, { at: AT, gene: other, option: otherOpt }] })))],
    /* a "fork" to the option the parent already stood at */
    ['forkGenes', handFork(claim(Object.assign({}, pre, { changes: [{ at: AT, gene: other, option: BEFORE.g[other] }] })))],
    /* the history before the fork is not its parent's */
    ['forkPast', handFork(claim(Object.assign({}, pre, { years: [['tools']].concat(pre.years.slice(1)), changes: [{ at: AT, gene: PICK.gene, option: PICK.option }] })))],
    ['forkPast', handFork(claim(Object.assign({}, pre, { start: 'far/spikes/events/grid', changes: [{ at: AT, gene: PICK.gene, option: PICK.option }] })))],
    /* a claimed win the replay does not reach */
    ['archWin', handFork(Object.assign(claim(Object.assign({}, pre, { changes: [{ at: AT, gene: PICK.gene, option: PICK.option }] })), { wins: Arch.NEEDS.filter(n => !Arch.replay(Object.assign({}, pre, { changes: [{ at: AT, gene: PICK.gene, option: PICK.option }] })).wins.includes(n)).slice(0, 1) }))],
    /* a parent the ledger does not keep */
    ['forkOf', handFork(claim(Object.assign({}, pre, { changes: [{ at: AT, gene: PICK.gene, option: PICK.option }] })), { forkOf: '2026-12-01-try-nobody-0000' })]
  ];
  for (const [reason, e] of cases) {
    const W = settle(BASE.concat([PARENT, e]));
    assert.equal((W.refused.find(x => x.id === e.id) || {}).reason, reason, JSON.stringify(e.arch));
    assert.ok(t('ledger.no.' + reason) !== 'ledger.no.' + reason, 'the reason has words');
  }
  /* a fork of a closed season's attempt: the examples are season 1's */
  const old = archAttempts(settled()).past.find(e => e.arch.years.length >= 1);
  assert.ok(old, 'a closed season\'s attempt is in the ledger');
  const f = draft({ kind: 'try', arch: claim({ start: old.arch.start, stones: old.arch.stones || {}, years: old.arch.years.slice(0, 1), changes: [{ at: 1, gene: 'shape', option: Arch.OPTIONS.shape.find(o => o !== Arch.replay({ start: old.arch.start, stones: old.arch.stones || {}, years: old.arch.years.slice(0, 1), changes: (old.arch.changes || []).filter(c => c.at < 1) }).st.g.shape) }] }),
    season: Arch.VERSION, forkOf: old.id, by: 'Hand fork', made: 'person', ai: '' }, 'old fork');
  assert.equal((settle(BASE.concat([f])).refused.find(x => x.id === f.id) || {}).reason, 'forkSeason');
  /* forkOf belongs to an attempt at an architecture only */
  const bad = draft({ kind: 'question', at: 'chip', q: 'Is this a fork?', by: 'Hand', made: 'person', ai: '' }, 'q');
  assert.equal((settle(BASE.concat([Object.assign({}, bad, { forkOf: PARENT.id })])).refused.find(x => x.id === bad.id) || {}).reason, 'fields');
});

test('the port\'s fork is the stack\'s Take it: the same history, the same state', () => {
  const f = forkEntry();
  /* a stack standing at the parent's year takes the same fork: arch.js forkOf, its history one change longer (view.js setGene) */
  const taken = Arch.forkOf(BEFORE, PICK.gene, PICK.option);
  assert.deepEqual(Arch.replay(f.arch).st, taken);
  assert.deepEqual(FORK.reached, Arch.winsOf(taken)); assert.equal(FORK.at, AT);
  /* the stack offers it beside the engine's forks, with who proposed it and how AI was used */
  const W = settle(BASE.concat([PARENT, f])), offer = ledgerForks(archAttempts(W).all, BEFORE);
  assert.equal(offer.length, 1);
  assert.deepEqual([offer[0].gene, offer[0].option, offer[0].could, offer[0].lost, offer[0].gain], [PICK.gene, PICK.option, PICK.could, PICK.lost, PICK.gain]);
  assert.deepEqual(offer[0].ledger, { id: f.id, by: 'Fork agent', made: 'ai', ai: 'A test agent forking through the open port.', agent: true });
  /* elsewhere it is not offered */
  assert.deepEqual(ledgerForks(archAttempts(W).all, taken), []);
  /* the port lists it on that history, agents' apart from people's, with the history that takes it */
  useLedger(BASE.concat([PARENT, f]));
  try {
    const A = API.archForks({ start: H.start, years: H.years.slice(0, AT), changes: [] });
    assert.deepEqual(A.ledger.people, []); assert.equal(A.ledger.agents.length, 1);
    const L = A.ledger.agents[0];
    assert.deepEqual([L.id, L.on, L.at, L.gene, L.option, L.by, L.made], [f.id, PARENT.id, AT, PICK.gene, PICK.option, 'Fork agent', 'ai']);
    assert.deepEqual(Arch.replay(Object.assign({}, L.then, { wins: [] })).st, taken);
    /* the frontier: the parent has a fork now; an attempt without one is an edge of the kind fork */
    const E = API.frontierOf({ kind: 'fork' }).edges;
    assert.ok(!E.some(e => e.args.on === PARENT.id), 'the forked attempt is not an edge');
    assert.ok(E.every(e => e.kind === 'fork' && e.tool === 'propose_fork' && e.state === 'untried'));
  } finally { useLedger(BASE); }
  useLedger(BASE.concat([PARENT]));
  try { assert.ok(API.frontierOf({ kind: 'fork' }).edges.some(e => e.args.on === PARENT.id), 'an attempt no fork has tried is an edge'); } finally { useLedger(BASE); }
});

test('the port refuses a fork it cannot write, with a reason', () => {
  useLedger(BASE.concat([PARENT]));
  try {
    assert.equal(API.proposeFork({ on: 'nothing', gene: 'shape', option: 'grid', kind: 'person' }).ok, false);
    assert.equal(API.proposeFork({ on: PARENT.id, year: 99, gene: 'shape', option: 'grid', kind: 'person' }).ok, false);
    assert.equal(API.proposeFork({ on: PARENT.id, gene: 'nose', option: 'grid', kind: 'person' }).ok, false);
    assert.equal(API.proposeFork({ on: PARENT.id, gene: PICK.gene, option: PICK.option, kind: 'ai' }).ok, false, 'an AI says how it was used');
    /* grown on after the fork: the years given follow it */
    const R = API.proposeFork({ on: PARENT.id, year: AT, gene: PICK.gene, option: PICK.option, years: [['people'], ['tools']], author: 'Ada', kind: 'person' });
    assert.equal(R.ok, true, R.reason); assert.equal(JSON.parse(R.entry.file).arch.years.length, AT + 2);
  } finally { useLedger(BASE); }
});

test('the port refuses a fork of a closed season at once, in the same words the ledger gives (#1067)', () => {
  const old = archAttempts(settled()).past[0];
  assert.ok(old, 'a closed season\'s attempt is in the ledger');
  const r = API.proposeFork({ on: old.id, year: 1, gene: 'shape', option: Arch.OPTIONS.shape[0], author: 'Fork agent', kind: 'ai', ai: 'A test agent forking through the open port.' });
  assert.equal(r.ok, false);
  assert.equal(r.reason, t('ledger.no.forkSeason'));
  assert.equal(r.season.now, Arch.VERSION);
  assert.ok(r.season.closed.some(s => s.season === Arch.seasonOf(old)), 'the attempt\'s season is listed closed');
});
