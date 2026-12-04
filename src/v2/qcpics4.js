/* The core question cards' pictures (src/v2/qcard.js) for the questions added since 28 November 2026: Emergence and
   Body and world (#566), Time (#627) and Machines that build machines (#865). The same shape as src/v2/qcpics1.js: { u0, v0?, hstep?, vstep?, setup?(S),
   frame(g, S) -> { reads, cap? } }. Nothing moves by itself; every measure comes from an engine (src/engines/emerge.js,
   body.js, time.js, generations.js); words: qc.emerge.*, qc.body.*, qc.time.* and qc.self.* (src/i18n/en/cards.json),
   never drawn into the picture. */
import { t } from '../core/i18n.js';
import { field, chance, FIELDS } from '../engines/emerge.js';
import { sense, frames, SCENE, WHERE } from '../engines/body.js';
import { fits, spanAt, uOf, DAY, YEAR } from '../engines/time.js';
import { law, errAt, chooseAt, ERRS, CHOOSE, JOBS, NANDS, GENS, RUNS } from '../engines/generations.js';
import { clamp, lerp, disc, big, pct, whole, dec, howLong } from './qckit.js';

const w = (id, k, v) => t('qc.' + id + '.' + k, v);
export const PICS = {};

/* ---- Emergence: a field of parts, each joined to its neighbours by chance (field() and chance() of
   src/engines/emerge.js). The single case, this field, beside the whole law: the chance of a way across against the
   share of links there, for this size and for a small field and a big one. Scale (↔) is parts across, exchange (↕)
   the share of links there ---- */
const N0 = 2, N1 = 40, SMALL = 4, LARGE = 40;
const sizeOf = u => Math.round(lerp(N0, N1, u));
PICS.emerge = {
  u0: (16 - N0) / (N1 - N0), v0: 0.46, hstep: N1 - N0, vstep: 100,
  frame(g, S) {
    const { c, P, box: B } = g, n = sizeOf(g.u), p = Math.round(g.v * 100) / 100, Fd = field(n, p), wide = B.w > 560;
    /* the field: a square at the left (on a phone, at the top) */
    const side = wide ? Math.min(B.h - 30, B.w * 0.46) : Math.min(B.w - 8, B.h * 0.5 - 24), fx = B.x + (wide ? 0 : (B.w - side) / 2), fy = B.y + 6, s = side / n;
    const at = (x, y) => [fx + (x + 0.5) * s, fy + (y + 0.5) * s];
    const tone = i => (Fd.spans && Fd.of[i] === Fd.across ? 'way' : Fd.of[i] === Fd.big ? 'big' : '');
    const col = k => (k === 'way' ? P.blue : k === 'big' ? P.ink : P.muted);
    for (const pass of ['', 'big', 'way']) {
      c.strokeStyle = col(pass); c.lineWidth = pass === 'way' ? clamp(s * 0.22, 1.4, 3.2) : clamp(s * 0.14, 1, 2); c.globalAlpha = pass ? 0.95 : 0.45; c.beginPath();
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (tone(i) !== pass) continue; const a = at(x, y);
        if (x < n - 1 && Fd.h[y * (n - 1) + x]) { const b = at(x + 1, y); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
        if (y < n - 1 && Fd.v[x * (n - 1) + y]) { const b = at(x, y + 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      }
      c.stroke();
    }
    c.globalAlpha = 1;
    const rd = clamp(s * 0.2, 1.2, 5);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, k = tone(i), a = at(x, y); c.fillStyle = col(k); c.globalAlpha = k ? 1 : 0.55; disc(c, a[0], a[1], k === 'way' ? rd * 1.15 : rd); c.fill(); }
    c.globalAlpha = 1;
    /* the two edges a way across joins */
    c.strokeStyle = P.line; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - 4, fy); c.lineTo(fx - 4, fy + side); c.moveTo(fx + side + 4, fy); c.lineTo(fx + side + 4, fy + side); c.stroke();
    /* the whole law: the chance of a way across against the share of links there */
    const cx0 = wide ? fx + side + 54 : B.x + 34, cy0 = wide ? B.y + 14 : fy + side + 54, cw = (wide ? B.x + B.w - cx0 - 8 : B.w - 44), ch = (wide ? B.h - 44 : B.y + B.h - cy0 - 26);
    const X = q => cx0 + q * cw, Y = v => cy0 + ch - v * ch;
    c.strokeStyle = P.line; c.lineWidth = 1; c.beginPath(); c.moveTo(X(0), Y(1)); c.lineTo(X(0), Y(0)); c.lineTo(X(1), Y(0)); c.stroke();
    c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(0.5), Y(0)); c.lineTo(X(0.5), Y(1)); c.stroke(); c.setLineDash([]);
    const curve = (m, colour, lw, a) => { c.strokeStyle = colour; c.lineWidth = lw; c.globalAlpha = a; c.beginPath(); for (let k = 0; k <= 100; k++) { const q = k / 100, yv = chance(m, q); if (k) c.lineTo(X(q), Y(yv)); else c.moveTo(X(q), Y(yv)); } c.stroke(); c.globalAlpha = 1; };
    curve(SMALL, P.muted, 1.2, 0.8); curve(LARGE, P.muted, 1.2, 0.8); curve(n, P.blue, 2.4, 1);
    const ch0 = chance(n, p);
    c.fillStyle = P.blue; disc(c, X(p), Y(ch0), 5.5); c.fill(); c.strokeStyle = P.solid; c.lineWidth = 2; c.stroke();
    g.lab(X(0) - 6, Y(1) - 7, w('emerge', 'l.always'), 'lo', 'r'); g.lab(X(0) - 6, Y(0) - 8, w('emerge', 'l.never'), 'lo', 'r');
    g.lab(X(0), Y(0) + 6, w('emerge', 'l.none')); g.lab(X(0.5), Y(0) + 6, w('emerge', 'l.half'), '', 'c'); g.lab(X(1), Y(0) + 6, w('emerge', 'l.all'), '', 'r');
    g.lab(X(0) + 6, Y(1) - 20, w('emerge', 'l.chance'), 'ink');
    const tip = q => { let k = 0; while (k < 100 && chance(q, k / 100) < 0.5) k++; return k / 100; };
    g.lab(X(Math.min(0.92, tip(SMALL) + 0.02)) - 4, Y(0.62), w('emerge', 'l.size', { n: SMALL }), 'lo', 'r');
    g.lab(X(Math.min(0.97, tip(LARGE) + 0.05)), Y(0.78), w('emerge', 'l.size', { n: LARGE }), 'lo');
    g.lab(fx + side / 2, fy + side + 6, w('emerge', 'l.field', { n, m: n * n }), Fd.spans ? 'ink' : '', 'c');
    return { reads: [
      { v: Fd.spans ? w('emerge', 'v.yes') : w('emerge', 'v.no'), k: w('emerge', 'r.across'), tone: Fd.spans ? 'good' : 'bad' },
      { v: pct(Fd.share), k: w('emerge', 'r.big') },
      { v: pct(ch0), k: w('emerge', 'r.chance', { n: FIELDS }) }],
      cap: wide ? null : w('emerge', 'capNarrow') };
  }
};

/* ---- Body and world: the same seeing, the work in the processor, in the sensor, or in the lens and the sensor
   (sense() of src/engines/body.js). The sensor's view at the left, the wire's data as a band, the processor's view at
   the right ---- */
PICS.body = {
  u0: 0, hstep: WHERE.length - 1,
  frame(g, S) {
    const { c, P, box: B } = g, k = Math.round(g.u * (WHERE.length - 1)), where = WHERE[k], M = sense(where), F = frames(), { w: W, h: H, pool } = SCENE;
    /* side by side on a wide card; on a phone the processor under the sensor, the wire running down between them */
    const tall = B.w < 520, lensW = 16, grey = v => { const u = Math.round(clamp(v, 0, 255)); return 'rgb(' + u + ',' + u + ',' + u + ')'; };
    let iw, sx, sy, px, py, band;
    if (!tall) { band = Math.max(60, B.w * 0.2); iw = Math.min((B.w - band - lensW) / 2, (B.h - 50) * W / H); sx = B.x + lensW + (B.w - band - lensW - 2 * iw) / 2; sy = py = B.y + Math.max(18, ((B.h - iw * H / W) / 2) - 6); px = sx + iw + band; }
    else { band = 64; iw = Math.min(B.w - lensW - 40, (B.h - band - 50) / 2 * W / H); sx = px = B.x + lensW + (B.w - lensW - iw) / 2; sy = B.y + 16; py = sy + iw * H / W + band; }
    const ih = iw * H / W, q = iw / W;
    /* the lens: an outline in front of the sensor, filled when the light it pools does part of the work */
    const lx = sx - lensW / 2 - 2, lc = sy + ih / 2;
    c.beginPath(); c.ellipse(lx, lc, 4.5, ih * 0.42, 0, 0, Math.PI * 2); c.strokeStyle = where === 'lens' ? P.warm : P.muted; c.lineWidth = 1.4; c.stroke(); if (where === 'lens') { c.fillStyle = P.warm; c.globalAlpha = 0.35; c.fill(); c.globalAlpha = 1; }
    /* the sensor: what lands on it (blurred over squares when the lens pools the light) */
    if (where === 'lens') { const kk = pool; for (let j = 0; j < H; j += kk) for (let i = 0; i < W; i += kk) { let s = 0; for (let b = 0; b < kk; b++) for (let a = 0; a < kk; a++) s += F.b[(j + b) * W + i + a]; c.fillStyle = grey(s / (kk * kk)); c.fillRect(sx + i * q, sy + j * q, kk * q + 0.5, kk * q + 0.5); } }
    else for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { c.fillStyle = grey(F.b[j * W + i]); c.fillRect(sx + i * q, sy + j * q, q + 0.5, q + 0.5); }
    /* where the thing was a moment before: a dashed ring */
    c.strokeStyle = P.blue; c.setLineDash([3, 3]); c.lineWidth = 1.2; disc(c, sx + (SCENE.x0 + 0.5) * q, sy + (SCENE.y + 0.5) * q, SCENE.r * q); c.stroke(); c.setLineDash([]);
    /* the work: a warm frame round each part that does it, as thick as its share of the operations */
    const all = M.ops.edge + M.ops.inside, frame = (x, y, share) => { if (share <= 0) return; c.strokeStyle = P.warm; c.lineWidth = 1 + 5 * share; c.strokeRect(x - 3, y - 3, iw + 6, ih + 6); };
    c.strokeStyle = P.line; c.lineWidth = 1; c.strokeRect(sx - 0.5, sy - 0.5, iw + 1, ih + 1); c.strokeRect(px - 0.5, py - 0.5, iw + 1, ih + 1);
    frame(sx, sy, M.ops.edge / all); frame(px, py, M.ops.inside / all);
    /* the wire: as thick as the data it carries a frame, on powers of ten from ten bits to the whole frame */
    const most = sense('inside').sent, th = lerp(2, (tall ? iw * 0.5 : ih * 0.8), clamp(Math.log10(Math.max(10, M.sent) / 10) / Math.log10(most / 10)));
    c.fillStyle = P.blue; c.globalAlpha = 0.28; c.strokeStyle = P.blue; c.lineWidth = 1.4; c.beginPath();
    if (!tall) { c.fillRect(sx + iw + 6, lc - th / 2, band - 12, th); c.moveTo(sx + iw + 6, lc); c.lineTo(px - 8, lc); c.lineTo(px - 13, lc - 4); c.moveTo(px - 8, lc); c.lineTo(px - 13, lc + 4); }
    else { const mx = sx + iw / 2, y1 = sy + ih + 6, y2 = py - 8; c.fillRect(mx - th / 2, y1, th, y2 - y1 - 4); c.moveTo(mx, y1); c.lineTo(mx, y2); c.lineTo(mx - 4, y2 - 5); c.moveTo(mx, y2); c.lineTo(mx + 4, y2 - 5); }
    c.globalAlpha = 1; c.stroke();
    /* the processor: what it gets, the frame itself or only the changes; where it sees the thing arrive, a blue cross */
    if (M.seen === 'frame') for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { c.fillStyle = grey(F.b[j * W + i]); c.fillRect(px + i * q, py + j * q, q + 0.5, q + 0.5); }
    else { c.fillStyle = P.bg; c.fillRect(px, py, iw, ih); const d = M.detail;
      for (const e of M.events) { c.fillStyle = e.on ? P.ink : P.muted; c.globalAlpha = e.on ? 0.95 : 0.6; c.fillRect(px + (e.x - d / 2) * q + 0.5, py + (e.y - d / 2) * q + 0.5, d * q - 1, d * q - 1); } c.globalAlpha = 1; }
    const fx = px + M.found[0] * q, fy = py + M.found[1] * q;
    c.strokeStyle = P.blue; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - 8, fy); c.lineTo(fx + 8, fy); c.moveTo(fx, fy - 8); c.lineTo(fx, fy + 8); c.stroke();
    if (!tall) { g.lab(sx + iw / 2, sy - 22, w('body', 'l.sensor'), where === 'inside' ? '' : 'ink', 'c'); g.lab(px + iw / 2, py - 22, w('body', 'l.proc'), where === 'inside' ? 'ink' : '', 'c');
      g.lab(sx + iw + band / 2, lc + Math.max(th / 2, 6) + 4, w('body', 'l.bits', { n: big(M.sent) }), 'ink', 'c'); }
    else { g.lab(sx + iw, sy + ih + 8, w('body', 'l.sensor'), where === 'inside' ? '' : 'ink', 'r'); g.lab(px + iw, py + ih + 8, w('body', 'l.proc'), where === 'inside' ? 'ink' : '', 'r');
      g.lab(sx + iw / 2 - Math.max(th / 2, 6) - 8, sy + ih + band / 2 - 8, w('body', 'l.bits', { n: big(M.sent) }), 'ink', 'r'); }
    if (where === 'lens') g.lab(lx - 5, sy + ih + 8, w('body', 'l.lens'), 'lo');
    const nj = M.energy.total / 1000;
    return { reads: [
      { v: w('body', 'v.bits', { n: big(M.sent) }), k: w('body', 'r.sent') },
      { v: w('body', 'v.nj', { n: nj >= 10 ? whole(nj) : dec(nj, 1) }), k: w('body', 'r.energy', { p: pct(M.moving) }) },
      { v: M.lost > 0 ? pct(M.lost) : w('body', 'v.nothing'), k: M.lost > 0 ? w('body', 'r.lost') + (M.detail > 1 ? ' ' + w('body', 'r.detail', { n: M.detail }) : '') : w('body', 'r.lostNone'), tone: M.lost > 0 ? 'bad' : '' }],
      cap: where !== 'inside' ? w('body', 'cap.' + where) : tall ? w('body', 'capNarrow') : null };
  }
};

/* ---- Time: one axis of time, each step ten times the last, from a tick to a car's life, with every pace the lab has a
   source for on it (fits() of src/engines/time.js). The band is how long the world takes to change (↔): the paces
   inside it fit, one whole one before the world moves on; the ones past it cannot follow. Across a wide card; down a
   phone's, the labels in a column beside it ---- */
const LO = -10, HI = 9.5, ROW = 22, MARKS_AT = [['ns', -9], ['s', 0], ['day', Math.log10(DAY)], ['year', Math.log10(YEAR)]];
const KIND = { compute: 'blue', memory: 'blue', make: 'warm', learn: 'warm', world: 'ink' };
PICS.time = {
  u0: uOf(DAY), hstep: 36,
  frame(g) {
    const { c, P, box: B } = g, span = spanAt(g.u), Fd = fits(span), wide = B.w >= 520, at = Math.log10(span);
    const col = p => P[KIND[p.kind]];
    if (wide) {
      const x0 = B.x + 8, x1 = B.x + B.w - 8, X = lg => x0 + (lg - LO) / (HI - LO) * (x1 - x0);
      /* the paces' names in rows above the axis, so none runs into another; the whole drawing centred in the box */
      const rows = [], names = Fd.paces.map(p => {
        const x = X(Math.log10(p.s)), text = w('time', 'l.' + p.id), wd = text.length * 6.6 + 10, left = clamp(x - wd / 2, x0, x1 - wd);
        let r = rows.findIndex(end => left > end + 8); if (r < 0) { r = rows.length; rows.push(0); } rows[r] = left + wd;
        return { p, x, text, mid: left + wd / 2, r };
      });
      const ay = Math.round(B.y + (B.h + 38 + rows.length * ROW - 50) / 2);
      /* the world's span: a band from the shortest time up to it */
      c.fillStyle = P.blue; c.globalAlpha = 0.13; c.fillRect(x0, ay - 10, X(at) - x0, 20); c.globalAlpha = 1;
      c.strokeStyle = P.blue; c.lineWidth = 2; c.beginPath(); c.moveTo(X(at), ay - 16); c.lineTo(X(at), ay + 16); c.stroke();
      /* the axis, a tick at every power of ten, longer at the landmarks */
      c.strokeStyle = P.line; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, ay); c.lineTo(x1, ay);
      for (let k = Math.ceil(LO); k <= HI; k++) { c.moveTo(X(k), ay - 3); c.lineTo(X(k), ay + 3); }
      for (const [, lg] of MARKS_AT) { c.moveTo(X(lg), ay - 6); c.lineTo(X(lg), ay + 6); }
      c.stroke();
      for (const [k, lg] of MARKS_AT) g.lab(X(lg), ay + 12, w('time', 'l.' + k), 'lo', 'c');
      g.lab(clamp(X(at), x0 + 40, x1 - 40), ay + 30, howLong(span), 'ink', 'c');
      /* the paces: a dot each, filled when one fits in the span, its name above */
      for (const { p, x, text, mid, r } of names) {
        const ly = ay - 38 - r * ROW;
        c.strokeStyle = col(p); c.globalAlpha = p.fits ? 0.7 : 0.35; c.lineWidth = 1; c.beginPath(); c.moveTo(x, ay - 8); c.lineTo(x, ly + 17); c.stroke(); c.globalAlpha = 1;
        disc(c, x, ay, 6.5); if (p.fits) { c.fillStyle = col(p); c.fill(); } c.strokeStyle = col(p); c.lineWidth = 2; c.stroke();
        g.lab(mid, ly, text, p.fits ? 'ink' : '', 'c');
      }
    } else {
      /* down the card: the shortest at the top; the labels in a column at the right, pushed apart */
      const ax = B.x + 18, y0 = B.y + 8, y1 = B.y + B.h - 8, Y = lg => y0 + (lg - LO) / (HI - LO) * (y1 - y0), lx = ax + 40;
      c.fillStyle = P.blue; c.globalAlpha = 0.13; c.fillRect(ax - 10, y0, 20, Y(at) - y0); c.globalAlpha = 1;
      c.strokeStyle = P.blue; c.lineWidth = 2; c.beginPath(); c.moveTo(ax - 15, Y(at)); c.lineTo(ax + 15, Y(at)); c.stroke();
      c.strokeStyle = P.line; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ax, y0); c.lineTo(ax, y1);
      for (let k = Math.ceil(LO); k <= HI; k++) { c.moveTo(ax - 3, Y(k)); c.lineTo(ax + 3, Y(k)); }
      c.stroke();
      const L = Fd.paces.map(p => ({ y: Y(Math.log10(p.s)), p, text: w('time', 'l.' + p.id), tone: p.fits ? 'ink' : '' }))
        .concat(MARKS_AT.map(([k, lg]) => ({ y: Y(lg), text: w('time', 'l.' + k), tone: 'lo' })), [{ y: Y(at), text: howLong(span), tone: 'ink', span: true }]).sort((a, b) => a.y - b.y);
      let last = -Infinity; for (const l of L) { l.ly = Math.max(l.y - 8, last + 17); last = l.ly; }
      const over = last + 16 - y1; if (over > 0) for (const l of L) l.ly -= over;
      for (const l of L) {
        const colr = l.p ? col(l.p) : l.span ? P.blue : P.line;
        c.strokeStyle = colr; c.globalAlpha = l.p && !l.p.fits ? 0.35 : 0.6; c.lineWidth = 1; c.beginPath(); c.moveTo(ax + 8, l.y); c.lineTo(lx - 6, l.ly + 8); c.stroke(); c.globalAlpha = 1;
        if (l.p) { disc(c, ax, l.y, 6); if (l.p.fits) { c.fillStyle = colr; c.fill(); } c.strokeStyle = colr; c.lineWidth = 2; c.stroke(); }
        g.lab(lx, l.ly, l.text, l.tone);
      }
    }
    const make = Fd.by.make.n;
    return { reads: [
      { v: big(Fd.by.tick.n), k: w('time', 'r.ticks') },
      { v: make >= 1 ? big(make) : w('time', 'v.none'), k: w('time', 'r.wafers'), tone: make >= 1 ? 'good' : 'bad' },
      { v: w('time', 'v.of', { n: Fd.follow, m: Fd.of }), k: w('time', 'r.follow') }],
      cap: wide ? null : w('time', 'capNarrow') };
  }
};

/* ---- Machines that build machines: a row of NAND gates builds a copy of itself from its description, and the copy
   the next (law() of src/engines/generations.js). Above, the machines of a few generations, each drawn at the size of
   the jobs it does, standing over their generation; below, how many jobs every generation does, this run bold and the
   others faint, the person's design a dashed line. How often a part is copied wrong (↔), how many copies the test
   chooses from (↕; one: no test) ---- */
PICS.self = {
  u0: ERRS.indexOf(0.02) / (ERRS.length - 1), v0: 0, hstep: ERRS.length - 1, vstep: CHOOSE.length - 1,
  frame(g) {
    const { c, P, box: B } = g, L = law(errAt(g.u), chooseAt(g.v)), wide = B.w >= 520, nJ = JOBS.length, first = L.one[0];
    const every = wide ? 10 : 20, shown = L.one.map((x, k) => ({ x, k })).filter(o => o.k % every === 0);
    /* the machines' room: the biggest machine is as wide as a column of the row */
    const side1 = Math.min((B.w - 16) / shown.length - 14, wide ? 96 : 76), rowH = side1 + 34;
    const x0 = B.x + side1 / 2 + 6, x1 = B.x + B.w - side1 / 2 - 6, X = k => x0 + (k / GENS) * (x1 - x0);
    const cy0 = B.y + rowH + 26, cy1 = B.y + B.h - (wide ? 26 : 40), Y = n => cy1 - (n / nJ) * (cy1 - cy0);
    /* a machine's area grows with the jobs it does: all twelve fill a column of the row */
    const sideOf = n => side1 * Math.sqrt(Math.max(n, 0.4) / nJ);
    /* the row: each machine a rounded square, a dot in it for each job it does (ink: the person's design did it too;
       blue: found since), its edge blue when richer than the first, amber when poorer */
    const mid = B.y + 8 + side1 / 2;
    shown.forEach(({ x, k }, i) => {
      const s = sideOf(x.rich), cx = X(k), r = Math.min(10, s * 0.18);
      c.beginPath(); c.roundRect(cx - s / 2, mid - s / 2, s, s, r); c.fillStyle = P.bg; c.fill();
      c.strokeStyle = x.rich > first.rich ? P.blue : x.rich < first.rich ? P.warm : P.ink; c.lineWidth = 1.6; c.stroke();
      const did = x.jobs.map((at, j) => (at >= 0 ? j : -1)).filter(j => j >= 0), cols = Math.max(1, Math.ceil(Math.sqrt(did.length))), rows = Math.ceil(did.length / cols), q = s / (cols + 1), rd = clamp(q * 0.28, 1.6, 4.4);
      did.forEach((j, n) => { disc(c, cx + ((n % cols) - (cols - 1) / 2) * q, mid + (Math.floor(n / cols) - (rows - 1) / 2) * q, rd); c.fillStyle = first.jobs[j] >= 0 ? P.ink : P.blue; c.fill(); });
      /* builds: an arrow to the next one shown */
      if (i < shown.length - 1) {
        const nx = X(shown[i + 1].k), a = cx + s / 2 + 4, b = nx - sideOf(shown[i + 1].x.rich) / 2 - 4;
        if (b - a > 8) { c.strokeStyle = P.muted; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a, mid); c.lineTo(b, mid); c.lineTo(b - 5, mid - 4); c.moveTo(b, mid); c.lineTo(b - 5, mid + 4); c.stroke(); }
      }
      g.lab(cx, mid + side1 / 2 + 6, w('self', 'l.jobs', { n: x.rich }), x.rich < first.rich ? 'warm' : 'ink', 'c');
      /* a thread down to its generation on the line below */
      c.strokeStyle = P.line; c.globalAlpha = 0.7; c.setLineDash([2, 4]); c.lineWidth = 1; c.beginPath(); c.moveTo(cx, mid + side1 / 2 + 24); c.lineTo(cx, Y(x.rich) - 6); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    });
    /* the line: jobs, generation by generation */
    c.strokeStyle = P.line; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, cy0); c.lineTo(x0, cy1); c.lineTo(x1, cy1); c.stroke();
    c.setLineDash([5, 4]); c.strokeStyle = P.ink; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(x0, Y(first.rich)); c.lineTo(x1, Y(first.rich)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    const run = (ns, col, lw, a) => { c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = a; c.beginPath(); ns.forEach((n, k) => { const px = X(k), py = Y(n); if (k) { c.lineTo(px, Y(ns[k - 1])); c.lineTo(px, py); } else c.moveTo(px, py); }); c.stroke(); c.globalAlpha = 1; };
    L.runs.slice(1).forEach(ns => run(ns, P.muted, 1, 0.35));
    run(L.runs[0], P.blue, 2.4, 1);
    shown.forEach(({ x, k }) => { disc(c, X(k), Y(x.rich), 4.5); c.fillStyle = P.blue; c.fill(); c.strokeStyle = P.solid; c.lineWidth = 1.5; c.stroke(); });
    if (wide) g.lab(x0 - 6, Y(nJ) - 8, w('self', 'l.all', { n: nJ }), 'lo', 'r'); else g.lab(x0 + 6, Y(nJ) - 8, w('self', 'l.all', { n: nJ }), 'lo');
    g.lab(x0 - 6, Y(0) - 8, w('self', 'l.none'), 'lo', 'r');
    g.lab(x1, Y(first.rich) - 20, w('self', 'l.first', { n: first.rich }), 'lo', 'r');
    shown.forEach(({ k }) => g.lab(X(k), cy1 + 6, String(k), 'lo', 'c'));
    g.lab(x1, cy1 + (wide ? 6 : 22), w('self', 'l.gens'), '', 'r');
    /* the hardest job the last generation does */
    const last = L.one[GENS], top = JOBS.reduce((h, j, i) => (last.jobs[i] >= 0 ? j : h), null), d = last.rich - first.rich;
    return { reads: [
      { v: w('self', 'v.of', { n: last.rich, m: nJ }), k: w('self', 'r.last', { g: GENS, f: first.rich }), tone: d > 0 ? 'good' : d < 0 ? 'bad' : '' },
      { v: w('self', 'v.of', { n: L.richer, m: RUNS }), k: w('self', 'r.richer', { p: L.poorer }) },
      { v: top ? w('self', 'job.' + top.id) : w('self', 'v.nothing'), k: top ? w('self', 'r.hardest', { n: NANDS[top.id] }) : w('self', 'r.nothing') }],
      cap: wide ? null : w('self', 'capNarrow') };
  }
};
