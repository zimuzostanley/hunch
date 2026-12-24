// Chapter 8, second part: arithmetic of ideals, prime and maximal ideals, the spectrum of Z[x], the Chinese remainder theorem.
import { HUES, clamp, during, gcd, hasse, hud, lerp, link, math, mod, node, range, rowC, slider, word } from './lib.js';
const lcm = (a, b) => (a * b) / gcd(a, b), PR = [2, 3, 5, 7, 11, 13];
/** Multiples of d on a number line from 0 to top. */
const line = (g, d, y, c, name, top, o = 1) => { hud(g); g.line([[60, y], [380, y]], { c: 'faint', w: 2, o }); range(Math.floor(top / d) + 1, (i) => g.dot([60 + (320 * i * d) / top, y], { c, r: 5, o })); math(g, name, 30, y, { size: 16, c, o }); };
const factorsOf = (n) => { const o = []; for (let p = 2; n > 1; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };

export default {
  8.5: {
    title: 'Adding and multiplying ideals',
    beats: [
      { say: 'Two ideals of $\\mathbb Z$: the multiples of $4$ and the multiples of $6$. In $\\mathbb Z$ every ideal is of this kind, $(n)$.' },
      { say: 'The intersection $I \\cap J$: what lies in both. These are the multiples of $12$, the lcm.' },
      { say: 'The sum $I + J$: all $x + y$ with $x \\in I$, $y \\in J$. For example $6 - 4 = 2$. These are the multiples of $2$, the gcd.' },
      { say: 'The product $IJ$: all sums of products $xy$. Here the multiples of $24$. Always $IJ \\subseteq I \\cap J$, but they need not be equal.' },
      { say: 'They are equal if $I + J = R$: write $1 = x + y$. Then for $z$ in both, $z = zx + zy$, and both terms lie in $IJ$.' },
      { say: 'Choose two numbers. When are the two lower lines the same?' },
    ],
    controls: [slider('a', '$I = (a)$', 2, 12, 1, 4), slider('b', '$J = (b)$', 2, 12, 1, 9)],
    draw(g, at, v) {
      const end = at(5) > 0, a = end ? v.a : 4, b = end ? v.b : 6, d = gcd(a, b), m = lcm(a, b), top = Math.max(24, end ? a * b : 24), f = (i) => (end ? 1 : at(i)); line(g, a, 24, 'blue', `(${a})`, top, f(0)); line(g, b, 62, 'pink', `(${b})`, top, f(0)); line(g, m, 110, 'yellow', `(${m})`, top, f(1)); word(g, 'intersection', 380, 128, { align: 'right', size: 12, c: 'yellow', o: f(1) }); line(g, a * b, 190, 'red', `(${a * b})`, top, f(3)); word(g, 'product', 380, 206, { align: 'right', size: 12, c: 'red', o: f(3) }); line(g, d, 150, 'green', `(${d})`, top, f(2)); word(g, 'sum', 380, 168, { align: 'right', size: 12, c: 'green', o: f(2) });
      if (end) { rowC(g, 0.6, d === 1 ? 'I + J = \\mathbb Z:\\quad IJ = I \\cap J' : `I + J = (${d}):\\quad IJ \\ne I \\cap J`, 1, d === 1 ? 'green' : 'red', 17); return; } rowC(g, 0.3, 'IJ \\subseteq I \\cap J', at(3), 'ink', 17); rowC(g, 1.4, '1 = x + y \\Rightarrow z = zx + zy \\in IJ', at(4), 'green', 16);
    },
  },
  8.6: {
    title: 'Prime ideals and maximal ideals',
    beats: [
      { say: 'The ideals of $\\mathbb Z/12$, larger ones above. They are the $(d)$ with $d \\mid 12$.' },
      { say: 'An ideal $M \\ne R$ is maximal if no ideal lies between $M$ and $R$: here $(2)$ and $(3)$.' },
      { say: 'Maximal means that $R/M$ is a field: ideals of $R/M$ are ideals between $M$ and $R$. Only $0$ and all: then each $a \\ne 0$ has $(a) = (1)$, so it is a unit.' },
      { say: 'An ideal $P \\ne R$ is prime if $ab \\in P$ only when $a \\in P$ or $b \\in P$. This says that in $R/P$ a product is $0$ only if a factor is: $R/P$ is a domain.' },
      { say: 'Every field is a domain. So every maximal ideal is prime.' },
      { say: 'Not the reverse. In $\\mathbb Z[x]$ the ideal $(x)$ is prime, as $\\mathbb Z[x]/(x) = \\mathbb Z$ is a domain. But $\\mathbb Z$ is no field, and $(x)$ lies inside $(2, x)$.' },
      { say: 'Choose an ideal $(n)$ of $\\mathbb Z$ and look at the quotient.' },
    ],
    controls: [slider('n', '$n$', 0, 20, 1, 6)],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); if (end) { const n = v.n, f = factorsOf(n), prime = f.length === 1 || n === 0; math(g, `\\mathbb Z/(${n})`, 200, 40, { size: 20 }); if (n > 1) range(n, (i) => node(g, String(i), [36 + 36.5 * (i % 10), 92 + 38 * Math.floor(i / 10)], { r: 14, size: 13, c: i === 0 ? 'yellow' : gcd(i, n) === 1 ? 'green' : 'red' })); else math(g, n ? '\\text{only one element}' : '\\cong \\mathbb Z', 200, 100, { size: 18, c: n ? 'red' : 'yellow' }); rowC(g, 0, n === 1 ? '\\text{the whole ring: not prime by definition}' : prime ? (n ? '\\text{a field: }(n)\\text{ is maximal and prime}' : '\\text{a domain, no field: prime, not maximal}') : `${f[0]} \\cdot ${n / f[0]} = 0\\text{: not prime}`, 1, prime ? 'green' : 'red', 17); return; }
      if (at(5)) { const o = at(5); hasse(g, { a: [120, 180, '(x)', 'yellow'], b: [60, 110, '(2, x)', 'blue'], c: [120, 110, '(3, x)', 'blue'], d: [184, 110, '(5, x)', 'blue'], e: [120, 40, '\\mathbb Z[x]', 'green'] }, [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e'], ['c', 'e'], ['d', 'e']], { r: 24, size: 13, o }); math(g, '\\mathbb Z[x]/(x) \\cong \\mathbb Z', 232, 176, { size: 16, align: 'left', c: 'yellow', o }); math(g, '\\mathbb Z[x]/(2, x) \\cong \\mathbb F_2', 232, 108, { size: 16, align: 'left', c: 'blue', o }); rowC(g, 0.4, '(x)\\text{ is prime, but not maximal}', o, 'yellow', 17); return; }
      const o = at(0), m = at(1), p = at(3); hasse(g, { 1: [108, 24, '(1)', 'soft'], 2: [56, 74, '(2)', m ? 'yellow' : 'blue'], 3: [160, 74, '(3)', m ? 'yellow' : 'blue'], 4: [32, 128, '(4)', 'blue'], 6: [108, 128, '(6)', 'blue'], 12: [84, 184, '(0)', 'blue'] }, [[12, 4], [12, 6], [4, 2], [6, 2], [6, 3], [2, 1], [3, 1]], { r: 17, size: 14, o, go: o }); const x = 214, W = { align: 'left', size: 15 }; math(g, '\\text{maximal: }(2),\\ (3)', x, 40, { ...W, c: 'yellow', o: m }); math(g, 'R/M\\text{ is a field}', x, 72, { ...W, c: 'green', o: at(2) }); math(g, '2 \\cdot 2 \\in (4),\\ 2 \\notin (4)', x, 116, { ...W, c: 'red', o: p }); math(g, '(4)\\text{ is not prime}', x, 142, { ...W, c: 'red', o: p }); rowC(g, 0, 'P\\text{ prime} \\iff R/P\\text{ is a domain}', p, 'yellow', 17); rowC(g, 1.1, 'M\\text{ maximal} \\iff R/M\\text{ is a field}', at(2), 'green', 17); rowC(g, 2.2, '\\text{maximal} \\Rightarrow \\text{prime}', at(4), 'ink', 17);
    }, fade: [5],
  },
  8.7: {
    title: 'There is always a maximal ideal',
    beats: [
      { say: 'Does every ring $R \\ne 0$ have a maximal ideal? Start with $I \\ne R$ and make it larger, again and again.' },
      { say: 'Take the union of such a chain. It is an ideal, as two elements always lie in a common member. And it is not $R$, because no member contains $1$.' },
      { say: "So every chain has an upper bound. Zorn's lemma, taught in Real analysis, gives a largest one: a maximal ideal that contains $I$." },
      { say: 'Now look at the nilpotent elements. If $x^k = 0$, then $x^k$ lies in every prime ideal, so $x$ does.' },
      { say: 'And back: if $x$ is not nilpotent, take an ideal $P$ that is as large as possible without a power of $x$. Then no larger ideal misses all the powers.' },
      { say: 'Such a $P$ is prime. If $a, b \\notin P$, both $P + (a)$ and $P + (b)$ contain a power of $x$. The product of these powers lies in $P + (ab)$. So $ab \\notin P$.' },
      { say: 'So the nilpotent elements are the intersection of all prime ideals. For $\\mathbb Z/n$: the multiples of every prime of $n$.' },
      { say: 'A ring with only one maximal ideal is called local, such as $\\mathbb Z/8$. There every element outside it is a unit. Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 2, 24, 1, 12)],
    draw(g, at, v) {
      const end = at(7) > 0; hud(g); if (end || at(6)) { const n = end ? v.n : 12, ps = [...new Set(factorsOf(n))], o = end ? 1 : at(6), rad = ps.reduce((a, b) => a * b, 1), w = Math.min(29, 344 / n), y = (i) => 40 + 36 * i, r = Math.min(11, w * 0.42); ps.forEach((p, i) => { range(n, (x) => g.dot([18 + w * (x + 0.2), y(i)], { c: x % p === 0 ? HUES[i] : 'faint', r, o })); }); range(n, (x) => { g.dot([18 + w * (x + 0.2), y(ps.length)], { c: x % rad === 0 ? 'red' : 'faint', r, o }); if (n < 17 || x % 2 === 0) math(g, String(x), 18 + w * (x + 0.2), 18, { size: 11.5, o }); }); ps.forEach((p, i) => math(g, `(${p})`, 380, y(i), { size: 13, c: HUES[i], o })); math(g, `(${rad === n ? 0 : rad})`, 380, y(ps.length), { size: 13, c: 'red', o }); rowC(g, 0, rad === n ? '\\text{the primes meet only in }0' : `\\text{nilpotent: the multiples of }${rad}`, o, 'red', 17); rowC(g, 1.2, end ? (ps.length === 1 ? `\\text{one maximal ideal }(${ps[0]})\\text{: local}` : `${ps.length}\\text{ maximal ideals: not local}`) : '\\sqrt{(0)} = \\bigcap P', o, 'yellow', 17); return; }
      const c = [112, 108]; g.rect(14, 12, 196, 190, { c: 'soft', w: 2, o: at(0) }); math(g, 'R', 28, 28, { size: 17, o: at(0) }); g.dot([188, 34], { c: 'red', r: 5, o: at(0) }); math(g, '1', 176, 34, { size: 15, c: 'red', o: at(0) }); if (!at(3)) { range(5, (i) => g.circle(c, 20 + 13 * i, { c: HUES[i], w: 2, fill: 0.06, o: clamp(at(0) * 6 - i) })); g.circle(c, 82, { c: 'yellow', w: 4, o: at(1) }); math(g, 'I', c[0], c[1], { size: 16, o: at(0) }); }
      const x = 226, W = { align: 'left', size: 15 }; if (at(3)) { const P = [[84, 90], [140, 90], [112, 136]]; P.forEach((p, i) => g.circle(p, 46, { c: HUES[i], w: 2.5, fill: 0.12, o: at(3) })); g.dot([112, 104], { c: 'red', r: 5, o: at(3) }); math(g, 'x', 112, 118, { size: 14, c: 'red', o: at(3) }); g.dot([184, 164], { c: 'pink', r: 5, o: at(4) }); math(g, 'x\'', 198, 164, { size: 14, c: 'pink', o: at(4) }); } math(g, 'I_1 \\subseteq I_2 \\subseteq I_3 \\subseteq \\cdots', x, 48, { ...W, o: at(3) ? 0 : at(0) }); math(g, '1 \\notin \\bigcup I_k', x, 84, { ...W, c: 'yellow', size: 17, o: at(3) ? 0 : at(1) }); math(g, 'x^k = 0 \\in P', x, 48, { ...W, c: 'red', o: at(3) }); math(g, '\\Rightarrow x \\in P', x, 76, { ...W, c: 'red', o: at(3) }); math(g, "x'\\text{ not nilpotent:}", x, 118, { ...W, c: 'pink', o: at(4) }); math(g, "\\text{outside some prime}", x, 144, { ...W, c: 'pink', o: at(4) }); rowC(g, 0.4, "\\text{Zorn: a largest ideal without }1\\text{ exists}", at(3) ? 0 : at(2), 'green', 17); rowC(g, 0, 'x^j \\in P + (a),\\quad x^k \\in P + (b)', at(5), 'ink'); rowC(g, 1.1, 'x^{j + k} \\in P + (ab) \\Rightarrow ab \\notin P', at(5), 'yellow', 17);
    }, fade: [3, 6],
  },
  8.8: {
    title: 'A map of all prime ideals',
    beats: [
      { say: 'Let us draw all prime ideals of $\\mathbb Z[x]$. For each prime number $p$ there is $(p)$: a vertical line.' },
      { say: 'For each irreducible polynomial $f$ there is $(f)$: a curve that runs across all the lines. Here $x$ and $x^2 + 1$.' },
      { say: 'The maximal ideals are points: $(p, f)$ with $f$ irreducible mod $p$. The quotient is a finite field. With $(0)$, which is spread over everything, that is the whole list (stated without proof).' },
      { say: 'Where does the curve $x^2 + 1$ meet the line $p$? Factor it mod $p$. Mod $5$: $(x - 2)(x + 2)$, two points. Mod $3$ it stays whole: one point, with a field of $9$ elements.' },
      { say: 'Mod $2$: $x^2 + 1 = (x + 1)^2$. Two points have run together: the curve touches the line there.' },
      { say: 'The points of $x^2 + 1$ on the line $p$ are the prime ideals of $\\mathbb Z[i]$ that contain $p$. In the same way $x^2 - d$ belongs to $\\mathbb Z[\\sqrt d]$, if $d$ is not a square. Choose $d$.' },
    ],
    controls: [slider('d', '$d$', -5, 5, 1, -1)],
    draw(g, at, v) {
      const end = at(5) > 0, d = end ? v.d : -1, X = (i) => 62 + 52 * i, T = 34, B = 178, o = at(0) || 1; hud(g); PR.forEach((p, i) => { const k = end ? 1 : clamp(at(0) * 7 - i); g.line([[X(i), T], [X(i), B]], { c: 'blue', w: 3, o: 0.7 * k }); math(g, `(${p})`, X(i), 198, { size: 14, c: 'blue', o: k }); }); void o; const cu = end ? 1 : at(1), m = (T + B) / 2; if (cu && !end) { g.line([[30, B - 14], [356, B - 14]], { c: 'green', w: 2.5, o: cu, upto: cu }); math(g, '(x)', 376, B - 14, { size: 14, c: 'green', o: cu }); }
      const kind = (p) => { const r = range(p).filter((x) => mod(x * x - d, p) === 0).length; return p === 2 || mod(d, p) === 0 ? 'one' : r ? 'two' : 'none'; }, H = PR.map((p) => ({ one: [m - 22], two: [m - 44, m - 6], none: [m - 22] })[kind(p)]), top = H.map((h) => h[0]), bot = H.map((h) => h.at(-1)); const smooth = (l) => { const pts = [[30, l[0] - 4]]; l.forEach((y, i) => { if (i) range(8, (j) => { const t = (j + 1) / 8, s = t * t * (3 - 2 * t); pts.push([X(i - 1) + 52 * t, l[i - 1] + (y - l[i - 1]) * s]); }); else pts.push([X(0), y]); }); pts.push([350, l.at(-1)]); return pts; }; g.line(smooth(top), { c: 'pink', w: 2.5, o: cu, upto: cu }); g.line(smooth(bot), { c: 'pink', w: 2.5, o: cu, upto: cu }); math(g, d === 0 ? '(x^2)' : `(x^2 ${d < 0 ? '+' : '-'} ${Math.abs(d)})`, 366, m - 58, { size: 13, c: 'pink', o: cu });
      const pts = end ? 1 : at(2); PR.forEach((p, i) => { H[i].forEach((y) => { const kd = kind(p); g.dot([X(i), y], { c: 'yellow', r: kd === 'none' ? 8 : 6, o: pts }); if (kd === 'none') g.circle([X(i), y], 11, { c: 'yellow', w: 2, o: end ? 1 : at(3) }); }); if (!end && pts) g.dot([X(i), B - 14], { c: 'yellow', r: 6, o: pts }); });
      if (end) { rowC(g, 0, d === 0 || d === 1 || d === 4 ? `x^2 ${d ? `- ${d}` : ''}\\text{ is not irreducible: ${d ? 'two lines cross' : 'a double line'}}` : `\\text{two points: }${PR.filter((p) => kind(p) === 'two').join(', ') || '\\text{none}'}`, 1, 'yellow'); rowC(g, 1.1, `\\text{one point, larger field: }${PR.filter((p) => kind(p) === 'none').join(', ') || '\\text{none}'}`, 1, 'ink'); rowC(g, 2.2, `\\text{touching: }${PR.filter((p) => kind(p) === 'one').join(', ')}`, 1, 'pink'); return; }
      rowC(g, 0, '\\mathbb Z[x]/(p, f)\\text{ is a finite field}', at(2), 'yellow'); rowC(g, 1.1, 'x^2 + 1 = (x - 2)(x + 2)\\text{ mod }5', at(3), 'ink'); rowC(g, 2.2, 'x^2 + 1 = (x + 1)^2\\text{ mod }2', at(4), 'pink');
    },
  },
  8.9: {
    title: 'One ring from two',
    beats: [
      { say: 'Send $x$ in $\\mathbb Z/15$ to the pair ($x$ mod $3$, $x$ mod $5$). Going right and up at once, the numbers fill the whole grid.' },
      { say: 'In general let $I + J = R$. Then $R \\to R/I \\times R/J$ has kernel $I \\cap J = IJ$. Is it onto?' },
      { say: 'Write $1 = x + y$ with $x \\in I$, $y \\in J$. Then $y$ goes to $(1, 0)$ and $x$ to $(0, 1)$. So $ay + bx$ goes to $(a, b)$. Every pair is hit.' },
      { say: 'So $R/IJ \\cong R/I \\times R/J$. For several ideals each pair must add up to $R$. For $6, 10, 15$ the gcd of all three is $1$, but the pairs have common factors, and it fails.' },
      { say: 'In $\\mathbb Z/15$ the elements $10 = (1, 0)$ and $6 = (0, 1)$ are idempotent. In reverse, every idempotent $e$ splits a commutative ring: $R \\cong Re \\times R(1 - e)$.' },
      { say: 'Choose two moduli. The count starts at $0$. When does it return too early?' },
    ],
    controls: [slider('a', '$a$', 2, 6, 1, 4), slider('b', '$b$', 2, 8, 1, 6)],
    draw(g, at, v) {
      const end = at(5) > 0, a = end ? v.a : 3, b = end ? v.b : 5, L = lcm(a, b), s = Math.min(38, 190 / b, 190 / a), x0 = 34, y0 = 192, k = end ? L : at(0) * L, P = (n) => [x0 + s * ((n % a) + 0.5), y0 - s * ((n % b) + 0.5)]; hud(g); range(a, (i) => range(b, (j) => g.rect(x0 + s * i, y0 - s * (j + 1), s - 2, s - 2, { c: 'faint', w: 1.5, o: 1 }))); range(a, (i) => math(g, String(i), x0 + s * (i + 0.5), y0 + 12, { size: 13, c: 'blue' })); range(b, (j) => math(g, String(j), x0 - 14, y0 - s * (j + 0.5), { size: 13, c: 'pink' })); range(L, (n) => { const p = P(n), o = clamp(k - n), id = !end && at(4) && [0, 1, 6, 10].includes(n); g.rect(p[0] - s / 2, p[1] - s / 2, s - 2, s - 2, { c: id ? 'yellow' : 'green', fill: id ? 0.6 : 0.3, w: 1.5, o }); math(g, String(n), p[0] - 1, p[1] - 1, { size: Math.min(15, s * 0.5), o }); });
      const x = 240, W = { align: 'left', size: 15 }; if (end) { math(g, `\\text{lcm} = ${L}`, x, 60, { ...W, size: 17 }); math(g, `${a} \\cdot ${b} = ${a * b}`, x, 92, { ...W, size: 17 }); rowC(g, 0.4, L === a * b ? `\\mathbb Z/${a * b} \\cong \\mathbb Z/${a} \\times \\mathbb Z/${b}` : `\\text{only }${L}\\text{ of }${a * b}\\text{ pairs are hit}`, 1, L === a * b ? 'green' : 'red', 18); return; }
      math(g, '1 = x + y', x - 60, 50, { ...W, size: 17, o: at(2) }); math(g, 'y \\mapsto (1, 0),\\ x \\mapsto (0, 1)', x - 60, 80, { ...W, c: 'yellow', o: at(2) }); math(g, 'ay + bx \\mapsto (a, b)', x - 60, 110, { ...W, c: 'yellow', o: at(2) }); math(g, '10^2 = 100 = 10', x - 60, 150, { ...W, o: at(4) }); math(g, '6^2 = 36 = 6', x - 60, 176, { ...W, o: at(4) }); rowC(g, 0, '\\ker = I \\cap J = IJ', at(1), 'ink'); rowC(g, 1.1, 'R/IJ \\cong R/I \\times R/J', at(3), 'green', 18); rowC(g, 2.3, 'e^2 = e \\Rightarrow R \\cong Re \\times R(1 - e)', at(4), 'yellow', 15); void lerp; void link; void during;
    },
  },
};
