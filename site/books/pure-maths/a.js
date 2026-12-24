// Chapters 1 to 3, the deeper pass: arguments that cover every case, kinds of expression, and the roles of letters.
import { T, br, chain, choose, frac, int, mc, nonzero, num, pick, plus, poly, range, sample, shuffle, sort, spot, tf, times, uniq, words } from './lib.js';

// ---------- 1. Reasons and answers
/** T(n) = a n^2 + b n, or a n^3: the sum of T(i) - T(i - 1) telescopes. */
const tele = (r) => {
  const cubic = r() < 0.25, a = int(r, 1, cubic ? 5 : 9), b = cubic ? 0 : nonzero(r, -9, 9), F = pick(r, ['T', 'F', 'G', 'S']), i = pick(r, ['i', 'j', 'k']), m = pick(r, ['m', 't']);
  const Tn = (x) => (cubic ? `${a === 1 ? '' : a}${x}^3` : poly([a, b, 0], x)), term = cubic ? poly([3 * a, -3 * a, a], i) : poly([2 * a, b - a], i), wrong = cubic ? poly([3 * a, 3 * a, a], i) : poly([2 * a, b + a], i);
  return { a, b, F, i, m, Tn, term, wrong, claim: `$\\sum_{${i}=1}^{n} (${term}) = ${Tn('n')}$ for every positive integer $n$.` };
};
const telescope = [
  [1350, 90, (r) => {
    const { F, i, m, Tn, term, claim } = tele(r), d = `${F}(${i}) - ${F}(${i} - 1)`, long = `(${F}(1) - ${F}(0)) + (${F}(2) - ${F}(1))`, end = `${F}(n) - ${F}(0)`;
    return chain(r, claim, [
      [`Write $${F}(${m}) = ${Tn(m)}$ for every whole number $${m} \\ge 0$.`, `$${F}(${m}) = ${Tn(m)}$`],
      [`From $${F}(${m}) = ${Tn(m)}$, multiplying out gives $${d} = ${term}$.`, `$${d}`, `$${F}(${m}) = ${Tn(m)}$`],
      [`So each term of the sum is a difference $${d}$, and the sum is $${long} + \\cdots + (${F}(n) - ${F}(n - 1))$.`, `$${long}`, `$${d}`],
      [`In $${long} + \\cdots$ each $${F}$ value appears once with a plus and once with a minus, except in $${end}$.`, `$${end}$`, `$${long}`],
      [`Since $${F}(0) = 0$, the sum $${end}$ equals $${Tn('n')}$.`, null, `$${end}$`],
    ], ['Nothing here depends on which $n$ was picked, so one argument covers every case.', `The work is in one line: each term is the gap between two neighbouring values of $${F}$.`, 'A sum of gaps is the last value minus the first. This is the gnomon picture in symbols.']);
  }],
  [1600, 120, (r) => {
    const { a, b, F, i, m, Tn, term, wrong, claim } = tele(r), d = `${F}(${i}) - ${F}(${i} - 1)`, val = (n) => (b === 0 ? a * n ** 3 : a * n * n + b * n);
    if (r() < 0.25) { // checking cases is not a proof
      const rows = range(1, 3).map((n) => `For $n = ${n}$ the sum is $${val(n)}$, and the formula gives $${val(n)}$.`), last = 'The same pattern continues, so the formula holds for every positive integer $n$.', R = ['Finitely many checked cases say nothing about the cases not checked', 'One of the checked values is worked out wrongly', 'The formula was never tested at $n = 0$'];
      const because = shuffle(r, R);
      return { kind: 'flaw', ask: 'Find the first line that does not follow, or say that every line holds.', claim, lines: [...rows, last], bad: 3, because, right: because.indexOf(R[0]), steps: ['Line 4 fails. Three cases are evidence, not a reason.', 'The arithmetic in the first three lines is right, and the claim is even true. The proof still has a gap of infinitely many cases.', `A real proof shows why: each term is $${d}$ for $${F}(${m}) = ${Tn(m)}$, so the sum collapses.`], data: { kind: 'cases' } };
    }
    return spot(r, {
      claim, data: { kind: 'tele' },
      rows: [
        [`Write $${F}(${m}) = ${Tn(m)}$.`],
        [`Multiplying out, $${d} = ${term}$ for every $${i}$.`, [`Multiplying out, $${d} = ${wrong}$ for every $${i}$.`, `$${d}$ is multiplied out wrongly`, `The difference is $${term}$. Try $${i} = 1$: $${F}(1) - ${F}(0) = ${val(1)}$.`]],
        [`So the sum is $(${F}(1) - ${F}(0)) + (${F}(2) - ${F}(1)) + \\cdots + (${F}(n) - ${F}(n - 1))$.`],
        [`Every value cancels except two, leaving $${F}(n) - ${F}(0)$.`, [`Every value cancels except two, leaving $${F}(n) - ${F}(1)$.`, `The first bracket leaves $-${F}(0)$ behind, not $-${F}(1)$`, `$${F}(1)$ appears twice, with opposite signs, so it cancels. $${F}(0)$ and $${F}(n)$ appear once each.`], [`Every value cancels except two, leaving $${F}(n) + ${F}(0)$.`, `$${F}(0)$ is left with a minus sign`, `The first bracket is $${F}(1) - ${F}(0)$, so $${F}(0)$ survives with a minus.`]],
        [`As $${F}(0) = 0$, the sum is $${F}(n) = ${Tn('n')}$.`],
      ],
      extra: ['Finitely many checked cases say nothing about the rest', `The letter $${i}$ is used after the sum has ended`, 'The argument only works when $n$ is even'],
      sound: ['Each term is a gap between neighbouring values, and a sum of gaps is the last value minus the first.', 'No particular $n$ was used, so this is a proof for every $n$ at once.'],
    });
  }],
];
const gap = [
  [1450, 80, (r) => {
    const a = int(r, 3, 16), b = int(r, 1, a - 1), k = pick(r, [1, 1, 1, 2, 3, 0]), fits = [];
    for (let x = 2; x <= 27; x++) for (let y = 1; y < x; y++) if (Math.abs(a * y - b * x) === k && (x !== a || y !== b)) fits.push([x, y]);
    if (!fits.length) return null; const [c, d] = pick(r, fits);
    return num(`Pieces are rearranged inside a $${a + c} \\times ${b + d}$ frame. The eye sees a straight diagonal from $(0, 0)$ to $(${a + c}, ${b + d})$. In fact the pieces meet at $(${a}, ${b})$ on one side of it and at $(${c}, ${d})$ on the other. What is the area of the four-sided gap with corners $(0, 0)$, $(${a}, ${b})$, $(${a + c}, ${b + d})$, $(${c}, ${d})$? Enter $0$ if there is none.`, k, [`The edges have slopes $${frac(b, a)}$ and $${frac(d, c)}$. ${k ? 'They differ, so the "diagonal" is two bent lines with a thin parallelogram between them.' : 'They are equal, so the points do lie on one line.'}`, `A parallelogram with sides $(a, b)$ and $(c, d)$ from the origin has area $|ad - bc| = |${a} \\times ${d} - ${b} \\times ${c}| = ${k}$.`, 'A picture cannot show a gap this thin, so a picture alone proves nothing.'], { data: { a, b, c, d } });
  }],
  [1800, 150, (r) => {
    const p = int(r, 1, 9), q = int(r, 1, 12), k = int(r, 12, 60), base = p * (p + q) - q * q, ans = k % 2 ? -base : base;
    return num(`A sequence has $g_1 = ${p}$, $g_2 = ${q}$, and each later term is the sum of the two before it. As in the chessboard paradox, a square of side $g_{${k}}$ is cut up and its pieces seem to fill a $g_{${k - 1}} \\times g_{${k + 1}}$ rectangle. What is the rectangle's area minus the square's area?`, ans, [`The numbers are far too big to multiply out, so look for what does not change. Write $D_k = g_{k-1}g_{k+1} - g_k^2$.`, `Put $g_{k+1} = g_k + g_{k-1}$ and $g_{k-2} = g_k - g_{k-1}$ into $D_k$ and $D_{k-1}$: both come to $\\pm(g_{k-1}g_k + g_{k-1}^2 - g_k^2)$, with opposite signs. So $D_k = -D_{k-1}$.`, `So $D_k$ keeps its size and changes sign at each step. $D_2 = g_1 g_3 - g_2^2 = ${p} \\times ${p + q} - ${q * q} = ${base}$.`, `From $2$ to $${k}$ is ${k % 2 ? 'an odd' : 'an even'} number of steps, so $D_{${k}} = ${ans}$.`, ans ? 'However large the square, the picture hides a sliver of exactly this area.' : 'Here the areas agree at every step.'], { data: { p, q, k } });
  }],
];

// ---------- 2. Statements
const SET = (r, n = 4) => sample(r, range(1, 9), n).sort((x, y) => x - y);
const KINDS = {
  T: (r) => { const a = int(r, 2, 9), b = int(r, 1, 9); return pick(r, [`$${a}x + ${b}$`, `$\\sqrt{${a * a + b}}$`, `$\\{${SET(r, 3).join(', ')}\\}$`, '$\\cos^2\\theta + \\sin^2\\theta$', `$\\sum_{k=1}^{${a}} k^2$`, '$A \\cap B$', `$${a} / ${b}$`, `$${a}k + 1$`, `$\\{x \\in \\mathbb{R} : x > ${b}\\}$`]); },
  P: (r) => { const a = int(r, 2, 9), b = int(r, 1, 9), c = int(r, 10, 30); return pick(r, [`$${a}x + ${b} = ${c}$`, `$x^2 < ${c}$`, '$n$ is prime', '$x \\in A \\cap B$', '$a \\mid b$', '$x < y$', `$n = ${a}k$`, `$x^2 + y^2 = ${b}$`, `$${a} \\mid n$`]); },
  S: (r) => { const a = int(r, 2, 9), b = int(r, 1, 9), k = int(r, 2, 6), s = SET(r), n = int(r, 1, 9), lie = r() < 0.5 ? 1 : 0; return pick(r, [`$${a}(${k}) + ${b} = ${a * k + b + lie}$`, `$${n} \\in \\{${s.join(', ')}\\}$`, `$\\{${s[1]}\\} \\in \\{${s.join(', ')}\\}$`, `$\\{${s[1]}\\} \\subseteq \\{${s.join(', ')}\\}$`, `For every real $x$, $x^2 + ${b} > 0$`, `$${a} \\mid ${a * k + lie}$`, `There is an integer $n$ with $${a}n = ${a * k + lie}$`, `$\\emptyset \\subseteq \\{${a}\\}$`, `$${a * a + lie}$ is a square number`, `Every prime is odd`]); },
  I: (r) => { const a = int(r, 2, 9), b = int(r, 1, 9); return pick(r, ['Let $G$ be a finite group', `Solve $${a}x = ${b}$ for $x$`, `Let $x = ${a}$`, 'Choose $\\delta > 0$', `Suppose $n$ is a multiple of $${a}$`, 'Simplify $A \\cap (A \\cup B)$']); },
  E: (r) => { const a = int(r, 2, 9), b = int(r, 1, 9), s = SET(r, 3); return pick(r, [`$${a} \\subseteq \\mathbb{R}$`, `$${a} \\cap \\{${s.join(', ')}\\}$`, `If $${a} / ${b}$, then $${a} < ${b + 9}$`, `$\\{x \\in \\mathbb{R} : x > ${a}\\}$ is true`, `$(${a} \\mid ${a * b}) + ${b}$`, `$${a}x + ${b}$ is false`, `$\\{${s.join(', ')}\\} < ${a}$`]); },
};
const WHY = { T: 'A term names an object: a number or a set. It cannot be true or false.', P: 'A predicate has a free letter, so it is true for some values and false for others.', S: 'A statement has no free letter and is true or false. A false statement is still a statement.', I: 'An instruction tells the reader what to do or assume. It asserts nothing.', E: 'A type error puts a number where a set or a statement is needed, or the other way round.' };
const classify = (hard) => (r) => {
  const ks = hard ? [...sample(r, ['S', 'E', 'P', 'T', 'I'], 3), pick(r, ['S', 'E'])] : sample(r, ['T', 'P', 'S', 'I', 'E'], 4), items = shuffle(r, ks).map((k) => [KINDS[k](r), k]);
  if (uniq(items.map((x) => x[0])).length < 4) return null;
  return sort(r, 'What kind of expression is each?', 'T term, P predicate, S statement, I instruction, E type error', items, uniq(items.map((x) => x[1])).slice(0, 4).map((k) => WHY[k]));
};
const NS = { N: '\\mathbb{N}', Z: '\\mathbb{Z}', Q: '\\mathbb{Q}', R: '\\mathbb{R}' }, isSq = (c) => c >= 0 && Number.isInteger(Math.sqrt(c));
/** Each family: the predicate, the quantifier, and in which of N, Z, Q, R the quantified statement is true. */
const DOMS = [
  (r) => { const a = int(r, 2, 7), b = int(r, -20, 30); return [`${a}x = ${b}`, 'E', { N: b % a === 0 && b > 0, Z: b % a === 0, Q: true, R: true }, `$x = ${frac(b, a)}$ is the only candidate.`]; },
  (r) => { const c = pick(r, [2, 3, 4, 5, 9, 16, -1, -4, 0, 7, 25]); return [`x^2 = ${c}`, 'E', { N: isSq(c) && c > 0, Z: isSq(c), Q: isSq(c), R: c >= 0 }, c < 0 ? 'No real number has a negative square.' : isSq(c) ? `$${Math.sqrt(c)}$ works, where it is allowed.` : `Only $\\pm\\sqrt{${c}}$ work, and they are irrational.`]; },
  (r) => { const a = int(r, -6, 9); return [`${a} < x < ${a + 1}`, 'E', { N: false, Z: false, Q: true, R: true }, 'No integer lies strictly between two neighbouring integers, but a fraction does.']; },
  (r) => { const c = int(r, -5, 12); return [`x + ${c + 8} = 8`, 'E', { N: -c >= 1, Z: true, Q: true, R: true }, `$x = ${-c}$ is the only candidate.`]; },
  () => ['x^2 \\ge x', 'A', { N: true, Z: true, Q: false, R: false }, 'It fails exactly for $0 < x < 1$, for example $x = \\frac{1}{2}$.'],
  (r) => { const c = int(r, 0, 3); return [`x \\ge ${c}`, 'A', { N: c <= 1, Z: false, Q: false, R: false }, `The smallest natural number is $1$. The other systems contain negative numbers.`]; },
  (r) => { const c = pick(r, [2, 3, 5, 4, 9, -1]); return [`x^2 \\ne ${c}`, 'A', { N: !isSq(c), Z: !isSq(c), Q: !isSq(c), R: c < 0 }, c < 0 ? 'Squares of real numbers are never negative.' : isSq(c) ? `$x = ${Math.sqrt(c)}$ is a counterexample everywhere.` : `Only $\\pm\\sqrt{${c}}$ are counterexamples, and they are real but not rational.`]; },
  (r) => { const a = int(r, 2, 5); return [`${a}x \\ge x`, 'A', { N: true, Z: false, Q: false, R: false }, 'Multiplying a negative number by more than $1$ makes it smaller.']; },
  (r) => { const c = int(r, 2, 30), cube = Number.isInteger(Math.cbrt(c)); return [`x^3 = ${c}`, 'E', { N: cube, Z: cube, Q: cube, R: true }, cube ? `$x = ${Math.cbrt(c)}$ works.` : `Only $\\sqrt[3]{${c}}$ works, and it is irrational.`]; },
  (r) => { const a = int(r, 2, 6); return [`${a}x \\ne 1`, 'A', { N: true, Z: true, Q: false, R: false }, `$x = \\frac{1}{${a}}$ is the only counterexample.`]; },
];
const domains = (hard) => (r) => {
  const fs = sample(r, DOMS, hard ? 4 : 2).map((f) => f(r)), items = hard ? fs.map((f) => [f, pick(r, ['N', 'Z', 'Q', 'R'])]) : fs.flatMap((f) => sample(r, ['N', 'Z', 'Q', 'R'], 2).sort().map((d) => [f, d]));
  return tf(r, 'Here $\\mathbb{N} = \\{1, 2, 3, \\dots\\}$. Which are true?', items.map(([[p, q, t], d]) => [`$\\${q === 'E' ? 'exists' : 'forall'} x \\in ${NS[d]},\\; ${p}$`, t[d]]), ['The formula stays the same. What changes is where $x$ may live.', ...uniq(fs.map((f) => f[3])).slice(0, 3)]);
};
const IS = [
  (r) => { const a = int(r, 2, 9), b = int(r, 2, 9); return pick(r, [[`$${a} + ${b}$ is $${a + b}$`, 'E'], [`$${a} \\times ${b}$ is the product of $${b}$ and $${a}$`, 'E'], [`The largest element of $\\{${a}, ${a + b}\\}$ is $${a + b}$`, 'E'], [`$${a * a}$ is the square of $${a}$`, 'E']]); },
  (r) => { const p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19]), a = int(r, 2, 9); return pick(r, [[`$${p}$ is prime`, 'M'], [`$${2 * a}$ is even`, 'M'], [`$\\frac{${a}}{${a + 1}}$ is rational`, 'M'], [`$\\sqrt{2}$ is irrational`, 'M'], [`$${a * a}$ is a square number`, 'M'], [`$-${a}$ is an integer`, 'M']]); },
  (r) => { const a = int(r, 2, 6), k = int(r, 2, 4); return pick(r, [[`Every multiple of $${a * k}$ is a multiple of $${a}$`, 'S'], ['A square is a rectangle', 'S'], ['Every integer is a rational number', 'S'], [`A multiple of $${2 * a}$ is even`, 'S'], ['An equilateral triangle is an isosceles triangle', 'S'], ['Every prime above $2$ is odd', 'S']]); },
];
const jobs = (r) => {
  const items = shuffle(r, [IS[0](r), IS[1](r), IS[2](r), pick(r, IS)(r)]); if (uniq(items.map((x) => x[0])).length < 4) return null;
  return sort(r, 'Which job does "is" do in each sentence?', 'E equals ($a = b$), M member ($x \\in S$), S subset ($A \\subseteq B$)', items, ['Two names for one object: equality.', 'One object with a property, that is, one object in a set: membership.', 'Every object of one kind is of another kind: one set inside another.']);
};

// ---------- 3. Variables
/** Expressions as trees, so that the free letters are known: ['sum', i, top, body], ['int', lo, hi, t, body], ['lim', h, body], ['set', y, cond], ['q', 'forall', x, body], ['+', a, b], ['raw', tex, letters]. */
const show = (e) => { switch (e[0]) { case 'raw': return e[1]; case 'sum': return `\\sum_{${e[1]}=1}^{${e[2]}} ${wrap(e[3])}`; case 'int': return `\\int_{${e[1]}}^{${e[2]}} ${show(e[4])}\\,d${e[3]}`; case 'lim': return `\\lim_{${e[1]} \\to 0} ${wrap(e[2])}`; case 'set': return `\\{${e[1]} \\in \\mathbb{R} : ${show(e[2])}\\}`; case 'q': return `\\${e[1]} ${e[2]} \\in \\mathbb{R},\\; ${show(e[3])}`; default: return `${side(e[1])} ${e[0]} ${side(e[2])}`; } };
const wrap = (e) => (e[0] === 'raw' && !/[+=<>-]/.test(e[1].replace(/\^\{[^}]*\}|\{[^{}]*\}/g, '')) ? show(e) : `\\left(${show(e)}\\right)`);
const free = (e) => { switch (e[0]) { case 'raw': return e[2]; case 'sum': return uniq([e[2], ...free(e[3]).filter((x) => x !== e[1])]); case 'int': return uniq([e[1], e[2], ...free(e[4]).filter((x) => x !== e[3])]); case 'lim': return free(e[2]).filter((x) => x !== e[1]); case 'set': return free(e[2]).filter((x) => x !== e[1]); case 'q': return free(e[3]).filter((x) => x !== e[2]); default: return uniq([...free(e[1]), ...free(e[2])]); } };
const raw = (t, ...ls) => ['raw', t, ls.filter((x) => /^[a-z]$/.test(x))], side = (e) => (['sum', 'lim', 'q'].includes(e[0]) ? `\\left[${show(e)}\\right]` : show(e));
const EXPR = [
  (r, [i, n, x]) => ['sum', i, n, raw(`${i}^2 ${x}^{${i}}`, i, x)],
  (r, [t, x]) => ['int', '0', x, t, raw(`(${x} - ${t})`, x, t)],
  (r, [t, a, b]) => ['int', a, b, t, raw(`${t}^2`, t)],
  (r, [y, c]) => ['set', y, raw(`${y}^2 < ${c}`, y, c)],
  (r, [h, x]) => ['lim', h, raw(`\\frac{(${x} + ${h})^2 - ${x}^2}{${h}}`, x, h)],
  (r, [x, y]) => ['q', 'forall', x, raw(`${x}^2 + ${y} > 0`, x, y)],
  (r, [k, n, m]) => ['q', 'exists', k, raw(`${n} = ${m}${k}`, n, m, k)],
  (r, [i, n]) => ['+', raw(i, i), ['sum', i, n, raw(`${i}^2`, i)]],
  (r, [x, c]) => ['+', ['int', '0', '1', x, raw(`${c}${x}^2`, x, c)], raw(x, x)],
  (r, [i, n, j, a]) => ['sum', i, n, ['sum', j, i, raw(`${a}${j}`, a, j)]],
  (r, [y, x]) => ['set', y, raw(`${y} > ${x}`, y, x)],
  (r, [t, x, c]) => ['int', c, x, t, raw(`\\frac{1}{${t}}`, t)],
];
const LETTERS = ['a', 'b', 'c', 'h', 'i', 'j', 'k', 'm', 'n', 's', 't', 'u', 'x', 'y', 'z'];
const freeBound = (hard) => (r) => {
  const one = (set) => pick(r, set)(r, sample(r, LETTERS, 4)), NUMERIC = [0, 1, 2, 4, 7, 8, 9, 11].map((i) => EXPR[i]); let e = hard ? [pick(r, ['=', '+', '<']), one(NUMERIC), one(NUMERIC)] : one(EXPR);
  if (hard && r() < 0.5) { const f = free(e).filter((x) => /^[a-z]$/.test(x)); if (f.length) e = ['q', pick(r, ['forall', 'exists']), pick(r, f), e]; }
  const fr = free(e).filter((x) => /^[a-z]$/.test(x)).sort(), t = show(e);
  if (t.length > 170) return null;
  return { kind: 'text', ask: `Which letters are free in $${t}$?`, answer: fr.length ? fr.join(' ') : 'none', accept: fr.length ? [] : ['-', 'no letters'], hint: 'the free letters in alphabetical order, like a n, or the word none', steps: ['A letter is bound if an operator introduces it: the index of a sum, the $d\\,$letter of an integral, the letter under a limit, the letter before the colon in a set, the letter after $\\forall$ or $\\exists$.', 'A bound letter means nothing outside its operator. The same letter written outside is a different, free letter.', 'The limits of a sum or an integral are outside it, so letters in them are free.', fr.length ? `Free here: $${fr.join(', ')}$. The value depends on these and on nothing else.` : 'Nothing is free here: the expression is one fixed object.'] };
};
const PREFIX = (r, n) => { const ls = sample(r, ['x', 'y', 'z', 'u', 'v', 'w', 's', 't'], n), c = pick(r, ['a', 'b', 'c', 'p']), qs = range(1, n).map(() => (r() < 0.5 ? 'forall' : 'exists')); return { ls, c, qs, tex: `${qs.map((q, i) => `\\${q} ${ls[i]}`).join('\\,')}\\; P(${c}, ${ls.join(', ')})` }; };
const list = (a) => (a.length ? words(a.map((x) => `$${x}$`)) : 'nothing: it must be chosen first');
const roles = [
  [1350, 60, (r) => {
    const n = pick(r, [3, 4]), { ls, c, qs, tex } = PREFIX(r, n), es = range(0, n - 1).filter((i) => qs[i] === 'exists'); if (!es.length || es.length === n) return null; const k = pick(r, es), all = range(0, n - 1);
    const right = list([c, ...ls.slice(0, k)]), wrongs = [[list([c, ...ls]), 'A choice cannot use letters that come later.'], [list(ls.slice(0, k).filter((_, i) => qs[i] === 'forall')), `The fixed number $${c}$ and earlier choices are known too.`], [list(k ? [ls[k - 1]] : []), 'Everything introduced earlier is known, not only the last letter.'], [list([c]), 'Letters introduced earlier may be used.'], [list(all.filter((i) => i > k).map((i) => ls[i])), 'Those letters come later, so they are not yet known.'], [list([c, ...ls.slice(0, k + 1)]), 'A letter cannot depend on itself.']];
    return mc(r, `Let $${c}$ be a fixed real number. In a proof of $${tex}$, the prover must choose $${ls[k]}$. On which letters may that choice depend?`, right, wrongs, ['The order of the quantifiers is the order of play.', `When $${ls[k]}$ is chosen, the letters written before it are already on the table: ${right}.`, 'Letters written after it are chosen later, possibly by an opponent who has seen the choice.']);
  }],
  [1650, 80, (r) => {
    const n = pick(r, [3, 4]), { ls, c, qs, tex } = PREFIX(r, n), given = r() < 0.6, k = int(r, 0, n - 1), q = qs[k];
    const R = { you: 'You choose it, and may use the letters before it', any: 'It is arbitrary: you must cope with every value', fixed: `It is fixed, like $${c}$, and never chosen by anyone`, bound: 'It is a dummy with no value inside the proof' };
    const right = given ? (q === 'forall' ? R.you : 'It is handed to you: you know it exists but may not pick its value') : q === 'forall' ? R.any : R.you;
    return mc(r, `Let $${c}$ be fixed. ${given ? `You are given that $${tex}$ is true, and you want to use it in a proof of something else.` : `You must prove that $${tex}$.`} What is the role of $${ls[k]}$?`, right, [R.you, R.any, 'It is handed to you: you know it exists but may not pick its value', R.fixed, R.bound].map((x) => [x, '']), [given ? 'Using a statement turns the game round. A given "for every" is a tool you may aim at any value you like.' : 'To prove "for every", accept an arbitrary value. To prove "there is", produce one.', given ? 'A given "there is" hands you a witness. You know only what the statement says about it.' : 'A witness may be built from everything introduced before it.', `Here $${ls[k]}$ comes with "$\\${q}$", and the statement is ${given ? 'given' : 'to be proved'}.`]);
  }],
];
const scope = [
  [1500, 100, (r) => {
    const a = nonzero(r, -6, 6), c = int(r, -9, 12), [x, y] = pick(r, [['x', 'y'], ['s', 't'], ['u', 'v'], ['a', 'b'], ['p', 'q']]), z = pick(r, ['z', 'w', 'k']), ax = times(a, x), v = int(r, 1, 6), w = plus([`${c}`, times(-a, x)]);
    if (r() < 0.25) { // the witness comes too late
      const R = [`This $${y}$ was built from $${x}$, so it is a different number for each $${x}$`, `$${y}$ should have been allowed to be any real number`, 'The algebra in the line before is wrong'], because = shuffle(r, R), yy = plus([`${c}`, `-${x}`]);
      return { kind: 'flaw', ask: 'Find the first line that does not follow, or say that every line holds.', claim: `There is a real number $${y}$ such that for every real number $${x}$, $${x} + ${y} = ${c}$.`, lines: [`Let $${x}$ be an arbitrary real number.`, `Put $${y} = ${yy}$.`, `Then $${x} + ${y} = ${x} + (${yy}) = ${c}$.`, `So this $${y}$ works for every $${x}$, and the claim is proved.`], bad: 3, because, right: because.indexOf(R[0]), steps: [`Line 4 fails. The claim asks for one $${y}$, chosen before $${x}$ is known.`, `The proof chose $${y}$ after $${x}$ and with its help, so it proves only "for every $${x}$ there is a $${y}$".`, `The claim is false: $${x} = 0$ needs $${y} = ${c}$, and $${x} = 1$ needs $${y} = ${c - 1}$.`], data: { kind: 'late', x, y, c } };
    }
    return spot(r, {
      claim: `For every real number $${x}$ there is a real number $${y}$ with $${ax} + ${y} = ${c}$.`, data: { kind: 'each', x, y, a, c },
      rows: [
        [`Let $${x}$ be an arbitrary real number.`],
        [`Choose $${y} = ${w}$, which is a real number.`, [`To keep things simple take $${x} = ${v}$, and choose $${y} = ${c - a * v}$.`, `A letter that must stay arbitrary has been given one value`, `The claim is about every real $${x}$. After "$${x} = ${v}$" the proof covers one number only.`], [`Choose $${y} = ${plus([`${c}`, times(-a, z)])}$, which is a real number.`, `The witness uses a letter not yet introduced`, `Nothing has said what $${z}$ is. A witness may use only letters already on the table, here $${x}$.`], [`Choose $${y} = ${plus([`${c}`, times(a, x)])}$, which is a real number.`, 'The witness does not satisfy the equation', `With this $${y}$, $${ax} + ${y} = ${plus([`${c}`, times(2 * a, x)])}$, which is $${c}$ only when $${x} = 0$.`]],
        [`Then $${ax} + ${y} = ${ax} + (${w}) = ${c}$.`, [`Then $${ax} + ${y} = ${ax} + (${w}) = ${plus([`${c}`, times(2 * a, x)])}$, which is $${c}$.`, `The two terms in $${x}$ cancel, and nothing in $${x}$ is left`, `$${ax} + (${w})$ is exactly $${c}$. The line writes a different expression and then calls it $${c}$.`]],
        [`As $${x}$ was arbitrary, this holds for every real $${x}$.`],
      ],
      extra: [`$${y}$ is not allowed to depend on $${x}$`, `$${x}$ might be $0$`, 'One example cannot prove an "exists" statement'],
      sound: [`"For every $${x}$ there is a $${y}$": $${x}$ arrives first and stays arbitrary, then $${y}$ may be built from it.`, 'The last line closes the scope: nothing was assumed about the letter, so the argument covers every value.'],
    });
  }],
  [1750, 130, (r) => {
    const m = int(r, 2, 9), [x, y] = pick(r, [['x', 'y'], ['a', 'b'], ['m', 'n'], ['u', 'v']]), [j, k] = pick(r, [['j', 'k'], ['s', 't'], ['h', 'l']]), p = int(r, 1, 6), q = nonzero(r, -6, 6), A = pick(r, ['A', 'S', 'X', 'C', 'P', 'E', 'M']), B = pick(r, ['B', 'T', 'Y', 'D', 'Q', 'F', 'N']), e = pick(r, ['e', 'z', 'w', 'c', 'g', 'r']);
    if (r() < 0.3) return spot(r, { // a letter used after its scope has closed
      claim: `Let $${A} \\subseteq ${B}$ and $${A} \\ne \\emptyset$. Then $${A} \\cap ${B} \\ne \\emptyset$.`, data: { kind: 'leak' },
      rows: [
        [`Since $${A} \\ne \\emptyset$, there is an element $${e}$ of $${A}$.`, [`Let $${e}$ be an element of $${A} \\cap ${B}$.`, `The element is taken from the set in question`, `Nothing yet says that $${A} \\cap ${B}$ has an element. That is the claim.`]],
        [`Since $${A} \\subseteq ${B}$, this $${e}$ is also in $${B}$.`, [`Since $${A} \\subseteq ${B}$, every element of $${B}$ is in $${A}$, and so $${e} \\in ${B}$.`, `$${A} \\subseteq ${B}$ has been read backwards`, `$${A} \\subseteq ${B}$ says that elements of $${A}$ are in $${B}$, not the other way round.`]],
        [`So $${e} \\in ${A}$ and $${e} \\in ${B}$, that is, $${e} \\in ${A} \\cap ${B}$.`],
        [`So $${A} \\cap ${B}$ has an element, and is not empty.`],
      ],
      extra: [`The proof never uses $${A} \\ne \\emptyset$`, `$${A}$ and $${B}$ might be the same set`, `$${e}$ is used after its scope has closed`],
      sound: [`The hypothesis $${A} \\ne \\emptyset$ is what supplies the element. Without it the claim is false: take $${A} = \\emptyset$.`, 'Proving a subset statement never produces an element. It only says what would be true of one.'],
    });
    return spot(r, { // two witnesses, one name
      claim: `If the integers $${x}$ and $${y}$ are multiples of $${m}$, then so is $${plus([times(p, x), times(q, y)])}$.`, data: { kind: 'names', x, y, m, p, q, j, k },
      rows: [
        [`Since $${m} \\mid ${x}$, there is an integer $${j}$ with $${x} = ${m}${j}$.`],
        [`Since $${m} \\mid ${y}$, there is an integer $${k}$ with $${y} = ${m}${k}$.`, [`Since $${m} \\mid ${y}$, also $${y} = ${m}${j}$.`, `The multiplier of $${y}$ may be a different number`, `Reusing $${j}$ claims that $${x} = ${y}$. Take $${x} = ${m}$ and $${y} = ${2 * m}$: no single $${j}$ gives both.`]],
        [`So $${plus([times(p, x), times(q, y)])} = ${m}(${plus([times(p, j), times(q, k)])})$.`, [`So $${plus([times(p, x), times(q, y)])} = ${m}(${plus([times(p, j), times(-q, k)])})$.`, 'A sign has been changed', `The bracket should be $${plus([times(p, j), times(q, k)])}$.`]],
        [`The bracket is an integer, so $${plus([times(p, x), times(q, y)])}$ is a multiple of $${m}$.`],
      ],
      extra: [`$${j}$ and $${k}$ might not be integers`, `$${x}$ and $${y}$ might be equal`, 'Dividing by zero has not been ruled out'],
      sound: ['Each "there is an integer" is unpacked with its own new letter.', 'The last line packages: the expression is shown to be $' + m + '$ times an integer.'],
    });
  }],
];

export default {
  1: [
    { id: 'telescope-a-sum', name: 'One argument for every n', lesson: '1.1', rungs: telescope },
    { id: 'hidden-gap', name: 'The gap a picture hides', lesson: '1.1', rungs: gap },
  ],
  2: [
    { id: 'classify-expressions', name: 'Term, predicate or statement', rungs: [[1200, 50, classify(false)], [1500, 60, classify(true)]] },
    { id: 'quantify-over-domains', name: 'True over which numbers?', lesson: '2', rungs: [[1350, 60, domains(false)], [1600, 80, domains(true)]] },
    { id: 'jobs-of-is', name: 'The three jobs of "is"', rungs: [[1250, 45, jobs]] },
  ],
  3: [
    { id: 'free-letters', name: 'Which letters are free?', rungs: [[1300, 45, freeBound(false)], [1600, 70, freeBound(true)]] },
    { id: 'variable-roles', name: 'Who chooses each letter?', rungs: roles },
    { id: 'scope-errors', name: 'Check how the letters are used', rungs: scope },
  ],
};
void T; void br; void choose;
