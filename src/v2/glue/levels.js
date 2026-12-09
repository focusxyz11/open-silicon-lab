/* The glue of the level view (#/level/<thing>/<level>/<part>, #876; docs/SYSTEM.md §4): loaded when the view first
   opens, with the frame's words (the grid's are fid.grid.* in the atlas area) and its styles (src/styles/levelstrip.css,
   the strip's and the view's). It makes the view (src/v2/levels/view.js) over the stage, hides the other views while
   it shows, and hides it again when the address leaves it. An address that names no cell this view draws goes to the
   cell's own view (the Level move's, src/engines/levels.js cellOf), or to the first page. The flagship's machines
   (#1201: core, snn, cim) have drawings of their own (src/v2/levels/machines.js) in a section of their own (#lvm). */
import { V, $ } from '../shell.js';
import { still } from '../../core/ui.js';
import { unOn } from '../../engines/way.js';
import { cellOf } from '../../engines/levels.js';
import { levelAddress, MACHINE_THINGS } from '../../data/levels.js';

const here = () => /^#\/level(\/|\?|$)/.test(unOn(location.hash));
/* an address of a machine's row (#1201): the machines' section stays only there */
const mine = () => { const m = /^#\/level\/([a-z]+)/.exec(unOn(location.hash)); return !!m && MACHINE_THINGS.includes(m[1]); };
/* where each thing of the grid stands on the island, so its levels are drawn over that place (#1269): the factory at
   the factory; the switch, the gate, the block, the chip, the atom and the flagship's machines inside the chip the
   data centre runs (where the dive starts) */
export const placeOfThing = thing => (thing === 'fab' ? 'fab' : 'datacentre');
export function create() {
  let view = null, el = null, data = null, mv = null, mel = null;
  window.addEventListener('hashchange', () => { if (view && !here()) view.hide(); if (mv && !mine()) mv.hide(); });
  /* the flagship's machines (#1201): their own drawings (src/v2/levels/machines.js) in a section of their own, the
     transistor's hidden while they show, and theirs while it does */
  const showMachine = (thing, level, part) => import('../levels/machines.js').then(m => {
    if (!here()) return;
    const c = cellOf(thing, level, part || 'looks');
    if (!c || !c.address) { location.replace('#/'); return; }
    V.hideAll(); V.loading(false); V.underWorld(placeOfThing(thing));
    if (el) el.hidden = true;
    if (!mel) { mel = document.createElement('section'); mel.className = 'lvv lvm'; mel.id = 'lvm'; $('stage').appendChild(mel); }
    if (!mv) mv = m.createMachines(mel, { still, S: V.S, save: V.save });
    mv.show(thing, level, c.part);
  });
  /* SkyWater's runs, fetched once, the first time a level that needs them is shown */
  const sky = () => data || (data = fetch('src/v2/levels/sky130.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { data = null; throw e; }));
  V.showLevel = (thing, level, part) => MACHINE_THINGS.includes(thing) ? showMachine(thing, level, part) : import('../levels/view.js').then(m => {
    if (!here()) return;
    if (mel) mel.hidden = true;
    const c = cellOf(thing, level, part || 'looks');
    /* a cell another view draws, or none: the address that holds it */
    if (!c) { location.replace('#/'); return; }
    if (c.address !== levelAddress(thing, level, c.part)) { location.replace(c.address ? c.address + (c.address.includes('?') ? '&' : '?') + 'lv=' + c.level + '.' + c.part : '#/'); return; }
    V.hideAll(); V.loading(false); V.underWorld(placeOfThing(thing));
    if (!el) { el = document.createElement('section'); el.className = 'lvv'; el.id = 'lvv'; $('stage').appendChild(el); }
    if (!view) view = m.createLevels(el, { still, data: sky });
    view.show(thing, level, c.part);
  });
}
