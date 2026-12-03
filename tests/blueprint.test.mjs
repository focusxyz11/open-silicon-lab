// The blueprint's next architectures (src/data/blueprint.js NEXT): each leads somewhere real, and Spikes leads to its lab.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEXT } from '../src/data/blueprint.js';
import { CHALLENGES } from '../src/v2/game.js';

test('every next architecture leads to an address, and a lab address names a real challenge', () => {
  const ids = new Set(CHALLENGES.map(c => c.id));
  for (const n of NEXT) {
    assert.ok(n.href.startsWith('#/'), n.id + ': its href is an address');
    const m = /^#\/do\/([^/]+)/.exec(n.href);
    if (m) assert.ok(ids.has(m[1]), n.id + ': #/do/' + m[1] + ' is a real challenge');
  }
});

test('Spikes, like a brain leads to the spikes lab', () => {
  assert.equal(NEXT.find(n => n.id === 'spikes').href, '#/do/spikes');
});
