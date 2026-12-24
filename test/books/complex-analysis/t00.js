// The levels of extra.js, checked by numbers from the words of each row.
import { PI, abs, add, arg, circ, cis, div, ev, exp, fn, grab, math, mul, onCircle, pow, re, sc, sub, tallied, turns } from './kit.js';
const bar = (z) => [z[0], -z[1]], first = (s) => math(s)[0], pts = Array.from({ length: 24 }, (_, k) => cis(k * 2.399963, 0.35 + ((k * 7) % 11) / 4)), D8 = Array.from({ length: 8 }, (_, k) => cis((k * PI) / 4 + 0.2)), N = (q, rx) => grab(q.ask, rx).map(Number);
const up = (z) => { const n = z[0] ** 2 + z[1] ** 2 + 1; return [(2 * z[0]) / n, (2 * z[1]) / n, (n - 2) / n]; }, dist = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
const lc = (f, n, r, a = [0, 0], m = 1024) => div(circ((z) => div(f(z), pow(sub(z, a), [n + 1, 0])), a, r, m), [0, 2 * PI]);
const cr = (f, z) => { const h = 1e-5, dx = sc(1 / (2 * h), sub(f(add(z, [h, 0])), f(sub(z, [h, 0])))), dy = div(sub(f(add(z, [0, h])), f(sub(z, [0, h]))), [0, 2 * h]); return [dx, abs(sub(dx, dy)) < 1e-6 * (1 + abs(dx))]; };
const Log = (z) => { let t = arg(z); if (t <= -PI + 1e-12) t = PI; return [Math.log(abs(z)), t]; };
const inner = (s) => { const m = first(s).match(/^\\sqrt(?:\[(\d)\])?\{(.*)\}$/); return [Number(m[1] ?? 2), fn(m[2])]; };
export default { named: {
  isometries: tallied((s) => { const f = fn(first(s)); return pts.slice(1).every((z, i) => Math.abs(abs(sub(f(z), f(pts[i]))) - abs(sub(z, pts[i]))) < 1e-9); }),
  'roots-of-unity': tallied((s) => { const z = ev(first(s)); if (Math.abs(abs(z) - 1) > 1e-9) return false; for (let n = 1; n <= 400; n++) if (abs(sub(cis(n * arg(z)), [1, 0])) < 1e-9) return true; return false; }),
  'zero-sums': tallied((s, q) => abs(ev(first(s), { omega: cis((2 * PI) / N(q, /i\/(\d+)/)[0]) })) < 1e-9),
  'real-circles': tallied((s) => { const f = fn(first(s).replace(/ = 0$/, '')), g = (x, y) => f([x, y])[0], c = g(0, 0), k = (g(1, 0) + g(-1, 0)) / 2 - c; if (Math.abs(k) < 1e-9) return false; const x = -(g(1, 0) - g(-1, 0)) / (4 * k), y = -(g(0, 1) - g(0, -1)) / (4 * k); return -g(x, y) / k > 1e-9; }),
  'right-angles': tallied((s) => { const P = math(s).map((x) => ev(x)), d2 = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => abs(sub(P[i], P[j])) ** 2).sort((a, b) => a - b); return Math.abs(d2[0] + d2[1] - d2[2]) < 1e-9; }),
  'opposite-points': tallied((s) => { const [z, w] = math(s).map((x) => up(ev(x))); return dist(z, w.map((x) => -x)) < 1e-9; }),
  'sphere-turns': tallied((s) => { const f = fn(first(s)); return pts.slice(1).every((z, i) => { const [a, b] = [f(z), f(pts[i])]; return [a, b].some((w) => abs(w) > 1e6) || Math.abs(dist(up(z), up(pts[i])) - dist(up(a), up(b))) < 1e-7; }); }),
  'conjugate-pairs': tallied((s) => { const [u, v] = grab(s, /u = (.*?)\$, \$v = (.*?)\$/), at = (t, z) => re(t, { x: z[0], y: z[1] }), f = (z) => [at(u, z), at(v, z)]; return pts.slice(0, 6).every((z) => cr(f, z)[1]); }),
  'differentiable-at-0': tallied((s) => { const f = fn(first(s)), h = 1e-6, Q = D8.map((e) => div(sub(f(sc(h, e)), f([0, 0])), sc(h, e))); return Q.every((x) => abs(sub(x, Q[0])) < 1e-3); }),
  'series-at-point': tallied((s, q) => { const z = ev(grab(q.ask, /z = (.*?)\$/)[0]), u = (n) => { let src = first(s).replace('\\sum', '').replace(/z\^\{(\d)n\}/, 'z^{$1n}'); return abs(ev(src, { n, z })); }; return u(80) < u(50) * 0.5; }),
  'equal-exponentials': tallied((s) => { const [z, w] = math(s).map((x) => exp(ev(x))); return abs(sub(z, w)) < 1e-9 * abs(z); }),
  'real-values': tallied((s) => { const w = ev(first(s)); return Math.abs(w[1]) < 1e-9 * (1 + abs(w)); }),
  'log-of-power': tallied((s) => { const [z, n] = grab(s, /z = (.*?)\$, \$n = (\d)/), w = ev(z), k = Number(n); return abs(sub(Log(pow(w, [k, 0])), sc(k, Log(w)))) < 1e-7; }),
  'branch-outside-segment': tallied((s) => { const [n, f] = inner(s); return turns(f, onCircle([0, 0], 40)) % n === 0; }),
  'keeps-angles': tallied((s) => { const [f, a] = math(s), [d, ok] = cr(fn(f), ev(a)); return ok && abs(d) > 1e-7 * abs(fn(f)(ev(a))); }),
  'half-plane-maps': tallied((s) => { const f = fn(first(s)); return [-3.317, -0.713, 0.4142, 1.931, 5.171].every((x) => { const w = f([x, 0]); return Math.abs(w[1]) < 1e-9 * (1 + abs(w)); }) && f([0, 1])[1] > 0; }),
  'mirror-pairs': tallied((s, q) => { const [c, r2] = grab(q.ask, /\|(z.*?)\|\^2 = (\d+)/), a = sc(-1, ev(c, { z: 0 })), [z, w] = math(s).map((x) => sub(ev(x), a)); return Math.abs(abs(z) * abs(w) - Number(r2)) < 1e-9 && Math.abs(arg(div(z, w))) < 1e-9; }),
  'zero-integrals': tallied((s, q) => abs(circ(fn(first(s)), [0, 0], N(q, /\|z\| = (\d)/)[0], 2048)) < 1e-6 * (1 + Math.max(...pts.map((_, k) => abs(fn(first(s))(cis(k, N(q, /\|z\| = (\d)/)[0]))))))),
  'derivative-bounds': tallied((s) => { const [R, M, f, v] = grab(s, /R = (\d+)\$, \$M = (\d+)\$, \$f(.*?)\(0\) = -?(\d+)\$/), n = f.includes('4') ? 4 : f.length, c = Number(v) / [1, 1, 2, 6, 24][n]; return c * Number(R) ** n <= Number(M) + 1e-9; }),
  'smallest-inside': tallied((s, q) => { const f = fn(first(s)), R = N(q, /\\le (\d)\$/)[0]; let edge = Infinity, inn = Infinity; for (let k = 0; k < 720; k++) edge = Math.min(edge, abs(f(cis((k * PI) / 360, R)))); for (let i = 0; i < 60; i++) for (let k = 0; k < 180; k++) inn = Math.min(inn, abs(f(cis((k * PI) / 90, (R * i) / 60)))); return inn < edge - 1e-9 || turns(f, onCircle([0, 0], R)) > 0; }),
  'uniform-on-discs': tallied((s) => { for (let k = 0; k < 16; k++) { const z = cis((k * PI) / 8, 0.9), [a, b] = [900, 2402].map((n) => ev(first(s), { n, z })), d = abs(sub(a, b)); if (!(abs(b) < 1e9) || !(d < 0.2 * (1 + abs(b)))) return false; } return true; }),
  'real-on-the-axis': tallied((s) => { const f = fn(first(s)); return pts.every((z) => { const w = f(z), v = f(bar(z)); return abs(sub(v, bar(w))) < 1e-8 * (1 + abs(w)); }); }),
  'power-minus-one': tallied((s) => abs(lc(fn(first(s)), -1, 0.7)) > 1e-7),
  'possible-rings': tallied((s, q) => { const P = grab(q.ask, /poles at \$(.*?)\$, \$(.*?)\$ and \$(.*?)\$/).map((x) => abs(ev(x)) ** 2), [a, b] = grab(s, /(\d+) < \|z\|\^2 < (\d+)/).map(Number); return !P.some((x) => x > a + 1e-9 && x < b - 1e-9); }),
  'bounds-that-remove': tallied((s) => { const t = grab(s, /\\le (.*)\$/)[0], g = (h) => h * abs(ev(t, { z: [h, 0] })); return g(1e-100) < 1e-6; }),
  'simple-poles': tallied((s) => turns(fn(first(s)), onCircle([0, 0], 0.01)) === -1),
  'of-degree': tallied((s, q) => { const f = fn(first(s)), d = N(q, /exactly (\d) times/)[0], w = [0.7312, 0.5151], g = (z) => sub(f(z), w); return solve(g).length === d; }),
  'given-principal-part': tallied((s, q) => { const [a, A] = grab(q.ask, /at \$(-?\d+)\$ exactly the principal part \$\\frac\{(\d+)\}/).map(Number), f = fn(first(s)), c = (n) => lc(f, n, 0.4, [a, 0]); return abs(sub(c(-1), [A, 0])) < 1e-6 && abs(c(-2)) < 1e-6 && abs(c(-3)) < 1e-6; }),
  bijections: tallied((s, q) => { const f = fn(first(s)), plane = !/setminus/.test(q.ask); if (!pts.every((z) => cr(f, z)[1])) return false; if (plane) { const w = f([1e-9, 0]); if (abs(w) > 1e3) return false; } const near = abs(f([1e-9, 0])); if (!plane && !(near < 1e-6 || near > 1e6)) return false; return turns(f, onCircle([0, 0], 500), 40000) ** 2 === 1 && turns((z) => sub(f(z), [3.1, 0.7]), (t) => { const e = cis(2 * PI * t, 1e4); return e; }, 40000) - (abs(f([1e-4, 0])) > 1 && !plane ? -1 : 0) === 1; }),
} };
/** All solutions of f = 0 that Newton's method finds from many starts. */
function solve(f, starts = 420, R = 12) { const out = []; for (let i = 0; i < starts; i++) { let z = i % 3 ? cis(i * 2.399963, (i % 2 ? R : 2.5) * Math.sqrt((i + 0.5) / starts)) : add([1 + (i / 3) % 6, 0], cis(i, 10 ** -(1 + (i % 5) / 2))); for (let j = 0; j < 60; j++) { const d = div(sub(f(add(z, [1e-6, 0])), f(sub(z, [1e-6, 0]))), [2e-6, 0]), s = div(f(z), d); if (!(abs(s) < 1e8)) break; z = sub(z, abs(s) > 1 ? sc(1 / abs(s), s) : s); if (abs(s) < 1e-8) { if (abs(f(z)) < 1e-5 && !out.some((w) => abs(sub(w, z)) < 1e-6)) out.push(z); break; } } } return out; }
