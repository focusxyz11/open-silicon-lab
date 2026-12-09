/* The factory's bay, one scene for the island and for the factory row's Exact level (#1219; docs/SYSTEM.md §4, "The fab,
   at every level"). Pure, no DOM; tests in tests/fabbay.test.mjs; built in 3D by src/v2/fabbay.js, which both the
   island's factory (src/v2/map3d.js) and Exact's bay (src/v2/fab5/bay3d.js) call, so the two are one scene.

   TOOLS            the six tools of the loop in the order a wafer meets them: along the far row, then back along the
                    near one, each [id, slot along the bay (-1, 0, 1), row (-1 far, 1 near)]; every tool's front, its
                    load port, faces the aisle between the rows
   RAIL, CARRIERS   the overhead track: one loop over the aisle, past every load port, and the carriers riding it
   ISLAND           the island's own measures of the bay (its diorama units): where the slots and rows stand
   SOURCED          every size and count Exact's bay reads from a fact of src/data/facts.json (the facts of #1220), each
                    with its fact; tests/fabbay.test.mjs reads each number back in its fact's words
   MARKED           what no source gave (the comment on #1220): drawn as plain blocks marked ~, never a detailed guess,
                    each with the fact that says it is missing (or none); metres
   bayOf(way)       what Exact's bay draws for a way of making (src/engines/fabway.js): today's bay, and where a real
                    line runs your way, your way's (Rapidus's one wafer at a time on a free ceiling grid, a claim;
                    Minimal Fab's row of small tools with no clean room); a way with no real line shows today's bay and
                    says which choice has none (fabway.js unrealOf, Exact's frontier). Every block it gives carries its size
                    in metres and where that size comes from (a SOURCED key, or '~') */
import { wayOf, unrealOf, REAL_LOT } from './fabway.js';
import { WAFERS } from './fab.js';

export const TOOLS = [['clean', -1, -1], ['deposit', 0, -1], ['print', 1, -1], ['etch', 1, 1], ['implant', 0, 1], ['wires', -1, 1]];
/* the loop of the track over the aisle, in slots along (x) and across (z: -1 over the far row's load ports, 1 over the
   near row's): out along the far side of the aisle, round the end, back along the near side */
export const RAIL = [[-1.375, -1], [1.375, -1], [1.525, 0], [1.375, 1], [-1.375, 1], [-1.525, 0]];
export const CARRIERS = 7;
/* the island's measures (its diorama units): a slot's step along the bay, a row's from the aisle's middle, the track's
   height and its line over the load ports */
export const ISLAND = { slot: 8, row: 4.3, rail: 5.6, port: 2 };

/* a foot, in metres: a unit, not a size */
const FT = 0.3048;
export const SOURCED = {
  foup: { mm: [426, 355, 338], wafers: 25, fact: 'foup' },
  minimal: { mm: [294, 450, 1440], waferMm: 12.5, fact: 'minimal-fab-tool' },
  levels: { n: 4, ft: 70, fact: 'fab-levels' },
  tools: { n: 1200, fact: 'fab-tool-count' },
  vehicles: { n: 1000, fact: 'oht-fleet' },
  euv: { t: 150, fact: 'euv-scanner-ship' },
  highna: { kg: 150000, fact: 'high-na-size' },
  air: { carrier: 1, litho: 3, bay: 4, fact: 'fab-cleanroom-class' }
};
/* metres; each says which fact leaves it out (why) */
export const MARKED = {
  scanner: { m: [12, 3.2, 3], why: 'euv-scanner-ship' },       /* only "the size of a school bus" */
  track: { m: [4, 2.4, 2.6], why: 'euv-scanner-ship' },        /* the coating track joined to it: no size given */
  tool: { m: [3, 2.2, 2.6], why: 'fab-bay-chase' },            /* every other tool: no size given */
  port: { m: [1, 0.9, 0.7], why: 'foup' },                     /* the load port a carrier sets down on */
  slot: { m: 11, why: 'fab-bay-chase' },                       /* tools along a bay: no bay length or count given */
  row: { m: 4.6, why: 'fab-bay-chase' },                       /* from the aisle's middle to a tool's: no bay width given */
  rail: { m: 4.4, why: 'oht-fleet' },                          /* the track's height: not given */
  split: { why: 'fab-levels' },                                /* the four levels share the height evenly: no level's own height is given */
  pod: { m: [0.36, 0.06, 0.36], why: 'rapidus-transport' },    /* one wafer's carrier: no carrier published */
  shuttle: { m: [0.08, 0.05, 0.08], why: 'minimal-fab-tool' }, /* the minimal shuttle: its size not given */
  line: { n: 12, why: 'minimal-fab-tool' },                    /* Minimal Fab tools in a row: no count given */
  filter: { m: 1.2, why: 'fab-cleanroom-class' },             /* the ceiling's filter units: thousands a floor, their size not given */
  person: { m: [0.5, 1.75, 0.3], why: null }                   /* for scale: no fact of the lab gives a person's height */
};

const mm = a => a.map(v => v / 1000);
/* the height of one of the four levels: the building's sourced height shared evenly (the split marked) */
export const levelHeight = () => SOURCED.levels.ft * FT / SOURCED.levels.n;
export const buildingHeight = () => SOURCED.levels.ft * FT;

/* a block: { id, m: [w, h, d] metres, from: a SOURCED key or '~' } */
const block = (id, m, from) => ({ id, m: m.slice(), from });
export function bayOf(w) {
  const o = wayOf(w), none = unrealOf(o);
  const half = !!WAFERS[o.wafer].open, single = !half && o.lot === 1;
  const scanner = o.print === 'highna' ? 'highna' : o.print === 'duv' ? 'duv' : 'euv';
  const tools = TOOLS.map(([id, slot, row]) => ({ id, slot, row, blocks: id === 'print' ? [block('scanner', MARKED.scanner.m, '~'), block('track', MARKED.track.m, '~')] : [block('tool', MARKED.tool.m, '~')] }));
  const carrier = single ? block('pod', MARKED.pod.m, '~') : block('foup', mm(SOURCED.foup.mm), 'foup');
  const way = half ? 'minimal' : single ? 'single' : 'today';
  return {
    way, scanner, tools, carrier,
    /* today's bay carries today's lots: a lot no real line moves is the frontier, said in words, never drawn */
    wafers: single ? 1 : SOURCED.foup.wafers,
    /* the track: today's loop, or Rapidus's free grid (a claim: no layout is published) */
    transport: single ? 'grid' : 'loop',
    claim: single || half,
    /* Minimal Fab's row stands beside today's bay, on an ordinary floor: no clean room */
    minimal: half ? { tool: block('minimal', mm(SOURCED.minimal.mm), 'minimal'), n: MARKED.line.n, shuttle: block('shuttle', MARKED.shuttle.m, '~') } : null,
    person: block('person', MARKED.person.m, '~'),
    level: levelHeight(), levels: SOURCED.levels.n,
    /* the choices no real line runs yet (the frontier); a lot under REAL_LOT is Rapidus's claim when it is one */
    none, real: !none.length, lotReal: o.lot >= REAL_LOT
  };
}
/* every size a bay draws, with where it comes from: for the test that no size is written without one */
export const sizesOf = B => [...B.tools.flatMap(T => T.blocks), B.carrier, B.person].concat(B.minimal ? [B.minimal.tool, B.minimal.shuttle] : []);
