/* The transistor at five levels (#876, the grid of docs/ONE-WORLD.md §4): one n-type transistor, each level with its
   own model at its own fidelity. Pure functions, no DOM. A prototype to learn from, not part of the site.

   Principle    closed forms only: the 60 mV line is the lab's swingLimit (src/engines/switch.js).
   Intuition    a toy with rough numbers, every one rounded to one figure and marked "about".
   Engineering  the lab's switch engine itself (switchOf, curve), the same as Invent a transistor.
   Exact        ngspice 42 on SkyWater's sky130_fd_pr models, run ahead (exact/grid.py): the page looks the curves up.
   Ensemble     seeded chips: each chip's worst copy drawn exactly from the spread ngspice measured (exact/mc.py). */
import { switchOf, swingLimit, curve, current, SILICON, MATERIALS, SHAPES, MECHS, shapesFor, materialOf, DECADES, K_B } from '../../../../../src/engines/switch.js';
import D from '../data/sky130.json';

export { MATERIALS, SHAPES, MECHS, shapesFor, materialOf, DECADES, D };
export const kelvin = c => c + 273.15;

/* ---------- Principle: a barrier the gate lowers ---------- */
/* the swing: (kT/q) ln 10, millivolts of gate for each tenfold, at T kelvin (the lab's function) */
export const principle = (vg, T) => {
  const S = swingLimit(T);                    // mV per tenfold
  const kT = K_B * T;                         // eV
  const decades = (vg * 1000) / S;            // tenfolds more current than at 0 V
  return { S, kT, decades, ratio: Math.pow(10, decades) };
};

/* ---------- Intuition: a valve, with rough numbers ---------- */
const COX = 8.3e-15;         // F per µm²: a gate insulator about 4 nm thick (rough)
const VT_ABOUT = 0.6;        // V: about where the channel forms (rough)
const MU = 400;              // cm²/Vs: electrons in a crowded channel (rough)
const VSAT = 1e7;            // cm/s: the speed they cannot beat (rough)
const VD = 1.8;              // V on the drain
export const about = x => { if (!isFinite(x) || x <= 0) return 0; const p = Math.pow(10, Math.floor(Math.log10(x))); return Math.round(x / p) * p; };
export const intuition = (vg, L) => {
  const over = Math.max(0, vg - VT_ABOUT);
  const electrons = (COX * 1 * L * over) / 1.602e-19;            // in a channel 1 µm wide
  const v = Math.min(MU * VD / (L * 1e-4), VSAT);                  // cm/s
  const t = (L * 1e-4) / v;                                         // s to cross
  const amps = electrons > 0 ? electrons * 1.602e-19 / t : 0;
  return { open: over > 0, over, electrons, t, amps, v, VT_ABOUT };
};

/* ---------- Engineering: the lab's switch engine ---------- */
export const START_ENG = { mat: 'si', shape: 'planar', mech: 'therm' };
export const engineering = (spec, V, T) => {
  const r = switchOf(spec, T), ref = switchOf({ mat: 'si', shape: 'fin', mech: 'therm' }, T);
  const pts = curve(r, 121, 1), refPts = curve(ref, 121, 1);
  return { r, ref, pts, refPts, at: current(r, V), limit: swingLimit(T), V };
};
export { SILICON };

/* ---------- Exact: ngspice on SkyWater 130 nm ---------- */
const py = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));   // the keys as Python wrote them (1.0, 0.42)
export const keyOf = (c, T, W, L, vd) => `${c}|${T}|${py(W)}|${py(L)}|${py(vd)}`;
export const curveOf = (c, T, W, L, vd) => D.curves[keyOf(c, T, W, L, vd)].map(v => Math.pow(10, v / 1000));
/* Vg where the current crosses i (log interpolation) */
const crossing = (I, i) => { for (let k = 1; k < I.length; k++) if (I[k - 1] < i && I[k] >= i) { const a = Math.log10(I[k - 1]), b = Math.log10(I[k]); return D.vg[k - 1] + (D.vg[k] - D.vg[k - 1]) * (Math.log10(i) - a) / (b - a); } return NaN; };
export const exact = (c, T, W, L) => {
  const lin = curveOf(c, T, W, L, 0.05), sat = curveOf(c, T, W, L, 1.8);
  const icc = 1e-7 * W / L;                                        // the constant-current threshold: 100 nA × W/L
  const vtLin = crossing(lin, icc), vtSat = crossing(sat, icc);
  let ss = Infinity;                                               // the steepest stretch below threshold
  for (let k = 1; k < lin.length; k++) if (lin[k] < icc && lin[k - 1] > 0) { const d = Math.log10(lin[k]) - Math.log10(lin[k - 1]); if (d > 0) ss = Math.min(ss, (D.vg[k] - D.vg[k - 1]) * 1000 / d); }
  return { lin, sat, vtLin, vtSat, ss, dibl: (vtLin - vtSat) * 1000 / (1.8 - 0.05), ion: sat[sat.length - 1] / W, ioff: sat[0] / W, icc, bin: D.bins[`${py(W)}|${py(L)}`] };
};
export const corners = (T, W, L) => D.corners.map(c => { const e = exact(c, T, W, L); return { c, ion: e.ion, ioff: e.ioff }; });

/* ---------- Ensemble: many seeded chips, the worst copy decides ---------- */
export const AVT = (() => { const v = Object.values(D.mc).map(m => m.avt_mVum); return v.reduce((a, b) => a + b, 0) / v.length; })();   // mV·µm, from 300 ngspice copies
export const MC_N = D.mc['1.0x0.15'].n;
const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* the upper tail of the normal: z with P(Z > z) = p (Acklam's rational approximation) */
export function zUpper(p) {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const q = p < 0.5 ? p : 1 - p, s = p < 0.5 ? 1 : -1;
  if (q < 0.02425) { const r = Math.sqrt(-2 * Math.log(q)); return s * -(((((c[0] * r + c[1]) * r + c[2]) * r + c[3]) * r + c[4]) * r + c[5]) / ((((d[0] * r + d[1]) * r + d[2]) * r + d[3]) * r + 1); }
  const r = q - 0.5, t = r * r; return s * -(((((a[0] * t + a[1]) * t + a[2]) * t + a[3]) * t + a[4]) * t + a[5]) * r / (((((b[0] * t + b[1]) * t + b[2]) * t + b[3]) * t + b[4]) * t + 1);
}
/* the threshold and swing at any temperature, between the three runs (tt corner), linear in °C */
const lerp3 = (Tc, f) => { const T = D.T, v = T.map(f); if (Tc <= T[1]) { const u = (Tc - T[0]) / (T[1] - T[0]); return v[0] + u * (v[1] - v[0]); } const u = (Tc - T[1]) / (T[2] - T[1]); return v[1] + u * (v[2] - v[1]); };
export const CHIPS = 240;
export const WEAR_EXP = 0.2;     // wear grows as years to the power 0.2 (the usual shape for threshold drift); its size is a guess
export function ensemble({ W, L, Tc, avt, years, copies, V, wear }) {
  const vt = lerp3(Tc, t => exact('tt', t, W, L).vtSat);
  const ss = lerp3(Tc, t => exact('tt', t, W, L).ss) / 1000;
  /* chip to chip: the corners taken as three spreads out (ss and ff), the one assumption here besides wear */
  const g = lerp3(Tc, t => (exact('ss', t, W, L).vtSat - exact('ff', t, W, L).vtSat) / 6);
  const sigma = avt / Math.sqrt(W * L) / 1000;                     // V, within one chip
  const limit = V - DECADES * ss;                                  // a copy works if four tenfolds fit above its threshold
  const dv = y => wear / 1000 * Math.pow(Math.max(y, 0) / 10, WEAR_EXP);
  const chips = [];
  for (let j = 0; j < CHIPS; j++) {
    const rnd = mulberry(9001 + j * 7919);
    const gz = zUpper(Math.min(Math.max(rnd(), 1e-12), 1 - 1e-12));
    const u = Math.max(rnd(), 1e-300), eps = -Math.expm1(Math.log(u) / copies);  // the worst of N copies: P(max ≤ x) = Φ(x)^N
    const worst = vt + g * gz + sigma * zUpper(Math.min(eps, 0.5));
    let fail = worst > limit ? 0 : null;
    if (fail === null && wear > 0) { const need = (limit - worst) * 1000 / wear; fail = need > 0 ? 10 * Math.pow(need, 1 / WEAR_EXP) : 0; }
    chips.push({ worst, fail });
  }
  const dead = chips.filter(c => c.fail === 0).length, by = chips.filter(c => c.fail !== null && c.fail <= years).length;
  const later = chips.filter(c => c.fail !== null && c.fail > 0 && c.fail <= years).map(c => c.fail).sort((a, b) => a - b);
  return { vt, ss, g, sigma, limit, dv, chips, dead: dead / CHIPS, failed: by / CHIPS, median: later.length ? later[later.length >> 1] : null, zN: zUpper(Math.min(1 / copies, 0.5)) };
}
