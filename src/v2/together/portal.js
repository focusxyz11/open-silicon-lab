/* The portal from the dive to parts acting together (#849): at a level of the dive that the Ensemble view draws (the
   block, the atom: src/engines/way.js ensembleOf), a door over the picture to the same level, many of its parts acting
   together over time (#/together/<level>). Mounted by the frame on any view's frame (src/v2/frame2.js attach), as the
   level strip is, loaded only there, never with the first page; it shows only where the address is such a level of the
   dive. The dive rewrites its address as you move through it without a hashchange, so the door also follows the card.
   Its words are the together area's (tg.portal.*), its styles src/styles/together.css. */
import { esc } from '../../core/esc.js';
import { t, needWords } from '../../core/i18n.js';
import { needStyles } from '../../core/styles.js';
import { whereOf, ensembleOf } from '../../engines/way.js';
import { LEVEL_IDS } from '../../data/together.js';

/* the door's address: way.js's, or for a level the view draws that ENSEMBLE_AT does not list yet (the gate, #1021),
   the same rule read from the view's own levels */
const doorOf = W => ensembleOf(W) || (W && W.view === 'dive' && W.stage === 'use' && LEVEL_IDS.includes(W.level) ? '#/together/' + W.level : null);

export function mount(host) {
  let el = host.querySelector(':scope > .tgdoor'), ready = false;
  const draw = () => {
    let to = null; try { to = host.hidden ? null : doorOf(whereOf(location.hash)); } catch (e) { to = null; }
    if (!to) { if (el) el.hidden = true; return; }
    if (!ready) { Promise.all([needWords('together'), needStyles('together')]).then(() => { ready = true; draw(); }); return; }
    if (!el) { el = document.createElement('a'); el.className = 'tgdoor'; el.dataset.tgdoor = ''; host.appendChild(el); }
    if (el.getAttribute('href') !== to) {
      const lv = to.split('/')[2];
      el.setAttribute('href', to); el.setAttribute('aria-label', t('tg.portal.aria', { level: t('depth.' + lv + '.name') }));
      el.innerHTML = '<span class="tgdi" aria-hidden="true">' + '<i></i>'.repeat(9) + '</span><span class="tgdw"><span class="tgdoork">' + esc(t('tg.portal.k')) + '</span><b>' + esc(t('tg.portal.t')) + '</b></span>';
    }
    el.hidden = false;
  };
  if (!host.tgDoor) {
    host.tgDoor = true; addEventListener('hashchange', draw); addEventListener('popstate', draw);
    if (typeof MutationObserver === 'function') {
      new MutationObserver(draw).observe(host, { attributes: true, attributeFilter: ['hidden'] });
      const dock = host.querySelector('.dock'); if (dock) new MutationObserver(draw).observe(dock, { childList: true });
    }
  }
  draw();
  return draw;
}
