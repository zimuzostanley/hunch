// Lessons that go with chapters 15 to 20.
import { PIX, clamp, during, fix, mix, mod, range, show, steps, tour, turn } from './lib.js';

const HUE = ['blue', 'yellow', 'green', 'pink', 'red', 'soft'], small = (n) => range(2, n - 1).find((d) => n % d === 0) ?? n;
/** A sheet that rolls into a tube and then bends into a ring: u and v from 0 to 1, a and b how far each step has gone. */
const sheet = (u, v, a, b) => {
  const W = 2.2, H = mix(2.2, 5, during(b, 0, 0.5)), bend = during(b, 0.2, 1), t = 2 * Math.PI * a * (u - 0.5), rr = a > 1e-3 ? W / (2 * Math.PI * a) : 0, x = a > 1e-3 ? rr * Math.sin(t) : W * (u - 0.5), z = a > 1e-3 ? rr * Math.cos(t) - rr * (1 - a) : 0;
  if (bend < 1e-3) return [x, H * (v - 0.5), z, Math.min(1.1, 1.4 / (H / 2 + 0.1))];
  const B = H / (2 * Math.PI * bend), s = 2 * Math.PI * bend * (v - 0.5), d = B + z, far = Math.PI * bend, tall = B * Math.sin(Math.min(far, Math.PI / 2)) + 0.1 + 0.25 * bend; return [x, d * Math.sin(s), d * Math.cos(s) - B - (B * Math.cos(far) - B) / 2, Math.min(1.1, 1.4 / tall)];
};
/** The eye walks round the upright tube, from the front to nearly the side, where the ring can be seen as a ring. */
const eye = ([x, y, z, k], b) => { const p = 0.3, q = mix(0.4, 1.1, b), X = x * Math.cos(q) + z * Math.sin(q), Z = -x * Math.sin(q) + z * Math.cos(q); return [200 + 78 * k * X, 142 - 78 * k * (y * Math.cos(p) - Z * Math.sin(p))]; };

export default {
  15.1: {
    title: 'Three rules make solid blocks', ...PIX,
    beats: [
      { say: 'Every pair of numbers from 1 to 6 has a cell. Shade the cell when the two numbers differ by an even number.' },
      { say: 'Reflexive: each number is related to itself. So the whole diagonal is shaded.' },
      { say: 'Symmetric: if $a \\sim b$, then $b \\sim a$. So the picture is its own mirror image across the diagonal.' },
      { say: 'Now list the odd numbers first, in the rows and in the columns. The scattered cells join up into two solid squares.' },
      { say: 'Transitive is what makes them solid: $1 \\sim 3$ and $3 \\sim 5$ force $1 \\sim 5$. No hole can be left inside a block.' },
      { say: 'Each block is a class, and blocks never overlap. Change the rule: related when the difference is a multiple of $m$.' },
    ],
    controls: [{ id: 'm', label: '$m$', min: 1, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = 34, x0 = 112, y0 = 44, end = at(5) > 0, m = end ? steps(at(5), [2, 1, 4], v.m) : 2, go = at(3), key = (n, q) => mod(n - 1, q) * 10 + n, place = (n, q) => range(1, 6).filter((k) => key(k, q) < key(n, q)).length, X = (n) => (end ? place(n, m) : mix(n - 1, place(n, 2), go));
      range(1, 6).forEach((a) => { g.text(String(a), [x0 - 18, y0 + (X(a) + 0.5) * s], { size: 14, c: HUE[mod(a - 1, m)], o: 1 }); g.text(String(a), [x0 + (X(a) + 0.5) * s, y0 - 16], { size: 14, c: HUE[mod(a - 1, m)] }); });
      range(1, 6).forEach((a) => range(1, 6).forEach((b) => { const on = mod(a - b, m) === 0, o = turn(at(0), 6 * (a - 1) + b - 1, 36); g.rect(x0 + X(b) * s + 1.5, y0 + X(a) * s + 1.5, s - 3, s - 3, { c: on ? HUE[mod(a - 1, m)] : 'soft', w: 1, fill: on ? 0.5 * o : 0 }); }));
      const d = show(at, 1, 2); range(1, 6).forEach((a) => g.circle([x0 + (a - 0.5) * s, y0 + (a - 0.5) * s], 11, { c: 'ink', w: 2.5, o: turn(d, a - 1, 6) })); const y = show(at, 2, 3); g.line([[x0, y0], [x0 + 6 * s, y0 + 6 * s]], { c: 'ink', w: 1.5, dash: true, o: y }); g.circle([x0 + 4.5 * s, y0 + 0.5 * s], 12, { c: 'ink', w: 2.5, o: y }); if (y > 0) { const p = mix([x0 + 4.5 * s, y0 + 0.5 * s], [x0 + 0.5 * s, y0 + 4.5 * s], y); g.circle(p, 12, { c: 'ink', w: 2.5, o: y }); }
      const tr = show(at, 4, 5), C = (a, b) => [x0 + (X(b) + 0.5) * s, y0 + (X(a) + 0.5) * s]; [[1, 3], [3, 5], [1, 5]].forEach(([a, b], i) => { g.circle(C(a, b), 12, { c: i < 2 ? 'ink' : 'red', w: 3, o: turn(tr, i, 3) }); });
      const n = Math.min(m, 6); g.text(`${n} ${n > 1 ? 'classes' : 'class'}`, [x0 + 3 * s, y0 + 6 * s + 24], { size: 14, o: at(3) });
    },
  },
  15.2: {
    title: 'A fraction is a whole line of pairs', ...PIX,
    beats: [
      { say: 'Put the pair $(p, q)$ at height $p$, over $q$. Here are all the pairs of small positive numbers.' },
      { say: '$(1, 2)$, $(2, 4)$ and $(3, 6)$ lie on one line through the corner. They are three names of one fraction.' },
      { say: 'So a fraction is the whole line: a class of pairs. Its slope is the value.' },
      { say: 'A second fraction, a second line. Two lines meet only at the corner, so no pair belongs to both.' },
      { say: 'Add them by a rule for pairs: $(ps + qr, qs)$. From $(1, 2)$ and $(1, 4)$ we get $(6, 8)$, on the green line.' },
      { say: 'Take other names from the same two lines. The pair you get moves, but does it ever leave the green line?' },
    ],
    controls: [{ id: 'a', label: 'first name', min: 1, max: 3, step: 1, value: 2, format: (k) => `(${k}, ${2 * k})` }, { id: 'b', label: 'second name', min: 1, max: 2, step: 1, value: 1, format: (k) => `(${k}, ${4 * k})` }],
    draw(g, at, v) {
      const end = at(5) > 0, s = end || at(4) > 0 ? mix(24, 6.2, Math.max(during(at(4), 0, 0.4), end ? 1 : 0)) : 24, x0 = 44, y0 = 262, P = (p, q) => [x0 + q * s, y0 - p * s], big = s < 12, dim = clamp((s - 12) / 7), top = [Math.floor(236 / s), Math.floor(336 / s)], a = end ? steps(at(5), [1, 2, 3], v.a) : 1, b = end ? steps(at(5), [1, 2, 2], v.b) : 1;
      g.line([[x0, y0], [x0 + 340, y0]], { c: 'soft', w: 1.2 }); g.line([[x0, y0], [x0, 22]], { c: 'soft', w: 1.2 }); g.tex('q', [x0 + 344, y0 + 14], { size: 15, c: 'soft' }); g.tex('p', [x0 - 16, 26], { size: 15, c: 'soft' });
      if (!big) range(1, top[0]).forEach((p) => range(1, top[1]).forEach((q) => g.dot(P(p, q), { c: 'soft', r: 2, o: turn(at(0), p + q, 24) * dim }))); else range(1, 14).forEach((k) => { if (k * 3.5 * s <= 336) g.line([P(0, k * 3.5), P(-0.6, k * 3.5)], { c: 'soft', w: 1, o: clamp((12 - s) / 3) }); });
      const ray = (sl, c, o, w = 2.2) => { const L = Math.min(330, 232 / sl); g.line([[x0, y0], [x0 + L, y0 - L * sl]], { c, w, upto: o, o }); }; ray(0.5, 'blue', at(2)); ray(0.25, 'yellow', at(3)); ray(0.75, 'green', during(at(4), 0.4, 0.8));
      if (!end) range(1, 3).forEach((k) => { const o = turn(at(1), k - 1, 3); g.dot(P(k, 2 * k), { c: 'blue', r: big ? 4 : mix(4, 6, dim), o: k > 1 ? (big ? 0 : o * dim) : o }); g.text(`(${k}, ${2 * k})`, [P(k, 2 * k)[0], P(k, 2 * k)[1] - 14], { size: 12, c: 'blue', o: big ? 0 : o * dim }); }); if (!end && !big) range(1, 3).forEach((k) => g.dot(P(k, 4 * k), { c: 'yellow', r: 6, o: turn(at(3), k - 1, 3) * dim }));
      if (big) { const A = [a, 2 * a], B = [b, 4 * b], C = [A[0] * B[1] + A[1] * B[0], A[1] * B[1]], o = end ? 1 : during(at(4), 0.4, 0.7), h = end ? 1 : during(at(4), 0.7, 1); g.dot(P(...A), { c: 'blue', r: 5, o }); g.dot(P(...B), { c: 'yellow', r: 5, o }); g.dot(P(...C), { c: 'green', r: 7, o: h }); g.text(`(${A}) + (${B}) → (${C})`.replace(/,/g, ', '), [200, 14], { size: 14, c: 'green', o: h }); }
    },
  },
  15.3: {
    title: 'From a square to a doughnut', ...PIX,
    beats: [
      { say: 'A square sheet. The left and right edges are red, the top and bottom edges yellow.' },
      { say: 'Say that each point of the left edge is the same as the point straight across. The two red edges become one, and the sheet is a tube.' },
      { say: 'Now glue top to bottom as well. The two yellow circles become one, and the tube closes into a ring.' },
      { say: 'The ring is the set of classes. An inside point is alone in its class. An edge point is one of two.' },
      { say: 'All four corners land on one point of the ring: a class of four.' },
      { say: 'Unroll and roll it again. No bending was needed to define it: naming which points are the same is enough.' },
    ],
    controls: [{ id: 'k', label: 'glued', min: 0, max: 2, step: 0.05, value: 2, format: (x) => (x < 0.05 ? 'nothing' : x < 1 ? 'part' : x < 1.05 ? 'red' : x < 1.95 ? 'more' : 'all') }],
    draw(g, at, v) {
      const k = at(5) > 0 ? tour(at(5), v.k, 0) : at(1) + at(2), a = clamp(k, 0, 1), b = clamp(k - 1, 0, 1), Q = (u, w) => eye(sheet(u, w, a, b), b), N = 14, M = 36, row = (w) => range(0, M).map((i) => Q(i / M, w)), col = (u) => range(0, M).map((i) => Q(u, i / M));
      range(1, N - 1).forEach((i) => { const o = turn(at(0), i, N) * 0.55; g.line(row(i / N), { c: 'grid', w: 1.3, o }); g.line(col(i / N), { c: 'grid', w: 1.3, o }); }); g.line(col(0), { c: 'red', w: 3.5 }); g.line(col(1), { c: 'red', w: 3.5 }); g.line(row(0), { c: 'yellow', w: 3.5 }); g.line(row(1), { c: 'yellow', w: 3.5 });
      const p = at(3), c = at(4); g.dot(Q(0.3, 0.62), { c: 'green', r: 6, o: p * (1 - c * 0.7) }); [0, 1].forEach((u) => g.dot(Q(u, 0.35), { c: 'pink', r: 6, o: turn(p, 1, 2) * (1 - c * 0.7) })); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([u, w]) => g.dot(Q(u, w), { c: 'ink', r: 7, o: at(5) > 0 ? 1 : c }));
      g.text(k < 0.02 ? 'a square' : k < 0.98 ? 'rolling up' : k < 1.02 ? 'a tube' : k < 1.98 ? 'bending round' : 'a ring', [200, 284], { size: 15 });
    },
  },
  16.1: {
    title: 'Nothing above, or above everything', ...PIX,
    beats: [
      { say: 'Order $2, 3, 4, 6, 9$ by divisibility. A line going up means: the lower number divides the higher.' },
      { say: 'Look at $4$. Nothing in the set lies above it, so it is maximal. The same goes for $6$ and $9$.' },
      { say: 'Is any of them the greatest? The greatest must lie above everything. But no path climbs from $3$ to $4$.' },
      { say: 'So there are three maximal elements and no greatest one. “Nothing above me” is a weaker claim than “everything below me”.' },
      { say: 'Now add $36$. Every path climbs to it. It is the greatest element, and the only maximal one.' },
      { say: 'Add a different number instead. When does it become the greatest, and who stays maximal?' },
    ],
    controls: [{ id: 'n', label: 'number added', min: 0, max: 5, step: 1, value: 1, format: (i) => ['none', '12', '18', '36', '27', '72'][i] }],
    draw(g, at, v) {
      const base = { 2: [130, 226], 3: [270, 226], 4: [80, 140], 6: [200, 140], 9: [320, 140] }, end = at(5) > 0, extra = end ? [0, 12, 18, 36, 27, 72][steps(at(5), [3, 2, 0], v.n)] : at(4) > 0 ? 36 : 0, S = [2, 3, 4, 6, 9, ...(extra ? [extra] : [])], P = (n) => base[n] ?? [n === 27 ? 320 : 200, 50], above = (a, b) => a !== b && b % a === 0, cover = (a, b) => above(a, b) && !S.some((c) => above(a, c) && above(c, b)), top = S.filter((a) => !S.some((b) => above(a, b))), great = S.filter((a) => S.every((b) => a % b === 0));
      S.forEach((a, i) => S.forEach((b) => { if (cover(a, b)) g.line([mix(P(a), P(b), 0.2), mix(P(a), P(b), 0.8)], { c: 'soft', w: 2, upto: b === extra ? (end ? 1 : at(4)) : turn(at(0), i, 5), o: 1 }); }));
      const path = show(at, 2, 3); g.line([mix(P(3), P(6), 0.2), mix(P(3), P(6), 0.8)], { c: 'red', w: 4, upto: path, o: path }); g.line([mix(P(3), P(9), 0.2), mix(P(3), P(9), 0.8)], { c: 'red', w: 4, upto: path, o: path });
      S.forEach((n) => { const o = n === extra ? (end ? 1 : at(4)) : 1, isTop = top.includes(n) && !(at(4) > 0 && at(4) < 0.5 && !end), ring = end ? 1 : at(4) > 0.5 ? 1 : at(1); g.text(String(n), P(n), { size: 19, c: great.includes(n) ? 'green' : 'ink', o }); const q = [4, 6, 9].indexOf(n); g.circle(P(n), 19, { c: great.includes(n) ? 'green' : 'yellow', w: 2.5, o: isTop ? (q >= 0 && ring < 1 ? turn(ring, q, 3) : ring) * o : 0 }); });
      const word = `maximal: ${top.join(', ')}`; g.text(word, [120, 278], { size: 14, c: 'yellow', o: at(3) }); g.text(`greatest: ${great[0] ?? 'none'}`, [300, 278], { size: 14, c: 'green', o: at(3) });
    },
  },
  17.2: {
    title: 'One missing step brings it all down', ...PIX,
    beats: [
      { say: 'A “proof” that all horses have one colour. Suppose any group of 5 agrees. Take 6 horses.' },
      { say: 'Leave out the last one. The other five agree, by assumption.' },
      { say: 'Leave out the first one instead. Those five agree as well.' },
      { say: 'The two groups share horses in the middle. So both have the colour of the middle, and all 6 agree. The step seems right.' },
      { say: 'Now go down to the first step, from 1 to 2. Each group is a single horse, and nobody is in the middle.' },
      { say: 'So the step from 1 to 2 fails, and with it everything after. Slide $k$: for which $k$ is there an overlap?' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 1, max: 6, step: 1, value: 2 }],
    draw(g, at, v) {
      const end = at(5) > 0, k = end ? steps(at(5), [5, 3, 1], v.k) : at(4) > 0 ? Math.max(1, Math.round(mix(5, 1, during(at(4), 0, 0.8)))) : 5, n = k + 1, s = Math.min(52, 330 / n), X = (i) => 200 + (i - (n - 1) / 2) * s, y = 150, two = end || at(3) > 0, A = end ? 1 : at(1), B = end ? 1 : at(2);
      const boxed = (i, j, dy, c, o) => { const l = X(i) - s / 2 + 3, r = X(j) + s / 2 - 3; g.rect(l, y - 26 - dy, Math.max(1, (r - l)), 52 + 2 * dy, { c, w: 2.5, o, fill: 0.08 }); }; boxed(0, k - 1, 0, 'blue', A); boxed(1, k, 9, 'yellow', B);
      range(0, k).forEach((i) => { const inA = i < k, inB = i > 0, mid = inA && inB, c = two ? (k === 1 ? (i ? 'yellow' : 'blue') : mid ? 'green' : at(3) >= 0.7 || end ? 'green' : inA ? 'blue' : 'yellow') : at(2) > 0.5 && inB && !inA ? 'yellow' : at(1) > 0.5 && inA ? 'blue' : 'ink'; g.dot([X(i), y], { c, r: 11, o: turn(at(0), i, n) }); g.text(String(i + 1), [X(i), y + 54], { size: 13, c: 'soft', o: turn(at(0), i, n) }); });
      g.text(`first ${k}`, [X(0) - s / 2 + 30, y - 58], { size: 13, c: 'blue', o: A }); g.text(`last ${k}`, [X(k) + s / 2 - 30, y - 58], { size: 13, c: 'yellow', o: B }); g.text(k > 1 ? `${k - 1} in both groups: one colour` : 'nobody in both groups: no reason to agree', [200, 252], { size: 15, c: k > 1 ? 'green' : 'red', o: two ? (end ? 1 : at(3)) : 0 }); g.text(`from ${k} to ${n}`, [200, 34], { size: 17 });
    },
  },
  18.1: {
    title: 'Trust the smaller cases', ...PIX,
    beats: [
      { say: 'Why is every number from 2 on a product of primes? Take 60. It is not prime, so split it: $6 \\times 10$.' },
      { say: 'Nobody says that 59 helps here. The step reaches back to 6 and to 10, wherever they are. So assume all smaller cases.' },
      { say: 'Follow them down. 6 is $2 \\times 3$, and 10 is $2 \\times 5$. Each split gives smaller numbers, so it has to stop.' },
      { say: 'It stops at the primes. Read the ends of the branches: $60 = 2 \\times 3 \\times 2 \\times 5$.' },
      { say: 'Look for a first failure. It would split into two smaller numbers, and those are fine. So their product is fine too, and there is no first failure.' },
      { say: 'Choose any number. The tree always ends, because the numbers get smaller and cannot go below 2.' },
    ],
    controls: [{ id: 'n', label: 'number', min: 2, max: 99, step: 1, value: 84 }],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? Math.round(tour(at(5), v.n, 72)) : 60, split = (m) => { const f = range(2, Math.floor(Math.sqrt(m))).filter((d) => m % d === 0).at(-1); return f ? [f, m / f] : null; }, nodes = [], build = (m, l, r, d, par) => { const id = nodes.length, y = 46 + 52 * d; nodes.push({ m, d, p: [(l + r) / 2, y], par, prime: small(m) === m }); const s = split(m); if (s) { const c = (l + r) / 2; build(s[0], l, c, d + 1, id); build(s[1], c, r, d + 1, id); } }; build(n, 30, 370, 0, -1);
      const depth = (d) => (end ? 1 : d < 1 ? 1 : d < 2 ? during(at(0), 0.3, 1) : at(2)); nodes.forEach((q) => { const o = depth(q.d); if (q.par >= 0) { const p = nodes[q.par].p; g.line([mix(p, q.p, 0.3), mix(p, q.p, 0.72)], { c: 'soft', w: 2, upto: o, o }); } });
      nodes.forEach((q, i) => { const o = depth(q.d), done = q.prime && (end ? 1 : turn(at(3), i, nodes.length)), hot = !end && q.d === 1 ? show(at, 1, 2) : 0, bad = !end ? show(at, 4, 5) : 0; g.circle(q.p, 18, { c: q.d === 0 && bad > 0 ? 'red' : q.d === 1 && bad > 0 ? 'green' : done ? 'green' : hot ? 'yellow' : 'soft', w: done || hot || bad ? 2.5 : 1.5, fill: 0, o: o * (hot ? 0.4 + 0.6 * hot : 1) }); g.text(String(q.m), q.p, { size: 15, c: done ? 'green' : 'ink', o }); });
      const primes = nodes.filter((q) => q.prime).map((q) => q.m).sort((a, b) => a - b); g.text(`${n} = ${primes.join(' × ')}`, [200, 280], { size: 16, c: 'green', o: end ? 1 : show(at, 3, 4) }); g.text('two smaller numbers, already covered', [200, 280], { size: 14, c: 'yellow', o: show(at, 1, 2) }); g.text(at(4) < 0.6 ? 'the first failure?' : 'its parts are fine, so it is fine', [200, 280], { size: 14, c: at(4) < 0.6 ? 'red' : 'green', o: show(at, 4, 5) });
    },
  },
  19.2: {
    title: 'A full hotel that always has room', ...PIX,
    beats: [
      { say: 'Rooms $1, 2, 3, \\dots$ without end, and every room is taken. A new guest arrives.' },
      { say: 'Everybody moves one room up: from $n$ to $n + 1$. Nobody loses a room, and room 1 is free.' },
      { say: 'In a finite hotel the last guest would be out in the street. Here there is no last guest.' },
      { say: 'Now infinitely many arrive, one for each number $1, 2, 3$ and so on. Moving up by a fixed number is not enough.' },
      { say: 'Move from $n$ to $2n$ instead. All the odd rooms are free, one for each new guest.' },
      { say: 'So $n \\mapsto n + k$ makes $k$ places and $n \\mapsto 2n$ makes infinitely many. A set can match a part of itself. Try $k$.' },
    ],
    controls: [{ id: 'k', label: 'new guests', min: 0, max: 8, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = 33, X = (r) => 26 + (r - 1) * s, y = 150, end = at(5) > 0, k = end ? steps(at(5), [1, 5, 8], v.k) : 0, one = at(1) * (1 - at(3)), dbl = at(4), pos = (n) => (end ? n + k : dbl > 0 ? mix(n, 2 * n, dbl) : n + one);
      range(1, 11).forEach((r) => { g.rect(X(r) - 14, y - 20, 28, 40, { c: 'soft', w: 1.5 }); g.text(String(r), [X(r), y + 34], { size: 12.5, c: 'soft' }); }); g.text('…', [383, y], { size: 18, c: 'soft' });
      range(1, 11).forEach((n) => { const p = pos(n); if (X(p) < 372) { g.dot([X(p), y - Math.sin(Math.PI * (p - Math.floor(p))) * 14], { c: 'blue', r: 8 }); } });
      const free = end ? range(1, k) : dbl > 0.6 ? range(1, 11).filter((r) => r % 2) : one > 0.6 ? [1] : []; free.forEach((r) => g.rect(X(r) - 14, y - 20, 28, 40, { c: 'green', w: 2.5, fill: 0.18 }));
      const wait = end ? k : at(3) > 0 ? 11 : 1, stay = end ? 1 : at(3) > 0 ? during(at(3), 0.2, 1) : at(0); range(1, wait).forEach((j) => { const home = end ? j : dbl > 0.6 ? 2 * j - 1 : one > 0.6 ? 1 : 0, a = [X(j) + (at(3) > 0 || end ? 0 : 0), 60], q = end ? 1 : at(3) > 0 ? during(dbl, 0.6, 1) : during(at(2), 0, 0.5) * (1 - at(3)), b = [X(home || 1), y]; if (home && X(home) > 372 && q > 0) return; g.dot(home ? mix(a, b, q) : a, { c: 'yellow', r: 8, o: stay }); });
      g.text(end ? `n goes to n + ${k}` : dbl > 0 ? 'n goes to 2n' : at(3) > 0 ? 'one new guest for each of 1, 2, 3, …' : one > 0 ? 'n goes to n + 1' : 'full', [200, 236], { size: 16, c: 'ink' }); g.text('no last guest', [300, 100], { size: 13, c: 'pink', o: show(at, 2, 3) }); g.arrow([330, 112], [384, 138], { c: 'pink', w: 2, o: show(at, 2, 3) });
    },
  },
  20.2: {
    title: 'Half of the error for each', ...PIX,
    beats: [
      { say: 'Two sequences, each settling down to its own limit. Below them, their sum. Does the sum settle at the sum of the limits?' },
      { say: 'Somebody allows the sum an error of $\\varepsilon$. That is the band at the bottom.' },
      { say: 'Two errors add up. So allow each sequence only half: a band of $\\frac{\\varepsilon}{2}$ round each limit.' },
      { say: 'The first sequence stays in its band from some place $K$ on. The second does so from its own place $M$ on.' },
      { say: 'From the later of the two places on, both are in their bands. Together the errors are below $\\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$, so the sum is in its band.' },
      { say: 'Tighten $\\varepsilon$. Which of the two sequences decides where the sum is safe?' },
    ],
    controls: [{ id: 'e', label: '$\\varepsilon$', min: 0.3, max: 1.6, step: 0.05, value: 1, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const e = at(5) > 0 ? tour(at(5), v.e, 0.4) : 1, N = 30, A = (n) => 1.9 * (-1) ** n / n, B = (n) => -1.3 / Math.sqrt(n) + 0.5 / n, S = (n) => A(n) + B(n), y = [52, 138, 230], k = 26, X = (n) => 52 + n * 11, Y = (r, t) => y[r] - k * clamp(t, -1.45, 1.45), last = (f, h) => (range(1, 400).filter((n) => Math.abs(f(n)) >= h).at(-1) ?? 0) + 1, K = last(A, e / 2), M = last(B, e / 2), both = Math.max(K, M);
      const half = at(2), band = (r, h, c, o) => g.rect(46, y[r] - k * h, 340, 2 * k * h, { c, w: 0, fill: 0.18, o }); band(0, e / 2, 'blue', half); band(1, e / 2, 'yellow', half); band(2, e, 'green', at(1)); y.forEach((q) => g.line([[46, q], [386, q]], { c: 'soft', w: 1 }));
      [[A, 'blue'], [B, 'yellow'], [S, 'green']].forEach(([f, c], r) => { range(1, N).forEach((n) => g.dot([X(n), Y(r, f(n))], { c, r: 3.2, o: turn(at(0), n + 8 * r, N + 16) * (Math.abs(f(n)) > 1.45 ? 0.35 : 1) })); }); ['a', 'b', 'a + b'].forEach((s, r) => g.tex(s, [22, y[r]], { size: 14, c: ['blue', 'yellow', 'green'][r] }));
      const cut = (n, r0, r1, c, o, s, ly) => { if (n > N) return; const x = X(n) - 5.5; g.line([[x, y[r0] - 38], [x, y[r1] + 38]], { c, w: 2, o, upto: o }); g.text(s, [x + (n < both || r0 === r1 ? -10 : 17), ly], { size: 12.5, c, o }); }; const a3 = at(3); cut(K, 0, 0, 'blue', turn(a3, 0, 2) * (1 - at(4) * (K === both ? 1 : 0)), 'K', y[0] - 34); cut(M, 1, 1, 'yellow', turn(a3, 1, 2) * (1 - at(4) * (M === both && K !== both ? 1 : 0)), 'M', y[1] - 34); cut(both, 0, 2, 'ink', at(4), 'both', y[2] - 34); g.text('later than place 30', [320, 282], { size: 12, c: 'soft', o: both > N && at(4) > 0 ? 1 : 0 });
    },
  },
};
