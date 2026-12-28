// Moving pictures for the systems and tracing book. The stage is measured in pixels, 400 across and 300 down.
import { clamp, during, mix, inkOn } from './stage.js';
import { seeded, shuffle } from '../books/kit.js';

const L = {};
/** One lesson. A beat is its words, or [words, seconds of movement]. */
const lesson = (n, title, beats, controls, draw, more = {}) => { L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw, ...more }; };
const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (l) => l.reduce((a, b) => a + b, 0), T = (n) => Math.round(n).toLocaleString('en-GB');
/** A box from its top left corner, with a word in the middle. */
const box = (g, x, y, w, t, s = '', { size = 12, mono, bold, textc, ...o } = {}) => { textc ??= inkOn(o.c, o.fill); g.rect(x, y, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, [x + w / 2, y + t / 2], { size, mono, bold, c: textc, o: o.o ?? 1 }); };
const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
const note = (g, s, y, o = {}) => g.text(s, [200, y], { size: 15, bold: true, ...o });
const yes = (x) => (x ? 'yes' : 'no'), pct = (x) => `${Math.round(x * 100)}%`;

const DRAWS = (() => { const r = seeded(11); const all = range(240, () => Float32Array.from({ length: 400 }, () => r())); return [all[3], all[1], all[0], all[2], ...all.slice(4)]; })();
const profile = (j, n, p) => { let k = 0; for (let i = 0; i < n; i++) if (DRAWS[j][i] < p) k++; return k / n; };
lesson(1, 'Why half the error costs four times the samples', [
  'A program spends 30% of its time in one function, shown in yellow. A profiler doesn’t know that yet.',
  'So it looks at 25 random moments, and counts how many of them land in the function.',
  'The answer is close, but not exact. Profile the same program again and it comes out different.',
  ['Here are 240 profiles, each a dot at the share it reported. They pile up around 30%, with some spread.', 4],
  'Now take 100 samples in each instead of 25. The pile is half as wide, for four times the work.',
  'The spread is $\\sqrt{p(1-p)/n}$, where $p$ is the true share. Dividing it by 10 takes 100 times the samples.',
  'Choose the share and the number of samples. Rare functions have a small spread, but is it small next to their share?',
], [slide('p', 'true share', 0.02, 0.9, 0.1, 0.01, pct), slide('n', 'samples', 10, 400, 60, 10)], (g, at, v) => {
  const end = at(6), p = end ? v.p : 0.3, n = end ? v.n : at(4) > 0.5 ? 100 : 25, X = (x) => 24 + x * 352, blocks = 7, w = 352 / blocks, which = at(2) > 0.5 ? 1 : 0;
  g.rect(24, 24, 352, 26, { c: 'soft', w: 1, fill: 0.12, o: at(0) }); range(blocks).forEach((i) => g.rect(24 + i * w + w * 0.15, 24, w * p, 26, { c: 'yellow', w: 0, fill: 0.75, o: during(at(0), i / 10, i / 10 + 0.4) })); words(g, 'time', 24, 13, { c: 'soft', size: 12, o: at(0) });
  const shown = end ? Math.min(n, 60) : 25, slot = (i) => { const u = DRAWS[which][i], b = i % blocks, a = 0.15, q = u < p ? a + u : (a + u) % 1; return 24 + (b + q) * w; };
  range(shown).forEach((i) => { const x = slot(i), hit = DRAWS[which][i] < p, o = end ? 0.9 : at(1) * (at(2) > 0 && at(2) < 1 ? Math.abs(2 * at(2) - 1) : 1) * (1 - 0.6 * at(3)); g.line([[x, 54], [x, mix(54, 68, o)]], { c: hit ? 'yellow' : 'soft', w: 2, o }); });
  const est = profile(which, 25, p); if (!end) { g.text(`${Math.round(est * 25)} of 25 in the function: ${pct(est)}`, [200, 88], { size: 14, bold: true, c: 'yellow', o: during(at(1), 0.6, 1) * (1 - at(3)) }); }
  const base = 252, o = at(2); g.line([[24, base], [376, base]], { c: 'soft', w: 1.5, o }); [0, 0.25, 0.5, 0.75, 1].forEach((x) => { g.line([[X(x), base], [X(x), base + 4]], { c: 'soft', w: 1, o }); g.text(pct(x), [clamp(X(x), 24, 372), base + 14], { c: 'soft', size: 12, o }); });
  g.line([[X(p), 104], [X(p), base]], { c: 'yellow', w: 1.5, dash: true, o });
  const stack = new Map(), few = at(3) > 0 || end ? 240 : 2, grow = at(4) > 0 && !end ? at(4) : 1; range(few).forEach((j) => { const a = profile(j, end ? n : 25, p), b = end ? a : profile(j, 100, p), x = end ? a : at(4) > 0 ? mix(a, b, grow) : a, key = Math.round(x * 100), k = stack.get(key) ?? 0; stack.set(key, k + 1); const f = end || (j < 2 ? 1 : during(at(3), (j / 240) * 0.8, (j / 240) * 0.8 + 0.2)); const y = base - 4 - k * (end && p < 0.15 ? 2.1 : 3.4); if (y > 100) g.dot([X(Math.round(x * 100) / 100), mix(90, y, f)], { c: j < 2 && few === 2 ? 'ink' : 'blue', r: few === 2 ? 5 : 2, o: o * f }); });
  const sd = Math.sqrt((p * (1 - p)) / n), so = Math.max(at(5), end); g.line([[X(Math.max(0, p - sd)), 98], [X(Math.min(1, p + sd)), 98]], { c: 'red', w: 4, o: so }); g.text(`${n} samples: ${pct(p)} give or take ${(sd * 100).toFixed(1)} points`, [200, 287], { size: 14, bold: true, c: 'red', o: so });
});

const rate = (t) => 1 - 0.3 * Math.cos(((t - 0.62) * 2 * Math.PI) / 5) + 2.3 * Math.exp(-(((t - 3.55) / 0.42) ** 2)) + 1.5 * Math.exp(-(((t - 7.9) / 0.5) ** 2)), area = (a, b, n = 60) => { const h = (b - a) / n; return sum(range(n, (i) => rate(a + (i + 0.5) * h))) * h; };
lesson(2, 'Guessing what a counter didn’t see', [
  'The height of this curve is how fast cache misses happen. The area under it is how many there were.',
  'A processor has only a few counters, so they take turns. Ours listens for a quarter of the time.',
  'It counts only what falls in its turn. To estimate the total, multiply by four.',
  'That assumes the rest of the time looked like the part we heard. Here two bursts fell in between, and we missed both.',
  'Switch more often, for the same quarter of the time. The short turns sample every part of the run.',
  'Change the number of turns and the share. Can a few long turns also give a good answer by luck?',
], [slide('k', 'turns', 1, 24, 3), slide('s', 'share of the time', 0.1, 1, 0.25, 0.05, pct)], (g, at, v) => {
  const end = at(5), k = end ? Math.round(mix(16, v.k, end)) : at(4) > 0 ? Math.round(mix(2, 16, at(4))) : 2, s = end ? v.s : 0.25, slot = 10 / k, turns = range(k, (i) => [i * slot, i * slot + slot * s]), truth = area(0, 10, 400), heard = sum(turns.map(([a, b]) => area(a, b))), guess = heard / s, o = at(0);
  g.panel([24, 20, 352, 150], [0, 10, 0, 4], () => { g.area(rate, 0, 10 * o, { c: 'blue', fill: 0.16, o }); turns.forEach(([a, b], i) => { const f = end ? 1 : at(4) > 0 ? 1 : during(at(1), i / 3, i / 3 + 0.5); g.rect(a, 0, (b - a) * f, 4, { c: 'soft', w: 0, fill: 0.2 * f }); if (at(2) > 0) g.area(rate, a, b, { c: 'yellow', fill: 0.85, o: at(2) }); }); g.plot(rate, 0, 10, { c: 'blue', w: 2.5, upto: o }); });
  g.line([[24, 170], [376, 170]], { c: 'soft', w: 1.5, o }); words(g, 'time', 24, 183, { c: 'soft', size: 12, o }); g.text('listening', [24 + 17.6 * slot * s + (end || at(4) ? 0 : 0), 12], { c: 'soft', size: 12, o: at(1) * (1 - at(4)) * (1 - end), align: 'center' });
  if (at(3) > 0 && at(4) === 0) [[3.55, 58], [7.9, 86]].forEach(([t, y]) => { g.circle([24 + t * 35.2, y], 36 * at(3), { c: 'red', w: 2.5, o: at(3) }); g.text('missed', [24 + t * 35.2, y - 46], { c: 'red', size: 13, o: at(3) }); });
  const m = 11; g.text('truth', [70, 212], { c: 'blue', size: 13, align: 'right', o }); g.rect(80, 204, truth * m * o, 15, { c: 'blue', w: 0, fill: 0.7, o }); g.text('estimate', [70, 236], { c: 'yellow', size: 13, align: 'right', o: at(2) }); g.rect(80, 228, mix(heard, guess, during(at(2), 0.4, 1)) * m, 15, { c: 'yellow', w: 0, fill: 0.85, o: at(2) }); g.rect(80, 228, heard * m, 15, { c: 'ink', w: 1.5, fill: 0, o: at(2) });
  const off = (guess / truth - 1) * 100; note(g, Math.abs(off) < 0.5 ? 'the estimate is right' : `the estimate is ${Math.abs(off).toFixed(0)}% too ${off < 0 ? 'low' : 'high'}`, 274, { c: Math.abs(off) > 8 ? 'red' : 'green', o: Math.max(at(3), end) });
});

lesson(3, 'Where the time goes when nothing is running', [
  'A slice in the trace lasts 40 ms on the clock. Why was it so slow?',
  'A profiler that samples the processor finds only 12 ms of work in it. It’s blind to the other 28.',
  'The scheduler’s own events fill the gap. At 8 ms the thread asked for a lock, and was switched out to sleep.',
  'At 24 ms it was woken. But another thread had the processor, so it stood in line for 12 ms more.',
  'So it worked for 12 ms, slept for 16 and queued for 12. Each needs a different cure.',
  'Make the code faster, free the lock sooner, or calm the other thread. Which one helps most?',
], [slide('r', 'work, ms', 2, 24, 12), slide('s', 'asleep, ms', 0, 24, 16), slide('w', 'queueing, ms', 0, 24, 6)], (g, at, v) => {
  const end = at(5), R = end ? mix(12, v.r, end) : 12, S = end ? mix(16, v.s, end) : 16, W = end ? mix(12, v.w, end) : 12, a = (R * 2) / 3, t = [0, a, a + S, a + S + W, R + S + W], k = 344 / 72 * (end ? 1 : 1.8), k2 = mix(344 / 40, 344 / 72, end), X = (x) => 28 + x * k2, total = t[4]; void k;
  words(g, 'the slice', 28, 20, { c: 'soft', size: 12, o: at(0) }); box(g, X(0), 30, total * k2 * at(0), 28, '', { c: 'ink', fill: 0.12, o: at(0) }); g.text(`${Math.round(total)} ms`, [X(total / 2), 44], { size: 14, bold: true, o: at(0) });
  words(g, 'this thread', 28, 82, { c: 'soft', size: 12, o: at(1) }); [[0, 1], [3, 4]].forEach(([i, j]) => box(g, X(t[i]), 92, (t[j] - t[i]) * k2, 34, (t[j] - t[i]) * k2 > 34 ? 'runs' : '', { c: 'green', w: 0, fill: 0.75, o: at(1) }));
  g.rect(X(t[1]), 92, S * k2 * at(2), 34, { c: 'soft', w: 1, dash: true, fill: 0.08, o: at(2) }); if (S * k2 > 46) g.text('asleep', [X(t[1] + S / 2), 109], { size: 12, c: 'soft', o: at(2) }); g.rect(X(t[2]), 92, W * k2 * at(3), 34, { c: 'yellow', w: 1.5, fill: 0.25, o: at(3) }); if (W * k2 > 44) g.text('in line', [X(t[2] + W / 2), 109], { size: 12, o: at(3) });
  if (!end) { g.arrow([X(t[1]), 146], [X(t[1]), 128], { c: 'soft', w: 2, o: at(2) }); g.text('switched out', [X(t[1]), 156], { c: 'soft', size: 12, o: at(2) }); g.arrow([X(t[2]), 146], [X(t[2]), 128], { c: 'yellow', w: 2, o: at(3) }); g.text('woken', [X(t[2]), 156], { c: 'yellow', size: 12, o: at(3) }); }
  const oy = 178; words(g, 'the other thread', 28, oy + 18, { c: 'soft', size: 12, o: at(3) * (1 - end) }); box(g, X(t[2] - 7), oy + 6, (W + 7) * k2, 24, 'runs', { c: 'pink', w: 0, fill: 0.6, o: at(3) * (1 - end) });
  let x = 28; [['work', R, 'green'], ['asleep', S, 'soft'], ['in line', W, 'yellow']].forEach(([s, d, c], i) => { const o = during(at(4), i / 4, i / 4 + 0.5), w = d * (344 / 72) * (end ? 1 : 1.8); if (d > 0.4) g.rect(x, 238, w, 22, { c, w: 0, fill: c === 'soft' ? 0.4 : 0.75, o }); g.text(`${s} ${Math.round(d)}`, [70 + i * 130, 280], { size: 13, c, o }); x += w; });
  g.text('a processor profile sees only the green', [200, 222], { size: 12, c: 'soft', o: Math.max(during(at(1), 0.5, 1) * (1 - at(2)), end) });
});

const STACKS = [['main', 'draw'], ['main', 'draw', 'copy'], ['main', 'draw', 'hash'], ['main', 'read'], ['main', 'read', 'copy']], FCOL = { main: 'soft', draw: 'blue', read: 'pink', copy: 'yellow', hash: 'green' };
const boxesOf = (list) => { const out = []; const go = (from, to, d) => { let i = from; while (i < to) { const f = list[i][d]; let j = i; while (j < to && list[j][d] === f) j++; if (f) { out.push([f, d, i, j]); go(i, j, d + 1); } i = j; } }; go(0, list.length, 0); return out; };
lesson(4, 'How many stacks become one flame graph', [
  'Each column is one sample. It shows which functions were on the stack at that moment, with main at the bottom.',
  'In order of time it’s a mess. The same few stacks keep coming back in no particular pattern.',
  ['So forget the time. Sort the columns, so that equal stacks stand side by side.', 4],
  'Now merge neighbours that have the same function on the same base. That’s a flame graph.',
  'A box’s width is the share of samples with that function on the stack. Left to right means nothing.',
  'The part of a box with nothing above it is the function’s own work. The rest is spent in what it called.',
  'Change how often each stack turns up. The function copy has two boxes. Can its total be the largest of all?',
], [slide('a', 'copy under draw', 0, 10, 3), slide('b', 'copy under read', 0, 10, 4), slide('c', 'draw itself', 0, 10, 4)], (g, at, v) => {
  const end = at(6), counts = end ? [v.c, v.a, 5, 3, v.b] : [5, 4, 6, 3, 6], sorted = counts.flatMap((n, i) => Array(n).fill(i)), n = sorted.length, order = shuffle(seeded(9), range(n)), w = 352 / n, X = (i) => 24 + i * w, Y = (d) => 196 - d * 44, t = 40, go = end ? 1 : at(2), join = end ? 1 : at(3), rank = range(n); order.forEach((s, i) => { rank[s] = i; });
  if (join < 1) sorted.forEach((k, s) => { const x = mix(X(rank[s]), X(s), go), o = during(at(0), (rank[s] / n) * 0.7, (rank[s] / n) * 0.7 + 0.3), lift = Math.sin(Math.PI * go) * (s % 2 ? 16 : -10), dim = k === 4 ? 1 : 1 - 0.65 * at(1) * (1 - go); STACKS[k].forEach((f, d) => g.rect(x + 1, Y(d) + lift, w - 2, t, { c: FCOL[f], w: 0, fill: 0.7, o: o * dim * (1 - join) })); });
  if (!end) Object.keys(FCOL).forEach((f, i) => { const o = during(at(0), i / 8, i / 8 + 0.4) * (1 - join); g.rect(34 + i * 72, 46, 11, 11, { c: FCOL[f], w: 0, fill: 0.8, o }); words(g, f, 50 + i * 72, 52, { size: 12, o }); }); if (!end) g.text('one stack, again and again', [200, 78], { size: 12, c: 'soft', o: at(1) * (1 - go) });
  if (join > 0) boxesOf(sorted.map((k) => STACKS[k])).forEach(([f, d, i, j]) => { const x = X(i), wide = (j - i) * w; g.rect(x + 0.5, Y(d), wide - 1, t, { c: FCOL[f], w: 1, fill: 0.7, o: join }); if (wide > f.length * 7.5 + 4) g.text(f, [x + wide / 2, Y(d) + t / 2], { size: 13, bold: true, o: join }); });
  if (at(4) > 0 && !end) { const i = 0, j = 15, o = at(4) * (1 - at(5)); g.line([[X(i), Y(1) + 0], [X(i), 256]], { c: 'ink', w: 1.5, o }); g.line([[X(j), Y(1)], [X(j), 256]], { c: 'ink', w: 1.5, o }); g.arrow([X(7.5), 252], mix([X(7.5), 252], [X(i) + 2, 252], at(4)), { c: 'ink', w: 2, o }); g.arrow([X(7.5), 252], mix([X(7.5), 252], [X(j) - 2, 252], at(4)), { c: 'ink', w: 2, o }); g.text(`draw: 15 of ${n} samples, ${pct(15 / n)}`, [X(7.5), 268], { size: 13, c: 'blue', o }); }
  if (at(5) > 0 && !end) { const o = at(5); g.rect(X(0), Y(1) - 4, 5 * w, 3, { c: 'ink', w: 0, fill: 1, o }); g.text('draw itself', [X(2.5) - 3, Y(1) - 16], { size: 12, o }); g.rect(X(5), Y(2) - 4, 10 * w, 3, { c: 'soft', w: 0, fill: 1, o }); g.text('called from draw', [X(10), Y(2) - 16], { size: 12, c: 'soft', o }); }
  if (!end) g.text(at(2) > 0.5 ? 'sorted by name' : 'time', [200, 250], { c: 'soft', size: 12, o: at(0) * (at(4) > 0 ? 0 : Math.abs(2 * clamp(at(2)) - 1)) });
  if (end) { const all = { draw: v.c + v.a + 5, read: 3 + v.b, copy: v.a + v.b, hash: 5 }; Object.entries(all).forEach(([f, k], i) => g.text(`${f} ${pct(k / n)}`, [62 + i * 92, 262], { size: 14, bold: true, c: FCOL[f], o: end })); g.text('share of samples with it on the stack', [200, 285], { size: 12, c: 'soft', o: end }); }
});

const hex2 = (b) => b.toString(16).toUpperCase().padStart(2, '0'), varint = (n) => { const out = []; let x = BigInt(n); if (x < 0n) x += 1n << 64n; do { let b = Number(x & 127n); x >>= 7n; if (x) b |= 128; out.push(b); } while (x); return out; };
lesson(5, 'How a small number takes few bytes', [
  'Stored in the plain way, a 32-bit number always takes four bytes. Here is 300.',
  'Nearly all of it is zeros at the front. Drop them, and nine bits are left.',
  'Cut those bits into groups of seven, starting from the right.',
  'Send the lowest group first. The two groups change places.',
  'A byte has room for eight bits, so one is spare. Set it to 1 if more bytes follow, and to 0 on the last.',
  'That’s a varint: AC 02. The reader stops at the first byte whose top bit is 0, so no length is needed.',
  'Try other sizes. Then make the number negative: it’s widened to 64 bits first, so it can’t be short.',
], [slide('x', 'size of the number', 0, 30, 14, 0.25, (x) => `2^${Math.floor(x)}`), slide('s', 'negative', 0, 1, 0, 1, yes)], (g, at, v) => {
  const end = at(6), old = 1 - during(end, 0, 0.4), bits = (300).toString(2).padStart(32, '0').split(''), go = at(2), swap = at(3), top = at(4), w = 22;
  if (old > 0) {
    range(32).forEach((i) => { const lead = i < 23, small = [16 + i * 11.4 + Math.floor(i / 8) * 1.5, 70], j = i - 23, high = j < 2; const big = [101 + j * w, 70], grouped = [high ? 106 + j * w : 176 + (j - 2) * w, 70], swapped = [high ? 340 + j * w : 38 + (j - 2) * w, 70], p = lead ? small : mix(mix(mix(small, big, at(1)), grouped, go), swapped, swap), s = lead ? 0 : at(1); const o = during(at(0), i / 60, i / 60 + 0.4) * (lead ? 1 - at(1) : 1) * old; g.rect(p[0], p[1], mix(10.4, w - 2, s), mix(18, 28, s), { c: lead ? 'soft' : high ? 'pink' : 'blue', w: 1, fill: 0.25, o }); g.text(bits[i], [p[0] + mix(5.2, w / 2 - 1, s), p[1] + mix(9, 14, s)], { size: mix(11, 14, s), mono: true, o }); });
    range(4).forEach((i) => g.text(`byte ${i + 1}`, [18 + i * 92.7 + 45, 104], { c: 'soft', size: 12, o: at(0) * (1 - at(1)) }));
    range(5).forEach((i) => { const x = 230 + i * w, o = during(swap, 0.7, 1) * old; g.rect(x, 70, w - 2, 28, { c: 'soft', w: 1, dash: true, fill: 0.05, o }); g.text('0', [x + w / 2 - 1, 84], { size: 14, mono: true, c: 'soft', o }); });
    [[16, '1', 38 + 7 * w], [208, '0', 340 + 2 * w]].forEach(([x, b, to], i) => { box(g, x, mix(40, 70, top), w - 2, 28, b, { c: 'yellow', o: top * old, fill: 0.6, size: 14, mono: true, bold: true }); g.text(i ? 'last one' : 'more to come', [x, 52], { c: 'yellow', size: 12, align: 'left', o: during(top, 0.7, 1) * old }); const r = at(5) * old; g.line([[x, 104], [x, 110], [to - 2, 110], [to - 2, 104]], { c: 'ink', w: 1.5, o: r }); g.text(i ? '02' : 'AC', [(x + to) / 2, 130], { size: 20, bold: true, mono: true, o: r }); });
    note(g, at(1) > 0.5 ? '300 = 1 0010 1100 in binary' : '300 in four bytes', 180, { c: 'blue', o: at(0) * old * (at(2) > 0 ? 1 - at(2) : 1) }); note(g, '2 bytes instead of 4', 180, { c: 'green', o: at(5) * old });
  }
  if (end > 0) { const n = Math.round(2 ** v.x) * (v.s ? -1 : 1), b = varint(n), o = during(end, 0.4, 1); note(g, T(n).replace('-', '−'), 40, { size: 22, o }); b.forEach((x, i) => { const last = i === b.length - 1; box(g, 22 + i * 36, 78, 33, 34, hex2(x), { c: last ? 'pink' : 'blue', o, size: 14, mono: true }); g.text(last ? '0' : '1', [38 + i * 36, 126], { size: 13, mono: true, c: 'yellow', o }); }); words(g, 'top bit of each byte: 1 means more', 22, 148, { c: 'yellow', size: 12, o }); note(g, `${b.length} byte${b.length > 1 ? 's' : ''}`, 190, { c: b.length > 4 ? 'red' : 'green', size: 18, o }); g.text('4 bytes in the plain way', [200, 216], { c: 'soft', size: 13, o }); range(10).forEach((i) => g.rect(60 + i * 28, 240, 26, 14, { c: i < b.length ? (b.length > 4 ? 'red' : 'green') : 'soft', w: 1, fill: i < b.length ? 0.7 : 0.04, o })); }
});

lesson(6, 'How a small buffer records for ever', [
  'Sixteen cells stand in a ring. A writer fills them one after another.',
  'After the last cell comes the first one again. The writer’s position just keeps counting: 17, 18, 19.',
  'A reader follows behind. The cells between them hold what has been written and not yet read.',
  'Neither position is ever reset. Their difference is the amount waiting, and the remainder after dividing by 16 is the cell.',
  'If the writer gets more than 16 ahead, it runs over cells that nobody has read. Those records are gone.',
  'A trace buffer often does this on purpose, so as to keep the latest part. Move both positions, and find when data is lost.',
], [slide('w', 'written', 0, 60, 30), slide('r', 'read', 0, 60, 20)], (g, at, v) => {
  const end = at(5), N = 16, W = end ? Math.round(mix(39, v.w, end)) : 12 * at(0) + 7 * at(1) + 4 * at(2) + 0 * at(3) + 16 * at(4), R = end ? Math.min(Math.round(mix(17, v.r, end)), W) : 17 * at(2), C = [128, 146], ro = 104, ri = 66, ang = (i) => 90 - (i * 360) / N, pt = (a, r) => [C[0] + r * Math.cos((a * Math.PI) / 180), C[1] - r * Math.sin((a * Math.PI) / 180)], w = Math.floor(W + 1e-6), r = Math.floor(R + 1e-6), lost = Math.max(0, w - r - N), first = Math.max(r, w - N);
  range(N).forEach((i) => { const a = ang(i) - 1.2, b = ang(i + 1) + 1.2, last = w - 1 - (((w - 1 - i) % N) + N) % N, has = last >= 0, live = last >= first, over = (at(4) > 0 || end) && live && last - N >= r && last - N >= 0; const ring = [...range(5, (k) => pt(mix(a, b, k / 4), ro)), ...range(5, (k) => pt(mix(b, a, k / 4), ri))]; g.poly(ring, { c: over ? 'red' : live ? 'blue' : 'soft', w: 1.2, fill: over ? 0.55 : live ? 0.5 : 0.07, o: during(at(0), 0, 0.2) }); if (has) g.text(last + 1, pt((ang(i) + ang(i + 1)) / 2, (ro + ri) / 2), { size: 12, c: live ? 'ink' : 'soft', o: at(0) }); });
  const hand = (p, len, c, o) => g.arrow(C, pt(ang(p), len), { c, w: 3, o }); hand(W, 62, 'yellow', at(0)); hand(R, 50, 'green', at(2)); g.dot(C, { c: 'soft', r: 4, o: at(0) });
  const X = 256; words(g, 'written', X, 64, { c: 'yellow', o: at(0) }); g.text(w, [386, 64], { size: 18, bold: true, align: 'right', c: 'yellow', o: at(0) }); words(g, 'read', X, 94, { c: 'green', o: at(2) }); g.text(r, [386, 94], { size: 18, bold: true, align: 'right', c: 'green', o: at(2) }); g.line([[X, 110], [386, 110]], { c: 'soft', w: 1, o: at(3) }); words(g, 'waiting', X, 128, { c: 'blue', o: at(3) }); g.text(w - r, [386, 128], { size: 18, bold: true, align: 'right', c: 'blue', o: at(3) }); words(g, 'next cell', X, 158, { c: 'soft', o: at(3) }); g.text(w % N, [386, 158], { size: 18, bold: true, align: 'right', o: at(3) });
  words(g, `${w} = ${Math.floor(w / N)} x 16 + ${w % N}`, X, 184, { c: 'soft', size: 12, o: at(3) }); note(g, lost ? `${lost} record${lost > 1 ? 's' : ''} lost, unread` : `nothing lost, room for ${N - (w - r)} more`, 276, { c: lost ? 'red' : 'green', o: Math.max(at(4), end) });
});

lesson(7, 'Why a stride of 4,096 bytes ruins a cache', [
  'This cache has room for 512 lines of 64 bytes. But they’re split into 64 sets, and each address may use only one set.',
  'Read 32 lines that follow each other in memory. Each one goes to the next set, and they spread out nicely.',
  'Now read 32 lines that are 4,096 bytes apart, as when walking down a column of a matrix. Watch where they go.',
  'All 32 want the same set, and a set holds only 8. Every new line throws out an old one.',
  'The set is the line number modulo 64. A stride of 4,096 bytes is 64 lines: exactly one lap, back to where it began.',
  'Change the stride. Which strides are bad, and how small a change cures them?',
], [slide('s', 'stride, lines', 1, 130, 48), slide('n', 'lines read', 8, 64, 32)], (g, at, v) => {
  const end = at(5), n = end ? v.n : 32, bad = at(2) > 0, stride = end ? v.s : bad ? 64 : 1, run = end ? 1 : bad ? at(2) : at(1), seen = Math.round(n * run), load = Array(64).fill(0), X = (s) => 32 + (s % 16) * 21.2, Y = (s) => 44 + Math.floor(s / 16) * 46; range(seen).forEach((i) => { load[(i * stride) % 64]++; });
  words(g, '64 sets, 8 places in each', 32, 22, { c: 'soft', size: 12, o: at(0) });
  load.forEach((k, s) => { const o = during(at(0), s / 130, s / 130 + 0.4), full = k > 8; g.rect(X(s), Y(s), 18, 38, { c: full ? 'red' : 'soft', w: full ? 2 : 1, fill: 0.05, o }); range(Math.min(8, k)).forEach((i) => g.rect(X(s) + 2.5, Y(s) + 33 - i * 4.4, 13, 3.4, { c: full ? 'red' : 'blue', w: 0, fill: 0.95, o })); });
  if (!end && run > 0 && run < 1) { const s = (seen * stride) % 64; g.dot([X(s) + 9, Y(s) - 8], { c: 'yellow', r: 5 }); }
  const used = load.filter(Boolean).length, most = Math.max(...load), over = sum(load.map((k) => (k > 8 ? k : 0))); g.text(`${n} lines, ${stride * 64 >= 1000 ? T(stride * 64) : stride * 64} bytes apart`, [200, 238], { size: 14, o: at(1) }); note(g, over ? `${used} set${used > 1 ? 's' : ''} used, up to ${most} lines in a set of 8` : `${used} sets used, and they all fit`, 260, { c: over ? 'red' : 'green', o: end || (bad ? at(3) : during(at(1), 0.6, 1)) });
  g.text(`set = line mod 64, and ${stride} mod 64 = ${stride % 64}`, [200, 284], { size: 13, c: 'yellow', o: at(4) });
});

lesson(8, 'Finding one page through four tables', [
  'A program uses 48-bit addresses, but the bytes sit somewhere else in real memory. Something has to translate.',
  'One table with a row for every 4 KB page would have $2^{36}$ rows. That’s 512 GB for each program.',
  'So cut the page number into four pieces of nine bits. Each piece picks a row in a small table of 512.',
  ['The first piece picks a row in the top table. That row says where the next table is, and so on, four times.', 4.5],
  'The last row gives the real page. The 12 bits left over say how far into it to go, and need no translating.',
  'A program uses very little of its address space. Rows that lead nowhere need no table below them.',
  'Choose how much memory is used. The tables cost about 0.2% of it, instead of a fixed 512 GB.',
], [slide('m', 'memory used', 4, 13, 7, 1, (x) => (x < 10 ? `${2 ** x}M` : `${2 ** (x - 10)}G`))], (g, at, v) => {
  const end = at(6), P = [2, 5, 1, 4], names = ['level 4', 'level 3', 'level 2', 'level 1'], col = ['pink', 'blue', 'green', 'yellow'], cut = at(2), wPart = 72, X = (i) => 14 + i * (wPart + 4), A = (i) => mix(20 + i * 62, X(i), cut), fade = 1 - end;
  range(4).forEach((i) => box(g, A(i), 22, mix(62, wPart, cut), 28, cut > 0.5 ? '9 bits' : '', { c: cut > 0 ? col[i] : 'soft', o: at(0), w: mix(0, 1.5, cut), fill: 0.3 })); box(g, mix(268, X(4), cut), 22, mix(110, 72, cut), 28, '12 bits', { c: 'soft', o: at(0), fill: 0.12 }); if (cut < 0.5) g.text('page number, 36 bits', [144, 36], { size: 13, o: at(0) * (1 - 2 * cut) });
  const big = at(1) * (1 - during(cut, 0, 0.4)); g.rect(150, 74, 60, 190 * at(1), { c: 'red', w: 1.5, fill: 0.2, o: big }); range(18).forEach((i) => g.line([[150, 84 + i * 10.4], [210, 84 + i * 10.4]], { c: 'red', w: 0.7, o: during(big, i / 24, i / 24 + 0.3) })); g.text('512 GB', [250, 170], { size: 16, bold: true, c: 'red', o: big });
  const step = at(3) * 4, Ty = 92, rh = 14; range(4).forEach((i) => { const o = during(cut, i / 6, i / 6 + 0.5) * fade, y0 = Ty, hit = P[i], lit = step >= i + 0.6; g.text(names[i], [X(i) + 28, Ty + 126], { size: 12, c: col[i], o }); range(8).forEach((r) => g.rect(X(i), y0 + r * rh, 56, rh - 1.5, { c: col[i], w: 0, fill: r === hit && lit ? 0.95 : 0.16, o: o * (at(5) > 0 && r !== hit ? 1 - 0.6 * at(5) : 1) })); const y = y0 + hit * rh + rh / 2, k = clamp(step - i); g.arrow([X(i) + 28, 52], mix([X(i) + 28, 52], [X(i) + 28, y - 7], during(k, 0, 0.6)), { c: col[i], w: 1.5, dash: false, o: o * at(3) * 0.8 }); g.arrow([X(i) + 57, y], mix([X(i) + 57, y], [X(i + 1) - 1, i < 3 ? Ty + 4 : Ty + 30], during(k, 0.6, 1)), { c: 'ink', w: 2, o: o * at(3) }); });
  const o4 = at(4) * fade; g.rect(X(4), Ty, 70, 112, { c: 'ink', w: 1.5, fill: 0.08, o: during(at(3), 0.9, 1) * fade }); g.text('real page', [X(4) + 35, Ty + 126], { size: 12, o: during(at(3), 0.9, 1) * fade }); g.arrow([X(4) + 35, 52], mix([X(4) + 35, 52], [X(4) + 35, 160], at(4)), { c: 'yellow', w: 2, o: o4 }); g.rect(X(4) + 2, 162, 66, 8, { c: 'yellow', w: 0, fill: 0.95, o: during(at(4), 0.7, 1) * fade });
  const z = at(5) * fade; range(3).forEach((i) => [6, 7].forEach((r) => { g.text('empty', [X(i) + 28, Ty + r * rh + rh / 2 - 0.5], { size: 11, c: 'soft', o: z }); })); g.text('an empty row needs no table below it', [200, 252], { size: 14, c: 'green', o: z });
  if (end > 0) { const mb = 2 ** v.m, n = [1, 1, Math.max(1, Math.ceil(mb / 1024)), Math.max(1, Math.ceil(mb / 2))], all = sum(n); names.forEach((s, i) => { const y = 84 + i * 36, w = 3 + (Math.log2(n[i]) / 12) * 200; g.text(s, [70, y + 10], { size: 13, c: col[i], align: 'right', o: end }); g.rect(82, y, w * end, 20, { c: col[i], w: 0, fill: 0.75, o: end }); g.text(`${T(n[i])} table${n[i] > 1 ? 's' : ''}`, [90 + w, y + 10], { size: 13, align: 'left', o: end }); }); note(g, `${T(all * 4)} KB of tables for ${mb >= 1024 ? `${(mb / 1024).toFixed(1).replace('.0', '')} GB` : `${Math.round(mb)} MB`}`, 250, { o: end }); g.text(`${((all * 400) / (mb * 1024)).toFixed(2)}% extra`, [200, 274], { size: 14, c: 'green', o: end }); }
});

lesson(9, 'Why holding a lock a little longer hurts everyone', [
  'Five threads need the same lock. One arrives every 2 ms, and only one can hold it at a time.',
  'Each holds it for 2 ms, so the lock is free just as the next thread comes. Nobody waits.',
  'Now each makes a call to another process while it holds the lock, and keeps it for 5 ms. The waits build a staircase.',
  'Each thread waits 3 ms longer than the one before. That’s 30 ms of waiting, from 3 ms of extra holding.',
  'The last thread waited longest and did nothing wrong. To find the cause, look at who was holding the lock.',
  'So make the call after letting go. It takes just as long, but the calls overlap and the queue disappears.',
  'Change the holding time and the number of threads. Where exactly does the queue begin?',
], [slide('h', 'held for, ms', 1, 8, 3, 0.5), slide('n', 'threads', 2, 8, 6)], (g, at, v) => {
  const end = at(6), n = end ? v.n : 5, hold = end ? v.h : mix(2 + 3 * at(2), 2, at(5)), call = end ? 0 : 3 * at(5), k = end ? Math.min(8, 340 / (2 * n + 8 * n * 0.72)) : 11.8, X = (t) => 44 + t * k, dy = n > 6 ? 24 : 32, t = n > 6 ? 16 : 20; let free = 0; const S = range(n, (i) => { const a = i * 2, s = Math.max(a, free); free = s + hold; return { a, s, e: free }; }), wait = S.map((x) => x.s - x.a), all = sum(wait);
  S.forEach(({ a, s, e }, i) => { const y = 30 + i * dy, o = during(at(0), i / 13, i / 13 + 0.4), run = end ? 1 : at(1); g.text(i + 1, [22, y + t / 2], { size: 13, c: 'soft', o }); g.dot([X(a), y + t / 2], { c: 'ink', r: 3.5, o }); if (s > a + 0.02) g.rect(X(a), y + t * 0.25, (s - a) * k, t * 0.5, { c: 'red', w: 0, fill: 0.6, o: run }); g.rect(X(s), y, hold * k * run, t, { c: 'green', w: 0, fill: 0.85, o: run }); if (call > 0) g.rect(X(e) + 1, y, call * k, t, { c: 'pink', w: 1.2, fill: 0.2, o: at(5) }); if (at(3) > 0 && !end && at(5) < 0.5 && i) g.text(`${Math.round(wait[i])} ms`, [X((a + s) / 2), y - 6], { size: 12, c: 'red', o: at(3) * (1 - during(at(4), 0, 0.4)) }); });
  g.line([[44, 204], [388, 204]], { c: 'soft', w: 1.5, o: at(0) * (end ? 0 : 1) }); g.text('time', [386, 216], { c: 'soft', size: 12, align: 'right', o: at(0) * (1 - end) });
  if (at(4) > 0 && at(5) < 1 && !end) { const o = at(4) * (1 - at(5)), y = 30 + 4 * dy + t / 2; g.line([[X(8.6), y], [X(8.6), 40]], { c: 'yellow', w: 2.5, dash: true, o, upto: at(4) }); g.text('who held it then?', [X(9), 24], { size: 12, c: 'yellow', align: 'left', o }); g.rect(X(5), 30 + dy, 5 * k, t, { c: 'yellow', w: 2.5, fill: 0, o: o * during(at(4), 0.6, 1) }); }
  const ly = 240; [['waiting', 'red', 54], ['holding', 'green', 150], ['calling', 'pink', 246]].forEach(([s, c, x], i) => { const o = [Math.max(at(2), end), at(1), at(5) * (1 - end)][i]; g.rect(x, ly - 6, 12, 12, { c, w: 0, fill: 0.8, o }); words(g, s, x + 18, ly, { c: 'soft', size: 12, o }); });
  note(g, all > 0.5 ? `${Math.round(all * 10) / 10} ms spent waiting in all` : 'nobody waits', 270, { c: all > 0.5 ? 'red' : 'green', o: end || (at(5) > 0 ? 1 : at(2) > 0 ? at(3) : at(1)) });
});

const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1], before = (i) => sum(BITS.slice(0, i));
lesson(10, 'Finding a row in a packed column', [
  'A column has 24 rows, but only some of them hold a value. The rest are missing.',
  ['Keeping room for the missing ones is wasteful. So pack the values together, and keep one bit per row to say who has one.', 4],
  'Now where is the value of row 18? Its place in the packed list is the number of ones before it.',
  'Counting from the start is slow if there are millions of rows. So write down the count at the start of every block.',
  'Then a lookup is one stored number, plus the ones in part of a single block. The length of the column doesn’t matter.',
  'Pick any row. What does the same count tell you when the row is empty?',
], [slide('r', 'row', 0, 23, 13)], (g, at, v) => {
  const end = at(5), row = end ? v.r : 18, w = 14.6, X = (i) => 20 + i * w + Math.floor(i / 8) * 5, ones = BITS.map((b, i) => (b ? i : -1)).filter((i) => i >= 0), rank = before(row), B = Math.floor(row / 8), look = Math.max(at(2), end), Yb = 88, Yv = 190;
  BITS.forEach((b, i) => { const o = during(at(0), i / 40, i / 40 + 0.4), hit = look && i === row; g.rect(X(i), Yb, w - 2, 26, { c: hit ? 'yellow' : b ? 'blue' : 'soft', w: hit ? 2.5 : 1, fill: b ? 0.55 : 0.05, o }); g.text(at(1) > 0.3 ? b : b ? '' : '', [X(i) + w / 2 - 1, Yb + 13], { size: 12, c: b ? 'ink' : 'soft', o: during(at(1), 0.3, 0.7) }); });
  words(g, at(1) > 0 ? 'one bit for each row' : 'the rows', 20, 62, { c: 'soft', size: 12, o: at(0) * (1 - during(at(3), 0, 0.3)) }); words(g, 'the packed values', 20, 232, { c: 'soft', size: 12, o: at(1) });
  ones.forEach((i, k) => { const p = during(at(1), (k / 13) * 0.5, (k / 13) * 0.5 + 0.5), x = mix(X(i), 20 + k * 20, p), y = mix(Yb, Yv, p), hit = look && i === row; g.line([[X(i) + 6, Yb + 28], [20 + k * 20 + 9, Yv - 2]], { c: hit ? 'yellow' : 'soft', w: hit ? 2.5 : 1, o: during(at(1), 0.8, 1) * (look ? (hit ? 1 : k < rank ? 0.45 : 0.15) : 0.4) }); if (p > 0) box(g, x, y, mix(w - 2, 18, p), 26, k, { c: hit ? 'yellow' : look && k < rank ? 'green' : 'blue', fill: hit ? 0.8 : 0.4, o: during(p, 0, 0.3), size: 12 }); });
  if (look) { const quick = at(4), from = quick > 0 || end ? B * 8 : 0; g.rect(X(0) - 1, Yb - 6, Math.max(0, (X(row) - X(0)) * look), 4, { c: 'green', w: 0, fill: 0.9, o: look * (1 - Math.max(quick, end)) }); if (row > from) g.rect(X(from) - 1, Yb - 6, X(row) - X(from), 4, { c: 'green', w: 0, fill: 0.9, o: Math.max(quick, end) }); const far = row > 20; g.text(`row ${row}`, far ? [clamp(X(row) + 6, 30, 370), Yb - 20] : [X(row) + 10, Yb + 38], { size: 12, c: 'yellow', bold: true, align: far ? 'center' : 'left', o: look }); }
  range(3).forEach((b) => { const o = Math.max(at(3), end), on = (at(4) > 0 || end) && b === B; box(g, X(b * 8), 48, 30, 24, before(b * 8), { c: on ? 'yellow' : 'pink', fill: on ? 0.7 : 0.25, size: 14, o }); }); words(g, 'ones before each block', 20, 30, { c: 'pink', size: 12, o: at(3) });
  const inside = rank - before(B * 8); note(g, end || at(4) > 0 ? `${before(B * 8)} + ${inside} = ${rank}` : `${rank} ones before it: place ${rank}`, 262, { c: 'green', o: at(4) > 0 ? 1 : at(2) }); g.text(BITS[row] ? `the value of row ${row} is at place ${rank}` : `row ${row} is empty: ${rank} values come before it`, [200, 285], { size: 13, c: 'soft', o: end });
});

const EV = [[0, 'A'], [2, 'B'], [6], [8, 'C'], [10, 'D'], [14], [18], [21], [24, 'E'], [29]], slices = (lost, now = 99) => { const st = [], out = []; EV.forEach(([t, name], i) => { if (t > now || i === lost) return; if (name) { const s = { name, t, d: st.length, end: null }; st.push(s); out.push(s); } else if (st.length) st.pop().end = t; }); return out; };
lesson(11, 'Turning begins and ends into nested boxes', [
  'A trace of one thread holds only marks in time. A begin carries a name. An end carries nothing at all.',
  'Keep a stack. A begin opens a box one level deeper than whatever is already open.',
  'An end closes the innermost box that’s open. It must be that one, because calls return in reverse order.',
  ['Carry on to the end, and the marks have become nested slices.', 4.5],
  'But the ends don’t say what they close. Lose just one, and a later end closes the wrong box. The mistake spreads to the right.',
  'Choose which mark is lost. Which does more harm, losing a begin or losing an end?',
], [slide('x', 'lost mark', 0, 10, 4, 1, (x) => (x ? String(x) : 'none')), slide('t', 'time', 0, 32, 32, 0.5)], (g, at, v) => {
  const end = at(5), lost = end ? v.x - 1 : at(4) > 0.4 ? 5 : -1, now = end ? v.t * end : 5 * at(1) + 1.6 * at(2) + 25.4 * at(3), X = (t) => 28 + t * 10.8, col = { A: 'blue', B: 'green', C: 'pink', D: 'yellow', E: 'blue' }, real = slices(-1), S = slices(lost, now), Y = (d) => 128 + d * 34;
  g.line([[X(0), 72], [X(32), 72]], { c: 'soft', w: 1.5, o: at(0) }); EV.forEach(([t, name], i) => { const o = during(at(0), i / 14, i / 14 + 0.4) * (i === lost ? 0.25 : 1), x = X(t); g.poly(name ? [[x, 66], [x, 50], [x + 12, 58]] : [[x, 66], [x, 50], [x - 12, 58]], { c: name ? col[name] : 'soft', w: 1, fill: 0.8, o }); if (name) g.text(name, [x + 4, 38], { size: 13, bold: true, c: col[name], o }); g.text(i + 1, [x, 84], { size: 11, c: 'soft', o: i === lost ? 1 : o }); if (i === lost) { g.line([[x - 9, 48], [x + 9, 68]], { c: 'red', w: 3 }); g.line([[x - 9, 68], [x + 9, 48]], { c: 'red', w: 3 }); } });
  words(g, 'begin points right, end points left', 28, 14, { c: 'soft', size: 12, o: at(0) });
  if (now > 0) S.forEach((s) => { const b = s.end ?? now, was = real.find((r) => r.name === s.name), wrong = lost >= 0 && now > 31 && (s.d !== was.d || s.end !== was.end); g.rect(X(s.t), Y(s.d), Math.max(1, (b - s.t) * 10.8), 28, { c: wrong ? 'red' : col[s.name], w: s.end === null ? 1 : 2, dash: s.end === null, fill: s.end === null ? 0.2 : 0.5 }); if ((b - s.t) * 10.8 > 14) g.text(s.name, [X(s.t) + 9, Y(s.d) + 14], { size: 13, bold: true, c: 'ink' }); });
  if (now > 0 && now < 31.9) g.line([[X(now), 46], [X(now), 258]], { c: 'ink', w: 1.5, dash: true, o: 0.8 }); const open = S.filter((s) => s.end === null).map((s) => s.name); words(g, open.length ? `open: ${open.join(' ')}` : 'nothing open', 28, 276, { size: 14, o: at(1) }); const bad = S.filter((s) => { const w = real.find((r) => r.name === s.name); return s.d !== w.d || s.end !== w.end; }).length + (lost >= 0 && EV[lost][1] ? 1 : 0); g.text(`${bad} of 5 slices wrong`, [386, 276], { size: 14, bold: true, align: 'right', c: bad ? 'red' : 'green', o: now > 31 ? Math.max(at(4), end) : 0 });
});

const frames = (D, buffers, P = 16) => { const out = []; D.forEach((d, i) => { const start = i ? (buffers === 2 ? out[i - 1].swap : Math.max(out[i - 1].done, i > 1 ? out[i - 2].swap : 0)) : 0, done = start + d, swap = Math.max(Math.ceil(done / P - 1e-9) * P, i ? out[i - 1].swap + P : 0); out.push({ start, done, swap }); }); return out; };
lesson(12, 'Why 20 milliseconds can cost 32', [
  'A screen changes its picture every 16 ms, on a beat that never waits for anyone.',
  'An app draws each frame in 10 ms. It’s ready before the next beat, so every beat shows something new.',
  'Now the third frame takes 20 ms. It misses its beat by just 4, and has to wait for the next one.',
  'Meanwhile the screen shows the old frame again. That repeat is what the eye sees as a stutter.',
  'If every frame takes 20, they all miss. The app sits idle for 12 ms in every 32, and the rate halves to 31 a second.',
  'A third buffer lets the app start the next frame while the last one waits. Now only one beat in five repeats a frame.',
  'Change the drawing time. With two buffers the rate falls off a cliff. Where are the cliffs?',
], [slide('d', 'drawing, ms', 4, 40, 13), slide('b', 'buffers', 2, 3, 2)], (g, at, v) => {
  const end = at(6), all = at(4), d = end ? mix(20, v.d, end) : 20, three = end ? v.b - 2 : at(5), span = 128, k = 360 / span, X = (t) => 20 + t * k, col = ['blue', 'pink', 'green'], vis = end ? 1 : at(1), D = end ? Array(36).fill(d) : [10, 10, mix(10, 20, at(2)), 10, 10, 10, 10, 10].map((x) => mix(x, 20, all)), two = frames(D, 2), more = frames(D, 3), F = two.map((f, i) => ({ start: mix(f.start, more[i].start, three), done: mix(f.done, more[i].done, three), swap: (three > 0.5 ? more : two)[i].swap }));
  range(9).forEach((i) => { const o = during(at(0), i / 12, i / 12 + 0.3), x = X(i * 16); g.line([[x, 62], [x, 130]], { c: 'soft', w: 1.5, dash: true, o }); g.line([[x, 152], [x, 198]], { c: 'soft', w: 1.5, dash: true, o }); if (i % 2 === 0) g.text(i * 16, [clamp(x, 20, 374), 28], { c: 'soft', size: 12, o }); }); words(g, 'time, ms', 20, 12, { c: 'soft', size: 12, o: at(0) });
  words(g, 'app draws', 20, 52, { c: 'soft', size: 12, o: at(1) }); words(g, 'screen shows', 20, 141, { c: 'soft', size: 12, o: at(1) });
  F.forEach(({ start, done, swap }, i) => { if (start >= span) return; const c = col[i % 3], o = end ? 1 : during(vis, i / 10, i / 10 + 0.3), y = 64 + (i % 2) * 24 * three, stop = Math.min(done, span); g.rect(X(start), y, (stop - start) * k, 22, { c, o, fill: 0.6, w: 1 }); if ((stop - start) * k > 16) g.text(i + 1, [X((start + stop) / 2), y + 11], { size: 12, o }); if (swap > done + 0.5 && done < span) g.line([[X(done), y + 11], [X(Math.min(swap, span)), y + 11]], { c, w: 1.5, dash: true, o }); range(Math.round(((F[i + 1]?.swap ?? swap + 16) - swap) / 16)).forEach((j) => { if (swap + j * 16 >= span) return; box(g, X(swap + j * 16) + 1, 156, 43, 30, i + 1, { c: j ? 'red' : c, o, fill: j ? 0.35 : 0.6, w: j ? 2.5 * Math.max(at(3), all, end) : 0, size: 14, bold: true }); }); });
  const buffers = three > 0.5 ? 3 : 2, long = frames(Array(300).fill(Math.round(d)), buffers), fps = 1000 / ((long[290].swap - long[50].swap) / 240), o = Math.max(all, end); if (all === 0) g.text('frame 2 again', [X(56), 212], { size: 13, c: 'red', o: at(3) }); note(g, `${fps.toFixed(0)} new frames a second`, 244, { size: 17, c: fps > 45 ? 'green' : 'red', o }); g.text(`${buffers} buffers, ${Math.round(d)} ms a frame`, [200, 270], { size: 13, c: 'soft', o });
});

lesson(13, 'Why jumping about in a video is slow', [
  'Here are 24 frames of a recording. Stored as whole pictures, each takes 60 KB.',
  'But most of a frame is the same as the one before. So store one whole picture, and then only what changes.',
  'The file is far smaller. But now frame 17 is only a list of changes. Changes to what?',
  ['To show it, go back to the last whole picture, and apply every change since. That’s 18 frames of work to see one.', 4],
  'So put in a whole picture every 8 frames. It costs a little space, and no frame is ever far from a starting point.',
  'Choose how often a whole picture comes, and which frame you want. What would suit a trace that people jump around in?',
], [slide('k', 'whole picture every', 1, 24, 6), slide('f', 'frame wanted', 0, 23, 16)], (g, at, v) => {
  const end = at(5), G = end ? v.k : 24, two = end ? 0 : at(4), want = end ? v.f : 17, shrink = end ? 1 : at(1), X = (i) => 20 + i * 15, base = 190, size = range(24, (i) => { const key = i % G === 0, k8 = i % 8 === 0; return key ? 60 : mix(60, mix(5, k8 ? 60 : 5, two), end ? 1 : during(shrink, i / 40, i / 40 + 0.4)); }), start = end ? Math.floor(want / G) * G : two > 0.5 ? 16 : 0, sweep = end ? 1 : two > 0 ? during(two, 0.6, 1) : at(3), work = want - start + 1;
  range(24).forEach((i) => { const whole = size[i] > 40, used = (at(3) > 0 || end) && i >= start && i <= start + (want - start) * sweep, o = during(at(0), i / 40, i / 40 + 0.4); g.rect(X(i), base - size[i] * 2, 12, size[i] * 2, { c: used ? 'yellow' : whole ? 'blue' : 'pink', w: 0, fill: used ? 0.95 : 0.75, o }); });
  g.line([[16, base + 1], [384, base + 1]], { c: 'soft', w: 1.5, o: at(0) }); [0, 8, 16, 23].forEach((i) => g.text(i, [X(i) + 6, base + 13], { c: 'soft', size: 12, o: at(0) * (Math.abs(i - want) > 1 || at(2) === 0 ? 1 : 0) }));
  const o = Math.max(at(2), end); g.arrow([X(want) + 6, base + 34], [X(want) + 6, base + 20], { c: 'yellow', w: 2.5, o }); g.text(`frame ${want}`, [clamp(X(want) + 6, 40, 360), base + 44], { size: 13, c: 'yellow', bold: true, o });
  words(g, 'whole picture', 36, 26, { c: 'blue', size: 12, o: at(1) }); g.rect(20, 20, 11, 11, { c: 'blue', w: 0, fill: 0.8, o: at(1) }); words(g, 'only the changes', 150, 26, { c: 'pink', size: 12, o: at(1) }); g.rect(134, 20, 11, 11, { c: 'pink', w: 0, fill: 0.8, o: at(1) });
  g.text(`file: ${T(sum(size))} KB`, [110, 270], { size: 16, bold: true, c: 'blue', o: at(0) }); g.text(`frames to decode: ${work}`, [285, 270], { size: 16, bold: true, c: 'yellow', o: end || (two > 0 ? 1 : at(3)) });
});

lesson(14, 'How importance flows from one process to another', [
  'When memory runs out, Android ends the process with the highest score. Zero is safest: that’s the app you’re looking at.',
  'The app uses a music service in another process. If that service were ended, the app would break. So it’s given the app’s score.',
  'The music service uses a store in its turn. The same reasoning applies again, so the zero is passed on.',
  'A widget also uses the store, with a score of 200. The store simply takes the best score that reaches it.',
  'Now the app lets go of the music service. The zero no longer reaches it, and the scores fall back at once.',
  'Change the app’s own score, and turn its binding on and off. When does the widget decide the store’s fate?',
], [slide('a', 'the app’s own score', 0, 900, 100, 50), slide('b', 'app uses music', 0, 1, 1, 1, yes)], (g, at, v) => {
  const end = at(5), app = end ? Math.round(mix(0, v.a, end) / 50) * 50 : 0, bind = end ? v.b : at(4) > 0.5 ? 0 : 1, own = { App: app, Music: 900, Store: 900, Widget: 200, Mail: 900 }, P = { App: [66, 70], Music: [200, 70], Store: [334, 130], Widget: [200, 200], Mail: [66, 200] };
  const music = bind && (at(1) > 0.6 || end) ? Math.min(900, app) : 900, viaMusic = at(2) > 0.6 || end ? music : 900, store = Math.min(900, viaMusic, at(3) > 0.6 || end ? 200 : 900), score = { ...own, Music: music, Store: store }, colour = (s) => (s < 100 ? 'green' : s < 500 ? 'yellow' : 'red');
  const link = (a, b, o, live, k) => { const [p, q] = [P[a], P[b]], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], from = [p[0] + u[0] * 40, p[1] + u[1] * 30], to = [q[0] - u[0] * 42, q[1] - u[1] * 32]; g.arrow(from, to, { c: live ? colour(score[a]) : 'soft', w: live ? 3 : 2, dash: !live, o, upto: during(k, 0, 0.5) }); if (k > 0.5 && k < 1) g.dot(mix(from, to, during(k, 0.4, 0.8)), { c: 'ink', r: 6, o }); };
  link('App', 'Music', at(1) * (end ? 1 : 1) * (bind ? 1 : 0.35), bind, at(1)); link('Music', 'Store', at(2), true, at(2)); link('Widget', 'Store', at(3), true, at(3)); if (!bind) g.text('let go', [133, 54], { size: 12, c: 'soft', o: Math.max(during(at(4), 0.5, 1), end) });
  Object.entries(P).forEach(([name, [x, y]], i) => { const s = score[name], o = during(at(0), i / 8, i / 8 + 0.5), by = !end && name === 'Mail' ? 1 : 1; box(g, x - 38, y - 26, 76, 52, '', { c: colour(s), fill: 0.22, o: o * by }); g.text(name, [x, y - 11], { size: 13, o }); g.text(s, [x, y + 10], { size: 18, bold: true, c: colour(s), o }); });
  const worst = Object.entries(score).filter(([, s]) => s === Math.max(...Object.values(score))).map(([n]) => n); g.text(`first to be ended: ${worst.join(' or ')}`, [200, 258], { size: 14, c: 'red', o: at(0) }); g.text(`the store’s score comes from ${store === 200 && viaMusic >= 200 && viaMusic !== 200 ? 'the widget' : viaMusic < 200 ? 'the app, through music' : 'both alike'}`, [200, 283], { size: 13, c: 'soft', o: end });
});

const STORED = [[1.5, 1.1], [3.4, 1.2], [-0.6, 1.5]], VC = ['blue', 'pink', 'green'], dot2 = (a, b) => a[0] * b[0] + a[1] * b[1], len2 = (a) => Math.hypot(a[0], a[1]);
lesson(15, 'Which stored vector is the closest?', [
  'A search compares a query with stored vectors, and wants the closest. But closest can mean three things.',
  'By distance, take the arrow whose tip is nearest. Here that’s A.',
  'By dot product, take the one that reaches furthest along the query. The long arrow B wins, even though it leans away.',
  'By cosine, only the angle counts and length is ignored. A is the best aligned.',
  'Now scale every arrow to length 1. Being near, reaching far and leaning close become the same thing, and all three agree.',
  'Drag the query. Find a spot where the three measures pick different arrows, then set the lengths to 1.',
], [slide('u', 'all of length 1', 0, 1, 0, 1, yes)], (g, at, v) => {
  const end = at(5), unit = end ? mix(1, v.u, end) : at(4),sc = (p) => { const n = len2(p) || 1; return [mix(p[0], (p[0] / n) * 1.9, unit), mix(p[1], (p[1] / n) * 1.9, unit)]; }, q = sc(end ? v.q : [1.45, 1.75]), S = STORED.map(sc), O = [0, 0], ql = len2(q) || 1;
  g.view([-2.35, 4.45, -1.35, 3.75]); g.circle(O, 1.9, { from: -14, to: 194, c: 'soft', w: 1, dash: true, o: unit * 0.8 }); const near = S.map((s) => Math.hypot(s[0] - q[0], s[1] - q[1])), reach = S.map((s) => dot2(s, q)), cos = S.map((s) => dot2(s, q) / (len2(s) * ql)), best = (l, f) => l.indexOf(f(...l)), D = best(near, Math.min), P = best(reach, Math.max), C = best(cos, Math.max);
  const o1 = at(1) * (1 - at(2)), o2 = at(2) * (1 - at(3)), o3 = at(3) * (1 - at(4)); S.forEach((s, i) => { g.line([q, s], { c: i === D ? 'yellow' : 'soft', w: i === D ? 3 : 1.5, dash: i !== D, o: o1, upto: at(1) }); const t = reach[i] / (ql * ql), foot = [q[0] * t, q[1] * t]; g.line([s, foot], { c: VC[i], w: 1.5, dash: true, o: o2 }); g.dot(foot, { c: VC[i], r: i === P ? 6 : 4, o: o2 }); });
  if (o2 > 0) { const t = 1.45; g.line([[-q[0] * 0.3, -q[1] * 0.3], [q[0] * t, q[1] * t]], { c: 'soft', w: 1, dash: true, o: o2 }); } if (o3 > 0) S.forEach((s, i) => { const a = (Math.atan2(q[1], q[0]) * 180) / Math.PI, b = (Math.atan2(s[1], s[0]) * 180) / Math.PI; g.circle(O, 0.55 + i * 0.22, { from: Math.min(a, b), to: Math.max(a, b), c: VC[i], w: i === C ? 4 : 2, o: o3 }); });
  S.forEach((s, i) => { g.arrow(O, s, { c: VC[i], w: 3, upto: during(at(0), 0.3 + i / 8, 0.7 + i / 8), o: at(0) }); g.text('ABC'[i], s, { size: 15, bold: true, c: VC[i], dx: i === 2 ? -10 : 13, dy: i === 1 ? 2 : -8, o: during(at(0), 0.7, 1) }); }); g.arrow(O, q, { c: 'ink', w: 3.5, upto: during(at(0), 0, 0.5) }); g.text('query', q, { size: 13, dy: -14, dx: -20, o: at(0) });
  g.view([0, 400, 300, 0], true); [['distance', D, at(1)], ['dot product', P, at(2)], ['cosine', C, at(3)]].forEach(([s, k, o], i) => { const x = 74 + i * 126; g.text(s, [x, 262], { size: 12, c: 'soft', o }); g.text('ABC'[k], [x, 281], { size: 18, bold: true, c: VC[k], o }); }); const agree = D === P && P === C; if (Math.max(at(4), end)) g.text(agree ? 'all three agree' : 'they disagree', [386, 16], { size: 13, bold: true, align: 'right', c: agree ? 'green' : 'red', o: Math.max(at(4), end) });
}, { view: [-2.35, 4.45, -1.35, 3.75], state: { q: [1.45, 1.75] }, drag: [{ at: (v) => { const n = len2(v.q) || 1; return v.u ? [(v.q[0] / n) * 1.9, (v.q[1] / n) * 1.9] : v.q; }, set: (v, [x, y]) => { v.q = [clamp(x, -2.1, 4.2), clamp(y, -0.4, 3.3)]; if (len2(v.q) < 0.2) v.q = [0.2, 0.2]; } }] });

const TOK = ['the', 'render', 'thread', 'was', 'late'], VAL = [10, 60, 90, 20, 40], SCORE = [[1, 0, 0, 0, 0], [0.4, 1.2, 0, 0, 0], [0.2, 2, 1, 0, 0], [0.3, 0.6, 1.8, 0.7, 0], [0.1, 1.4, 2.3, 0.8, 0.9]];
const soft = (s, temp) => { const m = Math.max(...s), e = s.map((x) => Math.exp((x - m) / temp)), z = sum(e); return e.map((x) => x / z); };
lesson(16, 'What attention averages', [
  'Each word of a sequence carries a value. Here a value is one number, drawn as a bar.',
  'The last word, late, wants to gather what it needs from the others. It gives each word a score.',
  'Raise $e$ to each score, then divide by the total. The scores become weights that add up to 1.',
  'Now mix the values in those proportions. The result is a weighted average, mostly of thread and render.',
  'A model that predicts the next word mustn’t look ahead. So an earlier word can weigh only itself and what came before.',
  'Change the word that’s looking, and the temperature that divides the scores. When does it become a plain average?',
], [slide('i', 'word looking', 1, 5, 4), slide('t', 'temperature', 0.2, 6, 0.5, 0.1)], (g, at, v) => {
  const end = at(5), who = end ? v.i - 1 : at(4) > 0.5 ? 2 : 4, temp = end ? mix(1, v.t, end) : 1, W = soft(SCORE[who].slice(0, who + 1), temp), X = (i) => 48 + i * 76, base = 262, out = sum(W.map((w, i) => w * VAL[i])), look = end || (at(4) > 0 ? Math.abs(2 * at(4) - 1) : 1), top = 58, oy = 30;
  TOK.forEach((s, i) => { const o = during(at(0), i / 8, i / 8 + 0.5), hid = i > who && at(1) > 0; box(g, X(i) - 33, 160, 66, 26, s, { c: i === who && at(1) > 0 ? 'yellow' : 'blue', o: o * (hid ? 0.3 : 1), size: 13, fill: i === who && at(1) > 0 ? 0.5 : 0.2 }); g.rect(X(i) - 12, base - VAL[i] * 0.55, 24, VAL[i] * 0.55, { c: 'green', w: 0, fill: 0.75, o: o * (hid ? 0.25 : 1) }); g.text(VAL[i], [X(i), base + 11], { size: 12, c: 'green', o: o * (hid ? 0.3 : 1) }); });
  const from = [X(who), top + 12]; W.forEach((w, i) => { const s = SCORE[who][i], share = end ? 1 : at(2), wide = mix(2, 1 + w * 15, share), o = at(1) * look; g.line([from, [X(i), 158]], { c: 'yellow', w: wide, o: o * mix(0.6, 0.35 + 0.65 * Math.min(1, w * 2), share), upto: end || (at(4) > 0 ? 1 : at(1)) }); g.text(share > 0.5 ? pct(w) : s.toFixed(1), [X(i), 199], { size: 13, bold: true, c: 'yellow', o: o * (at(2) > 0 && at(2) < 1 ? Math.abs(2 * at(2) - 1) : 1) }); });
  if (at(3) > 0 && at(3) < 1) W.forEach((w, i) => { const p = during(at(3), 0.1, 0.75); g.dot(mix([X(i), 158], from, p), { c: 'green', r: 3 + w * 12, o: 1 - during(at(3), 0.75, 0.9) }); });
  box(g, from[0] - 33, oy, 66, 34, '', { c: 'yellow', o: at(1) * look, fill: 0.3 }); g.text(out.toFixed(0), [from[0], oy + 17], { size: 18, bold: true, o: Math.max(during(at(3), 0.7, 1), end) * look }); const left = who > 2; g.text(at(3) > 0 || end ? 'the mix of values' : TOK[who], [from[0] + (left ? -42 : 42), oy + 17], { size: 12, c: 'soft', align: left ? 'right' : 'left', o: at(1) * look });
  if (who < 4 && at(4) > 0) g.text('hidden', [X((who + 5) / 2), 144], { size: 12, c: 'soft', o: during(at(4), 0.6, 1) }); if (end) g.text(`plain average: ${(sum(VAL.slice(0, who + 1)) / (who + 1)).toFixed(0)}`, [200, 14], { size: 13, c: 'soft', o: end });
});

lesson(17, 'Which step is worth speeding up?', [
  'A page needs four steps. Parse can’t start until load is done, and draw needs both parse and fetch.',
  'Start every step as early as it can go. The page is ready after 75 ms.',
  'One chain has no gaps: load, parse, draw. That’s the critical path, and it sets the total.',
  'Fetch finishes 15 ms before anyone needs it. Make fetch faster, and the total doesn’t move at all.',
  'Make parse 10 ms faster instead, and the page is ready 10 ms sooner.',
  'But keep going, and at some point fetch becomes the last to finish. After that, parse doesn’t matter either.',
  'Change both. The path that matters is drawn in yellow. When do both paths matter at once?',
], [slide('b', 'parse, ms', 0, 45, 30), slide('c', 'fetch, ms', 0, 70, 45)], (g, at, v) => {
  const end = at(6), A = 20, B = end ? mix(5, v.b, end) : 30 - 10 * at(4) - 15 * at(5), C = end ? mix(35, v.c, end) : 35 - 20 * Math.sin(Math.PI * Math.min(1, at(3)) * 0.5) * (1 - at(4)), D = 25, up = A + B, start = Math.max(up, C), total = start + D, k = 3.15, X = (t) => 76 + t * k, viaB = up >= C - 0.01, viaC = C >= up - 0.01, hot = at(2) > 0 ? 1 : 0;
  const rows = [['load', 0, A, 0, viaB], ['parse', A, B, 1, viaB], ['fetch', 0, C, 2, viaC], ['draw', start, D, 3, true]], go = at(1), Y = (i) => 34 + i * 46; rows.forEach(([s, a, d, i, on], j) => { const o = during(at(0), i / 6, i / 6 + 0.5), x = mix(76, X(a), go), c = hot && on ? 'yellow' : 'blue'; g.text(s, [64, Y(i) + 14], { size: 13, align: 'right', c: hot && on ? 'yellow' : 'ink', o }); g.rect(x, Y(i), Math.max(1, d * k), 28, { c, w: hot && on ? 2 : 1, fill: hot && on ? 0.6 : 0.35, o }); if (d * k > 40) g.text(`${Math.round(d)} ms`, [x + (d * k) / 2, Y(i) + 14], { size: 12, o }); });
  const arrow = (a, b, c) => g.arrow(a, b, { c, w: 2, o: at(1) }); arrow([X(A), Y(0) + 28], [X(A) + 3, Y(1) - 1], hot && viaB ? 'yellow' : 'soft'); arrow([X(up), Y(1) + 28], [X(start) + 3, Y(3) - 1], hot && viaB ? 'yellow' : 'soft'); arrow([X(C), Y(2) + 28], [X(start) + 3, Y(3) - 1], hot && viaC ? 'yellow' : 'soft');
  if (at(0) > 0 && go < 1) { const o = at(0) * (1 - go); g.text('needs load', [76 + 30 * k + 8, Y(1) + 14], { size: 12, align: 'left', c: 'soft', o }); g.text('needs parse and fetch', [76 + 25 * k + 8, Y(3) + 14], { size: 12, align: 'left', c: 'soft', o }); }
  const slack = Math.abs(up - C), late = viaB ? C : up, ys = viaB ? 2 : 1; if (hot && slack > 1) { g.rect(X(late), Y(ys) + 5, slack * k, 18, { c: 'soft', w: 1, dash: true, fill: 0.03, o: Math.max(at(3), end) }); if (slack * k > 62 && at(3)) g.text(`${Math.round(slack)} to spare`, [X(late) + (slack * k) / 2, Y(ys) + 14], { size: 11, c: 'soft', o: Math.max(at(3), end) }); }
  g.line([[X(total), 24], [X(total), 228]], { c: 'green', w: 2, dash: true, o: go }); note(g, `ready after ${Math.round(total)} ms`, 252, { c: 'green', size: 17, o: go }); g.text(viaB && viaC ? 'both paths are critical' : viaB ? 'only load, parse and draw matter' : 'only fetch and draw matter', [200, 278], { size: 13, c: 'yellow', o: at(2) });
});

const codeWith = (p) => { const l = [['a', 'load x', []], ['b', 'load y', []], ['d', 'a + b', ['a', 'b']]]; l.splice(p, 0, ['c', 'load z', []]); return [...l, ['e', 'd * c', ['d', 'c']], ['', 'return e', ['e']]]; };
const lives = (code) => { const out = {}; code.forEach(([w, , reads], i) => { reads.forEach((r) => { out[r][1] = i; }); if (w) out[w] = [i, i]; }); return out; };
lesson(18, 'How many registers does this code need?', [
  'Six lines of code use five names. Must the processor keep five registers for them?',
  'A value has to be kept only from the line that makes it to the last line that reads it. Draw that as a bar.',
  'Now sweep down through the gaps between lines, and count the bars you cross. The most is three.',
  'So three registers are enough. When one bar ends, the next to begin can take over its register.',
  ['Load c later, just before it’s needed. Its bar gets shorter, and no gap crosses more than two.', 3.6],
  'Move the line that loads c. The answer never changes, but the crowding does. Which places need only two registers?',
], [slide('p', 'c is loaded on line', 1, 4, 1), slide('s', 'gap after line', 1, 5, 3)], (g, at, v) => {
  const end = at(5), was = codeWith(2), now = codeWith(3), code = end ? codeWith(v.p - 1) : at(4) > 0.5 ? now : was, live = lives(code), names = ['a', 'b', 'c', 'd', 'e'], Y = (i) => 44 + i * 33, X = (n) => 206 + names.indexOf(n) * 36, col = ['blue', 'pink', 'green'], cross = (i) => names.filter((n) => live[n][0] <= i && live[n][1] > i), peak = Math.max(...range(5, (i) => cross(i).length)), reg = {}, busy = [];
  code.forEach(([w, , reads], i) => { reads.forEach((r) => { if (live[r][1] === i) busy[reg[r]] = false; }); if (w) { let k = 0; while (busy[k]) k++; reg[w] = k; busy[k] = true; } });
  const a = lives(was), b = lives(now), posOf = (c, n) => c.findIndex((l) => l[0] === n), t = at(4); code.forEach(([w, e], i) => { const y = end || !w ? Y(i) : mix(Y(posOf(was, w)), Y(posOf(now, w)), t), s = w ? `${w} = ${e}` : e; g.text(i + 1, [24, Y(i)], { size: 12, c: 'soft', align: 'right', o: at(0) }); g.text(s, [36, y], { size: 15, mono: true, align: 'left', c: w === 'c' && (at(4) > 0 || end) ? 'yellow' : 'ink', o: during(at(0), i / 10, i / 10 + 0.4) }); });
  names.forEach((n, i) => { const o = during(at(1), i / 8, i / 8 + 0.5), [s, f] = end ? live[n] : [mix(a[n][0], b[n][0], t), mix(a[n][1], b[n][1], t)]; g.text(n, [X(n), 18], { size: 15, bold: true, mono: true, o }); g.rect(X(n) - 9, Y(s), 18, (f - s) * 33 * o, { c: at(3) > 0 ? col[reg[n]] : 'soft', w: 1.5, fill: 0.5, o }); g.dot([X(n), Y(s)], { c: 'ink', r: 3.5, o }); });
  const gap = end ? v.s - 1 : at(4) > 0 ? 2 + at(4) : mix(4 * during(at(2), 0, 0.7), 2, during(at(2), 0.75, 1)), yg = Y(gap) + 16.5, hit = cross(Math.round(gap)), so = Math.max(at(2) * (1 - 0.5 * at(3)), end); g.line([[190, yg], [370, yg]], { c: 'yellow', w: 2, dash: true, o: so }); g.text(hit.length, [382, yg], { size: 15, bold: true, c: 'yellow', o: so }); hit.forEach((n) => g.dot([X(n), yg], { c: 'yellow', r: 4.5, o: so }));
  range(peak).forEach((k) => { const o = Math.max(at(3), end); g.rect(60 + k * 104, 240, 12, 12, { c: col[k], w: 0, fill: 0.8, o }); words(g, `register ${k + 1}`, 78 + k * 104, 246, { size: 12, c: 'soft', o }); }); note(g, `at most ${peak} at once: ${peak} registers`, 276, { c: peak > 2 ? 'red' : 'green', o: end || at(3) });
});

const grover = (n, k) => { let m = 1 / Math.sqrt(n), o = m; const out = [[m, o]]; for (let i = 0; i < k; i++) { const mean = (-m + (n - 1) * o) / n; [m, o] = [2 * mean + m, 2 * mean - o]; out.push([m, o]); } return out; };
lesson(19, 'Finding a marked item by flipping twice', [
  'Eight boxes, and one hides a prize. A quantum search starts with an equal bar on each. The chance of finding a box is its bar squared.',
  'Step one flips the marked bar upside down. Squared, it’s the same as before, so nothing seems to be gained.',
  'But the average of all the bars has dropped a little, because one of them is now negative.',
  ['Step two reflects every bar in the average. The seven tall ones shrink, and the marked one shoots up.', 3.6],
  'Do both steps again. The chance of finding the prize is now 95%, after only two rounds.',
  'A third round goes too far. The average is now so low that the marked bar comes back down.',
  'Change the number of boxes and rounds. With four times the boxes, how many more rounds does it take?',
], [slide('n', 'boxes', 4, 32, 16), slide('k', 'rounds', 0, 10, 3)], (g, at, v) => {
  const end = at(6), n = end ? v.n : 8, S = grover(n, end ? v.k : 3), mark = Math.min(n - 1, 5), w = 340 / n, base = end ? 134 : 150, k = 114, X = (i) => 30 + i * w; let m, o, mean = null, mo = 0;
  if (end) [m, o] = S[v.k]; else { const step = (r, flip, refl) => { const [a, b] = S[r], [c, d] = S[r + 1]; m = mix(mix(a, -a, flip), c, refl); o = mix(b, d, refl); mean = (-a + (n - 1) * b) / n; }; if (at(5) > 0) { step(2, during(at(5), 0, 0.4), during(at(5), 0.5, 1)); mo = 1; } else if (at(4) > 0) { step(1, during(at(4), 0, 0.4), during(at(4), 0.5, 1)); mo = 1; } else { step(0, at(1), at(3)); mo = at(2); } }
  g.line([[24, base], [376, base]], { c: 'soft', w: 1.5, o: at(0) }); range(n).forEach((i) => { const a = i === mark ? m : o, y = base - Math.max(0, a) * k; g.rect(X(i) + w * 0.12, y, w * 0.76, Math.abs(a) * k, { c: i === mark ? 'yellow' : 'blue', w: 0, fill: 0.85, o: during(at(0), i / (n * 1.6), i / (n * 1.6) + 0.35) }); }); g.text('prize', [X(mark) + w / 2, 14], { size: 12, bold: true, c: 'yellow', o: at(0) });
  if (mean !== null && mo > 0) { const y = base - mean * k; g.line([[24, y], [376, y]], { c: 'red', w: 2, dash: true, o: mo }); }
  g.text('dashed: the average', [24, 14], { size: 12, c: 'red', align: 'left', o: mo * (1 - end) }); const p = m * m; note(g, `chance of the prize: ${pct(p + 1e-9)}`, end ? 262 : 240, { size: 17, c: p > 0.5 ? 'green' : 'yellow', o: at(0) }); if (end) { const best = Math.max(0, Math.round(Math.PI / 4 / Math.asin(1 / Math.sqrt(n)) - 0.5)); g.text(`best after ${best} round${best === 1 ? '' : 's'}. One guess: ${pct(1 / n)}`, [200, 286], { size: 13, c: 'soft', o: end }); }
});

const PATHS = (() => { const out = [], go = (p, a, b) => { if (a === 3 && b === 3) { out.push(p); return; } if (a < 3) go([...p, 0], a + 1, b); if (b < 3) go([...p, 1], a, b + 1); }; go([], 0, 0); return out; })(), result = (p) => { let x = 0; const t = [0, 0], pc = [0, 0]; p.forEach((w) => { if (pc[w] === 0) t[w] = x; else if (pc[w] === 1) t[w]++; else x = t[w]; pc[w]++; }); return x; };
lesson(20, 'Every way two threads can interleave', [
  'Two threads each add 1 to x, which starts at 0. Each has to read x, add 1 to its own copy, and write it back.',
  'Let thread 1’s progress run to the right, and thread 2’s run upwards. A run of the program is a path from corner to corner.',
  'If thread 1 finishes first, the path goes along the bottom and then up. Thread 2 reads a 1, and x ends as 2.',
  'Here both read before either writes. Both read 0 and both write 1. One of the additions is lost.',
  ['There are 20 possible paths. Only two of them give the right answer.', 4],
  'A lock makes read, add and write one unbroken piece. The middle is forbidden, and only the two good paths are left.',
  'Step through the paths. Then put the lock on, and see where the path is allowed to go.',
], [slide('p', 'path', 1, 20, 8), slide('k', 'lock', 0, 1, 0, 1, yes)], (g, at, v) => {
  const end = at(6), lock = end ? v.k : at(5), pick = end ? (v.k ? (v.p <= 10 ? 0 : 19) : v.p - 1) : 0, X0 = 132, Y0 = 212, u = 58, P = (a, b) => [X0 + a * u, Y0 - b * u], steps = ['read', 'add', 'write'], pts = (p) => { let a = 0, b = 0; return [P(0, 0), ...p.map((w) => (w ? b++ : a++, P(a, b)))]; }, zig = PATHS.findIndex((p) => p.join('') === '010101');
  range(4).forEach((i) => { const o = during(at(1), i / 6, i / 6 + 0.4); g.line([P(i, 0), P(i, 3)], { c: 'faint', w: 1.5, o }); g.line([P(0, i), P(3, i)], { c: 'faint', w: 1.5, o }); });
  steps.forEach((s, i) => { const o = during(at(0), i / 5, i / 5 + 0.4), a = mix([60 + i * 70, 90], [P(i + 0.5, 0)[0], Y0 + 15], at(1)), b = mix([60 + i * 70, 160], [X0 - 28, P(0, i + 0.5)[1]], at(1)); g.text(s, a, { size: 13, c: 'blue', o }); g.text(s, b, { size: 13, c: 'pink', o }); }); g.text('thread 1', mix([330, 90], [X0 + 1.5 * u, Y0 + 32], at(1)), { size: 13, bold: true, c: 'blue', o: at(0) }); g.text('thread 2', mix([330, 160], [44, P(0, 1.5)[1]], at(1)), { size: 13, bold: true, c: 'pink', o: at(0) });
  if (lock > 0) { g.rect(P(0, 3)[0] + 5, P(0, 3)[1] + 5, 3 * u - 10, 3 * u - 10, { c: 'red', w: 1.5, fill: 0.22, o: lock }); g.text('forbidden', [P(1.5, 1.5)[0], P(0, 1.5)[1]], { size: 14, c: 'red', o: lock }); }
  const show = (i, o, upto = 1, w = 3) => { const r = result(PATHS[i]); g.line(pts(PATHS[i]), { c: r === 2 ? 'green' : 'red', w, o, upto }); }; let r = null, ro = 0;
  if (end) { show(pick, end, end, 4); r = result(PATHS[pick]); ro = end; } else if (at(5) > 0) { show(0, 1, 1, 4); show(19, 1, 1, 4); } else if (at(4) > 0) PATHS.forEach((p, i) => { const f = during(at(4), (i / 20) * 0.8, (i / 20) * 0.8 + 0.2); show(i, f * (result(p) === 2 ? 1 : 0.5), f, result(p) === 2 ? 4 : 2); }); else if (at(3) > 0) { show(zig, 1, at(3), 4); r = result(PATHS[zig]); ro = during(at(3), 0.8, 1); } else if (at(2) > 0) { show(0, 1, at(2), 4); r = 2; ro = during(at(2), 0.8, 1); } else if (at(1) > 0) g.line([P(0, 0), P(3, 3)], { c: 'soft', w: 2, dash: true, upto: at(1), o: at(1) });
  g.dot(P(0, 0), { c: 'ink', o: at(1), r: 4 }); g.dot(P(3, 3), { c: 'ink', o: at(1), r: 4 }); if (r !== null) { g.text('x ends as', [352, 96], { size: 13, c: 'soft', o: ro }); g.text(r, [352, 124], { size: 30, bold: true, c: r === 2 ? 'green' : 'red', o: ro }); }
  const wrong = at(4) * (1 - end); if (wrong) { g.text(at(5) > 0.5 ? '2 right' : '2 right\n18 wrong', [354, 120], { size: 14, bold: true, c: at(5) > 0.5 ? 'green' : 'red', o: wrong }); } g.text((end ? v.k : at(5) > 0) ? 'with the lock, one thread goes completely first' : 'right is a step by thread 1, up is a step by thread 2', [200, 280], { size: 12, c: 'soft', o: at(1) });
});

export default L;
