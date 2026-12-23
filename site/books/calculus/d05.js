// Chapter 5, deeper: what a limit claims and ignores, the step the early calculus could not justify, and the ways a limit fails.
import { cases, int, nonzero, pick, plus, sample, term } from './lib.js';
import { flawQ, orderQ, paren, pickQ } from './dk.js';

const PI = Math.PI, lin = (c0, c1, x = 'x') => plus(term(c1, x), term(c0));
/** Sequences of inputs shrinking to 0, with pi/x as a multiple of pi (up to whole turns). */
const SEQ = [['\\frac{1}{2n}', 0, '2n\\pi'], ['\\frac{1}{2n+1}', 1, '(2n+1)\\pi'], ['\\frac{2}{4n+1}', 1 / 2, '\\frac{\\pi}{2} + 2n\\pi'], ['\\frac{2}{4n+3}', 3 / 2, '\\frac{3\\pi}{2} + 2n\\pi'], ['\\frac{6}{12n+1}', 1 / 6, '\\frac{\\pi}{6} + 2n\\pi'], ['\\frac{3}{6n+1}', 1 / 3, '\\frac{\\pi}{3} + 2n\\pi'], ['\\frac{3}{6n+2}', 2 / 3, '\\frac{2\\pi}{3} + 2n\\pi'], ['\\frac{6}{12n+5}', 5 / 6, '\\frac{5\\pi}{6} + 2n\\pi']];
/** Expressions in the step H near 0: [TeX, limit from the left, from the right, value at 0, why]. */
const STEP = [
  ['H(x)', 0, 1, 1, '$H(x)$ is 0 on the left, 1 on the right, 1 at 0'], ['H(-x)', 1, 0, 1, '$H(-x)$ is 1 on the left, 0 on the right, 1 at 0'], ['H(x)H(-x)', 0, 0, 1, '$H(x)H(-x)$ is 0 on both sides, since one factor is 0, but 1 at 0'],
  ['H(-x^2)', 0, 0, 1, '$-x^2 < 0$ except at 0, so $H(-x^2)$ is 0 on both sides and 1 at 0'], ['H(x^2)', 1, 1, 1, '$x^2 \\ge 0$ always, so $H(x^2)$ is 1 everywhere'], ['H(x^3)', 0, 1, 1, '$x^3$ has the sign of $x$, so $H(x^3)$ behaves like $H(x)$'],
  ['H(-|x|)', 0, 0, 1, '$-|x| < 0$ except at 0, so $H(-|x|)$ is 0 on both sides and 1 at 0'], ['H(x - x^2)', 0, 1, 1, 'near 0, $x - x^2 = x(1 - x)$ has the sign of $x$, so $H(x - x^2)$ behaves like $H(x)$'], ['H(x^2 - x)', 1, 0, 1, 'near 0, $x^2 - x = -x(1 - x)$ has the sign of $-x$, so $H(x^2 - x)$ behaves like $H(-x)$'],
];
const LEVEL = [[0, '0'], [1, '1'], [-1, '-1'], [0.5, '\\frac12'], [-0.5, '-\\frac12']];

export default {
  5: [
    { id: 'limit-meaning', name: 'What a limit says, and what it ignores', lesson: 5, rungs: [
      [1100, 40, (r) => {
        const a = int(r, -6, 6), L = int(r, -9, 9), M = L + nonzero(r, -6, 6), kind = int(r, 0, 3), two = `\\lim_{x \\to ${a}} f(x)`, lr = (s) => `\\lim_{x \\to ${a}^${s}} f(x)`;
        const [told, right, wrongs, why] = [
          [`$${lr('-')} = ${L}$ and $${lr('+')} = ${L}$, and nothing else`, `$${two} = ${L}$, whatever happens at $${a}$`, [`$f(${a}) = ${L}$`, `$f$ is defined at $${a}$`, `Nothing can be said about $${two}$ until $f(${a})$ is known`], 'Both sides head to the same number, so the two-sided limit exists. The limit never looks at the point itself, so $f$ may have no value there, or any value at all.'],
          [`$${lr('-')} = ${L}$, $${lr('+')} = ${M}$ and $f(${a}) = ${L}$`, `$${two}$ does not exist`, [`$${two} = ${L}$, because $f(${a})$ agrees with the left side`, `$${two} = ${(L + M) / 2}$, halfway`, `$${two} = ${M}$`], 'The two sides head to different numbers, so there is no single destination. The value at the point has no vote.'],
          [`$f(${a}) = ${L}$ and $f$ is defined for every $x$`, `None of these has to be true`, [`$${two} = ${L}$`, `$${two}$ exists, though it may not be $${L}$`, `$${lr('-')} = ${lr('+')}$`], 'A value at one point says nothing about nearby values: the graph may jump there, blow up, or oscillate. So nothing about the limit follows.'],
          [`$${lr('-')} = ${L}$, $${lr('+')} = ${L}$ and $f(${a}) = ${M}$`, `$${two} = ${L}$`, [`$${two} = ${M}$`, `$${two}$ does not exist, because $f(${a}) \\ne ${L}$`, `$${two} = ${(L + M) / 2}$, halfway between the two`], 'Both sides head to the same number, so that is the limit. The displaced value at the point is ignored.'],
        ][kind];
        return pickQ(r, `You are told that ${told}. Which of these must be true?`, right, wrongs, [why, 'Read $\\lim_{x \\to a}$ as "as $x$ approaches $a$", never as "at $x = a$".']);
      }],
      [1300, 90, (r) => {
        const c = nonzero(r, -6, 6), d = int(r, -9, 9), a = nonzero(r, -6, 6), n = pick(r, [2, 3]), y = plus(term(c, `x^${n}`), term(d, 'x')), m = n === 2 ? 2 * c * a + d : 3 * c * a * a + d;
        const top = n === 2 ? plus(term(m, 'o'), term(c, 'o^2')) : plus(term(m, 'o'), term(3 * c * a, 'o^2'), term(c, 'o^3')), rest = n === 2 ? plus(term(m), term(c, 'o')) : plus(term(m), term(3 * c * a, 'o'), term(c, 'o^2'));
        return orderQ(`The slope of $y = ${y}$ at $x = ${a}$ is $${m}$.`, [
          `Take a second point of the curve at $x = ${a} + o$, where the step $o$ is not 0.`,
          `The line through the two points has slope $\\frac{\\text{rise}}{o}$, and expanding gives a rise of $${top}$.`,
          `Because $o \\ne 0$ it can be divided out: the slope of that line is exactly $${rest}$.`,
          `That holds for every step except 0. As $o \\to 0$, every term with an $o$ in it heads to 0, so the slopes head to $${m}$.`,
          `The slope of the curve is defined as that limit, which is $${m}$. No step was ever both zero and not zero.`,
        ], ['The step must exist before there is a line through two points, and the division needs $o \\ne 0$.', 'Only after dividing does the limit make sense: it asks where the exact expression is heading, not what it is at $o = 0$.']);
      }],
      [1500, 90, (r) => {
        const c = nonzero(r, -6, 6), d = nonzero(r, -9, 9), a = nonzero(r, -6, 6), m = 2 * c * a + d, y = plus(term(c, 'x^2'), term(d, 'x')), ratio = `\\frac{f(${a} + o) - f(${a})}{o}`, sec = plus(term(m), term(c, 'o')); if (m === d || m === 1 || m === 0) return null;
        const l0 = (t) => `Write $f(x) = ${y}$. For a step $o \\ne 0$, expanding gives $f(${a} + o) - f(${a}) = ${t}$.`, l1 = (s) => `Since $o \\ne 0$, divide by it: $${ratio} = ${s}$.`, l2 = (s, v) => `As $o \\to 0$, $${s} \\to ${v}$.`, l3 = (v) => `The slope of the curve is that limit, $${v}$.`;
        return flawQ(r, { claim: `The slope of $y = ${y}$ at $x = ${a}$ is $${m}$.`, lines: [l0(plus(term(m, 'o'), term(c, 'o^2'))), l1(sec), l2(sec, m), l3(m)],
          faults: [
            { at: 0, line: l0(plus(term(d, 'o'), term(c, 'o^2'))), then: [l1(plus(term(d), term(c, 'o'))), l2(plus(term(d), term(c, 'o')), d), l3(d)], why: `$(${a} + o)^2 = ${a * a} ${a < 0 ? '-' : '+'} ${Math.abs(2 * a)}o + o^2$: the cross term was dropped, and it carries the slope`, fix: `The difference is $${plus(term(m, 'o'), term(c, 'o^2'))}$, and the slope is $${m}$.` },
            { at: 1, line: `The slope at the point itself needs $o = 0$, where $${ratio} = \\frac{0}{0} = 1$.`, then: ['So the slope of the curve is $1$.'], why: 'At $o = 0$ the ratio is $\\frac{0}{0}$, which has no value; the slope is what the ratio heads toward for $o \\ne 0$', fix: `For $o \\ne 0$ the ratio is $${sec}$, which heads to $${m}$.` },
            { at: 2, line: `For every $o \\ne 0$, $${sec}$ differs from $${m}$, so no secant slope is $${m}$ and the slope can only be about $${m}$.`, then: [`The slope of the curve is approximately $${m}$, never exactly.`], why: `The slope is defined as the limit of $${sec}$, and that limit is exactly $${m}$: no single $o$ is used`, fix: `As $o \\to 0$, $${sec} \\to ${m}$ exactly.` },
          ],
          decoys: ['Dividing by $o$ is not allowed, because $o$ will be 0 at the end', 'The expansion is valid only for $o > 0$', `A limit as $o \\to 0$ cannot be taken while $${a}$ is held fixed`, 'The step $o$ must be a whole number'], data: { c, d, a } });
      }],
    ] },
    { id: 'limits-that-fail', name: 'How a limit fails to exist', lesson: '5.1', rungs: [
      [1250, 50, (r) => {
        const a = int(r, -9, 9), c = nonzero(r, -9, 9), d = int(r, 1, 9), kind = int(r, 0, 5), u = a === 0 ? 'x' : a > 0 ? `x - ${a}` : `x + ${-a}`, U = a === 0 ? 'x' : `(${u})`;
        const O = ['It has a two-sided limit', 'Each side settles on a number, but the two numbers differ', 'It grows without bound on at least one side', 'It stays bounded but oscillates without settling'];
        const [f, right, why] = [
          [`\\frac{${plus(term(c, `|${u}|`))}}{${u}}`, 1, `For $x > ${a}$ the fraction is $${c}$ and for $x < ${a}$ it is $${-c}$: a jump.`],
          [`\\frac{${c}}{${u}}`, 2, `The bottom shrinks to 0 while the top stays at $${c}$, so the outputs run off to $+\\infty$ on one side and $-\\infty$ on the other.`],
          [`\\frac{${d}}{${U}^2}`, 2, 'The bottom shrinks to 0 through positive values on both sides, so the outputs run off to $+\\infty$. That describes how the limit fails; it is not a number.'],
          [`${plus(term(c, `\\sin\\frac{\\pi}{${u}}`), term(d))}`, 3, `As $x \\to ${a}$ the angle $\\frac{\\pi}{${u}}$ grows without bound, so the sine keeps sweeping from $-1$ to $1$, faster and faster.`],
          [`\\frac{${plus(term(c, `${U}^2`), term(d, U))}}{${u}}`, 0, `For $x \\ne ${a}$ the factor $${u}$ cancels, leaving $${plus(term(c, U), term(d))}$, which heads to $${d}$. The hole at $${a}$ does not matter.`],
          [`${plus(term(c, `${U}`))}\\sin\\frac{\\pi}{${u}}`, 0, `The sine stays between $-1$ and $1$ while the factor $${plus(term(c, U))}$ shrinks to 0, so the swings are crushed: the limit is 0.`],
        ][kind];
        return pickQ(r, `What does $f(x) = ${f}$ do as $x \\to ${a}$?`, O[right], O, [why, 'The three ways to fail are a jump, a blow-up, and an oscillation that never dies down. A hole alone is not a failure.']);
      }],
      [1500, 100, (r) => {
        const A = nonzero(r, -8, 8), B = int(r, -9, 9), F = pick(r, ['sin', 'cos']), [s, t] = sample(r, SEQ, 2), v = (q) => A * Math[F](q[1] * PI) + B, [u, w] = [v(s), v(t)].map((x) => Math.round(x * 2) / 2);
        if (Math.abs(v(s) - u) > 1e-9 || Math.abs(v(t) - w) > 1e-9 || u === w) return null;
        const f = plus(term(A, `\\${F}\\frac{\\pi}{x}`), term(B));
        return { kind: 'nums', ask: `Let $f(x) = ${f}$. One table lists $f$ at $x = ${s[0]}$ for $n = 1, 2, 3, \\ldots$ and a second lists it at $x = ${t[0]}$. Both lists of inputs shrink towards 0. What is the entry in every row of each table?`, fields: [{ label: 'First table', answer: u }, { label: 'Second table', answer: w }],
          steps: [`In the first table $\\frac{\\pi}{x} = ${s[2]}$, so $\\${F}\\frac{\\pi}{x}$ is the same in every row and $f = ${u}$.`, `In the second $\\frac{\\pi}{x} = ${t[2]}$, and $f = ${w}$ in every row.`, `Each table alone suggests a limit, $${u}$ or $${w}$. Both are correct and they disagree, so $f$ approaches no single value: $\\lim_{x \\to 0^+} f(x)$ does not exist.`, 'A table samples finitely many inputs, and the misbehaviour hides between them. Tables suggest; they cannot prove.'] };
      }],
      [1550, 100, (r) => {
        const T = sample(r, STEP, 3), k = T.map(() => nonzero(r, -6, 6)), g = plus(...T.map((t, i) => term(k[i], t[0]))), [L, R, V] = [1, 2, 3].map((j) => T.reduce((s, t, i) => s + k[i] * t[j], 0));
        return { kind: 'nums', ask: `$H$ is the step function: $H(t) = 0$ for $t < 0$ and $H(t) = 1$ for $t \\ge 0$. Let $g(x) = ${g}$. Find both one-sided limits of $g$ at 0, and $g(0)$.`, fields: [{ label: 'From the left', answer: L }, { label: 'From the right', answer: R }, { label: '$g(0)$', answer: V }],
          steps: [...T.map((t) => `${t[4][0].toUpperCase()}${t[4].slice(1)}.`), `So $g$ is $${L}$ just left of 0 and $${R}$ just right of 0, while $g(0) = ${plus(...k.map((x) => `${x}`)).replace(/\+-/g, '-')} = ${V}$.`, L === R ? `The sides agree, so $\\lim_{x \\to 0} g(x) = ${L}$ exists${V === L ? '' : `, even though $g(0) = ${V}$ is different`}.` : 'The sides disagree, so the two-sided limit does not exist.'] };
      }],
      [1750, 120, (r) => {
        const F = pick(r, ['sin', 'cos']), [c, ct] = pick(r, LEVEL), M = int(r, 1, 3), N = M + int(r, 4, 90), base = F === 'sin' ? [Math.asin(c), PI - Math.asin(c)] : [Math.acos(c), -Math.acos(c)], seen = [];
        for (let k = -1; k <= N; k++) for (const b of base) { const th = b + 2 * k * PI; if (th >= M * PI - 1e-9 && th <= N * PI + 1e-9 && !seen.some((x) => Math.abs(x - th) < 1e-9)) seen.push(th); }
        const per = Math.abs(c) === 1 ? 'once in every full turn' : c === 0 ? 'once in every half turn' : 'twice in every full turn';
        return { kind: 'num', ask: `How many solutions does $\\${F}\\frac{\\pi}{x} = ${ct}$ have with $\\frac{1}{${N}} \\le x \\le ${M === 1 ? '1' : `\\frac{1}{${M}}`}$?`, answer: seen.length,
          steps: [`Put $\\theta = \\frac{\\pi}{x}$. As $x$ falls from $${M === 1 ? '1' : `\\frac{1}{${M}}`}$ to $\\frac{1}{${N}}$, $\\theta$ climbs from $${M === 1 ? '' : M}\\pi$ to $${N}\\pi$: that is $${N - M}$ half turns.`, `$\\${F}\\theta = ${ct}$ happens ${per}. Count the hits from $${M === 1 ? '' : M}\\pi$ to $${N}\\pi$, taking care at the two ends: there are $${seen.length}$.`, 'Halving the left end of the interval roughly doubles the count. The wave crosses every level more and more often as $x \\to 0^+$, which is why it settles on nothing.'] };
      }],
      [1900, 120, (r) => {
        const kind = int(r, 0, 2), q0 = int(r, -6, 6), same = r() < 0.5, p0 = same ? q0 : q0 + nonzero(r, -5, 5), r0 = r() < 0.5 ? q0 : q0 + nonzero(r, -5, 5), P = lin(p0, nonzero(r, -5, 5)), Q = lin(q0, nonzero(r, -5, 5)), R = lin(r0, nonzero(r, -5, 5)); if (P === Q) return null;
        const when = `\\text{if } x = ${kind === 1 ? '\\pm' : ''}\\frac{1}{n} \\text{ for a positive whole number } n`;
        const f = kind === 2 ? cases([P, when], [R, '\\text{if } x < 0'], [Q, '\\text{otherwise}']) : cases([P, when], [Q, '\\text{otherwise}']);
        const O = ['Both one-sided limits exist, and they are equal', 'Both one-sided limits exist, but they differ', 'Only the limit from the left exists', 'Neither one-sided limit exists'], left = kind === 1 ? same : true, lv = kind === 2 ? r0 : q0, right = !same ? (kind === 1 ? 3 : 2) : lv === q0 ? 0 : 1;
        return pickQ(r, `Let $f(x) = ${f}$. What happens at $x = 0$?`, O[right], O, [
          `The points $\\frac{1}{n}$ crowd towards 0${kind === 1 ? ' from both sides' : ' from the right'}: every interval $(0, \\delta)$ holds infinitely many of them, and infinitely many other points too.`,
          `On the points $\\frac{1}{n}$ the outputs $${P}$ head to $${p0}$. On the other points just right of 0 the outputs $${Q}$ head to $${q0}$.`,
          same ? `Those agree, so every output just right of 0 is close to $${q0}$: the limit from the right is $${q0}$.` : 'Those differ, so the outputs just right of 0 keep visiting both values: no limit from the right.',
          kind === 1 ? `The left side behaves in the same way, so ${same ? `its limit is $${q0}$ too` : 'it has no limit either'}.` : `Left of 0 there are no special points: $f(x) = ${kind === 2 ? R : Q}$ there, and the limit from the left is $${lv}$${left && same && lv !== q0 ? ', a different number' : ''}.`,
        ], { data: { kind, p0, q0, r0 } });
      }],
    ] },
  ],
};
