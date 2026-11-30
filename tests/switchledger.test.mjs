// Switch attempts in the ledger (#612): a try with a switch's short word (sw), checked by the switch engine, replayed by
// src/engines/ledger.js, drawn as points on the 60 mV front (switchAttemptsAt), and tried through the open port
// (src/engines/api.js trySwitch, the MCP tool try_switch) with the same numbers as the lab. The ledger guard allows one
// new entry file a pull request, so the second example lives here as a fixture; malformed entries are fixtures too
// (a refused file fails tests/ledger.test.mjs).
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collect } from '../scripts/ledger.mjs';
import { settle, settled, draft, tryEntry, checkEntry, fileOf, switchAttemptsAt, switchFacts } from '../src/engines/ledger.js';
import * as SW from '../src/engines/switch.js';
import * as API from '../src/engines/api.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

const EN = readWords();
useTexts(EN, 'en');
const DAY = '2026-11-30', EXAMPLE = '2026-11-30-try-lab-switch-si-gaa-nc-1ykq';
const att = (o = {}, name = 'agent switch') => draft(Object.assign({ kind: 'try', sw: 'ge/gaa/tunnel', by: 'Switch Agent', made: 'ai', ai: 'An agent trying every way to switch', words: 'Germanium, tunnelling.' }, o), name, DAY);
/* the second example: an agent's invented material, inside the band (a guess to a machine, not to the front) */
const OWN = SW.specKey({ mat: 'own', shape: 'gaa', mech: 'therm', own: { eg: 1.2, me: 1500, mh: 500, dit: 1e10 } });
const GUESS = SW.specKey({ mat: 'own', shape: 'gaa', mech: 'therm', own: { eg: 2.5, me: 100000, mh: 100000, dit: 1e10 } });

test('the example switch attempt replays: the engine\'s answer kept, a point on the 60 mV front', () => {
  const W = settled(), e = W.byId[EXAMPLE];
  assert.ok(e && e.ok, 'the example is in the ledger and passes');
  assert.equal(e.state, 'tried');
  assert.deepEqual(e.facts, switchFacts(SW.switchOf(SW.specOf('si/gaa/nc'))));
  assert.ok(e.facts.swing < SW.swingLimit(), 'steeper than the 60 mV line'); assert.ok(e.facts.goals.includes('factory'));
  const A = switchAttemptsAt(W), a = A.find(x => x.id === EXAMPLE);
  assert.equal(a.state, 'front'); assert.equal(a.x, e.facts.swing); assert.equal(a.y, e.facts.energy); assert.equal(a.agent, false);
  assert.ok(EN['ledger.state.' + e.state] && EN['ledger.rec.switch']);
});

test('two attempts replay and draw: people\'s and agents\' told apart, the front from the entries alone, a guess beating nothing', () => {
  const two = att({ sw: OWN, words: 'A material a little faster than silicon at its gap.' }, 'agent own switch'), g = att({ sw: GUESS, words: 'Fast and wide: outside the band.' }, 'agent guess switch');
  const W = settle(collect().concat([two, g])), A = switchAttemptsAt(W);
  assert.deepEqual(W.refused.map(e => e.id + ': ' + e.reason), []);
  assert.deepEqual(A.map(a => a.id), [EXAMPLE, two.id, g.id].sort().filter(id => A.some(a => a.id === id)), 'in the order kept');
  const o = A.find(a => a.id === two.id), q = A.find(a => a.id === g.id), ex = A.find(a => a.id === EXAMPLE);
  assert.equal(o.agent, true); assert.equal(o.guess, false); assert.equal(W.byId[two.id].facts.own, true);
  /* the invented material is on the front only if nothing beats it on both swing and energy */
  assert.equal(o.state, ex.x <= o.x && ex.y <= o.y ? 'beaten' : 'front');
  assert.equal(q.guess, true); assert.equal(q.state, 'guess'); assert.equal(W.byId[g.id].state, 'guess');
  assert.deepEqual(W.byId[g.id].facts.goals, [], 'a guess wins nothing');
  assert.equal(ex.state, 'front', 'a guess never pushes a real attempt off the front');
  /* replayed in any order, the same */
  const B = settle(collect().concat([two, g]).reverse());
  assert.deepEqual(switchAttemptsAt(B).map(a => [a.id, a.state]), A.map(a => [a.id, a.state]));
});

test('a malformed switch attempt is refused with a reason, never thrown on', () => {
  const W = settled(), why = o => checkEntry(att(o), W).reason;
  assert.equal(why({ sw: 'si/fin' }), 'sw', 'not the engine\'s spelling');
  assert.equal(why({ sw: 'graphene/fin/therm' }), 'sw', 'a shape the material does not come in');
  assert.equal(why({ sw: 'unobtainium/gaa/therm' }), 'sw');
  assert.equal(why({ sw: 42 }), 'sw'); assert.equal(why({ sw: { mat: 'si' } }), 'sw');
  assert.equal(why({ sw: 'si/gaa/therm'.padEnd(81, 'x') }), 'sw');
  assert.equal(why({ sw: 'graphene/sheet/therm' }), 'swLeaks', 'graphene never turns off');
  assert.equal(why({ sw: 'si/gaa/nc', machine: 'wildfire' }), 'fields'); assert.equal(why({ arch: {} }), 'fields'); assert.equal(why({ front: 'eff.geo', plan: { p: 0, n: 0 } }), 'fields');
  assert.equal(why({ words: 'x'.repeat(301) }), 'words');
  assert.equal(checkEntry(draft({ kind: 'try', sw: 'si/gaa/nc', by: 'Ada', made: 'person', ai: '' }, 'ada switch', DAY), W).reason, 'same', 'new among the attempts');
  assert.equal(why({ ai: '' }), 'sayAI');
  for (const r of ['sw', 'swLeaks', 'fields', 'same']) assert.ok(EN['ledger.no.' + r], r + ' has words');
  /* a bad one among good ones: refused alone, the rest replay */
  const S = settle(collect().concat([att({ sw: 'si/fin' }, 'bad one'), att({}, 'good one')]));
  assert.equal(S.refused.length, 1); assert.equal(switchAttemptsAt(S).length, 2);
});

test('the port tries a switch as the lab does, reads the attempts, and prepares an attempt for a person to send', () => {
  const R = API.trySwitch({ sw: 'si/gaa/nc' }), r = SW.switchOf(SW.specOf('si/gaa/nc'));
  assert.equal(R.sw, 'si/gaa/nc'); assert.deepEqual(R.switch, switchFacts(r));
  assert.deepEqual(R.goals, r.goals); assert.equal(R.line60, +SW.swingLimit().toPrecision(4));
  assert.ok(R.attempts.some(a => a.id === EXAMPLE && a.state === 'front' && a.swing === r.swing.toPrecision(4) * 1));
  assert.ok(R.how && R.note);
  /* the same switch by its parts */
  assert.deepEqual(API.trySwitch({ mat: 'si', shape: 'gaa', mech: 'nc' }).switch, R.switch);
  /* an invented material by its dials */
  const O = API.trySwitch({ mat: 'own', shape: 'gaa', mech: 'therm', own: { eg: 1.2, me: 1500, mh: 500, dit: 1e10 } });
  assert.equal(O.sw, OWN); assert.equal(O.switch.own, true);
  assert.equal(API.trySwitch({ sw: 'si/fin' }).ok, false);
  /* with kind: the entry, as the ledger checks it; one already kept is refused */
  const P = API.trySwitch({ sw: 'ge/gaa/tunnel', words: 'Tunnelling in germanium.', author: 'Switch Agent', kind: 'ai', ai: 'searched the ways to switch' });
  assert.equal(P.ok, true, P.reason); assert.ok(P.entry.path.startsWith('community/ledger/') && P.entry.id.includes('-try-'));
  assert.equal(JSON.parse(P.entry.file).sw, 'ge/gaa/tunnel'); assert.deepEqual(P.facts, switchFacts(SW.switchOf(SW.specOf('ge/gaa/tunnel'))));
  assert.equal(API.trySwitch({ sw: 'si/gaa/nc', author: 'Ada', kind: 'person' }).ok, false);
  assert.equal(API.trySwitch({ sw: 'si/gaa/fin', kind: 'ai' }).ok, false);
  assert.equal(API.trySwitch({ sw: 'ge/gaa/tunnel', kind: 'ai' }).ok, false, 'an agent says how AI was used');
});
