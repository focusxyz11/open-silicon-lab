// The AI jobs read the model's answers with json() (scripts/ai/lib.mjs). On 8 December 2026 the standards check
// crashed on most PRs with "Unexpected end of JSON input": an answer with prose around its JSON, or cut off, was read
// as an empty string. These cases pin the reader.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { json, ask, CUT_NOTE } from '../scripts/ai/lib.mjs';

test('json reads a bare object, a fenced block and an array', () => {
  assert.deepEqual(json('{"pass":true,"findings":[]}'), { pass: true, findings: [] });
  assert.deepEqual(json('Here it is:\n```json\n{"pass":false,"findings":["a.js:1: x"]}\n```\nDone.'), { pass: false, findings: ['a.js:1: x'] });
  assert.deepEqual(json('[1,2,3]'), [1, 2, 3]);
});

test('json skips a placeholder or a bracket in the prose before the answer', () => {
  assert.deepEqual(json('The key uses {n} and [sic] words. {"pass":true,"findings":[]}'), { pass: true, findings: [] });
});

test('json keeps braces inside strings and ignores words after the object', () => {
  assert.deepEqual(json('{"pass":false,"findings":["x.json:3: \\"{n} kB\\" has } in it"]} trailing words {'),
    { pass: false, findings: ['x.json:3: "{n} kB" has } in it'] });
});

test('an answer with no complete JSON throws an error that quotes it', () => {
  assert.throws(() => json('{"pass":false,"findings":["cut off at the token li'), /no complete JSON in the answer.*cut off/);
  assert.throws(() => json('I could not review this diff.'), /no complete JSON in the answer/);
  assert.throws(() => json(''), /no complete JSON/);
});

// #1188: the compare report stopped mid-table at its token limit with no word said. ask() now asks once more with twice
// the room, and an answer still cut ends with a marked line. fetch is stubbed: no network, no key used.
async function withFetch(replies, fn) {
  const real = globalThis.fetch, key = process.env.ANTHROPIC_API_KEY, rooms = [];
  process.env.ANTHROPIC_API_KEY = 'test';
  globalThis.fetch = async (_url, { body }) => { rooms.push(JSON.parse(body).max_tokens); const r = replies.shift();
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: r.text }], stop_reason: r.stop, usage: {} }) }; };
  try { return { out: await fn(), rooms }; } finally { globalThis.fetch = real; if (key === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = key; }
}

test('ask: an answer cut at the token limit is asked again with twice the room', async () => {
  const { out, rooms } = await withFetch([{ text: 'half', stop: 'max_tokens' }, { text: 'whole', stop: 'end_turn' }], () => ask({ prompt: 'p', maxTokens: 3000 }));
  assert.equal(out, 'whole');
  assert.deepEqual(rooms, [3000, 6000]);
});

test('ask: an answer still cut ends with the marked line, and a whole one is asked once', async () => {
  const cut = await withFetch([{ text: 'a', stop: 'max_tokens' }, { text: 'b', stop: 'max_tokens' }], () => ask({ prompt: 'p', maxTokens: 9000 }));
  assert.equal(cut.out, 'b' + CUT_NOTE);
  assert.deepEqual(cut.rooms, [9000, 16000]);
  const whole = await withFetch([{ text: 'ok', stop: 'end_turn' }], () => ask({ prompt: 'p' }));
  assert.equal(whole.out, 'ok');
  assert.deepEqual(whole.rooms, [4000]);
});
