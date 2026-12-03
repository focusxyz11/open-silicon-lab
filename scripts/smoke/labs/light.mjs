/* the labs section's check of the lab light (src/data/labs/light.js): its challenge played to its win on the labs'
   flat page, in Do mode (scripts/smoke/labs.mjs gives the page and the moves) */
export default async ({ fp, adr, inDo, playLab, problems, tag }) => {
  /* multiply as it travels: a guess first (where the light comes out), then a weight of a quarter, then the noise at its edge */
  await playLab('light', "CL('[data-lgt-guess=\"bottom\"]'); SET('#lgt-th', 60); SET('#lgt-n', 5)", 'Multiply as it travels');
  /* a table of weights in one pass (#827): the 4×4 raised to the most noise it bears (2.5°, the sixth step), then, at the
     same noise, the mesh made 8×8, where it stops being exact */
  await playLab('light-mesh', "SET('#lgt-mesh-n', 1); SET('#lgt-mesh-noise', 5); SET('#lgt-mesh-n', 2)", 'A table of weights in one pass of light');
};
