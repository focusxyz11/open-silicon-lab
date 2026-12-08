/* Focus (src/engines/focus.js, docs/ONE-WORLD.md §1 to §3, #571 and #578): where you are is one object, always in the
   address; every move is declared, and a test fails on a move the router makes that no route declares. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { focusOf, addressOf, routeFor, alongFrom, previewOf, mapOf, fromOf, rungOf, writePart, changed, ROUTES, PARTS, RUNGS } from '../src/engines/focus.js';
import { STAGES, whereOf, alongTo, stepsOf, riseOf } from '../src/engines/way.js';
import { DIVE_LEVELS, PLACES, CHALLENGES } from '../src/v2/game.js';
import { RUNGS as STACK_RUNGS } from '../src/data/path.js';
import { readWords } from '../scripts/words.mjs';

const root = new URL('../', import.meta.url);
const WAYS = readFileSync(new URL('docs/WAYS-IN.md', root), 'utf8');
/* every address docs/WAYS-IN.md names, whole (not a pattern such as #/place/<p>) */
const WAYS_ALL = [...new Set([...WAYS.matchAll(/`(#\/[^`]*)`/g)].map(m => m[1]).filter(h => !/[<>…]/.test(h)))];
/* the rows of its table of where a stage of the loop lands */
const ROWS = [...WAYS.split('## Where a stage')[1].matchAll(/^\| `(#\/[^`]*)` \|/gm)].map(m => m[1]);

test('every address of the ways in reads into a focus and writes back unchanged', () => {
  assert.ok(WAYS_ALL.length >= 40, 'docs/WAYS-IN.md names ' + WAYS_ALL.length + ' addresses');
  for (const h of WAYS_ALL) assert.equal(addressOf(focusOf(h)), h, h);
});

test('every address the router knows, with the parts its path cannot say, round-trips', () => {
  const more = ['#/', '#/hold/end', '#/hold/years/1990', '#/blueprint', '#/stations', '#/q/perfect', '#/island', '#/place/fab/etch', '#/place/datacentre/inside',
    '#/place/phones/2', '#/place/cars/3', '#/chip/2', '#/board', '#/dive/gate?thing=nand', '#/dive/block/phone?thing=alu&q=think', '#/line/print?thing=mask',
    '#/on/perfect/dive/gate', '#/on/perfect+copy/dive/gate?thing=nand', '#/on/do/line/print', '#/ask/fail/gate', '#/do/half', '#/do/break%3Ax/job', '#/bench/gates/half',
    '#/studio/gate', '#/fab/print/gate', '#/supply', '#/log', '#/log/lattice/spec', '#/log/from/dive/gate?thing=nand', '#/log/from/on/perfect/dive/gate', '#/you', '#/challenges', '#/build/computer/alu',
    '#/ecosystem', '#/whatif/heat', '#/read/x', '#/w/fail/at/gate', '#/machines/serve/do', '#/stack/field', '#/stack/design/gate', '#/stack/gate?version=today', '#/island?time=2026'];
  for (const h of more) assert.equal(addressOf(focusOf(h)), h, h);
});

test('a focus has every part, and says them as the doc does', () => {
  for (const h of WAYS_ALL) { const f = focusOf(h); assert.deepEqual(PARTS.filter(k => !(k in f)), [], h); assert.ok(f.rung == null || RUNGS.includes(f.rung), h + ': rung ' + f.rung); assert.ok(f.stage == null || STAGES.includes(f.stage), h); }
  assert.deepEqual(focusOf('#/hold/years/1990').time, '1990');
  assert.deepEqual(focusOf('#/dive/gate?thing=nand'), { camera: { view: 'dive', level: 'gate' }, thing: 'nand', rung: 'gate', stage: 'use', time: null, version: null, question: null });
  assert.equal(focusOf('#/on/perfect/line/print').question, 'perfect'); assert.equal(focusOf('#/on/perfect/line/print').stage, 'make'); assert.equal(focusOf('#/on/perfect/line/print').rung, 'gate');
  assert.equal(focusOf('#/ask/fail/gate').question, 'fail'); assert.equal(focusOf('#/q/perfect').question, 'perfect');
  assert.equal(focusOf('#/place/fab/etch').thing, 'etch'); assert.equal(focusOf('#/place/fab').rung, 'world');
  assert.equal(focusOf('#/stack/make/gate').stage, 'make'); assert.equal(focusOf('#/stack/make/gate').rung, 'gate');
  /* every level of every view has a rung on the one scale */
  for (const d of ['building', 'rack', 'board', 'phone', 'phoneboard', 'soc', 'car', 'ecu', 'mcu', 'scanner', 'wafer', 'die', 'need', 'logic', 'check', 'gates', 'layout', 'masks', 'crystal', 'slice', 'clean', 'deposit', 'print', 'etch', 'implant', 'wires', 'test', 'pkg', 'ship', ...DIVE_LEVELS, ...STACK_RUNGS])
    assert.ok(RUNGS.includes(rungOf(d)), d + ' has no rung');
});

test('a view writes only its own part: the rest of the address stays', () => {
  assert.equal(writePart('#/on/perfect/dive/gate', { thing: 'nand' }), '#/on/perfect/dive/gate?thing=nand');
  assert.equal(writePart('#/dive/gate?thing=nand', { thing: null }), '#/dive/gate');
  assert.deepEqual(changed(focusOf('#/dive/gate'), focusOf('#/dive/gate?thing=nand')), ['thing']);
});

test('along from every row of the ways in takes a declared route', () => {
  assert.ok(ROWS.length >= 25, 'the table has ' + ROWS.length + ' rows');
  for (const h of ROWS) for (const s of STAGES) {
    const to = alongFrom(h, s); if (!to) { assert.equal(alongTo(whereOf(h), s), null, h + ' → ' + s); continue; }
    assert.ok(routeFor('along', focusOf(h), focusOf(to)), h + ' → ' + s + ' (' + to + ') changes ' + changed(focusOf(h), focusOf(to)).join(', ') + ', which no route declares');
  }
});

test('along keeps the question you hold, and the level wherever it exists there', () => {
  assert.equal(alongFrom('#/on/perfect/dive/gate', 'design'), '#/on/perfect/studio/gate');
  assert.equal(alongFrom('#/on/perfect/dive/gate', 'make'), '#/on/perfect/chip/2/build');
  assert.equal(alongFrom('#/dive/gate?q=think', 'make'), '#/chip/2/build?q=think');
  assert.equal(alongFrom('#/q/perfect', 'open'), '#/place/lab?q=perfect');
  assert.equal(alongFrom('#/on/do/dive/gate', 'design'), '#/studio/gate');
  /* where the level does not exist at that stage, along steps to the stage's place, the rung dropped */
  const f = focusOf(alongFrom('#/dive/atom', 'design')); assert.equal(f.rung, 'world'); assert.equal(f.stage, 'design');
});

test('in · out, the rows of steps and the ways in that change more than one part are declared', () => {
  for (let i = 0; i + 1 < DIVE_LEVELS.length; i++) {
    const a = focusOf('#/dive/' + DIVE_LEVELS[i]), b = focusOf('#/dive/' + DIVE_LEVELS[i + 1] + '?thing=x');
    assert.equal(routeFor('in', a, b), 'in'); assert.equal(routeFor('out', b, a), 'out');
  }
  for (let i = 0; i + 1 < STACK_RUNGS.length; i++) assert.equal(routeFor('out', focusOf('#/stack/' + STACK_RUNGS[i]), focusOf('#/stack/' + STACK_RUNGS[i + 1])), 'out');
  for (const v of ['line', 'bench']) { const S = stepsOf(v); for (let i = 0; i + 1 < S.length; i++) assert.ok(routeFor('along', focusOf('#/' + v + '/' + S[i]), focusOf('#/' + v + '/' + S[i + 1])), v + ' ' + S[i] + ' → ' + S[i + 1]); }
  assert.equal(routeFor('out', focusOf('#/dive/chip'), focusOf(riseOf(whereOf('#/dive/chip')))), 'out');
  /* Hold's last block to your stack; a station's Go inside; a question card's lit level; the Map */
  assert.equal(routeFor('in', focusOf('#/hold/end'), focusOf('#/stack/chip')), 'hold-stack');
  assert.equal(routeFor('in', focusOf('#/hold/years/1990'), focusOf('#/stack')), 'hold-stack');
  for (const p of PLACES) { const f = focusOf('#/place/' + p); for (const h of ['#/line/print', '#/place/datacentre/0', '#/studio/chip', '#/dive/phone/phone']) if (f.stage === focusOf(h).stage) assert.ok(routeFor('in', f, focusOf(h)), p + ' → ' + h); }
  assert.equal(routeFor('in', focusOf('#/place/port'), focusOf('#/line/pkg')), 'in');
  assert.equal(routeFor('in', focusOf('#/q/perfect'), focusOf('#/on/perfect/dive/gate')), 'lit-level');
  /* pulled back to the Map, no part changes: the atlas holds them all */
  assert.equal(routeFor('out', focusOf('#/dive/gate?thing=nand'), focusOf(mapOf('#/dive/gate?thing=nand'))), 'stay');
  assert.equal(routeFor('out', focusOf('#/dive/gate?thing=nand'), focusOf('#/log')), 'read');
  assert.equal(routeFor('in', focusOf('#/w/fail'), focusOf('#/dive/gate')), 'leave');
  assert.equal(routeFor('in', focusOf('#/log'), focusOf('#/line/print')), 'map-cell');
  assert.equal(routeFor('in', focusOf(mapOf('#/on/perfect/dive/gate')), focusOf('#/on/perfect/dive/gate')), 'stay');
});

test('a move no route declares fails', () => {
  assert.equal(routeFor('tap', focusOf('#/dive/gate'), focusOf('#/line/print')), null);
  assert.equal(routeFor('in', focusOf('#/dive/gate'), focusOf('#/dive/block?q=think')), null);
  assert.equal(routeFor('along', focusOf('#/dive/gate?q=think'), focusOf('#/chip/2/build')), null);
  assert.equal(routeFor('set', focusOf('#/dive/gate'), focusOf('#/dive/gate?version=today&thing=nand')), null);
  /* every declared route names parts of focus only */
  for (const [id, R] of Object.entries(ROUTES)) assert.deepEqual(R.parts.concat(R.steps || []).filter(k => !PARTS.includes(k)), [], id);
});

test('the Map is the world pulled back: it holds the address it came from, and its focus', () => {
  assert.equal(mapOf('#/dive/gate'), '#/log/from/dive/gate');
  assert.equal(fromOf(mapOf('#/on/perfect/dive/gate?thing=nand')), '#/on/perfect/dive/gate?thing=nand');
  const m = focusOf(mapOf('#/stack/make/gate')); assert.equal(m.rung, 'gate'); assert.equal(m.stage, 'make'); assert.equal(m.camera.view, 'log');
  assert.equal(mapOf('#/log/lattice'), '#/log'); assert.equal(mapOf('#/w/fail'), '#/log'); assert.equal(mapOf('#/log/from/dive/gate'), '#/log/from/dive/gate');
  for (const c of CHALLENGES) { const f = focusOf('#/do/' + encodeURIComponent(c.id)); assert.equal(addressOf(f), '#/do/' + encodeURIComponent(c.id)); }
});

test('where along lands can be named, for every row of the ways in, in words that exist (they wait for the loop\'s new form, #807)', () => {
  const EN = readWords('en');
  for (const h of ROWS) for (const s of STAGES) {
    const P = previewOf(h, s); if (!P) { assert.equal(alongTo(whereOf(h), s), null, h + ' → ' + s); continue; }
    const keys = ['loop.pv.' + P.kind, 'loop.stage.' + s, 'loop.as.' + s].concat(P.place ? ['map.' + P.place + '.t'] : [], P.level ? ['depth.' + P.level + '.name'] : [], P.kind !== 'place' ? ['loop.view.' + P.view] : [], P.carry ? ['loop.pv.carry', 'depth.' + P.carry + '.name'] : []);
    for (const k of keys) assert.ok(k in EN, h + ' → ' + s + ' needs ' + k);
    assert.equal(P.to, alongTo(whereOf(h), s));
  }
});

test('the first page opens on the whole chip, the fifty years have their own start, and the square is carried into your stack (#579, #582)', () => {
  for (const h of ['#/', '#/hold/chip', '#/hold/years', '#/hold/years/1990', '#/stack/chip?thing=square', '#/stack/design/gate?thing=square&q=perfect']) assert.equal(addressOf(focusOf(h)), h);
  assert.equal(focusOf('#/').camera.view, 'hold'); assert.equal(focusOf('#/').time, null);
  assert.equal(focusOf('#/stack/chip?thing=square').thing, 'square');
  assert.equal(routeFor('tap', focusOf('#/'), focusOf('#/hold/years')), 'tap');
  assert.equal(routeFor('scrub', focusOf('#/hold/years'), focusOf('#/hold/years/1990')), 'hold-years');
  assert.equal(routeFor('tap', focusOf('#/hold/years/1990'), focusOf('#/hold/leak')), 'hold-years');
  assert.equal(routeFor('hold', focusOf('#/hold/island'), focusOf('#/stack/chip?thing=square')), 'hold-stack');
  assert.equal(routeFor('hold', focusOf('#/hold/end'), focusOf('#/stack/chip?thing=square')), 'hold-stack');
  /* holding with a question open carries the question too (#616) */
  assert.equal(routeFor('hold', focusOf('#/hold/island'), focusOf('#/stack/chip?thing=square&q=vn')), 'hold-stack');
  assert.equal(focusOf('#/stack/chip?thing=square&q=vn').question, 'vn');
});

test('a move no view declared (an address typed, a plain link, the browser\'s back) is a link: what it says whole, or the way in it is (#616)', () => {
  assert.equal(routeFor('link', focusOf('#/dive/gate'), focusOf('#/line/print?thing=mask')), 'link');
  assert.equal(routeFor('link', focusOf('#/stack/gate'), focusOf('#/dive/switch?q=think')), 'link');
  assert.equal(routeFor('link', focusOf('#/log'), focusOf('#/line/print')), 'map-cell');
  assert.equal(routeFor('link', focusOf('#/dive/gate'), focusOf('#/w/fail')), 'read');
  assert.equal(routeFor('link', focusOf('#/dive/gate'), focusOf('#/dive/gate')), 'stay');
  /* a lens picked by hand is in the address (#/on/<lens>/…): reading it back holds the question, and putting it down is a move of its own */
  const on = focusOf('#/on/physics/dive/gate'); assert.equal(on.question, 'physics'); assert.equal(addressOf(on), '#/on/physics/dive/gate');
  assert.equal(routeFor('ask', focusOf('#/dive/gate'), on), 'ask');
  /* your stack's version: the recipe it shows, read back whole */
  const v = focusOf('#/stack/chip?version=far%2Flight%2Fprogram%2Ffew'); assert.equal(v.version, 'far/light/program/few'); assert.equal(addressOf(v), '#/stack/chip?version=far%2Flight%2Fprogram%2Ffew'); assert.equal(routeFor('set', focusOf('#/stack/chip'), v), 'set');
});

test('the level view and the Level move (#876): the thing in the path, the level and the part held the camera\'s; the move changes no part', () => {
  const f = focusOf('#/level/transistor/exact/model');
  assert.deepEqual([f.camera.view, f.thing, f.rung, f.stage, f.camera.level, f.camera.part], ['level', 'transistor', 'switch', null, 'exact', 'model']);
  for (const a of ['#/level/transistor/principle/concept', '#/level/fab/exact/looks', '#/dive/switch?lv=intuition.mechanism', '#/do/transistor?lv=engineering.model', '#/level/transistor/ensemble/set?q=think'])
    assert.equal(addressOf(focusOf(a)), a, a + ' reads back unchanged');
  /* the part held is a camera's tail, never a part */
  assert.equal(focusOf('#/dive/switch?lv=intuition.mechanism').camera.lv, 'intuition.mechanism');
  assert.deepEqual(changed(focusOf('#/dive/switch'), focusOf('#/dive/switch?lv=intuition.mechanism')), []);
  assert.ok(!PARTS.includes('lv') && !ROUTES.level.parts.length);
  const L = ['#/level/transistor/principle/mechanism', '#/dive/switch?lv=intuition.mechanism', '#/do/transistor?lv=engineering.mechanism', '#/level/transistor/exact/mechanism', '#/level/transistor/ensemble/mechanism'];
  for (const a of L) for (const b of L) assert.ok(['level', 'stay'].includes(routeFor('level', focusOf(a), focusOf(b))), a + ' → ' + b);
  /* it keeps the rung and the question you hold: a move that changes them is not the Level move */
  assert.equal(routeFor('level', focusOf('#/level/transistor/exact/model'), focusOf('#/dive/gate')), null);
  assert.equal(routeFor('level', focusOf('#/level/transistor/exact/model?q=think'), focusOf('#/level/transistor/principle/model')), null);
  assert.equal(routeFor('level', focusOf('#/level/transistor/exact/model'), focusOf('#/line/print')), null);
});

test('the Level move through Your stack and parts acting together (#1033): a strip move between them is Level, not a link', () => {
  const L = ['#/dive/block?lv=engineering.model', '#/stack/block?lv=engineering.model', '#/together/block?lv=ensemble.model'];
  for (const a of L) for (const b of L) if (a !== b) assert.ok(['level', 'stay'].includes(routeFor('level', focusOf(a), focusOf(b))), a + ' → ' + b);
  assert.equal(routeFor('level', focusOf(L[1]), focusOf(L[2])), 'level');
  assert.ok(ROUTES.level.views.includes('stack') && ROUTES.level.views.includes('together'));
});

test('parts acting together (#849): the dive at a level and the same level many at a time are one focus but the camera; the move changes no part', () => {
  for (const lv of ['chip', 'block', 'gate', 'switch', 'atom']) {
    const a = focusOf('#/dive/' + lv), b = focusOf('#/together/' + lv);
    assert.deepEqual([b.camera.view, b.rung, b.stage, b.thing], ['together', lv, null, null], lv);
    assert.equal(addressOf(b), '#/together/' + lv, 'it reads back unchanged');
    /* the rung stays; the dive's stage of use is put down there and picked up again on the way back */
    assert.deepEqual(changed(a, b), ['stage']);
    assert.equal(routeFor('ensemble', a, b), 'ensemble'); assert.equal(routeFor('ensemble', b, a), 'ensemble');
  }
  assert.ok(!ROUTES.ensemble.parts.length);
  /* above the dive (#1062): the machine many at a time is its rung, read back unchanged, with no dive to pair with */
  const m = focusOf('#/together/machine');
  assert.deepEqual([m.camera.view, m.rung, m.stage], ['together', 'machine', null]);
  assert.equal(addressOf(m), '#/together/machine');
  /* another level is not the same level many at a time */
  assert.equal(routeFor('ensemble', focusOf('#/dive/block'), focusOf('#/together/atom')), null);
  assert.equal(routeFor('ensemble', focusOf('#/dive/gate'), focusOf('#/together/block')), null);
  assert.equal(routeFor('ensemble', focusOf('#/line/print'), focusOf('#/together/block')), null);
});
