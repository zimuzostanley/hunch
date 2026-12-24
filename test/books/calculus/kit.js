// Tools for checking the calculus book a second way: a TeX reader, truncated power series, quadrature, ODE stepping
// and searches. The run-*.js files beside this one each check a block of chapters; ../calculus.test.js runs them side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../../site/books/calculus.js';
import { seeded } from '../../../site/books/kit.js';
export { assert, book, seeded };
// ---------- Reading TeX into a tree
export const FN = ['arcsin', 'arccos', 'arctan', 'sin', 'cos', 'tan', 'ln'];
export const trees = new Map();
/** Parses a TeX expression. Juxtaposed factors after a function name are its argument, up to a thin space or another function. */
export const parse = (tex) => {
  if (trees.has(tex)) return trees.get(tex);
  const s = tex.replace(/\\left|\\right/g, '').replace(/\\times|\\cdot/g, '*').replace(/\\,/g, ';').replace(/\\ /g, ' ').replace(/\\tfrac/g, '\\frac').replace(/\\[{}]/g, ''); let i = 0, bars = false;
  const skip = () => { while (s[i] === ' ') i++; }, eat = (c) => { skip(); assert.equal(s[i], c, `wanted ${c} at ${i} in "${s}"`); i++; };
  const inside = (close) => { const b = bars; bars = close === '|'; const v = sum(); eat(close); bars = b; return v; };
  const sum = () => { let v = term(); for (skip(); s[i] === '+' || s[i] === '-'; skip()) { const op = s[i++], w = term(); v = ['+', v, op === '+' ? w : ['*', ['n', -1], w]]; } return v; };
  const ends = () => i >= s.length || '+-)}],&='.includes(s[i]) || (bars && s[i] === '|');
  const term = () => { while (s[i] === ' ' || s[i] === ';') i++; if (s[i] === '-') { i++; return ['*', ['n', -1], term()]; } if (s[i] === '+') i++; let v = factor(); for (;;) { while (s[i] === ' ' || s[i] === ';') i++; if (ends()) return v; const op = s[i] === '*' || s[i] === '/' ? s[i++] : '*'; skip(); if (s[i] === '-') { i++; v = [op, v, ['*', ['n', -1], factor()]]; } else v = [op, v, factor()]; } };
  const token = () => { skip(); if (s[i] === '{') { i++; return inside('}'); } if (s[i] === '\\') return atom(); return /\d/.test(s[i]) ? ['n', Number(s[i++])] : ['v', s[i++]]; };
  const factor = () => { let v = atom(); for (;;) { if (s[i] === '^') { i++; v = ['^', v, token()]; } else if (s[i] === '!') { i++; v = ['!', v]; } else return v; } };
  const argument = () => { skip(); if (s[i] === '(') return factor(); let v = factor(); while (!ends() && s[i] !== ';' && s[i] !== ' ' && s[i] !== '(' && s[i] !== '*' && s[i] !== '/' && !FN.some((f) => s.startsWith(`\\${f}`, i))) v = ['*', v, factor()]; return v; };
  const atom = () => {
    skip(); if (s[i] === '(') { i++; return inside(')'); } if (s[i] === '[') { i++; return inside(']'); } if (s[i] === '{') { i++; return inside('}'); } if (s[i] === '|') { i++; return ['abs', inside('|')]; }
    const num = s.slice(i).match(/^\d+(\.\d+)?|^\.\d+/); if (num) { i += num[0].length; return ['n', Number(num[0])]; }
    if (s.startsWith('\\frac', i)) { i += 5; const a = token(); return ['/', a, token()]; }
    if (s.startsWith('\\sqrt', i)) { i += 5; let k = 2; if (s[i] === '[') { k = Number(s[i + 1]); i += 3; } return ['^', token(), ['/', ['n', 1], ['n', k]]]; }
    if (s.startsWith('\\log_', i)) { i += 5; const b = token(); return ['/', ['f', 'ln', argument()], ['f', 'ln', b]]; }
    for (const f of FN) if (s.startsWith(`\\${f}`, i)) { i += f.length + 1; let p = null; if (s[i] === '^') { i++; p = token(); } const v = ['f', f, argument()]; return p ? ['^', v, p] : v; }
    const m = s.slice(i).match(/^(\\[a-z]+|[A-Za-z])((?:_(?:\{[^}]*\}|\w))?'*)/); assert.ok(m, `cannot read "${s}" at ${i}`); i += m[0].length; const name = m[0].replace(/[{}]/g, '');
    if (/^[fgHsFG]'*$/.test(name) && s[i] === '(') { i++; return ['call', name, inside(')')]; }
    return ['v', name];
  };
  let v = sum(); skip(); while (s[i] === ';') i++; assert.equal(i, s.length, `left over in "${s}" at ${i}`); trees.set(tex, v); return v;
};
export const known = { e: Math.E, '\\pi': Math.PI, '\\infty': Infinity };
export const factorial = (n) => { let p = 1; for (let k = 2; k <= n; k++) p *= k; return p; };
export const run = ([op, a, b], env) => {
  switch (op) {
    case 'n': return a;
    case 'v': { const x = env[a] ?? known[a]; assert.ok(x !== undefined, `no value for ${a}`); return x; }
    case '+': return run(a, env) + run(b, env);
    case '*': return run(a, env) * run(b, env);
    case '/': return run(a, env) / run(b, env);
    case '^': return run(a, env) ** run(b, env);
    case '!': return factorial(run(a, env));
    case 'abs': return Math.abs(run(a, env));
    case 'call': return env[a](run(b, env));
    default: { const x = run(b, env); return a === 'ln' ? Math.log(x) : Math[a.replace('arc', 'a')](x); }
  }
};
export const val = (tex, env = {}) => run(parse(tex), env);
export const fun = (tex, v = 'x', env = {}) => { const t = parse(tex), e = { ...env }; return (x) => { e[v] = x; return run(t, e); }; };

// ---------- Truncated power series t^v (c0 + c1 t + ...), for exact limits and high derivatives
export const N = 24, ser = (c, v = 0) => { c = [...c]; while (c.length < N) c.push(0); let k = 0; while (k < N && !c[k]) k++; return k === N ? { v: 0, c: Array(N).fill(0), zero: true } : { v: v + k, c: [...c.slice(k), ...Array(k).fill(0)] }; };
export const con = (x) => ser([x]);
/** Adds a list of numbers, giving exactly 0 when they cancel to rounding error, so that leading terms are found correctly. */
export const tidy = (list) => { let s = 0, m = 0; for (const x of list) { s += x; m += Math.abs(x); } return Math.abs(s) <= 1e-12 * m ? 0 : s; };
export const S = {
  add: (a, b) => { if (a.zero) return b; if (b.zero) return a; const v = Math.min(a.v, b.v); return ser(Array.from({ length: N }, (_, i) => tidy([a.c[i + v - a.v] ?? 0, b.c[i + v - b.v] ?? 0])), v); },
  mul: (a, b) => (a.zero || b.zero ? con(0) : ser(a.c.map((_, n) => tidy(a.c.slice(0, n + 1).map((x, k) => x * b.c[n - k]))), a.v + b.v)),
  div: (a, b) => { assert.ok(!b.zero, 'division by 0'); if (a.zero) return a; const q = []; for (let n = 0; n < N; n++) q.push(tidy([a.c[n], ...q.map((x, j) => -b.c[n - j] * x)]) / b.c[0]); return ser(q, a.v - b.v); },
  flat: (a) => { assert.ok(a.zero || a.v >= 0, 'a pole inside a function'); return Array.from({ length: N }, (_, i) => (a.zero ? 0 : a.c[i - a.v] ?? 0)); },
  /** The series whose value at 0 is y0 and whose slope is s' times w(y so far). */
  exp: (a) => { const s = S.flat(a), e = [Math.exp(s[0])]; for (let n = 1; n < N; n++) { let t = 0; for (let k = 1; k <= n; k++) t += k * s[k] * e[n - k]; e.push(t / n); } return ser(e); },
  slope: (a) => ser(S.flat(a).map((x, i, c) => (i + 1) * (c[i + 1] ?? 0))), sum: (a, y0) => { const c = S.flat(a); return ser([y0, ...c.slice(0, -1).map((x, i) => x / (i + 1))]); },
  ln: (a) => { assert.ok(a.v === 0 && a.c[0] > 0, 'ln at 0'); return S.sum(S.div(S.slope(a), a), Math.log(a.c[0])); },
  trig: (a) => { const s = S.flat(a), p = [Math.sin(s[0])], q = [Math.cos(s[0])]; for (let n = 1; n < N; n++) { let x = 0, y = 0; for (let k = 1; k <= n; k++) { x += k * s[k] * q[n - k]; y -= k * s[k] * p[n - k]; } p.push(x / n); q.push(y / n); } return [ser(p), ser(q)]; },
  pow: (a, r) => { if (Number.isInteger(r)) { let p = con(1); for (let k = 0; k < Math.abs(r); k++) p = S.mul(p, a); return r < 0 ? S.div(con(1), p) : p; } if (a.zero) return a; if (a.c[0] < 0 && Math.round(1 / r) % 2) return S.mul(con(-1), S.pow(S.mul(con(-1), a), r)); const v = a.v * r; assert.ok(Math.abs(v - Math.round(v)) < 1e-9 && a.c[0] > 0, 'fractional power'); return S.mul(ser([1], Math.round(v)), S.exp(S.mul(con(r), S.ln({ v: 0, c: a.c })))); },
};
export const series = ([op, a, b], env) => {
  const at = (t) => series(t, env);
  switch (op) {
    case 'n': return con(a);
    case 'v': { const x = env[a] ?? known[a]; assert.ok(x !== undefined, `no value for ${a}`); return typeof x === 'number' ? con(x) : x; }
    case '+': return S.add(at(a), at(b));
    case '*': return S.mul(at(a), at(b));
    case '/': return S.div(at(a), at(b));
    case 'abs': { const s = at(a); return s.c[0] < 0 ? S.mul(con(-1), s) : s; }
    case '^': { const p = at(b), s = at(a); return p.zero ? con(1) : p.v === 0 && p.c.slice(1).every((x) => !x) ? S.pow(s, p.c[0]) : S.exp(S.mul(p, S.ln(s))); }
    case 'f': { const s = at(b); if (a === 'ln') return S.ln(s); if (a === 'sin') return S.trig(s)[0]; if (a === 'cos') return S.trig(s)[1]; if (a === 'tan') return S.div(...S.trig(s)); const c = S.flat(s)[0], sq = S.mul(s, s), d = a === 'arctan' ? S.div(con(1), S.add(con(1), sq)) : S.pow(S.add(con(1), S.mul(con(-1), sq)), -0.5); return S.sum(S.mul(S.slope(s), S.mul(con(a === 'arccos' ? -1 : 1), d)), Math[a.replace('arc', 'a')](c)); }
    default: throw new Error(`no series for ${op}`);
  }
};
/** Taylor coefficients of a TeX expression about x = a. With dir = -1 the variable is a - t. */
export const coefs = (tex, a = 0, env = {}, v = 'x', dir = 1) => S.flat(series(parse(tex), { ...env, [v]: ser([a, dir]) }));
export const jet = (tex, a, env = {}, v = 'x') => coefs(tex, a, env, v).map((c, k) => c * factorial(k));
export const d1 = (tex, a, env, v) => jet(tex, a, env, v)[1];
/** The limit as x tends to a (which may be infinite) from the side dir. */
export const lim = (tex, a = 0, env = {}, dir = 1) => { const x = Number.isFinite(a) ? ser([a, dir]) : ser([Math.sign(a)], -1), s = series(parse(tex), { ...env, x }); assert.ok(s.zero || s.v >= 0, `${tex} is unbounded`); return s.zero || s.v ? 0 : s.c[0]; };

// ---------- Numerical tools
/** Double-exponential quadrature: copes with end singularities and infinite ranges. */
export const quad = (f, a, b, h = 1 / 24) => {
  if (a > b) return -quad(f, b, a, h); if (a === b) return 0; let s = 0; const put = (x, w) => { const y = f(x) * w; if (Number.isFinite(y)) s += y; }, P = Math.PI / 2;
  if (b === Infinity) { for (let t = -4.6; t <= 4.6; t += h) { const u = Math.exp(P * Math.sinh(t)); put(a + u, u * P * Math.cosh(t)); } return s * h; }
  for (let k = 0; k * h < 4.4; k++) { const t = -k * h, u = 1 / (1 + Math.exp(-2 * P * Math.sinh(t))), w = 2 * P * Math.cosh(t) * u * (1 - u) * (b - a) * (k ? 1 : 0.5); put(a + (b - a) * u, w); put(b - (b - a) * u, w); } return s * h;
};
export const G = [[0.1834346424956498, 0.362683783378362], [0.525532409916329, 0.3137066458778873], [0.7966664774136267, 0.2223810344533745], [0.9602898564975363, 0.1012285362903763]];
/** Gauss-Legendre quadrature with 8 points in each of n panels, for smooth functions. */
export const gl = (f, a, b, n = 3) => { const w = (b - a) / n; let s = 0; for (let k = 0; k < n; k++) for (const [x, c] of G) { const m = a + w * (k + 0.5); s += c * (f(m + (x * w) / 2) + f(m - (x * w) / 2)); } return (s * w) / 2; };
/** The integral of a function with corners, by trapeziums on a fine grid. */
export const rough = (f, a, b, n = 40000) => { const h = (b - a) / n; let s = (f(a) + f(b)) / 2; for (let i = 1; i < n; i++) s += f(a + i * h); return s * h; };
export const diff = (f, x, h = 1e-3) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
export const rk4 = (F, y, a, b, n = 2000, seen) => { const h = (b - a) / n, go = (y, k, c) => y.map((v, i) => v + c * k[i]); for (let i = 0; i < n; i++) { const t = a + i * h, p = F(t, y), q = F(t + h / 2, go(y, p, h / 2)), r = F(t + h / 2, go(y, q, h / 2)), s = F(t + h, go(y, r, h)); y = y.map((v, j) => v + (h / 6) * (p[j] + 2 * q[j] + 2 * r[j] + s[j])); seen?.(t + h, y); } return y; };
export const golden = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 90; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) < f(d)) b = d; else a = c; } return (a + b) / 2; };
/** Where f is least on [a, b]: a grid, then golden section around its best point. */
export const least = (f, a, b, n = 4000) => { let best = a, low = Infinity; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = f(x); if (y < low) { low = y; best = x; } } const h = (b - a) / n, x = golden(f, Math.max(a, best - h), Math.min(b, best + h)); return f(x) < low ? x : best; };
export const most = (f, a, b, n) => least((x) => -f(x), a, b, n), top = (f, a, b, n) => f(most(f, a, b, n));
/** Every zero of f on [a, b), including those where it only touches the axis. */
export const zeros = (f, a, b, n = 8000) => { const h = (b - a) / n, g = (x) => Math.abs(f(x)), out = []; let p = g(a - h), q = g(a); for (let i = 0; i <= n; i++) { const x = a + i * h, r = g(x + h); if (q <= p && q <= r) { const z = golden(g, x - h, x + h); if (g(z) < 1e-8 && z > a - 1e-6 && z < b - 1e-6 && !out.some((y) => Math.abs(y - z) < 1e-5)) out.push(z); } p = q; q = r; } return out; };
export const cross0 = (f, a, b, n = 4000) => { const out = []; for (let i = 0; i < n; i++) { let lo = a + ((b - a) * i) / n, hi = a + ((b - a) * (i + 1)) / n; const s = Math.sign(f(lo)); if (s === 0) { out.push(lo); continue; } if (s === Math.sign(f(hi)) || f(hi) === 0) continue; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } out.push(lo); } return out; };
/** Limit of g(n) when its error is a power series in 1/n. */
export const settle = (g, n) => { let t = [1, 2, 4, 8].map((k) => g(n * k)); for (let p = 2; t.length > 1; p *= 2) t = t.slice(1).map((x, i) => (p * x - t[i]) / (p - 1)); return t[0]; };
/** The logarithm of a positive expression, without overflow. */
export const lnv = (t, env) => { const [op, a, b] = t; switch (op) { case '*': return lnv(a, env) + lnv(b, env); case '/': return lnv(a, env) - lnv(b, env); case '^': return run(b, env) * lnv(a, env); case '!': { let s = 0; for (let k = 2, n = run(a, env); k <= n; k++) s += Math.log(k); return s; } default: return Math.log(Math.abs(run(t, env))); } };
/** Complex roots of a polynomial given by TeX, by Durand and Kerner's method. */
export const cpoles = (tex) => { const c = coefs(tex); while (Math.abs(c.at(-1)) < 1e-9) c.pop(); const n = c.length - 1, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }; const R = 1 + Math.max(...c.slice(0, n).map((x, i) => Math.abs(x / c[n]) ** (1 / (n - i)))); let z = Array.from({ length: n }, (_, k) => [R * Math.cos(2 * k + 0.4), R * Math.sin(2 * k + 0.4)]); for (let i = 0; i < 500; i++) z = z.map((p, k) => { let v = [0, 0]; for (let j = n; j >= 0; j--) { v = mul(v, p); v[0] += c[j] / c[n]; } let d = [1, 0]; z.forEach((q, j) => { if (j !== k) d = mul(d, [p[0] - q[0], p[1] - q[1]]); }); const w = div(v, d); return [p[0] - w[0], p[1] - w[1]]; }); return z; };
export const near = (a, b, tol = 1e-6) => Number.isFinite(a - b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

// ---------- Reading the question
export const get = (s, re) => { const m = s.match(re); assert.ok(m, `${re} is not in "${s}"`); return m.slice(1); };
export const nums = (q, re) => get(q.ask ?? q, re).map((x) => (x === undefined ? undefined : val(x)));
export const maths = (s) => s.split('$').filter((_, i) => i % 2);
export const body = (q, name = 'f(x)') => { const s = q.ask, at = s.indexOf(`${name} = `); assert.ok(at >= 0, `${name} in "${s}"`); return s.slice(at + name.length + 3).split('$')[0]; };
export const after = (q, w) => { const s = q.ask ?? q, at = s.indexOf(w); assert.ok(at >= 0, `"${w}" in "${s}"`); return Number(s.slice(at + w.length).match(/-?\d+(\.\d+)?/)[0]); };
/** The answer as a list, with a numerator and denominator turned into one number. */
export const given = (q) => { if (!q.fields) return [q.answer]; const v = q.fields.map((f) => f.answer); if (q.fields[0].label !== 'Numerator') return v; const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); assert.equal(v.length, 2); assert.ok(v.every(Number.isInteger) && v[1] > 1 && g(...v) === 1 && v.every((x) => Math.abs(x) < 1e12), `not in lowest terms: ${v} for ${q.ask}`); return [v[0] / v[1]]; };
export const envOf = (q) => Object.fromEntries((q.fields ?? []).map((f) => [f.label.replace(/\$/g, ''), f.answer]));
/** Reads \int_a^b, giving its limits and whatever follows. */
export const bounds = (s) => { let i = s.indexOf('\\int_') + 5; assert.ok(i > 4, s); const tok = () => { if (s.startsWith('\\infty', i)) { i += 6; return '\\infty'; } if (s[i] !== '{') return s[i++]; let d = 0; const j = i; do { if (s[i] === '{') d++; if (s[i] === '}') d--; i++; } while (d); return s.slice(j + 1, i - 1); }; const a = tok(); assert.equal(s[i++], '^', s); const b = tok(); return [a, b, s.slice(i)]; };
export const integralIn = (s) => { let [a, b, t] = bounds(s); const m = t.match(/\\,d(\\theta|[a-z])/), v = m[1]; const f = /^\s*\\frac\{[^}]*\\,d\\theta\}/.test(t) ? t.split(' =')[0].replace('\\,d\\theta', '') : t.slice(0, m.index); return { a: val(a), b: val(b), f: f.trim(), v, rest: /\\theta/.test(v) ? t.slice(t.indexOf(' =') + 1) : t.slice(m.index + m[0].length) }; };
/** Compares the integral shown with what the question says it equals, such as K\pi or 1 + \ln R. */
export const integral = (Q = quad) => (q, a) => { const m = maths(q.ask).find((s) => s.includes('\\int_')), { a: lo, b: hi, f, v, rest } = integralIn(m), I = Q(fun(f, v), lo, hi), r = rest.trim().replace(/^= /, ''); if (!r) return I; const L = r.replace(/\\[a-z]+/g, '').match(/[A-Z]/g); return near(val(r, q.fields && a.length > 1 ? envOf(q) : { [L[0]]: a[0] }), I, 1e-7); };
/** A curve drawn as a list of points. */
export const line = (pts) => (x) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [p, r] = pts[i - 1], [s, t] = pts[i]; return r + ((t - r) * (x - p)) / (s - p); };
export const pieces = (q) => { const m = q.ask.match(/\\begin\{cases\} (.*?) \\end\{cases\}/)[1].split(' \\\\ ').map((w) => w.split(' & ')[0]), at = [...new Set([...q.ask.matchAll(/(?:\\le|\\ge|<|>) (-?\d+)/g), ...q.ask.matchAll(/& (-?\d+) </g)].map((x) => Number(x[1])))].sort((a, b) => a - b); return { m, at }; };
/** The furthest you can go from a, both ways, before |f - L| reaches eps. */
export const reach = (f, a, L, eps) => { const bad = (d) => !(Math.abs(f(a - d) - L) < eps && Math.abs(f(a + d) - L) < eps); let lo = 0, hi = 0; while (!bad(hi) && hi < 100) { lo = hi; hi += 0.002; } for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bad(m)) hi = m; else lo = m; } return hi; };
/** y' or y'' from an equation linear in it. */
export const solveFor = (eq, name) => { const [l, r] = eq.split(' = ').map(parse); return (env) => { const g = (z) => { const e = { ...env, [name]: z }; return run(l, e) - run(r, e); }, c = g(0); return -c / (g(1) - c); }; };
/** Does the solution given satisfy the equation, in x or t, with y or x as the unknown? */
export const satisfies = (eq, sol, env, u = 'y', v = 'x') => { const [l, r] = eq.split(' = '); return [0.13, 0.4, 0.71, 1.1].every((s) => { const [y, y1, y2] = jet(sol, s, env, v), e = { ...env, [v]: s, [u]: y, [`${u}'`]: y1, [`${u}''`]: y2 }, a = val(l, e), b = val(r, e); return Math.abs(a - b) < 1e-7 * (1 + Math.abs(y) + Math.abs(y1) + Math.abs(y2)); }); };
export const starts = (q, sol, env, u = 'y', v = 'x') => { const j = jet(sol, 0, env, v); return near(j[0], nums(q, new RegExp(`${u}\\(0\\) = (-?[\\d.]+)`))[0]) && near(j[1], nums(q, new RegExp(`${u}'\\(0\\) = (-?[\\d.]+)`))[0]); };
export const eqn = (q) => maths(q.ask).find((s) => s.includes("'") && s.includes(' = ')).trim();
/** e^(y^2) is too large to integrate well. As a term of its own in Q it is a function of y alone, so round a closed curve it gives 0, and so does e^(-y^2). It is swapped only when it stands like that. */
const tame = (s) => { if (s.includes('e^{y^2}')) assert.match(s, /(^|[(+\- ])\d*e\^\{y\^2\}($|[)+\-, ])/, `e^{y^2} is not a term of its own in ${s}`); return s.replace(/e\^\{y\^2\}/g, 'e^{-y^2}'); };
export const field = (q) => tame(maths(q.ask).find((s) => s.startsWith('\\mathbf F')).replace(/^\\mathbf F = /, ''));
/** The parts of a vector (p,\ q,\ ...), with any factor in front. */
export const parts = (s) => { const at = s.startsWith('\\frac') ? s.indexOf('}(') + 1 : 0, k = at ? `${s.slice(0, at)}\\,` : ''; return s.slice(at).replace(/^\(|\)$/g, '').split(',\\ ').map((p) => `${k}(${p})`); };
export const work = (P, Q, path, a, b, n, env = {}) => { const [p, r] = [P, Q].map(parse), at = (t) => { const [x, y] = path(t), dx = diff((s) => path(s)[0], t), dy = diff((s) => path(s)[1], t), e = { ...env, x, y }; return run(p, e) * dx + run(r, e) * dy; }; return gl(at, a, b, n); };
/** Outward flux through a patch r(s, t), whose normal points along rs x rt. */
export const flux = (F, r, [a, b], [c, d], n = 6) => { const T = F.map(parse); return gl((s) => gl((t) => { const [x, y, z] = r(s, t), h = 1e-3, sub = (p, q) => p.map((v, i) => (v - q[i]) / (2 * h)), u = sub(r(s + h, t), r(s - h, t)), w = sub(r(s, t + h), r(s, t - h)), e = { x, y, z }; return run(T[0], e) * (u[1] * w[2] - u[2] * w[1]) + run(T[1], e) * (u[2] * w[0] - u[0] * w[2]) + run(T[2], e) * (u[0] * w[1] - u[1] * w[0]); }, c, d, n), a, b, n); };
export const turns = (q) => (/clockwise/.test(q.ask) && !/anticlockwise/.test(q.ask) ? -1 : 1);
export const matrixOf = (q, env = {}) => q.ask.match(/\\begin\{pmatrix\} (.*?) \\end/)[1].split(' \\\\ ').map((w) => w.split(' & ').map((x) => val(x, env)));
export const stable = ([[a, b], [c, d]]) => { const T = a + d, D = a * d - b * c, k = T * T - 4 * D; return (k < 0 ? T : T + Math.sqrt(k)) < -1e-9; };
export const steps = (q) => q.show.table.rows, plot = (q) => q.show.plot;

// ---------- One check per rung: each gives the right answer or answers, or true or false. a is the given answer as a list.
export const linear = (q) => { const [head, rows] = [q.show.table.head, steps(q)], col = (n) => head.indexOf(`$${n}(x)$`), row = (u) => rows.reduce((p, w) => (Math.abs(w[0] - u) < Math.abs(p[0] - u) ? w : p)); return Object.fromEntries(['f', 'g'].map((n) => [n, (u) => { const w = row(u); return w[col(n)] + w[col(`${n}'`)] * (u - w[0]); }])); };
export const crossings = (q, c = () => 0) => { const g = steps(q).map(([x, y]) => y - c(x)); return g.reduce((n, v, i) => n + (v === 0 ? 1 : i && v * g[i - 1] < 0 ? 1 : 0), 0); };
export const tankOrMetal = { cone: (r, h) => (r * r * h) / 3, cylinder: (r, h) => r * r * h };
/** How fast ln f(x) grows, as weights of x ln x, x, sqrt x, (ln x)^2, ln x and ln ln x. */
export const growth = (t) => { const [op, a, b] = t, z = [0, 0, 0, 0, 0, 0], one = (i, c = 1) => z.map((_, k) => (k === i ? c : 0)), isX = (p) => p[0] === 'v' && p[1] === 'x', c = () => run(b, {}); if (op === '*') { const [p, q] = [growth(a), growth(b)]; return p.map((v, i) => v + q[i]); } if (isX(t)) return one(4); if (op === 'f') return one(5); if (op === '!') return [1, -1, 0, 0, 0, 0]; assert.equal(op, '^'); if (isX(a)) return isX(b) ? one(0) : b[0] === 'f' ? one(3) : one(4, c()); if (a[0] === 'f') return one(5, c()); const base = Math.log(run(a, {})); return isX(b) ? one(1, base) : one(2, base * run(b, { x: 1 })); };
export const lex = (a, b) => { const i = a.findIndex((x, k) => Math.abs(x - b[k]) > 1e-12); return i < 0 ? 0 : a[i] - b[i]; };
/** Does the sum of t(n) converge? From the ratio of far terms, the sign pattern and the power of n they behave like. */
export const converges = (tex, x) => {
  const t = parse(tex), L = (n) => lnv(t, { n, x }), sg = (n) => Math.sign(run(t, { n, x })), ratio = L(3001) - L(3000);
  if (Math.abs(ratio) > 0.01) return ratio < 0; const p = -(L(4e9) - L(1e9)) / Math.log(4);
  if (sg(5) !== sg(6)) return p > 1e-3; if (Math.abs(p - 1) > 0.09) return p > 1; const n = 1e9, k = (Math.log(n) + L(n)) / -Math.log(Math.log(n)); return k > 1.001 && Math.abs(p - 1) > 1e-4; // like 1/(n (ln n)^k)
};
/** The distance from the centre at which the ratio of terms tends to 1. */
export const radius = (tex, c) => { const t = parse(tex), L = (d) => settle((n) => lnv(t, { n: n + 1, x: c + d }) - lnv(t, { n, x: c + d }), 200), k = (L(2) - L(1)) / Math.log(2); return Math.exp(-L(1) / k); };
export const closed = (q) => { // the circulation round the curve described, counted anticlockwise
  const [, P, Q0] = q.ask.match(/\\oint \((.*?)\)\\,dx \+ \((.*?)\)\\,dy/), Q = tame(Q0); assert.ok(!P.includes('e^{y^2}')); let m;
  if ((m = q.ask.match(/ellipse \$(.*?) = 1\$/))) { const s = (e) => 1 / Math.sqrt(val(m[1], { x: 0, y: 0, ...e })); const [A, B] = [s({ x: 1 }), s({ y: 1 })]; return work(P, Q, (t) => [A * Math.cos(t), B * Math.sin(t)], 0, 2 * Math.PI, 24) / Math.PI; }
  const c = [...q.ask.split('corners')[1].matchAll(/\((-?\d+), (-?\d+)\)/g)].map((x) => [Number(x[1]), Number(x[2])]); assert.ok(c.length > 2); return c.reduce((s, p, i) => { const r = c[(i + 1) % c.length]; return s + work(P, Q, (t) => [p[0] + t * (r[0] - p[0]), p[1] + t * (r[1] - p[1])], 0, 1, 8); }, 0);
};
export const spheres = (q, top_ = Math.PI) => { const R = Math.sqrt(after(q, 'z^2 = ')); return flux(parts(field(q)), (p, t) => [R * Math.sin(p) * Math.cos(t), R * Math.sin(p) * Math.sin(t), R * Math.cos(p)], [0, top_], [0, 2 * Math.PI], 8) / Math.PI; };
export const deltaLine = (q) => { const m = q.claim.match(/x \\to (\d+)\} (.*) = (-?\d+)\$/); return { a: Number(m[1]), f: m[2], L: Number(m[3]) }; };
export const euler = (q) => { const h = after(q, 'size '), [f, g] = [get(q.ask, /\$x' = (.*?)\$/)[0], get(q.ask, /\$y' = (.*?)\$/)[0]]; let [x, y] = nums(q, /from \$\((-?\d+), (-?\d+)\)/); for (let i = 0; i < 2; i++) [x, y] = [x + h * val(f, { x, y }), y + h * val(g, { x, y })]; return [x, y]; };
export const system = (q, sol, a) => { const [f, g] = [get(q.ask, /\$x' = (.*?)\$/)[0], get(q.ask, /\$y' = (.*?)\$/)[0]], y0 = nums(q, /x\(0\) = (-?\d+)\$ and \$y\(0\) = (-?\d+)/), F = [f, g].map(parse); return [0.05, 0.2, 0.4].every((T) => near(rk4((t, [x, y]) => F.map((w) => run(w, { x, y })), y0, 0, T, 400)[0], val(sol, { ...envOf(q), t: T }), 1e-6)); };
export const ends = (q) => { const s = get(q.ask, /\\\{ (.*?) : n/)[0], v = []; for (let n = 1; n <= 3000; n++) v.push(val(s, { n })); const far = [1e9, 1e9 + 1].map((n) => val(s, { n })), lo = Math.min(...v, ...far), hi = Math.max(...v, ...far), r = (x) => Math.round(x * 1e6) / 1e6, has = (x) => v.some((y) => Math.abs(y - x) < 1e-9); return { v, lo: r(lo), hi: r(hi), n: +has(r(lo)) + +has(r(hi)), far }; };
export const fence = (q) => { const P = after(q, 'has '), e = q.ask.match(/(One|\d+) extra/), k = e ? (e[1] === 'One' ? 1 : Number(e[1])) : 0, river = /river/.test(q.ask); return top((x) => (x * (P - (2 + k) * x)) / (river ? 1 : 2), 0, P / (2 + k)); };

/** The value of an expression at x = e^{i th}, as [real, imaginary]. */
export function ring([op, a, b], th) { const at = (t) => ring(t, th); switch (op) { case 'n': return [a, 0]; case 'v': return [Math.cos(th), Math.sin(th)]; case '+': { const [p, q] = [at(a), at(b)]; return [p[0] + q[0], p[1] + q[1]]; } case '*': { const [p, q] = [at(a), at(b)]; return [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; } case '/': { const [p, q] = [at(a), at(b)], d = q[0] ** 2 + q[1] ** 2; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; } default: { const p = at(a), n = run(b, {}); let r = [1, 0]; for (let i = 0; i < n; i++) r = [r[0] * p[0] - r[1] * p[1], r[0] * p[1] + r[1] * p[0]]; return r; } } }
/** Finds the first false line of an induction proof by trying numbers. */
export function induct(q) {
  const v = get(q.claim, /integer \$([nmk]) \\ge 1/)[0], mult = q.claim.match(/^\$(.*?)\$ is a multiple of (\d+)/), sum = mult ? null : get(q.claim, /\+ \((.*?)\) = (.*?)\$ for/), at = (s, n, e = {}) => val(s, { [v]: n, ...e }), ns = [1, 2, 3, 5, 8]; let bad = -1, why;
  const claim = (n) => { if (mult) return at(mult[1], n) % mult[2] === 0; let s = 0; for (let k = 1; k <= n; k++) s += at(sum[0], k); return near(s, at(sum[1], n)); }, said = maths(q.lines[2]);
  if (!claim(1)) [bad, why] = [0, 'first case is false'];
  else if (/by the same statement|By the formula at/.test(q.lines[2])) [bad, why] = [2, 'the very statement'];
  else if (mult) { const parts1 = said[0].split(' = '), good = ns.every((n) => { const Q = at(mult[1], n) / mult[2]; return parts1.slice(1).every((p) => near(at(parts1[0], n), at(p, n, { q: Q }), 1e-12)); }); if (!good) [bad, why] = [2, 'algebra']; }
  else if (!ns.every((n) => near(at(said[0], n), at(sum[1], n) + at(sum[0], n + 1)))) [bad, why] = [2, 'algebra'];
  if (bad < 0 && !ns.every(claim)) return false; // a sound proof must have a true claim
  if (bad < 0) { const last = maths(q.lines[3])[0]; if (!ns.every((n) => near(at(said[0].split(' = ').at(-1), n, { q: mult ? at(mult[1], n) / mult[2] : 0 }), at(last, n, { q: mult ? at(mult[1], n) / mult[2] : 0 }), 1e-9))) return false; }
  return bad === q.bad && (bad < 0 ? q.right === -1 : q.because[q.right].includes(why));
}


// ---------- Running the checks
const few = new Set(['recursive-limits', 'strips-needed', 'classify-critical', 'big-theorems', 'taylor-error']);
/** True when this file should really run: started on its own, or by ../calculus.test.js. Found by a bare `node --test`, it stays quiet, so nothing runs twice. */
export const live = () => Boolean(process.env.HUNCH_CALCULUS) || !process.env.NODE_TEST_CONTEXT;
/** Another seed, and more draws, for a second look: HUNCH_SEED=2 HUNCH_DRAWS=150 node --test test/books/calculus.test.js */
const SEED = Number(process.env.HUNCH_SEED ?? 0), DRAWS = Number(process.env.HUNCH_DRAWS ?? 0);
/** One test per skill of chapters lo to hi: every rung drawn many times and each answer compared with its check. All rungs that fail are named. */
export function suite(checks, lo, hi, draws = 40) {
  if (!live()) return;
  for (const c of book.chapters) if (c.n >= lo && c.n <= hi) for (const s of c.skills) test(`${c.n} ${s.id}`, () => {
    assert.equal(checks[s.id]?.length, s.rungs.length, 'a check for every rung');
    const bad = [];
    s.rungs.forEach(([, , make], at) => { try {
      for (let i = 0; i < (DRAWS || (few.has(s.id) ? 20 : draws)); i++) {
        const r = seeded(i * 104729 + at * 31 + c.n * 7 + 3 + SEED * 15485863); let q = null; for (let t = 0; !q && t < 5000; t++) q = make(r); assert.ok(q);
        const a = q.kind === 'pick' ? [q.options[q.right]] : q.kind === 'text' ? [q.answer] : q.kind === 'num' || q.kind === 'nums' ? given(q) : [], where = (w) => `${s.id}[${at}] ${q.ask} ${q.claim ?? ''} gives ${JSON.stringify(a)}, checked ${JSON.stringify(w)}`; let want; try { want = checks[s.id][at](q, a); } catch (e) { e.message += ` in ${where()}`; throw e; }
        if (typeof want === 'boolean' || want === undefined) { assert.equal(want, true, where(want)); continue; }
        if (typeof want === 'string') { assert.equal(a[0], want, where(want)); continue; }
        const { near: w, tol, round } = want?.near !== undefined ? want : { near: want, tol: 1e-7 }, y = [w].flat(), slack = q.fields?.map((f) => f.near) ?? [q.near]; assert.equal(a.length, y.length, where(want));
        a.forEach((x, k) => assert.ok(Math.abs(x - y[k]) <= (round ? 0.5001 : slack[k] ?? tol * Math.max(1, Math.abs(x))), where(want)));
      }
    } catch (e) { bad.push(e.message.slice(0, 900)); } });
    assert.equal(bad.length, 0, bad.join('\n'));
  });
}
