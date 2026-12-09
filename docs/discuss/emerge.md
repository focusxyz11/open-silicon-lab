---
title: Emergence: when do parts do what none can alone?
label: q:emerge
---

> **Under what conditions do interacting parts give rise to capabilities that none of them has alone, and what do scale, organization, information exchange and feedback each contribute?**

<p><img src="https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/emerge/before.png" width="49%" alt="Emergence, before"> <img src="https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/emerge/card.png" width="49%" alt="Emergence, after"></p>

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/emerge">opensilicon.cc/#/q/emerge</a>. Left and right: the same field, a moment apart. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its seventeen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

One gate cannot remember and one wire cannot reach across a chip. Joined, parts do what none of them can, and nothing in one part says it will happen.

- **In a chip:** A memory cell is two gates in a loop; an adder is gates in a chain; a processor is billions of parts that compute only together. Nothing in one transistor says a processor is possible.
- **In the age of AI:** A neural network is simple units, very many of them, joined by learned links. Some of what large models do seems to appear only past a size, which made scale a strategy and makes the next size hard to predict.
- **Beyond chips:** Ant colonies, markets, brains and weather all do what no single part does. Physics calls some of these sudden changes phase transitions; whether every whole can be explained from its parts is still argued.

**Still open:** *Large AI models seem to gain some abilities suddenly as they grow. Which of those jumps are real, and which only look sudden because of how we measure them?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("Emergence"))
  Q --> B0["Scale"]
  Q --> B1["Organization"]
  Q --> B2["Exchange"]
  Q --> B3["Feedback"]
  Q -.-|"reliability no part has alone"| R0(["Whole beats parts"])
  Q -.-|"what scale buys"| R1(["Compute beats cleverness"])
  Q -.-|"what exchange between parts costs"| R2(["Geometry"])
  Q -.-|"a whole no part was drawn to be"| R3(["Machines that build machines"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3 r
```

**It meets** (each opens that question's thread):

- [Whole beats parts](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Avn): reliability no part has alone. *Can a whole stay right while its parts fail, only from how the parts act on each other, with no spares designed in?*
- [Compute beats cleverness](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Asutton): what scale buys. *When more computing brings an ability that smaller systems never show, is it the size itself, or what the size lets the parts organize?*
- [Geometry](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ageo): what exchange between parts costs. *If abilities appear when parts exchange information, how much does the distance between them decide what can appear?*
- [Machines that build machines](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aself): a whole no part was drawn to be. *When a search builds a machine, can the machine do what none of the parts it chose was meant to do?*

## Meet it in the lab

<p><a href="https://opensilicon.cc/#/on/emerge/dive/block"><img src="https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/emerge/level.png" width="49%" alt="Block, inside every chip, looking through this question"></a> <a href="https://opensilicon.cc/#/stack/gate"><img src="https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/emerge/stack.png" width="49%" alt="Your stack: Gate"></a></p>

- [This question's card](https://opensilicon.cc/#/q/emerge)
- [Block, inside every chip, looking through this question](https://opensilicon.cc/#/on/emerge/dive/block)
- [Your stack: Gate](https://opensilicon.cc/#/stack/gate)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>Scale:</b> How many parts does it take before the whole does something new?</summary>

- Is there a size below which nothing new can appear, whatever the parts are?
- Does a bigger whole make the step sharper, or only move it?
- When a system grows and gains an ability, how would you tell size from everything that grew with it?

</details>

<details><summary><b>Organization:</b> Does it matter how the parts are joined, or only how many joins there are?</summary>

- Can the same parts, joined in a different pattern, give a different whole?
- Who or what sets the pattern: a designer, chance, or the parts themselves?
- Is a regular grid more or less likely to give something new than a tangle?

</details>

<details><summary><b>Exchange:</b> How much must the parts tell each other before the whole can act as one?</summary>

- Is there a share of links below which nothing crosses the whole, and is it the same for every kind of part?
- Does it matter what the parts exchange, or only how often?
- What does each exchange cost, and does that cost decide what can appear?

</details>

<details><summary><b>Feedback:</b> What changes when what the parts do comes back to them?</summary>

- Two gates in a loop remember; one gate cannot. What else does a loop make possible?
- When does feedback steady a whole, and when does it make it run away?
- Can a whole learn without feedback of any kind?

</details>

## Start here

- **Try:** On the card, keep the field the same size and move the share of links slowly. Then do it again with a field twice as big. ([open the card](https://opensilicon.cc/#/q/emerge))
- **Notice:** Where a way across first appears, and how sudden that step looks, for a small field and a big one.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[If you know the parts perfectly, can you predict the whole?](https://doi.org/10.1126/science.177.4047.393)** (P. W. Anderson, 1972)  
  *Which abilities can be worked out from the parts, and which appear only once they are built?*
- **[Can memory come out of many simple neurons acting together, with no part storing it?](https://doi.org/10.1073/pnas.79.8.2554)** (John Hopfield, 1982)  
  *How much of what large networks do appears only together, and why?*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
