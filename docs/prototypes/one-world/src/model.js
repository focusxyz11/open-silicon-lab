/* The prototype's model: nothing here computes a figure of its own. Every number comes from the lab's engines, run on
   your stack (src/engines/path.js carry, the switch engine under it, the line's stations for the care), and the questions
   rise by the lab's own carry conditions (src/data/frame.js RISES, read by src/engines/frame.js whenOf). The one
   exception is marked: whatIf() swaps a guess the engine leans on (path.js HEAT_LIMIT) to ask what if, with the engine's
   own pace rule, and its answer never enters your chip. The port would give the engine that guess as a parameter. */
import { carry, stackOf, X0, Irel, HEAT_LIMIT } from '../../../../src/engines/path.js';
import { TODAY } from '../../../../src/engines/arch.js';
import { RUNGS, FACE_OF, EXAMPLE, V_RANGE, CHOICES } from '../../../../src/data/path.js';
import { RISES } from '../../../../src/data/frame.js';
import { whenOf } from '../../../../src/engines/frame.js';
import FACTS from '../../../../src/data/facts.json';
import { STR, lab } from './strings.js';

export { RUNGS, FACE_OF, EXAMPLE, V_RANGE, CHOICES, X0, HEAT_LIMIT, Irel };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* your stack: today's recipe with your voltage and your line's care */
export const carryAt = (V, care) => carry(stackOf(TODAY, { V, care }));
export const factOf = id => (FACTS.facts || []).find(f => f.id === id) || null;

/* ---- numbers, in plain words ---- */
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
export function oneIn(p) {
  if (!(p > 0) || p < 1e-18) return lab('sk.num.never');
  if (p >= 0.4) return lab('sk.num.half');
  if (p > 0.01) return lab('sk.num.oneIn', { n: Math.round(1 / p) });
  return lab('sk.num.oneIn', { n: '10' + sup(Math.round(-Math.log10(p))) });
}
export function fmtT(s) { const ps = s * 1e12; return ps < 1000 ? ps.toFixed(ps < 10 ? 1 : 0) + ' ps' : ps < 1e6 ? (ps / 1000).toFixed(ps < 1e4 ? 2 : 1) + ' ns' : (ps / 1e6).toFixed(1) + ' µs'; }
export function fmtE(J) { for (const [k, n] of [[1e-3, 'mJ'], [1e-6, 'µJ'], [1e-9, 'nJ'], [1e-12, 'pJ'], [1e-15, 'fJ'], [1e-18, 'aJ']]) if (J >= k) { const v = J / k; return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' ' + n; } return J.toExponential(1) + ' J'; }
export function fmtF(hz) { return hz >= 1e9 ? (hz / 1e9).toFixed(2) + ' GHz' : hz >= 1e6 ? (hz / 1e6).toFixed(0) + ' MHz' : (hz / 1e3).toFixed(0) + ' kHz'; }
export function fmtN(n) { return n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : n >= 1e4 ? Math.round(n / 1e3) + ' thousand' : Math.round(n).toLocaleString('en'); }
export const pct = x => Math.round(100 * x) + '%';

/* ---- what each rung shows on itself: [value, words, bad?] ---- */
const S_LIMIT = () => HEAT_LIMIT;
export function figsOf(R, rung, aps, paceOf) {
  const h = k => (R.rungs[k] && R.rungs[k].hands) || null, F = R.fine;
  if (rung === 'atom') { const a = h('atom'); return [[a.gap.toFixed(2) + ' eV', STR.f.gap]]; }
  if (rung === 'switch') { const s = h('switch'); return [[s.vmin.toFixed(2) + ' V', STR.f.vmin, F.V < s.vmin], [F.V.toFixed(2) + ' V', STR.f.you, F.V < s.vmin]]; }
  if (rung === 'gate') { const g = h('gate'); return [[fmtT(g.delay), STR.f.delay], [fmtE(g.energy), STR.f.energy], [oneIn(g.fail), STR.f.wrong, g.fail > 1e-12]]; }
  if (rung === 'block') { const b = h('block'); return [[fmtT(b.aluDelay), STR.f.add], [oneIn(b.aluWrong), STR.f.sums, b.aluWrong > 1e-12]]; }
  if (rung === 'chip') { const c = h('chip'); return [[fmtF(c.clock), STR.f.clock], [oneIn(c.wrong), STR.f.instrWrong, c.wrong > 1e-12]]; }
  if (rung === 'machine') { const m = h('machine'), pk = R.rungs.machine.more.pack, pace = paceOf ?? (pk ? pk.pace : 1), ips = paceOf != null && pk && pk.pace > 0 ? m.ips * paceOf / pk.pace : m.ips;
    return [[fmtN(ips), STR.f.ips], [pct(m.moveShare), STR.f.moving], [Math.round(m.heat) + ' W/cm²', STR.f.heat, m.heat > S_LIMIT(paceOf)], pace < 0.999 ? [pct(pace), STR.f.pace, true] : null].filter(Boolean); }
  if (rung === 'mind') { const m = h('mind'); return [[pct(m.right), STR.f.right, m.right < 0.9], [fmtN(aps ?? m.aps), STR.f.aps], [fmtE(m.energy), STR.f.perAnswer]]; }
  return [];
}

/* ---- the questions that rise on your stack: the lab's carry conditions, at most three, strongest first ---- */
const pick = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
/* where each stands on its plate's plan (900 across, 150 deep) */
export const MARK_AT = { dig: [700, 44], perfectOff: [700, 44], physicsLow: [400, 138], moore: [400, 138], perfect: [700, 40], vn: [590, 18], vnVote: [590, 18], geoMem: [590, 18], geo: [600, 28], copyErr: [600, 44], copyBits: [600, 44], trust: [560, 26], eff: [620, 110] };
export function risen(R) {
  const best = {};
  for (const x of RISES) {
    if (R.broken && x.rung !== 'atom' && !(x.when && x.when.broken)) continue;
    if (!whenOf(x.when, R, X0)) continue;
    const v = x.up ? pick(R, 'rungs.' + x.up.hand.replace('.', '.hands.')) : null;
    const w = x.w + (v == null ? 0 : x.up.log ? x.up.log * Math.log10(v + 1e-30) : x.up.x * v);
    if (!best[x.q] || w > best[x.q].w) best[x.q] = { id: x.q, rung: x.rung, say: x.say, w };
  }
  return Object.values(best).sort((a, b) => b.w - a.w).slice(0, 3);
}
/* what a question says here, with your stack's numbers (the words are the stack's own, sk.here.*) */
export function hereOf(say, R) {
  const h = k => R.rungs[k].hands, F = R.fine;
  const args = { dig: () => ({ eg: h('atom').gap.toFixed(2) }), physicsLow: () => ({ v: h('switch').vmin.toFixed(2) }), perfect: () => ({ v: F.V.toFixed(2), p: oneIn(h('gate').fail) }),
    vn: () => ({ p: oneIn(h('block').aluWrong) }), geoMem: () => ({ n: F.regs, p: Math.round(100 * h('block').wireShare) }), geo: () => ({ p: Math.round(100 * h('machine').moveShare) }),
    trust: () => ({ n: Math.round(h('chip').gates / 1000) }) }[say];
  return lab('sk.here.' + say, args ? args() : {});
}
/* the core question itself, and its short name */
export const QTEXT = { perfect: 'field.perfect.q' };
export const questionOf = id => lab(QTEXT[id] || 'home.q.' + id);
export const shortOf = id => lab('frame.q.' + id);

/* ---- the curves the panels draw, sampled from the engines ---- */
const VS = Array.from({ length: 61 }, (_, i) => 0.22 + i * 0.004);
export function failCurve(care) { return VS.map(V => [V, carryAt(V, care).rungs.gate.hands.fail]); }
export function rightCurve(care) { return VS.map(V => [V, carryAt(V, care).rungs.mind.hands.right]); }

/* ---- what-if: a guess swapped (the one exception named in the header). The engine's pace rule (path.js: the machine
   runs at the lower of what its links carry and what its package sheds over what it makes), with another heat limit */
export function whatIf(R, limit) {
  const m = R.rungs.machine, pk = m.more.pack, mind = R.rungs.mind;
  if (!m.hands || !pk) return null;
  const pace = Math.min(1, pk.linked, limit * pk.shed / m.hands.heat), ips = pk.full * pace;
  return { pace, ips, aps: ips / mind.more.instructions };
}

/* ---- the vital sign: the mind's three figures as a heartbeat ---- */
export function beatOf(R, aps) {
  const m = R.rungs.mind.hands, c = R.rungs.chip.hands, a = aps ?? m.aps;
  const bpm = 30 + 60 * clamp(Math.log10(Math.max(a, 1) / 1e3) / 3, 0, 1);
  const clean = clamp((m.right - 0.1) / (0.972 - 0.1), 0, 1);
  return { bpm, clean, wreck: m.right < 0.2, pitch: 52 + 40 * clamp(Math.log10(c.clock / 1e6) / 3.5, 0, 1), right: m.right };
}

/* ---- what moved most after a change: the largest ratios between two carries ---- */
const KEYS = [['gate', 'energy', 'energy'], ['gate', 'fail', 'wrong', true], ['chip', 'clock', 'clock'], ['machine', 'heat', 'heat'],
  ['mind', 'aps', 'aps'], ['mind', 'energy', 'perAnswer'], ['mind', 'right', 'right']];
export function moved(Ra, Rb) {
  const out = [];
  for (const [rung, k, word, log] of KEYS) {
    const a = Ra.rungs[rung].hands && Ra.rungs[rung].hands[k], b = Rb.rungs[rung].hands && Rb.rungs[rung].hands[k];
    if (!(a > 0) || !(b > 0)) continue;
    const lr = log ? (Math.log10(Math.max(b, 1e-18)) - Math.log10(Math.max(a, 1e-18))) / 6 : Math.log10(b / a);
    if (Math.abs(lr) < 0.004) continue;
    const r = b / a;
    const text = log ? (r > 1 ? '↑' : '↓') : r >= 2 ? '↑ ×' + (r < 10 ? r.toFixed(1) : fmtN(Math.round(r))) : (r > 1 ? '↑ ' : '↓ ') + Math.round(Math.abs(r - 1) * 100) + '%';
    out.push({ rung, k, score: Math.abs(lr), text, word: STR.f[word] });
  }
  return out.sort((x, y) => y.score - x.score);
}
