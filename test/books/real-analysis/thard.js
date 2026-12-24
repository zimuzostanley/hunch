// Second ways to the answers of the hard levels in hard-a.js, from the words of the question only.
import { area, assert, ev, grab, math, range, sum } from './kit.js';
const like = (x, y, e) => { assert.ok(Math.abs(x - y) <= e * Math.max(1, Math.abs(x), Math.abs(y)), `${x} against ${y}`); return true; }, rel = (x, y, e, floor = 1e-3) => { assert.ok(Math.abs(x - y) <= e * Math.max(floor, Math.abs(y)), `${x} against ${y}`); return true; };
const code = (q, ok) => Number(q.show.table.rows.filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0), F = (q, i) => q.fields[i].answer;

/** Runs the recursion for a long time. With y = 1/x^p and L, the steps of y - n/L are about -M/L^3 times x^p. */
export const secondTerm = (q) => {
  const [f] = grab(q.ask, /x_\{n \+ 1\} = (.*?)\$\. Then/), [s] = grab(q.ask, /x_1 = \\frac\{1\}\{(\d+)\}/), p = /Then \$nx_n\^2/.test(q.ask) ? 2 : 1, g = f.replaceAll('x_n', 'x'), N = 8000, y = [], L = F(q, 0); let x = 1 / s; const v = { x };
  for (let n = 1; n <= 2 * N; n++) { y[n] = x ** -p; v.x = x; x = ev(g, v); }
  like(L, N / (y[2 * N] - y[N]), 5e-3); let top = 0; for (let n = N; n < 2 * N; n++) top += 1 / y[n]; return rel((-(y[2 * N] - y[N] - N / L) / top) * L ** 3, F(q, 1), 0.02, 0.005);
};
/** Sizes of far blocks: the sum over floor(n^(1/m)) = k is an integral. */
export const blockSigns = (q) => code(q, (t) => {
  const s = math(t)[0], lg = / ?\\log n\}\$$/.test(t), low = grab(s, /\}\{(n.*)\}$/)[0], pw = low.match(/^n\^\{(\\frac\{\d+\}\{\d+\}|[\d.]+)\}/), p = pw ? ev(pw[1]) : 1, fl = grab(s, /\\lfloor ?(.*?)\\rfloor/)[0];
  if (fl.startsWith('n/')) return p > 0;
  const ends = fl.startsWith('\\log') ? (k) => { const b = +grab(fl, /_\{(\d+)\}/)[0]; return [k * Math.log(b), (k + 1) * Math.log(b)]; } : (k) => { const m = +(fl.match(/\[(\d)\]/)?.[1] ?? 2); return [m * Math.log(k), m * Math.log(k + 1)]; };
  const size = (k) => { const [a, b] = ends(k); return area((u) => Math.exp(u * (1 - p)) / (lg ? u : 1), a, b, 60); }, [k1, k2] = fl.startsWith('\\log') ? [40, 80] : [1e4, 1e6]; return size(k2) < 0.95 * size(k1);
});
export const madeToMeasure = (q) => {
  const [b, k, L, c] = grab(q.ask, /C\[0, (\d+)\].*?Ty\(t\) = -?\d+ \+ (\d*)\\int.*?For \$L = (\d+)\$.*q \\le ([\d.]+)\$/).map((x) => Number(x || 1));
  const size = (l) => Math.max(...range(40, (i) => { const t = (b * (i + 1)) / 40; return k * area((s) => Math.exp(l * (s - t)), Math.max(0, t - 25 / l), t, 2000); })); let n = 1; while (size(n) > c) n++; return [size(L), n];
};
/** Countable dense pieces decide: such a set is a union of closed sets only, its complement an intersection of open sets only. */
export const exactlyThere = (q) => { const off = /that is discontinuous/.test(q.ask); return code(q, (t) => { const thick = /^all irrational|^the irrational|and all irrational|that are not/.test(t), thin = !thick && /rational|\^n\}|sqrt|polynomials/.test(t); return off ? !thick : !thin; }); };
export const thinSums = (q) => {
  const ends = (b, d) => { let v = [0]; for (let i = 0, h = 1; i < d; i++, h *= b) v = v.flatMap((u) => [u, u + h * (1 - b)]); return v; }, whole = (s, len) => { s.sort((x, y) => x - y); return s.every((x, i) => !i || x - s[i - 1] <= len + 1e-9); };
  const B = [...q.ask.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => m[1] / m[2]);
  if (q.kind === 'num') { const full = (m) => { let s = [0]; for (let i = 0, h = 1; i < 2; i++, h *= B[0]) s = s.flatMap((u) => range(m + 1, (j) => u + j * h * (1 - B[0]))); return whole(s, m * B[0] ** 2); }; let m = 1; while (!full(m)) m++; return m; }
  const [b, c] = B, full = (t) => { const D = ends(c, 5); return whole(ends(b, 5).flatMap((x) => D.map((y) => x + t * y)), b ** 5 + t * c ** 5); }, [u, v] = [F(q, 0), F(q, 1)];
  return full(u + 1e-6) && full(v - 1e-6) && full(Math.sqrt(u * v)) && !full(u * 0.97) && !full(v * 1.03);
};
/** The bounds hold for no smaller number: functions that reach them. And no step h gives a better one. */
export const slopeInside = (q) => {
  const [L, A, M] = grab(q.ask, /\[0, ([\d.]+)\]\$ with \$\|f\| \\le (\d+)\$ and \$\|f''\| \\le (\d+)\$/).map(Number), hs = range(4000, (i) => (L * (i + 1)) / 4000), e = Math.min(...hs.map((h) => (2 * A + (M * h * h) / 2) / h)), m = Math.min(...hs.filter((h) => h <= L / 2 + 1e-9).map((h) => (2 * A + M * h * h) / (2 * h)));
  for (const x of hs) { assert.ok(Math.abs(-A + F(q, 0) * x - (M * x * x) / 2) <= A * (1 + 1e-6) + 0.002 * L); if (x <= L / 2) assert.ok(Math.abs(F(q, 1) * x - (M * x * x) / 2) <= A * (1 + 1e-6) + 0.002 * L); }
  let len = 0, last = Infinity; for (let h = 0.0005; ; h += 0.0005) { const y = A / h + (M * h) / 2; if (y > last) { len = 2 * (h - 0.0005); break; } last = y; } like(F(q, 2), len, 2e-3); return [e, m, F(q, 2)];
};
/** The integral from s to R on a logarithmic scale. Where f swings, the far part is a short integral of f(t)/t. */
export const scales = (q) => {
  const [f, a, b] = grab(q.ask, /f\(x\) = (.*?)\$\. Find .*?\{f\((\d*)x\) - f\((\d*)x\)\}/), A = +(a || 1), B = +(b || 1), g = (x) => ev(f, { x }), swing = /cos|sin/.test(f), part = (T) => area((u) => g(T * Math.exp(u)), Math.log(A), Math.log(B), 8000);
  return rel(part(1e-9) - part(swing ? 60 * Math.PI : 1e7), q.answer, swing ? 0.03 : 2e-3, 0.5);
};
export const fastWave = (q) => {
  const [b, body] = grab(q.ask, /\\int_0\^\{?(\d+)\}?(.*?)\\,dx/), g = body.replaceAll('\\{nx\\}', '(u)').replace(/\\(sin|cos)(\^2)? ?nx/g, '\\$1$2(w)'), I = (n) => { const M = 12000; let s = 0; for (let i = 0; i < M; i++) { const x = (b * (i + 0.5)) / M; s += ev(g, { x, w: n * x, u: n * x - Math.floor(n * x) }); } return (s * b) / M; };
  return rel((I(50) + I(57) + I(64) + I(71)) / 4, q.answer, 0.04, 0.2);
};
export const onlyOneOverN = (q) => {
  const [f, p, d] = grab(q.ask, /f\(x\) = (.*?)\$, and .*x = \\frac\{?(\d)\}?\{?(\d)\}?/), t = p / d, g = (x) => ev(f, { x }), at = (n) => { let w = n * Math.log(1 - t), s = 0; for (let k = 0; k <= n; k++) { s += g(k / n) * Math.exp(w); w += Math.log((n - k) / (k + 1)) + Math.log(t / (1 - t)); } return n * (s - g(t)); };
  return rel(2 * at(800) - at(400), q.answer, 5e-3, 0.05);
};
export const wideGaps = (q) => {
  const [e, body] = grab(q.ask, /\(1 - x\)(\^\{?.*?\}?)?\\sum_\{n = 1\}\^\\infty ?(.*?)\$ as/), [w, k, m] = grab(body, /^(.*?)x\^\{(\d*)n\^\{(\d)\}\}$/), c = +(w.match(/^\d+/)?.[0] ?? 1), j = /n/.test(w) ? +(w.match(/n\^\{(\d)\}/)?.[1] ?? 1) : 0, h = 1e-6, x = Math.log1p(-h), K = +(k || 1); let s = 0;
  for (let n = 1; ; n++) { const z = K * n ** m * x; if (z < -45) break; s += n ** j * Math.exp(z); } const pw = e ? e.replace(/[\^{}]/g, '').split('/').map(Number) : [1]; return rel(c * h ** (pw[0] / (pw[1] ?? 1)) * s, q.answer, m > 2 ? 0.08 : 0.01, 0.01);
};
export const broughtBack = (q) => { const [body] = grab(q.ask, /\\infty\\frac\{(.*)\}\{n\^2\}\$ to/), N = 60000, c = +(body.match(/^\d+/)?.[0] ?? 1), mean = /cos/.test(body) ? 1 : /\^2/.test(body) ? 0.5 : 0, g = body.replace(/\\sin\^2\((.*?)\)/, '\\sin($1)\\sin($1)'), v = { n: 0 }; return like(sum(N, (n) => { v.n = n; return ev(g, v) / (n * n); }) + (c * mean) / (N + 0.5), q.answer, 2e-5); };
