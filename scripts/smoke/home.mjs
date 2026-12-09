/* Hold, the first page (#/, src/v2/hold.js): nothing 3D is drawn there. One story on one chip: one transistor, 0 until
   you press and 1 while you do; scrolling is time and holding scrolls for you through fifty years, with four moments
   that play by themselves on the square and Moore's law live along the bottom, saying one thing at a time; the wall,
   day staying day; then the camera pulls back to the whole chip, a check finds four walls, and it flies block to block
   (the walls, each with its core question and its real challenge, the next fifty years, how the machine grew, the
   arrangements, your machine, your stack), each block a tap away on the chapters at the left, with the four fronts
   counted in the bar (#755); the sources; four
   languages. It opens on the square alone, Moore's law rising once the count has begun to double; its last block is
   your stack, seven rungs each a way in, the island and the Map quieter ways on, the sources and the lab's home at the
   page's foot: a tap, or the last step, goes inside your stack; past the wall the page steps at a tap, and the count in the bar flies to the whole chip, where each wall wears its
   front; and
   the brand leads back */
import { S } from './shared.mjs';
import { dAt, FRONTS } from '../../src/data/hold.js';

export const about = 'Hold, the first page: what it fetches before its preload (no 3D, no engine but the shell\'s, its JavaScript under its budget); one story on one chip — 0 and 1, scrolling and holding through fifty years, four moments to watch, Moore\'s law live, the wall without turning dark by day, the pull back to the whole chip and its four walls, each wall\'s real challenge and the leak\'s ruled-out side, the bar\'s count of fronts moved, the sources, Chinese and back, your stack and back';

export default async function run() {
  const { browser3d, base, problems } = S;
  await fetched();
  await barFits();
  for (const [w, h, scheme] of [[1280, 800, 'dark'], [390, 844, 'light']]) {
    const tag = 'home ' + w, phone = w < 500, hp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce', hasTouch: phone });
    hp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    hp.on('console', m => { if ((m.type() === 'error' || /Missing text/.test(m.text())) && !/fonts\.g|net::ERR|WebGL|GPU/.test(m.text())) problems.push(tag + ': console: ' + m.text()); });
    await hp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ }
      /* a block's picture, with its controls */
      window.__p = id => document.querySelector('#hd-root .dblk .plate[data-id="' + id + '"]');
      /* what on the page is wider than the window, or cut off by its box (the chip under the camera is a picture that
         pans: only the block the camera is on counts) */
      window.__over = () => { const W = innerWidth, bad = [];
        const seen = e => { for (let p = e; p && p.id !== 'hd-root'; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
        for (const e of document.querySelectorAll('#hd-root *')) {
          if (e.closest('.d-world') && !e.closest('.dblk.cur')) continue;
          if (e.closest('.sheet:not(.on),.srcpop:not(.on),.toast:not(.on)')) continue;
          const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || !seen(e)) continue;
          if (r.right > W + 1 || r.left < -1) bad.push('"' + (e.textContent || e.className).trim().slice(0, 30) + '" runs off the window');
          else if (!e.children.length && /hidden|clip/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1) bad.push('"' + e.textContent.trim().slice(0, 30) + '" is cut off');
        }
        return bad.slice(0, 4); }; });
    const play = (what, fn, arg, timeout = 15000) => hp.waitForFunction(fn, arg, { timeout }).catch(() => problems.push(tag + ': ' + what));
    /* the fifty years from their own start (the page itself lands there from the whole chip: landing(), at the end) */
    await hp.goto(base + 'index.html#/hold/years');
    await play('the first page does not open as one chip, with its one count of four fronts in the bar', () => !document.getElementById('home').hidden && !!window.__hold && document.querySelectorAll('#hd-root .dblk .plate').length === 11 &&
      !document.querySelector('.bar .hbar .d-map') && !document.querySelector('.bar .hbar .b-chap') && document.querySelectorAll('.bar .hbar .tally [data-ch]').length === 4 && /^\d+\/4$/.test(document.querySelector('.bar .hbar .tally .tl-s').textContent), null, 20000);
    if (await hp.evaluate(() => !document.getElementById('mapCanvas').hidden)) problems.push(tag + ': the island is drawn behind the first page');
    /* the count in the bar says what it counts, beside 0/4 (#1068) */
    await play('the count in the bar does not say what it counts', () => { const u = document.querySelector('.bar .hbar .tally .tl-u'), r = u && u.getBoundingClientRect(), c = document.querySelector('.bar .hbar .tally .tl-c').getBoundingClientRect();
      return !!u && u.textContent.trim().length > 2 && getComputedStyle(u).display !== 'none' && r.width > 10 && r.left >= c.left - 1 && r.right <= c.right + 1; });
    if (!(await hp.evaluate(() => document.body.classList.contains('firstpage') && getComputedStyle(document.getElementById('barnow')).display === 'none' && !document.querySelector('.bar [data-stage]')))) problems.push(tag + ': the bar\'s Reading slot shows on the first page, or the bar still holds the chip-life steps (#806)');
    /* it opens quietly, on the square, the count and the hold button: Moore's law waits under the window (on a phone its
       place says how to move), and the readouts wait for the first press */
    await play('the first page does not open on the square alone, without the curve', () => { const b = document.querySelector('#hd-root .b-band'), r = b.getBoundingClientRect(), s = b.querySelector('.b-start'), st = document.querySelector('#hd-root .b-hud .stats');
      return b.classList.contains('wait') && (innerWidth > 1099 ? r.top >= innerHeight - 2 && +getComputedStyle(st).opacity < .05
        : innerHeight > innerWidth ? /100%/.test(b.style.clipPath) && Math.abs(document.querySelector('#hd-root .d-ycard').getBoundingClientRect().top - document.querySelector('#hd-root .b-stage').getBoundingClientRect().bottom - 10) < 4
        : !!s && s.getBoundingClientRect().height > 10 && s.textContent.length > 20); });
    /* the transistor reads 0, and 1 while it is held */
    if (!(await hp.evaluate(() => /0\s*$/.test(window.__p('years').querySelector('.pl-fr span:last-child').textContent)))) problems.push(tag + ': the transistor does not read 0 at rest');
    const press = () => { const b = document.querySelector('#hd-root .b-hold .holdbtn'); if (!window.__hold.state().holding) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); };
    await play('holding does not make the transistor read 1', `(${press})(), /1\\s*$/.test(window.__p('years').querySelector('.pl-fr span:last-child').textContent)`);
    const release = () => hp.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    /* a press of any length shows that time moved: the doublings over the button, counted in tenths (#1068) */
    await play('a press does not show the doublings moving over the hold button', `(${press})(), (() => { const e = document.querySelector('#hd-root .b-hold .dbl'); return !!e && e.classList.contains('on') && +getComputedStyle(e).opacity > .5 && /[1-9]/.test(e.textContent); })()`);
    await release();
    /* scrolling is time: scroll down and the count follows, with nothing held */
    await play('scrolling does not move the fifty years', () => { const e = document.getElementById('home'); if (e.scrollTop < 900) e.scrollTop = 1000; return window.__hold.state().d > 3; });
    /* once the count has begun to double, Moore's law rises along the bottom, drawn */
    await play('Moore\'s law does not rise once the count has begun to double', () => { if (window.__hold.state().d < 5) window.__hold.set(5); const b = document.querySelector('#hd-root .b-band'), r = b.getBoundingClientRect(), c = b.querySelector('.chart canvas');
      const y = document.querySelector('#hd-root .d-ycard'), q = document.querySelector('#hd-root .b-stage').getBoundingClientRect();
      return !b.classList.contains('wait') && r.top < innerHeight - 40 && c.width > 100 && c.getBoundingClientRect().height > 20 && (innerHeight <= innerWidth || innerWidth > 1099 || (!b.style.clipPath && !!y && y.getBoundingClientRect().top >= q.bottom && r.bottom <= q.bottom + 1)); });
    await hp.evaluate(() => window.__hold.set(0));
    await play('holding does not double the count', `(${press})(), window.__hold.state().d > 1`, null, 20000);
    await release();
    /* the four moments, a story to watch (#755): each card says what is true to notice, its picture plays by itself, and
       nothing on it is there to pass (no tap, slider or choice) */
    const at = (id, what, fn) => hp.evaluate(id => window.__hold.ch(id), id).then(() => play(what, fn, id));
    for (const id of ['gate', 'job', 'bug', 'light']) await at(id, 'the moment ' + id + ' is not a story to watch: something there is to pass, or its card says nothing true', id => { const c = document.querySelector('#hd-root .card[data-mom="' + id + '"]'), L = window.__p('years').querySelector('.layer.on');
      return window.__hold.state().d >= 2 && !!c && !!L && !L.querySelector('button, input, .seg') && !c.querySelector('[data-out], input, .seg') && c.querySelector('.w-out').textContent.trim().length > 20 && /^#\/q\//.test(c.querySelector('.mq a').getAttribute('href')); });
    await at('light', 'the light\'s three ways do not show by themselves, in turn', `(() => { const S = window.__hold.S; window.__seen = window.__seen || new Set(); window.__seen.add(S.light); return window.__seen.size >= 2; })()`);
    /* the hold button never lies over a card or the narration: at the gate and the job, and at two counts in between */
    for (const [k, a] of [['ch', 'gate'], ['ch', 'job'], ['set', 6], ['set', 16]]) {
      const under = await hp.waitForFunction(([k, a]) => { window.__hold[k](a);
        const seen = e => { for (let p = e; p && p.id !== 'hd-root'; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
        const b = document.querySelector('#hd-root .b-hold .holdbtn'); if (!seen(b)) return 'ok';
        const r = b.getBoundingClientRect(), hit = [...document.querySelectorAll('#hd-root .card, #hd-root .d-ycard')].filter(c => { const q = c.getBoundingClientRect(); return seen(c) && q.width && q.left < r.right + 4 && r.left - 4 < q.right && q.top < r.bottom + 4 && r.top - 4 < q.bottom; });
        return hit.length ? null : 'ok'; }, [k, a], { timeout: 6000 }).then(() => null, () => hp.evaluate(() => [...document.querySelectorAll('#hd-root .card, #hd-root .d-ycard')].map(c => c.textContent.trim().slice(0, 30)).join(' | ')));
      if (under) problems.push(tag + ': at ' + a + ' the hold button lies over a card');
    }
    /* the glass follows the pointer (or the finger that holds) and names the part of the chip it is over; the chart names the year under the pointer */
    await hp.evaluate(() => window.__hold.set(20));
    await play('the glass does not follow the pointer over the square', () => { const p = window.__p('years'), r = p.getBoundingClientRect(), g = p.querySelector('.layer.on .lb.c');
      p.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: r.left + r.width * .25, clientY: r.top + r.height * .75 }));
      return !!g && parseFloat(g.style.left) < 40 && +getComputedStyle(g).opacity > .5 && !!g.querySelector('b').textContent; });
    if (!phone) await play('the chart does not name the year under the pointer', () => { const c = document.querySelector('#hd-root .b-band .chart'), r = c.getBoundingClientRect(), v = c.querySelector('.lab .hv');
      c.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: r.left + r.width * .5, clientY: r.top + r.height * .5 }));
      return !!v && v.style.display !== 'none' && /\d{4}/.test(v.textContent); });
    /* Moore's law, live: above it, what is true to notice about the curve, one thing at a time as the years pass, with
       nothing to answer; whole, never cut off by the band (on a desktop) */
    for (const [d, st] of [[dAt(1990), 'pace'], [dAt(2008), 'clock'], [dAt(2024), 'next']]) await play('in ' + Math.round(1971 + 2 * (d - dAt(1971))) + ' the curve does not say ' + st + ', or asks something to pass, or is cut off', ([d, st]) => { if (Math.abs(window.__hold.state().d - d) > .05) window.__hold.set(d);
      const q = document.querySelector('#hd-root .cq'); return window.__hold.state().stage === st && !!q && q.textContent.trim().length > 40 && !q.querySelector('input, button:not(.src)') && (innerWidth < 1100 || q.scrollHeight <= q.clientHeight + 1); }, [d, st]);
    /* a resize, or a phone turned on its side and back, keeps the year */
    const [tw, th] = phone ? [844, 390] : [1000, 700];
    await hp.evaluate(() => window.__hold.set(17.3));
    for (const [vw, vh2] of [[tw, th], [w, h]]) {
      await hp.setViewportSize({ width: vw, height: vh2 });
      await play('at ' + vw + '×' + vh2 + ' the fifty years lose the year', () => Math.abs(window.__hold.state().d - 17.3) < .05);
    }
    await hp.evaluate(() => window.__hold.set(99));
    /* by day the page stays day, even at the wall */
    if (scheme === 'light' && !(await hp.evaluate(() => { const c = getComputedStyle(document.getElementById('hd-root')).backgroundColor.match(/\d+/g).map(Number); return c[0] > 200; }))) problems.push(tag + ': by day the first page turns dark at the wall');
    /* past the wall the camera pulls back: the square is one block of a chip, and a check finds four walls on it */
    await play('past the wall the camera does not pull back to the whole chip with its four walls', () => { const e = document.getElementById('home'), y = window.__hold.at('pull'); if (Math.abs(e.scrollTop - y) > 4) e.scrollTop = y; return window.__hold.state().chip && document.querySelectorAll('#hd-root .dblk.found').length === 4; });
    /* the four walls, each tried on its block; each with its question, its real challenge, and what people are trying (the blueprint's words) */
    const wall = (id, what, fn, timeout) => hp.evaluate(id => window.__hold.go(id), id).then(() => play(what, fn, id, timeout));
    await wall('leak', 'the leak cannot be tried', () => { const r = window.__p('leak').querySelector('input[type=range]'); if (r && r.value !== '240') { r.value = '240'; r.dispatchEvent(new Event('input', { bubbles: true })); } return !!window.__hold.S.tried.switch; });
    await play('a tried wall does not earn its question as one mark on its picture, or its card lacks its real challenge and what people are trying', href => { const s = document.querySelector('#hd-root .sec[data-id="leak"]'), m = window.__p('leak').querySelectorAll('.hq-mk.on'); return m.length === 1 && /^#\/q\//.test(m[0].getAttribute('href')) && (s.querySelector('.card .w-fr a.w-go') || {}).getAttribute?.('href') === href && !!s.querySelector('.w-ways button[data-way]:not([hidden]) b').textContent; }, FRONTS[0][1]);
    await wall('distance', 'the distance cannot be tried', () => { const b = window.__p('distance').querySelectorAll('.seg button'); if (b[2] && !window.__hold.S.tried.memory) { b[1].click(); b[2].click(); } return !!window.__hold.S.tried.memory; });
    await wall('power', 'the power cannot be tried', () => { const b = window.__p('power').querySelector('[tabindex="0"]'); if (b && !window.__hold.S.tried.power) b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); return !!window.__hold.S.tried.power; });
    await wall('price', 'the price cannot be tried', () => { const b = window.__p('price').querySelectorAll('.seg button'); if (b[1] && !window.__hold.S.tried.cost) b[1].click(); return !!window.__hold.S.tried.cost; });
    /* each wall's card: its core question (a way to its card, never answered there) and the way into its real challenge,
       with the visitor's best and the field's, read from the engines once the page has drawn (#755) */
    for (const [id, href] of FRONTS)
      await hp.evaluate(id => window.__hold.go(id), id).then(() => play('the ' + id + ' wall\'s card does not lead to its core question and its real challenge, with your best and the field\'s', ([id, href]) => { const f = document.querySelector('#hd-root .sec[data-id="' + id + '"] .card .w-fr'); if (window.__hold.state().cur !== id) window.__hold.go(id);
        return !!f && /^#\/q\//.test(f.querySelector('.w-fq a').getAttribute('href')) && f.querySelector('a.w-go').getAttribute('href') === href && f.querySelectorAll('.w-fs span b').length === 2 && [...f.querySelectorAll('.w-fs span b')].every(b => b.textContent.trim()); }, [id, href], 30000));
    /* the leak's second side, ruled out (#734): three strengths drawn apart, two of them closed, from the switch engine
       and the ledger, fetched when the side is opened */
    await wall('leak', 'the leak wall\'s ruled-out side does not open with its three strengths, two of them closed', () => { const c = document.querySelector('#hd-root .sec[data-id="leak"] .card'), b = c && c.querySelector('[data-ruled]'); if (!b) return false; if (b.getAttribute('aria-pressed') !== 'true') b.click();
      const r = c.querySelector('.w-rl'); return !!r && !r.hidden && r.querySelectorAll('.rl-s').length === 3 && r.querySelectorAll('.rl-s.shut').length === 2 && /\d/.test(r.textContent) && getComputedStyle(c.querySelector('.w-ways .chips')).display === 'none'; }, 30000);
    await play('the leak wall\'s ways past it do not come back', () => { const c = document.querySelector('#hd-root .sec[data-id="leak"] .card'), b = c.querySelector('.w-sd button:not([data-ruled])'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); return c.querySelector('.w-rl').hidden && getComputedStyle(c.querySelector('.w-ways .chips')).display !== 'none'; });
    /* the next fifty years: down the ladder a rung at a tap, to the floor (the page holds only through its fifty years) */
    await wall('next', 'the next fifty years cannot be stepped down to the floor', () => { const p = window.__p('next'), b = p.querySelector('.pbtn'); if (p.querySelector('.holdbtn')) return false; if (b && !b.disabled) b.click(); return window.__hold.S.next.at === 4; }, 30000);
    await release();
    /* how the machine grew, every era; the arrangements; your machine, offered by an agent and kept by you */
    await wall('eras', 'the eras cannot all be seen', () => { window.__p('eras').querySelectorAll('.seg button').forEach(b => b.click()); return Object.keys(window.__hold.S.eraSeen).length === 4; });
    await wall('arr', 'the arrangements cannot be seen', () => { window.__p('arr').querySelectorAll('.seg button').forEach(b => b.click()); return Object.keys(window.__hold.S.arrSeen).length === 5; });
    await wall('machine', 'your machine cannot be kept', () => { const p = window.__p('machine'), S = window.__hold.S, t = p.querySelector('.mtile:not([disabled])'), a = p.querySelector('.tri .pbtn.ghost'), k = p.querySelector('.tri .pbtn:not(.ghost)');
      if (!S.agent && a) a.click(); else if (k) k.click(); if (t && !S.kept && !S.agent) t.click(); return !!S.kept; });
    /* none of that moves a front: a dial set, a rung stepped, a box ticked is not a result that beats anyone (#668) */
    if (!(await hp.evaluate(() => document.querySelectorAll('.bar .hbar .tally [data-ch].on').length === 0 && document.querySelector('.bar .hbar .tally .tl-s').textContent === '0/4' && !Object.keys(window.__hold.S.done).length))) problems.push(tag + ': trying the blocks counts as moving a front');
    /* past the wall too, a resize or a turn keeps the block you are at */
    for (const [vw, vh2] of [[tw, th], [w, h]]) {
      await hp.setViewportSize({ width: vw, height: vh2 });
      await play('at ' + vw + '×' + vh2 + ' the page loses the block it was at', () => window.__hold.state().cur === 'machine');
    }
    /* nothing runs off the window or is cut off, at every moment and on every block */
    const sweep = async lang => { for (const [k, a] of [['set', 0], ['ch', 'gate'], ['ch', 'job'], ['ch', 'bug'], ['ch', 'light'], ['set', 30], ['set', 99], ...['leak', 'distance', 'power', 'price', 'next', 'levels', 'eras', 'arr', 'machine', 'island'].map(id => ['go', id])]) {
      const ok = await hp.waitForFunction(([k, a]) => { window.__hold[k](a); return window.__over().length === 0; }, [k, a], { timeout: 6000 }).then(() => true, () => false);
      if (!ok) problems.push(tag + ' ' + lang + ': at ' + a + ', ' + (await hp.evaluate(() => window.__over().join('; ')))); } };
    await sweep('en');
    /* the chapters at the left lead to each chapter (the bar's small chip left it for one count, #739) */
    if (!phone) {
      await play('the chapters at the left do not lead to a chapter', () => { if (window.__hold.state().cur !== 'next') document.querySelector('#hd-root .b-rail button[data-ch="next"]').click(); return window.__hold.state().cur === 'next'; });
    } else {
      /* on a phone the four fronts are one count, large enough to tap */
      if (!(await hp.evaluate(() => { const c = document.querySelector('.bar .hbar .tally .tl-c'), r = c.getBoundingClientRect(); return r.height >= 36 && r.width >= 36 && /^\d+\/4$/.test(c.querySelector('.tl-s').textContent) && c.querySelectorAll('.tl-r [data-ch]').length === 4 && getComputedStyle(c.querySelector('.tl-t')).display === 'none'; }))) problems.push(tag + ': the count of fronts in the bar is not one count, large enough to tap'); }
    /* the count in the bar flies to the whole chip, where each wall wears its front as a mark (four, lit once moved, the
       walls' chapter counting them in the rail at the left on a desktop); a mark takes you to its wall. No window of
       their own */
    await hp.evaluate(() => window.__hold.set(5));
    await play('the count of fronts in the bar does not fly to the whole chip and its marks', () => { const st = window.__hold.state(), c = document.querySelector('.bar .hbar .tally .tl-c'); if (!st.chip && !st.fly) c.click();
      const m = document.querySelector('#hd-root .d-world .h-chm[data-blk="price"]'), r = m && m.getBoundingClientRect();
      return st.chip && !st.fly && document.querySelector('#hd-root .d-world').classList.contains('far') && document.querySelectorAll('#hd-root .d-world .h-chm .hc-t').length === 4 && document.querySelectorAll('#hd-root .d-world .h-chm .hc-t.on').length === 0
        && [...document.querySelectorAll('#hd-root .d-world .h-chm')].every(g => document.querySelector('#hd-root .dblk .plate[data-id="' + g.dataset.blk + '"]').closest('.dblk').classList.contains('viol'))
        && !!r && r.width > 10 && r.left >= 0 && r.right <= innerWidth && getComputedStyle(m).visibility === 'visible' && !document.querySelector('#hd-root [role=dialog]'); });
    if (!phone && !(await hp.evaluate(() => (document.querySelector('#hd-root .b-rail button[data-ch="walls"] .hc-r') || {}).textContent === '0/4' && document.querySelectorAll('#hd-root .b-rail .hc-r').length === 1))) problems.push(tag + ': the walls\' chapter at the left does not count its fronts');
    await play('the mark of a front on the whole chip does not lead to its wall', () => { const st = window.__hold.state(); if (st.cur === 'power') return !st.fly; const m = document.querySelector('#hd-root .d-world.far .h-chm .hc-t[data-ch="power"]'); if (!st.fly && m) m.click(); return false; }, null, 20000);
    if (!phone) { /* past the wall the page steps: one control under the picture, the next part named on it, at a tap */
      await hp.evaluate(() => window.__hold.go('leak'));
      await play('past the wall the page does not step on to the next part at a tap', () => { const st = window.__hold.state(); if (st.cur === 'distance') return !st.fly; const n = document.querySelector('#hd-root .b-hold.chip .b-step .sn');
        if (!st.fly && !st.holding && n && n.getBoundingClientRect().width > 40 && n.textContent.trim().length > 3) n.click(); return false; }, null, 30000);
      await play('the step back does not lead back', () => { const st = window.__hold.state(); if (st.cur === 'leak') return !st.fly; if (!st.fly) document.querySelector('#hd-root .b-step .sp').click(); return false; }, null, 30000); }
    /* every number's source, on one sheet */
    await play('the sources do not open on one sheet', () => { const b = document.querySelector('#hd-root .b-end .bbtn'); if (!b) return false; if (!document.querySelector('#hd-root .sheet.on')) b.click(); return document.querySelectorAll('#hd-root .sheet.on .f').length > 10; });
    await hp.keyboard.press('Escape');
    const side = await hp.evaluate(() => { const p = document.getElementById('home'); return p.scrollWidth - p.clientWidth; });
    if (side > 1) problems.push(tag + ': the first page scrolls sideways by ' + side + ' px');
    /* the field of every attempt in one line on the arrangements block, read from the ledger after the idle preload,
       with its way to the field (#480) */
    await play('the arrangements block does not say how much of the field has been tried', () => { if (window.__hold.state().cur !== 'arr') window.__hold.go('arr'); const e = document.querySelector('#hd-root [data-field]:not([hidden])');
      return !!e && /\d/.test(e.textContent) && !!e.querySelector('a[href="#/stack/field"]'); }, null, 30000);
    /* the first page in another language, and back */
    await hp.goto(base + 'index.html?lang=zh#/hold/years');
    await play('the first page does not show in Chinese', () => document.documentElement.lang === 'zh' && /晶体管/.test((document.querySelector('#hd-root .b-hud .count') || {}).textContent || ''), null, 20000);
    await hp.click('#langbtn').then(() => hp.waitForFunction(() => !document.getElementById('langmenu').hidden && document.querySelectorAll('#langmenu [data-lang]').length === 4, null, { timeout: 5000 })).then(() => hp.click('#langmenu [data-lang="en"]')).catch(() => problems.push(tag + ': the language menu does not open on the first page'));
    await play('the first page does not come back to English', () => document.documentElement.lang === 'en' && /transistor/i.test((document.querySelector('#hd-root .b-hud .count') || {}).textContent || ''), null, 20000);
    /* the last block is your stack: seven rungs from the atom to the mind, each a way into its rung, the lab's way into
       the whole, and quieter, the island and the Map; the stack is one tap away on it, and the brand comes back */
    await play('the first page does not open again after a language change', () => !!window.__hold && !!window.__p && !!window.__p('island'), null, 20000);
    await play('your stack is not on the last block', () => { if (window.__hold.state().cur !== 'island') window.__hold.go('island'); const p = window.__p('island'), R = [...p.querySelectorAll('a.sk-r')];
      return R.length === 7 && R.every(a => a.getAttribute('href') === '#/stack/' + a.dataset.rung && a.textContent.trim().length > 2) && !!p.querySelector('a.goin[href="#/stack"]') && p.querySelector('a.goin').textContent.trim().length > 4 && !!p.querySelector('.sk-more a[href="#/island"]') && !!p.querySelector('.sk-more a[href="#/log"]'); }, null, 20000);
    await play('the first page offers no way into your stack', () => { window.__hold.go('island'); const a = window.__p('island').querySelector('a.goin[href="#/stack"]'); if (a && !/^#\/stack\//.test(location.hash)) a.click(); return /^#\/stack\/chip\?thing=square(&q=[a-z]+)?$/.test(location.hash); }, null, 20000);
    await play('your stack does not open from the first page', () => { const v = document.getElementById('stackv'); return document.getElementById('home').hidden && !!v && !v.hidden && !document.querySelector('.bar .hbar'); }, null, 30000);
    await hp.click('.bar .brand').catch(() => problems.push(tag + ': no brand in the bar'));
    await play('the brand does not lead back to the first page', () => !document.getElementById('home').hidden && document.getElementById('mapCanvas').hidden && !!document.querySelector('.bar .hbar'));
    /* the end of the page: the camera stays on your stack, and at its foot the less important things (the sources, the
       lab's home, how to join, the licence); the last step goes inside your stack, carrying the square (#579) */
    await play('the end of the page does not stay on your stack', () => { const e = document.getElementById('home'); if (e.scrollTop < e.scrollHeight - e.clientHeight - 2) e.scrollTop = e.scrollHeight; return window.__hold.state().cur === 'island' && !!window.__p('island').querySelector('a.goin') && !document.getElementById('hd-root').classList.contains('landing'); }, null, 20000);
    /* unsteady: the end of the page was reached once, above, and the page may still grow under it (a word or a block
       filled in late), leaving the foot below the window; so the move to the end is made again in the poll */
    await play('the foot of the first page does not hold the sources, the lab\'s home and its licence', () => { const e = document.getElementById('home'); if (e.scrollTop < e.scrollHeight - e.clientHeight - 2) e.scrollTop = e.scrollHeight;
      const f = document.querySelector('#hd-root .b-end footer'); return !!f && !!f.querySelector('button.bbtn') && f.querySelectorAll('a[href^="https://github.com/focusxyz11/open-silicon-lab"][target="_blank"]').length === 3 && f.getBoundingClientRect().bottom <= innerHeight + 1 && !document.querySelector('.bar .hbar > .bbtn'); }, null, 20000);
    await play('the last step does not go inside your stack', () => { if (/^#\/stack\//.test(location.hash)) return true; const e = document.getElementById('home'); if (e.scrollTop < e.scrollHeight - e.clientHeight - 2) { e.scrollTop = e.scrollHeight; return false; }
      const b = document.querySelector('#hd-root .b-step .sn'); if (b && !window.__hold.state().fly) b.click(); return false; }, null, 20000);
    await play('your stack does not open from the last step', () => { const v = document.getElementById('stackv'); return document.getElementById('home').hidden && !!v && !v.hidden && !document.querySelector('.bar .hbar'); }, null, 30000);
    if (phone) for (const l of ['zh', 'fr', 'es']) {
      await hp.goto(base + 'index.html?lang=' + l + '#/');
      await play('the first page does not open in ' + l, l => document.documentElement.lang === l && !!window.__hold && !!window.__p && !!window.__p('island'), l, 20000);
      await sweep(l);
    }
    await hp.close();
  }
  await fitted();
  await apart();
  await kept();
  await landing();
  await phoneHold();
  await phoneCards();
  await ownCards();
  await wallCard();
  await mended();
  await earned();
  await moved();
  await cardEnd();
  await frontLink();
  await namesAndMarks();
  await copyBesideDrawing();
}

/* the address says where the camera is, and what you did is kept (#418, #419): a block and a year are written into the
   address in place, as the camera settles, and a reload, day or night, or a new language lands there again; a front
   moved is still counted after a reload, the twelve retired challenges' old ticks stay kept, and the Map and your log
   show the four fronts with the lab's; #/hold/years alone opens at the start. Readable
   without seeing it, playable without a mouse (#420): one heading, every picture named, one polite voice, and from the
   top of the page "skip to the story" first, then the story */
async function kept() {
  const { browser3d, base, problems } = S, tag = 'home kept';
  const kp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  kp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  /* a visitor who moved the leak's front once, and ticked a retired challenge before #755 */
  await kp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-lang'); if (!localStorage.getItem('osl-hold')) localStorage.setItem('osl-hold', JSON.stringify({ done: { leak: 1, gate: 1 } })); } catch (e) { /* no storage */ } });
  const play = (what, fn, arg, timeout = 15000) => kp.waitForFunction(fn, arg, { timeout }).then(() => true, () => { problems.push(tag + ': ' + what); return false; });
  const open = () => kp.waitForFunction(() => !!window.__hold && document.querySelectorAll('.bar .hbar .tally [data-ch]').length === 4, null, { timeout: 20000 });
  await kp.goto(base + 'index.html#/hold/years'); await open();
  /* from the top of the page: "skip to the story" is the first stop, and the stop after it is inside the story */
  await kp.keyboard.press('Tab');
  if (!(await kp.evaluate(() => document.activeElement && document.activeElement.classList.contains('hskip')))) problems.push(tag + ': the first Tab stop is not "skip to the story"');
  /* skipping goes forward where it can be seen: the camera flies to the fifty years' first moment, which it names (#1068) */
  await kp.keyboard.press('Enter');
  await play('"skip to the story" does not fly to the first moment, or does not name it', () => { const d = window.__hold.state().d, b = document.querySelector('.hskip'); if (d < 1.9 && b) b.click(); return d >= 2 && d <= 3.3 && !!b && b.textContent.length > 20; });
  await kp.keyboard.press('Tab');
  if (!(await kp.evaluate(() => !!document.activeElement.closest('#hd-root')))) problems.push(tag + ': the third Tab stop is not inside the story');
  /* the tally is one button, and its words (what comes next) show when it has the keyboard's focus */
  if (await kp.evaluate(() => [...document.querySelectorAll('.bar .hbar .tally button')].filter(b => b.tabIndex >= 0).length !== 1)) problems.push(tag + ': the tally is more than one stop of the keyboard');
  /* one heading, every picture named, one polite voice that speaks while you hold */
  if (await kp.evaluate(() => [...document.querySelectorAll('h1')].filter(e => !e.closest('[hidden]')).length) !== 1) problems.push(tag + ': the first page has not one main heading');
  if (await kp.evaluate(() => [...document.querySelectorAll('#hd-root .dblk .plate canvas')].some(c => c.getAttribute('role') !== 'img' || !(c.getAttribute('aria-label') || '').trim()))) problems.push(tag + ': a picture has no text alternative');
  if (await kp.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#hd-root .src'), '::after').width)) < 23.5) problems.push(tag + ': a source mark is under 24 px to the touch');
  await play('the voice does not say the count while you hold', () => { const b = document.querySelector('#hd-root .b-hold .holdbtn'); if (!window.__hold.state().holding) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
    const v = document.querySelectorAll('#hd-root [aria-live="polite"]'); return v.length === 1 && /\d/.test(v[0].textContent); });
  await kp.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await play('the voice does not say the wall as it comes', () => { if (window.__hold.state().d < 38) window.__hold.set(99); const v = document.querySelector('#hd-root [aria-live="polite"]'), h = document.querySelector('#hd-root .card.wall .w-h').textContent.trim(); return !!v && !!h && v.textContent.startsWith(h.slice(0, 8)); });
  /* the sheet counts the sources it lists */
  await play('the sources\' sheet does not count what it lists', () => { const b = document.querySelector('#hd-root .b-end .bbtn'); if (!b) return false; if (!document.querySelector('#hd-root .sheet.on')) b.click(); const s = document.querySelector('#hd-root .sheet.on'), n = s && s.querySelectorAll('.f').length;
    return n > 10 && new RegExp('\\b' + n + '\\b').test(s.querySelector('header .dim').textContent); });
  await kp.keyboard.press('Escape');
  /* a block, then a year, written into the address in place */
  const h0 = await kp.evaluate(() => history.length);
  await play('settling on a block does not write its address', () => { if (window.__hold.state().cur !== 'price') window.__hold.go('price'); return location.hash === '#/hold/price'; });
  await play('settling in the fifty years does not write the year', () => { if (Math.abs(window.__hold.state().d - 22.17) > .05) window.__hold.set(22.17); return location.hash === '#/hold/years/1993'; });
  if (await kp.evaluate(() => history.length) !== h0) problems.push(tag + ': the address adds to the history as the camera moves');
  /* a reload lands on the same year, and on the same block */
  await kp.reload(); await open();
  await play('a reload does not land on the same year', () => location.hash === '#/hold/years/1993' && Math.round(window.__hold.S.d) === 22 && !window.__hold.state().chip);
  await play('settling on the eras does not write its address', () => { if (window.__hold.state().cur !== 'eras') window.__hold.go('eras'); return location.hash === '#/hold/eras'; });
  /* the front moved is counted, and what is kept keeps the retired challenge's old tick, never counting it */
  await play('a front moved is not counted in the bar', () => document.querySelector('.bar .hbar .tally .tl-s').textContent === '1/4' && !!document.querySelector('.bar .hbar .tally [data-ch="leak"].on') && !window.__hold.S.done.gate);
  await play('the eras cannot be seen', () => { window.__p = id => document.querySelector('#hd-root .dblk .plate[data-id="' + id + '"]'); window.__p('eras').querySelectorAll('.seg button').forEach(b => b.click()); return Object.keys(window.__hold.S.eraSeen).length === 4; });
  await kp.waitForFunction(() => { try { const d = JSON.parse(localStorage.getItem('osl-hold')).done; return !!d.leak && !!d.gate && !d.eras; } catch (e) { return false; } }, null, { timeout: 5000 }).catch(() => problems.push(tag + ': a front moved, or a retired challenge\'s old tick, is not kept in this browser'));
  /* day or night (it reloads the page) keeps the block and the front moved */
  await Promise.all([kp.waitForEvent('load'), kp.click('#theme')]); await open();
  const where = () => kp.evaluate(() => JSON.stringify([location.hash, window.__hold.state().cur, document.getElementById('home').scrollTop, Object.keys(window.__hold.S.done)]));
  if (!(await play('day or night does not keep the block, or the front moved', () => location.hash === '#/hold/eras' && window.__hold.state().cur === 'eras' && !!window.__hold.S.done.leak && !!document.querySelector('.bar .hbar .tally [data-ch="leak"].on')))) problems.push(tag + ': it was at ' + (await where()));
  /* a new language keeps the block */
  await kp.goto(base + 'index.html?lang=fr#/hold/machine'); await open();
  if (!(await play('a new language, or opening a block\'s address, does not land on the block', () => document.documentElement.lang === 'fr' && window.__hold.state().cur === 'machine' && location.hash === '#/hold/machine', null, 20000))) problems.push(tag + ': it was at ' + (await where()));
  /* the Map shows the first page's four fronts, the one moved, counted with the lab's; Your log lists them */
  await kp.evaluate(() => { location.hash = '#/log'; });
  await play('the Map does not show the first page\'s four fronts, with the one moved', () => document.querySelectorAll('#page:not([hidden]) .wm-first .wm-dots a').length === 4 && document.querySelectorAll('#page .wm-first .wm-dots a.on[href="#/hold/leak"]').length === 1, null, 60000);
  await kp.evaluate(() => { location.hash = '#/you'; });
  await play('your log does not list the first page\'s four fronts, with the one moved', () => document.querySelectorAll('#page:not([hidden]) [data-first] .dochip').length === 4 && document.querySelectorAll('#page [data-first] .dochip.done').length === 1, null, 60000);
  /* #/hold/years opens at the start of the fifty years; #/ lands there from the whole chip (landing()) */
  await kp.goto(base + 'index.html?lang=en#/hold/years'); await open();
  await play('#/hold/years does not open at the start', () => window.__hold.state().d < .1 && !window.__hold.state().chip && document.getElementById('home').scrollTop < 5 && location.hash === '#/hold/years');
  await kp.close();
}

/* the page's part of the bar fits between the phone and the desktop: at every width from 761 px, in each language,
   no two of the bar's buttons overlap and none breaks onto two lines (the chapter's name, the tally's words and the
   sources give way first, src/v2/hold.js fitBar) */
async function barFits() {
  const { browser3d, base, problems } = S, tag = 'home: the bar';
  const bp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  bp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  for (const l of ['en', 'zh', 'fr', 'es']) {
    await bp.goto(base + 'index.html?lang=' + l + '#/');
    if (!(await bp.waitForFunction(() => !!window.__hold && document.querySelectorAll('.bar .hbar .tally [data-ch]').length === 4, null, { timeout: 20000 }).then(() => true, () => false))) { problems.push(tag + ': the first page does not open in ' + l); continue; }
    for (const bw of [761, 800, 900, 1024, 1180, 1280]) {
      await bp.setViewportSize({ width: bw, height: 800 });
      const bad = await bp.waitForFunction(bw => { if (innerWidth !== bw) return null;
        const els = [...document.querySelectorAll('.bar .brand, .bar .hbar .d-map, .bar .hbar .b-chap, .bar .hbar .tally .tl-c, #breakbtn, #islebtn, #logbtn, #stackbtn, #ghbtn, #langbtn, #theme')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0);
        const R = els.map(e => [e.id || e.className, e.getBoundingClientRect()]), out = [];
        for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i][1], c = R[j][1]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) out.push(R[i][0] + ' over ' + R[j][0]); }
        for (const [n, e] of R) if (e.right > innerWidth) out.push(n + ' off the window');
        const two = e => { const rg = document.createRange(); rg.selectNodeContents(e); const t = [...rg.getClientRects()].filter(r => r.width).map(r => r.top); return t.length > 1 && Math.max(...t) - Math.min(...t) > parseFloat(getComputedStyle(e).fontSize) * .8; };
        for (const e of document.querySelectorAll('.bar .hbar .b-chap, .bar .hbar .tally .tl-nm, .bar .hbar .tally .tl-k, .bar .wy')) if (getComputedStyle(e).display !== 'none' && two(e)) out.push((e.id || e.className) + ' breaks onto two lines');
        return out.length ? null : 'ok'; }, bw, { timeout: 5000 }).then(() => null, () => bp.evaluate(() => [...document.querySelectorAll('.bar .hbar > *, #breakbtn, #islebtn, #logbtn, #stackbtn, #ghbtn, #langbtn, #theme')].map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().left) + '-' + Math.round(e.getBoundingClientRect().right)).join(' ')));
      if (bad) problems.push(tag + ' at ' + bw + ' px in ' + l + ': its buttons overlap or wrap (' + bad + ')');
    }
  }
  await bp.close();
}

/* a tablet held upright and a phone on its side: the phone's layout, sized from the window (the picture above, or at
   the left), every word at least 11 px, no card over the square or the hold button, the whole chip in the window,
   a moment watched and a wall tried, and a turn keeps the place */
async function fitted() {
  const { browser3d, base, problems } = S;
  for (const [fw, fh, scheme] of [[768, 1024, 'light'], [844, 390, 'dark']]) {
    const tag = 'home ' + fw + '×' + fh, fp = await browser3d.newPage({ viewport: { width: fw, height: fh }, colorScheme: scheme, reducedMotion: 'reduce', hasTouch: true });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ }
      /* what is wrong where the visitor looks: a word under 11 px, a card over the square or the hold button, anything off the window */
      window.__fit = () => { const bad = [], W = innerWidth, H = innerHeight;
        const seen = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
        for (const e of document.querySelectorAll('#hd-root *, .bar *')) {
          if ((e.closest('.d-world') && !e.closest('.dblk.cur')) || e.closest('.sheet:not(.on),.srcpop:not(.on),.toast:not(.on),.src')) continue;
          if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W || !seen(e)) continue;
          if (parseFloat(getComputedStyle(e).fontSize) < 10.95) bad.push('"' + e.textContent.trim().slice(0, 24) + '" is under 11 px');
          if (e.closest('#hd-root') && (r.right > W + 1 || r.left < -1)) bad.push('"' + e.textContent.trim().slice(0, 24) + '" runs off the window');
        }
        const chip = window.__hold.state().chip, sq = document.querySelector(chip ? '#hd-root .dblk.live .plate' : '#hd-root .dblk .plate[data-id="years"]'), hb = document.querySelector('#hd-root .b-hold .holdbtn');
        for (const c of document.querySelectorAll('#hd-root .card, #hd-root .d-ycard')) { if (!seen(c)) continue; const q = c.getBoundingClientRect(); if (!q.width || q.bottom < 0 || q.top > H) continue;
          for (const [o, what] of [[sq, 'the square'], [hb, 'the hold button']]) { if (!o || !seen(o)) continue; const r = o.getBoundingClientRect();
            if (!(q.left < r.right - 1 && r.left < q.right - 1 && q.top < r.bottom - 1 && r.top < q.bottom - 1)) continue;
            const t = document.elementFromPoint((Math.max(q.left, r.left) + Math.min(q.right, r.right)) / 2, (Math.max(q.top, r.top) + Math.min(q.bottom, r.bottom)) / 2);
            if (t && c.contains(t)) bad.push('a card ("' + c.textContent.trim().slice(0, 24) + '") lies over ' + what); } }
        return bad.slice(0, 4); }; });
    const play = (what, fn, arg, timeout = 15000) => fp.waitForFunction(fn, arg, { timeout }).catch(() => problems.push(tag + ': ' + what));
    await fp.goto(base + 'index.html#/hold/years');
    await play('the first page does not open', () => !!window.__hold && document.querySelectorAll('#hd-root .dblk .plate').length === 11, null, 20000);
    /* the phone's layout: the picture pinned above the story (upright) or at its left (on its side), and a big square */
    await play('the picture is not pinned ' + (fw > fh ? 'at the left of' : 'above') + ' the story, or its square is small', fw => { const s = document.querySelector('#hd-root .b-stage').getBoundingClientRect(), p = document.querySelector('#hd-root .dblk .plate[data-id="years"]').getBoundingClientRect(), c = document.querySelector('#hd-root .d-ycard').getBoundingClientRect();
      return innerWidth > innerHeight ? s.right < innerWidth * .5 && c.left >= p.right && p.height > (innerHeight - 62) * .85 : s.bottom <= c.top && p.width > innerWidth * .6; }, fw);
    /* what the visitor sees, at counts, moments, the wall and blocks after it */
    for (const [k, a] of [['set', 0], ['set', 6], ['ch', 'gate'], ['ch', 'job'], ['set', 30], ['set', 16], ['set', 99], ['go', 'leak'], ['go', 'distance'], ['go', 'machine']]) {
      const ok = await fp.waitForFunction(([k, a]) => { window.__hold[k](a); return window.__fit().length === 0; }, [k, a], { timeout: 8000 }).then(() => true, () => false);
      if (!ok) problems.push(tag + ': at ' + a + ', ' + (await fp.evaluate(() => window.__fit().join('; '))));
    }
    /* a moment, watched (its card in view), and a wall, tried */
    await fp.evaluate(() => window.__hold.ch('gate'));
    await play('the gate\'s moment does not show its card', () => { const c = document.querySelector('#hd-root .card[data-mom="gate"]'); return !!c && +getComputedStyle(c).opacity > .9 && c.getBoundingClientRect().bottom <= innerHeight + 1; });
    await fp.evaluate(() => window.__hold.go('leak'));
    await play('the leak cannot be tried', () => { const r = document.querySelector('#hd-root .dblk .plate[data-id="leak"] input[type=range]'); if (r && r.value !== '240') { r.value = '240'; r.dispatchEvent(new Event('input', { bubbles: true })); } return !!window.__hold.S.tried.switch; });
    /* the whole chip fits the window */
    await play('the whole chip does not fit the window', () => { const e = document.getElementById('home'), y = window.__hold.at('pull'); if (Math.abs(e.scrollTop - y) > 4) e.scrollTop = y;
      const bs = [...document.querySelectorAll('#hd-root .dblk')].map(b => b.getBoundingClientRect()); return window.__hold.state().chip && Math.min(...bs.map(r => r.left)) >= 0 && Math.min(...bs.map(r => r.top)) >= 0 && Math.max(...bs.map(r => r.right)) <= innerWidth && Math.max(...bs.map(r => r.bottom)) <= innerHeight; });
    /* a turn, and back, keeps the place: in the fifty years and on a block (once the page is laid out for the window it
       was turned to: until then the place it had is still true, and the check would pass before the turn was made) */
    for (const [k, a, ok] of [['set', 17.3, 'window.__hold.state().laid && Math.abs(window.__hold.state().d - 17.3) < .05'], ['go', 'machine', "window.__hold.state().laid && window.__hold.state().cur === 'machine'"]]) {
      /* unsteady on CI (the page found at the end, on your stack, after the turn): the turn came in the same moment as the
         move, before the page had come to rest at the place, and a slow runner could turn it while the place it keeps
         through a turn (src/v2/hold.js here, restore) was not yet the one it moved to. So the move is made, again in the
         poll, until the page is at that place, laid out, not flying and still for a poll; then it is turned */
      await fp.waitForFunction(([k, a, ok]) => { const st = window.__hold.state(), y = document.getElementById('home').scrollTop;
        if (!new Function('return ' + ok)() || st.fly) { window.__hold[k](a); window.turnY = null; return false; }
        const still = window.turnY === y; window.turnY = y; return still; }, [k, a, ok], { timeout: 20000, polling: 500 })
        .catch(() => problems.push(tag + ': the page does not come to rest at ' + a + ' before it is turned'));
      for (const [vw, vh] of [[fh, fw], [fw, fh]]) { await fp.setViewportSize({ width: vw, height: vh });
        /* where it was instead, said with the problem */
        await fp.waitForFunction(ok, null, { timeout: 15000 }).catch(async () => problems.push(tag + ': turned to ' + vw + '×' + vh + ' at ' + a + ', the page loses its place (' + (await fp.evaluate(() => JSON.stringify([location.hash, window.__hold.state().cur, +window.__hold.state().d.toFixed(2), document.getElementById('home').scrollTop]))) + ')')); }
    }
    const side = await fp.evaluate(() => { const p = document.getElementById('home'); return p.scrollWidth - p.clientWidth; });
    if (side > 1) problems.push(tag + ': the first page scrolls sideways by ' + side + ' px');
    await fp.close();
  }
}

/* nothing on a block lies on another word (#416, #417): no card's number, on the block or on its card, lies on a word
   of the block; no two of its words overlap, nor a card over them; on a phone every word on it is at least 11 px; and
   around the block the camera is on the rest of the chip shows as drawings, none of its words in the window (the other
   blocks', the pads', the chip's title). On every block and at every moment, in four languages on a desktop and a
   phone, and in English on a wide screen */
async function apart() {
  const { browser3d, base, problems } = S;
  const stops = [['set', 0], ['ch', 'gate'], ['ch', 'job'], ['ch', 'bug'], ['ch', 'light'], ['set', 99], ...['leak', 'distance', 'power', 'price', 'next', 'levels', 'eras', 'arr', 'machine', 'island'].map(id => ['go', id])];
  for (const [w, h, scheme, langs] of [[1280, 800, 'dark', ['en', 'zh', 'fr', 'es']], [390, 844, 'light', ['en', 'zh', 'fr', 'es']], [1920, 1080, 'dark', ['en']]]) {
    const hp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce', hasTouch: w < 500 });
    hp.on('pageerror', e => problems.push('home apart ' + w + ': ' + e.message));
    await hp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ }
      /* how visible an element is (its own opacity times its parents'), and the words under a root, each line as a box
         as tall as its type (a tight line height does not make two lines touch) */
      const eff = e => { let o = 1; for (let p = e; p && p.id !== 'hd-root'; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
      const texts = (root, min) => { const out = [], tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { if (!n.textContent.trim() || eff(n.parentElement) < min) continue; const fs = parseFloat(getComputedStyle(n.parentElement).fontSize), r = document.createRange(); r.selectNodeContents(n);
          for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) { const hh = Math.min(q.height, fs), m = (q.top + q.bottom) / 2; out.push({ el: n.parentElement, r: { left: q.left, right: q.right, top: m - hh / 2, bottom: m + hh / 2 } }); } }
        return out; };
      /* one label: what sits directly on the plate, in a layer, a row of buttons or a cell */
      const grp = el => { let e = el; while (e.parentElement && !e.parentElement.matches('.pl-ui, .pl-ui .layer, .seg, .tri > div, .pl-fr, .plate')) e = e.parentElement; return e; };
      const hit = (a, b) => a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5;
      const say = e => '"' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '"';
      window.__apart = () => { const live = document.querySelector('#hd-root .dblk.live'), bad = []; if (!live) return ['no block under the camera'];
        const pl = live.querySelector('.plate'), T = texts(pl, .05).filter(t => !t.el.closest('.hq-mk')).map(t => ({ ...t, g: grp(t.el) }));
        for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i].g, b = T[j].g; if (a !== b && !a.contains(b) && !b.contains(a) && hit(T[i].r, T[j].r)) bad.push(say(a) + ' touches ' + say(b)); }
        /* the numbers: on the block (settled where they go), and on the cards (where nothing covers them) */
        const mks = [...document.querySelectorAll('#hd-root .b-mk.on')].filter(m => eff(m) > .5), hq = [...live.querySelectorAll('.hq-mk.on')].filter(m => eff(m) > .5);
        /* a block's earned question (#637): its mark beside its part, on no word of the block */
        for (const m of hq) { const r = m.getBoundingClientRect(), t = T.find(t => hit(r, t.r)); if (t) bad.push('the question\'s mark lies on ' + say(t.g)); }
        for (const m of mks) { const r = m.getBoundingClientRect(), cs = getComputedStyle(m), P = m.parentElement.getBoundingClientRect();
          if (r.width < m.offsetWidth * .95 || Math.abs(parseFloat(cs.left) - parseFloat(m.style.left) / 100 * P.width) > 1 || Math.abs(parseFloat(cs.top) - parseFloat(m.style.top) / 100 * P.height) > 1) return ['a number is still on its way']; }
        const ns = [...document.querySelectorAll('#hd-root .card .n')].filter(m => { if (eff(m) < .5) return false; const r = m.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && m.contains(e); });
        for (const m of mks) { const r = m.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e && e.closest('.card')) bad.push('the number ' + m.textContent + ' on the block is under a card'); }
        for (const m of mks.concat(ns)) { const r = m.getBoundingClientRect(), t = T.find(t => hit(r, t.r)); if (t) bad.push('the number ' + m.textContent + (m.classList.contains('n') ? ' on its card' : '') + ' lies on ' + say(t.g)); }
        /* a card (or the bar, the band, the hold button) over a word of the block */
        for (const t of T) { const y = (t.r.top + t.r.bottom) / 2; for (const x of [t.r.left + 2, (t.r.left + t.r.right) / 2, t.r.right - 2]) { if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) continue;
          const e = document.elementFromPoint(x, y); if (e && !pl.contains(e) && e.closest('.card, .b-hold, .b-band, .bar, .b-rail, .d-ycard, .d-cover')) { bad.push(say(t.g) + ' is under ' + (e.closest('.card') ? 'a card' : 'the ' + e.className)); break; } } }
        if (innerWidth < 500) for (const t of T) { const fs = parseFloat(getComputedStyle(t.el).fontSize) * (pl.getBoundingClientRect().width / pl.clientWidth); if (fs < 10.95) bad.push(say(t.el) + ' is ' + fs.toFixed(1) + ' px'); }
        /* the rest of the chip: drawings only */
        for (const t of texts(document.querySelector('#hd-root .d-world'), .02)) { const r = t.r; if (live.contains(t.el) || r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) continue;
          const o = t.el.closest('.dblk'); bad.push(say(t.el) + (o ? ' of another block' : t.el.closest('.d-pad') ? ' of a pad' : ' of the chip') + ' shows beside the block'); }
        return [...new Set(bad)].slice(0, 5); }; });
    for (const l of langs) {
      const tag = 'home ' + w + ' ' + l;
      await hp.goto(base + 'index.html?lang=' + l + '#/');
      const up = await hp.waitForFunction(l => document.documentElement.lang === l && !!window.__hold && document.querySelectorAll('#hd-root .dblk .plate').length === 11, l, { timeout: 20000 }).then(() => true, () => false);
      if (!up) { problems.push(tag + ': the first page does not open'); continue; }
      for (const [k, a] of stops) {
        const ok = await hp.waitForFunction(([k, a]) => { window.__hold[k](a); return window.__apart().length === 0; }, [k, a], { timeout: 8000 }).then(() => true, () => false);
        if (!ok) problems.push(tag + ': at ' + a + ', ' + (await hp.evaluate(() => window.__apart().join('; '))));
      }
    }
    await hp.close();
  }
}

/* what the first page fetches before its idle preload starts (data-preload, the moment it started; docs/ARCHITECTURE.md,
   "What loads when"): nothing of three.js or the 3D views, no engine but the shell's own (way.js: the game, the
   ledger and the engines it replays through load beyond the first page, src/v2/beyond.js), only the core words and
   its own, and its JavaScript under its budget, everything under the total. It was 3.4 MB with the island's 3D and
   every word, then 1.2 MB with nearly 1 MB of JavaScript, every engine the ledger replays through among it (#377) */
const FIRST_PAGE_BYTES = 1.5e6, FIRST_PAGE_JS = 420 * 1024;
async function fetched() {
  const { browser3d, base, problems } = S, tag = 'home: what the first page fetches';
  const fp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await fp.goto(base + 'index.html#/');
  await fp.waitForFunction(() => !!document.documentElement.dataset.preload, null, { timeout: 20000 }).catch(() => problems.push(tag + ': the first page never starts its idle preload'));
  await fp.waitForLoadState('networkidle').catch(() => { /* measured as it stands */ });
  const early = await fp.evaluate(origin => { const pre = +document.documentElement.dataset.preload || Infinity;
    return performance.getEntriesByType('resource').filter(e => e.startTime < pre && e.name.startsWith(origin)).map(e => ({ u: e.name.split('?')[0], b: e.decodedBodySize })); }, new URL(base).origin);
  const name = e => e.u.split('/').pop(), kb = b => Math.round(b / 1024) + ' KB';
  const heavy = early.filter(e => /\/(three\.min|three-extras|kit3d|map3d|dc3d|chip3d|level3d)\.js$/.test(e.u)).map(name);
  if (heavy.length) problems.push(tag + ': it fetches 3D before its preload: ' + heavy.join(', '));
  const engines = early.filter(e => /\/src\/engines\//.test(e.u) && !/\/way\.js$/.test(e.u)).map(name);
  if (engines.length) problems.push(tag + ': it fetches engines before its preload: ' + engines.join(', '));
  if (early.some(e => /\/community\/ledger\.json$/.test(e.u))) problems.push(tag + ': it fetches the ledger before its preload');
  const bytes = early.reduce((a, e) => a + e.b, 0), js = early.filter(e => /\.m?js$/.test(e.u)).reduce((a, e) => a + e.b, 0);
  if (!(js < FIRST_PAGE_JS)) problems.push(tag + ': ' + kb(js) + ' of JavaScript before its preload (budget ' + kb(FIRST_PAGE_JS) + ')');
  if (!(bytes < FIRST_PAGE_BYTES)) problems.push(tag + ': ' + kb(bytes) + ' before its preload (budget ' + kb(FIRST_PAGE_BYTES) + ')');
  /* of the words, only the core area's and the first page's own; of the styles, only what every screen shares and its own */
  const words = early.filter(e => /\/src\/i18n\//.test(e.u)).map(e => e.u.split('/src/i18n/')[1]);
  if (words.sort().join() !== 'en/core.json,en/hold.json') problems.push(tag + ': it fetches words beyond core.json and its own (hold.json): ' + words.join(', '));
  const sheets = early.filter(e => /\.css$/.test(e.u)).map(name);
  if (sheets.sort().join() !== 'base.css,hold.css') problems.push(tag + ': it fetches styles beyond base.css and its own (hold.css): ' + sheets.join(', '));
  await fp.close();
}

/* the landing (#739): #/ opens on the whole chip, one chip and its four walls, and after a beat the camera flies
   slowly down to the one transistor, where the fifty years begin; the address stays #/ all the way, and a reload
   lands again. A tap while it waits ends it on the whole chip (#/hold/chip); a browser set for the checks
   (osl-quality) lands on the one transistor at once unless asked (?intro=1). Holding from there runs the years, and the
   address leaves #/. #/hold/chip opens the whole chip, quiet but for its four walls. On a desktop and a phone, by
   night and by day */
async function landing() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 800, 'dark'], [390, 844, 'light'], [1280, 800, 'light'], [390, 844, 'dark']]) {
    const tag = 'home: the landing ' + w + ' ' + scheme, lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: w < 500 });
    lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(sc => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', sc); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } }, scheme);
    const play = (what, fn, arg, timeout = 20000) => lp.waitForFunction(fn, arg, { timeout }).then(() => true, () => { problems.push(tag + ': ' + what); return false; });
    const landed = () => { const H = window.__hold; if (!H) return false; const s = H.state(), b = document.querySelector('#hd-root .b-hold .holdbtn');
      return !s.chip && !s.fly && !s.intro && s.home && s.d < .01 && (location.hash || '#/') === '#/' && !!b && b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().bottom <= innerHeight; };
    /* the checks' browser: on the one transistor at once */
    await lp.goto(base + 'index.html');
    await play('in a browser set for the checks, #/ does not land on the one transistor at once', landed);
    /* asked for: the whole chip first, then the slow flight down, the address #/ throughout */
    await lp.goto(base + 'index.html?intro=1#/');
    if (await play('?intro=1 does not open on the whole chip, one chip and its four walls', () => { const H = window.__hold; if (!H) return false; const s = H.state(), t = document.querySelector('#hd-root .d-title h2'); return s.chip && s.intro === 1 && (location.hash || '#/') === '#/' && !!t && t.getBoundingClientRect().width > 0; })) {
      await play('the landing does not fly down from the whole chip', () => { const s = window.__hold.state(); return s.intro === 2 && s.fly && (location.hash || '#/') === '#/'; });
      await play('the landing does not end on the one transistor, at #/', landed, null, 20000);
      /* a reload lands again */
      await lp.reload(); await play('a reload does not land again from the whole chip', () => !!window.__hold && window.__hold.state().intro === 1);
      /* a tap while it waits ends it where it is */
      await play('a tap on the whole chip does not end the landing there (#/hold/chip)', () => { const s = window.__hold.state(); if (s.intro === 1) document.getElementById('home').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return !s.intro && s.chip && !s.fly && location.hash === '#/hold/chip'; });
    }
    /* holding from the landing runs the fifty years */
    await lp.goto(base + 'index.html#/'); await play('#/ does not land on the one transistor', landed);
    const press = () => { const b = document.querySelector('#hd-root .b-hold .holdbtn'); if (!window.__hold.state().holding && b && b.getBoundingClientRect().width) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); };
    await play('holding from the landing does not run the fifty years', `(${press})(), window.__hold.state().d > 2`, null, 30000);
    await lp.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    await play('once the hold is let go, the address does not leave #/ for the year it reached', () => /^#\/hold\/(years|[a-z]+)/.test(location.hash));
    /* on a phone, past the wall, a button under the thumb flies back to the whole chip, and goes once there (#680) */
    if (w < 500) { await lp.goto(base + 'index.html#/hold/next');
      await play('on a phone, a block has no way back to the whole chip under the thumb', () => { const b = document.querySelector('#hd-root .b-whole'), s = window.__hold && window.__hold.state(); if (!b || !s) return false; const r = b.getBoundingClientRect(), on = r.width > 40 && r.height >= 44 && r.bottom <= innerHeight && r.right <= innerWidth;
        if (on && location.hash !== '#/hold/chip') b.click(); return s.chip && !s.fly && location.hash === '#/hold/chip' && b.getBoundingClientRect().width === 0; }); }
    /* the whole chip at its own address, quiet but for its four walls */
    await lp.goto(base + 'index.html#/hold/chip');
    if (!(await play('#/hold/chip does not open the whole chip, quiet but for its four walls', () => { const H = window.__hold; if (!H || !H.state().chip || H.state().fly || document.querySelectorAll('#hd-root .dblk.viol.found').length !== 4) return false;
      if (!matchMedia('(hover:hover)').matches) return true; const o = id => +getComputedStyle(document.querySelector('#hd-root .dblk .plate[data-id="' + id + '"]').closest('.dblk')).opacity; return o('machine') < o('leak') - .3; }))) problems.push(tag + ': it was ' + (await lp.evaluate(() => JSON.stringify([location.hash, window.__hold && window.__hold.state()]))));
    await lp.close();
  }
}

/* once the camera has come to rest on a block, only that block's cards are in view (#634): by its address (go), by
   the step on, and by a scroll that comes to rest between two blocks. On a desktop, where the cards stand beside the
   picture */
async function ownCards() {
  const { browser3d, base, problems } = S, tag = 'home: a block\'s own cards';
  const op = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce' });
  op.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await op.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
  await op.goto(base + 'index.html#/hold/years');
  if (!(await op.waitForFunction(() => !!window.__hold && window.__hold.state().laid, null, { timeout: 20000 }).then(() => true, () => false))) { problems.push(tag + ': the first page does not open'); await op.close(); return; }
  /* no card of another block (the fifty years aside) visible in the window */
  const alone = id => { const s = window.__hold.state(); if (s.fly || s.cur !== id) return false;
    return ![...document.querySelectorAll('#hd-root .sec[data-id] .card')].some(c => { const sec = c.closest('.sec'), r = c.getBoundingClientRect(); return sec.dataset.id !== id && sec.dataset.id !== 'years' && getComputedStyle(c).visibility !== 'hidden' && +getComputedStyle(sec).opacity > .01 && r.width > 0 && r.bottom > 0 && r.top < innerHeight; }); };
  const ids = await op.evaluate(() => [...document.querySelectorAll('#hd-root .sec[data-id]')].map(e => e.dataset.id).filter(id => id !== 'years'));
  for (const id of ids) await op.waitForFunction(`(() => { const id = ${JSON.stringify(id)}; if (window.__hold.state().cur !== id) window.__hold.go(id); return (${alone})(id); })()`, null, { timeout: 8000 }).catch(() => problems.push(tag + ': landed on ' + id + ', another block\'s cards are still in view'));
  /* the step on, from the arrangements to your machine */
  await op.waitForFunction(`(() => { const s = window.__hold.state(); if (s.cur !== 'arr' && s.cur !== 'machine' && !s.fly) window.__hold.go('arr'); const n = document.querySelector('#hd-root .b-step .sn'); if (s.cur === 'arr' && !s.fly && n) n.click(); return (${alone})('machine'); })()`, null, { timeout: 15000 }).catch(() => problems.push(tag + ': after the step on, another block\'s cards are still in view'));
  /* a scroll that comes to rest between the levels and the eras */
  await op.waitForFunction(`(() => { const e = document.getElementById('home'), y = Math.round(window.__hold.at('eras') - innerHeight * .3); if (Math.abs(e.scrollTop - y) > 2) e.scrollTop = y; const id = window.__hold.state().cur; return (id === 'levels' || id === 'eras') && (${alone})(id); })()`, null, { timeout: 8000 }).catch(() => problems.push(tag + ': at rest between two blocks, both blocks\' cards are in view'));
  await op.close();
}

/* the wall's card only at the wall, never while the count still doubles, and clear of the hold button (#635); what the
   curve says moves on with time: the pace, the clock that stopped, what comes after it (#755) */
async function wallCard() {
  const { browser3d, base, problems } = S, tag = 'home: the wall\'s card';
  for (const [w, h] of [[1280, 800], [1440, 900]]) {
    const wp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: 'dark', reducedMotion: 'reduce' });
    wp.on('pageerror', e => problems.push(tag + ' ' + w + ': ' + e.message));
    await wp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
    await wp.goto(base + 'index.html#/hold/years');
    if (!(await wp.waitForFunction(() => !!window.__hold && window.__hold.state().laid, null, { timeout: 20000 }).then(() => true, () => false))) { problems.push(tag + ' ' + w + ': the first page does not open'); await wp.close(); continue; }
    const shown = () => { const c = document.querySelector('#hd-root .card.wall'); return getComputedStyle(c).visibility !== 'hidden' && +getComputedStyle(c).opacity > .05; };
    for (const d of [27, 31, 36.5]) await wp.waitForFunction(`(() => { if (Math.abs(window.__hold.state().d - ${d}) > .05) window.__hold.set(${d}); return Math.abs(window.__hold.state().d - ${d}) < .05 && !(${shown})(); })()`, null, { timeout: 8000 }).catch(() => problems.push(tag + ' ' + w + ': the wall\'s card shows at ' + d + ' doublings, before the wall'));
    await wp.waitForFunction(`(() => { if (window.__hold.state().d < 38.2) window.__hold.set(99); if (!(${shown})()) return false; const r = document.querySelector('#hd-root .card.wall').getBoundingClientRect(), q = document.querySelector('#hd-root .b-hold').getBoundingClientRect();
      return !(r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom); })()`, null, { timeout: 8000 }).catch(() => problems.push(tag + ' ' + w + ': at the wall the card does not show, or lies over the hold button'));
    if (w === 1280) for (const [y, st] of [[1990, 'pace'], [2005, 'clock'], [2024, 'next']]) await wp.waitForFunction(([d, st]) => { if (Math.abs(window.__hold.state().d - d) > .05) window.__hold.set(d); return window.__hold.state().stage === st; }, [dAt(y), st], { timeout: 8000 }).catch(() => problems.push(tag + ': in ' + y + ', the curve does not say ' + st));
    await wp.close();
  }
}

/* a phone (#585): a finger held on the hold button carries the count through several doublings and through a moment,
   with the address bar showing and hiding (the window's height changing mid-hold), and the button never goes away
   under the finger until the wall */
async function phoneHold() {
  const { browser3d, base, problems } = S, tag = 'home: the hold on a phone';
  const ctx = await browser3d.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light' });
  const pp = await ctx.newPage(); pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await pp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
  await pp.goto(base + 'index.html#/hold/years');
  const at = await pp.waitForFunction(() => { const H = window.__hold, b = document.querySelector('#hd-root .b-hold .holdbtn'); if (!H || H.state().chip || H.state().fly || !b) return null; const r = b.getBoundingClientRect(); return r.width > 30 ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, null, { timeout: 30000 }).then(h => h.jsonValue(), () => null);
  if (!at) { problems.push(tag + ': the fifty years do not open with the hold button'); await ctx.close(); return; }
  const c = await ctx.newCDPSession(pp);
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] });
  const seen = { gone: 0, max: 0 };
  const watch = () => pp.evaluate(() => { const H = window.__hold, s = H.state(), b = document.querySelector('#hd-root .b-hold .holdbtn').getBoundingClientRect(); return { d: s.d, holding: s.holding, shown: b.width > 30 && b.bottom <= innerHeight + 1 }; });
  /* hold until past the first moment and a few doublings more, the address bar hiding and showing on the way */
  for (let i = 0; i < 120; i++) {
    if (i === 6) await pp.setViewportSize({ width: 390, height: 780 });
    if (i === 14) await pp.setViewportSize({ width: 390, height: 844 });
    const w = await watch(); if (!w.holding) { problems.push(tag + ': the hold ends by itself at ' + w.d.toFixed(1) + ' doublings'); break; }
    if (!w.shown && w.d < 37.9) seen.gone++; seen.max = Math.max(seen.max, w.d); if (w.d > 6.5) break;
    await new Promise(r => setTimeout(r, 250));
  }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  if (seen.max < 6.5) problems.push(tag + ': a held finger does not carry the count through several doublings and the first moment (' + seen.max.toFixed(1) + ')');
  if (seen.gone) problems.push(tag + ': the hold button goes away under the finger before the wall');
  await ctx.close();
}

/* a phone (#636): each block after the wall arrives with its name in view, in the one card under its picture that also
   holds its thing to try; a moment's card stays clear of the hold button and ends inside the window (taller, it scrolls) */
async function phoneCards() {
  const { browser3d, base, problems } = S, tag = 'home: the cards on a phone';
  const ctx = await browser3d.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light' });
  const cp = await ctx.newPage(); cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
  await cp.goto(base + 'index.html#/hold/years');
  if (!(await cp.waitForFunction(() => window.__hold && window.__hold.state().laid, null, { timeout: 30000 }).then(() => true, () => false))) { problems.push(tag + ': the page does not open'); await ctx.close(); return; }
  for (const id of ['leak', 'distance', 'power', 'price', 'next', 'levels', 'eras', 'arr', 'machine', 'island']) {
    await cp.waitForFunction(id => { const H = window.__hold, s = H.state(); if (s.cur !== id) { if (!s.fly) H.go(id); return false; }
      const e = document.querySelector('#hd-root .sec[data-id="' + id + '"] .w-h'), t = document.querySelector('#hd-root .sec[data-id="' + id + '"] .w-try'), sec = e && e.closest('.sec');
      if (!e || !t || e.closest('.card') !== t.closest('.card')) return false;
      const r = e.getBoundingClientRect(), st = document.querySelector('#hd-root .b-stage').getBoundingClientRect(), b = document.querySelector('#hd-root .b-hold .holdbtn').getBoundingClientRect();
      return r.height > 10 && r.top >= st.bottom - 1 && r.bottom <= innerHeight && !sec.style.visibility && +getComputedStyle(sec).opacity > .9 && !(b.width && r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom); }, id, { timeout: 15000 })
      .catch(() => problems.push(tag + ': on arriving at ' + id + ' its name is not in view, in the card with its thing to try'));
  }
  for (const id of ['gate', 'job', 'bug', 'light']) {
    await cp.waitForFunction(id => { const H = window.__hold, c = document.querySelector('#hd-root .card[data-mom="' + id + '"]'); if (!c || +getComputedStyle(c).opacity < .9) { if (!H.state().fly) H.ch(id); return false; }
      const r = c.getBoundingClientRect(), b = document.querySelector('#hd-root .b-hold .holdbtn').getBoundingClientRect(), g = 8;
      return r.bottom <= innerHeight && (!b.width || r.right <= b.left - g || r.bottom <= b.top - g) && (c.scrollHeight <= c.clientHeight + 1 || getComputedStyle(c).overflowY === 'auto'); }, id, { timeout: 15000 })
      .catch(() => problems.push(tag + ': at the moment ' + id + ' its card lies under the hold button, or is cut by the window'));
  }
  await ctx.close();
}

/* the first minute's recovery (#617): a failing block you came to keeps its red edge until you try it, then it goes */
async function mended() {
  const { browser3d, base, problems } = S, tag = 'home: a tried wall loses its red edge';
  const ctx = await browser3d.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
  const mp = await ctx.newPage(); mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
  await mp.goto(base + 'index.html#/hold/leak');
  const edge = () => mp.evaluate(() => { const p = document.querySelector('#hd-root .dblk .plate[data-id="leak"]'), v = p && p.closest('.dblk').querySelector('.dv'); return v ? +getComputedStyle(v).opacity : -1; });
  if (!(await mp.waitForFunction(() => { const H = window.__hold; if (!H || !H.state().laid) return false; const s = H.state(); if (s.cur !== 'leak') { if (!s.fly) H.go('leak'); return false; }
    const p = document.querySelector('#hd-root .dblk .plate[data-id="leak"]'), v = p && p.closest('.dblk').querySelector('.dv'); return v && +getComputedStyle(v).opacity > .9; }, null, { timeout: 30000 }).then(() => true, () => false)))
    problems.push(tag + ': arriving at the leak, its red edge is not there (' + (await edge()) + ')');
  if (!(await mp.waitForFunction(() => { const p = document.querySelector('#hd-root .dblk .plate[data-id="leak"]'), b = p && p.closest('.dblk'), r = b && b.querySelector('input.rng');
    if (r && r.value === '0') { r.value = '120'; r.dispatchEvent(new Event('input', { bubbles: true })); } return b && +getComputedStyle(b.querySelector('.dv')).opacity < .05; }, null, { timeout: 15000 }).then(() => true, () => false)))
    problems.push(tag + ': after its dial is moved, the leak keeps its red edge (' + (await edge()) + ')');
  await ctx.close();
}

/* a block's one card (#637): at rest no core question and no "question behind it"; once tried, the eight blocks with a
   question show its one mark on their picture (opening #/q/<id>), levels and eras none; a sentence under the pointer
   lights its part on the picture */
async function earned() {
  const { browser3d, base, problems } = S, tag = 'home: a block earns its question';
  const ctx = await browser3d.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
  const ep = await ctx.newPage(); ep.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await ep.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
  await ep.goto(base + 'index.html#/hold/leak');
  if (!(await ep.waitForFunction(() => window.__hold && window.__hold.state().laid, null, { timeout: 30000 }).then(() => true, () => false))) { problems.push(tag + ': the page does not open'); await ctx.close(); return; }
  const TRY = { leak: "const r = p.querySelector('input.rng'); if (r) { r.value = '120'; r.dispatchEvent(new Event('input', { bubbles: true })); }",
    distance: "const b = p.querySelectorAll('.seg button'); if (b[1]) b[1].click();", power: "const b = p.querySelector('[tabindex=\"0\"]'); if (b) b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));",
    price: "const b = p.querySelectorAll('.seg button'); if (b[1]) b[1].click();", next: "const b = p.querySelector('.pbtn'); if (b && !b.disabled) b.click();",
    levels: "const b = p.querySelectorAll('.seg button'); if (b[1]) b[1].click();", eras: "const b = p.querySelectorAll('.seg button'); if (b[1]) b[1].click();",
    arr: "const b = p.querySelectorAll('.seg button'); if (b[1]) b[1].click();", machine: "const t = p.querySelector('.mtile:not([disabled])'); if (t) t.click();",
    island: "const r = p.querySelector('.sk-r'); if (r) r.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));" };
  const ASKS = ['leak', 'distance', 'power', 'price', 'next', 'arr', 'machine', 'island'];
  for (const id of Object.keys(TRY)) {
    const at = () => `(() => { const H = window.__hold, s = H.state(); if (s.cur !== '${id}' || s.fly) { if (!s.fly) H.go('${id}'); return false; } return document.querySelector('#hd-root .dblk .plate[data-id="${id}"]').closest('.dblk'); })()`;
    const rest = await ep.waitForFunction(`(() => { const p = ${at()}; if (!p) return false; const sec = document.querySelector('#hd-root .sec[data-id="${id}"]');
      return { mk: p.querySelectorAll('.hq-mk.on').length, behind: /question behind/i.test(sec.textContent), lit: !!p.querySelector('.pl-lit') || 'wait' }; })()`, null, { timeout: 20000 }).then(h => h.jsonValue(), () => null);
    if (!rest) { problems.push(tag + ': the camera does not come to ' + id); continue; }
    if (rest.mk) problems.push(tag + ': ' + id + ' shows its question before it is tried');
    if (rest.behind) problems.push(tag + ': ' + id + ' still says "the question behind it"');
    /* a sentence under the pointer lights its part */
    const lit = await ep.waitForFunction(`(() => { const p = ${at()}; if (!p) return false; const s = document.querySelector('#hd-root .sec[data-id="${id}"] .w-say [data-pt="2"]');
      if (s) s.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); const l = p.querySelector('.pl-lit.on'); return !!l && l.offsetWidth > 4; })()`, null, { timeout: 10000 }).then(() => true, () => false);
    if (!lit) problems.push(tag + ': at ' + id + ' a sentence under the pointer lights nothing on the picture');
    const want = ASKS.includes(id) ? 1 : 0;
    const ok = await ep.waitForFunction(`(() => { const p = ${at()}; if (!p) return false; ${TRY[id]} const m = p.querySelectorAll('.hq-mk.on'); return m.length === ${want} && (!m.length || m[0].getAttribute('href').startsWith('#/q/')); })()`, null, { timeout: 15000 }).then(() => true, () => false);
    if (!ok) problems.push(tag + ': once ' + id + ' is tried, its picture does not show ' + (want ? 'its question\'s one mark' : 'no mark'));
  }
  await ctx.close();
}

/* a front moves only when the engines say a result of yours beats the field's or your own (#755): a switch you kept as
   a draft that nothing in the ledger beats moves the leak's front (said on its card, counted in the bar, kept in this
   browser); one the field beats on the switch engine's counts (swing, energy, speed and how sure, #1194) moves nothing.
   Read after the idle preload, never with the page */
async function moved() {
  const { browser3d, base, problems } = S, tag = 'home: a front moved';
  const SW = await import('../../src/engines/switch.js'), L = await import('../../src/engines/ledger.js'), { collect } = await import('../ledger.mjs');
  const all = L.switchAttemptsAt(L.settle(collect())), A = all.filter(a => !a.guess), taken = new Set(all.map(a => a.sw)), fair = [];
  for (const mat of SW.MATERIAL_IDS) for (const shape of SW.shapesFor(SW.materialOf(mat))) for (const mech of SW.MECH_IDS) { const r = SW.switchOf({ mat, shape, mech }), sw = SW.specKey(r.spec); if (r.clean && r.fair && !taken.has(sw)) fair.push({ sw, x: r.swing, p: SW.pointOf(L.switchFacts(r)) }); }
  const pt = a => ({ swing: a.x, energy: a.y, speed: a.speed, ready: a.ready });
  const top = fair.filter(f => !A.some(a => SW.beats(pt(a), f.p) || SW.samePoint(pt(a), f.p))).sort((a, b) => a.x - b.x)[0], low = fair.find(f => A.some(a => SW.beats(pt(a), f.p)));
  const entry = sw => { const e = L.draft({ kind: 'try', sw, by: 'Smoke', made: 'person', ai: '', words: '' }, 'smoke ' + sw.replace(/[^a-z0-9]+/g, ' ')); Object.keys(e).forEach(k => { if (e[k] == null) delete e[k]; }); return e; };
  for (const [what, f, want] of [['a switch nothing in the ledger beats', top, true], ['a switch the field beats on every count', low, false]]) {
    if (!f) continue;
    const mp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' });
    mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(d => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); localStorage.setItem('osl-world-v1', JSON.stringify({ drafts: [d] })); } catch (e) { /* no storage */ } }, entry(f.sw));
    await mp.goto(base + 'index.html#/hold/leak');
    const got = await mp.waitForFunction(() => { const H = window.__hold, b = document.querySelector('#hd-root .sec[data-id="leak"] .w-fs span b'); if (!H || !b) return null; if (H.state().cur !== 'leak' && !H.state().fly) H.go('leak');
      return b.textContent.trim() && /\d/.test(b.textContent) ? { moved: !!H.S.done.leak, said: !!document.querySelector('#hd-root .sec[data-id="leak"] .w-fs .fr-m'), bar: document.querySelector('.bar .hbar .tally .tl-s').textContent } : null; }, null, { timeout: 45000 }).then(h => h.jsonValue(), () => null);
    if (!got) problems.push(tag + ': with ' + what + ' kept, the leak\'s card never says your best');
    else if (got.moved !== want || got.said !== want || got.bar !== (want ? '1/4' : '0/4')) problems.push(tag + ': with ' + what + ' kept, the front ' + (want ? 'does not move' : 'moves') + ' (' + JSON.stringify(got) + ')');
    await mp.close();
  }
}

/* on a phone a wall's card ends with room for the way back to the whole chip (#776): the distance wall's card scrolled
   to its end shows its last chip of what people are trying clear of "The whole chip" */
async function cardEnd() {
  const { browser3d, base, problems } = S, tag = 'home: a wall card\'s end on a phone';
  const ctx = await browser3d.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light' });
  const ep = await ctx.newPage(); ep.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await ep.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); } catch (e) { /* no storage */ } });
  await ep.goto(base + 'index.html#/hold/distance');
  const got = await ep.waitForFunction(() => { const H = window.__hold; if (!H || !H.state().laid) return false; const s = H.state(); if (s.cur !== 'distance' || s.fly) { if (!s.fly) H.go('distance'); return false; }
    const card = document.querySelector('#hd-root .sec[data-id="distance"] .card'), b = document.querySelector('#hd-root .b-whole'); if (!card || !b) return false;
    const chips = [...card.querySelectorAll('.w-ways .chips button')].filter(c => c.getBoundingClientRect().width), r = b.getBoundingClientRect(); if (!chips.length || r.width < 40) return false;
    card.scrollTop = card.scrollHeight; if (card.scrollTop + card.clientHeight < card.scrollHeight - 1) return false;
    const c = chips[chips.length - 1].getBoundingClientRect(), clear = c.bottom <= r.top || c.right <= r.left;
    return clear || { chip: [c.left, c.top, c.right, c.bottom].map(Math.round), button: [r.left, r.top, r.right, r.bottom].map(Math.round) }; }, null, { timeout: 30000 }).then(h => h.jsonValue(), () => null);
  if (got !== true) problems.push(tag + ': scrolled to its end, the distance wall\'s last chip lies under "The whole chip"' + (got ? ' (' + JSON.stringify(got) + ')' : ' (or the card never came)'));
  await ctx.close();
}

/* the distance wall's real challenge (#771): its card's link, followed, opens the block's front held at the chip, where
   Geometry and Efficiency are both lenses, the pair's front drawn there */
async function frontLink() {
  const { browser3d, base, problems } = S, tag = 'home: the distance wall leads to its front';
  const fp = await browser3d.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }); fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-hold'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
  await fp.goto(base + 'index.html#/hold/distance');
  const got = await fp.waitForFunction(() => {
    if (/^#\/on\/geo\+eff\/dive\/chip$/.test(location.hash)) { const box = [...document.querySelectorAll('[data-lppair="eff.geo"][data-lplevel="chip"]')].find(e => e.offsetParent);
      return !!box && !!document.querySelector('.lenspaint:not([hidden]) svg[data-pair="eff.geo"]'); }
    const H = window.__hold; if (!H || !H.state().laid) return false; const s = H.state(); if (s.cur !== 'distance' || s.fly) { if (!s.fly) H.go('distance'); return false; }
    const a = document.querySelector('#hd-root .sec[data-id="distance"] .card .w-fr a.w-go'); if (a && a.getAttribute('href') === '#/on/geo+eff/dive/chip') a.click(); return false; }, null, { timeout: 120000, polling: 1000 }).then(() => true, () => false);
  if (!got) problems.push(tag + ': the distance wall\'s link does not open the block\'s front held at the chip (#/on/geo+eff/dive/chip)');
  await fp.close();
}

/* the walls' button names read as their headings, capitalised, and a source mark never wraps alone (#951): on a phone in
   English, Spanish and French, each wall block's button is named as its card's heading, and no source mark stands first on a line */
async function namesAndMarks() {
  const { browser3d, base, problems } = S;
  for (const lang of ['en', 'es', 'fr']) {
    const tag = 'home: names and marks ' + lang, np = await browser3d.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'light', hasTouch: true });
    np.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await np.addInitScript(l => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-lang', l); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } }, lang);
    await np.goto(base + 'index.html#/');
    const got = await np.waitForFunction(() => {
      const heads = ['leak', 'distance', 'power', 'price'].map(id => document.querySelector('#hd-root .sec[data-id="' + id + '"] .w-h')), btns = [...document.querySelectorAll('#hd-root .dblk.viol .dgo')];
      if (heads.some(e => !e) || btns.length !== 4) return false;
      const bad = btns.map((b, i) => [b.getAttribute('aria-label'), heads[i].textContent.trim()]).filter(([a, hd]) => !a || a !== hd);
      return bad.length === 0;
    }, null, { timeout: 30000 }).then(() => true, () => false);
    if (!got) problems.push(tag + ': a wall block\'s button is not named as its card\'s heading (capitalised)');
    const lone = await np.waitForFunction(() => { return ![...document.querySelectorAll('#hd-root .src')].some(m => !!m.previousSibling && !m.parentElement.classList.contains('tie')); }, null, { timeout: 30000 }).then(() => true, () => false);
    if (!lone) problems.push(tag + ': a source mark is not tied to the last word before it');
    await np.close();
  }
}

/* the first block's words stand beside its drawing, never on it (#1100, #1103: the check after deploy once shot the first page
   while it was still flying in, a transient frame its own doing, fixed by #1054): at 1280 px, dark and light, the words
   under the first heading ("A transistor: a switch...") and the transistor's picture are apart, as soon as the page is up
   and again once it is still */
async function copyBesideDrawing() {
  const { browser3d, base, problems } = S;
  for (const scheme of ['dark', 'light']) {
    const tag = 'home: copy beside drawing ' + scheme, cp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: scheme });
    cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await cp.goto(base + 'index.html#/');
    const got = await cp.waitForFunction(() => {
      const say = document.querySelector('#hd-root .b-hud .say'), pl = document.querySelector('#hd-root .dblk.live .plate');
      if (!say || !pl || !say.textContent.trim()) return false;
      const a = say.getBoundingClientRect(), b = pl.getBoundingClientRect();
      return a.width > 0 && b.width > 0 && (a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5);
    }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
    if (!got) problems.push(tag + ': the first block\'s words lie on its drawing');
    await cp.close();
  }
}
