/* A card for each core question (#517, src/v2/qcard.js at #/q/<id>): every question has its card and its words, every
   number in a True line has its fact, a card shows one question only (never a row of the seventeen), and the two
   small engines its pictures need: an elementary cellular automaton and fixed or fluid. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { useTexts } from '../src/core/i18n.js';
import { esc } from '../src/core/esc.js';
import { readWords } from '../scripts/words.mjs';
import { QUESTIONS, MARKS, RISES, RUNG_LENS } from '../src/data/frame.js';
import { CARDS, WHY } from '../src/data/cards.js';
import { next, bit, run, start } from '../src/engines/automaton.js';
import { share, N, GAIN } from '../src/engines/fixedfluid.js';

const EN = readWords();
useTexts(EN);
const FACTS = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
const ALL = QUESTIONS.map(q => q.id);
/* every core question has its card (the two added on 28 November got theirs with #566, the question on time with #627,
   Machines that build machines with #865); a question added later waits here for its card, and until then #/q/<id>
   behaves as for an id it does not know */
const WAITING = [];
const IDS = ALL.filter(id => !WAITING.includes(id));

test('every core question has a card, and every card is a core question', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), IDS.slice().sort());
  for (const id of WAITING) assert.ok(ALL.includes(id) && !CARDS[id], id + ': a card waiting is a core question with no card yet');
  for (const id of IDS) {
    const C = CARDS[id];
    assert.ok([1, 2, 3, 4].includes(C.pic), id + ': its picture is in one of src/v2/qcpics1.js to 4');
    for (const k of ['stand', 'cap', 'h', 'h0', 'h1', 'true', ...WHY.map(x => 'why.' + x)]) assert.ok(EN['qc.' + id + '.' + k], id + ': no words for qc.' + id + '.' + k);
    assert.ok(C.open ? EN[C.open] && !EN['qc.' + id + '.open'] : EN['qc.' + id + '.open'], id + ': its Still open, written once');
    if (C.ask) assert.ok(EN['field.' + C.ask + '.q'], id + ': its question from the field');
    if (C.two) for (const k of ['v', 'v0', 'v1']) assert.ok(EN['qc.' + id + '.' + k], id + ': a second control needs qc.' + id + '.' + k);
    else assert.ok(!EN['qc.' + id + '.v'], id + ': words for a second control it does not have');
    if (C.src) assert.ok(EN['qc.' + id + '.src'], id + ': its own source needs words');
  }
});

test('every picture module draws the cards that say they are in it', async () => {
  const mods = { 1: await import('../src/v2/qcpics1.js'), 2: await import('../src/v2/qcpics2.js'), 3: await import('../src/v2/qcpics3.js'), 4: await import('../src/v2/qcpics4.js') };
  for (const id of IDS) {
    const P = mods[CARDS[id].pic].PICS[id];
    assert.ok(P && typeof P.frame === 'function' && P.u0 >= 0 && P.u0 <= 1, id + ': a picture with a frame and a start');
    assert.equal(P.v0 != null, !!CARDS[id].two, id + ': a second control in the picture exactly when the card says so');
  }
});

test('every number in a True line is in one of its facts (years aside), and every fact is real', () => {
  for (const id of IDS) {
    const C = CARDS[id], F = C.facts.map(k => FACTS[k]);
    F.forEach((f, i) => assert.ok(f, id + ': no fact ' + C.facts[i] + ' in src/data/facts.json'));
    const text = F.map(f => [f.value, f.detail, f.label, f.source].join(' ')).join(' ').replace(/(\d),(\d)/g, '$1$2');
    const nums = (EN['qc.' + id + '.true'].replace(/(\d),(\d)/g, '$1$2').match(/\d+(\.\d+)?/g) || []).filter(n => !/^(19|20)\d\d$/.test(n));
    /* a card whose source is the lab's own model names a 1 as a bit, not a figure */
    if (!C.src) for (const n of nums) assert.ok(new RegExp('(^|[^\\d.])' + n.replace('.', '\\.') + '([^\\d]|$)').test(text), id + ': the True line\'s ' + n + ' is in none of its facts (' + C.facts.join(', ') + ')');
    if (!C.src) assert.ok(F.length, id + ': a True line with no source');
  }
  assert.ok(/2004/.test(FACTS['rule110-cook'].value) && /Cook/.test(FACTS['rule110-cook'].source), 'Rule 110: Cook 2004');
  assert.ok(/1980/.test(FACTS['emerge-kesten-1980'].value) && /Kesten/.test(FACTS['emerge-kesten-1980'].source), 'a way across at half: Kesten 1980');
  assert.ok(/Gray/.test(FACTS['five-minute-1986'].source) && /Gray/.test(FACTS['five-minute-1997'].source), 'the five-minute rule: Gray, 1986 and 1997');
});

test('a card renders one question only: never a row, list or menu of the seventeen', async () => {
  const { cardHtml, footOf, risesOf, meetsOf } = await import('../src/v2/qcard.js');
  for (const id of IDS) {
    const h = cardHtml(id);
    assert.equal((h.match(/<h1/g) || []).length, 1, id + ': one question, written once');
    assert.ok(h.includes(esc(EN[QUESTIONS.find(q => q.id === id).word])), id + ': its question whole');
    const others = ALL.filter(o => o !== id && h.includes(esc(EN[QUESTIONS.find(q => q.id === o).word])));
    assert.deepEqual(others, [], id + ': another question written on its card');
    const marks = (h.match(/data-meet="/g) || []).length;
    assert.equal(marks, meetsOf(id).length, id + ': only the questions it meets, as marks');
    assert.ok(marks < ALL.length - 1, id + ': it meets fewer than all the others, so its marks are never the seventeen');
    /* where it lives is read from the frame's data: a lit cell for each level with its mark, each rung where it rises */
    const lit = footOf(id).reduce((s, p) => s + p.levels.filter(l => l.on).length, 0);
    assert.equal(lit, footOf(id).reduce((s, p) => s + p.levels.filter(l => MARKS[l.d] && MARKS[l.d][id]).length, 0));
    assert.deepEqual(risesOf(id), [...new Set(RISES.filter(r => r.q === id).map(r => r.rung))]);
    assert.ok((h.match(/data-go="/g) || []).length >= risesOf(id).length, id + ': its rungs are ways in');
  }
});

test('the elementary automaton: eight bits a rule, read by the neighbourhood', () => {
  assert.deepEqual([7, 6, 5, 4, 3, 2, 1, 0].map(m => bit(110, m)), [0, 1, 1, 0, 1, 1, 1, 0], 'rule 110 is 01101110');
  const row = Uint8Array.from([0, 0, 0, 1, 0, 0, 0]);
  assert.deepEqual([...next(row, 90)], [0, 0, 1, 0, 1, 0, 0], 'rule 90: a cell is its two neighbours apart');
  assert.deepEqual([...next(Uint8Array.from([1, 0, 0, 0]), 90)], [0, 1, 0, 1], 'the row is a ring');
  const s = start(64, 3);
  assert.deepEqual([...s], [...start(64, 3)], 'the same seed, the same start');
  assert.deepEqual(run(0, s).verdict, { from: 1, period: 1, all: true }, 'rule 0: one colour from the first row');
  assert.deepEqual(run(204, s).verdict, { from: 0, period: 1, all: false }, 'rule 204 copies each cell: it stands still');
  assert.equal(run(51, s).verdict.period, 2, 'rule 51 turns every cell over: it repeats every two rows');
  const r = run(30, s, { keep: 10, limit: 500 });
  assert.equal(r.rows.length, 10); assert.ok(r.gen <= 500);
});

test('fixed or fluid: the fixed part is cheap for what it was built for, and turns the rest away', () => {
  const fluid = share({ cols: 0, known: 0.5 });
  assert.equal(fluid.away, 0); assert.equal(fluid.energy, 1, 'all fluid: every job at full energy');
  const fixed = share({ cols: 12, known: 1 });
  assert.equal(fixed.away, 0); assert.ok(Math.abs(fixed.energy - 1 / GAIN) < 1e-12, 'all fixed, the work as designed: a fiftieth of the energy');
  const moved = share({ cols: 12, known: 0.5 });
  assert.equal(moved.away, N / 2); assert.equal(moved.idle, N / 2, 'the work moved on: half turned away, half the chip idle');
  const mix = share({ cols: 6, known: 0.8 });
  assert.equal(mix.F + mix.L, N); assert.equal(mix.fDone + mix.lDone + mix.away, N);
  assert.ok(mix.energy < 1 && mix.energy > 1 / GAIN);
});

/* ---- the card's ways out (#549): every part of the right half leads somewhere ---- */
/* a level's address as the shell writes it (src/v2/app.js levelHref): flown through where its place is, a phone's or a
   car's or the made chip's own dive, a design step at the studio, else where its depth is shown */
const { FLOWN, CHALLENGES, viewOfDepth } = await import('../src/v2/loop.js');
const { levelOfStep, whereOf, unOn } = await import('../src/engines/way.js');
const { MEETS, FILED } = await import('../src/data/frame.js');
const levelHref = (place, l) => { if (place === 'studio' && l.world === 'design') { const lv = levelOfStep('bench', l.depth); return lv ? '#/studio/' + lv : '#/bench/' + l.depth; }
  const f = place === 'datacentre' && l.depth === 'board' ? null : (FLOWN[place] || {})[l.depth]; if (f != null) return '#/place/' + place + '/' + f;
  if (['phone', 'car', 'made'].includes(l.world)) return '#/dive/' + l.depth + '/' + l.world;
  return viewOfDepth(l.depth); };
/* the level an address opens at, as its frame names it (a flight's stop by the dive's level, a design step by its own) */
const levelAt = h => whereOf(unOn(h)).level;
const gos = h => [...h.matchAll(/data-go="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
const hrefs = (h, cls) => [...h.matchAll(new RegExp('class="' + cls + '" href="([^"]+)"', 'g'))].map(m => m[1]);

test('a lit level is one address: that level with this lens on, where the lens lives', async () => {
  const { cardHtml, risesOf } = await import('../src/v2/qcard.js');
  for (const id of IDS) {
    const G = gos(cardHtml(id, { levelHref }));
    const lens = G.filter(g => !g.startsWith('#/stack/'));
    assert.ok(lens.length, id + ': no level lit');
    for (const g of lens) {
      assert.ok(g.startsWith('#/on/' + id + '/'), id + ': a lit level leads to ' + g + ', not to the level with its lens on');
      const lv = levelAt(g); assert.ok(MARKS[lv] && MARKS[lv][id], id + ': ' + g + ' opens at ' + lv + ', where its lens does not live');
    }
    assert.equal(G.length - lens.length, risesOf(id).length, id + ': its rungs are ways in, as before');
  }
});

test('its challenges and experiments light the levels that hold one, each a way to them, never listed by name', async () => {
  const { cardHtml, chsOf, expsOf } = await import('../src/v2/qcard.js');
  const names = CHALLENGES.map(c => EN['game.ch.' + c.id + '.t']).filter(Boolean);
  for (const id of IDS) {
    const C = chsOf(id), X = expsOf(id);
    assert.equal(C.length, Object.values(FILED.challenges).filter(v => v.includes(id)).length, id + ': every challenge filed under it is counted');
    for (const show of ['ch', 'exp']) {
      const h = cardHtml(id, { levelHref, show });
      for (const n of names) assert.ok(!h.includes('>' + esc(n) + '<'), id + ': a challenge named on the card (' + n + ')');
      const G = gos(h);
      if (show === 'ch') for (const g of G) {
        assert.ok(g.startsWith('#/on/do/'), id + ': a level holding a challenge leads to ' + g + ', not to its Do');
        const lv = levelAt(g); assert.ok(C.some(c => c.at === lv), id + ': ' + g + ' opens at ' + lv + ', where none of its challenges is played');
      } else for (const g of G) {
        const m = /^#\/read\/(.+)$/.exec(g); assert.ok(m && X.some(x => x.id === m[1]), id + ': a level holding an experiment leads to ' + g);
      }
      if ((show === 'ch' ? C : X).some(c => c.at || c.stops)) assert.ok(G.length, id + ': no level lit by its ' + show);
      assert.ok(!G.some(g => g.startsWith('#/stack/')), id + ': the rungs are lit by its marks only');
      assert.ok(h.includes('data-qcshow="' + show + '" aria-pressed="true"'), id + ': what lights the cut says so');
    }
  }
});

/* the lenses as the frame computes them, for a level met only on your stack */
let LZ = null;
const rungLenses = async () => {
  if (LZ) return LZ;
  const { createLenses } = await import('../src/engines/frame.js'), { EXPERIMENTS } = await import('../src/engines/experiments.js');
  const { STOPS } = await import('../src/data/weave.js'), { CHALLENGES } = await import('../src/v2/game.js'), { doHome } = await import('../src/engines/way.js');
  return (LZ = createLenses({ experiments: EXPERIMENTS, stops: STOPS, challenges: CHALLENGES, doHome }));
};
test('each question from the field opens at its home, with a lens on that lives there', async () => {
  const { cardHtml, fieldOf } = await import('../src/v2/qcard.js');
  const { FIELD } = await import('../src/data/questions.js');
  for (const id of IDS) {
    const A = hrefs(cardHtml(id, { levelHref }), 'qc-ask'), F = fieldOf(id).slice(0, 3);
    assert.equal(A.length, F.length || (CARDS[id].ask ? 1 : 0), id + ': every question from the field on the card leads somewhere');
    for (const a of A) {
      const k = (F.length ? F : [CARDS[id].ask])[A.indexOf(a)], home = FIELD.find(f => f.id === k).home;
      if (home.place) { assert.equal(a, '#/place/' + home.place); continue; }
      const m = /^#\/on\/([a-z]+)\//.exec(a); assert.ok(m, id + ': ' + k + ' leads to ' + a + ', not to a level with a lens on');
      assert.equal(levelAt(a), home.level, id + ': ' + k + ' opens at ' + levelAt(a) + ', not at its home ' + home.level);
      /* a level with no picture (the mind) has no marks: it is met on its rung of your stack, where the lens must live */
      if (!MARKS[home.level]) { assert.equal(a, '#/on/' + m[1] + '/stack/' + Object.keys(RUNG_LENS).find(r => RUNG_LENS[r].includes(home.level)), id + ': ' + k + ' is met on its rung of your stack');
        assert.ok((await rungLenses()).lensesAt(home.level).includes(m[1]), id + ': ' + k + ' opens with a lens that does not live at ' + home.level); }
      else assert.ok(MARKS[home.level][m[1]], id + ': ' + k + ' opens with a lens that does not live at ' + home.level);
      if (F.length) assert.equal(m[1], id, id + ': its own question opens with its own lens on');
    }
  }
});

test('It meets holds the two together, where a view can hold both', async () => {
  const { pairHref, cardHtml, meetsOf } = await import('../src/v2/qcard.js');
  for (const m of MEETS) for (const [a, b] of [[m.a, m.b], [m.b, m.a]]) {
    const h = pairHref(a, b, levelHref);
    assert.ok(h, a + ' and ' + b + ' are held nowhere');
    assert.ok(h.startsWith('#/on/' + a + '+' + b + '/'), h);
    const lv = levelAt(h); assert.ok(MARKS[lv][a] && MARKS[lv][b], h + ' opens at ' + lv + ', where the two do not both live');
  }
  /* the first meeting on each card has its way to hold the pair beside the way to the other card */
  for (const id of IDS) { const M = meetsOf(id); if (M.length) assert.equal(hrefs(cardHtml(id, { levelHref }), 'qc-go qc-hold').length, 1, id); }
});

test('where you have been is marked, quietly, from the Map\'s own record (under a face too)', async () => {
  const { cardHtml, beenSet } = await import('../src/v2/qcard.js');
  const store = { v: JSON.stringify({ '#/on/perfect/dive/gate': 1, '#/board': 1, '#/stack/gate': 1 }), getItem() { return this.v; } };
  const B = beenSet(store);
  assert.ok(B.has('#/dive/gate') && B.has('#/board') && B.has('#/stack/gate'));
  const h = cardHtml('perfect', { levelHref, been: B }), none = cardHtml('perfect', { levelHref });
  assert.equal((h.match(/class="bn"/g) || []).length, 3, 'three levels marked: the gate, the board, the gate rung');
  assert.equal((none.match(/class="bn"/g) || []).length, 0);
  assert.ok(h.includes(esc(EN['qc.ui.beenKey'])), 'the key says what the mark means, only when one is shown');
  assert.ok(!none.includes(esc(EN['qc.ui.beenKey'])));
  assert.equal(beenSet({ getItem() { throw new Error('no storage'); } }).size, 0);
});

test('what you did on a card is kept for your log, whole or not at all', async () => {
  const { keptOf, keepOn, doublingOf } = await import('../src/v2/qckept.js');
  const { cardsKept } = await import('../src/v2/game.js');
  const mem = () => ({ v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } });
  const s = mem();
  assert.deepEqual(keptOf(s), {}); assert.deepEqual(cardsKept(s), []);
  keepOn(s, 'human', { k: 411 }); keepOn(s, 'moore', { v: 0.4 });
  assert.deepEqual(keptOf(s), { human: { k: 411 }, moore: { v: 0.4 } });
  assert.deepEqual(cardsKept(s), [{ q: 'human', href: '#/q/human', n: 412 }, { q: 'moore', href: '#/q/moore', years: 2.5 }]);
  keepOn(s, 'human', null); assert.deepEqual(Object.keys(keptOf(s)), ['moore'], 'a design let go is forgotten');
  keepOn(s, 'human', { k: -1 }); keepOn(s, 'perfect', { k: 1 }); assert.deepEqual(Object.keys(keptOf(s)), ['moore'], 'nothing but what each card keeps');
  s.v = '{"human":{"k":"x"},"moore":{"v":3}}'; assert.deepEqual(keptOf(s), {}, 'a value out of shape is not read');
  s.v = 'not json'; assert.deepEqual(keptOf(s), {});
  assert.equal(doublingOf(0), Infinity); assert.equal(doublingOf(0.5), 2);
  for (const k of ['page.log.cards', 'page.log.card.human', 'page.log.card.moore', 'page.log.card.mooreNever']) assert.ok(EN[k], k);
});
