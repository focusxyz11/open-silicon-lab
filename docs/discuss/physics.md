---
title: Fight or use physics: fight physics, or let it compute?
label: q:physics
---

> **Should we fight physics to keep logic exact, or let physical law do the computing?**

![Fight or use physics: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/physics/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/physics">opensilicon.cc/#/q/physics</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its sixteen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

A digital computer forces matter to behave like exact logic, and pays for it in energy. Matter can also settle a sum by itself, cheaply, and a little differently each time.

- **In a chip:** Every margin, every refresh and every error check is energy spent holding physics back. As switches shrink toward atoms and voltages fall, holding it back costs more.
- **In the age of AI:** AI’s sums can be a little wrong and still be useful. That reopens old ideas: analog circuits, light, noise used on purpose, memory that computes where it sits.
- **Beyond chips:** Evolution never built exact logic. Brains and cells compute with whatever their chemistry does. Which answers really need to be exact?

**Still open:** *Which answers need exact logic, and which could a piece of matter settle by itself, a little differently each time?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Fight or use physics"))
  Q --> B0["Heat as noise"]
  Q --> B1["Matter settling a sum"]
  Q --> B2["Atoms out of place"]
  Q --> B3["Exact or close"]
  Q -.-|"the limits of shrinking"| R0(["The next Moore's law"])
  Q -.-|"making a clean 1"| R1(["Digital meets physical"])
  Q -.-|"computing with physical law"| R2(["Beyond computation"])
  Q -.-|"memory that computes"| R3(["Brain or copy"])
  Q -.-|"lower voltage, slower clock"| R4(["Efficiency fuels use"])
  Q -.-|"atoms out of place"| R5(["Perfect fails"])
  Q -.-|"the shape does the work"| R6(["Body and world"])
  Q -.-|"slower steps that waste less"| R7(["Time"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4,R5,R6,R7 r
```

**It meets** (each opens that question's thread):

- [The next Moore's law](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Amoore): the limits of shrinking. *When a part is a few dozen atoms long, does shrinking it further still make it better?*
- [Digital meets physical](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Adig): making a clean 1. *How much noise could a computer live with if it stopped insisting on a clean 1?*
- [Beyond computation](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Anat): computing with physical law. *If physical law can compute some answers by itself, which answers still need logic?*
- [Brain or copy](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Acopy): memory that computes. *If the memory itself does the computing, what is left to copy: the program, or the chip?*
- [Efficiency fuels use](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aeff): lower voltage, slower clock. *Running slower at a lower voltage saves energy. When is waiting worth it?*
- [Perfect fails](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aperfect): atoms out of place. *When a few atoms out of place change how a switch behaves, can any two switches be the same?*
- [Body and world](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Abody): the shape does the work. *When a body's shape or material does part of a task by itself, is that physics computing, or the body thinking?*
- [Time](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atime): slower steps that waste less. *Could physical law do the computing for almost no energy, if it were given the time?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/physics)
- [Machine, The factory, looking through this question](https://opensilicon.cc/#/on/physics/dive/scanner/made)
- [Your stack: Switch](https://opensilicon.cc/#/stack/switch)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>Heat as noise:</b> How much does it cost to keep logic exact against the noise of heat?</summary>

- Where does that cost show: the voltage, the size, the speed?
- What would a computer look like that stopped paying it?

</details>

<details><summary><b>Matter settling a sum:</b> Which sums can a piece of matter settle by itself?</summary>

- What does such a sum give up in exchange for being cheap?
- How would you check an answer that comes out a little different each time?

</details>

<details><summary><b>Atoms out of place:</b> When a few atoms change how a switch behaves, can any two switches be the same?</summary>

- Is the difference between switches a fault to fight or a resource to use?
- What would a design look like that expected no two switches to match?

</details>

<details><summary><b>Exact or close:</b> Which answers need exact logic, and which could be close?</summary>

- Who decides how close is close enough for one job?
- Could one chip hold both kinds, side by side?

</details>

## Start here

- **Try:** On the card, turn up the heat, as noise on every signal. ([open the card](https://opensilicon.cc/#/q/physics))
- **Notice:** What the exact logic has to do to stay exact, and what the physical answer does instead.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[Must thinking make heat at all?](https://doi.org/10.1147/rd.53.0183)** (Rolf Landauer, 1961)  
  *Chips still run far above that floor. Could chips that never erase get near it?*
- **[Why does a mask look nothing like the chip it prints?](https://doi.org/10.1515/aot-2015-0023)** (Lithographers, since lines became smaller than the light that prints them)  
  *Masks are now worked out by computers, and the work grows with every shrink.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
