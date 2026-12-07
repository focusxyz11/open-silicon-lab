# Idea bank

Strong ideas for where Open Silicon Lab could go, kept public so anyone can build on them. Each starts
from a **first principle**: something true about the world that does not depend on today's products,
so the idea stays sound while the technology changes.

The bank is curated: ideas that were built, merged into a bigger one, or too ordinary to set the lab
apart are removed (the last section says where each went). When an idea is picked, it moves to
[ROADMAP.md](ROADMAP.md). Many ideas below were written for the earlier site, kept on the branch `claude/before-dive-2026-11`.

**To add one:** a short title, the first principle, what a learner would do, what it builds on, open
questions, and the date. Ask of every idea: does it let people *do* something they could not do
anywhere else, and does it help them think better about where chips are going?

## Picked

| Idea | Status |
| --- | --- |
| The physics floor | Built: `#floor` and your chip's distance from physics in the passport (November 2026). Next: the same yardstick on other topics. |
| The community chip | Groundwork built (`#community`, November 2026). Next: a maintainer decision on submitting it, and on which of the open shuttles (several since Efabless closed: [ROADMAP.md](ROADMAP.md), *Long term*); whether it could become a machine of chiplets is an open question. |
| Evolve a circuit | Built (`#evolve`, November 2026): blind evolution against the human design, opened in the studio. Next: evolve under a transistor or timing budget, and against an AI agent's design. |
| From need to chip | Later, on top of open engines (idea 8). |
| A fab you run | Built (November 2026): the `factory` topic, a 3D fab on the tested model `src/engines/fabline.js`, with the inventions that changed it and the ecosystem around it, at four depths. Next: yield and What if? shocks feeding the same line. |

## The ideas

### 1. Evolve a circuit
- **First principle:** design is search through a huge space of possible circuits.
- **What a learner does:** sets a goal and lets evolution, or an AI search, find a circuit; compares evolved, human and AI-agent designs on size, speed and how understandable they are. Evolved circuits have exploited physical quirks no engineer would use.
- **Why it matters:** AI is starting to design chips; this lets people feel what machine-found designs are like, and why "works but nobody knows why" is a real risk.
- **Builds on:** the tiny-chip engine (parse, synthesize, verify), the `agent` topic.
- **Open questions:** a search small enough to run in a browser. *(Added 2 Nov 2026.)*

### 2. Invent a transistor (picked)
- **First principle:** a transistor is a material whose conductivity a voltage can switch.
- **What a learner does:** chooses material properties (energy gap, how fast charges move, layer thickness) and sees what switch results: leaky, slow or excellent; then tries research families such as atom-thin 2D materials, oxide semiconductors and ferroelectrics.
- **Why it matters:** explains from the bottom why silicon has been so hard to replace, and what a replacement must beat.
- **Builds on:** `physics`, `transistor`, the zoom's transistor level, the physics floor.
- **Open questions:** a simple but honest device model; sourced material values. *(2 Nov 2026.)*
- **Picked 22 November:** task #329, at the switch level, with the 60 mV per tenfold line as its open front and your switch going up into Machines. Prototype: `docs/reviews/ideas/transistor.html`.

### 3. Invent the next machine
- **First principle:** an idea wins when it fits the hardware of its time (the "hardware lottery": neural networks waited decades for GPUs), and moving data costs more than computing.
- **What a learner does:** puts together a machine that does not exist yet (where it computes, how it represents numbers, where data lives, what it is built from) and an AI model to run on it, changing both together; runs real kinds of work through it and sees where it breaks. Every future-device number is an assumption you can change, labelled proven, shown in a lab, or a guess; software and ecosystem count beside energy and speed.
- **Why it matters:** simulation is how real architecture research starts; this is where learners can try ideas that could change the field.
- **Builds on:** `src/engines/paradigms.js`, `src/engines/floor.js`, `accelerators`, `cim`, `spatial`; the end of the road.
- **Open questions:** how to stop the sandbox from rewarding wishful device numbers; a debate on whether hardware decides which AI ideas win. *(Merged from "architecture sandbox", Nov 2026, and "the hardware lottery", 2 Nov 2026.)*

### 4. Build up, not out
- **First principle:** wire length sets speed and energy; stacking shortens wires but traps heat; splitting a die beats defects but costs links between the pieces.
- **What a learner does:** stacks layers of logic and memory until heat in the middle becomes the wall; splits a big die into chiplets to beat yield, then pays for the links; tries cooling between layers.
- **Why it matters:** this is where much of the industry's progress now comes from, as shrinking slows.
- **Builds on:** `package`, `yield`, `layout`, `xray`, the zoom, the physics floor's heat and wire limits.
- **Open questions:** a heat model simple enough for the browser that still shows the real trade-off. *(2 Nov 2026, with the chiplet puzzle.)*

### 5. Time, both ways
- **First principle:** technology follows paths, small choices lock in, and nobody can see the future, so the honest way to think about it is to bet and check.
- **What a learner does:** *the past:* replays history with one change (what if transistors had stopped getting more efficient as they shrank in 1995? what if EUV had failed? what if RISC-V had existed in 1985?) and separates what was inevitable from what was luck. *The future:* makes dated forecasts that the monthly fact check later scores.
- **Why it matters:** trains the core thinking skill the lab aims for, judging the future, with feedback from reality.
- **Builds on:** What if? (`src/engines/ripple.js`), the time machine, the debates hub, the monthly fact check.
- **Open questions:** every counterfactual shows its assumptions, like a debate; how to score forecasts fairly and keep them private by default. *(Merged from "rewrite history", 2 Nov 2026, and "forecasts that get scored", roadmap.)*

### 6. Big questions beyond the technology
- **First principle:** what gets built is decided by money, countries, people and the planet as much as by physics.
- **What a learner does:** for each question, plays it out from several viewpoints, sometimes in a role (founder, fab manager, policymaker), with a 2026–2040 horizon and AI as the force of change. Open questions: Why can't the world just make more chips when it needs them? Who decides which chips get made? Why isn't better technology enough to win? If AI helps design chips, who builds the next ones? **Can the planet afford the chips we want?** (follow one chip from mine to fab, use and scrap, and see which stage dominates for a phone chip and for an AI accelerator).
- **Builds on:** `reality` and `floor` (the first two big questions), `supply`, `economics`, `datacenter`, the debates hub.
- **Open questions:** sources for life-cycle energy, water and carbon, all dated in `facts.json`. *(Roadmap, with "the planet ledger" and "story campaigns with roles" merged in.)*

### 7. Ask the lab
- **First principle:** the best explanation is an experiment you can run.
- **What a learner does:** asks a question in plain words; the tutor answers by setting up the site's own simulations with the right settings, asks for a prediction, then runs them. It can only use the site's tested engines, so it cannot invent physics.
- **Why it matters:** an AI-native way to learn, with the lab's honesty rules built in.
- **Builds on:** the tutor (`src/app/ask.js`), every engine; shares its foundation with idea 8.
- **Open questions:** how each lab exposes its settings safely; how to show what the AI changed. *(Merged from "an AI that operates the lab", roadmap, and "ask the lab", 2 Nov 2026.)*

### 8. Open engines: a public MCP server
- **First principle:** a tested model is worth more when anyone can use it.
- **What it is:** the site's engines (tiny-chip synthesis and verification, timing, yield, cost, energy floors, the passport) offered as tools any AI assistant can call. Its first use: **from need to chip**, where someone starts from a mission (a hearing aid, a ten-year wildfire sensor, a Mars rover, a cheap medical test) and designs backwards, each constraint pushing toward a kind of chip, a process and a package.
- **Why it matters:** takes the lab beyond its own pages, and shows every kind of chip, not only AI.
- **Builds on:** every engine in `src/engines/` (already pure and tested, so they can run outside the browser).
- **Open questions:** where it runs and who maintains it; keeping answers within what the engines can honestly say. *(2 Nov 2026.)*

### 9. A map you zoom through
- **First principle:** people understand a system best by moving between its scales, from the whole to the parts.
- **What a learner does:** arrives and can zoom at once: from the globe, to a data center, a board, a chip and its blocks, down to atoms, each level opening its labs. On a first visit the zoom runs on a sample chip with a 60-second puzzle that makes it yours.
- **Why it matters:** the home map's crossing lines felt too complicated and the cards flat; a zoom shows connections by place, and it is the best front door the site could have.
- **Builds on:** the map's rack-to-atom zoom, Zoom into your chip, map lenses, the three doors.
- **Open questions:** how the 40-plus topics (and growing) find their place on a zoom path; keep the map lenses for typed links. *(Merged from "a clearer map", "zoom as the main way to get around" and "a better front door", Oct–Nov 2026.)*

### 10. Read between the lines
- **First principle:** every number is measured under conditions chosen by whoever publishes it.
- **What a learner does:** puts real vendor claims ("50 PFLOPS", "2 nm", "up to 25× more efficient") through a decoder: dense or sparse, which number format, what utilization, what was left out; then ranks the chips again after decoding.
- **Why it matters:** the most useful skill in a field full of headline numbers, and the lab already labels every fact as reported, claim, estimate or projection.
- **Builds on:** `facts.json` kinds, `accelerators` (real chips compared), the roofline in `compute`.
- **Open questions:** a fair way to normalize claims without inventing numbers the vendor did not give. *(4 Nov 2026.)*

### 11. Attack your own chip
- **First principle:** hardware leaks information through time, power and errors, and does things nobody intended.
- **What a learner does:** recovers a key from the simulated power traces of their own tiny chip, flips bits in memory by hammering neighboring rows, hunts a hidden Trojan in a design, then adds a defense for each and measures what it costs.
- **Why it matters:** security is a layer the lab does not cover yet, and every chip, from a car key to a data center, depends on it.
- **Builds on:** the tiny-chip engine and simulator, `xray`, `reality`, the bench.
- **Open questions:** keep every attack on simulated toys; which defenses are simple enough to show honestly. *(4 Nov 2026.)*

### 12. Read a real open chip
- **First principle:** a craft is learned by reading masters' work, and open hardware makes real chip source readable for the first time.
- **What a learner does:** follows guided tours through a real open RISC-V core and real Tiny Tapeout projects ("find the adder", "why is this register here?"), then changes one line and sees what breaks.
- **Why it matters:** gives RISC-V and the open ecosystem the weight they deserve, with real designs instead of teaching toys.
- **Builds on:** `riscv`, `ecosystem`, `community`, the Verilog check in CI.
- **Open questions:** which designs are small and well licensed enough; how much Verilog the browser can simulate. *(4 Nov 2026.)*

### 13. Design tournaments
- **First principle:** many independent attempts beat one expert on open search problems.
- **What a learner does:** enters a monthly tournament on one fixed spec (the smallest 4-bit multiplier, the fastest counter); every entry is checked in CI, a public leaderboard lives in the repository, winners join the community chip, and afterwards human, evolved and AI-agent designs are compared.
- **Why it matters:** collective intelligence in practice, and a reason to come back every month.
- **Builds on:** `community` (checked designs), Evolve a circuit, the agent topic, CI.
- **Open questions:** scoring that rewards clever designs, not gaming; who sets each month's spec. *(4 Nov 2026.)*

### 14. Root cause across the stack
- **First principle:** layers hide detail, but failures cross layers.
- **What a learner does:** starts from one symptom ("this phone gets hot and slow") and drills down layer by layer, throttling to voltage to leakage to the transistor, each step backed by evidence from a simulation.
- **Why it matters:** a detective game only a connected lab can offer, and the way real engineers debug.
- **Builds on:** the typed links between topics, `reality`, `design` (power), `transistor`.
- **Open questions:** a handful of cases with one honest root cause each. *(4 Nov 2026.)*

### 15. Number sense
- **First principle:** experts reason in orders of magnitude, not exact numbers.
- **What a learner does:** answers quick estimation puzzles ("how many transistors switch when you send a message?", "how many chips are in a car?"), scored by how many powers of ten they are off, with the lab's sourced facts as anchors.
- **Why it matters:** short, replayable, and it builds the intuition that makes every other topic make sense.
- **Builds on:** `facts.json`, the physics floor, the time machine.
- **Open questions:** every answer needs a sourced or derived value; which estimates are teachable in a minute. *(4 Nov 2026.)*

### 16. Explain it back
- **First principle:** you understand something when you can explain it.
- **What a learner does:** writes a short explanation; the AI turns it into predictions and runs the lab's own simulations against them, and every mismatch shows a gap.
- **Why it matters:** an AI-native way to learn, the reverse of Ask the lab (idea 7).
- **Builds on:** the tutor, the engines, idea 7's foundation.
- **Open questions:** turning free text into testable predictions without putting words in the learner's mouth. *(4 Nov 2026.)*

### 17. This month, playable
- **First principle:** the industry changes every month, and every news story is a question you can test.
- **What a learner does:** each month, one real change from the fact log becomes a five-minute challenge ("packaging capacity rose: what happens to GPU supply?") played in What if? or a lab.
- **Why it matters:** turns a change log people skim into something they play, and keeps the lab current.
- **Builds on:** the monthly fact check, `changes` in `facts.json`, What if?, challenges that check themselves.
- **Open questions:** who writes each month's challenge; how long one stays featured. *(4 Nov 2026.)*

### 18. The price of a late bug
- **First principle:** a bug costs more for every stage it survives.
- **What a learner does:** splits a verification budget across design stages, watches random bugs slip through, and pays when one is found in silicon (the Pentium division bug cost $475 million).
- **Why it matters:** makes "checking is the hard part" something people feel, and feeds the debate on who signs off.
- **Builds on:** `design` (coverage closure), `agent`, `reality` (case files), the debates hub.
- **Open questions:** sourced costs per stage, or a clearly labelled model. *(4 Nov 2026.)*

### 19. Your chip footprint
- **First principle:** people care most about what touches their own life.
- **What a learner does:** lists the devices around them (phone, car, fridge, earbuds) and gets their own chip inventory: roughly how many chips, what kinds, made in old or new factories, each linking to its layer.
- **Why it matters:** universal, not only AI, and a personal way in for complete newcomers.
- **Builds on:** `everywhere` (teardowns), the forgotten chips debate, `supply`.
- **Open questions:** sourced chip counts per device class, shown as ranges. *(4 Nov 2026.)*

### 20. Two kinds of wrong
- **First principle:** what people guess wrong shows how they think, and AI gets things wrong in different ways.
- **What a learner does:** every lab already asks for a prediction first; the guesses (kept by those who choose to) build two maps, where people go wrong about chips and where AI agents through the port go wrong, side by side.
- **Why it matters:** a way to take part with no GitHub account, just a guess; and a picture of what only humans bring, and what only machines miss.
- **Builds on:** predict-then-reveal in every lab, the ledger, the open port.
- **Open questions:** how guesses are kept without an account; how to keep agents' guesses honest. *(22 Nov 2026.)*

### 21. Where two meet (picked)
- **First principle:** the deepest questions sit where two concerns pull against each other.
- **What a learner does:** holds two lenses at once and sees where they meet, drawn as a front, a fork or a chain. Prototype: `docs/reviews/spine/seams.html`. Picked 22 November: task #315.
- **Builds on:** the lenses (#304), the pairs of core questions in `src/data/frame.js`. *(22 Nov 2026.)*

### 22. A chip that lives in your time
- **First principle:** chips wear out, drift and fail over years, and a design is judged by how it ages.
- **What a learner does:** their chip keeps running between visits; after a week it has aged (wires worn, some copies wrong) and they repair or redesign it.
- **Why it matters:** makes "why does a perfect design fail in the real world?" happen to your own design, and gives a reason to come back.
- **Builds on:** `src/engines/mortal.js`, `errors.js`, your chip's life (`src/engines/life.js`).
- **Open questions:** a fair time scale; never punishing someone for being away. *(22 Nov 2026.)*

### 23. Hear the hidden world (picked)
- **First principle:** a sense is a mapping a person learns to use without thinking.
- **What a learner does:** listens to a level slowed until it can be heard, and trains their ear in a test that hides the picture. Prototype: `docs/reviews/senses/hear.html`. Picked 22 November: task #316 (behind `?listen=1`), then #317.
- **Builds on:** `src/engines/bits.js`, `budget.js`, `errors.js`, `clockpower.js`. *(22 Nov 2026.)*

### 24. Agents you can watch
- **First principle:** a self-organizing system is believed when its activity can be seen.
- **What a learner does:** watches the community ledger replayed on the island, every maker a moving mark (examples, programs, AI, people), sees where the record is thinnest glow, and can run a search agent (Rook) in the browser and send what it found. Prototype: `docs/reviews/ideas/agents.html`, built on the 21 real entries; a real run of Rook on 22 November broke *The agent's counter*, a break nobody has sent.
- **Builds on:** `src/engines/ledger.js` (`frontier`, `society`), `scripts/agent.mjs`, the Lab's inside as the record of the build.
- **Open questions:** whether running Rook in a visitor's browser fits "the lab runs no AI"; weighting what changed the record over volume; the record is a replay, not live. *(22 Nov 2026.)*

## Problems to solve (22 November 2026)

Found in the review of 22 November; each needs a decision or a plan, not only a task.

- **An empty room.** 21 ledger entries, 13 of them the lab's own examples and none from a person. Taking part needs GitHub, which a newcomer to chips will not open. A self-organizing system with nobody in it has nothing to organize.
- **Never watched by a learner.** Every decision so far is the owner's and an AI's. Nobody new to chips has been watched using the lab.
- **Truth at AI speed.** About 500 commits in 17 days, mostly by AI. The tests check that a number has a source, not that a sentence is true; no expert reviews the content.
- **Rebuilt faster than it settles.** Seven `before-` branches in two weeks; the front page, the frame and the questions changed several times. Nothing holds still long enough to polish or to invite people into.
- **Every lens at every level.** Hand-made marks and paints for 15 lenses at about 30 levels would not scale; #304 now asks lenses to paint from facts the parts carry.

## Removed, and where each went

- **Built:** a fab you run (idea 20), the physics floor (first part), the first big question, a gentler first visit, flip-flops in the studio, the Counter.
- **Moved to the road (JOURNEY.md, on the branch `claude/before-dive-2026-11`):** switch to gate; the last mile to Tiny Tapeout; push your own clock; open a flip-flop in the zoom; the bench stepping a clock.
- **Moved to the roadmap ([ROADMAP.md](ROADMAP.md)):** learners become contributors; the hardware steps; the community chip (also called community shuttles); language-ready stages 2 and 3; a review routine for links and debates; a quality pass with real learners.
- **Now a rule for every lab, not an idea:** predict, then reveal; game feel (puzzles and real challenges, never a textbook). Both are in the contributors' checklist on the roadmap.
- **Merged into a bigger idea:** the hardware lottery (3), chiplets (4), rewrite history and scored forecasts (5), the planet ledger and role-play campaigns (6), an AI that operates the lab (7), from need to chip (8), the clearer map, zoom navigation and the front door (9).
- **Dropped as too ordinary to set the lab apart:** a skills portfolio, classroom mode, a timeline of your own design's history, a metastability mini-game. Any of them can come back if a contributor makes it special.


## Ideas, week of 2026-12-07 (proposed by the weekly AI brainstorm; for the owner)

### 1. **Follow one token**
- **What:** Trace a single word generated by a language model down through *your stack* and see every joule it costs, where it is spent, and on which rung.
- **Why it matters:** Generating AI text is increasingly limited by memory bandwidth, not arithmetic. Seeing that wall at the scale of one token shows where the next architecture has to change: near-memory compute, fewer bits, or keeping data still.
- **Connects to:** *Geometry* and *Fight or use physics*. It runs the full spine from **mind** down to **switch**, and it makes the stack's **moving** number concrete.
- **What a visitor does:** They press "next word" on a tiny model sitting at the mind rung. The token falls through the rungs as a lit packet, and each weight fetched from memory is drawn as a trip across the die. Before the reveal, they guess what share of the energy is spent moving data rather than computing. Then they fork one rung (memory beside the gates, 4-bit weights, light for the matrix multiply) and send the same token through again.
- **Source:** A. Gholami et al., "AI and Memory Wall," *IEEE Micro*, 2024 (arXiv:2403.14123).

### 2. **The graveyard of machines**
- **What:** Architectures that lost become recipes on the *Grow an architecture* front: Lisp machines, dataflow machines, the Connection Machine, VLIW/Itanium, Cell. Each grave shows what killed it.
- **Why it matters:** The next generation of architecture will probably include some of these ideas returning under new conditions. Asking "dead then, alive now?" is the honest way to judge new proposals.
- **Connects to:** *Compute beats cleverness* and *The next Moore's law*, at the **machine** rung. It adds no new engine: each grave is a point in the existing 400-recipe space (`src/engines/arch.js`).
- **What a visitor does:** They walk the front, where each tombstone is a recipe sitting below today's computer, and tap one to see the cause of death. Causes are pinned where the facts are sourced (software ecosystem, compiler, memory, cost) and drawn as dotted dials where they are guesses. They then move the year dial to 2026, with today's bandwidth, transistor budgets and AI workloads, and watch whether the recipe climbs the front. Agents on the open port can fork a revived recipe into the ledger.
- **Source:** J. Hennessy and D. Patterson, "A New Golden Age for Computer Architecture," *Communications of the ACM*, 2019.

### 3. **The dark silicon budget**
- **What:** You have more transistors than you can power at once. Choose which specialised blocks to light, and watch the rest of the die go dark.
- **Why it matters:** The power limit is why chips are turning into collections of accelerators rather than more copies of the same core. It is the physical reason behind *Machines from shared blocks*.
- **Connects to:** *Geometry* and *Fixed or fluid*, at the **chip** and **machine** rungs. It uses the **heat** number in your stack and the blocks in MACHINES.md.
- **What a visitor does:** They place blocks on their die. A heat bar fills as blocks light up, and past the limit the hottest region turns red and the clock steps down. They are shown three needs (a camera, a language model, a sensor). Then they decide between one generalist that is always half-lit and several specialists that are mostly dark, and see which wins each need.
- **Source:** H. Esmaeilzadeh et al., "Dark Silicon and the End of Multicore Scaling," ISCA 2011. It is an older foundational paper, so it should be presented as the origin of the idea, not as recent work.

### 4. **The machine that designs its successor**
- **What:** The core you built from your own slice runs the search that designs the next core. Count what it took to build it against what it built.
- **Why it matters:** AI is now used to lay out real chips. Whether a builder can produce something more complex than itself is a central question when machines help design machines.
- **Connects to:** *Machines that build machines*, plus *Trust without inspection*. It runs from **machine** back down to **gate**, and links *Evolve a circuit*, the core from your slice (#321) and the Reality Port.
- **What a visitor does:** They load an evolutionary or placement search onto their simulated core and give it a target: a better adder or a tighter layout. Two counters run side by side: the builder's gates and steps, and the offspring's gates. When the offspring is checked by Yosys, it becomes the next builder. Each generation is drawn as a lineage up the screen, and the visitor sees where complexity grows, stalls, or turns into "works, but nobody knows why."
- **Source:** A. Mirhoseini et al., "A graph placement methodology for fast chip design," *Nature*, 2021. The paper's claims have been publicly disputed, and that dispute can be pinned alongside it.

### 5. **Copy your mind**
- **What:** Train a small network stored in noisy analog memory cells, then try to copy it onto a second chip whose devices differ slightly from the first.
- **Why it matters:** Analog and in-memory computing could cut energy by orders of magnitude. The price is that the learned weights belong to one physical device. That trade, efficiency against the ability to copy, may decide which architectures AI runs on.
- **Connects to:** *Brain or copy* and *Fight or use physics*, from the **switch** rung up to **mind**. It reuses `mortal.js`, `errors.js` and the light and spiking labs (#322).
- **What a visitor does:** They train the network on chip A and watch its accuracy rise. Then they press copy: the weights land on chip B, its device spread (a dotted dial) bends them, and accuracy drops in red. They can respond in three ways: fight physics with digital calibration and pay its energy, retrain on chip B and pay in time, or accept the drift. The result is plotted on the front as energy against copyability.
- **Source:** G. Hinton, "The Forward-Forward Algorithm: Some Preliminary Investigations," arXiv:2212.13345, 2022. Its section on "mortal computation" is where this trade is named.
