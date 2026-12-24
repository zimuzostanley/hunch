// Shared by the complex analysis lessons: complex numbers as pairs [x, y], pictures of functions, and `film`, which builds a
// lesson from one drawing per beat.
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix };
export const PI = Math.PI, TAU = 2 * PI, range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const fixed = (d) => (x) => { const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); return Number(s) === 0 ? s.replace('-', '') : s; };
export const n0 = fixed(0), n1 = fixed(1), n2 = fixed(2), n3 = fixed(3), n4 = fixed(4);
export const slider = (id, label, min, max, step, value, format = n2) => ({ id, label, min, max, step, value, format: (x) => format(x).replace('-', '−') });

// ---------- Complex numbers
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2 || 1e-12; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, inv = (a) => div([1, 0], a);
export const abs = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1], a[0]), cis = (t, r = 1) => [r * Math.cos(t), r * Math.sin(t)], conj = (a) => [a[0], -a[1]], sc = (k, a) => [k * a[0], k * a[1]];
export const exp = (z) => cis(z[1], Math.exp(z[0])), log = (z) => [Math.log(abs(z) || 1e-12), arg(z)], pow = (z, a) => (abs(z) ? cis(a * arg(z), abs(z) ** a) : [0, 0]), sqrt = (z) => pow(z, 0.5), ipow = (z, n) => { let p = [1, 0]; for (let i = 0; i < Math.abs(n); i++) p = mul(p, z); return n < 0 ? inv(p) : p; };
export const sin = (z) => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])], cos = (z) => [Math.cos(z[0]) * Math.cosh(z[1]), -Math.sin(z[0]) * Math.sinh(z[1])];
/** "1.20 + 0.50i" for a label. */
export const cx = (z, f = n2) => `${f(z[0])} ${z[1] < -5e-5 ? '-' : '+'} ${f(Math.abs(z[1]))}i`;
/** Integral of f along the path p(t), 0 to 1, by the midpoint rule. */
export const integral = (f, p, n = 400) => { let s = [0, 0], a = p(0); for (let i = 1; i <= n; i++) { const b = p(i / n); s = add(s, mul(f(p((i - 0.5) / n)), sub(b, a))); a = b; } return s; };
/** How often the closed curve p winds round a. */
export const winding = (p, a, n = 300) => { let s = 0, u = sub(p(0), a); for (let i = 1; i <= n; i++) { const w = sub(p(i / n), a); s += arg(div(w, u)); u = w; } return Math.round(s / TAU); };

// ---------- Drawing. In a beat every tool fades with the beat, and these are added to the painter's own.
const SPOT = { line: 1, poly: 1, dot: 1, circle: 2, arrow: 2, plot: 3, area: 3, text: 2, tex: 2, rect: 4, axes: 0, bars: 1 };
const extras = {
  /** A curve given by p(t), t from a to b. upto draws part of it. */
  path(g, p, a, b, o = {}) { const n = o.n ?? 90, end = a + (b - a) * clamp(o.upto ?? 1); if (end === a) return; let run = []; for (let i = 0; i <= n + 1; i++) { const q = i > n ? [NaN] : p(a + ((end - a) * i) / n); if (Number.isFinite(q[0]) && Number.isFinite(q[1])) run.push(q); else { if (run.length > 1) g.line(run, { w: 2.5, ...o, upto: undefined }); run = []; } } },
  /** The image of the path p under f; it breaks where f runs off. */
  image(g, f, p, a, b, o = {}) { g.path((t) => { const w = f(p(t)); return Math.hypot(w[0], w[1]) < (o.far ?? 40) ? w : [NaN, NaN]; }, a, b, { n: 200, ...o }); },
  /** A closed curve with an arrow head part of the way round. */
  loop(g, p, o = {}) { g.path(p, 0, 1, o); const s = o.head ?? 0.13; if ((o.upto ?? 1) > s) g.arrow(p(s - 0.012), p(s), { c: o.c, w: 2.2, o: o.o }); },
  /** The grid of a rectangle [x0, x1, y0, y1], bent by f. Lines break where f runs far off. */
  mesh(g, f, [x0, x1, y0, y1], o = {}) {
    const n = o.n ?? 8, m = o.m ?? n, k = o.k ?? 24, far = o.far ?? 60, go = (p, c) => { let run = [], was = null; for (let i = 0; i <= k; i++) { const w = f(p(i / k)); if (Number.isFinite(w[0]) && Math.abs(w[0]) < far && Math.abs(w[1]) < far && !(was && o.jump && Math.hypot(w[0] - was[0], w[1] - was[1]) > o.jump)) run.push(w); else { if (run.length > 1) g.line(run, { c, w: o.w ?? 1.3, o: o.o ?? 0.8 }); run = []; } was = w; } if (run.length > 1) g.line(run, { c, w: o.w ?? 1.3, o: o.o ?? 0.8 }); };
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; go((t) => [x, y0 + (y1 - y0) * t], o.c1 ?? 'blue'); } for (let i = 0; i <= m; i++) { const y = y0 + ((y1 - y0) * i) / m; go((t) => [x0 + (x1 - x0) * t, y], o.c2 ?? 'yellow'); }
  },
  /** Circles and rays of a ring [r0, r1], bent by f. */
  web(g, f, [r0, r1], o = {}) { g.mesh((z) => f(cis(z[1], z[0])), [r0, r1, o.from ?? 0, o.to ?? TAU], { n: 5, m: 16, k: 48, ...o, c1: o.c1 ?? 'yellow', c2: o.c2 ?? 'blue' }); },
  /** The colour picture of f: hue is the argument, light is the size. f runs once when key is a string that has been seen. */
  hue(g, key, f, [x0, x1, y0, y1], o = {}) { const n = o.n ?? 44, d = (x1 - x0) / n, m = Math.round((y1 - y0) / d); let q = cache.get(key); if (!q) { q = range(m, (j) => range(n, (i) => tint(f([x0 + d * (i + 0.5), y0 + d * (j + 0.5)])))); if (key) cache.set(key, q); } q.forEach((row, j) => { let from = 0; for (let i = 1; i <= n; i++) if (i === n || row[i] !== row[from]) { g.rect(x0 + d * from, y0 + d * j, d * (i - from + (i < n ? 0.3 : 0)), d * (j < m - 1 ? 1.3 : 1), { c: row[from], w: 0, fill: 1, o: o.o ?? 1 }); from = i; } }); },
  cross(g, p, o = {}) { const s = (o.r ?? 5) / Math.abs(g.X(1) - g.X(0)), t = (o.r ?? 5) / Math.abs(g.Y(1) - g.Y(0)); g.line([[p[0] - s, p[1] - t], [p[0] + s, p[1] + t]], { w: 2.5, c: 'red', ...o }); g.line([[p[0] - s, p[1] + t], [p[0] + s, p[1] - t]], { w: 2.5, c: 'red', ...o }); },
  /** The two axes of a plane, through 0. */
  plane(g, [a, b, c, d], o = {}) { g.line([[a, 0], [b, 0]], { c: 'soft', w: 1.2, o: 0.8, ...o }); g.line([[0, c], [0, d]], { c: 'soft', w: 1.2, o: 0.8, ...o }); },
};
const cache = new Map();
/** Hue in 24 steps from the argument, light from the size in 8 steps. */
export const tint = (w) => { if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) return 'hsl(0 0% 96%)'; const h = Math.round((((arg(w) / TAU) * 24) % 24 + 24) % 24) * 15 % 360, l = 14 + 72 * (1 - 1 / (1 + abs(w) ** 0.7)); return `hsl(${h} 75% ${Math.round(l / 9) * 9}%)`; };
export const dress = (g, k = 1) => {
  const f = { X: g.X, Y: g.Y }; for (const [name, at] of Object.entries(SPOT)) f[name] = (...a) => { const o = a[at] ?? {}, my = (o.o ?? 1) * k; if (my <= 0.002) return; a[at] = { ...o, o: my }; g[name](...a); };
  for (const [name, fn] of Object.entries(extras)) f[name] = (...a) => fn(f, ...a);
  /** A picture inside the picture: rect in stage pixels, its own view, kept in proportion unless stretch. */
  f.pic = (rect, view, draw, stretch = false) => g.panel(rect, view, () => draw(f), stretch); return f;
};
/**
 * A lesson from beats { s: words, d(g, t, v, all): the drawing, r: lines of TeX under it, view, stretch, move, still }.
 * t is how far the beat has got; `all(i)` is the stage's own at(i). A beat's drawing fades out when the next one starts.
 * more.base(g, all, v) is drawn under every beat; more.r0 is the height of the picture (226 by default, with two lines under it).
 */
/** The view of the whole stage that agrees with `view` inside the picture, so that handles can be caught. */
const whole = ([a, b, lo, hi], H) => { const s = Math.min(400 / (b - a), H / (hi - lo)), x = (a + b) / 2, y = (lo + hi) / 2 - (146 - H / 2) / s; return [x - 200 / s, x + 200 / s, y - 150 / s, y + 150 / s]; };
export const film = (title, view, beats, more = {}) => ({
  title, beats: beats.map((b) => ({ say: b.s, ...(b.move && { move: b.move }) })), ...(more.controls && { controls: more.controls }), ...(more.drag && { drag: more.drag, view: whole(view, more.h ?? 226) }), ...(more.state && { state: more.state }),
  draw(g, at, v) {
    const last = beats.length - 1, H = more.h ?? 226, box = [0, 4, 400, H];
    if (more.base) g.panel(box, view, () => more.base(dress(g), at, v), !!more.stretch);
    beats.forEach((b, i) => {
      const t = at(i), k = Math.min(1, t * 5) * (i === last ? 1 : 1 - Math.min(1, at(i + 1) * 5)); if (k <= 0) return;
      if (b.d) { const f = dress(g, k); if (b.free) { g.view([0, 400, 300, 0], true); b.d(f, t, v, at); } else g.panel(box, b.view ?? view, () => b.d(f, t, v, at), b.stretch ?? !!more.stretch); }
      g.view([0, 400, 300, 0], true); const rows = (typeof b.r === 'function' ? b.r(t, v) : b.r ?? []), top = H + 22;
      [rows].flat().forEach((s, j) => { const [tex, c, size] = Array.isArray(s) ? s : [s]; if (tex) g.tex(tex, [200, top + 27 * j], { size: size ?? 15, c: c ?? ['yellow', 'blue', 'green'][j], o: k * clamp(t * 3 - j * 0.7) }); });
    });
  },
});
