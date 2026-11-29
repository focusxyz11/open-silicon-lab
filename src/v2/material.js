/* The stage is a material (docs/ONE-WORLD.md §4, #573): one helper for every view that draws a thing at a stage of its
   life, so the same gate is drawn the same way in the studio, on the line and in your stack. As designed a thing is a
   drawn line, as made it is solid matter, in use it is lit and flowing; open is a ghost, tested is probed, shipped is
   sealed. A stage is a value on one axis (0 designed, 1 made, 2 in use), so a value easing between two stages is the
   material changing under your eyes, never a cut: along is felt, not a page swap. Grain (how sure, #574) is the
   material's other layer: its strength comes from the mark (src/v2/fid.js grainOf), its texture from here.

   Everything here is weights. The colours are the lab's tokens (base.css), given by the view as a palette of hex
   colours { bg, ink, muted, accent, panel }. No view sets a stage's weights itself (tests/material.test.mjs checks it).
   Loaded only by the views that draw a stage (the stack, the studio, the line's stations, the island), never by the
   first page.

   material(stage or value) -> { v, fill, lit, dash, moves, ghost, probed, sealed, alpha }
   stroke(mt, C, a), fill(mt, C, a), slab(mt, C, a): canvas colours; setStroke(ctx, mt, C, o): stroke style, width, dash
   threeOf(mt): weights for a three.js material (opacity, emissive intensity, roughness); unlit(m3): a copy that does not
   glow (a designed thing on the island)
   createTurn(n, v): n plates turning to a stage from the bottom up, eased, at once with reduced motion
   grainTile(hex), grainPattern(ctx, hex): the grain's texture, for canvas and for a three.js CanvasTexture

   Written by Claude Opus 5.5 in the nightly build, from the prototype's drawSlab, stepMaterials and grainOf
   (docs/prototypes/one-world/src/app.js, by Claude Fable 5.2). */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u), smooth = (x, a, b) => ease(clamp((x - a) / (b - a), 0, 1));

/* the stages of a chip's life (the loop's), and the faces of a rung (src/data/path.js FACES), on the one axis */
export const AT = { open: 0, design: 0, make: 1, test: 1, ship: 1, use: 2 };
/* the resist: printed but not yet cut (the line's Print), between drawn and solid */
export const PRINTED = 0.5;
export const valueOf = st => (typeof st === 'number' ? clamp(st, 0, 2) : st in AT ? AT[st] : 2);
/* the drawn line's dash, and the ghost's (a thing waiting to be made, or still open) */
export const DASH = { drawn: [6, 4], ghost: [2, 3] };

export function material(st) {
  const v = valueOf(st), name = typeof st === 'string' ? st : null;
  const solid = smooth(v, PRINTED, 1), fillIn = smooth(v, 0.25, 1), lit = smooth(v, 1.2, 2);
  return {
    v, solid, fill: fillIn, lit, line: 1 - fillIn,
    dash: name === 'open' ? DASH.ghost : v < 0.25 ? DASH.drawn : [],
    /* parts move only in use: motion that is not the process itself stays out */
    moves: lit >= 0.5,
    ghost: name === 'open', probed: name === 'test', sealed: name === 'ship',
    alpha: name === 'open' ? 0.6 : 1
  };
}
export const DESIGNED = material('design'), MADE = material('make'), USED = material('use');

/* ---- canvas: colours mixed from the palette's tokens ---- */
const rgb = h => { let m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((h || '').trim()); if (!m) return [128, 128, 128]; let x = m[1]; if (x.length === 3) x = x.replace(/./g, c => c + c); const n = parseInt(x, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const CACHE = new Map(), RGB = h => { let c = CACHE.get(h); if (!c) { c = rgb(h); CACHE.set(h, c); } return c; };
export function mix(h1, h2, u, a = 1) { const p = RGB(h1), q = RGB(h2); return 'rgba(' + Math.round(lerp(p[0], q[0], u)) + ',' + Math.round(lerp(p[1], q[1], u)) + ',' + Math.round(lerp(p[2], q[2], u)) + ',' + clamp(a, 0, 1) + ')'; }
/* a line: accent blue while drawn, ink once solid */
export const stroke = (mt, C, a = 1) => mix(C.accent, C.ink, mt.solid, a * mt.alpha);
/* a part's fill: none while drawn, accent at 16% in the resist, the panel once solid */
export const fill = (mt, C, a = 1) => (mt.solid >= 1 && a * mt.alpha >= 1 ? C.panel : mix(C.accent, C.panel, mt.solid, a * lerp(0.16 * clamp(mt.v / PRINTED, 0, 1), 1, mt.solid) * mt.alpha));
/* a plate (a sheet the parts stand on): a lighter sheet with a blue drawn edge as designed, the panel as made, a lit
   back edge in use */
export const slab = (mt, C, a = 1) => ({ fill: mix(C.bg, C.panel, 0.55 + 0.45 * mt.fill, a * lerp(0.55, 0.92, mt.fill) * mt.alpha), edge: mix(C.accent, C.ink, mt.fill, a * lerp(0.7, 0.36, mt.fill) * mt.alpha), dash: mt.v < 0.25 ? [7, 5] : [], lit: mix(C.accent, C.accent, 0, a * 0.55 * mt.lit) });
/* set the stroke for a part at a stage: o.a its opacity, o.lw its width, o.color a token's hex in place of the stage's
   (a broken part stays red whatever its stage), o.dash in place of the stage's */
export function setStroke(ctx, mt, C, o = {}) {
  ctx.strokeStyle = o.color ? mix(o.color, o.color, 0, (o.a == null ? 1 : o.a) * mt.alpha) : stroke(mt, C, o.a == null ? 1 : o.a);
  ctx.lineWidth = o.lw || 1.3; ctx.setLineDash(o.dash || mt.dash);
}

/* ---- three.js: the same weights for a material (plain numbers; no three.js here) ---- */
export const threeOf = mt => ({ transparent: mt.solid < 1, opacity: lerp(0.35, 1, mt.solid) * mt.alpha, emissiveIntensity: mt.lit, roughness: lerp(0.8, 0.45, mt.solid), metalness: lerp(0, 0.2, mt.solid) });
/* a copy of a three.js material that does not glow: what is designed is drawn, not lit (the island's growths at the
   studio). Meshes that share a material share its copy */
const UNLIT = new WeakMap();
export function unlit(m3) {
  if (!m3 || !(m3.emissiveIntensity > 0)) return m3;
  let c = UNLIT.get(m3); if (c) return c;
  c = m3.clone(); c.emissiveIntensity = 0; if (c.emissive && c.emissive.setHex) c.emissive.setHex(0); c.userData = Object.assign({}, m3.userData, { unlit: true });
  UNLIT.set(m3, c); return c;
}

/* ---- along: plates turning to a stage from the bottom up ---- */
export function createTurn(n, v0 = 2, o = {}) {
  const lag = o.lag || 70, rate = o.rate || 7, vals = new Array(n).fill(valueOf(v0));
  let target = valueOf(v0), t0 = 0;
  return {
    vals, target: () => target,
    /* turn to a stage (its name or its value) from now; still: at once */
    set(st, now, still) { target = valueOf(st); t0 = now; if (still) vals.fill(target); },
    /* move every plate on (dt in seconds); true while any is still turning */
    step(now, dt, still) {
      let turning = false;
      for (let i = 0; i < n; i++) {
        if (still) { vals[i] = target; continue; }
        if (vals[i] === target) continue;
        turning = true;
        if (now - t0 < i * lag) continue;   /* the plates turn from the bottom up */
        vals[i] += (target - vals[i]) * (1 - Math.exp(-Math.min(dt, 0.1) * rate));
        if (Math.abs(target - vals[i]) < 0.004) vals[i] = target;
      }
      return turning;
    }
  };
}

/* ---- grain: how sure, as a texture; strength from the mark (src/v2/fid.js grainOf) ---- */
const TILES = new Map();
export function grainTile(hex) {
  if (typeof document === 'undefined') return null;
  let g = TILES.get(hex); if (g) return g;
  g = document.createElement('canvas'); g.width = g.height = 140; const c = g.getContext('2d'), [r, gg, b] = RGB(hex);
  let x = 12345; const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2300; i++) { c.fillStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + (0.25 + 0.6 * rnd()).toFixed(2) + ')'; c.fillRect(Math.floor(rnd() * 140), Math.floor(rnd() * 140), 1, 1); }
  TILES.set(hex, g); return g;
}
const PATTERNS = new WeakMap();
export function grainPattern(ctx, hex) {
  let m = PATTERNS.get(ctx); if (!m) { m = new Map(); PATTERNS.set(ctx, m); }
  if (!m.has(hex)) { const tile = grainTile(hex); m.set(hex, tile ? ctx.createPattern(tile, 'repeat') : null); }
  return m.get(hex);
}
