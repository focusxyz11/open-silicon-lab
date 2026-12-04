/* A reliable whole from flaky parts, at the studio's gates (src/v2/labs/vote.js) */
export default {
  name: 'vote', css: true,
  challenges: [
    { id: 'flaky', step: 'design', place: 'studio', at: 'gates', kind: 'redund', grows: 'studio-vote', opens: 'fail.gates', exp: 'life-damage', rung: 'gate', lens: 'vn' },
    /* gates that vote (#802; built as the prototype on claude/proto-802 was, 3 December 2026, docs/prototypes/802/): a chain of 50 noisy
       gates copied into bundles restored by noisy voters, src/engines/vote.js, with von Neumann's threshold */
    { id: 'chain', step: 'design', place: 'studio', at: 'gates', kind: 'vchain', grows: 'studio-chain', opens: 'fail.gates', exp: 'life-damage', rung: 'gate', lens: 'vn' }
  ]
};
