// Chapter 2: permutations.
import { HUES, after, clamp, crossings, cyc, during, gcd, hud, lerp, link, math, mix, mod, node, pt, range, row, rowC, slider, strands, undo, word } from './lib.js';
const ringP = (n, c, R) => range(n, (i) => pt(c, R, 90 - (360 * i) / n)), cycles = (p) => { const s = new Set(), o = []; p.forEach((_, i) => { if (s.has(i)) return; const c = []; for (let x = i; !s.has(x); x = p[x]) { s.add(x); c.push(x); } o.push(c); }); return o; };
/** A permutation as arrows on a ring of numbered points. */
const wheel = (g, p, c, R, { o = 1, go = 1, names = p.map((_, i) => String(i + 1)), col, r = 13, bend = 12 } = {}) => { const P = ringP(p.length, c, R), cs = cycles(p); cs.forEach((cy, k) => cy.forEach((x) => { if (p[x] !== x) link(g, P[x], P[p[x]], { c: col ?? HUES[k % 6], o, upto: go, bend, gap: r + 1, w: 2.5 }); })); P.forEach((q, i) => node(g, names[i], q, { o, r, c: p[i] === i ? 'soft' : col ?? HUES[cs.findIndex((cy) => cy.includes(i)) % 6] })); };
const PERMS = [[1, 2, 0, 4, 3], [1, 0, 3, 4, 2], [4, 0, 1, 2, 3], [2, 1, 0, 4, 3], [0, 3, 4, 1, 2], [3, 2, 4, 1, 0], [1, 0, 2, 3, 4], [2, 3, 4, 0, 1]];

export default {
  2: {
    title: 'Follow the arrows until they close',
    beats: [
      { say: 'A permutation of six points: each point has one arrow out and one arrow in. Start at $1$ and follow the arrows.' },
      { say: 'The first point met twice must be $1$ itself, because every other point already has its one arrow in. So the walk closes: a cycle, $(1\\,3\\,5)$.' },
      { say: 'Start again from a point not yet met. Every point falls into exactly one cycle, so this splitting is unique.' },
      { say: 'Cycles without common points do not disturb each other, so they can be written in any order. They commute.' },
      { say: 'Repeat the permutation. Each cycle comes home after its own length: $3$ steps for one, $2$ for the other. Both are home first after $6$, the least common multiple.', move: 5 },
      { say: 'Products are read from right to left, like functions. For $(1\\,2)(2\\,3)$, start with $3$: it goes to $2$, and then to $1$.' },
      { say: 'Choose two permutations. The product does the second one first. Does swapping them change the answer?' },
    ],
    controls: [slider('a', 'left', 1, 8, 1, 1), slider('b', 'right', 1, 8, 1, 2)],
    draw(g, at, v) {
      const end = at(6) > 0, p = [2, 3, 4, 1, 0, 5], c = [115, 108], P = ringP(6, c, 74), two = at(5) * (end ? 0 : 1);
      if (!end) { const o = 1 - two, first = [0, 2, 4], second = [1, 3]; if (o) { first.forEach((x, i) => link(g, P[x], P[p[x]], { c: 'blue', w: 3, o, bend: 8, upto: clamp((at(0) * 2 + at(1)) - i) })); second.forEach((x) => link(g, P[x], P[p[x]], { c: 'yellow', w: 3, o, bend: 10, upto: at(2) })); P.forEach((q, i) => node(g, String(i + 1), q, { o, c: first.includes(i) && at(0) ? 'blue' : second.includes(i) && at(2) ? 'yellow' : 'soft' }));
        const t = at(4) * 6; if (at(4)) [[0, first, 'blue'], [1, second, 'yellow']].forEach(([, cy, col]) => { const k = Math.floor(t + 1e-6), q = lerp(P[cy[k % cy.length]], P[cy[(k + 1) % cy.length]], clamp(t - k)); const move = o * (1 - during(at(4), 0.97, 1)); g.dot(q, { c: col, r: 8, o: move }); g.dot(q, { c: 'ink', r: 8, ring: true, o: move }); });
        math(g, '(1\\,3\\,5)', 225, 60, { align: 'left', c: 'blue', size: 18, o: at(1) * o }); math(g, '(2\\,4)', 288, 60, { align: 'left', c: 'yellow', size: 18, o: at(2) * o }); math(g, '(6)', 330, 60, { align: 'left', c: 'soft', size: 18, o: at(2) * o }); math(g, '= (2\\,4)(1\\,3\\,5)', 225, 92, { align: 'left', size: 16, o: at(3) * o }); if (at(4)) math(g, `\\text{step }${Math.floor(t + 1e-6)}`, 225, 130, { align: 'left', o }); math(g, '\\operatorname{lcm}(3, 2) = 6', 225, 158, { align: 'left', c: 'green', o: during(at(4), 0.7, 1) * o }); }
        if (two) { [3, 2, 1].forEach((s, i) => { const x = 90 + 110 * i, t = during(two, 0.25 * i, 0.3 + 0.25 * i); node(g, String(s), [x, 80], { c: 'yellow', o: t, r: 18, size: 17 }); if (i) link(g, [x - 110, 80], [x, 80], { gap: 21, c: i === 1 ? 'blue' : 'pink', upto: t }); }); math(g, '(2\\,3)', 145, 56, { c: 'blue', o: two }); math(g, '(1\\,2)', 255, 56, { c: 'pink', o: during(two, 0.4, 0.7) }); math(g, '(1\\,2)(2\\,3) = (1\\,2\\,3)', 200, 150, { c: 'yellow', size: 19, o: during(two, 0.7, 1) }); } }
      else { const a = PERMS[v.a - 1], b = PERMS[v.b - 1], ab = after(a, b), ba = after(b, a); [[a, 72], [b, 200], [ab, 328]].forEach(([q, x], i) => { wheel(g, q, [x, 92], 44, { r: 11, bend: 8 }); math(g, `${['a', 'b', 'ab'][i]} = ${cyc(q)}`, x, 164, { size: 14, c: i > 1 ? 'yellow' : 'ink' }); }); rowC(g, 0, `ab = ${cyc(ab)},\\qquad ba = ${cyc(ba)}`, 1, cyc(ab) === cyc(ba) ? 'green' : 'red'); }
    },
  },
  2.1: {
    title: 'Conjugating only changes the names',
    beats: [
      { say: 'Here is $\\tau = (1\\,2\\,3)(4\\,5)$, drawn as arrows between points.' },
      { say: 'Now let $\\sigma$ rename the points. Where it said $1$ it now says $\\sigma(1) = 4$, and so on. The arrows stay where they are.' },
      { say: 'Read the new picture: $(4\\,1\\,5)(2\\,3)$. That permutation is $\\sigma\\tau\\sigma^{-1}$.' },
      { say: 'Check one arrow. To move $\\sigma(a)$: go back to $a$, apply $\\tau$, and rename the result. You land on $\\sigma(\\tau(a))$.' },
      { say: 'So conjugates have the same shape. And any two permutations with the same cycle lengths are conjugate: write one above the other and read off $\\sigma$.' },
      { say: 'How many $\\sigma$ do it? Each cycle can be started anywhere, and equal cycles can be swapped. Here $3 \\times 2 = 6$ choices of $\\sigma$.' },
      { say: 'Turn the $3$-cycle and the $2$-cycle in the lower row. Every setting is a different $\\sigma$, and all of them give the same conjugate.' },
    ],
    controls: [slider('a', '3-cycle', 0, 2, 1, 1), slider('b', '2-cycle', 0, 1, 1, 0)],
    draw(g, at, v) {
      const end = at(6) > 0, low = at(4), T = [1, 2, 0, 4, 3], c1 = [84, 92], c2 = [200, 92], A = range(3, (i) => pt(c1, 48, 90 - 120 * i)), B = [[c2[0] - 6, 60], [c2[0] - 6, 124]], P = [...A, ...B], nu = [4, 1, 5, 2, 3], o = 1 - low;
      if (o) { range(5, (i) => link(g, P[i], P[T[i]], { c: i < 3 ? 'blue' : 'yellow', bend: i < 3 ? 6 : 12, w: 2.5, o, upto: at(0) })); P.forEach((p, i) => { const t = during(at(1), i * 0.12, 0.4 + i * 0.12); node(g, String(i + 1), p, { c: i < 3 ? 'blue' : 'yellow', o: o * (1 - t), r: 15, size: 15 }); if (t) node(g, String(nu[i]), p, { c: 'green', o: o * t, r: 15, size: 15 }); });
        const x = 262; math(g, '\\tau = (1\\,2\\,3)(4\\,5)', x, 50, { align: 'left', size: 14, o: at(0) * o }); math(g, '(4\\,1\\,5)(2\\,3)', x, 84, { align: 'left', c: 'green', size: 16, o: at(2) * o }); math(g, '= \\sigma\\tau\\sigma^{-1}', x, 110, { align: 'left', c: 'green', size: 16, o: at(2) * o }); row(g, 0, '\\sigma\\tau\\sigma^{-1}(\\sigma(a)) = \\sigma(\\tau(a))', at(3) * o, 'yellow', 17); }
      const s = end ? [...range(3, (i) => [4, 1, 5][(i + v.a) % 3]), ...range(2, (i) => [2, 3][(i + v.b) % 2])] : nu, X = (i) => 70 + 48 * i + (i > 2 ? 30 : 0);
      if (low) { math(g, '\\tau', 28, 60, { o: low }); math(g, '\\rho', 28, 130, { o: low }); range(5, (i) => { node(g, String(i + 1), [X(i), 60], { c: i < 3 ? 'blue' : 'yellow', o: low, r: 15, size: 15 }); node(g, String(s[i]), [X(i), 130], { c: 'green', o: low, r: 15, size: 15 }); link(g, [X(i), 60], [X(i), 130], { c: 'pink', gap: 18, upto: during(low, 0.3, 1), o: low }); }); [[0, 3], [3, 2]].forEach(([a, n]) => { for (const y of [60, 130]) { g.line([[X(a) - 20, y - 18], [X(a) - 24, y], [X(a) - 20, y + 18]], { c: 'soft', w: 1.5, o: low }); g.line([[X(a + n - 1) + 20, y - 18], [X(a + n - 1) + 24, y], [X(a + n - 1) + 20, y + 18]], { c: 'soft', w: 1.5, o: low }); } });
        const sg = []; s.forEach((y, i) => { sg[i] = y - 1; }); row(g, 0, `\\sigma = ${cyc(sg)}`, low, 'pink', 17); row(g, 1, `\\sigma\\tau\\sigma^{-1} = ${cyc(after(after(sg, T), undo(sg)))}`, low, 'green', 17); row(g, 2, '3 \\times 2 = 6\\ \\text{choices of }\\sigma', at(5), 'yellow'); }
    },
  },
  2.2: {
    title: 'Crossings that cannot be undone singly',
    beats: [
      { say: 'Draw a permutation as strands: the strand from $i$ runs down to the place where $i$ goes.' },
      { say: 'Count the crossings. Two strands cross exactly when the permutation reverses the order of their ends. Such a pair is an inversion.' },
      { say: 'Stack a second permutation underneath and follow the strands through. The crossings simply add up.' },
      { say: 'Now pull the strands straight. Two strands that crossed twice come apart, so crossings vanish in pairs. The parity cannot change.' },
      { say: 'So $\\operatorname{sgn}(\\sigma) = (-1)^{\\text{crossings}}$ multiplies: $\\operatorname{sgn}(\\sigma\\tau) = \\operatorname{sgn}(\\sigma)\\operatorname{sgn}(\\tau)$.' },
      { say: 'Swapping two neighbours is one crossing. Swapping points $d$ apart takes $2d - 1$, still odd. So every transposition has sign $-1$.' },
      { say: 'Swap any two ends. The number of crossings may jump, but it always changes by an odd amount.' },
    ],
    controls: [slider('a', 'swap', 1, 6, 1, 2), slider('b', 'with', 1, 6, 1, 5)],
    draw(g, at, v) {
      const end = at(6) > 0, p = [1, 3, 0, 2], q = [1, 0, 3, 2], two = at(2) * (1 - at(5)), pull = at(3) * (1 - at(5)), far = at(5) * (end ? 0 : 1), S = { x: 60, w: 210 };
      const X = (i) => S.x + (S.w * i) / 3, h = 78, y0 = 28;
      if (!far && !end) { const qp = after(q, p), one = p.map((k, i) => range(21, (j) => { const t = j / 20, e = t * t * (3 - 2 * t); return [mix(X(i), X(k), e), y0 + h * t]; })), nxt = p.map((k) => range(21, (j) => { const t = j / 20, e = t * t * (3 - 2 * t); return [mix(X(k), X(q[k]), e), y0 + h * (1 + t)]; })), go = at(0);
        p.forEach((_, i) => { const path = [...one[i], ...(two ? nxt[i].map(([x, y]) => [x, mix(y0 + h, y, two)]) : [])], n = path.length - 1, str = path.map(([x, y], j) => { const t = (y - y0) / (2 * h), e = t * t * (3 - 2 * t); void j; void n; return [mix(x, mix(X(i), X(qp[i]), e), pull), y]; }); g.line(str, { c: HUES[i], w: 3.5, upto: go }); g.text(String(i + 1), [X(i), y0 - 13], { c: HUES[i], size: 14 }); const f = two ? qp[i] : p[i]; g.text(String(f + 1), [X(f), y0 + h * (1 + (two > 0 ? two : 0)) + 14], { c: HUES[i], size: 14, o: two ? during(two, 0.6, 1) : during(go, 0.7, 1) }); });
        const smooth = (a) => { const out = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (a[i] > a[j]) { const f = (u) => mix(X(i), X(a[i]), u * u * (3 - 2 * u)) - mix(X(j), X(a[j]), u * u * (3 - 2 * u)); let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } out.push([mix(X(i), X(a[i]), lo * lo * (3 - 2 * lo)), lo]); } return out; };
        const c1 = smooth(p), c2 = smooth(q), c3 = smooth(qp); c1.forEach(([x, t]) => g.dot([x, y0 + h * t], { c: 'ink', ring: true, r: 9, o: at(1) * (1 - pull) })); c2.forEach(([x, t]) => g.dot([x, y0 + h * (1 + t)], { c: 'ink', ring: true, r: 9, o: during(two, 0.7, 1) * (1 - pull) })); c3.forEach(([x, t]) => g.dot([x, y0 + 2 * h * t], { c: 'ink', ring: true, r: 9, o: during(pull, 0.8, 1) }));
        math(g, `${c1.length}\\text{ crossings}`, 300, 60, { align: 'left', o: at(1), size: 14 }); math(g, `+\\ ${c2.length}`, 300, 140, { align: 'left', o: during(two, 0.7, 1), size: 14 }); math(g, `\\to\\ ${c3.length}`, 300, 170, { align: 'left', o: during(pull, 0.8, 1), c: 'yellow' }); rowC(g, 0, '\\operatorname{sgn}(\\sigma\\tau) = \\operatorname{sgn}(\\sigma)\\operatorname{sgn}(\\tau)', at(4), 'yellow', 17); }
      const n = 6, a = end ? v.a - 1 : 1, b = end ? v.b - 1 : 4, base = end ? [2, 0, 4, 1, 5, 3] : range(6), sw = base.map((x, i) => (i === a ? base[b] : i === b ? base[a] : x)), o = Math.max(far, end ? 1 : 0); void n;
      if (o) { const cr = crossings(sw, { y: 50, h: 120 }); strands(g, sw, { y: 50, h: 120, o, cols: range(6, (i) => (i === a || i === b ? 'yellow' : 'blue')), go: end ? 1 : during(far, 0, 0.7) }); cr.forEach((c) => g.dot(c, { ring: true, r: 7, w: 1.5, c: 'ink', o: end ? 0.8 : during(far, 0.7, 1) })); const c0 = crossings(base).length; if (end) { rowC(g, 0, `\\text{crossings: }${c0} \\to ${cr.length}`, 1); rowC(g, 1, a === b ? '\\text{nothing swapped}' : `\\text{a change of }${Math.abs(cr.length - c0)}\\text{, odd}`, 1, 'green'); } else rowC(g, 0, '\\text{three apart: }2 \\cdot 3 - 1 = 5\\text{ crossings}', during(far, 0.7, 1)); }
    },
  },
  2.3: {
    title: 'A swap cuts a cycle or joins two',
    beats: [
      { say: 'Another way to see the sign. Take a cycle of six points and follow it with a swap of two of its points.' },
      { say: 'The two arrows that ended at the swapped points trade their ends, and the cycle falls into two.' },
      { say: 'Do the same swap again and the two pieces join up. A swap always changes the number of cycles by exactly one.' },
      { say: 'Start from $e$, which has $n$ cycles of length $1$. After $k$ swaps the number of cycles has the parity of $n - k$.' },
      { say: 'So $k$ has the parity of $n$ minus the number of cycles. However you write the permutation, the parity of $k$ is settled.' },
      { say: 'It also says how few swaps can do: at least $n$ minus the number of cycles, and that many are enough, one less than the length for each cycle.' },
      { say: 'Choose which two points to swap. Watch the count of cycles go up or down by one.' },
    ],
    controls: [slider('a', 'swap', 1, 7, 1, 2), slider('b', 'with', 1, 7, 1, 6)],
    draw(g, at, v) {
      const end = at(6) > 0, c = [115, 106], n = end ? 7 : 6, base = end ? [1, 2, 3, 0, 5, 6, 4] : [1, 2, 3, 4, 5, 0], a = end ? v.a - 1 : 1, b = end ? v.b - 1 : 4, P = ringP(n, c, 76), sw = (p) => p.map((x) => (x === a ? b : x === b ? a : x)), cut = end ? 1 : at(1) * (1 - at(2)), now = sw(base), show = end ? now : cut > 0.5 ? now : base, cs = cycles(show);
      hud(g); range(n, (i) => { const from = P[i], q0 = P[base[i]], q1 = P[now[i]], to = lerp(q0, q1, end ? 1 : cut); if (Math.hypot(to[0] - from[0], to[1] - from[1]) > 20) link(g, from, to, { c: HUES[cs.findIndex((x) => x.includes(i)) % 6], w: 2.5, bend: 6, upto: at(0) || 1 }); });
      P.forEach((p, i) => node(g, String(i + 1), p, { c: i === a || i === b ? 'yellow' : HUES[cs.findIndex((x) => x.includes(i)) % 6], fill: i === a || i === b ? 0.6 : 0.25 }));
      const x = 224, W = { align: 'left', size: 15 }; math(g, `\\text{cycles: }${cs.length}`, x, 40, { ...W, c: 'green', o: at(0) }); math(g, cyc(show), x, 68, { ...W, o: at(0) }); if (!end) { math(g, '\\text{swap }2\\text{ and }5', x, 96, { ...W, c: 'yellow', o: at(0) }); }
      if (end) math(g, a === b ? '\\text{no swap}' : `\\text{before: }${cycles(base).length}`, x, 96, { ...W, c: 'soft' });
      row(g, 0, '\\text{cycles} \\equiv n - k \\pmod 2', at(3), 'ink'); row(g, 1, 'k \\equiv n - \\text{cycles} \\pmod 2', at(4), 'yellow'); row(g, 2, '\\text{fewest swaps} = n - \\text{cycles}', at(5), 'green');
    },
  },
  2.4: {
    title: 'Three-cycles build every even permutation',
    beats: [
      { say: 'An even permutation is a product of an even number of swaps. Take the swaps two at a time.' },
      { say: 'If the two swaps share a point, they make a $3$-cycle: $(1\\,2)(2\\,3) = (1\\,2\\,3)$.' },
      { say: 'If they share nothing, slip a swap and its undoing in between: $(1\\,2)(3\\,4) = (1\\,2)(2\\,3) \\cdot (2\\,3)(3\\,4)$.' },
      { say: 'Now there are two pairs, and each shares a point. So two $3$-cycles do it: $(1\\,2\\,3)(2\\,3\\,4)$.' },
      { say: 'So $3$-cycles generate $A_n$, the group of even permutations.' },
      { say: 'And how big is $A_n$? Following every even permutation by $(1\\,2)$ gives an odd one, and doing it twice returns it. So exactly half are even.' },
      { say: 'Pick two swaps and see how many $3$-cycles are needed.' },
    ],
    controls: [slider('a', 'first swap', 0, 5, 1, 0, (x) => ['1 2', '1 3', '1 4', '2 3', '2 4', '3 4'][x]), slider('b', 'second swap', 0, 5, 1, 4, (x) => ['1 2', '1 3', '1 4', '2 3', '2 4', '3 4'][x])],
    draw(g, at, v) {
      const sws = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], end = at(6) > 0, C4 = [100, 108], P = ringP(4, C4, 62), tr = ([a, b]) => range(4, (i) => (i === a ? b : i === b ? a : i)), half = at(5) * (end ? 0 : 1);
      if (!half) { const A = end ? sws[v.a] : [0, 1], B = end ? sws[v.b] : at(2) ? [2, 3] : [1, 2], share = A.some((x) => B.includes(x)), same = String(A) === String(B); hud(g); g.line([P[A[0]], P[A[1]]], { c: 'blue', w: 6, o: 0.9 * at(0) }); g.line([P[B[0]], P[B[1]]], { c: 'pink', w: 6, o: 0.9 * at(0) }); if ((!end && at(2)) || (end && !share)) { const m = [A[1], B[0]]; g.line([P[m[0]], P[m[1]]], { c: 'yellow', w: 4, dash: true, o: end ? 1 : at(2) }); }
        P.forEach((p, i) => node(g, String(i + 1), p, { c: 'soft', r: 15, size: 15 })); const s = (c) => `(${c[0] + 1}\\,${c[1] + 1})`, x = 192, W = { align: 'left', size: 16 };
        if (!end) { math(g, '(1\\,2)(2\\,3)', x, 50, { ...W, o: at(0) * (1 - at(2)) }); math(g, '= (1\\,2\\,3)', x, 80, { ...W, c: 'green', o: at(1) * (1 - at(2)) }); math(g, '(1\\,2)(3\\,4)', x, 40, { ...W, o: at(2) }); math(g, '= (1\\,2)(2\\,3) \\cdot (2\\,3)(3\\,4)', x, 70, { ...W, o: during(at(2), 0.3, 1), size: 15 }); math(g, '= (1\\,2\\,3)(2\\,3\\,4)', x, 100, { ...W, c: 'green', o: at(3) }); rowC(g, 0, 'A_n = \\langle \\text{all 3-cycles} \\rangle', at(4), 'yellow', 18); }
        else { const p = after(tr(A), tr(B)); math(g, `${s(A)}${s(B)}`, x, 50, W); math(g, `= ${cyc(p)}`, x, 80, { ...W, c: 'green' }); rowC(g, 0, same ? '\\text{the same swap twice: nothing}' : share ? '\\text{a shared point: one 3-cycle}' : `= ${cyc(after(tr(A), tr([A[1], B[0]])))} \\cdot ${cyc(after(tr([A[1], B[0]]), tr(B)))}`); } }
      else { const E = ['e', '(1\\,2\\,3)', '(1\\,3\\,2)'], O = ['(1\\,2)', '(2\\,3)', '(1\\,3)']; math(g, '\\text{even}', 110, 34, { c: 'blue', o: half }); math(g, '\\text{odd}', 290, 34, { c: 'pink', o: half }); E.forEach((s, i) => { math(g, s, 110, 70 + 42 * i, { o: half, size: 17 }); math(g, O[i], 290, 70 + 42 * i, { o: half, size: 17 }); link(g, [140, 65 + 42 * i], [262, 65 + 42 * i], { gap: 6, c: 'yellow', upto: during(half, 0.1 * i, 0.5 + 0.1 * i), o: half }); link(g, [262, 76 + 42 * i], [140, 76 + 42 * i], { gap: 6, c: 'yellow', upto: during(half, 0.3 + 0.1 * i, 0.8 + 0.1 * i), o: half }); }); math(g, '(1\\,2) \\cdot', 200, 48, { c: 'yellow', size: 14, o: half }); rowC(g, 0, '|A_n| = \\dfrac{n!}{2}', during(half, 0.6, 1), 'yellow', 18); }
    },
  },
  2.5: {
    title: 'How many permutations have this shape',
    beats: [
      { say: 'How many permutations of $5$ points are a $2$-cycle, another $2$-cycle and a fixed point? Draw the empty shape.' },
      { say: 'Put the numbers $1$ to $5$ into the places in any order. That can be done in $5! = 120$ ways.' },
      { say: 'But starting a cycle at another point gives the same permutation: $(1\\,2) = (2\\,1)$. A cycle of length $k$ is counted $k$ times.' },
      { say: 'And two cycles of the same length can change places: $(1\\,2)(3\\,4) = (3\\,4)(1\\,2)$. With $m$ equal cycles that is another $m!$.' },
      { say: 'So divide: $\\frac{120}{2 \\cdot 2 \\cdot 2!} = 15$. These form one class: permutations of one shape are conjugate to each other.' },
      { say: 'The number we divided by, $8$, is the number of permutations that commute with this one: exactly the relabellings that leave the picture alone.' },
      { say: 'Choose a shape of six points. Which shape is most common? Which has the largest centraliser?' },
    ],
    controls: [slider('k', 'shape', 0, 10, 1, 4, (i) => SHAPES[i].filter((x) => x > 1).join(' ') || 'e')],
    draw(g, at, v) {
      const end = at(6) > 0, t = end ? SHAPES[v.k] : [2, 2, 1], n = t.reduce((a, b) => a + b, 0), F = (k) => (k < 2 ? 1 : k * F(k - 1)), fills = [[1, 2, 3, 4, 5], [3, 5, 1, 2, 4], [2, 1, 3, 4, 5], [3, 4, 1, 2, 5]]; const w = 30, gap = 18, total = n * w + (t.length - 1) * gap, x0 = 200 - total / 2, idx = at(3) > 0.5 && !end ? 3 : at(2) > 0.5 && !end ? 2 : at(1) > 0 && at(1) < 0.7 ? Math.floor(at(1) * 10) % 2 : 0; let x = x0, k = 0;
      hud(g); t.forEach((l, j) => { const c = HUES[l % 6]; g.line([[x - 2, 44], [x - 8, 66], [x - 2, 88]], { c, w: 2.5, o: at(0) }); range(l, (i) => { g.rect(x + i * w + 2, 50, w - 4, 32, { c, w: 1.5, fill: 0.12, o: at(0) }); const q = k + i; if (at(1) || end) g.text(String(end ? q + 1 : fills[idx][q]), [x + i * w + w / 2, 66], { size: 17, o: end ? 1 : at(1) }); }); x += l * w; k += l; g.line([[x + 2, 44], [x + 8, 66], [x + 2, 88]], { c, w: 2.5, o: at(0) }); x += gap; void j; });
      const m = {}; t.forEach((l) => { m[l] = (m[l] ?? 0) + 1; }); const turn = t.filter((l) => l > 1), swaps = Object.values(m).filter((c) => c > 1), den = t.reduce((a, b) => a * b, 1) * Object.values(m).reduce((a, c) => a * F(c), 1), tex = [...turn, ...swaps.map((c) => `${c}!`)].join(' \\cdot ') || '1';
      math(g, `${n}! = ${F(n)}\\text{ ways to fill}`, 200, 116, { o: at(1), size: 16 }); math(g, `\\text{turn a cycle: }${turn.join(' \\cdot ') || '1'}`, 200, 146, { o: at(2), size: 15, c: 'pink' }); math(g, `\\text{swap equal cycles: }${swaps.map((c) => `${c}!`).join(' \\cdot ') || '1'}`, 200, 174, { o: at(3), size: 15, c: 'green' });
      rowC(g, 0, `\\text{class size} = \\dfrac{${F(n)}}{${tex}} = ${F(n) / den}`, at(4), 'yellow', 17); rowC(g, 2, `\\text{commuting with it: }${den}`, at(5), 'ink');
    },
  },
  2.6: {
    title: 'When a class breaks in two',
    beats: [
      { say: 'Two $3$-cycles, $(1\\,2\\,3)$ and $(1\\,3\\,2)$, among four points. In $S_4$ they are conjugate. Are they conjugate using even permutations only?' },
      { say: 'All the $\\sigma$ that turn one into the other come from matching the cycles. There are three, and here all three are odd.' },
      { say: 'If some odd permutation commuted with $(1\\,2\\,3)$, we could follow $\\sigma$ by it and get an even one. So the question is: does anything odd commute with it?' },
      { say: 'With five points, yes: $(4\\,5)$ commutes and is odd. So in $A_5$ all the $3$-cycles stay together.' },
      { say: 'With four points only the powers of $(1\\,2\\,3)$ commute, and those are even. The eight $3$-cycles break into two classes of four in $A_4$.' },
      { say: 'In general, something odd commutes if there is a cycle of even length, or two of equal length to swap. So a class breaks exactly when all lengths are odd and different.' },
      { say: 'Step through the even shapes. Fixed points count as cycles of length $1$, so two of them already keep a class together.' },
    ],
    controls: [slider('k', 'shape', 0, 11, 1, 3, (i) => EVEN[i].join(' '))],
    draw(g, at, v) {
      const end = at(6) > 0, five = at(3) * (1 - at(4)), c = [95, 98], P = range(3, (i) => pt(c, 52, 90 - 120 * i)), F = (k) => (k < 2 ? 1 : k * F(k - 1));
      if (!end) { const flip = at(0); range(3, (i) => link(g, P[i], P[(i + 1) % 3], { c: 'blue', bend: 10, w: 2.5, upto: flip })); range(3, (i) => link(g, P[(i + 1) % 3], P[i], { c: 'pink', bend: 10, w: 2.5, upto: during(flip, 0.4, 1) })); P.forEach((p, i) => node(g, String(i + 1), p, { r: 14, size: 14 })); node(g, '4', [185, 66], { r: 14, size: 14, c: five ? 'yellow' : 'soft' }); node(g, '5', [185, 134], { r: 14, size: 14, c: 'yellow', o: five }); if (five) { link(g, [185, 66], [185, 134], { c: 'yellow', bend: 9, upto: five, o: five }); link(g, [185, 134], [185, 66], { c: 'yellow', bend: 9, upto: five, o: five }); }
        const x = 240, W = { align: 'left', size: 14 }; math(g, '\\sigma = (2\\,3),\\ (1\\,2),\\ (1\\,3)', x, 50, { ...W, c: 'red', o: at(1) }); word(g, 'all odd', x, 74, { align: 'left', c: 'red', o: at(1) }); math(g, '\\sigma\\ \\text{odd},\\ \\pi\\ \\text{odd}', x, 106, { ...W, o: at(2) }); math(g, '\\Rightarrow \\sigma\\pi\\ \\text{even}', x, 130, { ...W, c: 'green', o: at(2) }); math(g, '\\pi = (4\\,5)\\text{ works}', x, 160, { ...W, c: 'yellow', o: five }); rowC(g, 0, 'A_4:\\quad 8 = 4 + 4', at(4), 'yellow', 17); rowC(g, 1, '\\text{splits} \\Leftrightarrow \\text{lengths odd and different}', at(5), 'green'); }
      else { const t = EVEN[v.k], n = t.reduce((a, b) => a + b, 0), m = {}; t.forEach((l) => { m[l] = (m[l] ?? 0) + 1; }); const den = t.reduce((a, b) => a * b, 1) * Object.values(m).reduce((a, k) => a * F(k), 1), ev = t.find((l) => l % 2 === 0), eq = Object.keys(m).find((l) => m[l] > 1), size = F(n) / den; let x = 200 - (n * 17 + (t.length - 1) * 12) / 2; t.forEach((l) => { const col = l % 2 === 0 ? 'red' : m[l] > 1 ? 'pink' : 'green'; range(l, (i) => { const p = [x + 8 + i * 17, 70]; hud(g); g.dot(p, { c: col, r: 6 }); if (i) g.line([[p[0] - 11, 70], [p[0] - 6, 70]], { c: col, w: 2 }); }); x += l * 17 + 12; }); math(g, `S_{${n}}:\\ ${size}\\text{ permutations}`, 200, 112, { size: 16 }); rowC(g, 0, ev ? `\\text{a cycle of even length }${ev}\\text{ commutes and is odd}` : eq ? `\\text{two cycles of length }${eq}\\text{ can be swapped}` : '\\text{odd and all different: it splits}', 1, ev || eq ? 'ink' : 'green', 15); rowC(g, 1, ev || eq ? `A_{${n}}:\\ \\text{one class of }${size}` : `A_{${n}}:\\ ${size / 2} + ${size / 2}`); }
    },
  },
  2.7: {
    title: 'Two moves that can shuffle everything',
    beats: [
      { say: 'Six cards in a ring. One move swaps the cards at $1$ and $2$. The other turns the whole ring by one place.' },
      { say: 'Turn, swap, turn back. That swaps the next pair instead: conjugating $(1\\,2)$ by the turn gives $(2\\,3)$, then $(3\\,4)$, and so on.', move: 4 },
      { say: 'With all neighbour swaps, any order can be sorted, one step at a time. So these two moves generate all of $S_6$.' },
      { say: 'Now use a swap of places $1$ and $3$. Turning it round gives swaps two apart: the ring falls into two triangles.' },
      { say: 'Odd and even places never mix, except by turning. So only $3! \\cdot 3! \\cdot 2 = 72$ orders can be reached, out of $720$.' },
      { say: 'In general a swap $k$ apart on $n$ places links places whose difference is a multiple of $\\gcd(n, k)$. For prime $n$ that gcd is always $1$, and every order can be reached.' },
      { say: 'Choose the ring and the distance of the swap. When does the web of swaps hang together in one piece?' },
    ],
    controls: [slider('n', '$n$', 4, 12, 1, 9), slider('k', '$k$', 1, 11, 1, 3)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : 6, k = end ? ((v.k - 1) % (n - 1)) + 1 : at(3) ? 2 : 1, d = gcd(n, k), c = [118, 108], P = ringP(n, c, 78), t = end ? 1 : at(3) ? at(3) : at(1), F = (m) => (m < 2 ? 1 : m * F(m - 1));
      hud(g); if (at(1) || end) range(n, (i) => { const a = clamp(t * n - i); g.line([P[i], lerp(P[i], P[(i + k) % n], a)], { c: HUES[i % d], w: 4, o: 0.85 * (a > 0 ? 1 : 0) }); }); else g.line([P[0], P[1]], { c: 'yellow', w: 5, o: at(0) });
      if (!at(3) && !end) { const e = -200 + 260 * at(0); g.circle(c, 34, { from: -200, to: e, c: 'pink', w: 3 }); g.line([pt(c, 27, 14 - e), pt(c, 34, -e - 3), pt(c, 41, 14 - e)], { c: 'pink', w: 3 }); }
      P.forEach((p, i) => node(g, String(i + 1), p, { c: at(3) || end ? HUES[i % d] : 'soft', r: 13, fill: at(3) || end ? 0.5 : 0.25 }));
      const x = 228, W = { align: 'left', size: 15 }; math(g, `c = (1\\,2 \\cdots ${n})`, x, 40, { ...W, c: 'pink', o: at(0) }); math(g, 'c\\,(1\\,2)\\,c^{-1} = (2\\,3)', x, 70, { ...W, c: 'yellow', o: at(1) * (1 - at(3)) }); math(g, 'c\\,(1\\,3)\\,c^{-1} = (2\\,4)', x, 70, { ...W, c: 'yellow', o: at(3) * (end ? 0 : 1) }); if (end) math(g, `\\gcd(${n}, ${k}) = ${d}`, x, 70, { ...W, c: 'yellow' });
      rowC(g, 0, '\\langle (1\\,2),\\ c \\rangle = S_6', at(2) * (1 - at(3)), 'green', 17); rowC(g, 0, `${d > 1 ? `(${n / d}!)^{${d}} \\cdot ${d}` : `${n}!`} = ${F(n / d) ** d * d}\\text{ orders reached}`, end ? 1 : at(4), d > 1 ? 'yellow' : 'green', 16); rowC(g, 1, `\\text{out of }${n}! = ${F(n)}`, end ? 1 : at(4), 'soft', 14); rowC(g, 2, '\\text{all of }S_n \\Leftrightarrow \\gcd(n, k) = 1', at(5), 'ink');
    },
  },
};
const SHAPES = [[1, 1, 1, 1, 1, 1], [2, 1, 1, 1, 1], [2, 2, 1, 1], [2, 2, 2], [3, 1, 1, 1], [3, 2, 1], [3, 3], [4, 1, 1], [4, 2], [5, 1], [6]], EVEN = [[3, 1], [2, 2], [3, 1, 1], [5], [2, 2, 1], [3, 3], [4, 2], [5, 1], [7], [5, 1, 1], [5, 3], [4, 3, 1, 1]].filter((t) => (t.reduce((a, b) => a + b - 1, 0)) % 2 === 0);
if (EVEN.length < 12) EVEN.push(...[[7, 1], [5, 3, 1], [9]].slice(0, 12 - EVEN.length));
