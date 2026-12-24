// Checks of the skills in site/books/pure-maths/extra.js (chapters 2, 7 and 8).
// Labels and strategies are matters of convention: they are re-derived here from the words of each item by separate rules.
// Phantom proofs are checked by deleting the supposition: the last claimed fact must then follow from the hypothesis alone.
import { assert, each, get, holds, items, maths, span, str, value } from './dkit.js';

each('name-the-result', (q) => str(q, items(q).map((s) => (/no proof known|nobody can prove/.test(s) ? 'J' : /in one line|and at once/.test(s) ? 'C' : /only because the main proof|technical step/.test(s) ? 'L' : 'T')).join('')));
/** Kinds: s set, o object, p statement, n number. A small type checker for the formulas used. */
function kind(t, env) {
  t = t.trim(); let m;
  if ((m = t.match(/^(.*?) \\Rightarrow (.*)$/))) return kind(m[1], env) === 'p' && kind(m[2], env) === 'p' ? 'p' : '!';
  if ((m = t.match(/^(.*?) \\lor (.*)$/)) && !/ = /.test(t)) return kind(m[1], env) === 'p' && kind(m[2], env) === 'p' ? 'p' : '!';
  if ((m = t.match(/^(.*?) \\(subseteq|in) (.*)$/)) && !t.startsWith('\\{')) { const [a, b] = [kind(m[1], env), kind(m[3], env)]; return b === 's' && (m[2] === 'in' ? a === 'o' : a === 's') ? 'p' : '!'; }
  if ((m = t.match(/^(.*?) (=|>|\\mid) (.*)$/)) && !t.startsWith('\\{')) { const [a, b] = [kind(m[1], env), kind(m[3], env)]; return a === b && a !== '!' && a !== 'p' ? 'p' : '!'; }
  if ((m = t.match(/^(.*?) \\(cap|cup) (.*)$/))) return kind(m[1], env) === 's' && kind(m[3], env) === 's' ? 's' : '!';
  if (/^\\\{.*\\\}$/.test(t) || /^\\mathbb/.test(t) || /^[A-Z]$/.test(t)) return 's';
  if (/\\lor/.test(t)) return '!';
  return 'o';
}
each('type-errors', (q) => str(q, items(q).map((s) => {
  const ts = maths(s), ks = ts.map((t) => (/^[A-Z] = \\\{/.test(t) ? 'p' : kind(t))); if (ks.includes('!')) return 'E';
  if (/^If /.test(s)) return ks.every((k) => k === 'p') ? 'F' : 'E'; if (/is true$/.test(s)) return 'E';
  if (/^\$[^$]*\$, so \$/.test(s) && !/so \$[a-z]\$ takes/.test(s)) return ks.every((k) => k === 'p') ? 'F' : 'E'; return 'F';
}).join('')), 120);

const way = (c) => (/^there (is|are) no|^\$\\sqrt/.test(c) ? 'X' : /irrational\$?$| or |\^2 \+ \d+\$ is even/.test(c) ? 'C' : 'D');
/** The claims themselves, on numbers. */
function trueClaim(c) {
  let m; const Z = span(-30, 30);
  if ((m = c.match(/^if \$(\w)\$ is odd, then \$(.*)\$ is even$/))) return Z.every((n) => n % 2 === 0 || value(m[2], { [m[1]]: n }) % 2 === 0);
  if ((m = c.match(/^if \$(\d+) \\mid (\w)\$, then \$\d+ \\mid (.*)\$$/))) return Z.every((n) => n % m[1] !== 0 || value(m[3], { [m[2]]: n }) % m[1] === 0);
  if ((m = c.match(/^if \$((\w)\^2 \+ \d+)\$ is even, then/))) return Z.every((n) => value(m[1], { [m[2]]: n }) % 2 !== 0 || n % 2 === 0);
  if ((m = c.match(/^if \$x \+ y > (\d+)\$, then \$x > (\d+)\$/))) return Z.every((x) => Z.every((y) => x + y <= m[1] || x > m[2] || y > m[2]));
  if ((m = c.match(/with \$(\d+)a \+ (\d+)b = (\d+)\$/))) return m[1] % 2 === 0 && m[2] % 2 === 0 && m[3] % 2 === 1;
  if ((m = c.match(/^\$\\sqrt\{(\d+)\}/))) return !Number.isInteger(Math.sqrt(m[1])); return /largest multiple|irrational/.test(c);
}
each('choose-a-strategy', (q, at) => {
  if (at) { const its = items(q); its.forEach((c) => assert.ok(trueClaim(c), c)); return str(q, its.map(way).join('')); }
  const c = get(q.ask, /prove: (.*)\. (?:Which|How|What)/)[0], o = q.options[q.right]; assert.ok(trueClaim(c), c); const w = way(c);
  if (w === 'D') { const [n, e] = get(o, /^Let \$(\w) = (.*)\$ for/); const v = value(e, { j: 5 }); assert.ok(/is odd/.test(c) ? v % 2 === 1 : v % Number(get(c, /^if \$(\d+)/)[0]) === 0, `${c} ${n}`); }
  else if (w === 'C') assert.ok(/even$/.test(c) ? /2j \+ 1/.test(o) : / or /.test(c) ? /\\le .* and .*\\le/.test(o) : /frac\{p\}\{q\}/.test(o), o); else assert.match(o, /^Suppose/);
});
each('phantom-suppositions', (q) => str(q, items(q).map((s) => {
  let m; const X = span(-40, 40).map((v) => v / 2);
  if ((m = s.match(/^"If \$(\w > \d+)\$, then \$(.*?)\$\. Suppose not/))) { const v = m[1][0]; return X.every((x) => !holds(m[1], { [v]: x }) || holds(m[2], { [v]: x })) ? 'P' : '?'; } // true with no supposition at all
  if ((m = s.match(/^"If \$(\w)\$ is even, so is \$(.*?)\$.*= (2\(.*?\))\$ is even/))) return [1, 4, -3].every((j) => value(m[3], { j }) === value(m[2], { [m[1]]: 2 * j })) ? 'P' : '?';
  if ((m = s.match(/^"If \$(\d+) \\mid (\w)\$, then .*But \$\w = (.*?)\$ gives \$(.*?) = (.*?)\$/))) return [1, 4, -3].every((j) => value(m[5], { j }) === value(m[4], { [m[2]]: value(m[3], { j }) })) ? 'P' : '?';
  assert.match(s, /Suppose \$.*(is the smallest|one does|frac)|Suppose one does/); return 'U';
}).join('')));
