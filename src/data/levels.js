/* Levels × parts: the grid (docs/ONE-WORLD.md §4, #980). Data only: the five levels, the five parts every level holds,
   and for the transistor, the fab and the flagship's three machines where each cell is already shown today. The Level move and the judge an idea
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

/* the things seen at every level, so far: the transistor's row first (#876), then the factory's (#895), the dive's
   gate, block and chip, whose Intuition is the dive and whose Engineering is Your stack's rung (#877), and the atom's
   (#1020), whose Ensemble, as the block's, is parts acting together */
export const THINGS = [
  { id: 'transistor', name: 'fid.grid.thing.transistor' },
  { id: 'fab', name: 'fid.grid.thing.fab' },
  { id: 'gate', name: 'fid.grid.thing.gate' },
  { id: 'block', name: 'fid.grid.thing.block' },
  { id: 'chip', name: 'fid.grid.thing.chip' },
  { id: 'atom', name: 'fid.grid.thing.atom' },
  /* the flagship's machines (#1187 decisions 2 and 3, #1201): the three machines of the event spec (src/engines/spec.js),
     one row each, the only new rows the grid takes; today's computer, the core, is the bar at every level */
  { id: 'core', name: 'fid.grid.thing.core' },
  { id: 'snn', name: 'fid.grid.thing.snn' },
  { id: 'cim', name: 'fid.grid.thing.cim' }
];
/* the rows of the flagship's machines, drawn by the level view's machines (src/v2/levels/machines.js) */
export const MACHINE_THINGS = ['core', 'snn', 'cim'];
export const THING_IDS = THINGS.map(x => x.id);

const none = () => ({ looks: null, concept: null, mechanism: null, model: null, set: null });
const all = a => ({ looks: a, concept: a, mechanism: a, model: a, set: a });
/* a level the level view's own address draws, every part (#/level/<thing>/<level>/<part>) */
const lv = (thing, level) => Object.fromEntries(['looks', 'concept', 'mechanism', 'model', 'set'].map(p => [p, '#/level/' + thing + '/' + level + '/' + p]));
/* a level of the chip as the dive and Your stack show it (#877): Intuition is the dive (the picture larger than life, a
   lens's toy model with rough figures marked ~ and its control); Engineering is Your stack's rung (the carry's figures,
   in direction and ratio, your recipe set). The other levels draw none of it yet */
const rung = r => ({ principle: none(), intuition: all('#/dive/' + r), engineering: all('#/stack/' + r), exact: none(), ensemble: none() });
/* a level of the dive that parts acting together draws many at a time (#849, #1020; the chip's cores, #1061): its Ensemble is #/together/<level>,
   every part (the parts at one moment, its looks; the question and the lead, its concept; the local rule drawn, its
   mechanism; the fan of histories and how often, its model; the four dials, what you set) */
const together = r => Object.assign(rung(r), { ensemble: all('#/together/' + r) });

export const CELLS = {
  transistor: {
    /* the level view (#876, #/level/transistor/principle/<part>): an energy hill, no chip; the barrier the gate lowers,
       electrons with heat hopping over, tenfold current for every ~60 mV as a closed form, the gate's voltage and the
       temperature set. Hold's card 01 (the leak) draws a cross-section near it: Principle's neighbour (NEAR) */
    principle: { looks: '#/level/transistor/principle/looks', concept: '#/level/transistor/principle/concept', mechanism: '#/level/transistor/principle/mechanism', model: '#/level/transistor/principle/model', set: '#/level/transistor/principle/set' },
    /* the dive's switch: the device larger than life, how the channel opens; its model and what you set are the level
       view's toy (#1009, src/engines/levelmodel.js intuition): the hill the gate and the drain share, rough figures
       marked ~, the voltage and the channel's length set */
    intuition: { looks: '#/dive/switch', concept: '#/dive/switch', mechanism: '#/dive/switch', model: '#/level/transistor/intuition/model', set: '#/level/transistor/intuition/set' },
    /* Invent a transistor (#329): the device beside its curves, the switch engine, material, shape, way and voltage */
    engineering: { looks: '#/do/transistor', concept: '#/do/transistor', mechanism: '#/do/transistor', model: '#/do/transistor', set: '#/do/transistor' },
    /* the level view: SkyWater's 130 nm kit run ahead in ngspice 42 (ngspice does not run here: looked up, and said
       so), width, length, corner and temperature set */
    exact: { looks: '#/level/transistor/exact/looks', concept: '#/level/transistor/exact/concept', mechanism: '#/level/transistor/exact/mechanism', model: '#/level/transistor/exact/model', set: '#/level/transistor/exact/set' },
    /* the level view: a chip's worth of seeded copies, the worst deciding, spread and wear over years. The stack's
       switch rung as made also draws a chip's copies (twelve fins), inside an Engineering view: Ensemble's neighbour */
    ensemble: { looks: '#/level/transistor/ensemble/looks', concept: '#/level/transistor/ensemble/concept', mechanism: '#/level/transistor/ensemble/mechanism', model: '#/level/transistor/ensemble/model', set: '#/level/transistor/ensemble/set' }
  },
  fab: {
    /* the factory at its levels (#895, #/level/fab/<level>/<part>, src/v2/fab5/view.js): Principle, no factory, a wafer
       round one loop of ten steps, yield each step's to the power of the steps (src/engines/fabloop.js) */
    principle: lv('fab', 'principle'),
    /* inside the machine that prints, larger than life: light through a mask, shrunk onto the resist, then the etch;
       rough figures marked ~. Today's line (a lit 3D bay that also wants to be a real one) and the scanner's own dive
       are its neighbours (NEAR) */
    intuition: lv('fab', 'intuition'),
    /* the line as stations and queues, its bottleneck a wall, the days a layer takes against how full it runs
       (src/engines/fab.js). A station of your chip's line (#/fab/<step>: the dose and the spread) is its neighbour */
    engineering: lv('fab', 'engineering'),
    /* a real line's figures as sourced, nothing computed, and what it cannot claim; waiting for the look of someone
       who works in a fab */
    exact: lv('fab', 'exact'),
    /* fabs around the world and a new fab over years, counted over many cases made of sourced figures, never one
       history (src/engines/fabworld.js) */
    ensemble: lv('fab', 'ensemble')
  },
  /* the flagship's machines at their levels (#1201, src/v2/levels/machines.js, src/engines/speclevels.js): Principle the
     closed form of a tick's energy; Intuition one event larger than life; Engineering the spec harness, the same run
     for all three; Exact the core's ALU slice as Yosys checked it; Ensemble a chip's worth of copies. The spiking
     neurons and compute in memory have no real tool yet: their Exact is the frontier, an open job, never a guess */
  core: { principle: lv('core', 'principle'), intuition: lv('core', 'intuition'), engineering: lv('core', 'engineering'), exact: lv('core', 'exact'), ensemble: lv('core', 'ensemble') },
  snn: { principle: lv('snn', 'principle'), intuition: lv('snn', 'intuition'), engineering: lv('snn', 'engineering'), exact: none(), ensemble: lv('snn', 'ensemble') },
  cim: { principle: lv('cim', 'principle'), intuition: lv('cim', 'intuition'), engineering: lv('cim', 'engineering'), exact: none(), ensemble: lv('cim', 'ensemble') },
  gate: together('gate'),
  block: together('block'),
  chip: together('chip'),
  atom: together('atom')
};
/* the thing of the grid a level of the dive shows (a depth of src/data/weave.js): where a lens's rough figure finds its
   exact one, one Level move away (src/v2/lenspaint.js) */
export const THING_AT = { switch: 'transistor', gate: 'gate', block: 'block', chip: 'chip', atom: 'atom' };

/* a view near a level, that shows the same thing in another goal's way (it mixes goals, so it is no cell of its
   own): reached from that level, never by the Level move. Hold's card 01 (the leak) draws a cross-section beside
   Principle's closed form; the stack's switch rung as made draws a chip's copies inside an Engineering view. Your
   stack's rungs that are no cell (#1007): the switch rung as used and as designed (the carry's figures for your
   switch, beside the challenge that is the transistor's Engineering), and a rung of the grid turned to a face along the
   chip's life (as designed, as made: the rung's making, beside the rung as used). Parts acting together at the switch
   (#1022, p-bits sampling from noise) is near the transistor's Ensemble, which stays the level view's copies of one
   switch: p-bits are switches acting together in another way. The strip stands on them too, the
   level they are near ringed, never lit (src/v2/levelstrip.js) */
const faces = r => ['#/stack/design/' + r, '#/stack/make/' + r];
export const NEAR = {
  transistor: { principle: ['#/hold/leak'], engineering: ['#/stack/switch', '#/stack/design/switch'], ensemble: ['#/stack/make/switch', '#/together/switch'] },
  fab: { intuition: ['#/line/print', '#/dive/scanner/made'], engineering: ['#/fab/print'] },
  gate: { engineering: faces('gate') },
  block: { engineering: faces('block') },
  chip: { engineering: faces('chip') },
  atom: { engineering: faces('atom') }
};

/* the view that draws the cells no other view draws yet: #/level/<thing>/<level>/<part> (src/v2/glue/levels.js) */
export const levelAddress = (thing, level, part) => '#/level/' + thing + '/' + level + '/' + part;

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
