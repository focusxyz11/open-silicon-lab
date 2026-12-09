# Roadmap

Where Open Silicon Lab is heading. This is the one place for what happens next. Nothing here is a promise or a date. Ideas not yet picked are kept in the [idea bank](IDEAS.md). Where things stand today, and the tasks ready to build, are in [STATUS.md](STATUS.md).

## What the lab is

A new form, not a format: not a course, a wiki or a game. Innovation is the center, so the lab is challenge-based and visual-first; it is AI-native and sets out to reinvent the engine of computing (the owner, 22 November 2026).

## First: the next generation of computer architecture

The highest priority (labelled `priority`). The thread through the one world: **can a new kind of computer be born?**
Invent it (your stack), make and check it (the fab, the Reality Port), and see whether it survives (the world, #731),
with many people and agents exploring it together (the open port). Its homes are *Machines from shared blocks*
([MACHINES.md](MACHINES.md)) and *Your stack* ([PATH.md](PATH.md)).

**The first flagship: One task, many machines** (the owner, 8 December 2026, answering #1187; [SPECS.md](SPECS.md)).
Three machines climb one ladder on the event spec (#667), today's computer the bar at every step: does physics allow
it (Principle), can you see how (Intuition), does it beat today (Engineering, the head-to-head, one benchmark for all),
does a real tool agree (Exact), does it survive many over years (Ensemble). One machine runs on its own mechanism, not
on multipliers of today's computer. A machine with no real tool yet stops at Engineering, and that empty step is drawn
as the frontier.
- the third machine, compute in memory or p-bits, picked by evidence (#1200);
- the three machines as rows of the grid (#1201);
- each link of the carry states its unit and the range it holds in (#1199).

**Also building now:** memory beside and on the chip as choices of your stack, with the placement curve and the link
ladder (#1164 to #1167); the graveyard of machines and the dark silicon budget on existing views (#1159, #1160); your
switch climbing the five judges in *Invent a transistor* (#876, decided 6 December).

**The rule while it is built:** nothing outside the grid. New work enters as a cell (a level × a part) of an existing
row; a new row only for the flagship's machines. Which views fit no cell, and could move out, is the audit #1202.

## Next: the later flagships

From #1187 (still open there): **Matter to machine** (carry one real device result up the stack with its
uncertainty), **Machine to new machine** (an unexpected result leads to a new hypothesis and a changed design), and
innovation as feedback loops over time, which belongs to the *Ensemble* level. Each waits for the first flagship.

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

- **The dive** (to early November 2026): one continuous dive from a data centre, a phone or a car down to silicon atoms, the journey a chip makes from crystal to the world, and open questions as threads through both ([ARCHITECTURE.md](ARCHITECTURE.md), *The dive's data*; branch `claude/before-dive-2026-11` holds the site before it). Then your chip, whose settings every try changes; the build, the community's computer as one open plan, with the RISC-V core as an engine and the open port for AI agents; and the second wave from the earlier site (debates, your chip's life, the X-ray, the memory wall, new ways to compute).
- **The chip world** (November 2026): the island as a game round a chip's life, every place with Look, Do and Ask, the data centre, the phone and the car flown through, inside a chip layer by layer; the earlier site retired (branch `claude/before-retire-2026-11`).
- **The structure** ([reviews/structure.md](reviews/structure.md), history): one grid, a chip's life across and scale down, two moves, one card; then the map as the first page (branch `claude/before-map-2026-11`).
- **The framework of 15 November** ([framework/](framework/README.md), history): the lab as experiments sharing layers; its experiments and every-world-as-a-document are built (`#/read`, `#/w/<id>`; the worlds' own index went in #305, each world now a reading page opened from a lens).
- **The lenses and the new frame** (from 20 November): the thirteen core questions as lenses under Ask (branch `claude/before-lenses-2026-11`), and one frame worn in three modes, Look, Do and Read (#271; branch `claude/before-frame2-2026-11`); the questions as the spine (#302 to #309; the plan archived, [ARCHIVE.md](ARCHIVE.md)), seventeen since 3 December.
- **The path and one world** (26 to 28 November): *Your stack* as the spine on seven rungs ([PATH.md](PATH.md)), one shared `focus` and one design system ([SYSTEM.md](SYSTEM.md)).
- **Levels and the thread** (3 to 8 December): the levels × parts grid, a level as a judge an idea climbs (SYSTEM §4), the main thread of seven turns on the bar (§5), parts acting together as the *Ensemble* level ([TOGETHER.md](TOGETHER.md)), and the chip's life as its three faces (#807 closed).
