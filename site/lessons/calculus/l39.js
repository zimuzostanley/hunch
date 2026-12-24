// Chapter 39: the directions a matrix only stretches, the map of trace and determinant, and two starts a hair apart.
import { mix, slider, range, n1, n2, hud, PI } from './lib.js';

const step = (F, p, h) => { const add = (k, s) => p.map((x, i) => x + s * k[i]), a = F(p), b = F(add(a, h / 2)), c = F(add(b, h / 2)), d = F(add(c, h)); return p.map((x, i) => x + (h * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6); };
const lin = ([a, b, c, d]) => ([x, y]) => [a * x + b * y, c * x + d * y];
const run = (F, p, T, n, H) => { const out = [p]; for (let i = 0; i < n; i++) { p = step(F, p, T / n); out.push(p); if (Math.max(Math.abs(p[0]), Math.abs(p[1])) > H) break; } return out; };
const lorenz = (() => { let c = null; return () => { if (c) return c; const F = ([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z], go = (p) => { const o = [p]; for (let i = 0; i < 3000; i++) { p = step(F, p, 0.01); o.push(p); } return o; }; let s = [1, 1, 1]; for (let i = 0; i < 500; i++) s = step(F, s, 0.01); return (c = (e) => go([s[0] + e, s[1], s[2]])); }; })();
const kept = new Map(), runs = (e) => { if (!kept.has(e)) { if (kept.size > 12) kept.clear(); kept.set(e, lorenz()(e)); } return kept.get(e); };

export default {
  '39.1': {
    title: 'The directions that stay straight',
    beats: [
      { say: 'Blue is where the point is. Yellow is its velocity, which the system works out from the place.', move: 3 },
      { say: 'Turn the blue arrow round. Mostly the yellow one points another way, so the path must bend.', move: 5 },
      { say: 'But here yellow lies right along blue. The point is pushed along its own line, so it never leaves it.' },
      { say: 'There is a second such line. On it the yellow arrow points back, so the point is pulled in.' },
      { say: 'Every other start is a sum of the two. One part shrinks and the other grows, and that bends the path.', move: 4 },
      { say: 'Turn the start. Which starts end near the origin? How exactly must you hit them?' },
    ],
    controls: [slider('d', 'direction of the start', 0, 360, 1, 118, (x) => `${Math.round(x)}°`), slider('t', 'time', 0, 2, 0.02, 0.8, n2)],
    draw(g, at, v) {
      const M = [0, 1, 1, 0].map((x, i) => x + [0.2, 0, 0, 0.2][i]), F = lin(M), end = at(5), a0 = mix(mix(mix(20, 385, at(1)), 405, at(2)), 495, at(3)), a = (mix(mix(a0, 490, at(4)), v.d + 360, end) * PI) / 180, R = 1.5, u = [R * Math.cos(a), R * Math.sin(a)], W = [-4, 4, -3, 3];
      g.panel([10, 10, 380, 285], W, () => {
        for (const x of range(9, (i) => -4 + i)) for (const y of range(7, (i) => -3 + i)) { const f = F([x, y]), n = Math.hypot(...f); if (n) g.line([[x, y], [x + (0.32 * f[0]) / n, y + (0.32 * f[1]) / n]], { c: 'soft', w: 1.2 }); }
        const o1 = at(2), o2 = at(3); if (o1 > 0) g.line([[-3, -3], [3, 3]], { c: 'green', w: 3, o: 0.8, upto: o1 }); if (o2 > 0) g.line([[-3, 3], [3, -3]], { c: 'red', w: 3, o: 0.8, upto: o2 });
        const T = end > 0 ? v.t : 2.4 * at(4), sh = Math.max(at(4), end); if (sh > 0) { const P = run(F, u, Math.max(T, 0.001), 120, 4.4); g.line(P, { c: 'blue', w: 4 }); const e = P[P.length - 1]; g.dot(e, { r: 6, c: 'blue' }); const c1 = (e[0] + e[1]) / 2, c2 = (e[0] - e[1]) / 2; if (Math.max(Math.abs(e[0]), Math.abs(e[1])) < 4) { g.line([e, [c1, c1]], { c: 'red', w: 1.5, dash: true, o: sh }); g.line([e, [c2, -c2]], { c: 'green', w: 1.5, dash: true, o: sh }); } }
        const f = F(u); g.arrow([0, 0], u, { c: 'blue', w: 4, o: 1 - 0.6 * sh }); g.arrow(u, [u[0] + f[0] * 0.8 * Math.max(0.02, at(0)), u[1] + f[1] * 0.8 * Math.max(0.02, at(0))], { c: 'yellow', w: 4 });
      }, true);
    },
  },
  '39.2': {
    title: 'One map of all the pictures',
    beats: [
      { say: 'On the left is a map: trace across, determinant up. Each point is one kind of system. On the right is its motion.', move: 3 },
      { say: 'Trace below 0 and determinant high: the points go round and come in.' },
      { say: 'Walk across the middle line. Just on it the paths close. Then the same spiral runs outwards.', move: 5 },
      { say: 'Go down through the curve. The turning gets slower and stops: two straight directions appear.', move: 4 },
      { say: 'Cross the flat line. One direction still pushes out and the other now pulls in. That is a saddle.', move: 4 },
      { say: 'Walk where you like. Which part of the map means that every point comes to rest?' },
    ],
    controls: [slider('T', 'trace', -3, 3, 0.05, -1.6, n2), slider('D', 'determinant', -2, 3, 0.05, 0.4, n2)],
    draw(g, at, v) {
      const end = at(5), T = mix(mix(-0.5, mix(0.5, 1.9, at(3)), at(2)), v.T, end), D = mix(mix(mix(1.6, 2, at(1)), mix(0.6, -1, at(4)), at(3)), v.D, end);
      g.panel([12, 24, 180, 250], [-3.2, 3.2, -2.2, 3.4], () => {
        g.poly([...range(41, (i) => { const t = -3.2 + (3.2 * i) / 40; return [t, 3.4]; }), [0, 0], [-3.2, 0]], { c: 'green', w: 0, fill: 0.14 * Math.max(at(1), end) }); g.line([[-3.2, 0], [3.2, 0]], { c: 'ink', w: 2 }); g.line([[0, -2.2], [0, 3.4]], { c: 'soft', w: 1.5 }); g.line(range(61, (i) => { const t = -3.2 + (6.4 * i) / 60; return [t, (t * t) / 4]; }), { c: 'red', w: 2.5 }); g.dot([T, D], { r: 7, c: 'yellow' });
      }, true);
      const M = [T / 2, -1, D - (T * T) / 4, T / 2], F = lin(M), osc = D > (T * T) / 4, q = Math.sqrt(Math.abs((T * T) / 4 - D)), slow = T / 2 + (osc ? 0 : q);
      g.panel([206, 24, 184, 250], [-3, 3, -4, 4], () => {
        const S = range(8, (i) => [Math.cos((i * PI) / 4 + 0.3), Math.sin((i * PI) / 4 + 0.3)]), out = slow > 0.02 && (osc || D > 0), clip = at(0);
        S.forEach((s, i) => { const k = osc && Math.abs(T) < 0.03 ? 0.5 + i * 0.28 : out ? 0.35 : 2.8, P = run(F, [s[0] * k, s[1] * k], 9 * Math.max(0.02, clip), 260, 4.4), c = i % 2 ? 'blue' : 'green'; g.line(P, { c, w: 2 }); if (P.length > 14) { const j = Math.min(P.length - 2, out ? P.length - 30 > 3 ? P.length - 30 : 3 : 12), a = P[j], b = P[j + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; g.arrow(a, [a[0] + (0.35 * (b[0] - a[0])) / n, a[1] + (0.35 * (b[1] - a[1])) / n], { c, w: 2.5 }); } });
        if (!osc && q > 0.05) for (const s of [1, -1]) { const d = [1, -s * q], n = 5 / Math.hypot(...d); g.line([[-d[0] * n, -d[1] * n], [d[0] * n, d[1] * n]], { c: 'ink', w: 2, dash: true }); } g.dot([0, 0], { r: 4, c: 'ink' });
      }, true);
      hud(g); g.text('determinant', [14, 16], { align: 'left', size: 13, c: 'soft' }); g.text('trace', [190, 284], { align: 'right', size: 13, c: 'soft' }); g.text(D < -0.02 ? 'one in, one out' : Math.abs(T) < 0.03 && osc ? 'round for ever' : `${osc ? 'round and ' : 'straight '}${T < 0 ? 'in' : 'out'}`, [298, 284], { size: 14, bold: true, c: 'yellow' });
    },
  },
  '39.3': {
    title: 'Two starts a hair apart',
    beats: [
      { say: 'Three simple equations move this point. They are the Lorenz system, a tiny model of warm air. It never settles, and it never repeats itself.', move: 6 },
      { say: 'Now a second point, red, starts almost at the same place. For a long time you see only one.', move: 6 },
      { say: 'Then they part, and soon they have nothing to do with each other.', move: 4 },
      { say: 'Below is the gap between them, each line ten times the one below. On the whole it climbs along a straight line.', move: 3 },
      { say: 'Make the first gap smaller. How much later do they part when it is ten times smaller? And a hundred times?' },
    ],
    controls: [slider('e', 'first gap, powers of ten', -7, -1, 1, -5, (x) => `10⁻${'⁰¹²³⁴⁵⁶⁷'[-x]}`), slider('t', 'time', 0, 30, 0.1, 12, n1)],
    draw(g, at, v) {
      const end = at(4), e = 10 ** (end > 0 ? v.e : -3), A = runs(0), B = runs(e), t = end > 0 ? mix(22, v.t, end) : at(3) > 0 ? 22 : at(2) > 0 ? mix(9, 22, at(2)) : at(1) > 0 ? 9 * at(1) : 9 * at(0), k = Math.max(1, Math.min(3000, Math.round(t * 100))), low = Math.max(at(3), end), two = Math.max(at(1) > 0 ? 1 : 0, end), P = (q) => [q[0], q[2]], tail = Math.max(0, k - 900);
      g.panel([12, 8, 378, mix(280, 176, low)], [-24, 24, 0, 50], () => { g.line(A.slice(tail, k + 1).map(P), { c: 'blue', w: 1.8, o: 0.85 }); if (two) { g.line(B.slice(tail, k + 1).map(P), { c: 'red', w: 1.8, o: 0.75 }); g.dot(P(B[k]), { r: 7, c: 'red' }); } g.dot(P(A[k]), { r: 5, c: 'blue' }); }, true);
      if (low > 0) { const lg = (i) => Math.log10(Math.max(1e-8, Math.hypot(...A[i].map((x, j) => x - B[i][j])))); g.panel([34, 194, 356, 78], [0, 30, -8, 2], () => { for (const y of range(11, (i) => -8 + i)) g.line([[0, y], [30, y]], { c: 'soft', w: 0.8, o: 0.5 * low }); g.line(range(Math.floor(k / 6) + 1, (i) => [(i * 6) / 100, lg(i * 6)]), { c: 'yellow', w: 2.5, o: low }); }, true); hud(g); g.text('gap', [30, 200], { align: 'right', size: 12, c: 'yellow', o: low }); g.text('time', [390, 286], { align: 'right', size: 12, c: 'soft', o: low }); }
      hud(g); g.text(`time ${n1(k / 100)}`, [34, 286], { align: 'left', size: 13, c: 'soft', o: low });
    },
  },
};
