// Chapter 2: inverses as reflections, and the even and odd parts of a function.
import { clamp, mix, n1, n2, hud, slider } from './lib.js';

const sq = (x) => x * x;
export default {
  '2.1': {
    title: 'An inverse is a mirror image',
    view: [-1.4, 5, -1.2, 3.6],
    beats: [
      { say: 'The curve $y = x^2$ turns an input into an output: go up from the input to the curve, then across.' },
      { say: 'To undo it, start from the output and ask for the input. That swaps the coordinates: $(a, b)$ becomes $(b, a)$.' },
      { say: 'Swapping coordinates is a reflection in the line $y = x$. Do it to every point and the whole curve flips over.', move: 4 },
      { say: 'The mirror image is the graph of the inverse. Here it is $y = \\sqrt{x}$.' },
      { say: 'Keep the left half of the parabola too, and its mirror image doubles back: one input, two outputs. That is no function.', move: 4 },
      { say: 'So only a one-to-one piece can be undone. Cut the parabola back to $x \\ge 0$ and the trouble is gone.' },
      { say: 'Drag the point along the curve. Its mirror point always has the same two numbers, swapped.' },
    ],
    state: { a: 1.1 },
    drag: [{ at: (v) => [v.a, sq(v.a)], set: (v, [x]) => { v.a = clamp(x, 0.3, 1.8); } }],
    draw(g, at, v) {
      const end = at(6), a = mix(1.5, v.a, end), P = [a, a * a], Q = [a * a, a], flip = at(2), left = at(4) * (1 - at(5));
      g.axes({ step: 1 });
      g.line([[-1.2, -1.2], [3.6, 3.6]], { c: 'soft', w: 1.5, dash: true, o: flip }); g.tex('y = x', [3.3, 3.3], { c: 'soft', size: 13, dx: -30, o: flip });
      const half = Array.from({ length: 61 }, (_, i) => (1.9 * i) / 60), other = Array.from({ length: 61 }, (_, i) => (-1.9 * i) / 60);
      g.line(other.map((x) => [x, x * x]), { c: 'blue', w: 3, o: left }); g.line(other.map((x) => [mix(x, x * x, left), mix(x * x, x, left)]), { c: 'red', w: 3, o: left });
      g.line([[2.25, -1.5], [2.25, 1.5]], { c: 'red', w: 1.5, dash: true, o: left }); g.dot([2.25, -1.5], { c: 'red', o: left, r: 4 });
      g.line(half.map((x) => [x, x * x]), { c: 'blue', w: 3.5, upto: at(0) });
      g.line(half.map((x) => [mix(x, x * x, flip), mix(x * x, x, flip)]), { c: 'green', w: 3.5, o: flip });
      g.tex('y = \\sqrt{x}', [3.5, 1.87], { c: 'green', dy: -16, o: at(3) }); g.tex('y = x^2', [1.9, 3.4], { c: 'blue', dx: -42, o: at(0) * (1 - flip * 0.4) });
      const guide = at(0) * (1 - 0.6 * at(1));
      g.line([[a, 0], P], { c: 'blue', w: 1.5, dash: true, o: guide }); g.line([P, [0, a * a]], { c: 'blue', w: 1.5, dash: true, o: guide });
      const M = mix(P, Q, at(1)); g.line([P, M], { c: 'yellow', w: 1.5, o: at(1) }); g.dot(P, { c: 'blue', o: at(0) }); g.dot(M, { c: 'yellow', o: at(1) });
      hud(g);
      g.tex(`(a, b) = (${n1(a)},\\ ${n2(a * a)})`, [392, 264], { align: 'right', size: 15, c: 'blue', o: at(1) });
      g.tex(`(b, a) = (${n2(a * a)},\\ ${n1(a)})`, [392, 286], { align: 'right', size: 15, c: 'yellow', o: at(1) });
    },
  },
  '2.2': {
    title: 'Every function is an even part plus an odd part',
    view: [-3.2, 3.2, -1.6, 3.2],
    beats: [
      { say: 'Here is a curve with no symmetry at all: $f(x) = e^x$.' },
      { say: 'Flip it left to right. The flipped curve is $f(-x)$.', move: 3.5 },
      { say: 'Average the two at each $x$. An average cannot tell which curve was which, so it is the same at $x$ and $-x$: an even function.' },
      { say: 'Now take half the difference. Swapping $x$ and $-x$ swaps the two curves and flips its sign: an odd function.' },
      { say: 'Add the two parts. The flipped curve cancels, and you get $f$ back exactly.' },
      { say: 'For $e^x$ the parts are called $\\cosh x$ and $\\sinh x$. But nothing here used $e^x$: every function splits this way.' },
      { say: 'Move $x$ and check the sum. Then bend the curve: the two parts change, and keep their symmetries.' },
    ],
    controls: [slider('x', '$x$', -2, 2, 0.01, 1), slider('p', 'bend', 0, 1, 0.01, 0)],
    draw(g, at, v) {
      const end = at(6), x = mix(1, v.x, end), p = v.p * end, f = (t) => Math.exp(t) + p * (0.5 * t * t - 1.4 * t), ev = (t) => (f(t) + f(-t)) / 2, od = (t) => (f(t) - f(-t)) / 2;
      g.axes({ step: 1 });
      const xs = Array.from({ length: 81 }, (_, i) => -2.6 + (5.2 * i) / 80).filter((t) => f(t) < 3.4);
      g.line(xs.map((t) => [mix(t, -t, at(1)), f(t)]).filter(([, y]) => y < 3.4), { c: 'pink', w: 2.5, o: at(1) * (1 - 0.55 * at(4)) });
      g.plot(f, -2.6, 2.6, { c: 'blue', w: 3.5, upto: at(0) });
      g.plot(ev, -2.6, 2.6, { c: 'green', w: 3, o: at(2) }); g.plot(od, -2.6, 2.6, { c: 'yellow', w: 3, o: at(3) });
      g.tex('f(x)', [-2.7, 0.35], { c: 'blue', size: 14, o: at(0) * (1 - at(1)) }); g.tex('f(-x)', [2.6, 0.35], { c: 'pink', size: 14, o: at(1) * (1 - at(2)) });
      const show = at(4); g.line([[x, 0], [x, ev(x)]], { c: 'green', w: 3, o: show }); g.arrow([x, ev(x)], [x, ev(x) + od(x) * show], { c: 'yellow', w: 3, o: show });
      g.dot([x, ev(x)], { c: 'green', o: at(2) }); g.dot([x, od(x)], { c: 'yellow', o: at(3) }); g.dot([x, f(x)], { c: 'blue', o: show });
      hud(g);
      g.tex('\\tfrac12\\bigl(f(x) + f(-x)\\bigr)', [386, 230], { align: 'right', size: 14, c: 'green', o: at(2) * (1 - at(5)) }); g.tex('\\tfrac12\\bigl(f(x) - f(-x)\\bigr)', [386, 255], { align: 'right', size: 14, c: 'yellow', o: at(3) * (1 - at(5)) });
      g.tex('\\cosh x', [386, 230], { align: 'right', size: 15, c: 'green', o: at(5) * (1 - end) }); g.tex('\\sinh x', [386, 255], { align: 'right', size: 15, c: 'yellow', o: at(5) * (1 - end) });
      g.tex(`\\text{even}`, [386, 230], { align: 'right', size: 15, c: 'green', o: end }); g.tex(`\\text{odd}`, [386, 255], { align: 'right', size: 15, c: 'yellow', o: end });
      g.tex(`${n2(ev(x))} + ${od(x) < 0 ? `(${n2(od(x))})` : n2(od(x))} = ${n2(f(x))}`, [386, 282], { align: 'right', size: 15, o: show });
    },
  },
};
