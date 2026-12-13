import { S } from './shared.mjs';

export const about = 'machines from shared blocks, a place: the machine drawn as a block diagram that changes with a form, the agent\'s offers on the front and a pick used, where it is made, liquid hardware keeping up with a radio, the lab\'s curve and an attempt kept, new matter\'s claims and the guesses switch, a block made of your switch, two challenges won in Do, a need\'s every goal won counting as a challenge done on the Map, a kind of new matter leading into its lab, the verdict both ways in Do (a wall, then what a win paid in red), p-bits and superconducting logic as new matter, what a step costs on each place\'s line, the silent answers and the rewiring time the engines give, a need whose week only a fast line meets, desktop and phone';

export default async function run() {
  const { browser, browser3d, base, problems } = S;
  /* machines from shared blocks (#/machines, src/v2/machines.js): a place of its own (#320), a fresh visitor. The machine
     is a block diagram on the stage; its layers (made in, reshaping, how sure, attempts) are opened from it */
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'machines ' + w, fp = await browser.newPage({ viewport: { width: w, height: h } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/hearing');
    await fp.waitForFunction(() => document.querySelectorAll('.mach .mpart').length === 4 && !!document.querySelector('.mach .mchecks li.bad'), null, { timeout: 60000, polling: 500 }).catch(() => problems.push(tag + ': the hearing aid does not start as circuits that miss its need'));
    /* the machine is drawn: every block on the stage with its wires, the filter a circuit */
    await fp.waitForFunction(() => document.querySelectorAll('.mach .mstage .mpic .mbk').length === 4 && document.querySelectorAll('.mach .mwires .mw').length === 4 && !!document.querySelector('.mach .mbk[data-mpart="filter"].f-circuit .mbks .body'), null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the machine is not drawn as a block diagram'));
    /* the core block leads into the core, at work on this machine's job (#321) */
    await fp.waitForFunction(() => !!document.querySelector('a.mcoreway[href="#/do/rvrun/hearing"]'), null, { timeout: 15000, polling: 500 }).catch(() => problems.push(tag + ': the core block does not lead into the core'));
    /* the filter made software: the machine meets its need, and the diagram changes with the form */
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mform="filter:software"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return !!b && !document.querySelector('.mach .mchecks li.bad'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': a filter made software does not meet the need'));
    await fp.waitForFunction(() => !!document.querySelector('.mach .mbk[data-mpart="filter"].f-software') && !document.querySelector('.mach .mbk[data-mpart="filter"].f-circuit') && !!document.querySelector('.mach .mwires .mrun'), null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the filter made software does not change on the diagram (nor run on the core)'));
    /* the agent offers a real choice, its offers stand on the front with your machine, and a pick is used */
    await fp.waitForFunction(() => { const a = document.querySelector('[data-magent]'); if (a) a.click(); return document.querySelectorAll('.mach .mpick').length >= 2; }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the agent does not offer a choice'));
    await fp.waitForFunction(() => document.querySelectorAll('.mach .mfront .mfo').length >= 2 && !!document.querySelector('.mach .mfront .lpline0') && !!document.querySelector('.mach .mfront .lpnobody') && !!document.querySelector('.mach .mfront .lpdot'), null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the front does not draw the agent\'s offers, today\'s compromises, nobody\'s corner and your machine'));
    await fp.waitForFunction(() => { const u = document.querySelector('.mpick [data-muse="0"]'); if (u) u.click(); return !!document.querySelector('.mach .mpick.on'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': a pick is not put to use'));
    /* fab on a desk, a layer of the machine: memory that computes is made only in a giant fab; on a desk the grammar
       breaks, back in the giant fab it holds, and a try there takes months (from 150 days: the factory row's turnaround,
       src/data/fabs.js GIANT_DAYS, #1209) */
    await fp.waitForFunction(() => { const L = document.querySelector('[data-mlayer="made"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click(); const b = document.querySelector('[data-mform="filter:matter:cim"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); const d = document.querySelector('[data-mfab="desk"]'); if (d && d.getAttribute('aria-pressed') !== 'true') d.click(); return !!document.querySelector('.mach .mchecks li.bad') && location.hash === '#/machines/hearing/made' && !!document.querySelector('.mach .mbk[data-mpart="filter"].bad'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': a fab on a desk does not refuse memory that computes'));
    await fp.waitForFunction(() => { const g = document.querySelector('[data-mfab="giant"]'); if (g && g.getAttribute('aria-pressed') !== 'true') g.click(); return !document.querySelector('.mach .mchecks li.bad') && /150/.test([...document.querySelectorAll('.mach .mread b')].map(b => b.textContent).join(' ')); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the giant fab does not show months a try'));
    /* Moore's law for ideas, a layer: the lab's curve draws the attempts kept, the best so far, and where yours would land; kept, yours joins it */
    await fp.waitForFunction(() => { const L = document.querySelector('[data-mlayer="tries"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click(); return document.querySelectorAll('.mach .mcurve .dot:not(.you)').length >= 4 && !!document.querySelector('.mach .mcurve .best') && !!document.querySelector('.mach .mcurve .dot.you'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the lab\'s curve does not draw'));
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mform="filter:matter:living"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); const n = document.querySelector('.mach .mkeep [data-sign]'); if (n && !n.value) n.value = 'Smoke'; const k = document.querySelector('[data-mkeep]'); if (k && !document.querySelector('.mach .mkeep .slip')) k.click(); return !!document.querySelector('.mach .mkeep .slip') && !!document.querySelector('.mach .mcurve .dot.mine'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': an attempt is not kept on the curve'));
    /* beyond today's chip, the layer of how sure: a part made of living neurons shows its claims, guesses labelled, a
       range, and its mark on the picture */
    await fp.evaluate(() => { location.hash = '#/machines/wildfire'; });
    await fp.waitForFunction(() => { const L = document.querySelector('[data-mlayer="claims"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click(); const b = document.querySelector('[data-mform="detect:matter:living"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="detect:matter"]'); if (m) m.click(); } return document.querySelectorAll('.mach .mclaims .mst.s-guess').length >= 2 && /–/.test((document.querySelector('.mach .mread b') || {}).textContent || '') && !!document.querySelector('.mach .mbk[data-mpart="detect"].f-matter .mbkt .t-guess'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': new matter does not show its claims, its range and its mark on the picture'));
    /* a kind of new matter a lab models opens its lab (#323): the parity check made reversible leads into the reversible
       adder; the learner, chosen, leads into the dataflow lab. The check is a circuit again after */
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mform="check:matter:reversible"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); const d = document.querySelector('.mach .mbk[data-mpart="detect"]'); if (d && d.getAttribute('aria-pressed') !== 'true') d.click();
      return !!document.querySelector('.mach a.mlabway[href="#/do/reversible"]') && !!document.querySelector('.mach a.mway[href="#/do/dataflow"]'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': reversible matter does not open its lab, or the learner the dataflow lab'));
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mform="check:circuit"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return !!b && b.getAttribute('aria-pressed') === 'true'; }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the parity check is not a circuit again'));
    /* the agent told to count guesses */
    await fp.waitForFunction(() => { const g = document.querySelector('[data-mguess]'); if (g && !g.checked) g.click(); const a = document.querySelector('[data-magent]'); if (a) a.click(); return !!g && g.checked && document.querySelectorAll('.mach .mpick').length >= 2; }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the agent cannot be told to count guesses'));
    /* liquid hardware, the layer of reshaping: a radio whose job changes every 100 ns; an FPGA rewires too slowly, an
       array rewired every tick keeps up, and the map draws the line the parts must beat */
    await fp.evaluate(() => { location.hash = '#/machines/radio'; });
    await fp.waitForFunction(() => { const pick = s => { const b = document.querySelector('[data-mform="' + s + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); };
      const L = document.querySelector('[data-mlayer="reshape"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
      if (!document.querySelector('[data-mform="find:liquid:fpga"]')) pick('find:liquid:fpga'); pick('find:liquid:fpga'); pick('mix:liquid:fpga');
      return [...document.querySelectorAll('.mach .mchecks li.bad')].length >= 2 && !!document.querySelector('.mach .lmap .every') && !!document.querySelector('.mach .mliquid .mclaims') && !!document.querySelector('.mach .mbk[data-mpart="find"] .mbkl .bad'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': an FPGA does not miss a job that changes every 100 ns'));
    await fp.waitForFunction(() => { ['find:liquid:cgra', 'mix:liquid:cgra'].forEach(s => { const b = document.querySelector('[data-mform="' + s + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
      return !document.querySelector('.mach .mchecks li.bad') && document.querySelectorAll('.mach .lmap .pt.f-liquid').length >= 1 && !!document.querySelector('.mach .mbk[data-mpart="find"].f-liquid .mbkl .good'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': an array rewired every tick does not keep up'));
    /* Do: the radio's challenge played on the picture to its win (its rules kept with the least energy), the goal across the stage */
    await fp.waitForFunction(() => { const d = document.querySelector('[data-mmode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') d.click();
      ['find:liquid:cgra', 'mix:liquid:cgra', 'clock:matter:reversible'].forEach(s => { const b = document.querySelector('[data-mform="' + s + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b && s.startsWith('clock')) { const m = document.querySelector('[data-mform^="clock:matter"]'); if (m) m.click(); } });
      const f = document.querySelector('[data-mfab="giant"]'); if (f && f.getAttribute('aria-pressed') !== 'true') f.click();
      return location.hash === '#/machines/radio/do' && document.querySelectorAll('.mach .mgoal .mgm').length >= 3 && !!document.querySelector('.mach .mstage.mwin .mwon'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the radio\'s challenge does not play to its win in Do'));
    /* another need, its own machine and its own challenge: the rover, whose guide must change and whose voter must be exact */
    await fp.evaluate(() => { location.hash = '#/machines/rover'; });
    await fp.waitForFunction(() => document.querySelectorAll('.mach .mpart').length === 5, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the rover\'s machine does not open'));
    await fp.waitForFunction(() => { const d = document.querySelector('[data-mmode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') d.click();
      const pick = (s, fam) => { const b = document.querySelector('[data-mform="' + s + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="' + fam + '"]'); if (m) m.click(); } };
      const won = !!document.querySelector('.mach .mstage.mwin');
      if (!won) { pick('nav:matter:cim', 'nav:matter'); pick('vote:matter:reversible', 'vote:matter'); pick('clock:matter:reversible', 'clock:matter'); }
      return won && !!document.querySelector('.mach .mdo .mdone'); }, null, { timeout: 15000, polling: 300 }).catch(() => problems.push(tag + ': the rover\'s challenge does not play to its win in Do'));
    const side = await fp.evaluate(() => { const p = document.querySelector('.page'); return p ? p.scrollWidth - p.clientWidth : 0; });
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await fp.close();
  }
  /* how true each claim is (#325): a claim beyond today's chip carries two marks, one above the other, whether anyone
     has built it (its status) and how the lab knows it (its mark), a guess never more than an idea drawn; each tapped
     says in one line what it means */
  { const tag = 'machines fidelity', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/wildfire');
    await fp.waitForFunction(() => { const L = document.querySelector('[data-mlayer="claims"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
      const b = document.querySelector('[data-mform="detect:matter:living"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="detect:matter"]'); if (m) m.click(); }
      const rows = [...document.querySelectorAll('.mach .mclaims li')];
      return rows.length >= 4 && rows.every(r => r.querySelector('.mmarks .mst[data-fidst]') && r.querySelector('.mmarks .fid[data-fid]')) &&
        rows.filter(r => r.querySelector('.mst.s-guess')).every(r => r.querySelector('.fid[data-fid="idea"]')); }, null, { timeout: 20000, polling: 300 })
      .catch(() => problems.push(tag + ': a claim does not carry both its marks, or a guess is marked more than an idea'));
    for (const sel of ['.mach .mclaims .mst[data-fidst="guess"]', '.mach .mclaims .fid[data-fid="figures"]']) {
      await fp.waitForFunction(sel => { const L = document.querySelector('[data-mlayer="claims"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
        const m = document.querySelector(sel); if (!m) return false; if (m.getAttribute('aria-expanded') !== 'true') m.click();
        const tip = document.querySelector('.fidtip p'); return !!tip && tip.textContent.length > 30; }, sel, { timeout: 15000, polling: 500 })
        .catch(() => problems.push(tag + ': tapping ' + sel + ' says nothing'));
    }
    await fp.close(); }
  /* your switch up the scales (#329): a switch kept at the switch level (src/v2/labs/switch.js) is a kind of new matter;
     the wildfire sensor's detector made of it spends less than a circuit of silicon fins, and its claim says whose switch */
  { const tag = 'machines switch', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.setItem('osl-switch-v1', JSON.stringify({ sw: 'si/gaa/therm' })); });
    await fp.goto(base + 'index.html#/machines/wildfire/claims');
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mform="detect:matter:switch"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="detect:matter"]'); if (m) m.click(); }
      const e = (document.querySelector('.mach .mread b') || {}).textContent || '', v = parseFloat(e);
      return !!document.querySelector('.mach .mbk[data-mpart="detect"].f-matter') && !!document.querySelector('.mach .mclaims .mswitch a[href="#/do/transistor"]') && v > 0 && v < 1 && !document.querySelector('.mach .mchecks li.bad'); }, null, { timeout: 20000, polling: 300 })
      .catch(() => problems.push(tag + ': a block made of your switch does not lower the machine\'s energy'));
    await fp.close(); }
  /* the kind of new matter a lab models leads into that lab (#322, src/data/inventions.js lab): a part made of spikes into
     the detector made of spikes, one made of light into multiplying as it travels, which opens from there */
  { const tag = 'machines labs', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/wildfire');
    for (const k of ['spikes', 'light']) {
      await fp.waitForFunction(k => { const b = document.querySelector('[data-mform="detect:matter:' + k + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="detect:matter"]'); if (m) m.click(); }
        return !!document.querySelector('.mach a.mlabway[href="#/do/' + k + '"]'); }, k, { timeout: 20000, polling: 300 })
        .catch(() => problems.push(tag + ': a part made of ' + k + ' does not lead into its lab'));
    }
    await fp.waitForFunction(() => { const a = document.querySelector('.mach a.mlabway[href="#/do/light"]'); if (a) a.click(); return !!document.querySelector('.player[data-ch="light"]'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the lab of light does not open from its matter'));
    await fp.close(); }
  /* p-bits and superconducting logic, two kinds of new matter (#926): the hearing aid's filter made of p-bits, drawn with
     its own pattern, its claims read (notes shown in labs, the energy a guess); the wildfire's parity check made of
     superconducting logic, an exact block, the machine still whole. Then where it is made (#928): every place says what a
     step costs on its line, the giant fab exactly 1×, and the same circuits on a flexible line spend far more */
  { const tag = 'machines new matter', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/hearing/claims');
    await fp.waitForFunction(() => { const L = document.querySelector('[data-mlayer="claims"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
      const b = document.querySelector('[data-mform="filter:matter:pbit"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="filter:matter"]'); if (m) m.click(); }
      const rows = [...document.querySelectorAll('.mach .mclaims li')];
      return !!document.querySelector('.mach .mbk[data-mpart="filter"].f-matter .mbks circle.p') && rows.length === 3 && rows.filter(r => r.querySelector('.mst.s-lab')).length === 2 && rows.filter(r => r.querySelector('.mst.s-guess')).length === 1 &&
        !!document.querySelector('.mach .mclaims .mrange') && !document.querySelector('.mach .mchecks li.bad'); }, null, { timeout: 20000, polling: 300 })
      .catch(() => problems.push(tag + ': a filter made of p-bits does not draw, read its claims or meet the need'));
    await fp.evaluate(() => { location.hash = '#/machines/wildfire/claims'; });
    await fp.waitForFunction(() => { const L = document.querySelector('[data-mlayer="claims"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
      const b = document.querySelector('[data-mform="check:matter:superconducting"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else if (!b) { const m = document.querySelector('[data-mform^="check:matter"]'); if (m) m.click(); }
      const rows = [...document.querySelectorAll('.mach .mclaims li')];
      return !!b && b.getAttribute('aria-pressed') === 'true' && !!document.querySelector('.mach .mbk[data-mpart="check"].f-matter .mbks circle.p') && rows.length === 2 && rows.some(r => r.querySelector('.mst.s-guess')) && !document.querySelector('.mach .mchecks li.bad'); }, null, { timeout: 20000, polling: 300 })
      .catch(() => problems.push(tag + ': a parity check made of superconducting logic does not draw, read its claims or keep the machine whole'));
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mform="check:circuit"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      const L = document.querySelector('[data-mlayer="made"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
      const f = document.querySelector('[data-mfab="flexible"]'); if (f && f.getAttribute('aria-pressed') !== 'true') f.click();
      const x = id => parseFloat(((document.querySelector('.mach .mfab [data-mfabe="' + id + '"]') || {}).textContent || '').replace(/[^\d.]/g, ''));
      const e = parseFloat(((document.querySelector('.mach .mread b') || {}).textContent || '').replace(/,/g, ''));
      return x('giant') === 1 && x('flexible') > 100 && x('desk') > x('flexible') && !!document.querySelector('.mach .mclaims li[data-mline="flexible"]') && e > 50 && !document.querySelector('.mach .mchecks li.bad'); }, null, { timeout: 20000, polling: 300 })
      .catch(() => problems.push(tag + ': the places to make parts do not say what a step costs, or a flexible line does not cost the machine energy'));
    const side = await fp.evaluate(() => { const p = document.querySelector('.page'); return p ? p.scrollWidth - p.clientWidth : 0; });
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await fp.close(); }
  /* a need's challenge is a win like any other (#674, src/data/blocks.js NEED_CHALLENGES): the hearing aid's two goals
     won on the machine (the engine says when) win its challenge; the island says what grew, and the Map counts it, its
     dot filled, of every challenge with the needs' */
  { const tag = 'machines need won', fp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { if (sessionStorage.getItem('osl-smoke-need')) return; sessionStorage.setItem('osl-smoke-need', '1');
      localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/hearing/do');
    const goal = (i, form) => fp.waitForFunction(([i, form]) => { const d = document.querySelector('[data-mmode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') d.click();
      const g = document.querySelector('[data-mgoal="' + i + '"]'); if (g && g.getAttribute('aria-selected') !== 'true') g.click();
      const f = document.querySelector('[data-mform="' + form + '"]'); if (f && f.getAttribute('aria-pressed') !== 'true') f.click();
      return (document.querySelector('[data-mgoal="' + i + '"]') || {}).getAttribute?.('aria-selected') === 'true' && !!document.querySelector('.mach .mstage.mwin'); }, [i, form], { timeout: 30000, polling: 300 });
    await goal(0, 'filter:matter:cim').catch(() => problems.push(tag + ': the hearing aid\'s first goal is not won'));
    await goal(1, 'filter:liquid:fpga').catch(() => problems.push(tag + ': the hearing aid\'s second goal is not won'));
    await fp.waitForFunction(() => { const s = JSON.parse(localStorage.getItem('osl-world-v1') || '{}'); const toast = document.getElementById('toast');
      return !!(s.done || {})['machine-hearing'] && !!toast && !toast.hidden && toast.textContent.length > 10; }, null, { timeout: 30000, polling: 300 })
      .catch(() => problems.push(tag + ': both goals won, but the need\'s challenge is not recorded or nothing says what grew'));
    await fp.evaluate(() => { location.hash = '#/log'; });
    await fp.waitForFunction(() => { if (location.hash !== '#/log') location.hash = '#/log';
      const n = document.querySelector('#page .cwmap .wm-cnt b'), dot = document.querySelector('.wm-dots a.on[href="#/machines/hearing/do"]');
      return !!n && /\b1\b/.test(n.textContent) && !!dot; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': the Map does not count the need\'s challenge as done'));
    await fp.close(); }
  /* the verdict both ways (#796, #853, src/engines/machine.js goalVerdict): in Do, what holds the machine stands as a
     wall (in the panel and on the part it holds), every figure is set against today's machine; won, the wall is gone,
     the win shows, and what it paid stays red (the hearing aid within a week spends more energy than today's) */
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'machines verdict ' + w, fp = await browser.newPage({ viewport: { width: w, height: h } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/hearing/do');
    await fp.waitForFunction(() => { const d = document.querySelector('[data-mmode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') d.click();
      const figs = [...document.querySelectorAll('.mach .mscorebox [data-mfig]')];
      return !!document.querySelector('.mach .mdo .mbind[data-mbind="miss"] .mbindw') && !!document.querySelector('.mach .mbk[data-mpart="filter"].mbound') && !document.querySelector('.mach .mstage.mwin') &&
        figs.length === 4 && figs.every(f => f.dataset.change === 'same' && f.querySelector('.mtoday')); }, null, { timeout: 30000, polling: 300 })
      .catch(() => problems.push(tag + ': today\'s machine does not stand held by its wall, its figures set against itself'));
    await fp.waitForFunction(() => { const g = document.querySelector('[data-mgoal="1"]'); if (g && g.getAttribute('aria-selected') !== 'true') g.click();
      const f = document.querySelector('[data-mform="filter:liquid:fpga"]'); if (f && f.getAttribute('aria-pressed') !== 'true') f.click();
      return !!document.querySelector('.mach .mstage.mwin .mwon') && !!document.querySelector('.mach .mdo .mdone') && !document.querySelector('.mach .mbind, .mach .mbound') &&
        !!document.querySelector('.mach [data-mfig="energy"][data-change="worse"] b.bad') && !!document.querySelector('.mach [data-mfig="days"][data-change="better"] b.good') && !!document.querySelector('.mach .mdo .mpaid'); }, null, { timeout: 30000, polling: 300 })
      .catch(() => problems.push(tag + ': won, the wall does not go, or what it paid against today\'s machine is not red beside the win'));
    const side = await fp.evaluate(() => { const p = document.querySelector('.page'); return p ? p.scrollWidth - p.clientWidth : 0; });
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await fp.close();
  }
  /* the Map's way into turn niche (#906): a grown architecture that wins a need puts your machine at niche, and its
     mark leads to the first need not yet won (Machines' Do page), not to the list of needs */
  { const tag = 'machines map niche', mp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await mp.goto(base + 'index.html#/log');
    await mp.waitForFunction(() => { if (!localStorage.getItem('osl-stack')) import('./src/v2/stack/keep.js').then(K => { K.keepGene(localStorage, 'where', 'in'); K.keepGene(localStorage, 'told', 'fixed'); K.keepGene(localStorage, 'shape', 'grid'); location.hash = '#/log/from/stack'; });
      const m = document.querySelector('#page:not([hidden]) .cwmap .wm-turn');
      return !!m && m.dataset.turn === 'niche' && m.getAttribute('href') === '#/machines/hearing/do'; }, null, { timeout: 60000, polling: 1000 })
      .catch(async () => problems.push(tag + ': the Map\'s mark at niche does not lead to a need\'s Do page (' + await mp.evaluate(() => { const m = document.querySelector('.cwmap .wm-turn'); return m ? m.dataset.turn + ' ' + m.getAttribute('href') : 'no mark'; }).catch(() => '?') + ')'));
    await mp.waitForFunction(() => { const m = document.querySelector('#page:not([hidden]) .cwmap .wm-turn'); if (m && location.hash.startsWith('#/log')) m.click();
      return location.hash === '#/machines/hearing/do' && !!document.querySelector('.mach [data-mneed="hearing"][aria-selected="true"]'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the mark does not open the need it names'));
    await mp.close(); }
  /* the energy and errors puzzles score machines (#985), and a fabric's rewiring time is spent (#984): beside the score,
     the wrong answers that escape unseen where the need lives, the errors engine's own; on the radio's Reshaping layer,
     where a fabric is chosen, the share of its parts' time spent rewiring and what the machine works, the engine's own */
  /* what the engine says, worked out here and passed in */
  const ME = await import('../../src/engines/machine.js'), silentWant = ME.machine('rover').score.silent, paceWant = ME.machine('radio', { find: 'liquid:cgra', mix: 'liquid:cgra' }).score.pace;
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'machines engines ' + w, fp = await browser.newPage({ viewport: { width: w, height: h } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/rover');
    await fp.waitForFunction(want => { const p = document.querySelector('.mach .mscorebox .msilent[data-msilent]');
      return !!p && want > 0 && Math.abs(+p.dataset.msilent - want) <= 1e-9 * want && !!p.querySelector('a[href="#/do/silent"]'); }, silentWant, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': the rover does not show the errors engine\'s silent answers beside its score'));
    await fp.goto(base + 'index.html#/machines/radio/reshape');
    await fp.waitForFunction(want => { ['find', 'mix'].forEach(k => { const b = document.querySelector('[data-mform="' + k + ':liquid:cgra"]') || document.querySelector('[data-mform="' + k + ':liquid:fpga"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
      const L = document.querySelector('[data-mlayer="reshape"]'); if (L && L.getAttribute('aria-pressed') !== 'true') L.click();
      const pace = document.querySelector('.mach .mrib [data-mpace]'), rw = document.querySelector('.mach .mliquid .mrewire[data-mrewire]');
      return !!pace && Math.abs(+pace.dataset.mpace - want) < 1e-9 && want < 1 && !!rw && Math.abs(+rw.dataset.mrewire - 0.01) < 1e-9; }, paceWant, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': the radio\'s Reshaping layer does not say the time its arrays spend rewiring, nor what the machine works'));
    const side = await fp.evaluate(() => { const p = document.querySelector('.page'); return p ? p.scrollWidth - p.clientWidth : 0; });
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await fp.close();
  }
  /* a need where a fast line's tries matter more than its energy (#983): the outbreak test's probe can only be made, as a
     circuit; its week is won only on a flexible line, the energy that paid for it red beside the win; back in the giant
     fab, the days hold it */
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'machines outbreak ' + w, fp = await browser.newPage({ viewport: { width: w, height: h } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/outbreak/do');
    await fp.waitForFunction(() => { const d = document.querySelector('[data-mmode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') d.click();
      return !!document.querySelector('.mach [data-mneed="outbreak"][aria-selected="true"]') && document.querySelectorAll('.mach .mstage .mpic .mbk').length === 4 &&
        !!document.querySelector('.mach .mbk[data-mpart="probe"].f-circuit .glyph path') && ![...document.querySelectorAll('[data-mform^="probe:"]')].some(b => b.dataset.mform !== 'probe:circuit' && !b.disabled); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': the outbreak test is not drawn with its probe, a circuit only'));
    await fp.waitForFunction(() => { const g = document.querySelector('[data-mgoal="1"]'); if (g && g.getAttribute('aria-selected') !== 'true') g.click();
      const f = document.querySelector('[data-mform="read:liquid:fpga"]'); if (f && f.getAttribute('aria-pressed') !== 'true') f.click();
      const b = document.querySelector('[data-mfab="flexible"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      return !!document.querySelector('.mach .mstage.mwin .mwon') && !!document.querySelector('.mach [data-mfig="energy"][data-change="worse"] b.bad') && !!document.querySelector('.mach [data-mfig="days"][data-change="better"] b.good'); }, null, { timeout: 30000, polling: 300 })
      .catch(() => problems.push(tag + ': the outbreak test\'s week is not won on a flexible line, or what it paid in energy is not red beside the win'));
    await fp.waitForFunction(() => { const b = document.querySelector('[data-mfab="giant"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      return !!document.querySelector('.mach .mdo .mbind[data-mbind="goal"]') && !document.querySelector('.mach .mstage.mwin'); }, null, { timeout: 30000, polling: 300 })
      .catch(() => problems.push(tag + ': in a giant fab the outbreak test\'s week is not held by its days'));
    const side = await fp.evaluate(() => { const p = document.querySelector('.page'); return p ? p.scrollWidth - p.clientWidth : 0; });
    if (side > 1) problems.push(tag + ': the page scrolls sideways by ' + side + ' px');
    await fp.close();
  }
  /* the hearing aid's need leads to its blocks acting as one (#1121): a link, a question, to #/together/machine, whose way back lands here */
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const tag = 'machines together door ' + w, fp = await browser.newPage({ viewport: { width: w, height: h } });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { localStorage.setItem('osl-quality', 'flat'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); });
    await fp.goto(base + 'index.html#/machines/hearing');
    await fp.waitForFunction(() => { const a = document.querySelector('.mach a[data-mtogether]'); if (!a || a.getAttribute('href') !== '#/together/machine' || a.textContent.trim().length < 12) return false; a.click(); return true; }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': #/machines/hearing offers no door to #/together/machine'));
    await fp.waitForFunction(() => { if (location.hash.startsWith('#/together/machine')) { const b = document.querySelector('#tgv .tgways a.btn[href="#/machines/hearing"]'); if (b && b.offsetParent) b.click(); return false; } return location.hash === '#/machines/hearing' && !!document.querySelector('.mach a[data-mtogether]'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the way back from parts acting together at the machine does not land on #/machines/hearing'));
    await fp.close();
  }
}
