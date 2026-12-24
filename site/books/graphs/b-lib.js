// What chapters 22 to 42 share: statements checked on the picture shown, proofs in order, and proofs with one broken line.
import { judge, lettered, mark, oneOf, proof, PUT, thin } from '../algorithms/b-lib.js';
import { choices, pick, sample, show, shuffle } from './lib.js';
export * from './lib.js';
export { judge, lettered, mark, oneOf, proof, PUT, thin };

export const FIRST = 'Each line should follow from the claim’s setting and the lines before it. Find the first that does not, or say that the proof is sound.';
/**
 * A proof with at most one broken line. lines is the sound proof. breaks are { at, line, why, then }: line replaces line `at`, then replaces
 * later lines ({ index: text }) where they have to change with it, and why is the reason. The two wrong reasons are the whys of other breaks.
 * The steps say what was wrong and end with `last`.
 */
export function broken(r, claim, lines, breaks, last, G, { sound = 0.2, ask = FIRST, ...more } = {}) {
  const b = r() < sound ? null : pick(r, breaks), out = lines.map((l, i) => (b ? (i === b.at ? b.line : b.then?.[i] ?? l) : l)), rest = [...new Set(breaks.filter((x) => x !== b).map((x) => x.why))].filter((w) => w !== b?.why);
  if (rest.length < (b ? 2 : 3)) return null; const because = shuffle(r, b ? [b.why, ...sample(r, rest, 2)] : sample(r, rest, 3));
  return { kind: 'flaw', ask, claim, lines: out, bad: b ? b.at : -1, because, right: b ? because.indexOf(b.why) : -1, steps: [b ? `Line ${b.at + 1} fails: ${b.why[0].toLowerCase()}${b.why.slice(1)}` : 'Every line follows, so the proof is sound.', ...(b ? [`What belongs there: ${lines[b.at]}`] : []), ...[last].flat()], ...show(G), ...more, data: { ...(more.data ?? {}), lines: out.map(() => null) } };
}
/** One right option among wrong ones, with a picture. */
export const one = (r, ask, right, wrongs, steps, G, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...show(G), ...more }; };
/** "Which statement is true / false here?" on a picture: facts are [text, does it hold]. */
export const said = (r, lead, facts, steps, G, more = {}, flip) => judge(r, (w) => `${lead} Which statement is ${w}?`, facts, steps, { ...show(G), ...more }, flip);
/** Tap the ones that hold. The table takes the place of a picture, so say the object in words. facts are [text, does it hold, why]. */
export const ticks = (r, lead, facts, last, more = {}) => mark(r, `${lead} Which statements hold? Type their letters.`, facts, last, { hint: 'letters in order, without spaces', ...more });
/** A chapter file is [number, title, ...skills]. */
export const sk = (id, name, lesson, ...rungs) => ({ id, name, lesson: String(lesson), rungs });
export const yes = (b) => (b ? 'yes' : 'no');
export const braces = (a) => `{${a.join(', ')}}`;
