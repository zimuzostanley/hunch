// Chapter 2: why a repeating key repeats itself, how columns give its length away, and what a reflector does to a rotor machine.
import { AZ, L, R, T, arrow, at as pos, box, cross, dp, during, film, md, mix, range, row, seg, slide, sum, tickMark } from './a-lib.js';

const TEXT = 'thelettercameonacoldmorningandnobodyinthehousecouldreaditsotheysetitonthetableandlookedatthemarksforalongtimemyunclesaidthateverylanguagehashabitsandthatacipherwhichonlymovesthelettersaboutcannothidethemhecountedeachmarkwithapencilandputthenumbersinarowthenhelaughedbecausethetallestonehadtobetheletterweusemostofallandfromtheretherestfellintoplacebeforelunchweknewwhohadwrittenitandwhattheywantedandwhyithadtobekeptfromourfather'.toUpperCase();
const vig = (s, k) => [...s].map((c, i) => AZ[(pos(c) + pos(k[i % k.length])) % 26]).join('');
const KEYS = ['L', 'KW', 'RID', 'MOTH', 'LEMON', 'CRYPTO', 'WINTERS'];
const counts = (s) => range(26, (i) => [...s].filter((c) => pos(c) === i).length);
const ic = (s) => { const n = s.length; return sum(counts(s).map((x) => x * (x - 1))) / (n * (n - 1)); };
const column = (s, l, j = 0) => [...s].filter((_, i) => i % l === j).join('');
const score = (s, l) => sum(range(l, (j) => ic(column(s, l, j)))) / l;

const columns = film('Cutting a cipher into columns', [
  'A keyword is repeated above the message, and each letter is shifted by the key letter over it. The first E becomes Q, the second R.',
  'So across the whole ciphertext the letter counts are nearly flat. No tall bar marks E any more.',
  ['Suppose the keyword had 2 letters. Keep every second letter only and count again. Still flat: these letters were shifted by different amounts.', 3.5],
  ['Try 5. Every fifth letter sat under the same key letter, so this pile is one plain shift of English, and its peaks come back.', 3.5],
  'To measure unevenness, ask how often two letters drawn from a pile are equal. Shifting a pile cannot change that.',
  ['Do it for every trial length. The bars jump at 5, and again at 10, because every tenth letter is also under the same key letter.', 4],
  'Now choose a hidden keyword length and a trial length. Which trials light up, and why not only the true one?',
], [slide('k', 'key length', 1, 7, 6), slide('l', 'trial', 1, 12, 3)], (g, at, v) => {
  const end = at(6) > 0, K = end ? KEYS[v.k - 1] : 'LEMON', C = vig(TEXT, K), l = end ? v.l : at(3) > 0 ? 5 : at(2) > 0 ? 2 : 1, n = end ? K.length : 5;
  // The key over the message, and what comes out.
  const w = 19, x0 = 48, m = 18; L(g, 'key', 16, 28, { size: 12, c: 'yellow', o: at(0) }); L(g, 'text', 16, 50, { size: 12, c: 'soft', o: at(0) }); L(g, 'sent', 16, 72, { size: 12, c: 'blue', o: at(0) });
  range(m, (i) => { const o = during(at(0), i / m * 0.6, i / m * 0.6 + 0.3), keep = i % l === 0, sieve = l > 1 ? (end ? 1 : during(at(l === 2 ? 2 : 3), 0, 0.3)) : 0, dim = keep ? 1 : 1 - 0.75 * sieve, x = x0 + i * w; T(g, K[i % n], x, 28, { c: 'yellow', o: o * dim }); T(g, TEXT[i], x, 50, { c: TEXT[i] === 'E' && !at(1) ? 'red' : 'soft', o: o * dim }); T(g, C[i], x, 72, { c: 'blue', o: o * dim, bold: keep && sieve > 0.5, size: 15 }); if (keep && sieve > 0) g.rect(x - 8, 62, 16, 20, { c: 'blue', fill: 0, w: 1.5, o: sieve }); });
  // Counts of the pile that was kept.
  const pile = column(C, l), P = counts(pile).map((x) => x / pile.length), from = l === 5 && !end ? counts(column(C, 2)).map((x) => x / Math.ceil(C.length / 2)) : counts(C).map((x) => x / C.length), t = end ? at(6) : l === 1 ? 1 : during(at(l === 2 ? 2 : 3), 0.2, 1), show = during(at(1), 0, 1);
  range(26, (i) => { const h = mix(from[i], P[i], t) * 410 * show, x = 20 + i * 14; if (h > 0) g.rect(x, 172 - h, 11, h, { c: 'blue', fill: 0.75, w: 0 }); T(g, AZ[i], x + 5.5, 181, { size: 11, c: 'soft', o: show }); });
  L(g, l === 1 ? 'letter counts, whole text' : `letter counts, every ${l}${l === 2 ? 'nd' : l === 3 ? 'rd' : 'th'} letter`, 20, 96, { size: 12, o: show });
  // The score for each trial length.
  const o4 = at(4), o5 = end ? 1 : at(5); g.line([[46, 276], [382, 276]], { c: 'soft', w: 1.5, o: o4 }); g.line([[46, 276 - 0.066 * 900], [382, 276 - 0.066 * 900]], { c: 'green', w: 1.5, dash: true, o: o4 }); g.line([[46, 276 - 0.0385 * 900], [382, 276 - 0.0385 * 900]], { c: 'red', w: 1.5, dash: true, o: o4 });
  L(g, 'English', 16, 206, { size: 11, c: 'green', o: o4 }); L(g, 'flat', 16, 241, { size: 11, c: 'red', o: o4 });
  range(12, (i) => { const q = i + 1, on = end ? 1 : q === 1 ? o4 : seg(o5, i, 12), h = score(C, q) * 900 * on, x = 58 + i * 27; if (h > 0) g.rect(x, 276 - h, 16, h, { c: q % n === 0 ? 'yellow' : 'soft', fill: 0.7, w: end && q === l ? 2.5 : 0 }); T(g, q, x + 8, 287, { size: 11, c: end && q === l ? 'ink' : 'soft', bold: end && q === l, o: Math.max(o4 * (q === 1 ? 1 : 0), o5) }); });
  R(g, `two letters agree: ${dp(score(C, l), 3)}`, 384, 96, { size: 12, c: 'yellow', o: o4 });
});

const kasiski = film('Why a repeated word betrays the key', [
  'The keyword CRYPTO repeats over the message, six letters at a time. THE happens to start at the first key letter.',
  'Further on the message says THE again. It sits 12 places later, two whole keywords on.',
  'So the same three key letters stand over it, and the same three letters come out. The repeat is visible to anyone.',
  ['Move the second THE along by one. Now different key letters meet it, and the ciphertext hides the repeat.', 3],
  'A repeat shows when its distance is a multiple of the key length. Turn that round: measure the distances, and the key length divides them.',
  'Two repeats, 12 and 18 apart, leave 1, 2, 3 or 6 as common divisors. A third distance of 30 changes nothing, and the largest is the natural guess.',
  'Slide the second THE and change the keyword. Where does the repeat reappear?',
], [slide('d', 'distance', 3, 18, 8), slide('k', 'key length', 3, 7, 6)], (g, at, v) => {
  const end = at(6) >= 1, K = end ? KEYS[v.k - 1] : 'CRYPTO', n = K.length, d = end ? v.d : 12 + at(3) * (1 - during(at(4), 0, 0.3)), D = Math.round(d), w = 17, x0 = 30, X = (i) => x0 + i * w, N = 21, plain = (i) => 'THE'[i] ?? 'THE'[i - D] ?? '·';
  L(g, 'key', 16, 40, { size: 12, c: 'yellow', o: at(0) }); range(N, (i) => { const c = Math.floor(i / n) % 2; const o = during(at(0), i / N * 0.6, i / N * 0.6 + 0.3); box(g, K[i % n], X(i), 52, w - 1, 22, { c: 'yellow', fill: c ? 0.1 : 0.28, w: 1, o }); });
  L(g, 'message', 16, 98, { size: 12, c: 'soft', o: at(0) }); range(3, (i) => box(g, 'THE'[i], X(i), 108, w - 1, 22, { c: 'ink', fill: 0.12, w: 1, o: during(at(0), 0.4, 1) })); range(3, (i) => box(g, 'THE'[i], X(i + d), 108, w - 1, 22, { c: 'ink', fill: 0.12, w: 1, o: at(1) }));
  const out = (i) => AZ[(pos(plain(i)) + pos(K[i % n])) % 26], a = [0, 1, 2].map(out), b = [0, 1, 2].map((i) => AZ[(pos('THE'[i]) + pos(K[(i + D) % n])) % 26]), same = a.join('') === b.join('');
  L(g, 'ciphertext', 16, 154, { size: 12, c: 'soft', o: at(2) }); a.forEach((c, i) => box(g, c, X(i), 164, w - 1, 22, { c: same ? 'green' : 'blue', fill: 0.3, w: 1.5, o: at(2) })); b.forEach((c, i) => box(g, c, X(i + d), 164, w - 1, 22, { c: same ? 'green' : 'blue', fill: 0.3, w: 1.5, o: at(2) }));
  const y = 204, o1 = at(1); g.line([[X(0) + 1, y - 6], [X(0) + 1, y + 6]], { c: 'pink', w: 2, o: o1 }); g.line([[X(d) + 1, y - 6], [X(d) + 1, y + 6]], { c: 'pink', w: 2, o: o1 }); g.line([[X(0) + 1, y], [X(d) + 1, y]], { c: 'pink', w: 2, o: o1, upto: at(1) }); T(g, `${D} apart`, (X(0) + X(d)) / 2, y + 14, { c: 'pink', o: o1 });
  const say = `${D} = ${Math.floor(D / n)} × ${n}${D % n ? ` + ${D % n}` : ''}`; T(g, same ? 'the repeat shows' : 'the repeat is hidden', 290, 226, { c: same ? 'green' : 'red', bold: true, size: 15, o: at(2) }); T(g, say, 290, 246, { c: 'soft', o: Math.max(at(3), end ? 1 : 0) });
  const o5 = at(5) * (1 - during(at(6), 0, 0.4)); L(g, 'divisors of 12:  1  2  3  4  6  12', 20, 244, { size: 13, o: o5 }); L(g, 'divisors of 18:  1  2  3  6  9  18', 20, 262, { size: 13, o: o5 }); L(g, 'in both:  1  2  3  6', 20, 281, { size: 13, c: 'yellow', bold: true, o: o5 });
});

// A six-contact machine: one rotor that turns, and a reflector that joins contacts in pairs.
const ROT = [3, 0, 5, 1, 4, 2], BACK = range(6, (y) => ROT.indexOf(y)), REFL = [4, 3, 5, 1, 0, 2], SIX = 'ABCDEF';
const through = (x, s) => { const a = md(ROT[(x + s) % 6] - s, 6), b = REFL[a], c = md(BACK[(b + s) % 6] - s, 6); return [x, a, b, c]; };
const enigma = film('The mirror inside Enigma', [
  'Six contacts, A to F, and a rotor: a disc whose wires cross at random. Press A and the current comes out somewhere else.',
  'A second pass would scramble it more, so a mirror at the far end joins the contacts in pairs and sends the current back through the same rotor.',
  'It returns by another wire and lights a lamp. After each key the rotor turns a step, so pressing A again takes a new path.',
  'The mirror makes one setting work both ways. If A lights F, then F lights A: the same path walked backwards.',
  'That was convenient, and fatal. The mirror never joins a contact to itself, so no letter can ever light its own lamp.',
  ['So guess a word of the message and slide it along the ciphertext. Wherever a letter would stand over itself, that place is impossible.', 4],
  'Turn the rotor and press other keys. Look for a setting where a letter lights itself: there is none.',
], [slide('s', 'rotor', 0, 5, 2), slide('x', 'key', 0, 5, 1, 1, (x) => SIX[x])], (g, at, v) => {
  const end = at(6) >= 1, crib = at(5) * (1 - during(at(6), 0, 0.3)), s = end ? v.s : at(3) > 0 ? 1 : during(at(2), 0.6, 1) > 0.5 ? 1 : 0, flip = at(3) >= 0.02 && !end, first = through(0, s), x = end ? v.x : flip ? first[3] : 0, [k, a, b, c] = through(x, s), Y = (i) => 48 + i * 34, o = 1 - crib;
  const X0 = 60, X1 = 150, X2 = 250, X3 = 330;
  range(6, (i) => { g.node(SIX[i], [X0 - 22, Y(i)], { r: 12, size: 13, c: i === k ? 'yellow' : i === c && at(2) > 0.45 ? 'green' : 'soft', o: o * at(0) }); });
  g.rect(X1 - 14, 28, X2 - X1 + 28, 210, { c: 'blue', fill: 0.07, w: 1.5, o: o * at(0) }); T(g, `rotor, step ${s}`, (X1 + X2) / 2, 252, { c: 'blue', o: o * at(0) });
  range(6, (i) => g.line([[X1, Y(i)], [X2, Y(md(ROT[(i + s) % 6] - s, 6))]], { c: 'soft', w: 1.2, o: 0.45 * o * at(0) }));
  range(6, (i) => { const j = REFL[i]; if (j > i) { const m = X3 + 8 + (j - i) * 7; g.line([[X3, Y(i)], [m, Y(i)], [m, Y(j)], [X3, Y(j)]], { c: 'pink', w: 1.5, o: 0.55 * o * at(1) }); } }); T(g, 'mirror', X3 + 14, 252, { c: 'pink', o: o * at(1) });
  const go = end ? 1 : at(3) > 0 ? at(3) : 0, p1 = Math.max(during(at(0), 0.4, 1), go), p2 = end ? 1 : at(3) > 0 ? during(at(3), 0.4, 0.7) : during(at(1), 0.3, 1), p3 = end ? 1 : at(3) > 0 ? during(at(3), 0.7, 1) : during(at(2), 0, 0.45);
  const out = [[X0 - 9, Y(k)], [X1, Y(k)], [X2, Y(a)], [X3, Y(a)]], m = X3 + 8 + Math.abs(b - a) * 7, turn = [[X3, Y(a)], [m, Y(a)], [m, Y(b)], [X3, Y(b)]], home = [[X3, Y(b)], [X2, Y(b)], [X1, Y(c)], [X0 - 9, Y(c)]];
  const seen = at(1) > 0 || end ? 3 : 2; g.line(out.slice(0, seen + 1), { c: 'yellow', w: 3.5, upto: p1, o }); g.line(turn, { c: 'yellow', w: 3.5, upto: p2, o }); g.line(home, { c: 'green', w: 3.5, upto: p3, o });
  T(g, `${SIX[k]} lights ${SIX[c]}`, 200, 278, { size: 17, bold: true, o: o * Math.max(end ? 1 : 0, p3 > 0.95 || at(2) > 0.95 ? 1 : 0) }); if (at(4) > 0) T(g, 'never itself', 330, 278, { c: 'red', o: o * at(4) });
  // The crib under the ciphertext.
  if (crib > 0) { const Ct = 'QFWTTERXWEH', W = 'WETTER', shift = Math.min(5, Math.floor(during(at(5), 0.15, 1) * 5.999)), w = 30, x0 = 34; L(g, 'ciphertext', x0, 60, { size: 12, c: 'soft', o: crib }); row(g, [...Ct], x0, 72, w, 30, { c: 'blue', o: crib, size: 16 }); L(g, 'guessed word', x0, 122, { size: 12, c: 'soft', o: crib });
    [...W].forEach((ch, i) => { const hit = Ct[i + shift] === ch; box(g, ch, x0 + (i + shift) * w, 134, w - 2, 30, { c: hit ? 'red' : 'ink', fill: hit ? 0.4 : 0.12, o: crib, size: 16 }); });
    range(6, (q) => { const bad = [...W].some((ch, i) => Ct[i + q] === ch), y = 206, xx = 70 + q * 52; if (q <= shift) { T(g, `place ${q + 1}`, xx, y, { size: 12, c: 'soft', o: crib }); if (bad) cross(g, xx, y + 22, { o: crib }); else tickMark(g, xx, y + 22, { o: crib }); } }); T(g, 'a letter over itself rules a place out', 200, 264, { c: 'red', o: crib }); }
});

export default { '2.1': columns, '2.2': enigma, '2.3': kasiski };
