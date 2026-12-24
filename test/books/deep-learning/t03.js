import { V, after, ask, least, ns, nrows, range, slope, sum } from './kit.js';
const least2 = (f) => { let a = 0, b = 0; for (let k = 0; k < 60; k++) { a = least((t) => f(t, b), -400, 400); b = least((t) => f(a, t), -400, 400); } return [a, b]; };
const xy = (q) => [q.show.table.head.slice(1).map(Number), nrows(q)[0].slice(1)];
const solve = (A, u) => { const d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [(A[1][1] * u[0] - A[0][1] * u[1]) / d, (A[0][0] * u[1] - A[1][0] * u[0]) / d]; };
export default {
  'least-squares-fit': [
    (q) => { const [x, y] = xy(q), A = [[sum(x.map((t) => t * t)), sum(x)], [sum(x), x.length]]; return solve(A, [sum(x.map((t, i) => t * y[i])), sum(y)]); },
    (q) => { const v = after(q, 'stand for').slice(0, 5), big = after(q, 'If')[0], real = after(q, 'mistake for')[0], w = v.map((x) => (x === big ? real : x)); return [least((b) => sum(v.map((x) => (x - b) ** 2)), 0, 400), v.slice().sort((a, b) => sum(v.map((x) => Math.abs(x - a))) - sum(v.map((x) => Math.abs(x - b))))[0], (sum(v) - sum(w)) / 5]; },
    (q) => { const m = [...q.ask.matchAll(/begin\{pmatrix\}(.*?)\\end/g)].map((x) => x[1].match(/-?\d+/g).map(Number)); return solve([[m[0][0], m[0][1]], [m[0][2], m[0][3]]], m[1]); },
    (q) => { const c = ((t) => (t === '' ? 1 : t === '-' ? -1 : Number(t)))(q.ask.match(/x_2 = (-?\d*)x_1/)[1]), tot = Number(q.ask.match(/w_2 = (-?\d+)/)[1]); let w = after(q, '$w = (').slice(0, 2); for (let i = 0; i < 4000; i++) { const e = w[0] + c * w[1] - tot; w = [w[0] - 0.02 * e, w[1] - 0.02 * e * c]; } return w; },
  ],
  'one-step-of-sgd': [
    (q) => { const [x, y] = xy(q), w = new V(after(q, 'w = ')[0]), b = new V(after(q, 'b = ')[0]), lr = after(q, 'learning rate')[0]; x.map((t, i) => w.mul(t).add(b).sub(y[i]).pow(2).mul(0.5)).reduce((s, t) => s.add(t)).mul(0.5).back(); return [w.v - lr * w.g, b.v - lr * b.g]; },
    (q) => { const [B, lr] = ask(q), nB = after(q, 'batch to')[0]; return [lr / B, nB / B]; },
    (q) => { const x = after(q, 'input $(').slice(0, 2), e = after(q, 'y$ is')[0], lr = after(q, 'with rate')[0]; const step = (s) => { const w = [new V(0), new V(0)], b = new V(e); const err = w[0].mul(x[0]).add(w[1].mul(x[1])).add(b); err.pow(2).mul(0.5).back(); return sum(w.map((t, i) => -s * t.g * x[i])) + e - s * b.g; }; return [step(lr), least((s) => step(s) ** 2, 0, 1)]; },
  ],
  'noise-chooses-the-loss': [
    (q) => { const re = /normal/.test(q.ask) ? /\)\^2/ : /Laplace/.test(q.ask) ? /\|y_i/ : /Poisson/.test(q.ask) ? /hat y_i - y_i/ : /1-y_i/; return (o) => re.test(o); },
    (q) => { const [s, y, a, b] = ask(q), f = (m) => Math.exp(-((y - m) ** 2) / (2 * s * s)) / s; return [Math.log(f(a) / f(b)), f(a) / f(b)]; },
    (q) => { const y = ask(q).slice(0, 3), l = after(q, 'loss at $\\lambda =')[0], P = (t) => sum(y.map((k) => t - k * Math.log(t))), m = Math.round(least(P, 0.01, 30) * 1e4) / 1e4; return [m, P(l) - P(m)]; },
    (q) => { const [A, B] = nrows(q).map((w) => w.slice(1)), g = (v) => v.reduce((p, e) => p * Math.exp(-e * e / 50), 1), l = (v) => v.reduce((p, e) => p * Math.exp(-Math.abs(e) / 5), 1), a = g(A) > g(B) ? 'A' : 'B', b = l(A) > l(B) ? 'A' : 'B'; return a === b ? `${a} under both` : `${a} for normal noise, ${b} for Laplace noise`; },
  ],
  'epochs-and-batches': [
    (q) => { const [n, B, e] = ask(q), drop = /dropped/.test(q.ask); let left = n, k = 0, last = 0; while (left > 0) { if (left < B && drop) break; last = Math.min(B, left); left -= last; k++; } return [k * e, drop ? left : last]; },
    (q) => { const [k, B, s] = [after(q, 'read in')[0], after(q, 'batches of')[0], after(q, 'last batch of')[0]], L = after(q, 'losses are').slice(0, k + 1), all = L.flatMap((x, i) => range(i < k ? B : s, () => x)); return [sum(L) / L.length, sum(all) / all.length]; },
    (q) => { const [n, h, w, c] = ask(q), B = after(q, 'batch of')[0]; return [(n * h * w * c) / 1e9, (n * h * w * c * 32) / 8e9, (B * h * w * c * 32) / 8e6]; },
  ],
  'reading-learning-curves': [
    (q) => { const { tr, va } = q.data, end = 20; if (tr[end] > tr[0]) return (o) => /runs away/.test(o); if (tr[end] > 1) return (o) => /^Under/.test(o); if (va[end] - Math.min(...va) > 0.3 && va[end] - tr[end] > 0.5) return (o) => /^Over/.test(o); return (o) => /^Healthy/.test(o); },
    (q) => { const p = /two|for 2/.test(q.ask) ? 2 : 3, t = nrows(q), v = t.map((w) => w[2]); let stop = 7; outer: for (let i = p; i < 7; i++) { const before = Math.min(...v.slice(0, i - p + 1)); if (v.slice(i - p + 1, i + 1).every((x) => x >= before)) { stop = i + 1; break outer; } } const b = v.indexOf(Math.min(...v.slice(0, stop))); return [stop, b + 1, v[b] - t[b][1]]; },
    (q) => { const [n, f, v] = ask(q), m = after(q, 'would')[0]; return [f + (v - f) * Math.sqrt(n / m), f]; },
  ],
  'k-fold': [
    (q) => { const [n, k, a, b, e] = ask(q); return [(n * (k - 1)) / k, a * b * k, (a * b * k * e * (n * (k - 1)) / k) / 1000]; },
    (q) => { const m = nrows(q).map((w) => sum(w.slice(1)) / 4); return [m.indexOf(Math.min(...m)) + 1, Math.min(...m)]; },
  ],
  'weight-decay': [
    (q) => { const w = new V(ask(q)[0]), g = ask(q)[1], l = after(q, 'lambda =')[0], lr = after(q, 'rate is')[0]; w.mul(w).mul(l / 2).add(w.mul(g)).back(); return [1 - lr * l, w.v - lr * w.g]; },
    (q) => { const l = after(q, 'lambda =')[0], [a, b, c, d] = after(q, '(x, y) are'), f = (L) => least((w) => ((w * a - b) ** 2 + (w * c - d) ** 2 + L * w * w) / 2, -50, 50); return [f(l), f(0)]; },
    (q) => { const lr = after(q, 'rate is')[0], l = after(q, '$ is')[0], s = after(q, 'after ')[0]; let w = 1, k = 0; while (w > 0.5) { w *= 1 - lr * l; k++; } const exact = k - 1 + Math.log(0.5 / (w / (1 - lr * l))) / Math.log(1 - lr * l); return [Math.round(exact), Math.pow(1 - lr * l, s)]; },
    (q) => { const m = q.ask.match(/\(w ([+-]) ([\d.]+)\)/), a = (m[1] === '-' ? 1 : -1) * m[2], l = after(q, 'penalty $')[0]; return [least((w) => (w - a) ** 2 / 2 + l * Math.abs(w), -9, 9), least((w) => (w - a) ** 2 / 2 + l * w * w / 2, -9, 9)]; },
  ],
};
export const judge = [
  [/of a (\d+)-fold run trains on (\d+)\/(\d+)/, (m) => m[2] / m[3] === (m[1] - 1) / m[1]], [/Trying (\d+) settings with (\d+) folds takes (\d+)/, (m) => m[1] * m[2] === Number(m[3])], [/In \d+-fold validation.* (exactly once|\d+ times)/, (m) => m[1] === 'exactly once'], [/settings were compared.*from (rows not used|the best)/, (m) => m[1] === 'rows not used'],
];
export const claims = {
  'mean-best': () => { const x = [3, 7, -2, 9.5, 1]; return Math.abs(least((b) => sum(x.map((t) => (t - b) ** 2)), -50, 50) - sum(x) / 5) < 1e-4; },
  'gauss-square': () => { const y = [1, 4, 2.5], nll = (m) => -sum(y.map((t) => Math.log(Math.exp(-((t - m) ** 2) / 8) / (2 * Math.sqrt(2 * Math.PI))))); return Math.abs(least(nll, -5, 9) - 2.5) < 1e-4; },
  'ridge-map': () => { const t2 = 0.7, nll = (w) => (3 * w - 5) ** 2 / 2, a = least((w) => nll(w) - Math.log(Math.exp(-w * w / (2 * t2))), -5, 5), b = least((w) => nll(w) + w * w / t2 / 2, -5, 5); return Math.abs(a - b) < 1e-4; },
};
void slope;
