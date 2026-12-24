// Helpers for the third pass over chapters 1 to 21.
export * from './lib.js';
import { order, pick, some, up } from './lib.js';

const ASKS = ['Put the lines of this argument in order.', 'Put these lines into an order that makes a valid proof.', 'Arrange the lines into a proof of the claim.'];
/** A proof to put together. parts: [line, indexes of the lines it must follow]. */
export const arrange = (r, claim, parts, steps, x = {}) => order(pick(r, ASKS), claim, parts.map((p) => p[0]), steps, { needs: parts.map((p) => p[1]), ...x });
/** 1st, 2nd, 3rd, 4th. */
export const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
/** A coefficient that is left out when it is 1. */
export const co = (n) => (n === 1 ? '' : `${n}`);
/** "+ 5" or "− 5", for the middle of a sentence. */
export const plus = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
/** The same inside TeX. */
export const tplus = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
export const big = (x) => Math.round(x).toLocaleString('en-GB');
export const sup = (n) => [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d] ?? '⁻').join('');
export const floorLg = (n) => 31 - Math.clz32(n);
export const ceilLg = (n) => (n < 2 ? 0 : 32 - Math.clz32(n - 1));
/** "4, 7 and 9". */
export const listed = (a) => (a.length < 2 ? `${a[0]}` : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export const sorted = (r, n, lo, hi) => up(some(r, n, lo, hi));
/** Four named options, P to S, with one of them right. */
export const NAMES = ['P', 'Q', 'R', 'S'];
/** Swaps two places of a copy. */
export const swap = (a, i, j) => { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; };
