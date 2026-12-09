/* The factory at its levels (#895, #/level/fab/<level>/<part>, docs/ONE-WORLD.md §4, "The fab, at every level"): one
   level is one view, one goal, one judge, each with the same five parts (looks, concept, mechanism, model, what you
   set). Drawn here: all five. Today's line (#/line/<step>, a lit 3D bay that mixes goals) and its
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
               chip, how it prints, how full the line runs, its tools group by group (each with its price, fabloop.js
               TOOLS) and the die's size; its challenge (#1060): the cheapest good die with every layer under a day and
               a half (facts.json fab-cycle-time), beating the field's best (today's tools on their best route and load,
               fabloop.js toolsBar), judged by fabloop.js toolsPass; the verdict names the binding tool (bindingTool).
               What you set draws the die: the wafer's dies, those a speck hits, and the cost of a good die as the line
               fills, the tools' money counted (src/engines/fabloop.js toolDie, dieCurve: the chip engine's die model,
               never Principle's loop), and a second pattern's masks, steps and overlay (#1118, fabloop.js patternOf),
               read out as the chip's masks and the dies the overlay keeps; a split layer printed by litho-etch or by
               spacers (#1131, the pattern dial: fabloop.js spacerPasses, CUTS), drawn as a row of its lines above the
               wafer (splitGlyph) and read out as the finest layers. Your best is kept for each chip.
   Exact       a real line's figures as sourced (src/engines/fabloop.js NODES, SCANNER, STEPS_REAL; src/data/facts.json),
               nothing computed; it says plainly what it cannot claim (a bay's floor plan, its tools' sizes, the overhead
               track) and stays marked as waiting for the look of someone who works in a fab.
   Ensemble    fabs around the world and a new fab over years, counted over many cases, never one history
               (src/engines/fabworld.js planOf: every case made of sourced figures at both ends of their ranges): the
               advanced capacity by region, the days a fab takes to build by region, the ramp of your plan (building,
               the first wafers, full output, where the climb is not known) and how often it lands in time and in
               budget. You set where, how many modules and the year you start; its challenge: the most wafers a month
               at full, first wafers before July 2030 and in budget, in nine cases of ten.
   A way of making (#1209, #1210; src/engines/fabway.js): the chip, how its layers print (today's scanners, X-rays, a
   stamp, a writing beam) and how many wafers travel together, held across the five levels in this view's state and
   said in the address (?way=); the line Engineering sets is part of it. Each level is the judge the way meets there,
   today's line the bar: the climb (fabway.js judged, src/engines/levels.js climb) is listed beside every level and
   marked on the strip, and the field's ways (fabway.js FIELD) are starting points with their evidence, never the
   answer. One turnaround model (src/engines/fab.js turnaround): Principle's what you set draws the second loop, a try
   as a ring (masks, the line, test), yours inside today's, and the physics it checks; Engineering's model draws a year
   of tries and its challenge says the tries a year a line buys; Ensemble's ramp climbs try by try (fabway.js learnAt,
   an idea drawn). Intuition and Exact still show today's line; their cells of the way are their own tasks.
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
import { line as fabLine, summary, curve, capacity, PRODUCTS, LOT, turnaround } from '../../engines/fab.js';
import { judged, wayOf, WAY0, FIELD, PRINTS, REAL, REAL_LOT, wayParam, wayFrom, learnAt } from '../../engines/fabway.js';
import { rng } from '../../engines/fabkit.js';
import { lineOf, toolDie, dieCurve, today, DIE_SIZES, DIE_START, TOOLS, toolPrice, bindingTool, toolsBar, toolsPass, DAYS_LIMIT, PATTERNS, patternOf } from '../../engines/fabloop.js';
import { dies as chipDies, hits as chipHits, defects as chipSpecks, SIDES, WAFER, START as CHIP0 } from '../../engines/chip.js';
import { planOf, passes as ensPasses, REGIONS, WORLD, TARGET, SHARES, restOf, ENS_START, ENS_GOAL, LIMITS, NOW, SPREAD } from '../../engines/fabworld.js';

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
/* what you set at Principle, the second loop (#1209): a try as a ring, one lap a try (the masks, the line, the test),
   today's line outside and your way inside; the tries a year, and the physics the way is checked against */
const arc = (cx, cy, r, a0, a1) => { const p = a => [cx + r * Math.sin(a), cy - r * Math.cos(a)], [x0, y0] = p(a0), [x1, y1] = p(a1);
  return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1); };
const TRY_CLS = ['f5tmask', 'f5tmake', 'f5ttest'];
function tryRing(cx, cy, r, T, mine) {
  if (!Number.isFinite(T.days)) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="lvbad dash"/>';
  let a = 0, g = '';
  [T.mask, T.make, T.test].forEach((d, i) => { const b = a + 2 * Math.PI * d / T.days; if (d > 0) g += '<path d="' + arc(cx, cy, r, a + 0.02, Math.max(a + 0.03, b - 0.02)) + '" class="' + TRY_CLS[i] + (mine ? ' mine' + (i === 1 ? ' lvacc' : '') : '') + '"/>'; a = b; });
  return g;
}
const fDays = v => (Number.isFinite(v) ? n(v) : '∞');
const fTries = v => (v >= 10 ? n(v) : v >= 1 ? n(v, 1) : sig(v, 1));
PR.set = (P, J) => { const T0 = J.today.turn, T = J.run.turn, cx = 200, cy = 236, ph = J.why.principle, X0 = 420;
  let g = tryRing(cx, cy, 170, T0, false) + tryRing(cx, cy, 128, T, true);
  g += tx(cx, cy - 4, J.v.principle ? fTries(T.tries) : '—', 'lvl big f5mid', MID) + tx(cx, cy + 22, W(J.v.principle ? 'pr.try.perYear' : 'pr.try.cannot'), 'lvl mut', MID);
  /* a phone keeps the headings and the tries; the parts, the key and the physics are in the words (f5foot) */
  const row = (y, k, R, cls) => tx(X0, y, W('pr.try.' + k), 'lvl ' + cls) + tx(X0, y + 28, t('fab.lv.pr.try.tries', { n: fTries(R.tries), d: fDays(R.days) }), 'lvl') +
    tx(X0, y + 52, t('fab.lv.pr.try.parts', { m: n(R.mask), f: fDays(R.make), t: n(R.test) }), 'lvl mut f5foot');
  g += row(70, 'today', T0, 'f5today') + row(160, 'yours', T, 'acc');
  const key = (x, cls, k) => '<g class="f5foot">' + line(x, 262, x + 22, 262, cls + ' f5key') + tx(x + 30, 267, W('pr.try.' + k), 'lvl mut') + '</g>';
  g += key(X0, 'f5tmask', 'mask') + key(X0 + 110, 'f5tmake', 'make') + key(X0 + 230, 'f5ttest', 'test');
  g += tx(X0, 320, W('pr.try.physK'), 'lvl f5foot') + tx(X0, 346, ph.half ? t('fab.lv.pr.try.phys', { s: rough(ph.single), h: n(ph.half), k: n(ph.prints) }) : t('fab.lv.pr.try.physAny', { s: rough(ph.single) }), 'lvl mut f5foot');
  g += tx(X0, 380, W('pr.try.law'), 'lvl f5foot') + tx(X0, 404, W('pr.try.assume'), 'lvl mut f5foot');
  return svg(g, W('pr.try.alt')); };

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
  /* the days a layer takes against how full the line runs: it climbs to a wall at full; the industry's band. Under it,
     a year of tries (#1209): each try the masks, the line and the test, end to end, today's line and yours */
  model: (E) => { const x0 = 90, x1 = 740, y0 = 236, y1 = 44, Dmax = 4, X = l => x0 + (x1 - x0) * l, Y = d => y0 - (y0 - y1) * Math.min(1, d / Dmax);
    let g = rect(x0, Y(1.5), x1 - x0, Y(1) - Y(1.5), 'f5band') + tx(x0 + 8, Y(1.5) + 18, W('en.band'), 'lvl good') + line(x0, y0, x1, y0, 'lvink') + line(x0, y0, x0, y1, 'lvink');
    for (let l = 0; l <= 1.0001; l += 0.25) g += tx(X(l), y0 + 22, n(l * 100) + '%', 'lvl', MID);
    for (let d = 0; d <= Dmax; d++) g += tx(x0 - 8, Y(d) + 5, n(d), 'lvl', END);
    const pts = E.curve.filter(p => Number.isFinite(p.days)).map(p => [X(p.load), Y(p.days / E.layers)]);
    g += '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + '" class="lvacc thick"/>' + line(X(1), y0, X(1), y1, 'lvbad') + tx(X(1) - 6, y1 + 16, W('en.full'), 'lvl bad', END);
    if (Number.isFinite(E.sum.daysPerLayer)) g += '<circle cx="' + X(E.sum.load) + '" cy="' + Y(E.sum.daysPerLayer) + '" r="8" class="lvdot"/>';
    return svg(g + tx(x1, y0 + 40, W('en.axLoad'), 'lvl', END) + tx(x0 + 8, y1 - 14, W('en.axDays')) + yearOf(E), W('en.alt')); }
};
/* a year of tries, end to end (#1209): a row a line, each try its masks, its days in the line and its test; a try not
   done by the year's end faded. The heights are equal: how much a try teaches is Ensemble's guess, not Engineering's */
function yearOf(E) {
  const x0 = 150, x1 = 660, sx = (x1 - x0) / 365, YEAR = 365;
  let g = tx(x0, 300, W('en.yearK'), 'lvl mut f5foot') + line(x1, 306, x1, 436, 'lvdim') + tx(x1, 452, W('en.yearEnd'), 'lvl mut', MID);
  [[E.turn0, 'today', 318, false], [E.turn, 'yours', 380, true]].forEach(([T, k, y, mine]) => {
    g += tx(x0 - 12, y + 26, W('en.year.' + k), 'lvl' + (mine ? ' acc' : ''), END);
    if (!Number.isFinite(T.days)) { g += tx(x0, y + 26, W('en.yearNever'), 'lvl bad'); return; }
    let x = 0, k2 = 0;
    while (x < YEAR && k2 < 60) { let a = x; [T.mask, T.make, T.test].forEach((d, j) => { const w = Math.min(d, YEAR - a); if (w > 0) g += rect(x0 + a * sx, y, Math.max(0.8, w * sx - (j === 2 ? 2 : 0)), 40, 'f5y ' + TRY_CLS[j] + (mine ? ' mine' : '') + (x + T.days > YEAR ? ' f5fade' : ''), 2); a += d; }); x += T.days; k2++; }
    g += tx(x1 + 12, y + 26, t('fab.lv.en.yearN', { n: fTries(T.tries) }), 'lvl mono' + (mine ? ' acc' : ''));
  });
  return g;
}
/* what you set: the die. The wafer's dies, those a speck lands on (the chip engine's own wafer and specks), and what a
   good die costs against today's line as the line fills, past where a layer takes more than a day and a half */
ENG.set = (E) => { const cx = 190, cy = 225, R = 165, k = R / WAFER.R, ds = chipDies(E.size), hit = chipHits(E.size, CHIP0.gen);
  let g = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="f5waf"/>';
  /* the dies a second pattern's overlay loses (#1118): its share of the dies no speck hits, spread over the wafer in a
     fixed order, drawn lost but with no speck on them */
  const clear = ds.map((_, i) => i).filter(i => !hit[i]), lose = Math.round(clear.length * (1 - E.die.overlay));
  const r = rng(1118), order = clear.map(i => [r(), i]).sort((a, b) => a[0] - b[0]), ovl = new Set(order.slice(0, lose).map(x => x[1]));
  ds.forEach((d, i) => { g += rect(cx + (d[0] - 500) * k, cy + (d[1] - 500) * k, d[2] * k, d[3] * k, hit[i] || ovl.has(i) ? 'f5lost' : 'f5good'); });
  chipSpecks(CHIP0.gen).forEach(p => { g += '<circle cx="' + (cx + (p[0] - 500) * k).toFixed(1) + '" cy="' + (cy + (p[1] - 500) * k).toFixed(1) + '" r="2.2" class="f5speck"/>'; });
  g += tx(cx, cy + R + 30, t(lose ? 'fab.lv.en.diesOverlay' : 'fab.lv.en.diesGood', { g: n(clear.length), n: n(ds.length), k: n(lose) }), 'lvl', MID);
  g += splitGlyph(E.split);
  const x0 = 470, x1 = 770, y0 = 380, y1 = 70, Rmax = 3, X = l => x0 + (x1 - x0) * l, Y = r => y0 - (y0 - y1) * Math.min(1, r / Rmax);
  const slow = E.dcurve.find(p => !(p.daysPerLayer <= 1.5));
  if (slow) g += rect(X(slow.load), y1, X(1) - X(slow.load), y0 - y1, 'f5slow') + tx(X(slow.load) - 6, y1 + 18, W('en.slow'), 'lvl bad', END);
  g += line(x0, y0, x1, y0, 'lvink') + line(x0, y0, x0, y1, 'lvink') + line(x0, Y(1), x1, Y(1), 'lvdim') + tx(x0 + 6, Y(1) - 8, W('en.today'), 'lvl mut');
  /* the field's best: today's tools on their best route and load, the bar the challenge asks you to beat */
  if (Number.isFinite(E.bar)) g += line(x0, Y(E.bar), x1, Y(E.bar), 'lvgood dash') + tx(x0 + 6, Y(E.bar) + 18, t('fab.lv.en.barK', { x: sig(E.bar, 2) }), 'lvl good');
  for (const r of [0, 1, 2, 3]) g += tx(x0 - 8, Y(r) + 5, '×' + n(r), 'lvl', END);
  for (const l of [0, 0.5, 1]) g += tx(X(l), y0 + 22, n(l * 100) + '%', 'lvl', MID);
  g += '<path d="' + E.dcurve.filter(p => p.ratio <= Rmax).map((p, i) => (i ? 'L' : 'M') + X(p.load).toFixed(1) + ' ' + Y(p.ratio).toFixed(1)).join('') + '" class="lvacc thick"/>';
  g += '<circle cx="' + X(E.sum.load).toFixed(1) + '" cy="' + Y(E.die.ratio).toFixed(1) + '" r="8" class="lvdot"/>';
  return svg(g + tx(x1, y0 + 46, W('en.axLoad'), 'lvl', END) + tx(x0 - 40, y1 - 34, W('en.axCost')), W('en.dieAlt')); };

/* how the chip's finest layer is split (#1118, #1131), above the wafer: a row of its lines at its pitch. Litho-etch:
   every line printed by one of k masks, a colour each, so neighbours come from different exposures and sit only as
   close as the overlay lets them; spacers: every line grown on the side of a mandrel (dashed, pulled out), so the
   lines are one colour and placed by the film, and a cut (a short bar) ends a line where the circuit wants it */
function splitGlyph(P) {
  const x0 = 24, y0 = 12, h = 34, N = 12, dx = 10, w = 5, LE = ['f5tool', 'f5lot', 'f5mask', 'f5capw']; let g = '', label;
  if (P.pattern === 'sa') { const per = Math.pow(2, P.passes);
    for (let i = 0; i < N; i += per) g += rect(x0 + i * dx - 2, y0 - 3, (per - 1) * dx + w + 4, h + 6, 'f5lost', 2);
    for (let i = 0; i < N; i++) { const x = x0 + i * dx; if (i % 5 === 2) g += rect(x, y0, w, 12, 'f5good') + rect(x - 1.5, y0 + 14, w + 3, 5, 'f5wall') + rect(x, y0 + 21, w, h - 21, 'f5good'); else g += rect(x, y0, w, h, 'f5good'); }
    label = t('fab.lv.en.gSa', { name: W('en.sa.' + Math.min(3, P.passes)), c: n(P.cuts) });
  } else { const k = P.more ? P.exposures : 1;
    for (let i = 0; i < N; i++) g += rect(x0 + i * dx, y0, w, h, LE[i % k % LE.length]);
    label = P.more ? t('fab.lv.en.gLe', { k: n(k) }) : W('en.gOne'); }
  return g + tx(x0 + N * dx + 10, y0 + 13, W('en.gK'), 'lvl mut') + tx(x0 + N * dx + 10, y0 + 31, label, 'lvl mut');
}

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

/* ================= Ensemble: fabs around the world, a new fab over years, how often ================= */
/* a year as its quarter: Q3 2029 (a year is a name here, never grouped by thousands) */
const quarter = y => { const Y = Math.floor(y + 1e-9); return t('fab.lv.ens.q', { q: Math.min(4, Math.floor((y - Y) * 4) + 1), y: String(Y) }); };
/* a share as cases of ten, to a tenth where it is not whole: 9.4 in 10 */
const tenth = v => fmtNum(Math.round(v * 100) / 10, { maximumFractionDigits: 1 });
const yearAx = (X, y0, a, b) => { let g = ''; for (let y = a; y <= b; y++) g += line(X(y), y0, X(y), y0 + 6, 'lvink') + tx(X(y), y0 + 24, String(y), 'lvl', MID); return g; };
const ENS = {
  /* the world's advanced capacity (16/14 nm and below): a hundred squares in 2024 and as projected for 2027 */
  looks: () => { let g = ''; const cell = 25;
    SHARES.years.forEach((yr, j) => { const x0 = 70 + j * 360, y0 = 70, tw = SHARES.tw[j], us = SHARES.us[j];
      for (let i = 0; i < 100; i++) g += rect(x0 + (i % 10) * cell, y0 + Math.floor(i / 10) * cell, cell - 4, cell - 4, i < tw ? 'f5tw' : i < tw + us ? 'f5us' : 'f5rest', 3);
      g += tx(x0, y0 - 18, t(j ? 'fab.lv.ens.proj' : 'fab.lv.ens.year', { y: String(yr) }), 'lvl big'); });
    const key = (y, cls, k, i) => rect(70, y - 13, 16, 16, cls, 3) + tx(96, y, t('fab.lv.ens.' + k, { a: n(i === 2 ? restOf(0) : SHARES[k][0]), b: n(i === 2 ? restOf(1) : SHARES[k][1]) }));
    return svg(g + key(352, 'f5tw', 'tw', 0) + key(378, 'f5us', 'us', 1) + key(404, 'f5rest', 'rest', 2) + tx(70, 440, W('ens.src.shares'), 'lvl mut f5foot'), W('ens.alt')); },
  /* the days a fab takes from its first digging to its first production, region by region: averages of many fabs */
  concept: (P) => { const x0 = 230, x1 = 700, Dmax = 1000, X = d => x0 + (x1 - x0) * d / Dmax; let g = '';
    REGIONS.forEach((R, i) => { const y = 46 + i * 46, on = R.id === P.region;
      g += tx(x0 - 12, y + 19, W('region.' + R.id), 'lvl' + (on ? ' acc' : ''), END) + rect(x0, y + 4, X(R.days) - x0, 22, on ? 'f5you' : 'f5cap', 3) +
        line(X(R.days * SPREAD[0]), y + 15, X(R.days * SPREAD[1]), y + 15, 'f5whisk') + tx(x1 + 70, y + 20, n(R.days), 'lvl mono' + (on ? ' acc' : ''), END); });
    const yb = 46 + REGIONS.length * 46;
    g += line(X(WORLD.days), 36, X(WORLD.days), yb, 'lvink dash') + tx(X(WORLD.days), yb + 18, t('fab.lv.ens.world', { d: n(WORLD.days) }), 'lvl', MID) +
      line(X(TARGET.years * 365), 36, X(TARGET.years * 365), yb, 'lvgood dash') + tx(X(TARGET.years * 365) + 6, 30, W('ens.target'), 'lvl good', END);
    return svg(g + tx(x0, yb + 44, W('ens.axDays'), 'lvl mut') + tx(30, 446, W('ens.src.days'), 'lvl mut f5foot'), W('ens.alt')); },
  /* your plan over the years: building (its days, the spread assumed), the first wafers (every case a tick), and full
     output; the challenge's date a wall. From the first wafers the good dies climb a try at a time (#1209): each step one
     try of your way of making (fab.js turnaround), its height the share of good dies after that many tries against the
     share once learnt (fabway.js learnAt): an idea drawn, how much a try teaches being a guess */
  mechanism: (P, J) => { const a = NOW, b = NOW + 8, x0 = 80, x1 = 760, y0 = 360, y1 = 80, X = y => x0 + (x1 - x0) * (y - a) / (b - a), Wmax = Math.max(P.wpm, 20000) * 1.3, Y = w => y0 - (y0 - y1) * w / Wmax;
    let g = line(x0, y0, x1, y0, 'lvink') + yearAx(X, y0, a, b);
    const s = P.start, bA = s + P.build[0] / 365.25, bB = s + P.build[1] / 365.25;
    g += rect(X(s), y0 - 26, X(bA) - X(s), 20, 'f5build', 3) + rect(X(bA), y0 - 26, X(bB) - X(bA), 20, 'f5buildq', 3) + tx(X(s), y0 - 36, t('fab.lv.ens.building', { a: n(P.build[0]), b: n(P.build[1]) }), 'lvl');
    g += rect(X(P.out[0]), y1, X(P.out[1]) - X(P.out[0]), y0 - 30 - y1, 'fillb');
    const seen = new Set(); P.cases.forEach(c => { const x = X(c.out).toFixed(0); if (seen.has(x)) return; seen.add(x); g += line(+x, y0 - 4, +x, y0 + 4, 'lvtick'); });
    g += tx(X(P.out[0]), y1 - 10, t('fab.lv.ens.first', { a: quarter(P.out[0]), b: quarter(P.out[1]) }), 'lvl acc');
    g += line(X(P.out[1]), Y(P.wpm), x1, Y(P.wpm), 'lvacc thick') + tx(x1, Y(P.wpm) - 12, t('fab.lv.ens.full', { n: n(P.wpm) }), 'lvl', END);
    const T = J.run.turn.days, area = J.run.die.area, full = learnAt(1e3, area), t0 = (P.out[0] + P.out[1]) / 2;
    if (Number.isFinite(T) && T > 0) { let d = 'M' + X(t0).toFixed(1) + ' ' + Y(P.wpm * learnAt(0, area) / full).toFixed(1);
      for (let k = 1, y = t0; y < b && k < 80; k++) { y = Math.min(b, t0 + k * T / 365.25); d += 'H' + X(y).toFixed(1) + 'V' + Y(P.wpm * learnAt(k, area) / full).toFixed(1); }
      g += '<path d="' + d + '" class="lvink dash f5learn"/>' + tx(x1, y0 - 70, t('fab.lv.ens.learn', { d: n(T) }), 'lvl mut f5foot', END);
    } else g += tx(x1, Y(P.wpm) + 24, W('ens.never'), 'lvl bad', END);
    g += line(X(ENS_GOAL.by), y1 - 30, X(ENS_GOAL.by), y0, 'lvbad') + tx(X(ENS_GOAL.by) - 6, y0 + 46, W('ens.by'), 'lvl bad', END);
    return svg(g + tx(30, 40, t('fab.lv.ens.cost', { m: n(P.modules), a: n(P.cost[0]), b: n(P.cost[1]), c: n(P.budget[0]), d: n(P.budget[1]) }), 'lvl') + tx(30, 446, W('ens.minimal'), 'lvl mut f5foot'), W('ens.alt')); },
  /* how often: every case's first wafers, by quarter, in time and in budget, late, or over budget */
  model: (P) => { const a = Math.floor(P.out[0]), b = Math.max(Math.ceil(P.out[1] + 1e-9), Math.ceil(ENS_GOAL.by)), k = Math.max(1, Math.round((b - a) * 4));
    const bins = Array.from({ length: k }, () => ({ ok: 0, late: 0, over: 0 }));
    P.cases.forEach(c => { const i = Math.min(k - 1, Math.floor((c.out - a) * 4)); bins[i][!c.fits ? 'over' : c.late ? 'late' : 'ok']++; });
    const mx = Math.max(1, ...bins.map(x => x.ok + x.late + x.over)), x0 = 70, x1 = 470, y0 = 370, y1 = 70, bw = (x1 - x0) / k, Y = v => (y0 - y1) * v / mx;
    let g = line(x0, y0, x1, y0, 'lvink');
    bins.forEach((B, i) => { let y = y0; for (const [key, cls] of [['ok', 'f5ok'], ['late', 'f5late'], ['over', 'f5over']]) { const h = Y(B[key]); if (h > 0) g += rect(x0 + i * bw + 2, y - h, bw - 4, h, cls, 2); y -= h; } });
    const Xy = y => x0 + (x1 - x0) * (y - a) / (b - a);
    for (let q = 0; q <= k; q++) { const y = a + q / 4; if (Math.abs(y - Math.round(y)) < 1e-9) g += tx(Xy(y), y0 + 24, String(Math.round(y)), 'lvl', MID); }
    if (ENS_GOAL.by > a && ENS_GOAL.by < b) g += line(Xy(ENS_GOAL.by), y1 - 20, Xy(ENS_GOAL.by), y0, 'lvbad') + tx(Xy(ENS_GOAL.by), y1 - 28, W('ens.by'), 'lvl bad', MID);
    g += tx(510, 120, t('fab.lv.ens.inTen', { n: tenth(P.ok) }), 'lvl big') + tx(510, 148, W('ens.inTenK'), 'lvl mut');
    const key = (y, cls, k2) => rect(510, y - 13, 16, 16, cls, 3) + tx(536, y, W('ens.k.' + k2));
    return svg(g + key(220, 'f5ok', 'ok') + key(248, 'f5late', 'late') + key(276, 'f5over', 'over') + tx(x1, y0 + 46, W('ens.axOut'), 'lvl', END) + tx(x0, y1 - 40, t('fab.lv.ens.cases', { n: n(P.cases.length) }), 'lvl mut'), W('ens.alt')); }
};
ENS.set = ENS.model;

/* ================= the view ================= */
const DRAWN = ['principle', 'intuition', 'engineering', 'exact', 'ensemble'];
const START = { layers: PRINCIPLE_START.layers, nines: PRINCIPLE_START.nines, src: 'euv', hp: 20, product: WAY0.product, print: WAY0.print, pattern: WAY0.pattern, load: WAY0.load, tools: {}, die: WAY0.die, lot: WAY0.lot, node: 'n7',
  region: ENS_START.region, modules: ENS_START.modules, start: ENS_START.start };
/* the way of making in the address: ?way=<chip>.<print>.<lot> (fabway.js wayParam), on the factory row's own cells */
const wayInHash = h => { const m = /[?&]way=([^&]+)/.exec(String(h || '')); return m ? wayFrom(decodeURIComponent(m[1])) : null; };
const VERDICT = s => (s === true ? 'yes' : s === false ? 'no' : 'open');
export function createFab5(el) {
  const S = Object.assign({}, START, { tools: {} });
  let at = { level: 'principle', part: 'looks' }, bestEns = null;
  const bests = {};
  const bars = {};
  el.innerHTML = '<div class="lvv-in"><div class="lvpic"><div class="lvhost"></div><figure class="lvfig" data-lvfig></figure><p class="lvcap" data-lvcap></p></div><aside class="lvside" data-lvside></aside></div>';
  const fig = el.querySelector('[data-lvfig]'), cap = el.querySelector('[data-lvcap]'), side = el.querySelector('[data-lvside]'), host = el.querySelector('.lvhost');
  const pr = () => loopOf(S.layers, perStepOfNines(S.nines));
  /* the way of making held across the levels (fabway.js): one object, judged once a change */
  const way = () => wayOf({ product: S.product, print: S.print, pattern: S.pattern, lot: S.lot, load: S.load, tools: S.tools, die: S.die });
  let judgedKey = '', judgedVal = null;
  const judge = () => { const w = way(), k = JSON.stringify(w); if (k !== judgedKey) { judgedKey = k; judgedVal = judged(w); } return judgedVal; };
  const li = () => litho({ src: S.src, hp: S.hp, illum: 'dipole' });
  function eng() {
    const layers = PRODUCTS[S.product].layers, L = lineOf(S.tools, { print: S.print, pattern: S.pattern, lot: S.lot }, layers), c = capacity(L, layers), sum = summary(L, layers, S.load * c);
    /* each group's own capacity, lots a day: the starts over how busy they keep it (u = starts × visits × hours ÷ tools up) */
    const caps = sum.groups.map(g => ({ id: g.id, c: g.u > 0 ? sum.starts / g.u : Infinity })).filter(g => Number.isFinite(g.c));
    /* the die (what you set): its yield and the cost of a good one with the tools' money counted (fabloop.js toolDie); the
       field's best to beat (toolsBar, the same for every die size: kept by the chip) and the tool that binds the cost */
    if (!(layers in bars)) bars[layers] = toolsBar(layers);
    return { L, layers, sum, caps, curve: curve(L, layers, 48, 0.98), size: S.die, die: toolDie(L, sum, today(layers), S.die), dcurve: dieCurve(L, layers, S.die, 48),
      bar: bars[layers], binds: bindingTool(L, sum, layers, S.die), split: patternOf(sum, L.print, L.pattern), turn: turnaround(sum, S.print), turn0: turnaround(today(layers), 'euv') };
  }
  const ens = () => planOf({ region: S.region, modules: S.modules, start: S.start });
  function picture() {
    const L = at.level, p = at.part;
    if (L === 'principle') return PR[p](pr(), judge());
    if (L === 'intuition') return INT[p](li(), S);
    if (L === 'engineering') return ENG[p](eng());
    if (L === 'ensemble') return ENS[p](ens(), judge());
    return EXA[p](nodeOf(S.node));
  }
  const pct = v => n(v * 100) + '%';
  const dialVal = k => k === 'layers' ? n(S.layers) : k === 'nines' ? pctOf(perStepOfNines(S.nines)) + '%' : k === 'hp' ? rough(S.hp) + ' nm' : k === 'load' ? pct(S.load) : k === 'modules' ? n(S.modules) : k === 'start' ? String(S.start) : k === 'lot' ? t(S.lot === 1 ? 'fab.lv.way.lot1' : 'fab.lv.way.lotN', { n: n(S.lot) }) : '';
  const DIALS = { principle: [['layers', 1, 120, 1], ['nines', 1.5, 5, 0.05]], intuition: [['src'], ['hp', 8, 80, 1]], engineering: [['pattern'], ['load', 0.3, 0.98, 0.01], ['tool'], ['die']], exact: [['node']],
    ensemble: [['region'], ['modules', LIMITS.modules[0], LIMITS.modules[1], 1], ['start', LIMITS.start[0], LIMITS.start[1], 1]] };
  /* the way of making, the same row at every level (#1210): the chip, how it prints, the wafers that travel together */
  const WAY_DIALS = [['product'], ['print'], ['lot', 1, LOT, 1]];
  const OPTS = { src: SRC, product: Object.keys(PRODUCTS), print: PRINTS, pattern: PATTERNS, node: NODES.map(x => x.id), die: DIE_SIZES, region: REGIONS.map(r => r.id) };
  const optName = (k, v) => k === 'die' ? t('fab.lv.die', { mm: n(SIDES[v]) }) : W(k + '.' + v);
  const NUMERIC = ['die'];
  function dialsHtml(list = DIALS[at.level]) {
    return '<div class="lvdials">' + list.map(([k, a, b, st]) => {
      const lab = '<span class="lvdk">' + esc(W('dial.' + k)) + '</span>';
      if (k === 'tool') { const E = eng(), s = E.sum;
        /* a tool more at the wall, as before; then every group, a tool fewer or more, its price in its title (#1060) */
        const group = G => { const g = W('g.' + G.id), price = t(TOOLS[G.id].guess ? 'fab.lv.en.toolGuess' : 'fab.lv.en.toolPrice', { g, usd: sig(toolPrice(G.id, S.print), 2) });
          return '<span class="lvchips"><button type="button" class="lvc" data-f5tool-g="' + G.id + '" data-f5d="-1" aria-label="' + esc(t('fab.lv.en.toolLess', { g })) + '"' + (G.tools <= 1 ? ' disabled' : '') + '>−</button>' +
            '<button type="button" class="lvc" data-f5tool-g="' + G.id + '" data-f5d="1" title="' + esc(price) + '" aria-label="' + esc(t('fab.lv.en.toolMore', { g }) + ' · ' + price) + '">' + esc(t('fab.lv.en.toolN', { g, n: n(G.tools) })) + '</button></span>'; };
        return '<div class="lvdial">' + lab + '<span class="lvchips"><button type="button" class="lvc" data-f5tool>' + esc(t('fab.lv.en.addTool', { g: W('g.' + s.bottleneck) })) + '</button>' + (Object.keys(S.tools).length ? '<button type="button" class="lvc" data-f5reset>' + esc(W('en.resetTools')) + '</button>' : '') + '</span>' +
          '<span class="lvchips" role="group" aria-label="' + esc(W('dial.tool')) + '">' + E.L.map(group).join('') + '</span></div>'; }
      if (a != null) return '<label class="lvdial">' + lab + '<span class="lvdv" data-f5v="' + k + '">' + esc(dialVal(k)) + '</span><input type="range" min="' + a + '" max="' + b + '" step="' + st + '" value="' + S[k] + '" data-f5k="' + k + '"></label>';
      return '<div class="lvdial">' + lab + '<span class="lvchips" role="group" aria-label="' + esc(W('dial.' + k)) + '">' + OPTS[k].map(v => '<button type="button" class="lvc" data-f5k="' + k + '" data-f5o="' + v + '" aria-pressed="' + (v === S[k]) + '">' + esc(optName(k, v)) + '</button>').join('') + '</span></div>';
    }).join('') + '</div>';
  }
  /* the chip's masks, and how many more or fewer than today's line prints it with (#1118) */
  const masksVal = d => d.extraMasks ? t('fab.lv.en.masks', { n: n(d.masks), d: (d.extraMasks > 0 ? '+' : '−') + n(Math.abs(d.extraMasks)) }) : n(d.masks);
  const dd = (k, v) => '<div><dt>' + esc(W(k)) + '</dt><dd>' + esc(v) + '</dd></div>';
  /* how the finest layers split: not at all, k masks each by litho-etch, or by spacers with their cut masks (#1131) */
  const splitVal = P => !P.more ? W('en.splitNone') : P.pattern === 'sa' ? t('fab.lv.en.splitSa', { n: n(P.extra), name: W('en.sa.' + Math.min(3, P.passes)), c: n(P.cuts) }) : t('fab.lv.en.splitLe', { n: n(P.extra), k: n(P.exposures) });
  function readHtml() {
    if (at.level === 'principle') { const P = pr(); return '<dl class="lvread">' + dd('r.steps', n(P.steps)) + dd('r.yield', pctOf(P.yield) + '%') + dd('r.half', Number.isFinite(P.half) ? n(P.half) : '∞') + '</dl>'; }
    if (at.level === 'intuition') { const r = li(); return '<dl class="lvread">' + dd('r.light', rough(r.lam) + ' nm') + dd('r.line', rough(r.hp) + ' nm') + dd('r.prints', W('in.verdict.' + r.status)) + '</dl><p class="lvtool">' + esc(W('in.roughNote')) + '</p>'; }
    if (at.level === 'engineering') { const E = eng(), s = E.sum, ok = Number.isFinite(s.daysPerLayer);
      return '<dl class="lvread">' + dd('r.out', sig(s.outWafers, 2)) + dd('r.perLayer', ok ? t('fab.lv.en.days', { d: sig(s.daysPerLayer, 2) }) : '∞') + dd('r.xf', ok ? '×' + sig(s.xFactor, 2) : '∞') + dd('r.wall', W('g.' + s.bottleneck)) +
        (at.part === 'set' ? dd('r.money', '×' + sig(E.die.money, 3)) + dd('r.toolShare', pct(E.die.toolShare)) + dd('r.dieYield', pctOf(E.die.yield) + '%') + dd('r.masks', masksVal(E.die)) + dd('r.overlay', pctOf(E.die.overlay) + '%') + dd('r.split', splitVal(E.split)) +
          dd('r.goodDie', t('fab.lv.en.cost', { x: sig(E.die.ratio, 2), usd: sig(E.die.usd, 2) })) : '') +
        '</dl><p class="lvtool f5turn">' + esc(t('fab.lv.en.turn', { m: n(E.turn.mask), f: fDays(E.turn.make), t: n(E.turn.test), d: fDays(E.turn.days), n: fTries(E.turn.tries), n0: fTries(E.turn0.tries) })) + '</p>' +
        '<p class="lvtool">' + esc(W(at.part === 'set' ? 'en.dieModel' : 'en.model')) + '</p>' + (at.part === 'set' ? '<p class="lvtool">' + esc(W('en.toolNote')) + '</p><p class="lvtool">' + esc(W('en.patternNote')) + '</p><p class="lvtool">' + esc(W('en.saNote')) + '</p>' : ''); }
    if (at.level === 'ensemble') { const P = ens();
      return '<dl class="lvread">' + dd('ens.r.ok', t('fab.lv.ens.inTen', { n: tenth(P.ok) })) + dd('ens.r.out', quarter(P.out[0]) + ' – ' + quarter(P.out[1])) + dd('ens.r.wpm', n(P.wpm)) +
        dd('ens.r.cost', t('fab.lv.ens.bn', { a: n(P.cost[0]), b: n(P.cost[1]) })) + dd('ens.r.budget', t('fab.lv.ens.bn', { a: n(P.budget[0]), b: n(P.budget[1]) })) + '</dl><p class="lvtool">' + esc(W('ens.model')) + '</p><p class="lvtool">' + esc(W('ens.sources')) + '</p>'; }
    return '<div class="f5cannot"><p class="kicker">' + esc(W('ex.cannotK')) + '</p><p class="small">' + esc(W('ex.cannot')) + '</p></div>';
  }
  /* the challenge comes first where the level has one, judged by the level's own model; your best kept */
  function challengeHtml() {
    if (at.level === 'principle') { const P = pr(), ok = principlePasses(P.layers, P.perStep);
      return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(W('chK')) + '</p><p class="lvcht">' + esc(W('pr.chT')) + '</p><p class="small">' +
        esc(ok ? t('fab.lv.pr.chYes', { p: pctOf(P.perStep) }) : P.layers < PRINCIPLE_GOAL.layers ? W('pr.chLayers') : t('fab.lv.pr.chNo', { y: pctOf(P.yield) })) + '</p></div>'; }
    /* Engineering's (#1060): the cheapest good die, the tools' money counted, every layer in a day and a half, beating the
       field's best; judged by the engine (fabloop.js toolsPass), your best the lowest kept; the verdict names the binding tool */
    /* the challenge is for today's tools: a way of printing no line runs yet (its price a guess) is judged by the climb,
       never credited here */
    if (at.level === 'engineering' && !REAL[S.print]) { const E = eng();
      return '<div class="lvch"><p class="kicker">' + esc(W('chK')) + '</p><p class="lvcht">' + esc(W('en.chT')) + '</p><p class="small">' + esc(t('fab.lv.en.chNew', { p: W('print.' + S.print) })) +
        ' ' + esc(t('fab.lv.en.chTries', { n: fTries(E.turn.tries), n0: fTries(E.turn0.tries) })) + '</p></div>'; }
    if (at.level === 'engineering') { const E = eng(), s = E.sum, d = E.die, ok = toolsPass(s, d, E.bar), slow = !(s.daysPerLayer <= DAYS_LIMIT), g = W('g.' + E.binds);
      if (ok && (bests[E.layers] == null || d.ratio < bests[E.layers] - 1e-9)) bests[E.layers] = d.ratio;
      const best = bests[E.layers] ?? null;
      const bind = t(E.binds === s.bottleneck ? 'fab.lv.en.bindWall' : 'fab.lv.en.bindLeast', { g });
      return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(W('chK')) + '</p><p class="lvcht">' + esc(W('en.chT')) + '</p><p class="small">' +
        esc(slow ? W('en.chNo') : t(ok ? 'fab.lv.en.chYes' : 'fab.lv.en.chDear', { x: sig(d.ratio, 3), bar: sig(E.bar, 3) })) + ' ' + esc(bind) + (best != null ? ' ' + esc(t('fab.lv.en.chBest', { x: sig(best, 3) })) : '') +
        ' ' + esc(t('fab.lv.en.chTries', { n: fTries(E.turn.tries), n0: fTries(E.turn0.tries) })) + '</p></div>'; }
    if (at.level === 'ensemble') { const P = ens(), ok = ensPasses(P);
      if (ok && (bestEns == null || P.wpm > bestEns)) bestEns = P.wpm;
      return '<div class="lvch' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(W('chK')) + '</p><p class="lvcht">' + esc(W('ens.chT')) + '</p><p class="small">' +
        esc(t(ok ? 'fab.lv.ens.chYes' : 'fab.lv.ens.chNo', { n: n(P.wpm), k: tenth(P.ok) })) + (bestEns != null ? ' ' + esc(t('fab.lv.ens.chBest', { n: n(bestEns) })) : '') + '</p></div>'; }
    return '';
  }
  /* the way of making (#1210): its row of choices, and the field's ways as starting points with their evidence (a claim
     dashed, #706), each saying how high it climbs; never the answer */
  /* the evidence is the fact's kind; a fact not filed yet is said so, never given a kind */
  const evidenceOf = F => { const f = (factsNow() || {})[F.fact]; return (f && f.kind) || 'unsourced'; };
  function wayHtml() {
    const climbOf = F => { const c = judged(wayOf(F.way)).c; return t('fab.lv.way.reach.' + c.verdict, { level: c.at ? t(LEVELS.find(L => L.id === c.at).name) : '' }); };
    return '<div class="f5way"><p class="kicker">' + esc(W('way.k')) + '</p><p class="small muted">' + esc(W('way.lead')) + '</p>' + dialsHtml(WAY_DIALS) +
      '<div class="lvdial"><span class="lvdk">' + esc(W('way.from')) + '</span><span class="lvchips" role="group" aria-label="' + esc(W('way.from')) + '">' +
      '<button type="button" class="lvc" data-f5today>' + esc(W('way.today')) + '</button>' +
      FIELD.map(F => { const ev = evidenceOf(F); return '<button type="button" class="lvc f5field ev-' + esc(ev) + '" data-f5field="' + F.id + '" title="' + esc(W('field.' + F.id + '.d') + ' · ' + climbOf(F)) + '">' +
        esc(W('field.' + F.id)) + ' <span class="f5ev">' + esc(W('ev.' + ev)) + '</span></button>'; }).join('') + '</span></div></div>';
  }
  /* the judges the way climbs, in order (src/engines/levels.js climb), each a link to its level's concept; the words of
     the judge at the level you are on; levels past a stop are not reached */
  function whyHtml(J) {
    const w = J.why[at.level], o = J.run.way, R = J.run, ratio = v => sig(v, 2);
    if (!w) return W(at.level === 'ensemble' && J.v.exact ? 'way.ens' : 'way.off');
    if (at.level === 'principle') return t('fab.lv.way.pr.' + (w.key === 'ok' && !w.half ? 'any' : w.key), { s: rough(w.single), h: n(w.half || 0), k: n(w.prints) });
    if (at.level === 'intuition') return W('way.in.' + o.print);
    if (at.level === 'engineering') { const said = x => t('fab.lv.way.en.' + x, { x: ratio(x.startsWith('tries') ? w.tries : w.cost) });
      return t('fab.lv.way.en.' + (w.key === 'no' && !w.loses.length ? 'same' : w.key), { wins: w.wins.map(said).join(W('way.and')), loses: w.loses.map(x => said(x + 'Lose')).join(W('way.and')),   /* i18n-ok: a key's tail */ d: fDays(R.turn.days), d0: fDays(J.today.turn.days) }); }
    if (at.level === 'exact') return w.key === 'frontier' ? t('fab.lv.way.ex.frontier', { none: w.none.map(x => t('fab.lv.way.none.' + x, { k: n(REAL_LOT) })).join('; ') }) : W('way.ex.' + w.key);
    return W('way.ens');
  }
  function climbHtml() {
    const J = judge(), v = J.v, c = J.c, stop = c.verdict === 'no' ? LEVELS.findIndex(L => L.id === c.at) : -1;
    return '<div class="lvclimb f5climb"><p class="kicker">' + esc(W('way.climbK')) + '</p><ol>' + LEVELS.map((L, i) => { const s = stop >= 0 && i > stop ? 'off' : VERDICT(v[L.id]);
      return '<li class="' + s + (L.id === at.level ? ' at' : '') + '" data-f5j="' + L.id + '"><a href="' + esc(levelAddress('fab', L.id, 'concept')) + '">' + esc(t(L.judge)) + '</a><span>' + esc(s === 'off' ? W('way.offK') : t('fid.grid.v.verdict.' + s)) + '</span></li>'; }).join('') +
      '</ol><p class="small f5why">' + esc(whyHtml(J)) + '</p><p class="small muted">' + esc(t('fid.grid.v.climb.' + c.verdict, { level: c.at ? t(LEVELS.find(L => L.id === c.at).name) : '', next: c.next ? t(LEVELS.find(L => L.id === c.next).name) : '' })) + '</p></div>';
  }
  /* the strip shows how high the way climbed: each level marked by its judge's verdict */
  function markStrip() {
    const J = judge(), c = J.c, stop = c.verdict === 'no' ? LEVELS.findIndex(L => L.id === c.at) : -1;
    host.querySelectorAll('.lvstrip [data-lv]').forEach(a => { const i = LEVELS.findIndex(L => L.id === a.dataset.lv), s = stop >= 0 && i > stop ? 'off' : VERDICT(J.v[a.dataset.lv]);
      a.classList.remove('f5yes', 'f5no', 'f5open', 'f5off'); a.classList.add('f5' + s); a.dataset.f5verdict = s; });
  }
  /* the way in the address, on the row's own cells: replaced, never a new entry of the history */
  function syncAddress() {
    if (el.hidden || !/^#\/level\/fab\//.test(location.hash)) return;
    const p = wayParam(way()), want = levelAddress('fab', at.level, at.part) + (p ? '?way=' + p : '');
    if (location.hash !== want) history.replaceState(history.state, '', want);
  }
  function sideHtml() {
    const L = LEVELS.find(x => x.id === at.level), i = LEVELS.indexOf(L), near = (NEAR.fab || {})[at.level] || [];
    return '<p class="kicker">' + esc(t('fid.grid.v.k', { thing: t('fid.grid.thing.fab'), i: i + 1 })) + '</p>' +
      '<h2 class="lvt">' + esc(t(L.name)) + ' ' + mark(GRID_FID.fab[at.level]) + '</h2>' +
      '<p class="lvgoal">' + esc(t('fid.grid.v.goal', { goal: t(L.goal), gives: t(L.gives) })) + '</p>' +
      '<p class="lvjudge"><span>' + esc(t('fid.grid.v.judge')) + '</span> ' + esc(W(at.level + '.judge')) + '</p>' + challengeHtml() +
      '<nav class="lvparts" aria-label="' + esc(t('fid.grid.v.parts')) + '">' + PARTS.map(P => '<a href="' + esc(levelAddress('fab', at.level, P.id)) + '"' + (P.id === at.part ? ' aria-current="page"' : '') + '>' + esc(t(P.name)) + '</a>').join('') + '</nav>' +
      '<p class="lvwords">' + esc(W(at.level + '.' + at.part)) + (at.level === 'engineering' && at.part === 'set' ? ' ' + esc(W('en.setDie')) : '') + '</p>' + readHtml() + dialsHtml() + wayHtml() + climbHtml() +
      (near.length ? '<p class="lvnear small">' + esc(t('fid.grid.v.near')) + ' ' + near.map(a => '<a href="' + esc(a) + '">' + esc(W('near.' + a.replace(/[^a-z]+/g, ''))) + '</a>').join(' · ') + '</p>' : '');
  }
  function draw(all) {
    fig.innerHTML = picture();
    cap.textContent = W(at.level + '.cap');
    if (all) { side.innerHTML = sideHtml(); host.innerHTML = stripHtml({ thing: 'fab', level: at.level, part: at.part }); markStrip(); syncAddress(); return; }
    /* a dial moved: the picture, the readouts, the challenge and the dial's own value; the dial keeps its hand */
    const r = side.querySelector('.lvread, .f5cannot'); if (r) { const w = document.createElement('div'); w.innerHTML = readHtml(); while (r.nextElementSibling && r.nextElementSibling.classList.contains('lvtool')) r.nextElementSibling.remove(); r.replaceWith(...w.childNodes); }
    const c = side.querySelector('.lvch'); if (c) c.outerHTML = challengeHtml();
    side.querySelectorAll('[data-f5v]').forEach(v => { v.textContent = dialVal(v.dataset.f5v); });
    const cl = side.querySelector('.f5climb'); if (cl) cl.outerHTML = climbHtml();
    markStrip(); syncAddress();
  }
  side.addEventListener('input', e => { const i = e.target.closest('input[data-f5k]'); if (!i) return; S[i.dataset.f5k] = +i.value; draw(false); });
  side.addEventListener('click', e => {
    const b = e.target.closest('button[data-f5k]');
    if (b) { S[b.dataset.f5k] = NUMERIC.includes(b.dataset.f5k) ? +b.dataset.f5o : b.dataset.f5o; return draw(true); }
    const tg = e.target.closest('button[data-f5tool-g]');
    if (tg) { const id = tg.dataset.f5toolG, G = fabLine(S.tools, { print: S.print }).find(g => g.id === id); S.tools[id] = Math.max(1, G.tools + (+tg.dataset.f5d || 1)); return draw(true); }
    if (e.target.closest('[data-f5tool]')) { const s = eng().sum, L = fabLine(S.tools, { print: S.print }); S.tools[s.bottleneck] = L.find(g => g.id === s.bottleneck).tools + 1; return draw(true); }
    if (e.target.closest('[data-f5reset]')) { S.tools = {}; return draw(true); }
    /* a starting point: today's line, or one of the field's ways on today's line (its chip, its print, its lot) */
    const fd = e.target.closest('[data-f5field], [data-f5today]');   /* i18n-ok: a selector */
    if (fd) { const F = FIELD.find(x => x.id === fd.dataset.f5field), w = Object.assign({}, WAY0, { product: S.product, die: S.die }, F ? F.way : {});
      Object.assign(S, { product: w.product, print: w.print, pattern: w.pattern, lot: w.lot, load: w.load, tools: {}, die: w.die }); return draw(true); }
  });
  return {
    show(level, part) {
      at = { level: DRAWN.includes(level) ? level : 'principle', part: PARTS.some(P => P.id === part) ? part : 'looks' }; el.hidden = false;
      /* the way said in the address wins; an address with none keeps the way held */
      const w = wayInHash(location.hash); if (w) Object.assign(S, w);
      draw(true);
      /* the field's evidence is read from its facts (#706): drawn again once they are in */
      if (!factsNow()) facts().then(() => { if (!el.hidden) draw(true); });
    },
    hide() { el.hidden = true; }
  };
}
export const FAB5_DRAWN = DRAWN;
