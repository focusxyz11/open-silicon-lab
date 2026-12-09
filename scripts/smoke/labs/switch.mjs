/* the labs section's check of the lab switch (src/data/labs/switch.js): its challenge played to its win on the labs'
   flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves) */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  /* invent a transistor, at the switch: graphene never turns off, a silicon switch with its gate all around spends less,
     tunnelling gets past the 60 mV line, and the same shape with a ferroelectric gate is one a factory could make. Each
     poll makes the next switch the goals still want, so the moves go on where a redraw left them */
  await playLab('transistor', "const P = '.player[data-ch=\"transistor\"] ', met = k => !!document.querySelector(P + '[data-swgoal=\"' + k + '\"][data-met]'), pick = (k, v) => { const b = document.querySelector(P + '[data-sw-' + k + '=\"' + v + '\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); };"
    + " pick('mat', 'si'); if (!met('energy')) pick('shape', 'gaa'); else if (!met('steep')) { pick('shape', 'fin'); pick('mech', 'tunnel'); } else if (!met('factory')) { pick('shape', 'gaa'); pick('mech', 'nc'); }",
  'Invent a transistor');
  /* graphene never turns off: its curve says so on the picture, and an invented material outside the band is a guess */
  await fp.waitForFunction(() => { const P = '.player[data-ch="transistor"] ', b = document.querySelector(P + '[data-sw-mat="graphene"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
    return !!document.querySelector(P + '.tswfig .tbad') && !!document.querySelector(P + '.tswfig .floor'); }, null, { timeout: 30000, polling: 1000 }).catch(() => problems.push(tag + ': graphene does not show that it never turns off'));
  await fp.waitForFunction(() => { const P = '.player[data-ch="transistor"] ', b = document.querySelector(P + '[data-sw-mat="own"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
    const set = (k, v) => { const i = document.querySelector(P + '#sw-' + k); if (i && i.value !== String(v)) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } };
    set('eg', 2.5); set('me', 5);
    return !!document.querySelector(P + '.tswband .me.out') && !!document.querySelector(P + '.tswbandsay.bad') && !!document.querySelector(P + '.tswfig .you.guess'); }, null, { timeout: 30000, polling: 1000 }).catch(() => problems.push(tag + ': an invented material outside the band is not marked a guess'));
  /* powers of ten in the font of their numbers (#373): raised tspans on the curve's axis and the band's, a sup on an
     invented material's traps, never Unicode's superscript digits (a fallback font drew them broken) */
  await fp.waitForFunction(re => { const P = '.player[data-ch="transistor"] ', p = document.querySelector(P); if (!p) return false;
    return p.querySelectorAll('.tswfig text.ax tspan.exp').length >= 5 && !!p.querySelector('.tswband text.ax tspan.exp') && !!p.querySelector('#sw-dit') && !!p.querySelector('.tswdial output sup.exp') && !new RegExp(re).test(p.textContent); }, '[\\u2070-\\u209f]', { timeout: 30000, polling: 1000 })
    .catch(() => problems.push(tag + ': the powers of ten are not raised numbers in the figures\' own font'));
  /* your switch becomes your chip's switch (#611): kept, it is the stack's (osl-stack's switch), and the lab says so */
  await fp.waitForFunction(() => { const P = '.player[data-ch="transistor"] ', pick = (k, v) => { const b = document.querySelector(P + '[data-sw-' + k + '="' + v + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); };
    pick('mat', 'si'); pick('shape', 'gaa'); pick('mech', 'nc');
    if (!document.querySelector(P + '[data-sw-kept]')) { const k = document.querySelector(P + '[data-sw-keep]'); if (k && !k.disabled) k.click(); return false; }
    let st = null; try { st = JSON.parse(localStorage.getItem('osl-stack') || 'null'); } catch (e) { /* none */ }
    return !!st && st.F.mat === 'si' && st.F.shape === 'gaa' && st.F.mech === 'nc' && !!document.querySelector(P + '.tswup [href="#/stack/switch"]'); }, null, { timeout: 30000, polling: 1000 })
    .catch(() => problems.push(tag + ': keeping a switch does not make it your chip\'s switch (osl-stack)'));
  /* the 60 mV front (#612): the ledger's switch attempts as points beside the line; one kept is ringed with its slip */
  await fp.waitForFunction(() => { const P = '.player[data-ch="transistor"] ', f = document.querySelector(P + '.tswfront'); if (!f) return false;
    return f.querySelectorAll('.tswqfig .pt').length >= 1 && !!f.querySelector('.tswqfig .line60') && !!f.querySelector('.tswqfig .pt.front') && !!f.querySelector('.tswqfig svg'); }, null, { timeout: 30000, polling: 1000 })
    .catch(() => problems.push(tag + ': the 60 mV front does not draw the ledger\'s switch attempts beside the line'));
  await fp.waitForFunction(() => { const P = '.player[data-ch="transistor"] ', pick = (k, v) => { const b = document.querySelector(P + '[data-sw-' + k + '="' + v + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); };
    pick('mat', 'ge'); pick('shape', 'gaa'); pick('mech', 'tunnel');
    const f = document.querySelector(P + '.tswfront'); if (!f) return false;
    if (!f.querySelector('.slip')) { const n = f.querySelector('[data-sign]'), b = f.querySelector('[data-swfront-keep]'); if (n && !n.value) n.value = 'Smoke'; if (b) b.click(); return false; }
    return !!f.querySelector('.tswqfig .ring') && !!f.querySelector('.tswqfig .pt.mine'); }, null, { timeout: 30000, polling: 1000 })
    .catch(() => problems.push(tag + ': keeping a switch on the 60 mV front does not ring it with its slip'));
  /* the level strip on the lab's frame (#876, #1009): Engineering lit, every level a link (the transistor's row is
     whole), and holding the model the strip leads down to Intuition's toy in the level view */
  await fp.goto(adr('#/do/transistor?lv=engineering.model'));
  await fp.waitForFunction(() => { const h = document.querySelector('section.f2:not([hidden]) > .lvhost:not([hidden])'), i = h && h.querySelector('a[data-lv="intuition"]');
    return !!document.querySelector('.player[data-ch="transistor"]') && !!h && !!h.querySelector('.lvon[data-lv="engineering"]') && !h.querySelector('.lvopen') && !!i && i.getAttribute('href') === '#/level/transistor/intuition/model'; }, null, { timeout: 60000, polling: 1000 })
    .catch(() => problems.push(tag + ': the lab on its frame shows no strip with Engineering lit, every level a link and Intuition\'s model one step down'));
  /* the front weighs a trade-off (#1194): swing, energy, speed (a point's size) and how sure it is to be made; silicon
     tunnelling, steeper and cheaper but far slower than the ferroelectric example, would join the front, not beat it */
  {
    await fp.goto(adr('#/do/transistor'));
    await fp.waitForFunction(() => { const P = '.player[data-ch="transistor"] ', pick = (k, v) => { const b = document.querySelector(P + '[data-sw-' + k + '="' + v + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); };
      pick('mat', 'si'); pick('shape', 'gaa'); pick('mech', 'tunnel');
      const f = document.querySelector(P + '.tswfront'), w = f && f.querySelector('[data-swwould]');
      return !!w && w.dataset.swwould === 'joins' && !!f.querySelector('.tswkey .k.sz') && !f.querySelector('.tswqfig path.fr'); }, null, { timeout: 60000, polling: 1000 })
      .catch(() => problems.push(tag + ': the switch front does not say that silicon tunnelling would join it as a trade-off (#1194)'));
  }
};
