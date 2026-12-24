// Checks of the deeper pass, chapters 15 and 16. Statements and proofs about relations are tried on every relation of
// the right kind on a small set; the ones about numbers on small whole numbers.
// Not checked by machine: the wording of steps and reasons.
import { assert, covered, each, get, items, maths, span, str, tf, tuples } from './dkit.js';
import { S, evalSet, fnsBetween, proofs, subsetsOf } from './model.js';

const R = String.raw, U = [1, 2, 3], pairs = tuples(U, 2), n0 = (s) => Number(s);
const all = subsetsOf(pairs).map((s) => { const k = new Set(s.m.keys()); return (a, b) => k.has(`(${a},${b})`); });
const refl = (r) => U.every((a) => r(a, a)), sym = (r) => pairs.every(([a, b]) => !r(a, b) || r(b, a)), anti = (r) => pairs.every(([a, b]) => a === b || !(r(a, b) && r(b, a))), T3 = tuples(U, 3), trans = (r) => T3.every(([a, b, c]) => !(r(a, b) && r(b, c)) || r(a, c));
const eq = all.filter((r) => refl(r) && sym(r) && trans(r)), cls = (r, a) => U.filter((x) => r(x, a)).join('');

// ---------- 15
const equiv = (r) => refl(r) && sym(r) && trans(r);
const FACTS = [ // the words of each statement, and the same thing said to the machine
  [/^a relation that is symmetric and transitive is reflexive$/, () => all.every((r) => !(sym(r) && trans(r)) || refl(r))],
  [/exactly when \$\[\w\] = \[\w\]\$$/, () => eq.every((r) => pairs.every(([a, b]) => r(a, b) === (cls(r, a) === cls(r, b))))],
  [/any two classes are equal or share no element$/, () => eq.every((r) => pairs.every(([a, b]) => cls(r, a) === cls(r, b) || ![...cls(r, a)].some((x) => cls(r, b).includes(x))))],
  [/all its classes have the same size$/, () => eq.every((r) => new Set(U.map((a) => cls(r, a).length)).size === 1)],
  [/^the pairs that lie in both/, () => eq.every((r) => eq.every((s) => equiv((a, b) => r(a, b) && s(a, b))))],
  [/^the pairs that lie in at least one/, () => eq.every((r) => eq.every((s) => equiv((a, b) => r(a, b) || s(a, b))))],
  [/is surjective onto the set of classes$/, () => eq.every((r) => { const C = new Set(U.map((a) => cls(r, a))); return [...C].every((c) => U.some((a) => cls(r, a) === c)); })],
  [/\[\w\]\$ is injective$/, () => eq.every((r) => new Set(U.map((a) => cls(r, a))).size === U.length)],
  [/^if \$\w\$ is a function on \$\w\$, then "/, () => tuples(U, 3).every((f) => equiv((a, b) => f[a - 1] === f[b - 1]))],
  [/^a relation can be both symmetric and antisymmetric$/, () => all.some((r) => sym(r) && anti(r))],
  [/^a relation on a non-empty set can be reflexive and contain no pairs$/, () => all.some((r) => refl(r) && !pairs.some(([a, b]) => r(a, b)))],
  [/^if every element is related to something, and/, () => all.every((r) => !(sym(r) && trans(r) && U.every((a) => U.some((b) => r(a, b)))) || refl(r))],
  [/then nothing is related to both$/, () => eq.every((r) => pairs.every(([a, b]) => r(a, b) || !U.some((c) => r(c, a) && r(c, b))))],
].map(([re, f]) => [re, f()]);
const facts = (table) => (q) => str(q, tf(items(q).map((s) => { const hit = table.filter(([re]) => re.test(s)); assert.equal(hit.length, 1, s); return hit[0][1]; })));
each('what-the-axioms-give', facts(FACTS), 80);

const rels = (list, need = () => true) => () => list.flatMap((r) => pairs.filter(([a, b]) => need(r, a, b)).map(([a, b]) => ({ U: S(U), A: S(U), a, b, more: { rel: r } }))), noAB = (f) => () => f().map(({ a, b, ...e }) => e);
const byMap = () => fnsBetween(U, U).map((f) => ({ U: S(U), A: S(U), B: S(U), f, more: { rel: (a, b) => f.at.get(String(a)) === f.at.get(String(b)) } }));
proofs('prove-with-classes', [
  { claim: R`Let $\sim$ be an equivalence relation. If $a \sim b$, then $[a] \subseteq [b]$.`, models: rels(eq, (r, a, b) => r(a, b)), el: U },
  { claim: R`Let $\sim$ be an equivalence relation. If $[a] = [b]$, then $a \sim b$.`, models: rels(eq, (r, a, b) => cls(r, a) === cls(r, b)), el: U },
  { claim: R`Let $\sim$ be an equivalence relation. If $[a] \cap [b] \ne \emptyset$, then $a \sim b$.`, models: rels(eq, (r, a, b) => U.some((c) => r(c, a) && r(c, b))), el: U },
  { claim: R`Let $\sim$ be symmetric and transitive on $A$, and let every element be related to something. Then $\sim$ is reflexive.`, models: noAB(rels(all.filter((r) => sym(r) && trans(r) && U.every((a) => U.some((b) => r(a, b)))))), el: U },
  { claim: R`Let $f: A \to B$, and let $a \sim b$ mean $f(a) = f(b)$. Then $\sim$ is transitive.`, models: byMap, el: U },
]);
const small = (names, need, D = [-2, -1, 0, 1, 2, 3]) => () => tuples(D, names.length).map((v) => Object.fromEntries(names.map((l, i) => [l, v[i]]))).filter(need);
const frac = small([...'pqrstu'], (e) => e.q && e.s && e.u && e.p * e.s === e.q * e.r && e.r * e.u === e.s * e.t);
const six = R`Let $q, s, u \ne 0$, $ps = qr$ and $ru = st$. Then $pu = qt$.`, el6 = [-1, 1, 2];
proofs('gaps-in-class-proofs', [
  { claim: R`If $\sim$ is symmetric and transitive on $A$, then $\sim$ is reflexive.`, models: noAB(rels(all.filter((r) => sym(r) && trans(r)))), el: U },
  { claim: R`Let $\sim$ and $\approx$ be equivalence relations. If $a \sim b$ or $a \approx b$, and $b \sim c$ or $b \approx c$, then $a \sim c$ or $a \approx c$.`, models: () => eq.flatMap((r) => eq.flatMap((s) => T3.filter(([a, b, c]) => (r(a, b) || s(a, b)) && (r(b, c) || s(b, c))).map(([a, b, c]) => ({ U: S(U), a, b, c, more: { rel: r, rel2: s } })))), el: U },
  { claim: R`Let $\sim$ be an equivalence relation. If $b \in [a]$, then $[b] \subseteq [a]$.`, models: rels(eq, (r, a, b) => r(b, a)), el: U, gaps: [/^Let \$x|^Let \$\w \\in \[\w\]\$, so/] },
  { claim: six, models: frac, el: el6, gaps: [/^Divide both sides by/] },
], { n: 90 });
proofs('fractions-from-pairs', [
  { claim: six, models: frac, el: el6 },
  { claim: R`If $pb = qa$ and $rd = sc$, then $(pr)(bd) = (qs)(ac)$.`, models: small([...'pqrsabcd'], (e) => e.p * e.b === e.q * e.a && e.r * e.d === e.s * e.c, [-1, 0, 2]), el: el6 },
  { claim: R`If $pb = qa$ and $rd = sc$, then $(ps + qr)bd = (ad + bc)qs$.`, models: small([...'pqrsabcd'], (e) => e.p * e.b === e.q * e.a && e.r * e.d === e.s * e.c, [-1, 0, 2]), el: el6 },
]);
// Classes of a glued square, by joining up the points of the boundary grid until nothing changes.
each('glue-a-square', (q) => {
  const P = maths(q.ask.split(' in the class of: ')[1]).map((t) => get(t, /^\((.*), (.*)\)$/).map((z) => { const m = z.match(/^\\frac\{(\d+)\}\{(\d+)\}$/); return m ? n0(m[1]) / n0(m[2]) : n0(z); })), flip = /\$\(1, 1 - y\)\$/.test(q.ask), both = /\$\(x, 0\)\$ to \$\(x, 1\)\$/.test(q.ask), near = (a, b) => Math.abs(a - b) < 1e-9;
  const glued = ([a, b], [c, d]) => (near(a, 0) && near(c, 1) && near(d, flip ? 1 - b : b)) || (both && near(b, 0) && near(d, 1) && near(a, c));
  const D = [...new Set(P.flat().flatMap((z) => [z, 1 - z]).concat(0, 1).map((z) => z.toFixed(9)))].map(n0), pts = tuples(D, 2); let id = pts.map((_, i) => i), moved = true; while (moved) { moved = false; pts.forEach((p, i) => pts.forEach((s, j) => { if (id[i] !== id[j] && (glued(p, s) || glued(s, p))) { const [x, y] = [id[i], id[j]]; id = id.map((k) => (k === y ? x : k)); moved = true; } })); }
  str(q, P.map((p) => { const i = pts.findIndex((s) => near(s[0], p[0]) && near(s[1], p[1])); return id.filter((k) => k === id[i]).length; }).join(''));
});

// ---------- 16
each('order-or-not', (q) => str(q, items(q).map((s) => {
  const [rule, on] = get(s, /^(.*?) on (?:the )?(.*)$/), M = maths(on).join(' '), N = span(1, 40), Z = span(-40, 40), num = (t) => t.match(/-?\d+/g)?.map(n0);
  const X = /subsets of/.test(on) ? subsetsOf(span(1, num(M).at(-1))) : /^positive integers/.test(on) ? N : /^non-zero/.test(on) ? Z.filter(Boolean) : /^multiples/.test(on) ? Z.map((x) => x * num(M)[0]) : /^integers from/.test(on) ? span(...num(M)) : /^integers$/.test(on) ? Z : num(M);
  const c = rule.match(/\d+/g)?.map(n0) ?? [], f = /mid/.test(rule) ? (a, b) => b % a === 0 : /subseteq/.test(rule) ? (a, b) => [...a.m.keys()].every((k) => b.m.has(k)) : /\|A\|/.test(rule) ? (a, b) => a.m.size <= b.m.size : /a = b\$ or/.test(rule) ? (/\\le/.test(rule) ? (a, b) => a === b || a + c[0] <= b : (a, b) => a === b || a + c[0] === b) : /< b \+/.test(rule) ? (a, b) => a < b + c[0] : /a < b/.test(rule) ? (a, b) => a < b : /a\^2/.test(rule) ? (a, b) => a * a <= b * b : /\\ge/.test(rule) ? (a, b) => a >= b : /^\$a \\le b\$$/.test(rule) ? (a, b) => a <= b : assert.fail(s);
  const xs = X.length > 40 ? X.filter((_, i) => i % 2 === 0 || i < 40).slice(0, 50) : X, eqv = (a, b) => (a.set ? a.k === b.k : a === b), ok = xs.every((a) => f(a, a)) && xs.every((a) => xs.every((b) => !(f(a, b) && f(b, a)) || eqv(a, b))) && xs.every((a) => xs.every((b) => !f(a, b) || xs.every((d) => !f(b, d) || f(a, d)))); return !ok ? 'N' : xs.every((a) => xs.every((b) => f(a, b) || f(b, a))) ? 'T' : 'P';
}).join('')), 60);
// every partial order on four points whose numbering respects the order, with every non-empty subset
const V = [0, 1, 2, 3], up = V.flatMap((a) => V.filter((b) => b > a).map((b) => [a, b])), posets = span(0, 2 ** up.length - 1).map((m) => { const k = new Set(up.filter((_, i) => (m >> i) & 1).map(String)); return (a, b) => a === b || k.has(`${a},${b}`); }).filter((le) => tuples(V, 3).every(([a, b, c]) => !(le(a, b) && le(b, c)) || le(a, c)));
const cases = posets.flatMap((le) => span(1, 15).map((m) => { const s = V.filter((i) => (m >> i) & 1), ub = V.filter((u) => s.every((x) => le(x, u))); return { le, s, ub, max: s.filter((x) => !s.some((y) => y !== x && le(x, y))), top: s.filter((x) => s.every((y) => le(y, x))), sup: ub.filter((u) => ub.every((w) => le(u, w))) }; }));
const EXT = [
  [/^a greatest element of \$\w\$ is a maximal element/, (c) => c.top.every((x) => c.max.includes(x))], [/^every maximal element of \$\w\$ is a greatest element/, (c) => c.max.every((x) => c.top.includes(x))], [/has at most one greatest element$/, (c) => c.top.length < 2], [/has at most one maximal element$/, (c) => c.max.length < 2], [/has at least one maximal element$/, (c) => c.max.length > 0], [/^\$\w\$ has a greatest element$/, (c) => c.top.length > 0], [/^if \$\w\$ has exactly one maximal element/, (c) => c.max.length !== 1 || c.top[0] === c.max[0]],
  [/^a least upper bound of \$\w\$, if there is one, belongs/, (c) => c.sup.every((x) => c.s.includes(x))], [/^if a least upper bound of \$\w\$ belongs/, (c) => !c.sup.some((x) => c.s.includes(x)) || c.top[0] === c.sup[0]], [/is also its least upper bound$/, (c) => c.top.every((x) => c.sup.includes(x))], [/^if \$\w\$ has an upper bound, it has a least/, (c) => !c.ub.length || c.sup.length > 0], [/^two different maximal elements/, (c) => c.max.every((x) => c.max.every((y) => x === y || !(c.le(x, y) || c.le(y, x))))],
  [/^if any two elements of \$\w\$ can be compared/, (c) => !V.every((a) => V.every((b) => c.le(a, b) || c.le(b, a))) || c.max.every((x) => c.top.includes(x))], [/^any two elements of \$\w\$ have a common upper bound/, (c) => c.s.every((a) => c.s.every((b) => V.some((u) => c.le(a, u) && c.le(b, u))))],
].map(([re, f]) => [re, cases.every(f)]);
each('maximal-or-greatest', facts(EXT), 80);
each('two-orders-on-pairs', (q) => str(q, items(q).map((s) => { const [a, b, c, d] = get(s, /^\$\((-?\d+), (-?\d+)\), \((-?\d+), (-?\d+)\)\$$/).map(n0), p = (w, x, y, z) => w <= y && x <= z, l = (w, x, y, z) => w * 100 + x <= y * 100 + z; const f = [p(a, b, c, d), l(a, b, c, d), p(c, d, a, b), l(c, d, a, b)]; return f[0] && f[1] ? 'B' : f[1] ? 'D' : f[2] && f[3] ? 'R' : 'N'; }).join('')));

const posetEnvs = (pickTwo) => () => cases.flatMap((c) => pickTwo(c).map((e) => ({ S: S(c.s), ...e, more: { le: c.le } }))), two = (xs, k1, k2) => xs.flatMap((x) => xs.map((y) => ({ [k1]: x, [k2]: y })));
const grid = tuples([0, 1, 2], 4).map(([a, b, c, d]) => ({ a, b, c, d })), prod = ([a, b], [c, d]) => a <= c && b <= d, lex = ([a, b], [c, d]) => a < c || (a === c && b <= d), Z = [-3, -2, -1, 0, 1, 2, 3];
const div = (D) => () => tuples(D, 2).filter(([a, b]) => b % a === 0 && a % b === 0).map(([a, b]) => ({ a, b }));
const greatest = { claim: R`If $a$ and $b$ are both greatest elements of $S$, then $a = b$.`, models: posetEnvs((c) => two(c.top, 'a', 'b')), el: V };
proofs('prove-with-orders', [greatest,
  { claim: R`Let $a$ and $b$ be positive integers with $a \mid b$ and $b \mid a$. Then $a = b$.`, models: div(span(1, 8)), el: span(1, 8) },
  { claim: R`Let $(a, b) \preceq (c, d)$ mean $a \le c$ and $b \le d$. Then $\preceq$ is antisymmetric.`, models: () => grid.map((e) => ({ ...e, more: { le: prod } })), el: [0, 1, 2] },
  { claim: R`Let $g = ax + by$ for integers $x$ and $y$. If $d \mid a$ and $d \mid b$, then $d \mid g$.`, models: () => tuples(Z, 5).filter(([a, b, d]) => d > 0 && a % d === 0 && b % d === 0).map(([a, b, d, x, y]) => ({ a, b, d, x, y, g: a * x + b * y })), el: Z },
  { claim: R`If $u$ and $v$ are both least upper bounds of $S$, then $u = v$.`, models: posetEnvs((c) => two(c.sup, 'u', 'v')), el: V },
  { claim: R`Let $a \prec b$ mean $a \preceq b$ and $a \ne b$. If $a \prec b$ and $b \prec c$, then $a \prec c$.`, models: () => posets.flatMap((le) => tuples(V, 3).filter(([a, b, c]) => a !== b && b !== c && le(a, b) && le(b, c)).map(([a, b, c]) => ({ a, b, c, more: { le } }))), el: V },
]);
proofs('gaps-in-order-proofs', [greatest,
  { claim: R`If $m$ is a maximal element of $S$, then $x \preceq m$ for every $x \in S$.`, models: posetEnvs((c) => c.max.map((m) => ({ m }))), el: V },
  { claim: R`Let $a$ and $b$ be non-zero integers with $a \mid b$ and $b \mid a$. Then $a = b$.`, models: div(Z.filter(Boolean)), el: Z.filter(Boolean) },
  { claim: R`Let $(a, b) \preceq (c, d)$ mean $a \le c$ and $b \le d$. Then any two pairs can be compared.`, models: () => grid.map((e) => ({ ...e, more: { le: prod } })), el: [0, 1, 2] },
  { claim: R`Let $(a, b) \preceq (c, d)$ mean: $a < c$, or else $a = c$ and $b \le d$. Then any two pairs can be compared.`, models: () => grid.map((e) => ({ ...e, more: { le: lex } })), el: [0, 1, 2] },
], { n: 90 });
covered(15, 16);
void evalSet;
