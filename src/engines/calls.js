/* Predict, then reveal (#852, docs/ONE-WORLD.md §5): your call on what a change does to the energy of your stack, rung by
   rung, set before the engine shows it, and what the engine says, side by side. The gap is the lesson: nothing is scored
   right or wrong, no points, no rank. Pure: ids and numbers, no DOM, no words. Written by Claude Opus 5.5 in the nightly
   build of 7 December 2026.

   CALLED       the rungs whose energy Your stack shows, from the figures what moved most compares (src/engines/path.js
                MOVED: the gate's energy, the chip's for an instruction, the mind's for an answer), bottom up
   SPAN         how far a call reaches either way, in decades (1: from a tenth to ten times)
   callFrom(g)  a call made sound: { rung: ratio } for every rung of CALLED, each held within SPAN (1, no change, where
                none is given)
   revealOf(Ra, Rb)  what the engine says each energy did between two carries: { rung: ratio } (movesOf), null for a rung
                a carry has no figure for (a wrecked stack)
   gapOf(guess, ratio)  the gap, in decades, signed: log10(guess / ratio), above 0 when you called more energy left than
                the engine found
   callOf(g, Ra, Rb)  the call beside the engine: { rungs: [{ rung, guess, ratio, gap }], most, top, yours, same } with
                most the rung whose energy moved most (the engine's), top every rung that moved as far within TIE (a
                voltage moves the gate's and the chip's energy alike), yours the rung you called to move most, same
                whether yours is among top; null when no energy moved at all (nothing to reveal)
   keptOf(c, change, at)  one call as your record keeps it (src/engines/chiprecord.js, the optional calls): numbers and
                ids only; normalCalls(list) the calls kept, sound and the newest KEEP of them */
import { MOVED, MOVED_MIN, movesOf } from './path.js';

export const CALLED = MOVED.filter(([, f]) => f === 'energy').map(([r]) => r);
export const SPAN = 1, KEEP = 20, TIE = 0.01;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const round = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

export function callFrom(g) {
  const out = {};
  for (const r of CALLED) { const v = g && +g[r]; out[r] = v > 0 && Number.isFinite(v) ? clamp(v, 10 ** -SPAN, 10 ** SPAN) : 1; }
  return out;
}
export function revealOf(Ra, Rb) {
  const M = movesOf(Ra, Rb), out = {};
  for (const r of CALLED) { const m = M.find(x => x.rung === r && x.field === 'energy'); out[r] = m ? m.ratio : null; }
  return out;
}
export const gapOf = (guess, ratio) => (guess > 0 && ratio > 0 ? Math.log10(guess / ratio) : null);
/* the rung that moved most by a set of ratios (how far, in decades either way); null when none moved */
const mostOf = rs => { let best = null, far = MOVED_MIN; for (const r of CALLED) { const d = rs[r] > 0 ? Math.abs(Math.log10(rs[r])) : 0; if (d >= far) { best = r; far = d; } } return best; };
export function callOf(g, Ra, Rb) {
  if (!Ra || !Rb) return null;
  const guess = callFrom(g), ratio = revealOf(Ra, Rb), most = mostOf(ratio);
  if (!most) return null;
  const rungs = CALLED.filter(r => ratio[r] > 0).map(r => ({ rung: r, guess: guess[r], ratio: ratio[r], gap: gapOf(guess[r], ratio[r]) }));
  const far = r => Math.abs(Math.log10(ratio[r])), top = rungs.map(x => x.rung).filter(r => far(most) - far(r) <= TIE), yours = mostOf(guess);
  return { rungs, most, top, yours, same: top.includes(yours) };
}

/* ---- as your record keeps them ---- */
const okVal = v => (typeof v === 'number' && Number.isFinite(v)) || typeof v === 'string' || typeof v === 'boolean';
export function keptOf(c, change, at) {
  if (!c || !Array.isArray(c.rungs)) return null;
  const ch = {};
  for (const [k, v] of Object.entries(change || {})) if (/^[\w:]+$/.test(k) && Array.isArray(v) && v.length === 2 && v.every(okVal)) ch[k] = v.slice();
  return { at: typeof at === 'string' ? at.slice(0, 32) : null, change: ch, guess: Object.fromEntries(c.rungs.map(x => [x.rung, round(x.guess)])), ratio: Object.fromEntries(c.rungs.map(x => [x.rung, round(x.ratio, 6)])), most: c.most, yours: c.yours };
}
export function normalCalls(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const k of list) {
    if (!k || typeof k !== 'object' || !k.guess || !k.ratio) continue;
    const rungs = CALLED.filter(r => +k.guess[r] > 0 && +k.ratio[r] > 0).map(r => ({ rung: r, guess: callFrom(k.guess)[r], ratio: +k.ratio[r] }));
    if (!rungs.length) continue;
    const c = keptOf({ rungs, most: CALLED.includes(k.most) ? k.most : null, yours: CALLED.includes(k.yours) ? k.yours : null }, k.change, k.at);
    out.push(c);
  }
  return out.slice(-KEEP);
}
