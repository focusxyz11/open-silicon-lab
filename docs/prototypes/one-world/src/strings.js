/* Every word on screen, in one object. The questions and what they say on a rung are the lab's own words, read from
   src/i18n/en/ (core.json frame.q.*, atlas.json field.* and home.q.*, stack.json sk.here.*), so nothing is written twice. */
import CORE from '../../../../src/i18n/en/core.json';
import ATLAS from '../../../../src/i18n/en/atlas.json';
import STACK from '../../../../src/i18n/en/stack.json';

const LAB = Object.assign({}, CORE, ATLAS, STACK);
export const lab = (k, args) => String(LAB[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => (args && args[n] != null ? args[n] : ''));

export const STR = {
  title: 'One square, one wreck',
  sub: 'a prototype of one world',
  rung: { atom: 'Matter', switch: 'Switch', gate: 'Gate', block: 'Block', chip: 'Chip', machine: 'Machine', mind: 'Mind' },
  stage: { design: 'As designed', make: 'As made', use: 'In use' },
  stageShort: { design: 'drawn', make: 'made', use: 'lit' },
  /* a face a rung does not have, and why (src/data/path.js FACE_OF none) */
  none: {
    chosen: 'Matter is chosen, not drawn.',
    outside: 'Chips are joined into machines outside the studio.',
    assembled: 'The line ends at the package. Machines are put together after it.',
    trained: 'A mind is trained on the machine, not drawn or printed.'
  },
  wall: { kicker: 'The wall · 2026', count: '336 billion switches', line: 'One square of silicon. Fifty years of doubling stopped being easy here.' },
  hold: 'Hold',
  holdHint: ['Press and hold to carry it', 'into your stack, or scroll.'],
  fid: { figures: 'real numbers', computed: 'computed', idea: 'an idea drawn' },
  fidWhy: {
    figures: 'Drawn to a sourced figure: {src}.',
    computed: 'The lab’s switch engine computes this as you move.',
    idea: 'The path model’s round numbers: the direction is right, the size is a sketch.'
  },
  horizon: 'Model horizon',
  horizonWhy: 'Below: the switch engine computes. Above: the path model, an idea drawn.',
  f: {
    gap: 'gap', vmin: 'lowest clean voltage', you: 'your voltage', swing: 'swing', today: 'today',
    delay: 'delay', energy: 'energy', wrong: 'copies wrong', add: 'an add', sums: 'sums wrong',
    clock: 'clock', instrWrong: 'instructions wrong', yield: 'whole dies',
    ips: 'instructions a second', moving: 'moving numbers', heat: 'heat', pace: 'its pace, to shed heat',
    right: 'right', aps: 'answers a second', perAnswer: 'energy an answer'
  },
  panel: {
    gap: 'The gap electrons must cross',
    iv: 'Current as the voltage rises',
    spreadDesign: 'On paper: every copy the same',
    spread: 'The copies, as printed',
    heat: 'Heat it makes · what a cold plate takes',
    beat: 'Its heartbeat: answers, and how often right'
  },
  dial: {
    V: 'Your voltage',
    care: 'The print’s care',
    careOpts: ['hurried', 'today’s', 'careful'],
    limit: 'a guess · springs back',
    whatIf: 'what if',
    whatIfNote: 'A what-if on a guess. It never enters your chip.',
    pin: 'Measured. It does not move.'
  },
  diff: { up: 'up', down: 'down' },
  card: { put: 'Put it down', rests: 'What this rests on', here: 'Here, on your stack' },
  say: {
    wall: 'Hold the square to carry it into your stack.',
    ladder: 'Your machine, rung by rung, each made of the one below. The mind at the top beats with its answers.',
    lower: 'Less voltage, less energy at every gate. Watch the beat at the top.',
    near: 'Near the lowest clean voltage, the copies of your gate start to disagree.',
    wreck: 'The mind forgets. The break started at the gate. Turn along to see the gate as made.',
    made: 'As made: every copy is printed a little differently. Change the print’s care, then turn back to in use.',
    design: 'As designed: on paper every copy is the same, so nothing fails.',
    hot: 'Too hot: the machine slows down to shed its heat.',
    whatIf: 'You are dragging a guess. The machine you built has not changed.'
  },
  tools: { reset: 'The lab’s example', sound: 'Sound', captions: 'Words', theme: 'Day or night' },
  slow: 'runs at {p}% to shed its heat',
  movedMost: 'moved most'
};
