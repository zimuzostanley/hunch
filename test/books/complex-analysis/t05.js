// Chapter 5, checked by integrating round circles, sampling landscapes and fitting power series.
import { PI, abs, add, arg, chain, circ, circleOf, cis, div, ev, exp, fn, grab, math, mul, near, pow, quad, re, roots, sc, sub, tallied, taylor } from './kit.js';
const TWO = [0, 2 * PI], conj = (z) => [z[0], -z[1]], N = (q, rx) => grab(q.ask, rx).map(Number), C = (q, rx) => grab(q.ask, rx).map((x) => ev(x)), r4 = (z) => z.map((x) => Math.round(x * 1e4) / 1e4), F = (q, rx) => fn(grab(q.ask, rx)[0]);
/** Values f(x) = y as listed in the words. */
const pairs = (t) => [...t.matchAll(/\$f\(([^()$]*)\) = ([^$]*)\$/g)].map((m) => [ev(m[1]), ev(m[2])]);
const lagrange = (P, w) => P.reduce((s, [x, y], i) => add(s, P.reduce((t, [u], j) => (i === j ? t : mul(t, div(sub(w, u), sub(x, u)))), y)), [0, 0]);
const plot = (q) => ({ P: q.show.plot.curves[0], at: Object.fromEntries(q.show.plot.points.map(([x, y, s]) => [s, [x, y]])) });
const facts = (tex) => [...tex.matchAll(/(?:\((z[^()]*(?:\([^()]*\))?[^()]*)\)|(?<![a-z(])(z)(?! [-+]))(?:\^(\d))?/g)].map((m) => [sc(-1, ev(m[1] ?? m[2], { z: [0, 0] })), Number(m[3] ?? 1)]);
const polyOf = (Z) => Z.reduce((p, z) => { const q = [...p, [0, 0]]; return q.map((c, i) => (i ? sub(c, mul(z, p[i - 1])) : c)); }, [[1, 0]]);
const S12 = Array.from({ length: 24 }, (_, i) => cis((i * PI) / 12)), blocks = (g) => [0, 1, 2, 3, 4, 5, 6].map(g);
/** Candidates for non-constant entire functions, against a condition in words. */
const TRY = [(z) => z, exp, (z) => { const w = mul([0, 1], z); return mul([0, -0.5], sub(exp(w), exp(sc(-1, w)))); }];
const holds = (s, f) => { const m = math(s)[0], big = [0.3, 1, 2, 5, 20, 60, 200, 1e20].flatMap((R) => S12.map((u) => sc(R, u))), num = (rx) => Number(grab(m, rx)[0]); const all = (P, t) => P.every((z) => { const w = f(z); return w.some(Number.isNaN) || t(w, z); });
  if (/f\(x\)/.test(m)) return all(Array.from({ length: 400 }, (_, i) => [i - 200, 0]), (w) => abs(w) <= num(/\\le (\d+)/)); if (/f\(z \+ (\d+)\) = f\(z\)$/.test(m) || /for all/.test(s) && /^f\(z \+ \d+\) = f\(z\)$/.test(m)) return all(big.filter((z) => abs(z) < 6), (w, z) => /i\)/.test(s) ? near(f(add(z, [num(/\+ (\d+)/), 0])), w) && near(f(add(z, [0, num(/\+ (\d+)/)])), w) : near(f(add(z, [num(/\+ (\d+)/), 0])), w));
  if (/Re/.test(m)) return all(big, (w) => w[0] <= num(/\\le (\d+)/)); if (/Im/.test(m)) return all(big, (w) => w[1] > -num(/> -(\d+)/)); if (/\\ge/.test(m)) { const [c, k] = grab(m, /\|f\(z\)(.*?)\| \\ge ([\d.]+)/), c0 = c ? ev(`0${c}`) : [0, 0]; return [[-50, 0], ...S12.map((u) => solve(f, sc(-1, c0), sc(3, u)))].every((z) => !(abs(add(f(z), c0)) < Number(k))); } if (/\\ne/.test(m)) return true;
  const k = num(/\\le (\d+)/), e = /\|z\|/.test(m) ? Number(m.match(/\|z\|\^\{([\d.]+)\}/)?.[1] ?? 1) : 0, P = /Re/.test(s) ? big.filter((z) => z[0] <= 0) : /\|z\| \\le (\d+)/.test(s) ? big.filter((z) => abs(z) <= Number(s.match(/\|z\| \\le (\d+)/)[1])) : big.filter((z) => abs(z) >= 1); return all(P, (w, z) => abs(w) <= k * abs(z) ** e); };
/** Where f takes the value c, by Newton's method from z. */
const solve = (f, c, z) => { for (let j = 0; j < 60; j++) { const d = div(sub(f(add(z, [1e-6, 0])), f(sub(z, [1e-6, 0]))), [2e-6, 0]), s = div(sub(f(z), c), d); if (!(abs(s) < 1e6)) break; z = sub(z, abs(s) > 1 ? sc(1 / abs(s), s) : s); } return z; };
const bases = (s) => { const c = Number(math(s)[0].match(/\\ne (\d+)/)?.[1] ?? 0), a = Number(math(s)[0].match(/z \+ (\d+)/)?.[1] ?? 1), k = Number(s.match(/\|z\| \\le (\d+)/)?.[1] ?? 1); return [...TRY, (z) => add([c, 0], exp(z)), (z) => exp(mul([0, (2 * PI) / a], z)), (z) => sc(1 / k, z)]; };
const missed = (s) => /\\ne (\d+)/.test(s); // c + e^z misses c, and nothing else needs a check
export default {
  'cauchy-formula': [
    (q) => { const [c, f] = grab(q.ask, /\\int_\{(.*?)\}(\\frac.*?)\\,dz/), [a, R] = circleOf(c); return div(circ(fn(f), a, R, 2048), TWO); },
    (q) => lagrange(pairs(q.ask), C(q, /Find \$f\((.*)\)\$\.$/)[0]), ,
    (q) => { const [c, f] = grab(q.ask, /\\int_\{(.*?)\}(.*?)dz/), [a, R] = circleOf(c); return r4(div(circ(fn(f), a, R, 256), TWO)); }, ,
    (q) => { const f = fn(grab(q.ask, /\\int_0\^\{2\\pi\}(.*?)\\,dt/)[0], 't'); return quad((t) => f(t), 0, 2 * PI, 60)[0] / PI; },
  ],
  'cauchy-derivatives': [
    (q) => { const top = F(q, /f\(z\) = (.*?)\$ and/), low = F(q, /\\int\\frac\{f\(z\)\}\{(.*?)\}\\,dz/), f = (z) => div(top(z), low(z)); return r4(div(circ(f, C(q, /circle round \$(.*?)\$/)[0], 0.8, 256), TWO)); },
    (q) => { const [R] = N(q, /\\le (\d+)\$ and/), [M] = N(q, /\|f\| \\le (\d+)/), n = /\(4\)/.test(q.ask) ? 4 : grab(q.ask, /\|f('+)/)[0].length; let d = M; for (let k = 1; k <= n; k++) d *= k / R; return d; }, ,
    (q) => { const [R] = N(q, /near \$\|z\| \\le (\d+)/), [e] = N(q, /g_2\| \\le ([\d.]+)/), [d] = N(q, /on \$\|z\| \\le (\d+)/), n = grab(q.ask, /\|g_1('+)/)[0].length; let v = e; for (let k = 1; k <= n; k++) v *= k / (R - d); return v; }, ,
    (q) => { const [R, c, p] = grab(q.ask, /\|z\| < (\d+).*frac\{(\d+)\}\{\(\d+ - \|z\|\)(?:\^(\d))?\}/), [n] = N(q, /f\^\{\((\d)\)\}/); let best = Infinity, k = 1; for (let j = 2; j <= n; j++) k *= j; for (let i = 1; i < 20000; i++) { const s = (Number(R) * i) / 20000; best = Math.min(best, (k * Number(c)) / (s ** n * (Number(R) - s) ** Number(p ?? 1))); } return best; },
  ],
  'taylor-radius': [
    (q) => { const f = F(q, /series of \$(.*?)\$ about/), a = C(q, /about \$(.*?)\$, to/)[0]; /* the first circle on which f blows up: count its poles by turns of 1/f */ let lo = 0.01, hi = 40; const bad = (R) => { const P = Array.from({ length: 1500 }, (_, k) => f(add(a, cis((2 * PI * k) / 1500, R)))), m = add([0, 0], P.reduce((s, w) => add(s, sc(1 / 1500, w)), [0, 0])), c = f(add(a, [1e-7, 1e-7])); return abs(sub(m, c)) > 1e-3 * abs(c) + 1e-9; }; for (let R = 0.05; R < 40; R += 0.05) if (bad(R)) { hi = R; lo = R - 0.05; break; } /* the poles near that circle, by Newton for 1/f */ const g = (z) => div([1, 0], f(z)); let best = Infinity; for (let k = 0; k < 90; k++) { let z = add(a, cis((PI * k) / 45, (lo + hi) / 2)); for (let j = 0; j < 40; j++) { const h = 1e-6, d = div(sub(g(add(z, [h, 0])), g(sub(z, [h, 0]))), [2 * h, 0]), s = div(g(z), d); if (!(abs(s) < 1e9)) break; z = sub(z, s); } if (!(abs(g(z)) > 1e-7) && abs(sub(z, a)) > lo - 0.2) best = Math.min(best, abs(sub(z, a))); } return best; },
    (q) => { const f = F(q, /^\$(.*?) = c_0/); return [0, 1, 2, 3].map((n) => Math.round(taylor(f, [0, 0], n, 0.12)[0] * 1e4) / 1e4); }, ,
    tallied((s, q) => { const f = fn(math(s)[0]), W = abs(C(q, /at \$z = (.*?)\$/)[0]); /* the coefficients c_0 and c_1 on a tiny circle and on |z| = W agree when nothing singular lies between */ return [0, 1].every((n) => { const a = taylor(f, [0, 0], n, 0.05), b = sc(1 / (2 * PI), mul([0, -1], circ((z) => div(f(z), pow(z, [n + 1, 0])), [0, 0], W, 4096))); const top = Math.max(...Array.from({ length: 200 }, (_, k) => abs(f(cis(k, W))))); return abs(sub(a, b)) < 1e-4 * (1 + abs(a)) + 1e-12 * top; }); }), ,
    (q) => { const f = F(q, /^\$(.*?) = \\sum/), a = N(q, /\\cdot\(?(-?\d+)\)?\^n/)[0], r = Math.abs(a) * 0.9, n = 220, v = circ((z) => div(f(z), pow(sc(1 / a, z), [n + 1, 0])), [0, 0], r, 2048); return div(v, TWO)[0] / a; },
  ],
  liouville: [
    tallied((s) => !missed(s) && !bases(s).some((f) => holds(s, f))),
    (q) => lagrange(pairs(q.ask.split('Find')[0]), C(q, /Find \$f\((.*)\)\$\.$/)[0]), , ,
    (q) => { const g = F(q, /,\|(.*)\|\$ for all/), [[p, v]] = pairs(q.ask), w = C(q, /Find \$f\((.*)\)\$\.$/)[0]; return mul(v, div(g(w), g(p))); },
  ],
  'fundamental-theorem': [
    (q) => { const f = F(q, /p\(z\) = (.*?)\$/), n = Number(q.ask.match(/SR\^\{(\d)\}/)?.[1] ?? 1) + 1; let s = 0; for (let k = 0; k < n; k++) s += abs(taylor(f, [0, 0], k, 1)); return Math.max(1, Math.round(s * 1e6) / 1e6); },
    tallied((s, q) => { const Z = math(q.ask.split('has the zeros')[1].split(', each')[0]).map((x) => ev(x)), w = ev(math(s)[0]); /* outside when all zeros lie in an open half-plane seen from w */ const A = Z.map((z) => arg(sub(z, w))).sort((x, y) => x - y); return A.some((x, i) => (i + 1 < A.length ? A[i + 1] - x : A[0] + 2 * PI - x) > PI + 1e-9); }), ,
    (q) => { const L = facts(grab(q.ask, /p\(z\) = (.*?)\$/)[0]), c = polyOf(L.flatMap(([z, m]) => Array(m).fill(z))), n = c.length - 1, d = c.slice(0, -1).map((x, i) => sc(n - i, x)); const at = (z) => abs(d.reduce((s, x) => add(mul(s, z), x), [0, 0])); let best = null; for (let i = 1; i < 60; i++) { const w = add(L[0][0], sc(i / 60, sub(L[1][0], L[0][0]))), t = L.reduce((s, [z, m]) => add(s, sc(m, div([1, 0], sub(w, z)))), [0, 0]); if (!best || abs(t) < best[1]) best = [w, abs(t)]; } let w = best[0]; const g = (z) => L.reduce((s, [a, m]) => add(s, sc(m, div([1, 0], sub(z, a)))), [0, 0]); for (let i = 0; i < 40; i++) { const h = 1e-6, k = div(sub(g(add(w, [h, 0])), g(w)), [h, 0]); w = sub(w, div(g(w), k)); } void at; return w; }, ,
    (q) => { const L = facts(grab(q.ask, /p\(z\) = (.*?)\$/)[0]), S = (z) => L.reduce((s, [a, m], i) => add(s, sc(m, L.reduce((t, [b], j) => (i === j ? t : mul(t, sub(z, b))), [1, 0]))), [0, 0]); /* p'/p times the product: a quadratic */ const [a0, a1, a2] = [0, 1, 2].map((k) => taylor(S, [0, 0], k, 1)); void a0; return sc(-1, div(a1, a2)); },
  ],
  'identity-theorem': [
    (q) => { const f = F(q, /f\(z\) = (.*?)\$\?/), a = abs(f(cis(0.7, 0.02))), b = abs(f(cis(0.7, 0.04))); let k = Math.log2(b / a); if (a < 1e-200 || Math.abs(k - Math.round(k)) > 0.2) k = Math.log2(abs(f(cis(0.7, 0.2))) / abs(f(cis(0.7, 0.1)))); return Math.round(k); },
    tallied((s) => { const g = (n) => ev(math(s)[0].replace(/\(-1\)\^n/g, n % 2 ? '(-1)' : '1').replace(/\\frac\{\((-?1)\)/, '\\frac{($1)').replace(/\\frac\{1\}\{n\}/g, '\\frac{1}{n}'), { n: [n, 0] })[0]; const big = Math.abs(g(200) / g(100)); if (big < 1e-9) return false; const X = [100, 115, 130, 151, 170, 200], at = 1 / 400, p = X.reduce((t, n, i) => t + X.reduce((u, m, j) => (i === j ? u : (u * (at - 1 / m)) / (1 / n - 1 / m)), g(n)), 0); return Math.abs(p - g(400)) < 1e-5 * Math.abs(g(100)); }), ,
    (q) => { const g = grab(q.ask, /= (\\frac.*?)\$ for/)[0]; return ev(g, { n: div([1, 0], C(q, /Find \$f\((.*?)\)\$/)[0]) }); }, ,
    (q) => { const [p, sg, a, neg, k] = grab(q.ask, /f\(z\) = (.*?) ([-+]) (\d*)f\\left\((-?)\\tfrac z\{(\d)\}\\right\)/), P = fn(p), A = (sg === '-' ? -1 : 1) * Number(a || 1), Q = (neg ? -1 : 1) / Number(k), w = N(q, /Find \$f\((-?\d+)\)/)[0]; /* solve from values: f = c0 + c1 z + c2 z^2 through three equations */ const c = [0, 1, 2].map((n) => { const pn = taylor(P, [0, 0], n, 1)[0]; let x = 0; const m = A * Q ** n; x = pn / (1 - m); return x; }); const f = (z) => c[0] + c[1] * z + c[2] * z * z; [1.7, -0.3].forEach((z) => { if (Math.abs(f(z) - P([z, 0])[0] - A * f(Q * z)) > 1e-9) throw new Error('equation'); }); return f(w); },
  ],
  'maximum-modulus': [
    (q) => { const [f, R] = grab(q.ask, /value of \$\|(.*)\|\$ on the disc \$\|z\| \\le (\d)/), g = fn(f); let m = 0; for (let k = 0; k < 60000; k++) m = Math.max(m, abs(g(cis((2 * PI * k) / 60000, Number(R))))); return Math.round(m * 1e4) / 1e4; },
    (q) => { const [x0, x1, y0, y1, f] = grab(q.ask, /\$(-?\d+) \\le x \\le (-?\d+)\$, \$(-?\d+) \\le y \\le (-?\d+)\$.*\$\|(.*)\|\$ is/), g = fn(f); let m = -Infinity; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) m = Math.max(m, Math.log(abs(g([Number(x0) + ((x1 - x0) * i) / 24, Number(y0) + ((y1 - y0) * j) / 24])))); return m; }, ,
    tallied((s) => { const [m, M, v] = grab(s, /\$(\d+) \\le \|f\| \\le (\d+)\$.*= (\d+)\$/).map(Number), free = /allowed/.test(s); const tries = [() => [v, 0], ...(free && v < m ? [(z) => sc(m, div(add(z, [v / m, 0]), add([1, 0], sc(v / m, z))))] : [])]; return tries.some((f) => Math.abs(abs(f([0, 0])) - v) < 1e-9 && S12.every((z) => abs(f(z)) <= M + 1e-9 && abs(f(z)) >= m - 1e-9)); }), ,
    (q) => { const [R, M] = N(q, /\|z\| < (\d)\$ with \$\|f\| \\le (\d+)/), Z = math(grab(q.ask, /zeros at (.*?)[ .](?:\(|How)/)[0]).map((x) => ev(x)), w = C(q, /can \$\|f\((.*?)\)\|/)[0]; const g = (z) => Z.reduce((t, a) => mul(t, div(sc(R, sub(z, a)), sub([R * R, 0], mul(conj(a), z)))), [M, 0]); if (S12.some((u) => Math.abs(abs(g(sc(R, u))) - M) > 1e-9)) throw new Error('edge'); return abs(g(w)); },
  ],
  'three-circles': [
    (q) => { const [a, c, A, C1, b] = N(q, /near \$(\d+) \\le \|z\| \\le (\d+)\$\. \$\|f\| \\le (\d+).*?\|f\| \\le (\d+).*on \$\|z\| = (\d+)\$\? Give/); return lineAt(a, c, A, C1, b); },
    tallied((s, q) => { const [a, b, c] = grab(q.ask, /r = (\d+), (\d+), (\d+)/).map(Number), [A, B, D] = grab(s, /\$(\d+), (\d+), (\d+)\$/).map(Number); return B <= lineAt(a, c, A, D, b); }), ,
    (q) => { const [D, x, z] = N(q, /about \$-(\d+)\$ pass through 0, (\d+) and (\d+)/), t = (d) => Math.log(lineAt(d, d + z, 1, Math.E, d + x)); return [t(D), 2 * t(2e5) - t(1e5)]; }, ,
    (q) => { const [a, c, A, b, B] = N(q, /near \$(\d+) \\le \|z\| \\le (\d+)\$, with \$M\(\d+\) = (\d+)\$ and \$M\((\d+)\) = (\d+)/); let lo = 1, hi = 1e6; for (let k = 0; k < 200; k++) { const m = Math.sqrt(lo * hi); if (lineAt(a, c, A, m, b) >= B) hi = m; else lo = m; } return hi; },
  ],
  'holomorphic-limits': [
    (q) => { const s = grab(q.ask, /f\(z\) = (.*?)\$ converges/)[0]; const conv = (x) => { /* numbers too large or too small for the machine: the value at 3 (or 1/3) tells which */ const safe = (v, small) => (Number.isFinite(v) ? v : small() < 1 ? 0 : Infinity); let m = s.match(/^\\sum_\{n = 1\}\^\\infty(.*)$/), g, up = 1; if (m) g = (k) => { let t = 0; const n0 = 2 ** (k + 3), st = Math.max(1, n0 / 16); for (let n = n0; n < 2 * n0; n += st) { const at = (k) => abs(ev(m[1].replace(/(\d+)\^ne\^\{-(\d*)nz\}/, (_, b, c) => `e^{(${Math.log(Number(b))} - ${c || 1}z)n}`), { n: [k, 0], z: [x, 0] })); t += safe(at(n), () => at(3)) * st; } return t; }; else { m = s.match(/^\\int_(.*?)\^(\\infty|1)(.*)\\,dt$/); up = m[1] === '0' && m[2] === '1' ? -1 : 1; g = (k) => { const a = 2 ** (up * (k + 3)), at = (t) => ev(m[3], { t: [t, 0], z: [x, 0] })[0]; return quad((t) => [safe(at(t), () => at(3 ** up) * (up < 0 ? 1 / 3 : 1)), 0], a, 2 * a, 6)[0]; }; } const B = blocks((k) => g(k) / (/e\^/.test(s) ? 2 ** k : 1)); return B[6] < B[5] * 0.99999 || B[6] === 0; }; let lo = -30, hi = 30; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (conv(m)) hi = m; else lo = m; } return Math.abs(hi) < 1e-3 ? 0 : Math.round(hi * 2000) / 2000; },
    (q) => { const f = grab(q.ask, /\\int_0\^1(.*?)\\,dt/)[0], k = N(q, /F\^\{\((\d)\)\}/)[0]; let u = 1; for (let j = 2; j <= k; j++) u *= j; const H = (z) => quad((t) => ev(f, { t: [t, 0], z }), 0, 1, 6); return u * taylor(H, [0, 0], k, 1.5)[0]; }, ,
    (q) => { const s = grab(q.ask, /\\infty(.*?)\$ for/)[0], m = grab(q.ask, /Find \$f('+)/)[0].length, k = N(q, /\\log(\d+)\)\$/)[0]; const f = (x) => { let t = 0; for (let n = 0; n < 900; n++) { const v = ev(s.replace(/(\d+)\^ne\^\{-nz\}/, (_, b) => `e^{n(${Math.log(Number(b))} - z)}`), { n: [n, 0], z: [x, 0] })[0]; t += v * (-n) ** m; if (n > 20 && v * n ** 3 < 1e-14) break; } return t; }; return f(Math.log(k)); },
  ],
  'schwarz-reflection': [
    (q) => { const [[z, w]] = pairs(q.ask); if (/Im/.test(q.ask)) { /* f = i^e (a + b z) through the two data */ const im = /imaginary there/.test(q.ask), v = im ? div(w, [0, 1]) : w, b = v[1] / z[1], a = v[0] - b * z[0], f = (u) => { const t = add([a, 0], sc(b, u)); return im ? mul([0, 1], t) : t; }; return f(conj(z)); } const [R, S] = N(q, /\|z\| < (\d)\$.*\|f\| = (\d)/); /* a Blaschke factor times a constant does it; it exists only for |w| < S */ const c = sc(1 / S, w), u = sc(1 / R, z); if (abs(c) >= 1) throw new Error('no such function: the value inside is not below the size on the edge'); const g = (x) => { const y = div(sub(x, u), sub([1, 0], mul(conj(u), x))); return sc(S, div(add(y, c), add([1, 0], mul(conj(c), y)))); }; return g(div([1, 0], conj(add(u, [1e-9, 0])))); },
    (q) => { const t = re(grab(q.ask, /at the angle \$(.*?)\$/)[0]), n = N(q, /c_\{(\d+)\}/)[0]; let s = 0; for (let k = 1; k <= n; k++) if (Math.abs(Math.sin(k * t)) < 1e-7) s++; return s; }, ,
    (q) => { const L = grab(q.ask, /side of the line \$(.*?)\$/)[0], p = ev(L, { t: 0 }), d = sub(ev(L, { t: 1 }), p), [[z, w]] = pairs(q.ask); /* drop the perpendicular */ const u = sub(z, p), k = (u[0] * d[0] + u[1] * d[1]) / (d[0] ** 2 + d[1] ** 2), foot = add(p, sc(k, d)); return [...sub(sc(2, foot), z), ...conj(w)]; }, ,
    (q) => { const S = N(q, /\|f\| = (\d)/)[0], Z = math(grab(q.ask, /zeros are (.*?), listed/)[0]).map((x) => ev(x)), w = C(q, /Find \$\|f\((.*?)\)\|/)[0]; const g = (z) => Z.reduce((s, a) => (s * abs(sub(z, a))) / abs(sub([1, 0], mul(conj(a), z))), S), m = div([1, 0], conj(w)); return (S * S) / g(m); },
  ],
  'general-formula': [
    (q) => { const f = F(q, /integral of \$(\\frac.*?)\$ is/), L = [...grab(q.ask, /cycle \$(.*?)\$ the/)[0].matchAll(/(-|\+)? ?(\d*)C\((.*?), (\d+)\)/g)]; return r4(div(L.reduce((s, m) => add(s, sc((m[1] === '-' ? -1 : 1) * Number(m[2] || 1), circ(f, ev(m[3]), Number(m[4]), 2048))), [0, 0]), TWO)); }, ,
    (q) => { const { P } = plot(q), [a, b] = C(q, /\$a = (.*?)\$ and \$b = (.*?)\$/), f = grab(q.ask, /\\int_\\gamma(\\frac.*?)\\,dz/)[0]; return div(chain((z) => ev(f, { z, a, b }), P, 4), TWO); }, ,
    (q) => { const { P } = plot(q), [a] = C(q, /\$a = (.*?)\$/), f = grab(q.ask, /\\int_\\gamma(\\frac.*?)\\,dz/)[0]; return div(chain((z) => ev(f, { z, a }), P, 6), TWO).map((x) => Math.round(x * 100) / 100); },
  ],
};
const lineAt = (a, c, A, B, b) => { const s = (Math.log(B) - Math.log(A)) / (Math.log(c) - Math.log(a)); return Math.exp(Math.log(A) + s * (Math.log(b) - Math.log(a))); };
const E1 = fn('e^z + z^2'), maxOn = (f, R) => { let m = 0; for (let k = 0; k < 720; k++) m = Math.max(m, abs(f(cis((PI * k) / 360, R)))); return m; };
export const claims = {
  'cauchy-disc': () => near(div(circ((z) => div(E1(z), sub(z, [0.4, 0.3])), [0, 0], 1.2), TWO), E1([0.4, 0.3])),
  'mean-value': () => near(sc(1 / 360, Array.from({ length: 360 }, (_, k) => E1(add([1, 1], cis((k * PI) / 180, 2)))).reduce(add)), E1([1, 1])),
  'cauchy-derivatives': () => near(sc(2, div(circ((z) => div(E1(z), pow(sub(z, [0.4, 0.3]), [3, 0])), [0, 0], 1.2), TWO)), add(exp([0.4, 0.3]), [2, 0])),
  'cauchy-estimate': () => [1, 2, 3, 4].every((n) => abs(taylor(E1, [0, 0], n, 1)) <= maxOn(E1, 2) / 2 ** n),
  taylor: () => { const f = fn('\\frac{1}{z - 3}'), z = [0.9, 0.6]; let s = [0, 0]; for (let n = 0; n < 40; n++) s = add(s, mul(taylor(f, [0, 0], n, 1.5), pow(z, [n, 0]))); return near(s, f(z), 1e-5); },
  'gauss-lucas': () => { const Z = [[0, 0], [3, 1], [1, 4]], c = polyOf(Z), d = c.slice(0, -1).map((x, i) => sc(3 - i, x)); return roots(d).every((w) => { const A = Z.map((z) => arg(sub(z, w))).sort((x, y) => x - y); return A.every((x, i) => (i < 2 ? A[i + 1] - x : A[0] + 2 * PI - x) < PI); }); },
  permanence: (c) => { const [L, R] = c.split(' = '), v = { z: [1.1, 0.6], w: [0.3, -0.8] }; return near(ev(L, v), ev(R, v)); },
  'max-boundary': () => { let m = 0; for (let i = 0; i < 900; i++) m = Math.max(m, abs(E1(cis(i, 0.99 * Math.sqrt(i / 900))))); return m <= maxOn(E1, 1); },
  bernstein: () => { const p = fn('z^4 - 2z^2 + (1 + i)z + 3'), d = fn('4z^3 - 4z + (1 + i)'); return maxOn(d, 1) <= 4 * maxOn(p, 1); },
  'three-circles': () => maxOn(E1, 2) <= lineAt(1, 3, maxOn(E1, 1), maxOn(E1, 3), 2),
  'limit-holomorphic': () => { const g = (z) => { let s = [0, 0]; for (let n = 1; n < 60; n++) s = add(s, exp(sc(-n, z))); return s; }, z = [1, 0.5]; return near(taylor(g, z, 1, 0.3), div(sc(-1, exp(sc(-1, z))), pow(sub([1, 0], exp(sc(-1, z))), [2, 0])), 1e-6); },
  'parameter-integral': () => { const h = (z) => quad((s) => exp(mul(z, [s, s * s])), 0, 1, 8); return abs(chain(h, [[0, 0], [1, 0], [0, 1], [0, 0]], 6)) < 1e-9; },
  'schwarz-reflection': () => near(conj(E1(conj([1, 2]))), E1([1, 2])),
  'two-lines': (n) => Array.from({ length: 60 }, (_, k) => k).every((k) => (Math.abs(Math.sin((PI * k) / n)) < 1e-9) === (k % n === 0)),
  'cauchy-general': () => { const P = Array.from({ length: 401 }, (_, k) => add(cis((k * PI) / 100, 1), cis((k * PI) / 200, 1.6))), w = [0.1, 0.2]; let s = 0; for (let i = 1; i < P.length; i++) s += arg(div(sub(P[i], w), sub(P[i - 1], w))); return near(div(chain((z) => div(E1(z), sub(z, w)), P, 2), TWO), sc(Math.round(s / (2 * PI)), E1(w)), 1e-6); },
};
export const byHand = ['radius-singularity', 'liouville', 'growth-polynomial', 'dense-image', 'fta-liouville', 'fta-minimum', 'zeros-isolated', 'identity-theorem', 'max-local', 'min-principle', 'unimodular-entire', 'three-circles-equality', 'morera', 'removable-segment', 'cauchy-from-formula'];
