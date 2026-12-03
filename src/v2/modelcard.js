/* Where a view's numbers come from (#751, #828; docs/SYSTEM.md 4b "What a model card holds", docs/CHIP.md "Lineage"):
   one renderer for every view that shows an engine's numbers or a part. Moved out of src/v2/stack/source.js, which
   keeps drawing Your stack's rung cards exactly as before through it; the studio (your chip as designed), a station of
   the line (#/fab/<station>), a question card (#/q/<id>) and a ledger entry read on a card use the same pieces.

   - Made from (madeHtml): a part by its id and every part below it, each a link to where that kind of part is made
     (SOURCE): your switch in Invent a transistor, your design on the bench, your chip in the studio. The ids are the
     lineage engine's (src/engines/lineage.js), never typed. lineHtml(id) is the same for any part this page knows.
   - The model (cardHtml): the engine's card (src/data/models.js, computed by src/engines/sensitivity.js): what it
     assumes, where it holds, and what moves its answers most when each input is nudged a tenth either way; a model
     with no rival, or an engine with no card yet, says so as a question. rivalHtml: the energy of one AI answer as its
     two rival models (RIVALS), both kept, with the one assumption between them.
   - Built on and about (traceHtml): the part a ledger entry is built on (from) or is evidence about (on), by id, with
     its lineage. Entries' words are data: everything is escaped.
   - stationEngine(report): the engine that computes most of a station's figures, read off the report's own marks
     (src/engines/stations.js), never a second table.
   Words: model.* (atlas.json, the area every view that shows a card loads); styles: the stack's own sk-* rules on Your
   stack (src/styles/stack.css) and mc-* everywhere else (src/styles/modelcard.css), so the same markup wears both. The
   phone gets less on purpose (docs/PHONE.md): no lead sentence, no assumptions, one line of what moves most, and the
   lineage as one wrapping flow. Loaded only by views beyond the first page (tests/load.test.mjs). */
import { t, fmtNum } from '../core/i18n.js';
import { esc } from '../core/esc.js';
import { mark as fidMark, statusMark } from './fid.js';
import { partById, lineIds, isPart } from '../engines/lineage.js';
import { modelOf, rivalOf } from '../engines/sensitivity.js';
import { CARDS, RIVALS } from '../data/models.js';
import { ENGINES } from '../data/fidelity.js';
import { REPO } from '../data/weave.js';

/* a share and an energy as Your stack writes them (src/v2/stack/model.js pct and fmtE, the same rule), here so a view
   that shows a card does not load the stack's model or wait for its words */
const pct = m => (m >= 0.995 ? '100%' : m >= 0.1 ? Math.round(m * 100) + '%' : m >= 0.01 ? (m * 100).toFixed(1) + '%' : (m * 100).toFixed(2) + '%');
function fmtE(J) { for (const [k, n] of [[1, 'J'], [1e-3, 'mJ'], [1e-6, 'µJ'], [1e-9, 'nJ'], [1e-12, 'pJ'], [1e-15, 'fJ'], [1e-18, 'aJ']]) if (J >= k) { const v = J / k; return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + n; } return J.toExponential(1) + ' J'; }

/* where each kind of part is made: your switch in Invent a transistor (#611), a design of the bench (its description),
   the chip in the studio, as designed */
export const SOURCE = { switch: '#/do/transistor', design: '#/bench/logic', slice: '#/bench/logic', core: '#/bench/logic', program: '#/bench/logic', chip: '#/studio/chip' };

/* ---- Made from ---- */
/* a part's ids, its own first and then every part below it: [{ id, kind, href, own }] */
export const idsOf = ids => ids.map((id, i) => { const p = partById(id), kind = p ? p.kind : null; return { id, kind, href: (kind && SOURCE[kind]) || null, own: i === 0 }; });
const kindOf = k => t('model.kind.' + (k || 'none'));
const pid = x => { const k = kindOf(x.kind), inner = '<b>' + esc(k) + '</b> <code>' + esc(x.id) + '</code>';
  return '<li' + (x.own ? ' class="own"' : '') + '>' + (x.href ? '<a href="' + esc(x.href) + '" title="' + esc(t('model.ui.go', { kind: k })) + '">' + inner + '</a>' : '<span>' + inner + '</span>') + '</li>'; };
const pids = ids => '<ul class="sk-pids mc-pids">' + pid(ids[0]) + (ids.length > 1 ? '<li class="sk-from mc-from" aria-hidden="true">' + esc(t('model.ui.from')) + '</li>' + ids.slice(1).map(pid).join('') : '') + '</ul>';
/* M: { part, ids } (source.js madeOf, or lineOf); o: { mine (your part, or the lab's sketch of another recipe), phone } */
export function madeHtml(M, o = {}) {
  if (!M || !M.ids.length) return '';
  const own = M.ids[0], part = t(o.mine ? 'model.ui.your' : 'model.ui.the', { kind: kindOf(own.kind) });
  return '<div class="sk-src sk-made mc-src mc-made" data-skmade="' + esc(M.part) + '"><p class="kicker">' + esc(t('model.ui.made')) + '</p>' +
    (o.phone ? '' : '<p class="small muted">' + esc(t(o.mine ? 'model.ui.madeLead' : 'model.ui.madeLab', { part })) + '</p>') + pids(M.ids) + '</div>';
}
/* any part this page has made, by its id, with every part below it (null for one it does not know) */
export const lineOf = id => (partById(id) ? { part: id, ids: idsOf(lineIds(id)) } : null);
export const lineHtml = (id, o = {}) => madeHtml(lineOf(id), o);

/* ---- The model ----
   the cards computed once a page (each engine's runs are fixed: the card starts from the lab's example) */
const CARD = {};
export const cardOf = e => (e in CARD ? CARD[e] : (CARD[e] = CARDS[e] ? modelOf(e) : null));
let RIVAL;
export const energyRival = () => (RIVAL === undefined ? (RIVAL = RIVALS.energy ? rivalOf('energy') : null) : RIVAL);
/* what moves a card's answers most: for each output the input whose nudge spread it most, the strongest first (an input
   that moved a whole step, not a tenth, is left out: its spread is not a nudge's) */
export function movesOf(M, n = 2) {
  const S = M && M.sensitivity; if (!S) return [];
  return Object.entries(S.rank).map(([out, r]) => (r[0] ? { out, key: r[0].key, swing: r[0].swing, by: r[0].by } : null))
    .filter(x => x && x.swing > 1e-3 && x.by < 0.11).sort((a, b) => b.swing - a.swing).slice(0, n);
}
const markOf = f => (!f ? '' : f.status === 'guess' ? statusMark('guess') : fidMark(f));
/* an engine's code, to read: its file in the lab's repository (fidelity.js ENGINES) */
export const codeHref = e => (ENGINES[e] ? REPO + '/blob/main/' + ENGINES[e] : null);
/* the card of an engine (rec: the mark of the numbers it computes, shown in its head). o: { phone, lead (a word said
   first), code (name the engine's file, a link to its code, where it has no card's name) } */
export function cardHtml(engine, rec, o = {}) {
  if (!engine) return '';
  const C = cardOf(engine), href = o.code ? codeHref(engine) : null;
  let h = '<div class="sk-src sk-model mc-src mc-model" data-skmodel="' + esc(engine) + '"><p class="kicker">' + esc(t('model.ui.model')) + '</p>' +
    (o.lead && !o.phone ? '<p class="small muted">' + esc(t(o.lead)) + '</p>' : '') +
    '<p class="sk-fidl sk-mhead mc-head">' + (C ? '<b>' + esc(t('model.name.' + engine)) + '</b> ' : '') +
    (href ? '<a class="mc-code" href="' + esc(href) + '" target="_blank" rel="noopener" title="' + esc(t('model.ui.code')) + '"><code>' + esc(ENGINES[engine]) + '</code></a> ' : '') + markOf(rec) + '</p>';
  if (!C) h += '<p class="small muted">' + esc(t('model.ui.notYet')) + '</p>';
  else {
    if (!o.phone) h += '<p class="small sk-mk mc-mk">' + esc(t('model.ui.assumes')) + '</p><ul class="sk-assume mc-list">' + C.assumes.map(k => '<li>' + esc(t(k)) + '</li>').join('') + '</ul><p class="small muted">' + esc(t(C.holds)) + '</p>';
    const mv = movesOf(C, o.phone ? 1 : 2);
    if (mv.length) h += '<p class="small sk-mk mc-mk">' + esc(t(o.phone ? 'model.ui.mostShort' : 'model.ui.most')) + '</p><ul class="sk-moves mc-list">' + mv.map(m => '<li data-skin="' + esc(m.key) + '">' + esc(t('model.ui.nudge', { input: t('model.in.' + m.key), out: t('model.out.' + engine + '.' + m.out), p: pct(m.swing) })) + '</li>').join('') + '</ul>';
    if (!C.rival && !o.phone) h += '<p class="small muted sk-norival">' + esc(t('model.ui.none')) + '</p>';
  }
  return h + '</div>';
}
/* the energy of one AI answer as its two rival models, both computed (sensitivity.js rivalOf) */
export function rivalHtml(R, o = {}) {
  if (!R) return '';
  return '<div class="sk-src sk-rival mc-src mc-rival" data-skrival="' + esc(R.differs) + '"><p class="kicker">' + esc(t('model.ui.two')) + '</p>' +
    (o.phone ? '' : '<p class="small muted">' + esc(t('model.ui.twoLead')) + '</p>') +
    '<dl class="sk-figs sk-pair2 mc-pair"><dt>' + esc(t('model.ui.alone')) + ' ' + fidMark({ f: 'computed', by: 'budget' }) + '</dt><dd>' + esc(fmtE(R.alone)) + '</dd>' +
    '<dt>' + esc(t('model.ui.served', { n: R.at.served })) + ' ' + statusMark('guess') + '</dt><dd>' + esc(fmtE(R.served)) + '</dd></dl>' +
    '<p class="small">' + esc(t(o.phone ? 'model.ui.differsShort' : 'model.ui.differs', { r: fmtNum(Math.round(R.ratio)) })) + '</p></div>';
}

/* ---- a station of the line ----
   the engine behind most of a station's figures: the one its report's marks name most, computed ones first (Print:
   the lithography engine; Package: the tiers model), or null for a report with no marks */
export function stationEngine(report) {
  const n = {};
  for (const f of Object.values((report && report.fid) || {})) if (f && f.by && ENGINES[f.by]) n[f.by] = (n[f.by] || 0) + (f.f === 'computed' ? 2 : 1);
  const best = Object.entries(n).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  return best ? best[0] : null;
}

/* ---- a ledger entry ----
   the part it is built on (from) or is evidence about (on), each when it names a part: [{ rel, id }] */
export const tracesOf = e => (!e || typeof e !== 'object' ? [] : [['from', e.from], ['on', e.on]].filter(([, id]) => isPart(id)).map(([rel, id]) => ({ rel, id })));
/* each, by its id and with every part below it this page knows (a part made elsewhere is named by its id alone) */
export function traceHtml(e, o = {}) {
  return tracesOf(e).map(x => {
    const ids = partById(x.id) ? idsOf(lineIds(x.id)) : [{ id: x.id, kind: null, href: null, own: true }];
    return '<div class="mc-src mc-trace" data-mctrace="' + esc(x.rel) + '" data-mcpart="' + esc(x.id) + '"><p class="kicker">' + esc(t('model.ui.' + (x.rel === 'from' ? 'builtOn' : 'evidenceOn'))) + '</p>' +
      (o.phone ? '' : '<p class="small muted">' + esc(t('model.ui.traceLead')) + '</p>') + pids(ids) + '</div>';
  }).join('');
}
