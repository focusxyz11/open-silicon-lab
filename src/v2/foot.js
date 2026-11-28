/* The lab's ways in, in the bar and at the foot of the page.
   In the bar, beside the loop, three of them (drawWays): the island, the Map, your stack, each its mark and its word,
   the one you are on lit.
   The lab's footer, one for every page that ends (the Map, Your log, the reading pages, the first page): the less
   important things, kept out of the way of the picture. Who you are here (Your log, with how far you have come), the
   ways in, the lab itself (its sources, the record of the build, a problem to report, the open port for AI), and how to
   join. Two densities of the same list: the whole footer at the foot of a page that scrolls (footHtml), and one line
   where the first page's story ends on its last picture (footLine, src/v2/holdisle.js), since the picture is the
   camera there.
   footHtml({ done, of, here }): done and of, the challenges done of all (none: Your log alone); here, the address now,
   whose link is marked as the page you are on. Its Report a problem opens Break it, as ⚑ in the bar does. */
import { t } from '../core/i18n.js';
/* the lab's home (the same as REPO in src/data/weave.js, which the first page does not load) */
export const REPO = 'https://github.com/focusxyz11/open-silicon-lab';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const out = (href, word) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(word) + ' <span aria-hidden="true">↗</span></a>';
/* where the numbers come from: every figure with its source, the date it was checked and its kind */
export const SOURCES = REPO + '/blob/main/src/data/facts.json';
/* the ways in: the lab's pages that are a whole view of it */
export const WAYS = [['first', '#/'], ['island', '#/island'], ['map', '#/log'], ['stack', '#/stack'], ['blueprint', '#/blueprint'], ['stations', '#/stations'], ['whatif', '#/whatif']];

export function footHtml(o = {}) {
  const here = o.here || '', cur = h => (h === here ? ' aria-current="page"' : '');
  const inner = (href, word) => '<a href="' + esc(href) + '"' + cur(href) + '>' + esc(word) + '</a>';
  const meter = Number.isFinite(o.of) && o.of > 0 ? '<span class="lf-m" aria-hidden="true"><i style="width:' + (100 * Math.min(1, (o.done || 0) / o.of)).toFixed(1) + '%"></i></span><span class="lf-n">' + esc(t('foot.logN', { n: o.done || 0, of: o.of })) + '</span>' : '';
  const col = (k, links) => '<div class="lf-col"><h2>' + esc(t('foot.' + k)) + '</h2>' + links.join('') + '</div>';
  return '<footer class="labfoot" aria-label="' + esc(t('foot.aria')) + '"><div class="lf-in">' +
    '<div class="lf-me"><a class="lf-brand" href="#/"><svg class="mark" viewBox="0 0 60 60" aria-hidden="true"><path class="mk-fr" d="M30 5H5v50h50V30"/><rect class="mk-cell" x="40" width="20" height="20"/></svg><b>' + esc(t('ui.lab')) + '</b></a>' +
      '<p>' + esc(t('foot.line')) + '</p>' +
      '<a class="lf-log" href="#/you"' + cur('#/you') + '><b>' + esc(t('foot.log')) + '</b>' + meter + '<span class="lf-go" aria-hidden="true">→</span></a></div>' +
    col('ways', WAYS.map(([k, h]) => inner(h, t('foot.' + k)))) +
    col('lab', [out(SOURCES, t('foot.sources')), inner('#/build', t('foot.build')), '<button type="button" data-foot-break>' + esc(t('foot.report')) + '</button>', out(REPO + '/blob/main/docs/MCP.md', t('foot.port'))]) +
    col('join', [out(REPO, 'GitHub'), out(REPO + '/blob/main/CONTRIBUTING.md', t('foot.contrib')), out(REPO + '/blob/main/LICENSE', t('foot.mit'))]) +   // i18n-ok: GitHub is a name
    '</div></footer>';
}

/* the same, as one line: its links in the order they matter most, the sources first (a button where the page has a
   sheet of its own) */
export function footLine(sources) {
  return [sources ? '<button type="button" class="bbtn mono" data-foot-src>' + esc(t('foot.sources')) + '</button>' : out(SOURCES, t('foot.sources')),
    '<a href="#/you">' + esc(t('foot.log')) + '</a>', out(REPO, 'GitHub'), out(REPO + '/blob/main/CONTRIBUTING.md', t('foot.contrib')), '<a href="' + esc(REPO + '/blob/main/LICENSE') + '" target="_blank" rel="noopener">' + esc(t('foot.mit')) + '</a>'].join('');   // i18n-ok: GitHub is a name
}

/* ---- the bar's three ways in (index.html: #islebtn, #logbtn, #stackbtn). Their marks, drawn in the bar's ink with one
   stroke in the lab's blue: an island on the water; the cut through the ground the Map is drawn as (the ground line,
   and shafts dug down from it); a stack of blocks, each standing on the one below ---- */
const svgOf = d => '<svg class="wym" viewBox="0 0 16 16" aria-hidden="true">' + d + '</svg>';
const BAR = [['islebtn', 'island', svgOf('<path d="M2.6 9.6c0-3.1 2.4-5.4 5.6-5.4 3 0 5.2 1.8 5.2 4.3 0 2.5-2.4 3.4-5.3 3.4-3.1 0-5.5-.4-5.5-2.3z"/><path d="M1 14h14" class="wy-w"/>')],
  ['logbtn', 'map', svgOf('<path d="M1 3.5h14"/><path d="M3.5 3.5v10M8 3.5v6M12.5 3.5v8" class="wy-s"/>'), 'log'],
  ['stackbtn', 'stack', svgOf('<rect x="2" y="11" width="12" height="3"/><rect x="3.5" y="6.5" width="9" height="3"/><rect x="5" y="2" width="6" height="3" class="wy-t"/>')]];
let drawn = '';
/* drawn again only when the words change (a new language); k, the view now (the first part of the address), lights its way */
export function drawWays(k) {
  if (typeof document === 'undefined') return;
  const key = BAR.map(([, w]) => t('loop.' + w) + t('loop.' + w + 'K')).join();
  for (const [id, w, mark, route] of BAR) { const a = document.getElementById(id); if (!a) continue;
    if (key !== drawn) { a.innerHTML = mark + '<span class="lg">' + esc(t('loop.' + w)) + '</span>'; a.title = t('loop.' + w + 'K'); }
    if (k !== undefined) a.setAttribute('aria-current', k === (route || w) ? 'page' : 'false'); }
  drawn = key;
}
/* Report a problem, at the foot, is ⚑ in the bar: Break it, opened at the page you are on */
if (typeof document !== 'undefined') document.addEventListener('click', e => { const f = e.target.closest && e.target.closest('[data-foot-break]'); if (!f) return;
  e.preventDefault(); const b = document.getElementById('breakbtn'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); });
