// Which line of an `order` problem rests on which. Every order rung of the book is listed, so that each has been thought
// about: 1 means that only the order given is a proof, because each line uses the one before it. Otherwise there is, for
// each line, the list of the lines it must follow. A rung with several kinds of claim picks by the claim: [pattern, needs].
// When you change the lines of a proof, look at its entry here.
const SPLIT = [[], [0], [0], [2], [1, 3]], TWO = [[], [0], [1], [1], [2, 3]], LATE = [[], [0], [1], [0], [2, 3]];

export default {
  'sum-derivation': { 1400: 1 },
  'function-tests': { 1300: 1 }, 'inverse-reasoning': { 1300: 1 },
  'faces-of-e': { 1950: [[], [0], [1], [0], [2, 3]] },
  hyperbolic: { 1650: 1 },
  'circle-measure': { 1300: 1 }, 'angles-that-add': { 1450: 1 },
  'limit-meaning': { 1300: 1 },
  'epsilon-proofs': { 1450: 1 }, 'limit-law-proofs': { 1600: [[/^If \$f\(x\)/, [[], [0], [1], [], [2, 3]]], [/./, 1]] },
  'squeeze-argument': { 1600: 1 },
  'ivt-proofs': { 1600: 1, 1900: 1 }, 'through-a-chain': { 1600: 1 },
  'far-out-proofs': { 1450: 1, 1550: 1 }, 'exponential-ends': { 1650: 1, 1900: 1 },
  'what-has-a-slope': { 1650: [[/^If \$g\$ is continuous/, [[], [0], [1], [], [2, 3]]], [/./, 1]] },
  'why-the-rules-hold': { 1200: 1, 1500: 1, 1600: 1, 1850: 1 },
  'inverse-slopes-proved': { 1400: 1, 1550: 1, 1700: [[], [0], [0], [2], [1, 3]] },
  'rates-with-a-twist': { 1600: 1 },
  'how-wrong-is-the-line': { 1900: 1 }, 'line-versus-line': { 1700: 1 },
  'mvt-arguments': { 1500: 1, 1650: [[], [0], [0], [2], [3]], 1900: 1, 2100: TWO },
  'why-the-tests-work': { 1400: 1, 1550: [[], [], [0, 1], [2]], 1650: 1 },
  'best-proportions': { 1700: 1 },
  'products-and-gaps': { 1600: 1 }, 'why-lhopital-works': { 1500: 1, 1800: TWO, 1950: LATE },
  'feeding-back': { 1800: 1 },
  'sums-that-trap': { 1700: SPLIT, 1850: [[], [0], [1], [0], [2, 3], [4]] },
  'ftc-proofs': { 1650: [[], [], [0, 1], [2], [3]], 1750: 1 },
  'choose-u': { 1600: 1, 1850: 1 },
  'parts-machines': { 1750: 1 }, 'fractions-by-insight': { 1900: 1 },
  'does-it-converge': { 1450: TWO, 1800: TWO }, 'tails-and-ends': { 1950: SPLIT },
  'moving-the-axis': { 1900: 1 }, 'lengths-and-chances': { 1750: 1 }, 'skin-of-a-ball': { 1600: 1 }, 'bands-of-skin': { 1800: [[], [0], [0], [1, 2], [3]] },
  'design-a-rule': { 1900: TWO },
  'rates-add-over-paths': { 1600: 1 }, 'limits-from-all-sides': { 1500: 1 },
  'where-it-heads': { 1480: 1, 1550: 1 }, 'limit-game': { 1550: TWO, 1650: 1, 1850: 1, 1950: 1 },
  'why-series-tests-work': { 1250: [[], [0], [0], [1, 2], [3]], 1400: [[], [0], [1], [], [2, 3]], 1550: 1, 1650: 1, 1850: 1 },
  'what-signs-save': { 1500: [[], [0], [0], [1, 2], [3]], 1650: 1 },
  'series-at-work': { 1700: 1, 1800: 1, 2300: LATE }, 'how-far-to-trust': { 1850: [[], [0], [0], [1], [1, 2, 3], [4]] },
  'gradient-geometry': { 1600: 1 }, 'best-on-a-curve': { 1650: [[], [0], [1], [2], [0], [3, 4]] },
  'polar-and-jacobian': { 1900: 1 },
  'skins-and-rims': { 1450: 1, 1650: 1 }, 'complex-loops': { 1650: [[], [0], [1], [0], [3], [2, 4]] },
  'one-start-one-curve': { 1700: 1, 2050: [[], [], [0, 1], [2], [3], [4]] },
  'factor-that-folds': { 1650: 1 }, 'phase-line': { 1850: [[], [0], [1], [2], [3], [3]] },
  'what-linear-gives': { 1350: 1, 1600: 1 }, 'trace-decides': { 1450: 1 },
  induction: { 1450: [[], [], [1], [2], [3]] }, 'shapes-of-proof': { 1300: 1, 1500: 1 },
  'archimedes-nesting': { 1450: 1 }, 'what-sup-promises': { 1600: 1, 2000: [[], [0], [1], [1], [2, 3], [4]] },
  'rings-and-strips': { 1600: [[], [0], [1], [2], [3], [2]] }, 'fading-areas': { 1850: [[], [0], [0], [2], [1, 3]] }, 'hanging-by-its-weight': { 1900: 1 }, 'another-order': { 1750: [[], [0], [1], [1], [3]] }, 'the-extra-r': { 1750: 1 },
  'broken-everywhere': { 2000: 1 }, 'sweeping-a-region': { 2200: [[], [0], [1], [2], [2], [3, 4]] },
  'closing-in': { 1550: 1, 1850: 1 }, 'without-completeness': { 1550: 1, 1850: LATE, 1950: 1 },
};

/** Adds `needs` to an order problem that has more than one right order. */
export const withNeeds = (entry, q) => { if (q?.kind !== 'order' || !entry || entry === 1) return q; const n = entry[0][0] instanceof RegExp ? entry.find(([re]) => re.test(q.claim))[1] : entry; return n === 1 ? q : { ...q, needs: n }; };
