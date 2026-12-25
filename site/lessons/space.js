// Pictures in space, shared by any lesson: x to the right, y going back, z up.
// A lesson puts sheets, boxes, surfaces, lines, arrows and dots into a space and calls done() once. Sheets that cross
// cut each other exactly, whatever the angle, so the picture stays right while the reader turns it.
import { INK, clamp, painter } from './stage.js';

const RAD = Math.PI / 180, EPS = 1e-6, LIGHT = [-0.38, 0.62, 0.68], tint = new Map();
const rgb = (c) => (INK[c] ?? c).slice(1).match(/../g).map((h) => parseInt(h, 16)), DARK = rgb('back');
/** A colour darkened (l from 0 to 1) towards the background; remembered, since a surface asks for it hundreds of times. */
export const shade = (c, l) => { const k = Math.round(clamp(l) * 48), key = `${c}${k}`; let s = tint.get(key); if (!s) { const a = rgb(c); s = `#${a.map((x, i) => Math.round(DARK[i] + ((x - DARK[i]) * k) / 48).toString(16).padStart(2, '0')).join('')}`; tint.set(key, s); } return s; };
// Lessons with cameras of their own (topology, manifolds) are turned here. reader is set only while such a lesson draws.
const reader = { turn: 0, tilt: 0, seen: false, boxes: null, fits: null };
const box = () => [Infinity, -Infinity, Infinity, -Infinity], grow = (b, [x, y]) => { if (x < b[0]) b[0] = x; if (x > b[1]) b[1] = x; if (y < b[2]) b[2] = y; if (y > b[3]) b[3] = y; };
/**
 * A camera the reader can turn. make(yaw, pitch, at, k) gives the projection of a point to the stage, about at, with k pixels per unit.
 * room is where the turned picture has to stay: [left, right, top, bottom]. Without it, that is the stage above the written lines, or for a picture at one side the place it already had.
 */
export function steer(make, yaw, pitch, at, k, room) {
  const seen = (C) => Object.assign((p) => { reader.seen = true; return C(p); }, C); if (!reader.turn && !reader.tilt) return seen(make(yaw, pitch, at, k));
  const Y = yaw + reader.turn, T = Math.max(Math.min(-89, pitch), Math.min(Math.max(89, pitch), pitch + reader.tilt)), key = at.join();
  if (!reader.boxes) { const f = reader.fits?.get(key); return seen(f ? make(Y, T, [f.x + f.z * at[0], f.y + f.z * at[1]], k * f.z) : make(Y, T, at, k)); }
  if (!reader.boxes.has(key)) reader.boxes.set(key, { at, room, was: box(), now: box() });
  const b = reader.boxes.get(key), A = make(yaw, pitch, at, k), B = make(Y, T, at, k); return Object.assign((p) => { const q = B(p); if (Number.isFinite(q[0] + q[1])) { grow(b.was, A(p)); grow(b.now, q); } return q; }, B);
}
/** How far a turned picture has to shrink (z) and slide (x, y) to stay in its room. */
function fit({ at, room, was, now }) {
  if (now[0] > now[1]) return { x: 0, y: 0, z: 1 };
  const mid = Math.abs(at[0] - 200) < 40, wide = 0.06 * (was[1] - was[0]), R = room ?? [mid ? 6 : was[0] - wide, mid ? 394 : was[1] + wide, at[1] < 90 ? was[2] - 4 : 14, at[1] < 90 ? was[3] + 4 : mid ? 214 : 196], r = [Math.min(R[0], was[0]), Math.max(R[1], was[1]), Math.min(R[2], was[2]), Math.max(R[3], was[3])];
  const z = Math.min(1, (r[1] - r[0]) / (now[1] - now[0] || 1), (r[3] - r[2]) / (now[3] - now[2] || 1)), slide = (a, b, lo, hi, c) => { const s = c * (1 - z), p = s + z * a, q = s + z * b; return s + (p < lo ? lo - p : q > hi ? hi - q : 0); };
  return { z, x: slide(now[0], now[1], r[0], r[1], at[0]), y: slide(now[2], now[3], r[2], r[3], at[1]) };
}
/** Lets every lesson of a set be turned through its cameras. v.solid says whether the picture just drawn has anything to turn; the stage offers no turning when it hasn't. A turned picture is measured first, then drawn to fit. */
export const turnable = (set) => { let mute; return Object.fromEntries(Object.entries(set).map(([k, L]) => [k, { orbit: true, ...L, draw(g, at, v) {
  const draw = (p) => { if (!L.view) p.view([0, 400, 300, 0], true); L.draw(p, at, v); }; Object.assign(reader, { turn: v.turn ?? 0, tilt: v.tilt ?? 0, seen: false, boxes: null, fits: null });
  try {
    if (reader.turn || reader.tilt) { mute ??= painter(new Proxy({}, { get: (_, m) => (m === 'measureText' ? () => ({ width: 20 }) : () => {}), set: () => true }), { put() {}, trim() {} }); reader.boxes = new Map(); mute.begin(); if (L.view) mute.view(L.view, L.stretch); draw(mute); reader.fits = new Map([...reader.boxes].map(([key, b]) => [key, fit(b)])); reader.boxes = null; }
    draw(g);
  } finally { v.solid = reader.seen; Object.assign(reader, { turn: 0, tilt: 0, boxes: null, fits: null }); }
} }])); };
const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], go = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], middle = (ps) => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
/** The first part of a path, up to a fraction t of its pieces. */
const part = (ps, t) => { if (t >= 1) return ps; const n = (ps.length - 1) * clamp(t), k = Math.floor(n); return n <= 0 ? [] : [...ps.slice(0, k + 1), ...(n > k ? [go(ps[k], ps[k + 1], n - k)] : [])]; };

/** Things from the back to the front, as seen from eye. Every flat sheet splits what crosses its plane; what is left between the sheets is sorted by depth. */
function order(things, eye, depth, out = []) {
  const i = things.findIndex((x) => x.n); if (i < 0) { for (const x of things) x.z = depth(middle(x.p)) + x.lift; things.sort((a, b) => a.z - b.z); for (const x of things) out.push(x); return out; }
  const { n, d } = things[i], on = [], over = [], under = [];
  things.forEach((x, j) => {
    if (j === i) { on.push(x); return; }
    if (x.whole) { const s = dot(n, middle(x.p)) - d; (Math.abs(s) < 1e-3 ? on : s > 0 ? over : under).push(x); return; }
    let lo = 0, hi = 0; for (const p of x.p) { const t = n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d; if (t < lo) lo = t; else if (t > hi) hi = t; }
    if (lo > -EPS) (hi < EPS ? on : over).push(x); else if (hi < EPS) under.push(x);
    else { const s = x.p.map((p) => { const t = dot(n, p) - d; return Math.abs(t) < EPS ? 0 : t; }), a = [], b = [], N = x.p.length; for (let k = 0; k < N; k++) { if (s[k] >= 0) a.push(x.p[k]); if (s[k] <= 0) b.push(x.p[k]); const m = (k + 1) % N; if ((m || x.face) && s[k] * s[m] < 0) { const q = go(x.p[k], x.p[m], s[k] / (s[k] - s[m])); a.push(q); b.push(q); } } over.push({ ...x, p: a }); under.push({ ...x, p: b }); }
  });
  const near = dot(n, eye) - d > 0; order(near ? under : over, eye, depth, out); out.push(...on.filter((x) => x.face), ...on.filter((x) => !x.face)); return order(near ? over : under, eye, depth, out);
}

/** A space seen from the side, turned by turn degrees; tilt from 0 to 1 looks from higher up. v holds the reader's own turning, about the point about. Draws in the units of the current view. */
export function space(g, turn = 25, tilt = 0.38, v = {}, { far = 24, about } = {}) {
  const a = (turn + (v.turn ?? 0)) * RAD, b = clamp(Math.asin(tilt) / RAD + (v.tilt ?? 0), -89, 89) * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), eye = [-sa * cb, -ca * cb, sb], px = () => Math.abs(g.X(1) - g.X(0)) || 1;
  const depth = (p) => dot(p, eye), at = (p) => { const s = far / (far - depth(p)); return [dx + s * (ca * p[0] - sa * p[1]), dy + s * (cb * p[2] + sb * (sa * p[0] + ca * p[1]))]; }, light = LIGHT[0], up = LIGHT[1], front = LIGHT[2];
  let dx = 0, dy = 0; if (about && (v.turn || v.tilt)) { const p = space(g, turn, tilt, {}, { far }).at(about), q = at(about); dx = p[0] - q[0]; dy = p[1] - q[1]; }
  /** How brightly a face with this normal is lit, 0 to 1, from whichever side is seen. */
  const lit = (n) => { const l = Math.sqrt(dot(n, n)) || 1, z = dot(n, eye) / l, s = z < 0 ? -1 / l : 1 / l; return clamp(s * ((ca * n[0] - sa * n[1]) * light + (cb * n[2] + sb * (sa * n[0] + ca * n[1])) * up) + Math.abs(z) * front); };
  let things = [], mesh = false; const add = (x) => { things.push({ lift: 0, ...x }); };
  const S = {
    at, lit, depth,
    /** A path. Dashes are cut here, so that they survive being split. */
    line(ps, { upto = 1, dash, o = 1, ...x } = {}) { if (o <= 0) return; const q = part(ps, upto); for (let i = 0; i + 1 < q.length; i++) { const A = q[i], B = q[i + 1], P = at(A), Q = at(B), n = dash ? Math.max(1, Math.round((Math.hypot(Q[0] - P[0], Q[1] - P[1]) * px()) / 9)) : 0; if (n) for (let k = 0; k < n; k++) add({ line: true, p: [go(A, B, k / n), go(A, B, (k + 0.5) / n)], o, lift: 0.05, ...x }); else add({ line: true, p: [A, B], o, lift: 0.05, ...x }); } },
    arrow(p, q, { upto = 1, o = 1, w = 3, ...x } = {}) { if (o <= 0 || upto <= 0) return; const e = go(p, q, clamp(upto)), P = at(p), Q = at(e), l = Math.hypot(Q[0] - P[0], Q[1] - P[1]) * px(), t = l > 0 ? Math.max(0, 1 - (12 + 2.6 * w) / l) : 0, m = go(p, e, t); if (t > 0) S.line([p, m], { w, o, ...x }); add({ tip: true, whole: true, p: [m, e], w, o, lift: 0.08, ...x }); },
    dot(p, { o = 1, ...x } = {}) { if (o > 0) add({ dot: true, whole: true, p: [p], o, lift: 0.12, ...x }); },
    /** A flat piece with corners ps. bright shades it by the light, so that the sides of a solid differ; solid lets nothing show through. */
    poly(ps, { c = 'blue', o = 1, fill = 0.2, w = 1, bright = false, solid = false, edge } = {}) { if (o <= 0) return; let n = [0, 0, 0]; for (let i = 1; i + 1 < ps.length; i++) { const m = cross(sub(ps[i], ps[0]), sub(ps[i + 1], ps[0])); if (Math.hypot(...m) > Math.hypot(...n)) n = m; } const l = Math.hypot(...n); if (l > 1e-5) { n = n.map((x) => x / l); add({ face: true, p: ps, n, d: dot(n, ps[0]), c: solid ? shade(c, 0.35 + 0.65 * lit(n)) : c, o, fill: solid ? 1 : bright ? fill * (0.55 + 0.75 * lit(n)) : fill }); } if (w) S.line([...ps, ps[0]], { c: edge ?? c, o, w }); },
    /** A piece of the plane through p along u and v, with a few lines on it. */
    sheet(u, w2, { p = [0, 0, 0], k = 1, n = 2, c = 'blue', o = 1, fill = 0.2, w = 1.2, lines = 0.35 } = {}) { if (o <= 0) return; const q = (i, j) => p.map((x, t) => x + i * u[t] + j * w2[t]); S.poly([q(-k, -k), q(k, -k), q(k, k), q(-k, k)], { c, fill, o, w }); if (lines) for (let i = -n + 1; i < n; i++) { S.line([q((i * k) / n, -k), q((i * k) / n, k)], { c, o: lines * o, w: 1 }); S.line([q(-k, (i * k) / n), q(k, (i * k) / n)], { c, o: lines * o, w: 1 }); } },
    /** The box on three edges from p. */
    box(e, f, h, { p = [0, 0, 0], c = 'yellow', o = 1, fill = 0.22, w = 1.6, solid, edge } = {}) { if (o <= 0) return; const q = (i, j, k) => p.map((x, t) => x + i * e[t] + j * f[t] + k * h[t]); for (const s of [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]]) S.poly(s.map((z) => q(...z)), { c, fill, o, w, bright: true, solid, edge }); },
    /** The floor: a faint square grid at height z. */
    floor(k = 2, o = 0.3, { z = 0, step = 1 } = {}) { for (let i = -k; i <= k; i++) { S.line([[i * step, -k * step, z], [i * step, k * step, z]], { c: 'soft', w: 1, o }); S.line([[-k * step, i * step, z], [k * step, i * step, z]], { c: 'soft', w: 1, o }); } },
    /** A lit surface F(s, t), s and t from 0 to 1. paint(s, t) gives a colour, or null for a hole; o may be a function too. squares marks every so many tiles a little darker, which shows the bend. */
    surface(F, { nu = 32, nv = 32, c = 'blue', o = 1, paint, squares = 0, lo = 0.3 } = {}) { const N = range(nu + 1, (i) => range(nv + 1, (j) => F(i / nu, j / nv))); mesh = true; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const s = (i + 0.5) / nu, t = (j + 0.5) / nv, col = paint ? paint(s, t) : c, op = typeof o === 'function' ? o(s, t) : o; if (!col || op <= 0) continue; const p = [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]], l = (lo + (1 - lo) * lit(cross(sub(p[2], p[0]), sub(p[3], p[1])))) * (squares && (Math.floor(i / squares) + Math.floor(j / squares)) % 2 ? 0.84 : 1); add({ face: true, p, c: shade(col, l), o: op, tile: true }); } },
    /** Names are always on top, and never turn. */
    tex: (s, p, o) => g.tex(s, at(p), o), text: (s, p, o) => g.text(s, at(p), o),
    done() {
      if (mesh) things = things.flatMap((x) => { if (!x.line) return [x]; const n = Math.ceil(Math.hypot(...sub(x.p[0], x.p[1])) / 0.34); return n < 2 ? [x] : range(n, (i) => ({ ...x, p: [go(x.p[0], x.p[1], i / n), go(x.p[0], x.p[1], (i + 1) / n)] })); });
      for (const x of order(things, eye.map((t) => t * far), depth)) { const p = x.p.map(at), o = { c: x.c, o: x.o, w: x.w }; if (x.tile) g.tile(p, x.c, x.o); else if (x.face) g.poly(p, { ...o, fill: x.fill, w: 0 }); else if (x.line) g.line(p, o); else if (x.tip) g.arrow(p[0], p[1], o); else g.dot(p[0], { ...o, r: x.r }); }
      things = []; mesh = false;
    },
  };
  return S;
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
