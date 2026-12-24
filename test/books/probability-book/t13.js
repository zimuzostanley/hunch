// Chapter 13. Tables are added up cell by cell; densities are integrated or put on a grid; dependence is tested by the cross rule
// f(x,y)f(u,v) = f(x,v)f(u,y). Line order in dependence-on-sight[1] is by reading; its probabilities are checked.
import { assert, range, add, close, area, sameLetters, sameClaims, ordered, numsIn } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(close(val(q), x, tol), `${q.ask}: ${val(q)} against ${x}`); return true; };
const near = (q, x, tol) => Math.abs(val(q) - x) <= tol || assert.fail(`${q.ask}: ${val(q)} against ${x}`);
const grid = (n) => range(0, n - 1).map((i) => (i + 0.5) / n);
const on = (ok, f) => (x, y) => (ok(x, y) ? f(x, y) : 0), rect = (a, b) => (x, y) => x > 0 && x < a && y > 0 && y < b;
/** kind -> [density, half-width of the square to look in, centred or not] */
const DENS = {
  mono: (n, m, a, b) => [on(rect(a, b), (x, y) => x ** n * y ** m), a, b], plus: (c, a, b) => [on(rect(a, b), (x, y) => x + c * y), a, b], hidden: (c, d, a, b) => [on(rect(a, b), (x, y) => x * y + c * x + d * y + c * d), a, b], almost: (c, d, k, a, b) => [on(rect(a, b), (x, y) => x * y + c * x + d * y + k), a, b],
  expo: (c, d) => [on(rect(99, 99), (x, y) => Math.exp(-c * x - d * y)), 3, 3], tri: (n, m, a) => [on((x, y) => y > 0 && y < x && x < a, (x, y) => x ** n * y ** m), a, a], disc: (a) => [on((x, y) => x * x + y * y < a * a, () => 1), a, a, 1], quad: (c) => [(x, y) => Math.exp(-x * x - y * y + c * x), 2, 2, 1],
  tilt: (k) => [(x, y) => Math.exp(-x * x - k * x * y - y * y), 2, 2, 1], ell: (b) => [on((x, y) => rect(2 * b, 2 * b)(x, y) && !(x > b && y > b), () => 1), 2 * b, 2 * b], max: () => [on(rect(99, 99), (x, y) => Math.exp(-Math.max(x, y))), 3, 3],
};
const splits = ([f, w, h, mid]) => { const X = grid(8).map((u) => (mid ? 2 * u - 1 : u) * w * 0.998), Y = grid(8).map((u) => (mid ? 2 * u - 1 : u) * h * 0.996); const big = Math.max(...X.flatMap((x) => Y.map((y) => f(x, y)))) ** 2; return X.every((x) => X.every((u) => Y.every((y) => Y.every((v) => Math.abs(f(x, y) * f(u, v) - f(x, v) * f(u, y)) < 1e-9 * big)))); };

export default {
  'reading-joint-tables': [
    (q) => { const { M, i, j, k, n } = q.data, shown = q.ask.match(/pmatrix\}(.*)\\end/)[1].split('\\\\').map((s) => s.split('&').map(Number)); assert.deepEqual(shown, M); assert.equal(Number(q.ask.match(/numbers \$(\d+)/)[1]), n); const days = M.flatMap((row, x) => row.flatMap((c, y) => Array(c).fill([x, y]))); assert.equal(days.length, n); const P = (f, g = () => true) => { const w = days.filter((d) => g(...d)); return w.filter((d) => f(...d)).length / w.length; }; return sameClaims(q, (s) => ({ row: () => P((x) => x === i), cond: () => P((x, y) => y === j, (x) => x === i), le: () => P((x, y) => x <= y), tot: () => P((x, y) => x + y === k), max: () => P((x, y) => x < 2 && y < 2), ind: () => range(0, 2).every((a) => range(0, 2).every((b) => close(P((x, y) => x === a && y === b), P((x) => x === a) * P((x, y) => y === b)))) })[s]()); },
    (q) => { const { px, h, i, back } = q.data; assert.ok(close(add(px), 1)); const c = px.map((p, k) => p * h[k]); return is(q, back ? c[i] / add(c) : add(c)); },
    // Try every table on a fine grid with these margins.
    (q) => { const { P, R, kind } = q.data, ts = range(0, 100).map((t) => t / 100).filter((t) => t <= P + 1e-9 && t <= R + 1e-9 && 1 - P - R + t >= -1e-9), v = ts.map((t) => (kind === 'both' ? t : kind === 'either' ? P + R - t : 1 - P - R + 2 * t)); return close(q.fields[0].answer, Math.min(...v)) && close(q.fields[1].answer, Math.max(...v)); },
  ],
  'dependence-on-sight': [
    (q) => sameLetters(q, q.data.cases.map(([k, ...p]) => splits(DENS[k](...p)))),
    (q) => { const { a, b, s, T1, pA, pB } = q.data, I = (g, hi) => area(g, 0, hi, 2000), top = (x) => (b * x) / a, all = I(top, a), over = (x) => Math.max(0, top(x) - T1); return ordered(q, Math.abs(I(top, s) / all - pA) < 1e-5 && Math.abs(I(over, a) / all - pB) < 1e-5 && I(over, s) < 1e-9 && pA * pB > 0); },
    // Each claim is tested on a grid over the triangle; the false line must be the one that states the false fact about the region.
    (q) => {
      const { b, c, n, m, x0, version } = q.data, H = c * b, inside = (x, y) => y > 0 && y < c * x && x < b, G = grid(80), pts = G.flatMap((u) => G.map((v) => [u * b, v * H])).filter((p) => inside(...p)), sl = grid(4000).map((v) => v * H).filter((y) => inside(x0, y)), meanY = add(sl) / sl.length, upper = pts.filter(([, y]) => y > H / 2).length / pts.length;
      const true1 = !splits([on(inside, (x, y) => (x / b) ** n * (y / H) ** m), b, H]); if (version === 0) return true1 && q.bad === -1; const bad = q.lines[q.bad];
      if (version === 1) return true1 && /every point of the plane/.test(bad) && !/every point of the plane/.test(q.lines.slice(0, q.bad).join()); if (version === 2) return Math.abs(upper - 0.5) > 0.1 && new RegExp(`x = 0\\$ to \\$x = ${b}`).test(bad); return Math.abs(meanY - H / 2) > 0.2 && bad.includes(`from 0 to ${H}`) && Math.abs(meanY - (c * x0) / 2) < 0.01 * H;
    }, null,
  ],
  'slices-of-a-density': [
    null,
    (q) => { const { k, a, b, c, H, W, x } = q.data, f = (u, v) => a * u + b * v + c, I = (g, hi = H) => area(g, 0, hi, 20); return is(q, k === 'mean' ? I((y) => y * f(x, y)) / I((y) => f(x, y)) : k === 'lower' ? I((y) => f(x, y), H / 2) / I((y) => f(x, y)) : I((y) => f(W, y)) / I((y) => f(0, y))); },
    (q) => { const { k, L, y, t } = q.data, I = (g, lo, hi) => area(g, lo, hi, 2000); return near(q, k === 'tail' ? I((x) => (1 - y / x) / L, y, L) : k === 'dens' ? I((x) => 1 / (L * x), y, L) : I((x) => 1 / x, t, L) / I((x) => 1 / x, y, L), 1e-4); },
  ],
  'mixed-pairs': [
    // Every placing of the two kinds, by dynamic counting: place 1, place i, and how many of the kind lie between.
    (q) => { const { k, R, B, i } = q.data, n = R + B; const seq = (first, last) => { let st = new Map([[`${R},${B}`, 1]]); for (let s = 1; s <= i; s++) { const nx = new Map(); for (const [key, p] of st) { const [a, b] = key.split(',').map(Number), t = a + b; [[1, a], [0, b]].forEach(([kind, c]) => { if (!c || (s === 1 && first !== null && kind !== first) || (s === i && last !== null && kind !== last)) return; const w = kind ? `${a - 1},${b}` : `${a},${b - 1}`; nx.set(w, (nx.get(w) ?? 0) + (p * c) / t); }); } st = nx; } return add([...st.values()]); }; return is(q, k === 'late' ? seq(null, 1) : k === 'back' ? seq(1, 1) / seq(null, 1) : k === 'cell' ? seq(1, null) * seq(null, 1) - seq(1, 1) : seq(1, 0) + seq(0, 1)); },
    (q) => { const { k, a, b, p, y, z } = q.data, e = 1e-4, near1 = (c) => [(p * 2 * e) / a, ((1 - p) * 2 * e) / b].map((w, s) => (c < (s ? b : a) ? w : 0)); if (k === 'post') return is(q, near1(y)[0] / add(near1(y))); if (k === 'dens') return is(q, add(near1(z)) / (2 * e)); return is(q, p * area(() => 1 / a, y, a, 4) + (1 - p) * area(() => 1 / b, y, b, 4)); },
  ],
  'chance-as-area': [
    null,
    (q) => { const { k, a, b, m, s, max, c } = q.data, len = (x) => { const cl = (y) => Math.min(b, Math.max(0, y)); return k === 'ratio' ? cl(m * x) : k === 'sum' ? cl(s - x) : k === 'prod' ? cl(c / x) : max ? (x < s ? cl(s) : 0) : x < s ? b : cl(s); }; return near(q, add(grid(12000).map((u) => len(u * a))) / 12000 / b, 1.2e-4); },
    (q) => { const { k, n, m, b, t } = q.data, w = (x, y) => x ** n * y ** m, I = (top) => area((x) => area((y) => w(x, y), 0, top(x), 8), 0, b, 200); return is(q, I(k === 'lt' ? (x) => t * x : (x) => b - x) / I(() => b), 1e-6); },
  ],
};
