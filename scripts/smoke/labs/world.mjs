/* the labs section's check of the lab world (src/data/labs/world.js, #731, a prototype): its challenge played to its win
   on the labs' flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves). Each poll leaves following
   as it was and gives the newcomer a first niche of a tenth of the market */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  await playLab('world', "SET('#wld-follow', 10); SET('#wld-niche', 10)", 'Long enough to get good');
  /* the fan is drawn: a hundred histories and the middle one */
  await fp.waitForFunction(() => { const f = document.querySelector('.player[data-ch="world"] [data-wld-survived]'); return !!f && +f.dataset.wldSurvived >= 60 && !!f.querySelector('.wldmid'); }, null, { timeout: 15000, polling: 500 })
    .catch(() => problems.push(tag + ': the world lab draws no fan, or fewer than 60 of 100 histories survive with a niche of 10%'));
};
