/* One way through, at implant: two doped sides meet, and the junction between them holds current back one way and
   lets it through the other (src/v2/labs/junction.js, src/engines/dope.js). It stands at the implant level, where the
   doping is done (the made side's atom, src/data/weave.js MADE), right after the implant lab's two challenges. */
export default {
  name: 'junction', css: true,
  challenges: [
    { id: 'diode', step: 'make', place: 'fab', at: 'implant', kind: 'junction', grows: 'fab-diode', opens: 'make.implant', exp: 'make-impure', rung: 'atom', lens: 'physics' }
  ]
};
