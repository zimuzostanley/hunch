// Chapter 15, first part: roots of unity, the group of Q(zeta_n), polygons, periods, the quadratic subfield, abelian groups over Q.
import { HUES, clamp, gcd, hud, link, mod, node, pt, range, ring, rowC, slider } from './lib.js';
import { floorsUp, say } from './l13.js';
const divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0), memo = {};
/** Coefficients of the cyclotomic polynomial, constant term first. */
export const Phi = (n) => (memo[n] ??= (() => { let f = [-1, ...range(n - 1, () => 0), 1]; for (const d of divs(n).slice(0, -1)) { const g = Phi(d), q = []; f = [...f]; for (let i = f.length - g.length; i >= 0; i--) { const c = f[i + g.length - 1]; q[i] = c; g.forEach((x, j) => { f[i + j] -= c * x; }); } f = q; } return f; })());
export const tot = (n) => range(n, (i) => i + 1).filter((k) => gcd(k, n) === 1).length, facs = (n) => { const o = []; for (let p = 2; n > 1; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) o.push([p, k]); } return o; }, poly = (c, x = 'x') => { let s = ''; for (let i = c.length - 1; i >= 0; i--) { const a = c[i]; if (!a) continue; const p = i ? (i > 1 ? `${x}^{${i}}` : x) : ''; s += `${a < 0 ? (s ? ' - ' : '-') : s ? ' + ' : ''}${Math.abs(a) === 1 && p ? '' : Math.abs(a)}${p}`; } return s || '0'; };
const at0 = (O, R, n, k) => pt(O, R, (360 * k) / n), PR = [2, 3, 5, 7, 11, 13], legendre = (a, p) => { let x = 1; for (let i = 0; i < (p - 1) / 2; i++) x = (x * a) % p; return x === p - 1 ? -1 : x; }, isP = (n) => n > 1 && facs(n).length === 1 && facs(n)[0][1] === 1;
const g17 = range(16).reduce((l) => [...l, (l.at(-1) * 3) % 17], [1]).slice(0, 16), per17 = (e) => range(e, (j) => range(16 / e, (i) => g17[(j + e * i) % 16])), re = (l, p) => l.reduce((s, k) => s + Math.cos((2 * Math.PI * k) / p), 0);

export default {
  15: {
    title: 'Roots of unity, sorted by order',
    beats: [
      { say: 'The solutions of $x^n = 1$ lie evenly on a circle: $1, \\zeta, \\zeta^2, \\dots$ with $\\zeta = e^{2\\pi i/n}$. Here $n = 12$. Some of them solve $x^d = 1$ already for a smaller $d$.' },
      { say: 'Give every root the colour of its order. The yellow ones have order exactly $12$. They are called primitive. $\\zeta^k$ is primitive when $\\gcd(k, 12) = 1$: that makes $\\varphi(12) = 4$.' },
      { say: 'Let $\\Phi_n$ be the product of $x - \\omega$ over all primitive $\\omega$. Each root of $x^n - 1$ has one order $d$, and $d \\mid n$. So $x^n - 1 = \\prod_{d \\mid n}\\Phi_d$.' },
      { say: 'So we find $\\Phi_n$ by division. $\\Phi_4 = \\frac{x^4 - 1}{(x - 1)(x + 1)} = x^2 + 1$, and $\\Phi_{12} = x^4 - x^2 + 1$. We always divide by polynomials with leading coefficient $1$, so all coefficients are integers.' },
      { say: 'Are they always $0$, $1$ or $-1$? Up to $n = 104$ yes. But $\\Phi_{105}$ contains $-2x^{41}$. A pattern in $104$ cases proves nothing.' },
      { say: 'Choose $n$. The bars show the coefficients of $\\Phi_n$.' },
    ],
    controls: [slider('n', '$n$', 1, 105, 1, 30)],
    draw(g, at, v) {
      hud(g); const bars = (n, o) => { const f = Phi(n), w = Math.min(24, 340 / f.length), y = 100; g.line([[20, y], [380, y]], { c: 'soft', w: 1.5, o }); f.forEach((c, i) => { if (c) g.line([[200 + w * (i - (f.length - 1) / 2), y], [200 + w * (i - (f.length - 1) / 2), y - 34 * c]], { c: Math.abs(c) > 1 ? 'red' : c > 0 ? 'yellow' : 'blue', w: Math.max(2.5, w * 0.6), o }); }); };
      if (at(5) > 0) { const n = v.n, f = Phi(n), s = poly(f); bars(n, 1); say(g, `\\Phi_{${n}}`, 200, 24, 1, 'yellow', 21); rowC(g, 0, f.length < 14 && s.length < 60 ? s : `${s.split(/(?= [+-] )/).slice(0, 3).join('')} \\,\\cdots`, 1, 'ink', f.length < 14 && s.length < 60 ? 14 : 16); rowC(g, 1.3, `\\text{degree }\\varphi(${n}) = ${f.length - 1}`, 1, 'green', 17); return; }
      const far = at(4), k = 1 - far; if (far > 0) { bars(105, far); say(g, '\\Phi_{105}', 200, 24, far, 'yellow', 21); say(g, '-2x^{41}', 176, 190, far, 'red', 17); rowC(g, 0.6, '\\text{the first coefficient that is not }0, \\pm 1', far, 'red', 17); }
      if (k > 0) { const O = [110, 104], q = at(1), H = { 1: 'red', 2: 'pink', 3: 'green', 4: 'blue', 6: '#b39ddb', 12: 'yellow' }; g.circle(O, 74, { c: 'soft', w: 1.5, o: k }); range(12, (i) => { const d = 12 / gcd(i, 12), p = at0(O, 74, 12, i); g.dot(p, { c: q > 0.5 ? H[d] : 'ink', r: 6 + (d === 12 ? 3 * q : 0), o: k * clamp(12 * at(0) - i + 1) }); if (i < 2 || q) say(g, i ? (i === 1 ? '\\zeta' : `\\zeta^{${i}}`) : '1', ...at0(O, 94, 12, i), k * (i < 2 ? 1 : q), q > 0.5 ? H[d] : 'ink', 13); }); [1, 2, 3, 4, 6, 12].forEach((d, i) => { const y = 26 + 30 * i; g.dot([222, y], { c: H[d], r: 6, o: q * k }); say(g, `\\text{order }${d}`, 268, y, q * k * clamp(1 - 2 * at(3)), H[d], 14); say(g, `\\Phi_{${d}} = ${['x - 1', 'x + 1', 'x^2 + x + 1', 'x^2 + 1', 'x^2 - x + 1', 'x^4 - x^2 + 1'][i]}`, 310, y, clamp(2 * at(3) - 1) * k, H[d], 15); }); rowC(g, 0, 'x^{12} - 1 = \\Phi_1\\Phi_2\\Phi_3\\Phi_4\\Phi_6\\Phi_{12}', at(2) * k, 'yellow', 17); rowC(g, 1.4, 'x^n - 1 = \\textstyle\\prod_{d \\mid n}\\Phi_d,\\quad \\deg \\Phi_n = \\varphi(n)', at(2) * k, 'ink', 16); }
    },
  },
  15.1: {
    title: '$\\Phi_n$ cannot be factored',
    beats: [
      { say: 'Let $f$ be the minimal polynomial of $\\zeta$ over $\\mathbb Q$. It divides $\\Phi_n$. We show that every primitive root is a root of $f$. Then $f = \\Phi_n$, so $\\Phi_n$ is irreducible.' },
      { say: 'The primitive roots are $\\zeta^k$ with $\\gcd(k, n) = 1$. Such a $k$ is a product of primes $p$ that do not divide $n$. So go in steps. Claim: if $f(\\omega) = 0$, then $f(\\omega^p) = 0$.' },
      { say: 'Suppose not. By Gauss $x^n - 1 = f \\cdot h$ with integer coefficients. Then $h(\\omega^p) = 0$. So $\\omega$ is a root of $h(x^p)$, and $f$ divides $h(x^p)$.' },
      { say: 'Now go modulo $p$. There $h(x^p) = h(x)^p$, by the Frobenius map. So modulo $p$ the polynomials $f$ and $h$ have a common factor.' },
      { say: 'Then $x^n - 1 = fh$ has a multiple root modulo $p$. But its derivative $nx^{n-1}$ is $0$ only at $x = 0$, because $p \\nmid n$. So there is no multiple root: a contradiction.' },
      { say: 'So $f$ has all primitive roots, and $[\\mathbb Q(\\zeta_n) : \\mathbb Q] = \\varphi(n)$. Eisenstein gave this only for prime powers.' },
      { say: 'Choose $n$ and a prime. The arrows show $\\omega \\mapsto \\omega^p$ on the primitive roots. One prime alone may not reach all of them. All primes together do.' },
    ],
    controls: [slider('n', '$n$', 5, 24, 1, 15), slider('p', '$p$', 0, 5, 1, 0, (i) => String(PR[Math.round(i)]))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : 12, p = end ? PR[v.p] : 5, O = [end ? 200 : 104, 104], R0 = 74, prim = range(n).filter((k) => gcd(k, n) === 1), bad = n % p === 0; g.circle(O, R0, { c: 'soft', w: 1.5 }); range(n, (k) => g.dot(at0(O, R0, n, k), { c: 'soft', r: 3 }));
      if (end) { const seen = new Set(); let c = 0; prim.forEach((s) => { if (seen.has(s) || bad) return; let x = s; do { seen.add(x); const y = (x * p) % n; if (y !== x) link(g, at0(O, R0, n, x), at0(O, R0, n, y), { gap: 9, bend: 6, c: HUES[c % HUES.length] }); x = y; } while (x !== s); c++; }); prim.forEach((k) => g.dot(at0(O, R0, n, k), { c: 'yellow', r: 7 })); rowC(g, 0.1, bad ? `${p}\\text{ divides }${n}\\text{: not allowed}` : `\\omega \\mapsto \\omega^{${p}}\\text{: }${c}\\text{ orbit${c > 1 ? 's' : ''} on }${prim.length}\\text{ primitive roots}`, 1, bad ? 'red' : 'ink', 16); rowC(g, 1.4, `[\\mathbb Q(\\zeta_{${n}}) : \\mathbb Q] = \\varphi(${n}) = ${prim.length}`, 1, 'yellow', 17); return; }
      const all = at(5); prim.forEach((k) => g.dot(at0(O, R0, n, k), { c: k === 1 || all > 0.5 ? 'yellow' : 'pink', r: 8 })); prim.forEach((k) => say(g, k === 1 ? '\\zeta' : `\\zeta^{${k}}`, ...at0(O, R0 + 20, n, k), 1, 'ink', 14)); link(g, at0(O, R0, n, 1), at0(O, R0, n, 5), { gap: 10, bend: 10, c: 'green', w: 3, o: at(1) }); say(g, '\\omega \\mapsto \\omega^p', 104, 104, at(1), 'green', 15);
      say(g, 'f(\\zeta) = 0,\\; f \\mid \\Phi_n', 302, 30, at(0), 'yellow', 16); say(g, 'x^n - 1 = f\\,h', 302, 66, at(2), 'ink', 16); say(g, 'f \\mid h(x^p)', 302, 96, at(2), 'pink', 16); say(g, 'h(x^p) \\equiv h(x)^p', 302, 132, at(3), 'blue', 16); say(g, 'nx^{n-1} \\not\\equiv 0', 302, 168, at(4), 'red', 16); rowC(g, 0, '\\text{mod }p\\text{: }f\\text{ and }h\\text{ would share a root}', at(3), 'blue', 16); rowC(g, 1.4, 'f = \\Phi_n,\\quad [\\mathbb Q(\\zeta_n) : \\mathbb Q] = \\varphi(n)', at(5), 'yellow', 17);
    },
  },
  15.2: {
    title: 'The group of $\\mathbb Q(\\zeta_n)$',
    beats: [
      { say: '$L = \\mathbb Q(\\zeta_n)$ contains all powers of $\\zeta_n$. So $x^n - 1$ splits in $L$, and $L/\\mathbb Q$ is Galois of degree $\\varphi(n)$.' },
      { say: 'An automorphism is known when we know where $\\zeta$ goes. It goes to a primitive root: $\\sigma_k(\\zeta) = \\zeta^k$ with $\\gcd(k, n) = 1$. There are $\\varphi(n)$ such $k$, and all occur.' },
      { say: '$\\sigma_j\\sigma_k(\\zeta) = \\sigma_j(\\zeta)^k = \\zeta^{jk}$. So composing means multiplying the numbers modulo $n$: $\\operatorname{Gal}(L/\\mathbb Q) \\cong (\\mathbb Z/n)^\\times$. This group is abelian.' },
      { say: '$\\sigma_{-1}$ sends $\\zeta$ to $\\zeta^{-1}$: this is complex conjugation. It fixes $\\zeta + \\zeta^{-1} = 2\\cos\\frac{2\\pi}n$. No other $\\sigma_k$ does. So $\\cos\\frac{2\\pi}n$ has degree $\\frac{\\varphi(n)}2$, for $n > 2$.' },
      { say: 'The fields inside belong to the subgroups of $(\\mathbb Z/n)^\\times$. For $n = 12$ this is $\\{1, 5, 7, 11\\}$, and every square is $1$. So there are three fields between: $\\mathbb Q(i)$, $\\mathbb Q(\\sqrt{-3})$, $\\mathbb Q(\\sqrt 3)$.' },
      { say: 'If $n$ is odd, $-\\zeta_n$ has order $2n$. So $\\mathbb Q(\\zeta_{2n}) = \\mathbb Q(\\zeta_n)$, and $\\varphi(2n) = \\varphi(n)$ agrees with that. In all other cases different $n$ give different fields.' },
      { say: 'Choose $n$ and $k$, and watch where $\\sigma_k$ sends each root.' },
    ],
    controls: [slider('n', '$n$', 3, 20, 1, 9), slider('k', '$k$', 1, 19, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { n } = v, k = v.k % n, O = [200, 104], bad = gcd(k, n) > 1; g.circle(O, 76, { c: 'soft', w: 1.5 }); if (!bad) range(n, (j) => { const y = (j * k) % n; if (y !== j) link(g, at0(O, 76, n, j), at0(O, 76, n, y), { gap: 9, bend: 7, c: HUES[j % 6] }); }); range(n, (j) => { g.dot(at0(O, 76, n, j), { c: gcd(j, n) === 1 ? 'yellow' : 'soft', r: 6 }); say(g, String(j), ...at0(O, 93, n, j), 1, 'soft', 12); }); let o = 1, x = k; while (!bad && x !== 1 % n) { x = (x * k) % n; o++; } rowC(g, 0, bad ? `\\gcd(${k}, ${n}) = ${gcd(k, n)}\\text{: no automorphism}` : `\\sigma_{${k}}\\text{ has order }${o}\\text{ in a group of }${tot(n)}`, 1, bad ? 'red' : 'green', 17); rowC(g, 1.3, bad ? '\\text{the image of }\\zeta\\text{ must be primitive}' : `\\zeta^j \\mapsto \\zeta^{${k === 1 ? '' : k}j}`, 1, 'soft', 16); return; }
      const O = [104, 104], P = [1, 5, 7, 11], w = at(1), c = at(3), up = at(4); g.circle(O, 74, { c: 'soft', w: 1.5 }); range(12, (k) => g.dot(at0(O, 74, 12, k), { c: 'soft', r: 4, o: clamp(12 * at(0) - k + 1) })); say(g, 'x^{12} - 1\\text{ splits in }\\mathbb Q(\\zeta)', 300, 104, at(0) * (1 - w), 'yellow', 16); P.forEach((k, i) => { g.dot(at0(O, 74, 12, k), { c: HUES[i], r: 8, o: k === 1 ? 1 : w }); say(g, k === 1 ? '\\zeta' : `\\zeta^{${k}}`, ...at0(O, 94, 12, k), k === 1 ? 1 : w, HUES[i], 14); if (i) link(g, at0(O, 74, 12, 1), at0(O, 74, 12, k), { gap: 11, bend: i === 2 ? 0 : 10, c: HUES[i], w: 2.5, o: w * (c > 0 && i !== 3 ? 1 - 0.7 * c : 1) }); }); g.line([at0(O, 74, 12, 1), at0(O, 74, 12, 11)], { c: 'yellow', w: 2, dash: [5, 4], o: c });
      const u = 1 - up; say(g, '\\sigma_k(\\zeta) = \\zeta^k', 300, 34, w * u, 'ink', 17); say(g, '\\sigma_j\\sigma_k = \\sigma_{jk}', 300, 72, at(2) * u, 'green', 17); say(g, '\\zeta + \\zeta^{-1} = 2\\cos\\tfrac{2\\pi}n', 300, 116, c * u, 'yellow', 16); say(g, '\\text{degree }\\tfrac{\\varphi(n)}2', 300, 156, c * u, 'yellow', 16);
      if (up > 0) { const T = [300, 30], B = [300, 172], M = [[236, 100, '\\mathbb Q(i)'], [300, 100, '\\mathbb Q(\\sqrt{-3})'], [364, 100, '\\mathbb Q(\\sqrt 3)']]; M.forEach(([x, y, s], i) => { g.line([[T[0], T[1] + 12], [x, y - 12]], { c: HUES[i + 1], w: 2, o: up }); g.line([[B[0], B[1] - 12], [x, y + 12]], { c: HUES[i + 1], w: 2, o: up }); say(g, s, x, y, up, HUES[i + 1], 13); }); say(g, '\\mathbb Q(\\zeta_{12})', ...T, up, 'yellow', 16); say(g, '\\mathbb Q', ...B, up, 'ink', 16); }
      rowC(g, 0, '\\operatorname{Gal}(\\mathbb Q(\\zeta_n)/\\mathbb Q) \\cong (\\mathbb Z/n)^\\times', at(2), 'green', 18); rowC(g, 1.4, 'n\\text{ odd: }\\mathbb Q(\\zeta_{2n}) = \\mathbb Q(\\zeta_n)', at(5), 'pink', 17);
    },
  },
  15.3: {
    title: 'Which polygons can be constructed?',
    beats: [
      { say: 'To construct the regular $n$-gon is to construct $\\cos\\frac{2\\pi}n$. Its degree is $\\frac{\\varphi(n)}2$, and a constructible number has a power of $2$ as its degree. So $\\varphi(n)$ must be a power of $2$.' },
      { say: 'This is also enough. Let $\\varphi(n) = 2^m$. The group is abelian of order $2^m$, so it has a chain of subgroups with each of index $2$ in the last. So the fields form a tower of steps of degree $2$: only square roots.' },
      { say: 'When is $\\varphi(n)$ a power of $2$? $\\varphi(n)$ is the product of all $p^{k-1}(p - 1)$. So an odd prime $p$ may occur only once, and $p - 1$ must be a power of $2$.' },
      { say: 'When is $2^m + 1$ prime? If $m = ab$ with $b > 1$ odd, then $2^a + 1$ divides $2^{ab} + 1$. So $m$ itself is a power of $2$. The known ones are $3, 5, 17, 257, 65537$: Fermat primes.' },
      { say: 'So the $n$-gon can be constructed exactly when $n = 2^kp_1 \\cdots p_r$ with different Fermat primes $p_i$. Nobody knows whether there are more of them.' },
      { say: 'Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 3, 68, 1, 17)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const n = v.n, f = facs(n), t = tot(n), ok = Number.isInteger(Math.log2(t)); g.poly(range(n, (i) => pt([110, 104], 80, 90 + (360 * i) / n)), { c: ok ? 'green' : 'red', fill: 0.15, w: 2.5 }); say(g, `n = ${n}`, 302, 40, 1, 'ink', 21); say(g, `= ${f.map(([p, k]) => (k > 1 ? `${p}^{${k}}` : p)).join(' \\cdot ')}`, 302, 76, 1, 'soft', 18); say(g, `\\varphi(n) = ${t}`, 302, 120, 1, 'yellow', 19); const badp = f.find(([p, k]) => p > 2 && (k > 1 || !Number.isInteger(Math.log2(p - 1)))); rowC(g, 0, ok ? `${t} = 2^{${Math.log2(t)}}\\text{: can be constructed}` : '\\text{cannot be constructed}', 1, ok ? 'green' : 'red', 18); rowC(g, 1.3, ok ? '\\text{only }2\\text{ and different Fermat primes}' : badp[1] > 1 ? `${badp[0]}\\text{ occurs more than once}` : `${badp[0]}\\text{ is not a Fermat prime}`, 1, 'soft', 16); return; }
      const A = ring(17, 72, [100, 104]), q = at(1); g.poly(A, { c: 'blue', fill: 0.14, w: 2.5 }); g.line([[100, 104], A[0]], { c: 'soft', w: 2 }); g.line([[100, 104], A[1]], { c: 'soft', w: 2 }); say(g, 'n = 17', 100, 130, 1, 'soft', 15); floorsUp(g, 226, [['\\mathbb Q', q], ['K_1', q, 'ink', 2], ['K_2', q, 'ink', 2], ['K_3', q, 'ink', 2], ['\\mathbb Q(\\zeta_{17})', q, 'yellow', 2]], { y: 180, h: 40, size: 15 }); const F = at(2); say(g, '\\varphi(p^k) = p^{k-1}(p-1)', 322, 44, F, 'pink', 14); say(g, 'p - 1 = 2^m', 322, 78, F, 'pink', 16); say(g, '3,\\; 5,\\; 17,', 322, 128, at(3), 'green', 18); say(g, '257,\\; 65537', 322, 156, at(3), 'green', 18); rowC(g, 0, '[\\mathbb Q(\\cos\\tfrac{2\\pi}n) : \\mathbb Q] = \\tfrac{\\varphi(n)}2', at(0), 'yellow', 17); rowC(g, 1.5, 'n = 2^kp_1 \\cdots p_r,\\quad p_i\\text{ different Fermat primes}', at(4), 'green', 16);
    },
  },
  15.4: {
    title: 'Halving four times: the 17-gon',
    beats: [
      { say: 'Let $p = 17$. The group $(\\mathbb Z/17)^\\times$ is cyclic of order $16$, generated by $3$. Order the roots as $\\zeta, \\zeta^3, \\zeta^9, \\zeta^{10}, \\dots$: each is the cube of the last. $\\sigma_3$ moves one step.' },
      { say: 'Take every second one. This gives two sums with $8$ terms, $\\eta_0$ and $\\eta_1$. They are called periods. $\\sigma_3$ swaps them, and $\\sigma_3^2$ fixes both. So they have degree $2$.' },
      { say: '$\\eta_0 + \\eta_1 = -1$, the sum of all roots except $1$. And $\\eta_0\\eta_1 = -4$. So they are the roots of $y^2 + y - 4$: $\\frac{-1 \\pm \\sqrt{17}}2$. The first square root.' },
      { say: 'Halve again: four sums with $4$ terms. Two of them add up to $\\eta_0$, and their product is $-1$. So each is a root of $y^2 - \\eta_0y - 1$. The second square root.' },
      { say: 'Again: eight sums with $2$ terms. One of them is $\\zeta + \\zeta^{-1} = 2\\cos\\frac{2\\pi}{17}$. So three square roots after another give this number, and the $17$-gon can be constructed. Gauss found this in 1796.' },
      { say: 'In general let $p$ be prime and $p - 1 = ef$. The $e$ periods with $f$ terms are different, because $\\zeta, \\dots, \\zeta^{p-1}$ are independent. Each generates the one field of degree $e$.' },
      { say: 'Choose how often to halve. Roots of one colour are added. The dots on the line are the sums.' },
    ],
    controls: [slider('k', 'halvings', 0, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, k = end ? v.k : at(4) > 0.5 ? 3 : at(3) > 0.5 ? 2 : at(1) > 0.5 ? 1 : 0, e = 2 ** k, P = per17(e), O = [104, 104], cls = (r) => P.findIndex((l) => l.includes(r)), col = (j) => HUES[[1, 0, 3, 2, 7, 8, 6, 9, 10, 4, 5, 11, 1, 0, 3, 2][j]]; g.circle(O, 76, { c: 'soft', w: 1.5 }); g.dot(at0(O, 76, 17, 0), { c: 'soft', r: 4 }); range(16, (i) => { const r = i + 1; g.dot(at0(O, 76, 17, r), { c: col(cls(r)), r: 8 }); }); if (!end && at(1) < 1) range(5, (i) => link(g, at0(O, 76, 17, g17[i]), at0(O, 76, 17, g17[i + 1]), { gap: 10, c: 'ink', o: at(0) * (1 - at(1)), upto: clamp(at(0) * 5 - i) }));
      if (k > 0 && k < 4) { const X = (x) => 296 + 26 * x, y = 176; g.line([[200, y], [392, y]], { c: 'soft', w: 1.5 }); P.forEach((l, j) => g.dot([X(re(l, 17)), y], { c: col(j), r: 6 })); g.line([[X(0), y - 5], [X(0), y + 5]], { c: 'soft', w: 2 }); say(g, '0', X(0), y + 16, 1, 'soft', 13); }
      if (end) { say(g, `${e}\\text{ period${e > 1 ? 's' : ''}, }${16 / e}\\text{ term${e < 16 ? 's' : ''}}`, 300, 40, 1, 'ink', 17); say(g, e === 1 ? '\\text{sum} = -1' : e === 2 ? 'y^2 + y - 4' : e === 4 ? 'y^2 - \\eta_0 y - 1' : e === 8 ? '2\\cos\\tfrac{2\\pi j}{17}' : '\\zeta^j', 300, 84, 1, 'yellow', 18); rowC(g, 0.4, `\\text{field of degree }${e}\\text{, fixed by }${16 / e}\\text{ automorphisms}`, 1, 'green', 17); return; }
      say(g, '3 \\text{ generates } (\\mathbb Z/17)^\\times', 302, 30, at(0) * (1 - at(1)), 'ink', 15); say(g, '\\zeta \\to \\zeta^3 \\to \\zeta^9 \\to \\zeta^{10}', 302, 62, at(0) * (1 - at(1)), 'ink', 15); say(g, '\\eta_0 = \\zeta + \\zeta^9 + \\zeta^{13} + \\cdots', 300, 30, at(1), 'yellow', 14); say(g, '\\eta_0 + \\eta_1 = -1,\\; \\eta_0\\eta_1 = -4', 300, 62, at(2), 'ink', 14); say(g, 'y^2 - \\eta_0y - 1 = 0', 300, 94, at(3), 'green', 15); say(g, '2\\cos\\tfrac{2\\pi}{17} \\approx 1.865', 300, 132, at(4), 'yellow', 15); rowC(g, 0, '2 \\cdot 2 \\cdot 2 \\cdot 2 = 16:\\;\\text{ only square roots}', at(4), 'green', 17); rowC(g, 1.4, 'p - 1 = ef:\\;\\; e\\text{ periods with }f\\text{ terms}', at(5), 'yellow', 17);
    },
  },
  15.5: {
    title: 'Calculating with periods',
    beats: [
      { say: 'Let $p = 7$. The subgroup $\\{1, 6\\}$ gives three periods with two terms: $a = \\zeta + \\zeta^6$, $b = \\zeta^2 + \\zeta^5$, $c = \\zeta^3 + \\zeta^4$. All roots except $1$ occur once, so $a + b + c = -1$.' },
      { say: 'Multiply two of them. $ab = \\zeta^3 + \\zeta^6 + \\zeta^8 + \\zeta^{11}$. Exponents count modulo $7$: this is $\\zeta^3 + \\zeta^6 + \\zeta + \\zeta^4 = a + c$. A product of periods is always a sum of periods.' },
      { say: 'In the same way $bc = a + b$ and $ca = b + c$. So $ab + bc + ca = 2(a + b + c) = -2$.' },
      { say: 'And $abc = (a + c)c = ac + c^2$, with $c^2 = \\zeta^6 + 2 + \\zeta^8 = a + 2$. So $abc = b + c + a + 2 = 1$.' },
      { say: 'So $a, b, c$ are the roots of $y^3 + y^2 - 2y - 1$. The first one is $2\\cos\\frac{2\\pi}7$. Its degree is $3$, so the $7$-gon cannot be constructed.' },
      { say: 'Choose two periods for $p = 13$ with $3$ terms each. The table adds the exponents modulo $13$. Its colours tell the product.' },
    ],
    controls: [slider('i', 'first', 1, 4, 1, 1), slider('j', 'second', 1, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const N = ['a', 'b', 'c', 'd']; if (at(5) > 0) { const P = [[1, 3, 9], [2, 5, 6], [4, 10, 12], [7, 8, 11]], A = P[v.i - 1], B = P[v.j - 1], s = 40, x0 = 40, y0 = 24, col = (r) => (r ? HUES[P.findIndex((l) => l.includes(r))] : 'ink'), cnt = [0, 0, 0, 0]; let z = 0; A.forEach((x, i) => { say(g, String(x), x0 + s * 0.5, y0 + s * (i + 1.5), 1, HUES[v.i - 1], 17); B.forEach((y, j) => { const r = (x + y) % 13; if (r) cnt[P.findIndex((l) => l.includes(r))]++; else z++; node(g, String(r), [x0 + s * (j + 1.5), y0 + s * (i + 1.5)], { r: 16, size: 15, c: col(r), fill: 0.4 }); }); }); B.forEach((y, j) => say(g, String(y), x0 + s * (j + 1.5), y0 + s * 0.5, 1, HUES[v.j - 1], 17)); say(g, '+', x0 + s * 0.5, y0 + s * 0.5, 1, 'soft', 17); P.forEach((l, i) => say(g, `${N[i]}\\text{: }${l.join(', ')}`, 306, 44 + 34 * i, 1, HUES[i], 17)); const t = [...(z ? [String(z)] : []), ...cnt.map((c, i) => (c ? `${c / 3 > 1 ? c / 3 : ''}${N[i]}` : '')).filter(Boolean)].join(' + '); rowC(g, 0.5, `${v.i === v.j ? `${N[v.i - 1]}^2` : N[v.i - 1] + N[v.j - 1]} = ${t}`, 1, 'yellow', 21); return; }
      const O = [104, 104], P = [[1, 6], [2, 5], [3, 4]]; g.circle(O, 72, { c: 'soft', w: 1.5 }); g.dot(at0(O, 72, 7, 0), { c: 'soft', r: 4 }); P.forEach((l, i) => { l.forEach((k) => { g.dot(at0(O, 72, 7, k), { c: HUES[i], r: 9 }); say(g, `\\zeta^${k}`, ...at0(O, 93, 7, k), 1, HUES[i], 14); }); g.line(l.map((k) => at0(O, 72, 7, k)), { c: HUES[i], w: 2.5, o: clamp(3 * at(0) - i) }); }); say(g, 'a + b + c = -1', 300, 30, at(0), 'ink', 17); say(g, 'ab = a + c', 300, 66, at(1), 'yellow', 17); say(g, 'bc = a + b,\\; ca = b + c', 300, 98, at(2), 'yellow', 16); say(g, 'ab + bc + ca = -2', 300, 130, at(2), 'ink', 17); say(g, 'abc = 1', 300, 164, at(3), 'pink', 17); rowC(g, 0, 'y^3 + y^2 - 2y - 1 = 0', at(4), 'green', 20); rowC(g, 1.5, 'a = 2\\cos\\tfrac{2\\pi}7\\text{ has degree }3', at(4), 'yellow', 16);
    },
  },
  15.6: {
    title: 'One square root inside',
    beats: [
      { say: 'Let $p$ be an odd prime. $(\\mathbb Z/p)^\\times$ is cyclic, so it has exactly one subgroup of index $2$: the squares. So $\\mathbb Q(\\zeta_p)$ contains exactly one quadratic field. Which one?' },
      { say: 'Let $\\chi(a) = 1$ if $a$ is a square modulo $p$, and $-1$ if not. Take $s = \\sum_{a=1}^{p-1}\\chi(a)\\,\\zeta^a$, the difference of the two periods. The path adds the terms one after another, for $p = 7$.' },
      { say: '$s^2 = \\sum_{a,b}\\chi(ab)\\,\\zeta^{a+b}$. Put $b = at$. Then $\\chi(ab) = \\chi(t)$, because $a^2$ is a square. So $s^2 = \\sum_t\\chi(t)\\sum_a\\zeta^{a(1+t)}$.' },
      { say: 'The inner sum is $p - 1$ for $t = -1$, and $-1$ for every other $t$. So $s^2 = \\chi(-1)\\,p - \\sum_t\\chi(t)$. There are as many squares as others, so the last sum is $0$.' },
      { say: 'So $s^2 = \\chi(-1)p$. And $-1$ is a square modulo $p$ exactly when $p \\equiv 1 \\pmod 4$. So the field is $\\mathbb Q(\\sqrt{p^*})$ with $p^* = p$ or $-p$, whichever is $1$ modulo $4$.' },
      { say: 'Choose $p$. The path ends at distance $\\sqrt p$: on the real line, or straight above $0$.' },
    ],
    controls: [slider('p', '$p$', 0, 13, 1, 4, (i) => String([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47][Math.round(i)]))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, p = end ? [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47][v.p] : 7, real = p % 4 === 1, pts = [[0, 0]]; range(p - 1, (i) => { const a = i + 1, c = legendre(a, p), l = pts.at(-1), t = (2 * Math.PI * a) / p; pts.push([l[0] + c * Math.cos(t), l[1] + c * Math.sin(t)]); }); const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), s = Math.min(54, 160 / (Math.max(...xs) - Math.min(...xs)), 170 / (Math.max(...ys) - Math.min(...ys))), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2, T = ([x, y]) => [104 + s * (x - cx), 104 - s * (y - cy)], o = end ? 1 : at(1), go = end ? 1 : at(1);
      if (!end && at(0) > 0 && o < 1) { const O = [104, 104], k = 1 - o; g.circle(O, 72, { c: 'soft', w: 1.5, o: k }); range(7, (i) => { const c = i ? legendre(i, 7) : 0; g.dot(at0(O, 72, 7, i), { c: c > 0 ? 'yellow' : c ? 'blue' : 'soft', r: c ? 9 : 4, o: k }); if (i) say(g, `\\zeta^${i}`, ...at0(O, 93, 7, i), k, 'ink', 14); }); }
      if (o > 0) { const Q = pts.map(T); Q.slice(1).forEach((q, i) => link(g, Q[i], q, { gap: 0, c: legendre(i + 1, p) > 0 ? 'yellow' : 'blue', w: 2.5, o: o * clamp(go * (p - 1) - i + 0.001), head: p < 24 })); g.dot(Q[0], { c: 'ink', r: 5, o }); link(g, Q[0], Q.at(-1), { gap: 0, c: 'green', w: 3, o: o * clamp(go * 3 - 2), dash: [6, 4], head: false }); g.dot(Q.at(-1), { c: 'green', r: 6, o: o * clamp(go * 3 - 2) }); }
      if (end) { say(g, `p = ${p}`, 306, 44, 1, 'ink', 20); say(g, `${p} \\equiv ${p % 4} \\pmod 4`, 306, 84, 1, 'soft', 17); say(g, real ? `s = \\sqrt{${p}}` : `s = i\\sqrt{${p}}`, 306, 128, 1, 'green', 20); rowC(g, 0.6, `\\mathbb Q(\\sqrt{${real ? p : -p}}) \\subseteq \\mathbb Q(\\zeta_{${p}})`, 1, 'yellow', 19); return; }
      say(g, '\\text{squares: }1, 2, 4', 304, 34, at(0), 'yellow', 16); say(g, '\\text{others: }3, 5, 6', 304, 62, at(0), 'blue', 16); say(g, 's = \\textstyle\\sum\\chi(a)\\,\\zeta^a', 304, 100, at(1), 'green', 16); say(g, 's^2 = \\textstyle\\sum_t\\chi(t)\\sum_a\\zeta^{a(1+t)}', 304, 140, at(2), 'ink', 13); rowC(g, 0, 's^2 = \\chi(-1)\\,p', at(3), 'yellow', 19); rowC(g, 1.4, '\\mathbb Q(\\sqrt{p^*}) \\subseteq \\mathbb Q(\\zeta_p),\\quad p^* = \\pm p \\equiv 1 \\pmod 4', at(4), 'green', 16);
    },
  },
  15.7: {
    title: 'Every abelian group over $\\mathbb Q$',
    beats: [
      { say: 'Which groups are Galois groups over $\\mathbb Q$? Every finite abelian one is. First we need primes $p \\equiv 1 \\pmod n$. Are there infinitely many of them?' },
      { say: 'Let $p \\mid \\Phi_n(a)$ and $p \\nmid n$. Modulo $p$ the polynomial $x^n - 1$ has no multiple roots. So $a$ is a root of $\\Phi_n$ only, and has order exactly $n$ modulo $p$. So $n \\mid p - 1$.' },
      { say: 'Suppose $p_1, \\dots, p_r$ are all such primes. Take for $a$ a large multiple of $n\\,p_1 \\cdots p_r$. The constant term of $\\Phi_n$ is $\\pm 1$. So $\\Phi_n(a) \\equiv \\pm 1$ modulo $n$ and each $p_i$. A prime factor of it is new.' },
      { say: 'Now let $A = C_{n_1} \\times \\dots \\times C_{n_r}$. Choose different primes $p_i \\equiv 1 \\pmod{n_i}$, and $N = p_1 \\cdots p_r$. The group of $\\mathbb Q(\\zeta_N)$ is $C_{p_1 - 1} \\times \\dots \\times C_{p_r - 1}$.' },
      { say: '$n_i \\mid p_i - 1$. So $C_{p_i - 1}$ has the quotient $C_{n_i}$, and the whole group has a quotient $A$. The kernel $H$ has a fixed field, and its group over $\\mathbb Q$ is $A$.' },
      { say: 'The converse is the theorem of Kronecker and Weber (not proved here): every extension of $\\mathbb Q$ with an abelian group lies in some $\\mathbb Q(\\zeta_N)$.' },
      { say: 'Choose $n$. The marked numbers are the primes that are $1$ modulo $n$.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 5)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const n = v.n, l = []; range(120, (i) => { const x = i + 1, p = [28 + 23 * (i % 16), 18 + 24 * Math.floor(i / 16)], one = x % n === 1 % n, pr = isP(x); if (one && pr) l.push(x); node(g, String(x), p, { r: 10.5, size: 11, c: one ? (pr ? 'yellow' : 'soft') : 'faint', fill: one && pr ? 0.6 : 0.12, tc: one || pr ? 'ink' : 'soft', w: 1.5 }); }); rowC(g, 0, `\\text{primes }\\equiv 1 \\pmod{${n}}\\text{: }${l.slice(0, 5).join(', ')}, \\dots`, 1, 'yellow', 17); rowC(g, 1.4, `C_{${n}}\\text{ is the group of a field inside }\\mathbb Q(\\zeta_{${l.find((p) => p > 2)}})`, 1, 'green', 15); return; }
      const lo = at(3), k = 1 - lo; if (k > 0) { say(g, 'p \\mid \\Phi_n(a),\\; p \\nmid n', 200, 40, at(1) * k, 'yellow', 19); link(g, [200, 54], [200, 80], { gap: 0, c: 'ink', w: 2.5, o: at(1) * k }); say(g, 'a\\text{ has order }n\\text{ mod }p \\;\\Rightarrow\\; n \\mid p - 1', 200, 96, at(1) * k, 'ink', 17); say(g, 'a = m \\cdot n\\,p_1 \\cdots p_r', 200, 142, at(2) * k, 'pink', 18); say(g, '\\Phi_n(a) \\equiv \\pm 1 \\pmod{n,\\; p_1, \\dots, p_r}', 200, 176, at(2) * k, 'pink', 17); say(g, 'p \\equiv 1 \\pmod n\\;?', 200, 104, at(0) * k * (1 - at(1)), 'yellow', 24); }
      floorsUp(g, 80, [['\\mathbb Q', lo], ['L^H', at(4), 'green', 'A'], ['L = \\mathbb Q(\\zeta_N)', lo, 'yellow', at(4) > 0.5 ? 'H' : '']], { y: 176, h: 70, size: 18 }); g.line([[80, 164], [80, 90]], { c: 'soft', w: 2.5, o: lo * (1 - at(4)) }); say(g, 'A = C_4 \\times C_3', 280, 34, lo, 'green', 18); say(g, 'N = 5 \\cdot 7', 280, 70, lo, 'ink', 17); say(g, 'C_4 \\times C_6 \\to C_4 \\times C_3', 280, 112, lo, 'ink', 16); say(g, 'H = \\{1\\} \\times C_2', 280, 150, at(4), 'pink', 16); rowC(g, 0, '\\text{infinitely many primes }p \\equiv 1 \\pmod n', at(2), 'pink', 16); rowC(g, 1.2, '\\text{every finite abelian group occurs over }\\mathbb Q', at(4), 'green', 16); rowC(g, 2.3, '\\text{abelian over }\\mathbb Q \\;\\Rightarrow\\; \\text{inside some }\\mathbb Q(\\zeta_N)', at(5), 'soft', 15);
    },
  },
};
void mod;
