/* Parts acting together (#849, docs/TOGETHER.md): the levels the Ensemble view draws, in its one language. Data only;
   the models are the levels' own engines on the shared one (src/engines/together.js), the view is src/v2/together/,
   tests in tests/together-view.test.mjs.

   DIALS, the four dials of the Emergence question, the same at every level: scale, organization, information exchange,
   feedback. Each level names which of its model's settings each dial is, and the grid of values the view offers (each
   inside the engine's own range; the test checks). TERMS are what the level is given, not what it organizes: the
   parts' error at the block, the patterns stored and how damaged the cue is at the atom.

   LEVELS[level] { engine, dials: { <dial>: <setting> }, grid: { <setting>: [values] }, terms: { <setting>: [values] },
   start, lab }: start is where the view opens (a setting that shows the level's surprise), lab the challenge of the
   level's lab that the view leads to (the labs stay the challenges, #849). The order is the dive's, from the top:
   src/engines/way.js ENSEMBLE_AT holds the same levels for the moves, and the test keeps the two in step. */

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
