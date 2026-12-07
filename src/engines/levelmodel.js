/* The transistor at the levels the level view draws (#876, #1009, docs/ONE-WORLD.md §4): pure functions, no DOM, each
   at its level's fidelity, so the open port could ask them too. Drawn by src/v2/levels/view.js; Intuition's looks,
   concept and mechanism stay at the dive's switch, Engineering in Invent a transistor (the switch engine). Tests:
   tests/levels.test.mjs (Principle, Exact, Ensemble, the climb), tests/levelmodel.test.mjs (Intuition's toy).

   principle(vg, T)          closed forms only: a barrier the gate lowers, tenfold current for every (kT/q)·ln 10 of
                             gate voltage (the lab's swingLimit, src/engines/switch.js)
   intuition(V, L)           a toy, larger than life, its numbers rough (the view marks each ~): the same hill, the gate's
                             grip on it weaker and the drain's pull stronger as the channel shortens, electrons tunnelling
                             through a hill a few nanometres thin; how many tenfolds part off from on, and how fast and
                             how dear a switch is against where you began (TOY.ref). Its own numbers only: never read by
                             another level (CLAUDE.md, Levels × parts)
   exactOf(D, c, T, W, L)    a run of ngspice 42 on SkyWater's sky130_fd_pr models, made ahead (D: src/v2/levels/sky130.json,
                             thinned from the prototype's runs on claude/proto-876, its source in facts.json
                             sky130-nfet-ngspice): looked up, never simulated here, as the view says
   ensemble(D, o)            a chip's worth of copies, each a little different, the worst deciding: CHIPS seeded chips,
                             each one's worst copy drawn exactly from P(max ≤ x) = Φ(x)^N; the spread from ngspice's
                             300 mismatch copies (facts.json sky130-nfet-mismatch); chip to chip, the corners taken as
                             three spreads out; wear, years to the power 0.2 with a size that is a guess (marked so)
   climb verdicts for a switch: verdictsOf(spec), read in order by src/engines/levels.js climb */
import { swingLimit, switchOf, K_B, DECADES, START } from './switch.js';

/* ---------- Principle ---------- */
export const BARRIER = 0.6;   /* eV: the hill at 0 V, the drawing's height (a principle has no chip's numbers) */
export function principle(vg, T) {
  const S = swingLimit(T), kT = K_B * T, decades = (vg * 1000) / S;
  return { S, kT, decades, ratio: Math.pow(10, decades), top: Math.max(0, BARRIER - vg) };
}

/* ---------- Intuition: a toy, rough and larger than life ----------
   Every figure here is chosen to be read, not measured: a picture of why short channels leak, never a device.
     reach    nm: how far the drain's field reaches under the gate. The gate's grip on the hill is 1 − e^(−L/reach),
              the drain's pull e^(−L/reach) times half its voltage: a long channel is all gate, a short one shares it
     hill     eV: the hill with the gate at 0 V
     tenfold  eV: the energy for each tenfold of electrons over it at room temperature, rounded (Principle's law, ~60 mV)
     tunnel   eV per nm: a hill thinner than a few nanometres is gone through, not over; it counts no higher than this
              times the length
     ref      where you begin: speed and energy are said against it, never in units
   The current is the hill's crossing, smoothed into a straight climb once the hill is gone; a switch's speed is that
   current over the charge it moves (the next gate, as long as this one, to the same voltage), its energy that charge
   times the voltage. The challenge (TOY_GOAL) is the model's to judge: twice as fast as where you began, still apart
   by DECADES tenfolds (the switch engine's clean switch), at the least energy you can (#668: a dial counts for nothing) */
export const TOY = { reach: 10, hill: 0.4, tenfold: 0.06, tunnel: 0.05, ref: { V: 0.8, L: 30 } };
export const TOY_RANGE = { V: [0.3, 1.2], L: [3, 50] };
const smooth = x => TOY.tenfold * Math.log10(1 + Math.pow(10, x / TOY.tenfold));
function toyOf(V, L) {
  const e = Math.exp(-L / TOY.reach), grip = 1 - e, pull = 0.5 * V * e;
  const over = TOY.hill - pull, through = TOY.tunnel * L, hill = Math.max(0, Math.min(over, through));
  const at = vg => smooth(grip * vg - hill), on = at(V), off = at(0);
  return { grip, pull, hill, top: Math.max(0, over), tunnels: through < over, at, on, off, speed: on / (L * V), energy: L * V * V };
}
const REF = toyOf(TOY.ref.V, TOY.ref.L);
/* the toy at voltage V (the gate's and the drain's, on) and channel length L in nm: { grip, pull (eV the drain lowers
   the hill by), top (eV, the hill off as drawn), hill (eV, as the electrons meet it: no higher than tunnelling
   allows), tunnels (thin enough to go through), swing (mV a tenfold, rough), tens (tenfolds
   between off and on), dead (under one: no switch), speed and energy (times the start's), curve (log10 of the current
   at 41 gate voltages from 0 to V, against the start's on), logOff, logOn } */
export function intuition(V, L) {
  const r = toyOf(V, L), lg = x => Math.log10(Math.max(x, 1e-30) / REF.on);
  const tens = Math.log10(r.on / r.off);
  return { grip: r.grip, pull: r.pull, top: r.top, hill: r.hill, tunnels: r.tunnels, swing: TOY.tenfold * 1000 / r.grip, tens, dead: tens < 1,
    speed: r.speed / REF.speed, energy: r.energy / REF.energy, curve: Array.from({ length: 41 }, (_, i) => lg(r.at(V * i / 40))), logOff: lg(r.off), logOn: lg(r.on) };
}
export const TOY_GOAL = { speed: 2, tens: DECADES };
export const toyPasses = (V, L) => { const r = intuition(V, L); return r.speed >= TOY_GOAL.speed && r.tens >= TOY_GOAL.tens; };

/* ---------- Exact ---------- */
export const runKey = (c, T, W, L) => c + '|' + T + '|' + W + '|' + L;
export function exactOf(D, c, T, W, L) {
  const k = runKey(c, T, W, L), r = D.runs[k];
  if (!r) return null;
  return Object.assign({ key: k, curve: D.curves[k].map(v => v / 100) }, r);
}
/* the nearest run to a wish: Exact snaps to what was run */
export const nearest = (list, v) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), list[0]);

/* ---------- Ensemble ---------- */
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
export const avtOf = D => { const v = Object.values(D.mc).map(m => m.avt); return v.reduce((a, b) => a + b, 0) / v.length; };
/* between the three temperatures run (the typical corner), straight in °C */
const between = (D, Tc, f) => { const T = D.T, v = T.map(f); if (Tc <= T[1]) { const u = (Tc - T[0]) / (T[1] - T[0]); return v[0] + u * (v[1] - v[0]); } const u = (Tc - T[1]) / (T[2] - T[1]); return v[1] + u * (v[2] - v[1]); };
export const CHIPS = 240;
export const WEAR_EXP = 0.2;   /* wear grows as years to the power 0.2 (the usual shape for a threshold's drift); its size is a guess */
export const ENSEMBLE_START = { W: 1, L: 0.15, Tc: 27, years: 10, copies: 1e9, V: 1.1, wear: 30 };
export function ensemble(D, o) {
  const { W, L, Tc, years, copies, V, wear } = o, avt = o.avt != null ? o.avt : avtOf(D);
  const run = (c, t) => D.runs[runKey(c, t, W, L)];
  const vt = between(D, Tc, t => run('tt', t).vt), ss = between(D, Tc, t => run('tt', t).ss) / 1000;
  /* chip to chip: the slow and fast corners taken as three spreads out each side */
  const g = between(D, Tc, t => (run('ss', t).vt - run('ff', t).vt) / 6);
  const sigma = avt / Math.sqrt(W * L) / 1000;   /* V, copy to copy within one chip (Pelgrom) */
  const limit = V - DECADES * ss;                /* a copy works while four tenfolds fit above its threshold */
  const chips = [];
  for (let j = 0; j < CHIPS; j++) {
    const rnd = mulberry(9001 + j * 7919);
    const gz = zUpper(Math.min(Math.max(rnd(), 1e-12), 1 - 1e-12));
    const u = Math.max(rnd(), 1e-300), eps = -Math.expm1(Math.log(u) / copies);   /* the worst of N: P(max ≤ x) = Φ(x)^N */
    const worst = vt + g * gz + sigma * zUpper(Math.min(eps, 0.5));
    let fail = worst > limit ? 0 : null;
    if (fail === null && wear > 0) { const need = (limit - worst) * 1000 / wear; fail = need > 0 ? 10 * Math.pow(need, 1 / WEAR_EXP) : 0; }
    chips.push({ worst, fail });
  }
  const dead = chips.filter(c => c.fail === 0).length, by = chips.filter(c => c.fail !== null && c.fail <= years).length;
  return { vt, ss, g, sigma, limit, chips, dead: dead / CHIPS, failed: by / CHIPS, alive: 1 - by / CHIPS, zN: zUpper(Math.min(1 / copies, 0.5)) };
}
/* the Ensemble challenge: a billion-copy chip alive in 99 of 100 after ten years, at the lowest voltage you can; the
   terms fixed, so only the voltage, the size and the temperature you set move it (a dial's position never counts: the
   model judges, #668) */
export const GOAL = { copies: 1e9, years: 10, alive: 0.99 };
export const passes = (D, o) => ensemble(D, Object.assign({}, o, { copies: GOAL.copies, years: GOAL.years })).alive >= GOAL.alive;

/* ---------- the climb: a switch against the five judges ----------
   principle    physics allows it: it turns off at all (the switch engine's clean)
   intuition    you can see how: its way of switching is one the lab draws (every way listed is)
   engineering  it beats today's silicon fin on the trade-offs (energy below, at least half the speed)
   exact        a real tool agrees: only for silicon, the one switch the lab has a real kit for (SKY130 in ngspice);
                for any other, no judge yet (null), so the climb stops honestly at Engineering
   ensemble     a billion copies alive after ten years at the process's 1.8 V (the model above, for silicon only) */
export function verdictsOf(spec, D) {
  const r = switchOf(spec || START), silicon = r.spec.mat === 'si' && r.spec.mech === 'therm';
  const v = { principle: !!r.clean, intuition: true, engineering: !!(r.clean && r.fair && (r.energy <= 1 + 1e-9) && r.speed >= 0.5) };
  /* the tool agrees with the levels below: it switches cleanly (four tenfolds and more between off and on) and no
     steeper than Principle's floor, at the typical corner and room temperature */
  const x = silicon && D ? exactOf(D, 'tt', 27, ENSEMBLE_START.W, ENSEMBLE_START.L) : null;
  v.exact = x ? x.ion / x.ioff >= Math.pow(10, DECADES) && x.ss >= swingLimit(27 + 273.15) : null;
  /* and at the process's own 1.8 V a billion copies live ten years */
  v.ensemble = x ? passes(D, Object.assign({}, ENSEMBLE_START, { V: 1.8 })) : null;
  return v;
}
