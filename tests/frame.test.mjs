// The core questions as lenses (src/data/frame.js, src/engines/frame.js): every experiment and challenge is filed under real
// questions, every word a lens shows exists, every level with questions offers a handful of lenses, and each lens holds
// what it says (its own stops, challenges played at that level, a question it meets that also lives there or by a seam).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as FrameData from '../src/data/frame.js';
import { FIELD } from '../src/data/questions.js';
import { partsOf } from '../src/app/scenes.js';
import { NOT_A_SIZE } from '../src/data/atlas.js';
const { QUESTIONS, FILED, MEETS, MARKS, RUNG_LENS, RISES } = FrameData;
import { IDS, MAX_AT, createLenses, depthOfHref, meetOf, pairOf, questionOf, stackLenses, stackMarks, whenOf } from '../src/engines/frame.js';
import * as Path from '../src/engines/path.js';
import { RUNGS, LEVELS, EXAMPLE } from '../src/data/path.js';
import { TODAY } from '../src/engines/arch.js';
import * as LensEngine from '../src/engines/lens.js';
import { EXPERIMENTS } from '../src/engines/experiments.js';
import { STOPS, THREADS } from '../src/data/weave.js';
import { CHALLENGES } from '../src/v2/game.js';
import { doHome, whereOf } from '../src/engines/way.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const L = createLenses({ experiments: EXPERIMENTS, stops: STOPS, challenges: CHALLENGES, doHome });
const DEPTHS = [...new Set(Object.keys(STOPS).map(k => k.split('.')[1]))];

test('seventeen questions, each with its words and an icon', () => {
  assert.equal(QUESTIONS.length, 17);
  assert.equal(new Set(IDS).size, 17);
  for (const q of QUESTIONS) {
    assert.ok(q.word in EN, q.word);
    assert.ok(('frame.q.' + q.id) in EN, 'frame.q.' + q.id);
    assert.ok(('frame.q.' + q.id + '.hint') in EN, 'frame.q.' + q.id + '.hint');
    assert.match(q.icon, /^M[\d.\s,MLHVCSQTAZmlhvcsqtaz-]+$/);
  }
  assert.equal(questionOf('nope'), null);
});

test('every experiment and challenge is filed once, under real questions', () => {
  for (const x of EXPERIMENTS) {
    const f = FILED.experiments[x.id];
    assert.ok(f && f.length, 'experiment ' + x.id + ' is not filed');
    for (const q of f) assert.ok(IDS.includes(q), x.id + ': ' + q);
    assert.equal(new Set(f).size, f.length, x.id + ' files a question twice');
  }
  for (const c of CHALLENGES) {
    const f = FILED.challenges[c.id];
    assert.ok(f && f.length, 'challenge ' + c.id + ' is not filed');
    for (const q of f) assert.ok(IDS.includes(q), c.id + ': ' + q);
  }
  for (const id of Object.keys(FILED.experiments)) assert.ok(EXPERIMENTS.some(x => x.id === id), 'filed but gone: ' + id);
  for (const id of Object.keys(FILED.challenges)) assert.ok(CHALLENGES.some(c => c.id === id), 'filed but gone: ' + id);
  /* every question has something filed under it as its home */
  const homes = new Set([...Object.values(FILED.experiments), ...Object.values(FILED.challenges)].map(f => f[0]));
  for (const q of IDS) assert.ok(homes.has(q), q + ' is home to nothing');
});

/* a filing: a home question, then one or two it joins, all real and none twice */
const filedWell = (what, f) => {
  assert.ok(Array.isArray(f) && f.length >= 1 && f.length <= 3, what + ' is not filed, or files too many');
  for (const q of f) assert.ok(IDS.includes(q), what + ': ' + q + ' is not a question');
  assert.equal(new Set(f).size, f.length, what + ' files a question twice');
};
test('every question from the field and every stop is filed once, under real questions; nothing is filed by thread', () => {
  for (const q of FIELD) filedWell('field question ' + q.id, FILED.field[q.id]);
  for (const id of Object.keys(FILED.field)) assert.ok(FIELD.some(q => q.id === id), 'filed but gone: field ' + id);
  for (const k of Object.keys(STOPS)) filedWell('stop ' + k, FILED.stops[k]);
  for (const k of Object.keys(FILED.stops)) assert.ok(k in STOPS, 'filed but gone: stop ' + k);
  /* each stop belongs to the questions it is filed under, its home first */
  for (const k of Object.keys(STOPS)) assert.equal(L.questionsOfStop(k)[0], FILED.stops[k][0], k);
  assert.ok(!('THREAD_HOME' in FrameData), 'the threads no longer file anything');
  assert.ok(THREADS.length);
});

test('the field questions lead: at their home level, a lens gives its home ones first', () => {
  assert.equal(L.lensAt('geo', 'block').field[0], 'fetch');
  assert.equal(L.lensAt('vn', 'gate').field[0], 'spare');
  assert.equal(L.lensAt('copy', 'gate').field[0], 'brain');
  /* the field question weighs most at its home: its home question lives there */
  for (const q of FIELD.filter(f => f.home.level)) {
    const home = FILED.field[q.id][0], x = L.lensAt(home, q.home.level);
    assert.ok(x.field.includes(q.id), q.id + ' is not in the ' + home + ' lens at ' + q.home.level);
    if (DEPTHS.includes(q.home.level)) assert.ok(L.lensesAt(q.home.level).includes(home), q.id + ': ' + home + ' does not live at ' + q.home.level);
  }
  /* home ones before joins */
  for (const d of DEPTHS) for (const q of L.lensesAt(d)) {
    const f = L.lensAt(q, d).field, homes = f.map(id => FILED.field[id][0] === q);
    assert.deepEqual(homes, homes.slice().sort((a, b) => b - a), q + ' at ' + d + ': home field questions first');
    for (const id of f) assert.equal(FIELD.find(x => x.id === id).home.level, d);
  }
});

/* the levels with a picture: the mind, the stack's top rung, has none of its own (NOT_A_SIZE), and its marks are the
   stack's (stackMarks) */
const PICTURED = d => !NOT_A_SIZE.includes(d);
test('every lens that lives at a level has its mark there, on a part the level names', () => {
  const levels = [...new Set(DEPTHS.concat(FIELD.filter(f => f.home.level).map(f => f.home.level)))].filter(PICTURED);
  for (const d of levels) {
    const here = L.lensesAt(d); if (!here.length) continue;
    const parts = Object.keys(partsOf(d) || {});
    assert.ok(MARKS[d], d + ' has lenses but no marks');
    for (const q of here) assert.ok(parts.includes(MARKS[d][q]), d + ': the ' + q + ' lens has no mark on a part of the level (' + MARKS[d][q] + ')');
    for (const q of Object.keys(MARKS[d])) assert.ok(here.includes(q), d + ': a mark for ' + q + ', which does not live there');
  }
  for (const d of Object.keys(MARKS)) assert.ok(levels.includes(d), 'marks at ' + d + ', which is no level with lenses');
});

/* the two added on 28 November (#563): filed by what each item asks, never by its thread, each lives at three levels or
   more, with its mark there */
test('Body and world and Emergence live at three levels or more, each with its mark', () => {
  const levels = [...new Set(DEPTHS.concat(FIELD.filter(f => f.home.level).map(f => f.home.level)))];
  for (const q of ['body', 'emerge']) {
    const at = levels.filter(d => L.lensesAt(d).includes(q));
    assert.ok(at.length >= 3, q + ' lives at ' + at.join(', '));
    for (const d of at.filter(PICTURED)) assert.ok(MARKS[d][q], q + ' has no mark at ' + d);
  }
  /* the think world's question, where does the understanding live, is Emergence's at every depth it is asked */
  for (const k of ['think.rack', 'think.chip', 'think.atom']) assert.equal(FILED.stops[k][0], 'emerge', k);
  assert.equal(FILED.stops['life.car'][0], 'body');
});

/* the question on time (#625): filed by what each item asks about a timescale, it lives at three levels or more with
   its mark there, home to a challenge and an experiment of its own, and it pushed no lens out of a level: where it
   joins a level already holding six, it stays out (MAX_AT) */
test('the question on time lives at three levels or more, each with its mark, and takes no level\'s place', () => {
  const levels = [...new Set(DEPTHS.concat(FIELD.filter(f => f.home.level).map(f => f.home.level)))];
  const at = levels.filter(d => L.lensesAt(d).includes('time'));
  assert.ok(at.length >= 3, 'time lives at ' + at.join(', '));
  for (const d of at.filter(PICTURED)) assert.ok(MARKS[d].time, 'time has no mark at ' + d);
  assert.equal(FILED.challenges.months[0], 'time'); assert.equal(FILED.experiments['make-months'][0], 'time');
  /* the full levels it joins keep the six they had: the chip, the block, the board, the switch, the system on a chip,
     the car */
  const SIX = { chip: ['geo', 'line', 'eff', 'sutton', 'trust', 'perfect'], block: ['geo', 'copy', 'physics', 'dig', 'emerge', 'perfect'],
    board: ['geo', 'line', 'eff', 'emerge', 'perfect', 'copy'], switch: ['physics', 'moore', 'nat', 'copy', 'dig', 'sutton'],
    soc: ['line', 'perfect', 'dig', 'moore', 'vn', 'sutton'], car: ['line', 'body', 'human', 'perfect', 'sutton', 'physics'] };
  for (const [d, six] of Object.entries(SIX)) assert.deepEqual(L.lensesAt(d).slice().sort(), six.slice().sort(), d + ' keeps its six');
});

/* Machines that build machines (#863): filed by what each item asks about a machine that makes another, home to the
   circuit a blind search found, and it pushed no lens out of a level: the full levels it joins keep their six (MAX_AT),
   so it lives where there was room, the need, with its mark there */
test('Machines that build machines lives where there was room, with its mark, and takes no level\'s place', () => {
  const levels = [...new Set(DEPTHS.concat(FIELD.filter(f => f.home.level).map(f => f.home.level)))];
  const at = levels.filter(d => L.lensesAt(d).includes('self'));
  assert.ok(at.includes('need'), 'self lives at ' + at.join(', '));
  for (const d of at.filter(PICTURED)) assert.ok(MARKS[d].self, 'self has no mark at ' + d);
  assert.equal(FILED.experiments['limit-evolve'][0], 'self');
  for (const k of ['search', 'thousand', 'settle']) assert.ok(FILED.challenges[k].includes('self'), k);
  for (const k of ['idea.block', 'make.switch']) assert.ok(FILED.stops[k].includes('self'), k);
  const SIX = { gates: ['sutton', 'vn', 'perfect', 'line', 'trust', 'dig'], block: ['geo', 'copy', 'physics', 'dig', 'emerge', 'perfect'],
    atom: ['physics', 'moore', 'emerge', 'nat', 'perfect', 'dig'], switch: ['physics', 'moore', 'nat', 'copy', 'dig', 'sutton'] };
  for (const [d, six] of Object.entries(SIX)) assert.deepEqual(L.lensesAt(d).slice().sort(), six.slice().sort(), d + ' keeps its six');
});

test('where two lenses meet: every pair named, with its shape and its question; every front computed by one engine', () => {
  assert.equal(new Set(MEETS.map(m => m.a + '.' + m.b)).size, MEETS.length, 'a pair is written twice');
  for (const m of MEETS) {
    const k = m.a + '.' + m.b;
    assert.ok(IDS.includes(m.a) && IDS.includes(m.b) && m.a < m.b, k);
    for (const w of ['', '.q', '.open']) assert.ok(('frame.meet.' + k + w) in EN, 'frame.meet.' + k + w);
    assert.ok(['front', 'fork', 'chain'].includes(m.shape), k + ' has no shape');
    assert.equal(meetOf(m.b, m.a), k); assert.equal(pairOf(m.b, m.a), m);
    /* a front is never faked: it names the engine function that gives both its measures, from the same model */
    if (m.shape === 'front') {
      assert.equal(typeof LensEngine[m.front], 'function', k + ': the front names no engine function');
      const F = LensEngine[m.front](), pts = F.line(0);
      assert.ok(pts.length >= 5 && pts.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)), k + ': the front does not give both measures');
    } else assert.equal(m.front, undefined, k + ': only a front names a front engine');
    if (m.fork) { assert.equal(m.shape, 'fork'); const r = LensEngine[m.fork](); assert.ok(r.exact && r.computes, k + ': the fork does not measure both ways'); }
    if (m.chain) { assert.equal(m.shape, 'chain'); const r = LensEngine[m.chain](); assert.ok(r.steps.length >= 3 && r.steps.every(s => typeof s.lit === 'boolean'), k + ': the chain has no steps'); }
  }
  /* the old name is gone for the pairs (seam is the grid's line where a field question rises) */
  assert.ok(!('SEAMS' in FrameData));
  assert.ok(!Object.keys(EN).some(k => k.startsWith('frame.seam.')));
});

/* the meetings of the two added on 28 November (#565): six pairs, each lived in together somewhere, where both can be held */
test('Body and world meets three questions and Emergence four, at a level where both live', () => {
  const levels = [...new Set(DEPTHS.concat(FIELD.filter(f => f.home.level).map(f => f.home.level)))];
  for (const [q, others] of [['body', ['copy', 'physics', 'dig']], ['emerge', ['vn', 'sutton', 'geo', 'self']]]) {
    assert.deepEqual(MEETS.filter(m => m.a === q || m.b === q).map(m => (m.a === q ? m.b : m.a)).sort(), others.slice().sort(), q);
    for (const o of others) {
      const P = pairOf(q, o); assert.ok(P && P.shape !== 'front', q + ' and ' + o + ': a fork or a chain, no front without its engine');
      assert.ok(levels.some(d => L.lensesAt(d).includes(q) && L.lensesAt(d).includes(o)), q + ' and ' + o + ' live together nowhere');
    }
  }
});

/* the question on time's questions from the field and meetings (#626, built with the night's default: the two
   best-sourced). Bennett's leads at the logic, a level with room; Gray's is asked at the data centre, a place. It meets
   three questions, each at a pictured level where both live with their marks */
test('the question on time: its questions from the field lead at their homes, and it meets four questions where both live', () => {
  const want = { gray: ['bet', { place: 'datacentre' }], bennett: ['leak', { level: 'logic' }] };
  for (const [id, [shape, home]] of Object.entries(want)) {
    const f = FIELD.find(x => x.id === id);
    assert.ok(f, id + ' is not in FIELD'); assert.equal(f.shape, shape, id + ' is a ' + shape); assert.deepEqual(f.home, home, id + ': its home');
    assert.ok(f.prims.includes('time'), id + ': time is among its primitives'); assert.equal(FILED.field[id][0], 'time', id + ' is filed under time');
    assert.ok(!f.seam, id + ': no seam, so no two leaks share one');
  }
  assert.ok(L.lensesAt('logic').includes('time') && L.lensAt('time', 'logic').field[0] === 'bennett', 'Bennett leads the time lens at the logic');
  const others = ['moore', 'physics', 'perfect', 'self'];
  assert.deepEqual(MEETS.filter(m => m.a === 'time' || m.b === 'time').map(m => (m.a === 'time' ? m.b : m.a)).sort(), others.slice().sort());
  for (const o of others) {
    const P = pairOf('time', o); assert.ok(P && P.shape !== 'front', 'time and ' + o + ': a fork or a chain, no front without its engine');
    assert.ok(Object.keys(MARKS).some(d => MARKS[d].time && MARKS[d][o] && L.lensesAt(d).includes('time') && L.lensesAt(d).includes(o)), 'time and ' + o + ' are held together nowhere');
  }
});

/* Machines that build machines' questions from the field and meetings (#864, built with the issue's defaults). Von
   Neumann's leads at the clean room and Thompson's at the test, two levels with room, so no level loses a lens. It
   meets five questions, each at a pictured level where both live with their marks */
test('Machines that build machines: its questions from the field lead at their homes, and it meets five questions where both live', () => {
  /* the Darwin Gödel Machine's at the mind (#911): a level with no picture, met on the stack's top rung, so no mark */
  const want = { neumann: ['bet', { level: 'clean' }, 'time'], thompson: ['bet', { level: 'test' }, 'trust'], dgm: ['bet', { level: 'mind' }, 'trust'] };
  for (const [id, [shape, home, join]] of Object.entries(want)) {
    const f = FIELD.find(x => x.id === id);
    assert.ok(f, id + ' is not in FIELD'); assert.equal(f.shape, shape, id + ' is a ' + shape); assert.deepEqual(f.home, home, id + ': its home');
    assert.deepEqual(FILED.field[id], ['self', join], id + ' is filed under self, joining ' + join);
    assert.ok(!f.seam, id + ': no seam');
    assert.ok(L.lensesAt(home.level).includes('self') && L.lensAt('self', home.level).field[0] === id, id + ' leads the self lens at ' + home.level);
    if (PICTURED(home.level)) assert.ok(MARKS[home.level].self, 'self has a mark at ' + home.level);
  }
  /* the mind keeps Brooks's three and gains self and trust, within MAX_AT */
  assert.deepEqual(L.lensesAt('mind').slice().sort(), ['body', 'emerge', 'self', 'time', 'trust']);
  const others = ['line', 'emerge', 'time', 'human', 'trust'];
  assert.deepEqual(MEETS.filter(m => m.a === 'self' || m.b === 'self').map(m => (m.a === 'self' ? m.b : m.a)).sort(), others.slice().sort());
  for (const o of others) {
    const P = pairOf('self', o); assert.ok(P && P.shape !== 'front', 'self and ' + o + ': a fork or a chain, no front without its engine');
    assert.ok(Object.keys(MARKS).some(d => MARKS[d].self && MARKS[d][o] && L.lensesAt(d).includes('self') && L.lensesAt(d).includes(o)), 'self and ' + o + ' are held together nowhere');
  }
});

test('every level with questions offers a handful of lenses, each holding what it says', () => {
  for (const d of DEPTHS) {
    const here = L.lensesAt(d);
    assert.ok(here.length >= 2 && here.length <= MAX_AT, d + ' offers ' + here.length);
    for (const q of here) {
      const x = L.lensAt(q, d, DEPTHS);
      assert.equal(x.q, q);
      for (const id of x.field) assert.ok(FILED.field[id].includes(q) && ('field.' + id + '.q') in EN, id);
      for (const k of x.stops) { assert.equal(k.split('.')[1], d); assert.ok(L.questionsOfStop(k).includes(q)); assert.ok(('stop.' + k + '.q') in EN, k); }
      for (const id of x.challenges) assert.ok(CHALLENGES.some(c => c.id === id), id);
      assert.ok(x.field.length || x.stops.length || x.experiments.length || ('frame.at.' + q + '.' + d + '.q') in EN, q + ' at ' + d + ' has no form to show');
      for (const id of x.experiments) assert.ok(EXPERIMENTS.some(e => e.id === id), id);
      if (x.meets) { assert.notEqual(x.meets, q); if (x.meet) assert.ok(('frame.meet.' + x.meet) in EN); }
      if (x.next) { assert.notEqual(x.next, d); assert.ok(L.lensesAt(x.next).includes(q)); }
    }
  }
});

/* the data centre's flight (#944): a challenge played at the rack or the building (its home #/place/datacentre/<n>,
   #930) counts at the level that address shows, read from whereOf as the dive's, the line's and the bench's are; a lens
   met there leads to it, and no level goes past MAX_AT for it */
test('a challenge played in the data centre\'s flight counts at the level it is played at', () => {
  for (let n = 0; n <= 5; n++) assert.equal(depthOfHref('#/place/datacentre/' + n), whereOf('#/place/datacentre/' + n).level, 'stop ' + n);
  for (const [h, d] of [['#/dive/chip', 'chip'], ['#/dive/wafer/made', 'wafer'], ['#/line/print', 'print'], ['#/bench/check', 'check'], ['#/place/datacentre', null], ['#/place/datacentre/inside', null], [null, null]])
    assert.equal(depthOfHref(h), d, String(h));
  const flown = CHALLENGES.filter(c => /^#\/place\/datacentre\/\d+$/.test(doHome(c) || ''));
  assert.deepEqual(flown.map(c => c.id + '@' + depthOfHref(doHome(c))).sort(), ['cluster@building', 'token-energy@rack']);
  for (const c of flown) {
    const d = depthOfHref(doHome(c)), here = L.lensesAt(d);
    assert.ok(here.length <= MAX_AT, d + ' offers ' + here.length);
    assert.ok(here.some(q => L.lensAt(q, d).challenges.includes(c.id)), c.id + ' is reached from no lens at ' + d);
  }
});

test('the words written for a question at a level are for a lens that lives there', () => {
  /* a form waiting for its lens to live there again (src/data/waiting-words.json) is kept, not shown */
  const WAITING = new Set(JSON.parse(readFileSync(new URL('../src/data/waiting-words.json', import.meta.url), 'utf8')).keys);
  for (const k of Object.keys(EN).filter(k => /^frame\.at\..+\.q$/.test(k) && !WAITING.has(k))) {
    const [, , q, d] = k.split('.');
    assert.ok(IDS.includes(q), k);
    assert.ok(L.lensesAt(d).includes(q), q + ' does not live at ' + d);
    assert.ok(('frame.at.' + q + '.' + d + '.note') in EN, k + ' has no note');
  }
});

/* the eleven worlds are reading pages, not a structure (#305): each opens from at least one lens whose form at a level
   is one of its stops (Read more, src/v2/glue/frame.js lensCard, with the stops shared out as formsAt does), and the
   map lists none of them */
test('every world opens from a lens, and nothing lists the eleven', async () => {
  const { WORLD_IDS } = await import('../src/data/worlds.js');
  const { INDEX } = await import('../src/data/stationmap.js');
  const reached = new Set();
  for (const d of DEPTHS) {
    const used = new Set();
    for (const q of L.lensesAt(d)) {
      const own = ('frame.at.' + q + '.' + d + '.q') in EN, x = L.lensAt(q, d), st = own ? null : x.stops.find(k => !used.has(k)) || x.stops[0] || null;
      if (st) used.add(st);
      if (st && !(x.field && x.field[0])) reached.add(st.split('.')[0]);
    }
  }
  for (const w of WORLD_IDS) assert.ok(reached.has(w), 'no lens reads more in the world ' + w);
  const links = INDEX.flatMap(g => g.items.map(i => i.href));
  assert.ok(!links.includes('#/w'), 'the map still lists the worlds');
  const app = readFileSync(new URL('../src/v2/app.js', import.meta.url), 'utf8');
  assert.ok(!/href="#\/w"/.test(app), 'the first card still links to a list of the worlds');
});

/* Your stack (docs/PATH.md, "The core questions in the stack"): its marks come from lensesAt, weighed by the carry */
const stackOf = (F, g) => Path.carry(Path.stackOf(Object.assign({}, TODAY, g || {}), Object.assign({}, EXAMPLE, F || {}), 'any'));
const marksOn = (F, g) => stackMarks(stackLenses(L.lensesAt, stackOf(F, g), Path.X0));

test('every rung of the stack carries lenses, from its own levels', () => {
  assert.deepEqual(Object.keys(RUNG_LENS), RUNGS);
  for (const r of RUNGS) {
    for (const lv of LEVELS[r]) assert.ok(RUNG_LENS[r].includes(lv), r + ': its level ' + lv + ' carries no lenses');
    assert.ok(RUNG_LENS[r].some(lv => L.lensesAt(lv).length), r + ': no question lives at any of its levels');
  }
});

test('a carry condition only raises a question that lives at its rung, and says something there', () => {
  for (const x of RISES) {
    assert.ok(RUNGS.includes(x.rung), x.rung);
    assert.ok(RUNG_LENS[x.rung].some(lv => L.lensesAt(lv).includes(x.q)), x.q + ' rises at ' + x.rung + ', where it does not live');
    assert.ok(('sk.here.' + x.say) in EN, 'sk.here.' + x.say);
    assert.equal(typeof whenOf(x.when, stackOf(), Path.X0), 'boolean');
  }
});

test('the stack marks at most three questions, each once, each where it lives', () => {
  for (const [F, g] of [[{}], [{ mat: 'graphene' }], [{ V: 0.25 }], [{ vote: 1, adder: 'look' }], [{ bits: 1 }], [{}, { carrier: 'light' }], [{}, { told: 'learns', shape: 'swarm' }]]) {
    const M = marksOn(F, g);
    assert.ok(M.length > 0 && M.length <= 3, JSON.stringify(F));
    assert.equal(new Set(M.map(m => m.id)).size, M.length, 'a question marked twice');
    for (const m of M) assert.ok(L.lensesAt(m.level).includes(m.id) && RUNG_LENS[m.rung].includes(m.level), m.id + ' at ' + m.rung);
  }
});

test('what you built makes a question rise: the wreck brings Perfect fails up at the gate', () => {
  const wreck = marksOn({ mat: 'graphene' });
  assert.equal(wreck[0].id, 'perfect'); assert.equal(wreck[0].rung, 'gate'); assert.equal(wreck[0].say, 'perfectOff');
  assert.ok(!marksOn({}).some(m => m.id === 'perfect'), 'today\'s stack does not fail');
  const low = marksOn({ V: 0.25 });
  assert.ok(low.some(m => m.id === 'perfect' && m.rung === 'gate' && m.say === 'perfect'), 'a low voltage makes the gate\'s copies fail');
  assert.ok(marksOn({ vote: 1 }).some(m => m.id === 'vn' && m.say === 'vnVote'), 'a vote raises Whole beats parts');
  assert.ok(marksOn({}, { carrier: 'light' }).some(m => m.id === 'physics' && m.rung === 'gate'), 'light lets physics do the sum at the gate');
});
