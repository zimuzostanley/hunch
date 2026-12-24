// Checks of the deeper pass, chapters 31 to 33. Set laws are tried on all small subsets, homomorphism proofs line by
// line in small groups, gluings with a union of names on a grid.
// Not checked by machine: which line of a proof in words is the broken one (a second hand-made table).
import { assert, byTable, covered, each, get, items, kit, maths, only, span, str, tf, tuples } from './dkit.js';
import { S, evalSet, fnsBetween, laws, proofs, statement, subsetsOf } from './model.js';

const R = String.raw, n0 = Number, digits = (s) => (s.match(/\d+/g) ?? []).map(n0), U2 = [0, 1, 2];

// ---------- 31
const truthOf = (t, env) => { const m = t.match(/^(.*) \\supseteq (.*)$/); return statement(m ? `${m[2]} \\subseteq ${m[1]}` : t, env); }, letters = (t) => [...new Set(t.replace(/\\[a-zA-Z]+|\^c/g, '').match(/[A-Z]/g))].filter((c) => c !== 'U');
const worlds = (L, n = 2) => tuples(subsetsOf(span(0, n - 1)), L.length).map((v) => ({ U: S(span(0, n - 1)), ...Object.fromEntries(L.map((l, i) => [l, v[i]])) }));
each('duals', (q) => {
  const [t] = maths(q.ask), swap = { '\\cap': '\\cup', '\\cup': '\\cap', '\\emptyset': 'U', U: '\\emptyset', '\\subseteq': '\\supseteq' }, d = t.replace(/\\[a-zA-Z]+|U/g, (c) => swap[c] ?? c);
  assert.equal(q.options[q.right], `$${d}$`); assert.equal(q.options.filter((o) => o === `$${d}$`).length, 1); for (const e of worlds(letters(t))) { assert.ok(truthOf(t, e), t); assert.ok(truthOf(d, e), d); }
});
laws('largest-below-smallest-above', (L) => worlds(L.filter((c) => c !== 'U'), 3).map((e) => ({ ...e })), 90);
each('indicator-arithmetic', (q) => {
  const M = maths(q.ask), t = M.at(-2), L = letters(t); const val = (o, e) => kit.read(o.slice(1, -1))(Object.fromEntries(Object.entries(e).map(([k, v]) => [k.toLowerCase(), v])));
  only(q, (o) => tuples([0, 1], 3).every((v) => { const e = Object.fromEntries(L.map((l, i) => [l, v[i]])), env = { U: S([7]), ...Object.fromEntries(L.map((l, i) => [l, S(v[i] ? [7] : [])])) }; return val(o, e) === evalSet(t, env).m.size; })); assert.ok(L.every((l) => M.includes(l)));
}, 60);
const three = () => worlds(['A', 'B', 'C'], 3).map((e) => ({ ...e })), two = () => worlds(['A', 'B'], 3), chi = (t, env) => { const pt = 0; return t.replace(/\\chi_(\{[^}]*\}|\w)/g, (_, s) => `(${evalSet(s.replace(/[{}]/g, ''), env).m.has(String(pt)) ? 1 : 0})`); };
const chiEv = (t, env) => (/\\chi/.test(t) ? (/=/.test(t) ? statement(chi(t, env), env) : undefined) : statement(t, env));
proofs('prove-set-laws', [
  { claim: R`$(A \cap B)^c \subseteq A^c \cup B^c$`, models: two, el: U2 }, { claim: R`If $B^c \subseteq A^c$, then $A \subseteq B$.`, models: () => two().filter((e) => truthOf('A \\subseteq B', e)), el: U2 },
  { claim: R`If $A \triangle C = B \triangle C$, then $A = B$.`, models: () => three().filter((e) => truthOf('A \\triangle C = B \\triangle C', e)), el: U2 },
  { claim: R`$\chi_{A \cup B} = \chi_A + \chi_B - \chi_A\chi_B$ at every point, where $\chi_S$ is $1$ on $S$ and $0$ off it.`, models: () => two().map((e) => ({ ...e, S: e.A })), el: U2, ev: chiEv },
  { claim: R`Call some subsets of $U$ “events”. Let complements and countable unions of events be events. If $A_1, A_2, \dots$ are events, then so is $\bigcap_n A_n$.`, words: true },
  { claim: R`$A \cap B$ is the largest set that is contained in both $A$ and $B$.`, words: true },
  { claim: R`$A \setminus (B \cup C) \subseteq (A \setminus B) \cap (A \setminus C)$`, models: three, el: U2 },
]);
proofs('gaps-in-set-laws', [
  { claim: R`$A \setminus (B \cap C) = (A \setminus B) \cap (A \setminus C)$`, models: three, el: U2 },
  { claim: R`If $A \cup C = B \cup C$, then $A \subseteq B$.`, models: () => three().filter((e) => truthOf('A \\cup C = B \\cup C', e)), el: U2 },
  { claim: R`$(A \cap B) \cup C \subseteq A \cap (B \cup C)$`, models: three, el: U2 },
  { claim: R`For finite sets, $|A \cup B| = |A| + |B|$.`, words: [null, null, /^(?!So \$\\chi)/, null] },
  { claim: R`If $A \triangle C = B \triangle C$, then $A = B$.`, models: () => three().filter((e) => truthOf('A \\triangle C = B \\triangle C', e)), el: U2 },
  { claim: R`$A \cap B = (A^c \cup B^c)^c$`, words: [null, / and /, /says \$(\w) \\in (\w)\$, and .* says \$\1 \\in/, null] },
], { n: 90 });

// ---------- 32
const near = (a, b) => (Array.isArray(a) ? a.every((x, i) => near(x, b[i])) : Math.abs(a - b) < 1e-6 * (1 + Math.abs(a)));
const mm = ([a, b, c, d], [e, f, g, h]) => [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h], cm = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const WORLD = { '(\\mathbb{R}, +)': [[-3, 0, 1.5, 4], (a, b) => a + b], '(\\mathbb{R}_{>0}, \\times)': [[0.5, 1, 2, 7], (a, b) => a * b], '(\\mathbb{R}^\\times, \\times)': [[-2, 1, 3, 0.25], (a, b) => a * b], '(\\mathbb{C}^\\times, \\times)': [[[1, 0], [0, 2], [-1, 3]], cm], '(M_2(\\mathbb{R}), +)': [[[1, 2, 3, 4], [0, 1, -1, 5], [2, 0, 0, 2]], (a, b) => a.map((x, i) => x + b[i])], '(\\mathrm{GL}_2(\\mathbb{R}), \\times)': [[[1, 2, 3, 4], [0, 1, -1, 5], [2, 0, 0, 2]], mm], '(\\mathbb{Z}, +)': [[-7, 0, 5, 23], (a, b) => a + b] };
const applyMap = (t) => { let m; if ((m = t.match(/^x \\mapsto \\log_\{(\d+)\} x(?: \+ (\d+))?$/))) return (x) => Math.log(x) / Math.log(m[1]) + n0(m[2] ?? 0); if (/\|z\|$/.test(t)) return (z) => Math.hypot(...z); if (/\\det A$/.test(t)) return ([a, b, c, d]) => a * d - b * c; if (/tr\} A$/.test(t)) return ([a, , , d]) => a + d; if (/z \+ \\bar z$/.test(t)) return (z) => 2 * z[0]; if ((m = t.match(/^x \\mapsto x \\bmod (\d+)$/))) return (x) => ((x % m[1]) + n0(m[1])) % m[1]; m = t.match(/^x \\mapsto (.*)$/); const s = m[1].replace('\\cdot', ''), k = s.match(/^(?:(\d+) +)?(\d+)\^x$/); if (k) return (x) => n0(k[1] || 1) * k[2] ** x; return (x) => kit.read(s)({ x }); };
each('respects-the-operation', (q) => str(q, tf(items(q).map((s) => { const [f, g] = maths(s), [from, to] = g.split(' \\to '), F = applyMap(f), [X, op] = WORLD[from], mz = to.match(/^\(\\mathbb\{Z\}_\{(\d+)\}, \+\)$/), op2 = mz ? (a, b) => (a + b) % n0(mz[1]) : WORLD[to][1]; return X.every((a) => X.every((b) => near(F(op(a, b)), op2(F(a), F(b))))); }))), 120);
each('what-a-map-forgets', (q) => { const f = kit.read(get(q.ask, /f\(x, y\) = (.*?)\$/)[0]); str(q, tf(items(q).map((s) => { const [a, b] = maths(s).map((p) => p.slice(1, -1).split(', ').map(n0)); return f({ x: a[0], y: a[1] }) === f({ x: b[0], y: b[1] }); }))); }, 60);
each('three-stages', (q) => {
  const [d, v, B] = get(q.ask, /sends \$(.*?)\$ to \$(.*?)\$, in this order, and \$B = \\\{(.*?)\\\}\$/).map((s) => s.split(', ')), f = new Map(d.map((x, i) => [x, v[i]])), im = new Set(v), cls = (x) => d.filter((y) => f.get(y) === f.get(x)).join();
  str(q, tf(items(q).map((s) => { let m; if (/pi\$ is inj/.test(s)) return d.every((x) => cls(x) === x); if (/bar f\$ is inj/.test(s)) return true; if (/iota\$ is surj/.test(s)) return B.every((b) => im.has(b)); if ((m = s.match(/^\$\\pi\((\d)\) = \\pi\((\d)\)\$$/))) return cls(m[1]) === cls(m[2]); if ((m = s.match(/^there are \$(\d+)\$ classes$/))) return new Set(d.map(cls)).size === n0(m[1]); if ((m = s.match(/^\$\\bar f\(\[(\d)\]\) = (\w)\$$/))) return f.get(m[1]) === m[2]; m = get(s, /^\$\[(\d)\] = \\\{(.*)\\\}\$$/); return cls(m[0]) === m[1].split(', ').join(); })));
}, 90);
/** Small groups as tables, and homomorphisms between them found by trying every map (from a set of generators' closure). */
const Zn = (n) => ({ E: span(0, n - 1), mul: (a, b) => (a + b) % n, inv: (a) => (n - a) % n, e: 0 }), S3 = (() => { const P = tuples([0, 1, 2], 3).filter((p) => new Set(p).size === 3), id = (p) => P.findIndex((x) => x.join() === p.join()), mul = (a, b) => id([0, 1, 2].map((i) => P[a][P[b][i]])), e = id([0, 1, 2]); return { E: span(0, 5), mul, e, inv: (a) => span(0, 5).find((b) => mul(a, b) === e) }; })();
const homs = (G, H) => tuples(H.E, G.E.length).filter((f) => G.E.every((a) => G.E.every((b) => f[G.mul(a, b)] === H.mul(f[a], f[b])))), HOMS = [[Zn(4), Zn(2)], [Zn(3), Zn(3)], [S3, Zn(2)], [Zn(2), S3], [Zn(4), Zn(4)]].flatMap(([G, H]) => homs(G, H).map((f) => ({ G, H, f }))).concat([S3, Zn(6)].map((G) => ({ G, H: G, f: G.E })), S3.E.map((c) => ({ G: S3, H: S3, f: S3.E.map((x) => S3.mul(S3.mul(c, x), S3.inv(c))) })));
/** Words such as f(ab^{-1})f(b)^{-1}: value in G or H, with e as the identity of either. */
const word = (src, env, F) => { const T = src.match(/\^\{-1\}|[a-zA-Z]|[()]/g); let i = 0; assert.equal(T.join(''), src.replace(/ /g, ''), src); const run = (side) => { let v = null; while (i < T.length && T[i] !== ')') { let x, s = side; if (T[i] === F && T[i + 1] === '(') { i += 2; const g = run('G'); assert.equal(T[i++], ')'); x = env.w.f[g ?? env.w.G.e]; s = 'H'; } else { const l = T[i++]; x = l === 'e' ? env.w[side].e : env[l]; if (x === undefined) throw new Error(`no value for ${l} in ${src}`); } while (T[i] === '^{-1}') { i++; x = env.w[s].inv(x); } v = v === null ? x : env.w[s].mul(v, x); } return v; }; return run(src.includes(`${F}(`) ? 'H' : 'G'); };
const inG = (t, env, m) => { const p = t.split(' = '); if (p.length !== 2) return undefined; const H = p.some((x) => x.includes(`${m.f}(`)), val = (s) => (s === 'e' ? env.w[H ? 'H' : 'G'].e : word(s, env, m.f)); return val(p[0]) === val(p[1]); };
const homsWith = (names, ok = () => true) => () => HOMS.flatMap((w) => tuples(w.G.E, names.length).map((v) => ({ ...Object.fromEntries(names.map((n, i) => [n, v[i]])), f: 0, G: 0, H: 0, more: { w } }))).filter(ok), kern = (w) => w.f.every((v, i) => i === w.G.e || v !== w.H.e), HOM = 'Let $f$ be a homomorphism from a group $G$ to a group $H$. ';
const homProof = (claim, names, ok) => ({ claim: HOM + claim, models: homsWith(names, ok), el: (l, env) => env.w.G.E, ev: (t, env, m) => (/ = /.test(t) ? inG(t, env, m) : undefined) });
const mapsTo = (from, to) => fnsBetween(from, to);
const inZ = { claim: R`Every homomorphism $f$ from $\mathbb{Z}_{#}$ to $\mathbb{Z}_{#}$, both with $+$, sends everything to $0$.`, words: true };
proofs('prove-about-homomorphisms', [homProof('Then $f$ sends the identity to the identity.', []), homProof('Then $f(a^{-1}) = f(a)^{-1}$ for every $a \\in G$.', ['a']), { ...homProof('If only $e$ is sent to $e$, then $f$ is injective.', ['a'], ({ more }) => kern(more.w)), claim: `${HOM}If only $e$ is sent to $e$, then $f$ is injective.`, models: homsWith([], ({ more }) => kern(more.w)) },
  homProof('If $f(x) = f(a)$, then $x = ak$ for some $k$ with $f(k) = e$.', ['x', 'a'], ({ x, a, more: { w } }) => w.f[x] === w.f[a]), homProof('If $f(k) = e$, then $f(gkg^{-1}) = e$ for every $g \\in G$.', ['k', 'g'], ({ k, more: { w } }) => w.f[k] === w.H.e), inZ, { claim: R`Let $g: C \to A$ and $h: C \to B$ be maps. There is exactly one map $u: C \to A \times B$ with first coordinate $g$ and second coordinate $h$.`, words: true }], { n: 90 });
each('prove-about-homomorphisms', (q) => { const m = q.claim.match(/Z\}_\{(\d+)\}\$ to \$\\mathbb\{Z\}_\{(\d+)\}/); if (!m) return; const [p, k] = m.slice(1).map(n0), [u, up] = get(q.lines[2], /by \$(\d+)\$: \$(\d+)f|by \$(\d+)\$: \$(\d+)\w/).filter(Boolean).map(n0); assert.equal(u * p, up); assert.equal(up % k, 1); assert.deepEqual(homs(Zn(p), { ...Zn(k), E: p > 5 || k > 6 ? span(0, k - 1).filter((x) => (p * x) % k === 0) : Zn(k).E }).map((f) => new Set(f).size), [1]); }, 30);
proofs('gaps-about-maps', [
  { claim: R`The map $f(t) = (#\cos 2\pi t, #\sin 2\pi t)$ from $[0, 1)$ to the circle of radius $#$ has a continuous inverse.`, words: [null, null, /^(?!A continuous bijection has)/, null] },
  { claim: R`The map $f(t) = (\cos 2\pi t, \sin 2\pi t)$ from $[0, 1)$ to the circle of radius $1$ has a continuous inverse.`, words: [null, null, /^(?!A continuous bijection has)/, null], rare: true },
  { claim: R`Let $f: A \to B$ and $g: B \to C$. If $g \circ f$ is injective, then $g$ is injective.`, models: () => { const X = [0, 1], Y = [2, 3, 4], Z = [5, 6, 7]; return mapsTo(X, Y).flatMap((f) => mapsTo(Y, Z).map((g) => ({ f, g, A: S(X), B: S(Y), C: S(Z) }))).filter(({ f, g }) => { const v = X.map((x) => [...g.at.values()][Y.indexOf([...f.at.values()][x])]); return v[0] !== v[1]; }); }, el: span(0, 4), gaps: [/^Write \$/] },
  { claim: R`The map $s(x) = x + #$ is a homomorphism from $(\mathbb{R}, +)$ to itself.`, words: [null, null, /^(?!Both results are)/, null] },
  { claim: R`Let $N$ be any subgroup of a group $G$. If $k \in N$ and $g \in G$, then $gkg^{-1} \in N$.`, words: [null, /^(?!Change the order)/, null, null] },
  { ...homProof('If only $e$ is sent to $e$, then $f$ is injective.', []), models: homsWith([], ({ more }) => kern(more.w)), gaps: [/^Let \$(\w) = \w\$\.$/, /injective/] },
  { ...homProof('Then $f$ sends the identity to the identity.', []), gaps: [/^A homomorphism splits products: .* = e\$\.$/, /^Multiply by .*\^\{-1\}\$\.$/] },
], { n: 120 });

// ---------- 33
each('does-the-name-matter', (q) => str(q, tf(items(q).map((s) => {
  let m; if ((m = s.match(/^\$\[x\]_\{(\d+)\} \\mapsto (.*?)\$/))) { const n = n0(m[1]), t = m[2]; let g; const f = t === '(-1)^x' ? (x) => (Math.abs(x) % 2 ? -1 : 1) : (g = t.match(/^\[(\d+)x\]_\{(\d+)\}$/)) ? (x) => (((g[1] * x) % g[2]) + n0(g[2])) % g[2] : ((g = get(t, /^\[(\d+)\^x\]_\{(\d+)\}$/).map(n0)), (x) => { let v = 1 % g[1]; for (let i = 0; i < x; i++) v = (v * g[0]) % g[1]; return v; }); return span(0, 3 * n).every((x) => f(x) === f(x + n) && f(x) === f(x + 5 * n)); }
  const c = s.match(/^\$\\frac\{p\}\{q\} \\mapsto 1\$ if \$pq > 0\$, else \$0\$$/), t = c ? null : get(s, /^\$\\frac\{p\}\{q\} \\mapsto (.*)\$$/)[0], f = (p, k) => (c ? (p * k > 0 ? 1 : 0) : kit.read(t)({ p, q: k })); return span(-5, 5).every((p) => [-4, -1, 1, 2, 3].every((k) => [-3, -1, 2, 5].every((z) => near(f(p, k), f(p * z, k * z)))));
}))), 120);
each('glue-the-edges', (q) => {
  // names on the grid of twelfths; merge until nothing changes
  const P = [], id = new Map(); for (const x of span(0, 12)) for (const y of span(0, 12)) if (x % 12 === 0 || y % 12 === 0) { id.set(`${x},${y}`, P.length); P.push(P.length); } const rules = q.ask.split(' by ')[1].split(', for all')[0], val = (s, v) => (s === '0' ? 0 : s === '1' ? 12 : s.startsWith('1 -') ? 12 - v : v);
  const pairs = maths(rules).flatMap((t) => { const [a, b, c, d] = get(t, /^\((.*), (.*)\) \\sim \((.*), (.*)\)$/); return span(0, 12).map((v) => [`${val(a, v)},${val(b, v)}`, `${val(c, v)},${val(d, v)}`]); }); assert.ok(pairs.length);
  for (let ch = true; ch;) { ch = false; for (const [a, b] of pairs) { const i = id.get(a), j = id.get(b), m = Math.min(P[i], P[j]); if (P[i] !== m || P[j] !== m) { P[i] = P[j] = m; ch = true; } } }
  const pt = (s) => s.slice(1, -1).split(', ').map((t) => { const m = t.match(/^\\frac(\d)(\d)$/); return m ? (12 * m[1]) / m[2] : 12 * n0(t); }).join(); str(q, tf(items(q).map((s) => { const [a, b] = maths(s).map((t) => id.get(pt(t))); assert.ok(a !== undefined && b !== undefined, s); return P[a] === P[b]; })));
}, 120);
const cong = (q, m) => { const n = digits(q.claim)[0]; return tuples([-2, -1, 0, 1, 3], 4).map(([c, d, s, t]) => ({ a: c + n * s, b: d + n * t, c, d, more: {} })).map((e) => (void m, e)); };
const congProof = { claim: R`If $a \equiv c \pmod{#}$ and $b \equiv d \pmod{#}$, then $ab \equiv cd \pmod{#}$.`, models: cong, el: [-2, -1, 0, 1, 3], gaps: [] };
const quad = () => tuples(span(-3, 3), 4).filter(([p, k, r, s]) => k && s && p * s === k * r);
const pairsEv = (t, env) => (/^\(/.test(t) && /\\sim|^\(\w+, \w+\)$|, /.test(t) ? undefined : /=|\\ne/.test(t) ? statement(t, env) : undefined);
proofs('prove-on-quotients', [
  { claim: 'Let a set be cut into blocks that don’t overlap, and let $x \\sim y$ mean that $x$ and $y$ lie in one block. Then $\\sim$ is transitive.', words: true }, congProof,
  { claim: 'For pairs of integers with second entry not $0$, let $(p, q) \\sim (r, s)$ mean $ps = qr$. If $(p, q) \\sim (r, s)$ and $(r, s) \\sim (u, v)$, then $(p, q) \\sim (u, v)$.', models: () => quad().flatMap(([p, q, r, s]) => tuples([-2, 1, 3], 2).filter(([u, v]) => r * v === s * u).map(([u, v]) => ({ p, q, r, s, u, v, more: {} }))), el: [], ev: pairsEv },
  { claim: 'Let $ps = qr$, so that $(p, q)$ and $(r, s)$ are two names of one fraction. Then the sums $(pv + qu, qv)$ and $(rv + su, sv)$ with $(u, v)$ are names of one fraction, too.', models: () => quad().flatMap(([p, q, r, s]) => [[1, 2], [-3, 1]].map(([u, v]) => ({ p, q, r, s, u, v, more: {} }))), el: [], ev: pairsEv },
  { claim: 'For a map $f$ let $x \\sim y$ mean $f(x) = f(y)$, and let $\\bar{f}([x]) = f(x)$. Then $\\bar{f}$ is injective.', models: () => mapsTo([0, 1, 2], [5, 6]).flatMap((f) => tuples([0, 1, 2], 2).map(([x, y]) => ({ f, x, y, U: S([0, 1, 2]), more: { rel: (a, b) => f.at.get(String(a)) === f.at.get(String(b)) } }))), el: [], ev: (t, env) => (/^\\bar|^\\sim/.test(t) && !t.includes('=') ? undefined : statement(t.replace(/\\bar\{(\w)\}\(\[(\w)\]\)/g, '$1($2)'), env)) },
  { claim: 'Let $x \\sim y$ mean that $x - y$ is rational. Let $V \\subseteq \\mathbb{R}$ be open, not empty, and a union of whole classes. Then $V = \\mathbb{R}$.', words: true },
  { claim: 'For vectors $v \\ne 0$ in the plane let the class of $v$ be all $\\lambda v$ with $\\lambda \\ne 0$. Then each class meets the unit circle in exactly two points.', words: true },
  { claim: 'The rule $[x]_{#} \\mapsto [x]_{#}$ is not a function.', words: true },
], { n: 90 });
each('prove-on-quotients', (q) => { const m = q.claim.match(/^The rule \$\[\w\]_\{(\d+)\} \\mapsto \[\w\]_\{(\d+)\}/); if (!m) return; assert.ok(m[1] % m[2]); const [n, a, b, c] = get(q.lines[3], /^But \$(\d+) = (\d+) \\cdot (\d+) \+ (\d+)\$/).map(n0); assert.equal(a * b + c, n); assert.ok(c > 0 && c < b); });
const powers = byTable([[/\^\w\]\$, for/, [null, /^(?!Equal classes)/, null]]]);
proofs('gaps-on-quotients', [
  { claim: 'For all pairs of integers let $(p, q) \\sim (r, s)$ mean $ps = qr$. This relation is transitive.', models: () => tuples([-1, 0, 1, 2], 6).filter(([p, q, r, s, u, v]) => p * s === q * r && r * v === s * u).map(([p, q, r, s, u, v]) => ({ p, q, r, s, more: {}, u, v })), el: [-1, 0, 1, 2], ev: pairsEv },
  { claim: 'The rule $[x] \\mapsto [#^x]$, for $x \\ge 0$, is a function from $\\mathbb{Z}_{#}$ to $\\mathbb{Z}_{#}$.', words: [null, /^(?!Equal classes)/, null] },
  { claim: 'Let $x \\sim y$ mean that $x - y$ is rational. Then we can pick one number from each class by a simple rule.', words: [null, /^(?!In each class pick the smallest)/, null, null] }, congProof,
  { claim: 'Two classes $[a]$ and $[b]$ of an equivalence relation that share an element are equal.', words: [null, /^By symmetry/, / = /, null].map((x, i) => (i === 2 ? /^(?!.* = )/ : i === 3 ? /exchanged/ : x)) },
  { claim: 'The rule that sends the fraction $\\frac{p}{q}$ to its numerator $p$ is a function on $\\mathbb{Q}$.', words: [null, null, /^(?!The numerator can)/, null] },
], { n: 120 });
each('gaps-on-quotients', (q) => { const m = q.claim.match(/\[(\d+)\^\w\]\$, for .*Z\}_\{(\d+)\}\$\.$/); if (!m) return; powers(q); const [a, k] = m.slice(1).map(n0); assert.ok([0, 1, 2, 3, 4].some((x) => (a ** (x + k) - a ** x) % k !== 0), q.claim); });
void covered; covered(31, 33);
