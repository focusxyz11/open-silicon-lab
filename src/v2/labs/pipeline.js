/* The pipeline and its stalls (kind 'pipeline', at the studio's job), from src/engines/clockpower.js: six RISC-V
   instructions flow through the textbook five stages (fetch, decode, execute, memory, write back). An instruction that
   needs a result not ready yet waits, and the stage it would have used runs empty: a bubble. The picture draws the five
   stages at one tick, the instructions moving through them and the bubbles they leave, and under it the whole program
   tick by tick, with an arrow from each result to the instruction that waited for it. The dials are the clock and the
   two ways to fewer bubbles the engine models: forwarding (a result goes straight to the next instruction) and
   reordering (an independent instruction fills the gap a load leaves).
   The goal is a throughput within a power budget: instructions a second are the clock divided by the ticks each
   instruction takes (schedule's cpi), and the power is the lab's made-up chip at the lowest voltage its clock allows
   (power and lowestSafe, the curve of Half the power). Won when both are met, judged from the engine's numbers.
   A lab of the challenge player (src/v2/play.js): lab(L) -> { draw, click, input }. What the player set is kept in
   the view. */
import { still } from '../../core/ui.js';
import * as CP from '../../engines/clockpower.js';
import { loop } from './loop.js';

const A = 0.15;                                     // the share of the switches that flip each tick (the power curve's)
const GOAL = { thr: 2, w: 25 };                     // at least 2 billion instructions a second, on at most 25 W
const CLOCK = { min: 0.5, max: 4.3, step: 0.05 };   // GHz: up to the fastest clock the chip runs at its highest voltage
const START = 3;                                    // GHz, where the power curve's chip starts
const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const NT = CP.schedule().cycles;                    // the chart's width in ticks: the slowest schedule, so it never moves
const TICK_MS = 420;                                // a tick on screen while the program runs
const f2 = v => v.toFixed(2);

/* what the engine says for a setting: the schedule, the voltage and power, and instructions a second (billions) */
function readOf(o) {
  const s = CP.schedule({ forwarding: o.fwd, reorder: o.ro }), v = CP.lowestSafe(o.f), p = CP.power(A, v, o.f);
  const thr = o.f / s.cpi;
  return { s, v, p, thr, fast: thr >= GOAL.thr - 1e-9, cool: p.ok && p.total <= GOAL.w, met: thr >= GOAL.thr - 1e-9 && p.ok && p.total <= GOAL.w };
}
/* where an instruction is at a tick: -1 not fetched yet, 0..4 a stage (held in fetch or decode while it waits), 5 gone */
const posAt = (r, k) => k < r.IF ? -1 : k < r.ID ? 0 : k < r.EX ? 1 : k === r.EX ? 2 : k === r.MEM ? 3 : k === r.WB ? 4 : 5;
/* a stage runs empty at a tick while some instruction is before it and some already past it: a bubble */
const bubbleAt = (rows, k, st) => { const ps = rows.map(r => posAt(r, k)); return !ps.includes(st) && ps.some(p => p < st) && ps.some(p => p > st); };
const firstBubble = rows => { for (let k = 1; k <= NT; k++) for (let st = 1; st < 5; st++) if (bubbleAt(rows, k, st)) return k; return 5; };

export default function lab(L) {
  const { S, ch, el, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const st = () => view.pl || (view.pl = { f: START, fwd: false, ro: false, c: null, run: null });
  const see = () => { if (readOf(st()).met) win(); };

  /* ================= the picture ================= */
  function figure(o, R) {
    const narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches;
    const { rows, reasons, cycles, stalls } = R.s, ideal = R.s.ideal;
    const c = o.run ? o.run.c : (o.c == null ? firstBubble(rows) : o.c), k = Math.min(cycles, Math.floor(c)), fr = o.run ? c - Math.floor(c) : 0;
    const W = 320, H = narrow ? 226 : 196, BW = 52, GAP = 6, BX = i => 19 + i * (BW + GAP), BY = 18, BH = 30;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('ckp.pl.aria', { n: cycles, s: stalls })) + '">';
    s += '<defs><marker id="plarrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path class="plhead" d="M0 0L6 3L0 6z"/></marker>' +
      '<clipPath id="plpipe"><rect x="' + (BX(0) - 2) + '" y="' + BY + '" width="' + (BX(4) + BW - BX(0) + 4) + '" height="' + (BH + 16) + '"/></clipPath></defs>';
    /* ---- the five stages at tick k: the instructions in them, sliding on at the tick's end, and the bubbles ---- */
    STAGES.forEach((g, i) => {
      s += '<text class="ax plst" x="' + (BX(i) + BW / 2) + '" y="12" text-anchor="middle">' + esc(t('ckp.pl.st.' + g)) + '</text>';
      s += '<rect class="plbox" x="' + BX(i) + '" y="' + BY + '" width="' + BW + '" height="' + BH + '" rx="5"/>';
      if (i < 4) s += '<path class="plgo" d="M' + (BX(i) + BW + 1.5) + ' ' + (BY + BH / 2 - 3) + 'l3 3l-3 3"/>';
      if (bubbleAt(rows, k, i)) s += '<circle class="plbub" cx="' + (BX(i) + BW / 2) + '" cy="' + (BY + BH / 2) + '" r="9"/>';
    });
    /* where a token stands at a tick: in its stage's box; fetched and waiting its turn to be decoded, small in a line
       under the boxes (the engine fetches one instruction every tick, so those waiting queue there); off either end
       before it is fetched and once written back */
    const ease = x => { const y = Math.min(1, Math.max(0, (x - 0.6) / 0.4)); return y * y * (3 - 2 * y); };
    const spot = (r, n) => {
      const p = posAt(r, n);
      if (p === 0 && n > r.IF) { const j = rows.filter(q => q.IF < r.IF && n > q.IF && n < q.ID).length; return { x: BX(0) + j * 27, y: BY + BH + 4, k: 0.62, wait: 1 }; }
      return { x: p < 0 ? BX(0) - BW : p > 4 ? BX(4) + BW + GAP : BX(p) + 6, y: BY + 7, k: 1, wait: p === 1 && n > r.ID };
    };
    s += '<g clip-path="url(#plpipe)">';
    rows.forEach(r => {
      const a = posAt(r, k), b = k < cycles ? posAt(r, k + 1) : a;
      if ((a < 0 || a > 4) && (b < 0 || b > 4)) return;
      const A0 = spot(r, k), B0 = k < cycles ? spot(r, k + 1) : A0, e = ease(fr), lerp = key => A0[key] + (B0[key] - A0[key]) * e;
      s += '<g class="pltok' + (A0.wait ? ' wait' : '') + '" transform="translate(' + lerp('x').toFixed(1) + ' ' + lerp('y').toFixed(1) + ') scale(' + lerp('k').toFixed(3) + ')"><rect width="' + (BW - 12) + '" height="16" rx="4"/>' +
        '<text x="' + ((BW - 12) / 2) + '" y="11.2" text-anchor="middle">' + esc(r.code.split(' ')[0]) + '</text></g>';
    });
    s += '</g>';
    s += '<text class="ax" x="' + (BX(4) + BW) + '" y="62" text-anchor="end">' + esc(t('ckp.pl.tick', { c: k, n: cycles })) + '</text>';
    /* ---- the program, tick by tick ---- */
    const CX0 = narrow ? 34 : 88, CX1 = 314, cw = (CX1 - CX0) / NT, RY = narrow ? 84 : 80, rh = narrow ? 20 : 15, cx = n => CX0 + (n - 1) * cw, cy = i => RY + i * rh;
    for (let n = 1; n <= NT; n++) if (!narrow || n % 2) s += '<text class="ax pltn" x="' + (cx(n) + cw / 2).toFixed(1) + '" y="' + (RY - 4) + '" text-anchor="middle">' + n + '</text>';
    s += '<rect class="plnow" x="' + cx(k).toFixed(1) + '" y="' + (RY - 1) + '" width="' + cw.toFixed(1) + '" height="' + (rows.length * rh + 2) + '" rx="2"/>';
    rows.forEach((r, i) => {
      const y = cy(i);
      s += '<text class="plcode" x="4" y="' + (y + rh / 2 + 3) + '">' + esc(narrow ? r.code.split(' ')[0] : r.code.replace(/\s+/, ' ')) + '</text>';
      STAGES.forEach((g, j) => { const n = r[g];
        s += '<rect class="plcell s' + j + '" x="' + (cx(n) + 0.8).toFixed(1) + '" y="' + (y + 1.5) + '" width="' + (cw - 1.6).toFixed(1) + '" height="' + (rh - 3) + '" rx="2"/>' +
          '<text class="plcl" x="' + (cx(n) + cw / 2).toFixed(1) + '" y="' + (y + rh / 2 + 2.5) + '" text-anchor="middle">' + esc(t('ckp.pl.s.' + g)) + '</text>'; });
      for (let n = r.IF + 1; n < r.EX; n++) if (n !== r.ID) s += '<circle class="plring" cx="' + (cx(n) + cw / 2).toFixed(1) + '" cy="' + (y + rh / 2) + '" r="' + (narrow ? 4.4 : 3.6) + '"/>';
    });
    /* an arrow from each result an instruction waited for to the tick it could at last execute */
    const rowOf = m => rows.findIndex(r => r.code.split(' ')[0] === m);
    for (const w of reasons) {
      const pi = rowOf(w.from), ci = rowOf(w.ins); if (pi < 0 || ci < 0) continue;
      const P = rows[pi], C = rows[ci], from = w.id === 'nofwd' ? P.WB : w.id === 'load' ? P.MEM : P.EX;
      const x1 = cx(from) + cw - 1, y1 = cy(pi) + rh / 2 + 2, x2 = cx(C.EX) + 1, y2 = cy(ci) + rh / 2 - 2;
      s += '<path class="plarr" marker-end="url(#plarrow)" d="M' + x1.toFixed(1) + ' ' + y1 + 'C' + (x1 + 6).toFixed(1) + ' ' + (y2 - 4) + ' ' + (x2 - 8).toFixed(1) + ' ' + (y2 - 6) + ' ' + x2.toFixed(1) + ' ' + y2 + '"/>';
    }
    /* where it ended, and where it would have ended with no stall */
    const yb = cy(rows.length) + 1;
    s += '<line class="plend ideal" x1="' + (cx(ideal) + cw).toFixed(1) + '" x2="' + (cx(ideal) + cw).toFixed(1) + '" y1="' + (RY - 1) + '" y2="' + (yb + 3) + '"/>';
    if (cycles !== ideal) s += '<line class="plend" x1="' + (cx(cycles) + cw).toFixed(1) + '" x2="' + (cx(cycles) + cw).toFixed(1) + '" y1="' + (RY - 1) + '" y2="' + (yb + 3) + '"/>';
    s += '<text class="ax" x="4" y="' + (yb + 14) + '">' + esc(t(cycles === ideal ? 'ckp.pl.endsIdeal' : narrow ? 'ckp.pl.endsShort' : 'ckp.pl.ends', { n: cycles, i: ideal })) + '</text>';
    return '<figure class="plfig" data-f2="instrument" data-pl-stalls="' + stalls + '">' + s + '</svg><figcaption class="small muted">' + esc(t('ckp.pl.legend')) + '</figcaption></figure>';
  }

  /* ================= the card ================= */
  const gauge = g => '<div class="gauge' + (g.ok ? ' ok' : '') + '"><span class="gl">' + esc(g.l) + '</span><span class="gv">' + esc(g.v) + ' <span class="muted">' + esc(g.target) + '</span></span><span class="gbar"><span style="width:' + (g.f * 100).toFixed(0) + '%"></span></span></div>';
  function bench() {
    const o = st(), R = readOf(o), ok = R.met || !!S.done[ch.id];
    let h = head() + '<p class="small plintro">' + esc(t('ckp.pl.intro')) + '</p>';
    h += '<div class="goalbox' + (ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' +
      gauge({ l: t('ckp.pl.g.thr'), ok: R.fast, v: t('ckp.pl.bn', { v: f2(R.thr) }), target: t('ckp.pl.t.thr', { v: GOAL.thr }), f: Math.min(1, R.thr / GOAL.thr) }) +
      gauge({ l: t('ckp.pl.g.power'), ok: R.cool, v: t('ckp.watt', { v: R.p.total.toFixed(1) }), target: t('ckp.pl.t.power', { v: GOAL.w }), f: Math.min(1, GOAL.w / R.p.total) }) + '</div>';
    h += figure(o, R);
    /* the dials: the clock, and the two ways to fewer bubbles */
    h += '<div class="pldial"><label class="lab" for="pl-f"><b>' + esc(t('ckp.p.set.f')) + '</b> <output>' + esc(t('ckp.ghz', { v: f2(o.f) })) + '</output></label><div class="plstep">' +
      '<button type="button" class="chipb" data-pl-nudge="-1" aria-label="' + esc(t('ckp.less')) + '">−</button><input type="range" id="pl-f" data-pl="f" min="' + CLOCK.min + '" max="' + CLOCK.max + '" step="' + CLOCK.step + '" value="' + o.f + '">' +
      '<button type="button" class="chipb" data-pl-nudge="1" aria-label="' + esc(t('ckp.more')) + '">+</button></div></div>';
    h += '<div class="plfix">' + [['fwd', o.fwd], ['ro', o.ro]].map(([k, on]) => '<button type="button" class="chipb plopt" data-pl-opt="' + k + '" aria-pressed="' + on + '"><b>' + esc(t('ckp.pl.' + k)) + '</b><span class="small">' + esc(t('ckp.pl.' + k + 'D')) + '</span></button>').join('') + '</div>';
    h += '<div class="chips plrun"><button type="button" class="chipb" data-pl-step="-1" aria-label="' + esc(t('ckp.pl.back')) + '">‹</button>' +
      '<button type="button" class="btn primary" data-pl-run aria-pressed="' + !!o.run + '">' + esc(t(o.c != null && !o.run ? 'ckp.pl.again' : 'ckp.pl.run')) + '</button>' +
      '<button type="button" class="chipb" data-pl-step="1" aria-label="' + esc(t('ckp.pl.on')) + '">›</button></div>';
    h += '<div class="plread">' + [['volt', t('ckp.volt', { v: f2(R.v) })], ['cpi', f2(R.s.cpi)], ['stalls', String(R.s.stalls)], ['ticks', String(R.s.cycles)]]
      .map(([k, v]) => '<span><span class="small muted">' + esc(t('ckp.pl.r.' + k)) + '</span><b class="mono">' + esc(v) + '</b></span>').join('') + '</div>';
    /* what happened: the goal's state, then each wait the engine found and why */
    const say = R.met ? 'met' : R.fast ? 'hot' : R.cool ? 'slow' : 'neither';
    h += '<p class="small plsay ' + (R.met ? 'good' : '') + '">' + esc(t('ckp.pl.say.' + say, { w: R.p.total.toFixed(1), thr: f2(R.thr) })) + '</p>';
    /* each wait in a short line (two on a phone, and how many more), then why waits of that kind happen, once */
    const ws = R.s.reasons, phone = typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches, shown = phone ? ws.slice(0, 2) : ws;
    h += ws.length ? '<ul class="small plwhy">' + shown.map(w => '<li>' + esc(t('ckp.pl.wait', { ins: w.ins, from: w.from, reg: w.reg, n: w.cycles })) + '</li>').join('') +
      (ws.length > shown.length ? '<li class="muted">' + esc(t('ckp.pl.more', { n: ws.length - shown.length })) + '</li>' : '') + '</ul>' +
      [...new Set(ws.map(w => w.id))].map(id => '<p class="small muted plwhyk">' + esc(t('ckp.pl.whyk.' + id)) + '</p>').join('')
      : '<p class="small good plnone">' + esc(t('ckp.pl.why.none')) + '</p>' + (o.fwd && o.ro ? '<p class="small muted plwhyk">' + esc(t('ckp.ch.zeroStalls.done')) + '</p>' : '');
    if (!S.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('ckp.pl.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else h += '<p class="small good">' + esc(t('ckp.pl.done')) + '</p><p class="small plq">' + esc(t('ckp.pl.deeper')) + '</p>';
    return h + '<p class="small muted">' + esc(t('ckp.pl.note')) + '</p>' + doneNote() + reward();
  }

  /* ================= running the program ================= */
  /* one loop at a time: Run pressed again starts the program over in the loop already running */
  const runL = loop(el, (now, dt) => { const o = st(); if (!o.run) return false;
    const end = readOf(o).s.cycles;
    o.run.c = Math.min(end, o.run.c + dt / TICK_MS);
    if (o.run.c >= end) { o.run = null; o.c = end; }
    draw(); return !!o.run; }, () => { const o = st(); if (o.run) { o.c = Math.floor(o.run.c); o.run = null; } });
  function run() {
    const o = st();
    if (still()) { o.run = null; o.c = readOf(o).s.cycles; draw(); fx(); return; }
    o.run = { c: 1 }; draw(); fx(); runL.start();
  }
  function setF(v) { const o = st(); v = Math.min(CLOCK.max, Math.max(CLOCK.min, Math.round(v / CLOCK.step) * CLOCK.step)); v = +v.toFixed(2); if (v === o.f) return; o.f = v; see(); draw(); fx(); }
  return {
    draw: bench,
    click(e) { const q = sel => e.target.closest(sel), o = st();
      const n = q('[data-pl-nudge]'); if (n) { setF(o.f + CLOCK.step * +n.dataset.plNudge); return true; }
      const p = q('[data-pl-opt]'); if (p) { const k = p.dataset.plOpt; o[k] = !o[k]; see(); run(); return true; }
      if (q('[data-pl-run]')) { run(); return true; }
      const s = q('[data-pl-step]'); if (s) { const end = readOf(o).s.cycles, c = o.run ? Math.floor(o.run.c) : (o.c == null ? firstBubble(readOf(o).s.rows) : o.c);
        o.run = null; o.c = Math.min(end, Math.max(1, c + +s.dataset.plStep)); draw(); return true; }
      return false; },
    input(e) { const r = e.target.closest('[data-pl]'); if (!r) return false; setF(+r.value); return true; }
  };
}
