// Chapter 4, second part: Jacobi symbol, Gauss and Jacobi sums, points on conics, square roots, and what residues look like.
import { boxes, chooser, clamp, clock, factor, gcd, hud, leg, link, math, mod, node, notes, pw, range, slider, vis, word } from './lib.js';
const L = (a, p) => `\\left(\\tfrac{${a}}{${p}}\\right)`, hue = (s) => (s > 0 ? 'yellow' : s < 0 ? 'blue' : 'soft'), I = (n) => range(n, (i) => i + 1), OP = [3, 5, 7, 11, 13, 17, 19, 23], jac = (a, n) => factor(n).reduce((s, [p, k]) => s * leg(a, p) ** k, 1), sq = (a, n) => range(n).some((x) => (x * x - a) % n === 0);
/** Walks the steps of a sum of unit arrows; go from 0 to 1. Returns the end. */
const walk = (g, steps, c, s, { go = 1, o = 1, cols = () => 'yellow', w = 3 } = {}) => { let [x, y] = c; steps.forEach(([dx, dy], i) => { const t = clamp(go * steps.length - i), q = [x + s * dx, y - s * dy]; if (t > 0) { const e = [x + s * dx * t, y - s * dy * t]; g.line([[x, y], e], { c: cols(i), w, o }); } [x, y] = q; }); return [x, y]; };
const cis = (t) => [Math.cos(2 * Math.PI * t), Math.sin(2 * Math.PI * t)];

export default {
  4.9: {
    title: 'The Jacobi symbol',
    beats: [
      { say: 'To use the law we would have to factor the upper number each time. The Jacobi symbol avoids that. For odd $n = p_1p_2 \\cdots$ set $\\left(\\frac an\\right) = \\left(\\frac a{p_1}\\right)\\left(\\frac a{p_2}\\right) \\cdots$' },
      { say: 'All laws stay true for odd $m, n$. The reason: for odd numbers $\\frac{mn - 1}2 \\equiv \\frac{m-1}2 + \\frac{n-1}2 \\pmod 2$, so the exponents of the signs add up as the symbols multiply.' },
      { say: 'In the same way $\\frac{(mn)^2 - 1}8 \\equiv \\frac{m^2-1}8 + \\frac{n^2-1}8 \\pmod 2$, which gives the rule for $2$.' },
      { say: 'So we may calculate as in Euclid\'s algorithm: take out twos, turn over, reduce. $\\left(\\frac{30}{77}\\right) = \\left(\\frac2{77}\\right)\\left(\\frac{15}{77}\\right) = -\\left(\\frac{77}{15}\\right) = -\\left(\\frac2{15}\\right) = -1$.' },
      { say: 'But careful: $\\left(\\frac2{15}\\right) = (-1)(-1) = 1$, and still $2$ is no square mod $15$, for it is none mod $3$. The value $-1$ proves that there is no root. The value $1$ proves nothing.' },
      { say: 'All $a$ prime to $n$: yellow has the symbol $1$, blue $-1$. Only the framed ones are squares. Choose $n$.' },
    ],
    controls: [chooser('n', '$n$', [9, 15, 21, 25, 33, 35], 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const n = [9, 15, 21, 25, 33, 35][Math.round(v.n)], U = I(n - 1).filter((a) => gcd(a, n) === 1), per = 8, w = 44; U.forEach((a, i) => { const s = jac(a, n), x = 24 + w * (i % per), y = 22 + 50 * Math.floor(i / per), q = sq(a, n); g.rect(x + 2, y, w - 4, 36, { c: hue(s), w: 1.5, fill: 0.4 }); if (q) g.rect(x + 6, y + 4, w - 12, 28, { c: 'pink', w: 2.5, fill: 0 }); word(g, String(a), x + w / 2, y + 18, { size: 15 }); }); const y1 = U.filter((a) => jac(a, n) === 1).length, q = U.filter((a) => sq(a, n)).length; math(g, `\\text{symbol } 1:\\ ${y1},\\quad \\text{squares: } ${q}`, 200, 216, { size: 19, c: 'yellow' }); word(g, 'pink frame: a square', 200, 250, { size: 14, c: 'pink' }); return; }
      notes(g, at, [[0, `${L('a', 'p_1p_2')} = ${L('a', 'p_1')}${L('a', 'p_2')}`, 'yellow', 4, 0], [1, '\\tfrac{mn - 1}2 \\equiv \\tfrac{m-1}2 + \\tfrac{n-1}2 \\pmod 2', 'ink', 3, 1], [2, '\\tfrac{(mn)^2 - 1}8 \\equiv \\tfrac{m^2-1}8 + \\tfrac{n^2-1}8 \\pmod 2', 'ink', 3, 2], [3, `${L(30, 77)} = ${L(2, 77)}${L(15, 77)}`, 'ink', 4, 1], [3, `${L(2, 77)} = -1,\\quad ${L(15, 77)} = ${L(77, 15)} = ${L(2, 15)} = 1`, 'blue', 4, 2], [3, `${L(30, 77)} = -1`, 'yellow', 4, 3], [4, `${L(2, 15)} = ${L(2, 3)}${L(2, 5)} = (-1)(-1) = 1`, 'yellow', undefined, 0.5], [4, 'x^2 \\equiv 2 \\pmod{15} \\text{ has no solution}', 'red', undefined, 1.6]], { y: 44, dy: 58, size: 18 });
    }, fade: [4],
  },
  '4.10': {
    title: 'A test for primes from the symbol',
    beats: [
      { say: 'For a prime $n$, Euler says $a^{(n-1)/2} \\equiv \\left(\\frac an\\right)$ for every $a$. Both sides can be computed quickly for any odd $n$, without factors. Compare them.' },
      { say: 'If they differ, $n$ is not prime. For $n = 15$, $a = 2$: $2^7 \\equiv 8$, but the symbol is $1$.' },
      { say: 'A composite $n$ can pass for some $a$. Those $a$ are called Euler liars. Products and inverses of liars are liars, so they form a subgroup of the units.' },
      { say: 'It is never the whole group. If $p^2 \\mid n$, take $a = 1 + \\frac np$: its symbol is $1$, but $a^{n-1} \\not\\equiv 1$, since its order is $p$.' },
      { say: 'If $n = p \\cdot m$ is squarefree, take $a$ a non-residue mod $p$ and $a \\equiv 1$ mod $m$. The symbol is $-1$. But $a^{(n-1)/2} \\equiv 1 \\not\\equiv -1$ mod $m$.' },
      { say: 'So at most half of all $a$ are liars. After $20$ random $a$ a composite number passes with probability below one in a million. This is the test of Solovay and Strassen.' },
      { say: 'Choose $n$. Red: liars.' },
    ],
    controls: [chooser('n', '$n$', [15, 21, 25, 33, 35, 45, 49, 65, 85, 91], 9)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? [15, 21, 25, 33, 35, 45, 49, 65, 85, 91][Math.round(v.n)] : 65, U = I(n - 1).filter((a) => gcd(a, n) === 1), liar = (a) => mod(jac(a, n) - pw(a, (n - 1) / 2, n), n) === 0, o = end ? 1 : at(2); let k = 0;
      notes(g, at, [[0, `a^{(n-1)/2} \\equiv ${L('a', 'n')}\\ ?`, 'yellow', 2, 0], [1, `2^7 \\equiv 8 \\not\\equiv 1 = ${L(2, 15)}`, 'red', 2, 1]], { y: 80, dy: 60, size: 21 });
      if (o > 0) { const per = 12, w = 30; U.forEach((a, i) => { const l = liar(a); if (l) k++; const x = 20 + w * (i % per), y = 10 + 24 * Math.floor(i / per), t = end ? 1 : clamp(at(2) * (U.length + 6) - i); g.rect(x + 1, y, w - 2, 21, { c: l ? 'red' : 'soft', w: 1, fill: l ? 0.5 : 0.08, o: o * t }); word(g, String(a), x + w / 2, y + 11, { size: 12, o: o * t }); }); }
      if (end) { math(g, `${k}\\text{ of } ${U.length}\\text{ units lie for } n = ${n}`, 200, 222, { size: 19, c: 'red' }); return; }
      notes(g, at, [[2, 'n = 65:\\ 8 \\text{ of } 48 \\text{ lie}'.replace('8 ', `${k} `), 'red', 3, 0], [3, 'p^2 \\mid n:\\ a = 1 + \\tfrac np \\text{ has order } p', 'blue', undefined, 0], [4, 'n = pm:\\ a \\equiv 1\\ (m),\\ ' + L('a', 'p') + ' = -1', 'green', undefined, 1], [5, '\\text{at most half}:\\ 2^{-20} < 10^{-6}', 'yellow', undefined, 2]], { y: 162, dy: 42, size: 18 });
    }, fade: [2],
  },
  4.11: {
    title: 'A walk that ends at the square root of p',
    beats: [
      { say: 'The points $\\zeta^t = e^{2\\pi it/p}$ lie on the unit circle, here $p = 13$. Give $\\zeta^t$ the sign $\\left(\\frac tp\\right)$: blue ones point the other way.' },
      { say: 'Add the $p - 1$ unit steps one after another. This is the Gauss sum $g = \\sum_t \\left(\\frac tp\\right)\\zeta^t$. The walk ends exactly at $\\sqrt{13}$.' },
      { say: 'Why? Write $g^2 = \\sum_{s, t} \\left(\\frac{st}p\\right)\\zeta^{s+t}$, and put $s = tu$: $\\left(\\frac{t^2u}p\\right) = \\left(\\frac up\\right)$. So $g^2 = \\sum_u \\left(\\frac up\\right) \\sum_t \\zeta^{t(u+1)}$.' },
      { say: 'The inner sum over $t = 1, \\dots, p - 1$ is $p - 1$ if $u = -1$, and otherwise $-1$ (all roots together give $0$, and $t = 0$ is missing).' },
      { say: 'So $g^2 = \\left(\\frac{-1}p\\right)p - \\sum_u \\left(\\frac up\\right) = \\left(\\frac{-1}p\\right)p$, for the symbols add to $0$. So $g = \\pm\\sqrt p$ if $p \\equiv 1 \\pmod 4$, and $\\pm i\\sqrt p$ if $p \\equiv 3$.' },
      { say: 'Gauss also proved that the sign is always plus. That is much harder, and we do not prove it here. So $\\sqrt p$ or $\\sqrt{-p}$ is a whole combination of roots of unity.' },
      { say: 'Choose $p$. With the factor $a$ each step uses $\\zeta^{at}$: the walk ends at $\\left(\\frac ap\\right)g$.' },
    ],
    controls: [chooser('p', '$p$', OP, 4), slider('a', 'factor $a$', 1, 6, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? OP[Math.round(v.p)] : 13, a = end ? v.a : 1, st = I(p - 1).map((t) => { const s = leg(t, p), [x, y] = cis((a * t) / p); return [s * x, s * y]; }), o1 = end ? 0 : vis(at, 0, 1);
      if (o1 > 0) { const c = [200, 110], R = 80; g.circle(c, R, { c: 'faint', w: 1.5, o: o1 }); I(12).forEach((t) => { const [x, y] = cis(t / 13), s = leg(t, 13), k = clamp(at(0) * 14 - t); g.line([c, [c[0] + s * R * x * k, c[1] - s * R * y * k]], { c: hue(s), w: 2.5, o: o1 }); word(g, String(t), c[0] + (R + 14) * x, c[1] - (R + 14) * y, { size: 13, c: hue(s), o: o1 }); }); }
      const o2 = end ? 1 : at(1); if (o2 > 0) { let [x0, x1, y0, y1, x, y] = [0, 0, 0, 0, 0, 0]; st.forEach(([dx, dy]) => { x += dx; y += dy; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); const R = Math.sqrt(p), im = p % 4 === 3; x1 = Math.max(x1, im ? 0 : R); y1 = Math.max(y1, im ? R : 0); const W = end ? 330 : 190, H = end ? 180 : 150, s = Math.min(W / (x1 - x0), H / (y1 - y0), 44), c = [(end ? 200 : 120) - (s * (x0 + x1)) / 2, (end ? 108 : 100) + (s * (y0 + y1)) / 2], go = end ? 1 : at(1); g.line([[c[0] + s * x0 - 8, c[1]], [c[0] + s * x1 + 12, c[1]]], { c: 'faint', w: 1, o: o2 }); g.line([[c[0], c[1] - s * y1 - 8], [c[0], c[1] - s * y0 + 8]], { c: 'faint', w: 1, o: o2 }); walk(g, st, c, s, { go, o: 1, cols: (i) => hue(leg(i + 1, p)) }); g.dot(c, { c: 'ink', r: 4, o: o2 }); if (go > 0.98) g.dot([c[0] + s * x, c[1] - s * y], { c: 'pink', r: 6, o: 1 }); }
      if (end) { const s = leg(a, p); math(g, s === 0 ? `${p} \\mid ${a}:\\quad 0` : `${L(a, p)}\\,g = ${s < 0 ? '-' : ''}${p % 4 === 3 ? 'i' : ''}\\sqrt{${p}}`, 200, 246, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, 'g = \\sqrt{13}', 'pink', undefined, 0], [3, 'u = -1:\\ p - 1', 'blue', undefined, 1], [3, 'u \\ne -1:\\ -1', 'blue', undefined, 1.8], [5, '\\text{sign: always } +', 'green', undefined, 2.8]], { x: 306, y: 40, dy: 44, size: 18 }); notes(g, at, [[2, `g^2 = \\sum_u ${L('u', 'p')} \\sum_t \\zeta^{t(u+1)}`, 'ink', undefined, 0], [4, `g^2 = ${L('-1', 'p')}\\,p`, 'yellow', undefined, 1]], { y: 202, dy: 48, size: 18 });
    }, fade: [1],
  },
  4.12: {
    title: 'Reciprocity from the Gauss sum',
    beats: [
      { say: 'Write $p^* = \\left(\\frac{-1}p\\right)p$, so $g^2 = p^*$. Let $q$ be another odd prime, and calculate mod $q$ with whole combinations of the $\\zeta^t$.' },
      { say: 'First way: $g^{q-1} = (g^2)^{(q-1)/2} = (p^*)^{(q-1)/2} \\equiv \\left(\\frac{p^*}q\\right)$, by Euler\'s criterion. So $g^q \\equiv \\left(\\frac{p^*}q\\right)g$.' },
      { say: 'Second way: mod $q$ a $q$th power goes into each term, $g^q \\equiv \\sum_t \\left(\\frac tp\\right)^q \\zeta^{qt} = \\sum_t \\left(\\frac tp\\right)\\zeta^{qt}$. The walk is taken with the factor $q$.' },
      { say: 'Put $s = qt$: $\\left(\\frac tp\\right) = \\left(\\frac qp\\right)\\left(\\frac sp\\right)$. So this is $\\left(\\frac qp\\right)g$.' },
      { say: 'So $\\left(\\frac{p^*}q\\right)g \\equiv \\left(\\frac qp\\right)g$. Multiply by $g$ and cancel $p^*$, a unit mod $q$. So $q$ divides the difference of two signs, also among whole numbers (lesson 6.2). As $q > 2$, the signs are equal.' },
      { say: 'This is the law again: $\\left(\\frac{p^*}q\\right) = \\left(\\frac{-1}q\\right)^{(p-1)/2}\\left(\\frac pq\\right)$. Choose two primes and compare both walks.' },
    ],
    controls: [chooser('p', '$p$', [5, 7, 11, 13], 3), chooser('q', '$q$', [3, 5, 7, 11, 17, 19], 0)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? [5, 7, 11, 13][Math.round(v.p)] : 13, q = end ? [3, 5, 7, 11, 17, 19][Math.round(v.q)] : 3, ps = p % 4 === 1 ? p : -p; if (end && p === q) { math(g, 'p = q', 200, 110, { size: 22, c: 'red' }); return; }
      const o = end ? 1 : at(2), S = (a) => I(p - 1).map((t) => { const s = leg(t, p), [x, y] = cis((a * t) / p); return [s * x, s * y]; }), s = end ? 20 : 17, one = (c, a, go) => { g.line([[c[0] - 80, c[1]], [c[0] + 80, c[1]]], { c: 'faint', w: 1, o }); g.line([[c[0], c[1] - 80], [c[0], c[1] + 80]], { c: 'faint', w: 1, o }); const e = walk(g, S(a), c, s, { go, o, cols: (i) => hue(leg(i + 1, p)) }); g.dot(c, { c: 'ink', r: 4, o }); g.dot(e, { c: 'pink', r: 6, o: o * clamp(go * 9 - 8) }); };
      if (o > 0) { const y = end ? 94 : 92; one([104, y], 1, 1); one([296, y], q, end ? 1 : at(2)); math(g, '\\zeta^t', 104, y + 92, { size: 16, c: 'soft', o }); math(g, `\\zeta^{${end ? q : 'q'}t}`, 296, y + 92, { size: 16, c: 'soft', o }); }
      if (end) { math(g, `${L(q, p)} = ${leg(q, p)},\\quad ${L(ps, q)} = ${leg(ps, q)}`, 200, 236, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[0, `p^* = ${L('-1', 'p')}\\,p = g^2`, 'ink', 2, 0], [1, `g^q = g \\cdot (p^*)^{(q-1)/2} \\equiv ${L('p^*', 'q')}\\,g`, 'blue', 2, 1]], { y: 70, dy: 60, size: 20 }); notes(g, at, [[2, `g^q \\equiv \\sum_t ${L('t', 'p')}\\zeta^{qt}`, 'ink', 3, 0], [3, `g^q \\equiv ${L('q', 'p')}\\,g`, 'green', 4, 0], [4, `${L('p^*', 'q')} = ${L('q', 'p')}`, 'yellow', undefined, 0]], { y: 236, size: 20 });
    }, fade: [2],
  },
  4.13: {
    title: 'Points on a circle mod p',
    beats: [
      { say: 'How many pairs $(x, y)$ mod $p$ satisfy $x^2 + y^2 = 1$? For $p = 7$ there are $8$.' },
      { say: 'Count by $u = x^2$, $1 - u = y^2$. The equation $x^2 = u$ has $1 + \\left(\\frac up\\right)$ solutions. So $N = \\sum_u \\left(1 + \\left(\\frac up\\right)\\right)\\left(1 + \\left(\\frac{1-u}p\\right)\\right)$.' },
      { say: 'Multiply out. The ones give $p$. Each single symbol, summed over all $u$, gives $0$. What is left is $\\sum_u \\left(\\frac{u(1-u)}p\\right)$.' },
      { say: '$u(1 - u) = -u(u - 1)$. By lesson 4.2 the sum of $\\left(\\frac{u(u-1)}p\\right)$ is $-1$. So $N = p - \\left(\\frac{-1}p\\right)$.' },
      { say: 'For $ax^2 + by^2 = c$ (none of them $0$) the same count gives $p - \\left(\\frac{-ab}p\\right)$. The right side $c$ does not matter.' },
      { say: 'Choose $p$ and the coefficient $b$ in $x^2 + by^2 = 1$.' },
    ],
    controls: [chooser('p', '$p$', OP.slice(0, 7), 3), slider('b', '$b$', 1, 6, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? OP[Math.round(v.p)] : 7, b = end ? v.b : 1, s = Math.min(24, 186 / p), x0 = 20, y0 = 196; let N = 0; range(p).forEach((x) => range(p).forEach((y) => { const on = mod(x * x + b * y * y - 1, p) === 0; if (on) N++; const c = [x0 + s * (x + 0.5), y0 - s * (y + 0.5)], t = end ? 1 : clamp(at(0) * (p + 1) - x); g.dot(c, { c: on ? 'yellow' : 'faint', r: on ? s * 0.36 : Math.min(3, s * 0.2), o: t }); })); g.rect(x0, y0 - s * p, s * p, s * p, { c: 'soft', w: 1, fill: 0, o: end ? 1 : at(0) });
      if (end) { math(g, `N = ${N}`, 306, 70, { size: 23, c: 'yellow' }); if (b % p) math(g, `${p} - ${L(-b, p)} = ${p - leg(-b, p)}`, 306, 124, { size: 19 }); else math(g, `${p} \\mid ${b}`, 306, 124, { size: 19, c: 'red' }); return; }
      notes(g, at, [[0, 'N = 8', 'yellow', undefined, 0], [1, `x^2 = u:\\ 1 + ${L('u', 'p')}`, 'blue', undefined, 1]], { x: 294, y: 50, dy: 46, size: 18 }); notes(g, at, [[2, `N = p + \\sum_u ${L('u(1-u)', 'p')}`, 'ink', undefined, 0], [3, `N = p - ${L('-1', 'p')}`, 'yellow', undefined, 1]], { x: 294, y: 146, dy: 44, size: 18 }); notes(g, at, [[4, `ax^2 + by^2 = c:\\quad N = p - ${L('-ab', 'p')}`, 'green']], { y: 240, size: 20 });
    },
  },
  4.14: {
    title: 'Jacobi sums and a cubic',
    beats: [
      { say: 'Now $x^3 + y^3 = 1$ mod $p$, with $p \\equiv 1 \\pmod 3$. In place of the sign we need a cubic character: $\\chi(g^k) = \\omega^k$ with $\\omega = e^{2\\pi i/3}$, and $\\chi(0) = 0$. Three colours.' },
      { say: '$x^3 = u$ has $1 + \\chi(u) + \\chi^2(u)$ solutions: $3$ if $u$ is a cube, otherwise $1 + \\omega + \\omega^2 = 0$.' },
      { say: 'Multiply out as before. The terms are Jacobi sums $J(\\chi, \\psi) = \\sum_u \\chi(u)\\psi(1 - u)$. With $\\chi$ and $\\chi^2$: $J(\\chi, \\chi^2) = \\sum_u \\chi\\left(\\frac u{1-u}\\right) = -\\chi(-1) = -1$, for $-1 = (-1)^3$ is a cube.' },
      { say: 'So $N = p - 2 + J + \\bar J$ with $J = J(\\chi, \\chi)$. This $J$ is a point $a + b\\omega$ of the triangular lattice.' },
      { say: 'And $|J| = \\sqrt p$: for Gauss sums $g(\\chi) = \\sum \\chi(t)\\zeta^t$ one finds $g(\\chi)^2 = J\\,g(\\chi^2)$, and each of them has length $\\sqrt p$, as in lesson 4.11.' },
      { say: 'So $|N - (p - 2)| \\le 2\\sqrt p$. For $p = 7$: $J = 2 + 3\\omega$ (or its mirror image), $J + \\bar J = 1$ and $N = 6$.' },
      { say: 'Choose $p$. The pink point $J$ always lies on the circle of radius $\\sqrt p$.' },
    ],
    controls: [chooser('p', '$p$', [7, 13, 19, 31, 37, 43], 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [7, 13, 19, 31, 37, 43][Math.round(v.p)] : 7, G = { 7: 3, 13: 2, 19: 2, 31: 3, 37: 2, 43: 3 }[p], ind = {}; let y = 1; for (let k = 0; k < p - 1; k++) { ind[y] = k % 3; y = (y * G) % p; } const cnt = [0, 0, 0]; for (let u = 2; u < p; u++) cnt[(ind[u] + ind[mod(1 - u, p)]) % 3]++; const a = cnt[0] - cnt[2], b = cnt[1] - cnt[2], X = a - b / 2, Y = (b * Math.sqrt(3)) / 2, N = p - 2 + 2 * X, o1 = end ? 0 : 1 - at(3), o2 = end ? 1 : at(3);
      if (o1 > 0) { I(6).forEach((u) => node(g, u, [60 + 56 * (u - 1), 40], { r: 18, c: ['yellow', 'blue', 'pink'][ind[u]], size: 17, fill: 0.5, o: o1 * clamp(at(0) * 7 - u + 1) })); word(g, 'yellow 1, blue ω, pink ω²', 200, 80, { size: 14, c: 'soft', o: o1 * at(0) }); }
      if (o2 > 0) { const s = Math.min(24, 92 / Math.sqrt(p)), c = [130, 108]; for (let i = -12; i <= 12; i++) for (let j = -14; j <= 14; j++) { const q = [c[0] + s * (i - j / 2), c[1] - (s * j * Math.sqrt(3)) / 2]; if (Math.hypot(q[0] - c[0], q[1] - c[1]) < s * Math.sqrt(p) + 3) g.dot(q, { c: 'soft', r: 1.8, o: o2 * 0.7 }); } g.circle(c, s * Math.sqrt(p), { c: 'yellow', w: 2, o: end ? 1 : at(4) }); g.line([c, [c[0] + s * X, c[1] - s * Y]], { c: 'pink', w: 2.5, o: o2 }); g.dot([c[0] + s * X, c[1] - s * Y], { c: 'pink', r: 6, o: o2 }); g.dot([c[0] + s * X, c[1] + s * Y], { c: 'pink', r: 5, ring: true, w: 2, o: o2 }); }
      if (end) { math(g, `J = ${a} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\omega`, 316, 70, { size: 19, c: 'pink' }); math(g, `J + \\bar J = ${2 * X}`, 316, 114, { size: 18 }); math(g, `N = ${p - 2} ${X < 0 ? '-' : '+'} ${Math.abs(2 * X)} = ${N}`, 200, 242, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, 'x^3 = u:\\ 1 + \\chi(u) + \\chi^2(u)', 'ink', 3, 0], [2, 'J(\\chi, \\psi) = \\sum_u \\chi(u)\\psi(1 - u)', 'blue', 3, 1], [2, 'J(\\chi, \\chi^2) = -1', 'blue', 3, 2]], { y: 126, dy: 46, size: 19 }); notes(g, at, [[4, '|J| = \\sqrt p', 'yellow', undefined, 0], [5, 'J + \\bar J = 1', 'pink', undefined, 1]], { x: 316, y: 80, dy: 44, size: 18 }); notes(g, at, [[3, 'N = p - 2 + J + \\bar J', 'green', 5, 0], [5, 'N = 7 - 2 + 1 = 6', 'yellow', undefined, 0]], { y: 240, size: 20 });
    }, fade: [3],
  },
  4.15: {
    title: 'Finding square roots',
    beats: [
      { say: 'We know that $a$ is a square mod $p$. How do we find a root? For $p \\equiv 3 \\pmod 4$ take $x = a^{(p+1)/4}$. Then $x^2 = a^{(p+1)/2} = a \\cdot a^{(p-1)/2} = a$.' },
      { say: 'For $p \\equiv 1 \\pmod 4$ write $p - 1 = 2^sm$ with $m$ odd, and start with $x = a^{(m+1)/2}$. Then $x^2 = a \\cdot t$ with an error $t = a^m$.' },
      { say: 'The error $t$ lies in the group of elements of order $2^k$, a circle with $2^s$ places. As $a$ is a square, $t$ stands on an even place.' },
      { say: 'Take a non-residue $z$ and $c = z^m$: it goes round this circle in single steps. Multiply $x$ by a power of $c$, and $t$ by its square, so that $t$ moves closer to $1$.' },
      { say: 'Each round at least halves the order of $t$. After at most $s - 1$ rounds $t = 1$, and $x^2 = a$. This is the method of Tonelli and Shanks.' },
      { say: '$p = 17$: the circle has $16$ places. Choose a square $a$: its error, and the correction that brings it home.' },
    ],
    controls: [chooser('a', '$a$', [1, 2, 4, 8, 9, 13, 15, 16], 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, c = [118, 116], R = 86, p = 17, z = 3, pow = range(16, (k) => pw(z, k, p)), a = end ? [1, 2, 4, 8, 9, 13, 15, 16][Math.round(v.a)] : 13, k0 = pow.indexOf(a), o = end ? 1 : at(2), home = end ? 1 : at(4);
      notes(g, at, [[0, 'p \\equiv 3 \\pmod 4:\\quad x = a^{(p+1)/4}', 'yellow', 2, 0], [0, 'x^2 = a \\cdot a^{(p-1)/2} = a', 'ink', 2, 1], [1, 'p - 1 = 2^sm:\\quad x = a^{(m+1)/2}', 'blue', 2, 2.2], [1, 'x^2 = a \\cdot t,\\quad t = a^m', 'ink', 2, 3.2]], { y: 50, dy: 46, size: 19 });
      if (o > 0) { const P = clock(g, 16, c, R, { r: 13, o, look: (k) => ({ name: pow[k], c: k === 0 ? 'green' : k === k0 ? 'red' : k % 2 ? 'soft' : 'yellow', fill: k === 0 || k === k0 ? 0.7 : k % 2 ? 0.05 : 0.25 }) }); if (!end && at(3) > 0 && at(4) === 0) range(4).forEach((k) => link(g, P[k], P[k + 1], { gap: 8, bend: 22, c: 'pink', o: clamp(at(3) * 5 - k) })); if (home > 0 && k0) { const far = 16 - k0; link(g, P[k0], P[0], { gap: 14, bend: k0 >= 8 ? 24 : 24, c: 'pink', w: 3, upto: home }); void far; } }
      if (end) { const x = pow[mod(k0 / 2, 16)]; math(g, `x = ${a}^{(1+1)/2} = ${a}`, 308, 50, { size: 17 }); math(g, `t = ${a} = 3^{${k0}}`, 308, 92, { size: 18, c: 'red' }); math(g, `t \\cdot 3^{${(16 - k0) % 16}} = 1`, 308, 134, { size: 18, c: 'pink' }); math(g, `x = ${a} \\cdot 3^{${((16 - k0) % 16) / 2}} \\equiv ${(a * pw(3, ((16 - k0) % 16) / 2, 17)) % 17}`, 200, 240, { size: 19, c: 'yellow' }); math(g, `${(a * pw(3, ((16 - k0) % 16) / 2, 17)) % 17}^2 \\equiv ${a} \\pmod{17}`, 200, 274, { size: 19 }); void x; return; }
      notes(g, at, [[2, '2^s \\text{ places}', 'soft', undefined, 0], [2, 't: \\text{ even place}', 'red', undefined, 1], [3, 'c = z^m', 'pink', undefined, 2]], { x: 310, y: 60, dy: 42, size: 18 }); notes(g, at, [[3, 'x \\to x \\cdot c^j,\\quad t \\to t \\cdot c^{2j}', 'pink', undefined, 0], [4, 't = 1 \\ \\Rightarrow\\ x^2 = a', 'yellow', undefined, 1]], { y: 242, dy: 34, size: 19 });
    }, fade: [2],
  },
  4.16: {
    title: 'Roots mod n know its factors',
    beats: [
      { say: 'Prime powers: for odd $p \\nmid a$ a root mod $p$ lifts to exactly one mod $p^k$ (Hensel). So there are $2$ roots or none.' },
      { say: 'For $2^k$ with $k \\ge 3$: odd squares are $\\equiv 1 \\pmod 8$. There are $2^{k-1}$ units, and $4$ of them share a square ($\\pm x$ and $\\pm x + 2^{k-1}$). So $2^{k-3}$ squares: all numbers $\\equiv 1 \\pmod 8$.' },
      { say: 'Now $n = pq$, here $35$. By the remainder theorem a root mod $n$ is a pair of roots. Two times two gives four: $x^2 \\equiv 4$ has the roots $2, 12, 23, 33$.' },
      { say: 'Two roots with $x \\not\\equiv \\pm y$ reveal the factors: $n \\mid (x - y)(x + y)$, but $n$ divides neither. So $\\gcd(x - y, n)$ is $p$ or $q$. Here $\\gcd(12 - 2, 35) = 5$.' },
      { say: 'So a machine that finds square roots mod $n$ also factors $n$: choose $y$ at random, give it $y^2$. It cannot know which root we had. With probability at least $\\frac12$ its answer splits $n$.' },
      { say: 'Conversely with $p$ and $q$ known, roots are easy. So both tasks are equally hard. Choose $n$ and $y$.' },
    ],
    controls: [chooser('n', '$n$', [15, 21, 33, 35, 55, 65, 77], 3), slider('y', '$y$', 1, 30, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? [15, 21, 33, 35, 55, 65, 77][Math.round(v.n)] : 35, y = end ? v.y : 2, a = (y * y) % n, R = range(n).filter((x) => (x * x) % n === a), o = end ? 1 : at(2), [p, q] = factor(n).map((x) => x[0]);
      notes(g, at, [[0, 'x^2 \\equiv a \\pmod{p^k}:\\ 2 \\text{ or } 0', 'yellow', 2], [1, 'x^2 \\equiv a \\pmod{2^k},\\ k \\ge 3', 'blue', 2], [1, '4 \\text{ roots if } a \\equiv 1 \\pmod 8,\\ \\text{else } 0', 'blue', 2]], { y: 60, dy: 52, size: 20 });
      if (o > 0) { const X = (x) => 26 + (348 * x) / n; g.line([[X(0), 90], [X(n), 90]], { c: 'soft', w: 1.5, o }); word(g, '0', X(0), 112, { size: 13, c: 'soft', o }); word(g, String(n), X(n), 112, { size: 13, c: 'soft', o }); R.forEach((x, i) => { const pair = x === y % n || x === mod(-y, n); g.dot([X(x), 90], { c: pair ? 'yellow' : 'pink', r: 9, o: o * clamp((end ? 1 : at(2)) * 5 - i) }); const near = R[i + 1] - x < n / 14 ? -9 : x - R[i - 1] < n / 14 ? 9 : 0; word(g, String(x), X(x) + near, 68, { size: 15, c: pair ? 'yellow' : 'pink', o }); }); }
      if (end) { const x = R.find((x) => x !== y % n && x !== mod(-y, n)); if (gcd(y, n) > 1) math(g, `\\gcd(${y}, ${n}) = ${gcd(y, n)}`, 200, 190, { size: 20, c: 'yellow' }); else { math(g, `x^2 \\equiv ${a} \\pmod{${n}}`, 200, 160, { size: 19 }); math(g, `\\gcd(${x} ${x > y ? '-' : '+'} ${y}, ${n}) = ${gcd(x > y ? x - y : x + y, n)}`, 200, 206, { size: 21, c: 'yellow' }); math(g, `${n} = ${p} \\cdot ${q}`, 200, 246, { size: 18, c: 'soft' }); } return; }
      notes(g, at, [[2, '35 = 5 \\cdot 7,\\quad x^2 \\equiv 4:\\ 2 \\cdot 2 \\text{ roots}', 'ink', undefined, 0], [3, '\\gcd(12 - 2, 35) = 5,\\quad \\gcd(12 + 2, 35) = 7', 'yellow', undefined, 1], [4, 'P(x \\not\\equiv \\pm y) \\ge \\tfrac12', 'pink', undefined, 2]], { y: 150, dy: 44, size: 19 });
    }, fade: [2],
  },
  4.17: {
    title: 'How residues are spread',
    beats: [
      { say: 'Let $n$ be the smallest non-residue mod $p$. It cannot be large. Take the first multiple of $n$ beyond $p$: $mn = p + r$ with $0 < r < n$.' },
      { say: '$r < n$ is a residue. So $mn \\equiv r$ is one, and $m$ must be a non-residue. So $m \\ge n$. Then $n(n - 1) \\le (m - 1)n < p$, which gives $n < \\sqrt p + 1$.' },
      { say: 'How far can a block of consecutive numbers prefer one colour? Let $S = \\sum_{t = M+1}^{M+N} \\left(\\frac tp\\right)$. Pólya and Vinogradov: $|S| < \\sqrt p\\log p$ for every block.' },
      { say: 'Proof: $\\left(\\frac tp\\right)g = \\sum_a \\left(\\frac ap\\right)\\zeta^{at}$ (lesson 4.11). Add over the block: $g \\cdot S = \\sum_a \\left(\\frac ap\\right) \\sum_t \\zeta^{at}$.' },
      { say: 'The inner sum is geometric, of size at most $\\frac{1}{|\\sin(\\pi a/p)|} \\le \\frac p{2a}$ for $a < \\frac p2$. Add over $\\pm a$. Now $\\frac1a < \\log\\frac{2a+1}{2a-1}$, and for $a < \\frac p2$ these logarithms add up to $\\log p$.' },
      { say: 'Choose $p$. The curve is the sum from $1$ to $t$. The dashed lines are at $\\pm\\sqrt p\\log p$ or at the edge of the picture.' },
    ],
    controls: [chooser('p', '$p$', [23, 43, 61, 71, 101, 131, 163, 199], 3)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? [23, 43, 61, 71, 101, 131, 163, 199][Math.round(v.p)] : 71, o = end ? 1 : at(2) * (1 - at(3)), o1 = end ? 0 : 1 - at(2);
      if (o1 > 0) { const w = 34; I(22).forEach((k) => { const s = leg(k, 71), x = 13 + w * ((k - 1) % 11), y = 30 + 40 * Math.floor((k - 1) / 11), t = clamp(at(0) * 23 - k); g.rect(x + 1, y, w - 2, 32, { c: hue(s), w: k === 7 ? 3 : 1, fill: s > 0 ? 0.35 : 0.5, o: o1 * t }); word(g, String(k), x + w / 2, y + 16, { size: 15, o: o1 * t }); }); math(g, 'p = 71:\\ n = 7,\\quad 11 \\cdot 7 = 71 + 6', 200, 140, { size: 18, o: o1 * at(0) }); math(g, 'm \\ge n \\ \\Rightarrow\\ n(n - 1) < p', 200, 190, { size: 20, c: 'yellow', o: o1 * at(1) }); }
      if (o > 0) { let S = 0, hi = 0; const pts = [[0, 0]]; I(p - 1).forEach((t) => { S += leg(t, p); hi = Math.max(hi, Math.abs(S)); pts.push([t, S]); }); const B = Math.sqrt(p) * Math.log(p), top = Math.min(B, 3 * hi), Y = (s) => 105 - (90 * s) / top, X = (t) => 26 + (350 * t) / p; g.line([[X(0), Y(0)], [X(p), Y(0)]], { c: 'soft', w: 1.2, o }); [1, -1].forEach((e) => g.line([[X(0), Y(e * top)], [X(p), Y(e * top)]], { c: 'red', w: 1.5, dash: [6, 5], o })); g.line(pts.map(([t, s]) => [X(t), Y(s)]), { c: 'yellow', w: 2.5, o, upto: end ? 1 : at(2) }); if (end) { math(g, `\\max |S| = ${hi},\\quad \\sqrt{${p}}\\log ${p} \\approx ${B.toFixed(1)}`, 200, 228, { size: 18, c: 'yellow' }); const n = I(p).find((k) => leg(k, p) === -1); math(g, `\\text{smallest non-residue: } ${n} < ${(Math.sqrt(p) + 1).toFixed(1)}`, 200, 262, { size: 17, c: 'blue' }); return; } }
      notes(g, at, [[2, '|S| < \\sqrt p\\,\\log p', 'yellow', 3, 2.6], [3, `g \\cdot S = \\sum_a ${L('a', 'p')} \\sum_t \\zeta^{at}`, 'ink', undefined, 0], [4, '\\left|\\sum_t \\zeta^{at}\\right| \\le \\tfrac1{\\sin(\\pi a/p)} \\le \\tfrac p{2a}', 'blue', undefined, 1], [4, '\\sqrt p\\,|S| \\le p\\sum_{a < p/2} \\tfrac1a < p\\log p', 'yellow', undefined, 2]], { y: 70, dy: 62, size: 20 });
    }, fade: [2],
  },
  4.18: {
    title: 'When is 2 a fourth power',
    beats: [
      { say: 'Fourth powers are harder. One easy case: $x^4 \\equiv -4$. Since $x^4 + 4 = ((x + 1)^2 + 1)((x - 1)^2 + 1)$, for odd $p$ it is solvable exactly if $-1$ is a square: $p \\equiv 1 \\pmod 4$.' },
      { say: 'And $2$? Let $p \\equiv 1 \\pmod 4$. In chapter 5 we write $p = a^2 + b^2$ with $a$ odd. Take $a, b > 0$, and let $f \\equiv \\frac ba$. Then $f^2 \\equiv -1$.' },
      { say: 'Two Jacobi symbols. $\\left(\\frac ap\\right) = \\left(\\frac pa\\right) = \\left(\\frac{b^2}a\\right) = 1$. And $2p = (a + b)^2 + (a - b)^2$, so $\\left(\\frac{a+b}p\\right) = \\left(\\frac p{a+b}\\right) = \\left(\\frac 2{a+b}\\right)$.' },
      { say: 'Now $(a + b)^2 \\equiv 2ab \\equiv 2a^2f$. Raise to the power $\\frac{p-1}4$: $\\left(\\frac{a+b}p\\right) \\equiv 2^{(p-1)/4} \\cdot 1 \\cdot f^{(p-1)/4}$.' },
      { say: 'The left side is $(-1)^{((a+b)^2 - 1)/8} = f^{((a+b)^2-1)/4} = f^{(p - 1 + 2ab)/4}$. Compare: $2^{(p-1)/4} \\equiv f^{ab/2}$.' },
      { say: '$f$ has order $4$ and $a$ is odd. So $2$ is a fourth power mod $p$ exactly if $8 \\mid b$: if $p = a^2 + 64c^2$. The first ones are $73, 89, 113$.' },
      { say: 'Choose $p$. Its point $(a, b)$ tells the answer.' },
    ],
    controls: [chooser('p', '$p$', [5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97, 101, 113, 137], 8)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = [5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97, 101, 113, 137][Math.round(v.p)], a = I(12).find((k) => k % 2 && Number.isInteger(Math.sqrt(p - k * k))), b = Math.sqrt(p - a * a), P = (x, y) => [40 + 17 * y, 186 - 14 * x]; g.line([P(0, 0), P(0, 11)], { c: 'soft', w: 1.5 }); g.line([P(0, 0), P(12, 0)], { c: 'soft', w: 1.5 }); [2, 4, 6, 8, 10].forEach((y) => { g.line([P(0, y), P(12, y)], { c: y === 8 ? 'green' : 'faint', w: y === 8 ? 3 : 1 }); word(g, String(y), P(0, y)[0], 202, { size: 13, c: 'soft' }); }); g.dot(P(a, b), { c: 'pink', r: 8 }); math(g, `${p} = ${a}^2 + ${b}^2`, 310, 60, { size: 20 }); const x = range(p).find((t) => pw(t, 4, p) === 2 % p); math(g, x === undefined ? '8 \\nmid b' : '8 \\mid b', 310, 104, { size: 19, c: x === undefined ? 'red' : 'green' }); math(g, x === undefined ? 'x^4 \\equiv 2 \\text{ has no solution}' : `${x}^4 \\equiv 2 \\pmod{${p}}`, 200, 242, { size: 20, c: x === undefined ? 'red' : 'yellow' }); return; }
      notes(g, at, [[0, 'x^4 + 4 = ((x+1)^2 + 1)((x-1)^2 + 1)', 'soft', 2, 0], [1, 'p = a^2 + b^2,\\quad f \\equiv \\tfrac ba,\\quad f^2 \\equiv -1', 'ink', undefined, 1], [2, `${L('a', 'p')} = 1,\\quad ${L('a+b', 'p')} = ${L('2', 'a+b')}`, 'blue', undefined, 0], [3, `${L('a+b', 'p')} \\equiv 2^{(p-1)/4} f^{(p-1)/4}`, 'green', undefined, 2], [4, '2^{(p-1)/4} \\equiv f^{ab/2}', 'yellow', undefined, 3], [5, 'x^4 \\equiv 2 \\text{ solvable} \\iff 8 \\mid b', 'pink', undefined, 4]], { y: 36, dy: 52, size: 19 });
    },
  },
  4.19: {
    title: 'Squares modulo every prime',
    beats: [
      { say: 'If a whole number $a$ is a square modulo every prime, is it a square? Yes. We show: a non-square $a$ has a prime $p$ with $\\left(\\frac ap\\right) = -1$.' },
      { say: 'Example $a = 15$. Choose $n$ with $n \\equiv 1 \\pmod 8$, $n \\equiv 1 \\pmod 3$ and $n \\equiv 2 \\pmod 5$, a non-residue. Then $\\left(\\frac{15}n\\right) = \\left(\\frac n3\\right)\\left(\\frac n5\\right) = 1 \\cdot (-1) = -1$.' },
      { say: 'The Jacobi symbol is a product over the primes of $n$. So one prime factor $p$ of $n$ has $\\left(\\frac{15}p\\right) = -1$. (You prove it for other odd $a$ in practice. For $-b$ or $\\pm 2b$ the class of $n$ mod $8$ helps.)' },
      { say: 'For polynomials it is different. $f = (x^2 - 13)(x^2 - 17)(x^2 - 221)$ has no whole root. But it has a root modulo every prime.' },
      { say: 'For $p \\ne 13, 17$: $\\left(\\frac{13}p\\right)\\left(\\frac{17}p\\right) = \\left(\\frac{221}p\\right)$, and three signs with product $1$ cannot all be $-1$. Also $17 \\equiv 2^2 \\pmod{13}$ and $13 \\equiv 8^2 \\pmod{17}$.' },
      { say: 'The roots lift to all powers, for $2$ because $17 \\equiv 1 \\pmod 8$. So there is a root mod every $n$. Choose a modulus and see which factor gives it.' },
    ],
    controls: [slider('n', '$n$', 2, 60, 1, 24)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const n = v.n, A = [13, 17, 221], f = (x) => A.reduce((s, a) => (s * mod(x * x - a, n)) % n, 1), x = range(n).find((t) => f(t) === 0); boxes(g, [A.map((a) => `x² − ${a}`), A.map((a) => mod(x * x - a, n))], { x: 50, y: 56, w: 100, h: 38, size: 17, look: (i, j) => ({ c: i ? 'yellow' : 'soft', fill: i ? 0.3 : 0.1, o: j < 3 ? 1 : 0 }) }); math(g, `x = ${x}:\\quad f(${x}) \\equiv 0 \\pmod{${n}}`, 200, 176, { size: 21, c: 'yellow' }); const one = A.find((a) => mod(x * x - a, n) === 0); math(g, one ? `${x}^2 \\equiv ${one} \\pmod{${n}}` : '\\text{several factors together}', 200, 220, { size: 18, c: 'soft' }); return; }
      const o = at(3); notes(g, at, [[0, 'a \\ne \\square \\ \\Rightarrow\\ \\exists\\, p:\\ ' + L('a', 'p') + ' = -1', 'yellow', 3], [1, 'n \\equiv 1\\ (8),\\ n \\equiv 1\\ (3),\\ n \\equiv 2\\ (5)', 'ink', 3], [1, `${L('15', 'n')} = ${L('n', '3')}${L('n', '5')} = -1`, 'blue', 3], [2, 'n = 97:\\ ' + L('15', '97') + ' = -1', 'green', 3]], { y: 50, dy: 56, size: 19 });
      if (o > 0) { const ps = [2, 3, 5, 7, 11, 19, 23, 29, 31, 37], r = (a, p) => (p === 2 ? 1 : leg(a, p)); boxes(g, [['', ...ps], ...[13, 17, 221].map((a) => [a, ...ps.map((p) => (r(a, p) > 0 ? '+' : '−'))])], { x: 24, y: 24, w: 32, h: 32, size: 15, o, look: (i, j) => ({ c: i && j ? hue(r([13, 17, 221][i - 1], ps[j - 1])) : 'soft', fill: i && j ? 0.45 : 0.08, w: i || j ? 1.2 : 0, o: clamp(at(3) * 12 - j) }) }); } notes(g, at, [[3, '(x^2 - 13)(x^2 - 17)(x^2 - 221)', 'ink', undefined, 0], [4, `${L(13, 'p')}${L(17, 'p')}${L(221, 'p')} = 1`, 'yellow', undefined, 1]], { y: 186, dy: 48, size: 20 });
    }, fade: [3],
  },
  4.21: {
    title: 'Residues in the first half',
    beats: [
      { say: 'Fold the numbers $1, \\dots, p - 1$ in the middle: $a$ stands over $p - a$. For $p = 13 \\equiv 1 \\pmod 4$ both always have the same colour. So each half has $\\frac{p-1}4$ residues.' },
      { say: 'For $p = 23 \\equiv 3 \\pmod 4$ the colours are opposite, since $-1$ is a non-residue. So a residue in one half means a non-residue in the other.' },
      { say: 'Let $N$ be the number of non-residues in the first half, here $4$. The half has $\\frac{p-1}2$ numbers, an odd number. So the two colours can never be equally many.' },
      { say: 'The parity of $N$ decides a factorial. Let $h = \\frac{p-1}2$. Wilson gives $(h!)^2 \\equiv (-1)^{h+1} = 1$, so $h! \\equiv \\pm 1$.' },
      { say: 'Now $1$ is a residue and $-1$ is not. So $h! \\equiv \\left(\\frac{h!}p\\right)$, and this symbol is the product over the first half: $(-1)^N$.' },
      { say: 'Dirichlet proved that the residues always win in the first half. His proof counts classes of ideals (chapter 8) with infinite series. We do not prove it here.' },
      { say: 'Choose $p$. The top row is the first half.' },
    ],
    controls: [chooser('p', '$p$', [7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], 5)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47][Math.round(v.p)] : at(1) > 0 ? 23 : 13, h = (p - 1) / 2, w = Math.min(48, 372 / h), x0 = 200 - (w * h) / 2, H = Math.min(34, w + 6), o = end ? 1 : at(1) > 0 ? at(1) : at(0); I(h).forEach((a) => [a, p - a].forEach((x, i) => { const s = leg(x, p); g.rect(x0 + w * (a - 1) + 1, 34 + (H + 8) * i, w - 2, H, { c: hue(s), w: 1.2, fill: s > 0 ? 0.35 : 0.5, o }); word(g, String(x), x0 + w * (a - 0.5), 34 + (H + 8) * i + H / 2, { size: Math.min(16, w * 0.62), o }); }));
      const N = I(h).filter((a) => leg(a, p) < 0).length, f = I(h).reduce((s, a) => (s * a) % p, 1);
      if (end) { math(g, `\\text{first half: } ${h - N} \\text{ residues, } ${N} \\text{ non-residues}`, 200, 158, { size: 18, c: 'yellow' }); math(g, `p \\equiv ${p % 4} \\pmod 4`, 200, 198, { size: 18, c: 'soft' }); math(g, `${h}! \\equiv ${f === p - 1 ? -1 : f} \\pmod{${p}}`, 200, 240, { size: 20 }); return; }
      notes(g, at, [[0, '\\left(\\tfrac{-1}{13}\\right) = 1:\\ 3 + 3', 'yellow', 1, 0], [1, '\\left(\\tfrac{-1}{23}\\right) = -1', 'blue', 3, 0], [2, '7 \\text{ against } N = 4', 'yellow', 5, 1], [3, '11! \\equiv \\pm 1', 'ink', undefined, 0], [4, '11! \\equiv (-1)^4 = 1 \\pmod{23}', 'green', undefined, 2], [5, '\\text{residues} > \\text{non-residues}', 'yellow', undefined, 1]], { y: 146, dy: 44, size: 19 });
    }, fade: [1],
  },
  '4.20': {
    title: 'The symbol as the sign of a shuffle',
    beats: [
      { say: 'Multiplication by $a$ shuffles the residues mod $p$. Here $p = 7$ and $a = 3$: $0 \\to 0$, $1 \\to 3$, $2 \\to 6$, and so on.' },
      { say: 'A shuffle is even or odd: count the pairs of strands that cross (three through one point make three pairs). Zolotarev: the sign of this shuffle is $\\left(\\frac ap\\right)$.' },
      { say: 'Proof: let $a = g^k$ with a primitive root $g$. Multiplication by $g$ runs through all units in one cycle of length $p - 1$.' },
      { say: 'A cycle of even length is an odd shuffle: it is made from $p - 2$ swaps. So multiplication by $g$ has the sign $-1$.' },
      { say: 'Doing it $k$ times has the sign $(-1)^k$. And this is $\\left(\\frac{g^k}p\\right)$, as in lesson 4.1.' },
      { say: 'Choose $p$ and $a$ and compare the parity of the crossings with the symbol.' },
    ],
    controls: [chooser('p', '$p$', [3, 5, 7, 11, 13], 3), slider('a', '$a$', 1, 12, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? [3, 5, 7, 11, 13][Math.round(v.p)] : 7, a = end ? v.a : 3, X = (i) => 36 + (328 * i) / (p - 1), y0 = 34, y1 = 150, o = end ? 1 : 1 - at(2); if (a % p === 0) { math(g, `${p} \\mid ${a}:\\ \\text{no shuffle}`, 200, 110, { size: 20, c: 'red' }); return; }
      const f = range(p, (x) => (a * x) % p); let cr = 0; f.forEach((y, i) => f.slice(i + 1).forEach((z) => { if (y > z) cr++; })); if (o > 0) { f.forEach((y, i) => { const go = end ? 1 : clamp(at(0) * (p + 1) - i); g.line([[X(i), y0 + 12], [X(i) + (X(y) - X(i)) * go, y0 + 12 + (y1 - y0 - 24) * go]], { c: i ? 'blue' : 'soft', w: 2.5, o }); word(g, String(i), X(i), y0, { size: 15, o }); word(g, String(i), X(i), y1, { size: 15, o }); }); if (end || at(1) > 0) f.forEach((y, i) => f.forEach((z, j) => { if (j > i && y > z) { const t = (j - i) / (j - i + y - z); g.dot([X(i) + (X(y) - X(i)) * t, y0 + 12 + (y1 - y0 - 24) * t], { c: 'pink', r: 4, o: o * (end ? 1 : at(1)) }); } })); }
      if (end) { math(g, `${cr}\\text{ crossings},\\quad ${L(a, p)} = ${leg(a, p)}`, 200, 206, { size: 21, c: hue(leg(a, p)) }); return; }
      notes(g, at, [[1, `${cr}\\text{ crossings}:\\ \\text{odd},\\quad ${L(3, 7)} = -1`, 'pink', 2, 0]], { y: 200, size: 19 }); const o2 = at(2); if (o2 > 0) { const u = range(6, (k) => pw(3, k, 7)), P = clock(g, 6, [120, 112], 74, { r: 16, size: 16, o: o2, look: (k) => ({ name: u[k], c: 'yellow', fill: 0.4 }) }); range(6).forEach((k) => link(g, P[k], P[(k + 1) % 6], { gap: 18, bend: 8, c: 'pink', o: clamp(at(2) * 7 - k) })); } notes(g, at, [[2, 'x \\to gx', 'pink', undefined, 0], [3, 'p - 1 \\text{ even}:\\ \\text{sign } -1', 'blue', undefined, 1], [4, 'g^k:\\ (-1)^k', 'yellow', undefined, 2]], { x: 300, y: 64, dy: 48, size: 18 });
    }, fade: [2],
  },
};
