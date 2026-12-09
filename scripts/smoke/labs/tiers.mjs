/* the labs section's check of the lab tiers (src/data/labs/tiers.js): its challenge played to its win on the labs' flat
   page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves) */
export default async ({ fp, playLab, problems, tag }) => {
  /* build up: memory on the logic, coolant between the tiers, then three tiers of logic */
  await playLab('tiers', "const m = document.querySelector('[data-tr-tog=\"memOn\"]'); if (m && !m.checked) { m.checked = true; m.dispatchEvent(new Event('input', { bubbles: true })); }"
    + " const c = document.querySelector('[data-tr-tog=\"cool\"]'); if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event('input', { bubbles: true })); }"
    + " const b = document.querySelector('[data-tr=\"tiers:3\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();", 'Build up, not out');
  /* where memory sits and the chiplets' link (#1166): once the memory is placed, the curve's warm dot sits where placeOf
     says (on the logic at 0 mm and 2 pJ a bit, beside it at the standard channel's 6.5 mm and 7 pJ); with four chiplets a
     hybrid bond lowers the links' part of an operation's energy, and co-packaged optics keeps the interposer's figure */
  {
    const dotAt = (on, mm, pj) => fp.waitForFunction(([on, mm, pj]) => { const P = '.player[data-ch="tiers"] ', i = document.querySelector(P + '[data-tr-tog="memOn"]');
      if (i && i.checked !== on) { i.checked = on; i.dispatchEvent(new Event('input', { bubbles: true })); return false; }
      const d = document.querySelector(P + '[data-tr-dot]'); return !!d && d.getAttribute('data-tr-dot') === mm && d.getAttribute('data-tr-pj') === pj; }, [on, mm, pj], { timeout: 30000, polling: 1500 })
      .then(() => true).catch(() => false);
    if (!(await dotAt(true, '0', '2')) || !(await dotAt(false, '6.5', '7')) || !(await dotAt(true, '0', '2'))) problems.push(tag + ': the placement curve\'s dot does not sit where placeOf says');
    const linkAt = (rung, test) => fp.waitForFunction(([rung, test]) => { const P = '.player[data-ch="tiers"] ', c = s => { const b = document.querySelector(P + s); if (b) b.click(); };
      if (!document.querySelector(P + '[data-tr="chiplets:4"][aria-pressed="true"]')) { c('[data-tr="chiplets:4"]'); return false; }
      const say = document.querySelector(P + '[data-tr-link]'); if (!say) return false;
      if (say.getAttribute('data-tr-linkid') !== rung) { c('[data-tr="link:' + rung + '"]'); return false; }
      const v = +say.getAttribute('data-tr-link'), was = window.__trLink;
      if (test === 'first') { window.__trLink = v; return v > 0; }
      return test === 'lower' ? v < was : say.classList.contains('nopj') && v === was; }, [rung, test], { timeout: 30000, polling: 1500 }).then(() => true).catch(() => false);
    if (!(await linkAt('interposer', 'first'))) problems.push(tag + ': with four chiplets there is no link row, or it does not say the interposer\'s figure');
    else if (!(await linkAt('bond', 'lower'))) problems.push(tag + ': a hybrid bond does not lower the links\' part of the energy');
    else if (!(await linkAt('cpo', 'same'))) problems.push(tag + ': co-packaged optics does not keep the interposer\'s figure, or does not say so');
  }
};
