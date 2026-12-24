// Chapter 35: aiming at a rare event; then a walk whose footprints draw the curve.
import { PIX, Phi, bell, clamp, fix, memo, mix, normals, range, tour, uniforms } from './tools.js';

const CUT = 3, TRUE = 1 - Phi(3), draws = memo(() => normals(3535, 400)), many = memo(() => normals(8080, 60 * 400));
const typical = (s) => Math.sqrt((Math.exp(s * s) * (1 - Phi(CUT + s)) - TRUE * TRUE) / 400) / TRUE;
const tries = memo((k) => { const s = k / 10, z = many(0); return range(0, 59).map((i) => { let t = 0; for (let j = 0; j < 400; j++) { const x = z[i * 400 + j] + s; if (x > CUT) t += Math.exp((s * s) / 2 - s * x); } return t / 400; }); });

const height = (x) => 0.6 * bell((x - 3) / 0.8) + 0.4 * bell((x - 7) / 0.8);
const walk = memo((k) => { const s = k / 10, u = uniforms(909, 6000); let x = 1.8; return range(0, 2999).map((i) => { const y = x + (2 * u[2 * i] - 1) * s; if (y > 0 && y < 10 && u[2 * i + 1] < height(y) / height(x)) x = y; return x; }); });

export default {
  '35.1': {
    title: 'Aim where it matters',
    beats: [
      { say: 'How often is a standard normal value above 3? The answer is 0.00135. Pretend you don’t know it, and simulate.' },
      { say: 'Draw 400 values. You expect about half a hit. The share of hits is a hopeless estimate.', move: 2.4 },
      { say: 'So cheat: draw from a bell around 3. Now half of the draws are hits.', move: 2.4 },
      { say: 'To make it fair again, each hit counts only as much as it is rarer in the true bell. Small dots, small weights.' },
      { say: 'Do both 60 times. The plain way mostly gives no hit or one. The weighted way lands near the truth every time.' },
      { say: 'Shift the bell yourself. How far is best, and what goes wrong when you shift too far?' },
    ],
    controls: [{ id: 's', label: 'shift', min: 0, max: 5, step: 0.1, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? tour(end, v.s, 4.6) : 3 * at(2), z = draws(0), X = (x) => 150 + x * 32, B = 128, Y = (y) => B - y * 230, xs = range(0, 110).map((i) => -4 + i / 10), w = Math.max(at(3), end);
      g.poly([[X(CUT), B], ...xs.filter((x) => x >= CUT).map((x) => [X(x), Y(bell(x))]), [X(7), B]], { c: 'red', fill: 0.8, w: 0 }); g.line([[X(-4), B], [X(7.2), B]], { c: 'soft', w: 1.2 }); range(-3, 6).forEach((k) => g.text(fix(k, 0), [X(k), B + 13], { size: 11.5, c: 'soft' }));
      g.line(xs.map((x) => [X(x), Y(bell(x))]), { c: 'blue', w: 2.6, upto: at(0) }); if (at(2) > 0) g.line(xs.map((x) => [X(x), Y(bell(x - s))]), { c: 'yellow', w: 2.4, dash: true, o: at(2) }); g.line([[X(CUT), 26], [X(CUT), B]], { c: 'red', w: 1.8, dash: true }); g.line([[X(CUT), B + 21], [X(CUT), 188]], { c: 'red', w: 1.8, dash: true }); g.text('above 3', [X(CUT) + 34, 20], { size: 12.5, bold: true, c: 'red' });
      const n = Math.floor(400 * at(1)); for (let i = 0; i < n; i++) { const x = z[i] + s; if (x < -4 || x > 7.2) continue; const hit = x > CUT, k = hit ? Math.exp((s * s) / 2 - s * x) : 1, big = Math.sqrt(Math.min(1, k / Math.exp(-(s * s) / 2 - s * (CUT - s)))); g.dot([X(x), 152 + (i % 9) * 4], { c: hit ? 'red' : 'soft', r: hit ? mix(2.6, 0.7 + 2.6 * big, w) : 1.7, o: hit ? 0.95 : 0.45 }); }
      const t = Math.max(at(4), end); const line = (y, name, k, c, o) => { if (o <= 0) return; const U = (e) => 120 + Math.min(e / TRUE, 4) * 62; g.line([[120, y], [376, y]], { c: 'soft', w: 1, o }); tries(k).forEach((e, i) => { if (clamp(t * 60 - i) > 0) g.dot([U(e), y - 6 - (i % 5) * 3.4], { c, r: 2.3, o: 0.85 * o }); }); g.line([[U(TRUE), y - 26], [U(TRUE), y + 4]], { c: 'green', w: 2, o }); g.text(name, [62, y - 14], { size: 12.5, bold: true, c, o }); g.text(`typical miss ${Math.round(100 * typical(k / 10))}%`, [62, y + 1], { size: 11.5, c: 'ink', o }); };
      line(230, 'just waiting', 0, 'blue', t); line(272, end > 0 ? 'your bell' : 'bell at 3', Math.round(s * 10), 'yellow', t); g.text('truth', [182, 287], { size: 11.5, bold: true, c: 'green', o: t });
    },
  },
  '35.2': {
    title: 'A walk that draws the curve',
    beats: [
      { say: 'You want random numbers with this density. But you know its heights only up to a common factor.' },
      { say: 'Start anywhere and propose a random step. If it leads uphill, take it.' },
      { say: 'If it leads downhill, take it only sometimes: with probability new height over old. Otherwise stay, and count this place again.' },
      { say: 'Walk 3,000 steps. The bars show where it has been. They fill the curve, although you never knew its area.', move: 5 },
      { say: 'With tiny steps the walk is hardly ever refused. But it never crosses the valley, and half the picture is missing.', move: 4 },
      { say: 'Choose the step length. When does it refuse too much, and when does it creep?' },
    ],
    controls: [{ id: 's', label: 'longest step', min: 0.1, max: 10, step: 0.1, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? tour(end, v.s, 9.4) : at(4) > 0 ? 0.2 : 3, W = walk(Math.round(s * 10)), n = end > 0 ? 3000 : at(4) > 0 ? Math.round(3000 * at(4)) : Math.round(3000 * at(3)), X = (x) => 26 + x * 35, H = 176, Y = (y) => H - y * 560;
      const run = Math.max(at(3), at(4), end); if (n > 0) { const c = Array(40).fill(0); for (let i = 0; i < n; i++) c[Math.min(39, Math.floor(W[i] * 4))]++; c.forEach((k, i) => { const h = Math.min(168, (k / n) * 4 * 560 * 0.8); if (h > 0.4) g.rect(X(i / 4), H - h, 8, h, { c: 'yellow', w: 0, fill: 0.6 }); }); }
      g.line([[26, H], [380, H]], { c: 'soft', w: 1.2 }); range(0, 10).filter((k) => k % 2 === 0).forEach((k) => g.text(fix(k, 0), [X(k), H + 13], { size: 11.5, c: 'soft' })); g.line(range(0, 100).map((i) => [X(i / 10), Y(height(i / 10))]), { c: 'blue', w: 2.8, upto: at(0) });
      const a = 1.8, b = 2.7, d = 4.6; if (run <= 0 && at(1) > 0) { const p = at(2) > 0 ? b : mix(a, b, clamp(at(1) * 2 - 1)); g.dot([X(p), Y(height(p))], { c: 'green', r: 7 }); if (at(2) <= 0) g.arrow([X(a), Y(height(a)) - 14], [X(b), Y(height(b)) - 14], { c: 'green', w: 2.4, o: clamp(at(1) * 2) }); else { const o = at(2); g.line([[X(b), Y(0)], [X(b), Y(height(b))]], { c: 'green', w: 3, o }); g.line([[X(d), Y(0)], [X(d), Y(height(d))]], { c: 'red', w: 3, o }); g.arrow([X(b), Y(height(b)) - 13], [X(d), Y(height(b)) - 13], { c: 'red', w: 2.4, o }); g.text(`goes there with probability ${fix(height(d) / height(b), 2)}`, [286, Y(height(b)) - 13], { size: 12.5, bold: true, c: 'red', o }); } }
      if (run > 0) { const T0 = 206, m = Math.min(n, 300); g.line([[26, T0 - 6], [380, T0 - 6]], { c: 'soft', w: 0.8 }); if (m > 1) g.line(range(0, m - 1).map((i) => [26 + (i * 354) / 299, T0 + 56 - W[i] * 5.6]), { c: 'green', w: 1.4 }); const stay = W.reduce((t, x, i) => t + (i && x === W[i - 1] ? 1 : 0), 0) / 3000; g.text('the first 300 steps', [84, 280], { size: 12, c: 'green' }); g.text(`step up to ${fix(s, 1)}`, [212, 280], { size: 12.5, bold: true, c: 'ink' }); g.text(`refused ${Math.round(100 * stay)}%`, [326, 280], { size: 12.5, bold: true, c: 'red' }); }
    },
  },
};
