// Lessons that go with chapters 21 to 24.
import { PIX, box, clamp, during, fix, mix, plate, polar, rad, range, show, tour, turn } from './lib.js';

/** The corners of a triangle after p moves of a list; each move is a turn in degrees or 'flip' across the upright axis. */
const corners = (moves, p) => [90, 210, 330].map((a) => { let q = [Math.cos(rad(a)), Math.sin(rad(a))]; moves.forEach((m, i) => { const t = clamp(p - i, 0, 1); if (!t) return; if (m === 'flip') q = [q[0] * Math.cos(Math.PI * t), q[1]]; else { const b = rad(m * t); q = [q[0] * Math.cos(b) - q[1] * Math.sin(b), q[0] * Math.sin(b) + q[1] * Math.cos(b)]; } }); return q; });
const GOOD = [['b', 'flip'], ['a', 120], ['a^{-1}', -120], ['b^{-1}', 'flip']], POOR = [GOOD[0], GOOD[1], GOOD[3], GOOD[2]];

// The bridges of Königsberg, with two extra ones, and a walk over the first n of them where there is one
const LAND = { N: [180, 46], S: [180, 236], I: [110, 141], E: [310, 141] }, BRIDGES = [['N', 'I', 24], ['N', 'I', -24], ['S', 'I', 24], ['S', 'I', -24], ['N', 'E', 0], ['S', 'E', 0], ['I', 'E', 0], ['N', 'S', 0], ['I', 'E', 46]];
const trail = (n, from) => { const go = (at, used, path) => { if (path.length === n) return path; for (let i = 0; i < n; i++) if (!used.has(i)) { const [a, b] = BRIDGES[i]; if (a === at || b === at) { const r = go(a === at ? b : a, new Set([...used, i]), [...path, [i, a === at]]); if (r) return r; } } return null; }; return go(from, new Set(), []); };
const arc = ([a, b, k]) => range(0, 20).map((i) => { const t = i / 20, [p, q] = [LAND[a], LAND[b]], d = Math.hypot(q[0] - p[0], q[1] - p[1]), s = 4 * t * (1 - t) * k; return [mix(p[0], q[0], t) - ((q[1] - p[1]) / d) * s, mix(p[1], q[1], t) + ((q[0] - p[0]) / d) * s]; });
const TRAILS = { 8: trail(8, 'I'), 9: trail(9, 'N') };


const sph = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], eyeAt = [Math.cos(0.8) * Math.cos(0.55), Math.sin(0.8) * Math.cos(0.55), Math.sin(0.55)], eastv = [-Math.sin(0.8), Math.cos(0.8), 0], upv = [-Math.cos(0.8) * Math.sin(0.55), -Math.sin(0.8) * Math.sin(0.55), Math.cos(0.55)], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const globe = (p, R = 112) => [200 + R * dot3(p, eastv), 146 - R * dot3(p, upv)];
/** Pieces of a curve on the globe, front ones solid and back ones pale. */
const onGlobe = (g, pts, o) => { for (let i = 1; i < pts.length; i++) g.line([globe(pts[i - 1]), globe(pts[i])], { ...o, o: (o.o ?? 1) * (dot3(pts[i], eyeAt) >= -0.02 ? 1 : 0.18) }); };
/** Where the walker is after s of the three legs, and the arrow carried along. */
const walk = (s, w) => { const q = Math.PI / 2; if (s <= 1) { const t = q * s; return [sph(t, 0), [Math.cos(t), 0, -Math.sin(t)]]; } if (s <= 2) return [sph(q, w * (s - 1)), [0, 0, -1]]; const t = q * (3 - s); return [sph(t, w), [Math.cos(t) * Math.cos(w), Math.cos(t) * Math.sin(w), -Math.sin(t)]]; };

export default {
  21.1: {
    title: 'Shoes come off before socks', ...PIX,
    beats: [
      { say: 'Two moves of a triangle, one after the other: first $b$, a flip, then $a$, a turn. We write $ab$, with the first move on the right.' },
      { say: 'How do we get back? Undo the last move first: $a^{-1}$ turns the triangle back.' },
      { say: 'Then undo the flip with $b^{-1}$. Every corner is home again.' },
      { say: 'In the written product, $a^{-1}$ stands next to $a$, and together they do nothing. Then $b^{-1}$ stands next to $b$. All of it cancels.' },
      { say: 'Now undo in the other order. The neighbours are $b^{-1}$ and $a$. They don’t cancel, and the corners don’t get home.' },
      { say: 'So $(ab)^{-1} = b^{-1}a^{-1}$, like shoes and socks. Step through both orders yourself.' },
    ],
    controls: [{ id: 'p', label: 'moves done', min: 0, max: 4, step: 1, value: 4 }, { id: 'k', label: 'undo first', min: 0, max: 1, step: 1, value: 0, format: (k) => (k ? 'the flip' : 'the turn') }],
    draw(g, at, v) {
      const end = at(5) > 0, poor = end ? v.k === 1 : at(4) > 0, M = poor ? POOR : GOOD, p = end ? (at(5) < 1 ? 4 * at(5) * (v.p / 4 || 0.25) : v.p) : poor ? 2 + 2 * at(4) : 2 * at(0) + at(1) + at(2), Q = corners(M.map((m) => m[1]), p), C = [200, 196], R = 62, P = (q) => [C[0] + R * q[0], C[1] - R * q[1]], gone = at(3) * (poor || end ? 0 : 1);
      const home = corners([], 0); g.poly(home.map(P), { c: 'soft', w: 1.5, fill: 0.04, o: 0.6 }); g.poly(Q.map(P), { c: 'blue', w: 2.5, fill: 0.16 }); home.forEach((q, i) => g.text('123'[i], [C[0] + 88 * q[0], C[1] - 88 * q[1]], { size: 13, c: 'soft' })); Q.forEach((q, i) => { const s = P(mix(q, [0, 0], 0.02)); g.dot(s, { c: ['yellow', 'green', 'pink'][i], r: 9 }); g.text('123'[i], s, { size: 12, c: 'back' }); });
      M.forEach(([s], i) => { const o = clamp(p - i, 0, 1), near = i === 1 || i === 2, X = 200 + (1.5 - i) * 58, c = i < 2 ? 'blue' : 'yellow', fade = near ? during(gone, 0, 0.5) : during(gone, 0.5, 1); box(g, s, [X, 56], { w: 48, t: 34, size: 18, tex: true, c, o: Math.max(end && p <= i ? 0.25 : 0, o * (1 - 0.8 * fade)) }); });
      const ok = Q.every((q, i) => Math.hypot(q[0] - home[i][0], q[1] - home[i][1]) < 0.05); if (p > 3.95) g.text(ok ? 'all home' : 'not home', [330, 196], { size: 15, c: ok ? 'green' : 'red' }); g.text('last move', [92, 22], { size: 12, c: 'soft', o: at(1) }); g.text('first move', [300, 22], { size: 12, c: 'soft' });
    },
  },
  22.1: {
    title: 'Pull the target back', ...PIX,
    beats: [
      { say: 'A map $f$ takes numbers on the lower line to numbers on the upright line. Choose an open target $V$ on the upright line.' },
      { say: 'Which inputs land in $V$? Follow the band across to the graph and down. They form the set $f^{-1}(V)$.' },
      { say: 'This graph has no jumps, and $f^{-1}(V)$ is open: each point in it can move a little both ways and still land in $V$.' },
      { say: 'Now a map with a jump. The point at the jump belongs to the upper part.' },
      { say: 'Put $V$ round the value at the jump. The jump point itself lands in $V$, but nothing just left of it does. So it has no room.' },
      { say: 'That is the definition: $f$ is continuous if every open set pulls back to an open set. Move $V$. Where does it notice the jump, and where not?' },
    ],
    controls: [{ id: 'c', label: 'middle of $V$', min: -1.2, max: 1.8, step: 0.05, value: 0.9, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const jump = at(3), end = at(5) > 0, c = end ? tour(at(5), v.c, -0.8) : at(4) > 0 ? mix(0.35, 0.9, at(4)) : 0.35, h = 0.35, f = (x) => (jump > 0 ? (x < 0 ? 0.35 * x : 0.35 * x + 0.9 * jump) : 0.7 * Math.sin(1.5 * x) + 0.25 * x), X = (x) => 216 + 52 * x, Y = (y) => 150 - 62 * y, base = 262, wall = 40, L = -3, H = 3;
      g.line([[X(L) - 6, base], [X(H) + 6, base]], { c: 'soft', w: 1.5 }); g.line([[wall, Y(-1.75)], [wall, Y(2.15)]], { c: 'soft', w: 1.5 });
      const pts = range(0, 600).map((i) => L + (6 * i) / 600), on = at(0), draw = (a, b) => g.line(pts.filter((x) => x >= a && x <= b).map((x) => [X(x), Y(f(x))]), { c: 'blue', w: 3 }); if (jump) { draw(L, -0.001); draw(0, H); const e = Math.min(1, jump * 2); g.dot([X(0), Y(0)], { c: 'back', r: 5, o: e }); g.dot([X(0), Y(0)], { c: 'blue', r: 5, ring: true, o: e }); g.dot([X(0), Y(f(0))], { c: 'blue', r: 5.5, o: e }); } else draw(L, H);
      g.line([[wall, Y(c - h)], [wall, Y(c + h)]], { c: 'yellow', w: 6, o: on }); [c - h, c + h].forEach((y) => g.dot([wall, Y(y)], { c: 'yellow', r: 5, ring: true, o: on })); g.tex('V', [wall - 20, Y(c)], { size: 16, c: 'yellow', o: on }); const s = at(1), reach = 340 * during(s, 0, 0.5); if (reach) g.rect(wall, Y(c + h), reach, 62 * 2 * h, { c: 'yellow', w: 0, fill: 0.13 });
      const hit = (x) => Math.abs(f(x) - c) < h, runs = []; pts.forEach((x, i) => { if (!hit(x)) return; if (i && hit(pts[i - 1]) && runs.length) runs.at(-1)[1] = x; else runs.push([x, x]); }); const d = during(s, 0.5, 1); runs.forEach(([a, b]) => { g.rect(X(a), base - (base - Y(f((a + b) / 2))) * d, X(b) - X(a), (base - Y(f((a + b) / 2))) * d, { c: 'green', w: 0, fill: 0.1 }); g.line([[X(a), base], [X(b), base]], { c: 'green', w: 7, o: d }); });
      const atJump = jump > 0.9 && hit(0) && !hit(-0.01); if (d && jump > 0.9 && hit(0)) g.dot([X(0), base], { c: atJump ? 'red' : 'green', r: 6 }); const m = show(at, 2, 3); if (m && runs[0]) { const r = runs.at(-1), q = mix(r[0], r[1], 0.5 + 0.35 * Math.sin(2 * Math.PI * at(2))); g.dot([X(q), base], { c: 'ink', r: 6, o: m }); g.line([[X(q), base], [X(q), Y(f(q))], [wall, Y(f(q))]], { c: 'ink', w: 1.2, dash: true, o: m }); }
      g.text(!d ? '' : atJump ? 'the red point has no room' : runs.length ? 'every point has room' : 'nothing lands in it', [250, 284], { size: 13, c: atJump ? 'red' : 'green', o: d });
    },
  },
  22.2: {
    title: 'Seven bridges and one count', ...PIX,
    beats: [
      { say: 'The town of Königsberg: two banks and two islands, joined by seven bridges. Can you cross every bridge exactly once and come home?' },
      { say: 'Lengths and shapes don’t matter, only what is joined to what. So count the bridges at each place: 5, 3, 3, 3.' },
      { say: 'Every time you pass through a place you use two of its bridges, one to come and one to go. So a place with an odd number must be the start or the end.' },
      { say: 'Here four places are odd. A walk has only one start and one end. So there is no such walk, and no need to try them all.' },
      { say: 'Build one more bridge, between the banks. Now only the two islands are odd, and a walk from one to the other uses every bridge.' },
      { say: 'With one more bridge between the islands no place is odd, and the walk comes home. Follow it step by step.' },
    ],
    controls: [{ id: 'n', label: 'bridges', min: 7, max: 9, step: 1, value: 9 }, { id: 's', label: 'crossed', min: 0, max: 9, step: 1, value: 9 }],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? v.n : at(4) > 0 ? 8 : 7, T = TRAILS[n], s = end ? (at(5) < 1 ? 9 * at(5) : v.s) : n * during(at(4), 0.25, 1), deg = (k) => BRIDGES.slice(0, n).filter((b) => b[0] === k || b[1] === k).length;
      BRIDGES.slice(0, n).forEach((b, i) => { const o = i < 7 ? turn(at(0), i, 7) : i === 7 ? (end ? 1 : during(at(4), 0, 0.25)) : 1; g.line(arc(b), { c: 'soft', w: 4, o, upto: o }); });
      if (T && s > 0) T.slice(0, Math.ceil(s)).forEach(([i, fwd], j) => { const A = arc(BRIDGES[i]), P = fwd ? A : [...A].reverse(); g.line(P, { c: 'green', w: 4, upto: clamp(s - j, 0, 1) }); if (j === Math.ceil(s) - 1) { const t = clamp(s - j, 0, 1) * 20, k = Math.min(19, Math.floor(t)); g.dot(mix(P[k], P[k + 1], t - k), { c: 'ink', r: 6 }); } });
      const pass = show(at, 2, 3); if (pass) { const p = at(2); g.arrow([112, 104], [160, 62], { c: 'yellow', w: 3, upto: during(p, 0, 0.5), o: pass }); g.arrow([200, 62], [276, 112], { c: 'yellow', w: 3, upto: during(p, 0.5, 1), o: pass }); }
      Object.entries(LAND).forEach(([k, p], i) => { const d = deg(k), o = turn(at(1), i, 4), odd = d % 2; g.dot(p, { c: 'back', r: 19 }); g.dot(p, { c: o > 0.5 ? (odd ? 'red' : 'green') : 'blue', r: 19, ring: true }); g.text(o > 0.5 ? String(d) : { N: 'bank', S: 'bank', I: 'island', E: 'island' }[k], [p[0], p[1]], { size: o > 0.5 ? 16 : 11.5 }); });
      const odd = Object.keys(LAND).filter((k) => deg(k) % 2).length; g.text(`${odd} odd ${odd === 1 ? 'place' : 'places'}: ${odd === 0 ? 'a round trip' : odd === 2 ? 'a walk from one to the other' : 'no walk'}`, [200, 280], { size: 15, c: odd > 2 ? 'red' : 'green', o: at(3) });
    },
  },
  22.3: {
    title: 'What stretching can’t change', ...PIX,
    beats: [
      { say: 'Take an L made of thin wire that can bend and stretch. It becomes a C, and then a straight I. Lengths and corners are lost, but it stays one line.' },
      { say: 'Can it become a T? Look for something that bending keeps. Take one point out and count the pieces.' },
      { say: 'From a line you get one piece at the end, and two pieces anywhere else. Never three.' },
      { say: 'But the point where the arms of the T meet leaves three pieces. So no bending turns one into the other.' },
      { say: 'An O stays in one piece whichever point you take. So it isn’t a line either.' },
      { say: 'Move the point yourself. For each letter, which numbers of pieces can you get?' },
    ],
    controls: [{ id: 'k', label: 'letter', min: 0, max: 3, step: 1, value: 3, format: (i) => 'LTOX'[i] }, { id: 's', label: 'point', min: 0, max: 1, step: 0.01, value: 0.5, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const end = at(5) > 0, k = end ? v.k : at(4) > 0 ? 2 : at(3) > 0 ? 1 : 0, C = [200, 140], R = 84, S = (p) => [C[0] + R * p[0], C[1] + R * p[1]];
      const m = at(0), wire = (t) => { const L = t < 0.55 ? [-0.5, -1 + (2 * t) / 0.55] : [-0.5 + ((t - 0.55) / 0.45) * 1.1, 1], a = rad(50 + 260 * t), O = [0.9 * Math.cos(a), -0.9 * Math.sin(a)], I = [0, -1 + 2 * t]; return m < 0.5 ? mix(L, O, during(m, 0, 0.45)) : mix(O, I, during(m, 0.55, 1)); };
      const arms = [[wire], [(t) => [-0.95 + 1.9 * t, -0.8], (t) => [0, -0.8 + 1.8 * t]], [(t) => [0.9 * Math.sin(2 * Math.PI * t), -0.9 * Math.cos(2 * Math.PI * t)]], [(t) => [-0.8 + 1.6 * t, -0.9 + 1.8 * t], (t) => [0.8 - 1.6 * t, -0.9 + 1.8 * t]]][k], cut = at(1) > 0;
      const s = end ? tour(at(5), v.s, 0.1) : k === 2 ? 0.15 + 0.7 * at(4) : k === 1 ? mix(0.12, 0.5, at(3)) : at(2) > 0 ? mix(0.5, 1, at(2)) : 0.5, P = arms[0](s), mid = k === 1 || k === 3 ? Math.abs(s - 0.5) < 0.012 : false, tip = k !== 2 && (s < 0.005 || s > 0.995), pieces = k === 2 ? 1 : tip ? 1 : mid ? (k === 1 ? 3 : 4) : 2;
      const colour = (arm, t) => { if (!cut || k === 2) return 'blue'; if (k === 0) return t < s ? 'blue' : 'yellow'; if (mid) return arm === 0 ? (t < 0.5 ? 'blue' : 'yellow') : k === 1 ? 'green' : t < 0.5 ? 'green' : 'pink'; if (tip) return 'blue'; return arm === 0 && (s < 0.5 ? t < s : t > s) ? 'yellow' : 'blue'; };
      arms.forEach((f, a) => { for (let i = 0; i < 60; i++) { const t = (i + 0.5) / 60, c = colour(a, t); g.line([S(f(i / 60)), S(f((i + 1) / 60))], { c, w: 6 }); } });
      const names = show(at, 0, 1); if (names) [['L', (t) => (t < 0.6 ? [-0.5, -1 + (2 * t) / 0.6] : [-0.5 + ((t - 0.6) / 0.4) * 1.1, 1]), 0.02], ['C', (t) => { const a = rad(50 + 260 * t); return [0.9 * Math.cos(a), -0.9 * Math.sin(a)]; }, 0.42], ['I', (t) => [0, -1 + 2 * t], 0.9]].forEach(([s, f, when], i) => { const o = names * during(at(0), when, Math.min(1, when + 0.1)); g.line(range(0, 24).map((j) => { const p = f(j / 24); return [48 + 22 * p[0], 66 + 78 * i + 22 * p[1]]; }), { c: 'soft', w: 3.5, o }); g.text(s, [88, 66 + 78 * i], { size: 16, c: 'soft', o }); });
      if (cut) { const q = S(P), o = end || k || at(2) > 0 ? 1 : at(1); g.dot(q, { c: 'back', r: 11, o }); g.dot(q, { c: 'red', r: 11, ring: true, o }); g.text(`${pieces} ${pieces === 1 ? 'piece' : 'pieces'}`, [200, 272], { size: 17, c: pieces > 2 ? 'red' : 'ink', o }); }
    },
  },
  23.1: {
    title: 'An arrow that comes back turned', ...PIX,
    beats: [
      { say: 'Stand at the north pole with an arrow. It points along the road you’ll take, straight south.' },
      { say: 'Walk down to the equator. The road never bends left or right, so the arrow keeps pointing ahead.' },
      { say: 'Turn left yourself, but don’t turn the arrow. Walk along the equator. The arrow stays at a right angle to the road.' },
      { say: 'Turn left again and walk north. The arrow points straight back along the road, all the way.' },
      { say: 'Back at the pole, compare. The arrow has turned by 90°, though nobody turned it at any step. The surface did.' },
      { say: 'The turn is the curvature inside the loop. A whole globe has 720° of it, and this triangle is one eighth of a globe. Make the triangle narrower.' },
    ],
    controls: [{ id: 'w', label: 'angle at the pole', min: 10, max: 120, step: 1, value: 90, format: (x) => `${x}°` }],
    draw(g, at, v) {
      const end = at(5) > 0, W = rad(end ? tour(at(5), v.w, 40) : 90), s = end ? 3 : at(1) + at(2) + at(3), line = (f) => range(0, 40).map((i) => f(i / 40)), q = Math.PI / 2; g.circle([200, 146], 112, { c: 'soft', w: 1.5 }); onGlobe(g, line((t) => sph(q, 2 * Math.PI * t)), { c: 'grid', w: 1.2, o: 0.8 }); range(0, 11).forEach((i) => onGlobe(g, line((t) => sph(Math.PI * t, (i * Math.PI) / 6)), { c: 'grid', w: 1, o: 0.35 }));
      if (end) { const pts = [...line((t) => sph(q * t, 0)), ...line((t) => sph(q, W * t)), ...line((t) => sph(q * (1 - t), W))]; g.poly(pts.map((p) => globe(p)), { c: 'green', w: 0, fill: 0.22 }); }
      const road = range(0, 90).map((i) => (i * 3) / 90).filter((x) => x <= s); if (road.length > 1) g.line(road.map((x) => globe(walk(x, W)[0])), { c: 'yellow', w: 3 }); const ar = (x, c, o, w = 3) => { const [p, d] = walk(x, W), e = p.map((z, i) => z + 0.36 * d[i]); g.arrow(globe(p), globe(e), { c, w, o }); };
      range(1, 11).forEach((i) => { const x = i * 0.25; if (x < s - 0.05) ar(x, 'pink', 0.45, 2); }); ar(0, 'blue', at(0), 3.5); if (s > 0) ar(s, 'pink', 1, 3.5); else ar(0, 'pink', at(0) * (0.6 + 0.4 * at(0)), 3.5); g.dot(globe(walk(s, W)[0]), { c: 'ink', r: 5 });
      const o = at(4), deg = Math.round((W * 180) / Math.PI); g.text(`turned by ${deg}°`, [324, 26], { size: 15, c: 'pink', o }); g.text(`${deg}/720 of the globe inside`, [200, 284], { size: 14, c: 'green', o: at(5) }); g.text('first', [58, 26], { size: 13, c: 'blue', o }); g.text('at the end', [58, 44], { size: 13, c: 'pink', o });
    },
  },
  23.2: {
    title: 'A cone is flat except at its tip', ...PIX,
    beats: [
      { say: 'A sheet of paper with an arrow at one edge. Carry the arrow along a circle, always in the same direction. On flat paper nothing happens to it.' },
      { say: 'Cut a sector out of the sheet. The arrow goes from one cut edge to the other, still in the same direction.' },
      { say: 'Now join the two edges to make a cone. Bending paper changes no length and no angle on it. So the paper is as flat as before.' },
      { say: 'But compare the arrows across the seam, by turning one edge on to the other. The arrow has turned by exactly the angle that was cut out.' },
      { say: 'A loop that doesn’t go round the tip never meets the seam in a new direction: its arrow comes back unturned. So all the curvature sits in the tip.' },
      { say: 'Change the sector. A larger cut makes a sharper cone and a larger turn.' },
    ],
    controls: [{ id: 'w', label: 'cut out', min: 10, max: 170, step: 1, value: 70, format: (x) => `${x}°` }],
    draw(g, at, v) {
      const end = at(5) > 0, gap = end ? tour(at(5), v.w, 150) : 70 * at(1), fold = end ? 1 : at(3), C = [140, 146], R = 104, rr = 62, a0 = 0, a1 = 360 - gap, dir = 70, arrow = (p, d, o = {}) => g.arrow(p, polar(p, 30, d), { w: 3, ...o });
      g.poly([C, ...range(0, 60).map((i) => polar(C, R, a0 + ((a1 - a0) * i) / 60))], { c: 'soft', w: 1.5, fill: 0.08 }); if (gap > 1) { g.line([C, polar(C, R, a0)], { c: 'red', w: 3 }); g.line([C, polar(C, R, a1)], { c: 'red', w: 3 }); }
      const go = end ? 1 : at(1) > 0 ? at(1) : at(0), upto = a1 * go; g.line(range(0, 60).map((i) => polar(C, rr, (upto * i) / 60)), { c: 'yellow', w: 2.5 }); range(0, 5).forEach((i) => { const a = (a1 * i) / 6; if (a <= upto) arrow(polar(C, rr, a), dir, { c: 'pink', w: i ? 2 : 3, o: i ? 0.45 : 1 }); }); arrow(polar(C, rr, upto), dir, { c: 'pink' });
      const f = fold; if (f > 0) { const p = polar(C, rr, a1 + gap * f); arrow(p, dir + gap * f, { c: 'green', w: 3.5 }); g.circle(C, 30, { c: 'green', w: 2, from: -a1, to: -a1 - gap * f }); if (gap > 28 && (!end || at(5) === 1)) g.text(`${Math.round(gap)}°`, polar(C, 84, a1 + gap / 2), { size: 13, c: 'green', o: during(f, 0.6, 1) }); }
      // the cone, seen from the side: the slope length stays R, the rim is shorter
      const c = at(2), k = 1 - gap / 360, wide = 76 * k, tall = 76 * Math.sqrt(Math.max(0.02, 1 - k * k)) + 6, T = [322, 96]; if (c > 0) { const B = T[1] + tall * c + 4, W = mix(76, wide, c); g.line(range(0, 40).map((i) => [T[0] + W * Math.cos((i * Math.PI) / 20), B + W * 0.28 * Math.sin((i * Math.PI) / 20)]), { c: 'soft', w: 1.8, o: c }); g.line([[T[0] - W, B], T, [T[0] + W, B]], { c: 'soft', w: 1.8, o: c }); g.line([T, [T[0] + W * 0.3, B + W * 0.28 * 0.95]], { c: 'red', w: 2.5, o: c }); g.dot(T, { c: 'red', r: 4.5, o: c }); const m = 0.6; g.line(range(0, 40).map((i) => [T[0] + m * W * Math.cos((i * Math.PI) / 20), mix(T[1], B, m) + m * W * 0.28 * Math.sin((i * Math.PI) / 20)]), { c: 'yellow', w: 2, o: c }); }
      const l = show(at, 4, 5); if (l) { const q = polar(C, 66, 200); g.circle(q, 22, { c: 'blue', w: 2.5, to: 360 * at(4), o: l }); arrow(polar(q, 22, 360 * at(4)), dir, { c: 'blue', o: l }); }
      g.text(f > 0.9 ? `turned by ${Math.round(gap)}°` : 'the cone', [322, 284], { size: 14, c: f > 0.9 ? 'green' : 'soft', o: c });
    },
  },
  23.3: {
    title: 'Two charts for one circle', ...PIX,
    beats: [
      { say: 'We want numbers for the points of a circle. From the top point $N$ draw a line through $P$. Where it meets the level line is the number $u$.' },
      { say: 'As $P$ runs round, $u$ runs through all numbers. Only $N$ itself gets none. Close to $N$ the number runs off to infinity.' },
      { say: 'So one chart isn’t enough. Take a second one from the bottom point $S$. It gives $P$ the number $v$, and leaves out only $S$.' },
      { say: 'Most points now have two numbers. How are they related? Move $P$ and compare: when $u$ grows, $v$ shrinks.' },
      { say: 'Always $uv = 1$. So one chart turns into the other by $v = \\frac{1}{u}$, which is smooth wherever both are used.' },
      { say: 'That is an atlas: charts that cover everything, with smooth changes between them. Move $P$ past $N$ and past $S$.' },
    ],
    controls: [{ id: 'a', label: 'place of $P$', min: -88, max: 268, step: 1, value: 40, format: (x) => `${x}°` }],
    draw(g, at, v) {
      const end = at(5) > 0, a = end ? tour(at(5), v.a, 130) : at(3) > 0 ? mix(20, 40, at(3)) + 25 * Math.sin(2 * Math.PI * at(3)) : at(1) > 0 ? mix(-40, 380, at(1)) : -40, C = [200, 150], R = 68, N = [200, 82], S = [200, 218], P = polar(C, R, a), x = Math.cos(rad(a)), y = Math.sin(rad(a)), u = x / (1 - y), w = x / (1 + y), X = (t) => 200 + R * t, two = at(2);
      g.line([[8, 150], [392, 150]], { c: 'soft', w: 1.5 }); range(-2, 2).forEach((k) => { g.line([[X(k), 146], [X(k), 154]], { c: 'soft', w: 1.2 }); if (k) g.text(String(k).replace('-', '−'), [X(k) + 11 * Math.sign(k), 166], { size: 11.5, c: 'soft' }); }); g.circle(C, R, { c: 'blue', w: 2.5 });
      const ray = (A, t, c, o) => { if (Math.abs(t) > 40) return; const Q = [X(t), 150], far = Math.hypot(Q[0] - A[0], Q[1] - A[1]) > Math.hypot(P[0] - A[0], P[1] - A[1]) ? Q : P; g.line([A, far], { c, w: 2, o }); g.dot(Q, { c, r: 6, o }); }; ray(N, u, 'yellow', at(0)); if (two) ray(S, w, 'green', two);
      g.dot(N, { c: 'yellow', r: 5 }); g.tex('N', [216, 70], { size: 15, c: 'yellow' }); g.dot(S, { c: 'green', r: 5, o: two }); g.tex('S', [216, 232], { size: 15, c: 'green', o: two }); g.dot(P, { c: 'ink', r: 6 }); g.tex('P', polar(P, 17, a), { size: 15 });
      const val = (t) => (Math.abs(t) > 99 ? 'none' : fix(t)); g.text(`u = ${val(u)}`, [90, 24], { size: 16, c: 'yellow', o: at(0) }); g.text(`v = ${val(w)}`, [200, 24], { size: 16, c: 'green', o: two }); g.text(Math.abs(u) > 99 || Math.abs(w) > 99 ? 'one chart only' : 'uv = 1', [318, 24], { size: 16, c: 'pink', o: at(4) });
    },
  },
  23.4: {
    title: 'Two rulers that don’t fit together', ...PIX,
    beats: [
      { say: 'One line, two rulers. The lower ruler gives each point its number $x$. The upper one gives it $x^3$.' },
      { say: 'Both are fair charts: every point has its own number, and near points have near numbers. So what is wrong?' },
      { say: 'To change from the lower to the upper ruler, take the cube. Its graph is smooth, with a level tangent at $0$.' },
      { say: 'To change back, take the cube root. Its graph stands upright at $0$: there is no slope there.' },
      { say: 'So a function that is smooth on one ruler can fail to be smooth on the other. These two charts can’t belong to one smooth atlas.' },
      { say: 'Take $x^3 + cx$ for the upper ruler instead. Once $c$ is above $0$ the graph is never level, and both changes are smooth.' },
    ],
    controls: [{ id: 'c', label: '$c$', min: 0, max: 1, step: 0.05, value: 0.4, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const c = at(5) > 0 ? tour(at(5), v.c, 0) : 0, f = (x) => x ** 3 + c * x, X = (x) => 200 + 118 * x, top = 48, low = 92, T = range(-10, 10).map((i) => i / 8).filter((x) => Math.abs(x) <= 1.25); g.line([[40, top], [360, top]], { c: 'yellow', w: 2 }); g.line([[40, low], [360, low]], { c: 'blue', w: 2 });
      T.forEach((x, i) => { const o = turn(at(0), i, T.length), y = f(x); if (Math.abs(X(y) - 200) < 158) { g.line([[X(x), low], [X(y), top]], { c: 'soft', w: 1.2, o: o * 0.8 }); g.dot([X(y), top], { c: 'yellow', r: 3, o }); } g.dot([X(x), low], { c: 'blue', r: 3, o }); });
      const q = show(at, 1, 2); if (q) { const x = mix(-1, 1, at(1)); g.dot([X(x), low], { c: 'ink', r: 6, o: q }); g.dot([X(f(x)), top], { c: 'ink', r: 6, o: q }); } g.tex('x', [24, low], { size: 15, c: 'blue' }); g.tex(at(5) > 0 ? 'x^3 + cx' : 'x^3', [40, top - 22], { size: 15, c: 'yellow' });
      const plot = (cx, inv, o, col) => { const P = (a, b) => [cx + 50 * a, 200 - 50 * b]; g.line([P(-1.4, 0), P(1.4, 0)], { c: 'soft', w: 1, o }); g.line([P(0, -1.4), P(0, 1.4)], { c: 'soft', w: 1, o }); const pts = range(-60, 60).map((i) => i / 48).map((x) => (inv ? [f(x), x] : [x, f(x)])).filter(([a, b]) => Math.abs(a) < 1.4 && Math.abs(b) < 1.4); g.line(pts.map((p) => P(...p)), { c: col, w: 3, upto: o }); const s = c, d = inv ? [s, 1] : [1, s], n = Math.hypot(...d); g.line([P((-0.5 * d[0]) / n, (-0.5 * d[1]) / n), P((0.5 * d[0]) / n, (0.5 * d[1]) / n)], { c: 'red', w: 3, o: during(o, 0.7, 1) }); };
      plot(110, false, at(2), 'yellow'); plot(290, true, at(3), 'blue'); g.text(`slope at 0: ${fix(c, 2)}`, [110, 284], { size: 13, c: 'yellow', o: at(2) }); g.text(c < 0.02 ? 'slope at 0: none' : `slope at 0: ${fix(1 / c, 2)}`, [290, 284], { size: 13, c: c < 0.02 ? 'red' : 'blue', o: at(3) }); g.text('fit: no', [200, 150], { size: 14, c: 'red', o: show(at, 4, 5) }); g.text(c < 0.02 ? 'fit: no' : 'fit: yes', [200, 150], { size: 14, c: c < 0.02 ? 'red' : 'green', o: at(5) });
    },
  },
  24.1: {
    title: 'Two common points that never go missing', ...PIX,
    beats: [
      { say: 'The circle $x^2 + y^2 = 1$ and the level line $y = c$. Degrees 2 and 1, so we expect $2 \\times 1 = 2$ common points. Here they are.' },
      { say: 'Put $y = c$ into the circle: $x^2 = 1 - c^2$. On the right are the two solutions $x$, on the number line.' },
      { say: 'Raise the line. The two points come together, and at $c = 1$ they meet. The line touches, and the solution $x = 0$ counts twice.' },
      { say: 'Raise it further. In the real plane nothing is left. But $x^2$ is now below $0$, and that has two solutions as well: $\\pm i\\sqrt{c^2 - 1}$.' },
      { say: 'So they left the real line sideways and are still two. Counted with complex numbers and with multiplicity, there are always two.' },
      { say: 'This is Bézout’s theorem in a small case. Move the line through the touching point and watch the pair turn a corner.' },
    ],
    controls: [{ id: 'c', label: '$c$', min: 0, max: 1.6, step: 0.01, value: 1.2, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const end = at(5) > 0, c = end ? tour(at(5), v.c, 0.5) : at(4) > 0 ? 1.35 - 0.3 * Math.sin(Math.PI * at(4)) : at(3) > 0 ? mix(1, 1.35, at(3)) : mix(0.4, 1, at(2)), C = [100, 160], D = [300, 160], R = 62, d = 1 - c * c, s = Math.sqrt(Math.abs(d)), go = at(0);
      g.circle(C, R, { c: 'blue', w: 2.5 }); g.line([[10, C[1] - R * c], [190, C[1] - R * c]], { c: 'yellow', w: 2.5, upto: go }); if (d > -0.002) [-s, s].forEach((x) => g.dot([C[0] + R * x, C[1] - R * c], { c: d < 0.002 ? 'red' : 'green', r: 6, o: during(go, 0.6, 1) }));
      const p = at(1); g.line([[208, 160], [392, 160]], { c: 'soft', w: 1.5, o: p }); const im = at(3); g.line([[300, 62], [300, 258]], { c: 'soft', w: 1.5, o: im, dash: true }); g.text('i', [312, D[1] - R], { size: 13, c: 'soft', o: im }); g.text('−i', [314, D[1] + R], { size: 13, c: 'soft', o: im }); [-1, 1].forEach((k) => { g.line([[D[0] + k * R, 156], [D[0] + k * R, 164]], { c: 'soft', w: 1.5, o: p }); g.text(k < 0 ? '−1' : '1', [D[0] + k * R, 176], { size: 12, c: 'soft', o: p }); });
      [-s, s].forEach((x) => g.dot(d >= 0 ? [D[0] + R * x, D[1]] : [D[0], D[1] - R * x], { c: Math.abs(d) < 0.002 ? 'red' : d > 0 ? 'green' : 'pink', r: 7, o: p })); g.text('the plane', [100, 24], { size: 13, c: 'soft' }); g.text('the solutions x', [300, 24], { size: 13, c: 'soft', o: p });
      g.text(Math.abs(d) < 0.002 ? 'one point, counted twice' : d > 0 ? `x = ±${fix(s)}` : `x = ±${fix(s)} i`, [300, 284], { size: 15, c: Math.abs(d) < 0.002 ? 'red' : d > 0 ? 'green' : 'pink', o: p }); g.text(`c = ${fix(c)}`, [100, 284], { size: 15, c: 'yellow' });
    },
  },
  24.2: {
    title: 'Look closely at one point of a curve', ...PIX,
    beats: [
      { say: 'The curve $y^2 = x^3 + x^2$ crosses itself at the origin. The usual tangent formula gives $0 = 0$ there. What does the curve look like close up?' },
      { say: 'Magnify. The numbers get small, and then $x^3$ is far smaller than $x^2$. Leave it out.' },
      { say: 'What is left is $y^2 = x^2$, two straight lines, $y = x$ and $y = -x$. They are the two tangents of the crossing.' },
      { say: 'Now $y^2 = x^3$. Close up, $x^3$ fades and $y^2 = 0$ is left: one line, counted twice. Both arms leave along it, and make a sharp tip.' },
      { say: 'And $y^2 = x^3 - x^2$. Close up, $y^2 = -x^2$ has the origin as its only real solution. It’s a point on its own.' },
      { say: 'So the terms of lowest degree tell you the shape. Set $a$ in $y^2 = x^3 + ax^2$ and magnify.' },
    ],
    controls: [{ id: 'a', label: '$a$', min: -1, max: 1, step: 0.1, value: 0.5, format: (x) => fix(x, 1) }, { id: 'z', label: 'magnify', min: 1, max: 20, step: 1, value: 1, format: (x) => `${x} times` }],
    draw(g, at, v) {
      const end = at(5) > 0, a = end ? v.a : at(4) > 0 ? -1 : at(3) > 0 ? 0 : 1, zoom = (t) => 20 ** t, z = end ? tour(at(5), v.z, 20) : at(4) > 0 ? zoom(during(at(4), 0.2, 1)) : at(3) > 0 ? zoom(during(at(3), 0.25, 1)) : at(0) >= 1 ? zoom(at(1)) : 1, half = 1.5 / z, C = [200, 142], k = 118 / half, P = (x, y) => [C[0] + k * x, C[1] - k * y], pts = range(0, 400).map((i) => -half * 1.5 + (3 * half * i) / 400);
      g.line([[42, 142], [358, 142]], { c: 'soft', w: 1.2 }); g.line([[200, 24], [200, 260]], { c: 'soft', w: 1.2 });
      if (at(2) > 0 && a > 0.001) { const s = Math.sqrt(a), o = end ? 0.7 : show(at, 2, 3), m = Math.min(1, 1 / s); [1, -1].forEach((e) => g.line([[200 - 116 * m, 142 + e * 116 * m * s], [200 + 116 * m, 142 - e * 116 * m * s]], { c: 'yellow', w: 6, o: o * 0.45 })); }
      if (at(3) > 0 && Math.abs(a) < 0.001) g.line([[84, 142], [316, 142]], { c: 'yellow', w: 6, o: 0.45 });
      [1, -1].forEach((e) => { let run = []; const flush = () => { if (run.length > 1) g.line(run, { c: 'blue', w: 3, upto: at(1) > 0 ? undefined : at(0) }); run = []; }; const F = (x) => x ** 3 + a * x * x, lo = -a; for (const x of pts.concat(lo, 0).sort((p, q) => p - q)) { const y2 = F(x); if (y2 < -1e-12 || (a < 0 && Math.abs(x) < 1e-9)) { flush(); continue; } const q = P(x, e * Math.sqrt(Math.max(0, y2))); if (q[1] < 24 || q[1] > 260 || q[0] < 42 || q[0] > 358) { flush(); continue; } run.push(q); } flush(); }); g.dot([200, 142], { c: a < -0.001 ? 'red' : 'ink', r: 5 });
      g.tex(a > 0.999 ? 'y^2 = x^3 + x^2' : a < -0.999 ? 'y^2 = x^3 - x^2' : Math.abs(a) < 0.001 ? 'y^2 = x^3' : `y^2 = x^3 ${a > 0 ? '+' : '-'} ${Math.abs(a).toFixed(1)}x^2`, [100, 282], { size: 15, c: 'blue' }); g.text(`${z < 9.95 ? z.toFixed(1) : Math.round(z)} times`, [200, 282], { size: 14, c: 'soft' }); g.text(a > 0.001 ? 'crossing' : a < -0.001 ? 'lone point' : 'sharp tip', [310, 282], { size: 15, c: 'yellow', o: at(2) });
    },
  },
  24.3: {
    title: 'More equations, fewer points', ...PIX,
    beats: [
      { say: 'All points with $f = 0$, where $f = x^2 + y^2 - 4$. We call this set $V(f)$. It’s a circle.' },
      { say: 'Add a second demand, $g = 0$ with $g = y - x$. Only the points on both survive: $V(f, g)$ has two points. More equations, fewer points.' },
      { say: 'Now go the other way: which polynomials are $0$ at both points? Certainly $f + tg$ for any number $t$, since $0 + t \\cdot 0 = 0$.' },
      { say: 'And $hf + kg$ for any polynomials $h$ and $k$. This collection is called an ideal: adding, and multiplying by anything, never leads out of it.' },
      { say: 'Something is lost on the way back. $V$ of $x - 1$ and $V$ of $(x - 1)^2$ are the same single point. The points don’t show how often a factor occurs.' },
      { say: 'Change $t$. The curve $f + tg = 0$ moves, but which points never do?' },
    ],
    controls: [{ id: 't', label: '$t$', min: -4, max: 4, step: 0.1, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const C = [200, 142], k = 42, P = (x, y) => [C[0] + k * x, C[1] - k * y], end = at(5) > 0, t = end ? tour(at(5), v.t, -3) : 3 * Math.sin(1.5 * Math.PI * at(2)), last = show(at, 4, 5), o4 = 1 - last, s = Math.SQRT2;
      g.line([[30, 142], [370, 142]], { c: 'soft', w: 1.2, o: o4 }); g.line([[200, 14], [200, 270]], { c: 'soft', w: 1.2, o: o4 }); g.circle(C, 2 * k, { c: 'blue', w: 3, to: 360 * at(0), o: o4 * (at(2) > 0 ? 0.6 : 1) }); g.line([P(-2.6, -2.6), P(2.6, 2.6)], { c: 'yellow', w: 3, upto: at(1), o: at(1) * o4 * (at(2) > 0 ? 0.6 : 1) });
      if (at(2) > 0) { const cx = t / 2, cy = -t / 2, r = Math.sqrt(4 + (t * t) / 2), pts = range(0, 120).map((i) => P(cx + r * Math.cos((i * Math.PI) / 60), cy + r * Math.sin((i * Math.PI) / 60))); let run = []; const fl = () => { if (run.length > 1) g.line(run, { c: 'pink', w: 3, o: o4 * at(2) }); run = []; }; pts.forEach((q) => (q[1] > 10 && q[1] < 268 && q[0] > 10 && q[0] < 390 ? run.push(q) : fl())); fl(); }
      [1, -1].forEach((e, i) => g.dot(P(e * s, e * s), { c: 'green', r: 7, o: during(at(1), 0.5 + 0.2 * i, 0.8 + 0.2 * i) * o4 })); const m = show(at, 3, 4); if (m) range(0, 2).forEach((i) => { const o = turn(at(3), i, 3) * m, p = [66, 60 + 36 * i]; plate(g, p, 112, 28, { o }); box(g, ['x\\cdot f', 'f + xy\\cdot g', '(y^2 + 1)\\cdot g'][i], p, { w: 112, t: 28, size: 15, c: 'pink', textc: 'pink', o, tex: true }); });
      if (last) { const Q = (x, y) => [130 + 90 * x, 190 - 70 * y]; g.line([Q(-1, 0), Q(2.6, 0)], { c: 'soft', w: 1.5, o: last }); g.line(range(0, 40).map((i) => -0.7 + (i * 3) / 40).map((x) => Q(x, x - 1)), { c: 'blue', w: 3, upto: during(at(4), 0, 0.5), o: last }); g.line(range(0, 40).map((i) => -0.5 + (i * 3) / 40).map((x) => Q(x, (x - 1) ** 2)), { c: 'yellow', w: 3, upto: during(at(4), 0.3, 0.9), o: last }); g.dot(Q(1, 0), { c: 'green', r: 7, o: last }); g.tex('x - 1', [60, 250], { size: 15, c: 'blue', o: last }); g.tex('(x - 1)^2', [62, 60], { size: 15, c: 'yellow', o: last }); g.text('1', [220, 208], { size: 13, c: 'soft', o: last }); }
      g.text(at(1) > 0.5 ? (at(2) > 0 ? `t = ${fix(t, 1)}` : 'two points') : 'V(f)', [200, 286], { size: 15, c: at(2) > 0 ? 'pink' : 'ink', o: o4 * (m ? 0 : 1) });
    },
  },
  24.4: {
    title: 'Where parallel lines meet', ...PIX,
    beats: [
      { say: 'Two straight tracks on a plain, seen from above on the left. On the right, what somebody standing between them sees.' },
      { say: 'Tilt one track a little towards the other. Then they meet, at a point some way off.' },
      { say: 'Turn it back slowly. The meeting point runs away: twice as far, ten times as far.' },
      { say: 'When the tracks are parallel, the plain has no meeting point left. But in the right-hand picture nothing special happens: it has reached the horizon.' },
      { say: 'So add one point for each direction, a horizon to the plane. Then any two lines meet in one point, and Bézout’s count $1 \\times 1 = 1$ has no exceptions.' },
      { say: 'Tilt the track the other way, too. Where does the meeting point come back from?' },
    ],
    controls: [{ id: 'm', label: 'tilt', min: -0.4, max: 0.4, step: 0.01, value: 0, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const end = at(5) > 0, m = end ? tour(at(5), v.m, -0.3) : at(2) > 0 ? mix(0.4, 0, Math.min(1, at(2) * 0.8 + at(3) * 0.2)) : 0.4 * at(1), y = m > 0.0005 || m < -0.0005 ? 2 / m : Infinity, top = 30, bot = 262, A = [100, bot], s = 28, L = (x, d) => [A[0] + s * x, A[1] - s * d];
      const rect = (x) => g.rect(x, top, 180, bot - top, { c: 'soft', w: 1.2, fill: 0.03 }); rect(10); rect(210); const far = (bot - top) / s; const lean = at(5) > 0 ? 0 : 0.45 * Math.sin(2 * Math.PI * at(4)), xb = (d) => -1 + lean * d, bl = lean ? Math.min(far, (lean > 0 ? 4.1 : 2.1) / Math.abs(lean)) : far; g.line([L(-1, 0), L(xb(bl), bl)], { c: 'blue', w: 3 }); const xAt = (d) => 1 - m * d + lean * d, lim = lean ? Math.min(far, (lean > 0 ? 2.1 : 4.1) / Math.abs(lean)) : m > 0.001 ? Math.min(far, 4.1 / m) : m < -0.001 ? Math.min(far, 2.1 / -m) : far; g.line([L(1, 0), L(xAt(lim), lim)], { c: 'yellow', w: 3 }); if (y > 0 && y < far) g.dot(L(-1, y), { c: 'green', r: 6 });
      // the view from height 1, one step behind the start: the point (x, d) appears at x / (d + 1), below the horizon by 1 / (d + 1)
      const hz = 92, V = (x, d) => [300 + (150 * x) / (d + 1), hz + 170 / (d + 1)], line = (f, dir = 1) => range(0, 80).map((i) => { const u = 1 - i / 80; const d = u > 0 ? 1 / u - 1 : 1e6; return V(f(d * dir), d * dir); }).filter((p) => p[0] > 211 && p[0] < 389 && p[1] <= bot); g.line([[210, hz], [390, hz]], { c: 'pink', w: 2, o: 0.4 + 0.6 * at(3) }); g.line(line(xb), { c: 'blue', w: 3 }); g.line(line(xAt), { c: 'yellow', w: 3 });
      if (y === Infinity) g.dot([300 + 150 * lean, hz], { c: 'green', r: 6, o: at(3) }); else if (y > 0) g.dot(V(-1, y), { c: 'green', r: 6 }); g.text('from above', [100, 16], { size: 13, c: 'soft' }); g.text('standing on it', [300, 16], { size: 13, c: 'soft' }); g.text('horizon', [360, hz - 12], { size: 12, c: 'pink', o: at(3) });
      g.text(y === Infinity ? (at(1) > 0 ? 'they meet on the horizon' : 'parallel') : y > 0 ? `they meet ${y < 100 ? fix(y, 1) : Math.round(y)} ahead` : `they meet ${fix(-y, 1)} behind`, [200, 284], { size: 15, c: 'green', o: at(1) > 0 ? 1 : at(0) });
    },
  },
};
