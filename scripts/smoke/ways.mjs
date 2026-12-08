import { S } from './shared.mjs';

export const about = 'the ways on the picture: Go inside on the island, along and in on the line, one way down through a chip (the stack is Make, along from the dive), the phone\'s peek and swipe, along round the loop keeping the level, and → at the end of the line and the studio';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  /* the ways on the picture (src/v2/frame.js): on the island, pointing at a building with an inside says so (a ring
     round it, Go inside over it); on the line, the next station is a button along the line (→), and a station with an
     inside has its way in (↓) with the machine ringed; each is the card's own control, mirrored */
  S.at = 'ways'; { const tag = 'ways', wp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
    wp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await wp.goto(base + 'index.html#/island');
    let goSeen = false;
    for (let i = 0; i < 6 && !goSeen; i++) {
      const r = await wp.waitForFunction(() => { const e = document.querySelector('#mapLabels .place3[data-place="fab"]'); if (!e || e.style.opacity === '0') return null; const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, null, { timeout: 30000, polling: 1000 }).then(h => h.jsonValue(), () => null);
      if (r) { await wp.mouse.move(r.x + 40, r.y + 40); await wp.mouse.move(r.x, r.y, { steps: 3 }); }
      goSeen = await wp.waitForFunction(() => { const g = document.querySelector('#mapLabels .go3'); return document.getElementById('mapCanvas').classList.contains('goin') && !!g && g.style.opacity !== '0'; }, null, { timeout: 10000, polling: 500 }).then(() => true, () => false);
    }
    if (!goSeen) problems.push(tag + ': pointing at the factory on the island does not invite you in');
    await wp.mouse.move(5, 790);
    await wp.evaluate(() => { location.hash = '#/line/print'; });
    await wp.waitForFunction(() => !!document.querySelector('#diveui .wayon:not([hidden]) .wogo') && !!document.querySelector('#diveui .wayin:not([hidden]) .wigo') && !!document.querySelector('#diveui .dock [data-in][href="#/fab/print"]'), null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': at print, the line shows no way along and no way into the printing station on the picture'));
    await wp.waitForFunction(() => !!document.querySelector('#diveui .wayin.at'), null, { timeout: 30000, polling: 1000 }).catch(() => problems.push(tag + ': at print, the way in does not stand beside the machine with a ring on it'));
    await wp.waitForFunction(() => { const b = document.querySelector('#diveui .wayon:not([hidden]) .wogo'); if (b && location.hash === '#/line/print') b.click(); return location.hash === '#/line/etch'; }, null, { timeout: 60000, polling: 3000 })
      .catch(() => problems.push(tag + ': the way along on the picture does not go to the next station'));
    /* inside a station of your chip's line (#512): the machine at work and your wafer, then your die down to a switch */
    await wp.waitForFunction(() => { const b = document.querySelector('#diveui .wayin:not([hidden]) .wigo'); if (b && location.hash === '#/line/etch' && /#\/fab\/etch/.test(b.getAttribute('href') || '')) b.click(); return location.hash.startsWith('#/fab/etch') && !document.getElementById('studioui').hidden; }, null, { timeout: 60000, polling: 3000 })
      .catch(() => problems.push(tag + ': the way in on the line does not go inside the station, to its machine and your wafer'));
    await wp.close(); }
  /* steps are along, levels are in · out (#266): on the line and in the studio the steps are one line from left to right,
     walked with → and Next; the rail at the side holds only the level a step shows, and is absent where it shows none.
     ↓ at the job goes in to the blocks as laid out. On a phone the steps are a strip with ← → and a count. Each page its own */
  for (const [vt, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]]) {
    S.at = 'ways steps ' + vt; const tag = 'ways steps ' + vt, tp = await browser3d.newPage({ viewport });
    tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await tp.goto(base + 'index.html#/line/print');
    /* where the frame says you are: the step lit, the level on the rail (if a rail is drawn), the strip on a phone */
    await tp.evaluate(() => { window.smokeSteps = () => { const c = document.querySelector('#diveui .steps2 [aria-current]'), r = document.querySelector('#diveui .rail2'), l = r && !r.hidden && r.querySelector('[aria-current]'), stl = document.querySelector('#diveui .steps2 .stl');
      return { n: document.querySelectorAll('#diveui .steps2 [data-step]').length, step: c && c.dataset.step, level: l ? l.dataset.rail : null, rail: !!r && !r.hidden,
        levels: (r ? [...r.querySelectorAll('[data-rail]')].map(b => b.dataset.rail) : []).join(','), line: !!stl && getComputedStyle(stl).display !== 'none',
        strip: (document.querySelector('#diveui .steps2 .stk') || {}).textContent || '', hash: location.hash, view: document.getElementById('diveui').dataset.flat || '', move: document.documentElement.dataset.move || '' }; }; });
    /* a failure says what the frame showed at the end (#970: the studio's steps failed now and then on a slow runner,
       and the message alone could not say whether the studio had opened at all) */
    const fail = say => () => tp.evaluate(() => JSON.stringify(window.smokeSteps())).catch(() => '?').then(h => { problems.push(tag + ': ' + say + ' (seen: ' + h + ')'); }), wait = { timeout: 90000, polling: 1500 };
    await tp.waitForFunction(() => { const h = window.smokeSteps(); return h.n === 11 && h.step === 'print' && h.level === 'gate' && h.levels === 'chip,block,gate,switch,atom'; }, null, wait)
      .catch(fail('the line does not show its eleven steps with print lit, and the gate on a rail of levels only'));
    if (vt === 'phone') await tp.waitForFunction(() => { const h = window.smokeSteps(); return !h.line && /5/.test(h.strip) && /11/.test(h.strip); }, null, wait).catch(fail('on a phone the steps are not a strip with a count'));
    else await tp.waitForFunction(() => window.smokeSteps().line, null, wait).catch(fail('on a desktop the steps are not drawn as a line'));
    /* → walks along to the next step, and the rail follows to the switch */
    await tp.waitForFunction(() => { if (location.hash === '#/line/print') { const c = document.getElementById('diveCanvas'); c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); }
      const h = window.smokeSteps(); return h.step === 'etch' && h.level === 'switch' && h.hash === '#/line/etch'; }, null, wait).catch(fail('→ does not walk the line to etching, with the switch on the rail'));
    /* a step that shows no level has no rail */
    await tp.evaluate(() => { location.hash = '#/line/test'; });
    await tp.waitForFunction(() => { const h = window.smokeSteps(); return h.step === 'test' && !h.rail; }, null, wait).catch(fail('at the test step, which shows no level, a rail of levels is still drawn'));
    /* the studio: the same line of steps; check shows no level; Next walks along to the gates */
    await tp.evaluate(() => { location.hash = '#/bench/check'; });
    await tp.waitForFunction(() => { const h = window.smokeSteps(); return h.n === 6 && h.step === 'check' && !h.rail; }, null, wait).catch(fail('the studio does not show its six steps with check lit and no rail'));
    await tp.waitForFunction(() => { const b = document.querySelector('#diveui .dock [data-along][data-key="next"]'); if (b && location.hash === '#/bench/check') b.click();
      const h = window.smokeSteps(); return h.step === 'gates' && h.level === 'gate' && h.levels === 'chip,block,gate'; }, null, wait).catch(fail('Next in the studio does not walk along to the gates, with the gate on the rail'));
    /* ↓ at the job goes in, to the blocks as laid out */
    await tp.evaluate(() => { location.hash = '#/bench/need'; });
    await tp.waitForFunction(() => { const h = window.smokeSteps(); return h.step === 'need' && h.level === 'chip'; }, null, wait).catch(fail('the job does not show the chip on the rail'));
    await tp.waitForFunction(() => { if (location.hash === '#/bench/need' && document.querySelector('#diveui .dock [data-in]')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      const h = window.smokeSteps(); return h.step === 'layout' && h.level === 'block'; }, null, wait).catch(fail('↓ at the job does not go in to the blocks as laid out'));
    if (vt === 'desktop' && (await tp.evaluate(() => document.documentElement.scrollWidth - innerWidth)) > 0) problems.push(tag + ': the page scrolls sideways');
    await tp.close();
  }
  /* one way down through a chip (#230): the dive is the way down; the stack is the same level as made, reached along
     the loop (← from Use: Ship and Test, where a gate is not drawn, carry it, and Make picks it up; the steps left the
     bar in #806), and along back (→) returns to the dive at the same level. Neither card offers a second way down, and an old address of the stack
     is the same place. A page of its own, as it moves between views */
  S.at = 'ways stack'; { const tag = 'ways stack', sp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.goto(base + 'index.html#/dive/gate');
    const ways = ui => [...document.querySelectorAll(ui + ' .dock [data-in], ' + ui + ' .wayin:not([hidden]) .wigo')].map(e => e.getAttribute('href') || 'row ' + e.dataset.rowgo);
    await sp.waitForFunction(() => location.hash === '#/dive/gate' && !!document.querySelector('#diveui .rail2 [aria-current][data-rail="gate"]'), null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': the dive did not open at the gate'));
    if ((await sp.evaluate(ways, '#diveui')).some(h => /^#\/chip\//.test(h))) problems.push(tag + ': the dive offers the stack as a way down');
    await sp.waitForFunction(() => { if (location.hash !== '#/chip/2/build') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
      const c = document.querySelector('#chipui .rail2 [aria-current]');
      return location.hash === '#/chip/2/build' && !document.getElementById('chipui').hidden && !!c && c.dataset.rail === 'gate' && /Print/.test(document.querySelector('#chipui .dock').textContent); }, null, { timeout: 90000, polling: 2500 })
      .catch(() => problems.push(tag + ': along to Make from the dive\'s gate (← ← ←) does not land on the gate as made'));
    /* the stack's only way down is its own next level; no flat dive beside it */
    const inStack = await sp.evaluate(ways, '#chipui');
    if (!inStack.length || inStack.some(h => !/^row /.test(h))) problems.push(tag + ': the gate as made offers another way down: ' + inStack.join(', '));
    if (/flat dive/i.test(await sp.textContent('#chipui').catch(() => ''))) problems.push(tag + ': the stack still offers the flat dive');
    await sp.waitForFunction(() => { if (location.hash !== '#/dive/gate') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      const c = document.querySelector('#diveui .rail2 [aria-current]');
      return location.hash === '#/dive/gate' && !document.getElementById('diveui').hidden && !!c && c.dataset.rail === 'gate'; }, null, { timeout: 90000, polling: 2500 })
      .catch(() => problems.push(tag + ': along back to Use from the gate as made (→ → →) does not return to the dive\'s gate'));
    /* an old address of the stack still opens it, and the address then says where you are */
    await sp.evaluate(() => { location.hash = '#/chip/1'; });
    await sp.waitForFunction(() => location.hash === '#/chip/1/build' && !!document.querySelector('#chipui .rail2 [aria-current][data-rail="block"]'), null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': an old address of the stack does not open the block as made'));
    await sp.close(); }
  /* along keeps the level round the loop (#368): → from the dive's gate (Use) wraps round to the Lab (Open), where there
     is no gate, and says what comes next (the card offers the gate as designed); the next →
     picks the gate up again in the studio, on the die as designed (#506). And → at the end of the line and of the studio goes where Next says */
  S.at = 'ways round'; { const tag = 'ways round', rp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } }), wait = { timeout: 90000, polling: 2000 };
    rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await rp.goto(base + 'index.html#/dive/gate');
    await rp.waitForFunction(() => { if (location.hash === '#/dive/gate' && document.querySelector('#diveui .rail2 [aria-current][data-rail="gate"]')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      return location.hash === '#/place/lab' && !!document.querySelector('#sheet:not([hidden]) .around [data-key="next"][href="#/studio/gate"]'); }, null, wait)
      .catch(() => problems.push(tag + ': → from the dive\'s gate does not wrap round to the Lab with the gate as designed offered next'));
    await rp.waitForFunction(() => { if (location.hash === '#/place/lab' && document.querySelector('#sheet:not([hidden]) .around [data-key="next"]')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      return location.hash === '#/studio/gate'; }, null, wait)
      .catch(() => problems.push(tag + ': → → from the dive\'s gate does not reach the gate as designed (#/studio/gate)'));
    for (const [from, to] of [['#/line/ship', '#/place/port'], ['#/bench/masks', '#/line/print']]) {
      await rp.goto('about:blank'); await rp.goto(base + 'index.html' + from);
      await rp.waitForFunction(([f, d]) => { const a = document.querySelector('#diveui .dock [data-key="next"]'); if (location.hash === f && a && a.getAttribute('href') === d) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        return location.hash === d; }, [from, to], wait)
        .catch(() => problems.push(tag + ': → at the end of ' + from + ' does not go where Next says, ' + to));
    }
    await rp.close(); }
  /* the dive on a phone: the card rests as a peek, opens when touched and steps aside when the picture is touched; a
     swipe up on the picture goes one level in */
  S.at = 'ways phone'; { const tag = 'ways phone', pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.goto(base + 'index.html#/dive/chip');
    /* at rest the peek shows the level's name (the caption's head, src/v2/frame2.js) */
    await pp.waitForSelector('#diveui .dockwrap.peek .dock .f2head .f2t', { timeout: 90000 }).catch(() => problems.push(tag + ': the dive\'s card does not rest as a peek on a phone'));
    await pp.waitForFunction(() => { const w = document.querySelector('#diveui .dockwrap'); if (w && w.classList.contains('peek')) w.click(); return !!w && !w.classList.contains('peek'); }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': touching the peek does not open the card'));
    /* on the picture, above the open card (a level with a search has a taller card) */
    { const y = await pp.evaluate(() => Math.min(300, Math.round(document.querySelector('#diveui .dockwrap').getBoundingClientRect().top) - 60)), c = await pp.context().newCDPSession(pp);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); }
    await pp.waitForSelector('#diveui .dockwrap.peek', { timeout: 15000 }).catch(() => problems.push(tag + ': touching the picture does not let the card down'));
    /* a flick is a swipe done within 450 ms (src/app/world.js): the touch and its moves go 20 ms apart, each sent without
       waiting for the last one's answer (on a busy machine those answers took the swipe past 450 ms, a slow drag that
       went nowhere), and the finger lifts once the moves are in (all at once, the lift could come before any move and
       read as a tap). Two moves are enough (the flick reads the first that moves and where the finger lifts), so a
       page that handles a touch only between its frames still has them all in time */
    const swipe = async () => { const c = await pp.context().newCDPSession(pp);
      const sent = [c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 420 }] })];
      for (const y of [345, 270]) { await new Promise(r => setTimeout(r, 20)); sent.push(c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y }] })); }
      await Promise.all(sent); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); };
    /* the card is let down with a slide (and rises for a moment as it starts): until it has settled, a touch at the
       finger's place lands on it, not on the picture (it then drags the card, and the next touches fall on its
       question). Each swipe waits for the card at rest, still for 400 ms, and the picture under the finger */
    const onPicture = () => pp.waitForFunction(() => {
      const w = document.querySelector('#diveui .dockwrap'), top = w ? Math.round(w.getBoundingClientRect().top) : -1, now = performance.now(), k = window.__peekRest;
      if (!k || k.top !== top) { window.__peekRest = { top, since: now }; return false; }
      return w.classList.contains('peek') && now - k.since >= 400 && document.elementFromPoint(200, 420) === document.getElementById('diveCanvas'); }, null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
    /* what the swipes met, said if they fail: each touch's start, end or cancel, with what it landed on, and the address */
    await pp.evaluate(() => { window.__swipes = []; const t0 = performance.now(); for (const k of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(k, e => window.__swipes.push(k.slice(7) + ' ' + Math.round(performance.now() - t0) + 'ms on ' + (e.target.id || String(e.target.className).split(' ')[0]) + ' y' + Math.round(e.clientY)), true); addEventListener('hashchange', () => window.__swipes.push(location.hash)); });
    let deeper = false;
    for (let i = 0; i < 4 && !deeper; i++) { if (!await onPicture()) continue; await swipe(); deeper = await pp.waitForFunction(() => location.hash === '#/dive/block', null, { timeout: 15000, polling: 500 }).then(() => true, () => false); }
    if (!deeper) problems.push(tag + ': a swipe up on the picture does not go a level in (' + await pp.evaluate(() => (window.__swipes || []).join(', ') + '; at ' + location.hash).catch(() => '?') + ')');
    await pp.close(); }
  /* focus in the address (#571, src/engines/focus.js): in the dive and the line the address holds the whole focus, so a
     shared link opens exactly what the sender saw: a part picked on the dive, a lens held at a level, a part picked on
     the line. Each opened in a page of its own, and the address must stay as it was sent */
  { const tag = 'ways focus', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } }); fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await fp.goto(base + 'index.html#/dive/block?thing=cells');
    await fp.waitForFunction(() => !!document.querySelector('#diveui:not([hidden]) [data-pick="cells"].on, #diveui:not([hidden]) [data-seek="cells"].looked') && location.hash === '#/dive/block?thing=cells' &&
      !!window.__focus.now() && window.__focus.now().thing === 'cells' && window.__focus.now().rung === 'block', null, { timeout: 90000, polling: 1000 })
      .catch(async () => problems.push(tag + ': a link to a part picked on the dive does not open with that part picked, or loses it from the address (' + await fp.evaluate(() => location.hash).catch(() => '?') + ')'));
    await fp.goto(base + 'index.html#/on/physics/dive/gate');
    await fp.waitForFunction(() => !!document.querySelector('#diveui:not([hidden]) [data-lensoff]') && location.hash === '#/on/physics/dive/gate' && !!window.__focus.now() && window.__focus.now().question === 'physics', null, { timeout: 90000, polling: 1000 })
      .catch(async () => problems.push(tag + ': a link to a level with a lens held does not open with the lens on, or loses it from the address (' + await fp.evaluate(() => location.hash).catch(() => '?') + ')'));
    await fp.goto(base + 'index.html#/line/print?thing=mask');
    await fp.waitForFunction(() => { const c = document.querySelector('#diveui:not([hidden]) .steps2 [aria-current]'); return !!c && c.dataset.step === 'print' && location.hash === '#/line/print?thing=mask' && !!window.__focus.now() && window.__focus.now().thing === 'mask' && window.__focus.now().stage === 'make'; }, null, { timeout: 90000, polling: 1000 })
      .catch(async () => problems.push(tag + ': a link to a part picked on the line does not keep it in the address (' + await fp.evaluate(() => location.hash).catch(() => '?') + ')'));
    /* a part picked by hand goes into the address, and a level changed leaves it behind */
    await fp.goto(base + 'index.html#/dive/block');
    await fp.waitForFunction(() => { const b = document.querySelector('#diveui:not([hidden]) [data-pick]:not(.on), #diveui:not([hidden]) [data-seek]:not(.looked)'); if (b && location.hash === '#/dive/block') b.click(); return /^#\/dive\/block\?thing=[a-z]+$/.test(location.hash); }, null, { timeout: 90000, polling: 1500 })
      .catch(async () => problems.push(tag + ': a part picked on the dive is not written to the address (' + await fp.evaluate(() => location.hash).catch(() => '?') + ')'));
    await fp.close(); }
  /* a reading page opened from its address (a link, a reload) never shows the island's welcome card first, nor behind it
     (#774, as What if? #365): from load, every change to the card and every frame is looked at and any sighting is kept,
     until the page's heading is up and at least three seconds have passed; the island opened from its address still
     shows its card */
  S.at = 'ways cold pages'; { const tag = 'ways cold pages';
    const watch = () => {
      window.heroSeen = []; const t0 = performance.now();
      window.heroLook = () => { const h = document.getElementById('hero'); if (h && !h.hidden && !h.classList.contains('away') && h.getBoundingClientRect().height > 0 && +getComputedStyle(h).opacity > 0.05) window.heroSeen.push(Math.round(performance.now() - t0)); };
      const tick = () => { window.heroLook(); if (performance.now() - t0 < 30000) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      document.addEventListener('DOMContentLoaded', () => { const h = document.getElementById('hero'); if (h) new MutationObserver(window.heroLook).observe(h, { attributes: true }); });
      try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } };
    /* the island's own pages (a place, the Lab's build, the ecosystem, #861) open in the island's card (#sheet), not the page */
    for (const at of ['#/read', '#/log', '#/you', '#/challenges', '#/questions', '#/machines', '#/w/fail', '#/place/lab', '#/build', '#/ecosystem']) {
      const inSheet = /^#\/(place|build|ecosystem)\b/.test(at);
      const cp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
      cp.on('pageerror', e => problems.push(tag + ' ' + at + ': ' + e.message));
      await cp.addInitScript(watch);
      await cp.goto(base + 'index.html' + at);
      const up = await cp.waitForFunction(sheet => { window.heroLook(); const p = document.getElementById(sheet ? 'sheet' : 'page'), h = p && !p.hidden && (sheet ? p : p.querySelector('h1, h2'));
        return !!h && !!h.textContent.trim() && performance.now() > 3000; }, inSheet, { timeout: 90000, polling: 200 }).then(() => true, () => false);
      if (!up) problems.push(tag + ': ' + at + ' opened from its address does not show ' + (inSheet ? 'its card' : 'its page with a heading'));
      const seen = await cp.evaluate(() => window.heroSeen.slice(0, 3)).catch(() => []);
      if (seen.length) problems.push(tag + ': ' + at + ' opened from its address shows the island\'s welcome card (seen at ' + seen.join(', ') + ' ms after load)');
      await cp.close();
    }
    const ip = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    ip.on('pageerror', e => problems.push(tag + ' #/island: ' + e.message));
    await ip.addInitScript(watch);
    await ip.goto(base + 'index.html#/island');
    await ip.waitForFunction(() => { window.heroLook(); return window.heroSeen.length > 0; }, null, { timeout: 90000, polling: 500 })
      .catch(() => problems.push(tag + ': the island opened from its address no longer shows its welcome card'));
    await ip.close(); }

  /* the Level move (#876, docs/ONE-WORLD.md §4): the level strip on the thing at every level of the transistor, the part
     you hold kept as you change level, through the views that already draw a level (the dive's switch, Invent a
     transistor) and the level view that draws the rest; Ensemble's challenge judged by its model */
  S.at = 'ways level'; { const tag = 'ways level', lp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await lp.goto(base + 'index.html#/level/transistor/principle/mechanism');
    await lp.waitForFunction(() => { const v = document.getElementById('lvv'); return !!v && !v.hidden && !!v.querySelector('.lvstrip .lvon[data-lv="principle"]') && !!v.querySelector('.lvparts [aria-current][href$="/principle/mechanism"]') && !!v.querySelector('.lvfig svg .lvtick') && !!v.querySelector('.lvside .fid'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': #/level/transistor/principle/mechanism does not show the energy hill with its strip, its parts and its mark'));
    /* a level the view draws: the same part, the runs looked up */
    await lp.waitForFunction(() => { const a = document.querySelector('#lvv .lvstrip a[data-lv="exact"]'); if (a && !/\/exact\//.test(location.hash)) a.click();
      return location.hash === '#/level/transistor/exact/mechanism' && !!document.querySelector('#lvv .lvfig .lvcurve.on') && !!document.querySelector('#lvv .lvtool'); }, null, { timeout: 60000, polling: 2000 })
      .catch(() => problems.push(tag + ': the strip does not move from Principle to Exact keeping the mechanism, or Exact draws no curve from the runs'));
    /* a level another view draws: the dive's switch, the strip on its frame, Intuition lit */
    await lp.waitForFunction(() => { const a = document.querySelector('#lvv:not([hidden]) .lvstrip a[data-lv="intuition"]'); if (a && /^#\/level\//.test(location.hash)) a.click();
      return /^#\/dive\/switch/.test(location.hash) && !!document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden]) .lvon[data-lv="intuition"]'); }, null, { timeout: 90000, polling: 3000 })
      .catch(() => problems.push(tag + ': the strip does not lead to the dive\'s switch, or the dive shows no strip with Intuition lit'));
    await lp.waitForFunction(() => { const a = document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden]) a[data-lv="engineering"]'); if (a && /^#\/dive\//.test(location.hash)) a.click();
      return /^#\/do\/transistor/.test(location.hash) && !!document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden]) .lvon[data-lv="engineering"]'); }, null, { timeout: 90000, polling: 3000 })
      .catch(() => problems.push(tag + ': from the dive the strip does not lead to Invent a transistor, Engineering lit'));
    /* and on to Ensemble, the mechanism still held */
    await lp.waitForFunction(() => { const a = document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden]) a[data-lv="ensemble"]'); if (a && /^#\/do\//.test(location.hash)) a.click();
      return location.hash === '#/level/transistor/ensemble/mechanism' && !!document.querySelector('#lvv:not([hidden]) .lvfig .lvwear'); }, null, { timeout: 90000, polling: 3000 })
      .catch(() => problems.push(tag + ': the strip does not reach Ensemble holding the mechanism'));
    /* the challenge: judged by the model, at the voltage you set */
    await lp.waitForFunction(() => { const i = document.querySelector('#lvv input[data-lvk="V"]'); if (i && i.value !== '1.8') { i.value = '1.8'; i.dispatchEvent(new Event('input', { bubbles: true })); }
      return !!document.querySelector('#lvv .lvch.ok'); }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': Ensemble\'s challenge is not met at 1.8 V'));
    await lp.close(); }

  /* the Level move's keys (#1008): ] one level up and [ one down, the part held kept, wherever a strip is shown */
  S.at = 'ways level keys'; { const tag = 'ways level keys', kp = await browser.newPage({ viewport: { width: 1280, height: 820 } });
    kp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await kp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await kp.goto(base + 'index.html#/level/transistor/exact/model');
    await kp.waitForFunction(() => !!document.querySelector('#lvv:not([hidden]) .lvstrip .lvon[data-lv="exact"]'), null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': #/level/transistor/exact/model shows no strip'));
    /* redone until it lands: ] from Exact is Ensemble, holding the model */
    await kp.waitForFunction(() => { if (location.hash === '#/level/transistor/exact/model') document.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true, cancelable: true }));
      return location.hash === '#/level/transistor/ensemble/model' && !!document.querySelector('#lvv:not([hidden]) .lvstrip .lvon[data-lv="ensemble"]'); }, null, { timeout: 30000, polling: 1500 })
      .catch(() => problems.push(tag + ': ] from Exact does not move one level up to Ensemble, the model kept'));
    await kp.waitForFunction(() => { if (location.hash === '#/level/transistor/ensemble/model') document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true, cancelable: true }));
      return location.hash === '#/level/transistor/exact/model'; }, null, { timeout: 30000, polling: 1500 })
      .catch(() => problems.push(tag + ': [ from Ensemble does not move one level down to Exact'));
    await kp.close(); }

  /* parts acting together (#849, docs/TOGETHER.md): the door from the dive at the block, the Ensemble view's two levels
     in one language (the parts, a fan of a hundred histories that fills, how often with its range), a dial that runs
     the fan again, and the way back to the dive at the same level. The together section's checks, here until the owner
     gives it its line in CI */
  S.at = 'ways together'; { const tag = 'ways together', tp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await tp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await tp.goto(base + 'index.html#/dive/block');
    await tp.waitForFunction(() => { const d = document.querySelector('section.f2:not([hidden]) > a.tgdoor:not([hidden])'); if (d && /^#\/dive\/block/.test(location.hash)) d.click(); return /^#\/together\/block$/.test(location.hash); }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': the dive at the block shows no door to parts acting together, or it does not lead to #/together/block'));
    await tp.waitForFunction(() => { const v = document.getElementById('tgv'); return !!v && !v.hidden && v.dataset.level === 'block' && v.querySelectorAll('.tgagsvg .tga').length === 9 && v.querySelectorAll('.tgfansvg .tgh path').length === 100 && /\d+ of 100/.test((v.querySelector('.tgbig') || {}).textContent || '') && !!v.querySelector('.tgrange'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': #/together/block does not draw nine parts, a fan of 100 histories and how often with its range'));
    /* a dial: 25 lines in a bundle, the parts redrawn and the fan run again */
    await tp.waitForFunction(() => { const b = document.querySelector('#tgv button[data-tgk="copies"][data-tgo="25"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      return document.querySelectorAll('#tgv .tgagsvg .tga').length === 25 && document.querySelectorAll('#tgv .tgfansvg .tgh path').length === 100; }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': a dial of scale does not redraw the parts and run the fan again'));
    /* the atom, the same language */
    await tp.waitForFunction(() => { const a = document.querySelector('#tgv .tglevels a[href="#/together/atom"]'); if (a && location.hash !== '#/together/atom') a.click();
      const v = document.getElementById('tgv'); return location.hash === '#/together/atom' && v.dataset.level === 'atom' && v.querySelectorAll('.tgagsvg .tga').length === 144 && v.querySelectorAll('.tgfansvg .tgh path').length === 100; }, null, { timeout: 60000, polling: 2000 })
      .catch(() => problems.push(tag + ': the atom does not draw 144 spins and a fan of 100 histories'));
    /* and back to the dive at the same level */
    await tp.waitForFunction(() => { const a = document.querySelector('#tgv:not([hidden]) .tgways a[href="#/dive/atom"]'); if (a && location.hash === '#/together/atom') a.click(); return /^#\/dive\/atom/.test(location.hash) && document.getElementById('tgv').hidden; }, null, { timeout: 60000, polling: 2000 })
      .catch(() => problems.push(tag + ': the way back does not return to the dive at the atom'));
    await tp.close(); }

  /* the dive is an Intuition view (#877): at the gate the strip stands on the dive with Intuition lit, and Engineering
     one move away is Your stack's gate, where the exact figures are; a lens's figure there is rough, marked ~ */
  S.at = 'ways dive level'; { const tag = 'ways dive level', dp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    dp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await dp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await dp.goto(base + 'index.html#/dive/gate');
    await dp.waitForFunction(() => { if (location.hash.split('?')[0] !== '#/dive/gate') location.hash = '#/dive/gate';
      const h = document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden])'), a = h && h.querySelector('a[data-lv="engineering"]');
      return !!h && !!h.querySelector('.lvon[data-lv="intuition"]') && !!a && /^#\/stack\/gate\?lv=engineering\./.test(a.getAttribute('href')) && !!document.querySelector('#diveui .f2head .fid[data-fid="idea"]'); }, null, { timeout: 120000, polling: 2000 })
      .catch(() => problems.push(tag + ': the dive\'s gate shows no strip with Intuition lit and Engineering on Your stack\'s gate, or its mark is not an idea drawn'));
    await dp.close(); }

  /* the grid's rows for the block and the atom reach parts acting together (#1020): on the dive's block the strip shows
     Ensemble reachable, a tap there opens #/together/block; from Your stack's block, ] steps over the open Exact to it */
  S.at = 'ways strip together'; { const tag = 'ways strip together', gp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    gp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await gp.goto(base + 'index.html#/dive/block');
    await gp.waitForFunction(() => { if (!/^#\/(dive|together)\/block/.test(location.hash)) location.hash = '#/dive/block';
      const h = document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden])'), e = h && h.querySelector('a[data-lv="ensemble"]');
      if (e && h.querySelector('.lvon[data-lv="intuition"]') && /^#\/together\/block\?lv=ensemble\./.test(e.getAttribute('href')) && /^#\/dive\//.test(location.hash)) e.click();
      const v = document.getElementById('tgv'); return /^#\/together\/block/.test(location.hash) && !!v && !v.hidden && v.dataset.level === 'block'; }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': the strip on the dive\'s block does not show Ensemble reachable, or its tap does not open parts acting together at the block'));
    await gp.goto(base + 'index.html#/stack/block?lv=engineering.mechanism');
    await gp.waitForFunction(() => { const v = window.__stack;
      if (v && !v.busy() && v.view.level === 'rung' && /^#\/stack\/block/.test(location.hash) && document.querySelector('#stackv > section.skframe > .lvhost:not([hidden]) .lvon[data-lv="engineering"]')) document.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true, cancelable: true }));
      return /^#\/together\/block\?lv=ensemble\.mechanism$/.test(location.hash); }, null, { timeout: 90000, polling: 2000 })
      .catch(() => problems.push(tag + ': ] on Your stack\'s block does not step over the open Exact to parts acting together, the part kept'));
    await gp.close(); }

  /* Intuition's model and what you set there (#1009): the level view's toy, the strip on it with Intuition lit and its
     mark an idea drawn; its challenge judged by the toy at the voltage and length set, its readouts marked rough; [ one
     level down to Principle, the model kept (the strip on Invent a transistor is the labs section's, switch.mjs) */
  S.at = 'ways intuition toy'; { const tag = 'ways intuition toy', rp = await browser.newPage({ viewport: { width: 1280, height: 820 } });
    rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await rp.goto(base + 'index.html#/level/transistor/intuition/model');
    await rp.waitForFunction(() => { const v = document.getElementById('lvv');
      return !!v && !v.hidden && !!v.querySelector('.lvstrip .lvon[data-lv="intuition"]') && !v.querySelector('.lvstrip .lvopen') && !!v.querySelector('.lvparts [aria-current][href$="/intuition/model"]') && !!v.querySelector('.lvfig svg path.lvacc') && !!v.querySelector('.lvside .fid[data-fid="idea"]'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': #/level/transistor/intuition/model does not draw the toy with its strip (no level open), its part and its mark'));
    await rp.waitForFunction(() => { for (const [k, x] of [['toyV', '0.76'], ['toyL', '7']]) { const i = document.querySelector('#lvv input[data-lvk="' + k + '"]'); if (i && i.value !== x) { i.value = x; i.dispatchEvent(new Event('input', { bubbles: true })); } }
      return !!document.querySelector('#lvv .lvch.ok') && /~/.test((document.querySelector('#lvv .lvread dd') || {}).textContent || ''); }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': Intuition\'s challenge is not met at 0.76 V and 7 nm, or its readouts are not marked rough'));
    await rp.waitForFunction(() => { if (location.hash === '#/level/transistor/intuition/model') document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true, cancelable: true }));
      return location.hash === '#/level/transistor/principle/model' && !!document.querySelector('#lvv:not([hidden]) .lvstrip .lvon[data-lv="principle"]'); }, null, { timeout: 30000, polling: 1500 })
      .catch(() => problems.push(tag + ': [ from Intuition\'s toy does not move one level down to Principle, the model kept'));
    await rp.close(); }

  /* parts acting together at the gate (#1021): the door from the dive's gate, a ring of cells drawn as rows over time
     with the rule at work, a fan of a hundred histories with how often and its range, and the challenge: the plain local
     vote never agrees; the rule that leans by value does, and is credited */
  S.at = 'ways together gate'; { const tag = 'ways together gate', gp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    gp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-gate-best'); } catch (e) { /* no storage */ } });
    await gp.goto(base + 'index.html#/dive/gate');
    await gp.waitForFunction(() => { const d = document.querySelector('section.f2:not([hidden]) > a.tgdoor:not([hidden])'); if (d && /^#\/dive\/gate/.test(location.hash)) d.click(); return /^#\/together\/gate$/.test(location.hash); }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': the dive at the gate shows no door to parts acting together, or it does not lead to #/together/gate'));
    await gp.waitForFunction(() => { if (!/^#\/together\/gate$/.test(location.hash)) location.hash = '#/together/gate';
      const v = document.getElementById('tgv'); return !!v && !v.hidden && v.dataset.level === 'gate' && !!v.querySelector('.tgrowsvg .tgring') && !!v.querySelector('.tgzoom:not([hidden]) .tgzrow') &&
        v.querySelectorAll('.tgfansvg .tgh path').length === 100 && /^0 of 100/.test((v.querySelector('.tgbig') || {}).textContent || '') && !!v.querySelector('.tgrange') && !!v.querySelector('.tgch .tgchb'); }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': #/together/gate does not draw the ring as rows, the rule at work, a fan of 100 histories, how often (0 of 100 for the local vote) and the challenge'));
    await gp.waitForFunction(() => { const b = document.querySelector('#tgv button[data-tgk="rule"][data-tgo="lean"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      const v = document.getElementById('tgv'), m = /^(\d+) of 100/.exec((v.querySelector('.tgbig') || {}).textContent || '');
      return !!m && +m[1] > 50 && v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgch .tgwin'); }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': the rule that leans by value does not agree in most of 100 histories, or is not credited'));
    await gp.close(); }

  /* parts acting together at the switch (#1022): the dive's door at the switch opens p-bits on their graph, a fan of 100
     histories and the challenge; every p-bit at once (where it opens) rarely finds the biggest cut, by colour at a
     gentle pull it does, in fewer ticks than the textbook, and is credited */
  S.at = 'ways together switch'; { const tag = 'ways together switch', sp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-switch-best'); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/dive/switch');
    await sp.waitForFunction(() => { const d = document.querySelector('section.f2:not([hidden]) > a.tgdoor:not([hidden])'); if (d && /^#\/dive\/switch/.test(location.hash)) d.click(); return /^#\/together\/switch$/.test(location.hash); }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': the dive at the switch shows no door to parts acting together, or it does not lead to #/together/switch'));
    await sp.waitForFunction(() => { if (!/^#\/together\/switch$/.test(location.hash)) location.hash = '#/together/switch';
      const v = document.getElementById('tgv'), m = /^(\d+) of 100/.exec((v && v.querySelector('.tgbig') || {}).textContent || '');
      return !!v && !v.hidden && v.dataset.level === 'switch' && v.querySelectorAll('.tggraphsvg circle.tgpb').length === 16 && !!v.querySelector('.tggraphsvg .tgring') &&
        v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!m && +m[1] < 90 && !!v.querySelector('.tgrange') && !!v.querySelector('.tgch .tgchb') && v.querySelectorAll('.tgch .tgclaim').length === 2; }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': #/together/switch does not draw 16 p-bits on their graph, a fan of 100 histories, how often (under 90 with every p-bit at once), the challenge and its two claims'));
    await sp.waitForFunction(() => { for (const [k, o] of [['order', 'colour'], ['beta', '1']]) { const b = document.querySelector('#tgv button[data-tgk="' + k + '"][data-tgo="' + o + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
      const v = document.getElementById('tgv'), m = /^(\d+) of 100/.exec((v.querySelector('.tgbig') || {}).textContent || '');
      return !!m && +m[1] >= 90 && v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgch .tgwin'); }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': p-bits by colour at a gentle pull do not find the biggest cut in 90 of 100 histories, or are not credited'));
    await sp.close(); }

  /* the level strip on parts acting together (#1033): it shows Ensemble lit, and [ goes down to Your stack with the part held */
  S.at = 'ways together strip'; { const tag = 'ways together strip', sp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/together/block');
    await sp.waitForFunction(() => { if (!/^#\/together\/block/.test(location.hash)) location.hash = '#/together/block';
      const on = document.querySelector('#tgv .lvstrip a.lvon'); return !!on && on.dataset.lv === 'ensemble' && !!on.offsetParent; }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': #/together/block shows no level strip with Ensemble lit'));
    await sp.waitForFunction(() => { if (/^#\/stack\/block/.test(location.hash) && /lv=engineering\./.test(location.hash)) return true;
      if (/^#\/together\/block/.test(location.hash)) document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true })); return false; }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': [ on #/together/block does not go down to #/stack/block?lv=engineering.<part>'));
    await sp.close(); }

  /* parts acting together at the chip (#1061): the dive's door at the chip opens cores sharing one job, a fan of 100 jobs
     against time and where the time and energy go; it opens at 32 cores in the textbook split, which the engine judges
     does not pay; an exchange every 4 rounds and a check every 16 beats the field's best and is credited; [ goes down to
     Your stack's chip with the part held */
  S.at = 'ways together chip'; { const tag = 'ways together chip', cp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-chip-best'); } catch (e) { /* no storage */ } });
    await cp.goto(base + 'index.html#/dive/chip');
    await cp.waitForFunction(() => { const d = document.querySelector('section.f2:not([hidden]) > a.tgdoor:not([hidden])'); if (d && /^#\/dive\/chip/.test(location.hash)) d.click(); return /^#\/together\/chip$/.test(location.hash); }, null, { timeout: 120000, polling: 3000 })
      .catch(() => problems.push(tag + ': the dive at the chip shows no door to parts acting together, or it does not lead to #/together/chip'));
    await cp.waitForFunction(() => { if (!/^#\/together\/chip/.test(location.hash)) location.hash = '#/together/chip';
      const v = document.getElementById('tgv'), m = /^(\d+) of 100/.exec((v && v.querySelector('.tgbig') || {}).textContent || '');
      return !!v && !v.hidden && v.dataset.level === 'chip' && v.querySelectorAll('.tgcoresvg .tgcore').length === 32 && !!v.querySelector('.tgcoresvg .tgring') && v.querySelectorAll('.tgfansvg .tgh path').length === 100 &&
        !!v.querySelector('.tgfansvg .tgref') && !!m && +m[1] === 0 && v.querySelectorAll('.tgcostbar').length === 2 && !!v.querySelector('.tgch .tgchv.v-loses'); }, null, { timeout: 120000, polling: 1500 })
      .catch(() => problems.push(tag + ': #/together/chip does not draw 32 cores, a fan of 100 jobs against time with one core\'s mean time, where the time and energy go, and the engine\'s verdict that the textbook split at 32 cores does not pay'));
    await cp.waitForFunction(() => { for (const [k, o] of [['depth', '4'], ['check', '16']]) { const b = document.querySelector('#tgv button[data-tgk="' + k + '"][data-tgo="' + o + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
      const v = document.getElementById('tgv'), m = /^(\d+) of 100/.exec((v.querySelector('.tgbig') || {}).textContent || '');
      return !!m && +m[1] === 100 && !!v.querySelector('.tgch .tgchv.v-beats') && !!v.querySelector('.tgch .tgwin'); }, null, { timeout: 120000, polling: 1500 })
      .catch(() => problems.push(tag + ': an exchange every 4 rounds and a check every 16 does not pay in all 100 jobs, beat the field\'s best, or get credited'));
    await cp.waitForFunction(() => { if (/^#\/stack\/chip/.test(location.hash) && /lv=engineering\./.test(location.hash)) return true;
      if (/^#\/together\/chip/.test(location.hash)) document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true })); return false; }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': [ on #/together/chip does not go down to #/stack/chip?lv=engineering.<part>'));
    await cp.close(); }

  /* parts acting together at the machine (#1062): above the dive, reached by its own address and the view's levels (no
     door): the hearing aid's blocks with the team in its filter, a fan of 100 streams of sounds; it opens at the team that
     votes on every sound, which the engine judges does not pay; handing on beats the field's best and is credited */
  S.at = 'ways together machine'; { const tag = 'ways together machine', mp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-machine-best'); } catch (e) { /* no storage */ } });
    await mp.goto(base + 'index.html#/together/block');
    await mp.waitForFunction(() => { const a = document.querySelector('#tgv .tglevels a[href="#/together/machine"]'); if (a && location.hash !== '#/together/machine') a.click();
      const v = document.getElementById('tgv'); return location.hash === '#/together/machine' && !!v && !v.hidden && v.dataset.level === 'machine' && v.querySelectorAll('.tgmach .tgmform').length === 2 &&
        v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgch .tgchv.v-loses') && !!v.querySelector('.tgmembers'); }, null, { timeout: 120000, polling: 1500 })
      .catch(() => problems.push(tag + ': the view\'s levels do not open #/together/machine with the team in the filter, a fan of 100 streams, and the engine\'s verdict that the opening vote does not pay'));
    await mp.waitForFunction(() => { const b = document.querySelector('#tgv button[data-tgk="rule"][data-tgo="handoff"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      const v = document.getElementById('tgv'); return v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgch .tgchv.v-beats') && !!v.querySelector('.tgch .tgwin'); }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': handing on does not beat the field\'s best at the machine, or is not credited'));
    if (await mp.evaluate(() => !!document.querySelector('a.tgdoor:not([hidden])'))) problems.push(tag + ': the machine shows a door from the dive, which it has no depth of');
    await mp.close(); }

  /* the chip and the machine on a phone (docs/PHONE.md): one column, no sideways scroll, the same credited win */
  S.at = 'ways together phone'; { const tag = 'ways together phone', pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-chip-best'); localStorage.removeItem('osl-tg-machine-best'); } catch (e) { /* no storage */ } });
    for (const [lv, moves] of [['chip', [['depth', '4'], ['check', '16']]], ['machine', [['rule', 'handoff']]]]) {
      await pp.goto(base + 'index.html#/together/' + lv);
      await pp.waitForFunction(([lv, moves]) => { if (location.hash !== '#/together/' + lv) location.hash = '#/together/' + lv;
        const v = document.getElementById('tgv'); if (!v || v.hidden || v.dataset.level !== lv || v.querySelectorAll('.tgfansvg .tgh path').length !== 100) return false;
        for (const [k, o] of moves) { const b = v.querySelector('button[data-tgk="' + k + '"][data-tgo="' + o + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
        return !!v.querySelector('.tgch .tgwin') && document.documentElement.scrollWidth <= innerWidth + 1 && v.scrollWidth <= v.clientWidth + 1; }, [lv, moves], { timeout: 150000, polling: 2000 })
        .catch(() => problems.push(tag + ': #/together/' + lv + ' on a phone scrolls sideways, or does not reach its credited win'));
    }
    await pp.close(); }
  /* parts acting together at the mind (#1063): above the dive, reached from the view's levels: fifteen small models and the
     big one, a fan of 100 streams of questions (the energy a right answer against the big model alone's), and the energy
     and right answers so far together; it opens at a vote of fifteen of the largest small models, which the engine judges
     fewer right for more energy; sending up, the smallest models and three quarters agreeing beats the field's best */
  S.at = 'ways together mind'; { const tag = 'ways together mind', np = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    np.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await np.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-mind-best'); } catch (e) { /* no storage */ } });
    await np.goto(base + 'index.html#/together/block');
    await np.waitForFunction(() => { const a = document.querySelector('#tgv .tglevels a[href="#/together/mind"]'); if (a && location.hash !== '#/together/mind') a.click();
      const v = document.getElementById('tgv'); return location.hash === '#/together/mind' && !!v && !v.hidden && v.dataset.level === 'mind' && v.querySelectorAll('.tgmindsvg .tgmd:not(.big)').length === 15 && !!v.querySelector('.tgmindsvg .tgmd.big') &&
        v.querySelectorAll('.tgmeters .tgmeter').length === 4 && v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgch .tgchv.v-worse'); }, null, { timeout: 120000, polling: 1500 })
      .catch(() => problems.push(tag + ': the view\'s levels do not open #/together/mind with fifteen small models and the big one, the energy and right answers so far, a fan of 100, and the engine\'s verdict that the opening vote gets fewer right'));
    await np.waitForFunction(() => { for (const [k, o] of [['org', 'cascade'], ['small', '1000000000'], ['agree', '0.75']]) { const b = document.querySelector('#tgv button[data-tgk="' + k + '"][data-tgo="' + o + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
      const v = document.getElementById('tgv'); return v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgch .tgchv.v-beats') && !!v.querySelector('.tgch .tgwin'); }, null, { timeout: 120000, polling: 1500 })
      .catch(() => problems.push(tag + ': sending up, the smallest models and three quarters agreeing does not beat the field\'s best at the mind, or is not credited'));
    if (await np.evaluate(() => !!document.querySelector('a.tgdoor:not([hidden])'))) problems.push(tag + ': the mind shows a door from the dive, which it has no depth of');
    await np.close(); }

  /* parts acting together at the world (#1064): by its address, the kinds of computer in lanes with the field's tries and
     yours, a fan of 100 histories of the furthest new kind's share of the market; it opens at today's habit, which keeps no
     new kind alive; stepping twenty tries onto p-bits and twelve onto superconducting logic beats the field's best */
  S.at = 'ways together world'; { const tag = 'ways together world', wp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    wp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await wp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-world-best'); } catch (e) { /* no storage */ } });
    await wp.goto(base + 'index.html#/together/world');
    await wp.waitForFunction(() => { if (location.hash !== '#/together/world') location.hash = '#/together/world';
      const v = document.getElementById('tgv'), m = /^(\d+) of 100/.exec((v && v.querySelector('.tgbig') || {}).textContent || '');
      return !!v && !v.hidden && v.dataset.level === 'world' && v.querySelectorAll('.tgworld .tgwl').length === 7 && v.querySelectorAll('.tgworld button[data-tgstep]').length === 12 &&
        v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!m && +m[1] === 0 && !!v.querySelector('.tgch .tgchv.v-loses'); }, null, { timeout: 120000, polling: 1500 })
      .catch(() => problems.push(tag + ': #/together/world does not draw seven kinds of computer with their steps, a fan of 100 histories, how often (0 of 100 for today\'s habit) and the engine\'s verdict that it adds nothing'));
    await wp.waitForFunction(() => { const v = document.getElementById('tgv');
      for (const [c, n] of [['pbit', 20], ['superconducting', 12]]) { const l = v.querySelector('.tgwl[data-c="' + c + '"]'); if (l && +l.dataset.plan < n) { const b = l.querySelector('button[data-tgd="1"]'); if (b) b.click(); return false; } }
      return v.querySelectorAll('.tgfansvg .tgh path').length === 100 && !!v.querySelector('.tgwl.alive') && !!v.querySelector('.tgch .tgchv.v-beats') && !!v.querySelector('.tgch .tgwin'); }, null, { timeout: 150000, polling: 1500 })
      .catch(() => problems.push(tag + ': twenty tries on p-bits and twelve on superconducting logic do not beat the field\'s best at the world, or are not credited'));
    await wp.close(); }

  /* the mind and the world on a phone (docs/PHONE.md): one column, no sideways scroll, the same credited win */
  S.at = 'ways together above phone'; { const tag = 'ways together above phone', pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-tg-mind-best'); localStorage.removeItem('osl-tg-world-best'); } catch (e) { /* no storage */ } });
    await pp.goto(base + 'index.html#/together/mind');
    await pp.waitForFunction(() => { if (location.hash !== '#/together/mind') location.hash = '#/together/mind';
      const v = document.getElementById('tgv'); if (!v || v.hidden || v.dataset.level !== 'mind' || v.querySelectorAll('.tgfansvg .tgh path').length !== 100) return false;
      for (const [k, o] of [['org', 'cascade'], ['small', '1000000000'], ['agree', '0.75']]) { const b = v.querySelector('button[data-tgk="' + k + '"][data-tgo="' + o + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
      return !!v.querySelector('.tgch .tgwin') && document.documentElement.scrollWidth <= innerWidth + 1 && v.scrollWidth <= v.clientWidth + 1; }, null, { timeout: 150000, polling: 2000 })
      .catch(() => problems.push(tag + ': #/together/mind on a phone scrolls sideways, or does not reach its credited win'));
    await pp.goto(base + 'index.html#/together/world');
    await pp.waitForFunction(() => { if (location.hash !== '#/together/world') location.hash = '#/together/world';
      const v = document.getElementById('tgv'); if (!v || v.hidden || v.dataset.level !== 'world' || v.querySelectorAll('.tgfansvg .tgh path').length !== 100) return false;
      for (const [c, n] of [['pbit', 20], ['superconducting', 12]]) { const l = v.querySelector('.tgwl[data-c="' + c + '"]'); if (l && +l.dataset.plan < n) { const b = l.querySelector('button[data-tgd="1"]'); if (b) b.click(); return false; } }
      return !!v.querySelector('.tgch .tgwin') && document.documentElement.scrollWidth <= innerWidth + 1 && v.scrollWidth <= v.clientWidth + 1; }, null, { timeout: 150000, polling: 2000 })
      .catch(() => problems.push(tag + ': #/together/world on a phone scrolls sideways, or does not reach its credited win'));
    await pp.close(); }

  /* the ecosystem at desktop width (#1139): #/ecosystem shows the "Beyond the island" card and the world view behind it
     (the island's welcome card away, the six isles, the way on to the world map), opened cold and arriving from #/island.
     The card waits for the 3D island to be made, so on a slow machine it comes late: it is polled for, the move redone */
  S.at = 'ways ecosystem'; { const tag = 'ways ecosystem';
    const up = () => { if (location.hash !== '#/ecosystem') location.hash = '#/ecosystem';
      const s = document.getElementById('sheet'), h = document.getElementById('hero');
      return !!s && !s.hidden && !!s.querySelector('h2') && s.querySelectorAll('.isles .isle').length === 6 && !!s.querySelector('a[href="#/supply"]')
        && !!h && h.classList.contains('away') && document.getElementById('outbtn').hidden && document.getElementById('mapCanvas').offsetWidth > 1000; };
    for (const from of ['cold', 'island']) {
      const ep = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
      ep.on('pageerror', e => problems.push(tag + ' ' + from + ': ' + e.message));
      await ep.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
      if (from === 'island') {
        await ep.goto(base + 'index.html#/island');
        await ep.waitForFunction(() => { const h = document.getElementById('hero'); return !!h && !h.hidden && !!document.getElementById('mapCanvas') && !document.getElementById('mapCanvas').hidden; }, null, { timeout: 90000, polling: 1000 }).catch(() => {});
        await ep.evaluate(() => { location.hash = '#/ecosystem'; });
      } else await ep.goto(base + 'index.html#/ecosystem');
      await ep.waitForFunction(up, null, { timeout: 150000, polling: 1000 })
        .catch(() => problems.push(tag + ': #/ecosystem at 1280 (' + from + ') does not show its "Beyond the island" card with the six isles over the world view'));
      await ep.close(); }
  }
}
