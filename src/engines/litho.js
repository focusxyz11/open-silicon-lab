/* Lithography and the EUV scanner, as models (gathered by fabsteps.js).
   Ported from the earlier site (the branch 'before': the lithography and EUV scanner labs of its litho topic), same
   formulas, constants and seeds, with the screen taken out. Pure.

   Printing (Abbe imaging of a 50% line and space grating): a grating of pitch p splits the light into orders at sin
   angles m lambda / p; the lens (numerical aperture NA) catches only the orders that fall inside its pupil. The
   image is the sum of the caught orders; the resist keeps what is lit above a threshold of 0.3 (times the dose). Half pitch hp
   = p / 2, and the Rayleigh rule is hp = k1 lambda / NA, so k1 = hp NA / lambda (single exposure can go down to
   about 0.25 with the light coming in off-axis). Illumination 'dipole' tilts the light by lambda / 2P (at most
   0.95 NA) from two sides; double patterning splits the lines over two masks at twice the pitch (cost x2, a duty of
   0.25 each). It prints if the image keeps at least 5% contrast, the line is not lost or merged; 'marginal' if the
   printed width is more than 12% off or contrast under 35%.
   The scanner (the 'throughput model'): the light left at the wafer is source x reflectivity^mirrors; exposure time =
   dose x 700 cm2 / power, plus 12.6 s per wafer for stage moves, alignment and exchange (calibrated to about 230 wafers
   an hour at 600 W and 50 mJ/cm2). An EUV photon is 92 eV, so 1 mJ/cm2 is 0.678 photons per nm2; nine 16 nm contact holes
   on a 32 nm pitch on a 1 nm grid catch photons at random (Poisson, about 20% absorbed, blurred by 3 nm); a hole fails if
   its printed area is under 60% or over 150% of target. */
import { rng, gauss, metBy } from './fabkit.js';

/* ---- the light sources ---- */
export const SOURCES = [
  { id: 'iline', lam: 365, na: 0.6, min: 0.35, max: 0.65 },
  { id: 'krf', lam: 248, na: 0.8, min: 0.5, max: 0.93 },
  { id: 'arf-dry', lam: 193, na: 0.93, min: 0.6, max: 0.93 },
  { id: 'arf-imm', lam: 193, na: 1.35, min: 0.9, max: 1.35 },
  { id: 'euv', lam: 13.5, na: 0.33, fixed: true },
  { id: 'high-na', lam: 13.5, na: 0.55, fixed: true },
  { id: 'hyper-na', lam: 13.5, na: 0.75, fixed: true }
];
export const sourceOf = id => SOURCES.find(s => s.id === id) || null;
export const naOf = (src, na) => src.fixed ? src.na : Math.min(src.max, Math.max(src.min, na ?? src.na));
export const hpOfSlider = v => 5 * Math.pow(40, v / 1000);                   // the first version's slider: 0 to 1000 over 5 to 200 nm
export const rayleigh = (k1, lam, NA) => k1 * lam / NA;                       // the smallest half pitch
export const k1Of = (hp, NA, lam) => hp * NA / lam;
export const LITHO_DEFAULTS = { src: 'euv', hp: hpOfSlider(279), dose: 0.86, illum: 'dipole', dp: false };
export const THRESHOLD = 0.3;

function img(p, lam, NA, tilt, duty, x) {
  const M = Math.ceil((NA + Math.abs(tilt)) * p / lam) + 1;
  let re = 0, im = 0;
  for (let m = -M; m <= M; m++) {
    const f = tilt + m * lam / p;
    if (Math.abs(f) > NA + 1e-9) continue;
    const cm = m === 0 ? duty : Math.sin(Math.PI * m * duty) / (Math.PI * m), ph = 2 * Math.PI * m * x / p;
    re += cm * Math.cos(ph); im += cm * Math.sin(ph);
  }
  return re * re + im * im;
}
/* the diffraction orders a grating of pitch p sends into (or past) the pupil: [order, direction, caught] */
export function orders(p, lam, NA, tilt) {
  const out = [], M = Math.ceil((NA * 1.9 + Math.abs(tilt)) * p / lam) + 1;
  for (let m = -M; m <= M; m++) { const f = tilt + m * lam / p; out.push([m, f, Math.abs(f) <= NA + 1e-9]); }
  return out;
}

/* Print a grating. settings: { src, na, hp (nm), dose, illum ('conventional' | 'dipole'), dp (double patterning) }. */
export function litho(settings = {}) {
  const c = { ...LITHO_DEFAULTS, ...settings }, s = sourceOf(c.src), lam = s.lam, NA = naOf(s, c.na), hp = c.hp, p = 2 * hp;
  const P = c.dp ? 2 * p : p, duty = c.dp ? 0.25 : 0.5;
  const tilt = c.illum === 'dipole' ? Math.min(lam / (2 * P), 0.95 * NA) : 0;
  const I = x => (tilt ? (img(P, lam, NA, tilt, duty, x) + img(P, lam, NA, -tilt, duty, x)) / 2 : img(P, lam, NA, 0, duty, x)) * c.dose;
  const n = 600; let mx = -1, mn = 9, cd = 0, allOn = true;
  for (let i = 0; i < n; i++) { const v = I(-P / 2 + P * i / n); mx = Math.max(mx, v); mn = Math.min(mn, v); if (v > THRESHOLD) cd += P / n; else allOn = false; }
  const contrast = (mx - mn) / (mx + mn || 1), target = p / 2;
  let err = Math.abs(cd - target) / target, status = 'ok';
  const merged = c.dp && cd >= 1.5 * p;
  if (contrast < 0.05 || cd === 0 || allOn || merged) { status = 'bad'; err = NaN; }
  else if (err > 0.12 || contrast < 0.35) status = 'marginal';
  const caught = orders(P, lam, NA, tilt).filter(o => o[2]).length;
  return { src: c.src, lam, na: NA, hp, p, P, dose: c.dose, illum: c.illum, dp: c.dp, tilt, k1: k1Of(hp, NA, lam), contrast, cd, widthErr: err, status, masks: c.dp ? 2 : 1, caught, intensity: I };
}
/* where the resist stays after develop: intervals [from, to] in nm across -2p..2p */
export function resistLines(r, n = 500) {
  const x0 = -2 * r.p, x1 = 2 * r.p, out = []; let i0 = null;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n; let ex = r.intensity(x) > THRESHOLD;
    if (r.dp) ex = ex || r.intensity(x - r.p) > THRESHOLD;
    if (!ex && i0 === null) i0 = x;
    if ((ex || i === n) && i0 !== null) { out.push([i0, x]); i0 = null; }
  }
  return out;
}
/* the finest half pitch (nm) a source can still print at its best settings (largest NA, either lighting, one or two masks), scanned along the slider */
const finestCache = {};
export function finestHalfPitch(srcId) {
  if (finestCache[srcId]) return finestCache[srcId];
  const s = sourceOf(srcId), NA = naOf(s, 9);
  let best = Infinity;
  for (let v = 0; v <= 1000; v += 5) for (const illum of ['conventional', 'dipole']) for (const dp of [false, true]) {
    const hp = hpOfSlider(v); if (hp >= best) continue;
    if (litho({ src: srcId, na: NA, hp, dose: 0.86, illum, dp }).status !== 'bad') best = hp;
  }
  return (finestCache[srcId] = best);
}

/* ---- the EUV scanner ---- */
export const EUV_DEFAULTS = { power: 600, reflect: 0.7, mirrors: 11, dose: 50 };      // W, per mirror, count, mJ/cm2
export const EUV_RANGE = { power: [250, 1000], reflect: [0.6, 0.72], mirrors: [8, 14], dose: [15, 80] };
export const EUV = { overheadSec: 12.6, areaCm2: 700, photonsPerNm2PerMJ: 0.678, absorbed: 0.2, holeNm: 16, target: 201, tol: 0.1, grid: 96 };
export function euv(settings = {}) {
  const { power: p, reflect: r, mirrors: n, dose: d } = { ...EUV_DEFAULTS, ...settings };
  const atWafer = p * Math.pow(r, n), exposeSec = d / 1000 * EUV.areaCm2 / atWafer, wph = 3600 / (exposeSec + EUV.overheadSec);
  const perNm2 = d * EUV.photonsPerNm2PerMJ, hole = Math.PI * 64 * perNm2, abs = hole * EUV.absorbed;
  return { power: p, reflect: r, mirrors: n, dose: d, atWafer, atWaferPct: atWafer / p * 100, exposeSec, wph, wphRounded: Math.round(wph), photonsPerNm2: perNm2, photonsPerHole: hole, noisePct: 100 / Math.sqrt(abs), absorbedPerNm2: perNm2 * EUV.absorbed };
}
/* the most wafers an hour any setting in the ranges reaches (the answer to "can it reach 330?") */
export function euvBest() {
  const R = EUV_RANGE; return euv({ power: R.power[1], reflect: R.reflect[1], mirrors: R.mirrors[0], dose: R.dose[0] });
}
/* Expose nine contact holes by random photon counts. Returns bad (holes out of spec, of 9), area of each, printed (96 x 96, 1 = open). */
export function euvExpose(settings = {}, seed = 1) {
  const d = settings.dose ?? EUV_DEFAULTS.dose, G = EUV.grid, lamOpen = d * EUV.photonsPerNm2PerMJ * EUV.absorbed, r = rng(seed * 131 + d * 7);
  const cnt = new Float32Array(G * G), cen = [16, 48, 80];
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const cx = cen[Math.min(2, Math.floor(x / 32))], cy = cen[Math.min(2, Math.floor(y / 32))];
    const l = 1 / (1 + Math.exp((Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - 8) / 1.2)) * lamOpen;
    let k = 0;
    if (l > 30) k = Math.max(0, Math.round(l + Math.sqrt(l) * gauss(r)));
    else if (l > 0) { const Lx = Math.exp(-l); let pp = 1; do { k++; pp *= r(); } while (pp > Lx); k--; }
    cnt[y * G + x] = k;
  }
  const printed = new Uint8Array(G * G), thr = 0.5 * lamOpen, area = new Array(9).fill(0);
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < G && yy < G) { s += cnt[yy * G + xx]; n++; } }
    if (s / n > thr) { printed[y * G + x] = 1; area[Math.min(2, Math.floor(y / 32)) * 3 + Math.min(2, Math.floor(x / 32))]++; }
  }
  /* in spec: the hole's area within a tenth of its target (about 5% in width). A looser band never caught a hole at any
     dose the scanner can be set to, so the price of a small dose could not be seen. */
  const ok = area.map(a => Math.abs(a - EUV.target) <= EUV.tol * EUV.target);
  return { dose: d, seed, area, ok, bad: ok.filter(v => !v).length, printed };
}

/* ---- the print route (#699, docs/CHIP.md "The print route, the bond and the cost of a transistor") ----
   Cost, not resolution, now limits the print station. The finest layers of a chip can be printed three ways: standard
   (Low-NA) EUV once, which reaches 13 nm lines; standard EUV three times over (multipatterning), which reaches what
   High-NA reaches at about 40 more steps a layer (Intel's claim); or High-NA once, at 8 nm, from a tool about twice the
   price that prints half a field (a die larger than 26 x 16.5 mm is stitched from two exposures, more slowly). The
   figures (facts.json litho-na-specs, litho-multi-steps, high-na-price, high-na-fleet, litho-high-na-field; each route
   is an innovation of src/data/inventions.js, entry): a route's wafers an hour as rated (claimed) and as measured are
   kept as two numbers, and the line runs at the measured one where there is one.
   The model around them, ideas drawn and written down so they can be argued with:
   - FINEST: the route prints the finest layers only, 2 of the about 20 a wafer passes under an EUV scanner, so a route
     that takes three times the scanner's time on them slows the whole line by a fifth, not threefold (the scanner sets
     the line's pace, as the dose does: src/engines/stations.js print);
   - the scanner's time on them is priced by the tool's price (the middle of its range), the rest of the line by its
     steps: every step costs the same, BASE_STEPS of them in all (facts.json fab-steps), each adding DAY_PER_STEP to the
     cycle (about a day a layer at about ten steps a layer: facts.json fab-cycle-time, fab-steps, derived);
   - every further mask of a layer adds OVERLAY_ADD to the copies' spread (placed against the first, never exactly).
   routeOf(id, area) -> { id, entry, hp, exposures, masks, steps, days, pace, costPace, stepsCost, spread, tool, wph,
   cap, stitched, fits, facts }: pace is the line's against one standard exposure, costPace the same with the scanner's
   hours priced, stepsCost the wafer's cost for its steps; cap the largest die one exposure prints (cm²), stitched
   whether the die needs two, fits whether any route can print it (the full field). */
export const FIELD = { full: [26, 33], half: [26, 16.5] };                    // mm (facts.json litho-high-na-field)
export const FINEST = { layers: 2, of: 20 };
export const BASE_STEPS = 1000, DAY_PER_STEP = 0.1, OVERLAY_ADD = 0.05;
export const ROUTES = [
  { id: 'single', entry: null, src: 'euv', hp: 13, exposures: 1, steps: 0, tool: [180, 235], wph: { claimed: 195 }, field: 'full', facts: ['litho-na-specs'] },
  { id: 'multi', entry: 'multipattern', src: 'euv', hp: 8, exposures: 3, steps: 40, tool: [180, 235], wph: { claimed: 195 }, field: 'full', facts: ['litho-na-specs', 'litho-multi-steps', 'litho-smic-n3'] },
  { id: 'high', entry: 'high-na', src: 'high-na', hp: 8, exposures: 1, steps: 0, tool: [380, 400], wph: { claimed: 175, measured: 135 }, stitched: 125, field: 'half',
    facts: ['litho-na-specs', 'high-na-price', 'high-na-fleet', 'litho-high-na-field'] }
];
export const ROUTE0 = 'single';
export const routeById = id => ROUTES.find(r => r.id === id) || null;
const mid = r => (r[0] + r[1]) / 2, cm2Of = f => FIELD[f][0] * FIELD[f][1] / 100;
export function routeOf(id, area) {
  const R = routeById(id) || routeById(ROUTE0), L = routeById(ROUTE0), A = area > 0 ? area : 0;
  const cap = cm2Of(R.field), stitched = !!R.stitched && A > cap, fits = A <= cm2Of('full');
  const rated = R.wph.measured ?? R.wph.claimed, used = stitched ? rated * R.stitched / R.wph.claimed : rated;
  const s = FINEST.layers / FINEST.of, time = R.exposures * L.wph.claimed / used, price = mid(R.tool) / mid(L.tool);
  const steps = FINEST.layers * R.steps;
  return { id: R.id, entry: R.entry, hp: R.hp, exposures: R.exposures, masks: FINEST.layers * R.exposures * (stitched ? 2 : 1), steps, days: steps * DAY_PER_STEP,
    pace: 1 / (1 - s + s * time), costPace: 1 / (1 - s + s * time * price), stepsCost: 1 + steps / BASE_STEPS, spread: 1 + (R.exposures - 1) * OVERLAY_ADD,
    tool: R.tool.slice(), wph: { claimed: R.wph.claimed, measured: R.wph.measured ?? null, used }, cap, stitched, fits, facts: R.facts.slice() };
}

/* ---- the dose's sweet spot and its helpers (#699) ----
   An independent stochastic model finds the fewest defects near SWEET.dose (facts.json litho-dose-sweet, an
   estimate): below it too few photons make random holes and bridges, above it the resist thins and opens pinholes.
   doseDefects(dose, resist) is the defects against that least, a shape drawn around the model's one figure (an idea:
   falling as the fourth power of the dose below it, rising as the square above it, 1 at the sweet spot). A resist
   that catches more of the light (dry resist, absorb) or a print healed after (directed self-assembly, heal) lets a
   lower dose do the same work: the photons a feature catches, and so the sweet spot, are moved by its factor, read at
   its cautious end (the smaller). Both are makers' or research claims (facts.json litho-dry-resist, litho-dsa), each
   an innovation of src/data/inventions.js (entry). */
export const SWEET = { dose: 60, fact: 'litho-dose-sweet' };
export const RESISTS = [
  { id: 'car', entry: null, gain: 1, facts: [] },
  { id: 'dry', entry: 'dry-resist', gain: [3, 5], facts: ['litho-dry-resist'] },
  { id: 'dsa', entry: 'dsa', gain: [3, 4], facts: ['litho-dsa'] }
];
export const RESIST0 = 'car';
export const resistOf = id => RESISTS.find(r => r.id === id) || RESISTS[0];
export const gainOf = id => { const g = resistOf(id).gain; return Array.isArray(g) ? Math.min(...g) : g; };
export const sweetOf = id => SWEET.dose / gainOf(id);
export function doseDefects(dose, resist) {
  const x = Math.max(dose, 1e-9) / sweetOf(resist);
  return x < 1 ? Math.pow(1 / x, 4) : x * x;
}

export const LITHO_CHALLENGES = [
  /* every source printed down near its own finest half pitch (within 10%) by some setting (the first version gave no check) */
  { id: 'litho-finest', lab: 'lithography', groups: SOURCES.map(s => r => r.src === s.id && r.status !== 'bad' && r.hp <= finestHalfPitch(s.id) * 1.1) },
  { id: 'euv-1000', lab: 'euv', groups: [r => r.power >= 1000 && r.wphRounded >= 275] }
];

