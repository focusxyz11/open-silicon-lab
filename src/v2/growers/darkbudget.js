/* What the lab darkbudget grows on the island (src/data/labs/darkbudget.js), drawn by src/v2/map3d.js when its challenge is
   won: each growth's place beside its place on the island, at: [x, z, y], and its model, grow(g, island), built into its
   group g from the island's palette and lists (the palette P, the roofs A, night, and what pulses or spins) */
import { mat, metal, glow, box } from '../kit3d.js';

export default {
  /* The dark silicon budget (#1160): a die on a plinth, a grid of sixteen blocks, three lit and the rest dark, and beside
     it the heat gauge filled most of the way to its limit; east of the switch the transistor lab grows, by the shore,
     clear of the grove's tree beside the serving hall */
  'dc-dark': { at: [32, -11.8], grow: (g, { P, night, pulses }) => {
    box(g, 4.6, 0.3, 4, mat(P.wall), 0, 0, 0, 0.1);
    box(g, 3.2, 0.24, 3.2, metal(P.dark, { roughness: 0.35 }), -0.5, 0.3, 0, 0.06);
    const lit = { 0: P.accent, 6: P.warm, 9: P.accent };
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const n = i * 4 + k, x = -1.6 + k * 0.74, z = -1.11 + i * 0.74;
      if (lit[n]) pulses.push(box(g, 0.62, 0.1, 0.62, glow(lit[n], night ? 1.3 : 0.75), x, 0.54, z, 0.02, { cast: false }));
      else box(g, 0.62, 0.07, 0.62, metal(P.slate, { roughness: 0.55 }), x, 0.54, z, 0.02); }
    /* the gauge: a post, its column of heat up to just under the limit's mark */
    box(g, 0.44, 2.4, 0.44, mat(P.white), 1.75, 0.3, 0.9, 0.06);
    pulses.push(box(g, 0.16, 1.5, 0.06, glow(P.warm, night ? 1.3 : 0.7), 1.75, 0.55, 1.13, 0.02, { cast: false }));
    box(g, 0.5, 0.07, 0.08, glow(P.bad, 1), 1.75, 2.3, 1.13, 0.01, { cast: false });
  } }
};
