// What each line of a proof needs, by proof id: for line i the lines above it that must stand before it, counted from 0.
// A proof that is not here, and gives no needs itself, works in one order only.
export const NEEDS = {
  // Chapter 1
  bezout: [[], [0], [1], [0, 2], [0]], 'euclid-lemma': [[], [0], [0], [1, 2]], 'coin-symmetry': [[], [0], [1], [1], [2, 3]], 'coin-largest': [[], [0], [1], [2], [3]],
  'coprime-power': [[], [0], [0], [1, 2]], 'ultra-equal': [[], [0], [0], [1, 2]], 'legendre-count': [[], [], [0, 1], [2]], kummer: [[], [0], [], [1, 2], [3]], sylvester: [[], [0], [0], [1, 2]],
  'order-divides': [[], [0], [0], [1, 2], [3]], 'lift-p': [[], [], [0, 1], [2], [3]],
  // Chapter 2
  'reduce-exponent': [[], [0], [], [1, 2]], wilson: [[], [], [1], [0, 2], [3]], 'wilson-converse': [[], [0], [0], [1, 2]], 'phi-product': [[], [0], [], [1, 2]],
  'lambda-lcm': [[], [0], [], [2], [1, 3]], 'same-power': [[], [0], [0], [1, 2]], 'roots-multiply': [[], [], [0, 1], [2]], chevalley: [[], [0], [], [2], [1, 3]],
  'closed-form': [[], [0], [], [1, 2]], 'repair-root': [[], [0], [], [1, 2]],
  // Chapter 3
  'odd-count': [[], [0], [], [1, 2], [3]], 'divisor-product': [[], [0], [], [1, 2], [3]], 'liouville-sum': [[], [], [1], [0, 2]], 'moebius-sum': [[], [], [1], [1], [0, 2, 3]],
  'inverse-multiplicative': [[], [0], [0], [1, 2], [3]], 'inverse-exists': [[], [], [1], [2]], 'divisor-average': [[], [0], [0], [1, 2], [0, 3]], hyperbola: [[], [0], [0], [2], [1, 3]],
  // Chapter 4
  'divisors-of-square': [[], [0], [1], []], 'jacobi-minus-one': [[], [0], [1], [1]], 'solovay-squarefree': [[], [0], [0], [0, 1, 2]], 'twisted-sum': [[], [0], [0, 1], []],
  conic: [[], [0], [1], [], [2, 3]], 'quartic-two': [[], [0], [0], [1, 2], [3]],
};
