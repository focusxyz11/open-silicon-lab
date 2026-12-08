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
   filled or hollow by its side, its bonds cut or not. At the chip (#1061) the parts are cores on a mesh, each a slab
   holding its stretch of the ring, the wires round the ring between them; the fan runs against time, one core's mean
   time marked, and the side shows where the time and the energy go. At the machine (#1062) the parts are the need's
   blocks along their wires, the team's forms in its filter: each sound, who computed it and how sure each was. Both
   are judged by their engines (model.js judgeOf), once the whole fan is in: one card for both (judgedHtml), the words
   tg.<level>.v.<verdict> and tg.<level>.ch.*, your best kept by the setting it is judged at (bestAt).
   At the world (#1064) the parts are the kinds of computer in a row, each with the field's tries and yours, the niches
   found and its share of the main market quarter by quarter over thirty years; your split is set on them, a step an
   eighth of your tries, and the fan is each history's furthest new kind on a square-root axis (a kind living on a few
   per cent stands clear of one that died). At the mind (#1063) the parts are the small models and the big one: at each
   question who answered, right or wrong, who copied, whether the big one was asked, and the energy so far beside the
   big model alone's: accuracy and energy together, never accuracy alone. Both are judged by their engines too.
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
/* a ratio to the figures that matter (0.15, 2.3, 11.6, 408) */
const nr = v => n2(v, v >= 100 ? 0 : v >= 1 ? 1 : 2);
const pc1 = v => n2(v * 100, 1);
const pc2 = v => n2(v * 100, 2);
/* a time in words: microseconds under a millisecond */
const fmtTime = sec => (sec < 1e-3 ? t('tg.val.us', { x: n2(sec * 1e6, sec * 1e6 < 10 ? 1 : 0) }) : t('tg.val.ms', { x: n2(sec * 1e3, 2) }));
/* a form of the machine engine by the names the machines' view gives it (the pages' words, which the frame loads) */
const formName = f => { const [k, id] = String(f).split(':'); return k === 'matter' ? t('invent.matter.' + id + '.t') : k === 'liquid' ? t('liquid.kind.' + id + '.t') : t('machines.form.' + f); };
const teamName = v => String(v).split(',').map(formName).join(' + ');
/* a carrier by the name the invention pages give its matter (the frame's areas load them); charge is today's computer */
const carrierName = c => (c === 'charge' ? t('tg.world.today') : t('invent.matter.' + c + '.t'));
/* an energy in words: joules, kilojoules or megajoules (the budget's 45 nm chip: high, the ratios hold) */
const fmtJ = j => (j >= 1e6 ? t('tg.val.mj', { x: n2(j / 1e6, 1) }) : j >= 1e3 ? t('tg.val.kj', { x: n2(j / 1e3, j >= 1e4 ? 0 : 1) }) : t('tg.val.j', { x: n0(j) }));
/* a dial's value in words: the part error as one use in so many, the cue's damage as a share, 'all' as everyone */
function valOf(k, v, level) {
  if (level === 'world') {
    if (k === 'rule') return t('tg.wrule.' + v);
    if (k === 'exchange') return +v ? t('tg.val.pct', { n: n0(v * 100) }) : t('tg.val.nobody');
    if (k === 'rounds') return t('tg.val.batches', { n: +v });
    return n0(v);
  }
  if (level === 'mind') {
    if (k === 'org') return t('tg.morg.' + v);
    if (k === 'small') return t('tg.val.params', { x: n0(v / 1e9) });
    if (k === 'exchange' || k === 'agree' || k === 'hard') return t('tg.val.pct', { n: n0(v * 100) });
    return n0(v);
  }
  if (level === 'machine') {
    if (k === 'forms') return teamName(v);
    if (k === 'rule') return t('tg.mrule.' + v);
    if (k === 'trust') return t('tg.val.sure', { n: n0(v * 100) });
    if (k === 'check') return +v ? t('tg.val.sounds', { n: +v }) : t('tg.val.none');
    if (k === 'hard' || k === 'bar') return t('tg.val.pct', { n: pc1(v) });
  }
  if (level === 'chip') {
    if (k === 'share') return t('tg.share.' + v);
    if (k === 'depth') return t('tg.val.rounds', { n: +v });
    if (k === 'check') return t('tg.val.exchanges', { n: +v });
  }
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

/* ---- the parts of a chip: cores on a square mesh, laid in a snake so neighbours round the ring sit side by side; each
   core a slab (2.5D, its shadow under it) holding its stretch of the ring as columns, ink where a cell holds the one
   core's answer, warm where not, so a core in line is solid ink; the wires round the ring between them (the last back
   to the first, the ring's long wire); the middle core ringed, its two neighbours' wires the accent, and with one shared
   memory a dashed wire to the home of the lines it asks for ---- */
const CW = 300;
function coresSvg(A, f) {
  const M = A.mesh, n = A.n, u = CW / M.side, pad = n === 1 ? 0 : u * 0.13, w = u - 2 * pad, H = M.rows * u, fr = A.frames[f], cl = A.cells[f];
  const ctr = i => [M.at[i][0] * u + u / 2, M.at[i][1] * u + u / 2], f1 = v => v.toFixed(1);
  let wires = '', slabs = '', cores = '', inl = 0;
  for (let i = 0; n > 1 && i < (n === 2 ? 1 : n); i++) { const j = (i + 1) % n, [x1, y1] = ctr(i), [x2, y2] = ctr(j), far = Math.abs(M.at[i][0] - M.at[j][0]) + Math.abs(M.at[i][1] - M.at[j][1]) > 1;
    wires += '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" class="tgwire' + (far ? ' far' : '') + '"/>'; }
  const d = Math.max(1.5, u * 0.05);
  for (let i = 0; i < n; i++) {
    const x = M.at[i][0] * u + pad, y = M.at[i][1] * u + pad, [a, b] = A.stretch[i], len = b - a, cw = w / len, on = fr[i] === 1; if (on) inl++;
    slabs += '<rect x="' + f1(x + d) + '" y="' + f1(y + d) + '" width="' + f1(w) + '" height="' + f1(w) + '" rx="' + f1(u * 0.06) + '" class="tgslab"/>';
    let pin = '', pout = '';
    for (let c = a; c < b;) { let e = c; while (e < b && cl[e] === cl[c]) e++;
      const r = 'M' + f1(x + (c - a) * cw) + ' ' + f1(y) + 'H' + f1(x + (e - a) * cw) + 'V' + f1(y + w) + 'H' + f1(x + (c - a) * cw) + 'Z'; if (cl[c]) pin += r; else pout += r; c = e; }
    cores += '<g class="tgcore' + (on ? ' on' : '') + '"><path d="' + pin + '" class="tga in"/><path d="' + pout + '" class="tga out"/><rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(w) + '" rx="' + f1(u * 0.06) + '" class="tgcorebox"/></g>';
  }
  const [mx, my] = ctr(A.mid), L = (j, cls) => { const [x, y] = ctr(j); return '<line x1="' + f1(mx) + '" y1="' + f1(my) + '" x2="' + f1(x) + '" y2="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + '/>'; };
  const links = A.listens.map(j => L(j)).join('') + (A.home != null ? L(A.home, 'home') : ''), rr = Math.max(3, pad * 0.7);
  return { inl, svg: '<svg class="tgsvg tgagsvg tgcoresvg" viewBox="-6 -6 ' + (CW + 12) + ' ' + f1(H + 12) + '" role="img" aria-label="' + esc(t('tg.agents.altCores', { n, in: inl })) + '">' +
    '<g class="tgwires">' + wires + '</g>' + slabs + cores + '<g class="tglinks">' + links + '</g>' +
    '<rect x="' + f1(M.at[A.mid][0] * u + pad - rr) + '" y="' + f1(M.at[A.mid][1] * u + pad - rr) + '" width="' + f1(w + 2 * rr) + '" height="' + f1(w + 2 * rr) + '" rx="' + f1(u * 0.1) + '" class="tgring"/></svg>' };
}

/* ---- the parts of a machine: the need's blocks top to bottom along its wires, the team's forms side by side in its
   filter; at a sound, each form lit when it computed it, how sure it was, and what it did (answered, handed on, voted,
   kept quiet, asleep, checked); the answer right (ink) or wrong (warm). HTML, flat: every word is a label ---- */
function stateOf(A, fr, i) {
  const d = A.s, n = A.n, by = fr.by, conf = fr.conf;
  if (!by[i]) return 'sleep';
  if (d.rule === 'vote') return conf[i] >= d.trust ? 'vote' : 'quiet';
  let ans = -1; for (let j = 0; j < n; j++) if (by[j] && (j === n - 1 || conf[j] >= d.trust)) { ans = j; break; }
  return i === ans ? 'answer' : i < ans ? 'pass' : 'check';
}
function blocksHtml(A, f) {
  const fr = A.frames[f], parts = A.need.parts, name = p => t('machines.role.' + A.need.id + '.' + p);
  let h = '<div class="tgmach" role="img" aria-label="' + esc(t('tg.agents.altBlocks', { need: t('machines.need.' + A.need.id + '.t'), part: name(A.part), n: A.n, in: fr.right, t: fr.t })) + '">';
  h += '<p class="tgmsound' + (fr.t ? (fr.hard ? ' hard' : '') : ' none') + '">' + (fr.t ? esc(t('tg.machine.sound', { t: fr.t })) + ' · <b>' + esc(t(fr.hard ? 'tg.machine.hardS' : 'tg.machine.easy')) + '</b>' : esc(t('tg.at0.machine'))) + '</p>';
  parts.forEach((p, k) => {
    if (k) h += '<i class="tgmwire" aria-hidden="true"></i>';
    if (p.id !== A.part) { h += '<div class="tgmpart"><span>' + esc(name(p.id)) + '</span></div>'; return; }
    h += '<div class="tgmpart tgmlearner"><span>' + esc(name(p.id)) + '</span><div class="tgmforms">' + A.forms.map((x, i) => {
      const st = fr.t ? stateOf(A, fr, i) : 'sleep', lit = st !== 'sleep', c = fr.t ? fr.conf[i] : 0;
      return '<div class="tgmform' + (lit ? ' lit' : '') + (x.exact ? ' exact' : '') + '"><b>' + esc(formName(x.form)) + '</b><span class="tgmconf"><i style="width:' + (lit ? Math.round(c * 100) : 0) + '%"></i></span>' +
        '<span class="tgmst">' + esc(lit ? t('tg.machine.st.' + st) + ' · ' + t('tg.val.sure', { n: n0(c * 100) }) : t('tg.machine.st.sleep')) + '</span></div>'; }).join('') + '</div>' +
      '<p class="tgmout' + (fr.t ? (fr.ok ? ' in' : ' out') : ' none') + '">' + (fr.t ? esc(t(fr.ok ? 'tg.machine.right' : 'tg.machine.wrongS')) : '&nbsp;') + '</p></div>';
  });
  h += '</div>';
  return { inl: fr.right, html: h };
}
/* the sounds so far, under the machine: the last ones as small squares, right ink, wrong warm, hard ones ringed */
function soundsHtml(A, f) {
  const from = Math.max(1, f - 59); let h = '';
  for (let i = from; i <= f; i++) { const x = A.frames[i]; h += '<i class="tgz ' + (x.ok ? 'in' : 'out') + (x.hard ? ' hard' : '') + '"></i>'; }
  return '<div class="tgmstrip" aria-hidden="true">' + h + '</div><p class="tgzoomw">' + esc(t('tg.machine.strip')) + '</p>';
}

/* ---- the parts of a mind: the small models in rows, the big one under them; at a question each small model that
   answered filled, ink when right, warm when wrong, a dashed ring when it copied the answers before it, hollow and faint
   when nobody asked it; the big one lit when asked (always, alone), with a line from every small model that ran when a
   cascade sent the question up; under it the answer, and the energy so far and the right answers so far of the models
   that ran beside the big model alone's on the same questions: both together, never accuracy alone ---- */
const MW = 300;
function modelsHtml(A, f) {
  const fr = A.frames[f], L = fr.last, k = A.n, per = 5, rows = Math.ceil(k / per), sp = MW / per, f1 = v => v.toFixed(1);
  const rS = 6 + 6 * Math.sqrt(A.s.small / 13e9), rB = 24, yB = 26 + rows * 40 + 18 + rB, H = yB + rB + 6, alone = A.s.org === 'alone';
  const at = i => { const r = Math.floor(i / per), inRow = Math.min(per, k - r * per), c = i % per; return [MW / 2 + (c - (inRow - 1) / 2) * sp, 26 + r * 40]; };
  let lines = '', dots = '';
  for (let i = 0; i < k && !alone; i++) {
    const [x, y] = at(i), ran = !!L && i < L.answers.length, ok = ran && L.answers[i] === 0;
    if (ran && L.up) lines += '<line x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + MW / 2 + '" y2="' + f1(yB - rB) + '"/>';
    dots += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(rS) + '" class="tgmd ' + (ran ? (ok ? 'in' : 'out') + (L.copied[i] ? ' copy' : '') : 'idle') + '"/>';
  }
  const bigOn = !!L && L.big > 0, big = '<circle cx="' + MW / 2 + '" cy="' + f1(yB) + '" r="' + rB + '" class="tgmd big ' + (bigOn ? (L.bigOk ? 'in' : 'out') : 'idle') + '"/>';
  const svg = '<svg class="tgsvg tgmindsvg" viewBox="0 0 ' + MW + ' ' + f1(H) + '" aria-hidden="true">' + (alone ? '' : '<g class="tglinks">' + lines + '</g>') + dots + big + '</svg>';
  const m = Math.max(fr.joules, fr.bigJoules) || 1, bar = (cls, v, max) => '<span class="tgmeter"><i class="' + cls + '" style="width:' + (100 * v / max).toFixed(1) + '%"></i></span>';
  let h = '<div class="tgmind" role="img" aria-label="' + esc(t('tg.agents.altModels', { k, in: fr.right, t: fr.t, big: fr.bigRight })) + '">';
  h += '<p class="tgmsound' + (fr.t ? (L.hard ? ' hard' : '') : ' none') + '">' + (fr.t ? esc(t('tg.mind.qn', { t: fr.t })) + ' · <b>' + esc(t(L.hard ? 'tg.machine.hardS' : 'tg.machine.easy')) + '</b>' : esc(t('tg.at0.mind'))) + '</p>';
  h += '<p class="tgmwho"><span>' + esc(alone ? t('tg.mind.noSmall') : t('tg.mind.smalls', { n: k, p: n0(A.s.small / 1e9) })) + '</span></p>' + svg + '<p class="tgmwho"><span>' + esc(t('tg.mind.bigName')) + '</span></p>';
  h += '<p class="tgmout' + (fr.t ? (L.ok ? ' in' : ' out') : ' none') + '">' + (fr.t ? esc(t(L.ok ? 'tg.machine.right' : 'tg.machine.wrongS')) + (L.up ? ' · ' + esc(t('tg.mind.asked')) : '') : '&nbsp;') + '</p>';
  h += '<div class="tgmeters"><p class="tgk">' + esc(t('tg.mind.eSo')) + '</p>' + bar('team', fr.joules, m) + '<p class="tgmlab">' + esc(t('tg.mind.eTeam', { e: fmtJ(fr.joules) })) + '</p>' +
    bar('big', fr.bigJoules, m) + '<p class="tgmlab">' + esc(t('tg.mind.eBig', { e: fmtJ(fr.bigJoules) })) + '</p>' +
    '<p class="tgk">' + esc(t('tg.mind.rSo')) + '</p>' + bar('team', fr.right, Math.max(1, fr.t)) + '<p class="tgmlab">' + esc(t('tg.mind.rTeam', { n: fr.right, t: fr.t })) + '</p>' +
    bar('big', fr.bigRight, Math.max(1, fr.t)) + '<p class="tgmlab">' + esc(t('tg.mind.rBig', { n: fr.bigRight, t: fr.t })) + '</p></div>';
  return { inl: fr.right, html: h + '</div>' };
}

/* ---- the parts of the world: the kinds of computer in a row; each with the field's tries (hollow) and yours (filled),
   those that found a first niche ringed, its limit as this history drew it, and its share of the main market at the
   quarter shown, on a square-root bar with the floor a kind must stay above marked; at the end whether it lived or took
   the market. Your split is set here: a step moves an eighth of your tries to a kind, from today's computer first ---- */
function carriersHtml(A, f) {
  const fr = A.frames[f], end = f >= A.frames.length - 1, floor = (100 * Math.sqrt(0.02)).toFixed(1);
  let h = '<div class="tgworld" role="img" aria-label="' + esc(t('tg.agents.altCarriers', { n: A.rows.filter(r => r.survived).length, t: f })) + '">';
  A.rows.forEach((r, i) => {
    const today = i === 0, sh = fr[i], dots = [];
    for (let j = 0; j < r.field; j++) dots.push('<i class="tgwd field' + (j < r.found && !today ? ' found' : '') + '"></i>');
    for (let j = 0; j < r.mine; j++) dots.push('<i class="tgwd mine' + (r.field + j < r.found && !today ? ' found' : '') + '"></i>');
    const state = today ? '' : !r.tries ? t('tg.world.untried') : !end ? t('tg.val.pct', { n: n2(sh * 100, sh < 0.1 ? 1 : 0) }) : r.won && r.survived ? t('tg.world.won') : r.survived ? t('tg.world.alive') : t('tg.world.died');
    h += '<div class="tgwl' + (today ? ' today' : '') + (end && r.survived ? ' alive' : '') + '" data-c="' + r.c + '" data-plan="' + r.plan + '"><p class="tgwh"><b>' + esc(carrierName(r.c)) + '</b>' +
      '<span class="tgwlim">' + esc(today ? t('tg.world.noKind') : t('tg.world.limit', { x: n2(r.edge, r.edge < 1 ? 2 : 1) })) + '</span></p>' +
      '<div class="tgwmid"><div class="tgwdots" aria-hidden="true">' + dots.join('') + '</div>' +
      (today ? '' : '<div class="tgwbar" aria-hidden="true"><i style="width:' + (100 * Math.sqrt(sh)).toFixed(1) + '%"></i><b style="left:' + floor + '%"></b></div>') + '</div>' +
      '<p class="tgwn"><b>' + esc(t('tg.world.yours', { n: r.plan })) + '</b>' + (today ? '' : '<span class="tgwst">' + esc(state) + '</span>') + '</p>' +
      (today ? '<span class="tgwstep"></span>' : '<span class="tgwstep"><button type="button" class="tgc" data-tgstep="' + r.c + '" data-tgd="-1" aria-label="' + esc(t('tg.world.less', { c: carrierName(r.c), n: A.step })) + '"' + (r.plan ? '' : ' disabled') + '>−</button>' +
        '<button type="button" class="tgc" data-tgstep="' + r.c + '" data-tgd="1" aria-label="' + esc(t('tg.world.more', { c: carrierName(r.c), n: A.step })) + '"' + (r.plan < A.s.tries ? '' : ' disabled') + '>+</button></span>') + '</div>';
  });
  return { inl: A.rows.filter(r => r.survived).length, html: h + '</div><p class="tgzoomw tgwkey">' + esc(t('tg.world.key')) + '</p>' };
}

/* ---- the fan: every history the share of parts in line, over time ---- */
const FW = 600, FH = 300;
function fanSvg(level, R, S, f) {
  const T = R.curves.length ? R.curves[0].length : 1, X = i => (i / Math.max(1, T - 1)) * FW, Yr = M.yOf(level), Y = v => FH - Math.max(0, Math.min(1, (v - Yr.lo) / (Yr.hi - Yr.lo))) * FH;
  const path = c => { let d = ''; for (let i = 0; i < c.length; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(c[i]).toFixed(1); return d; };
  /* one path a history, so where many run together the fan grows dense */
  let good = '', bad = '';
  R.curves.forEach((c, i) => { const p = '<path d="' + path(c) + '"/>'; if (R.ok[i]) good += p; else bad += p; });
  const bar = M.barOf(level, R.s), cur = level === 'chip' ? -10 : X(f), ref = S.ref == null ? null : Math.min(1, S.ref) * FW;
  return '<svg class="tgsvg tgfansvg" viewBox="0 0 ' + FW + ' ' + FH + '" preserveAspectRatio="none" role="img" aria-label="' + esc(t('tg.fan.alt', { n: R.curves.length, good: S.good })) + '">' +
    [Yr.lo, (Yr.lo + Yr.hi) / 2, Yr.hi].map(v => '<line x1="0" x2="' + FW + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="tggrid"/>').join('') +
    (ref == null ? '' : '<line x1="' + ref.toFixed(1) + '" x2="' + ref.toFixed(1) + '" y1="0" y2="' + FH + '" class="tgref"/>') +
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
  let level = LEVEL_IDS[0], R = null, A = null, f = 0, token = 0, timer = 0, playing = 0, ledgerAsked = false;
  el.innerHTML = '<div class="tgv-in"><div class="tgpic">' +
    '<figure class="tgfig tgag"><figcaption class="tgcap"><span class="tgk">' + esc(t('tg.agents.k')) + '</span> <span data-tgat></span></figcaption><div class="tgagbox" data-tgag></div><div class="tgzoom" data-tgzoom hidden></div>' +
      '<p class="tgkey"><span><i class="tgsw in"></i>' + esc(t('tg.agents.in')) + '</span><span><i class="tgsw out"></i>' + esc(t('tg.agents.out')) + '</span><span class="tgkeyone"><i class="tgsw ring"></i>' + esc(t('tg.agents.one')) + '</span><span class="tgkeysw" data-tgkeysw hidden><span><i class="tgsw up"></i>' + esc(t('tg.agents.up')) + '</span><span><i class="tgsw dn"></i>' + esc(t('tg.agents.dn')) + '</span><span><i class="tgsw cut"></i>' + esc(t('tg.agents.cut')) + '</span></span></p></figure>' +
    '<figure class="tgfig tgfan"><figcaption class="tgcap"><span class="tgk" data-tgfank></span> <span data-tgfany></span> <span class="tgrun" data-tgrun></span></figcaption>' +
      '<div class="tgplot"><span class="tgy t"></span><span class="tgy m"></span><span class="tgy b"></span>' +
      '<div class="tgfanbox" data-tgfan></div><span class="tgx l" data-tgx0></span><span class="tgx r" data-tgx1></span></div>' +
      '<p class="tgkey"><span><i class="tgsw good"></i>' + esc(t('tg.fan.good')) + '</span><span><i class="tgsw bad"></i>' + esc(t('tg.fan.bad')) + '</span><span><i class="tgsw med"></i>' + esc(t('tg.fan.median')) + '</span><span><i class="tgsw lim"></i><span data-tgbark></span></span><span data-tgrefk hidden><i class="tgsw ref"></i>' + esc(t('tg.fan.ref')) + '</span></p></figure>' +
    '<div class="tgtime"><button type="button" class="btn tgplay" data-tgplay aria-pressed="false"><span aria-hidden="true">▶</span> ' + esc(t('tg.play')) + '</button>' +
      '<input type="range" min="0" max="1" step="1" value="1" data-tgtime aria-label="' + esc(t('tg.time')) + '"><span class="tgtnow" data-tgtnow></span></div>' +
    '</div><aside class="tgside" data-tgside></aside></div>';
  const $ = s => el.querySelector(s), side = $('[data-tgside]'), time = $('[data-tgtime]'), play = $('[data-tgplay]');
  const T = () => (A ? A.frames.length - 1 : 1);
  /* at the chip a moment is a window of rounds between exchanges: said in rounds */
  const per = () => (level === 'chip' && A ? A.s.depth : 1);
  const atWords = i => (i <= 0 ? t('tg.at0.' + level) : t('tg.at.' + level, { t: i * per(), T: T() * per() }));

  function drawAgents() {
    const row = A.kind === 'row', reads = row ? M.readsAt(A, f) : [], z = $('[data-tgzoom]');
    const g = row ? rowSvg(A, f, reads) : A.kind === 'graph' ? graphSvg(A, f) : A.kind === 'cores' ? coresSvg(A, f) : A.kind === 'blocks' ? blocksHtml(A, f) : A.kind === 'models' ? modelsHtml(A, f) : A.kind === 'carriers' ? carriersHtml(A, f) : agentsSvg(A, f);
    $('[data-tgag]').innerHTML = g.svg || g.html;
    z.hidden = !row && A.kind !== 'blocks'; if (row) z.innerHTML = zoomHtml(A, f, reads); else if (A.kind === 'blocks') z.innerHTML = soundsHtml(A, f);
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
    let h = '<p class="tgbig"><b>' + esc(t('tg.often.n', { good: s.good, n: s.n })) + '</b> ' + esc(t('tg.often.' + level, { bar: pc1(R.s.bar || 0) })) + '</p>' +
      '<p class="tgrange">' + esc(t('tg.range', { lo: pc(s.range.lo), hi: pc(s.range.hi), n: s.n })) + '</p><dl class="tgread">';
    if (level === 'chip') return h + chipReads(s) + judgedHtml(s);
    if (level === 'mind') return h + mindReads(s) + judgedHtml(s);
    if (level === 'world') return h + worldReads(s) + judgedHtml(s);
    if (level === 'machine') return h + machineReads(s) + judgedHtml(s);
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
  /* the chip: time x energy against one core's on the same starts, its time and energy, the answers, and where the
     time and the energy go (the cost parts, as bars), then what is a guess */
  function chipReads(s) {
    const bar = (g, keys) => { const P = s.parts[g], tot = keys.reduce((a, k) => a + P[k], 0) || 1;
      return '<div class="tgcost"><p class="tgk">' + esc(t('tg.chip.parts.' + g)) + '</p><div class="tgcostbar">' + keys.map(k => '<i class="p-' + k + '" style="width:' + (100 * P[k] / tot).toFixed(1) + '%" title="' + esc(t('tg.chip.p.' + k)) + '"></i>').join('') + '</div></div>'; };
    return '<div><dt>' + esc(t('tg.chip.te.k')) + '</dt><dd>' + esc(t('tg.chip.x', { x: nr(s.product / s.one) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.chip.time.k')) + '</dt><dd>' + esc(t('tg.chip.tx', { t: fmtTime(s.time), x: nr(s.time / s.oneTime) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.chip.energy.k')) + '</dt><dd>' + esc(t('tg.chip.x', { x: nr(s.energy / s.oneEnergy) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.chip.same.k')) + '</dt><dd>' + esc(t('tg.often.n', { good: s.same, n: s.n })) + '</dd></div></dl>' +
      bar('time', ['compute', 'sync', 'check']) + bar('energy', ['compute', 'sync', 'check', 'idle']) +
      '<p class="tgkey tgcostkey">' + ['compute', 'sync', 'check', 'idle'].map(k => '<span><i class="tgsw p-' + k + '"></i>' + esc(t('tg.chip.p.' + k)) + '</span>').join('') + '</p>' +
      '<p class="tgguess">' + mark({ f: 'idea', by: 'together-chip' }) + ' ' + esc(t('tg.chip.guess')) + '</p>';
  }
  /* the machine: every sound right or not with its range, the energy a sound, how often a dearer form woke, and each
     form of the team alone (its energy, exact or not, and the machine engine's own verdict, shown and never weighed) */
  function machineReads(s) {
    const U = R.s, many = U.forms.length > 1, J = R.J;
    let h = '<div><dt>' + esc(t('tg.machine.acc.k')) + '</dt><dd>' + esc(t('tg.machine.acc.v', { lo: pc2(s.accuracy.lo), hi: pc2(s.accuracy.hi) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.machine.e.k')) + '</dt><dd>' + esc(t('tg.machine.e', { x: nr(s.energy) })) + '</dd></div>' +
      (many && U.rule === 'handoff' ? '<div><dt>' + esc(t('tg.machine.wake.k')) + '</dt><dd>' + esc(t('tg.val.pct', { n: pc1(s.wakes) })) + '</dd></div>' : '') + '</dl>';
    if (J) h += '<ul class="tgmembers">' + J.members.map(m => '<li><b>' + esc(t('tg.machine.alone', { form: formName(m.form), x: nr(m.energy) })) + '</b> · ' + esc(t(m.exact ? 'tg.machine.exact' : 'tg.machine.unsure')) +
      (m.won ? ' · ' + esc(t('tg.machine.least')) : m.binding && m.binding.by !== 'energy' ? ' · ' + esc(t('tg.machine.broken')) : '') + '</li>').join('') + '</ul>';
    return h + '<p class="tgguess">' + mark({ f: 'idea', by: 'together-machine' }) + ' ' + esc(t('tg.machine.guess')) + '</p>';
  }
  /* the mind: right over every question with its range beside the big model alone's, the energy a right answer of both
     (absolute and as a ratio), how often the big model was asked; then what is a guess (the accuracy) and what is
     computed (the energy, the budget's) */
  function mindReads(s) {
    const U = R.s;
    return '<div><dt>' + esc(t('tg.mind.acc.k')) + '</dt><dd>' + esc(t('tg.mind.acc.v', { lo: n0(s.often.lo * 100), hi: n0(s.often.hi * 100) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.mind.big.k')) + '</dt><dd>' + esc(t('tg.mind.big.v', { n: n0(s.bigOften.mid * 100) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.mind.e.k')) + '</dt><dd>' + esc(t('tg.mind.e.v', { x: nr(s.perRight / s.bigPerRight) })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.mind.j.k')) + '</dt><dd>' + esc(t('tg.mind.j.v', { e: fmtJ(s.perRight), b: fmtJ(s.bigPerRight) })) + '</dd></div>' +
      (U.org === 'cascade' ? '<div><dt>' + esc(t('tg.mind.up.k')) + '</dt><dd>' + esc(t('tg.val.pct', { n: pc1(s.up / s.asked) })) + '</dd></div>' : '') + '</dl>' +
      '<p class="tgguess">' + mark({ f: 'idea', by: 'together-mind' }) + ' ' + esc(t('tg.mind.guess')) + '</p>';
  }
  /* the world: how often a new kind lived with its range, how often one took the market, and how often each carrier
     lived (a bar each); then what is a guess (the lottery's constants, the market's) */
  function worldReads(s) {
    const by = Object.entries(s.by).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    return '<div><dt>' + esc(t('tg.world.won.k')) + '</dt><dd>' + esc(t('tg.often.n', { good: s.won, n: s.n })) + '</dd></div>' +
      '<div><dt>' + esc(t('tg.world.tries.k')) + '</dt><dd>' + esc(t('tg.world.tries.v', { n: R.s.tries, f: Object.values(M.worldField()).reduce((a, b) => a + b, 0) })) + '</dd></div></dl>' +
      (by.length ? '<div class="tgcost"><p class="tgk">' + esc(t('tg.world.by.k')) + '</p><ul class="tgwby">' + by.map(([c, v]) => '<li><span>' + esc(carrierName(c)) + '</span><i style="width:' + v + '%"></i><b>' + esc(t('tg.often.n', { good: v, n: s.n })) + '</b></li>').join('') + '</ul></div>' : '') +
      '<p class="tgguess">' + mark({ f: 'idea', by: 'together-world' }) + ' ' + esc(t('tg.world.guess')) + '</p>';
  }
  /* the words' values at a judged level: the score as a ratio or an energy or a share, the field's, and your last best */
  function judgedVals(J, st, s) {
    const one = level === 'chip' ? s.one : 1;
    if (level === 'chip') return { x: nr(J.ratio), f: nr(J.fieldRatio), c: J.field.cores, was: R.was == null ? '' : nr(R.was / one) };
    if (level === 'mind') return { x: nr(J.ratio), e: fmtJ(J.perRight), f: nr(J.fieldRatio), fe: fmtJ(J.field.perRight), right: n0(J.right), big: n0(J.bigRight), was: R.was == null ? '' : fmtJ(R.was),
      field: J.field.org === 'alone' ? t('tg.mind.fieldAlone') : t('tg.mind.fieldCascade', { k: J.field.k, p: n0(J.field.small / 1e9) }) };
    if (level === 'world') { const sp = Object.entries(J.field.split || {}).sort((a, b) => b[1] - a[1]).map(([c, v]) => t('tg.world.on', { n: v, c: carrierName(c) })).join(', ');
      return { p: n0(J.share * 100), f: n0(J.field.share * 100), none: n0(J.none * 100), n: st.tries, split: sp, was: R.was == null ? '' : n0(R.was * 100) }; }
    return { e: nr(J.energy), f: J.field ? nr(J.field.energy) : '', lo: pc2(J.accuracy.lo), bar: pc1(st.bar), alone: J.alone ? formName(J.alone.form) : '', a: J.alone ? nr(J.alone.energy) : '', form: J.binding ? formName(J.binding.form) : '', was: R.was == null ? '' : nr(R.was) };
  }
  function bestVals(b, st, s) {
    if (level === 'chip') return { n: st.n, x: nr(b / s.one) };
    if (level === 'mind') return { e: fmtJ(b), h: n0(st.hard * 100) };
    if (level === 'world') return { p: n0(b * 100), n: st.tries };
    return { e: nr(b) };
  }
  function fieldLine(J, v) {
    if (level === 'chip') return t('tg.chip.field', v);
    if (level === 'mind') return t('tg.mind.field', v);
    if (level === 'world') return t('tg.world.field', v);
    return J.field ? t('tg.machine.field', { form: formName(J.field.form), f: v.f }) : t('tg.machine.fieldNone');
  }
  /* the challenge at a level its engine judges (the chip, the machine): judged once the whole fan is in, by the engine's
     own judge (a moment later, so the fan is drawn first); credited when it beats the field's best, or your best here
     (kept in this browser), or, with no best yet, when it pays at all. Never one dial's position (#668) */
  function judgedHtml(s) {
    const st = R.s, done = s.n >= R.k, key = M.bestAt(level, st), mine = bests(level), was = mine[key];
    if (done && !R.judging) {
      R.judging = true; const me = token, lv = level, mineNow = mine;
      setTimeout(() => {
        if (me !== token) return;
        const J = M.judgeOf(lv, S[lv], was == null ? null : was), credit = J.beatsField ? 'field' : was == null ? (J.verdict === 'pays' ? 'first' : null) : J.beatsOwn ? 'beat' : null;
        if (credit) { mineNow[key] = was == null ? J.score : M.higherOf(lv) ? Math.max(was, J.score) : Math.min(was, J.score); saveBests(mineNow, lv); }
        R.J = J; R.credit = credit; R.was = was; drawFan();
      }, 40);
    }
    const J = R.J, b = mine[key], v = J && judgedVals(J, st, s);
    let h = '<div class="tgch">';
    if (!done) h += '<p class="tgchf">' + esc(t('tg.jg.wait', { n: R.k })) + '</p>';
    else if (!J) h += '<p class="tgchf">' + esc(t('tg.jg.judging')) + '</p>';
    else h += '<p class="tgchv v-' + J.verdict + '">' + esc(t('tg.' + level + '.v.' + J.verdict, v)) + '</p>';
    if (J && R.credit) h += '<p class="tgwin">' + esc(t('tg.' + level + '.ch.' + R.credit, v)) + '</p>';
    h += '<p class="tgchb">' + esc(b == null ? t('tg.' + level + '.ch.none', { n: st.n != null ? st.n : st.tries, h: n0((st.hard || 0) * 100) }) : t('tg.' + level + '.ch.best', bestVals(b, st, s))) + '</p>';
    if (J) h += '<p class="tgchf">' + esc(fieldLine(J, v)) + '</p>';
    return h + '<p class="tgchf">' + esc(t(level === 'world' ? 'tg.world.never' : 'tg.jg.never')) + '</p></div>';
  }
  function ruleHtml() {
    const s = M.settingOf(level, S[level]);
    if (level === 'world') { const sp = M.splitOf(S.world), on = Object.entries(sp).sort((a, b) => b[1] - a[1]).map(([c, v]) => t('tg.world.on', { n: v, c: carrierName(c) })).join(', ');
      return t('tg.rule.world', { n: s.tries, split: on }) + ' ' + (s.rounds > 1 ? t('tg.rule.worldRounds', { r: s.rounds, p: n0(s.exchange * 100) }) : t('tg.rule.worldOne')); }
    if (level === 'mind') { const p = n0(s.small / 1e9);
      return s.org === 'alone' ? t('tg.rule.mind.alone') : t('tg.rule.mind.' + s.org, { k: s.k, p, need: Math.max(1, Math.ceil(s.agree * s.k - 1e-9)) }) + (s.exchange > 0 ? ' ' + t('tg.rule.mindCopy', { c: n0(s.exchange * 100) }) : ''); }
    if (level === 'chip') return s.cores === 1 ? t('tg.rule.chipOne', { n: s.n }) : t('tg.rule.chip.' + s.share, { n: s.n, c: s.cores, h: s.depth * 3, every: t('tg.val.rounds', { n: s.depth }), check: t('tg.val.exchanges', { n: s.check }) });
    if (level === 'machine') { const team = teamName(s.forms.join(','));
      return (s.forms.length === 1 ? t('tg.rule.machineOne', { team }) : t('tg.rule.machine.' + s.rule, { team, p: n0(s.trust * 100) })) + (s.check > 0 ? ' ' + t('tg.rule.machineCheck', { every: t('tg.val.sounds', { n: s.check }) }) : ''); }
    if (level === 'switch') { const X = M.switchOf(S.switch); return t('tg.rule.switch.' + s.order, { n: s.n, b: n2(s.beta), k: X.G.k, s: s.sweeps, t: n0(X.ticks) }); }
    if (level === 'gate') return t('tg.rule.gate.' + s.rule, { r: s.reach, w: 2 * s.reach + 1, n: s.n, k: switchAt(s.n) });
    if (level === 'block') return s.copies > 1 && s.inputs > 1 && s.stages > 0 ? t('tg.rule.block', { n: s.stages, k: s.inputs, e: n0(1 / Math.max(1e-9, s.error)) }) : t('tg.rule.blockNone', { e: n0(1 / Math.max(1e-9, s.error)) });
    return t('tg.rule.atom', { h: s.hears, n: s.n });
  }
  const chips = k => { const L = LEVELS[level], vals = L.grid[k] || L.terms[k], cur = S[level][k];
    return '<span class="tgchips" role="group">' + vals.map(v => '<button type="button" class="tgc" data-tgk="' + k + '" data-tgo="' + v + '" aria-pressed="' + (String(v) === String(cur)) + '">' + esc(valOf(k, v, level)) + '</button>').join('') + '</span>'; };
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
      (Object.keys(L.terms).length ? '<div class="tgdials tgterms"><p class="tgk">' + esc(t('tg.terms.k')) + '</p>' + Object.keys(L.terms).map(k => '<div class="tgdial"><span class="tgdk">' + esc(t('tg.set.' + level + '.' + k)) + '</span>' + chips(k) + '</div>').join('') + '</div>' : '') +
      '<p class="tgnote">' + esc(t('tg.note')) + '</p>' +
      '<p class="tgways"><a class="btn" href="' + esc(L.back || '#/dive/' + level) + '">' + esc(t('tg.back.' + level)) + '</a>' + (L.lab ? ' <a class="btn" href="#/do/' + esc(L.lab) + '">' + esc(t('tg.lab')) + '</a>' : '') + '</p>';
  }
  /* the fan, a chunk at a time, drawn as it fills; a newer setting stops an older fan */
  function runFan() {
    const me = ++token; R = M.fanRunner(level, S[level]); clearTimeout(timer); $('[data-tgx1]').textContent = level === 'chip' ? fmtTime(R.axis) : level === 'world' ? t('tg.world.x1', { y: T() / 4 }) : t('tg.at.' + level, { t: T() * per(), T: T() * per() });
    const next = () => { if (me !== token || el.hidden) return; const done = R.step(); drawFan(); if (!done) timer = setTimeout(() => (typeof requestIdleCallback === 'function' ? requestIdleCallback(next, { timeout: 120 }) : next()), 0); };
    drawFan(); timer = setTimeout(next, 0);
  }
  function setLevel() {
    /* the chip opens halfway to its first job's agreement: the news still on its way round the cores */
    A = M.agentsOf(level, S[level]); f = A.kind === 'cores' ? Math.min(T(), Math.max(0, Math.round(A.at / 2))) : T();
    if (A.kind === 'graph') A.best = M.switchOf(S[level]).best.cut;
    el.querySelector('.tgkeyone').hidden = A.kind === 'blocks' || A.kind === 'models' || A.kind === 'carriers';
    time.max = String(T());
    $('[data-tgx0]').textContent = t('tg.fan.x0');
    $('[data-tgbark]').textContent = t('tg.fan.bar.' + level);
    $('[data-tgfany]').textContent = t(level === 'switch' ? 'tg.fan.ySwitch' : level === 'chip' ? 'tg.fan.yChip' : level === 'machine' ? 'tg.fan.yMachine' : level === 'mind' ? 'tg.fan.yMind' : level === 'world' ? 'tg.fan.yWorld' : 'tg.fan.y');
    $('[data-tgkeysw]').hidden = A.kind !== 'graph';
    $('[data-tgrefk]').hidden = level !== 'chip';
    const Yr = M.yOf(level); ['t', 'm', 'b'].forEach((c, i) => { const y = Yr.hi - i * (Yr.hi - Yr.lo) / 2; el.querySelector('.tgy.' + c).textContent = Yr.x ? t('tg.val.x', { x: n2(y, 1) }) : t('tg.val.pct', { n: n0(100 * (Yr.sq ? y * y : y)) }); });
    drawAgents(); runFan();
  }
  function stop() { if (playing) cancelAnimationFrame(playing); playing = 0; play.setAttribute('aria-pressed', 'false'); }
  function startPlay() {
    stop(); if (o.still && o.still()) { f = T(); drawAgents(); if (R) drawFan(); return; }
    let t0 = null; const per = level === 'block' ? 70 : level === 'gate' || level === 'chip' ? Math.max(8, 6000 / T()) : level === 'machine' || level === 'world' ? Math.max(25, 7000 / T()) : level === 'mind' ? Math.max(60, 6000 / T()) : level === 'switch' ? Math.max(30, 5000 / T()) : 160; f = 0; play.setAttribute('aria-pressed', 'true');
    const tick = ts => { if (t0 === null) t0 = ts; const i = Math.min(T(), Math.floor((ts - t0) / per)); if (i !== f) { f = i; drawAgents(); drawFan(); }
      if (i < T() && !el.hidden) playing = requestAnimationFrame(tick); else stop(); };
    playing = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => (playing ? stop() : startPlay()));
  time.addEventListener('input', () => { stop(); f = +time.value; drawAgents(); if (R) drawFan(); });
  /* the world's split by hand: a step moves an eighth of your tries to a kind, from today's computer first, else from the
     kind holding most of yours; back, to today's computer */
  $('[data-tgag]').addEventListener('click', e => {
    const b = e.target.closest('button[data-tgstep]'); if (!b || level !== 'world' || b.disabled) return;
    const c = b.dataset.tgstep, up = b.dataset.tgd === '1', sp = Object.assign({}, M.splitOf(S.world)), step = A.step, today = LEVELS.world.grid && 'charge';
    if (up) { let need = step;
      while (need > 0) { const from = (sp[today] || 0) > 0 ? today : Object.keys(sp).filter(x => x !== c && sp[x] > 0).sort((x, y) => sp[y] - sp[x])[0]; if (!from) break;
        const m = Math.min(need, sp[from]); sp[from] -= m; sp[c] = (sp[c] || 0) + m; need -= m; } }
    else { const m = Math.min(step, sp[c] || 0); sp[c] -= m; sp[today] = (sp[today] || 0) + m; }
    S.world.rule = 'split'; S.world.split = sp;
    side.querySelectorAll('button[data-tgk="rule"]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.tgo === 'split')));
    side.querySelector('[data-tgrule]').textContent = ruleHtml();
    stop(); setLevel();
  });
  side.addEventListener('click', e => {
    const b = e.target.closest('button[data-tgk]'); if (!b) return;
    const k = b.dataset.tgk, v = b.dataset.tgo, num = +v;
    /* the world: your own split starts from what is drawn (a rule's counts), and keeps them when you go back to it */
    if (level === 'world' && k === 'rule' && v === 'split' && !S.world.split) S.world.split = M.splitOf(S.world);
    S[level][k] = v === '' || isNaN(num) ? v : num;
    side.querySelectorAll('button[data-tgk="' + k + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    side.querySelector('[data-tgrule]').textContent = ruleHtml();
    stop(); setLevel();
  });
  return {
    show(lv) {
      level = LEVEL_IDS.includes(lv) ? lv : LEVEL_IDS[0]; el.hidden = false; el.dataset.level = level; stop();
      if (LEVELS[level].challenge && !factsNow()) loadFacts().then(() => { if (R && !el.hidden) drawFan(); });
      /* the world's field of others: the open season's attempts in the community's ledger, read once (their recipes only,
         through population.js); with none, or none to be had, the built recipes' landmarks stand alone */
      if (level === 'world' && !ledgerAsked) { ledgerAsked = true;
        fetch('community/ledger.json').then(r => (r.ok ? r.json() : [])).then(list => { if (M.useField(Array.isArray(list) ? list : []) && level === 'world' && !el.hidden) setLevel(); }).catch(() => { /* the built field stands */ }); }
      side.innerHTML = sideHtml(); setLevel();
      if (phone()) el.scrollTop = 0;
    },
    hide() { el.hidden = true; stop(); token++; clearTimeout(timer); }
  };
}
