# Parts acting together

A note so the prototypes (#802, #803), the decision (#804) and later work share one frame. Status: **the framing is the owner's (2 December 2026); the proposal is open (#804), not decided.** The shared engine is `together.js` (#801).

## The owner's framing (2 December 2026)

The agent-based model is there to **connect the lab's resources and processes**. The key is the move from **traditional** to **AI-native and physics-native**: AI does optimization and simple tasks very well, and the challenge is how to **reorganize and redefine**. Industry-level ideas (markets, firms, supply chains) were set aside as not covering what is expected; the work goes back to the core questions. This moves the idea of #689 and #731 from "the world above the stack" to parts acting together at every level.

## The proposal (open, #804)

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

Options in #804: (1) a third core visual system, beside the dive (scale) and Your stack (composition), showing what parts do together over time; (2) a lens at each level, each a lab sharing `together.js` (recommended for now, the default); (3) only the world (#731). Decided after looking at #802 and #803.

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

## What is open

#804 (the third system or a lens), and the redefinition of the chip's life loop (the discussion issue filed the same day; see also #806, #807).
