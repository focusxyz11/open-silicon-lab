/* the labs section's check of the lab settle (src/data/labs/settle.js, #803, a prototype): its challenge played to its
   win on the labs' flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves). Each poll stores 15
   patterns in 144 spins, everyone wired, following strongly */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  await playLab('settle', "SET('#stl-side', 12); SET('#stl-follow', 20); SET('#stl-patterns', 15)", 'Spins that remember');
  /* the fan is drawn: at least 90 of 100 histories recall */
  await fp.waitForFunction(() => { const f = document.querySelector('.player[data-ch="settle"] [data-stl-recalled]'); return !!f && +f.dataset.stlRecalled >= 90 && !!f.querySelector('.stlmid'); }, null, { timeout: 15000, polling: 500 })
    .catch(() => problems.push(tag + ': the settle lab draws no fan, or fewer than 90 of 100 histories recall with 15 patterns in 144 spins'));
};
