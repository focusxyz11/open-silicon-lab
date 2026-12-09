/* the labs section's check of the lab darkbudget (src/data/labs/darkbudget.js): its challenges played to their win on the
   labs' flat page, each in Do mode (scripts/smoke/labs.mjs gives the page and the moves) */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  /* the dark silicon budget (#1160): today's die of four cores, all lit, is over the limit, so the clock steps down */
  { await fp.goto(adr('#/do/dark-budget'));
    const P = '.player[data-ch="dark-budget"] ';
    await fp.waitForFunction(P => { const b = document.querySelector(P + '[data-dk-all="1"]'); if (b) b.click();
      const r = document.querySelector(P + '.dkread'), hot = document.querySelector(P + '.dkblk.hot');
      return !!r && !!hot && /→/.test(r.textContent); }, P, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': the dark silicon budget does not step the clock down when four cores are lit'));
    /* all dark draws nothing: no block lit, no block hot */
    await fp.waitForFunction(P => { const b = document.querySelector(P + '[data-dk-all="0"]'); if (b) b.click();
      return !!document.querySelector(P + '.dkblk') && !document.querySelector(P + '.dkblk.on, ' + P + '.dkblk.hot'); }, P, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the dark silicon budget does not leave its blocks dark'));
  }
  /* won by a die that beats today's on two of three jobs: today's four cores, a video block and a signal block (the camera
     and the sensor), placed one tap at a time */
  await playLab('dark-budget', "const P = '.player[data-ch=\"dark-budget\"] ', n = id => { const r = document.querySelector(P + '.dkrow.' + id + ' .dkcount b'); return r ? +r.textContent : -1; };"
    + " if (n('codec') === 0) CL(P + '[data-dk-add=\"codec\"]'); else if (n('sensor') === 0) CL(P + '[data-dk-add=\"sensor\"]')", 'The dark silicon budget');
};
