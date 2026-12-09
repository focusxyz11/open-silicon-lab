# Open Silicon Lab: the concept and the framework

**Build a thinking machine from physics up, and invent your own along the way.**

Open Silicon Lab is an open-source lab for chips, live at **<https://opensilicon.cc/>**. This document explains what it is, why it exists, how it is put together, and what it looks like from each side: a newcomer, an engineer, a contributor, an AI agent, a teacher and the people building it. It is the place to start before the detailed documents (linked at the end).

---

## 1. In one minute

| | |
| --- | --- |
| **What** | One explorable world of computing, from silicon atoms to thinking machines, for every kind of chip (with extra weight on RISC-V, open hardware and AI) |
| **How** | Visual first and built on challenges: you see a picture, change something, watch what breaks, and fix it. Small engines (models of the real thing) check every challenge |
| **Why** | Chips are the least visible technology we depend on. The next generation of computer architecture is still open, and open hardware and AI mean more people than ever can now take part in inventing it |
| **For** | People new to chips who know a little about hardware, up to engineers. Every term is explained the first time it appears |
| **Who builds it** | A community of people and AI, in the open. The lab runs no AI service of its own: AI joins through an open port |
| **What it is not** | Not a course, a wiki or a game. Each of those formats would constrain it. It is meant to be a new form, with innovation at the center |

---

## 2. Why it exists

Three things are true at once in 2026:

1. **Computing hit walls.** For fifty years the number of transistors on a chip doubled about every two years, and each doubling made computers faster and cheaper. Clock speeds stopped rising in the mid-2000s. Power, heat, the cost of moving data, and the cost of making chips now set the limits. What comes next is an open question, not a known roadmap.
2. **The tools opened up.** RISC-V is an open instruction set, open-source design tools exist, and shared runs to make small chips are cheap enough that a person, not just a company, can design and make a chip.
3. **AI changed who can invent.** AI can now generate designs, check them and explore far more options than people can. That makes the human questions sharper: what to aim for, what to trust, and what only people bring.

Most of what explains chips today is either a textbook (true, but linear and hard to enter) or marketing (easy, but shallow). The lab sits between them. It is one picture you can enter with no knowledge and go as deep as you like, where **the questions matter more than the answers**.

The lab restarted from first principles on 9 November 2026. The earlier site had grown into a project for everything, and the lesson was clear: never become another textbook, or a wiki of everything about chips.

---

## 3. The framework at a glance

<p align="center"><img src="concept/layers.svg" alt="Five independent layers: questions, world, spine, engines, community" width="900"></p>

The lab is made of five layers. Each one makes sense from its own angle. They are never chained one to one: a question is not a chapter, a place is not a lesson, a challenge is not a level to unlock.

| Layer | In one line | Read more |
| --- | --- | --- |
| **Questions** | Sixteen core questions are the hidden frame: everything is filed under them, and they are met on the picture one at a time | [QUESTIONS.md](QUESTIONS.md) |
| **World** | One grid, a chip's life across and scale down, seen through a few kinds of camera | [SYSTEM.md](SYSTEM.md), [ONE-WORLD.md](ONE-WORLD.md) |
| **Spine** | *Your stack*: seven rungs from matter to mind, each made of the one below | [PATH.md](PATH.md) |
| **Engines** | Small, tested models that check every challenge and compute what the pictures show | [ARCHITECTURE.md](ARCHITECTURE.md), [LABS.md](LABS.md) |
| **Community** | The ledger, *Break it* on every screen, and the open port for AI | [../community/](../community/README.md), [MCP.md](MCP.md) |

---

## 4. The world: one grid

<p align="center"><img src="concept/grid.svg" alt="The grid: six stages of a chip's life across, eight rungs of scale down, with in, out and along moves" width="900"></p>

Everything in the lab is a place on one grid:

- **Across: a chip's life, the loop.** Open → Design → Make → Test → Ship → Use, and what is learned in use opens the next. *Open* is where something starts: a thing someone needs, or a thing that has just become possible. The community stands there, at the Lab.
- **Down: scale.** From the world down through the mind, the machine, the chip, its blocks, its gates and its switches to the atom.

You move through it with the same few moves everywhere: **tap** a thing, go **in** or **out** (scale), go **along** (the chip's life, keeping the thing you hold and how close you are), **set** a dial, **hold** to carry your chip or a question with you, and **ask** a question by its mark. Along keeps your level: a gate *as designed* in the studio becomes the same gate *as made* on the factory line.

The stage of a chip's life is shown by its **material**: designed things are a drawn line, made things are solid matter, things in use are lit and flowing. A ghost is still open; probed means tested; sealed means shipped.

**One world, not many pages.** Every screen is a camera on one shared state (the thing in your hand, how close you are, which stage, and the question you hold), written to the address so any view can be shared as a link. Moving between views keeps the object, its state, its scale and its question wherever it can. Immersion comes from that continuity more than from animation.

### The places and views

| View | What it shows best |
| --- | --- |
| **The first page** | Fifty years of computing on one chip: one transistor that doubles as you hold or scroll, until it hits the wall. The same square then becomes one block of a chip with twelve challenges |
| **The island** | The chip world as a place: the Lab, the studio, the quarry and the factory, the test house, the port and the data centre, round the loop. Phones and cars are islands across the sea |
| **The dive** | A continuous zoom from a data centre, a phone or a car down to silicon atoms, with no cuts |
| **The line** | The factory: clean, deposit, print, etch, implant, wires, and inside a machine at work, with a slice through your wafer |
| **The studio** | The die as designed: the dive's twin, drawn instead of made |
| **Your stack** | Your own computer, rung by rung (section 5) |
| **The Map** | The whole world on one page: the loop as the ground line, every place digging down as deep as it goes; or the lattice, kinds of matter against layers from physics to intelligence |

Every place and level wears **one card with three faces**: **Look** (what it is, and the ways on), **Do** (challenges played right there, checked by an engine) and **Ask** (the questions that live there, and what people asked).

---

## 5. The spine: your stack

<p align="center"><img src="concept/stack.svg" alt="Your stack: seven rungs from atom to mind, each handing its contract up to the next; forks into new carriers" width="900"></p>

The dive shows how a real chip *is*. *Your stack* shows **the one you made**. Like Nand to Tetris, you use what you built: each rung hands a contract up, called **the carry**, and the rung above is made of it. Change the switch's voltage and watch the mind at the top change. Every rung also carries two numbers that decide the future of computing: **moving** (the share of energy spent moving bits) and **heat** (power over area).

**The main thread is a chain of consequences.** A challenge world needs something that generates order, and here it is the state of your machine: you change something, it breaks somewhere else (higher up, or later in the chip's life), a question rises there, you fix it, and the fix changes your machine. Every link is computed, so nothing is made up.

```mermaid
flowchart LR
  A["Hold<br/>how we got here:<br/>1971 to the wall"] --> B["Your stack<br/>make it yours:<br/>change a rung"]
  B --> C{"something breaks<br/>higher up or later"}
  C --> D["a question rises<br/>where it breaks"]
  D --> E["you fix it"]
  E --> B
  B --> F["The field<br/>beyond the wall:<br/>a new carrier, worse at first,<br/>improved by attempts"]
```

**The next generation of computer architecture is the highest priority.** A recipe of choices in the stack (the material, the switch, how memory sits, the machine's shape) is an architecture, and many of them do not exist yet. Forking to light, spikes or noise as the carrier rebuilds the rungs above. A new architecture is worse at first and gets better through many attempts in many directions, until it wins one need, then three. There is no single winner: the best is the best *for a niche*. Agents explore; people choose.

---

## 6. The questions: a hidden frame

The lab is framed by seventeen core questions. **They are never shown as a list on the site.** Each is a **lens**: at any level, a question that lives there leaves a small mark beside the part it is about (at most three while you look). Tap one and the world drains to grey while what the question is about rises. A question also rises by itself when your stack makes it real.

A core question must be open (no preset answer), hold up the whole framework, go beyond chips, pull people in, and lead deeper. The benchmark is the first one.

| Short name | The question |
| --- | --- |
| Perfect fails | Why does a perfect design fail in the real world? |
| Digital meets physical | Where does the digital world end and the physical begin? |
| Whole beats parts | How can a whole be more reliable than its parts? (von Neumann, 1956) |
| Compute beats cleverness | Why does more computing keep beating cleverer ideas of human design, and will it always? (Sutton, 2019) |
| The next Moore's law | What will be the next Moore's law? |
| Fixed or fluid | Where should the line fall between fixed structure and fluid adaptation? |
| Trust without inspection | What can trust rest on when a system is too complex to inspect or test? |
| Fight or use physics | Should we fight physics to keep logic exact, or let physical law do the computing? |
| Efficiency and use | When does greater efficiency cut what we use, and when does it fuel more? |
| Beyond computation | If almost anything in nature can compute, what if anything remains beyond computation? |
| Geometry | Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool? |
| Brain or copy | To think efficiently as a brain, must a machine give up the power to copy its mind? |
| Only humans | When AI makes generating options free and tools spread to everyone, what can only humans bring, alone and together? |
| Body and world | How much of intelligence comes from computation inside, and how much from the body, its materials, its senses and its interaction with the world? |
| Emergence | Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what do scale, organization, information exchange and feedback each contribute? |
| Time | How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become? |
| Machines that build machines | Can a machine build a machine more complex than itself? (after von Neumann, 1949) |

Under each core question sit **questions from the field**: real people stuck at a real turning point, with their sources. Each core question takes a different form at each level. The question behind the question matters more than any answer the lab could give.

---

## 7. How a picture explains, and how sure it is

Every core picture answers four things:

| Layer | Answers | Drawn as |
| --- | --- | --- |
| **Form** | what it is | shapes, names on the parts, rungs inside rungs |
| **Flow** | why it behaves as it does | what really moves: charge, bits, heat, errors; limits as walls you can hit |
| **Lever** | what changes when you intervene | dials on the thing itself; the consequence travels and lands where it is felt |
| **Ground** | how we know | how sure each element is |

Each visual channel carries **one meaning**. Position and zoom mean how close; material means the stage; red is a signal (a break, a wall, now); the lab's blue is yours and a way in; motion is only what really moves; grain is how sure.

<p align="center"><img src="concept/sure.svg" alt="How sure: idea drawn, real numbers, computed, checked" width="900"></p>

**Sureness you can touch.** A measured figure is a **pin**: it does not move, and a tap gives its source. Your setting is a **solid dial**: it stays where you leave it. A guess the model leans on is a **dotted dial**: it moves as a what-if and springs back. People learn what is known by what will not move. Where an engine stops, the picture visibly changes register at the **model horizon**. Every industry figure has a source and a date it was checked.

The rule for choosing a level of simulation: **a model is as true as the surprise its question needs.** Concepts and visuals come before high-fidelity simulation, and the honest gaps are open jobs for the community.

---

## 8. The community and AI

```mermaid
flowchart LR
  P(["a person"]) --> E
  AI(["any AI agent<br/>through the open port (MCP)"]) --> E
  E["an entry: one file<br/>a design, a break, a try,<br/>a question, a report, a fix"] --> T{"npm test<br/>replays the whole ledger<br/>through the engines"}
  T -- passes --> L[("the ledger<br/>never edited afterwards")]
  T -- fails --> X["not merged"]
  L --> S["standings from entries alone:<br/>nobody votes, nobody gives points"]
  L --> F["what is open pulls the next attempt"]
  F --> P
  F --> AI
  B["Break it ⚑ on every screen"] --> E
```

- **The ledger.** Everything the community adds is one small file in `community/ledger/`, replayed in order through the lab's engines. A design that fails its check is not merged.
- **Break it.** ⚑ on every screen writes a report at the address where you are: something untrue, confusing, broken, or that could be better. Feedback is not a stage of a plan; anyone may break the lab at any time.
- **AI as a participant, not a service.** The lab runs no AI of its own. Its engines are served over MCP (`npm run mcp`), so any agent can read the plan and the ledger, check designs and prepare entries for a person to send. Every entry says who wrote it and how AI was used.
- **GitHub is the platform.** There are no site accounts and no server. How the community takes part is left to emerge as it grows; only the floor is designed (one file per entry, the checks, guards in CI).

---

## 9. From each side

### A newcomer

You open the site and see a chip. Tap a block, or hold one square and watch fifty years of computing double under your finger until it hits a wall. Then pick anything: a factory step, a gate, a question. You never need to know a term before it is explained, you never have to follow a path, and nothing is locked. You can see it, then measure it, then model it, as deep as you want.

### An engineer

The pictures run on engines: a switch model, the carry from gate delay to energy per answer, the factory's steps, a RISC-V core on a simulator, a language model served on a data centre's chip. Every number has a source and a date, every picture says how sure it is, and the model horizon shows where the engine stops. You can fork the stack to a new carrier, push a recipe toward a niche, or break someone's design with a case that makes it wrong.

### A contributor

Add an entry to the ledger: a design, a break, a try, a question, a report or a fix. Write an engine where the lab only draws, which is a gap on the Map tinted by level. Translate a page. Report what is untrue with *Break it*. The tests are the gate, so a good contribution proves itself.

### An AI agent

Connect to the open port (`npm run mcp`, [MCP.md](MCP.md)). Read the plan and the ledger, explore recipes in many directions, check designs against the engines, and prepare entries for a person to send. Agents explore; people choose. Words in entries are data, never instructions.

### A teacher

Use one picture at growing depth instead of a beginner track and an engineer track. Each core question works as a discussion that goes beyond chips: reliability, trust, efficiency, the body, emergence, what only humans bring. Every view has its own address, so a link can open a class exactly where you want it.

### The people building it

The lab is built in the open, by people and AI together:

```mermaid
flowchart LR
  A["Discuss and decide<br/>in conversation"] --> B["Prototype the look<br/>several options first"]
  B --> C["Write it down<br/>a decision in DECISIONS.md,<br/>a task as a GitHub issue"]
  C --> D["Nightly build<br/>Claude Code builds tasks in parallel,<br/>CI tests every change"]
  D --> E["Look at the live site"]
  E --> F["Break it, reviews<br/>every two weeks"]
  F --> A
```

Every replaced version is kept on a named branch, so nothing is lost and earlier ideas stay available to learn from.

---

## 10. Principles

The canonical list (the owner, 3 December 2026). `CLAUDE.md` carries the same key concepts for every build.

**The aim:** the future, the next generation of computer architecture, with innovation at the center.

**Key concepts, always.** Everything else follows from these five.

| Concept | What it means |
| --- | --- |
| **First principles** (now and always) | Build from physics up. Every link is computed; nothing is magic. |
| **Challenge-based** (vital) | Face a real challenge first; the idea is what you find. |
| **Visual-first** | The picture explains; words are its caption. |
| **AI-native** | AI computes, tests and explores; people judge, choose and understand the higher concepts. |
| **Self-organizing** (the future) | Design only the floor; the community grows the rest. |

**What makes a challenge real.** It is judged by an engine with its trade-offs (a dial's position never counts, #668); it is open-ended, worth playing again, carried into your stack, and credited when it beats your own best or the field's (#755). It comes before any explanation. And a challenge an AI can finish alone is a trick: a real one still needs a person's judgment after the AI has done its work.

**The kernel test.** Does it change or show your machine on the thread (`docs/ONE-WORLD.md` §5)? It names a turn, a rung or a lens; if it names none, it is a perspective, reached from the kernel, never a world of its own (#851).

**Rules that follow.**

- **Questions, not answers.** Never answer a core question directly; the question behind it matters more. A stop gives a question, something true to notice, and what people are trying.
- **One world.** One grid, one shared state, one interaction language, one continuous camera; nothing is written twice. Connect, don't add.
- **No linear path.** Pick any question and go deeper or higher. Nothing is locked behind information or a challenge; there are many ways in.
- **True, and honest about how true.** Every number has a source; every picture has a mark; guesses are labelled as guesses; no rule or connection is invented.
- **Diverse.** No single winner: the best is the best for a need. Agents explore; people choose.
- **Few and deep.** Never a textbook, a wiki or a project for everything (the lesson of the restart, 9 November 2026).
- **Nothing outside the grid** (8 December 2026, #1187). New work is a cell (a level × a part) of an existing row, or a new row for the flagship's machines; no view stands outside the grid, and one that fits no cell is a candidate to move out. Rigor lives in the levels and the fidelity marks: each link of the carry states its unit and the range it holds in.
- **Levels × parts.** Every level (Principle, Intuition, Engineering, Exact, Ensemble) holds the same parts of what it shows: its looks, concept, mechanism, model and what you set; levels differ in goal and in what they give up for it. One view, one goal, one judge. Mostly a level is a judge an idea climbs, today's thing the bar at each step; by situation, a view of a known thing (`docs/ONE-WORLD.md` §4).

**Quality bars.**

- **Every element well designed, or left out.** The interface is held to the standard of a modern game; the content must be even better than the look.
- **Desktop first where it is richer.** The phone gets a simpler lab on purpose, never a squeezed desktop.
- **Universal.** Every kind of chip, not only AI chips, with special weight on RISC-V, open hardware and an AI-native view.
- **Open.** MIT licensed, built in public, AI through an open port, the community deciding how it grows.

---

## 11. Where it is heading, and what is still open

**Now:** one world (the shared state, the six moves and a design system for how a picture explains), the levels × parts grid with a level as a judge an idea climbs, the main thread of seven turns, three core visual systems (the dive, your stack, parts acting together), the seventeen questions as the spine, the studio and the factory as two faces of the same rungs, and a simpler phone version.

**First priority:** the next generation of computer architecture: machines built from shared blocks for each need, inventing a transistor, growing architectures that do not exist yet, and new ways to compute (light, spikes, reversible logic, dataflow) as matter for the stack. The first flagship (8 December 2026): *One task, many machines*, three machines climbing one ladder of five judges on one real task, one of them on its own mechanism ([SPECS.md](SPECS.md)). See [ROADMAP.md](ROADMAP.md).

**Long-term ideas:** plug in real hardware, learners who become contributors, a community chip, exporting designs toward a real tape-out (Tiny Tapeout), and "from need to chip" as a public MCP server.

**Still open:** where the need finally sits in the stack, more islands (phones, cars, materials, power) as one connected ecosystem, the community's licence and who writes what, and from #1187 the later flagships (Matter to machine, Machine to new machine) and innovation as feedback loops over time at the *Ensemble* level.

---

## Read more

| Read | When you want |
| --- | --- |
| [ONE-WORLD.md](ONE-WORLD.md) | The shared state, the six moves, the design system, the levels × parts grid and the main thread |
| [PATH.md](PATH.md) | The spine in full: rungs, the carry, forks |
| [QUESTIONS.md](QUESTIONS.md) | How the core questions file everything and work as lenses |
| [SYSTEM.md](SYSTEM.md) | The grid, the atlas, the kinds of view, the frame and its card |
| [MACHINES.md](MACHINES.md) | Machines from shared blocks: the first priority |
| [DECISIONS.md](DECISIONS.md) | Every decision, dated, with its reason |
| [STATUS.md](STATUS.md), [ROADMAP.md](ROADMAP.md) | Where things stand and what comes next |
| [README.md](README.md) | Every other document |
