# Gates that vote: how can a whole be more reliable than its parts? (#802)

> Joined the labs as built, 3 December 2026 (the owner's decision): the challenge `chain` is the second of the lab `vote`, and the picture is on `main`. The notes below are the prototype's, kept as they were.

This is a prototype for the owner to judge by looking. The model merges (PR #832: `src/engines/vote.js`, `tests/vote.test.mjs`). The picture stays on this branch, `claude/proto-802`, and is not merged.

## What the model is
- **The chain.** A chain of 50 gates passes one bit along. Each gate fails now and then, with the parts' error, and a failure flips the bit.
- **The bundles.** Each gate can be copied into a bundle of lines. After the gate come rows of majority voters (von Neumann's multiplexing). Each voter reads a few lines and passes on what most of them say.
- **The voters are parts too.** They fail as often as the gates, and so does the one output voter that reads the bundle at the end.
- **The four dials** come from the Emergence question:
  - copies (scale);
  - wiring (organization): *mixed* is von Neumann's random orderings, *neighbours* reads the nearest lines, *all the same* means every voter reads the same lines;
  - inputs per voter (information exchange);
  - rows of voters after each gate (feedback).
- **What it gives.** A fan of 100 seeded histories: how many end right, beside the same chain with no copies on the same seeds, and the cost of each in gate uses.

## The threshold: where it falls, and the literature
The model shows the threshold, as von Neumann's result says it must.

Three-input voters, one row, mixed wiring, seed 1:

| copies | copying stops saving the chain at a part error of |
| --- | --- |
| 9 | 0.04 |
| 27 | 0.065 |
| 99 | **0.085** |
| too many to count | 0.0918, worked out from the formula (1 - 1.5^(-1/2)) / 2 |

- "Stops saving" means the bundle ends right in fewer than 75% of 40 histories.
- The fan's threshold closes in on the large-bundle value as copies grow.
- Above it, 99 copies do no better than the bare chain: both end right in about half the histories.
- More rows and more inputs raise the threshold:
  - 2 rows: 0.095 found, 0.118 for the large bundle;
  - 5 inputs: 0.11 found, 0.135 for the large bundle.
- As the rows grow, the large-bundle threshold rises toward **1/6 (about 0.167)** for three-input voters, and toward 1/2 - 2^(k-2) / (k · C(k-1, (k-1)/2)) for k inputs. That is 0.233 for five inputs.
- **The literature:**
  - 1/6 is the threshold for computing with noisy three-input gates: B. Hajek and T. Weller, "On the maximum tolerable noise for reliable computation by formulas", *IEEE Transactions on Information Theory*, 1991.
  - The k-input formula is from W. Evans and L. Schulman, "On the maximum tolerable noise of k-input gates for reliable computation by formulas", *IEEE Transactions on Information Theory*, 2003.
  - Both results are for formulas, which are trees of noisy gates, and not exactly for von Neumann's bundles. The model's own limit agrees with them; the model was not fitted to them.
  - I did not quote a figure from von Neumann's 1956 paper itself, because I could not check it here.
- No literature figure is shown on the page, so nothing went into `facts.json`. The page shows only the engine's own large-bundle threshold for the dials as set.

How wiring changes the threshold (99 copies, three inputs, one row):
- mixed: 0.085;
- neighbours: 0.05;
- all the same: 0.02.

With "all the same", the voters are one vote copied, so 99 copies do no better than 9.

## The challenge (Do)
- **The goal:** the chain ends right in at least 90 of 100 histories, with parts that fail at least one use in 50, on at most 1,100 gate uses.
- **Where the budget comes from:** it is the cheapest winning setting the engine finds on its grid, rounded up to a hundred. That setting is 5 copies, 5 inputs and 1 row: 97 of 100 right for 1,003 gate uses. The bare chain is 66 of 100 right for 50 gate uses.
- With 5 copies and 5 inputs, every voter reads every line, so the wiring does not matter there.
- The win is the engine's verdict (`verdict`), not a dial's position.

## Where it is on the branch
- It is the second challenge of the existing lab `vote`: *Gates that vote*, at the studio's Gates level, `#/do/chain`.
- A lab named `vote` already existed (*Six flaky parts, one reliable chip*, `src/engines/redundancy.js`, the same `vn` question). So the new challenge went into `src/v2/labs/vote.js` (kind `vchain`), `src/styles/labs/vote.css` and a grower in `src/v2/growers/vote.js`. Its words use the prefix `vote.*`.
- Look mode shows the Gates level as before; the challenge is reached from Do.

![Do at 1280, dark: 21 copies with one row of voters; the energy is over budget](vote-1280-dark.png)
![Do at 390, light: the cheapest win, 97 of 100 for 1,003 gate uses](vote-390-light.png)

**The picture:**
- On the left, the bundle: up to 9 of its lines, the gate on each, each row of voters, and the lines each voter reads. You can see how the wiring changes between mixed, neighbours and all the same.
- On the right, the fan: how many of the 100 histories have each share of wrong lines after each gate, shaded darker where there are more. The histories that ended wrong are drawn over it in red.
- Under the picture: the dials, one line with the tally and the cost, the large-bundle threshold for these dials (it warns when the parts are worse than it), and a question.
- On the phone, only the fan is drawn.

## Questions for the owner
1. A lab on the same question already exists (*Six flaky parts*, #498, with its own threshold chart). Should *Gates that vote* replace it, join it as here, or stand as the block level's lens of parts acting together (#804, option 2)?
2. Does the fan read as "how often"? The shaded cells are blocky because a bundle of 21 lines can only be wrong in steps of 1/21. Would one line per history, or only the middle history, read better?
3. Should the page show the literature's 1/6 beside the model's threshold? If yes, it needs a `facts.json` claim with the sources above.
4. A voter's cost, (k + 1) / 2 gate uses, is a guess, and it decides which setting is cheapest. Is that a fair price for reading more lines?
5. Would a picture of the threshold read better than a sentence about it: right histories against the part's error, one curve per number of copies, with the curves crossing at the threshold?
6. On the phone the fan's words are small. Should the phone show only the tally and the threshold line?

## What was checked
- `npm test` passes on this branch and on `claude/evening-vote`.
- `node --check` passes on the changed `.js` and `.mjs` files.
- The challenge was played to its win with Playwright at 390 × 844 (the moves of `scripts/smoke/labs/vote.mjs`). The 1280 shot was taken mid-play.
- The full `labs` smoke section was not run.
- The grower's place on the island (`[17, 4]` beside the studio) was not checked in a screenshot.
