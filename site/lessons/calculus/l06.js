// Chapter 6: the error of a product, drawn as three strips of a rectangle.
import { mix, during, slider, n2, n3, hud } from './lib.js';

const L = 3, M = 2;
export default {
  '6.1': {
    title: 'Where the error of a product goes',
    beats: [
      { say: 'Suppose $f$ is heading to $L$ and $g$ to $M$. Draw the target $LM$ as the area of a rectangle.' },
      { say: 'Near the point, $f$ is off by a little, $u$, and $g$ is off by $v$. The true product is the bigger rectangle.' },
      { say: 'So the whole error is this border. Cut it into three: a strip $L$ by $v$, a strip $u$ by $M$, and a corner $u$ by $v$.' },
      { say: 'Halve $u$ and $v$. Each strip keeps its long side and halves its short one. The corner loses three quarters.', move: 4 },
      { say: 'The long sides never grow, so the strips can be made as thin as anyone demands. Give each piece a third of the allowed error $\\varepsilon$.', move: 4 },
      { say: 'Choose the errors yourself. Which strip costs more, and how small must $u$ and $v$ be to meet the $\\varepsilon$ you set?' },
    ],
    controls: [slider('u', '$u$', 0, 0.9, 0.01, 0.5), slider('v', '$v$', 0, 0.9, 0.01, 0.4), slider('e', '$\\varepsilon$', 0.1, 4, 0.05, 1.2)],
    draw(g, at, s) {
      const end = at(5), half = at(3), small = at(4), u = mix(mix(mix(0.8 * at(1), 0.4, half), 0.13, small), s.u, end), v = mix(mix(mix(0.8 * at(1), 0.4, half), 0.19, small), s.v, end), e = mix(1.2, s.e, end), gap = 0.12 * during(at(2), 0, 0.6) * (1 - 0.6 * half), cut = at(2);
      g.panel([14, 14, 236, 180], [-0.62, 4.25, -0.5, 3.22], () => {
        g.rect(0, 0, L * at(0), M * at(0), { c: 'soft', fill: 0.3, w: 1.5 });
        if (u > 0.002) g.rect(L + gap, 0, u, M, { c: 'blue', fill: 0.6, w: 1.5, o: at(1) }); if (v > 0.002) g.rect(0, M + gap, L, v, { c: 'yellow', fill: 0.6, w: 1.5, o: at(1) }); if (u > 0.002 && v > 0.002) g.rect(L + gap, M + gap, u, v, { c: 'red', fill: 0.7, w: 1.5, o: at(1) });
        g.tex('LM', [L / 2, M / 2], { o: at(0), size: 18 }); g.tex('L', [L / 2, 0], { dy: 14, o: at(0), size: 14, c: 'soft' }); g.tex('M', [0, M / 2], { dx: -14, o: at(0), size: 14, c: 'soft' });
        g.tex('u', [L + gap + u / 2, 0], { dy: 14, o: at(1), size: 14, c: 'blue' }); g.tex('v', [0, M + gap + v / 2], { dx: -14, o: at(1), size: 14, c: 'yellow' });
      }, false);
      hud(g); const total = L * v + M * u + u * v, k = 118 / Math.max(3.9, 0), y0 = 232, bars = [['Lv', L * v, 'yellow'], ['uM', M * u, 'blue'], ['uv', u * v, 'red']];
      bars.forEach(([t, x, c], i) => { const y = 40 + i * 40; g.tex(t, [272, y], { size: 15, c, align: 'left', o: cut }); g.text(n3(x), [388, y], { size: 14, c: 'ink', align: 'right', o: cut }); g.line([[272, y + 15], [272 + Math.max(1, k * x), y + 15]], { c, w: 5, o: cut }); });
      g.text(`error ${n3(total)}`, [388, 172], { size: 14, bold: true, align: 'right', o: cut });
      const scale = 372 / 5.6; let x = 14; for (const [, w, c] of bars) { g.rect(x, y0, w * scale * cut, 18, { c, fill: 0.75, w: 0 }); x += w * scale * cut; }
      g.line([[14 + e * scale, y0 - 10], [14 + e * scale, y0 + 28]], { c: 'green', w: 2.5, o: at(4) }); g.tex(`\\varepsilon = ${n2(e)}`, [Math.min(330, 22 + e * scale), y0 - 12], { size: 13, c: 'green', align: 'left', o: at(4) });
      const ok = total < e; g.text(ok ? 'the error fits inside the tolerance' : 'too big: the error overruns the tolerance', [14, 278], { size: 13, align: 'left', c: ok ? 'ink' : 'red', o: at(4) });
    },
  },
};
