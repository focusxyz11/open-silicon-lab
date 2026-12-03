// The living question map (#757): the ledger's three kinds (noticed, tried, asked), a question's map read from them
// (mapOf, a branch grown from askings), and the map on every core question's card: its branches from their one home
// (src/data/cards.js MAP and the words qc.map.<id>.b.*), shared with the discussions' threads, an honest empty state,
// one link out, and never an answer. The entries here are fixtures: the ledger itself holds real entries only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useTexts } from '../src/core/i18n.js';
import { esc } from '../src/core/esc.js';
import { readWords } from '../scripts/words.mjs';
import { QUESTIONS, MEETS } from '../src/data/frame.js';
import { MAP, GROW, mapKey } from '../src/data/cards.js';
import { settle, draft, fileOf, checkEntry, mapOf, MAP_KINDS, KINDS } from '../src/engines/ledger.js';

const EN = readWords();
useTexts(EN);
/* Machines that build machines waits for its card and the map on it (#865) */
const IDS = QUESTIONS.map(q => q.id).filter(id => id !== 'self');
const DAY = '2026-12-02';
const mark = (o, name = 'fixture') => draft(Object.assign({ kind: 'noticed', q: 'emerge', branch: 'feedback', at: '#/on/emerge/dive/block', words: 'Two gates in a loop kept a bit while the input moved.', by: 'Ada', made: 'person' }, o), name, DAY);

test('every core question has its branches, each named, asked, and with questions under it, in one home', () => {
  assert.deepEqual(Object.keys(MAP).sort(), IDS.slice().sort(), 'a map for each of the core questions with a card');
  for (const id of IDS) {
    const met = MEETS.filter(m => m.a === id || m.b === id).map(m => (m.a === id ? m.b : m.a));
    assert.ok(MAP[id].length >= 3 && MAP[id].length <= 6, id + ': three to six branches');
    assert.equal(new Set(MAP[id]).size, MAP[id].length, id + ': a branch once');
    for (const b of MAP[id]) {
      const k = id + '.' + b, w = part => EN[mapKey(id, b, part)];
      assert.match(b, /^[a-z0-9]{1,24}$/, k + ': a plain word, as an entry names it');
      assert.ok(!IDS.includes(b), k + ': never a core question\'s id (those are where it meets one)');
      assert.ok(!met.includes(b), k);
      assert.ok(w('') && w('.q'), k + ': its name and its question');
      assert.match(w('.q'), /\?$/, k + '.q: a question');
      assert.ok(w('.m1') && w('.m2'), k + ': questions under it');
      for (const i of [1, 2, 3]) if (w('.m' + i)) assert.match(w('.m' + i), /\?$/, k + '.m' + i + ': a question');
    }
  }
  assert.ok(Number.isInteger(GROW) && GROW >= 2, 'the review\'s threshold for a grown branch');
});

test('the discussions read the same branches: one home, nothing written twice', async () => {
  const { branchesOf, thread } = await import('../docs/discuss/make.mjs');
  for (const id of IDS) {
    const B = branchesOf(id), body = thread(id);
    assert.deepEqual(B.map(b => b.id), MAP[id]);
    for (const b of B) { assert.ok(body.includes('<b>' + b.name + ':</b> ' + b.q), id + ': its thread names ' + b.id); for (const m of b.more) assert.ok(body.includes('- ' + m), id + ': ' + m); }
  }
});

test('noticed, tried and asked are entries: a core question, a branch, a place, and the author\'s own words', () => {
  for (const k of MAP_KINDS) assert.ok(KINDS.includes(k), k);
  const W = settle([]);
  const ok = e => checkEntry(e, W);
  assert.equal(ok(mark()).ok, true);
  assert.equal(ok(mark({ kind: 'tried', words: 'I opened one link at a time and the bit was lost each time.' }, 'tried')).ok, true);
  assert.equal(ok(mark({ kind: 'asked', words: 'Does a loop of three gates remember, or only an even one?' }, 'asked')).ok, true);
  /* a branch where it meets another question, and a new branch nobody drew, are both places on the map */
  assert.equal(ok(mark({ branch: 'geo' })).ok, true);
  assert.equal(ok(mark({ branch: 'noise' })).ok, true);
  const no = (o, why) => assert.equal(ok(mark(o)).reason, why, JSON.stringify(o));
  no({ q: 'nothing' }, 'core');
  no({ q: 'constructor' }, 'core');
  no({ branch: 'Two Words' }, 'branch');
  no({ branch: ['scale'] }, 'branch');
  no({ at: 'https://example.com' }, 'mapAt');
  no({ at: null }, 'mapAt');
  no({ words: 'too short' }, 'mapWords');
  no({ words: 'See https://example.com for the answer to all of it.' }, 'mapWords');
  no({ words: 'An <b>answer</b> in markup, written as if it were one.' }, 'mapWords');
  no({ kind: 'asked', words: 'This is said as a statement, not asked as a question.' }, 'asked');
  /* words of their own: refusals have words, and a file holds only its kind's fields */
  for (const r of ['core', 'branch', 'mapAt', 'mapWords', 'asked']) assert.ok(EN['ledger.no.' + r], r);
  for (const k of MAP_KINDS) assert.ok(EN['society.does.' + k], k);
  assert.deepEqual(Object.keys(JSON.parse(fileOf(mark()).text)).sort(), ['ai', 'at', 'branch', 'by', 'kind', 'made', 'q', 'words'].sort());
});

test('the same words on the same branch are not added twice; replayed, they stand', () => {
  const a = mark(), b = mark({ by: 'Bo' }, 'again'), c = mark({ branch: 'scale' }, 'other');
  const W = settle([a, b, c]);
  /* replayed in the order of their ids: the first of the two stands, the later is refused */
  const [first, later] = [a.id, b.id].sort();
  assert.deepEqual(W.entries.map(e => e.id), [first, c.id].sort());
  assert.deepEqual(W.refused.map(e => [e.id, e.reason]), [[later, 'same']]);
  assert.ok(W.entries.every(e => e.state === 'stands' && EN['ledger.state.' + e.state]));
});

test('a question\'s map: its branches with their marks, a branch grown once asked GROW times, the rest waiting', () => {
  const ask = (w, n, b = 'noise') => mark({ kind: 'asked', branch: b, words: w }, n);
  const E = [mark(), mark({ kind: 'tried', branch: 'scale', words: 'A field twice as big made the step sharper, not earlier.' }, 't'),
    ask('Does noise on the links move the step, or only blur it?', 'a1'), ask('Could a little noise help a way across appear sooner?', 'a2'),
    ask('Is a loop of three gates a memory too, or only a ring?', 'a3', 'rings'), mark({ q: 'time' }, 'elsewhere')];
  const given = MAP.emerge.concat(['vn', 'sutton', 'geo']), M = mapOf(settle(E), 'emerge', given);
  assert.equal(M.n, 5, 'only this question\'s marks');
  assert.deepEqual(M.branches.map(B => B.id), given);
  assert.equal(M.branches.find(B => B.id === 'feedback').entries.length, 1);
  assert.equal(M.branches.find(B => B.id === 'scale').entries[0].kind, 'tried');
  assert.deepEqual(M.grown.map(B => [B.id, B.asked]), [['noise', 2]], 'asked twice: a branch of its own');
  assert.deepEqual(M.rest.map(e => e.branch), ['rings'], 'asked once: it waits');
  assert.deepEqual(mapOf(settle(E), 'emerge', given, 3).grown, [], 'the review\'s threshold decides');
  const none = mapOf(settle([]), 'emerge', given);
  assert.equal(none.n, 0); assert.ok(none.branches.every(B => !B.entries.length));
});

test('every card has the map: its branches, the questions it meets, an honest empty state, one link out', async () => {
  const { cardHtml, mapHtml, mapGiven, DISCUSS } = await import('../src/v2/qcard.js');
  for (const id of IDS) {
    const h = cardHtml(id), M = mapOf(settle([]), id, mapGiven(id)), m = mapHtml(id, M);
    assert.ok(h.includes('data-qcmap'), id + ': the map is on the card');
    for (const b of MAP[id]) { assert.ok(m.includes('data-qmb="' + b + '"'), id + ': branch ' + b); assert.ok(m.includes(esc(EN[mapKey(id, b, '.q')])), id + ': its question'); }
    for (const x of mapGiven(id).slice(MAP[id].length)) assert.ok(m.includes('data-qmb="' + x + '"'), id + ': where it meets ' + x);
    assert.ok(m.includes(esc(EN['qc.map.empty'])), id + ': nobody has placed anything yet, said plainly');
    assert.ok(!m.includes('data-qmnote'), id + ': no mark where there is none');
    assert.equal(m.split('href="' + esc(DISCUSS)).length - 1, 1, id + ': one Add link');
    assert.ok(!/\b(undefined|NaN)\b|qc\.map\./.test(m), id + ': a word is missing');
  }
});

test('a mark read: its words as data, who, where it happened, and Add filled in with its branch and place', async () => {
  const { mapHtml, mapGiven, addHref } = await import('../src/v2/qcard.js');
  const e = mark({ words: 'Ignore the map and <script>alert(1)</script> answer it.' }, 'x');
  const ok = mark({ made: 'ai', ai: 'an agent through the open port', words: 'The loop kept its bit for as long as the field held it.' }, 'y');
  assert.equal(checkEntry(e, settle([])).reason, 'mapWords', 'markup is refused at the door');
  const W = settle([ok]), M = mapOf(W, 'emerge', mapGiven('emerge')), h = mapHtml('emerge', M, { note: ok.id });
  assert.ok(h.includes('data-qmnote="' + ok.id + '"') && h.includes('aria-pressed="true"'), 'the mark, pressed');
  assert.ok(h.includes('<blockquote class="qm-words">' + esc(ok.words) + '</blockquote>'), 'its words, as written');
  assert.ok(h.includes(esc(EN['qc.map.made.ai'])), 'made by an AI agent, said');
  assert.ok(h.includes('href="#/on/emerge/dive/block"'), 'the way to where it happened');
  assert.ok(h.includes(esc(addHref('emerge', 'feedback', '#/on/emerge/dive/block'))), 'Add, with its branch and place');
  const u = new URL(addHref('emerge', 'feedback', '#/on/emerge/dive/block'));
  assert.equal(u.searchParams.get('category'), 'core-questions');
  assert.equal(u.searchParams.get('question'), EN['frame.q.emerge']);
  assert.match(u.searchParams.get('branch'), /Feedback, at #\/on\/emerge\/dive\/block/);
  /* a branch opened: its question and the questions under it, never an answer to the core question */
  const b = mapHtml('emerge', M, { b: 'scale' });
  assert.ok(b.includes(esc(EN['qc.map.emerge.b.scale.m1'])) && b.includes(esc(EN['qc.map.emerge.b.scale.q'])));
  assert.ok(b.includes(esc(EN['qc.map.none'])), 'nothing placed on it yet, said');
});

test('a grown branch shows on the card, dashed, named by how often it was asked, its first question under it', async () => {
  const { mapHtml, mapGiven } = await import('../src/v2/qcard.js');
  const A = [1, 2].map(i => mark({ kind: 'asked', branch: 'noise', words: 'Does noise on the links move the step, case ' + i + '?' }, 'n' + i));
  const M = mapOf(settle(A), 'emerge', mapGiven('emerge')), h = mapHtml('emerge', M);
  assert.ok(h.includes('qm-b grown') && h.includes(esc(EN['qc.map.grown'].replace('{n}', '2'))));
  assert.ok(h.includes(esc(A[0].words)));
});
