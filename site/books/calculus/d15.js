// Chapter 15, deeper: when the theorem applies, what it forces, and arguments built on it.
import { bare, clean, fr, int, nonzero, off, par, pick, plus, poly, round, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ, xm } from './dk.js';

const S = (x) => (x < 0 ? '-' : '+'), A = Math.abs, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), U = (a) => (a ? `(${xm(a)})` : 'x');
const VERDICT = ['Yes, and it even has a derivative at both ends', 'Yes: there is no derivative at one end, but that is allowed', 'No: $f$ is not continuous on the whole interval', 'No: $f$ is continuous, but it has no derivative at a point inside'];
/** The least number of turning points in a list of heights. */
const turns = (v) => { let n = 0, d = 0; for (let i = 1; i < v.length; i++) { const s = Math.sign(v[i] - v[i - 1]); if (s && d && s !== d) n++; if (!s) n++; d = s || 0; } return n; };

export default {
  15: [
    { id: 'when-mvt-applies', name: 'When the mean value theorem applies', lesson: 15, rungs: [
      [1200, 45, (r) => {
        const kind = int(r, 0, 3), a = int(r, -6, 6), w = int(r, 1, 5), v = int(r, 1, 5), k = nonzero(r, -6, 6), c = int(r, -9, 9), u = U(a), C = (s) => plus(s, term(c));
        const [f, lo, hi, why] = [
          () => [pick(r, [C(`${K(k)}|${xm(a)}|^3`), C(`${K(k)}${u}|${xm(a)}|`), C(`\\frac{${k}}{${u}^2 + 1}`)]), a - w, a + v, 'It is unbroken, and it has a slope at every point inside. A modulus makes no corner where the graph arrives flat.'], () => { const s = r() < 0.5; return s ? [C(`${K(k)}\\sqrt{${xm(a)}}`), a, a + v * v, `At $x = ${a}$ the tangent is vertical, but the theorem asks for a derivative only strictly inside the interval.`] : [C(`${K(k)}\\sqrt{${a} - x}`.replace('{0 - x}', '{-x}')), a - v * v, a, `At $x = ${a}$ the tangent is vertical, but the theorem asks for a derivative only strictly inside the interval.`]; },
          () => [pick(r, [C(`\\frac{${k}}{${xm(a)}}`), C(`\\frac{${k}}{${u}^2}`), C(`${K(k)}\\frac{|${xm(a)}|}{${xm(a)}}`)]), a - w, a + v, `$f$ has no value at $x = ${a}$, which lies inside, and no value there would mend the graph.`], () => [pick(r, [C(`${K(k)}|${xm(a)}|`), C(`${K(k)}|${xm(a)}|^{2/3}`), C(`${K(k)}\\sqrt{|${xm(a)}|}`)]), a - w, a + v, `The graph is unbroken, but at $x = ${a}$, inside the interval, the slopes from the two sides do not agree on one number.`],
        ][kind]();
        return pickQ(r, `Can the Mean Value Theorem be applied to $f(x) = ${f}$ on $[${lo}, ${hi}]$?`, VERDICT[kind], shuffle(r, VERDICT), [why, 'The conditions are: continuous on the closed interval, and a derivative at every point strictly inside.', kind > 1 ? 'A point with the average slope may still happen to exist. The theorem just makes no promise.' : 'So some point inside has the average slope.']);
      }],
      [1450, 60, (r) => {
        const n = pick(r, [6, 7, 8]), v = Array.from({ length: n }, () => int(r, -9, 9)); if (v.some((x, i) => i && x === v[i - 1])) return null; const t = turns(v); if (t < 1) return null;
        return { kind: 'num', ask: `$f$ has a derivative everywhere, and the table gives some of its values. At least how many solutions must $f'(x) = 0$ have?`, show: { table: { head: ['$x$', '$f(x)$'], rows: v.map((y, i) => [i, y]) } }, answer: t, steps: [
          `Between two table entries the Mean Value Theorem gives a point with the average slope. Going down the table those slopes have signs ${v.slice(1).map((y, i) => (y > v[i] ? '+' : '−')).join(' ')}.`, `Where the sign switches, the highest or lowest point between those entries lies strictly inside, and the slope there is 0.`, `There are ${t} switch${t === 1 ? '' : 'es'}, in separate places, so at least ${t} solution${t === 1 ? '' : 's'}. A graph that only turns when it has to shows that ${t} can be enough.`] };
      }],
      [1700, 90, (r) => {
        const n = pick(r, [5, 6, 7]), m = nonzero(r, -4, 4), v = Array.from({ length: n }, () => int(r, -12, 12)), g = v.map((y, i) => y - m * i); if (g.some((x, i) => i && x === g[i - 1])) return null; const t = turns(g); if (t < 1 || t === turns(v)) return null;
        return { kind: 'num', ask: `$f$ has a derivative everywhere, and the table gives some of its values. At least how many solutions must $f'(x) = ${m}$ have?`, show: { table: { head: ['$x$', '$f(x)$'], rows: v.map((y, i) => [i, y]) } }, answer: t, steps: [
          `Tilt the picture: let $g(x) = f(x) ${S(-m)} ${A(m) === 1 ? '' : A(m)}x$. Then $f'(x) = ${m}$ exactly where $g'(x) = 0$.`, `The values of $g$ are $${g.join(', ')}$.`, `They change direction ${t} time${t === 1 ? '' : 's'}, and each change forces a level point of $g$ in its own place.`, `So at least ${t}. This is the same tilt that turns Rolle's theorem into the Mean Value Theorem.`] };
      }],
    ] },
    { id: 'slopes-to-values', name: 'From slopes to values', lesson: '15.1', rungs: [
      [1450, 60, (r) => {
        const a = int(r, 2, 50), d = int(r, 1, 15), b = a + d, k = int(r, 1, 20); if (!clean(k * d, b) || !clean(k * d, a)) return null;
        return { kind: 'nums', ask: `Use the Mean Value Theorem on $f(x) = ${K(k)}\\ln x$ to trap $${K(k)}\\ln ${b} - ${K(k)}\\ln ${a}$ between two numbers, from the slopes at the two ends.`, fields: [{ label: 'Lower', answer: round((k * d) / b, 6), near: 0.002 }, { label: 'Upper', answer: round((k * d) / a, 6), near: 0.002 }], steps: [
          `The change is $f'(c) \\times ${d} = \\frac{${k * d}}{c}$ for some $c$ between $${a}$ and $${b}$.`, `$\\frac1c$ falls as $c$ grows, so it lies between $\\frac{1}{${b}}$ and $\\frac{1}{${a}}$.`, `So the change is between $${fr(k * d, b)}$ and $${fr(k * d, a)}$.`, '$c$ was never found. Knowing which interval it lies in was enough.'] };
      }],
      [1550, 60, (r) => {
        const a = int(r, -6, 6), m = nonzero(r, -7, 7), p = a - int(r, 1, 6), q = a + int(r, 1, 6), same = r() < 0.35, cont = r() < 0.5, x2 = same ? a + int(r, 7, 12) : q, x1 = same ? q : p, y1 = int(r, -12, 12), y2 = y1 + m * (x2 - x1), sure = same || cont;
        const right = sure ? `It must be $${y2}$` : 'It could be any number', dom = cont ? `continuous everywhere, and $f'(x) = ${m}$ for every $x \\ne ${a}$` : `defined for every $x \\ne ${a}$ only, and $f'(x) = ${m}$ at each of those`;
        return pickQ(r, `$f$ is ${dom}. Also $f(${x1}) = ${y1}$. What can be said about $f(${x2})$?`, right, [`It must be $${y2}$`, 'It could be any number', `It must be $${y1}$`, `It is $${y2}$ or $${y1 - m * (x2 - x1)}$`, 'No such $f$ exists'], [
          same ? `$${x1}$ and $${x2}$ are on the same side of $${a}$, so the whole interval between them is in play.` : cont ? `Continuity ties the two sides together at $${a}$. Go from $${x1}$ to $${a}$, then from $${a}$ to $${x2}$: the theorem allows a missing derivative at an end.` : `The interval from $${x1}$ to $${x2}$ has a hole at $${a}$. The theorem needs an unbroken interval, so it says nothing across the hole.`,
          sure ? `The change is $${m} \\times ${x2 - x1} = ${m * (x2 - x1)}$, so $f(${x2}) = ${y2}$.` : `The right-hand piece is a line of slope $${m}$ at any height you like.`]);
      }],
      [1800, 100, (r) => {
        const q = pick(r, [0.5, 0.2, 0.1, 0.25, 0.4, 0.8, 0.75]), d = pick(r, [1, 2, 3, 4, 5, 6, 8, 10, 12, 0.5, 0.3]), n = int(r, 1, 6), B = (q ** n * d) / (1 - q); if (A(B * 1e5 - Math.round(B * 1e5)) > 1e-6 || B < 1e-4) return null; const x0 = int(r, -9, 9), x1 = round(x0 + pick(r, [-1, 1]) * d, 2);
        return { kind: 'num', ask: `$|g'(x)| \\le ${q}$ for all $x$, and $g(p) = p$. Start at $x_0 = ${x0}$ and repeat $x_{n+1} = g(x_n)$. You find $x_1 = ${x1}$. What is the largest possible value of $|x_{${n}} - p|$? Give 3 significant figures if it does not end sooner.`, answer: round(B, 7), near: B * 0.0055, steps: [
          `By the Mean Value Theorem $|g(x) - g(p)| \\le ${q}|x - p|$, so every step multiplies the distance to $p$ by at most $${q}$.`, `The first distance $D = |x_0 - p|$ is not given, but $D \\le |x_0 - x_1| + |x_1 - p| \\le ${d} + ${q}D$. So $D \\le \\frac{${d}}{1 - ${q}} = ${round(d / (1 - q), 5)}$.`, `After ${n} step${n === 1 ? '' : 's'} the distance is at most $${q}^{${n}} \\times ${round(d / (1 - q), 5)} = ${round(B, 6)}$.`, `A straight line of slope $${q}$ reaches it. One step tells you in advance how good every later one will be.`] };
      }],
    ] },
    { id: 'mvt-arguments', name: 'Arguments from the mean value theorem', lesson: 15, rungs: [
      [1500, 90, (r) => {
        const b = int(r, 2, 40), k = int(r, 1, 9);
        if (r() < 0.55) return orderQ(`$${K(k)}\\ln x \\le ${k === 1 ? `\\frac{x}{${b}}` : `\\frac{${k}x}{${b}}`} + ${K(k)}\\ln ${b} - ${k}$ for every $x > 0$.`, [`Let $g(x)$ be the right side minus the left side.`, `Then $g'(x) = \\frac{${k}}{${b}} - \\frac{${k}}{x} = \\frac{${k}(x - ${b})}{${b}x}$.`, `So $g' < 0$ on $(0, ${b})$ and $g' > 0$ after $${b}$.`, `By the Mean Value Theorem $g$ falls until $x = ${b}$ and rises from there, so its least value is $g(${b})$.`, `$g(${b}) = ${k} + ${K(k)}\\ln ${b} - ${k} - ${K(k)}\\ln ${b} = 0$, so $g(x) \\ge 0$ everywhere, which is the claim.`], [`The right side is the tangent to $${K(k)}\\ln x$ at $${b}$, so this says the curve never rises above that tangent.`, 'One function, one sign, one starting value: the pattern proves most inequalities of this kind.']);
        const m = int(r, 2, 40), c = int(r, 0, 9);
        return orderQ(`$${c ? `${c} + ` : ''}e^{${m}x} \\ge ${c + 1} + ${m}x$ for every $x$.`, [`Let $g(x) = e^{${m}x} - 1 - ${m}x$, which is the left side minus the right side.`, `Then $g'(x) = ${m}(e^{${m}x} - 1)$.`, 'This is negative for $x < 0$ and positive for $x > 0$.', 'By the Mean Value Theorem $g$ falls until $x = 0$ and rises from there, so its least value is $g(0)$.', '$g(0) = 0$, so $g(x) \\ge 0$ everywhere, which is the claim.'], ['The curve lies above its tangent at 0.', 'The sign of a slope is a fact about points; the Mean Value Theorem turns it into a fact about heights.']);
      }],
      [1650, 90, (r) => {
        const n = pick(r, [3, 5, 7, 9]), k = int(r, 1, 30), h = int(r, 1, 4), c = int(r, 1, Math.min(200, h ** n + k * h - 1)), F = poly([1, ...Array(n - 2).fill(0), k, -c]);
        return orderQ(`The equation $${F} = 0$ has exactly one real solution.`, [`Let $f(x)$ be the left side. $f(0) = -${c} < 0$ and $f(${h}) = ${h ** n + k * h - c} > 0$.`, `$f$ is continuous, so by the Intermediate Value Theorem it is 0 somewhere between 0 and $${h}$. There is at least one solution.`, 'Now suppose there were two different solutions.', `$f$ would be 0 at both, so by Rolle's theorem $f'$ would be 0 at some point between them.`, `But $f'(x) = ${n}x^{${n - 1}} + ${k} \\ge ${k} > 0$ for every $x$. So there cannot be two.`], ['Existence and uniqueness are separate jobs, done by different theorems.', 'Rolle reads: between two zeros of $f$ lies a zero of $f\'$. A slope that is never 0 allows at most one zero.']);
      }],
      [1750, 110, (r) => {
        const decoys = ['The Mean Value Theorem needs $f$ to be a polynomial', 'The point $c$ has to be found before it can be used', 'A derivative cannot be compared with a number', 'The Mean Value Theorem works only when both ends have the same height'], a = int(r, -5, 5), d = int(r, 1, 8), b = a + d, kind = int(r, 0, 1);
        if (kind === 0) { const [p, m] = [nonzero(r, -9, 9), nonzero(r, -9, 9)], one = (n, v) => `By the Mean Value Theorem there is a point in $(${a}, ${b})$ where $${n}' = \\frac{${v}}{${d}}$.`;
          return flawQ(r, { claim: `$f$ and $g$ have derivatives everywhere. From $${a}$ to $${b}$ $f$ changes by $${p}$ and $g$ by $${m}$. So at some $c$ between, $${K(m)}f'(c) = ${K(p)}g'(c)$.`, lines: [`Let $h(x) = ${K(m)}f(x) ${S(-p)} ${K(A(p))}g(x)$.`, `From $${a}$ to $${b}$ it changes by $${par(m)} \\cdot ${par(p)} - ${par(p)} \\cdot ${par(m)} = 0$, so $h(${a}) = h(${b})$.`, `By Rolle's theorem $h'(c) = 0$ for some $c$ in $(${a}, ${b})$.`, `At that $c$, $${K(m)}f'(c) = ${K(p)}g'(c)$.`], sound: 0.3, decoys, faults: [
            { at: 2, all: [one('f', p), one('g', m), `At this point $c$ both hold, so $f'(c) = \\frac{${p}}{${d}}$ and $g'(c) = \\frac{${m}}{${d}}$.`, `So $${K(m)}f'(c) = \\frac{${p * m}}{${d}} = ${K(p)}g'(c)$.`], why: 'The two points need not be the same one', fix: "Each use of the theorem brings its own point. Cauchy's proof uses one function, $h$, so that there is only one point." },
            { at: 1, line: `From $${a}$ to $${b}$ it changes by $${par(m)} \\cdot ${par(p)} + ${par(p)} \\cdot ${par(m)} = ${2 * m * p}$.`, then: ["This is not 0, but $h$ is differentiable, so by Rolle's theorem $h'(c) = 0$ for some $c$.", `At that $c$, $${K(m)}f'(c) = ${K(p)}g'(c)$.`], why: 'The change in the second part of $h$ has been given the wrong sign', fix: 'The changes cancel, and that is exactly why $h$ was chosen.' }] }); }
        const m = int(r, 1, 9), p = int(r, -9, 9);
        return flawQ(r, { claim: `$f$ has a derivative everywhere, $f(${a}) = ${p}$, and $f'(x) \\ge ${m}$ for all $x > ${a}$. A bound for $f(${b})$.`, lines: [`Apply the Mean Value Theorem on $[${a}, ${b}]$: $f(${b}) - f(${a}) = ${d}f'(c)$ for some $c$ inside.`, `Since $c > ${a}$, $f'(c) \\ge ${m}$.`, `So $f(${b}) - f(${a}) \\ge ${d * m}$.`, `Hence $f(${b}) \\ge ${p + d * m}$.`], sound: 0.25, decoys, faults: [
          { at: 1, line: `Since $c$ is the point where the slope is least, $f'(c) = ${m}$.`, then: [`So $f(${b}) - f(${a}) = ${d * m}$.`, `Hence $f(${b}) = ${p + d * m}$.`], why: '$c$ is some point where the slope is the average, not a point we may choose', fix: `All that is known is $f'(c) \\ge ${m}$, which gives $f(${b}) \\ge ${p + d * m}$.` },
          { at: 0, line: `Apply the Mean Value Theorem on $[${a}, ${b}]$: $f(${b}) - f(${a}) = f'(c)$ for some $c$ inside.`, then: [`Since $c > ${a}$, $f'(c) \\ge ${m}$.`, `So $f(${b}) - f(${a}) \\ge ${m}$.`, `Hence $f(${b}) \\ge ${p + m}$.`], why: 'The width of the interval has been left out', fix: `The average slope is the change divided by $${d}$, so the change is $${d}f'(c)$.` }].slice(0, d === 1 ? 1 : 2) });
      }],
      [1900, 120, (r) => {
        const a = int(r, -6, 6), d = int(r, 1, 7), b = a + d, p = int(r, -9, 9), m = nonzero(r, -9, 9), q = p + m * d, L = `${p} ${S(m)} ${A(m) === 1 ? '' : A(m)}${U(a)}`;
        return orderQ(`If $f$ is continuous on $[${a}, ${b}]$ with a derivative inside, $f(${a}) = ${p}$ and $f(${b}) = ${q}$, then $f'(c) = ${m}$ for some $c$ inside.`, [
          `Let $g(x) = f(x) - (${L})$, the gap between the graph and the chord. Then $g(${a}) = g(${b}) = 0$.`, `$g$ is continuous on $[${a}, ${b}]$, so it has a greatest and a least value there.`, 'If both of these are 0, then $g$ is constant and any $c$ inside will do. Otherwise one of them is not 0, and is reached at a point $c$ that is not an end.', `There $g'(c)$ exists. The slopes of chords from $c$ have one sign on the left and the other on the right, so their common limit $g'(c)$ is 0.`, `Since $g'(x) = f'(x) ${S(-m)} ${A(m)}$, this says $f'(c) = ${m}$.`], ['This is the whole chain in one place: a greatest value exists, it cannot be at an end, and at the top the slope is 0.', 'Take away continuity at the ends and the second line fails; take away a derivative inside and the fourth one does.']);
      }],
    ] },
  ],
};
