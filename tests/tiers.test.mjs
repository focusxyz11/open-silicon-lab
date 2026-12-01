// Build up, not out (#482, src/engines/tiers.js): tiers of silicon stacked until the heat stops you, memory put on the
// logic, coolant between tiers, and chiplets that beat the dust but pay for their links.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Z from '../src/engines/tiers.js';

const facts = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts;
const mid = B => B.T[B.memTier ? 1 + Math.floor((B.T.length - 1) / 2) : Math.floor(B.T.length / 2)];

test('more tiers shorten the wires but raise the middle tier\'s temperature', () => {
  let last = null;
  for (const tiers of Z.TIERS) {
    const B = Z.build({ tiers });
    if (last) { assert.ok(B.wire < last.wire && B.E.wire < last.E.wire, tiers + ': shorter wires, less energy in them'); assert.ok(mid(B) > mid(last), tiers + ': a hotter middle'); }
    last = B;
  }
  /* the wires' energy falls as one over the square root of the tiers */
  assert.ok(Math.abs(Z.build({ tiers: 4 }).E.wire - Z.E_WIRE1 / 2) < 1e-12);
});

test('coolant between tiers lowers the temperature, at the cost of pumping it', () => {
  for (const tiers of Z.TIERS.filter(n => n > 1)) for (const memOn of [false, true]) {
    const dry = Z.build({ tiers, memOn }), wet = Z.build({ tiers, memOn, cool: true });
    assert.ok(mid(wet) < mid(dry) && wet.hot < dry.hot, tiers + ' tiers: cooler');
    assert.ok(wet.pumpW > 0 && wet.watts > dry.watts, tiers + ' tiers: the pumps cost power');
  }
  /* even cooled, a stack too tall passes the limit: the heat stops you */
  assert.ok(!Z.build({ tiers: 8, memOn: true, cool: true }).ok);
});

test('splitting a large chip raises the share of good chips and adds link energy', () => {
  let last = null;
  for (const chiplets of Z.CHIPLETS) {
    const B = Z.build({ chiplets });
    if (last) { assert.ok(B.good > last.good, chiplets + ' chiplets: more good silicon'); assert.ok(B.E.link > last.E.link && B.topsPerW < last.topsPerW, chiplets + ' chiplets: the links cost energy'); }
    last = B;
  }
  assert.equal(Z.build({}).E.link, 0, 'one piece has no links');
});

test('memory on the logic saves the trip off the chip', () => {
  const beside = Z.build({}), on = Z.build({ memOn: true });
  assert.ok(on.E.mem < beside.E.mem / 3 && on.topsPerW > beside.topsPerW);
  assert.equal(on.T.length, 2, 'the memory is a tier of its own, under the logic');
});

test('the heat model is a steady state: every watt in leaves through the coolant or the board', () => {
  for (const o of Z.ALL) {
    const B = Z.build(o), fp = B.footprint, T = B.T, m = T.length, heatIn = B.logicW + (B.memTier ? B.memW : 0);
    let out = (T[m - 1] - Z.T_COOL) * fp / Z.R_SINK + (T[0] - Z.T_COOL) * fp / Z.R_BOARD;
    if (B.s.cool) for (let i = 0; i < m - 1; i++) out += (T[i] - Z.T_COOL) * fp / Z.R_IC;
    assert.ok(Math.abs(out - heatIn) < 1e-6 * heatIn, JSON.stringify(o));
    assert.ok(T.every(t => t > Z.T_COOL), 'no tier colder than the coolant');
  }
});

test('the challenge: reached by building up with memory on the logic and coolant, never by one lever alone', () => {
  const won = Z.ALL.filter(Z.met);
  assert.ok(won.length >= 2, 'more than one way');
  assert.ok(won.every(o => o.tiers > 1 && o.memOn && o.cool), 'every way stacks, puts memory on the logic and cools between tiers');
  assert.ok(!Z.met(Z.START), 'not at the start');
  for (const one of [{ tiers: 4 }, { memOn: true }, { cool: true }, { chiplets: 8 }]) assert.ok(!Z.met(one), JSON.stringify(one) + ' alone');
  /* each reason a setting misses has its own word in the lab */
  assert.equal(Z.whyNot({ tiers: 4 }), 'hot'); assert.equal(Z.whyNot({}), 'energy'); assert.equal(Z.whyNot({ tiers: 3, memOn: true, cool: true }), null);
  assert.deepEqual(Z.normal({ tiers: 7, chiplets: 3, memOn: 1 }), { tiers: 1, memOn: true, cool: false, chiplets: 1 });
});

test('every figure the lab names is a fact with its source and the day it was checked', () => {
  for (const id of Object.values(Z.FACTS)) { const f = facts.find(x => x.id === id); assert.ok(f && f.source && f.url && /^\d{4}-\d{2}-\d{2}$/.test(f.verified), id); }
  /* the numbers the engine uses are the facts' own */
  const val = id => facts.find(x => x.id === id).value;
  assert.match(val('junction-limit'), new RegExp(String(Z.T_MAX))); assert.match(val('ucie-pjbit'), new RegExp(String(Z.LINK_PJ)));
  assert.match(val('hybrid-bond-pjbit'), new RegExp(String(Z.BOND_PJ))); assert.match(val('hbm-pjbit'), new RegExp(String(Z.MEM_BESIDE)));
});

test('the model says what it simplifies, and what it would make of the stacked shape', () => {
  const src = readFileSync(new URL('../src/engines/tiers.js', import.meta.url), 'utf8');
  assert.match(src, /Simplifications, so they can be argued with/);
  const S = Z.stackShape();
  assert.ok(S.energy > 1, 'a stack spends less energy an operation than one flat chip with its memory beside it');
  assert.ok(S.rugged >= 0 && S.rugged < 1, 'and keeps less temperature headroom');
});

/* ---- the package (#500): the bonds' pitch and the cooling feed the model, never moving a setting that does not name them ---- */
test('a finer bond pitch raises the links between tiers; too few and the tiers wait on them', () => {
  let last = null;
  for (const pitch of Z.PITCHES.slice().sort((a, b) => b - a)) {
    const L = Z.links(Object.assign({}, Z.SHAPE_AT, { pitch }));
    if (last) assert.ok(L.perMm2 > last.perMm2 && L.have > last.have && L.share >= last.share, pitch + ' µm: more links than ' + last.pitch);
    last = L;
  }
  assert.ok(Math.abs(Z.links({ tiers: 2, pitch: 9 }).perMm2 - 1e6 / 81) < 1e-9, 'a bond every pitch squared');
  /* microbumps fall short for four tiers of logic; hybrid bonds carry every setting the lab's dials reach */
  assert.ok(Z.linksOf(4, 20).share < 1, 'microbumps: four tiers wait on their links');
  assert.ok(Z.linksOf(2, 20).share === 1, 'two tiers have room enough even at 20 µm');
  for (const o of Z.ALL) assert.equal(Z.build(o).links.share, 1, JSON.stringify(o) + ': the default pitch never holds the lab back');
  assert.equal(Z.links({}).share, 1, 'one die has no tiers to join');
});

test('coolant in the silicon raises the heat a tier may carry, and the default cooling changes nothing', () => {
  for (const tiers of Z.TIERS) for (const memOn of [false, true]) {
    const o = { tiers, memOn }, plate = Z.most(o), si = Z.most(Object.assign({ sink: 'silicon' }, o));
    assert.ok(si.tierW > plate.tierW && si.perMm2 > plate.perMm2, tiers + ' tiers: more heat a tier may carry');
    assert.ok(Z.build(Object.assign({ sink: 'silicon' }, o)).hot < Z.build(o).hot, tiers + ' tiers: cooler');
  }
  /* the limit is the hottest tier at T_MAX: every tier's power scaled so, solved again, it stands there */
  const M = Z.most({ tiers: 4 }), B = Z.build({ tiers: 4 }), T = Z.heat(new Array(4).fill(M.tierW), B.footprint, false);
  assert.ok(Math.abs(Math.max(...T) - Z.T_MAX) < 1e-9);
  assert.ok(Math.abs(Z.shedOf(1, 'plate') - 1) < 1e-12, 'one die under a cold plate is the measure');
  assert.ok(Z.shedOf(1, 'silicon') > 2 && Z.shedOf(1, 'silicon') <= Z.IN_SILICON, 'one die: up to the claimed three times');
  assert.ok(Z.shedOf(4, 'plate') < 1 && Z.shedOf(4, 'silicon') > 2, 'four tiers under a plate shed less than one die; cooled through the silicon, more than twice');
  /* the package's defaults are the model's own: the stacked shape's numbers (season 2) do not move */
  assert.deepEqual(Z.build(Object.assign({}, Z.SHAPE_AT, Z.PACK0)).T, Z.build(Z.SHAPE_AT).T);
  /* since #698 the package also names its bond route: die-to-wafer, today's, at every pitch a die is placed at */
  assert.deepEqual(Z.packOf({ pitch: '4.5', sink: 'ice' }), { pitch: 4.5, sink: Z.PACK0.sink, bond: 'd2w' });
});

test('the package\'s figures are facts with their sources, or marked guesses', async () => {
  const val = id => facts.find(x => x.id === id);
  for (const k of ['bump', 'cooling', 'memory']) assert.ok(val(Z.FACTS[k]), k);
  /* each pitch on its own fact (#698: the lab's finest on pack-lab-pitch); 20 µm still the bump kit's, the others TSMC's */
  for (const p of Z.PITCHES) assert.match(val(Z.PITCH_FACTS[p][0]).value, new RegExp(String(p) + ' µm'), p + ' µm is the fact\'s');
  assert.equal(Z.PITCH_FACTS[20][0], Z.FACTS.bump); assert.equal(Z.PITCH_FACTS[9][0], Z.FACTS.pitch);
  assert.match(val(Z.FACTS.cooling).value, new RegExp(Z.IN_SILICON + '×'));
  const { GUESSES } = await import('../src/data/fidelity.js');
  assert.equal(GUESSES['bond-rate'].at, 'BOND_RATE');
});

/* ---- each tier its own matter (#692) ---- */
test('a tier built in place must stay under the back end\'s 400 °C: silicon is refused, a cold sheet, tubes or an oxide go', async () => {
  const W = await import('../src/engines/switch.js'), { heatAfter } = await import('../src/engines/fabline.js');
  assert.equal(Z.BACK_HEAT, 400); assert.equal(Z.BACK_HEAT, heatAfter('back'));
  assert.deepEqual(Z.ROUTES, ['bond', 'mono']);
  const si = Z.tierOf('si', 'mono');
  assert.ok(!si.ok && si.why === 'heat' && si.make === 1050 && si.limit === 400, 'silicon needs its 1,050 °C anneal: ' + JSON.stringify(si));
  for (const mat of ['ge', 'ingaas', 'gan']) assert.equal(Z.tierOf(mat, 'mono').why, 'heat', mat + ' is made at the front end');
  for (const mat of ['mos2', 'cnt', 'oxide']) { const x = Z.tierOf(mat, 'mono'); assert.ok(x.ok && x.make <= 400 && x.join === 1 && x.pj === 0, mat + ' is made cold, with no bond'); }
  /* bonded: any matter that switches, at the price of a bond and its join */
  for (const mat of W.MATERIAL_IDS.filter(m => m !== 'graphene')) { const x = Z.tierOf(mat, 'bond'); assert.ok(x.ok && x.join === 0.99 && x.pj === Z.BOND_PJ, mat + ' bonded'); }
  /* a matter that never turns off makes no tier; an unknown one is refused, never let through */
  assert.equal(Z.tierOf('graphene', 'bond').why, 'off'); assert.equal(Z.tierOf('graphene', 'mono').why, 'off');
  assert.equal(Z.tierOf('unobtainium', 'bond').why, 'mat');
  const S = Z.tiersOf('si', 4, { mat: 'oxide', route: 'mono' });
  assert.ok(S.ok && S.list.length === 5 && S.list[0].route === 'front' && S.list[4].role === 'memory');
  assert.ok(Math.abs(S.join - Math.pow(0.99, 3)) < 1e-12, 'three bonded logic tiers, the oxide built in place');
  const bad = Z.tiersOf('si', 1, { mat: 'si', route: 'mono' });
  assert.ok(!bad.ok && bad.refused.length === 1 && bad.refused[0].why === 'heat');
});

test('every material says how hot its making is, how little it leaks and how it gets a partner, each from a source', async () => {
  const W = await import('../src/engines/switch.js');
  const fact = id => facts.find(f => f.id === id), has = (id, ...ns) => ns.forEach(n => assert.ok(fact(id) && fact(id).detail.includes(n), id + ' says ' + n));
  for (const m of W.MATERIALS) {
    assert.ok(W.PARTNERS.includes(m.partner), m.id + ': partner ' + m.partner);
    assert.ok(m.make === null || (m.stage === 'back' && m.make > 0), m.id + ': a making heat of its own only for what is laid on a finished chip');
    assert.ok(m.ioff === null || m.ioff > 0, m.id);
    assert.equal(m.partner === 'none', m.mh === null && m.id !== 'mos2', m.id + ': no partner, no holes');
  }
  const ox = W.materialOf('oxide');
  assert.ok(ox && ox.mh === null && ox.stage === 'back' && ox.partner === 'none' && ox.ioff === 3e-19 && ox.status === 'lab');
  has('mat-oxide', '3.0 eV', '10 cm²/V·s', 'room temperature', 'no p-channel'); has('igzo-ioff', '3×10^-19 A/µm');
  has('mat-mos2', '300 °C'); has('cnt-200c', '200 °C', '1,000 °C');
  assert.equal(W.makeOf(W.materialOf('mos2')), 300); assert.equal(W.makeOf(W.materialOf('cnt')), 200);
  assert.equal(W.makeOf(W.materialOf('si')), 1050); assert.equal(W.makeOf(W.materialOf('graphene')), null); assert.equal(W.makeOf(W.ownOf()), null);
  for (const id of ['mat-oxide', 'igzo-ioff', 'cnt-200c']) assert.ok(['reported', 'claim', 'estimate', 'projection'].includes(fact(id).kind), id + ' carries its kind');
  /* the oxide switch turns off, slowly: a memory switch, not a logic one */
  const r = W.switchOf({ mat: 'oxide' });
  assert.ok(r.clean && r.survives && !r.pair && r.speed < 0.05 && !r.goals.factory);
});

/* ---- heat: average and hotspot, and a ladder of coolers (#695) ---- */
test('the ladder of coolers: each takes more than the one before, from the facts, and the lidded plate is today\'s', () => {
  const val = id => facts.find(x => x.id === id);
  assert.deepEqual(Z.SINKS, Object.keys(Z.COOLERS), 'every cooling of the package is a cooler of the ladder, in its order');
  const avg = Z.SINKS.map(k => Z.coolerOf(k).avg);
  assert.deepEqual(avg.map(Math.round), [150, 200, 300, 320, 450, 1500], 'plate · better plate · two-phase · on the silicon · in the silicon (claim) · immersion');
  for (const k of Z.SINKS) {
    const C = Z.coolerOf(k);
    assert.ok(val(C.fact), k + ': its fact ' + C.fact);
    assert.ok(C.hot >= C.avg * 4, k + ': it takes hotspots too');
    if (C.phase === 1) assert.ok(C.avg <= Z.CAP, k + ': a single-phase cooler stays under OCP\'s ceiling');
  }
  assert.equal(Z.coolerOf('plate').r, Z.R_SINK, 'the plate is the model\'s own R_SINK');
  assert.equal(Z.coolerOf('silicon').r, Z.R_SINK / Z.IN_SILICON, 'the channels in the silicon are the claim, as before');
  assert.equal(Z.coolerOf('ice').id, 'plate', 'an unknown cooling is the plate');
  /* the hotspot factor is TSMC's test, derived: 14.6 against 3.2 W/mm² */
  assert.ok(Math.abs(Z.HOT - 14.6 / 3.2) < 0.05 && Z.coolerOf('direct').hot === 1460 && Z.coolerOf('direct').avg === 320);
  assert.match(val('heat-cooler-plate').value, /147 W\/cm²/, 'Lightmatter measured 147 W a cm² through a lidded plate');
  /* each step up the ladder sheds more from one die and from four tiers */
  for (let i = 1; i < Z.SINKS.length; i++) assert.ok(Z.shedOf(1, Z.SINKS[i]) > Z.shedOf(1, Z.SINKS[i - 1]), Z.SINKS[i] + ' sheds more than ' + Z.SINKS[i - 1]);
});

test('hybrid bonds carry heat better than microbumps; the default pitch is unchanged', () => {
  assert.equal(Z.bondR(9), Z.R_BOND); assert.equal(Z.bondR(4.5), Z.R_BOND);
  assert.ok(Math.abs(Z.bondR(20) / Z.R_BOND - 1 / 0.81) < 1e-12, 'microbumps: 19% more resistive (the cautious end of 19 to 29%)');
  for (const tiers of [2, 4, 8]) assert.ok(Z.build({ tiers, pitch: 20 }).hot > Z.build({ tiers }).hot, tiers + ' tiers on microbumps run hotter');
  assert.deepEqual(Z.build({ tiers: 4 }).T, Z.build({ tiers: 4, pitch: 9 }).T);
});

test('imec\'s HBM on a GPU comes out of the solver within a few degrees: 70, then 141.7, then 70.8 °C', () => {
  const C = Z.hbmOnGpu();
  assert.ok(Math.abs(C.beside - 70) < 1e-9, 'the start: the GPU beside its memory at 70 °C');
  assert.ok(Math.abs(C.stacked - 141.7) < 3, 'memory stacked on it: ' + C.stacked.toFixed(1) + ' °C against imec\'s 141.7');
  assert.ok(Math.abs(C.eased - 70.8) < 3, 'half the clock and a second plate: ' + C.eased.toFixed(1) + ' °C against imec\'s 70.8');
  assert.ok(C.top < C.stacked, 'the heat crosses the memory to the plate: the GPU at the bottom runs hottest');
  assert.ok(facts.find(x => x.id === 'heat-hbm-on-gpu' && x.kind === 'projection'), 'a simulation, held as one');
});

/* ---- the package's bond route, link ladder and substrate (#698) ---- */
test('wafer-to-wafer at a fine pitch wins on links and loses on yield; die-to-wafer the reverse', () => {
  const four = { tiers: 4, memOn: true, cool: true, chiplets: 1 }, w2w = Object.assign({ pitch: 0.2 }, four), d2w = Object.assign({ pitch: 1 }, four);
  assert.equal(Z.packOf(w2w).bond, 'w2w', 'no die is placed at 0.2 µm: only whole wafers are joined that finely');
  assert.equal(Z.packOf(d2w).bond, 'd2w');
  assert.ok(Z.links(w2w).perMm2 > 20 * Z.links(d2w).perMm2, 'wafer-to-wafer: 25 times the bonds a mm²');
  assert.ok(Z.yieldOf(w2w).good < Z.yieldOf(d2w).good / 2, 'and one bad die ruins the stack: ' + Z.yieldOf(w2w).good.toFixed(2) + ' against ' + Z.yieldOf(d2w).good.toFixed(2));
  /* asked for die-to-wafer, the finest pitch is held at the finest a die is placed at; asked for wafers at 9 µm, only the yield is lost */
  assert.equal(Z.packOf(Object.assign({}, w2w, { bond: 'd2w' })).pitch, Z.BONDS.d2w.finest);
  const coarse = Object.assign({ pitch: 9, bond: 'w2w' }, four);
  assert.equal(Z.links(coarse).perMm2, Z.links(Object.assign({ pitch: 9 }, four)).perMm2);
  assert.ok(Z.yieldOf(coarse).good < Z.yieldOf(Object.assign({ pitch: 9 }, four)).good);
  /* yᴺ: 14 untested parts at 95% are whole about 49% of the time (derived); tested, only the joins count */
  assert.ok(Math.abs(Z.wholeOf(0.95, 14, 'w2w', 1) - 0.4877) < 1e-3);
  assert.equal(Z.wholeOf(0.95, 14, 'd2w', 1), 0.95);
  assert.equal(Z.wholeOf(0.9, 1, 'w2w'), Z.wholeOf(0.9, 1, 'd2w'), 'one piece: nothing to join');
  /* today's is unchanged: the lab's dials name no pitch, so its yield is die-to-wafer's as before */
  for (const o of Z.ALL) assert.equal(Z.yieldOf(o).bond, 'd2w');
  assert.ok(Z.ALL.some(Z.met), 'the tiers lab still plays to a win');
});

test('the link ladder: a bit across a link, from a substrate to a bond, each rung on its fact; optics a factor', () => {
  const pj = id => Z.linkOf(id).pj;
  assert.ok(pj('substrate') > pj('interposer') && pj('interposer') > pj('fo-bridge') && pj('fo-bridge') > pj('bond'), 'down the ladder: substrate, interposer, bridge, bond');
  assert.equal(Z.linkOf('interposer').pj, Z.LINK_PJ, 'today\'s link is the ladder\'s interposer');
  assert.equal(Z.linkOf('bond').pj, Z.BOND_PJ);
  assert.equal(Z.linkOf('ucie-3').pj, 0.75, 'a range read at its cautious end');
  assert.equal(Z.linkOf('cpo').pj, null, 'no source gives co-packaged optics a pJ a bit');
  assert.ok(Math.abs(Z.linkOf('cpo').x - 0.3) < 1e-12, 'an interface from 30 W to 9 W (a claim)');
  for (const L of Z.LINK_LADDER.map(Z.linkOf)) assert.ok(facts.find(f => f.id === L.fact && f.url), L.id + ': on ' + L.fact);
  assert.equal(facts.find(f => f.id === 'pack-cpo').kind, 'claim');
  assert.deepEqual(Z.energy({ chiplets: 4 }), Z.energy({ chiplets: 4, link: 'interposer' }), 'today\'s is the interposer');
  assert.ok(Z.energy({ chiplets: 4, link: 'fo-bridge' }).link < Z.energy({ chiplets: 4 }).link, 'a bridge: less energy a link');
  assert.deepEqual(Z.energy({ chiplets: 4, link: 'cpo' }), Z.energy({ chiplets: 4 }), 'optics with no pJ a bit keeps today\'s');
  /* glass: reported for its density, a projection for when */
  assert.equal(facts.find(f => f.id === 'pack-glass').kind, 'reported'); assert.equal(facts.find(f => f.id === 'pack-glass-when').kind, 'projection');
});
