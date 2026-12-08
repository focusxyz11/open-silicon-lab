/* the labs section's check of the lab evolve (src/data/labs/evolve.js): its challenges played to their win on the
   labs' flat page, each in Do mode (scripts/smoke/labs.mjs gives the page and the moves) */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  /* Evolve a circuit, at the studio's gates: evolution finds a voter smaller than the person's */
  await fp.goto(adr('#/do/evolve'));
  await fp.waitForSelector('[data-ev-go]', { timeout: 60000 }).catch(() => problems.push(tag + ': Evolve a circuit does not offer to evolve'));
  /* start it, and start it again if the sheet was drawn anew when the flight landed */
  await fp.waitForFunction(() => { const b = document.querySelector('[data-ev-go]'); if (b && !b.dataset.ran) { b.dataset.ran = '1'; b.click(); } return !!document.querySelector('.player .won'); }, null, { timeout: 90000, polling: 2000 }).catch(() => problems.push(tag + ': evolution does not beat the person\'s voter'));
  await inDo('evolve', 'evolve');
  /* the timing budget: set 3 gate delays, and the readout says how deep the circuit is against it */
  await fp.waitForFunction(() => { const b = document.querySelector('[data-ev-depth="3"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
    const go = document.querySelector('[data-ev-go]'); const p = document.querySelector('[data-ev-budget]');
    if (!p && go && b && b.getAttribute('aria-pressed') === 'true' && !go.dataset.budgeted) { go.dataset.budgeted = '1'; go.click(); }
    const d = document.querySelector('[data-ev-delay] b'); return !!p && !!d && /^\d+$/.test(d.textContent.trim()); }, null, { timeout: 60000, polling: 1000 }).catch(() => problems.push(tag + ': the timing budget does not set, or the depth does not show'));
};
