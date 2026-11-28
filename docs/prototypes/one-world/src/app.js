/* One square, one wreck: a prototype of one world (docs/ONE-WORLD.md). One canvas and no bar. Hold's last square is
   carried into your stack, rung by rung from matter to mind; a dial on the switch breaks it; the break climbs the carry
   to the mind, whose heartbeat falters in picture and sound; a question rises where it bites; along turns every plate to
   the same rung as designed and as made, where the print's care changes the spread, and back. Every number is the lab's
   engines' (model.js). The world state is one focus object, written to the address. */
import { STR, lab } from './strings.js';
import * as M from './model.js';

const $ = s => document.querySelector(s);
const RUNGS = M.RUNGS, NR = RUNGS.length, CHIP = RUNGS.indexOf('chip'), GATE = RUNGS.indexOf('gate');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = M.clamp, ease = t => t * t * (3 - 2 * t), smooth = (x, a, b) => ease(clamp((x - a) / (b - a), 0, 1)), lerp = (a, b, t) => a + (b - a) * t;

/* ---------- the world's geometry: plates 900 across and 150 deep, seen from in front and above ---------- */
const W = 900, U0 = 170, D = 150, K = 0.45, C = 0.38, TH = 7, GAP = 162, PH = 72;   // plates run from U0 to W    // plan; skew; foreshortening; slab; rung gap; panel
const SQ = { u: 250, side: 150 };                                         // the chip's die: the square you carried
const PANEL = { atom: [610, 870], switch: [600, 880], gate: [600, 880], machine: [520, 720], mind: [520, 880] };
const SPINE = [892, 75];

/* ---------- the one world state: what you hold, how close, which stage, your settings, the question ---------- */
const S = { V: M.EXAMPLE.V, care: M.EXAMPLE.care, limit: M.HEAT_LIMIT, stage: 'use', at: 'wall', focus: null, q: null, words: true, sound: false };
let R = M.carryAt(S.V, S.care), RW = null, aps = R.rungs.mind.hands.aps;
let curves = { mine: M.failCurve(S.care), today: M.failCurve(M.EXAMPLE.care) };

/* the address says where you are: one focus object */
function writeHash() {
  const f = { at: S.at === 'wall' ? 'wall' : S.focus != null ? RUNGS[S.focus] : 'stack', stage: S.stage, V: S.V.toFixed(3), care: S.care };
  if (S.q) f.q = S.q;
  try { history.replaceState(null, '', '#' + new URLSearchParams(f).toString()); } catch (e) { /* a sandboxed frame may refuse; the state still lives in S */ }
}
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1)), at = h.get('at');
  if (h.has('V')) S.V = clamp(+h.get('V') || S.V, M.V_RANGE[0], M.V_RANGE[1]);
  if (h.has('care')) S.care = M.CHOICES.care.includes(+h.get('care')) ? +h.get('care') : S.care;
  if (['design', 'make', 'use'].includes(h.get('stage'))) S.stage = h.get('stage');
  if (at && at !== 'wall') { S.at = 'stack'; S.focus = RUNGS.includes(at) ? RUNGS.indexOf(at) : null; }
  if (h.get('q')) S.q = h.get('q');
  if (new URLSearchParams(location.search).get('words') === '0') S.words = false;
}

/* ---------- canvas, colours ---------- */
const cv = $('#world'), ctx = cv.getContext('2d');
let vw = 0, vh = 0, dpr = 1, COL = {};
/* the palette is the page's own (style.css, night or day): each colour read back from a probe as the browser resolves it */
let probe = null;
function readColours() {
  if (!probe) { probe = document.createElement('i'); probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(probe); }
  for (const k of ['bg', 'ink', 'muted', 'accent', 'sig', 'warm', 'solid']) { probe.style.color = `var(--${k})`; const m = getComputedStyle(probe).color.match(/[\d.]+/g); COL[k] = m ? m.slice(0, 3).map(Number) : [128, 128, 128]; }
  grain = null;
}
const col = (k, a = 1) => `rgba(${COL[k][0]},${COL[k][1]},${COL[k][2]},${a})`;
const mix = (k1, k2, t, a = 1) => { const p = COL[k1], q = COL[k2]; return `rgba(${Math.round(lerp(p[0], q[0], t))},${Math.round(lerp(p[1], q[1], t))},${Math.round(lerp(p[2], q[2], t))},${a})`; };
let grain = null;
function grainOf() {
  if (grain) return grain;
  const g = document.createElement('canvas'); g.width = g.height = 140; const c = g.getContext('2d');
  let x = 12345; const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2300; i++) { c.fillStyle = col('ink', 0.25 + 0.6 * rnd()); c.fillRect(Math.floor(rnd() * 140), Math.floor(rnd() * 140), 1, 1); }
  return (grain = ctx.createPattern(g, 'repeat'));
}
function resize() { dpr = Math.min(2, window.devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }

/* ---------- the camera ---------- */
const cam = { x: 0, y: 0, s: 1 };
const phone = () => vw < 700;
const margins = () => phone() ? { t: 64, b: 128, l: 8, r: 8 } : { t: 70, b: 132, l: 40, r: 40 };
let unf = 0, unfT = 0;                       // how far the square is carried into the stack: 0 the wall, 1 the stack
const Z = new Array(NR).fill(0);
function layoutZ() { const e = ease(unf); for (let i = 0; i < NR; i++) Z[i] = CHIP * GAP + (i - CHIP) * GAP * e; }
const w2 = (u, v, z) => [u + v * K, -v * C - z];
function toS(wx, wy) { const m = margins(); return [(wx - cam.x) * cam.s + (vw + m.l - m.r) / 2, (wy - cam.y) * cam.s + (vh + m.t - m.b) / 2]; }
const P = (i, u, v, h = 0) => toS(...w2(u, v, Z[i] + h));
/* the names stand left of the plates on a desktop (LEFT world units of room), on the plate on a phone */
const LEFT = () => phone() ? 0 : 300;
function poseLadder() {
  const m = margins(), w = W - U0 + D * K, top = -(D * C) - (NR - 1) * GAP - PH - 24, bot = TH + 4;
  const s = Math.min((vw - m.l - m.r) / (w + LEFT() + 40), (vh - m.t - m.b) / (bot - top));
  return { x: U0 + w / 2 - LEFT() / 2 + 20, y: (top + bot) / 2, s };
}
function poseRung(i) {
  const m = margins(), w = W - U0 + D * K, top = -(D * C) - PH - 40, bot = TH + 14, z = CHIP * GAP + (i - CHIP) * GAP;
  const s = Math.min((vw - m.l - m.r) / (w + LEFT() + 40), (vh - m.t - m.b) / (bot - top), phone() ? 9 : 2.2);
  return { x: U0 + w / 2 - LEFT() / 2 + 20, y: (top + bot) / 2 - z, s };
}
function sqBasis(e) { return [lerp(0, K, e), lerp(-1, -C, e)]; }
function poseWall() {
  const m = margins(), side = Math.min((vw - m.l - m.r) * (phone() ? 0.72 : 0.36), (vh - m.t - m.b) * 0.62);
  return { x: SQ.u + SQ.side / 2 + (phone() ? 0 : -SQ.side * 0.28), y: -CHIP * GAP - SQ.side / 2 + (phone() ? SQ.side * 0.22 : 0), s: side / SQ.side };
}
function target() {
  const L = S.focus != null && unf >= 1 ? poseRung(S.focus) : poseLadder(), Wl = poseWall(), e = ease(unf);
  if (e >= 1) return L;
  return { x: lerp(Wl.x, L.x, e), y: lerp(Wl.y, L.y, e), s: Math.exp(lerp(Math.log(Wl.s), Math.log(L.s), e)) };
}

/* ---------- materials: the stage is a material. Drawn line, solid matter, lit and flowing ---------- */
const STAGES = ['design', 'make', 'use'];
const mat = new Array(NR).fill(2), matT0 = { t: 0, from: 2 };
const matOf = i => mat[i];
function stepMaterials(now, dt) {
  const tgt = STAGES.indexOf(S.stage);
  for (let i = 0; i < NR; i++) {
    if (REDUCED) { mat[i] = tgt; continue; }
    if (now - matT0.t < i * 70) continue;   // the plates turn from the bottom up
    mat[i] += (tgt - mat[i]) * (1 - Math.exp(-dt * 7)); if (Math.abs(tgt - mat[i]) < 0.002) mat[i] = tgt;
  }
}
const hasFace = (i, st) => { const f = M.FACE_OF[RUNGS[i]][st]; return !(f && f.none); };
const faceWhy = (i, st) => { const f = M.FACE_OF[RUNGS[i]][st]; return f && f.none ? STR.none[f.none] : null; };

/* ---------- matrices: a plate's plan, and an upright panel standing on its back edge ---------- */
function planM(i) { const o = P(i, 0, 0), s = cam.s; return [s, 0, K * s, -C * s, o[0], o[1]]; }
function wallM(i, v = D) { const o = P(i, 0, v), s = cam.s; return [s, 0, 0, -s, o[0], o[1]]; }
const setM = m => ctx.setTransform(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, m[4] * dpr, m[5] * dpr);
const lw = px => px / cam.s;

/* ---------- the plates ---------- */
const H = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const NRM = i => { const u = Math.max(1e-6, H(i)), v = H(i + 911); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
let tm = 0;
function plateAlpha(i) { const e = ease(unf); return i === CHIP ? smooth(e, 0.05, 0.55) : smooth(e, 0.2, 0.92); }

function drawSlab(i, a, m) {
  const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), line = 1 - 0.65 * fill, none = !hasFace(i, S.stage);
  setM(planM(i));
  ctx.beginPath(); ctx.rect(U0, 0, W - U0, D);
  ctx.fillStyle = mix('bg', 'solid', 0.55 + 0.45 * fill, a * (0.25 + 0.7 * fill) * (none ? 0.5 : 1)); ctx.fill();
  ctx.lineWidth = lw(1); ctx.strokeStyle = none ? col('muted', 0.35 * a) : mix('accent', 'ink', fill, a * (0.35 + 0.35 * line)); ctx.stroke();
  /* sureness is grain: an idea drawn is grainy, a computed rung faint, real numbers clean (the model horizon) */
  const f = R.rungs[RUNGS[i]].fid ? R.rungs[RUNGS[i]].fid.f : 'idea', gA = f === 'idea' ? 0.22 : f === 'computed' ? 0.07 : 0;
  if (gA && !none) { ctx.save(); ctx.beginPath(); ctx.rect(180, 0, W - 180, D); ctx.clip(); ctx.globalAlpha = gA * a * (0.4 + 0.6 * fill); ctx.fillStyle = grainOf(); ctx.fillRect(180, 0, W - 180, D); ctx.restore(); }
  if (lit > 0 && !none) { ctx.beginPath(); ctx.moveTo(U0, D); ctx.lineTo(W, D); ctx.lineWidth = lw(2); ctx.strokeStyle = col('accent', 0.35 * lit * a); ctx.stroke(); }
  /* drafted corners as designed */
  if (line > 0.6 && !none) { ctx.beginPath(); for (const [x, y, dx, dy] of [[U0, 0, 1, 1], [W, 0, -1, 1], [U0, D, 1, -1], [W, D, -1, -1]]) { ctx.moveTo(x + dx * 18, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 18); } ctx.lineWidth = lw(1.6); ctx.strokeStyle = col('accent', 0.75 * a * (line - 0.6) / 0.4); ctx.stroke(); }
  /* the front edge: matter, as made and in use */
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const f0 = P(i, U0, 0), f1 = P(i, W, 0), b1 = P(i, W, D), d = TH * cam.s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.beginPath(); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(b1[0], b1[1]); ctx.lineTo(b1[0], b1[1] + d); ctx.lineTo(f1[0], f1[1] + d); ctx.lineTo(f0[0], f0[1] + d); ctx.closePath();
  ctx.fillStyle = mix('muted', 'ink', 0.3, a * (0.1 + 0.55 * fill) * (none ? 0.4 : 1)); ctx.fill();
  if (line > 0.3) { ctx.lineWidth = 1; ctx.strokeStyle = col('accent', 0.4 * a * line); ctx.stroke(); }
}
function panelBack(i, a, m) {
  const pr = PANEL[RUNGS[i]]; if (!pr) return null;
  setM(wallM(i));
  const fill = smooth(m, 0.25, 1);
  ctx.beginPath(); ctx.rect(pr[0], 0, pr[1] - pr[0], PH);
  ctx.fillStyle = mix('bg', 'solid', 0.7, a * (0.35 + 0.5 * fill)); ctx.fill();
  ctx.lineWidth = lw(1); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.28); ctx.stroke();
  return pr;
}

/* each rung's picture, drawn on its plan (u across 180..880, v deep 0..150) and its panel (u across, h up 0..84) */
const PIC = {
  atom(a, m) {
    const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), A = R.rungs.atom.hands;
    setM(planM(0)); ctx.beginPath();
    for (let j = 0; j < 6; j++) for (let k = 0; k < 24; k++) { const x = 205 + k * 16 + (j % 2) * 8, y = 18 + j * 22; ctx.moveTo(x + 2.2, y); ctx.arc(x, y, 2.2, 0, 6.283); }
    ctx.fillStyle = col('ink', a * (0.25 + 0.3 * fill)); ctx.fill();
    if (lit > 0) { ctx.beginPath(); for (let k = 0; k < 9; k++) { const x = 200 + ((H(k) * 380 + tm * 34 * (1 + H(k + 5))) % 390), y = 26 + H(k + 20) * 100; ctx.moveTo(x + 3.4, y); ctx.arc(x, y, 3.4, 0, 6.283); } ctx.fillStyle = col('accent', a * lit); ctx.fill(); }
    const pr = panelBack(0, a, m); if (!pr) return;
    const b0 = 14, gh = A.gap * 30, x0 = pr[0] + 30, x1 = pr[1] - 70;
    ctx.beginPath(); ctx.rect(x0, b0 - 8, x1 - x0, 8); ctx.fillStyle = col('ink', a * 0.55); ctx.fill();
    ctx.beginPath(); ctx.rect(x0, b0 + gh, x1 - x0, 8); ctx.fillStyle = col('accent', a * (0.3 + 0.4 * fill)); ctx.fill();
    if (lit > 0) { const u = (tm * 0.7) % 1, x = x0 + 20 + ((tm * 23) % (x1 - x0 - 40)); ctx.beginPath(); ctx.arc(x, b0 + gh * ease(Math.min(1, u * 2)), 3, 0, 6.283); ctx.fillStyle = col('accent', a * lit); ctx.fill(); }
  },
  switch(a, m) {
    const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), Sw = R.rungs.switch.hands;
    setM(planM(1));
    for (let k = 0; k < 12; k++) {
      const x = 200 + k * 31;
      ctx.beginPath(); ctx.rect(x, 30, 20, 90); ctx.fillStyle = col('ink', a * 0.5 * fill); ctx.fill(); ctx.lineWidth = lw(1); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.rect(x - 4, 66, 28, 18); const on = lit > 0 && Math.floor(tm * 3 + H(k) * 7) % 3 === 0 && S.V > Sw.vt;
      ctx.fillStyle = on ? col('accent', a * lit) : col('muted', a * 0.35 * fill); ctx.fill(); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.7); ctx.stroke();
    }
    const pr = panelBack(1, a, m); if (!pr) return;
    const x0 = pr[0] + 14, x1 = pr[1] - 14, y0 = 10, y1 = PH - 10, VX = V => x0 + (V - M.V_RANGE[0]) / (M.V_RANGE[1] - M.V_RANGE[0]) * (x1 - x0);
    const top = M.Irel(Sw, M.V_RANGE[1]);
    /* the threshold's spread: where the copies' thresholds lie (computed, so drawn as a band) */
    ctx.beginPath(); ctx.rect(VX(Sw.vt - 3 * Sw.sigma / 1000), y0, VX(Sw.vt + 3 * Sw.sigma / 1000) - VX(Sw.vt - 3 * Sw.sigma / 1000), y1 - y0); ctx.fillStyle = col('sig', a * 0.12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineWidth = lw(1); ctx.strokeStyle = col('muted', a * 0.5); ctx.stroke();
    ctx.beginPath(); for (let n = 0; n <= 80; n++) { const V = M.V_RANGE[0] + (M.V_RANGE[1] - M.V_RANGE[0]) * n / 80, y = y0 + (y1 - y0) * Math.min(1, M.Irel(Sw, V) / top); n ? ctx.lineTo(VX(V), y) : ctx.moveTo(VX(V), y); }
    ctx.lineWidth = lw(1.8); ctx.strokeStyle = col('ink', a * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(VX(Sw.vmin), y0); ctx.lineTo(VX(Sw.vmin), y1); ctx.lineWidth = lw(1.4); ctx.strokeStyle = col('sig', a * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(VX(0.70), y0); ctx.lineTo(VX(0.70), y1); ctx.lineWidth = lw(1); ctx.strokeStyle = col('muted', a * 0.35); ctx.stroke();
    const yv = y0 + (y1 - y0) * Math.min(1, M.Irel(Sw, S.V) / top);
    ctx.beginPath(); ctx.moveTo(VX(S.V), y0); ctx.lineTo(VX(S.V), yv); ctx.lineWidth = lw(2); ctx.strokeStyle = col('accent', a); ctx.stroke();
    ctx.beginPath(); ctx.arc(VX(S.V), yv, 3.5, 0, 6.283); ctx.fillStyle = col('accent', a); ctx.fill();
    PIC._sw = { VX, y0 };
  },
  gate(a, m) {
    const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), G = R.rungs.gate.hands, spread = R.fab.spread;
    setM(planM(2));
    const made = smooth(m, 0.4, 1) * (1 - 0.6 * lit);
    for (let j = 0; j < 5; j++) for (let k = 0; k < 28; k++) {
      const id = j * 28 + k, z = NRM(id), jx = made * z * 1.6 * spread, x = 200 + k * 13.6 + jx, y = 18 + j * 23, sz = 9 + made * z * 0.9 * spread;
      ctx.beginPath(); ctx.rect(x, y, sz, 15);
      const shade = 0.35 + made * clamp(0.25 * z * spread, -0.25, 0.4);
      let fc = col('ink', a * fill * shade);
      if (lit > 0) { const wave = 0.5 + 0.5 * Math.sin(tm * 4 - k * 0.45 + j); fc = mix('ink', 'accent', lit * wave * 0.8, a * (0.3 + 0.5 * fill)); }
      const fl = flashes.get(id); if (fl && lit > 0.3) fc = col('sig', a * Math.min(1, fl));
      ctx.fillStyle = fc; ctx.fill(); ctx.lineWidth = lw(1); ctx.strokeStyle = mix('accent', 'ink', fill, a * (0.35 + 0.35 * (1 - fill))); ctx.stroke();
    }
    const pr = panelBack(2, a, m); if (!pr) return;
    /* copies wrong against your voltage, on a log scale: as designed a sharp step at the threshold (on paper every copy is
       the same); as made a slope (the spread of the copies), your line's and, faint, today's */
    const x0 = pr[0] + 14, x1 = pr[1] - 14, y0 = 10, y1 = PH - 10, Vlo = 0.22, Vhi = 0.46;
    const VX = V => x0 + clamp((V - Vlo) / (Vhi - Vlo), 0, 1) * (x1 - x0), PY = p => y0 + (y1 - y0) * clamp((Math.log10(Math.max(p, 1e-18)) + 18) / 18, 0, 1);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineWidth = lw(1); ctx.strokeStyle = col('muted', a * 0.5); ctx.stroke();
    const dz = 1 - smooth(m, 0.3, 0.9), Sw = R.rungs.switch.hands;
    if (dz > 0.01) { ctx.beginPath(); ctx.moveTo(x0, PY(0.5)); ctx.lineTo(VX(Sw.vt), PY(0.5)); ctx.lineTo(VX(Sw.vt), y0); ctx.lineTo(x1, y0); ctx.lineWidth = lw(1.8); ctx.strokeStyle = col('accent', a * dz); ctx.stroke(); }
    if (dz < 0.99) {
      const line = (c, w, k) => { ctx.beginPath(); c.forEach(([V, p], n) => n ? ctx.lineTo(VX(V), PY(p)) : ctx.moveTo(VX(V), PY(p))); ctx.lineWidth = lw(w); ctx.strokeStyle = k; ctx.stroke(); };
      if (S.care !== M.EXAMPLE.care) line(curves.today, 1, col('muted', a * 0.45 * (1 - dz)));
      line(curves.mine, 1.8, col('ink', a * 0.85 * (1 - dz)));
      const pv = G.fail; ctx.beginPath(); ctx.arc(VX(S.V), PY(pv), 3.6, 0, 6.283); ctx.fillStyle = col(pv > 1e-12 ? 'sig' : 'accent', a * (1 - dz)); ctx.fill();
    }
    PIC._gt = { VX, y0, x0, x1 };
  },
  block(a, m) {
    const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), B = R.rungs.block.hands;
    setM(planM(3));
    const run = (tm * 9) % 40, bad = B.aluWrong > 1e-12;
    for (let k = 0; k < 32; k++) {
      ctx.beginPath(); ctx.rect(200 + k * 11.5, 40, 8, 72);
      const on = lit > 0 && Math.abs(k - run) < 1.4, fl = bad && lit > 0.3 && flashes.has(1000 + k);
      ctx.fillStyle = fl ? col('sig', a) : on ? col('accent', a * lit) : col('ink', a * 0.4 * fill); ctx.fill();
      ctx.lineWidth = lw(1); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.55); ctx.stroke();
    }
    for (let j = 0; j < 6; j++) for (let k = 0; k < 16; k++) { ctx.beginPath(); ctx.rect(620 + k * 15, 22 + j * 18, 11, 12); const on = lit > 0 && Math.floor(tm * 2 + H(j * 16 + k) * 9) % 7 === 0; ctx.fillStyle = on ? col('accent', a * lit * 0.8) : col('ink', a * 0.3 * fill); ctx.fill(); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.45); ctx.lineWidth = lw(1); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(570, 76); ctx.lineTo(615, 76); ctx.lineWidth = lw(2); ctx.strokeStyle = col('ink', a * 0.5); ctx.stroke();
  },
  chip(a, m) {
    const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), Cc = R.rungs.chip.hands, mk = smooth(m, 0.4, 1) * (1 - smooth(m, 1.2, 2));
    /* the die you carried lies on the plate (drawn by drawSquare); beside it, as made, the wafer it was cut from */
    if (mk > 0.01) {
      setM(planM(4)); const cx = 690, cy = 75, r = 68, die = R.rungs.chip.more.die, specks = Math.min(14, Math.round(R.fab.defects * 10));
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r, 0, 0, 6.283); ctx.fillStyle = col('ink', a * 0.12 * mk); ctx.fill(); ctx.lineWidth = lw(1.2); ctx.strokeStyle = col('ink', a * 0.6 * mk); ctx.stroke();
      const hit = new Set(); for (let n = 0; n < specks; n++) hit.add(Math.floor(H(n + 70) * 80));
      let id = 0; for (let j = -5; j < 5; j++) for (let k = -5; k < 5; k++) { const x = cx + k * 12.5, y = cy + j * 12.5; if (Math.hypot(x + 6 - cx, y + 6 - cy) > r - 8) continue; ctx.beginPath(); ctx.rect(x + 1, y + 1, 10.5, 10.5); ctx.fillStyle = hit.has(id) ? col('sig', a * 0.8 * mk) : col('ink', a * 0.35 * mk); ctx.fill(); id++; }
      PIC._wafer = { yield: die.yield };
    }
    if (lit > 0) { setM(planM(4)); const n = 24, k = Math.floor(tm * clamp(Math.log10(Cc.clock / 1e6), 0.3, 3.5) * 3) % n; for (let q = 0; q < n; q++) { const ang = q / n * 6.283; ctx.beginPath(); ctx.arc(690 + Math.cos(ang) * 58, 75 + Math.sin(ang) * 58, q === k ? 4 : 2.2, 0, 6.283); ctx.fillStyle = q === k ? col('accent', a * lit) : col('muted', a * 0.4 * lit); ctx.fill(); } }
    const heat = clamp(Cc.heat / 600, 0, 1);
    if (heat > 0.05 && lit > 0) { setM(planM(4)); ctx.beginPath(); ctx.rect(SQ.u, 0, SQ.side, D); ctx.fillStyle = col('warm', a * lit * heat * 0.45); ctx.fill(); }
  },
  machine(a, m) {
    const fill = smooth(m, 0.25, 1), lit = smooth(m, 1.2, 2), Mh = R.rungs.machine.hands, none = !hasFace(5, S.stage), k0 = none ? 0.35 : 1;
    setM(planM(5));
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.rect(200 + k * 64, 34, 54, 80); ctx.fillStyle = col('ink', a * 0.35 * fill * k0); ctx.fill(); ctx.lineWidth = lw(1.2); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.6 * k0); ctx.stroke(); }
    ctx.beginPath(); ctx.rect(760, 28, 110, 92); ctx.fillStyle = col('ink', a * 0.25 * fill * k0); ctx.fill(); ctx.strokeStyle = mix('accent', 'ink', fill, a * 0.6 * k0); ctx.stroke();
    ctx.beginPath(); for (let j = 0; j < 7; j++) { ctx.moveTo(770, 40 + j * 12); ctx.lineTo(860, 40 + j * 12); } ctx.strokeStyle = col('ink', a * 0.35 * k0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(456, 74); ctx.lineTo(758, 74); ctx.lineWidth = lw(1.5); ctx.strokeStyle = col('ink', a * 0.45 * k0); ctx.stroke();
    if (lit > 0 && !none) { const n = Math.round(4 + 14 * Mh.moveShare); ctx.beginPath(); for (let q = 0; q < n; q++) { const u = ((tm * 0.35 + q / n) % 1), x = q % 2 ? 456 + u * 302 : 758 - u * 302; ctx.moveTo(x + 3, 74); ctx.arc(x, 74, 3, 0, 6.283); } ctx.fillStyle = col('accent', a * lit); ctx.fill(); }
    const hot = Mh.heat / Math.max(1, S.limit);
    if (lit > 0 && !none && hot > 0.6) { ctx.beginPath(); ctx.rect(196, 30, 262, 88); ctx.fillStyle = col('warm', a * lit * clamp((hot - 0.6) * 0.8, 0, 0.5)); ctx.fill(); }
    const pr = !none && panelBack(5, a, m); if (!pr) return;
    const x0 = pr[0] + 14, x1 = pr[1] - 14, HX = w => x0 + clamp(w / 320, 0, 1) * (x1 - x0), y = PH / 2;
    ctx.beginPath(); ctx.moveTo(x0, 12); ctx.lineTo(x1, 12); ctx.lineWidth = lw(1); ctx.strokeStyle = col('muted', a * 0.5); ctx.stroke();
    const over = Mh.heat > S.limit;
    ctx.beginPath(); ctx.rect(x0, y - 9, HX(Math.min(Mh.heat, S.limit)) - x0, 18); ctx.fillStyle = col('warm', a * (0.35 + 0.4 * lit)); ctx.fill();
    if (over) { ctx.beginPath(); ctx.rect(HX(S.limit), y - 9, HX(Mh.heat) - HX(S.limit), 18); ctx.fillStyle = col('sig', a * 0.75); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(HX(M.X0.rungs.machine.hands.heat), y - 14); ctx.lineTo(HX(M.X0.rungs.machine.hands.heat), y + 14); ctx.lineWidth = lw(1); ctx.strokeStyle = col('muted', a * 0.5); ctx.stroke();
    /* the guess: dotted, because nothing measured stands behind it */
    ctx.save(); ctx.setLineDash([lw(2), lw(3)]); ctx.beginPath(); ctx.moveTo(HX(S.limit), 6); ctx.lineTo(HX(S.limit), PH - 6); ctx.lineWidth = lw(1.6); ctx.strokeStyle = col('ink', a * 0.85); ctx.stroke(); ctx.restore();
    PIC._mh = { HX, x0, x1 };
  },
  mind(a, m) {
    const lit = smooth(m, 1.2, 2), none = !hasFace(6, S.stage), k0 = none ? 0.3 : 1, Mi = R.rungs.mind.hands;
    setM(planM(6));
    const SEVEN = [0, 1, 2, 3, 4, 5, 13, 20, 27, 34, 42, 50, 58];
    for (let k = 0; k < 64; k++) { ctx.beginPath(); ctx.rect(200 + (k % 8) * 7.5, 30 + Math.floor(k / 8) * 11, 6, 9); ctx.fillStyle = col('ink', a * k0 * (SEVEN.includes(k) ? 0.75 : 0.12)); ctx.fill(); }
    const hid = n => [330, 18 + n * 7.2], out = n => [440, 30 + n * 10];
    ctx.beginPath(); for (let h = 0; h < 16; h++) { const [x, y] = hid(h); for (let k = 0; k < 8; k++) { ctx.moveTo(262, 34 + k * 11); ctx.lineTo(x, y); } for (let o = 0; o < 10; o++) { const q = out(o); ctx.moveTo(x, y); ctx.lineTo(q[0], q[1]); } }
    ctx.lineWidth = lw(0.6); ctx.strokeStyle = col('ink', a * 0.12 * k0); ctx.stroke();
    const flash = beatFx * lit;
    if (flash > 0.02 && !none) { ctx.beginPath(); for (let h = 0; h < 16; h += 3) { const [x, y] = hid(h); ctx.moveTo(262, 60); ctx.lineTo(x, y); ctx.lineTo(out(guess)[0], out(guess)[1]); } ctx.lineWidth = lw(1.2); ctx.strokeStyle = col(guess === 7 ? 'accent' : 'sig', a * flash); ctx.stroke(); }
    for (let h = 0; h < 16; h++) { const [x, y] = hid(h); ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fillStyle = col('ink', a * 0.5 * k0); ctx.fill(); }
    for (let o = 0; o < 10; o++) { const [x, y] = out(o); ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 6.283); ctx.fillStyle = o === guess && flash > 0.05 ? col(guess === 7 ? 'accent' : 'sig', a) : col('ink', a * 0.4 * k0); ctx.fill(); }
    const pr = !none && panelBack(6, a, m); if (!pr) return;
    /* the heartbeat: answers a second set its pace, how often right its shape; today's beats beside it, a ghost */
    const x0 = pr[0] + 12, x1 = pr[1] - 12, mid = PH / 2;
    const trace = (buf, w, k) => { ctx.beginPath(); const n = buf.length; for (let q = 0; q < n; q++) { const x = x0 + (x1 - x0) * q / (n - 1), y = mid + buf[q] * 22; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = lw(w); ctx.strokeStyle = k; ctx.stroke(); };
    trace(ghostBuf, 1, col('muted', a * 0.35));
    trace(beatBuf, 1.8, beat.wreck ? col('sig', a * 0.9) : beat.clean < 0.9 ? mix('accent', 'sig', 1 - beat.clean, a) : col('accent', a));
  }
};

/* the square you carried: Hold's square at the wall, which lies down to become the die on your chip's plate */
function drawSquare() {
  const e = ease(unf), [bx, by] = sqBasis(e), o = P(CHIP, SQ.u, 0), s = cam.s, mt = matOf(CHIP), fill = smooth(mt, 0.25, 1), lit = smooth(mt, 1.2, 2);
  setM([s, 0, bx * s, by * s, o[0], o[1]]);
  const n = 12, side = SQ.side, c = side / n, wall = 1 - e;
  ctx.beginPath(); ctx.rect(0, 0, side, side); ctx.fillStyle = mix('bg', 'solid', 0.6, 0.9 * Math.max(wall, 0.35 + 0.5 * fill)); ctx.fill();
  /* fifty years of doubling, as cells; the one you hold is lit */
  ctx.beginPath(); for (let k = 1; k < n; k++) { ctx.moveTo(k * c, 0); ctx.lineTo(k * c, side); ctx.moveTo(0, k * c); ctx.lineTo(side, k * c); }
  ctx.lineWidth = lw(wall > 0.5 ? 0.8 : 0.6); ctx.strokeStyle = col('ink', 0.22 + 0.15 * wall); ctx.stroke();
  if (wall < 1) { /* the core inside, as the die's floorplan: sums, memory, control */
    const k = 1 - wall;
    ctx.beginPath(); ctx.rect(c * 1, c * 1, c * 6, c * 4); ctx.rect(c * 1, c * 6, c * 6, c * 5); ctx.rect(c * 8, c * 1, c * 3, c * 10);
    ctx.lineWidth = lw(1.4); ctx.strokeStyle = mix('accent', 'ink', fill, k * 0.8); ctx.stroke();
    if (lit > 0) { const q = Math.floor(tm * 6) % 36; ctx.beginPath(); ctx.rect(c * (1 + q % 6), c * (6 + Math.floor(q / 6) % 5), c, c); ctx.fillStyle = col('accent', k * lit * 0.7); ctx.fill(); }
  }
  ctx.beginPath(); ctx.rect(c * (n - 1), 0, c, c); ctx.fillStyle = col('sig', 1); ctx.fill();
  ctx.beginPath(); ctx.rect(0, 0, side, side); ctx.lineWidth = lw(lerp(3, 1.6, e)); ctx.strokeStyle = col('ink', 0.95); ctx.stroke();
}

/* ---------- the carry's spine: the heartbeat comes down it, a break goes up it ---------- */
const pulses = [];   // { kind: 'beat'|'break'|'heat', from, to, t0, dur }
const flashes = new Map();
let beat = M.beatOf(R, aps), nextBeat = 0, beatFx = 0, guess = 7, glitch = 0;
const NB = 220, beatBuf = new Array(NB).fill(0), ghostBuf = new Array(NB).fill(0);
let sinceBeat = 9, sinceGhost = 9, nextGhost = 0, breakAcc = 0, flashAcc = 0;
const BEAT0 = M.beatOf(M.X0, M.X0.rungs.mind.hands.aps);
function shape(t) { return -(t < 0.03 ? t / 0.03 * 0.15 : t < 0.06 ? 0.15 - (t - 0.03) / 0.03 * 1.15 : t < 0.1 ? -1 + (t - 0.06) / 0.04 * 1.3 : t < 0.14 ? 0.3 - (t - 0.1) / 0.04 * 0.3 : t < 0.32 ? 0.18 * Math.sin((t - 0.14) / 0.18 * Math.PI) : 0); }
function stepLife(now, dt) {
  beat = M.beatOf(R, aps);
  const period = 60 / beat.bpm;
  sinceBeat += dt; sinceGhost += dt;
  if (!beat.wreck && now / 1000 >= nextBeat) {
    nextBeat = now / 1000 + period * (1 + (1 - beat.clean) * (Math.random() - 0.5) * 0.9);
    const skip = glitch > 0.5 && Math.random() < 0.5; glitch = Math.max(0, glitch - 0.5);
    if (!skip) { sinceBeat = 0; beatFx = 1; guess = Math.random() < beat.right ? 7 : Math.floor(Math.random() * 10); if (!REDUCED) pulses.push({ kind: 'beat', from: NR - 1, to: 0, t0: now, dur: 900 }); sound.beat(beat); }
  }
  if (now / 1000 >= nextGhost) { nextGhost = now / 1000 + 60 / BEAT0.bpm; sinceGhost = 0; }
  beatFx = Math.max(0, beatFx - dt * 2.2);
  const noise = beat.wreck ? 0.35 : (1 - beat.clean) * 0.5;
  const v = (beat.wreck ? 0 : shape(sinceBeat) * (0.6 + 0.4 * beat.clean)) + (Math.random() - 0.5) * noise + (Math.random() - 0.5) * 0.03;
  const steps = Math.max(1, Math.round(dt * 55));
  for (let q = 0; q < steps; q++) { beatBuf.push(v); beatBuf.shift(); ghostBuf.push(shape(sinceGhost) * 0.9); ghostBuf.shift(); }
  if (beat.clean < 0.98 && Math.random() < (1 - beat.clean) * dt * 6) sound.crackle(1 - beat.clean);
  /* a break: copies of your gate fail, and their wrong answers climb the carry to the mind */
  const G = R.rungs.gate.hands, Cc = R.rungs.chip.hands;
  const rate = G && G.fail > 1e-12 ? clamp((Math.log10(G.fail) + 12) / 11, 0.05, 1) : 0;
  flashAcc += rate * 26 * dt; while (flashAcc >= 1) { flashAcc -= 1; flashes.set(Math.floor(Math.random() * 140), 1); if (R.rungs.block.hands.aluWrong > 1e-12) flashes.set(1000 + Math.floor(Math.random() * 32), 1); }
  for (const [k, v2] of flashes) { const nv = v2 - dt * 3; nv <= 0 ? flashes.delete(k) : flashes.set(k, nv); }
  const crate = Cc && Cc.wrong > 1e-12 ? clamp((Math.log10(Cc.wrong) + 12) / 12, 0.06, 1) : 0;
  breakAcc += crate * 5 * dt; while (breakAcc >= 1) { breakAcc -= 1; if (!REDUCED) pulses.push({ kind: 'break', from: GATE, to: NR - 1, t0: now + Math.random() * 120, dur: 1100 }); }
  const pk = R.rungs.machine.more.pack, slow = (RW ? RW.pace : pk && pk.pace) < 1;
  if (slow && Math.random() < dt * 2.5 && !REDUCED) pulses.push({ kind: 'heat', from: 5, to: NR - 1, t0: now, dur: 800 });
  for (let k = pulses.length - 1; k >= 0; k--) { const pu = pulses[k]; if (now - pu.t0 > pu.dur) { if (pu.kind === 'break') glitch = Math.min(3, glitch + 0.25); pulses.splice(k, 1); } }
}
function drawSpine(a) {
  const pts = RUNGS.map((_, i) => P(i, SPINE[0], SPINE[1]));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < NR - 1; i++) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.lineWidth = 1.2; ctx.strokeStyle = col('ink', 0.3 * a); ctx.stroke(); }
}
function drawPulses(now, a) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const pu of pulses) {
    const u = (now - pu.t0) / pu.dur; if (u < 0 || u > 1) continue;
    const f = lerp(pu.from, pu.to, pu.kind === 'beat' ? u : ease(u)), i0 = Math.floor(f), i1 = Math.min(NR - 1, i0 + 1), q = f - i0;
    const p0 = P(i0, SPINE[0], SPINE[1]), p1 = P(i1, SPINE[0], SPINE[1]), x = lerp(p0[0], p1[0], q), y = lerp(p0[1], p1[1], q);
    const k = pu.kind === 'beat' ? 'accent' : pu.kind === 'heat' ? 'warm' : 'sig', r = pu.kind === 'beat' ? 3.2 : 3.8;
    ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 6.283); ctx.fillStyle = col(k, 0.16 * a * (1 - u * 0.5)); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = col(k, a * (pu.kind === 'beat' ? 0.55 * (1 - u) + 0.2 : 0.95)); ctx.fill();
  }
}
function drawHorizon(a) {
  const y = (P(1, 0, D, PH)[1] + P(2, 0, 0)[1]) / 2, l = P(1, U0, 0)[0], r = P(1, W, D)[0];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, y - 10, 0, y + 10); g.addColorStop(0, col('muted', 0)); g.addColorStop(0.5, col('muted', 0.09 * a)); g.addColorStop(1, col('muted', 0));
  const re = phone() ? r + 20 : vw - 140; ctx.fillStyle = g; ctx.fillRect(l - 20, y - 10, re - l + 20, 20);
  ctx.beginPath(); ctx.moveTo(l - 20, y); ctx.lineTo(re, y); ctx.lineWidth = 1; ctx.strokeStyle = col('muted', 0.4 * a); ctx.stroke();
  return y;
}

/* the heartbeat seen from every rung: when the mind is out of view, its beat stands where the spine leaves the screen */
function drawVital() {
  const tg = TAGS.vital; if (!tg) return;
  const m = wallM(6), top = toScr(m, PANEL.mind[0], PH)[1], bottom = toScr(m, PANEL.mind[0], 0)[1], show = unf >= 1 && bottom < margins().t + 4;
  if (!show) { tg.style.visibility = 'hidden'; return; }
  const sx = P(NR - 1, SPINE[0], SPINE[1])[0], w = 132, h = 30, x = clamp(sx - w - 14, 220, vw - w - 150), y = 66;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.beginPath(); ctx.moveTo(x + w + 6, y + h / 2); ctx.lineTo(sx, y + h / 2); ctx.lineTo(sx, y + h + 40); ctx.lineWidth = 1; ctx.strokeStyle = col('ink', 0.25); ctx.stroke();
  ctx.beginPath(); const n = beatBuf.length; for (let q = 0; q < n; q++) { const xx = x + w * q / (n - 1), yy = y + h / 2 - beatBuf[q] * 11; q ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.lineWidth = 1.5; ctx.strokeStyle = beat.wreck ? col('sig') : beat.clean < 0.9 ? mix('accent', 'sig', 1 - beat.clean) : col('accent'); ctx.stroke();
  tg.innerHTML = `${STR.rung.mind} · <b>${M.pct(R.rungs.mind.hands.right)}</b> ${STR.f.right}`; tg.classList.toggle('sig', R.rungs.mind.hands.right < 0.9); tg.classList.toggle('acc', R.rungs.mind.hands.right >= 0.9);
  place(tg, x + w / 2, y - 2, true); void top;
}

/* ---------- sound: only what the engines say. The beat's pitch is the clock, grain is errors, the wreck is silence ---------- */
const sound = (() => {
  let ac = null, out = null;
  const on = () => S.sound && ac && ac.state === 'running';
  return {
    start() { if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); } if (ac.state !== 'running') ac.resume(); },
    beat(b) { if (!on()) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(b.pitch * 1.6, t); o.frequency.exponentialRampToValueAtTime(b.pitch, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.connect(g).connect(out); o.start(t); o.stop(t + 0.3); },
    crackle(k) { if (!on()) return; const t = ac.currentTime, n = Math.floor(ac.sampleRate * 0.04), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let q = 0; q < n; q++) d[q] = (Math.random() * 2 - 1) * (1 - q / n);
      const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = 0.08 + 0.18 * k; s.buffer = b; s.connect(f).connect(g).connect(out); s.start(t); }
  };
})();

/* ---------- words on things (HTML over the picture, never drawn into it) ---------- */
const LBL = {}, TAGS = {};
function el(tag, cls, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; }
const fidHtml = f => `<span class="g g${f === 'computed' ? 3 : f === 'figures' ? 2 : 1}"><u></u><u></u><u></u><u></u></span>${STR.fid[f] || f}`;
function buildLabels() {
  const host = $('#labels');
  for (const r of RUNGS) {
    const L = el('div', 'plab', host); L.innerHTML = `<h3><span class="nm"></span><button type="button" class="fid"></button></h3><div class="figs"></div><p class="none" hidden></p>`;
    L.querySelector('.fid').addEventListener('click', e => { e.stopPropagation(); openFid(r, L); });
    LBL[r] = L;
  }
  for (const k of ['iv', 'spread', 'gap', 'heat', 'beat']) TAGS['t_' + k] = el('div', 'ptl', host);
  TAGS.vmin = el('div', 'tag sig', host); TAGS.vt = el('div', 'tag mut', host); TAGS.today = el('div', 'tag mut', host); TAGS.you = el('div', 'tag acc', host);
  TAGS.hot = el('div', 'tag sig', host); TAGS.yield = el('div', 'tag mut', host); TAGS.vital = el('div', 'tag vital', host);
  TAGS.pin = el('button', 'pin', host); TAGS.pin.type = 'button'; TAGS.pin.addEventListener('click', e => { e.stopPropagation(); openFid('atom', TAGS.pin, true); });
  TAGS.horiz = el('button', 'horiz', host); TAGS.horiz.type = 'button'; TAGS.horiz.innerHTML = STR.horizon; TAGS.horiz.title = STR.horizonWhy;
  TAGS.horiz.addEventListener('click', e => { e.stopPropagation(); openCard({ k: STR.horizon, h: STR.horizonWhy, at: TAGS.horiz }); });
}
function fillLabels() {
  for (const r of RUNGS) {
    const L = LBL[r], i = RUNGS.indexOf(r), f = R.rungs[r].fid ? R.rungs[r].fid.f : 'idea', why = faceWhy(i, S.stage);
    L.querySelector('.nm').textContent = STR.rung[r];
    L.querySelector('.fid').innerHTML = fidHtml(f);
    const figs = M.figsOf(R, r, r === 'mind' ? aps : undefined, RW ? RW.pace : undefined);
    L.querySelector('.figs').innerHTML = why ? '' : figs.map(([v, w, bad], k) => `<b class="${bad ? 'bad' : ''}${k ? ' x' : ''}">${v}</b><span class="${k ? 'x' : ''}">${w}</span>`).join('');
    const n = L.querySelector('.none'); n.hidden = !why; n.textContent = why || '';
  }
}
const DIALS = {};
function buildDials() {
  const host = $('#ctl');
  const mk = (id, cls, attrs, label) => { const d = el('div', 'dial ' + cls, host), i = el('input', '', d); i.type = 'range'; Object.assign(i, attrs); i.setAttribute('aria-label', label); if (label) el('label', '', d).textContent = label; d.addEventListener('pointerdown', e => e.stopPropagation()); DIALS[id] = { d, i }; return i; };
  const v = mk('V', '', { min: M.V_RANGE[0], max: M.V_RANGE[1], step: 0.005, value: S.V }, STR.dial.V);
  v.addEventListener('input', () => setV(+v.value)); v.addEventListener('change', () => settle());
  const c = mk('care', '', { min: 0, max: 2, step: 1, value: S.care }, '');
  const tk = el('div', 'ticks', DIALS.care.d); STR.dial.careOpts.forEach(t => el('span', '', tk, t));
  el('label', '', DIALS.care.d).textContent = STR.dial.care; DIALS.care.d.querySelector('label').style.top = '38px';
  c.addEventListener('input', () => setCare(+c.value)); c.addEventListener('change', () => settle());
  const l = mk('limit', 'guess', { min: 60, max: 400, step: 5, value: S.limit }, STR.dial.limit);
  l.addEventListener('input', () => setLimit(+l.value));
  l.addEventListener('change', () => springBack()); l.addEventListener('keyup', () => { clearTimeout(springT); springT = setTimeout(springBack, 1400); });
}
let springT = 0;
function placeDial(id, x0, x1, y, show) { const D2 = DIALS[id]; if (!D2) return; D2.d.style.opacity = show ? 1 : 0; D2.d.style.pointerEvents = show ? 'auto' : 'none'; D2.d.style.left = (x0 - 8) + 'px'; D2.d.style.width = (x1 - x0 + 16) + 'px'; D2.d.style.top = (y - 12) + 'px'; D2.i.tabIndex = show ? 0 : -1; }
const place = (e, x, y, show = true) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = show ? 1 : 0; e.style.visibility = show ? 'visible' : 'hidden'; };
const toScr = (m, u, h) => [m[4] + m[0] * u + m[2] * h, m[5] + m[1] * u + m[3] * h];

function layoutWords(horizY) {
  const e = ease(unf), big = cam.s > 0.42, ladder = unf >= 1;
  for (const r of RUNGS) {
    const i = RUNGS.indexOf(r), L = LBL[r], a = plateAlpha(i), ph = phone(), [x, y] = ph ? P(i, U0 + 8, D) : P(i, U0, D * 0.5);
    place(L, ph ? x : x - 22, y, a > 0.6 && (big || !ph || S.focus === i)); L.classList.toggle('in', ph);
    L.style.opacity = a > 0.6 ? Math.min(1, (a - 0.6) / 0.3) : 0;
  }
  const mt = k => matOf(k), use = k => smooth(mt(k), 1.2, 2), make = k => smooth(mt(k), 0.4, 1) * (1 - smooth(mt(k), 1.2, 2));
  /* panel titles */
  const ttl = (key, i, txt) => { const pr = PANEL[RUNGS[i]], m = wallM(i), [x, y] = toScr(m, pr[0] + 1, PH + 1); TAGS['t_' + key].textContent = txt; place(TAGS['t_' + key], x, y, ladder && plateAlpha(i) > 0.8 && (big || S.focus === i) && hasFace(i, S.stage) && S.words && (!phone() || S.focus === i)); };
  ttl('gap', 0, STR.panel.gap); ttl('iv', 1, STR.panel.iv); ttl('spread', 2, smooth(mt(2), 0.3, 0.9) < 0.5 ? STR.panel.spreadDesign : STR.panel.spread); ttl('heat', 5, STR.panel.heat); ttl('beat', 6, STR.panel.beat);
  /* the switch: your voltage dial on its own curve, the lowest clean voltage beside it, today's faint */
  const showSw = ladder && plateAlpha(1) > 0.8 && PIC._sw && cam.s > 0.3;
  if (!ladder) { for (const id of Object.keys(DIALS)) placeDial(id, 0, 0, -100, false); }
  if (PIC._sw) {
    const m = wallM(1), Sw = R.rungs.switch.hands, X = V => toScr(m, PIC._sw.VX(V), 0)[0], yb = toScr(m, 0, PIC._sw.y0)[1];
    placeDial('V', X(M.V_RANGE[0]), X(M.V_RANGE[1]), yb + 12, showSw);
    const yt = toScr(m, 0, PH - 3)[1] + 13;
    TAGS.vmin.textContent = Sw.vmin.toFixed(2) + ' V'; place(TAGS.vmin, X(Sw.vmin), yt, showSw && cam.s > 0.5);
    TAGS.today.textContent = STR.f.today; place(TAGS.today, X(0.70), yt, showSw && cam.s > 0.5 && Math.abs(S.V - 0.70) > 0.06);
  }
  /* the gate as made: the print's care, under its curve of copies wrong */
  const showG = ladder && plateAlpha(2) > 0.8 && PIC._gt && make(2) > 0.5 && cam.s > 0.3;
  if (PIC._gt) { const m = wallM(2), [xa, yb] = toScr(m, PIC._gt.x0, PIC._gt.y0), xb = toScr(m, PIC._gt.x1, 0)[0]; placeDial('care', xa + 40, xb - 40, yb + 12, showG); DIALS.care.d.querySelectorAll('.ticks span').forEach((t, k) => t.classList.toggle('on', k === S.care)); }
  /* the machine: a guess, dotted, that springs back */
  const showM = ladder && plateAlpha(5) > 0.8 && PIC._mh && use(5) > 0.5 && cam.s > 0.3;
  if (PIC._mh) {
    const m = wallM(5), xa = toScr(m, PIC._mh.HX(60), 0)[0], xb = toScr(m, PIC._mh.HX(400 > 320 ? 320 : 400), 0)[0], yb = toScr(m, 0, 6)[1];
    /* the dial's range runs 60 to 400 W/cm²; the panel's scale ends at 320, so its track is longer than the bar */
    const x60 = toScr(m, PIC._mh.HX(60), 0)[0], per = (toScr(m, PIC._mh.HX(320), 0)[0] - toScr(m, PIC._mh.HX(0), 0)[0]) / 320;
    placeDial('limit', x60, x60 + per * 340, yb + 12, showM); DIALS.limit.d.querySelector('label').style.opacity = cam.s > 0.9 ? 1 : 0;
    const pk = R.rungs.machine.more.pack, pace = RW ? RW.pace : pk.pace;
    TAGS.hot.textContent = STR.slow.replace('{p}', Math.round(pace * 100)); const [hx, hy] = toScr(m, PIC._mh.x1 - 40, PH + 2);
    place(TAGS.hot, hx, hy, false); void pace;
  }
  /* the atom: silicon's gap, measured, pinned */
  { const m = wallM(0), A = R.rungs.atom.hands, pr = PANEL.atom, [x, y] = toScr(m, pr[1] - 62, 14 + A.gap * 15);
    TAGS.pin.textContent = A.gap.toFixed(2) + ' eV'; place(TAGS.pin, x, y, ladder && plateAlpha(0) > 0.8 && cam.s > 0.4); }
  /* the wafer's whole dies, as made */
  { const m = planM(4), [x, y] = toScr(m, 690 + 0.45 * K * 0, 0); const die = R.rungs.chip.more.die, p = P(4, 690, 0);
    TAGS.yield.textContent = Math.round(die.yield * 100) + '% ' + STR.f.yield; place(TAGS.yield, p[0], p[1] + 18, ladder && make(4) > 0.6 && cam.s > 0.4); void x; void y; }
  /* the model horizon, between the switch engine and the path model */
  { place(TAGS.horiz, vw - 22, horizY, ladder && cam.s > 0.42 && S.words && !phone()); TAGS.horiz.style.transform = 'translate(-100%,-50%)'; }
  for (const k of ['vt', 'you']) place(TAGS[k], 0, 0, false);
}

/* ---------- the questions risen on your stack ---------- */
let marksShown = [];
function updateMarks() {
  const now = M.risen(R), host = $('#marks'), old = new Set(marksShown.map(m => m.id));
  host.innerHTML = '';
  marksShown = now.map(m => { const b = el('button', 'mark' + (old.has(m.id) ? '' : ' new'), host); b.type = 'button'; b.innerHTML = `<i>?</i><span>${M.shortOf(m.id)}</span>`; b.addEventListener('click', e => { e.stopPropagation(); S.q = m.id; openQuestion(m, b); writeHash(); }); return Object.assign({}, m, { b }); });
}
function layoutMarks() {
  for (const m of marksShown) { const i = RUNGS.indexOf(m.rung), at = M.MARK_AT[m.say] || [520, 120], [x, y] = P(i, at[0], at[1]); place(m.b, x, y, unf >= 1 && plateAlpha(i) > 0.8 && (cam.s > 0.42 || S.focus === i)); }
  if (cardAt && !$('#card').hidden) placeCard();
}
let cardAt = null;
function openCard({ k, h, p, rest, at }) {
  const c = $('#card');
  c.innerHTML = (k ? `<p class="k">${k}</p>` : '') + (h ? `<h2>${h}</h2>` : '') + (p ? `<p>${p}</p>` : '') + (rest ? `<div class="rest">${rest}</div>` : '') + `<button type="button">${STR.card.put}</button>`;
  c.querySelector('button').addEventListener('click', () => closeCard());
  c.hidden = false; cardAt = at; placeCard();
}
function closeCard() { $('#card').hidden = true; cardAt = null; if (S.q) { S.q = null; writeHash(); } }
function placeCard() {
  const c = $('#card'), r = cardAt.getBoundingClientRect(), w = c.offsetWidth, h = c.offsetHeight;
  let x = clamp(r.left + r.width / 2 - w / 2, 14, vw - w - 14), y = r.top - h - 14;
  if (y < 64) y = Math.min(vh - h - 14, r.bottom + 14);
  c.style.left = x + 'px'; c.style.top = y + 'px';
}
function openQuestion(m, b) {
  const f = R.rungs[m.rung].fid ? R.rungs[m.rung].fid.f : 'idea';
  openCard({ k: M.shortOf(m.id) + ' · ' + STR.rung[m.rung], h: M.questionOf(m.id), p: M.hereOf(m.say, R), rest: fidHtml(f) + ' · ' + STR.card.rests, at: b });
}
function openFid(r, at, pinned) {
  const f = R.rungs[r].fid ? R.rungs[r].fid.f : 'idea', fact = R.rungs[r].fid && R.rungs[r].fid.fact ? M.factOf(R.rungs[r].fid.fact) : null;
  openCard({ k: STR.rung[r] + ' · ' + (STR.fid[f] || f), p: (pinned ? STR.dial.pin + ' ' : '') + STR.fidWhy[f].replace('{src}', fact ? fact.source : ''), at });
}

/* ---------- changes, and what moved most ---------- */
let before = null, diffs = [], diffT = 0;
function recompute() {
  R = M.carryAt(S.V, S.care);
  RW = S.limit !== M.HEAT_LIMIT ? M.whatIf(R, S.limit) : null;
  aps = RW ? RW.aps : R.rungs.mind.hands.aps;
  fillLabels(); updateMarksIfChanged(); sayNow();
}
let marksKey = '';
function updateMarksIfChanged() { const k = M.risen(R).map(m => m.id + m.say).join(); if (k !== marksKey) { marksKey = k; updateMarks(); } }
function setV(v) { if (!before) before = R; S.V = clamp(v, M.V_RANGE[0], M.V_RANGE[1]); recompute(); writeHash(); }
function setCare(c) { if (!before) before = R; S.care = c; curves.mine = M.failCurve(c); recompute(); writeHash(); }
function setLimit(l) { S.limit = l; recompute(); }
function springBack() {
  const from = S.limit, t0 = performance.now();
  const step = now => { const u = Math.min(1, (now - t0) / 700); S.limit = Math.round(lerp(from, M.HEAT_LIMIT, ease(u))); DIALS.limit.i.value = S.limit; if (u >= 1) S.limit = M.HEAT_LIMIT; recompute(); if (u < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function settle() {
  if (!before) return;
  diffs = M.moved(before, R).slice(0, 2); before = null; diffT = performance.now();
  showDiffs();
}
function showDiffs() {
  document.querySelectorAll('.diff').forEach(d => d.remove());
  diffs.forEach((d, k) => { const x = el('div', 'diff', $('#labels')); x.innerHTML = `<b>${d.text}</b><span>${d.word}</span>${k === 0 ? `<i>${STR.movedMost}</i>` : ''}`; d.el = x; });
}
function layoutDiffs(now) {
  for (const d of diffs) { if (!d.el) continue; const L = LBL[d.rung], r = L.getBoundingClientRect(), vis = L.style.visibility !== 'hidden' && r.width > 0;
    if (phone()) { d.el.style.left = r.left + 'px'; d.el.style.top = (r.top - 2) + 'px'; } else { d.el.style.left = (r.left - 16) + 'px'; d.el.style.top = (r.top + r.height / 2) + 'px'; }
    d.el.classList.toggle('ph', phone()); d.el.style.opacity = vis && !phone() && now - diffT < 4600 ? 1 : 0; }
}

/* ---------- the line under the picture: hints only, never a guide ---------- */
function sayNow() {
  let k;
  const Sw = R.rungs.switch.hands, mind = R.rungs.mind.hands, pk = R.rungs.machine.more.pack;
  if (unf < 1) k = 'wall';
  else if (RW) k = 'whatIf';
  else if (S.stage === 'design') k = 'design';
  else if (S.stage === 'make') k = 'made';
  else if (mind.right < 0.9) k = 'wreck';
  else if (pk.pace < 0.999) k = 'hot';
  else if (S.V < Sw.vmin + 0.04) k = 'near';
  else if (S.V < M.EXAMPLE.V - 0.02) k = 'lower';
  else k = 'ladder';
  const t = STR.say[k]; if ($('#say').textContent !== t) $('#say').textContent = t;
}

/* ---------- moves: hold to carry, in · out, along ---------- */
let holding = false, holdV = 0;
function carryTo(v) { unfT = v; }
function stepUnfold(dt) {
  if (holding) unfT = Math.min(1, unf + dt * 0.55);
  if (REDUCED) unf = unfT; else { const d = unfT - unf; unf += Math.sign(d) * Math.min(Math.abs(d), dt * (holding ? 0.55 : 1.4)); }
  if (Math.abs(unf - unfT) < 1e-4) unf = unfT;
  const was = S.at; S.at = unf >= 1 ? 'stack' : 'wall'; if (was !== S.at) { writeHash(); sayNow(); if (S.at === 'stack') updateMarks(); }
  $('#hold').style.setProperty('--p', unf.toFixed(3));
}
function holdStart(e) { if (unf >= 1) return; holding = true; sound.start(); if (e) e.preventDefault(); }
function holdEnd() { if (!holding) return; holding = false; carryTo(unf > 0.42 ? 1 : 0); }
function out() { if (!$('#card').hidden) return closeCard(); if (S.focus != null) { S.focus = null; writeHash(); return; } if (unf >= 1) { carryTo(0); } }
function inTo(i) { if (unf < 1) { carryTo(1); return; } if (i == null) i = S.focus == null ? CHIP : S.focus; S.focus = i; writeHash(); }
function along(d) { const k = clamp(STAGES.indexOf(S.stage) + d, 0, 2); if (STAGES[k] === S.stage) return; S.stage = STAGES[k]; matT0.t = performance.now(); buildLife(); fillLabels(); sayNow(); writeHash(); }
function plateAt(X, Y) {
  for (let i = NR - 1; i >= 0; i--) { if (plateAlpha(i) < 0.5) continue; const m = planM(i), v = (m[5] - Y) / (C * cam.s), u = (X - m[4] - K * cam.s * v) / cam.s; if (u >= U0 - 10 && u <= W + 10 && v >= -12 && v <= D + PH / C * 0.9) return i; }
  return null;
}
function buildLife() {
  const n = $('#life'); n.innerHTML = '';
  const a1 = el('button', 'arr', n, '←'); a1.type = 'button'; a1.setAttribute('aria-label', 'Earlier in its life'); a1.addEventListener('click', () => along(-1));
  for (const st of STAGES) { const b = el('button', '', n, `<span class="sw ${st}"></span>${STR.stage[st]}`); b.type = 'button'; b.setAttribute('aria-pressed', st === S.stage); b.addEventListener('click', () => { const d = STAGES.indexOf(st) - STAGES.indexOf(S.stage); if (d) along(d); }); }
  const a2 = el('button', 'arr', n, '→'); a2.type = 'button'; a2.setAttribute('aria-label', 'Later in its life'); a2.addEventListener('click', () => along(1));
}
function bind() {
  let down = null, wheelAcc = 0, wheelT = 0;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; if (unf < 1) holdStart(e); });
  addEventListener('pointerup', e => {
    holdEnd();
    if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8; const was = down; down = null;
    if (moved || unf < 1 || e.target !== cv) return; if (performance.now() - was.t > 600) return;
    const i = plateAt(e.clientX, e.clientY); if (i == null) { if (S.focus != null) { S.focus = null; writeHash(); } return; }
    if (S.focus !== i) inTo(i);
  });
  addEventListener('pointercancel', () => { holdEnd(); down = null; });
  const hb = $('#hold'); hb.addEventListener('pointerdown', e => { e.stopPropagation(); hb.setPointerCapture(e.pointerId); holdStart(e); }); hb.addEventListener('pointerup', holdEnd); hb.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holdStart(); } }); hb.addEventListener('keyup', holdEnd);
  addEventListener('wheel', e => {
    if (e.target.closest && e.target.closest('.card,.dial,.life')) return; e.preventDefault();
    const now = performance.now();
    if (unf < 1 || (unf >= 1 && unfT < 1)) { unfT = clamp(unfT + e.deltaY * 0.0012, 0, 1); unf = clamp(unf + e.deltaY * 0.0012, 0, 1); clearTimeout(wheelT); wheelT = setTimeout(() => carryTo(unf > 0.42 ? 1 : 0), 220); return; }
    wheelAcc += e.deltaY; if (Math.abs(wheelAcc) < 90) return;
    const d = wheelAcc; wheelAcc = 0; if (now - (bind.last || 0) < 420) return; bind.last = now;
    if (d < 0) { const i = plateAt(e.clientX, e.clientY); if (i != null && S.focus !== i) inTo(i); else if (S.focus == null) out(); }
    else out();
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.target.matches && e.target.matches('input')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.key === ' ' && unf < 1) { e.preventDefault(); holdStart(); return; }
    if (e.key === 'ArrowUp' || e.key === 'Escape') { e.preventDefault(); out(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); inTo(null); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); along(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); along(1); }
  });
  addEventListener('keyup', e => { if (e.key === ' ') holdEnd(); });
  $('#reset').addEventListener('click', () => { Object.assign(S, { V: M.EXAMPLE.V, care: M.EXAMPLE.care, limit: M.HEAT_LIMIT }); DIALS.V.i.value = S.V; DIALS.care.i.value = S.care; DIALS.limit.i.value = S.limit; curves.mine = M.failCurve(S.care); diffs = []; showDiffs(); recompute(); writeHash(); });
  $('#sound').addEventListener('click', () => { S.sound = !S.sound; $('#sound').setAttribute('aria-pressed', S.sound); if (S.sound) sound.start(); });
  $('#words').addEventListener('click', () => { S.words = !S.words; $('#words').setAttribute('aria-pressed', S.words); document.body.classList.toggle('nowords', !S.words); });
  $('#theme').addEventListener('click', () => { const r = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)').matches, cur = r.dataset.theme || (dark ? 'dark' : 'light'); r.dataset.theme = cur === 'dark' ? 'light' : 'dark'; readColours(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColours);
  addEventListener('resize', resize);
}

/* ---------- the frame ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; tm += REDUCED ? 0 : dt;
  stepUnfold(dt); layoutZ(); stepMaterials(now, dt); stepLife(now, dt);
  const T = target(), k = REDUCED ? 1 : 1 - Math.exp(-dt * (unf < 1 ? 30 : 6));
  cam.x += (T.x - cam.x) * k; cam.y += (T.y - cam.y) * k; cam.s = Math.exp(Math.log(cam.s) + (Math.log(T.s) - Math.log(cam.s)) * k);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  /* the ground sheet, faint, under the stack */
  const e = ease(unf);
  let horizY = 0;
  if (e > 0.02) horizY = drawHorizon(smooth(e, 0.6, 1));
  for (let i = 0; i < NR; i++) {
    const a = plateAlpha(i);
    if (a > 0.01) { drawSlab(i, a, matOf(i)); PIC[RUNGS[i]](a, matOf(i)); }
    if (i === CHIP) drawSquare();
    if (i < NR - 1 && e > 0.3) { const p0 = P(i, SPINE[0], SPINE[1]), p1 = P(i + 1, SPINE[0], SPINE[1]); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineWidth = 1.2; ctx.strokeStyle = col('ink', 0.28 * smooth(e, 0.3, 1)); ctx.stroke(); }
  }
  if (e > 0.5) drawPulses(now, smooth(e, 0.5, 1));
  drawVital();
  /* the wall's words and the hold button, beside the square, until it is carried */
  const w = 1 - smooth(unf, 0, 0.35), o = P(CHIP, SQ.u, 0), side = SQ.side * cam.s;
  const wall = $('#wall'), hw = $('#holdw');
  if (phone()) { place(wall, 18, Math.max(70, o[1] - side - 150), w > 0.01); place(hw, 18, Math.min(vh - 120, o[1] + 22), unf < 1); }
  else { place(wall, o[0] + side + 48, o[1] - side, w > 0.01); place(hw, o[0] + side + 48, o[1] - 104, unf < 1); }
  wall.style.opacity = w; hw.style.opacity = unf < 1 ? Math.max(0.0, 1 - smooth(unf, 0.6, 1)) : 0; hw.style.pointerEvents = unf < 1 ? 'auto' : 'none';
  $('#life').classList.toggle('off', unf < 1);
  layoutWords(horizY); layoutMarks(); layoutDiffs(now);
  requestAnimationFrame(frame);
}

/* ---------- start ---------- */
function start() {
  readHash();
  $('#ttl').textContent = STR.title; $('#sub').textContent = STR.sub; $('#reset').textContent = STR.tools.reset;
  $('#sound').setAttribute('aria-label', STR.tools.sound); $('#words').setAttribute('aria-label', STR.tools.captions); $('#theme').setAttribute('aria-label', STR.tools.theme);
  $('#wkick').textContent = STR.wall.kicker; $('#wcount').textContent = STR.wall.count; $('#wline').textContent = STR.wall.line;
  $('#hold span').textContent = STR.hold; $('#holdhint').innerHTML = `<b>${STR.holdHint[0]}</b><br>${STR.holdHint[1]}`;
  document.body.classList.toggle('nowords', !S.words); $('#words').setAttribute('aria-pressed', S.words);
  resize(); readColours(); buildLabels(); buildDials(); buildLife(); bind();
  curves.mine = M.failCurve(S.care);
  DIALS.V.i.value = S.V; DIALS.care.i.value = S.care;
  unf = unfT = S.at === 'stack' ? 1 : 0; mat.fill(STAGES.indexOf(S.stage)); layoutZ();
  recompute(); updateMarks();
  const T = target(); Object.assign(cam, T);
  writeHash();
  if (S.q) requestAnimationFrame(() => { const m = marksShown.find(x => x.id === S.q); if (m) openQuestion(m, m.b); });
  requestAnimationFrame(frame);
}
start();

/* for checks */
window.OW = { unf: v => { unf = unfT = v; }, S, get R() { return R; }, setV: v => { setV(v); settle(); DIALS.V.i.value = S.V; }, setCare: c => { setCare(c); settle(); DIALS.care.i.value = S.care; }, along, inTo, out, carry: () => { unf = unfT = 1; }, wall: () => { unf = unfT = 0; }, marks: () => marksShown.map(m => m.id), beat: () => beat, cam };
