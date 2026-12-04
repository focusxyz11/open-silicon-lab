import { S } from './shared.mjs';

export const about = 'something to look for at a level, kept in your log; the map of the chip world above it';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  /* something to do at a level (src/data/seek.js): the card says what to look for, a part tapped gives something to
     notice, the part that leads in lights the question, and finding it is kept in your log. A page of its own (a
     fresh visitor), since it moves between views; each tap is done again inside the poll, as the view may still be
     making its card */
  /* on a flat page (the search is in the card; the 3D levels are checked elsewhere), so it costs CI little time */
  { const tag = 'search', sp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/dive/gate');
    await sp.waitForFunction(() => { const b = document.querySelector('#diveui .seek [data-seek="diff"]'); if (b && !b.classList.contains('looked')) b.click(); return !!document.querySelector('#diveui .seek .seeknote b') && !!document.querySelector('#diveui .seek:not(.found)'); }, null, { timeout: 90000, polling: 2000 })
      .catch(() => problems.push(tag + ': at the gate, the card does not say what to look for, or a tapped part gives nothing to notice'));
    await sp.waitForFunction(() => { const b = document.querySelector('#diveui .seek [data-seek="metal"]'); if (b && !b.classList.contains('looked')) b.click(); return !!document.querySelector('#diveui .seek.found') && !!document.querySelector('#diveui .askline.seeklit'); }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': at the gate, the part that leads in does not light the question'));
    await sp.evaluate(() => { location.hash = '#/place/datacentre/3'; });
    await sp.waitForFunction(() => { const b = document.querySelector('#placeui .seek [data-seek="accelerator"]'); if (b && !b.classList.contains('looked')) b.click(); return !!document.querySelector('#placeui .seek.found') && !!document.querySelector('#placeui .askline.seeklit'); }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': in the data centre\'s server, finding the part that does the sums does not light the question'));
    /* every level has its search (#246): at the switch, the part that turns it on and off lights the switch's question */
    await sp.evaluate(() => { location.hash = '#/dive/switch'; });
    await sp.waitForFunction(() => { const b = document.querySelector('#diveui .seek[data-seekat="switch"] [data-seek="gate"]'); if (b && !b.classList.contains('looked')) b.click(); return !!document.querySelector('#diveui .seek[data-seekat="switch"].found') && !!document.querySelector('#diveui .askline.seeklit'); }, null, { timeout: 90000, polling: 2000 })
      .catch(() => problems.push(tag + ': at the switch, finding what turns it on and off does not light the question'));
    /* and in the phone's flight (#247): the names on the picture are the parts to tap, and the cable leads into the closed phone's question */
    await sp.evaluate(() => { location.hash = '#/place/phones/0'; });
    await sp.waitForFunction(() => { const n = document.querySelector('#flyLabels.seeking [data-hl="cable"]'); if (n && !document.querySelector('#flyui .seek [data-seek="cable"].looked')) n.click(); return !!document.querySelector('#flyui .seek[data-seekat="handset"].found') && !!document.querySelector('#flyui .askline.seeklit'); }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': in the phone\'s flight, tapping the cable\'s name on the picture does not find where the energy comes in'));
    /* Your log, at the foot of every page (src/v2/foot.js): its card there leads to it, and it keeps what you found */
    await sp.evaluate(() => { location.hash = '#/log'; });
    await sp.waitForFunction(() => { const a = document.querySelector('#page:not([hidden]) .labfoot a.lf-log[href="#/you"]'); if (a && location.hash !== '#/you') a.click();
      return location.hash === '#/you' && document.querySelectorAll('#page .seeklog .strand').length === 4 && document.querySelectorAll('#page .ylog .yl-sum li').length === 3; }, null, { timeout: 20000, polling: 1000 })
      .catch(() => problems.push(tag + ': the footer does not lead to your log, or your log does not keep what you found'));
    await sp.evaluate(() => { location.hash = '#/log'; });
    /* the bar's Map: the chip world on one page, six stages across, every place and level a link, challenges as dots, the
       places you have been marked */
    await sp.waitForFunction(() => document.querySelectorAll('#page .cwmap .wm-col').length === 6 && document.querySelectorAll('#page .cwmap .wm-pl a.wm-pn[href^="#/place/"]').length >= 10 &&
      document.querySelectorAll('#page .cwmap .wm-dots a[href^="#/"]').length >= 40 && document.querySelectorAll('#page .cwmap .been').length >= 1 && document.querySelectorAll('#page .cwmap .wm-every li').length === 4 && document.querySelectorAll('#page .labfoot a[href^="https://github.com/focusxyz11/open-silicon-lab"]').length === 4 && !document.querySelector('#page .ylog') && !!document.querySelector('#page .cwmap [data-jump]') &&
      document.querySelector('#page .cwmap').scrollWidth <= innerWidth, null, { timeout: 15000, polling: 500 })
      .catch(() => problems.push(tag + ': the map of the chip world does not show every stage, place and challenge, where you have been, the jump and the footer (and nothing of your log)'));
    /* the bar's three ways in: the island, the Map, your stack, each lit where you are */
    await sp.waitForFunction(() => { const W = [...document.querySelectorAll('.bar #ways a.wy')];
      return W.map(a => a.getAttribute('href')).join() === '#/island,#/log,#/stack' && W.every(a => a.title && a.querySelector('svg.wym') && a.querySelector('.lg').textContent.trim()) && document.getElementById('logbtn').getAttribute('aria-current') === 'page' && document.querySelector('.bar a#ghbtn[href="https://github.com/focusxyz11/open-silicon-lab"][target="_blank"]').title.length > 5; }, null, { timeout: 15000, polling: 500 })
      .catch(() => problems.push(tag + ': the bar does not hold the island, the Map and your stack (the Map lit on the Map), and GitHub'));
    await sp.close(); }
  /* the Map's second arrangement, the lattice (#411): kinds of matter across, layers up, every cell something; what the
     lab has is linked, what is real elsewhere has its source; a path lit numbers its cells, wires them, and is in the
     address. Each move is done again inside its poll. Nine kinds of matter since p-bits joined (#910; cold metals, the
     superconductors, in season 3, #700), so 63 cells */
  { const tag = 'lattice', lp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await lp.goto(base + 'index.html#/log');
    await lp.waitForFunction(() => { const a = document.querySelector('#page .cwmap .wm-arr a[href="#/log/lattice"]'); if (a && !document.querySelector('#page .lat')) a.click();
      const L = document.querySelector('#page .lat'); return !!L && location.hash === '#/log/lattice' && L.querySelectorAll('.lat-c').length === 63 && L.querySelectorAll('.lat-mh').length === 9 && L.querySelectorAll('.lat-lh').length === 7 &&
        L.querySelectorAll('.lat-ch a[href^="#/"]').length >= 60 && L.querySelectorAll('.lat-lv a[href^="#/"]').length >= 20 && L.querySelectorAll('.lat-fact a[href^="https://"]').length >= 15 &&
        L.querySelectorAll('.lat-c.k-open').length >= 10 && L.querySelectorAll('.lat-c.k-past').length >= 4; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': the Map arranged by matter and layers does not show every cell, link what the lab has, or give what is real elsewhere with its source'));
    await lp.waitForFunction(() => { const b = document.querySelector('#page .lat [data-latpath="spec"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      const L = document.querySelector('#page .lat'); return !!L && location.hash === '#/log/lattice/spec' && L.querySelectorAll('.lat-c.lit').length === 6 && L.querySelectorAll('.lat-c.lit .lat-n').length === 6 &&
        L.querySelectorAll('.lat-wire path[marker-end]').length >= 4 && L.querySelectorAll('[data-latpath][aria-pressed="true"]').length === 1; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': lighting a path does not number its cells, wire them, or put it in the address'));
    await lp.waitForFunction(() => { const b = document.querySelector('#page .lat [data-latpath="things"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      const L = document.querySelector('#page .lat'); return !!L && location.hash === '#/log/lattice/things' && L.querySelectorAll('.lat-c.lit').length === 7 && L.querySelectorAll('[data-latpath][aria-pressed="true"]').length === 1; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': a second path does not take the first one\'s place'));
    await lp.close(); }
  /* on a phone the lattice is one matter at a time, chosen above it, and a lit path leads from matter to matter */
  { const tag = 'lattice on a phone', pp = await browser.newPage({ viewport: { width: 390, height: 844 } }); pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await pp.goto(base + 'index.html#/log/lattice/spec');
    await pp.waitForFunction(() => { const shown = [...document.querySelectorAll('#page .lat .lat-c')].filter(c => c.offsetParent);
      return shown.length === 7 && shown.every(c => c.dataset.m === 'silicon') && document.documentElement.scrollWidth <= innerWidth + 1; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': the lattice does not show one matter at a time, or scrolls sideways'));
    await pp.waitForFunction(() => { const b = document.querySelector('#page .lat .lat-c.lit[data-m="silicon"] .lat-to.next'); if (b) b.click();
      const shown = [...document.querySelectorAll('#page .lat .lat-c')].filter(c => c.offsetParent); return shown.length === 7 && shown.every(c => c.dataset.m === 'light') && location.hash === '#/log/lattice/spec'; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': a lit path does not lead on to its next matter'));
    await pp.close(); }
  /* / opens the jump box on first use, waiting for the log's page to come (#369). Pressed once: a second press would hide
     a first one that missed */
  { const tag = 'jump key', jp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); jp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await jp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await jp.goto(base + 'index.html#/line/print');
    await jp.waitForFunction(() => !document.getElementById('diveui').hidden && !!document.querySelector('#diveui .dock'), null, { timeout: 60000 }).catch(() => problems.push(tag + ': the line did not open'));
    await jp.keyboard.press('/');
    await jp.waitForFunction(() => location.hash === '#/log' && !!document.activeElement && document.activeElement.matches('[data-jump]'), null, { timeout: 20000 }).catch(() => problems.push(tag + ': / does not open the jump box on first use'));
    await jp.close(); }
  /* the Map in another language (translated with the first page): on a phone its language menu stays in the bar, the
     page reads in French with nothing left in English that the Map shows, and the lattice reads in Chinese */
  { const tag = 'map in French', mp = await browser.newPage({ viewport: { width: 390, height: 844 } }); mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await mp.goto(base + 'index.html?lang=fr#/log');
    await mp.waitForFunction(() => { const m = document.querySelector('#page:not([hidden]) .cwmap'), lb = document.getElementById('langbtn');
      return document.documentElement.lang === 'fr' && !!m && m.querySelector('h1').textContent.trim() === 'Le monde des puces' && /^Disposer/.test(m.querySelector('.wm-arr span').textContent.trim()) &&
        m.querySelectorAll('.wm-col').length === 6 && !!lb && lb.offsetParent !== null && document.documentElement.scrollWidth <= innerWidth; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the Map does not read in French on a phone, or its language menu is not in the bar'));
    await mp.goto(base + 'index.html?lang=zh#/log/lattice');
    await mp.waitForFunction(() => { const L = document.querySelector('#page .lat'), h = document.querySelector('#page .cwmap .lead');
      return document.documentElement.lang === 'zh' && !!L && L.querySelectorAll('.lat-mh').length === 9 && !!h && /[一-鿿]/.test(h.textContent) && !/[A-Za-z]{6}/.test(L.querySelector('.lat-mh').textContent); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the Map arranged by matter and layers does not read in Chinese'));
    await mp.close(); }
  /* the Map is the world pulled back (#578): from a level, the bar's Map pulls back to the grid with you lit where you
     were and your trail through the cells you went to (the bar holds no stages since #806, so none previews along);
     Back in returns you there. Each move done again inside its poll */
  { const tag = 'map pulled back', bp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); bp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await bp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await bp.goto(base + 'index.html#/line/print');
    await bp.waitForFunction(() => !document.getElementById('diveui').hidden && !!document.querySelector('#diveui .steps2 [aria-current]'), null, { timeout: 90000, polling: 1000 }).catch(() => problems.push(tag + ': the line did not open'));
    await bp.evaluate(() => { location.hash = '#/dive/gate'; });
    await bp.waitForFunction(() => { const r = document.querySelector('#diveui .rail2 [aria-current]'); if (location.hash === '#/dive/gate' && !document.getElementById('diveui').hidden && document.getElementById('diveui').dataset.flat === 'dive' && r && r.dataset.rail === 'gate') document.getElementById('logbtn').click();
      const c = document.querySelector('#page:not([hidden]) .cwmap .wm-cell.here'); return location.hash === '#/log/from/dive/gate' && !!c && c.dataset.cell === 'gate.use' && !!c.querySelector('[data-backin][href="#/dive/gate"]') &&
        document.querySelectorAll('#page .cwmap .wm-cell.here').length === 1 && !!document.querySelector('#page .cwmap .wm-trail polyline') && document.querySelectorAll('#page .cwmap .wm-col').length === 6 && document.querySelector('#page .cwmap').scrollWidth <= innerWidth; }, null, { timeout: 60000, polling: 1000 })
      .catch(async () => problems.push(tag + ': the bar\'s Map from the dive\'s gate does not pull back to the grid with you lit at the gate in use and your trail (' + await bp.evaluate(() => location.hash).catch(() => '?') + ')'));
    await bp.waitForFunction(() => { const a = document.querySelector('#page .cwmap [data-backin]'); if (a && location.hash.startsWith('#/log')) a.click(); return location.hash === '#/dive/gate' && !document.getElementById('diveui').hidden; }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': Back in on the Map does not return to the gate'));
    await bp.close(); }
  /* your machine on the main thread (#854): a fresh visitor, before Hold's wall, is marked at the first turn on the
     first page's row; once a fine setting of the stack kept moves, the mark stands at moving, in the chip's cell in use
     (its way in, the energy at the chip), tied to the end of the trail. Each move done again inside its poll */
  { const tag = 'map turn', tp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await tp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await tp.goto(base + 'index.html#/log');
    await tp.waitForFunction(() => { const m = document.querySelector('#page:not([hidden]) .cwmap .wm-fl .wm-turn');
      return !!m && m.dataset.turn === 'shrink' && m.getAttribute('href') === '#/hold/years' && m.querySelectorAll('.wm-tth i').length === 7 && m.querySelectorAll('.wm-tth i.on').length === 1 && document.querySelectorAll('#page .cwmap .wm-turn').length === 1; }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': a fresh visitor\'s Map does not mark the first turn on the first page\'s row'));
    await tp.waitForFunction(() => { if (!localStorage.getItem('osl-stack')) import('./src/v2/stack/keep.js').then(K => { K.keepFine(localStorage, 'V', 0.5); location.hash = '#/log/from/dive/chip'; });
      const m = document.querySelector('#page:not([hidden]) .cwmap .wm-turn');
      return location.hash === '#/log/from/dive/chip' && !!m && m.dataset.turn === 'moving' && !!m.closest('.wm-cell[data-cell="chip.use"]') && m.getAttribute('href') === '#/dive/chip' && !!document.querySelector('#page .cwmap .wm-trail .wm-tl') &&
        document.querySelectorAll('#page .cwmap .wm-turn').length === 1 && document.querySelector('#page .cwmap').scrollWidth <= innerWidth; }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': with a fine setting moved, the Map does not mark moving in the chip\'s cell in use, tied to the trail'));
    await tp.close(); }
  /* the lattice as one map of many (#614): a switch kept at the switch's lab stands in its cell (another material than
     silicon: the open column's), leading back to the lab; your own path is offered beside the six and, lit from the
     address, lights the cells your stack crosses (today's recipe: silicon's seven), numbered and wired, and no more */
  { const tag = 'lattice yours', yp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); yp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await yp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.setItem('osl-switch-v1', JSON.stringify({ sw: 'gan/fin/therm' })); } catch (e) { /* no storage */ } });
    await yp.goto(base + 'index.html#/log/lattice/yours');
    await yp.waitForFunction(() => { const L = document.querySelector('#page .lat'); if (!L) return false; const lit = [...L.querySelectorAll('.lat-c.lit')];
      return L.querySelectorAll('.lat-c').length === 63 && !!L.querySelector('.lat-c[data-cell="yours.switch"] .lat-yr[href$="/transistor"]') && L.querySelectorAll('.lat-yr').length === 1 &&
        !!L.querySelector('[data-latpath="yours"][aria-pressed="true"]') && lit.length === 7 && lit.every(c => c.dataset.m === 'silicon' && c.querySelector('.lat-n')) && L.querySelectorAll('.lat-wire path[marker-end]').length === 6; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': a switch kept does not stand in its cell, or your path does not light the cells your stack crosses'));
    await yp.waitForFunction(() => { const b = document.querySelector('#page .lat [data-latpath="yours"]'); if (b && b.getAttribute('aria-pressed') === 'true') b.click();
      const L = document.querySelector('#page .lat'); return !!L && location.hash === '#/log/lattice' && !L.querySelector('.lat-c.lit') && !!L.querySelector('.lat-yr'); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': your path chosen again does not go out'));
    await yp.close(); }
}
