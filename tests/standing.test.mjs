// Where a submission stands on its front (#1065, src/engines/ledger.js standingOf, the port's entryOut): beats, joins or
// behind, on which axes, and what it pushes off the front, read from the lab's own standings (settle), never worked out
// a second way. Fixtures are drafts in memory, dated 2099 so they sort last and never depend on today's date; no file
// is written into community/ledger.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settle, settled, draft, standingOf, machineAttemptsAt, attemptsAt } from '../src/engines/ledger.js';
import { collect } from '../scripts/ledger.mjs';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';
import { assemble } from '../src/engines/machine.js';
import { LEVERS } from '../src/engines/budget.js';
import { geoEffFront } from '../src/engines/lens.js';
import * as API from '../src/engines/api.js';

const EN = readWords();
useTexts(EN, 'en');
const BASE = collect(), DAY = '2099-01-01', WHO = { by: 'Standing Test', made: 'ai', ai: 'A test of where a submission stands.' };
const VERDICTS = ['beats', 'joins', 'behind'];
const shape = (s, more = []) => {
  assert.ok(VERDICTS.includes(s.verdict), s.verdict);
  s.axes.forEach(a => { assert.ok(['lower', 'higher'].includes(a.better)); assert.equal(typeof a.axis, 'string'); });
  const ids = new Set(BASE.map(e => e.id).concat(more));
  s.displaces.forEach(id => assert.ok(ids.has(id), id + ' is in the ledger'));
  if (s.beatenBy) assert.ok(ids.has(s.beatenBy));
  if (s.verdict === 'beats') assert.ok(s.displaces.length > 0);
  if (s.verdict === 'joins') assert.equal(s.displaces.length, 0);
  if (s.verdict === 'behind') { assert.equal(s.displaces.length, 0); assert.deepEqual(s.leads, []); }
};

test('the energy puzzle: a plan beats, joins or is behind the front, on joules, seconds and accuracy at once', () => {
  const at = k => LEVERS.find(l => l.id === k).values, found = {};
  for (const home of at('home')) for (const precision of at('precision')) for (const batch of at('batch')) for (const adcBits of at('adcBits')) for (const clock of at('clock')) {
    if (VERDICTS.every(v => found[v])) break;
    const plan = { home, precision, batch, adcBits, clock, cim: true, pue: 1.1, optics: 'cpo' };
    const e = draft(Object.assign({ kind: 'try', puzzle: 'energy', plan }, WHO), 'standing test', DAY), s = standingOf(e, BASE);
    if (s && !found[s.verdict]) found[s.verdict] = s;
  }
  assert.deepEqual(VERDICTS.filter(v => found[v]), VERDICTS, 'each verdict is found');
  Object.values(found).forEach(s => { shape(s); assert.equal(s.front, 'energy'); assert.deepEqual(s.axes.map(a => a.axis), ['joules', 'seconds', 'snrDb']); });
  assert.ok(found.beats.leads.length > 0, 'what beats the front leads on an axis');
  assert.equal(found.joins.beatenBy, null, 'nothing kept is as good on every axis as what joins');
  assert.ok(found.behind.beatenBy, 'behind someone');
});

test('the energy plan of the port test (#1040): less energy, the same accuracy, slower, joins the front and is the new best', () => {
  const r = API.submitAttempt({ plan: { home: 'sram', precision: 'fp8', batch: 256, cim: true, clock: 1.5, pue: 1.1, optics: 'cpo', adcBits: 4 }, kind: 'ai', ai: 'A test agent.' });
  assert.equal(r.ok, true);
  const s = r.standing; shape(s);
  assert.equal(s.verdict, 'joins'); assert.ok(s.leads.includes('joules')); assert.equal(s.newBest, true);
  assert.ok(s.says.startsWith(EN['api.stand.joins'])); assert.equal(s.note, EN['api.stand.note']);
});

test('a machine, the block\'s front, a switch and a design each get a standing; a kind with no front gets none', () => {
  const m = API.submitMachine({ need: 'radio', plan: assemble('radio').picks[0].plan, kind: 'ai', ai: 'A test agent: the engine\'s own pick.' });
  if (m.ok) { shape(m.standing); assert.equal(m.standing.front, 'machine:radio'); assert.deepEqual(m.standing.axes.map(a => a.axis), ['energy', 'changes', 'exact', 'days']); }
  const f = API.submitFront({ plan: { p: 0.9, n: 0.9 }, kind: 'ai', ai: 'A test agent.' });
  if (f.ok) { shape(f.standing); assert.equal(f.standing.front, 'front:eff.geo'); assert.deepEqual(f.standing.axes.map(a => a.axis), ['blockJoulesPerAnswer', 'hottestPatch']); }
  const sw = API.trySwitch({ sw: 'ge/gaa/tunnel', kind: 'ai', ai: 'A test agent.' });
  if (sw.ok) { shape(sw.standing); assert.equal(sw.standing.front, 'switch'); }
  assert.ok([m, f, sw].some(r => r.ok), 'at least one of them is new to the ledger');
  /* a design: the first right half adder joins its empty front alone; a bigger, slower one behind it is behind */
  const half = API.proposeDesign({ need: 'half', code: 'sum = a ^ b;\ncarry = a & b;', kind: 'ai', ai: 'A test agent.' });
  shape(half.standing); assert.equal(half.standing.front, 'design:half');
  const D1 = draft(Object.assign({ kind: 'design', piece: 'half', title: 'Small', code: 'sum = a ^ b;\ncarry = a & b;' }, WHO), 'small half', '2099-01-01');
  const D2 = draft(Object.assign({ kind: 'design', piece: 'half', title: 'Big', code: 'sum = (a & ~b) | (~a & b);\ncarry = ~(~a | ~b);' }, WHO), 'big half', '2099-01-02');
  const big = standingOf(D2, BASE.concat([D1]));
  shape(big, [D1.id]); assert.equal(big.verdict, 'behind'); assert.equal(big.beatenBy, D1.id);
  const first = standingOf(D1, BASE.filter(e => !(e.kind === 'design' && e.piece === 'half')));
  assert.equal(first.verdict, 'joins'); assert.equal(first.first, true); assert.equal(first.newBest, true);
  assert.equal(standingOf(D1, BASE.concat([D2])).verdict, 'beats', 'the smaller one, sent after, beats the bigger');
  /* no front: a question, a refused entry */
  const q = draft(Object.assign({ kind: 'question', at: 'chip', q: 'Is there a front for questions?' }, WHO), 'q', DAY);
  assert.equal(standingOf(q, BASE), null);
  const r = API.proposeQuestion({ at: 'chip', question: 'Does a question stand on a front?', kind: 'ai', ai: 'A test agent.' });
  assert.equal(r.standing, undefined, 'absent, not null');
});

test('the lab agrees with the port: an entry the ledger keeps stands where standingOf says, with it sent last (#1065)', () => {
  const W = settled();
  /* the latest of each family: taken out and sent again, it is the last of its family, as a new entry would be */
  const lastOf = list => list.slice().sort((a, b) => (a.id < b.id ? 1 : -1))[0];
  const families = [lastOf(attemptsAt(W, 'energy')), ...Object.keys(W.machines).map(n => lastOf(machineAttemptsAt(W, n)))].filter(Boolean);
  assert.ok(families.length > 0);
  families.forEach(a => {
    const raw = BASE.find(e => e.id === a.id), s = standingOf(raw, BASE.filter(e => e.id !== a.id));
    assert.equal(s.verdict === 'behind', a.state === 'beaten', a.id);
    /* what it beat: on the front without it, beaten with it */
    const W0 = settle(BASE.filter(e => e.id !== a.id)), fam = a.puzzle ? W.puzzles[a.puzzle] : W.machines[a.machine];
    assert.deepEqual(s.displaces.slice().sort(), fam.filter(id => id !== a.id && W0.byId[id].state === 'front' && W.byId[id].state === 'beaten').sort(), a.id);
  });
});
