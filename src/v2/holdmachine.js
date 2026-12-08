/* Your machine, the first page's block where a need is picked and each block's form set; an agent generates, engines
   check, you decide (src/v2/hold.js, its stub in src/v2/holdplates.js PL.machine). It reads the lab's blocks and fabrics
   (src/data/blocks.js, liquid.js), so it is fetched at the plate's first draw and never with the first page
   (docs/ARCHITECTURE.md, "What loads when"; #1056). */
import { w, sw, h, S, K, fg, changed } from './holdkit.js';
import { path, along, hatch, seg, lbl, at, put, out } from './holdplates.js';
import { NEED_IDS, FORMS } from '../data/hold.js';
import { NEEDS as ALL_NEEDS, BLOCKS, SOFTWARE_COST } from '../data/blocks.js';
import { LIQUIDS, FALLBACK } from '../data/liquid.js';

/* the needs (each part: its id, its block, its share of the work per answer; the parts that must stay changeable; the
   wires between parts, as indexes). Software and a liquid fabric cost what the machines' engine counts against a
   circuit made for the job (SOFTWARE_COST, asic-vs-cpu; the FPGA's energy in src/data/liquid.js, fpga-asic-gap); their
   words are machines.need.* (shared.json) */
export const NEEDS = NEED_IDS.map(id => { const n = ALL_NEEDS.find(x => x.id === id), ids = n.parts.map(p => p.id), at = e => ids.indexOf(e.split('.')[0]);
  return { id, parts: n.parts.map(p => [p.id, p.block, p.work]), change: n.change, wires: n.wires.map(([a, b]) => [at(a), at(b)]).filter(([a, b]) => a >= 0 && b >= 0) }; });
const STOCK = BLOCKS.filter(b => b.stock).map(b => b.id), FCOST = { software: SOFTWARE_COST, circuit: 1, liquid: LIQUIDS.find(l => l.id === FALLBACK).energy.value };
const formOf = (need, part) => (STOCK.includes(part[1]) ? 'stock' : S.forms[need.id + '.' + part[0]] || 'software');
function machEnergy(need, get) { let e = 0, tot = 0; for (const p of need.parts) { const f = get(p); e += p[2] * (f === 'stock' ? 1 : FCOST[f]); tot += p[2]; } return e / tot; }
function machNow() { const need = NEEDS[S.need], bad = need.change.find(id => formOf(need, need.parts.find(p => p[0] === id)) === 'circuit'); return { need, e: machEnergy(need, p => formOf(need, p)), ok: !bad, bad }; }
function agent() { const need = NEEDS[S.need], free = need.parts.filter(p => !STOCK.includes(p[1])); let n = 0, ok = 0, best = null;
  (function rec(i, pick) { if (i === free.length) { n++; const good = !need.change.some(id => pick[id] === 'circuit'); if (!good) return; ok++; const e = machEnergy(need, p => (STOCK.includes(p[1]) ? 'stock' : pick[p[0]])); if (!best || e < best.e) best = { e, pick: { ...pick } }; return; }
    for (const f of FORMS) { pick[free[i][0]] = f; rec(i + 1, pick); } })(0, {});
  for (const id in best.pick) S.forms[need.id + '.' + id] = best.pick[id]; S.agent = { n, ok }; }
/* a phone: the blocks in one row, each name under its block */
const narrow = () => innerWidth <= 760, tilePos = (need, i) => { const n = need.parts.length, sp = n > 4 ? 172 : 205, x0 = 500 - (n - 1) * sp / 2; return [x0 + i * sp, narrow() ? 360 : 400 + (i % 2 ? 62 : -62)]; };
export const plate = {
  frame: () => [w('s.yours'), sw('machines.need.' + NEEDS[S.need].id + '.t')],
  paint(c, T) { const need = NEEDS[S.need], ts = need.parts.length > 4 ? 138 : 158;
    for (const [a, b] of need.wires) { const p = tilePos(need, a), q = tilePos(need, b), pp = p[1] <= q[1] ? [p, [q[0], p[1]], q] : [p, [p[0], q[1]], q]; path(c, pp, K.ink, 3.5); c.fillStyle = K.red; const pt = along(pp, (T * .5 + a * .3) % 1); c.fillRect(pt[0] - 7, pt[1] - 7, 14, 14); }
    need.parts.forEach((p, i) => { const [cx, cy] = tilePos(need, i), x = cx - ts / 2, y = cy - ts / 2, f = formOf(need, p), bad = need.change.includes(p[0]) && f === 'circuit';
      c.fillStyle = K.plate; c.fillRect(x, y, ts, ts);
      if (f === 'stock') hatch(c, x, y, ts, ts, 18, fg(.22), 2);
      else if (f === 'software') { c.fillStyle = fg(.5); for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) c.fillRect(x + 14 + a * (ts - 28) / 5 - 3, y + 14 + b * (ts - 28) / 5 - 3, 6, 6); }
      else if (f === 'circuit') { c.fillStyle = K.ink; c.fillRect(x, y, ts, ts); c.strokeStyle = K.plate; c.lineWidth = 2.5; c.beginPath(); for (let a = 1; a < 5; a++) { c.moveTo(x + a * ts / 5, y + 12); c.lineTo(x + a * ts / 5, y + ts - 12); } c.stroke(); }
      else { c.strokeStyle = K.ink; c.lineWidth = 3; c.beginPath(); for (let a = 0; a < 5; a++) { const yy = y + 22 + a * (ts - 44) / 4; for (let xx = 0; xx <= ts - 24; xx += 4) { const py = yy + 7 * Math.sin(xx / 13 + T * 2.2 + a); if (!xx) c.moveTo(x + 12, py); else c.lineTo(x + 12 + xx, py); } } c.stroke(); }
      c.strokeStyle = bad ? K.red : K.ink; c.lineWidth = bad ? 6 : 3.5; c.strokeRect(x, y, ts, ts);
      if (need.change.includes(p[0])) { c.fillStyle = K.red; c.beginPath(); c.moveTo(x + ts, y); c.lineTo(x + ts - 34, y); c.lineTo(x + ts, y + 34); c.fill(); } }); },
  ui(host, pl) { const s = seg(host, NEEDS.map(n => sw('machines.need.' + n.id + '.t')), () => S.need, i => { S.need = i; S.agent = null; S.kept = false; pl.fade = 1; out('machine'); build(); }, [6, 4, 88]);
    const sub = lbl(host, '', 6, 12.5), tiles = h('div', 'layer on'); host.appendChild(tiles); let tb = [], nw = narrow();
    const build = () => { tiles.innerHTML = ''; tb = []; const need = NEEDS[S.need], ts = need.parts.length > 4 ? 13.8 : 15.8;
      /* i18n-ok: styles */ need.parts.forEach((p, i) => { const [cx, cy] = tilePos(need, i), b = h('button', nw ? 'mtile nw' : 'mtile'), bw = nw ? (need.parts.length > 4 ? 17.2 : 20.5) - 1.6 : ts + 6; b.type = 'button'; at(b, cx / 10 - bw / 2, cy / 10 - ts / 2, bw, nw ? ts + 22 : ts + 6.4); b.style.cssText += ';display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;line-height:1.1'; if (nw) b.style.paddingTop = ts + 1.2 + '%';
        b.innerHTML = '<b style="font-weight:600;font-size:max(11px,.92em);white-space:nowrap"></b><span class="lb" style="position:static;font-size:max(11px,calc(var(--p)*16))"></span>'; if (STOCK.includes(p[1])) b.disabled = true;
        b.onclick = () => { const k = need.id + '.' + p[0], f = S.forms[k] || 'software'; S.forms[k] = FORMS[(FORMS.indexOf(f) + 1) % FORMS.length]; S.kept = false; out('machine'); }; tiles.appendChild(b); tb.push([b, p]); }); };
    build();
    /* i18n-ok: styles */ const tri = h('div', 'tri'); const triAt = () => at(tri, 6, nw ? 63 : 70.5, 88, nw ? 33 : 25); triAt(); tri.style.cssText += ';display:grid;grid-template-columns:1fr 1.15fr 1fr;border:1.5px solid var(--ink);background:var(--plate)'; host.appendChild(tri);
    /* i18n-ok: styles */ const cell = (k, who) => { const d = h('div'); d.style.cssText = 'padding:5% 6% 4%;border-left:1.5px solid var(--ink);display:flex;flex-direction:column;justify-content:space-between;gap:4px;min-width:0'; d.innerHTML = '<span class="lb" style="position:static;white-space:normal">' + w('tri.' + k) + ' · <span class="red">' + w('tri.' + k + '.who') + '</span></span>'; tri.appendChild(d); return d; };
    const g = cell('gen'), ck = cell('chk'), dc = cell('dec'); g.style.borderLeft = '0';
    const gb = h('button', 'pbtn ghost', w('tri.gen.b')); gb.type = 'button'; gb.style.position = 'static'; gb.onclick = () => { agent(); out('machine'); }; g.appendChild(gb);
    /* i18n-ok: styles */ const en = h('div', 'big'); en.style.cssText = 'position:static;font-size:calc(var(--p)*76)'; ck.appendChild(en);
    /* i18n-ok: styles */ const kb = h('button', 'pbtn', w('tri.dec.b')); kb.type = 'button'; kb.style.cssText = 'position:static;white-space:normal'; kb.onclick = () => { S.kept = true; changed('kept'); out('machine'); out('island'); }; dc.appendChild(kb);
    const sg = host.querySelector('.seg');
    /* i18n-ok: styles */ sub.style.cssText += ';white-space:normal;width:88%';
    pl.sync = () => { s(); const m = machNow(); put(sub, sw('machines.need.' + m.need.id + '.d'));
      /* the need's words just under its row of needs, however many lines the row takes */
      if (host.clientHeight) at(sub, 6, (sg.offsetTop + sg.offsetHeight) / host.clientHeight * 100 + 3); [...sg.children].forEach((b, i) => put(b, sw('machines.need.' + NEEDS[i].id + '.t'))); if (nw !== narrow()) { nw = narrow(); build(); triAt(); } if (tb.length !== m.need.parts.length || tb[0][1] !== m.need.parts[0]) build();
      tb.forEach(([b, p]) => { const f = formOf(m.need, p); put(b.children[0], w('piece.' + p[0])); put(b.children[1], f === 'stock' ? w('form.stock') : w('form.' + f)); b.children[1].classList.toggle('hot', m.bad === p[0]); });
      put(en, '×' + (m.e >= 10 ? Math.round(m.e) : m.e.toFixed(1)) + '<small style="font-size:max(11px,calc(var(--p)*15.5))">' + (m.ok ? w('mach.ok') : w('mach.no')) + '</small>'); en.style.color = m.ok ? '' : 'var(--mid)'; kb.disabled = !m.ok || S.kept; put(kb, S.kept ? w('tri.dec.done') : w('tri.dec.b')); }; }
};

/* what the plate says it found, beside it */
export const say = () => { const m = machNow(); return sw('machines.need.' + m.need.id + '.why') + (m.ok ? '' : '<br><span class="ok">' + w('mach.bad', { part: w('piece.' + m.bad).toLowerCase() }) + '</span>') + (S.agent ? '<br>' + w('tri.gen.done', S.agent) : '') + (S.kept ? ' <b class="ok">' + w('tri.dec.done') + '</b>' : ''); };