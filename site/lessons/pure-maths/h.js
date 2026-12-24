// Lessons that go with chapters 28 to 30.
import { PIX, box, clamp, during, fix, int, link, mix, range, show, steps, tour, turn } from './lib.js';

export default {
  28.1: {
    title: 'One window for every point', ...PIX,
    beats: [
      { say: 'The curve $y = x^2$ and a window round one of its points. It is $\\varepsilon$ high and $\\delta$ wide, each way. The curve leaves through the sides: this $\\delta$ is small enough here.' },
      { say: 'Slide the same window to the right. The curve gets steeper and leaves through the top. Here this $\\delta$ is too wide.' },
      { say: 'Make $\\delta$ smaller, and the window works at this point, too. Every point has a $\\delta$ of its own: that is continuity.' },
      { say: 'Go on to the right. The new $\\delta$ fails as well. Whatever $\\delta$ you fix first, a point far enough out beats it. So $x^2$ is not uniformly continuous on $\\mathbb{R}$.' },
      { say: 'Now end the domain at $2$. The steepest place is the end, so the $\\delta$ for the end serves every point before it.' },
      { say: 'Slide the window and change $\\delta$. For your $\\delta$, how far to the right can you go before the curve breaks out?' },
    ],
    controls: [{ id: 'x', label: 'point', min: 0.3, max: 2.8, step: 0.05, value: 1.4, format: (x) => fix(x) }, { id: 'd', label: '$\\delta$', min: 0.1, max: 0.5, step: 0.05, value: 0.3, format: (x) => fix(x) }],
    draw(g, at, v) {
      const end = at(5) > 0, X = (x) => 46 + 100 * x, Y = (y) => 262 - 25 * y, d = end ? v.d : mix(0.4, 0.2, at(2)), x = end ? tour(at(5), v.x, 0.4) : at(4) > 0 ? mix(1.95, 0.4, during(at(4), 0.25, 1)) : at(3) > 0 ? mix(1.95, 2.75, at(3)) : mix(0.9, 1.95, at(1)), e = 1, cut = show(at, 4, 5), f = (t) => t * t, worst = f(x + d) - f(x), ok = worst <= e + 1e-9;
      g.line([[X(0), Y(0)], [X(3.3), Y(0)]], { c: 'soft', w: 1.5 }); g.line([[X(0), Y(0)], [X(0), 14]], { c: 'soft', w: 1.5 }); [1, 2, 3].forEach((i) => g.text(String(i), [X(i), Y(0) + 15], { size: 13, c: 'soft' }));
      const curve = (a, b, o) => g.line(range(0, 60).map((i) => { const t = mix(a, b, i / 60); return [X(t), Y(f(t))]; }), o); curve(0, 3.1, { c: 'blue', w: 3, upto: during(at(0), 0, 0.6), o: 1 - 0.7 * cut }); if (cut) { curve(0, 2, { c: 'blue', w: 3, o: cut }); g.line([[X(2), Y(0)], [X(2), Y(4)]], { c: 'pink', w: 2, dash: true, o: cut }); }
      const o = during(at(0), 0.5, 1), c = ok ? 'green' : 'red', a = Math.max(0, x - d), b = x + d; g.rect(X(a), Y(f(x) + e), 100 * (b - a), Y(f(x) - e) - Y(f(x) + e), { c, w: 2, fill: 0.14, o }); g.dot([X(x), Y(f(x))], { c: 'ink', r: 5, o }); if (!ok) curve(Math.sqrt(f(x) + e), b, { c: 'red', w: 5, o });
      const tx = 64; g.text(`ε = 1,  δ = ${fix(d)}`, [tx, 34], { size: 15, align: 'left', o }); g.text(ok ? 'leaves through the sides' : 'leaves through the top', [tx, 56], { size: 14, c, align: 'left', o });
    },
  },
  29: {
    title: 'Near is not the same as equal', ...PIX,
    beats: [
      { say: 'Let $a \\sim b$ mean: $a$ and $b$ are at most $1$ apart. The blue bar holds everything related to $a$. This is the class $[a]$.' },
      { say: 'Every number is related to itself. And if $a \\sim c$, then $c \\sim a$. So two of the three axioms hold.' },
      { say: 'The third one fails: $a \\sim c$ and $c \\sim b$, but $a$ and $b$ are too far apart. Small steps add up.' },
      { say: 'Look at the bars of $a$ and of $b$. They overlap at $c$, and they aren’t equal. Such classes don’t cut the line into pieces.' },
      { say: 'Another relation: $a \\sim b$ if both have the same whole part. Now all three axioms hold, and the classes are blocks: equal, or with nothing in common.' },
      { say: 'Move $b$. Above, its bar slides along with it. Below, its block stays put and then jumps to the next one. Which behaviour comes from transitivity?' },
    ],
    controls: [{ id: 'b', label: '$b$', min: 0.1, max: 4.9, step: 0.1, value: 2.7, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const end = at(5) > 0, X = (x) => 62 + 56 * x, a = 1.2, c = 2.0, b = end ? tour(at(5), v.b, 4.4) : 2.7, y1 = 108, y2 = 226, line = (y, o) => { g.line([[X(-0.7), y], [X(5.7), y]], { c: 'soft', w: 1.5, o }); range(0, 5).forEach((i) => { g.line([[X(i), y - 5], [X(i), y + 5]], { c: 'soft', w: 1.5, o }); g.text(String(i), [X(i), y + 25], { size: 12, c: 'soft', o }); }); };
      const bar = (x0, x1, y, col, o, h = 22) => { if (x1 > x0) g.rect(X(x0), y - h / 2, 56 * (x1 - x0), h, { c: col, w: 2, fill: 0.22, o }); }, name = (s, x, y, col, o, dy = -46) => { g.dot([X(x), y], { c: col, r: 5.5, o }); g.tex(s, [X(x), y + dy], { size: 17, c: col, o }); };
      line(y1, 1); const grow = during(at(0), 0.3, 1), bo = end ? 1 : at(3); bar(a - grow, a + grow, y1, 'blue', 1); bar(b - 1, b + 1, y1, 'yellow', bo, 30); name('a', a, y1, 'blue', during(at(0), 0, 0.3)); g.text('at most 1 apart', [20, 22], { size: 14, c: 'soft', align: 'left', o: at(0) });
      const m = end ? 0 : at(1), t = end ? 0 : at(2); name('c', c, y1, 'ink', m); name('b', b, y1, 'yellow', end ? 1 : at(2)); if (m) { g.arrow([X(a) + 3, y1 - 24], [X(c) - 3, y1 - 24], { c: 'green', w: 2.5, upto: during(m, 0, 0.45), o: m }); g.arrow([X(c) - 3, y1 - 32], [X(a) + 3, y1 - 32], { c: 'green', w: 2.5, upto: during(m, 0.5, 1), o: during(m, 0.45, 0.55) }); } if (t) { g.arrow([X(c) + 3, y1 - 28], [X(b) - 3, y1 - 28], { c: 'green', w: 2.5, upto: during(t, 0, 0.5), o: t }); g.line([[X(a), y1 + 36], [X(b), y1 + 36]], { c: 'red', w: 2.5, dash: true, upto: during(t, 0.5, 1), o: during(t, 0.4, 0.5) }); g.text('1.5 apart: not related', [X(1.95), y1 + 52], { size: 13, c: 'red', o: during(t, 0.7, 1) }); }
      const s = at(4); if (s) { line(y2, s); g.text('same whole part', [20, 180], { size: 14, c: 'soft', align: 'left', o: s }); range(0, 4).forEach((i) => bar(i + 0.03, i + 0.97, y2, Math.floor(a) === i ? 'blue' : 'soft', turn(s, i, 5) * (Math.floor(a) === i ? 1 : 0.5))); const fb = Math.floor(b + 1e-9); bar(fb + 0.03, Math.min(5, fb + 1) - 0.03, y2, 'yellow', s, 30); name('a', a, y2, 'blue', s, 46); name('b', b, y2, 'yellow', s, 46); const near = Math.abs(a - b) <= 1 + 1e-9, same = fb === Math.floor(a); g.text(near ? 'related' : 'not related', [350, 22], { size: 14, c: near ? 'green' : 'red', o: end ? 1 : 0 }); g.text(same ? 'related' : 'not related', [350, 180], { size: 14, c: same ? 'green' : 'red', o: end ? 1 : 0 }); }
    },
  },
  29.1: {
    title: 'Why “injective” is written with an equals sign', ...PIX,
    beats: [
      { say: 'A map sends each point on the left to one on the right. Here two different points land on the same one. Such a map isn’t injective.' },
      { say: 'Move one arrow. Now different points have different values: if $x \\ne y$, then $f(x) \\ne f(y)$. That is what injective means.' },
      { say: 'Textbooks turn it round: if $f(x) = f(y)$, then $x = y$. Walk back from one value on the right, and you find one point at most.' },
      { say: 'The reason is practical. Take $f(x) = 5x - 7$. From $f(x) = f(y)$ you have two equal bars, and equal things can be calculated with.' },
      { say: 'Add $7$ to both and cut both into five equal parts. One part is $x$, the other is $y$. So $x = y$. Nothing like this can be done with $x \\ne y$.' },
      { say: 'Don’t mix it up with “if $x = y$, then $f(x) = f(y)$”. That holds for every map: one arrow leaves each point. Move the last arrow. When is $f$ injective?' },
    ],
    controls: [{ id: 'd', label: 'value of $4$', min: 1, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      const end = at(5) > 0, L = (i) => [110, 46 + 54 * (i - 1)], T = (i) => [290, 34 + 46 * (i - 1)], bars = at(3) * (1 - at(5)), dots = 1 - bars, last = end ? steps(at(5), [2, 4, 5], v.d) : mix(2, 3, at(1)), F = [2, 5, 1, last];
      if (dots > 0) {
        const r = [1, 2, 3, 4].map((i) => i), near = Math.round(last), hit = (j) => F.filter((x) => Math.round(x) === j).length; r.forEach((i) => { const A = L(i), B = [290, 34 + 46 * (F[i - 1] - 1)], back = show(at, 2, 3), n = hit(Math.round(F[i - 1])); link(g, A, B, 12, { c: n > 1 ? 'red' : 'soft', w: n > 1 ? 3 : 2, upto: turn(at(0), i - 1, 4), o: dots * turn(at(0), i - 1, 4) }); if (back) { const t = turn(at(2), i - 1, 4); if (t > 0 && t < 1) g.dot(mix(B, A, t), { c: 'yellow', r: 5, o: dots }); } });
        range(1, 4).forEach((i) => { g.dot(L(i), { c: 'blue', r: 7, o: dots }); g.text(String(i), [L(i)[0] - 20, L(i)[1]], { size: 15, c: 'soft', o: dots }); }); range(1, 5).forEach((j) => { g.dot(T(j), { c: hit(j) > 1 && at(0) > 0.8 ? 'red' : 'yellow', r: 7, o: dots }); g.text(String(j), [T(j)[0] + 20, T(j)[1]], { size: 15, c: 'soft', o: dots }); });
        const inj = ![2, 5, 1].includes(near); g.text(inj ? 'injective' : 'two points, one value: not injective', [200, 268], { size: 15, c: inj ? 'green' : 'red', o: dots * during(at(0), 0.7, 1) });
      }
      if (bars > 0) { const s = at(4), add = during(s, 0, 0.4), cut = during(s, 0.45, 0.8), w = 184, more = 91, W = w + more * add; [['x', 90, 'blue'], ['y', 176, 'yellow']].forEach(([l, y, c], k) => { const o = bars * during(at(3), 0.2 + 0.3 * k, 0.5 + 0.3 * k); g.rect(62, y - 18, w, 36, { c, w: 2, fill: 0.2, o }); if (add) g.rect(62 + w, y - 18, more * add, 36, { c: 'soft', w: 2, fill: 0.12, o }); range(1, 4).forEach((i) => g.line([[62 + (W * i) / 5, y - 18], [62 + (W * i) / 5, y + 18]], { c: 'ink', w: 2, o: o * turn(cut, i - 1, 4) })); g.tex(add > 0.5 ? `5${l}` : `5${l} - 7`, [62 + W + 34, y], { size: 17, c, o }); range(0, 4).forEach((i) => g.tex(l, [62 + (W * (i + 0.5)) / 5, y], { size: 17, o: o * during(s, 0.75, 1) })); }); g.line([[62 + W, 60], [62 + W, 206]], { c: 'green', w: 2, dash: true, o: bars * during(at(3), 0.7, 1) }); g.tex('x = y', [200, 250], { size: 22, c: 'green', o: bars * during(s, 0.8, 1) }); }
    },
  },
  30: {
    title: 'A letter lives in a box', ...PIX,
    beats: [
      { say: 'Claim: $n(n + 1)$ is even for every integer $n$. “Let $n$ be an integer” opens a box. Inside it, $n$ is one fixed number.' },
      { say: 'Case 1: $n$ is even. This opens a smaller box, and in it there is a new letter $k$ with $n = 2k$. At the end one sentence is carried out: $n(n + 1)$ is even.' },
      { say: 'The small box closes, and $k$ is gone. Case 2: $n$ is odd. A new box and a new letter, $m$, with $n = 2m + 1$. The same sentence comes out.' },
      { say: 'Now somebody writes $2k \\cdot 2(m + 1)$ under the boxes. But no $n$ has both letters, and outside its box a letter means nothing.' },
      { say: 'Only the sentences come out. Each integer is even or odd, so one of the two always applies. Close the big box: the claim holds for every $n$.' },
      { say: 'Choose $n$. One small box opens and the other stays shut. Is there an $n$ for which both open?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: -6, max: 9, step: 1, value: 6 }],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? steps(at(5), [4, 5, 7], v.n) : 0, even = n % 2 === 0, o1 = during(at(0), 0, 0.6); g.rect(16, 16, 368, 222, { c: 'soft', w: 2, fill: 0.05, o: o1 }); g.tex(end ? `n = ${n}` : 'n', [200, 38], { size: 18, o: o1 });
      const live = [end ? (even ? 1 : 0.25) : at(1) * (1 - 0.6 * at(2)), end ? (even ? 0.25 : 1) : at(2) * (1 - 0.6 * at(3))], half = Math.floor(n / 2);
      [[30, 'blue', end && even ? `k = ${half}` : 'n = 2k', 'n(n + 1) = 2k(n + 1)', at(1)], [206, 'yellow', end && !even ? `m = ${half}` : 'n = 2m + 1', 'n(n + 1) = 2n(m + 1)', at(2)]].forEach(([x, c, a, b, t], i) => { const o = live[i], w = 164; g.rect(x, 58, w, 104, { c, w: 2.5, fill: 0.12, o: Math.min(o, during(t, 0, 0.3) || 1) }); g.text(i ? 'n is odd' : 'n is even', [x + w / 2, 76], { size: 13, c, o }); g.tex(a, [x + w / 2, 104], { size: 18, o: o * (end ? 1 : during(t, 0.2, 0.5)) }); g.tex(b, [x + w / 2, 138], { size: 14, o: o * (end ? 1 : during(t, 0.45, 0.75)) }); const go = end ? 1 : during(t, 0.7, 1); if (go && (!end || o === 1)) { g.arrow([x + w / 2, 164], [x + w / 2, 184], { c: 'green', w: 2.5, upto: go }); g.text('n(n + 1) is even', [x + w / 2, 197], { size: 14, c: 'green', o: go }); } });
      const w = show(at, 3, 4); if (w) { g.tex('n(n + 1) = 2k \\cdot 2(m + 1)', [200, 222], { size: 16, c: 'red', o: w }); g.line([[181, 165], [186, 211]], { c: 'red', w: 2, dash: true, upto: during(at(3), 0.3, 0.7), o: w * during(at(3), 0.25, 0.35) }); g.line([[219, 165], [236, 211]], { c: 'red', w: 2, dash: true, upto: during(at(3), 0.5, 0.9), c: 'red', w: 1.5, dash: true, o: w * during(at(3), 0.3, 0.5) }); }
      const z = at(4); g.text('even or odd: one box always applies', [200, 222], { size: 14, c: 'soft', o: during(z, 0, 0.4) }); g.arrow([200, 240], [200, 260], { c: 'green', w: 2.5, upto: during(z, 0.5, 0.8), o: during(z, 0.45, 0.55) }); g.text(end ? `${int(n)} · ${n + 1 < 0 ? `(${int(n + 1)})` : n + 1} = ${n * (n + 1)}, even` : 'n(n + 1) is even for every integer n', [200, 276], { size: 15, c: 'green', o: during(z, 0.7, 1) });
    },
  },
  30.1: {
    title: 'A proof that you can run', ...PIX,
    beats: [
      { say: 'Read “$P \\Rightarrow Q$” as a machine: give it a proof of $P$, and it gives back a proof of $Q$. Here are two machines, one from $P$ to $Q$ and one from $Q$ to $R$.' },
      { say: 'We want a machine from $P$ to $R$. Somebody hands us a proof of $P$. The first machine turns it into a proof of $Q$.' },
      { say: 'The second turns that into a proof of $R$. The two machines in a row are the proof that $P \\Rightarrow R$.' },
      { say: 'A proof of “$P$ or $Q$” is one of the two with a tag that says which. To get “$Q$ or $P$”, look at the tag, and put on the other one.' },
      { say: 'Can a machine turn a proof of $P$ into a proof of “$P$ and $Q$”? It needs both parts. The first is there. For the second there’s nothing to build it from.' },
      { say: 'Push the proof along yourself. What would you have to be given to run the row from right to left?' },
    ],
    controls: [{ id: 't', label: 'along the row', min: 0, max: 100, step: 1, value: 100, format: (x) => `${Math.round(x)}%` }],
    draw(g, at, v) {
      const end = at(5) > 0, row = end ? 1 : 1 - at(3), y = 140, M = [[140, 'P \\Rightarrow Q', 'blue'], [262, 'Q \\Rightarrow R', 'yellow']];
      if (row > 0) { g.rect(82, 84, 238, 112, { c: 'soft', w: 2, fill: 0.04, dash: true, o: row * (end ? 1 : at(1)) }); g.tex('P \\Rightarrow R', [200, 66], { size: 17, c: 'soft', o: row * (end ? 1 : at(2)) }); g.arrow([24, y], [102, y], { c: 'soft', w: 2, o: row * during(at(0), 0, 0.3) }); g.arrow([180, y], [222, y], { c: 'soft', w: 2, o: row * during(at(0), 0.3, 0.6) }); g.arrow([302, y], [380, y], { c: 'soft', w: 2, o: row * during(at(0), 0.6, 1) }); M.forEach(([x, s, c], i) => { const o = row * turn(at(0), i, 2, 0.5); g.rect(x - 37, y - 24, 74, 48, { c: 'back', w: 0, fill: 1, o }); g.rect(x - 37, y - 24, 74, 48, { c, w: 2.5, fill: 0.16, o }); });
        const t = end ? tour(at(5), v.t / 100, 0) : at(2) > 0 ? mix(0.5, 1, at(2)) : 0.5 * at(1), x = mix(34, 366, t), s = x < 140 ? 'P' : x < 262 ? 'Q' : 'R', o = row * (end ? 1 : during(at(1), 0, 0.15)); M.forEach(([mx, name], i) => g.tex(name, [mx, y], { size: 15, o: row * turn(at(0), i, 2, 0.5) * (Math.abs(x - mx) < 44 && o ? 0.15 : 1) })); g.dot([x, y], { c: 'back', r: 15, o }); g.circle([x, y], 15, { c: 'green', w: 2.5, fill: 0.2, o }); g.tex(s, [x, y], { size: 16, o }); g.text(`now a proof of ${s}`, [200, 232], { size: 15, c: 'green', o }); }
      const card = (tag, l, p, o, c) => { g.rect(p[0] - 44, p[1] - 17, 88, 34, { c: 'back', w: 0, fill: 1, o }); g.rect(p[0] - 44, p[1] - 17, 88, 34, { c, w: 2, fill: 0.16, o }); g.text(tag, [p[0] - 18, p[1]], { size: 13, c, o }); g.tex(l, [p[0] + 26, p[1]], { size: 17, o }); };
      const q = show(at, 3, 4); if (q) [[96, 'left', 'right', 'P', 0], [190, 'right', 'left', 'Q', 1]].forEach(([cy, a, b, l, i]) => { const t = turn(at(3), i, 2, 0.6), x = mix(70, 330, t); g.line([[70, cy], [330, cy]], { c: 'soft', w: 1.5, o: q }); g.rect(164, cy - 30, 72, 60, { c: 'soft', w: 2, fill: 0.06, o: q }); card(t < 0.5 ? a : b, l, [x, cy], q, t < 0.5 ? 'blue' : 'yellow'); }); if (q) { g.text('P or Q', [70, 48], { size: 14, c: 'soft', o: q }); g.text('Q or P', [330, 48], { size: 14, c: 'soft', o: q }); g.text('change the tag', [200, 146], { size: 13, c: 'soft', o: q }); }
      const z = show(at, 4, 5); if (z) { const t = during(at(4), 0, 0.5); box(g, '', [290, 140], { w: 150, t: 70, o: z }); g.line([[290, 105], [290, 175]], { c: 'soft', w: 1.5, o: z }); g.text('P and Q', [290, 88], { size: 14, c: 'soft', o: z }); g.circle(mix([60, 140], [252, 140], t), 17, { c: 'green', w: 2.5, fill: 0.2, o: z }); g.tex('P', mix([60, 140], [252, 140], t), { size: 17, o: z }); const p = 0.5 + 0.5 * Math.sin(at(4) * 14); g.circle([328, 140], 17, { c: 'red', w: 2.5, dash: true, o: z * during(at(4), 0.5, 0.6) * clamp(0.4 + p, 0, 1) }); g.tex('Q\\,?', [329, 140], { size: 16, c: 'red', o: z * during(at(4), 0.5, 0.7) }); g.text('nothing here makes a proof of Q', [200, 226], { size: 15, c: 'red', o: z * during(at(4), 0.6, 1) }); }
    },
  },
};
