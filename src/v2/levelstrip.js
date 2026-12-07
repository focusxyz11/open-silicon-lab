/* The level strip (#876, docs/ONE-WORLD.md §4, "The Level move"): on the thing, wherever a view shows a cell of the
   grid of levels (src/data/levels.js), its five levels in the order an idea climbs them. A level is a link to the same
   thing and the same part at that level (src/engines/levels.js moveLevel), so the part you hold stays: a view with no
   part of its own in its path says it after it (?lv=<level>.<part>, src/engines/focus.js). A level that draws no such
   cell yet is shown open, never filled with something near. Desktop: over the top of the picture; a phone: under the
   bar, above the picture (docs/PHONE.md). Its styles: src/styles/levelstrip.css.

   heldAt(address)        { thing, level, part } the address shows, or null where it is no cell of the grid; on a view
                          near a level (NEAR: Your stack's switch rung, a rung turned to a face, #1007) { thing, level,
                          part, near: true }, the level it is near ringed and never lit, every level a link
   hrefOf(cell)           the address the Level move lands on for a cell (its view's, the part held in its tail)
   stripHtml(held)        the strip's HTML
   mount(host)            a strip in host for the address now, kept to the address as it moves; on any view's frame
                          (src/v2/frame2.js attach), loaded only there, never with the first page; redrawn on
                          the address's every move, and on ADDRESS, the event a view sends when it rewrites its own
                          address without one (Your stack, src/v2/stack/view.js)
   The keys (#1008): [ one level down, ] one up, keeping the part, wherever a strip is shown (the strip's ‹ ›): the
   move is the frame's (src/engines/way.js gridMoves, GRID_KEYS), given the row of the thing held; a level that draws
   no such cell yet is not moved to, as its link is not there, but stepped over to the next that does (stepTo, #1020). */
import { esc } from '../core/esc.js';
import { t } from '../core/i18n.js';
import { needStyles } from '../core/styles.js';
import { LEVELS, LEVEL_IDS, PART_IDS, CELLS, NEAR, THINGS } from '../data/levels.js';
import { moveLevel, isLevel, isPart } from '../engines/levels.js';
import { gridMoves, GRID_KEYS } from '../engines/way.js';

const pathOf = h => String(h || '').split('?')[0];
const lvOf = h => { const i = String(h || '').indexOf('?'); if (i < 0) return null; const v = new URLSearchParams(String(h).slice(i + 1)).get('lv'); if (!v) return null; const [level, part] = v.split('.'); return isLevel(level) && isPart(part) ? { level, part } : null; };

/* the part held last: a view that writes its own address (the dive) may drop the tail; the part stays held where that
   view draws it */
let last = null;
const keep = c => (c ? (last = c) : c);
export function heldAt(address) {
  const p = pathOf(address), m = /^#\/level\/([a-z]+)\/([a-z]+)\/([a-z]+)$/.exec(p);
  if (m) return keep(CELLS[m[1]] && isLevel(m[2]) && isPart(m[3]) ? { thing: m[1], level: m[2], part: m[3] } : null);
  const lv = lvOf(address);
  for (const thing of Object.keys(CELLS)) {
    /* the part said in the tail, where this view draws it; else the part held last, where this view draws it */
    if (lv && CELLS[thing][lv.level][lv.part] === p) return keep({ thing, level: lv.level, part: lv.part });
    for (const level of LEVEL_IDS) {
      if (last && last.thing === thing && CELLS[thing][level][last.part] === p) return keep({ thing, level, part: last.part });
      const part = PART_IDS.find(q => CELLS[thing][level][q] === p); if (part) return keep({ thing, level, part });
    }
  }
  /* a view near a level, on Your stack only (#1007: its rungs that are no cell; Hold, the line and a station are ways in
     with ways of their own): the part said in the tail, else the part held last of the same thing, else its looks */
  if (/^#\/stack\//.test(p)) for (const thing of Object.keys(NEAR)) for (const [level, list] of Object.entries(NEAR[thing])) {
    if (!list.includes(p) || !CELLS[thing]) continue;
    const part = lv ? lv.part : last && last.thing === thing ? last.part : 'looks';
    return keep({ thing, level, part, near: true });
  }
  return null;
}
/* the event a view sends when it rewrites its own address with history.replaceState (no hashchange): the strip redraws */
export const ADDRESS = 'osl-address';

export const hrefOf = c => (!c || !c.address ? null : /^#\/level\//.test(c.address) ? c.address : c.address + (c.address.includes('?') ? '&' : '?') + 'lv=' + c.level + '.' + c.part);

export function stripHtml(held) {
  listenKeys();
  if (!held) return '';
  keep(held);
  const name = l => t(LEVELS.find(x => x.id === l).name), i = LEVEL_IDS.indexOf(held.level);
  /* a phone's frame shows the level held alone, between the levels below and above it (docs/PHONE.md) */
  const step = (d, cls, sym) => { const c = stepTo(held, d), href = c && hrefOf(c);
    return href ? '<a class="' + cls + '" href="' + esc(href) + '" aria-label="' + esc(name(c.level)) + '">' + sym + '</a>' : '<span class="' + cls + '" aria-hidden="true">' + sym + '</span>'; };
  const part = t('fid.grid.parts.' + held.part), X = THINGS.find(x => x.id === held.thing);
  const aria = held.thing === 'transistor' ? t('fid.grid.strip.aria', { part }) : t('fid.grid.strip.ariaOf', { thing: X ? t(X.name) : held.thing, part });
  return '<nav class="lvstrip' + (held.near ? ' lvnearby' : '') + '" aria-label="' + esc(aria) + '"><span class="lvk" aria-hidden="true">' + esc(t('fid.grid.strip.k')) + '</span><ol>' +
    LEVEL_IDS.map((l, i) => {
      const c = moveLevel(held, l), at = l === held.level, href = hrefOf(c), n = '<span class="lvn">' + (i + 1) + '</span><span class="lvt">' + esc(name(l)) + '</span>';
      /* near a level: ringed, a link to that level's own cell, the view you are on being none */
      if (at && held.near && href) return '<li><a class="lvnear" href="' + esc(href) + '" data-lv="' + l + '" title="' + esc(t('fid.grid.strip.near', { level: name(l) })) + '">' + n + '</a></li>';
      if (at && !held.near) return '<li><a class="lvon" aria-current="page" href="' + esc(href || '#/') + '" data-lv="' + l + '">' + n + '</a></li>';
      if (!href) return '<li><span class="lvopen" aria-disabled="true" title="' + esc(t('fid.grid.strip.open', { level: name(l) })) + '" data-lv="' + l + '">' + n + '</span></li>';
      return '<li><a href="' + esc(href) + '" data-lv="' + l + '" title="' + esc(t(LEVELS[i].judge)) + '">' + n + '</a></li>';
    }).join('') + '</ol>' + step(-1, 'lvstep lvprev', '‹') + step(1, 'lvstep lvnext', '›') + '</nav>';
}

/* the cell a step takes you to: one level down (dir -1) or up (1) by the frame's move (gridMoves), the part kept; a level
   that shows nothing of the part yet is stepped over, never landed on (#1020: the block's Engineering to its Ensemble,
   parts acting together, over the open Exact); null where none is left that way */
export function stepTo(held, dir) {
  let h = held;
  for (let k = 0; h && k < LEVEL_IDS.length; k++) {
    const m = gridMoves(h, CELLS[h.thing], LEVEL_IDS), c = m && (dir < 0 ? m.down : m.up);
    if (c) return Object.assign({ thing: h.thing }, c);
    if (!m) return null;
    const l = LEVEL_IDS[LEVEL_IDS.indexOf(h.level) + dir]; h = l ? { thing: h.thing, level: l, part: h.part } : null;
  }
  return null;
}
/* the address a key takes you to from an address (stepTo); null where the address holds no cell, or no level that way
   shows the part yet */
export function keyTo(address, dir) {
  const held = heldAt(address), c = held && stepTo(held, dir);
  return c ? hrefOf(c) : null;
}
let keys = false;
function listenKeys() {
  if (keys) return; keys = true;
  document.addEventListener('keydown', e => {
    const dir = GRID_KEYS[e.key];
    if (!dir || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) return;   /* i18n-ok: a selector */
    if (![...document.querySelectorAll('.lvstrip')].some(n => n.offsetParent)) return;   /* only where a strip is shown */
    const to = keyTo(location.hash, dir); if (!to) return;
    e.preventDefault(); location.hash = to;
  });
}

/* one strip per host, redrawn as the address moves, gone where the address is no cell */
export function mount(host) {
  listenKeys();
  let el = host.querySelector(':scope > .lvhost');
  const draw = () => {
    const held = host.hidden ? null : heldAt(location.hash);
    if (!held) { if (el) el.hidden = true; return; }
    needStyles('levelstrip');
    if (!el) { el = document.createElement('div'); el.className = 'lvhost'; host.appendChild(el); }
    const key = held.thing + '|' + held.level + '|' + held.part + (held.near ? '|near' : '');
    if (el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = stripHtml(held); }
    el.hidden = false;
  };
  if (!host.lvStrip) { host.lvStrip = true; addEventListener('hashchange', draw); addEventListener(ADDRESS, draw); if (typeof MutationObserver === 'function') new MutationObserver(draw).observe(host, { attributes: true, attributeFilter: ['hidden'] }); sheetOf(host); }
  draw();
  return draw;
}
/* the height of the frame's sheet over the foot of the host (a phone's card), as --lv-sheet: where a view stands its
   strip just above the sheet (Your stack on a phone, levelstrip.css) */
function sheetOf(host) {
  const w = host.querySelector(':scope > .dockwrap'); if (!w || typeof ResizeObserver !== 'function') return;
  const set = () => { if (host.hidden) return; const h = Math.max(0, Math.round(host.getBoundingClientRect().bottom - w.getBoundingClientRect().top)); if (host.style.getPropertyValue('--lv-sheet') !== h + 'px') host.style.setProperty('--lv-sheet', h + 'px'); };
  new ResizeObserver(set).observe(w); new ResizeObserver(set).observe(host);
  if (typeof MutationObserver === 'function') new MutationObserver(set).observe(w, { attributes: true, attributeFilter: ['class', 'style'] });
  set();
}
