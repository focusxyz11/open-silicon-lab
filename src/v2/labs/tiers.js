/* Build up, not out (#482; src/engines/tiers.js): the lab of the challenge 'tiers', at the data centre's chip. A large
   model must run at a fixed pace on one chip's worth of logic. Stack tiers of it to shorten the wires, put the memory on
   the logic as a tier of its own, pump coolant between the tiers, or split the chip into chiplets side by side; the
   picture is the chip seen from the side, every tier coloured by how hot it runs, the cold plate on top. Won by the
   engine's met: enough operations per watt, under the temperature limit, with at least half the silicon good.
   On a phone: the same side view, and the three dials that win it (the chiplets stay on a desktop).
   Once the memory has been placed (on the logic or back beside it), a second picture (#1166): where memory sits, the
   placement curve (placeOf: the energy of a bit against the distance from the logic to its memory, the tier's point with
   its heat), beside the side view on a desktop and as a picture of its own in the sheet on a phone; and, on a desktop
   with chiplets, the link between them, a rung of the ladder (LINK_LADDER, linkOf). Every figure carries its mark.
   lab(L) gets the player's pieces and returns { draw, click, input }. What the player tried is kept in the view. */
import * as Z from '../../engines/tiers.js';
import { mark, statusMark } from '../fid.js';
import { needWords } from '../../core/i18n.js';

const n1 = v => v.toFixed(1), n0 = v => Math.round(v).toLocaleString('en'), n01 = v => (+(+v).toFixed(1)).toLocaleString('en');
const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches;

export default function lab(L) {
  const { S, ch, esc, t, head, reward, doneNote, win } = L, view = L.view;
  const set = () => view.tr || (view.tr = Object.assign({ link: 'interposer' }, Z.START));
  /* the engine's normal setting keeps the dials it knows; the link's rung is the lab's, kept beside them */
  const keep = o => Object.assign(Z.normal(o), { link: Z.linkOf(o.link).id });
  /* the guess's mark says its words from the pages' area */
  if (!view.trWords) { view.trWords = 1; needWords('pages').then(() => { view.trWords = 2; if (!L.el || L.el.isConnected) L.draw(); }); }
  const gauges = (ok, gs) => '<div class="goalbox' + (ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' + gs.map(g => '<div class="gauge' + (g.ok ? ' ok' : '') + '"><span class="gl">' + esc(g.l) + '</span><span class="gv">' + esc(g.v) + ' <span class="muted">' + esc(g.target) + '</span></span><span class="gbar"><span style="width:' + (Math.max(0, Math.min(1, g.f)) * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  const hintLine = met => met ? '' : view.hint ? '<p class="small hint">' + esc(t('tier.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
  const see = () => { if (Z.met(set())) win(); };

  /* the chip from the side: the cold plate on top, the tiers under it (the memory tier at the bottom), every tier as hot
     as the engine says, coolant between tiers when it is pumped, and chiplets side by side as columns */
  function figure(B, beside) {
    const W = 340, H = 210, X0 = 24, X1 = 234, top = 30, base = 178, m = B.T.length, k = B.s.chiplets, gap = k > 1 ? 6 : 0;
    /* the labels sit right of the widest slab (X1), in the room W leaves them; the footprint shrinks as the tiers rise: the stack is drawn as wide as one tier is, against the flat chip's width */
    const flatW = X1 - X0, w = flatW * Math.sqrt(B.footprint / Z.build(Z.START).footprint), cx = (X0 + X1) / 2, x0 = cx - w / 2;
    const th = Math.min(22, (base - top - 16) / m - (B.s.cool ? 4 : 2)), step = th + (B.s.cool ? 4 : 2);
    const heatOf = T => Math.max(0, Math.min(1, (T - Z.T_COOL) / (Z.T_MAX - Z.T_COOL)));
    let s = '<svg viewBox="0 22 ' + W + ' ' + (H - 22) + '" role="img" aria-label="' + esc(t('tier.aria', { n: B.s.tiers, hot: n0(B.hot), lim: Z.T_MAX })) + '">';
    /* the flat chip's outline, for scale */
    s += '<rect class="trflat" x="' + X0 + '" y="' + (base - 10) + '" width="' + flatW + '" height="10" rx="1"/><text class="ax" x="' + X0 + '" y="' + (base + 12) + '">' + esc(t('tier.flat')) + '</text>';
    /* the cold plate, and the board under it all */
    const yTop = base - m * step;
    s += '<rect class="trplate" x="' + (x0 - 8) + '" y="' + (yTop - 12) + '" width="' + (w + 16) + '" height="9" rx="2"/><text class="ax" x="' + (x0 + w + 12) + '" y="' + (yTop - 5) + '">' + esc(t('tier.plate')) + '</text>';
    for (let i = 0; i < m; i++) {
      const y = base - (i + 1) * step, mem = B.memTier && i === 0, hot = B.T[i] > Z.T_MAX, f = heatOf(B.T[i]), cols = mem ? 1 : k;
      const cw = (w - gap * (cols - 1)) / cols;
      for (let c = 0; c < cols; c++) s += '<rect class="trtier' + (mem ? ' mem' : '') + (hot ? ' over' : '') + '" x="' + (x0 + c * (cw + gap)).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + th.toFixed(1) + '" rx="1.5" style="--h:' + f.toFixed(3) + '"/>';
      if (B.s.cool && i < m - 1) s += '<line class="trcool" x1="' + x0.toFixed(1) + '" x2="' + (x0 + w).toFixed(1) + '" y1="' + (y - 2).toFixed(1) + '" y2="' + (y - 2).toFixed(1) + '"/>';
      s += '<text class="ax trt' + (hot ? ' over' : '') + '" x="' + (W - 6) + '" y="' + (y + th / 2 + 3.5).toFixed(1) + '" text-anchor="end">' + esc(t(mem ? 'tier.memT' : 'tier.tierT', { t: n0(B.T[i]) })) + '</text>';
    }
    /* the limit, said once */
    s += '</svg>';
    /* in HTML over the picture, so a long wording wraps instead of running past the figure */
    return '<figure class="trfig' + (beside ? ' trwith' : '') + '" data-f2="instrument"><p class="small muted trlimit">' + esc(t(phone() ? 'tier.limitP' : 'tier.limit', { t: Z.T_MAX })) + '</p>' +
      (beside ? '<div class="trpair">' + s + beside + '</div>' : s) + '<figcaption class="small muted">' + esc(t('tier.legend')) + '</figcaption></figure>';
  }
  /* where memory sits (#1166; tiers.js placeOf): the energy of a bit against the distance from the logic to its memory,
     a straight line from the array alone to the standard channel and on. Its named points: a tier on the logic (the
     array alone, a guess, in the logic's heat path: its rise as a second mark), Marvell's custom channel and the
     standard one (mem-channel; 7 pJ, hbm-pjbit). Yours is the warm dot, on the logic or beside it; its figures are
     placeOf's, said in the key under the picture with their marks */
  function curve(o, tag) {
    const W = 300, H = 176, X0 = 30, X1 = 288, Y0 = 140, Y1 = 16, far = Z.CHANNEL * 2, top = Z.placeOf(far).pj;
    const x = mm => X0 + (X1 - X0) * mm / far, y = pj => Y0 - (Y0 - Y1) * pj / top, f1 = v => v.toFixed(1);
    const tier = Z.placeOf(0), cus = Z.placeOf(Z.CUSTOM), std = Z.placeOf(Z.CHANNEL), you = Z.placeOf(o.memOn ? 0 : Z.CHANNEL), hot = n0((tier.over - 1) * 100);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('tier.place.aria', { mm: n01(you.mm), pj: n01(you.pj) })) + '">';
    /* the grid, the axes and their names */
    for (let p = 0; p <= top + 1e-9; p += top / 3) s += '<line class="trgrid" x1="' + X0 + '" x2="' + X1 + '" y1="' + f1(y(p)) + '" y2="' + f1(y(p)) + '"/><text class="ax" x="' + (X0 - 5) + '" y="' + f1(y(p) + 3.2) + '" text-anchor="end">' + esc(n01(p)) + '</text>';
    for (const mm of [0, Z.CUSTOM, Z.CHANNEL, far]) s += '<line class="trtick" x1="' + f1(x(mm)) + '" x2="' + f1(x(mm)) + '" y1="' + Y0 + '" y2="' + (Y0 + 4) + '"/><text class="ax" x="' + f1(x(mm)) + '" y="' + (Y0 + 14) + '" text-anchor="' + (mm === far ? 'end' : 'middle') + '">' + esc(n01(mm)) + '</text>';
    s += '<text class="ax" x="' + X1 + '" y="' + (Y0 + 30) + '" text-anchor="end">' + esc(t('tier.place.x')) + '</text><text class="ax" x="' + (X0 + 3) + '" y="' + (Y1 - 6) + '">' + esc(t('tier.place.y')) + '</text>';
    s += '<line class="trline" x1="' + f1(x(0)) + '" y1="' + f1(y(tier.pj)) + '" x2="' + f1(x(far)) + '" y2="' + f1(y(top)) + '"/>';
    /* yours, under the named point it sits on */
    s += '<circle class="trdot" cx="' + f1(x(you.mm)) + '" cy="' + f1(y(you.pj)) + '" r="7.5" data-tr-dot="' + you.mm + '" data-tr-pj="' + you.pj + '" data-tr-over="' + you.over.toFixed(3) + '"/>';
    /* the named points: the tier (its heat as a second mark above it), the custom channel, the standard one */
    const tx = x(0), ty = y(tier.pj);
    s += '<line class="trhotL" x1="' + f1(tx) + '" x2="' + f1(tx) + '" y1="' + f1(ty - 6) + '" y2="' + f1(ty - 24) + '"/><path class="trhot" d="M' + f1(tx - 4) + ' ' + f1(ty - 24) + 'l4 -7l4 7z"/><text class="ax trhotT" x="' + f1(tx + 7) + '" y="' + f1(ty - 25) + '">' + esc(t('tier.place.hotS', { v: hot })) + '</text>';
    s += '<circle class="trpt" cx="' + f1(tx) + '" cy="' + f1(ty) + '" r="3.2"/><text class="ax trn" x="' + f1(tx + 7) + '" y="' + f1(ty + 13) + '">' + esc(t('tier.place.tierS')) + '</text>';
    s += '<circle class="trpt" cx="' + f1(x(Z.CUSTOM)) + '" cy="' + f1(y(cus.pj)) + '" r="3.2"/><text class="ax trn" x="' + f1(x(Z.CUSTOM) + 7) + '" y="' + f1(y(cus.pj) + 13) + '">' + esc(t('tier.place.customS')) + '</text>';
    s += '<circle class="trpt" cx="' + f1(x(Z.CHANNEL)) + '" cy="' + f1(y(std.pj)) + '" r="3.2"/><text class="ax trn" x="' + f1(x(Z.CHANNEL) + 7) + '" y="' + f1(y(std.pj) + 13) + '">' + esc(t('tier.place.stdS')) + '</text>';
    s += '</svg>';
    /* the key: yours, then each named point with the marks of what it rests on */
    const F = Z.FACTS, fig = id => mark({ f: 'figures', fact: id }, { cls: 'trm' });
    const key = [
      ['you', esc(t(o.memOn ? 'tier.place.youOn' : 'tier.place.youBeside', { mm: n01(you.mm), pj: n01(you.pj), v: hot }))],
      ['pt', esc(t('tier.place.tier', { pj: n01(tier.pj), v: hot })) + ' ' + statusMark('guess') + mark({ f: 'computed', by: 'tiers' }, { cls: 'trm' })],
      ['pt', esc(t('tier.place.custom', { mm: n01(Z.CUSTOM), pj: n01(cus.pj) })) + ' ' + fig(F.channel)],
      ['pt', esc(t('tier.place.std', { mm: n01(Z.CHANNEL), pj: n01(std.pj) })) + ' ' + fig(F.channel) + fig(F.beside)]];
    return '<' + tag + ' class="trcurve"><p class="small trck"><b>' + esc(t('tier.place.k')) + '</b></p>' + s +
      '<ul class="small trkey">' + key.map(([k, h]) => '<li class="' + k + '"><i></i><span>' + h + '</span></li>').join('') + '</ul></' + tag + '>';
  }
  const seg = (key, opts, cur, label, name = String, cls = '') => '<div class="trdial' + cls + '"><span class="lab"><b>' + esc(label) + '</b></span><div class="seg" role="group" aria-label="' + esc(label) + '">' + opts.map(v => '<button type="button" data-tr="' + key + ':' + v + '" aria-pressed="' + (v === cur) + '">' + esc(name(v)) + '</button>').join('') + '</div></div>';
  const tog = (key, on, label) => '<label class="trtog"><input type="checkbox" data-tr-tog="' + key + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>';

  function bench() {
    const o = set(), B = Z.build(o), met = Z.met(o), ok = met || !!S.done[ch.id], why = Z.whyNot(o), ph = phone();
    /* the second picture waits until the memory has been placed, so the challenge comes first */
    const placed = !!(view.trPlaced || S.done[ch.id]);
    let h = head() + '<p class="small trintro">' + esc(t('tier.intro')) + '</p>';
    h += gauges(ok, [
      { l: t('tier.g.eff'), ok: B.topsPerW >= Z.GOAL.topsPerW, v: t('tier.tops', { v: B.topsPerW.toFixed(2) }), target: t('tier.t.eff', { v: Z.GOAL.topsPerW }), f: B.topsPerW / Z.GOAL.topsPerW },
      { l: t('tier.g.hot'), ok: B.ok, v: t('tier.deg', { v: n0(B.hot) }), target: t('tier.t.hot', { v: Z.T_MAX }), f: B.ok ? 1 : Z.T_MAX / B.hot },
      { l: t('tier.g.good'), ok: B.good >= Z.GOAL.good, v: t('tier.pct', { v: n0(B.good * 100) }), target: t('tier.t.good', { v: n0(Z.GOAL.good * 100) }), f: B.good / Z.GOAL.good }]);
    h += figure(B, placed && !ph ? curve(o, 'div') : '');
    h += '<p class="small trsay ' + (met ? 'good' : why === 'hot' ? 'bad' : '') + '">' + esc(t('tier.why.' + (why || 'met'), { t: n0(B.hot), lim: Z.T_MAX })) + '</p>';
    h += seg('tiers', Z.TIERS, o.tiers, t('tier.set.tiers')) + '<div class="trtogs">' + tog('memOn', o.memOn, t('tier.set.mem')) + tog('cool', o.cool, t('tier.set.cool')) + '</div>';
    if (!ph) h += seg('chiplets', Z.CHIPLETS, o.chiplets, t('tier.set.chiplets'));
    /* the chiplets' link, a rung of the ladder (#698): its pJ a bit and the links' share of an operation, or, for a rung no
       source gives a pJ a bit for, the interposer's figure kept and said */
    if (!ph && placed && o.chiplets > 1) {
      const Lk = Z.linkOf(o.link), E = B.E, keeps = Lk.pj == null, pj = keeps ? Z.linkOf('interposer') : Lk, share = n01(E.link / E.total * 100);
      h += seg('link', Z.LINK_LADDER, Lk.id, t('tier.set.link'), v => t('tier.link.' + v), ' trlink');
      h += '<p class="small trlinksay' + (keeps ? ' nopj' : '') + '" data-tr-link="' + E.link.toFixed(5) + '" data-tr-linkid="' + Lk.id + '">' + esc(t(keeps ? 'tier.link.nopj' : 'tier.link.say', { pj: pj.pj, share })) + ' ' +
        mark({ f: 'figures', fact: pj.fact }) + (keeps && Lk.fact ? mark({ f: 'figures', fact: Lk.fact }) : '') + '</p>';
    }
    if (placed && ph) h += curve(o, 'figure');
    /* where the energy of one operation goes, and what the stack does to the wires and the footprint (a desktop's) */
    if (!ph) {
      const E = B.E, parts = [['op', E.op], ['wire', E.wire], ['mem', E.mem], ['link', E.link]], tot = E.total;
      h += '<div class="trbar" role="img" aria-label="' + esc(t('tier.bar.aria', { pj: E.total.toFixed(2) })) + '">' + parts.map(([k, v]) => '<span class="' + k + '" style="flex:' + Math.max(0.001, v / tot).toFixed(3) + '" title="' + esc(t('tier.e.' + k) + ' ' + v.toFixed(2)) + '"></span>').join('') + '</div>';
      h += '<div class="trread">' + [['e', t('tier.pj', { v: E.total.toFixed(2) })], ['w', t('tier.watt', { v: n0(B.watts) })], ['wire', t('tier.x', { v: B.wire.toFixed(2) })], ['fp', t('tier.mm2', { v: n0(B.footprint) })], ['dens', t('tier.wcm', { v: n1(B.density * 100) })]]
        .map(([k, v]) => '<span><span class="small muted">' + esc(t('tier.r.' + k)) + '</span><b class="mono">' + esc(v) + '</b></span>').join('') + '</div>';
      h += '<p class="small muted trparts">' + parts.map(([k]) => '<i class="' + k + '"></i>' + esc(t('tier.e.' + k))).join(' ') + '</p>';
    }
    h += hintLine(ok);
    if (S.done[ch.id]) h += '<p class="small good">' + esc(t('tier.done')) + '</p>';
    return h + '<p class="small muted">' + esc(t('tier.note')) + '</p>' + doneNote() + reward();
  }

  return {
    draw: bench,
    click(e) {
      const q = s => e.target.closest(s);
      if (q('[data-hint]')) { view.hint = true; L.draw(); return true; }
      const b = q('[data-tr]'); if (!b) return false;
      const [k, v] = b.dataset.tr.split(':'), o = set(); o[k] = k === 'link' ? v : +v; view.tr = keep(o); see(); L.draw(); return true;
    },
    input(e) {
      const c = e.target.closest && e.target.closest('[data-tr-tog]'); if (!c) return false;
      const o = set(); o[c.dataset.trTog] = c.checked; if (c.dataset.trTog === 'memOn') view.trPlaced = true; view.tr = keep(o); see(); L.draw(); return true;
    }
  };
}
