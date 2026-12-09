/* The flagship's machines at their levels (#1201, #/level/<machine>/<level>/<part>, docs/ONE-WORLD.md §4,
   docs/SPECS.md "The three machines at their levels"): the three machines of the event spec (the RISC-V core, the
   spiking neurons, compute in memory), each a row of the grid, climbing the same five judges on the same task with
   today's computer, the core, as the bar. The level view's language (src/styles/levelstrip.css): the picture in the
   middle with the strip on it, the side with the level's goal, its judge, the five parts, what you set, the readouts at
   the level's fidelity, and the climb.

   Principle   no chip shape: the closed form of one tick's energy by each mechanism against how busy the input is,
               all three on one chart, yours lit; its parts split into work and input, and set against the floor of one
               decision (src/engines/speclevels.js principleOf). You set the activity and the core's converter bits.
   Intuition   one event of the stream larger than life: the machine's inner signals as its engine runs them (the
               core's two averages, the spikes and the neurons that fire, the column's current against its threshold);
               every number rough, marked ~, never fed to another level (traceOf). You set which event.
   Engineering the head-to-head: the spec harness, the same run for all three (src/engines/spec.js compare), as a
               scorecard, yours lit and the core marked as today's bar. It opens with its challenge (#1237,
               speclevels.js challengeOf): one setting of your machine's own grid (the core's also its converter's
               bits) for both kinds of event, judged by the harness on both streams; your best kept as a front of
               energy against delay, since no setting wins both and a cheaper one answers later. Your setting is
               your machine's row of the scorecard; the other two stand as the harness tuned them. You set your
               machine and the stream read: A, B with A's settings, B tuned again (the others'). A setting that clears
               Engineering can be kept on the ledger as a climb (#1236, src/engines/ledger.js climbsAt, judged again by
               speclevels.js climbOf): the field's best climb is said in the challenge's box, whether yours would be
               credited (it beats the field), and Keep this climb signs it and gives its slip (src/v2/commons.js).
   Exact       the core only: its ALU slice, the arithmetic every instruction goes through, as Yosys checked it (a
               reality entry of the ledger, src/engines/reality.js exactOf), the lab's cells beside the tool's. The
               spiking neurons and compute in memory have no real tool yet: their Exact is open in the strip and the
               climb, the frontier, never filled with a guess.
   Ensemble    a chip's worth of copies, each off its design by the marked guesses' spreads (SPEC_GUESSES,
               CIM_GUESSES), run with the settings tuned on the lab's own chip; how many keep F1 at the bar
               (ensembleOf), and over years as their parts wear (wearOf, the wear guesses): each copy's F1 year by
               year, and the share kept against the bar, the verdict taken at ten years. You set the year and the
               spread, a guess, from half to four times (the wear's too).
   Engines compute, this only draws. createMachines(el, o) -> { show(thing, level, part), hide() }; o.S and o.save: your
   state and its keeping (the shell's), for the climbs you keep. */
import { esc } from '../../core/esc.js';
import { t, fmtNum } from '../../core/i18n.js';
import { CELLS, MACHINE_THINGS, LEVELS, levelAddress } from '../../data/levels.js';
import { GRID as GRID_FID } from '../../data/fidelity.js';
import { mark } from '../fid.js';
import { stripHtml } from '../levelstrip.js';
import { ledger, useLedger, settled, climbsAt, climbWould, CLIMB_CREDIT } from '../../engines/ledger.js';
import { world } from '../game.js';
import { signHtml, signOf, keep, refusal, slipHtml, slipClick } from '../commons.js';
import { markOf } from '../../engines/reality.js';
import * as SL from '../../engines/speclevels.js';
import * as SIDE from './side.js';

const VW = 800, VH = 460;
const svg = (body, label) => '<svg class="lvsvg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>';
const tx = (x, y, s, cls = 'lvl', a = '') => '<text x="' + x + '" y="' + y + '" class="' + cls + '"' + (a ? ' ' + a : '') + '>' + esc(s) + '</text>';
const END = 'text-anchor="end"', MID = 'text-anchor="middle"';
const n = (v, d = 0) => fmtNum(+v, { maximumFractionDigits: d, minimumFractionDigits: d });
const sig = (v, s = 3) => fmtNum(+(+v).toPrecision(s));
const ro = (v, d = 0) => '~' + n(v, d);
const short = m => t('fid.grid.m.short.' + m);
const tenTo = k => '10<tspan dy="-0.45em" font-size="72%">' + k + '</tspan>';
/* a machine's tuned settings, as its words name them: the core's averages are 2^k ticks long */
const paramsOf = (m, p) => (m === 'core' ? { th: p.th, f: 2 ** p.kf, s: 2 ** p.kb } : m === 'snn' ? { d: p.delta, leak: n(p.leak, 2), k: p.k } : { n: p.n, g: p.g, th: p.th });
const line = (x1, y1, x2, y2, cls) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"/>';
const path = (pts, cls) => '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + '" class="' + cls + '"/>';

/* ================= Principle: closed forms, no chip ================= */
const PX = { x0: 100, x1: 580, y0: 400, y1: 50, lo: -2, hi: 2 };
const prX = a => PX.x0 + (PX.x1 - PX.x0) * a, prY = e => PX.y0 - (PX.y0 - PX.y1) * (Math.min(PX.hi, Math.max(PX.lo, Math.log10(Math.max(e, 1e-9)))) - PX.lo) / (PX.hi - PX.lo);
function prChart(m, S) {
  let g = '';
  for (let k = PX.lo; k <= PX.hi; k++) g += line(PX.x0, prY(10 ** k), PX.x1, prY(10 ** k), 'lvgrid') + tx(PX.x0 - 10, prY(10 ** k) + 5, n(10 ** k, k < 0 ? -k : 0), 'lvl mono', END);
  for (let a = 0; a <= 1.0001; a += 0.25) g += tx(prX(a), PX.y0 + 22, n(a, 2), 'lvl mono', MID);
  g += line(PX.x0, PX.y0, PX.x1, PX.y0, 'lvink') + line(PX.x0, PX.y0, PX.x0, PX.y1, 'lvink');
  for (const o of SL.MACHINES) {
    const c = SL.principleCurve(o, S.bits), pts = c.map((e, i) => [prX(i / (c.length - 1)), prY(e)]), me = o === m;
    g += path(pts, 'lvcurve' + (me ? ' on' : '')) + tx(PX.x1 + 10, pts[pts.length - 1][1] + 5, short(o) + (o === SL.TODAY ? ' · ' + t('fid.grid.m.today') : ''), me ? 'lvl acc' : 'lvl mut');
  }
  const P = SL.principleOf(m, S);
  g += line(prX(P.a), PX.y0, prX(P.a), PX.y1, 'lvdim') + '<circle cx="' + prX(P.a) + '" cy="' + prY(P.e) + '" r="8" class="lvdot"/>';
  return g + tx(PX.x1, PX.y0 + 46, t('fid.grid.m.pr.axa'), 'lvl', END) + tx(PX.x0 + 8, PX.y1 - 16, t('fid.grid.m.pr.axe'));
}
const PR = {
  looks: (m, S) => svg(prChart(m, S), t('fid.grid.m.pr.alt')),
  /* a tick's cost in its two parts, yours beside today's: the work, and the input and output */
  concept: (m, S) => {
    const rows = [m === SL.TODAY ? null : SL.TODAY, m].filter(Boolean).map(o => SL.principleOf(o, S)), X = e => 140 + 520 * (Math.log10(Math.max(e, 0.01)) + 2) / 4;
    let g = ''; for (let k = -2; k <= 2; k++) g += line(X(10 ** k), 70, X(10 ** k), 390, 'lvgrid') + tx(X(10 ** k), 414, n(10 ** k, k < 0 ? -k : 0), 'lvl mono', MID);
    rows.forEach((P, i) => {
      const y = 110 + i * 150, me = P.m === m;
      g += tx(140, y - 14, short(P.m) + (P.m === SL.TODAY ? ' · ' + t('fid.grid.m.today') : ''), me ? 'lvl acc' : 'lvl');
      g += '<rect x="140" y="' + y + '" width="' + (X(P.work) - 140).toFixed(1) + '" height="34" rx="4" class="' + (me ? 'lvm-on' : 'lvm-off') + '"/>' + tx(130, y + 23, t('fid.grid.m.pr.work'), 'lvl mut', END) + tx(X(P.work) + 8, y + 23, sig(P.work, 2) + ' pJ', 'lvl mono');
      g += '<rect x="140" y="' + (y + 44) + '" width="' + (X(P.io) - 140).toFixed(1) + '" height="34" rx="4" class="lvm-io"/>' + tx(130, y + 67, t('fid.grid.m.pr.io'), 'lvl mut', END) + tx(X(P.io) + 8, y + 67, sig(P.io, 2) + ' pJ', 'lvl mono');
    });
    return svg(g + tx(660, 446, t('fid.grid.m.pr.axe'), 'lvl', END), t('fid.grid.m.pr.concept.alt'));
  },
  /* how far above the floor of one decision (kT ln 2) each machine's tick stands, in tenfolds */
  mechanism: (m, S) => {
    const all = SL.MACHINES.map(o => SL.principleOf(o, S)), top = 11, X = d => 120 + 560 * d / top;
    let g = ''; for (let d = 0; d <= top; d++) g += line(X(d), 80, X(d), 360, 'lvgrid') + (d % 2 ? '' : '<text x="' + X(d) + '" y="384" class="lvl mono" ' + MID + '>' + tenTo(d) + '</text>');
    g += line(X(0), 70, X(0), 370, 'lvbad') + tx(X(0) + 6, 64, t('fid.grid.m.pr.floor'), 'lvl bad');
    all.forEach((P, i) => { const y = 120 + i * 80, me = P.m === m, d = Math.log10(P.over);
      g += '<rect x="' + X(0) + '" y="' + y + '" width="' + (X(d) - X(0)).toFixed(1) + '" height="30" rx="4" class="' + (me ? 'lvm-on' : 'lvm-off') + '"/>' +
        tx(X(0) + 8, y - 8, short(P.m), me ? 'lvl acc' : 'lvl mut') + tx(X(d) + 8, y + 21, t('fid.grid.m.pr.tens', { n: n(d, 1) }), 'lvl mono'); });
    return svg(g + tx(680, 430, t('fid.grid.m.pr.axf'), 'lvl', END), t('fid.grid.m.pr.mechanism.alt'));
  }
};
PR.model = PR.looks; PR.set = PR.looks;

/* ================= Intuition: one event, larger than life ================= */
const IN = { x0: 70, x1: 740, y0: 250, y1: 40 };
function inFrame(T) {
  const w = T.x.length, X = i => IN.x0 + (IN.x1 - IN.x0) * i / (w - 1), lo = Math.min(...T.x) - 6, hi = Math.max(...T.x) + 6, Y = v => IN.y0 - (IN.y0 - IN.y1) * (v - lo) / (hi - lo);
  let g = '<rect x="' + (IN.x0 - 10) + '" y="' + (IN.y1 - 14) + '" width="' + (IN.x1 - IN.x0 + 20) + '" height="' + (IN.y0 - IN.y1 + 28) + '" rx="10" class="lvcanvas"/>';
  T.x.forEach((v, i) => { g += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="3.2" class="lvm-dot"/>'; });
  const on = X(T.on - T.lo); g += line(on, IN.y1 - 10, on, IN.y0 + 10, 'lvdim') + tx(on + 6, IN.y1 + 4, t('fid.grid.m.in.onset'), 'lvl mut');
  for (const d of T.dets) { const xd = X(d - T.lo); g += line(xd, IN.y1 - 10, xd, 430, 'lvbad') + tx(xd + 6, 446, t('fid.grid.m.in.det', { n: ro(d - T.on) }), 'lvl bad'); }
  return { g, X, Y };
}
const IN_DRAW = {
  core: T => { const F = inFrame(T); let g = F.g;
    g += path(T.fast.map((v, i) => [F.X(i), F.Y(v)]), 'lvacc thick') + path(T.slow.map((v, i) => [F.X(i), F.Y(v)]), 'lvink dash');
    g += tx(IN.x1, IN.y1 + 4, t('fid.grid.m.in.fast'), 'lvl acc', END) + tx(IN.x1, IN.y1 + 26, t('fid.grid.m.in.slow'), 'lvl mut', END);
    /* under it, the core's work: every tick a run of instructions, the same on a quiet tick as on an event */
    for (let i = 0; i < T.x.length; i++) g += '<rect x="' + (F.X(i) - 3).toFixed(1) + '" y="' + (380 - 14 * 6) + '" width="6" height="' + 14 * 6 + '" class="lvm-work"/>';
    return g + tx(IN.x0, 286, t('fid.grid.m.in.core', { n: ro(T.perTick) }), 'lvl mut'); },
  snn: T => { const F = inFrame(T); let g = F.g;
    T.up.forEach((u, i) => { if (u) g += line(F.X(i), 300, F.X(i), 276, 'lvtick'); });
    T.down.forEach((d, i) => { if (d) g += line(F.X(i), 304, F.X(i), 328, 'lvink'); });
    T.fired.forEach((c, i) => { for (let k = 0; k < c; k++) g += '<circle cx="' + F.X(i).toFixed(1) + '" cy="' + (392 - k * 9) + '" r="3.5" class="lvel on"/>'; });
    return g + tx(IN.x0, 270, t('fid.grid.m.in.spikes', { n: ro(T.perTick * 100) }), 'lvl mut') + tx(IN.x0, 418, t('fid.grid.m.in.neurons', { n: T.neurons }), 'lvl mut'); },
  cim: T => { const F = inFrame(T); let g = F.g;
    const lo = Math.min(0, ...T.col), hi = Math.max(T.th * 1.6, ...T.col), Y = v => 420 - 120 * (v - lo) / (hi - lo);
    g += line(IN.x0, Y(T.th), IN.x1, Y(T.th), 'lvbad dash') + tx(IN.x1, Y(T.th) - 6, t('fid.grid.m.in.th'), 'lvl bad', END);
    g += path(T.col.map((v, i) => [F.X(i), Y(v)]), 'lvacc thick') + tx(IN.x0, 286, t('fid.grid.m.in.col', { n: T.cells }), 'lvl mut');
    return g; }
};
const INT = (m, S) => { const T = SL.traceOf(m, S.k); return svg(IN_DRAW[m](T) + tx(IN.x0 - 10, 18, t('fid.grid.m.in.rough'), 'lvl mut'), t('fid.grid.m.in.alt.' + m)); };

/* ================= Engineering: the head-to-head ================= */
const VARIANTS = ['A', 'B0', 'B1'];
const runOf = (r, o, v) => (v === 'A' ? r[o].A : v === 'B0' ? r[o].B.before : r[o].B.after);
/* a machine's row of the scorecard: yours from your setting (the challenge's run), the others as the harness tuned them */
const sumOf = M => ({ f1: M.f1.v, delay: M.latency.v, energy: SL.totalEnergy(M) / 1000, footprint: M.footprint.v, precision: M.precision.v, recall: M.recall.v, io: M.ioShare.v });
const ROWS = [
  { k: 'f1', v: s => s.f1, f: v => n(v, 2), up: true },
  { k: 'latency', v: s => s.delay, f: v => n(v, 1) },
  { k: 'energy', v: s => s.energy, f: v => sig(v, 2) + ' nJ' },
  { k: 'footprint', v: s => s.footprint, f: v => n(v) + ' B' }
];
function engChart(m, S, C) {
  const r = SL.engineering(), mine = S.variant === 'A' ? C.A : C.B; let g = '';
  const rows = SL.MACHINES.map(o => (o === m ? mine : sumOf(runOf(r, o, S.variant).metrics)));
  ROWS.forEach((R, i) => {
    const y0 = 44 + i * 104, vals = rows.map(R.v), max = Math.max(...vals);
    /* in proportion, never on a log scale: Engineering's numbers are right in ratio */
    const W = v => 440 * v / (max || 1);
    g += tx(30, y0 + 14, t('fid.grid.m.en.row.' + R.k), 'lvl');
    SL.MACHINES.forEach((o, j) => { const y = y0 + 24 + j * 24, me = o === m, w = Math.max(2, W(vals[j]));
      g += tx(200, y + 15, short(o) + (me ? ' · ' + t('fid.grid.m.ch.yours') : o === SL.TODAY ? ' · ' + t('fid.grid.m.today') : ''), me ? 'lvl acc' : 'lvl mut', END) + '<rect x="212" y="' + y + '" width="' + w.toFixed(1) + '" height="18" rx="3" class="' + (me ? 'lvm-on' : o === SL.TODAY ? 'lvm-today' : 'lvm-off') + '"/>' +
        tx(220 + w, y + 15, R.f(vals[j]), 'lvl mono'); });
  });
  return svg(tx(30, 20, t('fid.grid.m.en.v.' + S.variant), 'lvl mut') + g, t('fid.grid.m.en.alt'));
}

/* ================= Exact: the core's ALU, as a real tool checked it ================= */
function exChart(X) {
  if (!X) return '<p class="lvwait">' + esc(t('fid.grid.m.ex.loading')) + '</p>';
  const e = X.entry; let g = '<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>';
  if (!e) return svg(g + tx(400, 230, t('fid.grid.m.ex.none'), 'lvl', MID), t('fid.grid.m.ex.alt'));
  const cells = (x0, k, cls) => { let s = ''; for (let i = 0; i < k; i++) s += '<rect x="' + (x0 + (i % 6) * 34) + '" y="' + (120 + Math.floor(i / 6) * 34) + '" width="28" height="28" rx="4" class="' + cls + '"/>'; return s; };
  g += tx(150, 96, t('fid.grid.m.ex.lab', { n: e.lab }), 'lvl', MID) + cells(48, e.lab, 'lvm-off') + tx(560, 96, t('fid.grid.m.ex.tool', { n: e.outside, tool: t('fid.tool.' + e.tool) }), 'lvl acc', MID) + cells(458, e.outside, 'lvm-on');
  g += line(260, 200, 440, 200, 'lvink') + tx(350, 190, t(e.agrees ? 'fid.grid.m.ex.same' : 'fid.grid.m.ex.differ'), e.agrees ? 'lvl good' : 'lvl bad', MID);
  return svg(g + tx(24, 440, t('fid.grid.m.ex.left'), 'lvl mut'), t('fid.grid.m.ex.alt'));
}

/* ================= Ensemble: a chip's worth of copies ================= */
function ensChart(m, E) {
  let g = '';
  E.chips.forEach((c, i) => { g += '<rect x="' + (60 + (i % 6) * 52) + '" y="' + (60 + Math.floor(i / 6) * 52) + '" width="44" height="44" rx="6" class="lvchip ' + (c.ok ? 'ok' : 'dead') + '"/>'; });
  const x0 = 420, x1 = 760, X = f => x0 + (x1 - x0) * f;
  g += line(x0, 300, x1, 300, 'lvink') + line(X(SL.BAR_F1), 70, X(SL.BAR_F1), 310, 'lvgood dash') + tx(X(SL.BAR_F1) - 6, 64, t('fid.grid.m.ens.bar', { f: n(SL.BAR_F1, 1) }), 'lvl good', END);
  for (const f of [0, 0.5, 1]) g += tx(X(f), 324, n(f, 1), 'lvl mono', MID);
  E.chips.forEach((c, i) => { g += '<circle cx="' + X(c.f1).toFixed(1) + '' + '" cy="' + (280 - (i % 12) * 17) + '" r="6" class="' + (c.ok ? 'lvm-okdot' : 'lvm-baddot') + '"/>'; });
  g += tx(x1, 350, t('fid.grid.m.ens.axf'), 'lvl', END);
  return svg(g + tx(60, 400, t('fid.grid.m.ens.kept', { ok: E.ok, of: E.chips.length, when: yearsOf(E.years) }), 'lvl big') + tx(60, 432, t('fid.grid.m.ens.guess'), 'lvl mut'), t('fid.grid.m.ens.alt'));
}
const yearsOf = y => (y ? t('fid.grid.m.ens.after', { n: y }) : t('fid.grid.m.ens.made'));
/* the years on a square-root scale, as the wear grows: a part that strays as a random walk draws a straight line */
const YR = { x0: 90, x1: 620, y0: 380, y1: 60 };
const yrX = y => YR.x0 + (YR.x1 - YR.x0) * Math.sqrt(y / SL.YEARS[SL.YEARS.length - 1]);
function yrAxes(Wr, S) {
  let g = line(YR.x0, YR.y0, YR.x1, YR.y0, 'lvink') + line(YR.x0, YR.y0, YR.x0, YR.y1, 'lvink');
  for (const y of Wr.years) g += tx(yrX(y), YR.y0 + 22, n(y), 'lvl mono', MID);
  g += line(yrX(SL.ENSEMBLE_YEARS), YR.y0, yrX(SL.ENSEMBLE_YEARS), YR.y1 - 10, 'lvdim') + tx(yrX(SL.ENSEMBLE_YEARS) + 6, YR.y1 - 14, t('fid.grid.m.ens.term', { n: SL.ENSEMBLE_YEARS }), 'lvl mut');
  return g + '<circle cx="' + yrX(S.years).toFixed(1) + '" cy="' + YR.y0 + '" r="6" class="lvdot"/>' + tx(YR.x1, YR.y0 + 46, t('fid.grid.m.ens.axy'), 'lvl', END);
}
/* each copy's F1 as the years pass, a line each: warm where it falls under the bar */
function wearChart(Wr, S) {
  /* from a tenth under the worst copy (half at most) to a perfect F1: the copies' lines kept apart */
  const lo = Math.min(0.5, Math.floor(Math.min(...Wr.at.map(E => E.worst)) * 10) / 10), Y = f => YR.y0 - (YR.y0 - YR.y1) * (Math.max(lo, f) - lo) / (1 - lo); let g = yrAxes(Wr, S);
  for (const f of [lo, (lo + 1) / 2, 1]) g += line(YR.x0, Y(f), YR.x1, Y(f), 'lvgrid') + tx(YR.x0 - 8, Y(f) + 5, n(f, 2), 'lvl mono', END);
  g += line(YR.x0, Y(SL.BAR_F1), YR.x1, Y(SL.BAR_F1), 'lvgood dash') + tx(YR.x1 + 10, Y(SL.BAR_F1) + 5, t('fid.grid.m.ens.bar', { f: n(SL.BAR_F1, 1) }), 'lvl good');
  Wr.fails.forEach((fail, i) => { g += path(Wr.at.map((E, j) => [yrX(Wr.years[j]), Y(E.chips[i].f1)]), 'lvwear lvm-copy' + (fail !== null ? ' worn' : '')); });
  return svg(g + tx(YR.x0 + 8, YR.y1 - 14, t('fid.grid.m.ens.axf1'), 'lvl') + tx(YR.x0 + 8, 446, t('fid.grid.m.ens.guess'), 'lvl mut'), t('fid.grid.m.ens.wearAlt'));
}
/* the share of copies at the bar, year by year, against the bar of nine in ten */
function keptChart(Wr, S) {
  const Y = a => YR.y0 - (YR.y0 - YR.y1) * a; let g = yrAxes(Wr, S);
  for (const a of [0, 0.5, 1]) g += line(YR.x0, Y(a), YR.x1, Y(a), 'lvgrid') + tx(YR.x0 - 8, Y(a) + 5, n(a * 100) + '%', 'lvl mono', END);
  g += line(YR.x0, Y(SL.BAR_SHARE), YR.x1, Y(SL.BAR_SHARE), 'lvgood dash') + tx(YR.x1 + 10, Y(SL.BAR_SHARE) + 5, t('fid.grid.m.ens.barShare', { n: n(SL.BAR_SHARE * 10) }), 'lvl good');
  g += path(Wr.at.map((E, j) => [yrX(Wr.years[j]), Y(E.share)]), 'lvm-kept');
  Wr.at.forEach((E, j) => { g += '<circle cx="' + yrX(Wr.years[j]).toFixed(1) + '" cy="' + Y(E.share).toFixed(1) + '" r="5" class="' + (E.passes ? 'lvm-okdot' : 'lvm-baddot') + '"/>'; });
  return svg(g + tx(YR.x0 + 8, YR.y1 - 14, t('fid.grid.m.ens.axk'), 'lvl') + tx(YR.x0 + 8, 446, t('fid.grid.m.ens.guess'), 'lvl mut'), t('fid.grid.m.ens.keptAlt'));
}

/* ================= the view ================= */
const START = { a: SL.PRINCIPLE_START.a, bits: SL.PRINCIPLE_START.bits, k: 2, variant: 'A', spread: 1, years: SL.ENSEMBLE_YEARS };
const DIALS = {
  principle: [['a', 0, 1, 0.01], ['bits', 1, 12, 1]],
  intuition: [['k', 0, 14, 1]],
  engineering: [['variant']],
  exact: [],
  ensemble: [['years'], ['spread', SL.SPREAD_RANGE[0], SL.SPREAD_RANGE[1], 0.25]]
};
/* a setting of the challenge as its words name it: the core's averages are 2^k ticks long */
const chVal = (m, k, v) => (m === 'core' && (k === 'kf' || k === 'kb') ? n(2 ** v) : k === 'leak' ? n(v, 2) : n(v));
const sameP = (a, b) => Object.keys(a).every(k => a[k] === b[k]);
export function createMachines(el, o = {}) {
  const S = Object.assign({}, START);
  let at = { thing: 'core', level: 'principle', part: 'looks' }, ready = false, W = null, wP = null;
  /* the challenge: your setting of each machine, your passing tries (your best is their front) and the last one credited */
  const CH = {}, TRIES = {}, NEW = {};
  const chOf = m => CH[m] || (CH[m] = SL.challengeStart(m));
  /* the copies over years, aged a year at a time off the main beat (the core's copies run its program: a second or two) */
  const WEARS = new Map(); let ageing = null;
  function age(m, k) {
    const key = m + '|' + k; if (WEARS.has(key) || ageing === key) return; ageing = key;
    let i = 0;
    const step = () => { if (ageing !== key) return; SL.ensembleOf(m, { spread: k, years: SL.YEARS[i++] });
      if (i < SL.YEARS.length) { setTimeout(step, 0); return; }
      WEARS.set(key, SL.wearOf(m, { spread: k })); ageing = null;
      if (!el.hidden && at.level === 'ensemble' && at.thing === m && S.spread === k) draw(false); };
    setTimeout(step, 0);
  }
  el.innerHTML = '<div class="lvv-in"><div class="lvpic"><div class="lvhost"></div><figure class="lvfig" data-lvfig></figure><p class="lvcap" data-lvcap></p></div><aside class="lvside" data-lvside></aside></div>';
  const fig = el.querySelector('[data-lvfig]'), cap = el.querySelector('[data-lvcap]'), side = el.querySelector('[data-lvside]'), host = el.querySelector('.lvhost');
  /* the ledger, for the core's Exact: read as the other views read it, once */
  const ledgerP = () => wP || (wP = (ledger().length ? Promise.resolve() : fetch('community/ledger.json').then(r => (r.ok ? r.json() : [])).then(l => { if (!ledger().length) useLedger(l); }))
    .then(() => { W = settled(); }, () => { wP = null; }));
  const X = () => (W ? SL.coreExact(W) : null);
  function picture() {
    const m = at.thing, L = at.level, p = at.part;
    if (!ready && L !== 'principle') return '<p class="lvwait">' + esc(t('fid.grid.m.running')) + '</p>';
    if (L === 'principle') return PR[p](m, S);
    if (L === 'intuition') return INT(m, S);
    if (L === 'engineering') return engChart(m, S, SL.challengeOf(m, chOf(m)));
    if (L === 'exact') return exChart(W ? X() : null);
    if (p === 'mechanism' || p === 'model') {
      const Wr = WEARS.get(m + '|' + S.spread);
      if (!Wr) { age(m, S.spread); return '<p class="lvwait">' + esc(t('fid.grid.m.ens.ageing')) + '</p>'; }
      return p === 'model' ? keptChart(Wr, S) : wearChart(Wr, S);
    }
    return ensChart(m, SL.ensembleOf(m, S));
  }
  const row = (k, v) => '<div><dt>' + esc(t(k)) + '</dt><dd>' + v + '</dd></div>';
  function readHtml() {
    const m = at.thing, L = at.level;
    if (L === 'principle') { const P = SL.principleOf(m, S), B = SL.principleOf(SL.TODAY, S);
      return '<dl class="lvread">' + row('fid.grid.m.pr.rE', sig(P.e, 3) + ' pJ') + (m === SL.TODAY ? '' : row('fid.grid.m.pr.rX', '×' + sig(B.e / P.e, 2))) + row('fid.grid.m.pr.rF', esc(t('fid.grid.m.pr.tens', { n: n(Math.log10(P.over), 1) }))) + '</dl>'; }
    if (!ready) return '';
    if (L === 'intuition') { const T = SL.traceOf(m, S.k);
      return '<dl class="lvread">' + row('fid.grid.m.in.rT', esc(t('fid.grid.m.in.rTv', { n: ro(T.dets.length ? T.dets[0] - T.on : 0) }))) + row('fid.grid.m.in.rW.' + m, esc(ro(m === 'snn' ? T.perTick * 100 : T.perTick, m === 'snn' ? 0 : 0))) + '</dl>'; }
    if (L === 'engineering') { const r = SL.engineering(), C = SL.challengeOf(m, chOf(m)), M = S.variant === 'A' ? C.A : C.B, P = runOf(r, m, S.variant).params;
      return '<dl class="lvread">' + row('fid.grid.m.en.row.f1', n(M.f1, 2)) + row('fid.grid.m.en.rP', n(M.precision, 2) + ' · ' + n(M.recall, 2)) + row('fid.grid.m.en.row.energy', sig(M.energy, 2) + ' nJ') + row('fid.grid.m.en.rIo', n(M.io * 100) + '%') + '</dl>' +
        '<p class="lvtool">' + esc(t('fid.grid.m.en.params.' + m, paramsOf(m, P))) + '</p>'; }
    if (L === 'exact') { const x = X(), e = x && x.entry; if (!e) return '';
      return '<dl class="lvread">' + row('fid.grid.m.ex.rA', esc(t(e.agrees ? 'fid.grid.m.ex.yes' : 'fid.grid.m.ex.no'))) + row('fid.grid.m.ex.rC', n(e.outside) + ' · ' + n(e.lab)) + '</dl><p class="lvtool">' + esc(t('fid.grid.m.ex.toolv', { tool: t('fid.tool.' + e.tool), version: e.version, entry: e.id })) + '</p>'; }
    const E = SL.ensembleOf(m, S), T = SL.ensembleOf(m, { spread: 1, years: SL.ENSEMBLE_YEARS });
    return '<dl class="lvread">' + row('fid.grid.m.ens.rK', n(E.share * 100) + '%') + row('fid.grid.m.ens.rW', n(E.worst, 2)) + row('fid.grid.m.ens.rY', esc(t('fid.grid.m.ens.rYv', { ok: T.ok, of: T.chips.length }))) + '</dl>' +
      '<p class="lvtool">' + esc(t('fid.grid.m.ens.which.' + m)) + ' ' + esc(t('fid.grid.m.ens.wears.' + m, m === SL.TODAY ? SL.coreSlack() : {})) + '</p>';
  }
  /* Engineering's challenge comes first (#1237): one setting for both streams, judged by the harness; your best kept as
     the front of your passing tries, energy against delay (speclevels.js frontOf), the newest credited one said so */
  /* the field's climbs (#1236): the ledger's, with your drafts, each judged again by the engine from its setting alone;
     the field's best, where yours would stand, and the keep step (signed, then its slip) */
  const levelName = l => t(LEVELS.find(L => L.id === l).name);
  let keepNo = null;
  function fieldHtml(m) {
    if (!W || !o.S) return '';
    const Wd = world(o.S), judge = p => SL.climbOf(m, p, W), F = climbsAt(Wd, m, judge), B = F.best, p = chOf(m), me = climbWould(Wd, m, judge, p);
    const pt = j => t('fid.grid.m.ch.pt', { e: sig(j.axes[0][0], 3), d: n(j.axes[1][0], 1) });
    let h = '<div class="lvkeep" data-lvfield="' + m + '"><p class="kicker">' + esc(t('fid.grid.climb.k')) + '</p><p class="small">' +
      esc(B ? t('fid.grid.climb.best', { by: B.by, level: levelName(B.j.at), m: pt(B.j) }) : t('fid.grid.climb.none')) + (F.all.length ? ' ' + esc(t('fid.grid.climb.n', { n: n(F.all.length), f: n(F.front.length) })) : '') + '</p>';
    const kept = me.same, mine = kept && kept.draft;
    if (mine) return h + '<p class="small' + (kept.credited ? ' good' : '') + '" data-lvkept="' + (kept.credited ? 'yes' : 'no') + '">' + esc(t(kept.credited ? 'fid.grid.climb.yes' : 'fid.grid.climb.no')) + '</p>' + slipHtml(o.S, kept.id) + '</div>';
    if (kept) return h + '<p class="small muted">' + esc(t('fid.grid.climb.there', { by: kept.by })) + '</p></div>';
    if (!me.j || me.j.height < CLIMB_CREDIT) return h + '<p class="small muted">' + esc(t('fid.grid.climb.below.m')) + '</p></div>';
    return h + '<p class="small" data-lvwould="' + (me.credited ? 'yes' : 'no') + '">' + esc(me.credited ? t('fid.grid.climb.would.yes') : t('fid.grid.climb.would.no', { by: me.beatenBy ? me.beatenBy.by : '' })) + '</p>' +
      '<div class="keep">' + signHtml(o.S) + (keepNo ? '<p class="small bad">' + esc(keepNo) + '</p>' : '') + '<button type="button" class="btn primary" data-lvkeep>' + esc(t('fid.grid.climb.keep')) + '</button></div></div>';
  }
  function challengeHtml() {
    if (at.level !== 'engineering' || !ready) return '';
    const m = at.thing, c = SL.challengeOf(m, chOf(m)), T = TRIES[m] || (TRIES[m] = []);
    if (c.passes && !T.some(o => sameP(o.p, c.p))) { if (SL.credited(c, T)) NEW[m] = c.p; T.push(c); }
    const F = SL.frontOf(T).sort((a, b) => a.energy - b.energy), fresh = NEW[m] && sameP(NEW[m], c.p) && F.some(o => sameP(o.p, c.p));
    const say = c.passes ? t('fid.grid.m.ch.yes', { e: sig(c.energy, 3), d: n(c.delay, 1) })
      : c.why === 'miss' ? t('fid.grid.m.ch.miss', { a: n(c.A.recall * 100), b: n(c.B.recall * 100) })
      : c.why === 'alarm' ? t('fid.grid.m.ch.alarm', { a: n(c.A.f1, 2), b: n(c.B.f1, 2), f: n(SL.BAR_F1, 1) })
      : t('fid.grid.m.ch.dear', { e: sig(c.energy, 3), c: sig(c.bar.energy, 3) });
    return '<div class="lvch' + (c.passes ? ' ok' : '') + '" data-lvch="' + (c.passes ? 'yes' : c.why) + '"><p class="kicker">' + esc(t('fid.grid.m.ch.k')) + '</p><p class="lvcht">' + esc(t('fid.grid.m.ch.t')) + '</p><p class="small">' +
      esc(say) + (fresh ? ' <strong>' + esc(t('fid.grid.m.ch.new')) + '</strong>' : '') + '</p><div class="lvdials">' + chHtml(m) + '</div>' +
      (F.length ? '<p class="small lvm-best">' + esc(t('fid.grid.m.ch.best')) + ' ' + F.map(o => '<span>' + esc(t('fid.grid.m.ch.pt', { e: sig(o.energy, 3), d: n(o.delay, 1) })) + '</span>').join(' · ') + '</p>' : '<p class="small muted">' + esc(t('fid.grid.m.ch.trade')) + '</p>') + fieldHtml(m) + '</div>';
  }
  const dialVal = k => k === 'a' ? n(S.a, 2) : k === 'bits' ? n(S.bits) : k === 'k' ? t('fid.grid.m.dialv.k', { n: S.k + 1 }) : k === 'spread' ? '×' + n(S.spread, 2) : '';
  /* the years, a row of chips: as made, then the years */
  const yearsHtml = lab => '<div class="lvdial">' + lab + '<span class="lvchips" role="group" aria-label="' + esc(t('fid.grid.m.dial.years')) + '">' +
    SL.YEARS.map(v => '<button type="button" class="lvc" data-lvk="years" data-lvo="' + v + '" aria-pressed="' + (v === S.years) + '">' + esc(v ? n(v) : t('fid.grid.m.ens.madeS')) + '</button>').join('') + '</span></div>';
  /* your machine's settings, set in the challenge's box: a row of chips a setting, its grid's values */
  const chHtml = m => SL.challengeKeys(m).map(k => { const word = t('fid.grid.m.ch.dial.' + m + '.' + k), cur = chOf(m)[k];
    return '<div class="lvdial">' + '<span class="lvdk">' + esc(word) + '</span><span class="lvchips" role="group" aria-label="' + esc(word) + '">' +
      SL.challengeValues(m, k).map(v => '<button type="button" class="lvc" data-lvk="ch" data-lvc="' + k + '" data-lvo="' + v + '" aria-pressed="' + (v === cur) + '">' + esc(chVal(m, k, v)) + '</button>').join('') + '</span></div>'; }).join('');
  function dialsHtml() {
    const D = DIALS[at.level]; if (!D.length || (!ready && at.level !== 'principle')) return '';
    return '<div class="lvdials">' + D.map(([k, a, b, st]) => {
      const guess = k === 'spread', lab = '<span class="lvdk">' + esc(t('fid.grid.m.dial.' + k)) + (guess ? ' <em class="lvguess">' + esc(t('fid.grid.v.guess')) + '</em>' : '') + '</span>';
      if (k === 'years') return yearsHtml(lab);
      if (k === 'variant') return '<div class="lvdial">' + lab + '<span class="lvchips" role="group" aria-label="' + esc(t('fid.grid.m.dial.variant')) + '">' + VARIANTS.map(v => '<button type="button" class="lvc" data-lvk="variant" data-lvo="' + v + '" aria-pressed="' + (v === S.variant) + '">' + esc(t('fid.grid.m.en.vs.' + v)) + '</button>').join('') + '</span></div>';
      return '<label class="lvdial' + (guess ? ' guess' : '') + '">' + lab + '<span class="lvdv" data-lvv="' + k + '">' + esc(dialVal(k)) + '</span><input type="range" min="' + a + '" max="' + b + '" step="' + st + '" value="' + S[k] + '" data-lvk="' + k + '"></label>';
    }).join('') + '</div>';
  }
  /* the machine against the five judges, in order (src/engines/levels.js climb): a level its row leaves open is the
     frontier, an open job, never a failure */
  function climbHtml() {
    if (!ready) return '';
    return SIDE.climbHtml(t('fid.grid.m.climbK', { thing: short(at.thing) }), SL.verdictsOf(at.thing, W), l => CELLS[at.thing][l].concept, { title: 'fid.grid.m.frontier', short: 'fid.grid.m.frontierS' });
  }
  /* the same level of the other machines: the same task, another principle */
  function othersHtml() {
    const list = MACHINE_THINGS.filter(o => o !== at.thing).map(o => { const a = CELLS[o][at.level][at.part];
      return a ? '<a href="' + esc(a) + '">' + esc(short(o)) + '</a>' : '<span class="lvm-front" title="' + esc(t('fid.grid.m.frontier')) + '">' + esc(short(o)) + '</span>'; });
    return '<p class="lvnear small">' + esc(t('fid.grid.m.others')) + ' ' + list.join(' · ') + '</p>';
  }
  function markHtml() {
    const base = GRID_FID[at.thing][at.level];
    if (at.level !== 'exact' || !W) return mark(base);
    return mark(markOf(W, 'alu', base).rec);
  }
  function sideHtml() {
    return SIDE.headHtml(at.thing, at.level, markHtml()) + challengeHtml() +
      '<p class="lvwords">' + esc(t('fid.grid.m.' + at.thing + '.' + at.level)) + '</p>' +
      SIDE.partsHtml(at.part, p => levelAddress(at.thing, at.level, p)) +
      '<p class="lvwords">' + esc(t('fid.grid.m.at.' + at.level + '.' + at.part)) + '</p>' +
      '<div data-lvread>' + readHtml() + '</div>' + dialsHtml() + climbHtml() + othersHtml();
  }
  function draw(all) {
    fig.innerHTML = picture();
    cap.textContent = t('fid.grid.m.cap.' + at.level);
    if (all) { side.innerHTML = sideHtml(); host.innerHTML = stripHtml(at); return; }
    /* the readouts and the line under them, together: neither is left behind twice */
    const r = side.querySelector('[data-lvread]'); if (r) r.innerHTML = readHtml();
    side.querySelectorAll('[data-lvv]').forEach(v => { v.textContent = dialVal(v.dataset.lvv); });
  }
  /* the spread runs a chip's worth of copies again: on release, not on every step */
  side.addEventListener('input', e => { const i = e.target.closest('input[data-lvk]'); if (!i) return; const k = i.dataset.lvk; S[k] = +i.value;
    if (k === 'spread') { side.querySelectorAll('[data-lvv="spread"]').forEach(v => { v.textContent = dialVal('spread'); }); return; } draw(false); });
  side.addEventListener('change', e => { const i = e.target.closest('input[data-lvk="spread"]'); if (!i) return; S.spread = +i.value; draw(false); });
  side.addEventListener('click', e => {
    /* the climb kept (#1236): your setting as it stands, signed; the slip's own buttons after */
    const kb = e.target.closest('[data-lvkeep]');
    if (kb && o.S) { const box = kb.closest('.lvkeep'), m = at.thing, r = keep(o.S, { kind: 'try', climb: m, plan: Object.assign({}, chOf(m)), words: '' }, 'climb ' + m, signOf(box));
      keepNo = r.ok ? null : refusal(r.r); if (r.ok && o.save) o.save(); draw(true); return; }
    if (o.S && e.target.closest('.lvkeep') && slipClick(e, o.S, () => { if (o.save) o.save(); draw(true); })) return;
    const b = e.target.closest('button[data-lvk]'); if (!b) return; const k = b.dataset.lvk;
    if (k === 'ch') { chOf(at.thing)[b.dataset.lvc] = +b.dataset.lvo; keepNo = null; } else S[k] = k === 'years' ? +b.dataset.lvo : b.dataset.lvo;
    draw(true); });
  return {
    show(thing, level, part) {
      at = { thing, level, part }; el.hidden = false; draw(true);
      /* the ledger, for the core's Exact and its climb; the harness runs once, a second or two, after the first frame,
         the picture waiting meanwhile */
      const go = () => { if (!el.hidden && ready) draw(true); };
      if (!W) ledgerP().then(go, go);
      if (!ready) setTimeout(() => { SL.engineering(); ready = true; if (W || at.thing !== SL.TODAY) go(); }, 30);
    },
    hide() { el.hidden = true; }
  };
}
