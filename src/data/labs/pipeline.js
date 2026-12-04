/* The pipeline and its stalls (#676): six instructions through the textbook five stages, the bubbles a waiting
   instruction leaves, and the clock and power they cost (src/v2/labs/pipeline.js, schedule and power in
   src/engines/clockpower.js); at the studio's job, the chip as it is designed, where depth, clock and power are decided */
export default {
  name: 'pipeline', css: true,
  challenges: [
    { id: 'pipeline', step: 'design', place: 'studio', at: 'need', kind: 'pipeline', grows: 'studio-pipeline', opens: 'think.logic', exp: 'idea-two-ways', rung: 'chip', lens: 'line' }
  ]
};
