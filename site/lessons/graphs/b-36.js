// Chapter 36: PageRank and Markov chains.
import { axes, bar, box, comma, curve, dp, during, frame, lesson, link, mid, mix, net, now, say, slide, step, sum, upto, wire, words } from './b-lib.js';

/** One step of the surfers. N: links out of each page, v: where jumps go. */
const surf = (N, x, a, v) => { const y = v.map((p) => p * (1 - a) * sum(x)); N.forEach((L, u) => (L.length ? L.forEach((w) => { y[w] += (a * x[u]) / L.length; }) : v.forEach((p, w) => { y[w] += a * x[u] * p; }))); return y; };
/** Links only: what stands on a page without links is lost. */
const drift = (N, x) => { const y = x.map(() => 0); N.forEach((L, u) => L.forEach((w) => { y[w] += x[u] / L.length; })); return y; };
const run = (f, x, k) => { const out = [x]; upto(k).forEach(() => out.push(f(out.at(-1)))); return out; };
const blend = (H, s) => { const i = Math.min(H.length - 1, Math.floor(s)), j = Math.min(H.length - 1, i + 1), f = s - i, e = Math.min(1, Math.max(0, (f - 0.3) / 0.5)); return H[i].map((x, k) => mix(x, H[j][k], e)); };
/** Arrows; a pair of opposite arrows lies side by side. */
const arrows = (g, P, E, { r = 24, look = () => ({}) } = {}) => E.forEach(([a, b], i) => { const p = P[a], q = P[b], both = E.some((e) => e[0] === b && e[1] === a), d = Math.hypot(q[0] - p[0], q[1] - p[1]), h = both ? 6 : 0, s = [(-(q[1] - p[1]) * h) / d, ((q[0] - p[0]) * h) / d]; link(g, [p[0] + s[0], p[1] + s[1]], [q[0] + s[0], q[1] + s[1]], { r: r + 2, c: 'soft', w: 2, ...look([a, b], i) }); });
const pct = (x) => `${Math.round(100 * x)}%`;
/** A page as a glass: a ring with a disc in it whose area is the score. */
const glass = (g, p, x, { r = 23, c = 'blue', name = '', o = 1, top = 0.5, off = [0, 36], num = true } = {}) => { g.circle(p, r, { c: 'soft', w: 1.5, o }); if (x > 0.0005) g.dot(p, { r: Math.min(r - 1.5, (r - 1.5) * Math.sqrt(x / top)), c, o }); if (name) mid(g, num ? `${name} ${pct(x)}` : name, p[0] + off[0], p[1] + off[1], { size: 13, o }); };

// ---------- 36.1 Two ways to get lost
const AP = [[60, 60], [60, 195], [165, 125], [270, 50], [255, 195], [350, 195]], AN = [[2], [0], [1, 3, 4], [], [5], [4]], AE = AN.flatMap((L, u) => L.map((w) => [u, w])), six = Array(6).fill(1 / 6), LOST = run((x) => drift(AN, x), six, 40), FOUND = run((x) => surf(AN, x, 0.85, six), six, 40);
const lost = lesson('Two ways to get lost', [
  'Six pages, and surfers spread evenly over them. At every step each surfer follows a random link of the page. The discs show where they are.',
  'Page D has no link. Whoever gets there has nowhere to go and is lost. The total falls.',
  'P and Q link only to each other. Whoever gets in never gets out.',
  'In the end A, B and C are empty. As a ranking that’s useless: all pages lead to the trap or to the dead end.',
  'The cure: with chance 15% a surfer ignores the links and jumps to any page. From D it always jumps. Now nothing is lost, and nobody is caught.',
  'The scores settle, and every page has one. The trap still scores highest, but it no longer swallows everything.',
  'Choose the chance to follow a link. Near 1 the trap wins, near 0 all pages are alike.',
], [slide('a', 'follow a link', 0, 0.99, 0.85, 0.01, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 7), t = at(k), H = k === 6 ? run((x) => surf(AN, x, v.a, six), six, 60) : k > 3 ? FOUND : LOST, s = [2 * t, 2 + 4 * t, 6 + 14 * t, 20 + 20 * t, 3 * t, 3 + 20 * t, 60 * t][k], x = blend(H, s), f = s % 1;
  arrows(g, AP, AE, { look: ([a, b]) => ({ c: k === 1 && b === 3 ? 'red' : k === 2 && a > 3 ? 'red' : 'soft' }) });
  AP.forEach((p, i) => glass(g, p, x[i], { name: 'ABCDPQ'[i], c: i > 3 ? 'pink' : i === 3 ? 'red' : 'blue', off: [0, i ? 36 : -34] }));
  if (k === 4) upto(6).forEach((i) => { const q = AP[(i * 5 + 3) % 6], p = AP[i]; if (f > 0.1 && f < 0.75) g.dot([mix(p[0], q[0], f / 0.75), mix(p[1], q[1], f / 0.75)], { r: 4, c: 'yellow' }); });
  say(g, k === 0 ? 'a larger disc: more surfers' : k < 4 ? `still surfing: ${pct(sum(x))}` : k < 6 ? '15% jump, 85% follow a link' : `trap: ${pct(x[4] + x[5])}`);
});

// ---------- 36.2 The difference melts
const BP = [[50, 70], [150, 40], [150, 160], [250, 100]], BN = [[1, 2], [0, 3], [3], [1, 2]], four = Array(4).fill(0.25), away = (i) => upto(4).map((j) => +(i === j)), X1 = run((x) => surf(BN, x, 0.85, four), away(0), 40), X2 = run((x) => surf(BN, x, 0.85, four), away(1), 40), gap = upto(41).map((i) => sum(X1[i].map((x, j) => Math.abs(x - X2[i][j]))));
const small = (g, x, X, Y, c, name) => { mid(g, name, X + 38, Y + 14, { size: 12, c }); x.forEach((y, i) => { g.rect(X + i * 20, Y - 90 * y, 16, Math.max(0.5, 90 * y), { c, fill: 0.8, w: 1 }); }); };
const melt = lesson('Why the start is forgotten', [
  'Two crowds surf on the same four pages. The green one starts on A, the pink one on B. Do they ever agree?',
  'After each step we compare the crowds page by page and add up the differences. At the start that is 2, the most there can be.',
  'Pair the surfers up, a green one with a pink one. Let both jump at the same moment and to the same page. From then on they are together.',
  'At each step 15% of the pairs jump. So after k steps only 0.85^k of the pairs may still be apart.',
  'So the difference is at most 2 × 0.85^k. After 50 steps that’s below 0.001. The number of pages doesn’t appear anywhere.',
  'On this small web the bound is reached. Links lead from {A, D} to {B, C} and back, so without jumps the two crowds would swap sides forever.',
  'Choose the chance to follow a link. Close to 1 it takes many more steps.',
], [slide('a', 'follow a link', 0.3, 0.98, 0.85, 0.01, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 7), t = at(k), a = k === 6 ? v.a : 0.85;
  if (k === 3 || k === 4 || k === 6) { const F = frame(0, 50, 0, 2.1, [44, 380, 36, 235]), end = k === 6 ? 50 * Math.min(1, 1.5 * t) : 50 * t; axes(g, F, 'steps', 'difference'); curve(g, { ...F, x1: 50 }, (x) => (x <= end + 0.5 ? 2 * a ** x : 99), { c: 'yellow' }); const x = Math.min(50, Math.round(end)); g.dot([F.X(x), F.Y(2 * a ** x)], { r: 6, c: 'pink' }); if (k === 4) { g.line([[F.X(50), F.Y(0) - 4], [F.X(50), F.Y(0.5)]], { c: 'soft', w: 1.5, dash: true, o: t }); mid(g, '0.0006', F.X(50) - 22, F.Y(0.5) - 12, { c: 'green', o: during(t, 0.7, 1) }); } say(g, k === 6 ? `below 0.001 after ${Math.ceil(Math.log(2000) / -Math.log(a))} steps` : `at most 2 × 0.85^${x} = ${(2 * a ** x).toFixed(4)}`); return; }
  const s = k === 0 ? 3 * t : k === 1 ? 8 * t : k === 5 ? 10 * t : 0, x = blend(X1, s), y = blend(X2, s);
  if (k === 2) { const pairs = [[0, 1], [3, 2], [2, 0]], to = 3; arrows(g, BP.map(([p, q]) => [p + 45, q + 20]), BN.flatMap((L, u) => L.map((w) => [u, w])), { r: 20 }); const P = BP.map(([p, q]) => [p + 45, q + 20]); P.forEach((p, i) => { g.circle(p, 20, { c: 'soft', w: 1.5 }); mid(g, 'ABCD'[i], p[0], p[1] - 31, { size: 13 }); }); pairs.forEach(([p, q], i) => { const u = i === 0 ? during(t, 0.2, 0.65) : 0, m = (from, d) => [mix(P[from][0], P[to][0], u) + d, mix(P[from][1], P[to][1], u)]; g.dot(m(p, -6), { r: 5, c: 'green' }); g.dot(m(q, 6), { r: 5, c: 'pink' }); if (i === 0 && u < 1) g.line([m(p, -6), m(q, 6)], { c: 'yellow', w: 1.5, dash: true }); }); say(g, 'same jump, same page: together for good', { o: 0.3 + 0.7 * during(t, 0.6, 0.8) }); return; }
  arrows(g, BP, BN.flatMap((L, u) => L.map((w) => [u, w])), { r: 20, look: ([u]) => (k === 5 ? { c: u === 0 || u === 3 ? 'blue' : 'yellow' } : {}) });
  BP.forEach((p, i) => { const h = [-9, 9]; g.circle(p, 20, { c: k === 5 ? (i === 0 || i === 3 ? 'blue' : 'yellow') : 'soft', w: k === 5 ? 3 : 1.5 }); [[x, 'green'], [y, 'pink']].forEach(([z, c], j) => { const q = z[i]; if (q > 0.001) g.dot([p[0] + h[j], p[1]], { r: Math.min(9, 9 * Math.sqrt(q)), c }); }); mid(g, 'ABCD'[i], p[0], p[1] - 30, { size: 13 }); });
  small(g, x, 300, 110, 'green', 'A B C D'); small(g, y, 300, 235, 'pink', 'A B C D'); const d = sum(x.map((z, i) => Math.abs(z - y[i])));
  say(g, k === 0 ? `step ${Math.floor(s + 1e-6)}` : `difference ${dp(d, 2)}`, { x: 0 });
});

// ---------- 36.3 Scores from home
const HP = [[60, 70], [50, 170], [130, 215], [140, 110], [210, 50], [225, 165], [300, 100], [360, 45], [365, 160], [305, 215]], HE = [[0, 1], [0, 3], [1, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [6, 7], [6, 8], [7, 8], [8, 9]], HN = HP.map((_, i) => HE.filter((e) => e.includes(i)).map((e) => (e[0] === i ? e[1] : e[0]))), ten = (i) => HP.map((_, j) => +(i === j)), from = (i, a) => run((x) => surf(HN, x, a, ten(i)), ten(i), 300).at(-1), PP = from(0, 0.8), QQ = from(6, 0.8), LAYERS = run((x) => drift(HN, x), ten(0), 12);
const roads = (g, o = 1) => HE.forEach(([a, b]) => wire(g, HP[a], HP[b], { r: 17, c: 'soft', w: 2, o }));
const personal = lesson('Which pages matter to you?', [
  'Now every jump leads to the same page: home. So the surfer keeps coming back, and pages near home are seen more often.',
  'Cut its path at the jumps. Each piece is a walk that starts at home. Before each step it stops with chance 20%.',
  'So a walk has 0 steps with chance 0.2, one step with 0.16, two with 0.128, and so on. Long walks are rare.',
  'Where are the surfers after 0, 1, 2, ... steps? Take these pictures and add them up with those weights.',
  'The sum is the score as seen from home. It’s large nearby and falls off with distance.',
  'Seen from home, C scores 0.05. Seen from C, home scores 0.025. Divided by the degree of the page that is scored, both are the same: every walk can be read backwards.',
  'Choose the chance to go on. A small one stays at home, a large one sees more of the graph.',
], [slide('a', 'go on', 0.1, 0.97, 0.8, 0.01, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 2) { upto(9).forEach((i) => { const p = 0.2 * 0.8 ** i, X = 48 + i * 38, o = step(t, i, 9); g.rect(X - 13, 225 - 850 * p * o, 26, Math.max(0.5, 850 * p * o), { c: 'yellow', fill: 0.85 }); mid(g, dp(p, 2), X, 212 - 850 * p * o, { size: 12, o }); mid(g, String(i), X, 240, { size: 13, c: 'soft' }); }); say(g, 'steps before it stops', { o: 0.4 + 0.6 * t }); return; }
  roads(g); const trip = [0, 3, 4, 6, 0, 1, 3, 0, 0, 3, 5, 3], cutAt = [3, 6, 7];
  const x = k === 6 ? run((z) => surf(HN, z, v.a, ten(0)), ten(0), Math.floor(200 * t * t)).at(-1) : k === 3 ? blend(LAYERS, 5 * t) : k === 4 ? LAYERS.slice(0, 13).reduce((S, L, i) => S.map((y, j) => y + (i < 12 * t ? 0.2 * 0.8 ** i * L[j] : 0)), HP.map(() => 0)) : k === 5 ? (t < 0.5 ? PP : QQ) : HP.map(() => 0), src = k === 5 && t >= 0.5 ? 6 : 0;
  HP.forEach((p, i) => { glass(g, p, x[i], { r: 16, c: 'green', top: 0.35, num: false }); if (i === src) g.circle(p, 20, { c: 'yellow', w: 2.5 }); }); mid(g, 'home', 60, 40, { size: 13, c: 'yellow' });
  if (k < 2) { const s = 10.999 * t, i = Math.floor(s), f = Math.min(1, (s - i) * 1.4), p = HP[trip[i]], q = HP[trip[i + 1]], jump = cutAt.includes(i); if (k === 1) upto(i + 1).forEach((j) => { if (!cutAt.includes(j) && j < i && j > Math.max(-1, ...cutAt.filter((c) => c < i))) wire(g, HP[trip[j]], HP[trip[j + 1]], { r: 17, c: 'pink', w: 5 }); }); if (jump) g.line([p, q], { c: 'yellow', w: 1.5, dash: true }); g.dot([mix(p[0], q[0], f), mix(p[1], q[1], f)], { r: 8, c: 'pink' }); }
  if (k === 5) { mid(g, 'C', 300, 70, { size: 14, bold: true }); const a = t < 0.5; say(g, a ? `${dp(PP[6], 3)} ÷ degree ${HN[6].length} = ${dp(PP[6] / HN[6].length, 3)}` : `${dp(QQ[0], 3)} ÷ degree ${HN[0].length} = ${dp(QQ[0] / HN[0].length, 3)}`); } else say(g, k === 0 ? 'every jump leads home' : k === 1 ? 'each walk starts at home' : k === 3 ? `after ${Math.round(5 * t)} steps` : `home has ${pct(x[0])}`);
});

// ---------- 36.4 Push
const pushes = (tau, a = 0.8, max = 400) => { const x = ten(0), p = HP.map(() => 0), log = [{ x: [...x], p: [...p], u: -1 }]; for (let i = 0; i < max; i++) { const u = HP.map((_, j) => j).filter((j) => x[j] >= tau * HN[j].length).sort((c, d) => x[d] / HN[d].length - x[c] / HN[c].length)[0]; if (u === undefined) break; const m = x[u]; x[u] = 0; p[u] += (1 - a) * m; HN[u].forEach((w) => { x[w] += (a * m) / HN[u].length; }); log.push({ x: [...x], p: [...p], u }); } return log; };
const LOG = pushes(0.03);
const pushing = lesson('Touch only what matters', [
  'We want the scores as seen from home, but not touch the whole graph. All the probability starts at home, still waiting. It’s yellow.',
  'Push home: 20% of walks stop here. That share is settled, and turns green. The other 80% moves on to the neighbours in equal parts.',
  'Next we push the page with the most yellow for its degree. Again a fifth turns green and the rest moves on.',
  'At all times the green part plus what the yellow part will still bring is the true score. So green is never too high.',
  'When little yellow is left everywhere, we stop. Far pages were never touched.',
  'Each edge used needs a minimum of yellow, and a fifth of that turns green. Green can’t exceed 1. So the work is bounded, however large the graph is.',
  'Choose how little yellow is worth a push. The smaller the limit, the farther it spreads.',
], [slide('z', 'limit', 1, 6, 3, 1, (z) => ['0.2', '0.1', '0.05', '0.02', '0.01', '0.002'][z - 1])], (g, at, v) => {
  const k = now(at, 7), t = at(k), n = LOG.length - 1, L = k === 6 ? pushes([0.2, 0.1, 0.05, 0.02, 0.01, 0.002][v.z - 1]) : LOG, at0 = [0, 1.99 * during(t, 0.2, 1), 1 + 2.99 * t, 3 + 2.99 * t, 5 + (n - 5) * t, n, (L.length - 1) * Math.min(1, 1.3 * t)][k], i = Math.min(L.length - 1, Math.floor(at0 + 1e-9)), S = L[i], seen = new Set(L.slice(0, i + 1).flatMap((z) => z.x.map((y, j) => (y > 0 ? j : 0)))), used = sum(L.slice(1, i + 1).map((z) => HN[z.u].length));
  roads(g); HP.forEach((p, j) => { g.circle(p, 17, { c: S.u === j && k < 5 ? 'pink' : 'soft', w: S.u === j && k < 5 ? 3.5 : 1.5, o: seen.has(j) ? 1 : 0.5 }); const a = 18 * Math.sqrt(S.x[j]), b = 18 * Math.sqrt(S.p[j]); if (a > 0.6) g.dot([p[0] - 6, p[1]], { r: Math.min(k ? 9 : 5 + 4 * t, a), c: 'yellow' }); if (b > 0.6) g.dot([p[0] + 6, p[1]], { r: Math.min(9, b), c: 'green' }); }); mid(g, 'home', 60, 40, { size: 13 });
  if (k > 0 && k < 4 && S.u >= 0 && at0 % 1 > 0.05 && at0 % 1 < 0.8) HN[S.u].forEach((w) => { const f = (at0 % 1) / 0.8, a = HP[S.u], b = HP[w]; g.dot([mix(a[0], b[0], f), mix(a[1], b[1], f)], { r: 5, c: 'yellow' }); });
  if (k === 5) { g.rect(80, 243, 240, 14, { c: 'soft', w: 1.5, fill: 0 }); g.rect(80, 243, 240 * sum(S.p) * t, 14, { c: 'green', fill: 0.85, w: 1 }); }
  say(g, k === 5 ? `${used} edge uses, green ${pct(sum(S.p))}` : k === 6 ? `${i} pushes, ${seen.size} of 10 pages touched` : `yellow ${pct(sum(S.x))}, green ${pct(sum(S.p))}`);
});

// ---------- 36.5 Link farm
const TP = [230, 125], SP = upto(5).map((i) => [230 + 95 * Math.cos(-1.05 + (i * 2.1) / 4), 125 + 105 * Math.sin(-1.05 + (i * 2.1) / 4)]);
const farmed = (a, f, p, k) => { let T = 1, s = 1; const out = [[T, s]]; upto(k).forEach(() => { [T, s] = [1 - a + a * (f - 1) * s + a * p, 1 - a + (a * T) / (f - 1)]; out.push([T, s]); }); return out; };
const spam = lesson('Can you cheat the ranking?', [
  'A spammer sets up six pages. Five link only to the target T. We take the average score on the web as 1.',
  'Each of the pages gets a little from jumps, and passes 85% of it on to T. T links back, so nothing leaves the farm.',
  'The flow goes round and round, and T grows to about 2.8. Is there no limit?',
  'There is. In each round 15% leaves by jumps. What comes in by jumps is just the fair share of six pages. So the farm as a whole stays at 6.',
  'Only a link from outside can help. A page with score 10 links to T, and 8.5 flows in at each step.',
  'Inside, that flow goes round too, and it adds up: 8.5 ÷ 0.15, about 57. That’s why links are bought, and why jumps should go to trusted pages only.',
  'Choose the score of the outside page and the chance to follow links.',
], [slide('p', 'outside score', 0, 20, 10), slide('a', 'follow a link', 0.5, 0.95, 0.85, 0.05, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 7), t = at(k), out = k > 3, a = k === 6 ? v.a : 0.85, p = k === 6 ? v.p : out ? 10 : 0, H = k < 4 ? farmed(a, 6, 0, 40) : farmed(a, 6, p, 90), s = k < 2 ? 0 : k === 2 ? 20 * t : k === 3 ? 20 + 20 * t : k === 4 ? 2 * t : k === 5 ? 2 + 60 * t : 90, [T, q] = H[Math.floor(s)], all = T + 5 * q;
  if (out && p > 0) { link(g, [60, 125], TP, { r: 25, c: 'yellow', w: 4 }); g.dot([mix(90, 200, (t * 3) % 1), 125], { r: 5, c: 'ink' }); } if (out) g.node(String(p), [60, 125], { r: 22, c: 'yellow', o: k === 4 ? during(t, 0, 0.3) : 1 });
  SP.forEach((x, i) => { const o = k === 0 ? step(t, i, 5) : 1, d = Math.hypot(x[0] - TP[0], x[1] - TP[1]), n = [(-(x[1] - TP[1]) * 5) / d, ((x[0] - TP[0]) * 5) / d], A = [TP[0] + n[0], TP[1] + n[1]], B = [x[0] + n[0], x[1] + n[1]], C = [TP[0] - n[0], TP[1] - n[1]], D = [x[0] - n[0], x[1] - n[1]]; link(g, D, C, { r: 21, c: 'pink', o }); if (k > 0) link(g, A, B, { r: 21, c: 'soft', o: k === 1 ? t : 1 }); if (k > 0) { const u = (2 * t + i / 5) % 1, w = 0.24 + 0.52 * u; g.dot([mix(D[0], C[0], w), mix(D[1], C[1], w)], { r: 3.5, c: 'ink' }); } g.node(dp(q, 1), x, { r: 16, c: 'pink', size: 12, o }); });
  g.node(k === 0 ? 'T' : dp(T, 1), TP, { r: 22, c: 'green', size: 14 }); if (k > 0) mid(g, 'T', 230, 92, { size: 14, bold: true, c: 'green' });
  if (k === 3) { mid(g, 'in: 6 × 0.15', 95, 110, { size: 14, c: 'green', o: step(t, 0, 2) }); mid(g, 'out: 0.15 × 6', 95, 140, { size: 14, c: 'red', o: step(t, 1, 2) }); }
  say(g, k === 0 ? 'five pages for one' : `T ${dp(T, 1)}, the farm together ${dp(all, 1)}`);
});

void bar; void box; void comma; void net; void words;
export default { 36.1: lost, 36.2: melt, 36.3: personal, 36.4: pushing, 36.5: spam };
