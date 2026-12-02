/* Two gates that remember (kind 'latch', at the gate), from src/engines/latch.js: the core question "Emergence". Two
   NOR gates, each wired back into the other: hold Set or Reset down and let go, and the pair keeps what you pressed;
   cut the two wires back and it forgets. The picture draws the two gates, their buttons, the loop between them (lit
   where a wire carries a 1, broken where it is cut) and the output as a lamp; under it, the turns the gates took to
   settle. Won once a 1 and a 0 have each been kept by the loop and the cut loop has forgotten (the engine's checkOf).
   A lab of the challenge player (src/v2/play.js). */
import * as M from '../../engines/latch.js';

export default function lab(L) {
  const { S, ch, esc, t, head, reward, doneNote, win, draw, fx } = L, view = L.view;
  const st = () => view.la || (view.la = { now: M.start(), seen: {} });
  const after = () => { const s = st(), k = M.shows(s.now); if (k) s.seen[k] = 1; if (M.checkOf(s.seen)) win(); draw(); fx(); return true; };

  /* a NOR gate facing right, its inputs at x (y - 12 and y + 12), its bubble's tip at x + 50 */
  const gate = (x, y, on) => '<path class="lagate' + (on ? ' on' : '') + '" d="M' + x + ' ' + (y - 20) + 'q14 20 0 40q26 0 40-20q-14-20-40-20z"/><circle class="lagate' + (on ? ' on' : '') + '" cx="' + (x + 44) + '" cy="' + y + '" r="4"/>';
  const w = (d, on, cls) => '<path class="law ' + (on ? 'on' : 'off') + (cls ? ' ' + cls : '') + '" d="' + d + '"/>';
  function figure(n, seen) {
    const W = 300, H = 200, X = 118, YA = 62, YB = 138, joined = n.loop;
    /* the wires back: from Q down to the lower gate's second input, from Q-bar up to the upper gate's */
    const back = joined
      ? w('M196 ' + YA + 'V86L100 114V' + (YB - 12) + 'H' + (X + 4), n.q) + w('M206 ' + YB + 'V114L92 86V' + (YA + 12) + 'H' + (X + 4), n.qb)
      : w('M196 ' + YA + 'V80', n.q, 'cut') + w('M100 ' + (YB - 26) + 'V' + (YB - 12) + 'H' + (X + 4), 0, 'cut') + w('M206 ' + YB + 'V120', n.qb, 'cut') + w('M92 ' + (YA + 26) + 'V' + (YA + 12) + 'H' + (X + 4), 0, 'cut') +
        '<path class="lasnip" d="M190 84h12M94 110h12M200 116h12M86 92h12"/>';
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('latch.aria', { q: n.q, loop: t(joined ? 'latch.loop.on' : 'latch.loop.off') })) + '">';
    /* the buttons' wires: Reset into the upper gate, Set into the lower */
    s += w('M44 ' + (YA - 12) + 'H' + (X + 4), n.r) + w('M44 ' + (YB + 12) + 'H' + (X + 4), n.s);
    s += '<rect class="labtn' + (n.r ? ' on' : '') + '" x="6" y="' + (YA - 24) + '" width="38" height="24" rx="6"/><text class="labt" x="25" y="' + (YA - 8) + '" text-anchor="middle">' + esc(t('latch.fig.r')) + '</text>';
    s += '<rect class="labtn' + (n.s ? ' on' : '') + '" x="6" y="' + YB + '" width="38" height="24" rx="6"/><text class="labt" x="25" y="' + (YB + 16) + '" text-anchor="middle">' + esc(t('latch.fig.s')) + '</text>';
    s += back;
    /* the outputs: Q to the lamp, Q-bar out to the right */
    s += w('M' + (X + 48) + ' ' + YA + 'H250', n.q) + w('M' + (X + 48) + ' ' + YB + 'H236', n.qb);
    s += gate(X, YA, n.q) + gate(X, YB, n.qb);
    s += '<circle class="lalamp' + (n.q ? ' on' : '') + '" cx="270" cy="' + YA + '" r="20"/><text class="lanum" x="270" y="' + (YA + 7) + '" text-anchor="middle">' + n.q + '</text>';
    s += '<text class="ax" x="270" y="' + (YA + 36) + '" text-anchor="middle">' + esc(t('latch.fig.q')) + '</text>';
    s += '<text class="lanum sm" x="252" y="' + (YB + 5) + '" text-anchor="middle">' + n.qb + '</text>';
    s += '<text class="ax" x="' + (X + 20) + '" y="' + (YA - 26) + '" text-anchor="middle">' + esc(t('latch.fig.a')) + '</text><text class="ax" x="' + (X + 20) + '" y="' + (YB + 34) + '" text-anchor="middle">' + esc(t('latch.fig.b')) + '</text>';
    s += '<text class="ax" x="150" y="' + (H - 4) + '" text-anchor="middle">' + esc(t(joined ? 'latch.fig.loop' : 'latch.fig.cut')) + '</text>';
    return '<figure class="lafig" data-f2="instrument" data-la-seen="' + M.SEEN.filter(k => seen[k]).join(' ') + '">' + s + '</svg><figcaption class="small muted">' + esc(t('latch.legend')) + '</figcaption></figure>';
  }
  /* the turns the gates took, one gate delay each */
  const turns = n => '<p class="small latrace"><b>' + esc(t('latch.turns')) + '</b> ' + n.trace.map(o => '<span class="mono">' + o.q + o.qb + '</span>').join(' → ') +
    ' <span class="muted">' + esc(n.stable ? t('latch.steps', { n: n.steps }) : t('latch.race')) + '</span></p>';
  function goalbox(s) {
    const ok = M.checkOf(s.seen);
    return '<div class="goalbox' + (ok ? ' ok' : '') + '" data-f2="goal"><p class="kicker">' + esc(t(ok ? 'game.reached' : 'game.goalNow')) + '</p>' + M.SEEN.map(k => '<div class="gauge' + (s.seen[k] ? ' ok' : '') + '"><span class="gl">' + esc(t('latch.g.' + k)) + '</span><span class="gv">' + esc(t(s.seen[k] ? 'latch.yes' : 'latch.notyet')) + '</span><span class="gbar"><span style="width:' + (s.seen[k] ? 100 : 0) + '%"></span></span></div>').join('') + '</div>';
  }
  function bench() {
    const s = st(), n = s.now, k = M.shows(n);
    let h = head() + '<p class="small laintro">' + esc(t('latch.intro')) + '</p>' + goalbox(s) + figure(n, s.seen);
    h += '<div class="chips lactl">' + ['s', 'r'].map(b => '<button type="button" class="chipb" data-la-btn="' + b + '" aria-pressed="' + !!n[b] + '">' + esc(t('latch.btn.' + b + (n[b] ? '.up' : '.down'))) + '</button>').join('') +
      '<button type="button" class="chipb" data-la-loop aria-pressed="' + !n.loop + '">' + esc(t(n.loop ? 'latch.btn.cut' : 'latch.btn.join')) + '</button></div>';
    h += turns(n);
    const msg = M.checkOf(s.seen) ? 'met' : n.s && n.r ? 'both' : n.s || n.r ? 'held' : k || (!n.stable ? 'race' : !n.loop ? 'cutRest' : n.last ? 'rest' : 'start');
    h += '<p class="small lamsg ' + (msg === 'met' || msg === 'kept1' || msg === 'kept0' ? 'good' : msg === 'lost' ? 'warn' : '') + '">' + esc(t('latch.msg.' + msg)) + '</p>';
    if (!S.done[ch.id]) h += view.hint ? '<p class="small hint">' + esc(t('latch.hint')) + '</p>' : '<button type="button" class="link" data-hint>' + esc(t('game.hint')) + '</button>';
    else h += '<p class="small good">' + esc(t('latch.done')) + '</p>';
    return h + '<p class="small muted">' + esc(t('latch.note')) + '</p>' + doneNote() + reward();
  }
  return {
    draw: bench,
    click(e) { const q = sel => e.target.closest(sel), s = st();
      const b = q('[data-la-btn]'); if (b) { const k = b.dataset.laBtn; s.now = M.press(s.now, k, !s.now[k]); return after(); }
      if (q('[data-la-loop]')) { s.now = M.cut(s.now, !s.now.loop); return after(); }
      return false; },
    input() { return false; }
  };
}
