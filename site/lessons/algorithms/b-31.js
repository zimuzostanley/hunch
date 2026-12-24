// Chapter 31: finding one string in another.
import { clamp, comma, during, lesson, link, mid, mix, now, plate, slide, step, upto, words } from './b-lib.js';

const say = (g, s, o = {}) => mid(g, s, 200, 274, { size: 16, bold: true, c: 'yellow', ...o });
/** A string in boxes. c(i) gives a box its colour, o(i) its strength. */
const strip = (g, s, x0, y, w, { c = () => 'soft', o = () => 1, fill = 0.25, size = Math.min(18, w * 0.7), h = w } = {}) => [...s].forEach((a, i) => { const q = o(i); if (q <= 0) return; g.rect(x0 + i * w + 1, y - h / 2, w - 2, h, { c: c(i), fill, w: 1.2, o: q }); if (a !== '_' && a !== ' ') mid(g, a, x0 + (i + 0.5) * w, y, { size, o: q }); });
const borders = (P) => { const pi = [0, 0]; let k = 0; for (let q = 2; q <= P.length; q++) { while (k && P[k] !== P[q - 1]) k = pi[k]; if (P[k] === P[q - 1]) k++; pi[q] = k; } return pi; };

/** Every comparison of the naive matcher, as [shift, place, agrees]. */
const naive = (T, P) => { const out = []; for (let s = 0; s + P.length <= T.length; s++) for (let j = 0; j < P.length; j++) { const ok = T[s + j] === P[j]; out.push([s, j, ok]); if (!ok) break; } return out; };
const sliding = lesson('One place further, and from the start again', [
  'Where in this text does aab occur? Lay the pattern at the front and compare letter by letter.',
  'As soon as two letters differ, stop. Slide the pattern one place on, and compare again from its first letter.',
  'It can’t slide past the end. So with 9 letters and a pattern of 3 there are $9 - 3 + 1 = 7$ shifts.',
  'Now a nasty text: nothing but a. The pattern is aaab. Three letters agree each time, and only the last one fails.',
  'The waste can be seen in the text. Its letters are read again and again, most of them four times.',
  'So the worst case is $(n - m + 1) \\cdot m$ comparisons. On ordinary text the first letter mostly fails, and it is hardly more than $n$.',
  'Twelve letters a. Choose the length of the pattern, with a b at its end. Which length costs the most?',
], [slide('m', 'pattern length', 1, 12, 4)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 3) { const T = 'aabaacaab', P = 'aab', W = 38, x0 = 200 - 4.5 * W, L = naive(T, P), n = k === 0 ? 3 : L.length, f = k === 2 ? L.length : k === 0 ? at(0) * 3 : 3 + at(1) * (n - 3), i = Math.min(n - 1, Math.floor(f)), [s, j, ok] = L[i], S = k === 2 ? Math.min(6, Math.floor(at(2) * 6.99)) : s;
    strip(g, T, x0, 60, W, { c: (q) => (k < 2 && q === s + j ? (ok ? 'green' : 'red') : 'soft') }); strip(g, P, x0 + S * W, 112, W, { c: (q) => (k === 2 ? 'blue' : q < j ? 'green' : q === j ? (ok ? 'green' : 'red') : 'blue') });
    upto(7).forEach((q) => { const done = k === 2 ? q <= S : L.some(([a, , o], z) => a === q && z <= i && (!o || L[z][1] === 2)), hit = q === 0 || q === 6; if (done) { mid(g, q, x0 + (q + 0.5) * W, 176, { c: hit ? 'green' : 'soft', size: 17, bold: hit }); if (hit) mid(g, 'match', x0 + (q + 0.5) * W, 198, { c: 'green', size: 13 }); } }); if (k !== 0 || at(0) > 0.9) words(g, 'shift', 4, 156, { c: 'soft', size: 13 }); say(g, k === 2 ? '7 shifts: 0 to 6' : `${i + 1} comparisons`); return; }
  if (k === 5) { [['n = 1,000,000', 'm = 1,000', ''], ['worst case', '999,001 · 1,000', 'red'], ['', 'about 1,000,000,000', 'red'], ['usually', 'a little over 1,000,000', 'green']].forEach(([a, b, c], i) => { const o = step(at(5), i, 4), y = 50 + i * 50; words(g, a, 40, y, { size: 17, o }); words(g, b, 170, y, { size: 17, c: c || 'ink', o }); }); return; }
  const m = k === 6 ? Math.round(v.m) : 4, n = k === 6 ? 12 : 10, T = 'a'.repeat(n), P = 'a'.repeat(m - 1) + 'b', W = 31, x0 = 200 - (n * W) / 2, L = naive(T, P), i = k === 4 ? L.length - 1 : Math.min(L.length - 1, Math.floor(at(k) * L.length)), [s, j] = L[i], reads = upto(n).map((q) => L.slice(0, i + 1).filter(([a, b]) => a + b === q).length), hi = k === 4 ? at(4) : 1;
  const unit = Math.min(20, 90 / m); upto(n).forEach((q) => { const h = reads[q] * unit * hi; if (h > 0) { g.rect(x0 + q * W + 4, 128 - h, W - 8, h, { c: 'orange', fill: 0.4, w: 1 }); mid(g, reads[q], x0 + (q + 0.5) * W, 120 - h, { size: 13, c: 'orange' }); } }); strip(g, T, x0, 146, W, { c: (q) => (q === s + j ? 'red' : 'soft') }); strip(g, P, x0 + s * W, 190, W, { c: (q) => (q < j ? 'green' : q === j ? 'red' : 'blue') });
  say(g, k === 4 ? 'how often each letter is read' : k === 6 ? `${n - m + 1} · ${m} = ${(n - m + 1) * m} comparisons` : `${i + 1} comparisons`);
});

const DIG = '235902143590214358720359146';
const prints = lesson('Give each window a number', [
  'Comparing long strings takes long. Comparing two numbers takes one step. So read each window as a number: 235, then 359, then 590.',
  'From 235 to 359 there is a quick way. Take away 200, multiply by 10, add 9. It is just as quick for a window of 1,000 digits.',
  'But long windows make huge numbers. So keep only the remainder, say modulo 13. That is the print of the window. The quick step works with it too.',
  'We look for 359, with the print 8. If a window has another print, it is certainly not 359. No need to look at its digits.',
  'But 021 also leaves 8. Equal prints only mean “perhaps”. So then, and only then, compare the digits.',
  'How often is there a false alarm? With $q$ possible prints, about one window in $q$. With a large $q$ that is hardly ever.',
  'If someone knows $q$, he can write a text full of false alarms. Or everything matches, and all must be checked. Against the first it helps to choose $q$ at random.',
  'We look for 359 again. Choose the modulus. Red windows are false alarms.',
], [slide('q', 'modulo', 2, 40, 7)], (g, at, v) => {
  const k = now(at, 8), W = 46, T = '2359021', x0 = 200 - 3.5 * W, X = (i) => x0 + (i + 0.5) * W, frame = (s, c = 'yellow', o = 1) => g.rect(x0 + s * W - 2, 38, 3 * W + 4, 44, { c, fill: 0.06, w: 3, o });
  if (k === 5 || k === 7) { const q = k === 5 ? 13 : Math.round(v.q), n = DIG.length - 2, S = 74, cols = 5; let f = 0; upto(n).forEach((i) => { const w = DIG.slice(i, i + 3), same = +w % q === 359 % q, hit = w === '359', o = step(at(k), i, n); if (same && !hit) f++; const x = 200 + ((i % cols) - 2) * S, y = 28 + Math.floor(i / cols) * 46; g.rect(x - 33, y - 18, 66, 36, { c: hit ? 'green' : same ? 'red' : 'soft', fill: hit || same ? 0.35 : 0.08, w: 1.2, o }); mid(g, w, x - 11, y, { size: 16, o }); mid(g, +w % q, x + 21, y, { size: 13, c: 'orange', o }); }); say(g, `${f} false ${f === 1 ? 'alarm' : 'alarms'} in ${n} windows`, { o: k === 7 ? 1 : at(5) }); return; }
  if (k === 6) { const t = at(6); [['aaaa in aaaaaaaaaa…', 'each window is right: compare all', 'orange'], ['a text made for modulo 13', 'each window leaves 8', 'red'], ['q drawn at random', 'nobody can prepare for it', 'green']].forEach(([a, b, c], i) => { const o = step(t, i, 3), y = 40 + i * 76; g.rect(40, y - 24, 320, 60, { c, fill: 0.15, w: 1.5, o }); mid(g, a, 200, y - 8, { size: 16, o }); mid(g, b, 200, y + 18, { size: 14, c, o }); }); return; }
  const s = k === 0 ? Math.min(2, Math.floor(at(0) * 3)) : k === 1 || k === 2 ? 1 : k === 3 ? Math.min(3, Math.floor(at(3) * 3.99)) : 4; strip(g, T, x0, 60, W, { size: 22 });
  if (k === 1) { frame(at(1)); [['235 − 200 = 35', 'drop the 2'], ['35 · 10 = 350', 'move up'], ['350 + 9 = 359', 'add the 9']].forEach(([a, b], i) => { const o = step(at(1), i, 3), y = 128 + i * 38; words(g, a, 80, y, { size: 19, o }); words(g, b, 240, y, { size: 15, c: 'soft', o }); }); return; }
  if (k === 2) { frame(at(2)); [['235 leaves 1', '18 · 13 = 234'], ['100 leaves 9', 'so the 2 counts 2 · 9 = 18'], ['(1 − 18) · 10 + 9 = −161', 'leaves 8, like 359']].forEach(([a, b], i) => { const o = step(at(2), i, 3), y = 128 + i * 38; words(g, a, 24, y, { size: 17, c: i === 2 ? 'yellow' : 'ink', o }); words(g, b, i === 2 ? 236 : 160, y, { size: 15, c: 'soft', o }); }); return; }
  const p = T.slice(s, s + 3), res = +p % 13; if (k === 0) { const f = at(0) * 2; frame(Math.floor(f) + during(f % 1, 0.5, 1)); mid(g, p, 200, 150, { size: 40, bold: true, c: 'yellow' }); return; }
  frame(s, res === 8 ? (p === '359' ? 'green' : 'red') : 'yellow'); mid(g, `${p} leaves ${res}`, 200, 130, { size: 22 }); say(g, k === 4 ? 'false alarm: 021 is not 359' : res !== 8 ? 'not 8: go on' : '8: compare the digits, and it fits', { c: k === 4 ? 'red' : res === 8 ? 'green' : 'yellow' });
  if (k === 4) [['0', '3'], ['2', '5'], ['1', '9']].forEach(([a, b], i) => { const o = step(at(4), i, 3), x = 140 + i * 60; mid(g, a, x, 180, { size: 22, c: 'red', o }); mid(g, b, x, 214, { size: 22, c: 'green', o }); });
});

const LADDER = { P: 'ababc', to: [[1, 0, 0], [1, 2, 0], [3, 0, 0], [1, 4, 0], [3, 0, 5], [1, 0, 0]] };
const ladder = lesson('A ladder that remembers', [
  'We look for ababc, with a ladder of steps 0 to 5. We stand on step 3 when the last three letters were aba, and no longer start of the pattern fits.',
  'If the letter comes that the pattern wants next, we go one step up. a, b, a, b: we are on step 4.',
  'Now c is wanted, but a comes. So the text ends with ababa. The end aba is a start of the pattern. So we only fall to step 3.',
  'If b had come instead, the text would end with ababb. No end of it is a start of the pattern. So down to 0.',
  'Where we land depends only on the step and the letter. So we can put it all in a table before we see any text.',
  'Then the search is simple: read a letter, look in the table, go there. Each letter is read once, and never again.',
  'But the table needs a column for each letter of the alphabet. For DNA that is 4. For all characters of the world it is over 100,000.',
  'Choose a step and a letter. Where do we land, and which end of the text saves us?',
], [slide('q', 'step', 0, 5, 4), slide('a', 'letter', 0, 2, 0, 1, (x) => 'abc'[Math.round(x)])], (g, at, v) => {
  const k = now(at, 8), { P, to } = LADDER, Y = (q) => 244 - q * 42, rungs = (on, x = 90) => { g.line([[x - 40, 20], [x - 40, 256]], { c: 'soft', w: 3 }); g.line([[x + 40, 20], [x + 40, 256]], { c: 'soft', w: 3 }); upto(6).forEach((q) => { g.line([[x - 40, Y(q)], [x + 40, Y(q)]], { c: q === 5 ? 'green' : 'soft', w: 3 }); mid(g, q, x - 54, Y(q), { size: 15, c: q === 5 ? 'green' : 'soft' }); }); g.dot([x, Y(on) - 11], { c: 'yellow', r: 11 }); };
  if (k === 4) { mid(g, 'step', 80, 24, { c: 'soft', size: 15 }); ['a', 'b', 'c'].forEach((s, j) => mid(g, s, 160 + j * 70, 24, { c: 'blue', size: 18 })); to.forEach((r, q) => { const y = 56 + q * 34, o = step(at(4), q, 6); mid(g, q, 80, y, { size: 17, c: 'soft' }); r.forEach((x, j) => { const up = x === q + 1; g.rect(130 + j * 70, y - 15, 60, 30, { c: up ? 'green' : x ? 'orange' : 'soft', fill: 0.2, w: 1, o }); mid(g, x, 160 + j * 70, y, { size: 17, o }); }); }); say(g, 'green: up, orange: saved', { o: at(4) }); return; }
  if (k === 6) { [['DNA', 4], ['small letters', 26], ['bytes', 256], ['all characters', 150000]].forEach(([s, n], i) => { const o = step(at(6), i, 4), y = 40 + i * 58; words(g, s, 30, y, { size: 16, o }); g.rect(150, y - 13, Math.max(2, Math.log10(n) * 26), 26, { c: i === 3 ? 'red' : 'blue', fill: 0.4, w: 1.5, o }); words(g, `6 · ${comma(n)}`, 160 + Math.log10(n) * 26, y, { size: 15, o }); }); say(g, 'entries of the table', { o: at(6) }); return; }
  if (k === 5) { const T = 'cabababcab', S = [0]; [...T].forEach((a) => S.push(to[S.at(-1)]['abc'.indexOf(a)])); const f = at(5) * T.length, i = Math.min(T.length, Math.floor(f)), W = 34, x0 = 30; strip(g, T, x0, 240, W, { c: (q) => (q === i ? 'yellow' : q < i ? 'blue' : 'soft') }); upto(6).forEach((q) => { const y = 204 - q * 33; g.line([[x0, y], [x0 + T.length * W, y]], { c: q === 5 ? 'green' : 'soft', w: 1, o: 0.5 }); mid(g, q, 16, y, { size: 13, c: 'soft' }); }); const pts = S.slice(0, i + 1).map((q, j) => [x0 + j * W, 204 - q * 33]); g.line(pts, { c: 'yellow', w: 3 }); g.dot(pts.at(-1), { c: 'yellow', r: 7 }); if (i >= 8) mid(g, 'found', x0 + 8 * W, 24, { c: 'green', size: 15 }); return; }
  let q = 3, read = 'aba', extra = '', land = null;
  if (k === 0) { rungs(at(0) * 3 >= 3 ? 3 : Math.floor(at(0) * 3)); strip(g, 'aba', 180, 70, 38, { c: () => 'green', o: (i) => step(at(0), i, 3) }); strip(g, P, 180, 124, 38, { c: (i) => (i < 3 ? 'green' : 'soft') }); words(g, 'text read', 180, 36, { c: 'soft', size: 14 }); words(g, 'the pattern', 180, 160, { c: 'soft', size: 14 }); return; }
  if (k === 1) { q = Math.min(4, Math.floor(at(1) * 4.6)); rungs(q); strip(g, 'abab', 180, 70, 38, { c: () => 'green', o: (i) => (i < q ? 1 : 0) }); strip(g, P, 180, 124, 38, { c: (i) => (i < q ? 'green' : i === q ? 'yellow' : 'soft') }); words(g, `wanted next: ${P[q]}`, 180, 164, { c: 'yellow', size: 16 }); return; }
  q = k === 7 ? Math.round(v.q) : 4; extra = k === 7 ? 'abc'[Math.round(v.a)] : k === 2 ? 'a' : 'b'; land = to[q]['abc'.indexOf(extra)]; const t = at(k); read = P.slice(0, q) + extra; rungs(mix(q, land, during(t, 0.5, 0.9))); const W = 34, x0 = 176; words(g, 'text read', x0, 36, { c: 'soft', size: 14 }); strip(g, read, x0, 66, W, { c: (i) => (t > 0.4 && i >= read.length - land ? 'green' : i === read.length - 1 ? 'red' : 'blue') }); if (land) { const o = during(t, 0.3, 0.6); strip(g, P.slice(0, land), x0 + (read.length - land) * W, 116, W, { c: () => 'green', o: () => o }); words(g, 'start of the pattern', x0, 156, { c: 'green', size: 14, o }); } else words(g, 'no start of the pattern fits', x0, 116, { c: 'red', size: 14, o: during(t, 0.3, 0.6) }); say(g, land > q ? `up to step ${land}` : `now on step ${land}`, { o: during(t, 0.6, 1) });
});

const BP = 'abaababaaba';
const chain = lesson('Borders inside borders', [
  'This pattern begins with abaaba, and ends with it too. Such a piece is called a border.',
  'It is what we see when the pattern slides over itself: 5 places on, all that overlaps agrees.',
  'Are there shorter borders? A shorter one is a start of the pattern, so also a start of abaaba. And it is an end, so also an end of abaaba.',
  'So it is a border of abaaba itself. The search goes on in there: aba. And in aba: a. So we have them all: 6, 3, 1.',
  'So one number for each start of the pattern is enough: its longest border. All the others follow from the chain.',
  'We find these numbers in the same way. The first 6 letters have the border aba. Now b comes, but after aba stands a. So try the next in the chain, a. After it stands b: the border is ab.',
  'Choose how many letters matched before one failed. The chain shows what KMP tries, one after the other.',
], [slide('q', 'matched', 1, 11, 11)], (g, at, v) => {
  const k = now(at, 7), W = 33, n = BP.length, x0 = 200 - (n * W) / 2, pi = borders(BP), X = (i) => x0 + i * W, bar = (a, b, y, c, o = 1, s) => { g.line([[X(a) + 3, y], [X(b) - 3, y]], { c, w: 5, o }); if (s) mid(g, s, (X(a) + X(b)) / 2, y + 16, { size: 14, c, o }); };
  if (k === 1) { const d = at(1) * 5; strip(g, BP, x0, 90, W, { c: (i) => (d >= 5 && i >= 5 ? 'green' : 'blue') }); g.rect(0, 0, 0, 0, { o: 0 }); strip(g, BP.slice(0, n), x0 + d * W * 0.999, 150, W, { c: (i) => (d >= 5 && i < 6 ? 'green' : 'blue'), o: (i) => (i + d < n - 0.9 ? 1 : 0) }); say(g, `slid by ${Math.floor(d)}`); return; }
  if (k === 0) { strip(g, BP, x0, 90, W, { c: () => 'blue' }); bar(0, 6, 124, 'green', step(at(0), 0, 2), 'a start'); bar(5, 11, 60, 'pink', step(at(0), 1, 2)); mid(g, 'an end', (X(5) + X(11)) / 2, 42, { c: 'pink', size: 14, o: step(at(0), 1, 2) }); say(g, 'abaaba', { o: step(at(0), 1, 2) }); return; }
  if (k === 2 || k === 3) { const L = [6, 3, 1], many = k === 2 ? 1 : 1 + at(3) * 2; strip(g, BP, x0, 46, W, { c: () => 'blue' }); L.forEach((b, i) => { const o = k === 2 ? (i === 0 ? 1 : i === 1 ? at(2) : 0) : clamp(many - i + (i < 2 ? 1 : 0)), y = [88, 170, 212][i], w = BP.slice(0, b), c = ['green', 'orange', 'yellow'][i]; if (o <= 0) return; strip(g, w, x0, y, W, { c: () => c, o: () => o }); strip(g, w, X(n - b), i ? y : 126, W, { c: () => c, o: () => o }); if (i === 1) [[3, 88], [5, 126]].forEach(([a, z]) => g.rect(X(a) + 1, z - W / 2, 3 * W - 2, W, { c: 'orange', fill: 0.3, w: 2, o })); }); say(g, k === 2 ? 'inside abaaba: aba at both ends' : '6, then 3, then 1', { o: at(k) }); return; }
  if (k === 5) { const t = at(5), a = during(t, 0, 0.3), b = during(t, 0.35, 0.65), c = during(t, 0.7, 1); words(g, 'the first 7 letters', x0, 24, { c: 'soft', size: 14 }); strip(g, BP.slice(0, 7), x0, 56, W, { c: (i) => (i === 6 ? 'yellow' : 'blue') }); if (b < 1) { strip(g, 'abaa', X(3), 110, W, { c: (i) => (i < 3 ? 'green' : 'red'), o: () => a }); words(g, 'aba, then a: no', X(7) + 10, 110, { c: 'red', size: 14, o: a }); } else strip(g, 'abaa', X(3), 110, W, { c: (i) => (i < 3 ? 'green' : 'red'), o: () => 0.35 }); strip(g, 'ab', X(5), 164, W, { c: () => 'green', o: () => b }); words(g, 'a, then b: yes', X(7) + 10, 164, { c: 'green', size: 14, o: b }); say(g, 'border of 7 letters: 2', { o: c }); return; }
  const q = k === 6 ? Math.round(v.q) : n; strip(g, BP, x0, 130, W, { c: (i) => (i < q ? 'blue' : 'soft') }); upto(n).forEach((i) => { const o = k === 4 ? step(at(4), i, n) : 1; mid(g, pi[i + 1], X(i + 0.5), 166, { size: 17, c: 'yellow', o }); }); words(g, 'longest border', x0, 192, { size: 13, c: 'yellow' });
  const jump = (a, b, o) => { const A = X(a - 0.5), B = b ? X(b - 0.5) : X(-0.1), h = 20 + Math.abs(A - B) * 0.2; g.line(upto(25).map((i) => { const s = i / 24; return [mix(A, B, s), 108 - 4 * h * s * (1 - s)]; }), { c: 'orange', w: 3, upto: o }); }; if (k === 4) { let a = n, i = 0; while (pi[a]) { jump(a, pi[a], during(at(4), 0.4 + i * 0.2, 0.6 + i * 0.2)); a = pi[a]; i++; } say(g, '11, 6, 3, 1', { o: at(4) }); return; }
  const C = [q]; while (C.at(-1)) C.push(pi[C.at(-1)]); C.slice(1).forEach((b, i) => { if (b) jump(C[i], b, step(at(6), i, C.length - 1)); }); say(g, `${C.join(', then ')}`);
});

const KT = 'aaabaaaacaaaab', KP = 'aaaab';
const bank = (() => { const pi = borders(KP), ev = [[0, 0, 0, 0]]; let q = 0, up = 0, down = 0; [...KT].forEach((a, i) => { while (q && KP[q] !== a) { q = pi[q]; down++; ev.push([i + 1, q, up, down]); } if (KP[q] === a) { q++; up++; ev.push([i + 1, q, up, down]); } else ev.push([i + 1, q, up, down]); }); return ev; })();
const coins = lesson('Only what was saved can be spent', [
  'KMP has a loop inside a loop: for one letter of the text it may fall back several times. Is it slow after all?',
  'Watch $q$, the number of matched letters. Each letter of the text can raise it by 1, like putting in one coin.',
  'Each fall-back lowers it by at least 1, since a border is shorter than the piece itself. That takes a coin out.',
  'A single letter can cost much: after aaaa a c comes, and $q$ falls 4 times. But these four coins had to be put in before.',
  'Nobody can take out more than was put in. With $n$ letters, at most $n$ coins go in. So in the whole search there are at most $n$ fall-backs.',
  'And after a match? Don’t begin at 0, but at the longest border. Otherwise, of the three places of aa in aaaa, only two are found.',
  'Move through the search. Out is never more than in.',
], [slide('i', 'letters read', 0, KT.length, 9)], (g, at, v) => {
  const k = now(at, 7), n = KT.length;
  if (k === 5) { const T = 'aaaa', W = 44, x0 = 136; [['with the border', [0, 1, 2], 'green', 40], ['from 0', [0, 2], 'red', 160]].forEach(([s, L, c, y], j) => { words(g, s, 16, y + 8, { c, size: 15 }); strip(g, T, x0, y + 8, W); L.forEach((q, i) => g.line([[x0 + q * W + 5, y + 38 + (i % 2) * 14], [x0 + (q + 2) * W - 5, y + 38 + (i % 2) * 14]], { c, w: 5, o: step(at(5), i + j * 3, 5) })); mid(g, `${L.length} found`, 356, y + 8, { size: 16, c, o: step(at(5), j * 3 + L.length - 1, 5) }); }); return; }
  const W = 25, x0 = 24, y0 = 180, H = 28, stop = k === 0 ? 4 : k === 1 ? 5 + 0 : 0, lim = k === 0 ? at(0) * n : k === 1 ? at(1) * 3 : k === 2 ? 3 + at(2) * 1 : k === 3 ? 4 + at(3) * 5 : k === 4 ? 9 + at(4) * (n - 9) : mix(0, Math.round(v.i), at(6)), E = bank.filter((e) => e[0] <= lim + 1e-9), last = E.at(-1);
  strip(g, KT, x0, 206, W, { c: (i) => (i < lim ? 'blue' : 'soft') }); upto(6).forEach((q) => { g.line([[x0, y0 - q * H], [x0 + n * W, y0 - q * H]], { c: 'soft', w: 1, o: 0.35 }); mid(g, q, 12, y0 - q * H, { c: 'soft', size: 12 }); });
  E.slice(1).forEach((e, j) => { const p = E[j], down = e[1] < p[1] || e[3] > p[3], a = [x0 + (down || e[0] === p[0] ? e[0] - 0.4 : p[0]) * W, y0 - p[1] * H], b = [x0 + (down ? e[0] - 0.4 : e[0]) * W, y0 - e[1] * H]; g.line([p[0] === e[0] ? a : [x0 + p[0] * W, a[1]], ...(down ? [a] : []), b], { c: down ? 'red' : 'green', w: 3 }); if (down) g.dot(b, { c: 'red', r: 3.5 }); }); g.dot([x0 + last[0] * W, y0 - last[1] * H], { c: 'yellow', r: 6 });
  const put = last[2], out = last[3]; if (k > 0) { words(g, `in ${put}`, x0, 238, { c: 'green', size: 16 }); g.rect(90, 230, put * 18, 16, { c: 'green', fill: 0.5, w: 1 }); words(g, `out ${out}`, x0, 264, { c: 'red', size: 16 }); g.rect(90, 256, out * 18, 16, { c: 'red', fill: 0.5, w: 1 }); } else say(g, 'the number of matched letters', { o: at(0) });
});

const RT = 'in_spring_it_may_snow_or_rain', RP = 'rain';
const LOOKS = (() => { const out = []; let s = 0; while (s + 4 <= RT.length) { let j = 3; while (j >= 0 && RT[s + j] === RP[j]) j--; const a = RT[s + 3], d = 3 - RP.slice(0, 3).lastIndexOf(a); out.push([s, 3 - Math.max(j, 0) + 1, d, j < 0]); s += d; } return out; })();
const skipping = lesson('Letters that nobody reads', [
  'Must every letter be read? We look for rain. Lay it down, and look at its last place first. Below stands an s.',
  'There is no s in rain. So the pattern can’t match anywhere over this s. We slide right past it, by 4 at once.',
  'Next, n stands under n. So go on to the left: i agrees, then r is not a. The pattern has no other n, so again slide by 4.',
  'So it goes on. If the letter does occur further left in the pattern, slide only until it fits: r by 3, a by 2.',
  'Found, and 13 looks were enough for 29 letters. The longer the pattern, the longer the jumps. This is the idea of Boyer and Moore.',
  'So choose the method for the task. There is no best one for all.',
  'Lay the pattern anywhere. How far may it slide?',
], [slide('s', 'shift', 0, 25, 22)], (g, at, v) => {
  const k = now(at, 7);
  if (k === 5) { [['short text, only once', 'try every shift'], ['stream, no way back', 'KMP'], ['many pieces of equal length', 'prints'], ['long word in prose', 'from the right'], ['a whole dictionary', 'one machine for all'], ['with typing errors', 'edit distance']].forEach(([a, b], i) => { const o = step(at(5), i, 6), y = 24 + i * 44; g.rect(14, y - 17, 372, 34, { c: 'soft', fill: 0.08, w: 1, o }); words(g, a, 26, y, { size: 15, o }); words(g, b, 238, y, { size: 15, c: 'green', o }); }); return; }
  const W = 26, view = 14, L = LOOKS, idx = k === 0 ? 0 : k === 1 ? 0 : k === 2 ? 1 : k === 3 ? 2 + at(3) * 5 : k === 4 ? 7 : 0, i = Math.floor(idx), cur = k === 6 ? (() => { const s = Math.round(v.s); let j = 3; while (j >= 0 && RT[s + j] === RP[j]) j--; return [s, 4 - Math.max(j, 0), 3 - RP.slice(0, 3).lastIndexOf(RT[s + 3]), j < 0]; })() : L[Math.min(7, i)];
  const slideBy = k === 1 ? during(at(1), 0.4, 1) * 4 : k === 2 ? during(at(2), 0.7, 1) * 4 : k === 3 && i < 7 ? during(idx - i, 0.5, 1) * L[i][2] : 0, s = cur[0] + slideBy, off = clamp(s - 5, 0, RT.length - view), x0 = 18, looked = new Set(L.slice(0, Math.min(8, i + 1)).flatMap(([a, c]) => upto(c).map((j) => a + 3 - j)));
  [...RT].forEach((a, q) => { const x = x0 + (q - off) * W; if (x < 0 || x > 376) return; const under = q >= cur[0] && q < cur[0] + 4 && slideBy === 0, hit = q >= cur[0] + 4 - (k === 2 ? 1 + Math.floor(during(at(2), 0, 0.6) * 2.99) : k === 0 ? (at(0) > 0.4 ? 1 : 0) : cur[1]) && q < cur[0] + 4; strip(g, a, x, 70, W, { c: () => (hit && slideBy === 0 ? (RT[q] === RP[q - cur[0]] ? 'green' : 'red') : k !== 6 && looked.has(q) && q < cur[0] + 4 ? 'orange' : 'soft'), o: () => (x > 370 - W / 2 ? 0.5 : 1) }); void under; });
  strip(g, RP, x0 + (s - off) * W, k === 0 || k === 6 ? mix(150, 116, during(at(k), 0, 0.5)) : 116, W, { c: () => 'blue' }); const small = 12; [...RT].forEach((a, q) => { const on = k === 6 ? q >= cur[0] && q < cur[0] + 4 : looked.has(q); g.rect(26 + q * small, 196, small - 2, 16, { c: on ? (k === 6 ? 'blue' : 'orange') : 'soft', fill: on ? 0.6 : 0.1, w: 1 }); }); words(g, k === 6 ? 'where we are' : 'letters read', 26, 178, { size: 13, c: 'soft' });
  const a = RT[cur[0] + 3]; say(g, k === 4 ? '13 looks, for 29 letters' : k === 0 ? 'under n: s' : cur[3] ? 'found' : `${a === '_' ? 'the space' : a}: slide by ${cur[2]}`, { c: cur[3] ? 'green' : 'yellow', o: k === 4 ? at(4) : 1 });
});
export default { 31.1: sliding, 31.2: prints, 31.3: ladder, 31.4: chain, 31.5: coins, 31.6: skipping };
