// Live speed: the first page of opensilicon.cc as a visitor on a slow phone sees it, after each deploy. No AI, no API
// cost. The budgets the tests keep on the files (docs/ARCHITECTURE.md, "What loads when": under 420 KB of JavaScript
// before the idle preload, base.css and hold.css under 60 KB) are measured here on the live site, over a slow network
// with a slowed processor, with the time until the biggest picture is drawn (LCP). Over a line: one issue per measure,
// never filed twice (open, or filed in the last 14 days). Owner, 8 December 2026 (#998, docs/WORKFLOW.md).
//   BASE=http://localhost:8000/ node scripts/ai/speed.mjs     (anyone; E=<chromium path> to choose the browser)
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const BASE = process.env.BASE || 'https://opensilicon.cc/';
const LINES = { lcp: 4000, js: 420 * 1024, css: 60 * 1024 }; // LCP over 4 s is "poor" (web.dev); the bytes are the lab's own budgets
const RUNS = 3;                                               // the middle of three, so one slow moment does not file an issue

async function once(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 }); // "slow 4G", as Lighthouse
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => {
    window.__lcp = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await p.goto(BASE, { waitUntil: 'load', timeout: 90000 });
  await p.waitForTimeout(1500);
  const m = await p.evaluate(() => {
    const load = performance.getEntriesByType('navigation')[0];
    const before = performance.getEntriesByType('resource').filter(r => r.startTime <= load.loadEventEnd);
    const sum = (f, k) => before.filter(f).reduce((a, r) => a + (r[k] || 0), 0);
    const js = r => r.initiatorType === 'script' || /\.m?js(\?|$)/.test(r.name);
    const css = r => /\.css(\?|$)/.test(r.name);
    return { lcp: Math.round(window.__lcp), load: Math.round(load.loadEventEnd), js: sum(js, 'decodedBodySize'), jsWire: sum(js, 'transferSize'), css: sum(css, 'decodedBodySize'), files: before.length };
  });
  await ctx.close();
  return m;
}

const b = await chromium.launch(process.env.E ? { executablePath: process.env.E } : {});
const runs = [];
for (let i = 0; i < RUNS; i++) runs.push(await once(b));
await b.close();
const mid = k => runs.map(r => r[k]).sort((x, y) => x - y)[Math.floor(RUNS / 2)];
const r = { lcp: mid('lcp'), load: mid('load'), js: mid('js'), jsWire: mid('jsWire'), css: mid('css'), files: mid('files') };
const kb = n => `${(n / 1024).toFixed(1)} KB`;
const table = `| Measure (390 px phone, slow 4G, processor slowed 4×; the middle of ${RUNS} visits) | Value | Line |\n|---|---|---|\n` +
  `| Biggest picture drawn (LCP) | ${(r.lcp / 1000).toFixed(2)} s | ${LINES.lcp / 1000} s |\n| Page loaded | ${(r.load / 1000).toFixed(2)} s | |\n` +
  `| JavaScript before load | ${kb(r.js)} (${kb(r.jsWire)} sent) | ${kb(LINES.js)} |\n| Styles before load | ${kb(r.css)} | ${kb(LINES.css)} |\n| Files before load | ${r.files} | |`;
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Live speed\n\n${table}\n`);

const over = [];
if (r.lcp > LINES.lcp) over.push(['lcp', `the first page draws its biggest picture after ${(r.lcp / 1000).toFixed(1)} s`]);
if (r.js > LINES.js) over.push(['js', `${kb(r.js)} of JavaScript before load, over the 420 KB budget`]);
if (r.css > LINES.css) over.push(['css', `${kb(r.css)} of styles before load, over the 60 KB budget`]);
if (!over.length || !process.env.GH_TOKEN) process.exit(0);

const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8' });
const repo = process.env.GITHUB_REPOSITORY || 'focusxyz11/open-silicon-lab';
const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
const seen = JSON.parse(gh('issue', 'list', '-R', repo, '--state', 'all', '--search', `"Live speed" in:title created:>=${since}`, '--limit', '50', '--json', 'title')).map(i => i.title.toLowerCase());
for (const [key, what] of over) {
  const title = `[Task] Live speed (${key} on a slow phone): ${what}`;
  if (seen.some(t => t.includes(`live speed (${key} on a slow phone)`))) continue;
  gh('issue', 'create', '-R', repo, '--title', title, '--label', 'task', '--body',
    `After a deploy, the first page of ${BASE} was measured as a visitor on a slow phone sees it (scripts/ai/speed.mjs, no AI):\n\n${table}\n\nThe byte budgets are the lab's own (docs/ARCHITECTURE.md, "What loads when"); LCP over 4 s is "poor" by web.dev's measure. Find what grew (the last few deploys) and bring it back under the line.`);
}
