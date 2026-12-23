// Chapter 13: a point that must stay on x² + y² = 25. The two pushes on x² + y² have to cancel.
import { mix, during, slider, range, PI, RAD, n2, hud } from './lib.js';

export default {
  '13.1': {
    title: 'Why one speed decides the other',
    beats: [
      { say: 'A point on the circle $x^2 + y^2 = 25$, at $(3, 4)$. It starts moving to the right at speed 1.' },
      { say: 'If it only moved right, it would leave the circle. To stay on, it must come down as well. But how fast?' },
      { say: 'Watch $x^2 + y^2$. It has to stay at 25. Moving right pushes it up, at the rate $2x = 6$.' },
      { say: 'So moving down must push it back by the same amount. Each unit of downward speed is worth $2y = 8$.' },
      { say: '$6 + 8y\' = 0$, so $y\' = -\\frac34$. That is also the slope of the circle there, and nobody solved for $y$.' },
      { say: 'Move the point round, and set the speed of $y$ until the two pushes cancel. Where does no speed work?' },
    ],
    controls: [slider('a', 'position', 10, 170, 1, 53, (x) => `${Math.round(x)}°`), slider('s', 'speed of y', -4, 4, 0.01, 0)],
    draw(g, at, v) {
      const end = at(5), th = mix(53.13, v.a, end) * RAD, x = 5 * Math.cos(th), y = 5 * Math.sin(th), need = -x / y, sp = mix(mix(0, -0.75, at(3)), v.s, end), up = 2 * x, dn = 2 * y * sp, tot = up + dn, ok = Math.abs(tot) < 0.25;
      g.panel([10, 14, 236, 236], [-6.2, 6.2, -5.2, 7.2], () => {
        g.line([[-6.2, 0], [6.2, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -5.2], [0, 7.2]], { c: 'soft', w: 1.5 });
        g.line(range(121, (i) => [5 * Math.cos((i * PI) / 60), 5 * Math.sin((i * PI) / 60)]), { c: 'blue', w: 3, o: at(0) });
        const go = during(at(1), 0.1, 0.9) * (1 - at(2)); g.dot([x + 2.6 * go, y], { c: 'red', r: 6, o: go > 0 ? 0.6 : 0 });
        const L = 2.4 / Math.hypot(1, sp) * Math.min(1.6, Math.hypot(1, sp)); g.arrow([x, y], [x + L, y + L * sp], { c: ok ? 'green' : 'red', w: 3, o: at(0) });
        const tl = 5 * at(4) * (1 - end); g.line([[x - tl * 0.8, y + tl * 0.6], [x + tl * 0.8, y - tl * 0.6]], { c: 'green', w: 1.5, dash: true, o: tl ? 0.8 : 0 });
        g.line([[x + L, y], [x + L, y + L * sp]], { c: 'violet', w: 2, dash: true, o: Math.max(at(3), end) }); g.dot([x, y], { c: 'yellow', r: 6, o: at(0) });
      });
      hud(g); g.text('pushes on x² + y²', [318, 28], { size: 13, c: 'soft', o: at(2) }); g.line([[258, 132], [388, 132]], { c: 'soft', w: 1.5, o: at(2) });
      const H = (p) => Math.max(-88, Math.min(88, p * 7)), bar = (X, p, c, t, o) => { g.rect(X, Math.min(132, 132 - H(p)), 30, Math.max(1, Math.abs(H(p))), { fill: c, c, w: 0, o }); g.text(t, [X + 15, 240], { size: 13, c, o }); };
      bar(262, up * at(2), 'yellow', 'from x', at(2)); bar(308, dn, 'violet', 'from y', at(3)); bar(354, tot, ok ? 'green' : 'red', 'total', at(3));
      g.tex(`x' = 1`, [16, 276], { align: 'left', size: 16, c: 'yellow', o: at(0) }); g.tex(`y' = ${n2(sp)}`, [86, 276], { align: 'left', size: 16, c: 'violet', o: at(3) });
      g.tex(`2x + 2y\\,y' = ${n2(tot)}`, [388, 276], { align: 'right', size: 16, c: ok ? 'green' : 'red', o: at(3) });
    },
  },
};
