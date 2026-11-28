/* The pictures, one per question. Each: u0 (and v0 when it has a second control), setup(S), frame(g, S) → { reads, cap? }.
   g: c (the canvas), W, H, box (the room the picture has), t, dt, u, v, P (the palette), lab(x, y, words, class, align). */
const INST = {};
const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };

/* ---- Perfect fails: one drawing, one wafer of copies, and the spread of when each one's slowest signal arrives ---- */
INST.perfect = {
  u0: 0.615,
  setup(S) {
    const r = rng(7), n = 14; S.n = n; S.d = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1, rr = x * x + y * y; if (rr > 0.94) continue;
      S.d.push({ i, j, d: 0.845 + 0.05 * gauss(r) + 0.07 * rr });   /* a little slower toward the wafer's edge */
    }
  },
  frame(g, S) {
    const { c, P, box: B } = g, T = lerp(1.32, 0.8, g.u), wide = B.w > 520;
    /* the wafer: every copy where it was made, darker the closer it comes to late */
    const Wd = wide ? Math.min(B.h, B.w * .4) : Math.min(B.h * .42, B.w * .5), wx = wide ? B.x : B.x + (B.w - Wd) / 2, wy = wide ? B.y + (B.h - Wd) / 2 : B.y, cs = Wd / S.n;
    c.strokeStyle = P.line; c.lineWidth = 1; disc(c, wx + Wd / 2, wy + Wd / 2, Wd / 2); c.stroke();
    let late = 0;
    for (const k of S.d) { const fail = k.d > T; if (fail) late++;
      c.globalAlpha = fail ? .9 : .15 + .7 * clamp((k.d / T - .6) / .4); c.fillStyle = fail ? P.red : P.ink; c.fillRect(wx + k.i * cs + 1.2, wy + k.j * cs + 1.2, cs - 2.4, cs - 2.4); }
    c.globalAlpha = 1;
    /* the same copies, each a square set down at the moment its slowest signal arrives; the tick is a line across them */
    const hx = wide ? wx + Wd + 34 : B.x + 4, hw = B.x + B.w - hx - 6, hy0 = wide ? B.y + 18 : wy + Wd + 26, base = B.y + B.h - 22, lo = 0.72, hi = 1.36, bw = 0.0125, X = v => hx + hw * (v - lo) / (hi - lo);
    const q = Math.max(2.5, Math.min(hw * bw / (hi - lo) - 1, (base - hy0) / 22 - 1)), cnt = {};
    for (const k of S.d) { const b = Math.floor((k.d - lo) / bw), m = cnt[b] = (cnt[b] || 0) + 1, fail = k.d > T;
      c.globalAlpha = fail ? .9 : .6; c.fillStyle = fail ? P.red : P.ink; c.fillRect(X(lo + b * bw), base - m * (q + 1), q, q); }
    c.globalAlpha = 1; c.strokeStyle = P.line; c.lineWidth = 1; c.beginPath(); c.moveTo(hx, base + .5); c.lineTo(hx + hw, base + .5); c.stroke();
    c.fillStyle = P.red; c.globalAlpha = .07; c.fillRect(X(T), hy0, hx + hw - X(T), base - hy0); c.globalAlpha = 1;
    c.strokeStyle = P.blue; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(T), hy0 - 4); c.lineTo(X(T), base + 5); c.stroke(); c.fillStyle = P.blue; c.fillRect(X(T) - 5, hy0 + (base - hy0) / 2 - 16, 10, 32);
    g.lab(X(T), hy0 - 22, 'the tick', 'ink', 'c'); g.lab(hx, base + 5, 'arrives early'); g.lab(hx + hw, base + 5, 'arrives late', late ? 'bad' : '', 'r');
    if (wide) g.lab(wx + Wd / 2, B.y - 18, 'one wafer', '', 'c');
    return { reads: [
      { v: late + ' of ' + S.d.length, k: 'copies that fail at this clock', tone: late ? 'bad' : 'good' },
      { v: times(1 / T), k: 'the clock, against the one the design was signed for' },
      { v: pct((Math.max(...S.d.map(k => k.d)) - Math.min(...S.d.map(k => k.d))) / 0.9, 0), k: 'between the fastest copy and the slowest' }] };
  }
};

/* ---- Digital meets physical: one wire, a line, and what is read ---- */
INST.dig = {
  u0: 0.42,
  setup(S) { const r = rng(21); S.bits = Array.from({ length: 400 }, () => (r() < .5 ? 1 : 0)); S.nz = Array.from({ length: 4000 }, () => gauss(r)); },
  frame(g, S) {
    const { c, W, P, box: B } = g, s = lerp(0.28, 1.5, g.u), sig = 0.13, bp = 54, NS = 7;
    const bandH = B.h * 0.7, mid = B.y + bandH / 2, sc = (bandH / 2 - 6) / (0.75 + 2.6 * sig), off = g.t * 34, sqY = B.y + bandH + (B.h - bandH) / 2;
    const m = (i, n) => ((i % n) + n) % n;
    const nz = xa => { const f = xa / NS, i = Math.floor(f), a = f - i, A = S.nz[m(i, 4000)], Bn = S.nz[m(i + 1, 4000)]; return (A + (Bn - A) * a) * sig; };
    const lvl = xa => { const f = xa / bp, i = Math.floor(f), a = f - i, b = S.bits[m(i, 400)], pb = S.bits[m(i - 1, 400)]; return (pb + (b - pb) * (1 - Math.exp(-a * 9)) - .5) * s; };
    /* the line where a 1 begins */
    c.strokeStyle = P.muted; c.lineWidth = 1; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(0, mid + .5); c.lineTo(W, mid + .5); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.ink; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath();
    for (let x = 0; x <= W; x += 2) { const y = mid - (lvl(x + off) + nz(x + off)) * sc; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    for (let i = Math.floor(off / bp) - 1; ; i++) {
      const cx = (i + .66) * bp - off; if (cx > W + bp) break; if (cx < -bp) continue;
      const val = lvl(cx + off) + nz(cx + off), read = val > 0 ? 1 : 0, sent = S.bits[m(i, 400)], bad = read !== sent, q = 15;
      c.fillStyle = bad ? P.red : P.warm; disc(c, cx, mid - val * sc, 3.2); c.fill();
      c.strokeStyle = P.ink; c.lineWidth = 1.4; c.fillStyle = P.ink;
      if (read) c.fillRect(cx - q / 2, sqY - q / 2, q, q); else c.strokeRect(cx - q / 2 + .5, sqY - q / 2 + .5, q - 1, q - 1);
      if (bad) { c.strokeStyle = P.red; c.lineWidth = 2; disc(c, cx, sqY, q * .95); c.stroke(); }
    }
    g.lab(12, B.y, 'above the line: read as a 1'); g.lab(12, B.y + bandH - 12, 'below it: read as a 0');
    g.lab(W - 12, B.y, 'the wire, as it is', '', 'r'); g.lab(W - 12, sqY - 26, 'the bits, as read', '', 'r');
    const wrong = 0.5 * erfc((s / 2) / (sig * Math.SQRT2));
    return { reads: [
      { v: oneIn(wrong), k: 'bits read wrong', tone: wrong > 1e-3 ? 'bad' : '' },
      { v: times(s * s), k: 'energy to send one bit' }] };
  }
};

/* ---- Whole beats parts: copies that vote (von Neumann 1956; blockOk of src/engines/redundancy.js) ---- */
const VOTER_P = 0.003;
const choose = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = x * (n - k + i) / i; return x; };
function blockOk(p, n) { const r = 1 - p; if (n === 1) return r; let ok = 0; for (let k = Math.ceil((n + 1) / 2); k <= n; k++) ok += choose(n, k) * r ** k * p ** (n - k); return ok * (1 - VOTER_P); }
INST.vn = {
  u0: 0.25, v0: 0.5, hstep: 4,
  frame(g) {
    const { c, P, box: B } = g, NS = [1, 3, 5, 7, 9], ni = Math.round(g.u * 4), n = NS[ni], p = 0.01 * Math.pow(60, g.v), wide = B.w > 520;
    /* ten runs: what each part answered, and what their vote gave */
    const R = 10, lw = wide ? B.w * .44 : B.w, lh = wide ? B.h : B.h * .46, rowH = Math.min(26, (lh - 22) / R), q = rowH * .6;
    const wParts = n * rowH, gap = Math.min(54, lw * .1), total = wParts + gap * 2 + rowH * 1.1, x0 = B.x + Math.max(0, (lw - total) / 2), xv = x0 + wParts + gap, xw = xv + gap;
    for (let r = 1; r <= R; r++) {
      const y = B.y + 24 + (r - 1) * rowH + rowH / 2, rr = rng((1000 - r) * 7919 + 17); let bad = 0;
      for (let i = 0; i < 9; i++) { const w = rr() < p; if (i >= n) continue; if (w) bad++; c.globalAlpha = w ? .95 : .4; c.fillStyle = w ? P.red : P.ink; c.fillRect(x0 + i * rowH + (rowH - q) / 2, y - q / 2, q, q); }
      const wrong = n === 1 ? bad > 0 : bad > n / 2 || rr() < VOTER_P;
      c.globalAlpha = .5; c.strokeStyle = P.muted; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + wParts + 4, y); c.lineTo(xw - 4, y); c.stroke();
      if (n > 1) { c.globalAlpha = 1; c.fillStyle = P.solid; disc(c, xv, y, 4.5); c.fill(); c.strokeStyle = P.muted; c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = wrong ? P.red : P.ink; const Q2 = rowH * .8; c.fillRect(xw, y - Q2 / 2, Q2, Q2);
    }
    g.lab(x0 + wParts / 2, B.y, n === 1 ? 'one part' : n + ' parts', '', 'c'); g.lab(xw + rowH * .4, B.y, 'the whole', 'ink', 'c');
    /* the whole law at once: for every number of copies and every kind of part, does the vote help or harm? */
    const rows = 12, mx = wide ? B.x + lw + 70 : B.x + 62, my = wide ? B.y + 22 : B.y + lh + 30, mw = B.x + B.w - mx - 8, mh = B.y + B.h - my - 22, cw = mw / 5, chh = mh / rows;
    for (let a = 0; a < 5; a++) for (let b = 0; b < rows; b++) {
      const pp = 0.01 * Math.pow(60, 1 - b / (rows - 1)), ratio = (1 - blockOk(pp, NS[a])) / pp, gain = Math.log10(ratio), x = mx + a * cw, y = my + b * chh;
      c.fillStyle = gain < -0.01 ? P.green : gain > 0.01 ? P.red : P.muted; c.globalAlpha = gain < -0.01 ? clamp(.14 + -gain * .2, 0, .9) : gain > 0.01 ? clamp(.3 + gain * 2.5, 0, .9) : .12;
      c.fillRect(x + 1, y + 1, cw - 2, chh - 2);
    }
    c.globalAlpha = 1; const yb = my + (1 - g.v) * (rows - 1) * chh; c.strokeStyle = P.blue; c.lineWidth = 2.5; c.strokeRect(mx + ni * cw + 1, yb + 1, cw - 2, chh - 2);
    NS.forEach((k, a) => g.lab(mx + (a + .5) * cw, my + mh + 4, String(k), a === ni ? 'ink' : '', 'c'));
    g.lab(mx - 8, my, '60% wrong', '', 'r'); g.lab(mx - 8, my + mh - 14, '1% wrong', '', 'r'); g.lab(mx + mw / 2, my - 20, 'copies that vote', '', 'c');
    const whole = 1 - blockOk(p, n);
    return { reads: [
      { v: oneIn(whole), k: 'runs the whole gets wrong', tone: whole < p * 0.999 ? 'good' : n > 1 ? 'bad' : '' },
      { v: oneIn(p), k: 'runs one part gets wrong' },
      { v: '×' + n, k: 'parts paid for' }] };
  }
};

/* ---- Trust without inspection: every case, and what testing covers (exhaust of src/engines/floor.js) ---- */
function howLong(sec) {
  if (sec < 1e-3) return (sec * 1e6).toPrecision(2) + ' millionths of a second';
  if (sec < 1) return (sec * 1e3).toPrecision(2) + ' thousandths of a second';
  if (sec < 90) return sec.toPrecision(2) + ' seconds'; if (sec < 5400) return (sec / 60).toPrecision(2) + ' minutes';
  if (sec < 172800) return (sec / 3600).toPrecision(2) + ' hours'; if (sec < 3.156e7) return (sec / 86400).toPrecision(2) + ' days';
  return big(sec / 3.15576e7) + ' years';
}
INST.trust = {
  u0: 22 / 60, hstep: 60,
  frame(g) {
    const { c, P, box: B } = g, b = 4 + Math.round(g.u * 60), cases = Math.pow(2, 2 * b), day = 8.64e13, share = Math.min(1, day / cases);
    const Sd = Math.min(B.w, B.h), x0 = B.x + (B.w - Sd) / 2, y0 = B.y + (B.h - Sd) / 2, side = Sd * Math.sqrt(share);
    /* every case: a field too fine to draw past a few bits */
    c.fillStyle = P.ink; c.globalAlpha = .06; c.fillRect(x0, y0, Sd, Sd);
    c.globalAlpha = .16; for (let yy = y0 + 5; yy < y0 + Sd; yy += 9) for (let xx = x0 + 5; xx < x0 + Sd; xx += 9) c.fillRect(xx, yy, 1.2, 1.2);
    c.globalAlpha = 1;
    c.strokeStyle = P.line; c.lineWidth = 1; c.strokeRect(x0 + .5, y0 + .5, Sd - 1, Sd - 1);
    c.fillStyle = P.warm; c.globalAlpha = .9;
    if (side >= 3) c.fillRect(x0, y0 + Sd - side, side, side);
    c.globalAlpha = 1;
    if (b <= 6) { const n = Math.pow(2, b), st = Sd / n; c.strokeStyle = P.solid; c.lineWidth = n > 32 ? .5 : 1; c.beginPath(); for (let i = 1; i < n; i++) { c.moveTo(x0 + i * st, y0); c.lineTo(x0 + i * st, y0 + Sd); c.moveTo(x0, y0 + i * st); c.lineTo(x0 + Sd, y0 + i * st); } c.stroke(); }
    if (side >= 3 && !g.still) { const yy = y0 + Sd - ((g.t * 60) % side); c.fillStyle = P.solid; c.globalAlpha = .55; c.fillRect(x0, yy, side, 2); c.globalAlpha = 1; }
    if (side < 3) { c.fillStyle = P.warm; c.fillRect(x0, y0 + Sd - 3, 3, 3); c.strokeStyle = P.warm; c.lineWidth = 1.2; disc(c, x0 + 1.5, y0 + Sd - 1.5, 12); c.stroke();
      g.lab(x0 + 20, y0 + Sd - 20, 'a day of testing, drawn ' + big(9 / (Sd * Sd * share)) + ' times too large', 'warm'); }
    else if (share < 1) g.lab(x0 + side + 8, y0 + Sd - Math.min(side, 20), 'tested', 'warm');
    if (share < 1) g.lab(x0 + Sd - 8, y0 + 8, 'never tried', '', 'r');
    return { reads: [
      { v: big(cases), k: 'cases: every pair of ' + b + '-bit numbers' },
      { v: howLong(cases / 1e9), k: 'to try them all, a billion a second' },
      { v: share >= 1 ? 'all of them' : share > 0.001 ? pct(share, 1) : oneIn(share), k: 'tried after one day', tone: share >= 1 ? 'good' : 'bad' }] };
  }
};

/* ---- Efficiency fuels use: cheaper answers, more of them (jevons of src/engines/bet.js, its elasticity freed) ---- */
INST.eff = {
  u0: 0.8, v0: 0.34,
  frame(g) {
    const { c, P, box: B } = g, a = lerp(0.5, 1.75, g.u), e = Math.pow(8, -g.v), asked = Math.pow(e, -a), total = asked * e, wide = B.w > 520;
    /* the answers themselves: each dot one answer, as big as the energy it takes */
    const lw = wide ? B.w * .5 : B.w, lh = wide ? B.h : B.h * .52, R0 = Math.min(lw, lh) * 0.225, cx = B.x + lw / 2, cy = B.y + lh / 2, N = Math.min(1700, Math.round(40 * asked)), cc = R0 / Math.sqrt(40) * Math.sqrt(e), rd = Math.max(0.9, cc * 0.46);
    c.fillStyle = P.ink; c.globalAlpha = .62;
    for (let k = 0; k < N; k++) { const r = cc * Math.sqrt(k + .5), th = k * 2.399963; disc(c, cx + r * Math.cos(th), cy + r * Math.sin(th), rd); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = P.muted; c.lineWidth = 1.2; c.setLineDash([5, 5]); disc(c, cx, cy, R0); c.stroke(); c.setLineDash([]);
    g.lab(cx + R0 * 0.72 + 6, cy - R0 * 0.72 - 16, 'today');
    /* where this leads: all the energy as answers get cheaper, for this much appetite */
    const px = wide ? B.x + lw + 50 : B.x + 50, py = wide ? B.y + 16 : B.y + lh + 22, pw = B.x + B.w - px - 10, ph = B.y + B.h - py - 24;
    const X = ch => px + pw * Math.log(ch) / Math.log(8), Y = t => py + ph * (1 - (Math.log(t) + Math.log(8)) / (Math.log(8) * 2));
    c.fillStyle = P.red; c.globalAlpha = .06; c.fillRect(px, py, pw, Y(1) - py); c.fillStyle = P.green; c.fillRect(px, Y(1), pw, py + ph - Y(1)); c.globalAlpha = 1;
    c.strokeStyle = P.muted; c.lineWidth = 1.2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(px, Y(1)); c.lineTo(px + pw, Y(1)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = P.line; c.lineWidth = 1; c.strokeRect(px + .5, py + .5, pw - 1, ph - 1);
    c.strokeStyle = total > 1.02 ? P.red : total < .98 ? P.green : P.ink; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 40; k++) { const ch = Math.pow(8, k / 40), y = clamp(Y(Math.pow(ch, a - 1)), py, py + ph); k ? c.lineTo(X(ch), y) : c.moveTo(X(ch), y); } c.stroke();
    c.fillStyle = P.blue; disc(c, X(1 / e), clamp(Y(total), py, py + ph), 6); c.fill(); c.strokeStyle = P.solid; c.lineWidth = 2; c.stroke();
    g.lab(px + pw, Y(1) - 18, 'today’s energy', '', 'r'); g.lab(px + 6, py + 6, 'more energy than today', 'bad'); g.lab(px + 6, py + ph - 20, 'less than today');
    g.lab(px, py + ph + 5, 'today’s cost'); g.lab(px + pw, py + ph + 5, '8× cheaper', '', 'r');
    const f = x => (x >= 1 ? times(x) : '÷' + (1 / x >= 10 ? (1 / x).toFixed(1) : (1 / x).toFixed(2)));
    return { reads: [
      { v: f(e), k: 'energy for one answer' },
      { v: f(asked), k: 'answers asked' },
      { v: f(total), k: 'all the energy', tone: total > 1.02 ? 'bad' : total < 0.98 ? 'good' : '' }] };
  }
};
