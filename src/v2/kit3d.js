/* The redesign's 3D kit: one renderer, light, materials and shapes shared by the map and the places.
   Look: a lit, softly shadowed diorama: rounded solids, matte paint, a little metal, glass that glows at
   night. Two palettes, light (day) and dark (night). Words are never drawn into the 3D scene: labels are
   HTML elements placed over projected points (label()), so any language and any length works. */
import * as THREE from '../vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from '../vendor/three-extras.js';
import { theme, still as reduced } from '../core/ui.js';

export { THREE };

/* the palettes: day and night */
export const PALETTES = {
  light: { sky: 0xcfe0ee, fog: 0xcfe0ee, ground: 0xb9cf9e, grass: 0x93b679, sea: 0x6fa8d0, road: 0x6f7682, roadLine: 0xf4f1ea, white: 0xf3f1ec, wall: 0xdcd8d0, slate: 0x5d6b7e, dark: 0x2f3a4a, metal: 0xb7bec8, glass: 0x9fc4dc, accent: 0x2f7de1, warm: 0xf0a33a, good: 0x2fa36b, bad: 0xd8504a, sand: 0xe6cf9c, rack: 0x39424f, board: 0x2b5f45, gold: 0xd2a744, chip: 0x2a2f38, emissive: 0.0 },
  dark: { sky: 0x0b1120, fog: 0x0b1120, ground: 0x1d2a33, grass: 0x1f3a32, sea: 0x0e2238, road: 0x343c4c, roadLine: 0x6b7586, white: 0xc9d1dc, wall: 0x3a4456, slate: 0x55657c, dark: 0x1c2330, metal: 0x7d8796, glass: 0x5aa9e6, accent: 0x5aa9ff, warm: 0xffb347, good: 0x45d08a, bad: 0xff6b62, sand: 0x6e6047, rack: 0x262d38, board: 0x1f4a37, gold: 0xc9a14a, chip: 0x1d222a, emissive: 1.0 }
};
/* a chip's own tones, the same wherever its die is drawn (the flight's die, the dive's relief): its slab, a tile and
   the logic standing on it, a field of memory and its bits, copper, the pads, the base it stands on, the stacked
   memory's chips, the package */
export const CHIP_TONES = {
  light: { slab: 0x7f8da2, tile: 0xc9d4e2, top: 0xe8edf4, idle: 0xa9b6c8, field: 0xaebdd0, bit: 0x6a809f, cu: 0xb5683a, pad: 0xe0b070, base: 0x55606e, stack: [0x3a4250, 0x6b7586], pkg: 0x2b3a2f },
  dark: { slab: 0x1f2a3e, tile: 0x2f3d58, top: 0x3d4f70, idle: 0x1c2638, field: 0x222e47, bit: 0x56709a, cu: 0xc77b45, pad: 0xc9a14a, base: 0x55606e, stack: [0x3a4250, 0x6b7586], pkg: 0x2b3a2f }
};
export { theme };

/* one stage: a single renderer and one GL canvas, shared by every 3D view (the island, the data centre, the chip,
   the board). Each view keeps its own canvas as the surface you touch and focus; the pictures are all drawn on
   the one GL canvas beneath, by whichever view is running. One context instead of one per view: less memory on a
   phone, shaders compiled once for every scene that shares a material, and a view that comes back has nothing
   to rebuild. Soft shadows and image-based light for the metal and glass. */
let ONE = null;
const SZ = new THREE.Vector2();
function one() {
  if (ONE) return ONE;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cv = renderer.domElement; cv.className = 'stage3d';   /* not 'gl': the challenge gauges' labels use that name */ cv.setAttribute('aria-hidden', 'true');
  ONE = { renderer, env, cv };
  /* a software renderer (the browser drawing without a graphics chip) starts low */
  try { const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); QUALITY.soft = /swiftshader|llvmpipe|software/i.test(name); } catch (e) { /* the name stays unknown */ }
  if (QUALITY.soft || QUALITY.test === 'low') lowQuality();
  return ONE;
}
/* how much this device can draw (docs/reviews/art-direction.md §4). low: pixel ratio 1, no shadows, nothing live
   moving (the levels hold their live things still, as with reduced motion). A software renderer starts low; a level
   whose frames come too slowly asks for it (level3d.js), and if that is still too slow it is drawn flat instead.
   For the tests: localStorage osl-quality = 'keep' never drops anything, 'slow' makes every level count as too slow,
   'low' starts low (as a software renderer does) and never counts a level as too slow. */
export const QUALITY = { soft: false, low: false, test: (() => { try { return localStorage.getItem('osl-quality') || ''; } catch (e) { return ''; } })() };
export function lowQuality() {
  if (QUALITY.low || QUALITY.test === 'keep') return;
  QUALITY.low = true;
  if (ONE) { ONE.renderer.setPixelRatio(1); ONE.renderer.shadowMap.enabled = false; }
}
/* a view on the stage: size() says how big its picture is (a hidden view's zero size is ignored), draw() puts
   its scene on the GL canvas, warm() compiles its shaders ahead while another view is showing */
export function stage(canvas) {
  const o = one();
  if (!o.cv.parentNode) canvas.parentNode.insertBefore(o.cv, canvas.parentNode.firstChild);
  let w = 0, h = 0;
  return {
    renderer: o.renderer, env: o.env,
    size(W, H) { if (W > 0 && H > 0) { w = W; h = H; } },
    draw(scene, camera) { if (!w) return; o.renderer.getSize(SZ); if (SZ.x !== w || SZ.y !== h) o.renderer.setSize(w, h, false); o.renderer.render(scene, camera); },
    /* a second scene over the picture already drawn, in front of it (its depth cleared): a join's child. keep: the
       depth is kept, so what was drawn first can hide it (its camera must then be the same view, near and far too) */
    over(scene, camera, keep) { if (!w) return; const r = o.renderer; r.autoClear = false; if (!keep) r.clearDepth(); r.render(scene, camera); r.autoClear = true; },
    /* a second scene over the picture, faded in by alpha (0..1): drawn into an image of its own, then laid over. A
       join's child that would otherwise appear at once (a relief rising out of its door, over a parent tile of several
       tones). One image the size of the canvas, made when first needed */
    fade(scene, camera, alpha) {
      if (!w || alpha <= 0.001) return;
      const r = o.renderer, F = FADE(r); r.getClearColor(CC); const ca = r.getClearAlpha();
      r.setRenderTarget(F.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, camera); r.setRenderTarget(null); r.setClearColor(CC, ca);
      F.mat.opacity = F.mat.blendAlpha = Math.min(1, alpha); r.autoClear = false; r.render(F.scene, F.cam); r.autoClear = true;
    },
    /* one square of a colour over the whole picture (the sky closing over a join's parent) */
    veil(color, alpha) { if (!w || alpha <= 0.001) return; const v = VEIL(); v.mat.color.copy(color); v.mat.opacity = Math.min(1, alpha); const r = o.renderer; r.autoClear = false; r.render(v.scene, v.cam); r.autoClear = true; },
    /* a view drawing on its own schedule (the line's machines) shows the canvas once its first picture is on it,
       so the last view's picture never shows through */
    shown() { o.cv.hidden = false; },
    warm(scene, camera) { const c = o.renderer.compileAsync; return c ? c.call(o.renderer, scene, camera).catch(() => { /* compiled on first draw instead */ }) : Promise.resolve(); }
  };
}
/* a 3D picture inside a page (a cell's figure, #1219: Exact's bay), drawn by the one renderer and copied into the
   page's own 2D canvas as soon as it is drawn: the GL canvas stays where it is, hidden or not, and no second context
   is made. Its environment light is the stage's (env()) */
export const env = () => one().env;
export function snap(canvas, scene, camera) {
  const o = one(), r = o.renderer, w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return false;
  r.getSize(SZ); if (SZ.x !== w || SZ.y !== h) r.setSize(w, h, false);
  r.render(scene, camera);
  const W = Math.round(w * r.getPixelRatio()), H = Math.round(h * r.getPixelRatio());
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  canvas.getContext('2d').drawImage(o.cv, 0, 0, W, H);
  return true;
}
/* the fade's image: linear light in half floats (tone mapping and the screen's colours are applied as it is laid over,
   as they are for a scene drawn straight), smoothed edges; laid over with its colours scaled by alpha, since the image
   holds them already multiplied by its own coverage at the edges */
const CC = new THREE.Color(), DB = new THREE.Vector2();
let FADES = null;
function FADE(r) {
  if (!FADES) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: innerWidth > 900 ? 4 : 2 });
    const mat = new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, depthTest: false, depthWrite: false, toneMapped: true,
      blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    FADES = { rt, mat, scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }
  r.getDrawingBufferSize(DB); if (FADES.rt.width !== DB.x || FADES.rt.height !== DB.y) FADES.rt.setSize(DB.x, DB.y);
  return FADES;
}
/* the veil: a square in front of everything, not tone-mapped, so at full strength it is the sky's own colour */
let VEILS = null;
const VEIL = () => VEILS || (VEILS = (() => { const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }); const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); return { mat, scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) }; })());
/* the GL canvas shows while a 3D view is in front, and steps aside for the flat views and the pages */
export const showStage = on => { if (ONE) ONE.cv.hidden = !on; };

/* light for a scene: sky and ground bounce, and a sun that casts soft shadows over a square of side `span` */
export function light(scene, P, span = 120) {
  const night = P.emissive > 0;
  const hemi = new THREE.HemisphereLight(night ? 0x6f86b6 : 0xeaf2ff, night ? 0x10141c : 0x8a8270, night ? 0.5 : 0.55);
  const sun = new THREE.DirectionalLight(night ? 0xa9bff0 : 0xfff1dc, night ? 0.9 : 2.1);
  sun.position.set(-span * 0.5, span * 0.9, span * 0.6); sun.castShadow = true;
  const s = sun.shadow; s.mapSize.set(innerWidth > 900 ? 4096 : 2048, innerWidth > 900 ? 4096 : 2048); s.bias = -0.0008; s.normalBias = 0.06; s.radius = 3;
  Object.assign(s.camera, { left: -span / 2, right: span / 2, top: span / 2, bottom: -span / 2, near: 1, far: span * 3 });
  scene.add(hemi, sun, sun.target);
  return { hemi, sun };
}

/* materials, cached by their settings; what a cache holds is shared, and a view that clears a part of its scene leaves
   it to the cache (shared) */
const MATS = new Map(), SHARED = new WeakSet();
export const shared = x => SHARED.has(x);
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!MATS.has(key)) { const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.72, metalness: 0.02 }, o)); SHARED.add(m); MATS.set(key, m); }
  return MATS.get(key);
}
export const metal = (color, o = {}) => mat(color, Object.assign({ roughness: 0.32, metalness: 0.75 }, o));
export const glow = (color, intensity = 1, o = {}) => mat(color, Object.assign({ emissive: color, emissiveIntensity: intensity, roughness: 0.4 }, o));
export const glass = (color, o = {}) => mat(color, Object.assign({ roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45 }, o));
/* one table for every circuit board, so a board is a board wherever it is seen (the data centre's, a phone's, a car's
   control unit): the board, its traces and pins in contact metal (the art direction's table), the plastic of
   packages and connectors, power parts, coils, the substrate under a chip, bright metal for lids and cases */
export const BOARD = night => ({
  board: night ? 0x16352d : 0x2b5e4c, trace: night ? 0xc9a14a : 0xe0b070, pin: night ? 0xc9a14a : 0xe0b070,
  plastic: 0x2a2f38, power: 0x1d2129, coil: 0x7c8594, substrate: 0x2f3d35, lid: 0xb9c1cc
});

/* shapes: a rounded box standing on y = 0 of its own frame, placed at (x, y, z). o.segs: the rounding's segments (2, or
   1 where the rounding is a pixel or two on screen: 108 triangles instead of 300) */
const GEO = new Map();
const rbox = (w, h, d, r, n = 2) => { const k = [w, h, d, r, n].join(); if (!GEO.has(k)) { const g = new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2, h / 2, d / 2)); SHARED.add(g); GEO.set(k, g); } return GEO.get(k); };
export function box(parent, w, h, d, material, x = 0, y = 0, z = 0, r = 0.08, o = {}) {
  const m = new THREE.Mesh(r > 0 ? rbox(w, h, d, r, o.segs) : new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
  parent.add(m); return m;
}
export function cyl(parent, rTop, rBot, h, material, x = 0, y = 0, z = 0, seg = 24, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
  m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = true;
  parent.add(m); return m;
}
export function group(parent, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; }
/* a flat shape on the ground from a 2D outline [[x, z], ...], at height y */
export function flat(parent, pts, material, y = 0.01, o = {}) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = o.depth ? new THREE.ExtrudeGeometry(s, { depth: o.depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2 }) : new THREE.ShapeGeometry(s, 12);
  const m = new THREE.Mesh(g, material); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; m.castShadow = !!o.depth;
  parent.add(m); return m;
}
/* a smooth closed outline: a rounded blob through the points (for coasts, lakes, fields) */
export function blob(pts, n = 120) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  return c.getPoints(n).map(p => [p.x, p.z]);
}
/* a ribbon along a path [[x, z], ...] at height y (roads, rails, cables) */
export function ribbon(parent, path, width, material, y = 0.02, closed = false) {
  const c = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, y, z)), closed, 'centripetal');
  const pts = c.getSpacedPoints(Math.max(16, path.length * 24)), pos = [], idx = [];
  pts.forEach((p, i) => {
    const t = c.getTangentAt(Math.min(1, i / (pts.length - 1))), n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(width / 2);
    pos.push(p.x + n.x, y, p.z + n.z, p.x - n.x, y, p.z - n.z);
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.material.side = THREE.DoubleSide; parent.add(m);
  return { mesh: m, curve: c };
}

/* ---- labels: HTML over the canvas, at a 3D point; hidden when behind the camera or off screen ---- */
export function labels(host) {
  const list = [];
  const v = new THREE.Vector3();
  /* a name's size changes only with its words or its style: measured again when it does */
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => es.forEach(e => { if (e.target.f2L) e.target.f2L.w = 0; })) : null;
  let keep = null, keepAt = 0;
  return {
    add(obj, offset, text, o = {}) {
      const el = document.createElement(o.button ? 'button' : 'span');
      el.className = 'lbl3 ' + (o.cls || ''); if (o.html != null) el.innerHTML = o.html; else el.textContent = text; if (o.button) el.type = 'button';
      if (o.data) Object.entries(o.data).forEach(([k, val]) => { el.dataset[k] = val; });
      host.appendChild(el);
      const L = { obj, offset: offset || new THREE.Vector3(), el, min: o.min || 0, max: o.max || Infinity, show: true, need: o.need || null };
      el.f2L = L; if (ro) ro.observe(el);
      list.push(L); return L;
    },
    /* out: optional, a box on the picture [x0, y0, x1, y1] the names keep off (a plan on a narrow screen, level3d.js):
       they stand in rows above or below it, each with its stem to its part */
    update(camera, w, h, out) {
      for (const L of list) {
        L.obj.updateWorldMatrix(true, false);
        v.copy(L.offset).applyMatrix4(L.obj.matrixWorld);
        const dist = v.distanceTo(camera.position);
        v.project(camera);
        const on = L.show && (!L.need || L.need.visible) && v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && dist >= L.min && dist <= L.max;
        L.on = on; L.px = (v.x + 1) / 2 * w; L.py = (1 - v.y) / 2 * h; L.dx = 0; L.dy = 0;
      }
      { const t = performance.now(); if (!keep || t - keepAt > 300) { keep = keepOut(host); keepAt = t; } apart(list, w, keep, out); }
      for (const L of list) {
        const on = L.on && !L.folded;
        L.el.style.opacity = on ? '' : '0'; L.el.style.pointerEvents = on ? '' : 'none';
        if (on) L.el.style.transform = 'translate(' + (L.px + L.dx).toFixed(1) + 'px,' + (L.py + L.dy).toFixed(1) + 'px) translate(-50%,-100%)';
      }
    },
    clear() { list.splice(0).forEach(L => { if (ro) ro.unobserve(L.el); L.el.remove(); }); },
    list
  };
}
/* names that never cover each other (#275), now that the names on the picture are larger (src/styles/frame.css). Each name in turn, the lit one
   first and then in the order the view gave them, takes the first place where it covers no name already placed, nor
   the frame's own things on the picture (keepOut), and stays on the picture: over its point, else slid sideways (its
   stem still under it), else lifted a row or two (its stem longer), else under its point; the place it had last time
   is tried first, so names do not hop as the view moves. A name with no such place is left out until there is room
   again: the least important folds first. Only the parts' names (part3) move; others are left where they are */
const GAP = 4, STEM = 6, EDGE = 6;
/* what the frame keeps on the picture, which the names keep clear of too: the bar, the way out, the lens's button,
   the levels at the side, the card or sheet, the ways in and along. Read a few times a second, in the names' own
   coordinates */
const KEEP = ':scope > section:not([hidden]) > :is(.homebtn, .joulebtn, .rail2, .dockwrap, .f2where), :scope > section:not([hidden]) > .crumbs2 > *, :scope > section:not([hidden]) > :is(.wayin, .wayon):not([hidden]) :is(.wigo, .wogo)';   /* i18n-ok: a selector */
function keepOut(host) {
  const st = host.closest('.stage'), H = host.getBoundingClientRect(), out = [];
  for (const e of [...(st ? st.querySelectorAll(KEEP) : []), document.querySelector('.bar')]) {
    if (!e) continue; const r = e.getBoundingClientRect();
    if (r.width && r.height) out.push([r.left - H.left, r.top - H.top, r.right - H.left, r.bottom - H.top]);
  }
  return out;
}
function apart(list, W, keep, out) {
  const names = [], placed = keep ? keep.slice() : [];
  if (out) placed.push(out);
  for (const L of list) {
    L.folded = false; const el = L.el;
    if (!L.on || !el.classList.contains('part3')) { if (L.moved) unmove(L); continue; }
    if (!L.w) { L.w = el.offsetWidth; L.h = el.offsetHeight; }
    if (!L.w) continue;
    names.push(L);
  }
  const lit = L => L.el.classList.contains('hl') || L.el.classList.contains('on') || L.el.classList.contains('loud');
  names.sort((a, b) => (lit(b) ? 1 : 0) - (lit(a) ? 1 : 0));
  const hits = (b) => placed.filter(p => b[0] < p[2] + GAP && p[0] < b[2] + GAP && b[1] < p[3] + GAP && p[1] < b[3] + GAP);
  for (const L of names) {
    const w = L.w, h = L.h, row = h + GAP, reach = Math.max(0, w / 2 - 12);
    /* the box at a shift, kept inside the picture's sides */
    const boxAt = (dx, dy) => { let x = L.px + dx; x = Math.min(Math.max(x, EDGE + w / 2), W - EDGE - w / 2); return [x - w / 2, L.py + dy - h, x + w / 2, L.py + dy, x - L.px]; };
    const tries = [], seen = new Set(), add = (dx, dy) => { const k = Math.round(dx) + ',' + Math.round(dy); if (!seen.has(k)) { seen.add(k); tries.push([dx, dy]); } };
    /* (kept off a box, the rows follow the box, which moves as the plan lifts and settles: no place kept) */
    if (L.was && !out) add(L.was[0], L.was[1]);
    const rows = [0, -row, -2 * row, h + 2 * STEM];
    /* kept off a box: in a row above it or below it, the side nearer its point first, so its stem stays short */
    if (out) {
      const up = [0, 1, 2].map(r => out[1] - GAP - r * row - L.py), down = [0, 1, 2].map(r => out[3] + GAP + h + r * row - L.py);
      rows.push(...(L.py > (out[1] + out[3]) / 2 ? down.concat(up) : up.concat(down)));
    }
    for (const dy of rows) {
      add(0, dy);
      const b = boxAt(0, dy); for (const p of hits(b)) { add(b[4] + p[2] + GAP + 1 - b[0], dy); add(b[4] + p[0] - GAP - 1 - b[2], dy); }
    }
    let got = null;
    /* slid no farther than keeps its stem under it (from where the picture's side already put it) */
    for (const [dx, dy] of tries) { const b = boxAt(dx, dy); if (Math.abs(b[4] - boxAt(0, dy)[4]) > reach) continue; if (!hits(b).length) { got = b; L.was = [dx, dy]; break; } }
    if (!got) { L.folded = true; L.was = null; if (L.moved) unmove(L); continue; }
    placed.push(got);
    L.dx = got[4]; L.dy = L.was[1];
    if (Math.abs(L.dx) < 0.5 && Math.abs(L.dy) < 0.5) { if (L.moved) unmove(L); continue; }
    /* the stem from the name to its point: longer when lifted, above it when the name is under its point, and kept
       inside the name when it slid */
    const s = L.el.style, below = L.dy > 0;
    s.setProperty('--f2sx', Math.min(Math.max(w / 2 - L.dx, 10), w - 10).toFixed(1) + 'px');
    s.setProperty('--f2sh', (below ? L.dy - h - STEM : STEM - L.dy).toFixed(1) + 'px');
    L.el.classList.add('f2apart'); L.el.classList.toggle('f2below', below); L.moved = true;
  }
}
function unmove(L) { L.moved = false; L.el.classList.remove('f2apart', 'f2below'); L.el.style.removeProperty('--f2sx'); L.el.style.removeProperty('--f2sh'); }

/* easing and blends */
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export { reduced };
/* a seeded random number in [0, 1) */
export const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
