/* The glue of the level view (#/level/<thing>/<level>/<part>, #876; docs/ONE-WORLD.md §4): loaded when the view first
   opens, with the frame's words (the grid's are fid.grid.* in the atlas area) and its styles (src/styles/levelstrip.css,
   the strip's and the view's). It makes the view (src/v2/levels/view.js) over the stage, hides the other views while
   it shows, and hides it again when the address leaves it. An address that names no cell this view draws goes to the
   cell's own view (the Level move's, src/engines/levels.js cellOf), or to the first page. */
import { V, $ } from '../shell.js';
import { still } from '../../core/ui.js';
import { unOn } from '../../engines/way.js';
import { cellOf } from '../../engines/levels.js';
import { levelAddress } from '../../data/levels.js';

const here = () => /^#\/level(\/|\?|$)/.test(unOn(location.hash));
export function create() {
  let view = null, el = null, data = null;
  window.addEventListener('hashchange', () => { if (view && !here()) view.hide(); });
  /* SkyWater's runs, fetched once, the first time a level that needs them is shown */
  const sky = () => data || (data = fetch('src/v2/levels/sky130.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { data = null; throw e; }));
  V.showLevel = (thing, level, part) => import('../levels/view.js').then(m => {
    if (!here()) return;
    const c = cellOf(thing, level, part || 'looks');
    /* a cell another view draws, or none: the address that holds it */
    if (!c) { location.replace('#/'); return; }
    if (c.address !== levelAddress(thing, level, c.part)) { location.replace(c.address ? c.address + (c.address.includes('?') ? '&' : '?') + 'lv=' + c.level + '.' + c.part : '#/'); return; }
    V.hideAll(); V.loading(false);
    if (!el) { el = document.createElement('section'); el.className = 'lvv'; el.id = 'lvv'; $('stage').appendChild(el); }
    if (!view) view = m.createLevels(el, { still, data: sky });
    view.show(thing, level, c.part);
  });
}
