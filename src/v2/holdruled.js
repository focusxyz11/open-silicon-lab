/* Ruled out: the leak wall's second side (#734, decided 1 December 2026, #707). Beside the ways past the wall, what the
   community has shown closed, credited as a record is. Three strengths, drawn apart: ruled out by physics (a bound no
   switch of its kind can pass), ruled out by sweep (the engine has tried every case it knows), and tried and failed
   (attempts kept in the ledger that lost); only the first two count as closed. Each names its assumptions, and a new
   season of the engine can reopen it (src/engines/arch.js VERSION, the season the ledger replays in).
   - physics: the 60 mV per tenfold line, src/engines/switch.js swingLimit() at room temperature (T_ROOM): no switch that
     works by heat lifting charges over a barrier turns on more steeply; the mechanisms that avoid it are the ways past.
   - sweep: every material, the shapes it can take (shapesFor) and every way of switching, through switchOf(); those that
     never turn off cleanly (clean false: less than DECADES tenfolds between on and off) are closed.
   - tried and failed: the switch attempts the ledger keeps that others beat, and the guesses (switchAttemptsAt). A switch
     that leaks is refused before it is an entry (src/engines/ledger.js), so this side holds only switches that worked
     and lost; when there are none it says so, and nothing is made up.
   Loaded only when the side is opened (src/v2/holdcard.js); its look is in src/styles/holdcard.css.
   show(box) draws the side into box. */
import * as SW from '../engines/switch.js';
import { switchAttemptsAt } from '../engines/ledger.js';
import { load, world } from './game.js';
import { esc } from '../core/esc.js';
import { locale } from '../core/i18n.js';
import { w, nf } from './holdkit.js';
import { ready } from './holdfronts.js';

/* the engine's sweep: for each material, how many of its cases (shape by way of switching) leak when off */
export function sweep() {
  const rows = []; let of = 0, n = 0;
  for (const mat of SW.MATERIAL_IDS) { let k = 0, all = 0;
    for (const shape of SW.shapesFor(SW.materialOf(mat))) for (const mech of SW.MECH_IDS) { all++; if (!SW.switchOf({ mat, shape, mech }).clean) k++; }
    of += all; n += k; if (k) rows.push({ mat, n: k, all }); }
  return { of, n, rows };
}
/* the three strengths, as they stand */
export function ruled(W) {
  const A = switchAttemptsAt(W);
  return { physics: { mv: SW.swingLimit(), T: SW.T_ROOM }, sweep: sweep(), tried: A.filter(a => a.state !== 'front'), season: W.version, decades: SW.DECADES };
}

const one = v => (Math.round(v * 10) / 10).toLocaleString(locale());
const part = (k, closed, body, a) => '<div class="rl-s' + (closed ? ' shut' : '') + '"><p class="rl-k mono"><b>' + w('ruled.' + k + '.k') + '</b><span>' + w(closed ? 'ruled.closed' : 'ruled.open') + '</span></p>' + body + (a ? '<p class="rl-a">' + a + '</p>' : '') + '</div>';
export const show = box => ready().then(() => draw(box));
function draw(box) {
  let R; try { const s = load(localStorage); R = ruled(world(s)); } catch (e) { return; }
  const P = R.physics, Sw = R.sweep;
  const rows = Sw.rows.map(r => '<li>' + w(r.n === r.all ? 'ruled.mat' : 'ruled.matn', { mat: w('ruled.m.' + r.mat), n: r.n, all: r.all }) + '</li>').join('');
  const tried = R.tried.length ? '<ul>' + R.tried.slice(0, 4).map(a => '<li>' + w(a.state === 'guess' ? 'ruled.tried.guess' : 'ruled.tried.row', { by: esc(a.by), mv: one(a.x) }) + '</li>').join('') + '</ul>' : '<p class="rl-d">' + w('ruled.tried.none') + '</p>';
  box.innerHTML = '<p class="rl-l">' + w('ruled.lead') + '</p>' +
    part('phys', true, '<p class="rl-d">' + w('ruled.phys', { mv: one(P.mv) }) + '</p>', w('ruled.phys.a', { t: P.T })) +
    part('sweep', true, '<p class="rl-d">' + w('ruled.sweep', { of: Sw.of, n: Sw.n }) + '</p>' + (rows ? '<ul>' + rows + '</ul>' : ''), w('ruled.sweep.a', { t: P.T, x: nf(Math.pow(10, R.decades)), s: R.season })) +
    part('tried', false, '<p class="rl-d">' + w('ruled.tried') + '</p>' + tried, '');
}
