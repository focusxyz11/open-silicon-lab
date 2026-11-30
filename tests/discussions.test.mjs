/* The discussions' poster (scripts/post-discussions.mjs, #663): reads a thread's front matter and picks the files. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, pick } from '../scripts/post-discussions.mjs';

test('a thread file gives its title, label and body', () => {
  const t = parse('---\ntitle: Emergence: when do parts do what none can alone?\nlabel: q:emerge\n---\n\n> The question\n\nBody.\n');
  assert.equal(t.title, 'Emergence: when do parts do what none can alone?');
  assert.equal(t.label, 'q:emerge');
  assert.match(t.body, /^> The question/);
});

test('a file without front matter, a title or a body is refused', () => {
  assert.throws(() => parse('Just text'));
  assert.throws(() => parse('---\nlabel: q:x\n---\nBody'));
  assert.throws(() => parse('---\ntitle: T\n---\n   '));
});

test('one question or all, never the README', () => {
  const files = ['emerge.md', 'body.md', 'README.md', 'capture.mjs'];
  assert.deepEqual(pick(files, 'all'), ['body', 'emerge']);
  assert.deepEqual(pick(files, 'emerge'), ['emerge']);
  assert.throws(() => pick(files, 'time'));
});
