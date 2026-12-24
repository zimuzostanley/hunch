// Chapter 7, checked without residues: integrals and sums straight from the words of the question by quadrature and
// addition, zeros by computing them, inverse series from solving the equation on a small circle.
import { PI, abs, add, arg, circ, cis, div, ev, exp, fn, grab, log, math, mul, near, onCircle, pow, quad, re, roots, sc, sub, tallied, turns } from './kit.js';
const TWO = [0, 2 * PI], N = (q, rx) => grab(q.ask ?? q, rx).map(Number), lc = (f, n, r, a = [0, 0], m = 1024) => div(circ((z) => div(f(z), pow(sub(z, a), [n + 1, 0])), a, r, m), TWO), f1 = (s) => fn(math(s)[0]);
/** The coefficients of a polynomial, lowest first, read off from its values. */
const coefs = (f, n) => Array.from({ length: n + 1 }, (_, k) => Math.round(lc(f, k, 1, [0, 0], 64)[0] * 1e6) / 1e6), zeros = (f, n = 9) => { const c = coefs(f, n); while (Math.abs(c.at(-1)) < 1e-9) c.pop(); return roots(c.reverse()); };
const wind = (L, a) => { let s = 0; for (let i = 1; i < L.length; i++) s += arg(div(sub(L[i], a), sub(L[i - 1], a))); return Math.round(s / (2 * PI)); };

// ---------- Real integrals, read from their TeX
const step = (f, h, from = -354) => { let s = 0; for (let u = from; u <= 354; u += h) { const x = Math.exp(u), v = f(x) * x; if (Number.isFinite(v)) s += v; } return s * h; };
const wave = (f, h = 1 / 32) => { let s = 0; for (let x = h / 2; x < 170; x += h) { const w = 1 / (1 + Math.exp((x - 60) / 5)); s += w * (f(x) + f(-x)); } return s * h; };
export const integral = (tex) => {
  const pv = /PV/.test(tex), m = tex.replace(/\\mathrm\{PV\}/, '').match(/^\s*\\int_(\{[^{}]*\}|\w)\^(\{[^{}]*\}|\\infty|\w)(.*)$/), [, a, b] = m; let body = m[3]; const x = /dt/.test(body) ? 't' : 'x'; body = body.replace(/\\,d[xt]\s*$/, '').replace(/\{d[xt]\}/, '{1}').replace(/(\d)d[xt]\}/, '$1}');
  const g = fn(body, x), f = (y) => g(y)[0]; if (b === '{2\\pi}') { let s = 0; for (let k = 0; k < 3000; k++) s += f((2 * PI * k) / 3000); return (s * 2 * PI) / 3000; }
  if (b === '\\infty' && a === '0') return step(f, 0.05); if (b === '\\infty') { if (/sin|cos/.test(body)) return wave(f); const p = pv ? -ev(body.match(/\}\{(?:\((x[^()]*)\)|(x)\()/)?.[1] ?? 'x', { x: 0 })[0] : 0; return step((t) => f(p + t) + f(p - t), 0.02, pv ? -17 : -354); }
  const [lo, hi] = [a, b].map((s) => re(s.replace(/[{}]/g, ''))), h = (hi - lo) / 2, c = (hi + lo) / 2; let s = 0; for (let k = 0; k < 1500; k++) { const t = (PI * (k + 0.5)) / 1500; s += f(c + h * Math.cos(t)) * h * Math.sin(t); } return (s * PI) / 1500;
};
/** A sum over whole numbers: N terms, and the integral from the middle of the next step for the tail. */
export const series = (tex) => {
  const [head, body] = grab(tex, /^\\sum_\{(.*?)\}(?:\^\\infty)?(.*)$/), both = /-\\infty/.test(head), from = both ? 1 : Number(head.match(/(?:=|\\ge) (\d+)/)[1]), skip = Number(head.match(/\\ne (\d+)/)?.[1] ?? NaN), g = fn(body, 'n'), t = (n) => (n === skip ? 0 : both ? g(n)[0] + g(-n)[0] : g(n)[0]);
  let s = both ? g(0)[0] : 0; if (/\(-1\)\^/.test(body)) { const P = []; for (let n = from; n < 150; n++) { s += t(n); P.push(s); } let L = P.slice(-30); while (L.length > 1) L = L.slice(1).map((x, i) => (x + L[i]) / 2); return L[0]; }
  for (let n = from; n < 200; n++) s += t(n); return s + step((y) => t(199.5 + y), 0.02);
};
const IV = (q) => integral(grab(q.ask, /^(?:Find )?\$(.*?)(?: = c\\pi)?\$/)[0]) / (/= c\\pi/.test(q.ask) ? PI : 1), SV = (q) => series(grab(q.ask, /^Find \$(.*?)\$ to/)[0]);
const arcs = (s) => { const f = f1(s), R = 400, n = 30000; let v = [0, 0]; for (let k = 0; k < n; k++) { const e = cis((PI * (k + 0.5)) / n, R), w = f(e); if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) return false; v = add(v, mul(w, mul([0, 1], e))); } return abs(v) * (PI / n) < 0.36; };

// ---------- Inverse series: solve z = w phi(z), or w = z + ..., on a small circle and take the coefficients
const inverse = (next, ks, rho = 0.006, m = 48) => { const W = Array.from({ length: m }, (_, k) => cis((2 * PI * k) / m, rho)), Z = W.map((w) => { let z = w; for (let i = 0; i < 90; i++) z = next(w, z); return z; }); return ks.map((n) => W.reduce((s, _, k) => s + mul(Z[k], cis((-2 * PI * n * k) / m))[0], 0) / m / rho ** n); };
const kepler = (M) => inverse((e, z) => { const u = add([M, 0], z), s = sub(exp(mul([0, 1], u)), exp(mul([0, -1], u))); return mul(e, div(s, [0, 2])); }, [1, 2, 3], 0.05);
const order = (f, a, r) => turns((z) => sub(f(z), f(a)), onCircle(a, r), 600), right = (Z) => Z.filter((z) => z[0] > 0);

export default {
  named: {
    /* the exponential functions are far too large on the circle itself, so small circles about the poles inside stand for it */
    'zero-integral': tallied((s, q) => { const R = N(q, /\|z\| = (\d)/)[0], f = f1(s); if (/\/z/.test(s)) return abs(circ(f, [0, 0], R, 4096)) < 1e-6; const Z = [...s.matchAll(/z ([-+]) (\((?:[^()])*\)|[\di]+)/g)].map((m) => sc(m[1] === '-' ? 1 : -1, ev(m[2]))); if (/\}\{z\^?\d?\}/.test(s)) Z.push([0, 0]); const G = Z.filter((z) => abs(z) < R).map((a) => [circ(f, a, 0.3), Math.max(...Array.from({ length: 40 }, (_, k) => abs(f(add(a, cis(k, 0.3))))))]); return abs(G.reduce((t, g) => add(t, g[0]), [0, 0])) <= 1e-9 * Math.max(0, ...G.map((g) => g[1])); }),
    'residue-zero': tallied((s) => { const f = f1(s), r = /\\frac\{?\d\}?z(?![\d}])/.test(s) ? 1 : 0.2, M = Math.max(...Array.from({ length: 60 }, (_, k) => abs(f(cis(k, r))))); return abs(lc(f, -1, r)) < 1e-9 * (1 + M); }),
    'residues-sum-zero': tallied((s) => abs(circ(f1(s), [0, 0], 60, 2048)) < 1e-5),
    'arc-fades': tallied(arcs), 'jordan-fades': tallied(arcs),
    converges: tallied((s) => { const f = fn(math(s)[0], 'x'), g = (x) => abs(f(x)) * x; return g(1e-30) < 1e-3 * g(1) && g(1e30) < 1e-3 * g(1); }),
    'cot-applies': tallied((s) => { const f = f1(s), g = (r) => Math.max(...[0.3, 1.1, 2, 4].map((t) => abs(f(cis(t, r))) * r * r)); if (g(1e6) > 5 * g(1e3)) return false; for (let n = -12; n <= 12; n++) if (abs(f([n + 1e-7, 0])) > 1e4) return false; return true; }),
    'zeros-from-turns': tallied((s, q) => { const [p] = grab(s, /^(\d|no) pole/), t = s.match(/(\d) turns? (anti)?clockwise/); return Number(p === 'no' ? 0 : p) + (t ? Number(t[1]) * (t[2] ? 1 : -1) : 0) === N(q, /have (\d) zero/)[0]; }),
    'zeros-in-unit-disc': tallied((s, q) => turns(f1(s), onCircle([0, 0], 1), 3000) === N(q, /exactly (\d+) zero/)[0]),
    'injective-near-0': tallied((s) => order(f1(s), [0, 0], 0.05) === 1),
    'inverse-coefficients': tallied((s) => { const [e, c, k] = grab(s, /^\$z = w(.*?)\$: \$(.*?)\$ at \$w\^?(\d?)\$/), f = fn(e); return Math.abs(inverse((w, z) => mul(w, f(z)), [Number(k || 1)])[0] - re(c)) < 1e-4; }),
  },
  'residue-theorem': [
    (q) => { const P = q.show.plot, A = grab(q.ask, /residues \$(.*?)\$/)[0].split(',').map(Number); return P.points.filter((p) => /^p/.test(p[2])).reduce((s, p, i) => s + A[i] * wind(P.curves[0], p), 0); },
    (q) => { const [f, a, R] = grab(q.ask, /f\(z\) = (.*?)\$\. Its integral over \$\|(.*?)\| = (\d)/); return div(circ(fn(f), sc(-1, ev(a, { z: 0 })), Number(R), 4096), TWO); }, , ,
    (q) => { const [R, f] = grab(q.ask, /\\int_\{\|z\| = (\d)\}(.*?)\\,dz/); return div(circ(fn(f), [0, 0], Number(R), 4096), TWO); },
  ],
  'residue-rules': [
    (q) => { const f = fn(grab(q.ask, /residue of \$(\\frac.*?)\$ (?:at|is)/)[0]), a = ev(grab(q.ask, /\$ at \$?(.*?)\$?(?:,| is)/)[0]), v = lc(f, -1, 0.2, a)[0]; return /frac c\\pi/.test(q.ask) ? v * PI : v; },
    (q) => { const [f, a] = grab(q.ask, /residue of \$(.*?)\$ at \$(.*?)\$/); return lc(fn(f), -1, 0.4, ev(a))[0]; }, , ,
    (q) => lc(fn(grab(q.ask, /residue of \$(.*?)\$ at 0/)[0]), -1, 0.15)[0],
  ],
  'residue-infinity': [
    (q) => { if (/residue at/.test(q.ask)) return -lc(fn(grab(q.ask, /of \$(.*?)\$\./)[0]), -1, 30)[0]; const [R, f, n, s, a] = grab(q.ask, /\\int_\{\|z\| = (\d+)\}(\\frac\{.*?\}\{z\^(\d) ([-+]) (\d)\})/), r = Number(a) ** (1 / Number(n)); void s; return r < Number(R) ? lc(fn(f), -1, r + 0.4)[0] : NaN; }, ,
    (q) => { const [R, f] = grab(q.ask, /\\int_\{\|z\| = (\d+)\}(.*?)\\,dz/); return lc(fn(f), -1, Number(R), [0, 0], 8192)[0]; }, ,
    (q) => { const [p, k] = grab(q.ask, /p\(z\) = (.*?)\$/).concat(0), c = coefs(fn(p), 6), top = fn(grab(q.ask, /q\(z\) = (.*?)\$/)[0]), d = fn(c.map((x, i) => (i ? `(${x * i})z^{${i - 1}}` : '0')).join(' + ')); void k; return zeros(fn(p), 6).reduce((s, w) => s + div(top(w), d(w))[0], 0); },
  ],
  'line-integrals': [IV, IV, , , IV], 'jordan-arcs': [IV, , IV, , IV], keyholes: [IV, , IV, , IV], 'residue-sums': [SV, , SV, , SV],
  'argument-principle': [
    (q) => wind(q.show.plot.curves[0], [0, 0]) + Number(q.ask.match(/has (\d) poles?/)?.[1] ?? 0), ,
    (q) => right(zeros(fn(grab(q.ask, /p\(z\) = (.*?)\$/)[0]))).length, ,
    (q) => { const f = fn(grab(q.ask, /f\(z\) = (.*?)\$/)[0]), R = N(q, /\\int_\{\|z\| = (\d+)\}/)[0], k = q.ask.match(/z\^(\d)\\frac\{f'/), u = q.ask.match(/\\frac\{f'\(z\)\}\{\((z .*?)\)f/), w = k ? fn(`z^${k[1]}`) : fn(`\\frac{1}{${u[1]}}`), d = (z) => { const h = 1e-4, g = (e) => f(add(z, sc(e * h, [1, 0]))); return sc(1 / (12 * h), sub(sc(8, sub(g(1), g(-1))), sub(g(2), g(-2)))); }; return div(circ((z) => mul(w(z), div(d(z), f(z))), [0, 0], R, 2048), TWO)[0]; },
  ],
  rouche: [
    (q) => { const f = fn(grab(q.ask, /zeros of \$(.*?)\$ lie/)[0]), R = N(q, /\|z\| < (\d)/)[0]; return turns(f, onCircle([0, 0], R)) - turns(f, onCircle([0, 0], 1)); }, ,
    (q) => { const [a, b, R] = grab(q.ask, /solutions of \$(.*?) = (.*?)\$ lie in \$\|z\| < (\d)/), f = fn(a), g = fn(b); return turns((z) => sub(f(z), g(z)), onCircle([0, 0], Number(R))); }, ,
    (q) => { const Z = right(zeros(fn(grab(q.ask, /zeros of \$(.*?)\$/)[0]))); return /positive imaginary/.test(q.ask) ? Z.filter((z) => z[1] > 1e-6).length : Z.length; },
  ],
  'open-mapping': [
    (q) => { const [f, p] = grab(q.ask, /f\(z\) = (.*?)\$\. \$w\$ is very close to \$f\((.*?)\)/); return order(fn(f), ev(p), 0.02); }, ,
    (q) => { const [f, a] = grab(q.ask, /^\$f\(z\) = (.*?)\$ has near \$w_0 = f\((.*?)\)/), g = fn(f), z0 = ev(a), w = g(z0); return [1, 2].map((n) => lc((z) => div([1, 0], pow(sub(g(z), w), [n, 0])), -1, 0.03, z0)[0]); }, ,
    (q) => { const [f, W, R] = grab(q.ask, /f\(z\) = (.*?)\$\. .*?f\(z\) = (.*?)\$ with \$\|z\| < (\d)/), g = fn(f), Z = zeros((z) => sub(g(z), ev(W)), 3).filter((z) => abs(z) < Number(R)); return [Z.filter((z, i) => !Z.some((u, j) => j < i && abs(sub(u, z)) < 1e-2)).length, Z.length]; },
  ],
  lagrange: [
    (q) => { const p = q.ask.match(/^\$w = z(.*?)\$/); if (p) { const g = fn(`0${p[1]}`); return inverse((w, z) => sub(w, g(z)), [2, 3, 4]); } const [f, n] = grab(q.ask, /\\phi\(z\) = (.*?)\$\. .*?w\^(\d)/), g = fn(f), a = abs(g([0, 0])); return inverse((w, z) => mul(w, g(z)), [Number(n)], 0.02 / a / (/\)\^/.test(f) ? 2 : /z\^2|e/.test(f) ? 3 : 1), 64)[0]; }, , ,
    (q) => { const M = N(q, /M = ([\d.]+)\$/)[0], c = kepler(M), e = q.ask.match(/e = ([\d.]+)\$\?/); return e ? M + c.reduce((s, x, i) => s + x * Number(e[1]) ** (i + 1), 0) : c.slice(1); },
    (q) => { const f = fn(grab(q.ask, /\$z\$ of \$(.*?) = w\$/)[0]), g = (x) => f([x, 0])[0]; let h = 1e-4; for (let k = 0; k < 9e5 && g(h) < g(h * 1.01); k++) h *= 1.01; let a = h / 1.02, b = h * 1.02; for (let i = 0; i < 100; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (g(u) < g(v)) a = u; else b = v; } return g((a + b) / 2); },
  ],
};
const X = (tex, v) => Math.abs(integral(tex) - v) < 1e-5 * (1 + Math.abs(v)), ring = (f, r, a) => div(circ(fn(f), a ?? [0, 0], r, 2048), TWO);
export const claims = {
  'residue-theorem': () => near(ring('\\frac{e^z}{z(z - 1)^2}', 3), [1, 0], 1e-8), 'simple-pole-rule': () => near(ring('\\frac{e^z}{\\sin z}', 0.5), [1, 0]), 'higher-pole-rule': () => near(ring('\\frac{e^{2z}}{(z - 1)^3}', 1, [1, 0]), [2 * Math.exp(2), 0]), 'even-residue': () => abs(ring('\\frac{1}{z \\sin z}', 1)) < 1e-9,
  'residues-total-zero': () => near(ring('\\frac{z^2}{z - 1}', 5), ring('\\frac{z^2}{z - 1}', 9)), 'gap-two': () => abs(ring('\\frac{z}{z^3 + 7}', 9)) < 1e-9, 'root-sum': () => abs(ring('\\frac{z}{z^4 - z + 2}', 9)) < 1e-9,
  'cosine-below': () => [[5, 3], [13, 5], [7, 2]].every(([a, b]) => X(`\\int_0^{2\\pi}\\frac{dt}{${a} + ${b}\\cos t}`, (2 * PI) / Math.sqrt(a * a - b * b))), 'line-integral': () => X('\\int_{-\\infty}^\\infty\\frac{1}{x^4 + 1}\\,dx', PI / Math.SQRT2), 'poisson-value': () => { const a = [0.3, 0.6]; return Math.abs(quad((t) => 1 / abs(sub(cis(t), a)) ** 2, 0, 2 * PI, 200)[0] - (2 * PI) / (1 - abs(a) ** 2)) < 1e-8; },
  'jordan-lemma': () => [0.5, 2].every((a) => abs(quad((t) => { const e = cis(t, 30); return mul(exp(mul([0, a], e)), mul([0, 1], e)); }, 0, PI, 600)) <= PI / a), 'small-arc': () => near(quad((t) => { const e = cis(t, 1e-5); return mul(fn('\\frac{\\cos z}{\\sin z}')(e), mul([0, 1], e)); }, 0.3, 1.5, 10), [0, 1.2], 1e-4), 'sine-integral': () => [1, 4].every((k) => X(`\\int_{-\\infty}^\\infty\\frac{\\sin ${k}x}{x}\\,dx`, PI)),
  keyhole: () => X('\\int_0^\\infty\\frac{x^{-1/3}}{1 + x}\\,dx', PI / Math.sin((2 * PI) / 3)), rectangle: () => Math.abs(step((x) => Math.exp(0.3 * Math.log(x)) / (1 + x) / x, 0.05) - PI / Math.sin(0.3 * PI)) < 1e-6, sector: () => [2, 3, 7].every((n) => X(`\\int_0^\\infty\\frac{1}{1 + x^${n}}\\,dx`, PI / n / Math.sin(PI / n))), 'log-half-circle': () => [2, 9].every((a) => X(`\\int_0^\\infty\\frac{\\log x}{x^2 + ${a * a}}\\,dx`, (PI * Math.log(a)) / (2 * a))),
  'cotangent-bound': () => { const c = fn('\\cot z'); return [0, 1, 5].every((n) => Array.from({ length: 400 }, (_, k) => k / 200 - 1).every((t) => [[1, t], [t, 1], [-1, t], [t, -1]].every((p) => abs(c(sc((n + 0.5) * PI, p))) <= 2))); }, 'sum-by-residues': () => Math.abs(series('\\sum_{n = -\\infty}^\\infty\\frac{1}{n^2 + 1}') - PI / Math.tanh(PI)) < 1e-5, 'zeta-even': () => [[2, PI ** 2 / 6], [4, PI ** 4 / 90], [6, PI ** 6 / 945]].every(([k, v]) => Math.abs(series(`\\sum_{n = 1}^\\infty\\frac{1}{n^${k}}`) - v) < 1e-5),
  'argument-principle': () => turns(fn('\\frac{z^2(z - 1)}{(z - 2)^5(z - 9)}'), onCircle([0, 0], 4)) === -2, 'weighted-count': () => near(ring('z^2 (\\frac{2}{z - 1} + \\frac{1}{z + 2})', 5), [6, 0]), rouche: () => turns(fn('z^5 + 3z + 1'), onCircle([0, 0], 1)) === 1, 'all-zeros-inside': () => roots([1, -3, 2, 5, -4]).every((z) => abs(z) < 15), kakeya: () => roots([1, 2, 4, 7, 9]).every((z) => abs(z) > 1),
  'inverse-integral': () => near(ring('\\frac{z e^z}{e^z - 1.3}', 1), log([1.3, 0])), 'lagrange-inversion': () => Math.abs(inverse((w, z) => mul(w, pow(add([1, 0], z), [2, 0])), [3])[0] - 5) < 1e-4, 'exponential-inversion': () => [1, 3].every((a) => Math.abs(inverse((w, z) => mul(w, exp(sc(a, z))), [4], 0.02)[0] - (4 * a) ** 3 / 24) < 1e-3),
};
export const byHand = ['finitely-wound', 'residue-primitive', 'image-winds', 'hurwitz', 'local-power', 'open-mapping', 'injective-derivative', 'inverse-holomorphic'];
