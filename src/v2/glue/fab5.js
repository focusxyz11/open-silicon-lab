/* The glue of the factory at its levels (#/level/fab/<level>/<part>, #895; docs/SYSTEM.md §4): loaded when the view
   first opens, with the words of the atlas and the place (fid.grid.*, fab.lv.*, fab.loop.*) and its styles (the level
   view's, src/styles/levelstrip.css, which holds its few marks of its own). It makes the view (src/v2/fab5/view.js) over the
   stage, hides the other views while it shows (the transistor's level view too, which shares #/level), and hides it again
   when the address leaves it. It draws all five levels; a cell no view draws would go to the first page. */
import { V, $ } from '../shell.js';
import { unOn } from '../../engines/way.js';
import { cellOf } from '../../engines/levels.js';

const here = () => /^#\/level\/fab(\/|\?|$)/.test(unOn(location.hash));
export function create() {
  let view = null, el = null;
  window.addEventListener('hashchange', () => { if (view && !here()) view.hide(); });
  V.showFab5 = (level, part) => import('../fab5/view.js').then(m => {
    if (!here()) return;
    const c = cellOf('fab', level, part || 'looks');
    if (!c || !c.address) { location.replace('#/'); return; }
    if (!c.address.startsWith('#/level/fab/')) { location.replace(c.address + (c.address.includes('?') ? '&' : '?') + 'lv=' + c.level + '.' + c.part); return; }
    V.hideAll(); V.loading(false); V.underWorld(c.level === 'exact' ? null : 'fab');   /* Exact draws its own bay on the one 3D stage (bay3d.js): the world steps aside there */
    const lv = document.getElementById('lvv'); if (lv) lv.hidden = true;
    if (!el) { el = document.createElement('section'); el.className = 'lvv f5v'; el.id = 'f5v'; $('stage').appendChild(el); }
    if (!view) view = m.createFab5(el, { S: V.S, save: V.save });
    view.show(c.level, c.part);
  });
}
