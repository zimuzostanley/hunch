// Checks of the deeper pass, chapters 25 to 27. Formulas are read from the TeX and tried with every choice of truth
// values, quantifiers are evaluated in small random worlds, proofs line by line in small models.
// Not checked by machine: which gap or method a fragment is an example of (a second hand-made table), and which of
// four changes mends a proof (the same).
import { assert, covered, each, get, items, kit, logic, maths, only, prime, span, str, tf, tuples } from './dkit.js';
import { S, fnsBetween, proofs, statement, subsetsOf } from './model.js';

const READ = new Map(), read = (t) => { if (!READ.has(t)) READ.set(t, kit.read(t, '')); return READ.get(t); };
const R = String.raw, n0 = Number, ints = span(-5, 6), digits = (s) => (s.match(/\d+/g) ?? []).map(n0), num = (list, f = () => true) => list.filter(f);

// ---------- 25
const GAP = [[/^Multiples of|N\$, the square|whenever \$x > M/, 'Q'], [/nearer and nearer|stays close|show no pattern/, 'D'], [/largest real number|smallest positive|be a real number with|even prime/, 'E'], [/Divide by|^"\$\||for every real|whatever/, 'C'], [/^Claim: /, 'V']];
each('name-the-gap', (q) => str(q, items(q).map((s) => { const h = GAP.filter(([re]) => re.test(s)); assert.equal(h.length, 1, s); return h[0][1]; }).join('')), 90);
each('check-the-types', (q) => {
  const [f, X, Y] = get(q.ask, /^\$(\w): (\w) \\to (\w)\$/), [A, X1] = get(q.ask, /\$(\w) \\subseteq (\w)\$/), [B] = get(q.ask, /subseteq \w\$, \$(\w) \\subseteq/), [x, , y] = get(q.ask, /\$(\w) \\in (\w)\$, \$(\w) \\in/); assert.equal(X1, X);
  const base = { [X]: ['S', X], [Y]: ['S', Y], [A]: ['S', X], [B]: ['S', Y], [x]: ['E', X], [y]: ['E', Y] };
  const cut = (s, ops) => { let d = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(' || s.startsWith('\\{', i)) d++; if (s[i] === ')' || s.startsWith('\\}', i)) d--; if (!d) for (const o of ops) if (s.startsWith(` ${o} `, i)) return [s.slice(0, i), o, s.slice(i + o.length + 2)]; } return null; };
  const ty = (s) => {
    let c = cut(s, ['\\Rightarrow']); if (c) { assert.ok(ty(c[0])[0] !== 'P' || ty(c[2])[0] !== 'P'); throw new Error('type'); }
    c = cut(s, ['\\in', '\\subseteq', '=', '<']); if (c) { const [a, b] = [ty(c[0]), ty(c[2])], ok = c[1] === '\\in' ? a[0] === 'E' && b[0] === 'S' && a[1] === b[1] : c[1] === '<' ? false : a[0] === b[0] && a[1] === b[1] && (c[1] === '=' || a[0] === 'S'); if (!ok) throw new Error('type'); return ['P']; }
    c = cut(s, ['\\cap', '\\cup', '\\setminus']); if (c) { const [a, b] = [ty(c[0]), ty(c[2])]; if (a[0] !== 'S' || b[0] !== 'S' || a[1] !== b[1]) throw new Error('type'); return a; }
    let m; if ((m = s.match(/^\\\{(.*)\\\}$/))) { const a = ty(m[1]); assert.equal(a[0], 'E'); return ['S', a[1]]; } if (s.startsWith(`${f}^{-1}(`)) { const a = ty(s.slice(7, -1)); if (a[0] !== 'S' || a[1] !== Y) throw new Error('type'); return ['S', X]; } if (s.startsWith(`${f}(`)) { const a = ty(s.slice(2, -1)); if (a[1] !== X) throw new Error('type'); return [a[0], Y]; }
    if (/^\(.*\)$/.test(s)) return ty(s.slice(1, -1)); assert.ok(base[s], s); return base[s];
  };
  str(q, items(q).map((s) => { try { return ty(s.slice(1, -1))[0]; } catch (e) { if (e.message !== 'type') throw e; return 'M'; } }).join(''));
}, 90);
each('test-the-claim', (q) => str(q, tf(items(q).map((s) => {
  let m; if ((m = s.match(/^\$(.*) > (.*)\$ for all integers \$n \\ge (\d+)\$$/))) { const val = (t, n) => (t === 'n!' ? span(1, n).reduce((a, b) => a * b, 1) : kit.read(t, '')({ n })); return span(n0(m[3]), 40).every((n) => val(m[1], n) > val(m[2], n)); }
  if ((m = s.match(/^\$(.*)\$ is a multiple of \$(\d+)\$ for all/))) return span(1, 60).every((n) => Math.abs(kit.read(m[1], '')({ n }) % n0(m[2])) === 0);
  if ((m = s.match(/^\$n\^2 \+ n \+ (\d+)\$ is prime for all \$n\$ from \$1\$ to \$(\d+)\$$/))) return span(1, n0(m[2])).every((n) => prime(n * n + n + n0(m[1])));
  m = get(s, /^a set with \$n \\ge (\d+)\$ elements has more than \$(\d+)n\$ subsets$/).map(n0); return span(m[0], 40).every((n) => 2 ** n > m[1] * n);
}))));
const abc = () => subsetsOf([0, 1, 2]).flatMap((A) => subsetsOf([0, 1, 2]).flatMap((B) => subsetsOf([0, 1, 2]).map((C) => ({ A, B, C }))));
const fAB = (ok = () => true) => () => fnsBetween([0, 1, 2], [5, 6, 7]).filter((f, i) => ok(f) && i % 2 === 1).flatMap((f) => subsetsOf([0, 1, 2]).flatMap((A) => subsetsOf([0, 1, 2]).map((B) => ({ f, A, B, X: S([0, 1, 2]), Y: S([5, 6, 7]) }))));
const inj = (f) => new Set(f.at.values()).size === f.at.size, elf = [0, 1, 2, 5, 6, 7];
proofs('prove-after-debugging', [
  { claim: 'For all integers $n$: if $#n + #$ is odd, then $n$ is odd.', models: () => num(ints, (n) => n % 2 === 0).map((n) => ({ n })), el: ints },
  { claim: R`$A \cap (B \cup C) \subseteq (A \cap B) \cup C$`, models: abc, el: [0, 1, 2] },
  { claim: R`Let $f: X \to Y$ and $A, B \subseteq X$. Then $f(A \cap B) \subseteq f(A) \cap f(B)$.`, models: fAB(), el: elf },
  { claim: R`Let $f: X \to Y$ be injective and $A, B \subseteq X$. Then $f(A) \cap f(B) \subseteq f(A \cap B)$.`, models: fAB(inj), el: elf },
  { claim: 'For all integers $n$: if $n^2$ is a multiple of $3$, then $n$ is a multiple of $3$.', models: () => num(ints, (n) => n % 3).map((n) => ({ n })), el: ints },
  { claim: 'For all integers $a$ and $b$: if $ab$ is not a multiple of $#$, then $a$ is not a multiple of $#$.', models: (q) => span(-2, 3).flatMap((k) => ints.map((b) => ({ a: k * digits(q.claim)[0], b }))), el: ints },
]);
const MENDS = [[/is odd, then/, /^Start with \$\w = 2\w\$ and/], [/\\cup \w\)/, /^Take \$(\w) \\in \w\$ and \$\1 \\in \w\$ as/], [/has the solutions/, /= 0\$ first/], [/for every map/, /is injective$/], [/continuous/, /^Keep/], [/smallest element/, /the search ends/], [/multiple of \$6\$/, /the one product/], [/then \$\d+ \\mid \w \+/, /second letter/], [/\\to 0/, /N > 1\//], [/irrational/, /be rational$/], [/^if \$\w\^2 > /, /\|\w\| >/], [/\\mid \w\^2\$/, /divides a factor/], [/^if \$\w < \w\$/, (c) => new RegExp(`\\$${c[4]} > 0\\$$`)]];
each('mend-a-proof', (q) => { const c = get(q.ask, /^Claim: (.*?)\. Draft: /)[0], h = MENDS.filter(([re]) => re.test(c)); assert.equal(h.length, 1, c); const re = h[0][1].test ? h[0][1] : h[0][1](c); only(q, (o) => re.test(o)); }, 120);

// ---------- 26
/** Truth of a formula with bounded letters in a small world: D is the set that stands for the number system. */
function inWorld(src, D, env = {}) {
  let s = src.trim(), m; if ((m = s.match(/^\\(forall|exists) (\w) \\in \\mathbb\{\w\}\\ (.*)$/s))) return m[1] === 'forall' ? D.every((v) => inWorld(m[3], D, { ...env, [m[2]]: v })) : D.some((v) => inWorld(m[3], D, { ...env, [m[2]]: v }));
  const top = (o) => { let d = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')') d--; if (!d && s.startsWith(` ${o} `, i)) return [s.slice(0, i), s.slice(i + o.length + 2)]; } return null; };
  if ((m = top('\\Rightarrow'))) return !inWorld(m[0], D, env) || inWorld(m[1], D, env); if ((m = top('\\land'))) return inWorld(m[0], D, env) && inWorld(m[1], D, env); if (/^\(.*\)$/s.test(s)) return inWorld(s.slice(1, -1), D, env);
  const P = s.split(/ (<|>|=|\\ne|\\mid) /), v = P.filter((_, i) => i % 2 === 0).map((t) => read(t)(env)); return v.slice(1).every((b, i) => { const a = v[i], o = P[2 * i + 1]; return o === '<' ? a < b : o === '>' ? a > b : o === '=' ? a === b : o === '\\ne' ? a !== b : a !== 0 ? b % a === 0 : b === 0; });
}
each('say-it-with-quantifiers', (q, at, r) => {
  const [s] = get(q.ask, /"(.*)"$/), k = n0(s.match(/\$(\d+)\$(?!.*\$\d+\$)/)?.[1] ?? 0), P = /positive/.test(s) ? (v) => v > 0 : /other than/.test(s) ? (v) => v !== k : /above/.test(s) ? (v) => v > k : /below/.test(s) ? (v) => v < k : (assert.match(s, /between/), (v) => v > 0 && v < k);
  const say = (D) => (/square root/.test(s) ? D.filter(P).every((x) => D.some((y) => y * y === x)) : /smaller than every/.test(s) ? D.filter(P).some((x) => D.every((y) => x < y * y)) : /is the sum/.test(s) ? D.filter(P).every((x) => D.some((y) => x === y + y * y)) : /no largest/.test(s) ? D.filter(P).every((x) => D.filter(P).some((y) => y > x)) : (assert.match(s, /divides every/), D.filter(P).some((x) => D.every((y) => (x ? y % x === 0 : y === 0)))));
  const by = Math.max(0, Math.round(Math.sqrt(k)) - 3), sq = span(by, by + 6), near = [...sq.map((x) => x * x), ...sq.map((x) => x * x + x)], pool = [...span(-4, 6), k - 1, k, k + 1, 2 * k + 2, ...near, ...sq], small = [...span(-4, 6), ...near.slice(0, 2)], ok = q.options.map(() => true), some = [0, 1, 2, -1, k - 1, k, k + 1], first = [[], ...some.flatMap((a) => some.flatMap((b) => some.map((c) => [...new Set([a, b, c])])))];
  for (let i = 0; i < 3000 + first.length; i++) { const from = i % 2 ? small : pool, D = first[i] ?? [...new Set(Array.from({ length: Math.floor(r() * 5) }, () => from[Math.floor(r() * from.length)]))]; if (/no largest/.test(s) && r() < 0.5) continue; const t = say(D); q.options.forEach((o, j) => { if (ok[j] && inWorld(o.slice(1, -1), D) !== t) ok[j] = false; }); if (ok.filter(Boolean).length < 2) break; }
  assert.ok(ok[q.right], `the marked formula says something else: ${q.ask}\n${q.options[q.right]}`); if (!/no largest/.test(s)) assert.equal(ok.filter(Boolean).length, 1, `two formulas say the same: ${q.ask}\n${q.options.filter((_, i) => ok[i]).join('\n')}`);
}, 25);
const quantified = (src, world, env = {}) => { const s = src.trim(); let m; if ((m = s.match(/^\\(forall|exists) (\w)\\ (.*)$/s))) { const f = (v) => quantified(m[3], world, { ...env, [m[2]]: v }); return m[1] === 'forall' ? f(0) && f(1) : f(0) || f(1); } if ((m = s.match(/^\\lnot \((\\(?:forall|exists).*)\)$/s))) return !quantified(m[1], world, env); return logic(s, (t) => { const [p, a] = t.match(/^(\w)\((.*)\)$/).slice(1); return world[p][a.split(', ').reduce((n, l) => 2 * n + env[l], 0)]; }); };
each('pass-the-not-inwards', (q, at, r) => {
  const names = [...new Set(q.claim.match(/[A-Z](?=\()/g))], worlds = Array.from({ length: 600 }, () => Object.fromEntries(names.map((n) => { const p = [0.02, 0.98, r()][Math.floor(3 * r())]; return [n, span(0, 7).map(() => r() < p)]; }))), v = q.lines.map((l) => worlds.map((w) => quantified(l.slice(1, -1), w)).join()), first = v.findIndex((x, i) => i && x !== v[i - 1]);
  assert.equal(q.bad, first, `${q.claim}\n${q.lines.join('\n')}`); const c = get(q.claim, /^Negate \$(.*)\$\.$/)[0]; assert.equal(worlds.map((w) => !quantified(c, w)).join(), v[0]);
}, 90);
const HOW = [[/^if \$\d+n \+ |not a multiple of|\\ne 0\$, then|^if \$ab\$ is odd/, 'C'], [/irrational|there is no smallest|infinitely many|^no integers|^no rational/, 'X'], [/\\mid \w\$, then|\\subseteq|the sum of two odd|^if \$x > |injective/, 'D']];
each('which-method', (q) => str(q, items(q).map((s) => { const h = HOW.filter(([re]) => re.test(s)); assert.equal(h.length, 1, s); return h[0][1]; }).join('')), 90);
const triple = (ok) => () => tuples(span(-3, 4), 3).map(([a, b, c]) => ({ a, b, c })).filter(ok), div = (a, b) => (a ? b % a === 0 : b === 0);
const pairs = (make) => (l, env, map, q) => (Object.keys(env).filter((k) => k !== 'U').length < 2 ? span(-3, 3).map((m) => make(m, q)) : ints);
const gf = (ok) => () => fnsBetween([0, 1, 2], [3, 4, 5]).flatMap((f) => fnsBetween([3, 4, 5], [6, 7]).concat(fnsBetween([3, 4, 5], [6, 7, 8])).map((g) => ({ f, g, A: S([0, 1, 2]), B: S([3, 4, 5]), C: g.cod }))).filter(ok), onto = (f) => new Set(f.at.values()).size === f.cod.m.size, allEl = span(0, 8);
const comp = [
  { claim: R`If $f: A \to B$ and $g: B \to C$ are injective, then $g \circ f$ is injective.`, models: gf(({ f, g }) => inj(f) && inj(g)), el: allEl, gaps: [/^Let \$(\w) = (\w)\$, so/, /^As \$(\w)\$ is injective, \$\1\(/, /^So equal inputs/] },
  { claim: R`If $f: A \to B$ and $g: B \to C$ are surjective, then $g \circ f$ is surjective.`, models: gf(({ f, g }) => onto(f) && onto(g)), el: allEl, gaps: [/^Let .* and \$/, /^As \$(\w)\$ is surjective, there is some \$\w \\in \w\$ with \$(?!\1)/, /^For every/] },
];
const sumTo = (k) => (k * (k + 1)) / 2;
proofs('ten-readiness-proofs', [...comp,
  { claim: 'The sum of two multiples of $#$ is a multiple of $#$.', models: () => [{}], el: pairs((m, q) => m * digits(q.claim)[0]) },
  { claim: 'The product of two odd integers is odd.', models: () => [{}], el: pairs((m) => 2 * m + 1) },
  { claim: R`If $a \mid b$ and $b \mid c$, then $a \mid c$.`, models: triple(({ a, b, c }) => a && b && div(a, b) && div(b, c)), el: span(-6, 6) },
  { claim: R`$\sqrt{#}$ is irrational.`, words: true },
  { claim: R`Let $f: X \to Y$ and $S, T \subseteq Y$. Then $f^{-1}(S \cap T) \subseteq f^{-1}(S) \cap f^{-1}(T)$.`, models: () => fnsBetween([0, 1, 2], [5, 6]).flatMap((f) => subsetsOf([5, 6]).flatMap((s) => subsetsOf([5, 6]).map((t) => ({ f, S: s, T: t, X: S([0, 1, 2]), Y: S([5, 6]) })))), el: [0, 1, 2] },
  { claim: R`Let $n$ be a positive integer. If $a \equiv b \pmod{n}$ and $b \equiv c \pmod{n}$, then $a \equiv c \pmod{n}$.`, models: () => [2, 3, 5].flatMap((n) => triple(({ a, b, c }) => (a - b) % n === 0 && (b - c) % n === 0)().map((m) => ({ ...m, n }))), el: span(-6, 6) },
  { claim: R`Let $S_n = 1 + 2 + \dots + n$ and suppose $S_k = \frac{k(k + 1)}{2}$ for some $k \ge #$. Then the formula holds for $k + 1$ as well.`, models: (q, m) => span(1, 7).map((k) => ({ k, S: 0, more: { [`${m.S}_${m.k}`]: sumTo(k) } })), el: [], ev: (t, env, m) => statement(t.replace(/[A-Z]_\{\w\+1\}/g, String(sumTo(env[m.k] + 1))).replace(/[A-Z]_\w/g, String(sumTo(env[m.k]))), env) },
  { claim: R`$(A \setminus B) \cup (A \cap B) = A$`, models: () => abc().map(({ A, B }) => ({ A, B })), el: [0, 1, 2] },
]);
proofs('gaps-in-the-ten', [...comp,
  { claim: R`$\sqrt{#}$ is irrational.`, words: [null, /\^2\$\.$/, /with it \$a|\$, and with it \$(\w)\$\. Write \$\1 = .*divides|divides \$(\w)\^2\$, and with it \$\2\$/, /\$\d+\w\^2 = \w\^2\$/, null] },
  { claim: R`If $a \equiv b \pmod{n}$ and $b \equiv c \pmod{n}$, then $a \equiv c \pmod{n}$.`, models: () => [2, 3].flatMap((n) => triple(({ a, b, c }) => (a - b) % n === 0 && (b - c) % n === 0)().map((m) => ({ ...m, n }))), el: span(-6, 6) },
  { claim: R`$1 + 2 + \dots + n = \frac{n(n + 1)}{2}$ for all $n \ge 1$.`, words: [null, /for one/, /^Add \$\w \+ 1\$: .*\(\w \+ 1\)\$\.$/, /\+ 2\)/] },
  { claim: R`$f^{-1}(S \cup T) = f^{-1}(S) \cup f^{-1}(T)$`, words: [/means \$\w\(\w\) \\in/, / or /, /\$(\w) \\in \w\^\{-1\}\(\w\)\$ or \$\1/, null] },
  { claim: R`If $# \mid a$ and $# \mid b$, then $# \mid a - b$.`, models: (q) => tuples(span(-3, 3), 2).map((v) => ({ a: v[0] * digits(q.claim)[0], b: v[1] * digits(q.claim)[0] })), el: span(-3, 3), gaps: [/is positive/] },
], { n: 120 });

// ---------- 27
const rows = (V) => tuples([true, false], V.length).map((v) => Object.fromEntries(V.map((x, i) => [x, v[i]]))), LETTERS = (s) => [...new Set(s.replace(/\\[a-zA-Z]+/g, '').match(/[A-Z]/g))];
each('outermost-connective', (q) => str(q, items(q).map((s) => {
  // put brackets round every other choice of outermost connective: only one choice keeps the meaning and splits at depth 0
  const t = s.slice(1, -1); let d = 0; const at = { arrow: [], and: [] }; for (let i = 0; i < t.length; i++) { if (t[i] === '(') d++; if (t[i] === ')') d--; if (!d) { const m = t.slice(i).match(/^\\(Rightarrow|Leftrightarrow|land|lor)/); if (m) at[/arrow/.test(m[1]) ? 'arrow' : 'and'].push(m[1]); } }
  const L = at.arrow.length ? at.arrow : at.and; assert.ok(L.length < 2, t); return L.length ? { Rightarrow: 'I', Leftrightarrow: 'E', land: 'A', lor: 'O' }[L[0]] : (assert.match(t, /^\\lnot/), 'N');
}).join('')));
each('settled-or-not', (q) => str(q, items(q).map((s) => { const [f, ...k] = maths(s), g = [...s.matchAll(/\$([A-Z])\$ (true|false)/g)].map((m) => [m[1], m[2] === 'true']); assert.equal(g.length, k.length); const v = new Set(rows([...new Set([...LETTERS(f), ...g.map((x) => x[0])])]).filter((e) => g.every(([l, b]) => e[l] === b)).map((e) => logic(f, e))); return v.size > 1 ? 'U' : v.has(true) ? 'T' : 'F'; }).join('')));
each('always-true', (q) => str(q, items(q).map((s) => { const f = s.slice(1, -1), v = rows(LETTERS(f)).map((e) => logic(f, e)); return v.every(Boolean) ? 'A' : v.some(Boolean) ? 'D' : 'N'; }).join('')));
each('rewrite-in-steps', (q) => { const f = q.lines.map((l) => l.slice(1, -1)), V = LETTERS(f[0]), v = f.map((t) => rows(V).map((e) => logic(t, e)).join()); assert.equal(q.bad, v.findIndex((x, i) => i && x !== v[i - 1]), q.lines.join('\n')); assert.equal(q.claim, `Rewrite ${q.lines[0]}.`); }, 90);
each('only-not-both', (q) => { const f = get(q.ask, /What does \$(.*)\$ say/)[0], V = LETTERS(f), W = [...new Set([...V, ...q.options.flatMap(LETTERS)])], v = (t) => rows(W).map((e) => logic(t, e)).join(); only(q, (o) => v(o.slice(1, -1)) === v(f)); });
const half = span(-60, 60).map((x) => x / 2);
each('nothing-to-check', (q) => str(q, items(q).map((s) => {
  let m; if ((m = s.match(/^every element of .* : (\d+) < x < (\d+)/))) { assert.equal(n0(m[2]), n0(m[1]) + 1); return 'V'; } if ((m = s.match(/^every map from .*?(\d+)\\\}\$ onto .*?(\d+)\\\}\$ is increasing/))) { assert.ok(n0(m[2]) > n0(m[1])); return 'V'; }
  const [a, b] = get(s, /^if (.*), then (.*)$/), l = /\$x/.test(a) ? 'x' : 'n', X = l === 'x' ? half : span(l === 'n' && /real/.test(a) ? -60 : -200, 700);
  const yes = (t, v) => t.split(' and ').every((u) => { if (/^\$[xn]\$ is (real|an integer)$/.test(u)) return true; if (/is odd$/.test(u)) return Math.abs(v % 2) === 1; if (/is prime$/.test(u)) return prime(v); if ((m = u.match(/^\$n > (\d+)\$ is an even prime$/))) return v > n0(m[1]) && v % 2 === 0 && prime(v); if ((m = u.match(/^\$(.*)\$ is a multiple of \$(\d+)\$$/))) return read(m[1])({ [l]: v }) % n0(m[2]) === 0; assert.match(u, /^\$[^$]*\$$/, u); return Boolean(read(u.slice(1, -1))({ [l]: v })); });
  const hit = X.filter((v) => yes(a, v)); return hit.some((v) => !yes(b, v)) ? 'F' : hit.length ? 'T' : 'V';
}).join('')));
const byN = (claim, ok = () => true) => ({ claim, models: () => num(span(-8, 9), ok).map((n) => ({ n })), el: span(-40, 40) });
proofs('two-neighbours', [byN('$n^2 + #n$ is even for every integer $n$.'), { ...byN('$n^2 + n$ is even for every integer $n$.'), rare: true }, byN('If $n$ is odd, then $n^2 + #$ is a multiple of $8$.', (n) => n % 2), byN('$(n + #)(n + #)(n + #)$ is a multiple of $6$ for every integer $n$.'), byN('If $n$ is not a multiple of $3$, then $n^2 + #$ is.', (n) => n % 3), byN('$n^3 - n + #$ is a multiple of $6$ for every integer $n$.')], { n: 160 });
covered(25, 27);
