# Spins that remember: coupled spins that settle store memories (#803)

> Joined the labs as built, 3 December 2026 (the owner's decision): the lab `settle` is on `main`. The notes below are the prototype's, kept as they were.

A prototype, for the owner to judge by looking. The model merges (PR from `claude/evening-settle`); the picture waits
on this branch, [`claude/proto-803`](https://github.com/focusxyz11/open-silicon-lab/tree/claude/proto-803).

## What merges
- `src/engines/settle.js`: the model, on `src/engines/together.js` (#801). Seeded, no `Math.random`, imports only
  `together.js`.
- `tests/settle.test.mjs`: its tests, with the capacity check.

## What the model is
- `n` spins, each up or down, on a square grid. Each spin hears some others: anyone at all, or its nearest neighbours
  on the grid (wrapped round at the edges).
- `P` random patterns are stored in the couplings by the Hebbian rule: two spins that agree in a pattern pull each
  other the same way.
- A history starts from a stored pattern with a tenth of its spins flipped (the damaged cue). Each sweep, every spin,
  in a random order, turns towards the pull of the others, with noise.
- A history **recalls** when its last overlap with the pattern is 0.9 or more (1 is the pattern exactly). A fan is 100
  histories; each draws its own patterns and its own luck.

The four dials of Emergence: how many spins (scale), the wiring (organization), how many others each spin hears
(information exchange), how strongly each follows the others against the noise (feedback). Plus how many patterns
are stored.

## The check: how many memories the spins hold
With everyone wired to everyone and little noise, large networks of this kind stop recalling at about **0.14 patterns
per spin** (Amit, Gutfreund and Sompolinsky 1985, [doi:10.1103/PhysRevLett.55.1530](https://doi.org/10.1103/PhysRevLett.55.1530));
Hopfield estimated about 0.15 from his simulations (1982, [doi:10.1073/pnas.79.8.2554](https://doi.org/10.1073/pnas.79.8.2554)).
On this branch the figure is in `facts.json` as `hopfield-capacity` (peer-reviewed), since the lab's words quote it.

What the model finds (seed 1, following ×10, 20 sweeps, 100 histories). Collapse is the first number of patterns at
which fewer than half of the histories recall:

| spins | patterns at collapse | per spin |
|---|---|---|
| 100 | 18 | 0.180 |
| 144 | 24 | 0.167 |
| 256 | 40 | 0.156 |
| 400 | 63 | 0.158 |
| 576 | 83 | **0.144** |

It falls towards 0.14 as the spins grow; small networks hold a little more than the large-network limit. The test
pins 400 and 576 spins.

The challenge's own figure, 90 of 100 histories recalling, at 144 spins:
- everyone wired: 16 patterns (0.11 per spin);
- neighbours only, the nearest 48 for each: 8;
- neighbours only, the 8 round each spin: 2.

## The picture (on this branch)
![The lab at 1280, dark: 24 patterns in 144 spins, everyone wired; 43 of 100 histories recall](settle-1280-dark.png)
![The lab at 390, light: 20 patterns in 144 spins; 72 of 100 recall](settle-390-light.png)
![Neighbours only, the eight round each spin: none of 100 recall even 8 patterns](settle-near-1280-dark.png)

The lab is *Spins that remember*, at the atom, with the other strange ways to compute (`#/do/settle`). Its parts:
- **Three squares of spins**, flat, not 3D. The stored pattern comes first; the middle spin and those it hears are
  outlined. Then the damaged cue, then where the middle history settled, with its match.
- **The fan:** 100 histories of the match, sweep by sweep. Those that recall are in colour; the middle one is thick.
  The dashed line is where a history counts as recalled.
- **Five dials:** the four of Emergence, and the patterns stored. Two gauges: histories that recall, and patterns per
  spin.
- **The challenge (Do):** at least 0.1 patterns per spin with 90 of 100 recalling. The lab keeps your best with
  everyone wired and with neighbours only, so the cost of the cheaper wiring shows.
- **Look:** the frame's Look is the atom's own level (the dive's crystal), where this lab is one of its Do challenges.
  The lab has no separate Look picture; the squares and the fan are its picture.

## Questions for the owner
- Do the three squares read as "store, damage, settle back"? Or should the picture show one square settling over
  time (a slider or a play button) instead of three?
- Should the spins be drawn as small magnets (arrows) rather than lit and dark squares, so that it reads as a magnet
  as well as a memory?
- Is the atom the right home? The question from the field (`hopfield`) is filed at the block; the issue puts this at
  the bottom of the stack.
- Is the goal (0.1 patterns per spin) right, or should it ask for as many as you can, with a record?
- Neighbours only holds very few patterns at these sizes. Is that the lesson the owner wants, or should the lab also
  show what neighbours only does well (cheap wires, local work)?
- On the phone the whole lab shows, squares and fan. Should the phone get only the fan?

## What was checked
- `npm test` passes on this branch and on `claude/evening-settle`; `node --check` on every new file.
- The challenge is won by its smoke moves (144 spins, following ×20, 15 patterns: 95 of 100 recall), checked in a
  browser at 1280 px. The full `labs` smoke section was not run.
- 1280 × 820 dark and 390 × 844 light: no sideways scroll, no page errors.
