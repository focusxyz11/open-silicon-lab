/* Parts acting together (#849, #/together/<level>, docs/TOGETHER.md): the third core visual system, beside the dive
   (scale) and Your stack (composition): what many parts do together over time, the Ensemble level of the grid
   (docs/ONE-WORLD.md §4). One picture language at every level:
     the parts      a grid of agents, each in line with the whole's right answer or not, at the moment you pick; one
                    part in the middle ringed, with lines to the parts it listens to (its local rule, drawn);
     the fan        a fan of histories, each the share of parts in line over time, coloured by how it ended, the
                    median through them: how often, never what will happen;
     the four dials scale, organization, information exchange, feedback (src/data/together.js), and what the level
                    is given (its terms);
     how often      how many histories of the fan ended well, with the range that count allows.
   2.5D, flat on purpose (it reads better here); every label is HTML, never drawn into the picture. The models are the
   levels' engines (./model.js); this only draws. The fan is run a chunk at a time in idle moments and drawn as it
   fills, so a dial never waits for it.
   At the switch (#1022) the parts are p-bits on a graph, drawn as a ring seen a little from above (2.5D), each p-bit
   filled or hollow by its side, its bonds cut or not.
   createTogether(el, o) -> { show(level), hide() }; o: { still } */
import { esc } from '../../core/esc.js';
import { t, fmtNum } from '../../core/i18n.js';
import { phone } from '../../core/ui.js';
import { DIALS, LEVELS, LEVEL_IDS } from '../../data/together.js';
import { GATES } from '../../engines/vote.js';
import { switchAt } from '../../engines/cells.js';
import { PASS } from '../../engines/pbitnet.js';
import { facts as loadFacts, factsNow } from '../../core/facts.js';
import { mark } from '../fid.js';
import * as M from './model.js';

const n0 = v => fmtNum(Math.round(v));
const n2 = (v, d = 2) => fmtNum(+v, { maximumFractionDigits: d });
/* a dial's value in words: the part error as one use in so many, the cue's damage as a share, 'all' as everyone */
function valOf(k, v) {
  if (k === 'wiring' || k === 'rule') return t('tg.opt.' + v);
  if (k === 'order') return t('tg.order.' + v);
  if (k === 'spread') return +v ? t('tg.val.bonds', { x: n2(3 * v, 1) }) : t('tg.val.noOffset');
  if (k === 'noise') return +v ? t('tg.val.oneIn', { n: n0(1 / v) }) : t('tg.val.none');
  if (k === 'rounds') return t('tg.val.times', { x: n2(v) });
  if (k === 'hears' && v === 'all') return t('tg.opt.everyone');
  if (k === 'error') return t('tg.val.oneIn', { n: n0(1 / v) });
  if (k === 'flip') return t('tg.val.pct', { n: n0(v * 100) });
  return n2(v);
}

/* ---- the parts: a grid of agents at one moment ---- */
const CELL = 10;
function agentsSvg(A, f) {
  const fr = A.frames[f], side = A.side, at = i => [(i % side) * CELL + CELL / 2, Math.floor(i / side) * CELL + CELL / 2], W = side * CELL;
  let cells = '', inl = 0;
  for (let i = 0; i < A.n; i++) { const [x, y] = at(i), on = fr[i] === 1; if (on) inl++;
    cells += '<rect x="' + (x - 4.1) + '" y="' + (y - 4.1) + '" width="8.2" height="8.2" rx="1.6" class="tga ' + (on ? 'in' : 'out') + '"/>'; }
  const [mx, my] = at(A.mid);
  const links = A.listens.map(j => { const [x, y] = at(j); return '<line x1="' + mx + '" y1="' + my + '" x2="' + x + '" y2="' + y + '"/>'; }).join('');
  const ring = '<rect x="' + (mx - 6.4) + '" y="' + (my - 6.4) + '" width="12.8" height="12.8" rx="3" class="tgring"/>';
  return { inl, svg: '<svg class="tgsvg tgagsvg" viewBox="-3 -3 ' + (W + 6) + ' ' + (W + 6) + '" role="img" aria-label="' + esc(t('tg.agents.alt', { n: A.n, in: inl })) + '">' + cells +
    '<g class="tglinks' + (A.listens.length > 40 ? ' many' : '') + '">' + links + '</g>' + ring + '</svg>' };
}

/* ---- the parts of a row (the gate): every round a row, time running down, the moment's rows drawn and the rest
   waiting; the cell in the middle ringed, the cells it read marked in the row before. At most ROWS rows are drawn
   (rounds sampled evenly), each as two paths (in line, out of line) of runs of one kind ---- */
const RW = 300, ROWS = 150;
function rowPaths(A) {
  if (A.paths) return A.paths;
  const T = A.frames.length - 1, R = Math.min(T + 1, ROWS), w = RW / A.n, h = RW / R, at = [], paths = [];
  for (let j = 0; j < R; j++) {
    const ti = R === 1 ? 0 : Math.round(j * T / (R - 1)), fr = A.frames[ti], y = (j * h).toFixed(2), y2 = ((j + 1) * h).toFixed(2);
    let pin = '', pout = '';
    for (let i = 0; i < A.n;) { let e = i; while (e < A.n && fr[e] === fr[i]) e++;
      const d = 'M' + (i * w).toFixed(2) + ' ' + y + 'H' + (e * w).toFixed(2) + 'V' + y2 + 'H' + (i * w).toFixed(2) + 'Z'; if (fr[i]) pin += d; else pout += d; i = e; }
    at.push(ti); paths.push([pin, pout]);
  }
  return (A.paths = { at, paths, w, h });
}
function rowSvg(A, f, reads) {
  const P = rowPaths(A); let pin = '', pout = '', j = -1;
  for (let k = 0; k < P.at.length && P.at[k] <= f; k++) { pin += P.paths[k][0]; pout += P.paths[k][1]; j = k; }
  const inl = A.frames[f].reduce((a, x) => a + x, 0), x = A.mid * P.w, y = Math.max(0, j) * P.h, n = A.n;
  const marks = reads.filter(d => d !== 0).map(d => { const c = ((A.mid + d) % n + n) % n; return '<rect x="' + (c * P.w).toFixed(2) + '" y="' + (Math.max(0, j - 1) * P.h - 6).toFixed(2) + '" width="' + Math.max(P.w, 2).toFixed(2) + '" height="5" class="tgread1"/>'; }).join('');
  return { inl, svg: '<svg class="tgsvg tgagsvg tgrowsvg" viewBox="-4 -4 ' + (RW + 8) + ' ' + (RW + 8) + '" role="img" aria-label="' + esc(t('tg.agents.altRow', { n, in: inl, t: f })) + '">' +
    '<rect x="0" y="0" width="' + RW + '" height="' + RW + '" class="tgwait2"/><path d="' + pin + '" class="tga in"/><path d="' + pout + '" class="tga out"/>' +
    '<g class="tglinks">' + marks + '</g><rect x="' + (x - 5).toFixed(2) + '" y="' + (y - 5).toFixed(2) + '" width="' + (P.w + 10).toFixed(2) + '" height="' + (P.h + 10).toFixed(2) + '" rx="3" class="tgring"/></svg>' };
}
/* the rule at work, larger than life: the window round the middle cell in the row before, the cells it read lit, and
   what it became (HTML squares: one language with the picture, in line ink, out of line warm) */
function zoomHtml(A, f, reads) {
  if (f <= 0) return '<p class="tgzoomw">' + esc(t('tg.zoom.wait')) + '</p>';
  const R = Math.max(3, A.s.reach), prev = A.frames[f - 1], now = A.frames[f], n = A.n, sq = (on, cls) => '<i class="tgz ' + (on ? 'in' : 'out') + (cls ? ' ' + cls : '') + '"></i>';
  let row = '';
  for (let d = -R; d <= R; d++) { const c = ((A.mid + d) % n + n) % n; row += sq(prev[c] === 1, (reads.includes(d) ? 'read' : 'off') + (d === 0 ? ' self' : '')); }
  return '<div class="tgzrow" aria-hidden="true">' + row + '<span class="tgzto">→</span>' + sq(now[A.mid] === 1, 'self') + '</div><p class="tgzoomw">' + esc(t('tg.zoom.' + A.s.rule, { k: reads.length })) + '</p>';
}

/* ---- the parts of a graph (the switch): the p-bits round a ring seen a little from above, the nearer ones larger;
   a bond cut (its ends differ) solid, one not cut faint and dashed; a p-bit filled on one side, hollow on the other,
   ink when most of its bonds are cut (in line), warm when not; the first p-bit ringed, its bonds the accent ---- */
const GW = 320, GH = 230;
function graphSvg(A, f) {
  const fr = A.frames[f], m = A.sides[f], n = A.n, G = A.G, at = i => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; return [GW / 2 + 140 * Math.cos(a), GH / 2 + 88 * Math.sin(a), 0.82 + 0.18 * (1 + Math.sin(a)) / 2]; };
  const P = Array.from({ length: n }, (_, i) => at(i));
  let cut = 0, bonds = '', mine = '', dots = '', inl = 0;
  for (const [a, b] of G.edges) { const c = m[a] !== m[b], l = '<line x1="' + P[a][0].toFixed(1) + '" y1="' + P[a][1].toFixed(1) + '" x2="' + P[b][0].toFixed(1) + '" y2="' + P[b][1].toFixed(1) + '"';
    if (c) cut++; if (a === A.mid || b === A.mid) mine += l + (c ? '' : ' class="un"') + '/>'; else bonds += l + ' class="' + (c ? 'tgcut' : 'tguncut') + '"/>'; }
  /* far ones first, so the near ones stand in front */
  const order = P.map((p, i) => i).sort((a, b) => P[a][2] - P[b][2]);
  for (const i of order) { const [x, y, z] = P[i], on = fr[i] === 1; if (on) inl++;
    dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (9 * z).toFixed(1) + '" class="tgpb ' + (on ? 'in' : 'out') + (m[i] > 0 ? ' up' : ' dn') + '"/>'; }
  const [mx, my, mz] = P[A.mid];
  return { inl, cut, svg: '<svg class="tgsvg tgagsvg tggraphsvg" viewBox="0 0 ' + GW + ' ' + GH + '" role="img" aria-label="' + esc(t('tg.agents.altGraph', { n, in: inl, cut, best: A.best })) + '">' +
    '<ellipse cx="' + GW / 2 + '" cy="' + (GH / 2 + 6) + '" rx="158" ry="104" class="tgfloor"/>' + bonds + '<g class="tglinks tgmine">' + mine + '</g>' + dots +
    '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="' + (9 * mz + 5).toFixed(1) + '" class="tgring"/></svg>' };
}

/* ---- the fan: every history the share of parts in line, over time ---- */
const FW = 600, FH = 300;
function fanSvg(level, R, S, f) {
  const T = R.curves.length ? R.curves[0].length : 1, X = i => (i / Math.max(1, T - 1)) * FW, Y = v => FH - v * FH;
  const path = c => { let d = ''; for (let i = 0; i < c.length; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(c[i]).toFixed(1); return d; };
  /* one path a history, so where many run together the fan grows dense */
  let good = '', bad = '';
  R.curves.forEach((c, i) => { const p = '<path d="' + path(c) + '"/>'; if (R.ok[i]) good += p; else bad += p; });
  const bar = M.barOf(level), cur = X(f);
  return '<svg class="tgsvg tgfansvg" viewBox="0 0 ' + FW + ' ' + FH + '" preserveAspectRatio="none" role="img" aria-label="' + esc(t('tg.fan.alt', { n: R.curves.length, good: S.good })) + '">' +
    [0, 0.5, 1].map(v => '<line x1="0" x2="' + FW + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="tggrid"/>').join('') +
    '<line x1="0" x2="' + FW + '" y1="' + Y(bar) + '" y2="' + Y(bar) + '" class="tgbar"/>' +
    '<g class="tgh bad">' + bad + '</g><g class="tgh good">' + good + '</g>' +
    (S.median.length ? '<path d="' + path(S.median) + '" class="tgmed"/>' : '') +
    '<line x1="' + cur + '" x2="' + cur + '" y1="0" y2="' + FH + '" class="tgnow"/></svg>';
}

/* your best at the gate's challenge, by scale: kept in this browser only (a convenience; the page works without it) */
/* (at the switch, your fewest ticks by scale: the same convenience) */
const bestKey = lv => 'osl-tg-' + lv + '-best';
function bests(lv = 'gate') { try { const v = JSON.parse(localStorage.getItem(bestKey(lv)) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
function saveBests(v, lv = 'gate') { try { localStorage.setItem(bestKey(lv), JSON.stringify(v)); } catch (e) { /* no storage */ } }

export function createTogether(el, o) {
  const S = {};   /* what you set, per level: kept while you move between the levels */
  LEVEL_IDS.forEach(l => { S[l] = Object.assign({}, LEVELS[l].start); });
  let level = LEVEL_IDS[0], R = null, A = null, f = 0, token = 0, timer = 0, playing = 0;
  el.innerHTML = '<div class="tgv-in"><div class="tgpic">' +
    '<figure class="tgfig tgag"><figcaption class="tgcap"><span class="tgk">' + esc(t('tg.agents.k')) + '</span> <span data-tgat></span></figcaption><div class="tgagbox" data-tgag></div><div class="tgzoom" data-tgzoom hidden></div>' +
      '<p class="tgkey"><span><i class="tgsw in"></i>' + esc(t('tg.agents.in')) + '</span><span><i class="tgsw out"></i>' + esc(t('tg.agents.out')) + '</span><span><i class="tgsw ring"></i>' + esc(t('tg.agents.one')) + '</span><span class="tgkeysw" data-tgkeysw hidden><span><i class="tgsw up"></i>' + esc(t('tg.agents.up')) + '</span><span><i class="tgsw dn"></i>' + esc(t('tg.agents.dn')) + '</span><span><i class="tgsw cut"></i>' + esc(t('tg.agents.cut')) + '</span></span></p></figure>' +
    '<figure class="tgfig tgfan"><figcaption class="tgcap"><span class="tgk" data-tgfank></span> <span data-tgfany></span> <span class="tgrun" data-tgrun></span></figcaption>' +
      '<div class="tgplot"><span class="tgy t">' + esc(t('tg.val.pct', { n: 100 })) + '</span><span class="tgy m">' + esc(t('tg.val.pct', { n: 50 })) + '</span><span class="tgy b">' + esc(t('tg.val.pct', { n: 0 })) + '</span>' +
      '<div class="tgfanbox" data-tgfan></div><span class="tgx l" data-tgx0></span><span class="tgx r" data-tgx1></span></div>' +
      '<p class="tgkey"><span><i class="tgsw good"></i>' + esc(t('tg.fan.good')) + '</span><span><i class="tgsw bad"></i>' + esc(t('tg.fan.bad')) + '</span><span><i class="tgsw med"></i>' + esc(t('tg.fan.median')) + '</span><span><i class="tgsw lim"></i><span data-tgbark></span></span></p></figure>' +
    '<div class="tgtime"><button type="button" class="btn tgplay" data-tgplay aria-pressed="false"><span aria-hidden="true">▶</span> ' + esc(t('tg.play')) + '</button>' +
      '<input type="range" min="0" max="1" step="1" value="1" data-tgtime aria-label="' + esc(t('tg.time')) + '"><span class="tgtnow" data-tgtnow></span></div>' +
    '</div><aside class="tgside" data-tgside></aside></div>';
  const $ = s => el.querySelector(s), side = $('[data-tgside]'), time = $('[data-tgtime]'), play = $('[data-tgplay]');
  const T = () => (A ? A.frames.length - 1 : 1);
  const atWords = i => (i <= 0 ? t('tg.at0.' + level) : t('tg.at.' + level, { t: i, T: T() }));

  function drawAgents() {
    const row = A.kind === 'row', reads = row ? M.readsAt(A, f) : [], g = row ? rowSvg(A, f, reads) : A.kind === 'graph' ? graphSvg(A, f) : agentsSvg(A, f), z = $('[data-tgzoom]');
    $('[data-tgag]').innerHTML = g.svg;
    z.hidden = !row; if (row) z.innerHTML = zoomHtml(A, f, reads);
    $('[data-tgat]').textContent = atWords(f);
    $('[data-tgtnow]').textContent = atWords(f);
    time.value = String(f);
  }
  function drawFan() {
    const s = M.summary(level, R);
    $('[data-tgfan]').innerHTML = fanSvg(level, R, s, f);
    $('[data-tgfank]').textContent = t('tg.fan.k', { n: R.k });
    $('[data-tgrun]').textContent = R.i < R.k ? t('tg.running', { i: R.i, n: R.k }) : '';
    const c = side.querySelector('[data-tgoften]'); if (c) c.innerHTML = oftenHtml(s);
  }
  function oftenHtml(s) {
    if (!s.n) return '<p class="tgwait">' + esc(t('tg.running', { i: 0, n: R.k })) + '</p>';
    const pc = v => n0(v * 100);
    let h = '<p class="tgbig"><b>' + esc(t('tg.often.n', { good: s.good, n: s.n })) + '</b> ' + esc(t('tg.often.' + level)) + '</p>' +
      '<p class="tgrange">' + esc(t('tg.range', { lo: pc(s.range.lo), hi: pc(s.range.hi), n: s.n })) + '</p><dl class="tgread">';
    if (level === 'switch') return h + '<div><dt>' + esc(t('tg.sw.blind.k')) + '</dt><dd>' + esc(t('tg.often.n', { good: s.bare, n: s.n })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.sw.ticks.k')) + '</dt><dd>' + esc(n0(s.ticks)) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.sw.first.k')) + '</dt><dd>' + esc(s.firstAt == null ? t('tg.sw.first.none') : t('tg.sw.first.v', { t: s.firstAt })) + '</dd></div></dl>' + switchHtml(s);
    if (level === 'gate') return h + '<div><dt>' + esc(t('tg.wrong.k')) + '</dt><dd>' + esc(t('tg.often.n', { good: s.wrongWay, n: s.n })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.rounds.k')) + '</dt><dd>' + esc(n0(s.periods)) + '</dd></div></dl>' + challengeHtml(s);
    if (level === 'block') h += '<div><dt>' + esc(t('tg.bare.k')) + '</dt><dd>' + esc(t('tg.often.n', { good: s.bare, n: s.n })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.cost.k')) + '</dt><dd>' + esc(t('tg.cost.v', { x: n2(s.cost / s.bareCost, 1) })) + '</dd></div>';
    else { const st = R.s; h += '<div><dt>' + esc(t('tg.load.k')) + '</dt><dd>' + esc(t('tg.load.v', { l: n2(st.patterns / st.n, 3) })) + '</dd></div>'; }
    return h + '</dl>' + (level === 'block' ? '<p class="tgsmall">' + esc(t('tg.cost.guess')) + '</p>' : '');
  }
  /* the gate's challenge, judged by the fan: your best at this scale (kept in this browser), credited when the full fan
     beats it; the field's best and the classic rule at the challenge's terms, each with its source; a clocked rule
     agrees but is not credited (its clock is no cell's neighbour) */
  function challengeHtml(s) {
    const C = LEVELS.gate.challenge, st = R.s, done = s.n >= R.k, F = factsNow() || {}, mine = bests();
    const src = id => (F[id] ? ' <a class="tgsrc" href="' + esc(F[id].url) + '" target="_blank" rel="noopener">' + esc(F[id].source) + '</a>' : '');
    /* judged once, when the whole fan is in: a credit stays with its fan while you look */
    if (done && !R.judged) {
      R.judged = true; const was = mine[st.n];
      if (!s.clocked && st.noise >= C.noise && s.good > 0 && (was == null || s.good > was)) {
        R.credit = t(st.n === C.n && s.range.lo > C.best ? 'tg.ch.field' : was == null ? 'tg.ch.first' : 'tg.ch.beat', { good: s.good, was: was == null ? 0 : was });
        mine[st.n] = s.good; saveBests(mine);
      }
    }
    let h = '<div class="tgch">'; const b = mine[st.n];
    if (done && s.clocked) h += '<p class="tgsmall">' + esc(t('tg.ch.clock')) + src(C.clock) + '</p>';
    if (R.credit) h += '<p class="tgwin">' + esc(R.credit) + '</p>';
    h += '<p class="tgchb">' + esc(b == null ? t('tg.ch.none', { n: st.n }) : t('tg.ch.best', { n: st.n, b })) + '</p>';
    if (st.n === C.n) h += '<p class="tgchf">' + esc(t('tg.ch.bar', { best: n0(C.best * 100), classic: n0(C.classic * 100) })) + src(C.bestFact) + src(C.classicFact) + '</p>';
    return h + '<p class="tgchf">' + esc(t('tg.ch.never')) + src(C.none) + '</p></div>';
  }
  /* the switch's challenge, judged by the fan: found in at least PASS of 100 histories, in the fewest ticks of the
     clock; your best at this scale kept in this browser, credited when the full fan passes in fewer ticks; the
     textbook's bar (one p-bit at a time, worked out by the engine). Then what is a claim: the logic beside every
     refereed p-bit network, and an energy that is still the model's guess */
  function switchHtml(s) {
    const C = LEVELS.switch.challenge, X = M.switchOf(S.switch), st = X.s, done = s.n >= R.k, F = factsNow() || {}, mine = bests('switch');
    const src = id => (F[id] ? ' <a class="tgsrc" href="' + esc(F[id].url) + '" target="_blank" rel="noopener">' + esc(F[id].source) + '</a>' : '');
    if (done && !R.judged) {
      R.judged = true; const was = mine[st.n];
      if (s.good >= s.pass && (was == null || s.ticks < was)) {
        R.credit = t(X.textbook != null && s.ticks < X.textbook ? 'tg.sw.ch.field' : was == null ? 'tg.sw.ch.first' : 'tg.sw.ch.beat', { t: n0(s.ticks), was: n0(was || 0), tb: n0(X.textbook || 0) });
        mine[st.n] = s.ticks; saveBests(mine, 'switch');
      } else if (s.good < s.pass) R.miss = t('tg.sw.ch.short', { good: s.good, pass: s.pass });
    }
    let h = '<div class="tgch">'; const b = mine[st.n];
    if (R.credit) h += '<p class="tgwin">' + esc(R.credit) + (st.order === 'colour' ? src(C.colour) : '') + '</p>';
    else if (R.miss) h += '<p class="tgsmall">' + esc(R.miss) + '</p>';
    h += '<p class="tgchb">' + esc(b == null ? t('tg.sw.ch.none', { n: st.n, pass: s.pass }) : t('tg.sw.ch.best', { n: st.n, b: n0(b) })) + '</p>';
    if (X.textbook != null) h += '<p class="tgchf">' + esc(t('tg.sw.ch.bar', { tb: n0(X.textbook), n: st.n })) + '</p>';
    return h + '<p class="tgchf tgclaim"><span class="tgk">' + esc(t('tg.sw.claim.k')) + '</span> ' + esc(t('tg.sw.claim.logic')) + C.logic.map(src).join('') + '</p>' +
      '<p class="tgchf tgclaim"><span class="tgk">' + esc(t('tg.sw.claim.k')) + '</span> ' + esc(t('tg.sw.claim.energy')) + src(C.energy) + '</p></div>';
  }
  function ruleHtml() {
    const s = M.settingOf(level, S[level]);
    if (level === 'switch') { const X = M.switchOf(S.switch); return t('tg.rule.switch.' + s.order, { n: s.n, b: n2(s.beta), k: X.G.k, s: s.sweeps, t: n0(X.ticks) }); }
    if (level === 'gate') return t('tg.rule.gate.' + s.rule, { r: s.reach, w: 2 * s.reach + 1, n: s.n, k: switchAt(s.n) });
    if (level === 'block') return s.copies > 1 && s.inputs > 1 && s.stages > 0 ? t('tg.rule.block', { n: s.stages, k: s.inputs, e: n0(1 / Math.max(1e-9, s.error)) }) : t('tg.rule.blockNone', { e: n0(1 / Math.max(1e-9, s.error)) });
    return t('tg.rule.atom', { h: s.hears, n: s.n });
  }
  const chips = k => { const L = LEVELS[level], vals = L.grid[k] || L.terms[k], cur = S[level][k];
    return '<span class="tgchips" role="group">' + vals.map(v => '<button type="button" class="tgc" data-tgk="' + k + '" data-tgo="' + v + '" aria-pressed="' + (String(v) === String(cur)) + '">' + esc(valOf(k, v)) + '</button>').join('') + '</span>'; };
  function sideHtml() {
    const L = LEVELS[level];
    return '<p class="kicker">' + esc(t('tg.k')) + '</p>' +
      '<nav class="tglevels" aria-label="' + esc(t('tg.levels')) + '">' + LEVEL_IDS.map(l => '<a href="#/together/' + l + '"' + (l === level ? ' aria-current="page"' : '') + '>' + esc(t('tg.lv.' + l)) + '</a>').join('') + '</nav>' +
      '<h2 class="tgt">' + esc(t('tg.' + level + '.t')) + ' ' + mark({ f: 'computed', by: L.engine }) + '</h2>' +
      '<p class="tgq' + (L.challenge ? ' tgchq' : '') + '">' + (L.challenge ? '<span class="tgk">' + esc(t('tg.ch.k')) + '</span> ' : '') + esc(t('tg.' + level + '.q', { n: L.challenge ? L.challenge.n : 0, pass: PASS })) + '</p>' +
      '<p class="tglead">' + esc(t('tg.' + level + '.lead', { g: GATES })) + '</p>' +
      '<div class="tgoften" data-tgoften aria-live="polite"></div>' +
      '<div class="tgrule"><p class="tgk">' + esc(t('tg.rule.k')) + '</p><p data-tgrule>' + esc(ruleHtml()) + '</p></div>' +
      '<div class="tgdials"><p class="tgk">' + esc(t('tg.dials.k')) + '</p>' + DIALS.map(d => { const k = L.dials[d];
        return '<div class="tgdial"><span class="tgdk"><b>' + esc(t('tg.dial.' + d)) + '</b> · ' + esc(t('tg.set.' + level + '.' + k)) + '</span>' + chips(k) + '</div>'; }).join('') + '</div>' +
      '<div class="tgdials tgterms"><p class="tgk">' + esc(t('tg.terms.k')) + '</p>' + Object.keys(L.terms).map(k => '<div class="tgdial"><span class="tgdk">' + esc(t('tg.set.' + level + '.' + k)) + '</span>' + chips(k) + '</div>').join('') + '</div>' +
      '<p class="tgnote">' + esc(t('tg.note')) + '</p>' +
      '<p class="tgways"><a class="btn" href="#/dive/' + esc(level) + '">' + esc(t('tg.back.' + level)) + '</a>' + (L.lab ? ' <a class="btn" href="#/do/' + esc(L.lab) + '">' + esc(t('tg.lab')) + '</a>' : '') + '</p>';
  }
  /* the fan, a chunk at a time, drawn as it fills; a newer setting stops an older fan */
  function runFan() {
    const me = ++token; R = M.fanRunner(level, S[level]); clearTimeout(timer);
    const next = () => { if (me !== token || el.hidden) return; const done = R.step(); drawFan(); if (!done) timer = setTimeout(() => (typeof requestIdleCallback === 'function' ? requestIdleCallback(next, { timeout: 120 }) : next()), 0); };
    drawFan(); timer = setTimeout(next, 0);
  }
  function setLevel() {
    A = M.agentsOf(level, S[level]); f = T();
    if (A.kind === 'graph') A.best = M.switchOf(S[level]).best.cut;
    time.max = String(T());
    $('[data-tgx0]').textContent = t('tg.fan.x0'); $('[data-tgx1]').textContent = t('tg.at.' + level, { t: T(), T: T() });
    $('[data-tgbark]').textContent = t('tg.fan.bar.' + level);
    $('[data-tgfany]').textContent = t(level === 'switch' ? 'tg.fan.ySwitch' : 'tg.fan.y');
    $('[data-tgkeysw]').hidden = A.kind !== 'graph';
    drawAgents(); runFan();
  }
  function stop() { if (playing) cancelAnimationFrame(playing); playing = 0; play.setAttribute('aria-pressed', 'false'); }
  function startPlay() {
    stop(); if (o.still && o.still()) { f = T(); drawAgents(); if (R) drawFan(); return; }
    let t0 = null; const per = level === 'block' ? 70 : level === 'gate' ? Math.max(8, 6000 / T()) : level === 'switch' ? Math.max(30, 5000 / T()) : 160; f = 0; play.setAttribute('aria-pressed', 'true');
    const tick = ts => { if (t0 === null) t0 = ts; const i = Math.min(T(), Math.floor((ts - t0) / per)); if (i !== f) { f = i; drawAgents(); drawFan(); }
      if (i < T() && !el.hidden) playing = requestAnimationFrame(tick); else stop(); };
    playing = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => (playing ? stop() : startPlay()));
  time.addEventListener('input', () => { stop(); f = +time.value; drawAgents(); if (R) drawFan(); });
  side.addEventListener('click', e => {
    const b = e.target.closest('button[data-tgk]'); if (!b) return;
    const k = b.dataset.tgk, v = b.dataset.tgo, num = +v; S[level][k] = v === '' || isNaN(num) ? v : num;
    side.querySelectorAll('button[data-tgk="' + k + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    side.querySelector('[data-tgrule]').textContent = ruleHtml();
    stop(); setLevel();
  });
  return {
    show(lv) {
      level = LEVEL_IDS.includes(lv) ? lv : LEVEL_IDS[0]; el.hidden = false; el.dataset.level = level; stop();
      if (LEVELS[level].challenge && !factsNow()) loadFacts().then(() => { if (R && !el.hidden) drawFan(); });
      side.innerHTML = sideHtml(); setLevel();
      if (phone()) el.scrollTop = 0;
    },
    hide() { el.hidden = true; stop(); token++; clearTimeout(timer); }
  };
}
