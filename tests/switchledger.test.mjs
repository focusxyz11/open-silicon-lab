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
  /* the invented material is on the front only if nothing beats it on the engine's four counts (#1194) */
  const pt = a => ({ swing: a.x, energy: a.y, speed: a.speed, ready: a.ready });
  assert.equal(o.state, SW.beats(pt(ex), pt(o)) ? 'beaten' : 'front');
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

/* #1194: an AI with only the port beat the two-count front (swing and energy) by switching silicon's gate-all-around
   switch to tunnelling, at under 1% of silicon's speed. The front now weighs four counts (src/engines/switch.js
   FRONT_AXES): swing, energy, speed and how sure it is to be made. No switch wins on all four, so joining the front is a
   trade-off a person weighs, and the AI's exact winning switch no longer wins by itself */
const pt = a => ({ swing: a.x, energy: a.y, speed: a.speed, ready: a.ready });
const KNOWN = [...new Set(SW.MATERIAL_IDS.flatMap(mat => SW.SHAPE_IDS.flatMap(shape => SW.MECH_IDS.map(mech => SW.specKey({ mat, shape, mech })))))];
test('the switch front weighs a trade-off: the AI\'s tunnelling switch joins it beside the example and pushes nothing off (#1194)', () => {
  const TUN = 'si/gaa/tunnel', tun = SW.pointOf(switchFacts(SW.switchOf(SW.specOf(TUN)))), nc = SW.pointOf(switchFacts(SW.switchOf(SW.specOf('si/gaa/nc'))));
  /* the trade-off: tunnelling is steeper and spends less, but is far slower; neither beats the other */
  assert.ok(tun.swing < nc.swing && tun.energy < nc.energy && tun.speed < nc.speed / 100, 'steeper and cheaper, under a hundredth of the speed');
  assert.equal(SW.beats(tun, nc), false); assert.equal(SW.beats(nc, tun), false);
  /* kept beside the example, as the AI's attempt would be: both on the front, neither displaced */
  const ai = att({ sw: TUN, words: 'Tunnelling in silicon, gate all around.' }, 'agent si tunnel'), W = settle(collect().concat([ai])), A = switchAttemptsAt(W);
  assert.deepEqual(W.refused.map(e => e.id), []);
  assert.equal(A.find(a => a.id === ai.id).state, 'front'); assert.equal(A.find(a => a.id === EXAMPLE).state, 'front', 'the example stays on the front');
  /* through the port, as the AI tried it: it joins, it does not beat */
  const R = API.trySwitch({ sw: TUN, words: 'Tunnelling in silicon.', author: 'Switch Agent', kind: 'ai', ai: 'the weekly AI-alone test' });
  assert.equal(R.ok, true, R.reason);
  assert.equal(R.standing.verdict, 'joins'); assert.deepEqual(R.standing.displaces, []);
  assert.deepEqual(R.standing.axes.map(a => [a.axis, a.better]), SW.FRONT_AXES);
  assert.deepEqual(R.front.axes.map(a => a.axis), ['swing', 'energy', 'speed', 'ready']); assert.deepEqual(R.front.yours, tun);
  /* no switch the engine knows wins on all four: the front of every clean known switch holds several trade-offs,
     the steepest (tunnelling) and the fastest among them, and none of them beats every other */
  const all = KNOWN.map(k => SW.switchOf(SW.specOf(k))).filter(r => r.clean).map(r => ({ k: SW.specKey(r.spec), p: SW.pointOf(switchFacts(r)) }));
  const front = all.filter(a => !all.some(b => b !== a && SW.beats(b.p, a.p)));
  assert.ok(front.length >= 3, front.map(f => f.k).join(', '));
  assert.ok(front.some(f => f.k === TUN) && front.some(f => f.k === 'si/gaa/nc'));
  assert.ok(!front.some(a => front.every(b => b === a || SW.beats(a.p, b.p))), 'no one switch beats the whole front');
  /* a material of your own at the band's edge buys speed with certainty: faster than the example at its swing and
     energy, but nobody has made it, so it joins the front and pushes no switch that has been made off it */
  const B = SW.band(0.9), mine = att({ sw: SW.specKey({ mat: 'own', shape: 'gaa', mech: 'nc', own: { eg: 0.9, me: B.me, mh: B.mh, dit: 1e10 } }), words: 'As fast as the band allows.' }, 'agent own edge');
  const W2 = settle(collect().concat([mine])), o = switchAttemptsAt(W2).find(a => a.id === mine.id), ex = switchAttemptsAt(W2).find(a => a.id === EXAMPLE);
  assert.equal(o.guess, false); assert.ok(o.speed > ex.speed && o.x <= ex.x && o.y <= ex.y, 'faster, as steep, as cheap');
  assert.equal(o.state, 'front'); assert.equal(ex.state, 'front', 'certainty is a count: a material nobody has made does not push a made switch off');
});

test('the switch attempts kept before the four-count front replay with the states they had (#1194: the ledger is never edited)', () => {
  const BEFORE = '2026-12-09', W = settled(), A = switchAttemptsAt(W).filter(a => a.id < BEFORE);
  assert.ok(A.length >= 1);
  /* the two-count rule as it was: steeper and cheaper (or one equal and the other better), an equal earlier one ahead */
  const old = A.filter(a => !a.guess), better = (o, a) => o.x <= a.x && o.y <= a.y && (o.x < a.x || o.y < a.y);
  const was = A.map(a => [a.id, a.guess ? 'guess' : old.some(o => o !== a && (better(o, a) || (o.n < a.n && o.x === a.x && o.y === a.y))) ? 'beaten' : 'front']);
  const now = switchAttemptsAt(settle(collect().filter(e => !(e.sw != null && e.id >= BEFORE)))).map(a => [a.id, a.state]);
  assert.deepEqual(now, was);
});
