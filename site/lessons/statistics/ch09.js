// Chapter 9: false alarms and power as two bells and a line, and the interval as the claims a test leaves standing.
import { PIX, range, bell, Phi, fix, to, ruler, during, mix, through } from './kit.js';

const pct = (p, d = 0) => `${fix(100 * p, d)}%`;
/** The curve and the filled part of a bell beyond a line. */
const curve = (g, X, Y, m, s, a, b, c, o, upto = 1) => g.line(range(0, 120).map((i) => a + ((b - a) * i) / 120).map((x) => [X(x), Y(bell(x, m, s) * s)]), { c, w: 2.5, o, upto });
const wash = (g, X, Y, m, s, a, b, c, o) => { if (b <= a || o < 0.02) return; const n = Math.max(2, Math.ceil((X(b) - X(a)) / 2)); g.poly([[X(a), Y(0)], ...range(0, n).map((i) => a + ((b - a) * i) / n).map((x) => [X(x), Y(bell(x, m, s) * s)]), [X(b), Y(0)]], { c, w: 0, fill: 0.45, o }); };

export default {
  9.1: {
    title: 'False alarms, misses and one line',
    beats: [
      { say: 'Suppose nothing is going on: the null hypothesis. The result of a study, counted in standard errors, still lands somewhere under this bell.' },
      { say: 'Before looking, draw lines at 1.96 each way. Beyond them we shout "found something". Luck alone gets there 5% of the time: a Type I error. That 5% is the significance level.' },
      { say: 'Now suppose a real effect of 2 standard errors. The results land under the same bell, moved over.', move: 3 },
      { say: 'Only the part past the line gets found: 52%. That share is the power. The rest are real effects that we miss: Type II errors.' },
      { say: 'Draw a stricter line, at 2.58, and false alarms fall to 1%. But power falls too, to 28%. A line alone can only trade one for the other.', move: 3 },
      { say: 'Four times the data halves the standard error. The same effect is now 4 of them away, and power is 92%.', move: 3 },
      { say: 'Set a true effect, the size of each group and the line. How many does an effect of 0.3 SDs need for 80% power at 1.96?' },
    ],
    controls: [{ id: 'd', label: 'effect, SDs', min: 0, max: 1, step: 0.05, value: 0.3 }, { id: 'n', label: 'in each group', min: 5, max: 300, step: 5, value: 60 }, { id: 'c', label: 'line at', min: 1, max: 3.5, step: 0.02, value: 1.96 }],
    draw(g, at, v) {
      g.view(PIX, true); const m = through([0, 2, 4, v.d * Math.sqrt(v.n / 2)], [at(2), at(5), at(6)]), c = through([1.96, 2.576, v.c], [at(4), at(6)]), L = -3.6, R = 7.4, X = to(L, R, 16, 388), Y = to(0, 0.42, 214, 58), pow = 1 - Phi(c - m) + Phi(-c - m), fa = 2 * (1 - Phi(c));
      ruler(g, X, 214, range(-3, 7)); g.text('result, in standard errors', [202, 246], { size: 12, c: 'soft' });
      wash(g, X, Y, m, 1, c, R, 'green', at(3)); wash(g, X, Y, 0, 1, c, R, 'red', at(1)); wash(g, X, Y, 0, 1, L, -c, 'red', at(1));
      curve(g, X, Y, 0, 1, L, R, 'blue', 1, at(0)); curve(g, X, Y, m, 1, L, R, 'green', during(at(2), 0, 0.2));
      [c, -c].forEach((x) => g.line([[X(x), 214], [X(x), x < 0 ? 110 : 52]], { c: 'ink', w: 2, dash: true, o: at(1) })); g.text(fix(c), [X(c), 42], { size: 12, bold: true, o: at(1) });
      g.text('no effect', [X(-1.1), 74], { size: 12, c: 'blue', align: 'right', o: at(0) }); g.text('real effect', [Math.min(386, X(m + 0.9)), 74], { size: 12, c: 'green', align: m > 5.2 ? 'right' : 'left', o: at(2) * during(Math.min(1, m / 1.5), 0.6, 1) });
      g.text(`false alarms ${pct(fa, 1)}`, [16, 18], { align: 'left', size: 14, bold: true, c: 'red', o: at(1) }); g.text(`power ${pct(pow)}, missed ${pct(1 - pow)}`, [388, 18], { align: 'right', size: 14, bold: true, c: 'green', o: at(3) });
      // the same facts as one bar
      const w = to(0, 1, 60, 340); g.rect(60, 266, 280, 16, { c: 'yellow', w: 0, fill: 0.35, o: at(3) }); g.rect(60, 266, (w(pow) - 60) * at(3), 16, { c: 'green', w: 0, fill: 0.8, o: at(3) }); g.text('found', [54, 274], { align: 'right', size: 12, c: 'green', o: at(3) }); g.text('missed', [346, 274], { align: 'left', size: 12, c: 'yellow', o: at(3) });
    },
  },
  9.2: {
    title: 'The interval is what the test leaves',
    beats: [
      { say: 'A change was measured as a gain of 5 ms, with standard error 2. The yellow line marks what we saw. What could the truth be?' },
      { say: 'Try the claim "no gain". Results would then pile up around 0, and 5 is out in the red 5%. The claim is rejected.' },
      { say: 'Try a true gain of 3. Then seeing 5 is nothing special, so this claim is left standing. That does not prove it.' },
      { say: 'Now try them all. Slide the claim along and mark each one: red if our result lands in its tail, green if not.', move: 5 },
      { say: 'The claims left standing run from 1.1 to 8.9. That is $5 \\pm 1.96 \\times 2$, the 95% interval. One test for each value.' },
      { say: 'To show that a change is tiny, say first what counts as tiny: here −3 to 3. Then reject every claim outside. Not so here, for gains up to 8.9 still stand. This is an equivalence test.' },
      { say: 'Move the claim, and change the standard error. What does $p$ do as the claim passes the end of the green stretch?' },
    ],
    controls: [{ id: 'm', label: 'claimed gain', min: -3, max: 12, step: 0.1, value: 6.5 }, { id: 's', label: 'standard error', min: 0.5, max: 3.5, step: 0.1, value: 1.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const a3 = at(3), sweep = a3 < 0.2 ? mix(3, -3, a3 / 0.2) : mix(-3, 12, (a3 - 0.2) / 0.8), m = at(6) > 0 ? mix(3, v.m, at(6)) : at(4) > 0 ? mix(12, 3, at(4)) : a3 > 0 ? sweep : 3 * at(2), s = mix(2, v.s, at(6)), L = -5, R = 14, X = to(L, R, 16, 388), Y = to(0, 0.42, 176, 46), c = 1.96 * s, z = (5 - m) / s, out = Math.abs(z) > 1.96, p = 2 * (1 - Phi(Math.abs(z)));
      ruler(g, X, 176, [-4, -2, 0, 2, 4, 6, 8, 10, 12]);
      wash(g, X, Y, m, s, m + c, R, 'red', at(1)); wash(g, X, Y, m, s, L, m - c, 'red', at(1)); curve(g, X, Y, m, s, L, R, 'blue', at(1)); g.line([[X(m), 176], [X(m), Y(0.4)]], { c: 'blue', w: 1.5, dash: true, o: at(1) }); g.text('claim', [X(m), Y(0.4) - 9], { size: 12, c: 'blue', o: at(1) * (Math.abs(m - 5) > 1.6 ? 1 : 0) });
      g.line([[X(5), 176], [X(5), mix(176, 20, at(0))]], { c: 'yellow', w: 3 }); g.text('seen: 5', [X(5) + 7, 22], { align: 'left', size: 13, bold: true, c: 'yellow', o: at(0) });
      g.text(out ? 'claim rejected' : 'claim stands', [16, 18], { align: 'left', size: 14, bold: true, c: out ? 'red' : 'green', o: at(1) }); g.text(p < 0.001 ? 'p < 0.001' : `p = ${fix(p, 3)}`, [16, 38], { align: 'left', size: 13, c: out ? 'red' : 'green', o: at(1) });
      // the claims tried so far
      range(-6, 24).map((i) => i / 2).forEach((q) => { const done = (q === 0 && at(1) > 0.6) || (q === 3 && at(2) > 0.6) || (a3 >= 0.2 && q <= sweep + 1e-9); if (done) g.dot([X(q), 212], { c: Math.abs(5 - q) > c ? 'red' : 'green', r: 4.5 }); });
      g.text('claims tried', [16, 234], { align: 'left', size: 12, c: 'soft', o: at(1) * (1 - at(5) * (1 - at(6))) }); g.dot([X(m), 212], { c: 'ink', r: 2.5, o: at(1) });
      const w = c * at(4); g.line([[X(5 - w), 250], [X(5 + w), 250]], { c: 'green', w: 5, o: at(4) }); [5 - c, 5 + c].forEach((x) => g.line([[X(x), 206], [X(x), 256]], { c: 'green', w: 1.5, dash: true, o: at(4) }));
      g.text(`95% interval: ${fix(5 - c, 1)} to ${fix(5 + c, 1)}`, [X(5), 276], { size: 14, bold: true, c: 'green', o: at(4) });
      const tiny = at(5) * (1 - at(6)); [-3, 3].forEach((x) => g.line([[X(x), 196], [X(x), 258]], { c: 'pink', w: 2.5, o: tiny })); g.line([[X(-3), 262], [X(3), 262]], { c: 'pink', w: 5, o: tiny }); g.text('tiny: −3 to 3', [16, 278], { align: 'left', size: 13, bold: true, c: 'pink', o: tiny });
    },
  },
};
