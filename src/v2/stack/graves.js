/* The graveyard of machines (#1159), played in Your stack's Do beside Grow an architecture (src/v2/stack/grow.js):
   machines that were built and died (the Lisp machine, the dataflow machines, the Connection Machine, Itanium, Cell)
   are recipes of the same space, and a year dial judges every one of them again in a calendar year. The engine computes
   it all (src/engines/arch.js GRAVES, graveAt, #1162: each grave against today's computer in the era's work, the era's
   bar from Hennessy and Patterson's growth figures); this file only draws what it says. What climbs is the engine's,
   never placed by hand, and the dial's position counts for nothing (#668): it chooses a calendar year, the engine judges.
   The challenge (archgrave, src/data/labs/arch.js) comes first: its goal and the dial, then the picture; the words come
   after a move. The visitor chooses which grave to carry into the stack and which one gene to change, and grows it; the
   engine judges whether it beats today's computer now. Kept in the ledger like any attempt (grow.js keepHtml), it is
   credited there when it beats the visitor's own best or the field's.
   Desktop: the graves as hollow marks on a small front (each one's best need against today's computer, the needs it
   is weighed on as faint dots, today's computer the dashed line), headstones below, solid for a sourced cause and
   dotted for a guess. A phone: the dial and the graves as a list (docs/PHONE.md).
   The same judgement is drawn on the field's own canvas (#1235, fieldMarks and drawMark, used by src/v2/stack/view.js):
   each grave a headstone on its recipe's plot, in the need it comes closest at, solid where it climbs in the dial's year.
   HTML only (but for drawMark); its own clicks (the dial, a grave, carrying one) are handled here, once for the page, and redraw only this
   block. Carrying a grave goes through the view's own routes, as taps on the genes would (data-k "g:<gene>", then
   sk-again to start from its first year): the view holds your stack (src/v2/stack/view.js). Written by Claude Opus 5.5
   in the nightly build. */
import * as A from '../../engines/arch.js';
import { t, fmtNum, fmtList } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { phone } from '../../core/ui.js';
import { factsNow } from '../../core/facts.js';
import { mark as fidMark, statusMark } from '../fid.js';

export const GOAL_ID = 'archgrave';
/* the dial's three stops, one in each era the engine knows (arch.js ERA: 1985, 2005, 2026), settled on 8 December 2026 */
export const YEARS = [1990, 2008, 2026];
const UI = { year: YEARS[0], sel: null, moved: false, last: null };
const f1 = v => (+v).toFixed(1);
const x = v => (v >= 10 ? '×' + Math.round(v) : v >= 0.995 ? '×' + v.toFixed(v < 1.005 ? 0 : 2).replace(/0$/, '') : v > 0.005 ? '×' + v.toFixed(2) : '0');
const needW = n => t('ar.need.' + n);
const graveOf = id => A.GRAVES.find(g => g.id === id) || null;
/* each grave in a year, as the engine judges it, with its best need (the one it comes closest at) */
function judged(year) {
  return A.GRAVES.map(gr => { const r = A.graveAt(gr, year), ns = Object.keys(r.now), best = ns.reduce((b, n) => (r.now[n] > r.now[b] ? n : b), ns[0]);
    return Object.assign({ gr, best, v: r.now[best] }, r); });
}
/* the grave your recipe revives: its recipe, or one gene of it changed to something new (not back to today's computer's
   choice, which would only be today's computer again), of the graves that are not today's computer's four choices (the
   Lisp machine and Itanium are, and so cannot be revived by a recipe: what killed them lies outside the four genes) */
export function nearGrave(g) {
  const r = A.normal(g), off = gr => A.GENES.filter(k => A.normal(gr.g)[k] !== r[k]);
  return A.GRAVES.filter(gr => A.novelty(gr.g) > 0).map(gr => ({ gr, d: off(gr) })).filter(o => !o.d.length || (o.d.length === 1 && r[o.d[0]] !== A.TODAY[o.d[0]]))
    .sort((a, b) => a.d.length - b.d.length).map(o => o.gr)[0] || null;
}
/* the challenge's goal as the engine judges it: archniche's (a recipe nobody has built, two genes from today's, a need
   won within its years), and from a lost machine: at most one gene from a grave's recipe */
export function goalOf(st) {
  const G = A.goalOf(st, GOAL_ID), gr = nearGrave(st.g);
  return Object.assign({}, G, { grave: gr ? gr.id : null, met: G.met && !!gr });
}
export function goalHtml(st, title, won) {
  const G = goalOf(st), late = st.year > G.years, nov = A.novelty(st.g);
  const rows = [
    ['grave', !!G.grave, G.grave ? t('ar.grave.' + G.grave + '.short') : t('ar.no'), G.grave ? 1 : 0],
    ['wins', G.wins >= G.needs, t('ar.of', { n: Math.min(G.wins, G.needs), of: G.needs }), Math.min(1, G.wins / G.needs)],
    ['fresh', G.fresh && nov > 0, t(G.fresh && nov > 0 ? 'ar.yes' : 'ar.no'), G.fresh && nov > 0 ? 1 : 0],
    ['far', G.far, t('ar.of', { n: nov, of: 2 }), Math.min(1, nov / 2)],
    ['years', !late, t('ar.of', { n: st.year, of: G.years }), Math.min(1, st.year / G.years)]];
  return '<div class="goalbox sk-goal' + (G.met || won ? ' ok' : '') + '" data-sk-goal="' + GOAL_ID + '"' + (won ? ' data-won' : '') + '><p class="kicker">' + esc(title) + (won ? ' · ' + esc(t('game.reached')) : '') + '</p>' + rows.map(([k, ok, v, b]) =>
    '<div class="gauge' + (ok && k !== 'years' ? ' ok' : '') + (k === 'years' ? (late ? ' bad' : ' warmg') : '') + '" data-argoal="' + k + '"><span class="gl">' + (ok && k !== 'years' ? '✓ ' : '') + esc(t('ar.g.' + k)) + '</span><span class="gv">' + esc(v) + '</span><span class="gbar"><span style="width:' + (b * 100).toFixed(0) + '%"></span></span></div>').join('') +
    (won ? '<p class="small good">' + esc(t('ar.done.' + GOAL_ID)) + '</p>' : '') + '</div>';
}

/* the graves on the field's own canvas (#1235, drawn by src/v2/stack/view.js drawGround): each one on its recipe's plot,
   in the need it comes closest at in the dial's year, as the engine judges it; up where it climbs, level where its four
   choices are today's, guess where what killed it has no source. words: its name and its verdict that year, for the
   plot's line */
export function fieldMarks() {
  const year = UI.year;
  return judged(year).map(j => ({ id: j.id, need: j.best, key: A.keyOf(A.normal(j.gr.g)), up: j.climbs.length > 0, level: j.level, dead: j.dead, guess: j.gr.cause.kind !== 'sourced', v: j.v,
    short: t('ar.grave.' + j.id + '.short') + (j.climbs.length ? ' ' + x(j.v) : ''), words: t('ar.grave.' + j.id + '.name') + ': ' + verdict(j, year) }));
}
/* one grave's mark on a canvas: a headstone standing on (cx, base), k wide; hollow (the ground's colour inside) below
   today's computer, filled where it climbs, its outline dotted where the cause is a guess. col(a) the ink's colour,
   up(a) the climbing one's, bg(a) the ground's */
export function drawMark(ctx, cx, base, k, m, col, up, bg, alpha) {
  const h = k * 1.3, r = k / 2, p = new Path2D();
  p.moveTo(cx - r, base); p.lineTo(cx - r, base - h + r); p.arc(cx, base - h + r, r, Math.PI, 0); p.lineTo(cx + r, base); p.closePath();
  ctx.fillStyle = m.up ? up(0.95 * alpha) : bg(0.92 * alpha); ctx.fill(p);
  ctx.strokeStyle = m.up ? up(alpha) : col((m.level ? 0.6 : 0.85) * alpha); ctx.lineWidth = k < 9 ? 1.2 : 1.5;
  if (m.guess) ctx.setLineDash([1.5, 2]); ctx.stroke(p); ctx.setLineDash([]);
  /* level with today's computer: a bar across, as on the Do's front */
  if (m.level) { ctx.beginPath(); ctx.moveTo(cx - r * 0.55, base - h * 0.45); ctx.lineTo(cx + r * 0.55, base - h * 0.45); ctx.stroke(); }
}
/* who wants to know the dial moved (the field redraws its marks) */
const SUBS = new Set();
export const onYear = fn => { SUBS.add(fn); return () => SUBS.delete(fn); };
/* the dial set to a calendar year (one of its three stops): the Do's block redrawn, the field told */
export function setYear(v) {
  if (!YEARS.includes(v)) return false;
  UI.year = v; UI.moved = true; if (!UI.sel) { const up = judged(v).find(j => j.climbs.length); UI.sel = up ? up.id : null; }
  redraw('[data-gy="' + v + '"]'); SUBS.forEach(fn => fn(v)); return true;
}

/* the dial: three calendar years, one radio group */
function dialHtml(year) {
  return '<div class="sk-gdial" role="radiogroup" aria-label="' + esc(t('ar.grave.dial')) + '">' + YEARS.map(y =>
    '<button type="button" role="radio" data-gy="' + y + '" aria-checked="' + (y === year) + '"' + (y === year ? ' class="on"' : '') + '>' + esc(String(y)) + '</button>').join('') + '</div>';
}

/* the front: each grave a column, its best need's mark at its height against today's computer (log), the needs the
   era weighs as faint dots, a headstone below with its name and death; a mark above the dashed line climbs */
const W = 320, H = 206, L0 = 34, R0 = 8, T0 = 14, B0 = 56, LO = 0.1, HI = 4;
const Y = v => T0 + (H - T0 - B0) * (1 - (Math.log10(Math.max(LO, Math.min(HI, v))) - Math.log10(LO)) / (Math.log10(HI) - Math.log10(LO)));
const stone = (cx, y, guess) => '<path class="gs' + (guess ? ' guess' : '') + '" d="M' + f1(cx - 8) + ' ' + f1(y + 16) + 'V' + f1(y + 6) + 'a8 6.5 0 0 1 16 0V' + f1(y + 16) + 'Z"/>';
function frontHtml(J, year, sel, mine) {
  const cw = (W - L0 - R0) / J.length, cx = i => L0 + cw * (i + 0.5);
  let g = '';
  for (const v of [0.1, 0.3, 1, 3]) g += '<line class="gl" x1="' + L0 + '" x2="' + (W - R0) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '"/><text class="ax" x="' + (L0 - 4) + '" y="' + f1(Y(v) + 3) + '" text-anchor="end">×' + fmtNum(v) + '</text>';
  g += '<line class="today" x1="' + L0 + '" x2="' + (W - R0) + '" y1="' + f1(Y(1)) + '" y2="' + f1(Y(1)) + '"/><text class="tl" x="' + (W - R0) + '" y="' + f1(Y(1) - 10) + '" text-anchor="end">' + esc(t('ar.race.today')) + '</text>';
  J.forEach((j, i) => {
    const c = cx(i), on = j.id === sel, base = H - B0 + 4, guess = j.gr.cause.kind !== 'sourced', up = j.climbs.length > 0;
    const label = t('ar.grave.' + j.id + '.name') + ': ' + verdict(j, year);
    g += '<g class="gcol' + (on ? ' on' : '') + (mine === j.id ? ' mine' : '') + '" data-ggr="' + j.id + '" tabindex="0" role="button" aria-pressed="' + on + '" aria-label="' + esc(label) + '"><title>' + esc(label) + '</title>' +
      '<rect class="ghit" x="' + f1(c - cw / 2 + 1) + '" y="' + T0 + '" width="' + f1(cw - 2) + '" height="' + (H - T0 - 2) + '" rx="8"/>' +
      '<line class="gstem" x1="' + f1(c) + '" x2="' + f1(c) + '" y1="' + f1(Y(HI)) + '" y2="' + base + '"/>';
    /* the needs the era weighs, faint; a need it cannot do at all is not drawn */
    for (const n of Object.keys(j.now)) if (j.now[n] > 0 && n !== j.best) g += '<circle class="gd" data-gn="' + n + '" style="transform:translate(' + f1(c) + 'px,' + f1(Y(j.now[n])) + 'px)" r="2.2"/>';
    /* its best: level with today's computer (its four choices are today's), climbing (solid) or below (hollow) */
    g += j.level ? '<rect class="gm level" style="transform:translate(' + f1(c) + 'px,' + f1(Y(1)) + 'px)" x="-8" y="-3" width="16" height="6" rx="3"/>'
      : '<circle class="gm' + (up ? ' up' : '') + (j.dead ? '' : ' alive') + '" style="transform:translate(' + f1(c) + 'px,' + f1(Y(j.v)) + 'px)" r="' + (on ? 7 : 6) + '"/>';
    g += stone(c, base, guess) + '<text class="gn" x="' + f1(c) + '" y="' + (base + 30) + '" text-anchor="middle">' + esc(t('ar.grave.' + j.id + '.short')) + '</text>' +
      '<text class="gy' + (j.dead ? '' : ' alive') + '" x="' + f1(c) + '" y="' + (base + 42) + '" text-anchor="middle">' + esc(j.dead ? t(j.gr.about ? 'ar.grave.diedAbout' : 'ar.grave.died', { y: j.gr.died }) : t('ar.grave.alive')) + '</text></g>';
  });
  const n = J.filter(j => j.climbs.length).length;
  return '<figure class="sk-gfront"><svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + esc(t('ar.grave.aria', { year, n })) + '">' + g + '</svg></figure>';
}
/* a phone: the graves as a list, each with its best against today's computer as a bar (log, today's computer marked) */
function listHtml(J, year, sel, mine) {
  const at = v => Math.max(0, Math.min(100, 100 * (Math.log10(Math.max(LO, Math.min(HI, v))) - Math.log10(LO)) / (Math.log10(HI) - Math.log10(LO))));
  return '<div class="sk-glist">' + J.map(j => '<button type="button" class="sk-gitem' + (j.id === sel ? ' on' : '') + (j.climbs.length ? ' up' : '') + (mine === j.id ? ' mine' : '') + (j.gr.cause.kind !== 'sourced' ? ' guess' : '') + '" data-ggr="' + j.id + '" aria-pressed="' + (j.id === sel) + '">' +
    '<span class="gn">' + esc(t('ar.grave.' + j.id + '.name')) + '</span><span class="gy">' + esc(j.dead ? t(j.gr.about ? 'ar.grave.diedAbout' : 'ar.grave.died', { y: j.gr.died }) : t('ar.grave.alive')) + '</span>' +
    '<span class="gv">' + esc(j.level ? '×1' : x(j.v)) + '</span><span class="gbar"><i style="left:' + at(1).toFixed(0) + '%"></i><b style="width:' + (j.level ? at(1) : at(j.v)).toFixed(0) + '%"></b></span></button>').join('') + '</div>';
}

/* what the engine found for one grave in a year, in words */
function verdict(j, year) {
  if (j.level) return t('ar.grave.level');
  if (j.climbs.length) return t('ar.grave.climbs', { year, needs: fmtList(j.climbs.map(needW)), x: x(Math.max(...j.climbs.map(n => j.now[n]))) });
  return j.v > 0 ? t('ar.grave.below', { year, need: needW(j.best), x: x(j.v) }) : t('ar.grave.none', { year });
}
/* the era a year is judged in: how fast today's computer was getting better (a figure, sourced), the bar it set for a
   machine that took years to build, and the work of the time (the model's guess) */
function eraHtml(year) {
  const e = A.eraOf(year), w = Object.keys(e.w).sort((a, b) => e.w[b] - e.w[a]);
  return '<p class="small sk-gera">' + esc(t('ar.grave.era', { year, g: fmtNum(Math.round(e.growth * 100)), lead: A.ERA_LEAD, bar: x(A.eraBar(e)) })) + ' ' + fidMark({ f: 'figures', fact: A.ERA_FACT }) +
    ' ' + esc(t('ar.grave.work', { needs: fmtList(w.map(needW)) })) + ' ' + statusMark('guess') + '</p>';
}
/* one grave opened: what it was, its verdict now, what killed it (sourced, with its source; or a dotted guess), and the
   way to carry it into your stack */
function detailHtml(j, year, st) {
  const gr = j.gr, f = gr.cause.kind === 'sourced' ? (factsNow() || {})[gr.cause.fact] : null, guess = gr.cause.kind !== 'sourced', here = A.keyOf(A.normal(gr.g)) === A.keyOf(st.g);
  return '<div class="sk-gone" data-gopen="' + gr.id + '"><p class="sk-gname"><b>' + esc(t('ar.grave.' + gr.id + '.name')) + '</b> · ' + esc(t(gr.about ? 'ar.grave.diedAbout' : 'ar.grave.died', { y: gr.died })) + '</p>' +
    '<p class="small">' + esc(t('ar.grave.' + gr.id + '.what')) + '</p>' +
    '<p class="sk-gverd' + (j.climbs.length ? ' up' : '') + '">' + esc((j.dead ? '' : t('ar.grave.notYet', { year, died: gr.died }) + ' ') + verdict(j, year)) + '</p>' +
    '<div class="sk-gcause' + (guess ? ' guess' : '') + '"><p class="kicker">' + esc(t('ar.grave.killed')) + '</p><p class="small">' + esc(t('ar.grave.' + gr.id + '.cause')) +
    (guess ? ' ' + esc(t('ar.grave.guess')) : f && f.url ? ' <a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.source) + '</a>' : '') + '</p></div>' +
    (j.level ? '' : here ? '<p class="small good">' + esc(t('ar.grave.here')) + '</p>' : '<p class="small muted">' + esc(t('ar.grave.carryLead')) + '</p><button type="button" class="btn" data-gcarry="' + gr.id + '">' + esc(t('ar.grave.carry')) + '</button>') + '</div>';
}

/* the block: c = { st, done, title }: st the architecture grown on your stack, done whether the challenge is won, title
   its name */
export function gravesHtml(c) {
  UI.last = c;
  const st = c.st, year = UI.year, J = judged(year), mine = (nearGrave(st.g) || {}).id || null, G = goalOf(st);
  const sel = UI.sel && J.some(j => j.id === UI.sel) ? UI.sel : null, j = sel ? J.find(q => q.id === sel) : null;
  return '<div class="sk-graves" data-gyear="' + year + '">' + '<p class="kicker">' + esc(t('ar.grave.kicker')) + '</p>' + goalHtml(st, c.title, c.done) +
    /* met in your stack, it is won there at once (src/v2/stack/view.js goals, #1235): Claim it stays only for a stack that
       met it before, kept in this browser and not grown since */
    (G.met && !c.done ? '<a class="btn primary" href="#/do/' + GOAL_ID + '" data-gclaim>' + esc(t('ar.grave.claim')) + '</a>' : '') +
    dialHtml(year) + (phone() ? listHtml(J, year, sel, mine) : frontHtml(J, year, sel, mine)) +
    (UI.moved ? eraHtml(year) + (j ? detailHtml(j, year, st) : '<p class="small muted">' + esc(t('ar.grave.pick')) + '</p>') : '<p class="small sk-gask">' + esc(t('ar.grave.ask')) + '</p>') + '</div>';
}

/* redraw this block alone, the marks easing from where they were to where the engine puts them now */
function redraw(focusSel) {
  const el = document.querySelector('.sk-graves'); if (!el || !UI.last) return;
  const was = {}; el.querySelectorAll('.gm,.gd').forEach(m => { was[m.closest('[data-ggr]').dataset.ggr + '|' + (m.dataset.gn || '')] = m.style.transform; });
  const tmp = document.createElement('div'); tmp.innerHTML = gravesHtml(UI.last); const nu = tmp.firstChild; el.replaceWith(nu);
  const moved = [...nu.querySelectorAll('.gm,.gd')].map(m => { const k = m.closest('[data-ggr]').dataset.ggr + '|' + (m.dataset.gn || ''), to = m.style.transform; if (was[k] && was[k] !== to) { m.style.transition = 'none'; m.style.transform = was[k]; } return [m, to]; });
  void nu.offsetWidth;
  moved.forEach(([m, to]) => { m.style.transition = ''; m.style.transform = to; });
  const f = focusSel && nu.querySelector(focusSel); if (f) f.focus();
}
/* carry a grave into your stack: its genes set one by one through the view's own routes, then begun again from its first
   year, so the challenge's years start from it */
function carry(id) {
  const gr = graveOf(id), root = document.getElementById('stackv'); if (!gr || !root || !UI.last) return;
  const g = A.normal(gr.g), now = A.normal(UI.last.st.g), grown = UI.last.st.year > 0;
  const tap = attrs => { const b = document.createElement('button'); b.type = 'button'; b.hidden = true; Object.entries(attrs).forEach(([k, v]) => b.setAttribute(k, v)); root.appendChild(b); b.click(); b.remove(); };
  for (const k of A.GENES) if (now[k] !== g[k]) tap({ 'data-k': 'g:' + k, 'data-v': g[k] });
  if (grown) tap({ class: 'sk-again' });
}
function act(e) {
  const box = e.target.closest && e.target.closest('.sk-graves'); if (!box) return false;
  const y = e.target.closest('[data-gy]'), gr = e.target.closest('[data-ggr]'), cr = e.target.closest('[data-gcarry]');
  if (y) { setYear(+y.dataset.gy); return true; }
  if (gr) { UI.sel = UI.sel === gr.dataset.ggr ? null : gr.dataset.ggr; UI.moved = true; redraw('[data-ggr="' + gr.dataset.ggr + '"]'); return true; }
  if (cr) { carry(cr.dataset.gcarry); return true; }
  return false;
}
/* wired once, for the whole page, when this module loads */
if (typeof document !== 'undefined') {
  document.addEventListener('click', act);
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-ggr]') && act(e)) e.preventDefault(); });
}
/* the year and the grave opened, for the smoke test */
export const state = () => ({ year: UI.year, sel: UI.sel, moved: UI.moved });
