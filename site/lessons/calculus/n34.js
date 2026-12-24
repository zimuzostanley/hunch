// Chapters 34 and 39, third pass: a bell-shaped hill cut two ways, and a bent flow that is straight from close by.
import { clamp, mix, slider, range, n1, n2, n3, hud, path, PI } from './lib.js';

const B = (r) => Math.exp(-r * r), SX = 52, SY = 18, SH = 118;
const q = (x, y, h = 0) => [200 + SX * x, 182 - SY * y - SH * h];
/** The pendulum with friction: angle and speed. Rest points at (0, 0) and (pi, 0). */
const PEND = (t, [x, y]) => [y, -Math.sin(x) - 0.25 * y], LIN = [(t, [x, y]) => [y, -x - 0.25 * y], (t, [x, y]) => [y, x - 0.25 * y]];
const trackMemo = new Map(); const track = (F, k, s, h, n) => { const key = `${k}|${s.join()}|${h}`; if (!trackMemo.has(key)) { if (trackMemo.size > 400) trackMemo.clear(); trackMemo.set(key, path(F, s, h, n).map((p) => [p[1], p[2]])); } return trackMemo.get(key); };

export default {
  '34.4': {
    title: 'The bell curve needs a second dimension',
    beats: [
      { say: 'The area $I$ under $e^{-x^2}$, all the way in both directions. No formula has this slope, so there is nothing to put the limits into.' },
      { say: 'So build a hill: at the point $(x, y)$ make the height $e^{-x^2} e^{-y^2}$. Cut straight, each slice is the bell curve again, only lower.', move: 5 },
      { say: 'Its slices have the areas $I e^{-y^2}$, and adding these gives $I \\cdot I$. So the hill has the volume $I^2$.' },
      { say: 'But $e^{-x^2} e^{-y^2} = e^{-r^2}$: the height depends only on the distance from the middle. The hill is round. So cut it into rings.', move: 4 },
      { say: 'Unroll a ring: a thin slab, $2\\pi r$ long and $e^{-r^2}$ high. The factor $r$ comes from going round.', move: 4 },
      { say: 'Now the slope formula exists: $2\\pi r e^{-r^2}$ is the slope of $-\\pi e^{-r^2}$. All rings together have the area $\\pi$.', move: 4 },
      { say: 'So $I^2 = \\pi$, and $I = \\sqrt\\pi$. Move the edge $R$: how much of the hill lies within 1 of the middle?' },
    ],
    controls: [slider('R', 'edge $R$', 0.05, 2.6, 0.05, 1, n2)],
    draw(g, at, v) {
      const end = at(6), hill = at(1), round = Math.max(at(3), end), un = at(4) * (1 - at(5)) * (1 - end), sum = Math.max(at(5), end), r0 = end ? v.R : mix(2.4, 0.8, at(3));
      hud(g);
      const up = (1 - sum), o1 = 1 - hill * 0; if (sum < 1) {
        const slices = range(13, (i) => 1.8 - 0.3 * i), base = range(49, (i) => -2.4 + 0.1 * i);
        if (round < 1) slices.forEach((y, i) => { const o = (y === slices[6] ? 1 : clamp(hill * 13 - Math.abs(i - 6) * 1.6)) * (1 - round) * o1; if (o <= 0) return; const pts = base.map((x) => q(x, y * hill, B(x) * B(y * hill))); const sweep = at(2) > 0 && !round ? Math.abs(i - (12 * at(2))) < 0.6 : false; g.poly([...pts, q(2.4, y * hill), q(-2.4, y * hill)], { c: sweep ? 'yellow' : 'blue', w: 1.6, fill: sweep ? 0.7 : 0.16, o: o * Math.max(0.05, i === 6 ? Math.max(at(0), 0.05) : 1) }); });
        if (round > 0) { range(13, (i) => 2.4 - 0.2 * i).forEach((r) => g.line(range(61, (k) => q(r * Math.cos((2 * PI * k) / 60), r * Math.sin((2 * PI * k) / 60), B(r))), { c: 'blue', w: 1.5, o: round * up * 0.8 * (un > 0 ? 1 - 0.75 * un : 1) }));
          const ring = (h, o) => g.line(range(61, (k) => { const a = -PI / 2 + ((2 * PI * k) / 60), m = un, x = mix(r0 * Math.cos(a), (r0 * (2 * PI * k)) / 60 - PI * r0, m), y = r0 * Math.sin(a) * (1 - m); return q(x, y, h * 1); }), { c: 'yellow', w: 3, o }); const top = ring; top(B(r0), round * up); top(0, round * up); if (un > 0.5) { const w = PI * r0, a = q(-w, 0, B(r0)), b = q(w, 0, 0); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1], { c: 'yellow', w: 2, fill: 0.5, o: (un - 0.5) * 2 }); } else range(20, (k) => (2 * PI * k) / 20).forEach((a) => g.line([q(r0 * Math.cos(a), r0 * Math.sin(a), 0), q(r0 * Math.cos(a), r0 * Math.sin(a), B(r0))], { c: 'yellow', w: 1.5, o: round * up * 0.7 * (1 - 2 * un) })); }
      }
      if (sum > 0) { const R = end ? v.R : 2.7 * at(5), f = (r) => 2 * PI * r * B(r); g.panel([40, 20, 330, 190], [0, 2.8, 0, 2.95], () => { g.area(f, 0, R, { c: 'yellow', fill: 0.5, o: sum }); g.plot(f, 0, 2.8, { c: 'yellow', w: 3, o: sum }); g.line([[0, 0], [2.8, 0]], { c: 'soft', w: 1.5, o: sum }); if (end) g.line([[R, 0], [R, f(R)]], { c: 'ink', w: 2.5 }); }, true); hud(g); [1, 2].forEach((r) => g.text(String(r), [40 + (330 * r) / 2.8, 224], { size: 12, c: 'soft', o: sum })); g.text('distance r from the middle', [290, 224], { size: 12, c: 'soft', o: 0 }); }
      hud(g); const s = PI * (1 - B(r0)); g.tex('I = \\;?', [20, 258], { align: 'left', size: 17, o: at(0) * (1 - at(2)) }); g.tex('\\text{volume} = I \\cdot I', [20, 258], { align: 'left', size: 17, c: 'blue', o: at(2) * (1 - sum) }); g.text(`ring at ${n2(r0)}: ${n2(2 * PI * r0)} round, ${n2(B(r0))} high`, [386, 258], { align: 'right', size: 13.5, c: 'yellow', o: at(3) * (1 - sum) });
      g.text(end ? `inside ${n2(r0)}: volume ${n3(s)}` : 'all rings: π', [20, 258], { align: 'left', size: 15, bold: true, c: 'yellow', o: sum }); g.text(`share ${n0p(s / PI)}`, [386, 258], { align: 'right', size: 15, bold: true, c: 'green', o: end }); g.tex('I^2 = \\pi,\\quad I = \\sqrt\\pi \\approx 1.77', [20, 283], { align: 'left', size: 15, o: end });
    },
  },
  '39.4': {
    title: 'From close by, a bent flow is linear',
    beats: [
      { say: 'A pendulum with friction: angle to the right, speed upwards. The law contains a sine, so no matrix gives it. Yet two points are at rest.', move: 5 },
      { say: 'Go close to the hanging position. There $\\sin x$ is as good as $x$. Put $x$ in its place, and the law is linear.', move: 6 },
      { say: 'The dashed yellow paths belong to that linear law. Far out they were wrong. From close by the two flows fall together: a spiral inwards.' },
      { say: 'Now the other rest: the pendulum on its head. There $\\sin x$ falls, with the slope $-1$. The same trick gives another matrix.', move: 6 },
      { say: 'This one is a saddle: in along one line, out along another. So the pendulum can hardly be made to stay up there.' },
      { say: 'The matrix holds the partial derivatives at the point. Its trace and determinant sort the rest point, although the law is not linear. This is the theorem of Hartman and Grobman. It needs eigenvalues with a real part that is not 0.' },
      { say: 'Choose a rest point and move closer. At what distance would you trust the matrix?' },
    ],
    controls: [slider('w', 'rest point', 0, 1, 1, 0, (w) => (w > 0.5 ? 'top' : 'low')), slider('z', 'closer', 0, 1, 0.01, 0.2, (z) => `×${n1(20 ** z)}`)],
    draw(g, at, v) {
      const end = at(6), k = end ? Math.round(v.w) : at(3) > 0 ? 1 : 0, z = end ? mix(1, v.z, end) : k ? at(3) : at(2) > 0 ? (at(2) < 0.4 ? 1 - at(2) / 0.4 : (at(2) - 0.4) / 0.6) : at(1), S = 20 ** z, wide = !end && at(1) <= 0, c = wide ? PI / 2 : k ? PI : mix(PI / 2, 0, clamp(end ? 1 : at(1) * 2.5)), X = (wide ? 3.6 : mix(3.6, 2.2, clamp(end ? 1 : (k ? 1 : at(2) > 0 ? 1 : at(1) * 2)))) / S, Y = (X * 214) / 372, F = PEND, o = wide ? at(0) : 1;
      const lin = Math.max(end, k ? at(3) : at(2) * 5), starts = k ? [[-1, -0.6], [-1, 0.2], [-1, 1.4], [1, 0.6], [1, -0.2], [1, -1.4], [-0.45, 0.9], [0.45, -0.9]].map(([a, b]) => [a * X, b * Y]) : [[-1, 0.5], [0.9, 0.9], [1, -0.4], [-0.75, -0.95]].map(([a, b]) => [a * X, b * Y]);
      const h = 0.03, n = k ? 190 : 420; let gap = 0;
      g.panel([14, 12, 372, 214], [c - X, c + X, -Y, Y], () => {
        g.line([[c - X, 0], [c + X, 0]], { c: 'soft', w: 1.2 }); if (wide) { [[-1.9, 1.9], [-1.2, 1.9], [-0.2, 1.9], [0.9, 1.9], [5.1, -1.9], [4.3, -1.9], [3.3, -1.9], [2.3, -1.9], [3.05, 0], [3.25, 0]].forEach((s) => g.line(track(F, 'P', s, h, 420), { c: 'blue', w: 2, upto: at(0) })); g.dot([0, 0], { r: 6, c: 'green', o }); g.dot([PI, 0], { r: 6, c: 'red', o }); return; }
        const m = k ? PI : 0; for (const s of starts) { const A = track(F, `P${k}`, [m + s[0], s[1]], h, n), L = path(LIN[k], s, h, n).map((p) => [m + p[1], p[2]]); for (let i = 0; i <= n; i++) { const [a, b] = L[i]; if (Math.abs(a - m) > X || Math.abs(b) > Y) break; gap = Math.max(gap, Math.hypot(A[i][0] - a, A[i][1] - b) / X); } g.line(A, { c: 'blue', w: 2.5 }); g.line(L, { c: 'yellow', w: 2, dash: true, o: lin }); }
        if (k && (at(4) > 0 || end)) { const d = Math.sqrt(1 + 0.25 * 0.25 / 4), a1 = -0.125 + d, a2 = -0.125 - d; for (const a of [a1, a2]) g.line([[PI - 2 * X, -2 * X * a], [PI + 2 * X, 2 * X * a]], { c: 'pink', w: 2, o: end || at(4) }); }
        g.dot([0, 0], { r: 6, c: 'green' }); g.dot([PI, 0], { r: 6, c: 'red' });
      }, true);
      hud(g); if (wide) { g.text('green: hanging', [20, 262], { align: 'left', size: 14, c: 'green', o }); g.text('red: upside down', [150, 262], { align: 'left', size: 14, c: 'red', o }); g.text('angle', [382, 240], { align: 'right', size: 12.5, c: 'soft' }); }
      else { g.text(`×${n1(S)}`, [20, 248], { align: 'left', size: 14, c: 'soft' }); g.text(`largest gap: ${n1(100 * gap)}% of the window`, [386, 248], { align: 'right', size: 14, bold: true, c: gap < 0.03 ? 'green' : 'red', o: k || end ? 1 : at(2) * 5 }); const M = Math.max(at(5), end); g.tex(k ? '\\begin{pmatrix} 0 & 1 \\\\ 1 & -0.25 \\end{pmatrix}' : '\\begin{pmatrix} 0 & 1 \\\\ -1 & -0.25 \\end{pmatrix}', [20, 278], { align: 'left', size: 12.5, o: M }); g.text(`trace -0.25, determinant ${k ? '-1: a saddle' : '1: a spiral inwards'}`, [386, 278], { align: 'right', size: 13, o: M }); }
    },
  },
};
function n0p(x) { return `${Math.round(100 * x)}%`; }
