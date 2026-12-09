---
title: Efficiency and use: when does greater efficiency cut what we use, and when does it fuel more?
label: q:eff
---

> **When does greater efficiency cut what we use, and when does it fuel more?**

![Efficiency and use: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/eff/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/eff">opensilicon.cc/#/q/eff</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

Each answer from a machine takes less energy every year, and the world’s computing uses more energy every year. Both are true at once.

- **In a chip:** A more efficient chip makes each task cheaper, so people find more tasks. The saving on each task and the growth in tasks pull against each other, and so far the growth has won.
- **In the age of AI:** AI data centres are now planned around the power they can get. Whether better chips shrink that demand or feed it decides energy plans, prices and where things are built.
- **Beyond chips:** Jevons saw it with coal and steam engines in 1865. It comes back with roads, lighting and every tool that makes something cheaper to do.

**Still open:** *Nobody knows how eagerly the world will go on asking as answers get cheaper. Jevons’ effect needs it to stay above one for one.*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Efficiency and use"))
  Q --> B0["How eagerly the world asks"]
  Q --> B1["What each answer costs"]
  Q --> B2["Who uses the saving"]
  Q --> B3["A building and its power plant"]
  Q -.-|"moving data costs the energy"| R0(["Geometry"])
  Q -.-|"special is cheaper"| R1(["Fixed or fluid"])
  Q -.-|"cheaper switches, more switches"| R2(["The next Moore's law"])
  Q -.-|"lower voltage, slower clock"| R3(["Fight or use physics"])
  Q -.-|"bigger models, more energy"| R4(["Compute beats cleverness"])
  Q -.-|"twenty watts and a power plant"| R5(["Brain or copy"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4,R5 r
```

**It meets** (each opens that question's thread):

- [Geometry](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ageo): moving data costs the energy. *If fetching a number costs more than using it, should the work move to the data, instead of the data to the work?*
- [Fixed or fluid](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aline): special is cheaper. *A part built for one job wastes less energy on it. Is that worth losing every other job?*
- [The next Moore's law](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Amoore): cheaper switches, more switches. *If each switch keeps getting cheaper to run, why does the world use more energy on them?*
- [Fight or use physics](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aphysics): lower voltage, slower clock. *Running slower at a lower voltage saves energy. When is waiting worth it?*
- [Compute beats cleverness](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Asutton): bigger models, more energy. *If bigger models keep winning, is their energy the price of being clever?*
- [Brain or copy](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Acopy): twenty watts and a power plant. *A brain runs on about the power of a light bulb. What does it do that a chip does not?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/eff)
- [Print, The factory, looking through this question](https://opensilicon.cc/#/on/eff/line/print)
- [Your stack: Machine](https://opensilicon.cc/#/stack/machine)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>How eagerly the world asks:</b> When answers get cheaper, how much more does the world ask?</summary>

- Can that eagerness be measured before it happens?
- Does it stay the same as answers keep getting cheaper, or wear off?

</details>

<details><summary><b>What each answer costs:</b> Where does the energy of one answer go?</summary>

- How much of it is moving data, and how much is the sum itself?
- Which part of that cost is falling fastest?

</details>

<details><summary><b>Who uses the saving:</b> When a chip saves energy, who decides what the saving is spent on?</summary>

- Is a cheaper answer a reason to ask a bigger question?
- Could a saving be kept as a saving?

</details>

<details><summary><b>A building and its power plant:</b> What does it mean that a building full of chips now needs its own power station?</summary>

- What would have to change for that building to need less?
- Is that a limit, or a price someone is willing to pay?

</details>

## Start here

- **Try:** On the card, make each answer cheaper, then change how eagerly the world asks. ([open the card](https://opensilicon.cc/#/q/eff))
- **Notice:** Which way the total turns as each answer gets cheaper, and where it changes direction.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[Fast for one person, or busy for many?](https://arxiv.org/abs/2309.06180)** (Woosuk Kwon and colleagues, vLLM, 2023)  
  *How to keep each person fast when the chip is full, and who waits.*
- **[Why does a building full of chips now need a power station of its own?](https://www.iea.org/reports/energy-and-ai/executive-summary)** (The International Energy Agency, 2025)  
  *Whether new power can be built as fast as new chips.*
- **[When each answer takes less energy, why does the world use more?](https://www.sigarch.org/the-jevons-paradox-why-efficiency-alone-wont-solve-our-data-center-carbon-challenge/)** (William Stanley Jevons, 1865; asked again about AI)  
  *Whether efficiency alone can ever bring the total down.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
