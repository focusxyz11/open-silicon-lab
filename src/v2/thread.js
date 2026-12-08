/* The main thread on the bar (#852, docs/ONE-WORLD.md §5): seven quiet marks in the place the chip-life steps left
   (#806), two told (the story of Hold, dashed) and five played, the turn your machine is at lit (src/engines/turns.js
   turnOf). A tap goes to where that turn is played, on its working default. Read, never followed: no guide, no lock,
   nothing ticked; the bar's count of fronts moved (Hold's tally) stays beside it. Written by Claude Opus 5.5 in the
   nightly build of 7 December 2026.

   The bar and the Map (src/v2/glue/pages.js markTurn) read your turn from here, so they always agree:
     turnModsIn()  the engines your turn is read with (src/engines/turns.js and your stack as kept, src/v2/stack/keep.js),
                   fetched once; turnMods() them once they are in, else null
     turnNow()     your machine's turn (a row of TURNS, src/data/turns.js), or null before the engines are in
     turnIn(T)     where a turn is played, on its working default; needIn(T) for a turn played by needs (#853, #906)
     heldPast()    past Hold's wall: before it, turnOf reads no stack and the turn is shrink
     mountThread(el)  the marks drawn into the bar's nav, again on each move and whenever what you keep changes

   This module is fetched by the bar (src/v2/shell.js wireBar) after the first page's idle preload has started, never
   with it (docs/ARCHITECTURE.md, "What loads when"): its engines would break the first page's budget. The turns'
   names are the Map's (page.map.th.*), so the bar awaits the pages' words before it draws them. */
import { t, needWords } from '../core/i18n.js';
import { V, esc } from './shell.js';
import * as Game from './game.js';
import { FRONTS, HOLD_KEY } from '../data/hold.js';

let mods = null, modsP = null;
export const turnMods = () => mods;
export const turnModsIn = () => mods ? Promise.resolve(mods) : modsP || (modsP = Promise.all([import('../engines/turns.js'), import('./stack/keep.js')]).then(([T, K]) => (mods = { T, K }), e => { modsP = null; throw e; }));

/* a turn's way in, from what plays it (src/data/turns.js by): its first challenge, else Hold's part (the fifty years,
   or the walls at the first wall's block), else its first wall's challenge, else the view of its first engine */
const FRONT_IN = Object.fromEntries(FRONTS.map(f => [f[0], f[1]])), ENGINE_IN = { spec: '#/machines', arch: '#/stack/field', population: '#/stack/field', ledger: '#/stack/field' };
/* a turn played by needs (#853: Machines' four, each a challenge at turn niche) opens the first need not yet won, else the first (#906) */
export const needIn = T => { const L = Game.CHALLENGES.filter(x => x.machine && x.turn === T.id); return L.length ? V.doHref(L.find(x => !Game.isDone(V.S, x.id)) || L[0]) : null; };
export const turnIn = T => { const b = T.by || {}, c = b.challenges && Game.challengeOf(b.challenges[0]); if (c) return V.doHref(c);
  const nd = (b.engines || [])[0] === 'spec' && needIn(T); if (nd) return nd;
  if (b.hold) return b.hold[0] === 'years' ? '#/hold/years' : '#/hold/' + (b.fronts || ['chip'])[0];
  if (b.fronts) return FRONT_IN[b.fronts[0]]; return ENGINE_IN[(b.engines || [])[0]] || '#/stack/field'; };
/* past Hold's wall: a stack kept, a wall of the first page tried or moved, or your stack visited (the addresses you
   arrived at, src/v2/shell.js been) */
const visitedStack = () => { try { return Object.keys(JSON.parse(localStorage.getItem('osl-been') || '{}')).some(h => /^#\/(on\/[^/]+\/)?stack/.test(h)); } catch (e) { return false; } };
export const heldPast = () => { try { const o = JSON.parse(localStorage.getItem(HOLD_KEY) || 'null'); if (o && ((o.tried && Object.keys(o.tried).length) || Game.firstPage(localStorage).some(c => c.done))) return true; } catch (e) { /* not kept */ }
  return visitedStack(); };
export function turnNow() { if (!mods) return null; const { T, K } = mods; let kept = null; try { kept = JSON.parse(localStorage.getItem(K.KEY) || 'null'); } catch (e) { kept = null; }
  const stack = kept || heldPast() ? K.stackKept(localStorage) : null; let id;
  try { id = T.turnOf(stack, Game.world(V.S).entries, { grown: kept && kept.A }); } catch (e) { id = stack ? 'walls' : 'shrink'; }
  return T.TURNS.find(x => x.id === id) || T.TURNS[0]; }

/* ---- the marks ---- */
/* what you keep that your turn is read from: drawn again only when it changed */
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return h; };
const stateKey = () => { try { return [hash(localStorage.getItem(mods.K.KEY) || ''), hash(localStorage.getItem(HOLD_KEY) || ''), visitedStack(), V.S ? Object.keys(V.S.done || {}).length : 0, V.S ? Game.world(V.S).entries.length : 0].join('|'); } catch (e) { return String(Math.random()); } };
function draw(el) {
  const me = turnNow(); if (!me) return;
  const L = mods.T.TURNS, n = L.indexOf(me), of = L.length;
  el.innerHTML = L.map((x, i) => { const name = t('page.map.th.' + x.id), say = t('loop.threadAt', { n: i + 1, of, name }) + ' · ' + t(x.act === 'hold' ? 'loop.threadTold' : 'loop.threadPlayed') + (i === n ? ' · ' + t('loop.threadMe') : '');
    return '<a class="thd' + (x.act === 'hold' ? ' told' : '') + (i < n ? ' past' : '') + (i === n ? ' on' : '') + '" href="' + esc(turnIn(x) || '#/stack') + '" data-thread="' + esc(x.id) + '"' + (i === n ? ' aria-current="step"' : '') +
      ' title="' + esc(say) + '" aria-label="' + esc(say) + '"><i aria-hidden="true"></i><b aria-hidden="true">' + esc(name) + '</b>' + (i === n ? '<s aria-hidden="true">' + esc(t('loop.threadN', { n: n + 1, of })) + '</s>' : '') + '</a>'; }).join('');
  el.dataset.turn = me.id; el.hidden = false;
}
export function mountThread(el) {
  if (!el || el.dataset.mounted) return; el.dataset.mounted = '1';
  el.setAttribute('aria-label', t('loop.thread'));
  let key = null, tm = 0;
  const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
  const again = force => { const k = stateKey(); if (!force && k === key) return; key = k; draw(el); };
  /* what you keep changes as you play (a dial let go, a wall moved, a challenge won): read again a moment after a hand
     lets go, and on every move */
  const soon = () => { clearTimeout(tm); tm = setTimeout(() => idle(() => again(false)), 700); };
  Promise.all([turnModsIn(), needWords('pages')]).then(() => { again(true);
    addEventListener('hashchange', () => idle(() => again(true)));
    ['pointerup', 'change', 'keyup'].forEach(ev => document.addEventListener(ev, soon, { passive: true }));
    addEventListener('storage', soon); }, () => { /* the bar stays without the thread */ });
  /* for checks: the turn lit, and each mark's way in */
  window.__thread = { now: () => el.dataset.turn || null, marks: () => [...el.querySelectorAll('[data-thread]')].map(a => ({ id: a.dataset.thread, href: a.getAttribute('href'), on: a.getAttribute('aria-current') === 'step', told: a.classList.contains('told') })), again: () => again(true) };
}
