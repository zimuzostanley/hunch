// Chapter 11: looking too often, the winner's curse, and how many findings are true.
import { PIX, range, total, mean, fix, to, ruler, normals, seeded, during, mix, memo, bell, Phi } from './kit.js';

// ---------- 11.1  Trials in which nothing is going on: the running z of each, at 50 evenly spaced looks.
const STEPS = 50, TRIALS = 200;
const PATHS = range(0, TRIALS - 1).map((k) => { let s = 0; return normals(32351 + k * 13, STEPS).map((e, i) => (s += e) / Math.sqrt(i + 1)); });
/** The first of L evenly spaced looks at which the limit is passed, or -1. */
const stopAt = (path, L, lim) => { for (let j = 1; j <= L; j++) { const i = Math.round((j * STEPS) / L) - 1; if (Math.abs(path[i]) > lim) return i; } return -1; };
const caught = memo((L, lim) => PATHS.map((p) => stopAt(p, L, lim)));
/** A trial that passes the line on the way, but not at the end. */
const STAR = PATHS.findIndex((p) => { const i = stopAt(p, 10, 1.96); return i > 12 && i < 35 && Math.abs(p[STEPS - 1]) < 1 && p.slice(0, 10).every((z) => Math.abs(z) < 1.9); });
// ---------- 11.3  A thousand ideas, 40 to a row, those that work first.
const COLS = 40, IDEAS = 1000;
const LUCK = (() => { const r = seeded(5150), order = range(0, IDEAS - 1).map((i) => [r(), i]).sort((a, b) => a[0] - b[0]); const u = []; order.forEach(([, i], k) => { u[i] = k; }); return u; })();
/** Which of the ideas from a up to b come out significant: exactly the expected number, chosen by luck. */
const lucky = (a, b, share) => new Set(range(a, b - 1).sort((i, j) => LUCK[i] - LUCK[j]).slice(0, Math.round((b - a) * share)));
const found = memo((works, power) => ({ yes: lucky(0, works, power / 100), no: lucky(works, IDEAS, 0.05) }));

export default {
  '11.1': {
    title: 'Look often enough and you will find it',
    beats: [
      { say: 'A trial in which nothing is going on. As data come in, $z$ wanders. The dashed lines are at ±1.96, the usual limits for a 5% test.', move: 3.4 },
      { say: 'Judged once, at the end, this trial is quiet. Only 5 in 100 such trials would be over a line at that moment.' },
      { say: 'But someone looks ten times on the way, and will stop as soon as a line is crossed, above or below. Here is that moment. The trial ends, and an effect is announced.', move: 3 },
      { say: 'Run 200 trials like it, 90 of them drawn here. Each one is stopped, in red, at the first look that is over a line.', move: 3.8 },
      { say: 'Count the red ones: far more than 5 in 100. Every look is another chance to stop on a lucky swing. This is optional stopping.' },
      { say: 'A higher line pays for the extra looks. At 2.56, ten looks together raise false alarms about as often as one honest test. Better plans are in lesson 11.13.', move: 3 },
      { say: 'Choose the number of looks and the height of the line. For each number of looks, which line brings the alarms back to 5%?' },
    ],
    controls: [{ id: 'n', label: 'looks', min: 1, max: 50, step: 1, value: 25 }, { id: 'c', label: 'line', min: 1.6, max: 3.4, step: 0.02, value: 1.96 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), L = Math.round(mix(10, v.n, last)), lim = Math.round(100 * mix(mix(1.96, 2.56, at(5)), v.c, last)) / 100, X = to(1, STEPS, 40, 384), Y = to(-4, 4, 226, 26), hit = caught(L, lim), many = at(3), grow = Math.max(2, Math.round(STEPS * during(at(0), 0.05, 1)));
      g.line([[40, 226], [386, 226]], { c: 'soft', w: 1.5 }); g.line([[40, 226], [40, 22]], { c: 'soft', w: 1.5 }); [-2, 0, 2].forEach((z) => g.text(String(z).replace('-', '−'), [32, Y(z)], { align: 'right', size: 12, c: 'soft' })); g.text('z', [46, 14], { align: 'left', size: 13, c: 'soft' }); g.text('data so far', [384, 240], { align: 'right', size: 12, c: 'soft' });
      PATHS.forEach((p, k) => { if (k === STAR || k >= 90) return; const o = during(many, (k / 90) * 0.6, (k / 90) * 0.6 + 0.4); if (o <= 0) return; const end = hit[k] < 0 ? STEPS - 1 : hit[k]; g.line(p.slice(0, end + 1).map((z, i) => [X(i + 1), Y(z)]), { c: 'soft', w: 0.8, o: 0.35 * o }); if (hit[k] >= 0) g.dot([X(end + 1), Y(p[end])], { c: 'red', r: 3, o }); });
      const stop = hit[STAR], S = PATHS[STAR], cut = stop >= 0 ? at(2) : 0; g.line(S.slice(0, grow).map((z, i) => [X(i + 1), Y(z)]), { c: 'blue', w: 2.5, o: 1 - 0.75 * cut }); if (stop >= 0) { g.line(S.slice(0, stop + 1).map((z, i) => [X(i + 1), Y(z)]), { c: 'blue', w: 3, o: at(2) }); g.dot([X(stop + 1), Y(S[stop])], { c: 'red', r: 6, o: during(at(2), 0.6, 1) }); }
      g.dot([X(STEPS), Y(S[STEPS - 1])], { c: 'green', r: 6, o: at(1) * (1 - at(2)) });
      range(1, L).forEach((j) => { const x = X(Math.round((j * STEPS) / L)); g.line([[x, 226], [x, 218]], { c: 'yellow', w: 2, o: during(at(2), (j / L) * 0.5, (j / L) * 0.5 + 0.2) }); });
      [lim, -lim].forEach((z) => g.line([[40, Y(z)], [386, Y(z)]], { c: 'ink', w: 1.8, dash: true })); g.text(fix(lim, 2), [384, Y(lim) - 9], { align: 'right', size: 12, bold: true });
      const n = hit.filter((i) => i >= 0).length, W = to(0, 60, 40, 384), share = (100 * n) / TRIALS; g.line([[40, 262], [384, 262]], { c: 'soft', w: 8, o: 0.3 * at(4) }); g.line([[40, 262], [mix(40, W(Math.min(60, share)), at(4)), 262]], { c: 'red', w: 8, o: at(4) }); g.line([[W(5), 254], [W(5), 270]], { c: 'green', w: 3, o: at(4) }); g.text('5%', [W(5), 282], { size: 12, c: 'green', o: at(4) }); g.text(`${n} of ${TRIALS} raise an alarm: ${fix(share, share % 1 ? 1 : 0)}%`, [384, 284], { align: 'right', size: 14, bold: true, c: 'red', o: at(4) });
    },
  },
  '11.2': {
    title: 'The winner’s curse',
    beats: [
      { say: 'A change really does help, by 1 point. A small trial measures it with standard error 1. The curve shows the estimates such trials would give.' },
      { say: 'Good trials, honest people. The estimates are centred on the truth, so on average nobody is misled.' },
      { say: 'Now publish only the significant ones: those above 1.96 standard errors. The rest go into a drawer. This is publication bias.', move: 3 },
      { say: 'What is left is the right-hand tail. Every published estimate is too large. One that hit the truth exactly would have gone into the drawer.' },
      { say: 'Their average is 2.5 points: two and a half times the truth. Plan the next trial on that figure and it will be too small.', move: 3 },
      { say: 'A larger trial has a narrower curve. More of it clears the line, and what is published lies closer to the truth.', move: 3.4 },
      { say: 'Set the standard error. How precise must a trial be before the published average is within a tenth of the truth?' },
    ],
    controls: [{ id: 's', label: 'standard error', min: 0.2, max: 1.5, step: 0.02, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true); const s = mix(mix(1, 0.5, at(5)), v.s, at(6)), X = to(-3, 6, 24, 384), base = 214, tall = Math.min(130, 130 * Math.sqrt(1 / s) * 0.8), f = (x) => base - (tall * bell((x - 1) / s)) / bell(0), line = 1.96 * s, c = (line - 1) / s, pow = 1 - Phi(c), avg = 1 + (s * bell(c)) / pow;
      const area = (a, b, col, o) => { if (b > a && o > 0) g.poly([[X(a), base], ...range(0, 60).map((i) => { const x = a + ((b - a) * i) / 60; return [X(x), f(x)]; }), [X(b), base]], { c: col, w: 0, fill: 0.45 * o, o }); };
      area(-3, line, 'soft', at(2) * (1 - 0.6 * at(3))); area(line, 6, 'blue', at(2)); const n = range(0, 180), upto = during(at(0), 0.1, 1); g.line(n.slice(0, Math.max(2, Math.round(181 * upto))).map((i) => { const x = -3 + i / 20; return [X(x), f(x)]; }), { c: 'blue', w: 2.5 });
      ruler(g, X, base, [-2, 0, 2, 4, 6]); g.text('estimated effect', [384, base + 28], { align: 'right', size: 12, c: 'soft' });
      g.line([[X(1), base], [X(1), mix(base, 48, at(1))]], { c: 'green', w: 2.5, o: at(1) }); g.text('truth', [X(1), 38], { size: 13, bold: true, c: 'green', o: at(1) });
      g.line([[X(line), base], [X(line), mix(base, 74, at(2))]], { c: 'ink', w: 2, dash: true, o: at(2) }); g.text('published', [X(line) + 6, 66], { align: 'left', size: 12, o: at(2) * (1 - at(6)) });
      const px = mix(X(1), X(avg), at(4)); g.line([[X(1), 246], [px, 246]], { c: 'red', w: 4, o: at(4) }); g.dot([X(1), 246], { c: 'green', r: 5, o: at(4) }); g.dot([px, 246], { c: 'red', r: 6, o: at(4) }); g.text(`published average ${fix(avg, 2)}`, [24, 268], { align: 'left', size: 14, bold: true, c: 'red', o: at(4) });
      g.text(`${fix(100 * pow, 0)}% are published`, [24, 288], { align: 'left', size: 13, c: 'blue', o: at(3) });
    },
  },
  '11.3': {
    title: 'How many findings are true?',
    beats: [
      { say: 'A thousand ideas are waiting to be tested. Each square is one of them.' },
      { say: 'Most ideas do not work. Say 100 do: the green ones. Nobody can see the colours, of course.' },
      { say: 'Test them all. With power 80%, 80 of the 100 good ideas come out significant.', move: 2.8 },
      { say: 'The other 900 do nothing. But 5% of them come out significant as well, by luck: 45 of them, in red.', move: 2.8 },
      { say: 'Now collect the significant results: 80 true and 45 false. The share that is true, 80 in 125, is the positive predictive value. A third are wrong, though every test was honest.', move: 3 },
      { say: 'With small trials the power may be 30%. Fewer true findings, just as many false ones: now most of the findings are wrong.', move: 3 },
      { say: 'Set how many ideas work and how strong the trials are. When can you believe nine findings out of ten?' },
    ],
    controls: [{ id: 'w', label: 'ideas that work, of 1,000', min: 10, max: 600, step: 10, value: 200 }, { id: 'p', label: 'power, %', min: 10, max: 95, step: 1, value: 60 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), works = Math.round(mix(100, v.w, last)), power = Math.round(mix(mix(80, 30, at(5)), v.p, last)), { yes, no } = found(works, power), sz = 8.6, x0 = 28, y0 = 12;
      range(0, IDEAS - 1).forEach((i) => { const x = x0 + (i % COLS) * sz, r = Math.floor(i / COLS), y = y0 + r * sz * 0.86, o = during(at(0), (r / 25) * 0.6, (r / 25) * 0.6 + 0.4), good = i < works, hit = good ? yes.has(i) : no.has(i), lit = hit ? (good ? during(at(2), (i / works) * 0.6, (i / works) * 0.6 + 0.4) : during(at(3), (r / 25) * 0.6, (r / 25) * 0.6 + 0.4)) : 0; g.rect(x, y, sz - 1.6, sz * 0.86 - 1.4, { c: good && at(1) > 0.5 ? 'green' : 'soft', w: 0, fill: good ? mix(0.3, 0.4, at(1)) : 0.25, o }); if (lit > 0) g.rect(x, y, sz - 1.6, sz * 0.86 - 1.4, { c: good ? 'green' : 'red', w: 0, fill: 1, o: lit }); });
      const T = yes.size, F = no.size, W = to(0, 1, 28, 372), cut = W(T / (T + F)), o = at(4), grow = during(o, 0, 0.7); g.text('all significant results', [28, 214], { align: 'left', size: 12, c: 'soft', o });
      g.rect(28, 224, (cut - 28) * grow, 26, { c: 'green', w: 0, fill: 0.85, o }); g.rect(cut, 224, (372 - cut) * grow, 26, { c: 'red', w: 0, fill: 0.85, o });
      g.text(`${T} true`, [28, 264], { align: 'left', size: 13, bold: true, c: 'green', o: at(2) }); g.text(`${F} false`, [372, 264], { align: 'right', size: 13, bold: true, c: 'red', o: at(3) }); g.text(`${fix((100 * T) / (T + F), 0)}% of findings are true`, [200, 286], { size: 15, bold: true, o });
    },
  },
};
void total; void mean;
