// Widens levels that had only a few arguments or a single proof: each draw takes an old one or one of the new ones, all equally likely.
import { pick, sample, shuffle } from '../kit.js';
import { neat, proof } from './tools.js';
import { beside } from './because.js';
import A from './wide-a.js';
import B from './wide-b.js';
import PROOFS from './wide-p.js';

/** How many different arguments or proofs the level had before. */
const HAD = { 'when-bells-appear#1': 4, 'visits-and-returns#3': 4, 'settling-or-not#2': 4, 'count-or-wait#4': 4, 'coming-home#2': 4, 'optional-stopping#1': 4, 'close-for-good#4': 4, 'best-exponential-bound#4': 4, 'moved-probability#3': 4, 'known-and-unknown#2': 4, 'fingerprints#3': 4, 'how-it-converges#4': 4, 'reflection#2': 4, 'gathering-masses#1': 3, 'chain-steps#0': 4, 'uniform-variables#0': 4, 'lln-rate#1': 4, 'poisson-process#0': 5, 'near-full-load#4': 4, 'beat-a-fair-game#3': 5, 'the-extra-term#3': 4, 'bridge-ito#1': 5, 'bias-that-pays#4': 5, 'worth-of-a-prior#3': 4, 'evidence-against-chance#4': 5, 'evidence-against-chance#1': 4, 'shared-information#3': 4, 'training-as-climbing#3': 4, 'walks-that-sample#3': 4, 'what-you-can-tell#3': 5, 'sizes-and-limits#0': 4, 'where-area-escapes#3': 6, 'limit-swap#0': 5, 'conditions-with-care#3': 6, 'count-it-twice#3': 5, 'matrices-at-work#4': 5 };
const FLAWS = Object.fromEntries([...new Set([...Object.keys(A), ...Object.keys(B)])].map((k) => [k, { ...A[k], ...B[k] }]));

const argument = (name, v, r) => {
  // A reason of several sentences is often shown by its first one alone, so its length says nothing; the solution has all of it.
  const ok = v.bad < 0, first = ok ? null : v.why.match(/^.*?\.(?= )/)?.[0] ?? v.why, [why, ...wrong] = ok ? [null, ...sample(r, v.not, 3)] : beside(r, r() < 0.4 ? [v.why, first] : [first, v.why], [v.not]), because = shuffle(r, ok ? wrong : [why, ...wrong]);
  return { kind: 'flaw', ask: 'Find the first line that does not follow, or say the argument is sound.', ...(v.show ? { show: v.show } : {}), claim: v.claim, lines: v.lines, bad: v.bad, because, right: ok ? -1 : because.indexOf(why), steps: ok ? ['Every line follows from the ones before it.', ...v.steps] : [`Line ${v.bad + 1} is the first to fail.`, v.why, v.fix], data: { ...v.d, wide: name } };
};
const ordered = (name, v) => proof(v.claim, v.lines, v.steps, { needs: v.uses.split('|').map((x) => (x.trim() === '-' ? [] : x.trim().split(' ').map((n) => n - 1))), data: { ...v.d, wide: name } });
const one = (list, make) => { const all = Object.entries(list); return neat((r) => { const [name, draw] = pick(r, all), v = draw(r); return v && make(name, v, r); }); };

/** The maker of a level, widened if there is something to widen it with. key: skill#position */
export const widen = (key, make) => {
  const list = FLAWS[key] ?? PROOFS[key]; if (!list) return make;
  const more = one(list, FLAWS[key] ? argument : ordered), n = Object.keys(list).length, share = n / (n + (HAD[key] ?? 1));
  return (r) => (r() < share ? more(r) : make(r));
};
export const WIDENED = [...Object.keys(FLAWS), ...Object.keys(PROOFS)];
