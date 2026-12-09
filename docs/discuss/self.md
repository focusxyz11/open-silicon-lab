---
title: Machines that build machines: can a machine build a machine more complex than itself?
label: q:self
---

> **Can a machine build a machine more complex than itself?**

![Machines that build machines: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/self/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/self">opensilicon.cc/#/q/self</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

A factory builds things simpler than itself; a cell builds a copy of itself, and over time living things grew more complicated than the first ones. A machine that builds machines falls on one side or the other, and nobody knows what decides which.

- **In a chip:** Programs place the cells of every large chip, and they run on chips that earlier programs helped design. Each generation of chips is built with the last; whether that loop can find designs no person would is still argued.
- **In the age of AI:** Agents now propose changes to designs, and models help train the models after them. A search learns to pass the test it is given, so the test decides what grows: who writes it, and could a machine write a better one?
- **Beyond chips:** A cell copies itself from a description it carries, with a few mistakes, and the world tests the copies. Over very long times that loop built living things far more complicated than the first ones.

**Still open:** *What decides whether what a machine builds can outgrow it: the description it copies, the builder, or the test? And who says what the test is?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Machines that build machines"))
  Q --> B0["Mistakes in the copy"]
  Q --> B1["The test"]
  Q --> B2["A threshold"]
  Q --> B3["A design nobody can explain"]
  Q -.-|"fixed only when it stops growing"| R0(["Fixed or fluid"])
  Q -.-|"a whole no part was drawn to be"| R1(["Emergence"])
  Q -.-|"what is left when the machine walks the thread"| R2(["Only humans"])
  Q -.-|"each generation builds the next"| R3(["Time"])
  Q -.-|"trusted by what it measures"| R4(["Trust without inspection"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4 r
```

**It meets** (each opens that question's thread):

- [Fixed or fluid](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aline): fixed only when it stops growing. *If a design can rebuild itself, what in it must stay fixed so that it is still the same machine?*
- [Emergence](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aemerge): a whole no part was drawn to be. *When a search builds a machine, can the machine do what none of the parts it chose was meant to do?*
- [Only humans](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ahuman): what is left when the machine walks the thread. *If a machine can design, make and test the next machine, what is left for people to do?*
- [Time](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atime): each generation builds the next. *Tools build chips and chips design the next tools: does each turn take less time, or more?*
- [Trust without inspection](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atrust): trusted by what it measures. *A part no one designed passes every test: can it be trusted where it was not tested?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/self)
- [The job, Design studio, looking through this question](https://opensilicon.cc/#/on/self/bench/need)
- [Your stack: Mind](https://opensilicon.cc/#/stack/mind)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>Mistakes in the copy:</b> Are a builder’s mistakes what lets its copies grow, or what makes them decay?</summary>

- How many mistakes can a copy carry before nothing good is kept?
- Would a perfect copier ever build anything new?

</details>

<details><summary><b>The test:</b> Who writes the test that decides which copies go on?</summary>

- What does a search learn when the test can be passed by a trick?
- Could the test change as the machines grow?

</details>

<details><summary><b>A threshold:</b> Is there a size below which a machine only builds simpler things?</summary>

- Is copying yourself the same ability as building something richer?
- Where is a factory that prints chips on that line, and where is a cell?

</details>

<details><summary><b>A design nobody can explain:</b> Would you ship a design that works when nobody can say why?</summary>

- What would you need to check before you trusted it?
- If it works only on one chip, is it a design at all?

</details>

## Start here

- **Try:** On the card, let a row of gates copy itself for sixty generations, first with no copying mistakes, then with three in ten. ([open the card](https://opensilicon.cc/#/q/self))
- **Notice:** Which jobs the copies do that the person's design never did, and what the test counted as a job.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[Can machines that build machines go from simpler to more complicated, or must each build something simpler than itself?](https://archive.org/details/theoryofselfrepr00vonn_0)** (John von Neumann, lectures of 1949, book of 1966)  
  *Where is that threshold for a factory, or for a chip whose tools are designed by chips, and has anything made by machines yet passed it?*
- **[If a search finds a circuit no one designed, does it work for the reasons the design says?](https://cse-robotics.engr.tamu.edu/dshell/cs625/Thompson96Evolved.pdf)** (Adrian Thompson, 1996)  
  *Can what a search finds be trusted on another chip, or on another day, when no one can read why it works?*
- **[Can a program that rewrites its own code keep getting better, and how would anyone know it got better rather than better at the test?](https://arxiv.org/abs/2505.22954)** (Jenny Zhang, Shengran Hu, Cong Lu, Robert Lange and Jeff Clune, 2025)  
  *The loop that chooses which version to keep was written by people and stays fixed: what happens when the machine may change that too, and who then checks what it measures?*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
