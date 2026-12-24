// Which wrong reasons stand beside the right one. They are chosen so that the right reason is the shortest, the middle one and the longest
// about equally often, as far as the reasons at hand allow it. So its length says nothing.
import { pick } from '../kit.js';

/** Roughly how wide a text is on the page: TeX commands and braces take little or no room. */
export const width = (s) => s.replace(/\\(?:operatorname|text|mathbf|mathcal|[dt]?frac|left|right)/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}\\]/g, '').length;
/** The two ways to measure disagree on few reasons, and there they are averaged. */
const length = (s) => width(s) + s.length;
/** Whether the right reason can count as the one at this place among the three: 0 the shortest, 2 the longest. */
const at = (right, two, place) => { const L = length(right), less = two.filter((w) => length(w) < L).length, same = two.filter((w) => length(w) === L).length; return less <= place && place <= less + same; };
const pairs = (xs) => xs.flatMap((a, i) => xs.slice(i + 1).map((b) => [a, b]));
/**
 * The right reason with two wrong ones. rights: ways to put the right one, best first. pools: lists of wrong ones, best first; a later list is
 * only used when the wanted place among the lengths can't be had from the earlier ones.
 */
export function beside(r, rights, pools) {
  const all = pools.map((p) => pairs([...new Set(p)].filter((w) => !rights.includes(w)))), u = r(), t = u < 0.42 ? 0 : u < 0.83 ? 1 : 2;
  // Some right reasons are longer than all others at hand and always come out longest, so that place is drawn less often. If the wanted place can't be had, the middle is the best one: it is the place that long and short reasons can both take.
  for (const place of [t, 1, 2 - t, 0, 2]) for (const p of all) for (const right of rights) {
    const fit = p.filter((two) => at(right, two, place));
    if (fit.length) return [right, ...pick(r, fit)];
  }
  return [rights[0], ...pools.flat().slice(0, 2)];
}
