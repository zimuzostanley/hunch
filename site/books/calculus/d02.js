// Chapter 2, deeper: what makes a rule a function, ranges and domains of compositions, symmetry, inverses, families.
import { fr, int, nonzero, pick, poly, shuffle } from './lib.js';
import { flawQ, join, orderQ, pickQ, signed, times, xm } from './dk.js';

const INF = '\\infty', iv = (lo, hi, a = '(', b = ')') => `$${a}${lo}, ${hi}${b}$`, ALL = `$(-${INF}, ${INF})$`, cup = (a, b) => `${a.slice(0, -1)} \\cup ${b.slice(1)}`;
const dec = (x) => `${Math.round(x * 100) / 100}`;

export default {
  2: [
    { id: 'function-tests', name: 'Functions, ranges and domains', lesson: '2.1', rungs: [
      [1050, 40, (r) => {
        const kind = int(r, 0, 2), xs = shuffle(r, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).slice(0, 5), ys = shuffle(r, [-4, -2, -1, 0, 1, 2, 3, 5, 7, 8, 9]).slice(0, 5);
        if (kind === 0) xs[4] = xs[int(r, 0, 3)]; if (kind === 1) ys[4] = ys[int(r, 0, 3)];
        const rows = shuffle(r, xs.map((x, i) => [x, ys[i]])), right = ['Not a function', 'A function, but not one-to-one', 'A function, and one-to-one'][kind], dupX = xs[4], dupY = ys[4];
        return pickQ(r, 'A rule pairs each input in the table with the output beside it, and has no other pairs. What is it?', right, ['Not a function', 'A function, but not one-to-one', 'A function, and one-to-one', 'One-to-one, but not a function'],
          [kind === 0 ? `The input $${dupX}$ appears twice with different outputs. One input with two outputs breaks the "exactly one" rule, so this is not a function.` : 'Every input appears once, so each input has exactly one output: it is a function.',
            kind === 1 ? `The output $${dupY}$ comes from two different inputs, so the rule cannot be run backwards: it is not one-to-one.` : kind === 2 ? 'No output is repeated either, so different inputs give different outputs: it is one-to-one, and has an inverse.' : 'Being one-to-one is a property of functions, so the question of an inverse does not arise.'], { show: { table: { head: ['input', 'output'], rows } } });
      }],
      [1400, 60, (r) => {
        const a = int(r, 1, 5), h = int(r, -9, 9), k = nonzero(r, -9, 9), c = int(r, 1, 4), m = a * c, kind = int(r, 0, 5), A = a === 1 ? '' : `${a}`;
        const [f, right, why] = [
          [`${k} - ${A}|${xm(h)}|`, iv(`-${INF}`, k, '(', ']'), `$|${xm(h)}|$ takes every value from 0 upwards, so $f$ takes every value from $${k}$ downwards, and $${k}$ itself at $x = ${h}$.`],
          [`${A}(${xm(h)})^2 ${signed(k)[0]} ${Math.abs(k)}`, iv(k, INF, '[', ')'), `The square takes every value from 0 upwards, and is 0 at $x = ${h}$. So $f$ takes every value from $${k}$ upwards, including $${k}$.`],
          [`\\frac{${a}}{${xm(h)}} ${signed(k)[0]} ${Math.abs(k)}`, cup(iv(`-${INF}`, k), iv(k, INF)), `$\\frac{${a}}{${xm(h)}}$ takes every value except 0: solve $\\frac{${a}}{${xm(h)}} = y$ for any $y \\ne 0$. The added constant shifts the one missing value to $${k}$.`],
          [`\\sqrt{${xm(h)}} ${signed(k)[0]} ${Math.abs(k)}`, iv(k, INF, '[', ')'), `The root takes every value from 0 upwards, and is 0 at $x = ${h}$. So $f$ starts at $${k}$, which it reaches, and rises without bound.`],
          [`\\frac{${m}}{x^2 + ${c}}`, iv(0, a, '(', ']'), `The bottom is at least $${c}$, reached at $x = 0$, so $f$ is at most $${a}$ and reaches it. As $x$ grows $f$ shrinks towards 0 but is never 0 or negative.`],
          [`${k} - \\sqrt{${xm(h)}}`, iv(`-${INF}`, k, '(', ']'), `The root takes every value from 0 upwards, so $f$ takes every value from $${k}$ downwards, with $${k}$ reached at $x = ${h}$.`],
        ][kind], e = kind === 4 ? a : k;
        return pickQ(r, `What is the range of $f(x) = ${f}$ on its natural domain?`, right, [iv(e, INF, '[', ')'), iv(e, INF), iv(`-${INF}`, e, '(', ']'), iv(`-${INF}`, e), cup(iv(`-${INF}`, e), iv(e, INF)), ALL, ...(kind === 4 ? [iv(0, a, '[', ']'), iv(0, a)] : [])],
          ['The range is the set of outputs that really occur: find the extreme output, ask whether it is reached, and whether everything beyond it is reached too.', why, `The range is ${right}.`]);
      }],
      [1650, 90, (r) => {
        const a = int(r, -12, 12), b = nonzero(r, -6, 6), k = int(r, 1, 9), gf = r() < 0.5, g = `\\frac{${k}}{${xm(b)}}`;
        if (gf) { const hole = a + b * b, holed = cup(iv(a, hole, '[', ')'), iv(hole, INF)), whole = iv(a, INF, '[', ')');
          return pickQ(r, `Let $f(x) = \\sqrt{${xm(a)}}$ and $g(x) = ${g}$. What is the domain of $g \\circ f$?`, b > 0 ? holed : whole, [holed, whole, cup(iv(`-${INF}`, b), iv(b, INF)), iv(a, INF), iv(hole, INF)],
            [`$g \\circ f$ applies $f$ first: $x$ must be allowed into the root, so $x \\ge ${a}$.`, b > 0 ? `Then $f(x)$ must be allowed into $g$: $\\sqrt{${xm(a)}} \\ne ${b}$, so $x \\ne ${a} + ${b * b} = ${hole}$.` : `Then $f(x)$ must be allowed into $g$: $\\sqrt{${xm(a)}} \\ne ${b}$. A square root is never negative, so this rules nothing out.`, 'The inner domain, and the outer restriction applied to the inner output, together give the answer.']); }
        const A = pick(r, [1, 2, 4, 5]), top = dec(b + k / A);
        return pickQ(r, `Let $f(x) = \\sqrt{${xm(A)}}$ and $g(x) = ${g}$. What is the domain of $f \\circ g$?`, iv(b, top, '(', ']'), [iv(top, INF, '[', ')'), iv(b, INF), iv(A, INF, '[', ')'), iv(b, top), cup(iv(`-${INF}`, b), iv(b, INF)), iv(b, b + A * k, '(', ']')],
          [`$f \\circ g$ applies $g$ first: $x \\ne ${b}$.`, `Then $g(x)$ must be allowed into the root: $${g} \\ge ${A}$.`, `That forces $${xm(b)} > 0$ and then $${xm(b)} \\le ${fr(k, A)}$, so $${b} < x \\le ${top}$.`, 'Order matters: the inner function is applied first and its output must land in the domain of the outer one.']);
      }],
    ] },
    { id: 'symmetry-reasoning', name: 'Even, odd and what follows', lesson: '2.2', rungs: [
      [1150, 40, (r) => {
        const c = int(r, 1, 9), k = int(r, 2, 9), even = [`x^2`, `x^4`, `|x|`, `${c}`, `\\frac{1}{x^2+${c}}`, `x^6`], odd = ['x', 'x^3', 'x^5', 'x|x|', `\\frac{x}{x^2+${c}}`, `\\frac{1}{x}`], T = (p) => pick(r, p ? odd : even), form = int(r, 0, 2), p = int(r, 0, 1), q = int(r, 0, 1);
        let f, par, why;
        if (form === 0) { const s = r() < 0.5 ? '+' : '-', a = T(p), b = T(q); if (a === b) return null; f = `${k}${a.startsWith('\\frac') || /^\d/.test(a) ? ` \\cdot ${a}` : a} ${s} ${b}`; par = p === q ? p : 2; why = p === q ? `Both terms are ${p ? 'odd' : 'even'}, so replacing $x$ by $-x$ ${p ? 'flips the sign of each' : 'changes neither'}.` : 'One term keeps its sign under $x \\to -x$ and the other flips, so $f(-x)$ is neither $f(x)$ nor $-f(x)$.'; }
        else if (form === 1) { const a = T(p), b = T(q); if (a === b || /^\d+$/.test(a) || /^\d+$/.test(b)) return null; f = `\\left(${a}\\right)\\left(${b}\\right)`; par = (p + q) % 2; why = `The factors are ${p ? 'odd' : 'even'} and ${q ? 'odd' : 'even'}: under $x \\to -x$ ${p + q === 1 ? 'exactly one sign flips' : p ? 'two signs flip and cancel' : 'nothing changes'}.`; }
        else { const a = T(1), b = pick(r, ['x^2', 'x^4', '|x|']); f = `\\frac{${a}}{${b} + ${c}} + ${k}`; par = 2; why = `The fraction is odd, but the constant $${k}$ is even: $f(-x) = -(\\text{fraction}) + ${k}$, which is neither $f(x)$ nor $-f(x)$.`; }
        const names = ['Even', 'Odd', 'Neither'];
        return pickQ(r, `Is $f(x) = ${f}$ even, odd or neither?`, names[par], [...names, 'Both at once'], ['Replace $x$ by $-x$ and compare with $f(x)$ and with $-f(x)$.', why, `${names[par]}${par === 2 ? ': most functions are' : par ? ': the graph is unchanged by a half turn about the origin' : ': the graph is its own mirror image in the $y$-axis'}.`]);
      }],
      [1450, 80, (r) => {
        const n = 5, f = Array.from({ length: n }, () => int(r, 1, n)), g = Array.from({ length: n }, () => int(r, 1, n)), a = int(r, 1, n), b = int(r, 1, n), form = int(r, 0, 3), F = (x) => f[x - 1], G = (x) => g[x - 1];
        const [expr, ans, s1, s2] = [
          [`g(f(${-a})) + f(g(${-b}))`, G(F(a)) + F(G(b)), `$f(${-a}) = -f(${a}) = ${-F(a)}$, and $g$ ignores the sign: $g(${-F(a)}) = g(${F(a)}) = ${G(F(a))}$.`, `$g(${-b}) = g(${b}) = ${G(b)}$, so $f(g(${-b})) = f(${G(b)}) = ${F(G(b))}$.`],
          [`f(f(${-a})) - g(g(${-b}))`, -F(F(a)) - G(G(b)), `$f(${-a}) = ${-F(a)}$, then $f(${-F(a)}) = -f(${F(a)}) = ${-F(F(a))}$.`, `$g(${-b}) = g(${b}) = ${G(b)}$, then $g(${G(b)}) = ${G(G(b))}$.`],
          [`f(${-a}) \\cdot g(${-b}) + f(-g(${a}))`, -F(a) * G(b) - F(G(a)), `$f(${-a}) = ${-F(a)}$ and $g(${-b}) = ${G(b)}$: the product is $${-F(a) * G(b)}$.`, `$g(${a}) = ${G(a)}$, so $f(-g(${a})) = f(${-G(a)}) = ${-F(G(a))}$.`],
          [`g(-f(${a})) - f(-g(${-b}))`, G(F(a)) + F(G(b)), `$g(-f(${a})) = g(${-F(a)}) = g(${F(a)}) = ${G(F(a))}$.`, `$g(${-b}) = ${G(b)}$, so $f(-g(${-b})) = f(${-G(b)}) = ${-F(G(b))}$, and subtracting it adds $${F(G(b))}$.`],
        ][form];
        return { kind: 'num', ask: `$f$ is an odd function and $g$ is an even function, both defined for every real number. The table gives some of their values. Find $${expr}$.`, answer: ans, show: { table: { head: ['$x$', '1', '2', '3', '4', '5'], rows: [['$f(x)$', ...f.map(String)], ['$g(x)$', ...g.map(String)]] } },
          steps: ['Odd means $f(-x) = -f(x)$; even means $g(-x) = g(x)$. Use them to move every input into the table.', s1, s2, `Together: $${ans}$.`] };
      }],
      [1850, 110, (r) => {
        const a = nonzero(r, -6, 6), b = int(r, 2, 5), d = nonzero(r, -7, 7), p = a + d, v = nonzero(r, -9, 9), odd = r() < 0.5; if (p === 0 || Math.abs(p) === Math.abs(a - d)) return null;
        return { kind: 'nums', ask: `$f$ is defined for every real number, and $g(x) = f(${b}x ${signed(a)[0]} ${Math.abs(a)})$ is an ${odd ? 'odd' : 'even'} function. You are told that $f(${p}) = ${v}$. Because of the symmetry this tells you one more value of $f$. At which input, and what is the value there?`, fields: [{ label: 'Input', answer: a - d }, { label: 'Value of f there', answer: odd ? -v : v }],
          steps: [`$g(-x) = ${odd ? '-' : ''}g(x)$ says $f(${a} - ${b}x) = ${odd ? '-' : ''}f(${a} + ${b}x)$ for every $x$.`, `Write $u = ${b}x$, which can be any number: $f(${a} - u) = ${odd ? '-' : ''}f(${a} + u)$. So the graph of $f$ is ${odd ? 'unchanged by a half turn about the point' : 'symmetric about the line'} $x = ${a}$${odd ? ' on the axis' : ''}, whatever the factor $${b}$ is.`, `$${p} = ${a} ${signed(d)[0]} ${Math.abs(d)}$, so its partner is $${a} ${signed(-d)[0]} ${Math.abs(d)} = ${a - d}$, where $f$ is $${odd ? -v : v}$.`, `The tempting input $${-p}$ would be right if $f$ itself were ${odd ? 'odd' : 'even'}. But it is $g$ that is, and $x = 0$ in $g$ is the input $${a}$ of $f$.`] };
      }],
    ] },
    { id: 'inverse-reasoning', name: 'One-to-one functions and inverses', lesson: '2.1', rungs: [
      [1300, 70, (r) => {
        const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), c = nonzero(r, -9, 9), k = int(r, 0, 3), u = (x) => join(times(a, x), b), C = `${signed(c)[0]} ${Math.abs(c)}`; if (Math.abs(a) === 1) return null;
        const outer = [(s) => `(${s})^3`, (s) => `(${s})^5`, (s) => `e^{${s}}`, (s) => `2^{${s}}`][k], name = ['Cubing', 'The fifth power', 'The exponential $e^u$', 'The exponential $2^u$'][k];
        return orderQ(`$h(x) = ${outer(u('x'))} ${C}$ is one-to-one.`, [`Suppose $h(x_1) = h(x_2)$.`, `${c > 0 ? 'Subtracting' : 'Adding'} $${Math.abs(c)}$ on both sides, $${outer(u('x_1'))} = ${outer(u('x_2'))}$.`, `${name} is one-to-one, so $${u('x_1')} = ${u('x_2')}$.`, `${b > 0 ? 'Subtracting' : 'Adding'} $${Math.abs(b)}$ and dividing by $${a}$, which is not 0, gives $x_1 = x_2$.`, 'Equal outputs forced equal inputs, so $h$ is one-to-one.'],
          ['To prove one-to-one, assume two inputs give the same output and show the inputs were the same.', 'Peel the function off from the outside in: the last operation applied is the first one undone.', 'Each step is allowed because that layer is itself one-to-one. A composition of one-to-one functions is one-to-one.']);
      }],
      [1450, 80, (r) => {
        const h = nonzero(r, -8, 8), k = int(r, -9, 9), m = int(r, 1, 6), right = r() < 0.5, v = k + m * m, f = `(${xm(h)})^2 ${k ? `${signed(k)[0]} ${Math.abs(k)}` : ''}`, x = right ? h + m : h - m;
        return { kind: 'nums', ask: `$f(x) = ${f}$ fails the horizontal line test on $\\mathbb{R}$. Restrict it to the largest interval of the form ${right ? '$[a, \\infty)$' : '$(-\\infty, a]$'} on which it is one-to-one. Find $a$, and then $f^{-1}(${v})$ for the restricted function.`, fields: [{ label: '$a$', answer: h }, { label: `$f^{-1}(${v})$`, answer: x }],
          steps: [`The parabola turns at its vertex $x = ${h}$. On ${right ? `$[${h}, \\infty)$ it only rises` : `$(-\\infty, ${h}]$ it only falls`}, and any larger interval would include both sides of the turn. So $a = ${h}$.`, `Solve $(${xm(h)})^2 ${k ? `${signed(k)[0]} ${Math.abs(k)}` : ''} = ${v}$: $${xm(h)} = \\pm ${m}$.`, `Only the root with $x ${right ? '\\ge' : '\\le'} ${h}$ is in the restricted domain: $f^{-1}(${v}) = ${x}$. The inverse is $${h} ${right ? '+' : '-'} \\sqrt{x ${k ? `${signed(-k)[0]} ${Math.abs(k)}` : ''}}$, the mirror image of that half of the parabola in $y = x$.`] };
      }],
      [1550, 90, (r) => {
        const a = nonzero(r, -6, 6), b = nonzero(r, -9, 9), c = nonzero(r, -6, 6); if (a * c === b || b === c) return null;
        const num = (s, k) => join(times(a, s), k), xc = `x ${signed(c)[0]} ${Math.abs(c)}`, cy = times(c, 'y'), mcy = times(-c, 'y'), ya = `y ${signed(-a)[0]} ${Math.abs(a)}`, inv = (v) => `\\frac{${join(b, times(-c, v))}}{${v} ${signed(-a)[0]} ${Math.abs(a)}}`;
        return flawQ(r, { claim: `The inverse of $f(x) = \\frac{${num('x', b)}}{${xc}}$ is $f^{-1}(x) = ${inv('x')}$.`,
          lines: [`Write $y = \\frac{${num('x', b)}}{${xc}}$ and solve for $x$.`, `Multiplying both sides by $${xc}$: $${join('xy', cy)} = ${num('x', b)}$.`, `Collecting the terms in $x$: $x(${ya}) = ${join(b, mcy)}$.`, `Dividing: $x = ${inv('y')}$, so $f^{-1}(x) = ${inv('x')}$.`],
          faults: [
            { at: 1, line: `Multiplying both sides by $${xc}$: $${join('xy', c)} = ${num('x', b)}$.`, then: [`Collecting the terms in $x$: $x(${ya}) = ${b - c}$.`, `Dividing: $x = \\frac{${b - c}}{${ya}}$, so $f^{-1}(x) = \\frac{${b - c}}{x ${signed(-a)[0]} ${Math.abs(a)}}$.`], why: `Every term of $${xc}$ must be multiplied by $y$, giving $${cy}$ and not $${c}$`, fix: `The line should read $${join('xy', cy)} = ${num('x', b)}$.` },
            { at: 2, line: `Collecting the terms in $x$: $x(y ${signed(a)[0]} ${Math.abs(a)}) = ${join(b, mcy)}$.`, then: [`Dividing: $x = \\frac{${join(b, mcy)}}{y ${signed(a)[0]} ${Math.abs(a)}}$, so $f^{-1}(x) = \\frac{${join(b, times(-c, 'x'))}}{x ${signed(a)[0]} ${Math.abs(a)}}$.`], why: `Moving $${times(a, 'x')}$ across changes its sign, so the bracket is $${ya}$`, fix: `The line should read $x(${ya}) = ${join(b, mcy)}$.` },
            { at: 3, line: `So the inverse is the reciprocal: $f^{-1}(x) = \\frac{${xc}}{${num('x', b)}}$.`, why: '$f^{-1}$ means the function that undoes $f$, not $\\frac{1}{f}$', fix: `Divide by $${ya}$ instead: $x = ${inv('y')}$, then rename the input.` },
          ],
          decoys: ['Multiplying by an expression containing $x$ is not allowed', 'An inverse exists only for increasing functions', 'The letters $x$ and $y$ must be swapped before solving, not after', `Dividing by $${ya}$ loses a solution`], data: { a, b, c } });
      }],
    ] },
    { id: 'function-families', name: 'Families of functions and their gaps', lesson: 2, rungs: [
      [1100, 35, (r) => {
        const a = int(r, 2, 9), b = int(r, 1, 9), c = int(r, 2, 5), kind = int(r, 0, 3), fam = ['Polynomial', 'Rational, but not polynomial', 'Algebraic, but not rational', 'Transcendental'];
        const f = [[`${a}x^${c} - ${b}x`, `\\frac{x^${c}}{${a}} + ${b}`, `(x + ${a})^${c} - ${b}`, `\\frac{x^2 - ${b}x}{${a}}`], [`\\frac{${a}x + ${b}}{x^2 + ${c}}`, `x^{-${c}} + ${a}`, `${a}x + \\frac{${b}}{x}`, `\\frac{${a}}{(x - ${b})^${c}}`], [`\\sqrt{x^2 + ${a}}`, `x^{${c}/2} - ${a}`.replace('x^{2/2}', 'x^{3/2}').replace('x^{4/2}', 'x^{5/2}'), `\\frac{${a}x}{\\sqrt{x + ${b}}}`, `\\sqrt[3]{${a}x - ${b}}`], [`${a}^x - ${b}`, `\\sin(${a}x) + ${b}`, `\\log_{${a}}(x + ${b})`, `x \\cdot ${c}^x + ${a}`]][kind][int(r, 0, 3)];
        return pickQ(r, `Which is the smallest family that contains $f(x) = ${f}$?`, fam[kind], fam, ['Polynomials use only addition, subtraction and multiplication of $x$ and constants; dividing by a constant is multiplying by another constant.', 'Rational functions also allow division by a polynomial; algebraic functions also allow roots, which are fractional powers.', ['Here nothing but sums and products of $x$ and constants appears, so it is a polynomial.', 'Here there is a division by an expression containing $x$ (a negative power is one), and no root.', 'Here a root, or a fractional power, is taken of an expression containing $x$.', 'Here $x$ sits in an exponent or inside a sine or logarithm, which no finite amount of arithmetic and roots can produce.'][kind]]);
      }],
      [1350, 80, (r) => {
        const p = int(r, -9, 9), q = nonzero(r, -8, 8) + p, s = pick(r, [1, 2, 4, 5, -1, -2, -4, -5]) + p, y = (p - q) / (p - s); if (q === s || q === p || Math.abs(y * 100 - Math.round(y * 100)) > 1e-9) return null;
        return { kind: 'nums', ask: `The graph of $r(x) = \\frac{${poly([1, -(p + q), p * q])}}{${poly([1, -(p + s), p * s])}}$ has one hole and one vertical asymptote. Where are they?`, fields: [{ label: 'Hole at x =', answer: p }, { label: 'Height of the hole', answer: y }, { label: 'Asymptote at x =', answer: s }],
          steps: [`Factorise: $\\frac{(${xm(p)})(${xm(q)})}{(${xm(p)})(${xm(s)})}$. The bottom is 0 at $x = ${p}$ and $x = ${s}$, so both are outside the domain.`, `At $x = ${p}$ the top is 0 too. Away from that point the factor cancels, leaving $\\frac{${xm(q)}}{${xm(s)}}$, so the graph just has a point missing, at height $\\frac{${p - q}}{${p - s}} = ${dec(y)}$.`, `At $x = ${s}$ only the bottom is 0, so the values grow without bound: a vertical asymptote.`, 'Cancelling does not put the missing point back. The simplified formula has a bigger domain than the function it came from.'] };
      }],
    ] },
  ],
};
