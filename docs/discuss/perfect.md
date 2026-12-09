---
title: Perfect fails: why does a perfect design fail in the real world?
label: q:perfect
---

> **Why does a perfect design fail in the real world?**

![Perfect fails: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/perfect/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/perfect">opensilicon.cc/#/q/perfect</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

A design is an idea and a chip is a thing. What goes wrong lives in the gap between the two.

- **In a chip:** A design is checked as if every copy were the same. The factory makes billions of copies that each differ a little, heat up and age. Margins, tests and spares all exist to cover that gap.
- **In the age of AI:** A design written by AI is right only as far as its checks go. And the largest AI machines use so many chips that rare faults turn up every day.
- **Beyond chips:** Bridges, medicines, laws and software meet the same gap: a plan that is right on paper, in a world that never matches the paper.

**Still open:** *How small can a part be made and still come out as a copy, rather than as a one-off?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Perfect fails"))
  Q --> B0["The clock you ask for"]
  Q --> B1["Copies that differ"]
  Q --> B2["The world it meets"]
  Q --> B3["What a test can see"]
  Q -.-|"variation grows as switches shrink"| R0(["The next Moore's law"])
  Q -.-|"margins, spares and votes"| R1(["Whole beats parts"])
  Q -.-|"heat makes copies fail"| R2(["Geometry"])
  Q -.-|"what tests cannot catch"| R3(["Trust without inspection"])
  Q -.-|"atoms out of place"| R4(["Fight or use physics"])
  Q -.-|"what time does to a copy that passed"| R5(["Time"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4,R5 r
```

**It meets** (each opens that question's thread):

- [The next Moore's law](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Amoore): variation grows as switches shrink. *As every switch shrinks toward a few atoms, can copies stay alike enough to be called the same design?*
- [Whole beats parts](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Avn): margins, spares and votes. *Is it better to make each part good enough, or to make many poor parts that outvote each other?*
- [Geometry](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ageo): heat makes copies fail. *When packing parts closer heats them, how much of the difference between copies is heat?*
- [Trust without inspection](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atrust): what tests cannot catch. *If every copy differs a little, what can a test of a few copies say about the rest?*
- [Fight or use physics](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aphysics): atoms out of place. *When a few atoms out of place change how a switch behaves, can any two switches be the same?*
- [Time](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atime): what time does to a copy that passed. *A copy passes every test today: how long until time makes it fail, and can heat or rest repair it?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/perfect)
- [Wafer, The factory, looking through this question](https://opensilicon.cc/#/on/perfect/dive/wafer/made)
- [Your stack: Gate](https://opensilicon.cc/#/stack/gate)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>The clock you ask for:</b> How much faster can a design ask for than the slowest copy can give?</summary>

- Who decides how much margin a design keeps, and what does each step of margin cost?
- Is it better to sort copies by speed afterwards, or to design for the slowest?

</details>

<details><summary><b>Copies that differ:</b> If no two copies of a chip are the same, what does it mean to make one design?</summary>

- Which differences between copies matter, and which can be ignored?
- Could a design be made that expects every copy to be different?

</details>

<details><summary><b>The world it meets:</b> Which parts of the real world does a design leave out: heat, rays from space, age, the package around it?</summary>

- How would you know what a design forgot before the chip is made?
- Is a fault a mistake in the design, or a part of the world nobody drew?

</details>

<details><summary><b>What a test can see:</b> If a chip passes every test, what has been shown, and what has not?</summary>

- Can a test ever find a fault that only appears years later?
- How many copies must be tested before you can say something about all of them?

</details>

## Start here

- **Try:** On the card, ask for a faster clock, step by step, and watch how many copies still work. ([open the card](https://opensilicon.cc/#/q/perfect))
- **Notice:** Where the first copies start to fail, while the design itself has not changed at all.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[Why does a chip that never moves wear out?](https://en.wikipedia.org/wiki/Black%27s_equation)** (James Black, 1969)  
  *Thinner wires carrying the same current wear out faster.*
- **[Why did a chip's own package flip its bits?](https://doi.org/10.1109/T-ED.1979.19370)** (Timothy May and Murray Woods, 1978)  
  *Smaller charges are easier to flip.*
- **[Why does a perfect design fail in the real world?](https://ai.eecs.umich.edu/people/conway/Memoirs/VLSI/Files/The-book-that-changed-everything.htm)** (Since Carver Mead and Lynn Conway, 1979)  
  *What the rules hide leaks through more at every shrink.*
- **[Why does a chip that passed every test compute wrong years later?](https://research.google/pubs/cores-that-dont-count/)** (Peter Hochschild and others, 2021)  
  *How to catch a fault that shows up only now and then.*
- **[Why must silicon be purer than almost anything people make?](https://halbleiter.org/en/waferfabrication/rawsilicon/)** (Siemens and Wacker, the 1950s)  
  *Every new chip asks for fewer stray atoms, and only a few firms can make silicon that pure.*
- **[Why can one bad piece throw away four good ones?](https://www.synopsys.com/articles/test-die-to-die-phy.html)** (Makers of chips in several pieces, since the 1990s)  
  *Pieces stacked on top of each other can't all be tested first.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
