// Chapter 5, more lessons: whole group and sample, ways to draw a sample, three biases, what never came back, blocks and pairs, parts of an experiment, two lotteries, the same version for the same user.
import { PIX, range, mean, sdOf, normals, uniforms, fix, to, ruler, during, mix, clamp, through, memo, shuffled, seeded } from './kit.js';
import { tag, sheet, turn, pct, heap } from './draw.js';

// ---------- 5.3
const AGE = normals(5301, 200).map((z) => clamp(41 + 8 * z, 20, 62)), MU = mean(AGE), SIG = Math.sqrt(mean(AGE.map((x) => (x - MU) ** 2))), sampleOf = memo((k) => shuffled(5310 + k, 200).slice(0, 12));

// ---------- 5.4  A town of 12 streets by 10 houses, richer to the right.
const SPEND = (i) => 10 + 5 * (i % 12) + 6 * uniforms(5400, 120)[i], TOWN = range(0, 119).map(SPEND), WAYS = ['simple random', 'stratified', 'cluster', 'every tenth', 'whoever is near'], drawTown = memo((w, k) => { const r = seeded(5420 + 37 * k + w); if (w === 0) return shuffled(5500 + k, 120).slice(0, 12); if (w === 1) return range(0, 11).map((c) => c + 12 * Math.floor(r() * 10)); if (w === 2) { const c = Math.floor(r() * 12); return range(0, 9).map((y) => c + 12 * y); } if (w === 3) { const s = Math.floor(r() * 10); return range(0, 11).map((j) => s + 10 * j); } return range(0, 11).map((j) => 108 + (j % 4) - 12 * Math.floor(j / 4)); });
const SPREAD = range(0, 4).map((w) => range(1, 60).map((k) => mean(drawTown(w, k).map((i) => TOWN[i]))));

// ---------- 5.10  Eight users, a scattering of their IDs for each test, and coins for each visit.
const USERS = [4711, 4712, 4713, 5208, 5209, 6034, 7150, 8866], TESTS = ['new page', 'dark theme', 'short form', 'big photos'], hashOf = (t, id) => 10000 + ((id * [7919, 6113, 9437, 3571][t] + [31337, 2718, 16180, 5772][t] + Math.floor(id / 7) * 4099) % 89989), bucketOf = (t, id) => hashOf(t, id) % 100, COINS = uniforms(5101, 40).map((x) => x < 0.4);

// ---------- 5.5
const ILL = range(0, 99).map((i) => shuffled(5501, 100)[i] < 40);

// ---------- 5.6  Hits spread evenly over a plane; hits on the engine bring it down.
const HITS = (() => { const r = seeded(5601), out = []; while (out.length < 110) { const x = 50 + 300 * r(), y = 36 + 190 * r(); if (inside(x, y)) out.push([x, y, engine(x, y), r()]); } return out; })();
function inside(x, y) { return (Math.abs(x - 200) < 17 && y > 40 && y < 224) || (Math.abs(x - 200) < 150 && Math.abs(y - 112) < 20) || (Math.abs(x - 200) < 52 && Math.abs(y - 212) < 11); }
function engine(x, y) { return (Math.abs(Math.abs(x - 200) - 70) < 21 && Math.abs(y - 112) < 20) || (Math.abs(x - 200) < 17 && y < 76); }

// ---------- 5.7
const BLOCK = [20, 24, 29, 35, 42, 50, 57, 63], WOB = normals(5702, 16), pairRun = memo((k) => { const r = seeded(5700 + k); return BLOCK.map((b, i) => [b + 1.6 * WOB[2 * i] * (r() < 0.5 ? 1 : -1), b + 5 + 1.6 * WOB[2 * i + 1] * (r() < 0.5 ? 1 : -1)]); });

// ---------- 5.8

export default {
  5.3: {
    title: 'The number you want and the number you have',
    beats: [
      { say: 'All 200 workers of a firm, by age. Their mean is one fixed number, called $\\mu$. Numbers that describe the whole group are parameters.' },
      { say: 'Nobody asks all 200. Twelve are drawn at random and asked. Their mean is $\\bar x$. Numbers worked out from a sample are statistics.' },
      { say: 'Draw another twelve, and $\\bar x$ moves. $\\mu$ stays where it was. That is the difference: a statistic varies, a parameter does not.', move: 4 },
      { say: 'Each has a partner. The sample SD $s$ stands in for $\\sigma$, and the sample share $\\hat p$ for $p$. Greek letters for the truth, Latin letters and hats for the data.' },
      { say: 'An estimator is the recipe: add the twelve and divide by 12. An estimate is what came out this time. The estimand is what we wanted to know.' },
      { say: 'Draw your own samples. Which of the two marks could you never see in real life?' },
    ],
    controls: [{ id: 'k', label: 'sample', min: 1, max: 30, step: 1, value: 9 }],
    draw(g, at, v) {
      g.view(PIX, true); const k = at(5) > 0.5 ? v.k : at(2) > 0 ? 1 + Math.floor(at(2) * 4.99) : 1, S = sampleOf(k), xs = S.map((i) => AGE[i]), X = to(18, 64, 24, 376), H = heap(AGE, 1), m = mean(xs);
      H.forEach(([x, l], i) => { const s = S.includes(i); g.dot([X(x), 128 - l * 6]
, { c: s && at(1) > 0.4 ? 'yellow' : 'blue', r: s && at(1) > 0.4 ? 4 : 2.6, o: (s ? 1 : mix(1, 0.4, at(1))) * turn(at(0), i, 200) }); }); ruler(g, X, 138, [20, 30, 40, 50, 60]); tag(g, 'all 200', 24, 20, { align: 'left' }); tag(g, 'age', 376, 166, { align: 'right' });
      g.line([[X(MU), 34], [X(MU), 214]], { c: 'green', w: 2.5, o: at(0) }); g.text(`μ = ${fix(MU, 1)}`, [X(MU) + 8, 26], { size: 15, bold: true, c: 'green', align: 'left', o: at(0) });
      xs.forEach((x, i) => g.dot([X(x), 196], { c: 'yellow', r: 4, o: turn(at(1), i, 12) })); g.line([[X(m), 180], [X(m), 214]], { c: 'yellow', w: 3, o: at(1) }); g.text(`x̄ = ${fix(m, 1)}`, [X(m) + (m > MU ? 10 : -10), 176], { size: 15, bold: true, c: 'yellow', align: m > MU ? 'left' : 'right', o: at(1) }); tag(g, 'the 12 asked', 24, 196 - 20, { align: 'left', o: at(1) });
      if (at(2) > 0) range(1, at(5) > 0.5 ? 12 : k).forEach((j) => g.dot([X(mean(sampleOf(j).map((i) => AGE[i]))), 214], { c: 'yellow', r: 2.5, o: 0.6 }));
      sheet(g, 60, 222, [100, 90, 90], 22, [['', 'whole group', 'sample'], ['mean', `μ = ${fix(MU, 1)}`, `x̄ = ${fix(m, 1)}`], ['SD', `σ = ${fix(SIG, 1)}`, `s = ${fix(sdOf(xs), 1)}`]], { o: at(3), rule: false, cell: (i, j) => ({ c: !i || !j ? 'soft' : j === 1 ? 'green' : 'yellow', o: turn(at(3), i, 3) }) });
      const o5 = at(4) * (1 - at(5)); g.rect(249, 243, 92, 24, { c: 'pink', w: 2, fill: 0, o: o5 }); tag(g, 'estimate', 366, 256, { c: 'pink', o: o5 }); tag(g, 'estimand', 34, 256, { c: 'pink', o: o5 }); g.rect(159, 243, 84, 24, { c: 'pink', w: 2, fill: 0, o: o5 });
    },
  },
  5.4: {
    title: 'Five ways to pick a dozen houses',
    beats: [
      { say: 'A town: 12 streets of 10 houses. The brighter the house, the more it spends. Spending rises from the left streets to the right.' },
      { say: 'Simple random: put all 120 in a hat and draw 12. Every set of twelve is as likely as any other.' },
      { say: 'Stratified: draw one house from each street. Every kind of street is sure to be there, so the estimate varies less.' },
      { say: 'Cluster: draw one street and ask all ten. Cheap, as you walk down one street. But neighbours are alike, so it tells you less.' },
      { say: 'Systematic: pick a start at random, then take every tenth house on the list. Easy, and good unless the list has a rhythm of ten.' },
      { say: 'Convenience: ask whoever is near. No lottery at all, so the estimate is off, and asking more of the same people will not mend it.' },
      { say: 'Try each way again and again. Dots below are the estimates from 60 draws, the line is the truth. Which way is tightest?' },
    ],
    controls: [{ id: 'w', label: 'way (1 to 5)', min: 1, max: 5, step: 1, value: 2 }, { id: 'k', label: 'draw', min: 1, max: 60, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const end = at(6), stage = range(1, 5).filter((i) => at(i) > 0.02).length, w = end > 0.5 ? v.w - 1 : Math.max(0, stage - 1), k = end > 0.5 ? v.k : 1, pickd = stage ? drawTown(w, k) : [], T = end > 0.5 ? 1 : stage ? at(stage) : 0, X = (i) => 34 + (i % 12) * 30, Y = (i) => 34 + Math.floor(i / 12) * 17;
      TOWN.forEach((s, i) => { const j = pickd.indexOf(i), lit = j >= 0 ? turn(T, j, pickd.length) : 0; g.rect(X(i) - 10, Y(i) - 6, 20, 12, { c: 'blue', w: 0, fill: 0.12 + 0.8 * ((s - 8) / 65), o: turn(at(0), i % 12, 12) }); if (lit > 0.05) g.rect(X(i) - 12, Y(i) - 8, 24, 16, { c: 'yellow', w: 2.5, fill: 0, o: lit }); });
      g.text(stage ? WAYS[w] : '120 houses', [200, 14], { size: 15, bold: true, c: stage ? 'yellow' : 'ink' });
      const Z = to(0, 75, 34, 366), tr = mean(TOWN), m = pickd.length ? mean(pickd.map((i) => TOWN[i])) : 0; ruler(g, Z, 270, [0, 25, 50, 75]); tag(g, 'average spending', 34, 206, { align: 'left' }); g.line([[Z(tr), 214], [Z(tr), 270]], { c: 'green', w: 2.5, o: at(0) }); tag(g, 'truth', Z(tr) + 6, 208, { c: 'green', align: 'left', o: at(0) });
      if (w < 5 && stage) { const D = w < 4 ? SPREAD[w] : Array(60).fill(m), HH = heap(D, 1.5); if (end > 0.02) HH.forEach(([x, l], i) => g.dot([Z(x), 265 - (w < 4 ? Math.min(l, 9) * 5 : 0)], { c: 'soft', r: 2.3, o: turn(end, i, 60) })); g.dot([Z(m), 265], { c: w === 4 ? 'red' : 'yellow', r: 6, o: T }); }
    },
  },
  5.5: {
    title: 'Three places where a survey goes wrong',
    beats: [
      { say: 'A hundred people, of whom 40 (red) are ill. We want that 40%. Follow a dot on its way into the survey.' },
      { say: 'First gate: who is on the list? If the healthy work in offices and only offices are listed, the ill drop out here. That is selection bias.' },
      { say: 'Second gate: who answers? The ill may be too tired to reply. They were asked, but nothing came back. That is nonresponse bias.' },
      { say: 'Third gate: is the answer true? Some who are ill say they are well, from shame or a badly worded question. That is response bias.' },
      { say: 'In the end the survey says far less than 40%. And a bigger survey with the same three gates gives the same wrong figure.' },
      { say: 'What can still be said? If 30 of 100 are silent, assume first that none of them is ill, then that all are. If the list is complete and the answers honest, the share among the 100 lies between.' },
      { say: 'Set how many ill people get through each gate. When is the answer right again?' },
    ],
    controls: [{ id: 'a', label: 'ill who are listed', min: 0.2, max: 1, step: 0.05, value: 0.9, format: (x) => pct(x) }, { id: 'b', label: 'ill who answer', min: 0.2, max: 1, step: 0.05, value: 0.7, format: (x) => pct(x) }, { id: 'c', label: 'ill who admit it', min: 0.2, max: 1, step: 0.05, value: 0.9, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), a = mix(0.6, v.a, e), b = mix(0.6, v.b, e), c = mix(0.6, v.c, e), ill = ILL.map((x, i) => (x ? i : -1)).filter((i) => i >= 0), n1 = Math.round(40 * a), n2 = Math.round(n1 * b), n3 = Math.round(n2 * c), rank = (i) => ill.indexOf(i), XS = [48, 148, 248, 348], names = ['everyone', 'on the list', 'answered', 'says ill'], T = [1, at(1), at(2), at(3)];
      const cols = range(0, 3), pos = (i, j) => [XS[j] - 36 + 8 * (i % 10), 62 + 11 * Math.floor(i / 10)], shown = [100, 60 + n1, 60 + n2, 60 + n2];
      cols.forEach((j) => { const o = j ? T[j] : at(0); tag(g, names[j], XS[j], 24, { o, size: 13 }); if (j) { g.line([[XS[j] - 50, 48], [XS[j] - 50, 176]], { c: 'yellow', w: 2, o }); g.text(['', 'selection', 'nonresponse', 'response'][j], [XS[j] - 50, 192], { size: 12, bold: true, c: 'yellow', o }); }
        ILL.forEach((x, i) => { const q = rank(i), alive = !x || j === 0 || (j === 1 ? q < n1 : q < n2), red = x && !(j === 3 && q >= n3), p = pos(i, j), from = j ? pos(i, j - 1) : p, t = j ? turn(T[j], i % 10, 10) : turn(at(0), i, 100); if (j && t < 0.02) return; g.dot([mix(from[0], p[0], t), mix(from[1], p[1], t)], { c: red ? 'red' : 'blue', r: 3.3, o: alive ? t : 0.12 * t }); }); });
      const say = n3 / shown[3], o = Math.max(at(4) * (1 - at(5)), e); g.text(`survey says ${pct(say)}, truth 40%`, [200, 232], { size: 17, bold: true, c: Math.abs(say - 0.4) < 0.03 ? 'green' : 'red', o });
      const h = at(5) * (1 - e); if (h > 0.02) { const X = to(0, 1, 40, 360); g.line([[40, 262], [360, 262]], { c: 'soft', w: 2, o: h }); g.rect(X(0.14), 255, (X(0.44) - X(0.14)) * h, 14, { c: 'pink', w: 0, fill: 0.6, o: h }); g.text('70 replies, 14 of them ill', [200, 222], { size: 13, o: h }); g.text('14%', [X(0.14), 243], { size: 14, bold: true, c: 'pink', o: h }); g.text('44%', [X(0.44), 243], { size: 14, bold: true, c: 'pink', o: h }); tag(g, 'if no silent one is ill', X(0.14), 284, { o: h }); tag(g, 'if all 30 are', X(0.44) + 40, 284, { o: h }); }
    },
  },
  5.6: {
    title: 'The planes that did not come back',
    beats: [
      { say: 'Bombers return from a raid with holes in the wings, the body and the tail. Where would you put more armour?' },
      { say: 'Most people say: where the holes are. But look where there are none: around the engines and the cockpit.' },
      { say: 'Shells hit everywhere alike. Planes hit in the engine are missing here because they were shot down. Add them, and the gaps fill.', move: 3 },
      { say: 'So the armour belongs where the returning planes have no holes. The statistician Abraham Wald argued like this in 1943. It is called survivorship bias.' },
      { say: 'The same thing happens in a log of finished requests: those that never finish write no line, so the log looks fast.' },
      { say: 'And with old companies, winning funds, users who stayed. Always ask: which cases could never have reached me?' },
      { say: 'Change how often a hit in the engine brings a plane down. When do the holes you see tell the truth?' },
    ],
    controls: [{ id: 'p', label: 'engine hits that are fatal', min: 0, max: 1, step: 0.05, value: 0.5, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), p = mix(1, v.p, e), show = through([0, 1, 0.35, 0], [at(2), at(4), at(6)]), log = at(4) * (1 - e), dim = 1 - 0.85 * log;
      const body = (pts) => g.poly(pts, { c: 'soft', w: 2, fill: 0.12, o: dim }); body([[183, 60], [200, 30], [217, 60], [217, 226], [183, 226]]); body([[183, 92], [48, 100], [48, 126], [183, 134]]); body([[217, 92], [352, 100], [352, 126], [217, 134]]); body([[183, 202], [146, 206], [146, 220], [183, 224]]); body([[217, 202], [254, 206], [254, 220], [217, 224]]);
      const o1 = Math.max(at(1) * (1 - at(2)), at(3) * (1 - at(4))); [[130, 112, 17, 16], [270, 112, 17, 16], [200, 53, 19, 19]].forEach(([x, y, w, h]) => g.rect(x - w, y - h, 2 * w, 2 * h, { c: at(3) > 0.3 ? 'green' : 'yellow', w: 2.5, dash: true, fill: 0, o: o1 })); g.text(at(3) > 0.3 ? 'armour here' : 'no holes here', [306, 56], { size: 14, bold: true, c: at(3) > 0.3 ? 'green' : 'yellow', o: o1 });
      let back = 0, lost = 0; HITS.forEach(([x, y, en, u], i) => { const down = en && u < p; if (down) lost++; else back++; const o = down ? show : turn(at(0), i, HITS.length); g.dot([x, y], { c: down ? 'red' : 'blue', r: 3.4, o: o * dim }); });
      g.text(`${back} hits on planes that returned`, [16, 258], { size: 13, align: 'left', c: 'blue', o: at(0) * (1 - log) }); g.text(`${lost} on planes that did not`, [16, 280], { size: 13, align: 'left', c: 'red', o: Math.max(at(2) * (1 - log), e) });
      if (log > 0.02) { const Q = [0.2, 0.3, 0.3, 0.5, 0.4, 0.9, 0.3, 0.6, 3, 3], X = to(0, 3, 110, 340); g.rect(20, 40, 360, 222, { c: 'back', w: 0, fill: 0.85, o: log }); Q.forEach((s, i) => { const y = 66 + 18 * i, d = s === 3; g.rect(110, y - 5, (X(s) - 110) * turn(log, i, 10), 10, { c: d ? 'red' : 'blue', w: 0, fill: 0.8, o: log }); g.text(d ? 'timed out' : 'logged', [100, y], { size: 12, c: d ? 'red' : 'soft', align: 'right', o: log }); }); tag(g, 'seconds, up to 3', 340, 252, { align: 'right', o: log }); const ne = at(5) * (1 - e); g.rect(36, 200, 312 * ne, 38, { c: 'yellow', w: 2.5, fill: 0, o: ne }); g.text('slowest in the log: 0.9 s', [200, 280], { size: 14, bold: true, c: 'yellow', o: log }); }
    },
  },
  5.7: {
    title: 'Compare like with like: blocks and pairs',
    beats: [
      { say: 'Sixteen fields, from poor soil to rich. Half get a fertiliser (yellow), half do not (blue). The crop depends mostly on the soil.' },
      { say: 'Put the two heaps side by side, soil forgotten. They overlap almost completely. The gap of 5 drowns in the differences between fields.' },
      { say: 'Now block: sort the fields into pairs with the same soil, and toss a coin inside each pair to say who gets the fertiliser.' },
      { say: 'Take the difference in each pair. The soil is the same on both sides, so it cancels, and only the effect and a little noise are left.', move: 3 },
      { say: 'Eight differences, all near 5. Their SD is small, and so is the standard error. The rule: $\\text{Var}(A - B) = \\text{Var}(A) + \\text{Var}(B) - 2\\,\\text{Cov}(A, B)$. Shared soil makes the covariance large.' },
      { say: 'So block on what you can see and know matters. The coin takes care of the rest. Measuring one person before and after is the same idea: a matched pair.' },
      { say: 'Choose how much the soils differ, and run the trial again. Which of the two standard errors cares?' },
    ],
    controls: [{ id: 's', label: 'difference between soils', min: 0, max: 1.4, step: 0.05, value: 0.5 }, { id: 'k', label: 'trial', min: 1, max: 20, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = mix(1, v.s, e), P = pairRun(e > 0.5 ? v.k : 1).map(([a, b], i) => { const c = 40 + (BLOCK[i] - 40) * s - BLOCK[i]; return [a + c, b + c]; }), Y = to(0, 84, 262, 40), D = P.map(([a, b]) => b - a), X = (i) => 34 + 24 * i, pr = at(2), hp = at(1) * (1 - pr);
      g.line([[20, Y(0)], [220, Y(0)]], { c: 'soft', w: 1.5 }); g.line([[20, 40], [20, Y(0)]], { c: 'soft', w: 1.5 }); tag(g, 'crop', 26, 34, { align: 'left' }); tag(g, 'poor soil', 24, 278, { align: 'left', o: 1 - hp }); tag(g, 'rich soil', 220, 278, { align: 'right', o: 1 - hp });
      P.forEach(([a, b], i) => { const o = turn(at(0), i, 8), xa = mix(X(i), 70, hp), xb = mix(X(i) + 9, 150, hp); g.line([[X(i) + 4, Y(a)], [X(i) + 4, Y(b)]], { c: 'pink', w: 3, o: pr }); g.dot([xa, Y(a)], { c: 'blue', r: 5, o }); g.dot([xb, Y(b)], { c: 'yellow', r: 5, o }); });
      g.line([[45, Y(mean(P.map((p) => p[0])))], [95, Y(mean(P.map((p) => p[0])))]], { c: 'blue', w: 3, o: hp }); g.line([[125, Y(mean(P.map((p) => p[1])))], [175, Y(mean(P.map((p) => p[1])))]], { c: 'yellow', w: 3, o: hp });
      const d = at(3); if (d > 0) { g.line([[250, Y(0)], [384, Y(0)]], { c: 'soft', w: 1.5, o: d }); tag(g, 'difference in each pair', 317, 278, { o: d }); D.forEach((x, i) => { const t = turn(d, i, 8); g.dot([mix(X(i) + 4, 260 + 16 * i, t), mix((Y(P[i][0]) + Y(P[i][1])) / 2, Y(x), t)], { c: 'pink', r: 5, o: t }); }); g.line([[252, Y(mean(D))], [382, Y(mean(D))]], { c: 'pink', w: 1.5, dash: true, o: d }); g.text(fix(mean(D), 1), [317, Y(mean(D)) - 24], { size: 15, bold: true, c: 'pink', o: d }); }
      P.forEach(([a, b], i) => { const o = turn(at(5) * (1 - e), i, 8); g.rect(X(i) - 7, Y(b) - 9, 23, Y(a) - Y(b) + 18, { c: 'green', w: 2, fill: 0, o }); }); const se1 = Math.sqrt((sdOf(P.map((p) => p[0])) ** 2 + sdOf(P.map((p) => p[1])) ** 2) / 8), se2 = sdOf(D) / Math.sqrt(8); tag(g, 'standard error', 317, 56, { o: at(1) }); g.text(`two heaps ${fix(se1, 1)}`, [317, 78], { size: 15, bold: true, c: 'red', o: at(1) }); g.text(`in pairs ${fix(se2, 1)}`, [317, 102], { size: 15, bold: true, c: 'green', o: at(4) });
    },
  },
  5.8: {
    title: 'What each part of an experiment is for',
    beats: [
      { say: 'People with a cold take a new pill, and a week later most feel better. Did the pill do it? Colds pass anyway.' },
      { say: 'So a control group: people without the pill, over the same week. Now natural recovery shows up in both groups and drops out.' },
      { say: 'But being given a pill already makes people feel better. So the control group gets one too, with nothing in it: a placebo.' },
      { say: 'If they knew which one they had, hope would differ again. So nobody is told. That is blinding. Double-blind: those who measure don’t know either.' },
      { say: 'Who goes where is settled by a coin, so that the groups are alike on average in everything, even in what nobody measured.' },
      { say: 'Two people are not enough, since people differ. Many in each group let chance even out. That is replication. Only the drug is left.' },
      { say: 'Switch the parts on one by one, in that order. What does the gap between the groups mean at each stage? If people don’t take what they were given, see lesson 5.11.' },
    ],
    controls: [{ id: 'k', label: 'parts in place', min: 0, max: 4, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = e > 0.5 ? v.k : range(1, 4).filter((i) => at(i) > 0.02).length, prog = (i) => (e > 0.5 ? (v.k >= i ? 1 : 0) : at(i)), Y = to(0, 100, 240, 40), base = Y(0), blk = (x, y0, h, c, o, t) => { g.rect(x, Y(y0 + h), 84, Y(y0) - Y(y0 + h), { c, w: 1, fill: 0.6, o }); if (h > 7) g.text(t, [x + 42, Y(y0 + h / 2)], { size: 13, bold: true, o }); };
      g.line([[20, base], [262, base]], { c: 'soft', w: 1.5 }); tag(g, 'felt better after a week', 20, 26, { align: 'left' }); const o0 = at(0), c1 = prog(1), pl = prog(2), bl = prog(3), rn = prog(4), H2 = 18;
      blk(36, 0, 40, 'blue', o0, 'time'); blk(36, 40, H2, 'yellow', o0, 'hope'); const luck = 14 * (1 - rn); blk(36, 40 + H2, 16, 'green', o0, 'drug'); if (luck > 1) blk(36, 56 + H2, luck, 'red', o0, 'who'); tag(g, 'pill', 78, 256, { size: 13, o: o0 });
      if (c1 > 0) { blk(156, 0, 40 * c1, 'blue', c1, 'time'); const h = H2 * (pl * 0.45 + bl * 0.55); if (h > 1) blk(156, 40, h, 'yellow', c1, 'hope'); tag(g, pl > 0.5 ? 'dummy pill' : 'no pill', 198, 256, { size: 13, o: c1 }); const top2 = 40 * c1 + h, top1 = 56 + H2 + luck; g.arrow([250, Y(top2)], [250, Y(top1)], { c: 'pink', w: 2.5, o: c1 }); g.arrow([250, Y(top1)], [250, Y(top2)], { c: 'pink', w: 2.5, o: c1 }); }
      const L = ['control', 'placebo', 'blinding', 'coin, many'], M = ['time + hope + drug + who', 'hope + drug + who', 'some hope + drug + who', 'drug + who', 'drug']; L.forEach((s, i) => { const o = prog(i + 1); g.text(s, [300, 60 + 24 * i], { size: 14, align: 'left', bold: o > 0.5, c: o > 0.5 ? 'green' : 'soft', o: at(0) * (o > 0.5 ? 1 : 0.5) }); g.dot([288, 60 + 24 * i], { c: o > 0.5 ? 'green' : 'faint', r: 4, o: at(0) }); });
      tag(g, 'what you see is', 330, 172, { o: o0 }); M[k].split(' + ').forEach((s, i) => g.text((i ? '+ ' : '') + s, [330, 192 + 18 * i], { size: 14, bold: true, c: 'pink', o: o0 })); const many = at(5) * (1 - e); range(0, 39).forEach((i) => g.dot([40 + 5.6 * i, 278], { c: i % 2 ? 'yellow' : 'blue', r: 2.3, o: turn(many, i, 40) }));
    },
  },
  '5.10': {
    title: 'The same user, the same version',
    beats: [
      { say: 'Eight users of a site, and five visits by each. You are testing a new page. Which version should each visit show?' },
      { say: 'Toss a coin at every visit, and nearly everyone sees both versions. Then nobody belongs to one group, and there is nothing to compare.' },
      { say: 'Instead, turn the user ID into a number that looks random but always comes out the same. A function that does this is called a hash.' },
      { say: 'Keep the last two digits. That is the user’s bucket, from 0 to 99. Even neighbouring IDs land far apart.' },
      { say: 'Buckets below 40 get the new version. Now every visit of a user shows the same one, and nobody has to keep a list.' },
      { say: 'To give it to more people, raise the limit. Everyone who had the new version keeps it. Some others join them.' },
      { say: 'Another test puts its own name in front of the ID before hashing. The same users land in new buckets.' },
      { say: 'Move the limit, then change the test. Which of the two can take the new version away from somebody?' },
    ],
    controls: [{ id: 'T', label: 'limit', min: 0, max: 100, step: 5, value: 80 }, { id: 't', label: 'test', min: 1, max: 4, step: 1, value: 2, format: (x) => TESTS[Math.round(x) - 1] }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7) > 0.5, t = e ? Math.round(v.t) - 1 : at(6) > 0.5 ? 1 : 0, T = e ? mix(60, v.T, during(at(7), 0.5, 1)) : 40 + 20 * at(5), o0 = at(0), Y = (i) => 52 + 19 * i, X = to(0, 100, 26, 374), hash = at(4), scat = e ? 1 : at(6), B = USERS.map((id) => bucketOf(t, id));
      tag(g, 'user', 44, 30, { o: o0 }); tag(g, 'five visits', 140, 30, { o: o0 }); tag(g, 'hash', 250, 30, { o: at(2) }); tag(g, 'bucket', 332, 30, { o: at(3) });
      USERS.forEach((id, i) => { const oi = turn(o0, i, 8), nw = B[i] < T, y = Y(i); g.text(String(id), [44, y], { size: 14, o: oi });
        range(0, 4).forEach((j) => { const k = 5 * i + j, seen = turn(at(1), k, 40), fixed = turn(hash, k, 40), on = fixed > 0.5 ? nw : COINS[k]; g.rect(88 + 22 * j, y - 7, 15, 14, { c: seen > 0 ? (on ? 'yellow' : 'blue') : 'soft', w: 1.5, fill: 0.75 * seen, o: oi }); });
        const h = String(hashOf(t, id)), oh = turn(at(2), i, 8) * (scat > 0 && scat < 0.5 ? 0.3 : 1); g.text(h, [250, y], { size: 14, c: at(3) > 0.5 ? 'soft' : 'ink', o: oh }); g.text(h.slice(-2), [332, y], { size: 15, bold: true, c: hash > 0.5 ? (nw ? 'yellow' : 'blue') : 'ink', o: turn(at(3), i, 8) }); });
      const o3 = at(3); g.rect(26, 226, 348, 16, { c: 'blue', w: 1, fill: 0.35 * (hash > 0 ? 1 : 0), o: o3 }); if (T > 0) g.rect(26, 226, X(T) - 26, 16, { c: 'yellow', w: 1, fill: 0.6, o: hash }); B.forEach((b, i) => g.dot([X(b), 234], { c: 'ink', r: 4, o: turn(o3, i, 8) }));
      tag(g, '0', 26, 256, { o: o3 }); tag(g, '99', 374, 256, { o: o3 }); if (hash > 0) { g.line([[X(T), 220], [X(T), 248]], { c: 'pink', w: 3, o: hash }); g.text(`limit ${Math.round(T)}`, [Math.max(70, Math.min(330, X(T))), 274], { size: 14, bold: true, c: 'pink', o: hash }); g.text(`new version: ${B.filter((b) => b < T).length} of 8`, [26, 210], { size: 13, c: 'yellow', bold: true, align: 'left', o: hash }); }
      g.text(`test: ${TESTS[t]}`, [374, 210], { size: 13, align: 'right', c: 'soft', o: at(2) });
    },
  },
  5.9: {
    title: 'Two lotteries, two different licences',
    beats: [
      { say: 'Chance can come in twice in a study, and each time it buys something else. The large box is everyone you care about.' },
      { say: 'First lottery: who is studied? If the sample is drawn at random from everyone, it resembles them, and results carry over to all.' },
      { say: 'Second lottery: who gets the treatment? If a coin decides, the two halves are alike in everything else, so a gap is caused by the treatment.' },
      { say: 'Many polls have only the first. They may say that readers sleep better in the whole country, but not that reading is why.' },
      { say: 'Most trials have only the second. The pill worked, but on volunteers from one city. Whether it works on others is a separate question.' },
      { say: 'Both: cause, and for everyone. Neither: a link among those who happened to be there. That is the weakest of the four.' },
      { say: 'Switch the two lotteries on and off, and read what you may say.' },
    ],
    controls: [{ id: 'a', label: 'sample drawn at random', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'yes' : 'no') }, { id: 'b', label: 'treatment by coin', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0.5, n = range(1, 5).filter((i) => at(i) > 0.02).length, a = e ? v.a : [0, 1, 1, 1, 0, 1][n], b = e ? v.b : [0, 0, 1, 0, 1, 1][n], T = e ? during(at(6), 0.5, 1) : n ? at(n) : 0, N = 96, col = (i) => ['blue', 'yellow', 'green', 'red'][Math.floor((i % 12) / 3)], P = (i) => [30 + 12 * (i % 12), 62 + 16 * Math.floor(i / 12)], who = a ? shuffled(5901, N).slice(0, 16) : range(0, 15).map((i) => (i % 4) + 12 * Math.floor(i / 4)), ord = b ? shuffled(5907, 16).map((i) => who[i]) : [...who].sort((x, y) => (x % 12) - (y % 12));
      g.rect(18, 46, 156, 144, { c: 'soft', w: 1.5, fill: 0, o: at(0) }); tag(g, 'everyone', 96, 34, { o: at(0), size: 13 }); range(0, N - 1).forEach((i) => { const j = who.indexOf(i); g.dot(P(i), { c: col(i), r: 3.4, o: turn(at(0), i, N) * (n && j < 0 ? 0.35 : 1) }); });
      const X0 = [226, 316], box = (j, s, o) => { g.rect(X0[j], 72, 66, 92, { c: j ? 'pink' : 'soft', w: 2, fill: 0, o }); tag(g, s, X0[j] + 33, 60, { o, size: 13 }); }; const two = n >= 2 || e ? 1 : 0, o2 = n === 2 && !e ? at(2) : two; g.rect(226, 72, 156, 92, { c: 'soft', w: 2, fill: 0, o: (1 - o2) * (n ? T : 0) }); tag(g, 'the sample', 304, 60, { size: 13, o: (1 - o2) * (n ? T : 0) }); box(0, 'without', o2); box(1, 'with', o2);
      if (n) ord.forEach((i, j) => { const h = j < 8 ? 0 : 1, m = j % 8, t = turn(T, j, 16), q = [mix(240 + 13 * (j % 11), X0[h] + 15 + 18 * (m % 3), o2), mix(90 + 24 * Math.floor(j / 11), 92 + 24 * Math.floor(m / 3), o2)], p = P(i); g.dot([mix(p[0], q[0], t), mix(p[1], q[1], t)], { c: col(i), r: 4.6, o: 1 }); });
      const yn = (s, ok, y, o) => { g.text(s, [36, y], { size: 14, align: 'left', o }); g.text(ok ? 'yes' : 'no', [364, y], { size: 15, bold: true, c: ok ? 'green' : 'red', align: 'right', o }); }; yn('holds for everyone in the box?', a, 224, n ? 1 : 0); yn('is the treatment the cause?', b, 250, o2); tag(g, a ? 'drawn by lottery' : 'whoever was near', 96, 204, { c: a ? 'green' : 'red', o: n ? 1 : 0 }); tag(g, b ? 'split by a coin' : 'they chose themselves', 304, 180, { c: b ? 'green' : 'red', o: o2 });
    },
  },
};
