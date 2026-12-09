/* The dark silicon budget (#1160, src/v2/labs/darkbudget.js, src/engines/dark.js #1163): a die holds more blocks than its
   power budget can light at once; place blocks, light them, and see whose layout wins a camera, a language model and a
   sensor. At the data centre's chip, beside the chip's other labs; it opens why chips became sets of specialised blocks */
export default {
  name: 'darkbudget', css: true,
  challenges: [
    { id: 'dark-budget', step: 'use', place: 'datacentre', at: 'chip', kind: 'dark', grows: 'dc-dark', opens: 'divide.chip', exp: 'divide-general', rung: 'chip', lens: 'eff' }
  ]
};
