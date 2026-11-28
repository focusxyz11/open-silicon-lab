# Interaction: one world, one camera, one card

> **28 November 2026:** the moves (tap, in · out, along, set, hold, ask), the continuity contract and *hold means carry* are now in `docs/ONE-WORLD.md` §3. Where the two disagree, `ONE-WORLD.md` is the newer.

What the lab feels like to move through, and the rules every view keeps. Written in November 2026 after the owner's
review: going into a building meant pressing a button in a window, and coming back dropped you on the island with
a jump; the factory was far behind the rest; the first page should already be a rich, playable surface; and nothing
should look like a cartoon. Consistency comes before any single feature.

## What we take from games and from zooming interfaces

- **Zoom is the way in and out.** Zooming interfaces put everything in one space and let you zoom in to see detail
  and out to see context, instead of opening and closing windows; the move between levels is continuous and
  animated so you never lose your place (Raskin's ZUI; Bederson and Hollan's Pad++ and its *semantic zoom*, where a
  thing is drawn differently at each scale). City builders work the same way: you never "open" a building, you
  come closer and it shows more.
- **The world carries the interface.** Diegetic and spatial interface (labels on parts, lights on machines, a
  status you can see from far away) instead of panels over the picture; a small heads-up layer that appears when
  something changes and fades when idle. Factory games let you point at any machine and see what it is doing and
  what is holding it back, in place.
- **One inspector.** Whatever you select (a place, a machine, a part, a person's design) is described by the same
  card, in the same spot, with the same three faces: Look, Do, Ask.

## The rules

1. **Tap selects; the camera frames what you selected; the card describes it.** Nothing else happens on a tap.
2. **In and out are zoom.** Scroll, pinch, double-tap, or ↓ ↑. Zooming into a selected building opens it where it
   stands: the roof lifts away and the near walls fade, and what is inside is there, in the same scene. Zooming
   into a selected machine goes closer still, into the machine. Zooming out reverses the same path: the walls come
   back and the roof closes as you pull away. There is no "Go inside" button; the card only reminds you how
   ("zoom in to go inside"), with a small ↓ for keyboards and for anyone who prefers to press.
3. **No cuts.** A level that is not yet built into the island's scene is entered by the camera diving into the
   place first, and left by starting close to the place and pulling back. Each new level is built into the scene
   it belongs to, one at a time; the factory is first. Where the island stands a view's own things, the two share one
   camera: the factory's tools are the line's machines in the same metres, so going in flies the island's camera to the
   line's own eye over the station's machine and the line starts from exactly there, and coming out the island starts
   where the line's camera was and rises (`diveLine` and `from` in `src/v2/map3d.js`, `LINE_EYE` in
   `src/data/views3d.js`); the page's zoom between them is only a dissolve of the same picture (`data-hand`, #465).
4. **The address always says where you are**: `#/place/fab` is the factory, open; `#/place/fab/etch` is its etch
   tool, selected; `#/line/etch` is inside the etch tool.
5. **Words are on things.** Inside an open building, every machine has its name over it, in HTML over the scene
   (never drawn into it). The card holds the sentence and the questions, never the navigation.
6. **Grown up, not a toy.** Muted materials (white enclosures, steel, glass, epoxy floors), light that tells you
   something (the yellow light of the lithography bay, the glow of a plasma), motion that is the process itself
   (carriers riding the overhead rail, a platen turning), and colour only where it carries meaning.

## Places and the eleven worlds

Every question asked at a place belongs to one of the eleven core questions already (its thread is the world:
`stop.<world>.<depth>`). So a place leads into a world only through the questions it already holds, never through
a link drawn for the purpose: a part's card ends with the worlds its questions belong to (with the world's way of
seeing, and "try it" where that is live), and each world's page says where you meet it on the island, every part
or level whose question belongs to it, as an address to fly to. Following a question from a card opens it in its
world (`#/w/fail/at/etch`): the question as it was met there first, with what to notice, what is tried, what people
asked and a place for yours, the way back to the place and the picture it is asked in; then the world it belongs to.
Inside a picture, a question's marks still open it in the picture.

## What calls, standing in the world

What there is to do and to ask is not a list beside the picture, nor a sign floating over a place (that was tried
and dropped: docs/framework/rebuild.md, section 3). It stands on the ground, the way a game puts its quests in the
world: by the door of every place that holds questions or challenges there is a small paved square, with a board
for the questions asked there (a light for each), a standing bench for each challenge played there (its screen lit
while it waits, green once done) and a lantern for each question someone added under one of them, where that
question is. Each is named only when you come near; from far out they fold into the count on the place's name.
Tapping one does what tapping does everywhere: the board opens the place's questions in the card, a bench plays its
challenge in the card, a lantern opens its question. Questions nobody has a place for yet stand on the sandbank of
what is not yet, beside a stake for every question the lab cannot let anyone try yet.
The lab said to be broken stands there too: a report made with *Break it* (⚑) is a striped barrier with an amber lamp
at the square of the place where it was seen (a page with no place on the island, such as a world or the record, at
the Lab's), until a fix names it. It is not part of any plan; tapping it goes back to where it was seen, with what was
reported there open.

What is open pulls, and the island shows where. The pull is read from the traces alone (src/engines/ledger.js,
`frontier`): a piece whose designs were all broken calls loudest, a question nobody has worked on calls louder than
one with work under it, and so on. Figures set out from the Lab for each open thing, more of them the louder it
calls, stay there a while and come back. People walk the roads; agents (AI) fly straight over from the open port
where they dock. They come in the shares the record shows of who has made what (the lab's own examples left out), so
an island whose record is all agents shows only drones until people add to it. They are the pull made visible, never
anyone in particular, and the place where something waits is the place they gather.

## The islands across the sea

The world around the island is many islands, each one kind of place a chip depends on, in an arc beyond the north
shore so you see them on the horizon: the phone makers' town and the car works (where chips are used), the machine
makers and the materials works (where what a factory needs comes from), the power island (where a data centre's
electricity comes from), and the sandbank (what is not here yet). What joins them is drawn and moving: lanes on the
sea with a ship of its own kind on each (container ship, car carrier, heavy-lift ship with a machine in crates, gas
carrier), a power cable from the wind and the sun to the data centre and a data cable from the Lab's open port, each
a line of moving light under the water, and a plane, since finished chips are small and dear and mostly fly. Sand,
gases and machines come ashore at a jetty by the quarry; everything else at the port. Going closer at the machine or the materials island
follows what they make across the world map, and going out of it comes back to that island.

## The world is the interface

The card beside the picture was the problem: words in a window, a few questions in a list, the picture to look at.
Three things replace it on the island, each learned from games rather than from documents.

- **One card, one home per mode (#433).** A place or a part tapped on the island opens the same card as along or an
  address does, in the same spot: in Look the caption at the bottom left of the picture, as a level's is in every view
  (what it is in one line, your chip's dials where they are decided, the way closer, Read more, what there is to do
  with how many, the places around with the next round the loop first), with the camera framing the place in the room
  right of it. Read more, Do and Ask move the card to the side panel at the right. On a phone it is the sheet at the
  foot, whatever the way in. (Until 27 November 2026 a tap was answered by a small inspector beside the place, and
  along by the full card at the right.)
- **Lenses.** The same island seen for one thing at a time: heat, flow, failure, time. The world drains to grey and
  what the lens is about rises out of it, a column of light over each place as tall as that place has of it (relative,
  never a figure without a source). Each lens says in one line what it shows and opens onto the question it belongs
  to, one at a time; seen through a lens, a place's card offers that question where it is asked there; while the card is a
  caption the lens bar stands as a row under the way out, clear of it. What if?
  lends the island its own lens while it is open and gives yours back when it closes; the lens bar always shows the
  lens that is on, and what grows while a lens is on drains with the rest.
- **Carry your chip.** Your chip on the island can be picked up (or the pin with its name pressed, by mouse or by
  finger) and carried to any place. The place reacts: the chip goes in, and its card says what that place would do
  with it, with the way to try it. The pin tapped without moving opens its place, like any other name; a touch the
  browser cancels carries nothing.

## Change it in place

Your chip's settings are dials at the places that decide them: its clock and its size at the studio, its switch
generation and how full the factory runs at the factory, where its memory sits and how often each number is reused at
the data centre (src/engines/chip.js, the same model every challenge uses). Turning one is seen where it shows: the
camera pulls back, a light travels from the place you changed to the places it reaches and rings out there, the lens
that shows it comes on (a faster clock: failure, so the test house's column rises; a fuller factory: time, and the
trucks round the loop slow down), and the numbers that moved are said in one line beside the dial.

## An open world

No one way on. Exploring is not a tour: a place's card offers what stands around it on the island, nearest first,
with the next stage of a chip's life as one way among them (→ still takes it), and no card counts steps. Inside, the same: the dive, the line, the studio's bench and the data centre's flight end
their card with the ways around the level, the levels on either side (up and down in a dive, earlier and later along
the work) and the same level seen at other stages of a chip's life (as designed, as made, in use), all in one row,
none of them "next". Everything
that moves can be tapped and followed, as in an open-world game: a ship (what it carries, from where to where), the
plane, a truck on the loop, a figure walking to what is open (which open thing pulls it; never who). The camera keeps
it in the middle until you drag; its card offers the way to where it is going. Attention moves: when a challenge is
won or an entry is added, the pull changes, and the figures already out turn from where they are toward the new
calls instead of starting again.

## The plan

1. **The factory, opened in place** (this change): the fab's shell lifts away as you come close; inside, six tools
   in their bays along an aisle, carriers moving on the overhead rail between them, each tool selectable, named,
   and described in the card with its questions and challenges; zooming into a tool goes into the line at that
   step. The card loses its "Go inside" button everywhere; zoom does it.
2. The design studio and the test house opened the same way (done: the studio's upper floor lifts away from a
   ground floor where the job is written, described, checked, turned into gates and laid out, with the mask house as
   its last part; the test house shows its probers, the needles and the wafer map; the port's packing hall on the
   quay shows the saw, the bonder, the lid press, the last test and the packed boxes; the data centre's nearer hall
   shows its rows of racks and a server pulled out onto a cart, and `#/place/datacentre` is now the place on the
   island, like every other, while its flight is entered at a level, `#/place/datacentre/2`).
3. The hand-off from a part into the view inside made one move (first pass done: the camera dives at the part, and
   the view inside opens from that point on the screen, as through a portal; going out, it closes back into the
   place). The line now starts high above the machine the camera dived at and comes down to it, so the dive
   continues instead of starting again. The factory's bays hold the line's own machines (machineModel in
   src/app/journey3d.js), so the machine you dive into is the one you were looking at; the test house holds the
   line's prober station and the port's hall its packaging station, their parts picked by the station's own named
   boxes; and the machines work while you watch (plasma, beams, sprays, the polisher's head, the prober stepping
   and its wafer map filling; the robots hand a wafer from port to airlock to chamber and back, on each machine's own
   round). The studio and the data centre, which have no machine in the line to borrow, are furnished in the same
   grown-up way: people at desks with two screens each, showing the work in shapes (code, waveforms, gates, the
   layout's two metals; never words, which are HTML over the scene); racks whose fronts are their servers, lights
   blinking, a cold aisle closed in glass, cable trays and cooling units; a server pulled out with its board, chip,
   memory and heat sink.
4. The first page as a surface to play (first pass done): the questions and challenges stay, folding into a
   button in the corner while you explore and opening again from it; a place pointed at says in one line what it is;
   a minimap keeps the whole island in view, with what the camera sees, and takes you anywhere on it.
