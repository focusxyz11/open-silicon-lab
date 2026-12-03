/* Multiply as it travels (kind 'light', at the chip's links), from src/engines/paradigms.js: the core questions "Fight
   or use physics" and "Where things are". A number rides on light as its brightness. A Mach-Zehnder interferometer
   splits the light in two, delays one half by a phase set with a heater, and joins the halves again: they add or
   cancel, and the share that leaves the top is a weight, multiplied in as the light passes. First a guess (both arms
   the same: where does the light come out?), then the reveal; then two dials, the phase and the phase noise (heat and
   drift shift it on every pass). The goal is the engine's own check (lightGoal): a weight of a quarter, exact on at
   least 90% of 200 passes at this noise and no longer at one step more: the noise where it stops being exact. How sure
   each claim about light is comes from the matter it models (src/data/inventions.js light).
   The second challenge (kind 'lightmesh', #827): a table of weights in one pass, a mesh of these interferometers from
   src/engines/mesh.js (meshLab below).
   A lab of the challenge player (src/v2/play.js): lab(L) -> { draw, click, input }. */
import * as P from '../../engines/paradigms.js';
import * as Mesh from '../../engines/mesh.js';
import { matterOf } from '../../data/inventions.js';
import { claimList } from '../fid.js';
import { needWords } from '../../core/i18n.js';

export const GOAL = 'quarter', TARGET = P.PHOTONIC_TARGETS[GOAL];
export const START = { th: 0, n: 0 };
export const RANGE = { th: [0, 360, 2.5], n: [0, P.LIGHT_NOISES.length - 1, 1] };
/* three numbers sent through, as brightness */
const PULSES = [0.9, 0.6, 0.3];
/* the guess: where light put into the top comes out when both arms are the same; the answer is the engine's */
export const GUESSES = ['top', 'bottom', 'half'];
export function answer() { const p = P.mzi([1, 0], 0, 0).power; return p[0] > 0.9 ? 'top' : p[1] > 0.9 ? 'bottom' : 'half'; }
/* the engine's results, kept by their settings */
const GOALS = {};
export const goalOf = (th, n) => { const k = th + ':' + n; return GOALS[k] || (GOALS[k] = P.lightGoal({ goal: GOAL, theta: P.rad(th), noise: n })); };
/* the most noise (degrees) a weight stays exact at, for the phase that sets it (null: not exact even without noise) */
export function edgeOf(goal, th) {
  let at = null; for (const d of P.LIGHT_NOISES) { if (P.lightExact({ goal, theta: P.rad(th), noise: P.rad(d) }) >= P.LIGHT_EXACT) at = d; else break; }
  return at;
}
/* the phase that sends a share to the top: top = sin²(θ/2) */
export const phaseFor = share => 2 * Math.asin(Math.sqrt(share)) * 180 / Math.PI;

export default function lab(L) {
  if (L.ch.kind === 'lightmesh') return meshLab(L);
  const { S, ch, el, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const set = () => view.lgt || (view.lgt = Object.assign({ guess: null }, START));
  const pct = v => t('lgt.pct', { v: Math.round(v * 100) });
  const deg = v => t('lgt.deg', { v: Number.isInteger(v) ? v : v.toFixed(1) });
  if (!view.lgtWords) { view.lgtWords = 1; needWords('pages').then(() => { view.lgtWords = 2; if (el.isConnected) draw(); }); }

  function figure(o, G) {
    const shown = o.guess != null, p = P.mzi([1, 0], P.rad(o.th), 0).power, Wd = 380, H = 250, X = 44;
    let s = '<svg viewBox="0 0 ' + Wd + ' ' + H + '" role="img" aria-label="' + esc(shown ? t('lgt.aria', { th: deg(o.th), top: pct(p[0]), n: deg(P.LIGHT_NOISES[o.n]), e: pct(G.exact) }) : t('lgt.ariaHid')) + '">';
    /* the interferometer: two waveguides that meet in a splitter, part into two arms (a heater on the top one sets its
       phase), and meet in a second splitter; the light drawn as bright as its power on each stretch */
    const seg = {
      inT: 'M8 40H50C70 40 70 61 88 61H98', inB: 'M8 92H50C70 92 70 71 88 71H98',
      armT: 'M98 61H104C124 61 124 36 144 36H176C196 36 196 61 214 61H222', armB: 'M98 71H104C124 71 124 96 144 96H176C196 96 196 71 214 71H222',
      outT: 'M222 61H228C248 61 248 40 268 40H292', outB: 'M222 71H228C248 71 248 92 268 92H292'
    };
    const pw = { inT: 1, inB: 0, armT: 0.5, armB: 0.5, outT: shown ? p[0] : 0, outB: shown ? p[1] : 0 };
    s += '<g transform="translate(' + X + ' 0)">' + Object.values(seg).map(d => '<path class="guide" d="' + d + '"/>').join('');
    for (const [k, d] of Object.entries(seg)) if (pw[k] > 0.004) s += '<path class="beam halo" d="' + d + '" stroke-width="' + (3 + 7 * pw[k]).toFixed(1) + '" opacity="' + (0.1 + 0.25 * pw[k]).toFixed(2) + '"/><path class="beam" d="' + d + '" stroke-width="' + (1 + 2.2 * pw[k]).toFixed(1) + '" opacity="' + (0.25 + 0.75 * pw[k]).toFixed(2) + '"/>';
    s += '<rect class="split" x="82" y="56" width="22" height="20" rx="4"/><rect class="split" x="206" y="56" width="22" height="20" rx="4"/>' +
      '<text class="ax" x="93" y="112" text-anchor="middle">' + esc(t('lgt.fig.split')) + '</text><text class="ax" x="217" y="112" text-anchor="middle">' + esc(t('lgt.fig.split')) + '</text>';
    /* the heater: warmer as the phase it adds grows */
    s += '<rect class="heat" x="146" y="25" width="28" height="7" rx="2" opacity="' + (0.25 + 0.75 * o.th / 360).toFixed(2) + '"/><text class="ax" x="160" y="17" text-anchor="middle">' + esc(t('lgt.fig.phase', { v: deg(o.th) })) + '</text></g>';
    s += '<text class="ax" x="' + (X + 8) + '" y="30">' + esc(t('lgt.fig.in')) + '</text>' +
      '<text class="ax lv' + (shown ? '' : ' hid') + '" x="' + (Wd - 4) + '" y="30" text-anchor="end">' + esc(t('lgt.fig.top', { v: shown ? pct(p[0]) : '?' })) + '</text>' +
      '<text class="ax lv' + (shown ? '' : ' hid') + '" x="' + (Wd - 4) + '" y="108" text-anchor="end">' + esc(t('lgt.fig.bottom', { v: shown ? pct(p[1]) : '?' })) + '</text>';
    /* the multiply: three numbers as brightness in, each times the weight out of the top */
    /* three numbers in and three out, far enough apart that their figures never touch at a phone's size (#374) */
    const ym = 146, xi = i => 34 + i * 38, xo = i => 268 + i * 38;
    s += '<text class="ax" x="' + xi(1) + '" y="' + (ym - 17) + '" text-anchor="middle">' + esc(t('lgt.fig.mulIn')) + '</text><text class="ax" x="' + xo(1) + '" y="' + (ym - 17) + '" text-anchor="middle">' + esc(t('lgt.fig.mulOut')) + '</text>';
    PULSES.forEach((x, i) => { const out = x * p[0];
      s += '<circle class="pulse" cx="' + xi(i) + '" cy="' + ym + '" r="' + (2 + 7 * Math.sqrt(x)).toFixed(1) + '" opacity="' + (0.3 + 0.7 * x).toFixed(2) + '"/><text class="num" x="' + xi(i) + '" y="' + (ym + 22) + '" text-anchor="middle">' + x.toFixed(2) + '</text>';
      if (shown) s += '<circle class="pulse" cx="' + xo(i) + '" cy="' + ym + '" r="' + (out < 0.004 ? 0.8 : 2 + 7 * Math.sqrt(out)).toFixed(1) + '" opacity="' + (0.3 + 0.7 * Math.min(1, out)).toFixed(2) + '"/><text class="num" x="' + xo(i) + '" y="' + (ym + 22) + '" text-anchor="middle">' + out.toFixed(2) + '</text>'; });
    s += '<text class="times" x="190" y="' + (ym + 5) + '" text-anchor="middle">' + esc(t('lgt.fig.times', { w: shown ? p[0].toFixed(2) : '?' })) + '</text><path class="arrow" d="M132 ' + ym + 'H150M230 ' + ym + 'H250M246 ' + (ym - 3) + 'L250 ' + ym + 'L246 ' + (ym + 3) + '"/>';
    /* the passes: where each of 200 lands at this noise, on a close-up of the shares around the target, the band of exact around it */
    const LO = TARGET - 0.15, HI = TARGET + 0.15, x0 = 14, x1 = Wd - 14, xs = v => (x0 + (x1 - x0) * (Math.max(LO, Math.min(HI, v)) - LO) / (HI - LO)).toFixed(1), y0 = 194, y1 = 226;
    s += '<text class="ax" x="' + x0 + '" y="' + (y0 - 8) + '">' + esc(t('lgt.fig.passes', { n: P.LIGHT_RUNS, v: deg(P.LIGHT_NOISES[o.n]) })) + '</text>';
    s += '<rect class="band" x="' + xs(TARGET - 0.03) + '" y="' + y0 + '" width="' + (xs(TARGET + 0.03) - xs(TARGET - 0.03)).toFixed(1) + '" height="' + (y1 - y0) + '"/><line class="aim" x1="' + xs(TARGET) + '" x2="' + xs(TARGET) + '" y1="' + (y0 - 2) + '" y2="' + (y1 + 2) + '"/>';
    s += '<line class="axis" x1="' + x0 + '" x2="' + x1 + '" y1="' + y1 + '" y2="' + y1 + '"/>';
    [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4].forEach(v => { s += '<line class="axis" x1="' + xs(v) + '" x2="' + xs(v) + '" y1="' + y1 + '" y2="' + (y1 + 3) + '"/><text class="ax" x="' + xs(v) + '" y="' + (y1 + 14) + '" text-anchor="middle">' + esc(pct(v)) + '</text>'; });
    if (shown) {
      P.lightPasses({ theta: P.rad(o.th), noise: P.rad(P.LIGHT_NOISES[o.n]) }).forEach((v, k) => { const jy = y0 + 3 + ((k * 37) % 29) / 29 * (y1 - y0 - 6), ok = Math.abs(v - TARGET) < 0.03;
        s += '<circle class="pass' + (ok ? ' ok' : '') + '" cx="' + xs(v) + '" cy="' + jy.toFixed(1) + '" r="1.6"/>'; });
      s += '<text class="exact' + (G.holds ? ' good' : ' bad') + '" x="' + x1 + '" y="' + (y0 - 8) + '" text-anchor="end">' + esc(t('lgt.fig.exact', { v: pct(G.exact) })) + '</text>';
    }
    s += '</svg>';
    return '<figure class="lgtfig" data-f2="instrument">' + s + '<figcaption class="small muted">' + esc(t('lgt.legend')) + '</figcaption></figure>';
  }
  function goalbox(o, G) {
    const p = P.mzi([1, 0], P.rad(o.th), 0).power[0], T = P.LIGHT_EXACT, gs = [
      { k: 'w', ok: G.steer, v: pct(p), target: t('lgt.t.w', { v: pct(TARGET) }), f: G.steer ? 1 : Math.max(0.05, 1 - Math.abs(p - TARGET) * 2) },
      { k: 'exact', ok: G.holds, v: pct(G.exact), target: t('lgt.t.exact', { v: pct(T) }), f: Math.min(1, G.exact / T) },
      { k: 'more', ok: G.edge, v: G.more == null ? t('lgt.none') : pct(G.more), target: t('lgt.t.more', { v: pct(T) }), f: G.edge ? 1 : Math.max(0.05, 1 - (G.more - T) / (1 - T)) }];
    return '<div class="goalbox' + (G.met ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(G.met ? 'game.reached' : 'game.goalNow')) + '</p>' + gs.map(g => '<div class="gauge' + (g.ok ? ' ok' : '') + '"><span class="gl">' + esc(t('lgt.g.' + g.k)) + '</span><span class="gv">' + esc(g.v) + ' <span class="muted">' + esc(g.target) + '</span></span><span class="gbar"><span style="width:' + (g.f * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  }
  const dial = (id, value) => '<div class="lgtdial"><label class="lab" for="lgt-' + id + '"><b>' + esc(t('lgt.set.' + id)) + '</b> <output>' + esc(value) + '</output></label><div class="lgtstep"><button type="button" class="chipb" data-lgt-nudge="' + id + ':-1" aria-label="' + esc(t('lgt.less')) + '">−</button><input type="range" id="lgt-' + id + '" data-lgt="' + id + '" min="' + RANGE[id][0] + '" max="' + RANGE[id][1] + '" step="' + RANGE[id][2] + '" value="' + set()[id] + '"><button type="button" class="chipb" data-lgt-nudge="' + id + ':1" aria-label="' + esc(t('lgt.more')) + '">+</button></div></div>';
  function bench() {
    const o = set(), G = goalOf(o.th, o.n);
    let h = head() + '<p class="small lgtintro">' + esc(t('lgt.intro')) + '</p>' + (o.guess == null ? '' : goalbox(o, G)) + figure(o, G);
    if (o.guess == null) {
      h += '<div class="lgtguess"><p class="kicker">' + esc(t('bet.predictK')) + '</p><p class="small">' + esc(t('lgt.predict')) + '</p><div class="chips">' +
        GUESSES.map(g => '<button type="button" class="chipb" data-lgt-guess="' + g + '">' + esc(t('lgt.guess.' + g)) + '</button>').join('') + '</div></div>';
      return h + '<p class="small muted">' + esc(t('lgt.note')) + '</p>' + reward();
    }
    const a = answer();
    h += '<p class="small ' + (o.guess === a ? 'good' : 'hint') + '">' + esc(t(o.guess === a ? 'lgt.guess.right' : 'lgt.guess.off', { g: t('lgt.guess.' + o.guess), a: t('lgt.where.' + a) })) + ' ' + esc(t('lgt.why')) + '</p>';
    h += dial('th', deg(o.th)) + dial('n', t('lgt.v.n', { v: deg(P.LIGHT_NOISES[o.n]) }));
    const say = G.met ? 'met' : !G.steer ? 'aim' : !G.holds ? 'noisy' : 'more';
    h += '<p class="small lgtmsg ' + (G.met ? 'good' : say === 'more' ? '' : 'bad') + '">' + esc(t('lgt.msg.' + say, { v: pct(G.exact), w: deg(Math.round(phaseFor(TARGET) * 10) / 10) })) + '</p>';
    if (view.lgtWords === 2) h += '<div class="lgtclaims"><p class="kicker">' + esc(t('lgt.claims')) + '</p>' + claimList(matterOf('light')) + '</div>';
    if (!S.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('lgt.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else { const q = edgeOf(GOAL, o.th), half = edgeOf('split', phaseFor(0.5)); h += '<p class="small good">' + esc(t('lgt.done', { q: deg(q == null ? 0 : q), h: deg(half == null ? 0 : half) })) + '</p>'; }
    return h + '<p class="small muted">' + esc(t('lgt.note')) + '</p>' + doneNote() + reward();
  }
  const after = () => { const o = set(); if (o.guess != null && goalOf(o.th, o.n).met) win(); draw(); fx(); return true; };
  return {
    draw: bench,
    click(e) { const q = s => e.target.closest(s), o = set();
      const g = q('[data-lgt-guess]'); if (g) { o.guess = g.dataset.lgtGuess; return after(); }
      const n = q('[data-lgt-nudge]'); if (n) { const [k, d] = n.dataset.lgtNudge.split(':'), [lo, hi, step] = RANGE[k]; o[k] = Math.min(hi, Math.max(lo, +(o[k] + step * +d).toFixed(2))); return after(); }
      return false; },
    input(e) { const r = e.target.closest('[data-lgt]'); if (!r) return false; set()[r.dataset.lgt] = +r.value; return after(); }
  };
}

/* A table of weights in one pass of light (kind 'lightmesh', #827), from src/engines/mesh.js: four numbers ride in on
   four guides as brightness; a rectangle of the interferometers above, each set to its own θ and φ (Mesh.decompose),
   carries out a whole 4×4 table of weights as the light crosses it. Two dials: the mesh's size (2, 4 or 8 inputs; the
   phone 2 or 4, docs/PHONE.md) and the phase noise, the light lab's own steps. The picture is what the engine computes:
   the light on every guide after each column on one noisy pass (Mesh.run), the fidelity of each of 200 passes, and the
   share of passes exact for every size at this noise. The goals are the engine's own (Mesh.meshGoal): the 4×4 exact at
   the most noise it bears, then the size at which the same noise stops being exact. */
export const MESH_START = { n: Mesh.MESH_START.n, noise: Mesh.MESH_START.noise, table: null };
/* the sizes offered here: the phone leaves out the 8×8, whose 28 interferometers do not read at its width */
const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches;
export const sizesOn = narrow => (narrow ? Mesh.MESH_SIZES.slice(0, 2) : Mesh.MESH_SIZES);
/* the numbers sent in: brightness falling from the top guide down, all the light adding to one */
export function inputsOf(n) { const w = Array.from({ length: n }, (_, i) => n - i), sum = w.reduce((a, b) => a + b, 0); return w.map(v => Math.sqrt(v / sum)); }
/* the engine's goals, kept by their settings */
const MGOALS = {};
export const meshGoalOf = (n, noise, table) => { const k = n + ':' + noise + ':' + table; return MGOALS[k] || (MGOALS[k] = Mesh.meshGoal({ n, noise, table })); };

function meshLab(L) {
  const { S, ch, el, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const set = () => view.lgm || (view.lgm = Object.assign({}, MESH_START));
  const pct = v => t('lgt.pct', { v: Math.round(v * 100) });
  const deg = v => t('lgt.deg', { v: Number.isInteger(v) ? v : v.toFixed(1) });
  const sz = n => t('lgt.mesh.size', { n });
  if (!view.lgtWords) { view.lgtWords = 1; needWords('pages').then(() => { view.lgtWords = 2; if (el.isConnected) draw(); }); }
  const sizes = () => sizesOn(phone());
  /* the size shown: an 8×8 chosen on a wide screen is drawn as the 4×4 on a phone */
  const nOf = o => (sizes().includes(o.n) ? o.n : sizes()[sizes().length - 1]);

  function figure(o, G, n) {
    const Wd = 480, H = 262, mesh = Mesh.meshFor(n), U = Mesh.tableFor(n), x = inputsOf(n), noise = P.rad(P.LIGHT_NOISES[o.noise]);
    const R = Mesh.run(mesh, x, { noise }), want = Mesh.product(U, x).map(a => a.re * a.re + a.im * a.im);
    const x0 = 78, x1 = 360, top = 30, gap = Math.min(36, 140 / (n - 1)), yg = g => top + g * gap, cw = (x1 - x0) / mesh.cols, xb = c => x0 + c * cw, xc = c => x0 + (c + 0.5) * cw;
    let s = '<svg viewBox="0 0 ' + Wd + ' ' + H + '" role="img" aria-label="' + esc(t('lgt.mesh.aria', { n: sz(n), k: mesh.cells.length, v: deg(P.LIGHT_NOISES[o.noise]), e: pct(G.exact) })) + '">';
    s += '<text class="ax" x="' + ((x0 + x1) / 2) + '" y="12" text-anchor="middle">' + esc(t('lgt.mesh.fig.mesh', { k: mesh.cells.length, c: mesh.cols })) + '</text>';
    /* the guides, then the light on each stretch: before a column's interferometers as it arrives, after them as it leaves */
    for (let g = 0; g < n; g++) s += '<path class="guide" d="M' + (x0 - 8) + ' ' + yg(g) + 'H' + (x1 + 8) + '"/>';
    const beam = (xa, xz, y, p) => p > 0.004 ? '<path class="beam halo" d="M' + xa.toFixed(1) + ' ' + y + 'H' + xz.toFixed(1) + '" stroke-width="' + (2 + 6 * Math.sqrt(p)).toFixed(1) + '" opacity="' + (0.1 + 0.25 * Math.sqrt(p)).toFixed(2) + '"/><path class="beam" d="M' + xa.toFixed(1) + ' ' + y + 'H' + xz.toFixed(1) + '" stroke-width="' + (0.8 + 2 * Math.sqrt(p)).toFixed(1) + '" opacity="' + (0.25 + 0.75 * Math.sqrt(p)).toFixed(2) + '"/>' : '';
    for (let c = 0; c < mesh.cols; c++) for (let g = 0; g < n; g++) s += beam(c ? xb(c) : x0 - 8, xc(c), yg(g), R.stages[c][g]) + beam(xc(c), c === mesh.cols - 1 ? x1 + 8 : xb(c + 1), yg(g), R.stages[c + 1][g]);
    /* each interferometer: a box across its two guides, its heater warmer as its θ grows */
    const bw = Math.min(18, cw * 0.62);
    for (const c of mesh.cells) {
      const cxp = xc(c.col), ya = yg(c.m) - 5, h = gap + 10, warm = (c.theta % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
      s += '<rect class="mzi" x="' + (cxp - bw / 2).toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3"/>' +
        '<rect class="heat" x="' + (cxp - bw / 4).toFixed(1) + '" y="' + (yg(c.m) + gap / 2 - 1.5).toFixed(1) + '" width="' + (bw / 2).toFixed(1) + '" height="3" rx="1" opacity="' + (0.25 + 0.75 * warm).toFixed(2) + '"/>';
    }
    /* the numbers in (their brightness) and the light out against the exact product (a tick) */
    s += '<text class="ax" x="' + (x0 - 22) + '" y="12" text-anchor="middle">' + esc(t('lgt.mesh.fig.in')) + '</text><text class="ax" x="' + (x1 + 14) + '" y="12">' + esc(t('lgt.mesh.fig.out')) + '</text>';
    const big = n <= 4, bl = 80;
    for (let g = 0; g < n; g++) {
      const y = yg(g), p = R.power[g], w = want[g];
      s += '<circle class="pulse" cx="' + (x0 - 18) + '" cy="' + y + '" r="' + (1.5 + 5 * x[g]).toFixed(1) + '" opacity="' + (0.35 + 0.65 * x[g]).toFixed(2) + '"/>';
      if (big) s += '<text class="num" x="' + (x0 - 28) + '" y="' + (y + 3) + '" text-anchor="end">' + x[g].toFixed(2) + '</text>';
      s += '<rect class="obar" x="' + (x1 + 14) + '" y="' + (y - 3) + '" width="' + (bl * Math.min(1, p)).toFixed(1) + '" height="6" rx="1.5"/><line class="aim" x1="' + (x1 + 14 + bl * Math.min(1, w)).toFixed(1) + '" x2="' + (x1 + 14 + bl * Math.min(1, w)).toFixed(1) + '" y1="' + (y - 6) + '" y2="' + (y + 6) + '"/>';
    }
    /* the passes: the fidelity of each of 200 noisy passes of this table, the band of exact beside it */
    const fs = Mesh.meshPasses({ n, noise }), LO = 0.96, y0 = 212, y1 = 240, px0 = 16, px1 = 280, xs = v => (px0 + (px1 - px0) * (Math.max(LO, Math.min(1, v)) - LO) / (1 - LO)).toFixed(1);
    s += '<text class="ax" x="' + px0 + '" y="' + (y0 - 12) + '">' + esc(t('lgt.mesh.fig.passes', { n: fs.length, v: deg(P.LIGHT_NOISES[o.noise]) })) + '</text>';
    s += '<rect class="band" x="' + xs(Mesh.MESH_EXACT) + '" y="' + y0 + '" width="' + (xs(1) - xs(Mesh.MESH_EXACT)).toFixed(1) + '" height="' + (y1 - y0) + '"/><line class="axis" x1="' + px0 + '" x2="' + px1 + '" y1="' + y1 + '" y2="' + y1 + '"/>';
    [0.96, 0.97, 0.98, 0.99, 1].forEach(v => { s += '<line class="axis" x1="' + xs(v) + '" x2="' + xs(v) + '" y1="' + y1 + '" y2="' + (y1 + 3) + '"/><text class="ax" x="' + xs(v) + '" y="' + (y1 + 14) + '" text-anchor="' + (v === 1 ? 'end' : v === LO ? 'start' : 'middle') + '">' + (v === 1 ? '1' : v.toFixed(2)) + '</text>'; });
    fs.forEach((v, k) => { const jy = y0 + 3 + ((k * 37) % 29) / 29 * (y1 - y0 - 6); s += '<circle class="pass' + (v >= Mesh.MESH_EXACT ? ' ok' : '') + '" cx="' + xs(v) + '" cy="' + jy.toFixed(1) + '" r="1.6"/>'; });
    /* the sizes: the share of passes exact for each at this noise, the line it must reach */
    const bx = i => 340 + i * 46, by0 = 210, by1 = 240, byv = v => by1 - (by1 - by0) * v;
    s += '<text class="ax" x="' + (bx(0) - 4) + '" y="' + (y0 - 12) + '">' + esc(t('lgt.mesh.fig.sizes')) + '</text>';
    sizes().forEach((m, i) => { const e = Mesh.meshExact({ n: m, noise }), ok = e >= P.LIGHT_EXACT;
      s += '<rect class="sbar' + (ok ? ' ok' : '') + (m === n ? ' on' : '') + '" data-lgt-mesh-bar="' + m + '" x="' + bx(i) + '" y="' + byv(e).toFixed(1) + '" width="28" height="' + Math.max(0.5, (by1 - by0) * e).toFixed(1) + '" rx="2"/>' +
        '<text class="ax' + (m === n ? ' lv' : '') + '" x="' + (bx(i) + 14) + '" y="' + (by1 + 14) + '" text-anchor="middle">' + esc(sz(m)) + '</text>'; });
    s += '<line class="aim" x1="' + (bx(0) - 4) + '" x2="' + (bx(sizes().length - 1) + 32) + '" y1="' + byv(P.LIGHT_EXACT).toFixed(1) + '" y2="' + byv(P.LIGHT_EXACT).toFixed(1) + '"/>';
    s += '<text class="exact' + (G.exact >= P.LIGHT_EXACT ? ' good' : ' bad') + '" x="' + px1 + '" y="' + (y0 - 12) + '" text-anchor="end">' + esc(t('lgt.fig.exact', { v: pct(G.exact) })) + '</text>';
    s += '</svg>';
    return '<figure class="lgtfig lgtmesh" data-f2="instrument" data-lgt-mesh-n="' + n + '" data-lgt-mesh-noise="' + P.LIGHT_NOISES[o.noise] + '">' + s + '<figcaption class="small muted">' + esc(t('lgt.mesh.legend')) + '</figcaption></figure>';
  }
  function goalbox(o, G, n) {
    const e4 = Mesh.meshExact({ n: 4, noise: P.rad(P.LIGHT_NOISES[o.noise]) }), T = P.LIGHT_EXACT, gs = [
      { k: 'table', ok: G.table, v: G.table ? deg(P.LIGHT_NOISES[o.table == null ? o.noise : o.table]) : pct(e4), target: t('lgt.mesh.t.table', { v: pct(T) }), f: G.table ? 1 : Math.min(0.95, o.noise / Math.max(1, Mesh.edgeOf(4) || 1)) },
      { k: 'size', ok: G.size, v: G.size ? sz(n) : pct(G.exact), target: t('lgt.mesh.t.size', { v: pct(T) }), f: G.size ? 1 : G.exact >= T ? 0.3 : 0.6 }];
    return '<div class="goalbox' + (G.ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(G.ok ? 'game.reached' : 'game.goalNow')) + '</p>' + gs.map(g => '<div class="gauge' + (g.ok ? ' ok' : '') + '" data-lgt-mesh-goal="' + g.k + '"><span class="gl">' + esc(t('lgt.mesh.g.' + g.k)) + '</span><span class="gv">' + esc(g.v) + ' <span class="muted">' + esc(g.target) + '</span></span><span class="gbar"><span style="width:' + (g.f * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  }
  const dial = (id, max, value, now) => '<div class="lgtdial"><label class="lab" for="lgt-mesh-' + id + '"><b>' + esc(t('lgt.mesh.set.' + id)) + '</b> <output>' + esc(value) + '</output></label><div class="lgtstep"><button type="button" class="chipb" data-lgm-nudge="' + id + ':-1" aria-label="' + esc(t('lgt.less')) + '">−</button><input type="range" id="lgt-mesh-' + id + '" data-lgm="' + id + '" min="0" max="' + max + '" step="1" value="' + now + '"><button type="button" class="chipb" data-lgm-nudge="' + id + ':1" aria-label="' + esc(t('lgt.more')) + '">+</button></div></div>';
  function bench() {
    const o = set(), n = nOf(o), G = meshGoalOf(n, o.noise, o.table);
    let h = head() + '<p class="small lgtintro">' + esc(t('lgt.mesh.intro')) + '</p>' + goalbox(o, G, n) + figure(o, G, n);
    h += dial('n', sizes().length - 1, sz(n), sizes().indexOf(n)) + dial('noise', P.LIGHT_NOISES.length - 1, t('lgt.v.n', { v: deg(P.LIGHT_NOISES[o.noise]) }), o.noise);
    const say = G.ok ? 'met' : !G.table ? (G.tableNow ? 'table' : n !== 4 ? 'four' : G.exact >= P.LIGHT_EXACT ? 'more' : 'noisy') : G.exact >= P.LIGHT_EXACT ? 'size' : 'below';
    h += '<p class="small lgtmsg ' + (G.ok || say === 'table' ? 'good' : say === 'noisy' || say === 'below' ? 'bad' : '') + '">' + esc(t('lgt.mesh.msg.' + say, { v: pct(G.exact), n: sz(n), b: G.below ? sz(G.below) : '' })) + '</p>';
    if (view.lgtWords === 2) h += '<div class="lgtclaims"><p class="kicker">' + esc(t('lgt.claims')) + '</p>' + claimList(matterOf('light')) + '</div>';
    if (!S.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('lgt.mesh.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else { const e = Mesh.MESH_SIZES.map(m => { const i = Mesh.edgeOf(m); return deg(i == null ? 0 : P.LIGHT_NOISES[i]); }); h += '<p class="small good">' + esc(t('lgt.mesh.done', { a: e[0], b: e[1], c: e[2] })) + '</p>'; }
    return h + '<p class="small muted">' + esc(t('lgt.mesh.note')) + '</p>' + doneNote() + reward();
  }
  /* after each move: the 4×4 found at its edge is kept (the engine checks the step again), and a win is the engine's */
  const after = () => { const o = set(), n = nOf(o), G = meshGoalOf(n, o.noise, o.table); if (G.tableNow) o.table = o.noise; if (meshGoalOf(n, o.noise, o.table).ok) win(); draw(); fx(); return true; };
  const put = (k, i) => { const o = set(); if (k === 'n') o.n = sizes()[Math.max(0, Math.min(sizes().length - 1, i))]; else o.noise = Math.max(0, Math.min(P.LIGHT_NOISES.length - 1, i)); };
  return {
    draw: bench,
    click(e) { const b = e.target.closest('[data-lgm-nudge]'); if (!b) return false; const o = set(), [k, d] = b.dataset.lgmNudge.split(':');
      put(k, (k === 'n' ? sizes().indexOf(nOf(o)) : o.noise) + +d); return after(); },
    input(e) { const r = e.target.closest('[data-lgm]'); if (!r) return false; put(r.dataset.lgm, +r.value); return after(); }
  };
}
