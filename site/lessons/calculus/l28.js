// Chapter 28: the limit as a game between a band and a cutoff, and what goes wrong when the band is too thin for a list that keeps jumping.
import { mix, slider, range, n2, hud } from './lib.js';

export default {
  '28.1': {
    title: 'A band, and a point of no return',
    beats: [
      { say: 'A list of numbers, drawn as dots. Does it settle at the dashed height? We can settle that with a game.' },
      { say: 'You name a band round that height, as thin as you like.' },
      { say: 'I answer with a place $N$ from which every dot stays inside. Dots before it do not matter.' },
      { say: 'Make the band thinner. I may answer later, and I do. As long as there is always an answer, the height is the limit.' },
      { say: 'Now a list that keeps jumping between two heights. Put a thin band round one of them. Dots land in it for ever, but dots land outside for ever too. No $N$ works.' },
      { say: 'Set the jump that never dies and the band. Which bands can still be answered, and why is that not enough for a limit?' },
    ],
    controls: [slider('e', 'band', 0.06, 0.9, 0.01, 0.35, n2), slider('j', 'jump that stays', 0, 0.6, 0.02, 0.2, n2)],
    draw(g, at, v) {
      const end = at(5), n = 36, j = mix(mix(0, 0.45, at(4)), v.j, end), e = mix(mix(mix(0.6, 0.2, at(3)), 0.3, at(4)), v.e, end), a = (k) => (k % 2 ? -1 : 1) * (j + 1.35 / (k + 0.4)) + 0.25 * Math.sin(k * 1.7) / k, mid = j * at(4) * (1 - end), T = range(n, (i) => a(i + 1)), out = T.map((y) => Math.abs(y - mid) >= e), last = out.lastIndexOf(true), stay = j + mid < e, N = stay ? last + 2 : null, xN = stay ? N - 0.5 : n + 1, sh = Math.floor(at(0) * n);
      g.panel([16, 16, 368, 214], [0, n + 1, -1.35, 1.35], () => {
        g.rect(0, mid - e, n + 1, 2 * e, { c: 'green', w: 1, fill: 0.16, o: at(1) }); g.line([[0, mid], [n + 1, mid]], { c: 'soft', w: 2, dash: true });
        if (stay) g.line([[xN, -1.35], [xN, 1.35]], { c: 'red', w: 2.5, o: at(2) });
        T.forEach((y, i) => { if (i < sh || at(0) >= 1) g.dot([i + 1, Math.max(-1.3, Math.min(1.3, y))], { r: 4.5, c: at(1) < 0.5 ? 'blue' : out[i] ? 'red' : 'green' }); });
      });
      hud(g); g.text(`band ±${n2(e)}`, [20, 258], { align: 'left', size: 14, c: 'green', o: at(1) }); g.text(stay ? (N > n - 1 ? 'N is off the page' : `N = ${N}`) : 'no N works', [384, 258], { align: 'right', size: 15, bold: true, c: 'red', o: at(2) });
    },
  },
};
