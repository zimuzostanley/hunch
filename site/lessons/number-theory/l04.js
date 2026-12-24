// Chapter 4, first part: the Legendre symbol, Gauss's lemma, reciprocity, and the promised half of the Lucas-Lehmer test.
import { boxes, chooser, clamp, clock, hud, leg, link, math, mod, notes, plane, pw, range, slider, word } from './lib.js';
const L = (a, p) => `\\left(\\tfrac{${a}}{${p}}\\right)`, hue = (s) => (s > 0 ? 'yellow' : s < 0 ? 'blue' : 'soft'), I = (n) => range(n, (i) => i + 1), OP = [3, 5, 7, 11, 13, 17, 19, 23], fold = (x, p) => (mod(x, p) > p / 2 ? mod(x, p) - p : mod(x, p)), minus = (x) => String(x).replace('-', '−'), root = (p) => { for (let g = 2; ; g++) { let k = 1, x = g; while (x !== 1) { x = (x * g) % p; k++; } if (k === p - 1) return g; } };
/** The rectangle p/2 by q/2 with its diagonal; points under it yellow, above it blue. */
const rect = (g, p, q, { x0 = 40, y0 = 188, w = 230, h = 168, o = 1, below = 1, above = 1, box = 1 } = {}) => { const s = Math.min(w / (p / 2), h / (q / 2)), P = (x, y) => [x0 + s * x, y0 - s * y], m = (p - 1) / 2, n = (q - 1) / 2; let a = 0, b = 0; if (box > 0) g.line([P(0, 0), P(p / 2, 0), P(p / 2, q / 2), P(0, q / 2), P(0, 0)], { c: 'soft', w: 1.5, o: o * box }); g.line([P(0, 0), P(p / 2, q / 2)], { c: 'pink', w: 2, o }); for (let x = 1; x <= m; x++) for (let y = 1; y <= n; y++) { const u = y * p < x * q; if (u) a++; else b++; const t = o * (u ? below : above); if (t > 0) g.dot(P(x, y), { c: u ? 'yellow' : 'blue', r: Math.min(5.5, s * 0.32), o: t }); } return { P, a, b, m, n, s }; };

export default {
  4: {
    title: 'Half of the numbers are squares',
    beats: [
      { say: 'Which numbers are squares mod $13$? Square each of $1, \\dots, 12$. An arrow leads from $x$ to $x^2$.' },
      { say: '$x$ and $-x$ have the same square. So the $12$ numbers land on at most $6$ places.' },
      { say: 'And no more than two meet: $x^2 \\equiv y^2$ means $13 \\mid (x - y)(x + y)$, so $y \\equiv \\pm x$. This uses that $13$ is prime.' },
      { say: 'So exactly half of the units are squares: $\\frac{p - 1}2$ quadratic residues (yellow) and as many non-residues (blue).' },
      { say: 'The Legendre symbol writes this as a sign: $\\left(\\frac ap\\right) = 1$ for residues, $-1$ for non-residues, and $0$ if $p \\mid a$.' },
      { say: 'Choose the prime. Turn the circle over a line through $0$: for some primes the colours stay, for others they swap.' },
    ],
    controls: [chooser('p', '$p$', OP, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? OP[Math.round(v.p)] : 13, c = [130, 112], R = 86, col = end ? 1 : at(3), P = clock(g, p, c, R, { r: p > 19 ? 10 : 13, o: end ? 1 : clamp(at(0) * 3), look: (i) => { const s = leg(i, p); return i === 0 ? { c: 'soft', fill: 0.1 } : { c: col > 0.5 ? hue(s) : 'ink', fill: col > 0.5 ? 0.6 : 0.1 }; } });
      if (!end) { const f = 1 - 0.75 * at(3); I(12).forEach((x) => { const y = (x * x) % 13; if (y === x) return; const pair = at(1) > 0 && [x, 13 - x].includes(5); link(g, P[x], P[y], { bend: 10, c: pair ? 'pink' : 'soft', w: pair ? 3 : 1.5, o: f * (at(1) > 0 && !pair ? 1 - 0.6 * at(1) * (1 - at(2)) : 1), upto: clamp(at(0) * 13 - x) }); }); }
      if (end) { math(g, `${(p - 1) / 2}\\text{ residues}`, 312, 60, { size: 18, c: 'yellow' }); math(g, `${(p - 1) / 2}\\text{ non-residues}`, 312, 96, { size: 18, c: 'blue' }); math(g, `${L('-1', p)} = ${leg(-1, p)}`, 312, 146, { size: 18 }); return; }
      notes(g, at, [[1, '5^2 \\equiv 8^2 \\equiv 12', 'pink', 3, 0], [2, 'y \\equiv \\pm x', 'ink', 3, 1], [3, '6 + 6', 'yellow', undefined, 0], [4, `${L('3', '13')} = 1`, 'yellow', undefined, 1.2], [4, `${L('5', '13')} = -1`, 'blue', undefined, 2.4]], { x: 312, y: 56, dy: 40, size: 18 }); notes(g, at, [[3, '\\tfrac{p - 1}2 \\text{ residues},\\ \\tfrac{p - 1}2 \\text{ non-residues}', 'ink']], { y: 236, size: 18 });
    },
  },
  4.1: {
    title: 'A power that decides',
    beats: [
      { say: 'Take a primitive root, $g = 2$ mod $13$, and write the units as powers $g^0, g^1, \\dots, g^{11}$ round a circle.' },
      { say: 'Squaring doubles the exponent. So the squares are the even powers, and the non-residues are the odd ones.' },
      { say: 'So signs multiply: even plus odd is odd, odd plus odd is even. $\\left(\\frac{ab}p\\right) = \\left(\\frac ap\\right)\\left(\\frac bp\\right)$. Two non-residues have a residue as product.' },
      { say: 'Euler\'s criterion: $g^{(p-1)/2} \\equiv -1$, because its square is $1$ and it is not $1$. So $a = g^k$ gives $a^{(p-1)/2} \\equiv (-1)^k = \\left(\\frac ap\\right)$.' },
      { say: 'For $a = -1$: $\\left(\\frac{-1}p\\right) = (-1)^{(p-1)/2}$. So $-1$ is a square exactly for $p \\equiv 1 \\pmod 4$.' },
      { say: 'Choose $p$ and $a$, and read the power.' },
    ],
    controls: [chooser('p', '$p$', OP, 4), slider('a', '$a$', 1, 22, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? OP[Math.round(v.p)] : 13, w = root(p === 3 ? 3 : p) || 2, gg = p === 3 ? 2 : w, c = [124, 112], R = 86, pow = range(p - 1, (k) => pw(gg, k, p)), a = end ? mod(v.a, p) || 1 : 5, col = end ? 1 : at(1), P = clock(g, p - 1, c, R, { r: p > 19 ? 10 : 13, o: end ? 1 : clamp(at(0) * 3), look: (k) => ({ name: pow[k], c: col > 0.5 ? (k % 2 ? 'blue' : 'yellow') : 'soft', fill: col > 0.5 ? 0.6 : 0.15, o: end ? 1 : clamp(at(0) * 14 - k) }) }); void P;
      if (!end) range(12).forEach((k) => { const [x, y] = [c[0] + 63 * Math.sin((Math.PI * k) / 6), c[1] - 63 * Math.cos((Math.PI * k) / 6)]; math(g, `g^{${k}}`, x, y, { size: 13, c: 'soft', o: clamp(at(0) * 14 - k) }); });
      if (end) { const s = leg(a, p); g.dot(P[pow.indexOf(a)], { c: 'pink', r: 16, ring: true, w: 3 }); math(g, `${a}^{${(p - 1) / 2}} \\equiv ${s}`, 308, 70, { size: 21, c: hue(s) }); math(g, `${L(a, p)} = ${s}`, 308, 118, { size: 20 }); math(g, `${a} \\equiv ${gg}^{${pow.indexOf(a)}}`, 308, 162, { size: 18, c: 'soft' }); return; }
      notes(g, at, [[1, '(g^k)^2 = g^{2k}', 'yellow', 3, 0], [2, 'N \\cdot N = R', 'pink', undefined, 1], [2, 'N \\cdot R = N', 'blue', undefined, 2], [3, 'g^6 \\equiv -1', 'ink', undefined, 0]], { x: 308, y: 56, dy: 40, size: 18 }); notes(g, at, [[3, `a^{(p-1)/2} \\equiv ${L('a', 'p')} \\pmod p`, 'yellow', undefined, 0], [4, `${L('-1', 'p')} = (-1)^{(p-1)/2}`, 'green', undefined, 1]], { y: 230, dy: 38, size: 18 });
    },
  },
  4.2: {
    title: 'Quadratic equations, and neighbours',
    beats: [
      { say: '$ax^2 + bx + c \\equiv 0$: multiply by $4a$ and complete the square: $(2ax + b)^2 \\equiv b^2 - 4ac$. So the symbol of $D = b^2 - 4ac$ decides.' },
      { say: 'The number of solutions is $1 + \\left(\\frac Dp\\right)$: two, one, or none.' },
      { say: 'Now neighbours. How often do $x$ and $x + 1$ have the same colour? Multiply the signs and add: $S = \\sum_x \\left(\\frac{x(x+1)}p\\right)$. Here $p = 13$.' },
      { say: 'For $x \\ne 0$ take out $x^2$: $\\left(\\frac{x(x+1)}p\\right) = \\left(\\frac{1 + 1/x}p\\right)$. A square does not change the symbol.' },
      { say: 'As $x$ runs through the units, $1 + \\frac1x$ runs through everything except $1$. All symbols together add to $0$. So $S = 0 - \\left(\\frac1p\\right) = -1$.' },
      { say: 'The same works for each distance $a \\ne 0$: $\\sum_x \\left(\\frac{x(x+a)}p\\right) = -1$. The colours are almost perfectly mixed.' },
      { say: 'Choose $p$ and the distance $a$.' },
    ],
    controls: [chooser('p', '$p$', OP, 5), slider('a', 'distance $a$', 1, 12, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? OP[Math.round(v.p)] : 13, a = end ? v.a % p : 1, o = end ? 1 : at(2), w = Math.min(28, 376 / p), x0 = 200 - (w * p) / 2, X = range(p); let S = 0;
      notes(g, at, [[0, 'ax^2 + bx + c \\equiv 0', 'ink', 2], [0, '(2ax + b)^2 \\equiv b^2 - 4ac = D', 'yellow', 2], [1, `1 + ${L('D', 'p')} \\text{ solutions}`, 'green', 2]], { y: 60, dy: 54, size: 20 });
      if (o > 0) { boxes(g, [X.map((x) => x), X.map((x) => (x + a) % p), X.map((x) => minus(leg(x * (x + a), p)))], { x: x0, y: 26, w, h: 32, size: w < 20 ? 12 : 14, o, look: (i, j) => { const s = i === 0 ? leg(j, p) : i === 1 ? leg(j + a, p) : leg(j * (j + a), p); return { c: i === 2 ? (s > 0 ? 'green' : s < 0 ? 'red' : 'faint') : hue(s), fill: s ? 0.5 : 0.1, o: end ? 1 : clamp(at(2) * (p + 2) - j) }; } }); X.forEach((x) => { S += leg(x * (x + a), p); }); }
      if (end) { if (a) math(g, `\\sum_x ${L(`x(x + ${a})`, p)} = ${S}`, 200, 190, { size: 22, c: 'yellow' }); else math(g, `a \\equiv 0:\\ \\text{the sum is } ${S}`, 200, 190, { size: 20, c: 'red' }); return; }
      notes(g, at, [[2, `S = \\sum_x ${L('x(x+1)', 'p')}`, 'ink', undefined, 0], [3, `x \\ne 0:\\ ${L('x(x+1)', 'p')} = ${L('1 + 1/x', 'p')}`, 'blue', 5, 1], [4, `S = 0 - ${L('1', 'p')} = -1`, 'yellow', undefined, 2], [5, `\\sum_x ${L('x(x+a)', 'p')} = -1 \\quad (p \\nmid a)`, 'green', undefined, 1]], { y: 164, dy: 44, size: 18 });
    }, fade: [2],
  },
  4.3: {
    title: 'Gauss\'s lemma',
    beats: [
      { say: 'Mod $p = 13$ take the half $1, 2, \\dots, 6$. Its negatives are the other half. Now multiply the half by $a = 5$.' },
      { say: '$5, 10, 15, 20, 25, 30$ are $5, -3, 2, -6, -1, 4$ when written between $-6$ and $6$. Red ones are negative.' },
      { say: 'Without the signs we have $5, 3, 2, 6, 1, 4$: each of $1, \\dots, 6$ once. Two could agree only if $5x \\equiv \\pm 5y$, so $x \\equiv \\pm y$, impossible in one half.' },
      { say: 'Multiply all six: $5^6 \\cdot 6! \\equiv (-1)^\\mu \\cdot 6!$, where $\\mu$ is the number of negative ones. Cancel $6!$.' },
      { say: 'With Euler\'s criterion: $\\left(\\frac ap\\right) = (-1)^\\mu$. Here $\\mu = 3$, so $5$ is not a square mod $13$. This is Gauss\'s lemma.' },
      { say: 'Choose $p$ and $a$, and count the red ones.' },
    ],
    controls: [chooser('p', '$p$', OP, 4), slider('a', '$a$', 1, 22, 1, 7)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? OP[Math.round(v.p)] : 13, a = end ? v.a : 5, h = (p - 1) / 2, J = I(h), f = J.map((k) => fold(a * k, p)), w = Math.min(48, 360 / h), x0 = 200 - (w * h) / 2, bad = a % p === 0, mu = f.filter((x) => x < 0).length;
      boxes(g, [J, J.map((k) => a * k), f.map(minus), f.map((x) => Math.abs(x))], { x: x0, y: 24, w, h: 34, size: w < 34 ? 13 : 16, look: (i, j) => ({ c: i === 0 ? 'soft' : i === 1 ? 'ink' : i === 3 ? 'green' : f[j] < 0 ? 'red' : 'yellow', fill: i === 0 ? 0.1 : i === 1 ? 0.05 : 0.4, o: end ? 1 : i === 0 ? clamp(at(0) * 12 - j) : i === 1 ? clamp(at(0) * 14 - 7 - j) : i === 2 ? clamp(at(1) * 7 - j) : clamp(at(2) * 7 - j) }) });
      if (end) { math(g, bad ? `${p} \\mid ${a}` : `\\mu = ${mu}:\\quad ${L(a, p)} = (-1)^{${mu}} = ${(-1) ** mu}`, 200, 214, { size: 21, c: bad ? 'red' : hue((-1) ** mu) }); return; }
      notes(g, at, [[3, '5^6 \\cdot 6! \\equiv (-1)^3 \\cdot 6!', 'ink', undefined, 0], [4, `${L('a', 'p')} = (-1)^\\mu,\\quad ${L('5', '13')} = -1`, 'yellow', undefined, 1]], { y: 200, dy: 44, size: 20 });
    },
  },
  4.4: {
    title: 'When is 2 a square',
    beats: [
      { say: 'Gauss\'s lemma with $a = 2$: the doubles of $1, \\dots, \\frac{p-1}2$ are the even numbers $2, 4, \\dots, p - 1$. No folding is needed to see them.' },
      { say: 'Negative are those above $\\frac p2$ (red). We only have to count the even numbers between $\\frac p2$ and $p$.' },
      { say: 'If $p$ grows by $8$, then $2$ more even numbers lie above the middle. The parity stays. So only $p$ mod $8$ matters.' },
      { say: '$p = 17, 3, 5, 7$ give $\\mu = 4, 1, 1, 2$. So $2$ is a square exactly for $p \\equiv \\pm 1 \\pmod 8$. As a formula: $\\left(\\frac 2p\\right) = (-1)^{(p^2-1)/8}$.' },
      { say: 'So odd primes that divide a number $n^2 - 2$ are $\\equiv \\pm 1 \\pmod 8$. And a prime factor $q$ of $2^p - 1$ ($p$ odd) has $2 \\equiv (2^{(p+1)/2})^2$, so $q \\equiv \\pm 1 \\pmod 8$ too.' },
      { say: 'Choose $p$. The red numbers are above the middle.' },
    ],
    controls: [chooser('p', '$p$', [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41], 7)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41][Math.round(v.p)] : 17, D = (q, y, o, red) => { const X = (t) => 26 + (348 * t) / q; g.line([[X(0), y], [X(q), y]], { c: 'soft', w: 1.5, o }); g.line([[X(q / 2), y - 16], [X(q / 2), y + 16]], { c: 'pink', w: 2, o }); I((q - 1) / 2).forEach((k) => { const n = 2 * k, up = n > q / 2; g.dot([X(n), y], { c: up && red > 0.5 ? 'red' : 'yellow', r: Math.min(10, 150 / q), o: o * 0.85 }); if (q < 30) word(g, String(n), X(n), y + 19, { size: 12, c: 'soft', o }); }); word(g, String(q), X(q) + 2, y - 14, { size: 13, c: 'soft', o }); };
      if (end) { D(p, 70, 1, 1); const m = I((p - 1) / 2).filter((k) => 2 * k > p / 2).length; math(g, `p = ${p} \\equiv ${p % 8} \\pmod 8`, 200, 140, { size: 19 }); math(g, `\\mu = ${m}:\\quad ${L(2, p)} = ${(-1) ** m}`, 200, 190, { size: 21, c: hue((-1) ** m) }); return; }
      D(17, 44, at(0), at(1)); if (at(2) > 0) D(25, 104, at(2), 1); notes(g, at, [[1, '\\mu = 4', 'red', 3, 0.1], [2, '\\mu = 6 \\text{ for } 25 = 17 + 8', 'red', 3, 1], [3, `${L('2', 'p')} = 1 \\iff p \\equiv \\pm 1 \\pmod 8`, 'yellow', undefined, 0.4], [4, '2 \\equiv \\left(2^{(p+1)/2}\\right)^2 \\pmod q', 'green', undefined, 1.8]], { y: 160, dy: 40, size: 19 });
    },
  },
  4.5: {
    title: 'Points under a line',
    beats: [
      { say: 'Let $p$ and $q$ be different odd primes, here $p = 11$, $q = 7$. Gauss\'s lemma for $\\left(\\frac qp\\right)$ needs only the parity of $\\mu$. We look for it in a picture.' },
      { say: 'Divide $kq$ by $p$: $kq = p\\lfloor \\frac{kq}p \\rfloor + r_k$ for $k = 1, \\dots, \\frac{p-1}2$. Add everything and look only at even and odd.' },
      { say: 'The remainders $r_k$ are the numbers $1, \\dots, \\frac{p-1}2$ again, but the $\\mu$ negative ones appear as $p - m$. Mod $2$ this adds $\\mu$ (since $p$ is odd).' },
      { say: 'So $\\sum k \\equiv \\sum \\lfloor \\frac{kq}p \\rfloor + \\sum k + \\mu \\pmod 2$. What is left: $\\mu \\equiv \\sum \\lfloor \\frac{kq}p \\rfloor \\pmod 2$.' },
      { say: 'And $\\lfloor \\frac{kq}p \\rfloor$ counts the points over $x = k$ under the line $y = \\frac qp x$. So $\\left(\\frac qp\\right) = (-1)^{\\text{points under the line}}$.' },
      { say: 'Choose two primes and count.' },
    ],
    controls: [chooser('p', '$p$', OP, 3), chooser('q', '$q$', OP, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? OP[Math.round(v.p)] : 11, q = end ? OP[Math.round(v.q)] : 7, o = end ? 1 : at(4), K = I(5);
      if (!end && o < 1) { boxes(g, [K, K.map((k) => 7 * k), K.map((k) => Math.floor((7 * k) / 11)), K.map((k) => (7 * k) % 11)], { x: 90, y: 18, w: 54, h: 32, size: 16, o: 1 - o, look: (i, j) => ({ c: i === 3 ? ((7 * (j + 1)) % 11 > 5 ? 'red' : 'yellow') : i === 2 ? 'green' : 'soft', fill: i > 1 ? 0.35 : 0.08, o: i < 2 ? clamp(at(0) * 7 - j) : i === 2 ? clamp(at(1) * 7 - j) : clamp(at(1) * 9 - 3 - j) }) }); ['k', 'kq', '\\lfloor \\tfrac{kq}p \\rfloor', 'r_k'].forEach((s, i) => math(g, s, 62, 34 + 32 * i, { size: 15, c: 'soft', o: (1 - o) * (i < 2 ? at(0) : at(1)) })); }
      notes(g, at, [[1, 'kq = p\\lfloor \\tfrac{kq}p \\rfloor + r_k', 'ink', 4, 0], [2, '\\sum r_k \\equiv \\sum k + \\mu \\pmod 2', 'red', 4, 1], [3, '\\mu \\equiv \\sum \\lfloor \\tfrac{kq}p \\rfloor \\pmod 2', 'green', 4, 2]], { y: 174, dy: 40, size: 18 });
      if (o > 0) { if (p === q) { math(g, 'p = q', 200, 110, { size: 22, c: 'red' }); return; } const m = (p - 1) / 2, H = Math.floor((m * q) / p) + 1, s = Math.min(330 / (p / 2), 160 / H), P = plane(g, { x0: 40, y0: 188, s, nx: m, ny: H - 1, o, look: (x, y) => { const u = x && y && y * p < x * q; return { c: u ? 'yellow' : 'faint', r: u ? Math.min(6, s * 0.3) : 2, o: u ? 1 : 0.6 }; } }); const T = Math.min(m + 0.5, ((H - 0.4) * p) / q); g.line([P(0, 0), P(T, (T * q) / p)], { c: 'pink', w: 2, o }); const n = I(m).reduce((a, k) => a + Math.floor((k * q) / p), 0); math(g, `${n} \\text{ points}:\\quad ${L(q, p)} = (-1)^{${n}} = ${(-1) ** n}`, 200, 240, { size: 20, c: 'yellow', o }); }
    }, fade: [4],
  },
  4.6: {
    title: 'The law of quadratic reciprocity',
    beats: [
      { say: 'The rectangle with sides $\\frac p2$ and $\\frac q2$, here $p = 11$, $q = 7$. The diagonal is the line $y = \\frac qp x$.' },
      { say: 'Under the diagonal: $\\left(\\frac qp\\right) = (-1)^{\\text{yellow}}$. That was the last lesson.' },
      { say: 'Turn the picture over: seen from the other side, the blue points lie under the line $x = \\frac pq y$. So $\\left(\\frac pq\\right) = (-1)^{\\text{blue}}$.' },
      { say: 'No point lies on the diagonal: $qx = py$ would need $p \\mid x$, but $x < \\frac p2$.' },
      { say: 'So yellow plus blue is the whole rectangle: $\\frac{p-1}2 \\cdot \\frac{q-1}2$ points, here $5 \\cdot 3$.' },
      { say: 'So $\\left(\\frac pq\\right)\\left(\\frac qp\\right) = (-1)^{\\frac{p-1}2 \\cdot \\frac{q-1}2}$. The two symbols agree, unless both primes are $\\equiv 3 \\pmod 4$. Then they are opposite.' },
      { say: 'Choose two primes.' },
    ],
    controls: [chooser('p', '$p$', OP, 4), chooser('q', '$q$', OP, 5)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? OP[Math.round(v.p)] : 11, q = end ? OP[Math.round(v.q)] : 7; if (p === q) { math(g, 'p = q', 200, 110, { size: 22, c: 'red' }); return; }
      const big = end ? { x0: 24, w: 240, h: 170 } : {}, { a, b, m, n } = rect(g, p, q, { ...big, o: end ? 1 : at(0), below: end ? 1 : at(1), above: end ? 1 : at(2) }); if (end) { math(g, `${L(q, p)} = (-1)^{${a}} = ${(-1) ** a}`, 312, 60, { size: 16, c: 'yellow' }); math(g, `${L(p, q)} = (-1)^{${b}} = ${(-1) ** b}`, 312, 106, { size: 16, c: 'blue' }); math(g, `${a} + ${b} = ${m} \\cdot ${n}`, 200, 236, { size: 20 }); return; }
      notes(g, at, [[1, `${L('q', 'p')} = (-1)^{7}`, 'yellow', undefined, 0], [2, `${L('p', 'q')} = (-1)^{8}`, 'blue', undefined, 1], [4, '7 + 8 = 5 \\cdot 3', 'ink', undefined, 2]], { x: 332, y: 60, dy: 44, size: 16 }); notes(g, at, [[3, 'qx \\ne py \\text{ for } 0 < x < \\tfrac p2', 'pink', 5, 0], [5, `${L('p', 'q')}${L('q', 'p')} = (-1)^{\\frac{p-1}2 \\cdot \\frac{q-1}2}`, 'yellow', undefined, 0.2]], { y: 236, size: 20 });
    },
  },
  4.7: {
    title: 'The classes that a number lives in',
    beats: [
      { say: 'With the law we can turn the question round. For which primes $p$ is $5$ a square? $\\left(\\frac5p\\right) = \\left(\\frac p5\\right)$, since $5 \\equiv 1 \\pmod 4$. So $p \\equiv \\pm 1 \\pmod 5$.' },
      { say: 'For $3$ the sign depends on $p$ mod $4$ too: $\\left(\\frac3p\\right) = \\left(\\frac p3\\right)(-1)^{(p-1)/2}$. So $p$ mod $12$ decides: $1$ and $11$ are good, $5$ and $7$ are not.' },
      { say: 'In general split $a$ into its sign, a power of two and odd primes. Each part depends on $p$ mod $4$, mod $8$ or mod $4q$. So $\\left(\\frac ap\\right)$ depends only on $p$ mod $4|a|$.' },
      { say: 'A use: there are infinitely many primes $\\equiv 4 \\pmod 5$. Take $N = 5(n!)^2 - 1$ with $n \\ge 2$. All its prime factors $q$ are larger than $n$.' },
      { say: 'Mod $q$: $(5 \\cdot n!)^2 \\equiv 5$. So $5$ is a square, and $q \\equiv \\pm 1 \\pmod 5$. If all were $\\equiv 1$, then so would be $N$. But $N \\equiv 4$. So some $q \\equiv 4 \\pmod 5$.' },
      { say: 'Choose $a$. The primes stand in columns by their remainder mod $4|a|$. Every column has one colour.' },
    ],
    controls: [chooser('a', '$a$', [-3, -2, -1, 2, 3, 5, -5, 6, 7], 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, A = [-3, -2, -1, 2, 3, 5, -5, 6, 7], a = end ? A[Math.round(v.a)] : at(1) > 0 ? 3 : 5, o = end ? 1 : at(1) > 0 ? (1 - at(3)) * at(1) : 1 - at(1), M = 4 * Math.abs(a), cols = range(M).filter((k) => k % 2 && !(Math.abs(a) % 3 === 0 && k % 3 === 0) && !(Math.abs(a) % 5 === 0 && k % 5 === 0) && !(Math.abs(a) === 7 && k % 7 === 0)), w = Math.min(64, 370 / cols.length), x0 = 200 - (w * cols.length) / 2, prime = (n) => n > 1 && !range(Math.floor(Math.sqrt(n)) + 1).some((d) => d > 1 && n % d === 0), go = end || at(1) > 0 ? 9 : at(0) * 7;
      if (o > 0) { cols.forEach((k, j) => { word(g, String(k), x0 + w * (j + 0.5), 20, { size: 14, c: 'soft', o }); let row = 0; for (let n = k; row < 5 && n < 900; n += M) if (prime(n) && a % n) { const s = leg(a, n), y = 40 + 27 * row, t = clamp(go - row); g.rect(x0 + w * j + 2, y, w - 4, 23, { c: hue(s), w: 1.2, fill: 0.4, o: o * t }); word(g, String(n), x0 + w * (j + 0.5), y + 12, { size: w < 34 ? 12 : 14, o: o * t }); row++; } }); word(g, `primes by remainder mod ${M}`, 200, 188, { size: 13, c: 'soft', o }); }
      if (end) { math(g, `${L(a, 'p')} = 1:\\ p \\equiv ${cols.filter((k) => { for (let n = k; ; n += M) if (prime(n) && a % n) return leg(a, n) === 1; }).join(', ')} \\pmod{${M}}`, 200, 232, { size: a === 7 ? 15 : 18, c: 'yellow' }); return; }
      notes(g, at, [[0, `${L('5', 'p')} = ${L('p', '5')}`, 'yellow', 1, 0], [1, `${L('3', 'p')} = ${L('p', '3')}(-1)^{(p-1)/2}`, 'yellow', 3, 0], [2, `${L('a', 'p')} \\text{ depends on } p \\text{ mod } 4|a|`, 'green', 3, 1]], { y: 222, dy: 40, size: 18 }); notes(g, at, [[3, 'N = 5(n!)^2 - 1', 'ink'], [3, 'q \\mid N \\ \\Rightarrow\\ q > n', 'blue'], [4, '(5 \\cdot n!)^2 \\equiv 5 \\pmod q \\ \\Rightarrow\\ q \\equiv \\pm 1 \\pmod 5', 'yellow'], [4, 'N \\equiv 4 \\ \\Rightarrow\\ \\text{some } q \\equiv 4 \\pmod 5', 'green']], { y: 46, dy: 50, size: 18 });
    }, fade: [1],
  },
  4.8: {
    title: 'The Lucas-Lehmer test, second half',
    beats: [
      { say: 'Chapter 2 showed: if $s_{p-2} \\equiv 0$ mod $M = 2^p - 1$, then $M$ is prime. Now the other direction: let $M$ be prime, $p$ an odd prime. Then $s_{p-2} \\equiv 0$.' },
      { say: 'First two symbols. $M \\equiv 7 \\pmod 8$, so $\\left(\\frac2M\\right) = 1$. And $M \\equiv 1 \\pmod 3$, both are $\\equiv 3 \\pmod 4$, so $\\left(\\frac3M\\right) = -\\left(\\frac M3\\right) = -1$.' },
      { say: 'Calculate with $a + b\\sqrt3$ mod $M$. Euler\'s criterion: $\\sqrt3^{\\,M} = 3^{(M-1)/2}\\sqrt3 \\equiv -\\sqrt3$. So $(1 + \\sqrt3)^M \\equiv 1 - \\sqrt3$, as the middle binomials vanish.' },
      { say: 'Multiply once more: $(1 + \\sqrt3)^{M+1} \\equiv (1 - \\sqrt3)(1 + \\sqrt3) = -2$.' },
      { say: 'With $\\omega = 2 + \\sqrt3$ we have $2\\omega = (1 + \\sqrt3)^2$. So $2^{(M+1)/2}\\,\\omega^{(M+1)/2} \\equiv -2$. And $2^{(M+1)/2} = 2 \\cdot 2^{(M-1)/2} \\equiv 2$. So $\\omega^{(M+1)/2} \\equiv -1$.' },
      { say: '$\\frac{M+1}2 = 2^{p-1}$. So $\\omega^{2^{p-1}} \\equiv -1$, and $s_{p-2} = \\omega^{2^{p-2}} + \\omega^{-2^{p-2}} \\equiv 0$. Now the test decides in both directions.' },
      { say: 'Choose $p$ and follow $s_0 = 4$, $s_{i+1} = s_i^2 - 2$ mod $M$.' },
    ],
    controls: [chooser('p', '$p$', [3, 5, 7, 11, 13, 17], 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = [3, 5, 7, 11, 13, 17][Math.round(v.p)], M = 2 ** p - 1, s = [4 % M]; while (s.length < p - 1) s.push(mod(s.at(-1) ** 2 - 2, M)); const per = 5, w = 70; s.forEach((x, i) => boxes(g, [[x]], { x: 25 + w * (i % per), y: 58 + 46 * Math.floor(i / per), w, h: 34, size: 15, look: () => ({ c: i === s.length - 1 ? (x ? 'red' : 'yellow') : 'soft', fill: i === s.length - 1 ? 0.45 : 0.12 }) })); math(g, `M = 2^{${p}} - 1 = ${M}`, 200, 28, { size: 18 }); math(g, `s_{${p - 2}} ${s.at(-1) ? '\\not\\equiv' : '\\equiv'} 0:\\ M \\text{ is ${s.at(-1) ? 'not ' : ''}prime}`, 200, 246, { size: 20, c: s.at(-1) ? 'red' : 'yellow' }); return; }
      notes(g, at, [[0, 'M = 2^p - 1 \\text{ prime} \\ \\Rightarrow\\ s_{p-2} \\equiv 0', 'ink'], [1, `${L('2', 'M')} = 1,\\quad ${L('3', 'M')} = -1`, 'yellow'], [2, '(1 + \\sqrt3)^M \\equiv 1 - \\sqrt3', 'blue'], [3, '(1 + \\sqrt3)^{M+1} \\equiv -2', 'blue'], [4, '2\\omega = (1 + \\sqrt3)^2 \\ \\Rightarrow\\ \\omega^{(M+1)/2} \\equiv -1', 'green'], [5, '\\omega^{2^{p-2}} + \\omega^{-2^{p-2}} \\equiv 0', 'pink']], { y: 30, dy: 45, size: 19 });
    },
  },
};