# Parts acting together

A note so the prototypes (#802, #803), the decision (#804) and later work share one frame. Status: **decided by the owner on 3 December 2026 (#804, option 1): parts acting together is the third core visual system, the *Ensemble* level of the grid; its first two levels, the block and the atom, are built (#849, 7 December 2026).** The shared engine is `together.js` (#801).

## The owner's framing (2 December 2026)

The agent-based model is there to **connect the lab's resources and processes**. The key is the move from **traditional** to **AI-native and physics-native**: AI does optimization and simple tasks very well, and the challenge is how to **reorganize and redefine**. Industry-level ideas (markets, firms, supply chains) were set aside as not covering what is expected; the work goes back to the core questions. This moves the idea of #689 and #731 from "the world above the stack" to parts acting together at every level.

## The proposal (#804, decided: option 1)

A traditional computer keeps its parts apart; a native one lets parts act together, and capabilities emerge.

| Level | Agents | What emerges |
|---|---|---|
| Atom | coupled spins | a settled state |
| Switch | p-bits sampling from noise | a computed answer |
| Gate | cells with local rules | a pattern |
| Block | gates that vote | an answer no gate has |
| Chip | cores, spiking neurons | throughput, a spike code |
| Machine | thousands of chips | a service that routes round failure |
| Mind | neurons, AI agents | behaviour no part has |
| World | people, firms, agents (#731) | which kind of computer wins |

Options in #804: (1) a third core visual system, beside the dive (scale) and Your stack (composition), showing what parts do together over time; (2) a lens at each level, each a lab sharing `together.js`; (3) only the world (#731). The owner chose (1) on 3 December 2026, after looking at #802 and #803.

## The four dials

From the *Emergence* question, the same at every level: **scale, organization, information exchange, feedback.**

## The rules every level keeps

- The four tests of #689: it serves a core question, uses the same objects, is checked against something (an engine, a real tool or history), and is drawn in the one world.
- One shared engine (`together.js`, #801).
- Agents are seeded and rule-based; people and AI agents act on the model from outside.
- Checked against **several patterns, not one** (pattern-oriented modelling).
- A fan of histories says *how often*, never *what will happen*.

## The research behind it

- Grimm et al., 2005, "Pattern-oriented modeling of agent-based complex systems: lessons from ecology", *Science* 310: [doi:10.1126/science.1116681](https://doi.org/10.1126/science.1116681). Check against several patterns.
- Malerba, Nelson, Orsenigo and Winter, 1999, "History-friendly models of industry evolution: the computer industry", *Industrial and Corporate Change*. Models of the computer industry checked against its history.
- Arthur and Polak, 2006, "The evolution of technology within a simple computer model", *Complexity*. Technology grown from NAND circuits by combination.
- Hooker, 2020, "The hardware lottery": [arXiv:2009.06489](https://arxiv.org/abs/2009.06489). Ideas win by fitting the hardware at hand.
- Larooij and Törnberg, 2025, on validation as the central challenge of generative (LLM-driven) agent models. Author, year and subject only; the title is to be checked before it is linked.

## The block: gates that vote (#802)

`src/engines/vote.js` (tests `tests/vote.test.mjs`): a chain of 50 noisy gates, each copied into a bundle restored by noisy majority voters (von Neumann 1956), the four dials as copies, wiring, inputs per voter and restoring rows. It shows von Neumann's threshold: in the model, three-input voters with one restoring row stop saving the chain at a part error of about 0.09 (0.085 found by the fan with 99 copies, 0.092 for a bundle too large to count); as the rows grow it rises toward 1/6, the threshold of noisy three-input majority voting (Hajek and Weller 1991). The picture waits on the branch `claude/proto-802` (`docs/prototypes/802/` there).

## The view (#849, built 7 December 2026)

`#/together/<level>` (`src/v2/together/view.js`, its models read in one way by `src/v2/together/model.js`, the levels'
data `src/data/together.js`, its words the `together` area, `tg.*`, its styles `src/styles/together.css`; tests
`tests/together-view.test.mjs`). It is the grid's *Ensemble* level (`docs/ONE-WORLD.md` §4): opened from the dive at
the block or the atom by a door over the picture (`src/v2/together/portal.js`, mounted by the frame), it shows the same
level with many of its parts acting together over time, and leads back to the dive at that level and to the level's
lab, which stays its challenge.

One picture language, the same at both levels (2.5D, flat on purpose; every label HTML):
- **The parts**: a grid of agents at the moment you pick, each **in line** with the whole's right answer (ink) or not
  (warm): a line carrying the right bit, a spin agreeing with the stored pattern. One part in the middle is ringed,
  with lines to the parts it listens to: its local rule, drawn (a voter's lines, a spin's neighbours or everyone).
  Play runs the moment from the start; the slider holds one.
- **The fan**: a hundred seeded histories, each the share of parts in line over time, coloured by how it ended
  (the accent ended well, warm did not), the median through them, the level's own bar dashed. It is run ten
  histories at a time in idle moments and drawn as it fills, so a dial never waits for it.
- **How often**: how many of the hundred ended well, with the range that count allows (the Wilson interval, 95%,
  `range` in `together.js`), and at the block the same chain with no copies on the same seeds and the energy of both
  (a voter's cost is the vote engine's guess, said so).
- **The local rule** in one sentence, from the dials as they stand.
- **The four dials** (scale, organization, information exchange, feedback), each named with what it is at the level,
  and **what the level is given** (its terms).

| | Scale | Organization | Information exchange | Feedback | Given | Ends well |
|---|---|---|---|---|---|---|
| Block (`vote.js`) | lines in a bundle | how voters are wired | lines a voter reads | restoring rows | a part's error | the chain's bit right |
| Atom (`settle.js`) | spins | who a spin hears | others each spin hears | how hard a spin follows | patterns stored, the cue's damage | the pattern recalled |

The picture of the parts is the fan's first history, moment by moment (`trace` in `together.js`), and the fan is the
engines' own, value for value (the test checks both). The block opens at nine lines, where copying wins; three lines do
worse than none, which a visitor can find. Not yet: the other levels (switch, gate, chip, machine, mind, the world),
one task each; the grid's rows for the block and the atom in `src/data/levels.js`, so the level strip reaches the view;
the view's own section in CI (its checks stand in `scripts/smoke/ways.mjs` until the owner gives the `together`
section its line).

## What is open

The redefinition of the chip's life loop (the discussion issue filed the same day; see also #806, #807).
