/* The Level move, and the judge an idea climbs (docs/ONE-WORLD.md §4, #980). Pure logic, no DOM; the grid itself is
   src/data/levels.js, tests in tests/levels.test.mjs.

   cellOf(thing, level, part)       the cell { thing, level, part, address }: address is where it is shown today, null
                                    where nothing shows it yet (open: true). Null for a thing, level or part not in the grid
   moveLevel({thing, level, part}, to)
                                    hold a part, change the level: the same thing and the same part at level `to`,
                                    never another thing. Null when `to` is not a level or the cell held is not in the grid
   levelBySituation(situation, verdicts)
                                    what the visitor is doing opens one cell: 'challenge' Engineering's model, 'why'
                                    Principle's concept, 'show' Intuition's mechanism, 'check' Exact's model, 'all'
                                    Ensemble's model; 'stopped' the concept of the level whose judge said no (climb)
   climb(verdicts)                  the judge an idea climbs, level by level: verdicts[level] is true (it passed), false
                                    (the judge said no) or missing (no judge yet: no real tool). It stops at the first
                                    level that is not passed:
                                      { at, verdict: 'no', passed }    at is the level whose judge said no;
                                      { at, verdict: 'open', next, passed }
                                                                       at is the last level passed (null if none), next
                                                                       the step with no judge yet: the frontier, an open
                                                                       job. An idea with no real tool stops honestly at
                                                                       Engineering;
                                      { at: 'ensemble', verdict: 'yes', passed }  every judge agreed.
   Today's thing (the silicon transistor, today's chip) is the bar at every step, already cleared: the verdicts are
   the engines' (a dial's position never counts, #668), and this only reads them in order. */
import { LEVEL_IDS, PART_IDS, CELLS, SITUATIONS } from '../data/levels.js';

export const isLevel = l => LEVEL_IDS.includes(l);
export const isPart = p => PART_IDS.includes(p);

export function cellOf(thing, level, part) {
  const row = Object.prototype.hasOwnProperty.call(CELLS, thing) ? CELLS[thing] : null;
  if (!row || !isLevel(level) || !isPart(part)) return null;
  const address = row[level][part] || null;
  return { thing, level, part, address, open: address == null };
}

export function moveLevel(held, to) {
  const h = held || {};
  if (!isLevel(to) || !cellOf(h.thing, h.level, h.part)) return null;
  return cellOf(h.thing, to, h.part);
}

export function climb(verdicts) {
  const v = verdicts || {}, passed = [];
  for (const level of LEVEL_IDS) {
    const said = v[level];
    if (said === false) return { at: level, verdict: 'no', passed };
    if (said !== true) return { at: passed.length ? passed[passed.length - 1] : null, verdict: 'open', next: level, passed };
    passed.push(level);
  }
  return { at: LEVEL_IDS[LEVEL_IDS.length - 1], verdict: 'yes', passed };
}

export function levelBySituation(situation, verdicts) {
  const S = Object.prototype.hasOwnProperty.call(SITUATIONS, situation) ? SITUATIONS[situation] : null;
  if (!S) return null;
  if (situation !== 'stopped') return { level: S.level, part: S.part };
  const c = climb(verdicts);
  return c.verdict === 'no' ? { level: c.at, part: S.part } : null;
}
