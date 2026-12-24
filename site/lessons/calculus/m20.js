// Chapters 20, 23, 25, 26 and 36, fourth pass: the rules of the integral, a ladder of powers, the Laplace transform, a hanging chain, and two knobs.
import { clamp, mix, slider, range, n1, n2, n3, hud, PI } from './lib.js';

const m = (s) => String(s).replace('-', '−');
const f = (x) => 0.5 * x * x - 2.6 * x + 2.4, F = (x) => x ** 3 / 6 - 1.3 * x * x + 2.4 * x;
const W = (n) => (n === 0 ? PI / 2 : n === 1 ? 1 : ((n - 1) / n) * W(n - 2));
const HALF = PI / 2, sinh = Math.sinh, cosh = Math.cosh;

export default {
  '20.2': {
    title: 'What you may do with an integral',
    beats: [
      { say: 'Area above the axis counts as plus, area below as minus. Sweep from left to right and keep the balance.', move: 5 },
      { say: 'Cut the way at $c$. The two parts add up to the whole, wherever the cut is: no strip is lost, none is counted twice.', move: 5 },
      { say: 'It works even with $c$ beyond the end. Then you go too far and come back. On the way back the widths are negative, so the strips are taken off again.', move: 5 },
      { say: 'That is why swapping the ends swaps the sign: $\\int_b^a f\\,dx = -\\int_a^b f\\,dx$.', move: 4 },
      { say: 'Double every height and every strip doubles. So a fixed factor passes through the sign: $\\int k f\\,dx = k\\int f\\,dx$.', move: 4 },
      { say: 'Now lay a second graph $g$ on top of $f$. Each strip gets a piece of $g$ added to it. So the integral of a sum is the sum of the integrals.', move: 4 },
      { say: 'And the area fits between two boxes: the lowest height times the width, and the highest height times the width.', move: 3 },
      { say: 'Move the cut $c$, even past the end at 4. The total never changes.' },
    ],
    controls: [slider('c', 'cut $c$', 0, 5, 0.05, 2, n2)],
    draw(g, at, v) {
      const end = at(7), lay = at(5) * (1 - at(6)) * (1 - end), sum = at(5) > 0 && at(6) <= 0, G = (x) => 0.5 + 0.15 * x, back = at(3) * (1 - at(4)) * (1 - end), k = end ? 1 : 1 + at(4) * (1 - at(5)), far = at(2) > 0 && at(3) <= 0, c = end ? v.c : far ? (at(2) < 0.5 ? mix(4, 5, at(2) * 2) : 5) : mix(0.5, 3.4, at(1)), cut = Math.max(end, at(3) > 0 ? 0 : Math.max(at(1), at(2))), H = (x) => k * f(x), B = 4;
      const signed = (a, b, p) => { if (b <= a) return; const stops = [a, ...[1.2, 4].filter((z) => z > a && z < b), b]; for (let i = 0; i + 1 < stops.length; i++) { const u = stops[i], w = stops[i + 1]; g.area(H, u, w, { c: p.c ?? (f((u + w) / 2) > 0 ? 'blue' : 'red'), fill: p.fill ?? 0.45, o: p.o ?? 1 }); } };
      g.panel([24, 14, 352, 214], [-0.1, 5.3, -2.1, 5.1], () => {
        if (at(6) > 0 && !end) { g.rect(0, -0.98, 4, 0.98, { c: 'red', w: 2, o: at(6) }); g.rect(0, 0, 4, 2.4, { c: 'blue', w: 2, o: at(6) }); }
        if (!cut) { if (at(3) > 0 && at(4) <= 0) { signed(0, B, { o: 1 - 0.75 * back }); const p = mix(B, 0, at(3)); if (p < 1.2) g.area(H, p, 1.2, { c: 'red', fill: 0.5 }); g.area(H, Math.max(1.2, p), 4, { c: 'blue', fill: 0.5 }); g.line([[p, -1.6], [p, 3.4]], { c: 'yellow', w: 2.5 }); } else signed(0, at(0) < 1 ? 5 * at(0) * 0.8 : B, {}); }
        else { signed(0, Math.min(c, B), { c: 'green' }); if (c < B) signed(c, B, { c: 'yellow' }); else { signed(B, c, { c: 'pink', fill: 0.5 }); if (far && at(2) > 0.5) { const p = mix(5, B, at(2) * 2 - 1); g.line([[p, -1.6], [p, 3.4]], { c: 'yellow', w: 2.5 }); signed(p, 5, { c: 'yellow', fill: 0.55 }); } } g.line([[c, -1.6], [c, 3.4]], { c: 'ink', w: 2, o: cut }); }
        if (lay > 0) { const xs = range(41, (i) => i / 10); g.poly([...xs.map((x) => [x, H(x)]), ...xs.slice().reverse().map((x) => [x, H(x) + lay * G(x)])], { c: 'green', w: 1, fill: 0.55 }); for (const x of range(9, (i) => i / 2)) g.line([[x, H(x)], [x, H(x) + lay * G(x)]], { c: 'green', w: 1.5 }); }
        g.line([[-0.1, 0], [5.3, 0]], { c: 'soft', w: 1.5 }); g.plot(H, 0, 5.2, { c: 'ink', w: 3 });
      }, true);
      hud(g); const px = (x) => 24 + (352 * (x + 0.1)) / 5.4; [0, 4].forEach((x) => g.text(String(x), [px(x), 240], { size: 13, c: 'soft' }));
      if (cut) { const a = F(c), b = Number(n2(F(4))) - Number(n2(a)); g.text(`0 to c: ${m(n2(a))}`, [24, 262], { align: 'left', size: 14, c: 'green', o: cut }); g.text(`c to 4: ${m(n2(b))}`, [200, 262], { size: 14, c: 'yellow', o: cut }); g.text(`total ${m(n2(F(4)))}`, [376, 262], { align: 'right', size: 14, bold: true, o: cut }); if (c > 4) g.text('c lies beyond the end: the last part runs backwards', [200, 285], { size: 13, c: 'soft', o: cut }); }
      else if (at(3) > 0 && at(4) <= 0) g.text(`from 4 back to ${n1(mix(4, 0, at(3)))}: ${m(n2(F(mix(4, 0, at(3))) - F(4)))}`, [200, 268], { size: 15, bold: true });
      else if (at(6) > 0) g.text(`−0.98 · 4  ≤  ${m(n2(F(4)))}  ≤  2.4 · 4`, [200, 268], { size: 15, bold: true, o: at(6) }); else if (sum) g.text(`f: ${m(n2(F(4)))},   g: ${n2(3.2)},   together ${n2(Number(n2(F(4))) + 3.2)}`, [200, 268], { size: 15, bold: true, o: at(5) }); else if (at(4) > 0) g.text(`heights times ${n2(k)}: balance ${m(n2(k * F(4)))}`, [200, 268], { size: 15, bold: true }); else g.text(`balance so far ${m(n2(F(4 * at(0))))}`, [200, 268], { size: 15, bold: true, o: at(0) });
    },
  },
  '23.2': {
    title: 'A ladder down through the powers',
    beats: [
      { say: 'What is the area under $\\sin^6 x$ from 0 to $\\frac{\\pi}{2}$? No formula comes to mind. So relate it to a lower power.', move: 3 },
      { say: 'Split off one sine and integrate it by parts. The end pieces are 0. What remains is 5 times the area under $\\sin^4 x \\cos^2 x$.', move: 4 },
      { say: 'Now $\\cos^2 x = 1 - \\sin^2 x$. So that yellow area is the gap between $\\sin^4 x$ and $\\sin^6 x$. The area we want has come back.', move: 4 },
      { say: 'So $W_6 = 5(W_4 - W_6)$. Bring both $W_6$ together: $6W_6 = 5W_4$, and $W_6 = \\frac{5}{6}W_4$.' },
      { say: 'The same step works for every power: $W_n = \\frac{n - 1}{n}W_{n - 2}$. Go down until nothing is left but $W_0$, a box $\\frac{\\pi}{2}$ wide and 1 high.', move: 5 },
      { say: 'Then multiply your way up again: $W_6 = \\frac{5}{6} \\cdot \\frac{3}{4} \\cdot \\frac{1}{2} \\cdot \\frac{\\pi}{2} \\approx 0.49$.', move: 5 },
      { say: 'Choose the power. Even powers go down to the box, odd powers to $W_1 = 1$. So only the even ones contain $\\pi$.' },
    ],
    controls: [slider('n', 'power $n$', 0, 16, 1, 6, (n) => String(Math.round(n)))],
    draw(g, at, v) {
      const end = at(6), down = at(4), up = at(5), n = end ? Math.round(v.n) : 6, pow = (k) => (x) => Math.sin(x) ** k, big = [24, 14, 230, 200], lv = down > 0 && !end ? Math.min(3, Math.floor((up > 0 ? 1 - up : down) * 3.999)) : 0, cur = end ? n : 6 - 2 * lv;
      g.panel(big, [0, HALF, 0, 1.08], () => {
        const gap = Math.max(at(1), at(2)) * (1 - down) * (1 - end); if (gap > 0) { const pts = range(61, (i) => (HALF * i) / 60), y = mix(0, 1, at(2)); if (at(2) <= 0) g.area((x) => pow(4)(x) * Math.cos(x) ** 2, 0, HALF, { c: 'yellow', fill: 0.6, o: at(1) }); else g.poly([...pts.map((x) => [x, y * pow(6)(x) + pow(4)(x) - pow(6)(x)]), ...pts.slice().reverse().map((x) => [x, y * pow(6)(x)])], { c: 'yellow', fill: 0.6, w: 1 }); g.plot(pow(4), 0, HALF, { c: 'green', w: 2.5, o: at(2) }); }
        g.area(pow(cur), 0, HALF, { c: 'blue', fill: 0.35 }); g.plot(pow(cur), 0, HALF, { c: 'blue', w: 3.5, upto: end || at(1) > 0 ? 1 : at(0) }); if (down > 0 || end) { const lo = cur - 2; if (lo >= 0) g.plot(pow(lo), 0, HALF, { c: 'soft', w: 1.5, dash: true }); }
        g.line([[0, 0], [HALF, 0]], { c: 'soft', w: 1.5 });
      }, true);
      hud(g); g.text('0', [24, 226], { size: 12.5, c: 'soft' }); g.text('π/2', [254, 226], { size: 12.5, c: 'soft' });
      const list = end ? range(Math.floor(n / 2) + 1, (i) => n - 2 * i).filter((k) => k >= 0) : [6, 4, 2, 0], hOf = (i) => (end ? 26 + 23 * i : 34 + 32 * i);
      list.forEach((k, i) => { const o = end ? 1 : i === 0 ? at(0) : i === 1 ? Math.max(at(2), down) : clamp(down * 3.999 - i + 1); if (o <= 0) return; const lit = end ? i === 0 : lv === i; g.rect(302, hOf(i) - 7, 54 * W(k), 14, { c: lit ? 'blue' : 'soft', fill: lit ? 0.7 : 0.35, o }); g.text(`W${sub(k)}`, [296, hOf(i)], { align: 'right', size: 14, bold: lit, o }); });
      const eq = Math.max(at(3) * (1 - down), 0); g.tex('W_6 = 5(W_4 - W_6)', [24, 256], { align: 'left', size: 15, o: at(2) * (1 - down) * (1 - end) }); g.tex('6W_6 = 5W_4', [230, 256], { align: 'left', size: 15, c: 'yellow', o: eq * (1 - end) });
      if (down > 0 && !end) { g.tex('W_n = \\frac{n - 1}{n}\\,W_{n - 2}', [24, 262], { align: 'left', size: 15, o: down }); g.text(`now n = ${cur}: area ${n3(W(cur))}`, [376, 262], { align: 'right', size: 14.5, bold: true, c: 'blue', o: down }); }
      if (end) { g.text(`W${sub(n)} = ${n3(W(n))}`, [24, 262], { align: 'left', size: 16, bold: true, c: 'blue', o: end }); g.text(n % 2 ? 'ends at W₁ = 1' : 'ends at W₀ = π/2', [376, 262], { align: 'right', size: 14, c: n % 2 ? 'green' : 'yellow', o: end }); }
    },
  },
  '25.3': {
    title: 'One area for every rate of fading',
    beats: [
      { say: 'A signal $f(t)$ goes on for ever, here with the height 1. Multiply it by $e^{-st}$, which fades. Now the area is finite: $\\frac{1}{s}$.', move: 3 },
      { say: 'Fade faster, with a larger $s$, and the area shrinks. Draw the area against $s$. This new function $F(s)$ is the Laplace transform of $f$.', move: 6 },
      { say: 'Now a signal that grows, $e^{t}$. The product is $e^{-(s - 1)t}$, and the area is $\\frac{1}{s - 1}$. The fading must win, so $s$ must be above 1.', move: 6 },
      { say: 'With $s$ below 1 the growth wins, and the area has no end. An improper integral decides where a transform exists.', move: 4 },
      { say: 'Why bother? Integrate $f\'(t)e^{-st}$ by parts: the area is $sF(s) - f(0)$. A slope has turned into a multiplication by $s$.', move: 5 },
      { say: 'So $y\' + y = 1$ with $y(0) = 0$ becomes $sY + Y = \\frac{1}{s}$. That is plain algebra: $Y = \\frac{1}{s(s + 1)}$.' },
      { say: 'Choose the growth $a$ of the signal $e^{at}$ and the fading $s$. When does the area stop being a number?' },
    ],
    controls: [slider('s', 'fading $s$', 0.3, 4, 0.05, 2, n2), slider('a', 'growth $a$', -1, 1.5, 0.05, 0.5, (x) => m(n2(x)))],
    draw(g, at, v) {
      const end = at(6), alg = Math.max(at(4), at(5)) * (1 - end), a = end ? v.a : at(2) > 0 ? clamp(at(2) * 4) : 0, s = end ? v.s : at(4) > 0 ? mix(3, 0.7, at(4)) : at(3) > 0 ? mix(1.4, 0.8, at(3)) : at(2) > 0 ? mix(4, 1.4, at(2)) : at(1) > 0 ? mix(1, 4, at(1)) : 1, d = s - a, P = (t) => Math.exp(-d * t);
      if (alg <= 0) {
        g.panel([24, 20, 204, 190], [0, 5, 0, 2.4], () => { g.area((t) => Math.min(2.4, P(t)), 0, end ? 5 : 5 * at(0), { c: d > 0.001 ? 'yellow' : 'red', fill: 0.45 }); g.plot((t) => Math.min(2.6, Math.exp(a * t)), 0, 5, { c: 'blue', w: 2.5, dash: true }); g.plot((t) => Math.min(2.6, P(t)), 0, 5, { c: d > 0.001 ? 'yellow' : 'red', w: 3 }); g.line([[0, 0], [5, 0]], { c: 'soft', w: 1.5 }); }, true);
        const tr = Math.max(at(1), end); if (tr > 0) g.panel([256, 20, 126, 190], [0, 4.2, 0, 3], () => { g.line([[0, 0], [4.2, 0]], { c: 'soft', w: 1.5, o: tr }); g.line([[0, 0], [0, 3]], { c: 'soft', w: 1.5, o: tr }); const lo = Math.max(0.02, a + 0.3); if (a > 0) g.line([[a, 0], [a, 3]], { c: 'red', w: 1.5, dash: true, o: tr }); if (end || at(2) > 0) g.plot((z) => 1 / (z - a), lo, 4.2, { c: 'green', w: 3 }); else g.plot((z) => 1 / z, 1, Math.max(1.02, s), { c: 'green', w: 3 }); if (d > 0.3) g.dot([s, 1 / d], { r: 6, c: 'green', o: tr }); else g.dot([s, 0.1], { r: 6, c: 'red', o: tr }); }, true);
        hud(g); g.text('time t', [228, 224], { align: 'right', size: 12.5, c: 'soft' }); g.text('fading s', [382, 224], { align: 'right', size: 12.5, c: 'soft', o: tr }); g.text(`s = ${n2(s)}`, [24, 256], { align: 'left', size: 15 }); g.text(d > 0.001 ? `area ${n2(1 / d)}` : 'the area has no end', [382, 256], { align: 'right', size: 15, bold: true, c: d > 0.001 ? 'green' : 'red', o: end ? 1 : at(0) }); g.text('dashed: the signal', [24, 280], { align: 'left', size: 13, c: 'blue' });
      } else {
        const T = Math.max(at(5), 0), y = (t) => 1 - Math.exp(-t); [[y, 'blue', 20, 'signal times fading'], [(t) => Math.exp(-t), 'pink', 120, 'its slope times fading']].forEach(([h, c, top, name]) => { g.panel([24, top, 200, 84], [0, 5, 0, 1.05], () => { g.area((t) => h(t) * Math.exp(-s * t), 0, 5, { c, fill: 0.5 }); g.plot(h, 0, 5, { c, w: 2, dash: true }); g.plot((t) => h(t) * Math.exp(-s * t), 0, 5, { c, w: 2.5 }); g.line([[0, 0], [5, 0]], { c: 'soft', w: 1.2 }); }, true); hud(g); g.text(name, [238, top + 18], { align: 'left', size: 13, c }); });
        const A = 1 / (s * (s + 1)), Bb = 1 / (s + 1); hud(g); g.text(`area F = ${n3(A)}`, [238, 60], { align: 'left', size: 14 }); g.text(`s times F = ${n3(s * A)}`, [238, 82], { align: 'left', size: 14, bold: true }); g.text(`area = ${n3(Bb)}`, [238, 160], { align: 'left', size: 14, bold: true }); g.text(`s = ${n2(s)}`, [24, 226], { align: 'left', size: 14 });
        g.tex('y\' + y = 1', [24, 262], { align: 'left', size: 15, o: T }); g.tex('\\to\\; sY + Y = \\tfrac{1}{s}', [116, 262], { align: 'left', size: 15, c: 'yellow', o: clamp(T * 2 - 0.5) }); g.tex('\\to\\; Y = \\tfrac{1}{s(s + 1)}', [262, 262], { align: 'left', size: 15, c: 'green', o: clamp(T * 3 - 2) });
      }
    },
  },
  '26.5': {
    title: 'The shape of a hanging chain',
    beats: [
      { say: 'Hang a chain between two nails. It looks like a parabola. It is not one, and three forces tell us what it is.', move: 3 },
      { say: 'Take the piece from the lowest point to $P$. It is pulled sideways at the bottom, upwards along the chain at $P$, and its own weight pulls down.', move: 3 },
      { say: 'It hangs still, so the pull at $P$ balances the other two. Its slope is weight over sideways pull. The weight grows with the length $s$, so the slope is $\\frac{s}{a}$.', move: 5 },
      { say: 'A step $dx$ along a slope $y\'$ has the length $\\sqrt{1 + y\'^2}\\,dx$. So the slope grows by the law $y\'\' = \\frac{1}{a}\\sqrt{1 + y\'^2}$.', move: 4 },
      { say: 'The curve $y = a\\cosh\\frac{x}{a}$ obeys it. Its slope is $\\sinh\\frac{x}{a}$, and $\\sqrt{1 + \\sinh^2} = \\cosh$. Its length from the bottom is $a\\sinh\\frac{x}{a}$, just as it should be.' },
      { say: 'The dashed parabola has the same bend at the bottom. It fits a bridge, where the road below is the load, spread evenly along $x$. A free chain climbs faster.', move: 4 },
      { say: 'Change $a$, the sideways pull measured in metres of chain. Tight or slack, the slope at $P$ is always length over $a$.' },
    ],
    controls: [slider('a', '$a$', 0.55, 2.5, 0.05, 1, n2), slider('p', '$P$ at', 0.2, 1.6, 0.05, 1.2, n2)],
    draw(g, at, v) {
      const end = at(6), a = end ? v.a : 1, p = end ? v.p : at(2) > 0 ? mix(0.4, 1.3, at(3) > 0 ? 1 : at(2)) : 1, y = (x) => a * cosh(x / a) - a, L = 1.7, sag = y(L), low = 205, pt = (x, h = y(x)) => [150 + 78 * x, low - 78 * h * Math.min(1, 178 / (78 * Math.max(sag, 0.01)))], ky = 78 * Math.min(1, 178 / (78 * Math.max(sag, 0.01)));
      hud(g); const sw = (1 - at(0)) * 0.5; g.line(range(81, (i) => { const x = -L + (2 * L * i) / 80; return pt(x, y(x) + sw * Math.sin(3 * x) * 0.3 * (1 - (x / L) ** 2)); }), { c: 'blue', w: 4, o: 1 }); [-L, L].forEach((x) => g.dot(pt(x), { r: 5, c: 'ink' }));
      const pc = Math.max(at(1), end); if (pc > 0) { g.line(range(41, (i) => pt((p * i) / 40)), { c: 'yellow', w: 6, upto: end ? 1 : pc }); g.dot(pt(0), { r: 5, c: 'yellow' }); g.dot(pt(p), { r: 6, c: 'yellow', o: pc }); g.text('P', [pt(p)[0] - 15, pt(p)[1] - 8], { size: 15, bold: true, o: pc });
        const s = a * sinh(p / a), u = 26; const H = u * a, V = Math.min(150, u * s); if (at(5) <= 0 || end) { const c = pt(0); g.arrow(c, [c[0] - Math.min(70, 34 * a), c[1]], { c: 'green', w: 3, o: pc }); const mid = pt(p * 0.6); g.arrow(mid, [mid[0], mid[1] + Math.min(48, 26 * s)], { c: 'red', w: 3, o: pc }); }
        const tri = Math.max(at(2), end); if (tri > 0 && (at(5) <= 0 || end)) { const r = Math.min(1, 74 / H, 118 / V), A = [304, 170], B = [A[0] + r * H, A[1]], C = [B[0], A[1] - r * V]; g.arrow(A, B, { c: 'green', w: 3, o: tri }); g.arrow(B, C, { c: 'red', w: 3, o: tri }); g.arrow(A, C, { c: 'yellow', w: 3, o: tri }); g.text('sideways pull', [344, 188], { size: 12.5, c: 'green', o: tri }); }
        if (tri > 0) g.text(`length s = ${n2(s)}    slope s/a = ${n2(s / a)}`, [20, 246], { align: 'left', size: 14.5, bold: true, o: tri }); }
      const law = at(3) * (1 - end); g.tex('y\'\' = \\tfrac{1}{a}\\sqrt{1 + y\'^2}', [20, 276], { align: 'left', size: 15, c: 'yellow', o: law }); g.tex('y = a\\cosh\\tfrac{x}{a}', [232, 276], { align: 'left', size: 15, c: 'blue', o: at(4) * (1 - end) });
      if (at(3) > 0 && at(4) <= 0) { const x0 = mix(0.1, 1.2, at(3)), d = 0.28, A = pt(x0), B = [pt(x0 + d)[0], A[1]], C = pt(x0 + d, y(x0) + d * sinh(x0 / a)); g.line([A, B, C, A], { c: 'pink', w: 2.5 }); }
      const pb = at(5) * (1 - end); if (pb > 0) { g.line(range(61, (i) => { const x = -L + (2 * L * i) / 60; return pt(x, (x * x) / (2 * a)); }), { c: 'pink', w: 2.5, dash: true, o: pb }); g.text('parabola', [342, 116], { size: 13.5, c: 'pink', o: pb }); g.text('chain', [342, 92], { size: 13.5, c: 'blue', o: pb }); }
      if (end) { g.text(`a = ${n2(a)}`, [20, 276], { align: 'left', size: 14.5, c: 'green' }); if (ky < 77) g.text(`heights drawn ×${n2(ky / 78)}`, [380, 276], { align: 'right', size: 12.5, c: 'soft' }); }
    },
  },
  '36.3': {
    title: 'As many knobs as derivatives',
    beats: [
      { say: 'The law $y\' = 2 - y$ is obeyed by $y = 2 + Ce^{-t}$ for every number $C$. One knob, and a whole family of curves.', move: 5 },
      { say: 'A starting height turns the knob to one place. $y(0) = 0.5$ gives $2 + C = 0.5$, so $C = -1.5$. One curve is left.', move: 4 },
      { say: 'Now a law with two derivatives: $y\'\' = -y$. Its solutions are $A\\cos t + B\\sin t$: two knobs. A starting height still leaves a fan of curves.', move: 5 },
      { say: 'The starting slope picks one from the fan. At $t = 0$ the cosine is 1 and the sine is 0. So $A$ is the height, and $B$ is the slope.', move: 4 },
      { say: 'Two values have to be told, because $y\'\'$ is only the change of the slope. Someone must say where the thing is and how fast it moves.' },
      { say: 'Two heights may not do. All curves from 1 at $t = 0$ meet again at $-1$ when $t = \\pi$. Ask for another height there, and there is no solution.', move: 5 },
      { say: 'Turn both starting values. Every pair gives exactly one curve.' },
    ],
    controls: [slider('h', 'start height', -1.5, 1.5, 0.05, 1, (x) => m(n2(x))), slider('b', 'start slope', -1.5, 1.5, 0.05, 0.8, (x) => m(n2(x)))],
    draw(g, at, v) {
      const end = at(6), two = Math.max(at(2), end), y = (A, B) => (t) => A * Math.cos(t) + B * Math.sin(t), one = 1 - two;
      if (one > 0) g.panel([30, 14, 350, 210], [-0.12, 5, -0.4, 4.4], () => { const pin = at(1); range(9, (i) => -2.25 + 0.5625 * i).forEach((C, i) => g.plot((t) => 2 + C * Math.exp(-t), 0, 5, { c: 'blue', w: 2, o: clamp(at(0) * 9 - i) * (1 - 0.75 * pin) * one })); if (pin > 0) { const C = mix(1.8, -1.5, pin); g.plot((t) => 2 + C * Math.exp(-t), 0, 5, { c: 'yellow', w: 3.5, o: one }); g.dot([0, 2 + C], { r: 6, c: 'yellow', o: one }); } g.line([[0, 0], [5, 0]], { c: 'soft', w: 1.2, o: one }); }, true);
      if (two > 0) g.panel([30, 14, 350, 210], [-0.15, 6.6, -2.4, 2.4], () => {
        g.line([[0, 0], [6.6, 0]], { c: 'soft', w: 1.2, o: two }); const meet = at(5) * (1 - end), fan = range(9, (i) => -2 + 0.5 * i); if (!end) fan.forEach((B, i) => g.plot(y(1, B), 0, 6.6, { c: 'blue', w: 2, o: clamp(two * 9 - i) * (at(3) > 0 ? mix(0.25, 0.8, meet) : 1) }));
        if (at(3) > 0 || end) { const A = end ? v.h : 1, B = end ? v.b : at(5) > 0 ? mix(0.8, -1.6, at(5)) : mix(-1.8, 0.8, at(3)); g.plot(y(A, B), 0, 6.6, { c: 'yellow', w: 3.5 }); g.arrow([0, A], [0.75, A + 0.75 * B], { c: 'green', w: 3, o: end || 1 - meet }); if (at(4) > 0 && !end && !meet) { const t = 6.4 * at(4); g.dot([t, y(1, 0.8)(t)], { r: 6, c: 'green' }); } }
        g.dot([0, end ? v.h : 1], { r: 6, c: 'yellow', o: two }); if (meet > 0) { g.dot([PI, -1], { r: 7, c: 'red', o: meet }); g.line([[PI, -2.3], [PI, 2.3]], { c: 'red', w: 1.5, dash: true, o: meet }); }
      }, true);
      hud(g); g.text('time t', [380, 238], { align: 'right', size: 12.5, c: 'soft' });
      if (one > 0.5) { const C = mix(1.8, -1.5, at(1)); g.tex('y = 2 + Ce^{-t}', [30, 266], { align: 'left', size: 16, c: 'blue', o: at(0) }); g.text(`C = ${m(n2(C))}`, [380, 266], { align: 'right', size: 15, bold: true, c: 'yellow', o: at(1) }); }
      else { g.tex('y = A\\cos t + B\\sin t', [30, 266], { align: 'left', size: 16, c: 'blue', o: two }); const B = end ? v.b : at(5) > 0 ? mix(0.8, -1.6, at(5)) : mix(-1.8, 0.8, at(3)); g.text(at(3) > 0 || end ? `A = ${m(n2(end ? v.h : 1))}, B = ${m(n2(B))}` : 'A = 1, B is free', [380, 266], { align: 'right', size: 15, bold: true, c: 'yellow', o: two }); }
    },
  },
};
function sub(n) { return String(n).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''); }
