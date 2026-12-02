/* The core question cards' pictures (src/v2/qcard.js), ported from docs/prototypes/cards/src/inst1.js: Perfect fails,
   Digital meets physical, Whole beats parts, Trust without inspection, Efficiency fuels use. Each is
   { u0, v0?, hstep?, setup?(S), frame(g, S) → { reads, cap? } }; g: c (the canvas), W, H, box, u, v, P (the palette),
   lab(x, y, words, class, align). Nothing moves by itself: a picture is drawn again only when its controls change.
   Words: qc.<id>.l.* (on the picture, as HTML) and qc.<id>.r.* (its measures), src/i18n/en/cards.json. Every measure
   comes from an engine (#550); Perfect fails, Whole beats parts and Efficiency fuels use show the single case and the
   whole law side by side, stacked on a phone (#551, the prototype's round two). */
import { t } from '../core/i18n.js';
import { exhaust } from '../engines/floor.js';
import { wafer, lateAt, wire } from '../engines/lens.js';
import { blockOk, VOTER } from '../engines/redundancy.js';
import { rebound } from '../engines/bet.js';
import { clamp, lerp, rng, gauss, disc, big, times, pct, oneIn, howLong, whole } from './qckit.js';

const w = (id, k, v) => t('qc.' + id + '.' + k, v);
export const PICS = {};

/* ---- Perfect fails: one drawing, one wafer of copies, and the spread of when each one's slowest signal arrives
   (wafer() and lateAt() of src/engines/lens.js) ---- */
PICS.perfect = {
  u0: 0.615,
  setup(S) { S.n = 14; S.d = wafer(rng(7), S.n); },
  frame(g, S) {
    const { c, P, box: B } = g, T = lerp(1.32, 0.8, g.u), wide = B.w > 520, M = lateAt(S.d, T);
    /* the wafer: every copy where it was made, darker the closer it comes to late */
    const Wd = wide ? Math.min(B.h, B.w * 0.4) : Math.min(B.h * 0.42, B.w * 0.5), wx = wide ? B.x : B.x + (B.w - Wd) / 2, wy = wide ? B.y + (B.h - Wd) / 2 : B.y, cs = Wd / S.n;
    c.strokeStyle = P.line; c.lineWidth = 1; disc(c, wx + Wd / 2, wy + Wd / 2, Wd / 2); c.stroke();
    for (const k of S.d) { const fail = k.d > T;
      c.globalAlpha = fail ? 0.9 : 0.15 + 0.7 * clamp((k.d / T - 0.6) / 0.4); c.fillStyle = fail ? P.red : P.ink; c.fillRect(wx + k.i * cs + 1.2, wy + k.j * cs + 1.2, Math.max(0, cs - 2.4), Math.max(0, cs - 2.4)); }
    c.globalAlpha = 1;
    /* the same copies, each a square set down at the moment its slowest signal arrives; the tick is a line across them */
    const hx = wide ? wx + Wd + 34 : B.x + 4, hw = B.x + B.w - hx - 6, hy0 = wide ? B.y + 18 : wy + Wd + 26, base = B.y + B.h - 22, lo = 0.72, hi = 1.36, bw = 0.0125, X = v => hx + hw * (v - lo) / (hi - lo);
    const q = Math.max(2.5, Math.min(hw * bw / (hi - lo) - 1, (base - hy0) / 22 - 1)), cnt = {};
    for (const k of S.d) { const b = Math.floor((k.d - lo) / bw), m = cnt[b] = (cnt[b] || 0) + 1, fail = k.d > T;
      c.globalAlpha = fail ? 0.9 : 0.6; c.fillStyle = fail ? P.red : P.ink; c.fillRect(X(lo + b * bw), base - m * (q + 1), q, q); }
    c.globalAlpha = 1; c.strokeStyle = P.line; c.lineWidth = 1; c.beginPath(); c.moveTo(hx, base + 0.5); c.lineTo(hx + hw, base + 0.5); c.stroke();
    c.fillStyle = P.red; c.globalAlpha = 0.07; c.fillRect(X(T), hy0, hx + hw - X(T), base - hy0); c.globalAlpha = 1;
    c.strokeStyle = P.blue; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(T), hy0 - 4); c.lineTo(X(T), base + 5); c.stroke(); c.fillStyle = P.blue; c.fillRect(X(T) - 5, hy0 + (base - hy0) / 2 - 16, 10, 32);
    g.lab(X(T), hy0 - 22, w('perfect', 'l.tick'), 'ink', 'c'); g.lab(hx, base + 5, w('perfect', 'l.early')); g.lab(hx + hw, base + 5, w('perfect', 'l.late'), M.late ? 'bad' : '', 'r');
    if (wide) g.lab(wx + Wd / 2, wy - 20, w('perfect', 'l.wafer'), '', 'c');
    return { reads: [
      { v: t('qc.n.of', { a: whole(M.late), b: whole(M.of) }), k: w('perfect', 'r.fail'), tone: M.late ? 'bad' : 'good' },
      { v: times(1 / T), k: w('perfect', 'r.clock') },
      { v: pct(M.spread), k: w('perfect', 'r.spread') }] };
  }
};

/* ---- Digital meets physical: one wire, a line, and what is read (wire() of src/engines/lens.js, the formula of its
   digital() and cleanOne()) ---- */
PICS.dig = {
  u0: 0.42,
  setup(S) { const r = rng(21); S.bits = Array.from({ length: 400 }, () => (r() < 0.5 ? 1 : 0)); S.nz = Array.from({ length: 4000 }, () => gauss(r)); },
  frame(g, S) {
    const { c, W, P, box: B } = g, s = lerp(0.28, 1.5, g.u), sig = 0.13, bp = 54, NS = 7;
    const bandH = B.h * 0.7, mid = B.y + bandH / 2, sc = (bandH / 2 - 6) / (0.75 + 2.6 * sig), sqY = B.y + bandH + (B.h - bandH) / 2;
    const m = (i, n) => ((i % n) + n) % n;
    const nz = xa => { const f = xa / NS, i = Math.floor(f), a = f - i, A = S.nz[m(i, 4000)], Bn = S.nz[m(i + 1, 4000)]; return (A + (Bn - A) * a) * sig; };
    const lvl = xa => { const f = xa / bp, i = Math.floor(f), a = f - i, b = S.bits[m(i, 400)], pb = S.bits[m(i - 1, 400)]; return (pb + (b - pb) * (1 - Math.exp(-a * 9)) - 0.5) * s; };
    /* the line where a 1 begins */
    c.strokeStyle = P.muted; c.lineWidth = 1; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(0, mid + 0.5); c.lineTo(W, mid + 0.5); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.ink; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath();
    for (let x = 0; x <= W; x += 2) { const y = mid - (lvl(x) + nz(x)) * sc; if (x) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke();
    for (let i = -1; ; i++) {
      const cx = (i + 0.66) * bp; if (cx > W + bp) break; if (cx < -bp) continue;
      const val = lvl(cx) + nz(cx), read = val > 0 ? 1 : 0, sent = S.bits[m(i, 400)], bad = read !== sent, q = 15;
      c.fillStyle = bad ? P.red : P.warm; disc(c, cx, mid - val * sc, 3.2); c.fill();
      c.strokeStyle = P.ink; c.lineWidth = 1.4; c.fillStyle = P.ink;
      if (read) c.fillRect(cx - q / 2, sqY - q / 2, q, q); else c.strokeRect(cx - q / 2 + 0.5, sqY - q / 2 + 0.5, q - 1, q - 1);
      if (bad) { c.strokeStyle = P.red; c.lineWidth = 2; disc(c, cx, sqY, q * 0.95); c.stroke(); }
    }
    g.lab(12, B.y, w('dig', 'l.one')); g.lab(12, B.y + bandH - 12, w('dig', 'l.zero'));
    g.lab(W - 12, B.y, w('dig', 'l.wire'), '', 'r'); g.lab(W - 12, sqY - 26, w('dig', 'l.bits'), '', 'r');
    const { wrong, energy } = wire(sig, s);
    return { reads: [
      { v: oneIn(wrong), k: w('dig', 'r.wrong'), tone: wrong > 1e-3 ? 'bad' : '' },
      { v: times(energy), k: w('dig', 'r.energy') }] };
  }
};

/* ---- Whole beats parts: copies that vote (von Neumann 1956; blockOk() and the voter of src/engines/redundancy.js,
   the vote lab's own engine): ten runs, beside the whole law at once ---- */
const NS = [1, 3, 5, 7, 9];
PICS.vn = {
  u0: 0.25, v0: 0.5, hstep: 4,
  frame(g) {
    const { c, P, box: B } = g, ni = Math.round(g.u * 4), n = NS[ni], p = 0.01 * Math.pow(60, g.v), wide = B.w > 520;
    /* ten runs: what each part answered, and what their vote gave */
    const R = 10, lw = wide ? B.w * 0.44 : B.w, lh = wide ? B.h : B.h * 0.46, rowH = Math.min(26, (lh - 22) / R), q = rowH * 0.6;
    const wParts = n * rowH, gap = Math.min(54, lw * 0.1), total = wParts + gap * 2 + rowH * 1.1, x0 = B.x + Math.max(0, (lw - total) / 2), xv = x0 + wParts + gap, xw = xv + gap;
    for (let r = 1; r <= R; r++) {
      const y = B.y + 24 + (r - 1) * rowH + rowH / 2, rr = rng((1000 - r) * 7919 + 17); let bad = 0;
      for (let i = 0; i < 9; i++) { const wr = rr() < p; if (i >= n) continue; if (wr) bad++;
        c.globalAlpha = wr ? 0.95 : 0.4; c.fillStyle = wr ? P.red : P.ink; c.fillRect(x0 + i * rowH + (rowH - q) / 2, y - q / 2, q, q); }
      const wrong = n === 1 ? bad > 0 : bad > n / 2 || rr() < VOTER.p;
      c.globalAlpha = 0.5; c.strokeStyle = P.muted; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + wParts + 4, y); c.lineTo(xw - 4, y); c.stroke();
      if (n > 1) { c.globalAlpha = 1; c.fillStyle = P.solid; disc(c, xv, y, 4.5); c.fill(); c.strokeStyle = P.muted; c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = wrong ? P.red : P.ink; const Q2 = rowH * 0.8; c.fillRect(xw, y - Q2 / 2, Q2, Q2);
    }
    g.lab(x0 + wParts / 2, B.y, n === 1 ? w('vn', 'l.one') : w('vn', 'l.parts', { n }), '', 'c'); g.lab(xw + rowH * 0.4, B.y, w('vn', 'l.whole'), 'ink', 'c');
    /* the whole law at once: for every number of copies and every kind of part, does the vote help or harm? */
    const rows = 12, mx = wide ? B.x + lw + 70 : B.x + 62, my = wide ? B.y + 22 : B.y + lh + 30, mw = B.x + B.w - mx - 8, mh = B.y + B.h - my - 22, cw = mw / 5, chh = mh / rows;
    for (let a = 0; a < 5; a++) for (let b = 0; b < rows; b++) {
      const pp = 0.01 * Math.pow(60, 1 - b / (rows - 1)), gain = Math.log10((1 - blockOk(pp, NS[a])) / pp), x = mx + a * cw, y = my + b * chh;
      c.fillStyle = gain < -0.01 ? P.green : gain > 0.01 ? P.red : P.muted; c.globalAlpha = gain < -0.01 ? clamp(0.14 + -gain * 0.2, 0, 0.9) : gain > 0.01 ? clamp(0.3 + gain * 2.5, 0, 0.9) : 0.12;
      c.fillRect(x + 1, y + 1, Math.max(0, cw - 2), Math.max(0, chh - 2));
    }
    c.globalAlpha = 1; const yb = my + (1 - g.v) * (rows - 1) * chh; c.strokeStyle = P.blue; c.lineWidth = 2.5; c.strokeRect(mx + ni * cw + 1, yb + 1, Math.max(0, cw - 2), Math.max(0, chh - 2));
    NS.forEach((k, a) => g.lab(mx + (a + 0.5) * cw, my + mh + 4, whole(k), a === ni ? 'ink' : '', 'c'));
    g.lab(mx - 8, my, w('vn', 'l.wrong', { p: pct(0.6) }), '', 'r'); g.lab(mx - 8, my + mh - 14, w('vn', 'l.wrong', { p: pct(0.01) }), '', 'r'); g.lab(mx + mw / 2, my - 20, w('vn', 'l.copies'), '', 'c');
    const whole1 = 1 - blockOk(p, n);
    return { reads: [
      { v: oneIn(whole1), k: w('vn', 'r.whole'), tone: whole1 < p * 0.999 ? 'good' : n > 1 ? 'bad' : '' },
      { v: oneIn(p), k: w('vn', 'r.part') },
      { v: '×' + n, k: w('vn', 'r.paid') }] };
  }
};

/* ---- Trust without inspection: every case, and what testing covers (exhaust of src/engines/floor.js, exact) ---- */
const DAY = 86400, RATE = 1e9;
PICS.trust = {
  u0: 22 / 60, hstep: 60,
  frame(g) {
    const { c, P, box: B } = g, b = 4 + Math.round(g.u * 60), X = exhaust(b, RATE), cases = X.pairs, share = Math.min(1, DAY * RATE / cases);
    const Sd = Math.min(B.w, B.h), x0 = B.x + (B.w - Sd) / 2, y0 = B.y + (B.h - Sd) / 2, side = Sd * Math.sqrt(share);
    /* every case: a field too fine to draw past a few bits */
    c.fillStyle = P.ink; c.globalAlpha = 0.06; c.fillRect(x0, y0, Sd, Sd);
    c.globalAlpha = 0.16; for (let yy = y0 + 5; yy < y0 + Sd; yy += 9) for (let xx = x0 + 5; xx < x0 + Sd; xx += 9) c.fillRect(xx, yy, 1.2, 1.2);
    c.globalAlpha = 1; c.strokeStyle = P.line; c.lineWidth = 1; c.strokeRect(x0 + 0.5, y0 + 0.5, Sd - 1, Sd - 1);
    c.fillStyle = P.warm; c.globalAlpha = 0.9; if (side >= 3) c.fillRect(x0, y0 + Sd - side, side, side); c.globalAlpha = 1;
    if (b <= 6) { const n = Math.pow(2, b), st = Sd / n; c.strokeStyle = P.solid; c.lineWidth = n > 32 ? 0.5 : 1; c.beginPath(); for (let i = 1; i < n; i++) { c.moveTo(x0 + i * st, y0); c.lineTo(x0 + i * st, y0 + Sd); c.moveTo(x0, y0 + i * st); c.lineTo(x0 + Sd, y0 + i * st); } c.stroke(); }
    if (side < 3) { c.fillStyle = P.warm; c.fillRect(x0, y0 + Sd - 3, 3, 3); c.strokeStyle = P.warm; c.lineWidth = 1.2; disc(c, x0 + 1.5, y0 + Sd - 1.5, 12); c.stroke();
      g.lab(x0 + 20, y0 + Sd - 20, w('trust', 'l.small', { n: big(9 / (Sd * Sd * share)) }), 'warm'); }
    else if (share < 1) g.lab(x0 + side + 8, y0 + Sd - Math.min(side, 20), w('trust', 'l.tested'), 'warm');
    if (share < 1) g.lab(x0 + Sd - 8, y0 + 8, w('trust', 'l.never'), '', 'r');
    return { reads: [
      { v: big(cases), k: w('trust', 'r.cases', { b }) },
      { v: howLong(X.seconds), k: w('trust', 'r.all') },
      { v: share >= 1 ? w('trust', 'r.everyone') : share > 0.001 ? pct(share, 1) : oneIn(share), k: w('trust', 'r.day'), tone: share >= 1 ? 'good' : 'bad' }] };
  }
};

/* ---- Efficiency and use: cheaper answers, and how many more of them (rebound() of src/engines/bet.js, the formula of
   Jevons' bet, its elasticity freed, from 0.5 to 1.75; it starts at 1, where the total stays level, so the picture does
   not open on either answer, #728): the answers themselves, beside where their total leads ---- */
const CHEAPEST = 8;   /* the second control's far end: answers eight times cheaper than today's (qc.eff.v1) */
PICS.eff = {
  u0: 0.4, v0: 0.34,
  frame(g) {
    const { c, P, box: B } = g, a = lerp(0.5, 1.75, g.u), J = rebound(Math.pow(CHEAPEST, -g.v), Infinity, a), e = J.e, asked = J.asked, total = J.energy, wide = B.w > 520;
    /* the answers themselves: each dot one answer, as big as the energy it takes */
    const lw = wide ? B.w * 0.5 : B.w, lh = wide ? B.h : B.h * 0.52, R0 = Math.min(lw, lh) * 0.225, cx = B.x + lw / 2, cy = B.y + lh / 2, N = Math.min(1700, Math.round(40 * asked)), cc = R0 / Math.sqrt(40) * Math.sqrt(e), rd = Math.max(0.9, cc * 0.46);
    c.fillStyle = P.ink; c.globalAlpha = 0.62;
    for (let k = 0; k < N; k++) { const r = cc * Math.sqrt(k + 0.5), th = k * 2.399963; disc(c, cx + r * Math.cos(th), cy + r * Math.sin(th), rd); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = P.muted; c.lineWidth = 1.2; c.setLineDash([5, 5]); disc(c, cx, cy, R0); c.stroke(); c.setLineDash([]);
    g.lab(cx + R0 * 0.72 + 6, cy - R0 * 0.72 - 16, w('eff', 'l.today'));
    /* where this leads: all the energy as answers get cheaper, for this much appetite */
    const px = wide ? B.x + lw + 50 : B.x + 50, py = wide ? B.y + 16 : B.y + lh + 22, pw = B.x + B.w - px - 10, ph = B.y + B.h - py - 24, L8 = Math.log(CHEAPEST);
    const X = ch => px + pw * Math.log(ch) / L8, Y = v => py + ph * (1 - (Math.log(v) + L8) / (L8 * 2));
    c.fillStyle = P.red; c.globalAlpha = 0.06; c.fillRect(px, py, pw, Y(1) - py); c.fillStyle = P.green; c.fillRect(px, Y(1), pw, py + ph - Y(1)); c.globalAlpha = 1;
    c.strokeStyle = P.muted; c.lineWidth = 1.2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(px, Y(1)); c.lineTo(px + pw, Y(1)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.line; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    c.strokeStyle = total > 1.02 ? P.red : total < 0.98 ? P.green : P.ink; c.lineWidth = 2.5; c.beginPath();
    for (let k = 0; k <= 40; k++) { const ch = Math.pow(CHEAPEST, k / 40), y = clamp(Y(rebound(1 / ch, Infinity, a).energy), py, py + ph); if (k) c.lineTo(X(ch), y); else c.moveTo(X(ch), y); }
    c.stroke();
    c.fillStyle = P.blue; disc(c, X(1 / e), clamp(Y(total), py, py + ph), 6); c.fill(); c.strokeStyle = P.solid; c.lineWidth = 2; c.stroke();
    g.lab(px + pw, Y(1) - 18, w('eff', 'l.energy'), '', 'r'); g.lab(px + 6, py + 6, w('eff', 'l.more'), 'bad'); g.lab(px + 6, py + ph - 20, w('eff', 'l.less'));
    g.lab(px, py + ph + 5, w('eff', 'v0')); g.lab(px + pw, py + ph + 5, w('eff', 'v1'), '', 'r');
    const f = x => (x >= 1 ? times(x) : '÷' + times(1 / x).slice(1));
    return { reads: [
      { v: f(e), k: w('eff', 'r.each') },
      { v: f(asked), k: w('eff', 'r.asked') },
      { v: f(total), k: w('eff', 'r.total'), tone: total > 1.02 ? 'bad' : total < 0.98 ? 'good' : '' }] };
  }
};
