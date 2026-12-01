/* The authored part of the sixteen discussion threads (#663): for each core question, the short form of its title, its
   branches (the sub-questions on its map: the card's own controls first, where it has them, then the rest) with two or
   three more questions under each, and one thing to try and one to notice on its card. Everything else in a thread is
   read from the lab's own words and data by make.mjs (why it matters, the related questions, the field's open threads,
   the addresses). Questions only: nothing here answers a core question. Written by Claude Opus 5.5 in the nightly build
   of 1 December 2026, for the owner's review; the twice-monthly review adds the best questions behind the question as
   new branches (README.md). */
export const BRANCHES = {
  emerge: {
    short: 'when do parts do what none can alone?',
    branches: [
      { name: 'Scale', q: 'How many parts does it take before the whole does something new?', more: [
        'Is there a size below which nothing new can appear, whatever the parts are?',
        'Does a bigger whole make the step sharper, or only move it?',
        'When a system grows and gains an ability, how would you tell size from everything that grew with it?'] },
      { name: 'Organization', q: 'Does it matter how the parts are joined, or only how many joins there are?', more: [
        'Can the same parts, joined in a different pattern, give a different whole?',
        'Who or what sets the pattern: a designer, chance, or the parts themselves?',
        'Is a regular grid more or less likely to give something new than a tangle?'] },
      { name: 'Exchange', q: 'How much must the parts tell each other before the whole can act as one?', more: [
        'Is there a share of links below which nothing crosses the whole, and is it the same for every kind of part?',
        'Does it matter what the parts exchange, or only how often?',
        'What does each exchange cost, and does that cost decide what can appear?'] },
      { name: 'Feedback', q: 'What changes when what the parts do comes back to them?', more: [
        'Two gates in a loop remember; one gate cannot. What else does a loop make possible?',
        'When does feedback steady a whole, and when does it make it run away?',
        'Can a whole learn without feedback of any kind?'] }
    ],
    try: 'On the card, keep the field the same size and move the share of links slowly. Then do it again with a field twice as big.',
    notice: 'Where a way across first appears, and how sudden that step looks, for a small field and a big one.'
  },
  perfect: {
    short: 'why does a perfect design fail in the real world?',
    branches: [
      { name: 'The clock you ask for', q: 'How much faster can a design ask for than the slowest copy can give?', more: [
        'Who decides how much margin a design keeps, and what does each step of margin cost?',
        'Is it better to sort copies by speed afterwards, or to design for the slowest?'] },
      { name: 'Copies that differ', q: 'If no two copies of a chip are the same, what does it mean to make one design?', more: [
        'Which differences between copies matter, and which can be ignored?',
        'Could a design be made that expects every copy to be different?'] },
      { name: 'The world it meets', q: 'Which parts of the real world does a design leave out: heat, rays from space, age, the package around it?', more: [
        'How would you know what a design forgot before the chip is made?',
        'Is a fault a mistake in the design, or a part of the world nobody drew?'] },
      { name: 'What a test can see', q: 'If a chip passes every test, what has been shown, and what has not?', more: [
        'Can a test ever find a fault that only appears years later?',
        'How many copies must be tested before you can say something about all of them?'] }
    ],
    try: 'On the card, ask for a faster clock, step by step, and watch how many copies still work.',
    notice: 'Where the first copies start to fail, while the design itself has not changed at all.'
  },
  dig: {
    short: 'where does the digital world end?',
    branches: [
      { name: 'The gap between 0 and 1', q: 'How far apart must a 0 and a 1 be kept for everyone to agree which is which?', more: [
        'What does each step of extra distance cost in energy and speed?',
        'Who chose where the line between 0 and 1 falls, and could it be chosen again?'] },
      { name: 'Noise', q: 'How much noise can a signal carry before the agreement breaks?', more: [
        'Where does the noise come from: heat, neighbours, the supply, the world outside?',
        'Is noise always the enemy, or can a circuit use it?'] },
      { name: 'Senses', q: 'Where does a measurement of the world become a number?', more: [
        'What is lost at the moment a sense turns a signal into bits?',
        'Could a system act on the world before the signal is ever a number?'] },
      { name: 'Good enough', q: 'Which answers must be exact, and which could be a little wrong?', more: [
        'How would you decide, for one job, how wrong is still right?',
        'Who should be asked before an answer is allowed to be a little wrong?'] }
    ],
    try: 'On the card, bring the 0 and the 1 closer together, a little at a time.',
    notice: 'When the first wrong bit appears, and whether it comes gradually or all at once.'
  },
  vn: {
    short: 'how can a whole be more reliable than its parts?',
    branches: [
      { name: 'Copies that vote', q: 'How many copies of a part must vote before the whole can be trusted?', more: [
        'Does adding more voters always help, or is there a point where it stops?',
        'Who checks the one that counts the votes?'] },
      { name: 'How often a part is wrong', q: 'How bad can each part be before no amount of voting helps?', more: [
        'Is there a line, and what happens to the whole as a part crosses it?',
        'Is it cheaper to make one good part or many poor ones?'] },
      { name: 'Failing together', q: 'What if the parts are wrong in the same way at the same time?', more: [
        'How would you know whether two parts can fail for the same reason?',
        'When the parts are AI agents trained alike, do they vote, or echo?'] },
      { name: 'Graceful failure', q: 'Should a whole that loses a part stop, or carry on a little worse?', more: [
        'How does a brain keep working while its cells die?',
        'Who decides how much worse is still good enough?'] }
    ],
    try: 'On the card, make each part a little less reliable, then add copies that vote.',
    notice: 'Where more copies stop helping, and what happens to the whole on either side of that point.'
  },
  sutton: {
    short: 'why does more computing keep beating cleverness?',
    branches: [
      { name: 'Computing given to the search', q: 'How much computing must a plain search get before it beats a clever design?', more: [
        'Is the crossing point the same for every problem?',
        'What happens to the clever design when it is given the same computing?'] },
      { name: 'What cleverness is for', q: 'If search wins, what is left for human insight to do?', more: [
        'Is choosing what to search for itself a kind of cleverness?',
        'Does the clever idea vanish, or move into the search?'] },
      { name: 'When computing stops getting cheaper', q: 'What happens to the bet on scale if computing stops getting cheaper?', more: [
        'Which ideas lost only because they fit today\'s chips badly?',
        'Would a slower decade bring cleverness back?'] },
      { name: 'Understanding', q: 'Does it matter that the search never learns why its answer works?', more: [
        'Can a person check a design they cannot follow?',
        'Is an answer nobody understands finished?'] }
    ],
    try: 'On the card, give the search more computing, step by step.',
    notice: 'When the search first passes the design made by hand, and what its circuit looks like then.'
  },
  moore: {
    short: 'what will be the next Moore\'s law?',
    branches: [
      { name: 'The year', q: 'What did one steady doubling let people plan, and what do they plan on now?', more: [
        'Was the doubling a law of nature, a promise, or a plan that made itself true?',
        'When did it start to slow, and how would you tell?'] },
      { name: 'Your line', q: 'If you drew the next line, what would it count?', more: [
        'Switches, energy per answer, cost, or something nobody measures yet?',
        'Who would have to agree for a new line to become a law?'] },
      { name: 'Up, not smaller', q: 'When parts cannot get smaller, is stacking them the same kind of progress?', more: [
        'What does a stack gain, and what does it trap?',
        'Does going up make chips cheaper, or only faster?'] },
      { name: 'Who can afford it', q: 'If every new generation costs more to make, who will still make chips?', more: [
        'What happens to a field when only a few can build its newest tools?',
        'Could an open design change who takes part?'] }
    ],
    try: 'On the card, move to the years after 2021 and draw your own line for what comes next.',
    notice: 'How far your line leaves the old doubling, and what you had to believe to draw it.'
  },
  line: {
    short: 'fixed structure or fluid adaptation?',
    branches: [
      { name: 'Where the line falls', q: 'How much of a machine should be fixed in silicon, and how much left to change?', more: [
        'What does the fixed part give that the fluid part cannot?',
        'Who decides where the line falls, and when?'] },
      { name: 'The work moves on', q: 'What happens to a fixed chip when the work it was built for changes?', more: [
        'How fast does the work change, compared with how fast a chip is made?',
        'Can you tell, when you design a chip, which parts of the work will last?'] },
      { name: 'Special or general', q: 'One chip for everything, or one chip for each job?', more: [
        'What does a general chip pay for being ready for anything?',
        'When does a special chip pay back what it cost to make?'] },
      { name: 'Reshaping', q: 'Could hardware reshape itself as fast as the ideas it runs?', more: [
        'What would a chip have to give up to change its own wiring?',
        'Is software already that reshaping, or something else?'] }
    ],
    try: 'On the card, move the line between fixed and fluid, then let the work move on since the chip was designed.',
    notice: 'Which side wins while the work stays the same, and when that changes.'
  },
  trust: {
    short: 'what can trust rest on when nobody can check?',
    branches: [
      { name: 'Too big to test', q: 'How wide must a design get before no test can try every case?', more: [
        'What does a test of a few cases say about the rest?',
        'Is a proof the same kind of trust as a test, or a different one?'] },
      { name: 'Proof', q: 'What can a proof show about a chip, and what does the proof itself rest on?', more: [
        'Who checks the tool that checks the proof?',
        'Does a proof of the design say anything about each copy that is made?'] },
      { name: 'Open records', q: 'Would open records of how a chip was designed and made be enough to trust it?', more: [
        'What would a record have to hold for a stranger to rely on it?',
        'Can you trust a chip you did not make, even after reading every line?'] },
      { name: 'AI that designs and checks', q: 'What does trust rest on when an AI wrote the design and another AI checked it?', more: [
        'Is a checker you cannot follow better than no checker?',
        'What would two AIs have to differ in for their agreement to mean something?'] }
    ],
    try: 'On the card, make the numbers wider, one step at a time.',
    notice: 'How quickly the cases a test would need to try outgrow any test you could run.'
  },
  physics: {
    short: 'fight physics, or let it compute?',
    branches: [
      { name: 'Heat as noise', q: 'How much does it cost to keep logic exact against the noise of heat?', more: [
        'Where does that cost show: the voltage, the size, the speed?',
        'What would a computer look like that stopped paying it?'] },
      { name: 'Matter settling a sum', q: 'Which sums can a piece of matter settle by itself?', more: [
        'What does such a sum give up in exchange for being cheap?',
        'How would you check an answer that comes out a little different each time?'] },
      { name: 'Atoms out of place', q: 'When a few atoms change how a switch behaves, can any two switches be the same?', more: [
        'Is the difference between switches a fault to fight or a resource to use?',
        'What would a design look like that expected no two switches to match?'] },
      { name: 'Exact or close', q: 'Which answers need exact logic, and which could be close?', more: [
        'Who decides how close is close enough for one job?',
        'Could one chip hold both kinds, side by side?'] }
    ],
    try: 'On the card, turn up the heat, as noise on every signal.',
    notice: 'What the exact logic has to do to stay exact, and what the physical answer does instead.'
  },
  eff: {
    short: 'when does greater efficiency cut what we use, and when does it fuel more?',
    branches: [
      { name: 'How eagerly the world asks', q: 'When answers get cheaper, how much more does the world ask?', more: [
        'Can that eagerness be measured before it happens?',
        'Does it stay the same as answers keep getting cheaper, or wear off?'] },
      { name: 'What each answer costs', q: 'Where does the energy of one answer go?', more: [
        'How much of it is moving data, and how much is the sum itself?',
        'Which part of that cost is falling fastest?'] },
      { name: 'Who uses the saving', q: 'When a chip saves energy, who decides what the saving is spent on?', more: [
        'Is a cheaper answer a reason to ask a bigger question?',
        'Could a saving be kept as a saving?'] },
      { name: 'A building and its power plant', q: 'What does it mean that a building full of chips now needs its own power station?', more: [
        'What would have to change for that building to need less?',
        'Is that a limit, or a price someone is willing to pay?'] }
    ],
    try: 'On the card, make each answer cheaper, then change how eagerly the world asks.',
    notice: 'Which way the total turns as each answer gets cheaper, and where it changes direction.'
  },
  nat: {
    short: 'what, if anything, lies beyond computation?',
    branches: [
      { name: 'The rule', q: 'How simple can a rule be and still compute anything?', more: [
        'What does a rule of eight bits have in common with a chip?',
        'Can you tell by looking at a rule whether it computes?'] },
      { name: 'Nature computing', q: 'When dominoes, water, DNA or light compute, what makes it computing?', more: [
        'Is a seashell\'s pattern a computation, or only looks like one?',
        'Does something have to be built to compute, or can it be found?'] },
      { name: 'Hard problems', q: 'For a problem whose work doubles with every item, is any kind of matter enough?', more: [
        'Does a new kind of computer change what is hard, or only how fast?',
        'Are there questions no rule could ever settle?'] },
      { name: 'Copying nature', q: 'Can a computer copy nature exactly, or only follow it?', more: [
        'What would be lost in a copy that follows every rule?',
        'Is nature itself a computer, or something a computer describes?'] }
    ],
    try: 'On the card, change the rule one bit at a time.',
    notice: 'Which rules die out, which repeat, and which keep making something new.'
  },
  geo: {
    short: 'is the ceiling of intelligence a geometry problem?',
    branches: [
      { name: 'How far apart', q: 'How close must parts be to work together, and how far apart to stay cool?', more: [
        'What does each step closer gain in speed, and cost in heat?',
        'Is there a distance that suits both, or only a trade?'] },
      { name: 'How many parts', q: 'What happens to the trade as the number of parts grows?', more: [
        'Does a bigger whole need a different shape, or the same shape bigger?',
        'Why must most of a chip go dark at once?'] },
      { name: 'The cost of a trip', q: 'Why does fetching a number cost more than using it?', more: [
        'Should the work move to the data, or the data to the work?',
        'What would a machine look like where no number travels far?'] },
      { name: 'Shape', q: 'Is there a shape that escapes the trade, or does every shape only move it?', more: [
        'What does stacking upward gain, and what does it trap?',
        'How does a brain, folded in a skull, settle it?'] }
    ],
    try: 'On the card, pack the parts closer, then add more of them.',
    notice: 'Where speed is won and where the heat starts to rule, and how the two move as the parts multiply.'
  },
  copy: {
    short: 'must a machine give up copying to think like a brain?',
    branches: [
      { name: 'Where the mind is kept', q: 'Is a mind kept in a program that runs on parts, or in the parts themselves?', more: [
        'What changes when memory and the work it does are the same thing?',
        'If the parts are the mind, can it be moved?'] },
      { name: 'The cost of running', q: 'What does a brain do on about the power of a light bulb that a chip does not?', more: [
        'How much of a chip\'s energy goes on moving what it knows?',
        'Is the brain\'s low power tied to its being a one-off?'] },
      { name: 'Copying', q: 'What is gained by a mind that can be copied perfectly?', more: [
        'What is lost if a learning chip becomes a one-off?',
        'Would a copy of a one-off mind still be the same mind?'] },
      { name: 'Sloppy parts', q: 'How does a brain think so well with slow, sloppy parts?', more: [
        'Could a chip use its own sloppiness as a brain does?',
        'Which of a brain\'s habits could silicon borrow without losing the copy?'] }
    ],
    try: 'On the card, move where the mind is kept, from a program towards the parts.',
    notice: 'What each step gains in running cost, and what it does to the copy.'
  },
  human: {
    short: 'what can only humans bring?',
    branches: [
      { name: 'Designs the machine makes', q: 'When a machine makes a thousand good designs, what is scarce?', more: [
        'What do you choose by when every design passes every check?',
        'Is choosing a skill that can be learned, or a taste that must be grown?'] },
      { name: 'Together', q: 'Would many people choose better than one?', more: [
        'How should many people choose without a vote that hides the minority?',
        'What do people bring together that none brings alone?'] },
      { name: 'Who can take part', q: 'When tools spread to everyone, who can now make chips who could not before?', more: [
        'Can someone who never enters a factory design a chip?',
        'What still stands between a person and a chip of their own?'] },
      { name: 'What the world depends on', q: 'Who decides what the whole world comes to depend on?', more: [
        'Should the world rely on one maker of the printing machine, or one town\'s rock?',
        'What could people do together to make that dependence a choice?'] }
    ],
    try: 'On the card, let the machine make designs, then keep the one you would choose.',
    notice: 'What made you pick it when the checks had nothing more to say.'
  },
  body: {
    short: 'how much of intelligence is the body and the world?',
    branches: [
      { name: 'Where the work is done', q: 'Should the seeing be done in the sense, or in the processor behind it?', more: [
        'What does each choice cost in energy and in the wire between them?',
        'What is lost when a sense decides early what to keep?'] },
      { name: 'Materials', q: 'When a body\'s shape or material does part of a task, who did the work?', more: [
        'Is a spring that steadies a leg computing?',
        'Could a chip be designed around the body it sits in?'] },
      { name: 'The world as a model', q: 'Does a machine need a model of the world, or can it use the world itself?', more: [
        'Why is walking harder for a computer than chess?',
        'What would a machine learn from pushing against things that it could not learn from reading?'] },
      { name: 'Copying a body\'s mind', q: 'If part of what a machine knows lives in its body, what is copied when its program is?', more: [
        'Would a copied program in another body be the same machine?',
        'How much of a skill is in the hand that does it?'] }
    ],
    try: 'On the card, move where the work is done, from the processor towards the sensor.',
    notice: 'What crosses the wire each frame, and when the hand is first seen, as the work moves.'
  },
  time: {
    short: 'how do timescales shape what a system can become?',
    branches: [
      { name: 'How fast the world changes', q: 'When the world changes faster than a chip is made, what should be fixed in silicon?', more: [
        'What should be learned instead, and what fetched again each time?',
        'How would you measure how fast a chip\'s world changes?'] },
      { name: 'Memory', q: 'How often must a thing be used to be worth keeping close?', more: [
        'Does the answer change as memory gets cheaper?',
        'What does forgetting cost a system, and what does it save?'] },
      { name: 'Learning', q: 'How long may a system take to learn, if its world keeps changing?', more: [
        'Is a model trained once a fixed part, like silicon?',
        'What should a system keep from what it learned before?'] },
      { name: 'Ageing', q: 'What does time do to a chip that passed every test?', more: [
        'Could heat or rest repair what time wore out?',
        'Must computing cost energy, or could it cost only time?'] }
    ],
    try: 'On the card, change how long the world takes to change.',
    notice: 'Which pace decides what is best to fix, to learn or to fetch, and where that changes.'
  }
};
