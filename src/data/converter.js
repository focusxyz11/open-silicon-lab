/* The converter's figure of merit (#960): the energy an analog-to-digital converter spends on one conversion step (a
   "Walden figure of merit"; one sample of `bits` bits costs ADC_FOM · 2^bits joules). One home for the number both
   engines read: the analog lab's chain (src/engines/analog.js CONST.fom) and the event spec's harness
   (src/engines/spec.js FOM, its converter's energy). Kept apart from analog.js because that file belongs to the labs'
   views (scripts/smoke/owners.mjs), which a core engine may not import. Data only, imports nothing.

   A model guess, not a fact: a round value in the right range for low-power parts, chosen for the lab, no entry of
   src/data/facts.json behind it. Marked in src/data/fidelity.js ADC_GUESSES ('adc-fom'), with its range; a guess until
   a fact replaces it. */

export const ADC_FOM = 20e-15;   // joules per conversion step
