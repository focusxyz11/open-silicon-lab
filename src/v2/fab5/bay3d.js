/* Exact's looks on the factory row (#1219, #/level/fab/exact/looks): a real bay at real proportions, lit 3D, the island's
   factory brought to metres. One scene with the island's: built by src/v2/fabbay.js from src/engines/fabbay.js bayOf,
   every size from a fact or a plain block marked ~. Drawn by the one renderer into this figure's own canvas (kit3d.js
   snap), so no second GL context is made; the names are HTML over projected points (kit3d.js labels), never words in the
   scene. A sideways drag turns it a little; the carriers ride the track. On a phone, or with reduced motion, one still
   picture (docs/PHONE.md).
   createBay3d(fig, words) -> { set(B), stop(), el }   B: fabbay.js bayOf(way); words(key, B) -> the name of a point */
import { THREE, PALETTES, theme, light, labels, clamp, reduced, snap, env, shared } from '../kit3d.js';
import { buildBay } from '../fabbay.js';

/* the names on the picture, in the order they are kept when room is short (the first fold last) */
const NAMES = ['scanner', 'carrier', 'person', 'minimal', 'grid', 'rail', 'track', 'level.clean', 'level.subfab', 'level.utility', 'level.deck', 'height', 'ceiling', 'tool.clean', 'tool.deposit', 'tool.etch', 'tool.implant', 'tool.wires'];
const PHONE_NAMES = ['scanner', 'carrier', 'person', 'minimal', 'grid', 'height'];
const narrow = () => innerWidth <= 760;

export function createBay3d(fig, words) {
  const P = PALETTES[theme()], night = P.emissive > 0;
  const el = document.createElement('div'); el.className = 'f5bay';
  el.innerHTML = '<canvas class="f5bay-cv"></canvas><div class="labels f5bay-l"></div>';
  fig.appendChild(el);
  const cv = el.querySelector('canvas'), host = el.querySelector('.f5bay-l');
  const scene = new THREE.Scene(); scene.environment = env(); scene.environmentIntensity = night ? 0.35 : 0.7;
  scene.background = new THREE.Color(night ? 0x0b1120 : 0xe2eaf3);
  const { sun } = light(scene, P, 70); sun.position.set(-30, 46, 34);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
  const L = labels(host);
  let root = null, bay = null, yaw = 0, drag = null, raf = 0, last = performance.now(), on = true, key = '';
  const look = new THREE.Vector3(-2, -2.5, 0);
  const pose = () => { const a = -0.5 + yaw, p = 0.46, d = narrow() ? 96 : 74;
    camera.position.set(look.x + Math.sin(a) * Math.cos(p) * d, look.y + Math.sin(p) * d, look.z + Math.cos(a) * Math.cos(p) * d); camera.lookAt(look); };
  const dispose = g => g.traverse(o => { if (o.geometry && !shared(o.geometry)) o.geometry.dispose(); });
  function build(B) {
    if (root) { scene.remove(root); dispose(root); }
    L.clear(); root = new THREE.Group(); scene.add(root);
    bay = buildBay(root, { P, night, real: B });
    const keep = narrow() ? PHONE_NAMES : NAMES;
    for (const k of keep) { const p = bay.at[k]; if (!p) continue; const s = words(k, B); if (s) L.add(p, null, s, { cls: 'part3 f5bayn', data: { f5bay: k } }); }
  }
  function frame(now) {
    raf = 0; if (!on) return;
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now;
    const moving = !narrow() && !reduced();
    if (moving) { bay.carriers.forEach(c => { c.u = (c.u + dt * (c.path ? 0.05 : 0.02)) % 1; c.obj.position.copy((c.path || bay.rail).getPointAt(c.u)); });
      if (!drag) yaw *= 1 - Math.min(1, dt * 0.4); }
    const r = cv.getBoundingClientRect(); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); pose();
    if (snap(cv, scene, camera)) L.update(camera, r.width, r.height);
    if (moving || drag) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && on) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  cv.addEventListener('pointerdown', e => { if (narrow()) return; drag = { x: e.clientX, y: yaw }; cv.setPointerCapture(e.pointerId); kick(); });
  cv.addEventListener('pointermove', e => { if (drag) { yaw = clamp(drag.y + (e.clientX - drag.x) * 0.004, -0.6, 0.6); kick(); } });
  cv.addEventListener('pointerup', () => { drag = null; kick(); });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(kick) : null; if (ro) ro.observe(cv);
  return {
    el,
    /* a bay to draw: built again only when what it draws changed */
    set(B) { const k = JSON.stringify(B); if (k !== key) { key = k; build(B); } on = true; kick(); },
    stop() { on = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    remove() { this.stop(); if (ro) ro.disconnect(); L.clear(); if (root) dispose(root); el.remove(); }
  };
}
