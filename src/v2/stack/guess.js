/* The guesses as dotted dials (#825; docs/ONE-WORLD.md, "Pins, dials and guesses"). The carry leans on guesses
   (src/engines/path.js ASSUMES, each held to its range in src/data/fidelity.js GUESSES); two of them are drawn at the
   machine rung of Your stack as used: what a cold plate takes off a chip (heat-limit, W/cm²) and the bits a second one
   bond between stacked tiers carries (bond-rate, on a scale of powers of ten). A guess is touched, never set: the dial
   is dotted, marked a guess, with the engine's value as a tick; while it is held the stack re-carries with assume (a
   what-if), and when it is let go it springs back. Nothing is kept: no fine setting, no address, no storage, no record,
   no ledger entry. HTML and one wiring function, no state of its own: the view (src/v2/stack/view.js) holds the
   what-if and drops it. */
import { t, fmtNum } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { statusMark } from '../fid.js';
import { GUESSES } from '../../data/fidelity.js';

/* the guesses drawn, in order; the phone draws the first alone (docs/PHONE.md) */
export const DIALS = ['heat-limit', 'bond-rate'];
/* a guess read on a scale of powers of ten */
const LOG = { 'bond-rate': true };
export const STEPS = 200;
const clamp01 = x => Math.min(1, Math.max(0, x));
/* the dial's position (0 to STEPS) for a value, and the value at a position, within the guess's range */
export function posOf(id, v) {
  const [a, b] = GUESSES[id].range;
  return Math.round(STEPS * clamp01(LOG[id] ? Math.log(v / a) / Math.log(b / a) : (v - a) / (b - a)));
}
export function valueAt(id, x) {
  const [a, b] = GUESSES[id].range, f = clamp01(x / STEPS);
  return LOG[id] ? a * Math.pow(b / a, f) : a + (b - a) * f;
}
/* the value in its own unit: W/cm² for the heat, gigabits a second for a bond */
export const unitOf = (id, v) => (id === 'bond-rate' ? t('sk.guess.unit.bond-rate', { v: fmtNum(v / 1e9, { maximumSignificantDigits: 2 }) }) : t('sk.guess.unit.heat-limit', { v: fmtNum(Math.round(v)) }));

/* one dotted dial: its name and the guess mark, the track with the engine's value as a tick, and the value now. now: the
   engine's value; v: the value shown (the engine's, or the one held) */
export function guessRow(id, now, v = now) {
  const n = posOf(id, now), x = posOf(id, v);
  return '<div class="sk-row sk-guess" data-guess="' + esc(id) + '"><span class="sk-lbl">' + esc(t('sk.guess.' + id)) + ' ' + statusMark('guess') + '</span>' +
    '<span class="sk-gtrack"><input type="range" class="sk-gin" data-guess="' + esc(id) + '" min="0" max="' + STEPS + '" step="1" value="' + x + '" data-now="' + n + '"' +
    ' aria-label="' + esc(t('sk.guess.aria', { name: t('sk.guess.' + id), now: unitOf(id, now) })) + '" aria-valuetext="' + esc(unitOf(id, v)) + '">' +
    '<i class="now" style="left:' + (100 * n / STEPS).toFixed(1) + '%" aria-hidden="true"></i></span><output class="sk-gout">' + esc(unitOf(id, v)) + '</output></div>';
}
/* the rows of the machine rung: the lead line, then the dials (on a phone, the first alone) */
export const guessRows = (now, phone) => '<p class="small muted sk-glead">' + esc(t('sk.guess.lead')) + '</p>' + DIALS.slice(0, phone ? 1 : DIALS.length).map(id => guessRow(id, now(id))).join('');

/* the dials under root, wired: hold(id, value) while one is moved, letGo() when it is let go (the pointer lifted, the
   focus gone, Escape). A held pointer or a key moves it; the dial itself springs back to the engine's tick */
export function wireGuess(root, hold, letGo) {
  let on = null;
  const show = (el, v) => { const row = el.closest('.sk-guess'), out = row && row.querySelector('.sk-gout'); if (out) out.textContent = unitOf(el.dataset.guess, v); el.setAttribute('aria-valuetext', unitOf(el.dataset.guess, v)); };
  const back = el => { el.value = el.dataset.now; show(el, valueAt(el.dataset.guess, +el.dataset.now)); };
  const release = () => { if (!on) return; const el = on; on = null; back(el); letGo(); };
  const isDial = el => el && el.classList && el.classList.contains('sk-gin');
  root.addEventListener('input', e => { if (!isDial(e.target)) return; on = e.target; const v = valueAt(on.dataset.guess, +on.value); show(on, v); hold(on.dataset.guess, v); });
  root.addEventListener('pointerup', e => { if (isDial(e.target)) release(); });
  root.addEventListener('pointercancel', e => { if (isDial(e.target)) release(); });
  root.addEventListener('focusout', e => { if (isDial(e.target)) release(); });
  root.addEventListener('keydown', e => { if (isDial(e.target) && e.key === 'Escape') release(); });
  return { release, held: () => !!on };
}
