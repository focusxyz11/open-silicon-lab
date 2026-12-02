/* Long enough to get good (kind 'world', at the Lab; #731, a prototype), from src/engines/world.js: can a new kind of
   computer survive long enough to get good? The lab never answers: it shows what the model says if its guesses hold.
   The picture is the loop that drives it (buyers buy, what is made teaches, the newcomer gets cheaper, buyers weigh
   the cost and follow each other) with the two dials on it, over a fan of 100 seeded histories of the newcomer's share
   of the market, the middle one thick. The dials are the newcomer's first niche (a market of its own that buys it
   whatever it costs) and how strongly buyers follow what others bought. Below, history as the checker: the engine's
   lottery looks inside the guesses' ranges for the hardware lottery's shape (a long wait, then a sudden takeover) and
   says what it found, which a viewer can load.
   Won when the newcomer survives in at least 60 of 100 histories with following left as it was: only the niche moved.
   A lab of the challenge player (src/v2/play.js): lab(L) -> { draw, click, input }. What the player set is kept in the
   view. */
import * as W from '../../engines/world.js';
import { WORLD_GUESSES } from '../../data/fidelity.js';

const GOAL = 60;                                   // histories of 100 the newcomer survives
const NICHE_MAX = Math.round(WORLD_GUESSES['world-niche'].range[1] * 100), FOLLOW_MAX = Math.round(WORLD_GUESSES['world-follow'].range[1] * 10);
const VW = 300, VH = 222;
const FX = { x0: 24, x1: 292, y0: 96, y1: 204 };   // the fan's frame
/* a share drawn as buyers see it: the average of the last few periods (the engine's MEMORY), not one period's luck */
const smooth = c => Array.from(c, (_, k) => { let a = 0; const j0 = Math.max(0, k - W.MEMORY + 1); for (let j = j0; j <= k; j++) a += c[j]; return a / (k - j0 + 1); });
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();

/* fans and the checker's finding, kept while the page lives: the same setting always draws the same fan */
const FANS = new Map();
const fanOf = o => { const k = JSON.stringify(o); if (!FANS.has(k)) FANS.set(k, W.fan(o)); return FANS.get(k); };
let FOUND = null;

export default function lab(L) {
  const { S, ch, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const st = () => view.wld || (view.wld = { niche: W.NICHE, follow: W.FOLLOW, lottery: false });
  /* the setting drawn: today's guesses with the two dials, or the checker's setting with them */
  const settingOf = s => (s.lottery && FOUND && FOUND.setting ? { ...FOUND.setting, niche: s.niche, follow: s.follow } : { niche: s.niche, follow: s.follow });
  const met = (s, F) => !s.lottery && Math.abs(s.follow - W.FOLLOW) < 1e-9 && Math.round(F.survived * 100) >= GOAL;
  const after = () => { const s = st(); if (met(s, fanOf(settingOf(s)))) win(); draw(); fx(); return true; };

  /* the median history's end: its share, the two costs, and the doublings of what the newcomer has made */
  function endOf(p, F) {
    const mid = F.median, T = W.PERIODS, share = mid[T - 1];
    const runs = F.curves.map((c, i) => ({ c, i })).sort((a, b) => a.c[T - 1] - b.c[T - 1]);
    const h = W.history(p, 1000 + runs[runs.length >> 1].i + 1);
    const lim = p.edge * W.INC_LIMIT, start = p.gap * (W.INC_LIMIT + W.INC_ABOVE * W.INC_LIMIT) - lim;
    const above = Math.max(1e-9, h.cost.neo[T - 1] - lim) / start;
    return { share, ratio: h.cost.neo[T - 1] / h.cost.inc[T - 1], doublings: Math.max(0, Math.log(above) / Math.log(p.learn)) };
  }

  function loopFig(s, p, F) {
    const e = endOf(p, F);
    const node = (x, label) => '<rect class="wldnode" x="' + x + '" y="16" width="72" height="50" rx="7"/><text class="wldlab" x="' + (x + 6) + '" y="27">' + esc(label) + '</text>';
    let g = '';
    /* the buyers: one dot each, lit for those who bought the newcomer at the end of the middle history */
    g += node(8, t('wld.fig.adopters'));
    const lit = Math.round(e.share * W.ADOPTERS);
    for (let i = 0; i < W.ADOPTERS; i++) g += '<circle class="wlddot' + (i < lit ? ' on' : '') + '" cx="' + (16 + (i % 10) * 6.2).toFixed(1) + '" cy="' + (36 + Math.floor(i / 10) * 7) + '" r="2.3"/>';
    /* what it has made: a square for each doubling */
    g += node(114, t('wld.fig.made'));
    const d = Math.min(20, Math.round(e.doublings));
    for (let i = 0; i < d; i++) g += '<rect class="wldsq" x="' + (121 + (i % 10) * 6.2).toFixed(1) + '" y="' + (35 + Math.floor(i / 10) * 9) + '" width="5" height="6" rx="1"/>';
    /* its cost against the old computer's */
    g += node(220, t('wld.fig.cost'));
    /* the old computer's cost a fixed bar, the newcomer's to scale beside it (up to twice as long) */
    const bw = 28, r = Math.min(2, e.ratio);
    g += '<rect class="wldbar old" x="227" y="35" width="' + bw + '" height="5" rx="1.5"/>';
    g += '<rect class="wldbar neo" x="227" y="44" width="' + Math.max(1.5, bw * r).toFixed(1) + '" height="5" rx="1.5"/>';
    g += '<text class="wldval" x="227" y="60">' + esc(t('wld.fig.vs', { v: e.ratio >= 10 ? Math.round(e.ratio) : f1(e.ratio) })) + '</text>';
    /* the loop: buy, cheaper, and back as the buyers weigh the cost */
    const arrow = (x1, x2, y, label) => '<path class="wldarrow" d="M' + x1 + ' ' + y + 'H' + (x2 - 1) + 'm-4-3.5l4 3.5l-4 3.5"/><text class="wldsmall" x="' + ((x1 + x2) / 2) + '" y="' + (y - 4) + '" text-anchor="middle">' + esc(label) + '</text>';
    g += arrow(81, 113, 41, t('wld.fig.buy')) + arrow(187, 219, 41, t('wld.fig.learn'));
    g += '<path class="wldarrow back" d="M256 67V76Q256 82 250 82H50Q44 82 44 76V71m-3.5 4l3.5-4l3.5 4"/><text class="wldsmall" x="150" y="79" text-anchor="middle">' + esc(t('wld.fig.choose')) + '</text>';
    /* the dials on it: the niche feeds what is made, following loops on the buyers */
    const nw = 0.8 + 3 * s.niche / (NICHE_MAX / 100), fw = 0.8 + 3 * s.follow / (FOLLOW_MAX / 10);
    g += '<path class="wlddial" style="stroke-width:' + nw.toFixed(2) + '" d="M150 4V14m-3.5-4l3.5 4l3.5-4"/><text class="wldsmall dial" x="156" y="9">' + esc(t('wld.fig.niche', { v: Math.round(s.niche * 100) })) + '</text>';
    g += '<path class="wlddial" style="stroke-width:' + fw.toFixed(2) + '" d="M28 16C28 3 60 3 60 16m-4-3l4 3l2-4.5"/><text class="wldsmall dial" x="66" y="9">' + esc(t('wld.fig.follow', { v: f1(s.follow) })) + '</text>';
    return g;
  }

  function fanFig(F, survivedOf) {
    /* the share on a square-root scale, so the few per cent a newcomer lives on stay in sight */
    const { x0, x1, y0, y1 } = FX, T = W.PERIODS, X = k => x0 + (x1 - x0) * k / (T - 1), Y = v => y1 - (y1 - y0) * Math.sqrt(Math.max(0, v));
    let g = '<text class="wldlab" x="' + x0 + '" y="' + (y0 - 6) + '">' + esc(t('wld.fig.share')) + '</text>';
    g += '<rect class="wldframe" x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '"/>';
    g += '<line class="wldhalf" x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(0.5) + '" y2="' + Y(0.5) + '"/><text class="wldsmall" x="' + (x0 - 3) + '" y="' + (Y(0.5) + 3) + '" text-anchor="end">' + esc(t('wld.fig.half')) + '</text>';
    g += '<text class="wldsmall" x="' + (x0 - 3) + '" y="' + (Y(1) + 3) + '" text-anchor="end">' + esc(t('wld.fig.all')) + '</text>';
    g += '<line class="wldfloor" x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(W.FLOOR_SHARE).toFixed(1) + '" y2="' + Y(W.FLOOR_SHARE).toFixed(1) + '"/><text class="wldsmall" x="' + (x0 - 3) + '" y="' + (Y(W.FLOOR_SHARE) + 2) + '" text-anchor="end">' + esc(t('wld.fig.floor')) + '</text>';
    const pathOf = c => { let d = ''; for (let k = 0; k < T; k += 3) d += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(c[k]).toFixed(1); return d + 'L' + X(T - 1).toFixed(1) + ' ' + Y(c[T - 1]).toFixed(1); };
    let live = '', dead = '';
    F.curves.forEach((c, i) => { if (survivedOf[i]) live += pathOf(smooth(c)); else dead += pathOf(smooth(c)); });
    g += '<path class="wldrun dead" d="' + dead + '"/><path class="wldrun live" d="' + live + '"/>';
    const mid = smooth(F.median);
    let m = ''; for (let k = 0; k < T; k++) m += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(mid[k]).toFixed(1);
    g += '<path class="wldmid" d="' + m + '"/>';
    g += '<text class="wldsmall" x="' + x0 + '" y="' + (y1 + 11) + '">' + esc(t('wld.fig.start')) + '</text><text class="wldsmall" x="' + x1 + '" y="' + (y1 + 11) + '" text-anchor="end">' + esc(t('wld.fig.end')) + '</text>';
    return g;
  }

  function figure(s, p, F) {
    const sv = Math.round(F.survived * 100), wn = Math.round(F.won * 100);
    return '<figure class="wldfig" data-f2="instrument" data-wld-survived="' + sv + '"><svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + esc(t('wld.aria', { s: sv, w: wn })) + '">' +
      loopFig(s, p, F) + fanFig(F, F.alive) + '</svg><figcaption class="small muted">' + esc(t('wld.legend')) + '</figcaption></figure>';
  }

  function goalbox(s, F) {
    const sv = Math.round(F.survived * 100), ok = met(s, F);
    return '<div class="goalbox' + (ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' +
      '<div class="gauge' + (ok ? ' ok' : '') + '"><span class="gl">' + esc(t('wld.g.survive')) + '</span><span class="gv">' + esc(t('wld.of', { v: sv })) + ' <span class="muted">' + esc(t('wld.t.goal', { v: GOAL })) + '</span></span><span class="gbar"><span style="width:' + Math.min(100, sv / GOAL * 100).toFixed(0) + '%"></span></span></div></div>';
  }

  function checker(s) {
    let h = '<div class="wldcheck"><p class="lab"><b>' + esc(t('wld.check.t')) + '</b></p><p class="small">' + esc(t('wld.check.ask')) + '</p>';
    if (!FOUND) return h + '<button type="button" class="chipb" data-wld-check>' + esc(t('wld.check.run')) + '</button></div>';
    if (!FOUND.checked) return h + '<p class="small bad">' + esc(t('wld.check.no', { tried: FOUND.tried })) + '</p></div>';
    const q = FOUND.setting;
    h += '<p class="small">' + esc(t('wld.check.yes', { n: FOUND.samples, tried: FOUND.tried })) + '</p>';
    h += '<p class="small muted">' + esc(t('wld.check.setting', { learn: f2(q.learn), niche: Math.round(q.niche * 100), follow: f1(q.follow), noise: f2(q.noise), edge: f2(q.edge), gap: f1(q.gap) })) + '</p>';
    return h + '<button type="button" class="chipb" data-wld-show aria-pressed="' + !!s.lottery + '">' + esc(t(s.lottery ? 'wld.check.back' : 'wld.check.show')) + '</button></div>';
  }

  function bench() {
    const s = st(), p = W.params(settingOf(s), WORLD_GUESSES), F = fanOf(settingOf(s));
    const sv = Math.round(F.survived * 100), wn = Math.round(F.won * 100);
    let h = head() + '<p class="small wldintro">' + esc(t('wld.intro')) + '</p>' + goalbox(s, F) + figure(s, p, F);
    h += '<label class="lab" for="wld-niche"><b>' + esc(t('wld.set.niche')) + '</b> <output>' + esc(t('wld.v.niche', { v: Math.round(s.niche * 100) })) + '</output></label><input type="range" id="wld-niche" data-wld-niche min="0" max="' + NICHE_MAX + '" step="1" value="' + Math.round(s.niche * 100) + '">';
    h += '<label class="lab" for="wld-follow"><b>' + esc(t('wld.set.follow')) + '</b> <output>' + esc(t('wld.v.follow', { v: f1(s.follow) })) + '</output></label><input type="range" id="wld-follow" data-wld-follow min="0" max="' + FOLLOW_MAX + '" step="1" value="' + Math.round(s.follow * 10) + '">';
    const msg = sv === 0 ? 'none' : sv === 100 ? 'all' : 'some';
    h += '<p class="small wldmsg' + (sv === 0 ? ' bad' : '') + '">' + esc(t('wld.msg.' + msg, { s: sv, w: wn })) + '</p>';
    if (!S.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('wld.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else h += '<p class="small good">' + esc(t('wld.done')) + '</p>';
    h += checker(s) + '<p class="small wldask">' + esc(t('wld.ask')) + '</p>';
    return h + '<p class="small muted">' + esc(t('wld.note', { learn: W.LEARN, noise: W.NOISE, edge: W.EDGE, gap: W.GAP })) + '</p>' + doneNote() + reward();
  }

  return {
    draw: bench,
    click(e) {
      const q = sel => e.target.closest(sel), s = st();
      if (q('[data-wld-check]')) { FOUND = FOUND || W.lottery(WORLD_GUESSES); return after(); }
      /* showing history's setting sets the dials to it too, and going back returns them to where they were */
      if (q('[data-wld-show]') && FOUND && FOUND.setting) {
        if (!s.lottery) { s.was = { niche: s.niche, follow: s.follow }; s.niche = FOUND.setting.niche; s.follow = FOUND.setting.follow; }
        else if (s.was) { s.niche = s.was.niche; s.follow = s.was.follow; }
        s.lottery = !s.lottery; return after();
      }
      return false;
    },
    input(e) {
      const n = e.target.closest('[data-wld-niche]'), f = e.target.closest('[data-wld-follow]'), s = st();
      if (n) { s.niche = +n.value / 100; return after(); }
      if (f) { s.follow = +f.value / 10; return after(); }
      return false;
    }
  };
}
