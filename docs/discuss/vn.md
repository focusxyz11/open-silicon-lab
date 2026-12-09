---
title: Whole beats parts: how can a whole be more reliable than its parts?
label: q:vn
---

> **How can a whole be more reliable than its parts?**

![Whole beats parts: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/vn/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/vn">opensilicon.cc/#/q/vn</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

Nothing reliable is made of reliable parts. It is made reliable by how unreliable parts are put together.

- **In a chip:** Memory corrects its own flipped bits. A data centre keeps running while machines in it fail every day. A car doubles the circuits a life depends on.
- **In the age of AI:** A language model is a part that is sometimes wrong, and people now build systems out of many of them. Quantum computers will work only if error correction does.
- **Beyond chips:** Cells die and the body lives. People make mistakes and an institution can still decide well, or badly. How the parts are joined makes the difference.

**Still open:** *When the parts are AI agents that are each sometimes wrong, does their vote give a whole you can rely on, or do they fail together?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Whole beats parts"))
  Q --> B0["Copies that vote"]
  Q --> B1["How often a part is wrong"]
  Q --> B2["Failing together"]
  Q --> B3["Graceful failure"]
  Q -.-|"margins, spares and votes"| R0(["Perfect fails"])
  Q -.-|"proof or redundancy"| R1(["Trust without inspection"])
  Q -.-|"noise against the clean 1"| R2(["Digital meets physical"])
  Q -.-|"damage and graceful failure"| R3(["Brain or copy"])
  Q -.-|"reliability no part has alone"| R4(["Emergence"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4 r
```

**It meets** (each opens that question's thread):

- [Perfect fails](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aperfect): margins, spares and votes. *Is it better to make each part good enough, or to make many poor parts that outvote each other?*
- [Trust without inspection](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atrust): proof or redundancy. *Should you prove a design right once, or build it so a fault does not matter?*
- [Digital meets physical](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Adig): noise against the clean 1. *Is a clean 1 better made by a bigger swing on one wire, or by several noisy wires voting?*
- [Brain or copy](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Acopy): damage and graceful failure. *Should a damaged chip stop, or keep going and get a little worse, as a brain does?*
- [Emergence](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aemerge): reliability no part has alone. *Can a whole stay right while its parts fail, only from how the parts act on each other, with no spares designed in?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/vn)
- [Gate, inside every chip, looking through this question](https://opensilicon.cc/#/on/vn/dive/gate)
- [Your stack: Gate](https://opensilicon.cc/#/stack/gate)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>Copies that vote:</b> How many copies of a part must vote before the whole can be trusted?</summary>

- Does adding more voters always help, or is there a point where it stops?
- Who checks the one that counts the votes?

</details>

<details><summary><b>How often a part is wrong:</b> How bad can each part be before no amount of voting helps?</summary>

- Is there a line, and what happens to the whole as a part crosses it?
- Is it cheaper to make one good part or many poor ones?

</details>

<details><summary><b>Failing together:</b> What if the parts are wrong in the same way at the same time?</summary>

- How would you know whether two parts can fail for the same reason?
- When the parts are AI agents trained alike, do they vote, or echo?

</details>

<details><summary><b>Graceful failure:</b> Should a whole that loses a part stop, or carry on a little worse?</summary>

- How does a brain keep working while its cells die?
- Who decides how much worse is still good enough?

</details>

## Start here

- **Try:** On the card, make each part a little less reliable, then add copies that vote. ([open the card](https://opensilicon.cc/#/q/vn))
- **Notice:** Where more copies stop helping, and what happens to the whole on either side of that point.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[Can the whole be more reliable than every one of its parts?](https://static.ias.edu/pitp/archive/2012files/Probabilistic_Logics.pdf)** (John von Neumann, 1956)  
  *As parts get smaller and noisier, how much spare is enough?*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
