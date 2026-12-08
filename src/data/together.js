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
   (#1022) sits between the gate and the atom, as in the dive. The machine (#1062) stands above the dive: a rung of
   Your stack with no depth of the dive (way.js ENSEMBLE_ABOVE), so it comes first and its `back` is the machines'
   view, not a depth (every other level goes back to the dive at itself), and the rungs above it go back to their own
   rung of Your stack: the world to its field (#/stack/field, #1138), the mind to its mind (#/stack/mind).

   The world (#1064) and the mind (#1063) stand above the machine, in the rungs' order (way.js ENSEMBLE_ABOVE).

   The world, the mind, the chip and the machine are judged by their engines' own judge (src/engines/together-world.js,
   together-mind.js, together-chip.js and together-machine.js judge, read through src/v2/together/model.js judgeOf):
   challenge { at } names the setting your best is kept by (the budget of tries at the world; the share of hard
   questions at the mind; the job's size at the chip; the share of hard sounds and the accuracy asked at the machine),
   higher when more is better (the world's share of histories with a new kind alive; elsewhere a cost, less is better),
   and the field's best is the engine's, worked out at that setting, never typed here. */

export const DIALS = ['scale', 'organization', 'exchange', 'feedback'];

export const LEVELS = {
  /* tries shared over the kinds of computer (#1064, src/engines/together-world.js, wrapping src/engines/world.js): a
     budget of tries (people's and agents', a team each) shared over the carriers, each tried carrier facing today's
     computer in the world's one market for thirty years. In line: a kind still alive at the horizon. It opens at today's
     habit, every try on today's computer, which keeps no new kind alive: the challenge is a split that keeps one alive in
     more histories than the field's best split at your budget. The split by hand (rule 'split') is set on the carriers in
     the picture, a step an eighth of your tries; split holds it (the engine's counts) */
  world: {
    engine: 'together-world',
    dials: { scale: 'tries', organization: 'rule', exchange: 'exchange', feedback: 'rounds' },
    grid: { tries: [8, 16, 32, 64], rule: ['all', 'spread', 'gaps', 'split'], exchange: [0, 0.5, 1], rounds: [1, 2, 3, 4] },
    terms: {},
    start: { tries: 32, rule: 'all', exchange: 0, rounds: 1 },
    lab: null,
    back: '#/stack/field',
    challenge: { at: ['tries'], higher: true }
  },
  /* small models and a big one answering together (#1063, src/engines/together-mind.js): k small models and the budget's
     70-billion-parameter model over a seeded stream of 40 questions, a share of them hard. In line: a question answered
     right. It opens at a vote of fifteen of the largest small models, which costs more energy than the big model alone
     and gets fewer right: the challenge is as many right as the big model alone for less energy a right answer than
     the field's best (the routers' cascade, worked out by the engine). Judged on both, never on accuracy alone */
  mind: {
    engine: 'together-mind',
    dials: { scale: 'k', organization: 'org', exchange: 'exchange', feedback: 'agree' },
    grid: { k: [1, 3, 5, 7, 9, 12, 15], org: ['vote', 'cascade', 'alone'], exchange: [0, 0.1, 0.3, 0.6], agree: [0.5, 0.6, 0.75, 0.9, 1] },
    terms: { small: [1e9, 3e9, 8e9, 13e9], hard: [0, 0.1, 0.3, 0.5] },
    start: { k: 15, org: 'vote', exchange: 0, agree: 0.5, small: 13e9, hard: 0.3 },
    lab: null,
    back: '#/stack/mind',
    challenge: { at: ['hard'] }
  },
  /* a machine's forms acting as one (#1062, src/engines/together-machine.js): the hearing aid's sound filter served by a
     team of up to three of its forms at once (the machine engine's own forms, energies and rules, src/engines/machine.js,
     read only), over a seeded stream of 240 sounds, easy or hard. In line: a sound answered right. It opens at the
     team that answers every sound together (a vote of computing in memory and a fabric rewired by bits), which is right
     but dearer than the fabric alone: the challenge is a team cheaper than the best single form at the accuracy asked.
     A team is written as its forms joined by commas (the engine's own ids) */
  machine: {
    engine: 'together-machine',
    dials: { scale: 'forms', organization: 'rule', exchange: 'trust', feedback: 'check' },
    grid: { forms: ['matter:cim', 'liquid:fpga', 'matter:cim,liquid:fpga', 'matter:spikes,liquid:fpga', 'matter:cim,matter:spikes,liquid:fpga', 'matter:cim,matter:spikes,matter:light'],
      rule: ['vote', 'handoff'], trust: [0.5, 0.7, 0.8, 0.9, 0.95], check: [0, 50, 20, 5] },
    terms: { hard: [0, 0.1, 0.2, 0.4], bar: [0.95, 0.99, 0.995] },
    start: { forms: 'matter:cim,liquid:fpga', rule: 'vote', trust: 0.8, check: 0, hard: 0.2, bar: 0.99 },
    lab: null,
    back: '#/machines/hearing',
    challenge: { at: ['hard', 'bar'] }
  },
  /* cores sharing one job (#1061, src/engines/together-chip.js): the gate's density task over a ring of cells, split
     across cores that must hear their neighbours' edges, judged by time x energy at the same answers as one core. In
     line: a cell holding the one core's answer; a core in line when its whole stretch holds it. It opens at 32 cores in
     the textbook split (an exchange and a check every round), which loses to one core: more cores mostly wait */
  chip: {
    engine: 'together-chip',
    dials: { scale: 'cores', organization: 'share', exchange: 'depth', feedback: 'check' },
    grid: { cores: [1, 2, 4, 8, 16, 32, 64], share: ['halo', 'shared', 'stale'], depth: [1, 2, 4, 8, 16], check: [1, 2, 4, 16, 32] },
    terms: { n: [49, 149, 299, 599] },
    start: { cores: 32, share: 'halo', depth: 1, check: 1, n: 599 },
    lab: null,
    challenge: { at: ['n'] }
  },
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
