/* Think before the data moves (#568): a phone's camera kept on to wake it for a face, sending every pixel to the
   processor, only what changed, or one answer from a small network beside the pixels (src/v2/labs/sensor.js,
   src/engines/sensor.js); at the phone, by its camera, under Body and world: the senses doing part of the work */
export default {
  name: 'sensor', css: true,
  challenges: [
    { id: 'sensor', step: 'use', place: 'phones', at: 'phone', kind: 'sensor', grows: 'phone-sensor', opens: 'scale.phoneboard', exp: 'life-watts', rung: 'machine', lens: 'body' }
  ]
};
