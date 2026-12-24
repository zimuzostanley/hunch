// Chapters 27 to 34, fourth pass: which rule, which test, which picture, which coordinates.
import { fr, gcd, int, nonzero, pick, shuffle } from './lib.js';
import { join, pickQ, times, trace, xm } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), three = (r, L, right) => shuffle(r, L.filter((x) => x !== right)).slice(0, 3);
/** Everything but the right one, in a random order, cut to three. */
const from = (r, ask, O, i, steps, more) => pickQ(r, ask, O[i], three(r, O, O[i]), steps, more);
const dec = (x, n = 6) => `${Number(x.toFixed(n))}`;

// ---------- 27
const RULES = ['Rectangles with their height taken at the left end', 'The trapezium rule', "Simpson's rule", "Simpson's rule on a curve that starts upright, like $\\sqrt{x}$ at 0"];
const whoWasIt = (r) => {
  const i = int(r, 0, 3), F = [2, 4, 16, 2 ** 1.5][i], e = int(r, 100, 999) / 1000, n = pick(r, [2, 4, 6, 8, 10]), wob = () => 1 + (r() - 0.5) * 0.03, rows = [0, 1, 2, 3].map((k) => [`${n * 2 ** k}`, dec((e / F ** k) * wob(), i === 2 ? 7 : 5)]);
  return from(r, 'The same integral was worked out by one rule with more and more strips. All rules but the last are used on a smooth curve. The table gives the errors. Which rule was it?', RULES, i, [
    'Look at what doubling the strips does. Divide each error by the next one.', `Here an error is about ${i === 3 ? '2.8' : F} times the next.`,
    ['The error of plain rectangles falls like $\\frac1n$, so doubling only halves it.', 'The error of the trapezium rule falls like $\\frac{1}{n^2}$, so doubling divides it by 4.', "The error of Simpson's rule falls like $\\frac{1}{n^4}$, so doubling divides it by 16.", "The promise of a factor 16 rests on a bounded fourth derivative. Where the curve starts upright there is no bound, and the gain shrinks to about $2^{1.5}$. Cut the bad place off, or change the variable first."][i]], { show: { table: { head: ['strips', 'error'], rows } } });
};
const manyWays = (r) => {
  const s = pick(r, [2, 3, 4, 5, 10]), d = pick(r, [1, 2, 3, 5, 6, 7, 8, 9, 10]), k = s * s, N = int(r, 10, 99) * 100, w = pick(r, ['a machine', 'a molecule', 'a week', 'a market', 'a network']), P = (e) => `$${s}^{${e}} = ${s ** e}$`, T = (a, b) => `The grid ${P(a)} times as many, the random points ${P(b)} times as many`; if (d === 4) return null;
  return pickQ(r, `A quantity depends on ${d} number${d > 1 ? 's' : ''}, describing ${w}. Its average is estimated from ${N} points. On a grid, with $m$ points along each direction, the error falls like $\\frac{1}{m^2}$. For $N$ random points it falls like $\\frac{1}{\\sqrt N}$. The error is to be ${k} times smaller. How many points does that take?`, T(d, 4), [T(4, d), T(1, 4), T(d, d + 4)], [
    `Grid: $m$ must grow by the factor $\\sqrt{${k}} = ${s}$, and that along every direction. With ${d} direction${d > 1 ? 's' : ''} this makes $${s}^{${d}}$ times as many points.`, `Random points: $\\sqrt N$ must grow by the factor ${k}, so $N$ by $${k}^2 = ${s}^4$. The number of directions does not enter.`,
    d < 4 ? 'With few directions the grid wins.' : 'With many directions the grid is hopeless. Averaging over random points is called the Monte Carlo method.']);
};
const fewPoints = (r) => {
  const d = int(r, 1, 9), a = int(r, -9, 9), b = a + int(r, 1, 9), k = int(r, 2, 9), c = nonzero(r, -9, 9), n = Math.floor(d / 2) + 1, W = (i) => (i === 1 ? 'One' : ['Two', 'Three', 'Four', 'Five'][i - 2]);
  return from(r, `A rule may put its points wherever it likes in the interval, and give each the best possible weight. What is the smallest number of points that gives $\\int_{${a}}^{${b}} (${join(times(k, d === 1 ? 'x' : `x^${d}`), `${c}`)})\\,dx$ exactly, and every other integral of degree ${d} too?`, [1, 2, 3, 4, 5].map(W), n - 1, [
    'Count what can be chosen. With $n$ points there are $n$ places and $n$ weights, so $2n$ numbers.', `A polynomial of degree $2n - 1$ has $2n$ coefficients. So the best rule with $n$ points is exact up to degree $2n - 1$. For degree ${d} that takes $n = ${n}$.`, "These are Gauss's rules. Simpson's rule uses three points too, but fixes them in advance. It is exact only up to degree 3, and Gauss with three points up to degree 5."]);
};

// ---------- 28
const dotsOnly = (r) => {
  const c = int(r, -30, 30), A = nonzero(r, -20, 20), t = int(r, 0, 3), m = int(r, 1, 9), W = [`\\sin ${K(m)}\\pi x`, `\\cos ${2 * m}\\pi x`, `\\cos ${K(2 * m - 1)}\\pi x`, `\\frac{\\sin ${K(m)}\\pi x}{x}`][t], O = ['$a_n$ has a limit, but $f(x)$ has none', '$f(x)$ has a limit, but $a_n$ has none', 'Both have the same limit', 'Neither has a limit'];
  return pickQ(r, `Let $f(x) = ${join(c ? `${c}` : '', times(A, t === 3 ? W : W))}$ for $x > 0$, and $a_n = f(n)$ for $n = 1, 2, 3, \\dots$ What happens as $x \\to \\infty$ and as $n \\to \\infty$?`, O[[0, 0, 3, 2][t]], O.filter((_, i) => i !== [0, 0, 3, 2][t]), [
    ['Between the whole numbers the wave swings on for ever. So $f(x)$ settles nowhere.', 'Between the whole numbers the wave swings on for ever. So $f(x)$ settles nowhere.', 'The wave swings on for ever, so $f(x)$ settles nowhere.', `The wave is divided by $x$. So $f(x)$ is squeezed towards ${c}.`][t],
    [`But at every whole number the sine is 0. The dots all sit at height ${c}.`, `But at every whole number the wave is at its top. The dots all sit at height ${c + A}.`, `At the whole numbers the cosine is $-1$ and 1 in turn. The dots jump between ${c - A < 0 ? `$${c - A}$` : c - A} and ${c + A < 0 ? `$${c + A}$` : c + A}.`, 'The dots lie on that graph, so they are squeezed along with it.'][t],
    'A sequence made from a function looks at it only at the whole numbers. If the function has a limit, the dots share it. The other way round you may conclude nothing.']);
};
const whichRests = (r) => {
  const p = int(r, -20, 16), D = int(r, 1, 9), q = p + D, m = int(r, 2, 9), s = r() < 0.5 ? 1 : -1, x = D / m, i = x > 2 ? 2 : s > 0 ? 0 : 1; if (x === 2) return null; const S = (v) => (v < 0 ? `$${v}$` : `${v}`), O = [`Those near ${S(p)} are drawn in, those near ${S(q)} are pushed off`, `Those near ${S(q)} are drawn in, those near ${S(p)} are pushed off`, `They are pushed off from ${S(p)} and from ${S(q)}`, `They are drawn in by ${S(p)} and by ${S(q)}`], T = (v) => (v ? `(a_n ${v < 0 ? '+' : '-'} ${Math.abs(v)})` : 'a_n'), sl = (z) => fr(m + s * z, m);
  return pickQ(r, `$a_{n+1} = a_n ${s > 0 ? '+' : '-'} \\frac{1}{${m}}${p === 0 ? '\\,' : ''}${T(p)}${T(q)}$ stays at rest at ${S(p)} and at ${S(q)}. What happens to terms that come close to one of these numbers?`, O[i], O.filter((_, j) => j !== i), [
    `Near a resting place $L$ of $a_{n+1} = f(a_n)$ the distance to $L$ is multiplied by about $f'(L)$ in every step.`, `Here $f'(${p}) = ${sl(-D)}$ and $f'(${q}) = ${sl(D)}$.`, 'Terms are drawn in where the slope lies between $-1$ and 1, whatever its sign, and pushed off where its size is above 1. Solving $f(L) = L$ gives only the candidates.']);
};
const parts4 = (r) => {
  const A = int(r, -9, 12), B = nonzero(r, -9, 9), C = nonzero(r, -9, 9), d = nonzero(r, -9, 9), L = [A + B + C, A + B - C, A - B], W = shuffle(r, [A, A + B, A - B - C, A - B + C, A - C].filter((x) => !L.includes(x)))[0]; if (new Set(L).size < 3 || W === undefined) return null; const S = (v) => `$${v}$`;
  return pickQ(r, `$a_n = ${join(A ? `${A}` : '', `${times(B, '(-1)^n')}`, times(C, '\\cos\\frac{n\\pi}{2}'), `${d < 0 ? '-' : ''}\\frac{${Math.abs(d)}}{n}`)}$ has no limit. But if you pick out some of its terms, in their order, what is left can have one. For which number is that impossible?`, S(W), L.map(S), [
    'Sort the places by their remainder on dividing by 4. The cosine is 1, 0, $-1$, 0 in turn, and $(-1)^n$ is 1 for even and $-1$ for odd $n$.', `So there are three groups. They tend to ${S(L[0])} for $n = 4, 8, \\dots$, to ${S(L[1])} for $n = 2, 6, \\dots$, and to ${S(L[2])} for odd $n$. Terms near anything else die out.`, 'Every bounded sequence contains such a part that settles down. This is the theorem of Bolzano and Weierstrass. It does not say that the whole sequence does.']);
};

// ---------- 29
const leftOver = (r) => {
  const p = int(r, 1, 7), c = int(r, 0, 16), m = int(r, 2, 4), k = int(r, 1, 9), T = (i) => `\\frac{${k}}{${p * i + c}}`, S = (a, b) => `$${Array.from({ length: b - a + 1 }, (_, i) => T(a + i)).join(' + ')}$`, bot = (e) => `${p === 1 ? '' : p}k${e ? ` + ${e}` : ''}`;
  return pickQ(r, `The terms of $\\sum_{k=1}^{\\infty} \\left(\\frac{${k}}{${bot(c)}} - \\frac{${k}}{${bot(c + p * m)}}\\right)$ cancel each other. What is left of the whole sum?`, S(1, m), [S(1, 1), S(1, m - 1) === S(1, 1) ? S(2, m + 1) : S(1, m - 1), S(1, m + 1)], [
    `Write out a few terms. What is taken away in place $k$ is what was added in place $k + ${m}$.`, `So the first ${m} positive parts never meet a partner. Everything after them is taken away again.`, `At the far end ${m} negative parts are left over as well, but they tend to 0. Always write out both ends. Only when the difference is between direct neighbours does a single term survive.`]);
};
const settles = (r) => {
  const t = int(r, 0, 5), a = int(r, 2, 12), b = int(r, 1, 20), c = int(r, 1, 12), k = int(r, 1, 9), g = gcd(a, c), q = c / g === 1 ? `${a / g}` : `\\frac{${a / g}}{${c / g}}`; if (t === 5 && a === c) return null;
  const N0 = 'The terms do not tend to 0, so it diverges', R0 = 'The ratio of neighbours tends to 0, so it converges', H = 'Compared with $\\sum\\frac1n$, it diverges', Q = 'Compared with $\\sum\\frac{1}{n^2}$, it converges', L = 'The signs alternate and the sizes sink to 0, so it converges', Z = 'The terms tend to 0, so it converges', RT = `The $n$th root of the term tends to $${q}$, so it ${a < c ? 'converges' : 'diverges'}`, RF = `The $n$th root of the term tends to $${q}$, so it ${a < c ? 'diverges' : 'converges'}`;
  const [term, right, wrongs, why] = [
    () => [`\\frac{${a}n + ${b}}{${c}n + ${k}}`, N0, [H, Q, R0], `The term tends to $${q}$, not to 0. Adding pieces of that size never settles. This check comes first, because it takes a glance.`],
    () => [`\\frac{${k}\\cdot${a}^n}{(n + ${b})!}`, R0, [N0, H, Z], 'Where there are factorials, divide neighbours. Nearly everything cancels, and what is left tends to 0. So the terms shrink faster than any geometric series.'],
    () => [`\\frac{${a}n + ${b}}{${c}n^2 + ${k}}`, H, [Q, Z, N0], 'Only the leading powers count. The term is as good as a constant times $\\frac1n$, and that series has no bound. That the terms tend to 0 proves nothing.'],
    () => [`\\frac{${a}n + ${b}}{${c}n^3 + ${k}}`, Q, [H, Z, N0], 'Only the leading powers count. The term is as good as a constant times $\\frac{1}{n^2}$. That the terms tend to 0 would not be enough by itself.'],
    () => [`(-1)^n\\frac{${k}}{${a}n + ${b}}`, L, [Q, R0, N0], 'Sizes alone behave like $\\frac1n$, so without the signs it would diverge. The falling sizes and the regular change of sign save it.'],
    () => [`\\left(\\frac{${a}n + ${b}}{${c}n + ${k}}\\right)^n`, RT, [RF, a < c ? N0 : Z, a < c ? H : Q], `The whole term is an $n$th power, so take the $n$th root. What remains tends to $${q}$, and the series behaves like a geometric one with this ratio.`]][t]();
  return pickQ(r, `What settles the fate of $\\sum_{n=1}^{\\infty} ${term}$?`, right, wrongs, ['Look at the shape first. Do the terms tend to 0 at all? Are there factorials, or an $n$th power, or only powers of $n$? Do the signs alternate?', why]);
};
const edges = (r) => {
  const p = int(r, 2, 30), k = int(r, 1, 20), conv = p > 10, t = int(r, 0, 2), Lm = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, 0.5, 0.1]), i = t === 0 ? (conv ? 0 : 2) : t === 1 ? (conv ? 0 : 1) : conv ? 2 : 1, L = ['0', `${Lm}`, '\\infty'][t], O = ['It converges', 'It diverges', 'It can do either', `Its sum is $${t === 1 ? L : '\\frac12'}$ times the other sum`], P = p === 10 ? 'n' : `n^{${p / 10}}`;
  return pickQ(r, `All $a_n$ are positive, and $b_n = \\frac{${k}}{${P}}$. You know that $\\frac{a_n}{b_n} \\to ${L}$. What follows for $\\sum a_n$?`, O[i], O.filter((_, j) => j !== i), [
    `$\\sum b_n$ ${conv ? 'converges' : 'diverges'}, because the power ${p / 10} is ${conv ? 'above 1' : 'not above 1'}.`, [`A quotient tending to 0 says that far out $a_n$ is smaller than $b_n$. ${conv ? 'Below a finite sum there is only room for a finite one.' : 'Smaller than something endless can be anything.'}`, 'A quotient tending to a positive number says that far out the two are the same up to a factor. So they share their fate.', `A quotient without bound says that far out $a_n$ is bigger than $b_n$. ${conv ? 'Bigger than something finite can be anything.' : 'Above something endless there is only room for something endless.'}`][t], 'The limit of a quotient settles both cases only if it is neither 0 nor infinite. At the two ends it works in one direction.']);
};
const anyOrder = (r) => {
  const p = int(r, 1, 26), k = int(r, 1, 20), c = int(r, 1, 12), t = p % 10 === 0 && r() < 0.6, P = (n) => (n === 0 ? '' : n === 1 ? 'n' : `n^${n}`), q = t ? p / 10 : p / 10, bot = t ? `${P(q + 1)} + ${c}` : `(n + ${c})${p === 10 ? '' : `^{${q}}`}`, i = p > 10 ? 0 : 1, O = ['It has a sum, and the same one in any order', 'It has a sum, but a new order can give a different one', 'It has no sum', 'It has a sum only if all signs are made positive'];
  if (r() < 0.25) { const m = int(r, 1, 9), up = r() < 0.5; return pickQ(r, `What is true of $\\sum_{n=1}^{\\infty} (-1)^n \\frac{${K(k)}n${up ? ` + ${c}` : ''}}{${K(m)}n${up ? '' : ` + ${c}`}}$?`, O[2], O.filter((_, j) => j !== 2), [`The signs alternate, but look at the sizes first. They tend to $${fr(k, m)}$ and not to 0.`, `So the running total keeps jumping up and down by about $${fr(k, m)}$, for ever. It cannot settle.`, 'No order helps either, and no choice of signs: terms that do not tend to 0 never have a sum.']); }
  return pickQ(r, `What is true of $\\sum_{n=1}^{\\infty} (-1)^n \\frac{${t ? `${K(k)}n` : k}}{${bot}}$?`, O[i], O.filter((_, j) => j !== i), [
    'The signs alternate and the sizes sink to 0, so in the given order there is a sum.', `Now drop the signs. The sizes behave like $\\frac{1}{${p === 10 ? 'n' : `n^{${q}}`}}$, and their sum is ${i ? 'endless' : 'finite'}.`, i ? 'Then the positive terms alone have no bound, and neither have the negative ones. From two endless supplies you can steer to any number you like, by choosing when to take from which. That is Riemann\'s theorem.' : 'So the positive terms have a finite total, and so have the negative ones. Whatever the order, the sum is the difference of the two.']);
};

// ---------- 30
const twoEnds = (r) => {
  const a = int(r, -9, 9), c = int(r, 2, 12), p = pick(r, ['', 'n', 'n^2', '\\sqrt{n}', 'n^3', '(n + 1)']), s = r() < 0.4, X = a ? `(${xm(a)})^n` : 'x^n', pw = { '': 0, n: 1, 'n^2': 2, '\\sqrt{n}': 0.5, 'n^3': 3, '(n + 1)': 1 }[p], both = pw > 1, one = pw > 0 && !both, lo = a - c, hi = a + c, O = [`$${lo} < x < ${hi}$`, `$${lo} \\le x < ${hi}$`, `$${lo} < x \\le ${hi}$`, `$${lo} \\le x \\le ${hi}$`], i = both ? 3 : one ? (s ? 2 : 1) : 0;
  return pickQ(r, `For exactly which $x$ does $\\sum_{n=1}^{\\infty} \\frac{${s ? '(-1)^n' : ''}${X}}{${p}${p && !/\)$|[a-z]$/.test(p) ? '\\cdot ' : p ? '\\cdot ' : ''}${c}^n}$ converge?`, O[i], O.filter((_, j) => j !== i), [
    `The ratio of neighbours tends to $\\frac{|${xm(a)}|}{${c}}$. So it converges up to the distance ${c} from ${a < 0 ? `$${a}$` : a}, and beyond that it does not.`, `At the two ends the ratio is 1 and says nothing. Put them in. What is left is $\\sum \\frac{1}{${p || '1'}}$ at one end, and the same with alternating signs at the other.`, both ? 'Both converge, so both ends belong to it.' : one ? `Without signs it diverges, with alternating signs it converges. The signs alternate at $x = ${s ? hi : lo}$.` : 'Its terms do not tend to 0, with signs or without. So neither end belongs to it.']);
};
const DIR = [['', 0, 1], ['+', 45, 2], ['i', 90, 1], ['-+', 135, 2], ['-', 180, 1], ['--', 225, 2], ['-i', 270, 1], ['+-', 315, 2]];
const cnum = (k, j) => { const t = K(k); return [`${k}`, `${k} + ${t}i`, `${t}i`, `-${k} + ${t}i`, `-${k}`, `-${k} - ${t}i`, `-${t}i`, `${k} - ${t}i`][j]; };
const twoTurns = (r) => {
  const j = int(r, 1, 7), l = int(r, 1, 7), k = int(r, 1, 9), h = int(r, 1, 9), n = DIR[j][2] * DIR[l][2], A = (DIR[j][1] + DIR[l][1]) % 360, S = k * h, F = n === 1 ? `${S}` : n === 4 ? `${2 * S}` : `${K(S)}\\sqrt{2}`, G = n === 1 ? `${k + h}` : n === 4 ? `${k + h}\\sqrt{2}` : `${2 * S}`, T = (a, f) => `Turned by ${a}° counterclockwise and stretched by the factor $${f}$`, B = Math.abs(DIR[j][1] - DIR[l][1]);
  return pickQ(r, `Every point of the plane is multiplied by $${cnum(k, j)}$, and the result by $${cnum(h, l)}$. What has happened to the plane?`, T(A, F), [T(B === A ? (A + 90) % 360 : B, F), T(A, G === F ? `${3 * S}` : G), T((A + 180) % 360, F)], [
    'Multiplying by a complex number turns the plane by its angle and stretches it by its length.', `$${cnum(k, j)}$ has the angle ${DIR[j][1]}° and the length $${DIR[j][2] === 2 ? `${K(k)}\\sqrt{2}` : k}$. $${cnum(h, l)}$ has the angle ${DIR[l][1]}° and the length $${DIR[l][2] === 2 ? `${K(h)}\\sqrt{2}` : h}$.`, 'One after the other, the angles add and the lengths multiply. That is why $e^{i\\alpha}e^{i\\beta} = e^{i(\\alpha + \\beta)}$ fits: turning turns adding into multiplying.']);
};
const termByTerm = (r) => {
  const k = int(r, 2, 40), A = int(r, 1, 30), t = int(r, 0, 2), a = K(A), S = (from0, c) => `$\\sum_{n=${from0}}^{\\infty} ${c}$`;
  const [F, right, wrongs, why] = [
    [`${a}\\ln(1 + ${k}x)`, S(1, `(-1)^{n-1}\\frac{${A}\\cdot ${k}^n}{n}x^n`), [S(1, `\\frac{${A}\\cdot ${k}^n}{n}x^n`), S(1, `(-1)^{n-1}\\frac{${A}\\cdot ${k}^n}{n!}x^n`), S(1, `(-1)^{n-1}${A}\\cdot ${k}^n n\\,x^n`)], `Its slope is $\\frac{${A * k}}{1 + ${k}x}$, a geometric series with the ratio $-${k}x$. Integrating each term divides by the new exponent.`],
    [`\\frac{${A * k}}{(1 - ${k}x)^2}`, S(1, `${A}\\cdot ${k}^n n\\,x^{n-1}`), [S(1, `\\frac{${A}\\cdot ${k}^n}{n}x^{n-1}`), S(1, `(-1)^{n-1}${A}\\cdot ${k}^n n\\,x^{n-1}`), S(1, `${A}\\cdot ${k}^n x^{n-1}`)], `It is the slope of $\\frac{${A}}{1 - ${k}x}$, a geometric series with the ratio $${k}x$. Differentiating each term brings its exponent down as a factor.`],
    [`${a}\\arctan ${k}x`, S(0, `(-1)^n\\frac{${A}\\cdot ${k}^{2n+1}}{2n+1}x^{2n+1}`), [S(0, `\\frac{${A}\\cdot ${k}^{2n+1}}{2n+1}x^{2n+1}`), S(0, `(-1)^n\\frac{${A}\\cdot ${k}^{2n+1}}{(2n+1)!}x^{2n+1}`), S(0, `(-1)^n${A}\\cdot ${k}^{2n+1}x^{2n+1}`)], `Its slope is $\\frac{${A * k}}{1 + ${k * k}x^2}$, a geometric series with the ratio $-${k * k}x^2$. Integrating each term divides by the new exponent.`]][t];
  return pickQ(r, `Which series gives $${F}$ for $x$ close to 0?`, right, wrongs, ['Do not differentiate over and over. Ask which geometric series this function comes from, by one differentiation or one integration.', why, `Such a step never changes how far a series reaches. This one holds for $|x| < \\frac{1}{${k}}$. Only at the two ends can the answer change.`]);
};
const readStart = (r) => {
  const c = [nonzero(r, -3, 3), nonzero(r, -3, 3), nonzero(r, -3, 3)], e = (r() - 0.5) * 1.2, f = (x) => c[0] + c[1] * x + c[2] * x * x + e * x ** 3, P = (a, b, d) => `$${join(`${a}`, times(b, 'x'), times(d, 'x^2'))} + \\dots$`;
  return pickQ(r, 'The plot shows a function near 0. How does its Taylor series about 0 begin?', P(...c), [P(c[0], -c[1], c[2]), P(c[0], c[1], -c[2]), P(c[0], -c[1], -c[2])], [
    `The first number is the height at 0. The second is the slope there. The curve ${c[1] > 0 ? 'rises' : 'falls'} as it crosses the axis, so it is ${c[1] > 0 ? 'positive' : 'negative'}.`, `The third is half of $f''(0)$. The curve bends ${c[2] > 0 ? 'upwards' : 'downwards'} at 0, so it is ${c[2] > 0 ? 'positive' : 'negative'}.`, 'Every coefficient says one thing about the curve at the centre: height, slope, bending, and so on. It says nothing directly about far away.'],
  { show: { plot: { x: [-1, 1], y: [-10, 10], curves: [trace(f, -1, 1, 60, -20, 20)], points: [[0, c[0], '']] } } });
};

// ---------- 31
const promise = (r) => {
  const v = int(r, 1000, 9999) / 1000, B = pick(r, [0.002, 0.003, 0.004, 0.005, 0.006, 0.008, 0.02, 0.03]), x = int(r, 1, 9) / 10, n = int(r, 2, 6);
  return pickQ(r, `The Taylor polynomial of degree ${n} gives ${v} for $f(${x})$. The bound on its error, from the largest size of the next derivative, comes out as ${B}. What do you know for certain?`, `$f(${x})$ lies between ${dec(v - B)} and ${dec(v + B)}`, [`$f(${x})$ is ${dec(v + B)} or ${dec(v - B)}`, `$f(${x})$ is at least ${v}, and at most ${dec(v + B)}`, `With degree ${n + 1} the error will be below ${dec(B / 10)}`], [
    'The bound assumes the worst: that the next derivative is as large as it can be, on the whole way. Usually it is not.', 'So the bound is a promise and not a forecast. The true error may be far smaller, or even 0.', 'It speaks about this one degree. For the next degree you need the next derivative, and that may be larger.']);
};
const unseen = (r) => {
  const b = int(r, -6, 6), q = int(r, 1, 40), a = int(r, -6, 6), k = int(r, 1, 9), D = a - b, R = D * D + q, sq = (n) => { let c = 1, m = n; for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; c *= i; } return m === 1 ? `${c}` : `${c === 1 ? '' : c}\\sqrt{${m}}`; }, X = `|${xm(a)}|`, bot = b ? `(${xm(b)})^2 + ${q}` : `x^2 + ${q}`; if (!D) return null; const O = (z) => `For $${X} < ${z}$ only`;
  return pickQ(r, `$f(x) = \\frac{${k}}{${bot}}$ has a smooth graph without any gap. It is developed into its Taylor series about ${a < 0 ? `$${a}$` : a}. For which $x$ does the series converge?`, O(sq(R)), ['For every $x$, because nothing goes wrong on the graph', O(sq(q)), O(sq(R + q))], [
    `Look for places where the bottom is 0. On the line there are none. In the complex plane there are two, $x = ${b ? `${b} ` : ''}\\pm ${q === 1 ? '' : /sqrt/.test(sq(q)) ? sq(q) : sq(q)}i$.`, `The series reaches as far as the nearest of them. From ${a < 0 ? `$${a}$` : a} that is ${Math.abs(D)} across and $${sq(q)}$ up, so the distance is $\\sqrt{${D * D} + ${q}}$.`, 'So a series can stop at a place where the graph shows nothing at all.']);
};

// ---------- 32
const slopesFromMap = (r) => {
  const al = pick(r, [-1, 1]) * (0.5 + r()), be = pick(r, [-1, 1]) * (0.7 + r()), g = (r() - 0.5) * 0.12, up = r() < 0.5 ? 1 : -1, st = pick(r, [1, 2, 5, 10]), h0 = int(r, 2, 40) * st, lev = (i) => (x) => ((i * 1.3 - al * x) / be) + g * x * x, curves = [], points = [], px = int(r, -10, 10) / 10, py = lev(0.5)(px), apart = (p, q) => Math.max(Math.abs(p[0] - q[0]) * 38 / 44, Math.abs(p[1] - q[1]) * 25.5 / 20), taken = [[px, py]]; if (Math.abs(py) > 2.6) return null;
  for (let i = -2; i <= 3; i++) { const c = trace(lev(i), -4, 4, 60, -4, 4); if (c.length < 8) continue; curves.push(c); let m = null, far = 1; for (const p of c.slice(3, -3)) { const d = Math.min(...taken.map((q) => apart(p, q))); if (p[0] < 3.1 && Math.abs(p[1]) < 3.3 && d > far) { far = d; m = p; } } if (!m) return null; taken.push(m); points.push([m[0], m[1], `${h0 + up * st * i}`]); } if (curves.length < 4) return null; points.push([px, Number(py.toFixed(3)), 'P']); if (new Set(points.map((p) => p[2])).size < points.length) return null;
  // As on a printed map, a curve stops where a number stands.
  const covered = (z) => points.some(([x, y, t]) => { const dx = (z[0] - x) * 36.7, dy = (z[1] - y) * 25.5; return dx > 5 && dx < 11 + 9.5 * t.length && dy > 4 && dy < 23; }), pieces = curves.flatMap((c) => { const out = [[]]; for (const z of c) if (covered(z)) out.push([]); else out.at(-1).push(z); return out.filter((s) => s.length > 1); }); if (points.some((p) => p[2] !== 'P' && !pieces.some((c) => c.some((z) => z[0] === p[0] && z[1] === p[1])))) return null;
  const sx = Math.sign(up * al), sy = Math.sign(up * be), O = (a, b) => `$f_x ${a > 0 ? '>' : '<'} 0$ and $f_y ${b > 0 ? '>' : '<'} 0$`;
  return pickQ(r, 'The plot is a map: along each curve $f(x, y)$ has the height written on it. What are the signs of the two slopes at the point P?', O(sx, sy), [O(-sx, sy), O(sx, -sy), O(-sx, -sy)], [
    `For $f_x$ walk to the right, with $y$ held still. The next curve you meet is ${sx > 0 ? 'higher' : 'lower'}.`, `For $f_y$ walk upwards, with $x$ held still. The next curve you meet is ${sy > 0 ? 'higher' : 'lower'}.`, 'The way the curves themselves lean does not tell you this. You need the heights written on them.'], { show: { plot: { x: [-4, 4], y: [-4, 4], curves: pieces, points } } });
};
const byDistance = (r) => {
  const a = int(r, 0, 5), b = int(r, 0, 5), k = int(r, 1, 4), A = nonzero(r, -9, 9), c = int(r, -9, 9), e = a + b - 2 * k; if (a + b === 0 || (e === 0 && a * b === 0 && r() < 0.5)) return null; const P = (v, n) => (n === 0 ? '' : n === 1 ? v : `${v}^${n}`), i = e > 0 ? 0 : e === 0 ? 1 : 2, S = (n) => (n < 0 ? `$${n}$` : `${n}`), O = [`It tends to ${S(c)}`, 'It has no limit, but it stays bounded', 'It has no limit, and it is not even bounded', `It tends to ${S(c + A)}`];
  return pickQ(r, `What does $f(x, y) = ${join(c ? `${c}` : '', `${A < 0 ? '-' : ''}\\frac{${Math.abs(A) === 1 ? '' : Math.abs(A)}${P('x', a)}${P('y', b)}}{${k === 1 ? 'x^2 + y^2' : `(x^2 + y^2)^${k}`}}`)}$ do as $(x, y) \\to (0, 0)$?`, O[i], O.filter((_, j) => j !== i), [
    `Give the point by its distance $\\rho$ from the origin and its angle $\\theta$. The top has the factor $\\rho^{${a + b}}$, the bottom is $\\rho^{${2 * k}}$.`, [`What is left is $\\rho${e === 1 ? '' : `^{${e}}`}$ times something that depends on the angle and stays bounded. That is squeezed to 0 from every side at once.`, 'The distance cancels, and only the angle is left. So every direction has its own value, and a single limit cannot exist.', `What is left is $\\rho^{${e}}$ times something that depends on the angle. Along most directions that grows without bound.`][i], 'This settles all directions in one go. Trying out lines one by one never could.']);
};
const settledHeat = (r) => {
  const A = nonzero(r, -20, 20), B = nonzero(r, -20, 20), a = int(r, 1, 6), b = a + int(r, 1, 3), n = (k) => (k === 1 ? '' : k), w = pick(r, ['\\sin', '\\cos']), G = (c, d) => `$g = ${join(times(c, 'y^2'), `e^{${n(a)}x}${w} ${n(d)}y`)}$`;
  return pickQ(r, `The temperature $u(x, y)$ in a metal plate has settled down. Then $u_{xx} + u_{yy} = 0$ everywhere. Someone claims that $u = ${join(times(A, 'x^2'), times(B, 'xy'))} + g(x, y)$. Which $g$ is possible?`, G(-A, a), [G(A, a), G(-A, b), `$g = ${join(times(-A, 'y^2'), `e^{${n(a)}x + ${n(a)}y}`)}$`], [
    `$${times(A, 'x^2')}$ contributes ${2 * A < 0 ? `$${2 * A}$` : 2 * A} to $u_{xx}$, and $xy$ contributes nothing. So $${times(-A, 'y^2')}$ is needed to cancel it.`, `$e^{${n(a)}x}${w} ${n(a)}y$ gives $${a * a === 1 ? '' : a * a}e^{${n(a)}x}${w} ${n(a)}y$ for one direction and the same with a minus sign for the other. That works only if the two numbers are equal.`, "This is Laplace's equation. It says that the bending in one direction makes up for the bending in the other. So the plate has no hottest place inside."]);
};

// ---------- 33
const atAnAngle = (r) => {
  const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = int(r, 1, 6) * 2, s = r() < 0.5, gx = (r() < 0.5 ? -1 : 1) * k * (s ? p : q), gy = (r() < 0.5 ? -1 : 1) * k * (s ? q : p), L = k * h, t = int(r, 0, 4), T = [0, 60, 90, 120, 180][t], V = [L, L / 2, 0, -L / 2, -L], O = V.map((v) => `$${v}$`);
  return pickQ(r, `At a point $\\nabla f = (${gx}, ${gy})$. You set off in a direction that makes an angle of ${T}° with this vector. How steep is your way at the start?`, O[t], three(r, O, O[t]), [
    `The length of the gradient is ${L}. That is the slope in the steepest direction, the one it points to.`, `In any other direction only its shadow counts: $${L}\\cos ${T}° = ${V[t]}$.`, 'So the slope never beats the length of the gradient. At 90° it is 0, and you walk along a level curve. Straight back it is steepest downhill.']);
};
const theRun = (r) => {
  const t = int(r, 0, 3), q = [-(1.05 + r() * 0.5), -(0.45 + r() * 0.45), 0.93 + r() * 0.05, 0.05 + r() * 0.25][t], b = int(r, -9, 9), d = nonzero(r, -9, 9), rows = [0, 1, 2, 3, 4].map((i) => [`${i}`, `$${dec(b + d * q ** i, 3)}$`]), O = ['The rate is too large. The steps lead further and further away', 'The rate is on the large side. The steps leap over the bottom, but they close in', 'The rate is very small. A larger one would get there sooner', 'The rate is about right. A few steps are enough'];
  return pickQ(r, `Gradient descent runs on a bowl whose lowest point is at $x = ${b}$. The table shows where it stands after each step. What do you say about the learning rate?`, O[t], O.filter((_, i) => i !== t), [
    `Look at the distance from the bottom. In a bowl $k(x - b)^2$ every step multiplies it by the same number, $1 - 2k\\cdot$rate. Here that is about $${dec(q, 2)}$.`, ['It is negative and its size is above 1. So each step overshoots by more than it had to go.', 'It is negative, so each step lands on the other side. Its size is below 1, so the distance still shrinks.', 'It is positive and only just below 1. So nearly the whole distance is left after every step.', 'It is positive and small. So most of the distance is gone after one step.'][t], 'In a long narrow valley no single rate suits both directions. What is right across the valley creeps along it.'], { show: { table: { head: ['step', '$x$'], rows } } });
};
const nineHeights = (r) => {
  const t = int(r, 0, 3), c = int(r, 20, 90), a = int(r, 2, 9), b = int(r, 2, 9), m = Math.floor(Math.sqrt(a * b - 1)), x = t === 2 ? int(r, -3, 3) : int(r, -m, m) >> 1, [A, B] = [[a, b], [-a, -b], r() < 0.5 ? [a, -b] : [-a, b], [0, 0]][t], gx = t === 3 ? nonzero(r, -9, 9) : 0, gy = t === 3 ? nonzero(r, -9, 9) : 0, C = t === 3 ? 0 : x, f = (u, v) => c + A * u * u + B * v * v + C * u * v + gx * u + gy * v, X = int(r, -9, 9), Y = int(r, -9, 9), h = pick(r, [1, 2]), O = ['The bottom of a valley', 'The top of a hill', 'A pass: up in one direction, down in another', 'Neither: the ground just slopes there'];
  return pickQ(r, 'A smooth height is measured at nine places on a small grid. What do the numbers suggest about the place in the middle?', O[t], O.filter((_, i) => i !== t), [
    'Compare the middle with each pair of opposite neighbours. That shows whether it is flat there, and which way it bends.', ['All neighbours are higher.', 'All neighbours are lower.', 'Along one line both neighbours are higher, along another both are lower.', 'Opposite neighbours lie one above and one below, by the same amount. So the place is not even flat.'][t], 'This is what the second derivative test does with $f_{xx}$, $f_{yy}$ and $f_{xy}$: first the slopes must be 0, then the bending decides.'],
  { show: { table: { head: ['', ...[-1, 0, 1].map((u) => `$x = ${X + u * h}$`)], rows: [1, 0, -1].map((v) => [`$y = ${Y + v * h}$`, ...[-1, 0, 1].map((u) => `$${f(u, v)}$`)]) } } });
};

// ---------- 34
const whichTriangle = (r) => {
  const a = int(r, 1, 30), m = int(r, 2, 12), dy = r() < 0.5, [w, h] = dy ? [a, a * m] : [a * m, a], B = a * m, u = dy ? 'x' : 'y', v = dy ? 'y' : 'x', up = `${m}${u}`, dn = m === 1 ? `${a} - ${u}` : `${m}(${a} - ${u})`, t = int(r, 0, 3), lim = [['0', up], [up, `${B}`], ['0', dn], [dn, `${B}`]][t], P = (x, y) => (dy ? `(${x}, ${y})` : `(${y}, ${x})`), T = [[P(0, 0), P(a, 0), P(a, B)], [P(0, 0), P(0, B), P(a, B)], [P(0, 0), P(a, 0), P(0, B)], [P(a, 0), P(0, B), P(a, B)]].map((c) => `The triangle with corners $${c[0]}$, $${c[1]}$, $${c[2]}$`); void w; void h;
  return pickQ(r, `Over which region does $\\int_0^{${a}} \\int_{${lim[0]}}^{${lim[1]}} f(x, y)\\,d${v}\\,d${u}$ add up?`, T[t], T.filter((_, i) => i !== t), [
    `The outer integral comes last: $${u}$ runs from 0 to ${a}. For each such $${u}$ there is one strip, along which only $${v}$ moves.`, `The strip goes from $${v} = ${lim[0]}$ to $${v} = ${lim[1]}$. At $${u} = 0$ that is from ${t === 1 || t === 0 ? 0 : t === 2 ? 0 : B} to ${t === 0 ? 0 : B}, and at $${u} = ${a}$ from ${t === 1 ? B : 0} to ${t === 2 ? 0 : B}.`, 'Always sketch the region before you swap the order. The limits cannot simply trade places.']);
};
const whatSurvives = (r) => {
  const a = int(r, 1, 40), b = int(r, 1, 40), k = int(r, 1, 9), o = () => pick(r, ['x', 'x^3', '\\sin x', 'x^5']), e = () => pick(r, ['x^2', '\\cos x', 'x^4']), Y = (s) => s.replace('x', 'y'), T = (f, g) => `$\\iint_R ${K(k)}${f}\\,${g}\\,dA$`, R = pick(r, [0, 1]), good = R ? T('|x|', Y(pick(r, ['x^2', 'x^4']))) : T(pick(r, ['x^2', 'x^4']), Y(pick(r, ['x^2', 'x^4'])));
  return pickQ(r, `$R$ is the rectangle $-${a} \\le x \\le ${a}$, $-${b} \\le y \\le ${b}$. Which integral is not 0?`, good, [T(o(), Y(e())), T(e(), Y(o())), T(o(), Y(o()))], [
    `Fold the rectangle along the $y$-axis. A factor like $x$, $x^3$ or $\\sin x$ takes opposite values on the two halves, so everything cancels.`, 'Folding along the $x$-axis does the same for the odd functions of $y$. One odd factor is enough.', 'In the right one no factor changes its sign on folding, and the function is never negative. Look for this before you integrate.']);
};
const ovalTiles = (r) => {
  const a = int(r, 2, 40), b = int(r, 2, 40), o = r() < 0.4, sw = r() < 0.5; if (a === b) return null; const D = (f) => `$dA = ${f}\\,dr\\,d\\theta$`, [X, Y] = o ? ['r\\cos\\theta', 'r\\sin\\theta'] : sw ? [`${a}r\\cos\\theta`, `${b}r\\sin\\theta`] : [`${a}r\\sin\\theta`, `${b}r\\cos\\theta`], x0 = nonzero(r, -9, 9), y0 = nonzero(r, -9, 9);
  return pickQ(r, `The points of a region are given by $x = ${o ? `${x0} + ${X}` : X}$ and $y = ${o ? `${y0} + ${Y}` : Y}$, with $r \\ge 0$. What must $dA = dx\\,dy$ be replaced by?`, o ? D('r') : D(`${a * b}r`), o ? [D('r^2'), '$dA = dr\\,d\\theta$', D(`${Math.abs(x0 * y0) + 1}r`)] : [D('r'), D(`${a * b}`), D(`${a + b}r`)], [
    'A small tile $dr$ by $d\\theta$ becomes a small patch. Its size is the determinant of the four slopes $x_r, x_\\theta, y_r, y_\\theta$, taken without its sign.', o ? 'The two added numbers only shift the picture. A shift changes no area, so all is as in ordinary polar coordinates.' : `Along $x$ everything is stretched by ${a}, along $y$ by ${b}. So on top of the factor $r$ of polar coordinates there is $${a}\\cdot${b} = ${a * b}$.`, 'The factor $r$ is there because a tile further out covers more ground for the same angle.']);
};
const whichCoords = (r) => {
  const a = int(r, 2, 30), b = a + int(r, 1, 20), h = int(r, 2, 30), t = int(r, 0, 2), S = ['Spherical, with $dV = \\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$', 'Cylindrical, with $dV = r\\,dr\\,d\\theta\\,dz$', 'Plain $x, y, z$, with $dV = dx\\,dy\\,dz$'], F = ['Spherical, with $dV = \\rho\\,d\\rho\\,d\\phi\\,d\\theta$', 'Cylindrical, with $dV = dr\\,d\\theta\\,dz$'];
  const s = pick(r, [[`the shell between the spheres of radius ${a} and ${b} about the origin`, `the part of the ball $x^2 + y^2 + z^2 \\le ${a * a}$ above the cone $z = \\sqrt{x^2 + y^2}$`, `the ball $x^2 + y^2 + z^2 \\le ${a * a}$, with density $\\frac{${h}}{x^2 + y^2 + z^2 + 1}$`], [`the pipe $${a * a} \\le x^2 + y^2 \\le ${b * b}$ with $0 \\le z \\le ${h}$`, `the solid between the bowl $z = x^2 + y^2$ and the plane $z = ${h}$`, `the solid below the bump $z = ${h}e^{-(x^2 + y^2)}$ and above the disc $x^2 + y^2 \\le ${a * a}$`], [`the box $0 \\le x \\le ${a}$, $0 \\le y \\le ${b}$, $0 \\le z \\le ${h}$, with density $x + yz$`, `the solid with $x, y, z \\ge 0$ below the plane $\\frac{x}{${a}} + \\frac{y}{${b}} + \\frac{z}{${h}} = 1$`]][t]);
  return pickQ(r, `You want the mass of ${s}. Which coordinates fit, so that the limits become as simple as they can?`, S[t], t === 0 ? [F[0], S[1], S[2]] : t === 1 ? [F[1], S[0], S[2]] : [S[1], S[0], F[pick(r, [0, 1])]], [
    'Choose the coordinates by the walls of the solid and by the density. The walls should become plain numbers.', ['Here the distance from one point rules everything. So take $\\rho$.', 'Here the distance from one line, the $z$-axis, rules everything. So take $r$ and keep $z$.', 'Here all walls are flat and nothing is round. So stay with $x$, $y$ and $z$.'][t], ['A small block has the edges $d\\rho$, $\\rho\\,d\\phi$ and $\\rho\\sin\\phi\\,d\\theta$. So there are two factors of length in front, and a sine.', 'A small block has the edges $dr$, $r\\,d\\theta$ and $dz$. So there is one factor of length in front.', 'A small block then has the edges $dx$, $dy$ and $dz$, and no factor is needed.'][t]]);
};

export default [
  { n: 27, rungs: { 'simpson-table': [[1400, 50, whoWasIt]], 'strips-needed': [[1450, 70, manyWays]], 'which-way-it-misses': [[1450, 55, fewPoints]] } },
  { n: 28, rungs: { 'where-it-heads': [[1350, 55, dotsOnly]], 'recursive-limits': [[1550, 70, whichRests]], 'limit-game': [[1500, 65, parts4]] } },
  { n: 29, rungs: { 'exact-sums': [[1500, 60, leftOver]], 'convergence-tests': [[1550, 60, settles]], 'fast-enough': [[1400, 55, edges]], 'what-signs-save': [[1400, 55, anyOrder]] } },
  { n: 30, rungs: { 'interval-of-convergence': [[1400, 65, twoEnds]], 'complex-turns': [[1300, 60, twoTurns]], 'series-at-work': [[1450, 65, termByTerm]], 'series-coefficients': [[1300, 45, readStart]] } },
  { n: 31, rungs: { 'taylor-error': [[1350, 45, promise]], 'complex-radius': [[1500, 60, unseen]] } },
  { n: 32, rungs: { 'reading-a-map': [[1250, 50, slopesFromMap]], 'path-limits': [[1450, 60, byDistance]], 'slopes-and-planes': [[1550, 65, settledHeat]] } },
  { n: 33, rungs: { directional: [[1350, 45, atAnAngle]], 'downhill-steps': [[1350, 50, theRun]], 'bowl-dome-pass': [[1250, 45, nineHeights]] } },
  { n: 34, rungs: { 'double-integrals': [[1400, 55, whichTriangle]], 'sweeping-a-region': [[1350, 50, whatSurvives]],  'stretched-tiles': [[1300, 50, ovalTiles]], 'solids-that-fit': [[1350, 50, whichCoords]] } },
];
