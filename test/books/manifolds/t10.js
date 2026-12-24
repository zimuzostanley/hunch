// Chapter 10 again: closedness by differences, periods by walking the loops, Betti numbers by counting monomials or by other routes.
import { PROOF, area, assert, ev, grab, range } from './kit.js';
import { agrees, matrices, points } from './kitb.js';
import { add, box, by, det, dot, len, parts, rank, which } from './geo.js';
import { dForm, formFn, unit, wedgeFn } from './form.js';

const TAU = 2 * Math.PI, rnd = (x, d = 6) => Math.round(x * 10 ** d) / 10 ** d || 0, total = (a) => a.reduce((x, y) => x + y, 0), E2 = unit(2);
/** The integral of a form of degree 1 along c, 0 <= t <= 1. */
const along = (w, c, n = 2000) => { let s = 0; const h = 1 / n; for (let i = 0; i < n; i++) { const a = c(i * h), b = c((i + 1) * h), m = c((i + 0.5) * h); s += w(m, [add(b, a, -1)]); } return s; };
const circle = (c, r, k = 1) => (t) => [c[0] + r * Math.cos(TAU * k * t), c[1] + r * Math.sin(TAU * k * t)];
const coef = (s, name) => { const m = s.replace(/ /g, '').match(new RegExp(`(^|[+-])(\\d*)${name}(?![\\d^])`)); return m ? (m[1] === '-' ? -1 : 1) * (m[2] || 1) : 0; };
const exactOn = (row) => {
  if (row.startsWith('the area form')) return Math.abs(area(Math.sin, 0, Math.PI, 40)) < 1e-6; const [f, times, set] = grab(row, /^\$(.*?)\$ (times \d+ )?on (.*)$/); void times;
  if (f.includes('\\wedge')) { const w = formFn(f); return set === 'the plane' || Math.abs(w([0.3, 0.2], E2)) < 1e-9; }
  if (f.includes('theta')) { const w = formFn(f.replace(/d\\theta/g, 'dt').replace(/\\theta/g, 't'), 't'); return Math.abs(along((p, v) => w(p, v), (t) => [TAU * t])) < 1e-6; }
  const w = formFn(f); if (set.startsWith('the torus')) return [[1, 0], [0, 1]].every((d) => Math.abs(along(w, (t) => add([0.17, 0.41], d, t), 400)) < 1e-6);
  const n = [...set.matchAll(/\d+/g)].map((m) => +m[0]), c = set.startsWith('the half') ? [n[0] + 3, 1] : [0, 0], r = set.startsWith('the ring') ? (n[0] + n[1]) / 2 : 2; for (const a of [0.3, 1.9, 4.4]) { const p = add(c, [r * Math.cos(a), r * Math.sin(a)]); if (Math.abs(dForm(w)(p, E2)) > 1e-5) return false; } return Math.abs(along(w, circle(c, r))) < 1e-3;
};
/** Small whole numbers (u, v) that fulfil two equations. */
const solve = (A, m, R = 6) => { const out = []; for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) if (A.every((a, i) => a[0] * u + a[1] * v === m[i])) out.push([u, v]); assert.equal(out.length, 1); return out[0]; };
/** b_0, b_1, b_2 from the Euler number, for a connected surface; for pieces of space from the plane times a line, or from spheres about the points. */
const betti = (s) => { const k = +(s.match(/without (\d+)|with (\d+) M/)?.slice(1).find(Boolean) ?? 0), g = +(s.match(/genus (\d+)/)?.[1] ?? 0); if (/R\^3|ball/.test(s)) return s.includes('lines') ? [1, 1 - (1 - k), 0] : [1, 0, range(k, () => 1).length]; const chi = (s.startsWith('the plane') ? 1 : 2) - 2 * g - k, closed = s.includes('closed') && !k ? 1 : 0; return [1, 1 + closed - chi, closed]; };
/** The degrees of a basis of H, one by one. */
const degrees = (x) => { const m = x.match(/^(S|T|\\mathbb CP|\\Sigma)[\^_]\{?(\d+)\}?$/); assert.ok(m, x); const n = +m[2]; if (m[1] === 'S') return [0, n]; if (m[1] === 'T') return range(1 << n, (i) => total([...i.toString(2)].map(Number))); if (m[1] === '\\Sigma') return [0, ...range(2 * n, () => 1), 2]; return range(n + 1, (i) => 2 * i); };
const ways = (lists, k) => (lists.length ? total(lists[0].map((d) => ways(lists.slice(1), k - d))) : +(k === 0));
/** Eigenvalues of a symmetric matrix, by turning away the largest entry beside the diagonal. */
const eigen = (B) => { const A = B.map((x) => [...x]), n = A.length; for (let s = 0; s < 60; s++) { let p = 0, q = 1, m = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(A[i][j]) > m) { m = Math.abs(A[i][j]); p = i; q = j; } if (m < 1e-12) break; const th = 0.5 * Math.atan2(2 * A[p][q], A[p][p] - A[q][q]), c = Math.cos(th), d = Math.sin(th); for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a + d * b; A[k][q] = c * b - d * a; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a + d * b; A[q][k] = c * b - d * a; } } return range(n, (i) => A[i][i]); };
const turned = (n) => det(range(n + 1, (i) => range(n + 1, (j) => (i === j ? -1 : 0)))) > 0;
const mean = (f) => { const n = 48; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += f(i / n, j / n); return s / n ** 2; };

/** Numbers in words are printed with a real minus sign. */
const plain = (all) => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.map((f) => (f === PROOF ? f : (q, a) => f({ ...q, ask: q.ask.replace(/−/g, '-') }, a)))]));

export default plain({
  'closed-or-exact': [
    (q, a) => a === which(q, exactOn),
    (q) => { const [P, Q] = grab(q.ask, /\\omega = \((.*?)\)\\,dx \+ \((.*?)\)\\,dy\$ is closed/), [p, e] = points(q.ask).slice(-2), at = (c) => { const w = formFn(`(${P})\\,dx + (${Q})\\,dy`); return (z, v) => w(z, v, { c }); }, z = [0.83, 1.17], d0 = dForm(at(0))(z, E2), d1 = dForm(at(1))(z, E2), c = Math.round((d0 / (d0 - d1)) * 1e4) / 1e4; return [c, rnd(along(at(c), (t) => add(p, add(e, p, -1), t), 4000), 3)].map((x, i) => (Math.abs(x - q.fields[i].answer) < 2e-3 * (1 + Math.abs(x)) ? q.fields[i].answer : x)); },
    (q) => { const [w, f] = grab(q.ask, /\\omega = (.*?) \+ d\((.*)\)\$\. A curve/), [p, e] = points(q.ask.split('A curve')[1]), [way, deg] = grab(q.ask, /turns (\w+) round 0 by (\d+)°/), s = (way === 'clockwise' ? -1 : 1) * deg / 360, c = (t) => { const r = p[0] + (len(e) - p[0]) * t; return [r * Math.cos(TAU * s * t), r * Math.sin(TAU * s * t)]; }; assert.ok(len(add(c(1), e, -1)) < 1e-9, 'the curve ends elsewhere'); const F = (z) => ev(f, { x: z[0], y: z[1] }); return [rnd(along(formFn(w), c) / Math.PI, 3), F(e) - F(p)]; },
  ],
  periods: [
    (q) => { const A = [...q.ask.matchAll(/(-?\d+) round \$(\w)\$/g)], P = A.map((_, i) => [2 * i, 0]), w = (z, [v]) => total(A.map((m, i) => { const d = add(z, P[i], -1); return (m[1] * (d[0] * v[1] - d[1] * v[0])) / (TAU * dot(d, d)); })), one = A.map((_, i) => along(w, circle(P[i], 0.5), 2000)); return rnd(total(grab(q.ask, /along the loop \$(.*?)\$/)[0].split('\\,').map((x) => { const [l, e] = grab(x, /^(\w)(?:\^\{(-?\d+)\})?$/); return one[A.findIndex((m) => m[2] === l)] * (e ?? 1); })), 3); },
    (q) => { const [a, b, w] = points(q.ask); return solve([[a[0], b[0]], [a[1], b[1]]], w); },
    (q) => { const L = grab(q.ask, /generated by \$(.*?)\$/)[0].split(', '), R = [...q.ask.matchAll(/\$([^$]*) = 1\$/g)].map((m) => L.map((l) => total(m[1].split('\\,').filter((x) => x[0] === l).map((x) => +(x.match(/\{(-?\d+)\}/)?.[1] ?? 1))))); return L.length - rank(R); },
  ],
  'betti-numbers': [
    (q) => { const [A, B] = grab(q.ask, /disjoint union of (.*) and (.*?)\. Find/); return add(betti(A), betti(B)); },
    (q) => { const [u, v, w, k] = grab(q.ask, /\$U\$ (.*?); \$V\$ (.*?); \$U \\cap V\$ (.*?)\..*ranks (.*?)\. Find/).map((s) => s.split(', ').map(Number)), out = []; let left = 0; for (const i of [0, 1, 2]) { assert.ok(k[i] <= Math.min(u[i] + v[i], w[i])); out.push(left + u[i] + v[i] - k[i]); left = w[i] - k[i]; } return out; },
    (q) => { const [k, s] = grab(q.ask, /H\^\{(\d+)\}\((.*?)\)\$/); return ways(s.split(' \\times ').map(degrees), +k); },
  ],
  'ring-products': [
    (q) => { if (q.ask.includes('gamma')) { const [a, b, c] = grab(q.ask, /\\alpha = (.*?)\$, \$\\beta = (.*?)\$, \$\\gamma = (.*?)\$/).map((s) => formFn(s.replace(/d\(\\sin 2\\pi y\)/, '2\\pi\\cos(2\\pi y)\\,dy').replace(/\+ d\(\\cos 2\\pi z\)/, '- 2\\pi\\sin(2\\pi z)\\,dz'))), w = wedgeFn(a, 1, wedgeFn(b, 1, c)); let s = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) s += w([0.1, i / 8, j / 8], unit(3)) / 64; return rnd(s); } const [a, b] = grab(q.ask, /\\alpha = (.*?)\$ and \$\\beta = (.*?)\$/).map((s) => formFn(s, 'xyzu')); return rnd(wedgeFn(a, 2, b)([0, 0, 0, 0], unit(4))); },
    (q) => { const [n, m, f, N] = grab(q.ask, /On \$\\mathbb CP\^(\d) \\times \\mathbb CP\^(\d)\$ find the integral of \$\((.*?)\)\^\{?(\d)/), a = coef(f, 'u'), b = coef(f, 'v'); assert.equal(+n + +m, +N); let P = { '0,0': 1 }; for (let i = 0; i < N; i++) { const o = {}; for (const [k, c] of Object.entries(P)) { const [x, y] = k.split(',').map(Number); if (x < n) o[`${x + 1},${y}`] = (o[`${x + 1},${y}`] ?? 0) + a * c; if (y < m) o[`${x},${y + 1}`] = (o[`${x},${y + 1}`] ?? 0) + b * c; } P = o; } return P[`${n},${m}`]; },
    // What the ring allows, map by map; a sphere of equal dimension can always be reached.
    (q, a) => a === which(q, (row) => { const [A, B, D] = grab(row, /^from (.*?) to (.*?) with degree \$?(-?\d+)/), d = +D; if (/^\$S\^\{?\d\}?\$$/.test(B)) return true; if (/^\$S\^\{?\d\}?\$$/.test(A)) return d === 0; if (B.includes('CP')) return A.includes('CP') ? d >= 0 && Number.isInteger(Math.sqrt(d)) : d % 2 === 0; if (A.includes('CP')) return d === 0; const g = (x) => (x.includes('genus') ? +x.match(/\d+/)[0] : 1); return g(A) >= g(B); }),
  ],
  'top-cohomology': [
    (q, a) => a === which(q, (row) => { if (row.startsWith('the disjoint')) return true; if (/\\mathbb R[\^$]|without|band|bundle/.test(row)) return false; return [...row.matchAll(/RP\^\{(\d+)\}/g)].every((m) => turned(+m[1])); }),
    (q) => { if (q.ask.includes('sphere')) { const f = grab(q.ask, /is \$\((.*) - m\)\\,dA/)[0], R = +grab(q.ask, /radius (\d)/)[0]; return agrees(q, box((a, b) => { const p = by(R, [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]); return ev(f, { x: p[0], y: p[1], z: p[2] }) * Math.sin(a); }, [0, Math.PI], [0, TAU], 14) / (2 * TAU), 1e-5); } const f = grab(q.ask, /for which \$\((.*)\)\\,dx \\wedge dy - m/)[0]; return agrees(q, mean((x, y) => ev(f, { x, y })), 1e-6); },
  ],
  'duality-counts': [
    (q) => { const n = +grab(q.ask, /dimension (\d)/)[0], b = Object.fromEntries([...q.ask.matchAll(/b_(\d) = (\d+)/g)].map((m) => [m[1], +m[2]])); if (n % 2) { const l = range(n + 1, (i) => (i === 0 || i === n ? 1 : b[i] ?? b[n - i])); return [l[n - 1], total(l), total(l.map((x, i) => (i % 2 ? -x : x)))]; } const chi = +grab(q.ask, /\\chi\(M\) = (-?\d+)/)[0]; for (let x = 0; x < 200; x++) { const l = n === 4 ? [1, b[1], x, b[1], 1] : [1, b[1], b[4], x, b[4], b[1], 1]; if (total(l.map((y, i) => (i % 2 ? -y : y))) === chi) return n === 4 ? [x, b[1], 1] : [b[4], x, b[1]]; } return false; },
    // Compact supports: the cohomology of the closed-up space relative to the points at its ends.
    (q) => { const s = q.ask, k = +(s.match(/without (\d+)/)?.[1] ?? 0); if (s.includes('genus')) { const g = +grab(s, /genus (\d+)/)[0]; return [2 * g + (k - 1), 1, 0]; } if (s.includes('line')) { const p = +grab(s, /and (\d+) points?/)[0]; return [p, k, p]; } const [a, m] = grab(s, /S\^(\d+) \\times \\mathbb R\^(\d+)/).map(Number), H = (d) => +(d === m) + +(d === a + m), [i, j] = grab(s, /H_c\^\{?(\d+).*H_c\^\{?(\d+)/).map(Number); return [H(i), H(j), +(j === a)]; },
    (q, a) => a === which(q, (row) => { const [n, l] = grab(row, /^dimension (\d): (.*)$/), b = l.split(', ').map(Number); assert.equal(b.length, +n + 1); return b[0] === 1 && [...b].reverse().join() === b.join() && !(n % 4 === 2 && b[n / 2] % 2); }),
  ],
  'curves-and-forms': [
    (q) => { const c = parts(grab(q.ask, /let \$c\(t\) = \((.*?)\)\$, \$0/)[0]), m = q.ask.match(/, walked (?:(\d+) times)?( ?backwards)?/), k = m ? (m[1] ?? 1) * (m[2] ? -1 : 1) : 1, I = c.map((f) => k * (ev(f, { t: 1 }) - ev(f, { t: 0 }))); return q.ask.includes('\\omega \\wedge \\eta') ? [-I[1] || 0, I[0]] : [I[1], -I[0] || 0]; },
    (q) => { const [x, y, c] = grab(q.ask, /Let \$x = (.*?)\$ and \$y = (.*?)\$\. Find \$x \\cdot \((\d)x/), N = ['a_1', 'b_1', 'a_2', 'b_2'], u = N.map((n) => coef(x, n)), v = N.map((n, i) => c * u[i] + coef(y, n)), J = [[0, 1, 0, 0], [-1, 0, 0, 0], [0, 0, 0, 1], [0, 0, -1, 0]]; return dot(u, J.map((r) => dot(r, v))); },
  ],
  'intersection-forms': [
    (q) => { const e = eigen(matrices(q.ask)[0]); return [e.filter((x) => x > 1e-9).length, e.filter((x) => x < -1e-9).length]; },
    (q) => { const P = [...q.ask.split('Find')[0].matchAll(/(one|(\d) copies of) \$(.*?)\$/g)].flatMap((m) => range(+(m[2] ?? 1), () => m[3])), kind = (s) => (s.includes('overline') ? [3, [-1]] : s.includes('CP') ? [3, [1]] : s.includes('S^2') ? [4, eigen([[0, 1], [1, 0]])] : [0, []]), K = P.map(kind), e = K.flatMap((x) => x[1]); return [e.length, rnd(total(e.map(Math.sign))), total(K.map((x) => x[0])) - 2 * (P.length - 1)]; },
  ],
  'torus-periods': [
    (q) => { const w = formFn(grab(q.ask, /\\omega = (.*?)\$\. Find/)[0]), c = parts(grab(q.ask, /c\(t\) = \((.*?)\)\$, \$0/)[0]); return rnd(along(w, (t) => c.map((f) => ev(f, { t })), 3000), 3); },
    (q) => { if (q.ask.includes('dy \\wedge dz') || q.ask.includes('d\\eta')) { const [u, v] = matrices(q.ask).map((A) => A.map((r) => r[0])); return rnd(formFn(grab(q.ask, /\\omega = (.*?) \+ d\\eta/)[0])([0, 0, 0], [u, v])); } const [m, k] = grab(q.ask, /integral (-?\d+) over.*?and (-?\d+) over/).map(Number); return solve(points(q.ask).slice(-2), [m, k]); },
    (q) => { const [m, k] = grab(q.ask, /integrals (-?\d+) and (-?\d+) over/).map(Number), [u, v] = solve(points(q.ask).slice(-2), [m, k]), size = (s) => mean((x, y) => (u + s * Math.cos(TAU * x) + s * Math.sin(TAU * (x + y))) ** 2 + (v + s * Math.sin(TAU * (x + y))) ** 2); assert.ok(size(0.2) > size(0)); return rnd(size(0)); },
  ],
  'hard-cohomology': [
    (q) => { const A = matrices(q.ask)[0], k1 = 2 - rank(range(2, (i) => range(2, (j) => A[j][i] - (i === j)))), k2 = +(Math.abs(det(A) - 1) < 1e-9); return [1 + k1, k1 + k2, k2]; },
    // Alexander's duality in the sphere: loops of what is taken away, and its components less one. All lines meet at the point at infinity.
    (q) => { if (q.ask.includes('knotted')) { const n = (w) => +(q.ask.match(new RegExp(`(\\d+) ${w}`))?.[1] ?? 0), k = n('knotted'), m = n('point'), l = n('line'), S = q.ask.includes('S^3'); return [k + l, k + m + (S ? 0 : 1) - 1]; } const [d, k, T] = grab(q.ask, /degrees ([\d, ]+)\. Classes.*H\^\{(\d+)\}\(.*\\times (\w\^\d)\)/), g = [...d.split(', ').map(Number), ...range(T[0] === 'S' ? 1 : +T[2], () => 1)]; return ways(g.map((x) => [0, x]), +k); },
    (q, a) => a === which(q, (row) => { if (row.includes('genus')) return true; if (row.includes('RP')) return false; const S = [...row.matchAll(/S\^\{?(\d+)/g)].map((m) => +m[1]), T = [...row.matchAll(/T\^\{?(\d+)/g)].map((m) => +m[1]); return S.every((n) => n === 2) && T.every((n) => n % 2 === 0); }),
  ],
  ...Object.fromEntries(['loops-proofs', 'loop-class-proofs', 'homotopy-proofs', 'glueing-proofs', 'betti-proofs', 'top-degree-proofs', 'degree-proofs', 'duality-proofs', 'de-rham-proofs', 'obstruction-proofs'].map((x) => [x, [PROOF, PROOF]])),
});
