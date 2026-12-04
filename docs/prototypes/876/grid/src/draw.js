/* The drawings: one SVG string per level and part, in each level's own genre (docs/ONE-WORLD.md §4).
   Principle: a diagram, one ink and one accent, no light. Intuition: a lit frame, depth and glow. Engineering: an
   instrument, axes and curves. Exact: a tool's canvas, dense and plain. Ensemble: many translucent histories. */
import * as M from './model.js';

const W = 800, H = 460;
const svg = (body, cls, vb = `0 0 ${W} ${H}`) => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
const f = (x, n = 3) => (isFinite(x) ? Number(x).toPrecision(n).replace(/\.?0+e/, 'e') : '–');
const txt = (x, y, s, a = '') => `<text x="${x}" y="${y}" ${a}>${s}</text>`;
export const sup = n => String(n).replace(/-/g, '−').split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '−' ? '⁻' : c)).join('');
const tenTo = d => `10${sup(Math.round(d))}`;

/* ================= Principle: a barrier the gate lowers ================= */
const PX = 300;                       // px per eV
const B0 = 0.6;                       // the barrier at 0 V, in the drawing's units (eV)
const hill = vg => { const top = 300 - Math.max(0, B0 - vg) * PX; return { top, d: `M60 300 L290 300 C340 300 350 ${top} 400 ${top} C450 ${top} 460 360 510 360 L740 360` }; };
const ladder = (top, S) => { let s = ''; const step = S / 1000 * PX; let k = 0; for (let y = 300 - step; y > top - 0.5 && k < 14; y -= step, k++) s += `<line x1="372" x2="428" y1="${y}" y2="${y}" class="tick"/>`; return s; };
export const principle = {
  looks: P => { const h = hill(P.vg); return svg(`<path d="${h.d}" class="ink thick"/>
    <path d="M60 300 L290 300 L290 330 L60 330Z" class="sea"/><path d="M510 360 L740 360 L740 390 L510 390Z" class="sea"/>
    ${txt(70, 352, 'electrons waiting', 'class="lab"')}${txt(520, 412, 'where they go', 'class="lab"')}
    ${txt(400, h.top - 16, 'the barrier', 'class="lab acc" text-anchor="middle"')}
    <line x1="30" x2="30" y1="80" y2="400" class="ink arrow"/>${txt(40, 90, 'energy ↑', 'class="lab"')}`, 'pr'); },
  concept: P => { const h0 = hill(0), h = hill(P.vg); return svg(`<path d="${h0.d}" class="ink dash"/><path d="${h.d}" class="acc thick"/>
    <line x1="400" x2="400" y1="${h0.top + 6}" y2="${h.top - 6}" class="acc arrow"/>
    ${txt(412, (h0.top + h.top) / 2 + 5, `the gate lowers it by q×${f(P.vg, 2)} V`, 'class="lab acc"')}
    ${txt(60, 110, 'A barrier the gate lowers.', 'class="big"')}
    ${txt(60, 140, 'At 0 V (dashed) almost no electron gets over. Lower the hill, and more do.', 'class="lab"')}`, 'pr'); },
  mechanism: P => { const h = hill(P.vg), r = M.principle(P.vg, P.T); return svg(`<path d="${h.d}" class="ink thick"/>${ladder(h.top, r.S)}
    <g id="dots"></g>
    ${txt(60, 110, 'Heat gives each electron a random energy.', 'class="big"')}
    ${txt(60, 140, 'Only those with enough to clear the top get over.', 'class="lab"')}
    ${txt(60, 162, `Each red step up the hill is ${f(r.S, 3)} mV: ten times fewer electrons have that much.`, 'class="lab"')}
    ${txt(60, 422, 'Hops are drawn slower than real: ten times fewer for every four steps,', 'class="lab mut"')}
    ${txt(60, 444, 'so each step still shows. The count beside is exact.', 'class="lab mut"')}`, 'pr'); },
  model: P => { const r = M.principle(P.vg, P.T); const x0 = 90, x1 = 740, y0 = 400, y1 = 70, dmax = 0.6 * 1000 / r.S;
    const X = v => x0 + (x1 - x0) * v / 0.6, Y = d => y0 - (y0 - y1) * d / Math.max(dmax, 1);
    let ticks = ''; for (let d = 0; d <= dmax + 1e-9; d += 2) ticks += `<line x1="${x0 - 5}" x2="${x0}" y1="${Y(d)}" y2="${Y(d)}" class="ink"/>${txt(x0 - 10, Y(d) + 5, tenTo(d), 'class="lab" text-anchor="end"')}`;
    return svg(`<line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="ink"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="ink"/>${ticks}
    <line x1="${X(0)}" y1="${Y(0)}" x2="${X(0.6)}" y2="${Y(dmax)}" class="acc thick"/>
    <circle cx="${X(P.vg)}" cy="${Y(r.decades)}" r="7" class="accf"/>
    ${txt(x1, y0 + 30, 'gate voltage →', 'class="lab" text-anchor="end"')}${txt(x0 + 8, y1 + 6, 'current, against 0 V', 'class="lab"')}
    ${txt(430, 150, `current = 10^(V ÷ ${f(r.S, 3)} mV)`, 'class="big"')}
    ${txt(430, 180, `${f(r.S, 3)} mV = (k T / q) × ln 10, at ${Math.round(P.T)} K`, 'class="lab"')}`, 'pr'); }
};

/* ================= Intuition: a valve, larger than life ================= */
const gateW = L => 120 + 240 * (L - 0.15) / 0.85;
const block = (I, flow) => { const gw = gateW(I.L), cx = 400, gx = cx - gw / 2, o = Math.min(1, I.r.over / 1.2);
  return `<defs><linearGradient id="si" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6b85"/><stop offset="1" stop-color="#232c3c"/></linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8495b0"/><stop offset="1" stop-color="#6b7c98"/></linearGradient>
    <linearGradient id="gate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c46a"/><stop offset="1" stop-color="#9c7a2e"/></linearGradient>
    <radialGradient id="well" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#7fd3ff"/><stop offset="1" stop-color="#1f5f8a"/></radialGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
    <linearGradient id="chan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fe0ff" stop-opacity=".2"/><stop offset=".5" stop-color="#bff1ff" stop-opacity=".95"/><stop offset="1" stop-color="#7fe0ff" stop-opacity=".2"/></linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <rect width="${W}" height="${H}" fill="#0e1626"/>
    <ellipse cx="240" cy="40" rx="420" ry="160" fill="#2a3b5c" opacity=".55" filter="url(#soft)"/>
    <path d="M110 230 L690 230 L740 190 L160 190Z" fill="url(#top)"/>
    <path d="M110 230 L690 230 L690 420 L110 420Z" fill="url(#si)"/><path d="M690 230 L740 190 L740 380 L690 420Z" fill="#1b2230"/>
    <path d="M140 230 L${gx - 6} 230 L${gx - 6} 290 C${gx - 6} 315 ${gx - 40} 320 ${gx - 70} 320 L170 320 C150 320 140 305 140 290Z" fill="url(#well)" opacity=".9"/>
    <path d="M${gx + gw + 6} 230 L660 230 L660 290 C660 305 650 320 630 320 L${gx + gw + 70} 320 C${gx + gw + 40} 320 ${gx + gw + 6} 315 ${gx + gw + 6} 290Z" fill="url(#well)" opacity=".9"/>
    <rect x="${gx - 6}" y="231" width="${gw + 12}" height="10" fill="url(#chan)" opacity="${o}"/>
    <path d="M${gx} 222 L${gx + gw} 222 L${gx + gw + 30} 198 L${gx + 30} 198Z" fill="#c9e6ff" opacity=".55"/>
    <path d="M${gx} 222 L${gx + gw} 222 L${gx + gw} 150 L${gx} 150Z" fill="url(#gate)"/><path d="M${gx} 150 L${gx + gw} 150 L${gx + gw + 30} 126 L${gx + 30} 126Z" fill="#f6dc94"/>
    <path d="M${gx + gw} 222 L${gx + gw + 30} 198 L${gx + gw + 30} 126 L${gx + gw} 150Z" fill="#7a5f22"/>
    ${flow ? Array.from({ length: 6 }, (_, k) => `<line x1="${gx + gw * (k + .5) / 6}" x2="${gx + gw * (k + .5) / 6}" y1="226" y2="${226 + 10 + 22 * o}" class="field" opacity="${0.25 + 0.75 * o}"/>`).join('') : ''}
    <text x="${gx + gw / 2}" y="112" class="ilab" text-anchor="middle">gate</text><text x="${(140 + gx) / 2}" y="350" class="ilab" text-anchor="middle">source</text><text x="${(gx + gw + 660) / 2}" y="350" class="ilab" text-anchor="middle">drain</text>
    <text x="${gx + gw / 2}" y="${270 + 8}" class="ilab dim" text-anchor="middle">${o > 0.05 ? 'channel' : 'no channel'}</text>
    <g id="dots"></g>`; };
export const intuition = {
  looks: I => svg(block(I, false) + `<text x="24" y="440" class="ilab dim">larger than life: the insulator is drawn hundreds of times thicker than it is</text>`, 'in'),
  concept: I => { const off = { ...I, r: { ...I.r, over: 0 } }, on = { ...I, r: { ...I.r, over: 1.2 } };
    return svg(`<rect width="${W}" height="${H}" fill="#0e1626"/>
      <g transform="translate(0 40) scale(.5)">${block(off, false)}</g><g transform="translate(400 40) scale(.5)">${block(on, true)}</g>
      <text x="200" y="300" class="ilab" text-anchor="middle">gate low: closed</text><text x="600" y="300" class="ilab" text-anchor="middle">gate high: open</text>
      <text x="400" y="370" class="ibig" text-anchor="middle">The gate opens a channel, like a valve.</text>
      <text x="400" y="400" class="ilab dim" text-anchor="middle">Its voltage pulls electrons up under it; together they make a path from source to drain.</text>`, 'in'); },
  mechanism: I => svg(block(I, true) + `<text x="24" y="40" class="ibig">1 The gate's field pulls electrons to the surface.</text>
    <text x="24" y="66" class="ilab">2 Enough of them make a thin channel.  3 The drain's voltage pulls them across.</text>
    <text x="24" y="440" class="ilab dim">dots are not to scale: each one stands for a thousand electrons or more</text>`, 'in'),
  model: I => { const r = I.r, a = x => (x > 0 ? M.about(x) : 0);
    const row = (y, big, small) => `<text x="440" y="${y}" class="ibig">${big}</text><text x="440" y="${y + 24}" class="ilab dim">${small}</text>`;
    return svg(`<rect width="${W}" height="${H}" fill="#0e1626"/><g transform="translate(-40 60) scale(.58)">${block(I, true)}</g>
      ${row(120, r.open ? `about ${a(r.electrons).toLocaleString('en')} electrons` : 'no channel yet', 'in the channel at once (rough)')}
      ${row(200, r.open ? `about ${f(a(r.t * 1e12), 1)} ps` : '–', 'for one to cross (rough)')}
      ${row(280, r.open ? `about ${f(a(r.amps * 1e3), 1)} mA` : 'almost nothing', 'flowing, so: charge over time (rough)')}
      <text x="440" y="380" class="ilab dim">A toy: rough sizes, rounded to one figure.</text><text x="440" y="402" class="ilab dim">The exact current is at Exact, not here.</text>`, 'in'); }
};

/* ================= Engineering: the instrument ================= */
const axes = (x0, y0, x1, y1, xl, yl) => `<line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="ax"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="ax"/>
  <text x="${x1}" y="${y0 + 34}" class="mono" text-anchor="end">${xl}</text><text x="${x0 + 6}" y="${y1 - 8}" class="mono">${yl}</text>`;
const engPlot = (E, box, opts = {}) => { const [x0, y0, x1, y1] = box, lo = -13, hi = -2, X = v => x0 + (x1 - x0) * v, Y = l => y0 - (y0 - y1) * (Math.min(hi, Math.max(lo, l)) - lo) / (hi - lo);
  const path = pts => pts.map(([v, l], i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(l).toFixed(1)}`).join('');
  let grid = ''; for (let l = lo + 1; l <= hi; l += 2) grid += `<line x1="${x0}" x2="${x1}" y1="${Y(l)}" y2="${Y(l)}" class="grid"/><text x="${x0 - 8}" y="${Y(l) + 4}" class="mono sm" text-anchor="end">${tenTo(l)}</text>`;
  for (let v = 0; v <= 1.001; v += 0.2) grid += `<text x="${X(v)}" y="${y0 + 18}" class="mono sm" text-anchor="middle">${v.toFixed(1)}</text>`;
  const r = E.r, vt = r.vt;
  const s60 = E.limit / 1000, v0 = Math.max(0.02, vt - 0.22), l0 = M.engineering(E.spec, v0, E.T).at, v1 = Math.min(1, v0 + Math.min(6, hi - 1 - l0) * s60);
  const w60 = `<path d="M${X(v0)} ${Y(l0)} L${X(v1)} ${Y(l0 + (v1 - v0) / s60)} L${X(v0)} ${Y(l0 + (v1 - v0) / s60)}Z" class="steep"/><line x1="${X(v0)}" y1="${Y(l0)}" x2="${X(v1)}" y2="${Y(l0 + (v1 - v0) / s60)}" class="wall"/>`;
  return `${grid}${axes(x0, y0, x1, y1, 'gate voltage (V) →', 'current (A per µm)')}
    <path d="${path(E.refPts)}" class="ref"/>${w60}<path d="${path(E.pts)}" class="yours"/>
    ${opts.point === false ? '' : `<line x1="${X(E.V)}" x2="${X(E.V)}" y1="${y0}" y2="${y1}" class="vline"/><circle cx="${X(E.V)}" cy="${Y(E.at)}" r="6" class="dot"/>`}
    ${opts.labels === false ? '' : `<text x="${X(v0) - 8}" y="${Y(l0 + (v1 - v0) / s60) + 16}" class="mono sm wallt" text-anchor="end">the ${Math.round(E.limit)} mV line:</text><text x="${X(v0) - 8}" y="${Y(l0 + (v1 - v0) / s60) + 30}" class="mono sm wallt" text-anchor="end">nothing steeper (shaded)</text>
    <text x="${x1 - 4}" y="${Y(E.refPts[E.refPts.length - 1][1]) - 10}" class="mono sm reft" text-anchor="end">silicon fin, today</text>`}`; };
const device = (shape, x, y, s) => { const g = (d, c) => `<path d="${d}" class="${c}"/>`; const S = v => v * s;
  if (shape === 'fin') return `<g transform="translate(${x} ${y})">${g(`M${S(-60)} 0 H${S(60)}`, 'ax')}${g(`M${S(-14)} 0 V${S(-70)} H${S(14)} V0`, 'chanf')}${g(`M${S(-34)} 0 V${S(-90)} H${S(34)} V0 H${S(24)} V${S(-80)} H${S(-24)} V0Z`, 'gatef')}</g>`;
  if (shape === 'gaa' || shape === 'cfet') { let s2 = ''; const n = shape === 'cfet' ? 4 : 3; for (let k = 0; k < n; k++) s2 += g(`M${S(-30)} ${S(-20 - k * 26)} h${S(60)} v${S(-10)} h${S(-60)}Z`, 'chanf'); return `<g transform="translate(${x} ${y})">${g(`M${S(-60)} 0 H${S(60)}`, 'ax')}${g(`M${S(-40)} 0 V${S(-20 - n * 26)} H${S(40)} V0`, 'gatef op')}${s2}</g>`; }
  if (shape === 'sheet') return `<g transform="translate(${x} ${y})">${g(`M${S(-60)} 0 H${S(60)}`, 'ax')}${g(`M${S(-60)} ${S(-6)} h${S(120)} v${S(-3)} h${S(-120)}Z`, 'chanf')}${g(`M${S(-30)} ${S(-12)} h${S(60)} v${S(-40)} h${S(-60)}Z`, 'gatef')}</g>`;
  return `<g transform="translate(${x} ${y})">${g(`M${S(-70)} 0 H${S(70)} V${S(-24)} H${S(-70)}Z`, 'chanf')}${g(`M${S(-28)} ${S(-28)} h${S(56)} v${S(-50)} h${S(-56)}Z`, 'gatef')}${g(`M${S(-28)} ${S(-24)} h${S(56)} v${S(-4)} h${S(-56)}Z`, 'oxf')}</g>`; };
export const engineering = {
  looks: E => svg(`${device(E.spec.shape, 210, 330, 2.2)}<text x="210" y="380" class="mono" text-anchor="middle">${E.matName}, ${E.shapeName.toLowerCase()}</text>
    <text x="210" y="402" class="mono sm" text-anchor="middle">its shape, drawn plainly: gate, channel, insulator</text>
    ${engPlot(E, [470, 380, 760, 90], { labels: false })}`, 'en'),
  concept: E => { const x0 = 110, y0 = 390, x1 = 740, y1 = 90, lx = v => Math.log10(v), X = v => x0 + (x1 - x0) * (lx(v) + 2) / 3, Y = v => y0 - (y0 - y1) * (lx(v) + 1) / 2;
    let pts = ''; const used = [[X(1), Y(1) - 10]]; for (const m of M.MATERIALS) { if (!M.shapesFor(m).includes(E.spec.shape)) continue; const r = E.others[m.id]; if (!r || !r.clean) continue; const cx = X(Math.min(10, Math.max(0.01, r.speed))), cy = Y(Math.min(10, Math.max(0.1, r.energy))); let ly = cy + 4; while (used.some(([ux, uy]) => Math.abs(ux - cx) < 170 && Math.abs(uy - ly) < 14)) ly += 14; used.push([cx, ly]); pts += `<circle cx="${cx}" cy="${cy}" r="5" class="other"/><text x="${cx + 10}" y="${ly}" class="mono sm">${E.names[m.id]}</text>`; }
    const r = E.r; return svg(`<rect x="${X(1)}" y="${Y(1)}" width="${x1 - X(1)}" height="${y0 - Y(1)}" class="better"/>
      ${axes(x0, y0, x1, y1, 'speed, against the silicon fin →', 'energy a switch, against the silicon fin ↑')}
      <line x1="${X(1)}" x2="${X(1)}" y1="${y0}" y2="${y1}" class="grid"/><line x1="${x0}" x2="${x1}" y1="${Y(1)}" y2="${Y(1)}" class="grid"/>
      ${pts}<rect x="${X(1) - 6}" y="${Y(1) - 6}" width="12" height="12" class="refm"/><text x="${X(1) + 10}" y="${Y(1) - 10}" class="mono sm">silicon fin (today)</text>
      ${r.clean ? `<circle cx="${X(Math.min(10, Math.max(0.01, r.speed)))}" cy="${Y(Math.min(10, Math.max(0.1, r.energy)))}" r="8" class="dot"/>` : ''}
      <text x="${x1 - 8}" y="${y0 - 12}" class="mono sm" text-anchor="end">faster and cheaper</text>
      <text x="${x0}" y="36" class="big">Switching costs energy; speed follows current.</text>`, 'en'); },
  mechanism: E => { const r = E.r; return svg(`${engPlot(E, [90, 390, 450, 80], { point: false, labels: false })}
      <text x="500" y="110" class="big">Four numbers make a switch.</text>
      <text x="500" y="150" class="mono">swing S = m × ${Math.round(E.limit)} mV</text><text x="500" y="172" class="mono sm">m = ${f(r.m, 3)}: how firmly the gate holds it</text>
      <text x="500" y="210" class="mono">threshold ≈ ${f(r.vt, 2)} V</text><text x="500" y="232" class="mono sm">where it starts to turn on</text>
      <text x="500" y="270" class="mono">on-current ∝ mobility, saturated</text><text x="500" y="292" class="mono sm">past a limit, carriers stop speeding up</text>
      <text x="500" y="330" class="mono">floor: the band gap</text><text x="500" y="352" class="mono sm">no gap, no off (graphene)</text>`, 'en'); },
  model: E => svg(engPlot(E, [110, 400, 760, 60]), 'en')
};

/* ================= Exact: the tool's canvas ================= */
const RULE = id => M.D.rules.list.find(r => r.id === id).v;
export function layoutOf(Wd, L) {
  const enc = RULE('licon.5a'), lc = RULE('licon.1'), lg = RULE('licon.11'), sp = RULE('licon.2'), cap = RULE('poly.8'), pd = RULE('licon.14'), pe = RULE('licon.8'), le = RULE('li.5');
  const side = enc + lc + lg, dw = 2 * side + L, n = Math.max(1, Math.floor((Wd - 2 * enc + sp) / (lc + sp)));
  const col = n * lc + (n - 1) * sp, y0 = (Wd - col) / 2, cuts = [];
  for (const cx of [enc, dw - enc - lc]) for (let k = 0; k < n; k++) cuts.push([cx, y0 + k * (lc + sp)]);
  const pad = lc + 2 * pe, padY = Wd + pd - pe, padX = side + L / 2 - pad / 2;
  return { dw, n, cuts, li: [[enc, y0 - le, lc, col + 2 * le], [dw - enc - lc, y0 - le, lc, col + 2 * le]], poly: [side, -cap, L, padY + pe + cap], pad: [padX, padY, pad, pad], pcut: [padX + pe, padY + pe, lc, lc], side, enc, lc, lg, cap, pd };
}
export const exact = {
  looks: X => { const lay = layoutOf(X.W, X.L), spanX = lay.dw + 0.9, spanY = X.W + lay.pd + lay.pad[3] + lay.cap + 0.6, s = Math.min(560 / spanX, 380 / spanY), ox = 150 - (-0.45) * s, oy = 420 - 0.3 * s;
    const R = ([x, y, w, h], c) => `<rect x="${(ox + x * s).toFixed(1)}" y="${(oy - (y + h) * s).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" class="${c}"/>`;
    const dim = (x1, y1, x2, y2, label, id, side = 1) => { const a = [ox + x1 * s, oy - y1 * s], b = [ox + x2 * s, oy - y2 * s], h = y1 === y2;
      return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="dim"/><text x="${(a[0] + b[0]) / 2 + (h ? 0 : 8 * side)}" y="${(a[1] + b[1]) / 2 + (h ? 14 * side : 4)}" class="tmono" text-anchor="${h ? 'middle' : side > 0 ? 'start' : 'end'}">${label} <tspan class="rid">${id}</tspan></text>`; };
    let g = `<rect width="${W}" height="${H}" class="canvas"/><pattern id="dotg" width="${0.1 * s}" height="${0.1 * s}" patternUnits="userSpaceOnUse" x="${ox}" y="${oy}"><circle cx="0" cy="0" r=".8" class="gdot"/></pattern><rect width="${W}" height="${H}" fill="url(#dotg)"/>`;
    g += R([0, 0, lay.dw, X.W], 'diff') + R(lay.poly, 'poly') + R(lay.pad, 'poly') + R(lay.li[0], 'li') + R(lay.li[1], 'li');
    g += R([lay.pad[0] - 0.0, lay.pad[1] - 0.0, 0.27, 0.27].map((v, i) => (i < 2 ? v + (lay.pad[2] - 0.27) / 2 : v)), 'npc');
    for (const [x, y] of lay.cuts) g += R([x, y, lay.lc, lay.lc], 'cut');
    g += R([...lay.pcut], 'cut');
    g += dim(lay.side, -lay.cap - 0.12, lay.side + X.L, -lay.cap - 0.12, `L ${X.L.toFixed(3)}`, 'poly.1a', 1);
    g += dim(-0.18, 0, -0.18, X.W, `W ${X.W.toFixed(3)}`, '', -1);
    g += dim(lay.side + X.L + 0.1, -lay.cap, lay.side + X.L + 0.1, 0, `${lay.cap.toFixed(3)}`, 'poly.8', 1);
    g += dim(lay.enc + lay.lc, X.W + 0.1, lay.side, X.W + 0.1, `${lay.lg.toFixed(3)}`, 'licon.11', -1).replace('text-anchor="middle"', 'text-anchor="end"').replace(/<text x="([\d.]+)"/, (m, x) => `<text x="${+x - 20}"`);
    g += dim(lay.dw + 0.12, lay.cuts[lay.n].length ? lay.cuts[lay.n][1] : 0, lay.dw + 0.12, (lay.cuts[lay.n] ? lay.cuts[lay.n][1] : 0) + lay.lc, `${lay.lc.toFixed(3)}`, 'licon.1', 1);
    g += dim(lay.side + X.L + 0.3, X.W, lay.side + X.L + 0.3, X.W + lay.pd, `${lay.pd.toFixed(3)}`, 'licon.14', 1);
    g += `<text x="16" y="24" class="tmono hd">sky130_fd_pr__nfet_01v8 · W ${X.W.toFixed(2)} µm · L ${X.L.toFixed(2)} µm · ${lay.n * 2 + 1} contacts</text>
      <text x="16" y="42" class="tmono">drawn by this page to SkyWater's periphery rules (skywater-pdk ${M.D.rules.commit.slice(0, 7)}); not yet checked by a DRC tool</text>
      <g transform="translate(16 ${H - 18})" class="tmono">${[['diff', 'diff'], ['poly', 'poly'], ['li', 'li1'], ['cut', 'licon'], ['npc', 'npc']].map(([c, n], i) => `<rect x="${i * 92}" y="-10" width="12" height="12" class="${c}"/><text x="${i * 92 + 18}" y="0">${n}</text>`).join('')}<text x="470" y="0">µm</text></g>`;
    return svg(g, 'ex'); },
  concept: X => { const cs = M.corners(X.T, X.W, X.L), x0 = 110, y0 = 400, x1 = 760, y1 = 70;
    const lo = Math.log10(Math.min(...cs.map(c => c.ioff))) - 0.25, hi = Math.log10(Math.max(...cs.map(c => c.ioff))) + 0.25, a = Math.min(...cs.map(c => c.ion)) * 0.9, b = Math.max(...cs.map(c => c.ion)) * 1.08;
    const PX_ = c => x0 + (x1 - x0) * (Math.log10(c.ioff) - lo) / (hi - lo), PY = c => y0 - (y0 - y1) * (c.ion - a) / (b - a);
    const ord = ['ss', 'fs', 'ff', 'sf'].map(k => cs.find(c => c.c === k)), poly = ord.map(c => `${PX_(c)},${PY(c)}`).join(' ');
    return svg(`<rect width="${W}" height="${H}" class="canvas"/><polygon points="${poly}" class="hull"/>
      <line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="tax"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="tax"/>
      ${cs.map(c => `<circle cx="${PX_(c)}" cy="${PY(c)}" r="${c.c === X.c ? 8 : 5}" class="${c.c === X.c ? 'cpt on' : 'cpt'}"/><text x="${PX_(c) + 10}" y="${PY(c) - 8}" class="tmono">${c.c}</text>`).join('')}
      <g transform="translate(560 300)">${cs.map((c, i) => `<text x="0" y="${i * 18}" class="tmono ${c.c === X.c ? 'hd' : ''}">${c.c}   ${f(c.ion * 1e6).padStart(4)} µA   ${f(c.ioff * 1e12)} pA</text>`).join('')}</g>
      <text x="${x1}" y="${y0 + 32}" class="tmono" text-anchor="end">off-current per µm (pA, log) →</text><text x="${x0 + 6}" y="${y1 - 10}" class="tmono">on-current per µm (µA)</text>
      <text x="16" y="24" class="tmono hd">What the foundry guarantees: every transistor it makes lands inside its corners.</text>
      <text x="16" y="42" class="tmono">tt typical · ff fast · ss slow · fs, sf one fast and one slow (n-type first) · ${X.Tc} °C · W ${X.W} · L ${X.L}</text>`, 'ex'); },
  mechanism: X => { const e = M.exact(X.c, X.T, X.W, X.L), b = e.bin, um = v => (v * 1e6).toFixed(2);
    const lines = [`* the process's own model: BSIM4 (level ${b.level}, version ${b.version}), ${M.D.models.binCount} size bins`,
      `.model sky130_fd_pr__nfet_01v8__model.${b.bin} nmos`, `+ lmin = ${um(b.lmin)} µm   lmax = ${um(b.lmax)} µm`, `+ wmin = ${um(b.wmin)} µm   wmax = ${um(b.wmax)} µm`,
      `+ toxe = ${(b.toxe * 1e9).toFixed(3)} nm      the gate insulator`, `+ vth0 = ${b.vth0.toFixed(4)} V      a fitted value: not the threshold`, `+ u0   = ${b.u0.toFixed(4)}`, `+ … and about 250 more parameters in this bin`, '',
      `* what the tool measures from it, at ${X.c} · ${X.Tc} °C:`, `  threshold ${e.vtLin.toFixed(3)} V (100 nA × W/L, drain 0.05 V)`, '',
      `* the run`, `X1 d g 0 0 sky130_fd_pr__nfet_01v8 w=${X.W} l=${X.L}`, `.dc Vg 0 1.8 0.025      drains at 0.05 V and 1.8 V`, `ngspice ${M.D.tool.version} · sky130_fd_pr ${M.D.models.commit.slice(0, 7)} (${M.D.models.date})`];
    return svg(`<rect width="${W}" height="${H}" class="canvas"/>${lines.map((l, i) => `<text x="22" y="${36 + i * 25}" class="tmono ${l.startsWith('*') ? 'cm' : ''}">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`).join('')}`, 'ex'); },
  model: X => { const e = M.exact(X.c, X.T, X.W, X.L), x0 = 100, y0 = 400, x1 = 760, y1 = 60, lo = -13, hi = -3, Xv = v => x0 + (x1 - x0) * v / 1.8, Y = i => y0 - (y0 - y1) * (Math.log10(Math.max(i / X.W, 1e-16)) - lo) / (hi - lo);
    const P = I => I.map((i, k) => `${k ? 'L' : 'M'}${Xv(M.D.vg[k]).toFixed(1)} ${Math.max(y1, Y(i)).toFixed(1)}`).join('');
    let grid = ''; for (let l = lo; l <= hi; l++) grid += `<line x1="${x0}" x2="${x1}" y1="${Y(Math.pow(10, l) * X.W)}" y2="${Y(Math.pow(10, l) * X.W)}" class="tgrid"/><text x="${x0 - 8}" y="${Y(Math.pow(10, l) * X.W) + 4}" class="tmono" text-anchor="end">${tenTo(l)}</text>`;
    for (let v = 0; v <= 1.8001; v += 0.3) grid += `<text x="${Xv(v)}" y="${y0 + 18}" class="tmono" text-anchor="middle">${v.toFixed(1)}</text>`;
    return svg(`<rect width="${W}" height="${H}" class="canvas"/>${grid}<line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="tax"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="tax"/>
      <path d="${P(e.lin)}" class="tc2"/><path d="${P(e.sat)}" class="tc1"/>
      <line x1="${x0}" x2="${x1}" y1="${Y(e.icc)}" y2="${Y(e.icc)}" class="tcc"/><text x="${x1}" y="${Y(e.icc) - 6}" class="tmono" text-anchor="end">100 nA × W/L</text>
      <text x="${Xv(1.8) - 6}" y="${Y(e.sat[e.sat.length - 1]) + 18}" class="tmono" text-anchor="end">drain 1.8 V</text><text x="${Xv(1.8) - 6}" y="${Y(e.lin[e.lin.length - 1]) + 18}" class="tmono" text-anchor="end">drain 0.05 V</text>
      <text x="${x1}" y="${y0 + 36}" class="tmono" text-anchor="end">gate voltage (V) →</text><text x="${x0 + 6}" y="${y1 - 10}" class="tmono">drain current per µm of width (A)</text>
      <text x="16" y="24" class="tmono hd">ngspice ${M.D.tool.version} · sky130_fd_pr__nfet_01v8 · ${X.c} · ${X.Tc} °C · W ${X.W} µm · L ${X.L} µm</text>`, 'ex'); }
};

/* ================= Ensemble: many over time ================= */
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const gauss = r => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
const heat = z => { const t = Math.max(-1, Math.min(1, z / 3)); return t < 0 ? `rgb(${Math.round(90 + 60 * (1 + t))},${Math.round(140 + 50 * (1 + t))},${Math.round(230 - 20 * (1 + t))})` : `rgb(${Math.round(150 + 105 * t)},${Math.round(190 - 60 * t)},${Math.round(210 - 160 * t)})`; };
export const ensemble = {
  looks: S => { const r = rng(42), cols = 60, rows = 30, cw = 12, x0 = 40, y0 = 50; let g = `<rect width="${W}" height="${H}" class="enbg"/>`, worst = { z: -9 };
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const z = gauss(r); if (z > worst.z) worst = { z, i, j }; g += `<rect x="${x0 + j * cw}" y="${y0 + i * cw}" width="${cw - 1.5}" height="${cw - 1.5}" fill="${heat(z)}" opacity=".85"/>`; }
    g += `<rect x="${x0 + worst.j * cw - 3}" y="${y0 + worst.i * cw - 3}" width="${cw + 4.5}" height="${cw + 4.5}" class="worst"/>`;
    return svg(g + `<text x="40" y="34" class="emono">${(cols * rows).toLocaleString('en')} of this chip's ${M_fmt(S.copies)} copies, each a little different (threshold: lower blue, higher amber)</text>
      <text x="40" y="${y0 + rows * cw + 28}" class="emono">ringed: the highest of these. Across all ${M_fmt(S.copies)}, the highest sits ${f(S.r.zN, 2)} spreads out.</text>`, 'enx'); },
  concept: S => { const r = S.r, x0 = 70, x1 = 760, y0 = 380, mu = r.vt, sd = r.sigma, lo = mu - 4 * sd, hi = Math.max(r.limit + 2 * sd, mu + (r.zN + 1.5) * sd), X = v => x0 + (x1 - x0) * (v - lo) / (hi - lo);
    let d = ''; for (let k = 0; k <= 160; k++) { const v = lo + (hi - lo) * k / 160, z = (v - mu) / sd, y = y0 - 260 * Math.exp(-z * z / 2); d += `${k ? 'L' : 'M'}${X(v).toFixed(1)} ${y.toFixed(1)}`; }
    const wv = mu + r.zN * sd;
    return svg(`<rect width="${W}" height="${H}" class="enbg"/><path d="${d} L${x1} ${y0} L${x0} ${y0}Z" class="bell"/>
      <line x1="${X(r.limit)}" x2="${X(r.limit)}" y1="${y0}" y2="80" class="ewall"/><text x="${X(r.limit) + (X(r.limit) > 420 ? -8 : 8)}" y="96" class="emono" text-anchor="${X(r.limit) > 420 ? 'end' : 'start'}">the wall at ${f(S.V, 3)} V: thresholds past it cannot switch in time</text>
      <line x1="${X(wv)}" x2="${X(wv)}" y1="${y0}" y2="250" class="eworst"/><text x="${X(wv) + 6}" y="246" class="emono">the worst of ${M_fmt(S.copies)}</text>
      <line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="eax"/><text x="${x1}" y="${y0 + 30}" class="emono" text-anchor="end">a copy's threshold →</text>
      <text x="${x0}" y="50" class="ebig">No two alike, and the worst decides.</text>`, 'enx'); },
  mechanism: S => { const r = S.r, x0 = 70, x1 = 380, y0 = 380, y1 = 110, X = n => x0 + (x1 - x0) * (n - 1) / 9, Y = z => y0 - (y0 - y1) * z / 7;
    let p = ''; for (let k = 0; k <= 90; k++) { const n = 1 + 9 * k / 90; p += `${k ? 'L' : 'M'}${X(n).toFixed(1)} ${Y(M.zUpper(Math.pow(10, -n))).toFixed(1)}`; }
    const a0 = 450, a1 = 760, Xy = y => a0 + (a1 - a0) * y / 20, Yw = mv => y0 - (y0 - y1) * mv / 80;
    let q = ''; for (let k = 0; k <= 80; k++) { const y = 20 * k / 80; q += `${k ? 'L' : 'M'}${Xy(y).toFixed(1)} ${Yw(S.wear * Math.pow(y / 10, M.WEAR_EXP)).toFixed(1)}`; }
    return svg(`<rect width="${W}" height="${H}" class="enbg"/>
      <line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="eax"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="eax"/><path d="${p}" class="eline"/>
      <circle cx="${X(Math.log10(S.copies))}" cy="${Y(r.zN)}" r="6" class="edot"/>
      <text x="${x1}" y="${y0 + 28}" class="emono" text-anchor="end">copies on a chip (10¹ … 10¹⁰) →</text><text x="${x0}" y="${y1 - 14}" class="emono">how far out the worst sits (spreads)</text>
      <line x1="${a0}" x2="${a1}" y1="${y0}" y2="${y0}" class="eax"/><line x1="${a0}" x2="${a0}" y1="${y0}" y2="${y1}" class="eax"/><path d="${q}" class="eline guess"/>
      <text x="${a1}" y="${y0 + 28}" class="emono" text-anchor="end">years →</text><text x="${a0}" y="${y1 - 14}" class="emono">wear: its threshold rises (mV, a guess)</text>
      ${[0, 2, 4, 6].map(z => `<text x="${x0 - 8}" y="${Y(z) + 4}" class="emono" text-anchor="end">${z}</text>`).join('')}${[0, 40, 80].map(v => `<text x="${a0 - 8}" y="${Yw(v) + 4}" class="emono" text-anchor="end">${v}</text>`).join('')}${[0, 10, 20].map(y => `<text x="${Xy(y)}" y="${y0 + 16}" class="emono" text-anchor="middle">${y}</text>`).join('')}
      <text x="${x0}" y="50" class="ebig">More copies push the worst further out; years push every one up.</text>`, 'enx'); },
  model: S => { const r = S.r, x0 = 90, x1 = 760, y0 = 400, y1 = 70, Ymax = Math.max(...r.chips.map(c => c.worst)) + r.dv(20) + 0.01, Ymin = Math.min(r.vt, ...r.chips.map(c => c.worst)) - 0.01, Y = v => y0 - (y0 - y1) * (v - Ymin) / (Ymax - Ymin), Xy = y => x0 + (x1 - x0) * y / 20;
    let lines = ''; for (const c of r.chips) { const pts = []; for (let k = 0; k <= 40; k++) { const y = k * 0.5; pts.push([y, c.worst + r.dv(y)]); }
      const bad = c.fail !== null && c.fail <= S.years, d = pts.map(([y, v], i) => `${i ? 'L' : 'M'}${Xy(y).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      lines += `<path d="${d}" class="${bad ? 'hist bad' : 'hist'}" clip-path="url(#upto)"/><path d="${d}" class="hist later" clip-path="url(#after)"/>`; }
    lines = `<clipPath id="upto"><rect x="0" y="0" width="${Xy(S.years)}" height="${H}"/></clipPath><clipPath id="after"><rect x="${Xy(S.years)}" y="0" width="${W}" height="${H}"/></clipPath>` + lines;
    let ticks = ''; for (let y = 0; y <= 20; y += 5) ticks += `<text x="${Xy(y)}" y="${y0 + 18}" class="emono" text-anchor="middle">${y}</text>`;
    return svg(`<rect width="${W}" height="${H}" class="enbg"/>${lines}
      <line x1="${x0}" x2="${x1}" y1="${Y(r.limit)}" y2="${Y(r.limit)}" class="ewall"/><rect x="${x1 - 170}" y="${Y(r.limit) - 26}" width="170" height="20" rx="4" class="lblbg"/><text x="${x1 - 8}" y="${Y(r.limit) - 11}" class="emono" text-anchor="end">the wall at ${f(S.V, 3)} V</text>
      <line x1="${Xy(S.years)}" x2="${Xy(S.years)}" y1="${y0}" y2="${y1}" class="eyear"/>
      <line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="eax"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="eax"/>${ticks}
      <text x="${x1}" y="${y0 + 38}" class="emono" text-anchor="end">years in use →</text><text x="${x0 + 6}" y="${y1 - 10}" class="emono">each line: one chip's worst copy (${M.CHIPS} seeded chips)</text>`, 'enx'); }
};
function M_fmt(n) { const e = Math.round(Math.log10(n)); return e >= 4 ? `10${sup(e)}` : Math.round(n).toLocaleString('en'); }
export { M_fmt as fmtCopies, f as fmt };
