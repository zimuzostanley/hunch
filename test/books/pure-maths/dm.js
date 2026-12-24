// Checks of the deeper pass, chapters 37 to 39. Sets are probed numerically (is it closed, bounded, in one piece, how
// many arms leave a point), polynomial claims are evaluated at points, ideals are tested by factoring conics.
// Not checked by machine: proofs in words (marked words: true, only their links and order are checked); the broken
// line of a flawed proof in words is found by a second hand-made table.
import { assert, brokenAt, covered, each, get, items, kit, maths, span, str, tf } from './dkit.js';
import { proofs } from './model.js';

const R = String.raw, n0 = Number, digits = (s) => (s.match(/-?\d+/g) ?? []).map(n0), near = (a, b, t = 1e-7) => Math.abs(a - b) <= t * (1 + Math.abs(a)), rd = (s) => kit.read(s);
/** Products written without a sign, such as 3(x - 1) or x_1y_2, made readable; subscripts become new letters. */
const plain = (s) => s.replace(/x_1/g, ' x').replace(/x_2/g, ' u').replace(/y_1/g, ' y').replace(/y_2/g, ' w');

// ---------- 37
const interval = (s) => { const [l, a, b, r] = get(s, /^([[(])(.*), (.*)([\])])$/); return { l: l === '[', r: r === ']', a, b }; }, end = (s) => (s === '\\infty' ? Infinity : s === '-\\infty' ? -Infinity : n0(s));
const inside = (I, x) => (I.l ? x >= end(I.a) : x > end(I.a)) && (I.r ? x <= end(I.b) : x < end(I.b));
/** Closed and bounded, found by probing: a plane or line set given by a condition, or a shape known by its words. */
const isCompact = (s) => {
  const t = maths(s)[0]; let m; if (/^the integers in/.test(s)) return true; if (/^the multiples|^the rational/.test(s)) return false;
  if ((m = s.match(/^\$(\[.*?[\])]|\(.*?[\])]) \\times (.*)\$$/))) return [m[1], m[2]].every((p) => (/^\\\{/.test(p) ? true : ((I) => I.l && I.r && Number.isFinite(end(I.b)))(interval(p))));
  if (/\\cup/.test(t)) return digits(t)[0] === digits(t)[1]; if (/: n/.test(t)) return false; // the limit has to be added
  if ((m = t.match(/^\\\{x : (.*)\\\}$/))) { const f = rd(m[1]), xs = span(-4000, 4000).map((i) => i / 40), far = [-1e6, 1e6].some((x) => f({ x })), edge = Math.sqrt(digits(m[1]).at(-1)); return xs.some((x) => f({ x })) && !far && /\\le/.test(m[1]) && !f({ x: edge + 1e-6 }) && f({ x: edge - 1e-9 }); }
  if ((m = t.match(/^\\\{\(x, y\) : (.*) = (\d+)\\\}$/))) { const g = rd(m[1]); const c = n0(m[2]); return !span(0, 719).some((i) => { const a = (i * Math.PI) / 360 + 1e-3, far = 1e4; return g({ x: far * Math.cos(a), y: far * Math.sin(a) }) < c && c > 0; }); } // closed, as given by an equation; does the inner side reach far out?
  const I = interval(t); return I.l && I.r && [I.a, I.b].every((e) => Number.isFinite(end(e)));
};
each('compact-or-not', (q) => str(q, tf(items(q).map(isCompact))), 200);
each('are-finitely-many-enough', (q) => str(q, tf(items(q).map((s) => {
  const [X, U] = s.split(', by ').map((t) => t), f = interval(maths(U)[0].replace(/(\d)n/g, '$1 \\cdot n')), at = (n) => { const [a, b] = [f.a, f.b].map((e) => rd(e)({ n })); return (x) => a < x && x < b; };
  let pts; const t = maths(X)[0]; if (/^the integers from/.test(X)) { const [a, b] = digits(X); pts = span(a, b); } else if (/mathbb\{Z\}/.test(t)) pts = [0, 1e7]; else if (/frac\{1\}\{m\}/.test(t)) pts = [1, 0.5, 0.1, 1e-3, 1e-7, ...(/\\cup/.test(t) ? [0] : [])]; else if (/^\\\{/.test(t)) pts = digits(t); else { const I = interval(t), a = end(I.a), b = end(I.b); pts = [I.l ? a : a + 1e-7, a + 0.3, a + 0.7, ...(b === Infinity ? [1e7] : [I.r ? b : b - 1e-7])]; }
  for (const x of pts) assert.ok([1, 2, 5, 1e3, 1e8].some((n) => at(n)(x)), `not covered: ${s}`); // points far out or near an end stand for all of them
  return pts.every((x) => [1, 2, 3, 10, 1e4].some((n) => at(n)(x)));
}))), 200);
/** Parts of a region of the plane, counted on a grid by flooding. */
const flood = (f, diag = false, N = 60, h = 0.5) => { const key = (i, j) => i * 1000 + j, S = new Set(); for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) if (f(i * h, j * h)) S.add(key(i, j)); let c = 0; while (S.size) { c++; const st = [S.values().next().value]; S.delete(st[0]); while (st.length) { const k = st.pop(); for (const d of [1, -1, 1000, -1000, ...(diag ? [1001, 999, -1001, -999] : [])]) if (S.delete(k + d)) st.push(k + d); } } return c; };
const known = new Map();
each('in-one-piece', (q) => str(q, tf(items(q).map((s) => {
  if (known.has(s)) return known.get(s); const go = () => {
    const t = maths(s)[0]; let m; if (t === '\\mathbb{Q}') return false; if (/^\$\\mathbb\{R\}\$ without/.test(s)) return false;
    if ((m = s.match(/^the plane without the point \$\((-?\d+), (-?\d+)\)\$$/))) return flood((x, y) => !(x === n0(m[1]) && y === n0(m[2]))) === 1; if ((m = s.match(/^the plane without the line \$(.*)\$$/))) { const [a, b] = m[1].split(' = ').map(rd); return flood((x, y) => Math.abs(a({ x, y }) - b({ x, y })) > 0.6 * digits(m[1])[0]) === 1; }
    if ((m = t.match(/^\\\{x : (.*)\\\}$/))) { const f = rd(m[1]), v = span(-2000, 2000).map((i) => f({ x: i / 100 })); return v.filter((x, i) => x && !v[i - 1]).length === 1; }
    if ((m = t.match(/^\\\{\(x, y\) : (.*)\\\}$/))) { const c = m[1]; if (!c.includes(' = ')) return flood((x, y) => rd(c)({ x, y })) === 1; const [a, b] = c.split(' = ').map(rd), w = /y\^2/.test(c) ? 0.02 : 0; if (!w) return true; /* a graph */ const g = (x, y) => a({ x, y }) - b({ x, y }); return flood((x, y) => { const v = [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.25, 0.25]].map(([p, r]) => g(x + p - 0.25, y + r - 0.25)); return Math.min(...v) <= 0 && Math.max(...v) >= 0; }, true) === 1; }
    const J = t.split(' \\cup ').map(interval), at = (x) => J.some((I) => inside(I, x)), ends = J.flatMap((I) => [end(I.a), end(I.b)]), lo = Math.min(...ends), hi = Math.max(...ends); return span(lo * 2 + 1, hi * 2 - 1).every((x) => at(x / 2));
  }; const v = go(); known.set(s, v); return v;
}))), 60);
each('there-and-back', (q) => str(q, items(q).map((s) => {
  const [e, f0] = maths(s), body = maths(s).at(-1).replace('f(x) = ', ''), F = rd(body), pre = e.startsWith('f^'), I = interval(get(e, /\((.*)\)$/)[0]), c = F({ x: 0 }); void f0;
  const flat = /constant/.test(s), has = pre ? (x) => inside(I, F({ x })) : flat ? (y) => near(y, c) : (y) => y - c > -1e-12 && [1, -1].some((g) => inside(I, g * Math.sqrt(Math.max(0, y - c)) + (Math.abs(y - c) < 1e-12 ? 0 : 0)));
  const snap = (x) => Math.round(x * 1e6) / 1e6, cand = pre ? [end(I.a), end(I.b)].filter((v) => v >= c).flatMap((v) => [Math.sqrt(v - c), -Math.sqrt(v - c)]).map(snap).concat(0) : [c, F({ x: end(I.a) }), F({ x: end(I.b) })], probe = 1e-4;
  const open = cand.every((x) => !has(x) || (has(x - probe) && has(x + probe))), closed = cand.every((x) => has(x) || (!has(x - probe) && !has(x + probe))); assert.ok(!(open && closed), s); return open ? 'O' : closed ? 'C' : 'N';
}).join('')), 200);
const w = { words: true };
proofs('prove-with-covers', [{ claim: R`Let $f: X \to Y$ be continuous and onto, and let $X$ be connected. Then $Y$ is connected.`, ...w }, { claim: R`Let $f: X \to Y$ be continuous and onto, and let $X$ be compact. Then $Y$ is compact.`, ...w }, { claim: 'The interval $(#, #)$ is not compact.', ...w }, { claim: 'The interval $(-#, #)$ is not compact.', ...w }, { claim: 'The interval $(-#, -#)$ is not compact.', ...w }, { claim: R`Let $X$ be connected and $f: X \to \mathbb{R}$ continuous, with $f(a) < #$ and $f(b) > #$. Then $f$ takes the value $#$.`, ...w }, { claim: 'Let $X$ be compact, and let every subset of $X$ be open. Then $X$ is finite.', ...w }, { claim: 'Let $X$ be compact, and let every point have an open set round it on which $f$ is bounded. Then $f$ is bounded on $X$.', ...w }, { claim: R`Let $K \subseteq \mathbb{R}$ be compact and not empty. Then $K$ has a largest element.`, ...w }, { claim: R`Let $A$ and $B$ be connected sets with a common point $p$. Then $A \cup B$ is connected.`, ...w }], { n: 200 });
const badK = [null, null, null, /^(?!Therefore it is compact)/];
proofs('gaps-with-covers', [{ claim: 'In every metric space, a closed set $K$ inside a ball of radius $#$ is compact.', words: [null, /^(?!The ball of radius)/, null, null] }, { claim: 'The interval $(#, #)$ is compact.', words: badK }, { claim: 'The interval $(-#, #)$ is compact.', words: badK }, { claim: 'The interval $(-#, -#)$ is compact.', words: badK },
  { claim: R`Let $f: X \to Y$ be continuous and onto, and let $Y$ be connected. Then $X$ is connected.`, words: [null, null, /^(?!As \$\w\$ is continuous)/, null] }, { claim: R`If $A$ and $B$ are connected, then so is $A \cup B$.`, words: [null, null, /^(?!So both of them lie in the same)/, null] },
  ...['#, #', '-#, #', '-#, -#'].map((e) => ({ claim: `Every cover of $[${e}]$ by open sets has a finite part that is enough. (Call $t$ reachable if finitely many sets of the cover cover $[${e.split(',')[0]}, t]$.)`, words: [null, /\\le/, null, (l) => /^Finitely/.test(l[2])] })),
  { claim: R`If $f: X \to Y$ is continuous and bijective, then $f^{-1}$ is continuous.`, words: [null, null, /^(?!Preimages of open sets under)/] }, { claim: R`Let $f: X \to Y$ be continuous and onto, and let $X$ be compact. Then $Y$ is compact.`, words: [/^Take any/, null, /^As \$(\w)\$ is compact, finitely many of the \$\w\^\{-1\}/, null] }], { n: 250 });

// ---------- 38
each('what-survives-new-axes', (q) => str(q, items(q).map((s) => {
  const f = rd(plain(maths(s)[0])), P = [{ x: 1.3, y: -2.1, u: 4.2, w: 0.7 }, { x: -3, y: 5, u: 0.4, w: 2 }, { x: 7, y: 1, u: -2, w: -6 }], sh = (p, a, b) => ({ x: p.x + a, y: p.y + b, u: p.u + a, w: p.w + b }), tu = (p, t) => { const c = Math.cos(t), z = Math.sin(t); return { x: c * p.x - z * p.y, y: z * p.x + c * p.y, u: c * p.u - z * p.w, w: z * p.u + c * p.w }; };
  const S = P.every((p) => [[1, 0], [0, 1], [2.3, -4]].every(([a, b]) => near(f(p), f(sh(p, a, b))))), T = P.every((p) => [0.4, 1.9, 4].every((t) => near(f(p), f(tu(p, t))))); return S && T ? 'B' : S ? 'S' : T ? 'R' : 'N';
}).join('')), 200);
/** How many arms of the curve G = 0 (with x >= lo) leave a point: sign changes and touches on a small circle. */
const arms = (G, ok, [a, b], rad = 1e-2) => { const N = 4000; let c = 0, p = null; for (let i = 0; i <= N; i++) { const t = (2 * Math.PI * (i + 0.37)) / N, x = a + rad * Math.cos(t), y = b + rad * Math.sin(t), v = Math.sign(G(x, y)); if (p !== null && v !== p && ok(x)) c++; p = v; } return c; };
const curve = new Map();
each('one-dimensional-everywhere', (q) => str(q, tf(items(q).map((s) => {
  if (curve.has(s)) return curve.get(s); const M = maths(s), [l, r0] = M[0].split(' = '), abs = r0.match(/^\|(.*?)\|(.*)$/), L = rd(l), Rr = abs ? ((u, v) => (e) => Math.abs(u(e)) + v)(rd(abs[1]), abs[2] ? n0(abs[2].replace(/ /g, '')) : 0) : rd(r0), G = (x, y) => L({ x, y }) - Rr({ x, y }), lo = M[1] ? digits(M[1])[0] : -Infinity, ok = (x) => x >= lo - 1e-12;
  const pts = []; for (let x = -12; x <= 12; x++) for (let y = -60; y <= 60; y++) if (ok(x) && Math.abs(G(x, y)) < 1e-9) pts.push([x, y]); // crossings, tips and ends of these curves lie at integers
  const v = pts.every((p) => arms(G, ok, p) === 2); curve.set(s, v); return v;
}))), 40);
/** Polynomials in one variable as lists of coefficients. */
const pm = (f, g) => { const h = Array(f.length + g.length - 1).fill(0); f.forEach((a, i) => g.forEach((b, j) => { h[i + j] += a * b; })); return h; }, ev = (f, x) => f.reduceRight((s, a) => s * x + a, 0), dv = (f) => f.slice(1).map((a, i) => a * (i + 1)), T = [[1], [0, 1], [2, -1, 3], [1, 0, 0, 1], [-4, 2]];
each('is-it-a-tangent-vector', (q) => {
  const p = get(q.ask, /^A tangent vector at \$(-?\d+)\$/)[0], P = n0(p);
  str(q, tf(items(q).map((s) => { const rule = get(maths(s)[0], /^v\(f\) = (.*)$/)[0], v = (f) => { const t = rule.replace(/f(''|')?\((-?\d+)\)(\^2)?/g, (_, d, x, sq) => `(${ev(d === "''" ? dv(dv(f)) : d ? dv(f) : f, n0(x)) ** (sq ? 2 : 1)})`).replace(/\)\(/g, ') \\cdot (').replace(/(\d)\(/g, '$1 \\cdot ('); return rd(t)({}); }, sum = (f, g) => Array.from({ length: Math.max(f.length, g.length) }, (_, i) => (f[i] ?? 0) + (g[i] ?? 0));
    return T.every((f) => near(v(f.map((a) => 3 * a)), 3 * v(f)) && T.every((g) => near(v(sum(f, g)), v(f) + v(g)) && near(v(pm(f, g)), ev(f, P) * v(g) + ev(g, P) * v(f)))); })));
}, 150);
each('prove-about-manifolds', (q) => { kit.checkOrder(q); const m = q.claim.match(/frac\{(\d+)(\w)\}.*frac\{(\d+)\(/); if (m) { const u = 1.7, x = (m[1] * u) / (u * u + 1), y = (m[3] * (u * u - 1)) / (u * u + 1); assert.ok(near(Math.hypot(x, y), n0(m[3]))); assert.ok(q.claim.includes(`radius $${m[3]}$`)); } }, 200);
const flawWords = (table) => (q) => { const hit = table.filter(([re]) => re.test(q.claim)); assert.equal(hit.length, 1, q.claim); const L = hit[0][1]; assert.equal(L.length, q.lines.length, q.claim); assert.equal(q.bad, brokenAt(L, q), q.lines.join('\n')); };
each('gaps-about-manifolds', flawWords([[/^Let \$\w\$ be linear/, [/= \w\(1\) \+ \w\(1\)\$/, /^Take/, / = 0\$\.$/]], [/^The half-line/, [null, null, null, /^(?!So the half-line itself)/]], [/^A tube/, [null, null, /^(?!So all distances)/, null]], [/^Let \$\w\$ be the curve/, [null, null, /^(?!A map that is continuous)/, null]], [/^The formulas/, [null, null, /^(?!So the two surfaces)/, null]], [/^No piece of a ball/, [null, /shortest paths, that is/, null, /more than/]], [/^One chart/, [null, null, /^(?!So the angle maps)/, null]]]), 200);

// ---------- 39
each('same-function-on-the-curve', (q) => {
  const [l, r] = maths(q.ask)[0].split(' = '), L = rd(l), Q = rd(r), pts = []; for (let i = -40; i <= 40; i++) { const x = i / 7 + 0.013; if (l === 'y') pts.push([x, Q({ x })]); else if (l === 'xy') pts.push([x, Q({}) / x]); else { const s = Math.sqrt(Q({})); pts.push([s * Math.cos(i), s * Math.sin(i)]); } } pts.forEach(([x, y]) => assert.ok(near(L({ x, y }), Q({ x, y }), 1e-6)));
  str(q, tf(items(q).map((s) => { const [f, g] = maths(s).map(rd); return pts.every(([x, y]) => near(f({ x, y }), g({ x, y }), 1e-6)); })));
}, 150);
/** Ideals, judged from the generators: conics split when their matrix is singular, one-variable quadratics by the discriminant. */
const ideal = (s) => {
  const [g, ring] = maths(s), C = /mathbb\{C\}/.test(ring), Qr = /mathbb\{Q\}/.test(ring), G = g.slice(1, -1).split(', ').map(rd), two = ring.endsWith('[x, y]'), sq = (x) => Number.isInteger(Math.sqrt(x) + 1e-12 * 0), ok = (d) => (C ? true : d >= 0 && (!Qr || sq(d)));
  const co = (f) => { const v = (x, y) => f({ x, y }), c = v(0, 0), a = (v(1, 0) + v(-1, 0)) / 2 - c, b = (v(0, 1) + v(0, -1)) / 2 - c, d = (v(1, 0) - v(-1, 0)) / 2, e = (v(0, 1) - v(0, -1)) / 2, m = v(1, 1) - a - b - c - d - e; return { a, b, c, d, e, m }; };
  if (!two) { const { a, c, d } = co(G[0]); return ok(d * d - 4 * a * c) ? 'N' : 'M'; }
  if (G.length === 2) { const quad = G.map(co).find((k) => k.a || k.b); if (!quad) return 'M'; const [A, B, D] = quad.a ? [quad.a, quad.d, quad.c] : [quad.b, quad.e, quad.c]; return ok(B * B - 4 * A * D) ? 'N' : 'M'; } // the other generator is linear in the other letter
  const { a, b, c, d, e, m } = co(G[0]); if (!a && !b && !m) return 'P'; const det = a * (b * c - (e * e) / 4) - (m / 2) * ((m * c) / 2 - (e * d) / 4) + (d / 2) * ((m * e) / 4 - (b * d) / 2); if (Math.abs(det) > 1e-9) return 'P';
  if (C) return 'N'; return m * m - 4 * a * b > 0 || (m * m - 4 * a * b === 0 && (a ? d * d - 4 * a * c : e * e - 4 * b * c) >= 0) ? 'N' : 'P';
};
each('prime-or-maximal', (q) => str(q, items(q).map(ideal).join('')), 200);
each('real-complex-or-nowhere', (q) => str(q, items(q).map((s) => {
  const E = maths(s).map((t) => { const [a, b] = t.split(' = ').map(rd); return (x, y) => a({ x, y }) - b({ x, y }); }), lin = E.findIndex((f) => near(f(3, 5) + f(0, 0), f(3, 0) + f(0, 5)) && near(f(2, 0) + f(0, 0), 2 * f(1, 0)) && near(f(0, 2) + f(0, 0), 2 * f(0, 1))); assert.ok(lin >= 0, s);
  const f = E[lin], c = f(0, 0), a = f(1, 0) - c, b = f(0, 1) - c, n = a * a + b * b, P = (t) => [(-c * a) / n + t * b, (-c * b) / n - t * a], h = (t) => E[1 - lin](...P(t)), h0 = h(0), A = (h(1) + h(-1)) / 2 - h0, B = (h(1) - h(-1)) / 2, z = (x) => Math.abs(x) < 1e-7; if (z(A) && z(B)) return z(h0) ? 'R' : 'N'; if (z(A)) return 'R'; return B * B - 4 * A * h0 >= -1e-7 ? 'R' : 'C';
}).join('')), 200);
each('prove-with-the-dictionary', (q) => {
  kit.checkOrder(q); let m; if ((m = q.claim.match(/^The equations \$(\d+)x = y\$ and \$(\d+)x\^2 - y\^2 = (\d+)\$/))) { const [k, kk, c] = m.slice(1).map(n0); assert.equal(k * k, kk); const id = get(q.lines[1], /we have \$(.*) = \d+\$/)[0], [, f, g] = get(id, /^(\((.*)x \+ y\))(\w) - (\w)$/).slice(0, 4).filter((_, i) => i !== 1); void f; void g; const x = 3, y = 5; assert.equal((k * x + y) * (k * x - y) - (kk * x * x - y * y - c), c); }
  if ((m = q.claim.match(/generated by \$x\^2 \+ (\d+)y\^2\$/))) { const k = n0(get(q.lines[2], /x = (\d+)i/)[0]); assert.equal(k * k, n0(m[1])); }
}, 200);
each('gaps-in-the-dictionary', flawWords([[/^Let \$\w\$ and \$\w\$ be ideals of \$\\mathbb\{C\}/, [null, null, /^(?!So \$\w\$ is in)/]], [/^Let \$J\$ be the ideal of/, [null, /^(?!By Hilbert)/, null]], [/\\cap .*\\subseteq V/, [null, /^(?!So every polynomial in)/, null, null]], [/^The union of/, [null, null, /^(?!So if we multiply)/]], [/^The circle/, [null, null, /^(?!So putting)/, null]], [/^Let \$\w\w\$ be the ideal generated/, [null, /some/, /, \$\w\w\$ is in|Then \$\w\w\$ is in/, (l) => /^For every/.test(l[2])]], [/prime ideals/, [null, null, /^(?!So \$)/]]]), 200);
void R; covered(37, 39);
