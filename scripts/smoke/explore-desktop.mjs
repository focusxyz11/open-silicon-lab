import { explore } from './walk.mjs';
import { S } from './shared.mjs';

export const about = 'the chip world at 1280 px, light: the loop, the first challenge, the worlds and their tries, every 3D level, the dives, the commons, the frame, the bench, the board; the island\'s handles and lens bar';

export default async () => { await explore('explore desktop', { width: 1280, height: 800 }, 'light'); await handles(); await grain(); await cardApart(); };

/* the island's handles (#371): your chip carried by the pin it stands at and let go, then a place's name tapped opens
   that place (the press on the pin once swallowed the next tap on any name); the pin tapped without moving opens its
   place; and the lens bar shows the lens that is on after What if? lends the island its own and gives yours back */
async function handles() {
  const { browser3d, base, problems } = S, tag = 'explore desktop: the island\'s handles';
  S.at = tag; const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); } catch (e) { /* no storage */ } });
  page.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await page.goto(base + 'index.html#/island');
  /* where the pin and the factory's name are on the island, once both show */
  const at = async () => { await page.waitForFunction(() => { if (location.hash !== '#/island') location.hash = '#/island'; const p = document.querySelector('#mapLabels .pin3.here'), f = document.querySelector('#mapLabels .place3[data-place="fab"]');
      return !!p && !!f && p.getBoundingClientRect().width > 0 && f.getBoundingClientRect().width > 0; }, null, { timeout: 60000, polling: 500 }).catch(() => {});
    return page.evaluate(() => { const r = e => { const b = e && e.getBoundingClientRect(); return b && b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null; }, pin = document.querySelector('#mapLabels .pin3.here');
      return { place: pin && pin.dataset.place, pin: r(pin), fab: r(document.querySelector('#mapLabels .place3[data-place="fab"]')) }; }); };
  /* carried a little way onto open ground and let go, then the factory's name: the factory opens */
  let carried = false;
  for (let i = 0; i < 5 && !carried; i++) { const p = await at(); if (!p.pin || !p.fab) continue;
    await page.mouse.move(p.pin.x, p.pin.y); await page.mouse.down(); await page.mouse.move(p.pin.x + 40, p.pin.y + 110, { steps: 6 }); await page.mouse.up();
    await page.mouse.click(p.fab.x, p.fab.y);
    carried = await page.waitForFunction(() => location.hash === '#/place/fab', null, { timeout: 8000 }).then(() => true, () => false); }
  if (!carried) problems.push(tag + ': after your chip is carried by its pin, tapping a place\'s name does not open that place');
  /* the pin tapped without moving opens the place of the step your chip is at */
  await page.reload();
  let opened = false;
  for (let i = 0; i < 5 && !opened; i++) { const p = await at(); if (!p.pin) continue;
    await page.mouse.click(p.pin.x, p.pin.y);
    opened = await page.waitForFunction(place => location.hash === '#/place/' + place, p.place, { timeout: 8000 }).then(() => true, () => false); }
  if (!opened) problems.push(tag + ': a tap on the pin your chip stands at does not open its place');
  /* a lens on, What if? opened and closed: the lens comes back, the bar shows it, and tapping it again turns it off */
  await page.evaluate(() => { location.hash = '#/island'; });
  await page.waitForFunction(() => { const b = document.querySelector('.lensbar [data-lens="heat"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return !!document.querySelector('.lensbar [data-lens="heat"][aria-pressed="true"]'); }, null, { timeout: 30000, polling: 500 })
    .catch(() => problems.push(tag + ': the heat lens does not come on'));
  await page.evaluate(() => { location.hash = '#/whatif'; });
  await page.waitForFunction(() => document.getElementById('sheet').classList.contains('whatif') && !document.getElementById('sheet').hidden, null, { timeout: 30000 }).catch(() => problems.push(tag + ': What if? does not open'));
  await page.evaluate(() => { location.hash = '#/island'; });
  await page.waitForFunction(() => !document.getElementById('sheet').classList.contains('whatif') && !!document.querySelector('.lensbar [data-lens="heat"][aria-pressed="true"]'), null, { timeout: 30000 })
    .catch(() => problems.push(tag + ': after What if? closes, the lens bar does not show the lens you had on'));
  await page.evaluate(() => { const b = document.querySelector('.lensbar [data-lens="heat"]'); if (b) b.click(); });
  await page.waitForFunction(() => !!document.querySelector('.lensbar [data-lens="look"][aria-pressed="true"]'), null, { timeout: 10000 })
    .catch(() => problems.push(tag + ': after What if?, tapping the lens the bar shows pressed does not turn it off'));
  /* every lens says its name without a hover (#381) */
  await page.mouse.move(640, 760);
  await page.waitForFunction(() => { const n = [...document.querySelectorAll('.lensbar [data-lens] .nm')]; return n.length === 5 && n.every(e => e.getBoundingClientRect().width > 0 && e.textContent.trim()); }, null, { timeout: 10000 })
    .catch(() => problems.push(tag + ': the lens buttons do not all show their names'));
  /* zoomed out, the island's places fold into one name, and it stays a name: it once took the first page's .home and
     covered the whole picture */
  const far = await page.waitForFunction(() => {
    const cv = document.getElementById('mapCanvas');
    if (cv) cv.dispatchEvent(new WheelEvent('wheel', { deltaY: 400, clientX: innerWidth * 0.8, clientY: innerHeight * 0.6, bubbles: true, cancelable: true }));
    const n = document.querySelector('#mapLabels .place3.homeisle'), b = n && n.getBoundingClientRect();
    return n && n.style.opacity !== '0' && b.width > 0 ? { w: b.width, h: b.height } : false;
  }, null, { timeout: 30000, polling: 300 }).then(h => h.jsonValue(), () => null);
  if (!far) problems.push(tag + ': zoomed out, the island\'s one name does not show');
  else if (far.w > 400 || far.h > 80) problems.push(tag + ': zoomed out, the island\'s one name covers the picture (' + Math.round(far.w) + ' x ' + Math.round(far.h) + ' px)');
  await page.close();
}

/* how sure, on the dive's levels (#618): the block, an idea drawn, wears the grain of an idea, and so does the gate since
   the dive is an Intuition view whose marks describe its pictures (#877); with no level computed, the rail draws no
   model horizon */
async function grain() {
  const { browser3d, base, problems } = S, tag = 'explore desktop: grain on the dive';
  S.at = tag; const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); } catch (e) { /* no storage */ } });
  page.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await page.goto(base + 'index.html#/dive/block');
  const at = (level, want) => page.waitForFunction(([lv, g]) => {
    if (location.hash.split('?')[0] !== '#/dive/' + lv) location.hash = '#/dive/' + lv;
    const el = document.querySelector('.divegrain'), b = el && !el.hidden && el.getBoundingClientRect();
    return !!b && b.width > 100 && el.dataset.level === lv && Math.abs(+getComputedStyle(el).opacity - g) < 0.01;
  }, [level, want], { timeout: 60000, polling: 500 }).then(() => true, () => false);
  if (!(await at('block', 0.22))) problems.push(tag + ': the block, an idea drawn, does not wear the grain of an idea');
  const hz = await page.evaluate(() => { const li = document.querySelector('.rail2 li.hz'); return li ? li.title || 'drawn' : null; });
  if (hz) problems.push(tag + ': the rail draws a model horizon on the dive, where no level is computed (' + hz + ')');
  if (!(await at('gate', 0.22))) problems.push(tag + ': the gate, an idea drawn, does not wear the grain of an idea');
  await page.close();
}

/* "Start with a question" never lies under the side panel (#1101, #1102, #1104-#1107: the check after deploy once shot one
   page reused for every address, so the card of the island showed under the panel of the page before; fixed by #1054):
   from a challenge's page, at 1280 px, dark and light, the way back to the island leaves the card clear of the panel
   (hidden, or apart), and an address that names no challenge opens the island with the card and no panel */
async function cardApart() {
  const { browser3d, base, problems } = S;
  for (const scheme of ['dark', 'light']) {
    const tag = 'explore desktop: the intro card and the panel ' + scheme, page = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: scheme, reducedMotion: 'reduce' });
    S.at = tag; page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/do/token-energy');
    await page.waitForFunction(() => { const s = document.querySelector('#placeui'); return !!s && !s.hidden && s.getBoundingClientRect().width > 100; }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': the challenge\'s panel does not open'));
    /* the card and the panel, whatever is on the page: never overlapping boxes while both are drawn */
    const apart = () => { const vis = e => { const r = e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden && e.getBoundingClientRect(); return r && r.width > 0 ? r : null; };
      const h = vis(document.querySelector('#hero')), ps = [...document.querySelectorAll('#sheet, #placeui')].map(vis).filter(Boolean);
      return !h || ps.every(p => h.right <= p.left + 0.5 || p.right <= h.left + 0.5 || h.bottom <= p.top + 0.5 || p.bottom <= h.top + 0.5); };
    for (const hash of ['#/do/token-energy', '#/island', '#/do/token-energy', '#/do/no-such-challenge']) {
      const ok = await page.waitForFunction(([hs, f]) => { if (location.hash !== hs) location.hash = hs; return location.hash === hs && new Function('return (' + f + ')()')(); }, [hash, apart.toString()], { timeout: 30000, polling: 500 }).then(() => true, () => false);
      if (!ok) problems.push(tag + ': at ' + hash + ' the intro card lies under the panel');
    }
    await page.close();
  }
}
