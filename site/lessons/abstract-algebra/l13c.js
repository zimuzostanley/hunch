// Chapter 13, third part: finite fields, radicals, and the Nullstellensatz.
import { HUES, clamp, gcd, hud, link, node, pt, range, rowC, slider } from './lib.js';
import { combo, say } from './l13.js';
const divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0), mu = (n) => { let s = 1; for (let p = 2; n > 1; p++) if (n % p === 0) { n /= p; if (n % p === 0) return 0; s = -s; } return s; }, count = (q, n) => divs(n).reduce((s, d) => s + mu(d) * q ** (n / d), 0) / n;
/** The orbits of multiplication by q on the residues mod n. */
const orbits = (n, q) => { const left = new Set(range(n)), out = []; for (const a of range(n)) if (left.has(a)) { const o = []; for (let x = a; left.has(x); x = (x * q) % n) { left.delete(x); o.push(x); } out.push(o); } return out; };
const wheel = (g, n, q, O, R, { o = 1, names = true, r = 12, arrows = 1 } = {}) => { const P = range(n, (i) => pt(O, R, 90 - (360 * i) / n)), L = orbits(n, q); L.forEach((c, k) => { const col = HUES[k % HUES.length]; if (c.length > 1) c.forEach((x, i) => { const y = c[(i + 1) % c.length]; if (c.length === 2 && i) return; link(g, P[x], P[y], { gap: r + 1, c: col, w: 2, o: o * arrows, head: c.length > 2 }); }); c.forEach((x) => node(g, names ? String(x) : '', P[x], { r, size: 12, c: col, fill: 0.5, o })); }); return L; };
const square = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));

export default {
  13.17: {
    title: 'Fields inside a finite field',
    beats: [
      { say: 'In $L = \\mathbb F_{p^n}$ let $\\varphi(x) = x^p$. As $(a + b)^p = a^p + b^p$, it is an automorphism: the Frobenius map. For $\\mathbb F_{16}$ the wheel shows the exponents $k$ of $u^k$: $\\varphi$ sends $k$ to $2k$.' },
      { say: 'Which elements does $\\varphi^d$ fix? Those with $x^{p^d} = x$. They form a field with at most $p^d$ elements.' },
      { say: 'Let $M \\subseteq L$ be a field with $p^d$ elements. Then $L$ is a vector space over $M$: $p^n = (p^d)^m$. So $d \\mid n$.' },
      { say: 'Conversely, let $d \\mid n$. Then $p^d - 1$ divides $p^n - 1$, and so $x^{p^d} - x$ divides $x^{p^n} - x$. So all its $p^d$ roots lie in $L$: there is exactly one such field.' },
      { say: 'So $\\mathbb F_{16}$ contains $\\mathbb F_2$ and $\\mathbb F_4$: here $0$ and $u^0, u^5, u^{10}$. And $\\mathbb F_4$ does not lie in $\\mathbb F_8$, because $2 \\nmid 3$.' },
      { say: 'Choose $n$, and look at the orbits for $p = 2$. The length of an orbit is the degree of its elements.' },
    ],
    controls: [slider('n', '$n$', 2, 5, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 4, N = 2 ** n - 1, o = end ? 1 : at(0), four = end ? 0 : at(4), O = [112, 104]; wheel(g, N, 2, O, 80, { r: N > 20 ? 8 : 12, names: N < 20, o, arrows: end ? 1 : clamp(at(0) * 2 - 1) }); if (four) [0, 5, 10].forEach((k) => node(g, '', pt(O, 80, 90 - 24 * k), { r: 16, c: 'yellow', fill: 0, w: 4, o: four }));
      if (end) { const L = orbits(N, 2), D = divs(n); say(g, `\\mathbb F_{${2 ** n}}`, 304, 36, 1, 'yellow', 21); D.forEach((d, i) => say(g, `\\text{orbits of length }${d}\\text{: }${L.filter((c) => c.length === d).length}`, 304, 74 + 28 * i, 1, HUES[i], 14)); rowC(g, 0.8, `\\text{subfields: }${D.map((d) => `\\mathbb F_{${2 ** d}}`).join(',\\ ')}`, 1, 'green', 18); return; }
      say(g, '\\varphi(x) = x^p', 304, 36, at(0), 'ink', 19); say(g, '\\varphi^d(x) = x^{p^d}', 304, 74, at(1), 'pink', 18); say(g, 'p^n = (p^d)^m', 304, 116, at(2), 'blue', 18); say(g, '\\mathbb F_4 \\not\\subset \\mathbb F_8', 304, 160, at(4), 'red', 18); rowC(g, 0, '\\text{subfield with }p^d\\text{ elements} \\Rightarrow d \\mid n', at(2), 'blue', 16); rowC(g, 1.1, 'd \\mid n \\Rightarrow \\text{exactly one: the roots of }x^{p^d} - x', at(3), 'green', 16); rowC(g, 2.2, '\\mathbb F_4 = \\{0, u^0, u^5, u^{10}\\} \\subset \\mathbb F_{16}', at(4), 'yellow', 16);
    },
  },
  13.18: {
    title: 'How many irreducible polynomials?',
    beats: [
      { say: 'Let $\\alpha \\in \\mathbb F_{q^n}$. Its orbit under $x \\mapsto x^q$ is $\\alpha, \\alpha^q, \\alpha^{q^2}, \\dots$. This map does not change $\\prod(x - \\alpha^{q^i})$, taken over the orbit. So its coefficients lie in $\\mathbb F_q$.' },
      { say: 'Every polynomial over $\\mathbb F_q$ with the root $\\alpha$ has the whole orbit as roots. So this product is the minimal polynomial of $\\alpha$. The orbits correspond to irreducible polynomials.' },
      { say: 'All orbits together: $x^{q^n} - x$ is the product of all irreducible polynomials whose degree divides $n$, with leading coefficient $1$, each once.' },
      { say: 'Compare degrees. Let $N_d$ be the number of those of degree $d$. Then $q^n = \\sum_{d \\mid n} dN_d$.' },
      { say: 'So $6N_6 = q^6 - q^3 - q^2 + q$: take away the elements in $\\mathbb F_{q^3}$ and $\\mathbb F_{q^2}$, and put back those in both. In general $N_n = \\frac 1n\\sum_{d \\mid n}\\mu(d)q^{n/d}$, by Möbius inversion.' },
      { say: 'The first term wins: about one polynomial in $n$ is irreducible. And $N_n > 0$ always. Choose $q$ and $n$.' },
    ],
    controls: [slider('q', '$q$', 0, 5, 1, 0, (i) => String([2, 3, 4, 5, 7, 8][i])), slider('n', '$n$', 1, 8, 1, 4)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const q = [2, 3, 4, 5, 7, 8][v.q], n = v.n, N = count(q, n), D = divs(n), tot = q ** n; let x = 30; D.forEach((d, i) => { const w = (340 * d * count(q, d)) / tot; g.rect(x, 46, Math.max(1, w - 1), 50, { c: HUES[i], w: 1, fill: 0.5 }); x += w; }); D.forEach((d, i) => { const y = 122 + 20 * (i % 4), z = i < 4 ? 110 : 290; say(g, `N_{${d}} = ${count(q, d)}`, z, y, 1, HUES[i], 15); }); say(g, `q^n = ${tot}\\text{ elements}`, 200, 28, 1, 'ink', 15); rowC(g, 0, `N_{${n}} = ${N}`, 1, 'yellow', 21); rowC(g, 1.5, `\\text{share: }${(N / tot).toFixed(3)},\\quad 1/n = ${(1 / n).toFixed(3)}`, 1, 'soft', 16); return; }
      wheel(g, 15, 2, [112, 104], 80, { o: at(0) }); say(g, '\\textstyle\\prod_i (x - \\alpha^{q^i})', 304, 38, at(0), 'yellow', 19); say(g, '\\text{one orbit, one polynomial}', 304, 78, at(1), 'green', 14); ['x', 'x + 1', 'x^2 + x + 1', 'x^4 + x + 1', 'x^4 + x^3 + 1', 'x^4 + x^3 + x^2 + x + 1'].forEach((s, i) => say(g, s, 304, 104 + 18 * i, clamp(at(2) * 6 - i), ['soft', HUES[0], HUES[3], HUES[1], HUES[4], HUES[2]][i], 14)); rowC(g, 0, 'x^{q^n} - x = \\text{product of all irreducible ones, }d \\mid n', at(2), 'ink', 15); rowC(g, 1.1, 'q^n = \\textstyle\\sum_{d \\mid n} d\\,N_d', at(3), 'yellow', 16); rowC(g, 2.2, 'N_n = \\tfrac1n \\textstyle\\sum_{d \\mid n} \\mu(d)\\,q^{n/d}', at(4), 'green', 16);
    },
  },
  13.19: {
    title: 'Roots of unity over a finite field',
    beats: [
      { say: 'How does $x^n - 1$ split over $\\mathbb F_q$, for $\\gcd(n, q) = 1$? Its roots are the powers of one element $\\zeta$ of order $n$. When does $\\mathbb F_{q^k}$ contain $\\zeta$? Exactly when $n \\mid q^k - 1$.' },
      { say: 'So the degree of $\\zeta$ is the least $k$ with $q^k \\equiv 1$ mod $n$: the order of $q$ modulo $n$.' },
      { say: 'The map $x \\mapsto x^q$ sends $\\zeta^j$ to $\\zeta^{qj}$. So the irreducible factors of $x^n - 1$ belong to the orbits of $j \\mapsto qj$ modulo $n$. Here $n = 7$, $q = 2$: degrees $1, 3, 3$.' },
      { say: 'The norm of $\\alpha \\in \\mathbb F_{q^k}$ is the product over all $k$ images: $\\alpha \\cdot \\alpha^q \\cdots \\alpha^{q^{k-1}} = \\alpha^{(q^k - 1)/(q - 1)}$. The trace is their sum. Both lie in $\\mathbb F_q$.' },
      { say: 'The norm of a generator of $\\mathbb F_{q^k}^\\times$ has order $q - 1$. So every nonzero element of $\\mathbb F_q$ is a norm. The trace has degree $q^{k-1}$, so it is not $0$ everywhere. It is linear, so it takes every value.' },
      { say: 'Choose $n$ and $q$.' },
    ],
    controls: [slider('n', '$n$', 3, 20, 1, 15), slider('q', '$q$', 0, 6, 1, 0, (i) => String([2, 3, 4, 5, 7, 8, 9][i]))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 7, q = end ? [2, 3, 4, 5, 7, 8, 9][v.q] : 2, ok = gcd(n, q) === 1, o = end ? 1 : at(0); if (ok) wheel(g, n, q % n || q, [112, 104], 78, { o, arrows: end ? 1 : at(2), r: 12 }); else range(n, (i) => node(g, String(i), pt([112, 104], 78, 90 - (360 * i) / n), { r: 12, size: 12, c: 'soft', o }));
      if (end) { if (!ok) { say(g, '\\gcd(n, q) \\ne 1', 304, 70, 1, 'red', 18); rowC(g, 0.8, `x^{${n}} - 1\\text{ has repeated roots}`, 1, 'red', 17); return; } const L = orbits(n, q), m = {}; L.forEach((c) => { m[c.length] = (m[c.length] ?? 0) + 1; }); say(g, `x^{${n}} - 1\\text{ over }\\mathbb F_{${q}}`, 304, 36, 1, 'ink', 17); Object.entries(m).forEach(([d, k], i) => say(g, `${k}\\text{ of degree }${d}`, 304, 74 + 26 * i, 1, 'yellow', 16)); rowC(g, 0, `\\text{factors: }${L.length}`, 1, 'yellow', 19); rowC(g, 1.4, `\\text{order of }${q}\\text{ mod }${n}\\text{: }${L.find((c) => c[0] === 1).length}`, 1, 'green', 16); return; }
      say(g, 'n \\mid q^k - 1', 304, 36, at(0), 'ink', 19); say(g, '7 \\mid 2^3 - 1', 304, 74, at(1), 'green', 18); say(g, '\\{0\\},\\ \\{1, 2, 4\\},\\ \\{3, 6, 5\\}', 304, 112, at(2), 'yellow', 16); say(g, 'N(\\alpha) = \\alpha^{(q^k - 1)/(q - 1)}', 304, 154, at(3), 'pink', 16); rowC(g, 0, '\\text{degree of }\\zeta = \\text{order of }q\\text{ mod }n', at(1), 'green', 16); rowC(g, 1.1, '\\mathrm{Tr}(\\alpha) = \\alpha + \\alpha^q + \\cdots + \\alpha^{q^{k-1}}', at(3), 'pink', 16); rowC(g, 2.2, '\\text{norm: onto }\\mathbb F_q^\\times,\\quad \\text{trace: onto }\\mathbb F_q', at(4), 'blue', 16);
    },
  },
  '13.20': {
    title: 'Roots inside roots',
    beats: [
      { say: '$\\sqrt{5 + 2\\sqrt 6}$ looks like degree $4$. But is it perhaps $\\sqrt 2 + \\sqrt 3$? Square: $2 + 3 + 2\\sqrt 6$. Yes. When does such a root simplify?' },
      { say: 'Try $\\sqrt{a + \\sqrt b} = \\sqrt c + \\sqrt d$ with rational $c, d$. Squaring: $c + d = a$ and $4cd = b$. So $c, d$ are the roots of $t^2 - at + \\frac b4$. They are rational exactly when $a^2 - b$ is the square of a rational number.' },
      { say: 'If $a^2 - b$ is no square, no such form exists.' },
      { say: 'Such surprises change degrees. $x^4 + 4$ has no real root, but $x^4 + 4 = (x^2 + 2x + 2)(x^2 - 2x + 2)$. And $\\sqrt 2 = \\zeta_8 + \\zeta_8^{-1}$ lies in $\\mathbb Q(\\zeta_8)$ already.' },
      { say: 'The rule for $x^n - a$ over $\\mathbb Q$ (not proved here): it is irreducible, unless $a$ is a $p$th power for a prime $p \\mid n$, or $4 \\mid n$ and $a = -4c^4$.' },
      { say: 'Choose $a$ and $b$ in $\\sqrt{a + \\sqrt b}$.' },
    ],
    controls: [slider('a', '$a$', 1, 12, 1, 5), slider('b', '$b$', 1, 60, 1, 24)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const { a, b } = v, D = a * a - b, ok = square(D), s = Math.sqrt(Math.abs(D)), f = (n) => (n % 2 ? `\\tfrac{${n}}{2}` : String(n / 2)); say(g, `\\sqrt{${a} + \\sqrt{${b}}}`, 200, 44, 1, 'yellow', 26); say(g, `a^2 - b = ${D}`, 200, 96, 1, 'ink', 19); say(g, D < 0 ? '\\text{negative}' : ok ? `= ${s}^2` : '\\text{no square}', 200, 130, 1, ok ? 'green' : 'red', 17); rowC(g, 0.3, ok ? `= \\sqrt{${f(a + s)}}${a - s ? ` + \\sqrt{${f(a - s)}}` : ''}` : '\\text{does not simplify}', 1, ok ? 'green' : 'red', 20); rowC(g, 1.9, `\\approx ${Math.sqrt(a + Math.sqrt(b)).toFixed(4)}`, 1, 'soft', 15); return; }
      const p = 1 - at(3); if (p) { const s2 = Math.SQRT2 * 34, s3 = Math.sqrt(3) * 34, x = 40, y = 40; g.rect(x, y, s2 + s3, s2 + s3, { c: 'yellow', w: 3, fill: 0.05, o: at(0) * p }); g.rect(x, y, s2, s2, { c: 'blue', w: 2, fill: 0.4, o: at(0) * p }); g.rect(x + s2, y + s2, s3, s3, { c: 'pink', w: 2, fill: 0.4, o: at(0) * p }); say(g, '2', x + s2 / 2, y + s2 / 2, at(0) * p, 'ink', 17); say(g, '3', x + s2 + s3 / 2, y + s2 + s3 / 2, at(0) * p, 'ink', 17); say(g, '\\sqrt 6', x + s2 + s3 / 2, y + s2 / 2, at(0) * p, 'ink', 15); say(g, '\\sqrt 6', x + s2 / 2, y + s2 + s3 / 2, at(0) * p, 'ink', 15); say(g, '\\sqrt{5 + 2\\sqrt 6} = \\sqrt 2 + \\sqrt 3', 278, 50, at(0) * p, 'yellow', 17); say(g, 'c + d = a,\\quad 4cd = b', 278, 100, at(1) * p, 'ink', 17); say(g, 'a^2 - b\\text{ must be a square}', 278, 140, at(1) * p, 'green', 16); } const q = at(3); if (q) { const O = [104, 104]; g.circle(O, 62, { c: 'soft', w: 1.5, o: q }); range(8, (i) => g.dot(pt(O, 62, 45 * i), { c: i % 2 ? 'yellow' : 'soft', r: i % 2 ? 7 : 4, o: q })); const A = pt(O, 62, 45), B = pt(O, 62, -45); link(g, O, A, { gap: 0, c: 'blue', w: 3, o: q }); link(g, O, B, { gap: 0, c: 'pink', w: 3, o: q }); link(g, O, [O[0] + 62 * Math.SQRT2, O[1]], { gap: 0, c: 'yellow', w: 4, o: q }); say(g, '\\zeta_8', A[0] + 12, A[1] - 12, q, 'blue', 16); say(g, '\\zeta_8^{-1}', B[0] + 14, B[1] + 14, q, 'pink', 16); say(g, '\\sqrt 2', 212, 104, q, 'yellow', 18); say(g, 'x^4 + 4 =', 306, 60, q, 'ink', 17); say(g, '(x^2 + 2x + 2)', 306, 90, q, 'ink', 17); say(g, '\\cdot (x^2 - 2x + 2)', 306, 118, q, 'ink', 17); }
      rowC(g, 0, '\\sqrt{a + \\sqrt b} = \\sqrt c + \\sqrt d \\iff a^2 - b\\text{ is a square}', at(2), 'green', 16); rowC(g, 1.2, 'x^n - a\\text{: check }p\\text{th powers and }-4c^4', at(4), 'pink', 16);
    }, fade: [3],
  },
  13.21: {
    title: 'Two more extensions worth knowing',
    beats: [
      { say: 'Let $K$ have characteristic $p$, and $f = x^p - x - a$. If $\\alpha$ is a root, then $(\\alpha + 1)^p - (\\alpha + 1) = \\alpha^p - \\alpha = a$. So $\\alpha, \\alpha + 1, \\dots, \\alpha + p - 1$ are all roots.' },
      { say: 'So if one root lies in $K$, all do. If none does: let $g$ be a factor of degree $d$. The sum of its roots lies in $K$. It is $d\\alpha$ plus a number in $\\mathbb F_p$. For $0 < d < p$ then $\\alpha \\in K$. So $d = p$.' },
      { say: 'Over $\\mathbb F_p$ itself: $x^p - x = 0$ for every $x$. So for $a \\ne 0$ there is no root, and $x^p - x - a$ is irreducible. These are the Artin-Schreier polynomials.' },
      { say: 'Second: the field $K(t)$ of rational functions. Take $u = \\frac{f(t)}{g(t)}$ in lowest terms, not constant. Then $t$ is a root of $f(x) - ug(x)$, a polynomial over $K(u)$.' },
      { say: 'This polynomial has degree $1$ in $u$, and $f, g$ have no common factor. So it is irreducible, by Gauss. So $[K(t) : K(u)] = \\max(\\deg f, \\deg g)$.' },
      { say: 'Lüroth\'s theorem (not proved here): every field between $K$ and $K(t)$, except $K$, is $K(u)$ for one $u$.' },
      { say: 'Choose $p$ and $a$: the roots of $x^p - x - a$ form a circle of $p$ points.' },
    ],
    controls: [slider('p', '$p$', 0, 4, 1, 2, (i) => String([2, 3, 5, 7, 11][i])), slider('a', '$a$', 0, 10, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [2, 3, 5, 7, 11][v.p] : 5, a = v.a % p, O = [110, 104], o = end ? 1 : at(0) * (1 - at(3)), zero = end && !a; if (o) { const P = range(p, (i) => pt(O, 72, 90 - (360 * i) / p)); P.forEach((q, i) => { link(g, q, P[(i + 1) % p], { gap: 19, c: 'soft', w: 2.5, o: o * (end ? 1 : clamp(at(0) * p - i)) }); node(g, zero ? String(i) : i ? `\\alpha{+}${i}` : '\\alpha', q, { r: 17, size: 12, c: zero ? 'green' : HUES[1], fill: 0.35, o }); }); }
      if (end) { say(g, `x^{${p}} - x${a ? ` - ${a}` : ''}`, 304, 60, 1, 'yellow', 20); say(g, `\\text{over }\\mathbb F_{${p}}`, 304, 96, 1, 'ink', 16); rowC(g, 0.6, zero ? '\\text{every element of }\\mathbb F_p\\text{ is a root}'.replace('F_p', `F_{${p}}`) : '\\text{irreducible}', 1, zero ? 'green' : 'yellow', 18); if (v.a >= p) rowC(g, 1.8, `${v.a} = ${a}\\text{ in }\\mathbb F_{${p}}`, 1, 'soft', 15); return; }
      const w = 1 - at(3); say(g, 'x^p - x - a', 304, 40, at(0) * w, 'yellow', 19); say(g, 'd\\alpha + k \\in K', 304, 84, at(1) * w, 'pink', 18); say(g, '\\Rightarrow d = p\\text{ or }\\alpha \\in K', 304, 116, at(1) * w, 'pink', 16); const q = at(3); if (q) { say(g, 'K(t)', 80, 40, q, 'yellow', 20); say(g, 'K(u)', 80, 112, q, 'blue', 20); say(g, 'K', 80, 176, q, 'ink', 20); g.line([[80, 56], [80, 96]], { c: 'soft', w: 2.5, o: q }); g.line([[80, 128], [80, 162]], { c: 'soft', w: 2.5, o: q }); say(g, 'u = f(t)/g(t)', 260, 48, q, 'blue', 18); say(g, 'f(x) - u\\,g(x)\\text{ has the root }t', 260, 88, q, 'ink', 16); say(g, '\\max(\\deg f, \\deg g)', 154, 118 - 40, 0, 'yellow', 14); say(g, '[K(t) : K(u)] = \\max(\\deg f, \\deg g)', 252, 134, at(4), 'yellow', 16); }
      rowC(g, 0, 'x^p - x - a\\text{: splits, or is irreducible}', at(1), 'pink', 16); rowC(g, 1.1, '\\text{over }\\mathbb F_p,\\ a \\ne 0\\text{: irreducible}', at(2), 'green', 16); rowC(g, 2.2, '\\text{Lüroth: every field in between is }K(u)', at(5), 'blue', 16);
    }, fade: [3],
  },
  13.22: {
    title: 'A field with few generators is finite',
    beats: [
      { say: 'Now back to polynomials in several variables. Zariski\'s lemma: let $L = F[a_1, \\dots, a_n]$, all polynomials in the $a_i$, be a field. Then $L$ is a finite extension of $F$.' },
      { say: 'For $n = 1$: if $a_1$ were transcendental, $F[a_1]$ would look like $F[x]$. That is no field. So $a_1$ is algebraic, and $L$ is finite over $F$.' },
      { say: 'For $n > 1$ let $K = F(a_1) \\subseteq L$. Then $L = K[a_2, \\dots, a_n]$, with one generator less. By induction $L$ is finite over $K$. If $a_1$ is algebraic over $F$, we are done.' },
      { say: 'Suppose $a_1$ is transcendental. Each $a_i$ has a minimal polynomial over $F(a_1)$. Let $s$ be the product of all denominators in them. Over $R = F[a_1][\\frac 1s]$ all $a_i$ have equations with leading coefficient $1$.' },
      { say: 'Then every element of $L$ has such an equation over $R$ (the determinant trick, 11.17). Take a fraction in $F(a_1)$: $R$ has unique factorisation, so a fraction with such an equation lies in $R$. So $F(a_1) = R$.' },
      { say: 'But $F[a_1]$ has infinitely many primes, and $s$ has only finitely many prime factors. A prime $\\pi$ that does not divide $s$ has no inverse in $R$. Contradiction. So $a_1$ is algebraic.' },
      { say: 'Choose $s$. Green primes have an inverse in $\\mathbb Q[x][\\frac 1s]$, red ones have none.' },
    ],
    controls: [slider('k', 'factors of $s$', 0, 5, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, pr = ['x', 'x - 1', 'x + 1', 'x - 2', 'x + 2', 'x - 3', 'x + 3', 'x^2 + 1', 'x^2 - 2', '\\cdots'], q = end ? 1 : at(5), k = end ? v.k : 3; if (q) { pr.forEach((s, i) => { const on = i < k, X = 56 + 72 * (i % 5), Y = 84 + 56 * Math.floor(i / 5); node(g, s, [X, Y], { r: 26, size: 13, c: on ? 'green' : 'red', fill: 0.25, o: q }); }); say(g, end ? `s = ${k ? pr.slice(0, k).map((s) => (s.length > 1 ? `(${s})` : s)).join('') : '1'}` : 's\\text{ has finitely many prime factors}', 200, 30, q, 'yellow', 17); }
      if (end) { rowC(g, 0.8, '\\text{always infinitely many red ones: }R\\text{ is no field}', 1, 'red', 16); return; } const o = 1 - at(5); say(g, 'L = F[a_1, \\dots, a_n]', 110, 40, at(0) * o, 'yellow', 18); say(g, 'K = F(a_1)', 110, 108, at(2) * o, 'blue', 18); say(g, 'F', 110, 174, at(0) * o, 'ink', 19); g.line([[110, 56], [110, 92]], { c: 'soft', w: 2.5, o: at(2) * o }); g.line([[110, 124], [110, 160]], { c: 'soft', w: 2.5, o: at(2) * o }); if (!at(2)) g.line([[110, 56], [110, 160]], { c: 'soft', w: 2.5, o: at(0) * o }); say(g, '\\text{finite}', 146, 74, at(2) * o, 'green', 15); say(g, '?', 134, 142, at(2) * o, 'red', 19); say(g, 'F[x]\\text{ is no field}', 294, 60, at(1) * o, 'pink', 16); say(g, 'R = F[a_1][\\tfrac 1s]', 294, 104, at(3) * o, 'ink', 17); say(g, 'F(a_1) = R\\;?', 294, 148, at(4) * o, 'red', 18);
      rowC(g, 0, 'n = 1\\text{: }a_1\\text{ is algebraic}', at(1), 'pink', 16); rowC(g, 1.1, '\\text{equations with leading coefficient }1\\text{ over }R', at(3), 'ink', 15); rowC(g, 2.2, '\\pi \\nmid s\\text{ has no inverse in }R', at(5), 'red', 16);
    }, fade: [5],
  },
  13.23: {
    title: 'Points are maximal ideals',
    beats: [
      { say: 'Let $F$ be algebraically closed. Each point $a = (a_1, \\dots, a_n)$ gives the ideal $(x_1 - a_1, \\dots, x_n - a_n)$ of all polynomials that are $0$ at $a$. It is maximal: the quotient is $F$.' },
      { say: 'Are there other maximal ideals $\\mathfrak m$? $L = F[x_1, \\dots, x_n]/\\mathfrak m$ is a field, generated by the images of the $x_i$. By Zariski\'s lemma it is finite over $F$. But $F$ is algebraically closed. So $L = F$.' },
      { say: 'So each $x_i$ goes to some $a_i \\in F$. Then $x_i - a_i \\in \\mathfrak m$, and $\\mathfrak m$ is the ideal of the point $a$. Points and maximal ideals are the same thing.' },
      { say: 'So a system of equations: let $J$ be the ideal of its polynomials. If $1 \\notin J$, then $J$ lies in a maximal ideal, so in the ideal of a point. All polynomials of $J$ are $0$ there: a solution.' },
      { say: 'So over $F$ a system has no solution exactly when $1 = \\sum h_if_i$ for some polynomials $h_i$. This is the Nullstellensatz, first form.' },
      { say: 'Over $\\mathbb R$ it is false: $x^2 + 1$ has no real root, but $1$ is not a multiple of it. $(x^2 + 1)$ is a maximal ideal that belongs to no real point.' },
      { say: 'The circle $x^2 + y^2 = 1$ and the line $y = c$. Choose $c$. Real points can be missing, complex ones never are.' },
    ],
    controls: [slider('c', '$c$', -2, 2, 0.25, 1.5, (x) => String(x).replace('-', '−'))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, O = [112, 104], s = 44, Y = (y) => O[1] - s * y; if (end) { const c = v.c, D = 1 - c * c; g.line([[16, O[1]], [208, O[1]]], { c: 'soft', w: 1.5 }); g.line([[O[0], 10], [O[0], 198]], { c: 'soft', w: 1.5 }); g.circle(O, s, { c: 'blue', w: 3 }); g.line([[20, Y(c)], [204, Y(c)]], { c: 'pink', w: 3 }); if (D >= 0) [1, -1].forEach((e) => g.dot([O[0] + s * e * Math.sqrt(D), Y(c)], { c: 'yellow', r: 7 })); const w = Math.sqrt(Math.abs(D)), t = Number.isInteger(w) ? String(w) : `\\sqrt{${Math.abs(D)}}`; say(g, `x^2 = ${D}`, 304, 60, 1, 'ink', 18); say(g, D ? `x = \\pm ${D < 0 ? (t === '1' ? '' : t) + 'i' : t}` : 'x = 0', 304, 100, 1, D < 0 ? 'red' : 'yellow', 18); rowC(g, 0.7, D < 0 ? '\\text{no real point, but two complex ones}' : D ? '\\text{two real points}' : '\\text{one point, counted twice}', 1, D < 0 ? 'red' : 'yellow', 17); return; }
      const o = at(0); g.line([[16, 170], [208, 170]], { c: 'soft', w: 1.5, o }); g.line([[40, 14], [40, 192]], { c: 'soft', w: 1.5, o }); const p = [136, 76]; g.dot(p, { c: 'yellow', r: 7, o }); g.line([[136, 170], p, [40, 76]], { c: 'soft', w: 1.5, dash: [4, 4], o }); say(g, 'a = (a_1, a_2)', 150, 54, o, 'yellow', 15); say(g, '\\mathfrak m_a = (x_1 - a_1, \\dots)', 300, 40, o, 'yellow', 16); say(g, 'F[x_1, \\dots, x_n]/\\mathfrak m = F', 300, 80, at(1), 'green', 16); say(g, '\\text{point} \\leftrightarrow \\text{maximal ideal}', 300, 118, at(2), 'pink', 15); say(g, 'J \\subseteq \\mathfrak m_a\\text{: }a\\text{ is a solution}', 300, 156, at(3), 'blue', 15); rowC(g, 0.2, '\\text{no solution} \\iff 1 = \\textstyle\\sum h_if_i', at(4), 'yellow', 17); rowC(g, 1.6, '\\text{over }\\mathbb R\\text{ false: }x^2 + 1', at(5), 'red', 16);
    },
  },
  13.24: {
    title: 'Which polynomials vanish on a set of solutions?',
    beats: [
      { say: 'For an ideal $J$ let $V(J)$ be the set of its common zeros. For a set $V$ let $I(V)$ be the ideal of all polynomials that are $0$ on $V$. Is $I(V(J)) = J$?' },
      { say: 'Not always: $J = (x^2)$. $V(J)$ is the line $x = 0$, and $I(V(J)) = (x)$. The square is forgotten. Let $\\sqrt J$ be the set of all $f$ with $f^k \\in J$ for some $k$: the radical of $J$.' },
      { say: 'If $f^k \\in J$, then $f$ is $0$ on $V(J)$. So $\\sqrt J \\subseteq I(V(J))$. The Nullstellensatz says that they are equal, over an algebraically closed field.' },
      { say: 'Let $f$ be $0$ on $V(J)$, with $J = (g_1, \\dots, g_r)$. Rabinowitsch\'s trick: take a new variable $t$ and the new equation $1 - tf = 0$. At a common zero of the $g_i$ it says $1 = 0$. So there is no solution.' },
      { say: 'So $1 = \\sum h_ig_i + h(1 - tf)$. Now put $t = \\frac 1f$. The last term is gone: $1 = \\sum h_i(x, \\frac 1f)\\,g_i$.' },
      { say: 'Multiply by a large power $f^k$. The denominators go away, and $f^k = \\sum(\\dots)\\,g_i \\in J$. So $f \\in \\sqrt J$.' },
      { say: 'Choose the exponents in $J = (x^ay^b)$. The picture $V(J)$ sees only which of them are $0$.' },
    ],
    controls: [slider('a', '$a$', 0, 4, 1, 3), slider('b', '$b$', 0, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : 2, b = end ? v.b : 0, O = [104, 104], o = end ? 1 : at(1), m = (s, k) => (k ? (k > 1 ? `${s}^{${k}}` : s) : ''); g.line([[18, 104], [190, 104]], { c: 'soft', w: 1.5, o: end ? 1 : at(0) }); g.line([[104, 16], [104, 192]], { c: 'soft', w: 1.5, o: end ? 1 : at(0) }); if (a) range(a, (i) => g.line([[104 + 5 * (i - (a - 1) / 2) * (end ? 1 : 1 - at(2)), 16], [104 + 5 * (i - (a - 1) / 2) * (end ? 1 : 1 - at(2)), 192]], { c: 'yellow', w: 3, o })); if (b) range(b, (i) => g.line([[18, 104 + 5 * (i - (b - 1) / 2)], [190, 104 + 5 * (i - (b - 1) / 2)]], { c: 'pink', w: 3, o }));
      if (end) { const J = m('x', a) + m('y', b) || '1', S = m('x', Math.min(a, 1)) + m('y', Math.min(b, 1)) || '1'; say(g, `J = (${J})`, 304, 60, 1, 'ink', 20); say(g, `\\sqrt J = (${S})`, 304, 104, 1, 'green', 20); rowC(g, 0.7, a + b ? `V(J)\\text{: }${[a && 'x = 0', b && 'y = 0'].filter(Boolean).join('\\text{ or }')}` : 'V(J)\\text{ is empty}', 1, 'yellow', 18); void O; return; }
      say(g, 'J \\mapsto V(J) \\mapsto I(V(J))', 302, 34, at(0), 'ink', 16); say(g, '(x^2) \\mapsto \\{x = 0\\} \\mapsto (x)', 302, 66, at(1), 'yellow', 15); say(g, '1 - tf = 0', 302, 102, at(3), 'pink', 18); say(g, '1 = \\textstyle\\sum h_ig_i + h(1 - tf)', 302, 134, at(4), 'pink', 15); say(g, 't = 1/f', 302, 166, at(4), 'blue', 17); rowC(g, 0, '\\sqrt J = \\{f : f^k \\in J\\text{ for some }k\\}', at(1), 'green', 16); rowC(g, 1.1, 'I(V(J)) = \\sqrt J', at(2), 'yellow', 18); rowC(g, 2.2, 'f^k = \\textstyle\\sum (\\dots)\\,g_i \\in J', at(5), 'pink', 16);
    },
  },
  13.25: {
    title: 'Pieces and prime ideals',
    beats: [
      { say: 'The solutions of $xy = 0$ are two lines. Each line is a smaller solution set. A solution set $V$ is called irreducible if it is not the union of two smaller ones.' },
      { say: 'If $V = V_1 \\cup V_2$ with smaller $V_i$: take $f_i$ that is $0$ on $V_i$, but not on all of $V$. Then $f_1f_2$ is $0$ on $V$. So $I(V)$ is not prime.' },
      { say: 'If $I(V)$ is not prime: $f_1f_2 \\in I(V)$, but neither $f_i$. Then $V$ is the union of the part where $f_1 = 0$ and the part where $f_2 = 0$, both smaller. So: $V$ is irreducible exactly when $I(V)$ is prime.' },
      { say: 'Does cutting ever end? Smaller sets have larger ideals, and ideals cannot grow for ever (Hilbert). So every $V$ is a finite union of irreducible pieces: its components.' },
      { say: 'The components of $V(J)$ belong to the smallest primes over $J$. And $\\sqrt J$ is the intersection of these primes.' },
      { say: 'Bigger ideals, smaller sets: $J_1 \\subseteq J_2$ gives $V(J_1) \\supseteq V(J_2)$. A sum of ideals gives the intersection of the sets, a product gives the union.' },
      { say: 'Choose $a$ in $y^2 = ax^2$. Over $\\mathbb C$ these are two lines, for $a = 0$ one.' },
    ],
    controls: [slider('a', '$a$', -4, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, O = [106, 104], ln = (m, c, o) => { const r = 84 / Math.hypot(1, m); g.line([[O[0] - r, O[1] + r * m], [O[0] + r, O[1] - r * m]], { c, w: 3.5, o }); }; if (end) { const a = v.a, r = Math.sqrt(Math.abs(a)), t = r === 1 ? '' : Number.isInteger(r) ? String(r) : `\\sqrt{${Math.abs(a)}}`; g.line([[20, 104], [192, 104]], { c: 'soft', w: 1.5 }); g.line([[106, 16], [106, 192]], { c: 'soft', w: 1.5 }); if (a > 0) { ln(r, 'blue', 1); ln(-r, 'pink', 1); } else if (!a) ln(0, 'yellow', 1); else g.dot(O, { c: 'red', r: 7 }); say(g, a ? `y^2 ${a > 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x^2` : 'y^2', 304, 54, 1, 'ink', 20); const f = `${a < 0 ? (t ? `${t}\\,i` : 'i') : t}x`; say(g, a ? `= (y - ${f})(y + ${f})` : '= y \\cdot y', 298, 94, 1, 'green', 15); rowC(g, 0, a ? '\\text{two components over }\\mathbb C' : '\\text{one component: }\\sqrt J = (y)', 1, 'yellow', 18); if (a < 0) rowC(g, 1.4, '\\text{only one real point}', 1, 'red', 16); return; }
      const o = at(0), q = at(1); g.line([[20, 104], [192, 104]], { c: 'blue', w: 4, o }); g.line([[106, 16], [106, 192]], { c: 'pink', w: 4, o }); say(g, 'y = 0', 176, 90, q, 'blue', 14); say(g, 'x = 0', 134, 24, q, 'pink', 14); say(g, 'xy = 0', 304, 34, o, 'ink', 19); say(g, 'f_1f_2 \\in I(V),\\ f_i \\notin I(V)', 304, 74, q, 'ink', 16); say(g, 'V\\text{ irreducible} \\Leftrightarrow I(V)\\text{ prime}', 303, 112, at(2), 'yellow', 12.5); say(g, 'V = V_1 \\cup \\cdots \\cup V_r', 304, 146, at(3), 'green', 16); rowC(g, 0, '\\text{components} \\leftrightarrow \\text{smallest primes over }J', at(4), 'pink', 16); rowC(g, 1.1, '\\sqrt J = P_1 \\cap \\cdots \\cap P_r', at(4), 'green', 16); rowC(g, 2.2, 'V(J_1 + J_2) = V(J_1) \\cap V(J_2),\\quad V(J_1J_2) = V(J_1) \\cup V(J_2)', at(5), 'blue', 14);
    },
  },
};
void combo;
