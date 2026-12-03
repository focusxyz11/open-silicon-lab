/* Your turn on the main thread (#850, docs/ONE-WORLD.md §5): the furthest of the seven turns (TURNS, src/data/turns.js)
   that the state of your machine reaches. Read, never followed: no path, no lock, nothing kept. Pure: no DOM, no words.
   Written by Claude Opus 5.5 in the evening build of 3 December 2026.

   turnOf(stack, ledger, opts)  the id of the furthest turn whose condition holds. stack: your stack (src/engines/path.js
                       stackOf), or null before Hold's wall (then shrink); ledger: the community's entries (settled, or
                       any record with an arch history: src/engines/population.js ledgerAttempts reads them), for the
                       field; opts: { grown, R } grown, a state of src/engines/arch.js grown in your stack's recipe (as
                       againstToday takes it; one in another recipe is not yours and is left out), R your stack's carry
                       if it is already computed
   turnsOf(stack, ledger, opts)  every turn's id whose condition holds, in TURNS order (for a view and the tests)
   holdsTurn(c, ctx)   one condition on a context { stack, R, sc, field }, the forms src/data/turns.js says */
import { TURNS } from '../data/turns.js';
import { carry, recipeOf, X0 } from './path.js';
import * as A from './arch.js';
import { population, census } from './population.js';
import { whenOf } from './frame.js';

export { TURNS };

/* the stack's figures against today's computer, need by need: on the state grown in its recipe, else a new start */
function scoreFor(stack, grown) {
  const g = recipeOf(stack), st = grown && grown.g && A.keyOf(A.normal(grown.g)) === A.keyOf(g) ? grown : A.start(g);
  return { g, sc: A.scoreOf(st) };
}
/* does it stand above the niche's champion for a need it wins (an empty niche has none to beat) */
function aboveField(ctx) {
  const d = A.novelty(ctx.g), cen = ctx.field();
  return A.NEEDS.some((n, ni) => { const s = ctx.sc[n], c = cen.champ[ni][d]; return s.wins && (!c || s.now > c.now); });
}
export function holdsTurn(c, ctx) {
  if (!c) return true;
  if (c.all) return c.all.every(x => holdsTurn(x, ctx));
  if (c.any) return c.any.some(x => holdsTurn(x, ctx));
  if (c.stack) return !!ctx.stack;
  if (!ctx.stack) return false;
  if (c.against) { const s = ctx.sc[c.against]; if (!s) return false; return 'under' in c ? s.now < c.under : 'over' in c ? s.now > c.over : false; }
  if (c.wins) return A.NEEDS.some(n => ctx.sc[n].wins);
  if (c.field) return c.field === 'best' && aboveField(ctx);
  return whenOf(c, ctx.R(), X0);
}
function contextOf(stack, ledger, opts = {}) {
  if (!stack) return { stack: null };
  let R = opts.R || null, cen = null;
  const { g, sc } = scoreFor(stack, opts.grown);
  return { stack, g, sc, R: () => R || (R = carry(stack)), field: () => cen || (cen = census(population(ledger))) };
}
export function turnsOf(stack, ledger = [], opts) {
  const ctx = contextOf(stack, ledger, opts);
  return TURNS.filter(T => holdsTurn(T.when, ctx)).map(T => T.id);
}
export function turnOf(stack, ledger = [], opts) {
  const on = turnsOf(stack, ledger, opts);
  return on[on.length - 1];
}
