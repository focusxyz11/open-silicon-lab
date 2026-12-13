/* A card for each core question (#517; its design: docs/prototypes/cards/README.md): the whole question, one still
   picture you can move, why it matters, and where it lives in the lab. The lens pulled back out of every level: pull
   back from a lens (the question at the foot of its card) and you hold the card; tap a lit level on the card and you
   land on that level with the lens on. #/q/<id>, loaded when a card first opens (the first page never loads it).

   One card at a time: no row, list or menu of the core questions anywhere; the only way from one card to another is It meets.
   Nothing on a card moves by itself: the picture is complete when it opens and changes only under the hand (a drag
   across it, or its sliders, keyboard too).

   Three bands: see it (the question, why it matters in one sentence, the picture, its caption, its controls and
   measures), place it (where it lives: the Map's cut in small, read from src/data/frame.js MARKS and RISES and
   src/data/places.js, never typed; it meets; it also asks) and read it (why it matters in three parts, True with its
   facts, Still open). Data: src/data/cards.js; words: src/i18n/en/cards.json (qc.*); pictures: src/v2/qcpics1.js to 4 (4: Body and world and Emergence, #566, and Time, #627).
   Built by Claude Opus 5.5 in the nightly build of 28 November 2026, from the prototype by Claude Fable 5.2.

   Its ways out (#549): every part of the right half leads somewhere. A lit level is one address, that level with this
   lens on (#/on/<id>/<address>, src/engines/way.js unOn, opened by src/v2/glue/frame.js); its challenges and its
   experiments, counted, each light instead the levels that hold one (a dot on the cell, as on the Map), a tap opening
   that level's Do (#/on/do/<address>) or the experiment's reading page; each question from the field opens at its home
   level with this lens on; It meets holds the two together where a view can (your stack's rung, else a level where both
   live: #/on/<id>+<other>/<address>); the levels you have been to are marked quietly (the Map's own record); and what
   you did on a card (the design kept on Only humans, the line drawn on The next Moore's law) is kept for your log.

   One card language (#686, docs/SYSTEM.md §8; the owner's choice from #661's prototype): the card's head is six
   parts, kind, the ask, why it matters, Try, Source and Ways in, styled in src/styles/qcard.css (with the tokens every
   card is to share); above 1080 px the picture first, the card a glass over its left edge and the picture drawn INSET px in, below
   it the reading first. Rebuilt by Claude Opus 5.5 in the nightly build of 1 December 2026.

   The living map (#757, from #684's prototype, docs/prototypes/living-map/NOTE.md): a band of its own under the card's
   six parts, the community's place on the question. The question at the root, its branches (src/data/cards.js MAP, the
   one home the discussions read too), a branch the askings grew (dashed), then the questions it meets; on each branch
   the marks people placed, read from the ledger (src/engines/ledger.js mapOf: noticed, tried, asked). What is tapped
   is read beside the tree on a desktop, under it on a phone: a branch (its question and the questions under it), or a
   mark (its words, who, and the way to where it happened); the address says which (?branch=<id>, ?note=<entry>).
   Never an answer, and the site writes nothing: Add to this question is the one link to the core questions'
   discussions (#663, the lab's inbox, docs/discuss/), a new post with the question, the branch and the place filled in.
   The ledger is fetched once, when a card first opens, as the first page's fronts do (src/v2/holdfronts.js ready).

   The model (#828): in the lab part, under Where it lives, the engine the picture runs on (src/data/cards.js engine,
   an engine of src/data/fidelity.js ENGINES) with its card, a link to its code and, for a mark read on the living map,
   the part its entry names with its lineage: both drawn by src/v2/modelcard.js, loaded once a card opens (it brings
   the engines a card computes with, which the card's first paint does not wait for).

   The reading's deeper half (13 December 2026, the same as the core questions' deck): under Why it matters, who first
   asked it, How it works (three steps; two parts for Beyond computation, What only humans bring, Emergence and Time),
   the question seen from six fields (chips, AI, life, matter, mind, society) and its trace from the first thought to
   the newest work; under Still open, its sources, numbered as first cited (deepHtml, sourcesHtml; data READ).

   createQCard(stage, { levelHref, still }) → { show(id), hide() }; cardHtml(id, { levelHref, show, been, done }) is
   the card's words and structure alone (no picture drawn, the map without its marks), for the tests, and
   mapHtml(id, M, read) the map with them; the ways out are wayOf, fieldHref, pairHref and addHref. */
import { t, has, fmtNum } from '../core/i18n.js';
import { esc } from '../core/esc.js';
import { facts } from '../core/facts.js';
import { QUESTIONS, FILED, MARKS, MEETS, RISES, RUNG_LENS } from '../data/frame.js';
import { INSIDE, ABOVE } from '../data/places.js';
import { FIELD } from '../data/questions.js';
import { EXPERIMENTS } from '../data/experiments/index.js';
import { stageOfPlace, STAGES, unOn } from '../engines/way.js';
import { CHALLENGES, viewOfDepth, stored } from './loop.js';
import { CARDS, WHY, SHARED_DEPTHS, CUT, MAP, GROW, mapKey, READ, FIELDS, sourcesOf } from '../data/cards.js';
import { clamp } from './qckit.js';
import { keptOf, keepOn } from './qckept.js';
import { REPO } from '../data/weave.js';
import { ENGINES, LENSES } from '../data/fidelity.js';

export const IDS = QUESTIONS.map(q => q.id);
/* the core questions' discussions on GitHub, the lab's inbox for them (docs/discuss/README.md): a new post in their
   category, its form's fields (.github/DISCUSSION_TEMPLATE/core-questions.yml) filled in by addHref */
export const DISCUSS = REPO + '/discussions/new?category=core-questions';
const Q = id => QUESTIONS.find(q => q.id === id);
const icon = id => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + esc(Q(id).icon) + '"/></svg>';
const w = (id, k, v) => t('qc.' + id + '.' + k, v);
const RUNGS = ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'];
const rungName = r => (r === 'machine' ? t('qc.ui.machine') : t('depth.' + r + '.name'));

/* ---- what a card shows of the lab, read from its data ---- */
/* the Map's cut: each place in the loop's order with its levels, lit where the question has its mark; with each level,
   the challenges filed under the question that are played there (a challenge standing at a place, at that place's
   level; at a depth every chip shares, wherever it stands) and the experiments that run through it */
const placeOfCh = c => (c.kind === 'break' ? 'village' : c.need ? 'lab' : c.place);
const levelsOfX = x => [...new Set((x.stops || []).map(k => k.split('.')[1]).concat(x.at || []))];
export const chsOf = id => CHALLENGES.filter(c => (FILED.challenges[c.id] || []).includes(id));
export const expsOf = id => EXPERIMENTS.filter(x => (FILED.experiments[x.id] || []).includes(id));
export function footOf(id) {
  const C = chsOf(id), X = expsOf(id);
  return CUT.map(p => ({ p, stage: stageOfPlace(p), levels: (ABOVE[p] || []).concat(INSIDE[p] || []).map(l => ({ l, d: l.depth, on: !!(MARKS[l.depth] && MARKS[l.depth][id]),
    ch: C.filter(c => c.at === l.depth && (SHARED_DEPTHS.includes(l.depth) || placeOfCh(c) === p)).map(c => c.id), xs: X.filter(x => levelsOfX(x).includes(l.depth)).map(x => x.id) })) }));
}
/* the ways out of a level on the card. An address with a face open: #/on/<lens>[+<lens>]/<address>, #/on/do/<address> */
export const onHref = (on, h) => '#/on/' + on + '/' + String(h).replace(/^#\/?/, '');
/* a step of the studio is opened with a face on the bench, where the step is the level its lenses and challenges live at
   (#/bench/<step>; its room, #/studio/<level>, is at the level the step shows) */
const benchOr = (h, l) => (l.world === 'design' ? '#/bench/' + l.depth : h);
/* what a tap on a level leads to, as the cut is lit: with the lens on, its challenges (Do), its first experiment */
export function wayOf(id, p, L, levelHref, show = 'lens') {
  const h = levelHref(p, L.l);
  if (show === 'ch') return L.ch.length ? onHref('do', benchOr(h, L.l)) : null;
  if (show === 'exp') return L.xs.length ? '#/read/' + L.xs[0] : null;
  return L.on ? onHref(id, benchOr(h, L.l)) : null;
}
/* a question from the field opens at its home: its level with this lens on (the question it leads there; a question the
   card borrows, filed under another, with the lens it is filed under first), or its place */
export function fieldHref(id, k, levelHref) {
  const F = FIELD.find(f => f.id === k), home = F && F.home; if (!home) return null;
  if (home.place) return '#/place/' + home.place;
  const at = footOf(id).flatMap(x => x.levels.map(L => ({ p: x.p, L }))).filter(y => y.L.d === home.level), y = at.find(z => z.p === 'datacentre') || at[0];
  const lens = MARKS[home.level] && MARKS[home.level][id] ? id : (FILED.field[k] || [])[0] || id;
  /* a level with no picture of its own (the mind) is met on its rung of your stack (RUNG_LENS) */
  const rung = !MARKS[home.level] && Object.keys(RUNG_LENS).find(r => RUNG_LENS[r].includes(home.level));
  return onHref(lens, rung ? '#/stack/' + rung : y ? benchOr(levelHref(y.p, y.L.l), y.L.l) : viewOfDepth(home.level));
}
/* two questions held together, where a view can hold them: a rung of your stack both live at (it draws the pair's shape
   on your stack, #449), else the first level of the cut where both live; null where they share none */
const HOLD_RUNGS = ['chip', 'block', 'gate', 'switch', 'atom'];
export function pairHref(a, b, levelHref) {
  const both = d => !!(MARKS[d] && MARKS[d][a] && MARKS[d][b]), r = HOLD_RUNGS.find(both);
  if (r) return onHref(a + '+' + b, '#/stack/' + r);
  for (const x of footOf(a)) { const L = x.levels.find(y => both(y.d)); if (L) return onHref(a + '+' + b, benchOr(levelHref(x.p, L.l), L.l)); }
  return null;
}
/* the addresses you have arrived at (the Map's record, src/v2/shell.js been), each as the level under its face */
export function beenSet(store) { try { return new Set(Object.keys(JSON.parse(store.getItem('osl-been') || '{}')).map(unOn)); } catch (e) { return new Set(); } }
export const risesOf = id => [...new Set(RISES.filter(r => r.q === id).map(r => r.rung))];
export const meetsOf = id => MEETS.filter(m => m.a === id || m.b === id).map(m => ({ id: m.a === id ? m.b : m.a, key: m.a + '.' + m.b }));
export const fieldOf = id => Object.entries(FILED.field).filter(([, v]) => v[0] === id).map(([k]) => k);

/* where it lives, drawn: your stack standing at the Lab (seven rungs, lit where the question rises), the loop's
   stages written on the ground, each place a shaft of its levels, and the four depths every chip shares under the
   three places that hold one. A lit cell is a way there: data-go its address, data-name what it is, data-say what a tap
   does. show: what lights the levels, the question's marks ('lens'), its challenges ('ch', a dot on each cell that holds
   one, filled once all there are done) or its experiments ('exp', a ring); been: the addresses you have arrived at, each
   such level marked quietly by a folded corner; done: the challenges you have done */
function footSvg(id, levelHref, show = 'lens', been = new Set(), done = {}) {
  const foot = footOf(id), rises = risesOf(id), lens = show === 'lens';
  const CW = 31, C0 = 40, CS = 13, GP = 3, X0 = 5, gy = 86, top = gy + 18, colL = i => (i ? X0 + C0 + (i - 1) * CW : X0), colX = i => colL(i) + (CW - CS) / 2, FW = X0 * 2 + C0 + 8 * CW;
  let h = '', n = 0, nb = 0;
  const say = t(show === 'ch' ? 'qc.ui.goCh' : show === 'exp' ? 'qc.ui.goExp' : 'qc.ui.go');
  const cell = (x, y, wd, href, name, place, at, L, hh = CS) => {
    const on = !!href, bn = !!at && been.has(at);
    h += '<rect class="c' + (on ? ' on' : '') + (on && !lens ? ' dim' : '') + '" x="' + x + '" y="' + y + '" width="' + wd + '" height="' + hh + '" rx="2"' +
      (on ? ' tabindex="0" role="link" aria-label="' + esc(t('qc.ui.cell', { level: name, place }) + (bn ? ' · ' + t('qc.ui.beenAria') : '')) + '" data-name="' + esc(name) + '" data-place="' + esc(place) + '" data-say="' + esc(say) + '" data-go="' + esc(href) + '"' : '') + '/>';
    /* the challenges or experiments there, as on the Map: a dot (filled once all are done), or a ring */
    if (on && L && show === 'ch') h += '<circle class="dot' + (L.ch.every(c => done[c]) ? ' done' : '') + '" cx="' + (x + wd / 2) + '" cy="' + (y + hh / 2) + '" r="2.6"/>';
    if (on && L && show === 'exp') h += '<circle class="ring" cx="' + (x + wd / 2) + '" cy="' + (y + hh / 2) + '" r="2.6"/>';
    if (bn) { nb++; h += '<path class="bn" d="M' + (x + wd - 5) + ' ' + y + 'h3a2 2 0 0 1 2 2v3z"/>'; }
    if (on) n++; };
  RUNGS.forEach((r, i) => cell(X0 + 4, gy - 5 - (i + 1) * 11, C0 - 12, lens && rises.includes(r) ? '#/stack/' + r : null, rungName(r), t('qc.ui.rungAt'), '#/stack/' + r, null, 9));
  /* its name beside the tower, level with the top rung, over the Lab's empty column */
  h += '<text x="' + (X0 + C0 - 4) + '" y="' + (gy - 75) + '">' + esc(t('qc.ui.stack')) + '</text>';
  h += '<line class="g" x1="0" y1="' + gy + '" x2="' + FW + '" y2="' + gy + '"/>';
  /* the loop's stages, written on the ground under the places that stand at them */
  const span = { open: [0, 0], design: [1, 1], make: [2, 3], test: [4, 4], ship: [5, 5], use: [6, 8] };
  for (const s of STAGES) { const [a, b] = span[s]; h += '<text class="st" text-anchor="middle" x="' + ((colL(a) + colL(b) + (b ? CW : C0)) / 2) + '" y="' + (gy + 11) + '">' + esc(t('loop.stage.' + s)) + '</text>'; }
  const go = (p, L) => wayOf(id, p, L, levelHref, show), at = (p, L) => { const h = levelHref(p, L.l), b = benchOr(h, L.l); return been.has(b) ? b : h; };
  foot.forEach((p, i) => {
    const x = colX(i + 1), own = p.levels.filter(l => !SHARED_DEPTHS.includes(l.d) && l.d !== 'mind'), mind = p.levels.find(l => l.d === 'mind'), pname = t('map.' + p.p + '.t');
    if (mind) cell(x, gy - 5 - CS, CS, go(p.p, mind), t('depth.mind.name'), t('qc.ui.above', { place: pname }), at(p.p, mind), mind);
    own.forEach((l, k) => cell(x, top + k * (CS + GP), CS, go(p.p, l), t('depth.' + l.d + '.name'), pname, at(p.p, l), l));
    if (p.stage === 'use' && own.length < 4) h += '<line class="sh" x1="' + (x + CS / 2) + '" y1="' + (top + own.length * (CS + GP) - GP + 1) + '" x2="' + (x + CS / 2) + '" y2="' + (top + 4 * (CS + GP) - 1) + '"/>';
  });
  const dc = foot.find(p => p.p === 'datacentre');
  dc.levels.filter(l => SHARED_DEPTHS.includes(l.d)).forEach((l, k) => cell(colX(6), top + (4 + k) * (CS + GP), 2 * CW + CS, go('datacentre', l), t('depth.' + l.d + '.name'), t('qc.ui.inside'), at('datacentre', l), l));
  const H = top + 9 * (CS + GP) + 2;
  return { svg: '<svg viewBox="0 0 ' + FW + ' ' + H + '" role="group" aria-label="' + esc(t('qc.ui.whereAria')) + '">' + h + '</svg>', n, been: nb,
    levels: new Set(foot.flatMap(p => p.levels.filter(l => l.on).map(l => l.d))).size, rungs: rises.length };
}
/* the band Where it lives: the cut, what lights it (its marks, or its challenges or experiments, counted), and the line
   under it that says what is lit, or what the cell under the hand is */
function footHtml(id, levelHref, show, been, done) {
  const F = footSvg(id, levelHref, show, been, done), nC = chsOf(id).length, nX = expsOf(id).length;
  const lit = (show === 'ch' ? t('qc.ui.litCh', { n: F.n }) : show === 'exp' ? t('qc.ui.litExp', { n: F.n }) : t('qc.ui.lit', { n: F.levels }) + (F.rungs ? ' ' + t('qc.ui.litRungs', { n: F.rungs }) : '')) + (F.been ? ' ' + t('qc.ui.beenKey') : '');
  const by = (k, n) => '<button type="button" class="qc-by" data-qcshow="' + k + '" aria-pressed="' + (show === k) + '"><b>' + fmtNum(n) + '</b> ' + esc(t('qc.ui.' + k, { n })) + '</button>';
  return '<h2>' + esc(t('qc.ui.where')) + '</h2>' + F.svg +
    '<p class="qc-where" data-qcwhere data-base="' + esc(lit) + '">' + esc(lit) + '</p>' +
    (nC || nX ? '<p class="qc-bys" role="group" aria-label="' + esc(t('qc.ui.byAria')) + '">' + (nC ? by('ch', nC) : '') + (nX ? by('exp', nX) : '') + '</p>' : '');
}

/* ---- the model (#828): the engine a card's picture runs on, by its id in fidelity.js ENGINES (null for a picture drawn
   from data alone), and its mark where the question's lens measure is that engine's (LENSES) ---- */
export function engineOf(id) {
  const f = CARDS[id] && CARDS[id].engine, all = f ? Object.keys(ENGINES).filter(e => ENGINES[e] === 'src/' + f) : [], L = LENSES[id];
  /* a file two engines share (the lens engine's noise): the one the lens's measure names, else the file's own name */
  return (L && all.includes(L.by) ? L.by : all.find(e => f.endsWith('/' + e + '.js')) || all[0]) || null;
}
const lensMark = (id, e) => (LENSES[id] && LENSES[id].by === e ? LENSES[id] : null);
/* the renderer, once loaded (src/v2/modelcard.js) */
let MC = null;
const mcP = () => import('./modelcard.js').then(m => (MC = m));

/* ---- the living map (#757): the question, its branches, and on each the marks people placed. Never an answer ---- */
const MARK = { noticed: '●', tried: '◆', asked: '?' };
const DOTS = 6;   /* marks shown on a branch's row; the rest are counted, and read with the branch */
/* a branch's name: its own words, a core question it meets, or (a new branch, not named by the review yet) the plain
   word its entries gave it */
export const branchName = (id, b) => ((MAP[id] || []).includes(b) ? t(mapKey(id, b)) : IDS.includes(b) ? t('frame.q.' + b) : b);
/* the branches a card draws: its own, then the core questions it meets */
export const mapGiven = id => (MAP[id] || []).concat(meetsOf(id).map(m => m.id));
/* Add to this question: a new post in the core questions' discussions, with the question, and the branch and the place
   when one is being read, filled in (the site writes nothing; the review turns good posts into entries) */
export function addHref(id, b = null, at = null) {
  const q = t('frame.q.' + id), bn = b ? branchName(id, b) : null;
  const P = new URLSearchParams({ title: bn ? t('qc.map.form.titleB', { q, branch: bn }) : t('qc.map.form.title', { q }), question: q });
  if (bn) P.set('branch', at ? t('qc.map.form.at', { branch: bn, at }) : bn);
  return DISCUSS + '&' + P.toString();
}
const markBtn = (id, e, note) => '<button type="button" class="qm-dot ' + e.kind + (e.id === note ? ' on' : '') + '" data-qmnote="' + esc(e.id) + '" aria-pressed="' + (e.id === note) + '" aria-label="' +
  esc(t('qc.map.markAria', { kind: t('qc.map.kind.' + e.kind), branch: branchName(id, e.branch), by: e.by })) + '" title="' + esc(t('qc.map.kind.' + e.kind)) + '">' + MARK[e.kind] + '</button>';
/* one branch of the tree: a button that opens it (name and question; a meeting, its icon and what joins them), and its marks */
function branchLi(id, B, read, quiet, meet) {
  const on = read.b === B.id && !read.note, E = B.entries || [], m = meet ? meetsOf(id).find(x => x.id === B.id) : null;
  const name = B.grown ? t('qc.map.grown', { n: B.asked }) : branchName(id, B.id);
  const q = B.grown ? E.find(e => e.kind === 'asked').words : m ? t('frame.meet.' + m.key) : t(mapKey(id, B.id, '.q'));
  const dots = E.slice(0, DOTS).map(e => markBtn(id, e, read.note)).join('') + (E.length > DOTS ? '<button type="button" class="qm-more" data-qmb="' + esc(B.id) + '" aria-label="' + esc(t('qc.map.moreAria', { n: E.length - DOTS })) + '">' + esc(t('qc.map.more', { n: E.length - DOTS })) + '</button>' : '');
  return '<li class="qm-b' + (meet ? ' meet' : '') + (B.grown ? ' grown' : '') + (on ? ' on' : '') + (quiet && !E.length ? ' quiet' : '') + '"><span class="qm-twig" aria-hidden="true"></span>' +
    '<button type="button" class="qm-bt" data-qmb="' + esc(B.id) + '" aria-pressed="' + on + '">' + (meet ? '<b>' + icon(B.id) + esc(name) + '</b>' : '<b>' + esc(name) + '</b>') + '<span class="qm-bq">' + esc(q) + '</span></button>' +
    (dots ? '<span class="qm-dots">' + dots + '</span>' : '') + '</li>';
}
/* what is read beside the tree: a mark, a branch, or (nothing tapped) what the map holds */
function readHtml(id, M, read, all) {
  const E = read.note ? all.find(e => e.id === read.note) : null;
  if (E) return '<p class="qm-rk c2-k"><span class="qm-dot ' + E.kind + ' on" aria-hidden="true">' + MARK[E.kind] + '</span>' + esc(t('qc.map.kind.' + E.kind)) + ' · ' + esc(branchName(id, E.branch)) + '</p>' +
    /* the author's own words: data, shown as written, never followed */
    '<blockquote class="qm-words">' + esc(E.words) + '</blockquote><p class="qm-who">' + esc(t('qc.map.by', { by: E.by })) + (MADE_SAY.includes(E.made) ? '<span class="qc-kind">' + esc(t('qc.map.made.' + E.made)) + '</span>' : '') + '</p>' +
    /* the part it is built on or is about, by its id, with its lineage (#828) */
    (MC ? MC.traceHtml(E, { phone: typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches }) : '') +
    '<p class="qc-ways"><a class="qc-go" href="' + esc(E.at) + '">' + esc(t('qc.map.where')) + '</a></p>';
  const B = read.b && M ? M.branches.concat(M.grown).find(x => x.id === read.b) : read.b && mapGiven(id).includes(read.b) ? { id: read.b, entries: [] } : null;
  if (B) {
    const m = meetsOf(id).find(x => x.id === B.id), under = [1, 2, 3].map(i => mapKey(id, B.id, '.m' + i)).filter(k => has(k)).map(k => '<li>' + esc(t(k)) + '</li>').join('');
    const head = B.grown ? '<p class="qm-rk c2-k">' + esc(t('qc.map.grownK')) + '</p><p class="qm-ask">' + esc(B.entries.find(e => e.kind === 'asked').words) + '</p><p class="qm-say">' + esc(t('qc.map.grownSay', { n: B.asked, grow: GROW })) + '</p>'
      : m ? '<p class="qm-rk c2-k">' + esc(t('qc.map.meets')) + '</p><p class="qm-ask">' + esc(t('frame.q.' + m.id)) + '</p><p class="qm-say">' + esc(t('qc.ui.joins', { join: t('frame.meet.' + m.key) })) + '</p>' +
        (has('frame.meet.' + m.key + '.q') ? '<p class="qm-pairq">' + esc(t('frame.meet.' + m.key + '.q')) + '</p>' : '') + '<p class="qc-ways"><a class="qc-go" href="#/q/' + esc(m.id) + '">' + esc(t('qc.ui.turn')) + '</a></p>'
      : '<p class="qm-rk c2-k">' + esc(t('qc.map.branchK')) + ' · ' + esc(branchName(id, B.id)) + '</p><p class="qm-ask">' + esc(t(mapKey(id, B.id, '.q'))) + '</p>' + (under ? '<p class="c2-k qm-sub2">' + esc(t('qc.map.under')) + '</p><ul class="qm-under">' + under + '</ul>' : '');
    const marks = B.entries.length ? '<p class="c2-k qm-sub2">' + esc(t('qc.map.marks', { n: B.entries.length })) + '</p><ul class="qm-list">' + B.entries.map(e => '<li><button type="button" data-qmnote="' + esc(e.id) + '"><span class="qm-dot ' + e.kind + '" aria-hidden="true">' + MARK[e.kind] + '</span><span>' + esc(e.words) + '</span></button></li>').join('') + '</ul>'
      : M && !B.grown ? '<p class="qm-say">' + esc(t('qc.map.none')) + '</p>' : '';
    return head + marks;
  }
  if (!M) return '<p class="qm-hint">' + esc(t('qc.map.wait')) + '</p>';
  if (!M.n) return '<p class="qm-empty">' + esc(t('qc.map.empty')) + '</p><p class="qm-hint">' + esc(t('qc.map.emptyHint')) + '</p>';
  return '<p class="qm-hint">' + esc(t('qc.map.pick')) + '</p>';
}
const MADE_SAY = ['person', 'ai', 'both', 'program', 'example'];
/* the map: M, the question's map from the ledger (mapOf), or null until the ledger is in (the branches alone, no marks);
   read: { b, note }, the branch open and the mark read */
export function mapHtml(id, M = null, read = {}) {
  const own = MAP[id] || [], meets = meetsOf(id).map(m => m.id), on = b => (M && M.branches.find(B => B.id === b)) || { id: b, entries: [] };
  const all = M ? M.branches.concat(M.grown).flatMap(B => B.entries).concat(M.rest) : [], n = k => all.filter(e => e.kind === k).length;
  const E = read.note ? all.find(e => e.id === read.note) : null, b = E ? E.branch : read.b, quiet = !!(M && M.n);
  const key = M ? '<p class="qm-key">' + ['noticed', 'tried', 'asked'].map(k => '<span><i class="qm-dot ' + k + '" aria-hidden="true">' + MARK[k] + '</i>' + esc(t('qc.map.key.' + k, { n: n(k) })) + '</span>').join('') + '</p>' : '';
  return '<header class="qm-head"><p class="c2-k c2-kind">' + esc(t('qc.map.k')) + '</p><h2>' + esc(t('qc.map.h')) + '</h2><p class="qm-lede">' + esc(t('qc.map.lede')) + '</p>' + key + '</header>' +
    '<div class="qm-body"><div class="qm-tree" role="group" aria-label="' + esc(t('qc.map.aria')) + '"><p class="qm-root"><span class="qc-ring">' + icon(id) + '</span><span>' + esc(t('frame.q.' + id)) + '</span></p>' +
    '<ol class="qm-bs">' + own.map(x => branchLi(id, on(x), read, quiet, false)).join('') + (M ? M.grown.map(B => branchLi(id, B, read, quiet, false)).join('') : '') + '</ol>' +
    (meets.length ? '<p class="qm-sub c2-k">' + esc(t('qc.map.meets')) + '</p><ol class="qm-bs qm-meets">' + meets.map(x => branchLi(id, on(x), read, quiet, true)).join('') + '</ol>' : '') + '</div>' +
    '<div class="qm-side"><div class="qm-read" data-qmread aria-live="polite">' + readHtml(id, M, read, all) + '</div>' +
    /* the one link out to the discussions: the question, and the branch and place being read */
    '<div class="qm-add"><a class="btn primary qm-gh" data-qmgh href="' + esc(addHref(id, b || null, E ? E.at : null)) + '" target="_blank" rel="noopener">' + esc(t('qc.map.add')) + '</a>' +
    (b ? '<p class="qm-on">' + esc(E ? t('qc.map.addAt', { branch: branchName(id, b), at: E.at }) : t('qc.map.addOn', { branch: branchName(id, b) })) + '</p>' : '') +
    '<p class="qm-why">' + esc(t('qc.map.addWhy')) + '</p></div></div></div>';
}

/* ---- the reading's deeper half (13 December 2026, the same as the core questions' deck): who first asked it, How it
   works in three steps (two parts for the four that need more), the question seen from six fields, its trace from the
   first thought to the newest work, and every source, numbered as first cited (src/data/cards.js READ, sourcesOf; the
   sources themselves in src/data/sources.json, fetched when a card opens and filled in, as its facts are) ---- */
const refN = (id, k) => sourcesOf(id).indexOf(k) + 1;
const refs = (id, ks) => '<span class="qc-rn">' + [...new Set(ks)].map(k => '<span aria-label="' + esc(t('qc.ui.refAria', { n: refN(id, k) })) + '">[' + refN(id, k) + ']</span>').join(' ') + '</span>';
const tagOf = kind => (kind === 'first' || kind === 'new' ? '<span class="qc-tag ' + kind + '">' + esc(t('qc.ui.tag.' + kind)) + '</span>' : '');
export function deepHtml(id) {
  const R = READ[id]; if (!R) return '';
  const first = '<div class="qc-first"><p class="qc-fk"><span>' + esc(t('qc.ui.first')) + ' · ' + R.first[0] + '</span></p>' +
    '<p class="qc-fwho">' + esc(w(id, 'first.who')) + ' ' + refs(id, [R.first[1]]) + '</p><blockquote class="qc-fthought">' + esc(w(id, 'first.thought')) + '</blockquote></div>';
  const parts = R.how.map((ks, j) => '<div class="qc-part"><h3 class="qc-howh">' + esc(w(id, 'how.' + (j + 1))) + '</h3><ol class="qc-steps">' +
    [1, 2, 3].map(i => '<li><b>' + esc(w(id, 'how.' + (j + 1) + '.' + i + '.h')) + '</b><span>' + esc(w(id, 'how.' + (j + 1) + '.' + i + '.t')) + '</span></li>').join('') + '</ol>' +
    '<p class="qc-hsrc">' + refs(id, ks) + '</p></div>').join('');
  const fields = FIELDS.map((f, i) => '<div class="qc-fld f-' + f + '"><p class="qc-ftag"><i aria-hidden="true"></i>' + esc(t('qc.ui.fld.' + f)) + '</p><h3>' + esc(w(id, 'f.' + f + '.h')) + '</h3><p>' + esc(w(id, 'f.' + f + '.t')) + ' ' + refs(id, [R.fields[i]]) + '</p></div>').join('');
  const trace = R.trace.map(([yr, k, kind], i) => '<li class="' + (kind ? 'k-' + kind : '') + '"><p class="qc-yr"><span>' + yr + '</span>' + tagOf(kind) + '</p><b>' + esc(w(id, 'tr.' + (i + 1) + '.who')) + '</b><p>' + esc(w(id, 'tr.' + (i + 1) + '.what')) + ' ' + refs(id, [k]) + '</p></li>').join('');
  return '<section class="qc-how"><h2>' + esc(t('qc.ui.how')) + '</h2><div class="qc-howgrid">' + first + '<div class="qc-parts">' + parts + '</div></div></section>' +
    '<section class="qc-fields"><h2>' + esc(t('qc.ui.fields')) + '</h2><div class="qc-fgrid">' + fields + '</div></section>' +
    '<section class="qc-trace"><h2>' + esc(t('qc.ui.trace')) + '</h2><ol class="qc-tl">' + trace + '</ol></section>';
}
/* the sources, numbered as cited: their citations once src/data/sources.json is in (S, by id), else the numbers alone */
export function sourcesHtml(id, S = null) {
  if (!READ[id]) return '';
  return sourcesOf(id).map((k, i) => { const x = S && S[k]; return '<li><span class="qc-sn">' + (i + 1) + '</span><span class="qc-st">' + (x ? tagOf(x.kind) + esc(x.text) : '') + '</span></li>'; }).join('');
}
let SRC = null, srcAsked = null;
const sourcesP = () => srcAsked || (srcAsked = fetch('src/data/sources.json').then(r => r.json()).then(j => (SRC = Object.fromEntries((j.sources || []).map(x => [x.id, x])))).catch(() => { srcAsked = null; return null; }));

/* the card's part Ways in (#686): at most three pills, where it lives, then its challenges and its experiments counted;
   each scrolls to Where it lives below, lit by what it names */
function inHtml(id) {
  const nC = chsOf(id).length, nX = expsOf(id).length, go = by => '<button type="button" class="c2-chip" data-c2go=".qc-foot"' + (by ? ' data-c2by="' + by + '"' : '') + '>';
  return go('') + esc(t('qc.c2.lives')) + '</button>' + (nC ? go('ch') + '<b>' + fmtNum(nC) + '</b> ' + esc(t('qc.ui.ch', { n: nC })) + '</button>' : '') +
    (nX ? go('exp') + '<b>' + fmtNum(nX) + '</b> ' + esc(t('qc.ui.exp', { n: nX })) + '</button>' : '');
}
/* the card's words and structure (the picture is drawn into .qc-pic once it is in the page), in the one card language
   (#686, docs/SYSTEM.md §8, "One card language"): 1 Kind (a question, which one), 2 the ask, 3 why it matters in one
   sentence, 4 Try (the picture and its controls), 5 Source, 6 Ways in; then the reading (why it matters in three parts,
   True, Still open) and the lab (where it lives, it meets, it also asks) under the fold */
export function cardHtml(id, { levelHref = () => '#/', show = 'lens', been = new Set(), done = {} } = {}) {
  const C = CARDS[id], M = meetsOf(id), field = fieldOf(id);
  const ends = (k, i) => '<div class="qc-ends"><span>' + esc(w(id, k + '0')) + '</span><span>' + esc(w(id, k + '1')) + '</span></div>';
  const slider = (k, ar, name) => '<div class="qc-hs"><label for="qc-' + k + '"><span class="qc-ar" aria-hidden="true">' + ar + '</span><span>' + esc(name) + '</span></label><input type="range" id="qc-' + k + '" data-qc="' + k + '" min="0" max="1000" value="500">' + ends(k) + '</div>';
  /* each question from the field, a way to where it is asked */
  const ask = k => { const g = fieldHref(id, k, levelHref); return '<li>' + (g ? '<a class="qc-ask" href="' + esc(g) + '">' + esc(t('field.' + k + '.q')) + '</a>' : esc(t('field.' + k + '.q'))) + (has('field.' + k + '.who') ? '<small>' + esc(t('field.' + k + '.who')) + '</small>' : '') + '</li>'; };
  const asks = field.slice(0, 3).map(ask).join('') || (C.ask ? ask(C.ask) : '');
  /* what people noticed, tried or asked about it: a move to the living map below, where Add to this question is */
  const talk = '<p class="qc-ways qc-talk"><button type="button" class="qc-go" data-qmgo>' + esc(t('qc.map.jump')) + '</button></p>';
  return '<article class="qc-card c2 c2q" data-q="' + esc(id) + '">' +
    '<div class="qc-alone"><header class="qc-head"><p class="qc-kick"><span class="qc-ring">' + icon(id) + '</span><span class="c2-kind">' + esc(t('qc.c2.kind')) + '</span><span>' + esc(t('frame.q.' + id)) + '</span></p>' +
    '<h1 class="qc-q">' + esc(t(Q(id).word)) + '</h1><p class="qc-stand">' + esc(w(id, 'stand')) + '</p></header>' +
    '<figure class="qc-fig"><div class="qc-pic' + (C.two ? ' two' : '') + (C.tall ? ' tall' : '') + '" data-qcpic><canvas role="img" aria-label="' + esc(t('qc.ui.picAria')) + '"></canvas><div class="qc-labels" aria-hidden="true"></div></div>' +
    '<figcaption class="qc-cap" data-qccap>' + esc(w(id, 'cap')) + '</figcaption></figure>' +
    '<div class="qc-band"><div class="qc-ctl"><p class="qc-hint c2-k">' + esc(t('qc.c2.try')) + ' · ' + esc(t('qc.ui.drag')) + '</p>' + slider('h', '↔', w(id, 'h')) + (C.two ? slider('v', '↕', w(id, 'v')) : '') + '<p class="qc-kept" data-qckept hidden><a href="#/you">' + esc(t('qc.ui.kept')) + '</a></p></div>' +
    '<div class="qc-reads" data-qcreads aria-live="polite"></div></div>' +
    /* 5 Source: what the one thing true is known from, and how sure (the sentence itself waits in the reading) */
    '<div class="c2-src"><span class="c2-k">' + esc(t('qc.c2.src')) + '</span><span class="qc-src" data-qcsrc>' + srcHtml(id, null) + '</span></div>' +
    /* 6 Ways in: where it lives, its challenges, its experiments, each a move to its place in the lab below */
    '<nav class="c2-in" aria-label="' + esc(t('qc.c2.in')) + '">' + inHtml(id) + '</nav></div>' +
    /* the living map (#757): a band of its own under the six parts, its marks filled once the ledger is in */
    '<section class="qc-map" data-qcmap aria-label="' + esc(t('qc.map.k')) + '">' + mapHtml(id) + '</section>' +
    '<aside class="qc-inlab" aria-label="' + esc(t('qc.ui.inlab')) + '">' +
    '<section class="qc-foot">' + footHtml(id, levelHref, show, been, done) + '</section>' +
    (engineOf(id) ? '<section class="qc-model" data-qcmodel="' + esc(engineOf(id)) + '"></section>' : '') +
    (M.length ? '<section><h2>' + esc(t('qc.ui.meets')) + '</h2><div class="qc-mks">' + M.map((m, i) => '<button type="button" class="qc-mk" data-meet="' + esc(m.id) + '" aria-pressed="' + (i === 0) + '" aria-label="' + esc(t('qc.ui.meetAria', { q: t('frame.q.' + m.id) })) + '" title="' + esc(t('frame.q.' + m.id)) + '">' + icon(m.id) + '</button>').join('') + '</div><div class="qc-join" data-qcjoin>' + joinHtml(id, M[0], levelHref) + '</div></section>' : '') +
    (asks ? '<section><h2>' + esc(t('qc.ui.asks')) + '</h2><ul class="qc-asks">' + asks + '</ul>' + (field.length > 3 ? '<p class="qc-counts"><span><b>' + fmtNum(field.length) + '</b> ' + esc(t('qc.ui.field', { n: field.length })) + '</span></p>' : '') + talk + '</section>' : '<section>' + talk + '</section>') +
    '</aside>' +
    '<div class="qc-text"><section class="qc-why"><h2>' + esc(t('qc.ui.why')) + '</h2><div class="qc-cols">' + WHY.map(k => '<div><h3>' + esc(t('qc.ui.why.' + k)) + '</h3><p>' + esc(w(id, 'why.' + k)) + '</p></div>').join('') + '</div></section>' +
    deepHtml(id) +
    '<div class="qc-say"><p class="qc-true"><b>' + esc(t('qc.ui.true')) + '</b>' + esc(w(id, 'true')) + '</p>' +
    '<p class="qc-open"><b>' + esc(t('qc.ui.open')) + '</b><i>' + esc(C.open ? t(C.open) : w(id, 'open')) + '</i></p></div>' +
    (READ[id] ? '<section class="qc-refs"><h2>' + esc(t('qc.ui.sources')) + '</h2><p class="qc-rnote">' + esc(t('qc.ui.srcNote')) + '</p><ol class="qc-rlist" data-qcsources>' + sourcesHtml(id, SRC) + '</ol></section>' : '') +
    '</div></article>';
}
/* what joins two questions, the pair's own question, the way to the other card, and the two held together where a
   view can hold them */
function joinHtml(id, m, levelHref = () => '#/') {
  const hold = pairHref(id, m.id, levelHref);
  return '<p><b>' + esc(t('frame.q.' + m.id)) + '</b><br>' + esc(t('qc.ui.joins', { join: t('frame.meet.' + m.key) })) + '</p>' +
    (has('frame.meet.' + m.key + '.q') ? '<p class="qc-pairq">' + esc(t('frame.meet.' + m.key + '.q')) + '</p>' : '') +
    '<p class="qc-ways"><a class="qc-go" href="#/q/' + esc(m.id) + '">' + esc(t('qc.ui.turn')) + '</a>' + (hold ? '<a class="qc-go qc-hold" href="' + esc(hold) + '">' + esc(t('qc.ui.hold')) + '</a>' : '') + '</p>';
}
/* the True line's sources: its facts with their kind (src/data/facts.json, once loaded), or the lab's own model */
function srcHtml(id, FACT) {
  const C = CARDS[id];
  if (C.src) return esc(w(id, 'src')) + '<span class="qc-kind">' + esc(t('qc.ui.model')) + '</span>';
  if (!FACT) return '';
  return C.facts.map(k => FACT[k]).filter(Boolean).map(f => '<a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.source) + '</a><span class="qc-kind" title="' + esc(t('qc.ui.kind')) + '">' + esc(t('fact.' + f.kind)) + '</span>').join(' · ');
}

/* ---- the view ---- */
/* the picture first (wider than 1080 px): the card is a glass over the picture's left edge, which draws INSET px in from
   it, so nothing it is about is under the card (src/styles/qcard.css); narrower, the reading first, one column */
const WIDE = '(min-width: 1081px)', INSET = 44;
/* the ledger, fetched once when a card first opens if the shell has not brought it yet (its idle preload); null if it
   cannot be had, so the map claims nothing about what people placed */
let mapLoad = null;
const mapP = () => mapLoad || (mapLoad = import('../engines/ledger.js').then(L => (L.ledger().length ? L
  : fetch('community/ledger.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then(list => { if (!L.ledger().length) L.useLedger(list); return L; })))
  .catch(() => { mapLoad = null; return null; }));
const PIC_MODULES = { 1: () => import('./qcpics1.js'), 2: () => import('./qcpics2.js'), 3: () => import('./qcpics3.js'), 4: () => import('./qcpics4.js') };

export function createQCard(stage, { levelHref = () => '#/', still = () => false } = {}) {
  const el = document.createElement('section'); el.className = 'home qcv'; el.id = 'qcard'; el.hidden = true; el.setAttribute('aria-label', t('qc.ui.aria'));
  stage.insertBefore(el, document.getElementById('page'));
  let cur = null, show = 'lens', pic = null, st = null, P = {}, size = { W: 0, H: 0 }, dirty = false, raf = 0, drag = null, cv = null, ctx = null, box = null, n = 0, frames = 0;
  /* the living map: the question's map once the ledger is in, and what is read on it (a branch open, a mark) */
  let M = null, read = {};
  const $ = s => el.querySelector(s);
  const watch = new MutationObserver(() => palette()), dark = matchMedia('(prefers-color-scheme: dark)');
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null;

  /* the card's own palette (src/styles/qcard.css: the lab's, with a darker amber by day) */
  function palette() {
    const s = getComputedStyle(el), g = k => s.getPropertyValue(k).trim();
    const was = JSON.stringify(P);
    P = { bg: g('--bg'), solid: g('--panel-solid'), line: g('--line'), ink: g('--ink'), muted: g('--muted'), blue: g('--accent'), warm: g('--warm'), red: g('--bad'), green: g('--good') };
    if (JSON.stringify(P) !== was) redraw();
  }
  function resize() {
    if (!box || el.hidden) return;
    const r = box.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width), H = Math.round(r.height);
    if (W === size.W && H === size.H && cv.width === Math.round(W * d)) return;   /* the same size: nothing to draw again */
    size = { W, H };
    cv.width = Math.round(size.W * d); cv.height = Math.round(size.H * d); ctx.setTransform(d, 0, 0, d, 0, 0); redraw();
  }
  const redraw = () => { dirty = true; if (!raf && !el.hidden) raf = requestAnimationFrame(frame); };
  /* words over the picture are HTML, never drawn into it */
  function frame() {
    raf = 0; if (!pic || !dirty || !ctx || el.hidden) return;
    if (size.W < 40 || size.H < 40) return;   /* never drawn before the picture has its size: resize() draws it then */
    dirty = false; frames++;
    const want = [], X0 = matchMedia(WIDE).matches ? INSET : 14;   /* the picture's own room, clear of the card's edge over it */
    const g = { c: ctx, W: size.W, H: size.H, box: { x: X0, y: 30, w: size.W - X0 - 14, h: size.H - 44 }, u: st.u, v: st.v, P,
      again: redraw, lab: (x, y, text, c = '', a = '') => want.push({ x: Math.round(x), y: Math.round(y), text, c, a }) };
    ctx.clearRect(0, 0, size.W, size.H);
    const out = pic.frame(g, st) || {};
    const labels = $('.qc-labels');
    labels.innerHTML = want.map(l => '<span class="qc-lbl ' + esc(l.c) + '" style="transform:translate(' + l.x + 'px,' + l.y + 'px)' + (l.a === 'r' ? ' translateX(-100%)' : l.a === 'c' ? ' translateX(-50%)' : '') + '">' + esc(l.text) + '</span>').join('');
    apart(labels);
    $('[data-qcreads]').innerHTML = (out.reads || []).map(r => '<div class="qc-read"><b class="' + esc(r.tone || '') + '">' + esc(r.v) + '</b><span>' + esc(r.k) + '</span></div>').join('');
    const cap = out.cap || w(cur, 'cap'), ce = $('[data-qccap]'); if (ce.textContent !== cap) ce.textContent = cap;
  }
  /* no two words on the picture run into each other: where two meet, the lesser goes (class lo, or else the later) */
  function apart(labels) {
    const L = [...labels.children].map(e => ({ e, r: e.getBoundingClientRect(), lo: e.classList.contains('lo') })), gone = new Set();
    const meet = (a, b) => a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom && b.top < a.bottom;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      if (gone.has(i) || gone.has(j) || !meet(L[i].r, L[j].r)) continue;
      gone.add(L[i].lo && !L[j].lo ? i : j);
    }
    gone.forEach(k => L[k].e.remove());
  }
  /* the two controls: a drag across the picture, or the sliders */
  function setUV(u, v, from) {
    if (!pic) return;
    st.u = clamp(u); if (pic.v0 != null) st.v = clamp(v);
    const hu = $('[data-qc="h"]'), vv = $('[data-qc="v"]');
    if (hu && from !== 'h') hu.value = Math.round(st.u * +hu.max);
    if (vv && from !== 'v') vv.value = Math.round(st.v * +vv.max);
    redraw();
  }

  /* what the card reads of you: where you have been (the Map's record) and the challenges you have done */
  const yours = () => ({ been: beenSet(localStorage), done: (stored(localStorage) || {}).done || {} });
  /* Where it lives drawn again: as it is lit now, with where you have been since */
  const refoot = () => { const f = $('.qc-foot'), Y = yours(); if (f) f.innerHTML = footHtml(cur, levelHref, show, Y.been, Y.done); };
  /* what you did here, kept for your log (src/v2/qckept.js): the design kept on Only humans, the line drawn on
     The next Moore's law; put back when the card opens again */
  const KEEPS = { human: { get: S => (S.keep >= 0 ? { k: S.keep } : null), put: (S, o) => { S.keep = o.k; } }, moore: { get: S => ({ v: S.v }), put: (S, o) => { S.v = o.v; } } };
  const keptNote = () => { const k = $('[data-qckept]'); if (k) k.hidden = !keptOf(localStorage)[cur]; };
  const keep = () => { const K = KEEPS[cur]; if (K && pic && st) { keepOn(localStorage, cur, K.get(st)); keptNote(); } };

  /* ---- the living map ---- */
  function remap(focus) {
    const m = $('[data-qcmap]'); if (!m) return;
    m.innerHTML = mapHtml(cur, M, read);
    if (focus) { const f = m.querySelector(focus); if (f) f.focus({ preventScroll: true }); }
  }
  /* the address says what is read: #/q/<id>?note=<entry> or ?branch=<branch> */
  function fromHash() {
    const Q = new URLSearchParams(location.hash.split('?')[1] || ''), note = Q.get('note'), b = Q.get('branch');
    read = note ? { note } : b ? { b } : {};
    return !!(note || b);
  }
  const address = () => { try { history.replaceState(null, '', '#/q/' + cur + (read.note ? '?note=' + encodeURIComponent(read.note) : read.b ? '?branch=' + encodeURIComponent(read.b) : '')); } catch (x) { /* a sandbox */ } };
  const toMap = () => { const m = $('[data-qcmap]'); if (m) m.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' }); };
  /* on a phone the reading sits under the tree: what was tapped is brought into view */
  const toRead = () => { if (!matchMedia('(max-width: 760px)').matches) return; const r = $('[data-qmread]'); if (r) r.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'nearest' }); };
  function mapIn(id, go) {
    const m = n;
    mapP().then(L => { if (m !== n) return; if (L) { M = L.mapOf(L.settled(), id, mapGiven(id)); remap(); } if (go) requestAnimationFrame(toMap); });
  }

  /* the model: the picture's engine and its card, once the renderer is in; and a mark being read gains its part */
  function modelIn(id) {
    const m = n;
    mcP().then(() => { if (m !== n) return; const b = $('[data-qcmodel]'), e = engineOf(id);
      if (b && e) b.innerHTML = MC.cardHtml(e, lensMark(id, e), { code: true, lead: 'model.ui.picLead', phone: matchMedia('(max-width: 760px)').matches });
      if (read.note) remap(); }, () => { /* offline: the card stands without it */ });
  }
  function draw(id) {
    cur = id; show = 'lens'; pic = null; drag = null; M = null;
    const go = fromHash();
    el.innerHTML = '<div class="qc-wrap">' + cardHtml(id, Object.assign({ levelHref, show }, yours())) + '</div>';
    el.scrollTop = 0;
    box = $('[data-qcpic]'); cv = box.querySelector('canvas'); ctx = cv.getContext('2d'); size = { W: 0, H: 0 };
    if (ro) { ro.disconnect(); ro.observe(box); }
    modelIn(id);
    const m = n;
    facts().then(F => { if (m === n) { const s = $('[data-qcsrc]'); if (s) s.innerHTML = srcHtml(id, F); } });
    sourcesP().then(S => { if (m === n && S) { const s = $('[data-qcsources]'); if (s) s.innerHTML = sourcesHtml(id, S); } });
    if (go) remap();
    mapIn(id, go);
    PIC_MODULES[CARDS[id].pic]().then(mod => { if (m !== n) return;
      pic = mod.PICS[id]; st = { u: pic.u0, v: pic.v0 == null ? 0.5 : pic.v0 }; if (pic.setup) pic.setup(st);
      const was = keptOf(localStorage)[id]; if (was && KEEPS[id]) KEEPS[id].put(st, was); keptNote();
      const hu = $('[data-qc="h"]'), vv = $('[data-qc="v"]'); hu.max = pic.hstep || 1000; if (vv) vv.max = pic.vstep || 1000;
      setUV(st.u, st.v); palette(); resize(); redraw(); });
  }

  /* ---- the hand ---- */
  el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-qcpic]'); if (!b || !pic) return; const r = b.getBoundingClientRect(); drag = { x: e.clientX, y: e.clientY, u: st.u, v: st.v, moved: false, px: e.clientX - r.left, py: e.clientY - r.top }; try { b.setPointerCapture(e.pointerId); } catch (x) { /* a synthetic pointer */ } });
  el.addEventListener('pointermove', e => {
    const b = e.target.closest('[data-qcpic]');
    if (!drag) { if (b && pic && pic.hover) { const r = b.getBoundingClientRect(); pic.hover(e.clientX - r.left, e.clientY - r.top, st); redraw(); } return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    if (drag.moved) setUV(drag.u + dx / (size.W * 0.8), drag.v - dy / (size.H * 0.8));
  });
  el.addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null;
    if (!d.moved && pic && pic.tap) { const k = st.keep; pic.tap(d.px, d.py, st); redraw(); if (cur === 'human' && st.keep !== k) keep(); }
    else if (d.moved && cur === 'moore' && st.v !== d.v) keep(); });
  /* a slider let go (or stepped by a key): the line drawn on The next Moore's law is kept */
  el.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.qc === 'v' && cur === 'moore') keep(); });
  el.addEventListener('pointercancel', () => { drag = null; });
  el.addEventListener('pointerout', e => { if (pic && pic.hover && e.target.closest('[data-qcpic]') && !e.relatedTarget?.closest?.('[data-qcpic]')) { pic.hover(-1, -1, st); redraw(); } });
  el.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.qc; if (!k || !pic) return; if (k === 'h') setUV(e.target.value / e.target.max, st.v, 'h'); else setUV(st.u, e.target.value / e.target.max, 'v'); });
  /* it meets: one opened at a time. What lights where it lives: its marks, or its challenges or experiments (tapped
     again, its marks). A lit cell: its address, one move (a level with this lens on, a level's Do, a reading page) */
  el.addEventListener('click', e => {
    /* the living map: a mark read, a branch opened (tapped again, closed), the move down to it */
    const nt = e.target.closest('[data-qmnote]');
    if (nt) { const id = nt.dataset.qmnote, inRead = !!nt.closest('[data-qmread]'); read = read.note === id ? {} : { note: id }; address(); remap(inRead ? '.qm-read>.qc-ways>a' : '.qm-dots [data-qmnote="' + id + '"]'); if (read.note) toRead(); return; }
    const qb = e.target.closest('[data-qmb]');
    if (qb) { const b = qb.dataset.qmb; read = read.b === b && !read.note ? {} : { b }; address(); remap('.qm-bt[data-qmb="' + b + '"]'); if (read.b) toRead(); return; }
    if (e.target.closest('[data-qmgo]')) { toMap(); const f = $('[data-qmgh]'); if (f) f.focus({ preventScroll: true }); return; }
    const mk = e.target.closest('[data-meet]');
    if (mk) { el.querySelectorAll('[data-meet]').forEach(b => b.setAttribute('aria-pressed', String(b === mk))); const m = meetsOf(cur).find(x => x.id === mk.dataset.meet); if (m) $('[data-qcjoin]').innerHTML = joinHtml(cur, m, levelHref); return; }
    const by = e.target.closest('[data-qcshow]');
    if (by) { show = show === by.dataset.qcshow ? 'lens' : by.dataset.qcshow; refoot(); const b = $('[data-qcshow="' + by.dataset.qcshow + '"]'); if (b) b.focus({ preventScroll: true }); return; }
    const g2 = e.target.closest('[data-c2go]');
    if (g2) { const k = g2.dataset.c2by || 'lens'; if (show !== k) { show = k; refoot(); } const f = $(g2.dataset.c2go); if (f) f.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'center' }); return; }
    const c = e.target.closest('[data-go]'); if (c) location.hash = c.dataset.go;
  });
  el.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('[data-go]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = c.dataset.go; } });
  /* where it lives: what a lit cell is, said under the cut while the hand or the focus is on it */
  const say = c => { const p = $('[data-qcwhere]'); if (!p) return; p.innerHTML = c ? '<b>' + esc(c.dataset.name) + '</b>, ' + esc(c.dataset.place) + '. ' + esc(c.dataset.say) : esc(p.dataset.base); };
  el.addEventListener('pointerover', e => { if (e.target.closest('.qc-foot')) say(e.target.closest('[data-go]')); });
  el.addEventListener('focusin', e => { const c = e.target.closest('[data-go]'); if (c) say(c); });
  el.addEventListener('focusout', e => { if (e.target.closest('[data-go]')) say(null); });

  const api = {
    show(id) {
      if (!CARDS[id]) { location.replace('#/'); return; }
      el.hidden = false; n++;
      watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); dark.addEventListener('change', palette);
      if (id !== cur || !el.firstChild) draw(id); else { if (ro) ro.observe(box); palette(); resize(); refoot(); if (fromHash()) { remap(); requestAnimationFrame(toMap); } }
      el.classList.toggle('still', still());
    },
    hide() { if (el.hidden) return; el.hidden = true; n++; watch.disconnect(); dark.removeEventListener('change', palette); if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    /* for checks: the card open, and its controls (0..1) */
    state: () => ({ q: el.hidden ? null : cur, u: st ? st.u : null, v: st ? st.v : null, drawn: !!pic, frames, show, mapped: M ? M.n : -1, note: read.note || null, branch: read.b || null }),
    set: (u, v) => setUV(u, v == null ? st.v : v)
  };
  window.__qcard = api;
  return api;
}
