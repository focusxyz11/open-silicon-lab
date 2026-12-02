/* Where a rung's numbers come from (#751, docs/PATH.md "Made from and the model", docs/CHIP.md "Lineage"): two text
   panels on a rung's card in Your stack, under its figures. No new picture: the grain on the plate and the model
   horizon beside the stack already carry how sure each rung is, and the panels carry the same mark (src/v2/fid.js).
   Written by Claude Opus 5.5 in the nightly build.

   - Made from: the part the rung's figures are read off and every part below it, each by its id (the carry's figures
     and their lineage, src/engines/chiprecord.js figuresOf, ids by src/engines/lineage.js), each a link to where that
     part is made: your switch in Invent a transistor, your design on the bench, your chip in the studio.
   - The model: the engine the rung's mark names and its card (src/data/models.js, computed by src/engines/sensitivity.js):
     what it assumes, where it holds, and what moves its answers most when each input is nudged a tenth either way. At
     the mind, whose levels reach the data centre, also the energy of one AI answer as its two rival models (RIVALS),
     both kept, with the one assumption between them. A model with no rival, or an engine with no card, says so as a
     question.
   Nothing is typed here: ids, rankings and the rivals' answers are computed; the words are sk.src.* (stack.json) and the
   cards' own model.* (atlas.json). The phone gets less on purpose (docs/PHONE.md): no lead sentence, no assumptions,
   one line of what moves most. */
import { t, fmtNum } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { mark as fidMark, statusMark } from '../fid.js';
import { figuresOf } from '../../engines/chiprecord.js';
import { partById } from '../../engines/lineage.js';
import { modelOf, rivalOf } from '../../engines/sensitivity.js';
import { CARDS, RIVALS } from '../../data/models.js';
import { pct, fmtE } from './model.js';

/* where each kind of part is made: your switch in Invent a transistor (#611), a design of the bench (its description),
   the chip in the studio, as designed */
export const SOURCE = { switch: '#/do/transistor', design: '#/bench/logic', slice: '#/bench/logic', core: '#/bench/logic', program: '#/bench/logic', chip: '#/studio/chip' };

/* ---- Made from ----
   madeOf(stack, design, R, rung) -> { part, ids: [{ id, kind, href, own }] } or null where the carry hands up nothing
   (a rung passed, or a stack that breaks below it). R is the stack's carry already run; the figures are worked out
   once a carry and design (they change together) */
let FIGS = { R: null, d: '', all: null };
export function madeOf(st, design, R, rung) {
  const d = JSON.stringify(design || null);
  if (FIGS.R !== R || FIGS.d !== d) FIGS = { R, d, all: figuresOf(st, design, R) };
  const f = FIGS.all.find(x => x.rung === rung); if (!f) return null;
  return { part: f.part, ids: f.lineage.map((id, i) => { const p = partById(id), kind = p ? p.kind : null; return { id, kind, href: (kind && SOURCE[kind]) || null, own: i === 0 }; }) };
}
const kindOf = k => t('sk.src.kind.' + (k || 'none'));
const pid = x => { const k = kindOf(x.kind), inner = '<b>' + esc(k) + '</b> <code>' + esc(x.id) + '</code>';
  return '<li' + (x.own ? ' class="own"' : '') + '>' + (x.href ? '<a href="' + esc(x.href) + '" title="' + esc(t('sk.src.go', { kind: k })) + '">' + inner + '</a>' : '<span>' + inner + '</span>') + '</li>'; };
/* o: { mine (your stack, or the lab's sketch of another recipe), phone } */
export function madeHtml(M, o = {}) {
  if (!M || !M.ids.length) return '';
  const own = M.ids[0], part = t(o.mine ? 'sk.src.your' : 'sk.src.the', { kind: kindOf(own.kind) });
  return '<div class="sk-src sk-made" data-skmade="' + esc(M.part) + '"><p class="kicker">' + esc(t('sk.src.made')) + '</p>' +
    (o.phone ? '' : '<p class="small muted">' + esc(t(o.mine ? 'sk.src.madeLead' : 'sk.src.madeLab', { part })) + '</p>') +
    '<ul class="sk-pids">' + pid(own) + (M.ids.length > 1 ? '<li class="sk-from" aria-hidden="true">' + esc(t('sk.src.from')) + '</li>' + M.ids.slice(1).map(pid).join('') : '') + '</ul></div>';
}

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
/* the models a rung's numbers come from: the engine its mark names (with its card, or none yet), and at the mind the
   energy of one answer's rival pair */
export function modelsAt(rung, rec) {
  const by = rec && rec.by ? rec.by : null;
  return { by, card: by ? cardOf(by) : null, rival: rung === 'mind' ? energyRival() : null };
}
const markOf = f => (!f ? '' : f.status === 'guess' ? statusMark('guess') : fidMark(f));
/* the rung's model panel (its mark in its head: rec, the rung's record), then at the mind the two rival models */
export function modelHtml(rung, rec, o = {}) {
  const A = modelsAt(rung, rec); let h = '';
  if (A.by) {
    const C = A.card;
    h += '<div class="sk-src sk-model" data-skmodel="' + esc(A.by) + '"><p class="kicker">' + esc(t('sk.src.model')) + '</p>' +
      '<p class="sk-fidl sk-mhead">' + (C ? '<b>' + esc(t('sk.src.name.' + A.by)) + '</b> ' : '') + markOf(rec) + '</p>';
    if (!C) h += '<p class="small muted">' + esc(t('sk.src.notYet')) + '</p>';
    else {
      if (!o.phone) h += '<p class="small sk-mk">' + esc(t('sk.src.assumes')) + '</p><ul class="sk-assume">' + C.assumes.map(k => '<li>' + esc(t(k)) + '</li>').join('') + '</ul><p class="small muted">' + esc(t(C.holds)) + '</p>';
      const mv = movesOf(C, o.phone ? 1 : 2);
      if (mv.length) h += '<p class="small sk-mk">' + esc(t(o.phone ? 'sk.src.mostShort' : 'sk.src.most')) + '</p><ul class="sk-moves">' + mv.map(m => '<li data-skin="' + esc(m.key) + '">' + esc(t('sk.src.nudge', { input: t('sk.src.in.' + m.key), out: t('sk.src.out.' + A.by + '.' + m.out), p: pct(m.swing) })) + '</li>').join('') + '</ul>';
      if (!C.rival && !o.phone) h += '<p class="small muted sk-norival">' + esc(t('sk.src.none')) + '</p>';
    }
    h += '</div>';
  }
  const R = A.rival;
  if (R) {
    h += '<div class="sk-src sk-rival" data-skrival="' + esc(R.differs) + '"><p class="kicker">' + esc(t('sk.src.two')) + '</p>' +
      (o.phone ? '' : '<p class="small muted">' + esc(t('sk.src.twoLead')) + '</p>') +
      '<dl class="sk-figs sk-pair2"><dt>' + esc(t('sk.src.alone')) + ' ' + fidMark({ f: 'computed', by: 'budget' }) + '</dt><dd>' + esc(fmtE(R.alone)) + '</dd>' +
      '<dt>' + esc(t('sk.src.served', { n: R.at.served })) + ' ' + statusMark('guess') + '</dt><dd>' + esc(fmtE(R.served)) + '</dd></dl>' +
      '<p class="small">' + esc(t(o.phone ? 'sk.src.differsShort' : 'sk.src.differs', { r: fmtNum(Math.round(R.ratio)) })) + '</p></div>';
  }
  return h;
}
