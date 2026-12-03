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
  assert.ok(h.includes(EN['model.ui.made']));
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
  assert.ok(mind.includes(esc(EN['model.ui.alone'])) && mind.includes(esc(EN['model.path.assumes.today'])));
  const gate = modelHtml('gate', { f: 'idea', by: 'path' });
  assert.ok(gate.includes(esc(EN['model.ui.none'])) && !gate.includes('data-skrival'), 'a model with no rival says so');
  assert.ok(modelHtml('chip', { f: 'idea', by: 'stations' }).includes(esc(EN['model.ui.notYet'])), 'an engine with no card says so');
  /* the phone gets less on purpose: no assumptions, one line of what moves most, no lead */
  const ph = modelHtml('mind', { f: 'idea', by: 'path' }, { phone: true });
  assert.ok(ph.length < mind.length && !ph.includes(esc(EN['model.path.assumes.today'])) && (ph.match(/data-skin=/g) || []).length === 1);
});

test('every input, output and engine of a card, and every kind of part, has its words', () => {
  for (const [e, C] of Object.entries(CARDS)) {
    assert.ok('model.name.' + e in EN, 'model.name.' + e);
    if (e === 'budget') continue;   /* shown as its rival pair, not by its nudges (a whole number moves a whole step) */
    C.keys.forEach(k => assert.ok('model.in.' + k in EN, 'model.in.' + k));
    C.out.forEach(o => assert.ok('model.out.' + e + '.' + o in EN, 'model.out.' + e + '.' + o));
  }
  KINDS.forEach(k => assert.ok('model.kind.' + k in EN, 'model.kind.' + k));
  RUNGS.forEach(r => assert.equal(typeof modelHtml(r, { f: 'computed', by: 'path' }), 'string'));
});

// The same renderer beyond Your stack (#828, src/v2/modelcard.js): your chip as designed names its id and every part
// below it, a station of the line names the engine its figures are computed by, a ledger entry names the part it is
// built on or about, and an engine with a card shows it wherever it is drawn.
import { lineOf, lineHtml, cardHtml, stationEngine, tracesOf, traceHtml, codeHref } from '../src/v2/modelcard.js';
import { recordOf, madeAt } from '../src/engines/chiprecord.js';

test('the studio\'s chip names its id and its lineage, and each station of the line the engine of its figures', () => {
  const { st } = today(), rec = recordOf(st, { p: 'half' }, null), D = rec.designed;
  assert.ok(!D.broken, 'the lab\'s example half adder makes a chip that goes down the whole line');
  const L = lineOf(D.part);
  assert.equal(L.ids[0].id, D.part); assert.equal(L.ids[0].kind, 'chip');
  for (const id of Object.values(D.from).filter(Boolean)) assert.ok(L.ids.some(x => x.id === id), 'the chip names ' + id + ', a part it was made from');
  const h = lineHtml(D.part, { mine: true });
  assert.ok(h.includes('data-skmade="' + D.part + '"') && h.includes('class="sk-src sk-made mc-src mc-made"'));
  assert.equal(lineHtml('p-000000000000'), '', 'a part this page never made has no lineage to draw');
  const by = s => stationEngine(madeAt(rec, s).report);
  assert.equal(by('print'), 'litho'); assert.equal(by('wires'), 'fabline'); assert.equal(by('test'), 'chip'); assert.equal(by('pkg'), 'tiers');
  for (const e of ['design', 'litho', 'fabline', 'chip', 'tiers']) {
    const c = cardHtml(e, { f: 'computed', by: e });
    assert.ok(c.includes('data-skmodel="' + e + '"') && c.includes(esc(EN['model.name.' + e])) && !c.includes(esc(EN['model.ui.notYet'])), e + ' shows its card');
    assert.ok((cardHtml(e, null, { phone: true }).match(/data-skin=/g) || []).length <= 1, e + ': the phone keeps one line of what moves most');
  }
  assert.ok(cardHtml('lens', null, { code: true }).includes('href="' + codeHref('lens') + '"'), 'an engine with no card links to its code');
});

test('a ledger entry names the part it is built on or about, by its id, escaped, with what this page knows below it', () => {
  const { st, R } = today(), chip = madeOf(st, ALU, R, 'chip');
  const e = { id: '2026-12-03-noticed-x', kind: 'noticed', words: '<b>hi</b>', on: chip.part, from: 'not a part' };
  assert.deepEqual(tracesOf(e), [{ rel: 'on', id: chip.part }], 'only a part\'s id is traced');
  const h = traceHtml(e);
  assert.ok(h.includes('data-mctrace="on"') && chip.ids.every(x => h.includes(x.id)), 'the part and every part below it');
  assert.ok(!h.includes('<b>hi</b>'));
  const far = traceHtml({ from: 'p-123456789abc' });
  assert.ok(far.includes('p-123456789abc') && far.includes(esc(EN['model.kind.none'])), 'a part made elsewhere is named by its id alone');
  assert.equal(traceHtml({ on: '2026-12-01-reality-alu' }), '');
});

test('the card writes shares and energies exactly as Your stack does', async () => {
  const M = await import('../src/v2/stack/model.js'), R = energyRival();
  const h = modelHtml('mind', { f: 'idea', by: 'path' });
  assert.ok(h.includes(esc(M.fmtE(R.alone))) && h.includes(esc(M.fmtE(R.served))));
  for (const m of movesOf(cardOf('path'))) assert.ok(h.includes(esc(M.pct(m.swing))), 'the share ' + m.swing);
});
