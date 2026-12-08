/* Machines' goals and the needs' challenges (said in full in src/data/blocks.js, which says them again), apart from
   the blocks so the first page's loop counts each need's challenge without them (#1056) */
export const GOALS = {
  hearing: [{ id: 'least' }, { id: 'week', days: 7 }],
  wildfire: [{ id: 'least' }, { id: 'week', days: 7 }],
  rover: [{ id: 'least' }, { id: 'exact', exact: ['nav'] }],
  radio: [{ id: 'least' }, { id: 'week', days: 7 }],
  outbreak: [{ id: 'least' }, { id: 'week', days: 7 }]
};
export const NEED_CHALLENGES = [['hearing', 'divide.need', 'divide-need', 'line'], ['wildfire', 'life.block', 'life-event', 'time'], ['rover', 'fail.gate', 'fail-margin', 'vn'], ['radio', 'idea.need', 'idea-job', 'time'], ['outbreak', 'make.clean', 'make-months', 'time']]
  .map(([m, opens, exp, lens]) => ({ id: 'machine-' + m, step: 'design', place: 'lab', kind: 'machine', machine: m, grows: 'lab-' + m, opens, exp, turn: 'niche', lens }));
export const needWon = (n, won) => !!GOALS[n] && GOALS[n].every(g => !!won && !!won[n + '.' + g.id]);
