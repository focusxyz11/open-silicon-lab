import { S } from './shared.mjs';

export const about = 'Break it on desktop and phone: the report kept as a ledger entry, standing on the island; a design kept from the commons opening its part\'s model card on demand';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  /* Break it: on every screen, on a phone too, anyone reports what is wrong at the place they saw it; it is kept as a
     draft entry of the ledger with the one link that opens it on GitHub, and a report without a name is refused in words */
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'break it ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await page.goto(base + 'index.html#/line/print');
    await page.waitForSelector('#breakbtn', { timeout: 30000 }).catch(() => problems.push(tag + ': no Break it button'));
    /* on every screen the flag stands in the bar, never floating over what is under it */
    await page.waitForFunction(() => { const f = document.getElementById('breakbtn').getBoundingClientRect(), b = document.querySelector('.bar').getBoundingClientRect(); return f.width > 0 && f.top >= b.top && f.bottom <= b.bottom && f.left >= b.left && f.right <= b.right; }, null, { timeout: 10000 }).catch(() => problems.push(tag + ': the Break it flag is not in the bar'));
    await page.waitForTimeout(1500);
    await page.click('#breakbtn').catch(() => problems.push(tag + ': Break it cannot be tapped'));
    await page.waitForSelector('#breakp:not([hidden]) [data-breakwords]', { timeout: 5000 }).catch(() => problems.push(tag + ': the panel did not open'));
    /* it says where you are in words, the address kept beside them for checks (#1068) */
    if (!(await page.evaluate(() => { const e = document.querySelector('#breakp .here'); return !!e && e.dataset.at === '#/line/print' && e.textContent.trim().length > 3 && !/#\//.test(e.textContent); }))) problems.push(tag + ': the panel does not say where you are, in words');
    /* no kind is chosen for you: Keep it without one asks for one (#1068) */
    if (await page.evaluate(() => document.querySelectorAll('#breakp [data-say][aria-pressed="true"]').length)) problems.push(tag + ': the panel opens with a kind already chosen');
    await page.fill('[data-breakwords]', 'Next step did nothing the first time I pressed it.').catch(() => {});
    await page.waitForFunction(() => { const k = document.querySelector('#breakp [data-breakkeep]'); if (k && !document.querySelector('#breakp .err')) k.click(); const e = document.querySelector('#breakp .err'); return !!e && document.querySelector('#breakp [data-breakwords]').value.length > 10; }, null, { timeout: 10000 })
      .catch(() => problems.push(tag + ': a report without a kind was not asked for one, or lost its words'));
    await page.click('[data-say="broken"]').catch(() => {});
    await page.click('[data-breakkeep]').catch(() => {});
    if (!(await page.$('#breakp .err'))) problems.push(tag + ': a report without a name was not refused');
    await page.fill('[data-sign]', 'A tester').catch(() => {}); await page.fill('[data-breakwords]', 'Next step did nothing the first time I pressed it.').catch(() => {});
    await page.click('[data-say="broken"]').catch(() => {}); await page.click('[data-breakkeep]').catch(() => {});
    const href = await page.getAttribute('#breakp [data-send]', 'href').catch(() => '');
    if (!/\/new\/main\/community\/ledger\?filename=\d{4}-\d{2}-\d{2}-report-/.test(href || '')) problems.push(tag + ': the report was not kept as an entry with its link');
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(tag + ': sideways scrolling with the panel open');
    /* it never stays over what you go to: a press outside it closes it, and so does a move (#1068) */
    await page.waitForFunction(() => { const p = document.getElementById('breakp'); if (!p.hidden) document.querySelector('.bar .brand, .bar').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return p.hidden; }, null, { timeout: 10000 })
      .catch(() => problems.push(tag + ': a press outside the panel does not close it'));
    await page.click('#breakbtn').catch(() => {});
    await page.waitForFunction(() => { const p = document.getElementById('breakp'); if (!p.hidden && location.hash !== '#/line/crystal') location.hash = '#/line/crystal'; return p.hidden; }, null, { timeout: 10000 })
      .catch(() => problems.push(tag + ': moving to another address leaves the panel open'));
    await page.evaluate(() => { location.hash = '#/line/print'; });
    /* the report is the layer above, never an object in the world (docs/WORLD.md, "The world, and the layer above it", #1269):
       nothing stands for it on the island, and Break it, opened where it was seen, lists it */
    if (w > 700) { await page.evaluate(() => { location.hash = '#/island'; });
      await page.waitForSelector('#mapCanvas:not([hidden])', { timeout: 30000 }).catch(() => {});
      if (await page.evaluate(() => !!document.querySelector('#mapLabels .poi3.report'))) problems.push(tag + ': a report stands in the island\'s world');
      await page.evaluate(() => { location.hash = '#/line/print'; });
      await page.waitForFunction(() => { const p = document.getElementById('breakp'); if (p.hidden) document.getElementById('breakbtn').click(); return !p.hidden && !!p.querySelector('.reports li'); }, null, { timeout: 20000 }).catch(() => problems.push(tag + ': Break it where the report was seen does not list it')); }
    await page.close();
  }
  /* a report from an encoded address is filed at that address, read plainly; Escape on a button in the panel closes the
     panel only, never the view behind it (#369) */
  { const tag = 'break it, encoded'; S.at = tag; const ep = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    ep.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await ep.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await ep.goto(base + 'index.html#/do/job%3Acore');
    await ep.waitForFunction(() => { const p = document.getElementById('breakp'); if (p && p.hidden) document.getElementById('breakbtn').click(); return !!p && !p.hidden && (p.querySelector('.here') || { dataset: {} }).dataset.at === '#/do/job:core'; }, null, { timeout: 30000, polling: 1000 })
      .catch(async () => problems.push(tag + ': the report is filed at ' + await ep.evaluate(() => (document.querySelector('#breakp .here') || { dataset: {} }).dataset.at).catch(() => '?')));
    await ep.waitForFunction(() => { const p = document.getElementById('breakp'), b = p.querySelector('[data-say]'); if (!p.hidden && b) { b.focus(); b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); } return p.hidden; }, null, { timeout: 20000, polling: 1000 })
      .catch(() => problems.push(tag + ': Escape does not close the panel'));
    if (await ep.evaluate(() => location.hash) !== '#/do/job%3Acore') problems.push(tag + ': Escape in the panel also moved the view');
    await ep.close(); }
  /* the commons names the part an entry makes (#961): a design kept for an open piece (the voter) gets, under its slip,
     the part it makes by the id the ledger's checks name it by, with the design engine's card, drawn by the one renderer
     (src/v2/modelcard.js), which is fetched with its sheet only when the slip's part is first opened */
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'commons: a part\'s card ' + w; S.at = tag;
    const cp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true }));
      if (!localStorage.getItem('osl-world-v1')) localStorage.setItem('osl-world-v1', JSON.stringify({ codes: { vote: 'y = (a & (b | c)) | (b & c);' } })); } catch (e) { /* no storage */ } });
    await cp.goto(base + 'index.html#/do/job:safety');
    const kept = await cp.waitForFunction(() => { if (!location.hash.startsWith('#/do/job:safety')) location.hash = '#/do/job:safety';
      if (document.querySelector('.slip [data-slippart]')) return true;
      const k = document.querySelector('[data-keep]'), c = document.querySelector('[data-check]');
      if (k) { const n = k.closest('.keep').querySelector('[data-sign]'); if (n && !n.value) n.value = 'Smoke'; k.click(); } else if (c) c.click();
      return false; }, null, { timeout: 90000, polling: 1000 }).then(() => true, () => false);
    if (!kept) { problems.push(tag + ': a right design kept for an open piece shows no part under its slip'); await cp.close(); continue; }
    if (await cp.evaluate(() => performance.getEntriesByType('resource').some(r => /\/modelcard\.(js|css)$/.test(r.name)) || !!document.querySelector('link[data-css="modelcard"]')))
      problems.push(tag + ': the model card was fetched before the slip\'s part was opened');
    const card = await cp.waitForFunction(() => { const d = document.querySelector('.slip details[data-slippart]'); if (!d) return false;
      if (!d.open) d.querySelector('summary').click();
      const m = d.querySelector('[data-skmade]');
      return d.open && !!m && !!m.querySelector('li.own code') && !!d.querySelector('[data-skmodel="design"]') && !!document.querySelector('link[data-css="modelcard"]') && document.documentElement.scrollWidth <= innerWidth + 1; }, null, { timeout: 30000, polling: 1000 }).then(() => true, () => false);
    if (!card) problems.push(tag + ': the slip\'s part does not open the model card with its lineage and the design engine (or scrolls sideways)');
    else if (!(await cp.evaluate(async () => { const R = await import('./src/engines/reality.js'), m = document.querySelector('.slip [data-slippart] [data-skmade]');
      return m.dataset.skmade === R.partIdOf('vote', 'y = (a & (b | c)) | (b & c);') && m.querySelector('li.own code').textContent === m.dataset.skmade; }).catch(() => false)))
      problems.push(tag + ': the slip names another part than the one the ledger\'s checks name the design by');
    await cp.close();
  }
}
