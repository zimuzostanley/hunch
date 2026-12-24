// Checks of the deeper pass, chapters 40 and 41. Witnesses and repaired claims are tried on many numbers, chains of
// implications arrow by arrow. The mixed papers draw on skills that have their own checks: here only the order of the
// proofs is checked again, and that every source is one of the checked skills.
// Not checked by machine: proofs in words, except for their links and their order.
import test from 'node:test';
import { assert, checked, covered, each, get, items, kit, maths, only, span, str, tf } from './dkit.js';
import { proofs } from './model.js';
import { PAPERS } from '../../../site/books/pure-maths/n.js';

const R = String.raw, n0 = Number, rd = (s) => kit.read(s), near = (a, b) => Math.abs(a - b) <= 1e-9 * (1 + Math.abs(a));

// ---------- 40
const X0 = span(-240, 240).map((i) => i / 4 + 0.003);
each('which-line-is-a-proof', (q) => {
  // a chain is a proof if it begins with the given fact (or one that always holds), ends with the claim, and each arrow holds
  const goal = get(q.ask, /To show(?: for all real \$x\$)?: \$(.*?)\$(?: is odd)?\./)[0], given = q.ask.match(/^Given: \$(.*?)\$/)?.[1], odd = /is odd/.test(q.ask);
  const truth = (t, e) => { if (/ \\text\{ and \} /.test(t)) return t.split(' \\text{ and } ').every((p) => truth(p, e)); if (/\\text\{ is odd\}/.test(t)) return Math.abs(rd(t.replace(/ *\\text\{ is odd\}/, ''))(e) % 2) === 1; const m = t.match(/^(.*) = (.*)$/); if (m) return near(rd(m[1])(e), rd(m[2])(e)); return rd(t)(e); };
  const envs = odd ? span(-9, 9).flatMap((n) => span(-9, 9).map((k) => ({ n, k }))) : X0.concat(span(0, 400).map((i) => i / 3)).flatMap((x) => (/varepsilon/.test(q.ask) ? [0.01, 1, 7, 90].map((e) => ({ x, '\\varepsilon': e, varepsilon: e, e })) : [{ x }]));
  const same = (a, b) => envs.every((e) => truth(a, e) === truth(b, e));
  only(q, (o) => { const c = maths(o)[0].split(' \\Rightarrow '); if (odd) { return c[0] === 'n = 2k + 1' && c.at(-1) === `${goal} \\text{ is odd}` && envs.every((e) => c.every((t, i) => !i || !truth(c[i - 1], e) || truth(t, e))); } const starts = given ? same(c[0], given) : /\^2 \\ge 0$/.test(c[0]); return starts && c.at(-1) === goal && envs.every((e) => c.every((t, i) => !i || !truth(c[i - 1], e) || truth(t, e))); });
}, 40);
each('does-the-witness-work', (q) => {
  const E = [2 ** -17, 2 ** -8, 2 ** -3, 0.75, 1.5, 1.75, 6, 80, 1e4], val = (s, env) => { const m = s.match(/^the (smaller|larger) of \$(.*)\$ and \$(.*)\$$/); if (m) return Math[m[1] === 'smaller' ? 'min' : 'max'](rd(m[2])(env), rd(m[3])(env)); return rd(maths(s)[0].replace(/^N > /, ''))(env); }, eps = (e) => ({ '\\varepsilon': e, varepsilon: e });
  let ok, m;
  if ((m = q.ask.match(/^Given any \$r > (-?\d+)\$/))) { const a = n0(m[1]); ok = (s) => [1e-6, 0.01, 0.5, 1, 1.5, 2, 3, 10, 500].every((d) => { const v = val(s, { r: a + d }); return a < v && v < a + d; }); }
  else if ((m = q.ask.match(/such that \$\|(\d+)x \+ (\d+) - (.*?)\| < .*?\$ whenever \$0 < \|x - (.*?)\|/))) { const [k, p] = m.slice(1, 3).map(n0), L = rd(m[3])({}), c = rd(m[4])({}); ok = (s) => E.every((e) => { const d = val(s, eps(e)); return d > 0 && [-0.9999999, -0.5, 0.3, 0.9999999].every((t) => Math.abs(k * (c + t * d) + p - L) < e); }); }
  else if ((m = q.ask.match(/such that \$\\frac\{(\d+)\}\{n\}/))) { const p = n0(m[1]); ok = (s) => E.every((e) => { const N = Math.max(1, Math.floor(val(s, eps(e))) + 1); return p / N < e; }); }
  else { const [k, p] = get(q.ask, /f\(x\) = (\d+)x \+ (\d+)\$/).map(n0); ok = (s) => [-40, -1, 0, 3, 17.5].every((y) => near(k * val(s, { y }) + p, y)); }
  str(q, tf(items(q).map(ok)));
}, 200);
const w = { words: true };
proofs('write-it-forwards', [{ claim: 'There is no largest real number below $#$.', ...w }, { claim: 'There is no largest real number below $-#$.', ...w }, { claim: '$#x + #$ tends to $#$ as $x$ tends to $#$.', ...w }, { claim: R`$\mathcal{P}(A \cap B) \subseteq \mathcal{P}(A) \cap \mathcal{P}(B)$`, ...w }, { claim: R`If $\mathcal{P}(A) \subseteq \mathcal{P}(B)$, then $A \subseteq B$.`, ...w }, { claim: 'If $a$ leaves the remainder $#$ and $b$ the remainder $#$ when divided by $#$, then $a + b$ leaves the remainder $#$.', ...w }, { claim: R`For every $x > 0$, $x + \frac{#}{x} \ge #$.`, ...w }], { n: 200 });
each('write-it-forwards', (q) => {
  let m; if ((m = q.claim.match(/remainder \$(\d+)\$ and .*? remainder \$(\d+)\$ when divided by \$(\d+)\$.*remainder \$(\d+)\$/))) { const [a, b, n, c] = m.slice(1).map(n0); assert.ok(a + b === c && c < n); }
  if ((m = q.claim.match(/^\$(\d+)\w \+ (\d+)\$ tends to \$(\d+)\$ as \$\w\$ tends to \$(\d+)\$/))) { const [k, p, L, c] = m.slice(1).map(n0); assert.equal(k * c + p, L); }
  if ((m = q.claim.match(/^For every \$(\w) > 0\$/))) { const eqs = q.lines.map((l) => maths(l).at(-1)); for (const x of [0.1, 1, 7.5, 40]) for (const t of eqs) assert.ok(rd(t)({ [m[1]]: x }), t); }
}, 150);
const byWords = (table) => (q) => { const hit = table.filter(([re]) => re.test(q.claim)); assert.equal(hit.length, 1, q.claim); const L = hit[0][1]; assert.equal(L.length, q.lines.length, q.claim); assert.equal(q.bad, L.findIndex((re, i) => re && !re.test(q.lines[i])), q.lines.join('\n')); };
each('scratch-paper-traps', byWords([[/^For every integer/, [/even/, null, null]], [/rational/, [null, /\\frac\{(\w)\}\{(\w)\}\$ and \$\w = \\frac\{(?!\1)\w\}/, null, null]], [/mathcal/, [null, null, /subset/]], [/^For every real/, [null, null, /positive/]], [/^There is no smallest/, [/^Suppose/, /^(?!.*0\\dots)/, /\$ ?we have \$\d+ <|\$\d+ < \w/, null]], [/surjective/, [null, null, /^(?!So every element of)/]]]), 200);

// ---------- 41
const numbers = span(-45 * 4, 45 * 4).map((i) => i / 4), known = new Map();
each('repair-the-claim', (q) => {
  const pred = (t) => { const alt = t.split(/ or /); if (alt.length > 1) { const P = alt.map(pred); return (e) => P.some((p) => p(e)); } const con = t.split(/ and /); if (con.length > 1) { const P = con.map(pred); return (e) => P.every((p) => p(e)); } const s = get(t, /^\$(.*)\$$/)[0].replace(/\|x\|/, 'A'); if (/^\S+ <.* </.test(s)) { const [a, b, c] = s.split(' < ').map(rd); return (e) => a(e) < b(e) && b(e) < c(e); } const [l, o, r] = get(s, /^(.*?) (<|>|\\ge|\\le|\\ne) (.*)$/), L = rd(l), Q = rd(r); return (e) => { const u = L(e), v = Q(e); if (!Number.isFinite(u) || !Number.isFinite(v)) return false; return o === '<' ? u < v : o === '>' ? u > v : o === '\\ge' ? u >= v : o === '\\le' ? u <= v : u !== v; }; };
  const big = Math.max(...(q.ask.match(/\d+/g) ?? []).map(n0)), two = /y/.test(q.ask.replace(/real|try/g, '')) && /xy/.test(q.ask), P = two ? numbers.filter((x, i) => i % 3 === 0 || Number.isInteger(x)).flatMap((x) => numbers.filter((y, i) => i % 3 === 0 || Number.isInteger(y)).map((y) => ({ x, y }))) : [...numbers, ...numbers.map((x) => x * 1.01 + 0.001)].map((x) => ({ x, A: Math.abs(x) })); void big;
  const claim = (s) => { if (!known.has(s)) { const [a, b] = get(s, /^if (.*), then (.*)$/).map(pred); known.set(s, P.every((e) => !a(e) || b(e))); } return known.get(s); };
  assert.ok(!claim(get(q.ask, /is false: (.*?)\. Which/)[0]), 'the claim is true after all'); str(q, tf(items(q).map(claim)));
}, 60);
each('four-checks', byWords([[/mathcal/, [null, /is a subset/, null]], [/injective/, [null, /element/, null]], [/divides/, [null, null, null, /=.*=/]], [/uniformly/, [/be given/, null, null]], [/^For every real/, [/\^2 \\ge 0/, null, null]], [/tends to/, [null, /^(?!We have)/, null]], [/continuous at every/, [null, /varepsilon/, null]], [/^Let \$\w\$ be the kernel/, [null, /goes to the identity, so/, null]]]), 200);
each('four-checks', (q) => { const why = q.because[q.right].split(':')[0], n = q.bad; assert.ok(new Set(q.because.map((b) => b.split(':')[0])).size === 3); const kind = /mathcal|injective/.test(q.claim) ? 'Types' : /divides|uniformly/.test(q.claim) ? 'Scope' : /^For every real|tends to/.test(q.claim) ? 'Order' : 'Definitions'; assert.equal(why, kind, `${q.claim} ${n}`); }, 200);

each('prove-for-the-exam', (q) => {
  kit.checkOrder(q); let m; if ((m = q.claim.match(/^Let \$(\w)_(\w) = (.*?)\$\. Then \$6\w_\w = (.*?)\$/))) { // the sum of squares: added up term by term
    const [, S, n, sum, f] = m, t = n0(sum.match(/^(\d+) \\cdot/)?.[1] ?? 1), F = rd(f); let s = 0; for (let i = 1; i < 12; i++) { s += t * i * i; assert.equal(6 * s, F({ [n]: i })); }
    const k = get(q.lines[1], /for some \$(\w)\$/)[0], step = get(q.lines[3], /6\w_\{\w\+1\} = (.*?)\$/)[0], last = get(q.lines[4], /6\w_\{\w\+1\} = (.*?)\$/)[0]; for (const v of [1, 2, 5]) { assert.equal(rd(step)({ [k]: v }), F({ [n]: v + 1 })); assert.equal(rd(last)({ [k]: v }), F({ [n]: v + 1 })); } void S;
  }
}, 200);
for (const id of ['exam-judge-statements', 'exam-order-a-proof', 'exam-judge-a-proof']) each(id, (q) => { if (q.kind === 'order') kit.checkOrder(q); assert.equal(q.kind, id === 'exam-judge-statements' ? 'text' : id === 'exam-order-a-proof' ? 'order' : 'flaw'); });
test('the exam papers draw on many skills, all of them checked', async () => {
  const old = new Set((await import('../../../site/books/pure-maths/v1.js')).default.chapters.flatMap((c) => c.skills.map((s) => s.id))); // these are checked by the first pass
  for (const [p, S] of Object.entries(PAPERS)) { assert.ok(new Set(S.map((s) => s.id)).size >= 10, `${p}: ${S.length}`); if (checked.size > 150) for (const s of S) assert.ok(old.has(s.id) || checked.has(s.id), `${s.id} has no check of its own`); }
});
void R; covered(40, 41);
