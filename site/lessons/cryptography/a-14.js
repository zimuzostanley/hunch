// Chapters 14 and 15: one target against any two, the Merkle-Damgard proof walked backwards with Davies-Meyer, the sponge, commitments, salts and rainbow chains,
// passkeys against a relay; then the CBC-MAC splice, length extension and HMAC, the order of encryption and MAC, and timing a tag compare.
import { L, R, T, arrow, bin, box, cross, during, film, hex, key, link, mix, perm, range, row, seeded, seg, slide, tickMark } from './a-lib.js';

const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const md = (a, m) => ((a % m) + m) % m, c01 = (x) => Math.max(0, Math.min(1, x));
const partial = (pts, t) => { const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), out = [pts[0]]; let left = t * d.reduce((a, b) => a + b, 0); for (let i = 0; i < d.length && left > 0; i++) { out.push(mix(pts[i], pts[i + 1], Math.min(1, left / d[i]))); left -= d[i]; } return out; };
const mixHash = (a, b) => { let x = Math.imul(a + 3, 0x9E3779B1) ^ Math.imul(b + 11, 0x85EBCA77); x ^= x >>> 15; x = Math.imul(x, 0xC2B2AE3D); x ^= x >>> 13; return (x >>> 0) & 0xffff; };

// ---------- 14.1 One target or any two
const darts = (seed, N, n) => { const r = seeded(seed); return range(n, () => Math.floor(r() * N)); };
const firstRepeat = (d) => { const s = new Set(); for (let i = 0; i < d.length; i++) { if (s.has(d[i])) return i; s.add(d[i]); } return d.length - 1; };
const PRE = (() => { for (let s = 1; ; s++) { const d = darts(s, 64, 300), h = d.indexOf(27); if (h >= 55 && h <= 70) return { d, h }; } })();
const COL = (() => { for (let s = 1; ; s++) { const d = darts(s + 500, 64, 60); if (firstRepeat(d) === 9) return { d, h: 9 }; } })();
const pcol = (j) => 1 - range(j).reduce((p, i) => p * (1 - i / 64), 1), ppre = (j) => 1 - (63 / 64) ** j;
const birthday = film('One given value, or any two alike', [
  'Shrink a hash to 6 bits of output: 64 boxes. Each new input lands in one box, as if thrown at random.',
  [`To hit one given box, as a second preimage must, each try has chance 1/64. It takes about 64 tries; here it took ${PRE.h + 1}.`, 4],
  [`To get any two inputs into one box, a collision, is far quicker. Here it took ${COL.h + 1} tries.`, 3],
  ['Why: $k$ tries make $k(k-1)/2$ pairs, and each pair matches with chance 1/64. Even odds come near $k = 1.2\\sqrt{64} \\approx 9.4$.', 4],
  'So an $n$-bit hash gives about $2^{n}$ against preimages but only $2^{n/2}$ against collisions.',
  ['Which one matters depends on who writes the inputs. A vendor\'s own file must be matched; a signer who writes her own contract can prepare a pair.', 4],
  'Choose the number of output bits and throw again. The first repeat comes near $\\sqrt{2^n}$.',
], [slide('n', 'output bits', 4, 8, 6), slide('s', 'throw', 1, 30, 1)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0;
  if (k <= 2 || end) {
    const n = end ? v.n : 6, N = 2 ** n, cols = 2 ** Math.ceil(n / 2), rows = N / cols, w = 176 / cols, X = 20, Y = 60;
    const d = end ? darts(v.s * 31 + n, N, 600) : k === 1 ? PRE.d : COL.d, rep = end ? firstRepeat(d) : COL.h, stop = end || k === 2 ? rep + 1 : PRE.h + 1;
    const c = k === 0 && !end ? 0 : Math.max(1, Math.round((end ? at(6) : at(k)) * stop)), cnt = {};
    d.slice(0, c).forEach((x) => { cnt[x] = (cnt[x] ?? 0) + 1; });
    const target = k === 1 && !end ? 27 : -1, clash = (k === 2 || end) && c > rep ? d[rep] : -1, cx = (i) => X + (i % cols) * w + w / 2 - 1, cy = (i) => Y + Math.floor(i / cols) * w + w / 2 - 1;
    range(N, (i) => { const o = k === 0 && !end ? seg(at(0), Math.floor(i / cols), rows) : 1, hit = cnt[i];
      g.rect(X + (i % cols) * w, Y + Math.floor(i / cols) * w, w - 2, w - 2, { c: i === clash ? 'red' : i === target ? 'yellow' : hit ? 'blue' : 'soft', fill: hit ? 0.55 : 0.08, w: i === target || i === clash ? 3 : 1, o }); });
    if (c > 0) g.dot([cx(d[c - 1]), cy(d[c - 1])], { r: Math.min(5, w / 4), c: 'ink' });
    if (clash >= 0) cross(g, cx(clash), cy(clash), { s: w / 4 });
    const PX = 216, line = (s, i, o = 1, more = {}) => L(g, s, PX, 80 + i * 28, { size: 14, o, ...more });
    if (k === 0 && !end) { line('output: 6 bits', 0, at(0)); line('64 boxes', 1, during(at(0), 0.3, 1)); line('one box per input', 2, during(at(0), 0.6, 1), { c: 'soft', size: 13 }); }
    else if (k === 1 && !end) { line('goal: the ringed box', 0); line(`tries: ${c}`, 1, 1, { bold: true }); line('chance 1/64 each', 2, 1, { c: 'soft', size: 13 }); if (cnt[27]) line(`hit on try ${c}`, 3, 1, { c: 'yellow', bold: true }); }
    else { line(end ? `${N} boxes` : 'goal: any two alike', 0); line(`tries: ${c}`, 1, 1, { bold: true }); line(`pairs: ${(c * (c - 1)) / 2}`, 2, 1, { c: 'soft', size: 13 }); if (clash >= 0) line(`repeat on try ${rep + 1}`, 3, 1, { c: 'red', bold: true }); if (end) g.tex(`\\sqrt{${N}} \\approx ${Math.sqrt(N).toFixed(1)}`, [PX + 40, 80 + 4 * 28], { size: 14 }); }
  } else if (k === 3) {
    const X0 = 56, Y0 = 250, sx = 4, sy = 180, upto = Math.max(2, Math.round(at(3) * 80));
    g.line([[X0, Y0], [X0 + 320, Y0]], { c: 'soft', w: 1.5 }); g.line([[X0, Y0], [X0, Y0 - sy]], { c: 'soft', w: 1.5 }); g.line([[X0, Y0 - sy / 2], [X0 + 320, Y0 - sy / 2]], { c: 'soft', w: 1, o: 0.5 });
    [0, 20, 40, 60, 80].forEach((j) => T(g, j, X0 + j * sx, Y0 + 14, { size: 11, c: 'soft' })); T(g, 'tries', X0 + 160, Y0 + 32, { size: 12, c: 'soft' });
    R(g, '1', X0 - 6, Y0 - sy, { size: 11, c: 'soft' }); R(g, '½', X0 - 6, Y0 - sy / 2, { size: 11, c: 'soft' }); R(g, '0', X0 - 6, Y0, { size: 11, c: 'soft' });
    g.line(range(upto + 1, (j) => [X0 + j * sx, Y0 - pcol(j) * sy]), { c: 'red', w: 3 }); g.line(range(upto + 1, (j) => [X0 + j * sx, Y0 - ppre(j) * sy]), { c: 'blue', w: 3 });
    if (upto >= 10) { g.dot([X0 + 10 * sx, Y0 - pcol(10) * sy], { r: 5, c: 'red' }); L(g, 'about 10', X0 + 10 * sx + 10, Y0 - pcol(10) * sy + 14, { size: 12, c: 'red' }); }
    if (upto >= 44) { g.dot([X0 + 44 * sx, Y0 - ppre(44) * sy], { r: 5, c: 'blue' }); L(g, 'about 44', X0 + 44 * sx + 8, Y0 - ppre(44) * sy + 16, { size: 12, c: 'blue' }); }
    L(g, 'any two alike', X0 + 24 * sx + 10, Y0 - sy - 8, { size: 12, c: 'red', o: c01((upto - 18) / 6) }); T(g, 'hit one box', X0 + 64 * sx, 112, { size: 12, c: 'blue', o: c01((upto - 58) / 6) });
    T(g, 'even odds', X0 + 290, Y0 - sy / 2 - 10, { size: 11, c: 'soft' });
    g.tex('k \\text{ tries make } k(k-1)/2 \\text{ pairs}', [250, 24], { size: 14 });
  } else {
    const o = (i) => (k === 4 ? seg(at(4), i, 3) : 1);
    T(g, 'an n-bit hash', 200, 20, { size: 14, bold: true, c: 'soft' });
    box(g, '', 20, 36, 170, 100, { c: 'blue', o: o(0) }); T(g, 'hit one given value', 105, 54, { size: 13, o: o(0) }); g.tex('2^{n}', [105, 86], { size: 22, o: o(0) }); g.tex('\\text{SHA-256: } 2^{256}', [105, 118], { size: 13, o: o(1) });
    box(g, '', 210, 36, 170, 100, { c: 'red', o: o(0) }); T(g, 'any two alike', 295, 54, { size: 13, o: o(0) }); g.tex('2^{n/2}', [295, 86], { size: 22, o: o(0) }); g.tex('\\text{SHA-256: } 2^{128}', [295, 118], { size: 13, o: o(1) });
    T(g, 'so collisions are always found first', 200, 156, { size: 13, c: 'soft', o: o(2) });
    if (k === 5) { const p = (i) => seg(at(5), i, 3);
      box(g, 'a vendor\'s own file', 20, 178, 170, 32, { size: 12, o: p(0) }); box(g, 'her own contract', 210, 178, 170, 32, { size: 12, o: p(0) });
      T(g, 'the attacker must match it', 105, 226, { size: 12, c: 'soft', o: p(1) }); T(g, 'she writes both versions', 295, 226, { size: 12, c: 'soft', o: p(1) });
      g.tex('\\text{second preimage: } 2^{n}', [105, 252], { size: 13, o: p(1) }); g.tex('\\text{collision: } 2^{n/2}', [295, 252], { size: 13, o: p(1) });
      T(g, 'who writes the inputs decides', 200, 284, { size: 13, bold: true, c: 'yellow', o: p(2) }); }
  }
});

// ---------- 14.2 Walking back a Merkle-Damgard collision
const U = 37, V = 58, W = 11, H0 = 17, VI = range(101).find((z) => (V * z) % 101 === 1), fmd = (h, x) => md(U * h + V * x + W, 101);
const chain = (M, s = H0) => M.reduce((a, x) => [...a, fmd(a.at(-1), x)], [s]);
const mdPair = (seed, meet) => { const r = seeded(seed), rnd = () => Math.floor(r() * 101); for (;;) { const X = [rnd(), rnd(), rnd(), 3], Y = [...X]; for (let j = 0; j < meet - 1; j++) Y[j] = rnd(); const a = chain(X), b0 = chain(Y.slice(0, meet - 1)); if (range(meet - 1, (j) => j + 1).some((j) => b0[j] === a[j])) continue; Y[meet - 1] = md((a[meet] - U * b0[meet - 1] - W) * VI, 101); return { X, Y, a, b: chain(Y) }; } };
const DEMO = mdPair(5, 2);
const walkBack = film('Walking back from equal digests', [
  'In Merkle-Damgard each block $x_j$ goes into $f$ with the chaining value. Here $M$ and $M\'$ differ, yet end on the same digest.',
  ['The last block holds the length. Had the lengths differed, the last calls to $f$ would have different inputs and one output: a collision of $f$ at once.', 4],
  ['Here the lengths agree, so walk back from the digest. At block 4 the inputs agree, so the chaining values before it agree too.', 4],
  ['At block 2 the inputs differ but the outputs agree. That pair is a collision of $f$.', 3],
  'Such a block must exist: if the inputs agreed all the way back, every block would agree and $M$ would equal $M\'$.',
  ['Davies-Meyer builds $f$ from a block cipher keyed by the block, and feeds the chaining value forward: $f(h, x) = E_x(h) \\oplus h$. SHA-2 does this with addition in place of $\\oplus$.', 4],
  'Choose where the two messages meet and draw another pair. The walk back always stops at a collision of $f$.',
], [slide('m', 'they meet at block', 2, 3, 2), slide('s', 'draw', 1, 20, 1)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0;
  if (k === 5 && !end) {
    const ff = at(5);
    T(g, 'Davies-Meyer', 200, 24, { size: 15, bold: true });
    box(g, 'h', 20, 120, 50, 40, { c: 'blue', size: 16 }); arrow(g, [70, 140], [148, 140]); box(g, 'E', 150, 116, 70, 48, { c: 'yellow', bold: true, size: 18 });
    box(g, 'x', 165, 52, 40, 30, { size: 15 }); arrow(g, [185, 82], [185, 114]); L(g, 'key', 212, 67, { size: 12, c: 'soft' });
    arrow(g, [220, 140], [276, 140]); g.circle([290, 140], 12, { c: 'ink', w: 2 }); T(g, '⊕', 290, 140, { size: 16 }); arrow(g, [302, 140], [334, 140]); box(g, 'f(h, x)', 336, 124, 58, 32, { c: 'green' });
    g.line(partial([[45, 160], [45, 214], [290, 214], [290, 154]], ff), { c: 'green', w: 3 });
    T(g, 'fed forward', 168, 230, { size: 12, c: 'green', o: during(ff, 0.3, 1) });
    g.tex('\\text{without it: } h = E_x^{-1}(\\text{target}) \\text{ in one step}', [200, 268], { size: 14, o: during(ff, 0.5, 1) });
    return;
  }
  const meet = end ? v.m : 2, P = end ? mdPair(v.s, v.m) : DEMO, hx = (j) => 8 + j * 84, fx = (j) => 73 + (j - 1) * 84;
  const walk = end ? 4 - during(at(6), 0.15, 0.75) * (4 - meet) : k === 2 ? 4 - at(2) * (4 - meet) : k >= 3 ? meet : null;
  [{ y: 92, by: 40, M: P.X, h: P.a, name: 'M' }, { y: 178, by: 232, M: P.Y, h: P.b, name: "M'" }].forEach(({ y, by, M, h, name }, ri) => {
    g.tex(name, [10, by + 14], { size: 16, align: 'left', o: at(0) });
    range(5, (j) => box(g, String(h[j]), hx(j), y, 46, 30, { mono: true, c: j === 4 ? 'green' : 'blue', o: k === 0 && !end ? seg(at(0), j, 5) : 1 }));
    range(4, (jj) => { const j = jj + 1, o = k === 0 && !end ? seg(at(0), j, 5) : 1, cx = fx(j), cy = y + 15;
      box(g, j === 4 ? 'len 3' : String(M[jj]), cx - 19, by, 38, 28, { mono: true, size: j === 4 ? 11 : 13, c: P.X[jj] !== P.Y[jj] ? 'yellow' : 'soft', o });
      g.circle([cx, cy], 11, { c: 'ink', w: 1.5, o }); T(g, 'f', cx, cy, { size: 12, o }); link(g, [hx(j - 1) + 46, cy], [cx - 11, cy], { w: 1.5, o }); link(g, [cx + 11, cy], [hx(j), cy], { w: 1.5, o });
      arrow(g, [cx, ri ? by : by + 28], [cx, ri ? cy + 12 : cy - 12], { w: 1.5, o }); });
  });
  const ring = (pos, c, o = 1) => { const x = 73 + (pos - 1) * 84; g.circle([x, 107], 17, { c, w: 3, o }); g.circle([x, 193], 17, { c, w: 3, o }); };
  const status = (s, o = 1, c = 'ink') => T(g, s, 200, 150, { size: 13, c, o });
  const coll = () => g.tex(`f(${P.a[meet - 1]}, ${P.X[meet - 1]}) = f(${P.b[meet - 1]}, ${P.Y[meet - 1]}) = ${P.a[meet]} \\text{: a collision of } f`, [200, 150], { size: 14, c: 'red', o: end ? during(at(6), 0.75, 1) : k === 3 ? during(at(3), 0.2, 1) : 1 });
  if (k === 0 && !end) { status('two messages, one digest', during(at(0), 0.6, 1)); T(g, '=', hx(4) + 23, 150, { size: 20, bold: true, c: 'green', o: during(at(0), 0.8, 1) }); }
  else if (k === 1 && !end) { [36, 228].forEach((y) => g.rect(fx(4) - 23, y, 46, 36, { c: 'yellow', fill: 0, w: 2 + at(1) * 2, o: at(1) })); status('lengths 3 and 3: equal, so walk back', during(at(1), 0.4, 1)); }
  else if (walk !== null) {
    const pos = Math.round(walk); ring(walk, walk - meet < 0.5 ? 'red' : 'yellow');
    if (k === 4 && !end) { ring(meet - at(4) * (meet - 1), 'soft', 0.5); status('agreeing all the way back would mean M = M′', at(4), 'soft'); }
    else if (pos > meet) status(`block ${pos}: inputs agree, step back`);
    else coll();
  }
});

// ---------- 14.6 The sponge
const sponge = film('The sponge: rate and capacity', [
  'A sponge keeps a large state, split in two: the rate $r$, which meets the data, and the capacity $c$, which never does.',
  ['Absorbing: each message block is XORed into the rate, then the permutation $f$ stirs the whole state.', 4],
  ['Squeezing: output is read from the rate, with $f$ applied again whenever more is wanted.', 3],
  ['The capacity is never shown. Seeing the output leaves $c$ bits of state unknown, so there is no length extension.', 3],
  ['Two inputs whose states agree in the capacity can be made to collide. Such a pair costs about $2^{c/2}$, so collisions cost $\\min(2^{c/2}, 2^{n/2})$.', 4],
  ['SHA3-256 has a 1600-bit state with $c = 512$. SHA3-512 has $c = 1024$: safer, but its rate, and so its speed, is lower.', 4],
  'Choose the capacity and the output length.',
], [slide('c', 'capacity c', 128, 1536, 512, 64), slide('n', 'output bits n', 128, 512, 256, 32)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, b = 1600, c = end ? v.c : k === 5 ? mix(512, 1024, during(at(5), 0.2, 0.8)) : 512, n = end ? v.n : 256;
  const top = 56, H = 190, ry = top + (H * (b - c)) / b, Sx = [20, 130, 240, 350], o0 = (i) => (k === 0 && !end ? seg(at(0), i, 4) : 1), rm = (top + ry) / 2, cm = (ry + top + H) / 2;
  Sx.forEach((x, i) => { const o = o0(i); g.rect(x, top, 26, ry - top, { c: 'blue', fill: 0.35, w: 1.5, o }); g.rect(x, ry, 26, top + H - ry, { c: 'soft', fill: 0.2, w: 1.5, o }); T(g, 'r', x + 13, rm, { size: 13, bold: true, o }); if (top + H - ry >= 14) T(g, 'c', x + 13, cm, { size: 13, bold: true, o });
    if (k === 3 || k === 4) g.rect(x - 2, ry - 2, 30, top + H - ry + 4, { c: 'yellow', fill: 0, w: 1 + 2 * at(k), o: at(k) }); });
  const absorb = end ? at(6) : k >= 1 ? (k === 1 ? at(1) : 1) : 0, squeeze = end ? at(6) : k >= 2 ? (k === 2 ? at(2) : 1) : 0;
  [0, 1, 2].forEach((i) => { const x = Sx[i] + 26, fxl = x + 30, fxr = Sx[i + 1] - 8, o = o0(i + 1), lit = i < 2 ? c01(absorb * 2 - i) : c01(squeeze * 2 - 1);
    if (i < 2) { g.circle([x + 15, rm], 9, { c: 'ink', w: 1.5, o }); T(g, '⊕', x + 15, rm, { size: 13, o }); link(g, [x, rm], [x + 6, rm], { w: 1.5, o }); link(g, [x + 24, rm], [fxl, rm], { w: 1.5, o });
      const drop = c01(absorb * 2 - i); box(g, `m${'₁₂'[i]}`, x + 3, 14, 24, 22, { size: 12, c: 'yellow', o: Math.max(o * 0.35, drop) }); arrow(g, [x + 15, 36], [x + 15, mix(36, rm - 10, drop)], { w: 1.5, c: 'yellow', o: drop }); }
    else link(g, [x, rm], [fxl, rm], { w: 1.5, o });
    link(g, [x, cm], [fxl, cm], { w: 1.5, o }); g.rect(fxl, top, fxr - fxl, H, { c: 'green', fill: 0.1 + 0.3 * lit, w: 1.5, o }); T(g, 'f', (fxl + fxr) / 2, top + H / 2, { size: 16, bold: true, o }); link(g, [fxr, rm], [Sx[i + 1], rm], { w: 1.5, o }); link(g, [fxr, cm], [Sx[i + 1], cm], { w: 1.5, o }); });
  [2, 3].forEach((i, j) => { const f = c01(squeeze * 2 - j); arrow(g, [Sx[i] + 13, top - 2], [Sx[i] + 13, mix(top - 2, 34, f)], { c: 'blue', w: 2, o: f }); T(g, `z${'₁₂'[j]}`, Sx[i] + 13, 22, { size: 13, c: 'blue', o: f }); });
  T(g, 'absorb', 100, 264, { size: 12, c: 'soft', o: o0(1) }); T(g, 'squeeze', 320, 264, { size: 12, c: 'soft', o: o0(3) });
  if (k === 0 && !end) g.tex('b = r + c = 1600', [200, 288], { size: 14, o: during(at(0), 0.5, 1) });
  else if (k === 3 && !end) T(g, 'the capacity is never output', 200, 288, { size: 13, c: 'yellow', o: at(3) });
  else if (k === 4 && !end) g.tex('\\text{collisions: } \\min(2^{c/2}, 2^{n/2})', [200, 288], { size: 14, o: at(4) });
  else if (k === 5 && !end) { const cc = Math.round(c / 64) * 64; T(g, `rate ${b - cc}, capacity ${cc}: ${cc / 2} bits against collisions`, 200, 288, { size: 13 }); }
  else if (end) g.tex(`r = ${b - c} \\text{: collision } 2^{${Math.min(c, n) / 2}}, \\text{ preimage } 2^{${Math.min(c / 2, n)}}`, [200, 288], { size: 14 });
});

// ---------- 14.3 Commitments
const BID = 6, NON = 0xB7, CN = mixHash(BID, -1), CR = mixHash(BID, NON);
if (range(256).some((r) => mixHash(3, r) === CR) || range(8).filter((i) => mixHash(i + 1, -1) === CN).length !== 1) throw new Error('14.3: the toy hash no longer gives a clean example');
const commit = film('Sealing a bid with a hash', [
  'Alice wants to fix her bid now and show it later. She publishes $c = H(m \\| r)$ and keeps $m$ and the random nonce $r$.',
  ['Without the nonce, $c = H(m)$ hides nothing: Bob hashes all 8 possible bids and one of them matches.', 4],
  ['With a random 8-bit nonce each bid has 256 possible commitments, and Bob\'s 8 hashes miss. A 256-bit nonce leaves him nothing.', 3],
  ['To open, Alice reveals $m$ and $r$. Bob recomputes $H(m \\| r)$ and compares it with $c$.', 3],
  ['To claim bid 3 instead, Alice needs $r\'$ with $H(3 \\| r\') = c$. That would be a collision of $H$, so the commitment binds her.', 4],
  ['The nonce must have a fixed length. Otherwise ab with nonce cd and a with nonce bcd hash the very same string.', 3],
  'Choose the nonce length and watch Bob try 24 guesses of bid and nonce.',
], [slide('b', 'nonce bits', 0, 5, 2)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0;
  if (end) {
    const bits = v.b, cols = 2 ** bits, cells = 8 * cols, cw = 300 / cols, X = 80, Y = 54, mine = (BID - 1) * cols + (NON % cols), order = perm(cells, 17 + bits), tries = Math.min(24, cells), done = Math.round(at(6) * tries), seen = new Set(order.slice(0, done));
    T(g, cols === 1 ? 'no nonce: one cell a bid' : `${cols} nonces a bid`, 230, 36, { size: 12, c: 'soft' });
    range(8, (i) => { R(g, `bid ${i + 1}`, X - 8, Y + i * 22 + 10, { size: 11, c: 'soft' }); range(cols, (j) => { const id = i * cols + j, hit = seen.has(id); g.rect(X + j * cw, Y + i * 22, cw - 1.5, 20, { c: id === mine ? (hit ? 'green' : 'yellow') : hit ? 'blue' : 'soft', fill: hit ? 0.55 : 0.08, w: id === mine ? 2.5 : 1 }); }); });
    const found = seen.has(mine);
    T(g, `Bob has tried ${done} of ${cells}`, 200, 250, { size: 13 }); T(g, found ? 'found Alice\'s bid' : `chance he finds it: ${Math.round((100 * tries) / cells)}%`, 200, 276, { size: 13, bold: true, c: found ? 'red' : 'green' }); if (found) cross(g, 330, 276);
    return;
  }
  const nonce = k >= 2;
  box(g, '', 14, 34, 120, 76, { c: 'yellow', o: at(0) }); T(g, 'Alice', 74, 48, { size: 13, bold: true, o: at(0) }); T(g, `bid m = ${BID}`, 74, 70, { size: 13, mono: true, o: at(0) }); if (nonce) T(g, `nonce r = ${hex(NON, 2)}`, 74, 92, { size: 13, mono: true });
  const cval = nonce ? CR : CN, sent = k === 0 ? during(at(0), 0.3, 1) : 1;
  arrow(g, [136, 72], [mix(136, 262, sent), 72], { c: 'ink', w: 2, o: sent }); T(g, `c = ${hex(cval, 4)}`, 200, 58, { size: 13, mono: true, o: sent });
  T(g, 'Bob', 330, 48, { size: 13, bold: true, o: at(0) }); box(g, hex(cval, 4), 296, 60, 68, 26, { mono: true, c: 'blue', o: sent });
  if (k === 1 || k === 2) range(8, (i) => { const o = k === 1 ? seg(at(1), i, 8) : 1, y = 118 + i * 20, h = mixHash(i + 1, -1), match = h === CN && k === 1; T(g, `H(${i + 1}) = ${hex(h, 4)}`, 330, y, { size: 12, mono: true, c: match ? 'red' : 'ink', o }); if (match) tickMark(g, 270, y, { o, c: 'red' }); if (k === 2) cross(g, 270, y, { s: 4, o: seg(at(2), i, 8) }); });
  if (k === 1) T(g, 'bid 6 found', 140, 200, { size: 13, bold: true, c: 'red', o: during(at(1), 0.8, 1) });
  if (k === 2) { T(g, 'H(i ‖ r): 256 values a bid', 140, 160, { size: 12, c: 'soft', o: at(2) }); T(g, 'no row matches', 140, 190, { size: 13, bold: true, c: 'green', o: during(at(2), 0.6, 1) }); }
  if (k === 3) { const f = at(3); arrow(g, [136, 104], [mix(136, 290, f), mix(104, 164, f)], { c: 'yellow', w: 2 }); L(g, `opens: m = ${BID}, r = ${hex(NON, 2)}`, 20, 150, { size: 12, mono: true, o: f });
    T(g, `H(${BID} ‖ ${hex(NON, 2)}) = ${hex(CR, 4)}`, 300, 180, { size: 13, mono: true, o: during(f, 0.4, 1) }); tickMark(g, 300, 214, { o: during(f, 0.7, 1) }); T(g, 'matches c', 300, 238, { size: 12, c: 'green', o: during(f, 0.7, 1) }); }
  if (k === 4) { const rr = Math.min(255, Math.floor(at(4) * 256)), h = mixHash(3, rr);
    T(g, 'Alice tries to open as bid 3', 140, 140, { size: 12, c: 'soft' }); T(g, `H(3 ‖ ${hex(rr, 2)}) = ${hex(h, 4)}`, 300, 160, { size: 13, mono: true }); cross(g, 300, 190, { s: 5 }); T(g, `≠ ${hex(CR, 4)}`, 300, 214, { size: 12, mono: true, c: 'red' });
    T(g, 'a match would be a collision of H', 200, 270, { size: 13, o: during(at(4), 0.5, 1) }); }
  if (k === 5) { const close = at(5), row = (y, a, bb) => { [...a].forEach((ch, i) => box(g, ch, 130 + i * 30, y, 26, 26, { mono: true, c: 'yellow' })); [...bb].forEach((ch, i) => box(g, ch, 130 + (a.length + i) * 30 + mix(30, 0, close), y, 26, 26, { mono: true, c: 'blue' })); const sx = 128 + a.length * 30 + mix(15, 0, close); g.line([[sx, y - 8], [sx, y + 34]], { c: 'ink', w: 2.5 }); };
    row(140, 'ab', 'cd'); row(190, 'a', 'bcd'); g.tex('m \\| r', [20, 153], { size: 13, align: 'left' }); g.tex("m' \\| r'", [20, 203], { size: 13, align: 'left' }); T(g, 'nonce starts at the bar', 330, 120, { size: 11, c: 'soft' });
    T(g, 'one string, two openings', 200, 250, { size: 13, bold: true, c: 'red', o: during(close, 0.6, 1) }); }
});

// ---------- 14.4 Salts and rainbow chains
const hstr = (s, salt = 0) => [...s].reduce((h, ch) => mixHash(h, ch.charCodeAt(0) + 256 * salt), 7);
const USERS = [['ann', 'tulip', 0x3A], ['bob', 'mango42', 0x91], ['cy', 'qwerty', 0x5E], ['dee', 'tulip', 0xC4]];
const RB = (() => { const starts = [3, 20, 25, 41]; for (let c = 5; c < 97; c++) for (let a = 1; a < 48; a++) {
  const Hf = (p) => md(p * p + c, 97), Rf = (i, h) => md(h + a * i, 48), rows = starts.map((s) => { const P = [s], hs = [null]; for (let i = 1; i <= 3; i++) { hs.push(Hf(P[i - 1])); P.push(Rf(i, hs[i])); } return { P, hs }; }), ends = rows.map((r) => r.P[3]);
  if (new Set(ends).size < 4) continue;
  const look = (y) => { const tries = []; for (let jj = 3; jj >= 1; jj--) { let p = Rf(jj, y); for (let i = jj + 1; i <= 3; i++) p = Rf(i, Hf(p)); const ci = ends.indexOf(p); tries.push({ jj, end: p, ci }); if (ci >= 0) { let x = rows[ci].P[0]; for (let i = 1; i < jj; i++) x = Rf(i, Hf(x)); return { tries, ok: Hf(x) === y, ci, jj, pw: x }; } } return { tries, ok: false }; };
  if (rows.every((r, ci) => [1, 2, 3].every((j) => { const L2 = look(r.hs[j]); return L2.ok && L2.ci === ci && L2.jj === j; }))) return { c, a, rows, look }; } return null; })();
const rainbow = film('Salts, and chains that store only their ends', [
  'A leaked table of unsalted password hashes. Equal passwords give equal hashes, so ann and dee give themselves away.',
  ['An attacker hashes one guess once and compares it with every row. One pass of a word list tests all users at once.', 3],
  ['With a different salt for each user, equal passwords hash differently. Each guess must now be hashed once for every user.', 3],
  [`A rainbow table precomputes chains: hash, reduce to a new password with $R_i$, repeat. Here $H(p) = p^2 + ${RB.c} \\bmod 97$ on passwords 0 to 47. Only starts and ends are kept.`, 4],
  ['A stolen hash: try it as the last hash of a chain, then the one before, until a chain end turns up. Then rebuild that chain from its start.', 5],
  'Salts defeat tables too, as each salt would need its own. Slow, memory-hard hashes such as Argon2id make every single guess expensive.',
  'Choose a chain and a place in it. The lookup finds the password.',
], [slide('ci', 'chain', 1, 4, 2), slide('j', 'hash number', 1, 3, 2)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0;
  if (k <= 2 && !end) {
    const salted = k === 2, sh = salted ? at(2) : 0;
    L(g, 'user', 20, 40, { size: 12, c: 'soft' }); if (salted) T(g, 'salt', 140, 40, { size: 12, c: 'soft', o: sh }); T(g, 'stored hash', 225, 40, { size: 12, c: 'soft' });
    USERS.forEach(([u, p, s], i) => { const y = 58 + i * 40, o = k === 0 ? seg(at(0), i, 4) : 1, h = sh > 0.5 ? hstr(p, s) : hstr(p);
      L(g, u, 20, y + 13, { size: 14, o }); if (salted) box(g, hex(s, 2), 120, y, 40, 26, { mono: true, size: 12, o: sh }); box(g, hex(h, 4), 190, y, 70, 26, { mono: true, c: p === 'tulip' && sh <= 0.5 ? 'red' : 'blue', o });
      if (p === 'tulip' && k === 0) T(g, 'same', 290, y + 13, { size: 12, c: 'red', o: during(at(0), 0.75, 1) }); });
    if (k >= 1) { box(g, 'guess: tulip', 290, 230, 100, 28, { size: 12, c: 'yellow' }); USERS.forEach(([, p], i) => { const y = 71 + i * 40, f = k === 1 ? during(at(1), i * 0.15, i * 0.15 + 0.4) : 1; arrow(g, [300, 228], [mix(300, 264, f), mix(228, y, f)], { c: 'yellow', w: 1.5, o: f });
      if (k === 1 && p === 'tulip') tickMark(g, 358, y, { o: during(at(1), 0.6, 1) }); if (k === 2 && p === 'tulip') tickMark(g, 358, y, { o: during(sh, 0.8, 1) }); }); }
    if (k === 2) T(g, `hashes per guess: ${1 + Math.round(sh * 3)}`, 120, 228, { size: 13, bold: true });
    return;
  }
  if (k === 5 && !end) {
    const p = (i) => seg(at(5), i, 3);
    box(g, 'salted: one table for every salt', 40, 60, 320, 40, { size: 14, o: p(0) }); box(g, 'memory-hard: each guess fills memory', 40, 130, 320, 40, { size: 14, o: p(1) });
    T(g, 'Argon2id, scrypt, bcrypt; never plain SHA-256', 200, 220, { size: 13, c: 'soft', o: p(2) }); return;
  }
  const ci = end ? v.ci - 1 : 1, j = end ? v.j : 2, y = RB.rows[ci].hs[j], res = RB.look(y), t = end ? at(6) : k === 4 ? at(4) : 0, nLines = res.tries.length + 1, X = (i) => 14 + i * 54;
  const heads = ['start', 'h₁', 'P₁', 'h₂', 'P₂', 'h₃', 'end'], ops = ['H', 'R₁', 'H', 'R₂', 'H', 'R₃'];
  heads.forEach((h, i) => T(g, h, X(i) + 20, 24, { size: 11, c: 'soft', o: at(3) || 1 })); ops.forEach((s, i) => T(g, s, X(i) + 47, 24, { size: 11, c: 'yellow' }));
  const fadeMid = k === 3 && !end ? 1 - 0.75 * during(at(3), 0.6, 1) : 0.25, rebuild = c01(t * nLines - (nLines - 1));
  RB.rows.forEach((r, ri) => { const vals = [r.P[0], r.hs[1], r.P[1], r.hs[2], r.P[2], r.hs[3], r.P[3]], yy = 40 + ri * 36, ro = k === 3 && !end ? seg(at(3), ri, 4) * 2 : 1;
    vals.forEach((x, i) => { const kept = i === 0 || i === 6, back = ri === res.ci && !kept && i < 2 * res.jj, o = Math.min(1, ro) * (kept ? 1 : back ? Math.max(fadeMid, rebuild) : fadeMid); box(g, String(x), X(i), yy, 40, 26, { mono: true, size: 12, c: kept ? 'blue' : ri === res.ci && i === 2 * res.jj - 1 && rebuild > 0 ? 'green' : 'soft', o, w: kept ? 2 : 1 }); if (i) arrow(g, [X(i) - 13, yy + 13], [X(i) - 2, yy + 13], { w: 1.2, o: o * 0.8 }); }); });
  if (k === 3 && !end) T(g, 'only start and end are stored', 200, 200, { size: 13, c: 'yellow', o: during(at(3), 0.6, 1) });
  if (k === 4 || end) {
    L(g, `stolen hash y = ${y}`, 20, 192, { size: 13, bold: true });
    res.tries.forEach((tr, i) => { const o = c01(t * nLines - i), yy = 214 + i * 22, path = tr.jj === 3 ? `R₃(${y})` : tr.jj === 2 ? `R₂, H, R₃` : 'R₁, H, R₂, H, R₃';
      L(g, `as h${'₁₂₃'[tr.jj - 1]}: ${path} → ${tr.end}${tr.ci >= 0 ? `, end of row ${tr.ci + 1}` : ', no end'}`, 20, yy, { size: 12, o }); if (tr.ci >= 0) tickMark(g, 372, yy, { o, s: 5 }); else cross(g, 372, yy, { o, s: 4 }); });
    L(g, `rebuild row ${res.ci + 1}: H(${res.pw}) = ${y}, so the password is ${res.pw}`, 20, 214 + res.tries.length * 22, { size: 12, c: 'green', bold: true, o: rebuild });
  }
});

// ---------- 14.5 Passkeys against a relay
const LANE = { a: 50, b: 150, r: 255, s: 350 }, SITES = ['bank.example', 'bank-login.example', 'bank.example.co', 'bamk.example'];
const msg = (g, from, to, y, s, f, c = 'ink') => { if (f <= 0) return; const x1 = LANE[from], x2 = LANE[to], d = Math.sign(x2 - x1); arrow(g, [x1 + d * 4, y], [mix(x1 + d * 4, x2 - d * 4, f), y], { c, w: 2 }); T(g, s, (x1 + x2) / 2, y - 10, { size: 11, c, o: f }); };
const passkey = film('Why a passkey cannot be phished', [
  'Registering at bank.example, the authenticator makes a key pair for that site. The site stores only the public key.',
  ['At login the site sends a fresh challenge. The browser wraps it with the origin read from its own address bar.', 4],
  ['The authenticator signs the hash of that client data. The site checks the signature, the challenge and the origin.', 4],
  ['Now the user is lured to Eve\'s relay at bank-login.example. It fetches a real challenge and passes it on.', 3],
  ['The browser writes the origin it is really on, bank-login.example. The authenticator holds no key for that site and signs nothing.', 4],
  ['Even a signature would name the wrong origin, and the site reads the origin inside the client data. A leaked database holds only public keys.', 4],
  'Choose where the user really is and follow the login.',
], [slide('w', 'user is at', 0, 3, 1, 1, (x) => ['real site', 'fake 1', 'fake 2', 'fake 3'][x])], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, phish = end ? v.w > 0 : k >= 3, origin = end ? SITES[v.w] : phish ? SITES[1] : SITES[0], ro = end ? (phish ? 1 : 0) : k >= 3 ? (k === 3 ? at(3) : 1) : 0;
  const lanes = [['a', 'authenticator', 1], ['b', 'browser', 1], ['r', 'relay', ro], ['s', 'bank.example', 1]];
  lanes.forEach(([id, name, o]) => { if (o <= 0) return; T(g, name, LANE[id], 12, { size: 12, bold: true, c: id === 'r' ? 'red' : 'ink', o: k === 0 && !end ? at(0) : o }); g.line([[LANE[id], 52], [LANE[id], 256]], { c: 'soft', w: 1, o: 0.5 * o }); });
  const wdt = origin.length * 6.6 + 14; box(g, origin, 150 - wdt / 2, 26, wdt, 20, { mono: true, size: 11, c: phish ? 'red' : 'green', o: k === 0 && !end ? at(0) : 1 });
  if (k === 0 && !end) { key(g, 50, 72, { o: at(0) }); msg(g, 'a', 's', 104, 'public key', during(at(0), 0.3, 0.9), 'blue'); R(g, 'keeps pk only', 342, 130, { size: 11, c: 'blue', o: during(at(0), 0.8, 1) }); return; }
  const stepAt = (i, n) => (end ? c01(at(6) * n - i) : null), data = `9F3A + ${origin}`, dw = data.length * 6.6 + 14;
  const good = [(f) => msg(g, 's', 'b', 76, 'challenge 9F3A', f), (f) => box(g, data, 150 - dw / 2, 92, dw, 24, { mono: true, size: 11, o: f }), (f) => msg(g, 'b', 'a', 146, 'hash(data)', f), (f) => msg(g, 'a', 'b', 176, 'signature', f), (f) => msg(g, 'b', 's', 206, 'signature + data', f), (f) => { tickMark(g, 350, 236, { o: f }); T(g, 'site checks key, challenge, origin', 200, 280, { size: 12, c: 'green', o: f }); }];
  const bad = [(f) => { msg(g, 's', 'r', 76, 'challenge 9F3A', c01(f * 2), 'red'); msg(g, 'r', 'b', 76, 'forwarded', c01(f * 2 - 1), 'red'); }, (f) => box(g, data, 150 - dw / 2, 92, dw, 24, { mono: true, size: 11, c: 'red', o: f }), (f) => msg(g, 'b', 'a', 146, 'hash(data)', f), (f) => { cross(g, 50, 176, { o: f, s: 5 }); L(g, 'no key for', 62, 176, { size: 11, c: 'red', o: f }); L(g, 'this site', 62, 190, { size: 11, c: 'red', o: f }); }];
  if (end) { const S = phish ? bad : good; S.forEach((fn, i) => fn(stepAt(i, S.length))); if (phish) T(g, `origin in the data: ${origin}`, 200, 280, { size: 12, c: 'red', o: c01(at(6) * S.length - S.length + 1) }); return; }
  if (k === 1) { good[0](during(at(1), 0, 0.5)); good[1](during(at(1), 0.5, 1)); }
  if (k === 2) { good[0](1); good[1](1); [2, 3, 4, 5].forEach((i, j) => good[i](seg(at(2), j, 4))); }
  if (k === 3) bad[0](at(3));
  if (k === 4) { bad[0](1); bad[1](during(at(4), 0, 0.4)); bad[2](during(at(4), 0.4, 0.7)); bad[3](during(at(4), 0.7, 1)); }
  if (k === 5) { [0, 1, 2].forEach((i) => bad[i](1)); const f = at(5); msg(g, 'b', 'r', 236, 'if it signed', c01(f * 2), 'soft'); msg(g, 'r', 's', 236, 'signature + data', c01(f * 2 - 1), 'soft'); cross(g, 350, 262, { o: during(f, 0.6, 1) }); T(g, `the site reads the origin: ${origin}`, 190, 288, { size: 12, c: 'red', o: during(f, 0.6, 1) }); }
});

// ---------- 15.1 The CBC-MAC splice
const E15 = perm(16, 5), cbcRun = (iv, B) => B.reduce((a, x) => [...a, E15[a.at(-1) ^ x]], [iv]);
const cbcRow = (g, y, iv, B, p, o = {}) => { const outs = cbcRun(iv, B), step = B.length === 3 ? 118 : 150;
  box(g, hex(iv), 6, y - 13, 30, 26, { mono: true, c: o.ivc ?? 'soft' }); T(g, 'IV', 21, y + 24, { size: 11, c: 'soft' });
  B.forEach((x, j) => { const f = c01(p - j); if (f <= 0) return; const cx = 52 + j * step, out = during(f, 0.5, 1), prev = j ? 52 + (j - 1) * step + 92 : 36, lab = o.label?.(j);
    box(g, lab ?? hex(x), cx - 17, y - 50, 34, 24, { mono: true, size: lab ? 11 : 13, c: o.bc?.(j) ?? 'blue', o: f }); arrow(g, [cx, y - 26], [cx, y - 12], { w: 1.5, o: f });
    link(g, [prev, y], [cx - 11, y], { w: 1.5, o: f }); g.circle([cx, y], 11, { c: 'ink', w: 1.5, o: f }); T(g, '⊕', cx, y, { size: 13, o: f }); arrow(g, [cx + 11, y], [cx + 20, y], { w: 1.5, o: f });
    box(g, 'E', cx + 20, y - 14, 32, 28, { c: 'yellow', bold: true, o: f }); arrow(g, [cx + 52, y], [cx + 63, y], { w: 1.5, o: out }); box(g, hex(outs[j + 1]), cx + 64, y - 13, 28, 26, { mono: true, c: j === B.length - 1 ? 'green' : 'soft', o: out });
    if (o.note?.(j)) T(g, o.note(j), cx + 8, y + 40, { size: 11, c: 'yellow', o: out }); if (j === B.length - 1) T(g, 'tag', cx + 78, y + 26, { size: 11, c: 'green', o: out }); });
  return outs.at(-1); };
const M1 = 0x6, T1 = E15[M1], LT = E15[E15[1] ^ M1];
const splice = film('Splicing CBC-MAC tags', [
  'CBC-MAC runs the blocks through CBC from a zero IV and keeps only the last output as the tag. Here $E$ is a toy 4-bit cipher.',
  ['Eve asks for the tag of the one-block message $m$ and gets $t = E_k(m)$.', 3],
  ['She appends the block $m \\oplus t$. CBC XORs it with $t$, so $E_k$ sees $m$ again.', 4],
  ['Out comes $t$ once more: a valid tag on a two-block message that nobody tagged.', 2],
  ['Putting the length first breaks the splice: the one-block chain is no longer the start of the two-block one. Encrypting the tag once more (EMAC) or masking the last block (CMAC) also works.', 5],
  ['A random IV sent with the tag is no fix. Eve changes the first block and the IV together: $\\text{IV}\' = \\text{IV} \\oplus m_1 \\oplus m_1\'$.', 4],
  'Choose $m$, with or without the length block, and check the splice.',
], [slide('m', 'm', 0, 15, 6, 1, (x) => hex(x)), slide('l', 'length first', 0, 1, 0, 1, (x) => (x ? 'yes' : 'no'))], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, st = (s, c, o = 1) => T(g, s, 200, 286, { size: 13, bold: true, c, o });
  if (k === 0 && !end) { L(g, 'three blocks, one tag', 6, 84, { size: 12, c: 'soft', o: at(0) }); cbcRow(g, 160, 0, [3, 0xA, 5], at(0) * 3); return; }
  if (k === 5 && !end) {
    const iv = 9, m1 = 4, n1 = 0xC, iv2 = iv ^ m1 ^ n1, f = at(5);
    L(g, 'Eve saw: IV 9, block 4, and its tag', 6, 30, { size: 12, c: 'soft' }); cbcRow(g, 96, iv, [m1], 1);
    L(g, `she sends: IV ${hex(iv2)}, block C, the same tag`, 6, 154, { size: 12, c: 'soft', o: f }); if (f > 0) cbcRow(g, 220, iv2, [n1], f, { ivc: 'yellow', bc: () => 'yellow', note: () => `E sees ${hex(iv2 ^ n1)} again` });
    st(`new IV = 9 ⊕ 4 ⊕ C = ${hex(iv2)}`, 'red', during(f, 0.6, 1)); return;
  }
  const m = end ? v.m : M1, lenFirst = end ? v.l === 1 : k === 4, anim = end || k === 4, p = end ? at(6) : k === 4 ? at(4) : 1;
  const A = lenFirst ? [1, m] : [m], t = cbcRun(0, A).at(-1), B = lenFirst ? [2, m, m ^ t] : [m, m ^ t], tB = cbcRun(0, B).at(-1), lab = (j) => (lenFirst && j === 0 ? 'len 1' : null);
  L(g, lenFirst ? 'asked: length 1, then m' : 'asked: the one block m', 6, 24, { size: 12, c: 'soft' }); cbcRow(g, 90, 0, A, anim ? c01(p * 2) * A.length : k === 1 ? at(1) : A.length, { label: lab });
  if (k >= 2 || end) { const q = anim ? c01(p * 2 - 1) * B.length : k === 2 ? at(2) * B.length : B.length;
    L(g, lenFirst ? 'forged: length 2, m, m ⊕ t' : 'forged: m, then m ⊕ t', 6, 154, { size: 12, c: 'soft' });
    cbcRow(g, 220, 0, B, q, { label: (j) => (lenFirst && j === 0 ? 'len 2' : null), bc: (j) => (j === B.length - 1 ? 'yellow' : 'blue'), note: (j) => (!lenFirst && j === 1 ? `E sees ${hex(t ^ (m ^ t))} = m` : null) });
    const done = anim ? p > 0.9 : k >= 3, o = anim ? during(p, 0.9, 1) : k === 3 ? at(3) : 1;
    if (done) { if (tB === t) { st(`tag ${hex(tB)} = t: forged`, 'red', o); cross(g, 300, 286, { o }); } else { st(`tag ${hex(tB)} ≠ ${hex(t)}: the splice fails`, 'green', o); tickMark(g, 340, 286, { o }); } }
  }
});

// ---------- 15.2 Length extension, and why HMAC nests
const tstep = (s, x) => md(31 * s + x, 251), trun = (s, B) => B.reduce((a, x) => [...a, tstep(a.at(-1), x)], [s]);
const KEY = 76, MSG = [104, 105], PAD = 128, SUF = 33, IPAD = 0x36, OPAD = 0x5C;
const hrow = (g, y, x0, S, names, p, o = {}) => S.forEach((s, i) => { if (o.skip0 && i === 0) return; const f =i === 0 ? Math.min(1, p + 1) : c01(p - (i - 1)); if (f <= 0) return; const x = x0 + i * 54;
  box(g, o.hide?.(i) ? '?' : String(s), x, y, 36, 26, { mono: true, size: 12, c: o.col?.(i) ?? 'blue', o: f }); if (i) { arrow(g, [x - 17, y + 13], [x - 2, y + 13], { w: 1.5, o: f }); T(g, names[i - 1], x - 9, y - 9, { size: 11, c: o.nc?.(i) ?? 'soft', o: f }); } });
const hmacOf = (k, B) => { const inner = trun(0, [k ^ IPAD, ...B, PAD]).at(-1); return { inner, tag: trun(0, [k ^ OPAD, inner, PAD]).at(-1) }; };
const TAG0 = trun(0, [KEY, ...MSG, PAD]).at(-1), HM = hmacOf(KEY, MSG);
const extend = film('Length extension, and why HMAC nests', [
  'Try $H(k \\| m)$ as a tag, with a toy one-byte hash. The key goes in first, then the message and the padding. The tag is the state at the end.',
  ['Eve does not know $k$, but the tag is the whole state. She simply keeps hashing: her suffix, then new padding.', 4],
  ['The server, given $m \\| \\text{pad} \\| 33$, runs the same chain from the start and lands on her value. A forgery without the key.', 4],
  ['HMAC hashes twice: inner $H((k \\oplus \\text{ipad}) \\| m)$, then outer $H((k \\oplus \\text{opad}) \\| \\text{inner})$.', 4],
  ['Eve sees only the outer result. Extending it hashes more after the inner digest, which is not the tag of any message.', 4],
  ['ipad repeats the byte 36 and opad the byte 5C. They differ in four bits of eight, so the two calls run under two different keys.', 3],
  'Choose the construction and Eve\'s suffix, and see whether her guess matches the server.',
], [slide('c', 'construction', 0, 2, 0, 1, (x) => ['k, m', 'm, k', 'HMAC'][x]), slide('s', 'suffix byte', 1, 99, 33)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, st = (s, c, o = 1) => T(g, s, 200, 270, { size: 13, bold: true, c, o });
  if (k <= 2 && !end) {
    const S = trun(0, [KEY, ...MSG, PAD]), E2 = trun(TAG0, [SUF, PAD]);
    g.tex('\\text{Eve\'s view of } H(k \\| m)', [8, 38], { size: 13, align: 'left', c: 'soft' }); hrow(g, 64, 8, S, ['k', '104', '105', 'pad'], k === 0 ? at(0) * 4 : 4, { hide: (i) => i > 0 && i < 4, col: (i) => (i === 4 ? 'green' : 'blue') });
    if (k >= 1) { const p = k === 1 ? at(1) * 2 : 2; hrow(g, 64, 8 + 4 * 54, E2, ['33', 'pad'], p, { skip0: true, col: () => 'yellow', nc: () => 'yellow' }); }
    if (k === 2) { const R2 = trun(0, [KEY, ...MSG, PAD, SUF, PAD]); g.tex('\\text{the server, given } m \\| \\text{pad} \\| 33', [8, 148], { size: 13, align: 'left', c: 'soft' }); hrow(g, 174, 8, R2, ['k', '104', '105', 'pad', '33', 'pad'], at(2) * 6, { col: (i) => (i === 6 ? 'yellow' : 'blue') });
      st(`${R2.at(-1)} = ${E2.at(-1)}: forged`, 'red', during(at(2), 0.85, 1)); }
    return;
  }
  if (k === 5 && !end) {
    [[IPAD, 'ipad 36', 100], [OPAD, 'opad 5C', 150]].forEach(([b, name, y]) => { R(g, name, 92, y + 12, { size: 13, mono: true }); [...bin(b, 8)].forEach((d, i) => box(g, d, 104 + i * 30, y, 26, 26, { mono: true })); });
    range(8, (i) => { const diff = ((IPAD ^ OPAD) >> (7 - i)) & 1; if (diff) g.rect(102 + i * 30, 96, 30, 84, { c: 'yellow', fill: 0, w: 2.5, o: seg(at(5), i, 8) }); });
    T(g, 'they differ in 4 of 8 bits', 220, 214, { size: 14, bold: true, o: during(at(5), 0.7, 1) }); return;
  }
  if (k === 3 || k === 4) {
    const I = trun(0, [KEY ^ IPAD, ...MSG, PAD]), O = trun(0, [KEY ^ OPAD, HM.inner, PAD]), p = k === 3 ? at(3) * 7 : 7;
    g.tex('\\text{inner: } H((k \\oplus \\text{ipad}) \\| m)', [200, 28], { size: 13 }); hrow(g, 56, 8, I, ['k⊕i', '104', '105', 'pad'], Math.min(4, p), { hide: (i) => i > 0 });
    g.tex('\\text{outer: } H((k \\oplus \\text{opad}) \\| \\text{inner})', [200, 128], { size: 13, o: c01(p - 4) }); hrow(g, 156, 8, O, ['k⊕o', 'inner', 'pad'], Math.max(-1, p - 4), { hide: (i) => i > 0 && i < 3, col: (i) => (i === 3 ? 'green' : 'blue') });
    if (k === 4) { const E2 = trun(HM.tag, [SUF, PAD]), real = hmacOf(KEY, [...MSG, PAD, SUF]).tag; hrow(g, 156, 8 + 3 * 54, E2, ['33', 'pad'], at(4) * 2, { skip0: true, col: () => 'yellow', nc: () => 'yellow' });
      st(`Eve gets ${E2.at(-1)}, the real tag is ${real}`, 'green', during(at(4), 0.7, 1)); cross(g, 200, 240, { o: during(at(4), 0.7, 1) }); }
    return;
  }
  const c = v.c, s = v.s, ext = [...MSG, PAD, s];
  const tag = c === 0 ? TAG0 : c === 1 ? trun(0, [...MSG, KEY, PAD]).at(-1) : HM.tag, real = c === 0 ? trun(0, [KEY, ...ext, PAD]).at(-1) : c === 1 ? trun(0, [...ext, KEY, PAD]).at(-1) : hmacOf(KEY, ext).tag, E2 = trun(tag, [s, PAD]);
  L(g, 'Eve extends the tag she saw', 60, 60, { size: 12, c: 'soft' }); hrow(g, 84, 60, E2, [String(s), 'pad'], at(6) * 2, { col: (i) => (i ? 'yellow' : 'green'), nc: () => 'yellow' });
  g.tex(`\\text{server's tag for } m \\| \\text{pad} \\| ${s}`, [60, 158], { size: 13, align: 'left', c: 'soft', o: during(at(6), 0.5, 1) }); box(g, String(real), 60, 176, 36, 26, { mono: true, size: 12, c: 'blue', o: during(at(6), 0.5, 1) });
  const win = real === E2.at(-1), o = during(at(6), 0.8, 1); st(win ? 'equal: the extension is a forgery' : 'different: the extension fails', win ? 'red' : 'green', o); if (win) cross(g, 330, 270, { o }); else tickMark(g, 330, 270, { o });
});

// ---------- 15.3 The order of encryption and MAC
const ORD = ['Encrypt and MAC', 'MAC then encrypt', 'Encrypt then MAC'], PIPE = [['decrypt', 'check tag'], ['decrypt', 'unpad', 'check tag'], ['check tag', 'decrypt', 'unpad']], STOP = [1, 1, 0];
const pipe = (g, y, i, p, more = {}) => { const steps = PIPE[i], stop = STOP[i], bx = (j) => 146 + j * 84, reach = mix(128, bx(stop) + 36, p);
  steps.forEach((s, j) => { const hit = p > 0.95 && j === stop, after = j > stop; box(g, s, bx(j), y - 14, 74, 28, { size: 12, c: hit ? 'red' : j < stop && reach > bx(j) + 36 ? 'yellow' : 'soft', o: after ? 0.35 : 1, w: hit ? 3 : 1.5 }); if (j) arrow(g, [bx(j) - 12, y], [bx(j) - 2, y], { w: 1.5, o: after ? 0.35 : 1 }); });
  g.dot([reach, y + 22], { r: 5, c: 'red', o: more.o ?? 1 }); return bx(stop) + 37; };
const order = film('Encrypt, then MAC', [
  'Three ways to put a cipher and a MAC together. Each row shows what goes on the wire.',
  ['Encrypt-and-MAC tags the plaintext. Send the same message twice and the same tag goes out twice, for anyone to see.', 3],
  ['MAC-then-encrypt makes the receiver decrypt and unpad before it can check. A forged packet reaches the padding code, and its errors or timing leak.', 4],
  ['Encrypt-then-MAC checks the tag over the IV and ciphertext first. A forged packet is thrown out before anything is decrypted.', 3],
  ['Use two independent keys, derived from one master key, and let the tag cover the IV or nonce and any header.', 3],
  'AEAD modes such as GCM and ChaCha20-Poly1305 build this order in: they encrypt, then authenticate the ciphertext and the header, in one call.',
  'Choose the order and send a forged packet.',
], [slide('o', 'order', 0, 2, 2, 1, (x) => ['E&M', 'MtE', 'EtM'][x])], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, Y = [70, 150, 230];
  if (k === 4 && !end) {
    const p = (i) => seg(at(4), i, 3);
    g.tex('k_{\\text{enc}} = \\text{KDF}(K, \\text{enc})', [200, 50], { size: 15, o: p(0) }); g.tex('k_{\\text{mac}} = \\text{KDF}(K, \\text{mac})', [200, 86], { size: 15, o: p(0) });
    row(g, ['header', 'IV', 'C'], 70, 140, 80, 30, { size: 12, o: p(1) }); box(g, 'tag', 312, 140, 60, 30, { c: 'green', o: p(1) });
    g.line([[72, 182], [72, 192], [308, 192], [308, 182]], { c: 'green', w: 2, o: p(2) }); T(g, 'the tag covers all three', 190, 210, { size: 13, c: 'green', o: p(2) }); return;
  }
  if (k === 5 && !end) {
    const p = (i) => seg(at(5), i, 3);
    box(g, 'AEAD', 150, 40, 100, 36, { bold: true, c: 'blue', size: 15, o: p(0) }); T(g, 'GCM, ChaCha20-Poly1305', 200, 104, { size: 13, o: p(0) });
    T(g, 'encrypt, then authenticate C and the header', 200, 150, { size: 13, o: p(1) }); T(g, 'one call, one check before any plaintext', 200, 190, { size: 13, c: 'green', o: p(2) }); return;
  }
  if (end) { L(g, ORD[v.o], 10, 150, { size: 12, bold: true }); const p = during(at(6), 0, 0.7), x = pipe(g, 150, v.o, p), o = during(at(6), 0.75, 1);
    T(g, ['rejected, but only after decrypting forged data', 'the padding error leaks before the tag is checked', 'rejected before anything is decrypted'][v.o], 200, 250, { size: 13, bold: true, c: v.o === 2 ? 'green' : 'red', o }); if (v.o === 1) T(g, 'leak', x, 196, { size: 12, c: 'red', o }); return; }
  ORD.forEach((name, i) => { const dim = (k === 1 && i !== 0) || (k === 2 && i !== 1) || (k === 3 && i !== 2) ? 0.3 : 1, o = (k === 0 ? seg(at(0), i, 3) : 1) * dim; L(g, name, 10, Y[i], { size: 12, bold: true, o }); });
  const packet = (i, o) => { const y = Y[i] - 14; if (i === 0) { box(g, 'Enc(m)', 146, y, 90, 28, { o }); box(g, 'MAC(m)', 242, y, 80, 28, { c: 'green', o }); } else if (i === 1) box(g, 'Enc(m || MAC(m))', 146, y, 176, 28, { o }); else { box(g, 'IV, C = Enc(m)', 146, y, 116, 28, { o }); box(g, 'MAC(IV || C)', 268, y, 110, 28, { c: 'green', o }); } };
  if (k === 0) { [0, 1, 2].forEach((i) => packet(i, seg(at(0), i, 3))); return; }
  if (k === 1) { const f = at(1); [[142, '7A3C', '51F0'], [268, '19D2', '51F0']].forEach(([x, c, t], j) => { const o = j ? during(f, 0.3, 0.8) : 1; box(g, `C ${c}`, x, 56, 62, 28, { mono: true, size: 12, o }); box(g, `T ${t}`, x + 64, 56, 62, 28, { mono: true, size: 12, c: 'red', o, w: 2.5 }); });
    T(g, 'same tag twice: same message', 260, 102, { size: 12, c: 'red', o: during(f, 0.7, 1) }); packet(1, 0.3); packet(2, 0.3); return; }
  packet(0, 0.3);
  if (k === 2) { packet(2, 0.3); const x = pipe(g, Y[1], 1, at(2)); T(g, 'padding error leaks', x, Y[1] + 42, { size: 12, c: 'red', o: during(at(2), 0.9, 1) }); }
  if (k === 3) { packet(1, 0.3); pipe(g, Y[2], 2, at(3)); T(g, 'rejected unread', 183, Y[2] + 44, { size: 12, c: 'green', o: during(at(3), 0.9, 1) }); }
});

// ---------- 15.4 Timing a tag compare
const TRUE = [0xA, 0x3, 0xE, 0x7], NZ = range(4, (j) => range(16, (x) => (seeded(j * 16 + x + 3)() * 2 - 1)));
const timing = film('Timing a tag compare', [
  'The server compares Eve\'s tag with the true one digit by digit and stops at the first difference. Here a toy tag has 4 hex digits.',
  ['Eve tries all 16 values of the first digit. The one that matches makes the compare run one step longer.', 4],
  ['She keeps it and moves to the second digit, then the third.', 4],
  ['That is 16 tries a digit, 64 in all, against $16^4 = 65536$ blind. A real 16-byte tag falls in $256 \\times 16$ tries, not $2^{128}$.', 3],
  ['A constant-time check ORs every $x_i \\oplus y_i$ together and tests once at the end. Every try takes the same time.', 3],
  ['Random delays do not help: Eve averages many timings and the step stands out again. Use the library compare, such as hmac.compare_digest.', 4],
  'Choose the digit Eve is finding, with or without a constant-time compare.',
], [slide('j', 'digit', 1, 4, 1), slide('ct', 'constant time', 0, 1, 0, 1, (x) => (x ? 'yes' : 'no'))], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, base = 266, bx = (x) => 32 + x * 21;
  const j = end ? v.j - 1 : k === 1 ? 0 : k === 2 ? (at(2) < 0.5 ? 1 : 2) : k === 3 ? 3 : k === 4 ? 0 : 1, found = end ? j : k === 2 ? (at(2) < 0.5 ? 1 : 2) : k >= 3 ? Math.min(j, 3) : 0;
  L(g, k === 0 && !end ? 'server holds' : 'true tag', 20, 34, { size: 12, c: 'soft' }); TRUE.forEach((d, i) => box(g, k === 0 && !end ? hex(d) : i < found ? hex(d) : '?', 130 + i * 40, 20, 30, 28, { mono: true, size: 15, c: i < found || (k === 0 && !end) ? 'green' : 'soft' }));
  if (k === 0 && !end) {
    const G = [0xA, 0x3, 0x0, 0x0], pos = at(0) * 2.6; L(g, 'Eve sends', 20, 84, { size: 12, c: 'soft' }); G.forEach((d, i) => box(g, hex(d), 130 + i * 40, 70, 30, 28, { mono: true, size: 15, c: 'yellow' }));
    g.rect(126 + Math.min(pos, 2) * 40, 16, 38, 86, { c: 'ink', fill: 0, w: 2.5 }); range(2, (i) => { if (pos > i + 0.5) tickMark(g, 145 + i * 40, 120, { s: 5 }); }); if (pos > 2.4) { cross(g, 225, 120, { s: 5 }); T(g, 'stops here', 225, 146, { size: 12, c: 'red' }); }
    return;
  }
  const ct = end ? v.ct === 1 : k === 4, morph = k === 4 && !end ? at(4) : ct ? 1 : 0, grow = end ? at(6) : k === 1 ? at(1) : k === 2 ? (at(2) < 0.5 ? during(at(2), 0, 0.45) : during(at(2), 0.5, 0.95)) : k === 3 ? at(3) : 1;
  const nAvg = k === 5 && !end ? Math.round(1 + 999 * at(5) ** 2) : 1000, amp = k === 5 && !end ? 1.6 / Math.sqrt(nAvg) : 0.12;
  range(16, (x) => { const leak = 1 + j + (x === TRUE[j] ? 1 : 0), flat = 1 + 4, tm = mix(leak, flat, morph) + amp * NZ[j][x], h = 20 * tm * grow, top = x === TRUE[j] && morph < 0.5;
    g.rect(bx(x), base - h, 16, h, { c: top ? 'yellow' : 'blue', fill: 0.5, w: 1 }); T(g, hex(x), bx(x) + 8, base + 14, { size: 11, mono: true, c: top ? 'yellow' : 'soft' }); });
  const label = morph > 0.5 ? 'every try takes the same time' : `digit ${j + 1}: ${hex(TRUE[j])} runs one step longer`;
  T(g, label, 200, 76, { size: 13, bold: true, c: morph > 0.5 ? 'green' : 'yellow', o: during(grow, 0.5, 1) });
  if (k === 3 && !end) g.tex(`16 \\times 4 = 64 \\text{ tries, not } 16^4 = 65536`, [200, 104], { size: 14, o: during(at(3), 0.3, 1) });
  if (k === 5 && !end) T(g, `average of ${nAvg} timing${nAvg === 1 ? '' : 's'}`, 200, 104, { size: 13, c: 'soft' });
});

export default { '14.1': birthday, '14.2': walkBack, '14.3': commit, '14.4': rainbow, '14.5': passkey, '14.6': sponge, '15.1': splice, '15.2': extend, '15.3': order, '15.4': timing };
