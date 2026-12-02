/* the blueprint (#/blueprint, src/v2/blueprint.js), the first page before Hold: nothing 3D is drawn there. One wheel, a chip's life round it and
   its scale inward, with every station on it leading to its view; six chapters, each repainting the wheel as it is
   read (the world's two ends, four walls each with its question and source, ten ways past them, people and AI, open
   work); the first page in four languages, and the island and the brand lead out and back */
import { S } from './shared.mjs';

export const about = 'the blueprint (#/blueprint): the wheel of stations, six chapters repainting it, a wall with its question and source, people and AI, four languages, the island one tap away, desktop and phone';

export default async function run() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 800, 'dark'], [390, 844, 'light']]) {
    const tag = 'blueprint ' + w, hp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    hp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    hp.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR|WebGL|GPU/.test(m.text())) problems.push(tag + ': console: ' + m.text()); });
    await hp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await hp.goto(base + 'index.html#/blueprint');
    await hp.waitForFunction(() => !document.getElementById('blueprint').hidden && document.querySelectorAll('#blueprint .bp-wheel .bp-st[href^="#/"]').length >= 30 && document.querySelectorAll('#blueprint .bp-ch').length === 6, null, { timeout: 20000 }).catch(() => problems.push(tag + ': the first page is not the blueprint, with its wheel of stations and six chapters'));
    if (await hp.evaluate(() => !document.getElementById('mapCanvas').hidden)) problems.push(tag + ': the island is drawn behind the blueprint');
    if (!(await hp.evaluate(() => [...document.querySelectorAll('#blueprint .bp-stagename')].map(e => e.textContent).join() === 'Open,Design,Make,Test,Ship,Use'))) problems.push(tag + ': the wheel does not name the six stages of a chip\'s life');
    /* the scale's names (the rings) clear of every station's name and dot, where the names are shown */
    if (w > 800) {
      const hits = () => {
        const box = el => el.getBoundingClientRect(), over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
        const st = [...document.querySelectorAll('#blueprint .bp-stname, #blueprint .bp-dot')];
        return [...document.querySelectorAll('#blueprint .bp-ringname')].flatMap(r => st.filter(s => over(box(r), box(s))).map(s => r.textContent + ' / ' + (s.textContent || s.closest('[data-st]').dataset.st)));
      };
      await hp.waitForFunction(hits => !new Function('return (' + hits + ')()')().length, hits.toString(), { timeout: 10000 })
        .catch(async () => problems.push(tag + ': the scale\'s names run into the stations\' names: ' + (await hp.evaluate(hits)).join(', ')));
    }
    /* a stage picked: its sector lit, and a card with the stations in it */
    await hp.waitForFunction(() => { const b = document.querySelector('#blueprint [data-stagepick="make"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return document.querySelectorAll('#blueprint [data-card] .bp-cardlinks a[href^="#/"]').length >= 4; }, null, { timeout: 10000 }).catch(() => problems.push(tag + ': a stage picked shows no card with its stations'));
    /* each chapter, read, repaints the wheel */
    const chapter = async (id, what) => hp.waitForFunction(id => { const c = document.querySelector('#blueprint .bp-ch[data-ch="' + id + '"]'); if (c) c.scrollIntoView({ block: 'center' }); return document.querySelector('#blueprint .bp').dataset.mode === id; }, id, { timeout: 10000 }).catch(() => problems.push(tag + ': reading ' + what + ' does not change the wheel'));
    await chapter('world', 'the world it takes');
    await hp.waitForFunction(() => { const b = document.querySelector('#blueprint button[data-side="open"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return document.querySelector('#blueprint .bp').dataset.side === 'open'; }, null, { timeout: 10000 }).catch(() => problems.push(tag + ': the open end cannot be shown'));
    await chapter('walls', 'the walls');
    await hp.waitForFunction(() => { const b = document.querySelector('#blueprint [data-wallpick="memory"]'); if (b && !document.querySelector('#blueprint [data-card] .bp-q')) b.click(); const c = document.querySelector('#blueprint [data-card]'); return !!c && !c.hidden && !!c.querySelector('.bp-q') && /3,500/.test(c.textContent); }, null, { timeout: 10000 }).catch(() => problems.push(tag + ': a wall shows no card with its question'));
    await hp.waitForFunction(() => /^Source:/.test((document.querySelector('#blueprint [data-card] [data-src]') || {}).textContent || '') && !!document.querySelector('#blueprint [data-card] [data-src] a[href^="http"]'), null, { timeout: 10000 }).catch(() => problems.push(tag + ': a wall\'s figure shows no source'));
    await chapter('next', 'what comes next');
    await hp.waitForFunction(() => { const b = document.querySelector('#blueprint [data-nextpick="cim"]'); if (b && !/Attacks/.test((document.querySelector('#blueprint [data-card]') || {}).textContent || '')) b.click(); return /Attacks: The memory wall/.test((document.querySelector('#blueprint [data-card]') || {}).textContent || ''); }, null, { timeout: 10000 }).catch(() => problems.push(tag + ': a way past the walls does not say which wall it attacks'));
    await chapter('people', 'people and AI');
    { const n0 = await hp.textContent('#blueprint [data-stepnote]').catch(() => '');
      await hp.waitForFunction(n0 => { const r = document.querySelector('#blueprint [data-step]'); if (r && r.value !== '2') { r.value = '2'; r.dispatchEvent(new Event('input', { bubbles: true })); } const n = document.querySelector('#blueprint [data-stepnote]'); return !!n && n.textContent !== n0 && /not a forecast/.test(n.textContent); }, n0, { timeout: 10000 }).catch(() => problems.push(tag + ': moving the AI share does not change what people and AI each do')); }
    await chapter('you', 'your move');
    const side = await hp.evaluate(() => { const p = document.getElementById('blueprint'); return p.scrollWidth - p.clientWidth; });
    if (side > 1) problems.push(tag + ': the blueprint scrolls sideways by ' + side + ' px');
    /* the first page in another language: its words, the bar's stages, and a way back */
    await hp.goto(base + 'index.html?lang=zh#/blueprint');
    await hp.waitForFunction(() => document.documentElement.lang === 'zh' && /蓝图/.test((document.querySelector('#blueprint .bp-hero h1') || {}).textContent || '') && [...document.querySelectorAll('#blueprint .bp-stagename')].some(e => e.textContent === '设计'), null, { timeout: 20000 }).catch(() => problems.push(tag + ': the first page does not show in Chinese'));
    await hp.click('#langbtn').then(() => hp.click('#langmenu [data-lang="en"]')).catch(() => problems.push(tag + ': the bar offers no way back to English'));
    await hp.waitForFunction(() => document.documentElement.lang === 'en' && /blueprint/.test((document.querySelector('#blueprint .bp-hero h1') || {}).textContent || ''), null, { timeout: 20000 }).catch(() => problems.push(tag + ': the first page does not come back to English'));
    /* the island is one tap away, the brand comes back, a station on the wheel leads into its view */
    await hp.click('#blueprint .bp-hero a[href="#/island"]').catch(() => problems.push(tag + ': the blueprint offers no way to the island'));
    await hp.waitForFunction(() => location.hash === '#/island' && document.getElementById('blueprint').hidden && !document.getElementById('mapCanvas').hidden, null, { timeout: 30000 }).catch(() => problems.push(tag + ': the island does not open from the blueprint'));
    await hp.evaluate(() => { location.hash = '#/blueprint'; });
    await hp.waitForFunction(() => !document.getElementById('blueprint').hidden && document.getElementById('mapCanvas').hidden, null, { timeout: 15000 }).catch(() => problems.push(tag + ': the blueprint does not open again from the island'));
    await hp.waitForFunction(() => { const a = document.querySelector('#blueprint .bp-st[data-st="print"]'); if (a && location.hash !== '#/line/print') a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return location.hash === '#/line/print' && document.getElementById('blueprint').hidden; }, null, { timeout: 20000 }).catch(() => problems.push(tag + ': a station on the wheel does not lead into its view'));
    await hp.close();
  }

  /* the phone's blueprint: the wheel's words 11 px or larger, every station listed by stage with the dot's own link, no sideways scroll */
  for (const scheme of ['light', 'dark']) {
    const tag = 'blueprint phone list ' + scheme, pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, colorScheme: scheme, reducedMotion: 'reduce' });
    pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await pp.goto(base + 'index.html#/blueprint');
    const read = () => { const m = document.querySelectorAll('#blueprint .bp-wheel text'), small = [...m].filter(e => e.getBoundingClientRect().width && getComputedStyle(e).display !== 'none' && parseFloat(getComputedStyle(e).fontSize) * e.ownerSVGElement.getScreenCTM().a < 11).map(e => e.textContent);
      const dots = [...document.querySelectorAll('#blueprint .bp-wheel .bp-st')], list = [...document.querySelectorAll('#blueprint .bp-places a[data-place]')];
      return { small, dots: dots.length, same: dots.length > 0 && dots.every(d => list.some(a => a.dataset.place === d.dataset.st && a.getAttribute('href') === d.getAttribute('href') && a.getBoundingClientRect().height >= 44)), stages: document.querySelectorAll('#blueprint .bp-places .bp-pl').length, wheelText: m.length };
    };
    await pp.waitForFunction(r => { const x = new Function('return (' + r + ')()')(); return x.dots >= 30 && x.stages === 6 && x.same && !x.small.length && x.wheelText > 0; }, read.toString(), { timeout: 20000 })
      .catch(async () => problems.push(tag + ': ' + JSON.stringify(await pp.evaluate(read))));
    const side = await pp.evaluate(() => { const b = document.getElementById('blueprint'); return b.scrollWidth - b.clientWidth; });
    if (side > 1) problems.push(tag + ': the blueprint scrolls sideways by ' + side + ' px');
    await pp.waitForFunction(() => { const a = document.querySelector('#blueprint .bp-places a[data-place="print"]'); if (a && location.hash !== '#/line/print') a.click(); return location.hash === '#/line/print'; }, null, { timeout: 20000 })
      .catch(() => problems.push(tag + ': a station in the list does not lead into its view'));
    await pp.close();
  }
}
