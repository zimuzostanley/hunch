// Chapter 34: a curve taught by its own surprises; then two bells that sort points nobody labelled.
import { PIX, clamp, fix, memo, mix, range, tour } from './tools.js';

const sig = (z) => 1 / (1 + Math.exp(-z)), HOURS = [0.6, 1.4, 2, 2.9, 3.6, 4.5, 5, 6.1, 7, 8.2, 9.1], PASS = [0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1];
/** Climb the log-likelihood in small steps; the last point can be moved. */
const climb = memo((k) => { const xs = [...HOURS, k / 10], ys = [...PASS, 0], n = k ? xs.length : HOURS.length; let w = 0, b = 0; const path = [[w, b]]; for (let i = 0; i < 1500; i++) { let gw = 0, gb = 0; for (let j = 0; j < n; j++) { const e = ys[j] - sig(w * (xs[j] - 5) + b); gw += e * (xs[j] - 5); gb += e; } w += 0.02 * gw; b += 0.05 * gb; path.push([w, b]); } return path; });
const MARKS = [1.1, 1.5, 1.9, 2.1, 2.4, 2.6, 2.9, 3.2, 3.6, 4.4, 5.2, 5.7, 6, 6.2, 6.5, 6.7, 6.9, 7.1, 7.4, 7.7, 8.1, 8.6];
const em = memo((k) => { let s = { p: 0.5, m: [1, k / 10], v: [2.5, 2.5] }; const out = [s]; for (let t = 0; t < 40; t++) { const w = MARKS.map((x) => { const f = [0, 1].map((i) => ((i ? 1 - s.p : s.p) * Math.exp(-((x - s.m[i]) ** 2) / 2 / s.v[i])) / Math.sqrt(s.v[i])); return f[0] / (f[0] + f[1]); }), W = [w.reduce((a, b) => a + b, 0)]; W.push(MARKS.length - W[0]); const part = (i, x) => (i ? 1 - w[x] : w[x]), m = [0, 1].map((i) => MARKS.reduce((a, x, j) => a + part(i, j) * x, 0) / W[i]); s = { p: W[0] / MARKS.length, m, v: [0, 1].map((i) => Math.max(0.08, MARKS.reduce((a, x, j) => a + part(i, j) * (x - m[i]) ** 2, 0) / W[i])) }; out.push(s); } return out; });

export default {
  '34.1': {
    title: 'The surprises do the teaching',
    beats: [
      { say: 'Eleven people studied for an exam. The dots on top passed, those at the bottom failed. How does the chance to pass depend on the hours?' },
      { say: 'Begin with a curve that knows nothing: one half for everyone.' },
      { say: 'Each red line is truth minus forecast. A point pulls the curve towards itself, the harder the more wrong the forecast was.' },
      { say: 'Let them all pull. The curve tilts, and the surprise per person falls.', move: 3.6 },
      { say: 'Now most points agree with it and hardly pull. The few odd ones hold the curve back, and it comes to rest.', move: 3 },
      { say: 'Add a twelfth person who failed. Where does this one point change the curve most?' },
    ],
    controls: [{ id: 'k', label: 'hours', min: 0.5, max: 10, step: 0.1, value: 6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, 9.6) : 0, P = climb(Math.round(k * 10)), t = end > 0 ? 1500 : Math.round(30 * at(3) + 1470 * at(4) ** 3), [w, b] = P[t], X = (h) => 34 + h * 34.5, Y = (p) => 206 - p * 160, xs = end > 0 ? [...HOURS, k] : HOURS, ys = end > 0 ? [...PASS, 0] : PASS;
      g.line([[34, Y(0)], [384, Y(0)]], { c: 'soft', w: 1 }); g.line([[34, Y(1)], [384, Y(1)]], { c: 'soft', w: 1 }); g.text('1', [22, Y(1)], { size: 12, c: 'soft' }); g.text('0', [22, Y(0)], { size: 12, c: 'soft' }); [0, 2, 4, 6, 8, 10].forEach((h) => g.text(String(h), [X(h), Y(0) + 24], { size: 11.5, c: 'soft' })); g.text('hours', [X(9), Y(0) + 24], { size: 11.5, c: 'soft' });
      const c = at(1); if (end > 0) { const [u, z] = climb(0)[1500]; g.line(range(0, 80).map((i) => [X(i / 8), Y(sig(u * (i / 8 - 5) + z))]), { c: 'soft', w: 1.6, dash: true }); } if (c > 0) g.line(range(0, 80).map((i) => [X(i / 8), Y(sig(w * (i / 8 - 5) + b))]), { c: 'yellow', w: 3, upto: c });
      const r = at(2); xs.forEach((x, i) => { const p = sig(w * (x - 5) + b); if (r > 0) g.line([[X(x), Y(p)], [X(x), Y(mix(p, ys[i], r))]], { c: 'red', w: 2.6, o: 0.35 + 0.65 * Math.abs(ys[i] - p) }); });
      xs.forEach((x, i) => { const o = clamp(at(0) * 11 - i); g.dot([X(x), Y(ys[i])], { c: end > 0 && i === 11 ? 'red' : ys[i] ? 'green' : 'blue', r: end > 0 && i === 11 ? 7 : 5.5, o: i === 11 ? 1 : o }); });
      if (c > 0) { const L = xs.reduce((s, x, i) => { const p = sig(w * (x - 5) + b); return s - Math.log2(ys[i] ? p : 1 - p); }, 0) / xs.length; g.text('surprise per person, in bits', [116, 266], { size: 12.5, bold: true, c: 'ink', o: c }); g.rect(214, 259, 150, 14, { c: 'soft', w: 1, o: c }); g.rect(214, 259, 150 * L * c, 14, { c: 'red', w: 0, fill: 0.9 }); g.text(fix(L, 2), [380, 266], { size: 13, bold: true, c: 'ink', o: c }); }
      g.text('passed', [62, Y(1) - 16], { size: 12.5, bold: true, c: 'green' }); g.text('failed', [360, Y(0) - 14], { size: 12.5, bold: true, c: 'blue' });
    },
  },
  '34.2': {
    title: 'Sorting without labels',
    beats: [
      { say: 'Here are the lengths of 22 fish. There seem to be two kinds, but nobody wrote down which is which.' },
      { say: 'If you knew the kinds, you could draw a bell for each. If you knew the bells, you could sort the fish. You know neither.' },
      { say: 'So guess two bells, badly. Then share out each fish: how likely is it to come from the blue bell, how likely from the yellow?' },
      { say: 'Now move each bell to the average of its shares, and give it their spread. That is one round.', move: 2 },
      { say: 'Share out again, move again. After a dozen rounds nothing changes any more.', move: 4 },
      { say: 'Set the number of rounds, and where the yellow bell starts. Does it always end in the same place?' },
    ],
    controls: [{ id: 't', label: 'rounds', min: 0, max: 30, step: 1, value: 2 }, { id: 'k', label: 'yellow starts at', min: 0, max: 9, step: 0.1, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), S = em(end > 0 ? Math.round(v.k * 10) : 45), t = end > 0 ? Math.min(30, tour(end, v.t, 28)) : at(3) + 15 * at(4), i = Math.floor(t), f = t - i, a = S[i], b = S[Math.min(40, i + 1)], p = mix(a.p, b.p, f), m = [0, 1].map((j) => mix(a.m[j], b.m[j], f)), s = [0, 1].map((j) => Math.sqrt(mix(a.v[j], b.v[j], f))), X = (x) => 26 + x * 36, H = 176, den = (j, x) => ((j ? 1 - p : p) * Math.exp(-((x - m[j]) ** 2) / 2 / s[j] ** 2)) / s[j], hi = Math.max(...range(0, 100).map((q) => Math.max(den(0, q / 10), den(1, q / 10)))), k = 128 / Math.max(hi, 0.35);
      g.line([[26, H], [388, H]], { c: 'soft', w: 1.2 }); range(0, 10).filter((x) => x % 2 === 0).forEach((x) => g.text(String(x), [X(x), H + 66], { size: 11.5, c: 'soft' }));
      const r = at(2); ['blue', 'yellow'].forEach((c, j) => { if (r > 0) g.line(range(0, 100).map((q) => [X(q / 10), H - k * den(j, q / 10)]), { c, w: 2.8, upto: r }); });
      if (at(1) > 0 && r < 1) g.text('?', [200, 96], { size: 60, bold: true, c: 'soft', o: at(1) * (1 - r) });
      MARKS.forEach((x, q) => { const o = clamp(at(0) * 22 - q); if (o <= 0) return; const w = den(0, x) / (den(0, x) + den(1, x)), h = 34; if (r <= 0) g.dot([X(x), H + 26], { c: 'ink', r: 4.5, o }); else { g.rect(X(x) - 3, H + 10, 6, h * w, { c: 'blue', w: 0, fill: 0.95, o: r }); g.rect(X(x) - 3, H + 10 + h * w, 6, h * (1 - w), { c: 'yellow', w: 0, fill: 0.95, o: r }); } });
      if (r > 0) { g.text(`blue: mean ${fix(m[0], 1)}, ${Math.round(100 * p)}%`, [110, 272], { size: 13, bold: true, c: 'blue', o: r }); g.text(`yellow: mean ${fix(m[1], 1)}, ${Math.round(100 * (1 - p))}%`, [290, 272], { size: 13, bold: true, c: 'yellow', o: r }); g.text(`round ${Math.round(t)}`, [350, 18], { size: 14, bold: true, c: 'ink', o: r }); }
    },
  },
};
