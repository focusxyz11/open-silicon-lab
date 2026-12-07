/* The level view (#876, #/level/<thing>/<level>/<part>, docs/ONE-WORLD.md §4): the cells of the grid no other view
   draws yet. For the transistor: Principle (an energy hill, no chip), Intuition's model and what you set there (a toy,
   larger than life, #1009), Exact (SkyWater's 130 nm kit, run ahead in ngspice) and Ensemble (a chip's worth of copies,
   the worst deciding). Intuition's other parts and Engineering live where they were (the dive's switch, Invent a
   transistor) and the level strip and the parts lead there.

   One level is one view, one goal, one judge: the object stays in the middle and the level strip on it; the side
   holds the five parts (the part you hold is in the address), what you set, and the readouts at the level's fidelity.
   What you set carries between the levels that share it (the temperature, the size), each at its own fidelity: Exact
   snaps to the runs it has. Engines compute (src/engines/switch.js swingLimit; src/engines/levelmodel.js), this only
   draws.
   createLevels(el, o) -> { show(thing, level, part), hide() }; o: { still, facts() (a promise of facts.json's facts
   by id), data() (a promise of ./sky130.json) }. */
import { esc } from '../../core/esc.js';
import { t, fmtNum } from '../../core/i18n.js';
import { LEVELS, PARTS, NEAR, levelAddress } from '../../data/levels.js';
import { GRID as GRID_FID } from '../../data/fidelity.js';
import { mark } from '../fid.js';
import { stripHtml, hrefOf } from '../levelstrip.js';
import { climb, cellOf } from '../../engines/levels.js';
import { swingLimit } from '../../engines/switch.js';
import { specOf } from '../../engines/switch.js';
import { keptSwitch } from '../kept.js';
import * as M from '../../engines/levelmodel.js';

const VW = 800, VH = 460;
const svg = (body, label) => '<svg class="lvsvg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>';
const tx = (x, y, s, cls = 'lvl', a = '') => '<text x="' + x + '" y="' + y + '" class="' + cls + '"' + (a ? ' ' + a : '') + '>' + esc(s) + '</text>';
const END = 'text-anchor="end"', MID = 'text-anchor="middle"';
const n = (v, d = 0) => fmtNum(+v, { maximumFractionDigits: d, minimumFractionDigits: d });
const sig = (v, s = 3) => fmtNum(+(+v).toPrecision(s));
const sup = k => String(k).replace('-', '−');
const tenTo = k => '10<tspan class="lvexp" dy="-0.45em" font-size="72%">' + sup(k) + '</tspan>';
const K0 = 273.15;

/* ================= Principle: a barrier the gate lowers ================= */
const PX = 330;   /* px per eV */
const hill = vg => { const top = 300 - Math.max(0, M.BARRIER - vg) * PX;
  return { top, d: 'M60 300 L290 300 C340 300 350 ' + top + ' 400 ' + top + ' C450 ' + top + ' 460 360 510 360 L740 360' }; };
const seas = '<path d="M60 300 L290 300 L290 336 L60 336Z" class="lvsea"/><path d="M510 360 L740 360 L740 396 L510 396Z" class="lvsea"/>';
/* electrons by their energy: a few hundred dots, as many at each height as heat gives (Boltzmann), the ones over the
   top crossing; a picture of the closed form, its count exact in the readout beside it */
function crowd(P) {
  const kT = P.r.kT, top = 300 - P.r.top * PX; let s = '';
  for (let i = 0; i < 90; i++) {
    const u = ((i * 0.618034) % 1) * 0.999 + 0.0005, e = -kT * Math.log(u) * 4.2, y = 296 - e * PX, x = 70 + ((i * 37) % 210);
    if (y > top) s += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="4" class="lvel"/>';
    else s += '<circle cx="' + (520 + ((i * 53) % 200)) + '" cy="' + (352 - ((i * 7) % 3) * 9) + '" r="4" class="lvel on"/>';
  }
  return s;
}
const PR = {
  looks: P => { const h = hill(P.vg); return svg(seas + '<path d="' + h.d + '" class="lvink thick"/>' + crowd(P) +
    tx(70, 362, t('fid.grid.tr.pr.wait')) + tx(520, 420, t('fid.grid.tr.pr.go')) + tx(400, h.top - 16, t('fid.grid.tr.pr.barrier'), 'lvl acc', MID) +
    '<line x1="30" x2="30" y1="420" y2="80" class="lvink arrow"/>' + tx(40, 92, t('fid.grid.tr.pr.energy')), t('fid.grid.tr.pr.looks.alt')); },
  concept: P => { const h0 = hill(0), h = hill(P.vg); return svg(seas + '<path d="' + h0.d + '" class="lvink dash"/><path d="' + h.d + '" class="lvacc thick"/>' +
    (P.vg > 0.02 ? '<line x1="400" x2="400" y1="' + (h0.top + 4) + '" y2="' + (h.top - 6) + '" class="lvacc arrow" transform="rotate(180 400 ' + ((h0.top + h.top) / 2) + ')"/>' : '') +
    tx(414, (h0.top + h.top) / 2 + 5, t('fid.grid.tr.pr.lower', { v: n(P.vg, 2) }), 'lvl acc') + tx(60, 420, t('fid.grid.tr.pr.dashed'), 'lvl mut'), t('fid.grid.tr.pr.concept.alt')); },
  mechanism: P => { const h = hill(P.vg), step = P.r.S / 1000 * PX; let lad = '';
    for (let y = 300 - step, k = 0; y > h.top - 0.5 && k < 14; y -= step, k++) lad += '<line x1="372" x2="428" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="lvtick"/>';
    return svg(seas + '<path d="' + h.d + '" class="lvink thick"/>' + lad + crowd(P) +
      tx(440, h.top - 18, t('fid.grid.tr.pr.step', { s: n(P.r.S, 1) }), 'lvl acc') + tx(60, 430, t('fid.grid.tr.pr.drawn'), 'lvl mut'), t('fid.grid.tr.pr.mechanism.alt')); },
  model: P => { const x0 = 100, x1 = 740, y0 = 400, y1 = 60, dmax = 0.6 * 1000 / P.r.S, X = v => x0 + (x1 - x0) * v / 0.6, Y = d => y0 - (y0 - y1) * d / dmax;
    let g = ''; for (let d = 0; d <= dmax + 1e-9; d += 2) g += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(d) + '" y2="' + Y(d) + '" class="lvgrid"/><text x="' + (x0 - 10) + '" y="' + (Y(d) + 5) + '" class="lvl" ' + END + '>' + tenTo(d) + '</text>';
    for (let v = 0; v <= 0.6001; v += 0.1) g += tx(X(v), y0 + 22, n(v, 1), 'lvl', MID);
    return svg(g + '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y0 + '" y2="' + y0 + '" class="lvink"/><line x1="' + x0 + '" x2="' + x0 + '" y1="' + y0 + '" y2="' + y1 + '" class="lvink"/>' +
      '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(0.6) + '" y2="' + Y(dmax) + '" class="lvacc thick"/><circle cx="' + X(P.vg) + '" cy="' + Y(P.r.decades) + '" r="8" class="lvdot"/>' +
      tx(x1, y0 + 46, t('fid.grid.tr.pr.axv'), 'lvl', END) + tx(x0 + 8, y1 - 14, t('fid.grid.tr.pr.axi')) + tx(x1 - 10, Y(dmax) + 36, t('fid.grid.tr.pr.law', { s: n(P.r.S, 1) }), 'lvl big', END), t('fid.grid.tr.pr.model.alt')); }
};
PR.set = PR.model;

/* ================= Intuition: a toy, larger than life ================= */
/* every number it shows is rough: said with ~, never fed to another level */
const ro = (v, d = 1) => '~' + n(v, d), rx = v => '~×' + sig(v, 2);
const INX = { x0: 96, x1: 600, y0: 400, y1: 50, lo: -9, hi: 1 };
const inX = v => INX.x0 + (INX.x1 - INX.x0) * v / M.TOY_RANGE.V[1], inY = l => INX.y0 - (INX.y0 - INX.y1) * (Math.min(INX.hi, Math.max(INX.lo, l)) - INX.lo) / (INX.hi - INX.lo);
const inPath = (r, V) => r.curve.map((l, i) => (i ? 'L' : 'M') + inX(V * i / 40).toFixed(1) + ' ' + inY(l).toFixed(1)).join('');
const INT = {
  /* the cross-section, larger than life: source and drain, the gate over a channel as long as you set; under it the
     hill along the channel, off (the gate at 0 V) and on, the drain's side pulled down; a thin hill gone through */
  set: (r, I) => {
    const cx = 400, l = 30 + 9 * I.toyL, a = cx - l / 2, b = cx + l / 2, PE = 360, y0 = 390, yd = y0 + 40 * I.toyV;
    const peak = a + l * (0.5 - 0.3 * (1 - r.grip)), hillD = top => { const yt = y0 - top * PE;
      return 'M60 ' + y0 + ' L' + a + ' ' + y0 + ' C' + (a + (peak - a) * 0.6) + ' ' + y0 + ' ' + (a + (peak - a) * 0.4) + ' ' + yt.toFixed(1) + ' ' + peak.toFixed(1) + ' ' + yt.toFixed(1) +
        ' C' + (peak + (b - peak) * 0.5).toFixed(1) + ' ' + yt.toFixed(1) + ' ' + (peak + (b - peak) * 0.5).toFixed(1) + ' ' + yd.toFixed(1) + ' ' + b + ' ' + yd.toFixed(1) + ' L740 ' + yd.toFixed(1); };
    const onTop = Math.max(0, r.top - r.grip * I.toyV), yOff = y0 - r.top * PE;
    let g = '<rect x="60" y="104" width="680" height="66" rx="6" class="lvcanvas"/>' +
      '<rect x="70" y="104" width="' + (a - 70) + '" height="42" rx="6" class="lvdiff"/><rect x="' + b + '" y="104" width="' + (730 - b) + '" height="42" rx="6" class="lvdiff"/>' +
      '<rect x="' + a + '" y="54" width="' + l + '" height="44" rx="4" class="lvpoly"/>' +
      tx((70 + a) / 2, 131, t('fid.grid.tr.in.src'), 'lvl', MID) + tx((b + 730) / 2, 131, t('fid.grid.tr.in.drn'), 'lvl', MID) + tx(cx, 44, t('fid.grid.tr.in.gate'), 'lvl', MID) +
      '<line x1="' + a + '" x2="' + b + '" y1="186" y2="186" class="lvdim"/>' + tx(cx, 206, t('fid.grid.tr.in.L', { l: n(I.toyL) }), 'lvl mono', MID);
    g += '<path d="M60 ' + y0 + ' L' + a + ' ' + y0 + ' L' + a + ' ' + (y0 + 20) + ' L60 ' + (y0 + 20) + 'Z" class="lvsea"/><path d="M' + b + ' ' + yd + ' L740 ' + yd + ' L740 ' + (yd + 20) + ' L' + b + ' ' + (yd + 20) + 'Z" class="lvsea"/>';
    g += '<path d="' + hillD(r.top) + '" class="lvink thick"/><path d="' + hillD(onTop) + '" class="lvacc thick dash"/>';
    for (let i = 0; i < 9; i++) g += '<circle cx="' + (80 + ((i * 41) % (Math.max(40, a - 100)))) + '" cy="' + (y0 - 6 - (i % 3) * 7) + '" r="4" class="lvel"/>';
    g += tx(peak, yOff - 12, t('fid.grid.tr.in.off'), 'lvl', MID) + tx(66, y0 + 46, t('fid.grid.tr.in.on', { v: n(I.toyV, 2) }), 'lvl acc');
    if (r.pull > 0.01) g += tx(740, yd - 14, t('fid.grid.tr.in.pull', { v: ro(r.pull, 2) }), 'lvl mut', END);
    if (r.tunnels) { const yt = y0 - Math.min(r.top, r.hill) * PE * 0.5; g += '<line x1="' + (a - 10) + '" x2="' + (b + 10) + '" y1="' + yt.toFixed(1) + '" y2="' + yt.toFixed(1) + '" class="lvbad dash"/>' + tx(b + 14, yOff + 26, t('fid.grid.tr.in.tunnel'), 'lvl bad'); }
    return svg(g + '<line x1="30" x2="30" y1="440" y2="262" class="lvink"/>' + tx(40, 276, t('fid.grid.tr.pr.energy')) + tx(60, 18, t('fid.grid.tr.in.rough'), 'lvl mut'), t('fid.grid.tr.in.set.alt'));
  },
  /* the toy's curve: the current against the gate's voltage, yours beside where you began, the tenfolds between off
     and on as a bracket */
  model: (r, I) => {
    const ref = M.intuition(M.TOY.ref.V, M.TOY.ref.L), xe = inX(I.toyV);
    let g = '';
    for (let k = INX.lo; k <= INX.hi; k += 2) g += '<line x1="' + INX.x0 + '" x2="' + INX.x1 + '" y1="' + inY(k) + '" y2="' + inY(k) + '" class="lvgrid"/><text x="' + (INX.x0 - 10) + '" y="' + (inY(k) + 5) + '" class="lvl" ' + END + '>' + tenTo(k) + '</text>';
    for (let v = 0; v <= M.TOY_RANGE.V[1] + 1e-9; v += 0.2) g += tx(inX(v), INX.y0 + 22, n(v, 1), 'lvl', MID);
    g += '<line x1="' + INX.x0 + '" x2="' + INX.x1 + '" y1="' + INX.y0 + '" y2="' + INX.y0 + '" class="lvink"/><line x1="' + INX.x0 + '" x2="' + INX.x0 + '" y1="' + INX.y0 + '" y2="' + INX.y1 + '" class="lvink"/>';
    g += '<path d="' + inPath(ref, M.TOY.ref.V) + '" class="lvink dash"/><path d="' + inPath(r, I.toyV) + '" class="lvacc thick"/>';
    g += '<line x1="' + (xe + 18) + '" x2="' + (xe + 18) + '" y1="' + inY(r.logOff) + '" y2="' + inY(r.logOn) + '" class="lvink"/>' +
      '<line x1="' + (xe + 12) + '" x2="' + (xe + 24) + '" y1="' + inY(r.logOff) + '" y2="' + inY(r.logOff) + '" class="lvink"/><line x1="' + (xe + 12) + '" x2="' + (xe + 24) + '" y1="' + inY(r.logOn) + '" y2="' + inY(r.logOn) + '" class="lvink"/>' +
      (xe > 540 ? tx(xe - 10, (inY(r.logOff) + inY(r.logOn)) / 2 + 40, t('fid.grid.tr.in.tens', { n: ro(r.tens) }), 'lvl big', END) : tx(xe + 30, (inY(r.logOff) + inY(r.logOn)) / 2 + 6, t('fid.grid.tr.in.tens', { n: ro(r.tens) }), 'lvl big')) +
      '<circle cx="' + inX(0) + '" cy="' + inY(r.logOff) + '" r="7" class="lvdot"/><circle cx="' + xe + '" cy="' + inY(r.logOn) + '" r="7" class="lvdot"/>';
    g += '<line x1="440" x2="470" y1="22" y2="22" class="lvacc thick"/>' + tx(478, 28, t('fid.grid.tr.in.yours')) + '<line x1="560" x2="590" y1="22" y2="22" class="lvink dash"/>' + tx(598, 28, t('fid.grid.tr.in.start'));
    return svg(g + tx(INX.x1, INX.y0 + 46, t('fid.grid.tr.in.axv'), 'lvl', END) + tx(INX.x0 + 8, INX.y1 - 16, t('fid.grid.tr.in.axi')), t('fid.grid.tr.in.model.alt'));
  }
};

/* ================= Exact: a tool's canvas ================= */
const EX = { x0: 96, x1: 600, y0: 400, y1: 40, lo: -12, hi: -2 };
const exX = (D, v) => EX.x0 + (EX.x1 - EX.x0) * v / D.vg[D.vg.length - 1], exY = l => EX.y0 - (EX.y0 - EX.y1) * (Math.min(EX.hi, Math.max(EX.lo, l)) - EX.lo) / (EX.hi - EX.lo);
function exFrame(D) {
  let g = '<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>';
  for (let l = EX.lo; l <= EX.hi; l += 2) g += '<line x1="' + EX.x0 + '" x2="' + EX.x1 + '" y1="' + exY(l) + '" y2="' + exY(l) + '" class="lvgrid"/><text x="' + (EX.x0 - 8) + '" y="' + (exY(l) + 4) + '" class="lvl mono" ' + END + '>' + tenTo(l) + '</text>';
  for (let v = 0; v <= 1.8001; v += 0.3) g += tx(exX(D, v), EX.y0 + 20, n(v, 1), 'lvl mono', MID);
  return g + '<line x1="' + EX.x0 + '" x2="' + EX.x1 + '" y1="' + EX.y0 + '" y2="' + EX.y0 + '" class="lvink"/><line x1="' + EX.x0 + '" x2="' + EX.x0 + '" y1="' + EX.y0 + '" y2="' + EX.y1 + '" class="lvink"/>' +
    tx(EX.x1, EX.y0 + 44, t('fid.grid.tr.ex.axv'), 'lvl mono', END) + tx(EX.x0 + 8, EX.y1 - 12, t('fid.grid.tr.ex.axi'), 'lvl mono');
}
/* the curve in amps per µm of width */
const exPath = (D, X) => X.curve.map((l, i) => (i ? 'L' : 'M') + exX(D, D.vg[i]).toFixed(1) + ' ' + exY(l - Math.log10(X.w)).toFixed(1)).join('');
const exRun = (D, E, c) => Object.assign(M.exactOf(D, c || E.corner, E.T, E.W, E.L), { w: E.W });
function exSide(X, x = 630) {
  const row = (y, k, v) => tx(x, y, t(k), 'lvl mut') + tx(x, y + 22, v, 'lvl mono big');
  return '<g class="lvsideg">' + row(70, 'fid.grid.tr.ex.on', sig(X.ion * 1e6) + ' µA/µm') + row(136, 'fid.grid.tr.ex.off', sig(X.ioff * 1e12) + ' pA/µm') +
    row(202, 'fid.grid.tr.ex.vt', n(X.vt, 3) + ' V') + row(268, 'fid.grid.tr.ex.ss', n(X.ss, 1) + ' mV') + '</g>';
}
const EXD = {
  /* the gate seen from above, to scale: the channel W wide and L long; nothing else of the layout is claimed here */
  looks: (D, E) => { const s = Math.min(520 / (E.L + 1.2), 330 / (E.W + 0.6)), cx = 330, cy = 230, w = E.W * s, l = E.L * s, dx = (E.L + 1.0) * s;
    return svg('<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>' +
      '<rect x="' + (cx - dx / 2) + '" y="' + (cy - w / 2) + '" width="' + dx + '" height="' + w + '" class="lvdiff"/>' +
      '<rect x="' + (cx - l / 2) + '" y="' + (cy - w / 2 - 0.18 * s) + '" width="' + l + '" height="' + (w + 0.36 * s) + '" class="lvpoly"/>' +
      '<line x1="' + (cx - l / 2) + '" x2="' + (cx + l / 2) + '" y1="' + (cy + w / 2 + 0.3 * s) + '" y2="' + (cy + w / 2 + 0.3 * s) + '" class="lvdim"/>' +
      tx(cx, cy + w / 2 + 0.3 * s + 20, t('fid.grid.tr.ex.L', { l: n(E.L, 2) }), 'lvl mono', MID) +
      '<line x1="' + (cx + dx / 2 + 16) + '" x2="' + (cx + dx / 2 + 16) + '" y1="' + (cy - w / 2) + '" y2="' + (cy + w / 2) + '" class="lvdim"/>' +
      tx(cx + dx / 2 + 26, cy + 5, t('fid.grid.tr.ex.W', { w: n(E.W, 2) }), 'lvl mono') +
      tx(cx - dx / 2, cy - w / 2 - 0.18 * s - 14, t('fid.grid.tr.ex.diff'), 'lvl mono diffk') + tx(cx + l / 2 + 6, cy - w / 2 - 0.18 * s + 4, t('fid.grid.tr.ex.poly'), 'lvl mono polyk') +
      tx(24, 440, t('fid.grid.tr.ex.scale'), 'lvl mut'), t('fid.grid.tr.ex.looks.alt')); },
  /* the factory's spread: five corners of the same transistor */
  concept: (D, E) => { let g = exFrame(D); const C = D.corners.map(c => exRun(D, E, c));
    C.forEach((X, i) => { g += '<path d="' + exPath(D, X) + '" class="lvcurve c' + i + (X.key.startsWith(E.corner + '|') ? ' on' : '') + '"/>'; });
    C.forEach((X, i) => { g += tx(630, 80 + i * 34, t('fid.grid.tr.ex.cornerS.' + D.corners[i]), 'lvl mono c' + i) + tx(790, 80 + i * 34, sig(X.ion * 1e6) + ' µA', 'lvl mono', END); });
    return svg(g + tx(630, 268, t('fid.grid.tr.ex.cornersK'), 'lvl mut'), t('fid.grid.tr.ex.concept.alt')); },
  /* what the tool computes: the threshold where the current reaches 100 nA × W/L, the swing below it */
  mechanism: (D, E) => { const X = exRun(D, E), icc = Math.log10(1e-7 / E.L), lim = swingLimit(E.T + K0) / 1000;
    let g = exFrame(D) + '<path d="' + exPath(D, X) + '" class="lvcurve on"/>';
    g += '<line x1="' + EX.x0 + '" x2="' + EX.x1 + '" y1="' + exY(icc) + '" y2="' + exY(icc) + '" class="lvdim"/>' + tx(EX.x0 + 6, exY(icc) - 6, t('fid.grid.tr.ex.icc'), 'lvl mono');
    g += '<line x1="' + exX(D, X.vt) + '" x2="' + exX(D, X.vt) + '" y1="' + EX.y0 + '" y2="' + exY(icc) + '" class="lvdim"/>';
    /* the floor beside it: Principle's line at the same temperature, through the same point */
    const v0 = X.vt - 0.3, l0 = icc - 0.3 / lim; g += '<line x1="' + exX(D, v0) + '" y1="' + exY(l0) + '" x2="' + exX(D, X.vt) + '" y2="' + exY(icc) + '" class="lvacc dash"/>' + tx(exX(D, v0) - 6, exY(l0) + 4, t('fid.grid.tr.ex.floor', { s: n(lim * 1000, 1) }), 'lvl acc', END);
    return svg(g + exSide(X), t('fid.grid.tr.ex.mechanism.alt')); },
  model: (D, E) => { const X = exRun(D, E); return svg(exFrame(D) + '<path d="' + exPath(D, X) + '" class="lvcurve on"/>' + exSide(X), t('fid.grid.tr.ex.model.alt')); }
};
EXD.set = EXD.model;

/* ================= Ensemble: many copies, the worst decides ================= */
function chipsGrid(R, years, x0, y0, cell, cols) {
  let g = ''; R.chips.forEach((c, i) => { const k = c.fail === 0 ? 'dead' : c.fail !== null && c.fail <= years ? 'worn' : 'ok';
    g += '<rect x="' + (x0 + (i % cols) * cell) + '" y="' + (y0 + Math.floor(i / cols) * cell) + '" width="' + (cell - 3) + '" height="' + (cell - 3) + '" rx="2" class="lvchip ' + k + '"/>'; });
  return g;
}
const ensRead = (R, E) => tx(560, 90, t('fid.grid.tr.en.alive'), 'lvl mut') + tx(560, 124, t('fid.grid.tr.en.aliveV', { n: n(R.alive * 100) }), 'lvl big') +
  tx(560, 170, t('fid.grid.tr.en.deadK'), 'lvl mut') + tx(560, 196, t('fid.grid.tr.en.deadV', { n: n(R.dead * 100) }), 'lvl mono') +
  tx(560, 236, t('fid.grid.tr.en.wornK', { y: n(E.years) }), 'lvl mut') + tx(560, 262, t('fid.grid.tr.en.wornV', { n: n((R.failed - R.dead) * 100) }), 'lvl mono') +
  '<rect x="560" y="300" width="14" height="14" rx="2" class="lvchip ok"/>' + tx(582, 312, t('fid.grid.tr.en.kOk')) +
  '<rect x="560" y="326" width="14" height="14" rx="2" class="lvchip worn"/>' + tx(582, 338, t('fid.grid.tr.en.kWorn')) +
  '<rect x="560" y="352" width="14" height="14" rx="2" class="lvchip dead"/>' + tx(582, 364, t('fid.grid.tr.en.kDead'));
const ENS = {
  looks: (D, E, R) => svg(chipsGrid(R, E.years, 60, 50, 28, 16) + ensRead(R, E), t('fid.grid.tr.en.looks.alt')),
  /* the threshold of one chip's copies, a bell; the worst of N sits zN spreads out; the copy works below the limit */
  concept: (D, E, R) => { const x0 = 70, x1 = 740, y0 = 380, lo = R.vt - 7 * R.sigma - 0.05, hi = Math.max(R.limit, R.vt + 7 * R.sigma) + 0.05, X = v => x0 + (x1 - x0) * (v - lo) / (hi - lo);
    let d = ''; for (let i = 0; i <= 120; i++) { const v = lo + (hi - lo) * i / 120, z = (v - R.vt) / R.sigma; d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + (y0 - 260 * Math.exp(-z * z / 2)).toFixed(1); }
    const w = R.vt + R.sigma * R.zN;
    return svg('<path d="' + d + '" class="lvacc thick fillb"/><line x1="' + x0 + '" x2="' + x1 + '" y1="' + y0 + '" y2="' + y0 + '" class="lvink"/>' +
      '<line x1="' + X(R.limit) + '" x2="' + X(R.limit) + '" y1="' + (y0 + 10) + '" y2="70" class="lvbad"/>' + tx(X(R.limit) - 8, 64, t('fid.grid.tr.en.limit', { v: n(R.limit, 3) }), 'lvl bad', END) +
      '<line x1="' + X(w) + '" x2="' + X(w) + '" y1="' + y0 + '" y2="' + (y0 - 60) + '" class="lvink"/><circle cx="' + X(w) + '" cy="' + (y0 - 60) + '" r="6" class="lvdot"/>' +
      tx(X(w) + 10, y0 - 66, t('fid.grid.tr.en.worst', { z: n(R.zN, 1) }), 'lvl') + tx(X(R.vt), y0 + 24, t('fid.grid.tr.en.mid', { v: n(R.vt, 3) }), 'lvl mono', MID) +
      tx(x1, y0 + 50, t('fid.grid.tr.en.axv'), 'lvl', END), t('fid.grid.tr.en.concept.alt')); },
  /* wear: each chip's worst copy drifts up as the years pass, a guess in size (dotted), until it meets the limit */
  mechanism: (D, E, R) => { const x0 = 90, x1 = 740, y0 = 390, y1 = 60, Ymax = 20, X = y => x0 + (x1 - x0) * y / Ymax, lo = R.vt - 0.06, hi = R.limit + 0.04, Y = v => y0 - (y0 - y1) * (v - lo) / (hi - lo);
    let g = '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y0 + '" y2="' + y0 + '" class="lvink"/><line x1="' + x0 + '" x2="' + x0 + '" y1="' + y0 + '" y2="' + y1 + '" class="lvink"/>';
    for (let y = 0; y <= Ymax; y += 5) g += tx(X(y), y0 + 22, n(y), 'lvl', MID);
    g += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(R.limit) + '" y2="' + Y(R.limit) + '" class="lvbad"/>' + tx(x1, Y(R.limit) - 8, t('fid.grid.tr.en.limitK'), 'lvl bad', END);
    R.chips.slice(0, 40).forEach(c => { let d = ''; for (let i = 0; i <= 40; i++) { const y = Ymax * i / 40; d += (i ? 'L' : 'M') + X(y).toFixed(1) + ' ' + Y(Math.min(hi, c.worst + E.wear / 1000 * Math.pow(y / 10, M.WEAR_EXP))).toFixed(1); } g += '<path d="' + d + '" class="lvwear' + (c.fail !== null && c.fail <= E.years ? ' worn' : '') + '"/>'; });
    g += '<line x1="' + X(E.years) + '" x2="' + X(E.years) + '" y1="' + y0 + '" y2="' + y1 + '" class="lvdim"/>';
    return svg(g + tx(x1, y0 + 46, t('fid.grid.tr.en.axy'), 'lvl', END) + tx(x0 + 8, y1 - 12, t('fid.grid.tr.en.axw'), 'lvl') + tx(x0 + 8, y0 - 12, t('fid.grid.tr.en.guess'), 'lvl mut'), t('fid.grid.tr.en.mechanism.alt')); },
  /* how many stay alive, year by year, against the challenge's bar */
  model: (D, E, R) => { const x0 = 90, x1 = 520, y0 = 390, y1 = 60, Ymax = 20, X = y => x0 + (x1 - x0) * y / Ymax, Y = a => y0 - (y0 - y1) * a;
    let g = '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y0 + '" y2="' + y0 + '" class="lvink"/><line x1="' + x0 + '" x2="' + x0 + '" y1="' + y0 + '" y2="' + y1 + '" class="lvink"/>';
    for (let y = 0; y <= Ymax; y += 5) g += tx(X(y), y0 + 22, n(y), 'lvl', MID);
    for (const a of [0, 0.5, 1]) g += tx(x0 - 8, Y(a) + 5, n(a * 100) + '%', 'lvl', END);
    let d = ''; for (let i = 0; i <= 80; i++) { const y = Ymax * i / 80, al = 1 - R.chips.filter(c => c.fail !== null && c.fail <= y).length / M.CHIPS; d += (i ? 'L' : 'M') + X(y).toFixed(1) + ' ' + Y(al).toFixed(1); }
    g += '<path d="' + d + '" class="lvacc thick"/><line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(M.GOAL.alive) + '" y2="' + Y(M.GOAL.alive) + '" class="lvgood dash"/>' + tx(x1, Y(M.GOAL.alive) - 8, t('fid.grid.tr.en.bar'), 'lvl good', END);
    g += '<circle cx="' + X(E.years) + '" cy="' + Y(R.alive) + '" r="7" class="lvdot"/>';
    return svg(g + tx(x1, y0 + 46, t('fid.grid.tr.en.axy'), 'lvl', END) + tx(x0 + 8, y1 - 14, t('fid.grid.tr.en.axa'), 'lvl') + ensRead(R, E), t('fid.grid.tr.en.model.alt')); }
};
ENS.set = ENS.looks;

/* ================= the view ================= */
const DRAWN = ['principle', 'exact', 'ensemble'];
/* what you set, one state for the levels: the temperature in °C (Principle in kelvin from it), the size, the corner */
const START = { vg: 0.3, Tc: 27, W: 1, L: 0.15, corner: 'tt', V: M.ENSEMBLE_START.V, copies: 9, years: 10, wear: M.ENSEMBLE_START.wear, spread: 1, toyV: M.TOY.ref.V, toyL: M.TOY.ref.L };
const DIALS = {
  principle: [['vg', 0, 0.6, 0.01], ['Tc', -40, 125, 1]],
  /* Intuition's toy has its own voltage and length (in nm, larger than life): what Exact and Ensemble set is not its */
  intuition: [['toyV', M.TOY_RANGE.V[0], M.TOY_RANGE.V[1], 0.01], ['toyL', M.TOY_RANGE.L[0], M.TOY_RANGE.L[1], 1]],
  exact: [['W'], ['L'], ['corner'], ['Tc']],
  ensemble: [['V', 0.8, 1.8, 0.01], ['copies', 3, 10, 1], ['years', 1, 20, 1], ['spread', 0.5, 2, 0.05], ['Tc', -40, 125, 1], ['wear', 0, 60, 1]]
};

export function createLevels(el, o) {
  const S = Object.assign({}, START);
  let D = null, at = { thing: 'transistor', level: 'principle', part: 'looks' }, best = null, bestToy = null;
  el.innerHTML = '<div class="lvv-in"><div class="lvpic"><div class="lvhost"></div><figure class="lvfig" data-lvfig></figure><p class="lvcap" data-lvcap></p></div><aside class="lvside" data-lvside></aside></div>';
  const fig = el.querySelector('[data-lvfig]'), cap = el.querySelector('[data-lvcap]'), side = el.querySelector('[data-lvside]'), host = el.querySelector('.lvhost');
  const ex = () => ({ T: M.nearest(D.T, S.Tc), W: S.W, L: S.L, corner: S.corner });
  const ens = () => { const avt = M.avtOf(D) * S.spread; return { W: S.W, L: S.L, Tc: S.Tc, years: S.years, copies: Math.pow(10, S.copies), V: S.V, wear: S.wear, avt }; };
  function picture() {
    const L = at.level, p = at.part;
    if (L === 'principle') { const T = S.Tc + K0; return PR[p]({ vg: S.vg, T, r: M.principle(S.vg, T) }); }
    if (L === 'intuition') return (INT[p] || INT.model)(M.intuition(S.toyV, S.toyL), S);
    if (!D) return '<p class="lvwait">' + esc(t('fid.grid.v.loading')) + '</p>';
    if (L === 'exact') return EXD[p](D, ex());
    const E = ens(); return ENS[p](D, E, M.ensemble(D, E));
  }
  const dialVal = k => k === 'vg' || k === 'V' ? n(S[k], 2) + ' V' : k === 'Tc' ? (at.level === 'exact' && D ? n(M.nearest(D.T, S.Tc)) : n(S[k])) + ' °C' + (at.level === 'principle' ? ' · ' + n(S.Tc + K0) + ' K' : '')
    : k === 'toyV' ? n(S.toyV, 2) + ' V' : k === 'toyL' ? n(S.toyL) + ' nm' : k === 'copies' ? '10' + '<sup>' + S.copies + '</sup>' : k === 'years' ? t('fid.grid.v.years', { n: S.years }) : k === 'spread' ? '×' + n(S.spread, 2) : k === 'wear' ? n(S.wear) + ' mV' : '';
  function dialsHtml() {
    return '<div class="lvdials">' + DIALS[at.level].map(([k, a, b, st]) => {
      const lab = '<span class="lvdk">' + esc(t('fid.grid.v.dial.' + k)) + (k === 'wear' ? ' <em class="lvguess">' + esc(t('fid.grid.v.guess')) + '</em>' : '') + '</span>';
      if (a != null && !(at.level === 'exact')) return '<label class="lvdial' + (k === 'wear' ? ' guess' : '') + '">' + lab + '<span class="lvdv" data-lvv="' + k + '">' + dialVal(k) + '</span><input type="range" min="' + a + '" max="' + b + '" step="' + st + '" value="' + S[k] + '" data-lvk="' + k + '"></label>';
      const opts = !D ? [] : k === 'W' ? D.W : k === 'L' ? D.L : k === 'corner' ? D.corners : D.T;
      const cur = k === 'Tc' ? M.nearest(D ? D.T : [27], S.Tc) : S[k];
      return '<div class="lvdial">' + lab + '<span class="lvchips" role="group" aria-label="' + esc(t('fid.grid.v.dial.' + k)) + '">' + opts.map(v => '<button type="button" class="lvc" data-lvk="' + k + '" data-lvo="' + v + '" aria-pressed="' + (v === cur) + '"' + (k === 'corner' ? ' title="' + esc(t('fid.grid.tr.ex.corner.' + v)) + '"' : '') + '>' +
        esc(k === 'corner' ? t('fid.grid.tr.ex.cornerS.' + v) : k === 'Tc' ? n(v) + ' °C' : n(v, 2) + ' µm') + '</button>').join('') + '</span></div>';
    }).join('') + '</div>';
  }
  function readHtml() {
    if (at.level === 'principle') { const r = M.principle(S.vg, S.Tc + K0);
      return '<dl class="lvread"><div><dt>' + esc(t('fid.grid.tr.pr.rS')) + '</dt><dd>' + n(r.S, 1) + ' mV</dd></div><div><dt>' + esc(t('fid.grid.tr.pr.rX')) + '</dt><dd>×' + sig(r.ratio, 3) + '</dd></div><div><dt>' + esc(t('fid.grid.tr.pr.rkT')) + '</dt><dd>' + n(r.kT * 1000, 1) + ' meV</dd></div></dl>'; }
    if (at.level === 'intuition') { const r = M.intuition(S.toyV, S.toyL), row = (k, v) => '<div><dt>' + esc(t(k)) + '</dt><dd>' + v + '</dd></div>';
      return '<dl class="lvread">' + row('fid.grid.tr.in.rT', esc(ro(r.tens))) + row('fid.grid.tr.in.rSp', esc(rx(r.speed))) + row('fid.grid.tr.in.rE', esc(rx(r.energy))) + row('fid.grid.tr.in.rS', esc(ro(r.swing, 0)) + ' mV') + '</dl>'; }
    if (!D) return '';
    if (at.level === 'exact') { const X = exRun(D, ex());
      return '<dl class="lvread"><div><dt>' + esc(t('fid.grid.tr.ex.on')) + '</dt><dd>' + sig(X.ion * 1e6) + ' µA/µm</dd></div><div><dt>' + esc(t('fid.grid.tr.ex.off')) + '</dt><dd>' + sig(X.ioff * 1e12) + ' pA/µm</dd></div><div><dt>' + esc(t('fid.grid.tr.ex.vt')) + '</dt><dd>' + n(X.vt, 3) + ' V</dd></div><div><dt>' + esc(t('fid.grid.tr.ex.ss')) + '</dt><dd>' + n(X.ss, 1) + ' mV</dd></div></dl>' +
        '<p class="lvtool">' + esc(t('fid.grid.tr.ex.tool', { tool: D.tool.name + ' ' + D.tool.version, device: D.models.device, commit: D.models.commit.slice(0, 7) })) + '</p>'; }
    const E = ens(), R = M.ensemble(D, E);
    return '<dl class="lvread"><div><dt>' + esc(t('fid.grid.tr.en.alive')) + '</dt><dd>' + n(R.alive * 100) + '%</dd></div><div><dt>' + esc(t('fid.grid.tr.en.rS')) + '</dt><dd>' + n(R.sigma * 1000, 1) + ' mV</dd></div><div><dt>' + esc(t('fid.grid.tr.en.rLim')) + '</dt><dd>' + n(R.limit, 3) + ' V</dd></div></dl>';
  }
  /* the challenge comes first where the level has one: Ensemble's, judged by the model at fixed terms, your best kept */
  function challengeHtml() {
    if (at.level === 'intuition') return toyChallengeHtml();
    if (at.level !== 'ensemble' || !D) return '';
    const ok = M.passes(D, ens());
    if (ok && (best == null || S.V < best - 1e-9)) best = S.V;
    return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(t('fid.grid.tr.en.chK')) + '</p><p class="lvcht">' + esc(t('fid.grid.tr.en.chT')) + '</p><p class="small">' +
      esc(t(ok ? 'fid.grid.tr.en.chYes' : 'fid.grid.tr.en.chNo', { v: n(S.V, 2) })) + (best != null ? ' ' + esc(t('fid.grid.tr.en.chBest', { v: n(best, 2) })) : '') + '</p></div>';
  }
  /* Intuition's: twice as fast as where you began and still off by four tenfolds, at the least energy, judged by the
     toy; your best kept as its energy (rough, like every number of the toy) */
  function toyChallengeHtml() {
    const r = M.intuition(S.toyV, S.toyL), ok = M.toyPasses(S.toyV, S.toyL);
    if (ok && (bestToy == null || r.energy < bestToy - 1e-9)) bestToy = r.energy;
    const said = { t: ro(r.tens), s: rx(r.speed), e: rx(r.energy) };
    return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(t('fid.grid.tr.in.chK')) + '</p><p class="lvcht">' + esc(t('fid.grid.tr.in.chT')) + '</p><p class="small">' +
      esc(t(ok ? 'fid.grid.tr.in.chYes' : r.tens < M.TOY_GOAL.tens ? 'fid.grid.tr.in.chLeak' : 'fid.grid.tr.in.chSlow', said)) + (bestToy != null ? ' ' + esc(t('fid.grid.tr.in.chBest', { e: rx(bestToy) })) : '') + '</p></div>';
  }
  /* your switch against the five judges, in order (src/engines/levels.js climb): it stops at the first that says no,
     and an idea with no real tool at Engineering */
  function climbHtml() {
    const spec = specOf(keptSwitch() || 'si/fin/therm'), v = M.verdictsOf(spec, D), c = climb(v);
    return '<div class="lvclimb"><p class="kicker">' + esc(t('fid.grid.v.climbK')) + '</p><ol>' + LEVELS.map(L => { const s = v[L.id] === true ? 'yes' : v[L.id] === false ? 'no' : 'open';
      return '<li class="' + s + (c.at === L.id ? ' at' : '') + '"><a href="' + esc(levelOfClimb(L.id)) + '">' + esc(t(L.judge)) + '</a><span>' + esc(t('fid.grid.v.verdict.' + s)) + '</span></li>'; }).join('') +
      '</ol><p class="small muted">' + esc(t('fid.grid.v.climb.' + c.verdict, { level: c.at ? t(LEVELS.find(L => L.id === c.at).name) : '', next: c.next ? t(LEVELS.find(L => L.id === c.next).name) : '' })) + '</p></div>';
  }
  /* a stop opens that level's view as the explanation: its concept */
  const levelOfClimb = l => (DRAWN.includes(l) ? levelAddress(at.thing, l, 'concept') : l === 'intuition' ? '#/dive/switch?lv=intuition.concept' : '#/do/transistor?lv=engineering.concept');
  /* a part of this level another view draws (Intuition's looks at the dive's switch): its own address, the part held */
  const partHref = p => { const c = cellOf(at.thing, at.level, p); return (c && hrefOf(c)) || levelAddress(at.thing, at.level, p); };
  function sideHtml() {
    const L = LEVELS.find(x => x.id === at.level), i = LEVELS.indexOf(L), near = ((NEAR[at.thing] || {})[at.level] || []);
    return '<p class="kicker">' + esc(t('fid.grid.v.k', { thing: t('fid.grid.thing.' + at.thing), i: i + 1 })) + '</p>' +
      '<h2 class="lvt">' + esc(t(L.name)) + ' ' + mark(GRID_FID[at.thing][at.level]) + '</h2>' +
      '<p class="lvgoal">' + esc(t('fid.grid.v.goal', { goal: t(L.goal), gives: t(L.gives) })) + '</p>' +
      '<p class="lvjudge"><span>' + esc(t('fid.grid.v.judge')) + '</span> ' + esc(t(L.judge)) + '</p>' +
      challengeHtml() +
      '<nav class="lvparts" aria-label="' + esc(t('fid.grid.v.parts')) + '">' + PARTS.map(P => '<a href="' + esc(partHref(P.id)) + '"' + (P.id === at.part ? ' aria-current="page"' : '') + '>' + esc(t(P.name)) + '</a>').join('') + '</nav>' +
      '<p class="lvwords">' + esc(t('fid.grid.tr.' + at.level + '.' + at.part)) + '</p>' +
      readHtml() + (at.level === 'intuition' ? '<p class="lvtool">' + esc(t('fid.grid.tr.in.roughK')) + '</p>' : '') + dialsHtml() + climbHtml() +
      (near.length ? '<p class="lvnear small">' + esc(t('fid.grid.v.near')) + ' ' + near.map(a => '<a href="' + esc(a) + '">' + esc(t('fid.grid.v.nearTo.' + a.replace(/[^a-z]+/g, ''))) + '</a>').join(' · ') + '</p>' : '');
  }
  function draw(all) {
    fig.innerHTML = picture();
    cap.textContent = t('fid.grid.tr.' + at.level + '.cap');
    if (all) { side.innerHTML = sideHtml(); host.innerHTML = stripHtml(at); return; }
    /* a dial moved: the picture, the readouts, the challenge and the dial's own value; the dial keeps its hand */
    const r = side.querySelector('.lvread'); if (r) r.outerHTML = readHtml();
    const c = side.querySelector('.lvch'); if (c) c.outerHTML = challengeHtml();
    side.querySelectorAll('[data-lvv]').forEach(v => { v.innerHTML = dialVal(v.dataset.lvv); });
  }
  side.addEventListener('input', e => { const i = e.target.closest('input[data-lvk]'); if (!i) return; S[i.dataset.lvk] = +i.value; draw(false); });
  side.addEventListener('click', e => { const b = e.target.closest('button[data-lvk]'); if (!b) return; const k = b.dataset.lvk; S[k] = k === 'corner' ? b.dataset.lvo : +b.dataset.lvo; draw(true); });
  return {
    show(thing, level, part) {
      at = { thing, level, part }; el.hidden = false; draw(true);
      if (!D && level !== 'principle' && level !== 'intuition') o.data().then(d => { D = d; draw(true); }, () => { fig.innerHTML = '<p class="lvwait">' + esc(t('fid.grid.v.nodata')) + '</p>'; });
      else if (!D) o.data().then(d => { D = d; draw(true); }, () => {});
    },
    hide() { el.hidden = true; }
  };
}
