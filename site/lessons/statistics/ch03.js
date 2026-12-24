// Chapter 3: a QQ plot built point by point, and a density estimate as a sum of bumps.
import { PIX, range, total, mean, sdOf, sorted, fix, to, ruler, memo, seeded, during, mix, invPhi, bell, through } from './kit.js';

// ---------- 3.1  Forty values whose shape can be skewed or given heavier tails.
const NQ = 40, ZQ = range(0, NQ - 1).map((i) => invPhi((i + 0.5) / NQ));
const bend = (z, a, t) => { const w = Math.sign(z) * Math.abs(z) ** (1 + t); return Math.abs(a) < 1e-6 ? w : (Math.exp(a * w) - 1) / a; };
const zsOf = memo((s) => { const r = seeded(4100 + s); return sorted(range(1, NQ).map(() => invPhi(0.002 + 0.996 * r()))); });
// ---------- 3.2  Thirty reaction times from two kinds of user.
const NK = 30, TRUE = (x) => 0.6 * bell(x, 25, 4) + 0.4 * bell(x, 47, 4);
const timesOf = memo((s) => { const r = seeded(5200 + s); return sorted(range(1, NK).map(() => { const c = r() < 0.6 ? 25 : 47, g = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return Math.min(66, Math.max(4, c + 4 * g)); })); });
const kde = (d, h, x) => total(d.map((v) => bell(x, v, h))) / d.length;

export default {
  '3.1': {
    title: 'A QQ plot straightens a normal sample',
    beats: [
      { say: 'Forty values on a number line. Are they normally distributed? A histogram of forty is too rough to say.' },
      { say: 'Cut the normal curve into forty slices of equal area and mark the middle of each: $z_i$ has area $(i - 0.5)/40$ to its left.' },
      { say: 'Sort the data and pair them off: smallest value against smallest $z$, and so on. Each value rises to its own height above its $z$.', move: 3.6 },
      { say: 'This sets quantiles against quantiles: a QQ plot. Normal data have quantiles $\\mu + \\sigma z$, so the points fall along a line: height $\\bar x$ at $z = 0$, slope $s$. The mean and SD drop out; only shape is left.' },
      { say: 'Stretch the upper values into a long right tail. The low end is bunched, the high end strung out, and both ends sit above the line.', move: 3.2 },
      { say: 'Make both tails heavy instead. The low end falls below the line and the high end rises above it: an S. Lesson 3.13 shows the other bends.', move: 3.2 },
      { say: 'Set the shape and draw fresh samples. With skew and tails at zero the data are truly normal: how far do the end points stray by chance alone?' },
    ],
    controls: [{ id: 'a', label: 'skew', min: -0.6, max: 0.6, step: 0.1, value: 0 }, { id: 't', label: 'tails', min: -0.5, max: 0.6, step: 0.1, value: 0 }, { id: 's', label: 'sample', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const a = through([0, 0.5, 0, v.a], [at(4), at(5), at(6)]), t = through([0, 0, 0.55, v.t], [at(4), at(5), at(6)]), zs = zsOf(at(6) > 0.5 ? v.s : 1), x = zs.map((z) => bend(z, a, t)), m = mean(x), s = sdOf(x);
      const lo = Math.min(x[0], m - 2.6 * s), hi = Math.max(x[NQ - 1], m + 2.6 * s), pad = (hi - lo) * 0.06, X = to(lo - pad, hi + pad, 50, 370), Y = to(lo - pad, hi + pad, 262, 62), Z = to(-2.6, 2.6, 50, 370), fly = at(2);
      g.line([[50, 34], [370, 34]], { c: 'soft', w: 1.5, o: 1 - 0.6 * fly }); g.text('the data', [50, 18], { align: 'left', size: 12, c: 'soft', o: 1 - 0.6 * fly });
      ruler(g, Z, 274, [-2, -1, 0, 1, 2], { o: at(1) }); g.text('normal quantile z', [370, 252], { align: 'right', size: 12, c: 'soft', o: at(1) });
      ZQ.forEach((z, i) => g.line([[Z(z), 266], [Z(z), 274]], { c: 'yellow', w: 1.5, o: during(at(1), i * 0.015, i * 0.015 + 0.4) }));
      g.line([[Z(-2.6), Y(m - 2.6 * s)], [Z(2.6), Y(m + 2.6 * s)]], { c: 'red', w: 2, o: at(3) });
      if (at(4) > 0) g.line(range(0, 52).map((i) => { const z = -2.6 + i * 0.1; return [Z(z), Math.max(50, Math.min(266, Y(bend(z, a, t))))]; }), { c: 'soft', w: 1.5, dash: true, o: at(4) * 0.9 });
      x.forEach((p, i) => { const k = during(fly, i * 0.012, i * 0.012 + 0.5); g.dot([mix(X(p), Z(ZQ[i]), k), mix(34, Y(p), k)], { c: 'blue', r: 3.4, o: during(at(0), i * 0.012, i * 0.012 + 0.4) }); });
      const off = (i) => (x[i] - (m + s * ZQ[i])) / s, word = (d) => (Math.abs(d) < 0.05 ? 'on the line' : `${fix(Math.abs(d))} SD ${d > 0 ? 'above' : 'below'}`);
      g.text(`highest value: ${word(off(NQ - 1))}`, [56, 62], { align: 'left', size: 12, c: 'blue', o: at(3) }); g.text(`lowest value: ${word(off(0))}`, [56, 78], { align: 'left', size: 12, c: 'blue', o: at(3) });
      g.text('line: mean + SD × z', [56, 94], { align: 'left', size: 12, c: 'red', o: at(3) }); g.text('dashed: the exact shape', [56, 110], { align: 'left', size: 12, c: 'soft', o: at(4) });
    },
  },
  '3.2': {
    title: 'A density estimate is a sum of bumps',
    beats: [
      { say: 'Thirty reaction times, drawn from the dashed curve: two kinds of user. In practice the dashed curve is what we want and cannot see.' },
      { say: 'Put a small normal bump on every value, each with area $1/30$. The width of a bump is the bandwidth $h$.' },
      { say: 'Add the bumps. The total is the kernel density estimate $\\hat f(x) = \\frac{1}{nh}\\sum \\varphi\\!\\left(\\frac{x - x_i}{h}\\right)$, with area 1 like any density.' },
      { say: 'With narrow bumps the estimate chases every gap between neighbours. A new sample would put the spikes elsewhere.', move: 3 },
      { say: 'Widen them. The spikes merge and the two groups stand out.', move: 3.4 },
      { say: 'Widen further and the valley fills in. The curve is now steady from sample to sample, and wrong in the same way every time. For an edge at 0 see lesson 3.14.', move: 3.4 },
      { say: 'The miss is the squared gap to the true curve, summed along the axis. Find the $h$ that makes it smallest. Is it near $1.06\\,s\\,n^{-1/5}$, Silverman\'s rule? Does it hold for other samples?' },
    ],
    controls: [{ id: 'h', label: '$h$', min: 0.4, max: 14, step: 0.2, value: 6 }, { id: 's', label: 'sample', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const d = timesOf(at(6) > 0.5 ? v.s : 1), h = through([1.6, 0.6, 3.2, 13, v.h], [at(3), at(4), at(5), at(6)]), X = to(0, 70, 30, 370), base = 236, Y = (y) => Math.max(50, base - (y / 0.1) * 170);
      ruler(g, X, base, [0, 10, 20, 30, 40, 50, 60, 70], { o: 1 }); g.text('ms', [384, base + 14], { size: 11, c: 'soft' });
      g.line(range(0, 140).map((i) => [X(i / 2), Y(TRUE(i / 2))]), { c: 'soft', w: 1.5, dash: true, o: at(0) });
      const bumps = at(1) * (1 - 0.7 * during(at(3), 0, 0.6));
      if (bumps > 0) d.forEach((p, i) => g.line(range(-12, 12).map((j) => { const x = p + (j / 4) * h; return [X(Math.max(0, Math.min(70, x))), Y(bell(x, p, h) / NK)]; }), { c: 'yellow', w: 1.2, o: bumps * during(at(1), i * 0.02, i * 0.02 + 0.4) }));
      const grid = range(0, 280).map((i) => i / 4), est = grid.map((x) => kde(d, h, x)), shown = Math.round(280 * during(at(2), 0, 0.8));
      if (at(2) > 0) g.line(grid.slice(0, shown + 1).map((x, i) => [X(x), Y(est[i])]), { c: 'blue', w: 2.5, o: at(2) });
      d.forEach((p, i) => g.dot([X(p), base], { c: 'ink', r: 3, o: during(at(0), i * 0.015, i * 0.015 + 0.4) }));
      const miss = 1000 * total(grid.map((x, i) => (est[i] - TRUE(x)) ** 2)) * 0.25, rule = 1.06 * sdOf(d) * NK ** -0.2;
      g.text(`h = ${fix(h, 1)} ms`, [370, 22], { align: 'right', size: 13, c: 'blue', bold: true, o: at(1) });
      g.text(`miss × 1000: ${fix(miss)}`, [370, 40], { align: 'right', size: 12, c: 'red', o: at(6) });
      g.text(`Silverman's rule: ${fix(rule, 1)} ms`, [370, 58], { align: 'right', size: 12, c: 'soft', o: at(6) });
      g.text('dashed: the truth', [30, 22], { align: 'left', size: 12, c: 'soft', o: at(0) });
    },
  },
};
