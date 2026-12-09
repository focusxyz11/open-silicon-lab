/* The memory device a tier holds, drawn against its three judges (#1165; docs/PATH.md, "Memory devices and where
   memory sits"). The engine judges a tier's device since #697 (src/engines/tiers.js deviceOf): where it is made against
   how the tier is made, the writes a cell survives against what working memory needs in five years (WRITES × LIFE), and
   the hottest it keeps its data at against the chip's limit (T_MAX). Here each judge is one bar, passed or failed with
   its reason, read from the engine and never typed: made where (front end, back end, a wafer of its own; built in place
   takes only the back end), the writes on a scale of powers of ten with five years marked (a device no source gives the
   writes for drawn dashed, never guessed), and the heat with the chip's limit marked. Today's cell, the tier's own
   switches, is judged with the tier's matter and passes all three. The phone draws no bars: the verdict in one line
   (docs/PHONE.md). HTML and inline SVG, no state; every word t('sk.dev.…'), t('sk.cell.…') or t('sk.diff.why.…') in
   src/i18n/en/stack.json. Written by Claude Opus 5.5 in the nightly build, 9 December 2026. */
import { t, fmtNum } from '../../core/i18n.js';
import { esc } from '../../core/esc.js';
import { deviceOf, WRITES, LIFE, T_MAX, CELLS_DEFAULT } from '../../engines/tiers.js';
import { innovationFor } from '../../data/inventions.js';

/* where a device is made, in the order the bar draws them; the route that takes each (built in place: the back end alone) */
export const STAGES = ['front', 'back', 'bonded'];
const TAKES = { mono: ['back'], bond: STAGES };
/* the writes' scale, powers of ten, and the heat's, °C */
export const WRITES_LOG = [4, 16], HEAT_C = [25, 200];
const clamp01 = x => Math.min(1, Math.max(0, x));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/* a power of ten as it reads: 10⁶ */
export const pow10 = x => '10' + String(Math.round(Math.log10(x))).split('').map(c => SUP[+c] ?? '⁻').join('');
/* how long a cell lasts as working memory, written WRITES times a second, in its own unit */
export function lifeWords(s) {
  for (const [u, k] of [['y', 3.156e7], ['d', 86400], ['h', 3600], ['min', 60]]) if (s >= k) return t('sk.dev.t.' + u, { n: fmtNum(Math.round(s / k)) });
  return t('sk.dev.t.s', { n: fmtNum(Math.round(s)) });
}
/* the reason a device is refused, in words (the diffs say the same: src/v2/stack/diffs.js); the engine's unknown is the
   writes no source gives (sk.diff.why.unknown already means the heat of making a tier) */
export function whyWords(D) {
  if (!D || D.ok) return '';
  if (D.why === 'stage') return t('sk.diff.why.stage', { where: t('sk.dev.where.' + D.stage) });
  if (D.why === 'wear') return t('sk.diff.why.wear', { n: pow10(D.cycles), t: lifeWords(D.cycles / WRITES) });
  if (D.why === 'hot') return t('sk.diff.why.hot', { tmax: fmtNum(D.tmax), limit: fmtNum(D.limit) });
  return t('sk.diff.why.cycles');
}
/* the three judges of a device on a route, each { id, pass, fill (0 to 1, or null: no source), mark (0 to 1), say }, read
   from deviceOf and the entry's own device (whether it gives a heat of its own) */
export function judgesOf(cell, route) {
  const D = deviceOf(cell, route, 'cache'), own = D.cell === CELLS_DEFAULT, E = own ? null : innovationFor('cell', D.cell), dev = (E && E.device) || {};
  const takes = TAKES[route] || TAKES.bond, stage = own ? null : D.stage;
  const need = WRITES * LIFE, lg = v => clamp01((Math.log10(v) - WRITES_LOG[0]) / (WRITES_LOG[1] - WRITES_LOG[0])), hc = v => clamp01((v - HEAT_C[0]) / (HEAT_C[1] - HEAT_C[0]));
  const cycles = own ? Infinity : D.cycles;
  return { D, own, takes, judges: [
    { id: 'stage', pass: own || takes.includes(stage), stage, say: own ? t('sk.dev.stage.own') : t('sk.dev.stage.' + stage) + ' · ' + t('sk.dev.route.' + (route === 'mono' ? 'mono' : 'bond')) },
    { id: 'writes', pass: cycles != null && cycles >= need, fill: cycles == null ? null : cycles === Infinity ? 1 : lg(cycles), mark: lg(need),
      say: cycles == null ? t('sk.dev.nosource') : cycles === Infinity ? t('sk.dev.writes.none') : t('sk.dev.writes.n', { n: pow10(cycles), t: lifeWords(cycles / WRITES) }) },
    { id: 'heat', pass: D.tmax >= T_MAX, fill: hc(D.tmax), mark: hc(T_MAX),
      say: own || dev.tmax == null ? t('sk.dev.heat.chip', { t: fmtNum(T_MAX) }) : t('sk.dev.heat.n', { t: fmtNum(D.tmax) }) }] };
}
/* one judge's bar, an inline SVG stretched to its row: a track, the device's fill (dashed when no source gives it) and
   the mark it is held to; made where is three slots, the route's own outlined, the device's filled */
function barSvg(j, takes) {
  const svg = inner => '<svg class="sk-dbar2" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">' + inner + '</svg>';
  if (j.id === 'stage') return svg(STAGES.map((s, k) => '<rect class="' + (takes.includes(s) ? 'take' : 'shut') + (s === j.stage ? ' at' : '') + '" x="' + (k * 100 / 3 + 0.8).toFixed(2) + '" y="2" width="' + (100 / 3 - 1.6).toFixed(2) + '" height="8" rx="1.5"/>').join(''));
  const x = v => (v * 100).toFixed(2);
  return svg('<rect class="tr" x="0" y="5" width="100" height="2"/>' + (j.fill == null ? '<rect class="none" x="0.5" y="2.5" width="99" height="7" rx="1.5"/>' : '<rect class="fill" x="0" y="2.5" width="' + x(j.fill) + '" height="7" rx="1.5"/>') +
    '<rect class="mk" x="' + (j.mark * 100 - 0.6).toFixed(2) + '" y="0" width="1.2" height="12"/>');
}
/* the scale under a bar: made where's three names, the writes' ends and five years, the heat's ends and the chip's limit */
function scaleHtml(j) {
  if (j.id === 'stage') return '<span class="sc three">' + STAGES.map(s => '<i>' + esc(t('sk.dev.at.' + s)) + '</i>').join('') + '</span>';
  const ends = j.id === 'writes' ? [pow10(10 ** WRITES_LOG[0]), pow10(10 ** WRITES_LOG[1])] : [t('sk.dev.c', { t: fmtNum(HEAT_C[0]) }), t('sk.dev.c', { t: fmtNum(HEAT_C[1]) })];
  const mk = j.id === 'writes' ? t('sk.dev.need') : t('sk.dev.c', { t: fmtNum(T_MAX) });
  return '<span class="sc"><i>' + esc(ends[0]) + '</i><i class="m" style="left:' + (j.mark * 100).toFixed(1) + '%">' + esc(mk) + '</i><i>' + esc(ends[1]) + '</i></span>';
}
/* the picture (or, on a phone, the verdict in one line) for a tier's cell on its route */
export function deviceHtml(cell, route, phone) {
  const J = judgesOf(cell, route), D = J.D, verdict = D.ok ? t(J.own ? 'sk.dev.today' : 'sk.dev.ok') : t('sk.dev.no', { why: whyWords(D) });
  const head = '<div class="sk-dev' + (phone ? ' one' : '') + '" data-cell="' + esc(D.cell) + '" data-ok="' + D.ok + '" data-why="' + esc(D.why || '') + '">';
  if (phone) return head + '<p class="small sk-devsay' + (D.ok ? '' : ' no') + '">' + esc(verdict) + '</p></div>';
  return head + J.judges.map(j => '<div class="sk-dj' + (j.pass ? '' : ' no') + '" data-judge="' + j.id + '" data-pass="' + (j.pass ? 1 : 0) + '"' + (j.fill != null ? ' data-fill="' + j.fill.toFixed(4) + '"' : j.id === 'writes' ? ' data-fill="none"' : '') + '>' +
    '<span class="hd"><b>' + esc(t('sk.dev.' + j.id)) + '</b><em>' + esc(j.say) + '</em></span>' + barSvg(j, J.takes) + scaleHtml(j) + '</div>').join('') +
    '<p class="small sk-devsay' + (D.ok ? '' : ' no') + '">' + esc(verdict) + '</p></div>';
}
