import { clamp, during, mix } from './stage.js';
import { seeded } from '../books/kit.js';
import MORE from './probability-book/more.js';
const pct = (x) => `${Math.round(x * 1000) / 10}%`;

// ---------- Shared by the lessons
const PIX = [0, 400, 300, 0], range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), total = (xs) => xs.reduce((a, b) => a + b, 0);
const fix = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−'), whole = (x) => String(Math.round(x)).replace('-', '−'), T2 = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
const C = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const bell = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const Phi = (z) => { let s = 0; const n = 200, h = z / n; for (let i = 0; i < n; i++) s += bell((i + 0.5) * h); return 0.5 + s * h; };
/** Standard normal numbers from a seed. */
const normals = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r())); };
const uniforms = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => r()); };
/** In a last beat, take a slider's value to another one and back, so it ends where the slider is. */
const tour = (t, v, to) => (t > 0 && t < 1 ? mix(v, to, Math.sin(Math.PI * t)) : v);
const convolve = (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; };

const DICE = range(0, 35).map((i) => [i % 6 + 1, Math.floor(i / 6) + 1]);
const RULES = [['total', (a, b) => a + b], ['larger die', (a, b) => Math.max(a, b)], ['difference', (a, b) => Math.abs(a - b)], ['product', (a, b) => a * b]];
/** Where each of the 36 results goes when they are piled up by the number a rule gives them. */
const piles = RULES.map(([, f]) => { const keys = [...new Set(DICE.map((d) => f(...d)))].sort((a, b) => a - b), seen = {}, w = Math.min(28, 352 / keys.length); return { keys, w, x0: 200 - (w * keys.length) / 2, at: DICE.map((d) => { const k = f(...d); seen[k] = (seen[k] ?? 0) + 1; return [keys.indexOf(k), seen[k] - 1]; }) }; });

const BLOCKS = [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6, 8, 10];
const CLOUD = (() => { const a = normals(5, 260), b = normals(91, 260); return a.map((x, i) => [x, b[i]]); })();
/** Corner points of the part shared by several equal discs. */
const shared = (cs, r) => { const pts = cs.flatMap((c) => range(0, 119).map((i) => [c[0] + r * Math.cos((i * Math.PI) / 60), c[1] + r * Math.sin((i * Math.PI) / 60)])).filter((p) => cs.every((c) => Math.hypot(p[0] - c[0], p[1] - c[1]) <= r + 1e-6)); if (pts.length < 3) return null; const m = [0, 1].map((k) => total(pts.map((p) => p[k])) / pts.length); return pts.sort((p, q) => Math.atan2(p[1] - m[1], p[0] - m[0]) - Math.atan2(q[1] - m[1], q[0] - m[0])); };

/** Twelve runs of 400 rolls, kept as the running total less 3.5 a roll. */
const RUNS = range(0, 11).map((k) => { let t = 0; return [0, ...uniforms(31 + 7 * k, 400).map((u) => (t += Math.floor(u * 6) - 2.5))]; });
const SKY = ['sun', 'cloud', 'rain'], WX = [[0.6, 0.3, 0.1], [0.3, 0.4, 0.3], [0.2, 0.3, 0.5]];
const ARRIVE = (() => { const t = uniforms(12, 13), u = uniforms(58, 13); return t.map((x, i) => [x, u[i]]); })();
const HOURS = (() => { const u = uniforms(901, 880); return range(0, 219).map((i) => u.slice(4 * i, 4 * i + 4)); })();
/** Walks of 20 fair steps; the first touches 4 and falls back. */
const WALKS = (() => { const all = range(1, 80).map((s) => { let y = 0; return [0, ...uniforms(s * 13, 20).map((u) => (y += u < 0.5 ? 1 : -1))]; }), k = all.findIndex((p) => { const h = p.indexOf(4); return h > 4 && h < 11 && p[20] <= 0 && p[20] >= -2 && Math.max(...p) <= 5; }); return [all[k], ...all.filter((_, i) => i !== k)].slice(0, 12); })();
const TILL = (() => { const u = uniforms(4242, 800); return range(0, 399).map((i) => [u[2 * i], u[2 * i + 1]]); })();
/** Brownian motion at 65,537 times, made by halving steps and adding a random kink at each new midpoint. */
const BROWN = (() => { const n = 2 ** 16, z = normals(2718, n + 1), b = Array(n + 1).fill(0); b[n] = 0.5 * z[0]; let i = 1; for (let s = n; s > 1; s /= 2) for (let q = 0; q < n; q += s) b[q + s / 2] = (b[q] + b[q + s]) / 2 + z[i++] * Math.sqrt(s / n / 4); return b; })();

/** Forty standard normal draws of which exactly two fall outside ±1.96, and one sample to start from. */
const MISS = range(1, 200).map((s) => normals(s * 11, 40)).find((z) => z.filter((x) => Math.abs(x) > 1.96).length === 2 && Math.abs(z[0]) < 1 && z[0] * z[1] < 0 && Math.abs(z[1]) < 1.5), SAMPLE = normals(64, 25);
const DARTS = (() => { const u = uniforms(777, 4000); return range(0, 1999).map((i) => [u[2 * i], u[2 * i + 1]]); })();
const RATIONALS = range(2, 14).flatMap((q) => range(1, q - 1).filter((p) => { let a = p, b = q; while (b) [a, b] = [b, a % b]; return a === 1; }).map((p) => [p, q]));
const SHUFFLE = (() => { const u = uniforms(29, 88), o = range(0, 87).sort((a, b) => u[a] - u[b]), r = []; o.forEach((x, i) => { r[x] = i; }); return r; })();

const FIRST = {
  1: {
    title: 'Sharing the pot of an unfinished game',
    beats: [
      { say: 'Two equal players race to 5 wins for a pot of £64. The game is cut short at 3 wins to 2. What is a fair split?' },
      { say: 'Blue needs 2 more wins and red needs 3. So 4 more rounds would be certain to settle it.' },
      { say: 'Each round could go either way. Write out every way those 4 rounds could have gone: 16 equally likely futures.', move: 4 },
      { say: 'Some are decided early. Play the spare rounds anyway: they change nothing, and now every future weighs the same.' },
      { say: 'Mark the futures where blue wins at least 2 of the 4 rounds, and so takes the pot.' },
      { say: 'Gather them up. Blue wins in 11 of the 16, so blue’s fair share is $\\frac{11}{16}$ of the pot.', move: 3.6 },
      { say: 'The score so far doesn’t matter, only what each still needs. Change the needs. When is the split 7 to 1?' },
    ],
    controls: [{ id: 'a', label: 'blue needs', min: 1, max: 3, step: 1, value: 2 }, { id: 'b', label: 'red needs', min: 1, max: 3, step: 1, value: 3 }],
    draw(g, at, v) {
      const a = v.a, b = Math.round(tour(at(6), v.b, v.b > 1 ? 1 : 3));
      g.view(PIX, true); const m = a + b - 1, n = 2 ** m, per = 4, rows = Math.ceil(n / per), gapY = Math.min(24, 148 / rows), h = Math.min(15, gapY - 4), w = 78 / Math.max(m, 3);
      const wins = (i) => total(range(0, m - 1).map((k) => ((i >> k) & 1 ? 0 : 1))) >= a, order = [...range(0, n - 1)].sort((x, y) => wins(y) - wins(x) || x - y), place = (k) => [24 + (k % per) * 92, 76 + Math.floor(k / per) * gapY];
      [['Blue', a, 'blue', 24], ['Red', b, 'red', 52]].forEach(([name, need, c, y]) => { g.text(name, [24, y], { c, align: 'left', size: 14, bold: true, o: at(0) }); range(0, 4).forEach((k) => { const done = k < 5 - need; g.dot([84 + k * 24, y], { c, r: 8, o: at(0) * (done ? 1 : 0.55), ring: !done }); }); g.text(`needs ${need}`, [204, y], { c, align: 'left', size: 14, o: at(1) }); });
      g.text(`${m} round${m > 1 ? 's' : ''} settle${m > 1 ? '' : 's'} it`, [384, 38], { align: 'right', size: 14, o: at(1), c: 'yellow' });
      const good = range(0, n - 1).filter(wins).length;
      range(0, n - 1).forEach((i) => {
        const show = during(at(2), (i / n) * 0.7, (i / n) * 0.7 + 0.3), [x, y] = mix(place(i), place(order.indexOf(i)), at(5)), W = wins(i); let p = 0, q = 0;
        for (let k = 0; k < m; k++) { const blue = !((i >> k) & 1), over = p >= a || q >= b; if (blue) p++; else q++; g.rect(x + k * w, y, w - 2, h, { c: blue ? 'blue' : 'red', w: 0, fill: 0.95, o: show * (over ? mix(1, 0.32, during(at(3), 0, 0.5)) : 1) }); }
        g.rect(x - 4, y - 2.5, m * w + 6, h + 5, { c: 'yellow', fill: 0, w: 2, o: W ? at(4) : 0 });
      });
      const part = (B) => total(range(a, a + B - 1).map((k) => C(a + B - 1, k))) / 2 ** (a + B - 1), bb = tour(at(6), v.b, v.b > 1 ? 1 : 3), s = mix(part(Math.floor(bb)), part(Math.ceil(bb)), bb - Math.floor(bb)); g.rect(24, 248, 352 * s, 26, { c: 'blue', fill: 0.9, w: 0, o: at(5) }); g.rect(24 + 352 * s, 248, 352 * (1 - s), 26, { c: 'red', fill: 0.9, w: 0, o: at(5) });
      g.text(`£${fix(64 * s, 0)}`, [24 + 176 * s, 261], { c: 'back', bold: true, o: during(at(5), 0.5, 1), size: 15 }); g.text(`£${fix(64 * (1 - s), 0)}`, [376 - 176 * (1 - s), 261], { c: 'back', bold: true, o: during(at(5), 0.5, 1), size: 15 }); g.text(`blue takes ${good} of ${n}`, [200, 287], { size: 13, c: 'yellow', o: during(at(5), 0.5, 1) });
    },
  },
  2: {
    title: 'Counting shares by moving two bars',
    beats: [
      { say: 'Seven identical sweets for three children. How many different ways are there to share them?' },
      { say: 'Here is one way: 2, 4 and 1. Listing them all like this would be slow and easy to get wrong.' },
      { say: 'Push the sweets into one row, and mark where one child’s share ends with a bar. Two bars are enough.' },
      { say: 'Slide a bar, and it’s a different share. Every share is a place for the bars.', move: 3.4 },
      { say: 'Two bars side by side are fine too: the middle child gets nothing.', move: 3.4 },
      { say: 'So forget the sweets. There are 9 places in the row, and a share is a choice of 2 of them: $\\binom{9}{2} = 36$.' },
      { say: 'Move the bars yourself. Can you give the last child everything?' },
    ],
    controls: [{ id: 'p', label: 'first bar', min: 1, max: 8, step: 1, value: 5 }, { id: 'q', label: 'second bar', min: 2, max: 9, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = (i) => 40 + i * 40, end = at(6), Q = tour(end, v.q, 9), bars = (q) => { const p = Math.min(v.p, 8) - 1; return [p, Math.max(q - 1, p + 1)]; }, last = bars(Math.round(Q)), lo = bars(Math.floor(Q)), hi = bars(Math.ceil(Q));
      const A = [2, 7], B = [2, 4], D = [4, 5], stars = (bars) => range(0, 8).filter((i) => !bars.includes(i)), move = (f) => mix(mix(f(A), f(B), at(3)), f(D), at(4)), pos = (f) => (end > 0 ? mix(f(lo), f(hi), Q - Math.floor(Q)) : move(f));
      const kid = (bars, i) => { const s = stars(bars)[i]; return s < bars[0] ? 0 : s < bars[1] ? 1 : 2; }, now = end > 0 ? last : at(4) > 0.5 ? D : at(3) > 0.5 ? B : A, join = at(2), cols = ['blue', 'green', 'pink'];
      const box = (k) => [30 + k * 118, 60, 104, 84], counts = [now[0], now[1] - now[0] - 1, 8 - now[1]];
      range(0, 2).forEach((k) => { const [x, y, w, h] = box(k); g.rect(x, y, w, h, { c: cols[k], fill: 0.12, w: 2, o: at(1) * (1 - join) }); });
      range(0, 8).forEach((i) => g.rect(X(i) - 17, 107, 34, 46, { c: 'soft', fill: 0, w: 1.5, o: 0.9 * at(5) }));
      range(0, 6).forEach((i) => { const k = kid(A, i), first = [0, 2, 6][k], [x, y] = box(k), boxed = [x + 26 + ((i - first) % 2) * 50 + ([2, 4, 1][k] === 1 ? 26 : 0), y + ([2, 4, 1][k] > 2 ? 24 : 42) + Math.floor((i - first) / 2) * 36], start = [80 + i * 40, 130], line = [X(pos((b) => stars(b)[i])), 130]; g.dot(mix(mix(start, boxed, at(1)), line, join), { c: at(1) > 0.5 ? cols[kid(now, i)] : 'yellow', r: 11 * at(0) * (1 - 0.3 * at(5)) }); });
      [0, 1].forEach((k) => { const x = X(pos((b) => b[k])); g.rect(x - 4, 130 - 22 * join, 8, 44 * join, { c: 'yellow', fill: 1, w: 0, o: join }); });
      counts.forEach((n, k) => { const x = [90, 200, 310][k]; g.text(['first child', 'second child', 'third child'][k], [x, 192], { c: cols[k], size: 13, o: at(1) }); g.text(String(n), [x, 216], { c: cols[k], size: 24, bold: true, o: at(1) }); });
      range(0, 8).forEach((i) => g.text(String(i + 1), [X(i), 94], { size: 12, c: 'soft', o: at(5) }));
      g.tex('\\binom{9}{2} = \\frac{9 \\times 8}{2} = 36', [200, 262], { c: 'yellow', o: at(5), size: 17 });
    },
  },
  3: {
    title: 'Counting an overlap exactly once',
    beats: [
      { say: 'Three events, drawn as discs. How likely is it that at least one happens? That’s the area they cover together.' },
      { say: 'Try adding the three areas. The numbers show how many times each region has now been counted.' },
      { say: 'The overlaps were counted twice. So take off each pair’s overlap once.' },
      { say: 'Now look at the centre. It was added three times and taken off three times, so it’s missing.' },
      { say: 'Put the centre back once. Now every region counts exactly once.' },
      { say: 'That’s inclusion and exclusion: add the singles, take off the pairs, add back the triple.' },
      { say: 'Move the discs apart. When do the corrections vanish, so that plain adding is right?' },
    ],
    controls: [{ id: 'd', label: 'apart', min: 0.3, max: 2.2, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view([-3.35, 3.35, -2.9, 2.13]); const r = 0.92, cy = 0.05, d = tour(at(6), v.d, 2.2) * 0.5, cs = [90, 210, 330].map((t) => [d * Math.cos((t * Math.PI) / 180), cy + d * Math.sin((t * Math.PI) / 180)]), cols = ['blue', 'green', 'pink'];
      cs.forEach((p, i) => g.circle(p, r, { c: cols[i], fill: 0.24, w: 2.5, o: during(at(0), i * 0.2, 0.5 + i * 0.25) }));
      const pairs = [[0, 1], [1, 2], [0, 2]], flash = 4 * at(2) * (1 - at(2)); pairs.forEach(([i, j]) => { const s = shared([cs[i], cs[j]], r); if (s) g.poly(s, { c: 'red', fill: 0.55, w: 0, o: flash }); });
      const mid = shared(cs, r); if (mid) g.poly(mid, { c: at(4) > 0 ? 'yellow' : 'red', fill: 0.35, w: 0, o: Math.max(at(3) * (1 - at(4)), 4 * at(4) * (1 - at(4))) });
      const n = [1, at(2) < 0.5 ? 2 : 1, at(2) < 0.5 ? 3 : at(4) < 0.5 ? 0 : 1], show = at(1) * (1 - at(6)), wob = (i) => 1 - 0.75 * Math.sin(Math.PI * at(i));
      cs.forEach((p) => g.text(String(n[0]), [p[0] * 1.9, cy + (p[1] - cy) * 1.9], { size: 20, bold: true, o: show })); pairs.forEach(([i, j]) => { const q = [(cs[i][0] + cs[j][0]) / 2, (cs[i][1] + cs[j][1]) / 2]; g.text(String(n[1]), [q[0] * 2.9, cy + (q[1] - cy) * 2.9], { size: 18, bold: true, o: show * wob(2), c: n[1] === 1 ? 'ink' : 'red' }); }); g.text(String(n[2]), [0, cy], { size: 20, bold: true, o: show * Math.min(wob(2), wob(4)), c: n[2] === 1 ? 'ink' : 'yellow' });
      const [s2, s3] = overlaps(Math.round(d * 200) / 200, cy, r), cell = ((6 * 5.6) / 90 / 90) / 12, s1 = (Math.PI * r * r) / 4 / cell, u = s1 - s2 + s3;
      g.view(PIX, true); const y = 262, part = [['add singles', s1, 62, 1, 'ink'], ['take off pairs', s2, 176, 2, 'red'], ['add triple', s3, 284, 4, 'yellow'], ['covered', u, 362, 5, 'ink']];
      part.forEach(([t, x, X, b, c]) => { g.text(t, [X, y - 14], { size: 12, c: 'soft', o: at(b) }); g.text(fix(x * cell, 2), [X, y + 8], { size: 18, c, bold: true, o: at(b) }); }); [['−', 116, 2], ['+', 236, 4], ['=', 324, 5]].forEach(([t, x, b]) => g.text(t, [x, y + 8], { size: 18, o: at(b) }));
    },
  },
  4: {
    title: 'New information shrinks the world',
    beats: [
      { say: 'Roll two dice. Each square is one result, and all 36 are equally likely.' },
      { say: 'Call it A when the first die shows a 6. How likely is A? One column: 6 squares of 36.' },
      { say: 'Now you hear B: the total is at least 9. Every square that disagrees is impossible.' },
      { say: 'What’s left is the whole world now. Pull those 10 squares together.', move: 3.4 },
      { say: 'Inside this smaller world, 4 of the 10 squares have a 6 on the first die. The chance has risen to $\\frac{4}{10}$.' },
      { say: 'That’s conditional probability: the part of B that is also in A, measured against B alone.' },
      { say: 'Change what you’re told. Which news makes a 6 certain, and which tells you nothing?' },
    ],
    controls: [{ id: 't', label: 'total at least', min: 2, max: 12, step: 1, value: 9 }],
    draw(g, at, v) {
      g.view(PIX, true); const S = 31, X = 34, Y = 34, t = Math.round(tour(at(6), v.t, 12)), inB = (d) => d[0] + d[1] >= t, kept = DICE.map((d, i) => [d, i]).filter(([d]) => inB(d)).sort((a, b) => (b[0][0] === 6) - (a[0][0] === 6) || a[1] - b[1]).map(([, i]) => i), both = kept.filter((i) => DICE[i][0] === 6).length, cols = 5, s2 = 25;
      range(1, 6).forEach((k) => { g.text(String(k), [X + (k - 0.5) * S, Y - 12], { size: 12, c: 'soft', o: at(0) }); g.text(String(k), [X - 12, Y + (6.5 - k) * S], { size: 12, c: 'soft', o: at(0) }); });
      DICE.forEach((d, i) => { const home = [X + (d[0] - 1) * S, Y + (6 - d[1]) * S], show = during(at(0), (i / 36) * 0.6, (i / 36) * 0.6 + 0.4), A = d[0] === 6, B = inB(d); g.rect(home[0] + 1.5, home[1] + 1.5, S - 3, S - 3, { c: A && at(1) > 0.02 ? 'yellow' : 'blue', fill: A ? mix(0.35, 0.9, at(1)) : 0.35, w: 0, o: show * (B ? 1 - 0.6 * at(3) : 1 - 0.85 * at(2)) }); if (B) { const k = kept.indexOf(i), to = [254 + (k % cols) * s2, 34 + Math.floor(k / cols) * s2], p = mix(home, to, at(3)), w = mix(S, s2, at(3)) - 3; g.rect(p[0] + 1.5, p[1] + 1.5, w, w, { c: A ? 'yellow' : 'blue', fill: A ? 0.95 : 0.6, w: 0, o: at(3) > 0 ? 1 : 0 }); g.rect(home[0] + 1.5, home[1] + 1.5, S - 3, S - 3, { c: 'ink', fill: 0, w: 1.5, o: at(2) * (1 - at(3)) }); } });
      g.text('first die across, second up', [X, 234], { size: 12, c: 'soft', align: 'left', o: at(0) }); g.text('6 of 36', [X + 5.5 * S + 32, 234], { size: 13, c: 'yellow', o: at(1), align: 'center' }); g.text(`total ≥ ${t}`, [314, 18], { size: 13, o: at(2) });
      g.tex(`\\frac{${both}}{${kept.length}} = ${T2(both / kept.length)}`, [90, 266], { size: 18, c: 'yellow', o: at(4) }); g.tex('P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}', [286, 266], { size: 16, o: at(5) });
    },
  },
  6: {
    title: 'A random variable is a rule for sorting',
    beats: [
      { say: 'Here are the 36 results of rolling two dice. A result is a pair, not a number.' },
      { say: 'A random variable is a rule that writes a number on every result. This rule writes the total.' },
      { say: 'Now sort the results by the number written on them.', move: 4 },
      { say: 'The height of each pile is a probability. Six of the 36 squares say 7, so $P(X = 7) = \\frac{6}{36}$.' },
      { say: 'The piles are the distribution. It no longer says which dice fell, only how likely each number is.' },
      { say: 'Same dice, different rule: write down the larger die. The very same squares fall into new piles.', move: 4 },
      { say: 'Try other rules. Which one makes the most lopsided piles?' },
    ],
    controls: [{ id: 'k', label: 'rule', min: 0, max: 3, step: 1, value: 1, format: (k) => ['total', 'larger', 'gap', 'times'][k] }],
    draw(g, at, v) {
      g.view(PIX, true); const end = at(6) > 0, kk = end ? tour(at(6), v.k, v.k > 1 ? 0 : 3) : 1, K = Math.round(kk), k0 = Math.floor(kk), part = kk - k0, from = piles[0], to = piles[K], sw = at(5), [, rule] = RULES[sw > 0.5 ? K : 0], S = 34, cur = sw > 0.5 ? to : from, h = Math.min(26, 208 / Math.max(...cur.at.map((x) => x[1] + 1)));
      const spot = (P, i) => { const [c, r] = P.at[i], t = Math.min(26, 208 / Math.max(...P.at.map((x) => x[1] + 1))); return [P.x0 + c * P.w, 250 - (r + 1) * t, P.w - 2, t - 2]; };
      DICE.forEach((d, i) => { const home = [98 + (d[0] - 1) * S, 30 + (6 - d[1]) * S, S - 3, S - 3], late = (i % 6) * 0.05 + Math.floor(i / 6) * 0.05, a = mix(home, spot(from, i), during(at(2), late, late + 0.5)), goal = part ? mix(spot(piles[k0], i), spot(piles[k0 + 1], i), part) : spot(to, i), p = mix(a, goal, during(sw, late, late + 0.5)), hot = at(3) * (1 - sw) * (d[0] + d[1] === 7 ? 1 : 0); g.rect(...p, { c: hot > 0.3 ? 'yellow' : 'blue', fill: mix(0.45, 0.8, at(4)), w: 0, o: during(at(0), i / 60, i / 60 + 0.4) }); const small = Math.min(p[2], p[3]); if (small > 14) { g.text(`${d[0]},${d[1]}`, [p[0] + p[2] / 2, p[1] + p[3] / 2], { size: 12, o: at(0) * (1 - during(at(1), 0, 0.5)) }); g.text(String(rule(...d)), [p[0] + p[2] / 2, p[1] + p[3] / 2], { size: 14, bold: true, c: hot > 0.3 ? 'back' : 'ink', o: during(at(1), 0.4, 1) * (1 - at(4)) * (sw > 0 ? 0 : 1) }); } });
      const lab = (P, o) => P.keys.forEach((k, c) => g.text(String(k), [P.x0 + (c + 0.5) * P.w - 1, 263], { size: 12, c: 'soft', o })); lab(from, during(at(2), 0.6, 1) * (1 - during(sw, 0, 0.4))); lab(to, during(sw, 0.6, 1) * Math.abs(1 - 2 * part));
      g.line([[24, 251], [376, 251]], { c: 'soft', w: 1.5, o: during(at(2), 0.5, 1) }); g.text(sw > 0.5 ? RULES[K][0] : 'total', [200, 284], { size: 14, c: 'yellow', o: at(1) });
      const top = Math.max(...cur.at.map((x) => x[1] + 1)); g.text(`tallest pile: ${top} of 36`, [376, 16], { size: 13, align: 'right', o: at(3), c: 'yellow' });
    },
  },
  7: {
    title: 'Where the Poisson distribution comes from',
    beats: [
      { say: 'A desk gets 3 calls an hour on average, at no particular times. How likely is an hour with none, or with 5?' },
      { say: 'Cut the hour into 6 slots and toss a coin in each: a call with probability $\\frac{1}{2}$. The number of calls is binomial.' },
      { say: 'But a slot can hold only one call, which is too crude. Cut finer: 12 slots, probability $\\frac{1}{4}$ each.', move: 3.4 },
      { say: 'Keep going, to 96 slots of probability $\\frac{1}{32}$. The average stays at 3, and the bars have nearly stopped moving.', move: 3.6 },
      { say: 'Take the bar at 0: every slot must be empty. That’s $\\left(1 - \\frac{3}{n}\\right)^n$, which closes in on $e^{-3}$.' },
      { say: 'The shape they settle on is the Poisson distribution. It knows only the average, 3.' },
      { say: 'Change the average and the number of slots. How few slots still fool you?' },
    ],
    controls: [{ id: 'l', label: 'average', min: 0.5, max: 6, step: 0.5, value: 3 }, { id: 'n', label: 'slots', min: 6, max: 200, step: 1, value: 96 }],
    draw(g, at, v) {
      g.view(PIX, true); const L = tour(at(6), v.l, 6), n = Math.round(v.n), bin = (N) => { const p = Math.min(1, L / N); return range(0, 12).map((k) => C(N, k) * p ** k * (1 - p) ** (N - k)); }, a = bin(6), b = bin(12), c = bin(n), po = range(0, 12).map((k) => (Math.exp(-L) * L ** k) / total([1]) / range(1, k).reduce((x, y) => x * y, 1)), bars = range(0, 12).map((k) => mix(mix(a[k], b[k], at(2)), c[k], at(3)) || 0);
      g.rect(24, 26, 352, 24, { c: 'soft', fill: 0.14, w: 1.5, o: at(0) }); const cuts = (N, o) => range(1, N - 1).forEach((i) => g.line([[24 + (352 * i) / N, 26], [24 + (352 * i) / N, 50]], { c: 'soft', w: 1, o })); cuts(6, at(1)); cuts(12, at(2) * (1 - at(3))); cuts(n, 0.8 * at(3)); [0.11, 0.46, 0.79].forEach((x) => g.dot([24 + 352 * x, 38], { c: 'yellow', r: 5, o: at(0) })); g.text('one hour', [24, 14], { size: 12, c: 'soft', align: 'left', o: at(0) });
      const N = at(3) > 0.5 ? n : at(2) > 0.5 ? 12 : 6; g.text(`${N} slots, chance ${fix(Math.min(1, L / N), 3)} each`, [376, 14], { size: 13, align: 'right', o: at(1) });
      const W = 27, H = 460 / Math.max(1, Math.max(...po) / 0.36); bars.forEach((p, k) => { g.rect(26 + k * W, 256 - p * H * at(1), W - 5, p * H * at(1), { c: k === 0 && at(4) * (1 - at(5)) > 0.3 ? 'yellow' : 'blue', fill: 0.75, w: 0, o: at(1) }); g.text(String(k), [26 + k * W + 11, 268], { size: 12, c: 'soft', o: at(0) }); }); g.line([[24, 257], [376, 257]], { c: 'soft', w: 1.5, o: at(0) });
      po.forEach((p, k) => g.line([[23 + k * W, 256 - p * H], [24 + k * W + W - 1, 256 - p * H]], { c: 'yellow', w: 3, o: at(5), upto: at(5) })); g.text('number of calls', [200, 286], { size: 12, c: 'soft', o: at(0) });
      g.tex(`\\left(1 - \\tfrac{3}{n}\\right)^n \\to e^{-3} = 0.050`, [372, 92], { align: 'right', size: 16, c: 'yellow', o: at(4) * (1 - at(5)) }); g.tex('\\frac{\\lambda^k e^{-\\lambda}}{k!}', [372, 92], { align: 'right', size: 18, c: 'yellow', o: at(5) });
    },
  },
  8: {
    title: 'The mean is where it balances',
    beats: [
      { say: 'Ten equal blocks, each worth a tenth of the probability, stacked on the values a random variable can take.' },
      { say: 'Rest the beam on a pivot at 5. It tips: the blocks on the left win.' },
      { say: 'A block pushes harder the further away it sits. So its push is its weight times its distance.' },
      { say: 'Slide the pivot until the pushes cancel and the beam lies level. It’s at 2.4.', move: 4 },
      { say: 'That point is the mean. Each value counts in proportion to its probability: $E[X] = \\sum x\\,P(X = x)$.' },
      { say: 'Move one block out to 9. A tenth of the weight went 4 further, so the balance shifts by 0.4.', move: 3.6 },
      { say: 'Move the far block and the pivot. Can the balance point ever be to the left of most of the weight?' },
    ],
    controls: [{ id: 'x', label: 'far block', min: 0, max: 10, step: 0.5, value: 9 }, { id: 'p', label: 'pivot', min: 0, max: 10, step: 0.1, value: 2.8, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      g.view(PIX, true); const end = at(6), far = end > 0 ? v.x : mix(5, 9, at(5)), xs = [1, 1, 1, 2, 2, 2, 2, 4, 4], mean = (total(xs) + far) / 10, piv = end > 0 ? tour(end, v.p, 1) : mix(mix(5, 2.4, at(3)), 2.8, at(5)), X = (x) => 40 + x * 32, Y = 190, tip = clamp((mean - piv) * 0.075, -0.17, 0.17) * at(1), px = X(piv);
      const turn = ([x, y]) => [px + (x - px) * Math.cos(tip) - (y - Y) * Math.sin(tip), Y + (x - px) * Math.sin(tip) + (y - Y) * Math.cos(tip)], seen = {};
      g.line([[X(-0.6), Y], [X(10.6), Y]].map(turn), { c: 'ink', w: 4, o: at(0) });
      [...xs, far].forEach((x, i) => { const key = Math.round(x * 2), up = seen[key] ?? 0; seen[key] = up + 1; const show = during(at(0), i * 0.06, i * 0.06 + 0.4), a = [X(x) - 13, Y - 4 - (up + 1) * 23 - 60 * (1 - show)]; g.poly([a, [a[0] + 26, a[1]], [a[0] + 26, a[1] + 21], [a[0], a[1] + 21]].map(turn), { c: i === 9 ? 'yellow' : 'blue', fill: 0.85, w: 0, o: show }); });
      g.poly([[px, Y + 3], [px - 15, Y + 40], [px + 15, Y + 40]], { c: 'green', fill: 0.95, w: 0, o: at(1) }); range(0, 10).forEach((k) => g.text(String(k), turn([X(k), Y + 21]), { size: 12, c: at(1) > 0.5 && Math.abs(k - piv) < 0.5 ? 'back' : 'soft', o: at(0) })); g.text(`pivot ${fix(piv, 1)}`, [clamp(px, 50, 350), Y + 53], { size: 13, c: 'green', o: at(1) });
      const push = at(2) * (1 - at(4)); [1, 2, 4, 5].forEach((x, i) => { const n = [0, 3, 4, 0, 2, 1][x], f = n * (x - piv) * 6; if (Math.abs(f) > 1) g.arrow([px, 26 + i * 11], [px + f, 26 + i * 11], { c: f < 0 ? 'red' : 'yellow', w: 3, o: push }); }); g.text('push each way', [376, 30], { size: 12, c: 'soft', align: 'right', o: push });
      g.tex(`E[X] = ${T2(mean, end > 0 ? 2 : 1)}`, [376, 44], { align: 'right', size: 18, c: 'yellow', o: at(4) }); g.text(Math.abs(mean - piv) < 0.051 ? 'level' : mean > piv ? 'tips right' : 'tips left', [24, 44], { align: 'left', size: 14, o: at(1), c: Math.abs(mean - piv) < 0.051 ? 'green' : 'red' });
    },
  },
  9: {
    title: 'Variance is an average square',
    beats: [
      { say: 'Five equally likely values, with mean 5. How could one number say how spread out they are?' },
      { say: 'Measure each one’s distance from the mean. The trouble: left and right always cancel, so the average is 0.' },
      { say: 'So build a square on each distance instead. A square’s area can’t be negative.' },
      { say: 'Average the five areas, and draw the answer as one square. Its area is the variance.', move: 3.6 },
      { say: 'The side of that square is the standard deviation, back in the units you started with.' },
      { say: 'Measure from some other point and the average square gets bigger, by exactly the square of how far you moved.', move: 3.6 },
      { say: 'Move the centre $c$ and stretch the values. Double the stretch, and what happens to the variance?' },
    ],
    controls: [{ id: 'c', label: '$c$', min: 2.5, max: 7.5, step: 0.1, value: 7, format: (x) => x.toFixed(1) }, { id: 's', label: 'stretch', min: 0.5, max: 1.3, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const U = 23, X = (x) => 20 + x * U, Y = 236, end = at(6), s = v.s, c = end > 0 ? tour(end, v.c, 5) : mix(5, 7, at(5)), xs = [-4, -1, 0, 1, 4].map((d) => 5 + s * d), avg = total(xs.map((x) => (x - c) ** 2)) / 5, vr = total(xs.map((x) => (x - 5) ** 2)) / 5;
      g.line([[X(-0.6), Y], [X(10.8), Y]], { c: 'soft', w: 1.5, o: at(0) }); range(0, 10).forEach((k) => g.text(String(k), [X(k), Y + 14], { size: 12, c: 'soft', o: at(0) }));
      const sq = at(2) * (1 - 0.6 * at(4) * (1 - at(5))); [...xs].sort((a, b) => Math.abs(b - c) - Math.abs(a - c)).forEach((x) => { const w = Math.abs(x - c) * U, a = Math.min(X(x), X(c)); if (w > 0.5) g.rect(a, Y - w * at(2), w, w * at(2), { c: x < c ? 'blue' : 'pink', fill: 0.3, w: 1.5, o: sq }); });
      [-4, -1, 1, 4].forEach((_, i) => { const x = [xs[0], xs[1], xs[3], xs[4]][i]; g.arrow([X(5), 40 + i * 14], [X(x), 40 + i * 14], { c: x < 5 ? 'blue' : 'pink', w: 3, upto: during(at(1), i * 0.15, 0.5 + i * 0.15), o: at(1) > 0 ? 1 - at(2) : 0 }); });
      g.line([[X(c), Y + 4], [X(c), mix(28, 60, at(2))]], { c: 'yellow', w: 2, dash: true, o: at(0) }); g.text(Math.abs(c - 5) < 0.05 ? 'mean' : 'c', [X(c), Y + 30], { size: 13, c: 'yellow', o: at(0) }); xs.forEach((x, i) => g.dot([X(x), Y], { c: 'ink', r: 6, o: during(at(0), i * 0.1, i * 0.1 + 0.5) }));
      const w = Math.sqrt(avg) * U, big = mix(Math.abs(xs[4] - c) * U, w, at(3)), bx = mix(X(c), 384 - w, at(3)); g.rect(bx, Y - big, big, big, { c: 'yellow', fill: 0.5, w: 2.5, o: at(3) }); g.text('average', [384 - w / 2, Y + 14], { size: 13, c: 'yellow', o: at(3) });
      g.tex(`\\text{average square} = ${T2(avg, 1)}`, [384, 26], { align: 'right', size: 16, c: 'yellow', o: at(3) }); g.tex(`\\text{side} = \\sqrt{${T2(avg, 1)}} = ${T2(Math.sqrt(avg), 1)}`, [384, 52], { align: 'right', size: 15, o: at(4) }); g.tex(`${T2(vr, 1)} + (${T2(c, 1)} - 5)^2 = ${T2(avg, 1)}`, [200, 284], { size: 16, o: at(5) });
    },
  },
  10: {
    title: 'Why densities use area, not height',
    beats: [
      { say: 'Waiting times in minutes, sorted into bins one minute wide. Each bar’s height is the share of waits in that bin.' },
      { say: 'Use narrower bins and the bars sink: each holds less. Any one exact time ends up with probability 0.', move: 4 },
      { say: 'So let area be the share instead. Divide each height by the width of its bin, and the shape comes back.', move: 3.4 },
      { say: 'Now narrow the bins again. The tops no longer sink. They settle onto a curve.', move: 4 },
      { say: 'That curve is the density. Its height isn’t a probability. Only area is.' },
      { say: 'The chance of waiting between 1 and 3 minutes is the area above that stretch.' },
      { say: 'Move the two ends. Bring them together, and watch the probability go to 0 while the height stays put.' },
    ],
    controls: [{ id: 'a', label: 'from', min: 0, max: 6, step: 0.1, value: 1, format: (x) => x.toFixed(1) }, { id: 'b', label: 'to', min: 0, max: 6.5, step: 0.1, value: 3, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      const F = (x) => 1 - Math.exp(-x) * (1 + x), f = (x) => x * Math.exp(-x), share = (i, w) => F((i + 1) * w) - F(i * w), a = Math.min(v.a, v.b), b = tour(at(6), Math.max(v.a, v.b), a), dens = at(2);
      const h = (i, k) => { const w = 0.5 ** k; return share(i, w) * mix(1, 1 / w, dens); }, lev = at(1) * 2 + at(3) * 2, k = Math.min(4, Math.ceil(lev)), t = k ? lev - (k - 1) : 1, w = 0.5 ** k;
      g.panel([36, 24, 344, 222], [0, 7, 0, 0.42], () => {
        range(0, Math.ceil(7 / w) - 1).forEach((i) => { const y = k ? mix(h(i >> 1, k - 1), h(i, k), t) : h(i, 0) * at(0); g.rect(i * w + 0.03 * w, 0, w * 0.94, y, { c: 'blue', fill: 0.7, w: 0, o: at(0) * (1 - 0.75 * at(5)) }); });
        g.area(f, a, b, { c: 'yellow', fill: 0.65, o: at(5) }); g.plot(f, 0, 7, { c: 'yellow', upto: at(4), w: 3.5 }); g.line([[0, 0], [7, 0]], { c: 'soft', w: 3 });
      });
      g.view(PIX, true); const X = (x) => 36 + (x * 344) / 7; range(0, 7).forEach((x) => g.text(String(x), [X(x), 260], { size: 12, c: 'soft', o: at(0) })); g.text('minutes', [208, 282], { size: 12, c: 'soft', o: at(0) * (1 - at(5)) });
      g.text(dens > 0.5 ? 'share ÷ width' : 'share of waits', [44, 14], { size: 13, c: 'soft', align: 'left', o: at(0) * Math.abs(2 * dens - 1) }); g.text(`bin width: ${['1', '0.5', '0.25', '0.125', '0.0625'][k]} min`, [380, 50], { size: 13, align: 'right', o: at(0) * (1 - at(4)) });
      g.tex(`P(${T2(a, 1)} < X < ${T2(b, 1)}) = ${T2(F(b) - F(a), 3)}`, [380, 62], { align: 'right', size: 17, c: 'yellow', o: at(5) }); g.tex(`f(${T2(a, 1)}) = ${T2(f(a), 3)}`, [380, 92], { align: 'right', size: 15, o: at(6) });
    },
  },
  11: {
    title: 'The lifetime that never ages',
    beats: [
      { say: 'A lamp can fail at any moment, but it never wears out. The curve is the chance that it’s still working after $t$ years.' },
      { say: 'It has already lasted 2 years. So everything before that is over: throw it away.' },
      { say: 'What remains of the curve starts lower down, at the chance of having got this far.' },
      { say: 'But you know it got this far. So scale the rest up until it starts at 1 again.', move: 3.4 },
      { say: 'Now slide it back to 0. It lands exactly on the original curve: an old lamp is as good as new.', move: 3.6 },
      { say: 'A lamp that wears out is different. Its rescaled curve falls below the original: age counts.', move: 3.4 },
      { say: 'Only the exponential forgets its age. Change the wear and the age, and find when old beats new.' },
    ],
    controls: [{ id: 's', label: 'age', min: 0.2, max: 4, step: 0.1, value: 2, format: (x) => x.toFixed(1) }, { id: 'k', label: 'wear', min: 0.5, max: 2, step: 0.1, value: 1.6, format: (x) => (Math.abs(x - 1) < 0.01 ? 'none' : x.toFixed(1)) }],
    draw(g, at, v) {
      const s = v.s, k = mix(1, tour(at(6), v.k, 0.6), at(5)), S = (t) => Math.exp(-((Math.max(0, t) / 2.4) ** k)), up = mix(1, 1 / S(s), at(3)), back = s * at(4);
      g.panel([36, 26, 344, 226], [0, 8, 0, 1.08], () => {
        g.line([[0, 0], [8, 0]], { c: 'soft', w: 3 }); g.line([[0, 0], [0, 1.08]], { c: 'soft', w: 3 }); g.line([[0, 1], [8, 1]], { c: 'faint', w: 1.5 });
        g.rect(0, 0, s, 1.08, { c: 'red', fill: 0.16, w: 0, o: at(1) * (1 - at(4)) }); g.line([[s, 0], [s, 1.08]], { c: 'red', w: 2, dash: true, o: at(1) });
        g.plot(S, 0, 8, { c: 'blue', w: 3.5, upto: at(0) });
        g.plot((x) => S(x + back) * up, s - back, 8, { c: 'yellow', w: 3.5, o: at(2), upto: at(2) }); g.dot([s - back, S(s) * up], { c: 'yellow', r: 6, o: at(2) });
      });
      g.view(PIX, true); const X = (t) => 36 + t * 43; range(0, 8).forEach((t) => g.text(String(t), [X(t), 266], { size: 12, c: 'soft', o: at(0) })); g.text('1', [24, 42], { size: 12, c: 'soft', o: at(0) }); g.text('years', [208, 286], { size: 12, c: 'soft', o: at(0) });
      g.text('chance a new lamp lasts', [376, 62], { size: 13, c: 'blue', align: 'right', o: at(0) }); g.text('chance the old one lasts longer', [376, 82], { size: 13, c: 'yellow', align: 'right', o: at(3) }); g.text('already past', [X(s / 2), 14], { size: 12, c: 'red', o: at(1) * (1 - at(4)) });
      g.tex(`P(T > ${T2(s, 1)} + t \\mid T > ${T2(s, 1)})`, [376, 107], { size: 15, align: 'right', c: 'yellow', o: at(4) }); const one = S(s + 1) / S(s); g.text(`one more year: new ${fix(S(1), 2)}, old ${fix(one, 2)}`, [376, 132], { size: 13, align: 'right', o: at(6) });
    },
  },
  12: {
    title: 'Why the sum of two normals is normal',
    beats: [
      { say: 'Two independent normal quantities, X across and Y up. Each dot is one pair of values.' },
      { say: 'The cloud has no corners and no favourite direction: $e^{-x^2/2} \\times e^{-y^2/2}$ depends only on the distance from the centre.' },
      { say: 'What about X + Y? Along each slanted line the sum is the same. This line is $X + Y = 1.5$.' },
      { say: 'So the chance that the sum is at most 1.5 is the share of the cloud on this side of the line.' },
      { say: 'Turn the whole picture. The round cloud looks just the same, but the line now stands upright.', move: 4 },
      { say: 'It’s now a question about one normal quantity: is it below $\\frac{1.5}{\\sqrt{2}}$? So X + Y is normal, with variance 1 + 1 = 2.' },
      { say: 'Mix them in any proportions, $aX + bY \\le c$. The line always turns upright, at distance $c/\\sqrt{a^2 + b^2}$.' },
    ],
    controls: [{ id: 'a', label: '$a$', min: -2, max: 2, step: 0.1, value: 1, format: (x) => fix(x, 1) }, { id: 'b', label: '$b$', min: 0.1, max: 2, step: 0.1, value: 1, format: (x) => fix(x, 1) }, { id: 'c', label: '$c$', min: -3, max: 3, step: 0.1, value: 1.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const a = tour(at(6), v.a, -1), { b, c } = v, len = Math.hypot(a, b), d = c / len, dir = Math.atan2(b, a), turn = -dir * at(4), rot = ([x, y]) => [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)], n = [a / len, b / len], u = [-n[1], n[0]], on = at(2), far = 9;
      g.view([-4.75, 4.75, -3.98, 3.14]); [1, 2, 3].forEach((r) => g.circle([0, 0], r, { c: 'soft', w: 1, o: 0.8 * at(1), to: 360 * at(1) }));
      const edge = [d * n[0], d * n[1]], P = (s, t) => rot([edge[0] + s * u[0] + t * n[0], edge[1] + s * u[1] + t * n[1]]); g.poly([P(-far, 0), P(far, 0), P(far, -2 * far), P(-far, -2 * far)], { c: 'blue', fill: 0.16, w: 0, o: at(3) });
      CLOUD.forEach((p, i) => { const inside = p[0] * n[0] + p[1] * n[1] <= d; g.dot(rot(p), { c: inside && at(3) > 0.3 ? 'blue' : 'soft', r: 2.6, o: during(at(0), (i / 260) * 0.7, (i / 260) * 0.7 + 0.3) }); });
      g.arrow([0, 0], rot([3.2, 0]), { c: 'green', w: 2, upto: at(0) }); g.arrow([0, 0], rot([0, 2.7]), { c: 'pink', w: 2, upto: at(0) }); const q = [rot([3.5, 0]), rot([0, 2.7])]; g.text('X', q[0], { c: 'green', size: 14, bold: true, o: at(0) * (1 - at(4)) }); g.text('Y', q[1], { c: 'pink', size: 14, bold: true, dx: 14, o: at(0) * (1 - at(4)) });
      g.line([P(-far * on, 0), P(far * on, 0)], { c: 'yellow', w: 3, o: on }); g.line([[0, 0], rot(edge)], { c: 'yellow', w: 2.5, dash: true, o: at(5) });
      g.view(PIX, true); g.rect(0, 262, 400, 38, { c: 'back', fill: 1, w: 0 }); const share = CLOUD.filter((p) => p[0] * n[0] + p[1] * n[1] <= d).length / CLOUD.length;
      g.text(`${pct(share)} of the dots`, [16, 281], { size: 13, c: 'blue', align: 'left', o: at(3) }); g.tex(`P\\left(Z \\le \\tfrac{${T2(c, 1)}}{${T2(len, 2)}}\\right) = ${T2(Phi(d), 3)}`, [386, 281], { align: 'right', size: 15, c: 'yellow', o: at(5) });
    },
  },
  13: {
    title: 'A conditional distribution is a slice',
    beats: [
      { say: 'Two quantities, X across and Y up. The brighter a square, the likelier that pair of values.' },
      { say: 'Add up each column and you get X on its own. All knowledge of Y is gone.' },
      { say: 'Add up each row and you get Y on its own.' },
      { say: 'Now you learn that $X = 7$. Only one column is still possible.' },
      { say: 'Its squares don’t add up to 1. Scale them up until they do: that’s the distribution of Y given $X = 7$.', move: 3.4 },
      { say: 'Compare it with Y on its own. Knowing X has moved it up and made it narrower.' },
      { say: 'Slide the column and change the link. When does learning X teach you nothing about Y?' },
    ],
    controls: [{ id: 'x', label: '$X$', min: 1, max: 9, step: 1, value: 7 }, { id: 'r', label: 'link', min: -0.9, max: 0.9, step: 0.1, value: 0.7, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const x = tour(at(6), v.x, v.x > 5 ? 2 : 8), r = v.r, N = 9, raw = range(1, N).map((i) => range(1, N).map((j) => { const u = (i - 5) / 1.9, w = (j - 5) / 1.9; return Math.exp(-(u * u - 2 * r * u * w + w * w) / (2 * (1 - r * r))); })), all = total(raw.map(total)), P = raw.map((c) => c.map((z) => z / all)), px = P.map(total), py = range(0, N - 1).map((j) => total(P.map((c) => c[j]))), top = Math.max(...P.flat()), i0 = Math.round(x) - 1, cond = P[i0].map((z) => z / px[i0]);
      g.view(PIX, true); const S = 21, X = 46, Y = 20, sx = (i) => X + i * S, sy = (j) => Y + (N - 1 - j) * S;
      P.forEach((c, i) => c.forEach((z, j) => { const o = during(at(0), (i + j) / 30, (i + j) / 30 + 0.4), dim = i === i0 ? 1 : 1 - 0.8 * at(3); g.rect(sx(i) + 1, sy(j) + 1, S - 2, S - 2, { c: 'faint', fill: 0.5, w: 0, o }); g.rect(sx(i) + 1, sy(j) + 1, S - 2, S - 2, { c: i === i0 && at(3) > 0.4 ? 'yellow' : 'blue', fill: 0.05 + 0.95 * Math.sqrt(z / top), w: 0, o: o * dim }); }));
      g.rect(sx(i0), Y, S, N * S, { c: 'yellow', fill: 0, w: 2, o: at(3) }); range(1, N).forEach((k) => g.text(String(k), [34, sy(k - 1) + S / 2], { size: 12, c: 'soft', o: at(0) }));
      const base = Y + N * S + 62; px.forEach((z, i) => { const h = z * 185 * at(1); g.rect(sx(i) + 2, base - h, S - 4, h, { c: 'green', fill: i === i0 ? 0.95 : 0.8, w: 0, o: at(1) * (i === i0 ? 1 : 1 - 0.6 * at(3)) }); g.text(String(i + 1), [sx(i) + S / 2, base + 12], { size: 12, c: 'soft', o: at(1) }); });
      const L = 262, W = 270; py.forEach((z, j) => g.rect(L, sy(j) + 2, z * W * at(2), S - 4, { c: 'pink', fill: 0.55, w: at(4) > 0 ? 1.5 : 0, o: at(2) })); cond.forEach((z, j) => { const t = at(4), a = P[i0][j]; g.rect(mix(sx(i0), L, during(t, 0, 0.5)), sy(j) + 5, mix(a, z, during(t, 0.4, 1)) * W, S - 10, { c: 'yellow', fill: 0.95, w: 0, o: t }); });
      g.text('Y on its own', [L, 232], { size: 13, c: 'pink', align: 'left', o: at(2) }); g.text(`Y given X = ${i0 + 1}`, [L, 252], { size: 13, c: 'yellow', align: 'left', o: at(4) }); g.text('X on its own', [X, Y + N * S + 14], { size: 13, c: 'green', align: 'left', o: at(1) });
      const mean = total(cond.map((z, j) => z * (j + 1))); g.tex(`E[Y \\mid X{=}${i0 + 1}] = ${T2(mean, 1)}`, [L, 278], { size: 14, align: 'left', o: at(5) }); g.line([[L - 4, sy(mean - 1) + S / 2], [L + 118, sy(mean - 1) + S / 2]], { c: 'ink', w: 1.5, dash: true, o: at(5), upto: at(5) });
    },
  },
  14: {
    title: 'Covariance is an average rectangle',
    beats: [
      { say: 'Seven points. X and Y seem to rise together, but how strongly? We want one number.' },
      { say: 'Draw axes through the average point. Now each point is a deviation left or right, and up or down.' },
      { say: 'Each point spans a rectangle with the centre. Its area is one deviation times the other.' },
      { say: 'Up and right, or down and left, counts as positive. The other two corners count as negative.' },
      { say: 'Pile up the blue and take away the red. The average is the covariance.', move: 3.4 },
      { say: 'Its size depends on the units. Divide by both standard deviations, and you get the correlation, between −1 and 1.' },
      { say: 'Drag the two ringed points. Can one single point turn the correlation negative?' },
    ],
    view: [-1.2, 12.8, -0.9, 9.6],
    state: { p: [8, 7], q: [2, 2] },
    drag: [{ at: (v) => v.p, set: (v, p) => { v.p = [Math.round(clamp(p[0], 0, 8.6) * 10) / 10, Math.round(clamp(p[1], 0, 9) * 10) / 10]; } }, { at: (v) => v.q, set: (v, p) => { v.q = [Math.round(clamp(p[0], 0, 8.6) * 10) / 10, Math.round(clamp(p[1], 0, 9) * 10) / 10]; } }],
    draw(g, at, v) {
      const pts = [v.p, v.q, [1, 3], [2.5, 6], [6, 2.5], [5, 6], [6.5, 5]], n = 7, m = [0, 1].map((k) => total(pts.map((p) => p[k])) / n), prod = pts.map((p) => (p[0] - m[0]) * (p[1] - m[1])), pos = total(prod.filter((x) => x > 0)) / n, neg = -total(prod.filter((x) => x < 0)) / n, sd = [0, 1].map((k) => Math.sqrt(total(pts.map((p) => (p[k] - m[k]) ** 2)) / n)), cov = pos - neg;
      g.line([[-0.3, 0], [8.8, 0]], { c: 'soft', w: 1.5, o: at(0) * (1 - 0.7 * at(1)) }); g.line([[0, -0.3], [0, 9.2]], { c: 'soft', w: 1.5, o: at(0) * (1 - 0.7 * at(1)) });
      g.line([[m[0] - 9 * at(1), m[1]], [Math.min(8.8, m[0] + 9 * at(1)), m[1]]].map(([x, y]) => [Math.max(-0.3, x), y]), { c: 'yellow', w: 2, o: at(1) }); g.line([[m[0], Math.max(-0.3, m[1] - 9 * at(1))], [m[0], Math.min(9.2, m[1] + 9 * at(1))]], { c: 'yellow', w: 2, o: at(1) });
      pts.forEach((p, i) => { const t = during(at(2), i * 0.08, i * 0.08 + 0.5), w = (p[0] - m[0]) * t, h = (p[1] - m[1]) * t; const lit = during(at(3), i * 0.1, i * 0.1 + 0.4); g.rect(m[0], m[1], w, h, { c: lit < 0.3 ? 'soft' : prod[i] > 0 ? 'blue' : 'red', fill: 0.3 + 0.5 * Math.sin(Math.PI * lit), w: 1.5, o: at(2) > 0 ? 1 - 0.45 * at(4) : 0 }); });
      pts.forEach((p, i) => g.dot(p, { c: 'ink', r: 5.5, o: during(at(0), i * 0.08, i * 0.08 + 0.4) }));
      const k = 1.2, X = 9.9, H = (x) => Math.min(8.2, x * k) * at(4); g.rect(X, 0, 0.9, H(pos), { c: 'blue', fill: 0.85, w: 0, o: at(4) }); g.rect(X + 1.3, H(pos) - H(neg), 0.9, H(neg), { c: 'red', fill: 0.85, w: 0, o: at(4) }); g.line([[X, H(pos) - H(neg)], [X + 2.2, H(pos) - H(neg)]], { c: 'yellow', w: 2.5, o: at(4) });
      g.view(PIX, true); g.text('+', [326, 286], { size: 14, c: 'blue', bold: true, o: at(4) }); g.text('−', [364, 286], { size: 14, c: neg > pos ? 'ink' : 'red', bold: true, o: at(4) }); g.tex(`\\text{Cov} = ${T2(cov, 2)}`, [388, 20], { align: 'right', size: 16, c: 'yellow', o: at(4) }); g.tex(`\\rho = \\frac{${T2(cov, 2)}}{${T2(sd[0], 2)} \\times ${T2(sd[1], 2)}} = ${T2(cov / (sd[0] * sd[1] || 1), 2)}`, [388, 50], { align: 'right', size: 14, o: at(5) }); if (at(6) > 0) { g.view([-1.2, 12.8, -0.9, 9.6]); [v.p, v.q].forEach((p) => g.dot(p, { c: 'yellow', r: 9, ring: true, o: at(6) })); }
    },
  },
  15: {
    title: 'Averaging in two stages',
    beats: [
      { say: 'Marks from three classes of different sizes. Each dot is one pupil.' },
      { say: 'If you know nothing about a pupil, the best guess is the overall average, 56.' },
      { say: 'If you know the class, guess that class’s average instead. This guess, $E[Y \\mid X]$, depends on which class you hear.' },
      { say: 'Replace every pupil by their class average. The overall average hasn’t moved: $E[E[Y \\mid X]] = E[Y]$.', move: 3.4 },
      { say: 'What did it lose? The spread inside the classes. What is left is only the spread between them.' },
      { say: 'The two variances add up to the whole: $\\operatorname{Var}(Y) = E[\\operatorname{Var}(Y \\mid X)] + \\operatorname{Var}(E[Y \\mid X])$.' },
      { say: 'Set how far apart the classes are, and how scattered inside. When is knowing the class worthless?' },
    ],
    controls: [{ id: 'g', label: 'apart', min: 0, max: 1.5, step: 0.05, value: 1, format: (x) => x.toFixed(2) }, { id: 's', label: 'scatter', min: 0, max: 1.5, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const apart = tour(at(6), v.g, 0), size = [10, 6, 4], mid = [-10, 5, 17.5].map((x) => 56 + x * apart), dev = [[-13, -9, -7, -4, -1, 1, 4, 7, 9, 13], [-11, -7, -2, 2, 7, 11], [-9, -3, 3, 9]], cols = ['blue', 'green', 'pink'], within = total(dev.map((d) => total(d.map((x) => (x * v.s) ** 2)))) / 20, between = total(size.map((n, i) => n * (mid[i] - 56) ** 2)) / 20, Y = (y) => 252 - (y - 20) * 3;
      g.view(PIX, true); const fold = at(3) * (1 - at(4)) + 0; let k = 0;
      [20, 40, 60, 80].forEach((y) => { g.line([[40, Y(y)], [274, Y(y)]], { c: 'faint', w: 1, o: at(0) }); g.text(String(y), [28, Y(y)], { size: 12, c: 'soft', o: at(0) }); });
      size.forEach((n, i) => { const x0 = [50, 158, 226][i], w = n * 9.6; dev[i].forEach((d, j) => { const x = x0 + (j + 0.5) * 9.6, y = mid[i] + d * v.s, show = during(at(0), k / 34, k / 34 + 0.4); k++; g.line([[x, Y(y)], [x, Y(mid[i])]], { c: cols[i], w: 1.5, o: 0.7 * at(4) }); g.dot([x, Y(mix(y, mid[i], fold))], { c: cols[i], r: 4.2, o: show }); }); g.line([[x0, Y(mid[i])], [x0 + w, Y(mid[i])]], { c: cols[i], w: 4, o: at(2), upto: at(2) }); g.line([[x0 + w / 2, Y(56)], [x0 + w / 2, Y(mid[i])]], { c: 'yellow', w: 3, o: at(4) }); g.text(`class ${i + 1}`, [x0 + w / 2, 268], { size: 12, c: cols[i], o: at(0) }); });
      g.line([[44, Y(56)], [274, Y(56)]], { c: 'yellow', w: 2.5, dash: true, o: at(1), upto: at(1) }); g.text('average 56', [46, Y(56) - 10], { size: 12, c: 'yellow', align: 'left', o: at(1) * (1 - at(4)) });
      const u = 190 / Math.max(280, within + between), hw = within * u, hb = between * u, B = 252; g.rect(306, B - hw * at(4), 44, hw * at(4), { c: 'soft', fill: 0.8, w: 0, o: at(4) }); g.rect(306, B - hw - hb * at(4), 44, hb * at(4), { c: 'yellow', fill: 0.85, w: 0, o: at(4) });
      g.text(`inside ${fix(within, 0)}`, [328, 268], { size: 13, c: 'soft', o: at(4) }); g.text(`between ${fix(between, 0)}`, [328, 285], { size: 13, c: 'yellow', o: at(4) }); g.text(`Var(Y) = ${fix(within + between, 0)}`, [388, 40], { size: 14, align: 'right', bold: true, o: at(5) }); g.text(`class explains ${pct(within + between ? between / (within + between) : 0)}`, [388, 18], { size: 13, align: 'right', c: 'yellow', o: at(6) });
    },
  },
  16: {
    title: 'Stretching an axis thins the density',
    beats: [
      { say: 'X is uniform between 0 and 1. Cut it into 10 blocks, each holding a tenth of the probability.' },
      { say: 'Let $Y = X^2$. Every value of X travels to its square on the lower axis.', move: 3.6 },
      { say: 'Near 0 the lines crowd together. Near 1 they spread apart. The rule stretches some places and squeezes others.' },
      { say: 'Each block keeps its tenth of probability but has to fit its new width. So where it’s squeezed, it grows tall.', move: 3.6 },
      { say: 'If the width is multiplied by the slope $2x$, the height is divided by it.' },
      { say: 'So $f_Y(y) = f_X(x) \\div |g\'(x)|$. For squares of a uniform, that’s $\\frac{1}{2\\sqrt{y}}$.' },
      { say: 'Change the power in $Y = X^p$. Which power leaves the density flat, and which piles it up at 1?' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.3, max: 3, step: 0.1, value: 2, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      const p = tour(at(6), v.p, 0.5); g.view(PIX, true); const X = (x) => 34 + x * 332, G = (x) => x ** p, top = 84, low = 252, unit = 34, m = at(3);
      range(0, 9).forEach((i) => { const a = i / 10, b = a + 0.1, c = i % 2 ? 'blue' : 'green'; g.rect(X(a) + 1, top - unit, 31, unit, { c, fill: 0.75, w: 0, o: during(at(0), i * 0.06, i * 0.06 + 0.4) * (1 - 0.65 * m) }); const l = mix(a, G(a), m), r = mix(b, G(b), m), h = (0.1 / (r - l)) * unit, hc = Math.min(h, 132), y = mix(top, low, m); if (m > 0) g.rect(X(l) + 0.5, y - hc, Math.max(0.8, X(r) - X(l) - 1), hc, { c, fill: 0.85, w: 0 }); });
      g.line([[34, top + 1], [366, top + 1]], { c: 'soft', w: 2, o: at(0) }); g.line([[34, low + 1], [366, low + 1]], { c: 'soft', w: 2, o: at(1) }); range(0, 10).forEach((i) => { const a = i / 10, lines = at(1) * (1 - 0.75 * m); g.line([[X(a), top + 2], [X(G(a)), low]], { c: i === 0 || i === 10 ? 'soft' : 'yellow', w: 1.5, upto: at(1), o: lines }); g.dot([X(G(a)), low + 1], { c: 'yellow', r: 3, o: during(at(1), 0.8, 1) }); });
      const bump = at(2) * (1 - m); g.text('squeezed', [80, low + 16], { size: 13, c: 'red', o: bump }); g.text('stretched', [318, low + 16], { size: 13, c: 'red', o: bump }); [0, 1].forEach((k) => { g.text(String(k), [X(k), top + 14], { size: 12, c: 'soft', o: at(0) * (1 - at(1)) }); g.text(String(k), [X(k), low + 15], { size: 12, c: 'soft', o: at(1) }); }); g.text('X', [18, top], { size: 14, bold: true, o: at(0) }); g.text('Y', [18, low], { size: 14, bold: true, o: at(1) });
      const f = (y) => (1 / p) * y ** (1 / p - 1), sl = (x) => p * x ** (p - 1); g.panel([34, 116, 332, 137], [0, 1, 0, 137 / unit], () => g.plot(f, 0.0005, 1, { c: 'yellow', w: 3, upto: at(5), o: at(5), n: 300 }));
      const x = 0.8; g.tex(`\\text{at } x = 0.8:\\ \\text{slope } ${T2(sl(x), 2)},\\ \\text{height } \\tfrac{1}{${T2(sl(x), 2)}} = ${T2(1 / sl(x), 2)}`, [200, 284], { size: 14, o: at(4) }); g.tex(p === 2 ? 'f_Y(y) = \\frac{1}{2\\sqrt{y}}' : `Y = X^{${T2(p, 1)}}`, [360, 26], { align: 'right', size: 15, c: 'yellow', o: at(5) });
    },
  },
  17: {
    title: 'Adding random numbers: flip and slide',
    beats: [
      { say: 'Two loaded dice, blue and pink. How likely is each total?' },
      { say: 'For a total of 4, blue’s 1 needs pink’s 3, 2 needs 2, and 3 needs 1. As one goes up, its partner goes down.' },
      { say: 'So turn the pink bars back to front. Now every pair of partners stands in one column.', move: 3.4 },
      { say: 'Multiply each blue bar by its partner, and add. That’s one bar of the answer: $P(X + Y = 4)$.' },
      { say: 'For the next total, slide pink one step to the right. Different partners meet, and another bar appears.' },
      { say: 'Slide it all the way across. The overlap traces out the whole distribution of the sum.', move: 5 },
      { say: 'This is convolution: $\\sum_k P(X = k)\\,P(Y = s - k)$. Slide it, load the dice, and find the likeliest total.' },
    ],
    controls: [{ id: 's', label: 'total', min: 2, max: 12, step: 1, value: 12 }, { id: 'w', label: 'loading', min: -0.4, max: 0.4, step: 0.05, value: 0.2, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true); const load = (w) => { const z = range(1, 6).map((k) => Math.exp(w * (k - 3.5))); return z.map((x) => x / total(z)); }, a = load(v.w), b = load(-0.25), W = 26, X0 = 102, X = (k) => X0 + (k - 1) * W, end = at(6) > 0, s = end ? tour(at(6), v.s, v.s > 6 ? 4 : 11) : mix(mix(4, 5, at(4)), 12, at(5)), H = 150, by = 104, py = 184, flip = at(2);
      const sum = convolve(a, b), pos = (k) => mix(k, s - k, flip); g.line([[12, by + 1], [388, by + 1]], { c: 'soft', w: 1.5, o: at(0) });
      const S = Math.round(s), near = 1 - Math.min(1, Math.abs(s - S) * 3); range(1, 6).forEach((k) => { const partner = S - k, live = partner >= 1 && partner <= 6; if (live) g.rect(X(k) - W / 2 + 1, 36, W - 2, py - 36, { c: 'yellow', fill: 0.13, w: 0, o: during(flip, 0.6, 1) * near * (at(2) > 0 ? 1 : 0) }); });
      range(1, 6).forEach((k) => { g.rect(X(k) - 11, by - a[k - 1] * H * at(0), 22, a[k - 1] * H * at(0), { c: 'blue', fill: 0.85, w: 0, o: at(0) }); g.text(String(k), [X(k), by - a[k - 1] * H - 9], { size: 12, c: 'blue', o: at(0) }); const x = X(pos(k)); if (x < 6 || x > 394) return; g.rect(x - 11, by + 4, 22, b[k - 1] * H * at(0), { c: 'pink', fill: 0.85, w: 0, o: at(0) }); g.text(String(k), [x, by + 13 + b[k - 1] * H], { size: 12, c: 'pink', o: at(0) }); });
      if (at(1) > 0 && flip < 0.5) range(1, 3).forEach((k) => g.line([[X(k), by - 6], [X(4 - k), by + 9]], { c: 'yellow', w: 2.5, upto: during(at(1), k * 0.15, 0.4 + k * 0.15), o: 1 - flip * 2 }));
      const base = 268, done = at(3) > 0, hs = 330; range(2, 12).forEach((t) => { const o = end ? 1 : t === 4 ? at(3) : t === 5 ? at(4) : at(5) > 0 && (t <= 3 ? during(at(5), 0, 0.1) : s >= t - 0.4 ? 1 : 0); const h = sum[t - 2] * hs; g.rect(104 + (t - 2) * 25, base - h * o, 21, h * o, { c: t === S && done ? 'yellow' : 'green', fill: 0.85, w: 0, o }); g.text(String(t), [114.5 + (t - 2) * 25, base + 12], { size: 12, c: 'soft', o: at(3) }); });
      g.line([[100, base + 1], [380, base + 1]], { c: 'soft', w: 1.5, o: at(3) }); g.text('total', [84, base + 12], { size: 12, c: 'soft', align: 'right', o: at(3) }); g.tex(`P(X + Y = ${S}) = ${T2(sum[S - 2] ?? 0, 3)}`, [384, 20], { align: 'right', size: 16, c: 'yellow', o: done ? at(3) : 0 });
    },
  },
  18: {
    title: 'Will the family name die out?',
    beats: [
      { say: 'Each person has 0, 1 or 2 children, with chances 0.25, 0.25 and 0.5. Starting from one person, does the line die out?' },
      { say: 'Say one line dies out with chance $s$. With two children, both must fail: $s^2$. Average over the family sizes: $G(s)$.' },
      { say: 'Start at 0. The chance the line is gone after one generation is $G(0) = 0.25$.' },
      { say: 'Feed that back in. Across to the diagonal, up to the curve: gone within two generations.' },
      { say: 'Keep feeding it in. The steps climb, and stop where the curve meets the diagonal.', move: 4.5 },
      { say: 'There $s = G(s)$: the chance of ever dying out, here 0.5. They meet before 1 because the average family, the slope at 1, is above 1.' },
      { say: 'Change the chances of 0 and 2 children. When does the crossing slide all the way to certain extinction?' },
    ],
    controls: [{ id: 'a', label: 'none', min: 0.02, max: 0.5, step: 0.01, value: 0.25, format: pct }, { id: 'c', label: 'two', min: 0.02, max: 0.5, step: 0.01, value: 0.5, format: pct }],
    draw(g, at, v) {
      const a = tour(at(6), v.a, 0.5), c = Math.min(v.c, 1 - a), b = 1 - a - c, G = (s) => a + b * s + c * s * s, root = a >= c ? 1 : a / c, end = at(6);
      g.view(PIX, true); const X = (s) => 44 + s * 218, Y = (s) => 256 - s * 218, P = (x, y) => [X(x), Y(y)];
      g.line([P(0, 1), P(0, 0), P(1, 0)], { c: 'soft', w: 1.5, o: at(0) }); g.line([P(0, 0), P(1, 1)], { c: 'soft', w: 2, o: at(1) }); g.line(range(0, 60).map((i) => P(i / 60, G(i / 60))), { c: 'blue', w: 3.5, upto: at(1), o: at(1) }); [0, 0.5, 1].forEach((k) => { g.text(String(k), [X(k), 270], { size: 12, c: 'soft', o: at(1) }); if (k) g.text(String(k), [32, Y(k)], { size: 12, c: 'soft', o: at(1) }); });
      const path = [P(0, 0), P(0, G(0))]; let s = G(0); const mark = [s]; for (let i = 0; i < 30; i++) { path.push(P(s, s), P(s, G(s))); s = G(s); mark.push(s); } const legs = path.length - 1, done = end > 0 ? 1 : (at(2) + 2 * at(3) + (legs - 3) * at(4)) / legs; g.line(path, { c: 'yellow', w: 2.5, upto: done, o: at(2) });
      g.dot(P(root, root), { c: 'red', r: 7, o: at(5) }); g.line([P(root, root), P(root, 0)], { c: 'red', w: 2, dash: true, upto: at(5), o: at(5) });
      const kids = [[0, a], [1, b], [2, c]]; kids.forEach(([k, p], i) => { const y = 66 + i * 38, o = during(at(0), i * 0.2, i * 0.2 + 0.5); g.dot([304, y], { c: 'ink', r: 5, o }); range(1, k).forEach((j) => { const q = [338, y + (k === 1 ? 0 : j === 1 ? -9 : 9)]; g.line([[309, y], q], { c: 'soft', w: 2, o }); g.dot(q, { c: 'green', r: 5, o }); }); g.text(fix(p, 2), [386, y], { size: 13, align: 'right', o }); }); g.text('children', [386, 38], { size: 13, c: 'soft', align: 'right', o: at(0) });
      g.text(`after 1: ${fix(mark[0], 3)}`, [386, 186], { size: 13, align: 'right', c: 'yellow', o: at(2) }); g.text(`after 2: ${fix(mark[1], 3)}`, [386, 206], { size: 13, align: 'right', c: 'yellow', o: at(3) }); g.text(`in the end: ${fix(root, 3)}`, [386, 228], { size: 13, align: 'right', c: 'red', bold: true, o: at(5) }); g.text(`mean family ${fix(b + 2 * c, 2)}`, [386, 250], { size: 13, align: 'right', o: at(5) }); g.tex('G(s)', P(0.62, G(0.62) + (a >= c ? 0.12 : -0.14)), { c: 'blue', size: 15, o: at(1) * (1 - at(3)) }); g.text('chance that one child’s line dies out', [162, 288], { size: 12, c: 'soft', o: at(1) });
    },
  },
  19: {
    title: 'How far can an average let you go?',
    beats: [
      { say: 'Twenty blocks, each a twentieth of the probability. No value is negative, and the average is 3.' },
      { say: 'How much of it can lie at 6 or beyond? Here it’s 3 blocks. With only the average to go on, what is the most it could be?' },
      { say: 'Slide every block left as far as it’ll go without crossing the line: to 6 if it’s beyond, to 0 if not.', move: 3.6 },
      { say: 'Moving left can only lower the average. So 6 times the share beyond is at most the old average, 3.' },
      { say: 'That’s Markov’s inequality: $P(X \\ge a) \\le \\frac{E[X]}{a}$, here $\\frac{3}{6} = 0.5$.' },
      { say: 'Could the bound be smaller? No. Move blocks from 0 to 6 until the average is 3 again: exactly half are at 6.', move: 3.6 },
      { say: 'Move the line. Far out the bound gets small. Close in it says nothing at all.' },
    ],
    controls: [{ id: 'a', label: '$a$', min: 2, max: 10, step: 0.5, value: 6, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      const a = tour(at(6), v.a, v.a > 5 ? 2.5 : 9); g.view(PIX, true); const X = (x) => 40 + x * 32, base = 214, end = at(6) > 0, h = 15, beyond = BLOCKS.filter((x) => x >= a).length, lift = Math.max(0, Math.min(20, (3 * 20) / a) - beyond), seen = {}, tot = {};
      const place = (vals) => { const c = {}; return vals.map((x) => { const k = x.toFixed(2); c[k] = (c[k] ?? 0) + 1; return [x, c[k] - 1]; }); }, A = place(BLOCKS), B = place(BLOCKS.map((x) => (x >= a ? a : 0))), D = place(BLOCKS.map((x, i) => (x >= a || i < Math.round(lift) ? a : 0)));
      g.line([[24, base + 1], [376, base + 1]], { c: 'soft', w: 2, o: at(0) }); range(0, 10).forEach((k) => g.text(String(k), [X(k), base + 14], { size: 12, c: 'soft', o: at(0) }));
      const now = [], W = 26; BLOCKS.forEach((x, i) => { const show = during(at(0), i / 40, i / 40 + 0.4), two = at(5), p = end ? A[i] : mix(mix(A[i], B[i], at(2)), D[i], two); now.push(p[0]); const hh = Math.min(h, 170 / 20), H = end ? h : mix(mix(h, hh, at(2)), Math.min(h, 170 / 14), two); g.rect(X(p[0]) - W / 2, base - (p[1] + 1) * H - 50 * (1 - show), W, H - 2, { c: p[0] >= a - 0.05 && at(1) > 0.4 ? 'yellow' : 'blue', fill: 0.85, w: 0, o: show }); });
      g.line([[X(a) - 16, base], [X(a) - 16, 34]], { c: 'red', w: 2.5, dash: true, o: at(1), upto: at(1) }); g.text(`a = ${fix(a, a % 1 ? 1 : 0)}`, [X(a) - 16, 22], { size: 13, c: 'red', o: at(1) });
      const mean = total(now) / 20; g.poly([[X(mean), base + 24], [X(mean) - 9, base + 40], [X(mean) + 9, base + 40]], { c: 'green', fill: 0.95, w: 0, o: at(0) }); g.text(`average ${fix(mean, 1)}`, [X(mean) + 16, base + 34], { size: 13, c: 'green', align: 'left', o: at(0) });
      g.text(`${beyond} of 20 beyond`, [24, 280], { size: 13, c: 'yellow', align: 'left', o: at(1) * (1 - (end ? 0 : at(5))) }); g.tex(`P(X \\ge ${T2(a, a % 1 ? 1 : 0)}) \\le \\tfrac{3}{${T2(a, a % 1 ? 1 : 0)}} = ${T2(3 / a, 2)}${3 / a >= 1 ? '\\ \\text{(no use)}' : ''}`, [384, 280], { align: 'right', size: 15, o: at(4) }); g.tex('6 \\times P(X \\ge 6) \\le 3', [384, 256], { align: 'right', size: 15, o: at(3) * (1 - at(4)) });
    },
  },
  20: {
    title: 'What the law of large numbers doesn’t say',
    beats: [
      { say: 'Roll a die over and over, and plot the average so far. At first it swings about.' },
      { say: 'Keep going to 400 rolls. It settles close to 3.5.', move: 4 },
      { say: 'Was that luck? Here are twelve separate runs. They all start wild, and all are drawn in.' },
      { say: 'Pick any band around 3.5, however narrow. Go far enough right and nearly every run is inside it.' },
      { say: 'How fast? The usual distance from 3.5 after $n$ rolls is $\\frac{\\sigma}{\\sqrt{n}}$. Four times the rolls, half the distance.' },
      { say: 'But look at the total, less what you’d expect. It isn’t pulled back at all: it wanders further and further out.', move: 3.6 },
      { say: 'So bad luck isn’t cancelled later. It’s swamped. Change the band, and see how many rolls it needs.' },
    ],
    controls: [{ id: 'e', label: 'band', min: 0.1, max: 1, step: 0.05, value: 0.4, format: (x) => `±${x.toFixed(2)}` }, { id: 'n', label: 'rolls', min: 10, max: 400, step: 10, value: 400 }],
    draw(g, at, v) {
      const end = at(6), e = v.e, n = Math.max(2, Math.round(end > 0 ? tour(end, v.n, 20) : mix(30 * at(0), 400, at(1)))), split = at(5), top = mix(236, 134, split), every = n > 100 ? 2 : 1, some = (from) => range(0, Math.floor((n - from) / every)).map((i) => from + i * every), avg = (r) => some(1).map((k) => [k, RUNS[r][k] / k + 3.5]), sd = Math.sqrt(35 / 12), out = range(0, 11).filter((r) => Math.abs(RUNS[r][n] / n) > e).length;
      g.panel([40, 20, 344, top], [0, 400, 1.2, 5.8], () => {
        g.rect(0, 3.5 - e, 400, 2 * e, { c: 'green', fill: 0.22, w: 0, o: at(3) }); g.line([[0, 3.5], [400, 3.5]], { c: 'soft', w: 1.5, dash: true, o: at(0) });
        if (at(2) > 0) range(1, 11).forEach((r) => g.line(avg(r), { c: 'blue', w: 1.5, o: 0.6 * during(at(2), r * 0.05, r * 0.05 + 0.4) })); g.line(avg(0), { c: 'yellow', w: 2.5, o: at(0) });
        [1, -1].forEach((s) => g.plot((x) => 3.5 + (s * sd) / Math.sqrt(x), 0.5, 400, { c: 'red', w: 2.5, upto: at(4), o: at(4) }));
      });
      if (split > 0) g.panel([40, 176, 344, 86], [0, 400, -80, 80], () => { g.line([[0, 0], [400, 0]], { c: 'soft', w: 1.5, dash: true, o: split }); range(0, 11).forEach((r) => g.line(some(0).map((k) => [k, RUNS[r][k]]), { c: r ? 'blue' : 'yellow', w: r ? 1.5 : 2.5, o: split * (r ? 0.6 : 1), upto: split })); [1, -1].forEach((s) => g.plot((x) => s * sd * Math.sqrt(x), 0, 400, { c: 'red', w: 2.5, upto: split, o: split })); });
      g.view(PIX, true); [2, 3, 4, 5].forEach((y) => g.text(String(y), [27, 20 + ((5.8 - y) / 4.6) * top], { size: 12, c: 'soft', o: at(0) })); g.text('average so far', [380, 30], { size: 13, align: 'right', o: at(0) }); g.text('total, less 3.5 a roll', [46, 184], { size: 13, align: 'left', o: during(split, 0.5, 1) }); g.text('0', [27, 219], { size: 12, c: 'soft', o: split });
      [100, 200, 300, 400].forEach((x) => g.text(String(x), [40 + x * 0.86 - (x === 400 ? 6 : 0), 271], { size: 12, c: 'soft', o: at(0) })); g.text(end > 0 ? `${12 - out} of 12 inside the band after ${n} rolls` : 'rolls', [40 + 172, 291], { size: 12, c: end > 0 ? 'green' : 'soft', o: at(0) });
    },
  },
  21: {
    title: 'Why the bell curve keeps turning up',
    beats: [
      { say: 'A badly loaded die: mostly 1s and 6s. Its shape is nothing like a bell.' },
      { say: 'Add two rolls. For each value of the first, lay down a shrunken, shifted copy of the second. That’s the total.', move: 3.6 },
      { say: 'Add more. By 8 rolls the total has moved right and spread out, and the gaps have filled in.', move: 4 },
      { say: 'To compare shapes fairly, slide the centre to 0 and measure in standard deviations.', move: 3.4 },
      { say: 'Now it barely changes as we go on to 30 rolls. The curve $e^{-z^2/2}$ fits.', move: 3.6 },
      { say: 'Start again with a different, lopsided die. Its shape washes out too. Only the mean and the spread survive.', move: 5.5 },
      { say: 'That’s the central limit theorem. Change the die and the rolls. Which die takes longest to look like a bell?' },
    ],
    controls: [{ id: 'n', label: 'rolls', min: 1, max: 30, step: 1, value: 30 }, { id: 'd', label: 'lopsided', min: 0, max: 1, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const end = at(6), again = at(5), n = end > 0 ? tour(end, v.n, 1) : again > 0 ? (again < 0.35 ? mix(30, 1, again / 0.35) : 30 ** ((again - 0.35) / 0.65)) : mix(mix(mix(1, 2, at(1)), 8, at(2)), 30, at(4)), lop = end > 0 ? v.d : during(again, 0, 0.35), u = at(3);
      const die = [0.4, 0.1, 0.05, 0.05, 0.1, 0.3].map((p, i) => mix(p, [0.7, 0.15, 0.05, 0.04, 0.03, 0.03][i], lop)), mu = total(die.map((p, i) => p * (i + 1))), sd = Math.sqrt(total(die.map((p, i) => p * (i + 1 - mu) ** 2)));
      const lo = Math.floor(n), hi = Math.ceil(n), dist = [[1]]; for (let k = 1; k <= hi; k++) dist.push(convolve(dist[k - 1], die)); const dens = (k, z) => { const s = sd * Math.sqrt(k); return (dist[k][Math.round(z * s + k * mu) - k] ?? 0) * s; };
      const unit = 7, c = mix(30 + n * mu * unit, 200, u), s = mix(unit * sd * Math.sqrt(n), 48, u), A = mix(2600, 19000, u), base = 250, H = (px) => { const z = (px - c) / s; return (mix(dens(lo, z), dens(hi, z), n - lo) * A) / s; };
      g.view(PIX, true); g.line([[20, base + 1], [380, base + 1]], { c: 'soft', w: 1.5, o: at(0) }); const xs = range(0, 720).map((i) => 20 + i / 2); g.poly([[20, base], ...xs.map((x) => [x, base - H(x) * at(0)]), [380, base]], { c: 'blue', fill: 0.75, w: 0, o: at(0) });
      const raw = 1 - during(u, 0, 0.5), std = during(u, 0.5, 1); [1, 6, 10, 20, 30, 40, 48].forEach((k) => g.text(String(k), [30 + k * unit, base + 15], { size: 12, c: 'soft', o: at(0) * raw })); [-3, -2, -1, 0, 1, 2, 3].forEach((k) => g.text(whole(k), [200 + k * 48, base + 15], { size: 12, c: 'soft', o: std }));
      g.line(range(0, 120).map((i) => { const z = -3.7 + (7.4 * i) / 120; return [200 + z * 48, base - (bell(z) * 19000) / 48]; }), { c: 'yellow', w: 3, upto: at(4), o: at(4) }); g.text(u > 0.5 ? 'standard deviations from the mean' : 'total', [200, 285], { size: 12, c: 'soft', o: at(0) * Math.abs(2 * u - 1) }); g.text(`${Math.round(n)} roll${Math.round(n) > 1 ? 's' : ''}`, [376, 24], { size: 16, bold: true, align: 'right', o: at(0) }); g.tex('\\tfrac{1}{\\sqrt{2\\pi}}\\, e^{-z^2/2}', [24, 28], { size: 16, c: 'yellow', align: 'left', o: at(4) });
    },
  },
  22: {
    title: 'Unlikely each time, yet never finished',
    beats: [
      { say: 'Pick a point at random between 0 and 1, and keep it. At each step a block lights up. We record 1 if it covers the point, else 0.' },
      { say: 'The first block covers everything. Then each half in turn, then each quarter, then each eighth.', move: 4.5 },
      { say: 'The blocks keep shrinking, so the chance of a 1 goes to 0. That’s convergence in probability.', move: 3.4 },
      { say: 'Now watch what one fixed point records. Every sweep passes over it once, so the 1s get rarer.' },
      { say: 'But they never stop. No point’s record ever settles at 0: there is no almost sure convergence.', move: 3.6 },
      { say: 'Change one thing: keep every block at the left end. Same widths, same chances, yet now each point’s 1s do stop.', move: 3.6 },
      { say: 'Move the point and the step. Which points hold out longest in the second version?' },
    ],
    controls: [{ id: 'w', label: 'point', min: 0.01, max: 0.99, step: 0.01, value: 0.3, format: (x) => x.toFixed(2) }, { id: 'n', label: 'step', min: 1, max: 63, step: 1, value: 40 }, { id: 'l', label: 'blocks', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'left' : 'sweep') }],
    draw(g, at, v) {
      const end = at(6), left = end > 0 ? v.l : at(5), w = v.w, lit = (n) => { const j = Math.floor(Math.log2(n) + 1e-9), s = 2 ** -j; return [(n - 2 ** j) * s * (1 - left), s, j]; }, n = Math.round(end > 0 ? tour(end, v.n, 5) : at(5) > 0 ? mix(63, 40, at(5)) : mix(mix(mix(1, 15, at(1)), 31, at(2)), 63, at(4))), X = (x) => 30 + x * 340;
      g.view(PIX, true); g.line([[X(0), 40], [X(1), 40]], { c: 'soft', w: 2, o: at(0) }); g.text('0', [X(0) - 12, 40], { size: 12, c: 'soft', o: at(0) }); g.text('1', [X(1) + 12, 40], { size: 12, c: 'soft', o: at(0) });
      range(1, n).forEach((k) => { const [a, s, j] = lit(k), cur = k === n; g.rect(X(a) + 0.75, 54 + j * 17, s * 340 - 1.5, 14, { c: cur ? 'yellow' : 'blue', fill: cur ? 0.95 : left > 0 ? 0.2 + 0.4 * (1 - left) : 0.55, w: 0, o: at(0) }); });
      const [a, s] = lit(n), hit = (k) => { const q = lit(k); return w >= q[0] && w < q[0] + q[1]; }; g.rect(X(a), 34, s * 340, 12, { c: 'yellow', fill: 0.95, w: 0, o: at(0) }); g.line([[X(w), 28], [X(w), 156]], { c: 'red', w: 2, dash: true, o: at(0) }); g.dot([X(w), 40], { c: 'red', r: 6, o: at(0) });
      g.text(`step ${n}`, [30, 16], { size: 13, align: 'left', o: at(0) }); g.text(`chance of a 1: ${s === 1 ? '1' : `1/${Math.round(1 / s)}`}`, [370, 16], { size: 13, c: 'yellow', align: 'right', o: Math.max(at(1), 0) });
      const U = 340 / 63, base = 256, show = at(3); g.line([[30, base], [370, base]], { c: 'soft', w: 1.5, o: show }); range(1, n).forEach((k) => { const x = 30 + (k - 0.5) * U, h = hit(k), o = during(show, (k / 63) * 0.7, (k / 63) * 0.7 + 0.2); if (h) g.line([[x, base], [x, base - 56]], { c: 'red', w: 4, o }); else g.dot([x, base], { c: 'soft', r: 1.8, o }); });
      const hits = range(1, n).filter(hit).length; g.text('what the red point records', [30, 184], { size: 13, c: 'red', align: 'left', o: show }); g.text(`${hits} hit${hits === 1 ? '' : 's'} so far`, [370, 184], { size: 13, align: 'right', o: show }); [1, 4, 8, 16, 32].forEach((k) => g.text(String(k), [30 + (k - 0.5) * U, base + 14], { size: 12, c: 'soft', o: show })); g.text('step', [200, 286], { size: 12, c: 'soft', o: show });
    },
  },
  23: {
    title: 'Two steps: add up every way through',
    beats: [
      { say: 'Tomorrow’s weather depends only on today’s. From sun: 0.6 sun again, 0.3 cloud, 0.1 rain.' },
      { say: 'So start in the sun. After a day the certainty has split three ways, in those proportions.' },
      { say: 'Each part now splits again, by its own state’s row. The next day only cares where you are, not how you came.' },
      { say: 'How likely is rain in two days? Three routes lead there: through sun, cloud or rain.' },
      { say: 'Multiply along each route, then add the routes up.', move: 3.4 },
      { say: 'Row times column, summed over the middle: that is matrix multiplication. Two steps are $P^2$, and $n$ steps are $P^n$.' },
      { say: 'Choose the start and the end. How much does the start still matter after two days?' },
    ],
    controls: [{ id: 's', label: 'start', min: 0, max: 2, step: 1, value: 0, format: (k) => SKY[k] }, { id: 'e', label: 'end', min: 0, max: 2, step: 1, value: 2, format: (k) => SKY[k] }],
    draw(g, at, v) {
      g.view(PIX, true); const s = Math.round(v.s), slide = tour(at(6), v.e, v.e > 0 ? 0 : 2), e = Math.round(slide), X = [58, 192, 330], Y = [50, 118, 186], cols = ['yellow', 'blue', 'pink'], m1 = WX[s], m2 = range(0, 2).map((j) => total(m1.map((p, k) => p * WX[k][j]))), W = 30, pick = at(3);
      const flow = (a, b, w, c, o, upto) => { if (w > 0) g.line(range(0, 24).map((i) => { const t = i / 24, r = t * t * (3 - 2 * t); return [mix(a[0], b[0], t), mix(a[1], b[1], r)]; }), { c, w: Math.max(0.8, w * W), o, upto }); };
      m1.forEach((_, k) => flow([X[0], Y[s]], [X[1], Y[k]], 0.05, cols[k], 0.6 * (1 - at(1)), during(at(0), 0.2, 1)));
      m1.forEach((p, k) => flow([X[0], Y[s]], [X[1], Y[k]], p, cols[k], 0.75 * at(1), at(1))); range(0, 2).forEach((k) => range(0, 2).forEach((j) => flow([X[1], Y[k]], [X[2], Y[j]], m1[k] * WX[k][j], cols[k], 0.75 * at(2) * (j === e ? 1 : 1 - 0.8 * pick), at(2))));
      const mass = [[0, 1, 2].map((k) => +(k === s)), m1, m2]; mass.forEach((row, i) => row.forEach((p, k) => { const o = i ? during(at(i), 0.6, 1) : at(0); g.circle([X[i], Y[k]], 22, { c: 'back', fill: 1, w: 0, o: Math.max(o, 0) }); g.circle([X[i], Y[k]], 22, { c: cols[k], fill: 0.12 + 0.75 * Math.sqrt(p) * 0.5, w: 2, o: Math.max(o, i ? 0.35 * at(0) : o) }); g.text(i === 0 ? SKY[k] : fix(p, 2), [X[i], Y[k]], { size: 13, bold: true, o: i === 0 ? o * (k === s ? 1 : 0.5) : i === 2 ? (k === e ? at(4) : during(at(5), 0, 0.5)) : o }); }));
      g.circle([X[2], mix(Y[Math.floor(slide)], Y[Math.ceil(slide)], slide - Math.floor(slide))], 26, { c: 'green', w: 3, o: pick });
      ['today', 'tomorrow', 'in two days'].forEach((t, i) => g.text(t, [X[i], 14], { size: 13, c: 'soft', o: i ? Math.max(at(i), 0.4 * at(0)) : at(0) })); if (at(0) > 0) ['sun', 'cloud', 'rain'].forEach((_, k) => { const p = WX[s][k]; g.text(fix(p, 1), [mix(X[0], X[1], 0.62), mix(Y[s], Y[k], 0.68) - 14], { size: 13, c: cols[k], o: Math.max(during(at(0), 0.5, 1) * (1 - at(1)), 0) }); });
      range(0, 2).forEach((k) => { const o = during(at(4), k * 0.2, k * 0.2 + 0.4); g.tex(`${T2(m1[k], 1)} \\times ${T2(WX[k][e], 1)}`, [[62, 160, 258][k], 240], { size: 16, c: cols[k], o }); if (k) g.text('+', [[0, 111, 209][k], 240], { size: 16, o }); }); g.tex(`= ${T2(m2[e], 2)}`, [336, 240], { size: 18, o: during(at(4), 0.7, 1) }); g.tex(`P^2 = \\sum_k P_{${s + 1}k}\\,P_{k${e + 1}}`.replace('P^2', `(P^2)_{${s + 1}${e + 1}}`), [200, 276], { size: 16, c: 'green', o: at(5) });
    },
  },
  24: {
    title: 'A chain forgets where it started',
    beats: [
      { say: 'A point in this triangle is a distribution over three states. A corner means you’re certain of that state.' },
      { say: 'Fill the triangle with every possible start. One step of the chain moves them all, into a smaller triangle.', move: 3.4 },
      { say: 'Step again, and again. Wherever you began, the possibilities are squeezed together.', move: 4 },
      { say: 'They shrink to a single point. It’s the one distribution that a step leaves alone: $\\pi = \\pi P$.' },
      { say: 'Now a chain that only goes round in a circle: 1 to 2 to 3 to 1. The triangle turns but never shrinks.', move: 5 },
      { say: 'It still has a balance point, but nothing is drawn to it. Let the chain break step now and then, and it spirals in.', move: 3.6 },
      { say: 'Set how strictly it goes round, and take steps. When does it spiral in, and how fast?' },
    ],
    controls: [{ id: 'r', label: 'strict', min: 0, max: 1, step: 0.05, value: 0.8, format: (x) => x.toFixed(2) }, { id: 'n', label: 'steps', min: 0, max: 12, step: 1, value: 5 }],
    draw(g, at, v) {
      const end = at(6), P0 = WX, ring = [[0, 1, 0], [0, 0, 1], [1, 0, 0]], loose = [[0.4, 0.4, 0.2], [0.2, 0.4, 0.4], [0.4, 0.2, 0.4]], strict = end > 0 ? v.r : at(5) > 0 ? mix(1, 0.8, at(5)) : 1, second = at(4) > 0.25, P = second ? ring.map((r, i) => r.map((x, j) => mix(loose[i][j], x, strict))) : P0, n = end > 0 ? tour(end, v.n, 12) : at(5) > 0 ? 6 * at(5) : second ? 6 * during(at(4), 0.25, 1) : at(4) > 0 ? 14 * (1 - at(4) / 0.25) : mix(mix(at(1), 4, at(2)), 14, at(3));
      const step = (d) => range(0, 2).map((j) => d[0] * P[0][j] + d[1] * P[1][j] + d[2] * P[2][j]), run = (d) => { let x = d; for (let i = 0; i < Math.floor(n); i++) x = step(x); return mix(x, step(x), n - Math.floor(n)); }, K = [[0.75, 2.05], [-0.45, -0.05], [1.95, -0.05]], Q = (d) => [0, 1].map((k) => total(d.map((p, i) => p * K[i][k])));
      g.view([-1.02, 2.32, -0.34, 2.17]); const big = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; g.poly(K, { c: 'soft', fill: 0.06, w: 2, o: at(0) }); K.forEach((p, i) => g.text(`state ${i + 1}`, p, { size: 13, c: ['yellow', 'blue', 'pink'][i], dx: i === 0 ? -40 : i === 1 ? -4 : 4, dy: i === 0 ? 4 : 17, o: at(0) }));
      const N = 9, o = Math.max(during(at(1), 0, 0.15), 0); g.poly(big.map((d) => Q(run(d))), { c: 'green', fill: 0.18, w: 2, o }); range(0, N).forEach((i) => range(0, N - i).forEach((j) => { const d = [i / N, j / N, (N - i - j) / N]; g.dot(Q(run(d)), { c: 'green', r: 2.6, o: 0.8 * o }); })); big.forEach((d, i) => g.dot(Q(run(d)), { c: ['yellow', 'blue', 'pink'][i], r: 6, o: at(0) }));
      let pi = [1 / 3, 1 / 3, 1 / 3]; for (let i = 0; i < 400; i++) pi = mix(pi, step(pi), 0.5); g.dot(Q(pi), { c: 'red', r: 8, ring: true, o: at(3) });
      const far = Math.hypot(Q(run(big[0]))[0] - Q(run(big[1]))[0], Q(run(big[0]))[1] - Q(run(big[1]))[1]) / Math.hypot(K[0][0] - K[1][0], K[0][1] - K[1][1]); g.view(PIX, true); g.text(`${Math.round(n)} step${Math.round(n) === 1 ? '' : 's'}`, [20, 24], { size: 16, bold: true, align: 'left', o }); g.text(`side now ${pct(far)}`, [20, 48], { size: 13, c: 'green', align: 'left', o }); g.text('of the start', [20, 65], { size: 13, c: 'green', align: 'left', o });
      g.tex(`\\pi = (${pi.map((x) => T2(x, 2)).join(',\\ ')})`, [384, 24], { size: 14, c: 'red', align: 'right', o: at(3) });
    },
  },
  25: {
    title: 'Splitting a random stream with a coin',
    beats: [
      { say: 'Customers arrive at random moments, 10 an hour on average. Here is one hour.' },
      { say: 'Toss a coin for each arrival as it comes: blue with chance 0.4, otherwise pink.' },
      { say: 'Pull the two colours apart. Each row is random in the same way as before, at 4 an hour and 6 an hour.' },
      { say: 'Do they affect each other? Plot many separate hours: blue arrivals across, pink arrivals up.' },
      { say: 'If each hour had exactly 10 arrivals, more blue would mean less pink. The dots would lie on a line.', move: 3.4 },
      { say: 'But the total is itself Poisson, and its wobble cancels that link exactly. The two streams are independent.', move: 3.4 },
      { say: 'Change the coin and the rate. A busy hour for blue still tells you nothing about pink.' },
    ],
    controls: [{ id: 'p', label: 'blue chance', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: (x) => x.toFixed(2) }, { id: 'l', label: 'rate', min: 4, max: 12, step: 1, value: 10 }],
    draw(g, at, v) {
      const p = tour(at(6), v.p, 0.8), L = v.l, last = at(6) > 0, X = (t) => 28 + t * 344, few = Math.round(11 * (L / 10)), up = at(3); g.view(PIX, true);
      const y0 = mix(120, 30, up), sep = at(2) * mix(44, 14, up); g.line([[28, y0], [372, y0]], { c: 'soft', w: 2, o: at(0) * (1 - at(2)) }); [-1, 1].forEach((s) => g.line([[28, y0 + s * sep], [372, y0 + s * sep]], { c: s < 0 ? 'blue' : 'pink', w: 1.5, o: at(2) }));
      range(0, Math.min(few, 13) - 1).forEach((i) => { const [t, u] = ARRIVE[i], blue = u < p, o = during(at(0), t * 0.7, t * 0.7 + 0.2), c = during(at(1), t * 0.7, t * 0.7 + 0.25); g.dot([X(t), y0 + (blue ? -1 : 1) * sep], { c: c < 0.5 ? 'ink' : blue ? 'blue' : 'pink', r: 7 + 4 * Math.sin(Math.PI * c), o }); });
      g.text('one hour', [200, y0 + 26], { size: 13, c: 'soft', o: at(0) * (1 - at(2)) }); g.text(`blue, ${fix(L * p, 1)} an hour`, [28, y0 - sep - 18], { size: 13, c: 'blue', align: 'left', o: at(2) * (1 - up) }); g.text(`pink, ${fix(L * (1 - p), 1)} an hour`, [28, y0 + sep + 20], { size: 13, c: 'pink', align: 'left', o: at(2) * (1 - up) });
      const pois = (u) => { let k = 0, q = Math.exp(-L), s = q; while (s < u && k < 40) { k++; q *= L / k; s += q; } return k; }, binom = (u, n) => { let k = 0, q = (1 - p) ** n, s = q; while (s < u && k < n) { q *= ((n - k) / (k + 1)) * (p / (1 - p)); k++; s += q; } return k; };
      const S = 10.4, bx = 92, by = 262, fixed = at(4) * (1 - at(5)), pt = (h, n) => { const b = binom(h[1], n); return [bx + b * S + (h[2] - 0.5) * 6, by - (n - b) * S - (h[3] - 0.5) * 6]; }, hours = HOURS.map((h) => [pt(h, pois(h[0])), pt(h, L)]);
      g.line([[bx - 8, by + 6], [bx + 17 * S, by + 6]], { c: 'blue', w: 2, o: up }); g.line([[bx - 8, by + 6], [bx - 8, by - 17 * S]], { c: 'pink', w: 2, o: up }); [0, 5, 10, 15].forEach((k) => { g.text(String(k), [bx + k * S, by + 19], { size: 12, c: 'blue', o: up }); g.text(String(k), [bx - 20, by - k * S], { size: 12, c: 'pink', o: up }); });
      hours.forEach(([a, b], i) => { const q = mix(a, b, fixed); g.dot([Math.min(q[0], bx + 17 * S), Math.max(q[1], by - 17.3 * S)], { c: 'ink', r: 2.4, o: 0.75 * during(up, (i / 220) * 0.7, (i / 220) * 0.7 + 0.3) }); });
      const f = (q) => { const a = hours.map((h) => (q ? h[1] : h[0])), m = [0, 1].map((k) => total(a.map((z) => z[k])) / a.length), c = (i, j) => total(a.map((z) => (z[i] - m[i]) * (z[j] - m[j]))); return -c(0, 1) / Math.sqrt(c(0, 0) * c(1, 1) || 1); }; g.text('correlation', [384, 150], { size: 13, c: 'soft', align: 'right', o: up }); g.text(fix(f(fixed > 0.5), 2), [384, 174], { size: 20, bold: true, align: 'right', c: 'yellow', o: up * Math.abs(2 * fixed - 1) }); g.text(fixed > 0.5 ? `always ${L} arrivals` : 'random total', [384, 198], { size: 12, align: 'right', o: up * Math.abs(2 * fixed - 1) }); g.text(last ? `blue ${fix(L * p, 1)}, pink ${fix(L * (1 - p), 1)}` : '', [384, 226], { size: 13, align: 'right', o: at(6) });
    },
  },
  26: {
    title: 'Counting paths in a mirror',
    beats: [
      { say: 'Toss a fair coin 20 times: up for heads, down for tails. How likely is this walk to touch level 4 at some point?' },
      { say: 'This one does touch it, then falls back. Its end point gives nothing away. That makes counting hard.' },
      { say: 'So from the first touch on, flip the path in the line at 4. Every up becomes a down.', move: 3.6 },
      { say: 'The mirror path is just as likely, and it ends above 4. Flip it again and you’re back.' },
      { say: 'So paths that touch and end below 4 match up, one to one, with paths that end above 4.' },
      { say: 'Everything ending above 4 must have touched. So the chance of touching is $2P(S_{20} > 4) + P(S_{20} = 4)$.' },
      { say: 'Raise the level and try other walks. Which walks have no mirror image?' },
    ],
    controls: [{ id: 'a', label: 'level', min: 1, max: 8, step: 1, value: 4 }, { id: 'k', label: 'walk', min: 1, max: 12, step: 1, value: 1 }],
    draw(g, at, v) {
      const a = Math.round(tour(at(6), v.a, v.a > 4 ? 1 : 7)), path = WALKS[Math.round(v.k) - 1], hit = path.findIndex((y) => y >= a), has = hit >= 0, X = (t) => 26 + t * 12.2, Y = (y) => 150 - y * 9.6, flip = at(2), P = (k) => ((k + 20) % 2 ? 0 : C(20, (k + 20) / 2) / 2 ** 20);
      g.view(PIX, true); g.line([[X(0), Y(0)], [X(20), Y(0)]], { c: 'soft', w: 1.5, o: at(0) }); g.line([[X(0), Y(a)], [X(20), Y(a)]], { c: 'red', w: 2.5, dash: true, upto: at(0), o: at(0) }); g.text(`level ${a}`, [X(0), Y(a) - 11], { size: 13, c: 'red', align: 'left', o: at(0) }); g.text('0', [X(0) - 9, Y(0)], { size: 12, c: 'soft', o: at(0) });
      g.line(path.map((y, t) => [X(t), Y(y)]), { c: 'blue', w: 3, upto: at(0), o: at(0) }); if (has) { g.dot([X(hit), Y(a)], { c: 'red', r: 8, ring: true, o: at(1) }); g.line(path.slice(hit).map((y, i) => [X(hit + i), Y(mix(y, 2 * a - y, flip))]), { c: 'yellow', w: 3, o: flip > 0 ? 1 : 0 }); } else g.text('never touches', [X(10), 276], { size: 13, c: 'red', o: at(2) });
      g.dot([X(20), Y(path[20])], { c: 'blue', r: 5, o: during(at(0), 0.9, 1) }); if (has) g.dot([X(20), Y(2 * a - path[20])], { c: 'yellow', r: 5, o: at(3) }); if (has && path[20] !== a) g.line([[X(20) + 7, Y(path[20])], [X(20) + 7, Y(2 * a - path[20])]], { c: 'ink', w: 1.5, dash: true, upto: at(3), o: at(3) });
      const x0 = 292, U = 480; range(-10, 12).forEach((k) => { const p = P(k), y = Y(k) - 7; if (!p) return; if (k > a) g.rect(x0, y, p * U * at(4), 14, { c: 'yellow', fill: 0.85, w: 0, o: at(4) }); else if (k === a) g.rect(x0, y, p * U * at(4), 14, { c: 'red', fill: 0.85, w: 0, o: at(4) }); else { const q = P(2 * a - k); g.rect(x0, y, p * U * at(4), 14, { c: 'soft', fill: 0.3, w: 0, o: at(4) }); g.rect(x0, y, q * U * during(at(4), 0.4, 1), 14, { c: 'blue', fill: 0.9, w: 0, o: at(4) }); } });
      g.text('where walks end', [384, 14], { size: 12, c: 'soft', align: 'right', o: at(4) }); const above = total(range(a + 1, 20).map(P)), touch = 2 * above + P(a); g.tex(`P(\\text{touch } ${a}) = ${T2(touch, 3)}`, [384, 284], { size: 15, align: 'right', o: at(5) }); g.text('blue = yellow', [292, 270], { size: 13, align: 'left', c: 'soft', o: at(4) * (1 - at(5)) });
    },
  },
  27: {
    title: 'Why a busy queue explodes',
    beats: [
      { say: 'One till. Customers arrive at random and are served at random speed. The line goes up and down with chance.' },
      { say: 'Record how long the line is over time. Here arrivals come at half the speed the till can work: load 0.5.' },
      { say: 'Over a long time, count the moves between 1 and 2. The line can’t climb past a step more often than it comes back.' },
      { say: 'So the upward and downward flows match at every step: $\\lambda \\pi_n = \\mu \\pi_{n+1}$.' },
      { say: 'Each length is then $\\rho = \\frac{\\lambda}{\\mu}$ times as likely as the one before. The average length is $\\frac{\\rho}{1 - \\rho}$.' },
      { say: 'Now make it busier. At load 0.9 the bars fall away slowly, and in the long run the average line is 9.', move: 4.5 },
      { say: 'Going from 0.8 to 0.9 costs far more than going from 0.5 to 0.6. Slide the load and see.' },
    ],
    controls: [{ id: 'r', label: 'load', min: 0.1, max: 0.95, step: 0.01, value: 0.9, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const r = at(6) > 0 ? tour(at(6), v.r, 0.5) : mix(0.5, 0.9, at(5)), path = [[0, 1]]; let t = 0, n = 1; for (const [u, w] of TILL) { const rate = r + (n > 0 ? 1 : 0); t -= Math.log(1 - w) / rate; path.push([t, n]); n += n === 0 || u < r / rate ? 1 : -1; path.push([t, n]); if (t > 60) break; }
      g.view(PIX, true); const line = at(0) * (1 - at(1)); g.rect(296, 84, 60, 50, { c: 'green', fill: 0.4, w: 2, o: line }); g.text('till', [326, 109], { size: 14, o: line }); const people = 1 + Math.round(3 * during(at(0), 0.15, 0.6)) - Math.round(during(at(0), 0.7, 0.9)); range(0, people - 1).forEach((i) => g.dot([272 - i * 34, 109], { c: 'blue', r: 11, o: line }));
      g.panel([34, 22, 350, 112], [0, 60, 0, 14], () => { range(0, 1).forEach((k) => g.line([[0, 5 * k + 5], [60, 5 * k + 5]], { c: 'faint', w: 1, o: at(1) })); g.line(path, { c: 'blue', w: 2.5, upto: at(1), o: at(1) }); g.rect(0, 1, 60, 1, { c: 'red', fill: 0.35, w: 0, o: at(2) * (1 - at(4)) }); g.line([[0, 0], [60, 0]], { c: 'soft', w: 3, o: at(1) }); g.line([[0, r / (1 - r)], [60, r / (1 - r)]], { c: 'yellow', w: 2.5, dash: true, o: at(4) }); });
      [0, 5, 10].forEach((k) => g.text(String(k), [22, 134 - k * 8], { size: 12, c: 'soft', o: at(1) })); g.text('people in line, over time', [38, 12], { size: 12, c: 'soft', align: 'left', o: at(1) });
      const B = 268, W = 20, H = 100; const show = at(3); range(0, 10).forEach((k) => { const p = (1 - r) * r ** k; g.rect(34 + k * W, B - (p / Math.max(0.5, 1 - r)) * H * show, W - 3, (p / Math.max(0.5, 1 - r)) * H * show, { c: 'blue', fill: 0.8, w: 0, o: show }); g.text(String(k), [34 + k * W + 8, B + 13], { size: 12, c: 'soft', o: show }); }); g.line([[30, B + 1], [252, B + 1]], { c: 'soft', w: 1.5, o: show });
      range(0, 2).forEach((k) => { const x = 34 + k * W + 8, y = 156, o = show * (1 - at(4)); g.arrow([x + 2, y], [x + W + 1, y], { c: 'red', w: 2, o }); g.arrow([x + W + 1, y + 9], [x + 2, y + 9], { c: 'green', w: 2, o }); }); g.text('up = down', [112, 161], { size: 13, align: 'left', o: show * (1 - at(4)) }); g.text('share of time at each length', [34, 288 - 138], { size: 12, c: 'soft', align: 'left', o: at(4) });
      g.panel([272, 160, 112, 108], [0, 1, 0, 14], () => { g.plot((x) => x / (1 - x), 0, 0.935, { c: 'yellow', w: 3, upto: at(4), o: at(4) }); g.line([[0, 0], [1, 0]], { c: 'soft', w: 3, o: at(4) }); g.dot([r, Math.min(13, r / (1 - r))], { c: 'red', r: 6, o: at(4) }); }); g.text('load', [328, 281], { size: 12, c: 'soft', o: at(4) }); g.text(`average ${fix(r / (1 - r), 1)}`, [276, 176], { size: 13, c: 'yellow', align: 'left', o: at(4) }); g.text(`load ${fix(r, 2)}`, [276, 194], { size: 13, c: 'red', align: 'left', o: at(4) });
    },
  },
  28: {
    title: 'No stopping rule beats a fair game',
    beats: [
      { say: 'A fair game: win £1 or lose £1 on each toss. You start level, with all the probability at 0.' },
      { say: 'After one toss it splits evenly, one step each way. The balance point hasn’t moved.' },
      { say: 'Keep playing. It spreads wider and wider, but it always balances at 0. That is a martingale.', move: 4 },
      { say: 'So be clever: stop as soon as you’re £3 up, or give up at £6 down. Whatever reaches an end stays there.', move: 3.6 },
      { say: 'Play on until everyone has stopped. Most of it, two thirds, has piled up on the winning side.', move: 4.5 },
      { say: 'And still it balances at 0: $\\frac{2}{3} \\times 3 = \\frac{1}{3} \\times 6$. You win often, but small. You lose rarely, but big.' },
      { say: 'Move your target and your limit. Then make the coin unfair, and see the balance point slide.' },
    ],
    controls: [{ id: 'u', label: 'target', min: 1, max: 8, step: 1, value: 3 }, { id: 'd', label: 'limit', min: 1, max: 8, step: 1, value: 6 }, { id: 'p', label: 'win chance', min: 0.4, max: 0.6, step: 0.01, value: 0.5, format: pct }],
    draw(g, at, v) {
      const end = at(6), stop = at(3) > 0, U = stop ? v.u : 99, D = stop ? v.d : 99, p = tour(end, v.p, 0.42), n = end > 0 ? 400 : stop ? mix(24 * at(3), 400, at(4) ** 2) : at(1) + 7 * at(2);
      const run = (N) => { let m = Array(41).fill(0); m[20] = 1; for (let i = 0; i < N; i++) { const q = Array(41).fill(0); m.forEach((x, j) => { if (!x) return; const k = j - 20; if (k >= U || k <= -D) q[j] += x; else { q[Math.min(40, j + 1)] += x * p; q[Math.max(0, j - 1)] += x * (1 - p); } }); m = q; } return m; }, lo = run(Math.floor(n)), hi = run(Math.floor(n) + 1), f = n - Math.floor(n), m = lo.map((x, j) => mix(x, hi[j], f)), mean = total(m.map((x, j) => x * (j - 20)));
      g.view(PIX, true); const X = (k) => 200 + k * 20, B = 216, H = 172; g.line([[24, B + 1], [376, B + 1]], { c: 'soft', w: 2, o: at(0) }); range(-8, 8).forEach((k) => { g.text(whole(k), [X(k), B + 14], { size: 12, c: 'soft', o: at(0) }); const h = m[k + 20] * H * at(0), stuck = stop && (k === U || k === -D); g.rect(X(k) - 8, B - h, 16, h, { c: stuck ? (k > 0 ? 'green' : 'red') : 'blue', fill: 0.85, w: 0, o: at(0) }); if (stuck) g.text(fix(m[k + 20], 2), [X(k), B - h - 12], { size: 13, bold: true, c: k > 0 ? 'green' : 'red', o: at(4) }); });
      if (stop) { g.line([[X(U), B - m[Math.min(40, 20 + U)] * H - 24], [X(U), 30]], { c: 'green', w: 2, dash: true, o: at(3), upto: at(3) }); g.line([[X(-D), B - m[Math.max(0, 20 - D)] * H - 24], [X(-D), 30]], { c: 'red', w: 2, dash: true, o: at(3), upto: at(3) }); g.text('stop', [X(U), 18], { size: 13, c: 'green', o: at(3) }); g.text('give up', [X(-D), 18], { size: 13, c: 'red', o: at(3) }); }
      const px = X(mean); g.poly([[px, B + 24], [px - 10, B + 42], [px + 10, B + 42]], { c: 'yellow', fill: 0.95, w: 0, o: at(0) }); g.text(`average ${fix(mean, 2)}`, [px > 300 ? px - 16 : px + 16, B + 35], { size: 13, c: 'yellow', align: px > 300 ? 'right' : 'left', o: at(0) }); g.text(`after ${Math.round(n)} toss${Math.round(n) === 1 ? '' : 'es'}`, [24, B + 35], { size: 13, align: 'left', c: 'soft', o: at(1) });
      const a = m[20 + v.u] ?? 0, b = m[20 - v.d] ?? 0; if (stop) g.tex(`${T2(a, 3)} \\times ${v.u} - ${T2(b, 3)} \\times ${v.d} = ${T2(Number(T2(a, 3)) * v.u - Number(T2(b, 3)) * v.d, 2)}`, [200, B + 68], { size: 16, o: at(5) });
    },
  },
  29: {
    title: 'Zoom in on randomness and nothing gets smoother',
    beats: [
      { say: 'A random walk with 16 coarse steps. What happens as the steps get finer?' },
      { say: 'Cut each step’s time in half, and add a random kink halfway. Then do it again, and again.', move: 5 },
      { say: 'The limit is Brownian motion. In time $t$ it moves about $\\sqrt{t}$: the red curves are one standard deviation.' },
      { say: 'Zoom in on a small window. A smooth curve would straighten out. This one stays just as rough.', move: 4.5 },
      { say: 'Zoom again. Time is now magnified 16 times but height only 4. That’s $\\sqrt{t}$ again, and it’s why the picture looks unchanged.' },
      { say: 'And again. The slope never settles: over a time $h$ it’s about $\\frac{\\sqrt{h}}{h}$, which grows without limit as $h$ shrinks.' },
      { say: 'Zoom and move along. Can you tell from the picture how far in you are?' },
    ],
    controls: [{ id: 'z', label: 'zoom', min: 0, max: 3, step: 0.05, value: 3, format: (x) => `×${Math.round(4 ** x)}` }, { id: 'c', label: 'place', min: 0.1, max: 0.9, step: 0.01, value: 0.4, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const lev = at(1) > 0.92 ? 16 : 4 + (6 * at(1)) / 0.92, z = at(6) > 0 ? tour(at(6), v.z, 0) : at(3) + at(4) + at(5), full = Math.floor(lev), part = lev - full, W = 4 ** -z, c = v.c, a = z === 0 ? 0 : clamp(c - W / 2, 0, 1 - W) * Math.min(1, z * 4), b = a + W, size = 2 ** 16;
      const at0 = (i, L) => { const s = 2 ** (16 - L), q = Math.floor(i / s) * s; return i % s === 0 ? BROWN[i] : mix(BROWN[q], BROWN[q + s], (i - q) / s); }, stride = Math.max(1, Math.round((size * W) / 1024)), pts = range(Math.floor((a * size) / stride) - 1, Math.ceil((b * size) / stride) + 1).map((k) => k * stride).filter((i) => i >= 0 && i <= size).map((i) => [i / size, full >= 16 ? BROWN[i] : mix(at0(i, full), at0(i, full + 1), part)]);
      const mid = BROWN[Math.round(((a + b) / 2) * size)] * Math.min(1, z * 2), half = 1.45 * 2 ** -z; g.panel([24, 24, 352, 224], [a, b, mid - half, mid + half], () => { g.line([[0, 0], [1, 0]], { c: 'soft', w: 1.5, dash: true, o: at(0) }); [1, -1].forEach((s) => g.plot((t) => s * Math.sqrt(t), 0, 1, { c: 'red', w: 2.5, upto: at(2), o: at(2) * (1 - during(at(3), 0, 0.5)), n: 300 })); g.line(pts, { c: 'blue', w: 2, upto: at(0), o: at(0) }); });
      const box = (o) => { const q = 1 / 4, x = 24 + 352 * clamp(c - q / 2, 0, 1 - q), y = 136 - (BROWN[Math.round(clamp(c, q / 2, 1 - q / 2) * size)] / 1.45) * 112; g.rect(x, y - 56, 88, 112, { c: 'yellow', fill: 0, w: 2, o }); }; g.view(PIX, true); box(during(at(2), 0.6, 1) * (1 - during(at(3), 0, 0.15))); g.rect(24, 24, 352, 224, { c: 'soft', fill: 0, w: 1.5, o: at(0) });
      g.text(`time ${fix(a, 3)}`, [24, 262], { size: 12, c: 'soft', align: 'left', o: at(0) }); g.text(fix(b, 3), [376, 262], { size: 12, c: 'soft', align: 'right', o: at(0) }); g.text(at(1) > 0 ? `${full >= 10 ? 'very fine' : 2 ** full} steps` : '16 steps', [376, 12], { size: 13, align: 'right', o: at(0) }); g.text(`time ×${Math.round(4 ** z)}, height ×${Math.round(2 ** z)}`, [24, 12], { size: 13, c: 'yellow', align: 'left', o: at(3) }); g.tex('B_{t+h} - B_t \\sim \\text{Normal}(0,\\ h)', [200, 284], { size: 15, o: at(4) });
    },
  },
  30: {
    title: 'Which coin would do this most often?',
    beats: [
      { say: 'A coin of unknown bias $p$ is tossed 10 times and gives 7 heads. What should we guess for $p$?' },
      { say: 'Try $p = 0.3$. The chance of exactly these tosses is $0.3^7 \\times 0.7^3$, which is tiny.' },
      { say: 'Slide $p$ along, and ask the same of every coin. The dot traces out the likelihood.', move: 4.5 },
      { say: 'It peaks at 0.7. That coin makes what we saw least surprising: the maximum likelihood estimate.' },
      { say: 'Take logs, and the product becomes a sum. The shape changes, but the peak stays where it is.', move: 3.4 },
      { say: 'With 40 tosses, then 160, the peak gets sharper. How sharply it bends is the information in the data.', move: 4 },
      { say: 'Change the tosses and the share of heads. When does the data leave the most room for doubt?' },
    ],
    controls: [{ id: 'n', label: 'tosses', min: 5, max: 200, step: 5, value: 160 }, { id: 'h', label: 'heads', min: 0.1, max: 0.9, step: 0.05, value: 0.7, format: pct }, { id: 'g', label: 'scale', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'log' : 'plain') }],
    draw(g, at, v) {
      const end = at(6), n = end > 0 ? tour(end, v.n, 10) : 10 * 16 ** at(5), h = end > 0 ? v.h : 0.7, logs = end > 0 ? v.g : at(4), ll = (p) => n * (h * Math.log(p / h) + (1 - h) * Math.log((1 - p) / (1 - h))), f = (p) => { const l = ll(clamp(p, 1e-6, 1 - 1e-6)); return mix(Math.exp(l), 1 + l / 6, logs); };
      const tosses = [1, 1, 0, 1, 1, 0, 1, 1, 0, 1], q = mix(mix(0.3, 0.98, clamp(at(2) * 1.6)), 0.7, during(at(2), 0.7, 1)); g.view(PIX, true); tosses.forEach((t, i) => { const o = during(at(0), i * 0.07, i * 0.07 + 0.3) * (1 - at(5)); g.circle([56 + i * 32, 32], 12, { c: t ? 'green' : 'pink', fill: 0.3, w: 2, o }); g.text(t ? 'H' : 'T', [56 + i * 32, 32], { size: 13, bold: true, o }); });
      g.panel([40, 60, 336, 186], [0, 1, 0, 1.08], () => { g.line([[0, 0], [1, 0]], { c: 'soft', w: 3, o: at(0) }); const from = 0.004, reach = at(2) >= 1 ? 0.996 : Math.max(0.3, at(2) > 0 ? mix(0.3, 0.98, clamp(at(2) * 1.6)) : 0); g.plot(f, at(2) > 0 ? Math.max(from, 0.3 - during(at(2), 0, 0.3) * 0.3) : 0.3, reach, { c: 'blue', w: 3.5, o: at(2) > 0 ? 1 : 0, n: 300 }); });
      const X = (p) => 40 + p * 336, Y = (y) => 246 - (y / 1.08) * 186, live = at(1) * (1 - at(5)); g.line([[X(q), 246], [X(q), Y(Math.max(0, f(q)))]], { c: 'yellow', w: 2, dash: true, o: live }); g.dot([X(q), Y(clamp(f(q), 0, 1))], { c: 'yellow', r: 7, o: live });
      [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((p) => g.text(String(p), [X(p), 261], { size: 12, c: 'soft', o: at(0) })); g.line([[X(h), 246], [X(h), Y(1)]], { c: 'red', w: 2, dash: true, upto: at(3), o: at(3) }); g.text(`best ${fix(h, 2)}`, [clamp(X(h), 72, 340), 284], { size: 14, c: 'red', o: at(3) }); g.tex('p', [24, 261], { size: 15, o: at(0) });
      g.tex(`${T2(q, 2)}^7 \\times ${T2(1 - q, 2)}^3 = ${(q ** 7 * (1 - q) ** 3).toFixed(5)}`, [44, 76], { size: 16, c: 'yellow', align: 'left', o: at(1) * (1 - at(4)) }); g.text(logs > 0.5 ? 'log likelihood' : 'likelihood', [44, at(4) > 0 ? 76 : 100], { size: 13, c: 'blue', align: 'left', o: at(2) * Math.abs(1 - 2 * logs) }); g.text(`${Math.round(n)} tosses`, [376, 32], { size: 15, bold: true, align: 'right', o: at(5) }); g.tex(`\\text{information} = \\frac{n}{p(1 - p)} = ${Math.round(n / (h * (1 - h)))}`, [44, 34], { size: 14, align: 'left', c: 'red', o: at(5) });
    },
  },
  31: {
    title: 'Evidence reshapes a belief',
    beats: [
      { say: 'How biased is this coin? This curve is your belief before any toss: the middle is likely, the extremes aren’t.' },
      { say: 'A head comes up. Coins with a large $p$ do that more often, so multiply the curve by $p$. It leans right.', move: 3.4 },
      { say: 'Then a tail. Multiply by $1 - p$, and it leans back, a little narrower than before.' },
      { say: 'Ten tosses in all, 7 of them heads. Each one has bent the curve once: $p^7(1 - p)^3$ times the prior.', move: 3.6 },
      { say: 'The prior acted like 4 earlier tosses, 2 of each. So the new average, 0.64, lies between 0.5 and the 0.7 we saw.' },
      { say: 'A stubborn prior worth 60 tosses barely moves. But give it 300 tosses, and the data pulls it most of the way.', move: 5.5 },
      { say: 'Set how sure you were, and how much you see. When do two people with different priors agree?' },
    ],
    controls: [{ id: 's', label: 'prior tosses', min: 2, max: 60, step: 2, value: 60 }, { id: 'n', label: 'tosses', min: 0, max: 300, step: 10, value: 300 }],
    draw(g, at, v) {
      const end = at(6), s = end > 0 ? v.s : mix(4, 60, during(at(5), 0, 0.35)), n = end > 0 ? tour(end, v.n, 0) : at(5) > 0 ? mix(10, 300, during(at(5), 0.5, 1)) : 10 * at(3), heads = at(3) > 0 || end > 0 ? (at(5) > 0 ? 0.7 * n : mix(at(1), 7, at(3))) : at(1), tails = at(5) > 0 ? 0.3 * n : at(3) > 0 ? mix(at(2), 3, at(3)) : at(2);
      const curve = (a, b) => { const l = (p) => (a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p), m = clamp((a - 1) / (a + b - 2 || 1), 0.001, 0.999), top = l(m), h = 1 / 400, z = total(range(0, 399).map((i) => Math.exp(l((i + 0.5) * h) - top))) * h; return (p) => Math.exp(l(clamp(p, 1e-6, 1 - 1e-6)) - top) / z; }, a = s / 2 + heads, b = s / 2 + tails, prior = curve(s / 2, s / 2), post = curve(a, b), peak = Math.max(prior(0.5), post(clamp((a - 1) / (a + b - 2 || 1), 0.001, 0.999))), top = Math.max(3.6, peak * 1.12);
      g.view(PIX, true); const X = (p) => 34 + p * 340; g.panel([34, 40, 340, 190], [0, 1, 0, top], () => { g.plot(prior, 0, 1, { c: 'soft', w: 2.5, upto: at(0), o: at(0) }); g.area(post, 0.0001, 0.9999, { c: 'blue', fill: 0.3, o: at(1) }); g.plot(post, 0, 1, { c: 'blue', w: 3.5, o: at(1), n: 300 }); g.line([[0, 0], [1, 0]], { c: 'soft', w: 3, o: at(0) }); const p1 = 4 * at(1) * (1 - at(1)), p2 = 4 * at(2) * (1 - at(2)); g.line([[0, 0], [1, top * 0.9]], { c: 'green', w: 3, dash: true, o: p1 }); g.line([[0, top * 0.9], [1, 0]], { c: 'pink', w: 3, dash: true, o: p2 }); });
      [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((p) => g.text(String(p), [X(p), 245], { size: 12, c: 'soft', o: at(0) })); const H = Math.round(heads), T = Math.round(tails); g.text(`${H} head${H === 1 ? '' : 's'}`, [34, 20], { size: 14, c: 'green', align: 'left', bold: true, o: at(1) }); g.text(`${T} tail${T === 1 ? '' : 's'}`, [122, 20], { size: 14, c: 'pink', align: 'left', bold: true, o: at(1) }); g.text('before', [374, 14], { size: 13, c: 'soft', align: 'right', o: at(0) }); g.text('after', [374, 32], { size: 13, c: 'blue', align: 'right', o: at(1) });
      const m = a / (a + b), mark = (p, c, y, t, o) => { g.line([[X(p), 230], [X(p), y - 8]], { c, w: 2, o }); g.text(t, [clamp(X(p), 40, 350), y], { size: 13, c, o }); }; mark(0.5, 'soft', 262, 'prior', at(4)); if (n > 0.5) mark(0.7, 'green', 262, 'data 0.7', at(4)); g.line([[X(m), 230], [X(m), 230 - (post(m) / top) * 190]], { c: 'yellow', w: 2.5, o: at(4) }); g.text(`new average (${fix(s / 2, 0)} + ${fix(heads, 0)}) ÷ (${fix(s, 0)} + ${fix(heads + tails, 0)}) = ${fix(m, 2)}`, [200, 284], { size: 13, c: 'yellow', o: at(4) });
    },
  },
  32: {
    title: 'What the 95% is really about',
    beats: [
      { say: 'The yellow line is the true mean. The experimenter can’t see it, only a sample of 25 values and their average.' },
      { say: 'Around that average, build an interval: $\\bar{x} \\pm 1.96\\,\\frac{\\sigma}{\\sqrt{n}}$. This one catches the truth.' },
      { say: 'Repeat the whole experiment. The truth stays put, and the interval lands somewhere else.' },
      { say: 'Zoom in, and do it 40 times. Most of the intervals catch the line. The two marked ones miss.', move: 4 },
      { say: 'The 95% is how often the method works. A single interval has either caught the truth or it hasn’t.' },
      { say: 'Four times the data halves every interval. The same two still miss: precision isn’t confidence.', move: 3.6 },
      { say: 'Change the confidence and the sample size. Which one changes how many miss?' },
    ],
    controls: [{ id: 'c', label: 'multiple', min: 0.5, max: 3, step: 0.02, value: 1.96, format: (x) => x.toFixed(2) }, { id: 'n', label: 'sample', min: 10, max: 200, step: 5, value: 100 }],
    draw(g, at, v) {
      const end = at(6), k = end > 0 ? tour(end, v.c, 0.8) : 1.96, n = end > 0 ? v.n : mix(25, 100, at(5)), se = 1 / Math.sqrt(n), many = at(3), U = mix(56, 190, during(many, 0, 0.4)), X = (x) => 200 + x * U; g.view(PIX, true); g.line([[X(0), 18], [X(0), 262]], { c: 'yellow', w: 2.5, o: at(0) });
      const bar = (S) => { const m = total(S) / 25, sd = Math.sqrt(total(S.map((x) => (x - m) ** 2)) / 25); return S.map((x) => ((x - m) / sd)); }, pts = bar(SAMPLE), shift = at(2); pts.forEach((x, i) => { const y = 60 + ((i * 7) % 11) * 4, xx = mix(MISS[0] / 5 + x, MISS[1] / 5 + pts[(i * 9 + 4) % 25], shift); g.dot([X(xx), y], { c: 'soft', r: 4, o: during(at(0), i * 0.02, i * 0.02 + 0.4) * (1 - during(many, 0, 0.3)) }); });
      const row = (i) => 24 + i * 5.9, hit = (z) => Math.abs(z) <= k; MISS.forEach((z, i) => { const first = i < 2, y = first ? mix(i ? 176 : 146, row(i), many) : row(i), o = first ? (i ? during(shift, 0.4, 1) : 1) : during(many, 0.1 + (i / 40) * 0.6, 0.3 + (i / 40) * 0.6), c = hit(z) ? 'blue' : 'red', grow = i ? 1 : at(1), a = X(z * se - k * se * grow), b = X(z * se + k * se * grow); if (i > 0 || at(1) > 0) g.line([[a, y], [b, y]], { c, w: mix(first ? 4 : 3, 3, many), o }); g.dot([X(z * se), y], { c, r: mix(first ? 6 : 2.6, 2.6, many), o: i ? o : at(0) }); if (!hit(z)) g.text('miss', [clamp(z > 0 ? b + 18 : a - 18, 16, 384), y], { size: 12, bold: true, c: 'red', o: during(many, 0.8, 1) * (MISS.filter((q) => !hit(q)).length < 5 ? 1 : 0) }); });
      const miss = MISS.filter((z) => !hit(z)).length; g.text('truth', [X(0), 276], { size: 13, c: 'yellow', o: at(0) }); g.text(`sample of ${Math.round(n)}`, [20, 284], { size: 13, align: 'left', o: at(0) }); g.text(`${40 - miss} of 40 catch it`, [384, 284], { size: 13, c: 'blue', align: 'right', o: during(many, 0.6, 1) }); g.text(`method works ${pct(2 * Phi(k) - 1)} of the time`, [384, 12], { size: 13, align: 'right', o: at(4) });
    },
  },
  33: {
    title: 'Entropy is the average number of questions',
    beats: [
      { say: 'A source sends A half the time, B a quarter, C and D an eighth each. How many yes or no questions to find the letter?' },
      { say: 'Halving the list each time takes 2 questions, whatever the letter.' },
      { say: 'But A is common. Ask about it first, then B. Now A takes 1 question, B takes 2, C and D take 3.', move: 3.6 },
      { say: 'Each depth is $\\log_2 \\frac{1}{p}$, the letter’s surprise. A block shows it: width $p$, height the number of questions.' },
      { say: 'The shaded area is the average: $\\sum p \\log_2 \\frac{1}{p} = 1.75$ questions. That’s the entropy, and nothing beats it.' },
      { say: 'Use these questions on four equally likely letters, and they take 2.25 on average, not 2. The waste, 0.25, is the divergence.', move: 3.6 },
      { say: 'Change how uneven the letters are. When do these questions waste nothing, and when is entropy largest?' },
    ],
    controls: [{ id: 'r', label: 'uneven', min: 0, max: 2, step: 0.05, value: 0, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const pow = at(6) > 0 ? tour(at(6), v.r, 1.6) : 1 - at(5), raw = [1, 2, 3, 3].map((k) => 2 ** (-k * pow)), P = raw.map((x) => x / total(raw)), skew = at(2), cols = ['blue', 'green', 'pink', 'yellow'], names = ['A', 'B', 'C', 'D'];
      g.view(PIX, true); const flat = { root: [200, 26], l: [110, 66], r: [290, 66], leaf: [[70, 106], [150, 106], [250, 106], [330, 106]] }, tilt = { root: [130, 26], l: [200, 58], r: [270, 90], leaf: [[70, 58], [140, 90], [225, 122], [315, 122]] }, N = (k) => mix(flat[k], tilt[k], skew), leaf = range(0, 3).map((i) => mix(flat.leaf[i], tilt.leaf[i], skew)), o = at(1);
      const edges = skew < 0.5 ? [[N('root'), N('l')], [N('root'), N('r')], [N('l'), leaf[0]], [N('l'), leaf[1]], [N('r'), leaf[2]], [N('r'), leaf[3]]] : [[N('root'), leaf[0]], [N('root'), N('l')], [N('l'), leaf[1]], [N('l'), N('r')], [N('r'), leaf[2]], [N('r'), leaf[3]]], fade = Math.abs(1 - 2 * skew); edges.forEach(([a, b], i) => g.line([a, b], { c: 'soft', w: 2, o: o * fade, upto: during(at(1), i > 1 ? 0.4 : 0, i > 1 ? 1 : 0.5) })); ['root', 'l', 'r'].forEach((k) => { const p = N(k); g.circle(p, 9, { c: 'soft', fill: 0.4, w: 1.5, o }); g.text('?', p, { size: 12, bold: true, o }); });
      const start = range(0, 3).map((i) => [70 + i * 87, 82]); leaf.forEach((p, i) => g.node(names[i], mix(start[i], p, at(1)), { r: 13, c: cols[i], o: at(0) })); range(0, 3).forEach((i) => g.text(['1/2', '1/4', '1/8', '1/8'][i], [start[i][0], start[i][1] + 26], { size: 13, c: cols[i], o: at(0) * (1 - during(at(1), 0, 0.5)) }));
      const base = 262, U = 30, code = [1, 2, 3, 3], tall = P.map((p, i) => mix(2, code[i], skew)), xs = [0]; P.forEach((p) => xs.push(xs.at(-1) + p)); const X = (p) => 40 + p * 256, show = at(3), ideal = P.map((p) => Math.log2(1 / p)); [1, 2, 3].forEach((k) => { g.line([[40, base - k * U], [296, base - k * U]], { c: 'faint', w: 1, o: show }); g.text(String(k), [27, base - k * U], { size: 12, c: 'soft', o: show }); });
      P.forEach((p, i) => { g.rect(X(xs[i]) + 1, base - tall[i] * U * show, p * 256 - 2, tall[i] * U * show, { c: cols[i], fill: mix(0.35, 0.8, at(4)), w: 0, o: show }); g.text(names[i], [X(xs[i] + p / 2), base + 13], { size: 13, c: cols[i], o: show }); g.line([[X(xs[i]) + 1, base - Math.min(5.2, ideal[i]) * U], [X(xs[i + 1]) - 1, base - Math.min(5.2, ideal[i]) * U]], { c: 'red', w: 3, o: at(5) }); }); g.line([[40, base + 1], [296, base + 1]], { c: 'soft', w: 1.5, o: show });
      const used = total(P.map((p, i) => p * code[i])), H = total(P.map((p, i) => p * ideal[i])); [['questions', used, 'ink', 4, 176], ['entropy', H, 'red', 5, 212], ['waste', used - H, 'yellow', 5, 248]].forEach(([t, x, c, b, y]) => { g.text(t, [384, y - 9], { size: 12, c: 'soft', align: 'right', o: at(b) }); g.text(fix(x, 2), [384, y + 8], { size: 17, bold: true, c, align: 'right', o: at(b) }); });
    },
  },
  34: {
    title: 'Every word nudges the verdict',
    beats: [
      { say: 'Is this email spam? Two in five are, so before reading a word the odds are 2 to 3. Mark that on a scale of doublings.' },
      { say: '“Free” turns up 8 times as often in spam. That multiplies the odds by 8: three doublings, three steps right.' },
      { say: '“Meeting” is 4 times as common in real mail: two steps left. “Winner” is 4 times as common in spam: two steps right.', move: 4 },
      { say: 'Multiplying odds has become adding steps. That’s why classifiers work with logs.' },
      { say: 'This curve turns the total back into a probability. Far out it flattens: more evidence barely matters.', move: 3.4 },
      { say: 'The naive part: it treats words as independent. If “winner” and “free” always come together, the second adds nothing.', move: 3.4 },
      { say: 'Change the starting odds and how tied the two words are. Where does one step matter most?' },
    ],
    controls: [{ id: 'q', label: 'spam rate', min: 0.02, max: 0.9, step: 0.01, value: 0.4, format: pct }, { id: 't', label: 'tied', min: 0, max: 1, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const q = tour(at(6), v.q, 0.05), tie = at(6) > 0 ? v.t : at(5), start = Math.log2(q / (1 - q)), steps = [['free', 3, during(at(1), 0, 1)], ['meeting', -2, during(at(2), 0, 0.45)], ['winner', 2 * (1 - tie), during(at(2), 0.5, 1)]], X = (x) => 200 + (clamp(x, -6.4, 6.4) - 0) * 27, sig = (x) => 1 / (1 + 2 ** -x);
      g.view(PIX, true); const axis = 246; g.line([[24, axis], [376, axis]], { c: 'soft', w: 2, o: at(0) }); range(-6, 6).forEach((k) => g.line([[X(k), axis - 4], [X(k), axis + 4]], { c: 'soft', w: 1, o: 0.7 * at(0) })); range(-3, 3).forEach((k) => { g.line([[X(2 * k), axis - 4], [X(2 * k), axis + 4]], { c: 'soft', w: 1.5, o: at(0) }); const t = 4 ** Math.abs(k); g.text(k < 0 ? `1:${t}` : `${t}:1`, [X(2 * k), axis + 16], { size: 12, c: 'soft', o: at(0) }); }); g.text('odds of spam', [200, 284], { size: 12, c: 'soft', o: at(0) });
      let x = start; g.dot([X(x), axis], { c: 'ink', r: 6, o: at(0) }); steps.forEach(([w, d, u], i) => { const y = 226 - i * 20, to = x + d * u, c = d < 0 ? 'green' : 'red'; g.line([[X(x), y], [X(x), axis]], { c: 'faint', w: 1.5, o: u > 0 ? 1 : 0 }); if (Math.abs(d * u) > 0.12) g.arrow([X(x), y], [X(to), y], { c, w: 4, o: 1 }); else if (u > 0) g.dot([X(x), y], { c, r: 4 }); const wide = Math.max(X(x), X(x + d)) > 320; g.text(w, [wide ? Math.min(X(x), X(x + d)) - 10 : Math.max(X(x), X(x + d)) + 10, y], { size: 13, c, align: wide ? 'right' : 'left', o: during(u, 0.3, 1) }); x = to; });
      const full = start + steps[0][1] * steps[0][2] + steps[1][1] * steps[1][2] + 2 * steps[2][2]; g.line([[X(x), 168], [X(x), axis]], { c: 'yellow', w: 2, dash: true, o: at(3) * (1 - at(4)) }); g.dot([X(x), axis], { c: 'yellow', r: 8, o: at(3) });
      g.tex(`${T2(start, 1)} + 3 - 2 + ${T2(2 * (1 - tie), 1)} = ${T2(x, 1)}`, [24, 24], { size: 16, c: 'yellow', align: 'left', o: at(3) }); const Y = (p) => 156 - p * 92; g.line([[24, Y(0)], [376, Y(0)]], { c: 'faint', w: 1, o: at(4) }); g.line([[24, Y(1)], [376, Y(1)]], { c: 'faint', w: 1, o: at(4) }); g.line(range(0, 100).map((i) => { const z = -6.4 + (12.8 * i) / 100; return [X(z), Y(sig(z))]; }), { c: 'blue', w: 3.5, upto: at(4), o: at(4) }); g.line([[X(x), axis], [X(x), Y(sig(x))]], { c: 'yellow', w: 2, dash: true, upto: at(4), o: at(4) }); g.dot([X(x), Y(sig(x))], { c: 'yellow', r: 7, o: during(at(4), 0.6, 1) }); g.text('1', [384, Y(1)], { size: 12, c: 'soft', o: at(4) }); g.text('0', [384, Y(0)], { size: 12, c: 'soft', o: at(4) });
      g.text(`spam: ${pct(sig(x))}`, [24, 50], { size: 15, bold: true, align: 'left', o: at(4) }); g.dot([X(full), Y(sig(full))], { c: 'red', r: 7, ring: true, o: at(5) }); g.text(`naive says ${pct(sig(full))}`, [376, 50], { size: 13, c: 'red', align: 'right', o: at(5) });
    },
  },
  35: {
    title: 'Measuring an area by throwing darts',
    beats: [
      { say: 'How big is this shape, as a share of the square? Suppose you can’t work it out, but can test whether a point is inside.' },
      { say: 'Throw 100 points at random. The share that land inside is an estimate of the area.' },
      { say: 'Throw more. The picture fills in, and the estimate steadies.', move: 4 },
      { say: 'Here is the estimate after each throw. It homes in on the truth, but slowly.' },
      { say: 'Its error shrinks like $\\frac{1}{\\sqrt{n}}$. One more correct digit costs 100 times as many points.' },
      { say: 'What it buys is freedom. Change the shape, or add ten more dimensions, and the same recipe works at the same rate.', move: 3.6 },
      { say: 'Change the shape and the number of points. Which shapes give the widest error band?' },
    ],
    controls: [{ id: 'n', label: 'points', min: 20, max: 2000, step: 20, value: 2000 }, { id: 'k', label: 'shape', min: 0.3, max: 4, step: 0.1, value: 0.7, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      const end = at(6), n = Math.round(end > 0 ? tour(end, v.n, 60) : mix(100 * at(1), 2000, at(2))), k = end > 0 ? v.k : mix(2, 0.7, at(5)), inside = ([x, y]) => x ** k + y ** k <= 1, edge = (x) => Math.max(0, 1 - x ** k) ** (1 / k), area = total(range(0, 1999).map((i) => edge((i + 0.5) / 2000))) / 2000;
      g.view(PIX, true); const S = 200, x0 = 20, y0 = 236, P = ([x, y]) => [x0 + x * S, y0 - y * S], flags = DARTS.map(inside); let c = 0; const est = DARTS.map((_, i) => (c += flags[i]) / (i + 1)); g.rect(x0, y0 - S, S, S, { c: 'soft', fill: 0.05, w: 2, o: at(0) }); g.poly([[0, 0], ...range(0, 80).map((i) => { const x = i / 80; return [x, edge(x)]; }), [1, 0]].map(P), { c: 'blue', fill: 0.18, w: 2.5, o: at(0) });
      DARTS.slice(0, n).forEach((p, i) => g.dot(P(p), { c: flags[i] ? 'yellow' : 'soft', r: n > 600 ? 1.5 : 2.6, o: flags[i] ? 0.95 : 0.6 })); if (n > 0) { g.text(`${n} points`, [x0, 254], { size: 13, align: 'left', c: 'soft', o: at(1) }); g.text(`inside ${fix(est[n - 1], 3)}`, [x0 + S, 254], { size: 14, bold: true, align: 'right', c: 'yellow', o: at(1) }); }
      const sd = Math.sqrt(area * (1 - area)), lo = area - 0.25, hi = area + 0.25; g.panel([254, 36, 130, 200], [0, 2000, lo, hi], () => { g.line([[0, area], [2000, area]], { c: 'blue', w: 2, dash: true, o: at(3) }); g.line(range(4, Math.max(5, n - 1)).filter((i) => i < 200 || i % 5 === 0).map((i) => [i + 1, est[i]]), { c: 'yellow', w: 2, upto: at(3), o: at(3) }); [1, -1].forEach((s) => g.plot((x) => area + (2 * s * sd) / Math.sqrt(x), 5, 2000, { c: 'red', w: 2.5, upto: at(4), o: at(4) })); g.line([[0, lo], [0, hi]], { c: 'soft', w: 3, o: at(3) }); g.line([[0, lo], [2000, lo]], { c: 'soft', w: 3, o: at(3) }); });
      g.text('estimate so far', [319, 22], { size: 13, o: at(3) }); g.text('0', [256, 250], { size: 12, c: 'soft', o: at(3) }); g.text('2000', [370, 250], { size: 12, c: 'soft', o: at(3) }); g.text(`true area ${fix(area, 3)}`, [384, 272], { size: 13, c: 'blue', align: 'right', o: at(3) }); g.text(`usually within ±${fix((2 * sd) / Math.sqrt(Math.max(1, n)), 3)}`, [x0, 276], { size: 13, c: 'red', align: 'left', o: at(4) });
    },
  },
  36: {
    title: 'Everywhere, yet taking up no room',
    beats: [
      { say: 'Fractions between 0 and 1, with denominators up to 14. Between any two there’s always another. They seem to fill the line.' },
      { say: 'But they can be put in a list: halves, thirds, quarters, and so on. Every fraction gets a number.', move: 3.6 },
      { say: 'Now cover them. The first gets an interval of width $\\frac{\\varepsilon}{2}$, the next $\\frac{\\varepsilon}{4}$, then $\\frac{\\varepsilon}{8}$, for ever.', move: 3.6 },
      { say: 'Lay those widths end to end. Halving each time, they never add up to more than $\\varepsilon$.', move: 3.4 },
      { say: 'Nothing stops us choosing a smaller $\\varepsilon$. Every fraction stays covered, by a total as small as you like.', move: 3.6 },
      { say: 'So the fractions have length 0. Pick a number at random, like the white point: it’s a fraction with probability 0, though that isn’t impossible.' },
      { say: 'Slide $\\varepsilon$. Could the same trick cover every number between 0 and 1? What would go wrong?' },
    ],
    controls: [{ id: 'e', label: '$\\varepsilon$', min: 0.02, max: 0.8, step: 0.01, value: 0.1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const e = at(6) > 0 ? tour(at(6), v.e, 0.6) : mix(0.6, 0.1, at(4)), X = (x) => 24 + x * 352, L = 84, show = at(0), M = RATIONALS.length; g.view(PIX, true); g.line([[X(0), L], [X(1), L]], { c: 'soft', w: 2, o: show }); g.text('0', [X(0), L + 18], { size: 12, c: 'soft', o: show }); g.text('1', [X(1), L + 18], { size: 12, c: 'soft', o: show });
      RATIONALS.forEach(([p, q], i) => { const w = Math.max(0.0022, e / 2 ** (i + 1)) * 352, u = during(at(2), (Math.min(i, 14) / 14) * 0.6, (Math.min(i, 14) / 14) * 0.6 + 0.4), c = ['yellow', 'green', 'pink'][i % 3]; g.rect(X(p / q) - (w * u) / 2, L - 34, w * u, 68 - 26, { c, fill: 0.35, w: 1, o: u }); g.line([[X(p / q), L - 9], [X(p / q), L + 9]], { c: 'blue', w: 1.5, o: during(show, q / 22, q / 22 + 0.35) }); });
      RATIONALS.slice(0, 9).forEach(([p, q], i) => { const o = during(at(1), i * 0.08, i * 0.08 + 0.3), x = 40 + i * 40; g.arrow([X(p / q), L + 12], [mix(X(p / q), x, o), mix(L + 12, 140, o)], { c: 'faint', w: 1.5, o: o * (1 - at(2)) }); g.tex(`\\tfrac{${p}}{${q}}`, [x, 156], { size: 17, c: 'blue', o }); g.text(String(i + 1), [x, 181], { size: 12, c: 'soft', o }); }); g.text('and so on', [376, 200], { size: 12, c: 'soft', align: 'right', o: at(1) });
      const U = 352, B = 232; g.rect(24, B, U * e, 24, { c: 'red', fill: 0, w: 2, o: at(3) }); let x = 24; range(0, 11).forEach((i) => { const w = (e / 2 ** (i + 1)) * U, o = during(at(3), i * 0.06, i * 0.06 + 0.4); g.rect(x, B, w * o, 24, { c: ['yellow', 'green', 'pink'][i % 3], fill: 0.8, w: 0, o }); x += w; }); g.text(`total less than ${fix(e, 2)}`, [24, B + 40], { size: 14, c: 'red', align: 'left', o: at(3) }); g.tex('\\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{4} + \\frac{\\varepsilon}{8} + \\cdots = \\varepsilon', [376, B + 40], { size: 15, align: 'right', o: at(3) });
      const y = 5 * at(5); g.text(`P(fraction) = 0`, [376, 22], { size: 14, bold: true, c: 'yellow', align: 'right', o: at(5) }); g.text(`${M} fractions shown`, [24, 22], { size: 12, c: 'soft', align: 'left', o: show }); if (y > 0) g.dot([X(Math.SQRT1_2), mix(30, L, at(5))], { c: 'ink', r: 5, o: at(5) });
    },
  },
  37: {
    title: 'Slicing an integral sideways',
    beats: [
      { say: 'The average height of a function. The usual way is to cut it into thin upright strips and add their areas.' },
      { say: 'Lebesgue’s way is to cut by height instead. At height $t$, ask: for how much of the bottom is the function above $t$?' },
      { say: 'Lower the line, and the pieces above it get longer and join up.', move: 4 },
      { say: 'Their position never matters, only their total length. So push the strips together, tallest first.', move: 3.8 },
      { say: 'The area is the same, and now each level is one bar of length $P(X > t)$. So $E[X] = \\int_0^\\infty P(X > t)\\,dt$.' },
      { say: 'Shuffle the function into chaos. Neighbouring strips have nothing in common, yet its levels are just the same.', move: 4.5 },
      { say: 'Move the level and the shuffle. Which numbers on the right notice the shuffling?' },
    ],
    controls: [{ id: 't', label: 'level $t$', min: 0.05, max: 0.95, step: 0.01, value: 0.4, format: (x) => x.toFixed(2) }, { id: 's', label: 'shuffle', min: 0, max: 1, step: 0.05, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const n = 88, f = (x) => 0.12 + 0.55 * Math.exp(-(((x - 0.24) / 0.1) ** 2)) + 0.8 * Math.exp(-(((x - 0.68) / 0.13) ** 2)), hs = range(0, n - 1).map((i) => f((i + 0.5) / n)), rank = []; range(0, n - 1).sort((a, b) => hs[b] - hs[a]).forEach((x, i) => { rank[x] = i; });
      const end = at(6), t = end > 0 ? tour(end, v.t, 0.8) : mix(mix(0.85, 0.72, at(1)), 0.4, at(2)), mess = end > 0 ? v.s : at(5), sort = at(3) * (1 - during(at(5), 0, 0.3)), wide = 236 / n, x0 = 30, B = 246, H = 196; g.view(PIX, true); g.line([[x0, B + 1], [x0 + 236, B + 1]], { c: 'soft', w: 2, o: at(0) });
      hs.forEach((h, i) => { const chaos = end > 0 ? mess : during(at(5), 0.3, 1), home = mix(mix(i, SHUFFLE[i], chaos), rank[i], end > 0 ? 0 : sort), x = x0 + home * wide, up = during(at(0), (i / n) * 0.6, (i / n) * 0.6 + 0.4), over = at(1) > 0.3 && h > t; g.rect(x + 0.3, B - h * H * up, wide - 0.6, h * H * up, { c: 'blue', fill: 0.6, w: 0, o: at(0) }); if (h > t) g.rect(x, B - t * H - 3, wide + 0.4, 6, { c: 'yellow', fill: 1, w: 0, o: at(1) }); void over; });
      g.line([[x0, B - t * H], [x0 + 236, B - t * H]], { c: 'yellow', w: 1.5, dash: true, o: at(1) }); g.text(`t = ${fix(t, 2)}`, [x0 + 236, B - t * H - 13], { size: 13, c: 'yellow', align: 'right', o: at(1) });
      const share = hs.filter((h) => h > t).length / n, mean = total(hs) / n; g.text('length above t', [388, 40], { size: 13, c: 'soft', align: 'right', o: at(1) }); g.text(fix(share, 2), [388, 62], { size: 20, bold: true, c: 'yellow', align: 'right', o: at(1) }); g.rect(286, 78, 102, 10, { c: 'soft', fill: 0.15, w: 1, o: at(1) }); g.rect(286, 78, 102 * share, 10, { c: 'yellow', fill: 0.9, w: 0, o: at(1) }); g.text('average height', [388, 128], { size: 13, c: 'soft', align: 'right', o: at(4) }); g.text(fix(mean, 2), [388, 150], { size: 20, bold: true, c: 'blue', align: 'right', o: at(4) });
      const s = 1 - during(at(5), 0, 0.3); g.line([[x0, B], [x0, B - Math.max(...hs) * H], ...range(0, n - 1).map((r) => [x0 + (r + 1) * wide, B - hs[rank.indexOf(r)] * H])], { c: 'red', w: 3, upto: at(4), o: at(4) * (end > 0 ? 0 : s) }); g.tex('P(X > t)', [x0 + 206, B - 128], { size: 15, c: 'red', o: at(4) * (end > 0 ? 0 : s) }); g.text(sort > 0.5 && !(end > 0) ? 'length, tallest first' : 'input', [x0 + 118, 266], { size: 12, c: 'soft', o: at(0) });
    },
  },
  38: {
    title: 'The best guess, as you learn more',
    beats: [
      { say: 'A point on the bottom axis is picked at random, and the curve gives its value. You want to guess the value.' },
      { say: 'Knowing nothing, the best guess is the average over everything: one flat line.' },
      { say: 'Now you learn which half the point is in. Your guess becomes the average over that half.' },
      { say: 'Then which quarter, then which eighth. Each guess is an average over all you can’t tell apart: $E[X \\mid \\mathcal{F}_n]$.', move: 4 },
      { say: 'Go back to a single split, on the right. The two new guesses average to the old one, so on balance learning doesn’t shift your guess.' },
      { say: 'That makes the guesses a martingale. With enough detail, they close in on the value itself.', move: 4 },
      { say: 'Move the red point and the amount you know. The lower plot shows how the guess for that point changes.' },
    ],
    controls: [{ id: 'w', label: 'point', min: 0.01, max: 0.99, step: 0.01, value: 0.3, format: (x) => x.toFixed(2) }, { id: 'n', label: 'splits', min: 0, max: 7, step: 1, value: 7 }],
    draw(g, at, v) {
      const f = (x) => 0.47 + 0.3 * Math.sin(6.6 * x + 0.4) + 0.14 * Math.sin(17 * x), F = (x) => 0.47 * x - (0.3 / 6.6) * Math.cos(6.6 * x + 0.4) - (0.14 / 17) * Math.cos(17 * x), avg = (n, x) => { const s = 2 ** -n, a = Math.min(Math.floor(x / s), 2 ** n - 1) * s; return (F(a + s) - F(a)) / s; }, end = at(6), n = end > 0 ? tour(end, v.n, 0) : at(5) > 0 ? mix(2, 7, at(5)) : at(4) > 0 ? mix(mix(3, 1, during(at(4), 0, 0.4)), 2, during(at(4), 0.5, 1)) : at(2) + 2 * at(3), lo = Math.floor(n), hi = Math.ceil(n), part = n - lo;
      g.view(PIX, true); const X = (x) => 34 + x * 342, Y = (y) => 172 - y * 158; g.line([[34, Y(0)], [376, Y(0)]], { c: 'soft', w: 2, o: at(0) }); g.line(range(0, 160).map((i) => [X(i / 160), Y(f(i / 160))]), { c: 'blue', w: 2.5, upto: at(0), o: at(0) * (1 - 0.35 * at(1)) });
      const N = 2 ** hi; range(0, N - 1).forEach((i) => { const m = (i + 0.5) / N, y = mix(avg(lo, m), avg(hi, m), part), a = X(i / N), b = X((i + 1) / N), mid = X(0.5); g.rect(a, Y(y), b - a, Y(0) - Y(y), { c: 'yellow', fill: 0.14, w: 0, o: at(1) }); g.line([[mix(mid, a, at(1)), Y(y)], [mix(mid, b, at(1)), Y(y)]], { c: 'yellow', w: 3.5, o: at(1) }); if (i && hi < 6) g.line([[a, Y(0)], [a, Y(0) + 6]], { c: 'soft', w: 1.5, o: at(1) }); });
      const k = at(4) > 0 ? 1 - at(5) : 0; if (k > 0) { const o0 = avg(1, 0.7), l = avg(2, 0.6), r = avg(2, 0.9), seen = k * during(at(4), 0.4, 0.5); g.line([[X(0.5), Y(o0)], [X(1), Y(o0)]], { c: 'ink', w: 2.5, dash: true, o: seen }); [[0.625, l], [0.875, r]].forEach(([x, y]) => g.arrow([X(x), Y(o0)], [X(x), Y(y)], { c: 'green', w: 3, o: seen, upto: during(at(4), 0.5, 1) })); }
      const w = v.w, now = mix(avg(lo, w), avg(hi, w), part); g.line([[X(w), Y(0)], [X(w), Y(f(w))]], { c: 'red', w: 2, dash: true, o: end }); g.dot([X(w), Y(0)], { c: 'red', r: 6, o: end }); g.dot([X(w), Y(f(w))], { c: 'red', r: 5, o: end }); g.dot([X(w), Y(now)], { c: 'red', r: 8, ring: true, o: end });
      const px = (i) => 60 + i * 40, py = (y) => 276 - y * 76; g.line([[44, 277], [350, 277]], { c: 'soft', w: 1.5, o: end }); g.line([[44, py(f(w))], [350, py(f(w))]], { c: 'blue', w: 2, dash: true, o: end }); range(0, hi).forEach((i) => { const on = i <= lo || part > 0.95; g.dot([px(i), py(avg(i, w))], { c: 'red', r: 5, o: on ? end : 0 }); if (i && on) g.line([[px(i - 1), py(avg(i - 1, w))], [px(i), py(avg(i, w))]], { c: 'red', w: 2, o: end }); }); g.text('guess after each split', [376, 200], { size: 12, c: 'soft', align: 'right', o: end });
      g.text('value', [376, 16], { size: 13, c: 'blue', align: 'right', o: at(0) }); g.text(`${Math.round(n)} split${Math.round(n) === 1 ? '' : 's'}: ${2 ** Math.round(n)} block${Math.round(n) ? 's' : ''}`, [34, 16], { size: 13, c: 'yellow', align: 'left', o: at(1) }); g.tex('E\\big[E[X \\mid \\mathcal{F}_{n+1}] \\mid \\mathcal{F}_n\\big] = E[X \\mid \\mathcal{F}_n]', [200, 232], { size: 16, c: 'green', o: at(4) * (1 - end) });
    },
  },
  40: {
    title: 'Where the π in the bell curve comes from',
    beats: [
      { say: 'What’s the area $I$ under $e^{-x^2}$? No ordinary formula has this as its slope, so the usual method is stuck.' },
      { say: 'Do it twice. Put one copy along $x$ and one along $y$ and multiply: a round hill, seen here from above. Its volume is $I^2$.' },
      { say: 'The height is $e^{-x^2} e^{-y^2} = e^{-r^2}$. It depends only on the distance $r$, so slice the hill into rings.' },
      { say: 'Cut a ring and unroll it: a strip of length $2\\pi r$ and height $e^{-r^2}$.', move: 3.6 },
      { say: 'So the volume is the area under $2\\pi r\\,e^{-r^2}$. That extra $r$ is what was missing: this one we can do.', move: 3.4 },
      { say: 'The volume out to radius $r$ is $\\pi(1 - e^{-r^2})$, which closes in on $\\pi$. So $I^2 = \\pi$, and $I = \\sqrt{\\pi}$.', move: 3.6 },
      { say: 'Slide the radius. How far out do you need to go to have 95% of the volume?' },
    ],
    controls: [{ id: 'r', label: '$r$', min: 0.1, max: 2.8, step: 0.05, value: 2.6, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      const r = at(6) > 0 ? tour(at(6), v.r, 0.3) : mix(0.9, 2.6, at(5)), C0 = [102, 118], R = 32, fade = at(4); g.view(PIX, true);
      range(0, 13).reverse().forEach((i) => { const q = (i + 1) * 0.2, h = Math.exp(-q * q), o = during(at(1), (i / 14) * 0.6, (i / 14) * 0.6 + 0.4); g.circle(C0, q * R, { c: 'back', fill: 1, w: 0, o }); g.circle(C0, q * R, { c: 'blue', fill: 0.05 + 0.85 * h, w: 0, o }); }); g.text('seen from above', [102, 222], { size: 12, c: 'soft', o: at(1) }); range(1, 6).forEach((i) => g.circle(C0, i * 0.4 * R, { c: 'ink', w: 1, o: 0.45 * during(at(2), i * 0.08, i * 0.08 + 0.4) }));
      g.circle(C0, r * R, { c: 'yellow', w: 4, o: at(2) }); g.line([C0, [C0[0] + r * R * 0.7071, C0[1] - r * R * 0.7071]], { c: 'yellow', w: 2, o: at(2) }); g.tex('r', [C0[0] + r * R * 0.36 + 9, C0[1] - r * R * 0.36 + 9], { size: 15, c: 'yellow', o: at(2) * (1 - at(5)) });
      const u = at(3), len = 2 * Math.PI * r * R, turn = 2 * Math.PI * (1 - during(u, 0.2, 1)), o3 = u * (1 - during(at(5), 0, 0.3)), base = [mix(C0[0], 200, u), mix(C0[1] + r * R, 262, u)]; if (o3 > 0) g.line(range(0, 80).map((i) => { const s = (i / 80 - 0.5) * len, a = (s / len) * turn; return turn < 0.01 ? [base[0] + s, base[1]] : [base[0] + (len / turn) * Math.sin(a), base[1] - (len / turn) * (1 - Math.cos(a))]; }), { c: 'yellow', w: 7, o: o3 }); g.tex('2\\pi r', [200, 281], { size: 16, c: 'yellow', o: during(u, 0.7, 1) * (1 - during(at(5), 0, 0.3)) });
      g.panel([216, 30, 168, 180], [mix(-2.8, 0, fade), 2.8, 0, mix(1.15, 3, fade)], () => { g.area((x) => Math.exp(-x * x), -2.8, 2.8, { c: 'green', fill: 0.4, o: at(0) * (1 - fade) }); g.plot((x) => Math.exp(-x * x), -2.8, 2.8, { c: 'green', w: 3.5, upto: at(0), o: at(0) * (1 - during(fade, 0, 0.6)) }); const f = (x) => 2 * Math.PI * x * Math.exp(-x * x); g.area(f, 0, r, { c: 'yellow', fill: 0.45, o: fade }); g.plot(f, 0, 2.8, { c: 'yellow', w: 3.5, upto: fade, o: fade }); g.line([[-2.8, 0], [2.8, 0]], { c: 'soft', w: 3, o: at(0) }); });
      g.tex('e^{-x^2}', [372, 48], { size: 17, c: 'green', align: 'right', o: at(0) * (1 - during(fade, 0, 0.5)) }); g.tex('2\\pi r\\,e^{-r^2}', [380, 48], { size: 17, c: 'yellow', align: 'right', o: during(fade, 0.5, 1) }); g.text('0', [mix(300, 220, fade), 224], { size: 12, c: 'soft', o: at(0) }); g.tex('r', [374, 224], { size: 15, c: 'soft', o: fade });
      const vol = Math.PI * (1 - Math.exp(-r * r)); g.tex(`\\pi(1 - e^{-r^2}) = ${T2(vol, 3)}`, [24, 262], { size: 17, c: 'yellow', align: 'left', o: during(at(5), 0.3, 1) }); g.text(`${pct(vol / Math.PI)} of the volume`, [24, 285], { size: 13, align: 'left', o: during(at(5), 0.3, 1) }); g.tex('I = \\sqrt{\\pi}', [380, 268], { size: 20, c: 'green', align: 'right', o: during(at(5), 0.6, 1) });
    },
  },
  5: {
    title: 'Why a good test can still mislead',
    beats: [
      { say: 'Let this square be everyone who takes a test for some illness.' },
      { say: 'Only a thin strip on the left is ill. That’s the starting chance, before any test.' },
      { say: 'The test catches most of them. Shade the part of the strip that tests positive.' },
      { say: 'It also wrongly flags a small share of healthy people. But that share is taken from a very wide strip.' },
      { say: 'You test positive. That throws away everyone unshaded. You’re somewhere in what is left.' },
      { say: 'Push the two shaded pieces together. How much of it is really the ill strip?', move: 3.6 },
      { say: 'Bayes’ rule is this one picture: ill and positive, out of all positives. Make the illness common and watch it change.' },
    ],
    controls: [{ id: 'p', label: 'ill', min: 0.01, max: 0.6, step: 0.01, value: 0.05, format: pct }, { id: 's', label: 'caught', min: 0.5, max: 1, step: 0.01, value: 0.9, format: pct }, { id: 'f', label: 'false alarm', min: 0, max: 0.4, step: 0.01, value: 0.09, format: pct }],
    draw(g, at, v) {
      g.view([0, 400, 300, 0], true);
      const { p, s, f } = v, X = 24, Y = 26, S = 236, split = mix(S, S * p, 1), ill = split * at(1), tp = S * s, fp = S * f, gone = at(4), join = at(5), post = (p * s) / (p * s + (1 - p) * f || 1);
      g.rect(X, Y, S, S, { c: 'soft', fill: 0.16, w: 1, o: at(0) * (1 - 0.75 * gone) });
      g.rect(X, Y, ill, S, { c: 'red', fill: 0.22, w: 1, o: at(1) * (1 - 0.75 * gone) });
      const base = Y + S; g.rect(X, base - tp * at(2), ill, tp * at(2), { c: 'red', fill: 0.95, w: 0, o: at(2) }); g.rect(X + split, base - fp * at(3), S - split, fp * at(3), { c: 'blue', fill: 0.85, w: 0, o: at(3) });
      g.text('everyone', [X + S / 2, 14], { c: 'soft', o: at(0) * (1 - at(1)), size: 13 }); g.text(`ill, ${pct(p)}`, [X, 14], { c: 'red', align: 'left', o: at(1), size: 13 }); g.text('healthy', [X + S, 14], { c: 'soft', align: 'right', o: at(1), size: 13 });
      g.text('caught', [276, base - Math.max(40, tp / 2) - 24], { c: 'red', align: 'left', size: 13, o: at(2) * (1 - join) }); g.text('false alarms', [276, base - Math.min(tp, Math.max(10, fp / 2))], { c: 'blue', align: 'left', size: 13, o: at(3) * (1 - join) });
      const R = 300, w = 66, a = S * post; g.rect(mix(X, R, join), mix(base - tp, base - S, join), mix(split, w, join), mix(tp, a, join), { c: 'red', fill: 0.95, w: 0, o: join }); g.rect(mix(X + split, R, join), mix(base - fp, base - S + a, join), mix(S - split, w, join), mix(fp, S - a, join), { c: 'blue', fill: 0.85, w: 0, o: join });
      g.text('all positives', [R + w / 2, 14], { o: during(at(5), 0.6, 1), size: 13 }); g.text(pct(post), [R + w / 2, base - S + Math.max(12, Math.min(S - 12, a / 2))], { size: 18, bold: true, o: during(at(5), 0.6, 1) });
      g.tex(`\\frac{${pct(p).replace('%', '\\%')} \\times ${pct(s).replace('%', '\\%')}}{\\text{all positives}} = ${pct(post).replace('%', '\\%')}`, [142, 280], { size: 13, o: at(6), c: 'yellow' });
    },
  },
};
/** How many cells of a 90 by 90 grid lie in two of the three discs (counted once for each pair), and in all three. */
const OVER = new Map();
function overlaps(d, cy, r) { if (!OVER.has(d)) { const c = [90, 210, 330].map((t) => [d * Math.cos((t * Math.PI) / 180), cy + d * Math.sin((t * Math.PI) / 180)]); let two = 0, three = 0; for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) { const x = -3 + (6 * (i + 0.5)) / 90, y = -2.6 + (5.6 * (j + 0.5)) / 90; let k = 0; for (const p of c) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < r * r) k++; two += (k * (k - 1)) / 2; three += k === 3 ? 1 : 0; } OVER.set(d, [two, three]); } return OVER.get(d); }

export default { ...FIRST, ...MORE };
