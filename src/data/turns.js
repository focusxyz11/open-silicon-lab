/* The main thread's seven turns (#850, docs/ONE-WORLD.md §5): one higher concept each, in the three acts, decided by the
   owner on 3 December 2026. Data only, no words (a view gives them later); written by Claude Opus 5.5 in the evening
   build of 3 December 2026. Your turn is read from the state of your machine, never followed: like RISES
   (src/data/frame.js) it is computed, not a path or a lock, and every turn opens on a working default.

   TURNS, in the thread's order. Each is
     id     its name
     act    the act of docs/ONE-WORLD.md §5 it belongs to: hold, stack, field
     kind   story (told: watched, not played), ends (the story's last turn, where your machine starts) or challenge
     by     what plays it, by ids the lab already has: hold, a part of the first page (src/data/hold.js PARTS); fronts,
            its walls (src/data/hold.js FRONTS); challenges, ids of LAB_CHALLENGES (src/data/labs/index.js); engines,
            files of src/engines/ (a test keeps every id real)
     q      the core questions it usually raises (QUESTIONS in src/data/frame.js), at most three
     when   the condition that says your machine has reached it, read by src/engines/turns.js turnOf on your stack, its
            carry (src/engines/path.js carry) and the field. null: always (the floor). A condition is one of:
              a carry condition as RISES writes them, read by whenOf (src/engines/frame.js): { gene }, { fine },
                { hand }, { more }, { passed }, { margin }, { broken }, { all }, { any }
              { stack: true }              there is a stack at all: you are past Hold's wall
              { against, under | over }    the stack's figure for that need against today's computer (src/engines/arch.js
                                           scoreOf now: today's computer is 1), as src/engines/path.js againstToday
                                           reads it: on the state grown in its recipe, else a new start
              { wins: true }               that figure wins some need (now at least today's)
              { field: 'best' }            for a need it wins, it stands above that niche's champion (the need at its
                                           distance from today, src/engines/population.js census) on the field of the
                                           current season
     why    the refinements of the condition proposed in #850, each checked against the engines (an id per note; the
            words, if a view ever shows them, are its own)

   The refinements, turn by turn (checked against the engines on 3 December 2026):
     shrink   the floor: no stack yet, you are watching Hold's fifty years
     walls    proposed: past the wall with nothing changed. Built: a stack at all, read before any later turn, so a stack
              that is still the lab's example (today's recipe, src/engines/arch.js TODAY, with the fine settings of
              EXAMPLE in src/data/path.js) stays here. turnOf(null) is shrink: before the wall there is no stack
    moving    proposed: a fine setting differs from the lab's example. Built as proposed, for every fine setting of
              EXAMPLE (FINE_OF in src/data/path.js), compared on the carry's own settings (normalFine: a voltage out of
              range is held to it, a choice the lab has not got falls back to the example's), so a setting that changes
              nothing the carry reads changes no turn
    fork      proposed: a gene, a tier or an innovation differs from today's recipe. Built: a gene away from TODAY; the
              switch invented (its material, shape or way of switching: Invent a transistor, the leak front); a memory
              tier on the logic (tier); or a fine setting at a value one of the innovations takes as its choice
              (src/data/inventions.js ENTRIES, choice). A memory tier's device (cell) is left out of the innovations: it
              counts only on a tier, and the tier already forks. Today's example values (a cold plate, copper, power
              from the front, one exposure, today's resist, 9 µm bonds) never fork
    worse     proposed: that fork's verdict is worse than today's on the general measure. Built: a gene away from today
              and the stack's figure for any program (need any, the general measure of src/engines/arch.js NEEDS) under
              today's. A fork by the fine settings alone (an invented switch, a tier, an innovation) keeps today's recipe,
              which the architecture engine scores level with today's computer by definition (scoreOf), so it never
              reaches worse: the general measure judges recipes, and only a recipe away from today is behind on polish.
              A recipe that cannot do the need at all (now 0) is worse too
    niche     proposed: it beats today's on one spec. Built: its figure wins some need (now at least today's, the
              architecture engine's own wins). Read on the state grown in its recipe when one is given (Grow an
              architecture), else on a new start, where only a few built recipes win already (their built boost). The
              spec engine's one-spec comparison (src/engines/spec.js compare, #667) is played at this turn but not read
              by it: it compares implementations of one spec, not your stack
    front     proposed: it beats the field's best in the ledger's current season. Built: for a need it wins, it stands
              above that niche's champion on the field (src/engines/population.js population: the built recipes and the
              current season's attempts kept in the ledger, ledgerAttempts) at the same distance from today. Equal to a
              built recipe is not above it. A niche nobody stands on yet has no champion, and winning there counts: you
              are first where nobody has been, which the ledger credits too (firstIn)

   THREAD_NOT: the turns the lab's ghost run (src/data/thread.js) does not reach, and why. The ghost starts on the lab's
   example and moves the voltage and the line's care only, so it reaches walls at its start and moving at every link. */
import { EXAMPLE } from './path.js';
import { ENTRIES } from './inventions.js';
import { TODAY, GENES } from '../engines/arch.js';

/* a fine setting away from the lab's example, for each one it has */
const MOVED = { any: Object.keys(EXAMPLE).map(fine => ({ fine, not: EXAMPLE[fine] })) };
/* a recipe away from today's computer */
const GENE_FORK = { any: GENES.map(gene => ({ gene, not: TODAY[gene] })) };
/* the switch invented: Invent a transistor's three dials (src/engines/switch.js) */
const SWITCH_FORK = ['mat', 'shape', 'mech'].map(fine => ({ fine, not: EXAMPLE[fine] }));
/* the innovations: a fine setting at a value an innovation takes, not the example's (a memory tier's cell only counts on
   a tier, which forks already) */
const INNOVATIONS = ENTRIES.filter(e => e.choice && e.choice.fine !== 'cell' && String(e.choice.value) !== String(EXAMPLE[e.choice.fine]))
  .map(e => ({ fine: e.choice.fine, is: e.choice.value }));

export const ACTS = ['hold', 'stack', 'field'];
export const KINDS = ['story', 'ends', 'challenge'];

export const TURNS = [
  { id: 'shrink', act: 'hold', kind: 'story', by: { hold: ['years'] }, q: ['moore', 'sutton'], when: null, why: ['floor'] },
  { id: 'walls', act: 'hold', kind: 'ends', by: { hold: ['walls'], fronts: ['leak', 'distance', 'power', 'price'] }, q: ['moore', 'geo', 'physics'],
    when: { stack: true }, why: ['stackAtAll'] },
  { id: 'moving', act: 'stack', kind: 'challenge', by: { fronts: ['power', 'distance'] }, q: ['geo', 'eff'],
    when: MOVED, why: ['everyFine'] },
  { id: 'fork', act: 'stack', kind: 'challenge', by: { fronts: ['leak'], challenges: ['transistor', 'tiers'] }, q: ['physics', 'dig', 'perfect'],
    when: { any: [GENE_FORK, ...SWITCH_FORK, { fine: 'tier', not: EXAMPLE.tier }, ...INNOVATIONS] }, why: ['switchTierInnovation', 'noCell'] },
  { id: 'worse', act: 'field', kind: 'challenge', by: { fronts: ['price'], challenges: ['archniche', 'archspread'] }, q: ['sutton', 'line'],
    when: { all: [GENE_FORK, { against: 'any', under: 1 }] }, why: ['recipeOnly', 'cannotIsWorse'] },
  { id: 'niche', act: 'field', kind: 'challenge', by: { engines: ['spec', 'arch'] }, q: ['line', 'body'],
    when: { wins: true }, why: ['grownOrStart', 'specNotRead'] },
  { id: 'front', act: 'field', kind: 'challenge', by: { engines: ['population', 'ledger'] }, q: ['human', 'nat', 'trust'],
    when: { all: [{ wins: true }, { field: 'best' }] }, why: ['builtCount', 'emptyNiche'] }
];

/* front leads back to fork: the open front is where the community's attempts start new forks */
export const BACK = { front: 'fork' };

/* the turns the ghost run does not reach: shrink, because it starts past the wall, on a stack; the four after moving,
   because its links change only fine settings that fork nothing (the voltage, the line's care) */
export const THREAD_NOT = { shrink: 'startsOnStack', fork: 'fineOnly', worse: 'fineOnly', niche: 'fineOnly', front: 'fineOnly' };
