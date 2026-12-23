import { during, mix } from './stage.js';
const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '');

export default {
  21: {
    title: 'What a determinant measures',
    view: [-1.6, 5.6, -1.4, 4],
    beats: [
      { say: 'Start with one square of area 1. Its sides are two arrows, one step right and one step up.' },
      { say: 'A matrix moves the whole plane, keeping grid lines straight and evenly spaced.', move: 3.6 },
      { say: 'Its columns say where the two arrows land. The square has become a parallelogram.' },
      { say: 'How big is it? Put it in a box, and the box has pieces to take away.' },
      { say: 'Slide the pieces together. What’s left over is $ad - bc$, so that is the area.', move: 3.6 },
      { say: 'Every other square stretched by the same amount. The determinant is how much the matrix scales all area.' },
      { say: 'Drag either arrow. Try to make the area 0, then cross one arrow over the other and watch the sign.' },
    ],
    state: { u: [3, 1], w: [1, 2] },
    drag: [{ at: (v) => v.u, set: (v, p) => { v.u = p.map((x, i) => Math.round(Math.max(i ? -1.2 : -1.4, Math.min(i ? 3.8 : 5.4, x)) * 10) / 10); } }, { at: (v) => v.w, set: (v, p) => { v.w = p.map((x, i) => Math.round(Math.max(i ? -1.2 : -1.4, Math.min(i ? 3.8 : 5.4, x)) * 10) / 10); } }],
    draw(g, at, v) {
      const end = at(6), move = at(1), u = mix([1, 0], end ? v.u : [3, 1], move), w = mix([0, 1], end ? v.w : [1, 2], move), [a, c] = u, [b, d] = w, D = a * d - b * c;
      g.grid([1, 0, 0, 1], { c: 'faint', o: 0.7 }); g.grid([a, b, c, d], { c: 'blue', o: 0.28 * during(at(1), 0, 0.5) * (1 - 0.65 * at(3) * (1 - at(5))) });
      const boxed = at(3) * (1 - at(5)), join = at(4), sum = [a + b, c + d];
      if (boxed > 0) { // box (a+b)(c+d) minus two bc rectangles and four triangles; pairs of triangles slide into rectangles ac and bd
        g.poly([[0, 0], [a + b, 0], sum, [0, c + d]], { c: 'soft', fill: 0.08, o: boxed });
        const T = (pts, col, by) => g.poly(pts.map((p) => [p[0] + by[0] * join, p[1] + by[1] * join]), { c: col, fill: 0.55, o: boxed, w: 1 });
        g.rect(a, 0, b, c, { c: 'red', fill: 0.55, o: boxed, w: 1 }); g.rect(0, d, b, c, { c: 'red', fill: 0.55, o: boxed, w: 1 });
        T([[0, 0], [a, 0], [a, c]], 'green', [0, 0]); T([[b, c + d], sum, [b, d]], 'green', [-b, -d]); T([[a, c], [a + b, c], sum], 'pink', [0, 0]); T([[0, 0], [b, d], [0, d]], 'pink', [a, c]);
        g.tex('ac', [a * 0.7, c * 0.25], { o: join * boxed, size: 14 }); g.tex('bd', [a + b * 0.7, c + d * 0.3], { o: join * boxed, size: 14 });
        g.tex('bc', [a + b / 2, c / 2], { o: boxed, size: 14 }); g.tex('bc', [b / 2, d + c / 2], { o: boxed, size: 14 });
      }
      g.poly([[0, 0], u, [a + b, c + d], w], { c: D < 0 ? 'red' : 'yellow', fill: 0.38 * (1 - join * (1 - at(5))) + 0.02, o: at(0) * (1 - 0.8 * join * (1 - at(5))) });
      g.arrow([0, 0], u, { c: 'green', w: 4, upto: at(0) }); g.arrow([0, 0], w, { c: 'pink', w: 4, upto: at(0) });
      const names = at(2) * (1 - boxed); g.tex(`(${n1(a)}, ${n1(c)})`, u, { c: 'green', o: names, dx: 6, dy: 15 + 9 * end, size: 14 }); g.tex(`(${n1(b)}, ${n1(d)})`, w, { c: 'pink', o: names, dx: -4, dy: -14 - 9 * end, size: 14 });
      for (const [p, c] of [[u, 'green'], [w, 'pink']]) g.dot(p, { c, r: 4 + 8 * end, o: 0.45 * end });
      g.view([0, 400, 300, 0], true);
      if (at(5) > 0) g.tex(`\\det\\begin{pmatrix}${n1(a)} & ${n1(b)}\\\\ ${n1(c)} & ${n1(d)}\\end{pmatrix} = ${n1(D)}`, [388, 262], { align: 'right', o: at(5), c: D < 0 ? 'red' : 'yellow' });
      g.tex('(a+b)(c+d) - ac - bd - 2bc = ad - bc', [388, 270], { align: 'right', o: join * (1 - at(5)), c: 'yellow' });
    },
  },
};
