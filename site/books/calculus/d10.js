// Chapter 10, deeper: derivatives from first principles, slopes read off graphs, and what it takes to have a derivative.
import { bare, cases, clean, fr, int, nonzero, par, pick, plus, poly, round, sample, several, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ, plotOf, xm } from './dk.js';

const U = (a, n = 1) => { const b = a ? `(${xm(a)})` : 'x'; return n === 1 ? b : `${b}^${n}`; }, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`);
/** Shapes at x = a: [kind, TeX of the piece]. Kinds: 0 differentiable, 1 corner, 2 cusp, 3 vertical tangent, 4 jump, 5 endless swing. */
const SHAPES = [
  (a, k) => [0, `${K(k)}${U(a)}|${xm(a)}|`], (a, k) => [0, `${K(k)}|${xm(a)}|^3`], (a, k) => [0, `${K(k)}${U(a, 2)}\\sin\\frac{1}{${xm(a)}}`, 1], (a, k) => [1, `${K(k)}|${xm(a)}|`], (a, k) => [1, `${K(k)}|${poly([1, -2 * a - Math.abs(k), a * a + a * Math.abs(k)])}|`], (a, k) => [1, `${K(k)}\\sqrt{${U(a, 2)}}`],
  (a, k) => [2, `${K(k)}|${xm(a)}|^{2/3}`], (a, k) => [2, `${K(k)}\\sqrt{|${xm(a)}|}`], (a, k) => [3, `${K(k)}\\sqrt[3]{${xm(a)}}`], (a, k) => [5, `${K(k)}${U(a)}\\sin\\frac{1}{${xm(a)}}`, 1], (a, k) => [4, `${K(k)}\\frac{|${xm(a)}|}{${xm(a)}}`, 1],
];
const FATE = ['It has a derivative there', 'It has a corner: the slopes from the two sides are different numbers', 'It has a cusp: the slopes grow without bound, with opposite signs', 'It has a vertical tangent: the slopes grow without bound, with the same sign', 'It is not even continuous there', 'It is continuous, but the slopes keep swinging and never settle'];
const WHY = ['The difference quotient of that piece tends to 0, so it leaves only the slope of the rest.', 'The difference quotient of that piece settles on one number for $h > 0$ and on another for $h < 0$.', 'The difference quotient of that piece grows without bound as $h \\to 0$, with one sign on the right and the other on the left.', 'The difference quotient of that piece grows without bound as $h \\to 0$, with the same sign on both sides.', 'The two sides head for different heights. A function with a derivative at a point must be continuous there, so there is no derivative.', 'The factor in front makes the piece tend to 0, so the function is continuous. But the difference quotient is a multiple of $\\sin\\frac1h$, which has no limit.'];

export default {
  10: [
    { id: 'first-principles', name: 'Derivatives from the definition', lesson: 10, rungs: [
      [1200, 50, (r) => {
        const a = nonzero(r, -6, 6), b = int(r, -9, 9), c = int(r, -9, 9), t = int(r, -5, 6), m = 2 * a * t + b;
        return { kind: 'nums', ask: `A point moves so that its position at time $t$ is $s(t) = ${poly([a, b, c], 't')}$ metres. For $h \\ne 0$ its average velocity from $t = ${t}$ to $t = ${t ? `${t} + ` : ''}h$ is exactly $A + Bh$. Find $A$ and $B$.`, fields: [{ label: '$A$', answer: m }, { label: '$B$', answer: a }], steps: [
          `$s(${t ? `${t} + ` : ''}h) - s(${t})$ expands to $${plus(term(m, 'h'), term(a, 'h^2'))}$. The constant $${c}$ cancels, since moving a graph up or down never tilts it.`, `Divide by $h$: $${plus(term(m), term(a, 'h'))}$.`, `As $h \\to 0$ from either side this tends to $${m}$, the velocity at the instant $t = ${t}$. $B$ measures how far a step of size $h$ misleads you.`] };
      }],
      [1500, 100, (r) => {
        const kind = int(r, 0, 1), decoys = ['Dividing by $h$ is not allowed, because $h$ will be 0 in the end', 'The derivative must be found at one number, not at a general $x$', 'A limit cannot be taken while $x$ is still a letter', 'The quotient law cannot be used on a fraction containing $h$', 'The step $h$ must be positive', 'A fraction has no derivative'], line = [(s) => `The difference quotient is $${s}$.`, (s) => `Rewrite it: it equals $${s}$.`, (s) => `Since $h \\ne 0$, cancel it: the quotient equals $${s}$.`, (s) => `Let $h \\to 0$: $f'(x) = ${s}$.`];
        if (kind === 0) {
          const k = int(r, 1, 9), c = int(r, -9, 9), B = poly([1, c]), H = plus('x+h', term(c)), q = `\\frac{1}{h}\\left(\\frac{${k}}{${H}} - \\frac{${k}}{${B}}\\right)`, two = c ? `(${H})(${B})` : `(${H})x`, sq = c ? `(${B})^2` : 'x^2';
          return flawQ(r, { claim: `The derivative of $f(x) = \\frac{${k}}{${B}}$, from the definition`, lines: [line[0](q), line[1](`\\frac{1}{h} \\cdot \\frac{-${K(k)}h}{${two}}`), line[2](`\\frac{-${k}}{${two}}`), line[3](`-\\frac{${k}}{${sq}}`)], sound: 0.2, decoys, faults: [
            { at: 0, line: line[0](`\\frac{1}{h}\\left(\\frac{${k}}{${B}} + h - \\frac{${k}}{${B}}\\right)`), then: [line[1]('\\frac{1}{h} \\cdot h'), line[2]('1'), line[3]('1')], why: '$f(x + h)$ is not $f(x) + h$', fix: `Replace every $x$ by $x + h$: $f(x + h) = \\frac{${k}}{${H}}$.` },
            { at: 1, line: line[1](`\\frac{1}{h} \\cdot \\frac{${K(k)}h}{${two}}`), then: [line[2](`\\frac{${k}}{${two}}`), line[3](`\\frac{${k}}{${sq}}`)], why: 'The subtraction on top was done in the wrong order', fix: `$(${B}) - (${H}) = -h$. The sign makes sense: $f$ falls as $x$ grows.` },
            { at: 2, line: 'As $h \\to 0$ the second factor tends to 0, so the whole quotient tends to 0.', then: ["So $f'(x) = 0$."], why: 'The first factor grows without bound at the same time, so nothing is decided', fix: `Cancel the $h$ first. Then the limit is $-\\frac{${k}}{${sq}}$.` },
          ] });
        }
        const m = int(r, 2, 9), c = int(r, -9, 9), A = `\\sqrt{${plus(`${m}x+${m}h`, term(c))}}`, B = `\\sqrt{${poly([m, c])}}`;
        return flawQ(r, { claim: `The derivative of $f(x) = ${B}$, from the definition`, lines: [line[0](`\\frac{${A} - ${B}}{h}`), line[1](`\\frac{${m}h}{h(${A} + ${B})}`), line[2](`\\frac{${m}}{${A} + ${B}}`), line[3](`\\frac{${m}}{2${B}}`)], sound: 0.2, decoys, faults: [
          { at: 0, all: [line[0](`\\frac{\\sqrt{${plus(`${m}x+h`, term(c))}} - ${B}}{h}`), line[1](`\\frac{h}{h(\\sqrt{${plus(`${m}x+h`, term(c))}} + ${B})}`), line[2](`\\frac{1}{\\sqrt{${plus(`${m}x+h`, term(c))}} + ${B}}`), line[3](`\\frac{1}{2${B}}`)], why: `$${m}$ multiplies the whole of $x + h$`, fix: `$f(x + h) = ${A}$, so the derivative is $\\frac{${m}}{2${B}}$.` },
          { at: 1, line: line[1](`\\frac{${m}h}{${A} + ${B}}`), then: [`As $h \\to 0$ the top tends to 0 and the bottom to $2${B}$.`, "So $f'(x) = 0$."], why: 'The $h$ already underneath has been lost', fix: `The bottom is $h(${A} + ${B})$, and its $h$ is the one that cancels.` },
          { at: 3, line: line[3](`\\frac{${m}}{${B}}`), why: 'Both roots underneath survive the limit, and they add', fix: `The bottom tends to $2${B}$.` },
        ] });
      }],
      [1700, 80, (r) => {
        const a = int(r, -5, 5), p = nonzero(r, -9, 9), [k, m] = [int(r, 1, 7), int(r, -7, 7)], n = pick(r, [1, 1, 2, 4, 5]), d = k - m; if (!d || k === m || !clean(p * d, n) || (k === 1 && !m)) return null;
        const at = (c) => (c ? `f(${a}${c > 0 ? '+' : '-'}${Math.abs(c) === 1 ? '' : Math.abs(c)}h)` : `f(${a})`);
        return { kind: 'num', ask: `All you know about $f$ is that $f'(${a}) = ${p}$. Find $\\lim_{h \\to 0} \\frac{${at(k)} - ${at(m)}}{${n === 1 ? '' : n}h}$.`, answer: round((p * d) / n, 4), steps: [
          `Put $f(${a})$ in the middle: the top is $\\left(${at(k)} - f(${a})\\right)${m ? ` - \\left(${at(m)} - f(${a})\\right)` : ''}$.`, `With $k = ${k}h$, $\\frac{${at(k)} - f(${a})}{h} = ${k} \\cdot \\frac{f(${a} + k) - f(${a})}{k} \\to ${k} \\times ${par(p)} = ${k * p}$.`, m ? `In the same way the other part tends to $${par(m)} \\times ${par(p)} = ${m * p}$.` : `There is no second part to subtract.`, `Subtract${n > 1 ? ` and divide by $${n}$` : ''}: $${fr(p * d, n)}$.`, 'A derivative measures rise per step. Check how long the step really is.'] };
      }],
    ] },
    { id: 'slopes-from-graphs', name: 'Read slopes off a graph', lesson: '16', rungs: [
      [1200, 45, (r) => {
        const A = int(r, 6, 14) / 10, w = int(r, 7, 13) / 10, ph = r() * 6, b = int(r, -4, 4) / 10, f = (x) => A * 1.6 * Math.sin(w * x + ph) + b * x, d = (x) => A * 1.6 * w * Math.cos(w * x + ph) + b, xs = several(r, -14, 14, 4).map((x) => x / 5).sort((p, q) => p - q), L = shuffle(r, ['P', 'Q', 'R', 'S']);
        if (xs.some((x, i) => i && x - xs[i - 1] < 0.7)) return null; const o = [0, 1, 2, 3].sort((i, j) => d(xs[i]) - d(xs[j])); if (o.some((i, k) => k && d(xs[i]) - d(xs[o[k - 1]]) < 0.45)) return null;
        return { kind: 'text', ask: 'Four points are marked on the graph of $f$. Put them in order of the size of $f\'$ there, most negative first and most positive last.', answer: o.map((i) => L[i]).join(' '), hint: `like ${shuffle(r, ['P', 'Q', 'R', 'S']).join(' ')}`, show: plotOf([f], [-3.2, 3.2], [-3.6, 3.6], xs.map((x, i) => [round(x, 2), round(f(x), 2), L[i]]), 80), steps: [
          `$f'$ is the slope of the graph, not its height. Steepest downhill comes first, then level, then steepest uphill.`, `Reading the slopes roughly: ${o.map((i) => `${L[i]} has $${round(d(xs[i]), 1)}$`).join(', ')}.`, 'A high point on the graph can have a small slope, and a low one a large slope.'], data: { xs } };
      }],
      [1550, 75, (r) => {
        const [A, B] = [int(r, 5, 12) / 10, int(r, 3, 9) / 10], [p, q] = [r() * 6, r() * 6], w = pick(r, [1, 1.2, 0.9]), v = pick(r, [1.7, 1.5, 1.9]);
        const D = (n) => (x) => 1.5 * (A * w ** n * Math.sin(w * x + p + (n * Math.PI) / 2) + 0.7 * B * v ** n * Math.sin(v * x + q + (n * Math.PI) / 2)) , F = [D(0), D(1), D(2)], ord = shuffle(r, [0, 1, 2]), L = ['A', 'B', 'C'], big = Math.max(...F.map((f) => Math.max(...Array.from({ length: 41 }, (_, i) => Math.abs(f(-3 + i * 0.15)))))), H = Math.ceil(big + 0.4);
        // A label sits where its own curve is far from the other two.
        const spot = ord.map((n) => { let best = null; for (let i = 3; i < 38; i++) { const x = -3 + i * 0.15, gap = Math.min(...[0, 1, 2].filter((m) => m !== n).map((m) => Math.abs(F[m](x) - F[n](x)))); if (!best || gap > best[1]) best = [x, gap]; } return best; }); if (spot.some(([, g]) => g < H * 0.22)) return null;
        const answer = [0, 1, 2].map((n) => L[ord.indexOf(n)]).join(' ');
        return { kind: 'text', ask: "The plot shows $f$, $f'$ and $f''$. Type the letters of $f$, $f'$ and $f''$ in that order.", answer, hint: 'three letters with spaces', show: plotOf(ord.map((n) => F[n]), [-3, 3], [-H, H], spot.map(([x], i) => [round(x, 2), round(F[ord[i]](x), 2), L[i]]), 80), steps: [
          'Wherever a curve has a peak or a valley, its derivative is 0. Look for a pair where every turning point of one sits above or below a crossing of the other.', `The turning points of ${answer[0]} match the crossings of ${answer[2]}, and ${answer[2]} is positive exactly where ${answer[0]} rises. So ${answer[2]} is the derivative of ${answer[0]}.`, `In the same way ${answer[4]} is the derivative of ${answer[2]}.`, 'Checking the signs matters: the match of peaks and crossings alone would also fit a derivative turned upside down.'] };
      }],
    ] },
    { id: 'what-has-a-slope', name: 'What it takes to have a derivative', lesson: '10.1', rungs: [
      [1400, 60, (r) => {
        const a = int(r, -5, 5), k = nonzero(r, -5, 5), m = int(r, -6, 6), [kind, t, gap] = pick(r, SHAPES)(a, k), f = plus(t, term(m, 'x')), v = m * a;
        return pickQ(r, `Let $f(x) = ${f}$${gap ? ` for $x \\ne ${a}$, and $f(${a}) = ${v}$` : ''}. What happens at $x = ${a}$?`, FATE[kind], shuffle(r, FATE), [m ? `The term $${term(m, 'x')}$ has slope $${m}$ everywhere, so only the other piece matters. ${WHY[kind]}` : WHY[kind], kind ? 'The question is always the same: do the slopes of the lines through that point settle on one finite number?' : `So $f'(${a}) = ${m}$. ${/\|/.test(t) ? 'A modulus makes no corner where the graph arrives flat.' : 'Endless wiggling is allowed, as long as the wiggles are flattened fast enough.'}`]);
      }],
      [1600, 90, (r) => {
        const a = nonzero(r, -4, 4), c = nonzero(r, -4, 4), b = int(r, -9, 9), cubic = r() < 0.4, p = cubic ? 3 * c * a * a + b : 2 * c * a + b, m = p + nonzero(r, -6, 6), q = cubic ? 3 * c * a : c, F = cubic ? [c, 0, b, 0] : [c, b, 0];
        return { kind: 'nums', ask: `Let $f(x) = ${poly(F)}$. The line through $(${a}, f(${a}))$ with slope $${m}$ misses $f(${a} + h)$ by $E(h) = f(${a} + h) - f(${a}) - ${par(m)}h$. The tangent there misses it by $T(h)$. Find $\\lim_{h \\to 0} \\frac{E(h)}{h}$ and $\\lim_{h \\to 0} \\frac{T(h)}{h^2}$.`, fields: [{ label: '$E(h)/h \\to$', answer: p - m }, { label: '$T(h)/h^2 \\to$', answer: q }], steps: [
          `Expand: $f(${a} + h) - f(${a}) = ${plus(term(p, 'h'), term(q, 'h^2'), cubic ? term(c, 'h^3') : '')}$.`, `So $E(h) = ${plus(term(p - m, 'h'), term(q, 'h^2'), cubic ? term(c, 'h^3') : '')}$, and $\\frac{E(h)}{h} \\to ${p - m}$: this line's error shrinks only as fast as the step.`, `The tangent has slope $${p}$, which removes the $h$ term: $T(h) = ${plus(term(q, 'h^2'), cubic ? term(c, 'h^3') : '')}$, and $\\frac{T(h)}{h^2} \\to ${q}$.`, 'Halve the step and the tangent is four times as good, any other line only twice. That is what "best straight line" means.'] };
      }],
      [1650, 100, (r) => {
        const kind = int(r, 0, 2), a = int(r, -9, 9), p = int(r, -30, 30), m = int(r, -20, 20), u = xm(a), B = a ? `(${u})` : 'x';
        if (kind === 0) return orderQ(`If $f(${a}) = ${p}$ and $f'(${a}) = ${m}$, then $f$ is continuous at $${a}$.`, [`A limit at $${a}$ looks only at $x \\ne ${a}$, so we may divide by $${u}$.`, `For such $x$, $f(x) ${p < 0 ? '+' : '-'} ${Math.abs(p)} = \\frac{f(x) ${p < 0 ? '+' : '-'} ${Math.abs(p)}}{${u}} \\cdot ${B}$.`, `As $x \\to ${a}$, the first of these two factors tends to $f'(${a}) = ${m}$ and the second to 0.`, `By the product law, $f(x) ${p < 0 ? '+' : '-'} ${Math.abs(p)} \\to ${par(m)} \\cdot 0 = 0$.`, `So $f(x) \\to ${p} = f(${a})$, which is what continuity means.`], ['The change in $f$ is a slope times a step. If the slope settles, the step kills it.', 'The converse fails: at a corner the step still kills the change, although no slope settles.']);
        if (kind === 1) { const n = int(r, 3, 12), c = int(r, 2, 30); return orderQ(`The derivative of $${c}x^{${n}}$ is $${c * n}x^{${n - 1}}$.`, [`Expand: $(x + h)^{${n}} = x^{${n}} + ${n}x^{${n - 1}}h + h^2R$, where $R$ is a polynomial in $x$ and $h$.`, `Subtract $x^{${n}}$ and multiply by $${c}$: the change in the function is $${c * n}x^{${n - 1}}h + ${c}h^2R$.`, `Divide that by $h \\ne 0$: the quotient is $${c * n}x^{${n - 1}} + ${c}hR$.`, `Now let $h \\to 0$. $R$ stays bounded, so $${c}hR \\to 0$.`, `What remains is $${c * n}x^{${n - 1}}$, the derivative.`], [`Of the ${n} brackets in $(x + h)^{${n}}$, choosing $h$ from just one gives the ${n} terms $x^{${n - 1}}h$. Everything else has at least $h^2$.`, 'One $h$ is spent on the division. Anything with a second $h$ dies in the limit.']); }
        return orderQ(`If $g$ is continuous at $${a}$ and $g(${a}) = ${p}$, then $f(x) = ${B}g(x)$ has $f'(${a}) = ${p}$, even if $g$ has no derivative there.`, [`Since $${u}$ is 0 at $x = ${a}$, $f(${a}) = 0$.`, `So for $x \\ne ${a}$, $\\frac{f(x) - f(${a})}{${u}} = \\frac{${B}g(x)}{${u}}$.`, `The common factor cancels, and this quotient is just $g(x)$.`, `As $x \\to ${a}$, $g(x) \\to g(${a}) = ${p}$, because $g$ is continuous.`, `So the difference quotient of $f$ tends to $${p}$, which is $f'(${a})$.`], ['The product rule is not available, because it would need $g$ to have a derivative.', 'The definition itself still works, and it asks only for continuity of $g$.']);
      }],
      [1850, 100, (r) => {
        const a = int(r, -5, 5), m = nonzero(r, -6, 6), c = int(r, -9, 9), C = int(r, 1, 6), p = pick(r, [[1, '', 0], [2, '^2', 1], [3, '^3', 1], [0.5, '^{1/2}', 0], [1.5, '^{3/2}', 1], [1, '', 0]]), L = poly([m, c]);
        const O = [`$f$ is continuous at $${a}$ and $f'(${a}) = ${m}$`, `$f$ is continuous at $${a}$, but need not have a derivative there`, `$f'(${a})$ exists, but it could be any number within $${C}$ of $${m}$`, `$f$ need not be continuous at $${a}$`];
        return pickQ(r, `For every $x$, $|f(x) - (${L})| \\le ${C === 1 ? '' : C}|${xm(a)}|${p[1]}$. Nothing else is known about $f$. What must be true at $x = ${a}$?`, O[p[2] ? 0 : 1], O, [`At $x = ${a}$ the right side is 0, so $f(${a}) = ${m * a + c}$, and nearby $f$ is squeezed onto the same height: $f$ is continuous there.`, `Divide by $|${xm(a)}|$: the slope of the line from $(${a}, ${m * a + c})$ to any other point of the graph differs from $${m}$ by at most $${C === 1 ? '' : C}${p[0] === 1 ? (C === 1 ? '1' : '') : `|${xm(a)}|^{${{ 2: '1', 3: '2', 0.5: '-1/2', 1.5: '1/2' }[p[0]]}}`}$.`, p[2] ? `That tends to 0, so the slopes tend to $${m}$.` : `That does not tend to 0. The slopes may differ on the two sides or swing for ever, so there may be no derivative. If there is one, it ${p[0] === 1 ? `is within $${C}$ of $${m}$` : 'could be any number'}.`, 'To have a derivative is to hug a line more closely than any multiple of the distance.']);
      }],
    ] },
  ],
};
