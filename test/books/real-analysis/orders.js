// The orders of some proofs, worked out by hand from what each line uses, not from the needs written in the book.
// [skill, number of the proof in it, what it proves, every order that is a proof]
/** 1, 2, 3 in this order and 4, 5 in this order, mixed in any way. */
const three_two = '12345 12435 12453 14235 14253 14523 41235 41253 41523 45123';
export const ORDERS = [
  ['derivative-proofs', 3, 'the derivative of the inverse matrix', '12345 12435 21345 21435 24135'],
  ['mean-value-proofs', 1, 'the mean value inequality', '123456 123546 125346'],
  ['taylor-proofs', 1, 'Taylor of order 2', '12345'],
  ['smooth-inverse-proofs', 1, 'the derivative of an inverse map', '1234 1324'],
  ['uniqueness-of-measures-proofs', 1, 'a class that grows to a sigma-algebra', '12345'],
  ['measurable-functions-proofs', 3, 'a continuous function of a measurable one', '12345'],
  ['fatou-and-chebyshev-proofs', 2, 'Chebyshev', '12345 12435 14235'],
  ['vitali-convergence-proof', 1, 'Vitali', '12345 12435'],
  ['product-hard-proofs', 1, 'Minkowski for integrals', '12345'],
  ['nearest-point-proofs', 2, 'the nearest point by angles', three_two],
  ['orthonormal-basis-proofs', 2, 'a complete system is a basis', '12345 12354 12534 15234 51234'],
  ['sturm-liouville-proofs', 1, 'orthogonal eigenfunctions', three_two],
];
