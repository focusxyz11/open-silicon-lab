/* The kernel test (#851, docs/ONE-WORLD.md §5, docs/LABS.md): does it change or show your machine on the thread? Every
   lab and every challenge names where it does, by a turn of the main thread (src/data/turns.js), a rung of your stack
   (src/data/path.js RUNGS) or a lens that rises on it (a core question with a row in RISES, src/data/frame.js), or it
   is a perspective, listed once in src/data/perspectives.js. Every name is one the engines already compute, never a
   new link: a turn the thread's table plays it at, the rung the Map places its level on (src/engines/focus.js rungOf),
   a question it is filed under (each names its home question, filed first, where that one rises). QUESTIONS and RISES
   are read as they are, so a question that comes to rise on the stack can be named from then on. The list of
   perspectives may only shrink. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGES, challengeOf } from '../src/v2/loop.js';
import { LABS } from '../src/data/labs/index.js';
import { TURNS } from '../src/data/turns.js';
import { RUNGS } from '../src/data/path.js';
import { QUESTIONS, RISES, FILED } from '../src/data/frame.js';
import { rungOf } from '../src/engines/focus.js';
import { PERSPECTIVES } from '../src/data/perspectives.js';
import { readWords } from '../scripts/words.mjs';

/* the perspectives sorted on 4 December 2026: the list may only shrink. When one is folded in (it names a turn, a rung
   or a lens) or retired, take it off the list and lower this number with it; never raise it */
const MOST = 1;
const NAMES = ['turn', 'rung', 'lens'];
const EN = readWords();
const named = c => NAMES.some(k => c[k] != null);
/* a lens counts only where the question rises on your stack: FILED files every challenge under some question */
const rises = q => RISES.some(r => r.q === q);

test('every name a challenge gives is real, and one the engines already compute', () => {
  const turns = TURNS.map(T => T.id), qs = QUESTIONS.map(q => q.id);
  for (const c of CHALLENGES) {
    for (const k of Object.keys(c)) if (NAMES.includes(k)) assert.equal(typeof c[k], 'string', c.id + ': one ' + k + ', by its id');
    if (c.turn != null) {
      const T = TURNS.find(x => x.id === c.turn);
      assert.ok(turns.includes(c.turn), c.id + ': ' + c.turn + ' is no turn of the thread');
      assert.equal(T.kind, 'challenge', c.id + ': ' + c.turn + ' is told, not played');
    }
    if (c.rung != null) {
      assert.ok(RUNGS.includes(c.rung), c.id + ': ' + c.rung + ' is no rung of your stack');
      assert.equal(c.rung, rungOf(c.at), c.id + ': its level, ' + c.at + ', stands on the Map at the rung ' + rungOf(c.at));
    }
    if (c.lens != null) {
      assert.ok(qs.includes(c.lens), c.id + ': ' + c.lens + ' is no core question');
      assert.ok(rises(c.lens), c.id + ': ' + c.lens + ' rises on no stack (RISES has no row for it), so it names nothing of your machine');
      assert.ok((FILED.challenges[c.id] || []).includes(c.lens), c.id + ': it is filed under the lens it names (FILED.challenges)');
    }
  }
});

test('a challenge\'s turn agrees with the thread\'s table', () => {
  for (const T of TURNS) for (const id of T.by.challenges || []) {
    const c = challengeOf(id);
    assert.ok(c, T.id + ': ' + id + ' is a challenge');
    assert.equal(c.turn, T.id, id + ' plays the turn ' + T.id + ' (TURNS.by.challenges), so it names it');
  }
});

test('every challenge names a turn, a rung or a lens, or is a perspective', () => {
  const listed = new Set(PERSPECTIVES.map(p => p.id));
  for (const c of CHALLENGES) {
    if (named(c)) assert.ok(!listed.has(c.id), c.id + ' names ' + NAMES.filter(k => c[k] != null).map(k => k + ' ' + c[k]).join(', ') + ': take it off src/data/perspectives.js');
    else assert.ok(listed.has(c.id), c.id + ' names no turn, rung or lens: name where it changes or shows your machine (docs/LABS.md), or list it in src/data/perspectives.js for the owner');
  }
});

test('every lab names one through its challenges, or is a perspective whole', () => {
  const listed = new Set(PERSPECTIVES.map(p => p.id));
  for (const L of LABS) {
    if (L.challenges.some(named)) continue;
    assert.ok(L.challenges.every(c => listed.has(c.id)), L.name + ': a lab that names nothing is listed whole in src/data/perspectives.js');
  }
});

test('the perspectives: each once, each a challenge with its line, and the list never grows', () => {
  assert.ok(PERSPECTIVES.length <= MOST, 'the perspectives may only shrink: ' + PERSPECTIVES.length + ' listed, at most ' + MOST);
  const ids = PERSPECTIVES.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'each perspective once');
  for (const p of PERSPECTIVES) {
    assert.ok(challengeOf(p.id), p.id + ' is a challenge');
    const L = LABS.find(l => l.challenges.some(c => c.id === p.id));
    assert.equal(p.lab, L ? L.name : undefined, p.id + ': the lab that declares it');
    assert.ok(EN[p.say] && /^lab\.persp\./.test(p.say), p.id + ': its line, ' + p.say);
  }
});
