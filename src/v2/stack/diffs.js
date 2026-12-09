/* What moved most (#576, docs/ONE-WORLD.md §5): after a dial is let go, the two figures of your stack that moved most,
   each beside its rung, for a few seconds, then they fade (still: they show and go without fading). The engine compares
   the two carries (src/engines/path.js movedMost, stillOf); this file only words them and places them. A large rise
   reads as times (×281), a fall as a percentage, a chance in its own words (1 in 10⁵, was never); a figure that a
   visitor would expect to move and that barely did is named instead, with why. Never more than two.
   The ripple (#694, plan #691: connect, don't add): an innovation applied is a dial let go on the rung it enters (the
   block's memory built as a tier of its own matter on the logic, #692), and what moved most is its ripple. This file adds
   only what was missing: whether each figure is better or worse (the verdict engine's own directions, src/engines/
   verdict.js BETTER), drawn as a bar; a tier the engine refuses (carry().refused: silicon cannot be built above the
   wiring, its 1,050 °C anneal against the back end's 400 °C), named first, on its rung; and the evidence the change
   rests on, as badges by kind (a fact's kind from src/data/facts.json; a guess the carry leans on marked a guess). */
import { t, fmtNum } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { factsNow } from '../../core/facts.js';
import { BETTER } from '../../engines/verdict.js';
import { P, SW, oneIn, fmtX, rungName } from './model.js';
import { routeOf, resistOf, SWEET } from '../../engines/litho.js';
import { tierOf, deviceOf } from '../../engines/tiers.js';
import { whyWords } from './device.js';

/* the figure's own words, as the rung shows it (src/v2/stack/model.js see) */
export const WORD = { 'gate.delay': 'sk.f.delay', 'gate.energy': 'sk.f.energy', 'gate.fail': 'sk.f.wrong', 'chip.clock': 'sk.f.clock', 'chip.energy': 'sk.f.perInstr',
  'machine.ips': 'sk.f.ips', 'machine.power': 'sk.f.power', 'mind.right': 'sk.f.right', 'mind.energy': 'sk.f.perAnswer', 'mind.aps': 'sk.f.aps',
  /* the line's own (#824, path.js MADE_MOVED) */
  'switch.sigma': 'sk.ff.spread', 'chip.perBillion': 'sk.ff.perBillion' };
export const SHOW_MS = 4600;

/* how far, in words: a chance as it now stands; a rise of twice or more as times; a smaller rise or a fall as a share */
export function howFar(m) {
  if (m.chance) return oneIn(m.to);
  const r = m.ratio;
  if (r >= 2) return t('sk.diff.times', { x: fmtX(r) });
  if (r >= 1) return t('sk.diff.rise', { p: Math.max(1, Math.round((r - 1) * 100)) });
  const p = (1 - r) * 100;
  return t('sk.diff.fall', { p: p < 1 ? '<1' : p < 99 ? Math.round(p) : Math.min(99.9, Math.floor(p * 10) / 10) });
}
/* better or worse, by the verdict engine's direction for the figure; how far, as a share of a bar (a decade fills it) */
export function sideOf(m) {
  const d = BETTER[m.rung + '.' + m.field], up = m.ratio > 1;
  return { better: d ? (d > 0) === up : null, bar: Math.min(1, Math.max(0.08, Math.abs(Math.log10(m.ratio || 1)) / (m.chance ? 6 : 1))) };
}
/* the block's memory tier, as a carry holds it: its matter and route, or null */
const tierAt = R => { const F = R && R.fine; return F && F.tier && F.tier !== 'none' ? { mat: F.tier, route: F.route } : null; };
const sameTier = (a, b) => (!a && !b) || (!!a && !!b && a.mat === b.mat && a.route === b.route);
/* what the change rests on, when the dial let go was the memory tier's, the chip's power from the back (or the switch's matter): [{ kind, what }] with
   kind a fact's kind (reported, claim, estimate, projection), 'source' while the facts have not arrived, or 'guess' */
export function evidenceOf(Ra, Rb) {
  if (!Ra || !Rb) return [];
  const F = factsNow() || {}, out = [], kindOf = id => (F[id] && F[id].kind) || 'source', fact = (id, what) => out.push({ kind: kindOf(id), what, fact: id });
  const ta = tierAt(Ra), tb = tierAt(Rb);
  if (!sameTier(ta, tb) && tb) {
    const M = SW.materialOf(tb.mat), ok = !Rb.refused;
    if (M && M.fact) fact(M.fact, t('sw.mat.' + M.id));
    if (tb.route === 'mono') fact('beol-heat', t('sk.ev.beol'));
    else fact('hybrid-bond-pjbit', t('sk.ev.bond'));
    if (ok) out.push({ kind: 'guess', what: t('sk.ev.trip') });
  } else if (Ra.fine && Rb.fine && Ra.fine.power !== Rb.fine.power && Rb.fine.power === 'back') {
    /* power fed from the back (#748, the innovation bspdn): a test chip measured, the maker's claim, the heat it costs, and
       the wafer cost, which is the model's guess (src/data/inventions.js) */
    fact('bspdn-powervia-test', t('sk.ev.bspdn.test')); fact('bspdn-a16-gains', t('sk.ev.bspdn.claim')); fact('bspdn-heat', t('sk.ev.bspdn.heat'));
    out.push({ kind: 'guess', what: t('sk.ev.bspdn.cost') });
  } else if (memSet(Ra, Rb)) {
    /* the memory beside the chip (#1164): sums inside the memory, measured on one workload (so that it holds for this
       network is a guess), or memory bonded on, the maker's claim */
    const m = memAt(Rb);
    if (m && !m.refused) { if (m.choice === 'pim') { fact('mem-hbm-pim', t('sk.ev.mem.pim')); out.push({ kind: 'guess', what: t('sk.ev.mem.one') }); } else fact('mem-zhbm', t('sk.ev.mem.zhbm')); }
  } else if (lineSet(Ra, Rb)) {
    /* the print route, the resist or the dose (#824, #885, src/engines/litho.js): the route's facts, then the resist's,
       its gain a claim, and where the fewest defects come; each fact once */
    const ids = [];
    if (Rb.fine.print !== Ra.fine.print) ids.push(...routeOf(Rb.fine.print, 0).facts);
    if (Rb.fine.resist !== Ra.fine.resist) ids.push(...resistOf(Rb.fine.resist).facts, SWEET.fact);
    if (Rb.fine.dose !== Ra.fine.dose) ids.push(SWEET.fact);
    [...new Set(ids)].forEach(id => fact(id, t('sk.ev.print.' + id)));
  } else if (Ra.fine && Rb.fine && Ra.fine.mat !== Rb.fine.mat) {
    const M = SW.materialOf(Rb.fine.mat);
    if (M && M.fact) fact(M.fact, t('sw.mat.' + M.id)); else if (Rb.fine.mat === 'own') out.push({ kind: 'guess', what: t('sk.mat.own') });
  }
  return out;
}
/* the print route, the resist or the dose let go (#824, #885) */
export const lineSet = (Ra, Rb) => !!(Ra && Rb && Ra.fine && Rb.fine && (Ra.fine.print !== Rb.fine.print || Ra.fine.resist !== Rb.fine.resist || Ra.fine.dose !== Rb.fine.dose));
/* the memory beside the chip as the carry holds it (#1164, the machine's more.mem), and whether that dial was let go */
const memAt = R => (R && R.rungs && R.rungs.machine && R.rungs.machine.more && R.rungs.machine.more.mem) || null;
export const memSet = (Ra, Rb) => !!(Ra && Rb && Ra.fine && Rb.fine && Ra.fine.mem !== Rb.fine.mem && Rb.fine.mem !== 'hbm');
/* a tier the engine refused, newly (the carry left it out and says why): the item named first, on its rung. A tier whose
   matter can be made but whose device cannot (#1165, tiers.js deviceOf) names the device and its own reason */
function refusedOf(Ra, Rb) {
  const r = Rb && Rb.refused; if (!r) return null;
  const a = Ra && Ra.refused; if (a && a.mat === r.mat && a.route === r.route && a.why === r.why && a.cell === r.cell) return null;
  if (r.cell && tierOf(r.mat, r.route).ok) return { rung: r.rung, field: 'refused', refused: true, still: false, tag: t('sk.diff.refusedTag'), b: t('sk.diff.refused'), word: t('sk.cell.' + r.cell), sub: whyWords(deviceOf(r.cell, r.route, 'cache')) };
  const M = SW.materialOf(r.mat), name = M ? t('sw.mat.' + M.id) : '';
  return { rung: r.rung, field: 'refused', refused: true, still: false, tag: t('sk.diff.refusedTag'), b: t('sk.diff.refused'), word: name,
    sub: t('sk.diff.why.' + (r.why === 'heat' ? 'heat' : r.why === 'off' ? 'off' : 'unknown'), { make: fmtNum(r.make || 0), limit: fmtNum(r.limit || 0) }) };
}
/* the memory beside the chip let go (#1164): refused while the memory already sits on the logic, said on the machine; or
   a claim that moved nothing (counted only when the claims are), standing beside as what the maker claims */
function memOf(Ra, Rb) {
  const m = memSet(Ra, Rb) ? memAt(Rb) : null; if (!m) return null;
  if (m.refused) return { rung: 'machine', field: 'refused', refused: true, still: false, tag: t('sk.diff.refusedTag'), b: t('sk.diff.refused'), word: t('sk.mem.' + m.choice), sub: t('sk.mem.refused') };
  const c = m.beside[0];
  return c ? { rung: 'machine', field: 'beside', still: true, better: null, bar: 0, b: c.value < 1 ? t('sk.diff.fall', { p: Math.round((1 - c.value) * 100) }) : t('sk.diff.times', { x: fmtX(c.value) }), word: t('sk.mem.claim'), tag: t('sk.mem.notCounted'), sub: '' } : null;
}
/* the two carries compared: the items to show, each { rung, field, b, word, tag, sub, still, better, bar, refused, ev } */
export function diffsOf(Ra, Rb) {
  if (!Ra || !Rb || Ra === Rb) return [];
  const one = (m, tag, sub, still) => Object.assign({ rung: m.rung, field: m.field, b: howFar(m), word: t(WORD[m.rung + '.' + m.field]), tag, sub, still: !!still }, sideOf(m));
  const s = P.stillOf(Ra, Rb), no = refusedOf(Ra, Rb);
  let out = s ? [one(s.moved, t('sk.diff.most'), ''), one(s.still, t('sk.diff.still'), t('sk.diff.why.' + s.why, { p: Math.round(100 * s.share) + '%' }), true)]
    : P.movedMost(Ra, Rb, 2).map((m, k) => one(m, k === 0 ? t('sk.diff.most') : '', m.chance ? t('sk.diff.was', { v: oneIn(m.from) }) : ''));
  /* the line let go (#824): what it moved itself (the copies' spread, the cost of a billion transistors) leads, as the cause */
  if (lineSet(Ra, Rb)) { const made = P.madeMoves(Ra, Rb).map((m, k) => Object.assign(one(m, k === 0 ? t('sk.diff.most') : '', ''), { better: m.better }));
    if (made.length) out = made.concat(out.map(o => Object.assign(o, { tag: '' }))).slice(0, 2); }
  if (no) out = [no].concat(out).slice(0, 2);
  const mem = memOf(Ra, Rb);
  if (mem && (mem.refused || !out.length)) out = [mem].concat(out).slice(0, 2);
  const ev = evidenceOf(Ra, Rb);
  if (out.length && ev.length) out[0].ev = ev;
  return out;
}
const evHtml = (ev, why) => '<span class="ev">' + (why ? '<span class="why">' + esc(why) + '</span>' : '') + ev.map(e => '<span><b class="k-' + esc(e.kind) + '">' + esc(e.kind === 'guess' ? t('invent.status.guess') : e.kind === 'source' ? t('sk.ev.source') : t('fact.' + e.kind)) + '</b> ' + esc(e.what) + '</span>').join('') + '</span>';
export function diffHtml(d) {
  const side = d.refused ? ' refused' : d.better == null ? '' : d.better ? ' better' : ' worse';
  return '<div class="sk-diff' + (d.still ? ' still' : '') + side + '" data-rung="' + esc(d.rung) + '"' + (d.better == null ? '' : ' data-better="' + d.better + '"') + '><i>' + esc(rungName(d.rung)) + '</i><b>' + esc(d.b) + '</b>' +
    (d.bar && !d.still ? '<s class="sk-dbar" aria-hidden="true"><u style="width:' + Math.round(d.bar * 100) + '%"></u></s>' : '') + '<span>' + esc(d.word) + '</span>' +
    (d.sub && !d.refused ? '<small>' + esc(d.sub) + '</small>' : '') + (d.tag ? '<em>' + esc(d.tag) + '</em>' : '') + (d.ev || d.refused ? evHtml(d.ev || [], d.refused ? d.sub : '') : '') + '</div>';
}
