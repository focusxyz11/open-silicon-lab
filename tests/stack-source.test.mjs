// Where a rung's numbers come from, on Your stack's cards (#751, src/v2/stack/source.js, docs/PATH.md "Made from and
// the model"): Made from names the part a rung's figures are read off and every part below it, by the ids the lineage
// engine gives (src/engines/lineage.js), each linking to where it is made; the model is the card of the engine the
// rung's mark names (src/data/models.js), with what moves it most computed, and at the mind the energy of one answer's
// two rival models, both shown. Every input and output of a card has its words, so a new one is never shown bare.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';
import { esc } from '../src/core/esc.js';
import { madeOf, madeHtml, modelHtml, modelsAt, movesOf, cardOf, energyRival, SOURCE } from '../src/v2/stack/source.js';
import { partsOf } from '../src/engines/chiprecord.js';
import { CARDS, RIVALS } from '../src/data/models.js';
import { KINDS } from '../src/engines/lineage.js';
import * as P from '../src/engines/path.js';
import * as A from '../src/engines/arch.js';
import { EXAMPLE, RUNGS } from '../src/data/path.js';

const EN = readWords(); useTexts(EN);
const ALU = { p: 'alu' };
const today = () => { const st = P.stackOf(A.TODAY, EXAMPLE, 'phone'); return { st, R: P.carry(st) }; };

test('Made from names the part a rung is read off first, then every part below it, each linked to where it is made', () => {
  const { st, R } = today(), Pp = partsOf(st, ALU, R);
  const atom = madeOf(st, ALU, R, 'atom'), chip = madeOf(st, ALU, R, 'chip');
  assert.deepEqual(atom.ids.map(x => x.id), [Pp.switch.id], 'the atom\'s figures are the switch\'s material');
  assert.equal(chip.part, Pp.chip.id);
  assert.equal(chip.ids[0].id, Pp.chip.id); assert.ok(chip.ids[0].own);
  assert.deepEqual(chip.ids.slice(1).map(x => x.id).sort(), [Pp.switch.id, Pp.slice.id].sort(), 'the chip is made of your switch and your slice');
  chip.ids.forEach(x => assert.equal(x.href, SOURCE[x.kind], x.kind + ' links to where it is made'));
  const h = madeHtml(chip, { mine: true });
  chip.ids.forEach(x => assert.ok(h.includes(x.id) && h.includes('href="' + x.href + '"')));
  assert.ok(h.includes(EN['sk.src.made']));
});

test('a new switch names a new id on every rung above it, and a carrier with no switch names none', () => {
  const { st, R } = today(), was = madeOf(st, ALU, R, 'mind').ids.map(x => x.id), sw0 = madeOf(st, ALU, R, 'atom').ids[0].id;
  const st2 = P.stackOf(A.TODAY, Object.assign({}, EXAMPLE, { mat: 'ge' }), 'phone'), R2 = P.carry(st2), now = madeOf(st2, ALU, R2, 'mind').ids.map(x => x.id), sw1 = madeOf(st2, ALU, R2, 'atom').ids[0].id;
  assert.notEqual(now[0], was[0], 'the chip is another part');
  assert.notEqual(sw1, sw0);
  assert.ok(now.includes(sw1) && !now.includes(sw0), 'the new switch is named, the old one is gone');
  const g = Object.assign({}, A.TODAY, { carrier: 'light' }), st3 = P.stackOf(g, EXAMPLE, 'phone'), R3 = P.carry(st3), M3 = madeOf(st3, ALU, R3, 'mind');
  assert.ok(M3 && M3.ids.every(x => x.kind !== 'switch'));
});

test('the model is the card of the engine the mark names; what moves it most is computed, and its rival shown where one exists', () => {
  assert.equal(modelsAt('gate', { f: 'idea', by: 'path' }).card.engine, 'path');
  assert.equal(modelsAt('atom', { f: 'figures', by: 'switch' }).card.engine, 'switch');
  assert.equal(modelsAt('gate', { f: 'idea', by: 'path' }).rival, null);
  const mv = movesOf(cardOf('path'));
  assert.ok(mv.length >= 1 && mv[0].swing > 0 && CARDS.path.keys.includes(mv[0].key));
  const R = energyRival();
  assert.ok(R && R.alone > R.served && R.ratio > 1, 'one at a time spends more than a served answer');
  const mind = modelHtml('mind', { f: 'idea', by: 'path' });
  assert.ok(mind.includes('data-skmodel="path"') && mind.includes('data-skrival="' + RIVALS.energy.differs + '"'), 'the mind shows the carry and the two rival models');
  assert.ok(mind.includes(esc(EN['sk.src.alone'])) && mind.includes(esc(EN['model.path.assumes.today'])));
  const gate = modelHtml('gate', { f: 'idea', by: 'path' });
  assert.ok(gate.includes(esc(EN['sk.src.none'])) && !gate.includes('data-skrival'), 'a model with no rival says so');
  assert.ok(modelHtml('chip', { f: 'idea', by: 'stations' }).includes(esc(EN['sk.src.notYet'])), 'an engine with no card says so');
  /* the phone gets less on purpose: no assumptions, one line of what moves most, no lead */
  const ph = modelHtml('mind', { f: 'idea', by: 'path' }, { phone: true });
  assert.ok(ph.length < mind.length && !ph.includes(esc(EN['model.path.assumes.today'])) && (ph.match(/data-skin=/g) || []).length === 1);
});

test('every input, output and engine of a card, and every kind of part, has its words', () => {
  for (const [e, C] of Object.entries(CARDS)) {
    assert.ok('sk.src.name.' + e in EN, 'sk.src.name.' + e);
    if (e === 'budget') continue;   /* shown as its rival pair, not by its nudges (a whole number moves a whole step) */
    C.keys.forEach(k => assert.ok('sk.src.in.' + k in EN, 'sk.src.in.' + k));
    C.out.forEach(o => assert.ok('sk.src.out.' + e + '.' + o in EN, 'sk.src.out.' + e + '.' + o));
  }
  KINDS.forEach(k => assert.ok('sk.src.kind.' + k in EN, 'sk.src.kind.' + k));
  RUNGS.forEach(r => assert.equal(typeof modelHtml(r, { f: 'computed', by: 'path' }), 'string'));
});
