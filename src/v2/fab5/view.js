/* The factory at its levels (#895, #/level/fab/<level>/<part>, docs/ONE-WORLD.md §4, "The fab, at every level"): one
   level is one view, one goal, one judge, each with the same five parts (looks, concept, mechanism, model, what you
   set). Drawn here: Principle, Intuition, Engineering and Exact. Ensemble (fabs around the world, a ramp over years)
   draws nothing yet: the level strip shows it open. Today's line (#/line/<step>, a lit 3D bay that mixes goals) and its
   stations (#/fab/<step>) stay as they were, near Intuition and Engineering (NEAR in src/data/levels.js); the line
   before this view is kept on the branch claude/before-line-2026-12.

   Principle   no factory: a wafer round the same loop of ten steps once a layer; yield is each step's yield to the
               power of the steps (src/engines/fabloop.js loopOf), one ink and one accent. You set the layers and how
               good a step is; its challenge: a hundred layers with half the wafers good.
   Intuition   inside the machine that prints, larger than life: light through a mask, shrunk by the lens onto the
               resist, then the etch where the resist is open (src/engines/litho.js litho, resistLines); its figures
               rough and marked ~. You set the light and the line's width.
   Engineering the line as stations and queues, the bottleneck drawn as a wall, the time a layer takes against how full
               you run it (src/engines/fab.js line, summary, curve: factory physics), in ratios and ranges. You set the
               chip, how it prints, how full the line runs and a tool more at the bottleneck; its challenge: the most
               wafers a day with every layer under a day and a half (facts.json fab-cycle-time).
   Exact       a real line's figures as sourced (src/engines/fabloop.js NODES, SCANNER, STEPS_REAL; src/data/facts.json),
               nothing computed; it says plainly what it cannot claim (a bay's floor plan, its tools' sizes, the overhead
               track) and stays marked as waiting for the look of someone who works in a fab.
   Engines compute, this draws; words fab.lv.* (place) and fid.grid.* (atlas). createFab5(el) -> { show(level, part),
   hide() }. */
import { esc } from '../../core/esc.js';
import { t, fmtNum, fmtDate } from '../../core/i18n.js';
import { facts, factsNow } from '../../core/facts.js';
import { LEVELS, PARTS, NEAR, levelAddress } from '../../data/levels.js';
import { GRID as GRID_FID } from '../../data/fidelity.js';
import { mark } from '../fid.js';
import { stripHtml } from '../levelstrip.js';
import { LOOP_STEPS } from '../../engines/fabline.js';
import { loopOf, perStepFor, perStepOfNines, principlePasses, PRINCIPLE_START, PRINCIPLE_GOAL, STEPS_PER_LOOP, NODES, SCANNER, STEPS_REAL, nodeOf } from '../../engines/fabloop.js';
import { litho, resistLines, THRESHOLD, sourceOf } from '../../engines/litho.js';
import { line as fabLine, summary, curve, capacity, PRODUCTS } from '../../engines/fab.js';

const VW = 800, VH = 460;
const svg = (body, label) => '<svg class="lvsvg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>';
const tx = (x, y, s, cls = 'lvl', a = '') => '<text x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '" class="' + cls + '"' + (a ? ' ' + a : '') + '>' + esc(s) + '</text>';
const END = 'text-anchor="end"', MID = 'text-anchor="middle"';
const n = (v, d = 0) => fmtNum(+v, { maximumFractionDigits: d, minimumFractionDigits: d });
const sig = (v, s = 2) => fmtNum(+(+v).toPrecision(s));
const pctOf = v => fmtNum(v * 100, { maximumFractionDigits: v > 0.999 ? 3 : v > 0.99 ? 2 : 1 });
/* Intuition's figures: rough, to one figure, marked ~ (#877) */
const rough = v => t('lp.rough', { v: fmtNum(+(+v).toPrecision(1)) });
const W = k => t('fab.lv.' + k);
const line = (x1, y1, x2, y2, cls) => '<line x1="' + (+x1).toFixed(1) + '" y1="' + (+y1).toFixed(1) + '" x2="' + (+x2).toFixed(1) + '" y2="' + (+y2).toFixed(1) + '" class="' + cls + '"/>';
const rect = (x, y, w, h, cls, rx = 0) => '<rect x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' class="' + cls + '"/>';

/* ================= Principle: a wafer round one loop of steps ================= */
const ring = (cx, cy, r, P, on) => {
  let g = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="lvink"/>';
  LOOP_STEPS.forEach((s, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / STEPS_PER_LOOP, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), lx = cx + (r + 22) * Math.cos(a), ly = cy + (r + 22) * Math.sin(a) + 5;
    g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" class="' + (i === on ? 'lvdot' : 'f5step') + '"/>' + tx(lx, ly, t('fab.loop.' + s + '.t'), 'lvl mut', Math.cos(a) > 0.2 ? '' : Math.cos(a) < -0.2 ? END : MID); });
  /* the way round, an arrow head where the loop starts again */
  const a0 = -Math.PI / 2 - 0.16, hx = cx + r * Math.cos(a0), hy = cy + r * Math.sin(a0);
  return g + '<path d="M' + (hx - 9).toFixed(1) + ' ' + (hy - 7).toFixed(1) + ' L' + (hx + 3).toFixed(1) + ' ' + hy.toFixed(1) + ' L' + (hx - 9).toFixed(1) + ' ' + (hy + 7).toFixed(1) + '" class="lvacc thick"/>';
};
const PR = {
  looks: P => { let layers = ''; const k = Math.min(P.layers, 60), h = 300 / 60;
    for (let i = 0; i < k; i++) layers += line(560, 380 - i * h, 720, 380 - i * h, i === k - 1 ? 'lvacc' : 'lvink f5thin');
    return svg(ring(250, 230, 140, P, 3) + tx(250, 236, W('pr.wafer'), 'lvl acc', MID) + layers + tx(640, 410, t('fab.lv.pr.layers', { n: n(P.layers) }), 'lvl', MID) +
      tx(640, 432, t('fab.lv.pr.rounds', { n: n(P.layers) }), 'lvl mut', MID), W('pr.alt')); },
  concept: P => { const x0 = 80, x1 = 740, y0 = 400, y1 = 60, N = P.layers, X = k => x0 + (x1 - x0) * k / N, Y = v => y0 - (y0 - y1) * v;
    let d = 'M' + X(0) + ' ' + Y(1);
    for (let k = 1; k <= N; k++) d += 'H' + X(k).toFixed(1) + 'V' + Y(P.after(k)).toFixed(1);
    return svg(line(x0, y0, x1, y0, 'lvink') + line(x0, y0, x0, y1, 'lvink') + '<path d="' + d + 'V' + y0 + 'H' + x0 + 'Z" class="fillb"/><path d="' + d + '" class="lvacc thick"/>' +
      tx(x0 - 8, Y(1) + 5, '100%', 'lvl', END) + tx(x0 - 8, Y(0.5) + 5, '50%', 'lvl', END) + line(x0, Y(0.5), x1, Y(0.5), 'lvgrid') +
      tx(x1, y0 + 26, t('fab.lv.pr.axLoops', { n: n(N) }), 'lvl', END) + tx(x0 + 8, y1 - 14, W('pr.axGood')) +
      '<circle cx="' + X(N) + '" cy="' + Y(P.yield) + '" r="7" class="lvdot"/>' + tx(X(N) - 12, Y(P.yield) - 14, pctOf(P.yield) + '%', 'lvl big', END), W('pr.alt')); },
  mechanism: P => { const lost = Math.round(100 * (1 - P.yield)); let g = '';
    for (let i = 0; i < 100; i++) { const x = 90 + (i % 10) * 34, y = 70 + Math.floor(i / 10) * 34; g += '<circle cx="' + x + '" cy="' + y + '" r="12" class="' + (i < 100 - lost ? 'f5good' : 'f5lost') + '"/>'; }
    return svg(g + tx(470, 110, t('fab.lv.pr.each', { p: pctOf(P.perStep) }), 'lvl') + tx(470, 140, t('fab.lv.pr.over', { s: n(P.steps) }), 'lvl') +
      tx(470, 200, t('fab.lv.pr.left', { n: n(100 - lost) }), 'lvl big') + tx(470, 236, W('pr.mult'), 'lvl mut') +
      '<circle cx="480" cy="300" r="10" class="f5good"/>' + tx(498, 305, W('pr.kGood')) + '<circle cx="480" cy="332" r="10" class="f5lost"/>' + tx(498, 337, W('pr.kLost')), W('pr.alt')); },
  /* the closed form against the layers: your step's yield, and one nine worse and better */
  model: P => { const x0 = 90, x1 = 740, y0 = 400, y1 = 60, Lmax = 120, X = l => x0 + (x1 - x0) * l / Lmax, Y = v => y0 - (y0 - y1) * v;
    const path = y => { let d = ''; for (let l = 0; l <= Lmax; l += 2) d += (l ? 'L' : 'M') + X(l).toFixed(1) + ' ' + Y(loopOf(Math.max(1, l), y).yield * (l ? 1 : 1)).toFixed(1); return d; };
    let g = line(x0, y0, x1, y0, 'lvink') + line(x0, y0, x0, y1, 'lvink');
    for (let l = 0; l <= Lmax; l += 20) g += tx(X(l), y0 + 22, n(l), 'lvl', MID);
    for (const a of [0, 0.5, 1]) g += tx(x0 - 8, Y(a) + 5, n(a * 100) + '%', 'lvl', END);
    const nines = -Math.log10(1 - P.perStep);
    g += '<path d="' + path(perStepOfNines(nines - 1)) + '" class="lvink dash"/><path d="' + path(perStepOfNines(nines + 1)) + '" class="lvink dash"/><path d="' + path(P.perStep) + '" class="lvacc thick"/>';
    g += line(X(PRINCIPLE_GOAL.layers), Y(PRINCIPLE_GOAL.yield), X(PRINCIPLE_GOAL.layers), y0, 'lvdim') + line(x0, Y(PRINCIPLE_GOAL.yield), X(PRINCIPLE_GOAL.layers), Y(PRINCIPLE_GOAL.yield), 'lvdim') + tx(X(PRINCIPLE_GOAL.layers) + 8, Y(PRINCIPLE_GOAL.yield) - 8, W('pr.goal'), 'lvl mut');
    g += '<circle cx="' + X(Math.min(Lmax, P.layers)) + '" cy="' + Y(P.yield) + '" r="8" class="lvdot"/>';
    return svg(g + tx(x1, y0 + 46, W('pr.axLayers'), 'lvl', END) + tx(x0 + 8, y1 - 14, W('pr.axGood')) + tx(300, 336, W('pr.law'), 'lvl big') + tx(300, 362, W('pr.dashed'), 'lvl mut'), W('pr.alt')); }
};
PR.set = PR.model;

/* ================= Intuition: inside the machine that prints ================= */
const SRC = ['arf-imm', 'euv', 'high-na'];
/* the light across four lines of the grating, and the resist that stays where it stays dark */
function across(r, x0, x1) { const X = x => x0 + (x1 - x0) * (x + 2 * r.p) / (4 * r.p); return { X, kept: resistLines(r) }; }
const INT = {
  looks: (r, S) => { const mx = 400, bars = 7; let g = rect(330, 30, 140, 34, 'f5src', 8) + tx(480, 52, t('fab.lv.in.light', { v: rough(sourceOf(S.src).lam) }), 'lvl mut');
    /* the rays: from the source, through the mask's gaps, bent by the lens onto the wafer */
    for (let i = 0; i < bars; i++) { const x = 250 + i * 50; g += line(mx + (x - mx) * 0.3, 64, x + 18, 120, 'f5ray') + line(x + 18, 140, mx + (x + 18 - mx) * 0.55, 230, 'f5ray') + line(mx + (x + 18 - mx) * 0.55, 254, mx + (x + 18 - mx) * 0.25, 360, 'f5ray'); }
    for (let i = 0; i <= bars; i++) g += rect(232 + i * 50, 120, 36, 20, 'f5mask');
    g += '<ellipse cx="400" cy="242" rx="200" ry="16" class="f5lens"/>' + rect(190, 360, 420, 14, 'f5resist') + rect(190, 374, 420, 30, 'f5film') + rect(190, 404, 420, 20, 'f5wafer');
    return svg(g + tx(620, 134, W('in.mask'), 'lvl') + tx(620, 248, W('in.lens'), 'lvl') + tx(620, 371, W('in.resist'), 'lvl') + tx(620, 394, W('in.film'), 'lvl mut') + tx(620, 420, W('in.wafer'), 'lvl mut') +
      tx(24, 446, W('in.larger'), 'lvl mut'), W('in.alt')); },
  /* the mask's pattern, four times larger than what lands: the lens shrinks it onto the resist */
  concept: (r, S) => { let g = ''; const m = 5;
    for (let i = 0; i < m; i++) { const a = 120 + i * 120, b = 340 + i * 30; g += rect(a, 70, 60, 40, 'f5mask') + rect(b, 330, 15, 26, 'f5resistd') + line(a, 110, b, 330, 'lvdim') + line(a + 60, 110, b + 15, 330, 'lvdim'); }
    return svg(g + tx(60, 96, W('in.mask'), 'lvl', END) + tx(400, 220, W('in.shrink'), 'lvl acc', MID) + tx(330, 348, W('in.resist'), 'lvl', END) +
      tx(400, 400, t('fab.lv.in.lines', { v: rough(S.hp) }), 'lvl mut', MID), W('in.alt')); },
  /* how bright the light lands across the lines, where it passes the line the resist clears, and the etch below it */
  mechanism: r => { const x0 = 90, x1 = 620, A = across(r, x0, x1), y0 = 220, y1 = 50, mx = Math.max(1, ...Array.from({ length: 80 }, (_, i) => r.intensity(-2 * r.p + 4 * r.p * i / 79)));
    const Y = v => y0 - (y0 - y1) * Math.min(1.2, v / mx); let d = '';
    for (let i = 0; i <= 200; i++) { const x = -2 * r.p + 4 * r.p * i / 200; d += (i ? 'L' : 'M') + A.X(x).toFixed(1) + ' ' + Y(r.intensity(x)).toFixed(1); }
    let g = line(x0, y0, x1, y0, 'lvink') + '<path d="' + d + '" class="f5light thick"/>' + line(x0, Y(THRESHOLD), x1, Y(THRESHOLD), 'lvacc dash') + tx(x1 + 10, Y(THRESHOLD) + 5, W('in.clears'), 'lvl acc');
    /* the resist left (dark), and the film etched where it is open */
    g += rect(x0, 300, x1 - x0, 50, 'f5film');
    let open = x0; A.kept.forEach(([a, b]) => { const xa = A.X(a), xb = A.X(b); if (xa > open) g += rect(open, 300, xa - open, 36, 'f5etch'); g += rect(xa, 270, xb - xa, 30, 'f5resist'); open = xb; });
    if (open < x1) g += rect(open, 300, x1 - open, 36, 'f5etch');
    return svg(g + tx(x0, y1 - 14, W('in.bright')) + tx(x0 - 8, 290, W('in.resist'), 'lvl', END) + tx(x0 - 8, 330, W('in.film'), 'lvl mut', END) + tx(x0, 380, W('in.etched'), 'lvl mut') +
      tx((x0 + x1) / 2, 430, t('fab.lv.in.verdict.' + r.status), 'lvl big ' + (r.status === 'ok' ? 'good' : r.status === 'bad' ? 'bad' : ''), MID), W('in.alt')); }
};
INT.model = INT.mechanism; INT.set = INT.mechanism;

/* ================= Engineering: the line as stations and queues ================= */
const GROUPS = ['depo', 'litho', 'etch', 'clean', 'implant', 'anneal', 'cmp', 'metro'];
const ENG = {
  /* each tool group a station, its tools squares and its queue the lots waiting; the bottleneck a wall after it */
  looks: (E) => { const s = E.sum, wmax = Math.max(1, ...s.groups.map(g => g.wq)); let g = '';
    s.groups.forEach((G, i) => { const x = 40 + i * 92, tools = E.L[i].tools, wall = G.id === s.bottleneck;
      g += rect(x, 200, 78, 80, 'f5station' + (wall ? ' wall' : ''), 8) + tx(x + 39, 300, W('g.' + G.id), 'lvl', MID);
      for (let k = 0; k < tools; k++) g += rect(x + 8 + (k % 4) * 17, 212 + Math.floor(k / 4) * 17, 13, 13, 'f5tool', 2);
      const q = Math.min(8, Math.round(8 * G.wq / wmax)); for (let k = 0; k < q; k++) g += rect(x + 22, 186 - k * 14, 34, 10, 'f5lot', 2);
      if (wall) g += rect(x + 82, 120, 7, 180, 'f5wall'); });
    return svg(g + line(40, 340, 768, 340, 'lvink') + '<path d="M768 340 V372 H40 V340" class="lvink dash"/>' + tx(404, 396, t('fab.lv.en.round', { n: n(E.layers) }), 'lvl mut', MID) +
      tx(40, 70, W('en.queue'), 'lvl mut') + tx(768, 70, t('fab.lv.en.wallK', { g: W('g.' + s.bottleneck) }), 'lvl bad', END), W('en.alt')); },
  /* one group sets the pace: each group's capacity, the lowest a wall across, the starts under it */
  concept: (E) => { const caps = E.caps, mx = Math.max(...caps.map(c => c.c)) * 1.05, x0 = 150, x1 = 740, X = v => x0 + (x1 - x0) * v / mx; let g = '';
    caps.forEach((c, i) => { const y = 60 + i * 42; g += tx(x0 - 10, y + 20, W('g.' + c.id), 'lvl', END) + rect(x0, y + 4, X(c.c) - x0, 22, c.id === E.sum.bottleneck ? 'f5capw' : 'f5cap', 3); });
    const lo = Math.min(...caps.map(c => c.c));
    g += line(X(lo), 50, X(lo), 400, 'lvbad') + tx(X(lo) + 8, 420, W('en.pace'), 'lvl bad') + line(X(E.sum.starts), 50, X(E.sum.starts), 400, 'lvacc dash') + tx(X(E.sum.starts) - 8, 44, W('en.starts'), 'lvl acc', END);
    return svg(g + tx(x1, 446, W('en.axCap'), 'lvl mut', END), W('en.alt')); },
  /* full is slow: how busy each group is, and how long its lots wait */
  mechanism: (E) => { const x0 = 150, x1 = 600, X = u => x0 + (x1 - x0) * Math.min(1, u); let g = line(X(1), 46, X(1), 400, 'lvbad') + tx(X(1), 36, '100%', 'lvl bad', MID);
    E.sum.groups.forEach((G, i) => { const y = 60 + i * 42; g += tx(x0 - 10, y + 20, W('g.' + G.id), 'lvl', END) + rect(x0, y + 4, X(G.u) - x0, 22, G.id === E.sum.bottleneck ? 'f5capw' : 'f5cap', 3) +
      tx(x1 + 16, y + 20, t('fab.lv.en.wait', { h: sig(G.wq, 2) }), 'lvl mono'); });
    return svg(g + tx(x0, 430, W('en.axBusy'), 'lvl mut'), W('en.alt')); },
  /* the days a layer takes against how full the line runs: it climbs to a wall at full; the industry's band */
  model: (E) => { const x0 = 90, x1 = 740, y0 = 390, y1 = 50, Dmax = 4, X = l => x0 + (x1 - x0) * l, Y = d => y0 - (y0 - y1) * Math.min(1, d / Dmax);
    let g = rect(x0, Y(1.5), x1 - x0, Y(1) - Y(1.5), 'f5band') + tx(x0 + 8, Y(1.5) + 18, W('en.band'), 'lvl good') + line(x0, y0, x1, y0, 'lvink') + line(x0, y0, x0, y1, 'lvink');
    for (let l = 0; l <= 1.0001; l += 0.25) g += tx(X(l), y0 + 22, n(l * 100) + '%', 'lvl', MID);
    for (let d = 0; d <= Dmax; d++) g += tx(x0 - 8, Y(d) + 5, n(d), 'lvl', END);
    const pts = E.curve.filter(p => Number.isFinite(p.days)).map(p => [X(p.load), Y(p.days / E.layers)]);
    g += '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + '" class="lvacc thick"/>' + line(X(1), y0, X(1), y1, 'lvbad') + tx(X(1) - 6, y1 + 16, W('en.full'), 'lvl bad', END);
    if (Number.isFinite(E.sum.daysPerLayer)) g += '<circle cx="' + X(E.sum.load) + '" cy="' + Y(E.sum.daysPerLayer) + '" r="8" class="lvdot"/>';
    return svg(g + tx(x1, y0 + 46, W('en.axLoad'), 'lvl', END) + tx(x0 + 8, y1 - 14, W('en.axDays')), W('en.alt')); }
};
ENG.set = ENG.model;

/* ================= Exact: a real line's figures, as sourced ================= */
const EXA = {
  /* one layer's flow, step by step, each with the kind of tool that does it; a chip goes round it once a layer */
  looks: (N) => { let g = '<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>';
    LOOP_STEPS.forEach((s, i) => { const y = 40 + i * 36; g += tx(30, y, String(i + 1).padStart(2, '0'), 'lvl mono') + tx(70, y, t('fab.loop.' + s + '.t'), 'lvl mono big') + tx(250, y, t('fab.loop.' + s + '.gear'), 'lvl mono f5gear'); });
    return svg(g + tx(30, 418, t(N.layers[0] === N.layers[1] ? 'fab.lv.ex.times1' : 'fab.lv.ex.times', { a: n(N.layers[0]), b: n(N.layers[1]), node: W('ex.node.' + N.id), steps: n(STEPS_REAL.steps) }), 'lvl mono') + tx(30, 444, W('ex.src.flow'), 'lvl mut'), W('ex.alt')); },
  /* what a node asks: the layers and the days in the fab, by node, as reported */
  concept: (N) => { let g = '<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>'; const x0 = 200, X = l => x0 + 4 * l;
    NODES.forEach((M, i) => { const y = 70 + i * 110, on = M.id === N.id;
      g += tx(x0 - 16, y + 22, W('ex.node.' + M.id), 'lvl mono big', END) + rect(X(0), y, X(M.layers[1]) - X(0), 32, on ? 'f5capw' : 'f5cap', 3) +
        tx(X(M.layers[1]) + 10, y + 22, t(M.layers[0] === M.layers[1] ? 'fab.lv.ex.layers1' : 'fab.lv.ex.layers', { a: n(M.layers[0]), b: n(M.layers[1]) }), 'lvl mono') +
        tx(X(0), y + 58, M.days ? t(M.days[0] === M.days[1] ? 'fab.lv.ex.days1' : 'fab.lv.ex.days', { a: n(M.days[0]), b: n(M.days[1]) }) : W('ex.noDays'), 'lvl mono' + (M.days ? '' : ' mut')); });
    return svg(g + tx(30, 444, W('ex.src.nodes'), 'lvl mut'), W('ex.alt')); },
  /* the step every layer queues for: one scanner's wafers an hour, as its maker sells it */
  mechanism: (N) => { let g = '<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>';
    for (let i = 0; i < SCANNER.wph; i++) g += rect(60 + (i % 23) * 18, 60 + Math.floor(i / 23) * 26, 12, 18, 'f5lot', 2);
    return svg(g + tx(500, 120, t('fab.lv.ex.wph', { n: n(SCANNER.wph) }), 'lvl mono big') + tx(500, 150, W('ex.wphK'), 'lvl mono') +
      tx(500, 210, t(N.layers[0] === N.layers[1] ? 'fab.lv.ex.visits1' : 'fab.lv.ex.visits', { a: n(N.layers[0]), b: n(N.layers[1]) }), 'lvl mono') + tx(30, 444, W('ex.src.scanner'), 'lvl mut'), W('ex.alt')); }
};
/* Exact's model is its table of sourced figures, with their sources and the day each was checked */
EXA.model = N => { const F = factsNow() || {}; let g = '<rect width="' + VW + '" height="' + VH + '" class="lvcanvas"/>';
  [['fab-cycle-time', 'ex.f.cycle'], ['fab-steps', 'ex.f.steps'], ['euv-throughput', 'ex.f.scanner'], ['fab-build-time', 'ex.f.build']].forEach(([id, k], i) => { const f = F[id], y = 50 + i * 96;
    g += tx(30, y, W(k), 'lvl mono big') + tx(30, y + 26, f ? f.value : '…', 'lvl mono') + tx(30, y + 50, f ? t('fab.lv.ex.source', { s: f.source, d: fmtDate(f.verified) }) : '', 'lvl mut'); });
  return svg(g, W('ex.alt')); };
EXA.set = EXA.concept;

/* ================= the view ================= */
const DRAWN = ['principle', 'intuition', 'engineering', 'exact'];
const START = { layers: PRINCIPLE_START.layers, nines: PRINCIPLE_START.nines, src: 'euv', hp: 20, product: 'phone', print: 'euv', load: 0.85, tools: {}, node: 'n7' };
export function createFab5(el) {
  const S = Object.assign({}, START, { tools: {} });
  let at = { level: 'principle', part: 'looks' }, best = null;
  el.innerHTML = '<div class="lvv-in"><div class="lvpic"><div class="lvhost"></div><figure class="lvfig" data-lvfig></figure><p class="lvcap" data-lvcap></p></div><aside class="lvside" data-lvside></aside></div>';
  const fig = el.querySelector('[data-lvfig]'), cap = el.querySelector('[data-lvcap]'), side = el.querySelector('[data-lvside]'), host = el.querySelector('.lvhost');
  const pr = () => loopOf(S.layers, perStepOfNines(S.nines));
  const li = () => litho({ src: S.src, hp: S.hp, illum: 'dipole' });
  function eng() {
    const L = fabLine(S.tools, { print: S.print }), layers = PRODUCTS[S.product].layers, c = capacity(L, layers), sum = summary(L, layers, S.load * c);
    /* each group's own capacity, lots a day: the starts over how busy they keep it (u = starts × visits × hours ÷ tools up) */
    const caps = sum.groups.map(g => ({ id: g.id, c: g.u > 0 ? sum.starts / g.u : Infinity })).filter(g => Number.isFinite(g.c));
    return { L, layers, sum, caps, curve: curve(L, layers, 48, 0.98) };
  }
  function picture() {
    const L = at.level, p = at.part;
    if (L === 'principle') return PR[p](pr());
    if (L === 'intuition') return INT[p](li(), S);
    if (L === 'engineering') return ENG[p](eng());
    return EXA[p](nodeOf(S.node));
  }
  const pct = v => n(v * 100) + '%';
  const dialVal = k => k === 'layers' ? n(S.layers) : k === 'nines' ? pctOf(perStepOfNines(S.nines)) + '%' : k === 'hp' ? rough(S.hp) + ' nm' : k === 'load' ? pct(S.load) : '';
  const DIALS = { principle: [['layers', 1, 120, 1], ['nines', 1.5, 5, 0.05]], intuition: [['src'], ['hp', 8, 80, 1]], engineering: [['product'], ['print'], ['load', 0.3, 0.98, 0.01], ['tool']], exact: [['node']] };
  const OPTS = { src: SRC, product: Object.keys(PRODUCTS), print: ['duv', 'euv', 'highna'], node: NODES.map(x => x.id) };
  function dialsHtml() {
    return '<div class="lvdials">' + DIALS[at.level].map(([k, a, b, st]) => {
      const lab = '<span class="lvdk">' + esc(W('dial.' + k)) + '</span>';
      if (k === 'tool') { const s = eng().sum;
        return '<div class="lvdial">' + lab + '<span class="lvchips"><button type="button" class="lvc" data-f5tool>' + esc(t('fab.lv.en.addTool', { g: W('g.' + s.bottleneck) })) + '</button>' + (Object.keys(S.tools).length ? '<button type="button" class="lvc" data-f5reset>' + esc(W('en.resetTools')) + '</button>' : '') + '</span></div>'; }
      if (a != null) return '<label class="lvdial">' + lab + '<span class="lvdv" data-f5v="' + k + '">' + esc(dialVal(k)) + '</span><input type="range" min="' + a + '" max="' + b + '" step="' + st + '" value="' + S[k] + '" data-f5k="' + k + '"></label>';
      return '<div class="lvdial">' + lab + '<span class="lvchips" role="group" aria-label="' + esc(W('dial.' + k)) + '">' + OPTS[k].map(v => '<button type="button" class="lvc" data-f5k="' + k + '" data-f5o="' + v + '" aria-pressed="' + (v === S[k]) + '">' + esc(W(k + '.' + v)) + '</button>').join('') + '</span></div>';
    }).join('') + '</div>';
  }
  const dd = (k, v) => '<div><dt>' + esc(W(k)) + '</dt><dd>' + esc(v) + '</dd></div>';
  function readHtml() {
    if (at.level === 'principle') { const P = pr(); return '<dl class="lvread">' + dd('r.steps', n(P.steps)) + dd('r.yield', pctOf(P.yield) + '%') + dd('r.half', Number.isFinite(P.half) ? n(P.half) : '∞') + '</dl>'; }
    if (at.level === 'intuition') { const r = li(); return '<dl class="lvread">' + dd('r.light', rough(r.lam) + ' nm') + dd('r.line', rough(r.hp) + ' nm') + dd('r.prints', W('in.verdict.' + r.status)) + '</dl><p class="lvtool">' + esc(W('in.roughNote')) + '</p>'; }
    if (at.level === 'engineering') { const s = eng().sum, ok = Number.isFinite(s.daysPerLayer);
      return '<dl class="lvread">' + dd('r.out', sig(s.outWafers, 2)) + dd('r.perLayer', ok ? t('fab.lv.en.days', { d: sig(s.daysPerLayer, 2) }) : '∞') + dd('r.xf', ok ? '×' + sig(s.xFactor, 2) : '∞') + dd('r.wall', W('g.' + s.bottleneck)) + '</dl><p class="lvtool">' + esc(W('en.model')) + '</p>'; }
    return '<div class="f5cannot"><p class="kicker">' + esc(W('ex.cannotK')) + '</p><p class="small">' + esc(W('ex.cannot')) + '</p></div>';
  }
  /* the challenge comes first where the level has one, judged by the level's own model; your best kept */
  function challengeHtml() {
    if (at.level === 'principle') { const P = pr(), ok = principlePasses(P.layers, P.perStep);
      return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(W('chK')) + '</p><p class="lvcht">' + esc(W('pr.chT')) + '</p><p class="small">' +
        esc(ok ? t('fab.lv.pr.chYes', { p: pctOf(P.perStep) }) : P.layers < PRINCIPLE_GOAL.layers ? W('pr.chLayers') : t('fab.lv.pr.chNo', { y: pctOf(P.yield) })) + '</p></div>'; }
    if (at.level === 'engineering') { const s = eng().sum, ok = Number.isFinite(s.daysPerLayer) && s.daysPerLayer <= 1.5;
      if (ok && (best == null || s.outWafers > best + 1e-9)) best = s.outWafers;
      return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(W('chK')) + '</p><p class="lvcht">' + esc(W('en.chT')) + '</p><p class="small">' +
        esc(ok ? t('fab.lv.en.chYes', { n: sig(s.outWafers, 2) }) : W('en.chNo')) + (best != null ? ' ' + esc(t('fab.lv.en.chBest', { n: sig(best, 2) })) : '') + '</p></div>'; }
    return '';
  }
  function sideHtml() {
    const L = LEVELS.find(x => x.id === at.level), i = LEVELS.indexOf(L), near = (NEAR.fab || {})[at.level] || [];
    return '<p class="kicker">' + esc(t('fid.grid.v.k', { thing: t('fid.grid.thing.fab'), i: i + 1 })) + '</p>' +
      '<h2 class="lvt">' + esc(t(L.name)) + ' ' + mark(GRID_FID.fab[at.level]) + '</h2>' +
      '<p class="lvgoal">' + esc(t('fid.grid.v.goal', { goal: t(L.goal), gives: t(L.gives) })) + '</p>' +
      '<p class="lvjudge"><span>' + esc(t('fid.grid.v.judge')) + '</span> ' + esc(W(at.level + '.judge')) + '</p>' + challengeHtml() +
      '<nav class="lvparts" aria-label="' + esc(t('fid.grid.v.parts')) + '">' + PARTS.map(P => '<a href="' + esc(levelAddress('fab', at.level, P.id)) + '"' + (P.id === at.part ? ' aria-current="page"' : '') + '>' + esc(t(P.name)) + '</a>').join('') + '</nav>' +
      '<p class="lvwords">' + esc(W(at.level + '.' + at.part)) + '</p>' + readHtml() + dialsHtml() +
      (near.length ? '<p class="lvnear small">' + esc(t('fid.grid.v.near')) + ' ' + near.map(a => '<a href="' + esc(a) + '">' + esc(W('near.' + a.replace(/[^a-z]+/g, ''))) + '</a>').join(' · ') + '</p>' : '');
  }
  function draw(all) {
    fig.innerHTML = picture();
    cap.textContent = W(at.level + '.cap');
    if (all) { side.innerHTML = sideHtml(); host.innerHTML = stripHtml({ thing: 'fab', level: at.level, part: at.part }); return; }
    /* a dial moved: the picture, the readouts, the challenge and the dial's own value; the dial keeps its hand */
    const r = side.querySelector('.lvread, .f5cannot'); if (r) { const w = document.createElement('div'); w.innerHTML = readHtml(); r.nextElementSibling && r.nextElementSibling.classList.contains('lvtool') && r.nextElementSibling.remove(); r.replaceWith(...w.childNodes); }
    const c = side.querySelector('.lvch'); if (c) c.outerHTML = challengeHtml();
    side.querySelectorAll('[data-f5v]').forEach(v => { v.textContent = dialVal(v.dataset.f5v); });
  }
  side.addEventListener('input', e => { const i = e.target.closest('input[data-f5k]'); if (!i) return; S[i.dataset.f5k] = +i.value; draw(false); });
  side.addEventListener('click', e => {
    const b = e.target.closest('button[data-f5k]');
    if (b) { S[b.dataset.f5k] = b.dataset.f5o; return draw(true); }
    if (e.target.closest('[data-f5tool]')) { const s = eng().sum, L = fabLine(S.tools, { print: S.print }); S.tools[s.bottleneck] = L.find(g => g.id === s.bottleneck).tools + 1; return draw(true); }
    if (e.target.closest('[data-f5reset]')) { S.tools = {}; return draw(true); }
  });
  return {
    show(level, part) {
      at = { level: DRAWN.includes(level) ? level : 'principle', part: PARTS.some(P => P.id === part) ? part : 'looks' }; el.hidden = false; draw(true);
      if (at.level === 'exact' && !factsNow()) facts().then(() => { if (at.level === 'exact') draw(true); });
    },
    hide() { el.hidden = true; }
  };
}
export const FAB5_DRAWN = DRAWN;
