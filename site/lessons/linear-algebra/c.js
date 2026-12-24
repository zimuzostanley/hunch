// Lessons for chapters 21 to 30 added in the second pass.
import { O, RAD, V, add, ap, area, by, clamp, dot, during, grab, grip, hud, len, mat, mix, mm, n1, n2, note, ray, rot, seeded, slider, sub, through } from './lib.js';

const B21 = [-1, 6.5, -1.2, 4.425], turn = (p) => [p[1], -p[0]];
const para = (o, u, v) => [o, add(o, u), add(add(o, u), v), add(o, v)];
const FLAG = [[0, 0], [0.4, 0], [0.4, 0.8], [0.9, 0.8], [0.9, 1.2], [0.4, 1.2], [0.4, 1.6], [1.2, 1.6], [1.2, 2], [0, 2]];

export default {
  21.1: {
    title: 'A determinant splits one column at a time', view: B21,
    beats: [
      { say: 'Two parallelograms, end to end. They share the pink side $\\vec v$. One stands on the green side, the other on the blue.' },
      { say: 'Now a single parallelogram that takes the short cut: its side is green plus blue.' },
      { say: 'It loses the triangle under the short cut and gains the same triangle at the top. Slide one onto the other, along $\\vec v$.', move: 4 },
      { say: 'So the areas add: $\\det(\\vec p + \\vec q, \\vec v) = \\det(\\vec p, \\vec v) + \\det(\\vec q, \\vec v)$. The determinant is linear in one column while the other is held still.' },
      { say: 'Turn blue until it is parallel to pink. Its parallelogram is flat and adds nothing. That is why adding a multiple of one column to another is free.', move: 4 },
      { say: 'Turn it further and it has the opposite orientation: a negative area, taken away from the green one.', move: 3 },
      { say: 'Drag the corners. Where can blue end without changing the total at all?' },
    ],
    state: { p: [2.6, 0.2], s: [4.2, 1.2] }, drag: [grab('p', [0.6, 5.8, -0.8, 2.2]), grab('s', [0.6, 5.8, -0.8, 2.6])],
    draw(g, at, v) {
      const end = at(6), w = [0.5, 1.7], p = mix([2.6, 0.2], v.p, end), q0 = mix(mix([1.6, 1], [0.35, 1.19], at(4)), [-0.9, 0.9], at(5)), s = mix(add([2.6, 0.2], q0), v.s, end), q = sub(s, p), free = Math.abs(area(q, w)) < 0.05, slide = at(2) * (1 - at(3));
      g.grid(undefined, { c: 'faint', o: 0.5, n: 9 });
      g.poly(para(O, p, w), { c: 'green', fill: 0.3, o: at(0), w: 1.5 }); g.poly(para(p, q, w), { c: area(q, w) < -0.02 ? 'red' : 'blue', fill: 0.3, o: at(0), w: 1.5 });
      g.poly(para(O, s, w), { c: 'yellow', fill: 0.06 + 0.14 * at(3), o: at(1), w: 2.5 });
      if (slide > 0) g.poly([O, p, s].map((x) => add(x, by(during(at(2), 0.25, 1), w))), { c: 'ink', fill: 0.4, o: Math.min(1, slide * 4), w: 1.5 });
      g.arrow(O, w, { c: 'pink', w: 4, upto: at(0) }); g.arrow(O, p, { c: 'green', w: 4, upto: at(0) }); g.arrow(p, s, { c: 'blue', w: 4, upto: at(0) }); g.arrow(O, s, { c: 'yellow', w: 3, upto: at(1) });
      grip(g, p, end, 'green'); grip(g, s, end, 'blue');
      note(g, `${n2(area(p, w))} ${area(q, w) < 0 ? '-' : '+'} ${n2(Math.abs(area(q, w)))} = ${n2(area(s, w))}`, 386, 278, 170, { align: 'right', o: at(3), c: free ? 'yellow' : 'ink' });
    },
  },
  21.2: {
    title: 'Why determinants multiply', view: [-3.8, 4.2, -2.5, 3.5],
    beats: [
      { say: 'A flag of area 1.6. Its shape lets you see if the plane is ever turned over.' },
      { say: 'Apply $B$, with determinant 1.5. Every tile of the grid grows by the same factor, so the flag does too, whatever its shape.', move: 4 },
      { say: 'Now apply $A$ to the result. It multiplies every area by its own factor, $-1$, and doesn’t care that this one has been stretched already.', move: 4 },
      { say: 'Two factors, one after the other: $\\det(AB) = \\det A \\det B$. The entries never came into it.' },
      { say: 'The signs work the same way. $A$ turns the flag over: it now reads backwards. Turn it over twice and it is the right way round again.', move: 4 },
      { say: 'So $\\det A^{-1}$ must undo the scaling: $\\frac{1}{\\det A}$. And if $\\det B = 0$, nothing done afterwards can bring the area back.' },
      { say: 'Set the two determinants. When does the flag face the right way, and when is it lost for good?' },
    ],
    controls: [slider('a', 'determinant of A', -1.5, 1.5, 0.1, 1, n1), slider('b', 'determinant of B', -1.5, 1.3, 0.1, -0.5, n1)],
    draw(g, at, v) {
      const end = at(6), b = mix(mix(1.5, 0.02, during(at(5), 0.4, 1)), v.b, end), da = mix(mix(-1, 1, at(4)), v.a, end), B = [1, 0.5, 0, b], A0 = [0.8, -0.6 * da, 0.6, 0.8 * da], A = mix([1, 0, 0, 1], A0, at(2)), Bt = mix([1, 0, 0, 1], B, at(1)), m = mm(A, Bt), D = m[0] * m[3] - m[1] * m[2], c = D < 0 ? 'red' : 'yellow';
      g.grid(m, { c: 'blue', o: 0.22, n: 7 }); g.poly(FLAG.map((p) => ap(m, p)), { c, fill: 0.5, o: at(0), w: 2.5 });
      note(g, `\\text{area } 1.6 \\times ${n2(D)} = ${n2(1.6 * D)}`, 14, 278, 190, { c, o: at(1) }); note(g, '\\det(AB) = \\det A \\det B', 386, 278, 160, { align: 'right', c: 'yellow', o: at(3) * (1 - end) });
      note(g, `\\det B = ${n1(b)}`, 14, 24, 96, { o: at(1), c: 'soft' }); note(g, `\\det A = ${n1(da)}`, 386, 24, 96, { align: 'right', o: at(2), c: 'soft' });
    },
  },
  22.1: {
    title: 'The rows of an inverse', view: V,
    beats: [
      { say: 'Two columns, green and pink. The inverse of this matrix must take any arrow and report how much green it contains, and how much pink.' },
      { say: 'Take the first question. Sliding an arrow along pink changes the pink amount only. So the green amount is constant along each of these lines.' },
      { say: 'A number that is constant along those lines is a dot product with an arrow square to them. Give pink a quarter turn.', move: 4 },
      { say: 'Its dot product with pink is 0. With green it is the area $D$ of the parallelogram: this arrow is made of cofactors.' },
      { say: 'We wanted 1 on green, not $D$. Divide by $D$, and this is the first row of $A^{-1}$.', move: 4 },
      { say: 'The other row is built the same way from green. Undivided, the two rows form the adjugate: $D$ against their own column, 0 against the other. So $\\operatorname{adj}(A)A = DI$.' },
      { say: 'Drag the columns together. The cofactor arrows hardly notice. What happens to the rows of the inverse, and why?' },
    ],
    state: { a: [2.4, 0.6], b: [0.6, 1.8] }, drag: [grab('a', [-3.6, 3.6, -2.4, 2.4]), grab('b', [-3.6, 3.6, -2.4, 2.4])],
    draw(g, at, v) {
      const end = at(6), a = mix([2.4, 0.6], v.a, end), b = mix([0.6, 1.8], v.b, end), D = area(a, b), safe = Math.abs(D) < 0.02 ? 0.02 : D, c1 = turn(b), c2 = by(-1, turn(a)), k = mix(1, 1 / safe, at(4)), two = at(5);
      const spin = ap(rot(-90 * at(2)), b);
      for (let i = -3; i <= 3; i++) through(g, by(i, a), b, { c: i === 1 ? 'yellow' : 'soft', w: 1.5, o: at(1) * (1 - end) * 0.6 });
      g.poly([O, a, add(a, b), b], { c: 'blue', fill: 0.2, w: 0, o: Math.max(at(3) * (1 - at(5)), end * 0.8) });
      g.arrow(O, a, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, b, { c: 'pink', w: 4, upto: at(0) });
      if (at(2) > 0) { g.arrow(O, by(at(2) < 1 ? 1 : k, spin), { c: 'yellow', w: 4 }); g.arrow(O, c1, { c: 'yellow', w: 2, o: at(4) * 0.4 }); }
      g.arrow(O, by(1 / safe, c2), { c: 'red', w: 4, upto: two }); g.arrow(O, c2, { c: 'red', w: 2, o: two * 0.4 });
      grip(g, a, end, 'green'); grip(g, b, end, 'pink');
      note(g, `D = ${n2(D)}`, 14, 24, 90, { c: 'blue', o: at(3) }); note(g, `\\operatorname{adj}(A) = ${mat([c1[0], c1[1], c2[0], c2[1]], n1)}`, 386, 32, 170, { t: 48, align: 'right', o: two }); note(g, `A^{-1} = ${mat([c1[0], c1[1], c2[0], c2[1]].map((x) => x / safe), n2)}`, 386, 268, 190, { t: 48, align: 'right', o: two });
    },
  },
  23.1: {
    title: 'Why eigenvectors can’t depend on each other', view: V,
    beats: [
      { say: 'Three arrows in a plane, laid end to end so that they close up. Some mix of any three plane arrows always does this.' },
      { say: 'Could all three be eigenvectors of one matrix, with stretches 1, 1.6 and 0.5? Apply it. Each keeps its direction and changes only in length.', move: 4 },
      { say: 'The loop has come apart. But the three added up to $\\vec 0$, and a matrix must send $\\vec 0$ to $\\vec 0$. The stretched arrows had to close. So no such matrix exists.' },
      { say: 'If all three stretches are equal, the loop closes, only bigger. Equal eigenvalues are allowed to share a plane.', move: 4 },
      { say: 'Two different stretches already break it. Take away one stretch from all three: one arrow vanishes, and the two that are left can’t cancel unless they are parallel.', move: 4 },
      { say: 'So eigenvectors with different eigenvalues are independent. A plane has room for two such lines, and $n$ different eigenvalues give a basis of $n$-dimensional space.' },
      { say: 'Set the three stretches. How many ways are there to close the loop?' },
    ],
    controls: [slider('a', 'green stretch', 0, 2, 0.1, 1.4, n1), slider('b', 'pink stretch', 0, 2, 0.1, 0.8, n1), slider('c', 'blue stretch', 0, 2, 0.1, 1.4, n1)],
    draw(g, at, v) {
      const end = at(6), a = [3.2, 0.5], b = [-1.2, 2], c = by(-1, add(a, b)), one = [1, 1, 1], ks = mix(mix(mix(mix(one, [1, 1.6, 0.5], at(1)), [1.4, 1.4, 1.4], at(3)), [0, 0.6, -0.5], at(4)), [1, 1.6, 0.5], at(5)), k = mix(ks, [v.a, v.b, v.c], end), o = [-1.6, -1.2], p = add(o, by(k[0], a)), q = add(p, by(k[1], b)), z = add(q, by(k[2], c)), gap = len(sub(z, o));
      g.grid(undefined, { c: 'faint', o: 0.5 });
      if (at(1) > 0) { g.line([o, add(o, a), add(add(o, a), b), o], { c: 'soft', w: 1.5, dash: true, o: 0.6 * at(1) }); }
      g.line([o, z], { c: 'red', w: 2.5, dash: true, o: gap > 0.06 ? 0.9 : 0, upto: at(2) });
      g.arrow(o, p, { c: 'green', w: 4, upto: during(at(0), 0, 0.4) }); g.arrow(p, q, { c: 'pink', w: 4, upto: during(at(0), 0.3, 0.7) }); g.arrow(q, z, { c: 'blue', w: 4, upto: during(at(0), 0.6, 1) }); g.dot(o, { c: 'ink', r: 5, o: at(0) });
      note(g, gap > 0.06 ? `\\text{gap } ${n2(gap)}` : '\\text{closed}', 14, 24, 80, { c: gap > 0.06 ? 'red' : 'yellow', o: at(0) });
      note(g, `\\text{stretches } ${n1(k[0])},\\ ${n1(k[1])},\\ ${n1(k[2])}`, 386, 24, 180, { align: 'right', c: 'soft', o: at(1) });
      note(g, '\\lambda_i \\text{ different} \\Rightarrow \\vec v_i \\text{ independent}', 14, 278, 250, { c: 'yellow', o: at(5) * (1 - end) });
    },
  },
  23.2: {
    title: 'Where the eigenvalues go when the lines vanish', view: V,
    beats: [
      { say: 'Left: where a matrix sends each point of a circle. On the two yellow lines the points only move in or out. Right: its two eigenvalues, on the number line.' },
      { say: 'Change one entry slowly. The two lines close up, and the eigenvalues slide towards each other.', move: 5 },
      { say: 'They meet. One eigenvalue, twice, and a single line. Watch the points move: only those on the line keep their direction.' },
      { say: 'Go further. Now every arrow is turned and no line survives. The equation $\\det(A - \\lambda I) = 0$ still has two roots, so they leave the line, one up and one down.', move: 5 },
      { say: 'What do they mean? Apply the matrix again and again to one point. It goes round. The angle of $\\lambda$ sets the turn, and its distance from 0 sets the growth at each step.', move: 4 },
      { say: 'Move the pair inside the unit circle and the path spirals in.', move: 4 },
      { say: 'Set the two numbers. Where must the eigenvalues sit for the path never to grow or shrink?' },
    ],
    controls: [slider('s', 'the changing entry', -1, 1.6, 0.05, 1.1, n2), slider('m', 'the diagonal', 0.3, 1.1, 0.05, 0.75, n2)],
    draw(g, at, v) {
      const end = at(6), s = mix(mix(-0.9, 0, at(1)) + 0.9 * at(3), v.s, end), m = mix(mix(0.9, 0.7, at(5)), v.m, end), A = [m, -s, 0.4, m], disc = -0.4 * s, r = Math.sqrt(Math.abs(disc)), real = disc > -1e-6, big = [-1.9, 1.9, -1.9, 1.9], L = [8, 34, 188, 188], R = [204, 34, 188, 188], path = Math.max(at(4), end);
      g.panel(L, big, (p) => {
        p.axes({ o: 0.4 });
        if (real) [1, -1].forEach((k) => { const d = s > -1e-4 && r < 1e-3 ? [1, 0] : [k * r, 0.4]; const e = r < 1e-3 ? [0, 1] : d; through(p, O, e, { c: 'yellow', w: 2.5, o: at(0) }); });
        for (let i = 0; i < 24; i++) { const x = ray(i * 15), y = ap(A, x); p.line([x, y], { c: 'blue', w: 1.5, o: at(0) * (1 - 0.75 * path), upto: at(0) }); p.dot(x, { c: 'soft', r: 2.5, o: at(0) * (1 - 0.7 * path) }); }
        const glide = at(2) * (1 - at(3)); if (glide > 0) for (let i = 0; i < 24; i++) { const x = ray(i * 15); p.dot(mix(x, ap(A, x), at(2)), { c: 'green', r: 3.5, o: glide }); }
        if (path > 0) { let x = [1.1, 0]; const pts = [x]; for (let i = 0; i < 24; i++) pts.push((x = ap(A, x))); p.line(pts, { c: 'green', w: 2, upto: path }); pts.forEach((q, i) => p.dot(q, { c: 'green', r: 3.5, o: during(path, i / 25, (i + 1) / 25) })); }
      });
      g.panel(R, big, (p) => {
        p.axes({ o: 0.6 }); p.circle(O, 1, { c: 'soft', w: 1.5, dash: true, o: at(3) });
        const z = real ? [[m + r, 0], [m - r, 0]] : [[m, r], [m, -r]]; if (!real) { p.line([O, z[0]], { c: 'pink', w: 2, o: path }); p.circle(O, 0.4, { from: 0, to: Math.atan2(r, m) / RAD, c: 'pink', w: 2, o: path }); }
        z.forEach((q) => p.dot(q, { c: 'pink', r: 6, o: at(0) }));
      });
      hud(g); g.text('the plane', [102, 18], { c: 'soft', size: 13 }); g.text('the eigenvalues', [298, 18], { c: 'soft', size: 13 });
      const size = real ? Math.max(Math.abs(m + r), Math.abs(m - r)) : Math.hypot(m, r);
      note(g, `A = ${mat(A, n2)}`, 14, 262, 160, { t: 48, o: at(0) });
      note(g, real ? `\\lambda = ${n2(m + r)},\\ ${n2(m - r)}` : `\\lambda = ${n2(m)} \\pm ${n2(r)}i,\\quad |\\lambda| = ${n2(size)}`, 392, 262, 196, { align: 'right', c: 'pink', o: at(0), size: 13 });
    },
  },
  24.1: {
    title: 'In, stretch, out', view: V,
    beats: [
      { say: 'A matrix with two eigenvector lines, green for 1.5 and pink for 0.5. Where does it send the white point?' },
      { say: 'Read $S\\Lambda S^{-1}$ from the right. First $S^{-1}$ pulls the two lines onto the axes. The point’s new coordinates are how much green and pink it contains.', move: 4 },
      { say: 'Now $\\Lambda$. On the axes the matrix is only two separate stretches: 1.5 across and 0.5 up.', move: 4 },
      { say: 'Then $S$ puts the lines back where they were. The point has arrived at $A\\vec x$.', move: 4 },
      { say: 'Do it twice: $S\\Lambda S^{-1}S\\Lambda S^{-1}$. Going out and straight back in cancels, so you can stay on the axes: $A^k = S\\Lambda^kS^{-1}$.', move: 5 },
      { say: 'If the two lines were one line, $S$ would flatten the plane and there would be no way back. Diagonalising needs a full set of eigenvectors.', move: 4 },
      { say: 'Move the point and choose the number of steps. Which starts end up near the pink line?' },
    ],
    controls: [slider('k', 'steps', 0, 6, 1, 3)], state: { x: [-1.2, 1.8] }, drag: [grab('x', [-3, 3, -2.4, 2.4])],
    draw(g, at, v) {
      const end = at(6), S = [1, -0.5, 0.35, 1], D = S[0] * S[3] - S[1] * S[2], I = [1, 0, 0, 1], Si = [S[3] / D, -S[1] / D, -S[2] / D, S[0] / D], lam = (k) => [1.5 ** k, 0, 0, 0.5 ** k], squash = at(5) * (1 - end), x0 = mix([-1.2, 1.8], v.x, end);
      let m; if (end > 0) m = I; else if (at(4) > 0) { const t = at(4), a = during(t, 0, 0.3), b = during(t, 0.3, 0.65), c = during(t, 0.65, 1); m = mm(mix(I, S, c), mm(lam(1 + b), mix(mm(lam(-1), mm(Si, mm(S, lam(1)))), I, 1))); m = mm(mix(S, I, a), mm(lam(1 + b), Si)); if (c > 0) m = mm(mix(I, S, c), mm(lam(2), Si)); } else m = mm(mix(I, S, at(3)), mm(lam(at(2)), mix(I, Si, at(1))));
      const lines = end > 0 ? I : at(4) > 0 ? mix(mix(S, I, during(at(4), 0, 0.3)), S, during(at(4), 0.65, 1)) : mix(mix(S, I, at(1)), S, at(3)), g1 = [lines[0], lines[2]], g2 = mix([lines[1], lines[3]], by(1.06, g1), squash), e1 = end > 0 ? [S[0], S[2]] : g1, e2 = end > 0 ? [S[1], S[3]] : g2;
      g.grid(end > 0 ? S : [e1[0], e2[0], e1[1], e2[1]], { c: 'blue', o: 0.22, n: 9 }); through(g, O, e1, { c: 'green', w: 3, o: at(0) }); through(g, O, e2, { c: 'pink', w: 3, o: at(0) });
      const p = ap(m, x0);
      if (end > 0) { let q = x0; const pts = [q]; for (let i = 0; i < v.k; i++) pts.push((q = ap(mm(S, mm(lam(1), Si)), q))); g.line(pts, { c: 'soft', w: 1.5, dash: true, o: end }); pts.forEach((z, i) => g.dot(z, { c: i === pts.length - 1 ? 'yellow' : 'ink', r: i === pts.length - 1 ? 7 : 4, o: end })); }
      else { g.dot(x0, { c: 'ink', r: 4, o: 0.4 * at(3) * (1 - squash) }); g.dot(p, { c: at(3) > 0 ? 'yellow' : 'ink', r: 7, o: at(0) * (1 - squash) }); }
      grip(g, x0, end, 'ink');
      const step = at(5) > 0 ? '\\text{no } S^{-1}' : at(4) > 0 ? 'S\\Lambda^2S^{-1}\\vec x' : at(3) > 0 ? 'S\\Lambda S^{-1}\\vec x = A\\vec x' : at(2) > 0 ? '\\Lambda S^{-1}\\vec x' : at(1) > 0 ? 'S^{-1}\\vec x' : '\\vec x';
      note(g, end > 0 ? `A^{${v.k}}\\vec x = S\\Lambda^{${v.k}}S^{-1}\\vec x` : step, 14, 24, 150, { c: at(5) > 0 && !end ? 'red' : 'yellow', o: at(0) });
    },
  },
};
