// Chapter 4, checked by integrating along the paths named in the words.
import { PI, abs, add, arg, circ, circleOf, chain, cis, div, ev, exp, fn, grab, log, math, mul, near, pow, quad, re, sc, seg, sub, tallied, turns } from './kit.js';
const TWO = [0, 2 * PI], F = (q) => q.fields.map((x) => x.answer), r3 = (z) => z.map((x) => Math.round(x * 1e5) / 1e5);
const pathOf = (t) => t.split(' to ').map((s) => ev(math(s)[0])), overIt = (f, P, n = 60) => div(chain(f, P, n), TWO);
const angle = (P, a) => { let s = 0; for (let i = 1; i < P.length; i++) s += arg(div(sub(P[i], a), sub(P[i - 1], a))); return s; }, wn = (P, a) => Math.round(angle(P, a) / (2 * PI)), dense = (P, n = 100) => P.flatMap((p, i) => (i ? Array.from({ length: n }, (_, j) => add(P[i - 1], sc((j + 1) / n, sub(p, P[i - 1])))) : [p]));
const plot = (q) => ({ P: q.show.plot.curves[0], at: Object.fromEntries(q.show.plot.points.map(([x, y, s]) => [s, [x, y]])) });
/** A loop in letters as a path of points: alpha round 0, beta round 1, from 1/2. */
const letters = (tex) => [...tex.matchAll(/\\(alpha|beta)(?:\^\{(-?\d+)\})?/g)].flatMap((m) => Array(Math.abs(Number(m[2] ?? 1))).fill([m[1] === 'alpha' ? 0 : 1, Math.sign(Number(m[2] ?? 1))]));
const trip = (tex) => [[0.5, 0], ...letters(tex).flatMap(([c, s]) => Array.from({ length: 60 }, (_, i) => add([c, 0], cis((c ? PI : 0) + (s * 2 * PI * (i + 1)) / 60, 0.5))))];
/** Is the loop trivial in the free group? Sanov's matrices tell. */
const trivial = (tex) => { let M = [1, 0, 0, 1]; const G = { '0,1': [1, 2, 0, 1], '0,-1': [1, -2, 0, 1], '1,1': [1, 0, 2, 1], '1,-1': [1, 0, -2, 1] }; for (const l of letters(tex)) { const [a, b, c, d] = M, [e, f, g, h] = G[l.join()]; M = [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h]; } return M.join() === '1,0,0,1'; };
const poleSum = (q) => { const f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]); return f; };
export default {
  'path-integrals': [
    (q) => { const f = fn(grab(q.ask, /\\int (.*?)\\,dz/)[0]), [a, b] = grab(q.ask, /from \$(.*?)\$ to \$(.*?)\$/).map((x) => ev(x)); return seg(f, a, b); },
    (q) => chain(fn(grab(q.ask, /\\int_\\gamma\\left\((.*)\\right\)dz/)[0]), pathOf(grab(q.ask, /from (.*)\.$/)[0])), ,
    (q) => { const [f, c] = grab(q.ask, /integral of \$(.*)\$ over the circle \$(.*?)\$/), [a, R] = circleOf(c); return r3(div(circ(fn(f), a, R, 256), TWO)); }, ,
    (q) => { const [R, f] = grab(q.ask, /\|z\| = (\d+)\}(.*?)\\,\|dz\|/), g = fn(f); return quad((t) => g(cis(t, Number(R)))[0] * R, 0, 2 * PI, 1500)[0] / PI; },
  ],
  'path-bounds': [
    (q) => { const f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]), R = Number(grab(q.ask, /\|z\| = (\d+)/)[0]), full = /the circle/.test(q.ask) && !/upper half/.test(q.ask); let M = 0; for (let k = 0; k <= 4000; k++) M = Math.max(M, abs(f(cis((k * PI) / 4000, R)))); return M * R * PI * (full ? 2 : 1); },
    tallied((s) => { const f = fn(math(s)[0]), B = (R) => { let M = 0; for (let k = 0; k <= 400; k++) M = Math.max(M, abs(f(cis((k * PI) / 400, R)))); return M * R; }; return B(300) < 0.7 * B(100) && B(300) < 1; }), ,
    (q) => { const [c, e, n] = [grab(q.ask, /z = (\d*)e/)[0] || 1, grab(q.ask, /\\le t \\le (.*?)\$/)[0], grab(q.ask, /f\(z\) = z(?:\^\{(-?\d+)\})?\$/)[0] ?? 1].map((x, i) => (i === 1 ? re(x) : Number(x))); const f = (z) => pow(z, [n, 0]); return [abs(quad((t) => mul(f(cis(t, c)), mul([0, 1], cis(t, c))), 0, e, 60)), c ** n * c * e]; },
  ],
  primitives: [
    (q) => { const f = fn(grab(q.ask, /\\left\((.*)\\right\)dz/)[0]), [a, b] = grab(q.ask, /from \$(.*?)\$ to \$(.*?)\$/).map((x) => ev(x)); return r3(chain(f, [a, [3.3, -2.1], b])); },
    (q) => { const [a, b, s] = grab(q.ask, /from \$(.*?)\$ to \$(.*?)\$ and never meets \$(.*?)\$/), A = ev(a), B = ev(b), f = (z) => div([1, 0], z), d = { '[0, \\infty)': 0, '(-\\infty, 0]': PI, '\\{iy : y \\ge 0\\}': PI / 2, '\\{-iy : y \\ge 0\\}': -PI / 2 }[s]; const mid = cis(d + PI, 0.5); const hop = (p) => { /* from p to mid without meeting the ray: turn in small steps away from it */ let t = arg(div(p, cis(d))); if (t < 0) t += 2 * PI; const out = []; for (let k = 0; k <= 200; k++) out.push(cis(d + t + ((PI - t) * k) / 200, abs(p) + ((0.5 - abs(p)) * k) / 200)); return out; }; void mid; return chain(f, [...hop(A), ...hop(B).reverse()], 4); }, ,
    tallied((s) => { const f = fn(math(s)[0]); return [0.7, 1.3].every((R) => abs(circ(f, [0, 0], R, 256)) < 1e-6); }), ,
    (q) => chain(fn(grab(q.ask, /\\int_\\gamma(.*?)\$/)[0].replace('\\,dz', '')), pathOf(grab(q.ask, /segments from (.*), to 2/)[0]), 200),
  ],
  goursat: [
    (q) => { const [L, I, n] = [grab(q.ask, /perimeter (\d+)/)[0], grab(q.ask, /= ([\d.]+)\$/)[0], grab(q.ask, /After (\d)/)[0]].map(Number); let l = L, i = I; for (let k = 0; k < n; k++) { l /= 2; i /= 4; } return [l, i]; },
    tallied((s, q) => { const f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]), T = math(s).map((x) => ev(x)); return abs(chain(f, [...T, T[0]], 60)) < 1e-4; }), ,
    (q) => { let T = math(grab(q.ask, /corners (.*?)\. In step/)[0]).map((x) => ev(x)); const f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]), n = Number(grab(q.ask, /step (\d)/)[0]); for (let k = 0; k < n; k++) T = [T[0], sc(0.5, add(T[0], T[1])), sc(0.5, add(T[0], T[2]))]; const v = abs(chain(f, [...T, T[0]])), L = [0, 1, 2].reduce((s, i) => s + abs(sub(T[i], T[(i + 1) % 3])), 0); return [v, v / L ** 2]; }, ,
    (q) => { const L = Number(grab(q.ask, /perimeter (\d+)/)[0]), e = Number(grab(q.ask, /\\le ([\d.]+)\|z/)[0]), f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]); /* r(z)/(z - z0) for f of degree 2 */ const z0 = [0.3, 0.2], h = 1e-4, d = div(sub(f(add(z0, [h, 0])), f(sub(z0, [h, 0]))), [2 * h, 0]); for (let n = 0; n < 60; n++) { const s = L / 2 ** (n + 1), z = add(z0, cis(1, s)), r = abs(sub(sub(f(z), f(z0)), mul(d, cis(1, s)))); if (r <= e * s * (1 + 1e-6)) return n; } return -1; },
  ],
  'cauchy-star': [
    (q) => r3(overIt(poleSum(q), pathOf(grab(q.ask, /polygon from (.*) is \$2/)[0]), 400)),
    tallied((s) => { const [f, c] = grab(s, /^\$(.*)\$ on \$(.*)\$$/), [a, R] = circleOf(c), F = fn(f), top = Math.max(...Array.from({ length: 64 }, (_, k) => abs(F(add(a, cis(k / 10, R)))))); return abs(circ(F, a, R, 1024)) < 1e-5 + 1e-9 * top; }), ,
    tallied((s) => { const R = math(s).map((x) => { const p = ev(x, { t: 0 }); return [p, sub(ev(x, { t: 1 }), p)]; }); for (let x = -40; x <= 40; x++) for (let y = -40; y <= 40; y++) { const c = [x / 2, y / 2]; if (R.every(([p, d]) => { const u = sub(p, c); return abs(u) > 1e-9 && Math.abs(u[0] * d[1] - u[1] * d[0]) < 1e-9 && u[0] * d[0] + u[1] * d[1] > 0; })) return true; } return false; }), ,
    (q) => { const f = poleSum(q), [a, b] = grab(q.ask, /straight from (.*?), the other straight from (.*?)\. The first/).map(pathOf); return r3(div(sub(chain(f, a, 400), chain(f, b, 400)), TWO)); },
  ],
  'gauss-fresnel': [
    (q) => { const f = fn(grab(q.ask, /\\infty\}?\^\\infty(.*?)\\,dx/)[0], 'x'); return quad((x) => f(x), -12, 12, 400)[0]; }, ,
    (q) => { const c = ev(grab(q.ask, /for \$c = (.*?)\$/)[0]), k = Math.sign(c[1]) * -0.35, w = cis(k); return mul(w, quad((t) => exp(sc(-1, mul(c, pow(sc(t, w), [2, 0])))), 0, 14, 600)); }, ,
    (q) => { const [, f, a, n] = grab(q.ask, /(\\int_0\^\\infty)\\(sin|cos)\((\d*)x\^\{(\d)\}/), w = cis(PI / (3 * n)); const v = mul(w, quad((t) => exp(mul([0, Number(a) || 1], pow(sc(t, w), [Number(n), 0]))), 0, 8, 800)); return f === 'sin' ? v[1] : v[0]; },
  ],
  'winding-numbers': [
    (q) => { const { P, at } = plot(q); /* crossings of the ray to the right */ return cross(P, at.a); },
    (q) => { const { P, at } = plot(q); return ['a', 'b', 'c'].map((k) => cross(P, at[k])); }, ,
    (q) => { const { P, at } = plot(q), f = fn(grab(q.ask, /\\left\((.*)\\right\)dz/)[0].replace(/ - ([abc])\}/g, ' - \\$1}').replace(/\\([abc])\}/g, (_, k) => `(${at[k][0]} ${at[k][1] < 0 ? '-' : '+'} ${Math.abs(at[k][1])}i)}`)); return overIt(f, P, 4).map((x) => Math.round(x * 100) / 100); }, ,
    (q) => { const g = grab(q.ask, /\\gamma\(t\) = (.*?)\$/)[0]; return turns((t) => ev(g, { t: 2 * PI * t }), (t) => t, 6000); },
  ],
  'homotopy-cauchy': [
    tallied((s) => trivial(s)), ,
    (q) => { const [f, w] = grab(q.ask, /integral of \$(.*?)\$ along \$(.*?)\$ is/); return r3(overIt(fn(f), trip(w), 3)).map((x) => Math.round(x * 1e3) / 1e3); }, ,
    tallied((s) => { const P = trip(s); return !wn(P, [0, 0]) && !wn(P, [1, 0]) && !trivial(s); }),
  ],
  'general-cauchy': [
    tallied((s, q) => { const pts = grab(q.ask, /\\setminus \\\{(.*?), (.*?)\\\}/).map((x) => ev(x)), C = [...s.matchAll(/(-|\+|^\$)? ?(\d*)C\((.*?), (\d+)\)/g)]; return pts.every((p) => abs(C.reduce((t, m) => add(t, sc((m[1] === '-' || /^\$-/.test(m[0]) ? -1 : 1) * (Number(m[2]) || 1), circ((z) => div([1, 0], sub(z, p)), ev(m[3]), Number(m[4]), 1024))), [0, 0])) < 1e-3); }), ,
    tallied((s) => { const ok = flood(s.split(', ')); if (ok && !joined(s.split(', '))) throw new Error(`the rest is in several pieces: ${s}`); return ok; }), ,
    (q) => { const f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]), pcs = [...grab(q.ask, /plane without (.*?)\. What/)[0].matchAll(/the point \$(-?\d+)\$|\[(-?\d+), (-?\d+)\]/g)].map((m) => (m[1] ? [Number(m[1]), Number(m[1])] : [Number(m[2]), Number(m[3])])); const N = pcs.map(([a, b]) => Math.abs(turns(f, (t) => [(a + b) / 2 + ((b - a) / 2 + 0.4) * Math.cos(2 * PI * t), 0.4 * Math.sin(2 * PI * t)], 8000))); let n = 200; while (N.some((x) => x % n)) n--; return n; },
    (q) => { const [a, b, B] = grab(q.ask, /z\^\{(.*?)\}\(1 - z\)\^\{(.*?)\}h.*= ([\d.]+)\$/).map((x, i) => (i < 2 ? re(x) : Number(x))); /* carry g along the drawn way */ const C = [[1, 1], [0, 1], [1, -1], [0, -1]]; let s = [0, 0], th0 = 0, th1 = 0; for (const [c, d] of C) { s = add(s, sc(c ? B : -B, cis(a * th0 + b * th1))); if (c) th1 += d * 2 * PI; else th0 += d * 2 * PI; } return s; },
  ],
};
function cross(P, a) { let n = 0; for (let i = 1; i < P.length; i++) { const [p, q] = [sub(P[i - 1], a), sub(P[i], a)]; if ((p[1] < 0) !== (q[1] < 0)) { const x = p[0] - (p[1] * (q[0] - p[0])) / (q[1] - p[1]); if (x > 0) n += q[1] > p[1] ? 1 : -1; } } return n; }
/** Walk on the points of a fine grid that lies between the lines x, y = whole number, never through a taken-out piece: is all the rest reached? */
export function joined(items) {
  const h = 1 / 16, N = 272, X = (i) => -8.5 + (i + 0.5) * h, discs = [], walls = [];
  for (const s of items) { const M = math(s); if (/disc/.test(s)) { const [c, R] = grab(M[0], /\|(.*)\| \\le (\d)/), m = sc(-1, ev(c, { z: [0, 0] })); discs.push([m, Number(R)]); } else if (!/point/.test(s)) { const p = ev(M[0]), q = ev(M[1]), d = sub(q, p), e = /ray/.test(s) ? add(p, sc(30, d)) : q; walls.push([Math.min(p[0], e[0]), Math.max(p[0], e[0]), Math.min(p[1], e[1]), Math.max(p[1], e[1])]); } }
  const out = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (discs.some(([m, R]) => Math.hypot(X(i) - m[0], X(j) - m[1]) <= R)) out[j * N + i] = 1;
  const shut = (x0, y0, x1, y1) => walls.some(([a, b, c, d]) => Math.max(x0, x1) >= a - 1e-9 && Math.min(x0, x1) <= b + 1e-9 && Math.max(y0, y1) >= c - 1e-9 && Math.min(y0, y1) <= d + 1e-9);
  let left = 0; for (const x of out) if (!x) left++; let from = 0; while (out[from]) from++; const todo = [from]; out[from] = 1; left--;
  while (todo.length) { const k = todo.pop(), i = k % N, j = (k - i) / N; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= N || v >= N || out[v * N + u] || shut(X(i), X(j), X(u), X(v))) continue; out[v * N + u] = 1; left--; todo.push(v * N + u); } }
  return left < 12; /* a few points in the narrow corner between two discs may be cut off by the grid itself */
}
/** Paint the taken-out set on a grid, with a frame for infinity, and see if the paint is in one piece. */
function flood(items) { const N = 161, at = (x, y) => (Math.round(y * 10) + 80) * N + Math.round(x * 10) + 80, on = new Set(), put = (x, y) => { if (Math.abs(x) <= 8.01 && Math.abs(y) <= 8.01) on.add(at(x, y)); }; for (let k = -80; k <= 80; k++) for (const e of [-8, 8]) { put(k / 10, e); put(e, k / 10); } for (const s of items) { const M = math(s); if (/disc/.test(s)) { const [c, R] = grab(M[0], /\|(.*)\| \\le (\d)/), m = sc(-1, ev(c, { z: [0, 0] })); for (let x = -80; x <= 80; x++) for (let y = -80; y <= 80; y++) if (Math.hypot(x / 10 - m[0], y / 10 - m[1]) <= Number(R) + 1e-9) put(x / 10, y / 10); } else if (/point/.test(s)) put(...ev(M[0])); else { const p = ev(M[0]), q = ev(M[1]), d = sub(q, p), k = /ray/.test(s) ? 20 : 1; for (let i = 0; i <= 300 * k; i++) put(p[0] + (d[0] * i) / 300, p[1] + (d[1] * i) / 300); } } const start = [...on][0], seen = new Set([start]), todo = [start]; while (todo.length) { const k = todo.pop(); for (const d of [1, -1, N, -N, N + 1, N - 1, -N + 1, -N - 1]) if (on.has(k + d) && !seen.has(k + d)) { seen.add(k + d); todo.push(k + d); } } return seen.size === on.size; }
const P0 = dense([[0, 0], [2, 1], [1, 3], [-1, 2], [0, 0]]);
export const claims = {
  'ml-bound': () => { const f = fn('z^2 + e^z'), v = chain(f, P0, 4); let M = 0, L = 0; P0.forEach((p, i) => { M = Math.max(M, abs(f(p))); if (i) L += abs(sub(p, P0[i - 1])); }); return abs(v) <= M * L; },
  'power-integral': () => [-3, -2, -1, 0, 1, 2].every((n) => near(circ((z) => pow(sub(z, [1, 1]), [n, 0]), [1, 1], 0.7), n === -1 ? TWO : [0, 0], 1e-9)),
  'path-parameter': () => { const f = fn('z^2\\bar z'), g = (t) => [Math.cos(t), t * t], J = (h) => { let s = [0, 0]; for (let k = 0; k < 4000; k++) { const a = g(h(k / 4000)), b = g(h((k + 1) / 4000)); s = add(s, mul(f(sc(0.5, add(a, b))), sub(b, a))); } return s; }; return near(J((s) => 2 * s), J((s) => 2 * s * s * s), 1e-5); },
  'primitive-iff': () => { const f = fn('ze^z'), F = (z) => seg(f, [0, 0], z), z = [0.4, 0.8], h = 1e-4; return near(sc(1 / h, sub(F(add(z, [h, 0])), F(z))), f(z), 1e-3); },
  'no-primitive': () => near(circ((z) => div([1, 0], z), [0, 0], 1), TWO),
  goursat: () => { const f = fn('\\sin z + z^3'), v = chain(f, [[0, 0], [2, 1], [1, 3], [0, 0]]); return abs(v) < 1e-9; },
  'cauchy-star': () => abs(chain(fn('\\frac{e^z}{z + 5}'), P0, 2)) < 1e-9,
  'gauss-shift': () => near(quad((x) => exp(sc(-1, pow([x, 1.3], [2, 0]))), -9, 9, 200), [Math.sqrt(PI), 0], 1e-9),
  fresnel: () => { const w = cis(PI / 6); return near(mul(w, quad((t) => exp(mul([0, 1], pow(sc(t, w), [2, 0]))), 0, 9, 300)), sc(Math.sqrt(PI) / 2, cis(PI / 4)), 1e-9); },
  'winding-degree': () => { const P = dense(P0, 4); return near(div(chain((z) => div([1, 0], sub(z, [0.5, 1.5])), P0, 4), TWO), [angle(P, [0.5, 1.5]) / (2 * PI), 0], 1e-6); },
  'homotopy-cauchy': () => { const f = fn('\\frac{e^z}{z^2}'); return near(circ(f, [0, 0], 1), circ(f, [0.5, 0.3], 2, 2048), 1e-9); },
  'primitive-log': () => { const f = fn('z + 5'), g = (z) => add(log([5, 0]), seg((w) => div([1, 0], f(w)), [0, 0], z)); return near(exp(g([1, 2])), f([1, 2])); },
};
export const byHand = ['integral-limit', 'winding-integer', 'winding-constant', 'grid-cycle', 'complement-connected'];
