// Fourth pass, part three: short lessons on ideas the book mentions in passing.
import { during, hud, mix, n2, ray, slider } from './lib.js';
import { sheet } from './kit3.js';
import { eig } from './m.js';


const by2 = (k, p) => p.map((x) => k * x), last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const P = [0, 400, 300, 0], list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (v) => v.reduce((a, b) => a + b, 0);
/** Powers of ten of the singular values. The tiny ones come from the inverse, whose entries are known whole numbers: there they are the large ones. */
const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const HILBERT = list(14, (k) => { const n = k + 1, size = (A) => eig(A).map((e) => Math.abs(e.l)).sort((a, b) => b - a), big = size(list(n, (i) => list(n, (j) => 1 / (i + j + 1)))), inv = list(n, (i) => list(n, (j) => (-1) ** (i + j) * (i + j + 1) * choose(n + i, n - j - 1) * choose(n + j, n - i - 1) * choose(i + j, i) ** 2)), top = Math.max(...inv.flat().map(Math.abs)), tiny = size(inv.map((w) => w.map((x) => x / top))).map((x) => 1 / (x * top)).reverse(); return big.map((x, i) => Math.log10(x > 1e-6 ? x : tiny[i])); });
const DOCS = [['bread', 20, 1.6], ['cake', 38, 0.9], ['soup', 75, 1.2], ['tyres', 130, 2.3], ['engines', 158, 1.1]];
const WEB = (() => { const n = 10, L = list(n, (i) => [(3 * i + 1) % n, (7 * i + 4) % n].filter((j) => j !== i)); return L.map((out) => list(n, (j) => (out.includes(j) ? 1 / out.length : 0))); })();
const RANKS = (a) => { const n = 10; let p = new Array(n).fill(1 / n); for (let t = 0; t < 80; t++) p = p.map((_, j) => a * sum(p.map((x, i) => x * WEB[i][j])) + (1 - a) / n); return p; };

export default {
  4.3: {
    title: 'One product asks every document', view: P, stretch: true,
    beats: [
      { say: 'A search engine turns each text into an arrow. Texts about similar things point in similar directions. Here are five, drawn in two dimensions.', move: 4 },
      { say: 'Your question becomes an arrow too. Which text fits it best? The one with the smallest angle, so the largest cosine.', move: 4 },
      { say: 'Shrink all arrows to length 1 beforehand. Then a cosine is just a dot product, and a long text has no advantage.', move: 4 },
      { say: 'Stack the texts as the rows of a matrix $D$. One product $D\\vec q$ gives all the scores at once, a number for each text.', move: 4 },
      { say: 'Sort the scores and show the top few. No word has to match: only the direction counts.', move: 4 },
      { say: 'Turn the question. Which text comes first?' },
    ],
    controls: [slider('q', 'question', 0, 180, 5, 105)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), t = k === 5 ? mix(48, v.q, end) : 48, one = at(2), O = [104, 190], S = 64, tip = (a, r) => { const u = ray(a, r * S); return [O[0] + u[0] * 0.82, O[1] - u[1]]; }; hud(g); const sc = DOCS.map(([, a]) => Math.cos(((a - t) * Math.PI) / 180)), best = sc.indexOf(Math.max(...sc));
      g.line(list(37, (i) => tip(5 * i, 1)), { c: 'faint', w: 1.5, o: one }); DOCS.forEach(([name, a, r], i) => { const R = mix(Math.min(r, 1.9), 1, one), c = k >= 4 && i === best ? 'green' : 'blue'; g.arrow(O, tip(a, R), { c, upto: k === 0 ? during(at(0), i / 8, i / 8 + 0.4) : 1 }); const p = tip(a, R + 0.17); g.text(name, [p[0] + (a < 60 ? 12 : a > 140 ? -16 : a > 120 ? -8 : 0), p[1]], { size: 13, c, o: k === 0 ? during(at(0), i / 8 + 0.2, i / 8 + 0.5) : 1 }); });
      const Q = tip(t, 1); g.arrow(O, tip(t, mix(1.25, 1, one)), { c: 'yellow', w: 4, upto: at(1) }); g.tex('\\vec q', t > 155 ? [Q[0] + 6, Q[1] + 24] : tip(t, t < 45 ? 2 : 1.6), { c: 'yellow', o: during(at(1), 0.6, 1) });
      const o = at(3); if (o > 0) { const x0 = 312; g.line([[x0, 50], [x0, 196]], { c: 'soft', w: 1.5, o }); g.tex('D\\vec q', [x0, 30], { c: 'yellow', o }); DOCS.forEach(([name], i) => { const y = 66 + 28 * i, w = 48 * sc[i] * o, c = k >= 4 && i === best ? 'green' : 'blue'; g.rect(Math.min(x0, x0 + w), y - 8, Math.abs(w), 16, { c, w: 0, fill: 0.8 }); g.text(n2(sc[i]).replace('-', '−'), [x0 + (w < 0 ? 8 : w + 6), y], { size: 13, align: 'left', c, o }); g.text(name, [252, y], { size: 13, align: 'right', c, o: k === 3 || k > 3 ? o : 0 }); }); }
      if (k >= 4) g.text(`best: ${DOCS[best][0]}`, [312, 226], { size: 16, c: 'green', o: at(4) });
    },
  },
  13.3: {
    title: 'Why the +C is there', view: [-3.2, 3.2, -2.4, 2.4],
    beats: [
      { say: 'Which functions have the slope $x$ everywhere? Here is one: $\\frac12x^2$.', move: 4 },
      { say: 'Push it up or down. At every place the slope stays the same, so every $\\frac12x^2 + C$ is an answer too.', move: 5 },
      { say: 'Taking the slope is a linear machine $D$: slopes of sums add up. And $D$ sends every constant to 0. The constants are its nullspace.', move: 4 },
      { say: 'So this is an old friend. All solutions of $Df = x$: one solution, plus everything in the nullspace. Exactly as for $A\\vec x = \\vec b$.', move: 4 },
      { say: 'Ask for the second slope to be 1, and more gets lost: $D^2$ kills constants and straight lines. Now $\\frac12x^2 + a + bx$ solves it, with two free numbers.', move: 5 },
      { say: 'That is why the motion of a ball needs two facts, where it starts and how fast. Set both.' },
    ],
    controls: [slider('a', '$a$', -2, 1.5, 0.1, -1.2), slider('b', '$b$', -1.5, 1.5, 0.1, 0.8)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), c = k === 1 ? 1.4 * Math.sin(2 * Math.PI * at(1)) : 0, a = k === 5 ? v.a * end : k === 4 ? -0.9 * at(4) : 0, b = k === 5 ? mix(0.8, v.b, end) : k === 4 ? 0.8 * at(4) : 0, f = (x) => x * x / 2; g.axes({ step: 0, o: 0.5 });
      if (k >= 1 && k < 4) for (const s of [-2, -1.33, -0.67, 0.67, 1.33]) g.plot((x) => f(x) + s, -2.9, 2.9, { c: 'blue', w: 1.6, o: 0.55 * at(1) }); if (k >= 4) for (const m of [-1.4, -0.7, 0.7, 1.4]) g.plot((x) => f(x) + m * x - 0.6, -2.9, 2.9, { c: 'blue', w: 1.4, o: 0.35 * at(4) });
      g.plot((x) => f(x) + c + a + b * x, -2.9, 2.9, { c: 'yellow', w: 3.5, upto: at(0) }); if (k < 2) for (const x of [-1.2, 1.2]) { const y = f(x) + c; g.line([[x - 0.5, y - 0.5 * x], [x + 0.5, y + 0.5 * x]], { c: 'pink', w: 3, o: during(at(0), 0.7, 1) }); g.dot([x, y], { c: 'pink', r: 4, o: during(at(0), 0.7, 1) }); }
      if (k === 2) { for (const s of [-1.33, 0.67, 1.33]) g.line([[-2.9, s], [2.9, s]], { c: 'green', w: 3, upto: at(2) }); g.text('constants: slope 0', [0, -1.65], { size: 15, c: 'green', o: at(2) }); } hud(g); if (k === 3) { g.rect(76, 238, 248, 50, { c: 'back', w: 0, fill: 0.9, o: at(3) }); g.tex('f = \\underbrace{\\tfrac12x^2}_{\\text{one solution}} + \\underbrace{C}_{\\text{nullspace}}', [200, 263], { size: 16, c: 'yellow', o: at(3) }); } if (k >= 4) { g.rect(110, 262, 180, 28, { c: 'back', w: 0, fill: 0.9, o: at(4) }); g.tex(`\\tfrac12x^2 ${a < 0 ? '-' : '+'} ${n2(Math.abs(a))} ${b < 0 ? '-' : '+'} ${n2(Math.abs(b))}x`, [200, 276], { size: 16, c: 'yellow', o: at(4) }); }
    },
  },
  '33.12': {
    title: 'Zero, or only nearly zero?', view: P, stretch: true,
    beats: [
      { say: 'Ask a computer whether $0.1 + 0.2 = 0.3$. It says no. Each of the three was rounded in its own way, and the last digits differ.', move: 4 },
      { say: 'So never test computed numbers for equality. Ask whether they are close, compared with their own size: $|x - y| \\le \\varepsilon|x|$ with a small $\\varepsilon$ of your choice.', move: 4 },
      { say: 'The same trouble with rank. This table has rank 2 on paper. After rounding, its third singular value is not 0, only tiny.', move: 4 },
      { say: 'So count the singular values that stand clearly above the rounding noise. That count is the numerical rank. A usual limit: the size of the matrix times $10^{-16}$ times $\\sigma_1$.', move: 5 },
      { say: 'A famous trap: the Hilbert matrix with entries $\\frac{1}{i + j - 1}$. Harmless numbers and invertible at every size, but its singular values dive.', move: 5 },
      { say: 'Set its size. From 11 or 12 on the smallest one sinks into the noise. The computer can no longer tell it from a singular matrix.' },
    ],
    controls: [slider('n', 'size', 2, 14, 1, 12)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5); hud(g);
      if (k < 2) { const o = at(0); g.text('0.1 + 0.2 =', [86, 80], { size: 20, mono: true, align: 'left', o }); g.text('0.30000000000000004', [86, 112], { size: 20, mono: true, align: 'left', c: 'yellow', o: during(at(0), 0.3, 0.6) }); g.text('0.3 is stored as', [86, 162], { size: 15, align: 'left', c: 'soft', o: during(at(0), 0.5, 0.8) }); g.text('0.29999999999999999', [86, 192], { size: 20, mono: true, align: 'left', c: 'blue', o: during(at(0), 0.6, 1) }); if (k === 1) g.tex('|x - y| \\approx 5.6 \\cdot 10^{-17} \\;\\le\\; 10^{-12}|x|', [200, 255], { size: 17, c: 'green', o: at(1) }); return; }
      const hil = k >= 4, n = k === 5 ? Math.max(2, Math.round(mix(6, v.n, end))) : 6, s = hil ? HILBERT[n - 1] : [0.9, 0.4, -15.6], X = (i) => (hil ? 60 + (320 / 14) * i : 90 + 90 * i), Y = (l) => 40 + ((1 - l) * 210) / 18, w = hil ? 16 : 34, lim = Math.log10(hil ? n : 3) - 15.65 + s[0], o = k === 2 ? at(2) : 1;
      for (const e of [0, -5, -10, -15]) { g.line([[46, Y(e)], [388, Y(e)]], { c: 'faint', w: 1, o }); g.tex(`10^{${e}}`, [24, Y(e)], { size: 12, c: 'soft', o }); } s.forEach((l, i) => { const up = k === 4 ? during(at(4), i / 9, i / 9 + 0.35) : o, y = Y(Math.max(-16.8, l)), good = l > lim; g.rect(X(i), y, w, (Y(-17) - y) * up, { c: k >= 3 ? (good ? 'green' : 'red') : 'blue', w: 0, fill: 0.8, o: up }); });
      g.line([[46, Y(lim)], [388, Y(lim)]], { c: 'red', w: 2, dash: true, o: k === 2 ? 0 : at(3) }); g.text('singular values', [330, 26], { size: 13, c: 'soft', o }); const r = s.filter((l) => l > lim).length; if (k >= 3) g.text(`numerical rank ${r}${hil ? ` of ${n}` : ''}`, [200, 278], { size: 16, c: r < n && hil ? 'red' : 'green', o: at(3) }); if (k === 2) g.text('rank 2 on paper', [200, 278], { size: 15, c: 'soft', o });
    },
  },
  35.7: {
    title: 'A full matrix you never write down', view: P, stretch: true,
    beats: [
      { say: 'Ten pages. Most fields of the link table are empty, since a page links only to a few others. That is why it can be stored at all.', move: 4 },
      { say: 'The jump to a random page adds a little to every field. Now nothing is empty. For a billion pages that would be a billion times a billion numbers.', move: 4 },
      { say: 'But what is added is the same number everywhere: a matrix of rank 1. And $\\vec\\pi$ adds up to 1. So its share is the same $\\frac{1 - \\alpha}{n}$ for every page.', move: 4 },
      { say: 'So one step is $\\vec\\pi \\to \\alpha\\vec\\pi P + \\frac{1 - \\alpha}{n}$ in each entry: pass the weight along the links, then add one small number to all.', move: 5 },
      { say: 'The work grows with the number of links, not with the square of the pages. Sparse plus low rank stays cheap, a trick you meet again and again.', move: 4 },
      { say: 'Set how often the reader follows a link. At 0 only the jumps are left, and all pages are equal.' },
    ],
    controls: [slider('a', '$\\alpha$', 0, 0.95, 0.05, 0.5)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), a = k === 5 ? mix(0.85, v.a, end) : 0.85, n = 10, u = 17, full = k === 0 ? 0 : k === 1 ? at(1) : k === 2 ? 1 : k === 3 ? 1 - at(3) : k === 4 ? 0 : 0; hud(g);
      WEB.forEach((row, i) => row.forEach((x, j) => { g.rect(20 + j * u, 40 + i * u, u - 2, u - 2, { c: x ? 'blue' : 'soft', w: 0, fill: x ? 0.85 : 0.08, o: k === 0 ? during(at(0), (i + j) / 30, (i + j) / 30 + 0.3) : 1 }); if (full > 0) g.rect(20 + j * u, 40 + i * u, u - 2, u - 2, { c: 'pink', w: 0, fill: 0.35, o: full }); }));
      if (k === 2) { const o = at(2); g.rect(226, 40, 13, n * u - 2, { c: 'pink', w: 0, fill: 0.7, o }); g.rect(246, 40, n * 13, 13, { c: 'pink', w: 0, fill: 0.7, o }); g.text('one column times one row', [300, 230], { size: 13, c: 'pink', o }); }
      if (k >= 3) { const p = RANKS(a), q = p.map((x) => x - (1 - a) / n), X = (j) => 222 + 17 * j, s = 420, w = k === 3 ? during(at(3), 0, 0.5) : 1, z = k === 3 ? during(at(3), 0.5, 1) : 1; p.forEach((_, j) => { const A = ((1 - a) / n) * s * z, B = q[j] * s * w; g.rect(X(j), 206 - B, 13, B, { c: 'blue', w: 0, fill: 0.85 }); g.rect(X(j), 206, 13, A, { c: 'pink', w: 0, fill: 0.85 }); }); g.line([[218, 206], [392, 206]], { c: 'soft', w: 1.5 }); g.text('along the links', [305, 60], { size: 13, c: 'blue' }); g.text('the same for all', [305, 262], { size: 13, c: 'pink' }); }
      if (k === 4) g.text(`${sum(WEB.map((r) => r.filter(Boolean).length))} links, not 100 fields`, [105, 236], { size: 14, c: 'green', o: at(4) }); if (k === 1) g.text('no field is empty', [105, 236], { size: 14, c: 'pink', o: at(1) });
    },
  },
  35.8: {
    title: 'Powers count the walks', view: P, stretch: true,
    beats: [
      { say: 'Four points and five links. Write a table $A$ with a 1 where two points are linked and a 0 where they aren’t. This is the adjacency matrix.', move: 4 },
      { say: 'A link goes both ways, so the table is symmetric. And row 2 adds up to 3, the number of links at point 2: its degree.', move: 4 },
      { say: 'Now square it. Entry 1, 3 of $A^2$ is row 1 times column 3. For every point $m$ it asks: is there a link from 1 to $m$, and one from $m$ to 3?', move: 4 },
      { say: 'Two points say yes, 2 and 4. So there are two walks of two steps from 1 to 3, and the product has counted them.', move: 5 },
      { say: 'Each further $A$ adds one more step. So $A^k$ counts the walks of $k$ steps, for all pairs of points at once.', move: 4 },
      { say: 'Three steps that lead back home go round a triangle. Each one is counted 6 times: 3 places to start, 2 directions. Here the diagonal adds up to 12: two triangles.', move: 5 },
      { say: 'If links run one way only, like links on the web, $A$ loses its symmetry, but powers count walks just the same.', move: 4 },
      { say: 'Choose the start and the number of steps. The points show how many walks end there.' },
    ],
    controls: [slider('k', 'steps', 1, 5, 1, 3), slider('s', 'start', 1, 4, 1, 1)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7), Q = [[50, 60], [160, 60], [160, 170], [50, 170]], one = k === 6, A = one ? [[0, 1, 0, 0], [0, 0, 1, 1], [0, 0, 0, 1], [1, 0, 0, 0]] : [[0, 1, 0, 1], [1, 0, 1, 1], [0, 1, 0, 1], [1, 1, 1, 0]], pow = (n) => { let M = A; for (let i = 1; i < n; i++) M = M.map((r) => r.map((_, j) => sum(r.map((x, m) => x * A[m][j])))); return M; }, n = k === 7 ? v.k : k === 5 ? 3 : k === 4 ? 1 + Math.min(2, Math.floor(at(4) * 2.99)) : k === 2 || k === 3 ? 2 : 1, M = pow(n), walk = (i, m, j, c, t) => { g.arrow(Q[i], mix(Q[i], Q[m], 0.8), { c, w: 5, upto: Math.min(1, 2 * t), o: t > 0 ? 1 : 0 }); g.arrow(Q[m], mix(Q[m], Q[j], 0.8), { c, w: 5, upto: Math.max(0, 2 * t - 1), o: t > 0.5 ? 1 : 0 }); };
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (A[i][j] && (one || i < j)) { const o = k === 0 ? during(at(0), 0, 0.4) : 1; if (one) g.arrow(Q[i], mix(Q[i], Q[j], 0.84), { c: 'blue', w: 3, upto: at(6) }); else g.line([Q[i], Q[j]], { c: 'soft', w: k === 1 && (i === 1 || j === 1) ? 2.5 + 2.5 * at(1) : 2.5, o }); }
      if (k === 3) { walk(0, 1, 2, 'green', during(at(3), 0, 0.5)); walk(0, 3, 2, 'yellow', during(at(3), 0.5, 1)); } if (k === 5) { g.poly([Q[0], Q[1], Q[3]], { c: 'green', fill: 0.35, o: during(at(5), 0, 0.4) }); g.poly([Q[1], Q[2], Q[3]], { c: 'pink', fill: 0.35, o: during(at(5), 0.4, 0.8) }); }
      Q.forEach((q, i) => { const st = k === 7 && i === v.s - 1; g.dot(q, { c: st ? 'yellow' : 'soft', r: 14 }); g.text(String(i + 1), q, { size: 14, c: 'back' }); if (k === 7) g.text(String(M[v.s - 1][i]), [q[0] + (i === 0 || i === 3 ? -26 : 26), q[1]], { size: 18, c: 'green', o: end }); });
      const x0 = 232, y0 = 64; sheet(g, M, x0, y0, { w: 34, t: 28, size: 15, o: k === 0 ? during(at(0), 0.4, 1) : 1, each: (i, j) => { const hit = k === 1 ? i === 1 : k === 3 || k === 2 ? i === 0 && j === 2 : k === 5 ? i === j : k === 7 ? i === v.s - 1 : false; return { fill: hit ? (k === 7 ? 'green' : 'yellow') : k === 1 && i !== j && A[i][j] ? 'blue' : undefined, deep: k === 7 ? 0.3 * end : undefined, c: M[i][j] ? 'ink' : 'soft' }; } });
      hud(g); g.tex(n === 1 ? 'A' : 'A^{' + n + '}', [x0 + 68, 40], { size: 18, c: 'blue', o: k === 0 ? at(0) : 1 }); const foot = ['', 'row 2: 1 + 0 + 1 + 1 = 3', '', 'two walks from 1 to 3', '', '2 + 4 + 2 + 4 = 12', 'one way only: not symmetric', ''][k]; if (foot) g.text(foot, [300, 206], { size: 14, c: 'yellow', o: at(k) }); if (k === 2) g.tex('0 \\cdot 0 + 1 \\cdot 1 + 0 \\cdot 0 + 1 \\cdot 1 = 2', [282, 206], { size: 14, c: 'yellow', o: at(2) }); if (k === 7) g.text('walks of ' + v.k + (v.k === 1 ? ' step' : ' steps') + ' from point ' + v.s, [200, 250], { size: 15, c: 'green', o: end });
    },
  },
  39.6: {
    title: 'What you may do with a sum', view: P, stretch: true,
    beats: [
      { say: 'The sign $\\sum_{k=1}^{4} a_k$ is a loop: let $k$ run from 1 to 4 and add up. Drawn as strips, one after the other.', move: 4 },
      { say: 'Make every strip twice as long, and the whole is twice as long. So a constant may come out: $\\sum c\\,a_k = c\\sum a_k$.', move: 4 },
      { say: 'Put a strip $b_k$ behind each $a_k$. You can sort them, all $a$ first and then all $b$. So $\\sum (a_k + b_k) = \\sum a_k + \\sum b_k$. A sum is linear.', move: 5 },
      { say: 'Products do not split. $\\left(\\sum a_i\\right)\\left(\\sum b_j\\right)$ is the whole table of products. $\\sum a_kb_k$ is only its diagonal.', move: 4 },
      { say: 'Two signs, one inside the other, add up a whole table. Add the rows first, or the columns first: the same numbers, the same total.', move: 5 },
      { say: 'So two sums may change places. That is the whole proof of $(AB)C = A(BC)$, and of $\\operatorname{tr}(AB) = \\operatorname{tr}(BA)$: the same products, added in another order.', move: 4 },
      { say: 'Change the number in the middle. Which totals move, and by how much?' },
    ],
    controls: [slider('m', 'middle number', -5, 9, 1, 8)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), a = [1.2, 0.6, 1.5, 0.9], b = [0.5, 0.8, 0.3, 0.7], u = 32; hud(g);
      if (k < 3) {
        const f = k === 1 ? 1 + at(1) : 1; let x = 24; a.forEach((w, i) => { const o = k === 0 ? during(at(0), i / 5, i / 5 + 0.25) : 1; let X = x, W = w * u * f; if (k === 2) { const seq = 24 + u * (sum(a.slice(0, i)) + sum(b.slice(0, i))), sorted = 24 + u * sum(a.slice(0, i)), s = during(at(2), 0.45, 1); X = mix(seq, sorted, s); W = w * u; const bx = mix(seq + w * u, 24 + u * (sum(a) + sum(b.slice(0, i))), s); g.rect(bx, 110, b[i] * u - 2, 40, { c: 'pink', w: 0, fill: 0.8, o: during(at(2), 0, 0.3) }); } g.rect(X, 110, W - 2, 40, { c: 'blue', w: 0, fill: 0.8, o }); if (k < 2) g.tex('a_' + (i + 1), [X + W / 2, 92], { size: 14, c: 'blue', o }); x += w * u * f; });
        if (k === 1) { let y = 24; a.forEach((w) => { g.rect(y, 180, w * u - 2, 24, { c: 'soft', w: 0, fill: 0.5 }); y += w * u; }); g.text('before', [y + 34, 192], { size: 13, c: 'soft' }); }
        g.tex(['\\sum_{k=1}^{4} a_k', '\\sum 2a_k = 2\\sum a_k', '\\sum (a_k + b_k) = \\sum a_k + \\sum b_k'][k], [200, 48], { size: 17, c: 'yellow', o: at(k) }); return;
      }
      if (k === 3) { const p = [2, 1, 3], q = [1, 4, 2], T = p.map((x) => q.map((y) => x * y)), o = at(3), d = during(at(3), 0.5, 1); sheet(g, T, 130, 100, { w: 44, t: 38, size: 17, o, each: (i, j) => ({ fill: i === j && d > 0 ? 'yellow' : 'blue', deep: i === j ? 0.2 + 0.25 * d : 0.2 }) }); p.forEach((x, i) => g.text(String(x), [104, 119 + 38 * i], { size: 17, c: 'green' })); q.forEach((y, j) => g.text(String(y), [152 + 44 * j, 78], { size: 17, c: 'pink' })); g.tex('6 \\cdot 7 = 42', [330, 130], { size: 16, c: 'blue', o }); g.text('the whole table', [330, 152], { size: 13, c: 'blue', o }); g.tex('2 + 4 + 6 = 12', [330, 190], { size: 16, c: 'yellow', o: d }); g.text('only the diagonal', [330, 212], { size: 13, c: 'yellow', o: d }); return; }
      const mid = k === 6 ? Math.round(mix(5, v.m, end)) : 5, T = [[2, 0, 3], [1, mid, 4], [6, 2, 1]], R = T.map((r) => sum(r)), C = [0, 1, 2].map((j) => sum(T.map((r) => r[j]))), all = sum(R), r = k === 4 ? during(at(4), 0, 0.45) : 1, c = k === 4 ? during(at(4), 0.5, 1) : 1, w = 44, t = 38; sheet(g, T, 96, 50, { w, t, size: 17, each: (i, j) => ({ fill: k === 6 && i === 1 && j === 1 ? 'yellow' : 'blue', deep: 0.2 }) });
      R.forEach((x, i) => { g.arrow([236, 69 + t * i], [262, 69 + t * i], { c: 'green', w: 2.5, upto: r, o: r > 0 ? 1 : 0 }); g.text(String(x).replace('-', '−'), [282, 69 + t * i], { size: 17, c: 'green', o: r }); }); C.forEach((x, j) => { g.arrow([118 + w * j, 172], [118 + w * j, 194], { c: 'pink', w: 2.5, upto: c, o: c > 0 ? 1 : 0 }); g.text(String(x).replace('-', '−'), [118 + w * j, 210], { size: 17, c: 'pink', o: c }); }); g.text(String(all).replace('-', '−'), [282, 210], { size: 21, c: 'yellow', o: Math.max(r, c) }); if (k === 4) g.tex('\\sum_i\\sum_j c_{ij} = \\sum_j\\sum_i c_{ij}', [200, 262], { size: 16, c: 'yellow', o: at(4) }); if (k === 5) g.tex('\\sum_i\\sum_j a_{ij}b_{ji} = \\sum_j\\sum_i b_{ji}a_{ij}', [200, 262], { size: 16, c: 'yellow', o: at(5) });
    },
  },
  39.7: {
    title: 'Why multiplying by a complex number turns', view: [-2.7, 2.7, -1.25, 2.8],
    beats: [
      { say: 'Let $i$ stand for a quarter turn. It takes 1 to $i$, and once more to $-1$. So $i^2 = -1$ only says: two quarter turns make a half turn.', move: 5 },
      { say: 'Here is $z = a + bi$: go $a$ along the real axis, then $b$ at a right angle. And here is another number, $w$.', move: 4 },
      { say: 'Multiply them out: $zw = a\\,w + b\\,(iw)$. Go $a$ times $w$, then $b$ times $w$ after a quarter turn.', move: 5 },
      { say: 'That is the triangle of $z$ again, built on $w$ instead of on 1. So it is turned by the angle of $w$ and enlarged by its length. Lengths multiply, angles add.', move: 4 },
      { say: 'Now $e^{it}$. The slope of $e^{ct}$ is $c$ times itself. So this point moves with the speed $i$ times its place: always at a right angle to its arrow.', move: 5 },
      { say: 'It can’t get longer, so it walks round the unit circle with speed 1. After the time $\\theta$ it has gone the arc $\\theta$. That is Euler: $e^{i\\theta} = \\cos\\theta + i\\sin\\theta$.', move: 5 },
      { say: 'So every number is $z = re^{i\\alpha}$, a length and an angle, and $re^{i\\alpha} \\cdot se^{i\\beta} = rs\\,e^{i(\\alpha + \\beta)}$. Set the length and angle of $w$.' },
    ],
    controls: [slider('b', 'angle of $w$', 0, 120, 5, 60), slider('s', 'length of $w$', 0.6, 1.4, 0.1, 1.2)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), Z = [1.4, 0.7], beta = k === 6 ? mix(50, v.b, end) : 50, len = k === 6 ? mix(1.2, v.s, end) : 1.2, w = ray(beta, len), jw = [-w[1], w[0]], aw = w.map((x) => 1.4 * x), zw = [aw[0] + 0.7 * jw[0], aw[1] + 0.7 * jw[1]]; g.axes({ step: 0, o: 0.6 });
      if (k === 0) { const t = 180 * at(0), p = ray(t, 1); g.circle([0, 0], 1, { c: 'soft', w: 1.2 }); g.circle([0, 0], 0.35, { c: 'yellow', from: 0, to: t, w: 2.5 }); g.arrow([0, 0], p, { c: 'yellow', w: 5 }); g.dot([1, 0], { c: 'soft', r: 5 }); g.dot([0, 1], { c: 'green', r: 5, o: during(at(0), 0.45, 0.55) }); g.dot([-1, 0], { c: 'pink', r: 5, o: during(at(0), 0.95, 1) }); g.tex('1', [1, 0], { dx: 10, dy: 16, c: 'soft' }); g.tex('i', [0, 1], { dx: 14, dy: -12, c: 'green', o: during(at(0), 0.45, 0.6) }); g.tex('-1', [-1, 0], { dx: -16, dy: 16, c: 'pink', o: during(at(0), 0.9, 1) }); return; }
      if (k === 4 || k === 5) { const t = k === 4 ? 70 * at(4) : 70 + 110 * at(5), p = ray(t, 1), q = ray(t + 90, 0.8); g.circle([0, 0], 1, { c: 'soft', w: 1.2 }); g.circle([0, 0], 1, { c: 'yellow', from: 0, to: t, w: 4 }); g.arrow([0, 0], p, { c: 'blue', w: 4 }); g.arrow(p, [p[0] + q[0], p[1] + q[1]], { c: 'pink', w: 4 }); g.tex('e^{it}', by2(1.28, ray(t - 14, 1)), { c: 'blue' }); g.tex('i\\,e^{it}', [p[0] + 1.25 * q[0], p[1] + 1.25 * q[1]], { c: 'pink' }); if (k === 5) { g.line([[p[0], 0], p], { c: 'green', w: 3, o: at(5) }); g.line([[0, 0], [p[0], 0]], { c: 'green', w: 5, o: at(5) }); hud(g); g.tex(at(5) > 0.98 ? 'e^{i\\pi} = -1' : '\\cos\\theta + i\\sin\\theta', [330, 40], { size: 17, c: 'yellow', o: at(5) }); } return; }
      const o1 = k === 1 ? during(at(1), 0, 0.6) : 1; g.poly([[0, 0], [1.4, 0], Z], { c: 'blue', fill: 0.18, w: 1.5, o: o1 }); g.line([[0, 0], [1.4, 0]], { c: 'green', w: 4, o: o1 }); g.line([[1.4, 0], Z], { c: 'pink', w: 4, o: o1 }); g.arrow([0, 0], Z, { c: 'blue', w: 4, upto: o1 }); g.tex('z', Z, { dx: -10, dy: -14, c: 'blue', o: o1 }); g.arrow([0, 0], w, { c: 'yellow', w: 4, upto: k === 1 ? during(at(1), 0.6, 1) : 1 }); g.tex('w', by2(0.8, w), { dx: 15 * Math.sin(beta * Math.PI / 180), dy: 15 * Math.cos(beta * Math.PI / 180), c: 'yellow', o: at(1) });
      if (k >= 2) { const s = k === 2 ? at(2) : 1, f = k === 2 ? 0 : k === 3 ? at(3) : 1; g.poly([[0, 0], aw, zw], { c: 'blue', fill: 0.3, w: 1.5, o: f }); g.line([[0, 0], mix([0, 0], aw, during(s, 0, 0.5))], { c: 'green', w: 4 }); g.line([aw, mix(aw, zw, during(s, 0.5, 1))], { c: 'pink', w: 4, o: s > 0.5 ? 1 : 0 }); g.arrow([0, 0], zw, { c: 'ink', w: 4, upto: k === 2 ? during(s, 0.85, 1) : 1, o: s > 0.85 ? 1 : 0 }); g.tex('zw', zw, { dx: zw[0] < -1.7 ? 6 : -16, dy: -12, o: during(s, 0.85, 1) }); }
      if (k === 6) { hud(g); g.text('angles: 27° + ' + Math.round(beta) + '° = ' + Math.round(26.565 + beta) + '°', [14, 262], { size: 14, align: 'left', c: 'yellow', o: end }); g.text('lengths: 1.57 × ' + n2(len) + ' = ' + n2(Math.hypot(1.4, 0.7) * len), [14, 284], { size: 14, align: 'left', c: 'yellow', o: end }); }
    },
  },
};
