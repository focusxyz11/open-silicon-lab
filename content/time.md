# How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?

> **The question behind it:** what can keep up with a world that changes at every pace at once?

*The sixteenth core question, decided by the owner on 29 November 2026 (#624, `docs/DECISIONS.md`). It came after the
eleven worlds and is not one of them: this document is written in their form so it can be read the same way, and the
lab files under it what it asks (`src/data/frame.js`, `docs/QUESTIONS.md`).*

## Why it is open

**Every system lives at several paces at once.** A chip switches in a fraction of a nanosecond, holds a bit for
milliseconds or for years, takes months to make, years to design, and is used for a decade in a world that keeps
changing around it. **Each of these paces limits what the others can do**, and they do not move together: when one
speeds up and another does not, the slow one decides. What a system can do depends on its fastest pace; what it can
adapt to, on its slowest; what it becomes, on how the two meet the world's. Nobody knows a rule that says which pace
to buy next.

## What is true

**1. A tick is very short, and almost nothing else is.** By 2004 the fastest desktop chips ticked about 3.8 billion
times a second and stopped there, held back by heat
([Wikipedia: Pentium D](https://en.wikipedia.org/wiki/Pentium_D)). One tick is about a quarter of a nanosecond:
in one second, nearly four billion of them.

**2. The paces drift apart.** In 1995 Wulf and McKee pointed out that processors were getting about 80% faster a year
and memory about 7% ([Hitting the memory wall](https://libraopen.lib.virginia.edu/public_view/k35694375)). Two paces
that grow at different rates do not stay a fixed ratio apart: every year the processor waits more of its ticks for
memory. This is the memory wall.

**3. How long to keep something is a question of prices and pace.** In 1986 Jim Gray and Franco Putzolu worked out
when it is cheaper to keep a record in memory than to read it from disc again: for a record of a kilobyte, if it is
used about every 400 seconds or more often, keep it
([The 5 minute rule](https://dsf.berkeley.edu/cs286/papers/fiveminute-tr1986.pdf)). Ten years later, with every price
changed, Gray and Graefe did the sum again: for the larger pages then in use, about 266 seconds
([The five-minute rule ten years later](https://arxiv.org/abs/cs/9809005)). The answer is a time, and it stayed near
five minutes because the prices and the page sizes moved together.

**4. Going slowly can save energy.** Charles Bennett showed in 1973 that any computation can be done by a machine that
never throws a bit away, and that such a machine could in principle use as little energy per step as you like, if it
runs slowly enough ([Logical reversibility of computation](https://www.cs.princeton.edu/courses/archive/fall06/cos576/papers/bennett73.html)).
Speed and energy trade against each other: time is a resource like any other. A 22-nanometre test chip has recovered
some of its energy this way ([Science News](https://www.sciencenews.org/article/computer-chip-reuses-energy)).

**5. A chip takes months to make.** A wafer at 28 nm goes through 40 to 50 mask layers in about 40 days; at 7 nm, 80 to
85 layers in about 80 to 85 days, about a day or a day and a half per layer
([ECIA, Understanding Lead Times](https://ecianow.org/assets/docs/Stats/LeadTimes/Understanding%20Lead%20Times.pdf)).
A factory running nearly full is cheapest per wafer and makes every wafer wait longest.

**6. The things that make chips take years.** A new factory takes about two years to build at best
([New Electronics](https://www.newelectronics.co.uk/content/news/tsmc-looks-to-compress-arizona-fab-construction-into-just-two-years)),
and for fifty years the number of transistors on a chip doubled about every two years
([Karl Rupp's data](https://github.com/karlrupp/microprocessor-trend-data)). A factory is planned for chips that do
not exist yet.

**7. Some chips must outlast many generations.** A car's electronics are expected to work for 15 years or more
([Monolithic Power Systems](https://www.monolithicpower.com/jp/learning/resources/automotive-electronics-reliability-testing-starts-and-ends-with-the-mission-profile)):
seven or eight doublings, during which the factories that made the chip move on and its spare parts get harder to find.

**8. Learning has its own pace.** A large AI model trained on 16,384 chips met 419 unexpected interruptions in 54 days
([Meta, Llama 3](https://arxiv.org/abs/2407.21783)): its training is long enough that the machine fails many times
while it learns. A model learns at one pace, is used at another, and the world it describes changes at a third.

## The visual system: Clocks

**What it lays out:** one axis of time, from a tick to a lifetime, on a scale where each step is ten times the last.
Every pace the lab knows stands on it as a mark, by its kind: computing (a tick, a fetch from memory), keeping (how long
a bit or a record is held), making and learning (a wafer through the factory, a model trained), and the world (a
doubling, a car's life).

**What you can do:** drag the world's pace along the axis and see what fits inside it: how many ticks, how many
wafers, how many doublings; which systems can follow a world that changes that fast, and which cannot change at all.

**What it shows that words cannot:** that the paces are many factors of ten apart, so a change at one of them is
invisible from another, and that the slowest pace a system has is the one it cannot escape.

**Status:** its card's picture (`#/q/time`, #627) draws the axis; the lens repaints the block with the memory wall.

## The engine: Time

**What it computes:** how many of one timescale fit in another; the break-even interval of the five-minute rule from
its prices; the gap between two paces after some years of growing at different rates.

**Its maths:** counting and ratios; Gray's break-even formula (pages per megabyte over accesses per second, times the
price of a disc over the price of a megabyte); compound growth.

**What it decides:** whether something is kept or fetched again; how far two paces have drifted; whether a system
changes fast enough to follow a change in the world.

**Today:** `src/engines/time.js` (#627), tested in `tests/time.test.mjs`. Missing: memory that forgets (a bit held,
refreshed or lost), and learning that keeps up with a changing world.

## Questions inside

| Question | Something true to notice |
| --- | --- |
| Is it cheaper to keep this in memory, or to fetch it again when it is needed? | Gray and Putzolu's answer was a time: about five minutes, for a kilobyte in 1986. |
| The processor got faster every year and memory barely did. What happens to the time between them? | It grows every year, even if both get faster. |
| Can a computation cost less energy if it is allowed to take longer? | Bennett showed it can, in principle, as long as nothing is thrown away. |
| A wafer waits most of its time in the factory. Why not run the factory less full? | Fuller is cheaper per wafer and slower for every wafer. |
| A chip is frozen the day it is made. What happens when what it serves keeps changing? | Software is how a frozen chip keeps up. |
| A car's chip must work for fifteen years. Who makes it in year twelve? | The factories that made it move on to newer chips. |
| A model learns for weeks. How old is the world it knows? | Training is long enough that the machine fails many times while it learns. |

## Challenges

| Challenge | What you change | What the engine judges |
| --- | --- | --- |
| **Through the factory in time.** Get your wafers through the factory in under 60 days while it runs nearly full. | how full the factory runs, how many layers | the days a wafer takes (the chip engine) |
| **A chip that is quick to make.** Make a chip that needs fewer layers and still has its cores. | the layers, the cores | the laps a wafer goes round |
| **Compute without erasing.** Build an adder from Toffoli gates, then find the fastest steps at which it loses 100 times less energy. | the speed of the steps | the energy lost (the reversible lab) |
| **Keep it or fetch it.** Given a disc's price and speed and memory's price, say how often a record must be used to be worth keeping. | the prices, the record's size | the break-even interval (not built yet) |

## Innovation direction: buy the pace that decides

- **Memory beside the logic.** Stacks of memory in the package, and memory that computes, shorten the wait the memory
  wall keeps adding. The catch: they cost area and money, and the wall moves to the next level out.
- **Reversible and adiabatic logic.** Slower steps that recover their energy. The catch: more transistors, slower, and
  no whole computer built this way yet.
- **Faster factories.** Smaller factories with shorter cycles, and printed flexible chips made in under two days
  ([Pragmatic](https://www.pragmaticsemi.com/manufacturing)). The catch: they make simpler chips.
- **Chips that learn after they are made.** A chip that changes in the field follows the world. The catch: what was
  checked before shipping is no longer what runs.

## Community topic: paces that moved

A table of paces: each with what it measures, its value, its date and its source, kept as a series over the years, so
anyone can see which paces moved and which stood still (the five-minute rule redone every ten years is the model).

**How it is judged:** each entry needs a dated source; an entry that claims a pace moved needs two, a before and an
after. The engine checks the ratios between them.

## Real cases

- **The five-minute rule** (1986, revisited 1997 and later): the time a record should stay in memory, from prices.
  ([Gray and Putzolu](https://dsf.berkeley.edu/cs286/papers/fiveminute-tr1986.pdf))
- **Logical reversibility** (1973): computation need not cost energy per step, given time.
  ([Bennett](https://www.cs.princeton.edu/courses/archive/fall06/cos576/papers/bennett73.html))
- **The memory wall** (1995): two paces drifting apart.
  ([Wulf and McKee](https://libraopen.lib.virginia.edu/public_view/k35694375))

## Where it meets other questions

- **[scale](scale.md):** the next Moore's law is a question of pace: what doubles, how often, and for how long.
- **[limit](limit.md):** the energy floor holds for erasing a bit; reversible logic gets under it by going slowly.
- **[fail](fail.md):** wear and silent errors are what time does to a chip that passed its tests.
- **[make](make.md):** a wafer's months in the factory, and the years a factory takes to build.

## From earlier work

The scale world's Clock (time at every scale, from a switch flip to fifty years) is the nearest thing the lab already
has; this question takes its axis and asks what each pace does to the others. The challenges *Through the factory in
time* and *A chip that is quick to make* came from the factory's flow.
