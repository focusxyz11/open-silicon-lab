/* Parts acting together (#849, docs/TOGETHER.md): the levels the Ensemble view draws, in its one language. Data only;
   the models are the levels' own engines on the shared one (src/engines/together.js), the view is src/v2/together/,
   tests in tests/together-view.test.mjs.

   DIALS, the four dials of the Emergence question, the same at every level: scale, organization, information exchange,
   feedback. Each level names which of its model's settings each dial is, and the grid of values the view offers (each
   inside the engine's own range; the test checks). TERMS are what the level is given, not what it organizes: the
   parts' error at the block, the patterns stored and how damaged the cue is at the atom.

   LEVELS[level] { engine, dials: { <dial>: <setting> }, grid: { <setting>: [values] }, terms: { <setting>: [values] },
   start, lab, challenge? }: start is where the view opens (a setting that shows the level's surprise), lab the
   challenge of the level's lab that the view leads to (the labs stay the challenges, #849), or null where the level's
   challenge is the view's own (challenge, at the gate). The order is the dive's, from the top. src/engines/way.js
   ENSEMBLE_AT holds the levels the address and the dive's door know; the door (src/v2/together/portal.js) and the
   view's glue read LEVEL_IDS here too, so a level added here opens before it is added there (#1021). The switch
   (#1022) sits between the gate and the atom, as in the dive. */

export const DIALS = ['scale', 'organization', 'exchange', 'feedback'];

export const LEVELS = {
  /* gates that vote (#802, src/engines/vote.js): a chain of noisy gates, each copied into a bundle restored by noisy
     majority voters (von Neumann 1956). In line: a line that carries the right bit */
  block: {
    engine: 'vote',
    dials: { scale: 'copies', organization: 'wiring', exchange: 'inputs', feedback: 'stages' },
    grid: { copies: [1, 3, 5, 9, 15, 25, 49, 99], wiring: ['random', 'ring', 'shared'], inputs: [1, 3, 5, 7, 9], stages: [0, 1, 2, 3, 4] },
    terms: { error: [0.005, 0.01, 0.02, 0.05, 0.1, 0.15] },
    start: { copies: 9, wiring: 'random', inputs: 3, stages: 1, error: 0.02 },
    lab: 'chain'
  },
  /* cells with local rules (#1021, src/engines/cells.js): a ring of cells, each seeing only its neighbours, asked to
     agree on what most of them started as (the density task). In line: a cell holding the start's majority. It opens
     at the plain local vote, which freezes into blocks and never agrees: the challenge is to find a rule that does.
     challenge: the terms it is judged at (best kept per scale), and the field's bars, each a fact of facts.json
     (best: the best rules known; classic: GKL; none: no rule of two states always does it; clock: two rules in turn
     always do, with a clock every cell hears). The view credits a rule (never a clocked one) when its fan beats your
     best, or when even the low end of its range beats the field's */
  gate: {
    engine: 'cells',
    dials: { scale: 'n', organization: 'rule', exchange: 'reach', feedback: 'rounds' },
    grid: { n: [49, 99, 149, 299], rule: ['vote', 'lean', 'relay'], reach: [1, 2, 3], rounds: [0.25, 0.5, 1, 2] },
    terms: { noise: [0, 0.001, 0.002, 0.005, 0.01] },
    start: { n: 149, rule: 'vote', reach: 3, rounds: 2, noise: 0 },
    lab: null,
    challenge: { n: 149, noise: 0, best: 0.89, bestFact: 'density-best', classic: 0.82, classicFact: 'density-gkl', none: 'density-impossible', clock: 'density-two-rules' }
  },
  /* p-bits sampling from noise (#1022, src/engines/pbitnet.js): probabilistic bits on a graph of three bonds each, each
     flipping at random, leaning away from what its neighbours hold, so together they sample the biggest cut. In line:
     a p-bit with most of its bonds cut. It opens with every p-bit at once, the fastest clock, which swings and rarely
     finds it: the challenge is to find the biggest cut in PASS histories of 100 in the fewest clock ticks.
     challenge: the scale it is judged at, and the textbook's bar (one p-bit at a time, Gibbs) at each scale: the fewest
     ticks over the grid's betas and sweeps that pass, worked out by the engine (pbitnet.textbook; the test checks).
     The facts: refereed p-bit networks still work out each bit's input in ordinary logic (logic), what a sample costs is
     the model's guess (energy), the parallel order engineers use (colour). The view credits a setting whose fan passes
     in fewer ticks than your best at that scale, or than the textbook's. Its lab: Let the noise compute (#/do/noise),
     the same p-bits factoring a number */
  switch: {
    engine: 'pbitnet',
    dials: { scale: 'n', organization: 'order', exchange: 'beta', feedback: 'sweeps' },
    grid: { n: [8, 12, 16, 20], order: ['all', 'turn', 'colour'], beta: [0, 0.5, 1, 2, 4], sweeps: [10, 25, 50, 100, 200] },
    terms: { spread: [0, 0.2, 0.5, 1] },
    start: { n: 16, order: 'all', beta: 2, sweeps: 50, spread: 0 },
    lab: 'noise',
    challenge: { n: 16, textbook: { 8: 80, 12: 120, 16: 400, 20: 1000 }, logic: ['pbits-factor-2019', 'pbits-tsp-2024'], energy: 'carrier-extropic', colour: 'pbits-colour-2022' }
  },
  /* spins that settle (#803, src/engines/settle.js): coupled spins store patterns and recall one from a damaged cue
     (Hopfield 1982). In line: a spin that agrees with the stored pattern. 'all' hears everyone (n - 1) */
  atom: {
    engine: 'settle',
    dials: { scale: 'n', organization: 'wiring', exchange: 'hears', feedback: 'follow' },
    grid: { n: [36, 64, 144, 256, 400], wiring: ['all', 'near'], hears: [4, 8, 16, 32, 'all'], follow: [0.5, 1, 2, 5, 10, 20] },
    terms: { patterns: [1, 2, 4, 8, 16, 24, 32], flip: [0, 0.1, 0.2, 0.3, 0.4] },
    start: { n: 144, wiring: 'all', hears: 'all', follow: 10, patterns: 16, flip: 0.2 },
    lab: 'settle'
  }
};
export const LEVEL_IDS = Object.keys(LEVELS);

/* the fan: how many histories, from which seed, and how many are run before the picture is drawn again (the rest in
   idle moments, so a dial never waits for the whole fan) */
export const FAN = { k: 100, seed: 1, chunk: 10 };
