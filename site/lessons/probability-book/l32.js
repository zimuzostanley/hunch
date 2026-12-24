// Chapter 32: two bells and a cutoff; then what happens when you keep looking.
import { PIX, Phi, bell, clamp, fix, memo, mix, normals, range, tour } from './tools.js';

const EFFECT = 1, SPREAD = 4;
/** 1500 experiments without any effect, 20 batches each: z after every batch. */
const runs = memo(() => { const u = normals(77, 1500 * 20); return range(0, 1499).map((i) => { let s = 0; return range(1, 20).map((k) => { s += u[i * 20 + k - 1]; return s / Math.sqrt(k); }); }); });
const alarms = memo(() => { const R = runs(0); return range(1, 20).map((L) => R.filter((z) => z.slice(0, L).some((x) => Math.abs(x) > 1.96)).length / R.length); });

export default {
  '32.1': {
    title: 'Two bells and a cutoff',
    beats: [
      { say: 'If a treatment does nothing, the average of 40 readings lands somewhere under this bell, around 0.' },
      { say: 'Draw a line, and call it an effect when the average lies beyond. The red area is the chance of a false alarm.' },
      { say: 'But if there is a real effect of 1, the average comes from the green bell. The part left of the line is missed.' },
      { say: 'Move the line to the left and you miss less, but the false alarms grow. One line can’t make both small.', move: 2.6 },
      { say: 'What does make both small is more data. At 160 readings the bells are half as wide and hardly overlap.', move: 2.6 },
      { say: 'Set the line and the number of readings. How few will do for a 5% false alarm and a 20% miss?' },
    ],
    controls: [{ id: 'n', label: 'readings', min: 10, max: 300, step: 5, value: 60 }, { id: 'c', label: 'line at', min: 0, max: 1.5, step: 0.05, value: 0.8, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? tour(end, v.n, 200) : mix(40, 160, at(4)), c = end > 0 ? v.c : at(4) > 0 ? mix(0.35, 0.55, at(4)) : mix(1.04, 0.35, at(3)), s = SPREAD / Math.sqrt(n), X = (x) => 152 + x * 96, H = 200, top = Math.min(165, 62 / s), Y = (y) => H - y * top, xs = range(0, 200).map((i) => -1.35 + (i * 3.8) / 200);
      const area = (m, a, b, k, o) => { const p = xs.filter((x) => x >= a && x <= b), q = [a, ...p, b].filter((x) => x >= xs[0] && x <= xs.at(-1)); if (o > 0 && q.length > 1) g.poly([[X(q[0]), H], ...q.map((x) => [X(x), Y(bell((x - m) / s) / bell(0))]), [X(q.at(-1)), H]], { c: k, fill: 0.55 * o, w: 0 }); };
      area(0, c, 3, 'red', at(1)); area(EFFECT, -2, c, 'yellow', at(2));
      g.line([[22, H], [386, H]], { c: 'soft', w: 1.2 }); [-1, 0, 1, 2].forEach((x) => g.text(fix(x, 0), [X(x), H + 13], { size: 11.5, c: 'soft' }));
      g.line(xs.map((x) => [X(x), Y(bell(x / s) / bell(0))]), { c: 'blue', w: 2.6, upto: at(0) }); if (at(2) > 0) g.line(xs.map((x) => [X(x), Y(bell((x - EFFECT) / s) / bell(0))]), { c: 'green', w: 2.6, upto: at(2) });
      g.text('no effect', [X(0) - 62, 44], { size: 13, bold: true, c: 'blue' }); g.text('effect of 1', [X(1) + 66, 44], { size: 13, bold: true, c: 'green', o: at(2) });
      if (at(1) > 0) g.line([[X(c), H], [X(c), 26]], { c: 'ink', w: 2.2, upto: at(1) });
      const fa = 1 - Phi(c / s), mi = Phi((c - EFFECT) / s), row = (y, t, p, k, o) => { if (o <= 0) return; g.text(t, [84, y], { size: 13, bold: true, c: k, o }); g.rect(156, y - 6, 170, 12, { c: 'soft', w: 1, o: o * 0.6 }); g.rect(156, y - 6, 170 * p * o, 12, { c: k, w: 0, fill: 0.9 }); g.text(`${fix(100 * p, 1)}%`, [358, y], { size: 13, bold: true, c: 'ink', o }); };
      row(240, 'false alarm', fa, 'red', at(1)); row(262, 'missed', mi, 'yellow', at(2)); g.text(`${Math.round(n)} readings`, [330, 18], { size: 13, bold: true, c: 'ink' });
    },
  },
  '32.2': {
    title: 'Look often enough, and chance obliges',
    beats: [
      { say: 'A new web page changes nothing. After each batch of visitors you work out $z$, how many standard errors you see.' },
      { say: 'Looked at once, $z$ lies outside $\\pm 1.96$ in only 5% of such experiments. Here it ends well inside.' },
      { say: 'But on the way it wandered out. If you had stopped there, you would have announced an effect.' },
      { say: 'Here are 60 experiments without any effect. The red ones were outside at some look.', move: 3 },
      { say: 'So the 5% grows with every look. After 20 looks about a quarter of all experiments have given a false alarm.', move: 2.6 },
      { say: 'Change the number of looks. How soon has the promise of 5% doubled?' },
    ],
    controls: [{ id: 'k', label: 'looks', min: 1, max: 20, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), R = runs(0), A = alarms(0), X = (k) => 34 + k * 17.2, Y = (z) => 96 - z * 22, many = Math.max(at(3), end), L = end > 0 ? Math.round(tour(end, v.k, 14)) : 20;
      const hero = R.find((z) => Math.abs(z[19]) < 0.9 && z.filter((x) => x > 1.96).length <= 2 && z.findIndex((x) => x > 2.25) > 4 && z.every((x) => x > -1.5)) ?? R[0], out = hero.findIndex((x) => Math.abs(x) > 1.96);
      g.line([[34, Y(0)], [384, Y(0)]], { c: 'soft', w: 1 }); [1.96, -1.96].forEach((z) => { g.line([[34, Y(z)], [384, Y(z)]], { c: 'yellow', w: 1.8, dash: true, o: at(1) }); g.text(z > 0 ? '1.96' : '−1.96', [17, Y(z)], { size: 11.5, c: 'yellow', o: at(1) }); }); g.text('z', [17, Y(0)], { size: 13, c: 'soft' });
      if (many > 0) R.slice(100, 160).forEach((z, i) => { const o = clamp(many * 60 - i); if (o <= 0) return; const hit = z.slice(0, L).findIndex((x) => Math.abs(x) > 1.96), pts = z.slice(0, L).map((x, k) => [X(k + 1), Math.max(8, Math.min(184, Y(x)))]); if (L === 1) g.dot(pts[0], { c: hit >= 0 ? 'red' : 'blue', r: 2.6, o: 0.7 }); else g.line(pts, { c: hit >= 0 ? 'red' : 'blue', w: hit >= 0 ? 1.4 : 1, o: o * (hit >= 0 ? 0.8 : 0.35) }); });
      else { g.line(hero.map((x, k) => [X(k + 1), Y(x)]), { c: 'blue', w: 2.8, upto: at(0) }); if (at(1) > 0) g.dot([X(20), Y(hero[19])], { c: 'blue', r: 5.5, o: at(1) }); if (at(2) > 0) { g.dot([X(out + 1), Y(hero[out])], { c: 'red', r: 6.5, o: at(2) }); g.text('stop here?', [X(out + 1), Y(hero[out]) - 17], { size: 13, bold: true, c: 'red', o: at(2) }); } }
      g.text('looks', [360, 198], { size: 11.5, c: 'soft' }); [1, 5, 10, 15, 20].forEach((k) => { if (k < 20) g.text(String(k), [X(k), 198], { size: 11.5, c: 'soft' }); });
      const b = Math.max(at(4), end); if (b > 0) { const n = end > 0 ? L : 20, V = (p) => 288 - p * 270; g.line([[34, 288], [384, 288]], { c: 'soft', w: 1.2 }); range(1, 20).forEach((k) => { const o = end > 0 ? (k <= n ? 1 : 0.25) : clamp(at(4) * 20 - k + 1); if (o > 0) g.rect(X(k) - 6, V(A[k - 1]), 12, 288 - V(A[k - 1]), { c: 'red', w: 0, fill: 0.9, o }); }); g.line([[34, V(0.05)], [384, V(0.05)]], { c: 'yellow', w: 1.5, dash: true }); g.text(`false alarm by look ${n}: ${fix(100 * A[n - 1], 0)}%`, [120, 220], { size: 13, bold: true, c: 'ink', o: b }); }
    },
  },
};
