/* What the lab sensor grows on the island (src/data/labs/sensor.js), drawn by src/v2/map3d.js when its challenge is won:
   its place on the phones' island, at: [x, z], and its model, grow(g, island), built into its group g from the island's
   palette (P), night and what pulses */
import { mat, metal, glow, box, cyl } from '../kit3d.js';

export default {
  /* think before the data moves (src/v2/labs/sensor.js): a camera on a post, its lens lit, a thin line to a small
     processor block that stays dark, asleep, until the camera wakes it */
  'phone-sensor': { at: [-6, 20], grow: (g, { P, night, pulses }) => {
    box(g, 4.2, 0.3, 2.4, mat(P.wall), 0, 0, 0, 0.1);
    box(g, 0.3, 1.4, 0.3, metal(P.slate), -1.3, 0.3, 0, 0.04);
    box(g, 1.1, 0.8, 0.8, mat(P.white), -1.3, 1.7, 0, 0.12);
    const lens = cyl(g, 0.26, 0.26, 0.14, glow(P.accent, night ? 1.4 : 0.8), -1.3, 2.1, 0.42, 20, { cast: false });
    lens.rotation.x = Math.PI / 2; pulses.push(lens);
    box(g, 2.2, 0.06, 0.08, glow(P.good, night ? 0.9 : 0.5), 0.2, 0.34, 0, 0.01, { cast: false });
    box(g, 1, 0.6, 1, metal(P.dark), 1.5, 0.3, 0, 0.06);
  } }
};
