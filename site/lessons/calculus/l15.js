// Chapter 15: limits on the slope trap the graph in a cone, because of the mean value theorem.
import { mix, during, slider, range, n1, hud } from './lib.js';

export default {
  '15.1': {
    title: 'What a limit on the slope says about the graph',
    beats: [
      { say: 'A graph sets off from here. All you know is that its slope always stays between $-1$ and 2. Where can it go?' },
      { say: 'Draw the steepest line allowed and the least steep one. The graph wanders, but it seems to stay in between.' },
      { say: 'Suppose it got out. The line from the start to that point would be steeper than 2, and somewhere the graph has exactly that slope.' },
      { say: 'Not allowed. So the cone is a real wall, and at every $x$ you know the possible heights.' },
      { say: 'Raise the lower limit above 0. The whole cone now points up: a graph with positive slopes must rise.' },
      { say: 'Now set both limits to 0. The cone shuts, and only a level line is left. That is why slope 0 everywhere means constant.' },
      { say: 'Set the limits yourself. How do you fix the end of the graph at one single height?' },
    ],
    controls: [slider('lo', 'least slope', -2, 2, 0.1, -1, n1), slider('hi', 'greatest slope', -2, 2, 0.1, 1, n1)],
    draw(g, at, v) {
      const end = at(6); let lo = mix(mix(-1, 0.4, at(4)), 0, at(5)), hi = mix(2, 0, at(5)); lo = mix(lo, Math.min(v.lo, v.hi), end); hi = mix(hi, Math.max(v.lo, v.hi), end);
      const X = 4, n = 160, w = at(1) * 2.2 + at(3) * 2, slope = (x) => (lo + hi) / 2 + ((hi - lo) / 2) * Math.sin(1.9 * x + w) * 0.98; const pts = [[0, 0]]; for (let i = 1; i <= n; i++) { const x = (X * i) / n; pts.push([x, pts[i - 1][1] + slope(x - X / n / 2) * (X / n)]); }
      const out = during(at(2), 0, 0.6) * (1 - during(at(3), 0, 0.4)), cone = Math.max(at(1), end);
      g.panel([30, 14, 330, 236], [-0.15, 4.3, -5, 8.6], () => {
        g.line([[0, -5], [0, 8.6]], { c: 'soft', w: 1.5 }); g.line([[-0.15, 0], [4.3, 0]], { c: 'soft', w: 1.5 });
        g.poly([[0, 0], [X, hi * X], [X, lo * X]], { c: 'green', w: 0, fill: 0.14, o: cone }); g.line([[0, 0], [X * cone, hi * X * cone]], { c: 'green', w: 2.5, o: cone }); g.line([[0, 0], [X * cone, lo * X * cone]], { c: 'green', w: 2.5, o: cone });
        g.line(pts.slice(0, Math.max(2, Math.round((n + 1) * at(0)))), { c: 'blue', w: 3, o: 1 - 0.75 * out });
        const esc = (x) => 2.55 * x - 0.35 * Math.sin((x / 3) * Math.PI * 2); g.line(range(61, (i) => [(3 * i) / 60, esc((3 * i) / 60)]).slice(0, Math.max(2, Math.round(61 * out))), { c: 'red', w: 3, o: out }); g.line([[0, 0], [3 * out, 7.65 * out]], { c: 'yellow', w: 2, dash: true, o: out }); g.dot([3 * out, esc(3 * out)], { c: 'red', r: 5, o: out });
        g.line([[X, lo * X], [X, hi * X]], { c: 'yellow', w: 5, o: Math.max(at(3), end) }); g.dot([0, 0], { c: 'text', r: 5.5, o: at(0) });
      });
      hud(g); const Y = (y) => 14 + (236 * (8.6 - y)) / 13.6; g.text(`${n1(hi * X)}`, [366, Math.min(Y(hi * X), Y(lo * X) - 16)], { align: 'left', size: 13, c: 'yellow', o: Math.max(at(3), end) }); g.text(`${n1(lo * X)}`, [366, Y(lo * X)], { align: 'left', size: 13, c: 'yellow', o: Math.max(at(3), end) });
      g.text(`slopes from ${n1(lo)} to ${n1(hi)}`, [16, 276], { align: 'left', size: 14, c: 'green', o: at(0) }); g.text('average slope 2.6: too steep', [386, 276], { align: 'right', size: 14, c: 'red', o: out });
      const word = lo > 0.05 ? 'must rise' : hi < -0.05 ? 'must fall' : hi - lo < 0.05 ? 'constant' : ''; g.text(word || ' ', [386, 276], { align: 'right', size: 15, bold: true, c: 'yellow', o: word ? Math.max(at(4), end) : 0 });
    },
  },
};
