/* The line's stations, every machine a function (#505, docs/CHIP.md rule 2). A station takes the chip so far and the
   line's care and returns { chip, report }: the chip after it (a new object; the old one is left alone) and what it
   added, what went wrong, what it cost and the mark of every number. The line is these functions in order
   (STATIONS in src/data/chiprecord.js); the record (src/engines/chiprecord.js) and the stack's carry
   (src/engines/path.js) both run it, so nothing computes the line twice. Pure.

   Each station wraps the engine the lab already has and adds no formula of its own beyond reading it onto your die:
   - crystal: the puller's autopilot (crystal.js, pullRun): the ingot and how many wafers it gives;
   - deposit: a film laid in a trench (fabline.js, depoRun) and the cleanroom's air at the care (isoLimit): the
     specks a cm², against today's line's (chip.js, defectsOf);
   - print: the EUV scanner at the plan's dose or the care's (litho.js, euv; #885): its photon noise against today's (the copies' spread)
     and its wafers an hour against today's (the line's pace); and it prints the design's masks and cells, each copy's
     width strayed by its own seed (the guide's wavy edges, an idea drawn);
   - etch: the plasma etch (etch.js, etchRun) cuts what Print left; a copy whose width strays too far switches late;
   - implant: the junction (dope.js, implant);
   - wires: the vias your routing drew, each landing with the scanner's overlay (fabline.js, overlay, VIA);
   - test: the dies of the wafer (chip.js, dieOf): how many fit, how many no speck hits, what a good one costs, and
     which of the frame's dies fail, each by its own seed.
   - pkg: the package (#500; tiers.js): your die bonded to the tiers your shape stacks, at the bonds' pitch, and cooled
     by a cold plate or by coolant in the silicon: the links between tiers and the share of their signals they carry,
     the heat a tier may carry and the heat its footprint may shed against one die under a cold plate (packageOf, which
     the carry reads when it has no record).
   A design whose path misses its clock (the record's late, #508) is made anyway, and Test fails every die for speed.

   The print route, the bond and the cost of a transistor (#699, docs/CHIP.md):
   - print takes the plan's route (route: litho.js ROUTES; none: one standard exposure, today's line), resist
     (resist: litho.js RESISTS; none: today's) and dose (dose, mJ/cm²; none: the care's, #885): the route sets the masks and steps of the finest layers, the days they
     add, the scanner's pace and the copies' spread; the resist the photons a feature catches (the spread) and where
     the dose's sweet spot lies (doseDefects). With neither, print is exactly today's;
   - bond (BOND), between the wires and Test, runs only for a design that passes through it (the plan's through: the
     innovations of src/data/inventions.js whose station is the bond, such as backside power): the wafer is bonded face
     down to a carrier at a 200 to 300 °C anneal (facts.json line-bond-anneal), which must stay under the heat the
     wires above the transistors allow (fabline.js heatAfter). A design's record passes through it when its
     plan does (stationsFor in src/data/chiprecord.js, #749);
   - test prices a good die with the route's scanner hours and steps, and says it in dollars at a 5 nm wafer's price
     (usd, NODES) and per billion transistors its area holds at the line's density (perBillion);
   - NODES and perTransistor(node): what a transistor costs at the newest processes, from their wafer prices and
     densities (facts.json wafer-price, line-wafer-price, logic-density-n5, line-density-n3, node-n2, bspdn-a16-gains),
     each a range with its facts, so their kinds can be shown. */
import { pullRun } from './crystal.js';
import { depoRun, isoLimit, overlay, OVERLAY_DEFAULTS, heatAfter } from './fabline.js';
import { euv, routeOf, gainOf, doseDefects, sweetOf, ROUTE0, RESIST0 } from './litho.js';
import { innovationsAt } from '../data/inventions.js';
import { etchRun } from './etch.js';
import { implant } from './dope.js';
import { dieOf, defectsOf, START as CHIP_START } from './chip.js';
import { linksOf, shedOf, most, packOf, packSetting, PACK0, PITCHES, FACTS, BOND_RATE } from './tiers.js';
import { CARE, CHOICES, EXAMPLE, DENSITY } from '../data/path.js';
import { STATIONS, SETTINGS, WAFER_DIES, WIDTH, STRAY } from '../data/chiprecord.js';

const C = by => ({ f: 'computed', by }), IDEA = by => ({ f: 'idea', by });

/* ---- seeds: the same copy strays at every station and every visit ---- */
/* a number from an id (FNV-1a), and a hash in 0..1 from it (the prototype's) */
export function seedOf(id) {
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h % 100003;
}
export const hashOf = id => { const x = Math.sin(seedOf(id) * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

/* ---- the care ---- */
export const careOf = care => (CHOICES.care.includes(care) ? care : EXAMPLE.care);
/* what today's line does, the measure of every care's spread, pace and specks */
const TODAY = { print: euv({ dose: CARE.dose[EXAMPLE.care] }), air: isoLimit(CARE.clean[EXAMPLE.care]) };

/* the engines no care changes, run once */
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
const INGOT = once(() => pullRun(SETTINGS.crystal)), FILM = once(() => depoRun(SETTINGS.deposit)), ETCHED = once(() => etchRun({}, SETTINGS.etch.seed));
const JUNCTION = once(() => implant(SETTINGS.implant)), LANDING = once(() => overlay(OVERLAY_DEFAULTS));

/* ---- the chip before the line: a bare wafer to be, carrying what the design asks the line to make ---- */
/* plan: { area (cm², the die your stack makes; none for the line alone), cells ([{ id, type }]), masks ({ drawn,
   total } or null), vias, broken (null, 'empty', 'design' or 'switch'), late, pack ({ pitch, sink, tiers }: the
   package your stack sets, #500) } */
export function bareChip(plan) {
  const p = Object.assign({ area: null, cells: [], masks: null, vias: 0, broken: null, late: false, pack: null }, plan || {});
  return { plan: p, done: [], stopped: null };
}

const step = (chip, id, add) => Object.assign({}, chip, add, { done: chip.done.concat(id) });
const markOf = id => (STATIONS.find(s => s.id === id) || {}).mark;
const report = (id, o) => Object.assign({ step: id, adds: [], wrong: [], cost: null, figures: {}, fid: {} }, markOf(id) ? { mark: markOf(id) } : {}, o);

/* ---- the stations ---- */
function crystal(chip) {
  const s = INGOT(), ingot = { usableMm: s.usable, wafers: s.wafers, neckOk: s.neckOk === true };
  return { chip: step(chip, 'crystal', { ingot }),
    report: report('crystal', { adds: ['ingot'], wrong: ingot.neckOk ? [] : [{ what: 'neck' }], figures: { usableMm: ingot.usableMm, wafers: ingot.wafers }, fid: { usableMm: C('crystal'), wafers: C('crystal') } }) };
}
function deposit(chip, care) {
  const f = FILM(), c = careOf(care), perM3 = isoLimit(CARE.clean[c]), specks = defectsOf(CHIP_START.gen) * perM3 / TODAY.air;
  const film = { coveragePct: f.coveragePct, voided: !!f.voided }, air = { iso: CARE.clean[c], perM3 };
  return { chip: step(chip, 'deposit', { film, air, specks }),
    report: report('deposit', { adds: ['film', 'air', 'specks'], wrong: film.voided ? [{ what: 'void' }] : [],
      figures: { coveragePct: film.coveragePct, specks }, fid: { coveragePct: C('fabline'), perM3: C('fabline'), specks: C('fabline') } }) };
}
/* the specks the print leaves (#862): today's line's specks (chip.js defectsOf) are its air's and its print's together, and
   PRINT_SHARE of them, at today's dose with today's resist, are the print's: the random holes and bridges too few or too
   many photons make (a guess, src/data/fidelity.js LINE_GUESSES print-share). Deposit counts all of them by the air
   (the specks it hands on); Print keeps the air's part and lays its own share down again, scaled by the dose's defects
   with the plan's resist against today's (litho.js doseDefects, an idea drawn around facts.json litho-dose-sweet). So at
   today's dose and resist the specks are today's exactly, a resist that wants a lower dose leaves more at today's dose
   and fewer at a gentle one, and Test (chip.js dieOf) reads the result: the resist and the dose move the die's yield.
   At every care and every resist (#885): the print's dose is the plan's (the fine setting dose, set apart from the care)
   or the care's, and its specks are laid down at that dose, so a hurried line's thin dose and a careful line's heavy one
   cost specks of their own, and a dry resist dialled to its sweet spot gains its yield. Written as the air's specks
   plus the share's change, so today's dose and resist leave today's specks exactly (not merely to rounding) */
export const PRINT_SHARE = 0.2;
const DOSE0 = doseDefects(CARE.dose[EXAMPLE.care], RESIST0);
export function printSpecks(specks, dose, resist, share = PRINT_SHARE) {
  if (!(specks >= 0)) return specks;
  return specks + share * (defectsOf(CHIP_START.gen) * doseDefects(dose, resist || RESIST0) / DOSE0 - specks);
}
/* the print's dose: the plan's own (#885: the fine setting dose, a dose the scanner can be set to) or the care's */
export const doseOf = (plan, care) => (plan && Number.isFinite(plan.dose) && plan.dose > 0 ? plan.dose : CARE.dose[careOf(care)]);
function print(chip, care) {
  const P = chip.plan, e = euv({ dose: doseOf(P, care) });
  /* the route and the resist (#699): none, today's print exactly */
  const chosen = (P.route && P.route !== ROUTE0) || (P.resist && P.resist !== RESIST0), Rt = chosen ? routeOf(P.route, P.area) : null;
  const spread = e.noisePct / Math.sqrt(chosen ? gainOf(P.resist) : 1) / TODAY.print.noisePct * (Rt ? Rt.spread : 1), pace = e.wph / TODAY.print.wph * (Rt ? Rt.pace : 1);
  const stopped = P.broken || null;
  const cells = stopped ? [] : P.cells.map(x => { const jit = (hashOf(x.id) - 0.5) * spread; return { id: x.id, type: x.type, width: 1 + jit * WIDTH, jit }; });
  const masks = stopped || !P.masks ? null : { drawn: P.masks.drawn, total: P.masks.total };
  /* the dose's own specks (#862, #885): Print takes back its share of the line's specks and lays down the dose's, with
     the plan's resist (none, today's) at every care */
  const specks = printSpecks(chip.specks, e.dose, P.resist);
  const base = { chip: step(chip, 'print', { print: { dose: e.dose, noisePct: e.noisePct, wph: e.wph }, spread, pace, masks, cells, stopped, specks }),
    report: report('print', { adds: ['print', 'spread', 'pace', 'masks', 'cells', 'specks'], wrong: stopped ? [{ what: stopped }] : [], cost: { wph: e.wph },
      figures: { spread, pace, noisePct: e.noisePct, specks }, fid: { dose: IDEA('path'), noisePct: C('litho'), wph: C('litho'), spread: C('litho'), pace: C('litho'), width: IDEA('litho'), specks: { f: 'idea', by: 'litho', fact: 'litho-dose-sweet' } } }) };
  if (!chosen) return base;
  /* a route or a resist chosen: what it adds, said beside today's figures */
  const resist = P.resist || RESIST0, route = Object.assign({}, Rt, { resist, sweet: sweetOf(resist), defects: doseDefects(e.dose, resist) });
  base.chip.route = route; base.report.adds.push('route');
  if (!stopped && !Rt.fits) base.report.wrong.push({ what: 'field' }); else if (!stopped && Rt.stitched) base.report.wrong.push({ what: 'stitch' });
  base.report.cost = { wph: e.wph, scanner: Rt.wph.used, tool: Rt.tool };
  Object.assign(base.report.figures, { masks: Rt.masks, steps: Rt.steps, days: Rt.days, defects: route.defects });
  Object.assign(base.report.fid, { masks: IDEA('litho'), steps: { f: 'figures', fact: 'litho-multi-steps' }, days: IDEA('litho'), scanner: { f: 'figures', fact: Rt.wph.measured ? 'high-na-fleet' : 'litho-na-specs' },
    tool: { f: 'figures', fact: Rt.id === 'high' ? 'high-na-price' : 'litho-na-specs' }, defects: { f: 'idea', by: 'litho', fact: 'litho-dose-sweet' } });
  return base;
}
function etch(chip) {
  const s = ETCHED(), et = { depthNm: s.depthNm, undercutNm: s.undercutNm, maskPct: s.maskPct };
  const cells = (chip.cells || []).map(x => Object.assign({}, x, { stray: Math.abs(x.jit) > STRAY })), strays = cells.filter(x => x.stray).length;
  return { chip: step(chip, 'etch', { etch: et, cells }),
    report: report('etch', { adds: ['etch', 'cells'], wrong: strays ? [{ what: 'stray', n: strays }] : [],
      figures: { spread: chip.spread, strays }, fid: { depthNm: C('etch'), undercutNm: C('etch'), maskPct: C('etch'), spread: C('litho'), strays: IDEA('litho') } }) };
}
function implantSt(chip) {
  const j = JUNCTION(), imp = { ion: j.ion, anneal: j.anneal, xjNm: j.xj, activePct: j.activePct };
  return { chip: step(chip, 'implant', { implant: imp }),
    report: report('implant', { adds: ['implant'], figures: { specks: chip.specks }, fid: { xjNm: C('dope'), activePct: C('dope'), specks: C('fabline') } }) };
}
function wires(chip) {
  const o = LANDING(), vias = chip.stopped ? 0 : chip.plan.vias, wiring = { vias, p: o.p, failed: o.p * vias };
  return { chip: step(chip, 'wires', { wiring }),
    report: report('wires', { adds: ['wiring'], wrong: wiring.failed >= 1 ? [{ what: 'via', n: Math.round(wiring.failed) }] : [],
      figures: { specks: chip.specks }, fid: { p: C('fabline'), failed: C('fabline'), specks: C('fabline') } }) };
}
/* the die the Test station finds for an area on a line with these specks and pace: the chip engine's, read by the
   carry too when it has no record (src/engines/path.js) */
export const dieAt = (area, specks, pace) => dieOf(area, specks, pace);
/* the price of a wafer at the newest processes and their density against a 5 nm line's (the dies' own: DENSITY), each
   a range with the facts it rests on; A16's density is against N2P, taken as N2's */
const N3 = 1.6, N2 = N3 * 1.15;
export const NODES = [
  { id: 'n5', usd: [16988, 16988], density: [1, 1], facts: ['wafer-price', 'logic-density-n5'] },
  { id: 'n3', usd: [18000, 20000], density: [N3, N3], facts: ['line-wafer-price', 'line-density-n3'] },
  { id: 'n2', usd: [30000, 30000], density: [N2, N2], facts: ['line-wafer-price', 'line-density-n3', 'node-n2'] },
  { id: 'a16', usd: [45000, 45000], density: [N2 * 1.07, N2 * 1.10], facts: ['line-wafer-price', 'line-density-n3', 'node-n2', 'bspdn-a16-gains'] }
];
const WAFER_MM2 = Math.PI * 150 * 150;
/* what a billion transistors cost at a process, in dollars: [least, most] (a whole 300 mm wafer at the process's
   density, its edge counted as used: the same for every process, so the ratios hold), and the facts behind it */
export function perTransistor(id) {
  const N = NODES.find(n => n.id === id); if (!N) return null;
  const per = (usd, dens) => usd / (WAFER_MM2 * DENSITY.perMm2 * dens) * 1e9;
  return { id, perBillion: [per(N.usd[0], N.density[1]), per(N.usd[1], N.density[0])], usd: N.usd.slice(), density: N.density.slice(), facts: N.facts.slice() };
}
function test(chip) {
  const A = chip.plan.area;
  if (!(A > 0)) return { chip: step(chip, 'test', { test: null }), report: report('test', { wrong: [{ what: 'noDie' }] }) };
  /* a design whose path misses its clock is made anyway, and every die fails Test for speed (GUIDE.md §7, Late). A
     route chosen at Print prices the scanner's hours by its tool and adds its steps to the wafer (#699) */
  const Rt = chip.route || null, d0 = dieAt(A, chip.specks, Rt ? chip.pace / Rt.pace * Rt.costPace : chip.pace), k = Rt ? Rt.stepsCost : 1;
  const d = Rt ? Object.assign({}, d0, { wafer: d0.wafer * k, cost: d0.cost * k }) : d0;
  const late = !!chip.plan.late && !chip.stopped, good = Array.from({ length: WAFER_DIES }, (_, i) => !late && hashOf('die' + i) < d.yield);
  const usd = d.cost * NODES[0].usd[0], perBillion = isFinite(usd) ? usd / (d.area * 100 * DENSITY.perMm2) * 1e9 : Infinity;
  const strays = (chip.cells || []).filter(x => x.stray).length, t = { area: d.area, dies: d.dies, yield: d.yield, cost: d.cost, wafer: d.wafer, good, strays, slow: late, usd, perBillion };
  return { chip: step(chip, 'test', { test: t }),
    report: report('test', { adds: ['test'], wrong: late ? [{ what: 'speed', n: WAFER_DIES }] : good.some(g => !g) ? [{ what: 'dies', n: good.filter(g => !g).length }] : [], cost: { goodDie: d.cost },
      figures: { good: good.filter(Boolean).length, yield: d.yield, cost: d.cost }, fid: { area: IDEA('bet'), dies: C('chip'), yield: C('chip'), cost: C('chip'), good: C('chip'), usd: { f: 'figures', by: 'chip', fact: 'wafer-price' }, perBillion: { f: 'figures', by: 'chip', fact: 'logic-density-n5' } } }) };
}

/* the package of n tiers (#500): the links its bonds offer between tiers, the share of their signals they carry, the heat
   a tier may carry under the limit and the heat its footprint may shed against one die under a cold plate, from the
   tiers model with your shape's tiers (the stacked shape's setting, or one die). rate: the bits a second one bond
   carries, a guess (BOND_RATE); the line itself never takes another, a what-if of the carry does (path.js ASSUMES) */
const PACKS = new Map();
export function packageOf(pack, rate = BOND_RATE) {
  const k = packOf(pack), tiers = Math.max(1, Math.round((pack && pack.tiers) || 1)), r = rate > 0 ? rate : BOND_RATE, key = k.pitch + ' ' + k.sink + ' ' + tiers + ' ' + r;
  if (!PACKS.has(key)) {
    if (PACKS.size >= 256) PACKS.clear();   /* a port asked many what-ifs: keep the cache small */
    const L = linksOf(tiers, k.pitch, r), M = most(packSetting(tiers, k.pitch, k.sink));
    PACKS.set(key, { pitch: k.pitch, sink: k.sink, tiers, links: L.perMm2, need: L.need, linked: L.share, tierW: M.tierW, shed: shedOf(tiers, k.sink) });
  }
  return Object.assign({}, PACKS.get(key));
}
function pkg(chip) {
  if (chip.stopped) return { chip: step(chip, 'pkg', { pack: null }), report: report('pkg', { wrong: [{ what: chip.stopped }] }) };
  const p = packageOf(chip.plan.pack || Object.assign({ tiers: 1 }, PACK0));
  return { chip: step(chip, 'pkg', { pack: p }),
    report: report('pkg', { adds: ['pack'], wrong: p.linked < 1 ? [{ what: 'links', n: Math.round((1 - p.linked) * 100) }] : [],
      figures: { pitch: p.pitch, links: p.links, linked: p.linked, shed: p.shed, tierW: p.tierW },
      fid: { pitch: { f: 'figures', fact: p.pitch === PITCHES[0] ? FACTS.bump : FACTS.pitch }, links: C('tiers'), linked: { f: 'idea', by: 'tiers', status: 'guess' }, shed: C('tiers'), tierW: C('tiers') } }) };
}

/* ---- the bond (#699): a named station between the wires and Test, for a design that passes through it ----
   The wafer is bonded face down to a carrier and its back thinned (backside power), or two wafers are joined (stacked
   transistors, memory over its logic, stacked chips): an anneal of 200 to 300 °C (facts.json line-bond-anneal) after
   the transistors are made, so it must stay under what the wires above them allow (fabline.js heatAfter('back')). */
export const BOND = { id: 'bond', after: 'wires', by: 'fabline', anneal: [200, 300], fact: 'line-bond-anneal' };
/* the innovations of the plan that pass through the bond */
export const throughBond = plan => { const at = innovationsAt({ station: BOND.id }).map(e => e.id); return ((plan && plan.through) || []).filter(id => at.includes(id)); };
function bond(chip) {
  const through = throughBond(chip.plan), budget = heatAfter('back'), hot = BOND.anneal[1] > budget;
  return { chip: step(chip, 'bond', { bonded: { through, anneal: BOND.anneal.slice(), budget } }),
    report: report('bond', { adds: ['bonded'], wrong: hot ? [{ what: 'heat' }] : [], figures: { anneal: BOND.anneal[1], budget },
      fid: { anneal: { f: 'figures', fact: BOND.fact }, budget: { f: 'figures', fact: 'beol-heat' } } }) };
}

/* every station that has a function, by its id (the bond's runs only when a design passes through it) */
export const STATION_FNS = { crystal, deposit, print, etch, implant: implantSt, wires, test, pkg };
export const BOND_FN = bond;

/* the line run on a chip with a care: every station with a function, in order, up to and including upTo; one
   { step, chip, report } per station */
export function runLine(chip, care, upTo) {
  const out = [];
  let c = chip;
  for (const s of STATIONS) {
    const fn = STATION_FNS[s.id];
    if (!fn) continue;
    const r = fn(c, careOf(care));
    out.push({ step: s.id, chip: r.chip, report: r.report });
    c = r.chip;
    if (s.id === upTo) break;
    if (s.id === BOND.after && throughBond(c.plan).length) {
      const b = bond(c);
      out.push({ step: BOND.id, chip: b.chip, report: b.report });
      c = b.chip;
      if (upTo === BOND.id) break;
    }
  }
  return out;
}

/* what the line hands up the stack, read from the made part: the care, the print's dose, noise, spread, wafers an
   hour and pace, the air and its specks, each with the engine behind it and its mark, and the die Test found (if
   the line reached it), and the package (if it reached Package, #500). The stack's carry reads this (src/engines/path.js),
   never the engines behind it. */
export function fabOf(made, care) {
  const at = id => (made.find(m => m.step === id) || {}).chip || {}, P = at('print'), D = at('deposit'), T = at('test'), K = at('pkg');
  const fab = {
    care: careOf(care), dose: P.print.dose, noise: P.print.noisePct, spread: P.spread, wph: P.print.wph, pace: P.pace,
    iso: D.air.iso, air: D.air.perM3, defects: P.specks != null ? P.specks : D.specks,
    fid: { spread: C('litho'), pace: C('litho'), defects: C('fabline'), density: { f: 'figures', fact: DENSITY.fact }, area: IDEA('bet'), yield: C('chip'), cost: C('chip') }
  };
  if (P.route) fab.route = P.route;
  return { fab, die: T.test || null, pack: K.pack || null };
}
