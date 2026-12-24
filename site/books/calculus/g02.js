// Chapter 2, third pass: the vertical line test, where a function rises and falls, and how a polynomial looks from outside.
import { int, nonzero, nums, pick, poly, round, several, inOrder } from './lib.js';
import { orderQ, pickQ, plotOf } from './dk.js';

const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n).map((x) => round(x, 3)));

export default { n: 2, rungs: {
  'function-tests': [
    [1150, 45, (r) => {
      const xs = inOrder(several(r, -5, 5, 4)), up = r() < 0.5, ys = [0, 1, 2, 3].map((i) => ((i % 2 === 0) === up ? int(r, -5, -1) : int(r, 1, 5))), k = up ? 1 : 0, want = r() < 0.5 && xs.length === 4 ? 'rise' : 'fall'; if (xs.slice(1).some((x, i) => x - xs[i] < 1)) return null;
      const ask3 = want === 'rise' ? (up ? null : 1) : (up ? 1 : null); void k; if (ask3 === null) return null; const f = (x) => { let i = 0; while (i < 2 && x > xs[i + 1]) i++; const t = (x - xs[i]) / (xs[i + 1] - xs[i]); return ys[i] + ((ys[i + 1] - ys[i]) * (1 - Math.cos(Math.PI * t))) / 2; };
      return nums(`The whole graph of $f$ is drawn. It turns only at whole numbers. There is just one interval on which $f$ is ${want === 'rise' ? 'increasing' : 'decreasing'}. Where does it start and where does it end?`, [['from $x =$', xs[1]], ['to $x =$', xs[2]]], [
        `Go through the graph from left to right. ${want === 'rise' ? 'Increasing means that a larger $x$ always has a larger $f(x)$' : 'Decreasing means that a larger $x$ always has a smaller $f(x)$'}.`, `The graph turns at $x = ${xs[1]}$, where its height is $${ys[1]}$, and again at $x = ${xs[2]}$, where it is $${ys[2]}$.`, `So it ${want === 'rise' ? 'climbs' : 'falls'} from $x = ${xs[1]}$ to $x = ${xs[2]}$. The interval is a set of inputs, not of heights.`], { show: plotOf([line(90, (t) => { const x = xs[0] + t * (xs[3] - xs[0]); return [x, f(x)]; })], [-6, 6], [-6, 6]) });
    }],
    [1250, 45, (r) => {
      const h = int(r, -5, 5) / 2, k = int(r, -5, 5) / 2, R = int(r, 4, 6) / 2, a = pick(r, [0.4, 0.5, 0.8, 1, -0.4, -0.5, -0.8, -1]), T = int(r, 0, 6), flip = (c) => c.map((p) => p.map(([x, y]) => [y, x])), Y = 'y is a function of x, but x is not a function of y', X = 'x is a function of y, but y is not a function of x', both = 'Each is a function of the other', none = 'Neither is a function of the other';
      const para = [line(60, (t) => { const s = 2.4 * (2 * t - 1); return [h + s, k + a * s * s]; })], half = (s) => [line(60, (t) => [h + R * Math.cos(Math.PI * t), k + s * R * Math.sin(Math.PI * t)])], x0 = int(r, -5, -3), m = int(r, -1, 1), o = int(r, 1, 2), seg = (p, q) => [p, q], lap = r() < 0.5;
      const [c, ans, why] = [
        [[line(72, (t) => [h + R * Math.cos(2 * Math.PI * t), k + R * Math.sin(2 * Math.PI * t)])], none, `The upright line $x = ${h}$ meets it at $${k - R}$ and at $${k + R}$. The level line $y = ${k}$ meets it twice as well.`],
        [para, Y, 'Every upright line meets it at most once. But a level line can meet both arms.'],
        [flip(para), X, 'An upright line can meet both arms, so one $x$ would have two values $y$. Every level line meets it at most once.'],
        [half(a > 0 ? 1 : -1), Y, 'Every upright line meets the half circle at most once, but a level line can meet it twice.'],
        [flip(half(a > 0 ? 1 : -1)), X, 'An upright line can meet the half circle twice. A level line meets it at most once.'],
        [[line(60, (t) => { const s = 2 * (2 * t - 1); return [h + 1.5 * s, k + (a > 0 ? 1 : -1) * 0.4 * s ** 3]; })], both, 'It only goes one way. So every upright line and every level line meets it at most once.'],
        [[seg([x0, k - 1], [m, k + 1]), seg([lap ? m - o : m + 0.5, k - 3], [5, k - 1.5])], lap ? X : both, lap ? `The two pieces lie over each other just left of $x = ${m}$. An upright line there meets both.` : 'It is broken, but that does no harm: no upright line and no level line meets both pieces.']][T];
      return pickQ(r, 'The picture shows all pairs $(x, y)$ that belong together. What is true?', ans, [Y, X, both, none], ['$y$ is a function of $x$ if each $x$ has at most one $y$. All points with the same $x$ lie on one upright line. So no upright line may meet the curve twice: this is the vertical line test.', 'For $x$ as a function of $y$, ask the same of level lines.', why], { show: plotOf(c, [-6, 6], [-6, 6]) });
    }],
    [1300, 75, (r) => {
      const a = nonzero(r, -6, 6), h = nonzero(r, -8, 8), c = int(r, -9, 9), up = a > 0, b = -2 * a * h, S = 2 * h, t = (x) => (x < 0 ? '+' : '-'), F = `${a === 1 ? '' : a === -1 ? '-' : a}`;
      return orderQ(`$f(x) = ${poly([a, b, c])}$ is ${up ? 'increasing' : 'decreasing'} for $x \\ge ${h}$.`, [
        `Take any two numbers $u < v$, both at least $${h}$.`,
        `$f(v) - f(u) = ${F}(v^2 - u^2) ${b < 0 ? '-' : '+'} ${Math.abs(b)}(v - u)$${c ? '. The constant cancels' : ''}.`,
        `Take out what is common: this difference is $${F}(v - u)(u + v ${t(S)} ${Math.abs(S)})$.`,
        `Of its brackets the first is positive because $u < v$, and the second because $u + v > ${S}$.`,
        `So $f(v) - f(u)$ is ${up ? 'positive' : 'negative'} for every such pair, and that is what ${up ? 'increasing' : 'decreasing'} means.`], ['The definition speaks of any two inputs. So the proof starts by taking two, and knows nothing else about them.', 'Then it works out the sign of the difference of the outputs. Factoring makes the sign visible.', 'No picture and no derivative is needed.']);
    }],
  ],
  'function-families': [
    [1250, 45, (r) => {
      const m = int(r, 2, 5), R = inOrder(several(r, -4, 4, m)), s = r() < 0.5 ? 1 : -1, H = int(r, 3, 5) + int(r, 0, 9) / 10, p = (x) => R.reduce((u, a) => u * (x - a), 1); let M = 0; for (let x = R[0]; x <= R.at(-1); x += 0.05) M = Math.max(M, Math.abs(p(x))); if (!M) return null;
      const O = (d, w) => `Degree ${d}, and the leading coefficient is ${w > 0 ? 'positive' : 'negative'}`, odd = m % 2;
      return pickQ(r, 'This is the graph of a polynomial. Outside the picture it goes on in the same directions and never turns again. What is the lowest degree it can have, and what is the sign of its leading coefficient?', O(m, s), [O(m, -s), O(m + 1, s), O(m + 1, -s), O(m - 1, s), O(m + 2, -s)], [
        `Far out only the leading term counts. The two ends go ${odd ? 'opposite ways, so the degree is odd' : 'the same way, so the degree is even'}.`, `On the right the graph goes ${s > 0 ? 'up' : 'down'}. So the leading coefficient is ${s > 0 ? 'positive' : 'negative'}.`, `It turns ${m - 1 === 1 ? 'once' : `${m - 1} times`}. A polynomial of degree $n$ turns at most $n - 1$ times, because its slope is a polynomial of degree $n - 1$.`, `So the degree is at least ${m}, and ${m} is enough.`], { show: plotOf([(x) => (s * H * p(x)) / M], [-5, 5], [-8, 8], [], 160) });
    }],
  ],
} };
