/* The lab's footer, at the foot of the Map (and as one line where the first page's story ends): the less important
   things, kept out of the way of the picture. GitHub itself is in the bar (index.html). Who you are here (Your log, with how far you have come), the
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
    '<div class="lf-me"><a class="lf-brand" href="#/"><svg class="mark" viewBox="0 0 60 60" aria-hidden="true"><path class="mk-t" d="M30 28L52 39L30 50L8 39Z"/><path d="M8 39L30 50V57L8 46Z"/><path class="mk-r" d="M30 50L52 39V46L30 57Z"/><path class="mk-cell" d="M30 32L43 38.5L30 45L17 38.5Z"/><path class="mk-lid" d="M8 39L30 28L39.3 10.2L17.3 21.2Z"/><path d="M17.3 21.2L39.3 10.2V7.2L17.3 18.2Z"/><path class="mk-h" d="M8 39L30 28"/></svg><b>' + esc(t('ui.lab')) + '</b></a>' +
      '<p>' + esc(t('foot.line')) + '</p>' +
      '<a class="lf-log" href="#/you"' + cur('#/you') + '><b>' + esc(t('foot.log')) + '</b>' + meter + '<span class="lf-go" aria-hidden="true">→</span></a></div>' +
    col('ways', WAYS.map(([k, h]) => inner(h, t('foot.' + k)))) +
    col('lab', [out(SOURCES, t('foot.sources')), inner('#/build', t('foot.build')), '<button type="button" data-foot-break>' + esc(t('foot.report')) + '</button>', out(REPO + '/blob/main/docs/MCP.md', t('foot.port'))]) +
    col('join', [out(REPO + '/blob/main/CONTRIBUTING.md', t('foot.contrib')), out(REPO + '/blob/main/LICENSE', t('foot.mit'))]) +
    '</div></footer>';
}

/* the same, as one line: its links in the order they matter most, the sources first (a button where the page has a
   sheet of its own) */
export function footLine(sources) {
  return [sources ? '<button type="button" class="bbtn mono" data-foot-src>' + esc(t('foot.sources')) + '</button>' : out(SOURCES, t('foot.sources')),
    out(REPO, 'GitHub'), out(REPO + '/blob/main/CONTRIBUTING.md', t('foot.contrib')), '<a href="' + esc(REPO + '/blob/main/LICENSE') + '" target="_blank" rel="noopener">' + esc(t('foot.mit')) + '</a>'].join('');   // i18n-ok: GitHub is a name
}

/* Report a problem, at the foot, is ⚑ in the bar: Break it, opened at the page you are on */
if (typeof document !== 'undefined') document.addEventListener('click', e => { const f = e.target.closest && e.target.closest('[data-foot-break]'); if (!f) return;
  e.preventDefault(); const b = document.getElementById('breakbtn'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); });
