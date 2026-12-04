/* Spins that remember (#803; built as the prototype on claude/proto-803 was, 3 December 2026, docs/prototypes/803/): coupled spins that
   settle store memories and recall them, the bottom of the stack where AI-native and physics-native meet. The model is
   src/engines/settle.js (Hopfield spins on src/engines/together.js); the picture is src/v2/labs/settle.js. At the
   atom, with the other strange ways to compute, grown at the Lab */
export default {
  name: 'settle', css: true,
  challenges: [
    { id: 'settle', step: 'use', place: 'datacentre', at: 'atom', kind: 'settle', grows: 'way-settle', opens: 'strange.atom', growAt: 'lab', exp: 'strange-atom', rung: 'atom', lens: 'physics' }
  ]
};
