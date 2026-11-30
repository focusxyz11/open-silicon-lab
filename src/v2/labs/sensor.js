/* Think before the data moves (kind 'sensor', at the phone's chip), from src/engines/sensor.js: the core question "Body
   and world". A phone's camera stays on to wake the phone when a face looks at it: send every pixel to the processor,
   send only what changed, or let a small network beside the pixels look and send one answer. The picture draws the
   camera, the board's link between it and the processor (as thick as the data it carries) and what reaches the
   processor; under it, the three ways at your dials, their power on a scale where each step is ten times more, split
   into sensing, moving and thinking. Won at the engine's goal (evaluate().met). A lab of the challenge player
   (src/v2/play.js). */
import * as M from '../../engines/sensor.js';
import { fmtNum } from '../../core/i18n.js';

const LO = -7, HI = -2;   /* a tenth of a microwatt to ten milliwatts */
const PARTS = ['sense', 'move', 'think'];

export default function lab(L) {
  const { S, ch, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const set = () => view.sn || (view.sn = M.start());
  const after = () => { if (M.evaluate(set()).met) win(); draw(); fx(); return true; };
  const uw = p => t('sns.uw', { v: fmtNum(p >= 1e-4 ? Math.round(p * 1e6) : +(p * 1e6).toPrecision(2)) });
  const bytes = b => (b >= 1e6 ? t('sns.mbs', { v: fmtNum(+(b / 1e6).toPrecision(3)) }) : b >= 1e3 ? t('sns.kbs', { v: fmtNum(+(b / 1e3).toPrecision(3)) }) : t('sns.bs', { v: fmtNum(Math.round(b)) }));
  const BX = 118, BW = 130;   /* room after the longest bar (2.5 mW) for its readout */
  const x = p => BX + BW * Math.max(0, Math.min(1, (Math.log10(Math.max(p, 1e-12)) - LO) / (HI - LO)));

  function figure(o, r, C) {
    const W = 300, H = 214, lit = o.where;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('sns.aria', { p: uw(r.power), b: bytes(r.bytes) })) + '">';
    /* the camera: its pixels, and the small network beside them when it thinks */
    s += '<text class="ax" x="6" y="11">' + esc(t('sns.fig.camera')) + '</text><rect class="snchip" x="6" y="18" width="70" height="62" rx="7"/>';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) s += '<rect class="snpx' + (lit === 'changes' && (i * 4 + j) % 7 === 3 ? ' ch' : '') + '" x="' + (12 + i * 9) + '" y="' + (25 + j * 9) + '" width="7" height="7" rx="1"/>';
    if (lit === 'detect') s += '<g class="snnet"><circle cx="64" cy="32" r="3"/><circle cx="64" cy="48" r="3"/><circle cx="64" cy="64" r="3"/><path d="M57 34l7 14M57 48h7M57 62l7-14"/></g>';
    else if (lit === 'changes') s += '<path class="sndiff" d="M58 36h12M58 46h12M64 30v22"/>';
    /* the link across the board: as thick as the data it carries (a step of thickness for each ten times more) */
    const th = Math.max(1.2, Math.min(18, 1.2 + 2.4 * Math.log10(Math.max(1, r.bytes))));
    s += '<rect class="snlink" x="78" y="' + (49 - th / 2).toFixed(1) + '" width="134" height="' + th.toFixed(1) + '" rx="' + Math.min(4, th / 2).toFixed(1) + '"/>';
    s += '<text class="ax" x="145" y="' + (49 - th / 2 - 5).toFixed(1) + '" text-anchor="middle">' + esc(t('sns.fig.link', { b: bytes(r.bytes) })) + '</text>';
    /* the processor, and what reaches it */
    s += '<text class="ax" x="294" y="11" text-anchor="end">' + esc(t('sns.fig.cpu')) + '</text><rect class="snchip" x="214" y="18" width="80" height="62" rx="7"/>';
    if (r.reach === 'frames') for (let k = 0; k < 3; k++) s += '<rect class="snframe" x="' + (226 + k * 6) + '" y="' + (28 + k * 6) + '" width="36" height="28" rx="2"/>';
    else if (r.reach === 'changes') [[230, 32], [246, 40], [238, 56], [262, 30], [270, 50], [254, 62], [280, 40]].forEach(([a, b]) => { s += '<rect class="snbit" x="' + a + '" y="' + b + '" width="5" height="5" rx="1"/>'; });
    else s += '<rect class="snans" x="232" y="34" width="44" height="30" rx="5"/><path class="sntick" d="M243 49l6 6l13-13"/>';
    /* what reaches it, under it; on a phone, where the words are larger against the picture, flush with its right edge
       and running left into the free room under the link */
    const ph = typeof matchMedia === 'function' && matchMedia('(max-width: 720px)').matches;
    s += '<text class="ax" x="' + (ph ? 294 : 254) + '" y="94" text-anchor="' + (ph ? 'end' : 'middle') + '">' + esc(t('sns.reach.' + r.reach)) + '</text>';
    /* the three ways at your dials, power on a scale of tens, split into sensing, moving and thinking */
    s += '<text class="ax" x="6" y="116">' + esc(t('sns.fig.power')) + '</text>';
    M.WHERE.forEach((w, i) => {
      const y = 124 + i * 22, R = C[w], end = x(R.power), len = end - BX;
      s += '<text class="ax' + (w === lit ? ' on' : '') + '" x="6" y="' + (y + 11) + '">' + esc(t('sns.w.' + w)) + '</text>';
      let at = BX;
      PARTS.forEach(p => { const f = R.power > 0 ? R.parts[p] / R.power : 0, d = len * f; if (d > 0.2) s += '<rect class="snbar ' + p + (w === lit ? ' on' : '') + '" x="' + at.toFixed(1) + '" y="' + y + '" width="' + d.toFixed(1) + '" height="14"/>'; at += d; });
      s += '<text class="snval' + (w === lit ? ' on' : '') + '" x="' + (end + 4).toFixed(1) + '" y="' + (y + 11) + '">' + esc(uw(R.power)) + '</text>';
    });
    const gx = x(M.GOAL.power);
    s += '<line class="sngoal" x1="' + gx.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y1="119" y2="192"/><text class="ax" x="' + gx.toFixed(1) + '" y="205" text-anchor="middle">' + esc(t('sns.fig.goal', { p: uw(M.GOAL.power) })) + '</text>';
    s += '</svg>';
    const key = '<p class="small muted snkey">' + PARTS.map(p => '<span><i class="snbar ' + p + '"></i>' + esc(t('sns.k.' + p)) + '</span>').join('') + '</p>';
    return '<figure class="snfig" data-f2="instrument">' + s + key + '<figcaption class="small muted">' + esc(t('sns.legend')) + '</figcaption></figure>';
  }
  function goalbox(r) {
    const G = M.GOAL, gs = [
      { k: 'power', ok: r.power <= G.power + 1e-12, v: uw(r.power), target: t('sns.t.max', { v: uw(G.power) }), f: Math.min(1, G.power / r.power) },
      { k: 'caught', ok: r.caught >= G.caught - 1e-9, v: t('sns.pc', { v: Math.round(r.caught * 100) }), target: t('sns.t.min', { v: Math.round(G.caught * 100) }), f: Math.min(1, r.caught / G.caught) },
      { k: 'bytes', ok: true, v: bytes(r.bytes), target: '', f: Math.max(0.02, Math.min(1, Math.log10(Math.max(1, r.bytes)) / 6.5)), info: true }];
    return '<div class="goalbox' + (r.met ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(r.met ? 'game.reached' : 'game.goalNow')) + '</p>' + gs.map(g => '<div class="gauge' + (g.info ? ' sninfo' : g.ok ? ' ok' : '') + '"><span class="gl">' + esc(t('sns.g.' + g.k)) + '</span><span class="gv">' + esc(g.v) + (g.target ? ' <span class="muted">' + esc(g.target) + '</span>' : '') + '</span><span class="gbar"><span style="width:' + (g.f * 100).toFixed(0) + '%"></span></span></div>').join('') + '</div>';
  }
  function bench() {
    const o = set(), r = M.evaluate(o), C = M.compare(o), fi = M.FPS.indexOf(o.fps);
    let h = head() + '<p class="small snintro">' + esc(t('sns.intro')) + '</p>' + goalbox(r) + figure(o, r, C);
    h += '<p class="lab"><b>' + esc(t('sns.set.where')) + '</b></p><div class="chips">' + M.WHERE.map(w => '<button type="button" class="chipb" data-sn-where="' + w + '" aria-pressed="' + (o.where === w) + '">' + esc(t('sns.w.' + w)) + '</button>').join('') + '</div>';
    h += '<label class="lab" for="sn-fps"><b>' + esc(t('sns.set.fps')) + '</b> <output>' + esc(t('sns.v.fps', { v: o.fps })) + '</output></label><input type="range" id="sn-fps" data-sn-fps min="0" max="' + (M.FPS.length - 1) + '" step="1" value="' + fi + '">';
    h += '<p class="lab"><b>' + esc(t('sns.set.res')) + '</b></p><div class="chips">' + Object.keys(M.RES).map(k => '<button type="button" class="chipb" data-sn-res="' + k + '" aria-pressed="' + (o.res === k) + '">' + esc(t('sns.res.' + k)) + '</button>').join('') + '</div>';
    const G = M.GOAL, msg = r.met ? 'met' : r.seen < 1 ? 'blink' : r.recall < G.caught ? 'small' : o.where === 'raw' ? 'raw' : o.where === 'changes' ? 'changes' : 'fast';
    h += '<p class="small snmsg ' + (r.met ? 'good' : msg === 'blink' || msg === 'small' ? 'bad' : '') + '">' + esc(t('sns.msg.' + msg)) + '</p>';
    if (!S.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('sns.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else h += '<p class="small good">' + esc(t('sns.done')) + '</p>';
    return h + '<p class="small muted">' + esc(t('sns.note')) + '</p>' + doneNote() + reward();
  }
  return {
    draw: bench,
    click(e) { const q = sel => e.target.closest(sel), o = set();
      const w = q('[data-sn-where]'); if (w) { o.where = w.dataset.snWhere; return after(); }
      const r = q('[data-sn-res]'); if (r) { o.res = r.dataset.snRes; return after(); }
      return false; },
    input(e) { const r = e.target.closest('[data-sn-fps]'); if (!r) return false; set().fps = M.FPS[+r.value] || M.FPS[0]; return after(); }
  };
}
