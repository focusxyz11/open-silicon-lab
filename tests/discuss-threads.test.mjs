/* The core questions' discussion threads (#663, docs/discuss/): one per core question, each parsed by the poster, in
   the same ten parts, its map in Mermaid, every picture it shows committed beside it, no word missing, every card
   address a real question, the files as make.mjs writes them (never edited by hand), and each card's Discuss link. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { useTexts } from '../src/core/i18n.js';
import { readWords } from '../scripts/words.mjs';
import { QUESTIONS } from '../src/data/frame.js';
import { parse } from '../scripts/post-discussions.mjs';

const EN = readWords();
useTexts(EN);
/* Machines that build machines waits for its card (#865), which its thread is written from (make.mjs) */
const IDS = QUESTIONS.map(q => q.id).filter(id => id !== 'self');
const DIR = new URL('../docs/discuss/', import.meta.url);
const HEADS = ['Why it matters', 'The question map', 'Meet it in the lab', 'Its branches', 'Start here', 'Open threads from the field', 'How to take part'];

test('one thread per core question, each parsed, labelled and titled by its short name', () => {
  for (const id of IDS) {
    const f = new URL(id + '.md', DIR);
    assert.ok(existsSync(f), 'docs/discuss/' + id + '.md is missing');
    const T = parse(readFileSync(f, 'utf8'));
    assert.equal(T.label, 'q:' + id);
    assert.ok(T.title.startsWith(EN['frame.q.' + id] + ': '), id + ': its title starts with its short name');
    assert.ok(T.body.startsWith('> **' + EN[QUESTIONS.find(q => q.id === id).word] + '**'), id + ': the question whole, first');
  }
});

test('every thread has the ten parts, a Mermaid map, its pictures beside it, and no answer-shaped gap', async () => {
  const { RAW } = await import('../docs/discuss/make.mjs');
  for (const id of IDS) {
    const body = parse(readFileSync(new URL(id + '.md', DIR), 'utf8')).body;
    for (const h of HEADS) assert.ok(body.includes('\n## ' + h + '\n'), id + ': no part "' + h + '"');
    assert.match(body, /```mermaid\nflowchart LR\n[\s\S]*?```/, id + ': its question map');
    assert.ok(!/\bqc\.|\bframe\.|\bfield\.[a-z]+\.|undefined|NaN/.test(body), id + ': a word is missing');
    for (const [, path] of body.matchAll(/(?:src="|\]\()(https:\/\/raw\.githubusercontent\.com[^")]+)/g)) {
      assert.ok(path.startsWith(RAW + id + '/'), id + ': a picture from another thread');
      assert.ok(existsSync(new URL(path.slice(RAW.length), DIR)), id + ': ' + path.slice(RAW.length) + ' is not committed');
    }
    for (const [, q] of body.matchAll(/#\/q\/([a-z]+)/g)) assert.ok(IDS.includes(q), id + ': #/q/' + q + ' is not a core question');
  }
});

test('the threads are as make.mjs writes them: edit the branches\' home or start.mjs, never a thread', async () => {
  const { thread } = await import('../docs/discuss/make.mjs');
  for (const id of IDS) assert.equal(readFileSync(new URL(id + '.md', DIR), 'utf8'), thread(id), id + '.md differs from make.mjs: run node docs/discuss/make.mjs');
});

/* the living map (#757): the one link is Add to this question, a new post in the core questions' discussions with the
   question filled in, opened apart */
test('each card has one Discuss link, to the core questions\' discussions', async () => {
  const { cardHtml, DISCUSS } = await import('../src/v2/qcard.js');
  assert.match(DISCUSS, /\/discussions\/.*category=core-questions/);
  for (const id of IDS) {
    const h = cardHtml(id);
    assert.equal(h.split('href="' + DISCUSS).length - 1, 1, id);
    assert.equal((h.match(/href="[^"]*\/discussions/g) || []).length, 1, id + ': no other link to the discussions');
    assert.match(h, new RegExp('href="' + DISCUSS.replace(/[.?]/g, '\\$&') + '[^"]*" target="_blank" rel="noopener"'), id + ': opened apart');
  }
});
