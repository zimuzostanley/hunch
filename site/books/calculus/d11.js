// Chapter 11, deeper: the usual slips, derivatives hidden in limits, and why each rule holds.
import { bare, clean, fr, int, nonzero, off, par, pick, plus, poly, round, several, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ, xm } from './dk.js';

const pw = (s, n) => (n === 0 ? '' : n === 1 ? s : `${s}^{${n}}`), K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), U = (a) => (a ? `(${xm(a)})` : 'x');
const LEGAL = ['Yes: $\\Delta u \\ne 0$ for all small $h \\ne 0$, and $g$ has a derivative there', 'No: $\\Delta u = 0$ for some $h \\ne 0$ as near 0 as you like, but not for all. The rule still holds', 'No: $\\Delta u = 0$ for every small $h$. The rule still holds', 'No, and the chain rule does not apply either: $g$ has no derivative there'];

export default {
  11: [
    { id: 'slips-with-rules', name: 'Rules used rightly and wrongly', lesson: 11, rungs: [
      [1100, 40, (r) => {
        const kind = pick(r, [0, 1, 1, 2, 3, 3]), n = int(r, 2, 8), k = kind ? nonzero(r, -9, 9) : int(r, 1, 30), a = nonzero(r, -6, 6), b = nonzero(r, -9, 9), c = int(r, 2, 7), L = `(${poly([a, b])})`, y = (s) => `$${s}$`;
        const [f, right, wrong, why] = [
          () => [`\\frac{${Math.abs(k)}}{${pw('x', n)}}`, `-\\frac{${Math.abs(k) * n}}{x^{${n + 1}}}`, [`-\\frac{${Math.abs(k) * n}}{${pw('x', n - 1)}}`, `\\frac{${Math.abs(k)}}{${pw(`${n}x`, n - 1).replace(`${n}x^`, `${n}x^`)}}`, `\\frac{${Math.abs(k) * n}}{x^{${n + 1}}}`, `-\\frac{${Math.abs(k)}}{x^{${2 * n}}}`], [`Write it as $${Math.abs(k)}x^{-${n}}$. The power comes down, and one less than $-${n}$ is $-${n + 1}$.`, `So the derivative is $${-Math.abs(k) * n}x^{-${n + 1}}$. The minus sign fits: for $x > 0$ the graph falls.`]],
          () => [`${K(k)}${L}^{${n + 1}}`, `${k * (n + 1) * a}${pw(L, n)}`, [`${k * (n + 1)}${pw(L, n)}`, `${k * (n + 1) * a}${L}^{${n + 1}}`, `${K(k * a)}${pw(L, n)}`, `${k * (n + 1) * (a + b) || k}${pw(L, n)}`], [`Outside: a power, whose derivative is $${n + 1}$ times the ${n === 1 ? 'bracket' : `bracket to the $${n}$`}. Inside: slope $${a}$.`, `The chain rule multiplies them: $${k} \\cdot ${n + 1} \\cdot ${par(a)} = ${k * (n + 1) * a}$ in front.`]],
          () => [plus(term(k, `x^{${n}}`), `\\pi^{${c}}`), `${k * n}${pw('x', n - 1)}`, [`${k * n}${pw('x', n - 1)} + ${c}${pw('\\pi', c - 1)}`, `${k * n}${pw('x', n - 1)} + \\pi^{${c}}`, `${k * n}x^{${n}}`, `${K(k)}${pw('x', n - 1)}`], [`$\\pi^{${c}}$ is a number. Nothing in it changes with $x$, so its derivative is 0.`, `The power rule gives $${k * n}${pw('x', n - 1)}$ for the other term.`]],
          () => [`${pw('x', n)}${L}`, `${pw('x', n - 1)}(${poly([(n + 1) * a, n * b])})`, [`${K(n * a)}${pw('x', n - 1)}`, `${pw('x', n - 1)}(${poly([(n - 1) * a || 2 * a, n * b])})`, `${pw('x', n - 1)}(${poly([(n + 1) * a, b])})`, `${pw('x', n - 1)}(${poly([n * a, n * b])})`], [`Product rule: $${n}${pw('x', n - 1)}${L} + x^{${n}} \\cdot ${par(a)}$.`, `Take out $${pw('x', n - 1)}$: the bracket is $${poly([(n + 1) * a, n * b])}$. Multiplying the two derivatives would have given $${n * a}${pw('x', n - 1)}$, which even has the wrong degree.`]],
        ][kind]();
        return pickQ(r, `Which is the derivative of $${f}$?`, y(right), wrong.map(y), why);
      }],
      [1300, 55, (r) => {
        const [W, H] = [int(r, 3, 20), int(r, 3, 20)], [p, q] = [nonzero(r, -4, 6), nonzero(r, -4, 6)], A = H * p + W * q, w = (v) => (v > 0 ? `grows by ${v}` : `shrinks by ${-v}`);
        return { kind: 'nums', ask: `A rectangle is ${W} cm wide and ${H} cm high. Each second its width ${w(p)} cm and its height ${w(q)} cm. After a short time $h$ seconds its area has changed by exactly $Ah + Bh^2$ square centimetres. Find $A$ and $B$.`, fields: [{ label: '$A$', answer: A }, { label: '$B$', answer: p * q }], steps: [
          `The new area is $(${W} ${p < 0 ? '-' : '+'} ${K(Math.abs(p))}h)(${H} ${q < 0 ? '-' : '+'} ${K(Math.abs(q))}h)$.`, `The strip at the side is $${H} \\times ${par(p)}h$ and the strip on top is $${W} \\times ${par(q)}h$. Together: $A = ${H * p} ${W * q < 0 ? '-' : '+'} ${Math.abs(W * q)} = ${A}$.`, `The corner is $${par(p)}h \\times ${par(q)}h$, so $B = ${p * q}$.`, `Divide by $h$ and let $h \\to 0$: only $A$ is left. That is the product rule, $A = f'g + fg'$, and the corner is why there is no third term.`] };
      }],
      [1500, 90, (r) => {
        const a = pick(r, [2, 3, 4, 5, -2, -3]), b = nonzero(r, -9, 9), m = int(r, 2, 5), n = int(r, 2, 6), L = `(${poly([a, b])})`, decoys = ['The rules cannot be used until the bracket is multiplied out', 'The order of the two terms matters in a sum', 'A power cannot be differentiated when its base is a bracket', 'Factoring is not allowed after differentiating', 'The constant term should be kept', 'A sum has no single derivative', 'The slope has to be found from the limit before any rule may be used on it'];
        if (r() < 0.55) {
          const f = (s) => `Put $f = x^{${m}}$ and $g = ${pw(L, n)}$. Then $y' = ${s}$.`, F = `Here $f' = ${m}${pw('x', m - 1)}$.`, G = (s) => `And $g' = ${s}$.`, T = (s) => `So $y' = ${s}$.`, Z = (s) => `Factoring gives $y' = ${pw('x', m - 1)}${pw(L, n - 1)}(${s})$.`;
          return flawQ(r, { claim: `The derivative of $y = x^{${m}}${pw(L, n)}$`, lines: [f("f'g + fg'"), F, G(`${n * a}${pw(L, n - 1)}`), T(`${m}${pw('x', m - 1)}${pw(L, n)} ${a < 0 ? '-' : '+'} ${Math.abs(n * a)}x^{${m}}${pw(L, n - 1)}`), Z(poly([(m + n) * a, m * b]))], sound: 0.2, decoys, faults: [
            { at: 0, line: f("f'g'"), then: [F, G(`${n * a}${pw(L, n - 1)}`), T(`${m * n * a}${pw('x', m - 1)}${pw(L, n - 1)}`)], why: 'The derivative of a product is not the product of the derivatives', fix: `It is $f'g + fg'$: each factor changes while the other stands still, and the gains add.` },
            { at: 2, line: G(`${n}${pw(L, n - 1)}`), then: [T(`${m}${pw('x', m - 1)}${pw(L, n)} + ${n}x^{${m}}${pw(L, n - 1)}`), Z(poly([m * a + n, m * b]))], why: 'The slope of the inside has been left out', fix: `The bracket changes $${a}$ times as fast as $x$, so $g' = ${n * a}${pw(L, n - 1)}$.` },
            { at: 4, line: Z(poly([m * a, m * b + n * a])), why: `Taking out $${pw('x', m - 1)}$ from $x^{${m}}$ leaves an $x$ behind`, fix: `The bracket is $${m}${L} ${a < 0 ? '-' : '+'} ${Math.abs(n * a)}x = ${poly([(m + n) * a, m * b])}$.` },
          ] });
        }
        const c = nonzero(r, -9, 9), D = `(${poly([1, c])})`, f = (s) => `Put $f = ${pw(L, n)}$ and $g = ${poly([1, c])}$. Then $y' = ${s}$.`, F = (s) => `Here $f' = ${s}$ and $g' = 1$.`, T = (s) => `So $y' = ${s}$.`, P = `${n * a}${pw(L, n - 1)}`, right = `\\frac{${P}${D} - ${pw(L, n)}}{${D}^2}`, Z = (s) => `Factoring gives $y' = \\frac{${pw(L, n - 1)}(${s})}{${D}^2}$.`;
        return flawQ(r, { claim: `The derivative of $y = \\frac{${pw(L, n)}}{${poly([1, c])}}$`, lines: [f("\\frac{f'g - fg'}{g^2}"), F(P), T(right), Z(poly([(n - 1) * a, n * a * c - b]))], sound: 0.2, decoys, faults: [
          { at: 0, line: f("\\frac{fg' - f'g}{g^2}"), then: [F(P), T(`\\frac{${pw(L, n)} - ${a < 0 ? `(${n * a})` : n * a}${pw(L, n - 1)}${D}}{${D}^2}`), Z(poly([-(n - 1) * a, b - n * a * c]))], why: 'The two terms on top are in the wrong order', fix: "Raising the top raises the fraction, so $f'g$ carries the plus sign." },
          { at: 0, line: f("\\frac{f'}{g'}"), then: [F(P), T(P)], why: 'The derivative of a fraction is not the fraction of the derivatives', fix: "It is $\\frac{f'g - fg'}{g^2}$. Test the short version on $\\frac{x^2}{x}$: it gives $2x$, but the derivative is 1." },
          { at: 1, line: F(`${n}${pw(L, n - 1)}`), then: [T(`\\frac{${n}${pw(L, n - 1)}${D} - ${pw(L, n)}}{${D}^2}`), Z(poly([n - a, n * c - b]))], why: 'The slope of the inside has been left out', fix: `$f' = ${P}$.` },
          { at: 3, line: Z(poly([(n - 1) * a, n * a * c + b])), why: 'The minus sign has to reach every term of the bracket it stands before', fix: `$${n * a}${D} - ${L} = ${poly([(n - 1) * a, n * a * c - b])}$.` },
        ] });
      }],
    ] },
    { id: 'hidden-derivatives', name: 'Derivatives in disguise', lesson: '11.1', rungs: [
      [1400, 50, (r) => {
        const kind = pick(r, [0, 0, 0, 1, 2, 2, 2, 2]), n = int(r, 3, 6), a = kind ? nonzero(r, -5, 5) : nonzero(r, -3, 3), s = int(r, 1, 10), k = nonzero(r, -9, 9), c = int(r, 2, 20), N = int(r, 4, 30);
        const [lim, ans, f, at, steps] = [
          () => [`h \\to 0} \\frac{${c}(${a} + h)^{${n}} ${c * a ** n < 0 ? '+' : '-'} ${Math.abs(c * a ** n)}}{h}`, c * n * a ** (n - 1), `${c}x^{${n}}`, a, `${c * n}x^{${n - 1}}`], () => [`x \\to ${s * s}} \\frac{${c}\\sqrt x - ${c * s}}{x - ${s * s}}`, c / (2 * s), `${c}\\sqrt x`, s * s, `\\frac{${c}}{2\\sqrt x}`],
          () => [`h \\to 0} \\frac{${c}(1 ${k < 0 ? '-' : '+'} ${K(Math.abs(k))}h)^{${N}} - ${c}}{h}`, c * k * N, `${c}(1 ${k < 0 ? '-' : '+'} ${K(Math.abs(k))}x)^{${N}}`, 0, `${c} \\cdot ${N} \\cdot ${par(k)}(1 ${k < 0 ? '-' : '+'} ${K(Math.abs(k))}x)^{${N - 1}}`], () => [`x \\to ${a}} \\frac{x^{${n}} ${a ** n < 0 ? '+' : '-'} ${Math.abs(a ** n)}}{x ${a < 0 ? '+' : '-'} ${Math.abs(a)}}`, n * a ** (n - 1), `x^{${n}}`, a, `${n}x^{${n - 1}}`],
        ][kind](); if ((kind === 1 && !clean(c, 2 * s)) || Math.abs(ans) > 999) return null;
        return { kind: 'num', ask: `Find $\\lim_{${lim}$.`, answer: round(ans, 6), steps: [`Do not expand. This is the difference quotient of $f(x) = ${f}$ at $x = ${at}$, so the limit is $f'(${at})$.`, `The rules give $f'(x) = ${steps}$.`, `At $x = ${at}$ that is $${kind === 1 ? fr(c, 2 * s) : ans}$.`, 'To spot one: is the top a function at a moving point minus the same function at a fixed one?'] };
      }],
    [1550, 75, (r) => {
        const n = pick(r, [3, 4]), F = shuffle(r, [1, 2, 3, 4, 5].map((x) => (r() < 0.3 ? int(r, 1, 5) : x))), D = Array.from({ length: 5 }, () => nonzero(r, -4, 4)), s = int(r, 1, 5), orb = [s]; for (let i = 1; i < n; i++) orb.push(F[orb[i - 1] - 1]); if (new Set(orb).size < 3) return null; const ans = orb.reduce((p, x) => p * D[x - 1], 1), nest = (x) => 'f('.repeat(n) + x + ')'.repeat(n);
        return { kind: 'num', ask: `Let $h(x) = ${nest('x')}$. Use the table to find $h'(${s})$.`, show: { table: { head: ['$x$', '$f(x)$', "$f'(x)$"], rows: [1, 2, 3, 4, 5].map((x) => [x, F[x - 1], D[x - 1]]) } }, answer: ans, steps: [
          `Follow the number in: $${orb.join(' \\to ')}$. Each layer of $f$ is entered at its own point.`, `The chain rule takes the slope of $f$ at each of those points: $${orb.map((x) => par(D[x - 1])).join(' \\times ')} = ${ans}$.`, 'Each layer stretches a small step by its own slope, and stretches in a row multiply. Training a neural network is this calculation, with many layers and millions of numbers.'] };
      }],
      [1700, 70, (r) => {
        const k = pick(r, [1, 1, 2, 3, -1, -2]), R = several(r, -7, 7, 5), at = R[int(r, 0, 4)], ans = k * R.filter((x) => x !== at).reduce((p, x) => p * (at - x), 1); if (Math.abs(ans) > 1500) return null;
        return { kind: 'num', ask: `Let $f(x) = ${K(k)}${R.map((x) => off(x)).join('')}$. Find $f'(${at})$.`, answer: ans, steps: [
          `The product rule for five factors gives five terms, each with one factor differentiated and the other four left alone.`, `At $x = ${at}$ the factor $${off(at)}$ is 0, so every term that still contains it vanishes. Only the term where it was differentiated survives.`, `$f'(${at}) = ${k === 1 ? '' : `${k} \\times `}${R.filter((x) => x !== at).map((x) => par(at - x)).join(' \\times ')} = ${ans}$.`, 'Expanding would have taken a page.'] };
      }],
      [1900, 100, (r) => {
        const a = int(r, -6, 6), e = pick(r, [1, -1]), n = int(r, 5, 15), c = nonzero(r, -9, 9), d = nonzero(r, -9, 9), m = pick(r, [2, 3]), bot = a + d, top = e ** n + c; if (!bot || !top || !clean(m === 2 ? 2 * top : 6 * top, bot)) return null; const G = `\\frac{(${xm(a - e)})^{${n}} ${c < 0 ? '-' : '+'} ${Math.abs(c)}}{${poly([1, d])}}`, g = m === 2 ? 2 : 6, ord = m === 2 ? "f''" : "f'''";
        return { kind: 'num', ask: `Let $f(x) = ${U(a)}^${m} \\cdot ${G}$. Find $${ord}(${a})$.`, answer: round((g * top) / bot, 6), steps: [
          `Call the fraction $G(x)$. Differentiating ${m === 2 ? 'twice' : 'three times'} gives many terms, and each one keeps a factor $${U(a)}$ unless ${m === 2 ? 'both' : 'all three'} derivatives landed on $${U(a)}^${m}$.`, `At $x = ${a}$ only that term survives: $${ord}(${a}) = ${m === 2 ? '2' : '3 \\cdot 2 \\cdot 1'} \\cdot G(${a})$.`, `$G(${a}) = \\frac{(${e})^{${n}} ${c < 0 ? '-' : '+'} ${Math.abs(c)}}{${bot}} = ${fr(top, bot)}$, so the answer is $${fr(g * top, bot)}$.`, 'No derivative of $G$ was needed. Before differentiating, look for what will vanish.'] };
      }],
    ] },
    { id: 'why-the-rules-hold', name: 'Why the rules of differentiation hold', lesson: 11, rungs: [
      [1500, 90, (r) => {
        const a = int(r, -5, 5), [p, q] = [nonzero(r, -7, 7), nonzero(r, -7, 7)], [m, n] = [nonzero(r, -7, 7), nonzero(r, -7, 7)], N = int(r, 2, 12), c = int(r, 2, 15);
        if (r() < 0.65) return orderQ(`If $f(${a}) = ${p}$, $f'(${a}) = ${m}$, $g(${a}) = ${q}$ and $g'(${a}) = ${n}$, then $(fg)'(${a}) = ${m * q + p * n}$.`, [
          `In the top of the difference quotient of $fg$ at $${a}$, subtract and add $f(${a} + h)g(${a})$.`, `The quotient splits into $f(${a} + h) \\cdot \\frac{g(${a} + h) - g(${a})}{h} + g(${a}) \\cdot \\frac{f(${a} + h) - f(${a})}{h}$.`, `Since $f$ has a derivative at $${a}$, it is continuous there, so the very first factor, $f(${a} + h)$, tends to $${p}$.`, `Hence the first term tends to $${par(p)} \\cdot ${par(n)}$, and the second tends to $${par(q)} \\cdot ${par(m)}$.`, `Adding, $(fg)'(${a}) = ${p * n} ${q * m < 0 ? '-' : '+'} ${Math.abs(q * m)} = ${m * q + p * n}$.`], ['The added term lets one factor move at a time: first $g$, then $f$.', 'Continuity of $f$ is really used. Without it $f$ could jump while $g$ moves.']);
        return orderQ(`For $x \\ne 0$ the derivative of $${c}x^{-${N}}$ is $-${c * N}x^{-${N + 1}}$, given the power rule for positive whole powers.`, [`Write $${c}x^{-${N}} = \\frac{${c}}{g(x)}$ with $g(x) = x^{${N}}$, a positive whole power.`, `The power rule for those gives $g'(x) = ${N}${pw('x', N - 1)}$.`, `Put this into the reciprocal rule: the derivative is $-\\frac{${c}g'(x)}{g(x)^2} = -\\frac{${c * N}${pw('x', N - 1)}}{x^{${2 * N}}}$.`, `Subtract the exponents: $${N - 1} - ${2 * N} = -${N + 1}$.`, `So the derivative is $-${c * N}x^{-${N + 1}}$, which is the same pattern: the exponent comes down, and drops by one.`], ['Nothing new had to be shown about limits. The reciprocal rule carries the known case over to the new one.', 'Fractional and other real powers need the logarithm, in the next chapter.']);
      }],
      [1700, 80, (r) => {
        const a = int(r, -9, 9), k = pick(r, [1, 2, 3, 4, 5, -1, -2, -3]), c = int(r, -9, 9), kind = pick(r, [0, 0, 1, 1, 2, 3, 3]), u = U(a), w = int(r, 1, 4), v = int(r, 1, 4), C = (s) => plus(s, term(c));
        const g = [() => pick(r, [C(`${K(k)}${u}^2`), C(`${K(k)}${u}^3`), C(`|x ${a - w < 0 ? '+' : '-'} ${Math.abs(a - w)}|`).replace('|x - 0|', '|x|'), C(`${K(k)}${u}^4`)]), () => C(`${K(k)}${u}^2\\sin\\frac{1}{${xm(a)}}`), () => C(`|${xm(a - w)}| + |${xm(a + v)}|`), () => pick(r, [C(`${K(k)}|${xm(a)}|`), C(`${K(k)}${u}\\sin\\frac{1}{${xm(a)}}`)])][kind](), swing = /sin/.test(g);
        return pickQ(r, `The short proof of the chain rule for $f(g(x))$ at $x = ${a}$ divides by $\\Delta u = g(${a} + h) - g(${a})$. Is that allowed when $g(x) = ${g}$${swing ? `, with $g(${a}) = ${c}$` : ''}?`, LEGAL[kind], shuffle(r, LEGAL), [
          [`Near $${a}$, $g$ takes the value $g(${a})$ only at $x = ${a}$ itself. A slope of 0 there would do no harm: $\\Delta u$ is small, not 0.`, `$\\sin\\frac1h = 0$ whenever $h = \\frac{1}{n\\pi}$, and those values crowd in on 0. The function still has a derivative there, because it is squeezed by a parabola.`, `Between $${a - w}$ and $${a + v}$ one distance grows exactly as the other shrinks, so $g$ is constant around $${a}$.`, swing ? 'Its difference quotient is a multiple of $\\sin\\frac1h$, which has no limit.' : 'It has a corner there: the slopes from the two sides differ.'][kind], kind === 3 ? 'The chain rule needs both functions to have derivatives. When one does not, it says nothing.' : kind ? "The chain rule is still true here. The full proof writes $f(t) - f(u) = \\phi(t)(t - u)$, a product, so nothing is ever divided by $\\Delta u$." : 'So for this $g$ the short proof is complete. It is only for some other functions that it breaks.']);
      }],
      [1850, 110, (r) => {
        const a = int(r, -9, 9), b = int(r, -9, 9), m = nonzero(r, -9, 9), n = nonzero(r, -9, 9);
        return orderQ(`If $g(${a}) = ${b}$, $g'(${a}) = ${m}$ and $f'(${b}) = ${n}$, then $f(g(x))$ has derivative $${m * n}$ at $x = ${a}$.`, [
          `Let $\\phi(t) = \\frac{f(t) - f(${b})}{${xm(b, 't')}}$ for $t \\ne ${b}$, and fill the gap with $\\phi(${b}) = ${n}$.`, `Because $f'(${b}) = ${n}$, $\\phi$ is continuous at $${b}$. And $f(t) - f(${b}) = \\phi(t)${b ? `(${xm(b, 't')})` : ' t'}$ for every $t$, even $t = ${b}$.`, `Put $t = g(${a} + h)$ in that identity and divide by $h$: the quotient is $\\phi(g(${a} + h)) \\cdot \\frac{g(${a} + h) ${b < 0 ? '+' : '-'} ${Math.abs(b)}}{h}$.`, `As $h \\to 0$, $g(${a} + h) \\to ${b}$, so the first factor tends to $\\phi(${b}) = ${n}$.`, `The remaining factor tends to $g'(${a}) = ${m}$, so the limit is $${par(n)} \\cdot ${par(m)} = ${m * n}$.`], ['The danger was dividing by $g(x) - g(a)$, which can be 0. Here the only division is by $h$.', 'When a proof stumbles over a possible 0/0, try writing the same fact as a product.']);
      }],
    ] },
  ],
};
