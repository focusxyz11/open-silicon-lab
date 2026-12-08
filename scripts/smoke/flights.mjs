import { S } from './shared.mjs';

export const about = 'the data centre\'s way in and its flight into the chip; a link to a level landing on it, and a challenge\'s card shown at once; the rack\'s and the building\'s challenges played in the flight, from their address and tapped in the island\'s panel, and a lens at the rack leading to the one played there; going inside the studio opening the die as designed, and a bench\'s way up back to it; the phone\'s and the car\'s flights into their chips';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  const tag = 'motion';
  /* a page of its own, so its moves do not mix with the zooms counted below */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', e => problems.push(tag + ' (way in): ' + e.message));
  /* the way in is on the picture (src/v2/frame.js): inside the data centre, the button over the scene goes one level
     deeper, and at the chip, scrolling on carries the flight into it */
    await page.goto(base + 'index.html#/place/datacentre/2');
  await page.waitForFunction(() => { const b = document.querySelector('#placeui .wayin:not([hidden]) .wigo'); if (b && location.hash === '#/place/datacentre/2') b.click(); return location.hash === '#/place/datacentre/3'; }, null, { timeout: 150000, polling: 3000 }).catch(() => problems.push(tag + ': the way in on the picture does not go deeper in the data centre'));
  await page.evaluate(() => { location.hash = '#/place/datacentre/5'; });
  /* every arrival the page announces is kept, so a quick one is not missed between two polls */
  await page.evaluate(() => { window.arrivals = []; new MutationObserver(() => { const a = document.documentElement.dataset.arrive; if (a) window.arrivals.push(a); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-arrive'] }); });
  await page.waitForFunction(() => { const c = document.getElementById('placeCanvas'); if (c && location.hash === '#/place/datacentre/5') { c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); } return location.hash === '#/dive/chip'; }, null, { timeout: 90000, polling: 3000 }).catch(() => problems.push(tag + ': going on past the chip does not carry the flight into it'));
  /* the chip you land on is the chip you saw: the dive's chip comes down from where the flight ended (data-arrive while
     the camera moves), then rests with its names, the memory stacked beside it among them (a slow software renderer
     may then keep the flat drawing: the names are shown in 3D on the page above) */
  await page.waitForFunction(() => window.arrivals.includes('chip'), null, { timeout: 60000, polling: 500 })
    .catch(() => problems.push(tag + ': the dive\'s chip does not come down from where the flight ended'));
  await page.waitForFunction(() => !document.documentElement.dataset.arrive && !!document.querySelector('#l3-chip [data-part3="hbm"]'), null, { timeout: 60000, polling: 500 })
    .catch(() => problems.push(tag + ': the dive\'s chip does not come to rest with the memory beside it'));
    await page.close(); }
  /* the factory and its line, one camera (#465): going inside the factory on the island flies the camera to the line's
     own eye over its first station's machine, and the line starts there (the page's zoom is then only a dissolve of the
     same picture: data-hand); its way up comes back out the same way, the island starting where the line's camera was.
     Every zoom the page makes is kept with whether it was such a hand-off. A page of its own */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } }), tg = 'factory line';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.addInitScript(() => { localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); window.ZOOMS = []; const o = document.startViewTransition && document.startViewTransition.bind(document); if (!o) return;
      document.startViewTransition = f => { const d = document.documentElement.dataset; window.ZOOMS.push(d.move + ('hand' in d ? '+hand' : '')); return o(f); }; });
    await page.goto(base + 'index.html#/place/fab');
    await page.waitForFunction(() => document.querySelectorAll('#mapLabels .tool3[data-place="fab"]').length === 6 && !!document.querySelector('#sheet:not([hidden]) [data-deeper]'), null, { timeout: 90000, polling: 500 })
      .catch(() => problems.push(tg + ': the open factory does not name its tools and offer the way in'));
    await page.waitForFunction(() => { const b = document.querySelector('#sheet:not([hidden]) [data-deeper]'); if (b && location.hash === '#/place/fab') b.click(); return location.hash === '#/line/clean'; }, null, { timeout: 90000, polling: 2000 })
      .catch(() => problems.push(tg + ': going inside the factory does not land on the line\'s first station'));
    await page.waitForFunction(() => !document.getElementById('diveui').hidden && !!document.querySelector('#diveui .homebtn') && !!document.querySelector('#diveui .dock .line') && !document.documentElement.dataset.move, null, { timeout: 90000, polling: 500 })
      .catch(() => problems.push(tg + ': the line never finished opening from the island'));
    const zin = await page.evaluate(() => window.ZOOMS.slice());
    if (zin[zin.length - 1] !== 'in+hand') problems.push(tg + ': going inside the factory was not one camera into the line (' + zin.join() + ')');
    /* unsteady on a slow runner (CI, in+hand,out; #970): the island starts from the line's camera only once the line
       has drawn in 3D (src/app/world.js pose3d: until its 3D has loaded and drawn a frame, the line is the flat stations,
       with no camera to hand back), and the way up was taken before that. Waiting a second and a half after the 3D
       loaded was not enough where software drawing puts seconds between frames, so the frames themselves are counted:
       the way up is taken once the line's 3D is there and two frames have been drawn since (each counted after the
       line's own drawing in that frame), and the zooms are read once the way out has made its own */
    const zn = zin.length;
    await page.waitForFunction(() => { const a = document.querySelector('#diveui .homebtn'), c = document.getElementById('diveCanvas');
      if (c && c.classList.contains('over3d') && window.lineFrames == null) { window.lineFrames = 0; const f = () => { if (++window.lineFrames < 2) requestAnimationFrame(f); }; requestAnimationFrame(f); }
      if (a && location.hash === '#/line/clean' && window.lineFrames >= 2) a.click(); return location.hash === '#/place/fab'; }, null, { timeout: 120000, polling: 2000 })
      .catch(() => problems.push(tg + ': the line\'s way up does not come back to the factory'));
    await page.waitForFunction(zn => window.ZOOMS.length > zn && !document.documentElement.dataset.move && !document.getElementById('mapCanvas').hidden && !!document.querySelector('#sheet:not([hidden]) [data-deeper]'), zn, { timeout: 90000, polling: 500 })
      .catch(() => problems.push(tg + ': back from the line, the factory does not open on the island'));
    const zout = await page.evaluate(() => window.ZOOMS.slice());
    if (zout[zout.length - 1] !== 'out+hand') problems.push(tg + ': coming back out of the line was not one camera onto the island (' + zout.join() + ')');
    await page.close(); }
  /* a link to a level lands on it (#375): opened fresh at the chip, the flight starts there, and the address says the
     chip from the start, never a level passed on the way (each address the page takes is kept, so none is missed
     between two polls); the chip's own names come up on the picture */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } }), tg = 'deep link';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.addInitScript(() => { const seen = window.addresses = []; const keep = () => { if (seen[seen.length - 1] !== location.hash) seen.push(location.hash); };
      ['pushState', 'replaceState'].forEach(k => { const f = history[k]; history[k] = function (...a) { const r = f.apply(this, a); keep(); return r; }; });
      addEventListener('hashchange', keep); keep(); });
    await page.goto(base + 'index.html#/place/datacentre/5');
    await page.waitForFunction(() => { const l = document.querySelector('#placeLabels [data-hl="hbm"]'); return location.hash === '#/place/datacentre/5' && !!l && l.style.opacity !== '0' && !!document.querySelector('#placeui [data-rail="chip"][aria-current]'); }, null, { timeout: 150000, polling: 500 })
      .catch(() => problems.push(tg + ': opened at the data centre\'s chip, the flight does not come to the chip with its names'));
    const seen = await page.evaluate(() => window.addresses.filter(h => h !== '#/place/datacentre/5'));
    if (seen.length) problems.push(tg + ': opened at the data centre\'s chip, the address passes other levels on the way (' + seen.join(' ') + ')');
    await page.close(); }
  /* a challenge played on the island shows its card at once (#375): while its lab is still on the way (held back
     here), the panel already says the challenge, its title and its goal, with the island behind; once the lab comes,
     the challenge is played in the same panel */
  { const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), tg = 'challenge card';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    let release = null; const held = new Promise(r => { release = r; });
    await page.route(/\/src\/v2\/labs\/[a-z0-9-]+\.js/, r => held.then(() => r.continue()));
    await page.goto(base + 'index.html#/do/halt');
    await page.waitForFunction(() => { const s = document.getElementById('sheet'), w = s && !s.hidden && s.querySelector('.chwait[data-wait="halt"]'); return !!w && !!w.querySelector('.ch-t') && w.querySelector('.ch-t').textContent.trim().length > 0 && !!w.querySelector('.goal'); }, null, { timeout: 120000, polling: 500 })
      .catch(() => problems.push(tg + ': while its lab loads, the panel of a challenge on the island does not say the challenge'));
    release();
    await page.waitForFunction(() => !!document.querySelector('#sheet:not([hidden]) .player[data-ch="halt"]'), null, { timeout: 120000, polling: 500 })
      .catch(() => problems.push(tg + ': once its lab has come, the challenge on the island is not played in its panel'));
    await page.close(); }
  /* a challenge at a level the flight draws is played in the flight (#930): energy per token at the rack, the cluster
     at the building, each card in the flight's dock at once with its level lit on the rail, on a desktop and a phone;
     going back from the card shows the flight's Look. A page of its own per screen */
  for (const [w, h, scheme] of [[1280, 800, 'dark'], [390, 844, 'light']]) {
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: w < 500, hasTouch: w < 500 }), tg = 'challenge in the flight at ' + w + ' px';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.addInitScript(() => { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    for (const [id, lv] of [['token-energy', 'rack'], ['cluster', 'campus']]) {
      S.at = tg + ' ' + id;
      await page.goto(base + 'index.html#/do/' + id);
      await page.waitForFunction(([id, lv]) => { if (location.hash !== '#/do/' + id) location.hash = '#/do/' + id; const u = document.getElementById('placeui');
        return !!u && !u.hidden && !!u.querySelector('.dock .player[data-ch="' + id + '"]') && !!u.querySelector('[data-rail="' + lv + '"][aria-current]'); }, [id, lv], { timeout: 150000, polling: 1000 })
        .catch(() => problems.push(tg + ': #/do/' + id + ' is not played in the data centre\'s flight at its level (' + lv + ')'));
    }
    await page.waitForFunction(() => { const b = document.querySelector('#placeui .dock .player[data-ch="cluster"] [data-back]'); if (b) b.click();
      const u = document.getElementById('placeui'); return !!u && !u.hidden && !u.querySelector('.dock .player') && !!u.querySelector('.dock .line'); }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tg + ': going back from the cluster\'s card does not show the flight\'s Look'));
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tg + ': the flight with a challenge scrolls sideways');
    await page.close(); }
  /* a lens met at the rack leads to the challenge played there (#944): with Ask open in the flight at the rack,
     Efficiency's lens names Energy per token among what to play here, and tapping it plays it in the flight, at the rack.
     A page of its own */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }), tg = 'a lens at the rack';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.addInitScript(() => { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await page.goto(base + 'index.html#/place/datacentre/2');
    /* the whole move is redone until it lands (the flight's arrival may put the card back to Look): Ask, the lens, the
       challenge it names; window.sawLens keeps whether the lens ever named it, for the message */
    const ok = await page.waitForFunction(() => { const u = document.getElementById('placeui'); if (!u || u.hidden) return false;
      if (location.hash === '#/do/token-energy') return !!u.querySelector('.dock .player[data-ch="token-energy"]') && !!u.querySelector('[data-rail="rack"][aria-current]');
      /* a lens picked is in the address (#/on/eff/…, #616) */
      if (!/^#(\/on\/[^/]+)?\/place\/datacentre\/2$/.test(location.hash)) { location.hash = '#/place/datacentre/2'; return false; }
      const ask = u.querySelector('.modes3 [data-mode="ask"]'); if (ask && ask.getAttribute('aria-selected') !== 'true') { ask.click(); return false; }
      const m = u.querySelector('.mark3[data-lens="eff"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
      const a = u.querySelector('.dock .qlcard a.dochip[href="#/do/token-energy"]'); if (a) { window.sawLens = true; a.click(); } return false; }, null, { timeout: 180000, polling: 1000 }).then(() => true, () => false);
    if (!ok) problems.push(tg + ': ' + (await page.evaluate(() => !!window.sawLens) ? 'the lens\'s Energy per token is not played in the flight at the rack' : 'Efficiency\'s lens at the rack does not name Energy per token to play here'));
    await page.close(); }
  /* one studio (#267, #506): Go inside the studio on the island opens your chip as designed, the die, and a bench's way
     up comes back to the die at the level its step shows. A page of its own */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } }), tg = 'studio';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.goto(base + 'index.html#/place/studio');
    await page.waitForFunction(() => { if (location.hash === '#/place/studio') { const b = document.querySelector('#sheet:not([hidden]) [data-deeper]'); if (b) b.click(); }
      const c = document.getElementById('studioCanvas'); return location.hash === '#/studio/chip' && !c.hidden && c.dataset.level === 'chip' && !c.dataset.flying; }, null, { timeout: 150000, polling: 3000 }).catch(() => problems.push(tg + ': going inside the studio on the island does not open the die as designed'));
    if (!(await page.evaluate(() => { const r = document.querySelector('#studioui .rail2 [aria-current]'); return !!r && r.dataset.rail === 'chip'; }))) problems.push(tg + ': on the die the rail does not say the chip');
    await page.goto(base + 'index.html#/bench/gates');
    await page.waitForFunction(() => { const u = document.querySelector('#diveui .homebtn'); if (u && location.hash === '#/bench/gates' && u.getAttribute('href') === '#/studio/gate') u.click(); const c = document.getElementById('studioCanvas'); return location.hash === '#/studio/gate' && !c.hidden && c.dataset.level === 'gate'; }, null, { timeout: 60000, polling: 2000 })
      .catch(() => problems.push(tg + ': stepping out of the gates\' bench does not return to the die at the gate'));
    await page.close(); }
  /* a phone is flown through like the data centre (src/v2/phone3d-flight.js): going inside the phone island opens the
     flight, the way in on the picture goes deeper, and going on past the chip carries the flight into the dive's phone
     chip, which comes down from where the flight ended */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', e => problems.push(tag + ' (phone flight): ' + e.message));
    await page.goto(base + 'index.html#/place/phones');
    await page.waitForFunction(() => { if (location.hash === '#/place/phones') { const b = document.querySelector('#sheet:not([hidden]) [data-deeper]') || document.querySelector('#sheet:not([hidden]) a[href="#/place/phones/0"]'); if (b) b.click(); }
      return location.hash === '#/place/phones/0' && !document.getElementById('flyui').hidden; }, null, { timeout: 150000, polling: 3000 }).catch(() => problems.push(tag + ': going inside the phone island does not open its flight'));
    await page.waitForFunction(() => { const b = document.querySelector('#flyui .wayin:not([hidden]) .wigo'); if (b && location.hash === '#/place/phones/0') b.click(); return location.hash === '#/place/phones/1'; }, null, { timeout: 90000, polling: 3000 }).catch(() => problems.push(tag + ': the way in on the picture does not go deeper in the phone'));
    await page.waitForFunction(() => !!document.querySelector('#flyui .seek [data-seek="battery"][data-hl="battery"]'), null, { timeout: 90000, polling: 1000 }).catch(() => problems.push(tag + ': inside the phone, the card does not name the battery among the parts to look at'));
    await page.evaluate(() => { location.hash = '#/place/phones/3'; window.arrivals = []; new MutationObserver(() => { const a = document.documentElement.dataset.arrive; if (a) window.arrivals.push(a); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-arrive'] }); });
    await page.waitForFunction(() => { const c = document.getElementById('flyCanvas'); if (c && location.hash === '#/place/phones/3') { c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); } return location.hash === '#/dive/soc/phone'; }, null, { timeout: 90000, polling: 3000 }).catch(() => problems.push(tag + ': going on past the phone\'s chip does not carry the flight into it'));
    await page.waitForFunction(() => window.arrivals.includes('soc'), null, { timeout: 60000, polling: 500 }).catch(() => problems.push(tag + ': the dive\'s phone chip does not come down from where the flight ended'));
    await page.close(); }
  /* and so is a car (src/v2/car3d-flight.js): going inside the car island opens its flight, the way in on the picture
     goes deeper (the cabin cut away, its card naming the battery), the control unit's card names its chip, and going on
     past the chip carries the flight into the dive's car chip, which comes down from where the flight ended */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', e => problems.push(tag + ' (car flight): ' + e.message));
    await page.goto(base + 'index.html#/place/cars');
    await page.waitForFunction(() => { if (location.hash === '#/place/cars') { const b = document.querySelector('#sheet:not([hidden]) [data-deeper]') || document.querySelector('#sheet:not([hidden]) a[href="#/place/cars/0"]'); if (b) b.click(); }
      return location.hash === '#/place/cars/0' && !document.getElementById('carui').hidden; }, null, { timeout: 150000, polling: 3000 }).catch(() => problems.push(tag + ': going inside the car island does not open its flight'));
    await page.waitForFunction(() => { const b = document.querySelector('#carui .wayin:not([hidden]) .wigo'); if (b && location.hash === '#/place/cars/0') b.click(); return location.hash === '#/place/cars/1'; }, null, { timeout: 90000, polling: 3000 }).catch(() => problems.push(tag + ': the way in on the picture does not go deeper in the car'));
    await page.waitForFunction(() => !!document.querySelector('#carui .here2 [data-hl="battery"]'), null, { timeout: 90000, polling: 1000 }).catch(() => problems.push(tag + ': inside the car, the card does not name the battery'));
    await page.waitForFunction(() => { const b = document.querySelector('#carui [data-lvgo="2"]'); if (b && location.hash === '#/place/cars/1') b.click(); return location.hash === '#/place/cars/2' && !!document.querySelector('#carui .here2 [data-hl="mcu"]'); }, null, { timeout: 90000, polling: 3000 }).catch(() => problems.push(tag + ': the car\'s control unit does not open with its chip named'));
    await page.evaluate(() => { location.hash = '#/place/cars/3'; window.arrivals = []; new MutationObserver(() => { const a = document.documentElement.dataset.arrive; if (a) window.arrivals.push(a); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-arrive'] }); });
    await page.waitForFunction(() => { const c = document.getElementById('carCanvas'); if (c && location.hash === '#/place/cars/3') { c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); } return location.hash === '#/dive/mcu/car'; }, null, { timeout: 90000, polling: 3000 }).catch(() => problems.push(tag + ': going on past the car\'s chip does not carry the flight into it'));
    await page.waitForFunction(() => window.arrivals.includes('mcu'), null, { timeout: 60000, polling: 500 }).catch(() => problems.push(tag + ': the dive\'s car chip does not come down from where the flight ended'));
    await page.close(); }
  /* one place a challenge is played (#949): tapped in the island's data centre panel (Do), the rack's and the building's
     challenges open in the flight at their level, as #/do/<id> does; a challenge played elsewhere (quantize) still plays
     in the panel. A page of its own */
  { const page = await browser3d.newPage({ viewport: { width: 1280, height: 800 } }), tg = 'challenge from the island\'s panel';
    page.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await page.addInitScript(() => { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    for (const [id, lv] of [['token-energy', 'rack'], ['cluster', 'campus']]) {
      S.at = tg + ' ' + id;
      await page.goto(base + 'index.html#/place/datacentre');
      await page.waitForFunction(id => { if (location.hash === '#/place/datacentre') { const s = document.querySelector('#sheet:not([hidden])'), c = s && s.querySelector('[data-open="' + id + '"]'), d = s && s.querySelector('[data-door="do"]'); if (c) c.click(); else if (d) d.click(); }
        const u = document.getElementById('placeui');
        return location.hash === '#/do/' + id && !!u && !u.hidden && !!u.querySelector('.dock .player[data-ch="' + id + '"]') && !document.querySelector('#sheet:not([hidden]) .player[data-ch="' + id + '"]'); }, id, { timeout: 150000, polling: 2000 })
        .catch(() => problems.push(tg + ': ' + id + ' tapped in the data centre\'s panel is not played in the flight'));
      if (!(await page.evaluate(lv => !!document.querySelector('#placeui [data-rail="' + lv + '"][aria-current]'), lv))) problems.push(tg + ': ' + id + ' from the panel does not light its level (' + lv + ') on the flight\'s rail');
    }
    S.at = tg + ' quantize';
    await page.goto(base + 'index.html#/place/datacentre');
    await page.waitForFunction(() => { if (location.hash === '#/place/datacentre') { const s = document.querySelector('#sheet:not([hidden])'), c = s && s.querySelector('[data-open="quantize"]'), d = s && s.querySelector('[data-door="do"]'); if (c) c.click(); else if (d && !s.querySelector('.player')) d.click(); }
      return location.hash === '#/place/datacentre' && !!document.querySelector('#sheet:not([hidden]) .player[data-ch="quantize"]'); }, null, { timeout: 150000, polling: 2000 })
      .catch(() => problems.push(tg + ': quantize, tapped in the data centre\'s panel, no longer plays in the panel'));
    await page.close(); }
  await cardApart();
}

/* "Start with a question" never lies under the side panel (#1101, #1102, #1104-#1107: the check after deploy once shot one
   page reused for every address, so the card of the island showed under the panel of the page before; fixed by #1054):
   from a challenge's page, at 1280 px, dark and light, the way back to the island leaves the card clear of the panel
   (hidden, or apart), and an address that names no challenge opens the island with the card and no panel */
async function cardApart() {
  const { browser3d, base, problems } = S;
  for (const scheme of ['dark', 'light']) {
    const tag = 'flights: the intro card and the panel ' + scheme, page = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: scheme, reducedMotion: 'reduce' });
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
