// Checks of the hard levels in p.js, from the words of each question. Proofs with numbers are run on many values, line by
// line. Groups, classes and permutations are multiplied out. Ideals are tested by division and by their zeros.
// Checked against patterns written by hand, and not by a model: the steps of pull-the-cover-back, least-combination and
// no-map-onto-the-subsets, the letters of a-map-on-the-classes[1], and which line of a proof to order needs which.
import { assert, bad, brokenAt, each as run, get, holds, items, kit, maths, only, span, str, tf, value } from './dkit.js';

const CHECK = {}, each = (id, check, n) => { CHECK[id] = check; run(id, check, n); };
const N = Number, needs = (q, table) => { const hit = table.filter(([re]) => re.test(q.claim)); assert.equal(hit.length, 1, q.claim); assert.deepEqual(q.needs ?? q.lines.map((_, i) => (i ? [i - 1] : [])), hit[0][1], q.claim); hit[0].slice(2).forEach((re, i) => assert.match(q.lines[i], re)); };
/** The first line that fails for some values, when the lines before it hold for them. */
const firstBad = (envs, lines) => { let at = Infinity; for (const e of envs) { const i = lines.findIndex((f) => !f(e)); if (i >= 0) at = Math.min(at, i); } return at === Infinity ? -1 : at; };

// ---------- 17
each('a-claim-that-carries', (q, at) => {
  let m, seq, next, top; if ((m = q.ask.match(/x_n = \\frac\{(\d+)\}\{1\^2\} \+ \\frac\{\1\}\{2\^2\} \+ \\dots \+ \\frac\{\1\}\{n\^2\}/))) { const a = N(m[1]); next = (x, n) => x + a / (n + 1) ** 2; seq = [a]; top = 2500; } else { const [s, p, k] = get(q.ask, /x_1 = (\d+)\$ and \$x_\{n\+1\} = (\d)x_n \+ (\d*)n\$/).map((x) => (x === '' ? 1 : N(x))); next = (x, n) => p * x + k * n; seq = [s]; top = Math.floor((44 * Math.log(2)) / Math.log(p)); }
  for (let n = 1; n < top; n++) seq.push(next(seq[n - 1], n));
  const kind = (s) => { const [e] = get(s, /^\$x_n \\le (.*)\$$/), b = (n) => value(e, { n }), T = 1e-12; for (let n = 1; n <= top; n++) if (seq[n - 1] > b(n) + T * 100) return 'F'; for (let n = 1; n < top; n++) if (next(b(n), n) > b(n + 1) + T) return 'T'; return 'C'; };
  if (at) str(q, items(q).map(kind).join('')); else only(q, (o) => kind(o) === 'C');
}, 60);

// ---------- 19
each('no-map-onto-the-subsets', (q, at) => {
  if (!at) return needs(q, [[/^No map/, [[], [0], [1], [2], [2], [3, 4]], /any map/, /\\notin/, /^Suppose/, /^If \$\w \\in/, /^If \$\w \\notin/, /^So no element/], [/^No list/, [[], [0], [1], [2], [2], [3, 4]], /be given/, /^Define/, /^Suppose/, /^If/, /^If/, /^So/]]);
  const fin = /finite subsets/.test(q.claim), not = /cannot/.test(q.claim), k = N(get(q.claim, /= \\\{(\d+), /)[0]); assert.ok(q.claim.includes(`\\{${k}, ${2 * k}, ${3 * k}, \\dots\\}`)); q.lines.forEach((l) => { if (/(?:Every|Give each|all|So the) (?:finite )?subsets? /.test(l) && !/differ/.test(l)) assert.equal(/finite subset/.test(l), fin, l); });
  const way = [/hold the first/, /weight/, /exactly \$n\$ members/, /sequence of digits/, /^Suppose that/].findIndex((re) => re.test(q.lines[0])); assert.equal(way === 4, not); assert.ok(way >= 0);
  bad(q, [fin ? -1 : 2, fin ? -1 : 1, fin ? -1 : 3, 4, fin ? 3 : -1][way]);
}, 60);

// ---------- 20
const limitLines = (q) => {
  const [F, c] = get(q.claim, /f\(x\) = ([^$]+)\$ tends to \$f\((\w)\)\$/), f = (x) => value(F, { x }), L = q.lines, d = get(L[0], /(\\frac\{\\varepsilon\}\{.*\}|\\varepsilon\(.*\))\$\.$/)[0], capped = /smaller of \$1\$/.test(L[0]), envs = [];
  if (d.includes('x')) { assert.equal(L[0].indexOf('Take $x$'), -1); return 0; }
  for (const C of [-37, -4, -0.5, 0, 0.3, 6, 50]) for (const E of [0.01, 1, 40, 5000]) { const D = Math.min(capped ? 1 : Infinity, value(d, { varepsilon: E, [c]: C })); for (const t of [-0.999, -0.3, 0.5, 0.999]) envs.push({ varepsilon: E, delta: D, [c]: C, x: C + t * D, f }); }
  const ok = (t) => (e) => holds(t, e, 'f'), all = (...a) => (e) => a.every((f2) => f2(e));
  const m1 = maths(L[1]), m2 = maths(L[2]), m3 = maths(L[3]), m4 = maths(L[4]), m5 = maths(L[5]);
  return firstBad(envs, [() => true, all(ok(m1[1]), ok(m1[2]), ok(m1[3])), all(ok(`${m2[0]} = ${m2[1]}`), ok(m2[2]), ok(m2[3])), (e) => { const [l, r] = m3[0].split(' = '); return Math.abs(value(l, e, 'f') - value(r, e, 'f')) < 1e-7 * (1 + e.f(Math.abs(e.x) + 1)); }, ok(m4[0]), all(ok(m5[0]), () => !/serves all/.test(L[5]))]);
};
each('a-limit-at-every-point', (q, at) => { const i = limitLines(q); if (at) return bad(q, i); assert.equal(i, -1); needs(q, [[/tends to/, [[], [0], [1], [1], [2], [3, 4]]]]); }, 50);

// ---------- 33
const S3 = kit.allPerms(3).map((p) => (p.p ? p : kit.P(p))), K = kit.key, table = [];
const add = (els, mul, inv, target, tmul, tinv, e, phi) => table.push({ els, mul, inv, target, tmul, tinv, e, phi });
for (const m of [2, 4, 6, 12]) for (const n of [2, 3, 4, 6, 12]) for (let k = 0; k < n; k++) if ((k * m) % n === 0) add(span(0, m - 1), (a, b) => (a + b) % m, (a) => (m - a) % m, span(0, n - 1), (a, b) => (a + b) % n, (a) => (n - a) % n, 0, (x) => (k * x) % n);
{ const id = S3.find((p) => p.p.every((x, i) => x === i)), sign = (p) => (p.p[0] > p.p[1]) ^ (p.p[0] > p.p[2]) ^ (p.p[1] > p.p[2]); add(S3, kit.perm, kit.pinv, S3, kit.perm, kit.pinv, id, (x) => x); add(S3, kit.perm, kit.pinv, [0, 1], (a, b) => a ^ b, (a) => a, 0, sign); add(S3, kit.perm, kit.pinv, [0, 1], (a, b) => a ^ b, (a) => a, 0, () => 0); }
const generated = (G, xs) => { const one = G.mul(G.els[0], G.inv(G.els[0])), S = new Map([[K(one), one]]); for (let grew = true; grew;) { grew = false; for (const a of [...S.values()]) for (const b of xs) { const c = G.mul(a, b); if (!S.has(K(c))) { S.set(K(c), c); grew = true; } } } return S; };
const normals = (G) => { const seen = new Map(); for (const a of G.els) for (const b of G.els) { const S = generated(G, [a, b]); if (G.els.every((g) => [...S.values()].every((n) => S.has(K(G.mul(G.mul(g, n), G.inv(g))))))) seen.set([...S.keys()].sort().join(), S); } return [...seen.values()]; };
table.forEach((G) => { G.N = normals(G); G.K = new Map(G.els.filter((x) => K(G.phi(x)) === K(G.e)).map((x) => [K(x), x])); });
each('a-map-on-the-classes', (q, at) => {
  if (at === 0) return needs(q, [[/well-defined, injective/, [[], [0], [1], [2], [3], [4]], /^Suppose that/, /is the kernel/, /is a map on/, /^Now that \$f\$ is a map/, /is a homomorphism/, /is injective\.$/]]);
  if (at === 1) { const [G] = get(q.ask, /with kernel \$(\w)\$/), g = (s) => s.replaceAll(G, 'G'); return str(q, items(q).map(g).map((s) => (s.includes('f(') ? 'F' : /^\$(\w)G = G\1\$$/.test(s) || /^\$\w \\in G\$, so \$(\w)\w\1\^\{-1\} \\in G\$$/.test(s) ? 'N' : /\wG = \wG/.test(s) ? 'C' : /\\in G/.test(s) && /= e/.test(s) ? 'D' : /^\$\\varphi\(\w+(?:\^\{-1\})?\w*\^?(?:\{-1\})?\) = \\varphi/.test(s) ? 'M' : assert.fail(s))).join('')); }
  const [Kn, M, rel, what] = get(q.claim, /with kernel \$(\w)\$, and \$(\w)\$ a normal subgroup with \$(.*?)\$\. Then .* well-defined, (injective|bijective)/), sub = (A, B) => [...A.keys()].every((x) => B.has(x)), T = rel.replaceAll(Kn, 'k').replaceAll(M, 'n'), fits = { 'n = k': (A, B) => sub(A, B) && sub(B, A), 'n \\subseteq k': sub, 'k \\subseteq n': (A, B) => sub(B, A) }[T]; assert.ok(fits, T);
  const envs = table.flatMap((G) => G.N.filter((A) => fits(A, G.K)).flatMap((A) => G.els.flatMap((a) => G.els.map((b) => ({ G, A, a, b }))))), x = ({ G, a, b }) => G.mul(G.inv(b), a), inN = (e) => e.A.has(K(x(e))), inK = (e) => e.G.K.has(K(x(e))), eq = (e) => K(e.G.phi(e.a)) === K(e.G.phi(e.b)), one = (e) => K(e.G.phi(x(e))) === K(e.G.e), onto = ({ G }) => new Set(G.els.map((y) => K(G.phi(y)))).size === G.target.length;
  const same = /Then \$(\w) = \w\$\.$/.test(q.lines[0]); // lines 1 to 3 start from aN = bN, lines 4 to 6 from equal values
  bad(q, firstBad(envs, [(e) => !inN(e) || !same || K(e.a) === K(e.b), (e) => !inN(e) || (inK(e) && one(e)), (e) => !inN(e) || eq(e), (e) => !eq(e) || one(e), (e) => !eq(e) || (inK(e) && inN(e)), (e) => (!eq(e) || inN(e)) && (what === 'injective' || onto(e))]));
}, 60);

const cycles = (s) => { const p = [0, 1, 2, 3, 4]; for (const [, c] of s.matchAll(/\(([\d\\ ]+)\)/g)) { const a = c.match(/\d/g).map(N); a.forEach((x, i) => { p[x] = a[(i + 1) % a.length]; }); } return p; }, after = (p, q) => q.map((x) => p[x]); // first q, then p
const turn = (n) => { const r = span(0, n - 1).map((i) => (i + 1) % n), s = span(0, n - 1).map((i) => (n - i) % n), id = span(0, n - 1); return (word, f) => (word.match(/r\^\{\d+\}|r|s|f|e/g)).reduce((acc, t) => { let w = t === 'e' ? id : t === 's' ? s : t === 'f' ? f : r; if (t.includes('^')) { const k = N(t.match(/\d+/)[0]); w = id; for (let i = 0; i < k; i++) w = after(w, r); } return after(acc, w); }, id); };
each('product-of-classes', (q, at) => {
  if (!at) {
    const [h, a, b] = get(q.ask, /H = \\\{e, (.*?)\\\}\$, \$a = (.*?)\$ and \$b = (.*?)\$/).map(cycles), cls = (p) => [String(p), String(after(p, h))].sort().join('|'), ab = cls(after(a, b)); assert.notEqual(String(h), '0,1,2,3,4'); assert.equal(String(after(h, h)), '0,1,2,3,4');
    return only(q, (o) => { const [c, d] = get(o, /^\$a' = (.*?)\$, \$b' = (.*?)\$$/).map(cycles); return cls(c) === cls(a) && cls(d) === cls(b) && cls(after(c, d)) !== ab; });
  }
  const [n, f] = get(q.ask, /has \$(\d+)\$ sides.*Let \$f = (.*?)\$/), w = turn(N(n)), F = w(f), g = (s) => w(s, F), cls = (p) => [String(p), String(after(p, F))].sort().join('|'); assert.equal(String(g('sr')), String(g(`r^{${N(n) - 1}}s`)));
  str(q, tf(items(q).map((s) => { let m; if ((m = s.match(/^\$(.*)\$ and \$(.*)\$ lie in one class \$gH\$$/))) return cls(g(m[1])) === cls(g(m[2])); const [u, v] = get(s, /^\$(.*)H = H(.*)\$$/); assert.equal(u, v); return cls(g(u)) === [String(g(u)), String(after(F, g(u)))].sort().join('|'); })));
}, 120);

// ---------- 34
each('least-combination', (q, at) => {
  const L = [/positive numbers/, /0 \\le r </, /is a combination of/, (ls) => /combination of/.test(ls[2]) && /the least positive one/.test(ls[3]), null, (ls) => /^Every common divisor/.test(ls[4]) && !/only integers/.test(ls[5])];
  const soft = [...L]; soft[2] = null; // leaving the remark out of line 3 is no error in line 3
  const [a, b, u, v] = get(q.claim, /^Positive integers \$(\w)\$ and \$(\w)\$ have integers \$(\w)\$ and \$(\w)\$/), qn = get(q.lines[1], /= (q)/)[0]; let m;
  if ((m = q.lines[2].match(/\$r = ([^$]*)\$, so/))) for (const [A, B, U, V, Q] of [[12, 7, 3, -5, 4], [5, 9, -2, 3, 1]]) assert.ok(holds(`${m[1]}`, { [a]: A, [b]: B, [u]: U, [v]: V, [qn]: Q })); // both sides of the calculation agree
  if (at) return bad(q, brokenAt(soft, q)); assert.equal(brokenAt(L, q), -1); needs(q, [[/gcd/, [[], [0], [1], [2], [0], [3, 4]]]]);
}, 60);

// ---------- 35
each('too-steep-for-one-delta', (q, at) => {
  const [F] = get(q.claim, /^\$f\(x\) = ([^$]+)\$ is not/), f = (x) => value(F, { x }), L = q.lines, E = N(get(L[0], /\\varepsilon = (\d+)\$/)[0]), [X] = get(`${L[0]} ${L[1]}`, /\$x = ([^$]+)\$/), [Y] = get(L[1], /\$y = ([^$]+)\$/), first = L[4].match(/[Tt]he first term is \$([^$]+)\$/)?.[1];
  const envs = [0.001, 0.01,0.1, 1, 5].map((delta) => { const x = value(X, { delta }); return { delta, x, y: value(Y, { delta, x }), f }; }), near = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(a)), [l, r] = maths(L[3])[0].split(' = ');
  const i = firstBad(envs, [() => true, () => true, (e) => Math.abs(e.x - e.y) < e.delta - 1e-12 && holds(maths(L[2])[0], e), (e) => near(value(l, e, 'f'), value(r, e, 'f')), (e) => (!first || near(value(first, e), value(r.split(/ [+-] /)[0], e))) && f(e.y) - f(e.x) > E, () => !/not continuous/.test(L[5])]);
  if (at) return bad(q, i); assert.equal(i, -1); needs(q, [[/uniformly/, [[], [0], [1], [1], [3], [2, 4]]]]);
}, 60);
each('small-steps-far-away', (q, at) => {
  if (!at) {
    const a = N(q.claim.match(/\\frac\{(\d+)\}\{1\}/)?.[1] ?? (q.claim.match(/\\sqrt\{(\d*)n\}/)[1] || 1)), sum = /\\frac/.test(q.claim), x = (n) => (sum ? span(1, n).reduce((s, i) => s + a / i, 0) : Math.sqrt(a * n)), far = sum ? 2 : 4, [gap] = get(q.lines[4], /at least \$(.*?)\$ apart/), l = get(q.claim, sum ? /sums \$(\w)_n/ : /sequence \$(\w)_n/)[0];
    for (const n of [1, 2, 5, 40, 700]) { assert.ok(x(far * n) - x(n) >= value(gap) - 1e-9); assert.ok(kit.near(x(n + 1) - x(n), value(get(q.lines[0], /is \$([^$]+)\$, and this goes to/)[0], { n }))); } assert.ok(q.lines[1].includes(`$${l}_{${far}N}$`)); return needs(q, [[/steps that go to/, [[], [], [1], [2], [0, 3]]]]);
  }
  const [s] = get(q.ask, /x_n = (.*?)\$, with/), body = s.replace(/\\(sin|ln|max)/g, '$1'), m = body.match(/^(sin|ln)?(.*)$/), inner = m[1] === 'ln' ? m[2].replace(/^\(|\)$/g, '') : m[2], x = body.startsWith('max') ? ((c, d) => (n) => Math.max(c - n, d))(...get(body, /^max\((\d+) - n, (-?\d+)\)$/).map(N)) : (n) => { const v = value(inner, { n }); return m[1] ? Math[m[1] === 'ln' ? 'log' : 'sin'](v) : v; };
  const at0 = 1e9, ks = [1, 2, 3, 50, 1000, 1e5, 3e5, 1e7, 1e9, 1e11, 1e13], step = [1, 2, 7].every((k) => Math.abs(x(at0 + k) - x(at0)) < 1e-2), cauchy = ks.every((k) => Math.abs(x(at0 + k) - x(at0)) < 1e-2), bounded = Math.max(...ks.map((k) => Math.abs(x(k)))) < Math.max(...span(1, 100).map((k) => Math.abs(x(k)))) + 5, still = span(5000, 5010).every((n) => x(n) === x(5000));
  const say = { '\\forall\\varepsilon\\existsN\\foralln\\geN:|x_{n+1}-x_n|<\\varepsilon': step, '\\forallk\\forall\\varepsilon\\existsN\\foralln\\geN:|x_{n+k}-x_n|<\\varepsilon': step, '\\forall\\varepsilon\\existsN\\forallk\\foralln\\geN:|x_{n+k}-x_n|<\\varepsilon': cauchy, '\\forall\\varepsilon\\existsN\\forallm,n\\geN:|x_m-x_n|<\\varepsilon': cauchy, '\\exists\\varepsilon\\forallN\\existsm,n\\geN:|x_m-x_n|\\ge\\varepsilon': !cauchy, '\\existsN\\forall\\varepsilon\\foralln\\geN:|x_{n+1}-x_n|<\\varepsilon': still, '\\existsc\\foralln:|x_n|\\lec': bounded };
  str(q, tf(items(q).map((t) => { const k = maths(t)[0].replace(/ /g, ''); assert.ok(k in say, k); return say[k]; })));
}, 120);

// ---------- 37
each('pull-the-cover-back', (q, at) => {
  if (!at) return needs(q, [[/ is compact\.$/, [[], [0], [0], [1, 2], [3], [4]], /^Let open sets/, /is open/, /cover/, /finitely many of the open sets/, /^Each/, /^So/], [/ is bounded on /, [[], [0], [0], [1, 2], [3], [4]], /^For each integer \$n/, /is open/, /cover/, /finitely many of the open sets/, /inside each other/, /bounded/]]);
  const says = [[/images \$\w\(\w_i\)\$ of these are open/, 'image'], [/is the preimage of some open set/, 'lift'], [/^For each .* keep one of the open sets.* These finitely many/, 'choice'], [/^Every point of \$\w\$ lies in one of the finitely many/, 'beyond']];
  const known = get(q.claim, /\$(\w) \\subseteq \w\$ is compact/)[0]; // a finite subcover may be taken only of a cover of this set
  bad(q, q.lines.findIndex((l) => says.some(([re]) => re.test(l)) || (/^As \$\w\$ is compact/.test(l) && !(l.startsWith(`As $${known}$ is compact`) && (new RegExp(`cover \\$${known}\\$\\.$`).test(l))))));
}, 60);

// ---------- 40, 41: the same hard proofs without a chapter to give them away
const WHICH = [[/not uniformly continuous/, 'too-steep-for-one-delta', 1], [/ tends to /, 'a-limit-at-every-point', 1], [/\\gcd/, 'least-combination', 1], [/ is compact|is bounded on/, 'pull-the-cover-back', 1], [/homomorphism/, 'a-map-on-the-classes', 2], [/subsets of \$\w = |power set|^No list/, 'no-map-onto-the-subsets', 1]];
const hard = (q) => { const hit = WHICH.filter(([re]) => re.test(q.claim)); assert.equal(hit.length, 1, q.claim); CHECK[hit[0][1]](q, q.kind === 'flaw' ? hit[0][2] : 0); };
run('final-examination', (q, at) => { assert.ok(['flaw', 'order'].includes(q.kind)); if (at === 2) hard(q); }, 80); // the first two rungs are families that v1.js checks
run('exam-judge-a-proof', (q, at) => { assert.equal(q.kind, 'flaw'); if (at === 2) hard(q); }, 80);

// ---------- 39
const poly = (s) => { // x and y, integer coefficients, brackets with powers: a map from "i,j" to the coefficient
  const T = s.match(/\d+|[xy()+^-]/g); let i = 0; const mul = (a, b) => { const o = {}; for (const [k, u] of Object.entries(a)) for (const [l, v] of Object.entries(b)) { const [p, q] = k.split(',').map(N), [r, t] = l.split(',').map(N), z = `${p + r},${q + t}`; o[z] = (o[z] ?? 0) + u * v; } return o; }, plus = (a, b, c) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = (o[k] ?? 0) + c * v; return o; };
  const atom = () => { const t = T[i++]; let a; if (t === '(') { a = sum(); assert.equal(T[i++], ')'); } else a = t === 'x' ? { '1,0': 1 } : t === 'y' ? { '0,1': 1 } : { '0,0': N(t) }; if (T[i] === '^') { i++; const n = N(T[i++]); let p = { '0,0': 1 }; for (let k = 0; k < n; k++) p = mul(p, a); a = p; } return a; }, prod = () => { let a = atom(); while (i < T.length && !['+', '-', ')'].includes(T[i])) a = mul(a, atom()); return a; }, sum = () => { let a = prod(); while (T[i] === '+' || T[i] === '-') { const c = T[i++] === '+' ? 1 : -1; a = plus(a, prod(), c); } return a; };
  const p = sum(); assert.equal(i, T.length, s); return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== 0));
};
const row = (s) => { const p = poly(s), o = []; for (const [k, v] of Object.entries(p)) { const [i, j] = k.split(',').map(N); assert.equal(j, 0); o[i] = v; } return Array.from(o, (v) => v ?? 0); }, rest = (a, b) => { const r = a.map(N); while (r.length >= b.length) { const c = r.at(-1) / b.at(-1); b.forEach((v, i) => { r[r.length - b.length + i] -= c * v; }); r.pop(); } return r; }, zero = (r) => r.every((v) => v === 0), eval1 = (a, x) => a.reduceRight((s, v) => s * x + v, 0);
each('ideal-or-radical', (q, at) => {
  if (!at) {
    const J = get(q.ask, /J = \((.*?)\)\$/)[0].split(', ').map((g) => { const k = Object.keys(poly(g)); assert.equal(k.length, 1); return k[0].split(',').map(N); }), V = [0, 1, -1, 2, -3, 1.5, 0.4, 5].flatMap((x, _, a) => a.map((y) => [x, y])).filter(([x, y]) => J.every(([i, j]) => x ** i * y ** j === 0));
    return str(q, items(q).map((s) => { const p = Object.entries(poly(maths(s)[0])).map(([k, c]) => [...k.split(',').map(N), c]); if (p.every(([i, j]) => J.some(([a, b]) => i >= a && j >= b))) return 'J'; return V.every(([x, y]) => Math.abs(p.reduce((t, [i, j, c]) => t + c * x ** i * y ** j, 0)) < 1e-9) ? 'R' : 'N'; }).join(''));
  }
  const [F] = get(q.ask, /^Let \$J = \((.*)\)\$ in/), f = row(F), roots = new Set(); for (const [t] of (F.startsWith('(') || /^x[(^]/.test(F) || F === 'x' ? F : `(${F})`).matchAll(/\([^()]*\)|x(?:\^\d)?/g)) { const p = row(t.startsWith('(') ? t.slice(1, -1) : 'x'); if (p.length === 2) roots.add(-p[0] / p[1]); else { const D = p[1] ** 2 - 4 * p[2] * p[0]; if (D >= 0) [1, -1].forEach((s) => roots.add((-p[1] + s * Math.sqrt(D)) / (2 * p[2]))); } }
  const R = [...roots], inRad = (g) => { let p = [1]; for (let i = 1; i < f.length; i++) { const o = Array(p.length + g.length - 1).fill(0); p.forEach((u, a) => g.forEach((v, b) => { o[a + b] += u * v; })); p = rest(o, f); while (p.length < f.length - 1) p.push(0); } return zero(p); };
  const bare = !inRad(R.reduce((p, x) => { const o = [...Array(p.length + 1)].fill(0); p.forEach((v, i) => { o[i + 1] += v; o[i] -= x * v; }); return o; }, [1]).map((v) => Math.round(v * 1e6) / 1e6)); // is the product over the real zeros in the radical?
  str(q, tf(items(q).map((s) => { let m; if ((m = s.match(/^\$V\(J\)\$ has \$(\d+)\$ points?$/))) return R.length === N(m[1]); if (s === '$I(V(J)) = \\sqrt{J}$') return !bare; if (s === '$I(V(J)) = \\mathbb{R}[x]$') return !R.length; const [g, where] = get(s, /^\$(.*) \\in (J|\\sqrt\{J\}|I\(V\(J\)\))\$$/), p = row(g); return where === 'J' ? zero(rest(p, f)) : where === '\\sqrt{J}' ? inRad(p) : R.every((x) => Math.abs(eval1(p, x)) < 1e-6); })));
}, 120);
