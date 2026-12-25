import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { painter } from '../site/lessons/stage.js';
import { space } from '../site/lessons/space.js';

const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

test('sheets that cross are drawn as they would be seen, from any side', () => {
  let r = 1; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let t = 0; t < 150; t++) {
    const drawn = [], turn = rnd() * 180, tilt = rnd() * 0.95, G = space({ X: (x) => 100 * x, poly: (p, o) => drawn.push([p, o.c]), line() {} }, turn, tilt);
    const sheets = [0, 1, 2, 3].map((i) => ({ u: [rnd(), rnd(), rnd()], w: [rnd(), rnd(), rnd()], p: [rnd() / 2, rnd() / 2, rnd() / 2], c: `c${i}` })); for (const s of sheets) G.sheet(s.u, s.w, { p: s.p, c: s.c, w: 0, lines: 0 }); G.done();
    const a = (turn * Math.PI) / 180, b = Math.asin(tilt), eye = [-Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.cos(b), Math.sin(b)].map((x) => 24 * x);
    for (let m = 0; m < 12; m++) {
      const s = sheets[m % 4], i = rnd() * 0.9, j = rnd() * 0.9, P = s.p.map((x, k) => x + i * s.u[k] + j * s.w[k]), [X, Y] = G.at(P), ray = P.map((x, k) => x - eye[k]);
      const holds = (q) => { let k = false; for (let e = 0, f = q.length - 1; e < q.length; f = e++) if (q[e][1] > Y !== q[f][1] > Y && X < ((q[f][0] - q[e][0]) * (Y - q[e][1])) / (q[f][1] - q[e][1]) + q[e][0]) k = !k; return k; };
      let near = Infinity, first; for (const z of sheets) { const n = cross(z.u, z.w), at = dot(n, z.p.map((x, k) => x - eye[k])) / dot(n, ray), H = eye.map((x, k) => x + at * ray[k] - z.p[k]), uu = dot(z.u, z.u), ww = dot(z.w, z.w), uw = dot(z.u, z.w), D = uu * ww - uw * uw, x = (dot(H, z.u) * ww - dot(H, z.w) * uw) / D, y = (dot(H, z.w) * uu - dot(H, z.u) * uw) / D; if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && at < near) { near = at; first = z.c; } }
      assert.equal(drawn.filter((x) => holds(x[0])).at(-1)?.[1], first, `scene ${t}, point ${m}`);
    }
  }
});

test('lessons that can be turned draw from every side, and the pivot stays put', async () => {
  const pen = new Proxy({}, { get: (_, k) => (...a) => { for (const x of a) if (typeof x === 'number') assert.ok(Number.isFinite(x), `${String(k)} got ${x}`); }, set: () => true }); let n = 0;
  for (const f of readdirSync(new URL('../site/lessons/', import.meta.url))) {
    if (!f.endsWith('.js') || ['stage.js', 'space.js', 'index.js'].includes(f)) continue;
    for (const [k, L] of Object.entries((await import(`../site/lessons/${f}`)).default)) if (L.orbit) for (let b = 0; b < L.beats.length; b++) for (const [turn, tilt] of [[0, 0], [90, 30], [-135, -20], [180, 45]]) { const g = painter(pen, { put: (i, s, x, y) => assert.ok(Number.isFinite(x + y), `${f} ${k}: ${s}`), trim() {} }), v = { ...Object.fromEntries((L.controls ?? []).map((c) => [c.id, c.value])), ...structuredClone(L.state ?? {}), turn, tilt }; g.begin(); if (L.view) g.view(L.view, L.stretch); L.draw(g, (i) => (i <= b ? 1 : 0), v); n++; }
  }
  assert.ok(n > 300); const p = [0.4, 0.7, 1.1], g = { X: (x) => x }, A = space(g, 20, 0.4, {}, { about: p }).at(p), B = space(g, 20, 0.4, { turn: 70, tilt: -30 }, { about: p }).at(p); assert.ok(Math.hypot(A[0] - B[0], A[1] - B[1]) < 1e-9);
});
