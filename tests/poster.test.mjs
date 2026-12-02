// A wanted poster (#732, src/engines/poster.js): the spec of a missing part, worked back from an open need by sweeping the
// switch engine and carrying each switch up the stack. Deterministic (the grid is finite, no randomness); every band
// point wins by the architecture engine's own score; at most one poster per open need; each names its guesses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as PO from '../src/engines/poster.js';
import * as A from '../src/engines/arch.js';
import * as SW from '../src/engines/switch.js';
import * as P from '../src/engines/path.js';
import { GUESSES, POSTER_GUESSES, ENGINES, FIDS } from '../src/data/fidelity.js';

const H = PO.posterOf('hearing');

test('the sweep is deterministic: the same switches in the same order, the same poster every time', () => {
  assert.deepEqual(PO.specs(), PO.specs());
  const again = PO.sweepOf('hearing');
  assert.deepEqual(again.points, H.points, 'every point the same');
  assert.deepEqual(again.band, H.band, 'and the band');
  /* the grid: every switch of the switch engine's tables, then the invented materials, inside the band */
  const known = SW.MATERIAL_IDS.flatMap(mat => SW.shapesFor(SW.materialOf(mat)).flatMap(shape => SW.MECH_IDS.map(mech => SW.specKey({ mat, shape, mech }))));
  assert.deepEqual(H.points.slice(0, known.length).map(p => p.sw), known, 'the known switches first');
  const own = H.points.slice(known.length);
  assert.equal(own.length, PO.OWN_GAPS.length * PO.OWN_TRAPS * SW.shapesFor(SW.ownOf()).length * SW.MECH_IDS.length);
  assert.ok(own.every(p => p.own && p.fair && p.status === 'guess'), 'an invented material is a guess, inside the band the known materials make');
  const traps = [...new Set(PO.specs().filter(s => s.mat === 'own').map(s => s.own.dit))];
  assert.equal(traps.length, PO.OWN_TRAPS); assert.ok(traps[0] === SW.OWN_RANGE.dit[0] && traps[traps.length - 1] === SW.OWN_RANGE.dit[1], 'the traps swept across their whole range');
});

test('the open needs: no recipe the switch carries wins them now; wildfire is won already and has no poster', () => {
  const open = PO.openNeeds();
  assert.ok(open.includes('hearing'), 'hearing is open');
  assert.ok(!open.includes('wildfire'), 'wildfire is not');
  assert.equal(PO.posterOf('wildfire'), null, 'a need won already wants nothing');
  assert.ok(A.allRecipes().some(g => g.carrier === 'charge' && A.novelty(g) && A.scoreOf(A.start(g)).wildfire.wins), 'a recipe of charge wins wildfire now');
  for (const n of open) for (const g of A.allRecipes().filter(g => g.carrier === PO.CARRIER && A.novelty(g))) assert.ok(!A.scoreOf(A.start(g))[n].wins, n + ': ' + A.keyOf(g) + ' does not win it now');
  assert.equal(PO.posterOf('nothing'), null);
  /* at most one poster per open need, pinned by the engine */
  const all = PO.postersOf();
  assert.deepEqual(all.map(p => p.need), open, 'one poster for each open need, in order');
  assert.equal(new Set(all.map(p => p.need)).size, all.length, 'never two for one need');
  assert.equal(all.find(p => p.need === 'hearing'), H, 'the same poster');
});

test('hearing\'s poster starts from the recipe the switch carries that comes closest to winning it now', () => {
  assert.equal(PO.DRAWN, 'hearing');
  const rec = A.allRecipes().filter(g => g.carrier === 'charge' && A.novelty(g)), best = Math.max(...rec.map(g => A.scoreOf(A.start(g)).hearing.now));
  assert.equal(H.now, best);
  assert.equal(H.key, 'far/charge/program/grid', 'a grid of today\'s cores');
  assert.ok(H.now < 1, 'and it does not win yet');
  assert.ok(Math.abs(H.want - Math.pow(1 / H.now, 1 / A.WANT.hearing.w.energy)) < 1e-12, 'the gain it wants: what lifts its now to one');
});

test('every point of the band wins by the architecture engine\'s score, carried up the stack; none outside it does', () => {
  const won = H.points.filter(p => p.wins);
  assert.ok(won.length > 0, 'some switch wins hearing');
  for (const p of won) {
    assert.ok(p.clean && p.fair, p.sw + ' turns off and is fair');
    assert.ok(H.now * Math.pow(p.chip, H.w) >= 1 - 1e-9, p.sw + ': now times its gain wins');
    assert.ok(p.swing >= H.band.lo && p.swing <= H.band.hi && p.energy <= H.band.top + 1e-12, p.sw + ' inside the band');
  }
  for (const p of H.points.filter(p => !p.wins)) assert.ok(!p.clean || !p.fair || H.now * Math.pow(p.chip, H.w) < 1, p.sw + ' does not win');
  assert.equal(H.band.lo, Math.min(...won.map(p => p.swing))); assert.equal(H.band.hi, Math.max(...won.map(p => p.swing)));
  /* the gain is the carry's own: one winner carried again by hand */
  const p = won.find(x => x.sw === 'si/gaa/tunnel'), sw = SW.switchOf(SW.specOf(p.sw)), si = SW.SILICON;
  const at = (s, r) => P.carry(P.stackOf(H.recipe, Object.assign({}, s, { V: r.vmin }), 'hearing')).rungs.chip.hands.energy;
  assert.ok(Math.abs(p.chip - at(SW.START, si) / at(SW.specOf(p.sw), sw)) < 1e-12, 'the silicon fin\'s chip energy against yours, each at its lowest clean voltage');
  /* the line: with both carriers, a switch wins exactly when its energy against the silicon fin is at or under it */
  for (const q of H.points.filter(q => q.clean && q.fair && q.pair)) if (Math.abs(q.energy - H.line) > 1e-9) assert.equal(q.wins, q.energy <= H.line, q.sw + ' on its side of the line');
  assert.ok(Math.abs(H.line - 1 / H.want) < 1e-12 && H.band.top === H.line);
});

test('hearing\'s band lies beyond the 60 mV line: it requires another mechanism, tunnelling or negative capacitance', () => {
  assert.equal(H.limit, SW.swingLimit());
  assert.ok(H.band.hi < H.limit, 'every winner steeper than heat-driven switching allows');
  assert.equal(H.verdict, 'beyond');
  assert.deepEqual(H.requires, ['tunnel', 'nc']);
  assert.ok(H.points.filter(p => p.mech === 'therm').every(p => !p.wins), 'no switch over a barrier wins it');
  assert.ok(H.known.length > 0 && H.known.every(k => !k.startsWith('own')), 'known materials among the winners, named');
  /* where some switch over a barrier wins, the poster says within, and requires nothing more */
  for (const Q of PO.postersOf()) {
    if (Q.verdict === 'within') { assert.ok(Q.band.hi >= Q.limit && Q.mechs.includes('therm')); assert.deepEqual(Q.requires, []); }
    if (Q.verdict === 'beyond') assert.ok(Q.band.hi < Q.limit && !Q.mechs.includes('therm'));
  }
});

test('a need no switch can win gets an empty band, and says so', () => {
  const none = PO.postersOf().filter(Q => Q.verdict === 'none');
  assert.ok(none.length > 0, 'some open need is out of any switch\'s reach');
  for (const Q of none) {
    assert.equal(Q.band, null, Q.need + ': no band');
    assert.ok(Q.points.every(p => !p.wins)); assert.deepEqual(Q.mechs, []); assert.deepEqual(Q.requires, []); assert.deepEqual(Q.known, []);
    const least = Math.min(...Q.points.filter(p => p.clean && p.fair && p.pair).map(p => p.energy));
    assert.ok(least > Q.line, Q.need + ': even the least energy swept is over the line');
  }
});

test('the poster says what the carry says: carried on to the answer, memory\'s fetches leave the switch almost nothing', () => {
  assert.ok(H.moving > 0.95, 'nearly all of an answer\'s energy goes on moving data');
  assert.ok(H.answer >= 1 && H.answer < 1.01, 'so the best winner moves the answer by under 1%');
  assert.equal(PO.READ, 'chip');
  assert.ok(H.rests.includes('need-chip'), 'and it rests on reading the need at the chip');
});

test('each poster names the guesses it rests on: the carry\'s that move its band, and its own', () => {
  for (const [id, G] of Object.entries(POSTER_GUESSES)) {
    assert.ok(!GUESSES[id], id + ': not a guess of the carry');
    assert.ok(G.f === 'idea' && FIDS.includes(G.f) && G.status === 'guess' && ENGINES[G.by] && typeof G.at === 'string', id + ': marked a guess, by an engine, where it is set');
  }
  for (const Q of PO.postersOf()) {
    assert.ok(Q.rests.every(id => GUESSES[id] || POSTER_GUESSES[id]), Q.need + ': every guess is a guess of the lab');
    assert.deepEqual(Q.rests.filter(id => POSTER_GUESSES[id]), Object.keys(POSTER_GUESSES), Q.need + ': its own, always');
  }
  /* a guess of the carry is listed exactly when a what-if at an end of its range moves hearing's band */
  for (const id of P.ASSUMES) {
    const moves = GUESSES[id].range.some(v => { const W = PO.sweepOf('hearing', { [id]: v }); return W.points.some((p, i) => p.wins !== H.points[i].wins) || W.band?.lo !== H.band.lo || W.band?.hi !== H.band.hi; });
    assert.equal(H.rests.includes(id), moves, id + (moves ? ' moves the band' : ' moves nothing'));
  }
});
