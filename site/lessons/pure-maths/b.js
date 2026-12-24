// Lessons of the deeper pass, chapters 6 to 9.
import { PIX, clamp, during, fix, int, link, mix, plate, polar, rad, range, show, steps, turn } from './lib.js';

const PR = [2, 3, 5, 7];
export default {
  6: {
    title: 'Rods inside blocks', ...PIX,
    beats: [
      { say: 'Does 3 divide 12? Lay rods of length 3 end to end. Four of them cover 12 exactly.' },
      { say: 'Rods of length 5 leave a gap. No whole number of them fits, so 5 does not divide 12.' },
      { say: 'So “$a$ divides $b$” hides a number: the count of rods, $b = ak$. Meeting the words, you may take out that count and use it.' },
      { say: 'Now a chain. Blocks of length 6 fill 18: three of them. And rods of length 3 fill each block: two of them.' },
      { say: 'Then rods fill all of 18. Their number is $2 \\times 3$: rods in a block, times blocks. That product is the count that proves $3$ divides $18$.' },
      { say: 'Unpack, work, package: take out both counts, multiply them, and hand over one new count. $c = bm = (aj)m = a(jm)$.' },
      { say: 'Change the counts. Each has its own letter because they are free of each other. What would one shared letter force?' },
    ],
    controls: [{ id: 'a', label: 'rod $a$', min: 1, max: 4, step: 1, value: 3 }, { id: 'j', label: 'rods in a block, $j$', min: 1, max: 4, step: 1, value: 2 }, { id: 'm', label: 'blocks, $m$', min: 1, max: 4, step: 1, value: 3 }],
    draw(g, at, v) {
      const end = at(6) > 0, one = 1 - at(3), x0 = 34, u = 27, bar = (y, len, k, col, o, name, su = u) => range(0, k - 1).forEach((i) => { const t = turn(o, i, k); g.rect(x0 + i * len * su + 1, y, len * su - 2, 26, { c: col, w: 1.5, fill: 0.3, o: t }); if (len * su > 20) g.text(name, [x0 + (i + 0.5) * len * su, y + 13], { size: 13, o: t }); });
      g.rect(x0, 70, 12 * u, 26, { c: 'soft', w: 2, fill: 0.1, o: one }); g.text('12', [x0 + 6 * u, 56], { size: 14, c: 'soft', o: one }); bar(108, 3, 4, 'blue', at(0) * one, '3'); bar(160, 5, 2, 'pink', at(1) * one, '5'); g.rect(x0 + 10 * u, 160, 2 * u, 26, { c: 'red', w: 1.5, dash: true, fill: 0.15, o: during(at(1), 0.6, 1) * one }); g.text('gap 2', [x0 + 11 * u, 173], { size: 12, c: 'red', o: during(at(1), 0.6, 1) * one });
      g.tex('12 = 3 \\times 4', [x0 + 60, 226], { size: 18, c: 'blue', o: at(2) * one }); g.tex('b = a \\times k', [x0 + 230, 226], { size: 18, c: 'yellow', o: during(at(2), 0.4, 1) * one });
      const [a, j, m] = end ? [v.a, v.j, steps(at(6), [1, 2, 4, 3], v.m)] : [3, 2, 3], b = a * j, c = b * m, su = Math.min(18.4, 332 / c), o = at(3), w = c * su;
      g.rect(x0, 62, w, 26, { c: 'soft', w: 2, fill: 0.12, o }); g.text(`c = ${c}`, [x0 + w / 2, 75], { size: 14, o }); bar(102, b, m, 'yellow', o, b * su > 40 ? `b = ${b}` : String(b), su); bar(142, a, end ? j * m : Math.round(j * mix(1, m, at(4))), 'blue', during(o, 0.4, 1), String(a), su);
      if (o > 0) range(1, m - 1).forEach((i) => g.line([[x0 + i * b * su, 98], [x0 + i * b * su, 172]], { c: 'soft', w: 1.2, dash: true, o }));
      g.text(`${j} rods in each block`, [x0, 192], { align: 'left', size: 13, c: 'blue', o }); g.text(`${m} block${m > 1 ? 's' : ''}`, [x0 + 332, 192], { align: 'right', size: 13, c: 'yellow', o }); g.text(`${j} × ${m} = ${j * m} rods in all`, [x0 + 166, 216], { size: 15, c: 'green', o: at(4) });
      g.tex(`${c} = ${b} \\cdot ${m} = (${a} \\cdot ${j}) \\cdot ${m} = ${a} \\cdot (${j} \\cdot ${m})`, [200, 252], { size: 15, o: at(5) });
    },
  },
  6.1: {
    title: 'How little it takes to define a square', view: [-3.2, 4.8, -1.4, 4.6],
    beats: [
      { say: 'Four equal rods, joined at the corners. The frame can still lean, so four equal sides alone do not make a square.' },
      { say: 'Draw a diagonal. It cuts the frame into two triangles whose three sides match, so their angles match too.' },
      { say: 'That makes opposite sides parallel, however the frame leans. Nobody has to ask for it: it is a theorem.' },
      { say: 'Between parallel sides, neighbouring corners add up to $180^\\circ$. So one corner decides all four.' },
      { say: 'Now ask for one right angle. The other three have no choice.' },
      { say: 'So “four equal sides and one right angle” is enough. Everything else about squares is proved from it, never checked. Lean the frame and watch the corners.' },
    ],
    controls: [{ id: 'd', label: 'one corner', min: 35, max: 145, step: 1, value: 60, format: (d) => `${d}°` }],
    draw(g, at, v) {
      const end = at(5) > 0, sway = at(0) > 0 && at(0) < 1 ? 28 * Math.sin(Math.PI * 2 * at(0)) : 0, d = end ? mix(90, v.d, during(at(5), 0.4, 1)) : mix(60 + sway, 90, at(4)), s = 3, A = [0, 0], B = [s, 0], D = [s * Math.cos(rad(d)), s * Math.sin(rad(d))], C = [B[0] + D[0], D[1]], P = [A, B, C, D], par = at(2);
      g.poly([A, B, D], { c: 'blue', w: 0, fill: 0.25, o: show(at, 1, 4) }); g.poly([B, C, D], { c: 'yellow', w: 0, fill: 0.25, o: show(at, 1, 4) }); g.line([B, D], { c: 'ink', w: 2, dash: true, upto: at(1), o: 1 - 0.8 * at(4) });
      P.forEach((p, i) => { const q = P[(i + 1) % 4]; g.line([p, q], { c: 'ink', w: 4 }); const m = mix(p, q, 0.5), n = [-(q[1] - p[1]) / s, (q[0] - p[0]) / s]; g.line([[m[0] - 0.14 * n[0], m[1] - 0.14 * n[1]], [m[0] + 0.14 * n[0], m[1] + 0.14 * n[1]]], { c: 'green', w: 3 }); });
      [[A, B, D, C], [A, D, B, C]].forEach(([p, q, r, t], i) => { const col = i ? 'pink' : 'red'; [[p, q], [r, t]].forEach(([e, f]) => { const m = mix(e, f, 0.72), h = mix(e, f, 0.6); g.arrow(h, m, { c: col, w: 3, o: par * (1 - at(4)) }); }); });
      const ang = [d, 180 - d, d, 180 - d], from = [0, d, 180, 180 + d], o = at(3); P.forEach((p, i) => { const right = Math.abs(ang[i] - 90) < 0.5, col = i === 0 ? 'yellow' : right ? 'green' : 'soft', st = i === 1 ? 180 - ang[1] : i === 3 ? 180 + d : from[i]; void st; const a0 = [0, d, 180, 180 + d][i]; g.circle(p, 0.42, { from: a0, to: a0 + ang[i], c: col, w: 2.5, o: i === 0 ? Math.max(o, 0.6) : o * turn(o, i, 4) }); const mid = a0 + ang[i] / 2, spot = [p[0] + 0.85 * Math.cos(rad(mid)), p[1] + 0.85 * Math.sin(rad(mid))], lo = o * turn(o, i, 4); if (i % 2) plate(g, spot, 30, 16, { o: lo }); g.text(`${Math.round(ang[i])}°`, spot, { size: 13, c: col, o: lo }); });
      g.text('4 equal sides', [-3, 4.3], { align: 'left', size: 13, c: 'green', o: 1 }); g.text('opposite sides parallel', [-3, 3.9], { align: 'left', size: 13, c: 'pink', o: at(2) }); g.text('neighbours add to 180°', [-3, 3.5], { align: 'left', size: 13, c: 'soft', o: at(3) }); g.text(Math.abs(d - 90) < 0.5 ? 'a square' : 'not a square', [0.4, -0.9], { size: 16, bold: true, c: Math.abs(d - 90) < 0.5 ? 'green' : 'red', o: at(4) });
    },
  },
  7.1: {
    title: 'Found backwards, written forwards', ...PIX,
    beats: [
      { say: 'Claim: for real numbers $a$ and $b$, $(a + b)^2 \\ge 4ab$. A blank page. Start at the end and ask what would be enough.' },
      { say: 'Expand: it is enough that $a^2 + 2ab + b^2 \\ge 4ab$. Move everything over: it is enough that $a^2 - 2ab + b^2 \\ge 0$.' },
      { say: 'And that is $(a - b)^2 \\ge 0$. A square is never negative. The search has reached solid ground.' },
      { say: 'The search ran backwards, from the claim to a known fact. As a proof it would be worthless: false claims can lead to true facts as well.' },
      { say: 'So turn it round. Start from the known fact and check that each step can be walked the other way, down to the claim.' },
      { say: 'The picture agrees for positive $a$ and $b$: four $a$ by $b$ tiles round a square of side $a + b$ leave a hole of side $|a - b|$.' },
      { say: 'The hole is what the claim leaves out. For which $a$ and $b$ are the two sides equal?' },
    ],
    controls: [{ id: 'a', label: '$a$', min: 1, max: 6, step: 0.25, value: 5 }, { id: 'b', label: '$b$', min: 1, max: 6, step: 0.25, value: 2 }],
    draw(g, at, v) {
      const L = ['(a - b)^2 \\ge 0', 'a^2 - 2ab + b^2 \\ge 0', 'a^2 + 2ab + b^2 \\ge 4ab', '(a + b)^2 \\ge 4ab'], Y = [56, 116, 176, 236], out = at(5), x = mix(200, 96, out), os = [at(2), during(at(1), 0.5, 1), at(1), at(0)], fwd = at(4), sz = mix(19, 14.5, out);
      L.forEach((t, i) => { g.rect(x - mix(108, 86, out), Y[i] - 19, 2 * mix(108, 86, out), 38, { c: i === 0 ? 'green' : i === 3 ? 'yellow' : 'soft', w: 1.5, fill: 0.1, o: os[i] }); g.tex(t, [x, Y[i]], { size: sz, o: os[i] }); });
      range(0, 2).forEach((i) => { const o = [during(at(2), 0, 0.5), during(at(1), 0.4, 0.8), during(at(1), 0, 0.4)][i], dead = at(3) * (1 - fwd); g.arrow([x, Y[i + 1] - 20], [x, Y[i] + 20], { c: dead ? 'red' : 'pink', w: 3, o: o * (1 - fwd), upto: o }); g.arrow([x, Y[i] + 20], [x, Y[i + 1] - 20], { c: 'green', w: 3, o: turn(fwd, i, 3) }); });
      g.text('known', [x + 122, Y[0]], { size: 13, c: 'green', align: 'left', o: at(2) * (1 - out) }); g.text('claim', [x + 122, Y[3]], { size: 13, c: 'yellow', align: 'left', o: at(0) * (1 - out) }); g.text('search', [46, 146], { size: 14, c: 'pink', o: at(1) * (1 - fwd) }); g.text('not a proof', [46, 168], { size: 13, c: 'red', o: at(3) * (1 - fwd) }); g.text('proof', [46, 146], { size: 14, c: 'green', o: fwd * (1 - out) });
      const [a, b] = at(6) > 0 ? [v.a, v.b] : [5, 2], s = 176 / (a + b), ox = 206, oy = 58, T = [[0, 0, a, b], [a, 0, b, a], [b, a, a, b], [0, b, b, a]]; if (out > 0) {
        T.forEach(([p, q, w, h], i) => { const o = turn(out, i, 4), h0 = i === 1 ? a : i === 3 ? a : b, q0 = i === 1 ? 0 : i === 2 ? a : i === 3 ? b : 0; void h; void q; g.rect(ox + p * s, oy + q0 * s, w * s, h0 * s, { c: 'blue', w: 2, fill: 0.3, o }); g.text('ab', [ox + (p + w / 2) * s, oy + (q0 + h0 / 2) * s], { size: 13, o: Math.min(a, b) * s > 20 ? o : 0 }); });
        const m = Math.min(a, b), h = Math.abs(a - b); g.rect(ox + m * s, oy + m * s, h * s, h * s, { c: 'red', w: 2, fill: 0.35, o: out }); g.text('a + b', [ox + 88, oy - 14], { size: 14, c: 'yellow', o: out }); g.text(`hole ${fix(h * h, 2)}`, [ox + 88, oy + 196], { size: 14, c: 'red', o: out }); g.text(`${fix((a + b) ** 2, 2)} = 4 × ${fix(a * b, 2)} + ${fix(h * h, 2)}`, [ox + 88, oy + 218], { size: 13, o: at(6) });
      }
    },
  },
  8.1: {
    title: 'A number that every listed prime misses', ...PIX,
    beats: [
      { say: 'Suppose the only primes were 2, 3 and 5. Give each a clock with that many positions, all set to 0.' },
      { say: 'Count up from 0. A hand is back at the top exactly when its prime divides the number.' },
      { say: 'At $2 \\times 3 \\times 5 = 30$ every hand is at the top together.' },
      { say: 'One more step, 31, and every hand has just left the top. None of the listed primes divides it.' },
      { say: 'Yet every whole number above 1 has some prime factor. The one that divides 31 is not on the list, so the list was not complete.' },
      { say: 'Nothing depended on 2, 3 and 5. A longer list only means more clocks. That is why the primes never end.' },
      { say: 'The new number need not be prime itself. Count on: can you find a number just past a common top that is not prime?' },
    ],
    controls: [{ id: 'k', label: 'primes on the list', min: 1, max: 4, step: 1, value: 3 }, { id: 'n', label: 'multiple of their product, plus 1', min: 1, max: 12, step: 1, value: 1 }],
    draw(g, at, v) {
      const end = at(6) > 0, more = at(5) * (1 - at(6)), k = end ? v.k : more > 0.5 ? 4 : 3, list = PR.slice(0, k), M = list.reduce((a, b) => a * b, 1), top = end ? M * v.n : 30, n = end ? top + 1 : at(3) > 0 ? 30 + at(3) : at(2) > 0 ? mix(7, 30, at(2)) : 7 * at(1), N = end ? n : more > 0.5 ? mix(210, 211, during(at(5), 0.6, 1)) : n;
      list.forEach((p, i) => { const x = 200 + (i - (k - 1) / 2) * Math.min(120, 380 / k), r = 40, c = [x, 128], o = turn(at(0), i, k); g.circle(c, r, { c: 'soft', w: 2, o }); range(0, p - 1).forEach((q) => { const t = polar(c, r, 90 - (360 * q) / p); g.dot(t, { c: q ? 'soft' : 'yellow', r: q ? 3.5 : 6, o }); }); const hot = Math.abs(N / p - Math.round(N / p)) < 1e-6; g.arrow(c, polar(c, r - 7, 90 - (360 * N) / p), { c: hot ? 'yellow' : 'blue', w: 3.5, o }); g.text(String(p), [x, 188], { size: 18, bold: true, o }); const rem = Math.round(N) % p; g.text(rem ? `${rem} left over` : 'divides', [x, 210], { size: 13, c: rem ? 'red' : 'green', o: at(2) }); });
      g.text(String(Math.round(N)), [200, 44], { size: 30, bold: true, o: at(1) }); g.tex(more > 0.5 ? '2 \\cdot 3 \\cdot 5 \\cdot 7 + 1' : '2 \\cdot 3 \\cdot 5 + 1', [200, 74], { size: 15, c: 'soft', o: at(3) * (end ? 0 : 1) });
      const F = Math.round(N), fac = (z) => { const o = []; for (let d = 2; d * d <= z; d++) while (z % d === 0) { o.push(d); z /= d; } if (z > 1) o.push(z); return o; }, f = fac(F); g.text(f.length > 1 ? `${F} = ${f.join(' × ')}` : `${F} is prime itself`, [200, 252], { size: 16, c: 'green', o: at(4) }); g.text('no factor is on the list', [200, 276], { size: 13, c: 'soft', o: at(4) }); g.text(`${M} × ${v.n} + 1`, [200, 74], { size: 14, c: 'soft', o: at(6) });
    },
  },
  9: {
    title: 'Three ways to lose a maximum', view: [-0.9, 6.6, -1.25, 4.4],
    beats: [
      { say: 'A continuous curve over a closed, bounded interval. It always has a highest point. Each word of that sentence is doing a job.' },
      { say: 'Drop “closed”: leave out the right-hand end. The curve creeps up towards a height it never reaches.' },
      { say: 'Whichever point you call the highest, there is a higher one between it and the missing end. So there is no highest point.' },
      { say: 'Drop “bounded”: let the interval run on for ever. The curve simply keeps climbing.' },
      { say: 'Drop “continuous”: keep both ends, but let the last value fall. The heights still creep up to a value that nothing takes.' },
      { say: 'One example for each word proves that the word is needed. Drag the point as high as you can on the curve with its end missing.' },
    ],
    drag: [{ at: (v) => [v.x, 0.7 * v.x], set: (v, [x]) => { v.x = clamp(x, 0.2, 4.98); } }], state: { x: 2.5 },
    draw(g, at, v) {
      const hump = (x) => 1.2 + 2.1 * Math.sin(0.62 * x) + 0.5 * Math.sin(2 * x), line = (x) => 0.7 * x, t1 = at(1), t3 = at(3), t4 = at(4), t5 = at(5), f = (x) => mix(hump(x), line(x), t1), far = mix(5, 9, t3 * (1 - t4)), sq = 1 / (1 + 0.55 * t3 * (1 - t4)), S = (x, y) => [x * sq, y * sq];
      g.line([[0, 0], [6.4, 0]], { c: 'soft', w: 1.2 }); g.line([[0, -0.4], [0, 4]], { c: 'soft', w: 1.2 }); g.line([[0, 0], S(far, 0)], { c: 'yellow', w: 6, o: 0.8 }); g.dot([0, 0], { c: 'yellow', r: 6 });
      const pts = range(0, 120).map((i) => { const x = (far * i) / 120; return S(x, f(x)); }); g.line(pts, { c: 'blue', w: 3, upto: at(0) }); const xm = range(0, 500).map((i) => i / 100).reduce((a, x) => (hump(x) > hump(a) ? x : a), 0); g.dot([xm, hump(xm)], { c: 'green', r: 7, o: during(at(0), 0.6, 1) * (1 - t1) }); g.text('highest', [xm, hump(xm) + 0.42], { c: 'green', size: 13, o: during(at(0), 0.6, 1) * (1 - t1) });
      const open = Math.max(t1 * (1 - t3), t4), jump = t4 * (1 - t5); if (t3 === 0 || t4 > 0) { const o = t4 > 0 ? t4 : 1; g.dot([5, 0], { c: 'yellow', r: 6, ring: t1 > 0.5 && jump < 0.5, w: 2.5, o }); g.dot([5, 3.5], { c: 'red', r: 6, ring: true, w: 2.5, o: open }); g.dot([5, 1], { c: 'blue', r: 6, o: jump }); g.line([[0, 3.5], [5.6, 3.5]], { c: 'red', w: 1.2, dash: true, o: open * 0.7 }); }
      const st = at(2) > 0 && at(2) < 1 ? 1 : 0; range(0, 4).forEach((i) => { const x = 5 - 2.4 / 2 ** i; g.dot([x, line(x)], { c: 'green', r: 5, o: turn(at(2), i, 5) * (1 - t3) }); }); void st; g.arrow(S(8, 5.6), S(9, 6.3), { c: 'blue', w: 3, o: during(t3, 0.6, 1) * (1 - t4) });
      g.text(t5 > 0 ? `height ${fix(line(v.x), 3)}, room left ${fix(3.5 - line(v.x), 3)}` : t4 > 0 ? 'not continuous' : t3 > 0 ? 'not bounded' : t1 > 0 ? 'not closed' : 'closed, bounded, continuous', [2.9, -0.75], { size: 15, c: t1 > 0 ? 'red' : 'green' });
    },
  },
};
void int; void link;
