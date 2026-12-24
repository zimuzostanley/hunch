// Chapter 13, second part: splitting fields, closure, normal and separable extensions, primitive elements.
import { HUES, clamp, gcd, hasse, hud, link, node, pt, range, ring, rowC, slider } from './lib.js';
import { floorsUp, say } from './l13.js';
const phi = (n) => range(n, (i) => i + 1).filter((k) => gcd(k, n) === 1).length, fact = (n) => (n < 2 ? 1 : n * fact(n - 1)), divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0);
/** The complex plane with a few points on it. */
const axes = (g, O, R, o = 1) => { g.line([[O[0] - R, O[1]], [O[0] + R, O[1]]], { c: 'soft', w: 1.5, o }); g.line([[O[0], O[1] - R], [O[0], O[1] + R]], { c: 'soft', w: 1.5, o }); };

export default {
  13.8: {
    title: 'Until everything splits',
    beats: [
      { say: 'Let $f = x^3 - 2$. Add one root $\\alpha = \\sqrt[3]2$. Over $\\mathbb Q(\\alpha)$: $f = (x - \\alpha)(x^2 + \\alpha x + \\alpha^2)$. The other two roots are not real, so they are still missing.' },
      { say: 'Add a second root, $\\omega\\alpha$ with $\\omega = e^{2\\pi i/3}$. Now $f$ splits into factors of degree $1$. The field $\\mathbb Q(\\alpha, \\omega)$ is the splitting field of $f$. Its degree is $3 \\cdot 2 = 6$.' },
      { say: 'Does every $f \\in K[x]$ have one? As long as an irreducible factor $g$ of degree at least $2$ is left, go to $K[x]/(g)$: there $g$ has a root. After at most $\\deg f$ steps $f$ splits.' },
      { say: 'How large can it be? The first root has degree at most $n$. One factor is split off, so the next has degree at most $n - 1$, and so on. So the degree is at most $n!$.' },
      { say: 'It even divides $n!$. If $f$ is irreducible: $n$ times a divisor of $(n - 1)!$. If $f = gh$ with degrees $a + b = n$: a divisor of $a!\\,b!$, and $a!\\,b!$ divides $n!$, because $\\binom na$ is an integer.' },
      { say: 'For $x^n - 2$: the roots lie on a circle. One root has degree $n$, and the roots of unity have degree $\\varphi(n)$. The product is right, except when $8 \\mid n$: then $\\sqrt 2$ is counted twice.' },
    ],
    controls: [slider('n', '$n$', 2, 9, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 3, O = [104, 104], P = ring(n, 72, O, 0); axes(g, O, 92); g.circle(O, 72, { c: 'soft', w: 1.5 }); P.forEach((p, i) => { const q = end ? 1 : i === 0 ? at(0) : at(1); g.dot(p, { c: i ? 'pink' : 'yellow', r: 8, o: q }); if (!end && i && q < 1) g.dot(p, { c: 'soft', r: 7, ring: true, w: 2, o: at(0) * (1 - q) }); });
      if (end) { const d = (n * phi(n)) / (n % 8 ? 1 : 2); say(g, `x^{${n}} - 2`, 300, 40, 1, 'yellow', 20); say(g, `[\\mathbb Q(\\sqrt[${n}]2) : \\mathbb Q] = ${n}`, 296, 86, 1, 'ink', 16); say(g, `[\\mathbb Q(\\zeta_{${n}}) : \\mathbb Q] = ${phi(n)}`, 296, 122, 1, 'pink', 16); rowC(g, 0, `\\text{degree of the splitting field: }${d}`, 1, 'yellow', 18); rowC(g, 1.4, `${fact(n) / d} \\cdot ${d} = ${n}!`, 1, 'green', 17); return; }
      const o = at(0); say(g, '\\alpha', 192, 120, o, 'yellow', 17); say(g, '\\omega\\alpha', 42, 34, at(1), 'pink', 16); say(g, '\\omega^2\\alpha', 42, 178, at(1), 'pink', 16); floorsUp(g, 296, [['\\mathbb Q', 1, 'ink'], ['\\mathbb Q(\\alpha)', o, 'yellow', 3], ['\\mathbb Q(\\alpha, \\omega)', at(1), 'pink', 2]], { y: 164, h: 58, size: 18 });
      rowC(g, 0, '\\text{new root of }g\\text{: go to }K[x]/(g)', at(2), 'green', 16); rowC(g, 1.1, '[L : K] \\le n(n - 1)(n - 2) \\cdots 1 = n!', at(3), 'yellow', 16); rowC(g, 2.2, 'n! = \\tbinom na\\, a!\\, b!,\\quad [L : K] \\mid n!', at(4), 'ink', 16);
    },
  },
  13.9: {
    title: 'There is only one splitting field',
    beats: [
      { say: 'We made choices on the way. Could another order give a different field? Let $\\varphi : K \\to K\'$ be an isomorphism, and let it act on the coefficients of polynomials.' },
      { say: 'Let $f$ be irreducible with a root $\\alpha$, and $\\beta$ a root of $\\varphi f$. Then $K(\\alpha) \\cong K[x]/(f) \\cong K\'[x]/(\\varphi f) \\cong K\'(\\beta)$. So $\\varphi$ extends, with $\\alpha \\mapsto \\beta$.' },
      { say: 'And $\\alpha$ can only go to a root of $\\varphi f$. So there are exactly as many extensions as $\\varphi f$ has different roots.' },
      { say: 'Now let $L$ be a splitting field of $f$ over $K$, and $L\'$ one of $\\varphi f$ over $K\'$. Extend root by root. At the top we have $L \\cong L\'$: the splitting field is unique up to isomorphism.' },
      { say: 'Choose where $\\sqrt[3]2$ and $\\omega$ go. There are $3 \\cdot 2 = 6$ isomorphisms of $\\mathbb Q(\\sqrt[3]2, \\omega)$ to itself. Each one shuffles the three roots.' },
    ],
    controls: [slider('i', '$\\sqrt[3]2 \\mapsto$ root', 1, 3, 1, 2), slider('j', '$\\omega \\mapsto \\omega^k$, $k$', 1, 2, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const A = ring(3, 56, [104, 104], 0), B = ring(3, 56, [296, 104], 0), im = range(3, (k) => (v.i - 1 + v.j * k) % 3), N = ['\\alpha', '\\omega\\alpha', '\\omega^2\\alpha']; [A, B].forEach((S, s) => { g.circle(s ? [296, 104] : [104, 104], 56, { c: 'soft', w: 1.5 }); S.forEach((p, k) => { const c = HUES[s ? im.indexOf(k) : k]; node(g, N[k], p, { r: 16, size: 12, c, fill: 0.4 }); }); }); im.forEach((t, k) => link(g, A[k], B[t], { gap: 18, c: HUES[k], w: 2.5 })); rowC(g, 0.2, `\\alpha \\mapsto ${N[v.i - 1]},\\quad \\omega \\mapsto ${v.j === 1 ? '\\omega' : '\\omega^2'}`, 1, 'yellow', 18); rowC(g, 1.6, `\\text{number }${2 * (v.i - 1) + v.j}\\text{ of }6`, 1, 'soft', 15); return; }
      const y = [168, 108, 46], o = at(0); say(g, 'K', 90, y[0], o, 'ink', 20); say(g, "K'", 310, y[0], o, 'ink', 20); link(g, [106, y[0]], [292, y[0]], { gap: 0, w: 3, o }); say(g, '\\varphi', 200, y[0] - 14, o, 'ink', 17); const p = at(1); say(g, 'K(\\alpha)', 90, y[1], p, 'blue', 18); say(g, "K'(\\beta)", 310, y[1], p, 'blue', 18); [90, 310].forEach((x) => g.line([[x, y[0] - 14], [x, y[1] + 14]], { c: 'soft', w: 2.5, o: p })); link(g, [122, y[1]], [276, y[1]], { gap: 0, w: 3, c: 'blue', o: p }); say(g, '\\alpha \\mapsto \\beta', 200, y[1] - 14, p, 'blue', 16); const q = at(3); say(g, 'L', 90, y[2], q, 'yellow', 21); say(g, "L'", 310, y[2], q, 'yellow', 21); [90, 310].forEach((x) => g.line([[x, y[1] - 14], [x, y[2] + 14]], { c: 'soft', w: 2.5, dash: [5, 4], o: q })); link(g, [106, y[2]], [292, y[2]], { gap: 0, w: 3, c: 'yellow', o: q }); say(g, '\\cong', 200, y[2] - 13, q, 'yellow', 19);
      rowC(g, 0, "K[x]/(f) \\cong K'[x]/(\\varphi f)", at(1), 'blue', 16); rowC(g, 1.1, '\\text{as many extensions as }\\varphi f\\text{ has different roots}', at(2), 'green', 15); rowC(g, 2.2, "L \\cong L'", at(3), 'yellow', 18);
    },
  },
  '13.10': {
    title: 'A field with all roots',
    beats: [
      { say: 'Is there one field over $K$ in which every polynomial of $K[x]$ splits, all at once? Such a field, algebraic over $K$, is called an algebraic closure of $K$.' },
      { say: 'For each $f \\in K[x]$ with leading coefficient $1$ and degree $n$ take new variables $x_{f,1}, \\dots, x_{f,n}$. $A$ is the ring of polynomials in all of them. $J$ is the ideal that forces $f = \\prod(x - x_{f,i})$.' },
      { say: 'Is $1 \\in J$? A formula for $1$ would use only finitely many $f$. In a splitting field of these we can put in true roots. Then all relations hold, and the formula says $1 = 0$. So $1 \\notin J$.' },
      { say: 'By Zorn\'s lemma $J$ lies in a maximal ideal $\\mathfrak m$. Then $L = A/\\mathfrak m$ is a field, and every $f$ splits in it. It is generated by roots, so it is algebraic over $K$.' },
      { say: 'Is anything missing? Let $\\beta$ be a root of a polynomial over $L$. Then $\\beta$ is algebraic over $K$, by the tower law. Its minimal polynomial over $K$ splits in $L$. So $\\beta \\in L$: $L$ is algebraically closed.' },
      { say: 'It is unique up to isomorphism: take isomorphisms between subfields that fix $K$. Zorn gives a largest one. If an element were left out, lesson 13.9 would extend it. So it is defined everywhere.' },
      { say: 'The closure of $\\mathbb F_p$ is the union of finite fields. $\\mathbb F_{p^d} \\subseteq \\mathbb F_{p^n}$ exactly when $d \\mid n$, as we shall see. Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 1, 24, 1, 12)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const D = divs(v.n), rank = (d) => { let k = 0, m = d; for (let p = 2; m > 1; p++) while (m % p === 0) { m /= p; k++; } return k; }, top = rank(v.n), N = {}; D.forEach((d) => { const L = D.filter((e) => rank(e) === rank(d)), i = L.indexOf(d); N[d] = [200 + 92 * (i - (L.length - 1) / 2), 176 - (top ? (142 / top) * rank(d) : 71), d > 1 ? `p^{${d}}` : 'p', HUES[rank(d) % HUES.length]]; }); const E = D.flatMap((a) => D.filter((b) => b % a === 0 && rank(b) === rank(a) + 1).map((b) => [a, b])); hasse(g, N, E, { r: 17, size: 14 }); rowC(g, 0.8, `\\text{fields inside }\\mathbb F_{${v.n > 1 ? `p^{${v.n}}` : 'p'}}\\text{: }${D.length}`, 1, 'yellow', 18); return; }
      const o = at(0); g.circle([100, 104], 74, { c: 'yellow', w: 2.5, o }); g.circle([100, 128], 28, { c: 'blue', w: 2.5, o }); say(g, 'K', 100, 128, o, 'blue', 19); say(g, '\\overline K', 100, 54, o, 'yellow', 20); const p = at(1); say(g, 'A = K[\\dots, x_{f,i}, \\dots]', 286, 34, p, 'ink', 16); say(g, 'J\\text{: }f = \\textstyle\\prod_i (x - x_{f,i})', 286, 68, p, 'pink', 16); say(g, '1 \\notin J', 286, 102, at(2), 'green', 18); link(g, [286, 114], [286, 144], { gap: 0, c: 'soft', w: 2.5, o: at(3) }); say(g, 'L = A/\\mathfrak m', 286, 162, at(3), 'yellow', 18); if (at(4)) { const b = pt([100, 104], 74 + 30 * (1 - at(4)), 25); g.dot([b[0] - 16 * at(4), b[1] + 8 * at(4)], { c: 'red', r: 6, o: at(4) }); say(g, '\\beta', b[0] - 28 * at(4) - 2, b[1] + 16, at(4), 'red', 16); }
      rowC(g, 0, '\\text{every }f \\in K[x]\\text{ splits in }L', at(3), 'yellow', 16); rowC(g, 1.1, 'L\\text{ is algebraically closed}', at(4), 'red', 16); rowC(g, 2.2, '\\text{unique up to isomorphism}', at(5), 'green', 16);
    },
  },
  13.11: {
    title: 'Normal: all roots or none',
    beats: [
      { say: 'A finite extension $L/K$ is called normal if every irreducible $f \\in K[x]$ with one root in $L$ splits in $L$. $\\mathbb Q(\\sqrt[3]2)$ is not normal: it has one root of $x^3 - 2$, and the other two are not real.' },
      { say: 'A splitting field is normal. Let $L$ be the splitting field of $h$, $f$ irreducible with roots $\\alpha \\in L$ and $\\beta$. Then $K(\\alpha) \\cong K(\\beta)$.' },
      { say: '$L(\\alpha)$ and $L(\\beta)$ are splitting fields of $h$ over $K(\\alpha)$ and $K(\\beta)$. So the isomorphism extends, and $[L(\\beta) : K] = [L(\\alpha) : K] = [L : K]$. So $L(\\beta) = L$ and $\\beta \\in L$.' },
      { say: 'Conversely, let $L = K(\\alpha_1, \\dots, \\alpha_r)$ be normal. Multiply the minimal polynomials of the $\\alpha_i$. All of them split in $L$. So $L$ is a splitting field.' },
      { say: 'A third way to say it: every map of $L$ into $\\overline K$ that fixes $K$ has the image $L$. Generators can only go to roots of their minimal polynomials.' },
      { say: 'Careful with towers: $\\mathbb Q \\subset \\mathbb Q(\\sqrt 2) \\subset \\mathbb Q(\\sqrt[4]2)$. Both steps have degree $2$, so both are normal. But $x^4 - 2$ has roots $\\pm i\\sqrt[4]2$ outside: the whole is not normal.' },
      { say: 'Choose $n$: which roots of $x^n - 2$ lie in $\\mathbb Q(\\sqrt[n]2)$? The smallest normal field above it is the normal closure.' },
    ],
    controls: [slider('n', '$n$', 2, 10, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, four = end ? 0 : at(5), n = end ? v.n : four ? 4 : 3, O = [104, 104], P = ring(n, 70, O, 0), o = end || four ? 1 : at(0); axes(g, O, 90, o); g.circle(O, 70, { c: 'soft', w: 1.5, o }); P.forEach((p, i) => { const real = i === 0 || 2 * i === n; g.dot(p, { c: real ? 'yellow' : 'red', r: 8, ring: !real, w: 3, o }); });
      if (end) { const ok = n === 2; say(g, `\\mathbb Q(\\sqrt[${n}]2)`.replace('[2]', ''), 296, 50, 1, 'yellow', 20); say(g, `\\text{${n % 2 ? 1 : 2} of ${n} roots inside}`, 296, 88, 1, 'ink', 15); say(g, ok ? '\\text{normal}' : '\\text{not normal}', 296, 124, 1, ok ? 'green' : 'red', 18); rowC(g, 0.8, `\\text{normal closure: degree }${(n * phi(n)) / (n % 8 ? 1 : 2)}`, 1, 'green', 18); return; }
      if (four) { floorsUp(g, 296, [['\\mathbb Q', 1], ['\\mathbb Q(\\sqrt 2)', 1, 'blue', 2], ['\\mathbb Q(\\sqrt[4]2)', 1, 'yellow', 2]], { y: 168, h: 60, o: four, size: 17 }); } else { const q = at(1); say(g, 'K(\\alpha)', 240, 150, q, 'blue', 17); say(g, 'K(\\beta)', 350, 150, q, 'pink', 17); link(g, [266, 150], [326, 150], { gap: 0, w: 2.5, o: q }); say(g, '\\cong', 296, 138, q, 'ink', 15); const w = at(2); say(g, 'L(\\alpha) = L', 240, 70, w, 'blue', 16); say(g, 'L(\\beta)', 352, 70, w, 'pink', 17); [240, 350].forEach((x) => g.line([[x, 136], [x, 84]], { c: 'soft', w: 2.5, o: w })); link(g, [286, 70], [328, 70], { gap: 0, w: 2.5, o: w }); say(g, '\\cong', 306, 56, w, 'ink', 15); say(g, 'L(\\beta) = L', 296, 26, clamp(at(2) * 3 - 2), 'yellow', 17); }
      rowC(g, 0, '\\text{normal} \\iff \\text{splitting field of some }h', at(3), 'yellow', 16); rowC(g, 1.1, '\\sigma : L \\to \\overline K\\text{ fixes }K \\;\\Rightarrow\\; \\sigma(L) = L', at(4), 'green', 16); rowC(g, 2.2, '\\text{normal over normal need not be normal}', at(5), 'red', 16);
    }, fade: [5],
  },
  13.12: {
    title: 'Roots that fall together',
    beats: [
      { say: 'Can an irreducible polynomial have a double root? Let $f = (x - a)^2g$. Then $f\' = (x - a)(2g + (x - a)g\')$: the root $a$ is also a root of $f\'$.' },
      { say: 'If $a$ is a simple root, $f = (x - a)g$ with $g(a) \\ne 0$, then $f\'(a) = g(a) \\ne 0$. So $f$ has a repeated root exactly when $\\gcd(f, f\') \\ne 1$. Euclid finds this without any roots.' },
      { say: 'Now let $f$ be irreducible. A common factor would be $f$ itself. But $f\'$ has smaller degree. So $f\' = 0$. In characteristic $0$ this never happens: there all roots are different. Such an $f$ is called separable.' },
      { say: 'In characteristic $p$, $f\' = 0$ means that only powers of $x^p$ occur: $f = \\sum a_jx^{pj}$. Over a finite field each $a_j$ is a $p$th power $b_j^p$. Then $f = (\\sum b_jx^j)^p$ is not irreducible.' },
      { say: 'Fields in which every irreducible polynomial is separable are called perfect. $\\mathbb Q$ and all finite fields are perfect.' },
      { say: 'Not perfect: $K = \\mathbb F_p(t)$. $x^p - t$ is irreducible, by Eisenstein with the prime $t$. With $s^p = t$: $x^p - t = (x - s)^p$. One root, $p$ times.' },
      { say: 'Choose $p$ and $q$ in $x^3 + px + q$. It has a repeated root exactly when $4p^3 + 27q^2 = 0$: then the curve touches the axis.' },
    ],
    controls: [slider('p', '$p$', -4, 2, 1, -3), slider('q', '$q$', -4, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, pic = end ? 1 : 1 - at(2), [p, q] = end ? [v.p, v.q] : [-3, at(1) ? 2 - 1.2 * Math.sin(Math.PI * at(1)) : 2], S = (x) => 200 + 62 * x, T = (y) => 108 - 12 * y, f = (x) => x ** 3 + p * x + q; if (pic) { g.line([[30, 108], [370, 108]], { c: 'soft', w: 2, o: pic }); const pts = range(81, (i) => -2.6 + (5.2 * i) / 80).map((x) => [S(x), T(f(x))]).filter(([, y]) => y > 14 && y < 196); g.line(pts, { c: 'blue', w: 3.5, o: pic, upto: end ? 1 : at(0) }); if (!end) { g.dot([S(1), T(f(1))], { c: 'yellow', r: 7, o: at(0) * pic }); g.line([[S(1) - 40, T(f(1))], [S(1) + 40, T(f(1))]], { c: 'yellow', w: 2.5, o: at(0) * pic }); say(g, 'a', S(1) + 6, 126, at(0) * pic, 'yellow', 17); } }
      if (end) { const D = -4 * p ** 3 - 27 * q ** 2; rowC(g, 0, `f = x^3${p ? ` ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x` : ''}${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}`, 1, 'blue', 18); rowC(g, 1.4, D ? '\\gcd(f, f\') = 1' : '\\gcd(f, f\') \\ne 1\\text{: a repeated root}', 1, D ? 'green' : 'yellow', 17); return; }
      const w = at(2); say(g, "f' = 0\\;?", 200, 34, w, 'yellow', 21); say(g, '\\text{characteristic }0\\text{: never}', 200, 70, w, 'green', 16); say(g, 'f = \\textstyle\\sum a_jx^{pj} = \\sum b_j^px^{pj} = (\\sum b_jx^j)^p', 200, 110, at(3), 'pink', 17); say(g, 'x^p - t = (x - s)^p,\\quad s^p = t', 200, 158, at(5), 'red', 18); rowC(g, 0, "\\text{repeated root} \\iff \\gcd(f, f') \\ne 1", at(1), 'yellow', 16); rowC(g, 1.1, '\\text{perfect: }\\mathbb Q\\text{ and all finite fields}', at(4), 'green', 16); rowC(g, 2.2, '\\text{not perfect: }\\mathbb F_p(t)', at(5), 'red', 16);
    }, fade: [2],
  },
  13.13: {
    title: 'Counting maps into the closure',
    beats: [
      { say: 'Let $L/K$ be finite. How many maps $L \\to \\overline K$ fix $K$? For $L = K(\\alpha)$ we know it: one for each different root of the minimal polynomial. Call the number $[L : K]_s$, the separable degree.' },
      { say: 'In a tower $K \\subseteq M \\subseteq L$ each map of $M$ extends to $L$ in $[L : M]_s$ ways. So the numbers multiply, just as the degrees do.' },
      { say: 'One step $K(\\alpha)$ has at most as many maps as its degree. So $[L : K]_s \\le [L : K]$ always. Equality holds exactly when it holds in every step: when each new generator is separable over the field before.' },
      { say: 'If there is equality, it also holds for $K(\\alpha) \\subseteq L$ for every $\\alpha \\in L$: every element is separable. Then $L/K$ is called separable.' },
      { say: 'So separable generators give a separable field. And in a tower: if $L/M$ and $M/K$ are separable, both products agree, and $L/K$ is separable.' },
      { say: 'For $x^p - t$ over $\\mathbb F_p(t)$ there is only one map, but the degree is $p$. The quotient $[L : K]/[L : K]_s$ is the inseparable degree, a power of $p$.' },
      { say: 'Choose how many different roots each step has.' },
    ],
    controls: [slider('a', 'step 1', 1, 4, 1, 3), slider('b', 'step 2', 1, 3, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [a, b] = end ? [v.a, v.b] : [3, 2], o = end ? 1 : at(0), q = end ? 1 : at(1), root = [150, 172], A = range(a, (i) => [150 + (190 / a) * (i - (a - 1) / 2) * 1.3, 112]), w = 250 / (a * b), B = range(a * b, (i) => [150 + w * (i - (a * b - 1) / 2), 46]); A.forEach((p, i) => { g.line([root, p], { c: HUES[i], w: 2.5, o }); range(b, (j) => g.line([p, B[i * b + j]], { c: HUES[i], w: 2.5, o: q })); }); node(g, '', root, { r: 9, c: 'ink', o }); A.forEach((p, i) => node(g, '', p, { r: 9, c: HUES[i], o, fill: 0.7 })); B.forEach((p, i) => node(g, '', p, { r: 8, c: HUES[Math.floor(i / b)], o: q, fill: 0.7 }));
      say(g, 'K', 330, 172, o, 'ink', 19); say(g, 'M', 330, 112, o, 'blue', 19); say(g, 'L', 330, 46, q, 'yellow', 19); if (end) { rowC(g, 0.7, `[L : K]_s = ${a} \\cdot ${b} = ${a * b}`, 1, 'yellow', 20); return; } rowC(g, 0, '[L : K]_s = [L : M]_s\\,[M : K]_s \\le [L : K]', at(2), 'yellow', 16); rowC(g, 1.1, '\\text{equal} \\iff \\text{every element is separable}', at(3), 'green', 16); say(g, '\\text{separable over separable is separable}', 200, 14, at(4), 'pink', 14); rowC(g, 2.2, 'x^p - t\\text{: one map, degree }p', at(5), 'red', 16);
    },
  },
  13.14: {
    title: 'One element is enough',
    beats: [
      { say: 'Let $L = K(\\alpha, \\beta)$ be finite and separable, and $K$ infinite. We look for one $\\gamma$ with $L = K(\\gamma)$. Try $\\gamma = \\alpha + c\\beta$ with $c \\in K$.' },
      { say: 'Let $\\sigma_1, \\dots, \\sigma_n$ be all maps $L \\to \\overline K$ over $K$, with $n = [L : K]$. They send $\\gamma$ to $\\sigma_i\\alpha + c\\,\\sigma_i\\beta$. All of these are roots of the minimal polynomial of $\\gamma$.' },
      { say: 'Two of them agree only if $\\sigma_i\\alpha - \\sigma_j\\alpha = c(\\sigma_j\\beta - \\sigma_i\\beta)$. For each pair that is at most one $c$. So only finitely many $c$ are bad.' },
      { say: 'Choose a good $c$. Then $\\gamma$ has $n$ different images, so its degree is at least $n$. So $K(\\gamma) = L$: a finite separable extension has a primitive element. For more generators, repeat.' },
      { say: 'If $K$ is finite, so is $L$. Then the group $L^\\times$ is cyclic (lesson 13.16), and a generator of it is primitive.' },
      { say: 'Is $\\alpha + \\beta$ always good? No: take two roots of $x^3 - 2$. Here $n = 6$. Choose $c$ in $\\gamma = \\alpha_i + c\\alpha_j$. For $c = 0$ and $c = 1$ points fall together.' },
    ],
    controls: [slider('c', '$c$', -2, 2, 0.25, 1, (x) => String(x).replace('-', '−'))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, c = end ? v.c : at(2) > 0 && at(2) < 1 ? 0.5 - 0.5 * Math.sin(Math.PI * at(2)) : 0.5, O = [112, 104], R = 34, A = range(3, (i) => pt([0, 0], R, 120 * i)), G = range(3).flatMap((i) => range(3).filter((j) => j !== i).map((j) => [A[i][0] + c * A[j][0], A[i][1] + c * A[j][1], i])), o = end ? 1 : at(1); axes(g, O, 92, end ? 1 : at(0)); A.forEach(([x, y]) => g.dot([O[0] + x, O[1] + y], { c: 'soft', r: 5, o: end ? 1 : at(0) })); const seen = new Map(); G.forEach(([x, y, i]) => { const k = `${x.toFixed(1)},${y.toFixed(1)}`; seen.set(k, (seen.get(k) ?? 0) + 1); g.dot([O[0] + x, O[1] + y], { c: HUES[i], r: 7, o }); }); seen.forEach((m, k) => { if (m > 1) { const [x, y] = k.split(',').map(Number); g.dot([O[0] + x, O[1] + y], { c: 'red', r: 11, ring: true, w: 2.5, o }); } });
      say(g, '\\gamma = \\alpha + c\\beta', 300, 34, end ? 1 : at(0), 'yellow', 20); if (end) { say(g, `c = ${c}`, 300, 76, 1, 'ink', 19); say(g, `\\text{different images: }${seen.size}`, 300, 116, 1, seen.size === 6 ? 'green' : 'red', 16); rowC(g, 0.8, seen.size === 6 ? '\\mathbb Q(\\gamma) = \\mathbb Q(\\sqrt[3]2, \\omega)' : `\\gamma\\text{ has only degree }${seen.size}`, 1, seen.size === 6 ? 'green' : 'red', 18); return; }
      say(g, '\\sigma_i\\gamma = \\sigma_i\\alpha + c\\,\\sigma_i\\beta', 300, 76, at(1), 'ink', 16); say(g, 'c = \\frac{\\sigma_i\\alpha - \\sigma_j\\alpha}{\\sigma_j\\beta - \\sigma_i\\beta}', 300, 126, at(2), 'red', 18); rowC(g, 0, '\\text{only finitely many }c\\text{ are bad}', at(2), 'red', 16); rowC(g, 1.1, 'K\\text{ infinite: }L = K(\\gamma)', at(3), 'green', 17); rowC(g, 2.2, 'K\\text{ finite: }L^\\times\\text{ is cyclic}', at(4), 'pink', 16);
    },
  },
  13.15: {
    title: 'Fields in between',
    beats: [
      { say: 'When does a finite extension have a primitive element? Exactly when there are only finitely many fields between $K$ and $L$. Let first $L = K(\\gamma)$, and $f$ the minimal polynomial of $\\gamma$ over $K$.' },
      { say: 'Let $M$ lie between, and $g$ the minimal polynomial of $\\gamma$ over $M$. Then $g$ divides $f$. Let $M\'$ be the field generated by the coefficients of $g$. So $M\' \\subseteq M$.' },
      { say: '$g$ is also the minimal polynomial of $\\gamma$ over $M\'$. So $[L : M\'] = \\deg g = [L : M]$, and $M\' = M$. So $g$ determines $M$. And $f$ has only finitely many divisors $g$ in $L[x]$.' },
      { say: 'Conversely, let there be finitely many fields, and $K$ infinite. Two of the fields $K(\\alpha + c\\beta)$ agree, for $c \\ne c\'$. It contains $(c - c\')\\beta$, so $\\beta$ and $\\alpha$. So $K(\\alpha, \\beta) = K(\\alpha + c\\beta)$.' },
      { say: 'A counterexample: $L = \\mathbb F_p(s, t)$ over $K = \\mathbb F_p(s^p, t^p)$, of degree $p^2$. For every $z \\in L$ we have $z^p \\in K$. So every element has degree at most $p$. No primitive element, and infinitely many fields.' },
      { say: 'Take the fields $K(s + ct)$ for different $c \\in K$. If two of them were equal, that field would contain $s$ and $t$, and have degree $p^2$. So all are different. Choose how many.' },
    ],
    controls: [slider('k', 'values of $c$', 1, 9, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, bad = end ? 1 : at(4), k = end ? v.k : 5, top = [110, 30], bot = [110, 178], o = end ? 1 : at(0); if (!bad) { hasse(g, { K: [...bot, 'K'], L: [...top, 'L', 'yellow'], A: [50, 104, 'M_1', 'pink'], B: [110, 104, 'M_2', 'pink'], C: [170, 104, 'M_3', 'pink'] }, [['K', 'A'], ['K', 'B'], ['K', 'C'], ['A', 'L'], ['B', 'L'], ['C', 'L']], { o, r: 16, size: 15 }); say(g, 'L = K(\\gamma)', 296, 34, o, 'yellow', 18); say(g, 'g \\mid f', 296, 72, at(1), 'pink', 19); say(g, 'M = K(\\text{coefficients of }g)', 288, 108, at(2), 'pink', 14); say(g, 'K(\\alpha + c\\beta) = K(\\alpha + c\'\\beta)', 290, 150, at(3), 'green', 15); } else { const X = range(k, (i) => 200 + (320 / Math.max(k, 5)) * (i - (k - 1) / 2)), T = [200, 30], S = [200, 178]; X.forEach((x, i) => { g.line([S, [x, 104], T], { c: HUES[i], w: 2.5, o: bad }); node(g, '', [x, 104], { r: 11, c: HUES[i], fill: 0.6, o: bad }); }); say(g, '\\mathbb F_p(s, t)', 262, 30, bad, 'yellow', 17); say(g, '\\mathbb F_p(s^p, t^p)', 270, 180, bad, 'ink', 17); node(g, '', T, { r: 8, c: 'yellow', o: bad }); node(g, '', S, { r: 8, c: 'ink', o: bad }); }
      if (end) { rowC(g, 0, `${k}\\text{ field${k > 1 ? 's' : ''} }K(s + ct)\\text{ so far, and no end}`, 1, 'red', 17); rowC(g, 1.3, 'z^p \\in K\\text{ for every }z', 1, 'soft', 16); return; } rowC(g, 0, 'g\\text{ determines }M\\text{: finitely many fields}', at(2), 'pink', 16); rowC(g, 1.1, '\\text{finitely many fields} \\Rightarrow L = K(\\gamma)', at(3), 'green', 16); rowC(g, 2.2, '[L : K] = p^2\\text{, but every }z\\text{ has degree} \\le p', at(4), 'red', 15);
    }, fade: [4],
  },
  13.16: {
    title: 'One field for each prime power',
    beats: [
      { say: 'Let $F$ be a finite field. Its characteristic is a prime $p$, so it contains $\\mathbb F_p$. It is a vector space over $\\mathbb F_p$ of some dimension $n$. So it has $q = p^n$ elements.' },
      { say: 'The group $F^\\times$ has $q - 1$ elements. So $x^{q-1} = 1$ for $x \\ne 0$, and $x^q = x$ for all $x \\in F$. So the $q$ elements are exactly the roots of $x^q - x$.' },
      { say: 'So $F$ is the splitting field of $x^q - x$ over $\\mathbb F_p$. Splitting fields are unique: two fields with $q$ elements are isomorphic.' },
      { say: 'Does it exist? Take the roots of $x^q - x$ in a splitting field. The derivative is $-1$, so there are $q$ different ones. And $(a + b)^q = a^q + b^q$: they are closed under $+$, $\\cdot$ and inverses. A field with $q$ elements.' },
      { say: 'Why is $F^\\times$ cyclic? Let $m$ be the least common multiple of all orders. In an abelian group some element has order $m$. All $q - 1$ elements are roots of $x^m - 1$. So $m \\ge q - 1$, and so $m = q - 1$.' },
      { say: 'So all nonzero elements are powers of one $u$: a wheel. Choose $q$, and a divisor of $q - 1$: its powers form the only subgroup of that size.' },
    ],
    controls: [slider('q', '$q$', 0, 9, 1, 5, (i) => String([4, 5, 7, 8, 9, 11, 13, 16, 17, 25][i])), slider('d', 'divisor number', 1, 8, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, q = end ? [4, 5, 7, 8, 9, 11, 13, 16, 17, 25][v.q] : 9, D = divs(q - 1), d = end ? D[(v.d - 1) % D.length] : 0, O = [112, 104], P = ring(q - 1, 76, O, 90).map((_, i) => pt(O, 76, 90 - (360 * i) / (q - 1))), o = end ? 1 : at(0); node(g, '0', O, { r: 13, size: 14, c: 'soft', o }); P.forEach((p, i) => { const on = end ? i % ((q - 1) / d) === 0 : at(4) > 0; node(g, end || at(4) ? (i ? `u${i > 1 ? `^{${i}}` : ''}` : '1') : '', p, { r: q > 17 ? 9 : 13, size: q > 17 ? 11 : 13, c: on ? 'yellow' : 'blue', fill: on ? 0.55 : 0.25, o }); }); if (!end && at(4)) range(8, (i) => link(g, P[i], P[(i + 1) % 8], { gap: 15, c: 'yellow', w: 2.5, o: clamp(at(4) * 8 - i) }));
      if (end) { say(g, `\\mathbb F_{${q}}^\\times \\cong \\mathbb Z/${q - 1}`, 304, 50, 1, 'blue', 18); say(g, `\\text{subgroup of size }${d}`, 304, 92, 1, 'yellow', 16); say(g, `\\text{generators: }${phi(q - 1)}`, 304, 130, 1, 'green', 16); rowC(g, 0.8, `\\text{yellow: the roots of }x^{${d}} - 1`.replace('^{1}', ''), 1, 'yellow', 17); return; }
      say(g, 'q = p^n', 304, 36, at(0), 'ink', 19); say(g, 'x^q = x', 304, 74, at(1), 'blue', 20); say(g, '(a + b)^q = a^q + b^q', 304, 118, at(3), 'green', 17); say(g, 'm = q - 1', 304, 160, at(4), 'yellow', 18); rowC(g, 0, 'F = \\text{all roots of }x^q - x', at(1), 'blue', 16); rowC(g, 1.1, '\\text{exactly one field with }p^n\\text{ elements}', at(2), 'green', 16); rowC(g, 2.2, 'F^\\times\\text{ is cyclic}', at(4), 'yellow', 16);
    },
  },
};
