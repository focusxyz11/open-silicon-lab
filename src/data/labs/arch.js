/* Grow an architecture that does not exist yet, at the Lab (src/v2/labs/arch.js, src/engines/arch.js): the third scale
   of Invent (docs/MACHINES.md), after a new switch and a machine for one need. Win one need, then spread to three; and
   bring a machine that lost back to life (archgrave, #1159: the graveyard of machines, played in Your stack's Do,
   src/v2/stack/graves.js) */
export default {
  name: 'arch', css: true,
  challenges: [
    { id: 'archniche', step: 'design', place: 'lab', kind: 'arch', grows: 'lab-grow', opens: 'divide.chip', exp: 'divide-general', turn: 'worse', lens: 'line' },
    { id: 'archspread', step: 'design', place: 'lab', kind: 'arch', grows: 'lab-spread', opens: 'strange.gate', exp: 'strange-gate', turn: 'worse', lens: 'moore' },
    { id: 'archgrave', step: 'design', place: 'lab', kind: 'arch', grows: 'lab-grave', opens: 'divide.chip', exp: 'divide-general', turn: 'worse', lens: 'line' }
  ]
};
