// Readers: they take the numbers from the words of a question and compare them with the numbers its check works with, so a check that
// computes from q.data still depends on what the question says. Each level has a list of `sentence => form | values`:
//   #        a number (fractions are written out as decimals first)      <a|b>  one of these words, or any pattern in brackets
//   ~        anything
//   form     must hold for q.data when the sentence fits, and the values, in order, must be the numbers and words found.
// In the values, `_` alone means "any" and `_[k]` is the k-th thing found.
import assert from 'node:assert/strict';
import { plain } from './tools.js';
import { READ_A } from './read-a.js';
import { READ_B } from './read-b.js';
export const READ = { ...READ_A, ...READ_B };

const NUMBER = '\\$?(-?\\d+(?:\\.\\d+)?)\\$?';
const WORDS = Object.fromEntries('zero one two three four five six seven eight nine ten'.split(' ').map((w, k) => [w, k]).concat('zeroth first second third fourth fifth sixth seventh eighth ninth tenth'.split(' ').map((w, k) => [w, k])));
const compile = (say) => new RegExp(say.split(/(#|~|<>\|[^<>]*>|<[^\s<>][^<>]*>)/).map((x, i) => (i % 2 ? (x === '#' ? NUMBER : x === '~' ? '[^]*?' : `(${x.slice(1, -1)})`) : x.replace(/\$?$/, (d) => d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join(''));
const HELP = { Math, SHARE: { 2: 'half', 3: 'a third', 4: 'a quarter', 5: 'a fifth' }, GROUPS: (x) => x.map((g) => `{${g.join(', ')}}`).join(', ').replace(/}, (?={[^{]*$)/, '} and '), HT: (x) => (x === 'H' ? 'heads' : 'tails') };
const evaluate = (code, data, found) => Function('d', `with (d) { return ${code}; }`)(new Proxy({}, { has: (_, k) => typeof k === 'string', get: (_, k) => (k === Symbol.unscopables ? undefined : k === '_' ? found : k in data ? data[k] : HELP[k]) }));
const ready = {};
/** Checks that the words of a question say what its data says. */
export const reads = (id, q) => {
  if (!READ[id]) return;
  const rules = (ready[id] ??= READ[id].map((x) => { const at = x.indexOf(' => '), say = x.slice(0, at), rest = x.slice(at + 4), none = !/#|<[^\s<>]/.test(say); return [compile(say), ...(rest.includes(' | ') ? rest.split(' | ') : none ? [rest, ''] : ['', rest])]; }));
  // The book writes "1 year" and "$t$" where a sentence was planned for "years" and "1t", so the plain form is tried as well.
  const first = plain(q.ask), many = first.replace(/\b1( |-)(?!to\b|of\b|in\b|is\b|and\b|or\b)([a-z]+)( (?:is|has|comes) )?/g, (all, gap, w, verb) => `1${gap}${w === 'child' ? 'children' : /s$/.test(w) && w !== 'success' ? w : /(ss|x|ch)$/.test(w) ? `${w}es` : `${w}s`}${verb ? { ' is ': ' are ', ' has ': ' have ', ' comes ': ' come ' }[verb] : ''}`).replace(/\b([Aa])n (?=8|11|18)/g, '$1 ').replace(/\bonce\b/g, '1 times');
  for (const ask of [first, many, many.replace(/variance \$t\$/, 'variance $1t$')])
  for (const [say, form, values] of rules) {
    const m = say.exec(ask); if (!m) continue;
    if (form && !evaluate(form, q.data, [])) continue;
    const found = m.slice(1).map((x) => (/^-?\d+(\.\d+)?$/.test(x) ? Number(x) : WORDS[x.toLowerCase()] ?? x)), want = values ? evaluate(`[${values}]`, q.data, found) : [];
    assert.equal(want.length, found.length, `${id} reads ${found} but expects ${want}`);
    want.forEach((x, i) => assert.ok(x === found || (typeof x === 'number' ? Math.abs(x - found[i]) <= 1e-8 * (1 + Math.abs(x)) : x === found[i]), `${id} says ${found[i]} where its data has ${x}: ${q.ask}`));
    return;
  }
  assert.fail(`${id} no sentence fits: ${first} ${JSON.stringify(q.data)}`);
};
