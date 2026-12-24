// Chapter 40, deeper: identities that save work, inequalities as distances, the shapes of a proof, and counting in brackets.
import { choose, fr, int, nonzero, num, nums, pick, plus, ratio, round, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const N = (x) => round(x, 6), par = (x) => (x < 0 ? `(${x})` : `${x}`), K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), sg = (x) => (x < 0 ? '-' : '+'), pm = (n) => `${sg(n)} ${Math.abs(n)}`, dist = (v, a) => (a === 0 ? `|${v}|` : `|${v} ${pm(-a)}|`);
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], mod = (a, m) => ((a % m) + m) % m;

export default {
  40: [
    { id: 'identities-at-work', name: 'Identities at work', lesson: '40.1', rungs: [
      [1150, 45, (r) => {
        const b = pick(r, [2, 3, 4, 5, 6]), d = pick(r, [2, 3, 4, 5, 6]), a = nonzero(r, -7, 7), c = nonzero(r, -7, 7), e = nonzero(r, -5, 5), f = pick(r, [2, 3, 4, 6]), D = b * d * f, n = a * d * f + c * b * f - e * b * d; if (a % b === 0 || c % d === 0 || e % f === 0 || !n) return null;
        return ratio(`For $x > 0$, $\\frac{x^{${fr(a, b, 1)}} \\cdot \\sqrt[${d}]{x^{${c}}}}{x^{${fr(e, f, 1)}}}$ is one power $x^k$. Find $k$.`.replace('\\sqrt[2]', '\\sqrt'), n, D, [`A root is a fraction in the exponent: $\\sqrt[${d}]{x^{${c}}} = x^{${fr(c, d)}}$.`.replace('\\sqrt[2]', '\\sqrt'), 'Multiplying adds the exponents, and dividing takes them away.', `$k = ${fr(a, b)} ${sg(c)} ${fr(Math.abs(c), d)} ${sg(-e)} ${fr(Math.abs(e), f)} = ${fr(n, D)}$.`]);
      }],
      [1350, 50, (r) => {
        const s = int(r, -12, 12), p = int(r, -20, 20); if (!s || !p || Math.abs(s ** 3 - 3 * p * s) > 1500) return null;
        return nums(`Two numbers have the sum $${s}$ and the product $${p}$. Without finding them, give the sum of their squares and the sum of their cubes.`, [['squares', s * s - 2 * p], ['cubes', s ** 3 - 3 * p * s]], [`$(x + y)^2 = x^2 + y^2 + 2xy$. So the squares add up to $${s * s} - 2 \\cdot ${par(p)} = ${s * s - 2 * p}$.`, `$(x + y)^3 = x^3 + y^3 + 3xy(x + y)$.`, `So the cubes add up to $${s ** 3} - 3 \\cdot ${par(p)} \\cdot ${par(s)} = ${s ** 3 - 3 * p * s}$.`]);
      }],
    [1400, 60, (r) => {
        const p = int(r, 1, 30), w = p + int(r, 1, 60), q = p * w, u = (p + w) / 2;
        return nums(`$\\sqrt a - \\sqrt b = ${p}$ and $a - b = ${q}$. Find $\\sqrt a + \\sqrt b$ and $a$.`, [['sum', w], ['$a$', N(u * u)]], [`$a - b$ is a difference of squares: $(\\sqrt a - \\sqrt b)(\\sqrt a + \\sqrt b)$.`, `So the sum of the roots is $\\frac{${q}}{${p}} = ${w}$.`, `Add the two: $2\\sqrt a = ${p + w}$, so $\\sqrt a = ${N(u)}$ and $a = ${N(u * u)}$.`, 'This is the step that turns a small difference of roots into something you can divide.']);
      }],
      [1500, 70, (r) => {
        const k = int(r, 1, 5), m = int(r, 1, 5), a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), c = int(r, -30, 60), least = c - k * a * a - m * b * b;
        return nums(`At which point is $${plus(term(k, 'x^2'), term(m, 'y^2'), term(-2 * k * a, 'x'), term(-2 * m * b, 'y'), term(c)) }$ smallest, and what is its value there? Use no derivatives.`, [['$x$', a], ['$y$', b], ['value', least]], [`Complete each square: $${plus(term(k, 'x^2'), term(-2 * k * a, 'x'))} = ${K(k)}(x ${pm(-a)})^2 - ${k * a * a}$.`, `$${plus(term(m, 'y^2'), term(-2 * m * b, 'y'))} = ${K(m)}(y ${pm(-b)})^2 - ${m * b * b}$.`, `Squares are never negative, and both are 0 at $x = ${a}$, $y = ${b}$. The rest is $${c} - ${k * a * a} - ${m * b * b} = ${least}$.`]);
      }],
      [1700, 85, (r) => {
        const c = int(r, 1, 120), p = int(r, 1, 21), b = 2 * c - p * p; if (p * p >= 4 * c || !b) return null;
        return nums(`$${plus('x^4', term(b, 'x^2'), term(c * c))}$ is never 0, and still it is a product $(x^2 + px + q)(x^2 - px + q)$ with real numbers. Find $p > 0$ and $q$.`, [['$p$', p], ['$q$', c]], [`Make a square from the two outer terms: $(x^2 + ${c})^2 = x^4 + ${2 * c}x^2 + ${c * c}$.`, `That is $${p * p}x^2$ too much, and $${p * p}x^2 = (${K(p)}x)^2$. So we have a difference of squares.`.replace('$1x^2$', '$x^2$').replace('$1x^2 =', '$x^2 ='), `$(x^2 + ${c})^2 - (${K(p)}x)^2$ gives $p = ${p}$, $q = ${c}$.`, `With $-${c}$ in place of ${c} we would need $p^2 = ${-2 * c - b}$, and no real $p$ does that.`]);
      }],
    ] },
    { id: 'near-and-far', name: 'Inequalities as distances', lesson: '40.2', rungs: [
      [1200, 45, (r) => {
        const m = int(r, 2, 9), p = int(r, -15, 12), q = p + int(r, 1, 20), C = m * (p + q), D = m * (q - p); if (C % 2 || !C) return null;
        return nums(`The numbers between $${p}$ and $${q}$ are exactly those with $|${m}x - c| < d$. Find $c$ and $d$.`, [['$c$', C / 2], ['$d$', D / 2]], [`$|x - a| < r$ says that $x$ is less than $r$ away from $a$. Here $a$ is the middle, $${N((p + q) / 2)}$, and $r$ is half the length, $${N((q - p) / 2)}$.`, `Multiply $|x ${pm(-N((p + q) / 2))}| < ${N((q - p) / 2)}$ by ${m}. A positive factor goes inside.`, `So $c = ${C / 2}$ and $d = ${D / 2}$.`]);
      }],
      [1300, 45, (r) => {
        const a = int(r, 2, 199), b = int(r, 2, 9), S = ['For every $x$', 'Only for $x = 0$', `Exactly for $x \\ge ${a}$`, 'Exactly for $x \\ge 0$', `Exactly for $x \\le ${a}$`];
        const [e, i, why] = pick(r, [[`\\sqrt{(x - ${a})^2} = x - ${a}`, 2, 'The left side is $|x - A|$, which is never negative. The right side may be.'], [`|x - ${a}| = |x| - ${a}`, 2, 'The right side is the way from 0 to $x$, less the way from 0 to $A$. They agree when $x$ lies on the far side of $A$.'], [`|x + ${a}| = |x| + ${a}`, 3, 'Equality in the triangle inequality needs two numbers that do not have different signs.'], [`|${b}x - ${a * b}| = ${b}|x - ${a}|`, 0, 'A positive factor may always be taken out of a distance.'], [`\\sqrt{x^2 + ${a * a}} = |x| + ${a}`, 1, 'Square both sides. The right side has the extra term $2A|x|$, which must be 0.'], [`(x + ${a})^2 = x^2 + ${a * a}`, 1, 'The left side has the extra term $2Ax$, which must be 0.'], [`|x - ${a}| = |x + ${a}|`, 1, 'The point $x$ is as far from $A$ as from $-A$. So it is the middle.'], [`|${b}x - ${a * b}| = ${a * b} - ${b}x`, 4, 'A distance is minus the number inside just when that number is not positive.']]);
        return pickQ(r, `For which real numbers $x$ is $${e}$ true?`, S[i], shuffle(r, S.filter((_, j) => j !== i)).slice(0, 3), [why.replace(/\$[^$]*\$/g, (x) => x.replace(/\bA\b/g, a)).replace('2A', `${2 * a}`), 'To check, try a number far to the left, 0, and one far to the right.']);
      }],
      [1450, 60, (r) => {
        const a = int(r, -12, 10), b = a + int(r, 1, 12), c = b - a + 2 * int(r, 1, 10) - (r() < 0.3 ? 1 : 0); if (c <= b - a || !a || !b) return null;
        return nums(`Find the two solutions of $${dist('x', a)} + ${dist('x', b)} = ${c}$.`, [['smaller', (a + b - c) / 2], ['larger', (a + b + c) / 2]], [`The left side is the way from $x$ to $${a}$ and to $${b}$ together. Between the two points it is always ${b - a}.`, `${c} is ${c - b + a} more. So $x$ lies outside, and it counts its extra distance twice.`, `Go ${(c - b + a) / 2} beyond each end: $${a} - ${(c - b + a) / 2} = ${(a + b - c) / 2}$ and $${b} + ${(c - b + a) / 2} = ${(a + b + c) / 2}$.`]);
      }],
    [1500, 60, (r) => {
        const a = int(r, -20, 20), b = int(r, -20, 20), s = int(r, 1, 9), t = int(r, 1, 9), g = Math.abs(a - b); if (!a || !b || a === b) return null;
        return nums(`All you know is that $${dist('x', a)} \\le ${s}$ and $${dist('y', b)} \\le ${t}$. What are the smallest and the largest possible values of $|x - y|$?`, [['smallest', Math.max(0, g - s - t)], ['largest', g + s + t]], [`The centres are ${g} apart. $x$ can be up to ${s} away from its centre, and $y$ up to ${t}.`, `Both away from each other: $${g} + ${s} + ${t} = ${g + s + t}$. More is not possible, by the triangle inequality.`, g > s + t ? `Both towards each other: $${g} - ${s} - ${t} = ${g - s - t}$.` : `Towards each other they can meet, since $${s} + ${t} \\ge ${g}$. So the smallest value is 0.`]);
      }],
      [1550, 95, (r) => {
        const c = nonzero(r, -8, 8), k = int(r, 2, 6), d = nonzero(r, -9, 9), a = d * (k - 1) - c, z = c + d, m = a + k * c, m2 = a - k * c; if (!a || !z || m === m2 || !m) return null; const x = (n) => `x ${pm(-n)}`, F = (n) => `\\frac{${plus(term(1 - k, 'x'), term(n))}}{${x(c)}}`, betw = (p, q) => `$${Math.min(p, q)} < x < ${Math.max(p, q)}$`, out = (p, q) => `$x < ${Math.min(p, q)}$ or $x > ${Math.max(p, q)}$`, z2 = m2 / (k - 1), zt = fr(m2, k - 1);
        return flawQ(r, { claim: `Solve $\\frac{x ${pm(a)}}{${x(c)}} > ${k}$.`, lines: [`Bring all to one side: $\\frac{x ${pm(a)} - ${k}(${x(c)})}{${x(c)}} > 0$.`, `The top is $${plus(term(1 - k, 'x'), term(m))}$, so $${F(m)} > 0$.`, `Divide by $${1 - k}$: $\\frac{${x(z)}}{${x(c)}} < 0$.`, `So top and bottom have different signs, which means ${betw(z, c)}.`], sound: 0.12, decoys: ['A fraction can only be positive when its top is', 'Nothing may be moved across an inequality sign', 'The zero of the bottom belongs to the solution', 'Both sides should have been squared first', 'The two parts of the solution have to be multiplied, not joined together', 'An inequality can be solved only when both of its sides are positive'], faults: [
          { at: 0, line: `Multiply by $${x(c)}$: $x ${pm(a)} > ${k}(${x(c)})$.`, then: [`So $${K(k - 1)}x < ${m}$.`, `So $x < ${z}$.`], why: 'The factor may be negative, and then the sign turns round', fix: `For $x < ${c}$ the bottom is negative. The solution is only ${betw(z, c)}.` },
          ...(z2 !== c && m2 ? [{ at: 1, line: `The top is $${plus(term(1 - k, 'x'), term(m2))}$, so $${F(m2)} > 0$.`, then: [`Divide by $${1 - k}$: $\\frac{x ${m2 / (k - 1) > 0 ? '-' : '+'} ${fr(Math.abs(m2), k - 1)}}{${x(c)}} < 0$.`, `So top and bottom have different signs, which means $${z2 < c ? zt : c} < x < ${z2 < c ? c : zt}$.`], why: 'The minus sign did not reach the second term of the bracket', fix: `$-${k}(${x(c)}) = -${k}x ${pm(k * c)}$. So the top is $${plus(term(1 - k, 'x'), term(m))}$.` }] : []),
          { at: 2, line: `Divide by $${1 - k}$: $\\frac{${x(z)}}{${x(c)}} > 0$.`, then: [`So top and bottom have the same sign, which means ${out(z, c)}.`], why: 'Dividing by a negative number turns the sign round', fix: `It must be $< 0$. The solution is ${betw(z, c)}.` },
          { at: 3, line: `So top and bottom have different signs, which means ${out(z, c)}.`, why: 'Outside the two zeros the signs are the same', fix: `Far to the right both are positive. They differ only for ${betw(z, c)}.` }] });
      }],
      [1700, 75, (r) => {
        const a = int(r, 2, 20), b = int(r, 2, 20), s = pick(r, [0.1, 0.2, 0.5, 1, 2]), t = pick(r, [0.1, 0.2, 0.5, 1, 2]), A = a * t + b * s + s * t;
        return num(`$x$ is measured as ${a}, with an error of at most ${s}. $y$ is measured as ${b}, with an error of at most ${t}. So the product is about ${a * b}. How large can its error be?`, N(A), [`Write $xy - ${a * b} = (x - ${a})(y - ${b}) + ${a}(y - ${b}) + ${b}(x - ${a})$.`, `By the triangle inequality this is at most $${s} \\times ${t} + ${a} \\times ${t} + ${b} \\times ${s} = ${N(A)}$.`, `It really happens, when both are too large: $${N(a + s)} \\times ${N(b + t)} = ${N((a + s) * (b + t))}$.`, 'The same three terms prove that the limit of a product is the product of the limits.']);
      }],
    ] },
    { id: 'shapes-of-proof', name: 'The shapes of a proof', lesson: '40', rungs: [
      [1300, 75, (r) => {
        const d = int(r, 3, 30), a = int(r, 1, d - 1), b = int(r, 1, d - 1), t = (a * b) % d, q = (a * b - t) / d; if (a === b || a + b < 4) return null;
        return orderQ(`Dividing $m$ by ${d} leaves ${a}, and dividing $n$ by ${d} leaves ${b}. Then dividing $mn$ by ${d} leaves ${t}.`, [`Write $m = ${d}j + ${a}$ and $n = ${d}k + ${b}$ with whole numbers $j$ and $k$.`, `Multiply out: $mn = ${d * d}jk + ${d * b}j + ${d * a}k + ${a * b}$.`, `Take out ${d} as far as it goes: $mn = ${d}(${plus(term(d, 'jk'), term(b, 'j'), term(a, 'k'), term(q))})${t ? ` + ${t}` : ''}$.`, `The bracket is a whole number${t ? `, and ${t} is smaller than ${d}` : ''}. So the remainder is ${t}.`], ['A direct proof: open the definitions, calculate, and close the definition again.', 'The second line needs the first, and the last one reads off what the third has made.']);
      }],
      [1500, 95, (r) => {
        const p = pick(r, PRIMES), a = nonzero(r, -9, 9), b = int(r, 1, 9), X = `${a} + ${K(b)}\\sqrt{${p}}`;
        return orderQ(`The number $${X}$ is not a fraction of whole numbers.`, [`Suppose it is. ${b > 1 ? `Taking away $${a}$ and dividing by ${b}` : `Taking away $${a}$`} leaves a fraction. So $\\sqrt{${p}} = \\frac mn$, and we may take it in lowest terms.`, `Square it and clear the fraction: $m^2 = ${p}n^2$.`, `So ${p} divides $m^2$. Since ${p} is prime, it divides $m$: $m = ${p}k$.`, `Put that in: $${p * p}k^2 = ${p}n^2$, so $n^2 = ${p}k^2$. Then ${p} divides $n$ as well.`, `So ${p} divides both $m$ and $n$, although the fraction was in lowest terms. That cannot be.`], ['Start from the opposite and follow it until something impossible comes out.', 'The number $m$ comes before $n$: only after $m$ is known to be a multiple can anything be said about $n$.']);
      }],
      [1600, 100, (r) => {
        const p = int(r, 1, 9), b = int(r, -9, 12), c = p + b, e = r() < 0.3 ? nonzero(r, -9, 9) : 0, f = (v) => plus(term(p, `${v}^2`), term(c, v), term(e)); if (!c || 2 * p + b === 0 || 3 * p + b === 0) return null; const T = `$${plus(term(2 * p, 'i'), term(b))}$`, claim = `Adding ${T} for $i = 1, 2, \\dots, n$ gives $${f('n')}$ for every $n \\ge 1$.`;
        const L0 = `$n = 1$: the only term is $${2 * p + b}$, and the formula gives $${2 * p + b}$ too.`, L1 = `Suppose that the first $k$ terms add up to $${f('k')}$, for some one $k \\ge 1$.`, L2 = `The next term is $${plus(term(2 * p, 'k'), term(2 * p + b))}$. So the first $k + 1$ terms add up to $${plus(term(p, 'k^2'), term(3 * p + b, 'k'), term(2 * p + b + e))}$.`, L3 = `Multiplied out, the formula gives the same at $k + 1$.`, L4 = 'So each case brings the next. Starting from 1, every whole number $n \\ge 1$ is reached.', decoys = ['An induction may not use the statement for $k$', 'The formula must be found before it can be proved', 'The step should go from $k + 1$ down to $k$', 'A sum has to be proved by pairing its terms'];
        if (e) return flawQ(r, { claim, lines: [L0, L1, L2, L3, L4], sound: 0, decoys, faults: [{ at: 0, line: L0, why: 'The first case is false, so there is nothing to start from', fix: `At $n = 1$ the formula gives $${2 * p + b + e}$, and the sum is $${2 * p + b}$. The step alone is right, and proves nothing.` }] });
        return flawQ(r, { claim, lines: [L0, L1, L2, L3, L4], sound: 0.15, decoys, faults: [
          { at: 1, line: `Suppose that the first $k$ terms add up to $${f('k')}$, for every $k \\ge 1$.`, why: 'This supposes the very thing that is to be shown', fix: 'You may suppose it for one $k$ only, and must then get it for $k + 1$.' },
          { at: 2, line: `The next term is $${plus(term(2 * p, 'k'), term(b))}$. So the first $k + 1$ terms add up to $${plus(term(p, 'k^2'), term(3 * p + b, 'k'), term(b))}$.`, why: 'The term that was added is not the next one', fix: `The next term belongs to $i = k + 1$: $${2 * p}(k + 1) ${pm(b)}$.`.replace(' + 0', '') },
          { at: 4, line: 'So each case brings the next. Starting from 1, every real number $n \\ge 1$ is reached.', why: 'Steps of 1 only reach whole numbers', fix: 'Induction speaks about 1, 2, 3 and so on, and about nothing in between.' }] });
      }],
      [1750, 100, (r) => {
        const s = int(r, 1, 40), a = int(r, 2, 11), b = int(r, a + 1, 15), g = (x, y) => (y ? g(y, x % y) : x), A = s + a * b - a - b; if (g(a, b) > 1) return null;
        return num(`A statement $P(n)$ has been proved for $n = ${s}$. It has also been proved that $P(k)$ always brings $P(k + ${a})$ and $P(k + ${b})$. What is the largest $n$ for which $P(n)$ does not follow from this?`, A, [`We reach $${s}$ plus any number of steps of ${a} and ${b}.`.replace('$plus', 'plus').replace(`$${s}$`, `${s}`), `Sort the whole numbers by their remainder on division by ${a}. Steps of ${a} stay in one class, and steps of ${b} change it.`, `The last class is reached only after ${a - 1} steps of ${b}, at a distance of ${(a - 1) * b}. From there on steps of ${a} fill it.`, `So the last gap in it is one step of ${a} before: the distance $${(a - 1) * b} - ${a} = ${a * b - a - b}$. That is $n = ${A}$.`]);
      }],
      [1900, 130, (r) => {
        const m = int(r, 2, 12), k = int(r, 1, 12), a = k * m + 1, e = int(r, 1, 15), M = m * m, d = mod(-e, M), c = mod(-e * (a - 1), M); if (a > 99 || !c || !d) return null;
        return nums(`$${K(e)}${e > 1 ? '\\cdot ' : ''}${a}^n + cn + d$ is a multiple of ${M} for every whole number $n \\ge 0$. Here $c$ and $d$ are whole numbers from 0 to ${M - 1}. Find them.`, [['$c$', c], ['$d$', d]], [`$n = 0$: $${e} + d$ must be a multiple of ${M}, so $d = ${d}$.`, `$n = 1$: $${e * a} + c + ${d}$ must be one too, so $c = ${c}$.`, `Does that do for all $n$? From $n$ to $n + 1$ the number grows by $${e * (a - 1)} \\cdot ${a}^n + ${c}$.`, `$${a}^n$ leaves 1 on division by ${m}, since ${a} does. So $${e * (a - 1)} \\cdot ${a}^n$ is $${e * (a - 1)}$ plus a multiple of $${e * (a - 1)} \\cdot ${m}$, and so of ${M}.`, `And $${e * (a - 1)} + ${c} = ${e * (a - 1) + c}$ is a multiple of ${M}. So each case brings the next.`]);
      }],
    ] },
    { id: 'counting-in-brackets', name: 'Counting in brackets', lesson: '40.3', rungs: [
      [1300, 55, (r) => {
        const pw = (x, m) => (m === 1 ? par(x) : `${par(x)}^${m}`), n = int(r, 3, 8), a = nonzero(r, -12, 12), k = int(r, 1, 30), A = k * n * a ** (n - 1), B = k * choose(n, 2) * a ** (n - 2); if (Math.abs(A) > 9000 || Math.abs(B) > 9000 || Math.abs(a) === 1) return null;
        return nums(`$\\frac{${K(k)}(${a} + h)^${n} - ${par(k * a ** n)}}{h} = A + Bh + \\dots$, where the dots stand for higher powers of $h$. Find $A$ and $B$.`, [['$A$', A], ['$B$', B]], [`Multiply out by choosing from each of the ${n} brackets either $${a}$ or $h$.`, `One $h$: ${n} ways, which gives $${n} \\cdot ${pw(a, n - 1)} \\cdot h$. Two $h$: ${choose(n, 2)} ways, which gives $${choose(n, 2)} \\cdot ${pw(a, n - 2)} \\cdot h^2$.`, `Dividing by $h$ ${k > 1 ? `and keeping the factor ${k} ` : ''}gives $A = ${A}$ and $B = ${B}$.`, `As $h \\to 0$ only $A$ is left: the derivative of $${K(k)}x^${n}$ at $${a}$.`]);
      }],
      [1450, 60, (r) => {
        const C = int(r, 2, 9), j = nonzero(r, -20, 20), n = int(r, 4, 50), e = j / 1000, c3 = C * choose(n, 3) * Math.abs(e) ** 3; if (c3 > 2.5e-3 || Math.abs(n * e) < 0.01) return null; const v = C * (1 + e) ** n, two = 1 + n * e + choose(n, 2) * e * e;
        return num(`Give $${C} \\times ${N(1 + e)}^{${n}}$ to 2 decimal places, without a calculator.`, round(v, 2), [`Write it as $(1 ${sg(e)} ${Math.abs(e)})^{${n}}$ and choose the small number from no, one or two brackets.`, `$1 ${sg(e)} ${n} \\times ${Math.abs(e)} + ${choose(n, 2)} \\times ${Math.abs(e)}^2 = ${N(two)}$. Times ${C} this is $${N(C * two)}$.`, `With three small numbers there are ${choose(n, 3)} ways, and each is only $${Math.abs(e)}^3$. All of them together, times ${C}, make less than 0.003.`], { near: 0.0101 });
      }],
      [1650, 75, (r) => {
        const a = nonzero(r, -4, 4), b = nonzero(r, -5, 5), c = nonzero(r, -5, 5), n = int(r, 3, 7), s = a + b + c, t = a - b + c, S = s ** n, T = t ** n; if (Math.abs(S) > 20000 || Math.abs(T) > 20000 || (!s && !t)) return null;
        return nums(`$(${plus(term(a, 'x^2'), term(b, 'x'), term(c))})^${n}$ is multiplied out. Add up all its coefficients. Then add up only those of the even powers of $x$, the number without $x$ included.`, [['all', S], ['even', (S + T) / 2]], [`At $x = 1$ every power is 1, so the value is the sum of all coefficients: $${par(s)}^${n} = ${S}$.`, `At $x = -1$ the odd powers count with a minus sign: $${par(t)}^${n} = ${T}$.`, `Adding the two cancels the odd ones and counts the even ones twice: $\\frac{${S} ${pm(T)}}{2} = ${(S + T) / 2}$.`]);
      }],
      [1800, 100, (r) => {
        const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 6, 60), q = ((n + 1) * b) / (a + b), k = Math.floor(q); if (q % 1 === 0 || k < 1 || k >= n || (a > 1 && a === b)) return null;
        return num(`$(${plus(term(a), term(b, 'x'))})^{${n}}$ is multiplied out. Which power of $x$ has the largest coefficient? Give the exponent.`, k, [`The coefficient of $x^k$ is $\\binom{${n}}{k}${a > 1 ? ` ${a}^{${n} - k}` : ''}${b > 1 ? ` ${b}^k` : ''}$. Don't work them out. Compare neighbours.`.replace('Don\'t work', 'Do not work'), `From $k - 1$ to $k$ it is multiplied by $\\frac{${n + 1} - k}{k} \\cdot ${fr(b, a)}$.`, `This is more than 1 as long as $${K(b)}(${n + 1} - k) > ${K(a)}k$, so $${a + b}k < ${b * (n + 1)}$.`, `The last such $k$ is ${k}. After that the coefficients fall.`]);
      }],
    ] },
  ],
};
