/* What you did on a core question's card, kept in this browser for your log (#549): the design kept on Only humans
   ({ k }: which of the thousand that pass, from 0) and the line drawn on The next Moore's law ({ v }: its slider, 0..1,
   a doubling every 1/v years, never below 0.03, as src/v2/qcpics2.js draws it). Written by the card (src/v2/qcard.js),
   read for your log by src/v2/game.js cardsKept and drawn there by src/v2/glue/pages.js. No words here, and no ledger
   entry yet: a thing kept is read whole or not at all. */
export const KEPT_KEY = 'osl-cards';
const OK = { human: o => Number.isInteger(o.k) && o.k >= 0 && o.k < 1000, moore: o => typeof o.v === 'number' && o.v >= 0 && o.v <= 1 };
export function keptOf(store) {
  let o = null; try { o = JSON.parse(store.getItem(KEPT_KEY) || 'null'); } catch (e) { o = null; }
  const out = {}; if (o && typeof o === 'object') for (const k of Object.keys(OK)) if (o[k] && typeof o[k] === 'object' && OK[k](o[k])) out[k] = o[k];
  return out;
}
/* keep what you did on a card (v), or forget it (null) */
export function keepOn(store, q, v) {
  if (!OK[q]) return;
  const o = keptOf(store); if (v && OK[q](v)) o[q] = v; else delete o[q];
  try { store.setItem(KEPT_KEY, JSON.stringify(o)); } catch (e) { /* no storage: nothing is kept */ }
}
/* the doubling a line drawn on The next Moore's law says, in years (Infinity: it never doubles again) */
export const doublingOf = v => (v < 0.03 ? Infinity : 1 / v);
