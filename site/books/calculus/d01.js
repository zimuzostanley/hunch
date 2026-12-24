// Chapter 1, deeper: reading speed graphs as distance, the logic of "speed at an instant", and building the rectangle sum.
import { fr, int, pick, round } from './lib.js';
import { flawQ, join, orderQ, pickQ, plotOf, times } from './dk.js';

const area = (pts, a, b) => { let s = 0; for (let i = 1; i < pts.length; i++) { const [p, u] = pts[i - 1], [q, w] = pts[i], lo = Math.max(a, p), hi = Math.min(b, q); if (hi > lo) { const at = (t) => u + ((w - u) * (t - p)) / (q - p); s += ((at(lo) + at(hi)) / 2) * (hi - lo); } } return s; };

export default {
  1: [
    { id: 'speed-graphs', name: 'Distance from a speed graph', lesson: '1.1', rungs: [
      [1100, 50, (r) => {
        const T = 6, v = Array.from({ length: T + 1 }, () => int(r, 0, 8)), a = int(r, 0, 3), b = a + int(r, 2, 3), pts = v.map((y, t) => [t, y]), d = area(pts, a, b); if (v.slice(a, b + 1).every((y) => y === v[a])) return null;
        return { kind: 'num', ask: `The plot shows a cyclist's speed in m/s against time in seconds; it is made of straight pieces joining whole-number points. How far does the cyclist travel between $t = ${a}$ and $t = ${b}$?`, answer: d, unit: 'm', show: plotOf([pts], [0, T], [0, 9]),
          steps: ['Distance is speed times time, added slice by slice: the area under the speed graph.', `Each one-second piece is a trapezium: average its two end speeds. They are $${v.slice(a, b + 1).join(',\\ ')}$.`, `$${Array.from({ length: b - a }, (_, i) => `\\tfrac{${v[a + i]}+${v[a + i + 1]}}{2}`).join(' + ')} = ${d}$ m.`] };
      }],
      [1500, 80, (r) => {
        const A = int(r, 1, 8), p = int(r, 1, 4), q = p + int(r, 1, 3), B = int(r, 1, 6), T = q + int(r, 1, 3), pts = [[0, A], [p, 0], [q, -B], [T, -B]], up = (A * p) / 2, down = (B * (q - p)) / 2 + B * (T - q);
        return { kind: 'nums', ask: `The plot shows the velocity of a lift in m/s (up is positive) against time in seconds, made of straight pieces. Over the whole $${T}$ seconds, find its change in height and the total distance it moves.`, fields: [{ label: 'Change in height (m)', answer: up - down }, { label: 'Total distance (m)', answer: up + down }], show: plotOf([pts], [0, T], [-B - 1, A + 1]),
          steps: [`Above the axis the lift rises: a triangle of area $\\tfrac12 \\times ${p} \\times ${A} = ${up}$.`, `Below the axis it falls: a triangle of $${(B * (q - p)) / 2}$ and a rectangle of $${B * (T - q)}$, together $${down}$.`, `Change in height counts area below the axis as negative: $${up} - ${down} = ${up - down}$ m.`, `Total distance counts every piece as positive: $${up} + ${down} = ${up + down}$ m. Signed area gives net change; area of $|v|$ gives distance.`] };
      }],
      [1750, 110, (r) => {
        const k = int(r, 2, 4), v = Array.from({ length: k }, () => int(r, 1, 9)), pts = [...v.map((y, t) => [t, y]), [k, 0]], P = area(pts, 0, k), B = pick(r, [1, 2, 3, 4, 5, 6, 8].filter((x) => (4 * P) % x === 0 && x < 2 * P)), flat = (2 * P - B) / (2 * B), back = k + 1 + flat; if (!B || back > 14 || back !== Math.round(back * 4) / 4) return null;
        const end = Math.floor(back) + 1; if ((end - back) * B >= P) return null; pts.push([k + 1, -B], [end, -B]);
        return { kind: 'nums', ask: 'The plot shows the velocity of a shuttle on a straight track in m/s against time in seconds, made of straight pieces. When is it farthest from where it started, and when is it back there?', fields: [{ label: 'Farthest at t =', answer: k }, { label: 'Back at t =', answer: back }], show: plotOf([pts], [0, end], [-B - 1, Math.max(...v) + 1]),
          steps: [`While the velocity is positive the shuttle is still moving away, so it is farthest when the graph crosses the axis: $t = ${k}$.`, `By then it has gone the area above the axis: $${P}$ m.`, `It is back when the area below the axis matches that. The first second below the axis gives $\\tfrac12 \\times ${B} = ${B / 2}$ m.`, `The remaining $${P - B / 2}$ m at $${B}$ m/s takes $${flat}$ s, so it is back at $t = ${k + 1} + ${flat} = ${back}$.`, `Afterwards it goes on to the other side, but by $t = ${end}$ only $${(end - back) * B}$ m, which is less than $${P}$ m.`] };
      }],
    ] },
    { id: 'instant-reasoning', name: 'The logic of speed at an instant', lesson: 10, rungs: [
      [1250, 70, (r) => {
        const c = int(r, 2, 9), b = int(r, 0, 9), a = int(r, 1, 9), s = join(`${c}t^2`, times(b, 't')), v = 2 * c * a + b, tail = b ? ` + ${b}h` : '';
        const lines = [`The average speed over $[${a}, ${a}+h]$ is $\\frac{s(${a}+h) - s(${a})}{h}$, for any $h \\ne 0$.`, `Expanding, $s(${a}+h) - s(${a}) = ${c}(${2 * a}h + h^2)${tail}$.`, `Dividing by $h$, which is not 0, the average speed is $${v} + ${c}h$.`, `As $h \\to 0$ this heads to $${v}$, so the speed at the instant $t = ${a}$ is $${v}$.`];
        return flawQ(r, { claim: `An object is $s(t) = ${s}$ metres along a track after $t$ seconds. Its speed at the instant $t = ${a}$ is found below.`, lines, data: { c, b, a },
          faults: [
            { at: 1, line: `Expanding, $s(${a}+h) - s(${a}) = ${c}(${a}h + h^2)${tail}$.`, then: [`Dividing by $h$, which is not 0, the average speed is $${c * a + b} + ${c}h$.`, `As $h \\to 0$ this heads to $${c * a + b}$, so the speed at the instant $t = ${a}$ is $${c * a + b}$.`], why: `$(${a}+h)^2 - ${a}^2$ is $${2 * a}h + h^2$: the cross term appears twice`, fix: `The line should read $${c}(${2 * a}h + h^2)${tail}$, which leads to $${v}$.` },
            { at: 2, line: `Now put $h = 0$: the top is $0$, so the average speed is $0$.`, then: [`So the speed at the instant $t = ${a}$ is $0$.`], why: 'At $h = 0$ the fraction is $\\frac{0}{0}$, which has no value', fix: `Cancel $h$ first, while $h \\ne 0$: the average speed is $${v} + ${c}h$, and only then ask where it heads.` },
            { at: 2, line: `Dividing by $h$, which is not 0, the average speed is $${v} + ${c}$.`, then: [`This does not depend on $h$, so the speed at the instant $t = ${a}$ is $${v + c}$.`], why: `$\\frac{${c}h^2}{h}$ is $${c}h$, not $${c}$`, fix: `The average speed is $${v} + ${c}h$, which heads to $${v}$.` },
            { at: 3, line: `As $h \\to 0$ this heads to $${v + c}$, so the speed at the instant $t = ${a}$ is $${v + c}$.`, why: `As $h$ shrinks, $${c}h$ shrinks to 0, so $${v} + ${c}h$ heads to $${v}$`, fix: `The speed at the instant is $${v}$.` },
          ],
          decoys: ['Dividing by $h$ is not allowed when $h$ is going to tend to 0', 'A limit is the value at $h = 0$, and that was never worked out', 'An average over an interval says nothing about one instant', 'The step $h$ must be positive', 'The average has to be halved','The interval should have been $[' + a + '-h, ' + a + ']$'] });
      }],
      [1650, 80, (r) => {
        const k = int(r, 1, 3), d = [int(r, 1, 6)]; for (let i = 1; i < 5; i++) d.push(d[i - 1] + int(r, 1, 6)); const s = [int(r, 0, 9)]; for (const x of d) s.push(s.at(-1) + x);
        return { kind: 'nums', ask: `A sprinter's position is recorded each second (table, in metres). The sprinter never slows down during the run. Between which two values must the speed at the instant $t = ${k}$ lie?`, fields: [{ label: 'At least (m/s)', answer: d[k - 1] }, { label: 'At most (m/s)', answer: d[k] }], show: { table: { head: ['$t$', ...s.map((_, t) => `${t}`)], rows: [['$s$', ...s.map(String)]] } },
          steps: [`A table gives only average speeds. Over $[${k - 1}, ${k}]$ the average is $${s[k]} - ${s[k - 1]} = ${d[k - 1]}$ m/s; over $[${k}, ${k + 1}]$ it is $${d[k]}$ m/s.`, `The speed never falls, so throughout $[${k - 1}, ${k}]$ it is at most the speed at $t = ${k}$. An average cannot exceed the largest value, so the speed at $t = ${k}$ is at least $${d[k - 1]}$.`, `In the same way it is at most the average over the next second, $${d[k]}$.`, 'No finite table can do better: an instantaneous speed needs the limit of averages over shrinking intervals.'] };
      }],
      [1900, 120, (r) => {
        const c = int(r, 1, 8), b = int(r, 0, 8), a = int(r, 1, 8), cubic = r() < 0.5, sym = r() < 0.55, s = join(times(c, cubic ? 't^3' : 't^2'), times(b, 't')), iv = sym ? `[${a}-h, ${a}+h]` : `[${a}, ${a}+h]`;
        const X = (k, p) => (k === 0 ? '' : `${k === 1 ? '' : k}h${p > 1 ? `^${p}` : ''}`), opts = { zero: '0', ch: X(c, 1), ch2: X(c, 2), fwd3: `${X(3 * c * a, 1)} + ${X(c, 2)}`, two: X(2 * c, 1), sq3: X(3 * c, 2) };
        const right = cubic ? (sym ? opts.ch2 : opts.fwd3) : sym ? opts.zero : opts.ch;
        return pickQ(r, `An object is $s(t) = ${s}$ metres along a track after $t$ seconds. For $h > 0$, by how much does its average speed over $${iv}$ exceed its speed at the instant $t = ${a}$? Work from the difference quotient.`, `$${right}$`, Object.values(opts).filter((x) => x !== right).map((x) => `$${x}$`),
          [cubic ? `$(${a}+h)^3 - ${a}^3 = ${3 * a * a}h + ${3 * a}h^2 + h^3$, so the average speed over $[${a}, ${a}+h]$ is $${3 * c * a * a + b} + ${3 * c * a}h + ${c === 1 ? '' : c}h^2$.` : `$(${a}+h)^2 - ${a}^2 = ${2 * a}h + h^2$, so the average speed over $[${a}, ${a}+h]$ is $${2 * c * a + b} + ${c === 1 ? '' : c}h$.`,
            `Let $h \\to 0$: the speed at the instant is $${(cubic ? 3 * c * a * a : 2 * c * a) + b}$.`,
            sym ? `Over $${iv}$, subtract the same expansion with $-h$ and divide by $2h$: the odd powers of $h$ in the difference survive and the even ones cancel.` : 'The excess is everything in the average that still carries an $h$.',
            `The excess is $${right}$.${sym && !cubic ? ' For a quadratic, the average over an interval is exactly the speed at its midpoint.' : sym ? ' A centred interval removes the error of order $h$, leaving only $h^2$.' : ''}`], { data: { c, b, a, cubic, sym } });
      }],
    ] },
    { id: 'sum-derivation', name: 'Build the rectangle sum', lesson: '1.1', rungs: [
      [1400, 90, (r) => {
        const c = int(r, 1, 12), d = int(r, 0, 9), T = int(r, 1, 6), right = r() < 0.5, v = join(times(c, 't'), d || ''), k = right ? 'k' : '(k-1)', main = fr(c * T * T, 2), sign = right ? '+' : '-', flat = d ? ` + ${d * T}` : '', lim = fr(c * T * T + 2 * d * T, 2);
        return orderQ(`The area under $v(t) = ${v}$ from $t = 0$ to $t = ${T}$ is $${lim}$, using $n$ rectangles as tall as the graph at their ${right ? 'right' : 'left'}-hand edges.`, [
          `Each slice is $\\frac{${T}}{n}$ wide, and slice $k$ has its ${right ? 'right' : 'left'}-hand edge at $t = \\frac{${T === 1 ? '' : T}${k}}{n}$.`,
          `So rectangle $k$ has area $\\left(${c === 1 ? '' : `${c} \\cdot `}\\frac{${T === 1 ? '' : T}${k}}{n}${d ? ` + ${d}` : ''}\\right) \\cdot \\frac{${T}}{n}$.`,
          `Adding all $n$ of them gives $\\frac{${c * T * T}}{n^2} \\sum_{k=1}^{n} ${k}${flat}$.`,
          `Since $\\sum_{k=1}^{n} ${k} = \\frac{n(n ${sign} 1)}{2}$, the total is $${main}\\left(1 ${sign} \\frac{1}{n}\\right)${flat}$.`,
          `As $n \\to \\infty$ the $\\frac{1}{n}$ dies away, leaving $${lim}$.`],
        ['Start with one slice: its width and where its edge is.', 'Height times width gives one rectangle; then add them, pulling out what does not depend on $k$.', `The sum of the first whole numbers turns the total into a formula in $n$, and only then can $n$ grow. The ${right ? 'right' : 'left'}-hand sum is ${right ? 'above' : 'below'} the true area for every $n$, by exactly $${main} \\cdot \\frac1n$.`], { data: { c, d, T, right } });
      }],
    ] },
  ],
};
