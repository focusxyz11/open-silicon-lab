/* The dark silicon budget (kind 'dark', challenge 'dark-budget', #1160), at the data centre's chip. A die of 1 cm² holds
   more blocks than a cold plate lets it light at once. Place blocks on it (a general core, a vector unit, a matrix unit,
   a video block, a signal block, a cache), light them or leave them dark: the heat bar fills, and past the limit the
   hottest block turns red and the clock steps down. Three jobs (a camera, a language model, a sensor) are run on your
   die by the engine, each kind of work on the block that suits it, everything else dark; the verdict says, job by job,
   whether your die or today's (four general cores) wins, and by how much. Won by a die that beats today's on two of the
   three jobs; open-ended after that: a better score than your own best or the field's (today's die) is credited, and
   the engine's own best of every layout is shown once you have won, never first.

   Everything here is drawn from src/engines/dark.js (#1163): dieOf for the lit die's power, heat and dark share, clockOf
   for the step-down, runNeed for a job's run, CHALLENGES for the bar, credit and best. Nothing is computed here; the
   blocks are packed on the die by area (a squarified treemap), only to draw them: where a block sits is not modelled.
   On a phone: one die, four blocks to place (the core and the three specialists), one job at a time (docs/PHONE.md).
   lab(L) gets the player's pieces and returns { draw, click, input }. What was tried is kept in the view; your best
   score for each job is kept in this browser (a convenience: the lab works without it). */
import { phone } from '../../core/ui.js';
import { fmtList } from '../../core/i18n.js';
import * as D from '../../engines/dark.js';

const START = { core: 4 };                        /* today's die: four general cores, the generalist's bar */
const PHONE_BLOCKS = ['core', 'matrix', 'codec', 'sensor'];
const KEY = 'osl-dark-best';
const W = 300, H = 236, S0 = 8, DIE = 220;       /* the picture: the die a square of DIE units, the heat bar beside it */
const BX = S0 + DIE + 18, BW = 16, TOP = 10, MAXW = 2 * D.LIMIT;
const x1 = v => (v >= 10 ? Math.round(v).toLocaleString('en') : v.toFixed(v >= 1 ? 1 : 2));
const fx = v => (v >= 100 ? Math.round(v).toLocaleString('en') : v >= 10 ? v.toFixed(0) : v.toFixed(v >= 1 ? 1 : 2));
const pc = v => Math.round(v * 100);
const ghz = f => f.toFixed(2);

function loadBest() { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
function saveBest(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* no storage */ } }

/* the blocks and the unused area packed on the die by area, largest first (a squarified treemap) */
function pack(items, R) {
  const out = [], sum = a => a.reduce((s, x) => s + x.v, 0);
  const worst = (row, side) => { if (!row.length) return Infinity; const s = sum(row), mx = Math.max(...row.map(r => r.v)), mn = Math.min(...row.map(r => r.v)); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); };
  const lay = (row, r) => {
    const s = sum(row);
    if (r.w >= r.h) { const w = s / r.h; let y = r.y; for (const it of row) { const h = it.v / w; out.push(Object.assign({}, it, { x: r.x, y, w, h })); y += h; } return { x: r.x + w, y: r.y, w: r.w - w, h: r.h }; }
    const h = s / r.w; let x = r.x; for (const it of row) { const w = it.v / h; out.push(Object.assign({}, it, { x, y: r.y, w, h })); x += w; } return { x: r.x, y: r.y + h, w: r.w, h: r.h - h };
  };
  let r = Object.assign({}, R), row = [], i = 0;
  while (i < items.length) {
    const side = Math.min(r.w, r.h), next = row.concat(items[i]);
    if (!row.length || worst(next, side) <= worst(row, side)) { row = next; i++; } else { r = lay(row, r); row = []; }
  }
  if (row.length) lay(row, r);
  return out;
}

export default function lab(L) {
  const { S, ch, el, esc, t, head, reward, doneNote, win, draw } = L, view = L.view;
  const st = () => {
    if (view.dk) return view.dk;
    const lay = D.normal(START), mine = loadBest();
    /* your die as it starts is your first best for each job, so a credit is for doing better than where you began */
    for (const n of D.NEEDS) { const s = D.scoreOf(lay, n.id); if (!(mine[n.id] > 0) || s < mine[n.id]) mine[n.id] = s; }
    return (view.dk = { lay, lit: Object.assign({}, lay), need: 'camera', phase: -1, mine, credit: null, tried: 0 });
  };
  const blocksShown = () => phone() ? D.BLOCKS.filter(b => PHONE_BLOCKS.includes(b.id)) : D.BLOCKS;
  const name = id => t('dk.b.' + id);
  const bar = id => D.best(id).generalist.score;
  /* a job on your die, against today's: the factor (above 1, yours wins), from the engine's scores */
  const against = (lay, id) => { const r = D.runNeed(lay, id); return { r, x: r.ok ? bar(id) / r.score : 0, pass: D.CHALLENGES[id].check(lay) }; };
  const layoutWords = lay => fmtList(D.BLOCKS.filter(b => lay[b.id]).map(b => t('dk.copies', { b: name(b.id), n: lay[b.id] })));

  /* ---- the die: each copy of each block, lit (coloured by its heat) or dark; the hottest red past the limit ---- */
  function figure(s) {
    const lay = s.lay, full = D.dieOf(lay, s.lit), clk = D.clockOf(lay, s.lit), ph = phone();
    const litIds = D.BLOCKS.filter(b => (s.lit[b.id] || 0) > 0).map(b => b.id);
    const top = litIds.reduce((m, id) => Math.max(m, D.blockOf(id).density), 0), over = !full.ok;
    const k = DIE * DIE / D.DIE_MM2, items = [];
    for (const b of [...D.BLOCKS].sort((a, c) => c.area - a.area)) for (let j = 0; j < lay[b.id]; j++) items.push({ id: b.id, j, v: b.area * k });
    const free = (D.DIE_MM2 - D.areaOf(lay)) * k;
    if (free > 0.5) items.push({ id: 'free', j: 0, v: free });
    const R = pack(items.sort((a, c) => c.v - a.v), { x: S0, y: TOP, w: DIE, h: DIE });
    let g = '<defs><pattern id="dkfree" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="dkhatch"/></pattern></defs>';
    g += '<rect class="dkdie" x="' + (S0 - 3) + '" y="' + (TOP - 3) + '" width="' + (DIE + 6) + '" height="' + (DIE + 6) + '" rx="5"/>';
    for (const it of R) {
      const x = it.x + 1.5, y = it.y + 1.5, w = Math.max(0, it.w - 3), h = Math.max(0, it.h - 3);
      if (it.id === 'free') { g += '<rect class="dkfree" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3"/>'; continue; }
      const b = D.blockOf(it.id), on = it.j < (s.lit[it.id] || 0), hot = on && over && b.density === top;
      const nm = name(it.id), fits = nm.length * 6.2 <= w - 6 && h >= 15;
      g += '<g class="dkblk ' + it.id + (on ? ' on' : '') + (hot ? ' hot' : '') + '" data-dk-blk="' + it.id + ':' + it.j + '">' +
        '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" style="--h:' + (b.density / 300).toFixed(3) + '"/>' +
        (fits ? '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (y + h / 2 + 3.5).toFixed(1) + '" text-anchor="middle">' + esc(nm) + '</text>' : '') + '</g>';
    }
    /* the heat bar: the hottest block at full clock (outlined, red past the limit), and as it runs after the step-down */
    const yOf = w => TOP + DIE - Math.min(1, w / MAXW) * DIE, run = clk ? clk.die.hottest : full.hottest, yl = yOf(D.LIMIT);
    g += '<rect class="dkbar" x="' + BX + '" y="' + TOP + '" width="' + BW + '" height="' + DIE + '" rx="4"/>';
    if (full.hottest > 0) g += '<rect class="dkfull' + (over ? ' over' : '') + '" x="' + BX + '" y="' + yOf(full.hottest).toFixed(1) + '" width="' + BW + '" height="' + (TOP + DIE - yOf(full.hottest)).toFixed(1) + '" rx="4"/>';
    if (run > 0) g += '<rect class="dkrun' + (clk ? '' : ' over') + '" x="' + (BX + 3) + '" y="' + yOf(run).toFixed(1) + '" width="' + (BW - 6) + '" height="' + (TOP + DIE - yOf(run)).toFixed(1) + '" rx="3"/>';
    g += '<line class="dklimit" x1="' + (BX - 5) + '" x2="' + (BX + BW + 5) + '" y1="' + yl.toFixed(1) + '" y2="' + yl.toFixed(1) + '"/>' +
      '<text class="dkk" x="' + (BX + BW + 7) + '" y="' + (yl + 3.5).toFixed(1) + '">' + esc(t('dk.fig.limit')) + '</text>';
    const aria = t('dk.fig.aria', { dark: pc(full.dark), hot: x1(full.hottest), lim: x1(D.LIMIT), f: ghz(clk ? clk.f : D.REFERENCE.f) });
    const svg = '<svg class="dksvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">' + g + '</svg>';
    /* the readings over the picture: the heat at full clock and as it runs, the clock, the share dark, the power */
    const rd = [['hot', clk && clk.stepped ? t('dk.v.step', { a: x1(full.hottest), b: x1(clk.die.hottest) }) : x1(full.hottest), over],
      ['clock', clk ? (clk.stepped ? t('dk.v.step', { a: ghz(D.REFERENCE.f), b: ghz(clk.f) }) : ghz(clk.f)) : t('dk.v.stop'), !clk || clk.stepped],
      ['dark', t('dk.v.pct', { v: pc(full.dark) }), false]].concat(ph ? [] : [['power', x1(clk ? clk.die.power : full.power), false]]);
    return '<figure class="dkfig" data-f2="instrument"><div class="dkread">' + rd.map(([k2, v, bad]) => '<span' + (bad ? ' class="bad"' : '') + '><span class="small muted">' + esc(t('dk.r.' + k2)) + '</span><b>' + esc(v) + '</b></span>').join('') + '</div>' +
      svg + '<figcaption class="small muted">' + esc(t('dk.fig.cap', { lim: x1(D.LIMIT) })) + '</figcaption></figure>';
  }
  /* what the heat does, in one sentence */
  function say(s) {
    const full = D.dieOf(s.lay, s.lit), clk = D.clockOf(s.lay, s.lit);
    const key = !full.litArea ? 'none' : !clk ? 'stop' : clk.stepped ? 'step' : 'ok';
    return '<p class="small dksay' + (key === 'stop' ? ' bad' : key === 'ok' ? ' good' : '') + '">' + esc(t('dk.say.' + key, { hot: x1(full.hottest), lim: x1(D.LIMIT), f: clk ? ghz(clk.f) : '', v: clk ? clk.v.toFixed(2) : '' })) + '</p>';
  }
  /* the goal: the three jobs, your die against today's on each */
  function goalbox(s) {
    const rs = D.NEEDS.map(n => Object.assign({ id: n.id }, against(s.lay, n.id))), n = rs.filter(r => r.pass).length, ok = n >= 2 || !!S.done[ch.id];
    return '<div class="goalbox' + (ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' + rs.map(r => '<div class="gauge' + (r.pass ? ' ok' : '') + '"><span class="gl">' + esc(t('dk.need.' + r.id)) + '</span><span class="gv">' + esc(t('dk.g.x', { x: fx(r.x) })) + ' <span class="muted">' + esc(t('dk.g.t')) + '</span></span><span class="gbar"><span style="width:' + (r.x / (r.x + 1) * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  }
  /* placing blocks: each block's copies, one more or one fewer; the die's area used */
  function palette(s) {
    const used = D.areaOf(s.lay);
    let h = '<p class="kicker">' + esc(t('dk.place', { used: Math.round(used), max: D.DIE_MM2 })) + '</p><div class="dkpal">';
    for (const b of blocksShown()) {
      const n = s.lay[b.id], more = n < D.MAX_COPIES && used + b.area <= D.DIE_MM2, less = n > (b.id === 'core' ? 1 : 0);
      h += '<div class="dkrow ' + b.id + '"><span class="dksw" aria-hidden="true"></span><span class="dkname"><b>' + esc(name(b.id)) + '</b><span class="small muted">' + esc(t('dk.bd.' + b.id, { a: b.area })) + '</span></span>' +
        '<span class="dkcount"><button type="button" class="chipb" data-dk-sub="' + b.id + '"' + (less ? '' : ' disabled') + ' aria-label="' + esc(t('dk.subA', { b: name(b.id) })) + '">−</button><b class="mono">' + n + '</b>' +
        '<button type="button" class="chipb" data-dk-add="' + b.id + '"' + (more ? '' : ' disabled') + ' aria-label="' + esc(t('dk.addA', { b: name(b.id) })) + '">+</button></span></div>';
    }
    return h + '</div>';
  }
  /* a job: its tabs, how your die runs it (each step lights its blocks on the die when tapped), and the verdict */
  function job(s) {
    const id = s.need, A = against(s.lay, id), r = A.r;
    let h = '<div class="dktabs" role="tablist" aria-label="' + esc(t('dk.jobs')) + '">' + D.NEEDS.map(n => '<button type="button" role="tab" class="chipb" data-dk-need="' + n.id + '" aria-selected="' + (n.id === id) + '">' + esc(t('dk.need.' + n.id)) + '</button>').join('') + '</div>';
    h += '<p class="small muted">' + esc(t('dk.needd.' + id)) + '</p>';
    h += '<ol class="dkphases">' + r.phases.map((p, i) => '<li><button type="button" class="chipb' + (s.phase === i ? ' on' : '') + '" data-dk-phase="' + i + '" aria-pressed="' + (s.phase === i) + '"><b>' + esc(t('dk.kind.' + p.kind)) + '</b><span class="small">' + esc(t('dk.phase', { b: name(p.by), n: s.lay[p.by], f: ghz(p.clock), s: x1(p.time) })) + '</span></button></li>').join('') + '</ol>';
    h += '<p class="small muted">' + esc(t('dk.phaseTap')) + '</p>';
    /* the verdict, job by job (on a phone the one shown) */
    const lines = (phone() ? [id] : D.NEEDS.map(n => n.id)).map(n => { const a = n === id ? A : against(s.lay, n), k = !a.r.ok ? 'cannot' : a.x > 1 + 1e-9 ? 'win' : a.x < 1 - 1e-9 ? 'lose' : 'tie';
      return '<li class="' + (k === 'win' ? 'good' : k === 'tie' ? '' : 'bad') + '">' + esc(t('dk.v.' + k, { need: t('dk.need.' + n), x: fx(k === 'lose' ? 1 / a.x : a.x), dark: pc(a.r.dark) })) + '</li>'; });
    h += '<ul class="small dkverdict">' + lines.join('') + '</ul>';
    if (s.credit) h += '<p class="small good dkcredit">' + esc(s.credit) + '</p>';
    return h;
  }
  /* once won: the engine's best of every layout, one sentence a job (never before: an AI could copy it) */
  function bests() {
    const ids = phone() ? [st().need] : D.NEEDS.map(n => n.id);
    return '<p class="kicker">' + esc(t('dk.bestK', { n: D.ALL.length.toLocaleString('en') })) + '</p><ul class="small dkbest">' + ids.map(id => { const b = D.best(id);
      return '<li>' + esc(t('dk.best', { need: t('dk.need.' + id), layout: layoutWords(b.layout), x: fx(b.margin), dark: pc(b.run.dark) })) + '</li>'; }).join('') + '</ul>';
  }
  function card() {
    const s = st(), done = !!S.done[ch.id];
    let h = head() + '<p class="small dkintro">' + esc(t('dk.intro')) + '</p>' + goalbox(s) + figure(s) + say(s);
    h += '<div class="chips dklight"><button type="button" class="chipb" data-dk-all="1">' + esc(t('dk.light.all')) + '</button><button type="button" class="chipb" data-dk-all="0">' + esc(t('dk.light.none')) + '</button></div>';
    h += palette(s) + job(s);
    if (!done) h += view.hint ? '<p class="small hint">' + esc(t('dk.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else h += '<p class="small good">' + esc(t('dk.done')) + '</p>' + bests();
    h += '<p class="small muted dknote">' + esc(t('dk.note', { lim: x1(D.LIMIT), a: pc(D.DARK_SHARE[0].dark), na: D.DARK_SHARE[0].nm, b: pc(D.DARK_SHARE[1].dark), nb: D.DARK_SHARE[1].nm })) + '</p>';
    return h + doneNote() + reward();
  }
  /* a new layout: everything on it lit, the jobs judged, a credit when a job's score beats your best or the field's */
  function relayout(lay) {
    const s = st(); s.lay = D.normal(lay); s.lit = Object.assign({}, s.lay); s.phase = -1; s.tried++;
    const got = [];
    for (const n of D.NEEDS) {
      const sc = D.scoreOf(s.lay, n.id), c = D.credit(sc, s.mine[n.id], bar(n.id));
      if (c.beatsMine) { got.push(t(c.beatsField ? 'dk.cr.both' : 'dk.cr.mine', { need: t('dk.need.' + n.id), x: fx(c.againstMine), f: fx(c.againstField || 0) })); s.mine[n.id] = sc; }
    }
    s.credit = got.length ? got.join(' ') : null;
    if (got.length) saveBest(s.mine);
    if (D.NEEDS.filter(n => D.CHALLENGES[n.id].check(s.lay)).length >= 2) win();
  }
  return {
    draw: card,
    click(e) {
      const q = sel => e.target.closest(sel), s = st();
      const a = q('[data-dk-add]'); if (a) { if (!a.disabled) relayout(Object.assign({}, s.lay, { [a.dataset.dkAdd]: s.lay[a.dataset.dkAdd] + 1 })); draw(); return true; }
      const b = q('[data-dk-sub]'); if (b) { if (!b.disabled) relayout(Object.assign({}, s.lay, { [b.dataset.dkSub]: s.lay[b.dataset.dkSub] - 1 })); draw(); return true; }
      const k = q('[data-dk-blk]'); if (k) { const [id, j] = k.dataset.dkBlk.split(':'), n = s.lit[id] || 0; s.lit = Object.assign({}, s.lit, { [id]: +j < n ? n - 1 : n + 1 }); s.lit[id] = Math.max(0, Math.min(s.lay[id], s.lit[id])); s.phase = -1; draw(); return true; }
      const l = q('[data-dk-all]'); if (l) { s.lit = l.dataset.dkAll === '1' ? Object.assign({}, s.lay) : {}; s.phase = -1; draw(); return true; }
      const n = q('[data-dk-need]'); if (n) { s.need = n.dataset.dkNeed; s.phase = -1; draw(); return true; }
      const p = q('[data-dk-phase]'); if (p) { const i = +p.dataset.dkPhase, ph = D.runNeed(s.lay, s.need).phases[i]; if (ph) { s.phase = i; s.lit = { [ph.by]: s.lay[ph.by], cache: s.lay.cache }; } draw(); return true; }
      return false;
    },
    input() { return false; }
  };
}
