---
title: Fixed or fluid: fixed structure or fluid adaptation?
label: q:line
---

> **Where should the line fall between fixed structure and fluid adaptation?**

![Fixed or fluid: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/line/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/line">opensilicon.cc/#/q/line</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

What is fixed is fast and cheap. What can change survives the next surprise. Every machine is a decision about how much of each.

- **In a chip:** A chip built for one job can use far less energy for it than a general one, and is useless when the job changes. Hardware, instruction sets and software are layers of this one choice.
- **In the age of AI:** AI’s methods change in months and a chip takes years. Build for today’s model and it may be out of date on arrival; stay general and pay in energy. A model’s own weights raise the same choice: frozen, or still learning.
- **Beyond chips:** Instinct and learning. Law and judgement. A skeleton and a muscle. Living things and societies settle the same line, and move it when the world changes.

**Still open:** *A chip takes years to make and the work changes in months. Could hardware reshape itself as fast as the ideas it runs?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Fixed or fluid"))
  Q --> B0["Where the line falls"]
  Q --> B1["The work moves on"]
  Q --> B2["Special or general"]
  Q --> B3["Reshaping"]
  Q -.-|"where the work sits"| R0(["Geometry"])
  Q -.-|"logic is how you wire it"| R1(["Digital meets physical"])
  Q -.-|"who decides what a chip is for"| R2(["Only humans"])
  Q -.-|"special is cheaper"| R3(["Efficiency and use"])
  Q -.-|"when shrinking slows, specialise"| R4(["The next Moore's law"])
  Q -.-|"general compute or clever special"| R5(["Compute beats cleverness"])
  Q -.-|"fixed only when it stops growing"| R6(["Machines that build machines"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4,R5,R6 r
```

**It meets** (each opens that question's thread):

- [Geometry](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ageo): where the work sits. *Should a job sit where its data is, even if that means building a part only that job can use?*
- [Digital meets physical](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Adig): logic is how you wire it. *If the same switches wired differently make different logic, where does the meaning of a circuit live?*
- [Only humans](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ahuman): who decides what a chip is for. *Who decides what a chip is for, and what happens when the job changes after it is made?*
- [Efficiency and use](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aeff): special is cheaper. *A part built for one job wastes less energy on it. Is that worth losing every other job?*
- [The next Moore's law](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Amoore): when shrinking slows, specialise. *When shrinking slows, is building special chips the new way to get faster?*
- [Compute beats cleverness](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Asutton): general compute or clever special. *Does a general chip that runs every new idea beat a clever one built for today's?*
- [Machines that build machines](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aself): fixed only when it stops growing. *If a design can rebuild itself, what in it must stay fixed so that it is still the same machine?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/line)
- [Chip, The factory, looking through this question](https://opensilicon.cc/#/on/line/dive/die/made)
- [Your stack: Chip](https://opensilicon.cc/#/stack/chip)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>Where the line falls:</b> How much of a machine should be fixed in silicon, and how much left to change?</summary>

- What does the fixed part give that the fluid part cannot?
- Who decides where the line falls, and when?

</details>

<details><summary><b>The work moves on:</b> What happens to a fixed chip when the work it was built for changes?</summary>

- How fast does the work change, compared with how fast a chip is made?
- Can you tell, when you design a chip, which parts of the work will last?

</details>

<details><summary><b>Special or general:</b> One chip for everything, or one chip for each job?</summary>

- What does a general chip pay for being ready for anything?
- When does a special chip pay back what it cost to make?

</details>

<details><summary><b>Reshaping:</b> Could hardware reshape itself as fast as the ideas it runs?</summary>

- What would a chip have to give up to change its own wiring?
- Is software already that reshaping, or something else?

</details>

## Start here

- **Try:** On the card, move the line between fixed and fluid, then let the work move on since the chip was designed. ([open the card](https://opensilicon.cc/#/q/line))
- **Notice:** Which side wins while the work stays the same, and when that changes.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[One chip for everything, or one chip for each job?](https://doi.org/10.1145/3282307)** (Ted Hoff, 1969; John Hennessy and David Patterson, 2018)  
  *How special a chip can be before it is too narrow.*
- **[Why can a car wait months for a chip that costs a dollar?](https://sgp.fas.org/crs/misc/IF12000.pdf)** (Car makers, 2021)  
  *Cars need more chips every year, most of them made on older lines.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
