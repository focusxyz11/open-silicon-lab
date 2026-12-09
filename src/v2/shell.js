/* What the shell (src/v2/app.js) and its glue (src/v2/glue/) share: V, the shared context, and a few small helpers.
   app.js keeps the router, the loop in the bar, the frame's modes, Your log's way in, Break it and the island's sheet;
   each view's glue is one module in src/v2/glue/, loaded when its view first opens (docs/ARCHITECTURE.md). */
import { THREADS } from '../data/weave.js';
import * as Game from './loop.js';
import { t } from '../core/i18n.js';

/* the shared context: the state the views share (the island, which view is shown, where the dive is, each view's
   frame) and the functions one part lends another. app.js fills it as it starts; a glue module adds its own when it
   loads. Until then a view's moves are stand-ins that load its glue first (app.js, waits) */
export const V = {};

export const $ = id => document.getElementById(id);
/* the one GL canvas of the 3D views (kit3d.js) shows while a 3D view is in front, and steps aside for the flat views
   and the pages. Found by its class, so the shell never imports the 3D kit: before any 3D view has opened there is
   no canvas, and nothing to hide */
export const showStage = on => { const c = document.querySelector('canvas.stage3d'); if (c) c.hidden = !on; };
export { esc } from '../core/esc.js';
export const hue = th => (THREADS.find(x => x.id === th) || { hue: 200 }).hue;
export const qColor = key => 'hsl(' + hue(key.split('.')[0]) + ' 70% 55%)';
/* following a question stays in the chip world: its trail walks from view to view (Game.askHref) */
export const follow = key => Game.askHref(key);
/* following a question from a card opens it in its world (#/w/<world>/at/<depth>): the question as it was met at its
   place, with what is tried and asked there, then the world it belongs to. Its marks inside a picture still open it
   in the picture (follow). Each thread is a world (WORLD_IDS in src/data/worlds.js are the threads, tests/content.test.mjs),
   so the first page need not fetch the worlds' data for it. */
export const followW = key => { const [th, d] = key.split('.'); return THREADS.some(x => x.id === th) ? '#/w/' + th + '/at/' + d : Game.askHref(key); };
/* where you have been, for the Map (src/v2/glue/pages.js): the addresses arrived at in this browser (src/v2/app.js,
   arrive), the newest 400, in the order arrived at (the Map's trail); an address under a place (#/place/datacentre/3)
   marks the place too. A focus's tail (?thing=…) is kept with the view, not as an address of its own */
export const been = h0 => { const h = String(h0 || '').split('?')[0].replace(/^#\/log\/from\/.*/, '#/log'); try { const B = JSON.parse(localStorage.getItem('osl-been') || '{}'), add = x => { delete B[x]; B[x] = 1; }, pl = /^#\/place\/[a-z]+(?=\/)/.exec(h);
  if (pl) add(pl[0]); add(h); const K = Object.keys(B); K.slice(0, Math.max(0, K.length - 400)).forEach(x => { delete B[x]; }); localStorage.setItem('osl-been', JSON.stringify(B)); } catch (e) { /* no storage */ } };

/* ---- focus (src/engines/focus.js, docs/SYSTEM.md §1, #571): where you are as one object, read from the address.
   Fetched with the first route past the first page, or once the first page has painted (it fetches no engine but way.js):
   F.m is the module once it is in ---- */
export const F = { m: null, p: null };
export const needFocus = then => F.p || (F.p = import('../engines/focus.js').then(m => { F.m = m; if (then) then(); return m; }, e => { F.p = null; throw e; }));
/* the router reads focus: each move it makes, from the address before to this one, and the route it took (null: no
   route declares it). For checks: window.__focus (now, the moves, a focus of any address) */
V.focus = null; V.routes = []; let focusAt = null;
export function logRoute(move, now, then) { const was = focusAt; focusAt = now;
  needFocus(then).then(m => { V.focus = m.focusOf(now); if (was == null) return;
    V.routes.push({ from: was, to: now, move, route: m.routeFor(move === 'turn' ? 'along' : move, m.focusOf(was), V.focus) }); if (V.routes.length > 40) V.routes.shift(); }).catch(() => { /* fetched again on the next route */ }); }
if (typeof window !== 'undefined') window.__focus = { now: () => V.focus, routes: () => V.routes.slice(), of: h => (F.m ? F.m.focusOf(h) : null), ready: () => needFocus().then(() => true) };
/* the bar's Map: the world pulled back (#578), from any view one zoom out, the view closing into the cell where you
   were. (The bar held the chip-life steps until 3 December 2026, #806; where along would land, Focus.previewOf, waits
   for the loop's new form, #807: its words wait in src/data/waiting-words.json) */
export function wireBar(mapBtn, hereAddr, partsOf) {
  mapBtn.title = t('loop.mapOut'); mapBtn.setAttribute('aria-label', t('loop.mapOut'));
  mapBtn.addEventListener('click', e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || !F.m) return; const to = F.m.mapOf(hereAddr());
    if (partsOf(location.hash)[0] === 'log') return; e.preventDefault(); V.nextMove = 'out'; location.hash = to; });
  /* the main thread (#852, src/v2/thread.js): fetched once the first page's idle preload has started, never with it */
  const th = document.getElementById('thread'); if (!th) return;
  let asked = false, mo = null;
  const first = () => { const p = partsOf(location.hash)[0]; return !p || p === 'hold' || p === 'home'; };
  const go = () => { if (asked) return; asked = true; if (mo) mo.disconnect(); removeEventListener('hashchange', check);
    (window.requestIdleCallback ? requestIdleCallback : f => setTimeout(f, 600))(() => import('./thread.js').then(m => m.mountThread(th)).catch(() => { asked = false; }), { timeout: 2000 }); };
  function check() { const pre = document.documentElement.dataset.preload; if (!first() || (pre && pre !== 'off')) go(); }
  addEventListener('hashchange', check);
  if (typeof MutationObserver === 'function') { mo = new MutationObserver(check); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-preload'] }); }
  setTimeout(check);   /* the shell is still starting: the router's helpers are not all made yet */
}

/* the world stays under the layer above (the game standard, #1267; #1269): a thing's levels, Your stack and parts
   acting together are drawn over the island, the camera flown to the thing's place, never a cut to an empty stage.
   Only the world shows (no names, welcome card or lens bar: those are the island's own layer); it moves while the
   camera arrives, then stands still under the glass (body.underworld, src/styles/base.css). On a phone the view
   stays whole on its own, by design (docs/PHONE.md) */
let underT = 0;
V.underWorld = place => {
  const body = document.body; body.classList.remove('underworld');
  /* the world you came from stays: only an island already made is kept under the layer (a link opened cold to a level
     does not build the whole island just to stand behind it; the island comes when you go there) */
  if (innerWidth <= 720 || !place || !V.ensureMap || !V.map) return Promise.resolve(null);
  const n = V.routeN, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return V.ensureMap().then(m => { if (n !== V.routeN || !m) return null;
    $('mapCanvas').hidden = false; showStage(true); body.classList.add('underworld');
    m.focus(place); m.resume(); clearTimeout(underT);
    underT = setTimeout(() => { if (n === V.routeN && body.classList.contains('underworld')) m.pause(); }, calm ? 0 : 1800);
    return m; });
};
