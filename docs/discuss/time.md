---
title: Time: how do timescales shape what a system can become?
label: q:time
---

> **How do the timescales of computation, memory, learning, and environmental change shape what a system can do, adapt to, and become?**

![Time: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/time/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/time">opensilicon.cc/#/q/time</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

A chip ticks billions of times a second, is made in months, and must work for years in a world that keeps changing. Which pace decides depends on how fast the world around it moves.

- **In a chip:** A chip lives at many paces at once: it ticks in a fraction of a nanosecond, waits hundreds of ticks for far memory, takes months to make and years to design, and must keep working for a decade. When one pace speeds up and another does not, the slow one decides.
- **In the age of AI:** A model learns for weeks on thousands of chips and answers in a fraction of a second, about a world that kept changing while it trained. How often to learn again, and what to keep close at hand rather than fetch, are questions of time.
- **Beyond chips:** A cell, a brain and a forest each work at many paces at once, from a molecule’s jiggle to a lifetime. Whatever lasts has found a way to change about as fast as its world does, or to wait it out.

**Still open:** *When the world changes faster than a chip can be made or a model trained again, what should be fixed in silicon, what learned, and what fetched again each time?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Time"))
  Q --> B0["How fast the world changes"]
  Q --> B1["Memory"]
  Q --> B2["Learning"]
  Q --> B3["Ageing"]
  Q -.-|"the factory's months against the doubling"| R0(["The next Moore's law"])
  Q -.-|"slower steps that waste less"| R1(["Fight or use physics"])
  Q -.-|"what time does to a copy that passed"| R2(["Perfect fails"])
  Q -.-|"each generation builds the next"| R3(["Machines that build machines"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3 r
```

**It meets** (each opens that question's thread):

- [The next Moore's law](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Amoore): the factory's months against the doubling. *Chips get better every couple of years and a wafer takes months to make: how much of the pace does the factory's queue eat?*
- [Fight or use physics](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aphysics): slower steps that waste less. *Could physical law do the computing for almost no energy, if it were given the time?*
- [Perfect fails](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aperfect): what time does to a copy that passed. *A copy passes every test today: how long until time makes it fail, and can heat or rest repair it?*
- [Machines that build machines](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aself): each generation builds the next. *Tools build chips and chips design the next tools: does each turn take less time, or more?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/time)
- [Describe, Design studio, looking through this question](https://opensilicon.cc/#/on/time/bench/logic)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>How fast the world changes:</b> When the world changes faster than a chip is made, what should be fixed in silicon?</summary>

- What should be learned instead, and what fetched again each time?
- How would you measure how fast a chip's world changes?

</details>

<details><summary><b>Memory:</b> How often must a thing be used to be worth keeping close?</summary>

- Does the answer change as memory gets cheaper?
- What does forgetting cost a system, and what does it save?

</details>

<details><summary><b>Learning:</b> How long may a system take to learn, if its world keeps changing?</summary>

- Is a model trained once a fixed part, like silicon?
- What should a system keep from what it learned before?

</details>

<details><summary><b>Ageing:</b> What does time do to a chip that passed every test?</summary>

- Could heat or rest repair what time wore out?
- Must computing cost energy, or could it cost only time?

</details>

## Start here

- **Try:** On the card, change how long the world takes to change. ([open the card](https://opensilicon.cc/#/q/time))
- **Notice:** Which pace decides what is best to fix, to learn or to fetch, and where that changes.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[How often must a thing be used to be worth keeping in memory, rather than fetched again when it is needed?](https://doi.org/10.1145/38713.38755)** (Jim Gray and Franco Putzolu, 1987)  
  *With memory that keeps its bits without power and far memory a cable away, what is the time now, and does it still hold for a model's numbers?*
- **[Must a computation cost energy, or could it cost only time?](https://doi.org/10.1147/rd.176.0525)** (Charles Bennett, 1973)  
  *How slow is too slow to be worth it, and could a whole computer run this way?*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
