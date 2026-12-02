/* Invent a transistor (kind 'transistor', at the switch level, #329), from src/engines/switch.js.
   Choose what the switch is made of, its shape and how it switches, and see whether it beats silicon. The picture is
   the switching curve: current against the gate's voltage on a scale of powers of ten, your switch against today's
   silicon fin, the spread of its copies, the lowest voltage that switches it cleanly, and through its turn-on the
   60 mV line, whose steeper side no switch that works over a barrier can reach at room temperature. Beside it: the
   device across its channel, what the switch reads (voltage, energy and speed against silicon, millivolts per
   tenfold, both carriers, the factory line), how true each part is, and an invented material's place in the band the
   known materials make. Four goals, each met by some switch tried (won in src/engines/switch.js): a switch that really
   turns off, less energy than silicon, steeper than the line, and a better one a factory could make. Your switch goes
   up the scales: kept, it is your chip's switch, the switch rung of your stack, and every rung above is made of it
   (src/v2/stack/keep.js keepSwitch, #611); and a machine's block can be made of it (src/v2/machines.js, src/engines/machine.js).
   Below it the 60 mV front (#612): every switch attempt the ledger keeps (src/engines/ledger.js switchAttemptsAt), a
   point by its swing and its energy against silicon, people's and agents' told apart, a guess dotted and beating
   nothing; Keep adds yours as a try entry, signed (src/v2/commons.js), ringed with its slip. On it, one wanted poster
   (#732, src/engines/poster.js): the band of swing and energy where hearing is won once your switch is carried up the
   stack, a thread up to the need, and below the figure what the poster says and the guesses it rests on.
   A lab of the challenge player (src/v2/play.js): lab(L) -> { draw, click, input }. */
import * as W from '../../engines/switch.js';
import { mark as fidMark } from '../fid.js';
/* your switch, kept for the machines (a convenience of this browser: src/v2/machines.js reads it) */
import { keptSwitch, keepSwitch as keep } from '../kept.js';
/* and your chip's switch, in the one record (#611): your stack's switch rung is made of it, and the carry above it */
import { keepSwitch as keepStack, switchKept } from '../stack/keep.js';
/* everyone's switches, as points on the 60 mV front (#612): the ledger's attempts (yours as drafts), kept signed */
import { switchAttemptsAt } from '../../engines/ledger.js';
import { world } from '../game.js';
import { signHtml, signOf, keep as keepEntry, refusal, slipHtml, draftOf } from '../commons.js';
/* the wanted poster on the front (#732, a prototype): the band where an open need is won, pinned by the poster engine */
import * as PO from '../../engines/poster.js';

/* a power of ten, raised in the same font as its number (#373): Unicode's superscript digits are not in the site's
   fonts, so they came from a fallback font ('10-1 0'). In a figure a tspan raised by dy (the exponent ends its text, so
   nothing after it moves), in HTML a sup (src/styles/labs.css); words with a number in them are escaped around it */
const pow = n => String(n).replace('-', '−');
const supSvg = n => '<tspan class="exp" dy="-0.42em" font-size="72%">' + pow(n) + '</tspan>';
const supHtml = n => '<sup class="exp">' + pow(n) + '</sup>';
const MARK = '\u0001';
/* the curve's frame: gate volts -0.4 to 0.8 across (below 0 V the switch is held off harder, where a leak shows), current
   10^-14 to 10^-2 A per micrometre up */
const CW = 360, CH = 240, X0 = 46, X1 = 348, Y0 = 22, Y1 = 200, LO = -14, HI = -2, VLO = -0.4, VMAX = 0.8;
const cx = v => X0 + (X1 - X0) * (v - VLO) / (VMAX - VLO), cy = l => Y1 - (Y1 - Y0) * (Math.max(LO, Math.min(HI, l)) - LO) / (HI - LO);
const f1 = v => v.toFixed(1);
/* the band's frame: gap 0 to 3.4 eV across, mobility 1 to 10^5 up */
const BW = 300, BH = 168, B0 = 34, B1 = 292, BT = 10, BB = 138;
const bx = g => B0 + (B1 - B0) * g / W.OWN_RANGE.eg[1], by = lm => BB - (BB - BT) * Math.max(0, Math.min(5, lm)) / 5;
/* the 60 mV front's frame: swing 20 to 140 mV per tenfold across, energy against silicon 0.1 to 5 up (powers of ten) */
const QW = 360, QH = 192, Q0 = 46, Q1 = 348, QT = 12, QB = 156, SLO = 20, SHI = 140, ELO = -1, EHI = 0.7;
const clampv = (v, a, b) => Math.min(b, Math.max(a, v));
const qx = sw => Q0 + (Q1 - Q0) * (clampv(sw, SLO, SHI) - SLO) / (SHI - SLO), qy = e => QB - (QB - QT) * (clampv(Math.log10(e), ELO, EHI) - ELO) / (EHI - ELO);
/* an invented material's dials, as the sliders hold them (mobility and traps as powers of ten) */
const DIALS = [['eg', 0, 3.4, 0.02], ['me', 1, 5, 0.05], ['mh', 0, 5, 0.05], ['dit', 10, 13, 0.1]];
const toDial = (k, v) => (k === 'eg' ? v : Math.log10(v)), fromDial = (k, v) => (k === 'eg' ? v : Math.pow(10, v));

export default function lab(L) {
  const { S, ch, el, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const set = () => view.sw || (view.sw = W.normal(W.START));
  const seen = () => view.swSeen || (view.swSeen = [W.switchOf(set())]);
  const got = () => { const g = {}; seen().forEach(r => W.GOALS.forEach(k => { if (r.goals[k]) g[k] = true; })); return g; };
  function see() { const r = W.switchOf(set()); seen().push(r); if (seen().length > 300) seen().splice(1, 1); if (W.won(seen())) win(); }
  const nf = (v, d = 0) => (+v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const mob = v => nf(+v.toPrecision(2));
  const matName = id => t('sw.mat.' + id);
  /* a material's name inside a sentence */
  const inName = r => (r.own ? t('sw.dev.own') : matName(r.spec.mat).toLowerCase());
  /* a number as m × 10 to a power, as HTML */
  const sci = v => { const e = Math.floor(Math.log10(v) + 1e-9), m = v / Math.pow(10, e); return esc(t('sw.sci', { m: nf(m, 1), e: MARK })).replace(MARK, supHtml(e)); };

  /* ---- the switching curve ---- */
  function curveFig(r) {
    const si = W.SILICON, yours = !(r.spec.mat === 'si' && r.spec.shape === 'fin' && r.spec.mech === 'therm' && !r.own);
    const pts = (rr, shift = 0) => W.curve(rr, 121, VMAX, shift, VLO).map(([v, l]) => f1(cx(v)) + ',' + f1(cy(l))).join(' ');
    let s = '<svg viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="' + esc(t('sw.fig.aria', { mv: nf(r.swing), v: r.clean ? nf(r.vmin, 2) : t('sw.never') })) + '">';
    s += '<defs><clipPath id="tswclip"><rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '"/></clipPath></defs>';
    s += '<rect class="plot" x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" rx="4"/>';
    for (let d = LO; d <= HI; d += 2) s += '<line class="gl" x1="' + X0 + '" x2="' + X1 + '" y1="' + f1(cy(d)) + '" y2="' + f1(cy(d)) + '"/><text class="ax" x="' + (X0 - 5) + '" y="' + f1(cy(d) + 3.5) + '" text-anchor="end">10' + supSvg(d) + '</text>';
    for (let v = VLO; v <= VMAX + 1e-9; v += 0.2) s += '<text class="ax" x="' + f1(cx(v)) + '" y="' + (Y1 + 13) + '" text-anchor="middle">' + (Math.abs(v) < 1e-9 ? '0' : v.toFixed(1).replace('-', '−')) + '</text>';
    /* 0 V on the gate: where the switch should be off */
    s += '<line class="zero" x1="' + f1(cx(0)) + '" x2="' + f1(cx(0)) + '" y1="' + Y0 + '" y2="' + Y1 + '"/>';
    s += '<text class="cap" x="' + X1 + '" y="' + (CH - 4) + '" text-anchor="end">' + esc(t('sw.fig.x')) + '</text>';
    s += '<text class="cap" x="' + X0 + '" y="' + (Y0 - 8) + '">' + esc(t('sw.fig.y')) + '</text>';
    s += '<g clip-path="url(#tswclip)">';
    /* the 60 mV line through the middle of your switch's turn-on: one tenfold every 60 mV; its steeper side shaded */
    const A = r.clean ? r : si, lim = W.swingLimit(r.T), vm = A.vt - (W.DECADES / 2) * A.swing / 1000, lm = W.current(A, vm), d = 2.6, dv = d * lim / 1000;
    const ax = cx(vm - dv), ay = cy(lm - d), bxp = cx(vm + dv), byp = cy(lm + d);
    s += '<path class="wall" d="M' + f1(ax) + ' ' + f1(ay) + 'L' + f1(bxp) + ' ' + f1(byp) + 'L' + f1(ax) + ' ' + f1(byp) + 'Z"/><line class="line60" x1="' + f1(ax) + '" y1="' + f1(ay) + '" x2="' + f1(bxp) + '" y2="' + f1(byp) + '"/>';
    /* silicon's fin, today */
    s += '<polyline class="si" points="' + pts(si) + '"/>';
    if (yours) {
      /* the spread of the copies: the same switch with its threshold three spreads lower and higher */
      const lo = W.curve(r, 81, VMAX, -3 * r.sigma, VLO), hi = W.curve(r, 81, VMAX, 3 * r.sigma, VLO).reverse();
      s += '<polygon class="spread" points="' + lo.concat(hi).map(([v, l]) => f1(cx(v)) + ',' + f1(cy(l))).join(' ') + '"/>';
      s += '<polyline class="you' + (r.fair ? '' : ' guess') + '" points="' + pts(r) + '"/>';
    }
    if (!r.clean) { const fl = cy(Math.log10(W.ION_SI * r.ion / W.SILICON.ion) - r.floor); s += '<line class="floor" x1="' + X0 + '" x2="' + X1 + '" y1="' + f1(fl) + '" y2="' + f1(fl) + '"/>'; }
    s += '</g>';
    /* the words on the picture: the line, silicon, yours, and the voltage that switches it cleanly */
    const tx = Math.min(X1 - 4, Math.max(X0 + 4, ax + 6));
    s += '<text class="lt t60" x="' + f1(tx) + '" y="' + f1(Math.max(Y0 + 22, ay + 13)) + '">' + esc(t('sw.fig.line', { mv: Math.round(lim) })) + '</text>';
    /* your switch's name above its curve where there is room, else under it; silicon's under its own, clear of yours */
    const ySi = cy(Math.log10(W.ION_SI)), yOn = cy(Math.log10(W.ION_SI * r.ion / W.SILICON.ion)), yYou = yOn - 6 >= Y0 + 10 ? yOn - 6 : yOn + 14;
    let ySiT = ySi + 13; if (yours && Math.abs(ySiT - yYou) < 12) ySiT = yYou + 13;
    s += '<text class="lt tsi" x="' + (X1 - 6) + '" y="' + f1(ySiT) + '" text-anchor="end">' + esc(t('sw.fig.si')) + '</text>';
    if (yours) s += '<text class="lt tyou" x="' + (X1 - 6) + '" y="' + f1(yYou) + '" text-anchor="end">' + esc(t('sw.fig.you')) + '</text>';
    if (r.clean) s += '<line class="vmin" x1="' + f1(cx(r.vmin)) + '" x2="' + f1(cx(r.vmin)) + '" y1="' + Y0 + '" y2="' + Y1 + '"/><text class="lt tv" x="' + f1(cx(r.vmin) + 4) + '" y="' + (Y1 - 6) + '">' + esc(t('sw.v', { v: nf(r.vmin, 2) })) + '</text>';
    else s += '<text class="lt tbad" x="' + f1((X0 + X1) / 2) + '" y="' + (Y1 - 8) + '" text-anchor="middle">' + esc(t('sw.fig.never')) + '</text>';
    return '<figure class="tswfig" data-f2="instrument">' + s + '</svg><figcaption class="small muted tswkey"><span class="k you"></span>' + esc(t('sw.key.you')) + ' <span class="k band"></span>' + esc(t('sw.key.spread')) + ' <span class="k si"></span>' + esc(t('sw.key.si')) + ' <span class="k l60"></span>' + esc(t('sw.key.line')) + '</figcaption></figure>';
  }

  /* ---- the device, across its channel (current flows into the page) ---- */
  function deviceFig(r) {
    const sh = r.spec.shape, form = r.mat.form, ins = (x, y, w, h, rx = 3) => '<rect class="ins" x="' + (x - 2.5) + '" y="' + (y - 2.5) + '" width="' + (w + 5) + '" height="' + (h + 5) + '" rx="' + (rx + 2) + '"/>';
    const chan = (x, y, w, h, rx = 3) => '<rect class="ch" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/>';
    const tube = (x, y, rr) => '<circle class="ins" cx="' + x + '" cy="' + y + '" r="' + (rr + 2.5) + '"/><circle class="ch" cx="' + x + '" cy="' + y + '" r="' + rr + '"/>';
    let s = '<svg viewBox="0 0 240 132" role="img" aria-label="' + esc(t('sw.dev.aria', { shape: t('sw.shape.' + sh), mat: inName(r) })) + '">';
    s += '<rect class="sub" x="8" y="104" width="224" height="22" rx="4"/>';
    let gate = '', body = '';
    if (sh === 'planar' && form === 'tube') { body = '<rect class="ins" x="28" y="96" width="184" height="8" rx="2"/>' + [84, 108, 132, 156].map(x => tube(x, 88, 5)).join(''); gate = '<rect class="ins" x="66" y="74" width="108" height="5" rx="1"/><rect class="gate" x="66" y="44" width="108" height="30" rx="4"/>'; }
    else if (sh === 'planar') { body = chan(28, 88, 184, 16, 2); gate = '<rect class="ins" x="78" y="82" width="84" height="6" rx="1"/><rect class="gate" x="78" y="52" width="84" height="30" rx="4"/>'; }
    else if (sh === 'fin') { body = chan(28, 96, 184, 8, 2) + chan(108, 34, 24, 70, 4); gate = '<path class="ins" d="M100 104V28h40v76h-4V32h-32v72z"/><path class="gate" d="M84 104V16h72v88h-16V28h-40v76z"/>'; }
    else if (sh === 'gaa') {
      gate = '<rect class="gate" x="70" y="18" width="100" height="86" rx="6"/>';
      if (form === 'tube') body = [[98, 40], [142, 40], [98, 80], [142, 80]].map(([x, y]) => tube(x, y, 9)).join('');
      else if (form === 'sheet') body = [36, 56, 76].map(y => ins(84, y, 72, 4, 1) + chan(84, y, 72, 4, 1)).join('');
      else body = [32, 54, 76].map(y => ins(86, y, 68, 12) + chan(86, y, 68, 12)).join('');
    } else if (sh === 'cfet') {
      /* the stacked pair: one gate wrapped around both, the electron ribbons over the hole ribbons, a thin layer between */
      gate = '<rect class="gate" x="70" y="10" width="100" height="94" rx="6"/>';
      body = [16, 28, 40].map(y => ins(86, y, 68, 7) + chan(86, y, 68, 7)).join('') + '<rect class="sub" x="80" y="52" width="80" height="5" rx="1"/>' + [64, 76, 88].map(y => ins(86, y, 68, 7) + '<rect class="ch hole" x="86" y="' + y + '" width="68" height="7" rx="3"/>').join('');
    } else { body = '<rect class="ins" x="28" y="98" width="184" height="6" rx="1"/>' + chan(28, 94, 184, 4, 1); gate = '<rect class="ins" x="78" y="88" width="84" height="6" rx="1"/><rect class="gate" x="78" y="58" width="84" height="30" rx="4"/>'; }
    s += (sh === 'gaa' || sh === 'cfet' ? gate + body : body + gate);
    /* three words, each beside its part */
    const gy = sh === 'gaa' ? 13 : sh === 'cfet' ? 7 : sh === 'fin' ? 11 : sh === 'sheet' ? 53 : 45;
    s += '<text class="lb" x="120" y="' + gy + '" text-anchor="middle">' + esc(t('sw.dev.gate')) + '</text>';
    s += sh === 'cfet' ? '<path class="lead" d="M172 31h12"/><text class="lb lch" x="186" y="34">' + esc(t('sw.dev.top')) + '</text><path class="lead" d="M172 79h12"/><text class="lb lch" x="186" y="82">' + esc(t('sw.dev.below')) + '</text>'
      : sh === 'gaa' ? '<path class="lead" d="M172 60h14"/><text class="lb lch" x="190" y="63">' + esc(t('sw.dev.channel')) + '</text>'
      : '<text class="lb lch" x="28" y="' + (sh === 'fin' ? 91 : sh === 'sheet' ? 89 : 82) + '">' + esc(t('sw.dev.channel')) + '</text>';
    s += '<text class="lb lsub" x="120" y="119" text-anchor="middle">' + esc(t('sw.dev.sub')) + '</text>';
    return '<figure class="tswdev">' + s + '</svg><figcaption class="small muted">' + esc(t('sw.dev.cap', { shape: t('sw.shape.' + sh), mat: inName(r) })) + '</figcaption></figure>';
  }

  /* ---- the band the known materials make, and your material in it ---- */
  function bandFig(r) {
    const E = W.bandEdge(35), o = r.mat, B = W.inBand(o);
    let s = '<svg viewBox="0 0 ' + BW + ' ' + BH + '" role="img" aria-label="' + esc(t(B.ok ? 'sw.band.aria.in' : 'sw.band.aria.out')) + '">';
    const edge = k => E.map(p => f1(bx(p.eg)) + ',' + f1(by(Math.log10(p[k])))).join(' ');
    s += '<polygon class="beyond" points="' + f1(bx(0)) + ',' + BT + ' ' + edge('me') + ' ' + f1(bx(W.OWN_RANGE.eg[1])) + ',' + BT + '"/>';
    for (let p = 0; p <= 5; p++) s += '<line class="gl" x1="' + B0 + '" x2="' + B1 + '" y1="' + f1(by(p)) + '" y2="' + f1(by(p)) + '"/><text class="ax" x="' + (B0 - 4) + '" y="' + f1(by(p) + 3) + '" text-anchor="end">' + (p ? '10' + supSvg(p) : '1') + '</text>';
    for (const g of [0, 1, 2, 3]) s += '<text class="ax" x="' + f1(bx(g)) + '" y="' + (BB + 12) + '" text-anchor="middle">' + g + '</text>';
    s += '<polyline class="edge" points="' + edge('me') + '"/><polyline class="edge h" points="' + edge('mh') + '"/>';
    for (const m of W.MATERIALS) s += '<circle class="known" cx="' + f1(bx(m.eg)) + '" cy="' + f1(by(Math.log10(m.me))) + '" r="2.6"><title>' + esc(matName(m.id)) + '</title></circle>';
    s += '<text class="ax" x="' + f1(bx(2.2)) + '" y="' + (BT + 12) + '">' + esc(t('sw.band.beyond')) + '</text>';
    s += '<line class="tie" x1="' + f1(bx(o.eg)) + '" x2="' + f1(bx(o.eg)) + '" y1="' + f1(by(Math.log10(o.me))) + '" y2="' + f1(by(Math.log10(o.mh))) + '"/>';
    s += '<circle class="me' + (B.me ? '' : ' out') + '" cx="' + f1(bx(o.eg)) + '" cy="' + f1(by(Math.log10(o.me))) + '" r="5"/><circle class="mh' + (B.mh ? '' : ' out') + '" cx="' + f1(bx(o.eg)) + '" cy="' + f1(by(Math.log10(o.mh))) + '" r="4"/>';
    s += '<text class="cap" x="' + B1 + '" y="' + (BH - 3) + '" text-anchor="end">' + esc(t('sw.band.x')) + '</text>';
    return '<figure class="tswband">' + s + '</svg><figcaption class="small muted tswkey"><span class="k me"></span>' + esc(t('sw.band.me')) + ' <span class="k mh"></span>' + esc(t('sw.band.mh')) + ' <span class="k kn"></span>' + esc(t('sw.band.known')) + '</figcaption></figure>';
  }

  /* ---- the goals: each met by some switch you tried; the current one's value beside it ---- */
  function goalbox(r) {
    const g = got(), all = W.GOALS.every(k => g[k]);
    const val = { off: r.goals.off ? t('sw.yes') : r.clean ? t('sw.status.guess') : t('sw.never'), energy: r.clean ? t('sw.pct', { v: nf(r.energy * 100) }) : '—',
      steep: t('sw.mv', { v: nf(r.swing) }), factory: r.goals.factory ? t('sw.yes') : t('sw.no') };
    const bar = { off: r.clean ? 1 : r.floor / W.DECADES, energy: r.clean ? Math.min(1, 1 / r.energy) : 0, steep: Math.min(1, W.swingLimit(r.T) / r.swing), factory: [r.clean && !r.own, r.survives, r.pair, r.clean && r.energy < 1, r.speed >= W.SLOWEST].filter(Boolean).length / 5 };
    return '<div class="goalbox tswgoal' + (all ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(all ? 'game.reached' : 'game.goalNow')) + '</p>' + W.GOALS.map(k => '<div class="gauge' + (g[k] ? ' ok' : '') + '" data-swgoal="' + k + '"' + (g[k] ? ' data-met' : '') + '><span class="gl">' + (g[k] ? '✓ ' : '') + esc(t('sw.g.' + k)) + '</span><span class="gv">' + esc(val[k]) + '</span><span class="gbar"><span style="width:' + (Math.max(0, Math.min(1, bar[k])) * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  }

  /* ---- what it reads, and how true each part is ---- */
  function readout(r) {
    const fac = r.own ? t('sw.f.own') : !r.survives ? t('sw.f.melts', { c: nf(r.mat.melt), heat: nf(r.heat) }) : !r.pair ? t('sw.f.pair') : t('sw.f.ok', { c: nf(r.heat) });
    const rows = [['v', r.clean ? t('sw.v', { v: nf(r.vmin, 2) }) : t('sw.never'), 'sw.r.v.d'], ['energy', r.clean ? t('sw.pct', { v: nf(r.energy * 100) }) : '—', 'sw.r.energy.d'],
      ['speed', r.clean ? t('sw.times', { v: r.speed >= 0.1 ? nf(r.speed, 2) : nf(+r.speed.toPrecision(1), 3) }) : '—', 'sw.r.speed.d'], ['swing', t('sw.mv', { v: nf(r.swing) }), 'sw.r.swing.d'],
      ['pair', r.pair ? t('sw.yes') : t('sw.no'), r.pair ? 'sw.r.pair.y' : 'sw.r.pair.n'], ['factory', fac, 'sw.r.factory.d'],
      ['area', t('sw.pct', { v: nf(r.area * 100) }), r.area < 1 ? 'sw.r.area.half' : 'sw.r.area.d']];
    return '<div class="tswread">' + rows.map(([k, v, d]) => '<span class="sr-' + k + '"><span class="small muted">' + esc(t('sw.r.' + k)) + '</span><b class="mono">' + esc(v) + '</b><span class="small muted">' + esc(t(d)) + '</span></span>').join('') + '</div>';
  }
  const pill = st => '<span class="tswst s-' + st + '">' + esc(t('sw.status.' + st)) + '</span>';
  function truth(r) {
    const M = r.mat, X = W.mechOf(r.spec.mech), Sh = W.shapeOf(r.spec.shape);
    const matSt = M.own ? (r.inBand ? 'band' : 'guess') : M.status;
    const rows = [
      ['mat', M.own ? fidMark({ f: 'idea' }) : fidMark({ f: 'figures', fact: M.fact }), pill(matSt)],
      ['shape', Sh.fact ? fidMark({ f: 'figures', fact: Sh.fact }) : fidMark({ f: 'idea' }), pill(Sh.status)],
      ['way', fidMark({ f: 'figures', fact: X.fact }), pill(X.status)],
      ['curve', fidMark({ f: 'computed', by: 'switch' }), ''],
      ['traps', fidMark({ f: 'idea' }), '']];
    return '<div class="tswtrue"><p class="kicker">' + esc(t('sw.true.kicker')) + '</p>' + rows.map(([k, m, p]) => '<div class="tswtr"><span>' + esc(t('sw.true.' + k)) + '</span><span class="tswtm">' + m + p + '</span></div>').join('') + '</div>';
  }

  /* ---- the choices ---- */
  function choices(o, r) {
    const shapes = W.shapesFor(r.mat), chip = (k, id, on, label, dis) => '<button type="button" class="chipb" data-sw-' + k + '="' + id + '" aria-pressed="' + on + '"' + (dis ? ' disabled' : '') + '>' + esc(label) + '</button>';
    let h = '<div class="tswset"><p class="kicker">' + esc(t('sw.set.mat')) + '</p><div class="chips">' + W.MATERIAL_IDS.map(id => chip('mat', id, o.mat === id, matName(id))).join('') + chip('mat', 'own', o.mat === 'own', t('sw.mat.own')) + '</div>';
    if (o.mat === 'own') {
      const v = W.ownOf(o.own);
      h += '<div class="tswown"><p class="small muted">' + esc(t('sw.own.lead')) + '</p>' + DIALS.map(([k, a, b, st]) => { const val = toDial(k, v[k]), shown = k === 'eg' ? esc(t('sw.ev', { v: nf(v.eg, 2) })) : k === 'dit' ? sci(v.dit) : esc(t('sw.mob', { v: mob(v[k]) }));
        return '<div class="tswdial"><label class="lab" for="sw-' + k + '"><b>' + esc(t('sw.own.' + k)) + '</b> <output>' + shown + '</output></label><input type="range" id="sw-' + k + '" data-sw-own="' + k + '" min="' + a + '" max="' + b + '" step="' + st + '" value="' + val.toFixed(2) + '"><span class="small muted">' + esc(t('sw.own.' + k + '.d', { p: MARK })).replace(MARK, '10' + supHtml(10)) + '</span></div>'; }).join('') + bandFig(r) +
        '<p class="small tswbandsay ' + (r.inBand ? 'good' : 'bad') + '">' + esc(t(r.inBand ? 'sw.band.in' : 'sw.band.out')) + '</p></div>';
    }
    h += '<p class="kicker">' + esc(t('sw.set.shape')) + '</p><div class="chips">' + W.SHAPE_IDS.map(id => chip('shape', id, o.shape === id, t('sw.shape.' + id), !shapes.includes(id))).join('') + '</div>';
    h += '<p class="kicker">' + esc(t('sw.set.mech')) + '</p><div class="chips">' + W.MECH_IDS.map(id => chip('mech', id, o.mech === id, t('sw.mech.' + id))).join('') + '</div></div>';
    return h;
  }
  /* what happened, in one line: the most telling thing about this switch */
  function say(r) {
    const k = r.mat.eg === 0 && !r.own ? 'graphene' : !r.clean ? 'leaks' : !r.fair ? 'guess' : r.own ? 'own' : !r.survives ? 'melts' : r.spec.mech === 'tunnel' && r.speed < 0.1 ? 'tunnelSlow' : r.spec.mech === 'tunnel' ? 'tunnel' : r.spec.mech === 'nc' ? (r.steep ? 'nc' : 'ncNot') : !r.pair ? 'pair' : r.spec.mat === 'si' && r.spec.shape === 'fin' ? 'today' : r.energy < 1 ? 'better' : 'worse';
    return t('sw.say.' + k, { mat: matName(r.spec.mat), c: r.mat.melt ? nf(r.mat.melt) : '', heat: nf(r.heat), v: r.clean ? nf(r.vmin, 2) : '', e: r.clean ? nf(r.energy * 100) : '', s: r.clean ? (r.speed >= 0.1 ? nf(r.speed, 1) : nf(+r.speed.toPrecision(1), 3)) : '', mv: nf(r.swing) });
  }
  /* your switch up the scales: kept, your chip's switch (your stack's switch rung, and all above it) and the machines'.
     Back to silicon when your stack is made of another */
  function upHtml(r) {
    const k = W.specKey(r.spec), si = W.specKey(W.START), mine = switchKept(localStorage), kept = keptSwitch() === k && mine === k;
    return '<div class="tswup"><p class="kicker">' + esc(t('sw.up.kicker')) + '</p><p class="small">' + esc(t('sw.up.lead')) + '</p>' +
      (kept ? '<p class="small good" data-sw-kept>' + esc(t(r.fair ? 'sw.up.kept' : 'sw.up.keptGuess')) + '</p>' : '<button type="button" class="btn" data-sw-keep' + (r.clean ? '' : ' disabled') + '>' + esc(t('sw.up.keep')) + '</button>') +
      (mine !== si && k !== si ? ' <button type="button" class="link small" data-sw-back>' + esc(t('sw.up.back')) + '</button>' : '') +
      '<a class="link small tswgo" href="#/stack/switch" data-sw-stack>' + esc(t('sw.up.stack')) + '</a>' +
      '<a class="link small tswgo" href="#/machines/wildfire/claims">' + esc(t('sw.up.go')) + '</a></div>';
  }

  /* ---- the 60 mV front: everyone's switches, and yours ---- */
  const swDraft = key => { const d = view.swSlip && draftOf(S, view.swSlip); return d && d.sw === key ? d : null; };
  /* the wanted poster (#732): the engine's band, drawn under the points, and a thread from it up to the need */
  const needName = P => t('sw.poster.need.' + P.need);
  function posterSvg(P) {
    if (!P || !P.band) return '';
    const B = P.band, x0 = qx(B.lo), x1 = qx(B.hi), yt = qy(B.top), xm = (x0 + x1) / 2, ty = QT + 30;
    return '<g class="poster"><title>' + esc(t('sw.poster.tag', { need: needName(P) })) + '</title>' +
      '<rect class="pband" x="' + f1(x0) + '" y="' + f1(yt) + '" width="' + f1(Math.max(2, x1 - x0)) + '" height="' + f1(QB - yt) + '"/>' +
      '<line class="ptop" x1="' + f1(x0) + '" x2="' + f1(x1) + '" y1="' + f1(yt) + '" y2="' + f1(yt) + '"/>' +
      '<line class="pthread" x1="' + f1(xm) + '" x2="' + f1(xm) + '" y1="' + f1(yt) + '" y2="' + (ty + 4) + '"/><circle class="pknot" cx="' + f1(xm) + '" cy="' + f1(yt) + '" r="2.4"/>' +
      '<text class="lt tpost" x="' + f1(Math.max(Q0 + 4, xm - 4)) + '" y="' + ty + '">' + esc(t('sw.poster.tag', { need: needName(P) })) + '</text></g>';
  }
  function posterHtml(P) {
    if (!P) return '';
    const pc = v => nf(v * 100), recipe = P.key === 'far/charge/program/grid' ? t('sw.poster.grid') : P.key, ways = P.requires.map(m => t('sw.poster.way.' + m));
    let h = '<div class="tswposter" data-swposter="' + esc(P.need) + '"><p class="kicker">' + esc(t('sw.poster.kicker', { need: needName(P) })) + '</p>';
    h += '<p class="small">' + esc(t('sw.poster.from', { need: needName(P), recipe, now: pc(P.now) })) + '</p>';
    if (P.band) h += '<p class="small">' + esc(t('sw.poster.band', { e: pc(P.line), lo: nf(P.band.lo), hi: nf(P.band.hi), n: P.points.length })) + '</p>';
    h += '<p class="small tswpv ' + P.verdict + '">' + esc(P.verdict === 'beyond' ? t('sw.poster.beyond', { ways: ways.length > 1 ? t('sw.poster.or', { a: ways.slice(0, -1).join(', '), b: ways[ways.length - 1] }) : ways.join('') }) : t('sw.poster.' + P.verdict)) + '</p>';
    h += '<p class="small muted">' + esc(t('sw.poster.answer', { m: pc(P.moving), p: nf(Math.max(1, Math.ceil((P.answer - 1) * 100))) })) + '</p>';
    h += '<p class="small muted">' + esc(t('sw.poster.rests')) + '</p><ul class="small muted tswrests">' + P.rests.map(id => '<li data-rest="' + esc(id) + '">' + esc(t('sw.poster.rest.' + id)) + '</li>').join('') + '</ul>';
    return h + '</div>';
  }
  function frontFig(r, A) {
    const lim = W.swingLimit(r.T), on = A.filter(a => a.state === 'front').sort((a, b) => a.x - b.x), key = W.specKey(r.spec), mine = swDraft(key);
    let s = '<svg viewBox="0 0 ' + QW + ' ' + QH + '" role="img" aria-label="' + esc(t('sw.front.aria', { n: A.length, f: on.length })) + '">';
    s += '<rect class="plot" x="' + Q0 + '" y="' + QT + '" width="' + (Q1 - Q0) + '" height="' + (QB - QT) + '" rx="4"/>';
    for (const e of [0.1, 0.3, 1, 3]) s += '<line class="gl' + (e === 1 ? ' one' : '') + '" x1="' + Q0 + '" x2="' + Q1 + '" y1="' + f1(qy(e)) + '" y2="' + f1(qy(e)) + '"/><text class="ax" x="' + (Q0 - 5) + '" y="' + f1(qy(e) + 3.5) + '" text-anchor="end">' + nf(e, e < 1 ? 1 : 0) + '</text>';
    for (let v = SLO; v <= SHI; v += 20) s += '<text class="ax" x="' + f1(qx(v)) + '" y="' + (QB + 13) + '" text-anchor="middle">' + v + '</text>';
    /* the steeper side of the 60 mV line: only a new way to switch gets there */
    s += '<rect class="wall" x="' + Q0 + '" y="' + QT + '" width="' + f1(qx(lim) - Q0) + '" height="' + (QB - QT) + '"/><line class="line60" x1="' + f1(qx(lim)) + '" x2="' + f1(qx(lim)) + '" y1="' + QT + '" y2="' + QB + '"/>';
    s += '<text class="lt t60" x="' + f1(qx(lim) + 4) + '" y="' + (QT + 12) + '">' + esc(t('sw.fig.line', { mv: Math.round(lim) })) + '</text>';
    s += posterSvg(PO.posterOf(PO.DRAWN));
    /* the ledger's front: the corner nothing beats on both, as a step down and to the left */
    if (on.length) { let d = 'M' + f1(qx(on[0].x)) + ' ' + QT; on.forEach((a, i) => { d += 'V' + f1(qy(a.y)) + (i < on.length - 1 ? 'H' + f1(qx(on[i + 1].x)) : 'H' + Q1); }); s += '<path class="fr" d="' + d + '"/>'; }
    /* today's silicon fin */
    const sx = qx(W.SILICON.swing), sy = qy(1);
    s += '<path class="sip" d="M' + f1(sx) + ' ' + f1(sy - 5) + 'l5 5-5 5-5-5z"/><text class="lt tsi" x="' + f1(sx + 8) + '" y="' + f1(sy - 6) + '">' + esc(t('sw.front.si')) + '</text>';
    for (const a of A) {
      const x = f1(qx(a.x)), y = f1(qy(a.y)), c = 'pt ' + a.state + (a.agent ? ' ag' : '') + (a.draft ? ' mine' : ''), tip = '<title>' + esc(a.by + ' · ' + a.sw) + '</title>';
      s += a.agent ? '<rect class="' + c + '" x="' + (x - 3.6) + '" y="' + (y - 3.6) + '" width="7.2" height="7.2" transform="rotate(45 ' + x + ' ' + y + ')">' + tip + '</rect>' : '<circle class="' + c + '" cx="' + x + '" cy="' + y + '" r="4">' + tip + '</circle>';
      if (a.draft) s += '<circle class="ring" cx="' + x + '" cy="' + y + '" r="8.5"/>';
    }
    /* yours now, before it is kept: an open ring where it would land */
    if (r.clean && !mine) s += '<circle class="now' + (r.fair ? '' : ' guess') + '" cx="' + f1(qx(r.swing)) + '" cy="' + f1(qy(r.energy)) + '" r="6"/><text class="lt tyou" x="' + f1(qx(r.swing) + 7) + '" y="' + f1(Math.max(QT + 10, qy(r.energy) - 9)) + '">' + esc(t('sw.front.you')) + '</text>';
    s += '<text class="cap" x="' + Q1 + '" y="' + (QH - 4) + '" text-anchor="end">' + esc(t('sw.front.x')) + '</text><text class="cap" x="' + Q0 + '" y="' + (QT - 3) + '">' + esc(t('sw.front.y')) + '</text>';
    return '<figure class="tswqfig">' + s + '</svg><figcaption class="small muted tswkey"><span class="k pp"></span>' + esc(t('sw.front.key.people')) + ' <span class="k ag"></span>' + esc(t('sw.front.key.agents')) + ' <span class="k gs"></span>' + esc(t('sw.front.key.guess')) + ' <span class="k fr"></span>' + esc(t('sw.front.key.front')) + ' <span class="k pb"></span>' + esc(t('sw.poster.key')) + '</figcaption></figure>';
  }
  function frontHtml(r) {
    const A = switchAttemptsAt(world(S)), key = W.specKey(r.spec), mine = swDraft(key), there = A.find(a => a.sw === key && !a.draft), on = A.filter(a => a.state === 'front').length;
    let h = '<section class="tswfront" data-swfront><p class="kicker">' + esc(t('sw.front.kicker')) + '</p><p class="small">' + esc(t('sw.front.lead')) + '</p>' + frontFig(r, A) + '<p class="small muted">' + esc(t('sw.front.n', { n: A.length, f: on })) + '</p>' + posterHtml(PO.posterOf(PO.DRAWN));
    if (mine) h += '<p class="small good">' + esc(t('sw.front.yours')) + '</p>' + slipHtml(S, mine.id);
    else if (there) h += '<p class="small">' + esc(t('sw.front.there', { by: there.by })) + '</p>';
    else if (!r.clean) h += '<p class="small muted">' + esc(t('sw.front.leaks')) + '</p>';
    else h += '<div class="keep">' + signHtml(S) + '<label class="tswwhy"><span class="kicker">' + esc(t('sw.front.why')) + '</span><input type="text" maxlength="300" data-swwords placeholder="' + esc(t('sw.front.whyPh')) + '"></label>' +
      (r.fair ? '' : '<p class="small muted">' + esc(t('sw.front.guess')) + '</p>') + (view.swNo ? '<p class="small bad">' + esc(view.swNo) + '</p>' : '') + '<button type="button" class="btn primary" data-swfront-keep>' + esc(t('sw.front.keep')) + '</button></div>';
    return h + '</section>';
  }

  function bench() {
    const o = set(), r = W.switchOf(o), g = got(), done = W.GOALS.every(k => g[k]);
    let h = head() + '<p class="small tswintro">' + esc(t('sw.intro')) + '</p>' + goalbox(r) + curveFig(r);
    h += choices(o, r) + deviceFig(r) + readout(r);
    h += '<p class="small tswsay">' + esc(say(r)) + '</p>';
    if (!done) h += view.hint ? '<p class="small hint">' + esc(t('sw.hint.' + (W.GOALS.find(k => !g[k]) || 'off'))) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else if (S.done[ch.id]) h += '<p class="small good">' + esc(t('sw.done')) + '</p>';
    h += frontHtml(r) + truth(r) + upHtml(r) + '<p class="small muted tswnote">' + esc(t('sw.note')) + '</p>';
    return h + doneNote() + reward();
  }
  const after = () => { see(); view.swNo = null; draw(); fx(); return true; };
  return {
    draw: bench,
    click(e) {
      const q = s => e.target.closest(s), o = set();
      const m = q('[data-sw-mat]'); if (m && !m.disabled) { o.mat = m.dataset.swMat; if (o.mat === 'own' && !o.own) o.own = Object.assign({}, W.OWN_START); Object.assign(o, W.normal(o)); return after(); }
      const s = q('[data-sw-shape]'); if (s && !s.disabled) { o.shape = s.dataset.swShape; Object.assign(o, W.normal(o)); return after(); }
      const x = q('[data-sw-mech]'); if (x) { o.mech = x.dataset.swMech; return after(); }
      if (q('[data-sw-keep]')) { const r = W.switchOf(o); if (r.clean) { keep(W.specKey(o)); keepStack(localStorage, o); } draw(); return true; }
      if (q('[data-swfront-keep]')) { const box = e.target.closest('[data-swfront]'), w = box && box.querySelector('[data-swwords]'), r = W.switchOf(o);
        if (box && r.clean) { const k = keepEntry(S, { kind: 'try', sw: W.specKey(o), words: w ? w.value.trim() : '' }, 'switch ' + W.specKey(o), signOf(box)); view.swNo = k.ok ? null : refusal(k.r); if (k.ok) { view.swSlip = k.e.id; if (L.ctx && L.ctx.save) L.ctx.save(); } }
        draw(); return true; }
      if (q('[data-sw-back]')) { Object.assign(o, W.normal(W.START)); delete o.own; keep(W.specKey(o)); keepStack(localStorage, o); return after(); }
      return false;
    },
    input(e) {
      const i = e.target.closest('[data-sw-own]'); if (!i) return false;
      const o = set(), k = i.dataset.swOwn; o.own = Object.assign({}, W.OWN_START, o.own, { [k]: fromDial(k, +i.value) }); return after();
    }
  };
}
