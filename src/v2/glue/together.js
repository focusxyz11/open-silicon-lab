/* The glue of parts acting together (#/together/<level>, #849; docs/TOGETHER.md): loaded when the view first opens,
   with its words (the together area, and the frame's for the how-true mark) and its styles (src/styles/together.css).
   It makes the view (src/v2/together/view.js) over the stage, hides the other views while it shows, and hides it again
   when the address leaves it. A level it does not draw yet goes to the first it does (LEVEL_IDS of
   src/data/together.js, which may run ahead of src/engines/way.js ENSEMBLE_AT: the gate, #1021). */
import { V, $ } from '../shell.js';
import { still } from '../../core/ui.js';
import { unOn } from '../../engines/way.js';
import { LEVEL_IDS } from '../../data/together.js';

const here = () => /^#\/together(\/|\?|$)/.test(unOn(location.hash));
export function create() {
  let view = null, el = null;
  window.addEventListener('hashchange', () => { if (view && !here()) view.hide(); });
  V.showTogether = level => import('../together/view.js').then(m => {
    if (!here()) return;
    if (!LEVEL_IDS.includes(level)) { location.replace('#/together/' + LEVEL_IDS[0]); return; }
    V.hideAll(); V.loading(false);
    if (!el) { el = document.createElement('section'); el.className = 'tgv'; el.id = 'tgv'; $('stage').appendChild(el); }
    if (!view) view = m.createTogether(el, { still });
    view.show(level);
  });
}
