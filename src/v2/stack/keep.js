/* Your stack as this browser keeps it (osl-stack, src/v2/stack/view.js), read and changed from outside the stack view:
   the studio's Arrange sets the recipe's shape and where it computes (#507), and the stack, the field and the record
   read the same keeping when they next open. A gene changed is what the stack itself does (view.js setGene): before
   any growth, a new start in the new recipe; after, a fork that keeps what carries over. Pure logic over storage. */
import * as A from '../../engines/arch.js';
import * as SW from '../../engines/switch.js';
import { stackOf } from '../../engines/path.js';
import { EXAMPLE } from '../../data/path.js';

export const KEY = 'osl-stack';
const read = store => { try { const k = JSON.parse(store.getItem(KEY) || 'null'); if (k && k.A && A.isKey(A.keyOf(k.A.g))) return k; } catch (e) { /* a fresh start */ } return null; };
/* the stack kept, or the lab's example */
export function stackKept(store) { const k = read(store); return k ? stackOf(k.A.g, k.F, k.aim) : stackOf(); }
/* the recipe kept */
export const recipeKept = store => { const k = read(store); return k ? A.normal(k.A.g) : Object.assign({}, A.TODAY); };
/* set one gene of the recipe kept; returns the recipe after */
export function keepGene(store, gene, option) {
  if (!A.GENES.includes(gene) || !(A.CARRY[gene] && A.CARRY[gene][option])) return recipeKept(store);
  const k = read(store) || { F: Object.assign({}, EXAMPLE), aim: 'any', A: A.start(A.TODAY, {}), T: A.treeOf(A.TODAY), focus: [], stones: {}, first: {} };
  if (k.A.g[gene] === option) return A.normal(k.A.g);
  const g2 = Object.assign({}, k.A.g, { [gene]: option }), yr = k.A.year;
  if (!yr) { k.A = A.start(g2, k.stones || {}); k.T = A.treeStart(k.T || A.treeOf(k.A.g), g2); }
  else { k.A = A.forkOf(k.A, gene, option); k.T = A.treeFork(k.T || A.treeOf(g2), g2, yr); }
  k.focus = A.novelty(k.A.g) ? A.suggest(k.A, 'archniche').dirs.slice() : [];
  try { store.setItem(KEY, JSON.stringify(k)); } catch (e) { /* not kept */ }
  return A.normal(k.A.g);
}

/* set one fine setting of the stack kept (the line's care at its stations, #513): what the stack view's setFine does */
export function keepFine(store, key, value) {
  const k = read(store) || { F: Object.assign({}, EXAMPLE), aim: 'any', A: A.start(A.TODAY, {}), T: A.treeOf(A.TODAY), focus: [], stones: {}, first: {} };
  k.F = Object.assign({}, EXAMPLE, k.F || {}, { [key]: value });
  try { store.setItem(KEY, JSON.stringify(k)); } catch (e) { /* not kept */ }
  return stackOf(k.A.g, k.F, k.aim);
}

/* your switch (#611): the switch invented at the switch level (src/v2/labs/switch.js) made your chip's switch, in the one
   record. One write of the stack's own fine settings for it (the material, its shape, how it switches, and an invented
   material's dials), so the carry above takes its voltage, energy and speed from it (src/engines/path.js carry); going
   back to silicon is keeping SW.START. The switch it replaced is kept beside it (swFrom), so the stack can say what moved
   most when it next opens; the stack's own save drops it. Returns the stack after */
export const switchOfFine = F => SW.normal({ mat: (F || {}).mat, shape: (F || {}).shape, mech: (F || {}).mech, own: (F || {}).own });
export function keepSwitch(store, spec) {
  const k = read(store) || { F: Object.assign({}, EXAMPLE), aim: 'any', A: A.start(A.TODAY, {}), T: A.treeOf(A.TODAY), focus: [], stones: {}, first: {} };
  const s = SW.normal(spec), F = Object.assign({}, EXAMPLE, k.F || {}), was = SW.specKey(switchOfFine(F));
  Object.assign(F, { mat: s.mat, shape: s.shape, mech: s.mech }); if (s.mat === 'own') F.own = Object.assign({}, s.own); else delete F.own;
  k.F = F; if (was !== SW.specKey(s)) k.swFrom = k.swFrom || was;
  try { store.setItem(KEY, JSON.stringify(k)); } catch (e) { /* not kept */ }
  return stackOf(k.A.g, k.F, k.aim);
}
/* the switch your stack is made of, as a short word (SW.specKey; today's silicon fin when nothing is kept) */
export const switchKept = store => { const k = read(store); return SW.specKey(switchOfFine(Object.assign({}, EXAMPLE, k ? k.F : {}))); };
