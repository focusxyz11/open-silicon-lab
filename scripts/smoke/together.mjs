import { S } from './shared.mjs';

export const about = 'parts acting together (docs/TOGETHER.md): the dive\'s doors at the block, gate, switch and chip, the Ensemble view at every level with its fan of 100 histories, the challenge played to a credited win at the chip, the machine, the mind and the world, the level strip on it, and the phone';

/* parts acting together, a section of its own since 8 December 2026 (the owner's `together` CI group): its checks
   moved here from ways.mjs, unchanged but for their tags */
export default async function run() {
  const { browser, browser3d, base, problems } = S;
  /* parts acting together (#849, docs/TOGETHER.md): the door from the dive at the block, the Ensemble view's two levels
     in one language (the parts, a fan of a hundred histories that fills, how often with its range), a dial that runs
     the fan again, and the way back to the dive at the same level */
  S.at = 'together'; { const tag = 'together', tp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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

  /* the grid's rows for the block and the atom reach parts acting together (#1020): on the dive's block the strip shows
     Ensemble reachable, a tap there opens #/together/block; from Your stack's block, ] steps over the open Exact to it */
  S.at = 'together strip from the dive'; { const tag = 'together strip from the dive', gp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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

  /* parts acting together at the gate (#1021): the door from the dive's gate, a ring of cells drawn as rows over time
     with the rule at work, a fan of a hundred histories with how often and its range, and the challenge: the plain local
     vote never agrees; the rule that leans by value does, and is credited */
  S.at = 'together gate'; { const tag = 'together gate', gp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together switch'; { const tag = 'together switch', sp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together strip'; { const tag = 'together strip', sp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together chip'; { const tag = 'together chip', cp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together machine'; { const tag = 'together machine', mp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together phone'; { const tag = 'together phone', pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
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
  S.at = 'together mind'; { const tag = 'together mind', np = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together world'; { const tag = 'together world', wp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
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
  S.at = 'together above phone'; { const tag = 'together above phone', pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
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
}
