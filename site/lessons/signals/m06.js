// Chapter 6: areas that cancel by symmetry, the overshoot beside a jump, and power shared out among harmonics.
import { PI, TAU, abs, cos, during, floorLine, fx, integral, max, mix, pixels, range, signed, sin, slider, sum, word } from './lib.js';

const partial = (n, t) => (4 / PI) * sum(range(n, (i) => sin(TAU * (2 * i + 1) * t) / (2 * i + 1)));
export default {
  6.1: {
    title: 'What symmetry throws away', ...pixels,
    beats: [
      { say: 'One period of a signal, and a sine wave. How much of the sine is in the signal? Multiply them together.' },
      { say: 'Green area counts for, red against. Here it is all green, so the signal does contain this sine.' },
      { say: 'Now test a cosine. Look at the signal first: turn it half round about the middle, and it lands on itself. It is odd.' },
      { say: 'So every green piece on one side has a matching red piece on the other. They cancel exactly.' },
      { say: 'No cosine of any speed survives that. An odd signal has only sines, and we never had to work out an integral.' },
      { say: 'Try both kinds of signal and both tests. Which pairs always cancel, whatever the harmonic?' },
    ],
    controls: [slider('s', 'signal', 0, 1, 1, 1, (x) => (x ? 'even' : 'odd')), slider('w', 'test wave', 0, 1, 1, 0, (x) => (x ? 'cosine' : 'sine')), slider('k', 'harmonic', 1, 5, 1, 1)],
    draw(g, at, v) {
      const end = at(5), k = end ? v.k : at(4) > 0 ? 1 + Math.min(3, Math.floor(at(4) * 3.99)) : 1, odd = (t) => 2 * t, even = (t) => 1 - 4 * abs(t), x = (t) => mix(odd(t), v.s ? even(t) : odd(t), end), q = mix(at(2), v.w, end), test = (t) => cos(TAU * k * t - ((1 - q) * PI) / 2), prod = (t) => x(t) * test(t), total = integral(prod, -0.5, 0.5);
      g.panel([20, 34, 360, 100], [-0.5, 0.5, -1.2, 1.2], () => { floorLine(g, -0.5, 0.5); g.line([[0, -1.2], [0, 1.2]], { c: 'faint', w: 1.5 }); g.plot(test, -0.5, 0.5, { c: 'pink', w: 2, n: 240, upto: at(0) }); g.plot(x, -0.5, 0.5, { c: 'blue', upto: at(0) }); });
      const o = at(1), half = at(3) > 0 && at(3) < 1 && !end ? at(3) : 1; g.panel([20, 154, 360, 100], [-0.5, 0.5, -1.2, 1.2], () => { floorLine(g, -0.5, 0.5, max(at(0), o)); g.line([[0, -1.2], [0, 1.2]], { c: 'faint', w: 1.5 }); if (o) { if (half < 1) { signed(g, prod, -0.5, 0, 1); signed(g, prod, 0, 0.5 * half, 1); } else signed(g, prod, -0.5, -0.5 + o); } g.plot(prod, -0.5, 0.5, { c: 'ink', w: 1.5, n: 240, upto: during(at(0), 0.5, 1) }); });
      word(g, 'the signal', 20, 20, { c: 'blue', o: at(0) }); word(g, `test: ${q > 0.5 ? 'cosine' : 'sine'}, ${k === 1 ? '1 cycle' : `${k} cycles`}`, 380, 20, { align: 'right', c: 'pink', o: at(0) }); word(g, 'signal × test', 20, 146, { c: 'ink', o: at(0) }); word(g, abs(total) < 0.0005 ? 'total area: 0' : `total area: ${fx(total, 3)}`, 200, 276, { align: 'center', size: 15, c: abs(total) < 0.0005 ? 'soft' : total > 0 ? 'green' : 'red', o });
    },
  },
  6.2: {
    title: 'The overshoot that stays', ...pixels,
    beats: [
      { say: 'Eight sine waves added together to make a jump, from −1 up to 1.' },
      { say: 'At the jump itself the sum is 0, half way between the two sides. Every one of the sine waves is 0 there.' },
      { say: 'Just after the jump, the sum shoots past 1. Its peak is at about 1.18.' },
      { say: 'Add more waves, up to 32. The peak moves in towards the jump, but it gets no lower.', move: 4 },
      { say: 'The overshoot is about 0.18 on a jump of 2: about 9% of the jump, however many more waves you add.' },
      { say: 'Now stay at one fixed place. The ripples there do die away. The peak never settles, but every fixed place away from the jump does.' },
      { say: 'Add waves yourself. Compare the peak with the error at the fixed place.' },
    ],
    controls: [slider('n', 'sine waves', 4, 60, 1, 12)],
    draw(g, at, v) {
      const end = at(6), n = end ? Math.round(mix(60, v.n, end)) : at(5) ? Math.round(mix(32, 60, at(5))) : Math.round(mix(8, 32, at(3))), pk = 1 / (4 * n), top = partial(n, pk), spot = 0.11, val = partial(n, spot), Y = (y) => 34 + 200 * (1 - (y + 1.45) / 2.9), Xp = (t) => 20 + (360 * (t + 0.12)) / 0.37;
      g.panel([20, 34, 360, 200], [-0.12, 0.25, -1.45, 1.45], () => { floorLine(g, -0.12, 0.25); g.line([[-0.12, -1], [0, -1], [0, 1], [0.25, 1]], { c: 'blue', w: 2, o: 0.7 }); g.plot((t) => partial(n, t), -0.12, 0.25, { c: 'yellow', w: 2.5, n: 420, upto: at(0) }); g.line([[-0.12, top], [0.25, top]], { c: 'red', w: 1.5, dash: true, o: at(2), upto: at(2) }); });
      hud(g); g.dot([Xp(0), Y(0)], { c: 'green', r: 6 * at(1), o: at(1) * (1 - 0.6 * at(3)) }); g.dot([Xp(pk), Y(top)], { c: 'red', r: 5, o: at(2) }); g.rect(Xp(0.215), Y(top), 8, Y(1) - Y(top), { c: 'red', w: 0, fill: 0.9, o: at(4) }); g.line([[Xp(spot), Y(1.45)], [Xp(spot), Y(-1.2)]], { c: 'pink', w: 1.5, dash: true, o: at(5) }); g.dot([Xp(spot), Y(val)], { c: 'pink', r: 5, o: at(5) });
      word(g, `${n} sine waves`, 20, 20, { c: 'yellow', o: at(0) }); word(g, `peak ${fx(top)}`, 380, 20, { align: 'right', c: 'red', o: at(2) }); word(g, '0 at the jump', Xp(0) + 12, Y(0) + 14, { c: 'green', o: at(1) * (1 - at(3)) }); word(g, `${fx((top - 1) * 50, 0)}% of the jump`, 380, Y(1) + 16, { align: 'right', c: 'red', o: at(4) });
      word(g, `overshoot at the peak: ${fx(top - 1, 3)}`, 20, 254, { c: 'red', o: at(5) }); word(g, `error at the fixed place: ${fx(abs(val - 1), 3)}`, 20, 276, { c: 'pink', o: at(5) });
    },
  },
  6.3: {
    title: 'Each harmonic has its own power', ...pixels,
    beats: [
      { say: 'A constant 1, a cosine of height 2 and a faster sine of height 1, added together. What is the average power?' },
      { say: 'Power is the average of the square. Squaring a sum gives each part squared, and also cross terms: one part times another.' },
      { say: 'Here is the cosine times the sine. Over a whole period there is as much red as green. It averages to 0, and so do the other cross terms.' },
      { say: 'So only the squares count. The constant’s square is 1 all the time.' },
      { say: 'The cosine’s square swings between 0 and 4, evenly about the middle. Its average is 2: half the height squared.' },
      { say: 'The sine gives half of 1. The powers simply stack: 1 + 2 + 0.5 = 3.5.' },
      { say: 'Set the heights. What does doubling one of the waves do to its share?' },
    ],
    controls: [slider('c', 'constant', 0, 2, 0.5, 1), slider('a', 'cosine', 0, 3, 0.5, 1), slider('b', 'sine', 0, 3, 0.5, 2)],
    draw(g, at, v) {
      const end = at(6), c = mix(1, v.c, end), A = mix(2, v.a, end), B = mix(1, v.b, end), w1 = (t) => A * cos(TAU * t), w2 = (t) => B * sin(TAU * 3 * t), x = (t) => c + w1(t) + w2(t), shares = [[c * c, 'pink', at(3)], [(A * A) / 2, 'blue', at(4)], [(B * B) / 2, 'green', at(5)]], power = sum(shares.map((s) => s[0]));
      g.panel([20, 34, 260, 96], [0, 1, -max(3, A + B), max(4.2, c + A + B + 0.2)], () => { floorLine(g, 0, 1); g.plot(() => c, 0, 1, { c: 'pink', w: 1.5, upto: at(0) }); g.plot(w1, 0, 1, { c: 'blue', w: 1.5, upto: at(0) }); g.plot(w2, 0, 1, { c: 'green', w: 1.5, upto: at(0) }); g.plot(x, 0, 1, { c: 'yellow', w: 3, upto: during(at(0), 0.3, 1) }); });
      const sq = end ? 1 : at(1) * (1 - at(2)), cr = at(2) * (1 - at(3)), s1 = at(3) * (1 - at(4)), s2 = at(4) * (1 - at(5)), s3 = at(5) * (1 - end), hi = end ? max(5, 1.05 * (c + A + B) ** 2) : cr > 0 && !s1 ? 2.4 : sq && !cr ? 17 : 4.6;
      g.panel([20, 164, 260, 96], [0, 1, cr && !s1 ? -2.4 : -0.03 * hi, hi], () => { floorLine(g, 0, 1, at(1)); if (sq) { g.area((t) => x(t) ** 2, 0, 1, { c: 'yellow', o: sq }); g.line([[0, power], [1, power]], { c: 'ink', w: 2, dash: true, o: end }); } if (cr) { signed(g, (t) => w1(t) * w2(t), 0, 1, cr); } [[() => c * c, 'pink', s1, c * c], [(t) => w1(t) ** 2, 'blue', s2, (A * A) / 2], [(t) => w2(t) ** 2, 'green', s3, (B * B) / 2]].forEach(([f, h, o, m]) => { if (o) { g.area(f, 0, 1, { c: h, o }); g.line([[0, m], [1, m]], { c: 'ink', w: 2, dash: true, o }); } }); });
      word(g, 'the signal and its parts', 20, 20, { c: 'yellow', o: at(0) }); const cap = s3 ? ['the sine squared, average 0.5', 'green'] : s2 ? ['the cosine squared, average 2', 'blue'] : s1 ? ['the constant squared', 'pink'] : cr ? ['cosine × sine', 'soft'] : ['the signal squared', 'yellow']; word(g, end ? 'the signal squared' : cap[0], 20, 150, { c: end ? 'yellow' : cap[1], o: at(1) });
      let y = 0; g.panel([312, 34, 60, 226], [0, 1, 0, max(4, power * 1.02)], () => { g.line([[0, 0.01], [1, 0.01]], { c: 'soft', w: 1.5, o: at(3) }); shares.forEach(([s, h, o]) => { g.rect(0.15, y, 0.7, s * o, { c: h, w: 0, fill: 0.85, o: o ? 1 : 0 }); y += s * o; }); }); word(g, 'power', 342, 20, { align: 'center', o: at(3) }); word(g, `average power ${fx(end ? power : y)}`, 380, 282, { align: 'right', c: 'ink', o: at(3) });
    },
  },
  6.4: {
    title: 'What a wave’s shape says about its harmonics', ...pixels,
    beats: [
      { say: 'An odd signal has no cosines. In the same way an even signal, which is its own mirror image about time 0, has no sines.' },
      { say: 'Here is another symmetry. Slide this wave along by half a period, and it has turned upside down.' },
      { say: 'Harmonic 1 does that by itself. Half a period is half a cycle, and that turns it over. Harmonic 3 slides by one and a half cycles, so it turns over too.' },
      { say: 'Harmonic 2 slides by a whole cycle and looks the same as before. So a wave that turns over can’t contain it, nor 4, 6 or 8.' },
      { say: 'And if the wave looks the same after half a period? Then the odd harmonics are the ones that can’t be there.' },
      { say: 'Next, sharpness. A square wave jumps. Compared with the first, its harmonics have heights 1, 1/3, 1/5, 1/7. They fall like $1/k$.' },
      { say: 'A triangle wave has corners but no jumps. Its heights are 1, 1/9, 1/25, 1/49. They fall like $1/k^2$, much faster.' },
      { say: 'Why? The slope of the triangle is a square wave. Taking the slope multiplies harmonic $k$ by $k$, and $k \\times 1/k^2 = 1/k$.' },
      { say: 'Set how long each jump takes, as a share of the period. What happens to the fast harmonics when it is no longer sudden?' },
    ],
    controls: [slider('r', 'time taken by a jump', 0, 0.5, 0.05, 0.15, (x) => fx(x))],
    draw(g, at, v) {
      const i = at(8) ? 8 : at(7) ? 7 : at(6) ? 6 : at(5) ? 5 : at(4) ? 4 : at(3) ? 3 : at(2) ? 2 : at(1) ? 1 : 0, p = at(i), h = (k) => (t) => cos(TAU * k * t), top = (f, o = {}) => g.plot(f, i ? 0 : -1, i ? 2 : 1, { n: 600, w: 3, c: 'blue', ...o }), A = [20, 34, 360, 90], B = [20, 154, 360, 96];
      const even = (t) => 0.7 * cos(TAU * t) + 0.45 * cos(TAU * 2 * t) - 0.2, turns = (t) => 0.75 * sin(TAU * t) + 0.45 * cos(TAU * 3 * t), same = (t) => 0.65 * sin(TAU * 2 * t) + 0.45 * cos(TAU * 4 * t), tri = (t) => (2 / PI) * Math.asin(sin(TAU * t)), edge = (r) => (t) => Math.max(-1, Math.min(1, tri(t) / (2 * Math.max(r, 0.002)))), sinc = (u) => (u < 1e-9 ? 1 : abs(sin(PI * u) / (PI * u))), ramp = i === 5 ? 0 : i === 8 ? mix(0.5, v.r, p) : mix(0, 0.5, i === 6 ? p : 1);
      const box = (R, lo, draw) => g.panel(R, [lo, lo + 2, -1.3, 1.3], () => { floorLine(g, lo, lo + 2); draw(); });
      if (i === 0) { box([20, 60, 360, 130], -1, () => { g.line([[0, -1.3], [0, 1.3]], { c: 'pink', w: 2, dash: true }); g.plot(even, 0, 1, { c: 'blue', n: 300, upto: p * 2 }); g.line(range(121, (j) => [-(j / 120), even(j / 120)]), { c: 'yellow', w: 3, upto: during(p, 0.5, 1) }); }); word(g, 'time 0', 200, 46, { align: 'center', c: 'pink' }); word(g, 'an even signal', 380, 210, { align: 'right', c: 'blue', o: p }); word(g, 'its mirror image', 20, 210, { c: 'yellow', o: during(p, 0.5, 1) }); return; }
      if (i <= 4) {
        const [f, u] = i === 1 ? [turns, null] : i === 2 ? [h(1), h(3)] : i === 3 ? [h(2), h(4)] : [same, null], s = p / 2, flip = i < 3, tone = flip ? 'red' : 'green';
        box(A, 0, () => { top(f, { upto: 1, o: u ? 0.55 : 1 }); if (u) top((t) => f(t - s), { c: 'yellow', w: 2.5 }); }); box(B, 0, () => { if (u) { top(u, { o: 0.55 }); top((t) => u(t - s), { c: 'yellow', w: 2.5 }); } else top((t) => f(t - s), { c: 'yellow' }); }); g.view([0, 400, 300, 0], true); g.line([[20, 270], [20 + 180 * s, 270]], { c: 'pink', w: 4 });
        word(g, u ? (i === 2 ? 'harmonic 1' : 'harmonic 2') : 'the wave', 20, 20, { c: 'blue' }); word(g, u ? (i === 2 ? 'harmonic 3' : 'harmonic 4') : 'the same wave, sliding', 20, 142, { c: u ? 'blue' : 'yellow' }); word(g, flip ? 'turned upside down' : 'back as it was', 380, 142, { align: 'right', c: tone, o: during(p, 0.9, 1) }); word(g, 'slid by half a period', 120, 270, { c: 'pink' }); word(g, 'two periods shown', 380, 20, { align: 'right', size: 12 }); return;
      }
      const slope = i === 7 ? p : 0, ks = [1, 3, 5, 7, 9], size = (k) => sinc(k * ramp) / k / sinc(ramp), tall = (k) => mix(size(k), 1 / k, slope);
      box(A, 0, () => { top(edge(ramp), { upto: i === 5 ? p : 1, o: 1 - 0.5 * slope }); if (slope) top((t) => edge(0)(t + 0.25), { c: 'pink', upto: slope }); });
      g.panel(B, [0, 10, 0, 1.08], () => { g.line([[0, 0.005], [10, 0.005]], { c: 'soft', w: 1.5 }); ks.forEach((k) => { g.rect(k - 0.3, 0, 0.6, tall(k) * (i === 5 ? p : 1), { c: slope ? 'pink' : 'yellow', w: 0, fill: 0.85 }); }); }); ks.forEach((k) => { word(g, k, 20 + 36 * k, 260, { align: 'center', size: 12 }); word(g, i === 5 || slope > 0.95 ? (k === 1 ? '1' : `1/${k}`) : i === 6 && p > 0.95 ? (k === 1 ? '1' : `1/${k * k}`) : fx(tall(k), 3), 20 + 36 * k + (k > 1 ? 0 : 20), 246 - 88 * (k === 1 ? 0.9 : tall(k)) - 8, { align: 'center', size: 12, c: 'ink' }); });
      word(g, i === 5 ? 'square wave: it jumps' : i === 8 ? (v.r < 0.01 ? 'it jumps' : `each jump takes ${fx(ramp)} of a period`) : 'triangle wave: only corners', 20, 20, { c: 'blue' }); word(g, 'its slope', 380, 20, { align: 'right', c: 'pink', o: slope }); word(g, slope ? 'harmonics of the slope' : 'height of each harmonic', 380, 142, { align: 'right', c: slope ? 'pink' : 'yellow' }); word(g, 'harmonic number k', 200, 278, { align: 'center' });
    },
  },
};
function hud(g) { g.view([0, 400, 300, 0], true); }
