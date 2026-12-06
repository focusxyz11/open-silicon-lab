// The line's print route, its bond and the cost of a transistor (#699, src/engines/litho.js ROUTES and RESISTS,
// src/engines/stations.js BOND, NODES, perTransistor): choosing a route changes the steps, the cycle, the copies'
// spread and the cost of a good die; with none, the line is exactly today's; a design that passes through the bond
// meets a named station between the wires and Test; and on the filed prices a transistor at N2 is no cheaper than at N3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../src/engines/stations.js';
import * as L from '../src/engines/litho.js';
import { STEPS } from '../src/data/chiprecord.js';
import { heatAfter } from '../src/engines/fabline.js';
import { dieOf, defectsOf, START } from '../src/engines/chip.js';
import { CARE, EXAMPLE, CHOICES } from '../src/data/path.js';
import { ENGINES, GUESSES, LINE_GUESSES, TIERS_GUESSES, WORLD_GUESSES, POSTER_GUESSES, VOTE_GUESSES } from '../src/data/fidelity.js';

const facts = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts;
const factOf = id => facts.find(f => f.id === id);
const run = (plan, care = 1) => S.runLine(S.bareChip(Object.assign({ area: 0.5 }, plan)), care);
const at = (r, id) => r.find(m => m.step === id);

test('no route chosen: the line is today\'s, station for station', () => {
  const a = run({}), b = run({ route: L.ROUTE0, resist: L.RESIST0 });
  assert.deepEqual(a.map(m => m.step), STEPS, 'the eight stations, no bond');
  const bare = r => r.map(m => ({ step: m.step, report: m.report, chip: Object.assign({}, m.chip, { plan: null }) }));
  assert.deepEqual(bare(b), bare(a), 'naming today\'s route and resist changes nothing');
  assert.equal(at(a, 'print').chip.route, undefined);
  const r0 = L.routeOf(L.ROUTE0, 0.5);
  assert.equal(r0.pace, 1); assert.equal(r0.costPace, 1); assert.equal(r0.stepsCost, 1); assert.equal(r0.spread, 1); assert.equal(r0.steps, 0);
});

test('choosing a print route changes steps, cycle time, spread and the cost of a good die', () => {
  const t = run({}), m = run({ route: 'multi' }), h = run({ route: 'high' });
  const P = r => at(r, 'print'), T = r => at(r, 'test').chip.test;
  /* multipatterning: three exposures of the finest layers, about 40 more steps each (Intel's claim) */
  assert.equal(P(m).report.figures.steps, L.FINEST.layers * 40, 'the steps it adds');
  assert.ok(P(m).report.figures.days > 0, 'and the days they add to the cycle');
  assert.ok(P(m).chip.spread > P(t).chip.spread, 'three masks placed against each other: a wider spread');
  assert.ok(P(m).chip.pace < 1, 'the scanner three times over the finest layers: a slower line');
  assert.ok(T(m).cost > T(t).cost, 'a dearer good die');
  /* High-NA: one exposure, no added steps, a dearer and (as measured) slower tool */
  assert.equal(P(h).report.figures.steps, 0);
  assert.equal(P(h).chip.spread, P(t).chip.spread, 'one exposure: today\'s spread');
  assert.ok(T(h).cost > T(t).cost && T(h).cost < T(m).cost, 'dearer than one standard exposure, cheaper than three');
  assert.equal(P(h).chip.route.wph.used, 135, 'the line runs at the measured 135 wafers an hour');
  assert.equal(P(h).chip.route.wph.claimed, 175, 'the rated 175 kept beside it, not corrected by it');
  assert.equal(factOf('high-na-fleet').kind, 'reported'); assert.equal(factOf('litho-multi-steps').kind, 'claim');
  /* High-NA prints half a field: a die larger than 26 x 16.5 mm is stitched, more slowly; larger than a full field, never */
  const big = L.routeOf('high', 5), small = L.routeOf('high', 4);
  assert.ok(big.stitched && !small.stitched, 'the cap is 4.29 cm²');
  assert.ok(big.pace < small.pace && big.masks === 2 * small.masks, 'stitched: two masks, a slower line');
  assert.ok(at(run({ route: 'high', area: 5 }), 'print').report.wrong.some(w => w.what === 'stitch'), 'the report says so');
  assert.ok(!L.routeOf('multi', 5).stitched, 'a standard scanner prints the full field');
  assert.ok(at(run({ route: 'multi', area: 9 }), 'print').report.wrong.some(w => w.what === 'field'), 'past the full field, no route prints it whole');
});

test('the dose has a sweet spot near 60 mJ/cm², and a better resist moves it lower', () => {
  assert.equal(L.doseDefects(L.SWEET.dose), 1, 'fewest defects at the sweet spot');
  assert.ok(L.doseDefects(30) > L.doseDefects(50) && L.doseDefects(80) > L.doseDefects(60), 'more below it, more above it');
  assert.equal(factOf(L.SWEET.fact).kind, 'estimate', 'an independent model, not fab data');
  assert.ok(L.sweetOf('dry') < L.SWEET.dose && L.sweetOf('dsa') < L.SWEET.dose, 'dry resist and self-assembly need less dose');
  assert.ok(L.doseDefects(50, 'dry') > L.doseDefects(50), 'so today\'s dose overexposes a dry resist');
  const t = run({}), d = run({ resist: 'dry' });
  assert.ok(at(d, 'print').chip.spread < at(t, 'print').chip.spread, 'more photons caught: a narrower spread');
  assert.equal(at(d, 'print').chip.pace, at(t, 'print').chip.pace, 'at the same pace');
  for (const r of L.RESISTS.filter(x => x.entry)) for (const f of r.facts) assert.equal(factOf(f).kind, 'claim', r.id + ' rests on a claim');
});

test('the resist\'s dose moves the die\'s yield in Test (#862)', () => {
  const D0 = defectsOf(START.gen), sp = r => at(r, 'print').chip.specks, Y = r => at(r, 'test').chip.test.yield;
  const t = run({}), d = run({ resist: 'dry' }), s = run({ resist: 'dsa' }), d2 = run({ resist: 'dry' }, 2), t2 = run({}, 2);
  assert.equal(sp(t), at(t, 'deposit').chip.specks, 'today\'s resist: the specks are the air\'s, as before');
  assert.equal(sp(t), D0, 'and today\'s line has the chip engine\'s defects');
  /* the share the print makes, laid down again by the dose's defects against today's (computed, not copied) */
  const ratio = L.doseDefects(CARE.dose[EXAMPLE.care], 'dry') / L.doseDefects(CARE.dose[EXAMPLE.care], L.RESIST0);
  assert.ok(Math.abs(sp(d) - (D0 * (1 - S.PRINT_SHARE) + D0 * S.PRINT_SHARE * ratio)) < 1e-12 * D0, 'dry resist at today\'s dose: its share scaled by the dose\'s defects');
  assert.ok(sp(d) > sp(t) && Y(d) < Y(t), 'today\'s dose overexposes a dry resist: more specks, fewer whole dies');
  assert.ok(Y(s) < Y(t), 'self-assembly too');
  assert.ok(Math.abs(Y(d) - dieOf(0.5, sp(d), 1).yield) < 1e-12, 'Test reads the print\'s specks through the chip engine');
  assert.ok(sp(d2) > sp(t2) && Y(d2) < Y(t2), 'at a harder dose (care 2) the dry resist is further from its sweet spot');
  assert.ok(sp(d2) - at(d2, 'deposit').chip.specks * (1 - S.PRINT_SHARE) > sp(d) - at(d, 'deposit').chip.specks * (1 - S.PRINT_SHARE), 'and its print lays down more');
  /* the dose is the dial: at the resist's own sweet spot its share falls to the least the model allows */
  assert.ok(S.printSpecks(D0, L.sweetOf('dry'), 'dry') < S.printSpecks(D0, CARE.dose[EXAMPLE.care], 'dry'), 'at its sweet spot a dry resist leaves fewer specks than at today\'s dose');
  assert.ok(S.printSpecks(D0, L.sweetOf('dry'), 'dry') < D0, 'and fewer than today\'s line');
  assert.ok(Math.abs(S.printSpecks(D0, CARE.dose[EXAMPLE.care], L.RESIST0) - D0) < 1e-12, 'today\'s dose and resist: today\'s specks exactly');
  assert.equal(S.fabOf(d, 1).fab.defects, sp(d), 'the stack\'s carry reads the print\'s specks');
  assert.deepEqual(run({ resist: 'dry' }).map(m => m.chip.specks), d.map(m => m.chip.specks), 'the same plan, the same specks: deterministic');
  /* the guess the link leans on is listed where guesses are */
  const g = LINE_GUESSES['print-share'];
  assert.equal(g.status, 'guess'); assert.equal(g.at, 'PRINT_SHARE'); assert.ok(ENGINES[g.by], 'an engine of ENGINES');
  assert.ok(g.range[0] < g.range[1] && S.PRINT_SHARE >= g.range[0] && S.PRINT_SHARE <= g.range[1], 'its value lies in its range');
  for (const T of [GUESSES, TIERS_GUESSES, WORLD_GUESSES, POSTER_GUESSES, VOTE_GUESSES]) assert.ok(!('print-share' in T), 'in no other table');
  for (const v of g.range) assert.ok(S.printSpecks(D0, CARE.dose[EXAMPLE.care], 'dry', v) > D0, 'dry at today\'s dose costs specks across the range');
});

/* the dose dial (#885): a dose set apart from the care, so a resist can be printed at its own sweet spot. Its yield rises
   as the dose comes down to the sweet spot and falls past it, both ways, at every care; with none, the care's dose */
test('a dose set apart from the care: the yield moves both ways around the resist\'s sweet spot', () => {
  const Y = r => at(r, 'test').chip.test.yield, sp = r => at(r, 'print').chip.specks;
  assert.equal(S.doseOf({}, 1), CARE.dose[1], 'none: the care\'s dose'); assert.equal(S.doseOf({ dose: 20 }, 1), 20, 'set: the plan\'s');
  assert.equal(S.doseOf({ dose: null }, 0), CARE.dose[0]);
  for (const care of [0, 1, 2]) {
    const bare = r => r.map(m => Object.assign({}, m.chip, { plan: null }));
    assert.deepEqual(bare(run({ dose: CARE.dose[care] }, care)), bare(run({}, care)), care + ': the care\'s own dose set by hand is the care\'s line');
    for (const resist of ['dry', 'car']) {
      const sweet = L.sweetOf(resist), ys = CHOICES.dose.map(d => Y(run({ resist, dose: d }, care)));
      CHOICES.dose.forEach((d, i) => { if (i === 0) return;
        const prev = CHOICES.dose[i - 1];
        if (d <= sweet) assert.ok(ys[i] > ys[i - 1], care + ' ' + resist + ': toward the sweet spot (' + prev + ' to ' + d + ') the yield rises');
        else if (prev >= sweet) assert.ok(ys[i] < ys[i - 1], care + ' ' + resist + ': past it (' + prev + ' to ' + d + ') it falls'); });
    }
    /* a dry resist at its sweet spot beats it at the care's dose, on specks and yield */
    const dry = run({ resist: 'dry' }, care), best = run({ resist: 'dry', dose: L.sweetOf('dry') }, care);
    assert.ok(sp(best) < sp(dry) && Y(best) > Y(dry), care + ': dialled to its sweet spot, a dry resist gains its yield');
    /* and the dose is the scanner's: the spread and the pace follow it as at the care's dose */
    assert.equal(at(best, 'print').chip.print.dose, L.sweetOf('dry'));
    assert.ok(at(best, 'print').chip.pace > at(dry, 'print').chip.pace || CARE.dose[care] < L.sweetOf('dry'), 'fewer photons, more wafers an hour');
  }
  for (const d of CHOICES.dose) assert.ok(d >= L.EUV_RANGE.dose[0] && d <= L.EUV_RANGE.dose[1], 'a dose the scanner can be set to: ' + d);
});

test('the bond: a named station between the wires and Test, for a design that passes through it', () => {
  const b = run({ through: ['bspdn'] }), steps = b.map(m => m.step);
  assert.deepEqual(steps, [...STEPS.slice(0, STEPS.indexOf(S.BOND.after) + 1), 'bond', ...STEPS.slice(STEPS.indexOf(S.BOND.after) + 1)]);
  assert.ok(steps.indexOf('bond') > steps.indexOf('deposit') && steps.indexOf('bond') < steps.indexOf('pkg'), 'between deposit and package');
  const B = at(b, 'bond');
  assert.deepEqual(B.chip.bonded.through, ['bspdn']);
  assert.ok(S.BOND.anneal[1] <= heatAfter('back'), 'its 200 to 300 °C anneal stays under the wires\' 400 °C');
  assert.deepEqual(B.report.wrong, []);
  assert.equal(factOf(S.BOND.fact).kind, 'reported');
  assert.deepEqual(run({ through: ['nothing'] }).map(m => m.step), STEPS, 'what does not pass through it skips it');
  assert.equal(at(b, 'test').chip.test.cost, at(run({}), 'test').chip.test.cost, 'the bond adds no cost of its own yet');
});

test('the cost of a transistor stopped falling: at N2 it is no lower than at N3 on the filed prices', () => {
  const n = id => S.perTransistor(id), [n5, n3, n2, a16] = ['n5', 'n3', 'n2', 'a16'].map(n);
  assert.ok(n2.perBillion[0] >= n3.perBillion[1], 'N2 at its cheapest is no cheaper than N3 at its dearest');
  assert.ok(a16.perBillion[0] >= n2.perBillion[1], 'nor A16 than N2');
  assert.ok(n3.perBillion[1] < n5.perBillion[0], 'the last step that still fell (against a 2020 price)');
  const kinds = x => [...new Set(x.facts.map(f => factOf(f).kind))].sort();
  assert.deepEqual(kinds(n2), ['claim', 'estimate'], 'rumoured prices (estimate) and makers\' densities (claim)');
  assert.deepEqual(kinds(n3), ['claim', 'estimate']);
  assert.equal(factOf('line-cost-per-transistor').kind, 'reported', 'checked against Google\'s flat curve');
  /* the Test station says a good die in dollars and per billion transistors */
  const T = at(run({}), 'test').chip.test;
  assert.ok(T.usd > 0 && Math.abs(T.usd - T.cost * S.NODES[0].usd[0]) < 1e-9, 'a good die at a 5 nm wafer\'s price');
  assert.ok(T.perBillion > n5.perBillion[0], 'its edges and the dies a speck kills make a transistor dearer than the wafer\'s average');
  assert.ok(at(run({ route: 'multi' }), 'test').chip.test.perBillion > T.perBillion, 'and the route\'s cost reaches it');
});
