/* Tried or verified (#668, docs/ONE-WORLD.md §4, Lever): after a change, whether the limit you are up against moved and
   what it cost. A dial's position never counts as a success; only this verdict does. Pure: two carries of the path
   engine (src/engines/path.js carry) in, ids and numbers out; no DOM, no words. Written by Claude Opus 5.5 in the
   nightly build of 1 December 2026.

   The binding limit. The carry has two, and only two:
   - a wreck: R.broken is the rung that cannot work ('switch': it never turns off cleanly, so every rung above it has no
     hands and cannot be built). The hand that limits it is named 'clean';
   - the machine's pace: the only lower-of-several in the carry, pace = min(1, what its links carry, what its cooling
     sheds / the heat it makes) (path.js carryOf), so the binding term is rungs.machine.more.pack.by, 'links' or 'heat',
     or null when the machine runs at its full pace.
   So the limit is one of: the wreck at its rung, the machine's links, the machine's heat, or none. For each rung,
   limitsOf(R) says which hand limits it: null for every rung but the machine and the broken one.

   bindingOf(R)     { rung, by, pace, wall } or null: by 'clean' (a wreck, pace 0, wall null), 'links' or 'heat' (the
                    machine; wall is the limit itself: the share its links carry, or the heat a cm² its cooling sheds)
   limitsOf(R)      { <rung>: by | null }, for every rung of the carry
   BETTER           the direction that is better for each figure of MOVED (path.js): 1 higher, -1 lower. A test keeps
                    its keys MOVED's, so a new moved figure must say which way is better
   verdictOf(before, after, aim)
       limit     { before, after, change }: change is
                   'same'    the same limit, its wall within 5% (or none before and after);
                   'gone'    a limit before, none after;
                   'other'   the limit you were against gave way, another binds now;
                   'eased'   the same limit, its wall moved more than 5% out (more links, more heat shed);
                   'tighter' the same limit, its wall more than 5% in;
                   'new'     none before, one now (a wall hit, or a wreck).
                 "The limit moved" means the wall itself moved: gone, other or eased. Backing away from a wall (a lower
                 clock, so less heat to shed) raises the pace but does not move the wall: that is 'same'.
       improved  the MOVED figures that moved (by MOVED_MIN, path.js's own scale) the better way
       worse     the trade-off: the MOVED figures more than 5% worse. A chance (a gate's copies wrong) spans decades, so
                 it is judged by its direction on the stack's own scale (it moved by MOVED_MIN, clamped at "never"), and
                 carries no ratio: never print one for it
       aim       { need, was, now } when after carries the figure for this aim (after.against.need === aim), else null:
                 the carry computes it only for its own aim, and this engine does not compute it again
       assumed   true when either carry holds a what-if (carry(stack, { assume })): its verdict is a what-if too
       verdict   one of, in this order (the first that holds):
                   'met'    the aim is met after and was not before (was false, or not carried);
                   'limit'  the limit moved;
                   'moved'  a figure moved, or the limit changed without moving (new, tighter), but the limit did not;
                   'none'   no MOVED figure moved by MOVED_MIN and the same limit.
   A wrecked carry has null hands above its broken rung: those figures are skipped (movesOf does), never thrown on. */
import { RUNGS } from '../data/path.js';
import { MOVED, MOVED_MIN, movesOf } from './path.js';

export const WORSE = 0.05;
export const BETTER = { 'gate.delay': -1, 'gate.energy': -1, 'gate.fail': -1, 'chip.clock': 1, 'chip.energy': -1,
  'machine.ips': 1, 'machine.power': -1, 'mind.right': 1, 'mind.energy': -1, 'mind.aps': 1 };
export const VERDICTS = ['none', 'moved', 'limit', 'met'];
export const CHANGES = ['same', 'gone', 'other', 'eased', 'tighter', 'new'];
export const MOVED_LIMIT = ['gone', 'other', 'eased'];

export function bindingOf(R) {
  if (!R || !R.rungs) return null;
  if (R.broken) return { rung: R.broken, by: 'clean', pace: 0, wall: null };
  const pk = R.rungs.machine && R.rungs.machine.more && R.rungs.machine.more.pack;
  if (!pk || !pk.by) return null;
  return { rung: 'machine', by: pk.by, pace: pk.pace, wall: pk.by === 'links' ? pk.linked : pk.limit };
}
export function limitsOf(R) {
  const b = bindingOf(R);
  return Object.fromEntries(RUNGS.map(r => [r, b && b.rung === r ? b.by : null]));
}
const sameLimit = (a, b) => !!a && !!b && a.rung === b.rung && a.by === b.by;
function changeOf(a, b) {
  if (!a && !b) return 'same';
  if (!b) return 'gone';
  if (!a) return 'new';
  if (!sameLimit(a, b)) return 'other';
  if (!(a.wall > 0) || !(b.wall > 0)) return 'same';
  const r = b.wall / a.wall;
  return r > 1 + WORSE ? 'eased' : r < 1 - WORSE ? 'tighter' : 'same';
}
const keyOf = m => m.rung + '.' + m.field;
/* a move, as the verdict hands it on: the better-way ratio (gain) for a plain figure, none for a chance */
const told = m => ({ rung: m.rung, field: m.field, chance: m.chance, from: m.from, to: m.to, gain: m.chance ? null : (BETTER[keyOf(m)] > 0 ? m.ratio : 1 / m.ratio) });

export function verdictOf(before, after, aim) {
  if (!before || !before.rungs || !after || !after.rungs) return null;
  const lb = bindingOf(before), la = bindingOf(after), change = changeOf(lb, la);
  const moves = movesOf(before, after), moved = moves.filter(m => m.score >= MOVED_MIN);
  const better = m => (BETTER[keyOf(m)] || 0) * Math.sign(m.ratio - 1) > 0;
  const improved = moved.filter(better).map(told);
  const worse = moves.filter(m => (m.chance ? m.score >= MOVED_MIN && !better(m) && m.ratio !== 1
    : (BETTER[keyOf(m)] > 0 ? m.ratio : 1 / m.ratio) < 1 - WORSE)).map(told);
  const carried = R => !!(R.against && aim != null && R.against.need === aim);
  const A = carried(after) ? { need: aim, was: carried(before) ? !!before.against.wins : null, now: !!after.against.wins } : null;
  const verdict = A && A.now && A.was !== true ? 'met' : MOVED_LIMIT.includes(change) ? 'limit' : moved.length || change !== 'same' ? 'moved' : 'none';
  return { verdict, limit: { before: lb, after: la, change }, limits: { before: limitsOf(before), after: limitsOf(after) },
    improved, worse, aim: A, assumed: !!(before.assumed || after.assumed) };
}
/* the keys of MOVED, as BETTER names them (for the test that keeps the two one) */
export const MOVED_KEYS = MOVED.map(([r, f]) => r + '.' + f);
