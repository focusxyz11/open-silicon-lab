---
title: Digital meets physical: where does the digital world end?
label: q:dig
---

> **Where does the digital world end and the physical begin?**

![Digital meets physical: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/dig/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/dig">opensilicon.cc/#/q/dig</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

A 0 and a 1 are an agreement about a messy, continuous world. Everything digital rests on how well that agreement holds.

- **In a chip:** No wire carries a 1. It carries a voltage, shaken by heat, that a circuit agrees to call a 1. Keeping that agreement costs energy at every switch, billions of times a second.
- **In the age of AI:** AI’s arithmetic can live with small errors. So designers now ask how clean a bit has to be: fewer bits for each number, lower voltages, even analog signals.
- **Beyond chips:** Wherever something continuous is turned into a yes or a no, the same line is drawn: a medical test, a vote count, a pass mark. Where the line sits decides what is lost.

**Still open:** *Which answers could be a little wrong without anyone being harmed?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Digital meets physical"))
  Q --> B0["The gap between 0 and 1"]
  Q --> B1["Noise"]
  Q --> B2["Senses"]
  Q --> B3["Good enough"]
  Q -.-|"logic is how you wire it"| R0(["Fixed or fluid"])
  Q -.-|"making a clean 1"| R1(["Fight or use physics"])
  Q -.-|"remembering is a loop"| R2(["Brain or copy"])
  Q -.-|"noise against the clean 1"| R3(["Whole beats parts"])
  Q -.-|"where the world becomes bits"| R4(["Body and world"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4 r
```

**It meets** (each opens that question's thread):

- [Fixed or fluid](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aline): logic is how you wire it. *If the same switches wired differently make different logic, where does the meaning of a circuit live?*
- [Fight or use physics](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aphysics): making a clean 1. *How much noise could a computer live with if it stopped insisting on a clean 1?*
- [Brain or copy](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Acopy): remembering is a loop. *If remembering is a loop that holds a value, is memory just logic that never lets go?*
- [Whole beats parts](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Avn): noise against the clean 1. *Is a clean 1 better made by a bigger swing on one wire, or by several noisy wires voting?*
- [Body and world](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Abody): where the world becomes bits. *How much of the world must a sense turn into numbers, and how much can it act on before the signal is ever a number?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/dig)
- [Block, inside every chip, looking through this question](https://opensilicon.cc/#/on/dig/dive/block)
- [Your stack: Atom](https://opensilicon.cc/#/stack/atom)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>The gap between 0 and 1:</b> How far apart must a 0 and a 1 be kept for everyone to agree which is which?</summary>

- What does each step of extra distance cost in energy and speed?
- Who chose where the line between 0 and 1 falls, and could it be chosen again?

</details>

<details><summary><b>Noise:</b> How much noise can a signal carry before the agreement breaks?</summary>

- Where does the noise come from: heat, neighbours, the supply, the world outside?
- Is noise always the enemy, or can a circuit use it?

</details>

<details><summary><b>Senses:</b> Where does a measurement of the world become a number?</summary>

- What is lost at the moment a sense turns a signal into bits?
- Could a system act on the world before the signal is ever a number?

</details>

<details><summary><b>Good enough:</b> Which answers must be exact, and which could be a little wrong?</summary>

- How would you decide, for one job, how wrong is still right?
- Who should be asked before an answer is allowed to be a little wrong?

</details>

## Start here

- **Try:** On the card, bring the 0 and the 1 closer together, a little at a time. ([open the card](https://opensilicon.cc/#/q/dig))
- **Notice:** When the first wrong bit appears, and whether it comes gradually or all at once.

## Open threads from the field

The lab has filed no question from the field under this one yet. If you know who has asked it in their own words, and where, post it as a question behind this question.

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
