/* Takes the discussion threads' pictures from the lab itself (#663): for each core question, its card's picture
   (#/q/<id>, the figure alone: it reads without the card around it) to docs/discuss/<id>/card.png, and the card's own
   ways out to docs/discuss/<id>/ways.json (a lit level with the lens on, a rung of your stack, the field's questions at
   their homes), so the threads' addresses are read from the card, never typed. Emergence gets its moment too: the same
   field just before and just after a way across first appears (before.png, card.png), and two small pictures of where
   it lives (level.png, stack.png). Run again whenever the card changes, then node docs/discuss/make.mjs.

   node docs/discuss/capture.mjs [id …]      (needs Playwright with Chromium, as npm run test:browser does)

   Written by Claude Opus 5.5 in the nightly build of 1 December 2026. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';
import { QUESTIONS } from '../../src/data/frame.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const DIR = new URL('./', import.meta.url);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : QUESTIONS.map(q => q.id);

const server = await serve(0), base = 'http://localhost:' + server.address().port + '/';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
/* 1000 px wide: the card's reading form, where the picture stands alone, not under the card's glass */
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce', deviceScaleFactor: 1 });
await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', 'dark'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
const ready = id => page.waitForFunction(id => { const c = window.__qcard; return !!c && c.state().q === id && c.state().drawn && c.state().frames > 0; }, id, { timeout: 60000 });
const settle = () => page.evaluate(() => document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))));
const shoot = async (id, file) => { await settle(); await page.locator('#qcard .qc-fig').screenshot({ path: new URL(id + '/' + file, DIR).pathname }); };

for (const id of ids) {
  mkdirSync(new URL(id + '/', DIR), { recursive: true });
  await page.goto('about:blank');
  await page.goto(base + 'index.html#/q/' + id);
  await ready(id);
  /* its ways out, as the card gives them */
  const ways = await page.evaluate(id => {
    const el = document.getElementById('qcard'), cells = [...el.querySelectorAll('.qc-foot [data-go]')];
    const lens = cells.filter(c => c.dataset.go.startsWith('#/on/' + id + '/')), level = lens.find(c => c.dataset.go.includes('/dive/')) || lens[0];   /* a level of the dive first: inside the chip */
    const rung = cells.find(c => c.dataset.go.startsWith('#/stack/'));
    return { card: '#/q/' + id,
      level: level ? { href: level.dataset.go, name: level.dataset.name, place: level.dataset.place } : null,
      rung: rung ? { href: rung.dataset.go, name: rung.dataset.name } : null,
      asks: [...el.querySelectorAll('.qc-asks a.qc-ask')].map(a => a.getAttribute('href')) };
  }, id);
  writeFileSync(new URL(id + '/ways.json', DIR), JSON.stringify(ways, null, 1) + '\n');
  if (id === 'emerge') {
    /* the moment a way across first appears, for the card's own field */
    const at = await page.evaluate(async () => { const E = await import('/src/engines/emerge.js'), s = window.__qcard.state(), n = Math.round(2 + s.u * 38), th = E.threshold(n, 1); return { lo: Math.floor(th * 100) / 100, hi: Math.ceil(th * 100 + 1e-9) / 100 }; });
    await page.evaluate(v => window.__qcard.set(window.__qcard.state().u, v), at.lo); await shoot(id, 'before.png');
    await page.evaluate(v => window.__qcard.set(window.__qcard.state().u, v), at.hi); await shoot(id, 'card.png');
  } else await shoot(id, 'card.png');
  /* Emergence: where it lives, in two small pictures */
  if (id === 'emerge') for (const [k, w] of [['level', ways.level], ['stack', ways.rung]]) {
    if (!w) continue;
    const thumb = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce', deviceScaleFactor: 0.5 });   /* the desktop's view, at half size */
    await thumb.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', 'dark'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await thumb.goto(base + 'index.html' + w.href);
    await thumb.waitForFunction(() => !document.querySelector('.loading:not([hidden])'), null, { timeout: 60000 }).catch(() => {});
    await thumb.waitForTimeout(12000);   /* a 3D level settles its light; nothing to poll for in a still picture */
    await thumb.screenshot({ path: new URL(id + '/' + k + '.png', DIR).pathname });
    await thumb.close();
  }
  console.log('took', id);
}
await browser.close();
server.close();
