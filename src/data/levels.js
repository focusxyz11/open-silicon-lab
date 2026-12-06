/* Levels × parts: the grid (docs/ONE-WORLD.md §4, #980). Data only: the five levels, the five parts every level holds,
   and for the transistor and the fab where each cell is already shown today. The Level move and the judge an idea
   climbs are src/engines/levels.js; tests/levels.test.mjs checks the grid is whole and every address is real.

   LEVELS, in the order an idea climbs them, each { id, name, goal, gives, judge }: word keys (fid.grid.* in
   src/i18n/en/atlas.json) for its name, its goal, what it gives up for it and its judge's question. Its numbers keep
   its fidelity: closed forms, rough and marked, ratios and ranges, exact with the tool and its version, how often.
   PARTS, the five parts of what a level shows: looks, concept, mechanism, model (simulation and calculation), set
   (what you set).
   CELLS[thing][level][part]: the address where that part of the thing is shown at that level today, or null where
   nothing shows it yet. A null is an open job, never a hole to fill with something near: a cell names a view only
   where that view shows that part, even when it mixes goals (docs/reviews/thread-audit-2026-12.md, "The views checked
   against the grid"). Every address is a route of src/engines/focus.js (the test reads it back). */

export const LEVELS = [
  { id: 'principle', goal: 'fid.grid.level.principle.goal', gives: 'fid.grid.level.principle.gives', judge: 'fid.grid.level.principle.judge', name: 'fid.grid.level.principle.name' },
  { id: 'intuition', goal: 'fid.grid.level.intuition.goal', gives: 'fid.grid.level.intuition.gives', judge: 'fid.grid.level.intuition.judge', name: 'fid.grid.level.intuition.name' },
  { id: 'engineering', goal: 'fid.grid.level.engineering.goal', gives: 'fid.grid.level.engineering.gives', judge: 'fid.grid.level.engineering.judge', name: 'fid.grid.level.engineering.name' },
  { id: 'exact', goal: 'fid.grid.level.exact.goal', gives: 'fid.grid.level.exact.gives', judge: 'fid.grid.level.exact.judge', name: 'fid.grid.level.exact.name' },
  { id: 'ensemble', goal: 'fid.grid.level.ensemble.goal', gives: 'fid.grid.level.ensemble.gives', judge: 'fid.grid.level.ensemble.judge', name: 'fid.grid.level.ensemble.name' }
];
export const LEVEL_IDS = LEVELS.map(l => l.id);

export const PARTS = [
  { id: 'looks', name: 'fid.grid.parts.looks' },
  { id: 'concept', name: 'fid.grid.parts.concept' },
  { id: 'mechanism', name: 'fid.grid.parts.mechanism' },
  { id: 'model', name: 'fid.grid.parts.model' },
  { id: 'set', name: 'fid.grid.parts.set' }
];
export const PART_IDS = PARTS.map(p => p.id);

/* the things seen at every level, so far: the transistor's row first (#876), then the factory's (#895) */
export const THINGS = [
  { id: 'transistor', name: 'fid.grid.thing.transistor' },
  { id: 'fab', name: 'fid.grid.thing.fab' }
];
export const THING_IDS = THINGS.map(x => x.id);

const none = () => ({ looks: null, concept: null, mechanism: null, model: null, set: null });

export const CELLS = {
  transistor: {
    /* Hold's card 01, the leak: the tenfold per 60 mV said, computed (the leak's ×) and set (the turn-on lowered). It
       draws a cross-section where Principle draws an energy hill, so its looks and its mechanism are not this cell's */
    principle: { looks: null, concept: '#/hold/leak', mechanism: null, model: '#/hold/leak', set: '#/hold/leak' },
    /* the dive's switch: the device larger than life, how the channel opens. No toy simulation with rough counts and
       no dial of voltage or length there yet */
    intuition: { looks: '#/dive/switch', concept: '#/dive/switch', mechanism: '#/dive/switch', model: null, set: null },
    /* Invent a transistor (#329): the device beside its curves, the switch engine, material, shape, way and voltage */
    engineering: { looks: '#/do/transistor', concept: '#/do/transistor', mechanism: '#/do/transistor', model: '#/do/transistor', set: '#/do/transistor' },
    /* none yet: a real process kit in a real tool (SkyWater 130 nm in ngspice, #876, #879) */
    exact: none(),
    /* the stack's switch rung as made: a chip's copies drawn (twelve fins), inside an Engineering view; no spread,
       wear or seeded copies computed yet */
    ensemble: { looks: '#/stack/make/switch', concept: null, mechanism: null, model: null, set: null }
  },
  fab: {
    /* none yet: a wafer round one loop of steps, yield to the power of the steps */
    principle: none(),
    /* the line (lit 3D that also wants to be a real bay), and inside the scanner: light through a mask */
    intuition: { looks: '#/line/print', concept: null, mechanism: '#/dive/scanner/made', model: null, set: null },
    /* a station of your chip's line (#512, #513): the dose and the spread computed by the station engine, the dose set
       at Print. The line as stations and queues, its bottleneck a wall, is not drawn yet */
    engineering: { looks: null, concept: null, mechanism: null, model: '#/fab/print', set: '#/fab/print' },
    /* none yet: a real bay as built, judged by someone who works in a fab */
    exact: none(),
    /* none yet: fabs around the world, a new fab ramping up over years */
    ensemble: none()
  }
};

/* what the visitor is doing opens one cell (docs/ONE-WORLD.md §4, "By situation"); 'stopped' opens the concept of the
   level whose judge said no (src/engines/levels.js levelBySituation) */
export const SITUATIONS = {
  challenge: { level: 'engineering', part: 'model' },
  why: { level: 'principle', part: 'concept' },
  show: { level: 'intuition', part: 'mechanism' },
  check: { level: 'exact', part: 'model' },
  all: { level: 'ensemble', part: 'model' },
  stopped: { level: null, part: 'concept' }
};
