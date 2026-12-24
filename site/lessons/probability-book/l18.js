// Chapter 18: a characteristic function is the centre of mass of spinning arrows. Then a power of a cosine turns into a bell.
import { PIX, clamp, fix, mix, range, tour } from './tools.js';

const LAWS = [
  { name: 'two values, −1 and 1', c: 'blue', xs: [-1, 1], f: (t) => Math.cos(t) },
  { name: 'normal', c: 'green', xs: null, f: (t) => Math.exp((-t * t) / 2) },
  { name: 'Cauchy', c: 'red', xs: null, f: (t) => Math.exp(-Math.abs(t)) },
];
const probit = (p) => { let a = -8, b = 8; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, z = Math.abs(m), k = 1 / (1 + 0.2316419 * z), q = (Math.exp((-m * m) / 2) / Math.sqrt(2 * Math.PI)) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); (m > 0 ? 1 - q : q) < p ? (a = m) : (b = m); } return (a + b) / 2; };
const P = range(0, 60).map((i) => (i + 0.5) / 61);
LAWS[1].xs = P.map(probit); LAWS[2].xs = P.map((p) => Math.tan(Math.PI * (p - 0.5)));

export default {
  '18.1': {
    title: 'The average of spinning arrows',
    beats: [
      { say: 'Take 61 typical values of a normal variable. Give each one an arrow of length 1, all pointing right.' },
      { say: 'Let time $t$ run. The arrow for value $x$ turns by $tx$: big values spin fast, small ones hardly move.' },
      { say: 'The red point is the average of the arrow tips. As they spread round the circle they cancel, and it sinks to the centre.' },
      { say: 'Plot that average against $t$. For the normal it is $e^{-t^2/2}$: a bell again.' },
      { say: 'Now Cauchy values, whose mean does not exist. A few huge ones whirl at once, but no tip ever leaves the circle, so the average still exists.' },
      { say: 'Its curve is $e^{-|t|}$, with a sharp corner at 0. That corner is the missing mean: there is no slope to read.' },
      { say: 'Choose a law and turn time yourself. Which one comes back to 1 again and again, and why?' },
    ],
    controls: [{ id: 't', label: 'time', min: 0, max: 7, step: 0.1, value: 2 }, { id: 'k', label: 'law', min: 0, max: 2, step: 1, value: 0, format: (x) => ['two values', 'normal', 'Cauchy'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), k = end > 0 ? Math.min(2, Math.max(0, Number(v.k) || 0)) : at(4) > 0 ? 2 : 1, L = LAWS[k], t = end > 0 ? tour(end, v.t, 6.3) : at(4) > 0 ? mix(3, 0, clamp(at(4) * 4)) * (at(4) < 0.25 ? 1 : 0) + (at(4) >= 0.25 ? 2.4 * clamp((at(4) - 0.25) / 0.75) : 0) + 0.6 * at(5) : 0.9 * at(1) + 1.1 * at(2) + 1 * at(3), O = [100, 128], R = 82;
      g.line(range(0, 72).map((i) => [O[0] + R * Math.cos((i * Math.PI) / 36), O[1] - R * Math.sin((i * Math.PI) / 36)]), { c: 'soft', w: 1.2 }); const q = clamp(at(0) * 1.3), tip = (x) => [O[0] + R * Math.cos(t * x), O[1] - R * Math.sin(t * x)];
      L.xs.forEach((x, i) => { const o = end > 0 || at(4) > 0 ? 1 : clamp(at(0) * 70 - i), T = tip(x); g.line([O, T], { c: L.c, w: 1, o: 0.35 * o }); g.dot(T, { c: L.c, r: k ? 2.6 : 5, o }); });
      const m = L.xs.reduce((s, x) => { const T = tip(x); return [s[0] + T[0] / L.xs.length, s[1] + T[1] / L.xs.length]; }, [0, 0]), on = Math.max(at(2), at(3)); g.dot(m, { c: 'red', r: 5.5, o: on }); g.dot(O, { c: 'ink', r: 2, o: q });
      g.text(`${L.name}, t = ${fix(t, 1)}`, [100, 236], { size: 13, c: L.c, o: q });
      const w = at(3), X = (s) => 214 + s * 25, Y = (y) => 128 - y * 82; g.line([[214, 128], [390, 128]], { c: 'soft', w: 1.2, o: w }); g.line([[214, 32], [214, 218]], { c: 'soft', w: 1.2, o: w }); g.text('1', [204, 50], { size: 12, c: 'soft', o: w }); g.text('t', [384, 142], { size: 12, c: 'soft', o: w }); g.text('average', [240, 24], { size: 12.5, c: 'red', o: w });
      const upTo = (f, T, c, o) => g.line(range(0, 80).map((i) => [X((T * i) / 80), Y(f((T * i) / 80))]), { c, w: 2.4, o }); if (w > 0) { if (end > 0) LAWS.forEach((l, i) => upTo(l.f, 7, l.c, i === k ? 0.3 : 0.12)); else if (at(4) > 0) upTo(LAWS[1].f, 7, 'green', 0.45); upTo(L.f, Math.max(0.01, t), L.c, w); g.dot([X(t), Y(L.f(t))], { c: 'red', r: 5, o: w }); }
      g.text(k === 2 && at(5) > 0 ? 'corner at 0: no mean' : '', [300, 236], { size: 12.5, c: 'red', o: at(5) * (1 - end) });
    },
  },
  '18.2': {
    title: 'A power of a cosine becomes a bell',
    beats: [
      { say: 'Toss a coin for 1 or -1. Its characteristic function is $\\cos t$, swinging up and down for ever.' },
      { say: 'Add $n$ tosses and divide by $\\sqrt n$. The function becomes $\\cos(t/\\sqrt n)$, raised to the power $n$.', move: 3 },
      { say: 'Dividing by $\\sqrt n$ stretches the wave. Only the part near 0 is left in view, where a cosine looks like $1 - \\frac{u^2}{2}$.' },
      { say: 'The power $n$ crushes everything that isn’t close to 1. Stretch and crush balance, and the curve settles on $e^{-t^2/2}$.' },
      { say: 'Now slide $n$. How few tosses are enough before you cannot tell the two curves apart?' },
    ],
    controls: [{ id: 'n', label: 'tosses', min: 1, max: 40, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const X = (t) => 200 + t * 34, Y = (y) => 150 - y * 92, end = at(4), n = end > 0 ? Math.max(1, Math.round(tour(end, v.n, 24))) : at(1) > 0 ? 1 + Math.round(8 * at(1) + 21 * at(3)) : 1, ts = range(0, 220).map((i) => -5.5 + i / 20), base = (t) => Math.cos(t / Math.sqrt(n)), f = (t) => base(t) ** n;
      g.line([[13, 150], [387, 150]], { c: 'soft', w: 1.2 }); g.line([[200, 40], [200, 256]], { c: 'soft', w: 1.2 }); range(1, 5).forEach((k) => [k, -k].forEach((s) => g.text(fix(s, 0), [X(s), 166], { size: 11, c: 'soft' }))); g.text('1', [190, 50], { size: 12, c: 'soft' });
      const bell = Math.max(at(3), end); g.line(ts.map((t) => [X(t), Y(Math.exp((-t * t) / 2))]), { c: 'red', w: 5, o: 0.4 * bell }); g.line(ts.map((t) => [X(t), Y(base(t))]), { c: 'yellow', w: 1.6, o: 0.8 * at(2) }); g.line(ts.filter((_, i) => i <= 220 * clamp(at(0) * 1.2)).map((t) => [X(t), Y(f(t))]), { c: 'blue', w: 2.6 });
      g.text(`n = ${n}`, [60, 30], { size: 17, bold: true, c: 'blue' }); g.text('stretched wave', [330, 30], { size: 12.5, c: 'yellow', o: at(2) }); g.text('its power', [330, 276], { size: 12.5, c: 'blue', o: at(1) }); g.text('bell', [230, 276], { size: 12.5, c: 'red', o: bell });
      const gap = Math.max(...ts.map((t) => Math.abs(f(t) - Math.exp((-t * t) / 2)))); g.text(`widest gap ${fix(gap, 3)}`, [90, 276], { size: 13, c: 'ink', o: bell });
    },
  },
};
