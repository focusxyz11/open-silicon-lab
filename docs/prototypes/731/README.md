# The world: can a new kind of computer survive long enough to get good? (#731)

A prototype, for the owner to judge by looking. The model merges; the picture waits on the branch
[`claude/proto-731`](https://github.com/focusxyz11/open-silicon-lab/tree/claude/proto-731).

## What merges
- `src/engines/world.js`: the model. It is seeded and has no `Math.random`: the same seed always gives the same history.
- `tests/world.test.mjs`: its tests.
- `WORLD_GUESSES` in `src/data/fidelity.js`: every figure the model leans on, with its range. These rows sit next to
  `GUESSES`, not inside it, because `tests/path.test.mjs` requires every row of `GUESSES` to be a parameter of the carry
  (#618). If the owner wants one table, that test's line has to be narrowed to the carry's guesses.
- No words: `npm test` rejects words that no view uses, so they wait on the branch with the lab.

## What the model is
There are two kinds of computer. The incumbent has been made for decades and is close to the limit of its kind. The
newcomer starts 4 times dearer, but its limit is a quarter of the incumbent's.

Each gets cheaper the more of it is made. This is Wright's law (`facts.json` `wright-law`): every doubling of all the
units ever made cuts the cost above the limit by a fixed share, the learning rate.

Each period (read as a quarter of a year, over 30 years):
- The newcomer's first niche buys it at any price. The niche is a market of its own, as games were for graphics chips.
  What it buys teaches the newcomer, but it does not count as share of the main market.
- In the main market, 40 buyers each choose between the two. Each weighs the log of the two costs and what others bought
  over the last year (following, after Arthur 1989), with some chance mixed in (a logit).

The newcomer **survives** a history if, over the last 3 years, it still has more than 2% of the main market, outside its
niche. A **fan** is 100 such histories.

## What it says if its guesses hold (and what it does not say)
It never says whether a real newcomer survives. It only shows what survival depends on, inside the model:

| following ↓ / niche → | 0 | 2% | 3% | 5% | 10% | 30% |
| --- | --- | --- | --- | --- | --- | --- |
| ×0 | 98 | 100 | 100 | 100 | 100 | 100 |
| ×1 (today) | 0 | 30 | 86 | 100 | 100 | 100 |
| ×1.5 | 0 | 0 | 0 | 0 | 0 | 60 |
| ×2 and more | 0 | 0 | 0 | 0 | 0 | 0 |

The table counts the histories out of 100 in which the newcomer survives, with every other figure at today's guess.
- A small niche matters a great deal when buyers follow each other a little.
- When they follow each other strongly, no niche in range saves the newcomer: the market is locked in.
- More niche never makes any history worse for the newcomer. Every history draws the same random numbers whatever the
  dials, and the test checks this history by history.

What it does not say:
- whether real buyers follow each other this much;
- whether a real niche exists, or how big it is;
- whether the newcomer's limit is really lower.

All of these are guesses (`WORLD_GUESSES`).

## History as the checker: the honest result
`lottery(WORLD_GUESSES)` looks inside the guesses' ranges for the shape of the hardware lottery (Hooker 2020): the
median history stays under 5% for at least 60% of the time, then passes one half within the next 15%. It searches in
two steps:
1. It tries 300 settings drawn evenly at random.
2. It then walks from the nearest of them. Anything it finds is confirmed on the full fan of 100.

**Found, but rarely.**
- None of the 300 random settings has the shape.
- The walk finds one in 4 of 5 seeds. Seed 1 finds it after 354 tries: learning rate 0.74, niche 2.6%, following ×0.32,
  chance 0.10, a limit 0.35 of the incumbent's, 7.9 times dearer at the start. Seed 4 finds none in 600 tries.
- Every setting found has two things in common:
  - the chance at the lowest end of its range: buyers choose almost only by cost and by each other;
  - fast learning (0.71 to 0.76).

So the model can tell history's story, but only in a corner of its guesses. Its claims rest on that corner, and the
test keeps this finding (`tests/world.test.mjs`, "history as the checker"). Today's guesses do not show the shape.

## What the owner should judge (on the branch)
![The lab at 1280, dark, with the checker's setting shown](world-1280-dark.png)
![The lab at 390, light, with a 3% niche](world-390-light.png)

The lab is *Long enough to get good*, at the Lab (`#/do/world` on the branch). Its parts:
- **The picture:** the loop, with the two dials drawn on it. Buyers buy, what is made teaches, the newcomer gets cheaper,
  buyers weigh the cost and follow each other.
- **The fan:** 100 histories of the newcomer's share, on a square-root scale so the few per cent it lives on stay
  visible. Each history is drawn as a year's average; the middle one is thick.
- **Two dials:** the first niche, and how strongly buyers follow others.
- **One line** says how many of the 100 survive and how many take over.
- **History as the checker:** a button runs the search and can load the setting it found.
- **The challenge:** at least 60 of 100 survive, with only the niche changed.

Questions for the owner:
- Does the loop read as one feedback loop?
- Does the fan read as "how often", rather than as an answer?
- Is the square-root scale clear?
- On the phone, the picture's words are small. Should the phone get only the fan?
- Should the world be reached as the last zoom out above Mind (#689), rather than as a lab at the Lab?

On the branch, `npm test` passes and the challenge is won by its smoke moves in Do mode. The full `labs` smoke section
was not run there.
