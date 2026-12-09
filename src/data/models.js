/* Model cards (#669, docs/SYSTEM.md 4b "What a model card holds"): the four marks of how true a thing is say how far a
   picture goes; a card says where a model's answer can be trusted. One card per engine, data only: no numbers that an
   engine already holds and no words (the words are model.* in src/i18n/en/atlas.json). Imports nothing, so anything
   may read it (the Efficiency lens reads RIVALS; nothing on the first page does).

   A card: { assumes, holds, keys, fixed, out, rival? }
     assumes  what the model takes as given, each a word (model.<engine>.assumes.<id>);
     holds    the conditions where its answer holds (a word), beside the ranges of its inputs, which the engine owns
              and src/engines/sensitivity.js reads (never written here a second time);
     keys     the inputs that are numbers: each is nudged by NUDGE either way through the engine, and the outputs that
              move most are ranked, output by output (src/engines/sensitivity.js modelOf). Nothing about sensitivity is
              written by hand: the ranking and the band (the least and most each output reached under the nudges) are
              computed every time;
     fixed    the inputs that are choices, not numbers (a library, a number of stages): not nudged, said so;
     out      the outputs ranked;
     rival    a model for the same question that answers differently (RIVALS), when there is one.
   The engines are fidelity.js ENGINES' ids. An engine without a card yet is in NOT_YET, so a new engine is never
   forgotten (tests/models.test.mjs). */

/* how far each input is nudged, either way: a tenth of its value (a whole number moves at least one whole step) */
export const NUDGE = 0.1;

export const CARDS = {
  /* the carry (src/engines/path.js): today's computer, the lab's example, carried from the atom to the mind; its inputs
     the supply voltage (a fine setting) and the four guesses it leans on (fidelity.js GUESSES, set by carry's assume) */
  path: {
    assumes: ['model.path.assumes.today', 'model.path.assumes.guesses', 'model.path.assumes.n45'],
    holds: 'model.path.holds',
    keys: ['V', 'gate-wire', 'block-trip', 'heat-limit', 'bond-rate'],
    fixed: ['mat', 'shape', 'mech', 'care', 'lib', 'adder', 'vote', 'regs', 'stages', 'ui', 'bits', 'pitch', 'sink'],
    out: ['energy', 'aps', 'right', 'moving', 'heat']
  },
  /* the engines your chip is designed and made by (#828): the studio's design, then the line's stations, each card
     starting from the lab's example (src/engines/sensitivity.js RUNS). The design engine (src/engines/design.js): the
     lab's example design, built and timed against the lab's example clock; the text and the job are choices */
  design: {
    assumes: ['model.design.assumes.n130', 'model.design.assumes.lib', 'model.design.assumes.wires'],
    holds: 'model.design.holds',
    keys: ['period'],
    fixed: ['p', 'code', 'node'],
    out: ['slack']
  },
  /* the print (src/engines/litho.js euv): an EUV scanner at the line's dose, its light, mirrors and dose */
  litho: {
    assumes: ['model.litho.assumes.photons', 'model.litho.assumes.mirrors', 'model.litho.assumes.overhead'],
    holds: 'model.litho.holds',
    keys: ['power', 'reflect', 'mirrors', 'dose'],
    fixed: ['route', 'resist'],
    out: ['wph', 'noisePct']
  },
  /* the line's own steps (src/engines/fabline.js): a via landing on the wire below it, and the cleanroom's air */
  fabline: {
    assumes: ['model.fabline.assumes.normal', 'model.fabline.assumes.iso', 'model.fabline.assumes.alone'],
    holds: 'model.fabline.holds',
    keys: ['shift', 'sigma', 'size'],
    fixed: ['clean', 'mode'],
    out: ['p', 'perM3']
  },
  /* the die at Test (src/engines/chip.js dieOf): how many dies a wafer holds, how many no speck lands on, and the cost */
  chip: {
    assumes: ['model.chip.assumes.poisson', 'model.chip.assumes.edge', 'model.chip.assumes.fixed'],
    holds: 'model.chip.holds',
    keys: ['area', 'defects', 'pace'],
    fixed: ['wafer'],
    out: ['dies', 'yield', 'cost']
  },
  /* the package (src/engines/tiers.js): the stacked shape at the lab's example package, its heat and its links */
  tiers: {
    assumes: ['model.tiers.assumes.steady', 'model.tiers.assumes.job', 'model.tiers.assumes.rate'],
    holds: 'model.tiers.holds',
    keys: ['rb', 'rd', 'rate'],
    fixed: ['tiers', 'pitch', 'sink'],
    out: ['rise', 'need']
  },
  /* the light mesh (src/engines/mesh.js, #844): a table of weights set on interferometers, the 4-input mesh at the lab's
     2 degrees of phase noise; the table and its seed are choices */
  mesh: {
    assumes: ['model.mesh.assumes.lossless', 'model.mesh.assumes.gauss', 'model.mesh.assumes.rect'],
    holds: 'model.mesh.holds',
    keys: ['noise', 'n'],
    fixed: ['table', 'seed'],
    out: ['fidelity']
  },
  /* the switch (src/engines/switch.js): an invented material's four dials, from where they start (silicon's values) */
  switch: {
    assumes: ['model.switch.assumes.compact', 'model.switch.assumes.room', 'model.switch.assumes.band'],
    holds: 'model.switch.holds',
    keys: ['eg', 'me', 'mh', 'dit'],
    fixed: ['shape', 'mech'],
    out: ['swing', 'vmin', 'energy', 'speed']
  },
  /* the energy of one answer (src/engines/budget.js): the plan's numbers, from today's plan */
  budget: {
    assumes: ['model.budget.assumes.job', 'model.budget.assumes.n45', 'model.budget.assumes.alone'],
    holds: 'model.budget.holds',
    keys: ['clock', 'volt', 'batch', 'adcBits', 'pue'],
    fixed: ['home', 'precision', 'cim', 'optics'],
    out: ['total'],
    rival: 'energy'
  }
};

/* Rival models: two models of the same question that give different answers, both kept and both shown, with the one
   assumption that differs (differs: an input of the engine) and why it matters (why: a word). Each side is a set of
   that input; the answers are computed by the engine (src/engines/sensitivity.js rivalOf), never typed.
   energy: the energy of one AI answer. Alone: one person at a time, every answer reading all the weights itself (the
   Efficiency lens's start, budget.js PLAN). Served: the prompts of several people sharing each reading of the weights,
   as a data centre serves them. The served batch is the lab's guess: the whole number of people at which the 45 nm
   model comes nearest the median prompt Google measured (fact: facts.json ai-prompt-energy; tests/models.test.mjs
   checks it is the nearest and within a tenth, so the pair breaks if the engine drifts). It is fitted to that one
   measurement, so it is a guess, not a check. Which of the two the lens starts from is the
   owner's choice (docs/STATUS.md); until then the main line stays alone and served is the second line. */
export const RIVALS = {
  energy: { engine: 'budget', out: 'total', differs: 'batch', alone: { batch: 1 }, served: { batch: 14 }, fact: 'ai-prompt-energy', why: 'model.rival.energy.why' }
};

/* the engines (fidelity.js ENGINES) that have no card yet */
export const NOT_YET = [
  'bet', 'life', 'agent', 'aichip', 'analog', 'bench', 'evolve', 'crystal', 'dope', 'etch',
  'paradigms', 'grover', 'trigger', 'aibuild', 'clockpower', 'aiserve', 'bits', 'redundancy', 'mortal',
  'errors', 'riscv', 'halt', 'thousand', 'search', 'listen', 'corearch', 'machine', 'plan', 'noise', 'lens', 'strands',
  'timing', 'rules', 'arch', 'floorplan', 'placer', 'latch', 'sensor', 'body', 'emerge', 'time',
  /* gates that vote (#802) */
  'vote',
  /* the factory at its levels (#895): the loop's closed form, and the line's factory physics */
  'fabloop', 'fab',
  /* a way of making and how fast a fab learns (#1209, #1210) */
  'fabway',
  /* spins that remember (#803) */
  'settle',
  /* machines that build machines (#908) */
  'generations',
  /* the dark silicon budget (#1160) */
  'dark',
  /* the event spec's harness (#667, #1200) and its machines' closed forms at their levels (#1201) */
  'spec', 'speclevels'
];
