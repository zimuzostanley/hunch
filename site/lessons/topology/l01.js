// Chapter 1, lessons 1 to 1.6: open sets, bases, closure.
import { PI, blob, clamp, during, lerp, math, mix, node, range, ring, row, rowC, seg, show, slider, turn, verdict, whole, word } from './lib.js';

const dots3 = { a: [70, 150], b: [40, 75], c: [118, 75] };
/** A soft outline round some of the three points. */
const hull = (g, s, o, c = 'blue') => { if (o <= 0) return; const P = [...s].map((x) => dots3[x]); if (P.length === 1) g.poly(blob(P[0], 22), { c, fill: 0.18, o, w: 2 }); else if (P.length === 2) { const [p, q] = P, m = lerp(p, q, 0.5), d = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, a = Math.atan2(q[1] - p[1], q[0] - p[0]); g.poly(range(48, (i) => { const t = (i * PI) / 24, u = (d + 26) * Math.cos(t), v = 27 * Math.sin(t); return [m[0] + u * Math.cos(a) - v * Math.sin(a), m[1] + u * Math.sin(a) + v * Math.cos(a)]; }), { c, fill: 0.18, o, w: 2 }); } else if (P.length === 3) g.poly(blob([77, 102], 70, [[0.06, 3, PI / 2]]), { c, fill: 0.12, o, w: 2 }); };
const LAT = { '': [290, 196], a: [290, 150], ab: [240, 95], ac: [340, 95], abc: [290, 38], b: [210, 150], c: [368, 150], bc: [290, 95] }, nm = (s) => (s ? `\\{${[...s].join(',')}\\}` : '\\varnothing'), LE = [['', 'a'], ['a', 'ab'], ['a', 'ac'], ['ab', 'abc'], ['ac', 'abc']];
const FAM = [['', 'abc'], ['', 'a', 'abc'], ['', 'a', 'b', 'abc'], ['', 'a', 'ab', 'ac', 'abc'], ['', 'ab', 'ac', 'abc'], ['', 'a', 'b', 'ab', 'abc'], ['', 'a', 'c', 'ac', 'ab', 'abc'], ['', 'a', 'b', 'c', 'ab', 'ac', 'bc', 'abc']];
const un = (a, b) => [...new Set([...a, ...b])].sort().join(''), cut = (a, b) => [...a].filter((x) => b.includes(x)).join(''), lack = (F) => { for (const a of F) for (const b of F) for (const s of [un(a, b), cut(a, b)]) if (!F.includes(s)) return [a, b, s, s === un(a, b) ? '\\cup' : '\\cap']; return null; };
const wide = (s) => ({ r: s.length === 3 ? 21 : s.length === 2 ? 18 : 15, size: s.length === 3 ? 11 : 12 });

export default {
  1: { title: 'Which sets are open', beats: [
    { say: 'Three points. No distances, no shape. We simply decide which sets of points to call open, here five of them.', move: 4 },
    { say: 'Put the open sets in order: a smaller set below, a larger one above. This diagram is the whole space.' },
    { say: 'Take two open sets and unite them. The result must be in the diagram: $\\{a,b\\} \\cup \\{a,c\\}$ is everything.' },
    { say: 'Take what two of them share. That must be there too: $\\{a,b\\} \\cap \\{a,c\\} = \\{a\\}$.' },
    { say: 'Throw $\\{a\\}$ out, and the rule breaks: two open sets with a common part that is not open. This is no topology.' },
    { say: 'Why only finitely many intersections? The open intervals $(-\\frac1n, \\frac1n)$ shrink to one point, and a point is not open on the line.', move: 5 },
    { say: 'A topology: $\\varnothing$ and $X$, all unions, all finite intersections. A finer one has more open sets, a coarser one fewer.' },
    { say: 'Go through eight families. Which are topologies, and what is missing in the others?' },
  ], controls: [slider('k', 'family', 1, 8, 1, 5)],
  draw(g, at, v) {
    const end = at(7) > 0, F = end ? FAM[v.k - 1] : FAM[3], miss = end ? lack(F) : null, iv = show(at, 5, 6), o = 1 - iv, fine = at(6) * (1 - at(7));
    if (iv > 0) { const y = 110; g.line([[30, y], [370, y]], { c: 'soft', o: iv }); range(9, (i) => { const n = i + 1, t = turn(at(5), i, 9, 0.3), w = 150 / n; seg(g, 200 - w, 200 + w, y - 78 + 8 * i, { c: 'blue', w: 2.5, o: iv * t, l: false, r: false, caps: i < 5 }); }); g.dot([200, y], { c: 'red', r: 6, o: iv * during(at(5), 0.7, 1) }); math(g, '0', 200, y + 18, { o: iv }); rowC(g, 0, '\\bigcap_{n} \\left(-\\tfrac1n, \\tfrac1n\\right) = \\{0\\}', iv * during(at(5), 0.6, 1), 'red', 17); }
    if (o <= 0) return;
    const lit = at(2) > 0 && at(3) < 1 && !end ? ['ab', 'ac'] : at(4) > 0 && at(5) === 0 ? ['ab', 'ac'] : [], gone = at(4) * (1 - at(6)) * (end ? 0 : 1);
    if (end) F.forEach((s) => hull(g, s, s ? 0.8 : 0)); else { ['a', 'ab', 'ac', 'abc'].forEach((s, i) => hull(g, s, o * turn(at(0), i, 4) * (s === 'a' ? 1 - gone : 1) * (lit.length && !lit.includes(s) ? 0.25 : 1), lit.includes(s) ? 'yellow' : 'blue')); hull(g, 'b', fine * 0.9, 'green'); }
    if (at(3) > 0 && at(4) === 0) hull(g, 'a', at(3), 'green');
    for (const [k, p] of Object.entries(dots3)) { g.dot(p, { c: 'ink', r: 5, o }); math(g, k, p[0] + (k === 'c' ? 12 : -12), p[1] + (k === 'a' ? 14 : -9), { o }); }
    const Lt = end ? 1 : at(1), here = end ? F : fine > 0.5 ? [...F, 'b'] : F; if (Lt <= 0) return;
    const E = end ? F.flatMap((a) => F.filter((b) => a !== b && cut(a, b) === a && !F.some((c) => c !== a && c !== b && cut(a, c) === a && cut(c, b) === c)).map((b) => [a, b])) : fine > 0.5 ? [...LE, ['', 'b'], ['b', 'ab']] : LE;
    E.forEach(([a, b]) => g.line([LAT[a], LAT[b]], { c: 'soft', w: 1.5, o: 0.7 * Lt * o * ((a === 'a' || b === 'a') && gone ? 1 - 0.8 * gone : 1) }));
    here.forEach((s, i) => { const j = LAT[s], from = s ? dots3[s[0]] : [77, 190], p = lerp(from, j, end ? 1 : during(at(1), 0, 0.8)), out = s === 'a' ? gone : 0; node(g, nm(s), p, { ...wide(s), c: s === 'b' && !end ? 'green' : lit.includes(s) ? 'yellow' : (at(2) > 0 && at(3) === 0 && s === 'abc') || (at(3) > 0 && at(4) === 0 && s === 'a' && !end) ? 'green' : out ? 'red' : 'blue', o: Lt * o * (1 - 0.75 * out) }); void i; });
    if (end) { if (miss) rowC(g, 0, `${nm(miss[0])} ${miss[3]} ${nm(miss[1])} = ${nm(miss[2])}\\text{ is missing}`, 1, 'red'); else rowC(g, 0, '\\text{a topology}', 1, 'green'); word(g, `${F.length} sets`, 200, 262, { c: 'soft' }); return; }
    rowC(g, 0, '\\{a,b\\} \\cup \\{a,c\\} = X', show(at, 2, 3), 'green'); rowC(g, 0, '\\{a,b\\} \\cap \\{a,c\\} = \\{a\\}', show(at, 3, 4), 'green'); rowC(g, 0, '\\{a,b\\} \\cap \\{a,c\\} = \\{a\\} \\text{ is not open}', show(at, 4, 5), 'red'); rowC(g, 0, '\\text{finer: } \\{b\\} \\text{ is open as well}', fine, 'green');
  } },
  1.1: { title: 'Open without a distance', beats: [
    { say: 'A line of infinitely many points. Call a set open if it leaves out only finitely many of them. The empty set is open too.' },
    { say: 'Here is one open set: everything except three points. And another: everything except four others.' },
    { say: 'What do they share? Everything except seven points. So any two such sets meet, and in infinitely many points.', move: 4 },
    { say: 'Now suppose this came from a distance. Two points $x$ and $y$ would be at some distance $d > 0$.' },
    { say: 'The balls of radius $\\frac d2$ around them are open and have no common point: a common point would give a detour shorter than $d$.', move: 4 },
    { say: 'But here two open sets that are not empty always meet. So no distance produces this topology. It is called cofinite.' },
    { say: 'Leave out more and more points from both sets. Can you ever make the two open sets disjoint?' },
  ], controls: [slider('m', 'left out by blue', 1, 12, 1, 5), slider('n', 'left out by yellow', 1, 12, 1, 7)],
  draw(g, at, v) {
    const end = at(6) > 0, m = end ? v.m : 3, n = end ? v.n : 4, X = (i) => 20 + 9 * i, hole = (a, k) => Array.from({ length: k }, (_, i) => (a + i * 7 + (i % 3) * 2) % 40), A = hole(4, m), B = hole(1, n).map((x) => (x + 5) % 40), ball = at(3) * (1 - at(5)), sets = end ? 1 : at(1) * (1 - ball);
    const line = (y, H, c, o, s) => { if (o <= 0) return; range(41, (i) => { if (H.includes(i)) g.dot([X(i), y], { c, r: 3.4, ring: true, o, w: 1.3 }); else g.dot([X(i), y], { c, r: 3.4, o }); }); word(g, s, 20, y - 18, { align: 'left', c, o }); };
    line(50, [], 'soft', (1 - at(1)) * at(0), 'a line of points, going on for ever'); if (at(5) > 0 && !end) { line(55, A, 'blue', at(5), 'open'); line(115, B, 'yellow', at(5), 'open'); }
    if (at(5) === 0 || end) { line(55, A, 'blue', sets, `all but ${m}`); line(115, B, 'yellow', sets, `all but ${n}`); }
    const both = [...new Set([...A, ...B])], t = end ? 1 : show(at, 2, 3); line(175, both, 'green', t, `in both: all but ${both.length}`);
    if (ball > 0) { const x = [130, 110], y = [270, 110], r = 70 * at(4); g.line([x, y], { c: 'soft', o: ball, w: 2 }); math(g, 'd', 200, 124, { o: ball * (1 - at(4)), c: 'soft' }); g.poly(blob(x, r), { c: 'blue', fill: 0.2, o: ball * at(4) }); g.poly(blob(y, r), { c: 'yellow', fill: 0.2, o: ball * at(4) }); g.dot(x, { o: ball }); g.dot(y, { o: ball }); math(g, 'x', 118, 98, { o: ball }); math(g, 'y', 284, 98, { o: ball }); rowC(g, 0, 'd \\le d(x, z) + d(z, y) < \\tfrac d2 + \\tfrac d2', at(4) * (1 - at(5)), 'red'); }
    rowC(g, 0, '\\text{two open sets always meet: no distance}', at(5) * (1 - at(6)), 'green'); if (end) rowC(g, 0, '\\text{infinitely many points are left in both}', 1, 'green');
  } },
  1.2: { title: 'A stock of small open sets', beats: [
    { say: 'Listing all open sets of the plane is hopeless. Listing the discs is easy. Which sets do they build?' },
    { say: 'Any open set is a union of discs: around each of its points there is room for one.', move: 5 },
    { say: 'Two discs overlap in a lens. The lens is not a disc. Does that spoil things?' },
    { say: 'No. Around each point of the lens a smaller disc fits inside, so the lens is a union of discs. That is all we need.', move: 5 },
    { say: 'This is the test for a base: cover everything, and whenever $x$ lies in $B_1 \\cap B_2$, some $B_3$ of the stock fits around $x$ inside.' },
    { say: 'Another stock: squares. A square fits in every disc, a disc in every square. So both build the same open sets.', move: 4 },
    { say: 'Move the point. The disc that fits shrinks near the edge of the lens, but it never vanishes.' },
  ], state: { p: [200, 95] }, view: [0, 400, 300, 0], stretch: true, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 60, 340), clamp(y, 20, 190)]; } }],
  draw(g, at, v) {
    const A = [150, 105], B = [250, 105], r = 82, end = at(6) > 0, inside = (p) => Math.min(r - Math.hypot(p[0] - A[0], p[1] - A[1]), r - Math.hypot(p[0] - B[0], p[1] - B[1])), S = (a) => 80 + 14 * Math.cos(3 * a) + 9 * Math.sin(2 * a), two = Math.max(at(2) * (1 - at(5)), end ? 1 : 0);
    const free = 1 - at(2); if (free > 0) { const C = [200, 108]; g.poly(range(73, (i) => { const a = (i * PI) / 36; return [C[0] + 1.35 * S(a) * Math.cos(a), C[1] + S(a) * Math.sin(a)]; }), { c: 'green', fill: 0.08, o: free * at(1), w: 2 }); range(46, (i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 46) * 0.93, e = S(a), p = [C[0] + 1.35 * e * q * Math.cos(a), C[1] + e * q * Math.sin(a)], room = Math.min(26, 0.72 * e * (1 - q) + 2.5); g.poly(blob(p, room, [], 24), { c: 'blue', fill: 0.14, w: 1, o: free * (at(1) ? turn(at(1), i, 46, 0.25) : 0) }); }); if (at(1) === 0) range(3, (i) => g.poly(blob([90 + 110 * i, 105], 18 + 16 * i), { c: 'blue', fill: 0.18, o: at(0) * (1 - at(1)) })); }
    if (two > 0) { g.poly(blob(A, r), { c: 'blue', fill: 0.12, o: two }); g.poly(blob(B, r), { c: 'yellow', fill: 0.12, o: two }); const lens = range(41, (i) => { const a = Math.acos(50 / r), t = mix(-a, a, i / 40); return [A[0] + r * Math.cos(t), A[1] + r * Math.sin(t)]; }).concat(range(41, (i) => { const a = Math.acos(50 / r), t = PI + mix(-a, a, i / 40); return [B[0] + r * Math.cos(t), B[1] + r * Math.sin(t)]; })); g.poly(lens, { c: 'green', fill: 0.22, o: two });
      const fill = at(3) * (1 - at(4)); if (fill > 0 && !end) range(30, (i) => { const y = 105 + 62 * (2 * ((i * 0.618) % 1) - 1), w = 32 * Math.sqrt(Math.max(0, 1 - ((y - 105) / 66) ** 2)), p = [200 + w * (2 * ((i * 0.381) % 1) - 1) * 0.85, y], s = inside(p); if (s > 1) g.poly(blob(p, s, [], 24), { c: 'green', fill: 0.15, w: 1, o: fill * turn(at(3), i, 30, 0.3) }); });
      const one = end ? 1 : at(4) * (1 - at(5)); if (one > 0) { const p = end ? v.p : [205, 78], s = inside(p); if (s > 0) g.poly(blob(p, s), { c: 'green', fill: 0.35, o: one }); g.dot(p, { o: one, r: 4 }); math(g, 'x', p[0] + 10, p[1] - 9, { o: one }); if (end) rowC(g, 0, s > 0 ? `\\text{room around } x: \\text{ radius } ${whole(Math.max(1, s))}` : 'x \\text{ is not in the lens}', 1, s > 0 ? 'green' : 'red'); }
      math(g, 'B_1', 84, 105, { c: 'blue', o: two }); math(g, 'B_2', 316, 105, { c: 'yellow', o: two }); }
    const sq = at(5) * (1 - at(6)); if (sq > 0) { const s = 72, k = during(at(5), 0.3, 1), box = (c, h, col) => g.poly([[c[0] - h, c[1] - h], [c[0] + h, c[1] - h], [c[0] + h, c[1] + h], [c[0] - h, c[1] + h]], { c: col, fill: 0.15, o: sq }); g.poly(blob([110, 105], s), { c: 'blue', fill: 0.12, o: sq }); box([110, 105], 0.68 * s * k, 'yellow'); box([290, 105], s, 'yellow'); g.poly(blob([290, 105], 0.97 * s * k), { c: 'blue', fill: 0.15, o: sq }); }
    rowC(g, 0, 'x \\in B_3 \\subset B_1 \\cap B_2', show(at, 4, 5), 'green'); rowC(g, 0, '\\text{same topology}', sq, 'green');
  } },
  1.3: { title: 'A line where only the right side counts', beats: [
    { say: 'Take the half-open intervals $[a, b)$ as the stock. They pass the test: two of them share another one, or nothing.' },
    { say: 'Every ordinary open interval is a union of them, so this topology is finer than the usual one.', move: 5 },
    { say: 'It is strictly finer: $[0, 1)$ is open here. Its point 0 needs no room on the left.' },
    { say: 'So a neighbourhood of 0 may see only the right side. A sequence coming from the right arrives.', move: 5 },
    { say: 'A sequence from the left, $-\\frac3n$, never enters $[0, 1)$. It gets as near as you like, and does not converge to 0.', move: 5 },
    { say: 'Closures change too. The closure of $(0, 1)$ gains 0, which is crowded from the right, but not 1.' },
    { say: 'Move the set. An end point is gained only if the set lies to its right.' },
  ], controls: [slider('a', 'left end', -4, 1, 1, -2), slider('b', 'right end', 2, 5, 1, 3)],
  draw(g, at, v) {
    const X = (x) => 200 + 34 * x, y = 105, end = at(6) > 0, axis = (o = 1) => { g.line([[20, y], [380, y]], { c: 'soft', o }); range(11, (i) => { const x = i - 5; g.line([[X(x), y - 4], [X(x), y + 4]], { c: 'soft', w: 1, o }); math(g, `${x}`, X(x), y + 20, { size: 12, c: 'soft', o }); }); }; axis();
    const a = show(at, 0, 1), b = show(at, 1, 2), c = show(at, 2, 5), d = show(at, 5, 6);
    if (a) { seg(g, X(-3), X(1), y - 60, { r: false, o: a }); seg(g, X(-1), X(4), y - 36, { c: 'yellow', r: false, o: a }); seg(g, X(-1), X(1), y, { c: 'green', r: false, o: a * during(at(0), 0.6, 1) }); }
    if (b) { seg(g, X(-2), X(3), y, { c: 'green', l: false, r: false, o: b, w: 4 }); range(6, (i) => seg(g, X(-2 + 5 / 2 ** (i + 1)), X(3), y - 82 + 12 * i, { r: false, o: b * turn(at(1), i, 6), w: 4 })); }
    if (c) { seg(g, X(0), X(1) + 0, y, { r: false, o: c, c: 'green' }); word(g, 'open here', X(0.5), y - 24, { c: 'green', o: show(at, 2, 3) }); }
    const run = (i, s, col) => { const o = at(i) * (1 - at(5)) * (i === 3 ? 1 - at(4) : 1); if (o <= 0) return; range(14, (k) => { const t = clamp(at(i) * 16 - k), n = k + 1; g.dot([X((s * 3) / n), y - 46], { c: col, r: 4, o: o * t }); g.line([[X((s * 3) / n), y - 40], [X((s * 3) / n), y - 5]], { c: col, w: 1, o: 0.4 * o * t }); }); }; run(3, 1, 'blue'); run(4, -1, 'red');
    rowC(g, 0, '\\tfrac3n \\to 0', show(at, 3, 4), 'blue'); rowC(g, 0, '-\\tfrac3n \\not\\to 0: \\text{ never in } [0, 1)', show(at, 4, 5), 'red');
    if (d || end) { const l = end ? v.a : 0, h = end ? v.b : 1, o = end ? 1 : d; seg(g, X(l), X(h), y - 40, { l: false, r: false, o }); seg(g, X(l), X(h), y, { c: 'green', l: true, r: false, o: o * (end ? 1 : during(at(5), 0.4, 1)) }); word(g, 'the set', X((l + h) / 2), y - 62, { c: 'blue', o }); rowC(g, 0, `\\overline{(${l}, ${h})} = [${l}, ${h}) \\text{ in } \\mathbb R_\\ell`, o, 'green'); }
    rowC(g, 0, '\\text{base: all } [a, b)', a, 'blue'); rowC(g, 0, '(-2, 3) = \\bigcup_s\\, [s, 3),\\quad s > -2', b, 'green');
  } },
  1.4: { title: 'What a set almost touches', beats: [
    { say: 'A set $A$, blue. Its rim is not part of it. Take a point and ask: is it out of reach of $A$?' },
    { say: 'Here a small neighbourhood avoids $A$ completely. This point is not in the closure.' },
    { say: 'On the rim no neighbourhood avoids $A$, however small. Such points belong to the closure $\\overline A$.', move: 5 },
    { say: 'Seen from outside: take every closed set around $A$ and intersect them all. What remains is the same $\\overline A$.', move: 5 },
    { say: 'The two agree, because an open set that avoids $A$ around $x$ is the outside of a closed set that contains $A$ and not $x$.' },
    { say: 'The interior $A^\\circ$ has room around each point inside $A$. Closure without interior is the boundary $\\partial A$.' },
    { say: 'Drag the point and change its neighbourhood. When does every neighbourhood meet $A$?' },
  ], controls: [slider('r', 'neighbourhood', 6, 60, 1, 30)], state: { p: [290, 120] }, view: [0, 400, 300, 0], stretch: true, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 30, 370), clamp(y, 20, 190)]; } }],
  draw(g, at, v) {
    const C = [165, 108], W = [[0.1, 3, 0.6], [0.05, 5, 1]], R0 = 72, rim = (a) => R0 * (1 + 0.1 * Math.cos(3 * a + 0.6) + 0.05 * Math.cos(5 * a + 1)), end = at(6) > 0, S = blob(C, R0, W), gap = (p) => { const d = Math.min(...S.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))), a = Math.atan2(C[1] - p[1], p[0] - C[0]); return Math.hypot(p[0] - C[0], p[1] - C[1]) < rim(a) ? -d : d; };
    g.poly(S, { c: 'blue', fill: 0.3, w: 0 }); g.line(S, { c: 'blue', w: 2, dash: true, o: 1 - Math.max(at(2), 0) }); g.line(S, { c: 'yellow', w: 4, o: Math.max(at(2), end ? 1 : 0), upto: end ? 1 : at(2) }); math(g, 'A', 140, 110, { size: 20 });
    if (end) { const p = v.p, d = gap(p), hit = d < v.r - 0.5; g.poly(blob(p, v.r), { c: hit ? 'yellow' : 'red', fill: 0.15 }); g.dot(p, { r: 5 }); rowC(g, 0, hit ? '\\text{this neighbourhood meets } A' : '\\text{this one avoids } A: \\ x \\notin \\overline A', 1, hit ? 'yellow' : 'red'); return; }
    const o1 = at(0) * (1 - at(2)), p = [310, 80]; g.dot(p, { r: 5, o: o1 }); math(g, 'x', 322, 70, { o: o1 }); g.poly(blob(p, 34 * at(1)), { c: 'red', fill: 0.15, o: o1 * at(1) });
    const o2 = show(at, 2, 3), a0 = 0.15, q = [C[0] + rim(a0) * Math.cos(a0), C[1] - rim(a0) * Math.sin(a0)]; if (o2) { range(4, (i) => g.poly(blob(q, 46 / (i + 1)), { c: 'yellow', fill: 0.08, w: 1.5, o: o2 * turn(at(2), i, 4) })); g.dot(q, { r: 5, o: o2 }); }
    const o3 = show(at, 3, 4); if (o3) range(6, (i) => { const k = 1 + 0.42 * (1 - during(at(3), 0, 1)) + 0.07 * (5 - i) * (1 - 0.6 * at(3)); g.poly(blob(C, R0 * k, [[0.1, 3, 0.6], [0.05, 5, 1], [0.05 * (5 - i) * (1 - at(3)), 2 + i, i]]), { c: 'green', fill: 0.03, w: 1.5, o: o3 * 0.8 }); });
    const o4 = show(at, 4, 5); if (o4) { g.rect(20, 14, 360, 188, { c: 'green', fill: 0.12, w: 1.5, o: o4 }); g.poly(blob(p, 34), { c: 'back', fill: 1, w: 0, o: o4 }); g.poly(blob(p, 34), { c: 'red', fill: 0, w: 2, o: o4 }); g.dot(p, { r: 5, o: o4 }); math(g, 'x', 322, 70, { o: o4 }); word(g, 'closed, contains A', 300, 186, { c: 'green', o: o4 }); }
    const o5 = show(at, 5, 6); if (o5) { word(g, 'boundary', 285, 60, { c: 'yellow', o: o5 }); g.line([[252, 66], [228, 78]], { c: 'yellow', w: 1.5, o: o5 }); const z = [175, 140]; g.poly(blob(z, 22), { c: 'green', fill: 0.25, o: o5 }); g.dot(z, { r: 4, o: o5 }); }
    rowC(g, 0, 'U \\cap A = \\varnothing \\ \\Rightarrow\\ x \\notin \\overline A', at(1) * (1 - at(2)), 'red'); rowC(g, 0, '\\text{every open } U \\ni x \\text{ meets } A', o2, 'yellow'); rowC(g, 0, '\\overline A = \\bigcap\\,\\{C : C \\text{ closed},\\ A \\subset C\\}', o3, 'green'); rowC(g, 0, 'U \\text{ avoids } A \\iff X \\setminus U \\text{ is closed around } A', o4, 'green'); rowC(g, 0, '\\partial A = \\overline A \\setminus A^\\circ', o5, 'yellow');
  } },
  1.5: { title: 'A point no sequence can reach', beats: [
    { say: 'On the real line, call a set open if it is empty or leaves out only countably many points. The closed sets are the countable ones and the line itself.' },
    { say: 'Remove 0. What is left is uncountable, so the only closed set around it is everything. So 0 is in its closure.' },
    { say: 'Try to reach 0 with a sequence of other points. Here is one that runs in fast.', move: 4 },
    { say: 'Its values form a countable set. Leave exactly these out: that is an open set around 0, and the sequence never enters it.', move: 4 },
    { say: 'Every sequence fails in the same way. So 0 is in the closure, and no sequence from outside converges to it.' },
    { say: 'The cure: do not number the approach. Take one point $x_U$ in every neighbourhood $U$, and call $U$ later when it is smaller. That is a net.', move: 5 },
    { say: 'Choose any sequence. Its own shadow is always the set that keeps it away.' },
  ], controls: [slider('s', 'speed', 1, 5, 1, 2), slider('k', 'start', 1, 9, 1, 6)],
  draw(g, at, v) {
    const end = at(6) > 0, X = (x) => 200 + 170 * x, y = 85, seqAt = (i) => (end ? (v.k / 9) * (i % 2 ? -1 : 1) * (i + 1) ** (-v.s / 2) : 0.95 * (i % 2 ? -1 : 1) * 0.72 ** i), net = show(at, 5, 6), o = 1 - net, S = Math.max(at(2), end ? 1 : 0), U = Math.max(at(3), end ? 1 : 0);
    g.line([[20, y], [380, y]], { c: 'blue', w: 5, o: o * at(0) }); if (at(1) > 0) { g.dot([X(0), y], { c: 'back', r: 6, o }); g.dot([X(0), y], { c: 'yellow', r: 6, ring: true, o, w: 2 }); math(g, '0', X(0), y - 20, { c: 'yellow', o }); }
    if (S > 0) range(26, (i) => { const x = X(seqAt(i)), t = clamp(S * 28 - i); g.dot([x, y], { c: 'back', r: 3.5, o: o * t * U }); g.dot([x, y], { c: 'red', r: 3.5, ring: U > 0.5, o: o * t, w: 1.2 }); });
    if (U > 0 && o > 0) { g.line([[20, 150], [380, 150]], { c: 'green', w: 5, o: o * U }); range(26, (i) => { const x = X(seqAt(i)); g.dot([x, 150], { c: 'back', r: 3.5, o: o * U }); }); g.dot([X(0), 150], { c: 'yellow', r: 5, o: o * U }); word(g, 'open: the line without the red points', 200, 178, { c: 'green', o: o * U }); }
    if (net > 0) range(5, (i) => { const r = 88 - 17 * i, t = turn(at(5), i, 5), p = [200 + r * 0.8 * Math.cos(2.1 * i + 0.6), 106 - r * 0.72 * Math.sin(2.1 * i + 0.6)]; g.poly(blob([200, 106], r, [[0.09, 3, i], [0.05, 4, 2 * i]]), { c: 'green', fill: 0.06, o: net * t }); g.dot(p, { c: 'red', r: 4, o: net * t }); }); if (net > 0) { g.dot([200, 106], { c: 'yellow', r: 6, o: net }); rowC(g, 0, 'x_U \\in U \\cap A,\\quad U \\text{ later than } V \\iff U \\subset V', net, 'green'); }
    rowC(g, 0, '\\text{open} = \\text{all but countably many points}', show(at, 0, 1), 'blue'); rowC(g, 0, '\\overline{\\mathbb R \\setminus \\{0\\}} = \\mathbb R \\ni 0', show(at, 1, 3), 'yellow'); rowC(g, 0, 'U = \\mathbb R \\setminus \\{x_1, x_2, \\dots\\} \\text{ is open},\\ 0 \\in U', show(at, 3, 4), 'green'); rowC(g, 0, '\\text{sequences do not detect closure here}', show(at, 4, 5), 'red'); if (end) rowC(g, 0, 'x_n \\notin U \\text{ for every } n', 1, 'red');
  } },
  1.6: { title: 'Fourteen sets and no more', beats: [
    { say: 'A set on the line: two pieces with a hole between them, a single point, and all rationals of a stretch.' },
    { say: 'Two operations: closure fills in what is crowded, complement swaps inside and outside.' },
    { say: 'Start with the set and alternate them: closure, complement, closure, complement. New sets keep appearing.', move: 6 },
    { say: 'The seventh step brings back an old one. Always so: with $k$ for closure and $i = ckc$ for interior, $kiki = ki$. The proof is one of the problems.' },
    { say: 'The complement of the set starts a second chain of seven. After $7 + 7 = 14$ sets there is nothing new.', move: 6 },
    { say: 'So 14 is the most, in any space at all: each chain has at most 7 sets. That is Kuratowski\'s theorem. A simpler set gives fewer.' },
    { say: 'Choose a starting set. How many different sets does it produce?' },
  ], controls: [slider('k', 'set', 1, 5, 1, 1)],
  draw(g, at, v) {
    const end = at(6) > 0, start = end ? [['FpFpepeQe', 'eoFoFoioeoQoe'], 0][1] : 0, k = end ? v.k - 1 : 0, L = chain(STARTS[k]), M = chain(not(STARTS[k])), all = [...L, ...M.filter((x) => !L.some((y) => key(y) === key(x)))]; void start;
    const bar = (cells, x, y, w, o, c = 'blue') => { if (o <= 0) return; const u = w / GAPS; cells.gap.forEach((q, i) => { const a = x + i * u, b = a + u; if (q === 'F') g.line([[a, y], [b, y]], { c, w: 5, o }); else { g.line([[a, y], [b, y]], { c: 'faint', w: 1.5, o }); if (q !== 'E') g.line([[a + 1, y], [b - 1, y]], { c: q === 'Q' ? 'yellow' : 'pink', w: 5, o: 0.75 * o, dash: true }); } }); cells.at.forEach((q, i) => { const a = x + i * u, l = cells.gap[i - 1] ?? cells.gap[i], r = cells.gap[i] ?? l; if (l === r && (l === 'Q' || l === 'I' || q === (l === 'F'))) return; g.dot([a, y], { c: 'back', r: 3.6, o }); g.dot([a, y], { c, r: 3.6, ring: !q, o, w: 1.4 }); }); };
    if (!end && at(2) === 0) { bar(STARTS[0], 40, 50, 320, at(0)); word(g, 'the set', 200, 28, { c: 'soft', o: at(0) }); bar(shut(STARTS[0]), 40, 110, 320, at(1), 'green'); word(g, 'closure', 200, 90, { c: 'green', o: at(1) }); bar(not(STARTS[0]), 40, 170, 320, at(1), 'red'); word(g, 'complement', 200, 150, { c: 'red', o: at(1) }); word(g, 'yellow dashes: the rationals. pink dashes: the irrationals', 200, 232, { c: 'soft', size: 12, o: at(0) }); return; }
    const list = (A, x, i, names) => A.forEach((c, j) => { const t = end ? 1 : clamp(at(i) * (A.length + 1) - j), y = 26 + 27 * j; const back = !end && at(5) === 0 && at(3) > 0 && i === 2 && j === 3; bar(c, x + 56, y, 124, t, back ? 'yellow' : 'blue'); word(g, names[j] ?? '', x + 24, y, { size: 11, c: back ? 'yellow' : 'soft', o: t }); if (!end && at(5) > 0) g.dot([x + (i === 4 ? -7 : 1), y], { c: 'green', r: 3, o: clamp(at(5) * 15 - j - (i === 4 ? 7 : 0)) }); }), N = ['A', 'k', 'ck', 'kck', 'ckck', 'kckck', 'ckckck'], P = ['c', 'kc', 'ckc', 'kckc', 'ckckc', 'kckckc', 'ckckckc'];
    list(L, 6, 2, N); list(end ? M.filter((x) => !L.some((y) => key(y) === key(x))) : M, 204, 4, end ? [] : P);
    rowC(g, 0, 'kckckck = kck', show(at, 3, 4), 'yellow'); rowC(g, 0, '7 + 7 = 14', show(at, 4, 6), 'green'); rowC(g, 1, '\\text{never more, in any space}', show(at, 5, 6), 'yellow'); if (end) rowC(g, 0, `\\text{${all.length} different sets}`, 1, all.length === 14 ? 'green' : 'yellow');
  } },
};
// Sets for the fourteen-set lesson: eight gaps between nine places, each gap full, empty, rational or irrational.
const GAPS = 9, key = (c) => c.gap.join('') + c.at.map(Number).join(''), NO = { F: 'E', E: 'F', Q: 'I', I: 'Q' }, not = (c) => ({ gap: c.gap.map((x) => NO[x]), at: c.at.map((x) => !x) }), shut = (c) => ({ gap: c.gap.map((x) => (x === 'E' ? 'E' : 'F')), at: c.at.map((x, i) => x || (i > 0 && c.gap[i - 1] !== 'E') || (i < GAPS && c.gap[i] !== 'E')) });
const chain = (c) => { const out = [c], seen = new Set([key(c)]); let x = c, k = out.length; for (let i = 0; i < 12; i++) { x = i % 2 ? not(x) : shut(x); if (seen.has(key(x))) { if (i % 2) break; continue; } seen.add(key(x)); out.push(x); } void k; return out; };
const set = (gap, at) => ({ gap: [...gap], at: [...at].map((x) => x === '1') }), STARTS = [set('EFFEEEQQE', '0000010000'), set('EFFFFFFFE', '0000000000'), set('EFFFFFFFE', '0100000010'), set('EQQQQQQQE', '0000000000'), set('EFFFEEFFE', '0000000000')];
void verdict; void ring; void row;
