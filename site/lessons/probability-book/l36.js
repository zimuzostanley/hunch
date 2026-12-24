// Chapter 36: what a blurred view can decide; a set without a size; a lump next to a slab.
import { PIX, clamp, fix, mix, range, tour, uniforms } from './tools.js';

const HUES = ['blue', 'yellow', 'green', 'red'];
const OUT = range(0, 7).map((i) => [2, 1, 0].map((b) => 'HT'[(i >> b) & 1]).join(''));
const QUESTIONS = [['the first is heads', (w) => w[0] === 'H'], ['the second is heads', (w) => w[1] === 'H'], ['exactly two heads', (w) => w.split('H').length === 3]];

const TURNS = [0, 1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 1 / 5, 2 / 5, 3 / 5, 4 / 5, 1 / 6, 5 / 6];
const SET = [0.013, 0.071, 0.128, 0.157, 0.236, 0.303, 0.361, 0.447, 0.518, 0.601, 0.683, 0.742, 0.811, 0.888, 0.957].map((x, i) => x + 0.0061 * Math.sin(7 * i));
const ring = (t, r = 92) => [112 + r * Math.sin(2 * Math.PI * t), 140 - r * Math.cos(2 * Math.PI * t)];

const arrivals = uniforms(3636, 160);

export default {
  '36.1': {
    title: 'What a blurred view can tell apart',
    beats: [
      { say: 'Three coin tosses have eight results. You have seen nothing yet. To you they are one big blur.' },
      { say: 'Now you see the first toss. The blur splits in two. Inside each half you still can’t tell the results apart.' },
      { say: 'Was the second toss heads? The marked results cut through both blocks. You can’t decide that yet.' },
      { say: 'See the second toss, and the blocks split again. Now the marked results are whole blocks. The question is decided.', move: 2.2 },
      { say: 'So your events are the unions of blocks: each block in or out. With 1, 2, 4 blocks that makes 2, 4, 16 events.' },
      { say: 'Step through the tosses. When does each question stop cutting a block?' },
    ],
    controls: [{ id: 'k', label: 'tosses seen', min: 0, max: 3, step: 1, value: 1, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, 3) : at(1) + at(3), gap = (d) => 9 * clamp(k - d), X = (i) => 30 + i * 38 + gap(0) * (i >> 2) + gap(1) * (i >> 1) + gap(2) * i * 0.6, seen = Math.round(k), size = 2 ** (3 - seen);
      const list = end > 0 ? QUESTIONS : at(4) > 0 ? [] : QUESTIONS.slice(1, 2);
      range(0, 2 ** seen - 1).forEach((b) => { const x0 = X(b * size) - 17, x1 = X(b * size + size - 1) + 17; g.rect(x0, 44, x1 - x0, 46, { c: HUES[seen === 0 ? 0 : (b * (seen === 3 ? 1 : 1)) % 4], fill: 0.32, w: 2, o: at(0) }); });
      OUT.forEach((w, i) => g.text(w, [X(i), 67], { size: 11.5, bold: true, c: 'ink', o: clamp(at(0) * 3 - i / 5) }));
      g.text(`${2 ** seen} ${seen ? 'blocks' : 'block'}`, [200, 24], { size: 14, bold: true, c: 'ink', o: at(0) });
      list.forEach(([name, f], j) => { const y = 132 + j * 48, o = end > 0 ? 1 : at(2), cut = range(0, 2 ** seen - 1).some((b) => new Set(OUT.slice(b * size, b * size + size).map(f)).size > 1); OUT.forEach((w, i) => f(w) && g.dot([X(i), y], { c: cut ? 'red' : 'green', r: 7, o: clamp(o * 2 - i / 8) })); g.line([[24, y + 15], [376, y + 15]], { c: 'soft', w: 0.8, o }); g.text(name, [100, y + 27], { size: 12.5, c: 'ink', o }); g.text(cut ? 'cuts a block: open' : 'whole blocks: decided', [286, y + 27], { size: 12.5, bold: true, c: cut ? 'red' : 'green', o }); });
      if (at(4) > 0 && end <= 0) { const p = at(4); range(0, 15).forEach((m) => { const o = clamp(p * 18 - m), x = 44 + (m % 8) * 45, y = 122 + Math.floor(m / 8) * 58; range(0, 3).forEach((b) => g.rect(x + (b % 2) * 14 - 13, y + Math.floor(b / 2) * 14, 12, 12, (m >> b) & 1 ? { c: HUES[b], fill: 0.9, w: 1, o } : { c: 'soft', fill: 0, w: 1, o })); }); g.text('four blocks, 16 events', [200, 246], { size: 14, bold: true, c: 'ink', o: p }); }
      if (end > 0) g.text(`${2 ** (2 ** seen)} events in all`, [200, 282], { size: 13.5, bold: true, c: 'blue' });
    },
  },
  '36.2': {
    title: 'A set that cannot have a size',
    beats: [
      { say: 'Spin a pointer. The chance to stop in an arc is its share of the circle. Turn the arc, and the chance stays the same.' },
      { say: 'Call two points partners if a fraction of a full turn takes one to the other. These twelve, and endlessly many more, are partners.' },
      { say: 'The circle falls into such groups. Pick one point from each group and call this set $V$. A few of its points are shown.' },
      { say: 'Turn $V$ by a half, a third, two thirds and so on. The copies never meet. All of them together fill the circle.', move: 4.5 },
      { say: 'Each copy is as likely as $V$. Say this chance is 0.15, and add up the copies. After seven you are past 1.', move: 2.6 },
      { say: 'Choose another chance for $V$. Is there any that makes the endless sum exactly 1?' },
    ],
    controls: [{ id: 'c', label: 'chance of V', min: 0, max: 0.3, step: 0.01, value: 0.05, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), c = end > 0 ? tour(end, v.c, 0) : 0.15, copies = Math.max(at(3), at(4), end) * 12, arc = (a, b, o) => ({ c: 'yellow', w: 9, o, pts: range(0, 30).map((i) => ring(mix(a, b, i / 30))) });
      g.line(range(0, 90).map((i) => ring(i / 90)), { c: 'soft', w: 2.4 });
      const o0 = 1 - at(1); if (o0 > 0) { const s = 0.08 + 0.45 * at(0), A = arc(s, s + 0.2, o0); g.line(A.pts, { c: A.c, w: A.w, o: o0 }); g.line([[112, 140], ring(0.93, 78)], { c: 'ink', w: 2.4, o: o0 }); g.text('chance 0.2', [280, 128], { size: 15, bold: true, c: 'yellow', o: o0 }); g.text('wherever it lies', [280, 150], { size: 13, c: 'ink', o: o0 }); }
      const o1 = at(1) * (1 - at(2)); if (o1 > 0) { TURNS.forEach((t, i) => { const p = clamp(at(1) * 12 - i), P = ring(0.04 + t); if (p > 0) { g.line([[112, 140], P], { c: 'green', w: 1, o: 0.5 * p * o1 }); g.dot(P, { c: 'green', r: 5, o: p * o1 }); } }); ['one half', 'one third', 'two thirds', 'one quarter', 'and so on'].forEach((t, i) => g.text(t, [288, 92 + i * 22], { size: 13, c: 'green', o: o1 })); }
      if (at(2) > 0) { SET.forEach((x, i) => g.dot(ring(x), { c: 'blue', r: 4.2, o: clamp(at(2) * 15 - i) })); g.text('V', [112, 140], { size: 20, bold: true, c: 'blue', o: at(2) }); }
      TURNS.slice(1).forEach((t, i) => { const p = clamp(copies - 1 - i); if (p > 0) SET.forEach((x) => g.dot(ring(x + t * p, 92 - (i + 1) * 4 * (at(3) > 0 ? 1 : 0)), { c: HUES[(i + 1) % 4], r: 2.6, o: 0.85 * p })); });
      if (at(3) > 0 && at(4) <= 0 && end <= 0) { g.text(`${Math.max(1, Math.floor(copies))} copies`, [292, 118], { size: 15, bold: true, c: 'ink' }); g.text('each drawn a little', [292, 144], { size: 12.5, c: 'soft' }); g.text('further in', [292, 160], { size: 12.5, c: 'soft' }); }
      const p = end > 0 ? 1 : at(4); if (p > 0) { const n = Math.floor(12 * p), Y = (s) => 262 - s * 150; g.line([[262, 262], [340, 262]], { c: 'soft', w: 1.4 }); let past = 0; range(0, n - 1).forEach((i) => { const y = Y((i + 1) * c); if ((i + 1) * c > 1 + 1e-9 && !past) past = i + 1; if (y > 16 && c > 0) g.rect(270, y, 60, c * 150, { c: HUES[i % 4], fill: 0.6, w: 1 }); }); g.line([[252, Y(1)], [350, Y(1)]], { c: 'ink', w: 2, dash: true }); g.text('1', [364, Y(1)], { size: 14, bold: true, c: 'ink' }); const at1 = c > 0 ? Math.floor(1 / c + 1e-9) + 1 : 0; g.text(c === 0 ? 'the sum stays 0 for ever' : p >= 1 || past ? `past 1 after ${at1} copies` : `${n} copies`, [300, 284], { size: 13, bold: true, c: c === 0 ? 'blue' : 'red' }); }
    },
  },
  '36.3': {
    title: 'A lump next to a slab',
    beats: [
      { say: 'A light is green for one minute, then red for one. Come at a random moment. The curve shows how long you wait.' },
      { say: 'Let 160 people come. Slide each across to its wait. Those who come at red spread out. Those who come at green all pile up at 0.', move: 3.4 },
      { say: 'What share waits at most $t$? Start at 0 and there is a jump of one half: the lump. Then it climbs evenly: the slab.', move: 2.6 },
      { say: 'Squeeze a window onto 0. The chance to land in it shrinks, but not to 0. It stops at the size of the lump.', move: 2.6 },
      { say: 'Change the share of green. What happens to the jump and to the slope?' },
    ],
    controls: [{ id: 'g', label: 'share of green', min: 0, max: 1, step: 0.05, value: 0.5, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), w = end > 0 ? tour(end, v.g, 0.9) : 0.5, wait = (u) => (u < w ? 0 : (1 - u) * 2), AX = 28, B = 258, X = (u) => AX + 26 + u * 130, Y = (t) => B - t * 94, top = 2 * (1 - w);
      g.line([[X(0), B], [X(1), B]], { c: 'soft', w: 1.4 }); g.line([[X(0), B], [X(0), Y(2) - 4]], { c: 'soft', w: 1.4 }); g.rect(X(0), B + 4, 130 * w, 8, { c: 'green', fill: 0.9, w: 0 }); g.rect(X(w), B + 4, 130 * (1 - w), 8, { c: 'red', fill: 0.9, w: 0 }); g.text('when you come', [X(0.5), 281], { size: 12, c: 'soft' }); g.text('wait in minutes', [X(0) + 44, 46], { size: 12, c: 'soft' }); [0, 1, 2].forEach((t) => g.text(String(t), [X(0) - 12, Y(t)], { size: 11.5, c: 'soft' }));
      g.line([[X(0), Y(0)], [X(w), Y(0)], [X(w), Y(top)], [X(1), Y(0)]], { c: 'blue', w: 2.8, upto: at(0) });
      const p = Math.max(at(1), end) * 1.6; arrivals.forEach((u, i) => { const s = clamp(p * 2 - (i / 160) * 1.6), q = clamp(p * 2 - 0.5 - (i / 160) * 1.6); if (s > 0) g.dot([mix(X(u), X(0) + 3 + (i % 6) * 2.2, q), Y(wait(u))], { c: wait(u) === 0 ? 'green' : 'red', r: 2.2, o: 0.75 }); });
      const s = Math.max(at(2), end); if (at(2) > 0 || end > 0) { const x0 = 232, x1 = 384, U = (t) => x0 + (t / 2) * (x1 - x0), V = (f) => B - f * 188, tEnd = 2 * s; g.line([[x0, B], [x1, B]], { c: 'soft', w: 1.4 }); g.line([[x0, B], [x0, V(1)]], { c: 'soft', w: 1.4 }); [0, 1, 2].forEach((t) => g.text(String(t), [U(t), B + 13], { size: 11.5, c: 'soft' })); g.text('1', [x0 - 9, V(1)], { size: 11.5, c: 'soft' }); g.text('wait t in minutes', [(x0 + x1) / 2, 286], { size: 12, c: 'soft' }); g.text('share waiting at most t', [x0 + 74, 46], { size: 12, c: 'soft' });
        if (w > 0) g.line([[x0, B], [x0, V(w)]], { c: 'green', w: 5 }); g.text(`jump ${fix(w, 2)}`, [x0 + 38, V(w / 2)], { size: 13, bold: true, c: 'green', o: w > 0.08 ? 1 : 0 }); const F = (t) => (t >= top ? 1 : w + t / 2); const pts = range(0, 60).map((i) => (i / 60) * tEnd).map((t) => [U(t), V(F(t))]); g.line(pts, { c: 'yellow', w: 3 });
        const z = at(3); if (z > 0 && end <= 0) { const half = mix(1.4, 0.05, z); g.rect(X(0) - 2, Y(half), 134, B - Y(half) + 2, { c: 'yellow', fill: 0.22, w: 1.4 }); g.line([[U(half), B], [U(half), V(F(half))]], { c: 'red', w: 2, dash: true }); g.dot([U(half), V(F(half))], { c: 'red', r: 5 }); g.text(`chance ${fix(F(half), 2)}`, [330, 238], { size: 13.5, bold: true, c: 'red' }); }
        if (end > 0) g.text(w >= 1 ? 'only a lump' : w <= 0 ? 'only a slab' : 'a lump and a slab', [200, 18], { size: 14, bold: true, c: 'ink' }); }
    },
  },
};
