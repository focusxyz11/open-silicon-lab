/* What every section of the browser smoke test shares (scripts/smoke.mjs fills it before the first section runs): the
   address of the site served for the run, the two browsers (browser: plain; browser3d: software WebGL, so the 3D levels can
   draw on a machine without a GPU), the problems found so far, and where the run is now (at), which the watchdog names
   when a page stops answering. A section reads them as S.base, S.browser, ... and sets S.at as it goes. */
export const S = { base: '', browser: null, browser3d: null, problems: [], at: 'start' };

/* a page for a part that runs beside others (here: an object whose at says where that part is). The run's own listeners
   on a page (scripts/smoke.mjs: a text asked for and not found) read S.at as they are heard, so while each is heard
   S.at says this part's place, and then what it said before. here = S: a page as any other */
export async function pageOf(browser, opts, here = S) {
  const page = await browser.newPage(opts);
  if (here !== S) for (const l of page.listeners('console')) { page.off('console', l); page.on('console', m => { const was = S.at; S.at = here.at; try { l(m); } finally { S.at = was; } }); }
  return page;
}
