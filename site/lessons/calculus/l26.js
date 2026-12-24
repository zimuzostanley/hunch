// Chapter 26: why every slice of a ball has the same share of its skin, and why a tube unrolls into a slab.
import { mix, slider, range, n1, n2, hud, PI } from './lib.js';

export default {
  '26.1': {
    title: 'Every slice gets the same crust',
    beats: [
      { say: 'A ball of radius 1, seen from the side, and a thin slice of it. How much of the skin belongs to this slice?' },
      { say: 'The skin of the slice is a band. Its area is the distance round, $2\\pi r$, times its slanted width.' },
      { say: 'Move the slice towards the end of the ball. The band gets shorter: $r$ falls.' },
      { say: 'Go on. The skin is more and more tilted, so the same thickness cuts off a wider and wider band.' },
      { say: 'The two effects cancel exactly. Radius times slant width stays the same all the way along. This is the hat-box theorem of Archimedes.' },
      { say: 'Move the slice yourself. The band of the box around the ball has the same area too. What does this say about the whole skin?' },
    ],
    controls: [slider('x', 'place', -0.9, 0.9, 0.01, 0.4, n2), slider('w', 'thickness', 0.05, 0.4, 0.01, 0.15, n2)],
    draw(g, at, v) {
      const end = at(5), move = at(2), w = mix(0.14, v.w, end), x = Math.max(-1 + w / 2, Math.min(1 - w / 2, mix(mix(mix(0.05, 0.6, move), 0.86, at(3)), v.x, end))), a = x - w / 2, b = x + w / 2, y = (t) => Math.sqrt(Math.max(0, 1 - t * t)), arc = (s) => range(25, (i) => { const A = Math.asin(a), B = Math.asin(b), t = A + ((B - A) * i) / 24; return [Math.sin(t), s * Math.cos(t)]; });
      const slant = Math.asin(b) - Math.asin(a), rad = w / slant, box = Math.max(at(5), 0);
      g.panel([14, 20, 250, 250], [-1.12, 1.12, -1.12, 1.12], () => {
        const circ = range(121, (i) => [Math.cos((PI * i) / 60), Math.sin((PI * i) / 60)]); g.poly(circ, { c: 'blue', w: 2.5, fill: 0.12, o: at(0) });
        g.poly([[-1, -1], [1, -1], [1, 1], [-1, 1]], { c: 'soft', w: 1.5, o: box }); g.poly([[a, -1], [b, -1], [b, 1], [a, 1]], { c: 'green', w: 1, fill: 0.15, o: box }); g.line([[a, 1], [b, 1]], { c: 'green', w: 5, o: box }); g.line([[a, -1], [b, -1]], { c: 'green', w: 5, o: box });
        g.poly([...arc(1), ...arc(-1).reverse()], { c: 'blue', w: 1.5, fill: 0.4 }); g.line(arc(1), { c: 'yellow', w: 6, o: at(1) }); g.line(arc(-1), { c: 'yellow', w: 6, o: at(1) });
        g.line([[-1.1, 0], [1.1, 0]], { c: 'soft', w: 1, dash: true }); g.line([[x, 0], [x, y(x)]], { c: 'red', w: 3, o: at(1) });
      });
      hud(g); const X = 276, bar = (yy, len, c, o) => g.rect(X, yy, 118 * len, 12, { c, fill: 0.8, w: 0, o });
      g.text(`radius ${n2(rad)}`, [X, 60], { align: 'left', size: 13, c: 'red', o: at(1) }); bar(70, rad, 'red', at(1));
      g.text(`slant ${n2(slant)}`, [X, 116], { align: 'left', size: 13, c: 'yellow', o: at(1) }); bar(126, Math.min(1, slant / 0.62), 'yellow', at(1));
      g.text(`product ${n2(rad * slant)}`, [X, 172], { align: 'left', size: 13, bold: true, c: 'green', o: at(4) }); bar(182, Math.min(1, w / 0.42), 'green', at(4));
      g.text(`thickness ${n2(w)}`, [X, 222], { align: 'left', size: 13, c: 'soft', o: at(4) });
    },
  },
  '26.2': {
    title: 'A tube unrolls into a slab',
    beats: [
      { say: 'A region, and an axis on its left. We will spin the region round the axis. Take one thin upright strip.' },
      { say: 'Spinning, the strip sweeps out a thin tube. Its radius is the distance $x$ from the axis.' },
      { say: 'Slit the tube and unroll it. It becomes a flat slab, $2\\pi x$ long and as high as the strip.' },
      { say: 'A strip farther out makes a longer slab from the same area. So each bit of area counts $2\\pi x$ times.' },
      { say: 'Add up. The volume is $2\\pi$ times the average $x$ times the area. The average $x$ is where the region would balance.' },
      { say: 'Move the axis away by $k$. The region is the same. By how much does the volume grow with each step, and why always the same?' },
    ],
    controls: [slider('k', 'axis moved by k', 0, 1.5, 0.05, 0.5, n2), slider('s', 'strip', 1, 2.8, 0.02, 1.6, n2)],
    draw(g, at, v) {
      const end = at(5), k = mix(0, v.k, end), p = 1, q = 2.8, f = (x) => 0.35 + 0.9 * Math.sin(((x - 0.7) * PI) / 2.4), s = mix(mix(1.5, 2.45, at(3)), v.s, end), rad = s + k, h = f(s), n = 400, d = (q - p) / n, A = range(n, (i) => f(p + (i + 0.5) * d) * d).reduce((a, b) => a + b, 0), M = range(n, (i) => (p + (i + 0.5) * d) * f(p + (i + 0.5) * d) * d).reduce((a, b) => a + b, 0), mean = M / A, xs = range(41, (i) => p + ((q - p) * i) / 40);
      g.panel([14, 10, 372, 124], [-1.65, 3.2, -0.15, 1.45], () => {
        g.line([[-k, -0.15], [-k, 1.4]], { c: 'red', w: 2.5, dash: true }); g.line([[-1.6, 0], [3.1, 0]], { c: 'soft', w: 1 });
        g.poly([[p, 0], ...xs.map((x) => [x, f(x)]), [q, 0]], { c: 'blue', w: 2, fill: 0.3, o: at(0) }); g.rect(s - 0.04, 0, 0.08, h, { c: 'yellow', w: 1, fill: 0.9 });
        g.line([[-k, -0.07], [s, -0.07]], { c: 'yellow', w: 2, o: at(1) }); g.line([[mean, 0], [mean, 1.3]], { c: 'green', w: 2.5, o: at(4) }); g.dot([mean, 0], { c: 'green', r: 5, o: at(4) });
      });
      const u = Math.min(0.9999, Math.max(at(2), end)), S = 13.2, half = PI * rad, rim = (z) => range(61, (i) => { const t = (-1 + i / 30) * half, a = 1 - u, th = (t / rad) * a, R = rad / a; return [200 + S * R * Math.sin(th), 226 + z + S * 0.34 * (R * Math.cos(th) - rad * (u < 1 ? 1 / a - 0 : 0) + rad * (1 - u))]; });
      hud(g); const lo = rim(20), hi = rim(20 - 44 * h); for (let i = 0; i < 60; i += 3) g.poly([lo[i], lo[i + 3], hi[i + 3], hi[i]], { c: 'yellow', w: 0, fill: 0.3, o: at(1) }); g.line([hi[0], ...lo, hi[60]], { c: 'yellow', w: 1.5, o: at(1) }); g.line(hi, { c: 'yellow', w: 2.5, o: at(1) });
      g.text(`length ${n1(2 * PI * rad)}`, [24, 286], { align: 'left', size: 13, c: 'yellow', o: at(2) }); g.text(`average distance ${n2(mean + k)}`, [200, 286], { size: 13, c: 'green', o: at(4) }); g.text(`volume ${n1(2 * PI * (M + k * A))}`, [386, 286], { align: 'right', size: 13, bold: true, o: at(4) });
    },
  },
};
