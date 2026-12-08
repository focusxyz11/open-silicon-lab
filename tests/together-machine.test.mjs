/* Together at the machine (#1082, src/engines/together-machine.js): the hearing aid's filter served by a team of its
   forms at once, judged by the machine's energy a sound at the accuracy the need asks. Seeded and pure; each form's
   energy and rules are the machine engine's (goalVerdict, read), the accuracy model's figures are marked guesses, and
   the judge is honest both ways: a vote where every sound is easy costs more than the best form alone and gains
   nothing; a hand-off from in-memory compute to a field-programmable fabric beats the field's best single form. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/engines/together-machine.js';
import { run, fan, trace, fanSeed, HISTORIES } from '../src/engines/together.js';
import { goalVerdict, startPlan, formsOf } from '../src/engines/machine.js';
import { GOALS } from '../src/data/blocks.js';

const least = GOALS.hearing.find(g => g.id === 'least');

test('the dials are held to their ranges, and the team is up to three of the part\'s forms in order of cost', () => {
  assert.deepEqual(T.dialsOf({}), { need: 'hearing', goal: 'least', forms: ['matter:cim', 'liquid:fpga'], rule: 'vote', trust: 0.8, check: 0, hard: 0.2, bar: 0.99 });
  assert.deepEqual(T.dialsOf({ forms: ['liquid:fpga', 'nope', 'matter:cim', 'matter:cim'] }).forms, ['matter:cim', 'liquid:fpga'], 'distinct, known, cheapest first');
  assert.equal(T.dialsOf({ forms: formsOf('learner') }).forms.length, T.TEAM);
  const d = T.dialsOf({ rule: 'nope', trust: 7, check: -3, hard: 2, bar: 0.5, need: 'nope', goal: 'nope' });
  assert.equal(d.rule, 'vote'); assert.equal(d.trust, 1); assert.equal(d.check, 0); assert.equal(d.hard, 1); assert.equal(d.bar, 0.9);
  assert.equal(d.need, 'hearing'); assert.equal(d.goal, 'least');
  assert.equal(T.partOf({ parts: [{ id: 'a', block: 'core' }, { id: 'b', block: 'learner' }] }).id, 'b', 'the need\'s learner');
});

test('seeded, no Math.random, on the shared engine; every guess is in the registry, in its range, and a side names it', () => {
  const o = { rule: 'handoff', forms: ['matter:cim', 'matter:spikes', 'liquid:fpga'] };
  assert.deepEqual(T.history(o, 7), T.history(o, 7));
  assert.deepEqual(T.history(o, 7), run(T.model(o), 7));
  const src = readFileSync(new URL('../src/engines/together-machine.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  assert.ok(/from '\.\/together\.js'/.test(src), 'on the shared engine');
  assert.ok(/from '\.\/machine\.js'/.test(src), 'on the machine engine');
  for (const [id, g] of Object.entries(T.GUESSES)) {
    assert.equal(g.status, 'guess'); assert.equal(g.f, 'idea'); assert.equal(g.by, 'together-machine');
    assert.equal(typeof T[g.at], 'number', id + ': ' + g.at + ' is an export');
    assert.ok(g.range[0] < g.range[1] && T[g.at] >= g.range[0] && T[g.at] <= g.range[1], id + ': in its range');
    assert.ok(Object.values(T.PARTS).some(l => l.includes(id)), id + ': a side leans on it');
  }
  for (const l of Object.values(T.PARTS)) for (const id of l) assert.ok(T.GUESSES[id], id + ' is in the registry');
});

test('a fan of a hundred is together.js\'s fan, value for value, and every rule hears the same sounds on a seed', () => {
  const o = { rule: 'handoff' }, c = T.cost(o), f = fan(T.model(o), HISTORIES, 1);
  assert.equal(c.runs.length, HISTORIES); assert.deepEqual(c.runs, f);
  assert.equal(c.sounds, HISTORIES * T.SOUNDS); assert.equal(c.right, f.reduce((a, h) => a + h.right, 0));
  for (let i = 0; i < 5; i++) {
    const seed = fanSeed(1, i), hard = rule => trace(T.model({ rule }), seed, st => st.last && st.last.hard).frames.slice(1);
    assert.deepEqual(hard('vote'), hard('handoff'), 'seed ' + seed);
  }
});

test('the machine engine is read, never recomputed: one form alone costs what goalVerdict says, its won and binding are goalVerdict\'s', () => {
  for (const f of ['matter:cim', 'liquid:fpga', 'software', 'circuit']) {
    const v = goalVerdict('hearing', Object.assign(startPlan('hearing'), { filter: f }), least);
    const h = T.history({ forms: [f] }, 3), j = T.judge({ forms: [f] }, { k: 4 });
    assert.ok(Math.abs(h.energy - v.figures.find(x => x.id === 'energy').now) < 1e-9, f + ': its energy');
    assert.equal(j.members[0].won, v.won, f + ': won'); assert.deepEqual(j.members[0].binding, v.binding, f + ': binding');
  }
  const U = T.unitsOf({});
  assert.equal(U.forms['matter:cim'].won, true, 'in-memory compute alone is the machine engine\'s least energy');
  /* a form that breaks a rule of the machine breaks the team: the need's (a circuit cannot change), the goal's (the rover's exact nav) */
  const c = T.judge({ forms: ['matter:cim', 'circuit'] }, { k: 4 });
  assert.equal(c.verdict, 'breaks'); assert.deepEqual(c.binding, { form: 'circuit', by: 'miss', rule: 'change', part: 'filter' }); assert.equal(c.credited, false);
  const r = T.judge({ need: 'rover', goal: 'exact', forms: ['matter:cim', 'liquid:fpga'], rule: 'handoff' }, { k: 4 });
  assert.equal(r.verdict, 'breaks'); assert.equal(r.binding.by, 'goal'); assert.equal(r.binding.rule, 'exact');
});

test('the parts of the judge move the right way: an inexact form alone misses the bar, less trust wakes the dear form less', () => {
  const cim = T.judge({ forms: ['matter:cim'] });
  assert.equal(cim.verdict, 'wrong', 'the cheapest form alone is under the bar: ' + cim.accuracy.mid.toFixed(3));
  assert.equal(cim.field.form, 'liquid:fpga', 'the field\'s best at the bar is the cheapest exact form');
  const lo = T.judge({ rule: 'handoff', trust: 0.5 }), hi = T.judge({ rule: 'handoff', trust: 0.95 });
  assert.ok(lo.uses['liquid:fpga'] < hi.uses['liquid:fpga'] && lo.energy < hi.energy && lo.accuracy.mid < hi.accuracy.mid);
  assert.equal(lo.verdict, 'wrong', 'too little trust is cheaper and under the bar');
  /* feedback: with no hard sounds the dear form never wakes, the cheap one drifts under the bar; a check every 20 sounds holds it */
  const drift = T.judge({ rule: 'handoff', hard: 0 }), checked = T.judge({ rule: 'handoff', hard: 0, check: 20 });
  assert.equal(drift.verdict, 'wrong'); assert.equal(checked.verdict, 'beats');
  assert.ok(checked.energy > drift.energy, 'checks cost energy');
});

test('acting together that loses: a vote of three forms when every sound is easy costs more than the best form alone and gains nothing', () => {
  const j = T.judge({ rule: 'vote', forms: ['matter:cim', 'matter:spikes', 'liquid:fpga'], hard: 0 });
  assert.equal(j.k, HISTORIES);
  assert.equal(j.verdict, 'loses'); assert.equal(j.credited, false);
  assert.equal(j.alone.form, 'liquid:fpga');
  assert.ok(j.energy > 1.1 * j.alone.energy, 'energy ' + (j.energy / j.alone.energy).toFixed(2) + ' times the fabric\'s alone');
  assert.ok(j.accuracy.mid <= j.alone.accuracy.mid, 'and no more sounds right');
  /* the obvious team, both forms answering every sound, loses too */
  assert.equal(T.judge({}).verdict, 'loses');
  /* credit is also against your own best (#755): a worse best of your own is beaten, though the vote still loses */
  const own = T.judge({ rule: 'vote', forms: ['matter:cim', 'matter:spikes', 'liquid:fpga'], hard: 0 }, { own: j.energy * 2 });
  assert.equal(own.verdict, 'loses'); assert.ok(own.beatsOwn && own.credited && !own.beatsField);
});

test('acting together that pays: a hand-off from in-memory compute to the fabric beats the field\'s best at the bar', () => {
  const j = T.judge({ rule: 'handoff', forms: ['matter:cim', 'liquid:fpga'], trust: 0.8, hard: 0.2 });
  assert.equal(j.verdict, 'beats'); assert.ok(j.credited && j.beatsField);
  assert.ok(j.accuracy.lo >= j.dials.bar, 'at the bar: ' + j.accuracy.lo.toFixed(4));
  assert.equal(j.field.form, 'liquid:fpga');
  assert.ok(j.energy < j.field.energy / 2, 'under half the field\'s energy a sound: ' + (j.energy / j.field.energy).toFixed(2));
  assert.ok(j.uses['liquid:fpga'] < 0.25, 'the fabric wakes for under a quarter of the sounds');
  assert.equal(j.members.some(m => m.won), true, 'and the machine engine\'s own verdict is shown, not weighed');
  const again = T.judge({ rule: 'handoff' }, { own: j.energy });
  assert.equal(again.beatsOwn, false); assert.equal(again.credited, true);
});
