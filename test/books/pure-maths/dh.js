// Checks of the deeper pass, chapters 21 to 24. Groups are tried out in small groups, maps between finite spaces and
// bridge maps by brute force, charts and curves numerically, statements about zeros over the field with three elements.
// Not checked by machine: wording of steps and reasons, and the purely verbal lines of the proofs in chapters 22 to 24.
// For those a hand-made table says what each sound line must contain, so a line that says something else is found.
import { assert, byTable, covered, each, get, items, kit, maths, only, span, str, tf, tuples } from './dkit.js';
import { proofs } from './model.js';

const R = String.raw, n0 = Number;

// ---------- 21
const Z = (n) => ({ els: span(0, n - 1), mul: (a, b) => (a + b) % n, id: 0 }), V4 = { els: [0, 1, 2, 3], mul: (a, b) => a ^ b, id: 0 };
const P3 = tuples([0, 1, 2], 3).filter((p) => new Set(p).size === 3).map(String), S3 = { els: P3, mul: (a, b) => { const [x, y] = [a.split(','), b.split(',')]; return [0, 1, 2].map((i) => x[y[i]]).join(','); }, id: '0,1,2' };
const inv = (G, a) => G.els.find((b) => G.mul(a, b) === G.id);
/** The value of a word such as (ab)^{-1}a^2e in a group. */
function word(t, env) {
  const G = env.grp, T = t.match(/\^\{(-?\d+)\}|\^(\d)|[()a-z]/g) ?? []; assert.equal(T.join(''), t.replace(/\s/g, ''), `cannot read ${t}`); let i = 0;
  const seq = () => { let v = G.id; while (i < T.length && T[i] !== ')') { let x; if (T[i] === '(') { i++; x = seq(); assert.equal(T[i++], ')'); } else { const l = T[i++]; x = l === 'e' ? G.id : env[l]; if (x === undefined) throw new Error(`no value for ${l} in ${t}`); } if (T[i]?.[0] === '^') { const k = n0(T[i++].replace(/[^\d-]/g, '')), b = k < 0 ? inv(G, x) : x; x = G.id; for (let j = 0; j < Math.abs(k); j++) x = G.mul(x, b); } v = G.mul(v, x); } return v; }; return seq();
}
const gev = (t, env) => { if (!/=/.test(t)) return undefined; const v = t.split('=').map((x) => word(x, env)); return v.every((x) => x === v[0]); };
const inGroups = (letters, ok = () => true, Gs = [S3, Z(4), V4, Z(3)]) => () => Gs.flatMap((grp) => tuples(grp.els, letters.length).map((v) => ({ ...Object.fromEntries(letters.map((l, i) => [l, v[i]])), more: { grp } })).filter((m) => ok((t) => gev(t, { ...m, grp }))));
const cancel = { claim: 'If $ab = ac$ in a group, then $b = c$.', models: inGroups([...'abc'], (T) => T('ab = ac')), ev: gev }, square = { claim: 'Let $x^2 = e$ for every $x$ in a group. Then $ab = ba$.', models: inGroups([...'ab'], undefined, [V4, Z(2)]), ev: gev };
proofs('prove-in-groups', [cancel, square,
  { claim: 'If $u$ and $v$ are both identities of a group, then $u = v$.', models: inGroups([...'uv'], (T) => T('u = e') && T('v = e')), ev: gev },
  { claim: 'If $ab = e$ and $ca = e$ in a group, then $b = c$.', models: inGroups([...'abc'], (T) => T('ab = e') && T('ca = e')), ev: gev },
  { claim: 'In every group, $(ab)^{-1} = b^{-1}a^{-1}$.', models: inGroups([...'ab']), ev: gev },
  { claim: 'If $ub = b$ for just one element $b$ of a group, then $u = e$.', models: inGroups([...'ub'], (T) => T('ub = b')), ev: gev },
  { claim: 'In a group, $ax = b$ has exactly one solution $x$.', models: inGroups([...'abx'], (T) => T('ax = b')), ev: gev },
  { claim: 'In every group, $(aba^{-1})^2 = ab^2a^{-1}$.', models: inGroups([...'ab']), ev: gev },
]);
proofs('gaps-in-group-proofs', [cancel, square,
  { claim: 'If $ab = ca$ in a group, then $b = c$.', models: inGroups([...'abc'], (T) => T('ab = ca')), ev: gev },
  { claim: 'If $a^2 = e$ and $b^2 = e$ in a group, then $(ab)^2 = e$.', models: inGroups([...'ab'], (T) => T('a^2 = e') && T('b^2 = e')), ev: gev },
  { claim: 'In every group, $(ab)^{-1} = a^{-1}b^{-1}$.', models: inGroups([...'ab']), ev: gev },
  { claim: 'If $a^2 = b^2$ in a group, then $a = b$ or $a = b^{-1}$.', models: inGroups([...'ab'], (T) => T('a^2 = b^2')), ev: gev },
], { n: 90 });
// A set is given by a test for membership and a sample; the axioms are tried on the sample in the order asked for.
each('is-it-a-group', (q) => str(q, items(q).map((s) => {
  const mod = s.match(/mod \$(\d+)\$/), star = s.match(/a \* b = ([^$]+)\$/), whole = (x) => Number.isInteger(x), op = mod ? (a, b) => (a * b) % n0(mod[1]) : star ? (a, b) => kit.read(star[1], '')({ a, b }) : /under \$\+\$/.test(s) ? (a, b) => a + b : (assert.match(s, /under multiplication$/), (a, b) => a * b);
  const k = s.match(/multiples of \$(\d+)\$/), list = s.match(/^\$(\d), \\dots, (\d+)\$/), from = s.match(/integers from \$(\d+)\$ up/), two = s.match(/integers from \$-(\d+)\$ to \$(\d+)\$/), rat = /rationals/.test(s), I = list ? (x) => x >= n0(list[1]) && x <= n0(list[2]) : k ? (x) => whole(x) && x % n0(k[1]) === 0 : from ? (x) => whole(x) && x >= n0(from[1]) : two ? (x) => whole(x) && Math.abs(x) <= n0(two[2]) : /^odd/.test(s) ? (x) => whole(x) && Math.abs(x % 2) === 1 : /^negative/.test(s) ? (x) => whole(x) && x < 0 : /^positive/.test(s) ? (x) => (rat || whole(x)) && x > 0 : rat ? () => true : whole;
  const X = [...span(-80, 80), ...(rat ? [0.25, 0.5, 1.5, 2.5, -0.5, 0.2, 0.125] : [])].filter(I), few = X.filter((x) => Math.abs(x) < 9 || rat || k || from).slice(0, 14).concat(X.slice(-3), X.filter((x) => Math.abs(x) < 3));
  if (!X.every((a) => X.every((b) => I(op(a, b))))) return 'C'; if (!few.every((a) => few.every((b) => few.every((c) => kit.near(op(op(a, b), c), op(a, op(b, c))))))) return 'A';
  const e = X.find((y) => few.every((a) => kit.near(op(a, y), a) && kit.near(op(y, a), a))); if (e === undefined) return 'I';
  return few.every((a) => (rat && a ? I(1 / a) : [...X, ...span(-400, 400).filter(I)].some((b) => kit.near(op(a, b), e)))) ? 'G' : 'V';
}).join('')));
// Follow two corners of the polygon through the word, the last letter first.
each('words-of-turns-and-flips', (q) => { const n = get(q.ask, /polygon with \$(\d+)\$ corners/).map(n0)[0]; str(q, items(q).map((s) => { const L = [...s.slice(1, -1).matchAll(/([rs])(?:\^\{?(\d+)\}?)?/g)]; assert.equal(L.map((m) => m[0]).join(''), s.slice(1, -1)); let c = [0, 1]; for (const [, l, k] of L.reverse()) for (let j = 0; j < n0(k ?? 1); j++) c = c.map((x) => (l === 'r' ? (x + 1) % n : (n - x) % n)); return c[1] !== (c[0] + 1) % n ? 'F' : c[0] ? 'T' : 'E'; }).join('')); });

// ---------- 22
each('open-closed-both-neither', (q) => str(q, items(q).map((s) => {
  const t = s.slice(1, -1), E = 1e-7, part = (u) => { let m = u.match(/^([[(])(-?\d+), (-?\d+|\\infty)([\])])$/); if (m) { const a = n0(m[2]), b = m[3] === '\\infty' ? Infinity : n0(m[3]); return (x) => (m[1] === '[' ? x >= a : x > a) && (m[4] === ']' ? x <= b : x < b); } m = u.match(/^\\\{([-\d, ]+)\\\}$/); if (m) { const L = m[1].split(', ').map(n0); return (x) => L.includes(x); } m = u.match(/^\\\{\\frac\{(\d+)\}\{n\} : n \\ge 1\\\}$/); if (m) return (x) => x > 0 && kit.near(n0(m[1]) / x, Math.round(n0(m[1]) / x)); return { '\\mathbb R': () => true, '\\emptyset': () => false, '\\mathbb Z': Number.isInteger }[u] ?? assert.fail(u); };
  if (t === '\\mathbb Q') return 'N'; if (/frac/.test(t)) { const f = part(t), k = n0(t.match(/\d+/)[0]); assert.ok(f(k) && !f(k + E) && !f(0) && f(k / 1e6)); return 'N'; } // the points come as close to 0 as you like
  const m = t.match(/^\\mathbb R \\setminus (.*)$/), P = (m ? [m[1]] : t.split(' \\cup ')).map(part), I = m ? (x) => !P[0](x) : (x) => P.some((f) => f(x)), pts = [...new Set([...(t.match(/-?\d+/g) ?? []).map(n0), 0, 1, 0.5, -40, 40])], room = (x, J) => J(x - E) && J(x + E), open = pts.every((x) => !I(x) || room(x, I)), closed = pts.every((x) => I(x) || room(x, (y) => !I(y))); return open && closed ? 'B' : open ? 'O' : closed ? 'C' : 'N';
}).join('')));
each('test-by-preimages', (q) => {
  const [a, b] = get(q.ask, /open sets of \$X\$ are (.*?), those of \$Y\$ are (.*?)\. Write/).map((t) => maths(t).map((s) => s.match(/\d/g).map(n0))), nm = (s) => [...s].sort().join(''), X = new Set(['', '123', ...a.map(nm)]);
  for (const T of [a, b]) { const S = new Set(['', '123', ...T.map(nm)]); for (const x of S) for (const y of S) { assert.ok(S.has(nm(new Set([...x, ...y]))), 'no topology'); assert.ok(S.has(nm([...x].filter((c) => y.includes(c)))), 'no topology'); } }
  str(q, tf(items(q).map((s) => { const f = s.match(/\d/g).map(n0); return b.every((V) => X.has(nm([1, 2, 3].filter((x) => V.includes(f[x - 1]))))); })));
});
const SHAPE = { C: 'arc', I: 'arc', L: 'arc', M: 'arc', N: 'arc', S: 'arc', U: 'arc', V: 'arc', W: 'arc', Z: 'arc', E: '3', F: '3', T: '3', Y: '3', D: 'loop', O: 'loop', X: '4', A: 'loop+2', P: 'loop+1', B: '2 loops', H: '3-3' }; // drawn by hand, with the points of degree 2 left out
each('stretch-the-letters', (q) => str(q, tf(items(q).map((s) => { const [a, b] = get(s, /^([A-Z]) and ([A-Z])$/); return SHAPE[a] === SHAPE[b]; }))));
each('cross-every-bridge', (q) => str(q, items(q).map((s) => { const E = s.split(' '), P = [...new Set(E.join(''))]; const go = (at, left, home) => (!left.length ? !home || at === home : left.some((e, i) => e.includes(at) && go(e.replace(at, ''), left.filter((_, j) => j !== i), home))); return P.some((p) => go(p, E, p)) ? 'R' : P.some((p) => go(p, E, null)) ? 'O' : 'N'; }).join('')));
/** Proofs in words: [claim, what each sound line must contain, or null where any wording is sound]. The first line without it is the broken one. */
const NO = /^never$/;
each('prove-with-open-sets', (q) => kit.checkOrder(q));
each('gaps-in-open-set-proofs', byTable([
  [/then the set of points in all of them is open/, [null, null, NO, null]], [/is continuous and \$\w\$ is open, then \$\w\(\w\)\$ is open/, [null, null, NO, null]], [/is not open, then it is closed/, [null, null, NO, null]],
  [/is not continuous\.$/, [/\(0\.5, 1\.5\)/, /= \[0, \\infty\)/, /negative numbers/, /is not open/]], [/\\cup \w\$ is open/, [/ or \$/, null, /some \$\w > 0\$/, /\$(\w) \\subseteq \1 \\cup \w\$|\$(\w) \\subseteq \w \\cup \2\$/]],
]), 90);

// ---------- 23
each('curvature-from-inside', (q) => str(q, items(q).map((s) => { let m = s.match(/angles \$(\d+), (\d+), (\d+)\$/); if (m) { const t = m.slice(1).map(n0); assert.ok(t.every((x) => x > 9)); const e = t[0] + t[1] + t[2] - 180; return e > 0 ? 'P' : e ? 'N' : 'Z'; } m = get(s, /radius \$(\d+)\$ cm and length \$(\d+)\$/).map(n0); const f = m[1] / (2 * Math.PI * m[0]); assert.ok(Math.abs(f - 1) > 0.02); return f < 1 ? 'P' : 'N'; }).join('')));
each('carry-an-arrow', (q) => {
  // turn the arrow in many small steps: one round of a cone is w degrees of paper, on a globe the area gives the turn
  const w = q.ask.match(/sector with angle \$(\d+)\$ degrees/), nn = q.ask.match(/\\frac\{1\}\{(\d+)\}/); let turn = 0;
  if (w && !/tip outside/.test(q.ask)) { const rounds = /^An arrow is carried twice/.test(q.ask) ? 2 : (assert.match(q.ask, /carried once/), 1); for (let i = 0; i < 360 * rounds; i++) turn += 1 - n0(w[1]) / 360; } else if (nn) turn = (4 * Math.PI) / n0(nn[1]) * (180 / Math.PI); else assert.match(q.ask, /paper tube|tip outside the loop/);
  const a = ((turn % 360) + 360) % 360, ans = Math.min(a, 360 - a); only(q, (o) => Math.abs(n0(maths(o)[0]) - ans) < 1e-6); q.options.forEach((o) => assert.ok(n0(maths(o)[0]) <= 180));
});
each('do-the-charts-fit', (q) => str(q, tf(items(q).map((s) => {
  const F = maths(s).map((t) => (/e\^x/.test(t) ? (x) => x + Math.exp(x) : (x) => kit.read(t, '')({ x }))), D = (f, x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5, ratio = (x) => D(F[0], x) / D(F[1], x);
  return span(-8, 8).every((x) => { const k = ratio(x + 2e-3) / ratio(x + 0.2); return k < 60 && k > 1 / 60; });
}))));
each('prove-on-curved-spaces', (q) => {
  kit.checkOrder(q); const c = q.claim; let m;
  if ((m = c.match(/circle \$(\w)\^2 \+ (\w)\^2 = 1\$/))) { const [x, y] = m.slice(1), [u, v] = get(c, /let \$(\w) = .*? and \$(\w) = /); for (const a of [0.3, 1.2, 2.5, 4]) { const e = { [x]: Math.cos(a), [y]: Math.sin(a) }; e[u] = e[x] / (1 - e[y]); e[v] = e[x] / (1 + e[y]); q.lines.flatMap(maths).filter((t) => / = /.test(t)).forEach((t) => assert.ok(kit.read(t, '')(e), t)); assert.ok(kit.read(maths(c).at(-1), '')(e)); } }
  else if ((m = c.match(/ball of radius \$(\d+)\$ with \$ds\^2/))) { const b = n0(m[1]); assert.match(c, new RegExp(`= ${b * b} d.*\\+ ${b * b} .*length \\$${2 * b}\\\\pi`)); }
  else if ((m = c.match(/ball of radius \$(\d+)\$, a triangle/))) { const b = n0(m[1]); assert.ok(kit.near(4 * Math.PI * b * b / 8, n0(get(c, /area \$(\d+)\(/)[0]) * (Math.PI / 2))); }
  else if ((m = c.match(/tube of radius \$(\d+)\$/))) { const b = n0(m[1]); assert.ok(c.includes(`${4 * b * b}\\pi^2`) && q.lines[1].includes(`${2 * b}\\pi$ wide`)); } else assert.equal(c, 'No single chart covers a whole circle.');
});
each('gaps-on-curved-spaces', byTable([
  [/^One chart is enough/, [null, null, NO, null]], [/^An ant on a paper tube/, [null, null, NO, null]], [/^Two places/, [null, null, NO]],
  [/three right angles/, [/\\frac\{3\\pi\}\{2\}\$\.$/, /- \\pi = \\frac\{\\pi\}\{2\}/, (ls, q) => { const n = n0(get(q.claim, /radius \$(\d+)\$/)[0]), [k, a] = get(ls[2], /K = \\frac\{1\}\{(\d+)\}\$, so \$\w\$ has area \$(\d+) /); return n0(k) === n * n && n0(a) === n * n; }, null]], [/do not belong to one smooth atlas/, [/which is smooth/, /\\sqrt/, null, null]],
]), 90);

// ---------- 24
const side = (t) => t.split(' = ').map((x) => kit.read(x, ''));
each('where-curves-meet', (q) => str(q, items(q).map((s) => {
  const [c, l] = maths(s); let m; const at = l.match(/^([xy]) = (\d+|-\d+)$/);
  // how many points at x = r (1 + i s) style: count the degree left and the sign of the discriminant
  const quad = (a, b, k) => (a === 0 ? 'I' : b * b - 4 * a * k > 0 ? 'R' : b * b - 4 * a * k === 0 ? 'T' : 'C'), poly = (f) => { const [y0, y1, y2] = [f(0), f(1), f(-1)], a = (y1 + y2) / 2 - y0; return quad(Math.round(a * 1e6) / 1e6, (y1 - y2) / 2, y0); };
  if (/^y = .*x [+-] \d+$/.test(c)) { m = [c, l].map((t) => side(t)[1]); assert.equal(m[0]({ x: 1 }) - m[0]({ x: 0 }), m[1]({ x: 1 }) - m[1]({ x: 0 })); assert.notEqual(m[0]({ x: 0 }), m[1]({ x: 0 })); return 'I'; }
  const [f, g] = side(c), F = (x, y) => f({ x, y }) - g({ x, y }); if (at) { const v = n0(at[2]); return poly((t) => (at[1] === 'x' ? F(v, t) : F(t, v))); } const h = side(l)[1]; assert.match(l, /^y = /); return poly((t) => F(t, h({ x: t })));
}).join('')));
each('shape-at-the-origin', (q) => str(q, items(q).map((s) => {
  const [f, g] = side(maths(s)[0]), F = (x, y) => f({ x, y }) - g({ x, y }), h = 1e-3; assert.equal(F(0, 0), 0); const gx = (F(h, 0) - F(-h, 0)) / (2 * h), gy = (F(0, h) - F(0, -h)) / (2 * h); if (Math.abs(gx) > 0.1 || Math.abs(gy) > 0.1) return 'S';
  const A = (F(h, 0) + F(-h, 0)) / (h * h), C = (F(0, h) + F(0, -h)) / (h * h), B = (F(h, h) - F(h, -h) - F(-h, h) + F(-h, -h)) / (4 * h * h), d = B * B - A * C; return Math.abs(d) < 0.05 ? 'C' : d > 0 ? 'N' : 'P';
}).join('')));
// Polynomials in one letter over the field with three elements, by their coefficients; ideals there have one generator.
const F3 = [0, 1, 2], all = tuples(F3, 3), trim = (p) => { const a = [...p]; while (a.length && !a.at(-1)) a.pop(); return a; }, at = (p, x) => p.reduceRight((s, c) => (s * x + c) % 3, 0), mulP = (p, s) => { const o = Array(p.length + s.length - 1).fill(0); p.forEach((a, i) => s.forEach((b, j) => { o[i + j] = (o[i + j] + a * b) % 3; })); return o; }, addP = (p, s) => p.map((a, i) => (a + s[i]) % 3);
const inI = (p, g) => { let a = trim(p); const b = trim(g); if (!b.length) return !a.length; while (a.length >= b.length) { const c = (a.at(-1) * b.at(-1)) % 3, k = a.length - b.length; a = trim(a.map((x, i) => (((x - c * (b[i - k] ?? 0)) % 3) + 3) % 3)); } return !a.length; };
const Vof = (ps) => F3.filter((x) => ps.every((p) => at(p, x) === 0)).join(''), sub = (a, b) => [...a].every((c) => b.includes(c)), cap = (a, b) => [...a].filter((c) => b.includes(c)).join(''), cup = (a, b) => F3.filter((x) => a.includes(x) || b.includes(x)).join(''), sets = ['', '0', '1', '2', '01', '02', '12', '012'], I = (X) => all.filter((p) => sub(X, Vof([p]))).map(String), eqL = (a, b) => String(a) === String(b), every2 = (f) => all.every((p) => all.every((s) => f(p, s))), setPairs = (f) => sets.every((a) => sets.every((b) => f(a, b)));
const LAW = [
  [/^if \$S \\subseteq T\$, then \$V\(T\) \\subseteq V\(S\)\$/, () => every2((p, s) => sub(Vof([p, s]), Vof([p])))], [/^if \$S \\subseteq T\$, then \$V\(S\) \\subseteq V\(T\)\$/, () => every2((p, s) => sub(Vof([p]), Vof([p, s])))], [/then \$I\(Y\) \\subseteq I\(X\)\$/, () => setPairs((a, b) => !sub(a, b) || I(b).every((p) => I(a).includes(p)))], [/then \$I\(X\) \\subseteq I\(Y\)\$/, () => setPairs((a, b) => !sub(a, b) || I(a).every((p) => I(b).includes(p)))],
  [/^\$V\(S \\cup T\) = V\(S\) \\cap/, () => every2((p, s) => Vof([p, s]) === cap(Vof([p]), Vof([s])))], [/^\$V\(S \\cup T\) = V\(S\) \\cup/, () => every2((p, s) => Vof([p, s]) === cup(Vof([p]), Vof([s])))], [/^\$V\(fg\) = V\(f\) \\cup/, () => every2((p, s) => Vof([mulP(p, s)]) === cup(Vof([p]), Vof([s])))], [/^\$V\(fg\) = V\(f\) \\cap/, () => every2((p, s) => Vof([mulP(p, s)]) === cap(Vof([p]), Vof([s])))], [/^\$V\(f, g\) = V\(f\) \\cap/, () => every2((p, s) => Vof([p, s]) === cap(Vof([p]), Vof([s])))], [/^\$V\(f \+ g\) = /, () => every2((p, s) => Vof([addP(p, s)]) === cap(Vof([p]), Vof([s])))], [/^\$V\(f, g\) \\subseteq V\(f \+ g\)/, () => every2((p, s) => sub(Vof([p, s]), Vof([addP(p, s)])))],
  [/^\$V\(f\^2\) = V\(f\)/, () => all.every((p) => Vof([mulP(p, p)]) === Vof([p]))], [/then \$\(f\) = \(g\)\$/, () => every2((p, s) => Vof([p]) !== Vof([s]) || (inI(p, s) && inI(s, p)))], [/^\$X \\subseteq V\(I\(X\)\)/, () => sets.every((a) => sub(a, Vof(I(a).map((p) => p.split(',').map(n0)))))], [/^\$J \\subseteq I\(V\(J\)\)/, () => every2((g, h) => !inI(mulP(g, h), g) || sub(Vof([g]), Vof([mulP(g, h)])))], [/^\$J = I\(V\(J\)\)/, () => every2((g, p) => !sub(Vof([g]), Vof([p])) || inI(p, g))],
  [/^\$I\(X \\cup Y\) = I\(X\) \\cap/, () => setPairs((a, b) => eqL(I(cup(a, b)), I(a).filter((p) => I(b).includes(p))))], [/^\$I\(X \\cup Y\) = I\(X\) \\cup/, () => setPairs((a, b) => I(a).concat(I(b)).every((p) => I(cup(a, b)).includes(p)))], [/^if \$f\^2 \\in I\(X\)/, () => sets.every((a) => all.every((p) => !sub(a, Vof([mulP(p, p)])) || sub(a, Vof([p]))))], [/^if \$f\^2 \\in J\$/, () => every2((g, p) => !inI(mulP(p, p), g) || inI(p, g))], [/^if \$fg \\in I\(X\)/, () => sets.every((a) => every2((p, s) => !sub(a, Vof([mulP(p, s)])) || sub(a, Vof([p])) || sub(a, Vof([s]))))], [/^if \$1 \\in J\$/, () => all.every((g) => !inI([1, 0, 0], g) || Vof([g]) === '')],
].map(([re, f]) => [re, f()]);
each('equations-and-shapes', (q) => str(q, tf(items(q).map((s) => { const h = LAW.filter(([re]) => re.test(s)); assert.equal(h.length, 1, s); return h[0][1]; }))), 90);
each('prove-with-ideals', (q) => kit.checkOrder(q));
each('gaps-in-ideal-proofs', byTable([
  [/are ideals of polynomials, then/, [null, null, NO, null]], [/have the same real zeros/, [null, NO, null]], [/^Every line meets/, [null, null, NO]], [/over \$\\mathbb\{R\}\$\. Then \$I/, [/exactly when \$\w = 0\$/, null, null, /no term of degree below \$2\$/]], [/^\$V\(\w, \w\) \\subseteq V\(\w \+ \w\)\$ for all/, [/ and \$/, /\) \+ \w\(/, /\$\w \\in V\(\w \+ \w\)\$\.$/]],
]), 90);
covered(21, 24);
void R;
