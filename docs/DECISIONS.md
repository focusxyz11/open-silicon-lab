# Open Silicon Lab: decisions

The owner's decisions and the reasons behind them, dated, oldest first. Until Nov 26, 2026 these lived in Claude's private project notes; they are copied here word for word so the project's thinking is public and versioned.

How to use this file:
- Add new decisions at the bottom, dated, with the reason.
- A later decision can reverse an earlier one; say which, and leave the earlier line as it was.
- For where things stand right now, read `docs/STATUS.md` and `docs/ROADMAP.md`; this file is the history and the why.

## Before the Nov 9, 2026 restart (the previous version)

- Building an interactive site to learn the whole chip process (design, manufacturing, AI-era ecosystem) through visualization, simulation and challenges, not a textbook.
- Wants a strong RISC-V / open-source community focus and an AI-native, future-looking perspective.
- Content should never be locked behind information or challenges; everything connected like a puzzle.
- Decided to merge earlier versions into one project named Open Silicon Lab, as a public GitHub repo they created: focusxyz11/open-silicon-lab (GitHub Pages enabled).
- Workflow: discuss ideas in Claude chat, then build through Claude Code on the web.
- Originally a personal self-learning project; now (Nov 2026) aims big for it as a public project.
- Wants (Nov 2026) the chip-building part open and aimed at the big goal, community innovation build rather than only a tiny chip, so it never grows into a separate system from the main thread. Human–AI collaboration in the ecosystem as AI for chip design arrives is a concept to always consider; imagines the whole project as a community-driven, self-organizing system.
- Decided to make the lab universal: about all chips, not only AI chips (affects the intro and overall logic).
- Planned features: build the RISC-V lab's ALU from your own gates, export designs as Verilog toward Tiny Tapeout, a 1971–2040 time slider, and challenges verifying an AI agent's designs.
- Wants to explore next-generation computer architectures in a later round.
- Decided to start next with a topic on "why can a perfect design fail in the real world".
- Decided on a modular architecture, done in small steps: each topic its own folder, loaded only when opened; for speed, growing context, and collaboration with other people who may use less capable AIs.
- Wants the whole site challenge-based and visual-first, designed for the future, guiding people to think better; key structure and concepts should stay stable as new and conflicting ideas keep being added.
- Plans multi-language support in the future: no translation needed soon, but wants the structure designed multi-language-ready now; expects content to grow well beyond 1M.
- Finds the home map's crossing lines too complicated and the Knowledge/Challenges cards boring with no visible connections; wants to choose a better visualization together.
- Wants more big-picture questions like that one, about challenges beyond the technology itself (ecosystem, supply chain, transformation in the AI era), with a future perspective.
- Likes "learners become contributors" and "plug in real hardware" ideas, but keeps both as long-term goals to build step by step, not yet.
- Later decided to start trying "plug in real hardware", keeping it open and future-oriented.
- Feels the first-visit guide is not good because it forces visitors to go through it; wants a better way.
- Decided to prioritize the flagship "build your own RISC-V chip, start to finish" journey next, with added visualization of the whole process, which they think would make the project unique.
- Believes simulating not-yet-existing future computer architectures could drive transformation and innovation; wants that as a future part of the lab.
- Picked next ideas (Nov 2026): a "physics floor" view, a community chip from learners' designs, and "from need to chip" — the last for the future, possibly as a public MCP server.
- Wants brainstormed ideas written down and kept, since some may lead to other ideas or help later.
- Leaning (Nov 2026) toward focusing on concepts (innovation, challenges) and visuals over high-fidelity simulation, worried that adding more real tools and code would turn it into another project; wants the simulation/code parts visualized; doesn't expect anyone to build a real chip there for now, but sees the simulated design-and-build process as what makes it unique; visitors (and they) needn't learn everything.
- Thinks the community project should explore innovation as collective intelligence; building a chip alone isn't enough. Sees collective intelligence as a kind of next-generation computer architecture / new innovation design; wants the site more visual and interesting to attract a community to join.
- Decided (Nov 2026) to focus on reorganizing and strengthening existing content and design before implementing new ideas; aims for world-class design that attracts a community and inspires and motivates people exploring and learning.
- Redesign approach (Nov 2026): make several prototypes of the system and design first, then implement. Found the first template-like prototypes not good enough; chose to combine the "rack-to-atom zoom" and the "die as the map of the lab" directions into one, and wants a light/dark mode switch.
- Wants (Nov 2026) the site transformed from knowledge/information-based to challenge-based, visual-first and future-oriented, with deep connections and one big picture; approved building it step by step, starting with the challenges page as a "frontier map" (build, break, imagine, and open-problem walls).
- Feels (Nov 2026) the site's Beginner/Engineer levels differ too little in content and visuals, and questions whether separate levels are needed; wants complex theories to be understandable to people with zero knowledge or very young students, which they see as fitting the visual-first concept.
- Wants (Nov 2026) the first page redesigned to grab visitors emotionally and avoid information overload; thinks "What changed recently" doesn't belong there. Found the first three first-page prototypes not informational or attractive enough, and had no clear direction yet. Found a cinematic "first five seconds" test too fancy with no real core content: good design matters, but content must excel the looks. Then put the first-page redesign on hold for now.
- Own idea (Nov 2026): a real chip manufacturing line as a 3D simulation, so learners understand the system much better, which could expand to the whole innovation ecosystem. Chose to implement it next, ahead of the other brainstormed ideas.
- Going with (Nov 2026) replacing the Beginner/Engineer levels with one picture explored at growing depth (See it, Measure it, Model it), prototyped first on yield and quantum.
- Felt (Nov 2026) the project structure had become complicated after many brainstorming rounds, and agreed to review and reorganize it. Going with: one Challenges page replacing the Build, Break, Imagine and Frontier doors; the six smaller "new ways to compute" topics kept as pages under one map stop; a new memory topic.

## From the restart (Nov 9, 2026)

- Nov 9, 2026: Decided to start the project over from "the first principle": the previous version became a too-heavy "project for everything" and the original learning idea got confused, since ideas came only after seeing possibilities. Keeps visual-first and challenge-based; no need to check or reference previous work.
- Restart plan (Nov 9, 2026): wants to dig deeper on every move this time; wants the new version built around 11 big questions, including "Why can a perfect design fail in the real world?" and "How does a chip think?" (choosing the rest from ~25 candidates), with AI-native design, an open ecosystem, and being fun to build and play as added core concepts.
- Criteria for choosing the big questions (Nov 2026): future trends, openness (how participants could innovate, grow a community and come up with new ideas), and AI-native; a question with a preset direction or clear answer isn't good enough. It must lead to a bigger question and let people think outside the box.
- Decided (Nov 9, 2026) the chosen 11 questions will be the core of the new project, each able to lead and expand into a whole system.
- First choices for the core questions (Nov 9, 2026): "Why can a perfect design fail in the real world?", "What would chipmaking look like if we invented it from scratch today?", "How does a chip think?"; still deciding the rest, open to rewording or merging questions, and wants strong disagreements discussed before deciding.
- Thinks (Nov 9, 2026) AI-native and open community should run through every core question at some level, as layers, rather than as separate questions; wants a whole plan connecting the core questions instead of more brainstorming.
- Wants (Nov 9, 2026) a question on the future of Moore's law / scaling among the core questions, as key to chips; wants the brain-inspired question widened to learning from other systems and new computing architectures beyond the brain.
- Decided (Nov 9, 2026) core questions "What will be the next Moore's law?" and "How should a chip divide its work?"; the 11 are the structure/framework of the project, holding many more questions and challenges inside. Still settling the design question and the merged "never finished / never do" question.
- Left the remaining core-question wording to Claude (Nov 9, 2026). Wants 11 core design/visual systems, one per core question, each a whole world linking many things, designed together as one whole system rather than separately; considers the previous version's visuals (zoom into an AI chip, fab lab simulation, history map) very good.
- Moved from planning to building the restarted version (Nov 9, 2026), following the agreed system and structure; says visual and AI-native are quite important, and the visual system must be new rather than relying on the current one.
- Switched to Claude Fable 5.2 for the build stage (Nov 9, 2026), leaving the harder design/build questions to it.
- Rejected the first Step-1 build (Nov 2026): system and visual framework "far away behind"; the build brief is only a reference. Wants a redesign that thinks outside the box: the ~10 core questions are just the framework, all linked, designed as one whole system; don't post and explain questions separately or answer them — the questions behind questions matter more; each question a world to explore, open, with innovative solutions, future and AI-native perspective, community and ecosystem; the earlier "powers of ten" zoom (AI rack to silicon atoms) should be part of one connected system, not separate. Open to going beyond the brief; wants the brief updated to match.
- On the one-world redesign (Nov 10, 2026): found the build and its brief too basic, and noted the powers-of-ten zoom was already their own idea. On rechecking, thinks the powers-of-ten idea is very good but needs other threads to connect it — probably other visual views and good ideas; felt the earth view lacked the power to show the key point. Going with iterating on this version.
- Decided (Nov 10, 2026) to go back to the powers-of-ten + 11-questions prototypes as the starting point, building the structure on them and also drawing on the previous site; doesn't think the moving (spinning) Earth view makes sense. Found Fable 5.2 used more tokens than expected and is weighing cheaper ways to work, such as Claude Code.
- Decided (Nov 10, 2026) the 11 questions must not be listed or shown as a set: they are the hidden back framework, since listing them makes visitors think there are only 11 and invites seeking answers; questions and challenges matter but must be designed and integrated into one whole system. Thinks Fable's continuous powers-of-ten zoom is always a good idea but must be strengthened, and wants other strong visual designs as main threads to connect everything.
- On the frame's first journey prototype (Nov 10, 2026): rejected the planet/Earth view as the widest depth (chose the city instead) and the name "One answer" — the site should bring people into an open world, not toward answers. Wants to break the linear path: the 11 questions are only the core framework connecting everything, more questions and challenges keep coming with new ideas, and the questions never appear together; wants a better way and visual design for that. Wants the visuals to learn from Fable's detailed zoom, simplified.
- Then (Nov 10, 2026): unsure about the top view (maybe the city is too much); felt showing questions as separate dots on a map breaks the connection and separates the system — the question behind the question matters more. Going with connecting the questions with the dive itself first, and exploring other visual designs later.
- Clarified (Nov 10, 2026): a core question may be shown on its own when the right condition is met; just never all 11 presented together (information overload, and visitors would think they're the only concern). Decided to merge the dive-with-questions prototype to main, and wants earlier versions named and kept so they can be learned from later.
- Decided (Nov 10, 2026) to keep only the new design on the site, since keeping old and new together is too complex and would cause future problems; the previous site is kept on a named branch to check later. Wants the dive as a continuous zoom that connects across levels, following Fable's work; chose questions as threads through the depths (Fable-style), the building as the top depth, and Fable's clean blueprint style. Thinks a time lens doesn't make sense together with the dive; sees the point instead in diving into different types of chips.
- Approved (Nov 10, 2026) the dive into different types of chips (data centre, phone, car). Then chose to bring over from the earlier site and Fable's prototypes: real failure cases, sourced figures, the companion prompt, and open places that invite new questions; still to decide: old simulations opened in place, a chip factory as another way down, and more weight on RISC-V.
- Decided (Nov 10, 2026) to integrate everything (old simulations, chip factory, RISC-V) deeply connected, not just linked — a lesson from previous work. Going with "your chip": one chip whose settings the tries change and every depth/world shows, built step by step.
- Approved (Nov 10, 2026) the chip factory as a way down; then felt it could be much better and wanted it in 2.5D to show the production line and process.
- Thinks (Nov 10, 2026) the factory's main goal should be the process, not going inside the chip: it should be line- and process-based rather than a zoom, so the factory concept has to change. Had Fable 5.2 in Claude Code do a scoped art pass (seamless zooms), noting it cost a lot of tokens.
- Decided (Nov 10, 2026) to build the whole chip journey (crystal to shipped chip) as a line, a different logic from the zoom; the site now has two views, scale (dive) and journey (process). Wants more guidance in both: show which part does what, and connect more challenges, questions and ideas.
- Felt (Nov 11, 2026) the merged journey stations weren't well designed and some parts too conceptual; chose to have Claude try again rather than Fable: keep the site's style but design much better, including the data centre, phone and car outer layers. Suggested open-source references (teardown, anatomy, factory skills; a community TPU project video by Fable 5.2).
- Then (Nov 11, 2026) still found the factory not good enough (generic, too small to follow, not like a real fab, hard to understand) and chose to rebuild the journey as a real 3D factory (three.js) in the site's blueprint style.
- Wants (Nov 11, 2026) to keep integrating the previous site's content (simulations, visuals, the global supply-chain map) into the current site, redesigning where needed; going with a first wave of the design half before the factory (from need to masks), the RISC-V core with your own ALU, and the community chip, redesigned to fit the current thread.
- Clarified (Nov 12, 2026): the restart wasn't because the earlier site was bad, but because content was overloaded and separate; lesson: avoid becoming another textbook. Chip design is strongly tied to the build/fab part (for "why perfect designs fail" and the whole innovation ecosystem), to be considered at every step. Wants AI agents to join through an open port (MCP server) rather than the project running its own AI service; started the RISC-V core as the next engine.
- Wants (Nov 12, 2026) the interactive side panel (dives and design studio) redesigned: text sat in the corner, not integrated with the visuals. Chose words on the picture (notes on parts, a short panel), panel first; then the rough outer layers (data centre, phone, car) and zooms that don't make sense, with the part you dive into highlighted before diving. Words on the picture must allow for multiple languages later.
- Then (Nov 12, 2026) wanted a full redesign of everything: design must be really good or the element not shown (found the people figures weird, zooms with elements appearing abruptly, the car and machines badly designed, the design part disconnected, old elements flashing before new ones in the journey); data centre, car, phone, design and journey are different kinds of things and shouldn't share the menu bar. Wants a modern, visual, fun interface even though an interactive site is harder than a document-based one. Chose: a "chip world" explorable map as the first page; real 3D or 2.5D depending on what is presented and where you're going; prototype first; menu Explore · Questions · Build plus the ecosystem / bigger side.
- On the chip-world island prototype (Nov 12, 2026): found it interesting, but wants it like a game, a self-organizing system where elements are created and grow together, with challenges a key part of the island; phones and cars needn't be visual elements now (maybe other islands), since a chip is the brain of anything. Still finds the main thread and connecting all content, including the previous work, challenging; wants the design studio larger on the map, and better challenge presentation and coordination between the design studio and the fab.
- Wants (Nov 12, 2026) the dive into the chip and the fab line integrated as the main thread, showing how a chip was built, and the right-side text panel redesigned into a more interactive design interface.
- Still sees (Nov 12, 2026) the deeper interaction design as the biggest unsolved problem despite a good first page: the right-side text and the top dive bar make checking content and exploring further a bad experience, and must be solved early or the site will fail to become special as content grows. Wants the interaction system grounded in new design trends, coordinating visuals and text across challenges, questions, visual elements, the map, simulation and real code; approved an audacious prototype not constrained by the usual patterns.
- Thinks (Nov 13, 2026) the earlier 2D deep-dive zoom is still valuable; wants everything integrated and connected so similar content isn't duplicated in many places, the fab and design brought together, and one interaction design system for the whole site.
- Going with (Nov 13, 2026) the proposed site-wide design system, built step by step; then agreed to make the chip world the site's front page, keeping the earlier site available for pages not yet moved.
- Wants (Nov 13, 2026) the project judged by the standard of a modern game, since players drop a game with bad interaction design; found exploring still a bit confusing and not smooth, and wanted the main thread and journey reviewed before building the phone and car islands.
- Decided (Nov 13, 2026) not to go for the phone and car islands for now: feels the site mixes two systems and logics (new chip world vs earlier site), and wants that sorted first. Wants to try outsourcing important, small tasks to Claude Fable 5.2 through Claude Code as an example/template.
- Decided (Nov 14, 2026) the dive should not settle to the nearer level when a visitor stops halfway between levels; sees in-between pictures as part of a modern design experience.
- Wants (Nov 14, 2026) to give Claude Fable 5.2 big challenges with more freedom — less restriction and deep-level decisions — to use its full power.
- Chose (Nov 14, 2026) to give Fable 5.2 two big challenges with much freedom: the community build as a self-organizing system (likes this one very much) and the worlds of the questions; wants a high thinking level when work is assigned to Fable.
- Sees (Nov 14, 2026) self-organizing as important, "beyond AI": what lies behind it is how AI and humans collaborate and innovate together. Went with building on Fable's community prototype, then put its next stage on hold to build the site's overall structure first (main thread, how visitors move, one logic), led by Fable with full freedom.
- On Fable's site structure (Nov 15, 2026; the chip's life as a loop in the bar instead of a menu): merged it to try live; only partly agrees the loop should start at "Need", since technology development doesn't all start with a need, so "Need" may not be the best word; undecided whether to have a menu ("it depends"); said to go on to the structure's stage 1.
- Thinks (Nov 15, 2026) human feedback shouldn't be a stage in the loop or the plan: people should stand outside it, breaking the current design and line and giving feedback anytime — saw that as the project's gap. Chose GitHub-only as the way to send such feedback for now. Left the timing of the community work's next stage to Fable ("can change in the future"), having no preference; asked Claude to take over building from Fable.
- Felt (Nov 15, 2026) recent work concentrated too much on the user/visitor side, which is not the same as community; leaned toward designing the community's open goal first (Fable to design at high effort, Claude to build), then paused to discuss before starting.
- Feels (Nov 15, 2026) the site is not yet better than the earlier document-dominated version: the biggest problem remains unsolved — the visual design and the content/document parts don't get along and are still different systems (e.g. the design studio keeps its bad step-by-step guidance; its design system makes no sense); without the fancy design not much is left. Wants the site designed based on the core questions, and feels round after round of work polished details while avoiding the real challenge.
- Confirmed (Nov 15, 2026) 11 core questions, with 11 core visual systems (the dive zoom one of them); agrees to write the content of the 11 questions first, letting them lead other ideas, questions and challenges; fine with document-only for that, but the whole system must avoid linear thinking and keep openness. Thinks 11 questions alone are not enough to support the framework and more system/structure is needed; floated (unsure if right) parallel layers: 11 visual systems, 11 physical/math engines behind chip design, 11 innovation directions, 11 community topics.
- Had Fable 5.2 draft (Nov 15, 2026) the framework as the project's basic skeleton — a document plus good visual material, not document only; 11 is the default but not required, and Fable is free to change the system and add layers; decisions needn't come back to the owner (Claude or Fable decide).
- On Fable's framework (Nov 15, 2026): expected more creativity; felt it reused all existing structure and didn't release its power, so chose to keep working with Opus. Keeps the island (until three worlds are rebuilt, unless a better system is found) but wants it upgraded, as it's a bit cartoon; wants questions and challenges on the first page; not ready to decide the community licence or who writes down what — decisions should focus on the key problem. Every visual system must be as good and strong as the dive. Fine with a document-based first version; said to keep building the core.
- Then (Nov 15, 2026) worried the work was going into detail while the core structure doesn't work yet. Direction: don't set up rules or make connections that don't exist; the first document-based version was good enough but got messy and threadless from brainstorming, so build the framework of eleven (questions, visual elements, engines, etc.) as documents and content from first principles; open to new ways of structuring content and challenges, expecting the structure to come out naturally once the skeleton of 11 is filled; bring earlier design back only where it fits, never forced; asked for a long run. Then said to build the site based on that content and the 11 core systems, drawing on previous design including the first version.
- Found (Nov 16, 2026) the interface inconsistent: entering a building meant clicking a button in a window, and coming back to the island was abrupt. Says consistency matters more than the decisions Claude asks them to make; wants interaction design grounded in current trends, with modern computer games as the reference. Feels the fab is far behind and should be explorable, playable and beautiful; wants a rich interface from the first page, not cartoon-like.
- Believes (Nov 16, 2026) "why can a perfect design fail" reaches the fundamental gap between AI and humans and is a question for every field in the AI era, not only chips; wants to brainstorm 11 equally deep fundamental AI-era questions (prefers 11 over 10) and how to design a self-evolving loop that improves designs; found a first chip-only round of sibling questions not deep enough. Wants these 11 to explore the new AI–human relationship, open and future-looking, each leading deeper, and possibly era-defining like Moore's law, scaling laws and the bitter lesson.
- Then (Nov 16, 2026) felt the brainstorm got trapped by the human–AI relationship framing and chose to jump out of it; wants questions better than the benchmark, so that "why can a perfect design fail" would rank in the middle of the 11; rejects questions that aren't open enough to hold questions behind questions (e.g. "Can intelligence be designed, or only grown?"), even if very good.
- Wants (Nov 16, 2026) the challenges, questions and ideas included in the island itself, and the other islands built out: the ecosystem should be diverse, with connections between the islands (revisits the Nov 13 decision to hold off phone and car islands).
- Feels (Nov 16, 2026) the interface is still poor and the key problem unsolved: guidance through a small text window with a few questions doesn't work. Wants exploration non-linear and open-ended, a world explored with real freedom and interaction, more fun and well designed; says the whole logic and interface has to be upgraded, not just single features.
- Wants (Nov 16, 2026) the interface upgraded with best effort, learning from game design, modern interaction trends and the best websites, not relying on good documents to explain (warns against taking the short way once a document is written). Also now thinks the 11 core questions and their visual elements may not be good enough.
- Clarified (Nov 16, 2026) that the framework's layers (questions, engines, visual systems, etc.) should be independent, each from its own angle and making sense by itself, not one engine and one picture per question; binding them in a chain constrains the framework and should be released. No point grouping the questions (e.g. into halves); "we should open the world."
- Then (Nov 16, 2026) wants all of the eleven systems redesigned and reorganized into a much better, fully open basic framework (better questions and lenses/visual elements), designed from first principles and not influenced by the previous system, which they see as designed to compromise.
- Liked (Nov 16, 2026) the first-principles framework evolving, but finds most proposed questions not as good as "why does a perfect design fail in the real world"; decided to figure out the questions first, since good questions must support all the structures, finding them in field-review research papers, key people's own words and first principles, and to keep brainstorming and looking.
- Going with (Nov 16, 2026) the new question system drawn from the field's key people and papers, and said to continue building on it.
- Wants (Nov 17, 2026) good content and ideas from the first, document-based version (more content; "some of them are very good ideas") integrated into the current site. Design principle: don't compromise the desktop design for mobile; do the rich interface where possible, and simplify the mobile design or content only where keeping it rich would sacrifice something.
- Wants (Nov 17, 2026) to speed up: fine with outsourcing simple, clear, context-independent tasks to Sonnet or even Haiku subagents (Claude judges which). Also wants the interface upgraded from the desktop side, and to keep mining ideas from the first version and the brainstorm documents.
- New workflow (Nov 17, 2026): separates discussion and prototyping (chat) from code, assigning code tasks to Claude Code on the web as GitHub task issues; wants a nightly scheduled task that builds open task issues into PRs. Changed (Nov 18, 2026): issues grouped so one night clears most of them, and the nightly task merges green PRs one by one itself (previously left PRs for the owner to merge). Changed again (Nov 22, 2026), unhappy that issues were always blocked: going with dropping the manual "blocked" label so dependent tasks start automatically once what they wait for merges.
- Keeps the nightly build task on Opus (Nov 18, 2026): Fable costs too much. Sees the dive and its interaction design as the key problem (entering a building or going from a chip inside felt broken, too little guidance while exploring); wants it informative, fun and game-like, with a rich interface and freedom to explore.
- Own ideas for the next step (Nov 18, 2026), brainstorming 11 with Claude: a complete open-source next-generation computer (innovations from logic to RISC-V CPU to system to hardware); "from matter to intelligent things" — a new form of chip as brain; a self-organizing, self-evolving course for future open chips. Sees all as future-oriented, aiming to redefine the age.
- Own idea (Nov 18, 2026): a question style built on complex system problems people solve to understand how the system works — e.g. how data moves through a chip and is managed across software and hardware (latency, bandwidth, materials), and where computing's energy and heat go and how to improve it; believes an AI-native, collective-intelligence way of solving them works much better than existing approaches.
- Going with (Nov 18, 2026) trying data movement and energy as the first of those system-problem questions; wants to see first how the question is proposed and how it connects to the current system, and to start it through Claude Code on the web.
- Chose (Nov 18, 2026) errors as the next system-problem question after energy, to follow once the energy one is finished.
- Feels (Nov 18, 2026) they have many ideas and may need to stop diverse thinking at some point; chose to focus next on the open computer, first defining the question clearly with one page of content and one page of visual elements.
- Thinks (Nov 18, 2026) the open computer shouldn't be a standardized computer, at least for this project: a diverse, block-based design that breaks the current system, maybe not even called a computer, where hardware and software live in each other, designed for personalized use.
- Sees (Nov 18, 2026) the block-based machines idea as an AI-native system; said not everything needs deciding before building, and chose to start building it in the Claude chat session itself, since forwarding everything to Claude Code is not easy.
- Thinks (Nov 18, 2026) the 11 core questions need revisiting as the project evolved: one should be replaced with a question on optimizing data and energy transfer (open to better wording), many others could be replaced by better ones, and the framework's other layers updated too. Stresses that moving data is about speed/efficiency as well as energy (memory placed close to the chip, light for transfer); still found the proposed replacement questions not good enough and asked what the real question is.
- Decided (Nov 18, 2026) to hold any change to the core questions and keep thinking until better ones are found, with real research behind them; thinks at least some current questions are good and some need only small changes; wants a longer candidate list ranked from different perspectives. Rejected "How little could a thought cost?" and "What else could think?" as confusing and pointing in a preset direction, which takes away the freedom to explore.
- Going with (Nov 19, 2026) one way down through a chip: the dive is the only way down; the layer stack is the same level "as made", reached by moving along to Make (unblocks #230).
- Standard for core questions (Nov 19, 2026): "Why does a perfect design fail in the real world?" is the benchmark; many candidates are too small to support the framework. A good question must also pull people in and let them think deeper, not push them away: e.g. "Can anyone still understand the machines we build?" is good but asking it doesn't lead deeper (what is interpretable, can we build interpretable AI or machines?), and "When AI can design a chip, what is left for people to decide?" pushes people away.
- Also (Nov 19, 2026): classic questions that have lasted (e.g. von Neumann 1956 on reliability from unreliable parts, Sutton 2019 on more computing beating clever human design) can be core, but their new meaning in the age of AI must be taken care of and presented well; some questions should be merged or explored at a deeper level; good core questions must go beyond chip design and building.
- Found (Nov 19, 2026) most merged candidates not good questions (e.g. "How much of today's technology is an accident of history?", "What could people and AI invent together that neither could alone?", "What does it take to make one chip?", "Who gets to make the machines that shape the future?"), making it hard to pick; offered their own "Where should the line fall between fixed structure and fluid adaptation?" as a much better question of the hardware/software kind, and asked to try once more from first principles.
- Saw the first-principles set of "balance" questions (Nov 19, 2026) as good progress, but felt it was trapped in one "where should the line fall" template; wants the core questions more diverse in form.
- Own working shortlist of core questions (Nov 19, 2026, after a Fable review), still under review: perfect design fails; where the digital world ends and the physical begins; whole more reliable than its parts (von Neumann 1956); "Why does more computing keep beating cleverer ideas of human design, and will it always?" (Sutton 2019); "What will be the next Moore's law?" (kept); "Where should the line fall between fixed structure and fluid adaptation?" (kept as more precise); what trust can rest on when a system is too complex to inspect or test; fighting physics to keep logic exact vs letting physical law compute (kept); "Why does efficiency fuel consumption?" (kept; also shows how hardware improvements change software design); added "If almost anything in nature can compute, what if anything remains beyond computation?". The "uniquely human" question is core or candidate (broader than chips). Removed the can't-be-written-down question (not an AI-age question) and the invented-or-nature question.
- Added two own core questions (Nov 19, 2026): "Is the ceiling of intelligence fundamentally a geometry problem: packing parts close to communicate, while spreading them apart to stay cool?" and "To think efficiently as a brain, must a machine give up the power to copy its mind?"; keeping both to make 12 core questions together, seen as the project's structure and fundamentals. Doesn't like "question behind it" lines (they restate the question badly); wants each question shown with visuals and explored in depth. Next step: restructure the site around the new questions. Wants "If information weighs nothing, why does moving it cost so much?" kept as a later site task (an issue), not a core question.
- Then (Nov 19, 2026): keeps the geometry question in its original wording (finds it much better than sharpened versions); found "When anyone can build and AI can design, who decides what gets made?" worse than the "uniquely human" question. Settled #12 (Nov 19, 2026) as "When AI makes generating options free and tools spread to everyone, what can only humans bring, alone and together?" (adds crowds/collective invention), completing the 12 core questions. Wants the moving-information task designed so its questions and challenges are visualized, interactive and playable.
- Distinguishes (Nov 19, 2026) core visual systems from lenses: like the core questions, only a few core visual systems, each a wonderful, interactive world of exploration and the very special, unique part of the site, with the dive as the benchmark; lenses are many smaller visuals (sees no point in copies, plan or side by side as core). Searching for the core visual systems from first principles; wants more, and more creative, candidates before narrowing. Standard (Nov 19, 2026): a core visual system must fit most of the system and framework, like the dive; one useful only in part or for a specific area is not core. Thinks a time dive would be OK but not the best core, since the site presents little history. Wants simulation considered too: core visual systems can differ in kind, some showing the concept and mechanism visually, others leaning to real simulation, so they compensate each other.
- Decided (Nov 19, 2026) to restructure the homepage: the island becomes an option to dive in, no longer the first page (revises the Nov 13 decision); thinks the site needs a guidance map of everything visual and interactive as the new home.
- On the first guidance-map prototype (Nov 19, 2026): basic idea and design fine, but wants it more connected and informative, going back to the basics (chip design, logic, RISC-V, CPU/GPU, computer architecture, fab) and linked to the questions, challenges and everything else.
- Sees (Nov 19, 2026) the design studio as a core, very important part of the project: found it poorly designed (looks, thin content, left-to-right moves that make no sense, the room you enter not matching the building), and wants its simulation redesigned with a much better interface and interactive experience; still finds text shown in a small corner window a bad experience across the site. Going with building "if information weighs nothing…" (#263) now in today's structure, moved later once the restructure lands.
- Wants (Nov 19, 2026) the map homepage to catch attention and invite exploring, with some challenges and questions on the page, basic interactive experiences, visuals, simulations and animations; approved building it into the site.
- Decided (Nov 20, 2026) to make it 13 core questions by adding the "fight physics to keep logic exact vs let physical law compute" question to the 12. Wants the whole site redesigned and restructured (mostly) on the core questions as its framework — meaning all the elements connected to and behind the questions, not the questions themselves — presented visually, interactively and informatively, with questions connected to real simulations in the right place; says the current questions and challenges are poorly presented and the old question logic doesn't work for the site. Wants the 13 designed together as one connected system that redefines and reconnects the content, not one by one (designing questions alone makes another separate system), and preferred that over prototyping single question worlds.
- Chose (Nov 22, 2026), after a project review, to make the 13 core questions the spine together with a foundation pass (speed, modularity, true docs), then continue with the core visual systems. Decided: marks on the picture replace the row of question names under Ask; the old 11 worlds are refiled under the 13 with their documents kept as source; the 40 field questions lead as each core question's form at a level. Also chose: at most 3 question marks per level while looking (all with Ask open); the "Beyond computation" lab starts physical (a gate from dominoes, water or light) before the halting problem; people's and AI agents' choices shown side by side in the "only humans" lab.
- Chose (Nov 22, 2026), from a brainstorm of 5 ideas and 5 problems, to try two ideas: "where two meet" (holding two core-question lenses at once, drawn as a front, a fork or a chain) and "hear the hidden world" (a level slowed until audible, with an ear test that trains a new perception).
- Sees (Nov 22, 2026) the project's biggest problems as balancing the different levels of simulation and visualization, and transforming it from a wiki of everything about chip design into a community-first, self-organizing system.
- Defined (Nov 22, 2026) what the lab is: "a kind of new form", not a format (falling into a format constrains it); AI-native and out to "reinvent the engine"; innovation is the center, which is why it is challenge-based and visual-first; the next generation of computer architecture is now the highest priority (supersedes "in a later round"). Also wants polishing of the core and important parts added as tasks.
- Going with (Nov 22, 2026) "Invent a transistor" as a priority architecture task: inventing a switch (material, shape, way of switching) against silicon, after digging into its prototype.
- Wants (Nov 22, 2026) the homepage redesigned as a map/guidance/blueprint of the future chip design/build innovation ecosystem and future computer architecture, covering the future AI–human working relationship: top-tier modern design, strong storytelling, visual, interactive. Making only the homepage multilingual for now, starting with Chinese (Simplified), French and Spanish.
- Found (Nov 23, 2026) the new blueprint homepage (a wheel with moving points) poorly presented, not attractive or interactive, showing too little information, and not even better than the previous one; wants to brainstorm again together and decide from a few visual design prototypes.
- Wants (Nov 23, 2026) the new homepage connected to the island, not another separate system; own idea: a 2D island that transfers to 3D when you dive in. Wants it modern and interactive, drawing on award-winning sites (Awwwards, Siteinspire), and more prototypes to decide from. Then, after island-style rounds, said the homepage must not copy the island ("no point of one layer above another similar layer"): either make strong connections or a different system.
- After four Claude rounds felt off track (Nov 23, 2026), chose to give Fable freedom (at least high thinking level) to prototype the homepage, aiming for "the most creative and modern interactive design". Impressed by the result; chose Fable's "Hold" (one press doubles the switches through fifty years until it hits the wall) for the first page, keeping its "Tapeout" and "Draw" for later. Wants Hold improved: a better switch design, varied hold gestures and reactions, challenges while holding, the four walls tied to core questions (challenges and core questions on the first page), a less separate structure (especially the island part), and next-generation computer architecture included.
- Then (Nov 23, 2026) asked Fable for a last Hold round: easter eggs as surprises; one smooth, continuous exploration instead of incoherent separate gestures; a square that rewards sweeping instead of the same structure everywhere; a more conceptual island visual than the map shape; an architectural view for exploring next-generation computing (keeping the switch/transistor start); and the menu bar as whole-site navigation, not first-page-only guidance.
- Decided (Nov 23, 2026) to integrate Hold into the site as the homepage, with Claude (not Fable) taking over the feedback: "transistor" fits better than "switch" (or connect it to 0 and 1); don't break the hold with two-option choices (preset, not designed for visitors, bad for understanding the reason): redesign with more interactive elements; the five sections are hard to move between, especially on a first visit; weave more questions and challenges into the content.
- Chose (Nov 24, 2026) to add complete reviews to the workflow: a one-time review task issue now plus a scheduled task that files a fresh review issue for the nightly build; review findings are filed as new task issues rather than fixed directly. Then, to save tokens for the week, made it every two weeks (monthly also fine) with medium review effort for most cases. Wants the review to cover content and design, not only code; will decide further cost optimization after seeing the first run's data and feedback.
- Found (Nov 24, 2026) Hold's empty middle on wide screens unsolved, Tapeout-style wires from text to picture "a very bad design" and the long sources footer messy; decided to redesign the whole first-page framework, prototypes first, with Fable prototyping and Claude building. Of the prototypes (Nov 25, 2026), likes A ("the page is one chip") and B ("a full-screen story"), preferring B; wants them combined, with A's chip made continuous with the holding, as one more Fable iteration.
- New direction (Nov 25, 2026): a completely open-source structure of building blocks and community ecosystems for next-generation computer architecture, learning from the format of Nand to Tetris and Berkeley CS61C but for the AI era: an AI-native, self-organizing course ("actually not a course, or more than a course") — physics to compute, logic to RISC-V to intelligence, matter to intelligent things, molecules to living logic.
- Wants (Nov 25, 2026) the design AI-native and diverse with no fixed structure, so community wisdom matters (ties to how humans and AI collaborate). Next-gen architecture innovation should be diverse: a not-yet-existing architecture, inefficient at first, improved in many ways, as simulation and hands-on play (not information-based), integrated into the current site structure.
- Turned on (Nov 26, 2026) a GitHub ruleset protecting main: pull request required (0 approvals), required `test` check, branch up to date before merging, no bypass. Reason: nightly merges had broken main at least twice (#328, #405), stopping deploys.
- Decided (Nov 26, 2026) to keep this file in the repo as the full decision history, and to keep Claude's private notes as a short brief of what is true now.

## 26 November 2026, the path and the stack

Recorded in the repository on the day (the first version of this file); kept word for word.

- **The physics-to-intelligence path is the lab's spine.** "Build a thinking machine from physics up, and invent your
  own along the way", in the spirit of Nand to Tetris for the AI era: what you build on one rung is carried up and used
  by the next. Why: one promise anyone can understand, buildable step by step, leading straight to the next
  generation of computer architecture, with the thirteen questions as lenses on it (`docs/PATH.md`).
- **Your stack is the second core visual system, after the dive.** Why: the dive shows how a real chip is; the stack
  shows the one you made, and it is designed to be as strong as the dive (prototype by Claude Fable 5.2,
  `docs/prototypes/stack/`).
- **Seven rungs, shared with the dive and the lattice:** atom, switch, gate, block, chip, machine, mind. Why: one
  ladder seen three ways, so the stack is not a second system; sums and memory are parts of the block, cores part of
  the chip.
- **A recipe of four genes is a set of forks in the stack.** *Grow an architecture* and *Your stack* become one model:
  the stack computes a recipe's anatomy, the architecture engine grows its maturity. Why: the next generation of
  architecture is the path seen from above.
- **Grow an architecture's own race and map of 400 retire into the stack world;** its two challenges, family tree,
  curve and keeping in the ledger stay. **The lattice becomes an arrangement of the same ladder,** not a separate
  picture. Why: the growth bar and the field already do both jobs; nothing shown twice.
- **Diversity by design:** the best per niche, never one leaderboard; an open genome, its public form only after the
  first forks carry; credit for trying, not only for winning; agents explore, people choose. Why: a field that keeps
  one champion collapses back onto today's computer; new ideas need a way in.
- **The need ("what it is for") sits at the top of the stack,** starts on *Any program*, and is not a forced first
  step. The owner had no preference; it stays open until the framework settles.
- **Fable's prototype is the reference to port in small steps** (`docs/PATH.md`, "Building it"), as task issues for
  the nightly build. Why: the design is decided in the prototype; the port follows the lab's rules (the atlas, words,
  styles, loading).

## 27 November 2026

- **The studio and the fab are faces of the stack's rungs:** as designed (the studio, chip to switch) and as made (the
  fab, atom to chip), beside as used (the dive); along turns every plate at once, and the island's studio and factory
  become doors onto the stack. The studio follows direction A from the studio review ("the studio is the dive as
  designed"); B (one drafting table) and C (the plan at room scale) are not pursued. Why: designing the studio and the
  fab separately would make separate systems again; the stack's visual language now exists to extend.
- **One Fable round for both, as a guiding prototype only** (`docs/prototypes/faces/`), not a complete build, to save
  tokens; the nightly build builds from it.
- **The factory keeps its 3D line** (one wafer through its stations) as its own place, redesigned for continuity: island,
  line, station, machine and your rung as made in one camera, with no cut; the stack's *as made* face is the inside of
  a station, not a replacement for the line. Why: the line is the factory's process view, and the isolation the owner
  sees comes from cuts between separate views, not from the line itself. No separate prototype round: the line's
  scenes already exist, so it is built as tasks in the real code.
- **Moving data and heat join the carry at every rung** (`docs/PATH.md`): each rung hands up the share of its energy
  spent moving bits and its heat per area, beside energy, delay and errors; the *where* and *shape* genes change them.
  Why: the frontier research of this day (the doc *Frontier research and open issues for the next iteration*) found
  that the year's gains came mostly from moving data less (SRAM decode chips, a model wired into ROM, memory on logic,
  co-packaged optics) and from handling heat, while the carry counted moving data only from machine to mind.
- **Several landmarks may stand on one recipe** on the field (`KNOWN`, `knownOf` in `src/engines/arch.js`). Why: Groq's
  LPU and Cerebras's wafer make the same four choices; showing that the genes are coarse and the fine settings decide
  is honest and teaches something.
- **Noise as a carrier (p-bits, thermodynamic sampling) enters through the open genome**, as a ledger `gene` entry
  marked a guess, not as an option the lab writes in. Why: it is now in silicon (Extropic's X0 shipped, Z1 taped out,
  its energy figures still projections), and it tests the ledger's floor (#484) with a real case.
- **Landmarks carry the evidence behind their numbers** (a maker's claim, an independent test, peer-reviewed), read
  from `kind` in `src/data/facts.json` and drawn as the landmark's outline, not as a new legend or a fourth truth mark.
  Why: many of the frontier's numbers are makers' claims that differ from independent tests (17,000 tokens a second
  claimed, 15,000 to 16,000 seen).
- **The studio and the fab, designed (Claude Fable 5.2's prototype `docs/prototypes/studio-fab/`):** the studio is the
  drafted die, as drawn; the fab stays the 3D line, with the prototype's station frames inside its stations and *along
  keeps your depth* there; the prototype's flat plan of stations is a design guide, not a second view. Why: one line,
  not two, is what removes the isolation the owner sees.
- **One record of your chip coordinates the studio, the line and its machines, the simulations and the calculations**
  (`docs/CHIP.md`): every machine is a function from the chip so far to the chip after it, calculations live only in
  engines, views only draw. Then one more Fable round polishes the inside of a 3D station on real data. Why: the owner
  sees coordinating all of these as the hardest challenge; parts polished separately would disagree.

- **The ledger's floor is designed; the ways in are left to the community** (#484): one file per entry, the checks every
  entry must pass, nobody votes, and three guards in CI (one new entry per pull request and never an edit; the date in
  its name is the day the pull request was opened; its `github` field is the pull request's author, an example only
  from the owner). How people and agents find their way in is left to the community to find as it grows. Merging stays
  by hand for now: merging by itself is a method, left until the community's traffic shows what it needs. Why: the
  floor is what must hold before more people and agents arrive; everything above it should grow from use.

## 28 November 2026

- **The last Fable round for the studio and the fab happened now, not after the record:** Claude Fable 5.2 improved the
  prototype, designed the inside of a 3D station (Print and Etch in full) and wrote `docs/prototypes/studio-fab/GUIDE.md`;
  the nightly build follows the guide with no further Fable round (this replaces the round planned on 27 November). Why:
  one round that guides all future work well costs less than rounds during the build.
- **Season 1 of the architecture field closed on 28 November, and season 2 opened, at the owner's decision.** Season 1's
  attempts and champions stay as its history (`PAST` in `src/data/field.js`, written by `scripts/season.mjs`); season 2
  scores the stacked shape with the tiers lab's numbers (#482) and counts Taalas HC1's recipe as built (#538). Why: the
  field's standings move only through a new season, and both changes were waiting for one.
- **Two core questions added, making fifteen.** *Body and world* (`body`): "How much of intelligence comes from
  computation inside, and how much from the body, its materials, its senses and its interaction with the world?"
  *Emergence* (`emerge`): "Under what conditions do interacting parts give rise to capabilities that none of them has
  alone, and what do scale, organization, information exchange and feedback each contribute?" The owner's own two
  candidates, worded with Claude and confirmed by the owner; *Emergence* may be about emergence in general, not only of
  intelligence. Why: they are the kind of question the owner is looking for; the candidates brainstormed before them
  (*Rewind the tape*, *The commons*, *Which part to change*, *Prediction* and others) were turned down as not good enough
  or not that kind. The build is planned as tasks: the frame, refiling, questions from the field, marks and meetings,
  two cards, their own repaint, rises and labs.
- **A question on time is held as a candidate, not added:** "How does time shape what a system can do and become: how
  fast it can change, how long it can hold what it has, and what happens when the world around it changes at a
  different pace?" An earlier wording, *the fast and the slow*, was turned down as not open: it assumed every system has
  fast and slow modes. Why: the owner holds it for now.
- **Whole beats parts stays its own question for now;** whether it folds into *Emergence* is decided once both cards
  exist. Why: the overlap is easier to judge with the two cards side by side.
- **One world: one state, one language, one thread** (`docs/ONE-WORLD.md`). Discussed with the owner and reviewed by
  Claude Fable 5.2. The owner kept the suggested answers to the four decisions on the board *One world, one interaction
  language*. (1) One `focus` object in the address, with the thing, the rung, the stage, time, the version, the
  question and how sure. Visitors feel three of these: the thing in hand, how close and which stage. History is time,
  one scrubber, not a version, and other versions are ghosts. Every route is declared and flown through visibly. (2) The
  stage is a material (designed drawn, made solid, in use lit and flowing). How sure is shown by grain, not by line
  style. Measurements are pins, your settings are dials, and guesses are dotted dials that spring back and never enter
  your record. (3) The main thread is a chain of consequences computed by the carry, with a protagonist (Hold's square),
  a vital sign (the mind's heartbeat) and what moved most after each change. The default chain is the lab's ghost run and
  a test fixture (`THREAD`), rebuilt from what the engines compute, never the default path. (4) A prototype comes before
  the big build: *One square, one wreck* (`docs/prototypes/one-world/`), with Fable's test (three newcomers, hints
  hidden, 90 seconds: where are they, what did they break, why). Why: the owner sees the lab's views as separate pages
  sharing a style, and immersion as continuity of objects, states and interactions. The code says *where you are* five
  ways, and the documents name three spines. Hold keeps press-and-hold with one meaning, carry, which answers the
  feedback of 27 November.
- **The one-world build starts now, all nine tasks in one night** (#571 to #579, filed from `docs/ONE-WORLD.md` §7),
  and the 90-second test with three newcomers runs beside it instead of before it. This changes the fourth point of
  the one-world decision above (a prototype before the big build). The nine are labelled `priority` and planned in
  three waves: #573, #574, #575 (the stack's look) and #572, #577 (the engines and the ghost run) first; then #571,
  #578 (`focus` and the Map) and #576 (what moved most); then #579 (Hold's square carried into the stack). The new Map
  replaces the old one tonight, kept first on a named branch, and the owner reviews it on the live site. Why: the
  owner's call after the prototype was merged ("go ahead", "let's plan to run all in one night").


## Nov 28, 2026: the domain, and the first page opens on the whole chip

- **The site's address is now <https://opensilicon.cc/>** (a custom domain on GitHub Pages, set by the owner in the
  repository's Pages settings; the old `focusxyz11.github.io/open-silicon-lab/` address redirects there). Every link
  to the site in the repository points to it. No CNAME file: the site deploys by GitHub Actions, which ignores one.
- **The first page opens on the whole chip with its twelve challenges** (today's `#/hold/chip`), and the fifty years is
  one direct way in from it (`#/hold/years`, the years block itself and one link by name). The same page and camera,
  started pulled back: the fifty years becomes a dive into one block, and the four walls are shown as the chip's state
  rather than played on landing. Why: the owner found the first view (one transistor and the fifty years) a bit plain
  as the way into the lab; landing on every way in at once also fits *no linear path*. Task #582, after #579.

## Nov 28, 2026: the phone gets a simpler lab, on purpose

- **Never compromise the design for the phone, and simplify the phone's content and design instead.** The phone
  experience will not be as good as the desktop's anyway, so each view gives the phone a deliberate simple version (one
  picture, fewer dials, shorter words, less content) rather than the desktop design squeezed. This sharpens the
  desktop-first principle in `CLAUDE.md`. Why: the owner found the first page has problems on a phone (the hold
  sometimes goes away while exploring). Tasks: #585 (the first page on a phone: the hold, and one simpler design, after
  #582) and #586 (a global pass over every view, its decisions written in `docs/PHONE.md`). The check runs in the night
  session, not before.

## Nov 29, 2026: the first view lands one doubling short of the wall

- **`#/` lands on *One more doubling*:** the years block at now, the square full at 336 billion transistors
  (`rubin-gpu`, 2026), the count and the hold button alone, one line (*On one chip, in 2026. One more doubling: hold.*)
  and the blue way back to one transistor (*Fifty years under one finger*). The first hold fails: the square pushes
  against the wall, a generation gives about ×1.15, not ×2 (`node-n2`), *Holding stopped working*, and the same hold
  pulls the camera back to the whole chip, where four blocks fail. The whole chip (#582) stays at `#/hold/chip`, made
  quieter (only what fails is loud), and the fifty years keep `#/hold/years`. This replaces the landing of Nov 28 (the
  whole chip); that decision stays above as it was. Why: the owner found neither the one transistor nor the whole chip
  an impressive first view and asked for "the most important and striking point". Three landings were prototyped with
  Claude Fable 5.2 (`docs/prototypes/landing-fable/`), each a camera state over the page's own chip, after a first round
  of standalone facts (`docs/prototypes/landing/`); the owner chose One: the visitor feels the point (fifty years of
  doubling ending) in the first press instead of reading it, with the page's own gesture, and it is an existing state of
  the page with a quieter frame, not a new system. *More room ahead* (×146 million behind, ×14 billion ahead) stays the
  page's second beat, after the walls. The owner: "One it is. But we can keep improving based on it." Task #632 (#617, the first sixty seconds, waits for it).

## Moved from STATUS (Nov 30, 2026, #621)

Decisions that stood only in the nightly history of `docs/STATUS.md` (now kept in `docs/FINISHED.md`, *The nights*),
copied here with the date STATUS gave them.

- **Listen is on for everyone** (Nov 24, 2026, #317, after the owner had listened): the switch shows at the levels that
  can sound (the block so far), off until tapped, and the ear test *Listen and tell* is among the challenges.
- **The other pages stay in English for now** (Nov 27, 2026, the owner, when the Map became a cross-section): the first
  page, the bar and the core words are translated; the pages beyond them wait.
- **Your log leaves the Map** (Nov 28, 2026, the owner: the Map's log was too much): it is a page of its own (`#/you`).
  That evening: GitHub's mark in the bar, and the rest (Your log, the ways in, the sources, the record of the build,
  Report a problem, the open port for AI, Contribute, the licence) in the lab's footer at the foot of the Map alone.
- **Six lenses at a level at most** (Nov 29, 2026, the owner; `MAX_AT` in `src/engines/frame.js`): Hopfield's memory is
  filed under Emergence and Digital meets physical, so Digital meets physical keeps the block and Efficiency fuels use
  leaves it (PR #607, closing #564, #567, #568).
- **The first page's JavaScript budget is 420 KB** (Nov 29, 2026, the owner; raised from 400 KB when the page sat 25
  bytes under it after the Map's translation, #581; `docs/ARCHITECTURE.md`, "What loads when").

## Nov 30, 2026: the question on time joins, making sixteen

- **The sixteenth core question, `time`** (the owner, 29 November 2026, #624): "How do the timescales of computation,
  memory, learning, and environmental change shape what a system can do, adapt to, and become?" It replaces the
  candidate held on 28 November. Built in the night of 30 November (#625 to #627): content filed under it by what it
  asks, never invented to fill it, and it pushes no lens out of a level that already holds six (`MAX_AT`); its
  questions from the field are the two best-sourced ones, Gray and Putzolu's five-minute rule and Bennett's logical
  reversibility, built with the night's default (the owner can change it, #626).

## Nov 30, 2026: the core questions may be shown together, never answered; Discussions open

- **The core questions may be listed together** (the owner, 30 November 2026). They stay the hidden framework and, on
  the picture, lenses met one at a time; but the strict rule "never list or show them together" is lifted. It came from
  the earlier stage, to stop a shortcut past the picture. What holds instead is the deeper rule: **a core question is
  never answered directly.** Wherever one appears it brings why it matters, where it lives, something to try, the
  field's open threads and the questions behind it (`docs/QUESTIONS.md`). Reverses that part of the Nov 20 framing.
- **GitHub Discussions are on** (the owner, 30 November 2026), reversing "Discussions left out for now" of Nov 27: one
  discussion per core question is planned, shaped so that replies are observations, attempts or questions behind the
  question, never verdicts. The ledger stays the record of contributions; Discussions are where people talk. How the
  threads are presented and guided is designed first, one draft (Emergence) reviewed by the owner before the rest.

## Nov 30, 2026: from a world that checks itself to an instrument checked against reality

The owner brought an outside review of the lab (30 November 2026), noting that not all of it had to be accepted, and
after a discussion filed six tasks from it (#665 to #670). The decisions behind them:

- **Parts have lasting identity and a lineage** (#665): every part (your switch, a design, a slice, the core, a
  program, a machine, a chip) has an id, the parts it was made from and the evidence about it, and the same part is the
  same part in every view and in the ledger. Reason: continuity must reach objects and experimental state, not only the
  camera, navigation and the look; a transistor designed in one experiment should be the one used in the gates, circuits
  and chips that follow. One spine, on which inheriting, reproducing, challenging and outside checks all stand.
- **A Reality Port beside the Open Port** (#666): the first step is to export a design, check it with an independent
  tool (Yosys) and bring any difference back into the experiment. Reason: the lab must not become a world where every
  design is generated, judged and confirmed by its own models; the Open Port connects it to intelligence, the Reality
  Port to reality. *Checked* comes to mean that an outside tool agreed.
- **One spec, many architectures, shared evidence** (#667) is the shape of the next-architecture work: a common task
  solved by fundamentally different principles, run on the same input through the same harness, starting with event
  detection on the lab's RISC-V core and on spiking neurons. Reason: comparing preset genes by the lab's own scores is
  not enough; the cost of input and output, timing and collective behaviour become measured columns there (Body and
  world, Time, Emergence).
- **A dial's position never counts as a success** (#668): only the engine's verdict does, saying whether the limit you
  are up against moved and what got worse. Reason: an attempted intervention must be told apart from a verified
  improvement, with its trade-offs (Lever, `docs/ONE-WORLD.md` §4).
- **Rival models live side by side** (#669): a model shows its assumptions, where it holds, its spread and its
  sensitivity, and two models may give different answers to the same experiment. Energy per AI answer is shown both
  ways (one person, about 10,000 J; a served batch, about 860 J); the lens's main line stays as it is for now. Reason:
  four marks of how true a thing is do not say a model's limits.
- **Many ways in, one world** (#670): people may enter through a scientific question, a physical phenomenon, an
  existing chip, a design challenge or an unexpected failure, each leading into connected paths. "Unify the world, not
  the sequence of exploration." Reason: Your stack, the main thread and the ghost run must not slowly turn the open
  world into a set journey.

## Nov 30, 2026: decisions are named by their state, not by a person

- **`needs-owner` is renamed `to-decide`, and `to-discuss` joins it** (`docs/WORKFLOW.md`). Reason (the owner): the old
  name made every decision rest on one person, who may not have the information and will not always choose well. A
  decision should arrive prepared, with options, evidence, a recommendation and a default that can be undone.
- **`to-decide`** is a prepared choice; the night takes its default when no answer has come. **`to-discuss`** is still
  being thought through (the first: #687, the open port's purpose); nothing is built from it and no default is taken.
- **"Not sure yet" is an answer:** the next evening gathers evidence or prototypes the options, then asks again; the
  night keeps the default meanwhile.

## Nov 30, 2026: innovation across every layer

- **The lab lacks innovation across technologies, and closing that gap is work to do now** (the owner). Reason: material
  innovation and others would fundamentally change how chips are made today, yet the lab shows them only as options
  inside separate engines, and whole layers (wires, power delivery, memory devices, cooling, substrates, printing and
  bonding) are missing.
- **Prototype one innovation's ripple through the stack first, with MoS₂** (`docs/prototypes/ripple-mos2/`). Reason: to
  see by looking what "an innovation changes a rung's contract" means before building it. What it found: as a swap
  MoS₂ is worse at every rung, but grown cold above the wiring it cuts energy an answer by about a third; the carry
  holds one material per stack.
- **Research every area of innovation, not only materials, and file the findings as open issues.** The research:
  `docs/reviews/frontier-2026-12.md` (seven areas, each innovation placed on a rung with its evidence and fab station).
  The issues: #691–#703. Not decided yet: the shape of the work itself, left as `to-decide` in #691 (default: an
  innovation is a change to a rung's contract, filtered so one that changes no carry number is a note); the monthly
  frontier sweep (#702, `to-decide`); AI in design and the fab (#703, `to-discuss`).
- **Connect, don't add** (the owner): integrate into the system and make connections instead of creating new pages
  and new systems. Reason: the lab is one world (`docs/ONE-WORLD.md`, `docs/SYSTEM.md`); each new page or system splits
  it. Applied at once to the innovation work: no frontier page (#691 option 2 ruled out); an innovation lives in one
  home and shows where it already belongs (the rungs and faces, what moved most, the lattice's cells, the dive's stops,
  the fab line, the core questions); the ripple (#694) is the stack's existing "what moved most" and *as made* face,
  not a new view; #693 tests that no entry is an orphan.

## Dec 1, 2026: the open discussions decided, one by one

- **A monthly frontier sweep** (#702, task #729): the evening session checks facts past `nextCheck`, searches the
  frontier's seven areas and opens one draft PR of proposals, first on 25 December 2026 (the date already in
  `facts.json`), on a lighter model. Reason: product status changes month to month, and the last pass found stale facts;
  nothing merges without a look.
- **Q09 is reworded** (#708, from an outside contributor; task #728): *"When does greater efficiency cut what we use, and
  when does it fuel more?"* replaces *"Why does efficiency fuel consumption?"*. Jevons' bet's appetite becomes a guess the
  visitor sets, with no assumed backfire. Reason: the old wording presupposed its answer, against the rule (Nov 18) that a
  question must not point in a preset direction; Jevons stays as one possible outcome.
- **The open port's purpose** (#687): *"The open port is where people and AI agents work on what nobody has answered yet:
  the lab's open edges, with one verdict for everyone, a memory of every attempt, and honest credit for who did what."*
  Its tools are reshaped around agent verbs (sweep, break, reproduce, audit, bring reality in), starting with one call
  that lists every open edge (task #730). Reason: as a copy of the site or a set of calculators it is weak; the shared
  arena is what nobody else offers.
- **Reshape the port first, then host it** at `port.opensilicon.cc` (#687), updating "no server, hosted port left out for
  now" (Nov 27). Reason: hosting adds reach, not uniqueness.
- **How people and agents work together** (#687), four principles: a person and an agent are not put on the same
  decision but paired by strength (agent explores, person chooses; person points, agent sweeps); confirmations are
  counted by how independent they are (different people, different model families), not by number; the lab resists
  floods by design (checked by an engine, sent by a person, daily limits, every entry new); people get outcome feedback
  on how their choices and predictions turned out. Reason: human–AI teams do worse on shared decisions (Vaccaro et al.
  2024), models' errors are correlated (Kim et al. 2025), and outcome feedback is what produced synergy.
- **The world** (#689) is the system level where the chip's loop meets *Use* and *Need*, reached in the dive as the last
  zoom out above *Mind*. Its first model is learning curves plus lock-in, prototyped first and checked against the
  hardware lottery (task #731); AI agents act as researchers only at first. Reason: one place reached both ways fits one
  world, and the model asks the highest priority's own question.
- **Four tests for any new element, and one thread** (#689): it serves a core question, uses the same objects, is checked
  against something (an engine, a real tool or history), and is drawn in the one world. The main thread is *"Can a new
  kind of computer be born?"* Reason: every interesting model family risks rebuilding a project for everything one level
  higher.
- **Wanted posters** (#705, task #732): found by sweeping the engine, the switch first, pinned by the engine only, at most
  one per open need, each naming its guesses.
- **From paper to world** (#706, task #733): a result's status can change (claim, reproduced, in a lab, in a product, or
  contested/withdrawn); only reproduced results move a front, claims are drawn "if true"; a person always sends the entry.
  Reason: LK-99; and a benchmark only matters with one transparent method.
- **Ruled out** (#707, task #734) is the second side of each of the four walls: three strengths (tried and failed, ruled
  out by sweep, ruled out by physics), only the last two counting as closed, credited the same as a record. Reason: most
  null results go unwritten because they seem dull (Franco et al. 2014); "wall" keeps meaning only the big four.
- **AI in chip design and the fab gets no new home** (#703): not a rung (it is an actor in the loop, not a level of
  scale); the record exists (each entry's `made` and how AI was used); the research is filed under existing lenses
  (trust, a reliable whole, only humans, Sutton's question, the fab's stops); its figures enter `facts.json` as claims;
  agents running a design step arrive with the reshaped port. Reason: one home for every thing.

## Dec 1, 2026

- **Season 3 opens: carriers measured against claimed (#700), the owner's decision.** Season 2's standings stay as its
  history (`PAST` in `src/data/field.js`, written by `scripts/season.mjs` before the tables changed). Season 3 scores every
  carrier's energy (and computing in the memory's) on what was measured, at its cautious end, with the claim kept beside
  it and never read by the scores (`CARRIERS` in `src/data/inventions.js`), and adds two carriers, p-bits and
  superconducting logic, as the model's guesses until something is measured. Why: learners meet about ten to one between
  makers' multipliers and measured ones, and the field's standings move only through a new season.

## Dec 1, 2026 (evening): the proposals, the first page and the logo

- **Proposals approved** (#678, #680, #681, #682, #683 become tasks; #680 waits for #739); **#679**, the `home.js`
  renames, stays a proposal.
- **The first page goes back to the fifty years from one transistor** (#739), reached by a landing animation: `#/`
  opens on the whole chip, *One chip, twelve challenges*, and the camera flies slowly down to the one transistor. It
  reverses the first moment's drag through scale (#685, chosen 30 November) and the landing one doubling short of the
  wall (#632). Reason (the owner): the new design did not read better than the original. Both are kept on
  `claude/before-hold11-2026-12`.
- **The bar's twelve challenges become one count** (`0/12` in a ring of twelve; the next challenge only on hover or
  focus); the small chip and the chapter leave the bar. Reason: progress was shown three times over.
- **A new logo, the open lid, lifted** (#739): a chip in three-quarter view, its lid lifted on a hinge along the back
  edge, six pins, the die inside raised and lit; three tones of one ink and one red; a simpler cut below 40 px and for
  the favicon. Chosen from seven directions and four refinements on a design canvas. Reason: open hardware said
  plainly (nothing about the chip is hidden), and closer to the lab's lit 3D places than the open square.

## Dec 2, 2026: the first page's challenges become real ones

- **The twelve challenges leave the first page** (#755). Reason (the owner): most are tricks (tap or hold until it
  changes, drag a line to a mark, guess a number, pick one option), passed once; holding or dragging to pass is not what
  the lab is for, and a simulation should be deep, not a guessing game played one time.
- **The four walls lead to the core questions and real challenges:** the leak to *Fight or use physics* and Invent a
  transistor; the distance to *Geometry* and arranging memory and logic; the power to *Efficiency* and energy per
  answer; the price to *Next Moore's law* and Grow an architecture. Each judged by an engine, open-ended, worth playing
  again, carried into your stack and credited.
- **The bar counts fronts moved** (of four), when a result beats your own best or the field's, never a box ticked.
- **The fifty years stay a story to watch**, with no puzzles inside; they end at the walls.
- **English first while building** (the owner, 2 December 2026): tasks add or change words in English only; a changed
  text loses its translations and shows in English until a batch translation. The first page's test lets a key be
  missing in zh, fr and es and fails on a value copied unchanged from English (#783, option 1).
- **The distance wall's front opens at the chip** (#771, option 2): the Geometry × Efficiency front is drawn at the chip
  level, where Efficiency is already a mark; the block keeps its six lenses.

## Dec 2, 2026 (chat): parts acting together, and the chip's life loop

- **The agent-based model is there to connect the lab's resources and processes** (the owner). Reason: an improvement
  is not hard at one level but always hard for a system (#689).
- **The key is the move from traditional to AI-native and physics-native** (the owner): AI does optimization and simple
  tasks very well; the challenge is how to reorganize and redefine. Work filed from it: one shared engine for parts
  acting together (#801), two prototypes at the block and the atom (#802, #803), a frame note (#805).
- **Industry-level agent ideas are set aside** (markets, firms, supply chains beyond #731). Reason (the owner): they do
  not cover what is expected; go back to the core questions.
- **The chip's life loop (Open → Design → Make → Test → Ship → Use) is to be redesigned and redefined**, and probably
  leaves the top bar (the owner; a direction, not yet final). Where the steps sit: #806 (`to-decide`, default: off the
  bar); what the loop becomes: #807 (`to-discuss`).
- **Open:** whether parts acting together becomes a third core visual system or a lens at each level (#804,
  `to-decide`, default: a lens, decided after looking at #802 and #803).

## Dec 2, 2026 (evening): the power wall's dial, the verdict, the Efficiency lens, the Reality Port

- **The power wall's 2030 guess dial is removed** (task #795). Reason (the owner): it counted nothing since the real
  challenges of #755, and its line still carried the rebound premise retired by #708.
- **Your stack draws the verdict both ways** (#668, task #796): the binding limit as a wall on its rung, and every
  figure more than 5% worse in red on its rung.
- **The Efficiency lens keeps both starting points side by side:** one person at a time (about 10,000 J an answer) and
  a served batch (about 860 J), with the assumption that differs asked as a question, as since #669. No change.
- **CI runs the Reality Port on every full run** (PR #797): Yosys pinned, every checkable job must agree.
- **The evening's order of work** (the owner, the same day): unblockers first, isolated tasks, splits, then filling the
  night, with the labels `unblocks`, `day-session` and the sizes. Described in [WORKFLOW.md](WORKFLOW.md), "The three
  shifts".

## Dec 3, 2026 (night): parts acting together, a lens at each level (default)

- **Parts acting together is a lens at each level, not a third core visual system** (#804, option 2, built with its
  default after its deadline, 3 December 2026, 1:30 AM New York time; it can be changed). Each level's prototype joins
  as a lab under its core question (the block's voting under `vn`, the atom's settling under `physics` and `emerge`),
  sharing `src/engines/together.js`, with no world of its own. Reason (the recommendation): revisit a third system once
  two or three levels exist and read as one language. Nothing was built beyond the two engines; the pictures wait on
  `claude/proto-802` and `claude/proto-803` for the owner's look.

## Dec 3, 2026 (day): key concepts, the seven turns, the kernel test

From a chat with the owner on what made Nand to Tetris work and what still holds for an AI-native lab (the note:
`docs/reviews/thread-audit-2026-12.md`).

- **Key concepts, always:** first principles (for now and always), challenge-based (vital), visual-first, AI-native and
  self-organizing (for the future); the general goal is the future, the next generation of computer architecture.
  Reason (the owner): AI can pass the tests in minutes, so people should understand the higher-level concepts. One
  canonical list in `docs/CONCEPT.md` §10, carried in `CLAUDE.md`, with the rules that follow (two added from earlier
  statements: *few and deep*, *diverse*) and the quality bars.
- **What makes a challenge real** (the owner's #755 and #668, with two tests added and approved): judged by an engine,
  open-ended, worth playing again, carried into your stack, credited; the challenge comes before any explanation; a
  challenge an AI can finish alone is a trick.
- **The main thread is seven turns** in the three acts (`shrink`, `walls`, `moving`, `fork`, `worse`, `niche`, `front`;
  `docs/ONE-WORLD.md` §5), proposed by Claude and approved by the owner. Read from the state of your machine, never
  followed; every turn opens on a working default. Reason (the owner): the main thread must be organized; the chain of
  consequences gave order but no direction. Tasks #850 (`turnOf`), #852 (prototype: the thread line, predict then
  reveal), #854 (the Map).
- **The kernel test:** anything new names a turn, a rung or a lens, or is a perspective (#851). The structure sorted
  against it (kernel, cameras, fold in, off the thread) and the phases approved; each perspective's fate stays the
  owner's call. Machines' goals fold into turn `niche` (#853).
- **The proposed answer to #807:** the chip-life loop becomes the chip's faces (as designed, as made, as used, the
  *along* move), and the thread takes the bar's place (#852, after #806). #807 closes when the prototype is picked.

## Dec 3, 2026 (day): the owner's answers to the open decisions

- **The chip-life steps leave the top bar** (#806, option 1, the owner). The bar keeps the lab's name, Break it,
  Island · Map · Stack, GitHub, the language and day or night; the island's loop road, the Map and *along* stay. The
  bar with the steps is kept on `claude/before-bar-2026-12`. What takes the bar's place is #852 (the thread line).
- **Parts acting together becomes a third core visual system** (#804, option 1, the owner; it replaces the default,
  option 2, built the night before, which had built nothing). One interaction world and one picture language (agents,
  local rules, the four Emergence dials, a fan of histories), opened at whatever level you stop at in the dive, to the
  dive's standard. It starts as a prototype in a day session: #849.
- **The voting gates and the settling spins join the labs as built** (#802, #803, the owner): `chain` in the
  flaky-parts lab at the block, the new lab `settle` at the atom. They will be the first levels the third system draws.
- **The cluster's network is played at the building** (#826, the owner): `tests/way.test.mjs` now allows three
  challenges whose level has no view of its own (`fed`, `token-energy`, `cluster`), up from two.


## Dec 3, 2026 (afternoon): the seventeenth core question, and the map of the future

- **The framework's paths are families of routes on one map**, not sections: from logic to RISC-V to a next-generation
  intelligent computer, from matter to intelligent things, from physics directly to compute, from molecules to living
  logic (the owner's framework, 25 November). Every architecture gets two coordinates: the rungs it keeps (`route`) and
  when, and by whom, its structure is set (`set`: people, search, use). The field is drawn as that map. Proposed by
  Claude, approved by the owner. Tasks #866 (the coordinates), #867 (prototype: the field as the map of the future).
- **From AI-native to physics-native and self-evolving is the next big question, and its own core question**, the
  seventeenth (the owner). Wording, chosen by the owner from three options: **"Can a machine build a machine more
  complex than itself?"**, after von Neumann's question on self-reproducing automata (1949 lectures, book 1966). Reason:
  a lasting classic with its AI-era meaning; open (life does it, factories do not); the thread's last four turns are an
  evolutionary loop a self-evolving machine would run by itself, so the question asks what is left for people. Rejected:
  "If a computer can evolve itself from its own physics, who or what is its designer?" and "Will the next computers be
  designed, or grown?" (two options framed in the question). Tasks #863 (the frame, id `self`), #864 (questions from the
  field and meetings), #865 (the card, its repaint, its rising).

## Dec 3, 2026 (evening): registers, one view, one purpose

- **The lab's levels are registers** (the owner's observation: a complete visual design is built for understanding and
  sacrifices precision; a conceptual visual shows concept and structure; a real simulation must be precise to build a
  real chip; an agent-based model shows the whole system evolving; the lab mixes these, and cannot present one picture
  both for understanding and for precise simulation). Rethought in three rounds with Claude; version 3 approved: five
  registers (*Explain*, *Structure*, *Trade-off*, *Build*, *System*; *Trade-off* is Claude's addition, where the engines
  live and challenges are judged), two roles (*Spark*, *Record*), three tags on every element (rung, domain, how sure),
  and one object moving between registers. Written in `docs/ONE-WORLD.md` §4 and `CLAUDE.md`.
- **One view, one register; the *Register* move** joins the interaction language (the owner approved; its form
  prototyped first, #876). Challenges live only in *Trade-off*, *Build* and *System*.
- **The future focus decides the weight:** only *Structure*, *Trade-off* and *System* can hold emerging, claimed or
  unknown results honestly, so they carry the lab; *Build* is a narrow port to reality, never a copy of today's
  industry; the lab is not a chip wiki (the owner: today's knowledge is not built for the future).
- **Defaults until the owner looks:** Your stack becomes two registers of one view (the ladder, *Structure*; the
  verdict, *Trade-off*), its numbers as ratios and ranges (#876). Tasks: #877 (precision leak, the dive and the line),
  #878 (`to-decide`, exaggeration leak, default: decouple drawing from computing), #879 (`to-decide`, the Build register,
  default: through the ledger, checked in CI), #851 extended (every view and lab names its register), a note on #849
  (parts acting together is the *System* register).

## Dec 3, 2026 (evening): the seventeenth question joins the frame

- **Machines that build machines, `self`, joins the frame** (#863; the owner's wording, decided in the afternoon): "Can
  a machine build a machine more complex than itself?" Filed by what each item asks, never invented to fill it: home to
  the circuit a blind search found and nobody can explain (`limit-evolve`, re-homed from *Compute beats cleverness*,
  which it joins), joining the search that beats a person's circuit, the thousand designs that pass, the spins that
  settle and two stops (`idea.block`, `make.switch`). It pushes no lens out of a level holding six (`MAX_AT`), so it
  lives at the need for now; filing `scale.gates` under it would push *Digital meets physical* out at the gates, and
  `evolve`, `mortal` and `agent` already join two: left for the owner. Its card waits for #865, its questions from the
  field and meetings for #864.

## Dec 3, 2026 (night): five levels, each complete (replaces the registers)

- **The five registers are replaced by five complete levels** (the owner, after three prototype rounds, #876):
  *Concept* (why it must be so), *Mechanism* (how it works), *Model* (what binds), *Real* (will it work as a chip),
  *System* (how the whole evolves). This replaces the evening's entry *registers, one view, one purpose*. Reason (the
  owner): every level must have the picture, the simulation and calculation and the parameters to set, and its own
  comparison of structures; a level is consistency of goal, design and style, not a task described in words. The
  registers had mixed levels (Explain, Build, System), a view (Structure) and an activity (Trade-off). *Concept*,
  *Mechanism*, *Real* and *System* are the owner's four; *Model* is Claude's addition, approved.
- **Inside every level, three views** (behaviour, structure, physical, after the Y-chart), and **comparison of
  structures at every level**. Each level keeps a style from the style tiles (`docs/prototypes/876/tiles/`). The
  seventh move is renamed *Level*.
- **Open:** whether *System* is a level or a switch every level has; re-assigning the channels the styles collide with
  (material, grain). #851's register field held, then filed as its own task once settled; #876, #877, #878, #879
  relabelled to the levels.

## Dec 3, 2026 (late): levels × parts, the grid (replaces the five complete levels)

- **Every level holds the same five parts** of what it shows: looks, concept, mechanism, model (simulation and
  calculation), and what you set (the owner: each level has a model, its real looks, the concept and so on; the whole
  system is complete at every level). Replaces the night's entry *five levels, each complete*. Reason: the names
  Concept, Mechanism, Model and Real were parts every level must hold, so they could not name levels.
- **Levels are named by goal** and differ only in what they give up for it: *Principle* (no chip shape), *Intuition*
  (rough sizes and numbers, marked), *Engineering* (right in direction and ratio), *Exact* (real tools, exact),
  *Ensemble* (many over time). The names are the first set offered (the owner said ok without choosing among three
  sets) and are easy to change. Each level has its own judge.
- **Why it matters** (the owner): the fab and the island try to do many things together and fail them all; a real
  fab's people would call the fab bad design, and it does not explain the concept either. A view must set one goal;
  the interface may combine views and levels, and visitors switch levels by choice or by situation.
- **Moving through the grid:** by choice (the level strip), holding a part while changing level, or by situation (a
  challenge opens *Engineering*'s model, "why?" opens *Principle*'s concept). *Ensemble* stays a level for now (open:
  or a switch every level has). Old names map: Concept → Principle, Mechanism → Intuition, Model → Engineering,
  Real → Exact, System → Ensemble. #892 held until the owner confirms; #876–#879 relabelled.

## Dec 3, 2026 (night): the views checked against the grid

- **The island and Hold are outside the grid** (the owner said ok to Claude's default). The island is the lab's map
  and Hold is the story that opens the thread: ways in, not a thing seen at a level, so neither names a level. Each
  opens things at a level. Reason: the audit found both serve one goal of their own; forcing a level on them would
  make them worse at it.
- **The transistor's row comes first, then the factory's.** Reason: the transistor already has four views at four
  levels (Hold's card 01, the dive's switch, *Invent a transistor*, the stack's switch rung), so its row is mostly
  joining; the factory is the owner's example of mixing and the largest rebuild.
- The audit itself (12 of 30 cells fit, 9 mixed, 9 empty; four views mix goals) is in
  `docs/reviews/thread-audit-2026-12.md`. Filed from it: the factory at five levels (#895), Your stack's readouts (#896); #876,
  #877 and #892 updated.

## Dec 3, 2026 (late night): a level is mostly a judge an idea climbs

- **Mostly, a level is a judge an idea climbs** (Principle: does physics allow it; Intuition: can you see how;
  Engineering: does it beat today; Exact: does a real tool agree; Ensemble: does it survive many over years), with
  today's thing as the bar at each step. **By situation, a level is a view of a known thing** (understanding rather
  than making, or a step that stopped your idea). The owner: "It depends on the situation. But in most of cases, B."
  Reason: building the transistor at five levels (#876) showed the views alone make a fine textbook page about
  today's chip; the parts that worked (the challenges, one question asked at every level) judge an idea. It keeps the
  lab challenge-based by construction, gives the future an honest shape (no real tool yet: the idea stops at
  Engineering, an open job), and keeps few and deep (a thing gets the steps it needs). Levels × parts stays; this says
  what the levels are for. #876's next round: your switch climbs, the transistor as the bar.

## Dec 5, 2026 (evening): p-bits and superconducting logic stay on the guess

- **P-bits and superconducting logic stay on the model's guess** (×2, `EFFECT` in `src/engines/arch.js`) until a
  measurement at the system's level exists (a refereed energy per operation or per sample, cooling included for
  superconducting logic); the season stays 3, and the frontier sweep (25 December) looks for one (#933, option 1,
  answered by the owner in the evening session). Reason: a season is the field's history; opening one on a computed
  figure for a carrier nobody has measured at the system level would rank attempts on the lab's model rather than on the
  world (a switch's energy is not a machine's: #732).

## Dec 8, 2026 (evening): Closed Kernel, Open Frontier, inside the levels

Answering #1187 (an outside contributor's ten recommendations) and #807, in chat with the owner. The owner's standard
for all four: they must align with the levels of the visual and simulation system (`docs/ONE-WORLD.md` §4), or they
make the design more complicated and cause problems later. A first draft that added its own "contract" rules beside
the levels was rewritten for that reason.

- **No new contract system.** #1187's call for rigor (every link between scales with units, assumptions, ranges and
  uncertainty; measured kept apart from modeled) is met by the levels and the fidelity marks already in place: a level's
  numbers keep its fidelity, and an *Intuition* picture never feeds another level's result. What is really missing goes
  there: each link of the carry states its unit and the range it holds in, as the guesses already do (`GUESSES` in
  `src/data/fidelity.js`). Reason: the lab already has two systems for how sure and what for (the levels, the marks); a
  third would overlap them.
- **The first flagship is One task, many machines: three machines climb one ladder.** #667's event detection (a RISC-V
  core and spiking neurons today) gains a third machine running on its own mechanism, not on multipliers of today's
  computer. Each machine climbs the same five judges on the same task, today's computer the bar; the head-to-head is at
  *Engineering*, one benchmark for all; "its own mechanism" means its own row of the grid (looks, concept, mechanism,
  model, what you set). Where no real tool exists yet the machine stops at *Engineering*, and that empty step is drawn as
  the frontier. The third machine (compute in memory or p-bits) is picked by evidence in the evening's prototype.
  Matter to machine and Machine to new machine stay as later flagships. Reason: it serves the first priority directly
  and tests #1187's sharpest point (new architectures today are mostly multipliers).
- **Nothing outside the grid.** New work enters the grid as a cell (a level × a part) of an existing row; a new row only
  for the flagship's machines; no new view stands outside the grid. A view that fits no cell is a candidate to move out,
  so the kernel shrinks over time. The ways in already outside it (the island, Hold: Dec 3, 2026) stay. Reason: #1187's
  "smaller kernel" and the restart's lesson, few and deep, said in the levels' own terms.
- **#807 closes: the chip's life is its three faces.** As designed, as made, as used (the axis along); the main thread
  is the order on the bar (#852). The levels are a different axis, so the two do not collide. #1187's point 8,
  innovation as feedback loops over time rather than stages, belongs to *Ensemble* (many over time) and stays open there.

## Dec 8–9, 2026: the next fab, at the factory row's levels

In chat with the owner, after looking at Terafab (Tesla, SpaceX, xAI) and the other projects trying to make the next
fab (Rapidus, Substrate, xLight, Canon's stamp, Minimal Fab, Fab2, wafer.space). The owner found the fab not presented
well yet and asked for both its design and its freedom to evolve for the next generation.

- **The fab is judged by how fast it learns, not only by its cheapest good die** (#1209, the default taken): one
  turnaround model for the factory row and Machines' fab kinds; tries a year at *Principle* and *Engineering*, the
  climb of a new process as a learning curve at *Ensemble*. Reason: every next-fab project competes on the loop.
- **Invent a way of making** (#1210, the default taken): a way of making (the light, the lot, the wafer, the run)
  climbs the five judges with today's line the bar, as Invent a transistor does (#876). It is the factory row's own
  level strip, not a new page. Bond and stack (#1211) and the fab that builds fabs (#1212) stay to discuss.
- **Not another system: every design and prototype sits at the levels** (owner, 9 December 2026: "We should not build
  another system. Every design and prototype should be at different levels of visualization and simulation. We should
  have levels from pure concept to how the real fab looks."). A first prototype round drew three alternative pictures
  (ring, year, map); it was reworked the same night into one way of making held at the five levels, the level strip
  being the climb (`docs/prototypes/fab-next/`, #1216). Reason: the grid already holds the levels; a picture that is not
  a level's is a second system.
- **What real fabs look like is the next design work** (owner, 9 December 2026), at *Exact*: the real bay, its tools
  and the way wafers ride between them, from sources, in the island's 3D fab, waiting for the look of someone who works
  in a fab. The tasks and further design live in the open issues.

## Dec 9, 2026: the switch front weighs a trade-off

- **The switch front weighs a trade-off, four counts** (#1194, from the weekly AI-alone test; settled with the
  recommended option, 9 December 2026, which can be changed): an AI with only the port beat the two-count front (swing
  and energy) by switching to tunnelling, at under 1% of silicon's speed. A switch is now judged on its swing, energy,
  speed and how sure it is to be made (`FRONT_AXES` in `src/engines/switch.js`), and is on the front while no other is as
  good on all four and better on one. No switch the engine knows wins on all four, so which point to build on is a
  person's judgment. The attempts kept before replay with the states they had.

## Dec 9, 2026 (night): the flagship's third machine

- **The third machine is compute in memory, picked by evidence** (#1200, carrying out Dec 8's decision 2): both
  candidates ran through the event spec's harness; the array's weighted sum is its own detector, while the p-bits on
  this task were a noisy comparator behind an analog subtraction (one plain comparator on the same front scored as well),
  and the array carries marked guesses with ranges. Its trade-off: the cheapest and quickest, with more false alarms, a
  shape change that rewrites its cells, and copies that break as the cells' spread grows (`docs/SPECS.md`, "The third
  machine"). The p-bits' prototype is kept on `claude/proto-flagship-pbit`. The three machines are the grid's rows
  `core`, `snn` and `cim` (#1201).

## Dec 9, 2026 (night): the owner's lingering "look" items, settled by default (#1206)

Each was a detail waiting for the owner's look; each is settled by default under the owner's rule of 6 December ("I don't check details"), with the recommended option written on its issue, and each can be changed.

- **#928, a part's energy by where it is made:** settled by default (9 December 2026): accept the engine's result and leave the unmet *Done when* line unmet (already settled on #928, 6 December): with sourced figures a fabric configured in a day beats every part made on a fast line, and no number is fitted. A need where tries should matter more than energy is a new task if one is found.
- **#731 and #732, the two prototypes:** settled by default (9 December 2026): the engines are merged and a prototype is a sketch beside the line, never a gate; the drawings stay on `claude/proto-731` and `claude/proto-732` with their notes in `docs/prototypes/`, and nothing waits for a look. A real build, if wanted, is filed as a task from the recommended option.
- **#660, the first moment's wording:** settled by default (9 December 2026): "How many atoms does it take to make a switch?" (`hd.first.a.q`) stays; the other two wordings stay on the issue as alternatives. The translations are read by a native speaker, as every translation is.
- **#663, the drafted discussions:** settled by default (9 December 2026): the seventeen threads in `docs/discuss/` are final as drafted. Posting them on GitHub is an outward action and stays the owner's.
- **#626, the question on time's field questions:** settled by default (9 December 2026): the two built (Gray and Putzolu's five-minute rule, Bennett's logical reversibility) stay; RAIDR and Wirth's lean software stay proposed in #646.
- **The question on time and `MAX_AT`:** settled by default (9 December 2026): the question joins only levels with room; at the chip it does not push out Perfect fails, and its repaint at the block opens in the dive when a lens there makes room.
- **The bar in `docs/FINISHED.md`:** settled by default (9 December 2026): the bar stands as written and the next level is walked against it; the look at the live block no longer gates it.

## Dec 9, 2026 (day, in chat): the open issues settled
The owner, going through what the night left open, plus two picks from the morning's chat on #1187 not logged yet.
- **A view that fits no cell folds, else moves out** (#1202, morning): it folds into an existing cell or the view that
  owns it, else moves to the archive branch (kept on a named branch first); nothing is deleted, and the owner sees the
  list once. Why: nothing outside the grid, without losing work. The audit's four owner choices stay open (#1263); its
  namings that are only details are task #1262.
- **#1187's points 2 and 9 attach to the first flagship** (morning) as choices with defaults the night may take
  (#1264 continuity of agency, #1265 one testable cross-question), and the contributor is asked to review the
  flagship's *Done when* lines. Why: taken up inside the levels, on the flagship, not as new systems. Points 6 and 8 and
  the later flagships stay open on #1187.
- **Translations: the rule stands** (#1205, option 1): a page is translated only with the owner's `stable` label naming
  it; the translations already merged stay; #1175's second half waits for the label. Why: every translated word must
  change in four languages while the lab changes fast; a rule the shifts don't follow is a source of conflict.
- **Branches: delete the merged and closed, keep the named** (#1207, option 3): the 725 branches whose pull request
  merged or closed go; `main`, `pr-shots`, `claude/before-*`, `claude/proto-*`, `claude/archive-*` and every branch
  cited in `docs/` or `CLAUDE.md` stay, and branches with no pull request are left alone; GitHub's automatic deletion of
  head branches goes on. Why: the branches that matter were lost among 796. Both steps are the owner's (the sessions
  cannot delete branches or change settings).
- **The seventeenth question is counted by two ledgers and closure, never one score** (#1212): information (bits in →
  bits out, plus build steps) and precision (the maker's error, measurement, heat → the product's error), with closure,
  the share of its own parts a builder makes, beside both. Why: no source joins the two, so one number would draw an
  analogy as a measurement (`docs/reviews/self-2026-12.md`).
- **The seventeenth question reaches wider than chips from the start** (#1212): the cell, software, precision tools and
  self-building machines, as a lens where each lives, with no new row (task #1261). Why: the strongest evidence is
  outside chips. Which challenge comes first stays open on #1212.
- **Bond and stack connect into the factory row** (#1211): stacking stays the chip rung's fork (as designed), and bond
  and package stay stations of the line (as made); the factory row's *Engineering* and *Ensemble* cells draw them from
  the engines that exist, with no new engine or page (task #1260). Why: connect, don't add; the lab already computed
  stacking, and only the levels did not show it.
- **Designed like a game: one continuous world, a layer above it** (#1267, later the same day). The owner: "The island
  is a continuous exploration experience. It's like someone playing a 3D game. We cannot break it abruptly into a
  completely different view. The zoom-in experience has to be continuous. The design has to align with the scene. The
  real looks level cannot mix with the concept level. If we have another layer, it should be designed above it. We
  should design it like a game. Besides the island view, the same as other visual systems." And: "There's no point to
  prototype again. It would create another visual system." Why: the island had become one picture compromised for
  many purposes (a row of challenge desks on the map, the Lab's floors, turbines for progress, question stakes, lens
  overlays), and leaving it jumped into views with other looks. The rule goes into `CLAUDE.md`'s principles; the
  existing systems are redesigned to it, starting with the island, with no new system.
