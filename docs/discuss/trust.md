---
title: Trust without inspection: what can trust rest on when nobody can check?
label: q:trust
---

> **What can trust rest on when a system is too complex to inspect or test?**

![Trust without inspection: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/trust/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/trust">opensilicon.cc/#/q/trust</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

Every day we rely on machines that nobody can fully check. The question is what that reliance stands on.

- **In a chip:** A modern chip has billions of parts and far more cases than could ever be tried. It is designed with tools, made in factories and sold by companies its user never sees.
- **In the age of AI:** Now AI writes designs and AI checks them, and AI systems are themselves too large to inspect. Trust has to rest on something other than looking inside.
- **Beyond chips:** Almost nobody can inspect a medicine, a bank or an aircraft. Trust rests on proof, tests, open records, reputation, and someone who answers for it. Each of these can fail.

**Still open:** *Proof, open records, spares, reputation: each carries part of the weight. What do they rest on when an AI wrote the design and another AI checked it?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Trust without inspection"))
  Q --> B0["Too big to test"]
  Q --> B1["Proof"]
  Q --> B2["Open records"]
  Q --> B3["AI that designs and checks"]
  Q -.-|"open records"| R0(["Only humans"])
  Q -.-|"checking a designer you cannot follow"| R1(["Compute beats cleverness"])
  Q -.-|"what tests cannot catch"| R2(["Perfect fails"])
  Q -.-|"proof or redundancy"| R3(["Whole beats parts"])
  Q -.-|"trusted by what it measures"| R4(["Machines that build machines"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4 r
```

**It meets** (each opens that question's thread):

- [Only humans](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ahuman): open records. *Would open records of how a chip was designed and made be enough to trust it?*
- [Compute beats cleverness](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Asutton): checking a designer you cannot follow. *How do you check a designer whose reasons you cannot follow?*
- [Perfect fails](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aperfect): what tests cannot catch. *If every copy differs a little, what can a test of a few copies say about the rest?*
- [Whole beats parts](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Avn): proof or redundancy. *Should you prove a design right once, or build it so a fault does not matter?*
- [Machines that build machines](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aself): trusted by what it measures. *A part no one designed passes every test: can it be trusted where it was not tested?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/trust)
- [Machine, The factory, looking through this question](https://opensilicon.cc/#/on/trust/dive/scanner/made)
- [Your stack: Chip](https://opensilicon.cc/#/stack/chip)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>Too big to test:</b> How wide must a design get before no test can try every case?</summary>

- What does a test of a few cases say about the rest?
- Is a proof the same kind of trust as a test, or a different one?

</details>

<details><summary><b>Proof:</b> What can a proof show about a chip, and what does the proof itself rest on?</summary>

- Who checks the tool that checks the proof?
- Does a proof of the design say anything about each copy that is made?

</details>

<details><summary><b>Open records:</b> Would open records of how a chip was designed and made be enough to trust it?</summary>

- What would a record have to hold for a stranger to rely on it?
- Can you trust a chip you did not make, even after reading every line?

</details>

<details><summary><b>AI that designs and checks:</b> What does trust rest on when an AI wrote the design and another AI checked it?</summary>

- Is a checker you cannot follow better than no checker?
- What would two AIs have to differ in for their agreement to mean something?

</details>

## Start here

- **Try:** On the card, make the numbers wider, one step at a time. ([open the card](https://opensilicon.cc/#/q/trust))
- **Notice:** How quickly the cases a test would need to try outgrow any test you could run.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[How sure must a chip be when a life depends on it?](https://www.ti.com/lit/SLOA294)** (ISO 26262, the standard for car safety, 2011)  
  *Driving by itself needs the fastest chips, and the fastest are the least proven.*
- **[How can a chip that does exactly what it should still give away secrets?](https://arxiv.org/abs/1801.01203)** (Paul Kocher and others, 2018)  
  *A definition of correct that includes time.*
- **[Why copy even what nobody understands?](https://en.wikipedia.org/wiki/Copy_Exactly!)** (Intel's Copy Exactly, from the 1980s)  
  *Can a factory's know-how ever be written down?*
- **[How do you check billions of parts through a few hundred pins?](https://doi.org/10.1109/ISSCC.1978.1155765)** (Edward Eichelberger and Thomas Williams, 1977)  
  *Chips stacked in layers hide their middle from every pin.*
- **[Can you trust a chip you didn't make, even after checking every line?](https://doi.org/10.1145/358198.358210)** (Ken Thompson, 1984)  
  *Hidden changes in hardware, and in designs made by AI.*
- **[Test it, or prove it?](https://en.wikipedia.org/wiki/Pentium_FDIV_bug)** (After Thomas Nicely found a division bug in the Pentium, 1994)  
  *Proofs cover parts of a chip; testing still covers the rest.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
