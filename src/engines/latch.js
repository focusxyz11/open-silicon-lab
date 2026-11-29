/* Two gates that remember (the core question "Emergence", home.q.emerge): two NOR gates, each wired back into the other,
   make a latch, the loop every register bit and every cache cell is built on. A NOR gate gives 1 only when both its
   inputs are 0. Neither gate alone can hold anything: give it the same inputs and it gives the same output. Joined in a
   loop, the pair has two steady states, and which one it rests in is the last button pressed. Cut the loop (the two
   wires back read 0) and each gate only turns its own button around: the memory is gone. Pure logic, no DOM, no words.

   A state is { s, r, loop, q, qb, last }: the Set and Reset buttons (0 or 1, held down or let go), whether the loop is
   joined, the two outputs, and the last button pressed ('s', 'r' or null).
   settle(st) runs the gates in turns of one gate delay each, both at once from the outputs of the turn before, until
   nothing changes (at most MAX turns: a loop joined again while both outputs are 1 races, and then one wins: stable
   false), and returns the
   new state with the turns it took (steps) and every turn's outputs (trace), for the picture.
   press(st, k) holds button k down or lets it go, then settles. What the player has shown, from a resting state (both
   buttons let go): kept1, a 1 kept by the loop after Set was let go; kept0, a 0 kept after Reset was let go; lost, the
   loop cut, Reset pressed and let go, and the output back at 1 as if nothing had happened. checkOf(seen) says when all
   three are shown. */

export const MAX = 8;
export const nor = (a, b) => (a || b ? 0 : 1);

/* one turn: each gate reads its button and, when the loop is joined, the other gate's output from the turn before */
export function turn(st) {
  const fbQ = st.loop ? st.qb : 0, fbQb = st.loop ? st.q : 0;
  return { q: nor(st.r, fbQ), qb: nor(st.s, fbQb) };
}
export function settle(st) {
  let cur = { q: st.q, qb: st.qb };
  const trace = [cur];
  for (let i = 0; i < MAX; i++) {
    const nx = turn(Object.assign({}, st, cur));
    if (nx.q === cur.q && nx.qb === cur.qb) return Object.assign({}, st, cur, { steps: i, trace, stable: true });
    cur = nx; trace.push(cur);
  }
  /* the two gates race, each undoing the other every turn. Real gates are never exactly alike, so one always wins in
     the end; which one is luck. Here the output it started from wins */
  const won = trace[0].q ? { q: 1, qb: 0 } : { q: 0, qb: 1 };
  trace.push(won);
  return Object.assign({}, st, won, { steps: MAX, trace, stable: false });
}
export const start = () => settle({ s: 0, r: 0, loop: true, q: 0, qb: 1, last: null });
/* hold a button down (1) or let it go (0); pressing one marks it the last pressed */
export function press(st, k, down) {
  const nx = Object.assign({}, st, { [k]: down ? 1 : 0 });
  if (down) nx.last = k;
  return settle(nx);
}
export const cut = (st, loop) => settle(Object.assign({}, st, { loop: !!loop }));

/* what a resting state shows (both buttons let go), or null */
export function shows(st) {
  if (st.s || st.r || !st.last) return null;
  if (st.loop && st.last === 's' && st.q === 1) return 'kept1';
  if (st.loop && st.last === 'r' && st.q === 0) return 'kept0';
  if (!st.loop && st.last === 'r' && st.q === 1) return 'lost';
  return null;
}
export const SEEN = ['kept1', 'kept0', 'lost'];
export const checkOf = seen => SEEN.every(k => !!(seen && seen[k]));

/* does a pair remember? Press Set and let go, press Reset and let go: with memory the two resting outputs differ */
export function remembers(loop) {
  let a = cut(start(), loop); a = press(press(a, 's', 1), 's', 0);
  let b = cut(start(), loop); b = press(press(b, 'r', 1), 'r', 0);
  return a.q !== b.q;
}
