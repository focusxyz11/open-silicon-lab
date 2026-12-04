/* Serving a language model (src/v2/labs/serve.js, src/engines/aiserve.js): quantization, energy per token, prefill
   against decode, and the network that ties a cluster of GPUs together */
export default {
  name: 'serve', css: true,
  challenges: [
    { id: 'quantize', step: 'use', place: 'datacentre', at: 'chip', kind: 'quantize', grows: 'dc-quant', opens: 'think.chip', exp: 'think-where', rung: 'chip', lens: 'eff' },
    { id: 'token-energy', step: 'use', place: 'datacentre', at: 'rack', kind: 'tokenenergy', grows: 'dc-token', opens: 'divide.rack', exp: 'divide-one', rung: 'machine', lens: 'eff' },
    { id: 'prefill', step: 'use', place: 'datacentre', at: 'chip', kind: 'prefill', grows: 'dc-prefill', opens: 'think.board', exp: 'think-adding', rung: 'chip', lens: 'geo' },
    { id: 'cluster', step: 'use', place: 'datacentre', at: 'building', kind: 'cluster', grows: 'dc-net', opens: 'divide.building', exp: 'divide-one', rung: 'machine', lens: 'geo' }
  ]
};
