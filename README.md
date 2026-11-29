# Open Silicon Lab

**Build a thinking machine from physics up, and invent your own along the way.**

An open-source lab for chips: one explorable world of computing, from silicon atoms to thinking machines. See it, change it, watch what breaks, and fix it. The lab gives no answers. It gives you something true to notice, the questions people are stuck on, and what they are trying.

**Try it: <https://opensilicon.cc/>** · **The concept and the framework: [docs/CONCEPT.md](docs/CONCEPT.md)**

<p align="center"><img src="docs/concept/grid.svg" alt="The lab as one grid: a chip's life across, scale down" width="900"></p>

It is for people new to chips who know a little about hardware, and for engineers. Every term is explained the first time it appears. It covers every kind of chip, not only AI chips, and gives extra weight to RISC-V (an open instruction set), open hardware and how AI is changing chip design. It is not a course, a wiki or a game: innovation is at the center, so the lab is visual first and built on challenges.

## What you find there

**A chip, and fifty years under one finger.** The first page is one chip. Hold one square and it doubles through fifty years of computing (one transistor, then a gate, then millions), with Moore's law rising live beside it, until holding stops working at the wall. Pull back and the square is one block of twelve, each with its challenge: the four walls, the next fifty years, how a computer works, a machine of your own, and your stack.

**One world, one grid.** Across it, a chip's life: **Open → Design → Make → Test → Ship → Use**, and what is learned in use opens the next. Down it, scale: from a data centre, a phone or a car through the machine, the chip, its blocks and gates, to the switch and the atom. The island holds the places round the loop (the Lab, the design studio, the quarry and the factory, the test house, the port, the data centre), and you fly through each one without cuts. ↑ ↓ go in and out, ← → go along a chip's life and keep your level: a gate as designed becomes the same gate as made. The address always says where you are, so any view can be shared as a link.

**Your stack, the lab's spine.** Your own computer in seven rungs, atom, switch, gate, block, chip, machine and mind, each made of the one below. Change the switch's voltage and watch the mind at the top change. Fork to a new carrier (light, spikes, noise) and grow an architecture that does not exist yet: worse at first, improved by attempts in many directions, until it wins a need.

**One card with three faces.** Every place and level has **Look** (what it is, and the ways on), **Do** (challenges played right there, each checked by an engine, a small model of the real thing) and **Ask** (the questions that live there, and what other people asked).

**Questions, not answers.** Fifteen core questions are the lab's hidden frame, from *Why does a perfect design fail in the real world?* to *What can only humans bring?*. They are never listed on the site: each is met on the picture, as a mark beside the part it is about, one at a time.

**Honest about how true.** Every industry figure has a source and the date it was checked. Every picture says how sure it is with one mark: an idea drawn, real numbers, computed by an engine, or checked against the real thing.

**Elsewhere:** the Map (the whole world on one page, or the lattice of matter and layers), the dive, the factory line and its machines, *What if?* between the islands, machines made from shared blocks, and *Your log*.

## Building it together

The lab is a community building one open goal, people and AI together, and this repository is part of that.

- **The ledger.** Everything the community adds is one small file in [`community/ledger/`](community/README.md): a design, a break (a case that makes a design wrong), a try, a question, a report or a fix. Entries are never edited afterwards. `npm test` replays the whole ledger through the lab's engines, so an entry that fails its check is not merged. Nobody votes and nobody gives points: standings come from the entries alone.
- **Break it.** ⚑ on every screen writes a report at the address where you are: something untrue, confusing, broken, or that could be better. Feedback is welcome at any time.
- **AI through an open port.** The lab runs no AI of its own. `npm run mcp` serves its engines over [MCP](https://modelcontextprotocol.io), so any agent can read the plan and the ledger, check designs and prepare entries for a person to send ([docs/MCP.md](docs/MCP.md)). `npm run agent` runs a simple agent of your own, a search with no language model, that tries to break designs. Every entry says who wrote it and how AI was used.

See [CONTRIBUTING.md](CONTRIBUTING.md) to help.

## Run it

No dependencies. Node 20 or later. Serve the folder:

```sh
npm start        # node scripts/serve.mjs 8000
```

Then open <http://localhost:8000/>. Opening `index.html` from disk does not work, because browsers block modules from `file://`.

## Test it

```sh
npm test                                   # logic, the ledger and the words (node:test)
npm run test:browser                       # Playwright smoke test on desktop and phone
npm run test:browser -- --list             # the smoke test's sections
npm run test:browser -- --only labs,ways   # only the sections named
```

For the browser test, install Playwright locally with `npm install --no-save playwright`. The whole run is long; run the sections your change touches, and CI runs them all.

## How it is made

A static site: plain ES modules, one stylesheet per view, and one folder of words split by area. No framework, and no build step for development. `main` deploys to <https://opensilicon.cc/> through GitHub Pages.

| Where | What |
| --- | --- |
| `index.html`, `src/main2.js`, `src/v2/` | The chip world: the first page, the island, the stack, the frame and its card, the 3D views, the labs (`src/v2/labs/`) |
| `src/app/` | The flat drawings the frame borrows: the dive's scenes, the factory line, the design studio |
| `src/engines/` | The engines: pure, tested models that check challenges, designs and the ledger |
| `src/data/atlas.js`, `src/data/places.js` | One home for every thing: each part, question, challenge and story has one place and level |
| `src/data/frame.js` | The core questions: what is filed under each |
| `src/i18n/` | Every word on screen, one file per area (English, and Chinese, French and Spanish for the first page) |
| `src/data/facts.json` | Industry figures, each with its source and the date it was checked |
| `content/` | The lab written from first principles |
| `community/ledger/` | The community's entries |
| `scripts/` | The local server, the browser smoke test, the MCP server and the agent |

## Learn more

| Read | When you want |
| --- | --- |
| [docs/CONCEPT.md](docs/CONCEPT.md) | The concept and the framework, with pictures, from every side |
| [docs/STATUS.md](docs/STATUS.md) | Where things stand, and the tasks ready to build |
| [docs/ONE-WORLD.md](docs/ONE-WORLD.md) | One world: the shared state, the six moves, how a picture explains |
| [docs/PATH.md](docs/PATH.md) | The spine: your stack, from matter to mind |
| [docs/SYSTEM.md](docs/SYSTEM.md) | How every view shows content and how you move (read before adding anything) |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Where the lab is heading |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Every decision, dated, with its reason |
| [docs/README.md](docs/README.md) | Every other document, and what each is for |

## Earlier versions

Each version that was replaced is kept on a named branch (the full list is in [CLAUDE.md](CLAUDE.md)). The main ones:

- [`claude/before-retire-2026-11`](https://github.com/focusxyz11/open-silicon-lab/tree/claude/before-retire-2026-11): the dive-and-journey site, just before the chip world replaced it.
- [`claude/before-world-2026-11`](https://github.com/focusxyz11/open-silicon-lab/tree/claude/before-world-2026-11): the front page before the chip world.
- [`claude/before-dive-2026-11`](https://github.com/focusxyz11/open-silicon-lab/tree/claude/before-dive-2026-11): the first site, a map of 38 topics with over 90 simulations, a RISC-V lab and a tiny-chip studio.

MIT licensed.
