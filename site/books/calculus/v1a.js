import { choices, choose, fact, frac, gcd, int, nonzero, pick, poly, round, sample, shuffle, TIDY, once, tidyTex, num, nums, red, tidy, ratio, clean, sg, co, pw, term, plus, off, bare, par, cases, fr, lim, P, D, mul, roots, sum, TRIPLES, triple, curve, distinct, several, inOrder, DX, int_, vec } from './lib.js';

export default [
  { n: 1, title: 'What calculus is really about', skills: [
    { id: 'average-to-instant', name: 'From average speed to speed right now', rungs: [
      [1200, 45, (r) => {
        const a = int(r, 2, 9), b = int(r, 1, 9), c = int(r, 0, 9), T = int(r, 1, 9);
        return nums(`An object is $s(t) = ${poly([a, b, c], 't')}$ metres along a track after $t$ seconds. Its average speed over $[${T}, ${T}+h]$ simplifies to $p + qh$. Find $p$ and $q$.`, [['p', 2 * a * T + b], ['q', a]],
          [`$s(${T}+h) - s(${T}) = ${a}(${2 * T}h + h^2) + ${co(b)}h$`, `Divide by $h$: $${2 * a * T + b} + ${a}h$`, `So $p = ${2 * a * T + b}$, the speed at the instant $t = ${T}$, and $q = ${a}$`]);
      }],
      [1550, 90, (r) => {
        const a = int(r, 1, 5), b = int(r, 1, 12), T = int(r, 1, 6), h = int(r, 1, 6), gap = a * (3 * T * h + h * h);
        return num(`An object is $s(t) = ${poly([a, 0, b, 0], 't')}$ metres along a track after $t$ seconds. Its average speed over $[${T}, ${T}+h]$, with $h > 0$, is ${gap} m/s more than its speed at the instant $t = ${T}$. Find $h$.`, h,
          [`Average speed: $\\frac{s(${T}+h)-s(${T})}{h} = ${3 * a * T * T + b} + ${3 * a * T}h + ${co(a)}h^2$`, `Let $h \\to 0$: the speed at $t = ${T}$ is $${3 * a * T * T + b}$`, `So $${co(a)}h^2 + ${3 * a * T}h = ${gap}$, which gives $h = ${h}$ (the other root is negative)`]);
      }],
    ] },
    { id: 'rectangle-sums', name: 'Area from thin rectangles', rungs: [
      [1300, 70, (r) => {
        const m = int(r, 1, 6), c = int(r, 0, 8), w = pick(r, [0.5, 1, 2]), n = int(r, 4, 20), b = w * n, ans = m * w * w * n * (n + 1) / 2 + c * b;
        return num(`The area under $y = ${poly([m, c])}$ from $x = 0$ to $x = ${b}$ is estimated with ${n} rectangles of equal width, each as tall as the line at its right-hand edge. What is the total area of the rectangles?`, ans,
          [`Each width is $${w}$, and the heights are $${m}(${w}k)${c ? sg(c) : ''}$ for $k = 1, \\dots, ${n}$`, `The $k$s add to $\\frac{${n} \\times ${n + 1}}{2} = ${n * (n + 1) / 2}$, so the heights add to $${m * w * n * (n + 1) / 2 + c * n}$`, `Times $${w}$: $${ans}$. The true area is $${m * b * b / 2 + c * b}$`]);
      }],
    [1600, 80, (r) => {
        const a = int(r, 1, 6), c = int(r, 0, 9), p = int(r, 0, 3), q = p + int(r, 1, 4), e = pick(r, [0.1, 0.2, 0.5, 0.05, 0.3, 0.7]), rise = a * (q * q - p * p), n = Math.floor(rise * (q - p) / e + 1e-9) + 1;
        return num(`$f(x) = ${poly([a, 0, c])}$ is increasing on $[${p}, ${q}]$, so the true area lies between the left-endpoint and right-endpoint sums. With $n$ equal rectangles, what is the smallest $n$ for which those two sums differ by less than ${e}?`, n,
          ['The two sums share every rectangle except the first left one and the last right one', `So they differ by $(f(${q}) - f(${p})) \\times \\frac{${q - p}}{n} = \\frac{${rise * (q - p)}}{n}$`, `$\\frac{${rise * (q - p)}}{n} < ${e}$ needs $n > ${round(rise * (q - p) / e, 2)}$, so $n = ${n}$`]);
      }],
    ] },
  ] },
  { n: 2, title: 'Functions: the language of change', skills: [
    { id: 'natural-domain', name: 'The natural domain', rungs: [
      [1350, 60, (r) => {
        const p = int(r, -9, 3), q = p + int(r, 3, 12), c = int(r, p - 2, q + 2), out = c >= p && c <= q ? 1 : 0;
        return num(`How many integers are in the natural domain of $f(x) = \\frac{\\sqrt{${poly([-1, p + q, -p * q])}}}{${bare(c)}}$?`, q - p + 1 - out,
          [`Under the root: $${off(p)}${off(q)} \\le 0$, so $${p} \\le x \\le ${q}$: ${q - p + 1} integers`, out ? `$x = ${c}$ makes the denominator 0, so remove it` : `$x = ${c}$ makes the denominator 0, but it's already outside`, `That leaves ${q - p + 1 - out}`]);
      }],
    [1550, 80, (r) => {
        const a = int(r, 0, 15), b = int(r, 2, 6), k = int(r, 3, 45), bad = b * b - a; if (k < 1 - a) return null; const out = bad <= k ? 1 : 0, all = k + a;
        return num(`How many integers are in the natural domain of $f(x) = \\frac{\\ln(${bare(-a)})\\sqrt{${k}-x}}{\\sqrt{${bare(-a)}} - ${b}}$?`, all - out,
          [`The logarithm needs $x > ${-a || 0}$ and $\\sqrt{${k}-x}$ needs $x \\le ${k}$: that's ${all} integers`, `The denominator is 0 when $x${a ? sg(a) : ''} = ${b * b}$, at $x = ${bad}$`, out ? `That's in the range, so remove it: ${all - 1}` : `That's outside the range already, so the count stays ${all}`]);
      }],
    ] },
    { id: 'transform', name: 'Shift, stretch and reflect a graph', rungs: [
      [1350, 45, (r) => {
        const A = nonzero(r, -4, 4), B = pick(r, [2, 3, 4, -1, -2, -3]), C = nonzero(r, -9, 9), E = nonzero(r, -9, 9), x = int(r, -5, 5), q = int(r, -6, 6); if (A === 1) return null;
        return nums(`The point $(${B * x + C}, ${q})$ is on the graph of $y = f(x)$. Which point does it move to on the graph of $y = ${co(A)}f(${poly([B, C])})${sg(E)}$?`, [['x', x], ['y', A * q + E]],
          [`Inside: $${poly([B, C])}$ must equal $${B * x + C}$, so $x = ${x}$`, `Outside: $y = ${A} \\times ${par(q)}${sg(E)} = ${A * q + E}$`]);
      }],
    [1600, 80, (r) => {
        const B = int(r, 2, 4), lo = int(r, -5, 2), hi = lo + int(r, 1, 6), E = int(r, -6, 9), p = E - B * hi, q = E - B * lo, m = int(r, -6, 3), M = m + int(r, 2, 8), A = int(r, 1, 4), K = int(r, -5, 12);
        return nums(`$f$ has domain $[${p}, ${q}]$ and range $[${m}, ${M}]$. Let $g(x) = ${K || ''} - ${co(A)}f(${plus(term(E), `-${B}x`)})$. Find the domain and range of $g$.`, [['Domain from', lo], ['Domain to', hi], ['Range from', K - A * M], ['Range to', K - A * m]],
          [`Domain: $${p} \\le ${plus(term(E), `-${B}x`)} \\le ${q}$. Dividing by $-${B}$ flips the order: $${lo} \\le x \\le ${hi}$`, `Range: the minus sign swaps the ends. The least value comes from $f = ${M}$: $${K - A * M}$`, `The greatest comes from $f = ${m}$: $${K - A * m}$`]);
      }],
    ] },
    { id: 'undo-and-compose', name: 'Inverses and compositions', rungs: [
      [1300, 45, (r) => {
        const x = int(r, -6, 8), a = nonzero(r, -6, 7), b = int(r, -9, 9), c = nonzero(r, -3, 4), d = int(r, -9, 9), den = c * x + d, top = a * x + b;
        if (!den || top % den || a * d === b * c || gcd(gcd(a, b), gcd(c, d)) > 1) return null; const k = top / den;
        return num(`Let $f(x) = \\frac{${poly([a, b])}}{${poly([c, d])}}$. What is $f^{-1}(${k})$?`, x,
          [`$f^{-1}(${k})$ is the $x$ with $f(x) = ${k}$`, `$${poly([a, b])} = ${k === 0 ? 0 : Math.abs(k) === 1 ? poly([k * c, k * d]) : `${k}(${poly([c, d])})`}$`, a - k * c === 1 ? `Collect the $x$ terms: $x = ${x}$` : `$${poly([a - k * c, 0])} = ${k * d - b}$, so $x = ${x}$`]);
      }],
    [1500, 80, (r) => {
        const a = nonzero(r, -6, 6), c = int(r, 1, 4), b = int(r, -6, 6), d = int(r, 0, 9);
        return ratio(`Let $f(x) = x${sg(a)}$ and $g(x) = ${poly([c, b, d])}$. Find the only $x$ for which $f(g(x)) = g(f(x))$.`, 1 - b - c * a, 2 * c,
          [`$f(g(x)) = ${poly([c, b, d + a])}$`, `$g(f(x)) = ${poly([c, 2 * a * c + b, c * a * a + b * a + d])}$`, `The $x^2$ terms cancel: $${2 * a * c}x = ${a - c * a * a - b * a}$, so $x = ${fr(1 - b - c * a, 2 * c)}$`]);
      }],
    ] },
  ] },
  { n: 3, title: 'Exponentials and the number e', skills: [
    { id: 'log-equations', name: 'Equations with logarithms', rungs: [
      [1450, 70, (r) => {
        const a = pick(r, [2, 3, 4, 5, 6, 10]), n = int(r, 2, a === 2 ? 7 : a < 5 ? 4 : 3), N = a ** n, us = [...Array(N).keys()].slice(1).filter((u) => N % u === 0 && u * u < N), u = pick(r, us), v = N / u, p = int(r, -15, 15), q = p + v - u;
        const [s, t] = r() < 0.5 ? [p, q] : [q, p];
        return num(`Solve $\\log_{${a}}${off(s) === 'x' ? '(x)' : off(s)} + \\log_{${a}}${off(t) === 'x' ? '(x)' : off(t)} = ${n}$ for real $x$.`, p + v,
          [`Add the logs: $${off(s)}${off(t)} = ${a}^{${n}} = ${N}$`, `$${poly([1, -s - t, s * t - N])} = 0$, so $x = ${p + v}$ or $x = ${p - u}$`, `$x = ${p - u}$ makes both logs negative inside, so only $x = ${p + v}$ works`]);
      }],
    [1600, 110, (r) => {
        const b = pick(r, [2, 3]), pool = b === 2 ? [2, 4, 6] : [2, 4], i = pick(r, pool), j = pick(r, pool), [p, q, s, t] = Array.from({ length: 4 }, () => int(r, 1, 5)); if (4 * p * t + q * s === 0) return null;
        const m = p * i + q * j / 2, n = s * i / 2 - t * j;
        return nums(`Solve $${co(p)}\\log_{${b}} x + ${co(q)}\\log_{${b * b}} y = ${m}$ and $${co(s)}\\log_{${b * b}} x - ${co(t)}\\log_{${b}} y = ${n}$.`, [['x', b ** i], ['y', b ** j]],
          [`Change base: $\\log_{${b * b}} y = \\frac12 \\log_{${b}} y$. Write $X = \\log_{${b}} x$, $Y = \\log_{${b}} y$`, `$${co(p)}X + ${fr(q, 2)}Y = ${m}$ and $${fr(s, 2)}X - ${co(t)}Y = ${n}$`, `So $X = ${i}$ and $Y = ${j}$`, `$x = ${b}^{${i}} = ${b ** i}$ and $y = ${b}^{${j}} = ${b ** j}$`]);
      }],
    ] },
    { id: 'growth-time', name: 'How long exponential growth takes', rungs: [
      [1300, 40, (r) => {
        const b = pick(r, [2, 3, 5]), [i, j] = pick(r, [[2, 3], [3, 2], [3, 4], [3, 5], [4, 3], [2, 5], [4, 5], [3, 1], [2, 1], [4, 6]]), h = int(r, 2, 40), left = r() < 0.4; if (b ** Math.max(i, j) > 1024) return null;
        return ratio(left ? `A radioactive sample decays exponentially. After ${h} hours, $\\frac{1}{${b ** i}}$ of it is left. After how many hours in all is $\\frac{1}{${b ** j}}$ of it left?` : `A culture grows exponentially and is ${b ** i} times its starting size after ${h} hours. After how many hours is it ${b ** j} times its starting size?`, h * j, i,
          [`$${b ** i} = ${b}^{${i}}$, so a factor of ${b} takes $\\frac{${h}}{${i}}$ hours`, `$${b ** j} = ${b}^{${j}}$, so the time is $${j} \\times \\frac{${h}}{${i}} = ${fr(h * j, i)}$`], { unit: 'hours' });
      }],
    [1650, 100, (r) => {
        const p = int(r, 2, 12), q = p + int(r, 1, 12), k = int(r, 1, 6), N = 50 * int(r, 1, 12);
        return ratio(`Culture A starts with ${N} cells and doubles every ${p} hours. Culture B starts with ${N * 2 ** k} cells and doubles every ${q} hours. After how many hours are they the same size?`, k * p * q, q - p,
          [`$${N} \\times 2^{t/${p}} = ${N * 2 ** k} \\times 2^{t/${q}}$, and $\\frac{${N * 2 ** k}}{${N}} = 2^{${k}}$`, `Compare exponents: $\\frac{t}{${p}} - \\frac{t}{${q}} = ${k}$`, `$t = \\frac{${k} \\times ${p} \\times ${q}}{${q - p}} = ${fr(k * p * q, q - p)}$`], { unit: 'hours' });
      }],
    ] },
    { id: 'starting-slope', name: 'The slope of an exponential at zero', rungs: [
      [1400, 50, (r) => {
        const i = int(r, -3, 4), j = int(r, -2, 3), c = int(r, 1, 10), d = int(r, 1, 9), top = 2 ** Math.max(i, 0) * 3 ** Math.max(j, 0), bot = 2 ** Math.max(-i, 0) * 3 ** Math.max(-j, 0); if (Math.abs(i) + Math.abs(j) < 2) return null;
        const ans = c * (i * 0.6931 + j * 1.0986);
        return num(`Write $M(a)$ for the slope of $y = a^x$ at $x = 0$. You're told $M(2) = 0.6931$ and $M(3) = 1.0986$. What is the slope of $y = ${c === 1 ? '' : c + ' \\times '}${bot === 1 ? top : `\\left(${frac(top, bot)}\\right)`}^x + ${d}$ at $x = 0$, to 2 decimal places?`, round(ans, 2),
          [`$M$ behaves like a logarithm (it is $\\ln$): $M(ab) = M(a) + M(b)$ and $M(a^k) = kM(a)$`, `$${frac(top, bot)} = 2^{${i}} \\times 3^{${j}}$, so $M = ${[i && `${i}(0.6931)`, j && `${i ? (j < 0 ? '- ' : '+ ') + Math.abs(j) : j}(1.0986)`].filter(Boolean).join(' ')} = ${round(ans / c, 4)}$`, `Multiply by ${c}; the ${d} only shifts the graph up: $${round(ans, 2)}$`], { near: 0.02 });
      }],
    ] },
  ] },
  { n: 4, title: 'Trigonometric and inverse functions', skills: [
    { id: 'trig-equations', name: 'Every solution of a trig equation', rungs: [
      [1450, 60, (r) => {
        const sin = r() < 0.5, [v, tex, at] = pick(r, [[1, '1', [2, 10]], [-1, '-1', [14, 22]], [2, '\\sqrt{3}', [4, 8]], [-2, '-\\sqrt{3}', [16, 20]], [3, '\\sqrt{2}', [3, 9]], [-3, '-\\sqrt{2}', [15, 21]], [4, '2', [6]], [-4, '-2', [18]]]);
        const b = int(r, 2, 7), m = int(r, 1, 7), d = int(r, 1, 9), angles = sin ? at : at.map((x) => (x + 18) % 24); let count = 0; for (const a of angles) for (let th = a; th < 12 * b * m; th += 24) count++;
        return num(`How many solutions does $${d} + 2\\${sin ? 'sin' : 'cos'} ${b}t = ${/[12]$/.test(tex) && !tex.includes('q') ? d + Number(tex) : `${d}${tex[0] === '-' ? '' : '+'}${tex}`}$ have with $0 \\le t < ${m === 1 ? '' : m}\\pi$?`, count,
          [`$\\${sin ? 'sin' : 'cos'} ${b}t = ${Math.abs(v) === 4 ? v / 4 : `${tex[0] === '-' ? '-' : ''}\\frac{${tex.replace('-', '')}}{2}`}$`, `As $t$ runs over the interval, $${b}t$ runs from 0 up to $${b * m}\\pi$: ${b * m / 2} full turns`, `In one turn the angle is ${angles.map((a) => `$${fr(a, 12)}\\pi$`).join(' or ')}`, `Counting those below $${b * m}\\pi$ gives ${count}`]);
      }],
    [1700, 120, (r) => {
        const sin = r() < 0.5, u = pick(r, [1, -1]), v = r() < 0.6 ? pick(r, [1, -1]) : nonzero(r, -9, 9), n = int(r, 1, 12), k = int(r, 1, 6), f = sin ? 'sin' : 'cos';
        const one = (w) => (sin ? { 0.5: [2, 10], '-0.5': [14, 22], 1: [6], '-1': [18] } : { 0.5: [4, 20], '-0.5': [8, 16], 1: [0], '-1': [12] })[w] ?? [];
        let s = 0; const base = [...one(u / 2), ...one(v)]; for (const a of base) for (let i = 0; i < n; i++) s += a + 24 * i;
        return ratio(`The solutions of $${plus(term(2 * k, `\\${f}^2 ${co(n)}t`), term(-k * (u + 2 * v), `\\${f} ${co(n)}t`), term(k * u * v))} = 0$ with $0 \\le t < 2\\pi$ add up to $K\\pi$. Find $K$.`, s, 12 * n,
          [`Factorise: $(2\\${f} ${co(n)}t ${sg(-u)})(\\${f} ${co(n)}t ${sg(-v)}) = 0$${Math.abs(v) > 1 ? `, and $\\${f} = ${v}$ is impossible` : ''}`, `In one turn, $${co(n)}t = ${inOrder(base).map((a) => (a ? `${fr(a, 12)}\\pi` : '0')).join(',\\ ')}$`, n > 1 ? `Those repeat every $2\\pi$, for ${n} turns. Add all ${base.length * n} angles, then divide by ${n}` : 'Add them', `The total is $${fr(s, 12 * n)}\\pi$`]);
      }],
    ] },
    { id: 'inverse-trig', name: 'Inverse trig and its principal values', rungs: [
      [1450, 45, (r) => {
        const f = pick(r, ['sin', 'cos', 'tan']), q = pick(r, [5, 7, 8, 9, 10, 11, 12]), p = nonzero(r, -5 * q, 5 * q); if (gcd(p, q) > 1) return null; const m = f === 'tan' ? q : 2 * q; let a = ((p % m) + m) % m; let why;
        if (f === 'sin') { if (2 * a <= q) why = 'subtract full turns'; else if (2 * a <= 3 * q) { a = q - a; why = 'use $\\sin(\\pi - \\theta) = \\sin\\theta$'; } else { a -= 2 * q; why = 'subtract full turns'; } } else if (f === 'cos') { why = 'subtract full turns'; if (a > q) { a = 2 * q - a; why = 'use $\\cos(2\\pi - \\theta) = \\cos\\theta$'; } } else { why = 'subtract half turns'; if (2 * a > q) a -= q; }
        if (a === p) return null;
        return ratio(`$\\arc${f}\\left(\\${f}\\left(${frac(p, q)}\\pi\\right)\\right) = K\\pi$. Find $K$.`, a, q,
          [{ sin: '$\\arcsin$ only returns angles from $-\\frac{\\pi}{2}$ to $\\frac{\\pi}{2}$', cos: '$\\arccos$ only returns angles from 0 to $\\pi$', tan: '$\\arctan$ only returns angles strictly between $-\\frac{\\pi}{2}$ and $\\frac{\\pi}{2}$' }[f], `Find the angle in that range with the same ${f}: ${why}`, `It is $${fr(a, q)}\\pi$, so $K = ${fr(a, q)}$`]);
      }],
      [1700, 110, (r) => {
        const [A, B] = sample(r, TRIPLES.slice(0, 4), 2).map(([a, b, c]) => { if (r() < 0.5) [a, b] = [b, a]; const f = pick(r, ['sin', 'cos', 'tan']); return { a, b, c, tex: f === 'tan' ? `\\arctan\\frac{${a}}{${b}}` : `\\arc${f}\\frac{${f === 'sin' ? a : b}}{${c}}` }; });
        const minus = r() < 0.5, sin = r() < 0.5, e = minus ? -1 : 1, n = sin ? A.a * B.b + e * A.b * B.a : A.b * B.b - e * A.a * B.a;
        return ratio(`Find the exact value of $\\${sin ? 'sin' : 'cos'}\\left(${A.tex} ${minus ? '-' : '+'} ${B.tex}\\right)$.`, n, A.c * B.c,
          [`Call the angles $\\alpha$ and $\\beta$. Right triangles give $\\sin\\alpha = \\frac{${A.a}}{${A.c}}$, $\\cos\\alpha = \\frac{${A.b}}{${A.c}}$`, `$\\sin\\beta = \\frac{${B.a}}{${B.c}}$, $\\cos\\beta = \\frac{${B.b}}{${B.c}}$`, sin ? `$\\sin(\\alpha ${minus ? '-' : '+'} \\beta) = \\sin\\alpha\\cos\\beta ${minus ? '-' : '+'} \\cos\\alpha\\sin\\beta$` : `$\\cos(\\alpha ${minus ? '-' : '+'} \\beta) = \\cos\\alpha\\cos\\beta ${minus ? '+' : '-'} \\sin\\alpha\\sin\\beta$`, `$= ${fr(n, A.c * B.c)}$`]);
      }],
    ] },
  ] },
  { n: 5, title: 'The idea and history of limits', skills: [
    { id: 'read-limits', name: 'Read limits from a graph', rungs: [
      [1200, 35, (r) => {
        const a = int(r, -3, 3), [L, R, v] = several(r, -4, 5, 3), m = pick(r, [-1, -0.5, 0.5, 1]), n = pick(r, [-0.4, -0.2, 0.2, 0.4]);
        return nums(`The graph of $f$ breaks at $x = ${a}$, and the dot marks the value $f(${a})$. Read off both one-sided limits at ${a}, and the value there.`, [[`Limit as $x \\to ${a}^-$`, L], [`Limit as $x \\to ${a}^+$`, R], [`$f(${a})$`, v]],
          [`Follow the curve in from the left: it heads for height ${L}`, `From the right it heads for ${R}`, `The dot is at height ${v}. Neither limit cares about it`, 'The one-sided limits differ, so there is no two-sided limit'],
          { show: { plot: { x: [a - 3, a + 3], y: [Math.min(L, R, v) - 3, Math.max(L, R, v) + 3], curves: [curve((x) => L + m * (x - a), a - 3, a), curve((x) => R + n * (x - a) ** 2, a, a + 3)], points: [[a, v, `(${a}, ${v})`]] } } });
      }],
      [1550, 70, (r) => {
        const a = int(r, -2, 0), b = a + int(r, 2, 3), [L1, R1] = several(r, -3, 4, 2), [L2, R2] = several(r, -3, 4, 2), c = int(r, 2, 4), d = int(r, 0, 1), s = r() < 0.5, t = r() < 0.5, m = pick(r, [-0.5, 0.5]), n = pick(r, [-0.5, 0.5]);
        const x1 = s ? R1 : L1, x2 = t ? R2 : L2;
        return num(`The graph of $f$ breaks at $x = ${a}$ and $x = ${b}$. Find $${lim(0)} \\left( ${d ? '' : c}f(${plus(term(a), `${s ? '' : '-'}x^2`)}) + ${d ? c : ''}f(${plus(term(b), `${t ? '' : '-'}|x|`)}) \\right)$.`, (d ? 1 : c) * x1 + (d ? c : 1) * x2,
          [`From either side, $${s ? '' : '-'}x^2$ is ${s ? 'positive' : 'negative'}, so the first input comes in from the ${s ? 'right' : 'left'} of ${a}: the limit is ${x1}`, `The second comes in from the ${t ? 'right' : 'left'} of ${b}: the limit is ${x2}`, `Total: $${(d ? 1 : c) * x1 + (d ? c : 1) * x2}$`],
          { show: { plot: { x: [a - 3, b + 3], y: [Math.min(L1, R1, L2, R2) - 3, Math.max(L1, R1, L2, R2) + 3], curves: [curve((x) => L1 + m * (x - a), a - 3, a), curve((x) => R1 + ((L2 - R1) * (x - a)) / (b - a), a, b), curve((x) => R2 + n * (x - b), b, b + 3)], points: [[a, L1, `${L1}`], [a, R1, `${R1}`], [b, L2, `${L2}`], [b, R2, `${R2}`]] } } });
      }],
    ] },
    { id: 'one-sided', name: 'One-sided limits with absolute values', rungs: [
      [1400, 45, (r) => {
        const [a, b] = several(r, -7, 7, 2), k = int(r, 1, 4), right = r() < 0.5, ans = (right ? 1 : -1) * k * Math.abs(a - b);
        return num(`Find $${lim(`${a}^${right ? '+' : '-'}`)} \\frac{|${poly([k, -k * (a + b), k * a * b])}|}{${bare(a)}}$.`, ans,
          [`Factorise: $\\frac{${k > 1 ? k : ''}|${bare(a)}|\\,|${bare(b)}|}{${bare(a)}}$`, `Just ${right ? 'right' : 'left'} of ${a}, $\\frac{|${bare(a)}|}{${bare(a)}} = ${right ? 1 : -1}$`, `The rest tends to $${k > 1 ? `${k} \\times ` : ''}|${a}${sg(-b)}| = ${k * Math.abs(a - b)}$, so the limit is $${ans}$`]);
      }],
    [1600, 80, (r) => {
        const a = nonzero(r, -5, 6), p = int(r, -6, 6), q = int(r, -9, 9), v = a * a + p * a + q; if (!v) return null;
        return nums(`Let $H$ be the step function: $H(t) = 0$ for $t < 0$ and $H(t) = 1$ for $t \\ge 0$. Find the $k$ for which $f(x) = \\frac{(${poly([1, p, q])})\\,|${bare(a)}|}{${bare(a)}} + k\\,H(${bare(a)})$ has a two-sided limit at $x = ${a}$, and find that limit.`, [['k', -2 * v], ['Limit', -v]],
          [`At $x = ${a}$ the bracket is $${v}$`, `From the left the ratio is $-1$ and $H = 0$: the limit is $${-v}$`, `From the right the ratio is $1$ and $H = 1$: the limit is $${v} + k$`, `They agree when $k = ${-2 * v}$, and the limit is $${-v}$`]);
      }],
    ] },
  ] },
  { n: 6, title: 'Limits: the epsilon-delta definition', skills: [
    { id: 'largest-delta', name: 'The largest delta for a given epsilon', rungs: [
      [1300, 40, (r) => {
        const m = pick(r, [2, 3, 4, 5, 6, 8]) * pick(r, [1, -1]), c = int(r, -9, 9), a = int(r, -6, 6), d = pick(r, [0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.25, 0.5]), e = round(d * Math.abs(m), 4);
        return num(`$${lim(a)} (${poly([m, c])}) = ${m * a + c}$. For $\\varepsilon = ${e}$, what is the largest $\\delta$ such that $0 < |${bare(a)}| < \\delta$ guarantees $|(${poly([m, c])})${sg(-(m * a + c)).replace('+0', '').replace('-0', '')}| < ${e}$?`, d,
          [`$|(${poly([m, c])})${sg(-(m * a + c)).replace('+0', '').replace('-0', '')}| = ${Math.abs(m)}\\,|${bare(a)}|$`, `That's below $${e}$ exactly when $|${bare(a)}| < \\frac{${e}}{${Math.abs(m)}} = ${d}$`]);
      }],
    [1550, 80, (r) => {
        const p = nonzero(r, -4, 4), q = int(r, -8, 8), s = int(r, -9, 9), a = int(r, -5, 5), c = pick(r, [1, 1, 2, 3]), x = p * (2 * a - c) + q, y = p * (2 * a + c) + q, K = Math.max(Math.abs(x), Math.abs(y)), L = p * a * a + q * a + s;
        return num(`To prove $${lim(a)} (${poly([p, q, s])}) = ${L}$ you first insist that $|${bare(a)}| < ${c}$. What is the smallest constant $K$ for which $|f(x)${L ? sg(-L) : ''}| \\le K\\,|${bare(a)}|$ holds for all those $x$, where $f(x) = ${poly([p, q, s])}$?`, K,
          [`Factorise: $f(x)${L ? sg(-L) : ''} = ${off(a)}(${poly([p, p * a + q])})$`, `For $x$ between $${a - c}$ and $${a + c}$, the second factor runs between $${x}$ and $${y}$`, `Its largest size is $K = ${K}$, so $\\delta = \\min(${c}, \\varepsilon/${K})$ would finish the proof`]);
      }],
      [1850, 120, (r) => {
        const kind = pick(r, ['sq', 'root', 'inv']);
        if (kind === 'sq') {
          const a = int(r, 1, 9), k = int(r, 1, 4), c = int(r, -9, 9), d = pick(r, [0.1, 0.2, 0.5, 1, 2]), e = round(k * ((a + d) ** 2 - a * a), 4); if (k * a * a < e) return null;
          return num(`$${lim(a)} (${poly([k, 0, c])}) = ${k * a * a + c}$. For $\\varepsilon = ${e}$, find the largest $\\delta$ that works in the definition of the limit.`, d,
            [`We need $|${co(k)}x^2 - ${k * a * a}| < ${e}$`, `To the right, $x^2 < ${round((a + d) ** 2, 4)}$ allows $x$ up to $${round(a + d, 2)}$: a distance of $${d}$`, `To the left, $x^2 > ${round(2 * a * a - (a + d) ** 2, 4)}$ allows a distance of about $${round(a - Math.sqrt(2 * a * a - (a + d) ** 2), 3)}$, which is more`, `$\\delta$ must suit both sides, so it's the smaller: $${d}$`]);
        }
        if (kind === 'root') {
          const s = int(r, 2, 12), c = int(r, 0, 9), e = pick(r, [0.1, 0.2, 0.5, 1]), d = round(s * s - (s - e) ** 2, 4);
          return num(`$${lim(s * s - c)} \\sqrt{${poly([1, c])}} = ${s}$. For $\\varepsilon = ${e}$, find the largest $\\delta$ that works in the definition of the limit.`, d,
            [`We need $${round(s - e, 2)} < \\sqrt{${poly([1, c])}} < ${round(s + e, 2)}$`, `Square: $${round((s - e) ** 2, 4)} < ${poly([1, c])} < ${round((s + e) ** 2, 4)}$, and $${poly([1, c])} = ${s * s}$ at the centre`, `The distances are $${d}$ on the left and $${round((s + e) ** 2 - s * s, 4)}$ on the right`, `Take the smaller: $\\delta = ${d}$`]);
        }
        const a = int(r, 1, 8), k = int(r, 1, 9), m = int(r, 2, 12), dn = k * a, L = [k, a]; // epsilon = 1/m, value k/a
        return ratio(`$${lim(a)} \\frac{${k}}{x} = ${fr(...L)}$. For $\\varepsilon = \\frac{1}{${m}}$, find the largest $\\delta$ that works in the definition of the limit.`, a * a, k * m + a,
          [`Going left makes $\\frac{${k}}{x}$ grow, and it grows faster than it shrinks on the right, so the left side decides`, `$\\frac{${k}}{x} = ${fr(...L)} + \\frac{1}{${m}} = ${fr(k * m + a, a * m)}$ at $x = ${fr(dn * m, k * m + a)}$`, `$\\delta = ${a} - ${fr(dn * m, k * m + a)} = ${fr(a * a, k * m + a)}$`]);
      }],
    ] },
    { id: 'epsilon-proofs', name: 'Build and check an epsilon-delta proof', rungs: [
      [1450, 90, (r) => {
        const a = int(r, 1, 9), given = 'Let $\\varepsilon > 0$ be given.';
        if (r() < 0.5) {
          const m = int(r, 2, 9), c = nonzero(r, -9, 9);
          return { kind: 'order', ask: 'Put the lines of this proof in order.', claim: `$${lim(a)} (${poly([m, c])}) = ${m * a + c}$`, lines: [given, `Choose $\\delta = \\varepsilon/${m}$, which is positive.`, `Suppose $x$ satisfies $0 < |x-${a}| < \\delta$.`, `For this $x$, $|(${poly([m, c])}) - ${par(m * a + c)}| = ${m}|x-${a}|$.`, `That is less than $${m}\\delta$, which equals $\\varepsilon$.`],
            steps: ['First the challenge $\\varepsilon$, then the reply $\\delta$, which may depend on $\\varepsilon$', 'Only then does an arbitrary $x$ within $\\delta$ appear', `The distance is $${m}|x-${a}| < ${m}\\delta = \\varepsilon$`] };
        }
        const c = int(r, 1, 3), K = 2 * a + c, s = int(r, 0, 9), f = poly([1, 0, s]);
        return { kind: 'order', ask: 'Put the lines of this proof in order.', claim: `$${lim(a)} ${s ? `(${f})` : f} = ${a * a + s}$`, lines: [given, `Choose $\\delta = \\min(${c}, \\varepsilon/${K})$.`, `Suppose $x$ satisfies $0 < |x-${a}| < \\delta$.`, `Since $\\delta \\le ${c}$, this $x$ is within ${c} of ${a}, so $|x+${a}| < ${K}$.`, `Using that bound, $|${s ? `(${f})` : f} - ${a * a + s}| = |x-${a}||x+${a}| \\le ${K}|x-${a}|$.`, `Since $\\delta \\le \\varepsilon/${K}$ too, the last expression is less than $\\varepsilon$.`],
          steps: ['Challenge $\\varepsilon$, reply $\\delta$, then an arbitrary $x$', `The first half of the minimum bounds $|x+${a}|$ by ${K}`, `Only then can the factorised distance be bounded by $${K}|x-${a}|$`, 'The second half of the minimum finishes it'] };
      }],
      [1700, 110, (r) => {
        const a = int(r, 2, 9), c = int(r, 1, 3), K = 2 * a + c, s = int(r, 0, 9), f = s ? `(x^2+${s})` : 'x^2', bug = int(r, -1, 4);
        const lines = [`Given $\\varepsilon > 0$, let $\\delta = \\min(${c}, \\varepsilon/${K})$.`, `If $0 < |x-${a}| < \\delta$, then $|x-${a}| < ${c}$, so $|x+${a}| < ${K}$.`, `So $|${f} - ${a * a + s}| = |x-${a}||x+${a}| \\le ${K}|x-${a}|$.`, `And $${K}|x-${a}| < ${K}\\delta \\le \\varepsilon$, as required.`];
        const why = ['$\\delta$ may depend on $\\varepsilon$ but not on $x$', `being within ${c} of ${a} lets $x+${a}$ get close to ${K}`, `nothing here forces $x$ to be within ${c} of ${a}`, '$x^2$ minus a square is a product of two different factors', `this $\\delta$ only makes the last expression less than $${K}\\varepsilon$`];
        const [bad, w] = { [-1]: [-1, -1], 0: [0, 0], 1: [1, 1], 2: [1, 2], 3: [2, 3], 4: [3, 4] }[bug];
        if (bug === 0) { lines[0] = `Given $\\varepsilon > 0$, let $\\delta = \\min(${c}, \\varepsilon/|x+${a}|)$.`; lines[2] = `So $|${f} - ${a * a + s}| = |x-${a}||x+${a}|$.`; lines[3] = `And $|x-${a}||x+${a}| < \\delta|x+${a}| \\le \\varepsilon$, as required.`; }
        if (bug === 1) { lines[0] = `Given $\\varepsilon > 0$, let $\\delta = \\min(${c}, \\varepsilon/${2 * a})$.`; lines[1] = `If $0 < |x-${a}| < \\delta$, then $|x-${a}| < ${c}$, so $|x+${a}| < ${2 * a}$.`; lines[2] = lines[2].replace(`${K}|x-${a}|$`, `${2 * a}|x-${a}|$`); lines[3] = `And $${2 * a}|x-${a}| < ${2 * a}\\delta \\le \\varepsilon$, as required.`; }
        if (bug === 2) lines[0] = `Given $\\varepsilon > 0$, let $\\delta = \\varepsilon/${K}$.`;
        if (bug === 3) { lines[2] = `So $|${f} - ${a * a + s}| = |x-${a}|^2 \\le ${c}|x-${a}|$.`; lines[3] = `And $${c}|x-${a}| < ${K}\\delta \\le \\varepsilon$, as required.`; }
        if (bug === 4) lines[0] = `Given $\\varepsilon > 0$, let $\\delta = \\min(${c}, \\varepsilon)$.`;
        const others = shuffle(r, why.map((_, i) => i).filter((i) => i !== w && !(bug === 2 && i === 1) && !(bug === 1 && i === 2))), list = shuffle(r, w < 0 ? others.slice(0, 3) : [w, ...others.slice(0, 2)]);
        return { kind: 'flaw', ask: 'Find the first line that fails, or say every line holds.', claim: `$${lim(a)} ${f} = ${a * a + s}$`, lines, bad, because: list.map((i) => why[i]), right: bad < 0 ? -1 : list.indexOf(w), data: { a, c, s, bug },
          steps: bad < 0 ? [`$\\delta \\le ${c}$ gives $|x+${a}| < ${K}$`, `$\\delta \\le \\varepsilon/${K}$ then gives $${K}|x-${a}| < \\varepsilon$`, 'Every line holds'] : [`Line ${bad + 1} is the first to fail`, `The reason: ${why[w]}`, `A choice that works is $\\delta = \\min(${c}, \\varepsilon/${K})$`] };
      }],
    ] },
  ] },
  { n: 7, title: 'Computing limits', skills: [
    { id: 'zero-over-zero', name: 'Limits that start as 0/0', rungs: [
      [1350, 45, (r) => {
        const a = nonzero(r, -6, 6), [b, c] = several(r, -7, 7, 2), k = int(r, 1, 3), m = int(r, 1, 3); if (a === b || a === c || gcd(k, m) > 1) return null;
        return ratio(`Find $${lim(a)} \\frac{${poly([k, -k * (a + b), k * a * b])}}{${poly([m, -m * (a + c), m * a * c])}}$.`, k * (a - b), m * (a - c),
          [`Both are 0 at $x = ${a}$, so $${off(a)}$ is a factor of each`, `$\\frac{${k > 1 ? k : ''}${off(a)}${off(b)}}{${m > 1 ? m : ''}${off(a)}${off(c)}}$: cancel, then put $x = ${a}$`, `$${fr(k * (a - b), m * (a - c))}$`]);
      }],
    [1500, 70, (r) => {
        const kind = int(r, 0, 2), k = int(r, 1, 9), a = nonzero(r, -6, 8);
        if (kind === 2) { const c = int(r, -9, 9), v = a + c; if (Math.abs(v) < 2) return null; return ratio(`Find $${lim(a)} \\frac{\\frac{${k}}{${poly([1, c])}} - ${fr(k, v)}}{${bare(a)}}$.`.replace('- -', '+ '), -k, v * v, [`Combine the top: $\\frac{${k}(${v} - (${poly([1, c])}))}{${v}(${poly([1, c])})} = \\frac{${-k}${off(a)}}{${v}(${poly([1, c])})}$`, `Cancel $${off(a)}$ and put $x = ${a}$: $${fr(-k, v * v)}$`]); }
        const m = int(r, 1, 7), s = int(r, 2, 8), c = s * s - m * a, root = `\\sqrt{${poly([m, c])}}`;
        return kind ? ratio(`Find $${lim(a)} \\frac{${k > 1 ? k : ''}${k > 1 ? `(${root}-${s})` : `${root}-${s}`}}{${bare(a)}}$.`, k * m, 2 * s, [`Multiply top and bottom by $${root}+${s}$`, `The top becomes $${k > 1 ? k : ''}(${poly([m, c - s * s])}) = ${k * m}${off(a)}$, which cancels`, `$\\frac{${k * m}}{${s}+${s}} = ${fr(k * m, 2 * s)}$`])
          : ratio(`Find $${lim(a)} \\frac{${poly([k, -k * a])}}{${root}-${s}}$.`, 2 * s * k, m, [`Multiply top and bottom by $${root}+${s}$`, `The bottom becomes $${poly([m, c - s * s])} = ${m > 1 ? m : ''}${off(a)}$, which cancels`, `$\\frac{${k}(${s}+${s})}{${m}} = ${fr(2 * s * k, m)}$`]);
      }],
      [1750, 100, (r) => {
        const p = int(r, -4, 6);
        if (r() < 0.6) { const c = int(r, 1, 8), n = nonzero(r, -9, 9), d = int(r, 1, 6), a = 2 * c * n / d; if (!Number.isInteger(a)) return null; return nums(`$${lim(p)} \\frac{\\sqrt{ax+b}-${c}}{${bare(p)}} = ${fr(n, d)}$. Find $a$ and $b$.`, [['a', a], ['b', c * c - a * p]], [`The bottom tends to 0, so the top must too: $${term(p, 'a') ? `${term(p, 'a')}+` : ''}b = ${c * c}$`, `Rationalise: the limit is $\\frac{a}{2 \\times ${c}}$`, `$\\frac{a}{${2 * c}} = ${fr(n, d)}$ gives $a = ${a}$, then $b = ${c * c - a * p}$`]); }
        const q = int(r, -6, 6), m = nonzero(r, -5, 5), L = int(r, -9, 9), a = L * m - 2 * p, b = -p * p - a * p; if (a * a > 900) return null;
        return nums(`$${lim(p)} \\frac{x^2+ax+b}{${poly([m, -m * p])}} = ${L}$. Find $a$ and $b$.`, [['a', a], ['b', b]], [`The top must be 0 at $x = ${p}$, so it is $${off(p)}(x+c)$ for some $c$`, `The limit is $\\frac{${p}+c}{${m}} = ${L}$, so $c = ${L * m - p}$`, `Expand: $a = ${a}$ and $b = ${b}$`]);
      }],
    ] },
    { id: 'trig-limits', name: 'Limits built on sin x over x', lesson: '4.1', rungs: [
      [1350, 40, (r) => {
        const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 1, 9), d = nonzero(r, -5, 5);
        if (r() < 0.5) return ratio(`Find $${lim(0)} \\frac{\\sin ${a}x \\tan ${b}x}{${co(c)}x^2}$.`, a * b, c, ['Near 0, $\\frac{\\sin u}{u} \\to 1$ and $\\frac{\\tan u}{u} \\to 1$', `So $\\sin ${a}x \\tan ${b}x$ behaves like $${a}x \\times ${b}x = ${a * b}x^2$`, `The limit is $${fr(a * b, c)}$`]);
        if (c + d * b === 0) return null;
        return ratio(`Find $${lim(0)} \\frac{\\sin ${a}x}{${plus(term(c, 'x'), term(d, `\\sin ${b}x`))}}$.`, a, c + d * b, ['Divide top and bottom by $x$', `The top tends to $${a}$, the bottom to $${c} ${sg(d)} \\times ${b} = ${c + d * b}$`, `The limit is $${fr(a, c + d * b)}$`]);
      }],
    [1600, 70, (r) => {
        const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 7), k = int(r, 0, 2);
        if (k === 0) return ratio(`Find $${lim(0)} \\frac{1-\\cos ${co(a)}x}{${co(b)}x\\sin ${co(c)}x}$.`, a * a, 2 * b * c, ['Multiply by $\\frac{1+\\cos}{1+\\cos}$: $1-\\cos u = \\frac{\\sin^2 u}{1+\\cos u}$, which behaves like $\\frac{u^2}{2}$', `The top behaves like $${fr(a * a, 2)}x^2$, the bottom like $${b * c}x^2$`, `The limit is $${fr(a * a, 2 * b * c)}$`]);
        if (a === b) return null;
        if (k === 1) return ratio(`Find $${lim(0)} \\frac{\\cos ${co(a)}x-\\cos ${co(b)}x}{${co(c)}x^2}$.`, b * b - a * a, 2 * c, ['Write the top as $(1-\\cos ' + co(b) + 'x) - (1-\\cos ' + co(a) + 'x)$', `$\\frac{1-\\cos u}{u^2} \\to \\frac12$, so the top behaves like $${fr(b * b - a * a, 2)}x^2$`, `The limit is $${fr(b * b - a * a, 2 * c)}$`]);
        return ratio(`Find $${lim(0)} \\frac{${co(c)}x\\tan ${co(b)}x}{1-\\cos ${co(a)}x}$.`, 2 * b * c, a * a, [`The top behaves like $${b * c}x^2$`, `The bottom behaves like $\\frac{(${co(a)}x)^2}{2} = ${fr(a * a, 2)}x^2$`, `The limit is $${fr(2 * b * c, a * a)}$`]);
      }],
    ] },
  ] },
  { n: 8, title: 'Continuity and the Intermediate Value Theorem', skills: [
    { id: 'mend-breaks', name: 'Choose constants to make it continuous', rungs: [
      [1300, 50, (r) => {
        const p = nonzero(r, -4, 5), a = nonzero(r, -4, 4), m = nonzero(r, -6, 6), c = nonzero(r, -4, 4), d = int(r, -9, 9), k = p - c; // a p^2 + k' p = m p + c k' + d
        const top = m * p + d - a * p * p; if (!k || Math.abs(k) === 1) return null;
        return ratio(`Find $k$ so that $f(x) = ${cases([plus(term(a, 'x^2'), 'kx'), `x \\le ${p}`], [plus(term(m, 'x'), term(c, 'k'), term(d)), `x > ${p}`])}$ is continuous everywhere.`, top, k,
          [`Only $x = ${p}$ can break it. The left value is $${plus(`${a * p * p}`, term(p, 'k'))}$`, `The limit from the right is $${plus(term(m * p), term(c, 'k'), term(d))}$`, `Equate them: $${term(k, 'k')} = ${top}$, so $k = ${fr(top, k)}$`]);
      }],
      [1550, 90, (r) => {
        const p = int(r, -4, 1), q = p + int(r, 2, 5), a = nonzero(r, -2, 3), s = int(r, -6, 6), m = nonzero(r, -5, 5), t = int(r, -9, 9), u = a * p * p + s, v = m * q + t; if ((v - u) % (q - p) || u === v) return null; const A = (v - u) / (q - p);
        return nums(`Find $a$ and $b$ so that $f(x) = ${cases([poly([a, 0, s]), `x \\le ${p}`], ['ax+b', `${p} < x < ${q}`], [poly([m, t]), `x \\ge ${q}`])}$ is continuous everywhere.`, [['a', A], ['b', u - A * p]],
          [`The line must start at height $${u}$ when $x = ${p}$ and end at $${v}$ when $x = ${q}$`, `$a = \\frac{${v}${sg(-u)}}{${q}${sg(-p)}} = ${A}$`.replace('-0', '').replace('+0', ''), `$b = ${u} - ${par(A)} \\times ${par(p)} = ${u - A * p}$`]);
      }],
    ] },
    { id: 'must-cross', name: 'What the IVT guarantees', rungs: [
      [1350, 40, (r) => {
        const n = 7, a = int(r, -3, 2), N = nonzero(r, -4, 5), v = Array.from({ length: n }, () => int(r, -7, 9)); let c = 0; for (let i = 0; i < n; i++) { if (v[i] === N) c++; else if (i && v[i - 1] !== N && (v[i] - N) * (v[i - 1] - N) < 0) c++; } if (c < 2) return null;
        return num(`$f$ is continuous on $[${a}, ${a + n - 1}]$ and takes the values in the table. At least how many solutions must $f(x) = ${N}$ have in that interval?`, c,
          [`Compare each value with ${N}: above, below or equal`, 'Each switch from above to below, or back, forces a crossing in between by the IVT', `Count those and any value equal to ${N}: ${c}`], { show: { table: { head: ['x', 'f(x)'], rows: v.map((y, i) => [a + i, y]) } } });
      }],
    [1600, 60, (r) => {
        const n = 7, a = int(r, -3, 1), m = pick(r, [1, 1, 2, -1, -2]), b = int(r, -3, 4), v = Array.from({ length: n }, () => int(r, -7, 9)), g = v.map((y, i) => y - m * (a + i) - b); let c = 0; for (let i = 0; i < n; i++) { if (!g[i]) c++; else if (i && g[i - 1] && g[i] * g[i - 1] < 0) c++; } if (c < 2 || (m === 1 && !b && r() < 0.5)) return null;
        return num(`$f$ is continuous on $[${a}, ${a + n - 1}]$ and takes the values in the table. At least how many times must its graph meet the line $y = ${poly([m, b])}$ in that interval?`, c,
          [`Let $g(x) = f(x) - (${poly([m, b])})$, which is continuous too`, `Its values are $${g.join(',\\ ')}$`, `Count sign changes, and zeros: ${c}`], { show: { table: { head: ['x', 'f(x)'], rows: v.map((y, i) => [a + i, y]) } } });
      }],
    ] },
  ] },
  { n: 9, title: 'Limits at infinity and asymptotes', skills: [
    { id: 'limits-at-infinity', name: 'Limits at infinity with roots', rungs: [
      [1450, 50, (r) => {
        const neg = r() < 0.7, q = int(r, 1, 7), p = r() < 0.4 ? 0 : nonzero(r, -6, 6), m = nonzero(r, -6, 6), s = int(r, -9, 9), b = nonzero(r, -9, 9), c = int(r, 1, 9), n = p + (neg ? -q : q);
        return ratio(`Find $${lim(neg ? '-\\infty' : '\\infty')} \\frac{${plus(term(p, 'x'), `\\sqrt{${poly([q * q, b, c])}}`)}}{${poly([m, s])}}$.`, n, m,
          [`For large $|x|$ the root behaves like $\\sqrt{${q * q > 1 ? q * q : ''}x^2} = ${co(q)}|x|$`, neg ? `$x$ is negative, so $|x| = -x$ and the root is about $${term(-q, 'x')}$` : `$x$ is positive, so that is $${term(q, 'x')}$`, `The limit is $\\frac{${plus(term(p), `${neg ? -q : q}`)}}{${m}} = ${fr(n, m)}$`]);
      }],
    [1650, 80, (r) => {
        const a = int(r, 1, 5), b = nonzero(r, -9, 9), c = int(r, -9, 9), e = int(r, 1, 9), h = int(r, 1, 9); if (b === c) return null;
        if (r() < 0.5) return ratio(`Find $${lim('\\infty')} \\left(\\sqrt{${poly([a * a, b, e])}} - \\sqrt{${poly([a * a, c, h])}}\\right)$.`, b - c, 2 * a, ['Multiply by the sum of the roots over itself', `The top becomes $${poly([b - c, e - h])}$. The bottom behaves like $${2 * a}x$`, `The limit is $${fr(b - c, 2 * a)}$`]);
        return ratio(`Find $${lim('-\\infty')} \\left(\\sqrt{${poly([a * a, b, e])}} + ${poly([a, c])}\\right)$.`, 2 * a * c - b, 2 * a, [`Work on $\\sqrt{${poly([a * a, b, e])}} + ${co(a)}x$ first. Multiply by $\\sqrt{\\cdots} - ${co(a)}x$ over itself`, `Top: $${poly([b, e])}$. Bottom: since $x < 0$ the root is about $${term(-a, 'x')}$, so it behaves like $${-2 * a}x$`, `That part tends to $${fr(-b, 2 * a)}$${c ? `; add $${c}$` : ''}: $${fr(2 * a * c - b, 2 * a)}$`]);
      }],
    ] },
    { id: 'asymptotes', name: 'Slant asymptotes and how soon they grip', rungs: [
      [1400, 60, (r) => {
        const m = nonzero(r, -4, 5), c = int(r, -8, 8), d = pick(r, [1, 1, 2, 3]), e = nonzero(r, -6, 6), R = nonzero(r, -9, 9);
        return nums(`Find the slant asymptote $y = mx + c$ of $f(x) = \\frac{${poly([m * d, m * e + c * d, c * e + R])}}{${poly([d, e])}}$.`, [['m', m], ['c', c]],
          [`Divide: $${poly([m * d, m * e + c * d, c * e + R])} = (${poly([d, e])})(${poly([m, c])}) ${sg(R)}$`, `So $f(x) = ${poly([m, c])} + \\frac{${R}}{${poly([d, e])}}$, and the last part tends to 0`, `The asymptote is $y = ${poly([m, c])}$`]);
      }],
    [1600, 80, (r) => {
        const a = nonzero(r, -5, 7), c = int(r, -9, 9), g = nonzero(r, -20, 20), e = pick(r, [0.5, 0.2, 0.1, 0.05, 0.04, 0.02, 0.01]), b = a * c + g, M = round(Math.abs(g) / e - c, 6);
        return num(`$${lim('\\infty')} \\frac{${poly([a, b])}}{${poly([1, c])}} = ${a}$. For $\\varepsilon = ${e}$, what is the smallest $M$ for which every $x > M$ brings the fraction within $\\varepsilon$ of the limit?`, M,
          [`$\\left|\\frac{${poly([a, b])}}{${poly([1, c])}} - ${par(a)}\\right| = \\frac{${Math.abs(g)}}{|${poly([1, c])}|}$`, `For $${poly([1, c])} > 0$ this is below $${e}$ when $${poly([1, c])} > ${round(Math.abs(g) / e, 4)}$`, `So $M = ${M}$`]);
      }],
    ] },
    { id: 'growth-race', name: 'Who wins the long race', rungs: [
      [1550, 60, (r) => {
        const p = int(r, 2, 60), item = () => { const k = int(r, 0, 9); switch (k) {
          case 0: { const a = pick(r, [2, 3, 5, 10, 50, 100, 1000]); return [[0, a], `(\\ln x)^{${a}}`]; }
          case 1: { const [n, d] = pick(r, [[1, 2], [1, 3], [1, 10], [1, 100], [3, 2]]); return [[1, n / d, 0], `x^{${n}/${d}}`]; }
          case 2: return [[1, p, 0], `x^{${p}}`];
          case 3: { const q = int(r, 1, 9); return [[1, p, q], `x^{${p}}(\\ln x)^{${q}}`.replace('(\\ln x)^{1}', '\\ln x')]; }
          case 4: return [[2], 'x^{\\ln x}'];
          case 5: { const c = int(r, 1, 9); return [[3, c], `e^{${co(c)}\\sqrt{x}}`]; }
          case 6: { const b = pick(r, ['1.001', '1.01', '1.1', '1.5', '2', '3', '10']); return [[4, Number(b), 0], `${b}^x`]; }
          case 7: { const b = pick(r, ['1.01', '1.1', '2', '3']), q = int(r, 2, 9); return [[4, Number(b), q], `x^{${q}}\\,${b}^x`]; }
          case 8: return [[5], 'x!'];
          default: return [[6], 'x^x'];
        } };
        const items = Array.from({ length: 4 }, item), cmp = (a, b) => { for (let i = 0; i < 3; i++) if ((a[0][i] ?? 0) !== (b[0][i] ?? 0)) return (a[0][i] ?? 0) - (b[0][i] ?? 0); return 0; };
        for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) if (!cmp(items[i], items[j])) return null; if (new Set(items.map((x) => x[0][0])).size < 3) return null;
        const s = [...items].sort(cmp), name = (x) => 'ABCD'[items.indexOf(x)];
        return { kind: 'text', ask: 'Put these in order of eventual size as $x \\to \\infty$, slowest growing first. Type the letters.', answer: s.map(name).join(' '), hint: 'like B D A C', show: { table: { head: ['', 'Function'], rows: items.map((x, i) => ['ABCD'[i], `$${x[1]}$`]) } },
          steps: ['Powers of $\\ln x$ lose to powers of $x$, which lose to exponentials, then $x!$, then $x^x$', 'For the awkward ones compare logarithms: $\\ln(x^{\\ln x}) = (\\ln x)^2$ and $\\ln(e^{\\sqrt x}) = \\sqrt x$', `In order: $${s.map((x) => x[1]).join(',\\ ')}$`] };
      }],
    ] },
  ] },
];
