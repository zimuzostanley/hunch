// Chapter 31: finding one string in another.
import { PUT, S, comma, flawed, int, isPrime, neg, num, nums, oneOf, pick, pickOf, proof, range, round, sample, shuffle, table, text, word } from './b-lib.js';

/** The longest border of every start of P, at the index of its length. */
const borders = (P) => { const pi = [0, 0]; let k = 0; for (let q = 2; q <= P.length; q++) { while (k && P[k] !== P[q - 1]) k = pi[k]; if (P[k] === P[q - 1]) k++; pi[q] = k; } return pi; };
const some = (r, n, S = 'ab') => Array.from({ length: n }, () => pick(r, [...S])).join('');
/** A string that repeats itself, with now and then a slip. */
const loopy = (r, n, S = 'ab', slip = 0.12) => { const u = some(r, int(r, 1, 4), S); return Array.from({ length: n }, (_, i) => (r() < slip ? pick(r, [...S]) : u[i % u.length])).join(''); };
const mixed = (P) => new Set(P).size > 1;
const chain = (pi, q) => { const out = []; for (let k = pi[q]; k; k = pi[k]) out.push(k); return out; };
const step = (P, pi, q, a) => { while (q && P[q] !== a) q = pi[q]; return P[q] === a ? q + 1 : 0; };

// ---------- Trying every shift
const trying = (r) => { const m = int(r, 3, 5), P = loopy(r, m, 'ab', 0.1), T = loopy(r, int(r, 10, 14), 'ab', 0.25), row = range(0, T.length - m).map((s) => { let j = 0; while (j < m && T[s + j] === P[j]) j++; return [Math.min(j + 1, m), j === m]; }); if (!row.some((x) => x[1])) return null; const all = row.reduce((a, x) => a + x[0], 0);
  return nums(`The naive matcher looks for P = ${P} in T = ${T}. At each shift it compares from the left and stops at the first difference. How many shifts are valid, and how many letters does it compare in all?`, [['Valid shifts', row.filter((x) => x[1]).length], ['Comparisons', all]], [`There are ${T.length} − ${m} + 1 = ${row.length} shifts.`, `Comparisons at shifts 0, 1, 2 and so on: ${row.map((x) => x[0]).join(', ')}. Together ${all}.`, `Valid ${row.filter((x) => x[1]).length === 1 ? 'is shift' : 'are shifts'} ${row.flatMap((x, s) => (x[1] ? [s] : [])).join(', ')}.`]); };
const nasty = (r) => { const k = int(r, 3, 40), j = int(r, 0, 12), m = k + 1 + j, n = 10 * int(r, 12, 99);
  return nums(`The text consists of ${n} letters a. The pattern has ${k} letters a, then one b${j ? `, then ${j} more letters a` : ''}. How many comparisons does the naive matcher make? And how often does it look at a letter in the middle of the text?`, [['Comparisons', (n - m + 1) * (k + 1)], ['Looks at one letter', k + 1]], [`The pattern is ${m} long, so there are ${n} − ${m} + 1 = ${n - m + 1} shifts.`, `At each shift ${k} letters agree and the next fails: ${k + 1} comparisons. Together ${comma((n - m + 1) * (k + 1))}.`, `A letter in the middle lies under each of the first ${k + 1} places of the pattern once. So it is read ${k + 1} times.`, 'That is the waste: the text has to be read again and again.']); };

// ---------- Fingerprints
const whoLeft = (r) => { const q = pick(r, range(11, 60).filter(isPrime)), m = int(r, 3, 6), h = (10 ** (m - 1)) % q, x = int(r, 1, 9), y = int(r, 0, 9), t = int(r, 0, q - 1), rest = (((t - x * h) % q) + q) % q, u = (10 * rest + y) % q; if (range(0, 9).filter((z) => (((10 * (t - z * h) + y) % q) + 10 * q) % q === u).length !== 1) return null;
  const back = range(0, q - 1).find((z) => (10 * z + y) % q === u);
  return num(`A window of ${m} digits slides over a text, and its number modulo ${q} is kept. It was ${t}. Then one digit left on the left, a ${y} came in on the right, and now it is ${u}. Which digit left?`, x, [`In the middle there is a remainder z with 10z + ${y} ≡ ${u} (mod ${q}). Trying gives z = ${back}.`, `The digit x stood in the place worth 10 to the power ${m - 1}, and that is ${h} modulo ${q}. So ${t} − ${h}x ≡ ${back}.`, `Of the digits 0 to 9 only ${x} does it: ${t} − ${h * x} = ${neg(t - h * x)}, which leaves ${rest}.`, 'So the step can be undone. It takes the same time for any length of the window.']); };
const alarms = (r) => { const e = int(r, 5, 9), a = int(r, 1, 9), n = a * 10 ** e, q = pick(r, [101, 251, 509, 997, 4093, 8191, 65521]), m = 10 * int(r, 2, 40);
  return nums(`A text has about ${comma(n)} windows of ${m} letters, and the pattern doesn’t occur. Prints are taken modulo ${comma(q)}, and each window is as likely to have one as another. How many false alarms must we expect? For the second number, take one letter for each window plus all ${m} for each alarm: how many letters is that, per window?`, [['False alarms', n / q, 0.006 * n / q], ['Letters per window', 1 + m / q, 0.006]], [`Each window has the pattern’s print by chance once in ${comma(q)}: ${comma(n)} / ${comma(q)} ≈ ${comma(Math.round(n / q))}.`, `Each alarm costs up to ${m} letters. Spread over all windows that is ${m} / ${comma(q)} ≈ ${round(m / q, 4)} per window.`, `Together about ${round(1 + m / q, 3)}. ${m < q ? 'With q larger than m the checking hardly matters.' : 'With q no larger than m the checking costs more than the sliding.'}`]); };
const inGrid = (r) => { const N = 10 * int(r, 10, 100), m = int(r, 3, 30), k = N - m + 1;
  return nums(`We look for a picture of ${m} × ${m} points inside one of ${N} × ${N}. First each row gets the prints of all its windows of ${m} points. Then ${m} row prints, one under the other, are made into one number with a second rolling print. How many row prints are there, and how many numbers at the end?`, [['Row prints', N * k], ['At the end', k * k]], [`A row has ${N} − ${m} + 1 = ${k} windows, and there are ${N} rows: ${comma(N * k)}.`, `Going down, each of the ${k} columns of prints again has ${k} windows: ${comma(k * k)}. That is one for each place of the small picture.`, `Each takes one rolling step. Comparing points directly could take ${m * m} for each place.`, 'A false alarm is a place with the right number but another picture. So check the points there.']); };
const worthIt = (r) => { const N = 100 * int(r, 3, 60), m = int(r, 8, 60), k = N - m + 1, q = pick(r, [101, 211, 307, 401, 503, 601, 701, 809, 907, 1009, 2003, 4001]), work = N * N + k * N, F = (k * k) / q, least = Math.ceil((k * k * m * m) / work); if (F < 5 || (k * k * m * m) % work === 0) return null;
  return nums(`Find a picture of ${m} × ${m} points in one of ${comma(N)} × ${comma(N)}. Prints roll along the rows (1 step a point), then down the columns of row prints (1 step a print). How many steps? Any place looks right by chance once in q = ${q}. How many false alarms on average? Each costs ${comma(m * m)} steps to check. From which q on are checks no dearer than prints?`, [['Steps', work], ['False alarms', F, Math.max(0.05, F * 0.002)], ['q at least', least]], [`Along the rows ${comma(N)}² = ${comma(N * N)} steps. Each row gives ${comma(k)} prints, so there are ${comma(k)} columns of ${comma(N)}: ${comma(k * N)} steps more. Together ${comma(work)}.`, `There are ${comma(k)}² = ${comma(k * k)} places, each with the chance 1/${q}: about ${comma(round(F, 1))} false alarms.`, `Checks: ${comma(k * k)} · ${comma(m * m)} / q steps. That is at most ${comma(work)} for q ≥ ${round((k * k * m * m) / work, 2)}, so from ${comma(least)} on.`, `So q has to be above about ${m}² / 2. Real programs take a prime near 2³¹ or 2⁶¹. Then false alarms hardly ever happen.`]); };
const noneMissed = (r) => { const q = pick(r, range(11, 5000).filter(isPrime)), m = int(r, 4, 60), Q = comma(q);
  return flawed(r, `A search for a pattern of ${m} letters compares prints modulo ${Q}, and compares letters only where the prints agree. Then it reports exactly the places where the pattern occurs.`, [
    ['If the pattern occurs at a shift, window and pattern are the same string, so they are the same number.'],
    [`Then they also leave the same remainder modulo ${Q}. So their prints agree.`],
    ['So no occurrence is passed over when prints differ.', 'So wherever the prints agree, there is an occurrence.', 'Equal strings have equal prints, but this can’t be turned round. Other strings may share the print.'],
    ['Where the prints agree, the letters are compared, and only a full match is reported.', 'Where the prints agree, the numbers are equal, and the shift is reported.', 'Equal remainders don’t make equal numbers. The letters must decide.'],
    [`So the result is right for any prime. A bad choice of ${Q} only costs time.`, `So the result is right if no two windows share a print.`, 'The result is always right, as the letters are checked. Clashes only cost time.'],
  ], ['The prints would have to be computed from the start for each window.', `The pattern would have to be shorter than ${Q}.`], { data: { q, m } }); };

// ---------- The machine
const row = (r) => { const P = loopy(r, int(r, 5, 9), 'abc', 0.2), pi = borders(P), q = int(r, 2, P.length - 1), to = [...'abc'].map((a) => step(P, pi, q, a)); if (to.filter((x) => x > 0).length < 2) return null;
  return nums(`A machine looks for P = ${P}. Its state is the length of the longest start of P that ends the text read so far. It is in state ${q}. To which state does it go if the next letter is a? If it is b? If it is c?`, [['With a', to[0]], ['With b', to[1]], ['With c', to[2]]], [`State ${q}: the last letters read were ${P.slice(0, q)}.`, ...[...'abc'].map((a, i) => `${a}: now the end is ${P.slice(0, q)}${a}. ${to[i] ? `Its longest end that is a start of P is ${P.slice(0, to[i])}: state ${to[i]}.` : 'No end of it is a start of P: state 0.'}`)]); };
const recover = (r) => { const m = int(r, 6, 8), P = loopy(r, m, 'abc', 0.3), pi = borders(P); if (!mixed(P)) return null;
  const rows = range(0, m).map((q) => [`${q}`, ...[...'abc'].map((a) => (q === m ? step(P, pi, pi[m], a) : step(P, pi, q, a)))]);
  return word(`The table of a machine that looks for one pattern. A row is a state, and a column the next letter. State ${m} means: found. Which pattern is it?`, P, 'like abcab', ['Only the wanted letter leads one state up. All others lead to the same state or a lower one.', `So look for the entry q + 1 in each row q: ${[...P].join(', ')}.`, `The pattern is ${P}. The other entries follow from it, so they tell us nothing new.`], table(['state', 'a', 'b', 'c'], rows)); };
const sizes = (r) => { const m = int(r, 10, 300), A = pick(r, [4, 26, 128, 256, 65536]), what = { 4: 'the 4 letters of DNA', 26: '26 letters', 128: '128 ASCII characters', 256: '256 byte values', 65536: '65,536 characters' }[A];
  return nums(`A pattern has ${m} characters, and the text is made of ${what}. How many entries does the table of the matching machine have? And how many has the prefix function of KMP?`, [['Machine', (m + 1) * A], ['Prefix function', m]], [`The machine has the states 0 to ${m}, so ${m + 1}. Each needs an entry for each character: ${m + 1} · ${comma(A)} = ${comma((m + 1) * A)}.`, `The prefix function has one number for each place of the pattern: ${m}. The alphabet doesn’t matter.`, 'In return, KMP may need several steps for one letter of the text, though not many on average.']); };
const machineProofs = [
  (r) => { const P = loopy(r, int(r, 6, 11), 'abc', 0.2), pi = borders(P), q = int(r, 2, P.length - 1), a = pick(r, [...'abc'].filter((x) => x !== P[q])); if (!mixed(P) || !pi[q]) return null;
    return proof(PUT, `P = ${P}. In state ${q} (start ${P.slice(0, q)}) with the letter ${a}, the machine goes to the same state as from state ${pi[q]}, where ${pi[q]} is the longest border of this start.`, [
      [`The next letter of P after ${P.slice(0, q)} is ${P[q]}, not ${a}. So the start of P we look for has at most ${q} letters.`, []],
      [`Without its last letter ${a}, it is a start of P that ends ${P.slice(0, q)} and is shorter than that.`, [0]],
      [`So this rest is at most ${pi[q]} long. So it is read off just as well from the last ${pi[q] === 1 ? 'letter' : `${pi[q]} letters`}.`, [1]],
      [`So ${P.slice(0, q)}${a} and ${P.slice(0, pi[q])}${a} end with the same starts of P, and the longest is the same.`, [2]],
    ], ['Take away the last letter of what we look for. What is left?', 'So no table is needed: KMP finds each entry through the borders, when it is wanted.'], { data: { P } }); },
  (r) => { const P = loopy(r, int(r, 6, 11), 'abc', 0.2), i = int(r, 20, 900); if (!mixed(P)) return null;
    return proof(PUT, `The machine for P = ${P} is right after ${i} letters: its state q is the length of the longest start of P at the end of the text read. Then it is right after ${i + 1} letters as well.`, [
      [`Let k be the length of the longest start of P at the end of the first ${i + 1} letters, and a the last of these letters. Suppose k > 0.`, []],
      [`Without its last letter this start has k − 1 letters, and it ends the first ${i} letters.`, [0]],
      ['q was the longest of that kind, so k − 1 is at most q.', [1]],
      ['So the start of length k lies wholly inside the last q letters followed by a.', [2]],
      ['The table gives the longest start of P at the end of just this string. So it gives k.', [3]],
    ], ['Compare the new longest start with the old one.', 'So the last q letters are enough, and the rest of the text may be forgotten.'], { data: { P } }); },
];

// ---------- Borders
const allBorders = (r) => { const P = r() < 0.4 ? loopy(r, int(r, 9, 15), 'abc', 0.05) : (() => { let w = some(r, int(r, 1, 3), 'abc'); for (let i = 0; i < 2; i++) w = w + some(r, int(r, 0, 2), 'abc') + w; return w; })(), pi = borders(P), L = chain(pi, P.length); if (L.length < 2 || L.length > 6 || P.length > 15 || P.length < 7) return null;
  return text(`A border of a string is a start of it that is also an end of it, but not the whole string. List the lengths of all borders of ${P}, from the longest to the shortest. (Leave out the empty one.)`, L, 'like 6 3 1', [`The longest: ${P.slice(0, L[0])}, of length ${L[0]}.`, `Every shorter border is also a border of ${P.slice(0, L[0])}. So go on there: ${L.slice(1).map((k) => P.slice(0, k)).join(', then ')}.`, `The lengths are ${L.join(', ')}.`]); };
const slides = (r) => { const m = int(r, 6, 12), P = loopy(r, m + 1, 'abc', 0.12), q = int(r, 4, m), pi = borders(P);
  return nums(`KMP looks for P = ${P}. The first ${q} letters agree with the text, the next one doesn’t. By how many places does the pattern move? And how many letters then count as compared already?`, [['Moves by', q - pi[q]], ['Still agree', pi[q]]], [`The text there reads ${P.slice(0, q)}. A slide only has a chance if the pattern agrees with this end of the text.`, `So we need the longest border of ${P.slice(0, q)}. It is ${pi[q] ? `${P.slice(0, pi[q])}, of length ${pi[q]}` : 'empty'}.`, `So move by ${q} − ${pi[q]} = ${q - pi[q]}, and go on with letter ${pi[q] + 1} of P at the very same letter of the text.`]); };
const fromTable = (r) => { const n = int(r, 11, 18), P = r() < 0.6 ? loopy(r, n, 'ab', 0.1) : some(r, n, 'ab'), pi = borders(P), q = pick(r, range(6, n)), L = chain(pi, q); if (L.length < 2 || !mixed(P)) return null;
  return text(`π(q) is the length of the longest border of the first q letters of P. The table shows π, but not P itself. List the lengths of all borders of the first ${q} letters, from the longest to the shortest. (Leave out the empty one.)`, L, 'like 6 3 1', [`The longest border has length π(${q}) = ${L[0]}.`, `The next one is the longest border of these ${L[0]} letters, so π(${L[0]}) = ${L[1]}. And so on.`, `We come to ${L.join(', ')}, and then to 0. P itself isn’t needed.`], table(['q', 'π(q)'], range(1, n).map((k) => [`${k}`, `${pi[k]}`]))); };
const borderProofs = [
  (r) => { const P = loopy(r, int(r, 7, 15), 'abc', 0.05), pi = borders(P), k = pi[P.length], j = pi[k]; if (!j || !mixed(P)) return null;
    return proof(PUT, `The longest border of P = ${P} has length ${k}. Then every shorter border of P is a border of ${P.slice(0, k)} as well.`, [
      [`Let w be a border of P, shorter than ${k}. Then w is a start of P and an end of P.`, []],
      [`${P.slice(0, k)} is a start of P as well, and longer. So w is a start of it.`, [0]],
      [`${P.slice(0, k)} is also an end of P, and longer than w. So w is an end of it.`, [0]],
      [`So w is a start and an end of ${P.slice(0, k)} and shorter than it, that is, a border.`, [1, 2]],
    ], ['Two starts of the same string: the shorter is a start of the longer. The same goes for ends.', 'So all borders are found by going from border to border, and none is left out.'], { data: { P } }); },
  (r) => { const P = loopy(r, int(r, 7, 13), 'abc', 0.1), pi = borders(P), q = int(r, 4, P.length - 1), k = pi[q], d = q - k; if (d < 2) return null;
    return proof(PUT, `In the search for ${P}, the first ${q} letters agree with the text, but not the next one. Then the pattern can’t occur at any shift that is less than ${d} further on.`, [
      [`Suppose it occurs i places further on, with 1 ≤ i < ${d}.`, []],
      [`Then its first ${q} − i letters agree with the last ${q} − i of the ${q} letters just compared.`, [0]],
      [`These ${q} letters are ${P.slice(0, q)}. So this string has a border of length ${q} − i.`, [1]],
      [`But ${q} − i is more than ${k}, and ${k} is the length of the longest border.`, [0]],
      ['This is a contradiction. So no occurrence is jumped over.', [2, 3]],
    ], ['Suppose there were such an occurrence. What would it say about the letters already read?', 'This is why KMP may slide so far without looking.'], { data: { P } }); },
];

// ---------- Counting fall-backs
const overlap = (r) => { const u = some(r, int(r, 1, 3), 'ab'), m = int(r, 3, 6), P = u.repeat(6).slice(0, m), T = loopy(r, 1, 'ab') + u.repeat(20).slice(0, int(r, 12, 18)) + some(r, 2, 'ab'), pi = borders(P); if (!pi[m]) return null;
  const run = (after) => { let q = 0, c = 0; for (const a of T) { q = step(P, pi, q, a); if (q === m) { c++; q = after; } } return c; }, A = run(pi[m]), B = run(0); if (A === B) return null;
  return nums(`KMP looks for P = ${P} in T = ${T}. After each match it goes on with q = π(${m}) = ${pi[m]}. How many matches does it find? And how many would it find if it set q = 0 after each match?`, [['With the border', A], ['With 0', B]], [`Matches may overlap: the last ${pi[m] === 1 ? 'letter' : `${pi[m]} letters`} of one can be the first of the next.`, `With q = ${pi[m]} that is kept in mind: ${A} matches.`, `With q = 0 each match uses up its letters, and only ${B} ${B === 1 ? 'is' : 'are'} found.`]); };
const atMost = (r) => { const i = int(r, 20, 900), q = int(r, 2, Math.min(18, i - 5));
  return nums(`KMP has read ${i} letters of a text, has not found the pattern yet, and has q = ${q} letters matched. How many times can it have fallen back so far, at most? And how many times can it fall back on the very next letter, at most?`, [['So far', i - q], ['Next letter', q]], [`Each letter read raises q by at most 1, so in all by at most ${i}.`, `Each fall-back lowers q by at least 1. And q is ${q} now. So there were at most ${i} − ${q} = ${i - q}.`, `Next: q can fall from ${q} to 0, by at least 1 each time. So at most ${q}, as with a pattern that begins with ${q} equal letters.`, 'One letter can be expensive, then, but not all of them.']); };
const linear = (r) => { const m = int(r, 4, 90), n = 100 * int(r, 3, 99), N = comma(n);
  return flawed(r, `KMP looks for a pattern of ${m} letters in a text of ${N} letters. It makes at most ${comma(2 * n)} comparisons with the text.`, [
    ['Let q be the number of matched letters. It begins at 0 and is never negative.'],
    [`Each letter of the text raises q by at most 1. So all together raise it by at most ${N}.`, `Each letter of the text raises q by 1. So at the end q is ${N}.`, 'A letter that doesn’t fit doesn’t raise q. And q never gets larger than the pattern.'],
    ['Each fall-back lowers q by at least 1, since a border is shorter than the string.', 'Each fall-back lowers q by exactly 1.', 'A border can be much shorter than the string, so q can fall by many at once.'],
    [`q can’t fall by more than it has risen. So there are at most ${N} fall-backs in all.`, `One letter causes at most one fall-back. So there are at most ${N} in all.`, 'A single letter can cause many fall-backs. Only the total is bounded.'],
    [`After each comparison either a fall-back follows, or the next letter. So there are at most ${N} + ${N}.`, `For each fall-back a whole pattern is compared again. So there are at most ${N} · ${m}.`, 'After a fall-back only one comparison follows with the same letter. The rest is known to agree.'],
  ], [`The pattern would have to be longer than ${m - 2} letters.`], { data: { m, n } }); };

// ---------- Which one?
const NAMES = { naive: 'Try every shift', rk: 'Prints (Rabin and Karp)', kmp: 'Prefix function (KMP)', fa: 'Full table of a machine', bm: 'From the right (Boyer and Moore)', ac: 'One machine for all words (Aho and Corasick)', ed: 'Edit distance' };
const which = (r) => { const n = int(r, 3, 90), k = int(r, 2, 9);
  const L = [
    ['kmp', `A device receives ${n} million characters a minute and can’t store them. It is to report one pattern of ${10 * k} characters at once, with a guarantee for any input. There are over 100,000 different characters.`, ['bm', 'fa', 'rk'], 'The text can only be read forwards, so nothing that jumps back. The guarantee rules out prints, the large alphabet the full table.'],
    ['fa', `A chip looks for one fixed pattern of ${10 * k} letters in DNA, only A, C, G and T. For each letter it has time for exactly one look into a table, not one more.`, ['kmp', 'rk', 'bm'], `KMP takes few steps on average, but several for some letters. With 4 letters the full table is small: ${4 * (10 * k + 1)} entries.`],
    ['bm', `An editor looks for a word of ${k + 8} letters in a file of ${n} million letters of English, which is in memory.`, ['kmp', 'fa', 'ed'], 'Most letters under the end of the word don’t occur in it. Then one may skip the whole length, without reading what lies between.'],
    ['ac', `A filter looks for ${100 * n} forbidden words of different lengths in each message, and reads each message only once.`, ['kmp', 'bm', 'naive'], 'KMP and Boyer and Moore would go through the message once for each word. All words can be put into one machine.'],
    ['rk', `Two students’ essays of ${n},000 letters are to be compared: which pieces of ${10 * k} letters occur in both?`, ['kmp', 'bm', 'fa'], 'Here there are thousands of patterns, all of the same length. The prints of one text go into a hash table, those of the other are looked up.'],
    ['ed', `A search in ${n} million scanned letters is to find a name of ${k + 5} letters even if one letter was misread.`, ['kmp', 'rk', 'bm'], 'All the others find exact matches only. One wrong letter, and they find nothing.'],
    ['naive', `A program looks once for a word of ${k + 1} letters in a line of ${n + 10} letters.`, ['fa', 'ac', 'rk'], 'With so little text no preparation pays off. The first letter mostly fails at once.'],
  ], [id, ask, wrong, why] = pick(r, L);
  return pickOf(r, `${ask} Which method fits best?`, NAMES[id], wrong.map((w) => NAMES[w]), [why, `So: ${NAMES[id]}.`]); };
const WORDS = 'the rain falls on old roofs and green hills where nine small birds sit in long rows until some boat comes home from deep water with fresh bread and salt'.split(' ');
const skips = (r) => { const P = pick(r, WORDS.filter((w) => w.length > 3)), m = P.length, T = sample(r, WORDS, 6).join('_').slice(0, 26).replace(/_$/, ''), n = T.length; let s = 0; const seen = []; while (s <= n - m) { seen.push(s); const a = T[s + m - 1], j = P.slice(0, m - 1).lastIndexOf(a); s += m - 1 - j; } if (seen.length < 3) return null;
  return nums(`We look for ${P} in ${T}. At each shift look at the text letter under the last letter of the pattern. Then slide until the pattern has this letter there again, or right past it if it has no other. The search goes on after a match. How many shifts are looked at, instead of ${n - m + 1}? Which shift is the last?`, [['Shifts', seen.length], ['Last shift', seen.at(-1)]], [`The pattern has ${m} letters. So shift 0 looks at letter ${m} of the text, ${T[m - 1]}.`, `If this letter isn’t among the first ${m - 1} letters of ${P}, slide by ${m}. Otherwise slide by the distance from its last place there to the end of the word.`, `The shifts are ${seen.join(', ')}. The next would be ${s}, and the last possible one is ${n - m}.`, 'No match is lost: at each shift jumped over, this letter would stand under a different one.']); };

export default [31, 'String matching',
  S('every-shift', 'Trying every shift', '31.1', [1150, 100, trying], [1400, 80, nasty]),
  S('window-prints', 'Prints instead of letters', '31.2', [1500, 90, alarms], [1600, 100, whoLeft], [1650, 90, inGrid], [1750, 90, noneMissed], [2000, 200, worthIt]),
  S('match-machine', 'A machine that remembers one number', '31.3', [1400, 90, row], [1450, 60, sizes], [1600, 80, recover], [1800, 120, oneOf(...machineProofs)]),
  S('borders', 'How a pattern repeats itself', '31.4', [1400, 80, allBorders], [1500, 80, slides], [1650, 80, fromTable], [1800, 110, oneOf(...borderProofs)]),
  S('fall-backs', 'Why falling back is cheap', '31.5', [1500, 100, overlap], [1650, 70, atMost], [1800, 110, linear]),
  S('which-matcher', 'Which search fits?', '31.6', [1400, 60, which], [1550, 120, skips]),
];
