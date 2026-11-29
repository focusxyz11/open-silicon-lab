/* What the lab latch grows on the island (src/data/labs/latch.js), drawn by src/v2/map3d.js when its challenge is won:
   its place beside the Lab, at: [x, z], and its model, grow(g, island), built into its group g from the island's palette
   (P), night and what pulses */
import { mat, glow, box } from '../kit3d.js';

export default {
  /* two gates that remember (src/v2/labs/latch.js): two gate blocks on a plinth, joined by two crossing bars (the loop),
     and the lamp it keeps lit */
  'way-latch': { at: [-20, -6], grow: (g, { P, night, pulses }) => {
    box(g, 4.4, 0.3, 3, mat(P.wall), 0, 0, 0, 0.1);
    box(g, 1.2, 1, 1, mat(P.white), -1.1, 0.3, -0.75, 0.12);
    box(g, 1.2, 1, 1, mat(P.white), -1.1, 0.3, 0.75, 0.12);
    const a = box(g, 0.16, 0.12, 1.9, glow(P.warm, night ? 1.3 : 0.7), 0.1, 1.05, 0, 0.02, { cast: false });
    a.rotation.y = 0.45; pulses.push(a);
    const b = box(g, 0.16, 0.12, 1.9, glow(P.accent, night ? 1 : 0.5), 0.1, 1.05, 0, 0.02, { cast: false });
    b.rotation.y = -0.45;
    box(g, 0.9, 0.5, 0.9, mat(P.wall), 1.5, 0.3, -0.75, 0.1);
    pulses.push(box(g, 0.6, 0.5, 0.6, glow(P.warm, night ? 1.5 : 0.9), 1.5, 0.8, -0.75, 0.08, { cast: false }));
  } }
};
