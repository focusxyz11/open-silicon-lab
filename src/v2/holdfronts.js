/* The four fronts of the first page, read from the engines (#755, decided 2 December 2026). Each of the four walls leads
   to one real challenge played elsewhere in the lab and judged there by an engine (src/data/hold.js FRONTS): the leak to
   inventing a transistor (the switch engine, src/engines/switch.js, its attempts on the 60 mV front), the distance to
   arranging memory and logic (the block's front, geoEffFront in src/engines/lens.js, held at the chip where both
   its lenses live, #771), the power to the energy of one
   answer (the energy puzzle, src/engines/budget.js) and the price to growing an architecture (src/engines/arch.js).
   Every attempt is a ledger entry (src/engines/ledger.js), the visitor's own as drafts kept in this browser (src/v2/game.js
   world). A front moves when a result of the visitor's beats the field's (it stands on the ledger's front, or wins a need
   first) or beats their own best (a later attempt better than an earlier one on every count); never when a box is ticked
   or a dial is set (#668). Once moved, it stays moved (holdkit.js done).
   Loaded once the page has drawn, after the idle preload and the ledger (src/v2/hold.js fronts), so the first page
   loads no engine of its own. fill(root) writes each wall card's best and the field's, and counts the fronts moved. */
import { ledger, useLedger, switchAttemptsAt, frontAttemptsAt, attemptsAt, archAttempts } from '../engines/ledger.js';
import { geoEffFront } from '../engines/lens.js';
import { locale } from '../core/i18n.js';
import { load, world } from './game.js';
import { w, S, done } from './holdkit.js';
import { CHALS } from '../data/hold.js';

/* each front's attempts, in the order kept: its measures (all lower is better), whether it beats the field (on the
   ledger's front, or first to win), and the one number said on the card (for the price, more is better) */
const ATTEMPTS = {
  leak: W => switchAttemptsAt(W).filter(a => !a.guess).map(a => ({ id: a.id, top: a.state === 'front', m: [a.x, a.y], v: a.x })),
  distance: W => { const E = geoEffFront(); return frontAttemptsAt(W, 'eff.geo', p => { const r = E.at(p.p, p.n); return { x: r.energy, y: r.heat }; }).map(a => ({ id: a.id, top: a.state === 'front', m: [a.x, a.y], v: a.x })); },
  power: W => attemptsAt(W, 'energy').slice().sort((a, b) => (a.id < b.id ? -1 : 1)).map(e => ({ id: e.id, top: e.state === 'front', m: [e.facts.joules, e.facts.seconds, -e.facts.snrDb], v: e.facts.joules })),
  price: W => archAttempts(W).all.filter(e => e.facts && Array.isArray(e.facts.wins)).map(e => ({ id: e.id, top: e.state === 'first' || e.state === 'marks', m: [-e.facts.wins.length], v: e.facts.wins.length }))
};
const MORE = { price: true };
const beats = (o, a) => o.m.every((v, i) => v <= a.m[i]) && o.m.some((v, i) => v < a.m[i]);

/* one front as it stands: the field's attempts and best, the visitor's, and whether the visitor moved it */
export function frontOf(id, W, mine) {
  const A = ATTEMPTS[id](W), you = A.filter(a => mine.has(a.id)), field = A.filter(a => !mine.has(a.id));
  const best = L => (L.length ? L.reduce((b, a) => ((MORE[id] ? a.v > b.v : a.v < b.v) ? a : b)).v : null);
  const moved = you.some(a => a.top) || you.some((a, i) => you.slice(0, i).some(b => beats(a, b)));
  return { you: you.length, yours: best(you), field: field.length, best: best(field), moved };
}
/* the four, from the ledger and this browser's drafts */
export function read() {
  const s = load(localStorage), mine = new Set((s.drafts || []).map(d => d.id)), W = world(s);
  return Object.fromEntries(CHALS.map(id => [id, frontOf(id, W, mine)]));
}
const num = (v, d = 3) => new Intl.NumberFormat(locale(), { maximumSignificantDigits: d }).format(v);
/* the number said: the power's joules also in watt-hours, the unit Follow the joule gives its answer in (#779) */
const val = (id, v) => w('fr.' + id + '.v', { v: num(v), n: v, wh: num(v / 3600, 2) });

/* the ledger comes with the shell's idle preload; if it is not in yet, it is fetched once */
let entries = null;
export const ready = () => entries || (entries = ledger().length ? Promise.resolve() : fetch('community/ledger.json').then(r => (r.ok ? r.json() : [])).then(l => { if (!ledger().length) useLedger(l); }, () => { entries = null; }));
export function fill(root) {
  return ready().then(() => {
    let R; try { R = read(); } catch (e) { return; }
    for (const id of CHALS) { const f = R[id], box = root.querySelector('[data-fs="' + id + '"]'); if (f.moved) done(id); if (!box) continue;
      box.innerHTML = '<span><em>' + w('fr.you') + '</em><b>' + (f.you ? val(id, f.yours) : w('fr.mine0')) + '</b>' + (f.you ? '<small>' + w('fr.n', { n: f.you }) + '</small>' : '') + '</span><span><em>' + w('fr.field') + '</em><b>' + (f.field ? val(id, f.best) : w('fr.none')) + '</b>' + (f.field ? '<small>' + w('fr.n', { n: f.field }) + '</small>' : '') + '</span>' +
        (S.done[id] ? '<p class="fr-m">' + w('fr.moved') + '</p>' : '');
      box.closest('.card') && box.closest('.card').classList.toggle('moved', !!S.done[id]); }
  }, () => 0);
}
