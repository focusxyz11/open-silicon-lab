/* Long enough to get good (#731, a prototype on the branch claude/proto-731, docs/prototypes/731/): the world's model,
   src/engines/world.js, asks whether a new kind of computer can survive long enough to get good, and shows what it
   says if its guesses hold: a fan of 100 seeded histories and the loop that drives them (src/v2/labs/world.js). At the
   Lab, where new architectures are grown */
export default {
  name: 'world', css: true,
  challenges: [
    { id: 'world', step: 'design', place: 'lab', kind: 'world', grows: 'lab-world', opens: 'divide.chip', exp: 'divide-general' }
  ]
};
