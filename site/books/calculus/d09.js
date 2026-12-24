// Chapter 9, deeper: graphs read from their asymptotes, thresholds M, signs under roots, and why exponentials win.
import { bare, clean, fr, int, lim, nonzero, off, par, pick, plus, poly, roots, round, several, term } from './lib.js';
import { brokenPlot, flawQ, orderQ, pickQ } from './dk.js';

const E = '\\varepsilon', INF = lim('\\infty'), NEG = lim('-\\infty');

export default {
  9: [
    { id: 'graph-from-asymptotes', name: 'Read a graph by its asymptotes', lesson: 9, rungs: [
      [1350, 60, (r) => {
        const kind = int(r, 0, 2), c = kind === 1 ? nonzero(r, -6, 6) : nonzero(r, -3, 3), [p, z, q, z2] = several(r, -4, 4, 4), k = (x) => (x === 1 ? '' : x === -1 ? '-' : x), O = (c, z, p) => [`\\frac{${k(c)}${off(z)}}{${bare(p)}}`, `\\frac{${k(c)}${off(z)}}{${p ? `(${bare(p)})` : 'x'}^2}`, `\\frac{${k(c)}${off(z)}${off(z2)}}{${off(p)}${off(q)}}`][kind];
        if (z === 0 && kind < 2) return null; const f = [(x) => (c * (x - z)) / (x - p), (x) => (c * (x - z)) / (x - p) ** 2, (x) => (c * (x - z) * (x - z2)) / ((x - p) * (x - q))][kind], right = O(c, z, p), wrong = [O(-c, z, p), O(c, p, z), O(c, -z, p), O(c, z, -p), O(c === 3 ? 1 : c + 1 || 2, z, p)].filter((w) => w !== right).map((w) => `$f(x) = ${w}$`);
        return pickQ(r, 'Which function has this graph?', `$f(x) = ${right}$`, wrong, [
          `The graph breaks at $x = ${p}$${kind === 2 ? ` and $x = ${q}$` : ''}, so the bottom is 0 there${kind === 1 ? '. It runs the same way on both sides, so that factor is squared' : ''}.`, `It crosses the axis at $${z}$${kind === 2 ? ` and $${z2}$` : ''}, so the top is 0 there.`,
          kind === 1 ? `Far out it flattens onto $y = 0$, because the bottom has the higher degree. The sign of the graph beyond the break gives $${c}$ on top.` : `Far out it levels off at $y = ${c}$, the ratio of the leading coefficients.`, 'Breaks, zeros and ends pin a rational function down before any point is plotted.'], { show: brokenPlot(f, [-7, 7], [-8, 8], kind === 2 ? [p, q] : [p]), data: { c, p, z } });
      }],
      [1500, 75, (r) => {
        const a = nonzero(r, -5, 5), d = int(r, -4, 4), e = int(r, Math.floor((d * d) / 4) + 1, 12), x0 = int(r, -6, 6), s = nonzero(r, -5, 5), b = a * d + s, c = a * e - s * x0;
        return { kind: 'nums', ask: `The graph of $f(x) = \\frac{${poly([a, b, c])}}{${poly([1, d, e])}}$ has a horizontal asymptote $y = L$, and crosses that line once. Find $L$ and the $x$ where it crosses.`, fields: [{ label: '$L$', answer: a }, { label: 'Crosses at $x =$', answer: x0 }], steps: [
          `The degrees tie, so $L$ is the ratio of the leading coefficients: $${a}$.`, `Subtract: $f(x) - ${par(a)} = \\frac{${poly([s, -s * x0])}}{${poly([1, d, e])}}$.`, `That is 0 only at $x = ${x0}$.`, `It also shows the ends: far out the difference behaves like $\\frac{${s}}{x}$, so the graph approaches from ${s > 0 ? 'above on the right and below on the left' : 'below on the right and above on the left'}. An asymptote describes the ends; nothing forbids crossing it.`] };
      }],
      [1650, 100, (r) => {
        const m = nonzero(r, -4, 4), k = int(r, -8, 8), d = nonzero(r, -5, 5), p = d + nonzero(r, -4, 4), R = nonzero(r, -8, 8); if (R % (p - d)) return null; const q = m * p + k + R / (p - d);
        return { kind: 'nums', ask: `The graph of $f(x) = \\frac{ax^2 + bx + c}{${bare(d)}}$ has the asymptotes $x = ${d}$ and $y = ${poly([m, k])}$, and passes through $(${p}, ${q})$. Find $a$, $b$ and $c$.`, fields: [{ label: '$a$', answer: m }, { label: '$b$', answer: k - m * d }, { label: '$c$', answer: R - k * d }], steps: [
          `The slanted asymptote is the quotient of the division, so $f(x) = ${poly([m, k])} + \\frac{R}{${bare(d)}}$ for some constant $R$.`, `At $x = ${p}$ the line has height $${m * p + k}$ and the graph has height $${q}$, so $\\frac{R}{${p - d}} = ${R / (p - d)}$ and $R = ${R}$.`, `Put it back over one bottom: $${m === 1 ? '' : m === -1 ? '-' : m}${m === 1 || m === -1 ? (k ? `(${poly([m === -1 ? 1 : m, m === -1 ? -k : k])})` : 'x') : ''}${''}$`.length > 400 ? '' : `Multiply out $(${poly([m, k])})${off(d)} ${R < 0 ? '-' : '+'} ${Math.abs(R)} = ${poly([m, k - m * d, R - k * d])}$.`, 'Working backwards from the pieces is easier than solving three equations for $a$, $b$ and $c$.'] };
      }],
      [1850, 120, (r) => {
        const p = int(r, 1, 6), b = nonzero(r, -24, 24), c = int(r, 1, 30), h = nonzero(r, -4, 4), k = int(r, -6, 6); if (!clean(b, 2 * p)) return null; const s = b / (2 * p);
        return { kind: 'nums', ask: `As $x \\to \\infty$ the graph of $f(x) = \\sqrt{${poly([p * p, b, c])}} ${h < 0 ? '-' : '+'} ${term(Math.abs(h), 'x')} ${k < 0 ? '-' : '+'} ${Math.abs(k)}$ approaches a line $y = m_1x + c_1$. As $x \\to -\\infty$ it approaches $y = m_2x + c_2$. Find all four numbers.`.replace(' + 0$', '$'), fields: [{ label: '$m_1$', answer: p + h }, { label: '$c_1$', answer: round(k + s, 4) }, { label: '$m_2$', answer: h - p }, { label: '$c_2$', answer: round(k - s, 4) }], steps: [
          `First the root. For $x > 0$, $\\sqrt{${poly([p * p, b, c])}} - ${p === 1 ? '' : p}x = \\frac{${poly([b, c])}}{\\sqrt{${poly([p * p, b, c])}} + ${p === 1 ? '' : p}x} \\to ${fr(b, 2 * p)}$, so the root approaches $${p === 1 ? '' : p}x ${s < 0 ? '-' : '+'} ${fr(Math.abs(b), 2 * p)}$.`,
          `For $x < 0$ the root is close to $${p === 1 ? '' : p}|x| = -${p === 1 ? '' : p}x$, and the same division gives $-${p === 1 ? '' : p}x ${s < 0 ? '+' : '-'} ${fr(Math.abs(b), 2 * p)}$.`, `Now add $${plus(term(h, 'x'), term(k))}$ to each line.`, 'It is not enough to say the root behaves like $|x|$ times a constant: a fixed gap is left over, and the conjugate finds it.'] };
      }],
    ] },
    { id: 'far-out-proofs', name: 'Thresholds, signs and claims at infinity', lesson: 9, rungs: [
      [1500, 60, (r) => {
        const L = nonzero(r, -9, 9), X = int(r, 2, 60), V = L + nonzero(r, -9, 9), up = r() < 0.5, g = pick(r, [0.1, 0.5, 1, 2, 0.01]), t = round(up ? L - g : L + g, 3), P = up ? '>' : '<';
        return pickQ(r, `All you know is that $${INF} f(x) = ${L}$ and that $f(${X}) = ${V}$. Which of these must be true?`, `$f(x) ${P} ${t}$ for every large enough $x$`, [`$f(x) \\ne ${L}$ for every large enough $x$`, `$|f(x) - ${par(L)}|$ gets smaller whenever $x$ gets larger`, `$${NEG} f(x) = ${L}$ too`, `$f$ is bounded on the whole line`, `$f(x)$ lies between $${Math.min(L, V)}$ and $${Math.max(L, V)}$ for every $x > ${X}$`, `$f(x) ${up ? '<' : '>'} ${L}$ for every large enough $x$`], [
          `Take $${E} = ${g}$. Beyond some $M$ every $f(x)$ is within $${g}$ of $${L}$, so it is ${up ? 'above' : 'below'} $${t}$.`, `The others fail for $f(x) = ${L} + \\frac{\\sin x}{x}$, which crosses $${L}$ for ever and does not close in steadily, or for functions that misbehave far from this end.`, 'A limit at infinity says "eventually, and from then on". It says nothing about the middle, the other end, or the manner of approach.']);
      }],
      [1550, 90, (r) => {
        const a = nonzero(r, -9, 9), d = int(r, 1, 9), b = int(r, -12, 12), K = Math.abs(b - a * d); if (!K) return null; const f = `\\frac{${poly([a, b])}}{x + ${d}}`;
        return orderQ(`$${INF} ${f} = ${a}$.`, [`Let $${E} > 0$ be given.`, `Choose $M = \\frac{${K}}{${E}}$, which is positive.`, `Suppose $x > M$.`, `For this $x$, $\\left|${f} ${a < 0 ? '+' : '-'} ${Math.abs(a)}\\right| = \\frac{${K}}{x + ${d}} < \\frac{${K}}{x}$, because $x$ and $${d}$ are positive.`, `And $\\frac{${K}}{x} < \\frac{${K}}{M} = ${E}$, because $x > M$.`], [`The challenge is $${E}$, and the reply is how far out to start.`, `Dropping the $${d}$ makes the bound a little worse and the choice of $M$ much simpler. Any $M$ that works will do; it need not be the smallest.`, 'Compare with a limit at a point: there the reply is a small distance, here a far threshold.']);
      }],
      [1700, 100, (r) => {
        const p = int(r, 2, 7), c = int(r, 1, 19), q = int(r, 1, 7), d = nonzero(r, -9, 9), b = 2 * nonzero(r, -16, 16), decoys = ['Dividing by $x$ is not allowed, because $x$ could be 0', 'A limit at infinity cannot be negative', 'The constants under the root cannot be ignored, however large $x$ is', 'A square root has no limit at infinity'];
        if (r() < 0.5) { const root = `\\sqrt{${poly([p * p, 0, c])}}`, bot = poly([q, d]); return flawQ(r, { claim: `Finding $${NEG} \\frac{${root}}{${bot}}$`, lines: ['Divide the top and the bottom by $x$, which is not 0 once $x$ is far to the left.', `Since $x < 0$, $x = -\\sqrt{x^2}$, so the top becomes $-\\sqrt{${p * p} + \\frac{${c}}{x^2}}$.`, `The bottom becomes $${q} ${d < 0 ? '-' : '+'} \\frac{${Math.abs(d)}}{x}$.`, `As $x \\to -\\infty$ the small fractions tend to 0, so the limit is $${fr(-p, q)}$.`], sound: 0.25, decoys, faults: [
          { at: 1, line: `Since $x = \\sqrt{x^2}$, the top becomes $\\sqrt{${p * p} + \\frac{${c}}{x^2}}$.`, then: [`The bottom becomes $${q} ${d < 0 ? '-' : '+'} \\frac{${Math.abs(d)}}{x}$.`, `As $x \\to -\\infty$ the small fractions tend to 0, so the limit is $${fr(p, q)}$.`], why: '$\\sqrt{x^2}$ is $|x|$, which is $-x$ when $x$ is negative', fix: `The limit is $${fr(-p, q)}$. A quick check of signs would have shown it: far to the left the top is positive and the bottom negative.` },
          { at: 1, line: `Since $x < 0$, $x = -\\sqrt{x^2}$, so the top becomes $-\\sqrt{${p * p} + \\frac{${c}}{x}}$.`, why: 'Under the root the division is by $x^2$, not by $x$', fix: `It should be $-\\sqrt{${p * p} + \\frac{${c}}{x^2}}$. The slip happens not to change the limit, but the line is false.` }] }); }
        const root = `\\sqrt{${poly([p * p, b, 0])}}`; return flawQ(r, { claim: `Finding $${INF} \\left(${root} - ${p}x\\right)$`, lines: [`Multiply and divide by $${root} + ${p}x$, which is positive for large $x$.`, `The expression becomes $\\frac{${term(b, 'x')}}{${root} + ${p}x}$.`, `Divide the top and the bottom by $x > 0$: it becomes $\\frac{${b}}{\\sqrt{${p * p} ${b < 0 ? '-' : '+'} \\frac{${Math.abs(b)}}{x}} + ${p}}$.`, `As $x \\to \\infty$ the fraction inside the root tends to 0, so the limit is $${fr(b, 2 * p)}$.`], sound: 0.25, decoys, faults: [
          { at: 1, all: [`For large $x$, $${root}$ divided by $\\sqrt{${p * p}x^2} = ${p}x$ tends to 1.`, `So for large $x$ we may put $${p}x$ in place of $${root}$ in the difference.`, `The expression is then $${p}x - ${p}x = 0$.`, 'So the limit is 0.'], why: 'A ratio tending to 1 still allows a difference that does not tend to 0', fix: `The conjugate shows the gap settles at $${fr(b, 2 * p)}$.` },
          { at: 2, line: `Divide the top and the bottom by $x > 0$: it becomes $\\frac{${b}}{\\sqrt{${poly([p * p, b])}} + ${p}}$.`, then: ['As $x \\to \\infty$ the root grows without bound, so the limit is 0.'], why: 'Taking $x$ inside the root turns it into $x^2$, so more must be divided out', fix: `$\\frac{${root}}{x} = \\sqrt{${p * p} ${b < 0 ? '-' : '+'} \\frac{${Math.abs(b)}}{x}}$, and the limit is $${fr(b, 2 * p)}$.` }] });
      }],
    ] },
    { id: 'exponential-ends', name: 'Exponentials at both ends', lesson: '9.1', rungs: [
      [1450, 70, (r) => {
        const B = several(r, 1, 7, 3).sort((x, y) => y - x), n = [int(r, 0, 9), int(r, -9, 9), int(r, 0, 9)], d = [int(r, 1, 8), int(r, 1, 9), int(r, 1, 8)]; if (!clean(n[0], d[0]) || !clean(n[2], d[2]) || (!n[0] && !n[2]) || n[0] * d[2] === n[2] * d[0]) return null;
        const show = (c) => plus(...c.map((k, i) => (B[i] === 1 ? term(k) : k ? `${k === 1 ? '' : k === -1 ? '-' : `${k} \\cdot `}${B[i]}^x` : '')));
        return { kind: 'nums', ask: `Find the limits of $\\frac{${show(n)}}{${show(d)}}$ as $x \\to \\infty$ and as $x \\to -\\infty$.`, fields: [{ label: 'At $\\infty$', answer: round(n[0] / d[0], 4) }, { label: 'At $-\\infty$', answer: round(n[2] / d[2], 4) }], steps: [
          `To the right the largest base wins. Divide top and bottom by $${B[0]}^x$: every other term dies away, leaving $${fr(n[0], d[0])}$.`, `To the left all the powers shrink, and the largest base shrinks fastest. Divide by ${B[2] === 1 ? 'nothing, since the constant is already the slowest' : `$${B[2]}^x$, the slowest to vanish`}: what is left is $${fr(n[2], d[2])}$.`, 'The dominant term depends on which way you travel.'] };
      }],
      [1650, 100, (r) => {
        const p = int(r, 2, 9), m = int(r, 1, 6), c = int(r, 2, 40), k = 2 * p * m, X = m === 1 ? 'x' : `x^{1/${m}}`, C = `${c} \\cdot ${k}^{${p}}`;
        return orderQ(`$${INF} \\frac{${c}(\\ln x)^{${p}}}{${X}} = 0$.`, [
          `For $x \\ge 1$ put $u = \\frac{\\ln x}{${k}} \\ge 0$. The graph of $e^u$ lies above its tangent $1 + u$, so $e^u > u$.`, `Since $e^u = x^{1/${k}}$, this says $\\ln x < ${k}\\,x^{1/${k}}$.`, `Both sides are at least 0, so raise them to the power $${p}$: $(\\ln x)^{${p}} < ${k}^{${p}}x^{1/${2 * m}}$.`, `Multiply by $${c}$ and divide by $${X}$: $0 \\le \\frac{${c}(\\ln x)^{${p}}}{${X}} < \\frac{${C}}{x^{1/${2 * m}}}$.`, 'The outer two tend to 0 as $x \\to \\infty$, so the squeeze theorem finishes the proof.'], ['One picture does all the work: an exponential lies above its tangent line.', `Applying it to a small fraction of $\\ln x$ shows that $\\ln x$ is beaten by a tiny power of $x$, however small.`, 'The constant is enormous, but it is a constant.'], { data: { p, m } });
      }],
      [1900, 120, (r) => {
        const p = int(r, 2, 60), a = pick(r, ['2', '3', '5', '7', '1.1', '1.01', '1.5', '1.2', '1.05', '10']);
        return orderQ(`$${INF} \\frac{x^{${p}}}{${a}^x} = 0$.`, [
          `For $x \\ge 1$ put $u = \\frac12\\ln x \\ge 0$. Since $e^u > u$, we get $\\sqrt x > \\frac12\\ln x$, that is $\\ln x < 2\\sqrt x$.`, 'Hence $0 \\le \\frac{\\ln x}{x} < \\frac{2}{\\sqrt x}$, and by the squeeze theorem $\\frac{\\ln x}{x} \\to 0$.', `Now take logarithms of the ratio in the claim and use that limit: $\\ln\\frac{x^{${p}}}{${a}^x} = x\\left(${p} \\cdot \\frac{\\ln x}{x} - \\ln ${a}\\right)$, and the bracket tends to $-\\ln ${a}$.`, `That number is negative because $${a} > 1$, and the factor $x$ grows without bound, so the logarithm of the ratio tends to $-\\infty$.`, 'The ratio is $e$ raised to that logarithm, so it tends to 0.'], ['Logarithms turn a power into a multiple of $\\ln x$ and an exponential into a straight line.', 'On that scale the race is between a logarithm and a line, and the line wins whatever its slope, as long as it is positive.']);
      }],
    ] },
  ],
};
