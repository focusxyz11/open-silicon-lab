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
  'design', 'bet', 'chip', 'life', 'agent', 'aichip', 'analog', 'bench', 'evolve', 'crystal', 'dope', 'fabline', 'etch',
  'litho', 'paradigms', 'grover', 'tiers', 'trigger', 'aibuild', 'clockpower', 'aiserve', 'bits', 'redundancy', 'mortal',
  'errors', 'riscv', 'halt', 'thousand', 'search', 'listen', 'corearch', 'machine', 'plan', 'noise', 'lens', 'strands',
  'timing', 'rules', 'arch', 'floorplan', 'placer', 'latch', 'sensor', 'body', 'emerge', 'time'
];
/* the mesh (src/engines/mesh.js, #827) waits for its card: a card needs its runner in src/engines/sensitivity.js, which
   that change did not touch. On a line of its own, so the list above changes without it */
NOT_YET.push('mesh');
