/* Your stack (#/stack, src/v2/stack/view.js; docs/PATH.md step 4): your computer from the atom to the mind, seven plates
   on the dive's levels, each made of the one below (the lab's carry, src/engines/path.js), standing on its plot in the
   field of every recipe. Its checks for the lab: it opens on the lab's example, a rung opens by its address, the wreck
   (graphene, or the voltage taken down) breaks what is above, a gene changed rebuilds the anatomy, time grows it, the
   agents propose forks, the camera reaches the niche and every attempt and comes back, the field's points come from the
   ledger with each niche's champion and the line of what changed since your last visit, agents explore through the open
   port (the lab runs none), the DOM mirror carries the keyboard, and leaving hides it. The questions and the card (#447):
   at most three marks, each living at its rung, one opened alone in the card's Ask; Look a caption with its question
   leading to #/read; a rung's controls the card's Do face; the wreck brings Perfect fails up at the gate. Along (← →, the switch under the rail, the loop in the bar) turns
   every plate between as designed, as made and as used, the address and the loop saying the stage, the face's steps in
   the card's Do and no marks off the as-used face (#456). Desktop at night, phone by day */
import { S } from './shared.mjs';

export const about = 'Your stack (#/stack): seven plates from the atom to the mind, the questions\' marks and the card (Look, Do, Ask, Read), along its faces (as designed, made, used), a rung by its address, the wreck and Perfect fails at the gate, a gene, growth, the agents, the field from the ledger and since your last visit, and back, the keyboard mirror, desktop and phone';

export default async function run() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack ' + w, sp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    sp.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR|WebGL|GPU/.test(m.text())) problems.push(tag + ': console: ' + m.text()); });
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-stack-seen'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/stack');
    /* it opens on the lab's example: today's computer, seven plates, the island not drawn behind it */
    const opened = await sp.waitForFunction(() => { const v = window.__stack, el = document.getElementById('stackv'); return !!v && !!el && !el.hidden && v.view.level === 'stack' && !v.busy() && v.plates().length === 7 && v.carry().R.recipe.carrier === 'charge'; }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!opened) { problems.push(tag + ': #/stack does not open your stack of seven plates on the lab\'s example'); await sp.close(); continue; }
    if (await sp.evaluate(() => !document.getElementById('mapCanvas').hidden)) problems.push(tag + ': the island is drawn behind the stack');
    if (!(await sp.evaluate(() => document.querySelectorAll('#stackv .sk-sr [data-rung]').length === 7 && document.querySelectorAll('#stackv .sk-sr [data-pop]').length === 5 && !!document.querySelector('#stackv .sk-sr .sk-plot'))))
      problems.push(tag + ': the DOM mirror does not hold every rung, every gene and the need, and the plots of the field');
    if (await sp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    /* the questions (#447): at most three marks while you look, each a question that lives at its rung (lensesAt, weighed by
       the carry); a mark tapped opens its question alone in the card's Ask, its rung lit; never a row of their names */
    {
      const marks = await sp.waitForFunction(() => { const v = window.__stack, M = v.marks(), B = [...document.querySelectorAll('#stackv .sk-marks button')];
        return !v.busy() && M.length >= 1 && M.length <= 3 && new Set(M.map(m => m.id)).size === M.length && M.every(m => m.level && m.rung) && B.length === M.length ? M.map(m => m.id) : null; }, null, { timeout: 20000 }).then(h => h.jsonValue(), () => null);
      if (!marks) problems.push(tag + ': your stack does not carry one to three marks of the questions that live at its rungs');
      else {
        const opened = await sp.waitForFunction(id => { const v = window.__stack, fr = document.querySelector('#stackv .skframe');
          if (!(v.lens() && v.lens().id === id)) { const b = document.querySelector('#stackv .sk-marks button[data-mark="0"]'); if (b) b.click(); return false; }
          const k = fr.querySelector('.dock .qlk'), ask = fr.querySelector('.modes3 [data-mode="ask"]');
          return !!k && ask.getAttribute('aria-selected') === 'true' && (innerWidth < 760 || fr.classList.contains('f2side')) && fr.querySelectorAll('.dock .qlk').length === 1; }, marks[0], { timeout: 20000, polling: 500 }).then(() => true, () => false);
        if (!opened) problems.push(tag + ': a mark tapped does not open its question alone in the card\'s Ask, its rung lit');
        await sp.evaluate(() => { const b = document.querySelector('#stackv .skframe .dock [data-lensoff]'); if (b) b.click(); const l = document.querySelector('#stackv .skframe .modes3 [data-mode="look"]'); if (l) l.click(); });
      }
      /* Look is the stack: its caption at the bottom left (the sheet on a phone), with its question opening a reading page (Read) */
      const look = await sp.waitForFunction(() => { const fr = document.querySelector('#stackv .skframe'), w = fr && fr.querySelector('.dockwrap'), r = w && w.getBoundingClientRect(), read = fr && fr.querySelector('.dock .askline[href^="#/read"]');
        return !!read && fr.classList.contains('f2cap') && (innerWidth < 760 ? r.bottom > innerHeight - 30 : r.left < 40 && r.bottom > innerHeight - 40 && r.right < innerWidth / 2 + 40); }, null, { timeout: 20000 }).then(() => true, () => false);
      if (!look) problems.push(tag + ': Look at the stack is not the caption at the bottom left (the sheet on a phone) with its question leading to #/read');
    }
    /* along: ← turns every plate to as made, the camera and the stack staying put; the address and the switch say Make */
    /* the camera at rest first (the card's Look, just put back, may still be reframing the stack): two frames alike */
    const plates0 = await sp.waitForFunction(() => { const v = window.__stack, k = JSON.stringify(v.plates().map(p => [Math.round(p.x), Math.round(p.y)])); if (v.busy() || window.__pl0 !== k) { window.__pl0 = k; return null; } return k; }, null, { timeout: 20000, polling: 400 }).then(h => h.jsonValue(), () => null);
    await sp.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'make') document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      const sw = document.querySelector('#stackv .sk-sr [data-rung="1"]');
      return v.face() === 'make' && location.hash === '#/stack/make' && /As made/.test(sw.getAttribute('aria-label')) && document.querySelector('#stackv .sk-faces [data-face="make"]').getAttribute('aria-pressed') === 'true'; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': ← does not turn the plates to as made, with #/stack/make and As made pressed'));
    await sp.waitForFunction(() => !window.__stack.busy(), null, { timeout: 20000 }).catch(() => {});
    if (await sp.evaluate(p0 => JSON.stringify(window.__stack.plates().map(p => [Math.round(p.x), Math.round(p.y)])) !== p0 || window.__stack.view.level !== 'stack', plates0)) problems.push(tag + ': turning the faces moved the camera or the stack');
    /* → turns them on round to as used, and the switch under the rail to as designed */
    await sp.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'use') document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      return v.face() === 'use' && location.hash === '#/stack' && document.querySelector('#stackv .sk-faces [data-face="use"]').getAttribute('aria-pressed') === 'true'; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': → does not turn the plates on to as used (#/stack, As used pressed)'));
    await sp.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'design') document.querySelector('#stackv .sk-faces [data-face="design"]').click();
      return v.face() === 'design' && location.hash === '#/stack/design' && v.marks().length === 0 && !document.querySelector('#stackv .sk-marks button'); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the switch under the rail does not turn the plates to as designed (#/stack/design, no marks off the as-used face)'));
    /* a rung as made by its address: the line's steps and its care as its controls, and the care reaches the copies */
    await sp.evaluate(() => { location.hash = '#/stack/make/switch'; });
    await sp.waitForFunction(() => { const v = window.__stack; if (v.view.level !== 'rung' || v.face() !== 'make' || v.view.i !== 1) return false;
      const c = document.querySelector('#stackv .sk-ctl:not([hidden]) [data-k="care"][data-v="0"]'); if (c && c.getAttribute('aria-pressed') !== 'true') c.click();
      return !!document.querySelector('#stackv .skframe .dock .sk-ctl [data-k="fstep"]') && v.carry().R.fab.care === 0 && v.carry().R.fab.spread > 1 && location.hash === '#/stack/make/switch'; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': #/stack/make/switch does not open the switch as made, its steps in the card\'s Do and the line\'s care spreading the copies'));
    await sp.evaluate(() => window.__stack.setFine('care', 1));
    /* the switch turns them at a rung too: As used brings the stack back as before, at the same rung (the bar's Use did
       until the steps left the bar, #806) */
    await sp.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'use') { const b = document.querySelector('#stackv .sk-faces [data-face="use"]'); if (b) b.click(); }
      return v.face() === 'use' && location.hash === '#/stack/switch' && v.view.level === 'rung' && v.view.i === 1; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': As used does not turn the switch back to as used (#/stack/switch)'));
    /* each move is redone on every poll (#489): on a slow renderer the camera may still be on its way when the address is
       set, and the stack writes the address of where it is while it flies, so an address set once can be overwritten */
    await sp.waitForFunction(() => { const v = window.__stack; if (v.view.level !== 'stack' && location.hash !== '#/stack') location.hash = '#/stack'; return v.view.level === 'stack' && !v.busy(); }, null, { timeout: 30000, polling: 500 }).catch(() => {});
    /* a rung by its address, the controls under it */
    await sp.waitForFunction(() => { const v = window.__stack; if (!(v.view.level === 'rung' && v.view.i === 1) && location.hash !== '#/stack/switch') location.hash = '#/stack/switch';
      return v.view.level === 'rung' && v.view.i === 1 && !!document.querySelector('#stackv .sk-ctl:not([hidden]) [data-k="mat"], #stackv .sk-ctl:not([hidden]) #sk-volt'); }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': #/stack/switch does not open the switch with its controls'));
    /* Do is the rung's challenge on its plate, its controls the card's Do face (the side panel on a desktop); Look and back */
    {
      const doFace = await sp.waitForFunction(() => { const fr = document.querySelector('#stackv .skframe');
        return !!fr.querySelector('.dock .sk-do h3') && !!fr.querySelector('.dock .sk-ctl:not([hidden]) #sk-volt') && fr.querySelector('.modes3 [data-mode="do"]').getAttribute('aria-selected') === 'true' && (innerWidth < 760 || fr.classList.contains('f2side')); }, null, { timeout: 20000 }).then(() => true, () => false);
      if (!doFace) problems.push(tag + ': the switch opened is not played in the card\'s Do face with its controls');
      const again = await sp.waitForFunction(() => { const fr = document.querySelector('#stackv .skframe'), D = fr.querySelector('.dock .sk-do');
        if (!window.__skLook) { if (D) { const b = fr.querySelector('.dock [data-mode="look"]'); if (b) b.click(); return false; } window.__skLook = fr.classList.contains('f2cap') && !!fr.querySelector('.dock .f2head'); return false; }
        if (!D) { const d = fr.querySelector('.f2acts .f2do'); if (d) d.click(); return false; }
        return !!fr.querySelector('.dock .sk-ctl #sk-volt'); }, null, { timeout: 20000, polling: 500 }).then(() => true, () => false);
      if (!again) problems.push(tag + ': Back to Look and Do again do not bring the switch\'s controls back to the card');
    }
    /* the wreck: graphene never turns off, so nothing above the switch can be built */
    await sp.waitForFunction(() => { const v = window.__stack; if (v.view.i !== 0) { const b = document.querySelector('#stackv .sk-sr [data-rung="0"]'); if (b) b.click(); return false; }
      const g = document.querySelector('#stackv .sk-ctl [data-k="mat"][data-v="graphene"]'); if (g && g.getAttribute('aria-pressed') !== 'true') g.click();
      const R = v.carry().R; return R.broken === 'switch' && ['gate', 'block', 'chip', 'machine', 'mind'].every(r => R.rungs[r].broken) && /^#\/stack\/atom(\?version=[^&]*%40graphene%2F[a-z]+%2F[a-z]+)?$/.test(location.hash); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': graphene on the atom does not break every rung above the switch'));
    if (!(await sp.evaluate(() => /cannot be built/.test((document.querySelector('#stackv .sk-sr [data-rung="6"]') || {}).getAttribute?.('aria-label') || ''))))
      problems.push(tag + ': the mirror does not say the mind cannot be built after the wreck');
    /* the wreck brings Perfect fails up at the gate: the strongest question on the stack, marked on the gate */
    {
      const up = await sp.waitForFunction(() => { const v = window.__stack, T = v.top(); if (!v.carry().R.broken) return false;
        if (v.view.level !== 'stack') { if (!v.busy()) location.hash = '#/stack'; return false; }
        const M = v.marks(), b = document.querySelector('#stackv .sk-marks button[data-mark="0"]');
        return T[0] && T[0].id === 'perfect' && T[0].rung === 'gate' && M[0] && M[0].id === 'perfect' && M[0].rung === 'gate' && !!b && /Perfect fails/.test(b.textContent); }, null, { timeout: 20000, polling: 500 }).then(() => true, () => false);
      if (!up) problems.push(tag + ': the wreck does not bring Perfect fails up at the gate');
      await sp.evaluate(() => { location.hash = '#/stack/atom'; });
      await sp.waitForFunction(() => window.__stack.view.level === 'rung' && window.__stack.view.i === 0 && !!document.querySelector('#stackv .skframe .dock .sk-ctl [data-k="mat"]'), null, { timeout: 20000 }).catch(() => problems.push(tag + ': #/stack/atom does not reopen the atom\'s controls'));
    }
    /* mended, then the voltage taken down: copies go wrong at the gate and the mind forgets */
    await sp.waitForFunction(() => { const v = window.__stack, si = document.querySelector('#stackv .sk-ctl [data-k="mat"][data-v="si"]'); if (si && si.getAttribute('aria-pressed') !== 'true') si.click();
      if (!v.carry().R.broken && v.carry().R.fine.V > 0.26) v.setFine('V', 0.25); const R = v.carry().R; return !R.broken && R.rungs.gate.hands.fail > 1e-6 && R.rungs.mind.hands.right < 0.5; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': a low voltage does not make the gate\'s copies go wrong and the mind forget'));
    await sp.evaluate(() => window.__stack.setFine('V', 0.7));
    /* a gene changed rebuilds the anatomy: light instead of charge forks the atom, the switch and the gate */
    await sp.waitForFunction(() => { const v = window.__stack, pop = document.querySelector('#stackv .sk-pop:not([hidden]) [data-opt="light"]');
      if (v.carry().R.recipe.carrier !== 'light') { if (pop) pop.click(); else { const b = document.querySelector('#stackv .sk-sr [data-pop="carrier"]'); if (b) b.click(); } return false; }
      const R = v.carry().R; return ['atom', 'switch', 'gate'].every(r => R.rungs[r].fork) && R.rungs.gate.fid.status === 'guess' && /glass that guides light/.test(document.querySelector('#stackv .sk-sr [data-rung="0"]').getAttribute('aria-label')); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': changing what carries a value to light does not rebuild the atom, the switch and the gate as a guess'));
    /* time: a year, then five, on Every attempt, where fifty years of polish stands (#896): never on Your stack */
    if (await sp.evaluate(() => { const d = document.querySelector('#stackv .sk-dock'); return !!d && getComputedStyle(d).display !== 'none'; })) problems.push(tag + ': fifty years of polish stands on Your stack, not on Every attempt alone');
    await sp.waitForFunction(() => { const v = window.__stack; if (!v.busy() && v.view.level !== 'field') { const b = document.querySelector('#stackv .sk-rail [data-go="field"]'); if (b) b.click(); }
      const d = document.querySelector('#stackv .sk-dock'); return v.view.level === 'field' && !v.busy() && !!d && getComputedStyle(d).display !== 'none'; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': Every attempt does not show fifty years of polish'));
    await sp.waitForFunction(() => { const v = window.__stack, y = v.S.A.year; if (y === 0) { const b = document.querySelector('#stackv .sk-dock .sk-grow1'); if (b && !b.disabled) b.click(); } return v.S.A.year >= 1; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': Grow a year does not grow the new recipe'));
    await sp.waitForFunction(() => { const v = window.__stack; if (v.S.A.year < 6) { if (innerWidth < 760 && !document.getElementById('stackv').classList.contains('more')) { const m = document.querySelector('#stackv .sk-more'); if (m) m.click(); } const b = document.querySelector('#stackv .sk-dock .sk-grow5'); if (b && !b.disabled && v.S.A.year === 1) b.click(); } return v.S.A.year >= 6; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': Five years does not grow it five years'));
    /* the agents propose forks; one taken */
    await sp.waitForFunction(() => { const v = window.__stack, p = document.querySelector('#stackv .sk-cards:not([hidden]) [data-fork="0"]'); if (!p) { const b = document.querySelector('#stackv .sk-dock .sk-ask'); if (b && !b.disabled) b.click(); return false; } return true; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': asking the agents shows no forks'));
    const before = await sp.evaluate(() => JSON.stringify(window.__stack.carry().R.recipe));
    await sp.waitForFunction(b => { const p = document.querySelector('#stackv .sk-cards:not([hidden]) [data-fork="0"]'); if (p) p.click(); return JSON.stringify(window.__stack.carry().R.recipe) !== b; }, before, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': an agent\'s fork taken does not change the recipe'));
    /* the field: out to its niche and every attempt, from the ledger, the address, then back */
    /* (growth stands on Every attempt since #896, and growing may bring the camera in to your niche: out again) */
    await sp.waitForFunction(() => { const v = window.__stack, b = document.querySelector('#stackv .sk-rail [data-go="field"]'); if (!v.busy() && b && (v.view.level !== 'field' || !b.classList.contains('on'))) b.click(); return v.view.level === 'field' && !v.busy() && location.hash === '#/stack/field' && b.classList.contains('on'); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': zooming out does not reach every attempt (#/stack/field)'));
    /* every point is a built recipe or an attempt the ledger keeps in the current season (the lab runs no agent), each
       credited; each niche's champion is a chip someone has built or one of the season's own attempts, never a closed
       season's (#480); a first visit says where the points come from, or that the season has just opened, and a closed
       season's champions are named as history */
    if (!(await sp.evaluate(() => { const F = window.__stack.field(), L = F.POP.filter(a => a.by === 'ledger'), held = F.CEN.champ.flat().filter(c => c && c.d > 0);
      return F.POP.every(a => a.built || a.by === 'ledger') && L.every(a => a.id && a.who) && (!L.length || L.some(a => a.first && a.who)) && held.length > 0 && held.every(c => c.a.built || c.a.mine || L.includes(c.a)); })))
      problems.push(tag + ': the field\'s points do not all come from the ledger\'s current season or built chips, credited, holding its niches with yours');
    await sp.waitForFunction(() => { const el = document.querySelector('#stackv .sk-since'), A = window.__stack.A, L = window.__stack.field().POP.filter(a => a.by === 'ledger' && !a.draft);
      if (!el || el.hidden) return false; const x = el.textContent;
      return (L.length ? /community's ledger/.test(x) : new RegExp('Season ' + A.VERSION + ' has just opened').test(x)) && (A.VERSION === 1 || /champions? of season 1/.test(x)); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the field does not say what changed since your last visit (or, the first time, where its points come from, or that its season has just opened), with the closed seasons\' champions'));
    /* agents explore through the open port, never from the lab */
    await sp.waitForFunction(() => { const v = window.__stack, c = document.querySelector('#stackv .sk-cards:not([hidden]) .sk-port'); if (!c) { const b = document.querySelector('#stackv .sk-explore'); if (innerWidth < 760 && !document.getElementById('stackv').classList.contains('more')) document.querySelector('#stackv .sk-more').click(); if (b && !v.busy()) b.click(); return false; } return /open port/.test(c.textContent) && !!c.querySelector('a[href$="docs/MCP.md"]'); }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': How agents explore does not show the open port'));
    await sp.waitForFunction(() => { const x = document.querySelector('#stackv .sk-cards:not([hidden]) [data-port]'); if (x) x.click(); return document.querySelector('#stackv .sk-cards').hidden; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the open port\'s card does not close'));
    /* the needs grow too (#481): a proposed purpose stands as a column past the six needs; Propose what it is for opens
       its dials, the engine's word on it follows them, and a purpose just past what any recipe does can be kept */
    if (!(await sp.evaluate(() => { const c = window.__stack.purpose().col; return !!c && !!c.e && c.e.kind === 'purpose' && c.best instanceof Map; })))
      problems.push(tag + ': no proposed purpose stands as a column on the field');
    await sp.waitForFunction(() => { const v = window.__stack, c = document.querySelector('#stackv .sk-cards:not([hidden]) .sk-purpose'); if (!c) { const b = document.querySelector('#stackv .sk-propose'); if (innerWidth < 760 && !document.getElementById('stackv').classList.contains('more')) document.querySelector('#stackv .sk-more').click(); if (b && !v.busy()) b.click(); return false; } return c.querySelectorAll('input[type="range"]').length === 10; }, null, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': Propose what it is for does not open its dials'));
    await sp.waitForFunction(() => { const set = (sel, v) => { const el = document.querySelector('#stackv ' + sel); if (el && el.value !== v) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); } };
      set('[data-pf="purpose"]', 'glacier'); set('[data-pf="name"]', 'A glacier logger'); set('[data-pf="what"]', 'A logger frozen into the ice for twenty years, reading exactly.');
      set('[data-pd="w:rugged"]', '1.5'); set('[data-pd="w:energy"]', '0.5'); set('[data-pd="must:rugged"]', '3'); set('[data-pd="must:exact"]', '0.9');
      const pv = document.querySelector('#stackv .sk-pv'), k = document.querySelector('#stackv [data-pkeep]'); return !!pv && pv.classList.contains('ok') && !!k && !k.disabled; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the engine does not find a purpose just past what any recipe does ready to keep'));
    await sp.waitForFunction(() => { const el = document.querySelector('#stackv [data-pd="w:energy"]'); if (el && el.value !== '3') { el.value = '3'; el.dispatchEvent(new Event('input', { bubbles: true })); }
      const pv = document.querySelector('#stackv .sk-pv'), k = document.querySelector('#stackv [data-pkeep]'); return !!pv && !pv.classList.contains('ok') && /easy/i.test(pv.textContent) && k.disabled; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': a purpose made too easy is not refused with the reason as the dial moves'));
    await sp.waitForFunction(() => { const x = document.querySelector('#stackv .sk-cards:not([hidden]) [data-pclose]'); if (x) x.click(); return document.querySelector('#stackv .sk-cards').hidden; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the purpose\'s card does not close'));
    await sp.waitForFunction(() => { const v = window.__stack; if (!v.busy() && v.view.level === 'field') { const b = document.querySelector('#stackv .sk-rail [data-go="niche"]'); if (b && !b.classList.contains('on')) b.click(); } return document.querySelector('#stackv .sk-rail [data-go="niche"]').classList.contains('on'); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the rail does not reach your niche'));
    await sp.waitForFunction(() => { const v = window.__stack; if (!v.busy() && v.view.level !== 'stack') { const b = document.querySelector('#stackv .sk-rail [data-go="stack"]'); if (b) b.click(); } return v.view.level === 'stack' && !v.busy() && location.hash === '#/stack' + (v.A.novelty(v.S.g) || [v.S.F.mat, v.S.F.shape, v.S.F.mech].join('/') !== 'si/fin/therm' ? '?version=' + encodeURIComponent(v.A.keyOf(v.S.g) + ([v.S.F.mat, v.S.F.shape, v.S.F.mech].join('/') !== 'si/fin/therm' ? '@' + [v.S.F.mat, v.S.F.shape, v.S.F.mech].join('/') : '')) : ''); }, null, { timeout: 20000, polling: 500 })
      .catch(async () => problems.push(tag + ': the rail does not bring the camera back to your stack (#/stack, with your recipe as its version once it is not today\'s, #616): ' + await sp.evaluate(() => location.hash)));
    /* a lens repaints the whole stack (#449): Perfect fails paints every plate from the carry, with the gate's own chance
       of a wrong copy, and the plates above it at least as painted; closed again, the stack is plain */
    await sp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false; v.setLens({ rung: 'gate', id: 'perfect' });
      const P = v.paintNow(), R = v.carry().R, g = R.rungs.gate.hands; if (!P || Object.keys(P).length !== 7) return false;
      /* the numbers are the carry's own: the gate's chance as a power of ten, and the plates above at least as painted */
      if (!g) return P.gate.v === null; const k = Math.log10(g.fail);
      return (k <= -40 ? P.gate.say === 'rarer' : k >= -3 ? P.gate.say === 'pct' : P.gate.n === Math.round(-k)) && (P.chip.v == null || P.chip.v >= P.gate.v - 1e-9); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': Perfect fails does not repaint every plate from the carry'));
    await sp.waitForFunction(() => { const v = window.__stack; v.setLens(null); return v.paintNow() === null; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': closing the lens does not leave the stack plain'));
    /* two lenses held (#449): a chain numbers the rungs it climbs; a fork splits the plates by a line with its handle,
       the other side its own carry; the front is the field for two needs in the card. Then put down */
    await sp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false; v.setLens({ rung: 'gate', id: 'dig', pair: 'physics' }); const P = v.pair();
      return !!P && P.shape === 'chain' && P.chain.steps.length >= 5 && P.chain.steps.every((s, i) => s.k === i + 1); }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': two lenses held as a chain do not number the rungs they climb'));
    await sp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false; v.setLens({ rung: 'block', id: 'geo', pair: 'line' }); const P = v.pair(), h = document.querySelector('#stackv .sk-split');
      if (!P || P.shape !== 'fork' || !h || h.hidden) return false; v.setSplit(0.3); return P.gene === 'where' && P.option !== v.S.g.where && P.right.block.v !== P.left.block.v && h.getAttribute('aria-valuenow') === '30'; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': a fork held does not split the plates by a line with its handle, each side its own carry'));
    await sp.waitForFunction(() => { const v = window.__stack, o = v.A.OPTIONS.where.find(x => x !== v.S.g.where && x !== v.A.TODAY.where); v.setForkOpt('where', o); v.setLens({ rung: 'block', id: 'geo', pair: 'line' }); const P = v.pair(); return !!P && P.option === o; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': the fork\'s other option cannot be chosen'));
    await sp.waitForFunction(() => { const v = window.__stack; v.setLens({ rung: 'machine', id: 'geo', pair: 'eff' }); const P = v.pair(); return !!P && P.shape === 'front' && P.front.front.length >= 1 && P.front.na !== P.front.nb; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': a front held is not the field for two needs'));
    await sp.waitForFunction(() => { const v = window.__stack; v.setLens(null); return v.pair() === null && document.querySelector('#stackv .sk-split').hidden; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': putting two lenses down does not leave the stack plain'));
    /* the keyboard: the mirror's plots move under the arrows and Enter opens one */
    await sp.evaluate(() => { window.__stack.goField(); });
    await sp.waitForFunction(() => !window.__stack.busy() && window.__stack.view.level === 'field', null, { timeout: 20000 }).catch(() => {});
    const l0 = await sp.evaluate(() => { const b = document.querySelector('#stackv .sk-plot'); b.focus(); return b.getAttribute('aria-label'); });
    await sp.keyboard.press('ArrowRight');
    await sp.waitForFunction(l0 => { const b = document.querySelector('#stackv .sk-plot'); return !!b && document.activeElement === b && b.getAttribute('aria-label') !== l0; }, l0, { timeout: 10000 })
      .catch(() => problems.push(tag + ': the arrows do not move between the plots of the field'));
    await sp.keyboard.press('ArrowLeft'); await sp.keyboard.press('Enter');
    await sp.waitForFunction(() => window.__stack.view.level === 'stack', null, { timeout: 20000 })
      .catch(() => problems.push(tag + ': Enter on a plot does not open its stack'));
    /* leaving: the address moves on, and the stack is hidden */
    await sp.evaluate(() => { location.hash = '#/island'; });
    await sp.waitForFunction(() => document.getElementById('stackv').hidden && !document.getElementById('mapCanvas').hidden, null, { timeout: 60000 })
      .catch(() => problems.push(tag + ': leaving for the island does not hide the stack'));
    await sp.close();
    /* a later visit: what this browser kept then (no attempts seen, every niche someone else's) against the ledger now */
    const lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    lp.on('pageerror', e => problems.push(tag + ' (later visit): ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang');
      const champ = {}; for (const n of ['any', 'model', 'hearing', 'wildfire', 'rover', 'radio']) for (const d of [1, 2, 3, 4]) champ[n + '.' + d] = 'nobody-before';
      localStorage.setItem('osl-stack-seen', JSON.stringify({ at: '2026-11-20', ids: [], champ })); } catch (e) { /* no storage */ } });
    await lp.goto(base + 'index.html#/stack/field');
    /* kept before seasons were kept, so in the first: in a later season, it says the season closed and deposes nobody */
    await lp.waitForFunction(() => { const el = document.querySelector('#stackv .sk-since'); if (!window.__stack || !el || el.hidden) return false; const x = el.textContent, v = window.__stack.A.VERSION;
      return /since your last visit/i.test(x) && (v === 1 ? /new attempts/.test(x) && /deposed/.test(x) : new RegExp('season 1 has closed and season ' + v + ' has opened').test(x) && !/deposed/.test(x)); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': a later visit does not say what changed since: the attempts kept and the champions deposed, or the season closed'));
    const season = await lp.evaluate(() => (window.__stack ? window.__stack.A.VERSION : 1));
    await lp.close();
    /* a visit kept in this season, every niche someone else's: the champions deposed since, and the attempts kept if any */
    const lq = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    lq.on('pageerror', e => problems.push(tag + ' (later visit, same season): ' + e.message));
    await lq.addInitScript(v => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang');
      const champ = {}; for (const n of ['any', 'model', 'hearing', 'wildfire', 'rover', 'radio']) for (const d of [1, 2, 3, 4]) champ[n + '.' + d] = 'nobody-before';
      localStorage.setItem('osl-stack-seen', JSON.stringify({ at: '2026-11-20', season: v, ids: [], champ })); } catch (e) { /* no storage */ } }, season);
    await lq.goto(base + 'index.html#/stack/field');
    await lq.waitForFunction(() => { const el = document.querySelector('#stackv .sk-since'); if (!window.__stack || !el || el.hidden) return false; const x = el.textContent, L = window.__stack.field().POP.filter(a => a.by === 'ledger' && !a.draft);
      return /since your last visit/i.test(x) && /deposed/.test(x) && (!L.length || /new attempt/.test(x)) && !/has closed/.test(x); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': a later visit in the same season does not say the attempts kept and the champions deposed since'));
    await lq.close();
    /* the 2026 landmarks (#495): each built point's outline is the evidence behind its numbers, read from its facts' kinds,
       and a maker's claim never draws as independent; the wafer and the LPU share one point, and opening it shows both,
       each with its status and its evidence; the model wired into a chip stands on the field */
    {
      const mp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      mp.on('pageerror', e => problems.push(tag + ' (landmarks): ' + e.message));
      await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-stack-seen'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await mp.goto(base + 'index.html#/stack/field');
      /* the facts' kinds, as facts.json says them */
      await mp.evaluate(() => fetch('src/data/facts.json').then(r => r.json()).then(j => { window.__mfacts = Object.fromEntries(j.facts.map(f => [f.id, f.kind])); })).catch(() => {});
      const drawn = await mp.waitForFunction(() => {
        const v = window.__stack, K = window.__mfacts; if (!v || !K || v.busy() || v.view.level !== 'field') return null;
        const L = v.landmarks(), O = v.outlines(), wafer = L.find(p => p.ids.includes('wafer') && p.ids.includes('lpu')), hc1 = L.find(p => p.ids.includes('hc1'));
        /* the model wired into a chip stands on the field; its plot is drawn only in the needs it can serve, which a phone
           may have panned away from */
        if (!wafer || !hc1 || !O[wafer.key]) return null;
        const ids = { wafer: 'cerebras-cs4', lpu: 'groq3-lpu', hc1: 'taalas-hc1' };
        const bad = L.filter(p => O[p.key] && p.ids.some(id => K[ids[id]] === 'claim') && O[p.key] === 'independent').map(p => p.key);
        return { bad, wafer: O[wafer.key], hc1: O[hc1.key] || 'claim', key: wafer.key };
      }, null, { timeout: 60000, polling: 500 }).then(x => x.jsonValue(), () => null);
      if (!drawn) problems.push(tag + ': the field does not draw the 2026 landmarks (the wafer and the LPU on one point, the model wired into a chip) with their outlines');
      else {
        if (drawn.bad.length || drawn.wafer !== 'claim' || drawn.hc1 !== 'claim') problems.push(tag + ': a maker\'s claim is drawn as stronger evidence on the field: ' + JSON.stringify(drawn));
        const card = await mp.waitForFunction(key => { const v = window.__stack; if (v.busy()) return null;
          if (v.view.level === 'field') { const p = v.plotOf(key); v.goStack(p.n, p.ri, 0); return null; }
          const c = v.card(); return /wafer-scale/i.test(c) && /language processing unit/i.test(c) && (c.match(/maker's claim/g) || []).length >= 2 ? c : null; }, drawn.key, { timeout: 30000, polling: 500 }).then(x => x.jsonValue(), () => null);
        if (!card) problems.push(tag + ': opening the wafer\'s point does not show both the wafer and the LPU, each with its status and evidence');
      }
      await mp.close();
    }
    /* Grow an architecture, played in the stack's Do (#450; moved here from the architecture lab's own checks): its two
       goals in the card, a recipe nobody has built grown to win one need (the challenge won), two forks making a family
       tree of three, the curve of attempts, a node tapped starting again from it, and the attempt kept in the ledger */
    if (w === 1280) {
      const gp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      gp.on('pageerror', e => problems.push(tag + ' (grow): ' + e.message));
      await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await gp.goto(base + 'index.html#/stack');
      const G = '#stackv .skframe .sk-growd ';
      await gp.waitForFunction(G => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false;
        if (!document.querySelector(G)) { const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d) d.click(); return false; }
        return !!document.querySelector(G + '[data-sk-goal="archniche"]') && !!document.querySelector(G + '[data-sk-goal="archspread"]'); }, G, { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': the stack\'s Do does not hold Grow an architecture\'s two goals'));
      await gp.waitForFunction(G => { const v = window.__stack, A = v.A, st = v.S.A;
        if (document.querySelector(G + '[data-sk-goal="archniche"][data-won]')) return true;
        /* flow, not in: since season 3 (#700) computing in the memory runs on its measured 1.63, and in/charge/graph/stack
           no longer wins a need within 25 years this way; flow/charge/graph/stack wins a large model in 15 */
        if (st.g.where !== 'flow' || st.g.told !== 'graph' || st.g.shape !== 'stack') { v.setGene('where', 'flow'); v.setGene('told', 'graph'); v.setGene('shape', 'stack'); return false; }
        if (st.year >= 25) { v.setGene('shape', 'few'); v.setGene('shape', 'stack'); return false; }
        const sug = A.suggest(st, 'archniche').dirs; v.S.focus = (st.year < 10 ? ['people'] : []).concat(sug).slice(0, 2); v.grow(5);
        return false; }, G, { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': a recipe nobody has built, grown on the stack, does not win An architecture nobody has built'));
      const n0 = await gp.evaluate(G => document.querySelectorAll(G + '.sk-tree [data-sk-node]').length, G);
      await gp.waitForFunction(([G, n0]) => { const v = window.__stack, n = document.querySelectorAll(G + '.sk-tree [data-sk-node]').length;
        if (n >= n0 + 2) return true; if (n === n0) v.setGene('shape', 'grid'); else v.setGene('carrier', 'light'); return false; }, [G, n0], { timeout: 30000, polling: 1000 })
        .catch(() => problems.push(tag + ': two forks on the stack do not grow its family tree by two'));
      await gp.waitForFunction(G => !!document.querySelector(G + '.sk-curve svg .cv'), G, { timeout: 20000, polling: 1000 })
        .catch(() => problems.push(tag + ': the curve of attempts is not drawn in the stack\'s Do'));
      await gp.waitForFunction(G => { const cur = document.querySelector(G + '.sk-keep, ' + G + '.sk-kept'); if (!cur) { window.__stack.grow(1); return false; }
        if (document.querySelector(G + '.sk-kept .slip')) return true; const n = document.querySelector(G + '.sk-keep [data-sign]'); if (n && !n.value) n.value = 'Smoke';
        const b = document.querySelector(G + '[data-sk-keep]'); if (b) b.click(); return false; }, G, { timeout: 30000, polling: 1000 })
        .catch(async () => problems.push(tag + ': an attempt grown on the stack cannot be kept in the ledger: ' + await gp.evaluate(G => (document.querySelector(G + '.sk-keep .bad') || {}).textContent || 'no keep', G)));
      await gp.waitForFunction(G => { const ns = document.querySelectorAll(G + '.sk-tree [data-sk-node]'), cur = document.querySelector(G + '.sk-tree [data-sk-node].cur');
        if (!window.__n0) { window.__n0 = ns.length; const a = document.querySelector(G + '.sk-tree [data-sk-node="0"]'); if (a) a.dispatchEvent(new MouseEvent('click', { bubbles: true })); return false; }
        return ns.length === window.__n0 + 1 && !!cur && +cur.dataset.skNode === window.__n0 && window.__stack.S.A.year === 0; }, G, { timeout: 20000, polling: 1000 })
        .catch(() => problems.push(tag + ': a node of the stack\'s family tree does not start again from it'));
      await gp.close();
    }
    /* out and up from the dive's chip (#450, docs/PATH.md "How it joins the lab"): the dive's chip at rest offers the way up
       your stack; taken, the stack opens on its chip's rung and rises to the machine, as used, its card on Look with the
       rung's controls out of the picture; the stack's own way up then reaches the mind */
    {
      const rp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      rp.on('pageerror', e => problems.push(tag + ' (rise): ' + e.message));
      await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await rp.goto(base + 'index.html#/dive/chip');
      const up = await rp.waitForFunction(() => { const a = document.querySelector('#diveui > .riseup'); return !!a && !a.hidden && a.getAttribute('href') === '#/stack/machine' && a.getBoundingClientRect().width > 0; }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
      if (!up) problems.push(tag + ': the dive\'s chip does not offer the way out and up your stack');
      else {
        await rp.waitForFunction(() => { const v = window.__stack;
          if (/^#\/dive\//.test(location.hash)) { const a = document.querySelector('#diveui > .riseup:not([hidden])'); if (a) a.click(); return false; }
          const ctl = document.querySelector('#stackv .sk-ctl');
          return !!v && location.hash === '#/stack/machine' && v.view.level === 'rung' && v.view.i === 5 && !v.busy() && !document.getElementById('stackv').hidden &&
            !!document.querySelector('#stackv .skframe .modes3 [data-mode="look"][aria-selected="true"]') && (!ctl || !!ctl.closest('.dockwrap')); }, null, { timeout: 60000, polling: 1000 })
          .catch(async () => problems.push(tag + ': out and up from the dive\'s chip does not land on your stack\'s machine with its card on Look: ' + await rp.evaluate(() => location.hash + ' ' + JSON.stringify(window.__stack && window.__stack.view))));
        await rp.waitForFunction(() => { const v = window.__stack; if (!v) return false;
          if (location.hash === '#/stack/mind' && v.view.i === 6) return true;
          if (!v.busy() && v.view.i === 5) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
          return false; }, null, { timeout: 30000, polling: 1000 })
          .catch(() => problems.push(tag + ': from the machine the dive rose to, the way up does not reach the mind'));
      }
      await rp.close();
    }
    /* one world in your stack (#573, #574, #575): along turns every plate's material (as designed, made, used: at once when
       still); matter is clean, the switch faint and the rungs above grainy, with the model horizon between the switch and
       the gate, its words on the picture; the mind's beat is even on the lab's example and falters at 0.32 V, the mind
       right 24% of the time and the break starting at the gate, no pulses when still; focused on the gate, the beat is
       still shown at the top */
    {
      const op = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      op.on('pageerror', e => problems.push(tag + ' (one world): ' + e.message));
      await op.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await op.goto(base + 'index.html#/stack');
      const ready = await op.waitForFunction(() => { const v = window.__stack; return !!v && !!v.beat && v.view.level === 'stack' && !v.busy() && v.plates().length === 7; }, null, { timeout: 60000, polling: 500 }).then(() => true, () => false);
      if (!ready) problems.push(tag + ': your stack does not open for the one-world checks');
      else {
        await op.waitForFunction(() => { const v = window.__stack, b = v.beat(), hz = v.horizon(), g = v.grains(), el = document.querySelector('#stackv .sk-horiz');
          return !b.falters && !b.wreck && b.clean === 1 && b.cracks.length === 0 && !!b.at && !!hz && hz.below === 'switch' && hz.above === 'gate' && g.atom === 0 && g.switch > 0 && g.switch < g.gate && g.mind === g.gate && !!el && !el.hidden; }, null, { timeout: 20000, polling: 500 })
          .catch(async () => problems.push(tag + ': the stack does not beat evenly on the lab\'s example with clean matter, a faint switch, grainy rungs above and the horizon between the switch and the gate: ' + await op.evaluate(() => JSON.stringify([window.__stack.beat(), window.__stack.horizon(), window.__stack.grains()]))));
        await op.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'design') { v.setFace('design'); return false; } return v.materials().every(m => m === 0) && !v.horizon(); }, null, { timeout: 20000, polling: 500 })
          .catch(() => problems.push(tag + ': along to as designed does not turn every plate\'s material to a drawn line'));
        await op.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'use') { v.setFace('use'); return false; } return v.materials().every(m => m === 2); }, null, { timeout: 20000, polling: 500 })
          .catch(() => problems.push(tag + ': along back to as used does not light every plate'));
        await op.waitForFunction(() => { const v = window.__stack; if (Math.abs(v.S.F.V - 0.32) > 1e-6) { v.setFine('V', 0.32); return false; } const b = v.beat();
          return b.falters && !b.wreck && Math.round(b.right * 100) === 24 && b.from === 'gate' && b.cracks.length >= 1 && b.cracks.length <= 3 && Object.keys(b.pulses).length === 0 && !!document.querySelector('#stackv .sk-beat.bad:not([hidden])'); }, null, { timeout: 20000, polling: 500 })
          .catch(async () => problems.push(tag + ': at 0.32 V the mind\'s beat does not falter at 24% right with its break from the gate (and no pulses when still): ' + await op.evaluate(() => JSON.stringify(window.__stack.beat()))));
        await op.waitForFunction(() => { const v = window.__stack; if (v.view.level !== 'rung' || v.view.i !== 2) { if (!v.busy()) v.goRung(2); return false; } if (v.busy()) return false;
          const b = v.beat(), el = document.querySelector('#stackv .sk-beat'); return (b.at === 'top' || b.at === 'head') && !!el && !el.hidden && el.getBoundingClientRect().top < innerHeight / 2; }, null, { timeout: 30000, polling: 500 })
          .catch(async () => problems.push(tag + ': focused on the gate, the mind\'s beat is not shown at the top: ' + await op.evaluate(() => JSON.stringify(window.__stack.beat()))));
      }
      await op.close();
    }
    /* the two lenses added on 28 November repaint every plate with their own paint (#567): Emergence by the switches
       each rung joins, more joined higher up; Body and world by the share of each rung's energy carrying data in and out */
    {
      const lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      lp.on('pageerror', e => problems.push(tag + ' (two lenses): ' + e.message));
      await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await lp.goto(base + 'index.html#/stack');
      await lp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false; v.setLens({ rung: 'gate', id: 'emerge' }); const P = v.paintNow();
        return !!P && Object.keys(P).length === 7 && P.atom.say === 'gap' && P.gate.say === 'gate' && P.chip.v > P.gate.v && P.machine.v >= P.chip.v; }, null, { timeout: 60000, polling: 500 })
        .catch(() => problems.push(tag + ': Emergence does not repaint every plate by the parts each rung joins'));
      await lp.waitForFunction(() => { const v = window.__stack; v.setLens({ rung: 'chip', id: 'body' }); const P = v.paintNow(), R = v.carry().R;
        return !!P && Object.keys(P).length === 7 && P.switch.say === 'inside' && P.block.say === 'edge' && P.block.n === Math.round(R.rungs.block.hands.moving * 100); }, null, { timeout: 20000, polling: 500 })
        .catch(() => problems.push(tag + ': Body and world does not repaint every plate by the carry\'s moving'));
      await lp.close();
    }
  }
  await carried();
  await moved();
  await verdict();
  await phonePlates();
  await ghost();
  await ledgerFork();
  await printRoute();
  await guesses();
  await yourSwitch();
  await ripple();
  await backPower();
  await evidence();
  await landmarkEvidence();
  await source();
  await perBillion();
  await roomBesideCard();
  await timeOnTheStack();
  await selfOnTheStack();
  await mapOfTheFuture();
  await callFirst();
  await levelStrip();
  await togetherDoors();
  await graveyard();
  await gravesOnField();
  await memBeside();
  await memDevice();
}

/* hold means carry (#579): from the first page's last block, holding its picture carries the square into your stack with
   no cut. The square is in view at every frame until the stack has it, the stack opens on your chip's rung with the
   square in its address (?thing=square), and the square settles onto the chip's plate and goes. In the stack, holding
   picks up your chip */
async function carried() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the carry ' + w, cp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: w < 500 });
    cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); } catch (e) { /* no storage */ } });
    await cp.goto(base + 'index.html#/hold/end');
    const ready = await cp.waitForFunction(() => { const p = document.querySelector('#hd-root .dblk .plate[data-id="island"]'); return !!window.__hold && !window.__hold.state().fly && !!p && !!p.querySelector('.goin') && p.getBoundingClientRect().width > 100; }, null, { timeout: 30000 }).then(() => true, () => false);
    if (!ready) { problems.push(tag + ': the first page\'s last block does not open with your stack'); await cp.close(); continue; }
    /* a watcher at every frame: from the press until the stack has the square, the square is on the screen */
    await cp.evaluate(() => { const W = window.__carryW = { frames: 0, gaps: 0, took: false };
      const tick = () => { const ov = document.getElementById('hd-carry'), v = document.getElementById('stackv');
        if (ov) { const r = ov.querySelector('.hc-p.ch').getBoundingClientRect(); W.frames++; if (!(r.width > 20 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight)) W.gaps++; }
        else if (W.frames) { W.took = !!v && !v.hidden; return; }
        requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      const p = document.querySelector('#hd-root .dblk .plate[data-id="island"]'); p.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); });
    /* with a question open on the page as you held (#616), it comes too (?q=): its lens on, at the rung where it bites */
    const done = await cp.waitForFunction(() => { const W = window.__carryW, s = window.__stack; if (!W.took || !s || s.view.level !== 'rung') return false;
      const q = /^#\/(?:on\/[^/]+\/)?stack\/([a-z]+)\?thing=square&q=([a-z]+)$/.exec(location.hash), l = s.lens();
      return q ? !!l && l.id === q[2] && l.rung === q[1] && s.view.i === ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'].indexOf(q[1]) : s.view.i === 4 && location.hash === '#/stack/chip?thing=square'; }, null, { timeout: 40000, polling: 200 }).then(() => true, () => false);
    await cp.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    const W = await cp.evaluate(() => window.__carryW);
    if (!done) problems.push(tag + ': holding the last block does not carry the square into your stack, on your chip\'s rung (#/stack/chip?thing=square), or with the question open, on the rung where it bites with its lens on: ' + await cp.evaluate(() => location.hash + ' ' + JSON.stringify(window.__stack && window.__stack.lens())));
    else if (W.gaps || W.frames < 10) problems.push(tag + ': the square leaves the screen during the carry (' + W.gaps + ' of ' + W.frames + ' frames)');
    /* in the stack, a press held on the picture picks up your chip */
    if (done && w > 500) {
      const at = await cp.evaluate(() => { const c = document.querySelector('#stackv .sk-world').getBoundingClientRect(); return [c.left + c.width * .3, c.top + c.height * .5]; });
      await cp.mouse.move(at[0], at[1]); await cp.mouse.down();
      await cp.waitForFunction(() => window.__stack.held(), null, { timeout: 5000 }).catch(() => problems.push(tag + ': holding the stack does not pick up your chip'));
      await cp.mouse.up();
      await cp.waitForFunction(() => !window.__stack.held(), null, { timeout: 5000 }).catch(() => problems.push(tag + ': letting go does not put your chip down'));
    }
    await cp.close();
  }
}

/* what moved most (#576): letting go of the voltage dial at 0.32 V shows two figures beside their rungs (the gate's copies
   wrong, moved most, and the mind's answers a second), each in words, and they fade */
async function moved() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: what moved most ' + w, mp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await mp.goto(base + 'index.html#/stack');
    /* the switch rung open, its dial in the card's Do */
    const dial = await mp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false;
      if (Math.abs(v.S.F.V - 0.7) > 1e-6) { v.setFine('V', 0.7); return false; }
      if (v.view.level !== 'rung' || v.view.i !== 1) { v.goRung(1); return false; }
      const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; }
      return !!document.querySelector('#stackv #sk-volt'); }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
    if (!dial) { problems.push(tag + ': the switch rung does not open with its voltage dial'); await mp.close(); continue; }
    /* the dial taken to 0.32 V and let go (redone until the figures stand) */
    const shown = await mp.waitForFunction(() => { const v = window.__stack, D = v.diffs();
      if (!D.on || D.items.length !== 2) { const s = document.querySelector('#stackv #sk-volt'); if (s && !v.busy()) { s.focus(); s.value = '0.7'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));
        s.value = '0.32'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); } return null; }
      const ok = D.items.every(d => d.text.length > 8 && /[a-z]/.test(d.text) && d.w > 0 && d.x > 0 && d.x < innerWidth && d.y > 0 && d.y < innerHeight);
      return ok ? D.items.map(d => d.rung) : null; }, null, { timeout: 30000, polling: 700 }).then(r => r.jsonValue(), () => null);
    if (!shown) problems.push(tag + ': letting go of the voltage dial does not show two figures in words beside their rungs: ' + await mp.evaluate(() => JSON.stringify(window.__stack.diffs())));
    else {
      if (shown.join() !== 'gate,mind') problems.push(tag + ': at 0.32 V what moved most is not the gate\'s copies wrong, then the mind\'s answers a second: ' + shown.join());
      await mp.waitForFunction(() => !window.__stack.diffs().on, null, { timeout: 20000, polling: 500 })
        .catch(() => problems.push(tag + ': the figures of what moved most do not fade'));
    }
    await mp.close();
  }
}

/* tried or verified (#796): the voltage let go at 1 V from the lab's example doubles the clock, and the engine's verdict
   stands drawn both ways together: its heat a wall standing on the machine's plate (the limit), and the trade-off, the
   machine's instructions a second down 10%, in red on its rung */
async function verdict() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the verdict ' + w, vp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    vp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await vp.addInitScript(th => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', th); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } }, scheme);
    await vp.goto(base + 'index.html#/stack');
    const got = await vp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack' || v.plates().length !== 7) return null;
      const D = v.verdict();
      if (!D || Math.abs(v.S.F.V - 1) > 1e-6) { v.setFine('V', 0.7); v.letGo('V', 1); return null; }
      const red = c => { const m = /([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c); if (!m) return false; const k = /color\(/.test(c) ? 255 : 1, [r, g, b] = [+m[1] * k, +m[2] * k, +m[3] * k]; return r > g + 50 && r > b + 50; };
      const wall = D.drawn.find(d => !d.was), cost = D.costs.find(c => c.rung === 'machine' && c.field === 'ips');
      if (!D.on || !wall || !wall.plate || !cost) return null;
      const stands = wall.rung === 'machine' && Math.abs(wall.y1 - wall.plate.front) < 3 && wall.x0 >= wall.plate.x0 - 2 && wall.x1 <= wall.plate.x1 + 2 && wall.y0 < wall.plate.back;
      const seen = cost.w > 0 && cost.x > 0 && cost.x < innerWidth && cost.y > 0 && cost.y < innerHeight;
      return { verdict: D.verdict, by: D.walls[0] && D.walls[0].by, stands, seen, red: red(cost.color) && red(wall.fill), line: D.line.length > 10 }; }, null, { timeout: 60000, polling: 700 }).then(r => r.jsonValue(), () => null);
    if (!got) problems.push(tag + ': letting the voltage go at 1 V does not stand a verdict with a wall and the machine\'s cost: ' + await vp.evaluate(() => JSON.stringify(window.__stack && window.__stack.verdict())));
    else if (got.verdict !== 'moved' || got.by !== 'heat' || !got.stands || !got.seen || !got.red || !got.line)
      problems.push(tag + ': at 1 V the verdict is not drawn both ways (its heat a wall standing on the machine, the machine\'s instructions a second in red on its rung, the line said): ' + JSON.stringify(got));
    /* on a phone (#821): the wall's name stands clear of every plate but its own rung's (the mind's above all), and the
       verdict's line under the atom clears the atom plate's lower edge, with a gap of 2 px at least */
    if (got && w < 500) {
      const fit = await vp.waitForFunction(() => { const v = window.__stack, D = v.verdict(); if (!v || v.busy() || !D || Math.abs(v.S.F.V - 1) > 1e-6) { if (v && !v.busy()) { v.setFine('V', 0.7); v.letGo('V', 1); } return null; }
        const RK = ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'], P = v.plates(), b = document.querySelector('#stackv').getBoundingClientRect(), tag = document.querySelector('#stackv .sk-vd-wall:not(.was)'), line = document.querySelector('#stackv .sk-vd-line');
        if (!D.on || P.length !== 7 || !tag || !line || !tag.getBoundingClientRect().width) return null;
        const t = tag.getBoundingClientRect(), l = line.getBoundingClientRect(), own = RK.indexOf(tag.dataset.rung), hit = [];
        P.forEach((p, i) => { if (i === own) return; const x0 = p.x + b.left, x1 = p.x + p.w + Math.max(0, p.skew) + b.left, y0 = p.y - p.d + b.top, y1 = p.y + b.top;
          if (t.left < x1 && t.right > x0 && t.top < y1 + 2 && t.bottom > y0 - 2 && !(t.top >= y1 + 2 || t.bottom <= y0 - 2)) hit.push(RK[i]); });
        const atom = P[0].y + b.top; return { hit, gap: Math.round(l.top - atom), own: tag.dataset.rung }; }, null, { timeout: 30000, polling: 700 }).then(r => r.jsonValue(), () => null);
      if (!fit || fit.hit.length || fit.gap < 2) problems.push(tag + ': on a phone the wall\'s name covers another rung\'s plate, or the verdict line does not clear the atom plate by 2 px: ' + JSON.stringify(fit));
    }
    await vp.close();
  }
}

/* the phone's simpler stack (#603, docs/PHONE.md): at 390 px, day and night, every rung a whole plate on the screen with
   its one readout on its own plate, the rail folded into a select in one row with the faces, and the picture keeping at
   least half the screen above the card at rest */
async function phonePlates() {
  const { browser3d, base, problems } = S;
  for (const scheme of ['light', 'dark']) {
    const tag = 'stack: the phone\'s plates (' + scheme + ')', pp = await browser3d.newPage({ viewport: { width: 390, height: 844 }, colorScheme: scheme, reducedMotion: 'reduce', hasTouch: true });
    pp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await pp.addInitScript(th => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', th); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } }, scheme);
    await pp.goto(base + 'index.html#/stack');
    const res = await pp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return null;
      const P = v.plates(), RB = v.readouts(), sh = document.querySelector('#stackv .skframe .dockwrap'), sel = document.querySelector('#stackv .sk-railsel'), fc = document.querySelector('#stackv .sk-faces');
      if (P.length !== 7 || !sh || !sel || !fc) return null;
      const card = sh.getBoundingClientRect().top, s = sel.getBoundingClientRect(), f = fc.getBoundingClientRect(), out = [];
      P.forEach((p, i) => { if (p.x < 0 || p.x + p.w + Math.max(p.skew, 0) > innerWidth || p.y - p.d < 0 || p.y > card) out.push('rung ' + i + ' not whole');
        const r = RB[i]; if (!r) out.push('rung ' + i + ' has no readout'); else if (r[1] < p.y - p.d - 2 || r[3] > p.y + 8 || r[0] < p.x - 2) out.push('readout ' + i + ' off its plate'); });
      if (card < innerHeight / 2) out.push('the card takes more than half the screen');
      if (!(s.width > 0 && f.width > 0 && Math.abs(s.top - f.top) < 6 && s.right <= f.left)) out.push('the rail and the faces are not one row');
      return out.length ? (window.__ppLast = out.join('; '), null) : true; }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
    if (!res) problems.push(tag + ': ' + await pp.evaluate(() => window.__ppLast || 'your stack does not open'));
    /* the select moves along the rail: Every attempt, then back to your stack */
    if (res) {
      await pp.waitForFunction(() => { const v = window.__stack, s = document.querySelector('#stackv .sk-railsel'); if (!v.busy() && v.view.level !== 'field') { s.value = 'field'; s.dispatchEvent(new Event('change', { bubbles: true })); } return v.view.level === 'field' && !v.busy() && s.value === 'field'; }, null, { timeout: 20000, polling: 500 })
        .catch(() => problems.push(tag + ': the rail\'s select does not open every attempt'));
      await pp.waitForFunction(() => { const v = window.__stack, s = document.querySelector('#stackv .sk-railsel'); if (!v.busy() && v.view.level !== 'stack') { s.value = 'stack'; s.dispatchEvent(new Event('change', { bubbles: true })); } return v.view.level === 'stack' && !v.busy() && s.value === 'stack'; }, null, { timeout: 20000, polling: 500 })
        .catch(() => problems.push(tag + ': the rail\'s select does not come back to your stack'));
    }
    await pp.close();
  }
}

/* the lab's ghost run (#615, src/engines/thread.js): on the lab's example its first link stands beside the switch as a
   dotted dial; taken, the voltage is 0.40 V, the switch rung is in view and the ghost has moved on to the edge, at the
   gate; a change of your own that leaves the edge nothing to change makes it follow your machine to the wreck */
async function ghost() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the lab\'s ghost run ' + w, gp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    gp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await gp.goto(base + 'index.html#/stack');
    const first = await gp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false; const g = v.ghost(), b = document.querySelector('#stackv .sk-ghost');
      return !!g && g.on && g.id === 'lower' && g.rung === 'switch' && g.x > 0 && g.x < innerWidth && g.y > 0 && g.y < innerHeight && !!b.querySelector('.sk-gd .tr') && !!b.getAttribute('aria-label') && Math.abs(v.S.F.V - 0.7) < 1e-6; }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
    if (!first) { problems.push(tag + ': the lab\'s example does not show the ghost\'s first link as a dotted dial beside the switch: ' + await gp.evaluate(() => JSON.stringify(window.__stack && window.__stack.ghost()))); await gp.close(); continue; }
    /* taken by its own button (redone while the voltage has not moved) */
    const took = await gp.waitForFunction(() => { const v = window.__stack, g = v.ghost();
      if (Math.abs(v.S.F.V - 0.7) < 1e-6) { const b = document.querySelector('#stackv .sk-ghost'); if (b && !v.busy()) b.click(); return false; }
      const P = v.plates()[1], inView = v.view.level !== 'field' && !!P && P.y - P.d > 0 && P.y < innerHeight && P.x < innerWidth && P.x + P.w > 0;
      return Math.abs(v.S.F.V - 0.40) < 1e-6 && inView && !!g && g.on && g.id === 'edge' && g.rung === 'gate' && v.taken().join() === 'lower'; }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
    if (!took) { problems.push(tag + ': taking the ghost does not set 0.40 V, show the switch and move the ghost on to the edge: ' + await gp.evaluate(() => JSON.stringify({ V: window.__stack.S.F.V, view: window.__stack.view, g: window.__stack.ghost() }))); await gp.close(); continue; }
    /* your own hand at 0.35 V: the edge has nothing left to change, the ghost follows your machine to the wreck */
    await gp.waitForFunction(() => { const v = window.__stack, g = v.ghost(); if (Math.abs(v.S.F.V - 0.35) > 1e-6) { v.setFine('V', 0.35); return false; } return !!g && g.id === 'wreck' && g.rung === 'mind'; }, null, { timeout: 20000, polling: 700 })
      .catch(() => problems.push(tag + ': after your own change to 0.35 V the ghost does not follow your machine to the wreck'));
    await gp.close();
  }
}

/* the ledger's forks among the agents' (#823): a fork kept in the ledger at your recipe (a settled entry, the fixture
   given to the view's ask) shows beside the engine's forks with who proposed it and how AI was used, and Take it grows
   your attempt along it. Desktop at night, phone by day */
async function ledgerFork() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: a fork from the ledger ' + w, fp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await fp.goto(base + 'index.html#/stack');
    /* asked with the fixture (redone until the card is drawn): a fork of the shape, at the recipe you stand at, two genes
       from today's */
    const card = await fp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return null;
      const el = document.querySelector('#stackv .sk-cards:not([hidden]) .sk-prop.led[data-led="2026-12-03-try-smoke-fork-a1b2"]');
      /* a recipe two genes from today's, so the engine proposes forks too */
      if (v.A.novelty(v.S.g) < 2) { v.setGene('carrier', 'spikes'); v.setGene('told', 'events'); return null; }
      if (!el) { const g = v.S.A.g, option = v.A.OPTIONS.shape.find(o => o !== g.shape);
        v.ask([{ id: '2026-12-03-try-smoke-fork-a1b2', kind: 'try', by: 'Smoke agent', made: 'ai', ai: 'A smoke test fixture, proposed by no model.', facts: { fork: { of: 'none', at: 1, gene: 'shape', option, from: v.A.keyOf(g) } } }]); return null; }
      /* in sight: slid into the hand's row if the row slides, the row inside the window */
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const r = el.getBoundingClientRect(), hand = el.parentNode.getBoundingClientRect();
      return { text: el.textContent, option: v.proposals().find(p => p.ledger) && v.proposals().find(p => p.ledger).option, engine: v.proposals().filter(p => !p.ledger).length, inView: r.width > 0 && r.left >= hand.left - 1 && r.right <= hand.right + 1 && hand.left >= -1 && hand.right <= innerWidth + 1 }; }, null, { timeout: 40000, polling: 600 }).then(x => x.jsonValue(), () => null);
    if (!card) { problems.push(tag + ': asking the agents with a ledger fork at your recipe does not show its card'); await fp.close(); continue; }
    if (!/Smoke agent/.test(card.text) || !/smoke test fixture/.test(card.text) || !card.engine || !card.inView) problems.push(tag + ': the ledger\'s fork does not name who proposed it and how AI was used beside the engine\'s forks: ' + JSON.stringify(card));
    /* Take it: the same fork as an engine's (redone until the recipe has the fork's option) */
    await fp.waitForFunction(o => { const v = window.__stack; if (v.carry().R.recipe.shape === o) return true; const b = document.querySelector('#stackv .sk-prop.led [data-fork]'); if (b && !v.busy()) b.click(); return false; }, card.option, { timeout: 20000, polling: 600 })
      .catch(() => problems.push(tag + ': taking the ledger\'s fork does not grow your attempt along it'));
    if (await fp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await fp.close();
  }
}

/* the print route and the resist as dials at the gate (#824): on the gate as made, two rows with their catches; High-NA
   let go moves the carry's cost of a billion transistors as the Test station prices it, what moved most names it with
   its evidence and the verdict says it moved; the figure shows on the chip as used too. Desktop at night, phone by day */
async function printRoute() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the print route ' + w, rp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await rp.goto(base + 'index.html#/stack/make/gate');
    /* the rows, today's chosen, each with its catch (redone until the gate's controls are drawn) */
    const rows = await rp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'rung' || v.face() !== 'make') return null;
      const doBtn = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (doBtn && doBtn.getAttribute('aria-selected') !== 'true') { doBtn.click(); return null; }
      const pr = document.querySelectorAll('#stackv .sk-ctl [data-k="print"]'), rs = document.querySelectorAll('#stackv .sk-ctl [data-k="resist"]'), on = q => document.querySelector('#stackv .sk-ctl [data-k="' + q + '"][aria-pressed="true"]');
      return pr.length === 3 && rs.length === 3 && on('print') && on('resist') ? { print: on('print').dataset.v, resist: on('resist').dataset.v, catches: document.querySelectorAll('#stackv .sk-ctl .sk-catch').length, pb: v.carry().R.rungs.chip.more.die.perBillion } : null; }, null, { timeout: 40000, polling: 600 }).then(x => x.jsonValue(), () => null);
    if (!rows) { problems.push(tag + ': the gate as made does not show how it is printed and the resist as dials'); await rp.close(); continue; }
    if (rows.print !== 'single' || rows.resist !== 'car' || rows.catches < 2) problems.push(tag + ': today\'s route and resist are not chosen, each with its catch: ' + JSON.stringify(rows));
    /* High-NA let go (redone until the carry runs it): the cost moves, what moved most and the verdict say so */
    const moved = await rp.waitForFunction(pb0 => { const v = window.__stack; if (v.busy()) return null;
      if (v.carry().R.fine.print !== 'high') { const b = document.querySelector('#stackv .sk-ctl [data-k="print"][data-v="high"]'); if (b) b.click(); return null; }
      const pb = v.carry().R.rungs.chip.more.die.perBillion, d = v.diffs(), vd = v.verdict();
      const item = d.items.find(x => x.rung === 'chip');
      return pb !== pb0 && item && item.ev.length && vd && vd.shown === 'moved' ? { pb, item: item.text, ev: item.ev, costs: vd.costs.map(c => c.field) } : null; }, rows.pb, { timeout: 30000, polling: 600 }).then(x => x.jsonValue(), () => null);
    if (!moved) problems.push(tag + ': High-NA let go does not move the cost of a billion transistors, name it with its evidence and say the verdict: ' + await rp.evaluate(() => JSON.stringify({ fine: window.__stack.carry().R.fine.print, d: window.__stack.diffs(), v: window.__stack.verdict() })));
    else if (!moved.costs.includes('perBillion')) problems.push(tag + ': the dearer transistor is not drawn as the verdict\'s cost: ' + JSON.stringify(moved));
    /* as used, the chip shows the same figure, as its ratio to today's computer (the rung is an idea drawn, #896): dearer,
       with today's own value beside it, rough (redone until the card reads it) */
    const used = await rp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return null;
      if (v.view.level !== 'rung' || v.face() !== 'use' || window.__stack.view.i !== 4) { location.hash = '#/stack/chip'; return null; }
      const look = document.querySelector('#stackv .skframe .modes3 [data-mode="look"]'); if (look && look.getAttribute('aria-selected') !== 'true') { look.click(); return null; }
      const pb = v.carry().R.rungs.chip.more.die.perBillion, dd = [...document.querySelectorAll('#stackv .skframe .dock .sk-figs dt')].find(x => /billion/i.test(x.textContent));
      const dollars = dd && dd.nextElementSibling ? dd.nextElementSibling.textContent : '', x = /^×([\d.]+)/.exec(dollars);
      return dd && pb > 0 && x && +x[1] > 1 && /today about .*\$/.test(dollars) ? { pb, dollars, print: v.carry().R.fine.print } : null; }, null, { timeout: 40000, polling: 700 }).then(x => x.jsonValue(), () => null);
    if (!used) problems.push(tag + ': the chip as used does not show the cost of a billion transistors as its ratio to today\'s, with today\'s rough');
    else if (used.print !== 'high') problems.push(tag + ': the route did not stay chosen on the way to the chip as used: ' + JSON.stringify(used));
    if (await rp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await rp.close();
  }
}

/* the guesses as dotted dials (#825): at the machine rung as used, on the stacked shape (held by its heat), the heat limit
   held at the top of its range lifts the pace and the verdict says it is a what-if; let go, the stack springs back to the
   carry it had, and the fine settings, the address and the saved state are as they were. Desktop: the pointer's move and
   the keyboard; phone: the heat limit alone */
async function guesses() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the guesses ' + w, gp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    gp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await gp.goto(base + 'index.html#/stack');
    /* the stacked shape, the machine rung's controls with the dotted dials (redone until drawn); the state before kept */
    const dials = await gp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return null;
      if (v.S.g.shape !== 'stack') { v.setGene('shape', 'stack'); return null; }
      if (v.view.level !== 'rung' || v.view.i !== 5 || v.face() !== 'use') { if (location.hash !== '#/stack/machine') location.hash = '#/stack/machine'; return null; }
      const doBtn = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (doBtn && doBtn.getAttribute('aria-selected') !== 'true') { doBtn.click(); return null; }
      const ins = [...document.querySelectorAll('#stackv .sk-ctl .sk-gin')]; if (!ins.length) return null;
      window.__guessFrom = { Y: v.carry(), F: JSON.stringify(v.S.F), hash: location.hash, kept: localStorage.getItem('osl-stack') };
      return { n: ins.length, ids: ins.map(i => i.dataset.guess), mark: !!document.querySelector('#stackv .sk-ctl .sk-guess .mst.s-guess'), by: v.carry().R.rungs.machine.more.pack.by }; }, null, { timeout: 40000, polling: 600 }).then(x => x.jsonValue(), () => null);
    if (!dials) { problems.push(tag + ': the machine rung as used shows no dotted dial for the guesses'); await gp.close(); continue; }
    const want = w < 760 ? ['heat-limit'] : ['heat-limit', 'bond-rate'];
    if (JSON.stringify(dials.ids) !== JSON.stringify(want) || !dials.mark || dials.by !== 'heat') problems.push(tag + ': the dials are not the guesses expected, each marked a guess, on a machine its heat holds: ' + JSON.stringify(dials));
    /* held at the top of its range (redone until the carry assumes it): pace up, the verdict a what-if */
    const held = await gp.waitForFunction(() => { const v = window.__stack, el = document.querySelector('#stackv .sk-gin[data-guess="heat-limit"]'), A = v.assumed();
      if (!A) { if (el) { el.value = el.max; el.dispatchEvent(new Event('input', { bubbles: true })); } return null; }
      const vd = v.verdict(), ips = v.carry().R.rungs.machine.hands.ips;
      return vd && /what-if/i.test(vd.line) && ips > window.__guessFrom.Y.R.rungs.machine.hands.ips && JSON.stringify(v.S.F) === window.__guessFrom.F ? { A, ips, line: vd.line } : null; }, null, { timeout: 20000, polling: 500 }).then(x => x.jsonValue(), () => null);
    if (!held) problems.push(tag + ': holding the heat limit at the top of its range does not lift the pace as a what-if: ' + await gp.evaluate(() => JSON.stringify({ a: window.__stack.assumed(), v: window.__stack.verdict() })));
    /* let go (the pointer lifted, redone until it springs back): the carry it had, nothing kept */
    const back = await gp.waitForFunction(() => { const v = window.__stack, el = document.querySelector('#stackv .sk-gin[data-guess="heat-limit"]'), F0 = window.__guessFrom;
      if (v.guess()) { if (el) el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); return null; }
      return v.carry() === F0.Y && !v.assumed() && JSON.stringify(v.S.F) === F0.F && location.hash === F0.hash && localStorage.getItem('osl-stack') === F0.kept && el && el.value === el.dataset.now; }, null, { timeout: 20000, polling: 500 }).then(() => true, () => false);
    if (!back) problems.push(tag + ': letting the guess go does not spring the stack back with nothing kept: ' + await gp.evaluate(() => JSON.stringify({ g: window.__stack.guess(), a: window.__stack.assumed(), hash: location.hash, same: window.__stack.carry() === window.__guessFrom.Y })));
    /* the keyboard (desktop): a key holds it, Escape lets it go */
    if (w >= 760) {
      await gp.focus('#stackv .sk-gin[data-guess="heat-limit"]').catch(() => {});
      for (let i = 0; i < 3; i++) await gp.keyboard.press('ArrowRight');
      const keyHeld = await gp.waitForFunction(() => !!window.__stack.assumed(), null, { timeout: 10000, polling: 300 }).then(() => true, () => false);
      await gp.keyboard.press('Escape');
      const keyBack = await gp.waitForFunction(() => !window.__stack.assumed() && window.__stack.carry() === window.__guessFrom.Y, null, { timeout: 10000, polling: 300 }).then(() => true, () => false);
      if (!keyHeld || !keyBack) problems.push(tag + ': the keyboard does not hold the guess and let it go: ' + JSON.stringify({ keyHeld, keyBack }));
    }
    if (await gp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await gp.close();
  }
}

/* your switch (#611): kept from the lab where it was invented (src/v2/stack/keep.js keepSwitch), the stack opens on it,
   says what moved most, and the address carries it (?version=<recipe>@<switch>), so a reload keeps it; a known material
   the line melts (germanium in the anneal) cracks the switch rung. Desktop at night */
async function yourSwitch() {
  const { browser3d, base, problems } = S;
  const tag = 'stack: your switch', yp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  yp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await yp.addInitScript(() => { try { if (sessionStorage.getItem('osl-smoke-sw')) return; sessionStorage.setItem('osl-smoke-sw', '1'); localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await yp.goto(base + 'index.html#/stack/switch');
  const open = await yp.waitForFunction(() => { const v = window.__stack; return !!v && !v.busy() && v.view.level === 'rung'; }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
  if (!open) { problems.push(tag + ': the stack does not open on the switch rung'); await yp.close(); return; }
  await yp.evaluate(() => import(new URL('src/v2/stack/keep.js', location.href).href).then(m => { m.keepSwitch(localStorage, { mat: 'si', shape: 'gaa', mech: 'nc' }); }));
  /* away and back, as from the lab (redone while the switch has not arrived) */
  await yp.waitForFunction(() => { const v = window.__stack;
    if (v.S.F.shape !== 'gaa') { location.hash = location.hash.startsWith('#/stack/switch') ? '#/stack' : '#/stack/switch'; return false; }
    return v.S.F.mech === 'nc' && /%40si%2Fgaa%2Fnc/.test(location.hash) && v.diffs().items.length > 0; }, null, { timeout: 30000, polling: 1000 })
    .catch(async () => problems.push(tag + ': a switch kept from the lab does not arrive on the stack with what moved most and its address: ' + await yp.evaluate(() => JSON.stringify({ F: window.__stack.S.F, hash: location.hash, d: window.__stack.diffs() }))));
  await yp.reload();
  await yp.waitForFunction(() => { const v = window.__stack; return !!v && !v.busy() && v.S.F.shape === 'gaa' && v.S.F.mech === 'nc' && /%40si%2Fgaa%2Fnc/.test(location.hash); }, null, { timeout: 40000, polling: 500 })
    .catch(() => problems.push(tag + ': a reload does not keep your switch'));
  await yp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false; if (v.S.F.mat !== 'ge') { v.setFine('mat', 'ge'); return false; } return v.beat().cracks[0] === 'switch' && /%40ge%2F/.test(location.hash); }, null, { timeout: 20000, polling: 700 })
    .catch(() => problems.push(tag + ': germanium, melted by the anneal, does not crack the switch rung'));
  await yp.close();
}

/* how the chip is fed (#748): at the chip rung, power from the back (the innovation bspdn) is a choice in the card's Do,
   its catch said under it; choosing it changes the chip rung's figures the carry computes, and what moved most names it
   with its evidence, a guess among it. Desktop at night */
async function backPower() {
  const { browser3d, base, problems } = S;
  const tag = 'stack: power from the back', bp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  bp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await bp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await bp.goto(base + 'index.html#/stack/chip');
  const open = await bp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false;
    if (v.view.level !== 'rung' || v.view.i !== 4) { v.goRung(4); return false; }
    const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; }
    return !!document.querySelector('#stackv .sk-ctl [data-k="power"][data-v="back"]') && !!document.querySelector('#stackv .sk-ctl .sk-catch'); }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
  if (!open) { problems.push(tag + ': the chip rung does not offer how the chip is fed, with its catch, in its controls'); await bp.close(); return; }
  const front = await bp.evaluate(() => window.__stack.carry().R.rungs.chip.hands.clock);
  const back = await bp.waitForFunction(was => { const v = window.__stack, D = v.diffs();
    if (v.S.F.power !== 'back' || !D.on || !D.items.length) { if (v.S.F.power === 'back') v.setFine('power', 'front'); const b = document.querySelector('#stackv .sk-ctl [data-k="power"][data-v="back"]'); if (b && !v.busy()) b.click(); return null; }
    const R = v.carry().R, first = D.items[0];
    return R.fine.power === 'back' && R.rungs.chip.hands.clock > was && first.ev.includes('guess') && first.ev.length >= 3 ? D.items.map(d => d.rung) : null; }, front, { timeout: 30000, polling: 700 }).then(r => r.jsonValue(), () => null);
  if (!back) problems.push(tag + ': power from the back does not speed the chip and show what moved most with its evidence and a guess among it: ' + await bp.evaluate(() => JSON.stringify(window.__stack.diffs())));
  await bp.close();
}
/* the ripple (#694): an innovation applied is a dial let go on the rung it enters. On the block, its memory built in place
   on the logic as a tier of molybdenum disulfide: what moved most names the ripple (the machine's and the mind's pace up,
   each marked better) and the evidence it rests on, a guess among it; silicon in the same place is refused (its anneal
   cooks the wiring), said on its rung, and the block as made shows the tier's making against the back end's 400 °C.
   Desktop at night */
async function ripple() {
  const { browser3d, base, problems } = S;
  const tag = 'stack: the ripple', rp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await rp.goto(base + 'index.html#/stack/block');
  /* the block's controls in the card's Do, with the tier's two rows */
  const open = await rp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false;
    if (v.view.level !== 'rung' || v.view.i !== 3) { v.goRung(3); return false; }
    const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; }
    return !!document.querySelector('#stackv .sk-ctl [data-k="tier"][data-v="mos2"]') && !!document.querySelector('#stackv .sk-ctl [data-k="route"][data-v="mono"]'); }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
  if (!open) { problems.push(tag + ': the block rung does not offer a memory tier on the logic and how it is made in its controls'); await rp.close(); return; }
  /* built in place, of molybdenum disulfide (redone until what moved most stands) */
  const mos2 = await rp.waitForFunction(() => { const v = window.__stack, D = v.diffs(), q = (k, x) => document.querySelector('#stackv .sk-ctl [data-k="' + k + '"][data-v="' + x + '"]');
    if (v.S.F.route !== 'mono') { const b = q('route', 'mono'); if (b && !v.busy()) b.click(); return null; }
    if (v.S.F.tier !== 'mos2' || !D.on || !D.items.length) { if (v.S.F.tier === 'mos2') v.setFine('tier', 'none'); const b = q('tier', 'mos2'); if (b && !v.busy()) b.click(); return null; }
    const R = v.carry().R, first = D.items[0];
    return !R.refused && D.items.some(d => d.rung === 'mind' && d.better === 'true') && first.ev.includes('guess') && first.ev.length >= 2 && D.items.every(d => d.x > 0 && d.x < innerWidth && d.y > 0 && d.y < innerHeight) ? D.items.map(d => d.rung) : null; }, null, { timeout: 30000, polling: 700 }).then(r => r.jsonValue(), () => null);
  if (!mos2) problems.push(tag + ': a tier of molybdenum disulfide built in place does not show what moved most, the mind better, with its evidence and a guess among it: ' + await rp.evaluate(() => JSON.stringify(window.__stack.diffs())));
  /* silicon in place: refused, on the block, with why */
  const si = await rp.waitForFunction(() => { const v = window.__stack, D = v.diffs();
    if (v.S.F.tier !== 'si') { const b = document.querySelector('#stackv .sk-ctl [data-k="tier"][data-v="si"]'); if (b && !v.busy()) b.click(); return false; }
    const R = v.carry().R, d = D.items[0];
    return !!R.refused && R.refused.why === 'heat' && D.on && !!d && d.refused && d.rung === 'block' && /1,050/.test(d.text) && /400/.test(d.text); }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
  if (!si) problems.push(tag + ': silicon built in place on the wiring is not refused on the block with its making\'s heat against the limit: ' + await rp.evaluate(() => JSON.stringify(window.__stack.diffs())));
  /* the block as made: its figures name the tier and its making's heat, marked bad */
  const made = await rp.waitForFunction(() => { const v = window.__stack; if (v.face() !== 'make') { v.setFace('make'); return false; }
    const sr = document.querySelector('#stackv .sk-sr [data-rung="3"]'), l = sr ? sr.getAttribute('aria-label') : '';
    return /1,050 °C/.test(l); }, null, { timeout: 20000, polling: 700 }).then(() => true, () => false);
  if (!made) problems.push(tag + ': the block as made does not show the refused tier\'s making heat: ' + await rp.evaluate(() => (document.querySelector('#stackv .sk-sr [data-rung="3"]') || {}).ariaLabel));
  if (await rp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
  await rp.close();
}

/* measured against claimed, and number formats at the mind (#700): on the atom, light as the carrier shows its energy as
   two numbers apart (measured solid, the one the stack runs on; claimed dashed beside it); on the mind, MXFP4 cast straight
   says the network collapses and hides the bits, MXINT8 says its measured rule, and the plate names the format. Desktop
   at night */
async function evidence() {
  const { browser3d, base, problems } = S;
  const tag = 'stack: measured against claimed', ep = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  ep.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await ep.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await ep.goto(base + 'index.html#/stack/mind');
  const fmt = await ep.waitForFunction(i => { const v = window.__stack; if (!v || v.busy()) return false;
    if (v.view.level !== 'rung' || v.view.i !== i) { v.goRung(i); return false; }
    { const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; } }
    const q = x => document.querySelector('#stackv .sk-ctl [data-k="format"][data-v="' + x + '"]');
    if (v.S.F.format !== 'mxfp4') { const b = q('mxfp4'); if (b) b.click(); return false; }
    return !!document.querySelector('#stackv .sk-ctl .warn.sk-fmtsay') && !document.querySelector('#stackv .sk-ctl [data-k="bits"]') && v.carry().R.rungs.mind.more.collapsed === true; }, 6, { timeout: 40000, polling: 700 }).then(() => true, () => false);
  if (!fmt) problems.push(tag + ': MXFP4 at the mind does not say the network collapses, or still offers bits');
  const rule = await ep.waitForFunction(() => { const v = window.__stack, b = document.querySelector('#stackv .sk-ctl [data-k="format"][data-v="mxint8"]');
    if (v.S.F.format !== 'mxint8') { if (b && !v.busy()) b.click(); return false; }
    return !document.querySelector('#stackv .sk-ctl .warn.sk-fmtsay') && document.querySelectorAll('#stackv .sk-ctl .quiet.sk-fmtsay').length === 2; }, null, { timeout: 20000, polling: 700 }).then(() => true, () => false);
  if (!rule) problems.push(tag + ': MXINT8 at the mind does not say its measured rule and the two boundaries');
  const ev = await ep.waitForFunction(i => { const v = window.__stack; if (!v || v.busy()) return false;
    if (v.view.level !== 'rung' || v.view.i !== i) { v.goRung(i); return false; }
    { const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; } }
    if (v.S.g.carrier !== 'light') { const b = document.querySelector('#stackv .sk-ctl [data-k="g:carrier"][data-v="light"]'); if (b && !v.busy()) b.click(); return false; }
    const m = document.querySelector('#stackv .sk-ctl .sk-evs .sk-evm.runs'), c = document.querySelector('#stackv .sk-ctl .sk-evs .sk-evc');
    return !!m && !!c && getComputedStyle(c).borderTopStyle === 'dashed' && getComputedStyle(m).borderTopStyle === 'solid'; }, 0, { timeout: 30000, polling: 700 }).then(() => true, () => false);
  if (!ev) problems.push(tag + ': light as the carrier does not show measured (solid, run on) against claimed (dashed)');
  if (await ep.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
  await ep.close();
}

/* the field's landmark cards carry the carrier's two numbers (#931, src/v2/stack/field.js landEv): the photonic point,
   opened from the field, shows light's measured (solid, the one the scores run on) and claimed (dashed) with which one the
   scores run on; a phone the measured one only; the tensor chip's point (charge, where it computes only the model's
   guess) shows none. Desktop at night, phone by day */
async function landmarkEvidence() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the landmark card\'s two numbers ' + w, lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    /* a landmark's point opened from the field, redone until its card stands */
    const open = id => lp.waitForFunction(id => { const v = window.__stack; if (!v || v.busy()) return null;
      const pt = v.landmarks().find(q => q.ids.includes(id)); if (!pt) return null;
      const c = document.querySelector('#stackv .sk-card'), x = v.plotOf(pt.key);
      if (v.view.level !== 'stack' || v.view.r !== x.ri || !c || c.hidden || !c.querySelector('.sk-land')) { v.goStack(x.n, x.ri, 0); return null; }
      const ev = c.querySelector('.sk-landev[data-gene="carrier"]'), m = ev && ev.querySelector('.sk-evs .sk-evm.runs'), cl = ev && ev.querySelector('.sk-evs .sk-evc');
      return { any: c.querySelectorAll('.sk-landev').length, m: m ? m.textContent : '', mSolid: !!m && getComputedStyle(m).borderTopStyle === 'solid',
        c: cl ? cl.textContent : '', cDashed: !!cl && getComputedStyle(cl).borderTopStyle === 'dashed', runs: !!(ev && ev.querySelector('.sk-evsay')) }; }, id, { timeout: 60000, polling: 700 }).then(r => r.jsonValue(), () => null);
    await lp.goto(base + 'index.html#/stack/field');
    const L = await open('photonic');
    if (!L) problems.push(tag + ': the photonic point does not open its landmark card');
    else if (!/×0\.13/.test(L.m) || !L.mSolid) problems.push(tag + ': the photonic card does not show light\'s measured ×0.13, solid and run on: ' + JSON.stringify(L));
    else if (w > 720 ? !/×30/.test(L.c) || !L.cDashed || !L.runs : !!L.c || L.runs) problems.push(tag + ': the photonic card ' + (w > 720 ? 'does not show the claimed ×30 dashed and which one the scores run on' : 'is not shorter on a phone (the measured one only)') + ': ' + JSON.stringify(L));
    const T = await open('tpu');
    if (!T || T.any) problems.push(tag + ': the tensor chip\'s point (charge) ' + (T ? 'shows a carrier\'s numbers' : 'does not open its landmark card'));
    if (await lp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await lp.close();
  }
}

/* where a rung's numbers come from (#751, src/v2/stack/source.js): on the chip's card (Look, Read more on a desktop),
   Made from names your chip by its id first and the parts below it, each a link to where it is made (the switch's
   to its lab, never opened here), and the model is
   the carry's card with its mark and what moves it most; at the mind, the energy of one answer's two rival models, both
   shown. The phone gets less: no assumptions, one line of what moves most. Desktop at night, phone by day */
async function source() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: made from and the model ' + w, sp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/stack/chip');
    /* the chip's card in Look, its rest open: redone until the panels stand */
    const chip = await sp.waitForFunction(i => { const v = window.__stack; if (!v || v.busy()) return null;
      if (v.view.level !== 'rung' || v.view.i !== i) { v.goRung(i); return null; }
      const fr = document.querySelector('#stackv .skframe'), look = fr && fr.querySelector('.modes3 [data-mode="look"]');
      if (look && look.getAttribute('aria-selected') !== 'true') { look.click(); return null; }
      const more = fr.querySelector('[data-f2open]'); if (innerWidth > 720 && more && !fr.classList.contains('f2open')) more.click();
      const M = fr.querySelector('.dock .sk-made'), ids = M ? [...M.querySelectorAll('.sk-pids li:not(.sk-from)')] : [], mod = fr.querySelector('.dock .sk-model[data-skmodel="path"]');
      if (!M || ids.length < 2 || !mod) return null;
      return { first: ids[0].querySelector('code').textContent, own: ids[0].classList.contains('own'), part: M.dataset.skmade, hrefs: ids.map(li => (li.querySelector('a') ? li.querySelector('a').getAttribute('href') : null)),
        mark: !!mod.querySelector('.sk-mhead [data-fid], .sk-mhead [data-fidst]'), moves: mod.querySelectorAll('.sk-moves li').length, assumes: mod.querySelectorAll('.sk-assume li').length }; }, 4, { timeout: 40000, polling: 700 }).then(r => r.jsonValue(), () => null);
    if (!chip) problems.push(tag + ': the chip\'s card does not name what it is made from and the carry\'s model');
    else {
      if (!/^p-[0-9a-f]{12}$/.test(chip.first) || chip.first !== chip.part || !chip.own) problems.push(tag + ': Made from does not name your chip by its id first: ' + JSON.stringify(chip));
      if (!chip.hrefs.every(x => x === '#/studio/chip' || x === '#/bench/logic' || /^#\/do\/\w/.test(x)) || !chip.hrefs.some(x => /^#\/do\//.test(x))) problems.push(tag + ': the ids do not each link to where the part is made: ' + JSON.stringify(chip.hrefs));
      if (!chip.mark || chip.moves < 1) problems.push(tag + ': the model does not carry the rung\'s mark and what moves it most');
      if (w <= 720 ? chip.assumes || chip.moves !== 1 : chip.assumes < 1) problems.push(tag + ': the model\'s card is not ' + (w <= 720 ? 'shorter on a phone' : 'whole on a desktop') + ': ' + JSON.stringify(chip));
    }
    /* the mind: both rival models of one answer's energy, each with its mark */
    const mind = await sp.waitForFunction(i => { const v = window.__stack; if (!v || v.busy()) return false;
      if (v.view.level !== 'rung' || v.view.i !== i) { v.goRung(i); return false; }
      const fr = document.querySelector('#stackv .skframe'), look = fr.querySelector('.modes3 [data-mode="look"]');
      if (look && look.getAttribute('aria-selected') !== 'true') { look.click(); return false; }
      const more = fr.querySelector('[data-f2open]'); if (innerWidth > 720 && more && !fr.classList.contains('f2open')) more.click();
      const r = fr.querySelector('.dock .sk-rival'); return !!r && r.querySelectorAll('.sk-pair2 dd').length === 2 && r.querySelectorAll('.sk-pair2 dt [data-fid], .sk-pair2 dt [data-fidst]').length === 2; }, 6, { timeout: 30000, polling: 700 }).then(() => true, () => false);
    if (!mind) problems.push(tag + ': the mind\'s card does not show the two rival models of one answer\'s energy, each with its mark');
    if (await sp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await sp.close();
  }
}

/* the chip as made shows what a billion of its transistors cost (#770), the Test station's figure the carry keeps with the die, and it moves with the line's care */
async function perBillion() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack cost ' + w, cp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-stack-seen'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await cp.goto(base + 'index.html#/stack/make/chip');
    /* the figure on the card, read at each care of the line: redone until the card shows the carry's number */
    const seen = care => cp.waitForFunction(c => { const v = window.__stack; if (!v || v.busy()) return null;
      if (v.view.level !== 'rung' || v.face() !== 'make') { location.hash = '#/stack/make/chip'; return null; }
      if (v.carry().R.fab.care !== c) { v.setFine('care', c); return null; }
      const look = document.querySelector('#stackv .skframe .modes3 [data-mode="look"]'); if (look && look.getAttribute('aria-selected') !== 'true') { look.click(); return null; }
      const pb = v.carry().R.rungs.chip.more.die.perBillion, dd = [...document.querySelectorAll('#stackv .skframe .dock .sk-figs dt')].find(d => /billion/i.test(d.textContent));
      const dollars = dd && dd.nextElementSibling ? dd.nextElementSibling.textContent : '';
      return dd && isFinite(pb) && pb > 0 && /\d/.test(dollars) && Math.abs(parseFloat(dollars.replace(/[^0-9.]/g, '')) - pb) <= Math.max(0.006, pb * 0.005) ? { pb, dollars } : null; }, care, { timeout: 40000, polling: 700 }).then(r => r.jsonValue(), () => null);
    const a = await seen(0), b = await seen(1);
    if (!a || !b) problems.push(tag + ': the chip as made does not show the cost of a billion transistors, the carry\'s own figure: ' + JSON.stringify({ a, b }));
    else if (a.pb === b.pb) problems.push(tag + ': the cost of a billion transistors does not move when the line\'s care does: ' + JSON.stringify({ a, b }));
    if (await cp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await cp.close();
  }
}

/* a rung opened at 1280: the face switch, the card and the polish panel stand clear of every figure of the plates, and the
   mind's beat is whole at the window's edge (#775) */
async function roomBesideCard() {
  const { browser3d, base, problems } = S;
  for (const rung of ['chip', 'mind']) {
    const tag = 'stack room ' + rung, rp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
    rp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await rp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await rp.goto(base + 'index.html#/stack/' + rung);
    /* the picture settled beside the card, read again until the figures are drawn and the covers are in place */
    const hit = await rp.waitForFunction(r => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'rung') return null;
      const box = q => { const e = document.querySelector(q); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.width && b.height ? { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom } : null; };
      const covers = { faces: box('#stackv .sk-faces'), card: box('#stackv .skframe .dockwrap'), polish: box('#stackv .sk-foot') }, figs = v.figureBoxes();
      if (!covers.faces || !covers.card || !covers.polish || figs.length < 3) return null;
      const meet = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, bad = [];
      for (const [k, c] of Object.entries(covers)) for (const f of figs) if (meet(f, c)) bad.push(k + ' over a figure at ' + Math.round(f.x0) + ',' + Math.round(f.y0));
      const beat = box('#stackv .sk-beat'), out = beat && (beat.x0 < 0 || beat.x1 > innerWidth) ? 'the beat is cut at the window\'s edge' : '';
      return { bad, out, n: figs.length, ok: !bad.length && !out }; }, rung, { timeout: 40000, polling: 500 }).then(h => h.jsonValue()).catch(() => null);
    if (!hit) problems.push(tag + ': the rung did not settle beside its card with figures drawn');
    else if (!hit.ok) problems.push(tag + ': something covers the plates\' figures or is cut at the edge: ' + JSON.stringify(hit));
    await rp.close();
  }
}

/* the question on time on the stack (#818, #836): held at the mind, it paints every plate with how long one of its steps
   takes: the atom and the switch take no step of their own yet, every rung above has a step in seconds that its unit
   word (ps, ns, us, ms, s) matches, and the mind's answer is the longest */
async function timeOnTheStack() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack time lens ' + w, tp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await tp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await tp.goto(base + 'index.html#/stack');
    await tp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false; v.setLens({ rung: 'mind', id: 'time' }); const P = v.paintNow();
      if (!P || Object.keys(P).length !== 7 || !v.lens() || v.lens().id !== 'time') return false;
      const unit = s => (s < 1e-9 ? 'ps' : s < 1e-6 ? 'ns' : s < 1e-3 ? 'us' : s < 1 ? 'ms' : 's'), up = ['gate', 'block', 'chip', 'machine', 'mind'];
      return P.atom.say === 'still' && P.switch.say === 'still' && up.every(r => P[r].s > 0 && P[r].say === unit(P[r].s)) && up.every(r => P.mind.s >= P[r].s); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': the question on time does not repaint every plate with how long one step takes (the atom and the switch still, the rest in seconds, the mind longest)'));
    await tp.waitForFunction(() => { const v = window.__stack; v.setLens(null); return v.paintNow() === null; }, null, { timeout: 20000, polling: 500 })
      .catch(() => problems.push(tag + ': closing the question on time does not leave the stack plain'));
    if (await tp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await tp.close();
  }
}

/* Machines that build machines on the stack (#865, #911): it lives at the mind through the Darwin Gödel Machine, so the
   mind's lenses offer it; on a stack told by learning it rises to a mark there, and held it paints the mind 'learns' */
async function selfOnTheStack() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack self lens ' + w, sp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    sp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await sp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await sp.goto(base + 'index.html#/stack');
    await sp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false;
      if (!(v.questions().mind || []).includes('self')) return false;
      v.setGene('told', 'learns');
      return v.top().some(m => m.id === 'self' && m.rung === 'mind'); }, null, { timeout: 60000, polling: 500 })
      .catch(() => problems.push(tag + ': Machines that build machines does not live at the mind, or does not rise to a mark there on a stack told by learning'));
    await sp.waitForFunction(() => { const v = window.__stack; v.setLens({ rung: 'mind', id: 'self' }); const P = v.paintNow();
      return !!P && v.lens() && v.lens().id === 'self' && P.mind && P.mind.say === 'learns'; }, null, { timeout: 30000, polling: 500 })
      .catch(() => problems.push(tag + ': holding Machines that build machines at the mind does not paint it as set by learning'));
    if (await sp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await sp.close();
  }
}

/* The map of the future (#867, src/v2/stack/map.js): Every attempt is every architecture on one map, the rungs kept across
   and when the structure is set up. A mark for every built point, today's computer bottom left with yours on it, yours
   moving with your recipe (living neurons: three rungs, changing itself in use, the top row), the top right empty with
   the seventeenth question, a point opening its recipe's stack, the camera going in leaving the map for the sheet; a
   phone gets the list of routes under the picture. Desktop at night, phone by day */
async function mapOfTheFuture() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the map of the future ' + w, mp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await mp.goto(base + 'index.html#/stack/field');
    /* where a point stands: the cell whose box holds its centre, and whether that cell is the bottom left, or in the top row */
    const where = sel => mp.waitForFunction(sel => { const v = window.__stack; if (!v || v.busy() || !v.mapOn()) { if (v && !v.busy() && v.view.level !== 'field') v.goField(); return null; }
      const M = document.querySelector('#stackv .sk-map'), cells = [...M.querySelectorAll('rect.cell')].map(r => ({ id: r.dataset.cell, b: r.getBoundingClientRect() })), p = M.querySelector(sel);
      if (!cells.length || !p) return null;
      const pb = p.querySelector('.hit').getBoundingClientRect(), x = pb.left + pb.width / 2, y = pb.top + pb.height / 2, at = cells.find(c => x >= c.b.left && x <= c.b.right && y >= c.b.top && y <= c.b.bottom);
      const left = Math.min(...cells.map(c => c.b.left)), bottom = Math.max(...cells.map(c => c.b.bottom)), top = Math.min(...cells.map(c => c.b.top)), right = Math.max(...cells.map(c => c.b.right));
      const built = new Set([...M.querySelectorAll('[data-pt][data-built]')].map(e => e.dataset.pt)), want = new Set(v.landmarks().map(p => p.key)), corner = cells.find(c => c.b.right === right && c.b.top === top);
      return { at: at ? at.id : null, bottomLeft: !!at && at.b.left === left && at.b.bottom === bottom, topRow: !!at && at.b.top === top, leftCol: !!at && at.b.left === left,
        marks: built.size === want.size && [...want].every(k => built.has(k)), cornerEmpty: !!corner && ![...M.querySelectorAll('[data-pt]')].some(e => e.dataset.cell === corner.id),
        question: !!M.querySelector('a.sk-mapq[href="#/q/self"]'), routes: M.querySelectorAll('.sk-maproutes li').length }; }, sel, { timeout: 60000, polling: 700 }).then(r => r.jsonValue(), () => null);
    const T = await where('[data-pt][data-today]');
    if (!T) problems.push(tag + ': Every attempt does not draw the map with today\'s computer on it (#/stack/field)');
    else {
      if (!T.bottomLeft) problems.push(tag + ': today\'s computer does not stand bottom left: ' + JSON.stringify(T));
      if (!T.marks) problems.push(tag + ': the map does not draw a mark for every built point');
      if (!T.cornerEmpty || !T.question) problems.push(tag + ': the top right is not empty with the seventeenth question there: ' + JSON.stringify(T));
      if (w <= 720 ? T.routes !== 5 : T.routes) problems.push(tag + ': ' + (w <= 720 ? 'a phone does not list the routes under the picture (the question and the four families)' : 'a desktop lists the routes under its picture'));
    }
    const Y = await where('[data-pt][data-mine]');
    if (!Y || !Y.bottomLeft) problems.push(tag + ': yours, still today\'s computer, does not stand on it: ' + JSON.stringify(Y));
    /* your recipe changed to living neurons: yours moves to three rungs, changing itself in use (the top row) */
    await mp.evaluate(() => window.__stack.setGene('carrier', 'living'));
    const Z = await mp.waitForFunction(() => { const M = document.querySelector('#stackv .sk-map'), p = M && M.querySelector('[data-pt][data-mine]'); return p && p.dataset.pt === window.__stack.A.keyOf(window.__stack.S.g) ? p.dataset.cell : null; }, null, { timeout: 30000, polling: 500 }).then(r => r.jsonValue(), () => null);
    const Z2 = Z ? await where('[data-pt][data-mine]') : null;
    if (!Z2 || !Z2.topRow || Z2.leftCol) problems.push(tag + ': yours does not move with your recipe (living neurons: fewer rungs, changing itself in use): ' + JSON.stringify(Z2));
    /* a point opens its recipe's stack; the camera going in leaves the map for the sheet */
    const opened = await mp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false; const pt = v.landmarks().find(p => p.ids.includes('photonic')), ri = v.RIDX.get(pt.key);
      if (v.view.level === 'stack' && v.view.r === ri) return !v.mapOn();
      if (v.view.level !== 'field' || !v.mapOn()) { v.goField(); return false; }
      const el = document.querySelector('#stackv .sk-map [data-pt="' + CSS.escape(pt.key) + '"]'); if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return false; }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
    if (!opened) problems.push(tag + ': a point on the map does not open its recipe\'s stack');
    const inward = await mp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false; const n = document.querySelector('#stackv .sk-rail [data-go="niche"]');
      if (v.view.level !== 'field') { v.goField(); return false; } if (v.mapOn()) { v.goNear(v.mine()[0], v.mine()[1]); return false; }
      return n.classList.contains('on') && getComputedStyle(document.querySelector('#stackv .sk-map')).visibility === 'hidden'; }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
    if (!inward) problems.push(tag + ': going in to your niche does not leave the map for the sheet of every recipe');
    if (await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the stack scrolls sideways');
    await mp.close();
  }
}

/* predict, then reveal (#852, src/v2/stack/call.js): on a desktop the call stands open before anything else, a mark on every
   energy rung (the gate, the chip, the mind); the lab's dotted try taken (0.70 → 0.40 V), the engine's answer stands beside
   your call, the gate and the chip moving most alike, never a score, and the call is kept with your stack; the next change
   puts it away. On a phone its button waits under the atom, clear of the plates, and opens the same ladder */
async function callFirst() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: call it first ' + w, cp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    cp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await cp.addInitScript(th => { try { if (sessionStorage.getItem('osl-smoke-call')) return; sessionStorage.setItem('osl-smoke-call', '1'); localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-theme', th); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } }, scheme);
    await cp.goto(base + 'index.html#/stack');
    const first = await cp.waitForFunction(phone => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack' || v.plates().length !== 7) return null;
      const c = v.call(), box = document.querySelector('#stackv .sk-call'); if (!c || !c.on || !box) return null;
      if (phone && c.state === 'closed') { const b = box.getBoundingClientRect(), atom = v.plates()[0].y + document.querySelector('#stackv').getBoundingClientRect().top; return { state: c.state, under: b.top >= atom - 1 && b.bottom <= innerHeight, w: b.width }; }
      return { state: c.state, rungs: [...box.querySelectorAll('.sk-cin')].map(i => i.dataset.rung) }; }, w <= 720, { timeout: 60000, polling: 700 }).then(r => r.jsonValue(), () => null);
    if (!first) { problems.push(tag + ': Your stack shows no call'); await cp.close(); continue; }
    if (w > 720 && (first.state !== 'open' || first.rungs.join() !== 'mind,chip,gate')) problems.push(tag + ': on a desktop the call does not stand open with a mark on the mind, the chip and the gate: ' + JSON.stringify(first));
    if (w <= 720 && (first.state !== 'closed' || !first.under || !(first.w > 40))) problems.push(tag + ': on a phone the call\'s button does not wait under the atom: ' + JSON.stringify(first));
    if (w <= 720) await cp.evaluate(() => document.querySelector('#stackv .sk-call [data-call="open"]').click());
    /* your call, by the marks themselves: the mind to fall to half, the gate and the chip a little */
    const shown = await cp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return null; const c = v.call();
      if (c.state === 'open') { const set = (r, x) => { const i = document.querySelector('#stackv .sk-cin[data-rung="' + r + '"]'); if (i && i.value !== String(x)) { i.value = String(x); i.dispatchEvent(new Event('input', { bubbles: true })); } };
        set('mind', -30); set('chip', -10); set('gate', -10); if (Math.abs(v.call().guess.mind - 0.5) > 0.01) return null; if (!v.ghost()) return null; v.takeGhost(); return null; }
      if (c.state !== 'shown' || !c.call) return null;
      let kept = []; try { kept = JSON.parse(localStorage.getItem('osl-stack')).calls || []; } catch (e) { /* none */ }
      const box = document.querySelector('#stackv .sk-call').getBoundingClientRect(), inBox = p => p && p.x >= box.left && p.x <= box.right && p.y >= box.top && p.y <= box.bottom;
      return { top: c.call.top, yours: c.call.yours, same: c.call.same, keys: Object.keys(c.call).sort().join(), marks: c.rows.every(r => inBox(r.you) && inBox(r.it)), rows: c.rows.length, kept: kept.length, V: v.S.F.V, wide: document.documentElement.scrollWidth > innerWidth + 1 }; }, null, { timeout: 60000, polling: 800 }).then(r => r.jsonValue(), () => null);
    if (!shown) problems.push(tag + ': taking the lab\'s try after a call does not show the engine\'s answer beside it: ' + await cp.evaluate(() => JSON.stringify(window.__stack.call())));
    else {
      if (shown.top.join() !== 'gate,chip' || shown.yours !== 'mind' || shown.same) problems.push(tag + ': lowering the voltage does not reveal the gate and the chip moving most against the mind you called: ' + JSON.stringify(shown));
      if (/score|right|points/.test(shown.keys)) problems.push(tag + ': the call is scored: ' + shown.keys);
      if (!shown.marks || shown.rows !== 3) problems.push(tag + ': your mark and the engine\'s do not stand on each of the three rungs: ' + JSON.stringify(shown));
      if (shown.kept !== 1) problems.push(tag + ': the call is not kept with your stack (' + shown.kept + ')');
      if (shown.wide) problems.push(tag + ': the stack scrolls sideways');
      /* the next change puts the answer away */
      const away = await cp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false; if (v.call().state === 'shown') { v.letGo('V', 0.6); return false; } return v.call().state; }, null, { timeout: 30000, polling: 800 }).then(r => r.jsonValue(), () => null);
      if (away !== 'closed') problems.push(tag + ': the next change does not put the answer away (' + away + ')');
    }
    await cp.close();
  }
}

/* the level strip on Your stack (#1007, src/v2/levelstrip.js): on the switch rung, near the transistor's Engineering
   (ringed, never lit), a tap goes to the same transistor at another level; on a rung of the grid (the gate) Engineering is
   lit, the ?lv tail survives the stack's own rewriting of its address, and the strip follows a rung moved inside the
   stack; on a phone the pill with ‹ ›, the block's › stepping over the open Exact to parts acting together (#1020).
   Nowhere does the strip cover the faces, the card, the polish panel or a figure of the plates */
async function levelStrip() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack strip ' + w, lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    const clear = () => { const v = window.__stack, s = document.querySelector('#stackv > section.skframe > .lvhost:not([hidden]) .lvstrip'); if (!v || v.busy() || !s) return null;
      const box = e => { if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.width && b.height ? { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom } : null; };
      const st = box(s); if (!st) return null;
      const meet = (a, b) => a && b && a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, bad = [];
      for (const [k, q] of [['faces', '#stackv .sk-faces'], ['card', '#stackv .skframe .dockwrap'], ['polish', '#stackv .sk-foot > :not([hidden])']]) for (const e of document.querySelectorAll(q)) if (meet(st, box(e))) bad.push(k + ' ' + (e.className || e.tagName) + ' ' + JSON.stringify(box(e)) + ' strip ' + JSON.stringify(st));
      for (const f of v.figureBoxes()) if (meet(st, f)) bad.push('a figure at ' + Math.round(f.x0) + ',' + Math.round(f.y0));
      if (st.x0 < 0 || st.x1 > innerWidth || st.y1 > innerHeight) bad.push('out of the window');
      return bad; };
    if (w > 720) {
      await lp.goto(base + 'index.html#/stack/switch');
      const sw = await lp.waitForFunction(clear => { if (location.hash.split('?')[0] !== '#/stack/switch') location.hash = '#/stack/switch';
        const n = document.querySelector('#stackv > section.skframe > .lvhost:not([hidden]) .lvstrip.lvnearby'), a = n && n.querySelector('a.lvnear[data-lv="engineering"]');
        if (!a || n.querySelector('.lvon') || !/^#\/do\/transistor\?lv=engineering\./.test(a.getAttribute('href')) || !/^#\/level\/transistor\/exact\//.test((n.querySelector('a[data-lv="exact"]') || { getAttribute: () => '' }).getAttribute('href'))) return null;
        const bad = new Function('return (' + clear + ')()')(); return bad && { bad }; }, clear.toString(), { timeout: 60000, polling: 1000 }).then(r => r.jsonValue(), () => null);
      if (!sw) problems.push(tag + ': the switch rung shows no strip near the transistor\'s Engineering, linking to Invent a transistor and the level view');
      else if (sw.bad.length) problems.push(tag + ': the strip on the switch rung covers ' + sw.bad.join(', '));
      await lp.waitForFunction(() => { const a = document.querySelector('#stackv > section.skframe > .lvhost:not([hidden]) a[data-lv="intuition"]'); if (a && /^#\/stack\//.test(location.hash)) a.click();
        return /^#\/dive\/switch(\?|$)/.test(location.hash) && !!document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden]) .lvon[data-lv="intuition"]'); }, null, { timeout: 90000, polling: 2000 })
        .catch(() => problems.push(tag + ': a tap on the switch rung\'s strip does not go to the same transistor at Intuition (the dive\'s switch, its strip lit there)'));
    }
    /* a rung of the grid, opened by an address with the part held: the tail kept, Engineering lit, the part kept in every link */
    await lp.goto(base + 'index.html#/stack/' + (w > 720 ? 'gate' : 'block') + '?lv=engineering.model');
    const r = w > 720 ? 'gate' : 'block';
    const at = await lp.waitForFunction(([clear, r, phone]) => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'rung') return null;
      const n = document.querySelector('#stackv > section.skframe > .lvhost:not([hidden]) .lvstrip'), on = n && n.querySelector('a.lvon[data-lv="engineering"]'), i = n && n.querySelector('a[data-lv="intuition"]');
      if (!on || !i || !/lv=engineering\.model/.test(location.hash) || i.getAttribute('href') !== '#/dive/' + r + '?lv=intuition.model') return null;
      if (phone) { const nx = n.querySelector('a.lvnext'), shown = [...n.querySelectorAll('li')].filter(li => li.offsetParent); if (!nx || nx.getAttribute('href') !== '#/together/block?lv=ensemble.model' || shown.length !== 1) return null; }
      const bad = new Function('return (' + clear + ')()')(); return bad && { bad, hash: location.hash }; }, [clear.toString(), r, w <= 720], { timeout: 60000, polling: 1000 }).then(x => x.jsonValue(), () => null);
    if (!at) problems.push(tag + ': #/stack/' + r + '?lv=engineering.model loses its tail, or its strip does not light Engineering with the model held' + (w <= 720 ? ', the pill alone with › to parts acting together' : ''));
    else if (at.bad.length) problems.push(tag + ': the strip on the ' + r + ' covers ' + at.bad.join(', '));
    if (w > 720) {
      /* a rung moved inside the stack (its address rewritten, no hashchange): the strip follows, to the block, Ensemble reachable */
      await lp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false; if (v.view.level === 'rung' && v.view.i !== 3) v.goRung(3);
        const n = document.querySelector('#stackv > section.skframe > .lvhost:not([hidden]) .lvstrip'), e = n && n.querySelector('a[data-lv="ensemble"]');
        return /^#\/stack\/block/.test(location.hash) && !!e && /^#\/together\/block\?lv=ensemble\./.test(e.getAttribute('href')) && !!n.querySelector('a.lvon[data-lv="engineering"]'); }, null, { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': moving to the block inside the stack does not move its strip there, with parts acting together as its Ensemble'));
    }
    await lp.close();
  }

  /* the switch rung's words stand clear of each other (#1108 at 1280, #1109 at 390): the drawn labels, the beat's words and the
     horizon's words never overlap, and no word stands under the head (the face switch, the rung select) */
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack words ' + w, lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-stack-seen'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await lp.goto(base + 'index.html#/stack/switch');
    const out = await lp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'rung' || v.plates().length !== 7) return null;
      const L = v.labelBoxes().filter(q => q.x1 - q.x0 > 6), D = [...document.querySelectorAll('#stackv .sk-beat, #stackv .sk-horiz')].filter(e => !e.hidden && e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, n: e.className }; });
      if (!L.length) return null;
      const hit = (a, b, m) => a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.y0 < b.y1 - m && a.y1 > b.y0 + m, bad = [];
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (hit(L[i], L[j], 1.5)) bad.push('two drawn words');
      for (const d of D) { for (const q of L) if (hit(d, q, 1.5)) bad.push(d.n + ' over a drawn word'); }
      if (D.length === 2 && hit(D[0], D[1], 1)) bad.push('beat over horizon');
      const hd = document.querySelector('#stackv .sk-head').getBoundingClientRect(), top = Math.min(...L.map(q => q.y0));
      if (top < hd.bottom - 2 && innerWidth < 760) bad.push('a word under the head');
      return { bad: [...new Set(bad)], n: L.length }; }, null, { timeout: 60000, polling: 1000 }).then(r => r.jsonValue(), () => null);
    if (!out) problems.push(tag + ': #/stack/switch does not settle with its words drawn');
    else if (out.bad.length) problems.push(tag + ': on the switch rung, ' + out.bad.join(', '));
    await lp.close();
  }
}

/* Your stack leads to parts acting together (#1128, #1129): the mind to #/together/mind, the field to #/together/world, each
   followed (the door sits in the card's Read more, so it is followed by its link) and the way back lands where it came from;
   and on the time lens the line that many chips share the work shows exactly when the machine's step is shorter than the chip's */
async function togetherDoors() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    for (const [from, to] of [['mind', 'mind'], ['field', 'world']]) {
      const tag = 'stack door ' + from + ' ' + w, lp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
      lp.on('pageerror', e => problems.push(tag + ': ' + e.message));
      await lp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
      await lp.goto(base + 'index.html#/stack/' + from);
      await lp.waitForFunction(([to]) => { const v = window.__stack, a = document.querySelector('#stackv .skframe .dock a[data-skdoor]');
        if (!v || v.busy() || !a || a.getAttribute('href') !== '#/together/' + to || a.textContent.trim().length < 12) return false; a.click(); return true; }, [to], { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': #/stack/' + from + ' offers no door (a question) to #/together/' + to));
      /* the way back: the view's own link to its rung of the stack (the mind's, the world's field, #1138) */
      await lp.waitForFunction(([to, from]) => { if (location.hash.startsWith('#/together/' + to)) { const b = document.querySelector('#tgv .tgways a.btn[href="#/stack/' + from + '"]'); if (b && b.offsetParent) b.click(); return false; }
        return location.hash.startsWith('#/stack/' + from); }, [to, from], { timeout: 60000, polling: 1000 })
        .catch(() => problems.push(tag + ': the door does not open parts acting together at the ' + to + ', or its way back does not land on #/stack/' + from));
      await lp.close();
    }
  }
  const tag = 'stack time lens line', tp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  tp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await tp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await tp.goto(base + 'index.html#/stack');
  /* one big core: the machine steps no faster than its chip, no line; the next size up (two or more chips): the line, once, as the lens turns on */
  for (const [ui, shows] of [[0, false], [1, true]]) {
    await tp.waitForFunction(([ui, shows]) => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false;
      v.setLens(null); v.setFine('ui', ui); const P0 = v.timeShare(); v.setLens({ rung: 'mind', id: 'time' }); const P = v.paintNow(), say = document.querySelector('#stackv .sk-say').textContent;
      return !!P && P0 === shows && (shows ? /share the work/.test(say) && P.machine.s < P.chip.s : !/share the work/.test(say) && P.machine.s >= P.chip.s); }, [ui, shows], { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the line that many chips share the work ' + (shows ? 'does not show' : 'shows') + ' on the time lens when the machine\'s step is ' + (shows ? 'shorter' : 'not shorter') + ' than the chip\'s'));
  }
  await tp.close();
}

/* the graveyard of machines (#1159, src/v2/stack/graves.js): in the stack's Do, under Grow an architecture, five machines
   that lost judged again by the engine in a year chosen on a dial of three; what climbs above today's computer is the
   engine's (arch.js graveAt), drawn as solid marks on a desktop and as rows on a phone; a grave opened says what killed
   it, and carrying it sets your stack to its recipe from its first year. Desktop at night, phone by day */
async function graveyard() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack graveyard ' + w, gp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    gp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await gp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await gp.goto(base + 'index.html#/stack');
    const G = '#stackv .skframe .sk-growd .sk-graves ';
    const open = await gp.waitForFunction(G => { const v = window.__stack; if (!v || v.busy() || v.view.level !== 'stack') return false;
      if (!document.querySelector(G)) { const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d) d.click(); return false; }
      return document.querySelectorAll(G + '[data-gy]').length === 3 && !!document.querySelector(G + '[data-sk-goal="archgrave"] [data-argoal="grave"]') && document.querySelectorAll(G + '[data-ggr]').length === 5; }, G, { timeout: 60000, polling: 1000 }).then(() => true, () => false);
    if (!open) { problems.push(tag + ': the stack\'s Do does not hold the graveyard: its goal, a dial of three years and five graves'); await gp.close(); continue; }
    /* what climbs in each year is the engine's: the marks (or rows) drawn solid are the graves graveAt says climb */
    for (const y of [2026, 1990]) {
      await gp.waitForFunction(([G, y]) => { const box = document.querySelector(G.trim()); if (+box.dataset.gyear !== y) { document.querySelector(G + '[data-gy="' + y + '"]').click(); return false; }
        const A = window.__stack.A, want = A.GRAVES.filter(k => A.graveAt(k, y).climbs.length).map(k => k.id).sort();
        const drawn = [...document.querySelectorAll(G + '[data-ggr]')].filter(el => el.matches('.up') || !!el.querySelector('.gm.up')).map(el => el.dataset.ggr).sort();
        return JSON.stringify(drawn) === JSON.stringify(want) && (y !== 2026 || want.length > 0); }, [G, y], { timeout: 30000, polling: 1000 })
        .catch(() => problems.push(tag + ': the graves drawn climbing in ' + y + ' are not the ones the engine computes'));
    }
    /* a grave that climbs in 2026, opened: what killed it, and the way to carry it; carried, your stack takes its recipe */
    await gp.waitForFunction(G => { const box = document.querySelector(G.trim()); if (+box.dataset.gyear !== 2026) { document.querySelector(G + '[data-gy="2026"]').click(); return false; }
      const A = window.__stack.A, id = A.GRAVES.find(k => A.graveAt(k, 2026).climbs.length).id, o = document.querySelector(G + '[data-gopen]');
      if (!o || o.dataset.gopen !== id) { document.querySelector(G + '[data-ggr="' + id + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); return false; }
      return !!o.querySelector('.sk-gcause') && o.querySelector('.sk-gcause').textContent.length > 30 && !!o.querySelector('[data-gcarry="' + id + '"]'); }, G, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': a grave opened does not say what killed it and offer to carry it into your stack'));
    await gp.waitForFunction(G => { const v = window.__stack, A = v.A, o = document.querySelector(G + '[data-gopen]'), id = o ? o.dataset.gopen : null, gr = id && A.GRAVES.find(k => k.id === id);
      if (!gr) return false; if (A.keyOf(v.S.g) === A.keyOf(A.normal(gr.g))) return v.S.A.year === 0;
      const b = document.querySelector(G + '[data-gcarry]'); if (b && !v.busy()) b.click(); return false; }, G, { timeout: 30000, polling: 1000 })
      .catch(() => problems.push(tag + ': carrying a grave does not set your stack to its recipe from its first year'));
    if (await gp.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(tag + ': the graveyard scrolls sideways');
    await gp.close();
  }
}

/* the memory beside the chip (#1164): at the machine rung, sums inside the memory (the innovation hbm-pim) is a choice in
   the card's Do, its catch under it; choosing it cuts the machine's energy by the measured factor, and what moved most
   names the entry with its evidence (reported) and a guess (one workload). With a memory tier on the logic it is refused,
   said under the row, and nothing moves. Desktop at night */
async function memBeside() {
  const { browser3d, base, problems } = S;
  const tag = 'stack: the memory beside the chip', mp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  mp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await mp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await mp.goto(base + 'index.html#/stack/machine');
  const open = await mp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false;
    if (v.view.level !== 'rung' || v.view.i !== 5) { v.goRung(5); return false; }
    const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; }
    return !!document.querySelector('#stackv .sk-ctl [data-k="mem"][data-v="pim"]') && !!document.querySelector('#stackv .sk-ctl .sk-memsay'); }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
  if (!open) { problems.push(tag + ': the machine rung does not offer the memory beside the chip, with its catch, in its controls'); await mp.close(); return; }
  const was = await mp.evaluate(() => window.__stack.carry().R.rungs.machine.hands.energy);
  const pim = await mp.waitForFunction(was => { const v = window.__stack, D = v.diffs();
    if (v.S.F.mem !== 'pim' || !D.on || !D.items.length) { if (v.S.F.mem === 'pim') v.setFine('mem', 'hbm'); const b = document.querySelector('#stackv .sk-ctl [data-k="mem"][data-v="pim"]'); if (b && !v.busy()) b.click(); return null; }
    const R = v.carry().R, first = D.items[0];
    return R.fine.mem === 'pim' && Math.abs(R.rungs.machine.hands.energy / was - 0.38) < 1e-6 && first.ev.includes('reported') && first.ev.includes('guess') && D.items.some(d => d.rung === 'mind' && d.better === 'true') ? D.items.map(d => d.rung) : null; }, was, { timeout: 30000, polling: 700 }).then(r => r.jsonValue(), () => null);
  if (!pim) problems.push(tag + ': sums inside the memory does not cut the machine\'s energy by the measured factor and show what moved most with its evidence (reported, and a guess): ' + await mp.evaluate(() => JSON.stringify(window.__stack.diffs())));
  /* a memory tier on the logic: the choice is refused, said under the row, and the machine is as without it */
  const refused = await mp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false;
    if (v.S.F.tier !== 'mos2') { v.setFine('tier', 'mos2'); return false; }
    const R = v.carry().R, m = R.rungs.machine.more.mem, say = document.querySelector('#stackv .sk-ctl .sk-memsay');
    return !!m && m.refused === 'placed' && m.applied.length === 0 && !!say && say.classList.contains('warn') && say.textContent.length > 20; }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
  if (!refused) problems.push(tag + ': with a memory tier on the logic, sums inside the memory is not refused with its reason under the row');
  await mp.close();
}

/* the memory device a tier holds (#1165): at the block rung, with a tier on, a row of the eight cells and the device drawn
   against its three judges; each bar passes or fails as src/engines/tiers.js deviceOf says, for every cell, on both
   routes; STT-MRAM is refused for wear, said in what moved most with its writes. With no tier, no row. A phone: the row
   and one line, no bars, no sideways scroll */
async function memDevice() {
  const { browser3d, base, problems } = S;
  for (const [w, h, scheme] of [[1280, 820, 'dark'], [390, 844, 'light']]) {
    const tag = 'stack: the memory device ' + w, dp = await browser3d.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' });
    dp.on('pageerror', e => problems.push(tag + ': ' + e.message));
    await dp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
    await dp.goto(base + 'index.html#/stack/block');
    const open = await dp.waitForFunction(() => { const v = window.__stack; if (!v || v.busy()) return false;
      if (v.view.level !== 'rung' || v.view.i !== 3) { v.goRung(3); return false; }
      const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d && d.getAttribute('aria-selected') !== 'true') { d.click(); return false; }
      return !!document.querySelector('#stackv .sk-ctl [data-k="tier"][data-v="mos2"]') && !document.querySelector('#stackv .sk-ctl [data-k="cell"]'); }, null, { timeout: 40000, polling: 500 }).then(() => true, () => false);
    if (!open) { problems.push(tag + ': the block rung does not offer a memory tier with no device row while no tier is on'); await dp.close(); continue; }
    await dp.evaluate(() => import(new URL('src/engines/tiers.js', location.href).href).then(m => { window.__tiersSmoke = m; }));
    if (w < 500) {
      const one = await dp.waitForFunction(() => { const v = window.__stack; if (v.busy()) return false;
        if (v.S.F.tier !== 'mos2' || v.S.F.cell !== 'stt') { v.setFine('tier', 'mos2'); v.setFine('cell', 'stt'); return false; }
        const el = document.querySelector('#stackv .sk-ctl .sk-dev');
        return !!el && el.classList.contains('one') && !el.querySelector('.sk-dj') && el.dataset.why === 'wear' && /10⁶/.test(el.textContent) && !!document.querySelector('#stackv .sk-ctl [data-k="cell"][data-v="stt"]') && document.documentElement.scrollWidth <= innerWidth; }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
      if (!one) problems.push(tag + ': on a phone, a tier holding STT-MRAM does not show the device row and its refusal in one line, without sideways scroll');
      await dp.close(); continue;
    }
    /* every cell, on both routes: the three bars are deviceOf's */
    const bad = [];
    for (const route of ['bond', 'mono']) for (const cell of ['gain', 'sram', 'stt', 'sot', 'fecap', 'igzo', 'pcm', 'dram']) {
      const got = await dp.waitForFunction(([route, cell]) => { const v = window.__stack, Z = window.__tiersSmoke; if (v.busy() || !Z) return null;
        if (v.S.F.tier !== 'mos2' || v.S.F.route !== route || v.S.F.cell !== cell) { v.setFine('tier', 'mos2'); v.setFine('route', route); v.setFine('cell', cell); return null; }
        const el = document.querySelector('#stackv .sk-ctl .sk-dev[data-cell="' + cell + '"]'); if (!el) return null;
        const D = Z.deviceOf(cell, route, 'cache'), J = Object.fromEntries([...el.querySelectorAll('.sk-dj')].map(j => [j.dataset.judge, j]));
        const pass = k => J[k] && J[k].dataset.pass === '1', first = ['stage', 'writes', 'heat'].find(k => !pass(k)) || null;
        const want = { stage: 'stage', wear: 'writes', unknown: 'writes', hot: 'heat' }[D.why] || null;
        const ok = Object.keys(J).length === 3 && el.dataset.ok === String(D.ok) && el.dataset.why === (D.why || '') && first === want && (J.writes.dataset.fill === 'none') === (D.cycles == null && cell !== 'gain') &&
          (D.cycles == null || !Number.isFinite(D.cycles) || Math.abs(+J.writes.dataset.fill - (Math.log10(D.cycles) - 4) / 12) < 1e-3) && (D.why !== 'hot' || !pass('heat'));
        return { ok, why: D.why }; }, [route, cell], { timeout: 30000, polling: 500 }).then(r => r.jsonValue(), () => null);
      if (!got || !got.ok) bad.push(route + '/' + cell);
    }
    if (bad.length) problems.push(tag + ': the device\'s three bars do not match the engine (deviceOf) for ' + bad.join(', '));
    /* STT-MRAM bonded on: refused for wear, on the block, with its writes */
    const stt = await dp.waitForFunction(() => { const v = window.__stack, D = v.diffs(); if (v.busy()) return false;
      if (v.S.F.route !== 'bond') { v.setFine('route', 'bond'); return false; }
      if (v.S.F.cell !== 'stt' || !D.on || !D.items.length) { if (v.S.F.cell === 'stt') v.setFine('cell', 'gain'); const b = document.querySelector('#stackv .sk-ctl [data-k="cell"][data-v="stt"]'); if (b) b.click(); return false; }
      const R = v.carry().R, d = D.items[0];
      return !!R.refused && R.refused.why === 'wear' && d.refused && d.rung === 'block' && /STT-MRAM/.test(d.text) && /10⁶/.test(d.text) && document.documentElement.scrollWidth <= innerWidth; }, null, { timeout: 30000, polling: 700 }).then(() => true, () => false);
    if (!stt) problems.push(tag + ': STT-MRAM on a tier is not refused for wear in what moved most, named with its writes: ' + await dp.evaluate(() => JSON.stringify(window.__stack.diffs())));
    await dp.close();
  }
}

/* the graveyard on the field's own canvas, and Back from the graveyard won inside Your stack (#1235): on the field the five
   graves stand on their recipes' plots, in the need each comes closest at, those drawn solid exactly the ones graveAt says
   climb in the dial's year; then a lost machine's recipe (the Cell's, one gene changed) grown in the stack wins the
   challenge there, with no Claim it. Desktop at night */
async function gravesOnField() {
  const { browser3d, base, problems } = S;
  const tag = 'stack: the graves on the field', fp = await browser3d.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  fp.on('pageerror', e => problems.push(tag + ': ' + e.message));
  await fp.addInitScript(() => { try { localStorage.setItem('osl-quality', 'keep'); localStorage.setItem('osl-hints-v1', JSON.stringify({ seen: {}, off: true })); localStorage.removeItem('osl-stack'); localStorage.removeItem('osl-lang'); } catch (e) { /* no storage */ } });
  await fp.goto(base + 'index.html#/stack');
  for (const y of [2026, 1990]) {
    const ok = await fp.waitForFunction(y => { const v = window.__stack; if (!v || !v.graves) return false;
      if (v.graves().year !== y) { v.graveYear(y); return false; }
      if (v.view.level !== 'field') { if (!v.busy()) v.goField(); return false; } if (v.busy()) return false;
      const A = v.A, M = v.graves().marks, want = A.GRAVES.map(k => { const r = A.graveAt(k, y), ns = Object.keys(r.now); return { id: k.id, up: r.climbs.length > 0, n: A.NEEDS.indexOf(ns.reduce((b, n) => (r.now[n] > r.now[b] ? n : b), ns[0])), ri: v.RIDX.get(A.keyOf(A.normal(k.g))) }; });
      return M.length === 5 && want.every(w => M.some(m => m.id === w.id && m.up === w.up && m.n === w.n && m.ri === w.ri)) && (y !== 2026 || M.some(m => m.up)) && (y !== 1990 || !M.some(m => m.up)); }, y, { timeout: 40000, polling: 700 }).then(() => true, () => false);
    if (!ok) problems.push(tag + ': in ' + y + ' the field does not draw the five graves on their plots, solid exactly where the engine says they climb: ' + await fp.evaluate(() => JSON.stringify(window.__stack && window.__stack.graves && window.__stack.graves())));
  }
  /* won inside the stack: the Cell's recipe with what it is told fixed in hardware, grown year by year (the engine's
     suggestion each year), wins Back from the graveyard in the Do, and no Claim it is offered */
  const G = '#stackv .skframe .sk-growd .sk-graves ';
  const won = await fp.waitForFunction(G => { const v = window.__stack, A = v.A; if (v.busy()) return false;
    if (v.view.level !== 'stack') { v.goStack(...v.mine()); return false; }
    if (!document.querySelector(G)) { const d = document.querySelector('#stackv .skframe .modes3 [data-mode="do"]'); if (d) d.click(); return false; }
    if (document.querySelector(G + '[data-sk-goal="archgrave"][data-won]')) return !document.querySelector(G + '[data-gclaim]');
    const g = A.recipeOf('near/charge/fixed/few'), st = v.S.A;
    if (A.keyOf(st.g) !== 'near/charge/fixed/few' || st.year >= 25) { if (st.year >= 25) { const b = document.querySelector('#stackv .sk-dock .sk-again'); if (b) b.click(); return false; } for (const k of A.GENES) if (v.S.A.g[k] !== g[k]) v.setGene(k, g[k]); return false; }
    v.S.focus = A.suggest(st, 'archniche').dirs.slice(); v.grow(1); return false; }, G, { timeout: 60000, polling: 700 }).then(() => true, () => false);
  if (!won) problems.push(tag + ': a lost machine\'s recipe, one gene changed and grown in your stack, does not win Back from the graveyard there without Claim it: ' + await fp.evaluate(() => JSON.stringify({ g: window.__stack.S.A.g, y: window.__stack.S.A.year })));
  await fp.close();
}
