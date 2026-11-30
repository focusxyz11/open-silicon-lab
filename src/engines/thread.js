/* The lab's ghost run, played (#615, docs/ONE-WORLD.md §5): the next link of the lab's own chain (THREAD,
   src/data/thread.js) computed from where your stack is, never scripted. Pure: no DOM, no words. Written by Claude Opus
   5.5 in the nightly build of 30 November 2026; the conditions were tests/thread.test.mjs's own (#577), moved here so the
   stack (src/v2/stack/view.js) and the tests read one rule.

   holdsOn(c, R, Rb)   one expectation of a link on a carry R, Rb the carry before the link (src/data/thread.js says the
                       forms: a carry condition as RISES writes them, near, fell, rose)
   risenOn(R)          the questions risen on a carry, each 'q@rung', as src/engines/frame.js stackLenses reads RISES
   applied(stack, d)   a stack with one change, { fine, value } or { gene, value }
   targetOf(id)        the stack the lab's chain stands on after that link, followed from the lab's example
   stepOf(stack, L)    what taking a link changes on YOUR stack: its own change, and for a link that branches (from),
                       every setting the chain moves put back where the branch point has it, so the link stands on the
                       same ground as in the chain. Only the settings the chain moves are touched: what else you changed
                       stays yours. { changes: [{ fine | gene, value, was }], base, to }: base your stack with the branch
                       put back (your stack itself for a link that does not branch), to the stack once taken
   nextLink(stack, taken)  the first link, in THREAD order, not yet taken (ids), that changes something on your stack and
                       whose every expectation holds on your carry once taken (against the carry of its base). Null when
                       none still applies. What a link raises is never decided here: RISES does that on the carry */
import { THREAD, START, TOL } from '../data/thread.js';
import { carry, stackOf, fineOf, recipeOf, aimOf, X0 } from './path.js';
import { TODAY } from './arch.js';
import { RISES } from '../data/frame.js';
import { whenOf } from './frame.js';

export { THREAD, START };
const pick = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
/* the value a condition reads on a carry: a hand of a rung, or a figure under its more */
export const valueOf = (R, c) => { if (c.hand) { const [r, f] = c.hand.split('.'); return pick(R, 'rungs.' + r + '.hands.' + f); } const [r, ...p] = c.more.split('.'); return pick(R, ['rungs', r, 'more'].concat(p).join('.')); };
const within = (v, want, tol) => Number.isFinite(v) && Math.abs(v - want) <= tol * Math.abs(want);
export function holdsOn(c, R, Rb) {
  const tol = c.tol ?? TOL;
  if ('near' in c) return within(valueOf(R, c), c.near, tol);
  if ('fell' in c || 'rose' in c) { const a = valueOf(Rb, c), b = valueOf(R, c); if (!(Math.abs(a) > 0)) return false; const share = 'fell' in c ? (a - b) / a : (b - a) / a; return within(share, 'fell' in c ? c.fell : c.rose, tol); }
  return whenOf(c, R, X0);
}
/* the wreck's rule: on a wrecked stack only the matter and the wreck speak */
export const risenOn = R => new Set(RISES.filter(x => !(R.broken && x.rung !== 'atom' && !(x.when && x.when.broken)) && whenOf(x.when, R, X0)).map(x => x.q + '@' + x.rung));
export function applied(st, d) {
  const g = recipeOf(st), F = fineOf(st);
  return d.gene ? stackOf(Object.assign({}, g, { [d.gene]: d.value }), F, aimOf(st)) : stackOf(g, Object.assign({}, F, { [d.fine]: d.value }), aimOf(st));
}
const valIn = (st, d) => (d.gene ? recipeOf(st)[d.gene] : fineOf(st)[d.fine]);
const same = (a, b) => String(a) === String(b);
/* the stacks the chain stands on, link by link, from the lab's example */
const START_ST = stackOf(TODAY, START.fine), AT = { start: START_ST };
{ let prev = START_ST; for (const L of THREAD) { prev = AT[L.id] = applied(L.from ? AT[L.from] : prev, L.do); } }
export const targetOf = id => AT[id] || null;
/* the settings the chain moves, each { fine } or { gene } */
const MOVES = []; for (const L of THREAD) { const k = L.do.gene ? 'gene' : 'fine'; if (!MOVES.some(m => m[k] === L.do[k])) MOVES.push({ [k]: L.do[k] }); }
export function stepOf(st, L) {
  let base = st;
  if (L.from) { const at = AT[L.from]; for (const m of MOVES) { const want = valIn(at, m); if (!same(valIn(base, m), want)) base = applied(base, Object.assign({ value: want }, m)); } }
  const to = applied(base, L.do), changes = [];
  for (const m of MOVES) { const was = valIn(st, m), now = valIn(to, m); if (!same(was, now)) changes.push(Object.assign({ value: now, was }, m)); }
  return { changes, base, to };
}
export function nextLink(st, taken = []) {
  const done = new Set(taken);
  for (const L of THREAD) {
    if (done.has(L.id)) continue;
    const s = stepOf(st, L); if (!s.changes.length) continue;
    const R = carry(s.to), Rb = carry(s.base);
    if (L.expect.every(c => holdsOn(c, R, Rb))) return Object.assign({ link: L }, s);
  }
  return null;
}
