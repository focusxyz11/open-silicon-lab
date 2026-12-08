import { S } from './shared.mjs';

export const about = 'the frame (#271): the size at every level and the ring on the way in, desktop and phone; the caption at a dive level with its question in full, desktop and phone; on a phone the sheet at three heights, the seam note in it, the names at the gate apart and Your log clear of the loop; Half the power won in Do mode, its instrument on the stage beside the panel that holds its controls; a chip\'s settings played on the line, Jevons\' bet in the island\'s sheet; a question\'s page in Read mode, its column, its picture and the bar; one set of listeners on the dive\'s host, however often its views are visited; one card, one home per mode: a place tapped on the island and reached along shows the same caption in the same spot, and Read more moves it to the side panel (#433); the fifteen: Body and world and Emergence each held with the three questions they meet, and #/q/body opening its card (#566); memory that computes at its hottest, some answers off but far from all (#909)';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  const tag = 'motion';
  /* how big it is here, and the ring on the way in, in every view (#231, #232, #234): a page of its own, as it moves
     between views. The layers of a chip stand in the free part of the picture, their names inside it and never under
     the card; each level on the rail says its size; the way in stands beside the next layer, the dive's next level and
     the board's chip, with a ring on it; and while the dive moves the card says how many times closer it goes */
  for (const [vt, viewport, scheme] of [['desktop', { width: 1280, height: 800 }, 'dark'], ['phone', { width: 390, height: 844 }, 'light']]) {
    const page = await browser3d.newPage({ viewport, colorScheme: scheme }), tg = tag + ' (' + vt + ')';
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); } catch (e) { /* no storage */ } });
    page.on('pageerror', e => problems.push(tg + ' (size and ring): ' + e.message));
    await page.goto(base + 'index.html#/chip/1');
    const ringAt = ui => { const w = document.querySelector(ui + ' .wayin.at:not([hidden])'); return !!w && !!w.style.getPropertyValue('--wx') && !!w.querySelector('.wigo'); };
    await page.waitForFunction(ringAt, '#chipui', { timeout: 90000, polling: 1000 }).catch(() => problems.push(tg + ': the chip\'s layers put no ring on the way in'));
    if ((await page.$$('#chipui .rail2 .sz')).length !== 5) problems.push(tg + ': the chip\'s layers do not say their sizes on the rail');
    /* the names shown stay inside the picture, and clear of the card (polled: on a slow renderer the names may still
       stand where the frame before a resize put them, until the next frame is drawn) */
    const strayNames = () => { const c = document.getElementById('chipCanvas').getBoundingClientRect(), d = document.querySelector('#chipui .dockwrap').getBoundingClientRect();
      return [...document.querySelectorAll('#chipLabels .lbl3')].filter(e => e.style.opacity !== '0').filter(e => { const r = e.getBoundingClientRect();
        return r.left < c.left - 2 || r.right > c.right + 2 || r.top < c.top - 2 || (r.right > d.left && r.left < d.right && r.bottom > d.top && r.top < d.bottom); }).map(e => { const r = e.getBoundingClientRect(); return e.textContent + ' at ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',') + ' (picture ' + [c.right, c.bottom].map(Math.round).join(',') + ', card from ' + Math.round(d.left) + ')'; }); };
    await page.waitForFunction(f => !new Function('return (' + f + ')()')().length, strayNames.toString(), { timeout: 60000, polling: 1000 })
      .catch(async () => problems.push(tg + ': names of the chip\'s layers outside the picture or under the card: ' + (await page.evaluate(strayNames)).join(', ')));
    /* the rest is the same frame on a phone: checked once, on the desktop, to keep the run short */
    if (vt === 'phone') { await page.close(); continue; }
    await page.evaluate(() => { location.hash = '#/board'; });
    await page.waitForFunction(ringAt, '#boardui', { timeout: 90000, polling: 1000 }).catch(() => problems.push(tg + ': the board puts no ring on its way into the chip'));
    await page.evaluate(() => { location.hash = '#/dive/block'; });
    await page.waitForFunction(ringAt, '#diveui', { timeout: 90000, polling: 1000 }).catch(() => problems.push(tg + ': the dive puts no ring on the square it goes into'));
    if ((await page.$$('#diveui .rail2 .sz')).length < 5) problems.push(tg + ': the dive\'s levels do not say their sizes on the rail');
    /* going in: every line the card shows is kept, so a quick move is not missed between two polls */
    await page.evaluate(() => { window.zooms = []; const keep = () => { const l = document.querySelector('#diveui .scale2.moving:not([hidden])'); if (l) window.zooms.push(l.textContent); };
      new MutationObserver(keep).observe(document.getElementById('diveui'), { subtree: true, attributes: true, childList: true, characterData: true }); });
    await page.waitForFunction(() => { if (/#\/dive\/block$/.test(location.hash)) { const b = document.querySelector('#diveui .wayin:not([hidden]) .wigo'); if (b) b.click(); } return window.zooms.some(z => /times closer/.test(z)); }, null, { timeout: 90000, polling: 2000 })
      .catch(() => problems.push(tg + ': going deeper, the card does not say how many times closer'));
    await page.close(); }
  /* the frame's three modes (src/v2/frame2.js, #271): Look is a caption on the picture with the level's
     name and its whole question; Do gives a lab's instrument the stage, its controls in the side panel beside it. A
     flat page of its own (a fresh visitor), as the labs' are; every move is done again inside the poll */
  { const tag = 'frame modes', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await fp.goto(base + 'index.html#/dive/block');
    /* the caption: bottom left on the picture, the level's name as its title, the question whole (never cut), Read more and Do */
    await fp.waitForFunction(() => { const w = document.querySelector('#diveui.f2cap > .dockwrap'), q = w && w.querySelector('.dock > .askline'), h = w && w.querySelector('.f2head .f2t');
      if (!w || !q || !h || !h.textContent.trim() || !w.querySelector('[data-f2open]') || !w.querySelector('.f2do')) return false;
      const r = w.getBoundingClientRect(), qr = q.getBoundingClientRect(), fs = parseFloat(getComputedStyle(q).fontSize);
      return r.left < innerWidth / 2 && r.bottom <= innerHeight && r.top > 0 && qr.top >= r.top && qr.bottom <= r.bottom && q.scrollHeight <= q.clientHeight + 1 && fs >= 15; }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': at the block, the caption does not show the level\'s name and its whole question on the picture'));
    /* Read more: the whole card in the side panel, and back to the caption */
    await fp.waitForFunction(() => { const b = document.querySelector('#diveui.f2cap [data-f2open]'); if (b) b.click(); return !!document.querySelector('#diveui.f2side.f2open .f2more .nav'); }, null, { timeout: 20000, polling: 1000 })
      .catch(() => problems.push(tag + ': Read more does not open the whole card in the side panel'));
    /* Do: Half the power, its chart on the stage left of the panel, its dials in the panel and in sight; won by the dials */
    await fp.evaluate(() => { location.hash = '#/do/power-curve'; });
    await fp.waitForFunction(() => { const set = (q, v) => { const i = document.querySelector(q); if (i && i.value !== String(v)) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } };
      const host = document.querySelector('#diveui.f2stage'), panel = host && host.querySelector('.dockwrap'), inst = host && host.querySelector('.player[data-ch="power-curve"] [data-f2="instrument"]'), goal = host && host.querySelector('[data-f2="goal"]');
      if (!panel || !inst || !goal) return false;
      set('#ckp-f', 2.25); set('#ckp-v', 0.61);
      const P = panel.getBoundingClientRect(), I = inst.getBoundingClientRect(), G = goal.getBoundingClientRect(), dials = [...panel.querySelectorAll('#ckp-f, #ckp-v')].map(d => d.getBoundingClientRect());
      return I.right <= P.left && I.width > 500 && I.height > 300 && G.bottom <= I.top && G.right <= P.left && dials.length === 2 && dials.every(d => d.left >= P.left && d.right <= P.right && d.top >= P.top && d.bottom <= innerHeight)
        && !!host.querySelector('.f2where:not([hidden])') && !!host.querySelector('.player .won'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Half the power is not won in Do mode with its chart on the stage and its dials in the panel beside it'));
    /* where you are leads back to the picture, and its caption */
    await fp.waitForFunction(() => { const w = document.querySelector('#diveui .f2where:not([hidden])'); if (w) w.click(); return !!document.querySelector('#diveui.f2cap .f2head'); }, null, { timeout: 20000, polling: 1000 })
      .catch(() => problems.push(tag + ': where you are does not lead back to the caption'));
    /* the bench in Do mode (#268): a bench challenge's layout takes the stage, the bench over the picture steps aside */
    await fp.evaluate(() => { location.hash = '#/do/floor'; });
    await fp.waitForFunction(() => { const host = document.querySelector('#diveui.f2stage'), panel = host && host.querySelector('.dockwrap'), inst = host && host.querySelector('.player[data-ch="floor"] .benchinst[data-f2="instrument"]'), goal = host && host.querySelector('.player[data-ch="floor"] [data-f2="goal"]');
      if (!panel || !inst || !goal) return false; const P = panel.getBoundingClientRect(), I = inst.getBoundingClientRect(), sf = document.querySelector('.bsurf');
      return I.right <= P.left && I.width > 400 && I.height > 300 && !!inst.querySelector('[data-bk-cell]') && (!sf || getComputedStyle(sf).visibility === 'hidden' || sf.hidden); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the shortest wire does not put the bench on the stage in Do mode'));
    /* every challenge in Do mode (#274; all of them: --only labs): your chip's settings on the factory's line keep
       the line as the picture, the goal across it and the dials in the panel; a challenge met in the island's sheet
       (Jevons' bet) has its instrument on the stage beside the sheet, which holds the dials */
    await fp.evaluate(() => { location.hash = '#/do/months'; });
    await fp.waitForFunction(() => { const host = document.querySelector('.f2stage.f2place:not([hidden])'), p = host && host.querySelector('.player[data-ch="months"]'), panel = host && host.querySelector(':scope > .dockwrap'), g = p && p.querySelector('[data-f2="goal"]');
      if (!g || !panel) return false; const P = panel.getBoundingClientRect(), G = g.getBoundingClientRect(), cv = [...document.querySelectorAll('#stage > .c3:not([hidden])')];
      return G.right <= P.left && G.top >= 100 && cv.some(c => getComputedStyle(c).visibility === 'visible') && panel.querySelectorAll('input[data-set]').length >= 2 && !!host.querySelector('.f2where:not([hidden])'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': through the factory in time is not played on the line in Do mode, its goal across the picture and its dials in the panel'));
    await fp.evaluate(() => { location.hash = '#/do/jevons'; });
    await fp.waitForFunction(() => { const a = document.querySelector('#sheet [data-ask-jv="3"]'); if (a) a.click(); const g = document.querySelector('#sheet [data-guess-jv="2"]'); if (g) g.click();
      const sh = document.querySelector('#sheet.f2do.f2stage:not([hidden])'), i = sh && sh.querySelector('.player[data-ch="jevons"] [data-f2="instrument"]'); if (!i) return false;
      const S = sh.getBoundingClientRect(), I = i.getBoundingClientRect(), ds = [...sh.querySelectorAll('input[data-bet]')];
      return I.right <= S.left && I.width > 400 && I.height > 250 && ds.length === 2 && ds.every(d => { const r = d.getBoundingClientRect(); return r.left >= S.left && r.right <= S.right; }) && !!document.querySelector('#stage > .f2where.f2isle:not([hidden])'); }, null, { timeout: 120000, polling: 1000 })
      .catch(() => problems.push(tag + ': Jevons\' bet, met in the island\'s sheet, does not put its turbines and curve on the stage beside the sheet that holds its dials'));
    const side = await fp.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await fp.close(); }
  /* a phone: the caption is the sheet, and at rest it shows the level's name and the whole question */
  { const tag = 'frame phone', pp = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await pp.goto(base + 'index.html#/dive/gate');
    await pp.waitForFunction(() => { const w = document.querySelector('#diveui.f2cap > .dockwrap.peek'), q = w && w.querySelector('.dock > .askline'), h = w && w.querySelector('.f2head .f2t');
      if (!q || !h) return false; const r = w.getBoundingClientRect(), qr = q.getBoundingClientRect(), hr = h.getBoundingClientRect();
      return hr.top >= r.top && qr.bottom <= r.bottom + 1 && q.scrollHeight <= q.clientHeight + 1 && w.scrollHeight <= w.clientHeight + 1 && r.bottom <= innerHeight; }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': at rest, the sheet does not show the level\'s name and the whole question'));
    /* the sheet's three heights (#275): a tap on the handle goes up from the peek to half, then to the whole, then back
       to the peek; each poll taps again only from the height before */
    const peekH = await pp.evaluate(() => { const w = document.querySelector('#diveui > .dockwrap'); return w ? w.getBoundingClientRect().height : 0; });
    for (const [from, to] of [['peek', 'f2half'], ['f2half', 'f2full'], ['f2full', 'peek']]) {
      await pp.waitForFunction(([from, to, peekH]) => { const w = document.querySelector('#diveui.f2 > .dockwrap'), hd = w && w.querySelector(':scope > .peekbar'); if (!hd) return false;
        if (w.classList.contains(from) && !w.classList.contains(to)) hd.click();
        const r = w.getBoundingClientRect(); if (!w.classList.contains(to) || w.style.top) return false;
        return to === 'peek' ? Math.abs(r.height - peekH) < 2 && hd.getAttribute('aria-expanded') === 'false'
          : to === 'f2half' ? r.height > peekH + 40 && r.top >= innerHeight * 0.45 && hd.getAttribute('aria-expanded') === 'true'
          : r.top <= 120 && r.bottom <= innerHeight; }, [from, to, peekH], { timeout: 20000, polling: 500 })
        .catch(() => problems.push(tag + ': a tap on the handle does not move the sheet from ' + from + ' to ' + to));
    }
    /* a notice goes into the sheet, never over the picture: the seam crossed from the gate up to the block */
    await pp.waitForFunction(() => { if (location.hash !== '#/dive/block') location.hash = '#/dive/block';
      const n = document.querySelector('.seamnote'), w = document.querySelector('#diveui.f2 > .dockwrap'); if (!n || n.hidden || !w || !w.contains(n)) return false;
      const N = n.getBoundingClientRect(), W = w.getBoundingClientRect(); return N.top >= W.top && N.bottom <= W.bottom && !!w.querySelector('.f2head .f2t'); }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': the seam note does not sit in the sheet on a phone'));
    const side = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await pp.close(); }
  /* a narrow phone in 3D (#275): the names on the gate keep apart (src/v2/kit3d.js), none covering another nor the
     frame's own things; on a reading page the ways in do not cover Reading in the bar */
  { const tag = 'frame phone names', np = await browser3d.newPage({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); np.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await np.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await np.goto(base + 'index.html#/dive/gate');
    await np.waitForFunction(() => { if (location.hash !== '#/dive/gate') location.hash = '#/dive/gate';
      const host = document.getElementById('l3-gate'); if (!host || host.hidden || document.documentElement.dataset.join) return false;
      const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, cross = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const N = [...host.querySelectorAll('.lbl3.part3')].filter(e => e.style.opacity !== '0' && e.offsetParent).map(box);
      const K = [...document.querySelectorAll('#diveui > :is(.homebtn, .joulebtn, .dockwrap), #diveui > .crumbs2 > a, .bar')].filter(e => e.offsetParent || e.matches('.bar')).map(box);
      return N.length >= 3 && N.every((a, i) => N.every((b, j) => i === j || !cross(a, b)) && K.every(k => !cross(a, k))); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': on a phone, names on the gate cover each other or the frame'));
    await np.waitForFunction(() => { if (location.hash !== '#/w/fail') location.hash = '#/w/fail';
      const bar = document.querySelector('.bar.f2reading'), rk = bar && bar.querySelector('.barnow .f2rk'), log = document.getElementById('ways'); if (!rk || !log) return false;
      const R = rk.getBoundingClientRect(), G = log.getBoundingClientRect(), now = bar.querySelector('.barnow'); return R.width > 0 && R.right <= G.left && now.scrollWidth <= now.clientWidth + 1 && !bar.querySelector('[data-stage]'); }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': on a reading page, the ways in cover Reading in the bar'));
    await np.close(); }
  /* the gate on a phone (#436): framed closer, so it spans most of the width, and its names stand above and below it,
     never on it. Each name's point is on its part at the plan's edge (gate3d.js narrow.anchors), so the points span the
     plan: no name lies between the highest point and the lowest, and the points reach across more than half the width */
  { const tag = 'frame phone gate', gp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); gp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await gp.goto(base + 'index.html#/dive/gate');
    const got = await gp.waitForFunction(() => { if (location.hash !== '#/dive/gate') location.hash = '#/dive/gate';
      const host = document.getElementById('l3-gate'); if (!host || host.hidden || document.documentElement.dataset.join || document.documentElement.dataset.arrive) return false;
      const N = [...host.querySelectorAll('.lbl3.part3')].filter(e => e.f2L && e.f2L.on && e.style.opacity !== '0');
      if (N.length < 5) return false;
      const hr = host.getBoundingClientRect(), py = N.map(e => e.f2L.py), px = N.map(e => e.f2L.px), top = Math.min(...py), bottom = Math.max(...py);
      const on = N.filter(e => { const r = e.getBoundingClientRect(); return r.bottom - hr.top > top + 1 && r.top - hr.top < bottom - 1; }).map(e => e.textContent);
      /* the names follow the plan as it lifts on arrival and settles: kept until they are clear of it, the last seen said */
      window.__gateSeen = { on, span: (Math.max(...px) - Math.min(...px)) / hr.width };
      return !on.length && window.__gateSeen.span >= 0.55; }, null, { timeout: 90000, polling: 1000 }).then(() => null, () => gp.evaluate(() => window.__gateSeen || null).then(s => s || 'none'));
    if (got === 'none') problems.push(tag + ': on a phone, the gate never showed its five names');
    else if (got) {
      if (got.on.length) problems.push(tag + ': on a phone, names lie on the gate: ' + got.on.join(', '));
      if (got.span < 0.55) problems.push(tag + ': on a phone, the gate spans only ' + Math.round(got.span * 100) + '% of the width');
    }
    await gp.close(); }
  /* Read (#273): a question's page is a reading page in the frame, a column of about 70 characters at 18 to 18.5 px
     with its picture pinned beside it (first on a phone, under the title); the bar says Reading (it holds no stages, #806);
     the way back leads to where you came from (here, your log) */
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'frame read ' + w, rp = await browser.newPage({ viewport: { width: w, height: h } }); rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await rp.goto(base + 'index.html#/log');
    await rp.waitForFunction(() => { if (location.hash !== '#/w/fail' && document.querySelector('#page:not([hidden]) [data-jump]')) location.hash = '#/w/fail';
      const page = document.querySelector('#page.f2rd:not([hidden])'), art = page && page.querySelector('.f2read.world'), col = art && art.querySelector('.f2col'), pic = art && art.querySelector('.f2pic'), head = art && art.querySelector('.f2rhead'), p = col && col.querySelector('p');
      const bar = document.querySelector('.bar.f2reading'), rk = bar && bar.querySelector('.barnow .f2rk'), back = page && page.querySelector('.f2back');
      if (!col || !pic || !head || !p || !rk || !back) return false;
      const fs = parseFloat(getComputedStyle(p).fontSize), C = col.getBoundingClientRect(), P = pic.getBoundingClientRect(), H = head.getBoundingClientRect(), ch = C.width / (fs * 0.5);
      const placed = innerWidth > 720 ? P.right <= C.left && getComputedStyle(pic).position === 'sticky' && P.top >= 60 && P.bottom <= innerHeight + 1 : P.top >= H.bottom - 1 && C.top >= P.bottom - 1;
      return fs >= 18 && fs <= 18.5 && (innerWidth <= 720 || (ch >= 60 && ch <= 80)) && placed && !!rk.textContent.trim() && !bar.querySelector('[data-stage]') && back.getAttribute('href') === '#/log'; }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': a question\'s page is not a reading column of about 70 characters at 18 to 18.5 px with its picture beside it (first on a phone), the bar saying Reading and a way back to the log'));
    const side = await rp.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, (() => { const p = document.querySelector('#page'); return p ? p.scrollWidth - p.clientWidth : 0; })()));
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await rp.close(); }
  /* the way back leads to the page it names (#368): a reading page opened from its address goes back to the map, and
     the map, opened from there, back to the first page; the map's way back never names the map */
  { const tag = 'frame back', bp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); bp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await bp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await bp.goto(base + 'index.html#/w/fail');
    const first = await bp.waitForFunction(() => { const a = document.querySelector('#page:not([hidden]) .f2back'); return a && location.hash === '#/w/fail' && a.getAttribute('href') === '#/log' ? a.textContent : null; }, null, { timeout: 60000, polling: 1000 })
      .then(h => h.jsonValue(), () => { problems.push(tag + ': a reading page opened from its address does not lead back to the map'); return null; });
    const back = await bp.waitForFunction(() => { const a = document.querySelector('#page:not([hidden]) .f2back'); if (a && location.hash === '#/w/fail') a.click();
      const b = location.hash === '#/log' && document.querySelector('#page:not([hidden]) .f2back'); return b && b.getAttribute('href') === '#/' ? b.textContent : null; }, null, { timeout: 60000, polling: 1000 })
      .then(h => h.jsonValue(), () => { problems.push(tag + ': the way back does not lead to the map, or the map\'s way back does not lead to the first page'); return null; });
    if (first && back && first === back) problems.push(tag + ': the map\'s way back names the map: ' + back);
    await bp.close(); }
  /* the core questions are met on the picture (#303, docs/QUESTIONS.md): at a level, at most three marks while you look,
     one for every lens that lives there with Ask open, each beside its part; a mark tapped opens its lens alone and
     Put it down closes it; no row of their names anywhere */
  for (const [w, h, scheme] of [[1280, 800, 'dark'], [390, 844, 'light']]) {
    const tag = 'frame marks ' + w, mp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme }); mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    for (const hash of ['#/dive/block', '#/dive/gate', '#/place/datacentre/2']) {
      await mp.goto(base + 'index.html' + hash);
      await mp.waitForFunction(() => { const n = [...document.querySelectorAll('.mark3')].filter(m => !m.hidden && m.offsetParent).length; return n >= 1 && n <= 3; }, null, { timeout: 90000, polling: 500 })
        .catch(() => problems.push(tag + ' ' + hash + ': looking, the picture shows no marks, or more than three'));
      await mp.waitForFunction(() => { const f = [...document.querySelectorAll('section')].find(x => !x.hidden && x.querySelector(':scope > .marks3')); if (!f) return false;
        const b = f.querySelector('.modes3 [data-mode="ask"]'); if (b && b.getAttribute('aria-selected') !== 'true') b.click();
        const all = [...f.querySelectorAll('.mark3')], n = all.filter(m => !m.hidden && m.offsetParent).length;
        return b && b.getAttribute('aria-selected') === 'true' && all.length >= 2 && all.length <= 6 && n === all.length && !!f.querySelector('.dock .qlsay'); }, null, { timeout: 30000, polling: 500 })
        .catch(() => problems.push(tag + ' ' + hash + ': with Ask open, not one mark for every lens that lives here, or no word that the marks are its questions'));
      await mp.waitForFunction(() => { const f = [...document.querySelectorAll('section')].find(x => !x.hidden && x.querySelector(':scope > .marks3')); if (!f) return false;
        if (!f.querySelector('.dock .qlcard')) { const m = [...f.querySelectorAll('.mark3')].find(x => !x.hidden); if (m) m.click(); return false; }
        return f.querySelectorAll('.dock .qlcard').length === 1 && f.querySelectorAll('.mark3[aria-pressed="true"]').length === 1 && f.querySelectorAll('.mark3.dim').length >= 1 && !document.querySelector('.qlbar'); }, null, { timeout: 30000, polling: 500 })
        .catch(() => problems.push(tag + ' ' + hash + ': a mark tapped does not open its lens alone, the others dimmed'));
      await mp.waitForFunction(() => { const f = [...document.querySelectorAll('section')].find(x => !x.hidden && x.querySelector(':scope > .marks3')); if (!f) return false;
        const off = f.querySelector('.dock [data-lensoff]'); if (off) off.click();
        return !f.querySelector('.dock .qlcard') && !!f.querySelector('.dock .qlsay') && !f.querySelector('.mark3.dim'); }, null, { timeout: 15000, polling: 500 })
        .catch(() => problems.push(tag + ' ' + hash + ': Put it down does not close the lens'));
    }
    await mp.close(); }
  /* lenses repaint the picture (#304): at the block, each lens that lives there paints the level from its parts, a
     layer pinned onto the picture, with its control and measures in its card; a control moved changes what it
     measures; going down a level keeps a lens that lives there too, and puts one down, saying so, that does not (a lens
     picked by hand is in the address, #/on/<lens>/…, #616) */
  { const tag = 'frame lenses', lp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await lp.goto(base + 'index.html#/dive/block');
    for (const q of ['geo', 'copy', 'physics', 'dig', 'emerge', 'perfect']) {
      await lp.waitForFunction(q => { const f = document.querySelector('#diveui'); if (!f || f.hidden) return false;
        const b = f.querySelector('.modes3 [data-mode="ask"]'); if (b && b.getAttribute('aria-selected') !== 'true') { b.click(); return false; }
        const m = f.querySelector('.mark3[data-lens="' + q + '"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
        const svg = document.querySelector('.lenspaint:not([hidden]) svg[data-lens="' + q + '"]'), box = svg && svg.getBoundingClientRect();
        return !!svg && svg.querySelectorAll('rect, path, circle, line').length > 0 && box.width > 200 && !!f.querySelector('.dock .lpinst[data-lpinst="' + q + '"] .lpm b'); }, q, { timeout: 90000, polling: 500 })
        .catch(() => problems.push(tag + ': the ' + q + ' lens does not repaint the block, or has no instrument'));
    }
    /* a control moved: what it measures moves (Geometry: packing the logic beside the memory shortens the trip); the
       engine's own figure (data-lpv), since the dive shows it rough (#877) */
    await lp.waitForFunction(() => { const f = document.querySelector('#diveui'), m = f && f.querySelector('.mark3[data-lens="geo"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
      const r = f && f.querySelector('.dock [data-lpctl="geo"]'), v = f && f.querySelector('.dock [data-lpm="trip"]'); if (!r || !v) return false;
      if (!r.dataset.was) { r.dataset.was = v.dataset.lpv; r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); return false; }
      return !!v.dataset.lpv && v.dataset.lpv !== r.dataset.was && /^~/.test(v.textContent.trim()); }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': moving Geometry\'s control does not change what it measures'));
    /* down to the gate: Fight or use physics lives there too and stays on; Geometry does not, and is put down, saying so */
    /* what the frame shows, said with a failure, so a run on a slower machine can be read from its log */
    const seen = () => lp.evaluate(() => { const f = document.querySelector('#diveui'); if (!f) return 'no frame';
      return location.hash + '; lit: ' + ([...f.querySelectorAll('.mark3[aria-pressed="true"]')].map(m => m.dataset.lens).join(',') || 'none') + '; marks: ' + [...f.querySelectorAll('.mark3')].map(m => m.dataset.lens + (m.hidden ? '(hidden)' : '')).join(',') +
        '; cards: ' + f.querySelectorAll('.dock .qlcard').length + (f.querySelector('.dock .qldown') ? '; said put down' : '') + '; steps: ' + [...f.querySelectorAll('.dock .qlsteps [data-divego]')].map(b => b.textContent.trim()).join(' | ') + '; ask: ' + ((f.querySelector('.modes3 [data-mode="ask"]') || {}).ariaSelected); }).catch(e => 'unreadable: ' + e.message);
    await lp.waitForFunction(() => { const f = document.querySelector('#diveui'); if (!f) return false;
      if (/^#\/(on\/[^/]+\/)?dive\/block$/.test(location.hash)) { const m = f.querySelector('.mark3[data-lens="physics"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
        const d = [...f.querySelectorAll('.dock .qlsteps [data-divego]')].find(b => /↓/.test(b.textContent)); if (d) d.click(); return false; }
      return /^#\/(on\/physics\/)?dive\/gate$/.test(location.hash) && !!f.querySelector('.mark3[data-lens="physics"][aria-pressed="true"]') && !!f.querySelector('.dock .qlcard'); }, null, { timeout: 60000, polling: 500 })
      .catch(async () => problems.push(tag + ': going down a level does not keep a lens that lives there too (' + await seen() + ')'));
    await lp.evaluate(() => { location.hash = '#/dive/block'; });
    await lp.waitForFunction(() => { const f = document.querySelector('#diveui'); if (!f) return false;
      if (/^#\/(on\/[^/]+\/)?dive\/block$/.test(location.hash)) { const m = f.querySelector('.mark3[data-lens="geo"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
        const d = [...f.querySelectorAll('.dock .qlsteps [data-divego]')].find(b => /↓/.test(b.textContent)); if (d && f.querySelector('.dock .lpinst[data-lpinst="geo"]')) d.click(); return false; }
      return /^#\/(on\/[^/]+\/)?dive\/gate$/.test(location.hash) && !!f.querySelector('.dock .qldown') && !f.querySelector('.mark3[aria-pressed="true"]'); }, null, { timeout: 60000, polling: 500 })
      .catch(async () => problems.push(tag + ': going down to where a lens does not live does not put it down, saying so (' + await seen() + ')'));
    await lp.close(); }
  /* a world is a reading page opened from a lens (#305): at the block, the lens whose form is a stop of a world reads
     more in it, and Read more opens that world's page at the block */
  { const tag = 'frame read more', rp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await rp.goto(base + 'index.html#/dive/block');
    await rp.waitForFunction(() => { if (location.hash.startsWith('#/w/')) return !!document.querySelector('#page:not([hidden]) .f2read.world') && location.hash.endsWith('/at/block');
      const f = document.querySelector('#diveui'); if (!f || f.hidden) return false;
      const b = f.querySelector('.modes3 [data-mode="ask"]'); if (b && b.getAttribute('aria-selected') !== 'true') { b.click(); return false; }
      const r = f.querySelector('.dock .qlcard a.qlread[href^="#/w/"]'); if (r) { r.click(); return false; }
      const M = [...f.querySelectorAll('.mark3')].filter(m => !m.hidden), on = M.findIndex(m => m.getAttribute('aria-pressed') === 'true'), m = M[(on + 1) % M.length]; if (m) m.click();
      return false; }, null, { timeout: 90000, polling: 700 })
      .catch(() => problems.push(tag + ': no lens at the block reads more in its world, or Read more does not open its page'));
    await rp.close(); }
  /* two lenses held (#315): at the block, Fight or use physics with Brain or copy a fork, whose line drags across the
     picture; with Digital meets physical a chain, whose first step lights as it heats (a real wire's, #878); and
     Emergence's own loop, opened.
     Efficiency fuels use and its front with Geometry (#326) left the block when Hopfield's question brought Emergence
     there (#564; six lenses at most; the owner chose this, 29 November 2026) */
  { const tag = 'frame meets', mp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await mp.goto(base + 'index.html#/dive/block');
    /* hold a with b: open a's mark, then its Hold both (or Hold with) for b; true once the pair's layer is on the picture */
    const hold = ([a, b, key]) => { const f = document.querySelector('#diveui'); if (!f || f.hidden) return false;
      const ask = f.querySelector('.modes3 [data-mode="ask"]'); if (ask && ask.getAttribute('aria-selected') !== 'true') { ask.click(); return false; }
      if (document.querySelector('.lenspaint:not([hidden]) svg[data-pair="' + key + '"]') && f.querySelector('.dock .qlpair .lpinst')) return true;
      const h = f.querySelector('.dock [data-hold="' + b + '"]'); if (h && f.querySelector('.mark3[data-lens="' + a + '"][aria-pressed="true"]')) { h.click(); return false; }
      const m = f.querySelector('.mark3[data-lens="' + a + '"]'); if (m) m.click(); return false; };
    await mp.waitForFunction(hold, ['physics', 'copy', 'copy.physics'], { timeout: 30000, polling: 500 }).catch(() => problems.push(tag + ': holding Fight or use physics and Brain or copy draws no fork'));
    { let moved = false;
      for (let i = 0; i < 4 && !moved; i++) {
        const box = await mp.evaluate(() => { const h = document.querySelector('.lenspins [data-pindrag]'), l = document.querySelector('.lenspaint svg[data-pair="copy.physics"] > line'); if (!h || !l) return null; window.__x = l.getAttribute('x1'); const r = h.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
        if (!box) { await mp.waitForFunction(() => !!document.querySelector('.lenspins [data-pindrag]'), null, { timeout: 5000 }).catch(() => {}); continue; }
        await mp.mouse.move(box[0], box[1]); await mp.mouse.down(); await mp.mouse.move(box[0] - 120, box[1], { steps: 6 }); await mp.mouse.up();
        moved = await mp.waitForFunction(() => { const l = document.querySelector('.lenspaint svg[data-pair="copy.physics"] > line'); return !!l && l.getAttribute('x1') !== window.__x; }, null, { timeout: 5000 }).then(() => true, () => false);
      }
      if (!moved) problems.push(tag + ': the fork\'s line does not drag across the picture'); }
    await mp.evaluate(() => { const p = document.querySelector('#diveui .dock [data-putdown="copy"]'); if (p) p.click(); });
    await mp.waitForFunction(hold, ['physics', 'dig', 'dig.physics'], { timeout: 30000, polling: 500 }).catch(() => problems.push(tag + ': holding Fight or use physics and Digital meets physical draws no chain'));
    await mp.waitForFunction(() => { const r = document.querySelector('[data-lppc="dig.physics:celsius"]'); if (!r) return false;
      if (r.value !== r.max) { r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); return false; }
      /* #878: the steps are a real wire's, so heat lights the first and no other; the picture's shaking is marked drawn
         larger than life, on the picture and in the card */
      const li = document.querySelectorAll('#diveui .dock .lpchain li');
      return document.querySelectorAll('.lenspins .lppin.lit').length === 1 && li.length === 4 && li[0].classList.contains('lit') && document.querySelectorAll('#diveui .dock .lpchain li.lit').length === 1 &&
        !!document.querySelector('.lenspins .lpdrawnpin') && !!document.querySelector('#diveui .dock [data-lpdrawn]'); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': heating the block does not light the chain\'s first step alone, or its picture is not marked drawn larger than life'));
    await mp.evaluate(() => { const p = document.querySelector('#diveui .dock [data-putdown="dig"]'); if (p) p.click(); });
    /* the block's own Emergence (#564), its second control the loop: opened, the memory forgets */
    await mp.waitForFunction(() => { const f = document.querySelector('#diveui'); if (!f || f.hidden) return false;
      const m = f.querySelector('.mark3[data-lens="emerge"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
      const lo = f.querySelector('.dock [data-lploop]'), v = f.querySelector('.dock [data-lpm="held"]'); if (!lo || !v) return false;
      if (lo.getAttribute('aria-pressed') === 'true') { lo.click(); return false; }
      return /^0\b/.test(v.textContent.trim()) && !!document.querySelector('.lenspaint:not([hidden]) svg[data-lens="emerge"] circle[stroke-dasharray]'); }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': opening the memory\'s loops at the block does not make Emergence forget its bits'));
    await mp.close(); }
  /* Listen (#316, for everyone since #317): at the block the switch beside the joule's shows, off until tapped (no box,
     nothing sounding); a tap starts the sound, the caption writes what is heard and the parts light in time on the
     picture (where there is no audio, as here, the events come on the page's clock, silently) */
  { const tg = 'frame (listen)', lp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    lp.on('pageerror', e => problems.push(tg + ': ' + e.message));
    await lp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await lp.goto(base + 'index.html#/dive/block');
    await lp.waitForFunction(() => { const b = document.querySelector('#diveui .lsnbtn:not([hidden])'), x = document.querySelector('#diveui .lsnbox');
      return !!b && b.getAttribute('aria-pressed') === 'false' && (!x || x.hidden); }, null, { timeout: 120000, polling: 1000 })
      .catch(() => problems.push(tg + ': at the block the Listen switch does not show, or it is not off before a tap'));
    await lp.waitForFunction(() => { const b = document.querySelector('#diveui .lsnbtn:not([hidden])'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return !!document.querySelector('#diveui .lsnbox:not([hidden]) [data-lsnplay]'); }, null, { timeout: 120000, polling: 1000 })
      .catch(() => problems.push(tg + ': the Listen switch does not open at the block'));
    await lp.waitForFunction(() => { const c = document.querySelector('#diveui .lsncap'), s = document.querySelector('.lsnlayer svg'); return !!c && !!c.dataset.ev && !!s && +s.dataset.lit > 5; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tg + ': listening, the caption does not write what is heard or the parts do not light in time'));
    /* picking what the block does: too hot is heard as wrong bits, written in the caption */
    await lp.waitForFunction(() => { const h = document.querySelector('#diveui [data-lsnstate="hot"]'); if (h && h.getAttribute('aria-pressed') !== 'true') h.click(); const c = document.querySelector('#diveui .lsncap'); return !!c && c.dataset.ev === 'wrong'; }, null, { timeout: 30000, polling: 300 })
      .catch(() => problems.push(tg + ': the block too hot is not heard as wrong bits'));
    /* a level that cannot sound shows no switch */
    await lp.goto(base + 'index.html#/dive/chip');
    await lp.waitForFunction(() => { const h = document.querySelector('#diveui .f2head'), b = document.querySelector('#diveui .lsnbtn'); return !!h && /chip/i.test(location.hash) && (!b || b.hidden); }, null, { timeout: 120000, polling: 1000 })
      .catch(() => problems.push(tg + ': the Listen switch shows at the chip, which cannot sound yet'));
    await lp.close(); }
  /* how true a level's picture is (#325): the dive's caption carries its mark beside the level's name (an Intuition view,
     #877: the chip an idea drawn like every depth, its mark describing its picture), tapped it says what it means here; a
     lens's measures at the block carry theirs at the top of its instrument */
  { const tag = 'frame fidelity', fp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await fp.goto(base + 'index.html#/dive/chip');
    await fp.waitForFunction(() => { const m = document.querySelector('#diveui .f2head .f2t .fid[data-fid="idea"]'); if (!m) return false; if (m.getAttribute('aria-expanded') !== 'true') m.click();
      const tip = document.querySelector('.fidtip p'); return !!tip && tip.textContent.length > 30; }, null, { timeout: 120000, polling: 1000 })
      .catch(() => problems.push(tag + ': the chip\'s caption does not carry its mark, or tapping it says nothing'));
    await fp.goto(base + 'index.html#/dive/block');
    await fp.waitForFunction(() => { const f = document.querySelector('#diveui'); if (!f || f.hidden) return false;
      if (!f.querySelector('.f2head .f2t .fid[data-fid="idea"]') && !f.dataset.fidSeen) return false; f.dataset.fidSeen = '1';
      const b = f.querySelector('.modes3 [data-mode="ask"]'); if (b && b.getAttribute('aria-selected') !== 'true') { b.click(); return false; }
      const m = f.querySelector('.mark3[data-lens="geo"]'); if (m && m.getAttribute('aria-pressed') !== 'true') { m.click(); return false; }
      return !!f.querySelector('.dock .lpinst[data-lpinst="geo"] .fidrow .fid[data-fid="computed"]'); }, null, { timeout: 120000, polling: 1000 })
      .catch(() => problems.push(tag + ': the block\'s caption or its lens\'s measures do not carry their marks'));
    await fp.close(); }
  /* one card, one home per mode (#433): a place opened by a tap on the island and the same place reached along (→ from
     the place before it round the loop) show the same card, the caption, in the same spot, holding the same things;
     on a desktop the caption stands at the bottom left and Read more moves the card to the side panel at the right; on
     a phone it is the sheet at the foot either way */
  for (const [vt, viewport, scheme] of [['desktop', { width: 1280, height: 800 }, 'dark'], ['phone', { width: 390, height: 844 }, 'light']]) {
    const tag = 'frame one card (' + vt + ')', cp = await browser3d.newPage({ viewport, colorScheme: scheme }); cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    /* the card as it stands: where it is, and what it holds */
    const cardOf = () => { const s = document.getElementById('sheet'); if (!s || s.hidden || !s.classList.contains('cap')) return null; const r = s.getBoundingClientRect(), h = s.querySelector('h2');
      return { title: h ? h.textContent.trim() : '', left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), width: Math.round(r.width),
        holds: ['[data-door="do"]', '[data-door="ask"]', '[data-deeper]', '[data-more="1"]', '.dials [data-dial]', '.around [data-key="next"]'].filter(q => s.querySelector(q)).join(' ') }; };
    const settled = (hash, f) => cp.waitForFunction(([hash, f]) => { const c = new Function('return (' + f + ')()')(); if (location.hash !== hash || !c) return false;
      /* the card rises 16 px as it opens (dockrise): read it only once nothing on the page is still moving (#623). It was
         unsteady on CI ("bottom 852 tapped, 836 along" on a phone): the tapped card was read at the first frame of its
         rise, which a slow runner holds, still transparent and 16 px low, until the island's flight lets it start. So
         the card is also read only once it is wholly shown */
      if (document.getAnimations().some(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity)) return false;
      if (getComputedStyle(document.getElementById('sheet')).opacity !== '1') return false;
      const k = JSON.stringify(c); if (window.oslCard !== k) { window.oslCard = k; return false; } return k; }, [hash, f], { timeout: 90000, polling: 1000 }).then(r => r.jsonValue()).then(JSON.parse);
    let tapped = null, along = null;
    try {
      await cp.goto(base + 'index.html#/island');
      await cp.waitForFunction(() => { if (location.hash !== '#/place/fab') { const b = document.querySelector('#mapLabels .place3[data-place="fab"]'); if (b) b.click(); } return location.hash === '#/place/fab'; }, null, { timeout: 120000, polling: 1500 });
      tapped = await settled('#/place/fab', cardOf.toString());
      await cp.evaluate(() => { location.hash = '#/place/studio'; });
      await cp.waitForFunction(() => { const s = document.getElementById('sheet'); if (location.hash === '#/place/studio' && s && !s.hidden && s.querySelector('[data-key="next"][data-place="fab"]')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        return location.hash === '#/place/fab'; }, null, { timeout: 60000, polling: 1500 });
      along = await settled('#/place/fab', cardOf.toString());
    } catch (e) { problems.push(tag + ': the factory\'s card did not open by a tap and by along (' + e.message.split('\n')[0] + ')'); }
    if (tapped && along) {
      const same = ['title', 'left', 'right', 'bottom', 'width', 'holds'].filter(k => typeof tapped[k] === 'number' ? Math.abs(tapped[k] - along[k]) > 2 : tapped[k] !== along[k]);
      if (same.length) problems.push(tag + ': the factory\'s card differs by the way in (' + same.map(k => k + ' ' + tapped[k] + ' tapped, ' + along[k] + ' along').join('; ') + ')');
      if (!/data-deeper/.test(tapped.holds) || !/data-more/.test(tapped.holds) || !/dials/.test(tapped.holds)) problems.push(tag + ': the factory\'s card lacks the way in, Read more or your chip\'s dials (' + tapped.holds + ')');
      if (vt === 'desktop' && !(tapped.left < 60 && tapped.right < viewport.width / 2 + 60 && tapped.bottom > viewport.height - 60)) problems.push(tag + ': the caption is not at the bottom left (' + JSON.stringify(tapped) + ')');
      if (vt === 'phone' && !(tapped.left < 20 && tapped.right > viewport.width - 20 && tapped.bottom > viewport.height - 30)) problems.push(tag + ': the card is not the sheet at the foot (' + JSON.stringify(tapped) + ')');
    }
    /* Read more: the whole card, at the right on a desktop */
    if (vt === 'desktop' && tapped) await cp.waitForFunction(w => { const s = document.getElementById('sheet'), b = s && s.querySelector('[data-more="1"]'); if (b) b.click();
      if (!s || s.hidden || s.classList.contains('cap') || !s.querySelector('[data-more="0"]')) return false; const r = s.getBoundingClientRect(); return r.left > w / 2 && r.right > w - 40; }, viewport.width, { timeout: 20000, polling: 1000 })
      .catch(() => problems.push(tag + ': Read more does not move the factory\'s card to the side panel'));
    await cp.close(); }
  /* one set of listeners on a host (#366): the dive, the line, the bench and the supply map are shown in one host
     (#diveui), and each time a view opens there its frame is made anew. What the frame, its modes and the Listen switch
     listen to ends with the frame before, so after the line, the dive, the bench, the supply map and the dive again the
     host carries as many as after one dive (counted through a wrapped addEventListener), and a tap on the rail goes
     where it says, not where an old view's handler would fly (after the line, "gate" landed in the data centre) */
  { const tag = 'frame one set of listeners', hp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' }); hp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await hp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ }
      const add = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function (type, fn, opt) { if (this instanceof Element && this.id === 'diveui') (this.oslHeard || (this.oslHeard = [])).push(opt && typeof opt === 'object' ? opt.signal : null); return add.call(this, type, fn, opt); };
      window.oslHeard = () => { const f = document.getElementById('diveui'); return (f && f.oslHeard || []).filter(s => !s || !s.aborted).length; }; });
    /* a view is open in the host once its frame is new (a card not seen before) and, in the dive, the Listen switch is on it */
    const visit = (hp2, h, dive) => hp2.waitForFunction(([h, dive]) => { const f = document.getElementById('diveui'), d = f && f.querySelector(':scope > .dockwrap > .dock');
      if (location.hash.split('/')[1] !== h.split('/')[1]) { location.hash = h; return false; }
      if (!f || f.hidden || !d || d === window.oslDock || !d.firstElementChild || (dive && !f.querySelector(':scope > .lsnbtn'))) return false;
      window.oslDock = d; return true; }, [h, dive], { timeout: 120000, polling: 500 });
    let one = -1;
    try {
      await hp.goto(base + 'index.html#/dive/chip'); await visit(hp, '#/dive/chip', true); one = await hp.evaluate(() => window.oslHeard());
      await visit(hp, '#/line/print', false); await visit(hp, '#/dive/chip', true);
      /* the rail's "gate", tapped at the chip: the dive goes down to the gate (reduced motion: no flight to wait for) */
      const to = await hp.waitForFunction(() => { const h = location.hash; if (/^#\/dive\/gate$/.test(h)) return h; if (!/^#\/dive\//.test(h)) return h;
        const b = document.querySelector('#diveui .rail2 [data-rail="gate"]'); if (b && h === '#/dive/chip') b.click(); return false; }, null, { timeout: 60000, polling: 1000 }).then(r => r.jsonValue()).catch(() => 'nowhere');
      if (to !== '#/dive/gate') problems.push(tag + ': after the line, tapping "gate" on the dive\'s rail lands at ' + to + ', not at the gate');
      await visit(hp, '#/bench', false); await visit(hp, '#/supply', false); await visit(hp, '#/dive/chip', true);
      /* polled: a frame made twice in a row settles on its second; listeners piled up never go away */
      const again = await hp.waitForFunction(n => window.oslHeard() === n && n, one, { timeout: 20000, polling: 500 }).then(() => one).catch(() => hp.evaluate(() => window.oslHeard()));
      if (again !== one) problems.push(tag + ': #diveui carries ' + again + ' listeners after the line, the dive, the bench, the supply map and the dive again, ' + one + ' after one dive');
    } catch (e) { problems.push(tag + ': the host\'s views did not open in turn (' + e.message.split('\n')[0] + ')'); }
    await hp.close(); }

  /* the fifteen (#562, #563, #565): Body and world and Emergence each meet three questions, and every one of the six
     pairs is held where both live: the pair's card, its shape, both marks lit; and #/q/body opens its card (#566) */
  { const tag = 'frame fifteen', fp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    /* hold a with b: Ask open, a's mark tapped, then Hold both (or Hold with) for b; the pair's shape once its card is up */
    const holdTwo = ([a, b]) => { const f = [...document.querySelectorAll('section')].find(x => !x.hidden && x.querySelector(':scope > .marks3')); if (!f) return false;
      const ask = f.querySelector('.modes3 [data-mode="ask"]'); if (ask && ask.getAttribute('aria-selected') !== 'true') { ask.click(); return false; }
      const P = f.querySelector('.dock .qlpair'), lit = l => !!f.querySelector('.mark3[data-lens="' + l + '"][aria-pressed="true"]');
      if (P) return lit(a) && lit(b) ? P.dataset.shape : false;
      const h = f.querySelector('.dock [data-hold="' + b + '"]'); if (h && lit(a)) { h.click(); return false; }
      const m = f.querySelector('.mark3[data-lens="' + a + '"]'); if (m && !lit(a)) m.click(); return false; };
    for (const [hash, a, b, shape] of [['#/dive/gate', 'emerge', 'vn', 'fork'], ['#/place/datacentre/2', 'emerge', 'geo', 'fork'], ['#/bench/need', 'emerge', 'sutton', 'chain'],
      ['#/place/phones/0', 'body', 'copy', 'fork'], ['#/place/cars/0', 'body', 'physics', 'fork'], ['#/dive/ecu/car', 'body', 'dig', 'chain']]) {
      await fp.goto(base + 'index.html' + hash);
      const got = await fp.waitForFunction(holdTwo, [a, b], { timeout: 90000, polling: 500 }).then(r => r.jsonValue(), () => null);
      if (got !== shape) problems.push(tag + ' ' + hash + ': holding ' + a + ' with ' + b + ' does not show their meeting as a ' + shape + ' (' + got + ')');
    }
    await fp.goto(base + 'index.html#/q/body');
    await fp.waitForFunction(() => location.hash === '#/q/body' && !!window.__qcard && window.__qcard.state().q === 'body' && window.__qcard.state().drawn, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': #/q/body does not open its card'));
    await fp.close(); }

  /* the line's station card says no size of the level (#777); the dive's card keeps its size */
  { const tag = 'frame line size', lp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    const headOf = hash => { if (location.hash !== hash) location.hash = hash; const k = [...document.querySelectorAll('.f2head .f2k')].find(e => e.offsetParent); return k ? k.textContent : false; };
    await lp.goto(base + 'index.html#/line/crystal');
    const a = await lp.waitForFunction(headOf, '#/line/crystal', { timeout: 90000, polling: 500 }).then(r => r.jsonValue(), () => null);
    if (a === null) problems.push(tag + ': #/line/crystal shows no card head'); else if (/across/.test(a)) problems.push(tag + ': the crystal station\'s card head still says a size (' + a + ')');
    await lp.evaluate(() => { location.hash = '#/dive/block'; });
    const b = await lp.waitForFunction(h => { if (location.hash !== h) location.hash = h; const k = [...document.querySelectorAll('.f2head .f2k')].find(e => e.offsetParent && /across/.test(e.textContent)); return k ? k.textContent : false; }, '#/dive/block', { timeout: 90000, polling: 500 }).then(r => r.jsonValue(), () => null);
    if (!b || !/200 µm across/.test(b)) problems.push(tag + ': the dive\'s block card head lost its size (' + b + ')');
    await lp.close(); }

  /* the block's front held at the chip (#771): #/on/geo+eff/dive/chip opens Geometry with Efficiency where both are
     lenses; the card says its model is one block's, the picture dims the chip but for the block, drawn magnified beside
     it with its name over it, and moving the memory into the logic draws the slices there */
  { const tag = 'frame front at the chip', cp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await cp.goto(base + 'index.html#/on/geo+eff/dive/chip');
    const got = await cp.waitForFunction(() => { if (location.hash !== '#/on/geo+eff/dive/chip') location.hash = '#/on/geo+eff/dive/chip';
      const box = [...document.querySelectorAll('[data-lppair="eff.geo"][data-lplevel="chip"]')].find(e => e.offsetParent), svg = document.querySelector('.lenspaint:not([hidden]) svg[data-pair="eff.geo"]');
      if (!box || !svg || !box.querySelector('.lpfrom') || !box.querySelector('.lpfront, svg') || !document.querySelector('.lenspins:not([hidden]) .lpfrompin')) return false;
      const n = box.querySelector('[data-lppc="eff.geo:n"]'); if (!n) return false;
      if (n.value !== '10') { n.value = '10'; n.dispatchEvent(new Event('input', { bubbles: true })); return false; }
      return svg.innerHTML.includes('clip-path="url(#lpLoupe)"') && svg.innerHTML.includes('var(--good)'); }, null, { timeout: 120000, polling: 1000 }).then(() => true, () => false);
    if (!got) problems.push(tag + ': #/on/geo+eff/dive/chip does not draw the block\'s front at the chip (the card saying its model is one block\'s, the block magnified on the picture, its slices as the memory moves in)');
    await cp.close(); }

  /* memory that computes, at its hottest (#909): the answers off with heat are a measured array's spread on a guessed
     room error, never the drawn noise, so at 105 °C some answers are off but far from all (the drawing's growth put
     every one off), and the card marks what the number stands on */
  { const tag = 'frame fork heat', hp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); hp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await hp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    const at = '#/on/copy+physics/dive/block';
    await hp.goto(base + 'index.html' + at);
    const off = await hp.waitForFunction(h => { if (location.hash !== h) location.hash = h;
      const box = [...document.querySelectorAll('[data-lppair="copy.physics"]')].find(e => e.offsetParent); if (!box) return false;
      const r = box.querySelector('[data-lppc="copy.physics:celsius"]'); if (!r) return false;
      if (r.value !== r.max) { r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); return false; }
      const cells = [...box.querySelectorAll('.lptwo span')], i = cells.findIndex(s => /off/i.test(s.textContent));
      /* the engine's own share (data-lpv), since the dive shows it rough (#877) */
      return i >= 0 && cells[i + 2] && cells[i + 2].dataset.lpv && box.querySelector('[data-lpcim]') ? +cells[i + 2].dataset.lpv * 100 : false; }, at, { timeout: 120000, polling: 1000 }).then(r => r.jsonValue(), () => null);
    if (off === null) problems.push(tag + ': memory that computes, heated to its hottest, shows no answers off or no mark of what they stand on');
    else if (!(off > 0 && off < 50)) problems.push(tag + ': at 105 °C memory that computes puts ' + off + '% of its answers off (a measured array\'s spread puts some off, far from all)');
    await hp.close(); }

  /* the main thread on the bar (#852, src/v2/thread.js): seven marks beside where you are, the two told dotted, the turn
     read from your machine lit (at the walls on your stack as the lab's example; moving once the voltage is let go), a tap
     going where that turn is played; on a phone yours alone, and on the first page's phone bar Hold's tally keeps the room */
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'frame thread ' + w, tp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' }); tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await tp.addInitScript(th => { try { if (sessionStorage.getItem('osl-smoke-thread')) return; sessionStorage.setItem('osl-smoke-thread', '1'); localStorage.clear(); localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', th); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } }, scheme);
    await tp.goto(base + 'index.html#/stack');
    const at = await tp.waitForFunction(() => { if (location.hash !== '#/stack') location.hash = '#/stack'; const T = window.__thread, M = T && T.marks(); if (!M || M.length !== 7) return null;
      const bar = document.querySelector('.bar').getBoundingClientRect(), shown = [...document.querySelectorAll('#thread [data-thread]')].filter(a => a.offsetParent).map(a => { const r = a.getBoundingClientRect(); return { id: a.dataset.thread, inBar: r.top >= bar.top - 1 && r.bottom <= bar.bottom + 1, x0: r.left, x1: r.right }; });
      const flag = document.getElementById('breakbtn').getBoundingClientRect();
      return { now: T.now(), told: M.filter(m => m.told).map(m => m.id), on: M.filter(m => m.on).map(m => m.id), shown, clear: shown.every(s => s.inBar && (s.x1 <= flag.left || s.x0 >= flag.right)), wide: document.documentElement.scrollWidth > innerWidth + 1 }; }, null, { timeout: 90000, polling: 700 }).then(r => r.jsonValue(), () => null);
    if (!at) problems.push(tag + ': the bar draws no thread of seven marks on #/stack');
    else {
      if (at.now !== 'walls' || at.on.join() !== 'walls') problems.push(tag + ': on your stack as the lab\'s example the thread does not light the walls: ' + JSON.stringify(at));
      if (at.told.join() !== 'shrink,walls') problems.push(tag + ': the told marks are not the two of Hold: ' + at.told.join());
      if (w > 720 ? at.shown.length !== 7 : at.shown.map(s => s.id).join() !== 'walls') problems.push(tag + ': ' + (w > 720 ? 'a desktop does not show all seven marks' : 'a phone does not fold the thread to the mark lit') + ': ' + JSON.stringify(at.shown));
      if (!at.clear || at.wide) problems.push(tag + ': the thread leaves the bar, covers Break it or scrolls the page sideways: ' + JSON.stringify(at));
      /* on a phone its count says what it counts: a turn, of seven (#1068) */
      if (w <= 720) await tp.waitForFunction(() => { const e = document.querySelector('#thread .thd.on s'); return !!e && e.getBoundingClientRect().width > 0 && /\d\/7/.test(e.textContent) && /[^\d\s/]/.test(e.textContent); }, null, { timeout: 15000 })
        .catch(async () => problems.push(tag + ': on a phone the thread\'s count does not say what it counts: ' + await tp.evaluate(() => (document.querySelector('#thread .thd.on s') || {}).textContent)));
      /* the voltage let go: your machine moves to the next turn, and the bar follows */
      const moved = await tp.waitForFunction(() => { const v = window.__stack, T = window.__thread; if (!v || v.busy() || !T) return false;
        if (Math.abs(v.S.F.V - 0.5) > 1e-6) { v.letGo('V', 0.5); document.dispatchEvent(new Event('pointerup')); return false; }
        if (T.now() !== 'moving') { document.dispatchEvent(new Event('pointerup')); return false; } return document.querySelector('#thread [aria-current="step"]').dataset.thread; }, null, { timeout: 30000, polling: 900 }).then(r => r.jsonValue(), () => null);
      if (moved !== 'moving') problems.push(tag + ': letting the voltage go does not light the turn moving on the bar: ' + await tp.evaluate(() => window.__thread && window.__thread.now()));
      /* a mark tapped goes where its turn is played */
      if (w > 720) { const href = await tp.evaluate(() => { const a = document.querySelector('#thread [data-thread="fork"]'); a.click(); return a.getAttribute('href'); });
        const went = await tp.waitForFunction(h => location.hash === h, href, { timeout: 15000, polling: 300 }).then(() => true, () => false);
        if (!went || !/^#\/do\//.test(href)) problems.push(tag + ': the fork mark does not go where the fork is played (' + href + ')'); }
      else { await tp.evaluate(() => { location.hash = '#/'; });
        const hid = await tp.waitForFunction(() => { if (location.hash !== '#/') location.hash = '#/'; const n = document.getElementById('thread'), hb = document.querySelector('.bar .hbar'); return hb && n && !n.querySelector('[data-thread]:not([hidden])')?.offsetParent ? true : false; }, null, { timeout: 60000, polling: 700 }).then(() => true, () => false);
        if (!hid) problems.push(tag + ': on the first page\'s phone bar the thread does not leave the room to Hold\'s tally'); }
    }
    await tp.close();
  }
}
