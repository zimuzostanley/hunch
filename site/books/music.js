// Music theory: two skills for each of the 7 chapters. Sharps are typed # and flats b; C4 is middle C.
// A note is [step, accidental]: step counts white keys from C0, so C4 is 28 and the letter is step % 7. Names carry an
// octave only where the question is about a key on the keyboard. Every chord and scale is spelled by letters first.
import { gcd, int, mod, pick, round, sample, shuffle } from './kit.js';

const LET = 'CDEFGAB', SEMI = [0, 2, 4, 5, 7, 9, 11], { abs, floor, max, min } = Math;
const nm = ([s, a]) => LET[mod(s, 7)] + (a < 0 ? 'b' : '#').repeat(abs(a)), full = (n) => nm(n) + floor(n[0] / 7), key = ([s, a]) => 12 * floor(s / 7) + SEMI[mod(s, 7)] + a;
/** The note `steps` letters and `half` half steps above n. */
const up = (n, steps, half) => { const s = n[0] + steps; return [s, key(n) + half - key([s, 0])]; };
const ok = (list) => list.every((n) => abs(n[1]) < 2) && list.filter((n) => ['Cb', 'Fb', 'E#', 'B#'].includes(nm(n))).length < 2, black = (n) => [1, 3, 6, 8, 10].includes(mod(key(n), 12));
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], scale = (t, m = MAJ) => m.map((h, i) => up(t, i, h));
/** Major keys by sharps (+) or flats (-), from Gb to F#. */
const FIFTHS = 'FCGDAEB', tonic = (k) => [28 + LET.indexOf(FIFTHS[mod(k + 1, 7)]), floor((k + 1) / 7)], KEYS = Array.from({ length: 13 }, (_, i) => i - 6);
const sig = (k) => (k ? `${abs(k)} ${k > 0 ? 'sharp' : 'flat'}${abs(k) > 1 ? 's' : ''}` : 'no sharps or flats');
const QUAL = { '': [[2, 4], [4, 7]], m: [[2, 3], [4, 7]], dim: [[2, 3], [4, 6]], 7: [[2, 4], [4, 7], [6, 10]], maj7: [[2, 4], [4, 7], [6, 11]], m7: [[2, 3], [4, 7], [6, 10]], sus4: [[3, 5], [4, 7]], sus2: [[1, 2], [4, 7]] };
const chord = (root, q) => [root, ...QUAL[q].map(([s, h]) => up(root, s, h))], ROOTS = [];
for (let s = 28; s < 35; s++) for (const a of [-1, 0, 1]) if (!['Fb', 'Cb', 'E#', 'B#', 'D#', 'A#'].includes(nm([s, a]))) ROOTS.push([s, a]);
const RECIPE = { '': '4 half steps, then 3', m: '3 half steps, then 4', dim: '3 half steps, then 3', 7: '4, 3 and 3 half steps', maj7: '4, 3 and 4 half steps', m7: '3, 4 and 3 half steps', sus4: '5 half steps, then 2', sus2: '2 half steps, then 5' };
const DEG = [['I', ''], ['ii', 'm'], ['iii', 'm'], ['IV', ''], ['V', ''], ['vi', 'm']], diatonic = (k) => DEG.map(([, q], i) => nm(scale(tonic(k))[i]) + q);
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th'], WORD = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'], names = (l) => l.map(nm).join(', ');
const text = (ask, answer, hint, steps, more) => ({ kind: 'text', ask, answer, hint, accept: [answer.replaceAll(',', '')], steps, ...more });
/** Every single-sharp or single-flat name of a key, for questions where either will do. */
const spellings = (k) => [0, 1, -1].flatMap((a) => Array.from({ length: 70 }, (_, s) => [s, a])).filter((n) => key(n) === k).map(full);
const usual = (k) => spellings(k).filter((x) => !/^(Cb|Fb|E#|B#)/.test(x)).join(', also called '), halves = (n) => `${n} half step${n === 1 ? '' : 's'}`, beats = (n) => `${n} beat${n === 1 ? '' : 's'}`;
const anyNote = (r, lo, hi) => { let n; do n = [int(r, lo, hi), pick(r, [-1, 0, 0, 1])]; while (n[1] && !black(n)); return n; };
const chapters = [], ch = (n, title, ...skills) => chapters.push({ n, title, skills: skills.map(([id, name, ...rungs]) => ({ id, name, rungs })) });

const GAPS = [['a minor third', 3], ['a major third', 4], ['a fourth', 5], ['a fifth', 7], ['an octave', 12]];
ch(1, 'The Keyboard: Finding Every Note',
  ['half-steps', 'Counting half steps',
    [1000, 25, (r) => {
      const a = anyNote(r, 14, 34), b = anyNote(r, a[0] + 2, a[0] + 17), d = key(b) - key(a), o = floor(d / 12);
      return { kind: 'num', ask: `How many half steps is it from ${full(a)} up to ${full(b)}? Octave numbers change at C, and C4 is middle C.`, answer: d,
        steps: [o ? `${o === 1 ? 'One octave' : `${o} octaves`} up is ${full([a[0] + 7 * o, a[1]])}, ${12 * o} half steps` : 'Count every key, black and white, but not the one you start on', `${d - 12 * o ? (o ? `From there it is ${d - 12 * o} more to ${full(b)}` : `From ${full(a)} to ${full(b)} that is ${d}`) : `That is ${full(b)} already`}. E to F and B to C are half steps, with no black key between`, halves(d)] };
    }],
    [1300, 45, (r) => {
      const a = anyNote(r, 21, 34), w = int(r, 2, 6), h = int(r, 1, 9), s = pick(r, [1, -1]), mid = key(a) + 2 * w * s, k = mid - h * s, n = spellings(k), m = spellings(mid); if (h === 2 * w || abs(h - 2 * w) === 12) return null;
      return text(`Start on ${full(a)}. Go ${s > 0 ? 'up' : 'down'} ${w} whole steps, then ${s > 0 ? 'down' : 'up'} ${h} half step${h > 1 ? 's' : ''}. Which key do you land on? Include the octave number (middle C is C4).`, n[0], 'a key, e.g. F#3 or Gb3',
        [`${w} whole steps are ${2 * w} half steps, which lands on ${m[0]}`, `Overall that is ${2 * w} − ${h} = ${2 * w - h}, so ${halves(abs(2 * w - h))} ${(2 * w - h) * s > 0 ? 'up' : 'down'} from ${full(a)}`, usual(k)], { accept: n });
    }]],
  ['keyboard-intervals', 'Moving by intervals',
    [1200, 40, (r) => {
      const a = anyNote(r, 21, 34), g = sample(r, GAPS, 3), s = pick(r, [[1, 1, -1], [1, -1, 1], [-1, 1, 1], [-1, -1, 1], [1, -1, -1]]), t = g.reduce((x, [, h], i) => x + h * s[i], 0), n = spellings(key(a) + t); if (!t) return null;
      return text(`Start on ${full(a)}. Go ${g.map(([w], i) => `${s[i] > 0 ? 'up' : 'down'} ${w}`).join(', then ')}. Which key do you land on? Include the octave number (middle C is C4).`, n[0], 'a key, e.g. F#3 or Gb3',
        ['In half steps: a minor third is 3, a major third 4, a fourth 5, a fifth 7 and an octave 12', `${g.map(([, h], i) => `${s[i] > 0 ? (i ? '+ ' : '') : '− '}${h}`).join(' ')} = ${t < 0 ? '−' : ''}${abs(t)}`, `${halves(abs(t))} ${t > 0 ? 'up' : 'down'} from ${full(a)} is ${usual(key(a) + t)}`], { accept: n });
    }],
    [1400, 60, (r) => {
      const a = anyNote(r, 10, 26), b = anyNote(r, a[0] + 9, a[0] + 24), d = key(b) - key(a) - 1, o = floor(d / 12); let bl = 0; for (let k = key(a) + 1; k < key(b); k++) if ([1, 3, 6, 8, 10].includes(k % 12)) bl++;
      return { kind: 'nums', ask: `How many white keys and how many black keys lie strictly between ${full(a)} and ${full(b)}? Octave numbers change at C.`, fields: [{ label: 'White', answer: d - bl }, { label: 'Black', answer: bl }],
        steps: [`From ${full(a)} to ${full(b)} is ${d + 1} half steps, so ${d} keys lie between`, `Each full octave of 12 keys has 7 white and 5 black: ${o} of them give ${7 * o} and ${5 * o}`, `The remaining ${d - 12 * o} keys add ${d - bl - 7 * o} white and ${bl - 5 * o} black`, `${d - bl} white and ${bl} black`] };
    }]]);

ch(2, 'Scales and Keys',
  ['scale-degrees', 'Notes of a scale',
    [1250, 45, (r) => {
      const k = pick(r, KEYS), s = scale(tonic(k)), d = sample(r, [2, 3, 4, 5, 6, 7], 3), a = d.map((i) => s[i - 1]);
      return text(`Write the ${ORD[d[0]]}, ${ORD[d[1]]} and ${ORD[d[2]]} notes of the ${nm(s[0])} major scale, in that order.`, names(a), 'three notes, e.g. D, F#, Bb',
        ['The pattern is W W H W W W H, and each letter is used once', `${names(s)}`, `So ${names(a)}`]);
    }],
    [1500, 60, (r) => {
      const k = pick(r, KEYS), t = up(tonic(k), 5, 9), s = scale(t, MIN), d = sample(r, [2, 3, 4, 5, 6, 7], 3), a = d.map((i) => s[i - 1]);
      return text(`Write the ${ORD[d[0]]}, ${ORD[d[1]]} and ${ORD[d[2]]} notes of the ${nm(t)} natural minor scale, in that order.`, names(a), 'three notes, e.g. D, F#, Bb',
        [`The relative major is 3 half steps up: ${nm(tonic(k))} major, with ${sig(k)}`, `Start its notes on ${nm(t)}: ${names(s)}`, `So ${names(a)}`]);
    }]],
  ['key-relations', 'Keys and their relatives',
    [1400, 60, (r) => {
      const k = pick(r, KEYS), s = scale(tonic(k)), l = shuffle(r, s), a = `${nm(s[0])}, ${nm(s[5])}m`;
      return text(`A tune in a major key uses exactly these seven notes: ${names(l)}. Name the key, then its relative minor.`, a, 'e.g. D, Bm',
        [`There ${abs(k) === 1 ? 'is' : 'are'} ${sig(k)}`, k > 1 ? `Sharps arrive in the order F C G D A E, so the last is ${nm(s[6])}, and the tonic is a half step above it` : k < -1 ? 'Flats arrive in the order B E A D G C, and the second-to-last one names the key' : `That is ${nm(s[0])} major: C has none, G one sharp, F one flat`, `The relative minor starts on the 6th note, ${nm(s[5])}: ${a}`]);
    }],
    [1650, 100, (r) => {
      const T = [['major', MAJ], ['natural minor', MIN], ['major pentatonic', [0, 2, 4, null, 7, 9, null]], ['minor pentatonic', [0, null, 3, 5, 7, null, 10]]], mk = () => { const k = pick(r, KEYS), [w, m] = pick(r, T), t = w.includes('minor') ? up(tonic(k), 5, 9) : tonic(k); return [`${nm(t)} ${w}`, m.flatMap((h, i) => (h === null ? [] : [up(t, i, h)]))]; };
      const [p, x] = mk(), [q, y] = mk(), on = (l) => new Set(l.map((n) => mod(key(n), 12))), X = on(x), Y = on(y), both = x.filter((n) => Y.has(mod(key(n), 12))); if (p === q || both.length === min(X.size, Y.size)) return null;
      return { kind: 'nums', ask: `Compare the scales of ${p} and ${q}. Ignoring octaves, how many black keys does each use, and how many keys of the keyboard do they share?${/major p/.test(p + q) ? ' (Major pentatonic: notes 1, 2, 3, 5, 6 of the major scale.)' : ''}${/minor p/.test(p + q) ? ' (Minor pentatonic: notes 1, 3, 4, 5, 7 of the natural minor.)' : ''}`, fields: [{ label: `Black keys in ${p}`, answer: x.filter(black).length }, { label: `Black keys in ${q}`, answer: y.filter(black).length }, { label: 'Shared keys', answer: both.length }],
        steps: [`${p}: ${names(x)}`, `${q}: ${names(y)}`, 'Compare keys, not names: F# and Gb are one key, and Cb is the white key B', `Shared: ${names(both)}, so ${both.length}`] };
    }]]);

const SPELL = 'Letters skip one each time, so the third and fifth of a chord on D use F and A.';
ch(3, 'Chords: Notes Played Together',
  ['chord-spelling', 'Spelling and naming chords',
    [1250, 40, (r) => {
      const q = pick(r, ['', 'm', 'dim', '7', 'maj7', 'm7', '7', 'm7', 'maj7']), c = chord(pick(r, ROOTS), q), l = shuffle(r, c); if (!ok(c)) return null;
      return text(`Name the chord made of ${names(l)}, in no particular order. Types: major (C), minor (Cm), diminished (Cdim), C7, Cmaj7, Cm7.`, nm(c[0]) + q, 'e.g. F#m7',
        [`Put the letters in thirds, skipping one each time: ${names(c)}`, `From ${nm(c[0])} count ${RECIPE[q]}`, `That is ${nm(c[0])}${q}`]);
    }],
    [1450, 65, (r) => {
      const [a, b] = sample(r, ROOTS, 2), p = pick(r, ['', 'm', 'dim', 'sus4', 'sus2']), q = pick(r, ['7', 'maj7', 'm7']), c = chord(a, p), d = chord(b, q); if (!ok([...c, ...d])) return null;
      return text(`Spell ${nm(a)}${p}, then ${nm(b)}${q}, each from the root up. Use the correct letter for each note.`, `${names(c)}, ${names(d)}`, 'seven notes, e.g. C, Eb, G, D, F#, A, C',
        [`${nm(a)}${p}: ${RECIPE[p]}, giving ${names(c)}`, `${nm(b)}${q}: ${RECIPE[q]}, giving ${names(d)}`, p.startsWith('sus') ? `A sus chord has no third: the ${p === 'sus4' ? '4th' : '2nd'} note of the scale stands in for it` : SPELL]);
    }],
    [1600, 80, (r) => {
      const Q = Object.keys(QUAL), [a, b] = sample(r, ROOTS, 2), p = pick(r, Q), q = pick(r, Q), c = chord(a, p), d = chord(b, q), D = d.map(nm), s = c.filter((n) => D.includes(nm(n))), K = d.map((n) => mod(key(n), 12)); if (!ok([...c, ...d]) || !s.length || c.filter((n) => K.includes(mod(key(n), 12))).length !== s.length) return null;
      return text(`When the hand moves from ${nm(a)}${p} to ${nm(b)}${q}, some notes can stay. Which notes do the two chords share? List them in the order they appear in ${nm(a)}${p}, from its root up.`, names(s), 'one or more notes, e.g. F#, A',
        [`${nm(a)}${p} counts ${RECIPE[p]}: ${names(c)}`, `${nm(b)}${q} counts ${RECIPE[q]}: ${names(d)}`, `In both: ${names(s)}`]);
    }]],
  ['roman-numerals', 'Chords of a key',
    [1350, 50, (r) => {
      const k = pick(r, KEYS), d = sample(r, [0, 1, 2, 3, 4, 5], 4), c = diatonic(k), a = d.map((i) => c[i]).join(', ');
      return text(`In the key of ${nm(tonic(k))} major, which chords are ${d.map((i) => DEG[i][0]).join(', ')}?`, a, 'four chords, e.g. C, Dm, F, G',
        [`The scale is ${names(scale(tonic(k)))}`, 'Chords on notes 1, 4 and 5 are major (capital numerals); those on 2, 3 and 6 are minor', a]);
    }],
    [1700, 100, (r) => {
      const [k, j] = sample(r, KEYS, 2), d = sample(r, [0, 1, 2, 3, 4, 5], 4), c = d.map((i) => diatonic(k)[i]), a = d.map((i) => diatonic(j)[i]).join(', '); if (KEYS.filter((x) => c.every((y) => diatonic(x).includes(y))).length > 1 || abs(k - j) === 12) return null;
      return text(`The chords ${c.join(', ')} all belong to one major key. A singer needs the song in ${nm(tonic(j))} major instead. Write the four new chords, in order.`, a, 'four chords, e.g. C, Dm, F, G',
        [`Only ${nm(tonic(k))} major holds all four: its chords are ${diatonic(k).join(', ')}, and one on the 7th note`, `There they are ${d.map((i) => DEG[i][0]).join(', ')}`, `The scale of ${nm(tonic(j))} is ${names(scale(tonic(j)))}`, `The same numerals give ${a}`]);
    }]]);

/** A close-position triad from its lowest note: inversion 0, 1 or 2. */
const invert = (c, i) => [...c.slice(i), ...c.slice(0, i).map(([s, a]) => [s + 7, a])], INV = ['root position', 'first inversion', 'second inversion', 'third inversion'];
const gaps = (l) => l.slice(1).map((n, i) => key(n) - key(l[i])).join(' and '), move = (a, b) => a.reduce((s, n, i) => s + abs(key(n) - key(b[i])), 0);
/** Every close position of a triad near a hand, nearest first. */
const near = (hand, c) => [-7, 0, 7].flatMap((o) => [0, 1, 2].map((i) => invert(c, i).map(([s, a]) => [s + o, a]))).sort((a, b) => move(hand, a) - move(hand, b));
const TRI = ROOTS.flatMap((n) => ['', 'm'].map((q) => [nm(n) + q, chord(n, q)])).filter(([, c]) => ok(c));
ch(4, 'Inversions and Smooth Chord Changes',
  ['name-inversion', 'Which chord, which inversion?',
    [1350, 45, (r) => {
      const q = pick(r, ['', 'm', 'dim']), root = pick(r, ROOTS), c = chord([root[0] - 7 * int(r, -1, 2), root[1]], q), i = int(r, 0, 2), l = invert(c, i); if (!ok(c)) return null; const s = shuffle(r, l);
      return text(`You hear ${s.map(full).join(', ')} together. Name the chord (major C, minor Cm or diminished Cdim), then its position: 0 for root position, 1 for first inversion, 2 for second.`, `${nm(c[0])}${q}, ${i}`, 'e.g. Fm, 2',
        [`From the bottom up: ${l.map(full).join(', ')}, with gaps of ${gaps(l)} half steps`, i ? 'The root is the note directly above the wider gap, 5 or 6 half steps' : 'Neither gap is 5 or more, so the root is already at the bottom', `${nm(c[0])}${q} with its ${['root', 'third', 'fifth'][i]} lowest: ${INV[i]}`]);
    }],
    [1550, 70, (r) => {
      const q = pick(r, ['7', 'maj7', 'm7']), root = pick(r, ROOTS), c = chord(root, q), i = int(r, 1, 3), drop = 7 * int(r, 0, 1), bass = [c[i][0] - drop - 7 * int(r, 1, 2), c[i][1]]; if (!ok(c)) return null;
      const up3 = shuffle(r, c.filter((_, j) => j !== i)).reduce((l, n) => { let s = n[0] - drop; while (l.length && key([s, n[1]]) < key(l.at(-1))) s += 7; return [...l, [s, n[1]]]; }, []); if (up3[2][0] > 48 || key(bass) > key(up3[0])) return null;
      return text(`From the bottom up, two hands play ${[bass, ...up3].map(full).join(', ')}. The chord is a 7, maj7 or m7 type. Write it as a slash chord, with the bass note after the slash.`, `${nm(c[0])}${q}/${nm(bass)}`, 'e.g. Em7/G',
        [`Forget the octaves and stack the letters in thirds: ${names(c)}`, `From ${nm(c[0])}, count ${RECIPE[q]}: ${nm(c[0])}${q}`, `The lowest note is ${nm(bass)}, so it is ${nm(c[0])}${q}/${nm(bass)}, a ${INV[i]}`]);
    }]],
  ['voice-leading', 'The smallest move',
    [1600, 90, (r) => {
      const [a, b] = sample(r, TRI, 2), hand = invert(a[1], int(r, 0, 2)), l = near(hand, b[1]), m = move(hand, l[0]);
      return { kind: 'num', ask: `The right hand holds ${hand.map(full).join(', ')}, a chord of ${a[0]}. It moves to ${b[0]} in any close position (three notes within an octave). Lowest goes to lowest, middle to middle, highest to highest. What is the smallest possible total movement, in half steps?`, answer: m,
        steps: [`${b[0]} is ${names(b[1])}. Try its three positions near the hand`, ...l.slice(0, 3).map((x) => `${x.map(full).join(', ')}: ${x.map((n, i) => abs(key(n) - key(hand[i]))).join(' + ')} = ${move(hand, x)}`), `The smallest is ${m}`] };
    }],
    [1850, 150, (r) => {
      const k = pick(r, KEYS), d = [int(r, 0, 5)]; while (d.length < 4) { const x = int(r, 0, 5); if (!d.includes(x)) d.push(x); }
      const s = scale(tonic(k)), c = d.map((i) => chord(s[i], DEG[i][1]).map(([p, q]) => [s[i][0] > 34 ? p - 7 : p, q])), hands = [invert(c[0], int(r, 0, 2))], m = [];
      for (const x of c.slice(1)) { const h = hands.at(-1), l = near(h, x); if (move(h, l[0]) === move(h, l[1])) return null; hands.push(l[0]); m.push(move(h, l[0])); }
      const n = d.map((i) => nm(s[i]) + DEG[i][1]);
      return { kind: 'nums', ask: `The right hand starts on ${hands[0].map(full).join(', ')} and plays ${n.join(', ')}. At each change it takes the close position with the smallest total movement, lowest to lowest, middle to middle, highest to highest. How many half steps does each change take in all?`, fields: m.map((v, i) => ({ label: `${n[i]} to ${n[i + 1]}`, answer: v })),
        steps: [...m.map((v, i) => `${n[i + 1]}: ${hands[i].map(full).join(', ')} goes to ${hands[i + 1].map(full).join(', ')}, moving ${hands[i].map((x, j) => abs(key(x) - key(hands[i + 1][j]))).join(' + ')} = ${v}`), 'Shared notes stay put, and the other fingers go to their nearest neighbours'] };
    }]]);

// Lengths in sixteenths of a whole note.
const LEN = [['whole', 16], ['dotted half', 12], ['half', 8], ['dotted quarter', 6], ['quarter', 4], ['dotted eighth', 3], ['eighth', 2], ['sixteenth', 1]], an = (w) => `${/^[aeiou]/.test(w) ? 'an' : 'a'} ${w}`, and = (l) => `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
ch(5, 'Rhythm: Counting Time',
  ['bar-arithmetic', 'Filling bars and counting seconds',
    [1100, 35, (r) => {
      const n = pick(r, [3, 4]), l = Array.from({ length: int(r, 3, 5) }, () => [...pick(r, LEN.slice(3)), r() < 0.3]), t = l.reduce((s, x) => s + x[1], 0), left = 4 * n - t; if (left < 1) return null;
      return { kind: 'num', ask: `A bar of ${n}/4 so far holds ${and(l.map(([w, , rest]) => `${an(w)} ${rest ? 'rest' : 'note'}`))}. How many quarter-note beats are left to fill?`, answer: left / 4,
        steps: ['A rest counts just like a note of the same length, and a dot adds half as much again', `In beats: ${l.map((x) => x[1] / 4).join(' + ')} = ${t / 4}`, `${n} − ${t / 4} = ${left / 4}`] };
    }],
    [1450, 65, (r) => {
      const six = r() < 0.4, bpm = 2 * int(r, 25, 80), beat = six ? 6 : 4, bars = int(r, 2, 12), n = six ? 6 : pick(r, [3, 4]), [w, a] = pick(r, LEN.slice(1, 5)), [v, b] = pick(r, LEN.slice(4)), t = bars * (six ? 12 : 4 * n) + a + b, sec = (t / beat) * (60 / bpm);
      return { kind: 'num', ask: `A piece in ${n}/${six ? 8 : 4} goes at ${bpm} beats a minute, where the beat is a ${six ? 'dotted quarter' : 'quarter'} note. A singer rests for ${bars} full bars, then holds ${an(w)} note tied to ${an(v)} note. How many seconds pass from the start of the rest to the end of the held note? Give 2 decimal places.`, answer: sec, near: 0.011, unit: 's',
        steps: [`One bar is ${six ? '6 eighth notes, which is 2 beats' : `${n} beats`}, so the rest is ${bars * (six ? 2 : n)} beats`, `A tie adds the lengths: ${a / 4} + ${b / 4} = ${(a + b) / 4} quarter notes${six ? `, which is ${round((a + b) / 6, 3)} beats of a dotted quarter` : ''}`, `${round(t / beat, 3)} beats × 60/${bpm} = ${round(sec, 2)} s`] };
    }]],
  ['onsets', 'Where the notes fall',
    [1450, 65, (r) => {
      const l = []; let t = 0; while (t < 16) { const x = pick(r, LEN.slice(2, 7).filter(([, d]) => d % 2 === 0)); if (t + x[1] > 16) continue; l.push([...x, r() < 0.35, t]); t += x[1]; }
      const [how, left] = pick(r, [['half notes on 1 and 3', [0, 8]], ['four quarter notes', [0, 4, 8, 12]], ['a dotted half note, then a quarter note', [0, 12]], ['a dotted quarter note, an eighth note, then a half note', [0, 6, 8]], ['a quarter note, a half note, then a quarter note', [0, 4, 12]]]);
      const count = (x) => `${floor(x / 4) + 1}${x % 4 ? '&' : ''}`, on = l.filter((x) => !x[2]).map((x) => x[3]), at = on.filter((x) => !left.includes(x)).map(count); if (l.length < 4 || l.length > 6 || !at.length) return null;
      return text(`A bar of 4/4 is counted 1 & 2 & 3 & 4 &. The left hand plays ${how}. The right hand has ${and(l.map(([w, , rest]) => `${an(w)} ${rest ? 'rest' : 'note'}`))}, in that order. On which counts does the right hand strike a note without the left?`, at.join(', '), 'write the & after a beat as 2&, e.g. 1, 2&',
        ['Each count, number or &, is an eighth note long. A rest takes time but strikes nothing', `The right hand strikes on ${on.map(count).join(', ')}`, `The left hand strikes on ${left.map(count).join(', ')}`, `Right hand alone: ${at.join(', ')}`]);
    }],
    [1650, 90, (r) => {
      const [a, b] = sample(r, [2, 3, 4, 5, 6, 7, 8, 9], 2), n = pick(r, [2, 3, 4]), bpm = 2 * int(r, 25, 70), g = gcd(a, b), L = (a * b) / g, bar = (n * 60000) / bpm; if (g === min(a, b)) return null;
      return { kind: 'nums', ask: `In one bar of ${n}/4 at ${bpm} quarter-note beats a minute, the right hand plays ${a} evenly spaced notes and the left hand ${b}, both starting on beat 1. At how many different moments in the bar is a note struck? What is the shortest gap between two moments, in ms, to the nearest whole number?`, fields: [{ label: 'Moments', answer: a + b - g }, { label: 'Shortest gap, ms', answer: bar / L, near: 0.6 }],
        steps: [`Cut the bar into ${L} equal parts, the least common multiple. The hands strike every ${L / a} and every ${L / b} parts`, `They meet ${g === 1 ? 'only on beat 1' : `${g} times`}, so there are ${a} + ${b} − ${g} = ${a + b - g} moments`, 'The nearest two strikes that do not coincide are 1 part apart', `The bar lasts ${n} × 60000/${bpm} = ${round(bar, 1)} ms, and ${round(bar, 1)} ÷ ${L} = ${round(bar / L, 1)} ms`] };
    }]]);

const place = (s, clef) => { const p = s - (clef === 'treble' ? 30 : 18), q = p < 0 ? -p : p - 8; if (p >= 0 && p <= 8) return p % 2 ? `in space ${(p + 1) / 2}` : `on line ${p / 2 + 1}`; const w = p < 0 ? 'below' : 'above', k = floor(q / 2); return q % 2 ? (k ? `in the space just ${w} ledger line ${k} ${w} the staff` : `in the space just ${w} the staff`) : `on ledger line ${k} ${w} the staff`; };
const inKey = (s, k) => [s, scale(tonic(k)).find((n) => mod(n[0] - s, 7) === 0)[1]];
const staff = (r) => { const k = pick(r, KEYS), t = int(r, 26, 42), b = int(r, 14, 30); return { k, t: inKey(t, k), b: inKey(b, k), ask: `The key signature has ${sig(k)}. One note sits ${place(t, 'treble')} (treble clef), another ${place(b, 'bass')} (bass clef). Count lines and spaces from the bottom, ledger lines outwards.` }; };
const order = (k) => (k ? `${sig(k)[0].toUpperCase()}${sig(k).slice(1)}: ${(k > 0 ? 'FCGDAEB' : 'BEADGCF').slice(0, abs(k)).split('').map((x) => x + (k > 0 ? '#' : 'b')).join(', ')}, in every octave` : 'No sharps or flats, so both are white keys');
ch(6, 'Reading Notes on the Staff',
  ['staff-notes', 'From the staff to the keyboard',
    [1300, 50, (r) => {
      const { k, t, b, ask } = staff(r);
      return text(`${ask} Name both, treble first, with octave numbers (middle C is C4).`, `${full(t)}, ${full(b)}`, 'e.g. F#5, Bb2',
        ['Treble line 2 is G4 and bass line 4 is F3. Each line or space is one letter', `The letters are ${LET[mod(t[0], 7)]}${floor(t[0] / 7)} and ${LET[mod(b[0], 7)]}${floor(b[0] / 7)}`, order(k), `${full(t)} and ${full(b)}`]);
    }],
    [1550, 75, (r) => {
      const { k, t, b, ask } = staff(r), d = key(t) - key(b); if (d < 3) return null;
      return { kind: 'num', ask: `${ask} How many half steps apart are they?`, answer: d,
        steps: ['Treble line 2 is G4 and bass line 4 is F3. Each line or space is one letter', order(k), `The notes are ${full(t)} and ${full(b)}`, `${floor(d / 12) ? `${12 * floor(d / 12)} half steps for the octaves, plus ${d % 12}` : 'Count every key'}: ${d}`] };
    }]],
  ['interval-size', 'Interval numbers and spelling',
    [1350, 45, (r) => {
      const a = [int(r, 14, 34), pick(r, [-1, 0, 1])], s = int(r, 1, 12), b = [a[0] + s, pick(r, [-1, 0, 1])], d = key(b) - key(a), swap = r() < 0.5; if (d < 1 || [a, b].some((n) => n[1] && !black(n)) || abs(d - (12 * s) / 7) > 1.2) return null;
      return { kind: 'nums', ask: `One note is ${full(swap ? b : a)} and the other is ${full(swap ? a : b)}. What is the interval's number, counting letters with both ends included (C up to E is a third, 3)? How many half steps is it?`, fields: [{ label: 'Interval number', answer: s + 1 }, { label: 'Half steps', answer: d }],
        steps: [`Letters from ${full(a)} up to ${full(b)}: ${Array.from({ length: s + 1 }, (_, i) => LET[(a[0] + i) % 7]).join(' ')}, so ${s + 1}. Sharps and flats do not change the number`, `Half steps, counting every key: ${d}`, s > 7 ? 'An octave is number 8 and 12 half steps, so past it add 7 to the number and 12 to the half steps' : 'On the staff, odd numbers join line to line or space to space'] };
    }],
    [1500, 60, (r) => {
      const [s, h] = pick(r, [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5], [3, 6], [4, 6], [4, 7], [5, 8], [5, 9], [6, 10], [6, 11]]), a = [int(r, 21, 41), pick(r, [-1, 0, 1])], d = pick(r, [1, -1]), b = up(a, s * d, h * d); if (a[1] && !black(a) || !ok([b])) return null;
      return text(`Which note is a ${WORD[s + 1]} ${d > 0 ? 'above' : 'below'} ${full(a)}, exactly ${h} half step${h > 1 ? 's' : ''} away? Use the letter that makes it a ${WORD[s + 1]}, and include the octave number.`, full(b), 'e.g. Gb3',
        [`A ${WORD[s + 1]} spans ${s + 1} letters: ${Array.from({ length: s + 1 }, (_, i) => LET[mod(a[0] + i * d, 7)]).join(' ')}`, `Plain ${full([b[0], 0])} is ${abs(key([b[0], 0]) - key(a))} half steps away`, b[1] ? `We need ${h}, so it is ${b[1] > 0 ? 'raised with a sharp' : 'lowered with a flat'}: ${full(b)}` : `That is already ${h}: ${full(b)}`], { accept: [] });
    }]]);

ch(7, 'Your First Pieces',
  ['transpose', 'Moving a melody',
    [1300, 55, (r) => {
      const k = pick(r, KEYS), s = scale(tonic(k)), f = [int(r, 1, 5)]; while (f.length < 6) f.push(max(1, min(5, f.at(-1) + pick(r, [-2, -1, -1, 0, 1, 1, 2])))); if (new Set(f).size < 3) return null; const a = f.map((i) => s[i - 1]);
      return text(`Your right thumb (finger 1) rests on ${nm(s[0])} and the five fingers cover the first five notes of ${nm(s[0])} major. Which notes do fingers ${f.join(' ')} play?`, names(a), 'six notes, e.g. E, E, F, G, G, F',
        [`The first five notes go up by W W H W: ${names(s.slice(0, 5))}`, 'Each finger keeps its own note', names(a)]);
    }],
    [1600, 90, (r) => {
      const [k, j] = sample(r, KEYS, 2), s = scale(tonic(k)), t = scale(tonic(j)), d = [pick(r, [0, 2, 4])]; while (d.length < 6) d.push(mod(d.at(-1) + pick(r, [-2, -1, -1, 1, 1, 2, 3]), 7)); if (new Set(d).size < 4 || abs(k - j) === 12) return null; const a = d.map((i) => t[i]);
      return text(`A melody in ${nm(s[0])} major goes ${names(d.map((i) => s[i]))}. Move it to ${nm(t[0])} major, keeping every step of the tune the same. Write the new notes.`, names(a), 'six notes, e.g. E, F#, G, A, B, C#',
        [`In ${nm(s[0])} major these are notes ${d.map((i) => i + 1).join(', ')} of the scale`, `${nm(t[0])} major is ${names(t)}`, `The same numbers give ${names(a)}`]);
    }]],
  ['pickup', 'Pickups and the last bar',
    [1450, 65, (r) => {
      const n = pick(r, [3, 4]), p = pick(r, [0.5, 1, 1.5, 2]), bars = int(r, 7, 31), v = int(r, 2, 4), bpm = pick(r, [60, 72, 80, 90, 96, 100, 108, 120]), b = p + bars * n + n - p, sec = (v * b * 60) / bpm;
      return { kind: 'nums', ask: `A song in ${n}/4 begins with a pickup lasting ${p} beat${p > 1 ? 's' : ''}, then ${bars} full bars, then a last bar shortened so that it and the pickup make one full bar. At which point in the bar, counted in beats from 1, does the pickup start? How long is the last bar? How many seconds do ${v} verses take at ${bpm} beats a minute, played without a gap?`, fields: [{ label: 'Pickup starts at beat', answer: n + 1 - p }, { label: 'Last bar, beats', answer: n - p }, { label: 'Time, s', answer: round(sec, 6), near: 0.11 }],
        steps: [`The pickup ends where beat ${n + 1} would be, so it starts at ${n + 1} − ${p} = ${n + 1 - p}${p % 1 ? ', where .5 is the & of a beat' : ''}`, `The last bar has ${n} − ${p} = ${beats(n - p)}`, `A verse is ${bars + 1} bars' worth, ${b} beats, and ${v} verses are ${v * b}`, `${v * b} × 60 ÷ ${bpm} = ${round(sec, 2)} s`] };
    }]],
  ['harmonise', 'Choosing chords for a tune',
    [1550, 75, (r) => {
      const k = pick(r, KEYS), s = scale(tonic(k)), C = [0, 3, 4].map((i) => [nm(s[i]), [i, (i + 2) % 7, (i + 4) % 7]]), bars = Array.from({ length: 4 }, () => { const c = pick(r, C); return [c[0], sample(r, c[1], 2)]; }); if (new Set(bars.map((b) => b[0])).size < 3) return null;
      return text(`A tune in ${nm(s[0])} major is played over the chords I, IV and V, one chord to a bar, chosen so that both notes of the bar are in the chord. The bars hold ${bars.map(([, d]) => names(d.map((i) => s[i])).replace(', ', ' ')).join(' | ')}. Name the four chords.`, bars.map((b) => b[0]).join(', '), 'four chords, e.g. C, F, G, C',
        [`I, IV and V are ${C.map(([c, d]) => `${c} (${names(d.map((i) => s[i]))})`).join(', ')}`, 'Any two notes of one of these chords rule out the other two', bars.map((b) => b[0]).join(', ')]);
    }]]);

export default { id: 'music', name: 'Music theory', chapters };
