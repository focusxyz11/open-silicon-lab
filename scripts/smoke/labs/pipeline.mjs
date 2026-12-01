/* the labs section's check of the lab pipeline (src/data/labs/pipeline.js): its challenge played to its win on the labs'
   flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves). Each poll turns on forwarding and
   reordering where they are off, and sets a clock that is fast enough with no bubble left and still within the budget */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  await playLab('pipeline', "for (const k of ['fwd', 'ro']) { const b = document.querySelector('[data-pl-opt=\"' + k + '\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }"
    + " SET('#pl-f', 2.1)", 'No tick wasted');
  /* with both fixes on, the figure shows no bubble: the engine's schedule has no stall left */
  await fp.waitForFunction(() => { const f = document.querySelector('.player[data-ch="pipeline"] [data-pl-stalls]'); return !!f && f.dataset.plStalls === '0' && !f.querySelector('.plring'); }, null, { timeout: 15000, polling: 500 })
    .catch(() => problems.push(tag + ': the pipeline still draws bubbles with forwarding and reordering on'));
};
