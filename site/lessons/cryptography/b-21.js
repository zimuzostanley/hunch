// Chapter 21: the curve over a finite field, projective coordinates, double-and-add, key sizes, the unchecked point, Edwards curves.
import { L, T, add, box, clamp, during, live, md, mix, pts, px, range, step, times } from './b-lib.js';

const A = 3, B = 8, P13 = pts(A, B, 13), G = [1, 8], WALK = range(10, (k) => times(k, G, A, 13)); // order 9
const cell = (x, y) => [44 + x * 17.5, 254 - y * 17.5];
const plane = (g, o, p = 13, f = cell) => range(p, (i) => { g.line([f(i, 0), f(i, p - 1)], { c: 'faint', w: 1, o: o * 0.8 }); g.line([f(0, i), f(p - 1, i)], { c: 'faint', w: 1, o: o * 0.8 }); if (i % 2 === 0) { T(g, String(i), f(i, 0)[0], f(0, 0)[1] + 16, { size: 12, c: 'soft', o }); T(g, String(i), f(0, 0)[0] - 15, f(0, i)[1], { size: 12, c: 'soft', o }); } });

// The wrong curve: same a = 3 mod 13, another b, and a point of order 5 on it.
const WRONG = (() => { for (let b = 0; b < 13; b++) { if (b === B || md(4 * A ** 3 + 27 * b * b, 13) === 0) continue; for (const Q of pts(A, b, 13)) { let k = 1, R = Q; while (R && k < 20) { R = add(R, Q, A, 13); k++; } if (k === 5) return { b, Q, M: range(5, (i) => times(i, Q, A, 13)) }; } } return null; })();

const EDW = (d, t) => { const c = Math.cos(t), s = Math.sin(t), q = d * c * c * s * s; if (Math.abs(q) < 1e-9) return [s, c]; const u = (1 - Math.sqrt(Math.max(0, 1 - 4 * q))) / (2 * q), r = Math.sqrt(u); return [r * s, r * c]; }; // point in direction t from the top
const edd = (d, P, Q) => { const k = d * P[0] * Q[0] * P[1] * Q[1]; return [(P[0] * Q[1] + P[1] * Q[0]) / (1 + k), (P[1] * Q[1] - P[0] * Q[0]) / (1 - k)]; };

export default {
  '21.1': {
    title: 'The same curve, with remainders for coordinates',
    beats: [
      { say: 'Work mod 13, so a point is a square on a 13 by 13 board. The curve is $y^2 = x^3 + 3x + 8$.' },
      { say: 'Each $x$ gives one number to be a square. Half the time it is, and then there are two points, $y$ and $13 - y$.' },
      { say: 'Four columns score, so 8 points. With the point at infinity that makes 9, close to 13 + 1, as Hasse’s theorem promises.' },
      { say: 'Take $P = (1, 8)$. The tangent formula still works, with division mod 13. It lands on another point of the curve.' },
      { say: 'Keep adding $P$. The steps jump about the board: nothing in the picture tells you how many you have taken.', move: 4 },
      { say: '8P sits straight below P. The line through them is vertical, so one more step gives infinity: P has order 9.' },
      { say: 'Choose a number of steps. Finding the point is easy. Now hide the slider and find the number from the point.' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 1, max: 9, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0; plane(g, at(0)); T(g, 'x', 268, 270, { c: 'soft', o: at(0) }); T(g, 'y', 29, 24, { c: 'soft', o: at(0) });
      range(13, (x) => { const v2 = md(x ** 3 + A * x + B, 13), o = step(at(1), x, 13, 0.4), hit = P13.some((q) => q[0] === x); if (o > 0 && o < 1) g.line([cell(x, 0), cell(x, 12)], { c: hit ? 'blue' : 'soft', w: 2, o: 0.8 * (1 - o) }); if (hit) P13.filter((q) => q[0] === x).forEach((q) => g.dot(cell(...q), { c: 'blue', r: 5, o: during(o, 0.3, 1) })); });
      const n = end ? v.k : at(5) > 0 ? 8 + at(5) : at(4) > 0 ? 2 + 6 * at(4) : at(3) > 0 ? 1 + at(3) : 0, full = Math.floor(n + 1e-9); if (n) g.dot(cell(...G), { c: 'yellow', r: 7 });
      for (let k = 1; k < Math.min(9, Math.ceil(n)); k++) { const a = cell(...WALK[k]), b = WALK[k + 1] && cell(...WALK[k + 1]), f = clamp(n - k); if (b) { g.arrow(mix(a, b, 0.06), mix(a, b, 0.94), { c: 'yellow', w: 1.8, upto: f, o: k >= full - 1 ? 0.95 : 0.4 }); if (f > 0.95) g.dot(b, { c: 'yellow', r: 6 }); } }
      if (n > 8) g.line([cell(1, 5), [cell(1, 5)[0], 20]], { c: 'green', w: 3, upto: n - 8 });
      const show = Math.min(full, 9), here = show && show < 9 ? WALK[show] : null; if (here) g.dot(cell(...here), { c: 'green', r: 8 });
      L(g, `mod 13`, 284, 40, { c: 'soft', o: at(0) }); L(g, '8 points\n+ infinity\n= 9', 284, 86, { c: 'blue', o: during(at(2), 0.1, 0.6) * (end ? 0.6 : 1) }); g.line([[284, 118], [284 + 90 * during(at(2), 0.3, 1), 118]], { c: 'blue', w: 2, o: at(2) }); L(g, '7 to 21 allowed', 284, 132, { size: 12, c: 'soft', o: during(at(2), 0.5, 1) });
      if (show) { L(g, show < 9 ? `${show === 1 ? '' : show}P` : '9P', 284, 180, { size: 22, bold: true, c: 'green' }); L(g, here ? `(${here[0]}, ${here[1]})` : 'infinity', 284, 206, { size: 16, c: 'green' }); }
    },
  },
  '21.2': {
    title: 'Dividing once instead of every time',
    beats: [
      { say: 'Adding points needs a division for every slope. Mod a big prime, one division costs as much as dozens of multiplications.' },
      { say: 'So write $x$ as a fraction $X/Z$. In a picture of $X$ and $Z$, that is where a ray from the corner crosses the line $Z = 1$.' },
      { say: 'Every point on the ray stands for the same $x$. (2, 1), (4, 2) and (6, 3) are three names for 2.' },
      { say: 'Now a step of the computation can multiply the bottom instead of dividing the top. The pair wanders off the line.', move: 3.5 },
      { say: 'After hundreds of steps, slide down the last ray to $Z = 1$. That is the only division.' },
      { say: 'And $Z = 0$, a ray that never crosses the line, names the point at infinity like any other point. The usual formulas still check for it; 21.6 shows ones that need no check.' },
      { say: 'Move $Z$: the name changes, the point does not. Then change $x$.' },
    ],
    controls: [{ id: 'z', label: '$Z$', min: 0.4, max: 3, step: 0.1, value: 2 }, { id: 'x', label: '$X/Z$', min: 0.5, max: 2, step: 0.1, value: 1.5 }],
    draw(g, at, v) {
      px(g); const end = at(6) > 0, O = [50, 256], P = (x, z) => [O[0] + x * 56, O[1] - z * 62], ray = (s, o, c = 'yellow', w = 2) => { const t = Math.min(3.6, 6.05 / s); g.line([P(0, 0), P(s * t, t)], { c, w, o }); };
      const oa = during(at(1), 0, 0.4); T(g, 'every slope:', 200, 60, { size: 16, o: at(0) * (1 - oa) }); g.tex('m = \\frac{y_2 - y_1}{x_2 - x_1}', [200, 110], { size: 22, o: at(0) * (1 - oa) }); T(g, '256-bit curve: about 380 divisions', 200, 170, { c: 'red', size: 15, o: during(at(0), 0.5, 1) * (1 - oa) });
      g.arrow(P(0, 0), P(6, 0), { c: 'soft', w: 2, o: oa }); g.arrow(P(0, 0), P(0, 3.8), { c: 'soft', w: 2, o: oa }); T(g, 'X', 388, 272, { c: 'soft', o: oa }); T(g, 'Z', 34, 28, { c: 'soft', o: oa }); g.line([P(0, 1), P(6, 1)], { c: 'blue', w: 2.5, o: oa }); T(g, 'Z = 1', 366, 182, { c: 'blue', o: oa });
      live(g, at(6)); if (end) { ray(v.x, 1); g.dot(P(v.x, 1), { c: 'blue', r: 7 }); g.dot(P(v.x * v.z, v.z), { c: 'yellow', r: 7, o: v.x * v.z < 6.1 ? 1 : 0 }); L(g, `(X, Z) = (${(v.x * v.z).toFixed(2)}, ${v.z.toFixed(1)})`, 214, 26, { c: 'yellow', size: 14 }); L(g, `x = X/Z = ${v.x.toFixed(1)}`, 214, 48, { c: 'blue', size: 14 }); return; }
      const wander = at(3), S = [[2, 1], [2.4, 2], [3.3, 1.5], [3.9, 3], [2.86, 2.2]], last = S[4], gone = 1 - during(wander, 0, 0.3); ray(2, oa * (0.3 + 0.7 * gone)); g.dot(P(2, 1), { c: 'blue', r: 7, o: during(at(1), 0.5, 1) * gone }); T(g, 'x = 2', P(2, 1)[0] + 30, P(2, 1)[1] + 16, { c: 'blue', o: during(at(1), 0.6, 1) * gone });
      [[2, 1], [4, 2], [6, 3]].forEach(([x, z], i) => { const o = step(at(2), i, 3) * gone; g.dot(P(x, z), { c: 'yellow', r: 6, o }); if (i) T(g, `(${x}, ${z})`, P(x, z)[0] - 34, P(x, z)[1] - 10, { c: 'yellow', o }); });
      if (wander > 0) { const q = S.map((s) => P(...s)); g.line(q, { c: 'green', w: 2, upto: wander, o: 1 - 0.6 * at(4) }); S.forEach((s, i) => g.dot(P(...s), { c: 'green', r: 5, o: step(wander, i, 5, 0.2) * (i < 4 ? 1 - 0.5 * at(4) : 1) })); T(g, 'no division', 260, 26, { c: 'green', o: wander * (1 - at(4)) }); }
      if (at(4) > 0) { const s = last[0] / last[1]; ray(s, at(4) * (1 - 0.5 * at(5)), 'green'); const z = mix(last[1], 1, during(at(4), 0.3, 1)); g.dot(P(s * z, z), { c: 'blue', r: 8 }); T(g, 'one division', 260, 26, { c: 'blue', o: at(4) * (1 - at(5)) }); }
      g.line([P(0, 0), P(6 * at(5), 0)], { c: 'red', w: 5, o: at(5) }); T(g, 'Z = 0: never meets the blue line', 210, 278, { c: 'red', o: at(5) });
    },
  },
  '21.3': {
    title: 'Double and add, and what the rhythm gives away',
    beats: [
      { say: 'To reach 13P you could add P twelve times. For a 256-bit number that would never finish.' },
      { say: 'Write 13 in binary: 1101. Start with P at the first 1. For each further digit, double.' },
      { say: 'If the digit is 1, also add P. So: 1, then 3, then 6, then 13. Five steps instead of twelve.', move: 3.5 },
      { say: 'But an addition takes time and power. Record the rhythm of the device and you read the digits of the secret straight off.' },
      { say: 'The Montgomery ladder keeps two neighbours, $mP$ and $(m+1)P$. Each digit costs one addition and one doubling, always.' },
      { say: 'The digit only decides which of the two is doubled. The rhythm is the same for every secret of that length.' },
      { say: 'Choose the secret. Watch which of the two rhythms changes shape.' },
    ],
    controls: [{ id: 'k', label: 'secret', min: 16, max: 31, step: 1, value: 21 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, k = end ? v.k : 13, bits = k.toString(2).split('').map(Number), n = bits.length, X = (i) => 100 + i * (end ? 58 : 72), o1 = end ? 1 : at(1), o2 = end ? 1 : at(2), pre = bits.map((_, i) => parseInt(bits.slice(0, i + 1).join(''), 2));
      const slow = at(0) * (1 - during(at(1), 0, 0.4)); if (slow > 0 && !end) { range(13, (i) => { g.dot([40 + i * 26, 110], { c: 'blue', r: 6, o: slow * step(at(0), i, 13, 0.2) }); if (i) g.line([[40 + (i - 1) * 26 + 7, 110], [40 + i * 26 - 7, 110]], { c: 'soft', o: slow * step(at(0), i, 13, 0.2) }); }); T(g, '12 additions for 13P', 200, 150, { size: 16, o: slow }); }
      T(g, end ? `${k} = ${bits.join('')} in binary` : '13 = 1101 in binary', 200, 22, { size: 16, bold: true, o: o1 }); bits.forEach((b, i) => T(g, String(b), X(i), 48, { size: 20, bold: true, c: b ? 'yellow' : 'soft', o: o1 * (end ? 1 : step(at(1), i, n)) }));
      bits.forEach((b, i) => { const o = end ? 1 : i ? step(at(2), i - 1, n - 1) : during(at(1), 0.5, 1); T(g, `${pre[i] === 1 ? '' : pre[i]}P`, X(i), 76, { size: 16, c: 'green', o }); if (i) T(g, b ? 'double, add' : 'double', X(i) - (end ? 0 : 0), 97, { size: 12, c: 'soft', o: end ? 0 : o }); });
      const bar = (y, seq, o, t) => { let x = 82; seq.forEach((s, i) => { const w = s === 'D' ? 16 : 26, h = s === 'D' ? 20 : 34, q = t * seq.length > i ? o : 0; g.rect(x, y - h, w, h, { c: s === 'D' ? 'blue' : 'red', fill: 0.6, w: 0, o: q }); T(g, s, x + w / 2, y - h / 2, { size: 12, o: q, bold: true }); x += w + 3; }); };
      const o3 = end ? 1 : at(3), o4 = end ? 1 : at(4), seq = bits.slice(1).flatMap((b) => (b ? ['D', 'A'] : ['D'])), lad = bits.slice(1).flatMap(() => ['A', 'D']); L(g, 'double\nand add', 14, 142, { size: 12, c: 'soft', o: o3 }); g.line([[80, 160], [386, 160]], { c: 'faint', o: o3 }); bar(160, seq, o3, end ? 1 : at(3)); bits.slice(1).forEach((b, i) => { const w = bits.slice(1, i + 1).reduce((t, z) => t + (z ? 48 : 19), 0); T(g, String(b), 82 + w + (b ? 22 : 8), 172, { size: 13, c: 'yellow', o: during(o3, 0.6, 1) }); }); if (!end) T(g, 'the digits, in the open', 300, 142, { size: 12, c: 'red', o: during(o3, 0.7, 1) });
      L(g, 'ladder', 14, 218, { size: 12, c: 'soft', o: o4 }); g.line([[80, 236], [386, 236]], { c: 'faint', o: o4 }); bar(236, lad, o4, end ? 1 : at(4)); const o5 = end ? 1 : at(5); if (!end) T(g, 'pairs: (1, 2)  (3, 4)  (6, 7)  (13, 14)', 210, 262, { size: 13, c: 'green', o: o4 }); T(g, 'one A and one D for every digit, whatever it is', 210, end ? 266 : 284, { size: 13, c: 'soft', o: o5 });
    },
  },
  '21.4': {
    title: 'Why 256 bits can match 3072',
    beats: [
      { say: 'Along the bottom, the size of the key in bits. Upwards, the work to break it: 128 means $2^{128}$ steps.' },
      { say: 'Birthday-style attacks work in any group: about $\\sqrt{n}$ steps when the point’s order $n$ is prime. So 256 bits give 128, a straight line.' },
      { say: 'For a good curve nothing better is known, so the line is the truth. Double the key and you double the bits of security.' },
      { say: 'Mod a prime, numbers factor into small primes, and index calculus feeds on that. Its curve bends over.', move: 3.5 },
      { say: 'At the height 128, the curve needs 256 bits, and the numbers mod $p$ need 3072.' },
      { say: 'At 256 the gap is 512 against 15,360. The higher you aim, the worse the bargain.' },
      { say: 'Move the target and read both sizes off the picture.' },
    ],
    controls: [{ id: 's', label: 'security', min: 80, max: 256, step: 8, value: 112 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, X = (b) => 50 + (b / 16000) * 330, Y = (s) => 250 - (s / 280) * 215, N = [[0, 0], [512, 56], [1024, 80], [2048, 112], [3072, 128], [7680, 192], [15360, 256]], dl = (s) => { for (let i = 1; i < N.length; i++) if (s <= N[i][1]) return mix(N[i - 1][0], N[i][0], (s - N[i - 1][1]) / (N[i][1] - N[i - 1][1])); return 15360; };
      g.arrow([50, 250], [394, 250], { c: 'soft', w: 2, o: at(0) }); g.arrow([50, 250], [50, 18], { c: 'soft', w: 2, o: at(0) }); T(g, 'key size in bits', 300, 286, { c: 'soft', o: at(0) }); L(g, 'bits of security', 60, 18, { c: 'soft', o: at(0) }); [4000, 8000, 12000].forEach((b) => T(g, b.toLocaleString('en-GB'), X(b), 266, { size: 12, c: 'soft', o: at(0) })); [128, 256].forEach((s) => { T(g, String(s), 32, Y(s), { size: 12, c: 'soft', o: at(0) }); g.line([[50, Y(s)], [390, Y(s)]], { c: 'faint', dash: true, w: 1, o: at(0) }); });
      g.line([[X(0), Y(0)], [X(540), Y(270)]], { c: 'green', w: 3, upto: at(1) }); g.line([[X(0), Y(0)], [X(540), Y(270)]], { c: 'green', w: 6, o: at(2) * 0.5 * (1 - at(3)) }); L(g, 'elliptic curve', 72, 37, { c: 'green', o: during(at(1), 0.6, 1) });
      const o0 = end || at(4) > 0, c = range(80, (i) => [X(dl((i / 79) * 256)), Y((i / 79) * 256)]); g.line(c, { c: 'red', w: 3, upto: at(3) }); T(g, 'numbers mod p, or RSA', 290, 112, { c: 'red', o: during(at(3), 0.6, 1) * (o0 ? 0 : 1) });
      const s = end ? v.s : mix(128, 256, at(5)), o = end ? 1 : at(4), b1 = 2 * s, b2 = dl(s); g.line([[50, Y(s)], [X(b2), Y(s)]], { c: 'yellow', w: 2, upto: o, o }); g.dot([X(b1), Y(s)], { c: 'green', r: 6, o: during(o, 0.2, 0.5) }); g.dot([X(b2), Y(s)], { c: 'red', r: 6, o: during(o, 0.7, 1) }); g.line([[X(b2), Y(s)], [X(b2), 250]], { c: 'red', dash: true, o: during(o, 0.7, 1) });
      if (o > 0) { g.rect(218, 164, 164, 68, { c: 'back', fill: 1, w: 0, o }); g.rect(218, 102, 150, 20, { c: 'back', fill: 1, w: 0, o }); T(g, 'numbers mod p, or RSA', 290, 112, { c: 'red', o }); }
      T(g, `security ${Math.round(s)}`, 300, 176, { c: 'yellow', o }); T(g, `curve: ${Math.round(b1)} bits`, 300, 198, { c: 'green', o }); T(g, `mod p: ${end && ![80, 112, 128, 192, 256].includes(s) ? 'about ' : ''}${(end && ![80, 112, 128, 192, 256].includes(s) ? Math.round(b2 / 100) * 100 : Math.round(b2)).toLocaleString('en-GB')} bits`, 300, 220, { c: 'red', o: o * (at(5) > 0 && at(5) < 1 ? 0 : 1) });
    },
  },
  '21.5': {
    title: 'The point nobody checked',
    beats: [
      { say: 'A server multiplies whatever point you send by its secret $k$, and answers with the result. Its curve is $y^2 = x^3 + 3x + 8$ mod 13.' },
      { say: 'Look at the formula it uses for the slope. The curve’s $a$ is there. The $b$ is not.' },
      { say: `So send a point of a different curve, with the same $a$ and $b = ${WRONG.b}$. The arithmetic carries on without noticing.` },
      { say: 'The attacker chose this curve because it has a point $Q$ that returns to infinity after only 5 steps.' },
      { say: 'Whatever $k$ is, the answer is one of five places. Which one it is tells you $k$ mod 5.', move: 3 },
      { say: 'Repeat with points of order 7, 11, 13, and the remainders pin down $k$ by the Chinese remainder theorem.' },
      { say: 'Move the secret and watch the answer. The cure is one line: check that the point satisfies the equation first.' },
    ],
    controls: [{ id: 'k', label: 'secret $k$', min: 1, max: 40, step: 1, value: 23 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, k = end ? v.k : 17, cx = 292, cy = 150, R = 78, pos = (i) => [cx + R * Math.sin((2 * Math.PI * i) / 5), cy - R * Math.cos((2 * Math.PI * i) / 5)];
      box(g, `server\nsecret k = ${end ? k : '?'}`, 84, 54, 128, 48, { c: 'blue', o: at(0) }); T(g, 'curve with b = 8', 84, 92, { size: 13, c: 'blue', o: at(0) });
      const f = at(1); g.tex('\\frac{y_2 - y_1}{x_2 - x_1} \\qquad \\frac{3x^2 + a}{2y}', [100, 134], { size: 16, o: f }); T(g, 'no b in sight', 100, 170, { c: 'yellow', o: during(f, 0.5, 1) });
      T(g, `another curve: b = ${WRONG.b}`, cx, 18, { c: 'red', o: at(2) }); T(g, `Q = (${WRONG.Q.join(', ')})`, cx, cy + 6, { size: 15, c: 'red', o: at(2) }); range(5, (i) => { const o = end ? 1 : at(3) > 0 ? Math.max(step(at(3), i, 5), i === 1 ? 1 : 0) : i === 1 ? at(2) : 0, p = pos(i); g.dot(p, { c: 'red', r: 7, o }); if (o > 0) { const z = 1 + 20 / R; T(g, i ? `${i === 1 ? '' : i}Q` : 'infinity', cx + (p[0] - cx) * z, cy + (p[1] - cy) * z, { size: 12, c: 'red', o }); } if (at(3) > 0) { const a = pos(i), b = pos(i + 1); g.arrow(mix(a, b, 0.14), mix(a, b, 0.86), { c: 'soft', w: 1.6, upto: end ? 1 : step(at(3), i, 5) }); } });
      g.arrow([220, 54], [154, 54], { c: 'red', w: 2, upto: during(at(2), 0.2, 0.8) * (at(2) > 0 ? 1 : 0), o: end ? 0 : at(2) * (1 - at(3)) });
      const run = end ? k : k * at(4); if (at(4) > 0 || end) { const j = Math.floor(run), w = run - j, p = mix(pos(j % 5), pos((j + 1) % 5), w); g.dot(p, { c: 'green', r: 10, ring: true, w: 3 }); T(g, `kQ = ${k % 5 ? `${k % 5 === 1 ? '' : k % 5}Q` : 'infinity'}`, 84, 214, { c: 'green', size: 16, bold: true, o: end ? 1 : during(at(4), 0.8, 1) }); T(g, `so k = ${k % 5} mod 5`, 84, 238, { c: 'green', size: 16, o: end ? 1 : during(at(4), 0.8, 1) }); }
      T(g, '5 × 7 × 11 × 13 = 5005: any k below that is found', 200, 278, { size: 13, c: 'yellow', o: end ? 0 : at(5) }); if (end) T(g, `${k} = ${Math.floor(k / 5)} × 5 + ${k % 5}`, 200, 278, { c: 'soft' });
    },
  },
  '21.6': {
    title: 'A curve with no special cases',
    beats: [
      { say: 'On a circle, give each point its angle from the top. Adding two points can mean adding their angles.' },
      { say: 'In coordinates: $x_3 = x_1y_2 + y_1x_2$ and $y_3 = y_1y_2 - x_1x_2$. The top point (0, 1) changes nothing: it is the zero.' },
      { say: 'Now bend the circle: $x^2 + y^2 = 1 + dx^2y^2$, with $d$ negative. The same idea works, with two denominators added.', move: 3 },
      { say: 'Doubling needs no tangent. Set both points equal and use the same formula.' },
      { say: 'Opposite points give (0, 1), an ordinary point on the picture. No infinity, no vertical line, no exception.' },
      { say: 'Mod $p$, if $d$ is not a square, the denominators are never 0. One formula covers every pair, so there is no branch to time.' },
      { say: 'Drag the two points anywhere, on top of each other or opposite. Then set $d$ to 0 to get the circle back.' },
    ],
    controls: [{ id: 'd', label: '$d$', min: -30, max: 0, step: 1, value: -12 }], state: { p: [0.5, 0.8], q: [0.8, 0.3] }, view: [-1.75, 1.75, -1.32, 1.32],
    drag: [{ at: (v) => EDW(v.d, Math.atan2(...v.p)), set: (v, p) => { v.p = p[0] || p[1] ? p : [0, 1]; } }, { at: (v) => EDW(v.d, Math.atan2(...v.q)), set: (v, p) => { v.q = p[0] || p[1] ? p : [0, 1]; } }],
    draw(g, at, v) {
      live(g, at(6)); const end = at(6) > 0, d = end ? v.d : -12 * at(2), curve = range(121, (i) => EDW(d, (2 * Math.PI * i) / 120)); g.line(curve, { c: 'blue', w: 3, upto: at(0) }); g.line([[-1.15, 0], [1.15, 0]], { c: 'faint', o: at(0) }); g.line([[0, -1.15], [0, 1.15]], { c: 'faint', o: at(0) });
      const t1 = end ? Math.atan2(...v.p) : mix(mix(0.5, 0.9, at(3)), -0.7, at(4)), t2 = end ? Math.atan2(...v.q) : mix(mix(1.3, 0.9, at(3)), 0.7, at(4)), P = EDW(d, t1), Q = EDW(d, t2), S = edd(d, P, Q), o = end ? 1 : during(at(0), 0.4, 1), twin = Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 0.12;
      g.dot([0, 1], { c: 'ink', r: 5, o: end ? 1 : at(1) }); g.text('zero (0, 1)', [0, 1], { dy: -14, size: 13, o: end ? 1 : at(1) }); const lab = (s, p, c) => { const z = Math.hypot(...p) || 1; g.text(s, p, { c, size: 14, bold: true, o, dx: ((s.length > 1 ? 32 : 19) * p[0]) / z, dy: (-19 * p[1]) / z }); }; g.line([[0, 0], P], { c: 'pink', w: 1.5, o: o * 0.6 }); g.line([[0, 0], Q], { c: 'pink', w: 1.5, o: o * 0.6 }); g.dot(P, { c: 'pink', r: 7, o }); g.dot(Q, { c: 'pink', r: 7, o }); if (!end || Math.hypot(P[0], P[1] - 1) > 0.3) lab(twin ? 'P = Q' : 'P', P, 'pink'); if (!twin && Math.hypot(Q[0], Q[1] - 1) > 0.3) lab('Q', Q, 'pink');
      const os = end ? 1 : during(at(0), 0.8, 1); g.line([[0, 0], S], { c: 'green', w: 2, o: os }); g.dot(S, { c: 'green', r: 8, o: os }); g.text('green: P + Q', [-1.7, -1.22], { align: 'left', c: 'green', size: 13, o: os });
      g.text(`d = ${String(Math.round(d)).replace('-', '−')}`, [1.7, 1.2], { align: 'right', c: 'blue', o: end ? 1 : at(2) }); if (!end) { g.tex('\\pm d\\,x_1x_2y_1y_2 \\ne 1', [1.12, -1.16], { size: 14, c: 'yellow', o: at(5) }); g.line([[0.62, -1.28], [0.62 + at(5), -1.28]], { c: 'yellow', w: 1.5, o: at(5) }); }
    },
  },
};
