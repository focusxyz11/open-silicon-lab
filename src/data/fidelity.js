/* How true is each thing (#325, docs/SYSTEM.md "How true"): one mark, the same everywhere, for how far the lab's
   picture of a thing goes. Data only, no words: the words are fid.* in src/i18n/en/atlas.json; the mark is drawn by
   src/v2/fid.js; tests/fidelity.test.mjs checks that nothing shown goes without one.

   FIDS, from least to most true:
     idea      an idea drawn: a sketch of how it works, its shapes and sizes chosen to be read, not measured;
     figures   shaped by real numbers: drawn to sourced figures (fact: an entry of src/data/facts.json), nothing on it
               computed as you move it;
     computed  an engine's model runs it (by: an engine of ENGINES): the numbers are the lab's model, not one real chip;
     checked   the model's results match a published measurement (by, and fact: what was measured); the test file
               (tests/fidelity.test.mjs, CHECKS) runs the engine and compares.
               Or, for a design of the bench (#666, the Reality Port): a tool from outside the lab agreed with the lab's
               engine on it (reality: a ledger entry of the kind reality, src/engines/reality.js). Such a mark is never
               kept in a table here: the ledger lifts the challenge's own mark when an outside tool agreed on the lab's
               answer to its job, and none disagreed (reality.js markOf); a disagreement is shown beside the mark.
   The rule for choosing: a model is as true as the surprise its question needs, no more. A thing is marked for what
   it is, never lifted to look better: a picture whose lesson is a shape is an idea drawn even when an engine sets one
   of its numbers.

   A record: { f, by?, fact?, reality? }. Kept here, one table per kind of thing, so each thing's mark has one home:
     LABS     each challenge (src/v2/game.js CHALLENGES), by its id; KINDS for the challenges the ledger makes;
     LEVELS   each level of the dive (its picture, flat or in 3D: the same drawing either way);
     LENSES   each lens's measure (src/engines/lens.js MODELS), and PAIRS for two lenses held whose instrument is one
              model of its own (a front, a chain, the fork of memory that computes); any other pair shows its two
              lenses' marks side by side;
     FRONTS   a front drawn beside a machine (src/v2/machines.js);
     GUESSES  figures a model leans on that no fact backs yet, each by its engine and where it is set: a guess until a
              fact in src/data/facts.json replaces it;
     LINKS    every figure the carry hands from one rung to the next (src/engines/path.js), by rung.field, in a
              guess's shape: its mark, its engine, its unit and the range it holds in (#1199);
     GRID     each level of a thing the level view draws (src/data/levels.js), by thing and level;
     EFFECTS  the architecture engine's fork options (src/engines/arch.js EFFECT, by gene.option) whose trait effects
              an engine computes; every other option's are a guess (arch.js effectFid).
   A machine's claims carry their mark beside their status (src/data/inventions.js, liquid.js, fabs.js): fid says how
   the lab knows, status whether anyone has built it, and a guess is never more than an idea drawn (STATUS_MAX). */

export const FIDS = ['idea', 'figures', 'computed', 'checked'];
export const rankOf = f => FIDS.indexOf(f);
/* the most a claim of each status can be marked: a guess has nothing to be measured or run, only drawn */
export const STATUS_MAX = { product: 'checked', lab: 'checked', guess: 'idea' };

/* the engines that compute, by the name their words use (fid.by.<id>), and the file that holds each */
export const ENGINES = {
  design: 'src/engines/design.js', bet: 'src/engines/bet.js', chip: 'src/engines/chip.js', life: 'src/engines/life.js',
  agent: 'src/data/agent.js', aichip: 'src/engines/aichip.js', analog: 'src/engines/analog.js', bench: 'src/engines/bench.js',
  evolve: 'src/engines/evolve.js', crystal: 'src/engines/crystal.js', dope: 'src/engines/dope.js', fabline: 'src/engines/fabline.js',
  etch: 'src/engines/etch.js', litho: 'src/engines/litho.js', paradigms: 'src/engines/paradigms.js', grover: 'src/engines/grover.js', tiers: 'src/engines/tiers.js', trigger: 'src/engines/trigger.js',
  aibuild: 'src/engines/aibuild.js', clockpower: 'src/engines/clockpower.js', aiserve: 'src/engines/aiserve.js', bits: 'src/engines/bits.js',
  redundancy: 'src/engines/redundancy.js', vote: 'src/engines/vote.js', mortal: 'src/engines/mortal.js', errors: 'src/engines/errors.js', riscv: 'src/engines/riscv.js',
  halt: 'src/engines/halt.js', thousand: 'src/engines/thousand.js', search: 'src/engines/search.js', listen: 'src/engines/listen.js',
  corearch: 'src/engines/corearch.js', machine: 'src/engines/machine.js', budget: 'src/engines/budget.js', plan: 'src/data/partfacts.js',
  noise: 'src/engines/lens.js', lens: 'src/engines/lens.js',
  switch: 'src/engines/switch.js', strands: 'src/engines/strands.js',
  timing: 'src/engines/timing.js', rules: 'src/engines/rules.js', arch: 'src/engines/arch.js', path: 'src/engines/path.js',
  floorplan: 'src/engines/floorplan.js', placer: 'src/engines/placer.js',
  latch: 'src/engines/latch.js', sensor: 'src/engines/sensor.js', body: 'src/engines/body.js', emerge: 'src/engines/emerge.js',
  time: 'src/engines/time.js',
  mesh: 'src/engines/mesh.js', settle: 'src/engines/settle.js',
  generations: 'src/engines/generations.js',
  fabloop: 'src/engines/fabloop.js', fab: 'src/engines/fab.js', fabway: 'src/engines/fabway.js',
  dark: 'src/engines/dark.js',
  spec: 'src/engines/spec.js', speclevels: 'src/engines/speclevels.js'
};

const C = by => ({ f: 'computed', by });
const IDEA = { f: 'idea' };

/* each challenge, by its id */
export const LABS = {
  half: C('design'), vote: C('design'), full: C('design'), prove: C('bet'),
  /* your chip's settings: the fab's days per layer match the industry's cycle time (facts.json fab-cycle-time) */
  months: { f: 'checked', by: 'chip', fact: 'fab-cycle-time' }, quick: { f: 'checked', by: 'chip', fact: 'fab-cycle-time' },
  cheaper: C('bet'), onebad: C('bet'), spot: C('design'), cores: C('chip'),
  phone: C('life'), car: C('life'), dclife: C('life'), fed: C('chip'), fast: C('chip'), oxen: C('bet'), jevons: C('bet'),
  agent: C('agent'), batch: C('aichip'),
  /* what is inside five products, as reported; nothing in it moves */
  newest: { f: 'figures', fact: 'chips-per-car' },
  'sig-heart': C('analog'), 'sig-bearing': C('analog'), 'reg-jobs': C('analog'),
  /* the right chip for the job: kinds of chip on a line from flexible to specialized, a judgement drawn */
  jobs: IDEA,
  piece: C('bench'), evolve: C('evolve'), floor: C('bench'), maskof: C('bench'), crystal: C('crystal'),
  furnace: C('dope'), shallow: C('dope'), vias: C('fabline'), etch: C('etch'), bottom: C('fabline'), 'litho-finest': C('litho'),
  cim: C('paradigms'), grover: C('grover'),
  /* the scanner's wafers an hour come out at what the real machine is sold for (facts.json euv-throughput) */
  'euv-1000': { f: 'checked', by: 'litho', fact: 'euv-throughput' },
  'too-hot': C('dope'), 'ai-chip': C('aibuild'), 'power-curve': C('clockpower'), counter: C('clockpower'),
  quantize: C('aiserve'), 'token-energy': C('aiserve'), prefill: C('aiserve'), chef: C('bits'), flaky: C('redundancy'), chain: C('vote'), mortal: C('mortal'),
  cluster: C('aiserve'),
  /* typical floorplans drawn in general terms, not any one product (src/engines/dies.js) */
  dieread: IDEA,
  /* the errors engine's stops in a training run match Llama 3's (facts.json llama3-interruptions) */
  silent: { f: 'checked', by: 'errors', fact: 'llama3-interruptions' },
  rvrun: C('riscv'), noise: C('paradigms'), 'noise-big': C('paradigms'), thousand: C('thousand'), search: C('search'), halt: C('halt'),
  ear: C('listen'), corearch: C('corearch'),
  /* invent a transistor: the switching curve, its voltage, energy and speed are the switch engine's compact model;
     its parts carry their own marks in the lab (material values shaped by real numbers, the traps an idea) */
  transistor: C('switch'),
  /* new ways to compute (#323): an adder of Toffoli gates ramped slowly, a model's layers laid across tiles */
  reversible: C('paradigms'), dataflow: C('paradigms'), tiers: C('tiers'), trigger: C('trigger'),
  spikes: C('paradigms'), light: C('paradigms'),
  /* a table of weights in one pass of light: a mesh of the light lab's interferometers (#827) */
  'light-mesh': C('mesh'),
  /* grow an architecture: a toy model of how architectures win, whose lesson is a shape (worse at first, one need, then
     more); its numbers are its own choices, so it is an idea drawn even though an engine runs it (src/engines/arch.js) */
  archniche: IDEA, archspread: IDEA, archgrave: IDEA,
  /* one spec, two matters: silicon from the bench's cell library, the tube from a kinetic model of seesaw gates and a
     winner-take-all network with honest trends, not a chemistry simulator (src/engines/strands.js) */
  bridge: C('strands'), dnawta: C('strands'),
  /* two gates that remember, gate delay by gate delay; the camera that thinks, on the 45 nm table the engines share
     with round guesses for the rest (#568) */
  latch: C('latch'), sensor: C('sensor'),
  /* the pipeline and its stalls: the engine's schedule of the textbook five stages, and the power curve's chip (#676) */
  pipeline: C('clockpower'),
  /* spins that remember (#803): the settle engine's Hopfield spins, checked against the known capacity */
  settle: C('settle'),
  /* one way through: the junction by the abrupt depletion approximation and the ideal diode, with silicon's breakdown
     field as a round textbook figure; the backward current is the ideal trickle, not a measured leak (#683) */
  diode: C('dope'),
  /* each need's machine (#674): its goals' least energy is the machine engine's, over every plan (src/engines/machine.js) */
  'machine-hearing': C('machine'), 'machine-wildfire': C('machine'), 'machine-rover': C('machine'), 'machine-radio': C('machine'),
  'machine-outbreak': C('machine'),
  /* the dark silicon budget (#1160): the dark engine's blocks are guesses, its limit the cold plate's, its clock the power curve's */
  'dark-budget': C('dark')
};
/* the challenges the ledger makes: a design someone kept, to be broken */
export const KINDS = { break: C('design'), design: C('design') };
export const labFid = ch => (ch && (LABS[ch.id] || KINDS[ch.kind])) || null;

/* each level of the dive, its picture. The dive is an Intuition view (docs/ONE-WORLD.md §4, #877): larger than life,
   rough numbers marked so, and its mark describes its picture, never its strongest overlay (One mark per thing). So
   every depth is an idea drawn, the chip, the gate and the wafer too: the chip engine sets how fast your chip's tick
   beats there, how late its slowest signal runs and which chips a speck kills, but those are drawn, never read out;
   their figures are one Level move away, at Engineering (Your stack's rung, src/data/levels.js CELLS) */
export const LEVELS = {
  building: IDEA, rack: IDEA, board: IDEA, chip: IDEA, block: IDEA, gate: IDEA, switch: IDEA, atom: IDEA,
  phone: IDEA, phoneboard: IDEA, soc: IDEA, car: IDEA, ecu: IDEA, mcu: IDEA, scanner: IDEA, wafer: IDEA, die: IDEA
};

/* each lens's measure (src/engines/lens.js MODELS) */
export const LENSES = {
  geo: C('plan'), eff: C('budget'), copy: C('mortal'), perfect: C('chip'), dig: C('noise'), physics: C('paradigms'), human: C('bench'),
  /* where the first work is done: the seeing engine's frames and E16's energies; what parts do together: gate by gate */
  body: C('body'), emerge: C('emerge'),
  /* the memory wall: two paces compounded from Wulf and McKee's figures (facts.json memory-wall), the time engine's */
  time: C('time')
};
/* two lenses held, where one model computes the pair (the key is pairOf's: a.b) */
export const PAIRS = { 'eff.geo': C('lens'), 'dig.physics': C('lens'), 'copy.physics': C('paradigms') };

/* a front beside a machine: the machine engine scores every offer and yours, both measures from one model */
export const FRONTS = { machines: C('machine') };

/* figures a model leans on that no fact backs yet (#494: the carry's moving bits and heat, src/engines/path.js). Each
   has its range (#572, docs/ONE-WORLD.md §4): the values a what-if may give it, so a dotted dial knows its limits. The
   carry takes those it leans on as parameters (path.js ASSUMES, carry(stack, { assume })); a value outside the range
   is held to it. The value itself stays where the engine sets it (at) */
const GUESS = (by, at, range) => ({ f: 'idea', status: 'guess', by, at, range });
export const GUESSES = {
  /* the share of today's gate's energy that charges the wire to the next gates (path.js GATE_WIRE, 0.3): from a gate
     whose wire hardly counts to one where the wire takes most */
  'gate-wire': GUESS('path', 'GATE_WIRE', [0.05, 0.7]),
  /* the share of a register read spent on the wires between the memory and the sums, by where it computes (path.js TRIP,
     0.08 computing in memory to 0.6 far): from almost none to nearly all of it */
  'block-trip': GUESS('path', 'TRIP', [0, 0.9]),
  /* about what a cold plate takes off a chip, W a cm² (path.js HEAT_LIMIT, 150); coolant in the silicon, up to three times
     as much, is a maker's claim (facts.json in-chip-cooling): from a third of a cold plate to that */
  'heat-limit': GUESS('path', 'HEAT_LIMIT', [50, 450]),
  /* the bits a second one bond between stacked tiers carries (tiers.js BOND_RATE, 1e9, #500): what the links between tiers
     carry at the Package station (src/engines/stations.js packageOf), and so the share of their signals the machine's
     tiers pass. A parameter of the carry since #618 (path.js ASSUMES): from a tenth of today's guess to ten times it */
  'bond-rate': GUESS('tiers', 'BOND_RATE', [1e8, 1e10])
};
/* the links of the carry (#1199; #1187, decision 1: no new contract system, the rigor lives in the levels and the
   marks): every figure one rung hands up to the next (src/data/path.js HANDS), by 'rung.field', in the shape a guess
   takes: its mark (FIDS: the most it can be; a fork or a material of your own lowers the rung's own mark, never this),
   the engine it comes from, its unit (HANDS's, kept one by tests/links.test.mjs) and the range it holds in, [least,
   most]: where the model that computes it was built to hold. A figure carried outside it is still carried, never
   clamped, and the carry says so (src/engines/path.js outsideOf, carry().outside): it is the model's extrapolation, no
   longer its answer. A yes or no has no range (null). The gate and the rungs above are today's example scaled (path.js
   T0, EG0): the gate's range is where that scaling is drawn to hold, and each rung above holds what its own counts make
   of a gate inside it, rounded out to whole tenfolds, so the first figure flagged is where the model stopped holding */
const LINK = (by, unit, range, f = 'idea') => ({ f, by, unit, range });
const ALL = [0, 1], NONE = [0, 0];
export const LINKS = {
  /* the atom: the switch engine's materials (src/engines/switch.js MATERIALS, each with its source), from graphene's
     missing gap to gallium nitride's 3.4 eV, and where it holds a material of your own (OWN_RANGE). A material makes a
     bit and moves none, and nothing switches there yet: its moving and heat are nothing (path.js, an idea drawn) */
  'atom.gap': LINK('switch', 'eV', [0, 3.4], 'figures'),
  'atom.electrons': LINK('switch', 'cm2/Vs', [10, 1e5], 'figures'),
  'atom.holes': LINK('switch', 'cm2/Vs', [1, 1e5], 'figures'),
  'atom.traps': LINK('switch', 'per cm2 eV', [1e10, 1e13], 'figures'),
  'atom.moving': LINK('path', 'share', NONE),
  'atom.heat': LINK('path', 'W/cm2', NONE),
  /* the switch: the switch engine's compact model, its spread and lowest clean voltage as made on your line. Its
     voltages within the supply the stack can set (path.js V_RANGE, 0.15 to 1 V; a threshold at least about four
     tenfolds of the steepest swing above nothing); its swing from the steepest measured (tfet-2d, 31 mV a tenfold) to
     twice the 60 mV line; its spread from a careful print on a dry resist to a flat doped channel on a hurried line; its
     on-current on the engine's own scale (today's fin about 900), from about a thousandth of the fin's, below which
     tunnelling through a wide gap is the model's shape alone (its constant the lab's choice), to about ten times it,
     where velocity saturation caps every channel */
  'switch.vmin': LINK('switch', 'V', [0.15, 1], 'computed'),
  'switch.vt': LINK('switch', 'V', [0.1, 1], 'computed'),
  'switch.swing': LINK('switch', 'mV', [30, 120], 'computed'),
  'switch.sigma': LINK('switch', 'mV', [5, 60], 'computed'),
  'switch.ion': LINK('switch', 'x', [1, 1e4], 'computed'),
  'switch.pair': LINK('switch', 'yes', null, 'computed'),
  'switch.survives': LINK('switch', 'yes', null, 'computed'),
  'switch.moving': LINK('path', 'share', NONE),
  'switch.heat': LINK('path', 'W/cm2', NONE),
  /* the gate: today's gate (15 ps and 1 fJ at 0.70 V) scaled by the switch's current and V². From a picosecond to ten
     nanoseconds, about seven hundred times today's (slower, a gate deep below its threshold leaks more while it waits
     than it spends switching, which the model never counts); from ten attojoules to a hundred times today's energy; a
     chance of at most a half (a gate failing half the time is a coin); the library's switches (path.js LIB) and the
     shapes' areas (a stacked pair half a fin gate's); its wire's share where the gate-wire guess holds; its heat at
     full speed up to a million W a cm², about a hundred and fifty times today's (about 6,000) */
  'gate.delay': LINK('path', 's', [1e-12, 1e-8]),
  'gate.energy': LINK('path', 'J', [1e-17, 1e-13]),
  'gate.fail': LINK('path', 'p', [0, 0.5]),
  'gate.switches': LINK('path', 'n', [4, 6]),
  'gate.area': LINK('path', 'x', [0.5, 1]),
  'gate.moving': LINK('path', 'share', GUESSES['gate-wire'].range),
  'gate.heat': LINK('path', 'W/cm2', [0, 1e6]),
  /* the block: an ALU slice of about 16 to 210 gate delays and 120 to 750 gate energies (a tree or a ripple, a vote of
     three); a register read of 8 to 14 delays; 3,000 to 14,000 gates (8 to 32 registers, a vote); shares and chances
     whole */
  'block.aluDelay': LINK('path', 's', [1e-11, 1e-5]),
  'block.aluEnergy': LINK('path', 'J', [1e-15, 1e-10]),
  'block.aluWrong': LINK('path', 'p', ALL),
  'block.readDelay': LINK('path', 's', [1e-12, 1e-6]),
  'block.readEnergy': LINK('path', 'J', [1e-15, 1e-10]),
  'block.readWrong': LINK('path', 'p', ALL),
  'block.wireShare': LINK('path', 'share', ALL),
  'block.gates': LINK('path', 'n', [1e3, 3e4]),
  'block.moving': LINK('path', 'share', ALL),
  'block.heat': LINK('path', 'W/cm2', [0, 1e6]),
  /* the chip: a tick of twelve to a few hundred gate delays; the cycles an instruction of its pipelines (path.js CPI);
     an instruction's energy of its block's and control's, less as it is told another way; its die from a square
     millimetre to a standard scanner's whole field, 26 by 33 mm (litho.js FIELD: one exposure prints no larger),
     counted whole and priced by the Test station (chip.js), its cost within ten times the lab's example either way */
  'chip.clock': LINK('path', 'Hz', [1e5, 1e11]),
  'chip.cpi': LINK('path', 'n', [1, 1.25]),
  'chip.energy': LINK('path', 'J', [1e-16, 1e-9]),
  'chip.wrong': LINK('path', 'p', ALL),
  'chip.gates': LINK('path', 'n', [1e3, 1e5]),
  'chip.area': LINK('chip', 'cm2', [0.01, 8.58]),
  'chip.yield': LINK('chip', 'share', ALL),
  'chip.cost': LINK('chip', 'x', [0.1, 10]),
  'chip.moving': LINK('path', 'share', ALL),
  'chip.heat': LINK('path', 'W/cm2', [0, 1e6]),
  /* the machine: its units of that chip at the chip's clock, waiting on memory, at the pace its package allows
     (src/engines/tiers.js); its energy an instruction with memory and a fetch's, from the 45 nm table the carry reads
     (paradigms.js E16) and the where gene's factors */
  'machine.ips': LINK('path', 'per s', [1e3, 1e14]),
  'machine.energy': LINK('path', 'J', [1e-14, 1e-8]),
  'machine.power': LINK('path', 'W', [1e-11, 1e6]),
  'machine.moveShare': LINK('path', 'share', ALL),
  'machine.fetch': LINK('path', 'J', [1e-12, 1e-8]),
  'machine.wrong': LINK('path', 'p', ALL),
  'machine.moving': LINK('path', 'share', ALL),
  'machine.heat': LINK('path', 'W/cm2', [0, 1e6]),
  /* the mind: a small network's answers, a few hundred to a few thousand instructions each; right from a guess among
     ten digits (a tenth) to always */
  'mind.aps': LINK('path', 'per s', [0.1, 1e12]),
  'mind.energy': LINK('path', 'J', [1e-12, 1e-4]),
  'mind.right': LINK('path', 'share', [0.1, 1]),
  'mind.moving': LINK('path', 'share', ALL),
  'mind.heat': LINK('path', 'W/cm2', [0, 1e6])
};
/* a wanted poster's own guesses (#732, src/engines/poster.js): how it reads what the carry hands up as a need's trait.
   They are not the carry's (path.js ASSUMES takes none of them, so they are kept apart from GUESSES) but the poster's
   choices, each by the engine whose figure it stands in for and where it is set; a guess until a fact or an engine
   replaces it. A poster lists them beside the carry's guesses that move its band */
export const POSTER_GUESSES = {
  /* the need reads the switch's gain at the carry's chip, the energy an instruction (poster.js READ), as its energy trait:
     the architecture engine's traits never read the switch, and carried on to the mind, fetching from memory takes
     nearly all of an answer's energy */
  'need-chip': { f: 'idea', status: 'guess', by: 'arch', at: 'READ' },
  /* today's computer, the bar every need is won against, keeps today's silicon fin (switch.js START) */
  'today-fin': { f: 'idea', status: 'guess', by: 'arch', at: 'START' }
};

/* the tiers model's own guesses (src/engines/tiers.js): three figures it leans on that no fact backs, each by the
   constant the engine sets and its range. Beside GUESSES, not in it: every row of GUESSES is a parameter of the carry
   (tests/path.test.mjs, #618), and these are not (making them so is a change to the carry and the what-if). No view
   shows them yet; they are the record a later dial or the open port can read */
export const TIERS_GUESSES = {
  /* how often a cell is written when it is used as working memory near the sums (tiers.js WRITES, 1e3 a second): from a
     cell hardly touched, once a second, to a cache line hit every microsecond */
  'tiers-writes': GUESS('tiers', 'WRITES', [1, 1e6]),
  /* the heat each memory die of an HBM stack makes in a column a mm² wide (tiers.js HBM_W, 0.01 W; about 13 W a stack
     of 100 mm²): a factor of about three each side. The stacked case of hbmOnGpu is a check against imec's 141.7 °C
     (facts.json heat-hbm-on-gpu), and this guess moves it */
  'tiers-hbm-w': GUESS('tiers', 'HBM_W', [0.003, 0.03]),
  /* the path to the second heat sink, under the package (tiers.js R_TWO, 150, three times the top plate's): from the top
     plate's own path (50) to about ten times it; only the eased case leans on it */
  'tiers-r-two': GUESS('tiers', 'R_TWO', [50, 500]),
  /* the array alone, pJ a bit, when memory is stacked under the logic (tiers.js MEM_CORE, 2; the placement curve placeOf
     starts from it): from an SRAM macro's read, well under 1 pJ a bit, to a DRAM array's few pJ a bit. The two anchors
     beside it are facts (hbm-pjbit, hybrid-bond-pjbit); this one is not */
  'tiers-mem-core': GUESS('tiers', 'MEM_CORE', [0.3, 5])
};

/* the guesses of the world's model (#731, src/engines/world.js: can a new kind of computer survive long enough to get
   good?), each by the constant the engine sets and its range, the box its checker (lottery) searches. Beside GUESSES,
   not in it: every row of GUESSES is a parameter of the carry (tests/path.test.mjs, #618), and these are not */
export const WORLD_GUESSES = {
  /* the cost above an architecture's limit kept at each doubling of all it has made (world.js LEARN, 0.8; Wright's law,
     facts.json wright-law): from a third less a doubling to a twentieth */
  'world-learn': GUESS('world', 'LEARN', [0.7, 0.95]),
  /* the newcomer's first niche, a market of its own that takes it whatever it costs, as a share of the main market
     (NICHE, 0.02): from none to almost a third */
  'world-niche': GUESS('world', 'NICHE', [0, 0.3]),
  /* how much adopters follow what others took, against the log of the two costs' ratio (FOLLOW, 1): from not at all to
     a whole market's lead outweighing a cost twenty times lower */
  'world-follow': GUESS('world', 'FOLLOW', [0, 3]),
  /* the chance in each adopter's choice, the logit's spread in the same unit (NOISE, 0.2) */
  'world-noise': GUESS('world', 'NOISE', [0.1, 1]),
  /* adopters a period, each buying an equal part of it (ADOPTERS, 40): how much a period is luck */
  'world-adopters': GUESS('world', 'ADOPTERS', [10, 400]),
  /* the newcomer's limit, as a share of the incumbent's (EDGE, 0.25): from ten times better at the limit to no better */
  'world-edge': GUESS('world', 'EDGE', [0.1, 1]),
  /* how many times dearer the newcomer is at its start (GAP, 4) */
  'world-gap': GUESS('world', 'GAP', [2, 20])
};

/* the line's own guesses (#862, src/engines/stations.js), each by the engine whose figure it stands in for, the constant
   the line sets and its range. Beside GUESSES, not in it: every row of GUESSES is a parameter of the carry
   (tests/path.test.mjs, #618), and these are not */
export const LINE_GUESSES = {
  /* the share of today's line's specks the print makes, at today's dose with today's resist (stations.js PRINT_SHARE,
     0.2): the part a resist chosen lays down again by its dose's defects (litho.js doseDefects). From a twentieth (the
     air makes nearly all) to half */
  'print-share': GUESS('litho', 'PRINT_SHARE', [0.05, 0.5])
};

/* Listen's own guess (#878, src/engines/listen.js): the figure its block's temperature leans on that no fact backs. Beside
   GUESSES, not in it: every row of GUESSES is a parameter of the carry (tests/path.test.mjs, #618), and this is not.
   voices(state, level, assume) takes it as a what-if, held to its range. What its sound draws larger than life (the
   hiss and the clicks) is a drawing, not a guess: no result reads it (src/engines/lens.js cleanOne) */
export const LISTEN_GUESSES = {
  /* degrees the block warms for every watt it burns (listen.js THETA, 0.63), so the busy block runs warm and the block
     with every part busy runs hot: from a third of it (a big cooler) to about one and a half times it */
  'listen-theta': GUESS('listen', 'THETA', [0.2, 1])
};

/* the analog array's own guess (#909, src/engines/lens.js cimSigma): how far each memory cell starts off its weight at
   room temperature, the figure Fight or use physics and the fork memory that computes lean on that no fact backs here.
   Its growth with heat is not a guess (a measured array's spread, facts.json leak2-rram-tc). Beside GUESSES, not in it:
   not a parameter of the carry. physics(F, celsius, assume) and memoryFork take it as a what-if, held to its range */
export const CIM_GUESSES = {
  /* each cell's error as a share of its weight (lens.js CIM_ROOM, the lab's 2%, bits.js CIM_ERR): from a cell
     verified many times (1%) to a tenth, about what one array measured after programming (NeuRRAM: relaxation's spread
     about 2 µS of a 40 µS range after three rounds, 3.87 µS at its worst state, facts.json leak2-neurram-relax) */
  'cim-room': GUESS('lens', 'CIM_ROOM', [0.01, 0.1])
};

/* the fabs' own guesses (#928, src/data/fabs.js, read by src/engines/machine.js lineFactor): a line's figure no fact
   backs, each by the constant the machine engine exports and its range. Beside GUESSES, not in it: not a parameter of the
   carry. A guessed line widens a made part's energy: the cheap end if the guesses hold, the dear end if they fail */
export const FAB_GUESSES = {
  /* the supply a chip made on a desk runs at (fabs.js DESK_VOLTS, 5 V): no source gives the garage chip's. From 3 V to
     15 V, about what the 10 µm logic of the early 1970s ran at */
  'fab-desk-volts': GUESS('machine', 'DESK_VOLTS', [3, 15])
};

/* a way of making's guesses (#1209, #1210): the figures the factory row's turnaround and its new ways of printing lean on
   that no fact backs, each by the engine that sets it, the constant (at: an export of that engine, a dotted path into it)
   and its range. Beside GUESSES, not in it: not a parameter of the carry. tests/fabway.test.mjs checks each value lies in
   its range, and the giant fab's days a try, which lean on the mask days, inside silicon-turnaround's */
export const FAB_WAY_GUESSES = {
  /* the share of a full lot's days a layer a lone wafer keeps (fab.js FLOW_KEEP, 0.42): to be set against
     Rapidus's claimed single-wafer line once its fact is filed (#1214); from a quarter to most of it */
  'fab-flow-keep': GUESS('fab', 'FLOW_KEEP', [0.25, 0.8]),
  /* a one-wafer line's wafers a day against a lot line's (fab.js FLOW_PACE, 0.8): every wafer handled on its own */
  'fab-flow-pace': GUESS('fab', 'FLOW_PACE', [0.6, 1]),
  /* days to make a set of masks for a scanner (fab.js MASK_DAYS.euv, 21): from a week and a half to five weeks */
  'fab-mask-days': GUESS('fab', 'MASK_DAYS.euv', [10, 35]),
  /* an X-ray mask, full size and held close (MASK_DAYS.xray, 30), and a stamp's template (MASK_DAYS.stamp, 40) */
  'fab-xray-mask-days': GUESS('fab', 'MASK_DAYS.xray', [15, 60]),
  'fab-stamp-days': GUESS('fab', 'MASK_DAYS.stamp', [20, 80]),
  /* hours a beam takes to write one wafer's layer with no mask (fab.js WRITE_HOURS, 72): from half a day to two weeks */
  'fab-write-hours': GUESS('fab', 'WRITE_HOURS', [12, 336]),
  /* the finest half pitch in one print, nm: a stamp (fabloop.js NEW_SINGLE.stamp, 14) and a writing beam (5); X-rays'
     12 is Substrate's claim (facts.json xray-litho), not a guess */
  'fab-stamp-single': GUESS('fabloop', 'NEW_SINGLE.stamp', [10, 20]),
  'fab-write-single': GUESS('fabloop', 'NEW_SINGLE.write', [2, 10]),
  /* the price of a printing tool no line runs yet, millions (fabloop.js NEW_TOOLS, read at the middle of each) */
  'fab-xray-price': GUESS('fabloop', 'NEW_TOOLS.xray.usd', [5, 180]),
  'fab-stamp-price': GUESS('fabloop', 'NEW_TOOLS.stamp.usd', [10, 180]),
  'fab-write-price': GUESS('fabloop', 'NEW_TOOLS.write.usd', [10, 180]),
  /* the specks a cm² a stamp's contact adds (fabloop.js STAMP_SPECKS, 0.1): from a fifth of today's line's to five times */
  'fab-stamp-specks': GUESS('fabloop', 'STAMP_SPECKS', [0.02, 0.5]),
  /* Ensemble's learning curve (fabway.js LEARN): a new process's specks a cm² at its first try (0.5) and the share left
     after each try (0.6), falling to today's line's */
  'fab-learn-start': GUESS('fabway', 'LEARN.start', [0.2, 2]),
  'fab-learn-keep': GUESS('fabway', 'LEARN.keep', [0.4, 0.85]),
  /* the judges' own choices (fabway.js): the least a ratio must move to beat today's line (EDGE, a twentieth: from a
     hundredth to a fifth), and the most prints a layer splits over before physics says no (MAX_SPLIT, 4, as SAQP
     quarters the pitch: from 2 to 8) */
  'fab-way-edge': GUESS('fabway', 'EDGE', [0.01, 0.2]),
  'fab-max-split': GUESS('fabway', 'MAX_SPLIT', [2, 8]),
  /* the fewest wafers a real line moves together (fabway.js REAL_LOT, 5): fewer runs only on a pilot line so far; from
     two to half a lot */
  'fab-real-lot': GUESS('fabway', 'REAL_LOT', [2, 13]),
  /* the wafer (#1210, fab.js WAFERS): what a 200 mm wafer costs against a 300 mm one (0.55: from 0.4 to 0.8), and a
     half-inch one (0.004: Minimal Fab claims a hundredth to a thousandth of a fab's cost, facts.json minimal-fab); a
     half-inch line's share of a full lot's days a layer (0.07), its days of test (3), and its specks a cm² with no
     cleanroom (0.3: today's line's three times, from about today's to ten times) */
  'fab-w200-cost': GUESS('fab', 'WAFERS.w200.cost', [0.4, 0.8]),
  'fab-half-cost': GUESS('fab', 'WAFERS.half.cost', [0.001, 0.02]),
  'fab-half-keep': GUESS('fab', 'WAFERS.half.keep', [0.02, 0.3]),
  'fab-half-test': GUESS('fab', 'WAFERS.half.test', [1, 14]),
  'fab-half-specks': GUESS('fab', 'WAFERS.half.specks', [0.1, 1])
};

/* the vote engine's own guess (src/engines/vote.js voterCost): what a majority voter costs, in gate uses, grows with the
   inputs it reads. Beside GUESSES, not in it: not a parameter of the carry (tests/path.test.mjs, #618) */
export const VOTE_GUESSES = {
  /* gate uses a voter adds for each input it reads (vote.js VOTER_PER_INPUT, 0.5; voterCost k = (k + 1) / 2): a 3-input
     majority is 4 two-input NAND gates, or one complex gate, so from a quarter to a whole gate use an input */
  'vote-voter': GUESS('vote', 'VOTER_PER_INPUT', [0.25, 1])
};

/* the converter's guess (#960, src/data/converter.js ADC_FOM): the energy one conversion step of an analog-to-digital
   converter costs, read by the analog lab's chain (src/engines/analog.js CONST.fom) and the event spec's harness
   (src/engines/spec.js FOM). A round value chosen for the lab, no fact behind it; by analog, whose figure it is, and set
   in its one home, the data module (at: its export). Beside GUESSES, not in it: not a parameter of the carry */
export const ADC_GUESSES = {
  /* joules a conversion step (ADC_FOM, 20e-15, a sample of b bits costing it times 2^b): a factor of ten each side, from a
     converter among the most frugal to one ten times dearer than the lab's */
  'adc-fom': GUESS('analog', 'ADC_FOM', [2e-15, 200e-15])
};

/* the event spec's own guesses (#1200, #1201: src/engines/spec.js, src/engines/speclevels.js): the array's energy a cell,
   and how far a copy of each machine strays from its design (Ensemble's spreads), each by the engine that sets it, its
   constant and its range. Beside GUESSES, not in it: not a parameter of the carry. The array's cells' own spread is
   cim-room (CIM_GUESSES), read through bits.js CIM_ERR; Ensemble's spread dial multiplies these within their ranges
   (speclevels.js SPREAD_RANGE: from half to four times) */
export const SPEC_GUESSES = {
  /* pJ a memory cell read, or a held sample written (spec.js E_CELL, 0.01, the array's figure of paradigms.js
     cimEnergy): from a tenth of it to ten times it. Compute in memory's energy rests on it: at ten times, its work costs
     more than the spiking neurons' */
  'cim-cell': GUESS('spec', 'E_CELL', [0.001, 0.1]),
  /* the converter's offset from one copy to the next, in steps rms (speclevels.js ADC_OFFSET, 1) */
  'spec-adc-offset': GUESS('speclevels', 'ADC_OFFSET', [0.25, 4]),
  /* the converter's gain error from one copy to the next, a share rms (ADC_GAIN, 1%) */
  'spec-adc-gain': GUESS('speclevels', 'ADC_GAIN', [0.002, 0.05]),
  /* each neuron's gain off its design, a share rms (NEURON_GAIN, 5%) */
  'spec-neuron-gain': GUESS('speclevels', 'NEURON_GAIN', [0.01, 0.2]),
  /* a comparator's offset, in converter steps rms (CMP_OFFSET, 1): the spiking neurons' encoder and the array's readout */
  'spec-cmp-offset': GUESS('speclevels', 'CMP_OFFSET', [0.25, 4]),
  /* wear over years (#1237, speclevels.js WEAR): how far a part strays in one year, growing as the square root of the
     years (a random walk); no fact here follows these parts for years. A memory cell's weight, a share rms after a
     year (CELL_DRIFT, 1%): from a fifth of it to five times, a measured array's relaxation after programming
     (facts.json leak2-neurram-relax) being the nearest figure, measured after programming, not years on */
  'spec-cell-drift': GUESS('speclevels', 'CELL_DRIFT', [0.002, 0.05]),
  /* a neuron's gain, a share rms after a year (NEURON_DRIFT, 1%): from a fifth of it to five times */
  'spec-neuron-drift': GUESS('speclevels', 'NEURON_DRIFT', [0.002, 0.05]),
  /* a comparator's offset, converter steps rms after a year (CMP_DRIFT, a quarter step): the neurons' encoder, the
     array's readout and the core's converter; from a fifth of it to six times */
  'spec-cmp-drift': GUESS('speclevels', 'CMP_DRIFT', [0.05, 1.5])
};

/* a fork's trait effects computed by an engine, by gene.option (src/engines/arch.js EFFECT, effectFid): the stacked
   shape's energy and ruggedness are the tiers lab's model (src/engines/tiers.js stackShape, #482), read since season 2;
   every other option's are the architecture engine's own choices, a guess */
export const EFFECTS = { 'shape.stack': C('tiers') };
/* the cells of the grid of levels the level view draws (#876, src/data/levels.js, src/v2/levels/view.js), one mark a
   level: Principle the closed form, (kT/q)·ln 10 (the switch engine's swingLimit); Exact SkyWater's own models run in
   ngspice ahead of time and looked up (a real tool's figures, sourced; not run here, so never checked here); Ensemble
   an idea drawn, however much it computes: its wear is a guess and its chip-to-chip spread an assumption (the corners
   three spreads out), with the copy-to-copy spread from ngspice beside them; Intuition's model and what you set there
   (#1009) an idea drawn: a toy larger than life, its figures chosen to be read (src/engines/levelmodel.js TOY) */
export const GRID = {
  transistor: { principle: C('switch'), intuition: IDEA, exact: { f: 'figures', fact: 'sky130-nfet-ngspice' }, ensemble: { f: 'idea', fact: 'sky130-nfet-mismatch' } },
  /* the factory (#895, src/v2/fab5/view.js): Principle the closed form, yield to the power of the steps (fabloop);
     Intuition an idea drawn, larger than life, however much the printing engine (litho) sets its light; Engineering the
     line's factory physics (fab: queues, the bottleneck, its times per visit chosen to land on the industry's cycle
     time); Exact a real line's figures as sourced, nothing computed (fab-cycle-time and the facts beside it); Ensemble an
     idea drawn, however much it counts: every case is made of sourced figures (fab-build-region and the facts beside it,
     src/engines/fabworld.js), but how the cases fall inside each range and how far one fab strays from its region's
     average are assumptions */
  fab: { principle: C('fabloop'), intuition: IDEA, engineering: C('fab'), exact: { f: 'figures', fact: 'fab-cycle-time' }, ensemble: { f: 'idea', fact: 'fab-build-region' } },
  /* the flagship's three machines on the event spec (#1201, src/engines/speclevels.js, src/v2/levels/machines.js):
     Principle the closed form of one tick's energy (speclevels); Intuition an idea drawn, one event larger than life,
     however much the engines run it; Engineering the spec harness (spec), the same run for all three; Exact only the
     core's: the lab's own ALU slice (design), lifted to checked by the ledger where a real tool agreed on it (Yosys, a
     reality entry; src/engines/reality.js markOf, never kept here), as a challenge's mark is: the spiking neurons
     and compute in memory have no real tool yet, an open step with no mark; Ensemble an idea drawn, however much it
     runs: every copy's spread, and its wear over years, is a guess (SPEC_GUESSES, CIM_GUESSES) */
  core: { principle: C('speclevels'), intuition: IDEA, engineering: C('spec'), exact: C('design'), ensemble: IDEA },
  snn: { principle: C('speclevels'), intuition: IDEA, engineering: C('spec'), ensemble: IDEA },
  cim: { principle: C('speclevels'), intuition: IDEA, engineering: C('spec'), ensemble: IDEA }
};
