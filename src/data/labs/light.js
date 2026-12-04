/* Multiply as it travels: light at the chip's links (src/v2/labs/light.js, src/engines/paradigms.js): new matter for
   machines' blocks too (src/data/inventions.js light); then a table of weights in one pass, a mesh of interferometers
   (kind 'lightmesh', src/engines/mesh.js, #827) */
export default {
  name: 'light', css: true,
  challenges: [
    { id: 'light', step: 'use', place: 'datacentre', at: 'chip', kind: 'light', grows: 'way-light', opens: 'strange.chip', growAt: 'lab', exp: 'strange-material', rung: 'chip', lens: 'physics' },
    { id: 'light-mesh', step: 'use', place: 'datacentre', at: 'chip', kind: 'lightmesh', grows: 'way-light-mesh', opens: 'scale.chip', growAt: 'lab', exp: 'strange-material', rung: 'chip', lens: 'physics' }
  ]
};
