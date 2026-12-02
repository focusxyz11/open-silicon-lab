# Roadmap

Where Open Silicon Lab is heading. This is the one place for what happens next. Nothing here is a promise or a date. Ideas not yet picked are kept in the [idea bank](IDEAS.md). Where things stand today, and the tasks ready to build, are in [STATUS.md](STATUS.md).

## What the lab is

A new form, not a format: not a course, a wiki or a game. Innovation is the center, so the lab is challenge-based and visual-first; it is AI-native and sets out to reinvent the engine of computing (the owner, 22 November 2026).

## First: the next generation of computer architecture

The thread through the one world (1 December 2026, #689): **can a new kind of computer be born?** Invent it (your stack), make and check it (the fab, the Reality Port), and see whether it survives (the world, #731), with many people and agents exploring it together (the open port, #730).

The highest priority. Its home is *Machines from shared blocks* ([MACHINES.md](MACHINES.md)): no standard computer, a machine of shared blocks for each need, each block software, a circuit, liquid hardware or new matter, an agent that assembles and a person who decides. Tasks, labelled `priority`:

- Machines becomes a place: the machine drawn as a live block diagram, its trade-offs as a front, a challenge per need (#320);
- from gates to a computer: your programs run on the core made of your own slice, with its datapath drawn (#321);
- the four new ways to compute still waiting, as labs and as matter for machines: spiking neurons and light (#322), reversible logic and dataflow (#323);
- invent a transistor: a switch of your own against silicon and the 60 mV per tenfold line, carried up into machines (#329).
- grow an architecture that does not exist yet: one recipe of 400, worse than today's computer at first, grown through attempts in many directions until it wins one need, then three (`src/engines/arch.js`); next, its attempts in the ledger and the open port, and the lattice of matter and layers as one map of many.

Parts acting together at every level (the owner, 2 December 2026; a proposal, open as #804): [TOGETHER.md](TOGETHER.md).

## With it: the path, the lab's spine

Decided on 26 November 2026 ([PATH.md](PATH.md)): build a thinking machine from physics up, and invent your own along the way. *Your stack* is the second core visual system after the dive, on seven rungs shared with the dive and the lattice (atom, switch, gate, block, chip, machine, mind); a recipe of *Grow an architecture* is a set of forks in it, so the next generation of architecture is the path seen from above. The prototype is `docs/prototypes/stack/`; the port, in small steps, is PATH.md's "Building it", as task issues.

## Polishing the core

One finished slice, so there is one great room to invite people into: is it true (an audit of every claim at the block and in Machines, #324), how true is each thing (one mark for an idea drawn, real numbers, computed, checked against real chips, #325), and the block level taken to the lab's standard, with the bar written down (#326).

## Now: the core questions as the lab's spine

The owner decided on 20 November that the whole site is restructured on the thirteen core questions ([QUESTIONS.md](QUESTIONS.md)): everything filed under them, met on the picture where it lives, one question at a time. The plan is [reviews/spine.md](reviews/spine.md), tasks #302 to #309:

- every question filed under the core questions, with the questions from the field leading (#302);
- marks on the picture open a lens, and the row of question names under Ask goes (#303);
- lenses repaint the picture, starting with the block level's six (#304);
- the eleven worlds become reading pages, opened from a lens, no longer a structure a visitor meets (#305);
- labs for the thinnest questions: design it or search for it, the program nobody can judge, let the noise compute, a thousand that pass (#306 to #309).

Before them, the foundation pass (#298 to #301), because the spine's tasks touch the files it splits: the first page loads no 3D, the shell is split by view, the words are split by area, and the documents say what is true.

## Next: the core visual systems

A few worlds drawn as strongly as the dive: each core question with a picture of its own that you move through and change, fed by the lenses' visual languages (the block level's six first, then the other seven, [reviews/spine.md](reviews/spine.md), "The design").

## Then: the community's open goal

The lab as a community building one open goal (`src/data/build.js`), people and AI together: needs taken and designs checked by engines, entries kept in the ledger (`community/ledger/`, [reviews/community.md](reviews/community.md)), and anyone's agent joining through the open port ([MCP.md](MCP.md)).

## Long term

- **Learners become contributors:** questions, challenges and designs from the community, reviewed by people who know chips. Started with the build: needs and designs through GitHub forms, checked by the tests.
- **A self-organizing build:** AI agents as contributors that propose designs, needs and engines through the same forms and checks, with people reviewing. Started: the open port (`npm run mcp`); next, a hosted port.
- **A real shared chip:** when the plan is far enough, submit it to an open shuttle run. There is no longer one road:
  Efabless closed in March 2025 (fact `efabless-close`), and Tiny Tapeout now runs on SkyWater 130 through ChipFoundry,
  IHP's SG13G2 and GlobalFoundries' GF180 through wafer.space (`tt-roads`; the next GF180 shuttles close on 7 December
  2026, `tt-next-shuttle`; on wafer.space, $7,000 buys 1,000 finished chips, `wafer-space-run`). Which road, and when,
  is a maintainer's decision at the time, read from the facts as they then stand.
- **A community machine of chiplets?** An open question, not a plan: IHP's open assembly design kit is the first with a
  real route to fabrication for 2.5D chiplets (`ihp-open-adk`, a preview), and imec plans an open-access silicon
  interposer kit for early 2027 (`imec-interposer-kit`). The community's computer could one day be several small chips
  on one interposer instead of one die; whether that is wise, and when, stays open.
- **Plug in real hardware,** as a bonus, never a gate.

## Waiting for a view (from the earlier site)

The earlier site showed some things the chip world does not yet; their words wait in `src/data/waiting-words.json`, so nothing is lost: die photos (a real chip's blocks on its die), the energy floor (how little energy a step can take), when each station of the line happens, a tiny core running its program, what changed at a level when your chip changed, and the panel words of the studio, the factory and the community plan. Each moves into a view of the chip world, or is deleted once it is decided it will not be shown.

## How we got here

- **The dive** (to early November 2026): one continuous dive from a data centre, a phone or a car down to silicon atoms, the journey a chip makes from crystal to the world, and open questions as threads through both ([FRAME.md](FRAME.md); branch `claude/before-dive-2026-11` holds the site before it). Then your chip, whose settings every try changes; the build, the community's computer as one open plan, with the RISC-V core as an engine and the open port for AI agents; and the second wave from the earlier site (debates, your chip's life, the X-ray, the memory wall, new ways to compute).
- **The chip world** (November 2026): the island as a game round a chip's life, every place with Look, Do and Ask, the data centre, the phone and the car flown through, inside a chip layer by layer; the earlier site retired (branch `claude/before-retire-2026-11`).
- **The structure** ([reviews/structure.md](reviews/structure.md), history): one grid, a chip's life across and scale down, two moves, one card; then the map as the first page (branch `claude/before-map-2026-11`).
- **The framework of 15 November** ([framework/](framework/README.md), history): the lab as experiments sharing layers; its experiments and every-world-as-a-document are built (`#/read`, `#/w/<id>`; the worlds' own index went in #305, each world now a reading page opened from a lens).
- **The lenses and the new frame** (from 20 November): the thirteen core questions as lenses under Ask (branch `claude/before-lenses-2026-11`), and one frame worn in three modes, Look, Do and Read (#271; branch `claude/before-frame2-2026-11`).
