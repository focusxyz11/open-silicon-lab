/* Spins that remember (kind 'settle', at the atom; #803, a prototype), from src/engines/settle.js: coupled spins that
   settle store memories and recall them. The same picture is a magnet and a memory (Hopfield 1982).
   The picture, flat (2.5D reads better here than 3D): three squares of spins, the stored pattern (with one spin and the
   others it hears marked), the damaged cue, and where the middle history settled; below, the fan of 100 histories of
   recall (the overlap with the stored pattern, sweep by sweep), those that recall in colour, the middle one thick.
   The four dials of Emergence: how many spins, the wiring (anyone at all, or neighbours on the grid), how many others
   each hears, how strongly each follows the others against the noise; and how many patterns are stored.
   Won when at least 90 of 100 histories recall with at least a tenth of a pattern stored per spin; the best load with
   everyone wired and with neighbours only are kept, so the cost of cheap wiring shows.
   A lab of the challenge player (src/v2/play.js): lab(L) -> { draw, click, input }. What the player set is kept in the
   view. */
import * as S from '../../engines/settle.js';
import { fanSeed } from '../../engines/together.js';

const NEED = 90;                 // histories of 100 that must recall
const LOAD = 0.1;                // patterns per spin the goal asks for
const SIDE = { min: 8, max: 20 };// the square's side: 64 to 400 spins
const VW = 300, VH = 244;
const GX = [8, 115, 222], GY = 20, GW = 70;          // the three squares
const FX = { x0: 30, x1: 292, y0: 132, y1: 220 };    // the fan's frame
const f2 = v => (Math.round(v * 100) / 100).toString();

/* fans kept while the page lives: the same setting always draws the same fan */
const FANS = new Map();
const keyOf = o => [o.n, o.wiring, o.hears, o.follow, o.patterns].join('|');
function fanOf(o) {
  const k = keyOf(o);
  if (!FANS.has(k)) { if (FANS.size > 40) FANS.clear(); FANS.set(k, S.recall(o)); }
  return FANS.get(k);
}

export default function lab(L) {
  const { S: game, ch, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const st = () => view.settle || (view.settle = { side: 12, wiring: 'all', hears: 143, follow: 10, patterns: 8, best: { all: 0, near: 0 } });
  const dialsOf = s => S.dialsOf({ n: s.side * s.side, wiring: s.wiring, hears: s.hears, follow: s.follow, patterns: s.patterns });
  const met = (d, F) => F.recalled >= NEED && d.patterns / d.n >= LOAD - 1e-9;
  const after = () => {
    const s = st(), d = dialsOf(s), F = fanOf(d);
    if (F.recalled >= NEED) { const w = d.hears === d.n - 1 ? 'all' : d.wiring; s.best[w] = Math.max(s.best[w] || 0, d.patterns / d.n); }
    if (met(d, F)) win();
    draw(); fx(); return true;
  };

  /* the middle history (by its last overlap): its seed, its stored pattern and cue, and where it settled */
  function middleOf(d, F) {
    const order = F.runs.map((h, i) => ({ m: h.m[S.PERIODS], i })).sort((a, b) => a.m - b.m || a.i - b.i);
    const i = order[order.length >> 1].i, seed = fanSeed(1, i), start = S.model(d).start(seed);
    return { seed, stored: start.x.slice(0, d.n), cue: Int8Array.from(start.s), end: F.runs[i].spins, m: F.runs[i].m };
  }

  function square(x0, spins, n, label, marks) {
    const side = S.sideOf(n), c = GW / side, gap = Math.min(0.8, c * 0.12);
    let g = '<text class="stllab" x="' + x0 + '" y="' + (GY - 6) + '">' + esc(label) + '</text>';
    for (let k = 0; k < n; k++) {
      const x = x0 + (k % side) * c, y = GY + Math.floor(k / side) * c;
      g += '<rect class="stlspin' + (spins[k] > 0 ? ' up' : '') + (marks && marks.has(k) ? ' hears' : '') + (marks && marks.me === k ? ' me' : '') +
        '" x="' + (x + gap / 2).toFixed(2) + '" y="' + (y + gap / 2).toFixed(2) + '" width="' + (c - gap).toFixed(2) + '" height="' + (c - gap).toFixed(2) + '" rx="' + (c * 0.18).toFixed(2) + '"/>';
    }
    return g;
  }

  function squares(d, mid) {
    const side = S.sideOf(d.n), me = Math.floor(side / 2) * side + Math.floor(side / 2);
    /* whom the middle spin hears, outlined (when it hears everyone, only the spin itself is marked) */
    const nb = S.neighbours(d, mid.seed), marks = new Set(d.hears === d.n - 1 ? [] : nb.slice(me * d.hears, (me + 1) * d.hears)); marks.me = me;
    const arrow = (x1, x2, label) => '<path class="stlarrow" d="M' + x1 + ' ' + (GY + GW / 2) + 'H' + (x2 - 1) + 'm-4-3.5l4 3.5l-4 3.5"/><text class="stlsmall" x="' + ((x1 + x2) / 2) + '" y="' + (GY + GW / 2 + 12) + '" text-anchor="middle">' + esc(label) + '</text>';
    let g = square(GX[0], mid.stored, d.n, t('settle.fig.stored'), marks) + square(GX[1], mid.cue, d.n, t('settle.fig.cue'), null) + square(GX[2], mid.end, d.n, t('settle.fig.settled'), null);
    g += arrow(GX[0] + GW + 3, GX[1] - 3, t('settle.fig.damage')) + arrow(GX[1] + GW + 3, GX[2] - 3, t('settle.fig.settle'));
    g += '<text class="stlsmall" x="' + GX[0] + '" y="' + (GY + GW + 11) + '">' + esc(t(d.hears === d.n - 1 ? 'settle.fig.hearsAll' : 'settle.fig.hears', { v: d.hears })) + '</text>';
    g += '<text class="stlval" x="' + GX[2] + '" y="' + (GY + GW + 11) + '">' + esc(t('settle.fig.overlap', { v: f2(mid.m[S.PERIODS]) })) + '</text>';
    return g;
  }

  function fanFig(F) {
    const { x0, x1, y0, y1 } = FX, T = S.PERIODS, X = k => x0 + (x1 - x0) * k / T, Y = v => y1 - (y1 - y0) * Math.max(0, Math.min(1, v));
    let g = '<text class="stllab" x="' + x0 + '" y="' + (y0 - 7) + '">' + esc(t('settle.fig.fan')) + '</text>';
    g += '<rect class="stlframe" x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '"/>';
    g += '<line class="stlneed" x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(S.RECALLED) + '" y2="' + Y(S.RECALLED) + '"/>';
    g += '<text class="stlsmall" x="' + (x0 - 3) + '" y="' + (Y(1) + 3) + '" text-anchor="end">1</text><text class="stlsmall" x="' + (x0 - 3) + '" y="' + (Y(S.RECALLED) + 6) + '" text-anchor="end">' + esc(f2(S.RECALLED)) + '</text><text class="stlsmall" x="' + (x0 - 3) + '" y="' + (Y(0) + 2) + '" text-anchor="end">0</text>';
    const pathOf = m => { let p = ''; for (let k = 0; k <= T; k++) p += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(m[k]).toFixed(1); return p; };
    let ok = '', lost = '';
    for (const h of F.runs) if (h.recalled) ok += pathOf(h.m); else lost += pathOf(h.m);
    g += '<path class="stlrun lost" d="' + lost + '"/><path class="stlrun ok" d="' + ok + '"/><path class="stlmid" d="' + pathOf(F.median) + '"/>';
    g += '<text class="stlsmall" x="' + x0 + '" y="' + (y1 + 11) + '">' + esc(t('settle.fig.start')) + '</text><text class="stlsmall" x="' + x1 + '" y="' + (y1 + 11) + '" text-anchor="end">' + esc(t('settle.fig.end', { v: T })) + '</text>';
    return g;
  }

  function figure(d, F) {
    const mid = middleOf(d, F);
    return '<figure class="stlfig" data-f2="instrument" data-stl-recalled="' + F.recalled + '"><svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + esc(t('settle.aria', { r: F.recalled, p: d.patterns, n: d.n })) + '">' +
      squares(d, mid) + fanFig(F) + '</svg><figcaption class="small muted">' + esc(t('settle.legend')) + '</figcaption></figure>';
  }

  function goalbox(d, F) {
    const ok = met(d, F), load = d.patterns / d.n;
    const gauge = (label, v, goal, frac, good) => '<div class="gauge' + (good ? ' ok' : '') + '"><span class="gl">' + esc(label) + '</span><span class="gv">' + esc(v) + ' <span class="muted">' + esc(goal) + '</span></span><span class="gbar"><span style="width:' + Math.min(100, frac * 100).toFixed(0) + '%"></span></span></div>';
    return '<div class="goalbox' + (ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' +
      gauge(t('settle.g.recall'), t('settle.of', { v: F.recalled }), t('settle.t.need', { v: NEED }), F.recalled / NEED, F.recalled >= NEED) +
      gauge(t('settle.g.load'), f2(load), t('settle.t.load', { v: f2(LOAD) }), load / LOAD, load >= LOAD - 1e-9) + '</div>';
  }

  function bench() {
    const s = st(), d = dialsOf(s), F = fanOf(d), all = d.hears === d.n - 1;
    let h = head() + '<p class="small stlintro">' + esc(t('settle.intro')) + '</p>' + goalbox(d, F) + figure(d, F);
    h += '<label class="lab" for="stl-side"><b>' + esc(t('settle.set.spins')) + '</b> <output>' + esc(t('settle.v.spins', { v: d.n })) + '</output></label><input type="range" id="stl-side" data-stl-side min="' + SIDE.min + '" max="' + SIDE.max + '" step="1" value="' + s.side + '">';
    h += '<p class="lab"><b>' + esc(t('settle.set.wiring')) + '</b></p><div class="stlwire" role="group">' +
      ['all', 'near'].map(w => '<button type="button" class="chipb" data-stl-wiring="' + w + '" aria-pressed="' + (d.wiring === w) + '">' + esc(t('settle.wiring.' + w)) + '</button>').join('') + '</div>';
    h += '<label class="lab" for="stl-hears"><b>' + esc(t('settle.set.hears')) + '</b> <output>' + esc(all ? t('settle.v.hearsAll', { v: d.hears }) : t('settle.v.hears', { v: d.hears })) + '</output></label><input type="range" id="stl-hears" data-stl-hears min="4" max="' + (d.n - 1) + '" step="1" value="' + d.hears + '">';
    h += '<label class="lab" for="stl-follow"><b>' + esc(t('settle.set.follow')) + '</b> <output>' + esc(t('settle.v.follow', { v: f2(d.follow) })) + '</output></label><input type="range" id="stl-follow" data-stl-follow min="1" max="40" step="1" value="' + Math.round(d.follow * 2) + '">';
    h += '<label class="lab" for="stl-patterns"><b>' + esc(t('settle.set.patterns')) + '</b> <output>' + esc(t('settle.v.patterns', { v: d.patterns, l: f2(d.patterns / d.n) })) + '</output></label><input type="range" id="stl-patterns" data-stl-patterns min="1" max="' + Math.min(S.DIALS.patterns.max, Math.round(d.n * 0.3)) + '" step="1" value="' + d.patterns + '">';
    const msg = F.recalled === 0 ? 'none' : F.recalled === 100 ? 'all' : 'some';
    h += '<p class="small stlmsg' + (F.recalled < NEED ? ' bad' : '') + '">' + esc(t('settle.msg.' + msg, { r: F.recalled })) + '</p>';
    h += '<p class="small stlbest">' + esc(t('settle.best', { all: f2(s.best.all || 0), near: f2(s.best.near || 0) })) + '</p>';
    if (!game.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('settle.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else h += '<p class="small good">' + esc(t('settle.done')) + '</p>';
    h += '<p class="small stlask">' + esc(t('settle.ask')) + '</p>';
    return h + '<p class="small muted">' + esc(t('settle.note', { flip: Math.round(S.DIALS.flip.def * 100), sweeps: S.PERIODS })) + '</p>' + doneNote() + reward();
  }

  return {
    draw: bench,
    click(e) {
      const w = e.target.closest('[data-stl-wiring]'), s = st();
      if (!w) return false;
      s.wiring = w.dataset.stlWiring;
      /* neighbours only starts from the eight round each spin; everyone wired starts from everyone */
      s.hears = s.wiring === 'near' ? 8 : s.side * s.side - 1;
      return after();
    },
    input(e) {
      const s = st(), el = e.target, v = +el.value;
      if (el.closest('[data-stl-side]')) {
        const wasAll = s.hears >= s.side * s.side - 1; s.side = v;
        s.hears = wasAll ? v * v - 1 : Math.min(s.hears, v * v - 1);
        s.patterns = Math.min(s.patterns, Math.round(v * v * 0.3));
        return after();
      }
      if (el.closest('[data-stl-hears]')) { s.hears = v; return after(); }
      if (el.closest('[data-stl-follow]')) { s.follow = v / 2; return after(); }
      if (el.closest('[data-stl-patterns]')) { s.patterns = v; return after(); }
      return false;
    }
  };
}
