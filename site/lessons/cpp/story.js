// Lessons told as a row of pictures: each beat describes what is on the stage, and things with the same name move from one picture to the next.
// A picture is { code, hi, x, y, size, b, a, w, m, out, no, yes }:
//   code   lines of C++ (hi: a line number, or several, to light up; dim: lines to fade)
//   b      boxes   { id: [label, value, x, y, colour, width, height, note] }
//   a      arrows  { id: [from, to, colour, bend] }, ends are box ids or points
//   w, m   words and typewriter text  { id: [text, x, y, colour, size, align] }
//   out    what the program has printed;  no, yes: points to mark with a cross or a tick
import { box, code, during, film, link, mix, mono, no, output, words, yes } from './lib.js';
const W = 56, H = 32, lay = (b) => ({ label: b[0], val: b[1], x: b[2], y: b[3], c: b[4] ?? 'blue', w: b[5] ?? W, h: b[6] ?? H, note: b[7] });
const keys = (a, b) => [...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])], arr = (x) => (x === undefined ? [] : [x].flat());
/** Blends two pictures; o is how visible each part is. */
function paint(g, A, B, t) {
  const fade = (a, b) => (a && b ? 1 : a ? 1 - during(t, 0, 0.45) : during(t, 0.3, 0.9)), same = A.code && B.code && A.code.join() === B.code.join(), now = {};
  const lines = (P, o, was) => { const h = arr(P.hi), d = arr(P.dim); code(g, P.code, P.x ?? 20, P.y ?? 26, { size: P.size ?? 13, o, w: P.w2, each: (i) => ({ o: d.includes(i) ? 0.3 : 1, hi: h.includes(i) ? 'yellow' : null, ho: was?.includes(i) ? 1 : t }) }); };
  if (same) lines(B, 1, arr(A.hi)); else { if (A.code) lines(A, 1 - during(t, 0, 0.4), arr(A.hi)); if (B.code) lines(B, during(t, 0.35, 0.9)); }
  for (const k of keys(A.b, B.b)) { const p = A.b?.[k] && lay(A.b[k]), q = B.b?.[k] && lay(B.b[k]), o = fade(p, q), z = q ?? p, s = p && q ? Object.fromEntries(['x', 'y', 'w', 'h'].map((f) => [f, mix(p[f], q[f], t)])) : z, late = p && q && t < 0.5 ? p : z, ch = p && q && String(p.val) !== String(q.val) ? Math.sin(Math.PI * t) : 0; now[k] = { ...s, o }; box(g, late.val, s.x, s.y, s.w, s.h, { c: ch > 0.1 ? 'yellow' : late.c, o, fill: 0.18 + 0.4 * ch, size: String(late.val ?? '').length * 8.6 > s.w ? 12 : 15 }); if (late.label) mono(g, late.label, s.x + s.w / 2, s.y - 11, { size: 13, c: late.c, o }); if (late.note) words(g, late.note, s.x + s.w / 2, s.y + s.h + 12, { size: 12, o }); }
  const end = (e, to) => { if (Array.isArray(e)) return e; const z = now[e]; if (!z) return [200, 150]; const cx = z.x + z.w / 2, cy = z.y + z.h / 2, dx = to[0] - cx, dy = to[1] - cy, f = Math.min(1, (z.w / 2 + 3) / (Math.abs(dx) || 1e-6), (z.h / 2 + 3) / (Math.abs(dy) || 1e-6)); return [cx + dx * f, cy + dy * f]; }, mid = (e) => (Array.isArray(e) ? e : now[e] ? [now[e].x + now[e].w / 2, now[e].y + now[e].h / 2] : [200, 150]);
  for (const k of keys(A.a, B.a)) { const p = A.a?.[k], q = B.a?.[k], z = q ?? p, one = (s) => [end(s[0], mid(s[1])), end(s[1], mid(s[0]))]; let [u, v] = one(z); if (p && q && (p[0] !== q[0] || p[1] !== q[1])) { const [u0, v0] = one(p); u = mix(u0, u, t); v = mix(v0, v, t); } link(g, u, v, { c: z[2] ?? 'yellow', d: z[3] ?? 0, o: p ? fade(p, q) : 1, upto: p ? 1 : during(t, 0.2, 1) }); }
  for (const [set, f] of [['w', words], ['m', mono]]) for (const k of keys(A[set], B[set])) { const p = A[set]?.[k], q = B[set]?.[k], z = q ?? p, one = (s, o, at) => f(g, s[0], at[0], at[1], { c: s[3] ?? (set === 'w' ? 'soft' : 'ink'), size: s[4] ?? 14, align: s[5] ?? 'center', o }); if (p && q && p[0] !== q[0]) { one(p, 1 - during(t, 0, 0.45), [p[1], p[2]]); one(q, during(t, 0.45, 1), [q[1], q[2]]); } else one(z, fade(p, q), p && q ? [mix(p[1], q[1], t), mix(p[2], q[2], t)] : [z[1], z[2]]); }
  for (const [f, k] of [[no, 'no'], [yes, 'yes']]) { const P = A[k] ?? [], Q = B[k] ?? [], S = (z) => z.join(); P.forEach((z) => f(g, z[0], z[1], Q.some((y) => S(y) === S(z)) ? 1 : 1 - during(t, 0, 0.4))); Q.forEach((z) => P.some((y) => S(y) === S(z)) || f(g, z[0], z[1], during(t, 0.4, 1))); }
  if (A.out !== undefined || B.out !== undefined) output(g, (t < 0.5 ? A.out : B.out) ?? '', B.out === undefined ? 1 - t : A.out === undefined ? t : 1);
}
/** beats: [[words, picture, seconds?], ...]; the last beat's picture is a function of the sliders. */
export const story = (L) => { const lesson = film(L); return (n, title, beats, controls) => lesson(n, title, beats.map((b) => (b[2] ? [b[0], b[2]] : b[0])), controls, (g, at, v) => { let k = 0; while (k < beats.length - 1 && at(k + 1) > 0) k++; const see = (i) => (i < 0 ? {} : typeof beats[i][1] === 'function' ? beats[i][1](v) : beats[i][1]); if (k === beats.length - 1 && at(k) > 0.02) paint(g, {}, see(k), 1); else paint(g, see(k - 1), see(k), at(k)); }); };
