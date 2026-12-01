/* How true is each thing (#325, docs/SYSTEM.md "How true"): one mark, the same everywhere, for how far the lab's picture
   of a thing goes: an idea drawn, shaped by real numbers, computed, checked against the real thing (src/data/fidelity.js).
   Its glyph is four steps, filled up to how true it is; its word beside it. Tapping it says in one line what it means
   here: the engine that computes it, or the source its figures come from. A claim about something that may not exist
   yet also carries its status (in products, shown in a lab, a guess: src/v2/machines.js): the same pill, tapped the
   same way, a disc for whether anyone has built it.

   mark(rec) -> HTML of the mark for a record { f, by?, fact?, reality? } (reality: the ledger's entry from a tool outside the
   lab that agreed, { id, tool, version, lab, outside }, src/engines/reality.js); claimFid(claim) -> the record of a machine's claim;
   the tap is wired once, for the whole page, when this module loads. */
import { esc } from '../core/esc.js';
import { facts, factsNow } from '../core/facts.js';
import { t } from '../core/i18n.js';
import { FIDS, ENGINES, rankOf } from '../data/fidelity.js';

/* the glyph: four steps rising, filled up to how true the thing is */
export function glyph(f) {
  const n = rankOf(f) + 1;
  return '<svg class="fidg" viewBox="0 0 16 14" aria-hidden="true">' + [0, 1, 2, 3].map(i => { const h = 4.5 + i * 2.8, x = 0.8 + i * 3.8;
    return '<rect x="' + x.toFixed(1) + '" y="' + (13.2 - h).toFixed(1) + '" width="2.6" height="' + h.toFixed(1) + '" rx=".9"' + (i < n ? '' : ' class="o"') + '/>'; }).join('') + '</svg>';
}
/* how sure, as grain on every element (docs/ONE-WORLD.md §4, #574): an idea drawn is grainy, a computed figure faint,
   real numbers and a checked one clean. The strength of the grain (the texture's opacity) for a record { f, status? };
   a guess is as grainy as an idea. The texture itself is src/v2/material.js grainTile, for canvas and for three.js */
export const GRAIN = { idea: 0.22, figures: 0, computed: 0.07, checked: 0 };
export const grainOf = rec => (!rec ? GRAIN.idea : rec.status === 'guess' ? GRAIN.idea : GRAIN[rec.f] != null ? GRAIN[rec.f] : GRAIN.idea);
/* the model horizon: where an engine stops, in a list of records from the bottom up (matter first). The index of the
   first record drawn as an idea above one an engine computes, or -1: the line stands between it and the one below */
export function horizonAt(recs) {
  for (let i = 1; i < recs.length; i++) { const lo = recs[i - 1], hi = recs[i]; if (lo && hi && rankOf(lo.f) >= rankOf('computed') && rankOf(hi.f) < rankOf('figures')) return i; }
  return -1;
}
/* a machine's claim says its mark (fid) and what it rests on (engine, a file; fact): its record */
const ENGINE_OF = {}; Object.entries(ENGINES).forEach(([k, v]) => { if (!(v in ENGINE_OF)) ENGINE_OF[v] = k; });
export const claimFid = cl => (cl && cl.fid ? { f: cl.fid, by: cl.engine ? ENGINE_OF[cl.engine] || null : null, fact: cl.fact || null } : null);

/* the mark: a small pill, the glyph and its word; o.cls adds a class */
export function mark(rec, o = {}) {
  if (!rec || !FIDS.includes(rec.f)) return '';
  const w = t('fid.' + rec.f + '.t');
  return '<button type="button" class="fid f-' + rec.f + (o.cls ? ' ' + o.cls : '') + '" data-fid="' + rec.f + '"' + (rec.by ? ' data-fidby="' + esc(rec.by) + '"' : '') +
    (rec.fact ? ' data-fidfact="' + esc(rec.fact) + '"' : '') + (rec.reality ? ' data-fidreal="' + esc(rec.reality.id) + '" data-fidtool="' + esc(rec.reality.tool) + '" data-fidver="' + esc(rec.reality.version) + '" data-fidlab="' + esc(rec.reality.lab) + '" data-fidout="' + esc(rec.reality.outside) + '"' : '') + ' aria-expanded="false" aria-label="' + esc(t('fid.aria', { what: w })) + '">' + glyph(rec.f) + '<span>' + esc(w) + '</span></button>';
}
/* whether anyone has built a claim, one mark everywhere (in machines, in the labs that model new matter): in products a
   full disc, shown in a lab half of one, a guess a dashed ring; its pill is tapped like a mark (its words invent.status.*,
   in the pages' area) */
export const TRUTH = {
  product: '<svg class="mtr t-product" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6"/></svg>',
  lab: '<svg class="mtr t-lab" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6" class="o"/><path d="M6 1.4a4.6 4.6 0 0 0 0 9.2z"/></svg>',
  guess: '<svg class="mtr t-guess" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6"/></svg>'
};
export const statusMark = s => '<button type="button" class="fid mst s-' + s + '" data-fidst="' + s + '" aria-expanded="false">' + TRUTH[s] + '<span>' + esc(t('invent.status.' + s)) + '</span></button>';
/* the claims a kind of new matter rests on (src/data/inventions.js), each with its two marks and its words: the list a
   lab that models the matter shows (src/v2/labs/spikes.js, light.js) */
export const claimList = matter => '<ul class="fidclaims">' + matter.claims.map(cl => '<li class="k-' + cl.kind + '"><span class="fidmarks">' + statusMark(cl.status) + mark(claimFid(cl)) + '</span><span>' + esc(t('invent.claim.' + cl.id)) + '</span></li>').join('') + '</ul>';

/* ---- the tap: one line of what the mark means here, in a small note beside it ---- */
let tip = null, from = null;
function lineOf(b) {
  if (b.dataset.fidst) return t('invent.status.' + b.dataset.fidst + '.line');
  const f = b.dataset.fid, FACT = factsNow(), fa = b.dataset.fidfact && FACT && FACT[b.dataset.fidfact];
  /* checked by a tool from outside the lab (#666): the ledger's entry says which tool, which version, and the two counts */
  if (b.dataset.fidreal) return t('fid.checked.reality', { by: b.dataset.fidby ? t('fid.by.' + b.dataset.fidby) : '', tool: t('fid.tool.' + b.dataset.fidtool), version: b.dataset.fidver, lab: b.dataset.fidlab, outside: b.dataset.fidout, entry: b.dataset.fidreal });
  return t('fid.' + f + '.line', { by: b.dataset.fidby ? t('fid.by.' + b.dataset.fidby) : '', source: fa ? fa.source : t('fid.source'), value: fa ? fa.value : t('fid.value') });
}
function close() {
  if (!tip) return; tip.remove(); tip = null;
  if (from) { from.setAttribute('aria-expanded', 'false'); from.classList.remove('on'); } from = null;
}
function place() {
  if (!tip || !from) return;
  if (!from.isConnected) return close();
  const r = from.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, below = r.bottom + 8 + h < innerHeight - 8;
  tip.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.left))) + 'px';
  tip.style.top = Math.round(below ? r.bottom + 8 : Math.max(8, r.top - 8 - h)) + 'px';
}
function open(b) {
  close(); from = b; b.setAttribute('aria-expanded', 'true'); b.classList.add('on');
  tip = document.createElement('div'); tip.className = 'fidtip'; tip.setAttribute('role', 'status');
  const fill = () => { if (!tip || from !== b) return; tip.innerHTML = (b.dataset.fidst ? '' : glyph(b.dataset.fid)) + '<p>' + esc(lineOf(b)) + '</p>'; place(); };
  document.body.appendChild(tip); fill();
  if (b.dataset.fidfact && !factsNow()) facts().then(fill);
}
if (typeof document !== 'undefined' && !document.fidWired) {
  document.fidWired = true;
  /* caught before anything under the mark sees it: a mark inside a card, a list or a figure only explains itself */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-fid],[data-fidst]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (from === b) close(); else open(b);
  }, true);
  document.addEventListener('pointerdown', e => { if (tip && !tip.contains(e.target) && !(e.target.closest && e.target.closest('[data-fid],[data-fidst]'))) close(); }, true);
  /* Escape puts the note away first, before it goes out a level */
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tip) { e.stopPropagation(); const b = from; close(); if (b && b.isConnected) b.focus(); } }, true);
  addEventListener('scroll', () => place(), true);
  addEventListener('resize', () => place());
  addEventListener('hashchange', close);
}
