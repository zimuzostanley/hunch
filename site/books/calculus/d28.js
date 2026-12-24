// Chapter 28, deeper: where lists head, what the definition really says, and which starting points a recursion keeps.
import { clean, int, nonzero, pick, plus, ratio, round, sample, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const N = (x) => round(x, 6), K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), osc = '(-1)^n', DEF = '|a_n - L| < \\varepsilon';

export default {
  28: [
    { id: 'where-it-heads', name: 'Where a list is heading', lesson: 28, rungs: [
      [1200, 45, (r) => {
        const c = nonzero(r, -12, 12), k = int(r, 1, 30), p = int(r, 1, 3), d = nonzero(r, -15, 15), t = int(r, 0, 4), n = p === 1 ? 'n' : `n^${p}`;
        const [f, w, why] = [
          [`${K(c)}${osc}\\frac{n}{n+${k}}`, 'b', `$\\frac{n}{n+${k}}$ tends to 1, so far out the terms are close to ${c} and $${-c}$ in turn.`],
          [plus(term(d), `\\frac{${c * k}${osc}}{${n}}`), d, `The sign keeps changing, but the size $\\frac{${Math.abs(c * k)}}{${n}}$ tends to 0, so the term is squeezed onto ${d}.`],
          [`${plus(term(d), `${K(c)}\\cos(2\\pi n)`)}`, d + c, `$n$ is a whole number, so $\\cos(2\\pi n) = 1$ every time. Each term is ${d + c}.`],
          [`${plus(term(d), `${K(c)}${osc}${p === 1 ? '\\sqrt n' : n}`)}`, 'u', 'The size grows without limit while the sign keeps changing, so the terms fly apart in both directions.'],
          [plus(term(d), `${K(c)}\\cos(\\pi n)`), 'b', `$\\cos(\\pi n)$ is $-1$ and 1 in turn, so the terms are $${d - c}$ and $${d + c}$ in turn.`]][t], B = 'The terms stay bounded, but there is no limit', U = 'The terms are not bounded', T = (x) => `The terms tend to $${x}$`;
        const right = w === 'b' ? B : w === 'u' ? U : T(w), others = w === 'b' || w === 'u' ? [w === 'b' ? U : B, T(t === 0 ? 0 : d), T(t === 0 ? c : d + c)] : [B, U, T(w === d ? d + c : d)];
        return pickQ(r, `What happens to $a_n = ${f}$ as $n$ grows? ($n = 1, 2, 3, \\dots$)`, right, others, [why, w === 'b' ? 'A band narrower than the gap between two such values can never hold all the later terms.' : w === 'u' ? 'A list with a limit is always bounded, so there is none here.' : 'Every band round that number, however thin, holds all the terms from some point on.']);
      }],
      [1400, 60, (r) => {
        const [a, b] = sample(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 2).sort((x, y) => x - y), c = int(r, 2, 30), m = int(r, 1, 4), t = int(r, 0, 2);
        if (t === 0) return { kind: 'num', ask: `Find $\\lim_{n \\to \\infty} \\sqrt[n]{${c} \\times ${a}^{${m === 1 ? 'n' : `${m}n`}} + ${b}^{${m === 1 ? 'n' : `${m}n`}}}$.`, answer: b ** m, steps: [`For large $n$ the term with ${b ** m} to the power $n$ is far the bigger one.`, `So the sum lies between $${b ** m}^n$ and $2 \\times ${b ** m}^n$ from some $n$ on.`, `Take $n$th roots: the limit is caught between ${b ** m} and $${b ** m}\\sqrt[n]{2}$, which tends to ${b ** m}.`, 'An $n$th root keeps only the base of the fastest growing term. Constant factors die.'] };
        if (t === 1) { const s = int(r, 1, 3), u = int(r, 1, 9); return ratio(`Find $\\lim_{n \\to \\infty} \\frac{${u} \\times ${b}^n + ${c} \\times ${a}^n}{${b}^{n+${s}} - n^{${c}}}$.`, u, b ** s, [`Divide top and bottom by $${b}^n$, the fastest growing thing there.`, `$\\left(\\frac{${a}}{${b}}\\right)^n \\to 0$, and $\\frac{n^{${c}}}{${b}^n} \\to 0$, because an exponential beats every power.`, `What is left is $\\frac{${u}}{${b}^${s}}$.`]); }
        const q = int(r, 2, 6); return { kind: 'num', ask: `Find $\\lim_{n \\to \\infty} \\sqrt[n]{${c}\\,n^{${q}} \\times ${a ** (m > 2 ? 2 : m)}^n}$.`, answer: a ** (m > 2 ? 2 : m), steps: [`Split the root: $\\sqrt[n]{${c}} \\times (\\sqrt[n]{n})^{${q}} \\times ${a ** (m > 2 ? 2 : m)}$.`, `$\\sqrt[n]{${c}} \\to 1$ and $\\sqrt[n]{n} \\to 1$, because $\\frac{\\ln n}{n} \\to 0$.`, 'So only the base of the exponential survives.'] };
      }],
    [1550, 75, (r) => {
        const L = shuffle(r, [[0, `${int(r, 100, 999)}\\ln n`], [1, `(\\ln n)^{${int(r, 2, 40)}}`], [2, `n^{0.0${int(r, 1, 9)}}`], [2.5, `\\sqrt n\\,\\ln n`], [3, `n^{${int(r, 2, 60)}}`], [4, `1.0${int(r, 1, 9)}^n`], [5, `${int(r, 3, 60)}^n`], [6, 'n!'], [7, 'n^n']]).slice(0, 5).sort((x, y) => x[0] - y[0]);
        return orderQ('Far enough out, each of these is far bigger than the one before it: the ratio tends to infinity.', L.map((x) => `$${x[1]}$`), ['Logarithms, even to a high power, lose to every positive power of $n$, however small.', 'Every power of $n$ loses to every exponential with base above 1, however close to 1 the base is.', 'Every such exponential loses to $n!$, because the factors of $n!$ go on growing. And $n!$ loses to $n^n$.', 'Size at small $n$ says nothing. Only the kind of growth counts.'], { ask: 'Put these in order, from slowest growing to fastest growing.' });
      }],
      [1700, 80, (r) => {
        const x = int(r, 2, 30), m = pick(r, [2, 3, 4, 5, 10]), s = int(r, 0, 5), A = int(r, 1, 9), v = m * x - s; if (x <= s + 2) return null; // so that it does grow at first
        return { kind: 'num', ask: `$a_n = \\frac{${A} \\times ${x}^n}{(n+${s})!}$ grows at first. From which $n$ on is every step at least a ${{ 2: 'halving', 3: 'division by 3', 4: 'division by 4', 5: 'division by 5', 10: 'division by 10' }[m]}? Find the smallest $n$ with $a_{k+1} \\le \\frac{a_k}{${m}}$ for all $k \\ge n$.`.replace('(n+0)!', 'n!').replace('a halving', 'halving'), answer: v - 1, steps: [
          `Compare neighbours: $\\frac{a_{n+1}}{a_n} = \\frac{${x}}{n+${s + 1}}$. The constant ${A} plays no part.`, `This falls as $n$ grows, so once it is small enough it stays small enough.`, `$\\frac{${x}}{n+${s + 1}} \\le \\frac{1}{${m}}$ means $n + ${s + 1} \\ge ${m * x}$, so $n \\ge ${v - 1}$.`, 'From there on the terms lie below a geometric sequence that tends to 0. That is why a factorial beats every exponential.'] };
      }],
    ] },
    { id: 'limit-game', name: 'The game behind a limit', lesson: 28.1, rungs: [
      [1450, 65, (r) => {
        const c = int(r, -9, 9), d = int(r, 1, 9), k = int(r, 1, 6), up = r() < 0.5, M = up ? c + int(r, 1, 9) : c - int(r, 1, 9), s = up ? '-' : '+', a = `${c} ${s} \\frac{${d}}{n+${k}}`, [w, b] = up ? ['increasing', 'above'] : ['decreasing', 'below'], g = up ? 'less' : 'greater';
        return flawQ(r, { claim: `Find the limit of $a_n = ${a}$ from the Monotone Convergence Theorem.`, lines: [`$\\frac{${d}}{n+${k}}$ falls as $n$ grows, so the sequence is ${w}.`, `Every term is ${g} than ${M}, so the sequence is bounded ${b}.`, 'By the Monotone Convergence Theorem it has a limit.', `The limit is the ${up ? 'least upper' : 'greatest lower'} bound of the terms, which is ${c}.`], decoys: ['A sequence must be bounded on both sides before the theorem applies', 'The theorem needs a formula for the limit first', 'The terms never reach the bound, so there is no limit', 'Bounded sequences need not be monotone'], sound: 0.2, faults: [
          { at: 0, line: `$\\frac{${d}}{n+${k}}$ falls as $n$ grows, so the sequence is ${up ? 'decreasing' : 'increasing'}.`, why: up ? 'Taking away less and less makes the terms grow' : 'Adding less and less makes the terms fall', fix: `The sequence is ${w}.` },
          { at: 3, line: `The terms are bounded ${b} by ${M}, so the limit is ${M}.`, then: [], why: 'A bound is not the limit unless it is the tightest one', fix: `${M} is a bound, but ${c} is a tighter one, and nothing tighter works. The limit is ${c}.` },
          { at: 1, line: `Every term is ${up ? 'greater' : 'less'} than $${up ? c - d : c + d}$, so the sequence is bounded.`, then: ['It is monotone and bounded, so by the Monotone Convergence Theorem it has a limit.', `The limit is ${c}.`], why: `A bound on one side only does not make a sequence bounded`, fix: `The bound that matters is on the side it moves towards: every term is ${g} than ${M}.` }] });
      }],
      [1600, 80, (r) => {
        const L = int(r, -9, 9), t = int(r, 0, 3), c = int(r, 1, 9), m = int(r, 5, 99), k = int(r, 1, 9);
        const [f, ok, why] = [
          [`${plus(term(L), `\\frac{${c}${osc}}{n+${k}}`)}`, 2, `The terms tend to ${L} but are never equal to it. Each $\\varepsilon$ needs its own $N$, and no one $N$ does for all.`],
          [`${plus(term(L), `${K(c)}\\left(1 + ${osc}\\right)`)}`, 1, `Every odd term is exactly ${L}, so some later term is always close. But every even term is ${L + 2 * c}, so (1) fails.`],
          [`${plus(term(L), `\\max(0, ${m} - ${K(k)}n)`)}`, 3, `From $n = ${Math.ceil(m / k)}$ on, every term is exactly ${L}. So that $N$ answers every $\\varepsilon$ at once.`],
          [`${plus(term(L), `${c}`, `\\frac{${k}}{n}`)}`, 0, `The terms tend to ${L + c}. For $\\varepsilon = ${c}$ no term at all is within $\\varepsilon$ of ${L}.`]][t], O = ['None of them', 'Only (3)', 'Only (1) and (3)', 'All three'];
        return pickQ(r, `$a_n = ${f}$ and $L = ${L}$. (1) For every $\\varepsilon > 0$ there is an $N$ with $${DEF}$ for all $n \\ge N$. (2) There is an $N$ that does this for every $\\varepsilon > 0$. (3) For every $\\varepsilon > 0$ and every $N$, some $n \\ge N$ has $${DEF}$. Which are true?`, O[ok], O.filter((_, i) => i !== ok), [
          '(1) is the definition of the limit. (2) fixes $N$ before $\\varepsilon$, so past it the terms would have to equal $L$.', '(3) asks only that the terms come back near $L$ again and again, not that they stay.', why]);
      }],
      [1700, 85, (r) => {
        const [p, q] = [int(r, 2, 30), int(r, 2, 30)], [s, t] = [int(r, 1, 6), int(r, 1, 6)], best = r() < 0.5, e = pick(r, [0.1, 0.2, 0.5]), A = s * p, B = t * q; if (A === B) return null; const v = Math.round((best ? A + B : 2 * Math.max(A, B)) / e);
        return { kind: 'num', ask: `For all $n$, $|a_n - A| \\le \\frac{${p}}{n}$ and $|b_n - B| \\le \\frac{${q}}{n}$. ${best ? 'What is the smallest $N$ for which these facts promise' : 'Give each part half of the error allowed. Which smallest $N$ then promises'} that $${K(s)}a_n ${t === 1 ? '- ' : `- ${t}`}b_n$ is within ${e} of $${K(s)}A ${t === 1 ? '- ' : `- ${t}`}B$ for all $n \\ge N$?`, answer: v, steps: [
          `By the triangle inequality the error is at most $\\frac{${A}}{n} + \\frac{${B}}{n}$. The minus sign does not help: the two errors may point opposite ways and add up.`, best ? `So it is enough that $\\frac{${A + B}}{n} \\le ${e}$, and if both errors are as large as allowed it is also needed.` : `Half each: $\\frac{${A}}{n} \\le ${N(e / 2)}$ needs $n \\ge ${N((2 * A) / e)}$, and $\\frac{${B}}{n} \\le ${N(e / 2)}$ needs $n \\ge ${N((2 * B) / e)}$.`, best ? `$N = \\frac{${A + B}}{${e}} = ${v}$.` : `Both must hold at once, so take the larger: $N = ${v}$.`, best ? 'Splitting the allowance in halves would also work, but it asks for a larger $N$ than needed.' : 'The halves are a convenience. A proof needs some $N$, not the smallest one.'] };
      }],
      [1850, 120, (r) => {
        const m = int(r, 1, 30), q = int(r, 1, 30), L = m + q, p = L * m; // x^2 = p + q x has roots L and -m, where q = L - m
        const a1 = int(r, 0, L - 1);
        return orderQ(`$a_1 = ${a1}$ and $a_{n+1} = \\sqrt{${p} + ${K(q)}a_n}$. Then $a_n$ tends to ${L}.`, [`$a_1 < ${L}$, and if $0 \\le a_n < ${L}$ then $a_{n+1} < \\sqrt{${p} + ${K(q)}${q === 1 ? '' : ' \\times '}${L}} = ${L}$. So all terms lie below ${L}.`, `Hence $(a_n - ${L})(a_n + ${m}) < 0$ for every $n$.`, `Multiplied out, this says $a_n^2 < ${p} + ${K(q)}a_n = a_{n+1}^2$. So the sequence increases.`, 'Being increasing and bounded above, it has a limit $x$.', `Let $n \\to \\infty$ in the rule: $x^2 = ${p} + ${K(q)}x$, so $x = ${L}$ or $x = ${-m}$.`, `No term is negative, so $x = ${L}$.`], ['The last lines find where the limit must be. They are worth nothing until the limit is known to exist.', 'So the bound comes first, then growth, which uses the bound. Then existence, and the value last.']);
      }],
    ] },
    { id: 'fate-of-iterations', name: 'The fate of a recursion', lesson: 28, rungs: [
      [1350, 55, (r) => {
        const L = int(r, -9, 9), t = int(r, 0, 5), m = [pick(r, [0.2, 0.4, 0.5, 0.6, 0.8]), pick(r, [-0.2, -0.4, -0.5, -0.6, -0.8]), pick(r, [2, 3, 4, 5]), -1, pick(r, [2, 3, 4, 5]), pick(r, [-2, -3, -4])][t], c = N(L - m * L), a = t === 4 ? L : L + nonzero(r, -8, 8), O = [`They close in on ${L} from one side`, `They close in on ${L}, now above it and now below it`, `They move away from ${L} for ever`, `They take two values in turn for ever`, `They all equal ${L}`], w = [0, 1, 2, 3, 4, 2][t];
        return pickQ(r, `$a_1 = ${a}$ and $a_{n+1} = ${plus(`${K(m)}a_n`, term(c))}$. What do the terms do?`, O[w], sample(r, O.filter((_, i) => i !== w), 3), [`The fixed point solves $x = ${plus(`${K(m)}x`, term(c))}$: it is $x = ${L}$.`, `Take ${L} from both sides of the rule: the distance from ${L} is multiplied by ${m} at each step.`, t === 4 ? `The start is already ${L}, so the distance is 0 and stays 0, although any other start would be thrown away.` : `The first distance is $${a - L}$. ${[`Each step makes it smaller and keeps its sign.`, 'Each step makes it smaller and turns its sign round.', 'Each step makes it larger.', 'Each step only turns its sign round.', '', 'Each step makes it larger and turns its sign round.'][t]}`]);
      }],
      [1500, 70, (r) => {
        const L = int(r, -40, 40), [a, b] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [-2, 3], [1, 5], [-1, 4], [-3, 4], [2, 5]]), k = nonzero(r, -6, 6), d = k * b * b, x = [L + d, L + k * a * b, L + k * a * a];
        return { kind: 'num', ask: `A sequence follows a rule $a_{n+1} = p\\,a_n + q$, but $p$ and $q$ are not told. Three terms in a row are ${x[0]}, ${x[1]}, ${x[2]}. What is the limit?`, answer: L, steps: [`The steps are $${x[1] - x[0]}$ and $${x[2] - x[1]}$. Under such a rule each step is $p$ times the one before.`, `So $p = \\frac{${x[2] - x[1]}}{${x[1] - x[0]}} = ${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}$, and the steps form a geometric series that adds up.`, `All the steps still to come from ${x[0]} add up to $\\frac{${x[1] - x[0]}}{1 - p} = ${-d}$.`, `$${x[0]} ${-d < 0 ? '-' : '+'} ${Math.abs(d)} = ${L}$. This trick speeds up any slowly closing iteration.`] };
      }],
      [1700, 80, (r) => {
        const S = pick(r, [2, 3, 5, 6, 7, 10, 11, 13, 15, 17, 19]), e = pick(r, [20, 25, 50, 60, 100, 200, 300, 400, 700, 900, -20, -50, -60, -75, -80, -90, 10, 40, -10, 1, 2, 5]), t = r() < 0.5, d = e / 100, v = (100 * d * d) / (2 * (1 + d)), nm = pick(r, ['side of a square field', 'speed of a falling stone', 'length of a pendulum', 'diagonal of a tile', 'distance to a ship', 'radius of a dish']); if (v < 0.012) return null;
        return { kind: 'num', ask: `$\\sqrt{${S}}$${t ? `, the ${nm},` : ''} is found with $a_{n+1} = \\frac12\\left(a_n + \\frac{${S}}{a_n}\\right)$. One term is ${Math.abs(e)}% too ${e > 0 ? 'big' : 'small'}. By how many per cent is the next term too big? Give 3 decimals if it does not end sooner.`, answer: round(v, 5), near: Math.max(0.0006, v * 0.0006), steps: [`Write $a_n = (1 + d)\\sqrt{${S}}$ with $d = ${d}$. The number ${S} will drop out.`, `Then $\\frac{${S}}{a_n} = \\frac{\\sqrt{${S}}}{1 + d}$, so $\\frac{a_{n+1}}{\\sqrt{${S}}} = \\frac12\\left(1 + d + \\frac{1}{1+d}\\right) = 1 + \\frac{d^2}{2(1+d)}$.`, `$\\frac{${d}^2}{2 \\times ${N(1 + d)}} = ${round(v / 100, 7)}$, which is ${round(v, 4)}%.`.replace(`${d}^2`, d < 0 ? `(${d})^2` : `${d}^2`), 'Always too big, whichever side it started. Once $d$ is small it is squared at each step, so the right digits double.'] };
      }],
      [1950, 120, (r) => {
        const p = int(r, 0, 50), q = p + int(r, 1, 45), s = p + q; if (s === 1) return null;
        return { kind: 'num', ask: `$a_{n+1} = \\frac{a_n^2 ${p ? `+ ${p * q}` : ''}}{${s}}$. For how many whole numbers $a_1$, positive, negative or 0, does the sequence have a finite limit?`.replace(' }{', '}{'), answer: 2 * q + 1, steps: [
          `Fixed points: $x^2 - ${s}x ${p ? `+ ${p * q} ` : ''}= 0$, so $x = ${p}$ or $x = ${q}$.`, `The slope of the rule is $\\frac{2x}{${s}}$: below 1 at ${p}, which draws terms in, and above 1 at ${q}, which pushes them off.`, `From $0 \\le a_1 < ${q}$ the terms move steadily towards ${p}. From ${q} they stay. Above ${q} they grow without limit.`, `Squaring forgets the sign, so $-a$ and $a$ have the same future. The good starts are $${-q}$ to ${q}, ends included.`, `That is ${2 * q + 1} whole numbers.`] };
      }],
    ] },
  ],
};
void clean;
