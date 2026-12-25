// Chapter 35, third pass: boxes whose shared faces cancel, a net lifted into a dome, and force along a bending path.
import { shade, space } from '../space.js';
import { clamp, mix, slider, range, n0, n1, n2, hud } from './lib.js';

const TURN = -28, TILT = 0.42;

export default {
  '35.4': {
    title: 'What leaves a solid leaves its skin', orbit: true,
    beats: [
      { say: 'A small box in a stream that gets faster to the right. More water leaves on the right than comes in on the left.' },
      { say: 'What it lets out in all is the spread of the flow, $P_x$, times its volume. The box gives off water as if it had a spring inside.' },
      { say: 'A second box beside it. What leaves the first through the shared face is just what enters the second.', move: 4 },
      { say: 'Push them together. Out of one and into the other cancel, so the pair lets out only what passes its own skin.', move: 4 },
      { say: 'Build a whole solid out of boxes. Every inner face cancels in the same way, whichever way it faces.', move: 4 },
      { say: 'So all the spread inside, added up, comes out through the skin: $\\iiint_V \\operatorname{div}\\mathbf F\\,dV = \\iint_{\\partial V} \\mathbf F \\cdot \\mathbf n\\,dS$. This is the divergence theorem.' },
      { say: 'Change how the flow spreads and how long the solid is. Both totals are worked out separately. Do they ever differ?' },
    ],
    controls: [slider('p', 'faster to the right', -1, 1, 0.1, 0.6, n1), slider('q', 'faster upwards', -1, 1, 0.1, -0.4, n1), slider('n', 'boxes in a row', 1, 4, 1, 4, n0)],
    draw(g, at, v) {
      const end = at(6), solid = Math.max(at(4), end), p = mix(0.5, v.p, end), q = mix(0, v.q, end), n = end > 0.5 ? Math.round(v.n) : solid > 0 ? 4 : at(2) > 0 ? 2 : 1, gap = solid > 0 ? 0.3 * (1 - at(4)) : 0.9 * at(2) * (1 - at(3)), rows = solid > 0 ? 2 : 1, F = (x) => 0.35 + p * x, U = (z) => q * z, big = solid > 0, scale = big ? [-2, 4.6, -1, 3.4] : [-0.4 - 0.9 * (1 - at(2)), 3.5 - 0.9 * (1 - at(2)), -0.8, 1.5], k = 0.55;
      g.panel([6, 10, 388, 226], scale, () => {
        const G = space(g, TURN, TILT, v, { far: 60, about: [big ? 0.7 + (gap * n) / 2 : (n + gap) / 2, rows / 2, rows / 2] }), arrow = (a, d, o) => G.arrow(a, a.map((t, i) => t + d[i]), { w: 3, ...o }), x0 = big ? -n / 2 + 0.7 : 0, X = (i) => x0 + i * (1 + gap);
        for (let j = rows - 1; j >= 0; j--) for (let l = 0; l < rows; l++) for (let i = 0; i < n; i++) G.box([1, 0, 0], [0, 1, 0], [0, 0, 1], { p: [X(i), j * (1 + gap), l * (1 + gap)], c: 'blue', w: 1.5, o: big ? clamp(at(4) * 8 - i - j - l + 1) || (i + j + l === 0 ? 1 : 0) : i ? clamp(at(2) * 2) : 1, fill: big ? 0.07 : 0.16 });
        const face = (i, l, out, col, o, part) => { const x = X(i) + (part > 0 ? 1 : 0), m = [x, 0.5, l * (1 + gap) + 0.5], d = k * out * Math.max(0.02, at(0)); if (o > 0) arrow(m, [d, 0, 0], { c: col, o }); };
        for (let l = 0; l < rows; l++) for (let i = 0; i < n; i++) { const shown = big ? at(4) : i ? at(2) : 1, inner = (1 - (big ? at(4) : at(3))) * shown, last = i === n - 1, first = i === 0; face(i, l, F(i), first ? 'yellow' : 'red', first ? shown : inner, 0); face(i, l, F(i + 1), last ? 'yellow' : 'green', last ? shown : inner, 1); }
        if (end > 0 && Math.abs(q) > 0.05) for (let i = 0; i < n; i++) arrow([X(i) + 0.5, 0.6, rows], [0, 0, 0.35 * U(rows)], { c: 'yellow', o: end }); G.done();
      }, false);
      hud(g); const V = n * rows * rows, inside = (p + q) * V, skin = (F(n) - F(0)) * rows * rows + (U(rows) - U(0)) * n * rows, small = !big;
      if (small) { g.text(`in on the left ${n2(F(0))}`, [20, 256], { align: 'left', size: 13, c: 'yellow' }); g.text(n > 1 ? `across the shared face ${n2(F(1))}` : `out on the right ${n2(F(1))}`, [380, 256], { align: 'right', size: 13, c: n > 1 ? 'soft' : 'yellow' }); g.text(n > 1 ? `the pair lets out ${n2(F(2) - F(0))}` : `the box lets out ${n2(F(1) - F(0))} = spread × volume`, [200, 281], { size: 14, bold: true, o: n > 1 ? at(3) : at(1) }); }
      else { g.text(`spread × volume, inside: ${n2(inside)}`, [20, 256], { align: 'left', size: 14, c: 'blue', o: Math.max(at(5), end) }); g.text(`flux through the skin: ${n2(skin)}`, [20, 280], { align: 'left', size: 14, bold: true, c: 'yellow', o: at(4) }); g.text(`${V} boxes`, [380, 280], { align: 'right', size: 13, c: 'soft', o: at(4) }); }
    },
  },
  '35.5': {
    title: 'A net, its rim, and any dome between', orbit: [-20, 35],
    beats: [
      { say: 'A flat net lies in a flow. Walk once round each mesh, all the same way, and note how much the flow pushes you along.', move: 4 },
      { say: 'On every inner thread two walks run in opposite directions, so their pushes cancel. Only the walk round the rim is left.', move: 4 },
      { say: 'Now lift the net into a dome. The rim stays where it is, and the threads are still shared. So they still cancel.', move: 4 },
      { say: 'Round one mesh the push is the spin of the flow across that mesh times its area. Bright meshes have more of it.' },
      { say: 'So the spin through the whole dome is the walk round its rim: $\\oint_{C} \\mathbf F \\cdot d\\mathbf r = \\iint_S \\operatorname{curl}\\mathbf F \\cdot \\mathbf n\\,dS$. This is Stokes\' theorem.' },
      { say: 'Pull the dome up, down or sideways. Each mesh changes. Which number does not, and why can it not?' },
    ],
    controls: [slider('h', 'height', -0.8, 1.6, 0.05, 1.3, n2), slider('s', 'pulled sideways', -0.8, 0.8, 0.05, 0.4, n2)],
    draw(g, at, v) {
      const end = at(5), h = mix(1 * at(2), v.h, end), sh = v.s * end, m = 6, W = (x, y) => (1 - x * x) * (1 - y * y), P = (x, y) => [x + sh * W(x, y), y, h * W(x, y)], C = [0.6, 0.5, 1], u = (i) => -1 + (2 * i) / m, Z = (p) => [1.55 * p[0], 1.55 * p[1], 1.25 * p[2]], G = space(g, 24, 0.55, v, { about: [0, 0, 0.3] });
      const flux = (i, j) => { let s = 0; const N = 4, d = 2 / m / N; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const x = u(i) + (a + 0.5) * d, y = u(j) + (b + 0.5) * d, e = 1e-3, A = P(x + e, y).map((t, k) => (t - P(x - e, y)[k]) / (2 * e)), B = P(x, y + e).map((t, k) => (t - P(x, y - e)[k]) / (2 * e)); s += (C[0] * (A[1] * B[2] - A[2] * B[1]) + C[1] * (A[2] * B[0] - A[0] * B[2]) + C[2] * (A[0] * B[1] - A[1] * B[0])) * d * d; } return s; };
      let total = 0, down = false; const bright = Math.max(at(3), end), loops = 1 - at(1), draw = at(0);
      g.panel([10, 8, 380, 232], [-2.6, 2.6, -1.75, 1.95], () => {
        const F = range(m, (i) => range(m, (j) => flux(i, j))); F.flat().forEach((f) => { total += f; down ||= f < 0; });
        G.surface((s, t) => Z(P(2 * s - 1, 2 * t - 1)), { nu: 4 * m, nv: 4 * m, o: draw, lo: 0.6, paint: (s, t) => { const f = F[Math.floor(s * m)][Math.floor(t * m)]; return shade(f >= 0 ? 'blue' : 'red', mix(0.36, clamp(0.16 + 5 * Math.abs(f)), bright)); } });
        for (let i = 0; i <= m; i++) for (const q of [(t) => [u(i), t], (t) => [t, u(i)]]) G.line(range(25, (k) => Z(P(...q(-1 + k / 12)))), { c: 'blue', w: 1.3, o: draw, lift: 0.17 });
        if (loops > 0) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) if (draw * m * m > (m - 1 - j) * m + i) { const x = (u(i) + u(i + 1)) / 2, y = (u(j) + u(j + 1)) / 2, w = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => Z(P(x + (0.72 * a) / m, y + (0.72 * b) / m))); G.line([...w, w[0]], { c: 'green', w: 1.8, o: loops, lift: 0.1 }); G.arrow(w[0], w[1], { c: 'green', w: 1.6, o: loops, lift: 0.12 }); }
        const rim = [...range(m, (i) => [u(i), -1]), ...range(m, (i) => [1, u(i)]), ...range(m, (i) => [u(m - i), 1]), ...range(m + 1, (i) => [-1, u(m - i)])].map(([x, y]) => Z(P(x, y))), o = at(1); G.line(rim, { c: 'yellow', w: 4.5, o, lift: 0.32 }); for (const [a, b] of [[-0.2, -1], [0.2, 1]]) G.arrow(Z([a, b, 0]), Z([a + (b < 0 ? 0.4 : -0.4), b, 0]), { c: 'yellow', w: 4.5, o, lift: 0.36 }); const go = at(4) * (1 - end); if (go > 0 && go < 1) { const s = go * 4 * m, k = Math.floor(s); G.dot(mix(rim[k], rim[k + 1], s - k), { r: 8, c: 'ink', lift: 0.3 }); } G.done();
      }, false);
      hud(g); g.text('walk round the rim: 4.00', [20, 258], { align: 'left', size: 14, bold: true, c: 'yellow', o: at(1) }); g.text(`spin through all meshes: ${n2(total)}`, [20, 281], { align: 'left', size: 14, bold: true, c: 'blue', o: bright }); if (down) g.text('red: spin going down', [382, 258], { align: 'right', size: 12, c: 'red', o: Math.max(at(2), end) });
    },
  },
  '35.6': {
    title: 'Force along a bending path',
    beats: [
      { say: 'A force acts everywhere, and you walk a bending path through it. How much does it help you on the way?' },
      { say: 'Cut the path into straight steps. On each one the force is nearly the same all along.' },
      { say: 'Only the part of the force along the step counts. Green pushes you on, red holds you back. The part across does nothing.' },
      { say: 'Force along the step times the length of the step: that is the work on this step. Walk the path, as the pink dot does, and add them up.', move: 5 },
      { say: 'With more and shorter steps the total settles. Its limit is the line integral $\\int_C \\mathbf F \\cdot d\\mathbf r$.', move: 5 },
      { say: 'Bend the path between the same two ends. The work changes. What does that say about this force?' },
    ],
    controls: [slider('b', 'bend', -1, 1.4, 0.05, 1, n2), slider('n', 'steps', 2, 40, 1, 12, n0)],
    draw(g, at, v) {
      const end = at(5), b = mix(-0.9, v.b, end), n = end > 0.5 ? Math.round(v.n) : at(4) > 0 ? Math.round(mix(8, 40, at(4))) : 8, F = (x, y) => [0.9 - 0.55 * y, 0.5 * x], R = (t) => [-2 + 4 * t, b * Math.sin(Math.PI * t) + 0.55 * Math.sin(2 * Math.PI * t)], done = end > 0 || at(4) > 0 ? 1 : at(3), st = range(n, (i) => { const a = R(i / n), c = R((i + 1) / n), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], f = F(...m), d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(...d); return { a, c, m, f, d, l, w: f[0] * d[0] + f[1] * d[1] }; }), part = at(2), sum = [0]; st.forEach((s) => sum.push(sum.at(-1) + s.w)); const k = Math.round(done * n);
      g.panel([8, 10, 258, 232], [-2.5, 2.6, -2.1, 2.3], () => {
        for (const x of range(8, (i) => -2.2 + 0.64 * i)) for (const y of range(7, (i) => -1.8 + 0.62 * i)) { const [p, q] = F(x, y); g.arrow([x, y], [x + 0.26 * p, y + 0.26 * q], { c: 'soft', w: 1.3, o: 0.5 * at(0) }); }
        g.line(range(121, (i) => R(i / 120)), { c: 'blue', w: 3, o: 1 - 0.7 * at(1) }); st.forEach((s) => { g.line([s.a, s.c], { c: 'blue', w: 3, o: at(1) }); if (n <= 16) { g.dot(s.a, { r: 3, c: 'blue', o: at(1) }); g.arrow(s.m, [s.m[0] + 0.5 * s.f[0], s.m[1] + 0.5 * s.f[1]], { c: 'yellow', w: 2, o: at(1) * (1 - 0.6 * part) }); } const u = (0.5 * s.w) / s.l / s.l; g.line(n > 16 ? [s.a, s.c] : [s.m, [s.m[0] + u * s.d[0], s.m[1] + u * s.d[1]]], { c: s.w > 0 ? 'green' : 'red', w: 5, o: part }); });
        g.dot(R(0), { r: 6, c: 'ink' }); g.dot(R(1), { r: 6, c: 'ink' }); g.dot(R(k / n), { r: 7, c: 'pink', o: at(3) });
      }, false);
      g.panel([282, 24, 108, 206], [-0.03, 1.03, -1.5, 6.5], () => { g.line([[0, 0], [1, 0]], { c: 'soft', w: 1.5, o: at(3) }); st.slice(0, k).forEach((s, i) => g.poly([[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, sum[i + 1]], [i / n, sum[i + 1]]], { c: s.w > 0 ? 'green' : 'red', w: 0, fill: 0.75, o: at(3) })); }, true);
      hud(g); g.text('work so far', [336, 16], { size: 13, c: 'soft', o: at(3) }); g.text(`work ${n2(sum[k])} in ${n} steps`, [20, 270], { align: 'left', size: 15, bold: true, c: 'green', o: at(3) });
    },
  },
};
