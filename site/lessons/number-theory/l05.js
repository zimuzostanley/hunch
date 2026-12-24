// Chapter 5, first part: sums of two, three and four squares.
import { boxes, chooser, clamp, factor, hud, lerp, link, math, mod, notes, range, slider, vis, word } from './lib.js';
const I = (n) => range(n, (i) => i + 1), PR = [5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97, 101], rt = (p) => I(p).find((x) => (x * x + 1) % p === 0), near = (x, m) => { const y = mod(x, m); return y > m / 2 ? y - m : y; }, two = (n) => { for (let a = Math.floor(Math.sqrt(n)); a >= 0; a--) { const b = Math.sqrt(n - a * a); if (Number.isInteger(b)) return [a, b]; } return null; };
/** A square of side a and one of side b, drawn as an area picture. */
const sqr = (g, x, y, s, a, c, o, name) => { if (a) g.rect(x, y - s * a, s * a, s * a, { c, w: 2, fill: 0.3, o }); if (name && a) math(g, name, x + (s * a) / 2, y - (s * a) / 2, { size: Math.min(20, 8 + s * a * 0.3), o }); };
/** Zagier's windmill of (x, y, z): the middle square and four arms, centre c, s pixels a unit. */
const mill = (g, [x, y, z], c, s, { o = 1, cols = ['pink', 'yellow'], fill = 0.35 } = {}) => { hud(g); const h = x / 2, turn = ([a, b], k) => { for (let i = 0; i < k; i++) [a, b] = [b, -a]; return [c[0] + s * a, c[1] - s * b]; }; g.poly([[-h, -h], [h, -h], [h, h], [-h, h]].map((p) => turn(p, 0)), { c: cols[0], fill: fill + 0.15, w: 2, o }); range(4).forEach((k) => g.poly([[-h, h], [-h + y, h], [-h + y, h + z], [-h, h + z]].map((p) => turn(p, k)), { c: cols[1], fill, w: 2, o })); };
const triples = (p) => { const o = []; for (let x = 1; x * x < p; x += 2) { const m = (p - x * x) / 4; if (Number.isInteger(m)) for (let y = 1; y <= m; y++) if (m % y === 0) o.push([x, y, m / y]); } return o; }, zag = ([x, y, z]) => (x < y - z ? [x + 2 * z, z, y - x - z] : x < 2 * y ? [2 * y - x, y, x - y + z] : [x - 2 * y, x - y + z, y]), same = (a, b) => a.every((v, i) => v === b[i]);
const least = (n) => { for (let k = 1; k < 5; k++) { const go = (m, j, max) => { if (!j) return m === 0 ? [] : null; for (let a = Math.min(max, Math.floor(Math.sqrt(m))); a >= (j === k ? 1 : 0); a--) { const t = go(m - a * a, j - 1, a); if (t) return [a, ...t]; } return null; }; const t = go(n, k, 1e9); if (t) return t; } return [0]; };

export default {
  5: {
    title: 'Two squares by descent',
    beats: [
      { say: 'Which primes are sums of two squares? A square is $0$ or $1$ mod $4$, so $p = a^2 + b^2$ is never $3$ mod $4$. We show that every $p \\equiv 1 \\pmod 4$ is such a sum.' },
      { say: 'Take $p = 29$. As $-1$ is a square, some $x^2 + 1$ is a multiple of $p$: $12^2 + 1^2 = 5 \\cdot 29$. We have two squares for $m \\cdot p$ with $m = 5$. We want $m = 1$.' },
      { say: 'Replace $12$ and $1$ by their remainders mod $5$ nearest to $0$: $2$ and $1$. Then $2^2 + 1^2 = 5 = 5 \\cdot 1$. In general this is $m \\cdot k$ with $k \\le \\frac m2$.' },
      { say: 'Multiply: $(x^2 + y^2)(a^2 + b^2) = (xa + yb)^2 + (xb - ya)^2$. Here $5 \\cdot 29 \\cdot 5 = 25^2 + 10^2$.' },
      { say: 'Mod $m$ we have $xa + yb \\equiv x^2 + y^2 \\equiv 0$ and $xb - ya \\equiv 0$. So both can be divided by $m$: $29 = 5^2 + 2^2$. The multiplier fell from $m$ to $k$.' },
      { say: '$k$ is never $0$: then $m$ would divide $x$ and $y$, so $m^2 \\mid mp$ and $m \\mid p$. But $1 < m < p$, since $x^2 + 1 < p^2$. So we repeat until $m = 1$. This is descent.' },
      { say: 'Choose $p$ and watch $m$ fall.' },
    ],
    controls: [chooser('p', '$p$', PR, 7)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = PR[Math.round(v.p)], rows = []; let [x, y] = [rt(p), 1]; for (;;) { const m = (x * x + y * y) / p; rows.push([x, y, m]); if (m === 1) break; const a = near(x, m), b = near(y, m); [x, y] = [Math.abs((x * a + y * b) / m), Math.abs((x * b - y * a) / m)]; } rows.forEach(([a, b, m], i) => { math(g, `${a}^2 + ${b}^2 = ${m === 1 ? '' : `${m} \\cdot `}${p}`, 200, 50 + 44 * i, { size: 20, c: m === 1 ? 'yellow' : 'ink' }); }); return; }
      notes(g, at, [[0, 'p \\equiv 1 \\pmod 4', 'soft', 1, 0], [1, '12^2 + 1^2 = 5 \\cdot 29', 'ink', undefined, 0], [2, '2^2 + 1^2 = 5 \\cdot 1', 'blue', undefined, 1], [3, '25^2 + 10^2 = 5^2 \\cdot 29', 'green', undefined, 2], [4, '5^2 + 2^2 = 29', 'yellow', undefined, 3], [5, 'm \\to k \\le \\tfrac m2,\\quad k \\ne 0', 'pink', undefined, 4]], { x: 280, y: 40, dy: 48, size: 19 });
      const o1 = vis(at, 1, 2), o2 = vis(at, 2, 3), o3 = vis(at, 3, 4), o4 = at(4); if (at(0) > 0) { const o = vis(at, 0, 1); sqr(g, 30, 160, 12, 7, 'yellow', o, 'a^2'); sqr(g, 122, 160, 12, 4, 'blue', o, 'b^2'); } sqr(g, 20, 190, 11, 12, 'yellow', o1, '12^2'); sqr(g, 156, 190, 11, 1, 'blue', o1); sqr(g, 40, 150, 34, 2, 'yellow', o2, '2^2'); sqr(g, 112, 150, 34, 1, 'blue', o2, '1'); sqr(g, 14, 180, 4.6, 25, 'yellow', o3, '25^2'); sqr(g, 134, 180, 4.6, 10, 'blue', o3, '10^2'); sqr(g, 26, 170, 22, 5, 'yellow', o4, '5^2'); sqr(g, 140, 170, 22, 2, 'blue', o4, '2^2');
    },
  },
  5.1: {
    title: 'Two squares by pigeonholes',
    beats: [
      { say: 'A second proof. Take $p = 29$ again and $w = 12$ with $w^2 \\equiv -1$. Mark all points $(a, b)$ with $a \\equiv wb \\pmod p$. They form a grid.' },
      { say: 'For each marked point $a^2 + b^2 \\equiv (w^2 + 1)b^2 \\equiv 0$. So $a^2 + b^2$ is a multiple of $p$ at every marked point.' },
      { say: 'Now look for a marked point near the centre. Let $k$ be the whole part of $\\sqrt p$, and take all pairs $(u, v)$ with $0 \\le u, v \\le k$. There are $(k + 1)^2 > p$ of them.' },
      { say: 'So two different pairs have the same remainder of $u - wv$ mod $p$. Their difference $(a, b)$ is a marked point, and $|a|, |b| \\le k < \\sqrt p$. This is Thue\'s lemma.' },
      { say: 'So $0 < a^2 + b^2 < 2p$, and it is a multiple of $p$. Only one is left: $a^2 + b^2 = p$.' },
      { say: 'This proof gives a bound for free. Choose $p$: the circle of radius $\\sqrt p$ goes through marked points.' },
    ],
    controls: [chooser('p', '$p$', PR, 3)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? PR[Math.round(v.p)] : 29, w = rt(p), n = p < 30 ? 9 : Math.ceil(Math.sqrt(p)) + 2, s = 98 / n, c = [118, 112], P = (a, b) => [c[0] + s * a, c[1] - s * b], o = end ? 1 : at(0), k = Math.floor(Math.sqrt(p));
      g.line([P(-n, 0), P(n, 0)], { c: 'faint', w: 1.2, o }); g.line([P(0, -n), P(0, n)], { c: 'faint', w: 1.2, o }); if (n < 10) for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) g.dot(P(a, b), { c: 'soft', r: 1.4, o: o * 0.5 }); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (mod(a - w * b, p) === 0) { const on = a * a + b * b === p; g.dot(P(a, b), { c: on && (end || at(4) > 0) ? 'pink' : 'yellow', r: on && (end || at(4) > 0) ? 6 : 4.5, o }); }
      const oc = end ? 1 : at(4); if (oc > 0) g.circle(c, s * Math.sqrt(p), { c: 'pink', w: 2, o: oc }); if (!end) { const o2 = vis(at, 2, 4); if (o2 > 0) g.poly([P(-0.4, -0.4), P(k + 0.4, -0.4), P(k + 0.4, k + 0.4), P(-0.4, k + 0.4)], { c: 'blue', fill: 0.25, w: 2, o: o2 }); }
      if (end) { const [a, b] = two(p); math(g, `${p} = ${a}^2 + ${b}^2`, 310, 90, { size: 21, c: 'yellow' }); math(g, `${w}^2 \\equiv -1`, 310, 134, { size: 18, c: 'soft' }); return; }
      notes(g, at, [[0, 'a \\equiv 12\\,b', 'yellow', undefined, 0], [1, '29 \\mid a^2 + b^2', 'ink', undefined, 1], [2, '(5 + 1)^2 = 36 > 29', 'blue', undefined, 2], [3, '|a|, |b| < \\sqrt{29}', 'blue', undefined, 3], [4, '0 < a^2 + b^2 < 58', 'pink', undefined, 4]], { x: 306, y: 32, dy: 42, size: 18 }); notes(g, at, [[4, '29 = 5^2 + 2^2', 'yellow']], { y: 246, size: 21 });
    },
  },
  5.2: {
    title: 'Zagier\'s windmills',
    beats: [
      { say: 'A third proof only counts. Let $p = 4k + 1$, here $17$. Look at all $(x, y, z)$ of positive whole numbers with $x^2 + 4yz = p$. Draw each as a windmill: a square $x \\times x$ with four arms $y \\times z$.' },
      { say: 'For $17$ there are five windmills. Each has the area $17$.' },
      { say: 'Look only at the outline. The same outline can be cut in two ways: with a small square and long arms, or with a large square and short arms. This pairs the windmills.' },
      { say: 'Only one windmill is its own partner: arms as wide as the square, $x = y$. Then $x(x + 4z) = p$, so $x = 1$ and $z = k$. One is left alone, so the number of windmills is odd.' },
      { say: 'Now pair them in another way: exchange $y$ and $z$. The number is odd, so again some windmill is its own partner. It has $y = z$.' },
      { say: 'Then $p = x^2 + 4y^2 = x^2 + (2y)^2$. Here $17 = 1^2 + 4^2$. The proof finds the squares nowhere: it uses only even and odd.' },
      { say: 'Choose $p$ and go through its windmills.' },
    ],
    controls: [chooser('p', '$p$', [5, 13, 17, 29, 37, 41, 53], 3), slider('i', 'windmill', 1, 13, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = [5, 13, 17, 29, 37, 41, 53][Math.round(v.p)], T = triples(p), i = (Math.round(v.i) - 1) % T.length, t = T[i], u = zag(t), sc = (q) => Math.min(15, 150 / (q[0] + 2 * Math.max(q[2], q[1] - q[0]))), s = Math.min(sc(t), sc(u)); mill(g, t, [105, 104], s); mill(g, u, [295, 104], s, { cols: ['pink', 'blue'] }); math(g, `(${t.join(', ')})`, 105, 206, { size: 19, c: 'yellow' }); math(g, `(${u.join(', ')})`, 295, 206, { size: 19, c: 'blue' }); math(g, same(t, u) ? '\\text{its own partner}' : t[1] === t[2] ? `${p} = ${t[0]}^2 + ${2 * t[1]}^2` : `\\text{windmill ${i + 1} of ${T.length}}`, 200, 248, { size: 19, c: t[1] === t[2] ? 'pink' : 'ink' }); return; }
      const T = triples(17), pos = [[46, 96], [122, 96], [200, 96], [278, 96], [354, 96]], order = [[1, 1, 4], [3, 1, 2], [1, 4, 1], [3, 2, 1], [1, 2, 2]]; void T; const o0 = vis(at, 0, 1); if (o0 > 0) { mill(g, [3, 2, 1], [130, 110], 26, { o: o0 }); math(g, 'x', 130, 110, { size: 20, o: o0 }); math(g, 'x = 3,\\ y = 2,\\ z = 1', 296, 90, { size: 18, o: o0 }); math(g, '3^2 + 4 \\cdot 2 \\cdot 1 = 17', 296, 134, { size: 18, c: 'yellow', o: o0 }); }
      const o1 = at(1); if (o1 > 0) order.forEach((t, i) => { const k = clamp(at(1) * 6 - i), lone = (at(3) > 0 && at(4) === 0 && i === 0) || (at(4) > 0 && i === 4); mill(g, t, pos[i], 7.4, { o: k, cols: ['pink', lone ? 'green' : 'yellow'] }); math(g, `(${t.join(', ')})`, pos[i][0], 156, { size: 14, c: lone ? 'green' : 'ink', o: k }); });
      const arc = (a, b, c, o, d = 30) => { if (o > 0) link(g, [pos[a][0], 168], [pos[b][0], 168], { gap: 4, bend: -d, c, o }); }; const oa = vis(at, 2, 4); arc(1, 2, 'blue', oa); arc(3, 4, 'blue', oa); const ob = at(4); arc(0, 2, 'pink', ob, 34); arc(1, 3, 'pink', ob, 20);
      notes(g, at, [[2, '\\text{same outline}', 'blue', 4, 0], [3, '5 = 2 + 2 + 1:\\ \\text{odd}', 'green', 4, 1], [4, 'y \\leftrightarrow z', 'pink', undefined, 0], [5, '17 = 1^2 + 4 \\cdot 2^2 = 1^2 + 4^2', 'yellow', undefined, 1]], { y: 222, dy: 40, size: 19 });
    }, fade: [1],
  },
  5.3: {
    title: 'Which numbers are sums of two squares',
    beats: [
      { say: 'The identity of lesson 5 multiplies sums: turn and stretch the point $(a, b)$ by $(c, d)$. If $m$ and $n$ are sums of two squares, so is $mn$.' },
      { say: 'So all products of $2 = 1^2 + 1^2$, of primes $p \\equiv 1 \\pmod 4$ and of squares $q^2 = q^2 + 0^2$ are sums of two squares.' },
      { say: 'Conversely let $q \\equiv 3 \\pmod 4$ divide $a^2 + b^2$. If $q \\nmid b$, then $\\left(\\frac ab\\right)^2 \\equiv -1$, which is impossible. So $q$ divides $b$, and also $a$.' },
      { say: 'Then $q^2$ divides the sum, and we may cancel it and repeat. So such a $q$ occurs an even number of times.' },
      { say: 'So: $n$ is a sum of two squares exactly if every prime $q \\equiv 3 \\pmod 4$ has an even exponent in $n$.' },
      { say: 'For a prime there is only one way. If $p = a^2 + b^2 = c^2 + d^2$, choose signs with $p \\mid ad - bc$. Then $p^2 = (ac + bd)^2 + (ad - bc)^2$, so one term is $0$: the same squares.' },
      { say: 'Choose $n$. The yellow points have $a^2 + b^2 = n$.' },
    ],
    controls: [slider('n', '$n$', 1, 130, 1, 65)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const n = v.n, R = 11, s = 8.6, c = [112, 108]; g.circle(c, s * Math.sqrt(n), { c: 'yellow', w: 1.5, o: 0.7 }); let k = 0; range(2 * R + 1).forEach((i) => range(2 * R + 1).forEach((j) => { const a = i - R, b = j - R, on = a * a + b * b === n; if (on) k++; if (on || (a % 2 === 0 && b % 2 === 0)) g.dot([c[0] + s * a, c[1] - s * b], { c: on ? 'yellow' : 'soft', r: on ? 5 : 1.3, o: on ? 1 : 0.6 }); })); const f = factor(n), t = two(n); math(g, `${n}${f.length > 1 || (f[0]?.[1] ?? 0) > 1 ? ` = ${f.map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(' \\cdot ')}` : ''}`, 306, 70, { size: 20 }); math(g, t ? `= ${t[0]}^2 + ${t[1]}^2` : '\\text{no sum}', 306, 114, { size: 20, c: t ? 'yellow' : 'red' }); math(g, `${k} \\text{ points}`, 306, 158, { size: 18, c: 'soft' }); const bad = f.find(([p, e]) => p % 4 === 3 && e % 2); if (bad) math(g, `${bad[0]} \\equiv 3 \\pmod 4 \\text{ has an odd exponent}`, 200, 246, { size: 17, c: 'red' }); return; }
      const o = vis(at, 0, 1); if (o > 0) { const c = [40, 192], s = 24, P = (a, b) => [c[0] + s * a, c[1] - s * b], t = at(0); g.line([P(0, 0), P(2, 1)], { c: 'blue', w: 3, o }); word(g, '(2, 1)', P(2, 1)[0] + 26, P(2, 1)[1] + 2, { size: 13, c: 'blue', o }); g.line([P(0, 0), P(3, 2)], { c: 'green', w: 3, o: o }); word(g, '(3, 2)', P(3, 2)[0] + 26, P(3, 2)[1], { size: 13, c: 'green', o }); const e = lerp(P(3, 2), P(4, 7), t); g.line([P(0, 0), e], { c: 'yellow', w: 3, o }); word(g, '(4, 7)', P(4, 7)[0] + 26, P(4, 7)[1], { size: 13, c: 'yellow', o: o * t }); math(g, '5 \\cdot 13 = 4^2 + 7^2', 290, 80, { size: 20, c: 'yellow', o }); }
      notes(g, at, [[1, '2,\\quad p \\equiv 1 \\pmod 4,\\quad q^2', 'green', 5, 0], [2, 'q \\equiv 3 \\pmod 4,\\ q \\mid a^2 + b^2 \\Rightarrow q \\mid a, b', 'blue', 5, 1], [3, 'q^2 \\mid a^2 + b^2', 'blue', 5, 2], [4, 'n = a^2 + b^2 \\iff \\text{exponents of all } q \\text{ even}', 'yellow', 5, 3], [5, 'p^2 = (ac + bd)^2 + (ad - bc)^2', 'ink', undefined, 0], [5, 'p \\mid ad - bc \\ \\Rightarrow\\ \\text{one term is } 0', 'pink', undefined, 1]], { y: 50, dy: 54, size: 19 });
    }, fade: [1, 5],
  },
  5.4: {
    title: 'Four squares are enough',
    beats: [
      { say: 'Every positive whole number is a sum of four squares, some of them perhaps $0$. Here is $23 = 9 + 9 + 4 + 1$.' },
      { say: 'Euler found an identity: a sum of four squares times a sum of four squares is again one. So it is enough to do this for primes.' },
      { say: 'For an odd prime $p$ look at the numbers $x^2$ and the numbers $-1 - y^2$ mod $p$. Each list has $\\frac{p+1}2$ values, together $p + 1$. So they share a value.' },
      { say: 'So $x^2 + y^2 + 1^2 + 0^2 = mp$, and with $|x|, |y| < \\frac p2$ we get $m < p$. We start with four squares for a multiple, as in lesson 5.' },
      { say: 'Descent: if $m$ is even, order the four numbers so that $a \\pm b$ and $c \\pm d$ are even. Their halves have the squares adding to $\\frac m2 p$.' },
      { say: 'If $m$ is odd and above $1$, take remainders nearest to $0$ mod $m$. Their squares add to $mk$ with $k < m$, as each is below $\\frac m2$. Multiply by Euler and divide by $m^2$: now $kp$.' },
      { say: 'Again $k \\ne 0$, or $m \\mid p$. So $m$ falls to $1$. Lagrange proved this in $1770$. Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 1, 120, 1, 71)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, show = (n, o, y) => { const t = least(n).filter(Boolean), s = Math.min(20, 330 / (t.reduce((a, b) => a + b, 0) + 1.5)); let x = 200 - (s * (t.reduce((a, b) => a + b, 0) + 0.4 * (t.length - 1))) / 2; t.forEach((a, i) => { sqr(g, x, y, s, a, ['yellow', 'blue', 'pink', 'green'][i], o); if (s * a > 14) word(g, String(a * a), x + (s * a) / 2, y - (s * a) / 2, { size: 14, o }); x += s * (a + 0.4); }); return t; };
      if (end) { const t = show(v.n, 1, 170); math(g, `${v.n} = ${t.map((a) => `${a}^2`).join(' + ')}`, 200, 220, { size: 21, c: 'yellow' }); if (t.length === 4) math(g, '\\text{three are not enough}', 200, 256, { size: 17, c: 'soft' }); return; }
      const o0 = vis(at, 0, 1); if (o0 > 0) { show(23, o0, 130); math(g, '23 = 3^2 + 3^2 + 2^2 + 1^2', 200, 190, { size: 21, c: 'yellow', o: o0 }); }
      const o2 = vis(at, 2, 3); if (o2 > 0) { const p = 11; range(p).forEach((i) => { const a = range(6).some((x) => (x * x) % p === i), b = range(6).some((y) => mod(-1 - y * y, p) === i); g.rect(30 + 31 * i, 40, 29, 28, { c: a ? 'yellow' : 'faint', w: 1.5, fill: a ? 0.4 : 0, o: o2 }); g.rect(30 + 31 * i, 76, 29, 28, { c: b ? 'blue' : 'faint', w: 1.5, fill: b ? 0.4 : 0, o: o2 * clamp(at(2) * 13 - i) }); word(g, String(i), 44.5 + 31 * i, 54, { size: 14, o: o2 }); word(g, String(i), 44.5 + 31 * i, 90, { size: 14, o: o2 }); }); math(g, 'x^2', 200, 130, { size: 17, c: 'yellow', o: o2 }); math(g, '-1 - y^2', 200, 156, { size: 17, c: 'blue', o: o2 }); math(g, '6 + 6 > 11', 200, 200, { size: 21, c: 'pink', o: o2 }); }
      notes(g, at, [[1, '(a^2 + b^2 + c^2 + d^2)(e^2 + f^2 + g^2 + h^2) =', 'ink', 2, 0], [1, '(ae + bf + cg + dh)^2 + (af - be + ch - dg)^2', 'yellow', 2, 1], [1, '{} + (ag - bh - ce + df)^2 + (ah + bg - cf - de)^2', 'yellow', 2, 2]], { y: 60, dy: 46, size: 15 });
      notes(g, at, [[3, 'x^2 + y^2 + 1^2 + 0^2 = mp,\\quad m < p', 'ink', undefined, 0], [4, 'm \\text{ even: } \\tfrac{a+b}2, \\tfrac{a-b}2, \\tfrac{c+d}2, \\tfrac{c-d}2', 'blue', undefined, 1], [5, 'm \\text{ odd: remainders} \\Rightarrow m \\to k < m', 'green', undefined, 2]], { y: 60, dy: 60, size: 19 });
    }, fade: [1, 2, 3],
  },
  5.5: {
    title: 'Three squares are not enough',
    beats: [
      { say: 'Can we do with three? Look mod $8$: every square is $0$, $1$ or $4$.' },
      { say: 'Three of these numbers add up to $0, 1, 2, 3, 4, 5$ or $6$ mod $8$, but never to $7$. So $7, 15, 23, \\dots$ need four squares.' },
      { say: 'If $4 \\mid a^2 + b^2 + c^2$, then all three are even: with one or two odd squares, or three, the sum is $1$, $2$ or $3$ mod $4$. So we may divide all by $2$.' },
      { say: 'So no number $4^a(8b + 7)$ is a sum of three squares. Legendre and Gauss: all others are. That half is much harder, and we do not prove it here.' },
      { say: 'Jacobi counted: $n$ is a sum of four squares, with order and signs, in $8 \\cdot (\\text{sum of the divisors not divisible by } 4)$ ways. For $n = 6$: $8(1 + 2 + 3 + 6) = 96$. Also without proof here.' },
      { say: 'And cubes, fourth powers and so on? Hilbert proved in $1909$ that for each power a fixed number of terms is enough. For cubes nine always are, and $23$ needs all nine.' },
      { say: 'Red numbers need four squares. Choose where to start.' },
    ],
    controls: [slider('s', 'start', 1, 200, 8, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bad = (n) => { while (n % 4 === 0) n /= 4; return n % 8 === 7; }, tab = (s, o, y0) => boxes(g, range(6, (i) => range(8, (j) => s + 8 * i + j)), { x: 40, y: y0, w: 40, h: 30, size: 15, o, look: (i, j) => ({ c: bad(s + 8 * i + j) ? 'red' : 'soft', fill: bad(s + 8 * i + j) ? 0.55 : 0.06, o: end ? 1 : clamp(at(3) * 8 - i) }) }); if (end) { tab(v.s, 1, 14); math(g, 'n = 4^a(8b + 7)', 200, 226, { size: 20, c: 'red' }); return; }
      const o0 = 1 - at(2); if (o0 > 0) { range(8).forEach((x) => { const s = (x * x) % 8; g.rect(26 + 44 * x, 24, 40, 30, { c: 'soft', w: 1.2, fill: 0.08, o: o0 * at(0) }); word(g, String(x), 46 + 44 * x, 39, { size: 16, o: o0 * at(0) }); g.rect(26 + 44 * x, 60, 40, 30, { c: ['blue', 'yellow', 'soft', 'soft', 'pink'][s], w: 1.5, fill: 0.4, o: o0 * clamp(at(0) * 10 - x) }); word(g, String(s), 46 + 44 * x, 75, { size: 16, o: o0 * clamp(at(0) * 10 - x) }); }); word(g, 'x and x² mod 8', 200, 110, { size: 14, c: 'soft', o: o0 * at(0) }); if (at(1) > 0) range(8).forEach((x) => { g.rect(26 + 44 * x, 138, 40, 30, { c: x === 7 ? 'red' : 'green', w: 1.5, fill: x === 7 ? 0.5 : 0.25, o: o0 * at(1) }); word(g, String(x), 46 + 44 * x, 153, { size: 16, o: o0 * at(1) }); }); math(g, '\\text{sums of three: never } 7', 200, 200, { size: 19, c: 'red', o: o0 * at(1) }); }
      notes(g, at, [[2, '4 \\mid a^2 + b^2 + c^2 \\ \\Rightarrow\\ a, b, c \\text{ even}', 'yellow', 3, 1.4], [2, '\\tfrac n4 = \\left(\\tfrac a2\\right)^2 + \\left(\\tfrac b2\\right)^2 + \\left(\\tfrac c2\\right)^2', 'ink', 3, 2.6]], { y: 40, dy: 50, size: 19 }); tab(1, vis(at, 3, 4), 14); notes(g, at, [[3, 'n \\ne 4^a(8b + 7) \\iff \\text{three squares}', 'red', 4]], { y: 226, size: 19 });
      notes(g, at, [[4, 'r_4(n) = 8\\sum_{t \\mid n,\\ 4 \\nmid t} t', 'yellow', undefined, 0], [4, 'r_4(6) = 8 \\cdot 12 = 96', 'ink', undefined, 1.2], [5, '23 = 8 + 8 + 1 + 1 + 1 + 1 + 1 + 1 + 1', 'blue', undefined, 2.6]], { y: 60, dy: 50, size: 20 });
    }, fade: [2, 3, 4],
  },
};
