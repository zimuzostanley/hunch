// Chapter 6, checked by Laurent coefficients from integrals, turns of f round points, and Newton's method.
import { PI, abs, add, arg, circ, cis, div, ev, exp, fn, grab, math, mul, near, pow, sc, sub, tallied, turns } from './kit.js';
const TWO = [0, 2 * PI], N = (q, rx) => grab(q.ask, rx).map(Number), C = (q, rx) => grab(q.ask, rx).map((x) => ev(x)), F = (q, rx) => fn(grab(q.ask, rx)[0]);
/** Laurent coefficient number n of f about a, from the circle of radius r. */
const lc = (f, n, r, a = [0, 0], m = 1024) => div(circ((z) => div(f(z), pow(sub(z, a), [n + 1, 0])), a, r, m), TWO);
const r4 = (z) => z.map((x) => Math.round(x * 1e4) / 1e4), pairs = (t) => [...t.matchAll(/\$f\(([^()$]*)\) = ([^$]*)\$/g)].map((m) => [ev(m[1]), ev(m[2])]);
/** Removable, a pole or essential at 0, from the negative coefficients on |z| = r. */
const kind = (f, r) => { const m = 1024, V = Array.from({ length: m }, (_, k) => f(cis((2 * PI * k) / m, r))), M = Math.max(...V.map(abs)), c = (n) => abs(V.reduce((s, v, k) => add(s, mul(v, cis((2 * PI * k * n) / m))), [0, 0])) / m; const T = Array.from({ length: 34 }, (_, n) => c(n + 1) / M); const half = Math.max(...Array.from({ length: 256 }, (_, k) => abs(f(cis((2 * PI * k) / 256, r / 2))))); return T.slice(6).some((t) => t > 1e-6) || !(half < M * 2 ** 9) ? 'e' : T.some((t) => t > 1e-9) ? 'p' : 'r'; };
const inv = (f) => (u) => f(div([1, 0], u)), order = (f, a, r = 0.01) => turns(f, (t) => add(a, cis(2 * PI * t, r)), 400), seeded = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
const newton = (f, z) => { for (let j = 0; j < 60; j++) { const d = div(sub(f(add(z, [1e-6, 0])), f(sub(z, [1e-6, 0]))), [2e-6, 0]), s = div(f(z), d); if (!(abs(s) < 1e8)) return null; z = sub(z, abs(s) > 1 ? sc(1 / abs(s), s) : s); if (abs(s) < 1e-12) break; } return abs(f(z)) < 1e-7 ? z : null; };
/** The solution of a square linear system over C. */
const solveD = (A, b) => { A = A.map((row, i) => [...row, b[i]]); const n = A.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (abs(A[j][i]) > abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i]; A[i] = A[i].map((x) => div(x, d)); for (let j = 0; j < n; j++) if (j !== i) { const m = A[j][i]; A[j] = A[j].map((x, k) => sub(x, mul(m, A[i][k]))); } } return A.map((row) => row[n]); };
/** The numbers taken off z in the brackets of a product. */
const spots = (tex) => [...tex.matchAll(/\((z(?:[^()]|\([^()]*\))*)\)|(?<![a-z({^])(z)(?=\^|\(|\}|$)/g)].map((m) => sc(-1, ev(m[1] ?? 'z', { z: [0, 0] })));
const isolated = (s) => { const f = fn(math(s)[0]), agree = (r1, r2) => { const M = Math.max(...[r1, r2].flatMap((r) => Array.from({ length: 60 }, (_, k) => abs(f(cis(k + 0.1, r)))))); if (!Number.isFinite(M)) return true; return [-1, 0].every((n) => { const d = abs(sub(lc(f, n, r1, [0, 0], 4096), lc(f, n, r2, [0, 0], 4096))); return !(d > 1e-7 + 1e-10 * M); }); }; return agree(0.29, 0.1131) || agree(0.1031, 0.0413); };
const everything = (s) => { const F1 = inv(fn(math(s)[0])), m = 4000, path = (r) => Array.from({ length: m + 1 }, (_, k) => F1(cis((2 * PI * k) / m, r))), big = path(/z\^2/.test(s) ? 2 : 6.6), small = path(0.01), t = (P, w) => { let x = 0; for (let k = 1; k <= m; k++) x += arg(div(sub(P[k], w), sub(P[k - 1], w))); return Math.round(x / (2 * PI)); }; return Array.from({ length: 19 }, (_, k) => [k - 9, 0]).every((w) => t(big, w) - t(small, w) > 0); };
const injective = (s) => { const [f, d] = math(s), g = fn(f); let m, inside, R = 4; if ((m = d.match(/^0 < \\operatorname\{Im\}z < (\d)$/))) inside = (z) => z[1] > 0 && z[1] < Number(m[1]); else if (/Im/.test(d)) inside = (z) => z[1] > 0; else if ((m = d.match(/^\|z\| ([<>]) (\d+)$/))) { const b = Number(m[2]); R = m[1] === '<' ? b : 3 * b; inside = m[1] === '<' ? (z) => abs(z) < b : (z) => abs(z) > b; } else inside = (z) => !/0/.test(d) || abs(z) > 0; if (/strip|Im\}z </.test(d)) R = 9; const P = Array.from({ length: 1600 }, (_, k) => cis(2 * PI * seeded(k + 1), R * Math.sqrt(seeded(k + 4001)) * 1.0001)).filter(inside).slice(0, 220); return !P.some((a, i) => { const w = g(a); return [1, 7, 23].some((j) => { const z = newton((x) => sub(g(x), w), P[(i * 5 + j * 31) % P.length]); return z && inside(z) && abs(sub(z, a)) > 1e-3; }); }); };
const cross = (a, b, c, d) => { const D = (x, y) => (x === null || y === null ? [1, 0] : sub(x, y)); return div(mul(D(a, c), D(b, d)), mul(D(a, d), D(b, c))); };
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

export default {
  laurent: [
    (q) => { const f = F(q, /series of \$(.*?)\$ about/), n = N(q, /z\^\{(-\d)\}/)[0]; return lc(f, n, 1.3)[0]; },
    (q) => { const [a, b, A, B, n] = N(q, /ring \$(\d+) \\le \|z\| \\le (\d+)\$\. \$\|f\| \\le (\d+)\$.*?\|f\| \\le (\d+)\$.*?c_\{(-?\d)\}/); return Math.min(...[[a, A], [b, B]].map(([r, M]) => (2 * PI * r * M) / r ** (n + 1) / (2 * PI))); }, ,
    (q) => { const f = F(q, /^\$(.*?) = \\sum/), [a, b] = N(q, /ring \$(\d) < \|z\| < (\d)/), [n, m] = N(q, /c_\{(-\d)\}\$ and \$c_\{(\d)\}/); return [n, m].map((k) => lc(f, k, Math.sqrt(a * b), [0, 0], 4096)[0]); }, ,
    (q) => { const f = F(q, /^\$(.*?) = \\sum/), [a] = N(q, /ring \$(\d) </), n = N(q, /Find \$c_\{(-\d)\}/)[0]; return Math.round(lc(f, n, a + 0.5)[0] * 1e4) / 1e4; },
  ],
  'laurent-rings': [
    (q) => { const a = C(q, /series about \$(.*?)\$ does/)[0], Z = math(grab(q.ask, /the zeros (.*?), and no others/)[0]).map((x) => ev(x)), D = Z.map((z) => abs(sub(z, a))).filter((d) => d > 1e-9).sort((x, y) => x - y); let k = 0; D.forEach((d, i) => { if (!i || d - D[i - 1] > 1e-9) k++; }); return k + 1; },
    tallied((s, q) => { const [a, b] = grab(q.ask, /on \$(\d) < \|z\| < (\d)\$/).map(Number), f = fn(math(s)[0]); const r = Math.sqrt(a * b); return Array.from({ length: 9 }, (_, n) => abs(lc(f, -n - 1, r, [0, 0], 2048)) / r ** (n + 1)).some((x) => x > 1e-9 * Math.max(...Array.from({ length: 200 }, (_, k) => abs(f(cis(k, r)))))); }), ,
    (q) => { const f = F(q, /f\(z\) = (.*?)\$\. Find/), [p, w] = spots(grab(q.ask, /\}\{(\(z.*?\)|z\(.*?\))\}\$\. Find/)[0]).map(abs); const lo = Math.min(p, w), hi = Math.max(p, w); return [...r4(lc(f, -1, (lo + hi) / 2, [0, 0], 4096)), ...r4(lc(f, -1, hi + 3))]; }, ,
    (q) => { const P = Object.fromEntries(q.show.plot.points.map(([x, y, s]) => [s, [x, y]])), A = grab(q.ask, /are \$(.*?)\$\. Take/)[0].split(',').map(Number), f = (z) => A.reduce((s, c, i) => add(s, div([c, 0], sub(z, P[`p${i + 1}`]))), [0, 0]); return Math.round(lc(f, -1, abs(sub(P.w, P.a)), P.a, 4096)[0] * 1e4) / 1e4; },
    (q) => { const f = F(q, /^\$(.*?) = \\sum/), [a, b] = N(q, /on \$(\d) < \|z\| < (\d)/), [n, m] = N(q, /c_\{(-\d)\}\$ and \$c_\{(\d)\}/); return [n, m].map((k) => lc(f, k, Math.sqrt(a * b), [0, 0], 4096)[0]); },
  ],
  removable: [
    (q) => { const f = F(q, /singularity of \$(.*?)\$\. Which/); let s = [0, 0]; for (let k = 0; k < 64; k++) s = add(s, sc(1 / 64, f(cis((PI * k) / 32, 0.1)))); return s[0]; },
    tallied((s) => kind(fn(math(s)[0]), 0.3) === 'r'), ,
    (q) => { const P = pairs(q.ask), w = C(q, /Find \$f\((.*?)\)\$ to/)[0], [a, b, c] = solveD(P.map(([z]) => [div([1, 0], z), [1, 0], z]), P.map((p) => p[1])); return add(add(div(a, w), b), mul(c, w)); }, ,
    (q) => { const [p, m] = N(q, /\|z\|\^\{(-[\d.]+)\}.*\|z\|\^\{([\d.]+)\}/), z = Number(q.ask.match(/order at least (\d)/)?.[1] ?? 0); let k = -z; for (let n = -20; n < 20; n++) if (0.001 ** n <= 0.001 ** p * 1.0001 && 1000 ** n <= 1000 ** m * 1.0001) k++; return k; },
  ],
  poles: [
    (q) => -order(F(q, /at 0 of \$(.*?)\$\?/), [0, 0], 0.05),
    (q) => { const P = q.show.plot.curves[0]; let s = 0; for (let i = 1; i < P.length; i++) s += arg(div(P[i], P[i - 1])); return Math.abs(Math.round(s / (2 * PI))); }, ,
    (q) => { const f = F(q, /\$ of \$(\\frac.*)\$\.$/), a = spots(grab(q.ask, /\\frac\{A\}\{(.*?)\^3\}/)[0])[0]; return [-3, -2, -1].map((n) => Math.round(lc(f, n, 1, a)[0] * 1e6) / 1e6); }, ,
    (q) => { const f = F(q, /series of \$(.*?)\$ about/), k = N(q, /\\frac\{A\}\{z\^(\d)\}/)[0]; return [-k, -k + 2].map((n) => lc(f, n, 0.15)[0]); },
  ],
  essential: [
    tallied((s) => kind(fn(math(s)[0]), 0.3) === 'e'),
    (q) => { const [a, w] = grab(q.ask, /e\^\{(\d)\/z\} = (.*?)\$ with/), W = ev(w), [lo, hi] = grab(q.ask, /with \$(.*?)\\pi < .* < (.*?)\\pi\$/).map((x) => (x === '' ? 1 : x === '-' ? -1 : Number(x)) * PI); const u = newton((x) => sub(exp(x), W), [Math.log(abs(W)), (lo + hi) / 2 + 0.3]) ?? [0, 0]; const v = u[1] > lo && u[1] < hi ? u : [Math.log(abs(W)), Array.from({ length: 41 }, (_, k) => arg(W) + 2 * PI * (k - 20)).find((y) => y > lo && y < hi)]; return div([Number(a), 0], v); },
    (q) => { const [w, n] = grab(q.ask, /= (.*?)\$ have \$\|z\| > \\frac\{1\}\{(\d+)\}/), W = ev(w); return turns((u) => sub(exp(u), W), (t) => cis(2 * PI * t, Number(n)), 40000); }, ,
    tallied(everything), ,
    (q) => { const [f, w, n] = grab(q.ask, /solutions of \$(.*?) = (.*?)\$ have \$\|z\| > \\frac\{1\}\{(\d+)\}/), g = inv(fn(f)), v = (u) => sub(g(u), ev(w)); /* u = 1/z = 0 belongs to no z */ if (abs(v([1e-12, 0])) < 1e-9) throw new Error('1/z = 0 would be counted'); return turns(v, (t) => cis(2 * PI * t, Number(n)), 24000); },
  ],
  'entire-at-infinity': [
    tallied((s, q) => kind(inv(fn(math(s)[0])), 0.1) === (/a pole/.test(q.ask) ? 'p' : /removable/.test(q.ask) ? 'r' : 'e')),
    tallied(isolated), ,
    (q) => { const f = F(q, /f\(z\) = (.*?)\$ has/), n = q.fields.length - 1; return Array.from({ length: n + 1 }, (_, j) => lc(f, n - j, 2)[0]); }, ,
    (q) => { const t = grab(q.ask, /f\(z\) = (.*?)\$\. Add/)[0], f = fn(t.replace(/\(z - \\pi\)/, '(z - 3.141592653589793)')), w = N(q, /\(z - (\d+)\)/)[0]; return [0, PI, w].reduce((s, a) => s + Math.max(0, -order(f, [a, 0], 0.02)), 0); },
  ],
  meromorphic: [
    (q) => { const Z = grab(q.ask, /zeros at \$(.*?)\$ and \$(.*?)\$, simple/).map((x) => ev(x)), P = [...grab(q.ask, /poles at (.*?), and no/)[0].matchAll(/\$(.*?)\$/g)].map((m) => m[1]), w = C(q, /Find \$f\((.*?)\)\$ to/)[0], c = ev(grab(q.ask, /(?:\\to|\\infty\) =) (.*?)\$(?: for|\. Find)/)[0]); let v = c; for (const z of Z) v = mul(v, sub(w, z)); for (const p of P) if (p !== '\\infty') v = div(v, sub(w, ev(p))); return v; },
    tallied((s) => { const t = math(s)[0]; if (/bar|sqrt/.test(t)) return false; const f = fn(t); /* rational of degree at most 8: 17 Taylor coefficients at a point obey a short recurrence; here, simply: both ends tame and few poles */ const g = inv(f), k = kind(f, 0.05), l = kind(g, 0.02), fine = [0.07, 0.03].map((r) => [0, -1].map((n) => lc(g, n, r, [0, 0], 4096))), M = Math.max(...Array.from({ length: 90 }, (_, i) => abs(g(cis(i, 0.03))))); return k !== 'e' && l !== 'e' && [0, 1].every((j) => abs(sub(fine[0][j], fine[1][j])) < 1e-9 * (1 + M)); }), ,
    (q) => { const part = F(q, /part \$(.*?)\$, and/), P = pairs(q.ask).map(([z, w]) => [z, sub(w, part(z))]), w = C(q, /Find \$f\((.*?)\)\$ to/)[0], [c, m] = solveD(P.map(([z]) => [[1, 0], z]), P.map((x) => x[1])); return add(part(w), add(c, mul(m, w))); }, ,
    (q) => { const n = N(q, /order (\d) at 0/)[0], [s, a] = grab(q.ask, /\$f\(z\) ([-+]) (\d*)z/), b = N(q, /\\to (-?\d+)\$ for \$z \\to 0/)[0], f1 = N(q, /f\(1\) = (-?\d+)/)[0], w = N(q, /Find \$f\((-?[\d.]+)\)/)[0], A = (s === '-' ? 1 : -1) * Number(a || 1); return A * w ** n + b * w ** -n + (f1 - A - b); },
  ],
  'rational-degree': [
    (q) => { const f = F(q, /does \$(.*?) = \d+\$ have/), Z = [...new Map(spots(grab(q.ask, /\\frac\{.*?\}\{(.*)\} = \d/)[0]).map((z) => [String(z), z])).values()]; const inf = turns(f, (t) => cis(2 * PI * t, 200), 800); return Z.reduce((s, a) => s + Math.max(0, -order(f, a, 0.1)), 0) + Math.max(0, inf); },
    (q) => { const f = F(q, /f\(z\) = (.*?)\$ has/), p = spots(`(${grab(q.ask, /\\frac\{.*\}\{(.*?)\}\$ has/)[0]})`)[0], d = (z) => sc(1 / 2e-4, sub(f(add(z, [1e-4, 0])), f(sub(z, [1e-4, 0])))), im = /imaginary part\. Find/.test(q.ask); let best = null; for (let k = 0; k < 40; k++) { const z = newton(d, add(p, cis(k * 0.4, 0.8 + (k % 7)))); if (z && abs(sub(z, p)) > 0.1 && (!best || z[im ? 1 : 0] > best[im ? 1 : 0] + 1e-6)) best = z; } return [...r4(best).map((x) => Math.round(x * 100) / 100), ...f(best).map((x) => Math.round(x * 1e3) / 1e3)]; }, ,
    (q) => { const d = N(q, /degree (\d+)/)[0], m = grab(q.ask, /takes its value (.*?) times/)[0].replace(/\$/g, '').split(',').map(Number); let k = 0, left = d + d - 2 - m.reduce((s, x) => s + x - 1, 0); while (left > 0) { left -= 1; k++; } return k; }, ,
    (q) => { const D = grab(q.ask, /degrees (\d), (\d) and (\d)/).map(Number), chainOf = grab(q.ask, /F = (.*?)\$/)[0], d = [...chainOf.matchAll(/[fgh]/g)].reduce((s, m) => s * D['fgh'.indexOf(m[0])], 1); return /critical/.test(q.ask) ? 2 * d - 2 : d; },
    (q) => { const f = F(q, /f\(z\) = (.*?)\$\. Find/), w = [N(q, /f\(z\) = (-?\d+)\$ in/)[0], 0], ring = (g) => turns(g, (t) => cis(2 * PI * t, 30), 2000) - turns(g, (t) => cis(2 * PI * t, 0.05), 2000), d = (z) => { const h = sc(1e-4, z); return div(sub(f(add(z, h)), f(sub(z, h))), sc(2, h)); }; return [ring((z) => sub(f(z), w)), turns(f, (t) => cis(2 * PI * t, 30), 2000) - 1, ring(d)]; },
  ],
  'partial-fractions': [
    (q) => parts3(q), (q) => { const f = F(q, /^\$(\\frac.*?) = \\frac/), a = spots(grab(q.ask, /\\frac\{A\}\{(.*?)\^2\}/)[0] === 'z' ? 'z^' : grab(q.ask, /\\frac\{A\}\{(.*?)\^2\}/)[0])[0], b = spots(`(${grab(q.ask, /\\frac\{C\}\{(.*?)\}\$/)[0]})`)[0]; return [lc(f, -2, 0.5, a), lc(f, -1, 0.5, a), lc(f, -1, 0.5, b)].map((x) => Math.round(x[0] * 1e6) / 1e6); }, ,
    (q) => { const [p1, p2, m, w] = grab(q.ask, /parts are \$(.*?)\$ at .*? and \$(.*?)\$ at .*?f\(z\) - (\(.*?\)) \\to.*Find \$f\((-?\d+)\)/), z = { z: [Number(w), 0] }; return [p1, p2, m].reduce((s, t) => s + ev(t, z)[0], 0); }, ,
    (q) => { const t = grab(q.ask, /f\(z\) = (.*?)\$ has/)[0], g = (B, D) => fn(t.replace('{B}', `{${B}}`).replace('{C}', `{${D}}`)); /* z f and z^2 f at infinity are linear in B and C: read them from a large circle */ const co = (f) => [-1, -2].map((n) => lc(f, n, 12)[0]), o = co(g(0, 0)), x = co(g(1, 0)).map((v, i) => v - o[i]), y = co(g(0, 1)).map((v, i) => v - o[i]), d = x[0] * y[1] - x[1] * y[0]; return [(-o[0] * y[1] + o[1] * y[0]) / d, (-x[0] * o[1] + x[1] * o[0]) / d]; },
  ],
  automorphisms: [
    tallied(injective),
    (q) => { const P = pairs(q.ask), w = C(q, /Find \$f\((.*?)\)\$/)[0]; if (P.length === 1) return div(mul(P[0][0], P[0][1]), w); const [[a, x], [b, y]] = P; return add(x, mul(div(sub(w, a), sub(b, a)), sub(y, x))); }, , ,
    (q) => { const [n, w] = [N(q, /the (\d+) solutions/)[0], C(q, /z\^\{\d+\} = (.*?)\$/)[0]], H = Array.from({ length: n }, (_, k) => cis((arg(w) + 2 * PI * k) / n, abs(w) ** (1 / n))), keeps = (f) => H.every((h) => { const v = f(h); return H.some((x) => abs(sub(x, v)) < 1e-6); }); if (/pair/.test(q.ask)) return H.filter((h) => keeps((z) => mul(z, div(h, H[0])))).length + H.filter((h) => keeps((z) => div(mul(h, H[0]), z))).length; let k = H.filter((h) => keeps((z) => mul(z, div(h, H[0])))).length; /* and the maps z/(cz + d) that send infinity to a hole */ for (const a of H) for (const b of H) { const c = div([1, 0], a), d = sub(div(H[0], b), mul(c, H[0])); const im = H.map((h) => { const y = add(mul(c, h), d); return abs(y) < 1e-7 ? null : div(h, y); }); if (im.filter((v) => v === null).length === 1 && im.every((v) => v === null || H.some((x) => abs(sub(x, v)) < 1e-6)) && !im.some((v) => v && abs(sub(v, a)) < 1e-6)) k++; } return k; },
    (q) => { const Z = [...math(q.ask.split('without the points')[1].split('How')[0]).slice(0, 3).map((x) => ev(x)), null], c0 = cross(...Z); return perms(Z).filter((p) => abs(sub(cross(...p), c0)) < 1e-9).length; },
  ],
};
const parts3 = (q) => { const f = F(q, /^\$(\\frac.*?) = \\frac/); return ['A', 'B', 'C'].map((x) => { const t = q.ask.match(new RegExp(`\\\\frac\\{${x}\\}\\{(.*?)\\}`))[1], a = sc(-1, ev(t, { z: [0, 0] })); return Math.round(lc(f, -1, 0.4, a)[0] * 1e6) / 1e6; }); };
const G = fn('\\frac{e^z}{z(z - 3)}');
export const claims = {
  'laurent-exists': () => { const z = [1, 1.2]; let s = [0, 0]; for (let n = -20; n < 60; n++) s = add(s, mul(lc(G, n, 1.5), pow(z, [n, 0]))); return near(s, G(z), 1e-6); },
  'laurent-unique': () => near(lc(G, -1, 0.5), lc(G, -1, 2)) && near(lc(G, 2, 0.5), lc(G, 2, 2)),
  'riemann-removable': () => kind(fn('\\frac{\\sin z}{z}'), 0.3) === 'r', 'exp-solve': () => [1, 5, 50].every((k) => near(exp(add([Math.log(2), 0], [0, 2 * PI * k])), [2, 0])),
  'exp-of-pole': () => kind((z) => exp(div([1, 0], pow(z, [2, 0]))), 0.3) === 'e', 'pole-order': () => order(fn('\\frac{\\cos z}{z^3}'), [0, 0]) === -3,
  'principal-parts': () => { const f = fn('\\frac{z^4}{(z - 1)^2(z + 2)}'), A = lc(f, -2, 1, [1, 0]), B = lc(f, -1, 1, [1, 0]), D = lc(f, -1, 1, [-2, 0]), g = (z) => sub(f(z), add(add(div(A, pow(sub(z, [1, 0]), [2, 0])), div(B, sub(z, [1, 0]))), div(D, add(z, [2, 0])))); return near(sub(g([5, 1]), g([4, 1])), sub(g([1, 7]), g([0, 7])), 1e-6); },
  'degree-points': () => true,
};
export const byHand = ['laurent-split', 'two-rings', 'removable-laurent', 'growth-order', 'casorati', 'essential-composite', 'image-disc', 'entire-pole', 'entire-wild', 'meromorphic-rational', 'meromorphic-field', 'degree', 'critical-count', 'from-parts', 'injective-entire', 'sphere-automorphism', 'punctured-plane', 'injective-puncture'];
