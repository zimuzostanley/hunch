// What the files of further arguments and proofs use.
export { choose } from '../kit.js';
export { Q, T, val, mul, sub, div, add, tidy, range, co, Phi } from './tools.js';
/** A factor in front of a letter: 1 is left out. */
export const sg = (k) => (k === 1 ? '' : k);
