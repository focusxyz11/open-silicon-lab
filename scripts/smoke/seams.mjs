import { S } from './shared.mjs';

export const about = 'a fresh visitor crosses a seam and its leak rises; What if? between the islands';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  const tag = 'motion';
  /* the questions from the field (src/data/questions.js): crossing a seam raises the leak on it, and its card opens;
     under Ask at a level, the questions people were stuck on there come first */
  /* a fresh visitor (a new page, its own storage): earlier steps here crossed seams already, and a leak rises only
     the first time */
{ const fp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
  fp.on('pageerror', e => problems.push(tag + ' (seams): ' + e.message));
  await fp.goto(base + 'index.html#/line/test'); await fp.waitForTimeout(9000);
  await fp.evaluate(() => { location.hash = '#/line/pkg'; });
  await fp.waitForFunction(() => { const s = document.querySelector('.seamnote'); return !!s && !s.hidden && !!s.querySelector('[data-field="package"]'); }, null, { timeout: 30000 }).catch(() => problems.push(tag + ': crossing a seam does not raise its leak'));
  await fp.evaluate(() => { const b = document.querySelector('.seamnote [data-field]'); if (b) b.click(); });
  await fp.waitForSelector('.fieldx', { timeout: 10000 }).catch(() => problems.push(tag + ': a question from the field does not open its card'));
  /* a move inside a view counts as one by the address (#367): ↓ from the block to the gate with the dock raises the fetch
     leak, and the gate is kept among the places you have been (the Map's marks) */
  await fp.goto(base + 'index.html#/dive/block');
  await fp.waitForFunction(() => { const b = document.querySelector('#diveui .dock [data-key="next"]'); if (b && location.hash === '#/dive/block') b.click(); const s = document.querySelector('.seamnote');
    return location.hash === '#/dive/gate' && !!s && !s.hidden && !!s.querySelector('[data-field="fetch"]'); }, null, { timeout: 60000, polling: 1500 }).catch(() => problems.push(tag + ': ↓ from the block to the gate inside the dive does not raise the fetch leak'));
  if (!(await fp.evaluate(() => { try { return !!JSON.parse(localStorage.getItem('osl-been') || '{}')['#/dive/gate']; } catch (e) { return false; } }))) problems.push(tag + ': a level reached inside the dive is not kept for the Map');
  /* What if? between the islands: a scenario moves the levers, the change lands on other islands, and one of
     them shows the chain back to the lever */
  await fp.goto(base + 'index.html#/whatif');
  await fp.waitForSelector('#sheet .wflevers [data-wf-lever]', { timeout: 120000 }).catch(() => problems.push(tag + ': What if? does not show its levers'));
  await fp.evaluate(() => { const b = document.querySelector('[data-wf-preset="squeeze"]'); if (b) b.click(); });
  await fp.waitForFunction(() => document.querySelectorAll('#sheet .wfland').length >= 5, null, { timeout: 15000 }).catch(() => problems.push(tag + ': the memory squeeze does not reach the other islands'));
  await fp.evaluate(() => { const b = document.querySelector('#sheet [data-wf-pick="phones"]'); if (b) b.click(); });
  await fp.evaluate(() => { const b = document.querySelector('#sheet [data-wf-ind="devprice"]'); if (b) b.click(); });
  await fp.waitForFunction(() => document.querySelectorAll('#sheet .wfchain li').length >= 3, null, { timeout: 10000 }).catch(() => problems.push(tag + ': a change on the phones does not trace back to its lever'));
  await fp.evaluate(() => { location.hash = '#/island'; });
  await fp.waitForFunction(() => !document.querySelector('#mapLabels .wf3') || [...document.querySelectorAll('#mapLabels .wf3')].every(e => e.style.opacity === '0'), null, { timeout: 10000 }).catch(() => problems.push(tag + ': What if? stays on the island after leaving it'));
    await fp.close(); }
  /* Body and world has its question from the field at the car (#564): its lens, opened by its mark, offers Moravec's
     question, and the question opens its card */
{ const mp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
  mp.on('pageerror', e => problems.push(tag + ' (field at the car): ' + e.message));
  await mp.goto(base + 'index.html#/dive/car');
  await mp.waitForFunction(() => {
    const card = document.querySelector('.fieldx'); if (card) return !!card.querySelector('a[href*="9780674576186"]');
    const f = document.querySelector('[data-field="moravec"]'); if (f) { f.click(); return false; }
    const m = document.querySelector('.mark3[data-lens="body"]'); if (m && m.getAttribute('aria-pressed') !== 'true') m.click();
    return false; }, null, { timeout: 90000, polling: 1500 }).catch(() => problems.push(tag + ': at the car, Body and world does not open Moravec\'s question'));
  await mp.close(); }
  /* Emergence has its question from the field at the block (#564): its lens, opened by its mark, repaints the block
     and offers Hopfield's question, and the question opens its card */
{ const hp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
  hp.on('pageerror', e => problems.push(tag + ' (field at the block): ' + e.message));
  await hp.goto(base + 'index.html#/dive/block');
  await hp.waitForFunction(() => {
    const card = document.querySelector('.fieldx'); if (card) return !!card.querySelector('a[href*="pnas.79.8.2554"]');
    const f = document.querySelector('#diveui'); if (!f || f.hidden) return false;
    const ask = f.querySelector('.modes3 [data-mode="ask"]'); if (ask && ask.getAttribute('aria-selected') !== 'true') { ask.click(); return false; }
    const m = f.querySelector('.mark3[data-lens="emerge"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
    if (!document.querySelector('.lenspaint:not([hidden]) svg[data-lens="emerge"]')) return false;
    const q = document.querySelector('[data-field="hopfield"]'); if (q) q.click();
    return false; }, null, { timeout: 90000, polling: 1500 }).catch(() => problems.push(tag + ': at the block, Emergence does not repaint it and open Hopfield\'s question'));
  await hp.close(); }
  /* What if? on a phone folds its sheet to the lever under the finger, so the sea shows the change (#605); let go and
     it comes back */
{ const wp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  wp.on('pageerror', e => problems.push(tag + ' (what if phone): ' + e.message));
  await wp.goto(base + 'index.html#/whatif');
  await wp.waitForSelector('#sheet [data-wf-lever]', { timeout: 120000 }).catch(() => problems.push(tag + ': What if? on a phone does not show its levers'));
  const b = await wp.evaluate(() => { const b = document.querySelector('#sheet [data-wf-lever]').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  await wp.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await wp.mouse.down(); await wp.mouse.move(b.x + b.w * 0.8, b.y + b.h / 2, { steps: 5 });
  await wp.waitForFunction(() => { const s = document.querySelector('#sheet'), r = s.getBoundingClientRect(); return s.classList.contains('wfhold') && r.top > innerHeight * 0.7 && document.querySelectorAll('#sheet .wfl:not(.held)').length === 4 && [...document.querySelectorAll('#sheet .wfl:not(.held)')].every(e => !e.offsetParent) && document.documentElement.scrollWidth <= innerWidth; }, null, { timeout: 15000 }).catch(() => problems.push(tag + ': on a phone a lever held does not fold the sheet to it, nor leave the sea in sight'));
  await wp.mouse.up();
  await wp.waitForFunction(() => { const s = document.querySelector('#sheet'); return !s.classList.contains('wfhold') && [...document.querySelectorAll('#sheet .wfl')].every(e => e.offsetParent) && document.documentElement.scrollWidth <= innerWidth; }, null, { timeout: 15000 }).catch(() => problems.push(tag + ': on a phone the sheet does not come back when the lever is let go'));
  await wp.close(); }
}
