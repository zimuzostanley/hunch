// Shared by the zeta lessons: pictures of functions, staircases, and `film`, which builds a lesson from one drawing per beat
// over a picture that stays.
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix };
export * from '../../books/zeta/num.js';
import { TAU, abs, arg } from '../../books/zeta/num.js';
export const range = (n, f = (i) => i) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i));
export const fix = (x, d = 2) => { const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); return (Number(s) === 0 ? s.replace('-', '') : s).replace('-', '−'); };
/** The same for TeX, where the hyphen is typeset as a minus sign. */
export const num = (x, d = 2) => fix(x, d).replace('−', '-');
export const slider = (id, label, min, max, step, value, d = 2) => ({ id, label, min, max, step, value, format: (x) => fix(x, d) });

const SPOT = { line: 1, poly: 1, dot: 1, circle: 2, arrow: 2, plot: 3, area: 3, text: 2, tex: 2, rect: 4, axes: 0, bars: 1 };
const seen = new Map();
/** Hue from the argument (red = positive, going round through yellow, green, blue), light from the size: black at 0, white at a pole. */
export const tint = (w) => { if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) return 'hsl(0 0% 96%)'; const h = ((Math.round((arg(w) / TAU) * 24) + 24) % 24) * 15, l = 6 + 86 * (1 - 1 / (1 + 0.9 * abs(w) ** 0.8)); return `hsl(${h} 72% ${Math.round(l / 6) * 6}%)`; };
const extras = {
  /** A curve t -> [x, y], t from a to b; upto draws part of it. */
  path(g, p, a, b, o = {}) { const n = o.n ?? 160, end = a + (b - a) * clamp(o.upto ?? 1); if (end === a) return; g.line(range(n + 1, (i) => p(a + ((end - a) * i) / n)), { w: 2.5, ...o, upto: undefined }); },
  /** The staircase of a counting function f that jumps only at whole numbers, from a to b. */
  stairs(g, f, a, b, o = {}) { const end = a + (b - a) * clamp(o.upto ?? 1), pts = [[a, f(a)]]; for (let n = Math.floor(a) + 1; n <= end; n++) { const was = f(n - 1), now = f(n); if (now !== was) pts.push([n, was], [n, now]); } pts.push([end, f(end)]); if (end > a) g.line(pts, { w: 2.5, ...o, upto: undefined }); },
  /** The colour picture of f on [x0, x1, y0, y1]; worked out once for each key. */
  hue(g, key, f, [x0, x1, y0, y1], o = {}) { const n = o.n ?? 44, m = o.m ?? 40, d = (x1 - x0) / n, e = (y1 - y0) / m; let q = seen.get(key); if (!q) seen.set(key, (q = range(m, (j) => range(n, (i) => tint(f([x0 + d * (i + 0.5), y0 + e * (j + 0.5)])))))); q.slice(0, Math.ceil(m * clamp(o.upto ?? 1))).forEach((row, j) => { let from = 0; for (let i = 1; i <= n; i++) if (i === n || row[i] !== row[from]) { g.rect(x0 + d * from, y0 + e * j, d * (i - from + (i < n ? 0.3 : 0)), e * (j < m - 1 ? 1.25 : 1), { c: row[from], w: 0, fill: 1, o: o.o ?? 1 }); from = i; } }); },
  cross(g, p, o = {}) { const s = (o.r ?? 5) / Math.abs(g.X(1) - g.X(0)), t = (o.r ?? 5) / Math.abs(g.Y(1) - g.Y(0)); for (const e of [1, -1]) g.line([[p[0] - s, p[1] - e * t], [p[0] + s, p[1] + e * t]], { w: 2.5, c: 'red', ...o }); },
  /** The two axes of a plane through 0. */
  plane(g, [a, b, c, d], o = {}) { g.line([[a, 0], [b, 0]], { c: 'soft', w: 1.2, o: 0.8, ...o }); g.line([[0, c], [0, d]], { c: 'soft', w: 1.2, o: 0.8, ...o }); },
  /** A labelled mark on the horizontal line y. */
  mark(g, s, x, y, o = {}) { g.text(s, [x, y], { size: 12, c: 'soft', dy: 13, ...o }); },
};
export const dress = (g, k = 1) => {
  const f = { X: g.X, Y: g.Y }; for (const [name, at] of Object.entries(SPOT)) f[name] = (...a) => { const o = a[at] ?? {}, my = (o.o ?? 1) * k; if (my <= 0.002) return; a[at] = { ...o, o: my }; g[name](...a); };
  for (const [name, fn] of Object.entries(extras)) f[name] = (...a) => fn(f, ...a);
  /** A picture inside the picture: rect in stage pixels, its own view; in proportion when `true` is given last. */
  f.pic = (rect, view, draw, square = false) => g.panel(rect, view, () => draw(f), !square); return f;
};
/**
 * film(title, view, beats, more). A beat is { s: words, d(g, t, v): drawing that fades when the next beat starts, r: lines of TeX under the picture }.
 * r is a list, or a function of (t, v); a line is TeX or [TeX, colour, size]. A beat's own `view` replaces the picture's.
 * more.base(g, at, v): the picture that stays under every beat, built from at(0), at(1), ... more.square keeps proportions. more.h: height of the picture.
 */
export const film = (title, view, beats, more = {}) => ({
  title, beats: beats.map((b) => ({ say: b.s, ...(b.move && { move: b.move }) })), ...(more.controls && { controls: more.controls }),
  draw(g, at, v) {
    const last = beats.length - 1, H = more.h ?? 226, box = [0, 4, 400, H];
    if (more.base) g.panel(box, view, () => more.base(dress(g), at, v), !more.square);
    beats.forEach((b, i) => {
      const t = at(i), k = Math.min(1, t * 5) * (i === last ? 1 : 1 - Math.min(1, at(i + 1) * 5)); if (k <= 0) return;
      if (b.d) g.panel(box, b.view ?? view, () => b.d(dress(g, k), t, v, at), !(b.square ?? more.square));
      g.view([0, 400, 300, 0], true); (typeof b.r === 'function' ? b.r(t, v) : b.r ?? []).forEach((s, j) => { const [tex, c, size] = Array.isArray(s) ? s : [s]; g.tex(tex, [200, H + 22 + 27 * j], { size: size ?? 15, c: c ?? ['yellow', 'blue'][j], o: k * clamp(t * 3 - j * 0.7) }); });
    });
  },
});
