// Chapter 13: least squares as a perpendicular, what holding a predictor fixed does to a slope, and why near-copies cannot be told apart.
import { PIX, range, total, mean, fix, to, normals, during, mix, through } from './kit.js';

const slope = (ps) => { const mx = mean(ps.map((p) => p[0])), my = mean(ps.map((p) => p[1])), b = total(ps.map((p) => (p[0] - mx) * (p[1] - my))) / total(ps.map((p) => (p[0] - mx) ** 2)); return { b, at: (x) => my + b * (x - mx) }; };
// ---------- 13.1  A floor seen at a slant; the response stands off it. Coordinates are (along a, along b, height), with a and b at right angles on the floor.
const FOOT = [2.6, 1.9], TALL = 2.6;
// ---------- 13.2  Homes in three sizes. Within a size, each extra bedroom lowers the price; bigger homes have more bedrooms.
const SIZES = [['small', 'green'], ['medium', 'yellow'], ['large', 'red']], JIT = normals(1302, 24), HOMES = SIZES.flatMap((_, s) => range(0, 7).map((i) => ({ s, u: -0.8 + (1.6 * i) / 7, e: 7 * JIT[s * 8 + i] })));
// ---------- 13.3
const WOBBLE = range(0, 25).map((k) => normals(13300 + 7 * k, 2));

export default {
  13.1: {
    title: 'Least squares drops a perpendicular',
    beats: [
      { say: 'Take all the responses together as one arrow $y$, with one number for each case.' },
      { say: 'Each column of $X$ is an arrow too. Mixing two columns reaches every point of a flat floor, and nothing off it.' },
      { say: 'The responses are not on the floor, so no mixture gives them exactly. Try one: the red gap is the residual.' },
      { say: 'Move about the floor to shorten the gap. It is least when it stands straight up.', move: 4 },
      { say: 'That is the fit, $\\hat y$, the projection of $y$ on the floor. The residual is at right angles to every column, which is what $X^\\top e = 0$ says.' },
      { say: 'Any other mixture is the far end of a right-angled triangle, and the gap to it is the longest side. Lesson 13.12 works the best one out.' },
      { say: 'Move the mixture yourself. How does the gap squared exceed the least one?' },
    ],
    controls: [{ id: 'a', label: 'amount of column 1', min: 0, max: 5, step: 0.1, value: 4.2 }, { id: 'b', label: 'amount of column 2', min: 0, max: 4, step: 0.1, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const Q = (a, b, h = 0) => [40 + 49 * a + 26 * b, 232 - 31 * b + 4 * a - 48 * h], O = Q(0, 0), top = Q(...FOOT, TALL), foot = Q(...FOOT), floor = at(1), s = at(3) * 1.0, swirl = [0.8 * Math.sin(5 * s) * (1 - s), 0.9 * Math.sin(8 * s) * (1 - s)];
      const p = through([4.4, FOOT[0], 4.3, v.a], [at(3), at(5), at(6)]) + swirl[0], q = through([0.7, FOOT[1], 3.1, v.b], [at(3), at(5), at(6)]) + swirl[1], P = Q(p, q), off = Math.hypot(p - FOOT[0], q - FOOT[1]), gap2 = TALL ** 2 + off ** 2;
      range(0, 5).forEach((i) => g.line([Q(i, 0), Q(i, 4)], { c: 'faint', w: 1.5, upto: during(floor, i * 0.08, i * 0.08 + 0.6) })); range(0, 4).forEach((i) => g.line([Q(0, i), Q(5, i)], { c: 'faint', w: 1.5, upto: during(floor, i * 0.1, i * 0.1 + 0.6) }));
      g.arrow(O, Q(1.5, 0), { c: 'green', w: 3, o: floor }); g.arrow(O, Q(0, 1.5), { c: 'green', w: 3, o: floor }); g.text('column 1', [Q(1.1, 0)[0], Q(1.1, 0)[1] + 16], { size: 12, c: 'green', o: floor }); g.text('column 2', [Q(0, 1.5)[0] - 9, Q(0, 1.5)[1] - 6], { align: 'right', size: 12, c: 'green', o: floor });
      g.arrow(O, Q(FOOT[0] * at(0), FOOT[1] * at(0), TALL * at(0)), { c: 'ink', w: 3.5, o: Math.min(1, 5 * at(0)) }); g.text('y', [top[0] - 4, top[1] - 14], { size: 16, bold: true, o: at(0) });
      const tri = at(5); g.line([foot, P], { c: 'yellow', w: 3, o: tri }); g.line([top, foot], { c: 'blue', w: 3, o: at(4) }); g.arrow(O, foot, { c: 'blue', w: 3, o: at(4) });
      const e = 0.32, m = 1 / Math.max(1e-6, off), d = [(p - FOOT[0]) * m * e, (q - FOOT[1]) * m * e], ox = off > 0.4 ? d : [e, 0]; g.line([Q(FOOT[0], FOOT[1], e), Q(FOOT[0] + ox[0], FOOT[1] + ox[1], e), Q(FOOT[0] + ox[0], FOOT[1] + ox[1], 0)], { c: 'ink', w: 1.5, o: at(4) });
      g.line([P, top], { c: 'red', w: 3, upto: at(2), o: 1 - at(4) + tri }); g.dot(P, { c: 'red', r: 5, o: at(2) * (1 - at(4) + tri) }); g.dot(foot, { c: 'blue', r: 5, o: at(4) }); g.text('ŷ', [mix(O[0], foot[0], 0.7), mix(O[1], foot[1], 0.7) + 17], { size: 15, c: 'blue', bold: true, o: at(4) });
      const T = (t, y, c, o, bold) => g.text(t, [388, y], { align: 'right', size: 13, c, o, bold }); T(`gap squared ${fix(gap2, 1)}`, 22, 'red', at(2), true); T(`least ${fix(TALL ** 2, 1)}`, 41, 'blue', at(4)); T(`along the floor ${fix(off ** 2, 1)}`, 60, 'yellow', tri);
    },
  },
  13.2: {
    title: 'The same slope, with size held fixed',
    beats: [
      { say: 'Homes for sale: bedrooms across, price up. More bedrooms, higher price.' },
      { say: 'A line through them all says each extra bedroom goes with a much higher price.' },
      { say: 'Colour the homes by size. Large homes are dear, and they also have more bedrooms.' },
      { say: 'Now compare homes of one size only. More bedrooms means smaller rooms, and the price falls.' },
      { say: 'Slide the three groups together, taking out what size explains. The slope left is the coefficient with size held fixed.', move: 3.8 },
      { say: 'Both slopes are right. They answer different questions: all homes, or homes of equal size. Lesson 13.14 gives the exact rule between them.' },
      { say: 'Choose how far bedrooms go along with size. When do the two slopes agree?' },
    ],
    controls: [{ id: 't', label: 'bedrooms follow size', min: 0, max: 1, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 7, 44, 388), Y = to(100, 500, 250, 20), t = mix(1, v.t, at(6)), pull = at(4) * (1 - at(5)), raw = HOMES.map((h) => [3.5 + (h.s - 1) * 1.6 * t + h.u, 300 + (h.s - 1) * 95 - 24 * h.u + h.e]), mid = SIZES.map((_, s) => [0, 1].map((k) => mean(raw.filter((_, i) => HOMES[i].s === s).map((p) => p[k])))), all = [0, 1].map((k) => mean(raw.map((p) => p[k])));
      const show = raw.map((p, i) => p.map((c, k) => c - pull * (mid[HOMES[i].s][k] - all[k]))), one = slope(raw), hold = slope(raw.map((p, i) => p.map((c, k) => c - mid[HOMES[i].s][k]))).b;
      g.line([[44, 250], [388, 250]], { c: 'soft', w: 1.5 }); range(1, 6).forEach((m) => { g.line([[X(m), 247], [X(m), 253]], { c: 'soft', w: 1 }); g.text(String(m), [X(m), 264], { size: 12, c: 'soft' }); }); g.text('bedrooms', [388, 282], { align: 'right', size: 12, c: 'soft' }); g.line([[44, 20], [44, 250]], { c: 'soft', w: 1.5 }); range(1, 5).forEach((m) => g.text(String(100 * m), [38, Y(100 * m)], { align: 'right', size: 11, c: 'soft' })); g.text('£ thousand', [50, 12], { align: 'left', size: 12, c: 'soft' });
      const xs = raw.map((p) => p[0]), lo = Math.min(...xs) - 0.2, hi = Math.max(...xs) + 0.2; g.line([[X(lo), Y(one.at(lo))], [X(hi), Y(one.at(hi))]], { c: 'blue', w: 3, upto: at(1), o: 1 - 0.85 * pull });
      SIZES.forEach(([, c], s) => { const m = mid[s].map((w, k) => w - pull * (w - all[k])); g.line([[X(m[0] - 0.95), Y(m[1] - 0.95 * hold)], [X(m[0] + 0.95), Y(m[1] + 0.95 * hold)]], { c, w: 3, upto: at(3) }); });
      show.forEach((p, i) => { const P = [X(p[0]), Y(p[1])], o = during(at(0), i * 0.02, i * 0.02 + 0.4); g.dot(P, { c: 'ink', r: 4.5, o: o * (1 - at(2)) }); g.dot(P, { c: SIZES[HOMES[i].s][1], r: 4.5, o: at(2) }); });
      const T = (s, y, c, o, bold) => g.text(s, [384, y], { align: 'right', size: 13, c, o, bold }); T(`all homes: ${fix(one.b, 0)} a bedroom`, 214, 'blue', at(1), true); T(`equal size: ${fix(hold, 0)} a bedroom`, 233, 'ink', at(3), true); SIZES.forEach(([n, c], s) => g.text(n, [60, 74 - 18 * s], { align: 'left', size: 13, c, o: at(2), bold: true }));
    },
  },
  13.3: {
    title: 'Two predictors that nearly agree',
    beats: [
      { say: 'Two columns, drawn as arrows, and a target to reach by mixing them.' },
      { say: 'Go some way along the first, then some way along the second. The two amounts are the coefficients.' },
      { say: 'New data would move the target a little. While the columns point apart, the amounts change only a little.' },
      { say: 'Now let the columns point almost the same way (multicollinearity). The same small moves in the target need very different amounts.', move: 3.8 },
      { say: 'Each dot on the right is one pair of amounts. They spread along a line: more of one, less of the other. Lesson 13.15 measures by how much.' },
      { say: 'Set the angle between the columns. The target is as well reached as ever, so what is lost?' },
    ],
    controls: [{ id: 'd', label: 'angle, degrees', min: 12, max: 90, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true); const deg = through([80, 16, v.d], [at(3), at(5)]), th = (deg * Math.PI) / 180, mid = Math.PI / 4, u = [Math.cos(mid - th / 2), Math.sin(mid - th / 2)], w = [Math.cos(mid + th / 2), Math.sin(mid + th / 2)], O = [26, 262], k = 62, P = ([a, b]) => [O[0] + k * a, O[1] - k * b], amounts = ([a, b]) => { const D = u[0] * w[1] - u[1] * w[0]; return [(a * w[1] - b * w[0]) / D, (u[0] * b - u[1] * a) / D]; };
      const goal = [1.9, 1.9], ts = WOBBLE.map((z) => goal.map((c, i) => c + 0.11 * z[i])), n = at(2), [a, b] = amounts(goal), s1 = during(at(1), 0, 0.5), s2 = during(at(1), 0.5, 1), A = u.map((c) => c * a), at2 = A.map((c, i) => c * s1 + w[i] * b * s2);
      g.arrow(O, P(u), { c: 'green', w: 4, o: during(at(0), 0, 0.4) }); g.arrow(O, P(w), { c: 'yellow', w: 4, o: during(at(0), 0.2, 0.6) }); g.text('1', [P(u)[0] + 4, P(u)[1] + 15], { size: 13, c: 'green', bold: true, o: at(0) }); g.text('2', [P(w)[0] - 13, P(w)[1] - 2], { size: 13, c: 'yellow', bold: true, o: at(0) });
      ts.forEach((t, i) => { const o = during(n, i / 40, i / 40 + 0.3), q = amounts(t), E = u.map((c) => c * q[0]); g.line([O, P(E), P(t)], { c: 'soft', w: 1, o: o * 0.35 }); g.dot(P(t), { c: 'red', r: 2.5, o: o * 0.8 }); });
      g.line([O, P(A.map((c) => c * s1))], { c: 'green', w: 2.5, o: s1 > 0 ? 1 : 0 }); g.line([P(A), P(at2)], { c: 'yellow', w: 2.5, o: s2 > 0 ? 1 : 0 }); g.dot(P(goal), { c: 'red', r: 6, o: during(at(0), 0.5, 1) }); g.text('target', [P(goal)[0], P(goal)[1] - 27], { size: 12, c: 'red', o: during(at(0), 0.5, 1) });
      const bx = 226, by = 226, side = 156, S = side / 5, R = ([p, q]) => [bx + S * (p + 1), by - S * (q + 1)], on = at(2); g.line([[bx, R([0, 0])[1]], [bx + side, R([0, 0])[1]]], { c: 'soft', w: 1.5, o: on }); g.line([[R([0, 0])[0], by], [R([0, 0])[0], by - side]], { c: 'soft', w: 1.5, o: on });
      g.text('amount of 1', [bx + side, R([0, 0])[1] + 13], { align: 'right', size: 12, c: 'green', o: on }); g.text('amount of 2', [R([0, 0])[0], by - side - 12], { size: 12, c: 'yellow', o: on }); const qs = ts.map(amounts); qs.forEach((q, i) => { if (Math.max(...q) < 4 && Math.min(...q) > -1) g.dot(R(q), { c: 'red', r: 3.2, o: during(n, i / 40, i / 40 + 0.3) * 0.85 }); });
      const sd = (xs) => Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2))); g.line([R([-0.4, 2 * a + 0.4]), R([2 * a - 0.05, 0.05])], { c: 'blue', w: 2, dash: true, o: at(4) }); g.text(`${fix(deg, 0)}° apart`, [26, 18], { align: 'left', size: 14, bold: true, o: at(0) }); g.text(`first amount ± ${fix(2 * sd(qs.map((q) => q[0])), 1)}`, [388, 262], { align: 'right', size: 13, c: 'green', bold: true, o: on }); g.text(`sum of the two ± ${fix(2 * sd(qs.map((q) => q[0] + q[1])), 1)}`, [388, 281], { align: 'right', size: 13, c: 'blue', bold: true, o: at(4) });
    },
  },
};
