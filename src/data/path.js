/* The path: from matter to mind (docs/PATH.md, the owner's decisions of 26 and 27 November 2026 in docs/DECISIONS.md).
   Your stack, the lab's spine: a computer rung by rung, each rung made of the one below and handing up a contract the
   rung above is made of. Data only, no words, no imports: the carry is computed by src/engines/path.js; tests in
   tests/path.test.mjs. Ported from the prototype by Claude Fable 5.2 (docs/prototypes/stack/src/model.js, faces in
   docs/prototypes/faces/src/faces.js), written for the lab by Claude Opus 5.5 in the nightly build.

   RUNGS     the seven rungs, from the bottom up, on the dive's level ids (the lattice's layers beside them: LAYER).
             Mind is the one new level (#445 gives it a home in the atlas); sums and memory are two parts of the block,
             the core a part of the chip (PARTS).
   LEVELS    the levels of the dive (and the flight) each rung is seen at as used.
   HANDS     what each rung hands up, field by field, with its unit (the mind's are what it does: nothing is above it).
   BY, FID   the engine or model behind each rung (an id of ENGINES, src/data/fidelity.js) and its mark of how true. The
             switch is the lab's switch engine; the atom reads its figures from that engine's table of materials (each
             with its source); every rung above is this model, an idea drawn. A fork is a guess until a fact backs it.
   GENE_RUNGS the gene-to-rung table: the rungs each gene of a recipe (src/engines/arch.js) chooses. A recipe is a set of
             forks in your stack.
   FINE_OF   the fine settings each rung holds (the switch engine's ids for the material, its shape and way of
             switching; CHOICES for the rest; V_RANGE for the voltage), and EXAMPLE, the lab's example every rung opens
             on, which becomes yours when changed.
   CARE      the line's care (#455), a fine setting of the switch: what the fab does to every copy of your design, as
             settings of the fab's engines. The print's dose sets the spread of the copies (src/engines/litho.js), the
             cleanroom's class the specks that kill dies (src/engines/fabline.js), and the chip engine counts the dies
             that come out whole and what a good one costs (src/engines/chip.js); computed by src/engines/path.js.
   FACES     the three faces of every rung along a chip's life (#454): as designed (the studio, chip to switch), as made
             (the fab, atom to chip), as used (the dive). A face is { home, steps }: home is the level it lives at in the
             atlas (a depth of the studio's row, of the line or of the dive), steps are the steps that are its control,
             each { id, at, by }: at the depth it is shown at, by the engine behind it (an id of ENGINES). A face a rung
             does not have says so and why: { none: <id> }. */

export const RUNGS = ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'];
/* the lattice's layer of each rung (src/data/lattice.js LAYERS): one ladder, seen three ways */
export const LAYER = { atom: 'physics', switch: 'switch', gate: 'logic', block: 'sums', chip: 'processor', machine: 'machine', mind: 'intelligence' };
/* the levels each rung is seen at as used: the dive's own, the flight's board and rack for the machine, and mind */
export const LEVELS = { atom: ['atom'], switch: ['switch'], gate: ['gate'], block: ['block'], chip: ['chip'], machine: ['board', 'rack'], mind: ['mind'] };
/* the parts of a rung that a newcomer does not feel as rungs of their own */
export const PARTS = { block: ['sums', 'memory'], chip: ['core'] };

/* what each rung hands up: [field, unit]. Units: eV; cm2/Vs; per cm2 per eV; V; mV; x (against today's silicon fin, or
   for a cost against the lab's example); yes (true or false); s; J; p (a chance, 0 to 1); n (a count); share (0 to 1);
   Hz; per s; W; cm2; W/cm2. The switch's spread and lowest clean voltage are as made, on your line; the chip's area,
   yield and cost are its die's, cut from the wafer (#455). Every rung also hands up moving and heat (#494, docs/PATH.md
   "The carry"): moving, the share of its energy spent moving bits from one place to another (nothing yet at the atom
   and the switch, which make a bit and move none; wires at the gate; the trip between the sums and the memory at the
   block; the same inside the core at the chip; memory far or near at the machine; the weights fetched at the mind), and
   heat, its power over its own area, W a cm² (the gate's at full speed, the block's at its own pace, the chip's at its
   clock, the machine's through one footprint, so stacked tiers add up; the mind runs on the machine's). */
export const HANDS = {
  atom: [['gap', 'eV'], ['electrons', 'cm2/Vs'], ['holes', 'cm2/Vs'], ['traps', 'per cm2 eV'], ['moving', 'share'], ['heat', 'W/cm2']],
  switch: [['vmin', 'V'], ['vt', 'V'], ['swing', 'mV'], ['sigma', 'mV'], ['ion', 'x'], ['pair', 'yes'], ['survives', 'yes'], ['moving', 'share'], ['heat', 'W/cm2']],
  gate: [['delay', 's'], ['energy', 'J'], ['fail', 'p'], ['switches', 'n'], ['area', 'x'], ['moving', 'share'], ['heat', 'W/cm2']],
  block: [['aluDelay', 's'], ['aluEnergy', 'J'], ['aluWrong', 'p'], ['readDelay', 's'], ['readEnergy', 'J'], ['readWrong', 'p'], ['wireShare', 'share'], ['gates', 'n'], ['moving', 'share'], ['heat', 'W/cm2']],
  chip: [['clock', 'Hz'], ['cpi', 'n'], ['energy', 'J'], ['wrong', 'p'], ['gates', 'n'], ['area', 'cm2'], ['yield', 'share'], ['cost', 'x'], ['moving', 'share'], ['heat', 'W/cm2']],
  machine: [['ips', 'per s'], ['energy', 'J'], ['power', 'W'], ['moveShare', 'share'], ['fetch', 'J'], ['wrong', 'p'], ['moving', 'share'], ['heat', 'W/cm2']],
  mind: [['aps', 'per s'], ['energy', 'J'], ['right', 'share'], ['moving', 'share'], ['heat', 'W/cm2']]
};
export const fieldsOf = rung => (HANDS[rung] || []).map(h => h[0]);

/* the engine or model behind each rung, and its mark when it is built of today's option (a fork is a guess) */
export const BY = { atom: 'switch', switch: 'switch', gate: 'path', block: 'path', chip: 'path', machine: 'path', mind: 'path' };
export const FID = { atom: 'figures', switch: 'computed', gate: 'idea', block: 'idea', chip: 'idea', machine: 'idea', mind: 'idea' };
/* the engine behind a fork's contract: the architecture engine's options (arch.js CARRY, beside EFFECT) */
export const FORK_BY = 'arch';

/* the gene-to-rung table: the rungs each gene chooses, the first its home (where a stack's gene is read from) */
export const GENE_RUNGS = { carrier: ['atom', 'switch', 'gate'], where: ['block', 'machine'], told: ['chip'], shape: ['machine'] };

/* the fine settings, rung by rung: what you change on a rung without changing the recipe */
export const FINE_OF = { atom: ['mat'], switch: ['shape', 'mech', 'V', 'care', 'print', 'resist', 'dose'], gate: ['lib', 'metal'], block: ['adder', 'vote', 'regs', 'tier', 'route', 'cell'], chip: ['stages', 'power'], machine: ['ui', 'pitch', 'sink', 'mem'], mind: ['bits', 'format'] };
/* the choices of each fine setting but the switch engine's three (mat, shape, mech: its MATERIALS, SHAPES and MECHS) and
   the memory tier's matter (tier: 'none', memory beside the chip, or one of the same MATERIALS, a tier of memory built on
   the logic; #692). route: how that tier is made, bonded on or built in place (src/engines/tiers.js ROUTES). sink: the
   package's cooling, a ladder of coolers from a lidded cold plate to two-phase immersion (#695, src/engines/tiers.js
   COOLERS). metal: the gate's wire metal (#696): copper as today, copper with a ruthenium-cobalt liner, ruthenium vias
   in the bottom layers, ruthenium with air gaps, molybdenum contacts (each an innovation, src/data/inventions.js, read
   by src/engines/path.js metalOf). power: how the chip is fed, from the front as today or from the back (#696, the
   innovation bspdn). cell: the memory device a memory tier holds (#697): the tier's own switches as a gain cell, as
   today, or SRAM, STT- or SOT-MRAM, a ferroelectric capacitor, an IGZO cell, phase-change memory or 4F² DRAM (each an
   innovation, judged by src/engines/tiers.js deviceOf). pitch: the bonds' pitch in µm (#698): microbumps at 20, hybrid
   bonds at 9 and 6 in products and 4.5 planned, 1 die-to-wafer and 0.2 wafer-to-wafer in labs (each of the last two an
   innovation; 0.2 is reached only by joining whole wafers, src/engines/tiers.js bondOf). format: the number format of
   the mind's weights (#700, FORMATS below): plain integers at the width bits sets, as today, or a format with a scale
   shared by each block of weights, which sets its own width. print: how the gate's finest layers are printed (#824,
   src/engines/litho.js ROUTES): one standard EUV exposure as today, three of them (multipatterning) or High-NA once (each
   of the last two an innovation); resist: what catches the light (litho.js RESISTS): today's chemically amplified
   resist, dry resist or directed self-assembly (each an innovation). Both are the line's, like its care: run by the Print
   station (src/engines/stations.js print) for the record and the carry alike, they move the copies' spread first, so
   they are the switch's settings (FINE_OF: nothing beneath the rung that holds a setting moves), dialled where the
   entries show them, at the gate as made (src/v2/stack/view.js faceCtl). dose: the print's dose in mJ/cm² (#885), set
   apart from the care so a resist can be printed at its own sweet spot (litho.js sweetOf: a dry resist's and
   self-assembly's near 20, today's near 60); none (the example's null) is the care's own dose (CARE.dose), so today's
   line is the care's to the byte. Every choice is one the scanner can be set to (litho.js EUV_RANGE). Held at the
   switch beside the care and the resist, for the same reason: the dose sets the copies' spread first. mem: the memory
   beside the chip (#1164): HBM as today, HBM that does sums inside the memory (pim, the innovation hbm-pim, read on its
   measured side, one workload) or memory bonded on the accelerator (zhbm, a maker's claim, counted only when the
   claims are: src/engines/path.js carryOf). Only while the memory stands beside the chip: with a memory tier on the
   logic, or computing near or in the memory, the choice is refused, never counted twice */
export const CHOICES = { care: [0, 1, 2], lib: ['nand', 'rich'], adder: ['ripple', 'look'], vote: [0, 1], regs: [8, 16, 32], stages: [1, 3, 5], ui: [0, 1, 2], bits: [1, 2, 4, 8], pitch: [20, 9, 6, 4.5, 1, 0.2], sink: ['plate', 'single', 'twophase', 'direct', 'silicon', 'immerse'], route: ['bond', 'mono'], metal: ['cu', 'ruco', 'ruvia', 'rugap', 'mo'], power: ['front', 'back'], cell: ['gain', 'sram', 'stt', 'sot', 'fecap', 'igzo', 'pcm', 'dram'], format: ['int', 'mxint8', 'mxfp6', 'mxfp4', 'nvfp4'], print: ['single', 'multi', 'high'], resist: ['car', 'dry', 'dsa'], dose: [20, 30, 50, 60, 80], mem: ['hbm', 'pim', 'zhbm'] };
/* the supply voltage, volts: least and most */
export const V_RANGE = [0.15, 1];
/* the lab's example: today's silicon fin at 0.70 V on a line run with today's care, a library of NAND gates, a ripple
   adder with no vote, 32 registers and its memory beside the chip (no tier of memory on the logic), one stage, the
   middle number of units, eight-bit weights, copper wires and power fed from the front (#696), a gain cell if a memory
   tier is named (#697); the package (#500, set at the line's Package station: src/engines/tiers.js) bonds stacked tiers
   at 9 µm and cools them with a lidded cold plate; its gate's finest layers printed by one standard EUV exposure on
   today's resist (#824), at the care's own dose (#885), beside today's HBM (#1164) */
export const EXAMPLE = { mat: 'si', shape: 'fin', mech: 'therm', V: 0.70, care: 1, lib: 'nand', metal: 'cu', adder: 'ripple', vote: 0, regs: 32, tier: 'none', route: 'bond', cell: 'gain', stages: 1, power: 'front', ui: 1, bits: 8, format: 'int', pitch: 9, sink: 'plate', print: 'single', resist: 'car', dose: null, mem: 'hbm' };
/* the number formats of the mind's weights (#700; docs/PATH.md, "Number formats at the mind"): each value of a block of
   weights is stored in bits, and the block shares one scale of scale bits (block values to a scale), so a weight costs
   bits + scale / block to fetch. rule: how often the network is right, the format's accuracy rule as measured (reported,
   in preprints): full, as at full width (MXINT8 about FP32; MXFP6 about FP32 once finetuned, after); fp8, as at eight
   bits (NVFP4 about FP8 with its recipe: Hadamard transforms, stochastic rounding, a few layers kept wide); collapse,
   cast straight to it a small network falls to a guess (MXFP4: MobileNet v2 fell to 0.25%). int, today's: plain
   integers at the width bits sets, its accuracy the model's ACC. The lab's network is small, so a direct cast to MXFP4
   collapses it. */
export const FORMATS = {
  int: { bits: null, block: 1, scale: 0, rule: 'int' },
  mxint8: { bits: 8, block: 32, scale: 8, rule: 'full', fact: 'fmt-mx' },
  mxfp6: { bits: 6, block: 32, scale: 8, rule: 'full', after: 'finetune', fact: 'fmt-mx' },
  mxfp4: { bits: 4, block: 32, scale: 8, rule: 'collapse', fact: 'fmt-mx' },
  nvfp4: { bits: 4, block: 16, scale: 8, rule: 'fp8', after: 'recipe', fact: 'fmt-nvfp4' }
};
/* energy an answer at Google's two boundaries (#700, facts.json fmt-google-answer, a claim): a median prompt 0.10 Wh on
   the accelerators alone, 0.24 Wh for the whole system (its hosts, idle machines, cooling and power). The carry's
   mind is the chips' boundary; the system's is it times their ratio */
export const ANSWER_WH = { chips: 0.10, system: 0.24, fact: 'fmt-google-answer' };
/* the line's care: 0 hurried, 1 today's (the example), 2 careful. Each is a setting of the fab's engines:
     dose   the EUV print's dose, mJ/cm² (litho.js euv: the example is its default). Fewer photons, a noisier print, so
            wider-spread copies; more photons, a slower scanner, so dearer wafers. The fine setting dose (#885), when
            set, takes its place: the care then sets the air alone.
     clean  the cleanroom's ISO class (fabline.js isoLimit: the example is its typical class, ISO 5). Dirtier air, more
            specks on the wafer, fewer whole dies.
   DENSITY is the switches a mm² the dies are drawn at (a 5 nm line's logic, a fact of facts.json); every die also has
   its pads and edges (bet.js AREA_FIXED). */
export const CARE = { dose: [30, 50, 80], clean: [6, 5, 4] };
export const DENSITY = { perMm2: 171.3e6, fact: 'logic-density-n5' };
/* the need at the top of the stack starts on any program, never a forced first step (arch.js NEEDS) */
export const AIM = 'any';

/* ---- the three faces (docs/PATH.md, "Three faces: the studio and the fab") ----
   The studio's steps are the design world's depths (src/data/weave.js: need, logic, check, gates, layout, masks), the
   line's are the journey's (crystal ... ship). A step inside another (Arrange on the job's screen, timing among the
   gates, the cell on the masks) is shown at that step's depth (at). Why a face is missing:
     chosen      the atom as designed: matter is chosen, not drawn; the studio starts at the switch's cell
     outside     the machine as designed: chips are joined into machines outside the studio (Machines from shared blocks)
     assembled   the machine as made: the line ends at the package; chips are put together into machines after it
     trained     the mind as designed or made: a network is trained on the machine, not drawn or printed */
export const FACES = ['design', 'make', 'use'];
/* the stage of the loop each face is seen at (src/engines/way.js STAGES) */
export const FACE_STAGE = { design: 'design', make: 'make', use: 'use' };
const S = (id, by, at = id) => ({ id, at, by });
export const FACE_OF = {
  atom: {
    design: { none: 'chosen' },
    make: { home: 'implant', steps: [S('crystal', 'crystal'), S('implant', 'dope')] },
    use: { home: 'atom' }
  },
  switch: {
    design: { home: 'masks', steps: [S('cell', 'design', 'masks'), S('masks', 'rules')] },
    make: { home: 'etch', steps: [S('deposit', 'fabline'), S('etch', 'etch')] },
    use: { home: 'switch' }
  },
  gate: {
    design: { home: 'gates', steps: [S('gates', 'design'), S('timing', 'timing', 'gates'), S('rules', 'rules', 'layout')] },
    make: { home: 'print', steps: [S('print', 'litho')] },
    use: { home: 'gate' }
  },
  block: {
    design: { home: 'layout', steps: [S('logic', 'design'), S('check', 'design'), S('layout', 'bench')] },
    make: { home: 'wires', steps: [S('wires', 'fabline')] },
    use: { home: 'block' }
  },
  chip: {
    design: { home: 'need', steps: [S('need', 'design'), S('arrange', 'arch', 'need')] },
    make: { home: 'pkg', steps: [S('test', 'chip'), S('pkg', 'chip')] },
    use: { home: 'chip' }
  },
  machine: {
    design: { none: 'outside' },
    make: { none: 'assembled' },
    use: { home: 'board' }
  },
  mind: {
    design: { none: 'trained' },
    make: { none: 'trained' },
    use: { home: 'mind' }
  }
};
/* Arrange at the chip as designed is the recipe's own shape and where genes (docs/PATH.md) */
export const ARRANGE = ['shape', 'where'];
