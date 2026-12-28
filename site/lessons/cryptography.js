import { clamp, during, mix } from './stage.js';
import { seeded } from '../books/kit.js';
import partA from './cryptography/a-index.js'; import partB from './cryptography/b-index.js';

// Most of these are drawn straight in stage pixels: x to the right, y down.
const px = (g) => g.view([0, 400, 300, 0], true);
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const md = (a, m) => ((a % m) + m) % m, gcd = (a, b) => (b ? gcd(b, a % b) : a);
const pw = (a, k, m) => { let r = 1 % m; for (let i = 0; i < k; i++) r = (r * a) % m; return r; };
/** Place i of n round a clock, starting at the top. */
const clock = (cx, cy, r, i, n) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
const T = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, ...o });
const hex = (v) => v.toString(16).toUpperCase(), int = (x) => String(Math.round(x));
const perm = (n, seed) => { const r = seeded(seed), a = range(n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.2, 0.8, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 1, 2.4, 0.2, 2, 0.1];
const TEXT = 'thelettercameonacoldmorningandnobodyinthehousecouldreaditsotheysetitonthetableandlookedatthemarksforalongtimemyunclesaidthateverylanguagehashabitsandthatacipherwhichonlymovesthelettersaboutcannothidethemhecountedeachmarkwithapencilandputthenumbersinarowthenhelaughedbecausethetallestonehadtobetheletterweusemostofallandfromtheretherestfellintoplacebeforelunchweknewwhohadwrittenitandwhattheywantedandwhyithadtobekeptfromourfather';
const COUNT = range(26, (i) => (100 * [...TEXT].filter((c) => c.charCodeAt(0) - 97 === i).length) / TEXT.length);
const CURVE = (x) => Math.sqrt(Math.max(0, x ** 3 - 2 * x + 2));
const span = (e) => { const s = 2 ** e, u = [[31557600e9, 'billion years'], [31557600, 'years'], [86400, 'days'], [3600, 'hours'], [1, 'seconds']].find(([x]) => s >= x); return !u ? 'under a second' : s / u[0] >= 1e6 ? 'over a million billion years' : `about ${Math.round(s / u[0]).toLocaleString('en-GB')} ${u[1]}`; };

// Two pictures, a pad and the pixel sums used by chapter 9.
const PIC = 18, RING = (x, y) => { const d = Math.hypot(x - 8.5, y - 8.5); return d > 4.2 && d < 7.6 ? 1 : 0; }, CROSS = (x, y) => (Math.abs(x - y) < 2 || Math.abs(x + y - 17) < 2 ? 1 : 0);
const noise = (seed) => { const r = seeded(seed); return range(PIC * PIC, () => (r() < 0.5 ? 1 : 0)); }, PAD = noise(5), PAD2 = noise(77);
const SHAPE = (x, y) => { const d = Math.hypot(x - 7.5, y - 6.2); return (d < 5.4 && !(Math.abs(x - 5.5) < 1 && Math.abs(y - 5.5) < 1) && !(Math.abs(x - 9.5) < 1 && Math.abs(y - 5.5) < 1)) || (y > 10 && y < 15 && Math.abs(x - 7.5) < 2.6) ? 200 : 40; }, E8 = perm(256, 9);

const first = {
  1: {
    title: 'Why one more bit beats a faster attacker',
    beats: [
      { say: 'A 4-bit key is one cell out of 16. The attacker knows the lock, but not which cell.' },
      { say: 'So it tries them one by one. On average the right one turns up about halfway through.' },
      { say: 'Now add one bit to the key. That doesn’t add one cell. It doubles the whole grid.' },
      { say: 'Three more bits, and it has doubled three more times: 256 cells.' },
      { say: 'If the attacker buys twice the machines, it covers twice the cells in the same time. One bit cancels that.' },
      { say: 'So count in doublings. Speed uses up some of the key’s bits, and the bits left over are the wait.' },
      { say: 'Set the key length and the speed. How long a key keeps out $2^{70}$ guesses a second?' },
    ],
    controls: [{ id: 'k', label: 'key bits', min: 40, max: 128, step: 1, value: 100 }, { id: 's', label: 'speed', min: 20, max: 80, step: 1, value: 60, format: (x) => `2^${x}/s` }],
    draw(g, at, v) {
      px(g); const out = 1 - at(5), k = Math.round(mix(80, v.k, at(6))), s = Math.round(mix(40, v.s, at(6)));
      const cols = mix(mix(4, 8, at(2)), 16, during(at(3), 0, 0.5)), rows = mix(4, 16, during(at(3), 0.4, 1)), size = mix(mix(44, 27, at(2)), 13.5, at(3)), x0 = 24, y0 = 52, bits = Math.round(Math.log2(Math.round(cols) * Math.round(rows)));
      const total = cols * rows, tried = mix(8 * at(1) * (1 - at(2)), 64, at(4)) + 64 * during(at(4), 0.5, 1), n = tried;
      if (out > 0) {
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * Math.round(cols) + c, on = clamp(Math.min(cols - c, rows - r)), done = i < n; g.rect(x0 + c * size, y0 + r * size, size - 1.5, size - 1.5, { c: done ? 'red' : 'blue', fill: done ? 0.6 : 0.3, w: 0, o: on * out * at(0) }); }
        const kc = at(3) > 0.5 ? [11, 8] : [1, 2]; g.dot([x0 + kc[0] * size + size / 2 - 1, y0 + kc[1] * size + size / 2 - 1], { c: 'yellow', r: 4, o: out * during(at(0), 0.5, 1) });
        T(g, `${bits} bits`, 380, 64, { size: 22, bold: true, align: 'right', o: out }); T(g, `${Math.round(total)} keys`, 380, 92, { c: 'blue', align: 'right', o: out * at(0) }); T(g, `${Math.round(n)} tried`, 380, 114, { c: 'red', align: 'right', o: out * Math.max(at(1) * (1 - at(2)), at(4)) });
        T(g, 'the right key', 380, 136, { c: 'yellow', align: 'right', o: out * during(at(0), 0.5, 1) });
      }
      const o = at(5), X = (b) => 24 + b * 2.72, fast = Math.min(s, k - 1), left = k - 1 - fast;
      g.rect(X(0), 104, X(k * o) - 24, 34, { c: 'blue', fill: 0.18, w: 1.5, o }); g.rect(X(0), 104, X(fast) - 24, 34, { c: 'red', fill: 0.6, w: 0, o: during(at(5), 0.3, 1) }); g.rect(X(fast), 104, (X(k - 1) - X(fast)) * during(at(5), 0.5, 1), 34, { c: 'yellow', fill: 0.7, w: 0, o });
      T(g, `key: ${k} bits`, 24, 84, { c: 'blue', align: 'left', size: 15, o }); T(g, `${fast} bits used up by speed`, 24, 160, { c: 'red', align: 'left', o }); T(g, `${left} bits of waiting`, 24, 182, { c: 'yellow', align: 'left', o }); g.tex(`2^{${left}}\\ \\text{seconds}`, [150, 182], { c: 'yellow', align: 'left', size: 14, o });
      T(g, k - 1 <= s ? 'found within a second' : span(left), 200, 236, { size: 21, bold: true, o: during(at(5), 0.6, 1) }); T(g, 'the last bit is lost to luck: half the keys', 24, 204, { c: 'soft', align: 'left', o, size: 12 });
    },
  },
  2: {
    title: 'Why shifting the alphabet hides nothing',
    beats: [
      { say: 'Count the letters in a page of English. E towers over the rest, and T, A and O come next.' },
      { say: 'Here is a secret message with every letter moved 7 places on. Its bars move too, but as one block.', move: 4 },
      { say: 'The names under the bars changed, but lay the English shape on top, moved 7 along. It’s the same shape.', move: 3 },
      { say: 'So slide it back until it fits English. There’s only one good fit, and it gives the key.', move: 4 },
      { say: 'Use three shifts in turn instead, and three copies of the shape blur together. The peaks sink.' },
      { say: 'But take every third letter and each pile is one plain shift again, with its shape back.' },
      { say: 'Try to fit the shape yourself. Watch the score as you slide.' },
    ],
    controls: [{ id: 's', label: 'slide back', min: 0, max: 25, step: 1, value: 0 }],
    draw(g, at, v) {
      px(g); const end = at(6), W = 13.8, x0 = 21, key = 7, blur = at(4) * (1 - at(5)), three = [0, 6, 15];
      const slid = mix(key * at(1) * (1 - at(3)), key - v.s, end), bar = (h, base, col, i, o, k = 5.2) => h * o > 0 && g.rect(x0 + i * W + 1, base - h * k, W - 2, h * k, { c: col, fill: 0.8, w: 0, o });
      ENGLISH.forEach((h, i) => { bar(h * at(0), 118, 'blue', i, 1, 6.6); T(g, LETTERS[i], x0 + (i + 0.5) * W, 128, { size: 11, c: 'soft', o: at(0) }); });
      T(g, 'English', 379, 32, { c: 'blue', align: 'right', o: at(0) });
      const o2 = during(at(1), 0, 0.3); COUNT.forEach((h, i) => { for (const w of [-26, 0, 26]) { const p = i + slid + w; if (p > -0.99 && p < 25.99) bar(h * (1 - blur), 258, 'yellow', p, o2 * clamp(Math.min(p + 1, 26 - p))); } });
      if (blur > 0) range(26, (i) => bar(three.reduce((t, k) => t + COUNT[md(i - k, 26)], 0) / 3, 258, 'yellow', i, blur));
      range(26, (i) => T(g, LETTERS[i], x0 + (i + 0.5) * W, 268, { size: 11, c: 'soft', o: o2 }));
      const ghost = at(2) * (1 - during(at(3), 0.7, 1)); if (ghost > 0) ENGLISH.forEach((h, i) => { const p = md(i + (at(3) > 0 ? slid : key * at(2)), 26), y = mix(118, 258, at(2)); if (p <= 25.01) g.rect(x0 + p * W + 1, y - h * 5.2, W - 2, h * 5.2, { c: 'blue', fill: 0, w: 1.5, o: ghost }); });
      T(g, blur > 0.5 ? 'three shifts mixed' : at(5) > 0.5 && !end ? 'every third letter' : 'secret message', 379, 148, { c: 'yellow', align: 'right', o: o2 });
      const near = Math.round(slid), fit = COUNT.reduce((t, h, i) => t + h * ENGLISH[md(i + near, 26)], 0) / Math.sqrt(ENGLISH.reduce((t, h) => t + h * h, 0) * COUNT.reduce((t, h) => t + h * h, 0)), so = Math.max(at(3) * (1 - at(4)), end);
      T(g, `fit: ${Math.round(fit * 100)}%`, 379, 168, { size: 16, bold: true, align: 'right', c: fit > 0.85 ? 'green' : 'red', o: so });
      T(g, end ? `slid back by ${v.s}` : 'slid back by 7', 379, 286, { align: 'right', o: during(at(3), 0.7, 1) * (1 - at(4)) + end });
    },
  },
  3: {
    title: 'When multiplying can be undone',
    beats: [
      { say: 'Arithmetic mod 12 lives on a clock. Go past 11 and you are back at 0.' },
      { say: 'Multiplying by 5 means taking steps of 5. One step, two steps, three steps.' },
      { say: 'Keep walking. With steps of 5 you land on every number once before getting home.', move: 5 },
      { say: 'One of those landings is on 1, after 5 steps. So $5 \\times 5 = 1$ here: 5 undoes itself.' },
      { say: 'Now take steps of 4. You are home after only three steps, and never came near 1.' },
      { say: '4 and 12 share a factor, so every landing shares it too. No landing on 1 means no way to undo.' },
      { say: 'Choose a clock and a step. Which steps reach everything?' },
    ],
    controls: [{ id: 'n', label: 'clock', min: 5, max: 24, step: 1, value: 12 }, { id: 'a', label: 'step', min: 1, max: 23, step: 1, value: 7 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, n = end ? v.n : 12, second = at(4) > 0, a = end ? v.a % n : second ? 4 : 5, d = gcd(n, a), loop = n / d, C = [138, 152], R = 112;
      const walked = end ? loop * at(6) : second ? 3 * at(4) : 3 * at(1) + 9 * at(2), P = (i) => clock(...C, R, md(i, n), n);
      g.circle(C, R, { c: 'faint', w: 2, to: 360 * at(0) });
      const path = range(Math.floor(walked) + 1, (i) => P(i * a)); if (walked % 1 > 0) path.push(mix(P(Math.floor(walked) * a), P((Math.floor(walked) + 1) * a), walked % 1));
      if (path.length > 1) g.line(path, { c: d === 1 ? 'blue' : 'red', w: 2, o: 0.75 });
      const hit = new Set(range(Math.floor(walked + 1e-6) + 1, (i) => (i * a) % n)), inv = range(n).find((k) => (k * a) % n === 1), one = Math.max(at(3) * (1 - at(4)), end ? 1 : 0);
      range(n, (i) => g.node(String(i), P(i), { r: 11, size: 12, c: i === 1 && one > 0.5 && d === 1 ? 'yellow' : walked > 0 && hit.has(i) ? (d === 1 ? 'blue' : 'red') : 'soft', o: during(at(0), (i / n) * 0.7, (i / n) * 0.7 + 0.3), fill: walked > 0 && hit.has(i) }));
      T(g, `steps of ${a}`, 272, 60, { size: 17, bold: true, align: 'left', c: d === 1 ? 'blue' : 'red', o: during(at(1), 0, 0.4) });
      T(g, `${Math.min(loop, hit.size)} of ${n} reached`, 272, 88, { align: 'left', o: during(at(1), 0, 0.4) });
      if (d === 1) { T(g, `on 1 after ${inv} step${inv === 1 ? '' : 's'}`, 272, 132, { c: 'yellow', align: 'left', o: one }); g.tex(`${a} \\times ${inv} \\equiv 1`, [272, 160], { align: 'left', c: 'yellow', o: one }); } else { T(g, `shared factor ${d}`, 272, 132, { c: 'red', align: 'left', o: end ? 1 : at(5) }); T(g, 'never lands on 1', 272, 154, { c: 'red', align: 'left', o: end ? 1 : at(5) }); }
    },
  },
  4: {
    title: 'Finding a common factor with squares',
    beats: [
      { say: 'Here is a floor, 30 by 21. What is the biggest square tile that covers it exactly?' },
      { say: 'Lay the largest square that fits. It leaves a strip 9 wide.' },
      { say: 'A tile that fits the whole floor fits that square, so it must fit the strip as well. Do the same there.' },
      { say: 'Two squares of side 9 leave a strip 9 by 3. Three squares of side 3 fill that with nothing over.' },
      { say: 'So the answer is 3, and it goes back up: 3 measures every square we laid, so it tiles the whole floor.', move: 3 },
      { say: 'Each round of squares was one division with a remainder. That is Euclid’s algorithm.' },
      { say: 'Change the sides. When the last square has side 1, the numbers share no factor at all.' },
    ],
    controls: [{ id: 'a', label: 'width', min: 8, max: 40, step: 1, value: 34 }, { id: 'b', label: 'height', min: 4, max: 24, step: 1, value: 21 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, a = end ? v.a : 30, b = end ? v.b : 21, k = Math.min(352 / a, 200 / b, 11), x0 = 24, y0 = 44, sq = [], eqs = []; let [x, y, w, t, round] = [0, 0, a, b, 0];
      while (w > 0 && t > 0) { const s = Math.min(w, t); eqs.push([Math.max(w, t), s, Math.floor(Math.max(w, t) / s), Math.max(w, t) % s]); if (w >= t) { while (w >= t) { sq.push([x, y, s, round]); x += s; w -= s; } } else while (t >= w) { sq.push([x, y, s, round]); y += s; t -= s; } round++; }
      const G = gcd(a, b), show = [at(1), at(2), at(3)], cols = ['blue', 'pink', 'yellow', 'green', 'red'], tile = end ? 1 : at(4);
      g.rect(x0, y0, a * k * at(0), b * k, { c: 'soft', fill: 0.12, o: during(at(0), 0, 0.3) }); T(g, `${a}`, x0 + (a * k) / 2, y0 - 14, { o: at(0), size: 15 }); T(g, `${b}`, x0 + a * k + 14, y0 + (b * k) / 2, { o: at(0), size: 15 });
      if (tile > 0) for (let i = 0; i < a / G; i++) for (let j = 0; j < b / G; j++) g.rect(x0 + i * G * k, y0 + j * G * k, G * k, G * k, { c: 'soft', fill: (i + j) % 2 ? 0.05 : 0.2, w: 0, o: tile * clamp(3 * tile - (2 * i) / (a / G)) });
      sq.forEach(([X, Y, s, r], i) => { const o = end ? during(at(6), (0.6 * i) / sq.length, (0.6 * i) / sq.length + 0.4) : show[Math.min(2, r)], p = during(o, 0, 0.8), c = cols[r % 5]; if (o > 0) { g.rect(x0 + X * k, y0 + Y * k, s * k * p, s * k * p, { c, fill: 0.35 * (1 - 0.5 * tile), w: 2 }); if (s * k > 18) T(g, String(s), x0 + (X + s / 2) * k, y0 + (Y + s / 2) * k, { size: s * k > 40 ? 18 : 12, o: during(o, 0.6, 1) }); } });
      const o5 = end ? 1 : at(5); g.tex(eqs.slice(0, 3).map(([p, s, q, m]) => `${p} = ${q} \\times ${s} + ${m}`).join(',\\ \\ ') + (eqs.length > 3 ? ',\\ \\ldots' : ''), [24, 266], { size: 13, align: 'left', o: o5 }); T(g, `largest tile: ${G}`, 376, 286, { align: 'right', c: 'yellow', o: during(at(3), 0.6, 1), size: 14 });
    },
  },
  5: {
    title: 'Why the order divides the group',
    beats: [
      { say: 'Take the 12 numbers from 1 to 12, with multiplication mod 13.' },
      { say: 'Start at 1 and keep multiplying by 3. After three steps you are back: 1, 3, 9.' },
      { say: 'Start from 2 instead. Same rule, new numbers: 2, 6, 5. Again three steps, because it is the first loop times 2.' },
      { say: 'Carry on until every number is used. Loops never overlap, and all have the same length.' },
      { say: 'So 12 numbers split into equal loops of 3. The loop length has to divide 12.' },
      { say: 'That’s Lagrange’s theorem. Choose the multiplier. Can you find one whose loop takes in all 12?', move: 3 },
    ],
    controls: [{ id: 'a', label: 'multiply by', min: 2, max: 12, step: 1, value: 5 }],
    draw(g, at, v) {
      px(g); const end = at(5) > 0, a = end ? v.a : 3, split = (m) => { const seen = new Set(), all = []; for (let s = 1; s < 13; s++) if (!seen.has(s)) { const l = []; let x = s; while (!seen.has(x)) { seen.add(x); l.push(x); x = (x * m) % 13; } all.push(l); } return all; }, loops = split(a), was = {}; split(3).forEach((l, i) => l.forEach((x, j) => { was[x] = clock(200 * ((i % 2) + 0.5), 36 + 106 * (Math.floor(i / 2) + 0.5), 42, j, 3); }));
      const L = loops.length, len = loops[0].length, colr = ['blue', 'yellow', 'green', 'pink', 'red', 'soft'], per = L > 4 || L === 3 ? 3 : L > 1 ? Math.ceil(L / (L > 2 ? 2 : 1)) : 1, rows = Math.ceil(L / per), R = L === 1 ? 88 : L === 2 ? 64 : L <= 4 ? 42 : 26;
      const go = (i) => (end ? at(5) : i === 0 ? at(1) : i === 1 ? at(2) : during(at(3), (i - 2) * 0.4, (i - 2) * 0.4 + 0.6));
      loops.forEach((l, i) => {
        const o = go(i), C = [(400 / per) * ((i % per) + 0.5), 36 + (212 / rows) * (Math.floor(i / per) + 0.5)], to = l.map((_, j) => clock(...C, R, j, len)), from = l.map((x) => (end ? was[x] : [28 + (x - 1) * 31.2, 152])), P = l.map((_, j) => mix(from[j], to[j], during(o, 0, 0.5)));
        range(len, (j) => { const s = during(o, 0.45 + (0.5 * j) / len, 0.5 + (0.5 * (j + 1)) / len), [p, q] = [P[j], P[(j + 1) % len]], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, sh = Math.min(14, d / 3) / d; if (s > 0 && len > 1) g.arrow(mix(p, q, sh), mix(p, q, 1 - sh), { c: colr[i % 6], w: 2, upto: s, o: 0.8 }); });
        l.forEach((x, j) => g.node(String(x), P[j], { r: 12, size: 12, c: o > 0.3 ? colr[i % 6] : 'soft', o: at(0) * during(at(0), (x / 13) * 0.6, (x / 13) * 0.6 + 0.4) }));
      });
      T(g, `each arrow: times ${a}, mod 13`, 200, 18, { c: 'soft', o: during(at(1), 0, 0.4) }); const o4 = end ? 1 : at(4); g.tex(`12 = ${L} \\times ${len}`, [200, 274], { size: 20, c: 'yellow', o: o4 });
    },
  },
  7: {
    title: 'Why collisions come so soon',
    beats: [
      { say: 'Put 5 people in a room. A shared birthday seems unlikely, with 365 days to choose from.' },
      { say: 'But don’t count people. Count pairs, because any pair could match. Five people make 10 pairs.' },
      { say: 'Add people and the lines explode. With 23 there are 253 pairs, each with its own small chance.', move: 4 },
      { say: 'That’s enough to make a match more likely than not. The chance climbs along this curve.' },
      { say: 'Twice the people make about four times the pairs. So trouble starts near the square root of the number of days.' },
      { say: 'A hash with $b$ bits has $2^b$ possible “birthdays”, so a collision is due after about $2^{b/2}$ tries.' },
      { say: 'Move the number of people. Where does it become a near certainty?' },
    ],
    controls: [{ id: 'n', label: 'people', min: 2, max: 60, step: 1, value: 35 }],
    draw(g, at, v) {
      px(g); const n = mix(mix(mix(5, 23, at(2)), 46, at(4) * (1 - at(5))), v.n, at(6)), m = Math.round(n), C = [112, 142], R = 88, pairs = (m * (m - 1)) / 2, p = (k) => 1 - range(k).reduce((t, i) => t * (1 - i / 365), 1);
      const link = at(1); for (let i = 0; i < m; i++) for (let j = 0; j < i; j++) g.line([clock(...C, R, i, m), clock(...C, R, j, m)], { c: 'yellow', w: 1, o: Math.min(0.8, 9 / m) * link, upto: link });
      range(m, (i) => g.dot(clock(...C, R, i, m), { c: 'blue', r: m > 30 ? 3.5 : 6, o: during(at(0), (i / m) * 0.6, (i / m) * 0.6 + 0.4) }));
      T(g, `${m} people`, 60, 262, { c: 'blue', o: at(0), size: 15 }); T(g, `${pairs.toLocaleString('en-GB')} pairs`, 162, 262, { c: 'yellow', o: link, size: 15 });
      g.panel([222, 40, 168, 200], [-7, 64, -0.14, 1.08], () => { const o = at(3); g.axes({ step: 20, ystep: 0.5, o, x: [0, 62], y: [0, 1.05] }); g.line([[0, 0.5], [62, 0.5]], { c: 'faint', o, dash: true }); g.plot((x) => p(Math.round(x)), 1, 62, { c: 'green', upto: o, o, n: 61 }); g.line([[m, 0], [m, p(m)]], { c: 'blue', o: at(3), w: 2 }); g.dot([m, p(m)], { c: 'green', o: at(3), r: 6 }); });
      T(g, 'chance of a match', 310, 24, { c: 'green', o: at(3) }); T(g, `${Math.round(p(m) * 100)}%`, 310, 262, { c: 'green', size: 18, bold: true, o: at(3) });
      g.tex('n \\approx \\sqrt{365} \\approx 19', [310, 286], { size: 13, o: at(4) * (1 - at(5)) }); g.tex('2^{b/2}\\ \\text{tries, not}\\ 2^{b}', [310, 286], { size: 14, o: at(5) });
    },
  },
  8: {
    title: 'How much a leak is really worth',
    beats: [
      { say: 'Two machines each print one of six symbols. Blue and red show how often. A coin picks a machine, and you see one symbol.' },
      { say: 'Which machine was it? The best you can do is name the one with the taller bar for that symbol.' },
      { say: 'Where the bars are level you learn nothing. All your edge comes from the parts that stick out.' },
      { say: 'Stack the parts where blue sticks out. The total is the distance between the machines.' },
      { say: 'A blind guess is right half the time. You gain exactly half of that distance on top.' },
      { say: 'Good encryption makes the two machines nearly identical, so nobody’s guess is worth anything. Bring them together.' },
    ],
    controls: [{ id: 't', label: 'closeness', min: 0, max: 1, step: 0.01, value: 0.5, format: (x) => `${Math.round(x * 100)}%` }],
    draw(g, at, v) {
      px(g); const t = v.t * at(5), P = [0.3, 0.22, 0.05, 0.18, 0.05, 0.2], Q0 = [0.08, 0.2, 0.22, 0.18, 0.27, 0.05], Q = Q0.map((q, i) => mix(q, P[i], t)), K = 420, base = 176, D = P.reduce((s, p, i) => s + Math.max(0, p - Q[i]), 0), j = at(3);
      let top = 0; P.forEach((p, i) => {
        const x = 20 + i * 47, lo = Math.min(p, Q[i]), up = during(at(0), i * 0.08, i * 0.08 + 0.5);
        g.rect(x, base - p * K * up, 18, p * K * up, { c: 'blue', fill: 0.75, w: 0, o: 1 - 0.55 * at(2) }); g.rect(x + 20, base - Q[i] * K * up, 18, Q[i] * K * up, { c: 'red', fill: 0.75, w: 0, o: 1 - 0.55 * at(2) });
        T(g, 'ABCDEF'[i], x + 19, base + 13, { c: 'soft', o: at(0) }); const say = Math.abs(p - Q[i]) < 0.004 ? 'toss' : p > Q[i] ? 'blue' : 'red'; T(g, say, x + 19, base + 32, { size: 12, c: say === 'toss' ? 'soft' : say, o: during(at(1), i * 0.1, i * 0.1 + 0.4) });
        if (p > Q[i] && at(2) > 0) { const h = (p - lo) * K; g.rect(x, base - p * K, 18, h, { c: 'blue', w: 2, fill: 0.9, o: at(2) }); g.rect(mix(x, 330, j), mix(base - p * K, base - top - h, j), mix(18, 34, j), h, { c: 'yellow', w: 1, fill: 0.85, o: j }); top += h; } else if (p < Q[i]) g.rect(x + 20, base - Q[i] * K, 18, (Q[i] - lo) * K, { c: 'red', w: 2, fill: 0.9, o: at(2) });
      });
      T(g, `distance ${D.toFixed(2)}`, 347, base + 13, { c: 'yellow', o: during(j, 0.6, 1) }); const o = at(4), w = 300; g.rect(50, 240, w, 18, { c: 'soft', fill: 0.1, w: 1, o }); g.rect(50, 240, (w / 2) * o, 18, { c: 'soft', fill: 0.6, w: 0, o }); g.rect(50 + w / 2, 240, ((w * D) / 2) * during(o, 0.4, 1), 18, { c: 'yellow', fill: 0.9, w: 0, o });
      T(g, 'right by luck: 50%', 50, 274, { c: 'soft', align: 'left', o }); T(g, `right in all: ${Math.round(50 + 50 * D)}%`, 350, 274, { c: 'yellow', align: 'right', size: 15, bold: true, o });
    },
  },
  9: {
    title: 'A perfect pad, and how to ruin it',
    beats: [
      { say: 'Here is a secret picture: one bit for each square.' },
      { say: 'And here is a pad: the same number of bits, each one a fair coin toss.' },
      { say: 'Where the pad is lit, flip the picture’s square. The result looks like coin tosses too.', move: 4 },
      { say: 'It really does hide everything. With a different pad, a cross would have given the very same result.' },
      { say: 'Now send that cross as well, but lazily with the same pad again.' },
      { say: 'Combine the two results. Each square was flipped by the same pad twice, so the pad cancels, and both pictures appear.', move: 4 },
      { say: 'Choose how much of the pad is reused. Only those rows give the pictures away.' },
    ],
    controls: [{ id: 'r', label: 'rows reused', min: 0, max: 18, step: 1, value: 9 }],
    draw(g, at, v) {
      px(g); const S = 5.6, W = PIC * S, end = at(6) > 0, xs = [24, 150, 276];
      const draw = (f, x, y, col, o, upto = 1) => { if (o <= 0) return; g.rect(x, y, W, W, { c: 'soft', fill: 0.06, w: 1, o }); for (let r = 0; r < PIC; r++) for (let c = 0; c < PIC; c++) if (r * PIC + c < upto * PIC * PIC && f(c, r)) g.rect(x + c * S, y + r * S, S - 0.6, S - 0.6, { c: col, fill: 0.95, w: 0, o }); };
      const pad = (c, r) => PAD[r * PIC + c], pad2 = (c, r) => (!end || r < v.r ? pad(c, r) : PAD2[r * PIC + c]), c1 = (c, r) => RING(c, r) ^ pad(c, r), c2 = (c, r) => CROSS(c, r) ^ pad2(c, r), other = (c, r) => CROSS(c, r) ^ c1(c, r), up = 28, lo = 162, swap = at(3) * (1 - at(4));
      const tag = (s, x, y, c, o) => T(g, s, x + W / 2, y - 12, { c, o, size: 12 }), sign = (s, x, y, o) => T(g, s, x, y + W / 2, { size: 18, o, c: 'soft' }), f5 = 1 - at(5);
      draw(RING, xs[0], up, 'blue', at(0) * (1 - swap) * f5, at(0)); draw(CROSS, xs[0], up, 'pink', swap); tag(swap > 0.5 ? 'or this one?' : 'picture', xs[0], up, swap > 0.5 ? 'pink' : 'blue', at(0) * f5);
      draw(pad, xs[1], up, 'soft', at(1) * (1 - swap) * f5, at(1)); draw(other, xs[1], up, 'soft', swap); tag(swap > 0.5 ? 'a different pad' : 'pad', xs[1], up, 'soft', at(1) * f5); sign('+', 138, up, at(1) * f5); sign('=', 264, up, at(2) * f5);
      const go = at(5), y1 = mix(up, 92, go); draw(c1, mix(xs[2], xs[0], go), y1, 'yellow', at(2), at(2)); tag('sent', mix(xs[2], xs[0], go), y1, 'yellow', at(2));
      draw(CROSS, xs[0], lo, 'pink', at(4) * f5, at(4)); draw(pad2, xs[1], lo, 'soft', at(4) * f5); draw(c2, mix(xs[2], xs[1], go), mix(lo, 92, go), 'yellow', at(4), at(4)); tag('second picture', xs[0], lo, 'pink', at(4) * f5); tag('same pad', xs[1], lo, 'soft', at(4) * f5); tag('also sent', mix(xs[2], xs[1], go), mix(lo, 92, go), 'yellow', at(4)); sign('+', 138, lo, at(4) * f5); sign('=', 264, lo, at(4) * f5);
      const o = during(at(5), 0.4, 1); sign('+', 138, 92, o); sign('=', 264, 92, o); draw((c, r) => c1(c, r) ^ c2(c, r), xs[2], 92, 'green', o, o); tag(end ? 'combined' : 'no pad left', xs[2], 92, 'green', o); if (end) T(g, `${v.r} of 18 rows used the same pad`, 200, 232, { c: 'green', o: at(6) });
      T(g, 'the same result', xs[2] + W / 2, up + W + 14, { c: 'yellow', o: swap, size: 12 });
    },
  },
  10: {
    title: 'Random-looking bits from a tiny loop',
    beats: [
      { say: 'Four cells hold four bits. This tiny machine will make a stream that looks random.' },
      { say: 'One step: the last bit drops out, everything shifts along, and two old bits combine to fill the gap.', move: 4 },
      { say: 'Each step lands on a new pattern of four bits. Mark each pattern on a ring.', move: 5 },
      { say: 'There are 16 patterns, and all zeros would stay stuck. So the longest possible ring has 15.' },
      { say: 'After 15 steps the machine is where it began, and the stream repeats for ever.' },
      { say: 'Worse, the rule is so simple that eight bits of output give it away, and with it everything to come.' },
      { say: 'Move the first tap. Some choices give the full ring of 15, others fall into a short one.' },
    ],
    controls: [{ id: 't', label: 'tap', min: 1, max: 3, step: 1, value: 2 }, { id: 'k', label: 'step', min: 0, max: 15, step: 1, value: 9 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, tap = end ? v.t : 1, states = [[1, 0, 0, 0]]; for (let i = 0; i < 16; i++) { const s = states[i]; states.push([s[tap - 1] ^ s[3], s[0], s[1], s[2]]); }
      const full = states.findIndex((s, i) => i && s.join('') === states[0].join('')), k = end ? v.k * at(6) : at(1) + 13 * at(2) + at(4), i = Math.min(15, Math.floor(k + 1e-6)), f = k - i, s = states[i], C = [294, 142], R = 64;
      const x0 = 36, y0 = 84, w = 37; for (let j = 0; j < 4; j++) { g.rect(x0 + j * w, y0, w, w, { c: j === tap - 1 || j === 3 ? 'pink' : 'blue', fill: 0.12, o: at(0) }); }
      s.forEach((b, j) => T(g, String(b), x0 + (j + 0.5 + f) * w, y0 + w / 2, { size: 19, bold: true, o: at(0) * (j === 3 ? 1 - f : 1), c: j === 3 && f > 0 ? 'yellow' : 'ink' })); if (f > 0.02) T(g, String(states[i + 1][0]), x0 + (f - 0.5) * w, y0 + w / 2, { size: 19, bold: true, o: f, c: 'pink' });
      const o1 = during(at(1), 0, 0.4), a = x0 + (tap - 0.5) * w, z = x0 + 3.5 * w; g.line([[z, y0], [z, 56], [x0 - 18, 56], [x0 - 18, y0 + w / 2], [x0 - 4, y0 + w / 2]], { c: 'pink', o: o1, w: 2 }); g.line([[a, y0], [a, 56]], { c: 'pink', o: o1, w: 2 }); g.node('⊕', [a, 56], { r: 9, c: 'pink', size: 14, o: o1, fill: false });
      const outN = Math.min(i, 15), stream = states.slice(0, outN).map((q) => q[3]).join(''); T(g, 'output so far', 18, 156, { c: 'soft', align: 'left', o: o1 }); T(g, stream || ' ', 18, 178, { mono: true, align: 'left', c: 'yellow', size: 16, o: o1 });
      const ring = at(2), n = full > 0 ? full : 15; if (ring > 0) { range(n, (j) => { const on = j <= i || at(4) > 0; g.dot(clock(...C, R, j, n), { c: j === i % n ? 'yellow' : on ? 'blue' : 'faint', r: j === i % n ? 7 : 4, o: ring }); const p = clock(...C, R + 21, j, n); T(g, on ? states[j].join('') : '', p[0], p[1], { size: 11, mono: true, c: j === i % n ? 'yellow' : 'soft', o: ring }); }); T(g, `ring of ${n}`, C[0], C[1], { size: 16, bold: true, o: end ? 1 : at(3), c: n === 15 ? 'green' : 'red' }); T(g, '0000 is stuck', C[0], C[1] + 20, { size: 12, c: 'soft', o: at(3) * (1 - at(4)) }); }
      const g8 = at(5) * (1 - at(6)); g.rect(14, 167, 81, 22, { c: 'red', fill: 0.15, o: g8 }); T(g, 'eight bits, four equations,\nfour unknown taps: solved', 18, 212, { c: 'red', align: 'left', o: g8 }); T(g, 'tap', a, y0 + w + 12, { size: 12, c: 'pink', o: at(6) });
    },
  },
  11: {
    title: 'How to scramble so that it unscrambles',
    beats: [
      { say: 'Split a block in two halves, A and 6. We want to scramble it with a key, and be able to undo it.' },
      { say: 'Send a copy of the right half through any messy function $f$ you like. It needn’t be reversible at all.' },
      { say: 'Add its output to the left half, bit by bit. The right half itself is untouched.' },
      { say: 'Swap the halves. That’s one round, and the next round will scramble the other side.' },
      { say: 'To undo it, look: the old right half is still there in plain sight. So we can work out $f$ of it again.' },
      { say: 'Adding the same thing twice cancels it. The left half returns, and $f$ was only ever run forwards.' },
      { say: 'Change the block and the key. The way back works every time, however ugly the table for $f$.' },
    ],
    controls: [{ id: 'm', label: 'block', min: 0, max: 255, step: 1, value: 92, format: (x) => x.toString(16).toUpperCase().padStart(2, '0') }, { id: 'k', label: 'key', min: 0, max: 15, step: 1, value: 9, format: hex }],
    draw(g, at, v) {
      px(g); const m = Math.round(mix(0xa6, v.m, at(6))), key = Math.round(mix(3, v.k, at(6))), F = [3, 9, 9, 0, 12, 5, 7, 12, 3, 14, 1, 9, 6, 6, 11, 2], L = m >> 4, R = m & 15, f = F[R ^ key], N = L ^ f, xl = 92, xr = 236, y1 = 42, y2 = 138, y3 = 248;
      const box = (s, x, y, c, o) => { g.rect(x - 24, y - 17, 48, 34, { c, fill: 0.2, o }); T(g, s, x, y, { size: 19, bold: true, o }); }, wire = (p, o, c = 'soft') => g.line(p, { c, w: 2, upto: o, o: o > 0 ? 1 : 0 });
      box(hex(L), xl, y1, 'blue', at(0)); box(hex(R), xr, y1, 'green', at(0)); wire([[xr, 59], [xr, 88], [186, 88]], at(1), 'green'); g.node('f', [168, 88], { r: 16, c: 'pink', size: 16, o: during(at(1), 0.3, 0.7), fill: false }); T(g, `key ${hex(key)}`, 168, 60, { c: 'pink', size: 12, o: during(at(1), 0.3, 0.7) }); wire([[152, 88], [103, 88]], at(2), 'pink'); T(g, hex(f), 130, 77, { c: 'pink', o: during(at(1), 0.7, 1), size: 15, bold: true });
      wire([[xl, 59], [xl, 78]], at(2), 'blue'); g.node('⊕', [xl, 88], { r: 10, c: 'yellow', o: at(2), fill: false, size: 15 });
      const sw = at(3), cross = during(sw, 0.1, 0.9), yb = mix(118, y2, sw); wire([[xl, 98], [xl, 104]], at(2), 'yellow'); wire([[xr, 88], [xr, 104]], at(2), 'green'); box(hex(N), mix(xl, xr, cross), yb + 4, 'yellow', during(at(2), 0.5, 1)); box(hex(R), mix(xr, xl, cross), yb + 4, 'green', during(at(2), 0.5, 1));
      wire([[xl, 103], [xr, y2 - 13]], sw, 'yellow'); wire([[xr, 103], [xl, y2 - 13]], sw, 'green');
      const b = at(4), back = at(5); wire([[xl, y2 + 22], [xl, 192], [152, 192]], b, 'green'); g.node('f', [168, 192], { r: 16, c: 'pink', size: 16, o: during(b, 0.4, 0.8), fill: false }); wire([[184, 192], [225, 192]], during(b, 0.5, 1), 'pink'); T(g, hex(f), 203, 181, { c: 'pink', o: during(b, 0.7, 1), size: 15, bold: true }); wire([[xr, y2 + 22], [xr, 182]], b, 'yellow'); g.node('⊕', [xr, 192], { r: 10, c: 'blue', o: during(b, 0.6, 1), fill: false, size: 15 });
      wire([[xr, 202], [xr, y3 - 18]], back, 'blue'); box(hex(L), mix(xr, xl, during(back, 0.6, 1)), y3 + 4, 'blue', during(back, 0.3, 0.6)); box(hex(R), mix(xl, xr, during(back, 0.6, 1)), y3 + 4, 'green', during(back, 0.3, 0.6));
      T(g, 'block', 388, y1, { align: 'right', c: 'soft', o: at(0) }); T(g, 'scrambled', 388, y2 + 4, { align: 'right', c: 'yellow', o: during(at(3), 0.5, 1) }); T(g, 'block again', 388, y3 + 4, { align: 'right', c: 'blue', o: during(back, 0.6, 1) }); T(g, `${hex(f)} ⊕ ${hex(f)} = 0`, 388, 192, { align: 'right', c: 'pink', o: back }); T(g, 'left', xl, 15, { size: 12, c: 'blue', o: at(0) }); T(g, 'right', xr, 15, { size: 12, c: 'green', o: at(0) });
    },
  },
  12: {
    title: 'How AES spreads one change everywhere',
    beats: [
      { say: 'AES works on 16 bytes in a square. Change just one of them, and follow the damage.' },
      { say: 'First a lookup table replaces each byte. The value changes a lot, but it stays in its own cell.' },
      { say: 'Next, each row slides left: by 0, 1, 2 and 3 places, coming back in on the right.', move: 3.6 },
      { say: 'Then the four bytes of each column are blended together. One changed byte becomes four.' },
      { say: 'Second round. The slide carries those four into four different columns.', move: 3.6 },
      { say: 'And blending spoils every column. After two rounds, one byte has touched all 16.' },
      { say: 'Start from another cell and step through. Does it ever take three rounds?', move: 5 },
    ],
    controls: [{ id: 'b', label: 'cell', min: 1, max: 16, step: 1, value: 4 }, { id: 'k', label: 'stage', min: 0, max: 4, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, b = end ? v.b - 1 : 9, stage = end ? v.k * at(6) : at(2) + at(3) + at(4) + at(5), S = 50, x0 = 28, y0 = 48, r0 = b >> 2, c0 = b % 4, c1 = md(c0 - r0, 4);
      const k = Math.floor(stage + 1e-6), f = stage - k, slide = k === 0 || k === 2 ? f : 0, marks = []; if (k < 2) marks.push([r0, k < 1 ? c0 : c1]); else if (k === 2) range(4, (r) => marks.push([r, c1])); else if (k === 3) range(4, (r) => marks.push([r, md(c1 - r, 4)])); else range(16, (i) => marks.push([i >> 2, i % 4]));
      range(16, (i) => g.rect(x0 + (i % 4) * S, y0 + (i >> 2) * S, S - 4, S - 4, { c: 'blue', fill: 0.14, w: 1, o: during(at(0), (i / 16) * 0.6, (i / 16) * 0.6 + 0.4) }));
      const pulse = at(1) * (1 - at(2)); marks.forEach(([r, c]) => { for (const w of [0, 4]) { const p = c - r * slide + w; if (p > -1 && p < 4) { const cut = Math.max(0, -p), wide = Math.min(1, 4 - p) - cut; if (wide > 0) g.rect(x0 + (p + cut) * S, y0 + r * S, wide * S - 4, S - 4, { c: 'red', fill: 0.85, w: 0, o: during(at(0), 0.6, 1) }); } } if (k === 1 || k === 3) range(4, (q) => { if (f > 0 && q !== r) g.rect(x0 + c * S, y0 + mix(r, q, during(f, 0, 0.7)) * S, S - 4, S - 4, { c: 'red', fill: 0.85 * f, w: 0 }); }); });
      if (pulse > 0) g.rect(x0 + c0 * S - 3, y0 + r0 * S - 3, S + 2, S + 2, { c: 'yellow', fill: 0, w: 3, o: pulse }); if (end) g.rect(x0 + c0 * S - 3, y0 + r0 * S - 3, S + 2, S + 2, { c: 'yellow', fill: 0, w: 3 });
      T(g, at(1) < 0.5 ? '53' : 'ED', x0 + (c0 + 0.46) * S, y0 + (r0 + 0.46) * S, { size: 17, bold: true, mono: true, c: 'back', o: end ? 0 : during(at(0), 0.7, 1) * (1 - during(at(2), 0, 0.2)) });
      const n = k >= 4 ? 16 : k >= 2 ? 4 : 1; T(g, 'changed bytes', 316, 60, { c: 'soft', o: at(0) }); T(g, String(k === 1 && f > 0.6 ? 4 : k === 3 && f > 0.6 ? 16 : n), 316, 88, { c: 'red', size: 30, bold: true, o: at(0) });
      const now = end ? Math.ceil(stage - 1e-6) : at(5) > 0 ? 4 : at(4) > 0 ? 3 : at(3) > 0 ? 2 : at(2) > 0 ? 1 : at(1) > 0 ? 0 : -1; ['replace each byte', 'slide the rows', 'blend the columns', 'slide the rows', 'blend the columns'].forEach((s, i) => T(g, s, 248, 136 + i * 24 + (i > 2 ? 10 : 0), { align: 'left', c: i === now ? 'yellow' : 'soft', bold: i === now, o: clamp(at(1) * (i <= now ? 1 : 0.35)) }));
    },
  },
  13: {
    title: 'Why equal blocks must not look equal',
    beats: [
      { say: 'Here is a picture made of 256 blocks. Every block holds one of just two values.' },
      { say: 'Encrypt each block on its own with a perfectly good cipher. Every value turns into something unrelated.', move: 4 },
      { say: 'But the same block always gives the same result. So the outline is still there for anyone to see.' },
      { say: 'Fix it by chaining: before encrypting a block, mix in the encrypted block just before it.', move: 4 },
      { say: 'Now two equal blocks go in with different neighbours mixed in, so they come out different.' },
      { say: 'The first block has no neighbour, so it gets a fresh random start value. Change that and everything changes.' },
      { say: 'Choose where chaining starts, and change the start value. The unchained rows give the picture away.' },
    ],
    controls: [{ id: 'r', label: 'plain rows', min: 0, max: 16, step: 1, value: 7 }, { id: 'iv', label: 'start value', min: 0, max: 255, step: 1, value: 60 }],
    draw(g, at, v) {
      px(g); const S = 12.6, N = 16, end = at(6) > 0, iv = end ? Math.round(mix(203, v.iv, at(6))) : 65 + Math.floor(at(5) * 6 + 1e-6) * 23, rows = Math.round(v.r * at(6)), x0 = 24, y0 = 42, plain = range(256, (i) => SHAPE(i % 16, i >> 4)), ecb = plain.map((p) => E8[p]); let last = iv; const cbc = plain.map((p, i) => (i >> 4 < rows ? E8[p] : (last = E8[p ^ last])));
      const shade = (x) => `rgb(${Math.round(20 + x * 0.33)},${Math.round(45 + x * 0.62)},${Math.round(65 + x * 0.68)})`, n1 = at(1) * 256, n2 = end || at(4) > 0 ? 256 : at(3) * 256;
      range(256, (i) => { const val = i < n2 ? cbc[i] : i < n1 ? ecb[i] : plain[i]; g.rect(x0 + (i % N) * S, y0 + (i >> 4) * S, S - 0.7, S - 0.7, { c: shade(val), fill: 1, w: 0, o: during(at(0), ((i >> 4) / 16) * 0.6, ((i >> 4) / 16) * 0.6 + 0.4) }); });
      T(g, end ? (rows === 16 ? 'no chaining' : rows ? 'part chained' : 'all chained') : at(3) > 0 ? 'chained' : at(1) > 0 ? 'one by one' : 'the picture', x0 + (N * S) / 2, 24, { size: 15, bold: true, c: at(3) > 0 && !(end && rows > 3) ? 'green' : at(1) > 0 ? 'red' : 'ink', o: at(0) });
      const y = [84, 152], pair = [6 * 16 + 1, 12 * 16 + 1], o2 = Math.max(at(2), at(4) > 0 ? 1 : 0); pair.forEach((i, j) => { const val = at(4) > 0 ? cbc[i] : ecb[i], hold = o2 * (at(3) > 0 && at(4) === 0 ? 1 - at(3) : at(4) > 0 ? during(at(4), 0, 0.6) : 1); g.rect(x0 + S - 1.5, y0 + (i >> 4) * S - 1.5, S + 2, S + 2, { c: 'yellow', fill: 0, w: 2, o: hold }); g.rect(262, y[j], 34, 34, { c: shade(plain[i]), fill: 1, w: 0, o: hold }); g.arrow([302, y[j] + 17], [330, y[j] + 17], { c: 'soft', w: 2, o: hold }); g.rect(338, y[j], 34, 34, { c: shade(val), fill: 1, w: 0, o: hold }); T(g, String(plain[i]), 279, y[j] + 46, { size: 12, c: 'soft', o: hold }); T(g, String(val), 355, y[j] + 46, { size: 12, c: 'soft', o: hold }); });
      T(g, 'two equal blocks', 317, 64, { c: 'yellow', o: o2 * (at(3) > 0 && at(4) === 0 ? 1 - at(3) : 1) }); T(g, `start value ${iv}`, 317, 226, { c: 'green', o: at(5) });
      const ch = at(3) * (1 - at(4)); if (ch > 0) { const w = 40; range(3, (j) => { const x = 258 + j * w; g.rect(x, 92, 26, 22, { c: 'blue', fill: 0.4, w: 1, o: ch }); g.rect(x, 150, 26, 22, { c: 'green', fill: 0.4, w: 1, o: ch }); g.arrow([x + 13, 116], [x + 13, 148], { c: 'soft', w: 2, o: ch }); if (j) g.arrow([x - 13, 158], [x + 9, 128], { c: 'yellow', w: 2, o: ch, upto: during(at(3), 0.1 + j * 0.2, 0.4 + j * 0.2) }); }); T(g, 'each result feeds the next', 312, 196, { size: 12, c: 'yellow', o: ch }); }
    },
  },
  14: {
    title: 'One short hash that vouches for everything',
    beats: [
      { say: 'Eight files. We want one short value that vouches for all of them.' },
      { say: 'Hash each file. Then hash those hashes in pairs, and the results in pairs again.', move: 4 },
      { say: 'One value is left at the top: the root. Keep only that.' },
      { say: 'Change a single file, and its hash changes, and the one above, all the way up. The root can’t fail to notice.' },
      { say: 'Now prove that file 3 belongs. You don’t need the other seven files.' },
      { say: 'Just give the hash beside each step of its climb. Three hashes are enough to rebuild the root.' },
      { say: 'Pick a file and the number of levels. Each new level doubles the files, but adds only one hash to the proof.', move: 3 },
    ],
    controls: [{ id: 'f', label: 'file', min: 1, max: 16, step: 1, value: 6 }, { id: 'd', label: 'levels', min: 1, max: 4, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, d = end ? v.d : 3, n = 2 ** d, f = end ? (v.f - 1) % n : 2, xs = (l, i) => 24 + (352 * (i + 0.5)) / 2 ** l, ys = (l) => 46 + (l * 176) / d, bad = at(3) * (1 - at(4)), prove = end ? at(6) : at(5), up = end ? during(at(6), 0, 0.6) : at(1);
      const onPath = (l, i) => f >> (d - l) === i, help = (l, i) => l > 0 && (f >> (d - l) ^ 1) === i, there = (l) => during(up, ((d - l) / (d + 1)) * 0.8, ((d - l) / (d + 1)) * 0.8 + 0.3);
      for (let l = d; l > 0; l--) range(2 ** l, (i) => { const hot = onPath(l, i); g.line([[xs(l, i), ys(l)], [xs(l - 1, i >> 1), ys(l - 1)]], { c: hot && bad > 0.3 ? 'red' : prove > 0.3 && (hot || help(l, i)) ? 'green' : 'faint', w: hot && (bad > 0.3 || prove > 0.3) ? 3 : 2, o: there(l - 1) }); });
      for (let l = d; l >= 0; l--) range(2 ** l, (i) => { const hot = onPath(l, i), rise = during(bad, ((d - l) / (d + 1)) * 0.7, ((d - l) / (d + 1)) * 0.7 + 0.3), climb = during(prove, ((d - l) / (d + 1)) * 0.7, ((d - l) / (d + 1)) * 0.7 + 0.3), c = hot && rise > 0.5 ? 'red' : help(l, i) && climb > 0.3 ? 'yellow' : hot && climb > 0.5 ? 'green' : l === 0 && at(2) > 0.4 ? 'pink' : 'blue'; const s = l === 0 ? mix(7, 11, at(2)) : 7; g.dot([xs(l, i), ys(l)], { c, r: s, o: there(l) * (prove > 0 && !hot && !help(l, i) ? 0.3 : 1) }); });
      const w = Math.min(30, 300 / n); range(n, (i) => { const hot = i === f; g.rect(xs(d, i) - w / 2, 240, w, 24, { c: hot && bad > 0.3 ? 'red' : hot && (at(4) > 0 || end) ? 'green' : 'soft', fill: 0.25, w: 1.5, o: during(at(0), (i / n) * 0.6, (i / n) * 0.6 + 0.4) * ((at(4) > 0 || end) && !hot ? 1 - 0.65 * (end ? 1 : at(4)) : 1) }); T(g, String(i + 1), xs(d, i), 252, { size: 12, o: at(0) * ((at(4) > 0 || end) && !hot ? 0.3 : 1) }); g.line([[xs(d, i), 239], [xs(d, i), 230]], { c: 'faint', o: there(d) }); });
      T(g, 'root', 218, 40, { c: bad > 0.8 ? 'red' : prove > 0.9 ? 'green' : 'pink', align: 'left', size: 14, o: at(2) }); T(g, `${n} files, ${d} hash${d > 1 ? 'es' : ''} in the proof`, 200, 284, { c: 'yellow', o: prove });
    },
  },
  15: {
    title: 'Why hashing the key first is not enough',
    beats: [
      { say: 'A hash reads its input piece by piece. It keeps one running number and stirs each piece in.' },
      { say: 'So a tempting way to sign a message: feed in a secret key first, then the message, then some padding.', move: 4 },
      { say: 'The last value of the running number is the tag. Only someone with the key could make it, or so it seems.' },
      { say: 'But the tag is the whole state of the machine. An attacker can pick it up and simply carry on.' },
      { say: 'Stir in one more piece and the padding, and out comes a valid tag for a longer message. No key needed.' },
      { say: 'HMAC hashes the result once more under the key. The state is hidden, so there is nothing to carry on from.' },
      { say: 'Choose the piece the attacker adds. The server, starting from the key, gets the same tag.' },
    ],
    controls: [{ id: 'x', label: 'added piece', min: 1, max: 99, step: 1, value: 44 }, { id: 'k', label: 'secret key', min: 1, max: 99, step: 1, value: 72 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, x = end ? v.x : 44, key = end ? v.k : 72, pieces = [key, 13, 58, 80, x, 80], h = (s, q) => (31 * s + q) % 251, st = [1]; pieces.forEach((q) => st.push(h(st.at(-1), q)));
      g.view([0, 400, 278, -22], true); const W = 55, x0 = 32, y = 118, go = [during(at(0), 0.3, 1), during(at(1), 0, 0.35), during(at(1), 0.3, 0.65), during(at(1), 0.65, 1), during(at(4), 0, 0.5), during(at(4), 0.5, 1)], names = ['key', 'message', '', 'padding', 'added', 'padding'], cols = ['red', 'blue', 'blue', 'soft', 'yellow', 'soft'], hide = 1 - at(5) * (1 - at(6));
      const spy = Math.max(at(3), 0);
      go.forEach((o, i) => { const X = x0 + i * W, late = i > 3 ? hide : 1; g.rect(X + 14, 46, 40, 28, { c: cols[i], fill: 0.25, o: o * late }); T(g, i === 0 && spy > 0.5 && !end ? '?' : String(pieces[i]), X + 34, 60, { size: 15, o: o * late }); if (i !== 2) T(g, names[i], X + (i === 1 ? 63 : 34), 32, { size: 12, c: cols[i], o: o * late }); g.arrow([X + 34, 76], [X + 34, y - 16], { c: cols[i], w: 2, upto: o, o: late }); g.line([[X + 6, y], [X + W - 13, y]], { c: 'faint', w: 3, upto: o, o: late }); });
      st.forEach((s, i) => { const o = i === 0 ? at(0) : during(go[i - 1], 0.5, 1), isTag = i === 4 && at(2) > 0.3 && (end || at(5) < 0.5), X = x0 + i * W - 6 + (i ? 4 : 0), hidden = spy > 0.5 && !end && i > 0 && i < 4; g.node(hidden ? '' : String(s), [X, y], { r: 15, size: 12, c: isTag || (i === 6) ? 'green' : 'soft', o: o * (i > 4 ? hide : 1), fill: isTag || i === 6 }); });
      T(g, 'tag', x0 + 4 * W - 2, y + 28, { c: 'green', size: 14, o: at(2) * (1 - at(5) + at(6)) }); T(g, 'new tag', x0 + 6 * W - 12, y + 28, { c: 'green', size: 14, o: during(at(4), 0.7, 1) * hide });
      g.line([[x0 + 4 * W - 2, 164], [x0 + 6 * W - 4, 164]], { c: 'yellow', w: 3, upto: at(3), o: hide }); T(g, 'attacker carries on', x0 + 5 * W - 4, 180, { c: 'yellow', o: at(3) * hide });
      const o5 = at(5) * (1 - at(6)); g.arrow([x0 + 4 * W - 2, y + 18], [x0 + 4 * W - 2, 200], { c: 'red', o: o5, upto: at(5) }); g.rect(204, 204, 124, 30, { c: 'red', fill: 0.25, o: o5 }); T(g, 'hash with the key', 266, 219, { o: o5 }); g.arrow([330, 219], [352, 219], { c: 'green', w: 2, o: o5 }); T(g, 'tag', 370, 219, { c: 'green', size: 14, o: o5 }); T(g, 'stays on\nthe server', 104, 164, { c: 'soft', size: 12, o: o5 });
      if (end) { T(g, `attacker, from ${st[4]}: ${st[4]} → ${st[5]} → ${st[6]}`, 200, 222, { c: 'yellow', o: at(6), size: 14 }); T(g, `server, from the key: ${st.slice(1).join(' → ')}`, 200, 250, { c: 'green', o: at(6), size: 14 }); }
    },
  },
  16: {
    title: 'Why a nonce may be used only once',
    view: [-1.1, 10.6, -1.3, 8.4], stretch: true,
    beats: [
      { say: 'A secret line is the key. To tag a message, find it along the bottom and read off the line’s height.' },
      { say: 'An attacker sees that one message and tag: one point. Which line made it? Any line through the point would do.', move: 4 },
      { say: 'So for a different message, every tag is still equally possible. One point gives nothing away.' },
      { say: 'For the next message, a new nonce slides the line to a new secret height. Again only one point is seen.' },
      { say: 'But repeat the nonce and the line doesn’t move. Now the attacker has two points on one line.' },
      { say: 'Two points fix a line. Read off a tag for any message at all: a forgery that will be accepted.' },
      { say: 'Drag the two seen points, and choose the message to forge. Real tags do this mod a huge prime.' },
    ],
    state: { p: [2, 3], q: [6, 5] }, controls: [{ id: 'm', label: 'forge at', min: 0, max: 10, step: 0.1, value: 3.5 }],
    drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 0.3, 4.2), clamp(y, 1, 6.5)]; } }, { at: (v) => v.q, set: (v, [x, y]) => { v.q = [clamp(x, 5, 9.6), clamp(y, 1, 6.5)]; } }],
    draw(g, at, v) {
      const end = at(6) > 0, p = end ? v.p : [2, 3], q = end ? v.q : [6, 5], r = (q[1] - p[1]) / (q[0] - p[0]), s = p[1] - r * p[0], swing = at(1) * (1 - at(3)), lift = 1.9 * at(3) * (1 - at(4)), ln = (sl, c, o) => { const at0 = (y) => (Math.abs(sl) < 1e-6 ? null : (y - c) / sl), xs = [0, 10.3, at0(0), at0(7.3)].filter((x) => x !== null && x >= 0 && x <= 10.3 && sl * x + c > -0.01 && sl * x + c < 7.31).sort((a, b) => a - b); if (xs.length > 1) g.line([[xs[0], sl * xs[0] + c], [xs.at(-1), sl * xs.at(-1) + c]], o); };
      g.line([[0, 0], [10.3, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 7.6]], { c: 'soft', w: 1.5 }); g.text('message', [10.3, 0], { size: 13, c: 'soft', dy: 16, align: 'right' }); g.text('tag', [0, 7.9], { size: 13, c: 'soft' });
      const known = Math.max(1 - at(1), at(3) * 0.45, at(5)); ln(r, s + lift, { c: 'blue', w: 3, o: known * at(0), upto: at(0) });
      if (swing > 0) for (let i = 0; i < 9; i++) { const sl = mix(r, -0.55 + i * 0.17, swing); ln(sl, p[1] - sl * p[0], { c: 'soft', w: 1.5, o: 0.5 * swing, dash: true }); }
      const x2 = 8.5; if (at(2) * (1 - at(3)) > 0) { const o = at(2) * (1 - at(3)); g.line([[x2, 0], [x2, 7]], { c: 'red', o, w: 2, upto: at(2) }); for (let i = 0; i < 9; i++) { const sl = -0.55 + i * 0.17, y = p[1] + sl * (x2 - p[0]); if (y > 0 && y < 7) g.dot([x2, y], { c: 'red', r: 4, o }); } g.text('any of these?', [x2, 7.4], { c: 'red', size: 13, o }); }
      const read = (x, y, c, o, name, dx = 0) => { g.line([[x, 0], [x, y], [0, y]], { c, o: 0.8 * o, w: 2, dash: true, upto: o }); g.dot([x, y], { c, o, r: 6 }); g.text(name, [x, y], { c, o, size: 13, dy: y > 6.6 ? 16 : -16, dx }); };
      read(p[0], p[1], 'yellow', at(0), 'seen'); const o3 = at(3) * (1 - at(4)); if (o3 > 0) read(5, r * 5 + s + lift, 'green', o3, 'new height', -40); read(q[0], q[1], 'yellow', at(4), 'seen');
      if (at(5) > 0) { const m = mix(8.5, v.m, at(6)), y = r * m + s, inside = y > 0.1 && y < 7.8; if (inside) { g.line([[m, 0], [m, y], [0, y]], { c: 'red', w: 2, dash: true, o: 0.8, upto: at(5) }); g.dot([m, y], { c: 'red', r: 7, o: at(5) }); } g.text(inside ? `forged tag ${y.toFixed(1)}` : 'that tag is off the picture', [5.2, 8], { c: 'red', size: 15, o: at(5) }); }
    },
  },
  17: {
    title: 'Random-looking numbers that sit on lines',
    beats: [
      { say: 'A simple generator: multiply, add, and keep the remainder. Its numbers jump about, and look random enough.', move: 4 },
      { say: 'Plot each number against the one that follows it. A few points still tell you nothing.' },
      { say: 'Keep going. True randomness would fill the square evenly. These fall on a few straight lines.', move: 5 },
      { say: 'Of course they do. The next number is $a$ times the last plus $c$, and that’s the equation of a line.' },
      { say: 'So three outputs give two points, and two points give the slope. From then on every number is known in advance.' },
      { say: 'Change the multiplier. Some hide their lines better, but none can escape having them.' },
    ],
    controls: [{ id: 'a', label: '$a$', min: 2, max: 99, step: 1, value: 7 }, { id: 'n', label: 'numbers', min: 5, max: 100, step: 1, value: 100 }],
    draw(g, at, v) {
      px(g); const end = at(5) > 0, M = 101, a = end ? v.a : 3, c = 17, n = end ? Math.round(mix(5, v.n, at(5))) : Math.round(12 * at(0) + 88 * at(2)), xs = [5]; for (let i = 0; i <= 100; i++) xs.push((a * xs[i] + c) % M);
      const S = 206, x0 = 26, y0 = 238, P = (i) => [x0 + (S * xs[i]) / M, y0 - (S * xs[i + 1]) / M], row = 1 - at(1); g.rect(x0, y0 - S, S, S, { c: 'soft', fill: 0.05, w: 1, o: at(1) }); T(g, 'this number', x0 + S / 2, y0 + 15, { c: 'soft', o: at(1), size: 12 }); T(g, 'next number, upwards', x0, y0 - S - 13, { c: 'soft', align: 'left', o: at(1), size: 12 });
      if (row > 0) { g.line([[24, 150], [376, 150]], { c: 'faint', o: row }); } const lines = Math.max(at(3) * (1 - at(4)), end ? 0.5 * at(5) : 0);
      if (lines > 0) for (let k = 0; k <= a; k++) { const y = (x) => a * x + c - k * M, lo = clamp((k * M - c) / a, 0, M), hi = clamp(((k + 1) * M - c) / a, 0, M); if (hi > lo) g.line([[x0 + (S * lo) / M, y0 - (S * y(lo)) / M], [x0 + (S * hi) / M, y0 - (S * y(hi)) / M]], { c: 'green', w: a > 40 ? 1 : 2, o: lines, upto: at(3) }); }
      for (let i = 0; i < n; i++) { const key = at(4) * (1 - at(5)), hot = i < 2; g.dot(mix([24 + (352 * xs[i]) / M, 150], P(i), at(1)), { c: hot && key > 0.3 ? 'yellow' : 'blue', r: hot && key > 0.3 ? 7 : 3.5, o: key > 0 && !hot ? 1 - 0.7 * key : at(3) > 0 && !end && !(hot && key > 0) ? 1 - 0.65 * at(3) : 1 }); }
      const first = 1 - at(1); T(g, xs.slice(0, Math.max(1, Math.round(9 * at(0)))).join('  '), 200, 100, { size: 17, mono: true, o: first });
      T(g, `${n} numbers`, 254, 52, { align: 'left', c: 'blue', o: at(1) }); g.tex(`${a}x + ${c}\\ \\text{mod}\\ ${M}`, [254, 82], { align: 'left', c: 'green', o: end ? 1 : at(3), size: 16 });
      const o4 = at(4) * (1 - at(5)); T(g, `seen: ${xs.slice(0, 3).join(', ')}`, 254, 124, { align: 'left', c: 'yellow', o: o4, size: 14 }); g.tex(`a \\equiv \\dfrac{${xs[2]} - ${xs[1]}}{${xs[1]} - ${xs[0]}} \\equiv ${a}`, [254, 162], { align: 'left', c: 'yellow', o: o4, size: 15 }); T(g, `next: ${xs[3]}, ${xs[4]}, ${xs[5]}`, 254, 204, { align: 'left', bold: true, size: 15, o: during(o4, 0.5, 1) });
      if (end) { const loop = xs.indexOf(5, 1); T(g, `at most ${a + 1} lines`, 254, 124, { align: 'left', c: 'green', o: at(5) }); T(g, `repeats after ${loop}`, 254, 150, { align: 'left', c: 'soft', o: at(5) }); }
    },
  },
  18: {
    title: 'Agreeing on a secret in the open',
    beats: [
      { say: 'Here are the numbers 1 to 22, with multiplication mod 23. Start at 1. One jump means: multiply by 5.' },
      { say: 'Alice secretly picks a number of jumps, 6, and makes them. She lands on 8 and says so out loud.', move: 4 },
      { say: 'Bob secretly picks 15 jumps. He lands on 19 and says that out loud.', move: 4 },
      { say: 'Now Alice multiplies by Bob’s 19 six times over, and Bob multiplies by Alice’s 8 fifteen times over.' },
      { say: 'Both end on 2. Each made it by the same $6 \\times 15$ jumps in all, just in a different order.' },
      { say: 'An eavesdropper sees where they landed, but not how many jumps it took. The landings give no hint of near or far.' },
      { say: 'Choose both secrets. Try to guess where the shared number will be. It always agrees, and never looks predictable.' },
    ],
    controls: [{ id: 'a', label: 'Alice', min: 1, max: 21, step: 1, value: 9 }, { id: 'b', label: 'Bob', min: 1, max: 21, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, a = end ? v.a : 6, b = end ? v.b : 15, A = pw(5, a, 23), B = pw(5, b, 23), K = pw(A, b, 23), C = [132, 150], R = 110, P = (x) => clock(...C, R, x - 1, 22);
      const stop = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return mix(p, q, Math.max(0.05, 1 - 15 / d)); }, path = (k, u) => { const w = k * u, i = Math.floor(w + 1e-9), q = range(i + 1, (j) => P(pw(5, j, 23))); if (w - i > 0.001) q.push(mix(P(pw(5, i, 23)), P(pw(5, i + 1, 23)), w - i)); return q; }, line = (k, u, c, o) => { const q = path(k, u); if (q.length > 1) g.line(q, { c, w: 2, o }); };
      if (at(0) < 1 || at(1) === 0) { const u = during(at(0), 0.5, 1); if (u > 0) g.arrow(P(1), stop(P(1), P(5)), { c: 'soft', w: 2, upto: u, o: 1 - at(1) }); }
      line(a, at(1), 'blue', 0.75 * (1 - 0.7 * during(at(2), 0, 0.3)) * (1 - 0.5 * at(3)) * (1 - at(5))); line(b, at(2), 'yellow', 0.6 * (1 - 0.75 * at(3)) * (1 - at(5)));
      const tri = Math.max(at(3), 0); g.arrow(P(B), stop(P(B), P(K)), { c: 'blue', w: 3, upto: during(tri, 0, 0.6), o: B === K ? 0 : tri * (1 - 0.8 * at(5) * (1 - at(6))) }); g.arrow(P(A), stop(P(A), P(K)), { c: 'yellow', w: 3, upto: during(tri, 0.4, 1), o: A === K ? 0 : tri * (1 - 0.8 * at(5) * (1 - at(6))) });
      range(22, (i) => { const x = i + 1, c = x === K && at(4) > 0.2 ? 'green' : x === A && at(1) > 0.9 ? 'blue' : x === B && at(2) > 0.9 ? 'yellow' : 'soft'; g.node(String(x), P(x), { r: 11, size: 12, c, fill: c !== 'soft', o: during(at(0), (i / 22) * 0.5, (i / 22) * 0.5 + 0.3) }); });
      const spy = at(5) * (1 - at(6)); T(g, 'Alice', 270, 44, { c: 'blue', align: 'left', bold: true, size: 15, o: at(1) }); T(g, spy > 0.5 ? '? jumps, secret' : `${a} jumps, secret`, 270, 66, { c: 'soft', align: 'left', o: at(1) }); T(g, `says ${A}`, 270, 86, { align: 'left', c: 'blue', o: during(at(1), 0.8, 1) });
      T(g, 'Bob', 270, 122, { c: 'yellow', align: 'left', bold: true, size: 15, o: at(2) }); T(g, spy > 0.5 ? '? jumps, secret' : `${b} jumps, secret`, 270, 144, { c: 'soft', align: 'left', o: at(2) }); T(g, `says ${B}`, 270, 164, { align: 'left', c: 'yellow', o: during(at(2), 0.8, 1) });
      T(g, spy > 0.5 ? 'shared: ?' : `shared: ${K}`, 270, 204, { c: 'green', align: 'left', bold: true, size: 17, o: at(4) }); g.tex(`(5^{${a}})^{${b}} = (5^{${b}})^{${a}}`, [270, 234], { align: 'left', c: 'green', size: 14, o: at(4) * (1 - spy) });
    },
  },
  19: {
    title: 'The power that brings a message back',
    beats: [
      { say: 'Give each number mod 33 its own colour, in order. This column is every possible message.' },
      { say: 'Raise them all to the 2nd power, the 3rd, the 4th. Each column scrambles the colours differently.', move: 4.5 },
      { say: 'Look at powers 11 and 21. There the colours are back in order: every number has returned to itself.' },
      { say: 'It repeats every 10 powers. To work out that 10, you need the factors of 33, which are 3 and 11.' },
      { say: 'So encrypt with power 3: jump to that column. Then raise the result to the power 7.' },
      { say: 'Power 3 then power 7 is power 21, one of the columns where everyone is home. The message is back.' },
      { say: 'Follow any message, and any power. Without the factors of 33 you wouldn’t know that 21 is special.' },
    ],
    controls: [{ id: 'm', label: 'message', min: 0, max: 32, step: 1, value: 20 }, { id: 'k', label: 'power', min: 1, max: 22, step: 1, value: 5 }],
    draw(g, at, v) {
      px(g); const N = 33, cw = 15.6, ch = 6.6, x0 = 30, y0 = 34, end = at(6) > 0, m = Math.round(mix(8, v.m, at(6))), K = Math.round(mix(21, v.k, at(6))), hue = (x) => `hsl(${Math.round((x * 330) / 33)},62%,${x === 0 ? 30 : 58}%)`, cols = end ? 22 : 1 + 21 * at(1);
      const home = (k) => k === 1 || k === 11 || k === 21, dim = Math.max(at(2) * (1 - at(4)), 0);
      for (let k = 1; k <= 22; k++) { const o = clamp(cols - k + 1) * (k === 1 ? at(0) : 1); if (o <= 0) continue; for (let x = 0; x < N; x++) { const seen = k === 1 ? clamp(at(0) * 40 - x) : 1; g.rect(x0 + (k - 1) * cw, y0 + x * ch, cw - 1.5, ch + 0.4, { c: hue(pw(x, k, N)), fill: 1, w: 0, o: o * seen * (home(k) ? 1 : 1 - 0.7 * dim) * (at(4) > 0 && x !== m ? 0.35 : 1) }); } }
      T(g, 'power', x0 - 6, 14, { c: 'soft', align: 'left', size: 12, o: at(0) * (1 - during(at(1), 0, 0.3)) }); range(22, (i) => { const k = i + 1; if (k <= cols && (home(k) || k === 3 || k === 7 || k % 5 === 0 || (end && k === K)) && !(end && Math.abs(k - K) === 1)) T(g, String(k), x0 + (i + 0.45) * cw, 23, { size: 12, c: home(k) && at(2) > 0.3 ? 'green' : 'soft', o: at(1) }); });
      const o3 = at(3) * (1 - at(4)); for (const k of [1, 11]) { const xa = x0 + (k - 0.5) * cw, xb = xa + 10 * cw; g.arrow([xa, 262], [xb - 3, 262], { c: 'green', w: 2, o: o3, upto: at(3) }); T(g, '+10', (xa + xb) / 2, 276, { c: 'green', o: o3 }); }
      const y = y0 + (m + 0.55) * ch, X = (k) => x0 + (k - 0.55) * cw, ring = (k, c, o) => g.rect(X(k) - 8.5, y - 6, 17, 12, { c, fill: 0, w: 2.5, o }); const hop = end ? 0 : at(4), hop2 = end ? 0 : at(5);
      if (hop > 0) { ring(1, 'ink', hop); g.arrow([X(1) + 9, y], [X(3) - 9, y], { c: 'ink', w: 2, upto: hop }); ring(3, 'yellow', during(hop, 0.5, 1)); if (hop2 > 0) { g.arrow([X(3) + 9, y], [X(21) - 9, y], { c: 'ink', w: 2, upto: hop2 }); ring(21, 'green', during(hop2, 0.8, 1)); } g.tex(`${m} \\xrightarrow{\\ \\text{power }3\\ } ${pw(m, 3, N)}${hop2 > 0.7 ? ` \\xrightarrow{\\ \\text{power }7\\ } ${pw(m, 21, N)}` : ''}`, [200, 276], { size: 17, c: 'yellow', o: hop }); }
      if (end) { ring(1, 'ink', 1); ring(K, home(K) ? 'green' : 'yellow', 1); g.tex(`${m}^{${K}} \\equiv ${pw(m, K, N)} \\pmod{33}`, [200, 276], { size: 18, c: home(K) ? 'green' : 'yellow' }); }
    },
  },
  20: {
    title: 'A square-root shortcut to a secret',
    beats: [
      { say: 'Someone raised 2 to a secret power mod 101 and got 53. There are 100 possible powers. Put them in a 10 by 10 square.' },
      { say: 'We could walk along until we meet 53. That might take 100 steps. There’s a better way.' },
      { say: 'Work out only the first row: 2 to the powers 0 to 9. Ten small steps, remembered.' },
      { say: 'We don’t know which cell 53 is in. But dividing by $2^{10}$ moves it straight up one row, wherever it is.' },
      { say: 'So keep dividing. It climbs its hidden column until it reaches the first row, and there we recognise it.', move: 4 },
      { say: 'Count the climbs for the row, and read off the column. At most 20 steps instead of 100.' },
      { say: 'Move the secret. The cost is about twice the side of the square. With $2^{256}$ powers the side is still $2^{128}$, which is safe.' },
    ],
    controls: [{ id: 'x', label: 'secret', min: 0, max: 99, step: 1, value: 86 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, S = 23, x0 = 24, y0 = 44, sec = end ? v.x : range(100).find((i) => pw(2, i, 101) === 53), h = pw(2, sec, 101), r = Math.floor(sec / 10), c = sec % 10, back = pw(2, 90, 101);
      const base = during(at(0), 0, 0.8); range(100, (i) => { const [R, C] = [Math.floor(i / 10), i % 10], baby = R === 0 && at(2) * 10 > C, walk = at(1) * (1 - at(2)) * 100 > i; g.rect(x0 + C * S, y0 + R * S, S - 2, S - 2, { c: baby ? 'green' : walk ? 'red' : 'blue', fill: baby ? 0.4 : walk ? 0.35 : 0.13, w: 0, o: clamp(base * 12 - R) }); if (baby) T(g, String(pw(2, i, 101)), x0 + (C + 0.46) * S, y0 + 0.46 * S, { size: 11, o: 1 }); });
      T(g, 'last digit of the power', x0 + 5 * S, 30, { c: 'soft', size: 12, o: base });
      const climb = end ? r * at(6) : at(3) + (r - 1) * at(4), known = end ? during(at(6), 0.8, 1) : at(5), cx = (q) => x0 + (c + 0.46) * S, cy = (q) => y0 + (q + 0.46) * S, o3 = during(at(3), 0, 0.3); if (o3 > 0) { if (climb > 0.02) g.line([[cx(), cy(r)], [cx(), cy(r - climb)]], { c: 'yellow', w: 2, o: 0.8 }); range(Math.floor(climb + 1e-6) + 1, (i) => i < r && g.dot([cx(), cy(r - i)], { c: 'yellow', r: 4, o: 0.7 })); const there = r - climb < 0.3; g.dot([cx(), cy(r - climb)], { c: 'yellow', r: there ? 10 : 7, ring: there, o: o3 }); }
      const steps = Math.floor(climb + 1e-6), val = (h * pw(back, steps, 101)) % 101; T(g, `2 to the ? is ${h}`, 270, 58, { align: 'left', size: 15, bold: true, c: 'yellow', o: at(0) }); T(g, `${Math.round(100 * at(1))} steps`, 270, 88, { align: 'left', c: 'red', o: at(1) * (1 - at(2)) }); T(g, '10 small steps', 270, 88, { align: 'left', c: 'green', o: at(2) });
      T(g, `${steps} climb${steps === 1 ? '' : 's'}, now at ${val}`, 270, 112, { align: 'left', c: 'yellow', o: o3 }); T(g, `row ${r}, column ${c}`, 270, 152, { align: 'left', o: known }); T(g, `secret = ${sec}`, 270, 178, { align: 'left', size: 18, bold: true, o: known });
    },
  },
  6: {
    title: 'Multiplying bits so they always fit',
    beats: [
      { say: 'Four bits, each in the column of a power of $x$. This one stands for $x^3 + x + 1$.' },
      { say: 'To multiply by 0110, take one copy for each 1 in it, slid along by that 1’s place.', move: 3.5 },
      { say: 'Add the columns, and never carry: two 1s in a column cancel out.' },
      { say: 'The answer has spilled past four bits. We need a rule for folding it back: here, $x^4 + x + 1$ counts as nothing.' },
      { say: 'So slide 10011 under the highest 1 and add it. That 1 is gone, and nothing was really changed.' },
      { say: 'Do it again until only four bits are left. The product of two 4-bit numbers is a 4-bit number once more.' },
      { say: 'Choose any two. Unless one of them is 0000, can you ever make the product 0000?' },
    ],
    controls: [{ id: 'a', label: 'first', min: 0, max: 15, step: 1, value: 13, format: (x) => x.toString(2).padStart(4, '0') }, { id: 'b', label: 'second', min: 0, max: 15, step: 1, value: 11, format: (x) => x.toString(2).padStart(4, '0') }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, a = end ? v.a : 11, b = end ? v.b : 6, W = 32, x0 = 146, H = 23, col = (p) => x0 + (6 - p) * W, rows = [[a, 0, 'blue', 'first number', at(0), 0, 4]]; let sum = 0, y = 36;
      const O = (k, i = 0) => (end ? during(at(6), Math.min(0.75, rows.length * 0.09), Math.min(0.75, rows.length * 0.09) + 0.25) : during(at(k), i * 0.4, i * 0.4 + 0.6));
      let n = 0; range(4).forEach((i) => { if ((b >> i) & 1) { rows.push([a, i, 'blue', i ? `moved ${i}` : 'as it is', O(1, n++), 4, 4]); sum ^= a << i; } }); rows.push([sum, 0, 'yellow', 'added up', O(2), 8, 7]);
      let k = 0; for (let p = 6; p > 3; p--) if ((sum >> p) & 1) { rows.push([19, p - 4, 'pink', 'fold: 10011', k ? O(5) : O(4), k ? 0 : 4, 5]); sum ^= 19 << (p - 4); k++; }
      rows.push([sum, 0, 'green', 'the product', k > 1 || end ? O(5) : O(4), 8, 4]);
      range(7, (p) => g.tex(p ? (p === 1 ? 'x' : `x^${p}`) : '1', [col(p) + W / 2, 18], { size: 13, c: 'soft', o: at(0) })); const spill = Math.max(at(3), end ? 1 : 0); g.line([[col(3) - 2, 32], [col(3) - 2, 280]], { c: 'red', w: 2, dash: true, o: spill, upto: spill }); T(g, 'too big', col(5), 160, { c: 'red', size: 12, o: at(3) * (1 - at(4)) });
      for (const [val, sh, c, name, o, gap, wide] of rows) { y += gap; const slide = c === 'pink' || (c === 'blue' && gap) ? sh * during(o, 0.2, 1) : sh; if (o > 0) { range(wide, (q) => { const bit = (val >> q) & 1, X = col(q + slide); g.rect(X + 1, y, W - 3, H - 3, { c, fill: bit ? 0.55 : 0.08, w: 1, o }); T(g, String(bit), X + W / 2, y + H / 2 - 1, { size: 13, bold: bit === 1, c: bit ? 'ink' : 'soft', o }); }); T(g, name, 132, y + H / 2 - 1, { align: 'right', c, size: 12, o }); } y += H; }
    },
  },
  21: {
    title: 'Adding two points on a curve',
    view: [-2.5, 3.5, -4.3, 4.3], stretch: true,
    beats: [
      { say: 'This is the curve $y^2 = x^3 - 2x + 2$. It’s the same above and below: every point has a mirror twin.' },
      { say: 'Pick two points on it, P and Q. Draw the straight line through them.' },
      { say: 'The line meets the curve in just one more place. Flip that point to its mirror twin, and call it P + Q.' },
      { say: 'What about P + P? Slide Q towards P. The line settles into the one that only touches the curve there.', move: 4 },
      { say: 'So we can add P again and again: 2P, then 3P, then 4P. The points jump about with no visible order.', move: 4 },
      { say: 'Given P and where it ends up, how many times was it added? With whole numbers mod a big prime, nobody knows a fast way to tell.' },
      { say: 'Drag P and Q along the curve. What happens when they are each other’s mirror twin?' },
    ],
    state: { p: [-1.6, 1], q: [0.4, -1] },
    drag: [{ at: (v) => [v.p[0], v.p[1] * CURVE(v.p[0])], set: (v, [x, y]) => { v.p = [clamp(x, -1.7692, 2.6), y < 0 ? -1 : 1]; } }, { at: (v) => [v.q[0], v.q[1] * CURVE(v.q[0])], set: (v, [x, y]) => { v.q = [clamp(x, -1.7692, 2.6), y < 0 ? -1 : 1]; } }],
    draw(g, at, v) {
      const end = at(6) > 0, lo = -1.76929, pt = ([x, s]) => [x, s * CURVE(x)], slide = at(3), many = Math.max(at(4), 0) * (1 - at(6)), fade = 1 - many;
      const top = range(90, (i) => { const x = lo + (3.5 - lo) * (i / 89) ** 2; return [x, CURVE(x)]; }), all = [...top.map(([x, y]) => [x, -y]).reverse(), ...top]; g.line([[-2.5, 0], [3.5, 0]], { c: 'faint', dash: true, o: at(0) }); g.line(all, { c: 'blue', w: 3, upto: at(0) });
      const P = end ? pt(v.p) : pt([mix(-1.6, -1, slide), 1]), Q = end ? pt(v.q) : pt([mix(-0.3, -1, slide), 1]), same = Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 1e-4, dx = Q[0] - P[0], up = !same && Math.abs(dx) < 1e-4;
      const m = same ? (3 * P[0] ** 2 - 2) / (2 * P[1] || 1e-9) : up ? 0 : (Q[1] - P[1]) / dx, x3 = m * m - P[0] - Q[0], y3 = P[1] + m * (x3 - P[0]), seen = !up && x3 < 3.4 && Math.abs(y3) < 4.1, l1 = end ? 1 : at(1), l2 = end ? 1 : at(2);
      const ends = up ? [[P[0], -4.3], [P[0], 4.3]] : [[-2.5, P[1] + m * (-2.5 - P[0])], [3.5, P[1] + m * (3.5 - P[0])]]; g.line(ends, { c: 'yellow', w: 2, upto: during(l1, 0.3, 1), o: fade });
      if (seen) { g.dot([x3, y3], { c: 'yellow', r: 5, o: during(l2, 0, 0.3) * fade }); g.line([[x3, y3], [x3, -y3]], { c: 'green', dash: true, w: 2, upto: during(l2, 0.3, 0.8), o: fade }); g.dot([x3, -y3], { c: 'green', r: 7, o: during(l2, 0.7, 1) * fade }); g.text(slide > 0.95 && !end ? '2P' : 'P + Q', [x3, -y3], { c: 'green', bold: true, size: 15, dx: 12, dy: y3 > 0 ? -10 : 12, align: 'left', o: during(l2, 0.7, 1) * fade }); } else if (end) g.text(up ? 'the line never comes back:\nP + Q is the point “nowhere”' : 'P + Q is off the picture', [-2.3, 3.7], { c: 'green', align: 'left', size: 14, o: at(6) });
      const near = Math.hypot(P[0] - Q[0], (P[1] - Q[1]) / 2) < 0.35; g.dot(P, { c: 'pink', r: 7, o: l1 }); g.dot(Q, { c: 'pink', r: 7, o: l1 * fade }); g.text(near ? 'P, Q' : 'P', P, { bold: true, size: 15, dy: P[1] >= 0 ? -18 : 18, c: 'pink', o: l1 * (many > 0 && !end ? 1 - many : 1) }); g.text('Q', Q, { bold: true, size: 15, dy: Q[1] >= 0 ? -18 : 18, c: 'pink', o: near ? 0 : l1 * fade });
      if (many > 0) { const S = [[-1, 1.73205]]; for (let i = 1; i < 4; i++) { const [x, y] = S[i - 1], s = i === 1 ? 1 / (2 * 1.73205) : (y - 1.73205) / (x + 1), X = s * s - x + 1; S.push([X, -(1.73205 + s * (X + 1))]); } S.forEach((p, i) => { const o = i ? during(at(4), (i - 1) * 0.3, (i - 1) * 0.3 + 0.4) : 1; if (i) g.arrow(mix(S[i - 1], p, 0.08), mix(S[i - 1], p, 0.92), { c: 'soft', w: 2, upto: o, o: 0.7 * many * (1 - at(5)) }); g.dot(p, { c: i ? 'green' : 'pink', r: 7, o: o * many }); g.text(at(5) > 0.5 && i ? (i === 3 ? '? P' : '') : `${i ? i + 1 : ''}P`, p, { bold: true, size: 15, c: i ? 'green' : 'pink', dy: p[1] > 0 ? -18 : 18, o: o * many }); }); }
      g.text('how many times?', [-2.3, 3.7], { align: 'left', size: 16, c: 'yellow', o: at(5) * (1 - at(6)) });
    },
  },
  22: {
    title: 'Signing with a secret stride',
    beats: [
      { say: 'Walk round a ring of 23 points. Picture that anyone can see where you stop, but not how many steps you took.' },
      { say: 'Your secret key is a stride: 5 steps. Everyone may see the point it reaches, but not that it is 5.' },
      { say: 'To sign, first take a random number of steps, here 4. Show that point as well.' },
      { say: 'The message, mixed with that point in a hash, picks a number: 3. Your reply is $s = 4 + 3 \\times 5 = 19$.' },
      { say: 'Anyone can check it. Walk 19 steps from the start, or go to your point and add your stride 3 times. Same place.', move: 4 },
      { say: 'Change the message and the hash gives another number, say 2. Now the two walks end apart, so it is rejected.' },
      { say: 'Choose the random start and the number. Whatever you pick, the two walks meet, because $s$ was built from the key. Only the key holder can build it.' },
    ],
    controls: [{ id: 'r', label: 'random', min: 0, max: 22, step: 1, value: 9 }, { id: 'e', label: 'number', min: 0, max: 22, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, n = 23, x = 5, r = end ? v.r : 4, wrong = at(5) * (1 - at(6)), e = end ? v.e : 3, C = [122, 150], R = 82, s = md(r + e * x, n), P = (i, rad = R) => clock(...C, rad, i, n), arc = (a, b, rad, o) => { const q = range(Math.max(2, Math.ceil(Math.abs(b - a) * 3)) + 1, (i, _, k) => 0); return q.length > 1 && b > a ? g.line(q.map((_, i) => P(a + ((b - a) * i) / (q.length - 1), rad)), o) : null; };
      range(n, (i) => g.dot(P(i), { c: 'soft', r: 3.5, o: during(at(0), (i / n) * 0.6, (i / n) * 0.6 + 0.4) })); T(g, 'start', C[0], C[1] - R + 30, { size: 12, c: 'soft', o: at(0) }); g.dot(P(0), { c: 'ink', r: 6, o: at(0) });
      const key = at(1) * (1 - 0.6 * at(3)), key0 = end ? 0 : key; arc(0, x * during(at(1), 0, 0.8), R + 12, { c: 'blue', w: 3, o: key0 }); g.dot(P(x), { c: 'blue', r: 7, o: during(at(1), 0.7, 1) }); T(g, 'key', ...P(x, R + 26), { c: 'blue', o: during(at(1), 0.7, 1) * (1 - at(6)) });
      const rO = end ? 1 : at(2); arc(0, r * during(rO, 0, 0.8), R + 12, { c: 'pink', w: 3, o: rO * (key0 > 0.7 ? 0.9 : 1) }); g.dot(P(r), { c: 'pink', r: 7, o: during(rO, 0.6, 1) });
      const go = end ? at(6) : at(4), e2 = wrong > 0 ? mix(3, 2, wrong) : e; range(Math.ceil(e2), (i) => { const f = during(go, i / Math.ceil(e2), (i + 1) / Math.ceil(e2)) * Math.min(1, e2 - i); if (f > 0) arc(r + i * x + 0.12, r + (i + f) * x - 0.12, R + 12 + 5 * (Math.floor((r + i * x) / n) % 4), { c: 'blue', w: 4 }); });
      const full = end ? s : 19; arc(0, full * go, R - 14, { c: 'green', w: 4 }); g.dot(P(full), { c: 'green', r: 8, o: during(go, 0.8, 1) }); if (wrong > 0) g.dot(P(r + e2 * x), { c: 'red', r: 8, o: wrong });
      const tx = (a, y, c, o, k = {}) => T(g, a, 254, y, { align: 'left', c, o, ...k }); tx(end ? 'key: 5 steps' : 'secret key: 5', 56, 'blue', at(1)); tx(`random: ${r}`, 80, 'pink', rO); tx(`number: ${wrong > 0.5 ? 2 : e}`, 104, wrong > 0.5 ? 'red' : 'ink', end ? 1 : at(3)); g.tex(end ? `s = ${r} + ${e} \\times 5` : 's = 4 + 3 \\times 5', [254, 138], { align: 'left', c: 'green', size: 15, o: end ? 1 : at(3) }); tx(`reply: ${end ? s : 19}${end && r + e * x >= n ? ' (mod 23)' : ''}`, 162, 'green', end ? 1 : at(3), { size: 16, bold: true }); tx(wrong > 0.5 ? 'they miss: rejected' : 'they meet: valid', 206, wrong > 0.5 ? 'red' : 'green', during(go, 0.8, 1), { bold: true });
    },
  },
  23: {
    title: 'Why yesterday should stay locked',
    beats: [
      { say: 'Alice and Bob talk every day. Someone can’t read it, but quietly keeps a recording of each day.' },
      { say: 'In the simple design, one long-lived key opens every day’s conversation.' },
      { say: 'Later, that key is stolen. All the old recordings open at once.', move: 3.5 },
      { say: 'The better design makes a fresh key each day and throws it away at night. The long-lived key only proves who is who.' },
      { say: 'Steal the long-lived key now, on day 6. Days 1 to 5 stay shut, because the keys that opened them no longer exist.' },
      { say: 'It’s still a disaster from that day on: the thief can pretend to be Alice. But the past is safe.' },
      { say: 'Move the day of the theft and compare. This is what “forward secrecy” means.' },
    ],
    controls: [{ id: 'd', label: 'stolen on day', min: 1, max: 8, step: 1, value: 3 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, day = end ? Math.round(mix(6, v.d, at(6))) : 6, X = (i) => 46 + i * 44, lock = (x, y, open, c, o) => { g.line([[x - 6, y - (open > 0.5 ? 4 : 0)], [x - 6, y - 6 - 6 * open], ...range(7, (i) => [x - 6 * Math.cos((i * Math.PI) / 6), y - 6 - 6 * open - 6 * Math.sin((i * Math.PI) / 6)]), [x + 6, y - 6 - (open > 0.5 ? 6 : 0) + (open > 0.5 ? 4 : 6)]], { c, w: 2.5, o }); g.rect(x - 11, y, 22, 17, { c, fill: 0.35, w: 2, o }); };
      const A = 84, B = 212, row2 = at(3), steal = end ? 1 : at(4), later = end ? 1 : at(5); T(g, 'one key for everything', 24, 24, { align: 'left', c: 'yellow', o: at(1) }); T(g, 'a fresh key each day', 24, B - 62, { align: 'left', c: 'green', o: row2 });
      range(8, (i) => { const o = during(at(0), i * 0.09, i * 0.09 + 0.35), open = during(at(2), (7 - i) * 0.09, (7 - i) * 0.09 + 0.35); g.line([[200, 34], [X(i), A - 20]], { c: open > 0.5 ? 'red' : 'yellow', w: 1.5, upto: during(at(1), i * 0.06, i * 0.06 + 0.5), o: 0.6 }); lock(X(i), A, open, open > 0.5 ? 'red' : 'soft', o); T(g, `day ${i + 1}`, X(i), A + 32, { size: 12, c: 'soft', o });
        const past = i + 1 < day, bad = past ? 0 : during(later, 0, 0.6), o2 = during(row2, i * 0.09, i * 0.09 + 0.35); lock(X(i), B, bad, bad > 0.5 ? 'red' : 'green', o2 * (i + 1 >= day && !end && at(4) > 0 && at(5) === 0 ? 1 - 0.6 * at(4) : 1)); g.dot([X(i), B - 32], { c: 'green', r: 5, o: o2 * (1 - during(at(4), 0, 0.5)) }); T(g, bad > 0.5 ? 'at risk' : past ? 'shut' : '', X(i), B + 32, { size: 12, c: bad > 0.5 ? 'red' : 'green', o: steal }); });
      g.node('key', [200, 32], { r: 15, size: 12, c: at(2) > 0.3 ? 'red' : 'yellow', o: at(1) }); g.line([[X(day - 1) - 22, B - 46], [X(day - 1) - 22, B + 50]], { c: 'red', w: 2, dash: true, upto: steal, o: steal }); T(g, 'key stolen', X(day - 1) - 22, B + 62, { c: 'red', o: steal, align: day < 2 ? 'left' : 'center' });
    },
  },
  25: {
    title: 'Where the time goes when a page opens',
    beats: [
      { say: 'Browser on the left, server on the right, time running down. A message to a far server takes a while to cross.' },
      { say: 'Just to open a connection takes a trip there and a trip back.' },
      { say: 'Older TLS 1.2 then needs two more round trips to agree on keys. Only after that can you ask for the page.', move: 3.5 },
      { say: 'TLS 1.3 guesses which kind of key the server wants, and sends its half at once. That saves a whole round trip.', move: 3 },
      { say: 'If you have been there before, your request can travel with the very first TLS message.' },
      { say: 'An attacker could record that early request and send it twice. So it is only for requests that are harmless to repeat.' },
      { say: 'Move the server further away. No faster computer helps here: only fewer trips do.' },
    ],
    controls: [{ id: 'ms', label: 'one way, ms', min: 5, max: 150, step: 5, value: 60 }],
    draw(g, at, v) {
      px(g); const ms = mix(110, v.ms, at(6)), K = 0.178, y0 = 52, one = ms * K, cols = [[58, 'TLS 1.2', 'red', [at(1), at(2)], 2], [178, 'TLS 1.3', 'yellow', [at(3), at(3)], 1], [298, 'returning', 'green', [at(4), at(4)], 0]], Y = (k) => y0 + k * one;
      range(7, (i) => { const y = y0 + i * 200 * K; if (y < 280) { g.line([[42, y], [390, y]], { c: 'faint', w: 1, o: 0.6 * at(0) }); T(g, i ? `${i * 200}` : 'ms', 36, y, { size: 12, c: 'soft', align: 'right', o: at(0) }); } });
      cols.forEach(([x, name, c, [open, tls], trips], j) => { const o0 = j ? during(open, 0, 0.2) : at(0), w = 84; T(g, name, x + w / 2, 20, { c, bold: true, o: j ? o0 : at(2) }); g.line([[x, y0 - 14], [x, 280]], { c: 'soft', o: o0, w: 1.5 }); g.line([[x + w, y0 - 14], [x + w, 280]], { c: 'soft', o: o0, w: 1.5 });
        const total = 2 + trips * 2 + 2, prog = j ? open * total : at(0) + at(1) + (total - 2) * at(2); for (let k = 0; k < total; k++) { const f = clamp(prog - k); if (f <= 0) continue; const right = k % 2 === 0, a = [right ? x : x + w, Y(k)], b = [right ? x + w : x, Y(k + 1)], kind = k < 2 ? 'soft' : k < 2 + trips * 2 ? 'blue' : c; g.arrow(a, b, { c: kind, w: 2.5, upto: f }); }
        if (j === 2) { const o5 = at(5) * (1 - at(6)); g.arrow([x, Y(2) + 16], [x + w, Y(3) + 16], { c: 'red', w: 2, dash: true, upto: during(at(5), 0.1, 0.6), o: o5 }); T(g, 'sent again', x + w / 2, Y(4) + 38, { c: 'red', o: o5, size: 12 }); }
        const yEnd = Y(total), done = clamp(prog - total + 1); T(g, `${Math.round(total * ms)} ms`, x + w / 2, yEnd + 12, { c, bold: true, size: 14, o: during(done, 0.7, 1) }); });
      const o1 = during(at(1), 0.5, 1) * (1 - during(at(2), 0.4, 1)); T(g, 'connection open', 158, Y(2), { align: 'left', c: 'soft', o: o1 }); const x0b = 58; T(g, 'browser', x0b, 20, { size: 12, c: 'soft', o: at(0) * (1 - during(at(2), 0, 0.3)) }); T(g, 'server', x0b + 84, 20, { size: 12, c: 'soft', o: at(0) * (1 - during(at(2), 0, 0.3)) }); T(g, 'blue: agreeing on keys', 200, 291, { size: 12, c: 'blue', o: at(2) });
    },
  },
  27: {
    title: 'Keys that forget, and keys that heal',
    beats: [
      { say: 'In a secure chat, every message has its own key. Each key is made from the last by a one-way hash.' },
      { say: 'As soon as a key is used, it’s wiped. A hash can’t be run backwards, so nothing on the phone can rebuild it.' },
      { say: 'Now the phone is copied just before message 4. The thief can run the hash forwards and read 4, 5, 6 and on.' },
      { say: 'But not backwards. Messages 1 to 3 stay shut.' },
      { say: 'Then a reply arrives, carrying a fresh secret that the thief has never seen. It’s stirred into the chain.' },
      { say: 'From there every key is new to the thief. The chat has healed by itself.' },
      { say: 'Move the theft and the reply. Only the stretch between them is lost, as long as the reply comes after the theft.' },
    ],
    controls: [{ id: 't', label: 'copied at', min: 1, max: 9, step: 1, value: 3 }, { id: 'h', label: 'reply at', min: 1, max: 9, step: 1, value: 8 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, t = end ? v.t : 4, h = end ? v.h : 7, X = (i) => 40 + (i - 1) * 40, yk = 104, ym = 184, thief = end ? 1 : at(2), healed = end ? 1 : at(5), healOn = h > t;
      range(9, (q) => { const i = q + 1, o = during(at(0), q * 0.08, q * 0.08 + 0.36), wiped = i >= t ? 0 : end ? 1 : during(at(1), q * 0.2, q * 0.2 + 0.5), saved = healOn && i >= h, lost = i >= t ? during(thief, (i - t) * 0.12, (i - t) * 0.12 + 0.4) * (saved ? 1 - during(healed, (i - h) * 0.2, (i - h) * 0.2 + 0.5) : 1) : 0, fresh = saved && healed > 0.3, c = lost > 0.5 ? 'red' : fresh ? 'green' : 'yellow';
        if (i < 9) g.arrow([X(i) + 13, yk], [X(i) + 27, yk], { c: lost > 0.5 ? 'red' : 'soft', w: 2, o }); g.node(wiped > 0.5 ? '' : 'k', [X(i), yk], { r: 12, size: 13, c, o: o * (1 - 0.75 * wiped), fill: lost > 0.5 }); g.line([[X(i), yk + 14], [X(i), ym - 20]], { c: 'faint', o }); if (wiped > 0) g.line([[X(i) - 8, yk - 8], [X(i) + 8, yk + 8]], { c: 'soft', w: 2, upto: wiped });
        g.rect(X(i) - 14, ym - 14, 28, 28, { c: lost > 0.5 ? 'red' : 'blue', fill: lost > 0.5 ? 0.5 : 0.15, o }); T(g, String(i), X(i), ym, { size: 14, bold: true, o }); T(g, lost > 0.5 ? 'read' : 'shut', X(i), ym + 28, { size: 12, c: lost > 0.5 ? 'red' : 'soft', o: Math.max(at(2), 0) }); });
      T(g, 'each arrow: hash', 24, 78, { align: 'left', c: 'soft', size: 12, o: at(0) * (1 - thief) }); const tx = X(t); g.arrow([tx, 46], [tx, yk - 16], { c: 'red', w: 2.5, upto: thief, o: thief }); T(g, 'copied', tx, 34, { c: 'red', o: thief });
      const back = at(3) * (1 - at(4)); g.arrow([X(4), 240], [X(1), 240], { c: 'soft', w: 2, upto: at(3), o: back }); T(g, 'no way back through a hash', X(2.6), 258, { c: 'soft', o: back }); const fr = end ? 1 : at(4), hx = X(h); g.arrow([hx, 46], [hx, yk - 16], { c: 'green', w: 2.5, upto: fr, o: fr * (h === t ? 0 : 1) }); T(g, 'fresh secret', clamp(hx, 58, 342), 16, { c: 'green', o: fr });
      const lostN = end ? (healOn ? h - t : 10 - t) : 3; T(g, `${lostN} message${lostN === 1 ? '' : 's'} lost`, 200, 252, { c: 'red', size: 17, bold: true, o: end ? at(6) : at(5) });
    },
  },
  30: {
    title: 'A message in layers, so nobody sees both ends',
    beats: [
      { say: 'You want to visit a site without anyone in between learning both who you are and where you’re going.' },
      { say: 'Send it through three relays, A, B and C. Wrap the message in three locked layers, one for each.' },
      { say: 'A opens the outer layer. Inside is only “pass this to B”. So A knows you, but not the site.', move: 3 },
      { say: 'B opens the next. It knows only A and C, which is nearly nothing.', move: 3 },
      { say: 'C opens the last, and sends the message on. C knows the site, but has no idea who asked.', move: 3 },
      { say: 'Nobody holds both ends. The weak spot is someone who watches both ends and matches the timing.' },
      { say: 'Change the number of relays, and move the message. With just one relay, what does it know?' },
    ],
    controls: [{ id: 'n', label: 'relays', min: 1, max: 5, step: 1, value: 1 }, { id: 'p', label: 'journey', min: 0, max: 100, step: 1, value: 100, format: (x) => `${x}%` }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, n = end ? v.n : 3, names = ['you', ...'ABCDE'.slice(0, n), 'site'], X = (i) => 40 + (320 * i) / (n + 1), y = 152, pos = end ? (v.p / 100) * (n + 1) * at(6) : at(2) * 1.5 + at(3) + at(4) * 1.5, cols = ['pink', 'yellow', 'green', 'blue', 'red'], relays = end ? 1 : at(1);
      g.line([[X(0), y], [X(n + 1), y]], { c: 'faint', w: 2, o: at(0) }); names.forEach((s, i) => { const mid = i > 0 && i <= n, o = mid ? during(relays, i * 0.1, i * 0.1 + 0.4) : at(0); g.node(s, [X(i), y], { r: mid ? 15 : 19, size: mid ? 14 : 13, c: mid ? cols[i - 1] : 'ink', o, fill: false });
        if (mid) { const know = during(pos, i, i + 0.35), [a, b] = [names[i - 1], names[i + 1]], both = n === 1; T(g, `sees\n${a}, ${b}`, X(i), y + 38, { size: 12, c: both ? 'red' : 'soft', o: know }); } });
      const p = clamp(pos, 0, n + 1), left = clamp(n - Math.floor(p + 1e-6), 0, n), i0 = Math.min(n, Math.floor(p)), cx = mix(X(i0), X(i0 + 1), p - i0), cy = 82, o = during(at(1), 0.2, 0.6); g.line([[cx, cy + 32], [cx, y - 21]], { c: 'soft', o: o * 0.7, dash: true }); for (let k = 0; k < n; k++) { const gone = k < n - left, a = 9 + (n - k) * 5, wrap = end ? 1 : during(at(1), 0.3 + (n - 1 - k) * 0.15, 0.6 + (n - 1 - k) * 0.15); if (!gone) g.rect(cx - a, cy - a, 2 * a, 2 * a, { c: cols[k], fill: 0.12, w: 2.5, o: wrap }); } g.dot([cx, cy], { c: 'ink', r: 6, o: Math.max(at(0), 0) });
      T(g, left ? `${left} layer${left > 1 ? 's' : ''} left` : 'no layers left', 200, 24, { c: 'soft', o }); const w = at(5) * (1 - at(6)); for (const i of [0, n]) { const xa = (X(i) + X(i + 1)) / 2; g.line([[xa, y + 6], [xa, 236]], { c: 'red', w: 2, dash: true, upto: w, o: w }); } T(g, 'watcher sees both ends at once', 200, 252, { c: 'red', o: w }); T(g, n === 1 ? 'the one relay knows everything' : 'no relay knows both ends', 200, 252, { c: n === 1 ? 'red' : 'green', size: 15, bold: true, o: end ? at(6) : 0 });
    },
  },
  31: {
    title: 'Proving you know, without telling',
    beats: [
      { say: 'A ring-shaped cave. At the back is a door that opens only to a secret word. Peggy says she knows it.' },
      { say: 'She goes in by a side of her choice. Victor waits outside and doesn’t see which.' },
      { say: 'Victor then calls out a side, at random. Peggy must come out there, and to do that she may need the door.', move: 3.5 },
      { say: 'Without the word she’s stuck on the side she chose. She passes only if Victor happens to call it: half the time.' },
      { say: 'So do it again. Each round cuts a cheat’s chance in half, and it shrinks fast.' },
      { say: 'Yet Victor has learnt nothing. He could film the same scenes with a friend, by agreeing the sides beforehand.' },
      { say: 'Choose how many rounds. How many would convince you?' },
    ],
    controls: [{ id: 'n', label: 'rounds', min: 1, max: 20, step: 1, value: 8 }],
    draw(g, at, v) {
      px(g); const C = [112, 128], R = 72, A = (d) => [C[0] + R * Math.sin((d * Math.PI) / 180), C[1] + R * Math.cos((d * Math.PI) / 180)], end = at(6) > 0;
      const ring = (r) => range(73, (i) => { const a = (i * 5 * Math.PI) / 180; return [C[0] + r * Math.sin(a), C[1] + r * Math.cos(a)]; }); g.line(ring(R + 15).slice(3, 70), { c: 'soft', w: 3, upto: at(0) }); g.line(ring(R - 15), { c: 'soft', w: 3, upto: at(0) }); const m = 15 * Math.PI / 180; for (const s of [-1, 1]) g.line([[C[0] + s * 23, C[1] + 84], [C[0] + s * 23, C[1] + 112]], { c: 'soft', w: 3, o: at(0) });
      const through = during(at(2), 0.45, 0.65) * (1 - during(at(2), 0.85, 1)), d = 13 * through; g.line([[C[0] - d * 0.4, C[1] - R - 14], [C[0] - d, C[1] - R + 14 - d]], { c: 'yellow', w: 6, o: at(0) }); T(g, 'door', C[0], C[1] - R - 28, { c: 'yellow', o: at(0) }); T(g, 'left', C[0] - 36, C[1] - 12, { size: 12, c: 'soft', o: at(0) }); T(g, 'right', C[0] + 34, C[1] - 12, { size: 12, c: 'soft', o: at(0) });
      const enter = at(1), walk = at(2), stuck = at(3), out = [C[0], C[1] + 118]; let p; if (stuck > 0) p = A(-150 + 8 * Math.sin(stuck * Math.PI * 3) * 1); else if (walk > 0) p = walk < 0.9 ? A(mix(-150, -360, walk / 0.9)) : mix(A(0), out, (walk - 0.9) / 0.1); else p = enter < 0.25 ? mix(out, A(0), enter / 0.25) : A(mix(0, -150, (enter - 0.25) / 0.75));
      g.dot(p, { c: 'pink', r: 8, o: at(0) }); const outside = !stuck && (walk > 0.9 || enter < 0.2); T(g, 'Peggy', outside ? out[0] - 50 : C[0], outside ? out[1] : C[1] + 16, { c: 'pink', o: at(0) }); g.node('V', [C[0], C[1] + 148], { r: 13, c: 'blue', size: 13, o: at(0) }); T(g, stuck > 0 ? '“left?”  “right?”' : '“right”', C[0] + 24, C[1] + 148, { align: 'left', c: 'blue', o: during(at(2), 0, 0.2) * (1 - at(4)) });
      const s4 = stuck * (1 - at(4)); T(g, 'called left: passes', 236, 96, { align: 'left', c: 'green', o: s4 }); T(g, 'called right: caught', 236, 122, { align: 'left', c: 'red', o: during(s4, 0.3, 1) });
      const n = end ? v.n : 4, prog = end ? 1 : at(4), dim = 1 - at(5) * (1 - at(6)); if (prog > 0) { T(g, 'a cheat’s chance', 306, 38, { c: 'red', o: at(4) * dim }); const bw = 146 / Math.max(n, 6); range(n, (i) => { const f = during(end ? at(6) : prog, (i / n) * 0.6, (i / n) * 0.6 + 0.4); g.rect(234 + i * bw, 200 - (150 * f) / 2 ** (i + 1), Math.max(2, bw - 3), (150 * f) / 2 ** (i + 1) + 1, { c: 'red', fill: 0.7, w: 0, o: dim }); }); g.line([[230, 201], [384, 201]], { c: 'soft', o: at(4) * dim }); T(g, `${n} round${n > 1 ? 's' : ''}: 1 in ${(2 ** n).toLocaleString('en-GB')}`, 306, 222, { c: 'red', bold: true, size: 14, o: at(4) * dim }); }
      const f5 = at(5) * (1 - at(6)); [['real, with the word', 74], ['staged, no word', 146]].forEach(([s, y], j) => { T(g, s, 306, y - 14, { c: j ? 'soft' : 'pink', o: f5 }); [...'LRRLR'].forEach((c, i) => { g.rect(236 + i * 28, y, 25, 25, { c: j ? 'soft' : 'pink', fill: 0.15, w: 1.5, o: f5 * during(at(5), i * 0.12 + j * 0.2, i * 0.12 + j * 0.2 + 0.3) }); T(g, c, 248.5 + i * 28, y + 12, { size: 14, o: f5 * during(at(5), i * 0.12 + j * 0.2, i * 0.12 + j * 0.2 + 0.3) }); }); }); T(g, 'the films look the same', 306, 196, { c: 'green', o: during(at(5), 0.7, 1) * (1 - at(6)) });
    },
  },
  32: {
    title: 'A secret split so that any two can open it',
    view: [-0.9, 7.4, -0.9, 8.2], stretch: true,
    beats: [
      { say: 'The secret is a number: a height marked on this wall. We want any two people together to find it, but nobody alone.' },
      { say: 'Draw a line through it, with a slope chosen at random.' },
      { say: 'Walk along the line and give each person the point above their own number. Then rub out the line.' },
      { say: 'One person has one point. Lines through it hit the wall at every height, so alone they know nothing.', move: 4 },
      { say: 'Two people have two points, and only one line goes through both. It hits the wall at the secret.' },
      { say: 'Want it to take three people? Use a bent curve. Two points still leave every height open.', move: 4 },
      { say: 'Back to the line. Drag the two shares and watch the secret they open.' },
    ],
    state: { a: 5.2, b: 3.4 },
    drag: [{ at: (v) => [2, v.a], set: (v, [, y]) => { v.a = Math.round(clamp(y, 2, 6) * 10) / 10; } }, { at: (v) => [5, v.b], set: (v, [, y]) => { v.b = Math.round(clamp(y, 1, 7) * 10) / 10; } }],
    draw(g, at, v) {
      const end = at(6) > 0, S = 3, m = 0.55, f = (x) => S + m * x, bend = at(5) * (1 - at(6)), wall = at(0); g.line([[0, -0.3], [0, 7.9]], { c: 'soft', w: 4, o: wall }); g.line([[0, 0], [7.3, 0]], { c: 'soft', w: 1.5, o: wall }); g.text('wall', [0, -0.58], { size: 12, c: 'soft', o: wall });
      const pts = [1, 2, 3, 4, 5, 6], one = at(3) * (1 - at(4)), two = at(4) * (1 - at(5)), a = end ? mix(f(2), v.a, at(6)) : f(2), b = end ? mix(f(5), v.b, at(6)) : f(5), sl = (b - a) / 3, c0 = a - 2 * sl, L = (x) => c0 + sl * x;
      const line1 = Math.max(at(1) * (1 - during(at(2), 0.6, 1)), 0); g.plot(f, 0, 7.2, { c: 'blue', w: 3, upto: at(1), o: line1 });
      pts.forEach((x) => { const o = during(at(2), (x - 1) * 0.1, (x - 1) * 0.1 + 0.3), keep = x === 2 ? 1 : x === 5 ? 1 - 0.8 * one : 1 - 0.85 * Math.max(at(3), 0); g.line([[x, 0], [x, end && (x === 2 || x === 5) ? L(x) : f(x)]], { c: 'faint', dash: true, upto: o, o: keep * (end && x !== 2 && x !== 5 ? 0 : 1) }); if (!(end && x !== 2 && x !== 5)) g.dot([x, end ? L(x) : f(x)], { c: 'yellow', r: 6, o: o * keep }); g.text(String(x), [x, 0], { size: 13, c: 'soft', dy: 14, o }); });
      if (one > 0) for (let i = 0; i < 9; i++) { const k = mix(m, -1.3 + i * 0.4, during(at(3), 0, 0.8)), h = f(2) - 2 * k; const x2 = k > 0 ? Math.min(7.2, 2 + (7.8 - f(2)) / k) : k < 0 ? Math.min(7.2, 2 - f(2) / k) : 7.2; if (h > 0 && h < 7.9) { g.line([[0, h], [x2, h + k * x2]], { c: 'soft', dash: true, w: 1.5, o: 0.6 * one }); g.dot([0, h], { c: 'red', r: 4, o: one }); } }
      const l2 = end ? 1 : two; if (l2 > 0) { g.line([[7.2, L(7.2)], [0, c0]], { c: 'green', w: 3, upto: end ? 1 : during(at(4), 0, 0.8), o: l2 }); for (const x of [2, 5]) g.dot([x, L(x)], { c: 'yellow', r: 6, o: l2 }); }
      if (bend > 0) for (let i = 0; i < 7; i++) { const q = (i - 3) * 0.12 * during(at(5), 0.2, 1), F = (x) => f(x) + q * (x - 2) * (x - 5), h = F(0); g.plot(F, 0, 7.2, { c: 'soft', w: 1.5, dash: true, o: 0.7 * bend }); if (h > 0) g.dot([0, h], { c: 'red', r: 4, o: bend }); }
      const known = end ? 1 : Math.max(1 - at(2), during(at(4), 0.7, 1) * (1 - at(5))), sy = end ? c0 : S; g.dot([0, sy], { c: 'green', r: 8, o: wall * known }); g.text(end ? `secret ${sy.toFixed(1)}` : 'secret', [0, sy], { c: 'green', size: 14, bold: true, dx: 14, dy: sl > 0 ? 17 : -17, align: 'left', o: wall * known }); g.text('any height fits', [0, 7.6], { c: 'red', size: 13, dx: 50, align: 'left', o: during(Math.max(one, bend), 0.5, 1) });
    },
  },
  33: {
    title: 'Adding numbers you can’t see',
    beats: [
      { say: 'Hide a bit as a direction on a dial. Up means 0, down means 1. This is the view of someone with the key.' },
      { say: 'To anyone else the dial is turned by an unknown amount. Encryption also adds a small wobble. The key holder asks: nearer up, or nearer down?' },
      { say: 'Add two hidden bits by adding the turns. 1 and 1 make a full turn, which is 0. No key was needed for that.', move: 3.5 },
      { say: 'But the wobbles add as well. The shaded part is where the needle might now be.' },
      { say: 'Keep adding, and the shading spreads. Once it passes sideways, the answer may be read wrongly.', move: 4 },
      { say: 'The way out is a refresh: decrypt while still under encryption. The wobble shrinks back, and work can go on.' },
      { say: 'Set the wobble and the number of sums. How far can you go before the answer is unsafe?' },
    ],
    controls: [{ id: 'e', label: 'wobble', min: 1, max: 20, step: 1, value: 6, format: (x) => `${x}°` }, { id: 'n', label: 'sums', min: 0, max: 30, step: 1, value: 10 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, e = end ? v.e : 8, C = [128, 152], R = 94, P = (d, r = R) => [C[0] + r * Math.sin((d * Math.PI) / 180), C[1] - r * Math.cos((d * Math.PI) / 180)], n = end ? v.n * at(6) : at(2) + 13 * at(4) * (1 - at(5)) - at(5) * at(2), w = Math.min(180, e * (n + 1)), wob = [6, -4, 7, 3, -5], safe = w < 90;
      g.circle(C, R, { c: 'soft', w: 2, to: 360 * at(0) }); g.line([P(-90), P(90)], { c: 'faint', dash: true, o: at(0) }); T(g, '0', C[0], C[1] - R - 14, { size: 17, bold: true, c: 'blue', o: at(0) }); T(g, '1', C[0], C[1] + R + 16, { size: 17, bold: true, c: 'yellow', o: at(0) });
      const turn = 180 + 180 * at(2), shade = Math.max(at(3), 0), centre = end ? 360 : turn; if (shade > 0) { const q = range(41, (i) => P(centre - w + (2 * w * i) / 40)); g.poly([C, ...q], { c: safe ? 'green' : 'red', fill: 0.3, w: 1.5, o: shade }); }
      const base1 = at(0) < 1 ? 180 * during(at(0), 0.4, 1) : 180, angle = end ? 360 + clamp(w * 0.8, 0, 175) : at(4) > 0 ? 360 + mix(mix(11, 100, at(4)), 6, at(5)) : at(2) > 0 ? 187 + 184 * at(2) : base1 + 7 * at(1); g.arrow(C, P(angle, R - 6), { c: 'ink', w: 4, o: at(0) });
      const s1 = during(at(1), 0.2, 1) * (1 - at(2)); g.line(range(9, (i) => P(180 + (7 * i) / 8, R + 5)), { c: 'red', w: 4, o: s1 }); T(g, 'wobble', C[0] - 62, C[1] + R + 16, { c: 'red', o: s1, size: 12 }); const s2 = at(2) * (1 - at(3)); T(g, '1 + 1', 252, 84, { align: 'left', size: 20, bold: true, o: s2 }); T(g, 'half turn, then\nhalf turn: back to 0', 252, 118, { align: 'left', c: 'soft', o: s2 });
      const k = Math.round(n), o3 = shade; T(g, `${k} sum${k === 1 ? '' : 's'}`, 252, 70, { align: 'left', size: 17, bold: true, o: o3 }); T(g, `wobble up to ${Math.round(w)}°`, 252, 98, { align: 'left', c: safe ? 'green' : 'red', o: o3 }); T(g, safe ? 'still safely read as 0' : 'might be read as 1', 252, 120, { align: 'left', c: safe ? 'green' : 'red', o: o3, size: 12 }); T(g, 'refreshed', 252, 156, { align: 'left', c: 'yellow', bold: true, o: at(5) * (1 - at(6)) }); if (end) T(g, `limit: ${Math.ceil(90 / e) - 2} sums`, 252, 156, { align: 'left', c: 'yellow', o: at(6) });
    },
  },
  34: {
    title: 'A total that nobody’s number leaks into',
    beats: [
      { say: 'Ana, Ben and Cy want the total of their three numbers. None of them will show their own.' },
      { say: 'Ana cuts her 30 into three pieces. Two are random, and the last makes the sum right, working mod 100.' },
      { say: 'Ben and Cy do the same with theirs. Every row adds up to its owner’s number.' },
      { say: 'Now each person receives one column, one piece from everyone. To them, the pieces are just random numbers.' },
      { say: 'Each adds up their column and announces the result. Those three totals can be public.' },
      { say: 'Add the announced totals. It’s the same nine pieces as before, only added down instead of across: 99.' },
      { say: 'Change Ana’s number, and her random piece. The column totals look random, but the final total is always right.' },
    ],
    controls: [{ id: 'a', label: 'Ana’s number', min: 0, max: 60, step: 1, value: 12 }, { id: 'r', label: 'her piece', min: 0, max: 99, step: 1, value: 25 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, a = end ? Math.round(mix(30, v.a, at(6))) : 30, r = end ? Math.round(mix(64, v.r, at(6))) : 64, own = [a, 45, 24], P = [[r, 14], [38, 92], [5, 60]].map(([p, q], i) => [p, q, md(own[i] - p - q, 100)]), names = ['Ana', 'Ben', 'Cy'], cols = ['blue', 'yellow', 'pink'], X = (c) => 178 + c * 66, Y = (i) => 78 + i * 46, split = [at(1), during(at(2), 0, 0.6), during(at(2), 0.4, 1)], give = at(3), sums = [0, 1, 2].map((c) => md(P[0][c] + P[1][c] + P[2][c], 100)), tot = md(own[0] + own[1] + own[2], 100);
      names.forEach((nm, i) => { T(g, nm, 24, Y(i), { align: 'left', c: cols[i], size: 15, bold: true, o: at(0) }); g.rect(66, Y(i) - 17, 46, 34, { c: cols[i], fill: 0.3, o: at(0) }); T(g, String(own[i]), 89, Y(i), { size: 17, bold: true, o: at(0) }); T(g, '=', 132, Y(i), { c: 'soft', size: 16, o: split[i] });
        range(3, (c) => { const f = split[i], x = mix(89, X(c), f); g.rect(x - 22, Y(i) - 16, 44, 32, { c: cols[i], fill: 0.15, o: f }); T(g, String(P[i][c]), x, Y(i), { size: 16, o: during(f, 0.4, 1) }); if (c < 2) T(g, '+', x + 33, Y(i), { c: 'soft', o: f * (1 - give) }); }); });
      range(3, (c) => { const o = during(give, c * 0.2, c * 0.2 + 0.6); g.rect(X(c) - 28, 34, 56, 162, { c: cols[c], fill: 0.06, w: 2.5, o }); T(g, `to ${names[c]}`, X(c), 46, { c: cols[c], o, size: 13 }); const s = during(at(4), c * 0.2, c * 0.2 + 0.6); g.arrow([X(c), 198], [X(c), 214], { c: 'soft', w: 2, upto: s, o: s }); g.node(String(sums[c]), [X(c), 232], { r: 16, size: 15, c: 'green', o: s, fill: false }); if (c < 2) T(g, '+', X(c) + 33, 232, { c: 'soft', o: at(5) }); });
      T(g, 'announced', 24, 232, { align: 'left', c: 'green', o: at(4) }); T(g, `total ${tot} (mod 100)`, X(1), 276, { c: 'green', size: 19, bold: true, o: at(5) }); T(g, '=', 132, 232, { c: 'soft', size: 16, o: 0 });
    },
  },
  35: {
    title: 'The same lattice, seen well and badly',
    view: [-8, 8, -6, 6],
    beats: [
      { say: 'Points in a repeating pattern, going on for ever: a lattice. Someone marks a spot. Which point is closest?' },
      { say: 'Two short arrows describe the whole pattern. Lay their tiles, find the spot’s tile, and take its nearest corner. That’s the closest point.', move: 3.5 },
      { say: 'But these two long arrows, nearly side by side, describe exactly the same points.' },
      { say: 'Their tiles are thin slivers. The spot’s sliver has four corners, and none of them is the closest point.', move: 3.5 },
      { say: 'That’s a trapdoor. Publish the bad arrows, keep the good ones. A message is a lattice point, hidden by a small nudge.' },
      { say: 'In a flat picture your eye repairs bad arrows. In hundreds of dimensions nobody knows how, not even with a quantum computer.' },
      { say: 'Drag the spot around. Going by green tiles nearly always finds the closest point. Going by red ones often doesn’t.' },
    ],
    state: { t: [-2.35, 1.17] },
    drag: [{ at: (v) => v.t, set: (v, [x, y]) => { v.t = [clamp(x, -5, 5), clamp(y, -3.4, 3.4)]; } }],
    draw(g, at, v) {
      const g1 = [1.5, 0.225], g2 = [-0.3, 1.35], b1 = [0.6, 4.275], b2 = [0.3, 5.625], end = at(6) > 0, t = end ? mix([2.05, 0.225], v.t, at(6)) : [2.05, 0.225], co = (u, w) => { const D = u[0] * w[1] - w[0] * u[1]; return [(t[0] * w[1] - w[0] * t[1]) / D, (u[0] * t[1] - t[0] * u[1]) / D]; }, pt = (u, w, [i, j]) => [u[0] * i + w[0] * j, u[1] * i + w[1] * j], corner = (u, w) => { const [i, j] = co(u, w).map(Math.floor); return [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map((q) => pt(u, w, q)).reduce((a, b) => (Math.hypot(b[0] - t[0], b[1] - t[1]) < Math.hypot(a[0] - t[0], a[1] - t[1]) ? b : a)); };
      for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const p = pt(g1, g2, [i, j]), d = Math.hypot(...p); if (Math.abs(p[0]) < 8.3 && Math.abs(p[1]) < 6.3) g.dot(p, { c: 'soft', r: 3.5, o: during(at(0), (d / 12) * 0.6, (d / 12) * 0.6 + 0.3) }); }
      const tile = (u, w, c, o) => { if (o <= 0) return; const q = co(u, w).map(Math.floor), base = pt(u, w, q), n = 7; for (let k = -n; k <= n; k++) { const a = pt(u, w, [k, -n]), b = pt(u, w, [k, n]), d = pt(u, w, [-n, k]), e = pt(u, w, [n, k]); g.line([a, b], { c, w: 1, o: 0.22 * o }); g.line([d, e], { c, w: 1, o: 0.22 * o }); } g.poly([base, [base[0] + u[0], base[1] + u[1]], [base[0] + u[0] + w[0], base[1] + u[1] + w[1]], [base[0] + w[0], base[1] + w[1]]], { c, fill: 0.25, w: 2, o }); };
      tile(g1, g2, 'green', during(at(1), 0.3, 1) * (1 - at(2))); tile(b1, b2, 'red', during(at(3), 0, 0.6) * (1 - at(4)));
      const ag = during(at(1), 0, 0.4) * (at(2) > 0 ? mix(1 - 0.7 * at(2), 1, at(4)) : 1), ab = at(2) * (1 - 0.6 * at(5) * (1 - at(6))); g.arrow([0, 0], g1, { c: 'green', w: 4, upto: during(at(1), 0, 0.4), o: ag }); g.arrow([0, 0], g2, { c: 'green', w: 4, upto: during(at(1), 0, 0.4), o: ag }); g.arrow([0, 0], b1, { c: 'red', w: 4, upto: at(2), o: ab }); g.arrow([0, 0], b2, { c: 'red', w: 4, upto: at(2), o: ab });
      const G = corner(g1, g2), B = corner(b1, b2), og = during(at(1), 0.7, 1) * (1 - 0.7 * at(2) * (1 - at(4))), ob = end ? 1 : during(at(3), 0.6, 1) * (1 - at(4)), same = Math.hypot(G[0] - B[0], G[1] - B[1]) < 0.01; g.line([t, G], { c: 'green', w: 2.5, o: og }); g.dot(G, { c: 'green', r: 8, o: og }); if (!same) { g.line([t, B], { c: 'red', w: 2.5, dash: true, o: ob }); g.dot(B, { c: 'red', r: 8, o: ob }); }
      g.dot(t, { c: 'yellow', r: 6, o: during(at(0), 0.6, 1) }); g.text('spot', t, { c: 'yellow', dx: 24, dy: -10, size: 13, bold: true, o: during(at(0), 0.6, 1) * (1 - at(4) + at(6)) }); g.text('hidden message', t, { c: 'yellow', dx: 12, dy: -14, align: 'left', bold: true, size: 13, o: at(4) * (1 - at(5)) });
      const box = Math.max(at(4), 0); g.view([0, 400, 300, 0], true); if (box > 0) { g.rect(14, 10, 178, 44, { c: 'back', fill: 0.9, w: 0, o: box }); T(g, 'green arrows: kept secret', 22, 22, { align: 'left', c: 'green', o: box }); T(g, 'red arrows: public', 22, 42, { align: 'left', c: 'red', o: box }); }
    },
  },
  36: {
    title: 'Why old blocks are safer than new ones',
    beats: [
      { say: 'Each block carries the hash of the block before it. That’s what makes it a chain.' },
      { say: 'Change an old block, and its hash changes. The next block’s link no longer fits, so everything after it must be redone.' },
      { say: 'Redoing a block costs real work. And while the attacker works, everyone else keeps adding to the true chain.', move: 3.5 },
      { say: 'So it’s a race from behind. With 30% of the power, it closes a gap of one block less than half the time.' },
      { say: 'Closing two is that chance multiplied by itself, and so on. Each extra block makes a rewrite much less likely.' },
      { say: 'All of this rests on the attacker being the smaller side. At half the power, catching up is certain in the end.', move: 4 },
      { say: 'Set the attacker’s share of the power and the blocks you wait for. When would you hand over the goods?' },
    ],
    controls: [{ id: 'q', label: 'attacker', min: 5, max: 50, step: 1, value: 20, format: (x) => `${x}%` }, { id: 'z', label: 'blocks', min: 0, max: 10, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, q = end ? mix(50, v.q, at(6)) / 100 : 0.3 + 0.2 * at(5), z = end ? v.z : 4, X = (i) => 24 + i * 46, y1 = 44, y2 = 100, bad = at(1), more = at(2);
      range(8, (i) => { const o = i < 5 ? during(at(0), i * 0.15, i * 0.15 + 0.4) : during(more, (i - 5) * 0.25, (i - 5) * 0.25 + 0.5); g.rect(X(i), y1 - 15, 32, 30, { c: 'blue', fill: 0.3, o }); T(g, String(i + 1), X(i) + 16, y1, { size: 14, bold: true, o }); if (i) g.line([[X(i) - 13, y1], [X(i) - 1, y1]], { c: 'soft', w: 3, o }); });
      const wrong = during(bad, 0, 0.4); g.line([[X(1) - 10, y1 + 16], [X(1) - 10, y2], [X(1) - 1, y2]], { c: 'red', w: 2, upto: wrong, o: wrong }); range(4, (i) => { const j = i + 1, o = i === 0 ? wrong : during(more, i * 0.25, i * 0.25 + 0.4); g.rect(X(j), y2 - 15, 32, 30, { c: 'red', fill: 0.3, o }); T(g, `${j + 1}`, X(j) + 16, y2, { size: 14, bold: true, c: 'red', o }); if (i) g.line([[X(j) - 13, y2], [X(j) - 1, y2]], { c: 'red', w: 3, o }); }); const br = during(bad, 0.5, 1) * (1 - more); g.line([[X(2) - 2, y2], [X(2) + 30, y1 + 22]], { c: 'red', w: 2, dash: true, o: br }); T(g, 'no longer fits', X(2) + 22, y2 - 8, { c: 'red', align: 'left', size: 13, o: br });
      T(g, 'true chain', 392, 20, { c: 'blue', align: 'right', size: 12, o: at(2) }); T(g, 'rewritten', X(5), y2, { c: 'red', align: 'left', size: 12, o: at(2) });
      const r = Math.min(1, q / (1 - q)), base = 254, H = 102, bx = (i) => 60 + i * 29; T(g, 'chance of ever catching up', 388, 136, { align: 'right', c: 'red', size: 12, o: at(3) }); g.line([[54, base], [384, base]], { c: 'soft', o: at(3) }); T(g, '1', 48, base - H, { align: 'right', size: 12, c: 'soft', o: at(3) }); g.line([[54, base - H], [384, base - H]], { c: 'faint', dash: true, o: at(3) });
      range(11, (i) => { const o = i < 2 ? at(3) : during(at(4), (i - 2) * 0.08, (i - 2) * 0.08 + 0.3), h = r ** i * H, hot = end && i === z; g.rect(bx(i), base - h * o, 22, h * o, { c: hot ? 'yellow' : 'red', fill: hot ? 0.9 : 0.55, w: 0, o }); T(g, String(i), bx(i) + 11, base + 11, { size: 12, c: hot ? 'yellow' : 'soft', o: at(3) }); }); T(g, 'blocks behind', 60, 285, { align: 'left', size: 12, c: 'soft', o: at(3) });
      const pc = 100 * r ** (end ? z : 1); T(g, end ? `${z} behind: ${pc < 0.01 ? 'under 0.01' : pc >= 10 || pc === 0 ? pc.toFixed(0) : pc.toFixed(2)}%` : `attacker has ${Math.round(q * 100)}%`, 384, 285, { align: 'right', bold: true, size: 14, c: end ? 'yellow' : 'red', o: at(3) });
    },
  },
  37: {
    title: 'How a stopwatch steals a password',
    beats: [
      { say: 'This check compares a guess with the real password, letter by letter. It stops at the first letter that differs.' },
      { say: 'Guess something starting with A. The first letter is wrong, so the answer comes back at once.' },
      { say: 'Guess something starting with R. That letter passes, so it goes on to the second. The “no” arrives a moment later.' },
      { say: 'So try all 26 first letters and time each. One bar stands taller, and that’s the first letter.', move: 3.5 },
      { say: 'Keep it, and time the second letter the same way. Five letters take $5 \\times 26 = 130$ tries, not $26^5$, about 12 million.', move: 3.5 },
      { say: 'The cure: always compare every letter, then answer. Now every guess takes the same time.' },
      { say: 'Real timing is noisy. Turn the noise up until you can’t see the letter. Then average more tries to bring it back.' },
    ],
    controls: [{ id: 'k', label: 'known', min: 0, max: 4, step: 1, value: 2 }, { id: 's', label: 'noise', min: 0, max: 10, step: 1, value: 6 }, { id: 'n', label: 'tries each', min: 1, max: 100, step: 1, value: 1 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, word = 'RIVER', k = end ? v.k : at(4) > 0 ? 1 : 0, letter = word.charCodeAt(k) - 65, same = at(5) * (1 - at(6)), shown = end ? 1 : at(3), U = 13, noise = end ? v.s * at(6) : 0, rnd = seeded(100 + k), jit = range(26, () => (rnd() + rnd() + rnd() - 1.5) * 1.1);
      const guess = at(3) > 0 || end ? [...word.slice(0, k), LETTERS[at(3) < 1 && !end ? Math.min(25, Math.floor(at(3) * 26)) : at(4) > 0 && at(4) < 1 && !end ? Math.min(25, Math.floor(at(4) * 26)) : letter], ...'AAAA'].slice(0, 5) : at(2) > 0.05 ? [...'RAAAA'] : [...'AAAAA'], gx = (i) => 96 + i * 38;
      const looks = at(3) > 0 || end ? (same > 0.5 ? 5 : k + 2) : at(2) > 0.05 ? 2 * during(at(2), 0.1, 1) : at(1); T(g, 'real', 84, 34, { align: 'right', c: 'soft', o: at(0) }); T(g, 'guess', 84, 74, { align: 'right', c: 'soft', o: at(0) });
      range(5, (i) => { const done = clamp(looks - i), ok = guess[i] === word[i]; g.rect(gx(i), 19, 32, 30, { c: 'soft', fill: 0.15, w: 1.5, o: at(0) }); T(g, i < k && (at(3) === 1 || end) ? word[i] : at(3) > 0 || end ? '?' : word[i], gx(i) + 16, 34, { size: 16, bold: true, o: at(0) }); g.rect(gx(i), 59, 32, 30, { c: done > 0.5 ? (ok ? 'green' : 'red') : 'blue', fill: done > 0.5 ? 0.45 : 0.12, w: 1.5, o: at(0) }); T(g, guess[i], gx(i) + 16, 74, { size: 16, bold: true, o: at(0) }); });
      const t1 = (1 - shown) * at(1); T(g, 'time taken', 84, 122, { align: 'right', c: 'yellow', o: t1 }); g.rect(96, 113, 34 * looks, 18, { c: 'yellow', fill: 0.8, w: 0, o: t1 });
      if (shown > 0) { const base = 262, bw = 13.6; T(g, `time for each letter in place ${k + 1}`, 24, 118, { align: 'left', c: 'yellow', o: shown, size: 13 }); range(26, (i) => { const f = end ? 1 : during(at(4) > 0 ? at(4) : at(3), (i / 26) * 0.75, (i / 26) * 0.75 + 0.2), n0 = mix(i === letter ? k + 2 : k + 1, 5, same), h = clamp((n0 + (jit[i] * noise) / 3.5 / Math.sqrt(v.n)) * U, 1, 128); g.rect(22 + i * bw, base - h * f, bw - 2.5, h * f, { c: i === letter && noise === 0 && same < 0.5 ? 'green' : 'yellow', fill: 0.75, w: 0, o: shown }); T(g, LETTERS[i], 22 + i * bw + 5.5, base + 11, { size: 11, c: 'soft', o: shown }); });
        const best = range(26).reduce((b, i) => ((i === letter ? 1 : 0) + (jit[i] * noise) / 3.5 / Math.sqrt(v.n) > (b === letter ? 1 : 0) + (jit[b] * noise) / 3.5 / Math.sqrt(v.n) ? i : b), 0); if (end) T(g, best === letter ? `tallest: ${LETTERS[best]}, correct` : `tallest: ${LETTERS[best]}, wrong`, 378, 118, { align: 'right', bold: true, c: best === letter ? 'green' : 'red', o: at(6) }); }
      T(g, 'nothing to see', 378, 118, { align: 'right', c: 'green', o: same });
    },
  },
  40: {
    title: 'Two remainders pin down one number',
    beats: [
      { say: 'A grid with 5 columns and 3 rows. The column is a number’s remainder mod 5, and the row its remainder mod 3.' },
      { say: 'Count up from 0. Each step goes one right and one down, and off an edge you come back in on the far side.', move: 3.5 },
      { say: 'Keep counting. By 14, every cell has been filled exactly once.', move: 4.5 },
      { say: 'So a pair of remainders names one number. Remainder 3 in fives and 2 in threes: that’s 8, and nothing else below 15.' },
      { say: 'Calculations can be done on the two small remainders and joined afterwards. That’s how RSA decrypts faster.' },
      { say: 'It fails if the sizes share a factor. With 6 and 4 the path is home after 12 steps, and half the cells are never reached.', move: 4 },
      { say: 'Change the sizes. When does the path fill the whole grid?' },
    ],
    controls: [{ id: 'm', label: 'columns', min: 2, max: 9, step: 1, value: 7 }, { id: 'n', label: 'rows', min: 2, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, six = at(5) > 0, m = end ? v.m : six ? 6 : 5, n = end ? v.n : six ? 4 : 3, S = Math.min(44, 330 / m, 200 / n), x0 = 40, y0 = 48, loop = (m * n) / gcd(m, n), count = end ? loop * at(6) : six ? 12 * at(5) : 1 + 5 * at(1) + 9 * at(2), P = (i) => [x0 + (i % m) * S + S / 2, y0 + (i % n) * S + S / 2], c = loop === m * n ? 'blue' : 'red', pick = at(3) * (1 - at(5)), calc = at(4) * (1 - at(5));
      range(m, (i) => T(g, String(i), x0 + (i + 0.5) * S, y0 - 13, { c: pick > 0.5 && i === 3 ? 'yellow' : 'soft', bold: pick > 0.5 && i === 3, o: at(0) })); range(n, (i) => T(g, String(i), x0 - 13, y0 + (i + 0.5) * S, { c: pick > 0.5 && i === 2 ? 'yellow' : 'soft', bold: pick > 0.5 && i === 2, o: at(0) }));
      range(m * n, (q) => { const i = q % m, j = Math.floor(q / m); g.rect(x0 + i * S, y0 + j * S, S - 2, S - 2, { c: 'soft', fill: 0.08, w: 1, o: during(at(0), (q / (m * n)) * 0.6, (q / (m * n)) * 0.6 + 0.4) }); }); const line = pick * during(at(3), 0, 0.6); g.rect(x0 + 3 * S, y0, S - 2, n * S - 2, { c: 'yellow', fill: 0.18, w: 0, o: line }); g.rect(x0, y0 + 2 * S, m * S - 2, S - 2, { c: 'yellow', fill: 0.18, w: 0, o: line });
      const k = Math.ceil(count - 1e-6); range(k, (i) => { const [x, y] = P(i), o = at(0) * clamp(count - i), last = i === k - 1 && count < loop - 0.01; if (i && P(i)[0] > P(i - 1)[0] && P(i)[1] > P(i - 1)[1]) g.line([mix(P(i - 1), P(i), 0.28), mix(P(i - 1), P(i), 0.72)], { c, w: 2, o: 0.7 * o }); if (last || (pick > 0.5 && i === 8)) g.rect(x - S / 2, y - S / 2, S - 2, S - 2, { c: 'yellow', fill: 0.4, w: 2, o }); T(g, String(i), x - 1, y, { size: Math.min(17, S * 0.42), bold: true, c: pick > 0.5 && i !== 8 ? 'soft' : 'ink', o }); });
      const w = x0 + m * S + 16; T(g, end || six ? `${Math.round(Math.min(count, loop))} of ${m * n} cells` : `${Math.min(15, k)} of 15 cells`, x0, 270, { align: 'left', size: 16, bold: true, c, o: at(1) }); if ((end || six) && loop < m * n) T(g, `shared factor ${gcd(m, n)}`, 384, 270, { align: 'right', c: 'red', o: end ? at(6) : at(5) }); T(g, '3 and 2\nmean 8', w, y0 + 60, { align: 'left', c: 'yellow', o: pick * (1 - at(4)) });
      g.tex('8 \\to (3, 2) \\qquad 4 \\to (4, 1)', [x0, 206], { align: 'left', size: 14, o: calc }); g.tex('(3 \\times 4,\\ 2 \\times 1) = (2, 2)', [x0, 230], { align: 'left', size: 14, c: 'yellow', o: during(calc, 0.4, 1) }); T(g, 'and 8 × 4 = 32,\nwhich is 2 mod 15', w, y0 + 60, { align: 'left', c: 'soft', o: during(calc, 0.6, 1) });
    },
  },
};
export default { ...first, ...partA, ...partB };
