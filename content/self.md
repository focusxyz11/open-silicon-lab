# Can a machine build a machine more complex than itself?

> **The question behind it:** when the made can outgrow its maker, what is left for the people who started it?

*The seventeenth core question, decided by the owner on 3 December 2026 (#863, `docs/DECISIONS.md`). It came after the
eleven worlds and is not one of them: this document is written in their form so it can be read the same way, and the
lab files under it what it asks (`src/data/frame.js`, `docs/QUESTIONS.md`).*

## Why it is open

**It is John von Neumann's question, asked again.** In lectures at Illinois in 1949 he asked whether automata could
build automata, and whether that construction could go from simpler kinds to more complicated ones. **The two answers
we see around us point opposite ways.** A factory makes things simpler than itself: the machines that print a chip are
far harder to build than any one chip they print. Life makes things as complex as itself, or more: a cell copies
itself, and over time living things have become more complicated than the first ones. Today the question is no longer
only a thought experiment. Programs design the chips that programs run on; agents propose changes to designs; matter
that settles or learns sets its own structure. Nobody knows what decides on which side a machine falls, or whether a
person is still needed at the turn where it goes from one side to the other.

## What is true

**1. Von Neumann drew a machine that builds machines.** His design was a pattern on a grid of cells, each in one of 29
states, that reads a description of a machine and builds it, including a copy of itself with its description. He
worked on it in the 1940s; it was published after his death, completed by Arthur Burks, as *Theory of Self-Reproducing
Automata* (1966), and first run on a computer in the 1990s
([Wikipedia: Von Neumann universal constructor](https://en.wikipedia.org/wiki/Von_Neumann_universal_constructor)).
He argued that below some level of complication, what a machine builds is simpler than itself, and above it, it need
not be.

**2. Copying yourself can be much simpler than building anything.** In 1984 Christopher Langton found a loop on a grid
of cells with 8 states that copies itself, far smaller than von Neumann's machine. It can build nothing but copies of
itself ([Wikipedia: Langton's loops](https://en.wikipedia.org/wiki/Langton%27s_loops)). Copying and building something
more complex are two different abilities.

**3. A search can find a circuit nobody can explain.** In 1996 Adrian Thompson let evolution design a circuit on a
programmable chip to tell two tones apart. It worked, and some cells it needed were not connected to the rest of the
circuit; it also worked only on that one chip, using physics no designer had put there
([Wikipedia: Evolvable hardware](https://en.wikipedia.org/wiki/Evolvable_hardware)).

**4. A printer can print much of itself, but not all.** The RepRap project, started in 2005, built a 3D printer that
prints many of its own plastic parts; its motors, electronics and metal parts still come from elsewhere
([Wikipedia: RepRap](https://en.wikipedia.org/wiki/RepRap)).

**5. Programs already help draw chips.** Programs that turn a description into gates and place the cells have been
used for decades, and they run on chips that earlier programs helped design. In 2021 a team at Google reported a
learning program that placed the large blocks of a chip in hours, used for its own AI chips
([Mirhoseini et al., Nature](https://www.nature.com/articles/s41586-021-03544-w)); other researchers disputed how much
better it was, and the argument went on for years.

## The visual system: Generations

**What it lays out:** a maker and what it makes, side by side, and what that makes in turn: generations in a row, each
drawn at a size that shows how complicated it is.

**What you can do:** change what each generation copies, what it changes and what tests it, and see whether the row
grows, stays the same, or shrinks back.

**What it shows that words cannot:** where the line between a copy, a simpler thing and a more complicated one falls,
and which part of the loop (the description, the builder, the test) moves it.

**Status:** built as a card, `#/q/self`, with its picture and its engine (`src/engines/generations.js`, a computed model of its own). Its rising on Your stack waits for #911.

## The engine

**What it computes:** whether a search with copies, small changes and a test finds a design at least as good as a
person's, and how much computing it needs; how a population of designs changes over generations.

**Its maths:** search and selection; counting the cells of a design; settling energy for the spins.

**What it decides:** whether a design found by a machine passes its test, and what it costs against a person's.

**Today:** `src/engines/evolve.js` and `src/engines/search.js` (a circuit found by search, at the gates),
`src/engines/settle.js` (spins that settle into a memory), and `src/engines/generations.js` (a machine that builds a machine, and a measure
of how complicated each generation is).

## Questions inside

| Question | Something true to notice |
| --- | --- |
| A blind search found a circuit that works and nobody can explain. Would you ship it? | Thompson's evolved circuit needed cells that were not connected to it. |
| Nobody placed these cells by hand. If software arranged them, who is the designer? | The programs that place cells run on chips such programs helped design. |
| A thousand designs pass every check. Which one, and who chooses? | Programs can make more passing designs than any team can look at. |
| This shape is made by adding layers and carving most of them away. Could it grow by itself instead? | Life builds with atoms at room temperature, from a description it copies. |
| Coupled spins settle into a memory nobody wrote. Who built it? | The same physics makes a magnet. |

## Challenges

| Challenge | What you change | What the engine judges |
| --- | --- | --- |
| **Design it, or search for it?** Find how much computing a blind search needs to beat a person's design. | the computing, the inputs the checker tries | whether the design found is right and smaller (the search engine) |
| **A thousand that pass.** Of a thousand designs that all pass every check, choose one, and say what for. | which design, and the reason | that the choice is a passing design with a reason given |
| **Spins that remember.** Store patterns in coupled spins and still recall them. | how many patterns, which spins are coupled | the share of histories recalled (the settling engine) |
| **Evolve a circuit: beat the person.** Let evolution find a majority voter with fewer cells. | the search | the cells of the design found (the evolution engine) |

## Innovation direction: let the loop run, and watch it

- **Design by search and learning.** Programs that place, route and choose designs. The catch: a design nobody can
  explain is hard to trust, and the test decides what the search learns to pass.
- **Hardware that changes itself.** Programmable chips, and matter that learns in its own cells. The catch: what was
  checked before it shipped is no longer what runs.
- **Self-assembly.** Structures that grow from their parts, as crystals and cells do. The catch: today they grow
  regular patterns, not the irregular wiring a computer needs.
- **Agents that propose forks.** Many variations of a design tried at once, the good ones kept. The catch: a person
  still has to say what *good* means.

## Community topic: who made it

Every design in the lab already says who wrote it and how AI was used. Kept over time, these records become a table of
generations: which designs came from which, what each changed, and where a person stepped in.

**How it is judged:** each entry names the design it came from and what changed; the engines check that it builds and
passes. Nobody votes.

## Real cases

- **The universal constructor** (1940s, published 1966): a machine on paper that builds machines, itself included.
  ([Wikipedia](https://en.wikipedia.org/wiki/Von_Neumann_universal_constructor))
- **An evolved circuit** (1996): a design found by evolution, entwined with the physics of its one chip.
  ([Wikipedia](https://en.wikipedia.org/wiki/Evolvable_hardware))
- **RepRap** (2005): a printer that prints much of itself.
  ([Wikipedia](https://en.wikipedia.org/wiki/RepRap))

## Where it meets other questions

- **[limit](limit.md):** the circuit a blind search found, and what it means to ship what nobody can explain.
- **[idea](idea.md):** cells nobody placed by hand, and who the designer is.
- **[know](know.md):** what a search program knows when it is done.
- **[life](life.md):** life copies itself and grows more complex; a lab that organizes itself.
- **[make](make.md):** the machines that make chips, far harder to build than what they make.

## From earlier work

The limit world's evolved circuit and the challenges *Evolve a circuit* and *Design it, or search for it?* came first;
this question takes them and asks what happens when the loop that found them runs on its own.
