/* One way through (kind 'junction', at the factory's implant level), from src/engines/dope.js.
   Two pieces of doped silicon meet: boron on one side (the p side, its free charges holes), phosphorus on the other
   (the n side, free electrons). Where they meet a depletion region forms, emptied of free charges, its dopant atoms
   left charged; they hold a field that keeps current back one way. The dials set each side's doping and the bias
   across the junction; the picture is the slab in 2.5D drawn to scale, every dopant a dot that shows its free charge
   outside the region and its bare charge inside, the field across the region against silicon's limit, and the current
   on a scale of powers of ten; beside it, the whole current curve and how far backwards this doping holds.
   The engine's junction gives every number (junction, holdsAt, failsBy, holdsUpTo); what the player has seen is kept
   in the view and the engine's challenge decides. A lab of the challenge player (src/v2/play.js): lab(L) ->
   { draw, click, input }. */
import { still } from '../../core/ui.js';
import * as D from '../../engines/dope.js';
import { met } from '../../engines/fabsteps.js';
import { rng, clamp } from '../../engines/fabkit.js';
import { loop } from './loop.js';

/* a power of ten raised in the same font as its number (#373): a tspan in a figure, a sup in HTML */
const pow = n => String(n).replace('-', '−');
const supSvg = n => '<tspan class="exp" dy="-0.42em" font-size="72%">' + pow(n) + '</tspan>';
const supHtml = n => '<sup class="exp">' + pow(n) + '</sup>';
const MARK = '\u0001';
const G = D.DIODE, [NLO, NHI] = D.SEMI_RANGE.logNa, [VLO, VHI] = G.bias, N_SI = 5e22;
/* the slab: front face from SX0 to SX1, the junction at JX, each side G.side long; the top and the end in 2.5D */
const SX0 = 40, SX1 = 252, JX = (SX0 + SX1) / 2, PXCM = (JX - SX0) / G.side, TY = 76, BY = 122, DX = 22, DY = -16;
/* the field under it (volts per micrometre, up to FMAX) and the current bar (powers of ten, ILO to IHI) */
const FY = 214, FH = 42, FMAX = 2 * G.breakdown / 1e4, ILO = -15, IHI = -1, CY = 236;
/* where each side's dopant atoms sit: fixed, so more doping adds dots and never moves one */
const spots = seed => { const r = rng(seed); return Array.from({ length: 64 }, () => [r(), TY + 5 + r() * (BY - TY - 10)]); };
const SPOTS = { p: spots(17), n: spots(29) };
const dots = logN => Math.round(6 + (clamp(logN, NLO, NHI) - NLO) * 11.6);   // 6 dots at the lightest, 64 at the heaviest

export default function lab(L) {
  const { S, ch, el, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const set = () => view.jn || (view.jn = { a: D.SEMI_DEFAULTS.logNa, d: D.SEMI_DEFAULTS.logNd, V: D.SEMI_DEFAULTS.V, goal: D.SEMI_DEFAULTS.V });
  const run = (o = set(), V = o.V) => D.junction(o.a, o.d, V);
  const seen = () => view.jnSeen || (view.jnSeen = [run()]);
  const won = () => met(ch.id, seen());
  function see() { const s = seen(); s.push(run()); if (s.length > 400) s.splice(1, 1); if (won()) win(); }
  /* the last result seen with this doping at the goal's voltage (backwards: at or past it; forward: at or above it) */
  const tested = (back, o = set()) => { const s = seen(), Na = Math.pow(10, o.a), Nd = Math.pow(10, o.d);
    for (let k = s.length - 1; k >= 0; k--) { const r = s[k]; if (r.Na === Na && r.Nd === Nd && (back ? r.V <= G.reverse + 1e-9 : r.V >= G.forward - 1e-9)) return r; } return null; };

  /* the bias glides to a goal on real time when a test is tapped, every step seen, so the region visibly grows */
  const glide = loop(el, (now, dt) => {
    const o = set(); if (o.V === o.goal) return false;
    const gap = o.goal - o.V, move = Math.sign(gap) * Math.min(Math.abs(gap), (2 + Math.abs(gap) * 3.2) * dt / 1000);
    o.V = Math.abs(gap - move) < 0.005 ? o.goal : +(o.V + move).toFixed(3); see(); draw(); fx();
    return o.V !== o.goal;
  });
  function go(V) { const o = set(); o.goal = V; if (still()) { o.V = V; see(); draw(); fx(); return true; } glide.start(); draw(); return true; }

  /* numbers in words */
  const mE = v => { const e = Math.floor(Math.log10(v) + 1e-9), m = v / Math.pow(10, e); return m.toFixed(1) === '10.0' ? ['1.0', e + 1] : [m.toFixed(1), e]; };
  const dope = logN => { const [m, e] = mE(Math.pow(10, logN)); return esc(t('jn.v.dope', { m, e: MARK })).replace(MARK, '10' + supHtml(e)); };
  const big = v => { const p = +v.toPrecision(2); return p >= 1e9 ? t('jn.bn', { v: +(p / 1e9).toPrecision(2) }) : p >= 1e6 ? t('jn.mn', { v: +(p / 1e6).toPrecision(2) }) : p.toLocaleString('en-US'); };
  const fig = v => v >= 100 ? Math.round(v).toString() : v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toPrecision(2);
  const amps = I => { const a = Math.abs(I); if (!(a > 0)) return t('jn.amp.zero');
    const k = clamp(Math.floor((Math.log10(a) + 15) / 3), 0, 5); return t('jn.amp.' + k, { v: fig(a / Math.pow(10, -15 + 3 * k)) }); };
  const volts = V => t('jn.volt', { v: (V > 0 ? '+' : V < 0 ? '−' : '') + Math.abs(V).toFixed(Math.abs(V) >= 10 ? 1 : 2) });
  const goalV = V => t('jn.volt', { v: (V > 0 ? '+' : V < 0 ? '−' : '') + Math.abs(V) });
  const um = cm => t('jn.um', { v: fig(cm * 1e4) });
  const field = r => t('jn.vum', { v: fig(r.peakField / 1e4) });
  const reach = r => Math.max(r.xp, r.xn);
  const holds = o => { const up = D.holdsUpTo(o.a, o.d), v = t('jn.volt', { v: up.toFixed(1) }); return up >= -VLO ? t('jn.v.more', { v }) : v; };

  /* the slab in 2.5D, drawn to scale: its two sides, the region between, the dopants, the field and the current */
  function figure(o, r) {
    const fails = r.V < 0 ? D.failsBy(r) : null, xL = Math.max(SX0, JX - r.xp * PXCM), xR = Math.min(SX1, JX + r.xn * PXCM);
    const face = (x0, x1, cls) => '<rect class="' + cls + '" x="' + x0.toFixed(1) + '" y="' + TY + '" width="' + Math.max(0, x1 - x0).toFixed(1) + '" height="' + (BY - TY) + '"/>' +
      '<polygon class="' + cls + ' top" points="' + [[x0, TY], [x0 + DX, TY + DY], [x1 + DX, TY + DY], [x1, TY]].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '"/>';
    let s = '<svg viewBox="0 0 300 262" role="img" aria-label="' + esc(t('jn.aria', { a: o.a.toFixed(1), d: o.d.toFixed(1), v: volts(r.V), w: um(r.W), f: field(r), i: amps(r.I) })) + '">';
    s += '<text class="side ps" x="' + ((SX0 + JX) / 2 + DX / 2).toFixed(1) + '" y="' + (TY + DY - 9) + '" text-anchor="middle">' + esc(t('jn.fig.p')) + '</text>' +
      '<text class="side ns" x="' + ((JX + SX1) / 2 + DX / 2).toFixed(1) + '" y="' + (TY + DY - 9) + '" text-anchor="middle">' + esc(t('jn.fig.n')) + '</text>';
    /* the two sides, then the region emptied of free charges, cut through the slab */
    s += face(SX0, JX, 'pf') + face(JX, SX1, 'nf') + '<polygon class="nf end" points="' + [[SX1, TY], [SX1 + DX, TY + DY], [SX1 + DX, BY + DY], [SX1, BY]].map(p => p.join(',')).join(' ') + '"/>';
    s += face(xL, xR, 'dep' + (fails ? ' ' + fails : '')) + '<line class="edge" x1="' + xL.toFixed(1) + '" x2="' + xL.toFixed(1) + '" y1="' + TY + '" y2="' + BY + '"/><line class="edge" x1="' + xR.toFixed(1) + '" x2="' + xR.toFixed(1) + '" y1="' + TY + '" y2="' + BY + '"/>';
    s += '<line class="jl" x1="' + JX + '" x2="' + (JX + DX) + '" y1="' + TY + '" y2="' + (TY + DY) + '"/><line class="jl" x1="' + JX + '" x2="' + JX + '" y1="' + TY + '" y2="' + BY + '"/>';
    /* each dopant: its free charge outside the region (a hole, an electron), its bare charge inside (an ion) */
    let holes = '', elec = '', neg = '', posi = '';
    SPOTS.p.slice(0, dots(o.a)).forEach(([u, y]) => { const x = SX0 + 4 + u * (JX - SX0 - 8); if (x >= xL) neg += 'M' + (x - 2.2).toFixed(1) + ' ' + y.toFixed(1) + 'h4.4'; else holes += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.1"/>'; });
    SPOTS.n.slice(0, dots(o.d)).forEach(([u, y]) => { const x = JX + 4 + u * (SX1 - JX - 8); if (x <= xR) posi += 'M' + (x - 2.2).toFixed(1) + ' ' + y.toFixed(1) + 'h4.4M' + x.toFixed(1) + ' ' + (y - 2.2).toFixed(1) + 'v4.4'; else elec += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h0'; });
    s += '<g class="hole">' + holes + '</g><path class="elec" d="' + elec + '"/><path class="ion neg" d="' + neg + '"/><path class="ion pos" d="' + posi + '"/>';
    /* the metal contacts at both ends; the one the region reaches turns bad */
    const capL = fails === 'punches' && JX - r.xp * PXCM <= SX0, capR = fails === 'punches' && JX + r.xn * PXCM >= SX1;
    s += '<rect class="cap' + (capL ? ' hit' : '') + '" x="' + (SX0 - 7) + '" y="' + TY + '" width="7" height="' + (BY - TY) + '"/><polygon class="cap top' + (capL ? ' hit' : '') + '" points="' + (SX0 - 7) + ',' + TY + ' ' + (SX0 - 7 + DX) + ',' + (TY + DY) + ' ' + (SX0 + DX) + ',' + (TY + DY) + ' ' + SX0 + ',' + TY + '"/>' +
      '<polygon class="cap end' + (capR ? ' hit' : '') + '" points="' + [[SX1, TY], [SX1 + DX, TY + DY], [SX1 + DX, BY + DY], [SX1, BY]].map(p => p.join(',')).join(' ') + '"/>';
    /* the region's width, under the slab */
    const mid = (xL + xR) / 2, lab = esc(t('jn.fig.region', { v: um(r.W) })), lx = clamp(mid, SX0 + 50, SX1 - 50);
    s += '<path class="brk" d="M' + xL.toFixed(1) + ' ' + (BY + 4) + 'v4H' + xR.toFixed(1) + 'v-4"/><text class="ax rt" x="' + lx.toFixed(1) + '" y="' + (BY + 22) + '" text-anchor="middle">' + lab + '</text>';
    /* the field across the region: a triangle peaking at the junction, against the field where silicon breaks down */
    const fy = f => FY - FH * clamp(f / FMAX, 0, 1), lim = fy(G.breakdown / 1e4), pk = fy(r.peakField / 1e4);
    /* the field falls straight from its peak to nothing at each edge of the region; where a contact cuts the region, it is cut there */
    const at = x => fy(r.peakField / 1e4 * Math.max(0, 1 - (x < JX ? (JX - x) / (r.xp * PXCM) : (x - JX) / (r.xn * PXCM))));
    s += '<line class="base" x1="' + SX0 + '" x2="' + SX1 + '" y1="' + FY + '" y2="' + FY + '"/><polygon class="fld' + (r.peakField >= G.breakdown ? ' over' : '') + '" points="' + [[xL, FY], [xL, at(xL)], [JX, pk], [xR, at(xR)], [xR, FY]].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '"/>' +
      '<line class="lim" x1="' + SX0 + '" x2="' + (SX1 + DX) + '" y1="' + lim.toFixed(1) + '" y2="' + lim.toFixed(1) + '"/>' +
      '<text class="ax limt" x="' + (SX1 + DX) + '" y="' + (lim - 4).toFixed(1) + '" text-anchor="end">' + esc(t('jn.fig.limit', { v: +(G.breakdown / 1e4).toPrecision(3) })) + '</text>' +
      '<text class="ax" x="' + SX0 + '" y="' + (FY - FH - 8) + '">' + esc(t('jn.fig.field', { v: field(r) })) + '</text>';
    /* the current, on a scale of powers of ten: each mark a thousand times the one before */
    const cx = I => SX0 + (SX1 + DX - SX0) * (clamp(Math.log10(Math.max(Math.abs(I), 1e-30)), ILO, IHI) - ILO) / (IHI - ILO), now = cx(r.I);
    s += '<rect class="ibg" x="' + SX0 + '" y="' + CY + '" width="' + (SX1 + DX - SX0) + '" height="7" rx="3.5"/><rect class="ibar' + (r.I < 0 ? ' back' : '') + '" x="' + SX0 + '" y="' + CY + '" width="' + Math.max(0, now - SX0).toFixed(1) + '" height="7" rx="3.5"/>';
    for (let k = 1; k <= 4; k++) { const x = cx(Math.pow(10, -15 + 3 * k)); s += '<line class="tk" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (CY - 2) + '" y2="' + (CY + 9) + '"/><text class="ax" x="' + x.toFixed(1) + '" y="' + (CY + 19) + '" text-anchor="middle">' + esc(t('jn.amp.' + k, { v: 1 })) + '</text>'; }
    s += '<text class="ax" x="' + SX0 + '" y="' + (CY - 4) + '">' + esc(t(r.I < 0 ? 'jn.fig.back' : 'jn.fig.current', { v: amps(r.I) })) + '</text></svg>';
    const key = '<span class="k h"></span>' + esc(t('jn.key.hole')) + ' <span class="k e"></span>' + esc(t('jn.key.electron')) + ' <span class="k i"></span>' + esc(t('jn.key.ion'));
    return '<figure class="jnfig" data-f2="instrument">' + s + '<figcaption class="small muted">' + key + '</figcaption></figure>';
  }

  /* the whole current curve on a scale of powers of ten, the dial's backward half squeezed beside its forward half;
     where this doping stops holding backwards is shaded, and the goal's two tests are marked */
  function curve(o, r) {
    const X0 = 40, XM = 152, XG = 162, X1 = 292, Y0 = 12, Y1 = 104, up = D.holdsUpTo(o.a, o.d);
    const px = V => V <= 0 ? X0 + (XM - X0) * (V - VLO) / -VLO : XG + (X1 - XG) * V / VHI;
    const py = I => Y1 - (Y1 - Y0) * (clamp(Math.log10(Math.max(Math.abs(I), 1e-30)), ILO, IHI) - ILO) / (IHI - ILO);
    const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).map(V => px(V).toFixed(1) + ',' + py(D.junction(o.a, o.d, V).I).toFixed(1)).join(' ');
    let s = '<svg viewBox="0 0 300 132" role="img" aria-label="' + esc(t('jn.iv.aria', { v: t('jn.volt', { v: up.toFixed(1) }) })) + '">';
    if (up < -VLO) { const xb = px(-up), why = D.failsBy(D.junction(o.a, o.d, -up - 0.05)) || 'breaks';
      s += '<rect class="gone" x="' + X0 + '" y="' + Y0 + '" width="' + (xb - X0).toFixed(1) + '" height="' + (Y1 - Y0) + '"/><line class="gonel" x1="' + xb.toFixed(1) + '" x2="' + xb.toFixed(1) + '" y1="' + Y0 + '" y2="' + Y1 + '"/>' +
        (xb - X0 > 40 ? '<text class="ax gonet" x="' + (X0 + 4) + '" y="' + (Y0 + 10) + '">' + esc(t('jn.iv.' + why)) + '</text>' : ''); }
    for (let k = 1; k <= 4; k++) { const y = py(Math.pow(10, -15 + 3 * k)); s += '<line class="gl" x1="' + X0 + '" x2="' + X1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="ax" x="' + (X0 - 3) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end">' + esc(t('jn.amp.' + k, { v: 1 })) + '</text>'; }
    for (const V of [VLO, G.reverse, -5, 0]) s += '<text class="ax" x="' + px(V).toFixed(1) + '" y="' + (Y1 + 11) + '" text-anchor="middle">' + pow(V) + '</text>';
    for (const V of [0.4, G.forward]) s += '<text class="ax" x="' + px(V).toFixed(1) + '" y="' + (Y1 + 11) + '" text-anchor="middle">' + V + '</text>';
    s += '<path class="cut" d="M' + (XM + 2) + ' ' + (Y1 + 3) + 'l3 -6M' + (XG - 5) + ' ' + (Y1 + 3) + 'l3 -6"/>';
    /* the goal's two tests: holding at the backward voltage, a milliamp at the forward one */
    s += '<line class="goal" x1="' + px(G.reverse).toFixed(1) + '" x2="' + px(G.reverse).toFixed(1) + '" y1="' + Y0 + '" y2="' + Y1 + '"/><path class="goal" d="M' + px(G.forward).toFixed(1) + ' ' + Y0 + 'V' + py(G.current).toFixed(1) + 'H' + X1 + '"/>';
    s += '<polyline class="iv" points="' + line(VLO, -0.02, 24) + '"/><polyline class="iv" points="' + line(0.02, VHI, 60) + '"/>';
    s += '<circle class="now" cx="' + px(r.V).toFixed(1) + '" cy="' + py(r.I).toFixed(1) + '" r="4"/>';
    s += '<text class="ax" x="' + X1 + '" y="' + (Y1 + 24) + '" text-anchor="end">' + esc(t('jn.iv.x')) + '</text><text class="ax" x="' + X0 + '" y="' + (Y0 - 4) + '">' + esc(t('jn.iv.y')) + '</text></svg>';
    return '<figure class="jniv">' + s + '<figcaption class="small">' + esc(up >= -VLO ? t('jn.iv.all', { v: t('jn.volt', { v: -VLO }) }) : t('jn.iv.holds', { v: t('jn.volt', { v: up.toFixed(1) }) })) + '</figcaption></figure>';
  }

  /* the goal: three gauges, each read from what the player tested with this doping */
  function goalbox() {
    const ok = won(), b = tested(true), f = tested(false), lim = G.breakdown / 1e4, side = G.side * 1e4;
    const g = (k, x, v, target, good, frac) => ({ k, v: x ? v : t('jn.gv.untried'), target, ok: !!x && good, f: x ? frac : 0 });
    const gs = [
      g('field', b, b && field(b), t('jn.t.field', { v: +lim.toPrecision(3) }), b && b.peakField < G.breakdown, b ? clamp(lim / (b.peakField / 1e4), 0, 1) : 0),
      g('reach', b, b && um(reach(b)), t('jn.t.reach', { v: +side.toPrecision(3) }), b && reach(b) <= G.side, b ? clamp(G.side / reach(b), 0, 1) : 0),
      g('pass', f, f && amps(f.I), t('jn.t.pass', { v: t('jn.amp.4', { v: +(G.current * 1e3).toPrecision(3) }) }), f && f.I >= G.current && D.holdsAt(run(set(), G.reverse)), f ? clamp((Math.log10(f.I) + 15) / (Math.log10(G.current) + 15), 0, 1) : 0)];
    return '<div class="goalbox' + (ok ? ' ok' : '') + '"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' + gs.map(x => '<div class="gauge' + (x.ok ? ' ok' : '') + '"><span class="gl">' + esc(t('jn.g.' + x.k, { v: goalV(x.k === 'pass' ? G.forward : G.reverse) })) + '</span><span class="gv">' + esc(x.v) + ' <span class="muted">' + esc(x.target) + '</span></span><span class="gbar"><span style="width:' + (x.f * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  }
  const dial = (id, k, label, value, sub, min, max, step) => '<div class="jndial"><label class="lab" for="jn-' + id + '"><b>' + esc(label) + '</b> <output>' + value + '</output>' + (sub ? '<span class="small muted jnsub">' + esc(sub) + '</span>' : '') + '</label><div class="jnstep"><button type="button" class="chipb" data-jn-nudge="' + k + ':-1" aria-label="' + esc(t('jn.less')) + '">−</button><input type="range" id="jn-' + id + '" data-jn="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + (k === 'V' ? set().goal : set()[k]) + '"><button type="button" class="chipb" data-jn-nudge="' + k + ':1" aria-label="' + esc(t('jn.more')) + '">+</button></div></div>';
  const STEP = { a: 0.1, d: 0.1, V: 0.05 };
  /* what is happening, in one line */
  function say(r) {
    const k = r.V >= 0.5 ? 'fwd' : r.V >= 0 ? 'near' : D.failsBy(r) || 'rev';
    return esc(t('jn.say.' + k, { i: amps(r.I), w: um(r.W) }));
  }

  function bench() {
    const o = set(), r = run(o), ok = won(), toward = o.V !== o.goal;
    let h = head() + '<p class="small jnintro">' + esc(t('jn.intro', { s: +(G.side * 1e4).toPrecision(3) })) + '</p>' + goalbox() + figure(o, r);
    h += '<div class="jnread">' + [['vbi', volts(r.Vbi)], ['width', um(r.W)], ['field', field(r)], ['holds', holds(o)]].map(([k, v]) => '<span><span class="small muted">' + esc(t('jn.r.' + k)) + '</span><b class="mono">' + esc(v) + '</b></span>').join('') + '</div>';
    h += dial('na', 'a', t('jn.set.na'), dope(o.a), t('jn.v.oneIn', { n: big(N_SI / Math.pow(10, o.a)) }), NLO, NHI, STEP.a) +
      dial('nd', 'd', t('jn.set.nd'), dope(o.d), t('jn.v.oneIn', { n: big(N_SI / Math.pow(10, o.d)) }), NLO, NHI, STEP.d) +
      dial('v', 'V', t('jn.set.v'), esc(volts(o.goal)), (toward ? t('jn.v.now', { v: volts(o.V) }) + ' · ' : '') + t('jn.bias.' + (o.goal > 0 ? 'fwd' : o.goal < 0 ? 'rev' : 'zero')), VLO, VHI, STEP.V);
    h += '<div class="chips jngo">' + [['rev', G.reverse], ['zero', 0], ['fwd', G.forward]].map(([k, V]) => '<button type="button" class="chipb' + (o.goal === V ? ' on' : '') + '" data-jn-go="' + V + '" aria-pressed="' + (o.goal === V) + '">' + esc(t('jn.go.' + k, { v: goalV(V) })) + '</button>').join('') + '</div>';
    h += curve(o, r) + '<p class="small jnsay">' + say(r) + '</p><p class="small muted">' + esc(t('jn.model')) + '</p>';
    if (!ok) h += view.hint ? '<p class="small hint">' + esc(t('jn.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else if (S.done[ch.id]) h += '<p class="small good">' + esc(t('jn.done')) + '</p>';
    return h + doneNote() + reward();
  }
  /* a dial moved by hand sets the bias at once (and stops a glide): every move is seen */
  const put = (k, v) => { const o = set(); if (k === 'V') { o.V = o.goal = +clamp(v, VLO, VHI).toFixed(2); } else o[k] = +clamp(v, NLO, NHI).toFixed(1); see(); draw(); fx(); return true; };
  return {
    draw: bench,
    click(e) { const q = s => e.target.closest(s), o = set();
      const g = q('[data-jn-go]'); if (g) return go(+g.dataset.jnGo);
      const n = q('[data-jn-nudge]'); if (n) { const [k, d] = n.dataset.jnNudge.split(':'); return put(k, (k === 'V' ? o.goal : o[k]) + STEP[k] * +d); }
      return false; },
    input(e) { const r = e.target.closest('[data-jn]'); return r ? put(r.dataset.jn, +r.value) : false; }
  };
}
