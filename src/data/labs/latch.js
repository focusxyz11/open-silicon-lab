/* Two gates that remember (#568): two NOR gates wired into each other's inputs keep what was pressed last, and forget
   once the loop is cut (src/v2/labs/latch.js, src/engines/latch.js); at the gate, under Emergence: the memory belongs
   to the loop, never to either gate */
export default {
  name: 'latch', css: true,
  challenges: [
    { id: 'latch', step: 'use', place: 'datacentre', at: 'gate', kind: 'latch', grows: 'way-latch', opens: 'think.gate', growAt: 'lab', exp: 'strange-gate', rung: 'gate', lens: 'emerge' }
  ]
};
