/* A core question's card (#/q/<id>, src/v2/qcard.js, #517, #548): all sixteen cards open, each from a fresh load, with
   its one question, its picture, its controls and measures, where it lives, why it matters and True with its source,
   drawn again by day and by night with no error, and (on a phone) no two words on its picture running into each other;
   one is dragged and its measures change; a slider moves it from the keyboard; It meets turns to another card; its ways
   out (#549): a lit level is one address, that level with the lens on, kept by a reload, and the line at the foot of
   that lens card opens the card again, which then marks the level you have been to; its challenges light the levels
   that hold one and a tap opens that level's Do; a question from the field opens at its home with the lens on; It
   meets holds the two together; a design kept on Only humans goes to your log; #/q alone is the first page. Desktop at night, phone by day, no sideways scrolling and no row of the core questions;
   the loop in the bar is hidden on a card */
import { S } from './shared.mjs';

export const about = 'the core question cards (#/q/<id>): all sixteen from a fresh load, day and night, no words overlapping on a phone, a drag and a slider, It meets, a lit level as one address with its lens on (kept by a reload) and the lens card leading back, the levels you have been to, the Do of its challenges, a field question at its home, the pair held, a kept design in your log, #/q alone, desktop and phone';
const IDS = ['perfect', 'dig', 'vn', 'sutton', 'moore', 'line', 'trust', 'physics', 'eff', 'nat', 'geo', 'copy', 'human', 'body', 'emerge', 'time'];

export default async function run() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 900, 'dark'], [390, 844, 'light']]) {
    const tag = 'qcard ' + w, qp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    qp.on('pageerror', e => problems.push(tag + ' ' + S.at + ': ' + e.message));
    qp.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR|WebGL|GPU/.test(m.text())) problems.push(tag + ' ' + S.at + ': console: ' + m.text()); });
    await qp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    /* all sixteen cards, each from a fresh load (a picture drawn before it has its size once threw), each whole: one
       question, a picture drawn with its measures, the words of every band, a source */
    for (const id of IDS) {
      S.at = '#/q/' + id;
      await qp.goto('about:blank');
      await qp.goto(base + 'index.html#/q/' + id);
      const ok = await qp.waitForFunction(id => { const c = window.__qcard, el = document.getElementById('qcard');
        return !!c && c.state().q === id && c.state().drawn && c.state().frames > 0 && !el.hidden && el.querySelectorAll('h1').length === 1 && el.querySelectorAll('[data-qcreads] .qc-read').length >= 2 &&
          el.querySelectorAll('.qc-why .qc-cols > div').length === 3 && !!el.querySelector('.qc-open i') && !!el.querySelector('.qc-first .qc-fthought') && el.querySelectorAll('.qc-steps li').length >= 3 && el.querySelectorAll('.qc-fgrid .qc-fld').length === 6 && el.querySelectorAll('.qc-tl li').length === 5 && el.querySelectorAll('[data-qcsources] li').length > 5 && [...el.querySelectorAll('[data-qcsources] .qc-st')].every(x => x.textContent.trim()) && el.querySelectorAll('.qc-foot .c.on').length > 0 && !!el.querySelector('[data-qcsrc]').textContent.trim(); }, id, { timeout: 30000 }).then(() => true, () => false);
      if (!ok) { problems.push(tag + ': #/q/' + id + ' does not open its card whole (one question, a picture with its measures, where it lives, why it matters, True with its source)'); continue; }
      const bad = await qp.evaluate(() => { const el = document.getElementById('qcard'), out = [];
        if (document.documentElement.scrollWidth > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1) out.push('scrolls sideways');
        if (!document.getElementById('mapCanvas').hidden) out.push('the island is drawn behind it');
        if (el.querySelectorAll('[data-meet]').length >= 12) out.push('it shows a row of the core questions');
        if (/\bqc\.|undefined|NaN/.test(el.textContent)) out.push('a word or a number is missing');
        const loop = document.querySelector('.bar .loop'); if (loop && getComputedStyle(loop).visibility !== 'hidden') out.push('the loop shows in the bar');
        return out; });
      bad.forEach(b => problems.push(tag + ': #/q/' + id + ' ' + b));
      /* on a phone, no two words on the picture run into each other */
      if (w < 600) {
        const meet = await qp.evaluate(() => { const L = [...document.querySelectorAll('#qcard .qc-lbl')].map(e => ({ t: e.textContent, r: e.getBoundingClientRect() })), o = [];
          for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].r, b = L[j].r; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) o.push('"' + L[i].t + '" and "' + L[j].t + '"'); }
          return o; });
        meet.forEach(m => problems.push(tag + ': #/q/' + id + ' words run into each other on the picture: ' + m));
      }
      /* the other of day and night: the picture is drawn again in its palette, with no error (logged above) */
      const other = scheme === 'dark' ? 'light' : 'dark';
      await qp.waitForFunction(other => { const c = window.__qcard.state(); if (document.documentElement.dataset.theme !== other) { window.__qcardF = c.frames; document.documentElement.dataset.theme = other; } return c.frames > window.__qcardF; }, other, { timeout: 10000 })
        .catch(() => problems.push(tag + ': #/q/' + id + ' is not drawn again in the ' + other));
    }
    /* a drag across the picture changes it, and the measures with it; a slider from the keyboard too */
    {
      S.at = '#/q/line';
      await qp.goto('about:blank');
      await qp.goto(base + 'index.html#/q/line');
      await qp.waitForFunction(() => window.__qcard && window.__qcard.state().q === 'line' && window.__qcard.state().frames > 0, null, { timeout: 30000 }).catch(() => problems.push(tag + ': #/q/line does not open'));
      const before = await qp.evaluate(() => ({ u: window.__qcard.state().u, reads: document.querySelector('#qcard [data-qcreads]').textContent }));
      const box = await qp.locator('#qcard [data-qcpic]').boundingBox();
      if (box) { await qp.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5); await qp.mouse.down(); await qp.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.5, { steps: 6 }); await qp.mouse.up(); }
      await qp.waitForFunction(b => { const c = window.__qcard.state(); return c.u < b.u - 0.05 && document.querySelector('#qcard [data-qcreads]').textContent !== b.reads; }, before, { timeout: 10000 })
        .catch(() => problems.push(tag + ': a drag across the picture does not change it and its measures'));
      const u0 = await qp.evaluate(() => window.__qcard.state().u);
      await qp.waitForFunction(u0 => { const s = document.querySelector('#qcard [data-qc="h"]'); if (window.__qcard.state().u === u0 && s) { s.focus(); s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); s.value = String(+s.value + Math.max(1, Math.round(s.max / 12))); s.dispatchEvent(new Event('input', { bubbles: true })); } return window.__qcard.state().u > u0; }, u0, { timeout: 10000 })
        .catch(() => problems.push(tag + ': the slider does not move the picture'));
    }
    /* nothing on a card moves by itself: drawn again only under the hand (thirty frames pass, and nothing is drawn) */
    {
      const moved = await qp.evaluate(() => new Promise(done => { let n0 = 0, k = 0; const f = () => { k++; if (k === 3) n0 = window.__qcard.state().frames; if (k < 33) requestAnimationFrame(f); else done(window.__qcard.state().frames - n0); }; requestAnimationFrame(f); }));
      if (moved) problems.push(tag + ': the picture moves by itself (' + moved + ' frames drawn untouched)');
    }
    /* It meets turns to another card */
    await qp.waitForFunction(() => { const go = document.querySelector('#qcard .qc-go'); if (go && location.hash === '#/q/line') go.click(); const c = window.__qcard.state(); return c.q && c.q !== 'line' && location.hash === '#/q/' + c.q; }, null, { timeout: 20000 })
      .catch(() => problems.push(tag + ': It meets does not turn to another card'));
    /* a lit level of Perfect fails is one address, that level with the lens on (#549): no waiting, a reload keeps it,
       and the question at the foot of the lens card opens the card again */
    S.at = '#/q/perfect';
    await qp.goto(base + 'index.html#/q/perfect');
    await qp.waitForFunction(() => window.__qcard && window.__qcard.state().q === 'perfect' && !!document.querySelector('#qcard .qc-foot [data-go^="#/on/perfect/dive/"]'), null, { timeout: 30000 }).catch(() => {});
    const go = await qp.evaluate(() => { const c = document.querySelector('#qcard .qc-foot [data-go^="#/on/perfect/dive/"]'); if (!c) return null; c.dispatchEvent(new MouseEvent('click', { bubbles: true })); return c.dataset.go; });
    const lensOn = (q, at) => qp.waitForFunction(([q, at]) => location.hash === at && [...document.querySelectorAll('.qlcard .qlq a[href="#/q/' + q + '"]')].some(a => !a.closest('[hidden]') && a.getClientRects().length), [q, at], { timeout: 30000 }).then(() => true, () => false);
    if (!go) problems.push(tag + ': Perfect fails lights no level of the dive as a level with its lens on (#/on/perfect/dive/…)');
    else {
      S.at = go;
      if (!await lensOn('perfect', go)) problems.push(tag + ': a lit level (' + go + ') does not land with the lens of Perfect fails on, at its own address');
      else {
        await qp.reload();
        if (!await lensOn('perfect', go)) problems.push(tag + ': ' + go + ' does not come back with its lens on after a reload');
        await qp.waitForFunction(() => { const a = [...document.querySelectorAll('.qlcard .qlq a[href="#/q/perfect"]')].find(x => x.getClientRects().length); if (a && location.hash !== '#/q/perfect') a.click(); return location.hash === '#/q/perfect' && !!window.__qcard && window.__qcard.state().q === 'perfect' && !document.getElementById('qcard').hidden; }, null, { timeout: 20000 })
          .catch(() => problems.push(tag + ': the question at the foot of a lens card does not open its card'));
        /* the level you have just been to is marked on the card, quietly */
        await qp.waitForFunction(() => document.querySelectorAll('#qcard .qc-foot .bn').length > 0, null, { timeout: 10000 }).catch(() => problems.push(tag + ': the card does not mark the level you have been to'));
      }
    }
    /* its challenges light the levels that hold one, and a tap opens that level's Do; its first question from the field
       opens with the lens on; It meets holds the two together */
    {
      S.at = '#/q/perfect challenges';
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/perfect');
      const ch = await qp.waitForFunction(() => { const b = document.querySelector('#qcard [data-qcshow="ch"]'); if (!b) return null; if (window.__qcard.state().show !== 'ch') b.click();
        const c = document.querySelector('#qcard .qc-foot [data-go^="#/on/do/"]'); return c && !document.querySelector('#qcard .qc-foot [data-go^="#/on/perfect/"]') ? c.dataset.go : null; }, null, { timeout: 30000 }).then(x => x.jsonValue(), () => null);
      if (!ch) problems.push(tag + ': its challenges do not light the levels that hold one (#/on/do/…)');
      else {
        await qp.evaluate(go => { const c = document.querySelector('#qcard .qc-foot [data-go="' + go + '"]'); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, ch);
        S.at = ch;
        await qp.waitForFunction(at => location.hash === at && [...document.querySelectorAll('.dockwrap [data-mode="do"][aria-selected="true"]')].some(b => b.getClientRects().length), ch, { timeout: 30000 })
          .catch(() => problems.push(tag + ': a level lit by its challenges (' + ch + ') does not open on its Do'));
      }
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/perfect');
      const ask = await qp.waitForFunction(() => { const a = document.querySelector('#qcard .qc-ask[href^="#/on/perfect/"]'); return a ? a.getAttribute('href') : null; }, null, { timeout: 30000 }).then(x => x.jsonValue(), () => null);
      if (!ask) problems.push(tag + ': a question from the field on Perfect fails leads nowhere');
      else { S.at = ask; await qp.evaluate(h => document.querySelector('#qcard .qc-ask[href="' + h + '"]').click(), ask); if (!await lensOn('perfect', ask)) problems.push(tag + ': a question from the field (' + ask + ') does not open at its home with the lens on'); }
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/perfect');
      const hold = await qp.waitForFunction(() => { const a = document.querySelector('#qcard .qc-hold'); return a ? a.getAttribute('href') : null; }, null, { timeout: 30000 }).then(x => x.jsonValue(), () => null);
      if (!hold) problems.push(tag + ': It meets offers no way to hold the two together');
      else {
        S.at = hold; await qp.evaluate(() => document.querySelector('#qcard .qc-hold').click());
        await qp.waitForFunction(at => location.hash === at && [...document.querySelectorAll('.qlpair')].some(x => !x.closest('[hidden]') && x.getClientRects().length), hold, { timeout: 30000 })
          .catch(() => problems.push(tag + ': ' + hold + ' does not open with the two held together'));
      }
    }
    /* a design kept on Only humans goes to your log */
    {
      S.at = '#/q/human';
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/human');
      await qp.waitForFunction(() => window.__qcard && window.__qcard.state().q === 'human' && window.__qcard.state().frames > 0, null, { timeout: 30000 }).catch(() => {});
      const box = await qp.locator('#qcard [data-qcpic]').boundingBox();
      if (box) await qp.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      const kept = await qp.waitForFunction(() => { try { return !!JSON.parse(localStorage.getItem('osl-cards') || '{}').human && !document.querySelector('#qcard [data-qckept]').hidden; } catch (e) { return false; } }, null, { timeout: 10000 }).then(() => true, () => false);
      if (!kept) problems.push(tag + ': a design tapped on Only humans is not kept');
      else {
        await qp.evaluate(() => { location.hash = '#/log'; });
        await qp.waitForFunction(() => !!document.querySelector('#page:not([hidden]) .wm-met a[href="#/q/human"]'), null, { timeout: 30000 }).catch(() => problems.push(tag + ': the design kept on Only humans is not under the Map\'s what you met'));
        await qp.evaluate(() => { try { localStorage.removeItem('osl-cards'); } catch (e) { /* no storage */ } });
      }
    }
    /* the two cards added on 28 November (#566): Body and world's control moves the work out of the processor and less
       data crosses the wire; Emergence with every link there has a way across, with none it has not */
    {
      S.at = '#/q/body';
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/body');
      const bits = () => { const b = document.querySelector('#qcard [data-qcreads] .qc-read b'); return b ? +b.textContent.replace(/[^0-9]/g, '') : NaN; };
      const at0 = await qp.waitForFunction(f => { const c = window.__qcard; if (!c || c.state().q !== 'body' || !c.state().frames) return 0; c.set(0); const n = (0, eval)(f)(); return n > 0 ? n : 0; }, bits.toString(), { timeout: 30000 }).then(h => h.jsonValue(), () => 0);
      /* the measures are drawn on the next frame: wait until they say something else */
      const at1 = await qp.waitForFunction(([f, was]) => { window.__qcard.set(1); const n = (0, eval)(f)(); return n > 0 && n !== was ? n : 0; }, [bits.toString(), at0], { timeout: 10000 }).then(h => h.jsonValue(), () => 0);
      if (!(at0 > 0 && at1 > 0 && at1 < at0)) problems.push(tag + ': on Body and world, moving the work out does not move less data (' + at0 + ' then ' + at1 + ')');
      S.at = '#/q/emerge';
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/emerge');
      const yes = await qp.waitForFunction(() => { const c = window.__qcard; if (!c || c.state().q !== 'emerge' || !c.state().frames) return false; c.set(0.5, 1); const b = document.querySelector('#qcard [data-qcreads] .qc-read b'); return !!b && b.classList.contains('good'); }, null, { timeout: 30000 }).then(() => true, () => false);
      const no = await qp.waitForFunction(() => { window.__qcard.set(0.5, 0); const b = document.querySelector('#qcard [data-qcreads] .qc-read b'); return !!b && b.classList.contains('bad'); }, null, { timeout: 10000 }).then(() => true, () => false);
      if (!yes || !no) problems.push(tag + ': on Emergence, every link there does not give a way across, or none still does');
    }
    /* the question on time's card (#627): when the world changes in a nanosecond not one wafer gets through the factory;
       in thirty years many do */
    {
      S.at = '#/q/time';
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/time');
      const wafers = () => document.querySelectorAll('#qcard [data-qcreads] .qc-read b')[1];
      const none = await qp.waitForFunction(f => { const c = window.__qcard; if (!c || c.state().q !== 'time' || !c.state().frames) return false; c.set(0); const b = (0, eval)(f)(); return !!b && b.classList.contains('bad'); }, wafers.toString(), { timeout: 30000 }).then(() => true, () => false);
      const many = await qp.waitForFunction(f => { window.__qcard.set(1); const b = (0, eval)(f)(); return !!b && b.classList.contains('good'); }, wafers.toString(), { timeout: 10000 }).then(() => true, () => false);
      if (!none || !many) problems.push(tag + ': on Time, a world that changes in a nanosecond still lets a wafer through, or thirty years do not');
    }
    /* the one card language (#686): the card's six parts in order (kind, the ask, why it matters, Try, Source, Ways in);
       on a desktop the picture first, the card a glass over its left edge that covers at most 30 px of it; on a phone
       the reading first, the picture under the ask and above Try; a way in lights where it lives by its challenges; and
       the Discuss link (#663), one, to the core questions' discussions, opened apart */
    {
      S.at = '#/q/emerge';
      await qp.goto('about:blank'); await qp.goto(base + 'index.html#/q/emerge');
      const six = await qp.waitForFunction(() => { const c = window.__qcard, el = document.getElementById('qcard'); if (!c || c.state().q !== 'emerge' || !c.state().frames) return null;
        const P = ['.qc-kick .c2-kind', 'h1.qc-q', '.qc-stand', '.qc-ctl .c2-k', '.c2-src [data-qcsrc]', '.c2-in .c2-chip'].map(s => el.querySelector('.qc-alone ' + s));
        if (P.some(p => !p) || !el.querySelector('[data-qcsrc]').textContent.trim()) return null;
        const box = s => { const r = el.querySelector(s).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
        return { order: P.every((p, i) => !i || !!(P[i - 1].compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING)), chips: el.querySelectorAll('.c2-in .c2-chip').length,
          talk: [...el.querySelectorAll('a[href*="/discussions"]')].map(a => a.target), head: box('.qc-head'), pic: box('.qc-pic'), ctl: box('.qc-ctl'), q: box('h1.qc-q') }; }, null, { timeout: 30000 }).then(h => h.jsonValue(), () => null);
      if (!six) problems.push(tag + ': #/q/emerge does not show the card\'s six parts (kind, ask, why, Try, Source, Ways in)');
      else {
        if (!six.order) problems.push(tag + ': the card\'s six parts are not in their order');
        if (six.chips < 1 || six.chips > 3) problems.push(tag + ': Ways in holds ' + six.chips + ' pills, not one to three');
        if (six.talk.length !== 1 || six.talk[0] !== '_blank') problems.push(tag + ': the card has no single Discuss link opening apart (' + six.talk.length + ')');
        if (w > 1080 && !(six.pic.l > six.head.l && six.head.r - six.pic.l <= 31)) problems.push(tag + ': on a desktop the card does not sit over the picture\'s left edge, or covers more than 30 px of it');
        if (w <= 640 && !(six.pic.t >= six.q.b && six.pic.b <= six.ctl.t)) problems.push(tag + ': on a phone the picture is not between the ask and Try');
      }
      await qp.waitForFunction(() => { const b = document.querySelector('#qcard .c2-in [data-c2by="ch"]'); if (b && window.__qcard.state().show !== 'ch') b.click(); return window.__qcard.state().show === 'ch'; }, null, { timeout: 10000 })
        .catch(() => problems.push(tag + ': the way in to its challenges does not light where it lives by them'));
    }
    /* #/q alone is the first page */
    await qp.evaluate(() => { location.hash = '#/q'; });
    await qp.waitForFunction(() => location.hash === '#/' && document.getElementById('qcard').hidden, null, { timeout: 20000 }).catch(() => problems.push(tag + ': #/q alone does not open the first page'));
    await qp.close();
    /* the living map (#757): on every card its branches, the questions it meets and Add to this question, the one link
       to the discussions, opened apart; an honest empty state where nobody has placed anything. With marks from the
       ledger (three fixtures served with community/ledger.json here, never committed): a mark tapped is read beside the
       tree on a desktop and under it on a phone, the address naming it (?note=), and kept by a reload; a branch opens
       its questions (?branch=); a branch asked twice grows; no sideways scrolling */
    {
      const mp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      mp.on('pageerror', e => problems.push(tag + ' map ' + S.at + ': ' + e.message));
      await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      const fix = (kind, branch, words, n) => ({ id: '2026-12-02-' + kind + '-smoke-' + n, kind, q: 'emerge', branch, at: '#/on/emerge/dive/block', words, by: 'Smoke', made: 'program', ai: 'the smoke test' });
      const FIX = [fix('noticed', 'feedback', 'Two gates in a loop kept their bit while the input moved.', 'a'), fix('asked', 'noise', 'Does noise on the links move the step, or only blur it?', 'b'), fix('asked', 'noise', 'Could a little noise help a way across appear sooner?', 'c')];
      await mp.route('**/community/ledger.json', async r => { const res = await r.fetch(); r.fulfill({ json: (await res.json()).concat(FIX) }); });
      S.at = '#/q/perfect';
      await mp.goto(base + 'index.html#/q/perfect');
      for (const id of IDS) {
        S.at = '#/q/' + id;
        const m = await mp.waitForFunction(id => { if (location.hash !== '#/q/' + id) location.hash = '#/q/' + id; const c = window.__qcard, el = document.querySelector('#qcard [data-qcmap]');
          if (!c || c.state().q !== id || c.state().mapped < 0 || !el) return null;
          return { b: el.querySelectorAll('.qm-bs:not(.qm-meets) > .qm-b:not(.grown)').length, grown: el.querySelectorAll('.qm-b.grown').length, n: c.state().mapped, empty: !!el.querySelector('.qm-empty'),
            out: [...document.querySelectorAll('#qcard a[href*="/discussions"]')].map(a => (a.target === '_blank' ? 'apart' : 'here') + (a.closest('[data-qcmap]') ? ' map' : '')) }; }, id, { timeout: 30000 }).then(x => x.jsonValue(), () => null);
        if (!m) { problems.push(tag + ': #/q/' + id + ' has no living map read from the ledger'); continue; }
        if (m.b < 3) problems.push(tag + ': #/q/' + id + ' maps ' + m.b + ' branches, not three or more');
        if (m.out.length !== 1 || m.out[0] !== 'apart map') problems.push(tag + ': #/q/' + id + ' has not one Add to this question on its map, opened apart (' + m.out.join(', ') + ')');
        if (id === 'emerge' ? m.n !== 3 || m.grown !== 1 : m.n !== 0 || !m.empty) problems.push(tag + ': #/q/' + id + ' shows ' + m.n + ' marks and ' + m.grown + ' grown branches (the ledger and its fixtures say otherwise), or no honest empty state');
      }
      S.at = '#/q/emerge';
      const read = await mp.waitForFunction(id => { if (location.hash.split('?')[0] !== '#/q/emerge') location.hash = '#/q/emerge';
        const c = window.__qcard, d = document.querySelector('#qcard .qm-dots [data-qmnote="' + id + '"]'); if (!c || c.state().q !== 'emerge' || !d) return null;
        if (c.state().note !== id) d.click(); const r = document.querySelector('#qcard [data-qmread]'), tree = document.querySelector('#qcard .qm-tree').getBoundingClientRect(), side = document.querySelector('#qcard .qm-side').getBoundingClientRect();
        return c.state().note === id && r.querySelector('.qm-words') ? { hash: location.hash, words: r.querySelector('.qm-words').textContent, where: r.querySelector('a.qc-go') && r.querySelector('a.qc-go').getAttribute('href'), beside: side.left >= tree.right - 1, under: side.top >= tree.bottom - 1,
          wide: document.documentElement.scrollWidth > innerWidth + 1 } : null; }, FIX[0].id, { timeout: 15000 }).then(x => x.jsonValue(), () => null);
      if (!read) problems.push(tag + ': on Emergence\'s map a mark tapped is not read');
      else {
        if (read.hash !== '#/q/emerge?note=' + FIX[0].id) problems.push(tag + ': the address does not name the mark read (' + read.hash + ')');
        if (read.words !== FIX[0].words || read.where !== FIX[0].at) problems.push(tag + ': the mark read does not show its words as written and the way to where it happened');
        if (w > 760 ? !read.beside : !read.under) problems.push(tag + ': the reading is not ' + (w > 760 ? 'beside' : 'under') + ' the tree');
        if (read.wide) problems.push(tag + ': the map scrolls sideways');
      }
      const branch = await mp.waitForFunction(() => { const c = window.__qcard, b = document.querySelector('#qcard .qm-bt[data-qmb="scale"]'); if (!b) return false; if (c.state().branch !== 'scale') b.click();
        return c.state().branch === 'scale' && location.hash === '#/q/emerge?branch=scale' && document.querySelectorAll('#qcard [data-qmread] .qm-under li').length >= 2; }, null, { timeout: 10000 }).then(() => true, () => false);
      if (!branch) problems.push(tag + ': a branch opened does not show the questions under it, or the address does not name it');
      await mp.goto('about:blank'); await mp.goto(base + 'index.html#/q/emerge?note=' + FIX[1].id);
      const kept = await mp.waitForFunction(id => { const c = window.__qcard; return !!c && c.state().note === id && c.state().mapped === 3 && !!document.querySelector('#qcard .qm-dots [data-qmnote="' + id + '"][aria-pressed="true"]'); }, FIX[1].id, { timeout: 30000 }).then(() => true, () => false);
      if (!kept) problems.push(tag + ': #/q/emerge?note=<entry> does not open with that mark read');
      await mp.close();
    }
  }
  /* where the numbers come from (#828, src/v2/modelcard.js): a card names the engine its picture runs on, with its card (or
     the question an engine with no card asks) and a link to its code, under Where it lives; a mark read on the living map
     names the part its entry is evidence about, by its id (a fixture served with community/ledger.json, never committed) */
  for (const [w, h, scheme] of [[1280, 900, 'dark'], [390, 844, 'light']]) {
    const tag = 'qcard: the model ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    const part = 'p-de19fff35a03', note = { id: '2026-12-03-noticed-smoke-trace', kind: 'noticed', q: 'perfect', branch: 'test', at: '#/studio/chip', words: 'The test patterns catch a stuck wire in this slice.', by: 'Smoke', made: 'program', ai: 'the smoke test', on: part };
    await page.route('**/community/ledger.json', async r => { const res = await r.fetch(); r.fulfill({ json: (await res.json()).concat([note]) }); });
    await page.goto(base + 'index.html#/q/geo');
    const card = await page.waitForFunction(() => { if (location.hash !== '#/q/geo') location.hash = '#/q/geo';
      const m = document.querySelector('#qcard .qc-inlab [data-qcmodel="lens"] [data-skmodel="lens"]');
      return !!m && !!m.querySelector('a.mc-code[href$="src/engines/lens.js"]') && m.textContent.length > 40 && document.documentElement.scrollWidth <= innerWidth + 1; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!card) problems.push(tag + ': #/q/geo does not name the engine its picture runs on with its card and its code, under Where it lives (or scrolls sideways)');
    S.at = '#/q/perfect?note=';
    await page.goto(base + 'index.html#/q/perfect?note=' + note.id);
    const traced = await page.waitForFunction(([id, part]) => { if (location.hash.split('?')[0] !== '#/q/perfect') location.hash = '#/q/perfect?note=' + id;
      const r = document.querySelector('#qcard [data-qmread] [data-mctrace="on"]');
      return !!r && r.dataset.mcpart === part && !!r.querySelector('li.own code') && r.querySelector('li.own code').textContent === part; }, [note.id, part], { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!traced) problems.push(tag + ': a mark read on the living map does not name the part its entry is evidence about, by its id');
    await page.close();
  }
  /* Machines that build machines (#865): its card opens whole on a desktop at night and a phone by day, drawn again in
     the other palette, no sideways scrolling and no two words on its picture running into each other; copied with a
     mistake in fifty parts and no test, the sixtieth generation is poorer than the person's design; with a test among
     eight copies, richer */
  for (const [w, h, scheme] of [[1280, 900, 'dark'], [390, 844, 'light']]) {
    const tag = 'qcard self ' + w, sp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    sp.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR|WebGL|GPU/.test(m.text())) problems.push(tag + ': console: ' + m.text()); });
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    S.at = '#/q/self';
    await sp.goto(base + 'index.html#/q/self');
    const whole = await sp.waitForFunction(() => { if (location.hash !== '#/q/self') location.hash = '#/q/self';
      const c = window.__qcard, el = document.getElementById('qcard');
      return !!c && c.state().q === 'self' && c.state().drawn && c.state().frames > 0 && !el.hidden && el.querySelectorAll('h1').length === 1 && el.querySelectorAll('[data-qcreads] .qc-read').length === 3 &&
        el.querySelectorAll('.qc-why .qc-cols > div').length === 3 && !!el.querySelector('.qc-open i') && !!el.querySelector('[data-qcsrc]').textContent.trim() && el.querySelectorAll('.qc-lbl').length > 6; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!whole) { problems.push(tag + ': #/q/self does not open its card whole'); await sp.close(); continue; }
    const bad = await sp.evaluate(() => { const el = document.getElementById('qcard'), out = [];
      if (document.documentElement.scrollWidth > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1) out.push('scrolls sideways');
      if (/\bqc\.|undefined|NaN/.test(el.textContent)) out.push('a word or a number is missing');
      const L = [...el.querySelectorAll('.qc-lbl')].map(e => ({ t: e.textContent, r: e.getBoundingClientRect() }));
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].r, b = L[j].r; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push('"' + L[i].t + '" runs into "' + L[j].t + '"'); }
      return out; });
    bad.forEach(b => problems.push(tag + ': #/q/self ' + b));
    const other = scheme === 'dark' ? 'light' : 'dark';
    await sp.waitForFunction(other => { const c = window.__qcard.state(); if (document.documentElement.dataset.theme !== other) { window.__selfF = c.frames; document.documentElement.dataset.theme = other; } return c.frames > window.__selfF; }, other, { timeout: 10000 })
      .catch(() => problems.push(tag + ': #/q/self is not drawn again in the ' + other));
    /* the first read: the sixtieth generation's jobs, bad when poorer than the person's design, good when richer */
    const poorer = await sp.waitForFunction(() => { window.__qcard.set(3 / 9, 0); const b = document.querySelector('#qcard [data-qcreads] .qc-read b'); return !!b && b.classList.contains('bad'); }, null, { timeout: 10000 }).then(() => true, () => false);
    const richer = await sp.waitForFunction(() => { window.__qcard.set(3 / 9, 3 / 4); const b = document.querySelector('#qcard [data-qcreads] .qc-read b'); return !!b && b.classList.contains('good'); }, null, { timeout: 10000 }).then(() => true, () => false);
    if (!poorer || !richer) problems.push(tag + ': on Machines that build machines, copies with no test do not grow poorer, or a test among eight does not make them richer');
    await sp.close();
  }
}
