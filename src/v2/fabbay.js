/* The factory's bay in 3D, one scene for the island's factory (src/v2/map3d.js, inside the building that opens) and for
   the factory row's Exact level (src/v2/fab5/bay3d.js, #1219): the tools of the loop in two rows facing an aisle, the
   scanner the largest, joined to its coating track, in a bay lit yellow; the overhead track looping over the aisle past
   every load port, the carriers riding it. Its layout is one (src/engines/fabbay.js TOOLS, RAIL, CARRIERS); how it is
   drawn depends on who asks:
     island   the diorama: each tool drawn as what it does (a wet bench, cluster tools, the scanner, an implanter, a
              plater and polisher), in the island's own measures (ISLAND); the line's machines replace them once the
              factory first opens (map3d.js DRESS)
     exact    the same layout at real proportions, in metres, from fabbay.js bayOf: what a fact sizes is drawn at that
              size (the sealed carrier, Minimal Fab's tools, the building's four levels); what no source sizes is a plain
              block with dashed edges, its name marked ~ (the scanner, the other tools, the bay, the track's height)
   Words are never drawn into the scene: it gives back points to hang HTML names on (at).
   buildBay(IN, o) -> { tools: { id: group }, rail (a closed curve), carriers: [{ obj, u, path? }], at: { key: Object3D } }
   o: { P, night, pulses, spinning (the island's lists of what glows and turns), real: bayOf(way) or null } */
import { THREE, mat, metal, glow, glass, box, cyl, group, flat } from './kit3d.js';
import { TOOLS, RAIL, CARRIERS, ISLAND, MARKED } from '../engines/fabbay.js';

export function buildBay(IN, o) { return o.real ? exactBay(IN, o) : islandBay(IN, o); }

/* ---- the island's bay (moved here from map3d.js unchanged, 9 December 2026) ---- */
function islandBay(IN, { P, night, pulses = [], spinning = [] }) {
  const shell = mat(night ? 0xc3cad4 : 0xf4f4f1, { roughness: 0.45 }), panel = mat(night ? 0x8d97a5 : 0xd9dbd8, { roughness: 0.55 }), dark = glass(P.dark, { opacity: 0.8 });
  const steel = metal(night ? 0x8a929e : 0xb9c0c8), run = glow(P.good, 0.9);
  const S = ISLAND.slot, R = ISLAND.row, tools = {};
  box(IN, S * 2.875, 0.02, 2.4, mat(night ? 0x232a33 : 0xb3b9bf, { roughness: 0.4 }), 0, 0.12, 0, 0.01, { cast: false });
  const tool = (id, x, side) => {
    const tg = group(IN, x, 0.12, side * R, side < 0 ? 0 : Math.PI);
    /* the front of every tool faces the aisle: a load port where carriers set down, and a light that says it runs */
    box(tg, 1.6, 0.9, 0.7, panel, -1.9, 0, 2.3, 0.06); box(tg, 0.5, 0.06, 0.5, steel, -1.9, 0.9, 2.3, 0.02, { cast: false });
    pulses.push(box(tg, 1.2, 0.08, 0.05, run, -1.9, 0.6, 2.67, 0.01, { cast: false }));
    if (id === 'clean') {
      /* a wet bench: a long cabinet under a glass hood, three wafers spinning in their bowls */
      box(tg, 6.2, 2.1, 2.4, shell, 0.4, 0, 0, 0.1); box(tg, 6, 0.8, 2.2, glass(P.glass, { opacity: 0.3 }), 0.4, 2.1, 0, 0.05);
      [-1.6, 0.4, 2.4].forEach(bx => { cyl(tg, 0.62, 0.62, 0.14, steel, bx, 2.1, 0.1, 24); spinning.push(cyl(tg, 0.5, 0.5, 0.05, glow(0x8cc8ff, night ? 0.8 : 0.35), bx, 2.25, 0.1, 24)); });
      box(tg, 6.2, 0.35, 0.08, dark, 0.4, 1.2, 1.22, 0.02, { cast: false });
    } else if (id === 'deposit' || id === 'etch') {
      /* a cluster tool: a robot in a six-sided hub hands each wafer to the chambers around it; deposition glows
         warm with heat, etch violet with plasma */
      const c = id === 'etch' ? 0xb48cff : 0xffab5c;
      cyl(tg, 1.35, 1.35, 1.5, shell, 0, 0, 0, 6); cyl(tg, 1.4, 1.4, 0.12, panel, 0, 1.5, 0, 6);
      [[-2.2, -0.4], [0, -2.3], [2.2, -0.4]].forEach(([cx, cz]) => { cyl(tg, 0.95, 0.95, 2, shell, cx, 0, cz, 20); pulses.push(cyl(tg, 0.5, 0.5, 0.06, glow(c, night ? 1.4 : 0.8), cx, 2, cz, 20)); box(tg, 0.4, 0.5, 0.4, panel, cx * 0.55, 0.5, cz * 0.55, 0.04); });
      box(tg, 2, 1.7, 1, shell, 0, 0, 1.7, 0.08);
    } else if (id === 'print') {
      /* lithography: the scanner, the largest tool in the room, joined to its coating track; the bay is lit
         yellow, because the coating it prints into is changed by ordinary light */
      flat(IN, [[x - 4.6, side * R - 2.6], [x + 4.6, side * R - 2.6], [x + 4.6, side * R + 2.8], [x - 4.6, side * R + 2.8]], mat(night ? 0x4a4126 : 0xeee0a8, { roughness: 0.5, emissive: night ? 0x3a3014 : 0, emissiveIntensity: 0.6 }), 0.15);
      box(tg, 4.6, 3.3, 3.2, shell, 1.2, 0, -0.2, 0.15); box(tg, 4.62, 0.5, 3.22, panel, 1.2, 2.5, -0.2, 0.05, { cast: false });
      box(tg, 0.08, 1.5, 2, dark, 3.52, 0.8, -0.2, 0.02, { cast: false });
      box(tg, 2.4, 2.2, 3, panel, -2.5, 0, -0.2, 0.1); box(tg, 2.2, 0.3, 0.06, dark, -2.5, 1.5, 1.32, 0.02, { cast: false });
      pulses.push(box(tg, 8, 0.12, 0.3, glow(0xffd25a, night ? 1.3 : 0.7), 0, 5.6, 0, 0.02, { cast: false }));
    } else if (id === 'implant') {
      /* an ion implanter: a source, a magnet that bends the beam to pick one kind of atom, a long beamline, and the
         end station where the wafer waits */
      box(tg, 1.8, 2.4, 2, shell, -2.6, 0, -0.2, 0.1);
      const bl = cyl(tg, 0.32, 0.32, 3.8, steel, 0, 1.2, -0.2, 16); bl.rotation.z = Math.PI / 2; bl.position.set(0.1, 1.55, -0.2);
      box(tg, 1.1, 1.6, 1.6, mat(night ? 0x5d6878 : 0x7f8a99, { roughness: 0.4 }), -0.9, 0.7, -0.2, 0.08);
      const beam = box(tg, 3.6, 0.06, 0.06, glow(0x7fc4ff, night ? 1.6 : 1), 0.1, 1.52, 0.18, 0.01, { cast: false }); pulses.push(beam);
      box(tg, 2, 2.6, 2.2, shell, 2.6, 0, -0.2, 0.1); box(tg, 0.06, 1.2, 1.6, dark, 3.62, 0.8, -0.2, 0.02, { cast: false });
    } else if (id === 'wires') {
      /* copper: plating tanks fill the trenches, then a polisher grinds the wafer flat on a turning platen */
      box(tg, 3.4, 1.3, 2.8, shell, -1.4, 0, -0.2, 0.1);
      spinning.push(cyl(tg, 1.15, 1.15, 0.12, metal(night ? 0x77808c : 0xa7aeb6, { roughness: 0.25 }), -1.4, 1.3, -0.2, 32));
      const arm = box(tg, 0.2, 0.2, 1.6, steel, -0.3, 1.9, -0.2, 0.04); arm.rotation.y = 0.5; cyl(tg, 0.12, 0.12, 0.5, steel, 0.2, 1.4, -0.2, 8);
      [1.6, 2.9].forEach(bx => { box(tg, 1.1, 1.6, 2.2, shell, bx, 0, -0.2, 0.08); box(tg, 0.9, 0.06, 1.9, metal(0xb87333, { roughness: 0.3 }), bx, 1.6, -0.2, 0.02, { cast: false }); });
    }
    tools[id] = tg;
  };
  TOOLS.forEach(([id, slot, side]) => tool(id, slot * S, side));
  /* the overhead rail: one loop over the aisle, past every tool's load port, and the carriers riding it */
  const rail = railOf(S, ISLAND.port, ISLAND.rail);
  IN.add(new THREE.Mesh(new THREE.TubeGeometry(rail, 120, 0.08, 6, true), steel));
  for (let i = 0; i < 8; i++) { const p = rail.getPointAt(i / 8); box(IN, 0.08, 0.8, 0.08, steel, p.x, ISLAND.rail, p.z, 0.01, { cast: false }); }
  const carriers = [];
  for (let i = 0; i < CARRIERS; i++) {
    const c = new THREE.Group(); box(c, 0.8, 0.45, 0.6, shell, 0, -0.5, 0, 0.06); box(c, 0.05, 0.4, 0.05, steel, 0, -0.1, 0, 0.01, { cast: false });
    box(c, 0.6, 0.55, 0.5, glass(night ? 0x7fa6d6 : 0x9ab7cf, { opacity: 0.75 }), 0, -1.1, 0, 0.08); IN.add(c); c.position.copy(rail.getPointAt(i / CARRIERS)); carriers.push({ obj: c, u: i / CARRIERS });
  }
  return { tools, rail, carriers, at: {} };
}
/* the track's loop: slots along at s apart, its line over the load ports at ±z, at height y */
const railOf = (s, z, y) => new THREE.CatmullRomCurve3(RAIL.map(([a, b]) => new THREE.Vector3(a * s, y, b * z)), true, 'catmullrom', 0.2);

/* ---- Exact's bay: the same layout at real proportions, metres ---- */
function exactBay(IN, { P, night, real: B }) {
  const S = MARKED.slot.m, R = MARKED.row.m, H = B.level, Y = MARKED.rail.m;
  const at = {}, tools = {}, carriers = [];
  const point = (parent, x, y, z) => { const p = new THREE.Object3D(); p.position.set(x, y, z); parent.add(p); return p; };
  /* a plain block: no source sizes it, so it is a box and nothing more, with dashed edges (its name says ~) */
  const plainM = mat(night ? 0x8d97a5 : 0xf1f2f0, { roughness: 0.7 }), edgeM = new THREE.LineDashedMaterial({ color: night ? 0xc9d1dc : 0x2f3a4a, dashSize: 0.35, gapSize: 0.22 });
  const plain = (parent, [w, h, d], x, y, z, m = plainM) => { const b = box(parent, w, h, d, m, x, y, z, 0);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), edgeM); e.computeLineDistances(); e.position.copy(b.position); parent.add(e); return b; };
  const shell = mat(night ? 0xc3cad4 : 0xf4f4f1, { roughness: 0.45 }), steel = metal(night ? 0x8a929e : 0xb9c0c8);
  const halfL = S * 1.5 + MARKED.scanner.m[0] / 3, halfW = R + MARKED.tool.m[2];
  /* the building's four levels, the height shared evenly (marked): the utility level and the clean subfab under the
     clean room's raised floor, the fan deck over its ceiling of filters. Slabs, cut open on the near side */
  const slabM = mat(night ? 0x343c4c : 0x9aa3ad, { roughness: 0.8 }), floorM = mat(night ? 0x2b323d : 0xb9c0c7, { roughness: 0.45 });
  const levelM = mat(night ? 0x1d2430 : 0xc4cbd2, { roughness: 0.9, transparent: true, opacity: 0.55 });
  [-2, -1].forEach(k => box(IN, halfL * 2, 0.3, halfW * 2, slabM, 0, k * H - 0.3, 0, 0));
  box(IN, halfL * 2, 0.12, halfW * 2, floorM, 0, -0.12, 0, 0, { cast: false });
  /* the far wall, cut through: the four levels read as bands */
  box(IN, halfL * 2, H * 4, 0.25, levelM, 0, -2 * H, -halfW - 0.13, 0, { cast: false });
  box(IN, 0.25, H * 4, halfW * 2, levelM, halfL + 0.13, -2 * H, 0, 0, { cast: false });
  [-2, -1, 0, 1, 2].forEach(k => box(IN, halfL * 2 + 0.5, 0.18, 0.5, slabM, 0, k * H - 0.09, -halfW - 0.1, 0, { cast: false }));
  /* the ceiling of filters, clean air falling from it (a grid marked ~: their size is in no source), and the fan
     deck over it, an outline */
  const grid = [], gx = Math.round(halfL * 2 / MARKED.filter.m), gz = Math.round(halfW * 2 / MARKED.filter.m);
  /* (over the far half only: the near half cut away, so the bay is seen) */
  for (let i = 0; i <= gx; i++) { const x = -halfL + i * halfL * 2 / gx; grid.push(x, H, -halfW, x, H, 0); }
  for (let j = 0; j <= gz / 2; j++) { const z = -halfW + j * halfW * 2 / gz; grid.push(-halfL, H, z, halfL, H, z); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(grid, 3));
  IN.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: night ? 0x6f86b6 : 0x9aa6b8, transparent: true, opacity: 0.5 })));
  const deck = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(halfL * 2, H, halfW * 2)), new THREE.LineBasicMaterial({ color: night ? 0x55657c : 0xb5bcc4 }));
  deck.position.set(0, H * 1.5, 0); IN.add(deck);
  ['utility', 'subfab', 'clean', 'deck'].forEach((k, i) => { at['level.' + k] = point(IN, -halfL, (i - 2) * H + H / 2, halfW); });
  /* the building's height, sourced, along its near corner */
  box(IN, 0.08, H * 4, 0.08, mat(night ? 0xc9d1dc : 0x5d6b7e), -halfL - 0.6, -2 * H, halfW + 0.6, 0, { cast: false });
  at.height = point(IN, -halfL - 0.6, 2 * H, halfW + 0.6);
  at.ceiling = point(IN, halfL * 0.45, H, -halfW * 0.5);
  /* the aisle */
  box(IN, S * 3, 0.02, (R - MARKED.tool.m[2] / 2 - MARKED.port.m[2]) * 2, mat(night ? 0x232a33 : 0xb3b9bf, { roughness: 0.4 }), 0, 0, 0, 0, { cast: false });
  /* the tools, each a plain block: the scanner the largest, its track joined to it; every front faces the aisle with
     its load port */
  const [pw, ph, pd] = MARKED.port.m, portZ = R - MARKED.tool.m[2] / 2 - pd / 2;
  for (const T of B.tools) {
    const x = T.slot * S, tg = group(IN, x, 0, T.row * R, T.row < 0 ? 0 : Math.PI);
    if (T.id === 'print') {
      const [sw, sh, sd] = MARKED.scanner.m, [kw, kh, kd] = MARKED.track.m, x0 = -(sw + kw) / 2;
      flat(IN, [[x - (sw + kw) / 2 - 1, T.row * R - sd], [x + (sw + kw) / 2 + 1, T.row * R - sd], [x + (sw + kw) / 2 + 1, T.row * (R - sd)], [x - (sw + kw) / 2 - 1, T.row * (R - sd)]],
        mat(night ? 0x4a4126 : 0xeee0a8, { roughness: 0.5, emissive: night ? 0x3a3014 : 0, emissiveIntensity: 0.6 }), 0.01);
      plain(tg, [kw, kh, kd], x0 + kw / 2, 0, 0); plain(tg, [sw, sh, sd], x0 + kw + sw / 2, 0, 0, mat(night ? 0xa9b2bf : 0xeef0f1, { roughness: 0.6 }));
      at.scanner = point(tg, x0 + kw + sw / 2, sh, 0); at.track = point(tg, x0 + kw / 2, kh, 0);
      plain(tg, [pw, ph, pd], x0 + kw / 2, 0, (sd + pd) / 2);
    } else {
      const [w, h, d] = MARKED.tool.m; plain(tg, [w, h, d], 0, 0, 0); plain(tg, [pw, ph, pd], -w / 4, 0, (d + pd) / 2);
      at['tool.' + T.id] = point(tg, 0, h, 0);
    }
    tools[T.id] = tg;
  }
  /* the transport: today's loop over the load ports, or Rapidus's free grid over the whole bay (a claim: dashed) */
  const rail = railOf(S, portZ, Y);
  if (B.transport === 'loop') {
    IN.add(new THREE.Mesh(new THREE.TubeGeometry(rail, 160, 0.06, 6, true), steel));
    for (let i = 0; i < 12; i++) { const p = rail.getPointAt(i / 12); box(IN, 0.05, H - Y, 0.05, steel, p.x, Y, p.z, 0, { cast: false }); }
    at.rail = point(IN, -S * 0.5, Y, -portZ);
  } else {
    const L = [], claimM = new THREE.LineDashedMaterial({ color: night ? 0x5aa9ff : 0x2f7de1, dashSize: 0.5, gapSize: 0.3 });
    for (let i = -3; i <= 3; i++) L.push(i * S / 2, Y, -portZ, i * S / 2, Y, portZ);
    for (let j = -2; j <= 2; j++) L.push(-S * 1.5, Y, j * portZ / 2, S * 1.5, Y, j * portZ / 2);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
    const ls = new THREE.LineSegments(lg, claimM); ls.computeLineDistances(); IN.add(ls);
    at.grid = point(IN, -S * 0.5, Y, -portZ);
  }
  /* the carriers: sealed boxes of wafers at their sourced size, hanging under the track (Rapidus's one-wafer pods are
     plain: no carrier is published) */
  const [cw, chh, cd] = B.carrier.m, cm = B.carrier.from === '~' ? plainM : shell;
  for (let i = 0; i < CARRIERS; i++) {
    const c = new THREE.Group();
    if (B.carrier.from === '~') plain(c, [cw, chh, cd], 0, -0.9, 0); else box(c, cw, chh, cd, cm, 0, -0.9, 0, 0.03);
    box(c, 0.03, 0.9 - chh, 0.03, steel, 0, -0.9 + chh, 0, 0, { cast: false });
    if (B.carrier.from !== '~') box(c, cw * 0.92, chh * 0.8, 0.01, glass(night ? 0x7fa6d6 : 0x9ab7cf, { opacity: 0.8 }), 0, -0.9 + chh * 0.1, cd / 2, 0, { cast: false });
    IN.add(c);
    const path = B.transport === 'loop' ? null : gridPath(i, S, portZ, Y);
    const u = i / CARRIERS; c.position.copy((path || rail).getPointAt(u)); carriers.push({ obj: c, u, path });
    if (!i) at.carrier = point(c, 0, -0.9 + chh, 0);
  }
  /* a person in the aisle beside the scanner, for scale (marked: no fact of the lab gives a person's height) */
  const [mw, mh] = B.person.m, man = group(IN, S * 0.55, 0, 0.4), skin = mat(night ? 0x7d8796 : 0x5d6b7e, { roughness: 0.8 });
  cyl(man, mw * 0.32, mw * 0.36, mh * 0.82, skin, 0, 0, 0, 12); const head = new THREE.Mesh(new THREE.SphereGeometry(mh * 0.075, 12, 10), skin); head.position.set(0, mh * 0.91, 0); head.castShadow = true; man.add(head);
  at.person = point(man, 0, mh, 0);
  /* Minimal Fab: its row of small tools at their sourced size, on an ordinary floor in front of the bay (no clean room),
     each wafer in its own sealed shuttle (plain: the shuttle's size is in no source) */
  if (B.minimal) {
    const [tw, th, td] = B.minimal.tool.m, n = B.minimal.n, mf = group(IN, -S, 0, halfW + 3, -Math.PI / 2), ordinary = mat(night ? 0x3a3631 : 0xd9cfbf, { roughness: 0.85 });
    box(mf, td * 4, 0.05, tw * (n + 2), ordinary, 0, -0.05, -tw * n / 2, 0, { cast: false });
    for (let i = 0; i < n; i++) { const z = -i * tw - tw / 2;
      box(mf, td, th, tw * 0.96, shell, 0, 0, z, 0.02); box(mf, 0.01, th * 0.18, tw * 0.6, glass(P.dark, { opacity: 0.85 }), td / 2, th * 0.62, z, 0, { cast: false });
      if (i % 3 === 0) plain(mf, B.minimal.shuttle.m, 0, th, z); }
    at.minimal = point(mf, 0, th, -tw * n / 2);
  }
  return { tools, rail, carriers, at };
}
/* a pod's way on Rapidus's grid: along one line of the grid, then across, and back (a claim: the free routes are not
   published, so each pod keeps to a rectangle of the grid) */
function gridPath(i, S, z, y) {
  const x0 = ((i % 3) - 1) * S / 2 - S / 4, x1 = x0 + S / 2, z0 = i % 2 ? -z : -z / 2, z1 = i % 2 ? z / 2 : z;
  return new THREE.CatmullRomCurve3([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => new THREE.Vector3(a, y, b)), true, 'catmullrom', 0.01);
}
