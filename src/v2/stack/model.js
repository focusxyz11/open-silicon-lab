/* Your stack, what the view reads (docs/PATH.md, step 4). Ported from the prototype by Claude Fable 5.2
   (docs/prototypes/stack/src/model.js), written for the lab by Claude Opus 5.5 in the nightly build. No model of its own:
   the carry is the lab's path engine (src/engines/path.js carry, stackOf), the lab's ghost run its thread engine (G,
   src/engines/thread.js nextLink, #615), the growth, the needs, the agents' forks and
   the family tree the architecture engine (src/engines/arch.js), the switch the switch engine. Here only:
   - see(R): what each rung shows of the carry, as words and figures ([label, value, bad]), its way, its mark;
   - marksOf(R, lensesAt): where the core questions bite on your stack: the lenses that live at each rung, weighed by the
     carry (src/engines/frame.js stackLenses; at most three shown: stackMarks), with what each says there;
   - the sheet of every recipe (RECIPES, BLOCK, POT), the population (the built recipes, the attempts kept in the
     community's ledger, grown again by the engine, and yours: src/engines/population.js) and its census on the sheet.
   No words are written here: every one is t('…'), in src/i18n/en/stack.json (sk.*) or an area the lab already has. */
import * as A from '../../engines/arch.js';
import * as SW from '../../engines/switch.js';
import * as P from '../../engines/path.js';
import * as F from '../../engines/population.js';
import * as G from '../../engines/thread.js';
import { stackLenses, stackMarks } from '../../engines/frame.js';
import { RUNGS, EXAMPLE } from '../../data/path.js';
import { t, fmtNum } from '../../core/i18n.js';
export { A, SW, P, F, G };

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* the rung's name: the dive's own word for its level (depth.<id>.name); the machine, two levels of the dive, its own */
export const rungName = r => (r === 'machine' ? t('sk.machine') : t('depth.' + r + '.name'));
/* the direction of growth each rung is polished in (arch.js DIRS): its front edge is inked as far as that has come */
export const RUNG_DIR = { atom: 'making', switch: 'device', gate: 'device', block: 'errors', chip: 'tools', machine: 'memory', mind: 'tools' };
/* where each gene's bracket stands beside the stack, as indices from the bottom: the rungs it chooses, the place it is set
   from (src/data/path.js GENE_RUNGS; where it computes also sets the machine's memory) */
export const GENE_AT = { carrier: [0, 2], where: [3, 3], told: [4, 4], shape: [5, 5] };
export const GENE_OF = { atom: 'carrier', switch: 'carrier', gate: 'carrier', block: 'where', chip: 'told', machine: 'shape' };

/* ---------- numbers as words ---------- */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).split('').map(c => SUP[+c] || (c === '-' ? '⁻' : c)).join('');
export function fmtX(x) { return !isFinite(x) ? '—' : x >= 100 ? fmtNum(Math.round(x)) : x >= 10 ? x.toFixed(1) : x >= 0.1 ? x.toFixed(2) : x >= 0.01 ? x.toFixed(3) : '10' + sup(Math.round(Math.log10(x))); }
export const times = x => '×' + fmtX(x);
export function fmtT(s) { const ps = s * 1e12; return ps < 1000 ? ps.toFixed(ps < 10 ? 1 : 0) + ' ps' : ps < 1e6 ? (ps / 1000).toFixed(ps < 1e4 ? 2 : 1) + ' ns' : ps < 1e9 ? (ps / 1e6).toFixed(1) + ' µs' : (ps / 1e9).toFixed(1) + ' ms'; }
export function fmtE(J) { for (const [k, n] of [[1, 'J'], [1e-3, 'mJ'], [1e-6, 'µJ'], [1e-9, 'nJ'], [1e-12, 'pJ'], [1e-15, 'fJ'], [1e-18, 'aJ']]) if (J >= k) { const v = J / k; return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + n; } return J.toExponential(1) + ' J'; }
export function fmtF(hz) { return hz >= 1e9 ? (hz / 1e9).toFixed(2) + ' GHz' : hz >= 1e6 ? (hz / 1e6).toFixed(0) + ' MHz' : hz >= 1e3 ? (hz / 1e3).toFixed(0) + ' kHz' : hz.toFixed(0) + ' Hz'; }
export const fmtN = n => (n >= 1 ? fmtNum(n, { notation: 'compact', maximumFractionDigits: 1 }) : n.toPrecision(2));
export function fmtP(W) { return W >= 1000 ? (W / 1000).toFixed(1) + ' kW' : W >= 1 ? W.toFixed(1) + ' W' : W >= 1e-3 ? (W * 1e3).toFixed(W < 0.01 ? 2 : 0) + ' mW' : (W * 1e6).toFixed(W < 1e-5 ? 2 : 0) + ' µW'; }
export function oneIn(p) { if (!(p > 0) || p < 1e-18) return t('sk.num.never'); if (p >= 0.4) return t('sk.num.half'); if (p > 0.01) return t('sk.num.oneIn', { n: Math.round(1 / p) }); return t('sk.num.oneIn', { n: '10' + sup(Math.round(-Math.log10(p))) }); }
export const pct = m => (m >= 0.995 ? '100%' : m >= 0.1 ? Math.round(m * 100) + '%' : m >= 0.01 ? (m * 100).toFixed(1) + '%' : (m * 100).toFixed(2) + '%');
const mob = v => fmtNum(Math.round(v)) + ' cm²/Vs';

/* ---------- the carry, through the lab's engine ---------- */
/* assume: guesses held as a what-if (#825, src/v2/stack/guess.js), never kept */
export const carry = (F, g, aim, assume) => P.carry(P.stackOf(g, F, aim), assume ? { assume } : undefined);
export const X0 = P.X0;
/* the mind's heartbeat (docs/ONE-WORLD.md §5, #575), from the carry alone: answers a second set its pace (a picture of
   them, not a clock: from 30 beats a minute at a thousand answers a second to 90 at a million), how often it is right
   its shape (clean at the lab's example, 0 at one in ten, a guess); under one answer in five right it is a wreck and
   beats no more. Its pitch is the chip's clock. Today's computer beats beside it, a ghost: beatOf(X0) */
const RIGHT0 = X0.rungs.mind.hands.right;
export function beatOf(R) {
  const m = R.rungs.mind.hands, c = R.rungs.chip.hands;
  if (!m || !c) return { bpm: 0, clean: 0, wreck: true, falters: true, pitch: 0, right: 0, aps: 0 };
  const bpm = 30 + 60 * clamp(Math.log10(Math.max(m.aps, 1) / 1e3) / 3, 0, 1), clean = clamp((m.right - 0.1) / (RIGHT0 - 0.1), 0, 1);
  return { bpm, clean, wreck: m.right < 0.2, falters: clean < 0.9, pitch: 52 + 40 * clamp(Math.log10(Math.max(c.clock, 1) / 1e6) / 3.5, 0, 1), right: m.right, aps: m.aps };
}
/* the breaks open on a stack: the rungs where copies go wrong, from the gate up (a gate's copies, the block's sums, the
   chip's instructions, the mind's answers), at most three, each a crack on its rung. A wrong copy climbs from the first.
   Below them the switch (#611): a known material the line's hottest step after it goes in would melt (src/engines/switch.js
   survives, fabline.js heatAfter). An invented material never cracks here: nobody has made it, so it stays a guess (its
   grain), never a factory's */
const WRONG = { gate: h => h.fail, block: h => h.aluWrong, chip: h => h.wrong, mind: h => 1 - h.right / RIGHT0 };
export const meltsOf = R => { const s = R.rungs.switch; return !!(s && s.hands && s.hands.survives === false && !String((s.more || {}).spec || '').startsWith('own')); };
export function cracksOf(R, most = 3) {
  const out = meltsOf(R) ? ['switch'] : [];
  for (const r of ['gate', 'block', 'chip', 'mind']) { const h = R.rungs[r] && R.rungs[r].hands; if (h && WRONG[r](h) > (r === 'mind' ? 0.1 : 1e-12)) out.push(r); }
  return out.slice(0, most);
}
const optName = (k, o) => t('ar.opt.' + k + '.' + o);
/* what a fork's trait does, as figures: less energy, exact answers, jobs it takes, bears faults, adapts */
const traitFigs = e => ['energy', 'exact', 'flex', 'rugged', 'adapt'].filter(k => e[k] != null).map(k => [t('ar.tr.' + k), times(e[k]), e[k] < 0.5 && k !== 'energy']);
/* what each rung shows: { fig: { rung: [[label, value, bad]] }, way: { rung: words }, fid: { rung: { f, by, status? } }, dead } */
export function see(R) {
  const g = R.recipe, F = R.fine, fig = {}, way = {}, fid = {}, charge = !A.isFork('carrier', g.carrier), r = R.rungs;
  for (const k of RUNGS) fid[k] = r[k].fid;
  const passed = k => r[k].passed && !r[k].hands;
  if (charge) {
    const M = SW.MATERIALS.find(m => m.id === F.mat) || SW.ownOf(F.own || {}), h = r.atom.hands;
    fig.atom = [[t('sk.f.gap'), h.gap.toFixed(2) + ' eV', h.gap < 0.3], [t('sk.f.electrons'), mob(h.electrons)], [t('sk.f.holes'), h.holes ? mob(h.holes) : t('sk.f.none'), !h.holes]];
    way.atom = t(M.own ? 'sw.mat.own' : 'sw.mat.' + M.id);
    const s = r.switch.hands, spec = SW.normal({ mat: F.mat, shape: F.shape, mech: F.mech, own: F.own });
    way.switch = t('sw.shape.' + spec.shape) + ' · ' + F.V.toFixed(2) + ' V';
    if (R.broken) fig.switch = [[t('sk.f.turnsOff'), t('sk.f.never'), true], [t('sk.f.swing'), s.swing.toFixed(0) + ' mV'], [t('sk.f.vmin'), '—', true]];
    else {
      const G = r.gate.hands, speed = (P.T0 * 1e-12 * P.LIB[F.lib].delay) / G.delay;
      fig.switch = [[t('sk.f.vmin'), s.vmin.toFixed(2) + ' V', F.V < s.vmin], [t('sk.f.swing'), s.swing.toFixed(0) + ' mV'], meltsOf(R) ? [t('sk.f.melts'), t('sk.f.meltsAt', { c: r.atom.hands && SW.materialOf(F.mat) ? SW.materialOf(F.mat).melt : '' }), true] : [t('sk.f.speed'), times(speed), speed < 1 / 3]];
      fig.gate = [[t('sk.f.delay'), fmtT(G.delay)], [t('sk.f.energy'), fmtE(G.energy)], [t('sk.f.wrong'), oneIn(G.fail), G.fail > 1e-12]];
      way.gate = t('sk.lib.' + F.lib);
    }
  } else {
    const fk = 'sk.fork.' + g.carrier, kn = A.KNOWN.find(k => k.g.carrier === g.carrier), eC = A.forkEnergy('carrier', g.carrier, R.aim);
    fig.atom = traitFigs(A.EFFECT.carrier[g.carrier]).slice(0, 3); way.atom = t(fk + '.atom');
    fig.switch = passed('switch') ? [[t('sk.f.passed'), '']] : [[t('sk.f.built'), kn ? t('ar.st.' + kn.status) : '—'], [t('sk.f.engine'), t('sk.f.notYet')], [t('sk.f.onceLess'), times(eC)]];
    way.switch = passed('switch') ? t('sk.tag.passed') : t(fk + '.switch');
    if (passed('gate')) { fig.gate = [[t('sk.f.passed'), '']]; way.gate = t('sk.tag.passed'); }
    else { const G = r.gate.hands, ex = A.EFFECT.carrier[g.carrier].exact || 1; fig.gate = [[t('sk.f.delay'), fmtT(G.delay)], [t('sk.f.energy'), fmtE(G.energy)], [t('ar.tr.exact'), times(ex), ex < 0.5]]; way.gate = t(fk + '.gate'); }
  }
  if (R.broken) { for (const k of RUNGS.slice(2)) { fig[k] = [[t('sk.tag.cannot'), '', true]]; way[k] = ''; } return { fig, way, fid, dead: RUNGS.indexOf(R.broken) }; }
  const B = r.block, K = r.chip, Mh = r.machine.hands, Mi = r.mind.hands;
  if (passed('block')) { fig.block = [[t('sk.f.passed'), '']]; way.block = t('sk.tag.passed'); }
  else { const h = B.hands, m = B.more;
    fig.block = [[t('sk.f.alu'), fmtT(h.aluDelay)], [t('sk.f.wrongOps'), oneIn(h.aluWrong), h.aluWrong > 1e-9], [t('sk.f.read', { p: Math.round(100 * h.wireShare) }), fmtT(h.readDelay), h.wireShare > 0.2]];
    way.block = t('sk.adder.' + m.sums.adder) + (m.sums.vote ? ' · ' + t('sk.vote.1') : '') + ' · ' + t('sk.f.regsN', { n: m.memory.regs }); }
  const kh = K.hands, prog = !!A.CARRY.told[g.told].stages;
  fig.chip = [[t('sk.f.clock'), fmtF(kh.clock)], [t('sk.f.perInstr'), fmtE(kh.energy)], [t('sk.f.wrongInstr'), oneIn(kh.wrong), kh.wrong > 1e-9]];
  /* what a billion of its transistors cost, as used too (#824): the Test station's figure the carry keeps with the die
     (more.die.perBillion), so a print route chosen at the gate is seen where the chip is used */
  const die = K.more && K.more.die;
  if (die && Number.isFinite(die.perBillion)) fig.chip.push([t('sk.ff.perBillion'), fmtNum(die.perBillion, { style: 'currency', currency: 'USD', maximumFractionDigits: die.perBillion < 10 ? 2 : 0 })]);
  way.chip = K.passed ? t('sk.tag.passed') : prog ? t('sk.stages.' + (K.more.core ? K.more.core.stages : 1)) : optName('told', g.told);
  fig.machine = [[t('sk.f.ips'), fmtN(Mh.ips)], [t('sk.f.power'), fmtP(Mh.power)], [t('sk.f.moving'), Math.round(100 * Mh.moveShare) + '%', Mh.moveShare > 0.6]];
  way.machine = t('sk.unit.' + g.shape, { n: fmtNum(r.machine.more.units) });
  fig.mind = [[t('sk.f.right'), (Mi.right * 100).toFixed(1) + '%', Mi.right < 0.9], [t('sk.f.perAnswer'), fmtE(Mi.energy)], [t('sk.f.aps'), fmtN(Mi.aps)]];
  way.mind = F.format && F.format !== 'int' ? t('sk.fmt.' + F.format) : t('sk.f.bitsN', { n: F.bits });
  return { fig, way, fid, dead: 9 };
}
/* a switch that spends less than silicon and could be made: a stepping stone for the devices (arch.js KEPT_SWITCH) */
export function stoneOf(F, g) { if (A.isFork('carrier', g.carrier)) return false; const fm = SW.forMachines({ mat: F.mat, shape: F.shape, mech: F.mech, own: F.own }); return fm.makeable && fm.energy < 1 - 1e-9; }

/* ---------- where the core questions bite ----------
   The questions met on your stack are the lenses that live at each rung, weighed by what you built there
   (src/engines/frame.js stackLenses, from src/data/frame.js RUNG_LENS and RISES); marksOf(R, lensesAt) gives every rung's,
   strongest first, each { id, rung, w, say, level, here, at }: here what it says at this rung of your stack (words, when
   a carry condition raised it, else null), at where its mark stands on the plate's plan (900 across, 200 deep). */
const AT = { dig: [820, 150], digFork: [560, 150], physicsFork: [640, 150], perfectOff: [760, 150], physicsNew: [690, 150], physicsLow: [690, 150], moore: [300, 150], perfect: [520, 150], vnVote: [700, 160], vn: [700, 160],
  sutton: [820, 160], geoMem: [300, 150], trust: [560, 160], lineFixed: [700, 160], lineLearns: [700, 160], line5: [700, 160], geo: [680, 150], eff: [330, 160], copyLive: [420, 160], copyErr: [420, 160], copyBits: [420, 160] };
/* a question that lives at a rung but has not risen stands along the plate's back, in the order it lives there */
const SPOT = [400, 610, 820, 250, 700, 520];
function hereOf(say, R) {
  if (!say) return null;
  const g = R.recipe, F = R.fine, r = R.rungs, h = k => (r[k] && r[k].hands) || {};
  const args = { dig: () => ({ eg: h('atom').gap.toFixed(2) }), digFork: () => ({ what: optName('carrier', g.carrier).toLowerCase() }), physicsLow: () => ({ v: h('switch').vmin.toFixed(2) }),
    perfect: () => ({ v: F.V.toFixed(2), p: oneIn(h('gate').fail) }), vn: () => ({ p: oneIn(h('block').aluWrong) }), geoMem: () => ({ n: F.regs, p: Math.round(100 * h('block').wireShare) }),
    trust: () => ({ n: Math.round(h('chip').gates / 1000) }), geo: () => ({ p: Math.round(100 * h('machine').moveShare) }), eff: () => ({ x: fmtX(X0.rungs.mind.hands.energy / h('mind').energy) }) }[say];
  return t('sk.here.' + say, args ? args() : {});
}
export function marksOf(R, lensesAt) {
  const by = stackLenses(lensesAt, R, X0);
  for (const r of RUNGS) by[r].forEach((m, k) => { m.here = hereOf(m.say, R); m.at = AT[m.say] || [SPOT[k % SPOT.length], 150]; });
  return by;
}
export { stackMarks };

/* ---------- every recipe, and where it stands on the sheet: needs across, genes away from today up ---------- */
const mask = g => A.GENES.reduce((s, k, i) => s + (g[k] !== A.TODAY[k] ? 1 << i : 0), 0), ord = g => A.GENES.map(k => A.OPTIONS[k].indexOf(g[k])).join('');
export const RECIPES = A.allRecipes().map(g => ({ g, key: A.keyOf(g), d: A.novelty(g), known: A.knownOf(g) }))
  .sort((a, b) => a.d - b.d || mask(a.g) - mask(b.g) || (ord(a.g) < ord(b.g) ? -1 : 1));
RECIPES.forEach((r, i) => { r.i = i; });
export const RIDX = new Map(RECIPES.map(r => [r.key, r.i]));
export const BLOCK = [0, 1, 2, 3, 4].map(d => RECIPES.filter(r => r.d === d).map(r => r.i));
RECIPES.forEach(r => { r.slot = BLOCK[r.d].indexOf(r.i); });
export const NEEDS = A.NEEDS;
export const POT = NEEDS.map(n => RECIPES.map(r => A.potentialOf(r.g, n)));
export const CAN = NEEDS.map((n, ni) => POT[ni].filter(p => p > 0).length);
export const CELLCAN = NEEDS.map((n, ni) => [0, 1, 2, 3, 4].map(d => RECIPES.filter(r => r.d === d && POT[ni][r.i] > 0).length));
export const fxOf = (k, o) => { const e = A.EFFECT[k][o] || {}; return ['energy', 'flex', 'exact', 'rugged', 'adapt'].filter(x => e[x] != null).map(x => t('ar.tr.' + x) + ' ' + times(e[x])).join(' · '); };
export const bestNeed = g => { let b = 0, bi = -1; NEEDS.forEach((n, i) => { const p = A.potentialOf(g, n); if (p > b) { b = p; bi = i; } }); return bi; };
/* a recipe's name: its landmarks' if anyone has built it (several may share it, #495), else its forks from today's */
export function recipeName(g) { const L = A.landmarksOf(g); if (L.length) return L.map(k => t('ar.known.' + k.id)).join(' · '); return A.GENES.filter(x => g[x] !== A.TODAY[x]).map(x => optName(x, g[x])).join(' · ') || t('sk.recipe.today'); }

/* ---------- the population: the population engine's (src/engines/population.js), on the sheet's order ----------
   the built recipes, every attempt kept in the community's ledger (grown again by the engine) and yours. The lab runs no
   agent: agents' sweeps arrive as ledger entries through the open port */
export const population = entries => F.population(entries);
/* the census on the sheet: P[need][recipe index] is who stands on that plot, champ[need][genes away] its niche's champion */
export function census(POP, mine) {
  const c = F.census(mine ? POP.concat([mine]) : POP), P = NEEDS.map(() => new Array(RECIPES.length).fill(null));
  c.at.forEach((m, ni) => m.forEach((e, key) => { P[ni][RIDX.get(key)] = e; }));
  const champ = c.champ.map(row => row.map(x => (x ? Object.assign({ ri: RIDX.get(x.key) }, x) : null)));
  return { P, champ, tried: c.tried, wins: c.wins };
}
export { EXAMPLE, RUNGS };
