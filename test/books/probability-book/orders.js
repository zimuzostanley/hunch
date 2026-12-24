// Proofs to put in order: for each one, the lines that each line uses, written down here by reading the proof and not taken from the book.
// "- | 1 | 1 | 2 3" says: line 1 uses nothing, lines 2 and 3 use line 1, line 4 uses lines 2 and 3. A chain is a proof in which each line uses
// the one before; every chain is named here too, so that a new proof can't go in unread.
import assert from 'node:assert/strict';

/** level: { how its first line begins (in words): what each line uses } */
export const READ = {
  'three-rules#0': { 'No outcome is both': '- | 1 | - | 2 3' },
  'counting-proofs#0': { 'Take the': '- | 1 | 2 | 2 | 3 4' },
  'counting-proofs#2': { 'Count, in two ways': '- | 1 | 1 | 3 | 2 4' },
  'axiom-consequences#1': { 'Inclusion and exclusion': '- | 1 | 2 | 2', 'Keep': '- | 1 | 2 | 1 | 3 4', 'Let': '- | 1 | - | 2 3' },
  'forced-by-rules#3': { 'Make the list endless': '- | 1 | 2 | - | 3 4' },
  'conditional-arguments#0': { 'Every item comes': '- | 1 | 1 | 2 3', 'Disjoint means': '- | 1 | 1 2 | 1' },
  'bayes-derivations#0': { 'After the first clue': '- | 1 | - | 2 3' },
  'rare-events#1': { '': '- | 1 | 2 | 2 | 2 | 3 4 5' },
  'jensen-gap#2': { 'bends upward': '- | - | 1 2 | 3 | 4' },
  'mean-by-integral#1': { '': '- | 1 | 2 | 2 | 3 4' },
  'bell-geometry#3': { 'The curve is the same': '- | - | 2 | 3 | 1 4' },
  'dependence-on-sight#1': { 'In the triangle': '- | - | 2 | 1 3' },
  'covariance#0': { 'has mean': '- | - | 1 2 | 3 | 4' },
  'mgf#1': { 'for every value of': '- | 1 | 2 | 3 | - | 4 5' },
  'lln-rate#0': { 'Each reading has mean': '- | - | 2 | 1 3 | 4' },
  'delta-slutsky#0': { 'Since': '- | - | 1 2 | 2 | 3 4' },
  'how-it-converges#3': { 'By Markov’s inequality': '- | 1 | 1 2 | 3 | 3' },
  'where-it-settles#3': { 'Watch the count backwards': '- | 1 | 2 | 3 | 4 | 4 5' },
  'brownian#1': { 'To be above': '- | 1 | 2 | - | 3 4' },
  'price-of-a-wrong-model#1': { 'Turn the fraction over': '- | 1 | 1 | 2 3' },
  'integrals-from-levels#3': { 'is never negative': '- | 1 | - | 3 | 2 4' },
  'best-allowed-guess#4': { 'Let': '- | 1 | 2 | 1 | 3 4' },
  'sum-identities#1': { 'Count the ways': '- | 1 | 1 | 3 | 2 4' },
};
/** Proofs that are chains, by the first words of their first line; '*' if every proof of the level that is not listed above is one. */
export const CHAINS = 'three-rules#0 counting-proofs#0 axiom-consequences#1 conditional-arguments#0 bayes-derivations#0 indicator-algebra#1 average-of-function#1 mean-by-layers#0 inverse-transform#1 waits-that-age#3 bell-geometry#2 round-hill#2 best-guess#2 multiplied-noise#0 sorted-samples#3 split-the-total#2 below-a-line#1 coat-rack#1 spinning-average#3 best-exponential-bound#3 close-for-good#3 how-it-converges#0 limits-through-functions#1 count-or-wait#1 generators#1 where-it-settles#4 likelihood#0 bias-that-pays#3 information-kept#3 built-to-detect#3 price-of-a-wrong-model#4 hidden-groups#3 sizes-and-limits#3 integrals-from-levels#3 best-allowed-guess#2 best-allowed-guess#3 out-of-the-bracket#1'.split(' ');

/** Every order in which each line comes after the lines it uses. */
export const orders = (needs) => { const out = [], go = (o) => { if (o.length === needs.length) { out.push(o); return; } needs.forEach((u, i) => { if (!o.includes(i) && u.every((x) => o.includes(x))) go([...o, i]); }); }; go([]); return out; };
const uses = (s) => s.split('|').map((x) => (x.trim() === '-' ? [] : x.trim().split(' ').map((n) => n - 1)));
const words = (l) => l.replace(/\$[^$]*\$/g, ' ').replace(/\s+/g, ' ').trim();
/** The question allows exactly the orders that a reader of the proof would. */
export const inOrder = (key, q) => {
  const at = words(q.lines[0]), found = Object.entries(READ[key] ?? {}).find(([w]) => at.startsWith(w) || (w && q.lines[0].includes(w) && at.includes(w))), want = found ? uses(found[1]) : CHAINS.includes(key) ? q.lines.map((_, i) => (i ? [i - 1] : [])) : null;
  assert.ok(want, `${key}: nobody has read this proof: ${q.lines[0]}`); assert.equal(want.length, q.lines.length, `${key} ${q.lines[0]}`);
  assert.deepEqual(orders(q.needs).map(String), orders(want).map(String), `${key} allows other orders: ${q.lines[0]}`);
};
