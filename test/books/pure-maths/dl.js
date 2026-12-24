// Checks of the deeper pass, chapters 34 to 36. Inductions are run as graphs, sequences and intervals are followed
// numerically, group laws and proofs are tried in S3, D4, Q8 and matrices.
// Not checked by machine: proofs in words (marked words: true below, only their links and their order are checked),
// and for flawed proofs in words the broken line is found by a second hand-made table.
import { assert, covered, each, get, items, kit, maths, only, span, str, tf, tuples } from './dkit.js';
import { proofs } from './model.js';

const R = String.raw, n0 = Number, digits = (s) => (s.match(/-?\d+/g) ?? []).map(n0), near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * (1 + Math.abs(a));

// ---------- 34
each('how-far-does-the-step-reach', (q) => {
  const [start, rest] = q.ask.split(' been checked.'), base = digits(start), [s, from] = get(rest, /P\(k \+ (\d+)\)\$ for every integer \$k \\ge (\d+)\$/).map(n0), dbl = /P\(2k\)/.test(rest), T = new Set(base);
  for (let ch = true; ch;) { ch = false; for (const k of [...T]) for (const y of [k >= from ? k + s : 0, dbl ? 2 * k : 0]) if (y && y <= 80 && !T.has(y)) { T.add(y); ch = true; } } str(q, tf(items(q).map((x) => T.has(digits(x)[0]))));
}, 150);
each('is-there-a-smallest', (q) => str(q, tf(items(q).map((s) => {
  const t = maths(s)[0], cond = t.match(/^\\\{x \\in \\mathbb\{([QZ])\} : (.*)\\\}$/);
  if (cond) { const last = cond[2].split(',\\ ').at(-1), ok = (x) => cond[2].split(',\\ ').every((c) => kit.read(c)({ x })); if (cond[1] === 'Z') return span(-100, 100).some(ok) && !ok(-100); if (/\^2/.test(last)) return Number.isInteger(Math.sqrt(digits(last).at(-1))); return ok(digits(last)[0]); }
  const [f, names] = get(t, /^\\\{(.*) : (.*) (?:\\ge 1|\\in \\mathbb\{Z\})\\\}$/), F = kit.read(f.replace(/\|/g, '')), ab = /\|/.test(f), pts = names === 'm, n' ? tuples([...span(1, 40), 1e4, 1e5, 1e6], 2).map(([m, n]) => ({ m, n })) : names === 'm' ? span(-400, 400).map((m) => ({ m })) : span(1, /\^n/.test(f) ? 12 : 400).concat(/\^n/.test(f) ? [] : [1e4, 1e5, 1e6]).map((n) => ({ n }));
  const V = pts.map((p) => [ab ? Math.abs(F(p)) : F(p), Math.max(p.n ?? 1, Math.abs(p.m ?? 1))]), lo = V.reduce((a, b) => (b[0] < a[0] - 1e-12 ? b : a)); return lo[1] < (/\^n/.test(f) ? 11 : 390);
}))), 200);
each('what-the-rules-keep', (q) => {
  const [a, p, u, s = 0] = get(q.ask, /\$(\d+) \\in S\$, and if \$x \\in S\$, then \$x \+ (\d+) \\in S\$ and \$(\d+)x(?: \+ (\d+))? \\in S\$/).map((x) => n0(x ?? 0)), hit = (m, x0) => { const T = new Set([x0 % m]); for (const x of T) { T.add((x + p) % m); T.add((u * x + s) % m); } return T; };
  only(q, (o) => { const [d, m] = digits(o); return /multiple/.test(o) ? !hit(d, a).has(0) : ((T) => T.size === 1 && T.has(d))(hit(m, a)); });
  const why = q.steps.at(-1); for (const [, w] of why.matchAll(/it fails for \$([^$]*)\$/g)) { const v = digits(w); assert.equal(v[0], a); v.slice(1).forEach((y, i) => assert.ok(y === v[i] + p || y === u * v[i] + s, w)); }
}, 150);
proofs('prove-by-building', [
  { claim: R`In a tree every node has either no children or exactly $#$. With $L$ leaves and $K$ other nodes, $L = #K + 1$.`, words: true },
  { claim: R`Formulas are built from letters by the rules $(\lnot A)$, $(A \land B)$ and $(A \lor B)$. Every formula has as many opening as closing brackets.`, words: true },
  { claim: R`Every integer $n \ge 2$ is a product of primes. (One prime counts as a product.)`, words: true }, { claim: R`Every integer $a$ is $#q + r$ with integers $q$ and $r$ and $0 \le r < #$.`, words: true },
  { claim: R`$\sqrt{#}$ is irrational.`, words: true }, { claim: 'In a tournament every two players play once, and one of them wins. Then all players can be put in a row so that each beat the next.', words: true },
]);
/** What the proofs in words claim, tried out. */
each('prove-by-building', (q) => {
  let m; if ((m = q.claim.match(/exactly \$(\d+)\$/))) { const c = n0(m[1]), eq = maths(q.claim).at(-1).replace(/(\d+)([A-Z])/, '$1 \\cdot $2'), [L, K] = maths(q.claim).filter((x) => /^[A-Z]$/.test(x)); let l = 1; for (let k = 0; k < 6; k++) { assert.ok(kit.read(eq)({ [L]: l, [K]: k }), eq); l += c - 1; } }
  if ((m = q.claim.match(/sqrt\{(\d+)\}/))) { const N = n0(m[1]), s = Math.sqrt(N); assert.ok(!Number.isInteger(s)); const [lo, hi] = get(q.lines[2], /\$(\d+) < \\sqrt\{\d+\} < (\d+)\$/).map(n0); assert.ok(lo < s && s < hi && hi === lo + 1); const [e, v] = get(q.lines[3], /the number \$(.*?)\$ gives \$(.*?)\$/), l = get(q.lines[1], /^The number \$(\w)/)[0]; assert.ok(near(kit.read(e)({ [l]: 7 }) * s, kit.read(v)({ [l]: 7 }))); }
}, 90);
proofs('gaps-in-building-proofs', [
  { claim: R`Any $n \ge 2$ lines in the plane, no two of them parallel, all pass through one point.`, words: [null, null, /^(?!The two groups)/, null] },
  { claim: R`There are no rational numbers greater than $#$.`, words: [null, /^(?!Let \$\w\$ be the smallest rational)/, null, null] },
  { claim: R`In a tree every node has at most $#$ children, and with $L$ leaves and $K$ other nodes, $L = #K + 1$.`, words: [null, null, /^(?!These are all the ways)/] },
  { claim: R`Let $P(1)$ be true, and let $P(k)$ imply $P(k + #)$ for every $k \ge 1$. Then $P(n)$ is true for every $n \ge 1$.`, words: [null, null, /^(?!This chain goes through all)/] },
  { claim: R`Every integer $n \ge 2$ is a product of primes. (One prime counts as a product.)`, words: [/the smallest/, / < /, /smaller/, null] },
  { claim: R`$n^2 + n + #$ is even for every $n \ge 1$.`, words: [null, null, null, /^(?!By induction)/] },
], { n: 120 });
each('gaps-in-building-proofs', (q) => { const m = q.claim.match(/\^2 \+ \w \+ (\d+)\$ is even/); if (m) assert.equal(n0(m[1]) % 2, 1); const t = q.claim.match(/greater than \$(\d+)\$/); if (t) { const [e, l] = [get(q.lines[2], /\$(\\frac.*?)\$ is rational/)[0], get(q.lines[1], /^Let \$(\w)\$/)[0]], a = n0(t[1]), v = kit.read(e)({ [l]: a + 3 }); assert.ok(v > a && v < a + 3, e); } });

// ---------- 35
each('nested-intervals', (q) => {
  const at = (s, n) => (s === '\\infty' ? Infinity : s === '-\\infty' ? -Infinity : kit.read(s.replace(/(\d)n/g, '$1 \\cdot n'))({ n }));
  str(q, items(q).map((s) => {
    const [l, a, b, r] = get(maths(s)[0], /^([[(])(.*), (.*)([\])])$/), has = (x, n) => (l === '[' ? x >= at(a, n) : x > at(a, n)) && (r === ']' ? x <= at(b, n) : x < at(b, n)), big = [1, 2, 3, 10, 1000, 1e7], pts = span(-80, 80).map((x) => x / 2), inAll = pts.filter((x) => big.every((n) => has(x, n)));
    for (const x of pts) for (const n of [1, 2, 3, 10]) assert.ok(!has(x, n + 1) || has(x, n), 'nested'); return inAll.length === 0 ? 'E' : inAll.length === 1 ? 'O' : 'M'; // halves are enough: the ends in the limit are integers
  }).join(''));
}, 200);
const SQ = (k) => !Number.isInteger(Math.sqrt(k)), fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
each('cauchy-or-not', (q) => str(q, items(q).map((s) => {
  let m, f, lim = null; if ((m = s.match(/^\$\\sqrt\{(\d+)\}\$ cut off/))) { assert.ok(SQ(n0(m[1]))); return 'I'; } if (/^\$\\pi\$ cut off/.test(s)) return 'I';
  if ((m = s.match(/^\$x_1 = (\d+)\$, \$x_\{n\+1\} = \\frac\{1\}\{2\}\(x_n \+ \\frac\{(\d+)\}\{x_n\}\)\$$/))) { let x = n0(m[1]); for (let i = 0; i < 60; i++) x = (x + m[2] / x) / 2; assert.ok(near(x * x, n0(m[2]))); return SQ(n0(m[2])) ? 'I' : 'R'; }
  const t = maths(s)[0]; if ((m = t.match(/^\\frac\{1\}\{(\d+)\} \+ \\frac\{1\}\{\1\^2\} \+ \\dots/))) { f = (n) => span(1, Math.min(n, 60)).reduce((z, i) => z + m[1] ** -i, 0); lim = 1 / (m[1] - 1); } else if (/!/.test(t)) { f = (n) => 1 + span(1, Math.min(n, 40)).reduce((z, i) => z + 1 / fact(i), 0); lim = Math.E; } else if (/^1 \+ \\frac12/.test(t)) f = (n) => Math.log(n) + 0.5772; else if (t.startsWith('(1 + ')) { f = (n) => (1 + 1 / n) ** n; lim = Math.E; } else f = (n) => kit.read(t.replace(/\(-1\)\^n (?=\d|n)/, '(-1)^n \\cdot '))({ n });
  const V = [1e6, 1e6 + 1, 2e6, 3e6 + 1].map(f), spread = Math.max(...V) - Math.min(...V); if (spread > 0.01) return 'N'; if (lim !== null) assert.ok(near(V[2], lim, 1e-4), s); return lim === Math.E ? 'I' : 'R'; // the rest are quotients with rational limits
}).join('')), 200);
proofs('prove-in-analysis', [
  { claim: R`Every convergent sequence $a_1, a_2, a_3, \dots$ of real numbers is a Cauchy sequence.`, words: true }, { claim: R`If $f$ is uniformly continuous and $x_1, x_2, \dots$ is a Cauchy sequence, then $f(x_1), f(x_2), \dots$ is one, too.`, words: true },
  { claim: R`Nested closed intervals $[a_1, b_1] \supseteq [a_2, b_2] \supseteq \dots$ have a common point.`, words: true }, { claim: R`If the lengths $b_n - a_n$ of closed intervals $[a_n, b_n]$ go to $0$, then they have at most one common point.`, words: true },
  { claim: R`$f(x) = \frac{#}{x}$ is not uniformly continuous on $(0, 1)$.`, words: true }, { claim: R`If continuous functions $f_n$ converge uniformly to $f$ on $[0, #]$, then $\int_0^{#} f_n$ converges to $\int_0^{#} f$.`, words: true },
  { claim: R`The least upper bound of the numbers $# - \frac{#}{n}$ with $n \ge 1$ is $#$.`, words: true }, { claim: R`$x^2$ tends to $#$ as $x$ tends to $#$.`, words: true, rare: true }, { claim: R`$x^2 + x$ tends to $#$ as $x$ tends to $#$.`, words: true, rare: true }, { claim: R`$x^2 + #x$ tends to $#$ as $x$ tends to $#$.`, words: true },
], { n: 120 });
each('prove-in-analysis', (q) => {
  let m; if ((m = q.claim.match(/^\$((\w)\^2.*?)\$ tends to \$(\d+)\$ as \$\w\$ tends to \$(\d+)\$/))) { // the δ of the proof really works, and the factorization is right
    const [, f, x, v, c] = m, F = kit.read(f), V = n0(v), C = n0(c), M = n0(get(q.lines[0], /\\varepsilon\}\{(\d+)\}/)[0]), [k] = get(q.lines[2], /\+ (\d+)\| < \d+\$/).map(n0); assert.equal(F({ [x]: C }), V);
    for (const e of [0.01, 0.5, 3, 40, 500]) for (const t of [-0.999, -0.4, 0.3, 0.999]) { const X = C + t * Math.min(1, e / M); assert.ok(Math.abs(F({ [x]: X }) - V) < e); assert.ok(near(F({ [x]: X }) - V, (X - C) * (X + k), 1e-8)); assert.ok(Math.abs(X + k) < M); } }
  if ((m = q.claim.match(/\\frac\{(\d+)\}\{(\w)\}\$ is not uniformly/))) { const a = n0(m[1]), [v, w, d] = get(q.lines[3], /the values are \$(.*?)\$ and \$(.*?)\$, and they differ by \$(.*?) \\ge/).map((t) => kit.read(t)({ n: 7 })); assert.ok(near(v, a * 7) && near(w, a * 14) && near(d, w - v)); }
}, 120);
proofs('gaps-in-analysis', [
  { claim: R`$#x - #$ tends to $#$ as $x$ tends to $#$.`, words: [null, null, null, /^(?!This shows that \$\\delta)/] }, { claim: R`$#x - #$ tends to $-#$ as $x$ tends to $#$.`, words: [null, null, null, /^(?!This shows that \$\\delta)/] },
  { claim: R`If $f$ is continuous on $(0, #)$ and $x_1, x_2, \dots$ is a Cauchy sequence in $(0, #)$, then $f(x_1), f(x_2), \dots$ is a Cauchy sequence.`, words: [null, /^(?!As \$\w\$ is continuous at)/, null, null] },
  { claim: R`Nested open intervals $(a_n, b_n)$ whose lengths go to $0$ have a common point.`, words: [null, null, /^(?!So \$\w\$ lies in every)/] },
  { claim: R`If continuous functions $f_n$ tend to a continuous $f$ at every point of $[0, #]$, then the areas $\int_0^{#} f_n$ tend to $\int_0^{#} f$.`, words: [null, /^(?!As .* at every point)/, null] },
  { claim: R`If $a_n < #$ for every $n$, then the least upper bound of the $a_n$ is less than $#$.`, words: [null, null, /^(?!It is not equal)/, null] },
  { claim: R`$f(x) = \frac{#}{x}$ is not uniformly continuous on $(0, 1)$.`, words: [null, /\{n\} < \\delta/, null, /^(?!.*= \\frac)/, (l) => /any/.test(l[0])] },
], { n: 300 });

// ---------- 36. Groups as tables.
const table = (E, mul) => { const id = new Map(E.map((x, i) => [x.join(), i])), M = E.map((a) => E.map((b) => id.get(mul(a, b).join()))), e = M.findIndex((row) => row.every((x, i) => x === i)); return { n: E.length, M, e, inv: M.map((row) => row.indexOf(e)), E }; };
const comp = (p, q) => q.map((x) => p[x]), gen = (G) => { const o = [G[0].map((_, i) => i)]; for (const x of o) for (const g of G) { const y = comp(g, x); if (!o.some((z) => z.join() === y.join())) o.push(y); } return table(o, comp); };
const S3 = gen([[1, 0, 2], [1, 2, 0]]), D4 = gen([[1, 2, 3, 0], [2, 1, 0, 3]]), Q8 = gen([[1, 2, 3, 0, 5, 6, 7, 4], [4, 7, 6, 5, 2, 1, 0, 3]]), GS = [S3, D4, Q8]; assert.deepEqual(GS.map((G) => G.n), [6, 8, 8]);
/** The value of a word such as (ab)^{-1}b^{2} in a group. */
const wordIn = (G, s, env) => { const T = s.match(/\^\{?-?\d+\}?|[a-z]|[()]/g); assert.equal(T.join(''), s.replace(/ /g, ''), s); let i = 0; const run = () => { let v = G.e; while (i < T.length && T[i] !== ')') { let x; if (T[i] === '(') { i++; x = run(); assert.equal(T[i++], ')'); } else { const l = T[i++]; x = l === 'e' ? G.e : env[l]; if (x === undefined) throw new Error(`no value for ${l} in ${s}`); } if (T[i]?.startsWith('^')) { const k = digits(T[i++])[0], b = k < 0 ? G.inv[x] : x; x = G.e; for (let j = 0; j < Math.abs(k); j++) x = G.M[x][b]; } v = G.M[v][x]; } return v; }; const v = run(); assert.equal(i, T.length); return v; };
const eqIn = (G, t, env) => { const p = t.split(' = ').map((s) => wordIn(G, s, env)); return p.every((x) => x === p[0]); }, lettersOf = (ts) => [...new Set(ts.join(' ').replace(/\\[a-z]+/g, '').match(/[a-z]/g).filter((c) => c !== 'e'))], envs = (G, L) => tuples(span(0, G.n - 1), L.length).map((v) => Object.fromEntries(L.map((l, i) => [l, v[i]])));
each('free-the-unknown', (q) => {
  const [t, x] = maths(q.ask), L = lettersOf([t]).filter((l) => l !== x); only(q, (o) => { const [l, w] = maths(o)[0].split(' = '); assert.equal(l, x); return [S3, D4].every((G) => envs(G, L).every((e) => eqIn(G, t, { ...e, [x]: wordIn(G, w, e) }))); });
}, 60);
const known = new Map();
each('true-in-every-group', (q) => str(q, tf(items(q).map((s) => { const L = lettersOf(maths(s)), canon = s.replace(/\$[^$]*\$/g, (m) => m.replace(/[a-df-z]/g, (c) => `#${L.indexOf(c)}`)); if (!known.has(canon)) known.set(canon, GS.every((G) => envs(G, L).every((e) => { const m = s.match(/^if (.*), then (.*)$/); return m ? !maths(m[1]).every((t) => eqIn(G, t, e)) || eqIn(G, maths(m[2])[0], e) : eqIn(G, maths(s)[0], e); }))); return known.get(canon); }))), 120);
each('may-you-cancel', (q) => str(q, tf(items(q).map((s) => {
  const [a, ring] = maths(s); let m; if ((m = ring.match(/Z\}_\{(\d+)\}$/))) { const n = n0(m[1]); return !span(1, n - 1).some((b) => (a * b) % n === 0); }
  if (/M_2/.test(ring)) { const [p, u, v, w] = digits(a.replace(/smallmatrix/g, '')); return !tuples(span(-5, 5), 2).some(([x, y]) => (x || y) && p * x + u * y === 0 && v * x + w * y === 0); }
  if (/\\times/.test(ring)) { const [x, y] = digits(a); return x !== 0 && y !== 0; } assert.ok(['\\mathbb{Z}', '\\mathbb{Q}', '\\mathbb{R}[x]'].includes(ring), ring); return true; // these have no zero divisors
}))), 200);
const cyc = (s) => { const p = [0, 1, 2, 3]; for (const c of [...s.matchAll(/\(([^)]*)\)/g)].reverse()) { const v = digits(c[1]).map((x) => x - 1), f = [0, 1, 2, 3]; v.forEach((x, i) => { f[x] = v[(i + 1) % v.length]; }); for (let i = 0; i < 4; i++) p[i] = f[p[i]]; } return p; };
const BIG = { S_4: gen([cyc('(1 2 3 4)'), cyc('(1 2)')]), S_3: gen([cyc('(1 2 3)'), cyc('(1 2)')]), A_4: gen([cyc('(1 2 3)'), cyc('(1 2)(3 4)')]), D_4: gen([cyc('(1 2 3 4)'), cyc('(1 3)')]) }; assert.deepEqual(Object.values(BIG).map((G) => G.n), [24, 6, 12, 8]);
each('normal-or-not', (q) => str(q, tf(items(q).map((s) => {
  const [g, big] = maths(s), G = BIG[big], H = gen(g.replace('\\langle ', '').replace(' \\rangle', '').split(', ').map((x) => cyc(x.replace(/\\;/g, ' ')))).E.map((p) => G.E.findIndex((x) => x.join() === p.join())); assert.ok(!H.includes(-1), s); return span(0, G.n - 1).every((x) => { const l = H.map((h) => G.M[x][h]).sort().join(), r = H.map((h) => G.M[h][x]).sort().join(); return l === r; }); // left coset = right coset
}))), 120);
const grpEv = (t, env) => { if (!/ = /.test(t)) return undefined; return eqIn(env.G, t, env); }, inGroup = (names, ok = () => true) => () => GS.flatMap((G) => envs(G, names).map((e) => ({ ...e, more: { G } }))).filter(ok);
/** Rings: 2x2 matrices mod 2 and mod 3 in part, and Z mod n, with 0 and 1. */
const ring = (E, add, mul, zero, one) => ({ E, add, mul, zero, one }), Zr = (n) => ring(span(0, n - 1), (a, b) => (a + b) % n, (a, b) => (a * b) % n, 0, 1), M2 = ring(tuples([0, 1], 4).map((m) => m.join('')), (a, b) => [...a].map((x, i) => (n0(x) + n0(b[i])) % 2).join(''), (a, b) => { const [p, q, r, s] = [...a].map(n0), [t, u, v, w] = [...b].map(n0); return [p * t + q * v, p * u + q * w, r * t + s * v, r * u + s * w].map((x) => x % 2).join(''); }, '0000', '1001'), RINGS = [Zr(5), Zr(6), Zr(7), M2];
const ringVal = (X, s, env) => { const T = s.match(/\^\{-1\}|[a-z]|\d|[()+-]/g); let i = 0; const atom = () => { const t = T[i++]; let v; if (t === '(') { v = sum(); assert.equal(T[i++], ')'); } else v = t === '0' ? X.zero : t === '1' ? X.one : env[t]; if (v === undefined) throw new Error(`no value for ${t} in ${s}`); if (T[i] === '^{-1}') { i++; v = X.E.find((y) => X.mul(y, v) === X.one); } return v; }, prod = () => { let v = atom(); while (i < T.length && !/[)+-]/.test(T[i])) v = X.mul(v, atom()); return v; }, sum = () => { let v = prod(); while (/^[+-]$/.test(T[i] ?? '')) { const o = T[i++], w = prod(); v = X.add(v, o === '+' ? w : X.E.find((y) => X.add(y, w) === X.zero)); } return v; }; const v = sum(); assert.equal(i, T.length, s); return v; };
const ringEv = (t, env) => { if (!/ (=|\\ne) /.test(t)) return undefined; const p = t.split(/ (?:=|\\ne) /).map((s) => ringVal(env.X, s, env)); return /\\ne/.test(t) ? p[0] !== p[1] : p.every((x) => x === p[0]); };
const inRing = (names, ok, Rs = RINGS) => () => Rs.flatMap((X) => tuples(X.E, names.length).map((v) => ({ ...Object.fromEntries(names.map((n, i) => [n, v[i]])), more: { X } }))).filter((e) => ok(e, e.more.X)), unit = (X, a) => X.E.some((y) => X.mul(y, a) === X.one);
const cosets = (names) => () => GS.flatMap((G) => span(0, G.n - 1).map((g) => { const H = [G.e]; for (let x = g; x !== G.e; x = G.M[x][g]) H.push(x); return H; }).filter((H) => span(0, G.n - 1).every((x) => H.every((h) => H.includes(G.M[G.M[x][h]][G.inv[x]])))).flatMap((H) => tuples(H, 2).flatMap(([n, m]) => tuples([0, 2, 5], 2).map(([a, b]) => ({ a, b, n, m, c: G.M[a][n], d: G.M[b][m], N: 0, more: { G, H } }))))).map((e) => { void names; return e; });
const cosEv = (t, env, m) => { let k; if (t === m.N || t === `${m.a}${m.b}${m.N}`) return undefined; if ((k = t.match(/^(.*) \\in ([A-Z])$/))) return k[1].split(', ').every((w) => env.H.includes(wordIn(env.G, w, env))); return / = /.test(t) && !t.includes(m.N ?? '#') ? eqIn(env.G, t, env) : undefined; };
proofs('prove-by-the-rules', [
  { claim: R`In every group $(ab)^{-1} = b^{-1}a^{-1}$.`, models: inGroup(['a', 'b']), el: [], ev: grpEv }, { claim: 'Let a subgroup $H$ have exactly two left cosets. Then $gH = Hg$ for every $g$.', words: true },
  { claim: R`Let $N$ be a normal subgroup, $c = an$ and $d = bm$ with $n, m \in N$. Then $cd$ lies in the coset $abN$.`, models: cosets(), el: [], ev: cosEv },
  { claim: 'In a ring, let $a$ have an inverse. If $ab = 0$, then $b = 0$.', models: inRing(['a', 'b'], (e, X) => unit(X, e.a) && X.mul(e.a, e.b) === X.zero), el: [], ev: ringEv },
  { claim: R`Let a ring have no zero divisors, and let $a \ne 0$. If $ab = ac$, then $b = c$.`, models: inRing(['a', 'b', 'c'], (e, X) => e.a !== X.zero && X.mul(e.a, e.b) === X.mul(e.a, e.c), [Zr(5), Zr(7)]), el: [], ev: ringEv },
  { claim: 'Exactly half of the $#!$ permutations of $#$ objects are even.', words: true },
  { claim: R`Let $r$ be a turn and $s$ a reflection with $ss = e$ and $srs = r^{-1}$. Then $sr^{#}s = r^{-#}$.`, models: inGroup(['r', 's'], (e) => eqIn(e.more.G, 'ss = e', e) && eqIn(e.more.G, 'srs = r^{-1}', e)), el: [], ev: grpEv },
], { n: 100 });
proofs('unlawful-steps', [
  { claim: R`In every group, $ax = b$ gives $x = ba^{-1}$.`, models: inGroup(['a', 'x', 'b'], (e) => eqIn(e.more.G, 'ax = b', e)), el: [], ev: grpEv },
  { claim: R`In $\mathbb{Z}_{#}$, $#x = #y$ gives $x = y$.`, words: [null, null, /^(?!As \$)/, null] },
  { claim: R`Let $H$ be any subgroup, $c = ah$ and $d = bk$ with $h, k \in H$. Then $cd \in abH$.`, words: [null, /^(?!Exchange)/, null, null] },
  { claim: R`In every group, $a^{#} = e$ and $b^{#} = e$ give $(ab)^{#} = e$.`, words: [null, /^(?!Collect)/, null] }, { claim: R`If a $2 \times 2$ matrix has $A^{#} = 0$, then $A = 0$.`, words: [null, /^(?!A product is)/, null] },
  { claim: 'In a ring, let $a$ have an inverse. If $ba = 0$, then $b = 0$.', words: [/on the right by .*: \$\(/, /^Regroup: \$\w\(/, / is \$1\$/] },
], { n: 300 });
each('unlawful-steps', (q) => { const m = q.claim.match(/^In \$\\mathbb\{Z\}_\{(\d+)\}\$, \$(\d+)/); if (!m) return; const [n, a] = m.slice(1).map(n0), [x, y] = get(q.steps[0], /\\cdot (\d+) = (\d+)\$/).map(n0); assert.equal(a * x, y); assert.ok(y % n === 0 && x % n !== 0); });
void R; covered(34, 36);
