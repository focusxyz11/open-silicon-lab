---
title: Geometry: is the ceiling of intelligence a geometry problem?
label: q:geo
---

> **Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool?**

![Geometry: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/geo/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/geo">opensilicon.cc/#/q/geo</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its sixteen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

To think together, parts must be close. To stay cool, they must be apart. Every thinking machine, built or grown, has to settle that conflict.

- **In a chip:** Moving a number across a chip costs far more energy than computing with it, so designers pack memory and logic closer and stack them. Packed parts trap heat, and heat sets the limit.
- **In the age of AI:** AI machines are held back less by their switches than by moving data and removing heat: memory stacked beside the processor, racks cooled by liquid, whole buildings laid out around both.
- **Beyond chips:** A brain is a folded sheet with its wiring inside. A city balances the same pull between closeness and crowding. Shape may bound how much any system can think.

**Still open:** *Stacking chips upward shortens the trips and traps the heat. Is there a shape that escapes the trade, or does every shape only move it?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Geometry"))
  Q --> B0["How far apart"]
  Q --> B1["How many parts"]
  Q --> B2["The cost of a trip"]
  Q --> B3["Shape"]
  Q -.-|"moving data costs the energy"| R0(["Efficiency fuels use"])
  Q -.-|"where the work sits"| R1(["Fixed or fluid"])
  Q -.-|"up when you cannot go smaller"| R2(["The next Moore's law"])
  Q -.-|"heat makes copies fail"| R3(["Perfect fails"])
  Q -.-|"the memory wall"| R4(["Brain or copy"])
  Q -.-|"what exchange between parts costs"| R5(["Emergence"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4,R5 r
```

**It meets** (each opens that question's thread):

- [Efficiency fuels use](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aeff): moving data costs the energy. *If fetching a number costs more than using it, should the work move to the data, instead of the data to the work?*
- [Fixed or fluid](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aline): where the work sits. *Should a job sit where its data is, even if that means building a part only that job can use?*
- [The next Moore's law](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Amoore): up when you cannot go smaller. *When parts cannot get smaller, is stacking them upward the same kind of progress?*
- [Perfect fails](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aperfect): heat makes copies fail. *When packing parts closer heats them, how much of the difference between copies is heat?*
- [Brain or copy](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Acopy): the memory wall. *If memory sits far from the logic and the logic keeps waiting, should memory move inside it?*
- [Emergence](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aemerge): what exchange between parts costs. *If abilities appear when parts exchange information, how much does the distance between them decide what can appear?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/geo)
- [Wafer, The factory, looking through this question](https://opensilicon.cc/#/on/geo/dive/wafer/made)
- [Your stack: Block](https://opensilicon.cc/#/stack/block)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>How far apart:</b> How close must parts be to work together, and how far apart to stay cool?</summary>

- What does each step closer gain in speed, and cost in heat?
- Is there a distance that suits both, or only a trade?

</details>

<details><summary><b>How many parts:</b> What happens to the trade as the number of parts grows?</summary>

- Does a bigger whole need a different shape, or the same shape bigger?
- Why must most of a chip go dark at once?

</details>

<details><summary><b>The cost of a trip:</b> Why does fetching a number cost more than using it?</summary>

- Should the work move to the data, or the data to the work?
- What would a machine look like where no number travels far?

</details>

<details><summary><b>Shape:</b> Is there a shape that escapes the trade, or does every shape only move it?</summary>

- What does stacking upward gain, and what does it trap?
- How does a brain, folded in a skull, settle it?

</details>

## Start here

- **Try:** On the card, pack the parts closer, then add more of them. ([open the card](https://opensilicon.cc/#/q/geo))
- **Notice:** Where speed is won and where the heat starts to rule, and how the two move as the parts multiply.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[Why must most of a chip go dark?](https://doi.org/10.1145/2000064.2000108)** (Hadi Esmaeilzadeh and others, 2011)  
  *What to build in the parts that cannot all be on at once.*
- **[How do you join a million parts without a million wires?](https://en.wikipedia.org/wiki/Tyranny_of_numbers)** (Jack Morton, 1958)  
  *Wires limit chips again, now between the pieces in one package.*
- **[Why does your phone slow down while you hold it?](https://eprints.soton.ac.uk/439709/)** (Phone chip makers such as Qualcomm, 2013)  
  *Phones now run AI, but your hand still sets the limit.*
- **[Why does fetching a number cost far more than using it?](https://doi.org/10.1109/ISSCC.2014.6757323)** (Mark Horowitz, 2014, after John Backus, 1977)  
  *Many AI chips spend more energy moving data than computing with it.*
- **[If the chip gets faster, why does it spend more time waiting?](https://libraopen.lib.virginia.edu/public_view/k35694375)** (William Wulf and Sally McKee, 1995)  
  *Memory, not computing, is now the main limit for AI.*
- **[Why were AI chips short when there were enough chips?](https://www.tomshardware.com/news/tsmc-shortage-of-nvidias-ai-gpus-to-persist-for-15-years)** (Mark Liu, chairman of TSMC, 2023)  
  *Joining pieces in one package is now as hard as making them.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
