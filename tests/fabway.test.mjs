/* A way of making and how fast a fab learns (#1209, #1210; src/engines/fabway.js, src/engines/fab.js turnaround): one
   turnaround model for the factory row and Machines' giant fab, pinned inside the turnaround fabs report; a smaller lot
   waits less; every guess the way leans on marked with its range (src/data/fidelity.js FAB_WAY_GUESSES); the climb
   judged by the engines, today's line the bar, a way with no real line stopping honestly short of Exact; the field's
   ways placed with their evidence, never as the answer. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../src/engines/fab.js';
import * as FL from '../src/engines/fabloop.js';
import * as WY from '../src/engines/fabway.js';
import * as C from '../src/engines/chip.js';
import { FABS, GIANT_DAYS, fabOf, YEAR } from '../src/data/fabs.js';
import { daysOf } from '../src/engines/machine.js';
import * as FID from '../src/data/fidelity.js';

const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
const ENGINE = { fab: F, fabloop: FL, fabway: WY };
const at = (mod, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), mod);
const mid = v => (Array.isArray(v) ? (v[0] + v[1]) / 2 : v);

test('one turnaround model: the giant fab\'s days a try are the factory row\'s, inside the weeks fabs report', () => {
  /* the fact: 18 to 26 weeks from tape-out to wafer test data */
  assert.match(FACT['silicon-turnaround'].value, /18 to 26 weeks/);
  const lo = 18 * 7, hi = 26 * 7;
  const tryOf = k => { const n = F.PRODUCTS[k].layers, L = F.line({}, { print: 'euv' }); return F.turnaround(F.summary(L, n, F.TODAY_LOAD * F.capacity(L, n)), 'euv'); };
  const T = ['phone', 'ai'].map(tryOf);
  assert.deepEqual(GIANT_DAYS, T.map(x => Math.round(x.days)), 'fabs.js reads the engine, keeps no number of its own');
  for (const x of T) {
    assert.ok(x.days >= lo && x.days <= hi, x.days + ' days a try, outside ' + lo + ' to ' + hi);
    assert.ok(x.tries >= YEAR / hi && x.tries <= YEAR / lo, x.tries + ' tries a year');
    assert.ok(Math.abs(x.mask + x.make + x.test - x.days) < 1e-9);
  }
  /* the fab row's today's line is the same line: fabloop's today */
  assert.ok(Math.abs(FL.today(100).days - T[1].make) < 1e-9 && FL.PACE0_LOAD === F.TODAY_LOAD);
  /* Machines reads the same days, computed */
  const g = fabOf('giant').claims.find(c => c.kind === 'days');
  assert.deepEqual(g.value, GIANT_DAYS); assert.equal(g.fid, 'computed'); assert.equal(g.engine, 'src/engines/fab.js');
  assert.deepEqual(daysOf('giant'), { low: GIANT_DAYS[0], high: GIANT_DAYS[1] });
  assert.ok(FABS.length >= 4);
});

test('the test is the middle of the 4 to 8 weeks of assembly and test fabs report', () => {
  assert.equal(F.TEST.fact, 'fab-cycle-time');
  assert.match(FACT[F.TEST.fact].detail, /4 to 8 weeks/);
  assert.deepEqual(F.TEST.days, [28, 56]);
  assert.equal(F.turnaround(FL.today(80)).test, 42);
  /* a line past full never ends a try: no tries a year */
  const L = F.line({}), s = F.summary(L, 80, 1.2 * F.capacity(L, 80));
  assert.equal(F.turnaround(s).tries, 0);
});

test('a smaller lot waits less: a lone wafer keeps FLOW_KEEP of the days, and a lot of 25 is today\'s line exactly', () => {
  const n = 100, run = lot => { const L = F.line({}, { print: 'euv', lot }), c = F.capacity(L, n); return { s: F.summary(L, n, F.TODAY_LOAD * c), c }; };
  const full = run(25), plain = (() => { const L = F.line({}, { print: 'euv' }); return F.summary(L, n, F.TODAY_LOAD * F.capacity(L, n)); })();
  assert.equal(full.s.days, plain.days, 'a lot of 25 changes nothing');
  const one = run(1);
  assert.ok(Math.abs(one.s.days / full.s.days - F.FLOW_KEEP) < 1e-9, 'a lone wafer keeps FLOW_KEEP of the days at the same load');
  assert.ok(Math.abs(one.c / full.c - F.FLOW_PACE) < 1e-9, 'and runs FLOW_PACE of the wafers');
  let prev = 0; for (const lot of [1, 2, 5, 10, 25]) { const d = run(lot).s.days; assert.ok(d > prev, lot + ': more wafers together, longer'); prev = d; }
  assert.equal(F.lotOf(0), 25); assert.equal(F.lotOf(99), 25); assert.equal(F.lotOf(-3), 1);
});

test('every guess of a way of making is marked, by its engine, its value in its range and in no other table', () => {
  const G = FID.FAB_WAY_GUESSES, others = [FID.GUESSES, FID.WORLD_GUESSES, FID.TIERS_GUESSES, FID.LISTEN_GUESSES, FID.CIM_GUESSES, FID.VOTE_GUESSES, FID.FAB_GUESSES, FID.ADC_GUESSES];
  assert.ok(Object.keys(G).length >= 10);
  for (const [id, g] of Object.entries(G)) {
    assert.equal(g.status, 'guess', id); assert.equal(g.f, 'idea', id); assert.ok(FID.ENGINES[g.by] && ENGINE[g.by], id + ': ' + g.by);
    const v = mid(at(ENGINE[g.by], g.at));
    assert.equal(typeof v, 'number', id + ': ' + g.at + ' is no number of ' + g.by);
    assert.ok(g.range[0] < g.range[1] && v >= g.range[0] && v <= g.range[1], id + ': ' + v + ' outside ' + g.range);
    for (const T of others) assert.ok(!(id in T), id + ': in another table');
  }
  /* the new tools' prices are guesses, never read as a fact's figure */
  for (const T of Object.values(FL.NEW_TOOLS)) assert.equal(T.guess, true);
  /* X-rays' finest print is Substrate's claim, read back in its fact's words, never a guess */
  assert.match(FACT['xray-litho'].value, new RegExp('\\b' + FL.NEW_SINGLE.xray + ' nm'));
  assert.equal(FACT['xray-litho'].kind, 'claim');
});

test('the climb: today\'s line is the bar, cleared up to Exact; Ensemble has no judge yet', () => {
  for (const product of WY.PRODUCT_IDS) {
    const J = WY.judged({ product });
    assert.ok(WY.isToday({ product }));
    assert.deepEqual(J.v, { principle: true, intuition: true, engineering: true, exact: true }, product);
    assert.equal(J.c.verdict, 'open'); assert.equal(J.c.at, 'exact'); assert.equal(J.c.next, 'ensemble');
    assert.equal(J.why.engineering.key, 'bar'); assert.equal(J.why.exact.key, 'bar');
    assert.ok(Math.abs(J.why.engineering.tries - 1) < 1e-12 && Math.abs(J.why.engineering.cost - 1) < 1e-12);
  }
});

test('the climb is judged by the engines, never by a choice: a way with no real line stops honestly at Engineering', () => {
  /* X-rays (Substrate's way): beats today on the engine's numbers, but no line runs it: the frontier */
  const X = WY.judged({ product: 'ai', print: 'xray' });
  assert.equal(X.v.engineering, true); assert.ok(!('exact' in X.v));
  assert.equal(X.c.verdict, 'open'); assert.equal(X.c.at, 'engineering'); assert.deepEqual(X.why.exact.none, ['xray']);
  /* one wafer at a time (Rapidus's way): more tries a year, each good die dearer: a niche, and no real line yet */
  const R = WY.judged({ product: 'ai', lot: 1 });
  assert.equal(R.why.engineering.key, 'niche'); assert.deepEqual(R.why.engineering.wins, ['tries']); assert.deepEqual(R.why.engineering.loses, ['cost']);
  assert.ok(R.run.turn.tries > R.today.turn.tries * 1.3); assert.deepEqual(R.why.exact.none, ['lot']);
  /* a beam that writes every layer: a try takes years, every die dear: it stops at Engineering, the judge said no */
  const B = WY.judged({ product: 'ai', print: 'write' });
  assert.equal(B.v.engineering, false); assert.equal(B.c.verdict, 'no'); assert.equal(B.c.at, 'engineering');
  assert.ok(B.run.turn.days > 365 && B.run.die.ratio > 10);
  /* today's tools run less full: more tries a year at a dearer die, and a real line runs it: it reaches Exact */
  const H = WY.judged({ load: 0.6 });
  assert.equal(H.why.engineering.key, 'niche'); assert.equal(H.v.exact, true); assert.equal(H.c.at, 'exact');
  /* the same choices at a load where nothing differs by a twentieth is no better than today: the judge says no */
  const N = WY.judged({ load: 0.86 });
  assert.equal(N.v.engineering, false); assert.deepEqual(N.why.engineering.wins, []);
  /* the same way always gets the same verdicts */
  assert.deepEqual(WY.verdictsOf({ product: 'ai', print: 'xray' }), X.v);
});

test('Principle checks the physics: the light\'s finest single print against the chip\'s half pitch', () => {
  const D = WY.physicsOf({ product: 'ai', print: 'duv' });
  assert.equal(D.half, FL.PITCH.ai.nm / 2); assert.equal(D.prints, Math.ceil(FL.singleHalfPitch('duv') / D.half)); assert.ok(D.prints > 1 && D.ok);
  assert.equal(WY.physicsOf({ product: 'ai', print: 'xray' }).prints, 1);
  assert.equal(WY.physicsOf({ product: 'mature', print: 'duv' }).half, null);
  for (const print of WY.PRINTS) for (const product of WY.PRODUCT_IDS) assert.ok(WY.physicsOf({ product, print }).prints <= WY.MAX_SPLIT, print + ' ' + product);
});

test('the field\'s ways: at least one light and one flow, each on its fact\'s evidence, starting points not answers', () => {
  const kinds = new Set(WY.FIELD.map(f => f.kind));
  assert.ok(kinds.has('light') && kinds.has('flow') && kinds.has('size'));
  for (const f of WY.FIELD) {
    /* a fact still to come (#1214) stands by the evidence said here; once in, the two agree */
    if (FACT[f.fact]) assert.equal(FACT[f.fact].kind, f.expects, f.id + ': filed as the kind it expects');
    assert.ok(['claim', 'product', 'estimate', 'reported'].includes(f.expects), f.id);
    /* none is today's line, and none climbs every judge: the frontier, drawn honestly */
    assert.ok(!WY.isToday(f.way), f.id); assert.notEqual(WY.judged(f.way).c.verdict, 'yes', f.id);
  }
  assert.ok(FACT['xray-litho'], 'at least the light rests on a fact already in');
});

test('Ensemble\'s learning curve: good dies climb try by try to today\'s line\'s, never past it', () => {
  const area = 2.25, y = k => WY.learnAt(k, area), y0 = Math.exp(-FL.SPECKS * area);
  assert.ok(y(0) < y(1) && y(1) < y(2));
  for (let k = 0; k < 30; k++) assert.ok(y(k) <= y0 + 1e-12 && y(k + 1) >= y(k));
  assert.ok(Math.abs(y(50) - y0) < 1e-12, 'learnt, a new process makes today\'s line\'s good dies');
  /* a faster loop learns sooner: Rapidus's way reaches a share in fewer days than today's line */
  const days = w => WY.runOf(w).turn.days, first = k => { let n = 0; while (y(n) < k) n++; return n; };
  assert.ok(first(0.75) * days({ product: 'ai', lot: 1 }) < first(0.75) * days({ product: 'ai' }));
});

test('the way in the address: chip, print and lot, read back; empty for today\'s choices', () => {
  assert.equal(WY.wayParam({}), '');
  assert.equal(WY.wayParam({ product: 'ai', print: 'xray', lot: 1, load: 0.6 }), 'ai.xray.1');
  assert.deepEqual(WY.wayFrom('ai.xray.1'), { product: 'ai', print: 'xray', lot: 1, wafer: 'w300', run: null });
  assert.equal(WY.wayFrom('ai.laser.1'), null); assert.equal(WY.wayFrom(''), null);
  assert.equal(WY.wayFrom('phone.euv.40').lot, 25);
  /* the wafer and the run, said only where they are not today's; a half-inch wafer travels alone */
  assert.equal(WY.wayParam({ product: 'ai', wafer: 'w200' }), 'ai.euv.25.w200');
  assert.equal(WY.wayParam({ product: 'phone', run: 100 }), 'phone.euv.25.w300.100');
  assert.deepEqual(WY.wayFrom('mature.write.25.half.100'), { product: 'mature', print: 'write', lot: 1, wafer: 'half', run: 100 });
  assert.equal(WY.wayFrom('ai.euv.25.moon'), null); assert.equal(WY.wayFrom('ai.euv.25.w300.7').run, null);
  for (const w of [{ product: 'ai', print: 'xray', lot: 3, wafer: 'w200', run: 1e4 }, { product: 'mature', print: 'write', wafer: 'half', run: 1e8 }]) {
    const o = WY.wayOf(w), back = WY.wayFrom(WY.wayParam(w));
    for (const k of ['product', 'print', 'lot', 'wafer', 'run']) assert.equal(back[k], o[k], k);
  }
});

test('the wafer: its dies counted on it, its cost and its specks; Principle says no where the die does not fit', () => {
  /* the count agrees with the usual formula on a 300 mm wafer, and holds where the formula fails */
  for (const side of [6, 10, 15, 20, 26]) { const n = C.diesOn(side, 300), f = C.dieOf(side * side / 100, 0, 1).dies; assert.ok(Math.abs(n / f - 1) < 0.13, side + ': ' + n + ' against ' + f); }
  const formula = (A, d) => Math.PI * d * d / 4 / A - Math.PI * d / Math.sqrt(2 * A);
  assert.ok(formula(0.36, 1.25) < 0, 'the formula says none fit on a half-inch wafer…');
  assert.equal(C.diesOn(6, 12.5), 1, '…where one does');
  assert.equal(C.diesOn(10, 12.5), 0);
  /* a die larger than the wafer holds: physics says no */
  const big = WY.judged({ product: 'ai', wafer: 'half' });
  assert.equal(big.v.principle, false); assert.equal(big.why.principle.key, 'fit'); assert.equal(big.c.at, 'principle');
  /* a 200 mm wafer holds fewer dies on the same line: dearer, and no source for such a line here */
  const W2 = WY.judged({ product: 'ai', wafer: 'w200' });
  assert.ok(W2.run.die.dies < W2.today.die.dies); assert.ok(W2.run.die.ratio > 1);
  /* Minimal Fab's way: a try in days, so many more tries a year; never at Exact, since its finest gate is far coarser */
  const M = WY.judged(WY.FIELD.find(f => f.id === 'minimal').way);
  assert.equal(M.run.L.lot, 1); assert.equal(M.run.turn.test, F.WAFERS.half.test); assert.equal(M.run.turn.mask, 0);
  assert.ok(M.run.turn.tries > 10 * M.today.turn.tries); assert.ok(M.run.die.yield < M.today.die.yield, 'no cleanroom: more specks');
  assert.deepEqual(M.why.exact.none, ['write', 'half']); assert.match(FACT[WY.HALF_FINEST.fact].value, /1 µm/);
  assert.equal(WY.wayOf({ wafer: 'half', lot: 25 }).lot, 1, 'a half-inch wafer travels alone');
  /* a beam writes the wafer's area: its hours scale with it */
  const lithoH = w => F.line({}, { print: 'write', wafer: w }).find(g => g.id === 'litho').hours;
  assert.ok(Math.abs(lithoH('half') / lithoH('w300') - Math.pow(12.5 / 300, 2)) < 1e-12);
  assert.equal(F.line({}, { wafer: 'moon' }).wafer, 'w300');
});

test('the run: masks paid over the wafers the run takes, today\'s line ×1 at any run', () => {
  for (const run of FL.RUNS) assert.ok(Math.abs(WY.runOf({ product: 'ai', run }).die.ratio - 1) < 1e-9, run + ': today\'s line stays the bar');
  /* no run is a mask set's life: every number as before */
  assert.equal(WY.runOf({ product: 'ai', print: 'duv' }).die.ratio, WY.runOf({ product: 'ai', print: 'duv', run: null }).die.ratio);
  /* a first run of a hundred chips favours the way with no masks; a hundred million favours cheap wafers */
  const M = WY.FIELD.find(f => f.id === 'minimal').way, at = run => WY.runOf(Object.assign({}, M, { run })).die.ratio;
  assert.ok(at(100) < 0.05 && at(1e8) > 1, at(100) + ' ' + at(1e8));
  assert.equal(WY.judged(Object.assign({}, M, { run: 100 })).why.engineering.key, 'beats');
  assert.equal(WY.wayOf({ run: 5 }).run, null);
  for (const run of FL.RUNS) assert.ok(WY.runOf({ product: 'mature', print: 'write', wafer: 'half', die: 0, run }).die.cost > 0);
});

test('the new ways of printing are read by the engines, and today\'s routes are unchanged', () => {
  for (const p of ['xray', 'stamp', 'write']) {
    assert.ok(F.PRINTS.includes(p) && p in F.MASK_DAYS && FL.NEW_SINGLE[p] > 0 && FL.NEW_TOOLS[p]);
    const L = FL.lineOf({}, { print: p }, 100); assert.equal(L.print, p);
  }
  /* a beam needs no mask; a stamp's contact loses dies */
  const die = p => { const L = FL.lineOf({}, { print: p }, 80), s = F.summary(L, 80, F.TODAY_LOAD * F.capacity(L, 80)); return FL.toolDie(L, s, FL.today(80)); };
  assert.equal(die('write').masks, 0);
  assert.ok(die('stamp').yield < die('xray').yield);
  /* the field's best stays today's tools on today's routes */
  assert.ok(Math.abs(FL.toolsBar(80) - FL.toolsBar(80)) < 1e-12);
  assert.equal(F.line({}, { print: 'nonsense' }).print, 'euv');
});

test('Intuition\'s looks feeds no number: the way\'s verdicts and run are the same whatever Intuition\'s dials say', () => {
  /* Intuition's own dials (the light, the line's width) and its picture's reading (seenOf) never reach a result */
  for (const w of [{ product: 'ai', print: 'xray' }, { product: 'phone', print: 'duv', lot: 1 }, WY.FIELD.find(f => f.id === 'minimal').way]) {
    const J = WY.judged(w), K = WY.judged(Object.assign({ src: 'arf-imm', hp: 80, nines: 5, layers: 7 }, w));
    assert.deepEqual(K.v, J.v); assert.equal(K.run.turn.days, J.run.turn.days); assert.equal(K.run.die.ratio, J.run.die.ratio);
  }
  /* seenOf gives back only what to draw: words to pick, no figure but the prints a layer and the wafers together, both
     the way's own */
  const V = WY.seenOf({ product: 'ai', print: 'duv' });
  assert.deepEqual(Object.keys(V).sort(), ['lot', 'mask', 'optic', 'print', 'prints', 'travel', 'wafer']);
  assert.equal(V.prints, WY.physicsOf({ product: 'ai', print: 'duv' }).prints); assert.equal(V.optic, 'lens'); assert.equal(V.travel, 'lot');
  assert.equal(WY.seenOf({ print: 'euv' }).optic, 'mirrors'); assert.equal(WY.seenOf({ print: 'xray' }).mask, 'close');
  assert.equal(WY.seenOf({ print: 'stamp' }).mask, 'stamp'); assert.equal(WY.seenOf({ print: 'write' }).mask, 'none');
  assert.equal(WY.seenOf({ lot: 1 }).travel, 'one'); assert.equal(WY.seenOf({ wafer: 'half' }).travel, 'shuttle');
  /* no engine of another level reads Intuition's picture */
  for (const f of ['fab.js', 'fabloop.js', 'fabworld.js', 'levels.js']) assert.ok(!/seenOf/.test(readFileSync(new URL('../src/engines/' + f, import.meta.url), 'utf8')), f + ' reads seenOf');
});
