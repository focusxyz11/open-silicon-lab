/* The studio (#/studio/<level>, src/v2/studio/, #506): your chip as designed, one die in dashed outline, zoomed die →
   block → cells → one cell with no cut. Its checks: it opens on the die from the record (the lab's example design on the
   bench), the island not drawn behind it; the rail and the address say the level; ↓ and a tap on the rail go in,
   continuously (the camera passes between the levels, never jumping); ↑ comes out; along (→) leads to the same level as
   made; an old address of the room walked through opens the die at its corner's level; a design that does not do its
   job is said on the die; Arrange sets the recipe in your stack and the hot spot follows (#507); the block scrambled turns
   late, settled is on time, every state finds the planted bug (#508); the masks and the rules (#509); an agent's
   proposal taken only by you (#510); your wafer on the line carries your design (#511); no sideways scroll. Desktop at night, phone by day */
import { S } from './shared.mjs';

export const about = 'The studio (#/studio): your chip as designed from the record, the die zoomed to block, gate and switch with no cut, the rail and the address, along to the same level as made, the room\'s old addresses, a broken design, desktop and phone';

export default async function run() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'studio ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR|WebGL|GPU/.test(m.text())) problems.push(tag + ': console: ' + m.text()); });
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/studio');
    const opened = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas'), u = document.getElementById('studioui');
      return !!c && !c.hidden && !u.hidden && c.dataset.level === 'chip' && !c.dataset.flying && !!document.querySelector('#studioLabels .sdl.title') && u.dataset.broken === ''; }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!opened) { problems.push(tag + ': #/studio does not open the die as designed'); await page.close(); continue; }
    if (await page.evaluate(() => !document.getElementById('mapCanvas').hidden)) problems.push(tag + ': the island is drawn behind the studio');
    /* the masks (#509): the record's, beside the die on their road to Print, with a shared shuttle; on a phone, beyond
       the edge of the view, their road an arrow at the edge (#602) */
    /* the questions' marks on the die (#514): Geometry by the hot spot, at most three */
    if (!(await page.waitForFunction(() => { const m = [...document.querySelectorAll('#studioui .mark3')]; return m.length >= 1 && m.length <= 3 && m.some(x => x.dataset.lens === 'geo' && x.dataset.mword === 'hottest' && !x.hidden); }, null, { timeout: 20000 }).then(() => true, () => false))) problems.push(tag + ': the die does not carry Geometry by its hot spot');
    /* polled: on CI's software renderer the labels beside the die come a few frames after it opens (#623); on CI the web
       fonts load, wider than the fallback: the words under the die keep to its column, so the shuttle is never pushed
       down under the strip (#631) */
    if (w > 700 && !(await page.waitForFunction(() => { const m = document.querySelector('#studioLabels [data-part="masks"]'); return !!m && !!m.querySelector('.fid') && !!document.querySelector('#studioLabels [data-part="toprint"]') && !!document.querySelector('#studioLabels [data-part="shuttle"] .fid'); }, null, { timeout: 20000, polling: 500 }).then(() => true, () => false)))
      problems.push(tag + ': the masks, their road to Print and the shared shuttle are not beside the die, marked');
    /* on a phone (#602): the masks beyond the edge are an arrow named where it leads; no word on the picture past the
       screen's edge; every choice of the chooser inside its strip; no question's mark over a word (the words' own
       rectangles, measured as text, against the round mark) */
    if (w < 700 && !(await page.waitForFunction(() => {
      const R = e => e.getBoundingClientRect(), T = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
      const ls = [...document.querySelectorAll('#studioLabels .sdl')], s = document.querySelector('#studioui .sdctl'), ch = [...document.querySelectorAll('#studioui .sdctl .sdopts .chipb')];
      if (!document.querySelector('#studioLabels [data-part="toprint"]') || !s || ch.length < 8 || ls.some(e => R(e).left < 0 || R(e).right > innerWidth)) return false;
      const S = R(s); if (ch.some(e => R(e).left < S.left || R(e).right > S.right || R(e).bottom > S.bottom)) return false;
      const words = [...ls, ...ch, ...document.querySelectorAll('#studioui .sdctl .kicker, #studioui .sdctl .sdask')].map(T).filter(r => r.width > 0);
      return [...document.querySelectorAll('#studioui .mark3:not([hidden])')].every(m => { const q = R(m), cx = (q.left + q.right) / 2, cy = (q.top + q.bottom) / 2, rr = q.width / 2 - 2;
        return !words.some(r => Math.hypot(Math.max(r.left - cx, 0, cx - r.right), Math.max(r.top - cy, 0, cy - r.bottom)) < rr); }); }, null, { timeout: 20000, polling: 500 }).then(() => true, () => false)))
      problems.push(tag + ': on a phone a word of the studio stands past the screen\'s edge, a choice is hidden, or a mark lies over a word');
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the studio scrolls sideways');
    if (!(await page.evaluate(() => { const r = document.querySelector('#studioui .rail2 [aria-current]'); return document.querySelectorAll('#studioui .rail2 [data-rail]').length === 4 && (!r || r.dataset.rail === 'chip'); })))
      problems.push(tag + ': the rail does not hold the four levels as designed, the chip lit');
    /* Arrange (#507): at the chip, the recipe's shape and where it computes; stacked, the hot spot climbs (its figure
       red, with its mark), and the stack keeps the recipe */
    const arranged = await page.waitForFunction(() => { const b = document.querySelector('#studioui .sdctl [data-opt="stack"]'), u = document.getElementById('studioui');
      if (b && !u.dataset.recipe.endsWith('/stack')) b.click();
      const hot = document.querySelector('#studioLabels .sdl.figure[data-part="hottest"]'), k = JSON.parse(localStorage.getItem('osl-stack') || 'null');
      return u.dataset.recipe.endsWith('/stack') && !!hot && hot.classList.contains('bad') && !!hot.querySelector('.fid') && !!k && k.A.g.shape === 'stack'; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!arranged) problems.push(tag + ': Arrange does not set the shape in your stack, or stacking does not heat the die with its marked figure');
    /* the arrangement in the address (#681): Arrange writes version; a link reopens it, drawn but not kept until you keep it */
    const vsHash = await page.evaluate(() => location.hash);
    if (!/^#\/studio\/chip\?version=.*stack/.test(vsHash)) problems.push(tag + ': Arrange does not write the arrangement (version) into the studio\'s address');
    else {
      const vsPage = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
      vsPage.on('pageerror', e => problems.push(tag + ': ' + e.message));
      await vsPage.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await vsPage.goto(base + 'index.html' + vsHash);
      const vsShown = await vsPage.waitForFunction(() => { const u = document.getElementById('studioui'), k = JSON.parse(localStorage.getItem('osl-stack') || 'null');
        return !!u && !u.hidden && !!u.dataset.recipe && u.dataset.recipe.endsWith('/stack') && !!document.querySelector('#studioui [data-linkkeep="1"]') && (!k || k.A.g.shape !== 'stack'); }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
      if (!vsShown) problems.push(tag + ': a studio link with a version does not draw its arrangement, say it is not yours yet and leave your stack alone');
      else {
        const vsKept = await vsPage.waitForFunction(() => { const b = document.querySelector('#studioui [data-linkkeep="1"]'); if (b) b.click(); const k = JSON.parse(localStorage.getItem('osl-stack') || 'null');
          return !document.querySelector('#studioui [data-linkkeep]') && !!k && k.A.g.shape === 'stack' && /version=/.test(location.hash); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
        if (!vsKept) problems.push(tag + ': keeping a link\'s arrangement does not put it in your stack and keep it in the address');
      }
      await vsPage.close();
    }
    const back = await page.waitForFunction(() => { const b = document.querySelector('#studioui .sdctl [data-opt="few"]'), u = document.getElementById('studioui'); if (b && !u.dataset.recipe.endsWith('/few')) b.click();
      const hot = document.querySelector('#studioLabels .sdl.figure[data-part="hottest"]'); return u.dataset.recipe.endsWith('/few') && !!hot && !hot.classList.contains('bad'); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!back) problems.push(tag + ': Arrange does not go back to today\'s few big cores, cool again');
    /* in, continuously: ↓ flies to the block, the camera passing between the levels; the address follows */
    await page.evaluate(() => { window.posSeen = []; const c = document.getElementById('studioCanvas'); new MutationObserver(() => window.posSeen.push(+c.dataset.pos)).observe(c, { attributes: true, attributeFilter: ['data-pos'] }); });
    const inBlock = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas');
      if (c.dataset.level === 'chip' && !c.dataset.flying) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      return c.dataset.level === 'block' && !c.dataset.flying && location.hash === '#/studio/block'; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!inBlock) problems.push(tag + ': ↓ does not go in from the die to the block');
    else if (!(await page.evaluate(() => window.posSeen.some(p => p > 0.05 && p < 0.95)))) problems.push(tag + ': the die is entered with a cut, not a flight (' + (await page.evaluate(() => window.posSeen.join(' '))) + ')');
    /* your block (#508): scrambled, the wire grows and the longest path turns late; let to settle, it comes back on time;
       a few random tests miss the bug planted in a corner, every state finds it */
    const blockOk = await page.waitForFunction(() => { const u = document.getElementById('studioui').dataset, b = document.querySelector('#studioui .sdctl [data-place="scramble"]');
      if (b && !u.late) b.click(); const p = document.querySelector('#studioLabels [data-part="path"]');
      return u.late === '1' && !!p && p.classList.contains('bad') && !!p.querySelector('.fid'); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!blockOk) problems.push(tag + ': scrambling your block does not make its longest path late, marked');
    const settledOk = await page.waitForFunction(() => { const u = document.getElementById('studioui').dataset, b = document.querySelector('#studioui .sdctl [data-place="settle"]');
      if (b && !b.disabled && !u.settled) b.click(); return !!u.settled && u.late === '' && +u.wire === +u.settled; }, null, { timeout: 30000, polling: 1000 }).then(() => true, () => false);
    if (!settledOk) problems.push(tag + ': letting your block settle does not bring it back on time');
    const covered = await page.waitForFunction(() => { const u = document.getElementById('studioui').dataset, b = document.querySelector('#studioui .sdctl [data-tests="all"]');
      if (b && u.tested !== '64') b.click(); return u.tested === '64' && u.found === '1' && !!document.querySelector('#studioLabels [data-part="found"].bad'); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!covered) problems.push(tag + ': testing every state does not find the bug planted in a corner');
    await page.evaluate(() => { const b = document.querySelector('#studioui .sdctl [data-place="hand"]'); if (b) b.click(); });
    /* an agent (#510): asked, it proposes a settled placement beside yours; the wire changes only when it is taken */
    const agent = await page.waitForFunction(() => { const u = document.getElementById('studioui').dataset, a = document.querySelector('#studioui .sdctl [data-agent="place"]');
      if (a && u.proposal !== 'place') { window.wireBefore = u.wire; a.click(); }
      return u.proposal === 'place' && !!document.querySelector('#studioui .sdagent [data-take="1"]') && u.wire === window.wireBefore; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!agent) problems.push(tag + ': asking an agent does not propose a placement, or changes the block before it is taken');
    const taken = await page.waitForFunction(() => { const u = document.getElementById('studioui').dataset, k = document.querySelector('#studioui .sdagent [data-take="1"]'); if (k) k.click();
      return u.proposal === '' && +u.wire < +window.wireBefore; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!taken) problems.push(tag + ': taking the agent\'s placement does not shorten the wire');
    await page.evaluate(() => { const b = document.querySelector('#studioui .sdctl [data-place="hand"]'); if (b) b.click(); });
    /* the rail takes you to any level: the switch, one cell close, with its words */
    const atSwitch = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas'), b = document.querySelector('#studioui .rail2 [data-rail="switch"]');
      if (c.dataset.level !== 'switch' && !c.dataset.flying && b) b.click();
      return c.dataset.level === 'switch' && !c.dataset.flying && location.hash === '#/studio/switch' && [...document.querySelectorAll('#studioLabels .sdl')].some(l => l.dataset.part.startsWith('cell:')); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!atSwitch) problems.push(tag + ': the rail does not take you to the switch, one cell close and named');
    /* ↑ comes out to the gate */
    const atGate = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas');
      if (c.dataset.level === 'switch' && !c.dataset.flying) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      return c.dataset.level === 'gate' && !c.dataset.flying; }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!atGate) problems.push(tag + ': ↑ does not come out from the switch to the gate');
    /* the design rules (#509): one figure with its mark, and a cell whose wiring breaks one marked red */
    if (!(await page.evaluate(() => { const r = document.querySelector('#studioLabels [data-part="rules"]'); return !!r && !!r.querySelector('.fid'); }))) problems.push(tag + ': at the gate, the design rules are not counted with their mark');
    /* along: → leads to the gate as made */
    const made = await page.waitForFunction(() => { if (location.hash.startsWith('#/studio')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      return location.hash === '#/chip/2/build'; }, null, { timeout: 30000, polling: 1000 }).then(() => true, () => false);
    if (!made) problems.push(tag + ': along from the gate as designed does not lead to the gate as made (' + (await page.evaluate(() => location.hash)) + ')');
    /* the room walked through before: its old addresses open the die at the level of their corner (layout: the block) */
    const old = await page.waitForFunction(() => { if (!location.hash.startsWith('#/studio')) location.hash = '#/place/studio/5'; const c = document.getElementById('studioCanvas');
      return location.hash === '#/studio/block' && !c.hidden && c.dataset.level === 'block' && !c.dataset.flying; }, null, { timeout: 30000, polling: 1000 }).then(() => true, () => false);
    if (!old) problems.push(tag + ': an old address of the room does not open the die at its corner\'s level');
    await page.close();
  }
  /* the line (#511): your wafer at every station is your design in its state after that step, from the record */
  { const tag = 'studio: your design on the line'; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    for (const st of ['print', 'etch', 'test']) {
      await page.goto(base + 'index.html#/line/' + st);
      const drawn = await page.waitForFunction(s => (document.getElementById('diveui').dataset.made || '').split(' ').some(x => x.startsWith(s + '=' + s)), st, { timeout: 90000, polling: 1000 }).then(() => true, () => false);
      if (!drawn) problems.push(tag + ': at ' + st + ' your wafer does not carry your design in its state after that step');
    }
    await page.close(); }
  /* inside a station (#512): the machine at work and your wafer with the step's figure from the record; in, one camera, to
     your die and a switch, a cut through it at the switch; → at the switch lands on the next station's switch */
  { const tag = 'studio: inside a station'; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/fab/etch');
    const opened = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas'), u = document.getElementById('studioui');
      return !u.hidden && u.dataset.fab === 'etch' && c.dataset.level === 'station' && !!document.querySelector('#studioLabels [data-part="machine"]') && !!document.querySelector('#studioLabels [data-part="figure"] .fid'); }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!opened) problems.push(tag + ': #/fab/etch does not open the etcher at work and your wafer with its marked figure');
    /* the marks (#514): Perfect fails by the etcher's figure, one mark, never a list */
    if (!(await page.waitForFunction(() => { const m = [...document.querySelectorAll('#studioui .mark3')]; return m.length === 1 && m[0].dataset.lens === 'perfect' && !m[0].hidden; }, null, { timeout: 20000 }).then(() => true, () => false))) problems.push(tag + ': the etcher does not carry Perfect fails by its figure');
    await page.evaluate(() => { window.posSeen = []; const c = document.getElementById('studioCanvas'); new MutationObserver(() => window.posSeen.push(+c.dataset.pos)).observe(c, { attributes: true, attributeFilter: ['data-pos'] }); });
    const down = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas'), b = document.querySelector('#studioui .rail2 [data-rail="switch"]');
      if (c.dataset.level !== 'switch' && !c.dataset.flying && b) b.click();
      return c.dataset.level === 'switch' && !c.dataset.flying && location.hash === '#/fab/etch/switch' && !!document.querySelector('#studioLabels [data-part="section"]'); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!down) problems.push(tag + ': the camera does not reach the switch inside the station, with a cut through it');
    else if (!(await page.evaluate(() => window.posSeen.some(p => p > 0.2 && p < 3.8)))) problems.push(tag + ': the switch is reached with a cut, not one camera');
    const along = await page.waitForFunction(() => { if (location.hash === '#/fab/etch/switch') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const c = document.getElementById('studioCanvas'); return location.hash === '#/fab/implant/switch' && c.dataset.level === 'switch' && document.getElementById('studioui').dataset.fab === 'implant'; }, null, { timeout: 30000, polling: 1000 }).then(() => true, () => false);
    if (!along) problems.push(tag + ': → at the etcher\'s switch does not land on the implanter\'s switch');
    /* the line's care at Print (#513): hurried, the copies spread wider; the stack keeps the care */
    await page.goto(base + 'index.html#/fab/print');
    const cared = await page.waitForFunction(() => { const u = document.getElementById('studioui'), b = document.querySelector('#studioui .sdctl [data-careset="0"]');
      if (b && u.dataset.care !== '0') b.click(); const f = document.querySelector('#studioLabels [data-part="figure"]'), k = JSON.parse(localStorage.getItem('osl-stack') || 'null');
      return u.dataset.fab === 'print' && u.dataset.care === '0' && !!f && /×1\.29/.test(f.textContent) && !!k && k.F.care === 0; }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
    if (!cared) problems.push(tag + ': setting the dose at Print does not keep the care in your stack and spread the copies');
    await page.close(); }
  /* a design that does not do its job: the die says so, and the line will not make it */
  { const tag = 'studio: a broken design'; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.setItem('osl-world-v1', JSON.stringify({ bench: { p: 'half', code: 'nonsense =' } })); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/studio/block');
    const said = await page.waitForFunction(() => { const u = document.getElementById('studioui'), c = document.getElementById('studioCanvas');
      return !u.hidden && u.dataset.broken === 'design' && c.dataset.level === 'block' && !!document.querySelector('#studioLabels .sdl.bad'); }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!said) problems.push(tag + ': a design that does not do its job is not said on the die');
    await page.close(); }
  /* Package (#500): the package cut open over your one die, its figures from the record; coolant in the silicon kept in
     your stack lets a stacked machine run faster, and a finer pitch raises the links between tiers */
  { const tag = 'studio: the package'; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/fab/pkg');
    const opened = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas'), u = document.getElementById('studioui');
      return !u.hidden && u.dataset.fab === 'pkg' && c.dataset.level === 'station' && !!document.querySelector('#studioLabels [data-part="machine"]') && !!document.querySelector('#studioLabels [data-part="shed"] .fid') && !!document.querySelector('#studioui .sdctl [data-pack="sink"]'); }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!opened) problems.push(tag + ': #/fab/pkg does not open the package with its marked figures and its settings');
    /* the stacked shape, set in the studio's Arrange and kept in your stack, then the cooling set at Package */
    await page.evaluate(async () => { const k = await import('./src/v2/stack/keep.js'); k.keepGene(localStorage, 'shape', 'stack'); k.keepGene(localStorage, 'where', 'near'); k.keepFine(localStorage, 'sink', 'plate'); k.keepFine(localStorage, 'pitch', 9); });
    await page.reload();
    const slow = await page.waitForFunction(() => { const u = document.getElementById('studioui'); return u.dataset.fab === 'pkg' && u.dataset.sink === 'plate' && +u.dataset.pace > 0 && +u.dataset.pace < 1 && !!document.querySelector('#studioLabels [data-part="pace"].bad'); }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
    if (!slow) problems.push(tag + ': a stack under a cold plate does not say it runs below its pace');
    const wet = await page.waitForFunction(() => { const u = document.getElementById('studioui'), b = document.querySelector('#studioui .sdctl [data-pack="sink"][data-opt="silicon"]');
      if (b && u.dataset.sink !== 'silicon') b.click(); const k = JSON.parse(localStorage.getItem('osl-stack') || 'null');
      return u.dataset.sink === 'silicon' && u.dataset.pace === '1.000' && !!k && k.F.sink === 'silicon' && !document.querySelector('#studioLabels [data-part="pace"].bad'); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!wet) problems.push(tag + ': coolant in the silicon is not kept in your stack, or the machine does not run at full pace with it');
    const bumps = await page.waitForFunction(() => { const u = document.getElementById('studioui'), b = document.querySelector('#studioui .sdctl [data-pack="pitch"][data-opt="20"]');
      if (b && u.dataset.pitch !== '20') b.click(); const f = document.querySelector('#studioLabels [data-part="figure"]');
      return u.dataset.pitch === '20' && +u.dataset.pace < 1 && !!f && /2,500/.test(f.textContent); }, null, { timeout: 30000, polling: 500 }).then(() => true, () => false);
    if (!bumps) problems.push(tag + ': microbumps do not cut the links between tiers, or the machine does not wait on them');
    await page.close(); }
  /* the six coolers (#750): each choice of the cooling draws its own picture at Package (the canvas names the cooler it
     drew, and no two pictures are the same), and on a phone the drawing's lowest line (the package, or your die under
     it) stands above the strip of settings, whose band grows by its own height */
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'studio: the six coolers ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/fab/pkg');
    const opened = await page.waitForFunction(() => { const c = document.getElementById('studioCanvas'), u = document.getElementById('studioui');
      return !u.hidden && u.dataset.fab === 'pkg' && c.dataset.level === 'station' && !!c.dataset.cooler && !!document.querySelector('#studioui .sdctl [data-pack="sink"]'); }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!opened) { problems.push(tag + ': #/fab/pkg does not draw its cooling'); await page.close(); continue; }
    const seen = {};
    for (const k of ['plate', 'single', 'twophase', 'direct', 'silicon', 'immerse']) {
      const got = await page.waitForFunction(([k, phone]) => {
        const u = document.getElementById('studioui'), c = document.getElementById('studioCanvas'), b = document.querySelector('#studioui .sdctl [data-pack="sink"][data-opt="' + k + '"]');
        if (b && u.dataset.sink !== k) b.click();
        if (u.dataset.sink !== k || c.dataset.cooler !== k || c.dataset.level !== 'station' || c.dataset.flying || !c.dataset.bottom) return false;
        if (phone) { const st = document.querySelector('#studioui .sdctl').getBoundingClientRect(); if (!(st.height > 0) || c.getBoundingClientRect().top + +c.dataset.bottom > st.top) return false; }
        /* the picture, read small: a fingerprint of its pixels */
        const g = document.createElement('canvas'); g.width = 96; g.height = 64; const x = g.getContext('2d'); x.drawImage(c, 0, 0, 96, 64);
        const d = x.getImageData(0, 0, 96, 64).data; let hsh = 0; for (let i = 0; i < d.length; i += 4) hsh = (hsh * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0;
        return String(hsh);
      }, [k, w < 700], { timeout: 30000, polling: 500 }).then(r => r.jsonValue(), () => null);
      if (!got) { problems.push(tag + ': the cooler ' + k + (w < 700 ? ' is not drawn, or the drawing stands under the strip' : ' is not drawn')); continue; }
      if (Object.values(seen).includes(got)) problems.push(tag + ': the cooler ' + k + ' draws the same picture as ' + Object.keys(seen).find(q => seen[q] === got));
      seen[k] = got;
    }
    await page.close();
  }
  /* the package fills its frame on a desktop (#782): with the card resting at the bottom left, the package's strip stands
     over the card, and the package spans most of the room between the card and the ways along at the right, the drawing
     (the package to your die under it) most of the frame's height, none of it under the strip or the card */
  for (const [w, h] of [[1280, 820], [1024, 768]]) {
    const tag = 'studio: the package fills its frame ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: 'dark', reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/fab/pkg');
    for (const k of ['plate', 'immerse']) {
      const got = await page.waitForFunction(k => {
        const u = document.getElementById('studioui'), c = document.getElementById('studioCanvas'), b = document.querySelector('#studioui .sdctl [data-pack="sink"][data-opt="' + k + '"]');
        if (b && u.dataset.sink !== k) b.click();
        if (u.hidden || u.dataset.sink !== k || c.dataset.cooler !== k || c.dataset.level !== 'station' || c.dataset.flying || !c.dataset.pack || !c.dataset.bottom) return false;
        const st = document.querySelector('#studioui .sdctl'), card = document.querySelector('#studioui > .dockwrap'), along = document.querySelector('#studioui .wobox'), crumbs = document.querySelector('#studioui > .crumbs2');
        if (!st || !card || !along || !crumbs || !st.classList.contains('side')) return false;
        const S = st.getBoundingClientRect(), D = card.getBoundingClientRect(), A = along.getBoundingClientRect(), T = crumbs.getBoundingClientRect(), o = c.getBoundingClientRect();
        const [l, t, r] = c.dataset.pack.split(',').map(Number), q = { left: o.left + l, top: o.top + t, right: o.left + r, bottom: o.top + +c.dataset.bottom };
        const meets = R => q.left < R.right && q.right > R.left && q.top < R.bottom && q.bottom > R.top;
        /* the room right of the card: to the ways along on a desktop (at the foot's right), to the edge below 1100 px */
        const room = (innerWidth >= 1100 ? A.left : innerWidth) - D.right, tall = innerHeight - T.bottom;
        return !meets(S) && !meets(D) && (q.right - q.left) >= 0.7 * room && (q.bottom - q.top) >= 0.5 * tall;
      }, k, { timeout: 30000, polling: 500 }).then(() => true, () => false);
      if (!got) problems.push(tag + ': with ' + k + ' the package does not fill its frame (most of the room right of the card and of its height), or stands under the strip or the card');
    }
    await page.close();
  }
  /* where the numbers come from (#828, src/v2/modelcard.js), under the card's ways (opened on demand): your chip as
     designed names its id and every part below it, with the design engine's card; a station of the line names the
     engine its figures are computed by (Print: the lithography engine), with its card */
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'studio: where the numbers come from ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/studio/chip');
    const chip = await page.waitForFunction(() => { if (!location.hash.startsWith('#/studio/chip')) location.hash = '#/studio/chip';
      const u = document.getElementById('studioui'), d = u && document.querySelector('#studioui [data-mcbox="studio"]'), m = d && d.querySelector('[data-skmade]');
      if (!u || u.hidden || !m || !u.dataset.part) return false;
      const ids = [...m.querySelectorAll('li code')].map(c => c.textContent);
      return m.dataset.skmade === u.dataset.part && ids[0] === u.dataset.part && ids.length >= 2 && !!d.querySelector('[data-skmodel="design"] [data-skin]'); }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
    if (!chip) problems.push(tag + ': the studio does not name your chip\'s id and the parts below it, with the design engine\'s card');
    S.at = '#/fab/print';
    await page.goto(base + 'index.html#/fab/print');
    const fab = await page.waitForFunction(() => { if (!location.hash.startsWith('#/fab/print')) location.hash = '#/fab/print';
      const u = document.getElementById('studioui'), c = u && document.querySelector('#studioui [data-mcbox="fab"] [data-skmodel="litho"]');
      return !!c && u.dataset.engine === 'litho' && u.dataset.fab === 'print' && !!c.querySelector('[data-skin]') && document.documentElement.scrollWidth <= innerWidth + 1; }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
    if (!fab) problems.push(tag + ': Print does not show the card of the engine its figures are computed by (or scrolls sideways)');
    await page.close();
  }
  /* your design at Exact (#879): the verdict a real tool gave, read from the ledger the site loaded (never computed in
     the page), named under your block with the checked mark (the lab's example, the ALU slice, checked by Yosys); and the
     studio's Exact module reads the same ledger for a design sent through it (Claude Fable 5.2's voter) */
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'studio: Exact ' + w; S.at = tag;
    const page = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    page.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); } catch (e) { /* no storage */ } });
    await page.goto(base + 'index.html#/studio/block');
    const named = await page.waitForFunction(() => { if (!location.hash.startsWith('#/studio/block')) location.hash = '#/studio/block';
      const c = document.getElementById('studioCanvas'), l = document.querySelector('#studioLabels [data-part="exact"]'), m = l && l.querySelector('.fid[data-fid="checked"]');
      if (!c || c.hidden || c.dataset.level !== 'block' || c.dataset.flying || !l || !m) return false;
      const r = l.getBoundingClientRect();
      return /Yosys/.test(l.textContent) && m.dataset.fidreal === '2026-12-01-reality-alu' && r.left >= 0 && r.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
    if (!named) problems.push(tag + ': your block does not name its verdict at Exact (Yosys, checked, the ALU slice\'s entry) inside the view');
    const read = await page.evaluate(async () => { const m = await import('./src/v2/studio/exact.js');
      const X = m.exactNow({ drafts: [] }, { p: 'vote', code: 'y = ~(~(a & b) & ~(c & (a | b)));' }), Y = m.exactNow({ drafts: [] }, { p: 'vote', code: 'y = (a & (b | c)) | (b & c);' });
      const box = document.createElement('div'); box.innerHTML = m.exactHtml({ drafts: [] }, { p: 'vote', code: 'y = (a & (b | c)) | (b & c);' });
      return X.state === 'checked' && X.entry && X.entry.tool === 'yosys' && Y.state === 'open' && !!box.querySelector('[data-exact="open"] [data-exsend]'); }).catch(() => false);
    if (!read) problems.push(tag + ': the studio\'s Exact does not read the voter\'s verdict from the loaded ledger, or offers no way to send a new design');
    await page.close();
  }
  /* the dose being printed (#907): with a dose set on Your stack, Print names it, marked as set there, and the care's
     buttons no longer carry a dose that is not the one printed; with none set, each care shows its own */
  { S.at = 'studio print dose'; const tag = 'studio print dose', dp = await browser3d.newPage({ viewport: { width: 1280, height: 800 } });
    dp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await dp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await dp.goto(base + 'index.html#/fab/print');
    await dp.waitForFunction(() => { if (!location.hash.startsWith('#/fab/print')) location.hash = '#/fab/print';
      const b = [...document.querySelectorAll('#studioui .sdctl [data-careset]')];
      return b.length === 3 && b.every(x => /mJ\/cm²/.test(x.textContent)) && !document.querySelector('#studioui [data-doseset]'); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': with no dose set, Print does not label each care with its own dose'));
    await dp.waitForFunction(() => { if (!(JSON.parse(localStorage.getItem('osl-stack') || 'null') || { F: {} }).F.dose && !window.__doseKeep) { window.__doseKeep = 1; import('./src/v2/stack/keep.js').then(K => { K.keepFine(localStorage, 'dose', 80); location.reload(); }); }
      const n = document.querySelector('#studioui [data-doseset]'), b = [...document.querySelectorAll('#studioui .sdctl [data-careset]')];
      return location.hash.startsWith('#/fab/print') && !!n && n.dataset.doseset === '80' && /80 mJ\/cm²/.test(n.textContent) && b.length === 3 && b.every(x => !/mJ\/cm²/.test(x.textContent)); }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': with a dose set on Your stack, Print does not name the dose being printed'));
    await dp.close(); }
  /* the bond (#929): with backside power on Your stack, the wires lead along to the bond, the ninth station, its anneal
     against what the wires bear marked, and the bond to Test; without it, the wires lead to Test and the bond is not
     offered (its address falls back to Print) */
  { S.at = 'studio bond'; const tag = 'studio bond', bp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    bp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await bp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await bp.goto(base + 'index.html#/fab/wires');
    await bp.waitForFunction(() => { if (!location.hash.startsWith('#/fab/wires')) location.hash = '#/fab/wires';
      const u = document.getElementById('studioui'), n = document.querySelector('#studioui [data-key="next"]');
      return !!u && !u.hidden && u.dataset.fab === 'wires' && !!n && /^#\/fab\/test\//.test(n.getAttribute('href')); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': without backside power the wires do not lead along to Test'));
    await bp.waitForFunction(() => { if (!(JSON.parse(localStorage.getItem('osl-stack') || 'null') || { F: {} }).F.power && !window.__bondKeep) { window.__bondKeep = 1; import('./src/v2/stack/keep.js').then(K => { K.keepFine(localStorage, 'power', 'back'); location.hash = '#/fab/wires'; location.reload(); }); }
      const u = document.getElementById('studioui'), n = document.querySelector('#studioui [data-key="next"]');
      if (u && !u.hidden && u.dataset.fab === 'wires' && n && /^#\/fab\/bond\//.test(n.getAttribute('href'))) n.click();
      const f = document.querySelector('#studioLabels [data-part="figure"]');
      return location.hash.startsWith('#/fab/bond') && !!u && u.dataset.fab === 'bond' && !!f && /\d+ °C\D+\d+ °C/.test(f.textContent) && !!f.querySelector('.fid') && !!document.querySelector('#studioLabels [data-part="machine"]'); }, null, { timeout: 90000, polling: 1500 })
      .catch(() => problems.push(tag + ': with backside power the wires do not lead along to the bond, or the bond does not draw its marked anneal'));
    await bp.waitForFunction(() => { const u = document.getElementById('studioui'), n = document.querySelector('#studioui [data-key="next"]');
      if (u && u.dataset.fab === 'bond' && n && /^#\/fab\/test\//.test(n.getAttribute('href'))) n.click();
      return location.hash.startsWith('#/fab/test') && u.dataset.fab === 'test' && !!document.querySelector('#studioui [data-key="back"][href^="#/fab/bond/"]'); }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': the bond does not lead along to Test, or Test does not lead back to it'));
    if (await bp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the bond scrolls sideways');
    /* without backside power again, the bond is not a station of your chip: its address falls back to Print */
    await bp.evaluate(async () => { const K = await import('./src/v2/stack/keep.js'); K.keepFine(localStorage, 'power', 'front'); });
    await bp.goto(base + 'index.html#/fab/bond'); await bp.reload();
    await bp.waitForFunction(() => { const u = document.getElementById('studioui'); return !!u && !u.hidden && u.dataset.fab === 'print' && location.hash.startsWith('#/fab/print'); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': without backside power #/fab/bond does not fall back to Print'));
    await bp.close(); }

  /* the factory at its levels (#895, #/level/fab/<level>/<part>): Principle's loop with its challenge judged by the
     closed form (a hundred layers, half the wafers good); the strip to Engineering keeping the part, the line as stations
     with its wall, a tool more at the bottleneck moving it; Exact saying what it cannot claim; Ensemble drawn too */
  S.at = 'studio fab levels'; { const tag = 'studio fab levels', fp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await fp.goto(base + 'index.html#/level/fab/principle/set');
    await fp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden) return false;
      const set = (k, x) => { const i = v.querySelector('input[data-f5k="' + k + '"]'); if (i && i.value !== x) { i.value = x; i.dispatchEvent(new Event('input', { bubbles: true })); } };
      set('layers', '100'); set('nines', '4');
      return !!v.querySelector('.lvstrip .lvon[data-lv="principle"]') && !!v.querySelector('.lvstrip a[data-lv="ensemble"]') && !!v.querySelector('.lvfig svg path.lvacc') && !!v.querySelector('.lvch.ok'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Principle does not draw the loop\'s closed form with its strip (Ensemble among its levels), or its challenge is not met at a hundred layers of 99.99% steps'));
    await fp.waitForFunction(() => { const a = document.querySelector('#f5v .lvstrip a[data-lv="engineering"]'); if (a && !/\/engineering\//.test(location.hash)) a.click();
      return location.hash === '#/level/fab/engineering/set' && !!document.querySelector('#f5v .lvfig svg path.lvacc') && !!document.querySelector('#f5v [data-f5tool]'); }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': the strip does not move from Principle to Engineering keeping what you set'));
    await fp.evaluate(() => { location.hash = '#/level/fab/engineering/looks'; });
    await fp.waitForFunction(() => { const v = document.getElementById('f5v'), w = v && v.querySelector('.f5station.wall'); if (!w) return false;
      const wall = [...v.querySelectorAll('.lvread dd')].pop().textContent; if (!v.dataset.wall) { v.dataset.wall = wall; const b = v.querySelector('[data-f5tool]'); if (b) b.click(); return false; }
      return wall !== v.dataset.wall || !!v.querySelector('[data-f5reset]'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': Engineering draws no wall at the bottleneck, or a tool added there changes nothing'));
    await fp.evaluate(() => { location.hash = '#/level/fab/exact/model'; });
    await fp.waitForFunction(() => { const v = document.getElementById('f5v'); return !!v && !v.hidden && !!v.querySelector('.f5cannot') && !!v.querySelector('.lvside .fid[data-fid="figures"]') && /ECIA/.test(v.querySelector('.lvfig').textContent); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': Exact does not show its sourced figures, its mark, or what it cannot claim'));
    if (await fp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the factory\'s levels scroll sideways');
    await fp.close(); }

  /* the factory's Engineering die and its Ensemble (#895): what you set at Engineering draws the wafer's dies and the cost
     of a good die, a bigger die costing more; Ensemble counts a plan over many cases, its challenge met by the count
     (three modules started in 2028 in Japan), and the strip back to Engineering keeping the part */
  S.at = 'studio fab ensemble'; { const tag = 'studio fab ensemble', ep = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    ep.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await ep.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await ep.goto(base + 'index.html#/level/fab/engineering/set');
    await ep.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden || !v.querySelector('.f5waf')) return false;
      const cost = () => { const d = [...v.querySelectorAll('.lvread dd')].pop(); return d ? d.textContent : ''; };
      if (!v.dataset.cost) { v.dataset.cost = cost(); const b = v.querySelector('button[data-f5k="die"][data-f5o="4"]'); if (b) b.click(); return false; }
      const b = v.querySelector('button[data-f5k="die"][data-f5o="4"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      return !!b && b.getAttribute('aria-pressed') === 'true' && cost() !== v.dataset.cost && v.querySelectorAll('.lvfig rect.f5lost').length > 0; }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Engineering\'s die draws no wafer, or a bigger die does not change the cost of a good die'));
    await ep.evaluate(() => { location.hash = '#/level/fab/ensemble/set'; });
    await ep.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden || !v.querySelector('.lvstrip .lvon[data-lv="ensemble"]')) return false;
      const set = (k, x) => { const i = v.querySelector('input[data-f5k="' + k + '"]'); if (i && i.value !== x) { i.value = x; i.dispatchEvent(new Event('input', { bubbles: true })); } };
      const r = v.querySelector('button[data-f5k="region"][data-f5o="jp"]'); if (r && r.getAttribute('aria-pressed') !== 'true') { r.click(); return false; }
      set('start', '2028'); set('modules', '3');
      return !!v.querySelector('.lvfig rect.f5ok') && !!v.querySelector('.lvch.ok') && /60,000/.test(v.querySelector('.lvch').textContent) && !!v.querySelector('.lvside .fid[data-fid="idea"]'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Ensemble does not count its cases, or three modules started in 2028 in Japan do not meet its challenge'));
    await ep.waitForFunction(() => { const v = document.getElementById('f5v'), set = (k, x) => { const i = v.querySelector('input[data-f5k="' + k + '"]'); if (i && i.value !== x) { i.value = x; i.dispatchEvent(new Event('input', { bubbles: true })); } };
      set('modules', '5'); return !v.querySelector('.lvch.ok') && !!v.querySelector('.lvfig rect.f5over'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': five modules still meet Ensemble\'s challenge, or no case is over budget'));
    await ep.waitForFunction(() => { const a = document.querySelector('#f5v .lvstrip a[data-lv="engineering"]'); if (a && /\/ensemble\//.test(location.hash)) a.click();
      return location.hash === '#/level/fab/engineering/set'; }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': the strip does not move from Ensemble to Engineering keeping the part'));
    if (await ep.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the factory\'s Ensemble scrolls sideways');
    await ep.close(); }

  /* the factory's Engineering challenge, tools cost something (#1060): a tool past the wall raises the line's tool money
     and leaves the challenge unmet, the verdict naming the binding tool; a DUV line with a deposit tool more beats the
     field's best (today's tools on their best route and load), credited as your best */
  S.at = 'studio fab tools'; { const tag = 'studio fab tools', tp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await tp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await tp.goto(base + 'index.html#/level/fab/engineering/set');
    await tp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden || !v.querySelector('button[data-f5tool-g="etch"]')) return false;
      const money = () => { const d = v.querySelectorAll('.lvread dd')[4]; return d ? parseFloat(d.textContent.replace(/[^\d.]/g, '')) : NaN; };
      if (!v.dataset.money) { v.dataset.money = String(money()); v.querySelector('button[data-f5tool-g="etch"][data-f5d="1"]').click(); return false; }
      const ch = v.querySelector('.lvch');
      if (!(money() > +v.dataset.money)) { const b = v.querySelector('button[data-f5tool-g="etch"][data-f5d="1"]'); if (b && !v.querySelector('[data-f5reset]')) b.click(); return false; }
      return !!ch && !ch.classList.contains('ok') && /binds/.test(ch.textContent) && /Etch 5/.test(v.querySelector('button[data-f5tool-g="etch"][data-f5d="1"]').textContent); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': a tool past the wall does not raise the tools\' money, or the verdict names no binding tool'));
    await tp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const r = v.querySelector('[data-f5reset]'); if (r && !v.dataset.reset) { v.dataset.reset = '1'; r.click(); return false; }
      const duv = v.querySelector('button[data-f5k="print"][data-f5o="duv"]'); if (duv && duv.getAttribute('aria-pressed') !== 'true') { duv.click(); return false; }
      const depo = v.querySelector('button[data-f5tool-g="depo"][data-f5d="1"]'); if (depo && /Deposit 4/.test(depo.textContent)) { depo.click(); return false; }
      const ch = v.querySelector('.lvch'); return !!ch && ch.classList.contains('ok') && /Your best/.test(ch.textContent) && /binds/.test(ch.textContent) && !!v.querySelector('.lvfig line.lvgood'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': a DUV line with a deposit tool more does not beat the field\'s best, or the win is not credited as your best'));
    /* #1118: a second pattern pays its masks and its overlay. The same DUV line on a 5 nm-class chip pays 105 masks more
       than today's line and loses dies to overlay, so it no longer wins; EUV with a scanner, a deposit, an etch and a
       clean tool more, run nine tenths full, does, and is credited as your best for that chip */
    await tp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const ai = v.querySelector('button[data-f5k="product"][data-f5o="ai"]'); if (ai && ai.getAttribute('aria-pressed') !== 'true') { ai.click(); return false; }
      const dd = v.querySelectorAll('.lvread dd'), ch = v.querySelector('.lvch');
      return !!ch && !ch.classList.contains('ok') && dd.length >= 10 && /\+105/.test(dd[7].textContent) && parseFloat(dd[8].textContent) < 90; }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': on a 5 nm-class chip a DUV line does not pay its second pattern\'s masks and overlay, or still wins'));
    await tp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const euv = v.querySelector('button[data-f5k="print"][data-f5o="euv"]'); if (euv && euv.getAttribute('aria-pressed') !== 'true') { euv.click(); return false; }
      for (const [g, k] of [['depo', 5], ['litho', 4], ['etch', 5], ['clean', 3]]) { const b = v.querySelector('button[data-f5tool-g="' + g + '"][data-f5d="1"]'), m = b && b.textContent.match(/(\d+)/);
        if (b && m && +m[1] < k) { b.click(); return false; } }
      const load = v.querySelector('input[data-f5k="load"]'); if (load && Math.abs(+load.value - 0.9) > 1e-9) { load.value = '0.9'; load.dispatchEvent(new Event('input', { bubbles: true })); return false; }
      const ch = v.querySelector('.lvch'); return !!ch && ch.classList.contains('ok') && /Your best/.test(ch.textContent); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': on a 5 nm-class chip an EUV line fitted round its wall does not beat the field\'s best, or the win is not credited'));
    if (await tp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the factory\'s tools scroll sideways');
    await tp.close(); }

  /* #1131: spacers halve the pitch. On a 5 nm-class chip printed with DUV, spacers split the finest layers by SAQP: 160
     masks (+45, against litho-etch's +105), the finest layer drawn as lines round a mandrel, and etch binds; with four
     etch tools more the wall moves to deposition, which then binds */
  S.at = 'studio fab spacers'; { const tag = 'studio fab spacers', sp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/level/fab/engineering/set');
    await sp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden) return false;
      for (const [k, o] of [['product', 'ai'], ['print', 'duv'], ['pattern', 'sa']]) { const b = v.querySelector('button[data-f5k="' + k + '"][data-f5o="' + o + '"]'); if (!b) return false; if (b.getAttribute('aria-pressed') !== 'true') { b.click(); return false; } }
      const dd = v.querySelectorAll('.lvread dd'), ch = v.querySelector('.lvch'), fig = v.querySelector('.lvfig');
      return dd.length >= 11 && /\+45/.test(dd[7].textContent) && /SAQP/.test(dd[9].textContent) && !!fig && /SAQP/.test(fig.textContent) && !!ch && /Etch binds/.test(ch.textContent); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': spacers on a 5 nm-class DUV chip do not split by SAQP with 45 masks more, or etch does not bind'));
    await sp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const b = v.querySelector('button[data-f5tool-g="etch"][data-f5d="1"]'), m = b && b.textContent.match(/(\d+)/); if (b && m && +m[1] < 8) { b.click(); return false; }
      const ch = v.querySelector('.lvch'), dd = v.querySelectorAll('.lvread dd'); return !!ch && /Deposit binds/.test(ch.textContent) && dd.length >= 4 && /Deposit/.test(dd[3].textContent); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': with the etch fitted, the wall does not move to deposition on an SAQP line'));
    await sp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const b = v.querySelector('button[data-f5k="pattern"][data-f5o="le"]'); if (b && b.getAttribute('aria-pressed') !== 'true') { b.click(); return false; }
      const dd = v.querySelectorAll('.lvread dd'); return dd.length >= 11 && /\+105/.test(dd[7].textContent) && /3/.test(dd[9].textContent); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': back on litho-etch, the 5 nm-class DUV chip does not pay three masks a split layer again'));
    if (await sp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the factory\'s spacers scroll sideways');
    await sp.close(); }

  /* a way of making (#1209, #1210): one way held across the factory row's levels and said in the address; Substrate's
     X-rays as a starting point climb past Engineering and stand there (no real line: the frontier), the strip marked by
     the judges; one wafer at a time said in the address; Principle draws a try as a ring; Engineering's challenge leaves
     a new way to the climb and says the tries a year; today's line takes back today's print and lot, the chip kept */
  S.at = 'studio fab way'; { const tag = 'studio fab way', wp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    wp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await wp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await wp.goto(base + 'index.html#/level/fab/principle/set');
    await wp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden) return false;
      const b = v.querySelector('button[data-f5field="substrate"]'); if (b && !/way=ai\.xray\.25/.test(location.hash)) { b.click(); return false; }
      const j = l => v.querySelector('.f5climb li[data-f5j="' + l + '"]');
      return /way=ai\.xray\.25/.test(location.hash) && !!j('engineering') && j('engineering').classList.contains('yes') && j('exact').classList.contains('open') &&
        !!v.querySelector('.lvstrip a[data-lv="engineering"].f5yes') && !!v.querySelector('.lvfig svg path.f5tmake.lvacc'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Substrate\'s way is not held in the address, does not climb past Engineering to stand there, or Principle draws no try ring'));
    await wp.waitForFunction(() => { const v = document.getElementById('f5v'), i = v && v.querySelector('input[data-f5k="lot"]'); if (!i) return false;
      if (i.value !== '1') { i.value = '1'; i.dispatchEvent(new Event('input', { bubbles: true })); }
      return /way=ai\.xray\.1(&|$)/.test(location.hash) && /one at a time/.test(v.querySelector('[data-f5v="lot"]').textContent); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': one wafer at a time is not said in the address'));
    await wp.waitForFunction(() => { const a = document.querySelector('#f5v .lvstrip a[data-lv="engineering"]'); if (a && !/\/engineering\//.test(location.hash)) a.click();
      const ch = document.querySelector('#f5v .lvch');
      return /^#\/level\/fab\/engineering\/set\?way=ai\.xray\.1$/.test(location.hash) && !!ch && !ch.classList.contains('ok') && /climb/.test(ch.textContent) && /tries a year/.test(ch.textContent) &&
        !!document.querySelector('#f5v .f5turn'); }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': the strip does not keep the way at Engineering, or its challenge credits a new way or says no tries a year'));
    await wp.evaluate(() => { location.hash = '#/level/fab/engineering/model'; });
    await wp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const b = v.querySelector('button[data-f5today]'); if (b && /xray/.test(location.hash)) { b.click(); return false; }
      return location.hash === '#/level/fab/engineering/model?way=ai.euv.25' && v.querySelectorAll('.lvfig rect.f5y').length >= 6 && !!v.querySelector('.f5climb li[data-f5j="exact"].yes'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': today\'s line does not take back today\'s print and lot in the address, or Engineering draws no year of tries'));
    if (await wp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the factory\'s way of making scrolls sideways');
    await wp.close(); }

  /* the way's wafer and run (#1210), Intuition's looks of the way (#1221) and Ensemble's field (#1222) */
  S.at = 'studio fab field'; { const tag = 'studio fab field', fp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await fp.goto(base + 'index.html#/level/fab/intuition/looks');
    await fp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v || v.hidden) return false;
      const b = v.querySelector('button[data-f5field="canon"]'); if (b && !/way=ai\.stamp\.25/.test(location.hash)) { b.click(); return false; }
      return /way=ai\.stamp\.25/.test(location.hash) && !!v.querySelector('.lvfig svg .f5ghost') && !!v.querySelector('.lvfig svg .f5arrow') && !!v.querySelector('.lvfig svg .f5slice'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Intuition does not draw the stamp you chose, its lot, and today\'s line beside it'));
    await fp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const b = v.querySelector('button[data-f5field="minimal"]'); if (b && !/\.half/.test(location.hash)) { b.click(); return false; }
      const r = v.querySelector('button[data-f5k="run"][data-f5o="100"]'); if (r && /\.half/.test(location.hash) && !/\.100$/.test(location.hash)) { r.click(); return false; }
      const j = l => v.querySelector('.f5climb li[data-f5j="' + l + '"]');
      return /way=mature\.write\.1\.half\.100$/.test(location.hash) && !!v.querySelector('.lvfig svg .f5shuttle') && !!j('principle') && j('principle').classList.contains('yes') &&
        j('engineering').classList.contains('yes') && j('exact').classList.contains('open') && !!v.querySelector('input[data-f5k="lot"][disabled]'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': Minimal Fab\'s way with a first run of a hundred is not held in the address, not drawn in its shuttle, or does not stand at Engineering'));
    await fp.waitForFunction(() => { const a = document.querySelector('#f5v .lvstrip a[data-lv="ensemble"]'); if (a && !/\/ensemble\//.test(location.hash)) a.click();
      const v = document.getElementById('f5v'), fig = v && v.querySelector('.lvfig svg');
      return /^#\/level\/fab\/ensemble\/looks\?way=mature\.write\.1\.half\.100$/.test(location.hash) && !!fig && !!fig.querySelector('circle.f5pt.ev-you[data-f5pt="you"]') &&
        !!fig.querySelector('circle.f5pt.ev-claim[data-f5pt="rapidus"]') && !!fig.querySelector('circle.f5pt.ev-reported[data-f5pt="waferspace"]') && !!fig.querySelector('.f5corner') && !!fig.querySelector('path.f5dir'); }, null, { timeout: 60000, polling: 1500 })
      .catch(() => problems.push(tag + ': Ensemble does not show the field with your way, each place by its evidence, the empty corner and Terafab\'s direction'));
    await fp.evaluate(() => { location.hash = '#/level/fab/engineering/set'; });
    await fp.waitForFunction(() => { const v = document.getElementById('f5v'); return !!v && /\/engineering\/set\?way=mature\.write\.1\.half\.100$/.test(location.hash) && !!v.querySelector('.lvfig svg circle.f5waf.open') && v.querySelectorAll('.lvfig svg rect.f5good').length >= 1; }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': Engineering\'s die does not draw the half-inch wafer with the die counted on it'));
    if (await fp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the factory\'s field scrolls sideways');
    await fp.close(); }
  /* the ledger credits a climb (#1236): today's line is the bar and is not kept; the X-ray way clears Engineering, the
     field's best is said under the climb, yours would be credited, and Keep this climb signs it and gives its slip */
  S.at = 'studio factory climb kept'; { const tag = 'studio factory climb kept', kp = await browser3d.newPage({ viewport: { width: 1280, height: 820 } });
    kp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await kp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await kp.goto(base + 'index.html#/level/fab/engineering/looks');
    await kp.waitForFunction(() => { const k = document.querySelector('#f5v:not([hidden]) .lvkeep[data-lvfield="fab"]'); return !!k && !k.querySelector('[data-lvkeep]') && !k.querySelector('[data-lvwould]'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': today\'s line shows no field of climbs, or offers to keep the bar as a climb'));
    await kp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const b = v.querySelector('button[data-f5field="substrate"]'); if (b && !/way=ai\.xray\.25/.test(location.hash)) { b.click(); return false; }
      const k = v.querySelector('.lvkeep'); return !!k && !!k.querySelector('[data-lvwould="yes"]') && !!k.querySelector('button[data-lvkeep]') && !!k.querySelector('input[data-sign]'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the X-ray way does not say it would be credited, or offers no Keep this climb'));
    await kp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
      const k = v.querySelector('.lvkeep'); if (!k) return false;
      if (k.querySelector('[data-lvkept="yes"]')) return !!k.querySelector('.slip') && /climb-fab/.test(k.querySelector('.slip .path').textContent);
      const n = k.querySelector('input[data-sign]'), b = k.querySelector('button[data-lvkeep]'); if (n && b) { n.value = 'Smoke Tester'; b.click(); } return false; }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': Keep this climb does not keep the way as a credited climb with its slip'));
    await kp.close(); }
  /* Exact's real bay (#1219): today's bay in 3D with its names (the scanner marked ~, the sealed carrier at its size); your
     way changes it where a real line runs it (Rapidus's grid, a claim; Minimal Fab's row with no clean room), the figures
     still under it; on a phone one still picture, no sideways scroll */
  S.at = 'studio factory real bay'; for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) { const tag = 'studio factory real bay ' + w, bp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
    bp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await bp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await bp.goto(base + 'index.html#/level/fab/exact/looks');
    await bp.waitForFunction(() => { const v = document.getElementById('f5v'), c = v && v.querySelector('.f5bay canvas.f5bay-cv'); if (!c || v.hidden || !c.width) return false;
      const name = k => v.querySelector('.f5bayn[data-f5bay="' + k + '"]');
      return !!name('scanner') && /~/.test(name('scanner').textContent) && !!name('carrier') && /426/.test(name('carrier').textContent) && !!v.querySelector('.f5bay-note') && !!v.querySelector('.f5cannot'); }, null, { timeout: 90000, polling: 1000 })
      .catch(() => problems.push(tag + ': Exact does not draw today\'s bay with its names (the scanner marked ~, the carrier at its sourced size) and its note'));
    if (w > 760) {
      await bp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
        const b = v.querySelector('button[data-f5field="rapidus"]'); if (b && !/way=ai\.euv\.1(&|$)/.test(location.hash)) { b.click(); return false; }
        return /way=ai\.euv\.1$/.test(location.hash) && !!v.querySelector('.f5bayn[data-f5bay="grid"]') && /Rapidus/.test(v.querySelector('.f5bay-note').textContent); }, null, { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': one wafer at a time does not change the bay to Rapidus\'s grid, drawn as a claim'));
      await bp.waitForFunction(() => { const v = document.getElementById('f5v'); if (!v) return false;
        const b = v.querySelector('button[data-f5field="minimal"]'); if (b && !/\.half/.test(location.hash)) { b.click(); return false; }
        return /\.half/.test(location.hash) && !!v.querySelector('.f5bayn[data-f5bay="minimal"]') && !v.querySelector('.f5bayn[data-f5bay="grid"]'); }, null, { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': Minimal Fab\'s way does not stand its row of small tools beside today\'s bay'));
      await bp.evaluate(() => { location.hash = '#/level/fab/exact/set'; });
      await bp.waitForFunction(() => { const v = document.getElementById('f5v'); return !!v && /\/exact\/set/.test(location.hash) && !v.querySelector('.f5bay') && !!v.querySelector('.lvfig svg'); }, null, { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': leaving the bay for what you set does not draw the flow in its place'));
    }
    if (await bp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the bay scrolls sideways');
    await bp.close(); }
}
