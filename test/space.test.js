import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { painter } from '../site/lessons/stage.js';
import { space, steer, turnable } from '../site/lessons/space.js';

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

test('a turned picture keeps to its room, and only a picture in space offers turning', async () => {
  const make = (yaw, pitch, at, k) => { const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180; return Object.assign(([x, y, z]) => { const u = x * Math.cos(a) + z * Math.sin(a), w = z * Math.cos(a) - x * Math.sin(a); return [at[0] + k * u, at[1] - k * (y * Math.cos(b) - w * Math.sin(b)), w]; }, { k, at }); };
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [2.4 * x, y, 1.4 * z]))), pen = { view() {}, line(q) { seen.push(...q); } }; let seen = [];
  const { box, flat } = turnable({ box: { draw(g) { const C = steer(make, 20, 15, [200, 110], 60); g.view([0, 400, 300, 0], true); g.line(corners.map(C)); } }, flat: { draw(g) { steer(make, 20, 15, [200, 110], 60); g.line([[0, 0]]); } } });
  for (const turn of [0, 45, 90, -135, 180]) for (const tilt of [-20, 0, 40]) { seen = []; const v = { turn, tilt }; box.draw(painter(new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 9 }) : (...a) => { if (k === 'moveTo' || k === 'lineTo') seen.push(a); }), set: () => true }), { put() {}, trim() {} }), () => 1, v); assert.equal(v.solid, true); assert.ok(seen.length >= 8); if (turn || tilt) for (const [x, y] of seen) assert.ok(x > 5 && x < 395 && y > 13 && y < 215, `turn ${turn}, tilt ${tilt}: ${x}, ${y}`); }
  const v = { turn: 0, tilt: 0 }; flat.draw(pen, () => 1, v); assert.equal(v.solid, false);
});

test('the square curls and bends without a jump', async () => {
  const { roll } = await import('../site/lessons/topology/lib.js'), P = [0, 0.3, 0.5, 0.8, 1].flatMap((u) => [0, 0.4, 1].map((v) => [u, v])); let was = null;
  for (let i = 0; i <= 400; i++) { const F = roll(Math.min(1, i / 200), Math.max(0, i / 200 - 1)), now = P.map(([u, v]) => F(u, v)); if (was) now.forEach((p, k) => assert.ok(Math.hypot(...p.map((x, j) => x - was[k][j])) < 0.12, `frame ${i}, point ${P[k]}`)); was = now; }
});
