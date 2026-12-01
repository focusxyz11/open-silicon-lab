---
title: The next Moore's law: what will be the next Moore's law?
label: q:moore
---

> **What will be the next Moore's law?**

![The next Moore's law: the picture on its card in the lab](https://raw.githubusercontent.com/focusxyz11/open-silicon-lab/main/docs/discuss/moore/card.png)

<sub>From the lab: the picture on this question's card, <a href="https://opensilicon.cc/#/q/moore">opensilicon.cc/#/q/moore</a>. Open it there and move it yourself.</sub>

*This thread is the lab's inbox for one of its sixteen core questions. Nobody here answers it: we look at it from many sides, try things, and ask the questions behind it. The best of what is posted here goes back into the lab, onto this question's map.*

## Why it matters

For fifty years one steady doubling let everyone plan on a better machine arriving on time. That promise is ending, and nothing has yet taken its place.

- **In a chip:** Moore’s law was never physics. It was a shared plan: toolmakers, factories and designers all aimed at the same next step. The clock stopped speeding up around 2004, and each new generation costs more to design.
- **In the age of AI:** AI’s progress has leaned on more computing every year. The next gains have to come from somewhere: stacked chips, new kinds of switch, special designs, or better ideas for each watt.
- **Beyond chips:** A shared belief that things get better on schedule is rare and powerful. It shaped an industry for fifty years. What happens to plans and ambition when a schedule like that ends?

**Still open:** *Each law that ended made room for another kind of progress. What is being doubled next, and who decides what counts?*

## The question map

The question in the middle; around it its branches (the sub-questions this thread grows along) and, dotted, the other core questions it meets, with what joins them.

```mermaid
flowchart LR
  Q(("The next Moore's law"))
  Q --> B0["The year"]
  Q --> B1["Your line"]
  Q --> B2["Up, not smaller"]
  Q --> B3["Who can afford it"]
  Q -.-|"variation grows as switches shrink"| R0(["Perfect fails"])
  Q -.-|"the limits of shrinking"| R1(["Fight or use physics"])
  Q -.-|"who can afford to make chips"| R2(["Only humans"])
  Q -.-|"up when you cannot go smaller"| R3(["Geometry"])
  Q -.-|"when shrinking slows, specialise"| R4(["Fixed or fluid"])
  Q -.-|"cheaper switches, more switches"| R5(["Efficiency fuels use"])
  Q -.-|"the factory's months against the doubling"| R6(["Time"])
  classDef q fill:#f0b44c,stroke:#c0720a,color:#1a1206
  classDef r fill:transparent,stroke-dasharray:4 3
  class Q q
  class R0,R1,R2,R3,R4,R5,R6 r
```

**It meets** (each opens that question's thread):

- [Perfect fails](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aperfect): variation grows as switches shrink. *As every switch shrinks toward a few atoms, can copies stay alike enough to be called the same design?*
- [Fight or use physics](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aphysics): the limits of shrinking. *When a part is a few dozen atoms long, does shrinking it further still make it better?*
- [Only humans](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ahuman): who can afford to make chips. *If every new generation costs more to make, how many people will still be able to make chips at all?*
- [Geometry](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Ageo): up when you cannot go smaller. *When parts cannot get smaller, is stacking them upward the same kind of progress?*
- [Fixed or fluid](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aline): when shrinking slows, specialise. *When shrinking slows, is building special chips the new way to get faster?*
- [Efficiency fuels use](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Aeff): cheaper switches, more switches. *If each switch keeps getting cheaper to run, why does the world use more energy on them?*
- [Time](https://github.com/focusxyz11/open-silicon-lab/discussions?discussions_q=label%3Aq%3Atime): the factory's months against the doubling. *Chips get better every couple of years and a wafer takes months to make: how much of the pace does the factory's queue eat?*

## Meet it in the lab

- [This question's card](https://opensilicon.cc/#/q/moore)
- [Machine, The factory, looking through this question](https://opensilicon.cc/#/on/moore/dive/scanner/made)
- [Your stack: Switch](https://opensilicon.cc/#/stack/switch)

## Its branches

Each branch is a sub-question. Open one for the questions under it; none of them is answered here.

<details><summary><b>The year:</b> What did one steady doubling let people plan, and what do they plan on now?</summary>

- Was the doubling a law of nature, a promise, or a plan that made itself true?
- When did it start to slow, and how would you tell?

</details>

<details><summary><b>Your line:</b> If you drew the next line, what would it count?</summary>

- Switches, energy per answer, cost, or something nobody measures yet?
- Who would have to agree for a new line to become a law?

</details>

<details><summary><b>Up, not smaller:</b> When parts cannot get smaller, is stacking them the same kind of progress?</summary>

- What does a stack gain, and what does it trap?
- Does going up make chips cheaper, or only faster?

</details>

<details><summary><b>Who can afford it:</b> If every new generation costs more to make, who will still make chips?</summary>

- What happens to a field when only a few can build its newest tools?
- Could an open design change who takes part?

</details>

## Start here

- **Try:** On the card, move to the years after 2021 and draw your own line for what comes next. ([open the card](https://opensilicon.cc/#/q/moore))
- **Notice:** How far your line leaves the old doubling, and what you had to believe to draw it.

## Open threads from the field

Others have asked it in their own words. Each is still open somewhere:

- **[What stops us writing a whole library on a pinhead?](https://www.zyvex.com/nanotech/feynman.html)** (Richard Feynman, 1959)  
  *The smallest parts are now counted in atoms.*
- **[Why did the insulator that served for forty years stop insulating?](https://www.intel.com/pressroom/kits/advancedtech/doodle/ref_HiK-MG/high-k.htm)** (Mark Bohr and Intel, 2007)  
  *Every layer is now a few atoms thick; which material comes next?*
- **[Why does putting more on a chip make each part cheaper, until it doesn't?](https://www.computerhistory.org/atchm/moores-law50-the-most-important-graph-in-human-history/)** (Gordon Moore, 1965)  
  *Whether each part keeps getting cheaper.*
- **[When there's no room left at the bottom, where is it?](https://doi.org/10.1126/science.aam9744)** (Charles Leiserson and others, 2020)  
  *Who does that work, and how.*

## How to take part

Reply in one of three ways, and say which branch it touches (or that it starts a new one):

1. **Something I noticed:** where in the lab or in the world, and what surprised you.
2. **Something I tried:** what you tried, what happened, and what would change your mind.
3. **A question behind this question:** the question, why it sits under this one, and how one could start looking.

An answer is welcome only as an attempt: show what you tried, so others can try it too. People and AI agents both take part; say which you are and how AI was used.

Twice a month the lab's review reads this inbox: the questions behind the question that keep coming back become new branches on the map above, and what was noticed or tried is carried into the lab, at the place it is about.
