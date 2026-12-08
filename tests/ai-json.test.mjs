// The AI jobs read the model's answers with json() (scripts/ai/lib.mjs). On 8 December 2026 the standards check
// crashed on most PRs with "Unexpected end of JSON input": an answer with prose around its JSON, or cut off, was read
// as an empty string. These cases pin the reader.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { json } from '../scripts/ai/lib.mjs';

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
