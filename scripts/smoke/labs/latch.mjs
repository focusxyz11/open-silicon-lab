/* the labs section's check of the lab latch (src/data/labs/latch.js): its challenge played to its win on the labs'
   flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves). Each poll does the next move the card
   asks for, read from what the figure says was seen (data-la-seen): keep a 1, keep a 0, then cut the loop and press
   Reset again */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  await playLab('latch', "(() => { const P = s => document.querySelector(s), on = s => !!P(s) && P(s).getAttribute('aria-pressed') === 'true', f = P('[data-la-seen]'); if (!f) return;" +
    " const seen = (f.dataset.laSeen || '').split(' '), S = '[data-la-btn=\"s\"]', R = '[data-la-btn=\"r\"]', CUT = '[data-la-loop]';" +
    " if (on(S)) return CL(S); if (on(R)) return CL(R);" +
    " if (!seen.includes('kept1')) return on(CUT) ? CL(CUT) : CL(S);" +
    " if (!seen.includes('kept0')) return on(CUT) ? CL(CUT) : CL(R);" +
    " return on(CUT) ? CL(R) : CL(CUT); })()", 'Two gates that remember');
};
