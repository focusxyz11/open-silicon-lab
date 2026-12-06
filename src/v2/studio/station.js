/* Inside a station of the line, drawn (#512): the machine at work, your wafer, your die as made down to a switch. */
import { DIE } from './plan.js';
import { alpha } from './kit.js';
import { madeDie } from './made.js';

/* ---- inside a station (#512, GUIDE.md §3): the machine cut open at the wafer's left, its one moving part at work, the
   wafer from above with the guide's 21 dies (each your die after this step, a failed one red), and your die at the
   centre, which the camera goes into, drawn closer as in the studio with this step's rules. At the switch level a cut
   through one switch stands at the cell's left, joined to it by a dotted line. Words come back as labels; figures are
   the record's, each with its mark ---- */
const DIES21 = (() => { const rows = [3, 5, 5, 5, 3], out = []; rows.forEach((n, j) => { for (let i = 0; i < n; i++) out.push([i - (n - 1) / 2, j - 2]); }); return out; })();
export function madeView(ctx, P, cam, o) {
  const { C, words } = o, S = P.station, s = cam.s, X = x => cam.ox + x * s, Y = y => cam.oy + y * s, labels = [], f = S.f, chip = S.chip || {}, test = chip.test;
  const Wf = S.wafer, t = o.time != null ? o.time / 1000 : 0;
  let moving = false;
  ctx.save();
  /* the machine, cut open: its walls, the wafer edge-on on its stage, your die a short mark, the moving part */
  const Mc = S.machine;
  /* at Package the canvas says, for checks, the cooler drawn and the drawing's lowest line on the screen (the package or
     your die under it), which on a phone stands above the strip (#750), and the package's rectangle (#782) */
  const cv = ctx.canvas && ctx.canvas.dataset; let pk = null;
  if (cv) { delete cv.cooler; delete cv.bottom; delete cv.pack; }
  const PM = S.step === 'pkg' ? packRect(Mc, o.W > 720) : null;
  if (PM) { pk = Mc.w * s > 30 ? packageCut(ctx, S, PM, X, Y, s, C, labels, words, t, o.time == null, PM !== Mc) : null; if (pk && pk.moving) moving = true; }
  else if (Mc.w * s > 30) {
    const mx = X(Mc.x), my = Y(Mc.y), mw = Mc.w * s, mh = Mc.h * s, ink = alpha(C.ink, 0.85);
    ctx.setLineDash([]); ctx.lineWidth = 1.3; ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(mx, my + mh * 0.08); ctx.lineTo(mx, my + mh); ctx.lineTo(mx + mw, my + mh); ctx.lineTo(mx + mw, my + mh * 0.08); ctx.lineTo(mx + mw * 0.75, my); ctx.lineTo(mx + mw * 0.25, my); ctx.closePath(); ctx.stroke();
    const sy = my + mh * 0.82, wx0 = mx + mw * 0.25, wx1 = mx + mw * 0.75;
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx0, sy); ctx.lineTo(wx1, sy); ctx.stroke();
    ctx.lineWidth = 1.3; ctx.strokeRect(mx + mw * 0.2, sy + 4, mw * 0.6, mh * 0.06);
    /* at the bond the wafer on the stage is the carrier: your die is on your wafer, face down over it */
    if (S.step !== 'bond') { ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo((wx0 + wx1) / 2 - mw * 0.02, sy); ctx.lineTo((wx0 + wx1) / 2 + mw * 0.02, sy); ctx.stroke(); }
    ctx.lineWidth = 1.4; const still = o.time == null;
    if (S.step === 'crystal') { ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(mx + mw * 0.3, my + mh * 0.5); ctx.lineTo(mx + mw * 0.3, my + mh * 0.7); ctx.lineTo(mx + mw * 0.7, my + mh * 0.7); ctx.lineTo(mx + mw * 0.7, my + mh * 0.5); ctx.stroke();
      ctx.fillStyle = alpha(C.accent, 0.35); ctx.fillRect(mx + mw * 0.31, my + mh * 0.6, mw * 0.38, mh * 0.095); ctx.strokeStyle = C.accent; ctx.strokeRect(mx + mw * 0.46, my + mh * 0.15, mw * 0.08, mh * 0.46);
      for (let k = 0; k < 5; k++) { const yy = my + mh * (0.18 + ((k * 0.09 + t * 0.05) % 0.42)); ctx.beginPath(); ctx.moveTo(mx + mw * 0.46, yy); ctx.lineTo(mx + mw * 0.54, yy); ctx.stroke(); } moving = !still; }
    else if (S.step === 'deposit') { ctx.strokeStyle = ink; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(mx + mw * 0.2, my + mh * 0.2); ctx.lineTo(mx + mw * 0.8, my + mh * 0.2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.accent; for (let k = 0; k < 18; k++) { const xx = mx + mw * (0.24 + (k * 0.031) % 0.52), yy = my + mh * (0.22 + ((k * 0.137 + t * 0.25) % 0.58)); ctx.fillRect(xx, yy, 2.5, 2.5); } moving = !still; }
    else if (S.step === 'print') { const pts = [[0.12, 0.1], [0.3, 0.22], [0.18, 0.34], [0.4, 0.3], [0.32, 0.12], [0.5, 0.06], [0.5, 0.16], [0.5, 0.78]];
      ctx.strokeStyle = alpha(C.accent, 0.8); ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(mx + mw * p[0], my + mh * p[1]) : ctx.moveTo(mx + mw * p[0], my + mh * p[1]))); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 3.5; pts.slice(1, 5).forEach(p => { ctx.beginPath(); ctx.moveTo(mx + mw * (p[0] - 0.03), my + mh * p[1]); ctx.lineTo(mx + mw * (p[0] + 0.03), my + mh * p[1]); ctx.stroke(); });
      ctx.strokeRect(mx + mw * 0.42, my + mh * 0.14, mw * 0.16, mh * 0.03);
      const u = (t * 0.6) % 1, k = Math.floor(u * 7), e = u * 7 - k, a = pts[k], b = pts[k + 1]; ctx.fillStyle = C.accent; ctx.fillRect(mx + mw * (a[0] + (b[0] - a[0]) * e) - 3, my + mh * (a[1] + (b[1] - a[1]) * e) - 3, 6, 6); moving = !still; }
    else if (S.step === 'etch') { ctx.strokeStyle = ink; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(mx + mw * 0.22, my + mh * 0.18); ctx.lineTo(mx + mw * 0.78, my + mh * 0.18); ctx.stroke();
      const br = 0.5 + 0.2 * Math.sin(t * 2.4); ctx.fillStyle = alpha(C.bad, 0.18 + 0.12 * br); ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, my + mh * 0.42, mw * 0.28, mh * (0.12 + 0.02 * br), 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1.2; for (let k = 0; k < 12; k++) { const xx = mx + mw * (0.28 + (k * 0.047) % 0.44), yy = my + mh * (0.5 + ((k * 0.11 + t * 0.6) % 0.28)); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + mh * 0.03); ctx.stroke(); } moving = !still; }
    else if (S.step === 'implant') { ctx.strokeStyle = ink; ctx.strokeRect(mx + mw * 0.08, my + mh * 0.1, mw * 0.18, mh * 0.12); ctx.beginPath(); ctx.arc(mx + mw * 0.4, my + mh * 0.3, mw * 0.14, Math.PI, Math.PI * 1.5); ctx.stroke();
      const sw = Math.sin(t * 1.6) * 0.18; ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx + mw * 0.26, my + mh * 0.16); ctx.lineTo(mx + mw * 0.4, my + mh * 0.16); ctx.lineTo(mx + mw * (0.5 + sw), sy); ctx.stroke(); moving = !still; }
    else if (S.step === 'wires') { ctx.strokeStyle = ink; for (let k = 0; k < 4; k++) ctx.strokeRect(mx + mw * 0.25, sy - (k + 1) * mh * 0.035, mw * 0.5, mh * 0.03);
      const a0 = t * 1.5; ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, my + mh * 0.35, mw * 0.22, mh * 0.05, 0, 0, 6.2832); ctx.stroke(); ctx.strokeStyle = C.accent; ctx.beginPath(); ctx.moveTo(mx + mw * 0.5, my + mh * 0.35); ctx.lineTo(mx + mw * (0.5 + 0.22 * Math.cos(a0)), my + mh * (0.35 + 0.05 * Math.sin(a0))); ctx.stroke(); moving = !still; }
    else if (S.step === 'test') { const dy = (Math.sin(t * 1.8) + 1) * 0.06; ctx.strokeStyle = ink; ctx.strokeRect(mx + mw * 0.3, my + mh * (0.45 + dy), mw * 0.4, mh * 0.06);
      ctx.strokeStyle = C.accent; for (let k = 0; k < 8; k++) { const xx = mx + mw * (0.33 + k * 0.048); ctx.beginPath(); ctx.moveTo(xx, my + mh * (0.51 + dy)); ctx.lineTo(xx, my + mh * (0.56 + dy)); ctx.stroke(); } moving = !still; }
    else if (S.step === 'bond') { if (bonder(ctx, S, { mx, my, mw, mh, sy, wx0, wx1 }, C, ink, labels, words, t, still)) moving = true; }
    const mk = 'sd.fab.machine.' + S.step; if (mw > 120) labels.push({ x: mx, y: my - 8, text: words(mk), kind: 'name', part: 'machine' });
  }
  /* the wafer from above: a disc, its 21 dies, yours at the centre */
  const pitch = Wf.pitch, d = DIE;
  /* at Package there is no wafer: one good die (GUIDE.md §3) */
  /* at the bond your wafer lies face down on a carrier: the carrier's rim shows beside it */
  if (!Wf.none && S.step === 'bond') { const o2 = Wf.r * 0.045; ctx.setLineDash([]); ctx.lineWidth = Math.max(1.2, Math.min(3, Wf.r * s / 80)); ctx.strokeStyle = alpha(C.ink, 0.45); ctx.fillStyle = alpha(C.ink, 0.07);
    ctx.beginPath(); ctx.arc(X(Wf.cx + o2), Y(Wf.cy + o2), Wf.r * s, 0, 6.2832); ctx.fill(); ctx.stroke(); }
  if (!Wf.none) { ctx.setLineDash([]); ctx.lineWidth = Math.max(1.5, Math.min(4, Wf.r * s / 60)); ctx.strokeStyle = alpha(C.ink, 0.85); ctx.fillStyle = alpha(C.accent, f >= 1 ? 0.1 : 0.05);
    ctx.beginPath(); ctx.arc(X(Wf.cx), Y(Wf.cy), Wf.r * s, 0, 6.2832); ctx.fill(); ctx.stroke(); }
  if (!Wf.none) DIES21.forEach(([i, j], k) => {
    const x0 = Wf.cx + i * pitch - d / 2, y0 = Wf.cy + j * pitch - d / 2, c = { ox: X(x0), oy: Y(y0), s };
    if (i === 0 && j === 0) return;
    if (c.ox > o.W + 10 || c.ox + d * s < -10 || c.oy > o.H + 10 || c.oy + d * s < -10) return;
    madeDie(ctx, P, c, { C, made: { f, stopped: !!chip.stopped, failed: f === 6 && test ? !test.good[k] : false, cells: chip.cells } });
  });
  /* your die, closer: the made die, and its cells as layout once large */
  const centre = DIES21.findIndex(q => q[0] === 0 && q[1] === 0);
  madeDie(ctx, P, cam, { C, made: { f, stopped: !!chip.stopped, failed: f === 6 && test ? !test.good[centre] : false, cells: chip.cells } });
  const dieW = d * s;
  if (pk && cv) cv.bottom = String(Math.round(Math.max(pk.low, Y(d))));
  /* named once large enough; at Package on a wider screen, where it stands alone under the package's figures, named
     smaller (#782: the square read as nothing) */
  if (dieW > (PM && o.W > 720 ? 60 : 140) && dieW < 1600) labels.push({ x: X(0), y: Y(0) - 8, text: words('sd.fab.yours'), kind: 'name', part: 'die' });
  /* a copy that strays, named; the cut through one switch */
  const mc = new Map((chip.cells || []).map(c => [c.id, c]));
  if (f >= 3 && !chip.stopped) P.cells.forEach(c => { const m = mc.get(c.id); if (m && m.stray && c.w * s > 110) labels.push({ x: X(c.x), y: Y(c.y + c.h) + 8, text: words('sd.fab.strays'), kind: 'aside', part: 'stray:' + c.id, bad: true }); });
  const c0 = P.cells[0];
  if (c0 && c0.h * s > 150 && !chip.stopped && S.step !== 'pkg') section(ctx, c0, mc.get(c0.id), f, X, Y, s, C, labels, words, S.step === 'bond');
  /* the step's figures, from the record, under the wafer (on a phone too, where the wafer stands about 110 px across:
     the figure is what the line's care changes, GUIDE.md §3) */
  const R = S.report;
  if (R && PM) packageFigures(S, PM, X, Y, s, labels, words, pk, PM !== Mc);
  else if (R && Wf.r * s > 90 && Wf.r * s < 4000) {
    const key = { print: 'print', etch: 'etch', implant: 'specks', wires: 'specks', bond: 'bond', test: 'test' }[S.step];
    /* the bond's one figure (#929): the anneal's heat against what the wires bear, both the report's */
    if (key) { const F = R.figures, fig = key === 'print' ? { x: F.spread.toFixed(2) } : key === 'etch' ? { x: F.spread.toFixed(2), n: F.strays } : key === 'specks' ? { x: F.specks.toFixed(2) } : key === 'bond' ? { a: F.anneal, b: F.budget } : { g: F.good, y: Math.round(F.yield * 100) };
      const fid = key === 'print' || key === 'etch' ? R.fid.spread : key === 'specks' ? R.fid.specks : key === 'bond' ? R.fid.anneal : R.fid.yield;
      const bad = key === 'test' ? F.good < 21 : key === 'bond' ? R.wrong.some(w => w.what === 'heat') : false;
      const fk = 'sd.fab.fig.' + key; labels.push({ x: X(Wf.cx - Wf.r * 0.7), y: Y(Wf.cy + Wf.r) + 12, text: words(fk, fig), kind: 'figure', part: 'figure', fid, bad }); }
  }
  ctx.restore();
  if (moving) labels.moving = true;
  return labels;
}
/* a cut through one switch, at the cell's left: bare silicon, the film, the resist (its exposed part blue), the gate
   standing at its copy's width, the wells, the contacts and a metal line, each from the step that adds it */
function section(ctx, c, m, f, X, Y, s, C, labels, words, bonded) {
  const w = c.w * s * 1.3, h = c.h * s, x = X(c.x) - w - c.w * s * 0.4, y0 = Y(c.y) + h * 0.62, u = h * 0.1, ink = alpha(C.ink, 0.85);
  ctx.setLineDash([2, 4]); ctx.strokeStyle = alpha(C.ink, 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(c.x), Y(c.y) + h / 2); ctx.lineTo(x + w, y0 - u); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = alpha(C.ink, 0.18); ctx.fillRect(x, y0, w, u * 2.4);
  if (f >= 1 && f < 3) { ctx.fillStyle = alpha(C.ink, 0.45); ctx.fillRect(x, y0 - u, w, u); }
  if (f === 2) { ctx.fillStyle = alpha(C.accent, 0.6); ctx.fillRect(x + w * 0.42, y0 - u * 2.4, w * 0.16, u * 1.4); }
  const jit = m ? m.jit : 0;
  if (f >= 3) { ctx.fillStyle = m && m.stray ? C.bad : ink; ctx.fillRect(x + w * 0.42 - w * 0.03 * jit, y0 - u * 1.6, w * 0.16 * (1 + jit * 0.5), u * 1.6); }
  if (f >= 4) { ctx.fillStyle = alpha(C.accent, 0.55); ctx.fillRect(x + w * 0.12, y0, w * 0.26, u * 1.2); ctx.fillRect(x + w * 0.62, y0, w * 0.26, u * 1.2); }
  if (f >= 5) { ctx.fillStyle = ink; ctx.fillRect(x + w * 0.22, y0 - u * 2.6, w * 0.05, u * 2.6); ctx.fillRect(x + w * 0.73, y0 - u * 2.6, w * 0.05, u * 2.6); ctx.fillRect(x + w * 0.1, y0 - u * 3.1, w * 0.8, u * 0.5); }
  /* bonded (#929): the carrier joined on the wiring side, the bond a thin layer between (your wafer lies face down on it) */
  let top = y0 - u * 3.4;
  if (bonded) { ctx.fillStyle = alpha(C.accent, 0.7); ctx.fillRect(x, y0 - u * 3.45, w, u * 0.3); ctx.fillStyle = alpha(C.ink, 0.3); ctx.fillRect(x, y0 - u * 5, w, u * 1.55); top = y0 - u * 5.2;
    /* named under the cut, as wide as it, clear of your cells at its right */
    labels.push({ x, y: y0 + u * 2.4 + 10, max: w, text: words('sd.fab.carrier'), kind: 'aside', part: 'carrier' }); }
  labels.push({ x, y: top - 8, text: words('sd.fab.section'), kind: 'aside', part: 'section' });
}

/* ---- the bonder cut open (#929, the bond of src/engines/stations.js BOND): your wafer turned face down, its wiring (the
   accent's thin layers) against a carrier lying on the heated stage, a head pressing the two together; a dashed arc at
   the left says it was turned over. The one moving part is the press: as it comes down the heater under the stage glows
   (the anneal). At the right a gauge: the anneal's heat filled against the heat the wires bear, a dashed line, both the
   report's figures (never a number here); red where the anneal would pass it. Returns whether it moves ---- */
function bonder(ctx, S, G, C, ink, labels, words, t, still) {
  const { mx, my, mw, mh, sy, wx0, wx1 } = G, th = mh * 0.035, wy = sy - 2.5 - th, cx = (wx0 + wx1) / 2;
  const press = still ? 1 : (1 - Math.cos(t * 1.3)) / 2, glow = press * press;
  ctx.setLineDash([]);
  /* your wafer, face down: the silicon above, its wiring underneath against the carrier, your die a mark on its face */
  ctx.fillStyle = alpha(C.ink, 0.14); ctx.fillRect(wx0, wy, wx1 - wx0, th); ctx.strokeStyle = ink; ctx.lineWidth = 1.3; ctx.strokeRect(wx0, wy, wx1 - wx0, th);
  ctx.strokeStyle = alpha(C.accent, 0.8); ctx.lineWidth = 1; for (let k = 1; k <= 2; k++) { const yy = wy + th * (1 - k * 0.28); ctx.beginPath(); ctx.moveTo(wx0 + 2, yy); ctx.lineTo(wx1 - 2, yy); ctx.stroke(); }
  ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - mw * 0.02, wy + th - 1); ctx.lineTo(cx + mw * 0.02, wy + th - 1); ctx.stroke();
  /* the head on its rod, coming down onto your wafer's back */
  const hw = mw * 0.4, hh = mh * 0.07, hy = wy - hh - mh * 0.05 * (1 - press) - 1;
  ctx.strokeStyle = ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(cx, my + mh * 0.08); ctx.lineTo(cx, hy); ctx.stroke();
  ctx.fillStyle = alpha(C.ink, 0.2); ctx.fillRect(cx - hw / 2, hy, hw, hh); ctx.strokeRect(cx - hw / 2, hy, hw, hh);
  ctx.strokeStyle = alpha(C.accent, 0.4 + 0.6 * press); ctx.lineWidth = 1.4; const a = Math.max(3, mh * 0.025);
  for (const ax of [cx - hw * 0.3, cx + hw * 0.3]) { const ay = hy - mh * 0.04; ctx.beginPath(); ctx.moveTo(ax, ay - a * 2); ctx.lineTo(ax, ay); ctx.moveTo(ax - a, ay - a); ctx.lineTo(ax, ay); ctx.lineTo(ax + a, ay - a); ctx.stroke(); }
  /* turned over: a dashed arc over the wafer's right end, its arrow coming down onto it */
  const fr = mw * 0.085, fx = wx1 + fr * 0.75, fy = wy - mh * 0.1;
  ctx.strokeStyle = alpha(C.accent, 0.8); ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI, true); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(fx - fr - a, fy - a); ctx.lineTo(fx - fr, fy); ctx.lineTo(fx - fr + a, fy - a); ctx.stroke();
  /* the heater under the stage, glowing as the head presses */
  const hz = sy + 4 + mh * 0.03, n = 14;
  ctx.fillStyle = alpha(C.warm, 0.1 + 0.25 * glow); ctx.fillRect(mx + mw * 0.2, sy + 4, mw * 0.6, mh * 0.06);
  ctx.strokeStyle = alpha(C.warm, 0.35 + 0.6 * glow); ctx.lineWidth = 1.4; ctx.beginPath();
  for (let k = 0; k <= n; k++) { const xx = mx + mw * (0.23 + 0.54 * k / n), yy = hz + (k % 2 ? 1 : -1) * mh * 0.016; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  /* the gauge at the left wall: the anneal against what the wires bear, from the report; the limit's line runs out
     through the wall to its name, where there is room for it left of the machine */
  const F = S.report && S.report.figures;
  if (F && F.budget > 0) {
    const gw = Math.max(5, mw * 0.035), gx = mx + mw * 0.1 - gw / 2, gT = my + mh * 0.2, gB = sy, top = F.budget * 1.25, at = v => gB - (gB - gT) * Math.min(1, v / top);
    const hot = S.report.wrong.some(w => w.what === 'heat');
    ctx.fillStyle = hot ? alpha(C.bad, 0.75) : alpha(C.warm, 0.4 + 0.45 * glow); ctx.fillRect(gx, at(F.anneal), gw, gB - at(F.anneal));
    ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.strokeRect(gx, gT, gw, gB - gT);
    const by = at(F.budget), named = mx > 190; ctx.strokeStyle = C.bad; ctx.lineWidth = 1.6; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(named ? mx - 10 : gx - gw, by); ctx.lineTo(gx + gw * 2, by); ctx.stroke(); ctx.setLineDash([]);
    if (named) labels.push({ x: mx - 16, y: by - 9, end: mx - 16, text: words('sd.fab.limit'), kind: 'aside', part: 'limit' });
  }
  return !still;
}

/* ---- the package cut open (#500, GUIDE.md §3): your die on its board, on solder balls; the tiers your shape stacks on
   it (a tier of memory under the logic), bonded at the pitch you set, a bond a dot, the finer the denser; and the
   cooling your stack sets, each of the six drawn as it works (#750; the numbers are the carry's, src/engines/tiers.js
   COOLERS): a cold plate with its fins; a better plate, water running through a channel inside it; two-phase, the
   coolant boiling in the channel and leaving as bubbles; water straight on the silicon, jets falling on the top tier's
   back under a sealed cap, no lid between; coolant etched into the silicon, channels through every tier; or the whole
   package in a bath that boils on the chip, its vapour falling back from a cold coil. The one moving part is the
   coolant. A tier whose heat holds your machine back is tinted red (the record's carry says so). Drawn from the bottom
   of its rectangle up; its words above it and under it. Returns whether it moves and the lowest line it draws ---- */
/* the package's rectangle on the sheet: the station's, and on a wider screen, where the strip stands at the left and the
   picture has the frame's height (#782), larger by a fifth, nearer the frame's width, grown about its foot (the bath's
   floor, the board's balls), so its figures and your die under it stand where they did and, nearer, your die alone fills
   the view */
const PACK_GROW = 1.2, PACK_PIVOT = 0.92;
function packRect(M, wide) {
  if (!wide) return M;
  const k = PACK_GROW, cx = M.x + M.w / 2, py = M.y + M.h * PACK_PIVOT;
  return { x: cx - M.w * k / 2, y: py - M.h * PACK_PIVOT * k, w: M.w * k, h: M.h * k };
}
const COOL_WORD = { plate: 'sd.fab.plate', single: 'sd.fab.coolSingle', twophase: 'sd.fab.coolTwo', direct: 'sd.fab.coolDirect', silicon: 'sd.fab.coolSi', immerse: 'sd.fab.coolBath' };
function packageCut(ctx, S, M, X, Y, s, C, labels, words, t, still, wide) {
  const p = (S.chip && S.chip.pack) || null, mx = X(M.x), my = Y(M.y), w = M.w * s, h = M.h * s, ink = alpha(C.ink, 0.85);
  if (!p) return null;
  const sink = COOL_WORD[p.sink] ? p.sink : 'plate', layers = p.tiers > 1 ? p.tiers + 1 : 1, hot = S.run && S.run.by === 'heat';
  /* where everything stands: the board, the bumps the stack stands on, the tiers from the bottom up (memory first when
     there are tiers to stack) */
  const bx = mx + w * 0.06, bw = w * 0.88, bh = h * 0.06, by = my + h * 0.86 - bh;
  const sx = mx + w * 0.18, sw = w * 0.64, base = by - h * 0.03, gap = layers > 1 ? h * 0.026 : 0;
  const lh = layers > 1 ? Math.min(h * 0.1, (h * 0.5 - gap * (layers - 1)) / layers) : h * 0.16, L = [];
  for (let i = 0; i < layers; i++) L.push({ y: base - (i + 1) * lh - i * gap, mem: layers > 1 && i === 0 });
  const yTop = L[layers - 1].y, u = still ? 0 : t, flow = (k, m) => ((k / m + u * 0.25) % 1), lw = Math.max(1, Math.min(1.6, h / 140));
  let low = by + bh + h * 0.05, top;
  /* a chevron at (x, y) pointing along (dx, dy), a the length of its arms */
  const chev = (x, y, dx, dy, a) => { ctx.beginPath(); ctx.moveTo(x - dx * a - dy * a * 0.75, y - dy * a + dx * a * 0.75); ctx.lineTo(x, y); ctx.lineTo(x - dx * a + dy * a * 0.75, y - dy * a - dx * a * 0.75); ctx.stroke(); };
  const bubble = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.stroke(); };
  ctx.setLineDash([]); ctx.lineWidth = 1.3; ctx.strokeStyle = ink;
  /* immersion: the bath first, the package standing in it, sealed under a lid with a cold coil in the vapour above */
  let bath = null;
  if (sink === 'immerse') {
    const x0 = mx + w * 0.015, x1 = mx + w * 0.985, tb = by + bh + h * 0.065, lvl = yTop - h * 0.12, tt = yTop - h * 0.29;
    bath = { x0, x1, tb, lvl, tt };
    ctx.fillStyle = alpha(C.accent, 0.13); ctx.beginPath(); ctx.moveTo(x0, tb); ctx.lineTo(x0, lvl);
    for (let k = 0; k <= 24; k++) ctx.lineTo(x0 + (x1 - x0) * k / 24, lvl + Math.sin(k * 0.9 + u * 2) * Math.max(0.8, h * 0.006));
    ctx.lineTo(x1, tb); ctx.closePath(); ctx.fill();
    low = tb + 1; top = tt;
  }
  /* the board, its solder balls under it, and the bumps the stack stands on */
  ctx.fillStyle = alpha(C.ink, 0.12); ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = ink; ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = alpha(C.ink, 0.55); for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(bx + bw * (k + 0.5) / 14, by + bh + h * 0.028, Math.max(1.2, h * 0.022), 0, 6.2832); ctx.fill(); }
  ctx.fillStyle = alpha(C.ink, 0.5); for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(sx + sw * (k + 0.5) / 18, base + h * 0.015, Math.max(1, h * 0.011), 0, 6.2832); ctx.fill(); }
  /* the tiers */
  L.forEach(l => { ctx.fillStyle = l.mem ? alpha(C.accent, 0.14) : hot ? alpha(C.bad, 0.3) : C.panel; ctx.fillRect(sx, l.y, sw, lh); ctx.strokeStyle = ink; ctx.strokeRect(sx, l.y, sw, lh); });
  /* the bonds between tiers: a dot a bond, spaced as the pitch (20 µm: 8 across, 4.5 µm: 36) */
  const n = Math.max(2, Math.round(160 / p.pitch)), r = Math.max(0.8, Math.min(gap * 0.4, sw / n * 0.28));
  ctx.fillStyle = C.accent; for (let i = 1; i < layers; i++) { const yy = L[i].y + lh + gap / 2; for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.arc(sx + sw * (k + 0.5) / n, yy, r, 0, 6.2832); ctx.fill(); } }
  /* the cooling, and the coolant moving through it */
  if (sink === 'plate') {
    const ph = h * 0.07, py = yTop - ph - h * 0.01, fy = py - h * 0.1; ctx.strokeStyle = ink;
    ctx.fillStyle = alpha(C.ink, 0.2); ctx.fillRect(sx - w * 0.03, py, sw + w * 0.06, ph); ctx.strokeRect(sx - w * 0.03, py, sw + w * 0.06, ph);
    ctx.beginPath(); for (let k = 0; k <= 16; k++) { const fx = sx - w * 0.02 + (sw + w * 0.04) * k / 16; ctx.moveTo(fx, py); ctx.lineTo(fx, fy); } ctx.stroke();
    ctx.fillStyle = C.accent; for (let k = 0; k < 10; k++) ctx.fillRect(sx - w * 0.02 + (sw + w * 0.04) * flow(k, 10) - 2, py + ph * 0.5 - 2, 4, 4);
    top = fy;
  } else if (sink === 'single' || sink === 'twophase') {
    /* a plate on the top tier with a channel inside it, fed down a pipe at the left and drained up one at the right;
       single-phase: water warming as it runs (blue to warm), arrows the way it flows; two-phase: the coolant boils on the
       plate's hot floor, its bubbles growing as they run and rising out of the drain */
    const two = sink === 'twophase', px = sx - w * 0.03, pw = sw + w * 0.06, ph = h * 0.1, py = yTop - ph - h * 0.008;
    const cx0 = px + pw * 0.035, cx1 = px + pw * 0.965, cy = py + ph * 0.24, ch = ph * 0.52, pd = Math.max(5, pw * 0.055), pt = py - h * 0.085;
    ctx.fillStyle = alpha(C.ink, 0.2); ctx.fillRect(px, py, pw, ph); ctx.strokeStyle = ink; ctx.lineWidth = 1.3; ctx.strokeRect(px, py, pw, ph);
    const g = ctx.createLinearGradient(cx0, 0, cx1, 0);
    g.addColorStop(0, alpha(C.accent, 0.45)); g.addColorStop(1, two ? alpha(C.accent, 0.12) : alpha(C.warm, 0.45));
    ctx.fillStyle = g; ctx.fillRect(cx0, cy, cx1 - cx0, ch);
    [[cx0, alpha(C.accent, 0.45)], [cx1 - pd, two ? alpha(C.accent, 0.12) : alpha(C.warm, 0.45)]].forEach(([x, f]) => { ctx.fillStyle = f; ctx.fillRect(x, pt, pd, cy - pt); ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, pt); ctx.moveTo(x + pd, py); ctx.lineTo(x + pd, pt); ctx.stroke(); });
    ctx.strokeStyle = C.accent; ctx.lineWidth = lw * 1.2; const a = Math.max(2.2, ch * 0.32);
    chev(cx0 + pd / 2, pt + (cy - pt) * (0.35 + 0.3 * flow(0, 1)) + a, 0, 1, a);
    if (!two) {
      for (let k = 0; k < 7; k++) { const x = cx0 + pd + (cx1 - cx0 - pd * 2) * flow(k, 7); ctx.strokeStyle = alpha(C.accent, 0.95); chev(x + a, cy + ch / 2, 1, 0, a); }
      ctx.strokeStyle = alpha(C.warm, 0.95); chev(cx1 - pd / 2, pt + (cy - pt) * (0.65 - 0.3 * flow(0, 1)) - a, 0, -1, a);
    } else {
      ctx.lineWidth = lw; ctx.strokeStyle = C.accent; ctx.fillStyle = alpha(C.bg, 0.6);
      for (let k = 0; k < 14; k++) { const q = flow(k, 14), rr = Math.max(1, ch * (0.1 + 0.32 * q)), x = cx0 + pd + (cx1 - cx0 - pd * 2) * q; bubble(x, cy + ch - rr - ch * 0.04 - (ch - rr * 2 - ch * 0.08) * q * 0.6 * ((k % 3) / 2), rr); }
      for (let k = 0; k < 4; k++) { const q = flow(k, 4), rr = Math.max(1, Math.min(pd * 0.36, ch * 0.42)); bubble(cx1 - pd / 2 + Math.sin(k * 2 + q * 6) * pd * 0.12, cy + ch / 2 - (cy + ch / 2 - pt) * q, rr); }
    }
    ctx.lineWidth = 1.3; top = pt;
  } else if (sink === 'direct') {
    /* water on the silicon: a cap sealed on the top tier's back (no lid, no plate between), fed at its middle, its jets
       falling straight on the silicon and running out to drains at both sides; the wet face drawn in the coolant's colour */
    const kx0 = sx + sw * 0.02, kx1 = sx + sw * 0.98, kh = h * 0.1, ky = yTop - kh, nt = ky + kh * 0.28, pd = Math.max(5, sw * 0.06), pt = ky - h * 0.07, mid = (kx0 + kx1) / 2;
    ctx.fillStyle = alpha(C.accent, 0.22); ctx.fillRect(kx0, nt, kx1 - kx0, yTop - nt);
    ctx.fillStyle = alpha(C.ink, 0.2); ctx.fillRect(kx0, ky, kx1 - kx0, nt - ky);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(kx0, yTop); ctx.lineTo(kx0, ky); ctx.lineTo(kx1, ky); ctx.lineTo(kx1, yTop); ctx.moveTo(kx0, nt); ctx.lineTo(kx1, nt); ctx.stroke();
    ctx.fillStyle = ink; const sl = Math.max(2, kh * 0.14); ctx.fillRect(kx0 - sl * 0.5, yTop - sl, sl * 1.4, sl); ctx.fillRect(kx1 - sl * 0.9, yTop - sl, sl * 1.4, sl);
    [[mid - pd / 2, alpha(C.accent, 0.45)], [kx0 + sw * 0.03, alpha(C.warm, 0.45)], [kx1 - sw * 0.03 - pd, alpha(C.warm, 0.45)]].forEach(([x, f], i) => { const yb = i ? ky : ky; ctx.fillStyle = f; ctx.fillRect(x, pt, pd, yb - pt); ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(x, yb); ctx.lineTo(x, pt); ctx.moveTo(x + pd, yb); ctx.lineTo(x + pd, pt); ctx.stroke(); });
    ctx.strokeStyle = C.accent; ctx.lineWidth = Math.max(1.5, lw * 1.6); ctx.beginPath(); ctx.moveTo(sx, yTop); ctx.lineTo(sx + sw, yTop); ctx.stroke();
    const a = Math.max(2.2, (yTop - nt) * 0.22), jets = 7; ctx.lineWidth = lw * 1.2;
    for (let k = 0; k < jets; k++) { const x = kx0 + (kx1 - kx0) * (k + 0.5) / jets; ctx.strokeStyle = alpha(C.accent, 0.5); ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, nt); ctx.lineTo(x, yTop - 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.accent; chev(x, nt + (yTop - nt - a) * flow(k * 3, jets) + a, 0, 1, a); }
    ctx.strokeStyle = C.accent; chev(mid, pt + (ky - pt) * (0.25 + 0.35 * flow(0, 1)) + a, 0, 1, a);
    ctx.strokeStyle = alpha(C.warm, 0.95); [kx0 + sw * 0.03 + pd / 2, kx1 - sw * 0.03 - pd / 2].forEach(x => chev(x, pt + (ky - pt) * (0.75 - 0.35 * flow(0, 1)) - a, 0, -1, a));
    ctx.lineWidth = 1.3; top = pt;
  } else if (sink === 'silicon') {
    /* channels etched in every tier, fed at the left and drained at the right */
    const ix = mx + w * 0.1, ox = mx + w * 0.9;
    ctx.strokeStyle = alpha(C.accent, 0.9); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ix, L[0].y + lh / 2); ctx.lineTo(ix, yTop - h * 0.04); ctx.moveTo(ox, L[0].y + lh / 2); ctx.lineTo(ox, yTop - h * 0.04); ctx.stroke();
    L.forEach(l => { const cy = l.y + lh * 0.5, ch = Math.max(1.5, lh * 0.24);
      ctx.strokeStyle = alpha(C.accent, 0.9); ctx.beginPath(); ctx.moveTo(ix, cy); ctx.lineTo(sx, cy); ctx.moveTo(sx + sw, cy); ctx.lineTo(ox, cy); ctx.stroke();
      ctx.fillStyle = alpha(C.accent, 0.2); ctx.fillRect(sx, cy - ch / 2, sw, ch);
      ctx.fillStyle = C.accent; for (let k = 0; k < 9; k++) ctx.fillRect(sx + sw * flow(k, 9) - 2, cy - 1.5, 4, 3); });
    top = yTop - h * 0.04;
  } else {
    /* the bath: bubbles born on the chip rising to the surface, the cold coil in the vapour, drops falling back */
    const { x0, x1, tb, lvl, tt } = bath, ky = tt + (lvl - tt) * 0.42, kr = Math.max(1.6, (lvl - tt) * 0.11);
    ctx.lineWidth = lw; ctx.strokeStyle = C.accent; ctx.fillStyle = alpha(C.bg, 0.55);
    /* bubbles born on the chip's top and on its sides, growing as they rise */
    for (let k = 0; k < 10; k++) { const q = flow(k * 7, 10), j = (k * 0.618) % 1, rr = Math.max(1, h * (0.007 + 0.012 * q)); bubble(sx + sw * (0.06 + 0.88 * j) + Math.sin(q * 9 + k) * h * 0.005, yTop - rr - 1 - (yTop - lvl - rr * 2 - 2) * q, rr); }
    [sx - w * 0.028, sx + sw + w * 0.028].forEach((x, side) => { for (let k = 0; k < 6; k++) { const q = ((k * 0.618 + side * 0.31) % 1 + u * 0.25) % 1, rr = Math.max(1, h * (0.006 + 0.013 * q)); bubble(x + Math.sin(q * 11 + k * 2.3) * w * 0.008, base - rr - (base - lvl - rr * 2) * q, rr); } });
    ctx.strokeStyle = alpha(C.accent, 0.8); ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = 0; k <= 24; k++) { const x = x0 + (x1 - x0) * k / 24, y = lvl + Math.sin(k * 0.9 + u * 2) * Math.max(0.8, h * 0.006); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    /* the coil, a tube running to and fro through the vapour, cold water inside it; drops fall from its lowest bends */
    const cx0 = sx - w * 0.02, cx1 = sx + sw + w * 0.02, bends = 7, tube = (ww, c) => { ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(x1, ky - kr); ctx.lineTo(cx1, ky - kr);
      for (let k = 0; k <= 60; k++) { const x = cx1 - (cx1 - cx0) * k / 60; ctx.lineTo(x, ky - kr * Math.cos(k / 60 * bends * Math.PI * 2)); } ctx.lineTo(x0, ky - kr); ctx.stroke(); };
    tube(Math.max(2.6, kr * 0.8), ink); tube(Math.max(1.2, kr * 0.4), alpha(C.accent, 0.9));
    ctx.fillStyle = C.accent; for (let k = 0; k < bends; k++) { const q = flow(k * 3, bends), x = cx1 - (cx1 - cx0) * (k + 0.5) / bends; ctx.beginPath(); ctx.arc(x, ky + kr + 2 + (lvl - ky - kr - 4) * q, Math.max(0.9, kr * 0.3), 0, 6.2832); ctx.fill(); }
    ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.strokeRect(x0, tt, x1 - x0, tb - tt);
    ctx.lineWidth = 1.3;
  }
  ctx.canvas.dataset.cooler = sink;
  /* and the package's own rectangle on the screen, left, top, right, foot (#782) */
  ctx.canvas.dataset.pack = [bath ? bath.x0 : bx, top, bath ? bath.x1 : bx + bw, low].map(Math.round).join(',');
  if (w > 120) labels.push({ x: mx, y: top - (w > 180 ? 50 : 28), text: words('sd.fab.machine.pkg'), kind: 'name', part: 'machine' });
  if (w > 180) {
    labels.push({ x: sink === 'immerse' && !wide ? bath.x0 + 4 : sx - w * 0.03, y: top - 24, text: words(COOL_WORD[sink]), kind: 'aside', part: 'cooling' });
    labels.push({ x: bx, y: Math.max(by + bh + h * 0.07, low + 4), text: layers > 1 ? words('sd.fab.tiers', { n: p.tiers }) : words('sd.fab.oneDie'), kind: 'aside', part: 'tiers' });
  }
  return { moving: !still, low };
}
/* the package's figures, from the record, between it and your die: the links its bonds offer, the heat it may shed,
   and what your machine does with them (the record's carry), each with its mark */
function packageFigures(S, M, X, Y, s, labels, words, pk, wide) {
  const R = S.report, F = R.figures, p = S.chip && S.chip.pack;
  if (!p || M.w * s < 160 || M.w * s > 9000) return;
  /* under the package's lowest line (the bath's floor when it stands in one); where the package is drawn small (a phone)
     they close up under it, clear of your die below (the words of its tiers, met, are left out), #750; on a wider screen
     the package's rectangle is grown (packRect) and the figures keep under its lowest line, clear of your die's name */
  const x = X(M.x + M.w * 0.06), lowY = pk ? pk.low : Y(M.y + M.h), die = Y(0) - (wide ? 24 : 0), line = 22;
  let y = wide ? lowY + 26 : Math.max(Y(M.y + M.h) + 6, lowY + 26), step = 26;
  if (y + step * 2 + line > die - 4) { y = lowY + 6; step = Math.max(line, Math.min(26, (die - 4 - line - y) / 2)); }
  /* nearer your die (the camera going in) they leave with the package, together, once they would reach the bar */
  if (wide && y < 72) return;
  labels.push({ x, y, text: words('sd.fab.fig.links', { p: F.pitch, n: Math.round(F.links).toLocaleString('en') }), kind: 'figure', part: 'figure', fid: R.fid.links });
  labels.push({ x, y: y + step, text: words('sd.fab.fig.shed', { x: F.shed.toFixed(2) }), kind: 'figure', part: 'shed', fid: R.fid.shed });
  const run = S.run;
  if (run) labels.push({ x, y: y + step * 2, text: words(run.by === 'heat' ? 'sd.fab.fig.paceHeat' : run.by === 'links' ? 'sd.fab.fig.paceLinks' : 'sd.fab.fig.paceFull', { p: Math.round(run.pace * 100) }), kind: 'figure', part: 'pace', fid: run.fid, bad: run.pace < 1 });
}
