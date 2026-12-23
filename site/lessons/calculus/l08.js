// Chapter 8: why the extreme value theorem needs a closed interval. The best points crowd up against the missing end.
import { mix, during, slider, n2, hud } from './lib.js';

const F = (x) => 1.1 + 0.9 * Math.sin(1.5 * x) + 0.22 * x, A = 0.35;
/** The highest and lowest points on [A, b]. */
const best = (b, s) => { let m = A; for (let i = 0; i <= 600; i++) { const x = A + ((b - A) * i) / 600; if (s * F(x) > s * F(m)) m = x; } return m; };
export default {
  '8.1': {
    title: 'Where the highest point can hide',
    beats: [
      { say: 'A continuous curve over a closed interval. It has a highest point and a lowest point, and it reaches both.' },
      { say: 'Now move the right end so that the highest point is at the very end.', move: 4 },
      { say: 'Leave that one end point out. Which point is the highest now?' },
      { say: 'Try one. There is always a higher one nearer the gap. Try that: same story.', move: 5 },
      { say: 'The tries crowd towards the missing point. Every height below the red line is beaten, and the line itself is never reached.' },
      { say: 'Put the point back and the crowd has somewhere to land. Continuity makes its height exactly the ceiling.' },
      { say: 'Slide the end and open or close it. When does leaving out the end cost you nothing?' },
    ],
    controls: [slider('b', 'right end', 1.2, 5.6, 0.01, 4.6), slider('c', 'end point', 0, 1, 1, 0, (c) => (c ? 'included' : 'left out'))],
    draw(g, at, v) {
      const end = at(6), b = mix(mix(3.4, 5, at(1)), v.b, end), open = end > 0.5 ? !v.c : at(2) > 0.5 && at(5) < 0.5, hiX = best(b, 1), loX = best(b, -1), atEnd = (x) => Math.abs(x - b) < 1e-6, lost = open && atEnd(hiX), low = open && atEnd(loX), top = F(hiX), bot = F(loX);
      g.panel([14, 14, 372, 214], [-0.1, 6, -0.55, 3.75], () => {
        g.line([[-0.1, 0], [6, 0]], { c: 'soft', w: 1.5 }); g.line([[A, 0], [b, 0]], { c: 'yellow', w: 5, upto: at(0) }); g.line([[b, 0], [b, F(b)]], { c: 'faint', w: 1.5, dash: true, o: at(1) });
        g.line([[A, top], [5.9, top]], { c: lost ? 'red' : 'green', w: 1.5, dash: true, o: at(0) }); g.line([[A, bot], [5.9, bot]], { c: low ? 'red' : 'soft', w: 1.5, dash: true, o: at(0) * 0.7 });
        g.plot(F, A, b, { c: 'blue', w: 3, upto: at(0) }); g.dot([A, F(A)], { c: 'blue', r: 4, o: at(0) });
        const n = 7, tries = at(3) * (1 - at(5)) + (end > 0.5 && lost ? 1 : 0); if (lost || at(3) > 0) for (let i = 0; i < n; i++) { const on = during(tries, i / n, (i + 1) / n), x = b - 1.1 * 0.55 ** i; if (x > A) g.dot([x, F(x)], { c: 'yellow', r: 5, o: on * (at(5) > 0 && end < 0.5 ? 1 - at(5) : 1) }); }
        if (!lost) g.dot([hiX, top], { c: 'green', r: 7, o: at(0) }); if (!low) g.dot([loX, bot], { c: 'soft', r: 5, o: at(0) });
        g.dot([b, F(b)], { c: open ? 'back' : 'blue', r: 5, o: at(1) }); g.dot([b, F(b)], { c: open ? 'red' : 'blue', r: 5, ring: true, o: at(1) }); if (end < 0.5) { const away = at(2) * (1 - at(5)); g.dot([b, F(b) + 0.45 * away], { c: 'blue', r: 5, o: at(2) > 0 ? 1 - 0.75 * away : 0 }); g.line([[A, top], [5.9, top]], { c: 'red', w: 4, upto: at(4), o: at(4) * (1 - at(5)) }); }
        if (!lost && atEnd(hiX)) g.dot([hiX, top], { c: 'green', r: 7, o: at(0) });
      });
      hud(g); const say = lost ? `ceiling ${n2(top)}, never reached` : `highest value ${n2(top)}, at x = ${n2(hiX)}`; g.text(say, [16, 254], { align: 'left', size: 14, bold: true, c: lost ? 'red' : 'green', o: at(0) }); g.text(low ? `floor ${n2(bot)}, never reached` : `lowest value ${n2(bot)}, at x = ${n2(loX)}`, [16, 278], { align: 'left', size: 13, c: low ? 'red' : 'soft', o: at(0) });
      const k = at(3) * (1 - at(5)) * (1 - end); g.text(`best try so far: ${n2(F(b - 1.1 * 0.55 ** Math.max(0, Math.ceil(7 * at(3)) - 1)))}`, [386, 254], { align: 'right', size: 13, c: 'yellow', o: k });
    },
  },
};
