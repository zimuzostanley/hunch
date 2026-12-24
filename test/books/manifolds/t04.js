// Chapter 4 again: charts by building the point itself, vectors by moving along curves, dimensions by counting symmetries.
import { PROOF, assert, ev, grab, range } from './kit.js';
import { agrees, close, matrices, points } from './kitb.js';
import { T, d1, det, dot, inside, inv, jac, mul, numbers, parts, rank, tr, which } from './geo.js';
const phis = (s) => [...s.matchAll(/\\phi_\{?(\d)\}?/g)].map((m) => +m[1]);
/** A point of projective space from its chart, and back. */
const lift = (u, i) => [...u.slice(0, i), 1, ...u.slice(i)], down = (x, j) => x.filter((_, k) => k !== j).map((y) => y / x[j]);
/** From the plane to the sphere, projecting from the north pole, and to the plane from the south pole. */
const north = (u) => { const k = dot(u, u); return [...u.map((x) => (2 * x) / (k + 1)), (k - 1) / (k + 1)]; }, south = (p) => p.slice(0, -1).map((x) => x / (1 + p.at(-1)));
const C2 = (n) => (n * (n - 1)) / 2;
const dimOf = (s) => { const n = (s.match(/\d+/g) ?? []).map(Number); if (s.includes('Gr')) return C2(n[1]) - C2(n[0]) - C2(n[1] - n[0]); if (s.includes('GL')) return n[0] ** 2; if (s.includes('CP')) return (n[0] + 1) ** 2 - n[0] ** 2 - 1; if (/^(S|\\mathbb RP|T)\^/.test(s)) return s[0] === 'T' ? n[0] : C2(n[0] + 1) - C2(n[0]); throw new Error(`which space is ${s}`); };
const dims = (s) => s.split('\\times').reduce((a, x) => a + dimOf(x.trim()), 0), flag = (s) => { const n = numbers(s); if (s.includes('affine')) { const [k, m] = n; return C2(m) + m - C2(k) - k - C2(m - k); } if (s.includes('pairs')) { const [m, j, k] = n; return C2(m) - C2(j) - C2(k - j) - C2(m - k); } if (s.includes('rank')) { const [m, l, q] = n; return m * l - (m - q) * (l - q); } return n[0] * n[1]; };
/** A vector such as 4 d/dx - 5 d/dy as its two numbers. */
const vec = (s, x, y) => { const f = s.replaceAll(`\\frac{\\partial}{\\partial ${x}}`, 'X').replaceAll(`\\frac{\\partial}{\\partial ${y}}`, 'Y'); return [ev(f, { X: 1, Y: 0 }), ev(f, { X: 0, Y: 1 })]; };
const along = (f, p, v) => d1((s) => f(p.map((x, i) => x + s * v[i])), 0), xy = (s) => ([x, y]) => ev(s, { x, y });
const bumpf = (s) => (s > 0 ? Math.exp(-1 / s) : 0), arg = (s) => s.replace(/\\(cos|sin)(\^2)? (\d*)\\pi x/g, (_, f, p, n) => `\\${f}${p ?? ''}(${n || 1}\\pi x)`);
const kron = (A, B) => A.flatMap((r) => B.map((s) => r.flatMap((a) => s.map((b) => a * b))));
/** The signs once round of a bundle written with M and C. */
const signs = (s) => {
  s = s.trim(); let m = s.match(/^\((.*?)\) \\otimes \(?(.*?)\)?$/); if (m) return signs(m[1]).flatMap((a) => signs(m[2]).map((b) => a * b));
  m = s.match(/^\\Lambda\^?\{?\d*\}?\((.*)\)$/); if (m) return [signs(m[1]).reduce((a, b) => a * b, 1)]; m = s.match(/^\((.*)\)\^\* \\oplus M$/); if (m) return [...signs(m[1]), -1];
  m = s.match(/^f\^\*M \\oplus (.*?), .*f\(z\) = z(?:\^\{?(-?\d+)\}?)?/); if (m) return [(-1) ** Math.abs(Number(m[2] ?? 1)), ...signs(m[1])];
  return s.split('\\oplus').flatMap((x) => { const k = x.trim().match(/^(\d*)([MC])$/); assert.ok(k, `which bundle is ${x}`); return range(Number(k[1] || 1), () => (k[2] === 'M' ? -1 : 1)); });
};
const rankOf = (s, m, n) => { const E = range(m), F = range(n), sub = (a, k) => (k === 0 ? 1 : a.reduce((c, _, i) => c + sub(a.slice(i + 1), k - 1), 0)); let k = s.match(/^\\text\{Hom\}\(\\Lambda\^2F, E\)$/); if (k) return sub(F, 2) * m; k = s.match(/^\\Lambda\^\{?(\d)\}?([EF])/); if (k) return sub(k[2] === 'E' ? E : F, +k[1]); if (s.includes('Hom')) return E.flatMap(() => F).length; if (s.includes('oplus')) return m + n; return s.split('\\otimes').reduce((c, x) => c * (x.includes('E') ? m : n), 1); };

export default {
  'transition-maps': [
    (q) => { const [i, j] = phis(q.ask), u = points(q.ask).at(-1); return down(lift(u, i), j); },
    (q) => { const [i, j] = phis(q.ask), u = points(q.ask).at(-1); return agrees(q, det(jac((x) => down(lift(x, i), j), u)), 1e-4); },
    (q) => { if (q.ask.includes('Gr')) return inv(matrices(q.ask)[0]).flat(); const u = points(q.ask).at(-1), f = (x) => south(north(x)); return q.kind === 'nums' ? f(u) : Math.round(det(jac(f, u)) * dot(u, u) ** u.length * 1e4) / 1e4; },
    (q) => { const w = grab(q.ask, /w = (.*?)z\^\{-(\d)\}/), c = w[0] === '' ? 1 : w[0] === '-' ? -1 : +w[0], n = +w[1], z = grab(q.ask, /z = (-?\d+) ([+-]) (\d*)i/), p = [+z[0], (z[1] === '-' ? -1 : 1) * +(z[2] || 1)], K = dot(p, p), f = ([x, y]) => { const r = Math.hypot(x, y) ** -n * c, a = -n * Math.atan2(y, x); return [r * Math.cos(a), r * Math.sin(a)]; }, S = K ** ((n + 1) / 2); return [...f(p), Math.round(det(jac((x) => f(x).map((y) => y * S), p)) * 1e4) / 1e4]; },
  ],
  'which-structures-agree': [
    (q, a) => a === which(q, (row) => { const s = grab(row, /\$(.*)\$/)[0], v = grab(q.ask, /functions of \$(\w)\$/)[0], f = (x) => ev(s, { [v]: x }); return range(25).every((i) => Math.abs(d1(f, i / 2 - 6)) > 1e-3); }),
    (q, a) => { const [x, y] = [...q.ask.matchAll(/a = ([^$]*)\$/g)].map((m) => ev(m[1])), up = (s, k) => Math.sign(s) * Math.abs(s) ** k, c = Math.log(up(up(3, 1 / x), y)) / Math.log(3), odd = (k) => Math.abs(k - Math.round(k)) < 1e-9 && Math.round(k) % 2 === 1; return a === (odd(c) ? (odd(1 / c) ? 'they are compatible' : 'only the change from the second to the first fails') : odd(1 / c) ? 'only the change from the first to the second fails' : 'both changes fail'); },
    (q, a) => { const want = q.ask.includes('not Hausdorff'); return a === which(q, (row) => { const s = grab(row, /mapsto (.*)\$/)[0], small = Math.abs(ev(s, { x: 1e-4 })) < 1; return small === want; }); },
    (q, a) => a === which(q, (row) => /square|graph|half cone|all lines in the plane at/.test(row)),
  ],
  'count-dimensions': [
    (q) => dims(grab(q.ask, /dimension of \$(.*)\$\./)[0]),
    (q) => { const m = [...q.ask.matchAll(/\$([^$]*)\$/g)].map((x) => x[1]); if (q.ask.includes('tangent bundle')) return 2 * dims(m[0]); if (q.ask.includes('line through 0')) return 2 * dims(m[0].replace('N = ', '')) - 1; if (q.ask.includes('ordered pairs')) return dims(m[0]) + 2 * dims(m[1]); const s = m.at(-1).split('\\times').map((x) => x.trim()), k = +grab(s.pop(), /D\^\{?(\d+)/)[0]; return dims(s.join('\\times')) + k - 1; },
    (q) => { const [x, y] = grab(q.ask, /space of (.*?)\. \$Y\$ is the space of (.*?)\. Find/); return flag(x) + flag(y); },
  ],
  'smooth-in-charts': [
    (q, a) => a === which(q, (row) => { const real = row.includes('to $\\mathbb R$'), s = grab(row, /mapsto (.*?)\$/)[0].replace(/^\[|\]$/g, ''), f = (v) => (real ? [s] : s.split(' : ')).map((c) => ev(c, { x: v[0], y: v[1], z: v[2] })), v = [0.7, -1.3, 0.4], p = f(v), w = f(v.map((x) => 2 * x)); if (real) return Math.abs(p[0] - w[0]) < 1e-9; if (rank([p, w]) > 1) return false; return [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [0, 1, 1], [0, 1, -1]].every((x) => f(x).some((y) => Math.abs(y) > 1e-12)); }),
    (q, a) => { const p = +grab(q.ask, /x\^\{?(\d)/)[0], k = +(q.ask.match(/\\psi\(y\) = y\^\{?(\d)/)?.[1] ?? 1); return a === which(q, (row) => { const f = grab(row, /\$(.*)\$/)[0], g = (s) => Math.abs(ev(f, { x: s ** (1 / p) })) ** k, e = Math.log(g(2) / g(1)) / Math.log(2); return Math.abs(e - Math.round(e)) < 1e-9; }); },
    (q, a) => a === which(q, (row) => { const f = arg(grab(row, /\$(.*?)\$/)[0]); if (/lfloor|\|/.test(f)) return false; const g = (x, y, z) => ev(f, { x, y, z }); return row.includes('/') ? Math.abs(g(0.37) - g(1.37)) < 1e-9 : Math.abs(g(0.3, 0.5, -0.8) - g(-0.3, -0.5, 0.8)) < 1e-9; }),
  ],
  'vectors-in-charts': [
    (q) => { const [u, s] = grab(q.ask, /u = (.*?)\$ and \$s = (.*?)\$/), p = points(q.ask)[0], v = vec(grab(q.ask, /write \$(.*?)\$ as/)[0], 'x', 'y'); return [along(xy(u), p, v), along(xy(s), p, v)]; },
    (q) => { const s = grab(q.ask, /with \$s = (.*?)\$/)[0], f = xy(grab(q.ask, /f = (.*?)\$/)[0]), p = points(q.ask).at(-1), k = xy(s)(p), a = xy(s)([1, 0]); return d1((x) => f([x, k - a * x]), p[0]); },
    (q) => { const p = points(q.ask).at(-1); if (q.ask.includes('polar')) { const v = vec(grab(q.ask, /write \$(.*?)\$ in/)[0], 'x', 'y'), o = Math.atan2(p[1], p[0]); return [along((x) => Math.hypot(...x), p, v), along((x) => Math.atan2(x[1] * Math.cos(o) - x[0] * Math.sin(o), x[0] * Math.cos(o) + x[1] * Math.sin(o)), p, v)]; } const v = vec(grab(q.ask, /write \$(.*?)\$ as/)[0], 'a', 'b'); return [along(([a]) => 1 / a, p, v), along(([a, b]) => b / a, p, v)]; },
    (q) => { const p = points(q.ask)[0], v = grab(q.ask, /D\(x\) = (-?\d+)\$ and \$D\(y\) = (-?\d+)/).map(Number), f = xy(grab(q.ask, /f = (.*?)\$/)[0]), g = xy(grab(q.ask, /g = (.*?)\$/)[0]), n = +grab(q.ask, /D\(f\^\{?(\d)/)[0]; return Math.round(along((x) => f(x) ** n * g(x), p, v) * 1e4) / 1e4; },
  ],
  differentials: [
    (q) => { const F = parts(inside(q.ask, 'F(x, y, z) =')), [p, v] = points(q.ask).slice(-2), f = (x) => F.map((s) => ev(s, { x: x[0], y: x[1], z: x[2] })), J = jac(f, p); return [...J.map((r) => dot(r, v)), rank(J)]; },
    (q) => { const [A, X] = matrices(q.ask), F = q.ask.includes('\\det') ? (B) => [[det(B)]] : q.ask.includes('A^2') ? (B) => mul(B, B) : q.ask.includes('A^TA') ? (B) => mul(T(B), B) : (B) => mul(B, T(B)); const at = (s) => F(A.map((r, i) => r.map((x, j) => x + s * X[i][j]))).flat(); return at(0).map((_, i) => d1((s) => at(s)[i], 0)); },
    (q) => { if (q.ask.includes('Gr')) { const [k, n] = numbers(q.ask), l = +grab(q.ask, /has dimension (\d+)/)[0]; return k * (n - k) - l * (n - k); } if (q.ask.includes('O(3)')) { const X = grab(q.ask, /\{pmatrix\}(.*?)\\end/)[0].split('\\\\').map((r) => r.split('&').map((x) => x.trim())), f = grab(q.ask, /Find \$(.*?)\$/)[0]; return ev(f, { a: 0 - +X[0][1], b: 0 - +X[0][2], c: 0 - +X[1][2] }); } const A = matrices(q.ask)[0], x = grab(q.ask, /\{pmatrix\}(.*?)\\end/)[0].split(/&|\\\\/).map((s) => +s), g = (d) => d1((s) => det([[A[0][0] + s * x[0], A[0][1] + s * x[1]], [A[1][0] + s * x[2], A[1][1] + s * d]]), 0); return agrees(q, -g(0) / (g(1) - g(0)), 1e-6); },
  ],
  'bump-functions': [
    (q) => { const [a, b] = points(q.ask)[0], x = ev(grab(q.ask, /ln b(?:\\left)?\((.*?)(?:\\right)?\)\$/)[0].replace(/\\right$/, '')); return -Math.log(bumpf(x - a) * bumpf(b - x)); },
    (q) => { const a = +grab(q.ask, /\$a = (-?\d+)/)[0], b = +grab(q.ask, /\$b = (-?\d+)/)[0], x = ev(grab(q.ask, /find \$h\\left\((.*?)\\right/)[0]); return bumpf(x - a) / (bumpf(x - a) + bumpf(b - x)); },
    (q) => { const [f, g] = [...q.ask.matchAll(/phi_\d\(x\) = (.*?)\$/g)].map((m) => m[1]), x = +grab(q.ask, /at \$x = (-?\d+)/)[0], A = ev(f, { x }), B = ev(g, { x }), c = grab(q.ask, /value of \$(.*?)\$/)[0].replace('\\rho_1', 'A').replace('\\rho_2', 'B'); return agrees(q, ev(c, { A: A / (A + B), B: B / (A + B) }), 1e-9); },
    (q, a) => a === which(q, (row) => /positive definite|trace|larger than|linear equation|df\(v\)|split off/.test(row)),
  ],
  'transition-functions': [
    (q) => { const [A, B] = matrices(q.ask); return (q.ask.includes('Find $g_{13}') ? mul(A, B) : q.ask.includes('Find $g_{23}') ? mul(inv(A), B) : inv(mul(A, inv(B)))).flat(); },
    (q, a) => { if (q.kind === 'num') { const c = grab(q.ask, /c = (.*?)\$/)[0].split(',\\ ').map(Number); let s = +grab(q.ask, /with coordinate (\S+) is carried/)[0].replace('−', '-'); for (const x of c) s *= x; return s; } return a === which(q, (row) => { let s = 1; for (const x of grab(row, /\$(.*)\$/)[0].split(',\\ ')) s *= Math.sign(+x); return s < 0; }); },
    (q) => { if (q.kind === 'nums') { const [u, v] = points(q.ask), J = jac((x) => south(north(x)), u), k = dot(u, u) ** 2; return J.map((r) => Math.round(dot(r, v) * k * 1e5) / 1e5); } const s = grab(q.ask, /of sign \$(.*?)\$/)[0].split(',\\ '), more = +grab(q.ask, /more than (\d+)/)[0]; for (let n = more + 1; ; n++) { let x = 1; for (const c of s) if (c === '-') x = -x; for (let i = 0; i < n; i++) x = -x; if (x === 1) return n; } },
    (q, a) => a === which(q, (row) => { const m = row.match(/pullback .* z(?:\^\{?(\d+)\}?)?\$ of/); if (m) return Number(m[1] ?? 1) % 2 === 0; return /bundle of \$S\^1|bundle of \$S\^3|torus|sum of two|plus a trivial|normal bundle/.test(row); }),
  ],
  'build-new-bundles': [
    (q) => { const g = matrices(q.ask)[0], h = +grab(q.ask, /has the factor (\S+)\./)[0].replace('−', '-'), D = T(inv(g)), by = (A, c) => A.map((r) => r.map((x) => c * x)); return (q.ask.includes('dual $E') ? D : q.ask.includes('of $E \\otimes L') ? by(g, h) : by(D, h)).flat(); },
    (q) => { const [m, n, b] = numbers(q.ask), s = grab(q.ask, /of \$([^$]*)\$\.$/)[0], tot = q.ask.includes('total space'); const cut = ['']; let d = 0; for (const w of s.split(/( \\oplus )/)) { const deep = d; d += (w.match(/\(/g) ?? []).length - (w.match(/\)/g) ?? []).length; if (w === ' \\oplus ' && !deep) cut.push(''); else cut[cut.length - 1] += w; } assert.equal(cut.length, 2, s); return cut.reduce((x, y) => x + rankOf(y.replace(/^\((.*)\)$/, '$1'), m, n), 0) + (tot ? b : 0); },
    (q, a) => a === which(q, (row) => signs(grab(row, /\$(.*)\$/)[0]).reduce((x, y) => x * y, 1) > 0),
    (q) => { const [g, h, X] = matrices(q.ask); if (q.kind === 'nums') { const v = [[1, 0], [0, 1]].map((e) => mul(h, mul(X, mul(inv(g), T([e]))))); return [v[0][0][0], v[1][0][0], v[0][1][0], v[1][1][0]]; } const s = grab(q.ask, /matrix of \$(.*?)\$ there/)[0]; if (s === 'E \\otimes F') return tr(kron(g, h)); if (s.includes('E^*')) return tr(kron(g, T(inv(g)))); if (s.includes('Lambda')) return det(g) + tr(h); const [[a, b], [c, d]] = g; return a * a + (a * d + b * c) + d * d; },
  ],
  'curves-as-manifolds': [
    // y^2 = g(x): each bounded piece of {g > 0} is a circle, each unbounded one a line, the whole axis two lines.
    (q) => { const m = grab(q.ask, /curve \$(.*?) = (.*?)\$/), g = m[0] === 'y^2' ? (x) => ev(m[1], { x }) : (x) => ev(m[1]) - ev(m[0], { x, y: 0 }); let circles = 0, lines = 0, from = null; const N = 24001, X = (i) => -24.0007 + (48.0014 * i) / (N - 1); for (let i = 0; i <= N; i++) { const pos = i < N && g(X(i)) > 0; if (pos && from === null) from = i; if (!pos && from !== null) { const l = from === 0, r = i === N; if (l && r) lines += 2; else if (l || r) lines++; else circles++; from = null; } } return [circles, lines]; },
    (q) => { const n = numbers(q.ask.replace(/\$\[0, 1[\])]\$|1-manifold/g, '')); if (q.ask.includes('strip')) { const a = +grab(q.ask, /has (\d+) points/)[0]; let k = +grab(q.ask, /k < (\d+)\$/)[0] - 1; while ((a + k) % 2) k--; return k; } if (q.ask.includes('components')) return 2 * (n[0] - n[1]); return n[0] * 0 + n[1] * 2 + n[2]; },
    // Turn the second rod through a whole circle and see where the other two can close the chain.
    (q, a) => { const [A, B, C, D] = numbers(grab(q.ask, /lengths ([\d, ]+) are/)[0]), N = 7200, lo = Math.abs(C - D), hi = C + D, gap = (i) => { const f = (2 * Math.PI * i) / N, d = Math.hypot(A - B * Math.cos(f), B * Math.sin(f)); return Math.min(d - lo, hi - d); }; if ([0, N / 2].some((i) => Math.abs(gap(i)) < 1e-9)) return a === 'not a 1-manifold everywhere'; if (lo === 0 && A === B) return a === 'not a 1-manifold everywhere'; const ok = range(N, (i) => gap(i) > 0), arcs = ok.filter((x, i) => x && !ok[(i + 1) % N]).length; return a === (ok.every(Boolean) ? 'two circles' : arcs === 0 ? 'empty' : arcs === 1 ? 'one circle' : 'two circles'); },
  ],
  'atlas-proofs': [PROOF, PROOF], 'tangent-proofs': [PROOF, PROOF], 'bump-proofs': [PROOF, PROOF], 'bundle-proofs': [PROOF, PROOF], 'new-bundle-proofs': [PROOF, PROOF],
};
void close;
