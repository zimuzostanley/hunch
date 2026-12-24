// Checks of the deeper pass, chapters 13 and 14. Proofs about maps are tried on every pair of maps between small sets.
// Pigeonhole claims are tried on every choice of objects for the smallest sizes, and their boxes are built and counted.
// Not checked by machine: the wording of steps and reasons.
import { assert, covered, each, get, kit, maths, num, only, span, tuples } from './dkit.js';
import { S, evalSet, fnsBetween, proofs, subsetsOf } from './model.js';

const R = String.raw, sizes = [1, 2, 3], base = (n) => span(1, n), cross = (...l) => l.reduce((a, xs) => a.flatMap((e) => xs.map((x) => ({ ...e, ...x }))), [{}]);
const maps2 = () => tuples(sizes, 3).flatMap(([a, b, c]) => cross(fnsBetween(base(a), base(b)).map((f) => ({ f })), fnsBetween(base(b), base(c)).map((g) => ({ g }))).map((e) => ({ X: S(base(a)), Y: S(base(b)), Z: S(base(c)), ...e }))).filter((_, i, all) => all.length < 2500 || i % 2 === 0);
const back = () => tuples(sizes, 2).flatMap(([a, b]) => cross(fnsBetween(base(a), base(b)).map((f) => ({ f })), fnsBetween(base(b), base(a)).map((h) => ({ h }))).map((e) => ({ X: S(base(a)), Y: S(base(b)), ...e })));
const inj = (f) => new Set(f.at.values()).size === f.at.size, sur = (f) => [...f.cod.m.keys()].every((k) => [...f.at.values()].some((v) => String(v) === k));
const comp = (e) => { const at = new Map([...e.f.at].map(([k, v]) => [k, e.g.at.get(String(v))])); return { at, cod: e.g.cod }; };
const has = { injective: inj, surjective: sur, bijective: (f) => inj(f) && sur(f) };

// ---------- 13
const spread = (s) => { const m = s.match(/^if (.*?)(?:, then |, so (is) )(.*)$/); assert.ok(m, s); return m; };
const said = (t, e, F, G) => { // "$f$ and $g$ are injective", "$g \circ f$ is injective and $f$ is surjective"
  const both = t.match(/^\$(\w)\$ and \$(\w)\$ are (\w+)$/); if (both) return has[both[3]](e.f) && has[both[3]](e.g);
  return t.split(' and ').every((p) => { const [, m, w] = p.match(/^\$(.*)\$ is (\w+)$/), x = m.includes('circ') ? comp(e) : m === F ? e.f : m === G ? e.g : assert.fail(p); return has[w](x); });
};
const all2 = maps2();
each('parts-of-a-composition', (q) => {
  if (q.kind === 'flaw') return;
  const [F, , , G] = get(q.ask, /^Let \$(\w): (\w) \\to (\w)\$ and \$(\w): \3 \\to \w\$\./); const its = [...q.ask.matchAll(/\((\d)\) (.*?)(?=; \(\d\) |\.$)/g)].map((m) => m[2]);
  assert.equal(q.answer, its.map((s) => { const [, given, is, then] = spread(s), w = get(given, /(\w+)$/)[0], goal = is ? `${then} is ${w}` : then; return all2.every((e) => !said(given, e, F, G) || said(goal, e, F, G)) ? 'T' : 'F'; }).join(''), q.ask);
}, 60);
const when = (f, src = maps2) => () => src().filter(f), gf = (w) => (e) => has[w](comp(e)), at = (f, x) => f.at.get(String(x));
const twoWay = (e) => [...e.X.m.values()].every((x) => at(e.h, at(e.f, x)) === x), otherWay = (e) => [...e.Y.m.values()].every((y) => at(e.f, at(e.h, y)) === y), el = [1, 2, 3];
const mapTable = [
  { claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is injective, then $f$ is injective.`, models: when(gf('injective')), el },
  { claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is surjective, then $g$ is surjective.`, models: when(gf('surjective')), el },
  { claim: R`If $f: X \to Y$, $h: Y \to X$ and $f(h(y)) = y$ for every $y \in Y$, then $f$ is surjective.`, models: when(otherWay, back), el },
  { claim: R`If $f: X \to Y$, $g: Y \to Z$, $g \circ f$ is surjective and $g$ is injective, then $f$ is surjective.`, models: when((e) => gf('surjective')(e) && inj(e.g)), el },
  { claim: R`If $f: X \to Y$, $h: Y \to X$ and $h(f(x)) = x$ for every $x \in X$, then $f$ is injective.`, models: when(twoWay, back), el },
];
proofs('injective-or-surjective', mapTable);
const flawTable = [
  { claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is injective, then $g$ is injective.`, models: when(gf('injective')), el },
  { claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is surjective, then $f$ is surjective.`, models: when(gf('surjective')), el },
  { claim: R`If $f: X \to Y$ and $g: Y \to Z$ are injective, then $g \circ f$ is injective.`, models: when((e) => inj(e.f) && inj(e.g)), el, gaps: [/^Suppose .* with \$\w = \w\$\.$/] },
  { claim: R`If $f: X \to Y$, $h: Y \to X$ and $h(f(x)) = x$ for every $x \in X$, then $f$ is surjective.`, models: when(twoWay, back), el },
  { claim: R`If $f: X \to Y$, $g: Y \to Z$, $f$ is surjective and $g \circ f$ is injective, then $g$ is injective.`, models: when((e) => gf('injective')(e) && sur(e.f)), el, gaps: [/^Then \$\w\(\w\) = \w\(\w\)\$, so/] },
];
proofs('parts-of-a-composition', flawTable, { only: 'flaw' });

const n0 = (s) => Number(s), some = (xs, f) => xs.some((x, i) => xs.some((y, j) => i !== j && f(x, y)));
const kSubsets = (xs, k) => (k === 0 ? [[]] : xs.length < k ? [] : [...kSubsets(xs.slice(1), k - 1).map((s) => [xs[0], ...s]), ...kSubsets(xs.slice(1), k)]);
// the property each claim promises for two objects, from its words
const promise = (c) => { const m = c.match(/two (?:differ by a multiple of \$(\d+)\$|add up to \$(\d+)\$)|(one divides another)|(two are neighbours)/); if (!m) return null; return m[1] ? (x, y) => (x - y) % n0(m[1]) === 0 : m[2] ? (x, y) => x + y === n0(m[2]) : m[3] ? (x, y) => y % x === 0 : (x, y) => Math.abs(x - y) === 1; };
const oddPart = (x) => { while (x % 2 === 0) x /= 2; return x; };
/** Read boxes from an option: gives the box of a number, and how many boxes there are; or null when it isn't a rule for numbers from 1 to N. */
const boxRule = (o, N, objects) => {
  let m; if ((m = o.match(/remainders on division by \$(\d+)\$/))) return [(x) => x % m[1], n0(m[1])];
  if (/odd parts/.test(o)) return [oddPart, N / 2]; if (/values of \$k\$/.test(o)) return [(x) => Math.log2(x / oddPart(x)), Math.floor(Math.log2(N)) + 1];
  if (/"odd" and "even"/.test(o)) return [(x) => x % 2, 2]; if (/one box each|themselves/.test(o)) return [(x) => x, objects];
  if ((m = o.match(/\\\{1, 2\\\}, \\\{(\d), /))) return m[1] === '3' ? [(x) => Math.ceil(x / 2), N / 2] : null; // overlapping pairs are not boxes
  if ((m = o.match(/\\\{1, (\d+)\\\}, \\\{2, /))) return [(x) => Math.min(x, n0(m[1]) + 1 - x), n0(m[1]) / 2]; return null;
};
// on every graph with three to five vertices two degrees agree, and the degrees 0 and k - 1 never occur together
const shakes = [3, 4, 5].every((k) => { const E = kSubsets(span(0, k - 1), 2); return span(0, 2 ** E.length - 1).every((b) => { const d = span(0, k - 1).map((v) => E.filter((e, i) => (b >> i) & 1 && e.includes(v)).length); return new Set(d).size < k && !(d.includes(0) && d.includes(k - 1)); }); });
each('choose-the-boxes', (q) => {
  const claim = get(q.ask, /^"(.*?)\."/)[0], ok = promise(claim), O = n0(get(claim, /(?:any|of) \$(\d+)\$/)[0]);
  if (ok) { const N = n0(claim.match(/from \$1\$ to \$(\d+)\$/)?.[1] ?? 2 * (O - 1)), xs = span(1, N); return only(q, (o) => { const b = boxRule(o, N, O); if (!b || b[1] >= O) return false; assert.ok(new Set(xs.map(b[0])).size <= b[1]); return !some(xs, (x, y) => b[0](x) === b[0](y) && !ok(x, y) && !ok(y, x)); }); }
  if (/square of side/.test(claim)) { const s = n0(get(claim, /side \$(\d+)\$/)[0]); assert.equal(O, s * s + 1); assert.match(claim, /\\sqrt\{2\}/); return only(q, (o) => o === `The $${s * s}$ unit squares of a grid`); }
  // handshakes: on every graph with up to five people two degrees agree, and 0 and k - 1 never occur together
  assert.match(claim, /shaken hands/); assert.ok(shakes);
  only(q, (o) => o === `The numbers of handshakes, where $0$ and $${O - 1}$ cannot both occur`);
});

each('pigeonhole-proofs', (q) => {
  kit.checkOrder(q); const ok = promise(q.claim);
  if (!ok) { const [T, m, w] = get(q.claim, /^If \$(\d+)\$ objects are put into \$(\d+)\$ boxes, some box holds at least \$(\d+)\$/).map(n0); assert.equal(Math.ceil(T / m), w); assert.ok(q.lines[0].includes(`at most $${w - 1}$`) && q.lines[2].includes(`$${m * (w - 1)}$`) && m * (w - 1) < T); return; }
  const O = n0(get(q.claim, /any \$(\d+)\$/)[0]), n = O - 1, top = q.claim.match(/from \$1\$ to \$(\d+)\$/); if (top) assert.equal(n0(top[1]), 2 * n); assert.ok(q.lines[0].endsWith(`$${n}$ boxes.`) && q.lines[1].startsWith(`With $${O}$ `));
  const xs = span(1, 2 * n), b = /remainder/.test(q.lines[0]) ? (x) => x % n : /odd/.test(q.lines[0]) ? oddPart : (x) => Math.min(x, 2 * n + 1 - x); assert.equal(new Set(xs.map(b)).size, n); for (const x of xs) for (const y of xs) if (x < y && b(x) === b(y)) assert.ok(ok(x, y));
  const [x, y] = get(q.lines[1], /\$(\w)\$ and \$(\w)\$ share/), eqs = q.lines.slice(2).flatMap(maths).filter((t) => t.includes(' = '));
  for (const [i, j, m, r] of [[1, 3, 5, 2], [0, 2, 7, 1]]) { const e = { i, j, k: i, m, r }; if (/remainder/.test(q.lines[0])) { e[x] = n * j + r; e[y] = n * i + r; } else { e[x] = 2 ** i * m; e[y] = 2 ** j * m; } for (const t of eqs) assert.ok(kit.read(t, '')(e), t); }
});
// Each set of things is built for small sizes and its count compared with both sides of the identity.
const C = (n, k) => { if (n < 13) return kSubsets(span(1, n), k).length; let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return Math.round(c); };
each('count-in-two-ways', (q, at0) => {
  if (at0) {
    const N = q.ask.match(/\$\d+\$/g).map((t) => n0(t.slice(1, -1))), a = q.answer; const [v, b, qq, k] = /How many \w+s are there\?$/.test(q.ask) ? (/^Each of/.test(q.ask) ? [N[0], a, N[1], N[2]] : [a, N[1], N[0], N[2]]) : [N[0], N[1], a, N[2]];
    assert.equal(v * qq, b * k); assert.ok(k <= v && qq <= b); return num(q, a);
  }
  const id = get(q.ask, /^Prove that (.*) by counting/)[0], o = q.options[q.right];
  if (/degrees/.test(id)) { const [E, T] = maths(id).map(n0); assert.equal(T, 2 * E); return only(q, (s) => s === 'Pairs of a vertex and an edge that ends there'); }
  let m; if ((m = id.match(/^\$(\d+)\\binom\{(\d+)\}\{(\d+)\} = (\d+)\\binom\{(\d+)\}\{(\d+)\}\$$/))) { const [k, n, k2, n2, a, b] = m.slice(1).map(n0); assert.equal(k * C(n, k2), n2 * C(a, b)); assert.equal(o, `Committees of $${k}$ from $${n}$ people, each with one member as chair`); let c = 0; for (const s of kSubsets(span(1, 6), 3)) c += s.length; assert.equal(c, 3 * C(6, 3)); return; }
  if ((m = id.match(/^\$\\binom\{(\d+)\}\{(\d+)\}\\binom\{(\d+)\}\{(\d+)\} = \\binom\{(\d+)\}\{(\d+)\}\\binom\{(\d+)\}\{(\d+)\}\$$/))) { const [a, b, c, d, e, f, g, h] = m.slice(1).map(n0); assert.ok(Math.abs((C(a, b) * C(c, d)) / (C(e, f) * C(g, h)) - 1) < 1e-9); assert.ok(b === c && a === e && d === f); return assert.equal(o, `Teams of $${b}$ from $${a}$ players, each with $${d}$ of them named as captains`); }
  if ((m = id.match(/^\$\\binom\{(\d+)\}\{(\d+)\} = \\binom\{(\d+)\}\{(\d+)\} \+ \\binom\{(\d+)\}\{(\d+)\}\$$/))) { const [a, b, c, d, e, f] = m.slice(1).map(n0); assert.ok(Math.abs(C(a, b) / (C(c, d) + C(e, f)) - 1) < 1e-9 && c === a - 1); return assert.equal(o, `Groups of $${b}$ from $${a}$ people, sorted by whether they include Ann`); }
  if ((m = id.match(/^\$1 \+ 2 \+ \\cdots \+ (\d+) = \\binom\{(\d+)\}\{2\}\$$/))) { const n = n0(m[1]); assert.equal((n * (n + 1)) / 2, C(n0(m[2]), 2)); return only(q, (s) => { const g = s.match(/^Pairs of different numbers from \$1\$ to \$(\d+)\$/); return Boolean(g) && C(n0(g[1]), 2) === (n * (n + 1)) / 2; }); }
  if ((m = id.match(/= 2\^\{(\d+)\}\$$/))) { const n = n0(m[1]); assert.equal(span(0, 6).reduce((t, k) => t + C(6, k), 0), 64); return assert.equal(o, `Subsets of a set with $${n}$ elements, sorted by size`); }
  m = id.match(/^\$\\binom\{(\d+)\}\{2\} = \\binom\{(\d+)\}\{2\} \+ \\binom\{(\d+)\}\{2\} \+ (\d+)\$$/); assert.ok(m, id); const [t, a, b, p] = m.slice(1).map(n0); assert.equal(C(t, 2), C(a, 2) + C(b, 2) + p); assert.equal(o, `Pairs chosen from $${a}$ red and $${b}$ blue objects`);
});

// ---------- 14. Every map between sets of up to three elements, with every choice of subsets.
const imgEnvs = (keep) => (names, q) => { const [f, X, Y] = get(q.ask, /\$(\w): (\w) \\to (\w)\$/), sub = get(q.ask, /\$(\w), (\w) \\subseteq \w\$ and \$(\w), (\w) \\subseteq/), out = []; for (const [a, b] of [[1, 2], [2, 1], [2, 2], [2, 3], [3, 2]]) for (const g of fnsBetween(base(a), base(b))) if (keep(q, g)) out.push(...sub.reduce((E, l, i) => (names.includes(l) ? E.flatMap((e) => subsetsOf(base(i < 2 ? a : b)).map((s) => ({ ...e, [l]: s }))) : E), [{ [f]: g, [X]: S(base(a)), [Y]: S(base(b)) }])); return out; };
const pre = (q, f) => (/be injective/.test(q.ask) ? inj(f) : /be surjective/.test(q.ask) ? sur(f) : true);
// statements are shared between questions only when the condition on the map is the same, so each condition has its own table
const cache = new Map(); each('image-laws', (q) => { const cond = get(q.ask, /^Let \$.*?\$( be \w+|,)/)[0], got = [...q.ask.matchAll(/\((\d)\) (.*?)(?=; \(\d\) |\.$)/g)].map((m) => { const names = [...new Set(maths(m[2]).join(' ').replace(/\\[a-zA-Z]+/g, ' ').match(/[A-Z]/g))], roles = get(q.ask, /\$(\w), (\w) \\subseteq \w\$ and \$(\w), (\w) \\subseteq/), f = get(q.ask, /\$(\w): /)[0], key = cond + m[2].replace(/\\[a-zA-Z]+|[a-zA-Z]/g, (c) => (c.length > 1 ? c : c === f ? 'f' : roles.includes(c) ? 'ABST'[roles.indexOf(c)] : c)); if (!cache.has(key)) cache.set(key, imgEnvs(pre)(names, q).every((e) => tr(m[2], e))); return cache.get(key) ? 'T' : 'F'; }).join(''); assert.equal(q.answer, got, q.ask); }, 60);
const tr = (s, e) => { const m = s.match(/^if \$(.*)\$, then \$(.*)\$$/); return m ? !evalSet(m[1], e) || evalSet(m[2], e) : evalSet(maths(s)[0], e); };
const one = (names, keep = () => true) => () => { const out = []; for (const [a, b] of [[1, 2], [2, 2], [2, 3], [3, 2]]) for (const f of fnsBetween(base(a), base(b))) if (keep(f)) out.push(...names.reduce((E, l) => E.flatMap((e) => subsetsOf(base('AB'.includes(l) ? a : b)).map((s) => ({ ...e, [l]: s }))), [{ f, X: S(base(a)), Y: S(base(b)) }])); return out; };
proofs('prove-with-images', [
  { claim: R`Let $f: X \to Y$ and $A, B \subseteq X$. Then $f(A \cap B) \subseteq f(A) \cap f(B)$.`, models: one(['A', 'B']), el },
  { claim: R`Let $f: X \to Y$ be injective and $A \subseteq X$. Then $f^{-1}(f(A)) \subseteq A$.`, models: one(['A'], inj), el },
  { claim: R`Let $f: X \to Y$ be surjective and $S \subseteq Y$. Then $S \subseteq f(f^{-1}(S))$.`, models: one(['S'], sur), el },
  { claim: R`Let $f: X \to Y$ and $S, T \subseteq Y$. Then $f^{-1}(S \setminus T) \subseteq f^{-1}(S) \setminus f^{-1}(T)$.`, models: one(['S', 'T']), el },
  { claim: R`Let $f: X \to Y$ be injective and $A, B \subseteq X$. Then $f(A) \cap f(B) \subseteq f(A \cap B)$.`, models: one(['A', 'B'], inj), el },
]);
// Open or not: every point of the preimage must have neighbours very close by on both sides that are in it too.
each('preimages-see-jumps', (q) => {
  const P = [...q.ask.matchAll(/\$\w\(x\) = ([^$]*)\$ for \$x (<|\\le|>|\\ge) (-?\d+)\$/g)].map((m) => [kit.read(m[1], ''), m[2], n0(m[3])]), c = P[0][2], f = (x) => { const p = P.find(([, o]) => ({ '<': x < c, '\\le': x <= c, '>': x > c, '\\ge': x >= c })[o]); return p[0]({ x }); };
  only(q, (o) => { const [a, b] = get(o, /^\$\((-?[\d.]+), (-?[\d.]+)\)\$$/).map(n0), inV = (x) => f(x) > a && f(x) < b, xs = span(-1600, 1600).map((n) => c + n / 64); return xs.some((x) => inV(x) && !(inV(x - 1e-6) && inV(x + 1e-6))); });
});
covered(13, 14);
