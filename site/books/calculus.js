// Calculus, from functions to systems of differential equations. Every problem is generated.
// Answers that are not short decimals are asked for as fractions, or as the k in "kπ" or "e^k", so they can be checked exactly.
import { choices, choose, fact, frac, gcd, int, nonzero, pick, poly, round, sample, shuffle } from './kit.js';

// ---------- Problems
/** Tidies generated TeX: a/1 becomes a, 1x becomes x, + -3 becomes - 3, +0 goes, and long decimals are rounded. */
const TIDY = [
  [/\d+\.\d{9,}/g, (x) => `${round(Number(x), 6)}`],
  [/\\frac\{([^{}]+)\}\{1\}/g, (_, a) => (/.[+-]/.test(a) ? `(${a})` : a)],
  [/\{\(([xt])\)(?=\^)/g, '{$1'],
  [/(?<![\d.]|\\frac)1(?=(?:[a-zXYTN]|\\pi|\\left|\\ln)(?![a-zA-Z]))/g, ''],
  [/([+-])1\((?!\d)/g, '$1('],
  [/(?<=[a-zA-Z)\]])\^(?:\{1\}|1(?![\d,./]))/g, ''],
  [/ ?[+-] ?0(?![\d.^]| ?\\(?:times|cdot|frac))/g, ''],
  [/\\left\((-?\d+)\\right\)/g, '($1)'],
  [/(?<![a-zA-Z{}')\]\\])\(([xtnk])\)/g, '$1'],
  [/\+ -(?=[\d\\a-z])/g, '- '], [/- -(?=\d)/g, '+ '],
  [/\\times -([\d.]+)/g, '\\times (-$1)'],
  [/(= [^=$]+?) \1(?=[$,])/g, '$1'], [/\$([^=$]+?) = \1\$/g, '$$$1$$'],
  [/  +/g, ' '],
];
const once = (s) => TIDY.reduce((t, [a, b]) => t.replace(a, b), s), tidyTex = (s) => s.replace(/\$[^$]*\$/g, (m) => once(once(m)));
const num = (ask, answer, steps, more) => ({ kind: 'num', ask: tidyTex(ask), answer: round(answer, 9), steps: steps.map(tidyTex), ...more });
/** fields: [label, answer, near?] */
const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask: tidyTex(ask), fields: fields.map(([label, x, near]) => ({ label, answer: round(x, 9), ...(near && { near }) })), steps: steps.map(tidyTex), ...more });
const red = (n, d) => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return [n / g || 0, d / g]; };
const tidy = (d) => [1, 2, 4, 5, 8, 10, 20, 25].includes(d);
/** n/d as a number when it's a short decimal, otherwise as a numerator and a denominator. */
const ratio = (ask, n, d, steps, more) => {
  [n, d] = red(n, d); if (tidy(d)) return num(ask, n / d, steps, more);
  return nums(`${ask} Give a fraction in lowest terms${n < 0 ? ', with any minus sign on top' : ''}.`, [['Numerator', n], ['Denominator', d]], steps, more);
};
/** True when n/d is a short decimal, so it can be one of several fields. */
const clean = (n, d) => tidy(red(n, d)[1]);

// ---------- TeX
const sg = (n) => (n < 0 ? `-${-n}` : `+${n}`);
const co = (a) => (a === 1 ? '' : a === -1 ? '-' : `${a}`);
const pw = (x, n) => (n === 1 ? x : `${x}^{${n}}`);
/** a times s, or nothing when a is 0. */
const term = (a, s = '') => (!a ? '' : s ? `${co(a)}${s}` : `${a}`);
const plus = (...t) => t.filter(Boolean).map((x, i) => (i && !x.startsWith('-') ? `+${x}` : x)).join('') || '0';
/** (x - a), or x when a is 0. */
const off = (a, x = 'x') => (a ? `(${x}${sg(-a)})` : x);
const bare = (a, x = 'x') => (a ? `${x}${sg(-a)}` : x);
const par = (n) => (n < 0 ? `(${n})` : `${n}`);
const cases = (...rows) => `\\begin{cases} ${rows.map(([f, c]) => `${f} & ${c}`).join(' \\\\ ')} \\end{cases}`;
const fr = (n, d) => frac(...red(n, d));
const lim = (to) => `\\lim_{x \\to ${to}}`;

// ---------- Numbers
const P = (c, x) => c.reduce((s, a) => s * x + a, 0);
const D = (c) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
const mul = (a, b) => { const c = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { c[i + j] += x * y; })); return c; };
const roots = (...rs) => rs.reduce((c, a) => mul(c, [1, -a]), [1]);
const sum = (n, f, from = 1) => { let s = 0; for (let i = from; i <= n; i++) s += f(i); return s; };
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
const triple = (r, k = 1) => { const [a, b, c] = pick(r, TRIPLES.slice(0, 3)), m = int(r, 1, k); return r() < 0.5 ? [a * m, b * m, c * m] : [b * m, a * m, c * m]; };
const curve = (f, lo, hi, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const x = lo + ((hi - lo) * i) / n; return [round(x, 3), round(f(x), 3)]; });
const distinct = (...a) => new Set(a).size === a.length;
const several = (r, lo, hi, k) => { const s = new Set(); while (s.size < k) s.add(int(r, lo, hi)); return [...s]; };
const inOrder = (a) => [...a].sort((x, y) => x - y);

const foundations = [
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
          [`$f^{-1}(${k})$ is the $x$ with $f(x) = ${k}$`, `$${poly([a, b])} = ${k}(${poly([c, d])})$`, a - k * c === 1 ? `Collect the $x$ terms: $x = ${x}$` : `$${poly([a - k * c, 0])} = ${k * d - b}$, so $x = ${x}$`]);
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
          [`$M$ behaves like a logarithm (it is $\\ln$): $M(ab) = M(a) + M(b)$ and $M(a^k) = kM(a)$`, `$${frac(top, bot)} = 2^{${i}} \\times 3^{${j}}$, so $M = ${i}(0.6931) ${j < 0 ? '-' : '+'} ${Math.abs(j)}(1.0986) = ${round(ans / c, 4)}$`, `Multiply by ${c}; the ${d} only shifts the graph up: $${round(ans, 2)}$`], { near: 0.02 });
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
      [1300, 45, (r) => {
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
    { id: 'trig-limits', name: 'Limits built on sin x over x', rungs: [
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

const derivatives = [
  { n: 10, title: 'The derivative: slope, rate and tangent', skills: [
    { id: 'tangent-lines', name: 'Tangent lines', rungs: [
      [1300, 50, (r) => {
        const k = int(r, 0, 2);
        if (!k) { const a = nonzero(r, -4, 5), b = int(r, -7, 7), c = int(r, -9, 9), p = nonzero(r, -4, 5); return nums(`The tangent to $y = ${poly([a, b, c])}$ at $x = ${p}$ is $y = mx + c$. Find $m$ and $c$.`, [['m', 2 * a * p + b], ['c', c - a * p * p]], [`From the definition, the slope at $x$ is $${poly([2 * a, b])}$, so $m = ${2 * a * p + b}$`, `The point is $(${p}, ${P([a, b, c], p)})$`, `$c = ${P([a, b, c], p)} - ${par(2 * a * p + b)} \\times ${par(p)} = ${c - a * p * p}$`]); }
        if (k === 1) { const b = int(r, -6, 6), v = pick(r, [1, 2, 3, -1, -2, -3]), p = v - b, t = nonzero(r, -6, 6), n = t * v * v; if (Math.abs(n) === 1) return null; return nums(`The tangent to $y = \\frac{${n}}{${bare(-b)}}$ at $x = ${p}$ is $y = mx + c$. Find $m$ and $c$.`, [['m', -t], ['c', t * v + t * p]], [`$\\frac{1}{h}\\left(\\frac{${n}}{x+h${b ? sg(b) : ''}} - \\frac{${n}}{${bare(-b)}}\\right) \\to \\frac{${-n}}{(${bare(-b)})^2}$`, `At $x = ${p}$: $m = ${-t}$, and the height is $${t * v}$`, `$c = ${t * v} - ${par(-t)} \\times ${par(p)} = ${t * v + t * p}$`]); }
        const s = pick(r, [1, 2, 4, 5]), m = 2 * s * int(r, 1, 4), p = int(r, -3, 6), c = s * s - m * p, sl = m / (2 * s);
        return nums(`The tangent to $y = \\sqrt{${poly([m, c])}}$ at $x = ${p}$ is $y = mx + c$. Find $m$ and $c$.`, [['m', sl], ['c', s - sl * p]], [`The conjugate trick gives slope $\\frac{${m}}{2\\sqrt{${poly([m, c])}}}$`, `At $x = ${p}$ the root is ${s}, so $m = ${sl}$`, `$c = ${s} - ${sl} \\times ${par(p)} = ${s - sl * p}$`]);
      }],
      [1600, 100, (r) => {
        const a = nonzero(r, -3, 4), c = int(r, -9, 9), s = int(r, -7, 6), t = s + int(r, 1, 8); if ((s + t) % 2) return null; const p = (s + t) / 2, q = a * s * t + c;
        return nums(`Two lines through $(${p}, ${q})$ are tangent to the curve $y = ${poly([a, 0, c])}$. Find the $x$-coordinates of the two points where they touch it.`, [['Smaller x', s], ['Larger x', t]],
          [`At $x = t$ the tangent is $y = ${2 * a}t(x - t) ${a < 0 ? '' : '+ '}${poly([a, 0, c], 't')}$`, `Passing through $(${p}, ${q})$: $${q} = ${plus(term(2 * a * p, 't'), term(-a, 't^2'), term(c))}$`, `$${poly([1, -2 * p, s * t], 't')} = 0$, so $t = ${s}$ or $t = ${t}$`]);
      }],
    ] },
    { id: 'where-smooth', name: 'Where a function is differentiable', rungs: [
      [1500, 60, (r) => {
        const [a, b, c, d] = several(r, -6, 8, 4), e = [int(r, 1, 3), int(r, 1, 3), int(r, 1, 3)], k = int(r, 0, 3), bad = e.filter((x) => x === 1).length;
        const [x, w, y] = [[`|${bare(d)}|`, 1, `$|${bare(d)}|$ has a corner at $x = ${d}$`], [`${off(d)}|${bare(d)}|`, 0, `$${off(d)}|${bare(d)}|$ has slope 0 from both sides at $x = ${d}$, so it's fine`], [`\\sqrt[3]{${bare(d)}}`, 1, `$\\sqrt[3]{${bare(d)}}$ has a vertical tangent at $x = ${d}$`], [`|${bare(d)}|^3`, 0, `$|${bare(d)}|^3$ has slope 0 from both sides at $x = ${d}$, so it's fine`]][k];
        return num(`At how many real $x$ does $f(x) = |${[a, b, c].map((z, i) => pw(off(z), e[i])).join('')}| + ${x}$ fail to be differentiable?`, bad + w,
          ['The modulus of a product makes a corner only where the inside changes sign with a non-zero slope', `That's at the factors with power 1: ${bad} of them. Squared and cubed factors touch zero flat`, y, `Total: ${bad + w}`]);
      }],
      [1600, 90, (r) => {
        const p = nonzero(r, -3, 4), m = nonzero(r, -4, 4), n = int(r, -9, 9), s = int(r, -9, 9), left = r() < 0.5, g = [m, n, s], S = 2 * m * p + n, v = P(g, p); if (!clean(S, 2 * p)) return null; const al = S / (2 * p), be = v - al * p * p;
        const A = ['ax^2+b', left ? `x \\le ${p}` : `x > ${p}`], B = [poly(g), left ? `x > ${p}` : `x \\le ${p}`];
        return nums(`Find $a$ and $b$ so that $f(x) = ${cases(...(left ? [A, B] : [B, A]))}$ is differentiable at $x = ${p}$.`, [['a', al], ['b', be]],
          [`The slopes must match at $x = ${p}$: $2a \\times ${par(p)} = ${S}$, so $a = ${al}$`, `The heights must match too, or $f$ isn't even continuous: $${p * p}a + b = ${v}$`, `$b = ${be}$`]);
      }],
      [1950, 130, (r) => {
        const p = nonzero(r, -6, 6), a = int(r, 1, 5), b = int(r, 1, 5), m = 2 * a * p, x2 = -(a * p) / b; if (!Number.isInteger(x2)) return null; const s = int(r, -6, 6);
        const c = s - a * p * p, T = c + m * x2 + b * x2 * x2; if (T >= s) return null; 
        return nums(`Two lines are tangent to both $y = ${poly([a, 0, s])}$ and $y = ${poly([-b, 0, T])}$. Find the slope of the one with positive slope, and the height at which it crosses the $y$-axis.`, [['Slope', Math.abs(m)], ['Height', c]],
          [`Touching the first curve at $x = u$: the line is $y = ${co(2 * a)}ux ${s ? sg(s) : ''} - ${co(a)}u^2$`, `Touching the second at $x = w$: slope $-${co(2 * b)}w$ and intercept $${plus(term(T), term(b, 'w^2'))}$`, `Equal slopes: $w = -${fr(a, b)}u$. Equal intercepts: $${s - T} = ${fr(a * a + a * b, b)}u^2$, so $u = \\pm ${Math.abs(p)}$`.replace('-1u', '-u').replace('= 1u', '= u'), `$u = ${Math.abs(p)}$ gives slope $${Math.abs(m)}$ and height $${c}$`]);
      }],
    ] },
  ] },
  { n: 11, title: 'The rules of differentiation', skills: [
    { id: 'rules-from-data', name: 'Product, quotient and chain from data', rungs: [
      [1350, 60, (r) => {
        const x = int(r, 1, 9), [f, df, g, dg] = [nonzero(r, -9, 9), nonzero(r, -9, 9), pick(r, [1, 2, -1, -2, 4, 5, -5]), nonzero(r, -9, 9)], a = int(r, 2, 6), b = nonzero(r, -9, 9), show = { table: { head: ['$f(x)$', "$f'(x)$", '$g(x)$', "$g'(x)$"], rows: [[f, df, g, dg]] } };
        if (r() < 0.5) return ratio(`The table gives values at $x = ${x}$. Let $h(x) = \\frac{${a}f(x)${sg(b)}}{g(x)}$. Find $h'(${x})$.`, a * df * g - (a * f + b) * dg, g * g, [`$h' = \\frac{(${a}f${sg(b)})'g - (${a}f${sg(b)})g'}{g^2}$`, `$= \\frac{${a * df} \\times ${par(g)} - ${par(a * f + b)} \\times ${par(dg)}}{${g * g}}$`, `$= ${fr(a * df * g - (a * f + b) * dg, g * g)}$`], { show });
        return num(`The table gives values at $x = ${x}$. Let $h(x) = (${co(1)}f(x)${sg(b)})(${a}g(x)+x^2)$. Find $h'(${x})$.`, df * (a * g + x * x) + (f + b) * (a * dg + 2 * x), [`$h' = f'(x)(${a}g+x^2) + (f${sg(b)})(${a}g'+2x)$`, `At $x = ${x}$: $${df} \\times ${par(a * g + x * x)} + ${par(f + b)} \\times ${par(a * dg + 2 * x)}$`, `$= ${df * (a * g + x * x) + (f + b) * (a * dg + 2 * x)}$`], { show });
      }],
      [1600, 80, (r) => {
        const rows = [1, 2, 3, 4].map((x) => [x, nonzero(r, -6, 8), nonzero(r, -6, 6), int(r, 1, 4), nonzero(r, -6, 6)]), x = int(r, 1, 4), [, f, df, g, dg] = rows[x - 1], [, fg, dfg] = rows[g - 1], n = int(r, 2, 3), k = int(r, 0, 2), show = { table: { head: ['$x$', '$f(x)$', "$f'(x)$", '$g(x)$', "$g'(x)$"], rows } };
        if (g === x) return null;
        const [tex, ans, s] = k === 0 ? [`x^${n}f(g(x))`, n * x ** (n - 1) * fg + x ** n * dfg * dg, `$h' = ${n}${pw('x', n - 1)}f(g(x)) + x^${n}f'(g(x))g'(x)$`] : k === 1 ? [`[f(g(x))]^${n}`, n * fg ** (n - 1) * dfg * dg, `$h' = ${n}${pw('[f(g(x))]', n - 1)}\\,f'(g(x))\\,g'(x)$`] : [`f(g(x))\\,f(x)`, dfg * dg * f + fg * df, "$h' = f'(g(x))g'(x)f(x) + f(g(x))f'(x)$"];
        return num(`Let $h(x) = ${tex}$. Use the table to find $h'(${x})$.`, ans, [s, `$g(${x}) = ${g}$, so read $f$ and $f'$ at $${g}$: $f(${g}) = ${fg}$, $f'(${g}) = ${dfg}$. Also $g'(${x}) = ${dg}$`, `$h'(${x}) = ${ans}$`], { show });
      }],
      [1750, 100, (r) => {
        const knots = () => { const k = int(r, 2, 4), s = pick(r, [-1.5, -1, -0.5, 0.5, 1, 1.5]), t = pick(r, [-2, -1, -0.5, 0.5, 1, 2]), y = int(r, 1, 5); return { k, s, t, y, at: (x) => y + (x < k ? s : t) * (x - k), d: (x) => (x < k ? s : t) }; };
        const f = knots(), g = knots(), x = int(r, 1, 5), kind = int(r, 0, 1), ok = (h) => [0, 6].every((z) => h.at(z) >= -4 && h.at(z) <= 8); if (!ok(f) || !ok(g) || x === f.k || x === g.k || f.s === f.t || g.s === g.t) return null;
        const u = g.at(x); if (Math.abs(f.at(6) - g.at(6)) < 1 || (kind && (u <= 0 || u >= 6 || u === f.k))) return null; const m = int(r, 2, 4);
        const show = { plot: { x: [0, 6], y: [-4, 8], curves: [f, g].map((h) => [[0, h.at(0)], [h.k, h.y], [6, h.at(6)]]), points: [[f.k, f.y, 'f'], [g.k, g.y, 'g']] } };
        const ans = kind ? m * f.d(u) * g.d(x) : f.d(x) * g.at(x) + f.at(x) * g.d(x) + m;
        return num(kind ? `The graphs of $f$ and $g$ are pairs of straight lines, each labelled at its corner. Let $h(x) = ${m}f(g(x))$. Find $h'(${x})$.` : `The graphs of $f$ and $g$ are pairs of straight lines, each labelled at its corner. Let $h(x) = f(x)g(x) + ${m}x$. Find $h'(${x})$.`, ans,
          kind ? [`$h'(${x}) = ${m}f'(g(${x}))\\,g'(${x})$`, `From the graph, $g(${x}) = ${u}$ and $g'(${x}) = ${g.d(x)}$`, `At $x = ${u}$ the slope of $f$ is $${f.d(u)}$`, `$${m} \\times ${par(f.d(u))} \\times ${par(g.d(x))} = ${ans}$`] : [`$h' = f'g + fg' + ${m}$`, `At $x = ${x}$: $f = ${f.at(x)}$, $f' = ${f.d(x)}$, $g = ${g.at(x)}$, $g' = ${g.d(x)}$`, `$${f.d(x)} \\times ${par(g.at(x))} + ${par(f.at(x))} \\times ${par(g.d(x))} + ${m} = ${ans}$`], { show });
      }],
      [1950, 120, (r) => {
        const a = int(r, 1, 3), b = int(r, -3, 4), c = int(r, 1, 6), d = int(r, -9, 9), x = int(r, -2, 2), f = [a, b, c, d]; if (b * b >= 3 * a * c) return null; const y = P(f, x), f1 = P(D(f), x), f2 = P(D(D(f)), x); if (!f2 || f1 ** 3 > 2000) return null;
        return ratio(`$f(x) = ${poly(f)}$ is increasing, so it has an inverse $g$. Find $g''(${y})$.`, -f2, f1 ** 3, [`$g'(f(x))\\,f'(x) = 1$. Differentiate once more: $g''(f(x))\\,f'(x)^2 + g'(f(x))\\,f''(x) = 0$`, "So $g''(f(x)) = -\\frac{f''(x)}{f'(x)^3}$", `$f(${x}) = ${y}$, $f'(${x}) = ${f1}$ and $f''(${x}) = ${f2}$`, `$g''(${y}) = -\\frac{${f2}}{${f1}^3} = ${fr(-f2, f1 ** 3)}$`]);
      }],
    ] },
    { id: 'chain-powers', lesson: '11.1', name: 'The chain rule on powers', rungs: [
      [1350, 60, (r) => {
        const x = int(r, -3, 4), u = pick(r, [1, -1, 2]), v = pick(r, [1, -1, 2, -2, 3]), a = nonzero(r, -4, 5), c = nonzero(r, -3, 3), n = int(r, 3, 6), m = int(r, 1, 3), b = u - a * x, d = v - c * x * x, ans = n * u ** (n - 1) * a * v ** m + u ** n * m * v ** (m - 1) * 2 * c * x; if (Math.abs(ans) > 2000 || !x) return null;
        return num(`Let $f(x) = (${poly([a, b])})^${n}${m > 1 ? `(${poly([c, 0, d])})^${m}` : `(${poly([c, 0, d])})`}$. Find $f'(${x})$.`, ans,
          [`At $x = ${x}$ the brackets are $${u}$ and $${v}$`, `First bracket, chain rule: $${n} \\times ${pw(par(u), n - 1)} \\times ${par(a)} = ${n * u ** (n - 1) * a}$. Second: $${m} \\times ${par(v ** (m - 1))} \\times ${par(2 * c * x)} = ${m * v ** (m - 1) * 2 * c * x}$`, `Product rule: $${n * u ** (n - 1) * a} \\times ${par(v ** m)} + ${par(u ** n)} \\times ${par(m * v ** (m - 1) * 2 * c * x)} = ${ans}$`]);
      }],
      [1550, 80, (r) => {
        if (r() < 0.35) { const m = int(r, 1, 6), c = int(r, 2, 30), k = int(r, 2, 5); return ratio(`The curve $y = ${pw('x', m)}\\,\\sqrt[${k}]{${c}-x}$ has exactly one point with $0 < x < ${c}$ where its slope is 0. Find $x$ there.`.replace('\\sqrt[2]', '\\sqrt'), m * k * c, m * k + 1, [`$y' = ${m === 1 ? '' : m + pw('x', m - 1) + ''}(${c}-x)^{1/${k}} - \\frac{1}{${k}}${pw('x', m)}(${c}-x)^{1/${k}-1}$`, `Multiply by $${k}(${c}-x)^{1-1/${k}}$${m === 1 ? '' : ` and divide by $${pw('x', m - 1)}$`}: $${m * k}(${c}-x) - x = 0$`, `$x = ${fr(m * k * c, m * k + 1)}$`]); }
        const [p, q] = several(r, -6, 8, 2), m = int(r, 2, 7), n = int(r, 2, 7), k = int(r, 1, 3);
        return ratio(`The curve $y = ${co(k)}${pw(off(p), m)}${pw(off(q), n)}$ is flat at $x = ${p}$, at $x = ${q}$ and at one other point. Find $x$ at that point.`, m * q + n * p, m + n,
          [`$y' = ${co(k)}${pw(off(p), m - 1)}${pw(off(q), n - 1)}\\left[${m}${off(q)} + ${n}${off(p)}\\right]$`, `The bracket is $${poly([m + n, -m * q - n * p])}$`, `It is 0 at $x = ${fr(m * q + n * p, m + n)}$`]);
      }],
    ] },
  ] },
  { n: 12, title: 'Exponentials, logarithms and trig', skills: [
    { id: 'slopes-of-transcendentals', name: 'Slopes of exp, log and trig mixtures', rungs: [
      [1400, 50, (r) => {
        const a = nonzero(r, -5, 6), b = nonzero(r, -6, 6), c = int(r, 1, 7), d = nonzero(r, -6, 6), k = int(r, 1, 7), m = nonzero(r, -5, 5);
        return num(`Let $f(x) = e^{${co(a)}x}(${plus(term(b, `\\cos ${co(c)}x`), term(d, `\\sin ${co(c)}x`))}) ${sg(m).replace(/^([+-])1$/, '$1')}\\ln(1+${co(k)}x)$. Find $f'(0)$.`, a * b + c * d + m * k,
          [`Product rule: $f'(x) = ${co(a)}e^{${co(a)}x}(\\cdots) + e^{${co(a)}x}(${plus(term(-b * c, `\\sin ${co(c)}x`), term(d * c, `\\cos ${co(c)}x`))}) ${sg(m * k)}\\cdot\\frac{1}{1+${co(k)}x}$`, `At 0, $\\cos = 1$, $\\sin = 0$ and $e^0 = 1$`, `$${a * b} ${sg(c * d)} ${sg(m * k)} = ${a * b + c * d + m * k}$`]);
      }],
      [1550, 70, (r) => {
        const k = int(r, 0, 2), x = int(r, -4, 5), a = nonzero(r, -4, 5), b = int(r, 1, 5), u = nonzero(r, -6, 6), c = u - a * x, m = int(r, 1, 6);
        if (k === 0) return ratio(`Let $f(x) = ${co(m)}\\arctan\\left(\\frac{${poly([a, c])}}{${b}}\\right)$. Find $f'(${x})$.`.replace(/\\left\(\\frac\{([^}]*)\}\{1\}\\right\)/, '($1)'), m * a * b, b * b + u * u, [`$\\frac{d}{dx}\\arctan w = \\frac{w'}{1+w^2}$ with $w = ${b > 1 ? `\\frac{${poly([a, c])}}{${b}}` : poly([a, c])}$`, `At $x = ${x}$, $w = ${fr(u, b)}$ and $w' = ${fr(a, b)}$`, `$f'(${x}) = ${fr(m * a * b, b * b + u * u)}$`]);
        if (k === 1) { const q = P([1, a, 0], x), s = int(r, 1, 9) - q, v = q + s; return ratio(`Let $f(x) = ${co(m)}\\ln\\sqrt{${poly([1, a, s])}}$. Find $f'(${x})$.`, m * (2 * x + a), 2 * v, [`Flatten it first: $f(x) = ${fr(m, 2)}\\ln(${poly([1, a, s])})$`, `$f'(x) = ${fr(m, 2)} \\cdot \\frac{${poly([2, a])}}{${poly([1, a, s])}}$`, `At $x = ${x}$: $${fr(m, 2)} \\times \\frac{${2 * x + a}}{${v}} = ${fr(m * (2 * x + a), 2 * v)}$`]); }
        const [p, q, h] = triple(r), cc = p - a * x;
        return ratio(`Let $f(x) = ${co(m)}\\arcsin\\left(\\frac{${poly([a, cc])}}{${h}}\\right)$. Find $f'(${x})$.`, m * a, q, [`$\\frac{d}{dx}\\arcsin w = \\frac{w'}{\\sqrt{1-w^2}}$ with $w = \\frac{${poly([a, cc])}}{${h}}$`, `At $x = ${x}$, $w = \\frac{${p}}{${h}}$, so $\\sqrt{1-w^2} = \\frac{${q}}{${h}}$, and $w' = ${fr(a, h)}$`, `$f'(${x}) = ${co(m)}\\frac{${a}}{${q}}`.replace('$f', '$f') + (fr(m * a, q) === `\\frac{${m * a}}{${q}}` && m === 1 ? '$' : ` = ${fr(m * a, q)}$`)]);
      }],
      [1700, 90, (r) => {
        const k = pick(r, [1, -1, 2, -2]), p = nonzero(r, -4, 5), q = int(r, -6, 6), s = int(r, -9, 9), n = int(r, 4, Math.abs(k) === 2 ? 7 : 20), ans = k ** (n - 2) * (p * n * (n - 1) + q * n * k + s * k * k);
        return num(`Let $f(x) = (${poly([p, q, s])})\\,e^{${co(k)}x}$. Find $f^{(${n})}(0)$, the ${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} derivative at 0.`, ans,
          [`Differentiate a product ${n} times: only the first two derivatives of the quadratic survive`, `$f^{(n)}(0) = q(0)k^n + n\\,q'(0)k^{n-1} + \\frac{n(n-1)}{2}q''(0)k^{n-2}$ with $k = ${k}$ and $q$ the quadratic`, `$= ${s * k ** n} ${sg(n * q * k ** (n - 1))} ${sg(p * n * (n - 1) * k ** (n - 2))} = ${ans}$`]);
      }],
    ] },
    { id: 'log-differentiation', name: 'Logarithmic differentiation', rungs: [
      [1500, 80, (r) => {
        const x = int(r, 1, 6), [a, b, c] = [int(r, -4, 6), int(r, -4, 6), int(r, -4, 6)], [u, v, w] = [x + a, x + b, x + c], [p, q, s] = [int(r, 2, 7), int(r, 2, 7), int(r, 2, 7)]; if (Math.min(u, v, w) < 1 || !distinct(a, b, c) || u * v * w > 60) return null; const half = r() < 0.4, n = 2 * p * v * w + (half ? 1 : 2 * q) * u * w - 2 * s * u * v;
        return ratio(`Let $y = \\frac{${pw(off(-a), p)}${half ? `\\sqrt{${bare(-b)}}` : pw(off(-b), q)}}{${pw(off(-c), s)}}$. Find $\\frac{y'}{y}$ at $x = ${x}$.`, n, 2 * u * v * w,
          [`Take logs: $\\ln y = ${p}\\ln${off(-a)} + ${half ? '\\frac12' : q}\\ln${off(-b)} - ${s}\\ln${off(-c)}$`.replace(/\\lnx/g, '\\ln x'), `Differentiate: $\\frac{y'}{y} = \\frac{${p}}{${bare(-a)}} + \\frac{${half ? 1 : q}}{${half ? `2${off(-b)}` : bare(-b)}} - \\frac{${s}}{${bare(-c)}}$`, `At $x = ${x}$: $${fr(p, u)} + ${half ? fr(1, 2 * v) : fr(q, v)} - ${fr(s, w)} = ${fr(n, 2 * u * v * w)}$`]);
      }],
      [1650, 80, (r) => {
        const x = int(r, -3, 4), m = int(r, -5, 6), n = 1 - x * x - m * x, c = nonzero(r, -5, 6), d = int(r, -9, 9), du = 2 * x + m; if (!du || c * x + d === 0) return null;
        return num(`Let $f(x) = (${poly([1, m, n])})^{${poly([c, d])}}$. Find $f'(${x})$.`, (c * x + d) * du,
          ['Both the base $u$ and the exponent $v$ vary, so take logs: $\\ln f = v \\ln u$', "$\\frac{f'}{f} = v'\\ln u + v\\frac{u'}{u}$", `At $x = ${x}$: $u = 1$, $u' = ${du}$, $v = ${c * x + d}$, $v' = ${c}$, and $\\ln 1 = 0$`, `$f = 1$ there, so $f'(${x}) = ${c * x + d} \\times ${par(du)} = ${(c * x + d) * du}$`]);
      }],
    ] },
  ] },
  { n: 13, title: 'Implicit differentiation and related rates', skills: [
    { id: 'implicit-slope', name: 'Slopes on curves that are not functions', rungs: [
      [1450, 70, (r) => {
        const x = nonzero(r, -4, 4), y = nonzero(r, -4, 4), a = int(r, 1, 4), b = nonzero(r, -4, 4), c = nonzero(r, -3, 4);
        if (r() < 0.5) { const d = a * x * x + b * x * y + c * y * y, n = -(2 * a * x + b * y), m = b * x + 2 * c * y; if (!m) return null; return ratio(`Find the slope of the curve $${plus(term(a, 'x^2'), term(b, 'xy'), term(c, 'y^2'))} = ${d}$ at $(${x}, ${y})$.`, n, m, [`Differentiate: $${plus(term(2 * a, 'x'), term(b, 'y'))} + (${plus(term(b, 'x'), term(2 * c, 'y'))})\\frac{dy}{dx} = 0$`, `At $(${x}, ${y})$: $${-n} ${sg(m)}\\frac{dy}{dx} = 0$`, `$\\frac{dy}{dx} = ${fr(n, m)}$`]); }
        const d = a * x * x * y + b * y ** 3 + c * x, n = -(2 * a * x * y + c), m = a * x * x + 3 * b * y * y; if (!m) return null;
        return ratio(`Find the slope of the curve $${plus(term(a, 'x^2y'), term(b, 'y^3'), term(c, 'x'))} = ${d}$ at $(${x}, ${y})$.`, n, m, [`Differentiate, with the product rule on $${co(a)}x^2y$: $${2 * a}xy ${sg(c)} + (${plus(term(a, 'x^2'), term(3 * b, 'y^2'))})\\frac{dy}{dx} = 0$`, `At $(${x}, ${y})$: $${-n} ${sg(m)}\\frac{dy}{dx} = 0$`, `$\\frac{dy}{dx} = ${fr(n, m)}$`]);
      }],
      [1800, 140, (r) => {
        const x = nonzero(r, -4, 4), y = nonzero(r, -4, 4), a = int(r, 1, 3), b = int(r, -3, 3), c = nonzero(r, -2, 3), d = a * x * x + b * x * y + c * y * y, m = b * x + 2 * c * y; if (!m || Math.abs(m) > 6 || !d || b * b === 4 * a * c) return null; const n = -(2 * a * x + b * y);
        const top = -2 * (a * m * m + b * n * m + c * n * n), [tn, td] = red(top, m ** 3); if (Math.abs(td) > 64) return null;
        return ratio(`Find $\\frac{d^2y}{dx^2}$ on the curve $${plus(term(a, 'x^2'), term(b, 'xy'), term(c, 'y^2'))} = ${d}$ at $(${x}, ${y})$.`, tn, td,
          [`Once: $${plus(term(2 * a, 'x'), term(b, 'y'))} + (${plus(term(b, 'x'), term(2 * c, 'y'))})y' = 0$, so $y' = ${fr(n, m)}$ here`, `Differentiate again: $${plus(term(2 * a), term(2 * b, "y'"), term(2 * c, "(y')^2"))} + (${plus(term(b, 'x'), term(2 * c, 'y'))})y'' = 0$`, `Put in the numbers: $${fr(-top, m * m)} ${sg(m)}y'' = 0$`, `$y'' = ${fr(tn, td)}$`]);
      }],
    ] },
    { id: 'related-rates', name: 'Related rates', rungs: [
      [1450, 90, (r) => {
        const k = int(r, 0, 3), [a, b, c] = triple(r, 4), v = int(r, 1, 12), w = int(r, 1, 12);
        if (k === 0) return ratio(`A ladder ${c} m long leans on a vertical wall. Its foot slides away from the wall at ${v} cm/s. When the foot is ${a} m from the wall, how fast is the top moving, in cm/s? Count downward as negative.`, -a * v, b, [`$x^2 + y^2 = ${c * c}$, and $x = ${a}$ gives $y = ${b}$`, `Differentiate in $t$: $2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0$`, `$\\frac{dy}{dt} = -\\frac{${a} \\times ${v}}{${b}} = ${fr(-a * v, b)}$`], { unit: 'cm/s' });
        if (k === 1) { const s = pick(r, [1, -1]), t = pick(r, [1, -1]); if (s * a * v + t * b * w === 0) return null; return ratio(`Two straight roads cross at right angles. Car A is ${a} km from the crossing, driving ${s > 0 ? 'away from' : 'towards'} it at ${10 * v} km/h. Car B is ${b} km from it on the other road, driving ${t > 0 ? 'away from' : 'towards'} it at ${10 * w} km/h. At what rate is the distance between them changing, in km/h? Count shrinking as negative.`, 10 * (s * a * v + t * b * w), c, [`$D^2 = x^2 + y^2$, so $D = ${c}$ now`, `$D\\frac{dD}{dt} = x\\frac{dx}{dt} + y\\frac{dy}{dt} = ${a} \\times ${par(10 * s * v)} + ${b} \\times ${par(10 * t * w)} = ${10 * (s * a * v + t * b * w)}$`, `Divide by ${c}: $${fr(10 * (s * a * v + t * b * w), c)}$`], { unit: 'km/h' }); }
        if (k === 2) return ratio(`A kite flies at a constant height of ${b} m and drifts horizontally away at ${v} m/s. The string is straight. How fast is it being let out when ${c} m of string is out, in m/s?`, a * v, c, [`$x^2 + ${b}^2 = L^2$, so $x = ${a}$ when $L = ${c}$`, `$2x\\frac{dx}{dt} = 2L\\frac{dL}{dt}$`, `$\\frac{dL}{dt} = \\frac{${a} \\times ${v}}{${c}} = ${fr(a * v, c)}$`], { unit: 'm/s' });
        const R = int(r, 2, 15), q = int(r, 1, 30); return ratio(`A spherical balloon is inflated at $${4 * q}\\pi$ cm³/s. How fast is its radius growing when the radius is ${R} cm, in cm/s?`, q, R * R, ['$V = \\frac43\\pi r^3$, so $\\frac{dV}{dt} = 4\\pi r^2\\frac{dr}{dt}$', `$${4 * q}\\pi = 4\\pi \\times ${R * R} \\times \\frac{dr}{dt}$`, `$\\frac{dr}{dt} = ${fr(q, R * R)}$`], { unit: 'cm/s' });
      }],
      [1700, 130, (r) => {
        const k = int(r, 0, 3), v = int(r, 1, 12);
        if (k === 0) { const R = int(r, 1, 6), H = int(r, 2, 15), h = int(r, 1, H - 1), out = r() < 0.6; return ratio(`Water ${out ? 'drains out of' : 'is poured into'} a cone (point down) of height ${H} m and top radius ${R} m at ${v} m³/min. When the water is ${h} m deep, its depth is ${out ? 'falling' : 'rising'} at $\\frac{K}{\\pi}$ m/min. Find $K$.`, v * H * H, R * R * h * h, [`Similar triangles: the surface radius at depth $h$ is $${fr(R, H)}h$`, `$V = \\frac13\\pi r^2h = ${fr(R * R, 3 * H * H)}\\pi h^3$, so $\\frac{dV}{dt} = ${fr(R * R, H * H)}\\pi h^2\\frac{dh}{dt}$`, `$\\frac{dh}{dt} = \\frac{${v}}{${fr(R * R * h * h, H * H)}\\pi}$, so $K = ${fr(v * H * H, R * R * h * h)}$`]); }
        if (k === 1) { const [a, b, c] = triple(r, 6); return ratio(`A balloon rises straight up at ${v} m/s from a point ${a} m from a camera on level ground. The camera tilts to follow it. How fast is its angle of elevation growing when the balloon is ${b} m up, in radians per second?`, a * v, c * c, [`$\\tan\\theta = \\frac{h}{${a}}$, so $\\sec^2\\theta\\,\\frac{d\\theta}{dt} = \\frac{${v}}{${a}}$`, `The line of sight is ${c} m, so $\\cos\\theta = \\frac{${a}}{${c}}$`, `$\\frac{d\\theta}{dt} = \\frac{${v}}{${a}} \\times \\frac{${a * a}}{${c * c}} = ${fr(a * v, c * c)}$`]); }
        if (k === 2) { const L = int(r, 4, 15), p = int(r, 1, 3) + (r() < 0.5 ? 0.5 : 0), tip = r() < 0.5, n = tip ? L * v : p * v; if (L <= p + 1) return null; return ratio(`A lamp is on top of a post ${L} m high. A figure ${p} m tall moves straight away from the post at ${v} m/s. ${tip ? 'How fast is the tip of its shadow moving along the ground' : 'How fast is its shadow growing longer'}, in m/s?`, 2 * n, 2 * (L - p), [`Figure at distance $x$, shadow length $s$. Similar triangles: $\\frac{${L}}{x+s} = \\frac{${p}}{s}$`, `So $s = ${fr(2 * p, 2 * (L - p))}x$ and $\\frac{ds}{dt} = ${fr(2 * p * v, 2 * (L - p))}$`, tip ? `The tip is at $x + s$, so add ${v}: $${fr(2 * n, 2 * (L - p))}$` : `The tip would also move ${v} m/s faster than that, but the question is about the length: $${fr(2 * n, 2 * (L - p))}$`], { unit: 'm/s' }); }
        const len = int(r, 2, 12), W = int(r, 1, 5), H = int(r, 1, 5), h = pick(r, [0.25, 0.5, 0.75, 1, 1.5, 2]); if (h >= H) return null; const q = int(r, 1, 9);
        return ratio(`A trough ${len} m long has a triangular cross-section (point down), ${W} m wide at the top and ${H} m deep. Water runs in at ${q} m³/min. How fast is the level rising when the water is ${h} m deep, in m/min?`, 4 * q * H, 4 * len * W * h, [`At depth $h$ the surface is $${fr(W, H)}h$ wide, so $V = ${len} \\times \\frac12 \\times ${fr(W, H)}h^2$`, `$\\frac{dV}{dt} = ${fr(len * W, H)}h\\frac{dh}{dt}$`, `$${q} = ${fr(4 * len * W * h, 4 * H)}\\frac{dh}{dt}$, so $\\frac{dh}{dt} = ${fr(4 * q * H, 4 * len * W * h)}$`]);
      }],
    ] },
  ] },
  { n: 14, title: 'Linear approximation and differentials', skills: [
    { id: 'tangent-estimates', name: 'Estimates from the tangent line', rungs: [
      [1300, 60, (r) => {
        const [p, q] = pick(r, [[1, 2], [1, 3], [1, 4], [-1, 2], [2, 3], [3, 2], [-1, 1], [-2, 1]]), s = int(r, 2, q === 1 ? 10 : q === 2 ? 10 : q === 3 ? 5 : 3), a = s ** q, dd = nonzero(r, -9, 9), whole = a > 20 && r() < 0.4, h = whole ? dd * 10 : dd, x = round(a + h / 10, 1); // step h/10
        const name = p === 1 ? (q === 2 ? '\\sqrt{x}' : `\\sqrt[${q}]{x}`) : p === -1 ? (q === 2 ? '\\frac{1}{\\sqrt{x}}' : '\\frac{1}{x}') : p === -2 ? '\\frac{1}{x^2}' : `x^{${p}/${q}}`;
        // s^p + (p/q) s^(p-q) h/10
        const N = p - q < 0 ? q - p : 0, M = p - q > 0 ? s ** (p - q) : 1, den = 10 * q * s ** N, top = (p >= 0 ? s ** p : 1) * den, b = p >= 0 ? 1 : s ** -p, n = top + p * h * M * b, m = den * b;
        return ratio(`What exact estimate does the tangent line to $y = ${name}$ at $x = ${a}$ give for the value at $x = ${x}$?`, n, m,
          [`At $x = ${a}$ the value is $${fr(p >= 0 ? s ** p : 1, b)}$`, `The slope there is $${fr(p, q)}x^{${fr(p - q, q)}} = ${fr(p * M, q * s ** N)}$`, `Step $${round(h / 10, 1)}$: $${fr(p >= 0 ? s ** p : 1, b)} + ${par(round(h / 10, 1))} \\times ${p < 0 ? `\\left(${fr(p * M, q * s ** N)}\\right)` : fr(p * M, q * s ** N)} = ${fr(n, m)}$`]);
      }],
      [1650, 110, (r) => {
        const k = int(r, 0, 2), c = int(r, 1, 20), d = pick(r, [2, 4, 5, 8, 10, 16, 20, 25, 40, 50]), s = int(r, 2, 8);
        const [tex, a, n, m, dd, why] = k === 0 ? [`${co(c)}\\sqrt{x}`, s * s, c, 8 * s ** 3 * d * d, `\\frac{${c}}{4}x^{-3/2}`, fr(c, 4 * s ** 3)] : k === 1 ? [`${co(c)}\\ln x`, s, c, 2 * s * s * d * d, `\\frac{${c}}{x^2}`, fr(c, s * s)] : [`\\frac{${c}}{x}`, s, c, s ** 3 * d * d, `\\frac{${2 * c}}{x^3}`, fr(2 * c, s ** 3)];
        const [N, M] = red(m, n); if (M !== 1) return null;
        return num(`$f(x) = ${tex}$ is replaced by its tangent line at $x = ${a}$ to estimate $f(${round(a + 1 / d, 4)})$. Using the largest value of $|f''|$ on the interval between them, the error is guaranteed to be at most $\\frac{1}{N}$. Find $N$.`, N,
          [`The bound is $\\frac{M}{2}h^2$ with $h = ${round(1 / d, 4)}$`, `$|f''(x)| = ${dd}$, which is largest at the left end $x = ${a}$: $M = ${why}$`, `$\\frac12 \\times ${why} \\times \\frac{1}{${d * d}} = \\frac{1}{${N}}$`]);
      }],
    ] },
    { id: 'error-spread', name: 'How measuring errors spread', rungs: [
      [1350, 45, (r) => {
        const half = () => pick(r, [0.5, 1, 1.5, 2, 3, 4]), [a, b, c] = [half(), half(), half()], [p, q, s] = [int(r, 1, 9) / 10, int(r, 1, 9) / 10, int(r, 1, 9) / 10], e = (n) => (n === 1 ? '' : Number.isInteger(n) ? `^{${n}}` : `^{${2 * n}/2}`), ans = round(a * p + b * q + c * s, 4);
        return num(`$Q = \\frac{k\\,x${e(a)}y${e(b)}}{z${e(c)}}$, with $k$ an exact constant. The possible errors are ${p}% in $x$, ${q}% in $y$ and ${s}% in $z$. To first order, what is the largest possible percentage error in $Q$?`, ans,
          [`Take logs, then differentials: $\\frac{dQ}{Q} = ${plus(term(a, '\\frac{dx}{x}'), term(b, '\\frac{dy}{y}'), term(-c, '\\frac{dz}{z}'))}$`, 'In the worst case every part pushes the same way, so add the sizes', `$${a} \\times ${p} + ${b} \\times ${q} + ${c} \\times ${s} = ${ans}$`], { unit: '%' });
      }],
      [1500, 70, (r) => {
        const k = int(r, 0, 1), R = int(r, 2, 12), h = int(r, 3, 20), dr = pick(r, [0.1, 0.2, 0.3, 0.05]), dh = pick(r, [0.1, 0.2, 0.3, 0.5]);
        if (k) { const cone = r() < 0.5, d = cone ? 3 : 1, n = Math.round(100 * (2 * R * h * dr + R * R * dh)); return ratio(`A ${cone ? 'cone' : 'cylinder'} has radius ${R} cm and height ${h} cm, each measured with a possible error: up to ${dr} cm in the radius and ${dh} cm in the height. By differentials, the largest error in its volume is $K\\pi$ cm³. Find $K$.`, n, 100 * d, [`$V = ${cone ? '\\frac13' : ''}\\pi r^2h$, so $dV = ${cone ? '\\frac13' : ''}\\pi(2rh\\,dr + r^2\\,dh)$`, `$2 \\times ${R} \\times ${h} \\times ${dr} + ${R * R} \\times ${dh} = ${n / 100}$`, `$K = ${fr(n, 100 * d)}$`]); }
        const a = int(r, 2, 5), b = int(r, 1, 3), q = int(r, 1, 9) / 10, p = int(r, 1, 20) / 10, T = round(a * p + b * q, 4);
        return num(`$Q = k\\,x^{${a}}${pw('y', b)}$ must be known to within ${T}%. $y$ is known to within ${q}%. To first order and in the worst case, to within what percentage must $x$ be known?`, p, [`Percentage errors add with the powers as weights: $${a}p + ${b} \\times ${q} = ${T}$`, `$${a}p = ${round(a * p, 4)}$, so $p = ${p}$`], { unit: '%' });
      }],
    ] },
  ] },
  { n: 15, title: 'The Mean Value Theorem', skills: [
    { id: 'mvt-point', name: 'Find the point the theorem promises', rungs: [
      [1400, 60, (r) => {
        const k = int(r, 0, 1), m = nonzero(r, -6, 6), n = int(r, 0, 9);
        if (k) { const u = int(r, 1, 5), v = u + int(r, 1, 6), t = int(r, 1, 3), a = t * u * u, b = t * v * v, c = nonzero(r, -9, 9); return num(`$f(x) = ${plus(term(m, 'x'), `${c < 0 ? '-' : ''}\\frac{${Math.abs(c)}}{x}`, term(n))}$ on $[${a}, ${b}]$. Find the $c$ that the Mean Value Theorem promises.`, t * u * v, [`Average slope: $${m} + \\frac{1}{${b - a}}\\left(\\frac{${c}}{${b}} - \\frac{${c}}{${a}}\\right) = ${m} - \\frac{${c}}{${a * b}}$`, `$f'(c) = ${m} - \\frac{${c}}{c^2}$`, `So $c^2 = ${a * b}$ and, inside the interval, $c = ${t * u * v}$`].map((s) => s.replace(/- \\frac\{-/g, '+ \\frac{'))); }
        const u = int(r, 0, 7), v = u + int(r, 1, 6), g = nonzero(r, -6, 6);
        return ratio(`$f(x) = ${plus(term(g, '\\sqrt{x}'), term(m, 'x'), term(n))}$ on $[${u * u}, ${v * v}]$. Find the $c$ that the Mean Value Theorem promises.`, (u + v) ** 2, 4, [`Average slope: $${m} + ${par(g)} \\times \\frac{${v} - ${u}}{${v * v} - ${u * u}} = ${m} + \\frac{${g}}{${u + v}}$`, `$f'(c) = ${m} + \\frac{${g}}{2\\sqrt{c}}$`, `So $2\\sqrt{c} = ${u + v}$ and $c = ${fr((u + v) ** 2, 4)}$`]);
      }],
      [1650, 90, (r) => {
        const a = int(r, 0, 6), b = a + int(r, 1, 6), p = nonzero(r, -5, 5), s = nonzero(r, -4, 4), q = int(r, -9, 9), t = int(r, -9, 9);
        return ratio(`Let $f(x) = ${poly([p, 0, q])}$ and $g(x) = ${poly([s, 0, 0, t])}$ on $[${a}, ${b}]$. Find the $c$ in the open interval with $\\frac{f(${b})-f(${a})}{g(${b})-g(${a})} = \\frac{f'(c)}{g'(c)}$, as Cauchy's Mean Value Theorem promises.`, 2 * (b ** 3 - a ** 3), 3 * (b * b - a * a),
          [`Left side: $\\frac{${p}(${b * b - a * a})}{${s}(${b ** 3 - a ** 3})}$`, `Right side: $\\frac{${2 * p}c}{${3 * s}c^2} = \\frac{${2 * p}}{${3 * s}c}$`, `$c = \\frac{2 \\times ${b ** 3 - a ** 3}}{3 \\times ${b * b - a * a}} = ${fr(2 * (b ** 3 - a ** 3), 3 * (b * b - a * a))}$`]);
      }],
    ] },
    { id: 'derivative-bounds', name: 'What a bound on the slope forces', rungs: [
      [1300, 45, (r) => {
        const a = int(r, -4, 4), b = a + int(r, 2, 9), v = int(r, -9, 9), m = int(r, -7, 3), M = m + int(r, 2, 9), back = r() < 0.4, h = b - a, lo = back ? v - M * h : v + m * h, hi = back ? v - m * h : v + M * h;
        return nums(`$f$ is differentiable everywhere, $f(${back ? b : a}) = ${v}$, and $${m} \\le f'(x) \\le ${M}$ for all $x$. Find the smallest and largest possible values of $f(${back ? a : b})$.`, [['Smallest', lo], ['Largest', hi]],
          [`$f(${b}) - f(${a}) = f'(c) \\times ${h}$ for some $c$ in between`, `So $${m * h} \\le f(${b}) - f(${a}) \\le ${M * h}$`, back ? `$f(${a}) = ${v} - (\\text{that change})$, from $${lo}$ to $${hi}$` : `Add ${v}: from $${lo}$ to $${hi}$. Straight lines reach both ends`]);
      }],
      [1750, 110, (r) => {
        const b = int(r, 2, 12), a = int(r, -3, 3), M = int(r, 2, 7), u = int(r, -9, 9), v = int(r, -9, 9); if (Math.abs(u - v) >= M * b || u === v) return null; const top = (u + v + M * b) / 2, x = a + (v - u + M * b) / (2 * M); if (!clean(v - u + M * b, 2 * M)) return null;
        return nums(`$f$ is differentiable with $|f'(x)| \\le ${M}$ everywhere, $f(${a}) = ${u}$ and $f(${a + b}) = ${v}$. No such $f$ can go above height $H$ on $[${a}, ${a + b}]$, and $H$ is the smallest number with that property. Find $H$, and the $x$ where such functions come closest to it.`, [['H', top], ['x', x]],
          [`From the left, $f(x) \\le ${u} + ${M}${off(a)}$. From the right, $f(x) \\le ${v} + ${M}(${a + b}-x)$`, `The first rises and the second falls, so the ceiling is highest where they cross`, `$${2 * M}x = ${v - u + M * (2 * a + b)}$ gives $x = ${x}$ and height $${top}$`]);
      }],
    ] },
  ] },
  { n: 16, title: 'Maxima, minima and the shape of a graph', skills: [
    { id: 'slope-signs', name: 'Read the shape from the first derivative', rungs: [
      [1350, 50, (r) => {
        const x = inOrder(several(r, -7, 9, 3)), e = shuffle(r, [pick(r, [1, 3]), pick(r, [1, 3]), pick(r, [2, 4])]), k = nonzero(r, -5, 5), odd = x.filter((_, i) => e[i] % 2), even = x[e.findIndex((z) => z % 2 === 0)], [mx, mn] = k < 0 ? [odd[1], odd[0]] : [odd[0], odd[1]];
        return nums(`$f'(x) = ${co(k)}${sample(r, [0, 1, 2], 3).map((i) => pw(off(x[i]), e[i])).join('')}$. Where does $f$ have a local maximum, and where a local minimum?`, [['$x$ at maximum', mx], ['$x$ at minimum', mn]],
          [`$f'$ changes sign only at factors with an odd power: $x = ${odd[0]}$ and $x = ${odd[1]}$`, `At $x = ${even}$ the slope is 0 but keeps its sign, so that's neither`, `For large $x$ the slope is ${k > 0 ? 'positive' : 'negative'}, so it goes ${k > 0 ? '+, −, +' : '−, +, −'} across those two points`, `Maximum (+ to −) at $${mx}$, minimum (− to +) at $${mn}$`]);
      }],
      [1550, 70, (r) => {
        const x = inOrder(several(r, -7, 8, 3)), e = shuffle(r, [1, 1, r() < 0.7 ? 2 : 1]), k = pick(r, [1, -1]), f = (t) => k * x.reduce((s, a, i) => s * (t - a) ** e[i], 1), lo = x[0] - 1, hi = x[2] + 1; let m = 0; for (const [, y] of curve(f, lo, hi, 200)) m = Math.max(m, Math.abs(y)); if (x[1] - x[0] > 3 || x[2] - x[1] > 3) return null;
        const c = pick(r, [2, 3, 4]) / m, odd = x.filter((_, i) => e[i] === 1), deg = e.reduce((a, b) => a + b, 0), sgn = (t) => Math.sign(f(t)), maxima = odd.filter((a) => sgn(a - 0.01) > 0), minima = odd.filter((a) => sgn(a - 0.01) < 0), wantMax = maxima.length === 1; if (!wantMax && minima.length !== 1) return null;
        return nums(`This is the graph of the derivative $f'$, not of $f$. Find the $x$ where $f$ has its only local ${wantMax ? 'maximum' : 'minimum'}, and the number of inflection points of $f$ in the interval shown.`, [['x', (wantMax ? maxima : minima)[0]], ['Inflections', deg - 1]],
          [`A local ${wantMax ? 'maximum' : 'minimum'} needs $f'$ to cross zero going ${wantMax ? 'down' : 'up'}: at $x = ${(wantMax ? maxima : minima)[0]}$`, e.includes(2) ? `At $x = ${x[e.indexOf(2)]}$ the curve only touches the axis, so $f$ has no extremum there` : 'The other crossings go the opposite way', `$f$ has an inflection wherever $f'$ turns round, at a peak or a trough: ${deg - 1} times`],
          { show: { plot: { x: [lo, hi], y: [-4.5, 4.5], curves: [curve((t) => c * f(t), lo, hi, 90)], points: x.map((a) => [a, 0, `${a}`]) } } });
      }],
    ] },
    { id: 'global-extremes', name: 'Highest and lowest values', rungs: [
      [1400, 90, (r) => {
        const [p, q] = inOrder(several(r, -4, 5, 2)), m = pick(r, [1, -1, 1, 2]), c = [2 * m, -3 * m * (p + q), 6 * m * p * q, int(r, -9, 9)], a = p - int(r, 0, 2), b = q + int(r, -1, 3); if (a >= b || b <= p) return null;
        const pts = inOrder([...new Set([a, b, ...[p, q].filter((t) => t > a && t < b)])]), v = pts.map((t) => P(c, t));
        return nums(`Find the greatest and least values of $f(x) = ${poly(c)}$ on $[${a}, ${b}]$.`, [['Greatest', Math.max(...v)], ['Least', Math.min(...v)]],
          [`$f'(x) = ${poly(D(c))} = ${6 * m}${off(p)}${off(q)}$`, `Check the ends and any critical point inside: $x = ${pts.join(',\\ ')}$`, `The values are $${v.join(',\\ ')}$`]);
      }],
      [1700, 110, (r) => {
        const [p, q] = inOrder(several(r, -4, 5, 2)), m = pick(r, [1, 1, 2, -1]), s = int(r, -9, 9), c = [2 * m, -3 * m * (p + q), 6 * m * p * q, s], u = P(c, p), v = P(c, q), lo = Math.min(u, v) + 1, hi = Math.max(u, v) - 1; if (hi < lo + 3) return null;
        return nums(`Find the smallest and largest integers $k$ for which $${poly(c)} = k$ has three different real solutions.`, [['Smallest k', lo], ['Largest k', hi]],
          [`The left side has derivative $${6 * m}${off(p)}${off(q)}$, so it turns at $x = ${p}$ and $x = ${q}$`, `Its heights there are $${u}$ and $${v}$`, 'The horizontal line at height $k$ cuts the curve three times only strictly between those heights', `So $k$ runs from $${lo}$ to $${hi}$`]);
      }],
    ] },
    { id: 'inflections', name: 'Concavity and inflection points', rungs: [
      [1450, 60, (r) => {
        const [p, q] = inOrder(several(r, -6, 6, 2)), m = pick(r, [1, 2, -1, -2]), k = int(r, -9, 9), c = int(r, -9, 9), f = [m, -2 * m * (p + q), 6 * m * p * q, k, c];
        return nums(`Find the $x$-coordinates of the two inflection points of $y = ${poly(f)}$.`, [['Smaller x', p], ['Larger x', q]],
          [`$y'' = ${poly(D(D(f)))}$`, `$= ${12 * m}${off(p)}${off(q)}$`, `It changes sign at both $x = ${p}$ and $x = ${q}$, so both are inflections`]);
      }],
      [1650, 100, (r) => {
        const s = int(r, 1, 3), n = s * s, m = int(r, 2, 24), A = int(r, 2, 20);
        return nums(`A drug's concentration $t$ hours after a dose is $C(t) = ${A}${pw('t', n)}e^{-t/${m}}$. When does it peak, and when, after the peak, is it falling fastest? Answer in hours.`, [['Peak', n * m], ['Falling fastest', (n + s) * m]],
          [`$C'(t) = ${A}${n === 1 ? '' : pw('t', n - 1)}e^{-t/${m}}\\left(${n} - \\frac{t}{${m}}\\right)$, which is 0 at $t = ${n * m}$`, `It falls fastest where $C'$ is least, so where $C'' = 0$`, `$C'' = 0$ gives $\\left(\\frac{t}{${m}}\\right)^2 - ${2 * n}\\left(\\frac{t}{${m}}\\right)${n * n - n ? `+${n * n - n}` : ''} = 0$, so $\\frac{t}{${m}} = ${n} \\pm ${s}$`, `After the peak: $t = ${(n + s) * m}$`]);
      }],
    ] },
  ] },
  { n: 17, title: 'Optimisation', skills: [
    { id: 'best-shape', name: 'The best shape for the job', rungs: [
      [1400, 80, (r) => {
        const d = int(r, 0, 5), river = r() < 0.5, x = int(r, 2, 90), s = d + 2, t = river ? 1 : 2, F = 2 * s * x; if (F % t || (!river && !d && r() < 0.8)) return null; const y = F / (2 * t);
        return num(`A farmer has ${F} m of fencing for a rectangular field${river ? ' beside a straight river. The river side needs no fence' : ''}. ${d ? `${d === 1 ? 'One extra fence divides' : `${d} extra fences divide`} the field, ${d === 1 ? '' : 'each '}${river ? 'running at right angles to the river' : 'parallel to one pair of sides'}. ` : ''}What is the largest total area, in m²?`, x * y,
          [`Let $x$ be the length of the ${s} parallel fences and $y$ the other side: $${s}x + ${co(t)}y = ${F}$`, `Area $= x \\times \\frac{${F}-${s}x}{${t}}$, whose derivative is 0 when $${2 * s}x = ${F}$, so $x = ${x}$`, `Then $y = ${y}$ and the area is $${x * y}$`], { unit: 'm²' });
      }],
      [1700, 130, (r) => {
        const k = r(), p = int(r, 1, 30), q = int(r, 1, 30);
        if (k < 0.2) { const [a, b, c] = pick(r, [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]]), g = int(r, 1, 6), x = g * (a + b - c); return ratio(`Equal squares are cut from the corners of a sheet ${g * a} cm by ${g * b} cm and the sides are folded up to make an open box. What cut length, in cm, gives the largest volume?`, x, 6, [`$V = x(${g * a}-2x)(${g * b}-2x)$ for $0 < x < ${g * a / 2}$`, `$V' = ${poly([12, -4 * g * (a + b), g * g * a * b])} = 0$`, `$x = ${fr(x, 6)}$ or $x = ${fr(g * (a + b + c), 6)}$; the second is too big to cut`]); }
        if (k < 0.75) { if (p === q) return null; const open = r() < 0.5; return ratio(`A cylindrical can of fixed volume ${open ? 'has a base but no lid' : 'has a base and a lid'}. Metal for the ${open ? 'base' : 'two ends'} costs ${p}p per cm² and for the curved side ${q}p per cm². In the cheapest can, what is $\\frac{h}{r}$, height divided by radius?`, (open ? 1 : 2) * p, q, [`Cost $= ${open ? p : 2 * p}\\pi r^2 + ${2 * q}\\pi rh$ with $h = \\frac{V}{\\pi r^2}$`, `So cost $= ${open ? p : 2 * p}\\pi r^2 + \\frac{${2 * q}V}{r}$, and the derivative is 0 when $${open ? 2 * p : 4 * p}\\pi r^3 = ${2 * q}V$`, `Put $V = \\pi r^2h$ back: $\\frac{h}{r} = ${fr((open ? 1 : 2) * p, q)}$`]); }
        const s = int(r, 1, 8), a = int(r, 1, 6), c = 3 * a * s * s, e = int(r, 0, 9);
        return num(`A rectangle has its base on the line $y = ${e}$ and its top corners on $y = ${c + e} - ${co(a)}x^2$, above that line. What is its largest possible area?`, 4 * a * s ** 3, [`With half-width $x$, the height is $${c} - ${co(a)}x^2$ and the area is $2x(${c} - ${co(a)}x^2)$`, `The derivative $${2 * c} - ${6 * a}x^2$ is 0 at $x = ${s}$`, `Area: $${2 * s} \\times ${2 * a * s * s} = ${4 * a * s ** 3}$`]);
      }],
      [1900, 180, (r) => {
        const u = r();
        if (u < 0.15) { const m = int(r, 2, 9), n = int(r, 2, 9), [p, q] = [m ** 3, n ** 3]; return num(`A corridor ${p} cm wide turns a right-angled corner into one ${q} cm wide. The longest thin rod that can be carried round the corner, kept level, is $L$ cm long. Find $L^{2/3}$, which is a whole number.`, m * m + n * n, [`At angle $\\theta$ a rod touching the inner corner and both outer walls has length $\\frac{${p}}{\\sin\\theta} + \\frac{${q}}{\\cos\\theta}$`, 'The rod must pass the tightest position, so $L$ is the least of these lengths', `The derivative is 0 when $\\tan^3\\theta = \\frac{${p}}{${q}}$, which gives $L = (${p}^{2/3}+${q}^{2/3})^{3/2}$`, `$L^{2/3} = ${m * m} + ${n * n} = ${m * m + n * n}$`]); }
        if (u < 0.25) { const R = int(r, 1, 90); return ratio(`A cone has a flat base and just contains a ball of radius ${R} cm, which touches the base and the sloping side all round. The smallest volume such a cone can have is $K\\pi$ cm³. Find $K$.`, 8 * R ** 3, 3, [`Let the height be $h$ and the base radius $x$. Similar triangles in the cross-section give $x^2 = \\frac{${R * R}h}{h-${2 * R}}$`, `$V = \\frac{\\pi}{3}x^2h = \\frac{${R * R}\\pi}{3} \\cdot \\frac{h^2}{h-${2 * R}}$`, `$V' = 0$ when $2h(h-${2 * R}) = h^2$, so $h = ${4 * R}$ and $x^2 = ${2 * R * R}$`, `$K = \\frac13 \\times ${2 * R * R} \\times ${4 * R} = ${fr(8 * R ** 3, 3)}$`]); }
        const R = int(r, 2, 60), cone = r() < 0.12, t = int(r, 2, 40); return cone ? ratio(`A cone is cut from a solid ball of radius ${R} cm, with its tip and the rim of its base on the surface. The largest volume it can have is $K\\pi$ cm³. Find $K$.`, 32 * R ** 3, 81, [`With the base $x$ beyond the centre, height is $${R}+x$ and base radius squared is $${R * R}-x^2$`, `$V = \\frac{\\pi}{3}(${R * R}-x^2)(${R}+x)$, and $V' = 0$ gives $x = \\frac{${R}}{3}$`, `$V = \\frac{\\pi}{3} \\times \\frac{8}{9} \\times ${R * R} \\times \\frac43 \\times ${R} = \\frac{32}{81} \\times ${R ** 3}\\pi$`, `$K = ${fr(32 * R ** 3, 81)}$`])
          : ratio(`A cone has base radius ${R} cm and height ${t} cm. A cylinder stands inside it on the same base plane, with the same axis. The largest volume it can have is $K\\pi$ cm³. Find $K$.`, 4 * R * R * t, 27, [`A cylinder of radius $x$ reaches height $${t}\\left(1-\\frac{x}{${R}}\\right)$`, `$V = ${co(t)}\\pi x^2\\left(1-\\frac{x}{${R}}\\right)$, and $V' = 0$ gives $x = \\frac23 \\times ${R}$`, `$V = ${co(t)}\\pi \\times \\frac49 \\times ${R * R} \\times \\frac13$, so $K = ${fr(4 * R * R * t, 27)}$`]);
      }],
    ] },
    { id: 'best-path', name: 'Nearest points and quickest routes', rungs: [
      [1450, 80, (r) => {
        const m = pick(r, [1, 2, 3, -1, -2, -3]), c = int(r, -9, 9), x = int(r, -5, 6), t = nonzero(r, -4, 4), p = x + m * t, q = m * x + c - t;
        return nums(`Which point of the line $y = ${poly([m, c])}$ is closest to $(${p}, ${q})$?`, [['x', x], ['y', m * x + c]],
          [`Minimise the squared distance $S = ${pw(off(p), 2)} + (${poly([m, c - q])})^2$`, `$\\frac{S'}{2} = ${poly([1, -p])} ${sg(m)}(${poly([m, c - q])}) = ${poly([1 + m * m, -p + m * (c - q)])}$`, `So $x = ${x}$, $y = ${m * x + c}$. The joining segment is perpendicular to the line`]);
      }],
      [1850, 150, (r) => {
        const [a, b, c] = triple(r), k = int(r, 1, 3), g = int(r, 1, 6), h = 5 * g * b / 5, off1 = g * a, d = off1 + int(r, 5, 60), run = d - off1; // sin = a/c
        if (r() < 0.65) return num(`An amphibious robot moves at ${c * k} m/s along a straight shore and at ${a * k} m/s through water. A buoy is ${h} m out from the shore, level with a point ${d} m along the shore from the robot. How far along the shore should the robot go before entering the water, to reach the buoy soonest?`, run, [`Entering the water after $x$ m takes $T = \\frac{x}{${c * k}} + \\frac{\\sqrt{(${d}-x)^2+${h}^2}}{${a * k}}$ seconds`, `$T' = 0$ when $\\frac{${d}-x}{\\sqrt{(${d}-x)^2+${h}^2}} = \\frac{${a * k}}{${c * k}}$, the sine of the angle in the water`, `So $\\tan = \\frac{${a}}{${b}}$ and $${d}-x = ${h} \\times \\frac{${a}}{${b}} = ${off1}$`, `$x = ${run}$`], { unit: 'm' });
        const A = pick(r, [1, 2, 3, 0.5]), y = int(r, 1, 40), s = int(r, -9, 9); if (2 * A * y <= 1) return null;
        return ratio(`What is the square of the shortest distance from $(0, ${y + s})$ to the curve $y = ${A === 1 ? '' : A === 0.5 ? '\\frac12 ' : A}x^2${s ? sg(s) : ''}$?`, 4 * A * y - 1, 4 * A * A, [`Let $u$ be the curve's height above $${s}$, so $x^2 = ${fr(2, 2 * A)}u$`.replace('$1u', '$u').replace('= 1u', '= u'), `Squared distance: $S = ${fr(2, 2 * A)}u + (u - ${y})^2$ for $u \\ge 0$`.replace('= 1u', '= u'), `$S' = 0$ at $u = ${fr(4 * A * y - 2, 4 * A)}$, which is allowed, and beats the point at the bottom`, `$S = ${fr(4 * A * y - 1, 4 * A * A)}$`]);
      }],
    ] },
  ] },
  { n: 18, title: "L'Hôpital's rule and indeterminate forms", skills: [
    { id: 'lhopital-ratios', name: 'Ratios that need more than one step', rungs: [
      [1500, 80, (r) => {
        const a = int(r, 1, 9), b = int(r, 1, 16), c = int(r, 1, 9), k = int(r, 0, 6), q = (t, n, d, s) => ratio(`Find $${lim(0)} ${t}$.`, n, d, s);
        const x = `${co(a)}x`;
        if (k === 0) return q(`\\frac{e^{${x}}-1-${x}}{1-\\cos ${co(b)}x}`, a * a, b * b, [`$\\frac00$: differentiate to $\\frac{${a}e^{${x}}-${a}}{${b}\\sin ${co(b)}x}$, still $\\frac00$`, `Again: $\\frac{${a * a}e^{${x}}}{${b * b}\\cos ${co(b)}x}$`, `Now put $x = 0$: $${fr(a * a, b * b)}$`]);
        if (k === 1) return q(`\\frac{${x}-\\sin ${x}}{${co(b)}x^3}`, a ** 3, 6 * b, [`$\\frac00$: differentiate to $\\frac{${a}-${co(a)}\\cos ${x}}{${3 * b}x^2}$, still $\\frac00$`, `Again: $\\frac{${co(a * a)}\\sin ${x}}{${6 * b}x}$, still $\\frac00$. Again: $\\frac{${co(a ** 3)}\\cos ${x}}{${6 * b}}$`, `At 0: $${fr(a ** 3, 6 * b)}$`]);
        if (k === 2) return q(`\\frac{\\tan ${x}-${x}}{${co(b)}x^3}`, a ** 3, 3 * b, [`$\\frac00$: differentiate to $\\frac{${co(a)}\\sec^2 ${x}-${a}}{${3 * b}x^2} = \\frac{${co(a)}\\tan^2 ${x}}{${3 * b}x^2}$`, `$\\frac{\\tan ${x}}{x} \\to ${a}$, so this tends to $\\frac{${a} \\times ${a * a}}{${3 * b}} = ${fr(a ** 3, 3 * b)}$`]);
        if (k === 3) return q(`\\frac{\\ln(1+${x})-${x}}{${co(b)}x\\sin ${co(c)}x}`, -a * a, 2 * b * c, [`$\\sin ${co(c)}x$ behaves like $${co(c)}x$, so study $\\frac{\\ln(1+${x})-${x}}{${co(b * c)}x^2}$, which is $\\frac00$`, `Twice: $\\frac{-${a * a}/(1+${x})^2}{${2 * b * c}}$`, `At 0: $${fr(-a * a, 2 * b * c)}$`]);
        if (k === 4) { if (a === b) return null; return q(`\\frac{e^{${x}}-e^{${co(b)}x}}{${plus(term(c, 'x'), `\\sin ${co(a)}x`)}}`, a - b, c + a, [`$\\frac00$: differentiate to $\\frac{${co(a)}e^{${x}}-${co(b)}e^{${co(b)}x}}{${c}+${co(a)}\\cos ${x}}$`, `At 0: $\\frac{${a - b}}{${c + a}} = ${fr(a - b, c + a)}$. It is no longer indeterminate, so stop`]); }
        if (k === 5) return q(`\\frac{e^{${x}}-e^{-${x}}-${2 * a}x}{${co(b)}x^3}`, a ** 3, 3 * b, [`$\\frac00$: differentiate to $\\frac{${co(a)}e^{${x}}+${co(a)}e^{-${x}}-${2 * a}}{${3 * b}x^2}$`, `Twice more: $\\frac{${co(a ** 3)}(e^{${x}}+e^{-${x}})}{${6 * b}}$`, `At 0: $${fr(a ** 3, 3 * b)}$`]);
        return q(`\\frac{\\arctan ${x}-${x}}{${co(b)}x^3}`, -(a ** 3), 3 * b, [`$\\frac00$: differentiate to $\\frac{\\frac{${a}}{1+${co(a * a)}x^2}-${a}}{${3 * b}x^2}$`, `The top is $\\frac{-${co(a ** 3)}x^2}{1+${co(a * a)}x^2}$, so the $x^2$ cancels`, `At 0: $${fr(-(a ** 3), 3 * b)}$`]);
      }],
      [1700, 100, (r) => {
        if (r() < 0.45) {
          const p = nonzero(r, -5, 5), k = nonzero(r, -4, 6), t = int(r, 0, 3); const [g, g0, g1, g2] = t === 0 ? [`${co(k)}e^{${co(p)}x}`, k, k * p, k * p * p / 2] : t === 1 ? [`${co(k)}\\cos ${co(Math.abs(p))}x${sg(p)}x`.replace(/([+-])1x/, '$1x'), k, p, -k * p * p / 2] : t === 2 ? [`${co(4 * k)}\\sqrt{1+${co(2 * Math.abs(p))}x}`, 4 * k, 4 * k * Math.abs(p), -2 * k * p * p] : [`${co(k)}\\ln(1+${co(Math.abs(p))}x)${sg(p)}`, p, k * Math.abs(p), -k * p * p / 2];
          return nums(`$${lim(0)} \\frac{${g} - a - bx}{x^2}$ exists and equals $L$. Find $a$, $b$ and $L$.`, [['a', g0], ['b', g1], ['L', g2]], [`The top must tend to 0, so $a = g(0) = ${g0}$, where $g(x) = ${g}$`, `After one step the limit is that of $\\frac{g'(x)-b}{2x}$, so $b = g'(0) = ${g1}$`, `After another, $L = \\frac{g''(0)}{2} = ${g2}$`]);
        }
        const a = int(r, 2, 15), b = int(r, 1, 15), c = int(r, 1, 9), k = int(r, 0, 4), q = (to, t, n, d, s) => ratio(`Find $${lim(to)} \\left(${t}\\right)$.`, n, d, s);
        if (k === 0) return q('0^+', `\\frac{${a * b}}{e^{${b}x}-1} - \\frac{${a}}{x}`.replace('{1x}', '{x}'), -a * b, 2, [`$\\infty - \\infty$: combine to $\\frac{${a * b}x - ${a}(e^{${co(b)}x}-1)}{x(e^{${co(b)}x}-1)}$, now $\\frac00$`, `The bottom behaves like $${co(b)}x^2$, and the top like $-${a} \\times \\frac{(${co(b)}x)^2}{2}$`, `The limit is $${fr(-a * b, 2)}$`]);
        if (k === 1) return q('0', `\\frac{${co(c)}}{x^2} - \\frac{${a * c}}{x\\tan ${a}x}`.replace('\\frac{}', '\\frac{1}'), a * a * c, 3, [`Combine: $\\frac{${co(c)}(\\tan ${a}x - ${a}x)}{x^2\\tan ${a}x}$, which is $\\frac00$`, `$\\tan u - u$ behaves like $\\frac{u^3}{3}$, so the top is about $${fr(c * a ** 3, 3)}x^3$ and the bottom about $${a}x^3$`, `The limit is $${fr(a * a * c, 3)}$`]);
        if (k === 2) return q('\\infty', `${co(c)}x\\ln\\frac{${poly([a, b])}}{${poly([a, -c])}}`, c * (b + c), a, ['$\\infty \\times 0$: write $x$ as $\\frac{1}{1/x}$ to get $\\frac00$', `$\\ln\\frac{${poly([a, b])}}{${poly([a, -c])}} = \\ln\\left(1+\\frac{${b}}{${a}x}\\right) - \\ln\\left(1-\\frac{${c}}{${a}x}\\right)$, which is about $\\frac{${b + c}}{${a}x}$`, `Times $${co(c)}x$: $${fr(c * (b + c), a)}$`]);
        if (k === 3) return q('\\infty', `${co(b)}x^2\\left(1-\\cos\\frac{${a}}{x}\\right)`, b * a * a, 2, ['Put $t = \\frac1x \\to 0^+$', `$\\frac{${b}(1-\\cos ${a}t)}{t^2}$ is $\\frac00$. Two steps give $\\frac{${b * a * a}\\cos ${a}t}{2}$`, `The limit is $${fr(b * a * a, 2)}$`]);
        return q('0', `\\frac{${co(c)}}{\\ln(1+${a}x)} - \\frac{${co(c)}}{${a}x}`.replace(/\\frac\{\}/g, '\\frac{1}'), c, 2, [`Combine: $\\frac{${co(c)}(${a}x-\\ln(1+${a}x))}{${a}x\\ln(1+${a}x)}$, which is $\\frac00$`, `With $u = ${a}x$ the top behaves like $${co(c)}\\frac{u^2}{2}$ and the bottom like $u^2$`, `The limit is $${fr(c, 2)}$`]);
      }],
      [2000, 160, (r) => {
        const p = int(r, 1, 5), q = int(r, 1, 5); if (p === q) return null;
        const a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), c = -(a * p + b * q), L = -(a * p ** 3 + b * q ** 3); if (!c || !L) return null;
        return nums(`$${lim(0)} \\frac{a\\sin ${co(p)}x + b\\sin ${co(q)}x ${sg(c).replace(/1$/, Math.abs(c) === 1 ? '' : '1')}x}{x^3} = ${fr(L, 6)}$. Find $a$ and $b$.`, [['a', a], ['b', b]], [`Near 0 the top is $(${co(p)}a + ${co(q)}b ${sg(c)})x - \\frac{${co(p ** 3)}a + ${co(q ** 3)}b}{6}x^3 + \\cdots$`, `For a finite limit the $x$ term must be 0: $${co(p)}a + ${co(q)}b = ${-c}$`, `The $x^3$ term gives $${co(p ** 3)}a + ${co(q ** 3)}b = ${-L}$`, `Solve the pair: $a = ${a}$, $b = ${b}$`]);
      }],
    ] },
    { id: 'power-forms', name: 'One to the infinity and its relatives', rungs: [
      [1500, 60, (r) => {
        const a = int(r, 1, 5), b = int(r, -9, 9), c = int(r, -9, 9), d = nonzero(r, -6, 6), e = int(r, -9, 9); if (b === c) return null;
        return ratio(`$${lim('\\infty')} \\left(\\frac{${poly([a, b])}}{${poly([a, c])}}\\right)^{${poly([d, e])}} = e^k$. Find $k$.`, d * (b - c), a,
          [`The form is $1^\\infty$, so take logs: $(${poly([d, e])})\\ln\\left(1+\\frac{${b - c}}{${poly([a, c])}}\\right)$`, `For large $x$ the logarithm is about $\\frac{${b - c}}{${co(a)}x}$`, `So $k = \\frac{${d} \\times ${par(b - c)}}{${a}} = ${fr(d * (b - c), a)}$`]);
      }],
      [1700, 90, (r) => {
        const k = int(r, 0, 4), a = int(r, 1, 9), b = nonzero(r, -9, 9), c = int(r, 1, 6), q = (to, t, n, d, s) => ratio(`$${lim(to)} ${t} = e^k$. Find $k$.`, n, d, s);
        if (k === 0) return q('0', `(\\cos ${co(a)}x)^{${b}/x^2}`, -a * a * b, 2, [`Take logs: $\\frac{${b}\\ln\\cos ${co(a)}x}{x^2}$, which is $\\frac00$`, `One step: $\\frac{${-a * b}\\tan ${co(a)}x}{2x}$`, `$\\frac{\\tan ${co(a)}x}{x} \\to ${a}$, so $k = ${fr(-a * a * b, 2)}$`]);
        if (k === 1) return q('0', `(e^{${co(a)}x}${sg(b).replace(/([+-])1$/, '$1')}x)^{${c}/x}`, c * (a + b), 1, [`Take logs: $\\frac{${c}\\ln(e^{${co(a)}x}${sg(b)}x)}{x}$, which is $\\frac00$`, `One step: $${c} \\times \\frac{${a}e^{${co(a)}x}${sg(b)}}{e^{${co(a)}x}${sg(b)}x}$`, `At 0: $k = ${c} \\times ${par(a + b)} = ${c * (a + b)}$`]);
        if (k === 2) return q('0', `\\left(\\frac{\\sin ${co(a)}x}{${co(a)}x}\\right)^{${b}/x^2}`, -a * a * b, 6, [`$\\frac{\\sin u}{u} \\approx 1 - \\frac{u^2}{6}$, so its logarithm is about $-\\frac{u^2}{6}$`, `With $u = ${co(a)}x$ the log of the whole thing is $\\frac{${b}}{x^2} \\times \\left(-${fr(a * a, 6)}x^2\\right)$`.replace('-1x', '-x'), `$k = ${fr(-a * a * b, 6)}$`]);
        if (k === 3) return q('0^+', `(${a}x)^{${b}/\\ln(${c}x)}`.replace(/1x/g, 'x').replace(/\(x\)\^/, 'x^'), b, 1, [`This is $0^0$. Take logs: $\\frac{${b}\\ln(${a}x)}{\\ln(${c}x)}$, which is $\\frac{\\infty}{\\infty}$`, `One step: $\\frac{${b}/x}{1/x} = ${b}$`, `So $k = ${b}$. A $0^0$ form need not give 1`]);
        return q('1', `${pw('x', a)}^{${b}/(1-x^{${c + 1}})}`.replace(/x\^\{(\d+)\}\^\{/, '(x^{$1})^{'), -a * b, c + 1, [`Take logs: $\\frac{${a * b}\\ln x}{1-x^{${c + 1}}}$, which is $\\frac00$`, `One step: $\\frac{${a * b}/x}{-${c + 1}${pw('x', c)}}$`, `At 1: $k = ${fr(-a * b, c + 1)}$`]);
      }],
    ] },
  ] },
  { n: 19, title: "Newton's method", skills: [
    { id: 'newton-steps', name: 'Take the Newton step', rungs: [
      [1300, 60, (r) => {
        const p = int(r, -9, 9), q = nonzero(r, -9, 9), x = int(r, -3, 4), f = x ** 3 + p * x + q, d = 3 * x * x + p; if (!d || !f) return null;
        return ratio(`Take one step of Newton's method for $f(x) = ${poly([1, 0, p, q])}$ from $x_0 = ${x}$. What is $x_1$?`, x * d - f, d, [`$f(${x}) = ${f}$ and $f'(${x}) = 3(${x})^2${p ? sg(p) : ''} = ${d}$`, `$x_1 = ${x} - \\frac{${f}}{${d}} = ${fr(x * d - f, d)}$`]);
      }],
      [1550, 110, (r) => {
        const b = int(r, -4, 6), c = -int(r, 1, 40), x = int(r, 1, 8), f = x * x + b * x + c, d = 2 * x + b; if (d < 1 || !f) return null; const [n, m] = red(x * x - c, d), d2 = 2 * n + b * m; if (d2 < 1) return null; const [N, M] = red(n * n - c * m * m, m * d2); if (M > 400 || M < 2) return null;
        return ratio(`Take two steps of Newton's method for $f(x) = ${poly([1, b, c])}$ from $x_0 = ${x}$. What is $x_2$, exactly?`, N, M, [`For this $f$ the step simplifies to $x_{n+1} = \\frac{x_n^2${sg(-c)}}{${poly([2, b], 'x_n')}}$`, `$x_1 = \\frac{${x * x - c}}{${d}} = ${fr(n, m)}$`, `$x_2 = ${fr(N, M)} \\approx ${round(N / M, 5)}$`]);
      }],
      [1700, 90, (r) => {
        const [a, b, c] = several(r, -6, 6, 3), k = int(r, 1, 3), f = roots(a, b, c).map((z) => z * k), d1 = (a - b) * (a - c), d2 = 2 * (2 * a - b - c); if (!d2) return null;
        return ratio(`$x = ${a}$ is a root of $f(x) = ${poly(f)}$. Close to it, Newton's method satisfies $e_{n+1} \\approx K e_n^2$, where $e_n = x_n${a ? sg(-a) : ''}$. Find $K$.`, d2, 2 * d1, ["The tangent line matches value and slope, so the miss comes from curvature: $K = \\frac{f''(r)}{2f'(r)}$", `$f'(x) = ${poly(D(f))}$, so $f'(${a}) = ${k * d1}$`, `$f''(x) = ${poly(D(D(f)))}$, so $f''(${a}) = ${k * d2}$`, `$K = \\frac{${k * d2}}{2 \\times ${par(k * d1)}} = ${fr(d2, 2 * d1)}$`]);
      }],
    ] },
    { id: 'newton-trouble', name: 'When Newton crawls or runs away', rungs: [
      [1550, 60, (r) => {
        const m = int(r, 2, 5), n = int(r, 2, m === 2 ? 5 : m === 3 ? 4 : 3), c = pick(r, [1, 2, 3, -1, -2, -3]), a = int(r, -9, 9), k = int(r, 1, 5), x0 = a + c * m ** n, ans = a + c * (m - 1) ** n;
        return num(`Newton's method is used on $f(x) = ${co(k)}${pw(off(a), m)}$ starting from $x_0 = ${x0}$. What is $x_{${n}}$?`, ans, [`$\\frac{f}{f'} = \\frac{${bare(a)}}{${m}}$, so each step multiplies the error by $1 - \\frac{1}{${m}} = \\frac{${m - 1}}{${m}}$`, `The first error is $${x0 - a}$. After ${n} steps it is $${x0 - a} \\times \\left(\\frac{${m - 1}}{${m}}\\right)^{${n}} = ${ans - a}$`, `$x_{${n}} = ${ans}$: linear convergence, because the root is repeated`]);
      }],
      [1700, 80, (r) => {
        const [p, q] = pick(r, [[1, 3], [1, 5], [2, 5], [3, 5], [3, 7], [5, 7], [5, 9], [3, 11]]), n = int(r, 2, 3), a = int(r, -9, 9), c = nonzero(r, -4, 4), x0 = a + c * p ** n, ans = a + c * (p - q) ** n;
        return num(`Newton's method is used on $f(x) = ${bare(a) === 'x' ? 'x' : `(${bare(a)})`}^{${p}/${q}}$ starting from $x_0 = ${x0}$, taking real odd roots of negative numbers where needed. What is $x_{${n}}$?`, ans, [`$\\frac{f}{f'} = \\frac{${q}}{${p}}(${bare(a)})$, so each step multiplies the error by $1 - \\frac{${q}}{${p}} = ${fr(p - q, p)}$`, `First error $${x0 - a}$, after ${n} steps $${ans - a}$`, `$x_{${n}} = ${ans}$. ${q > 2 * p ? 'The iterates run away: the tangent is vertical at the root' : 'The errors shrink, but only by a fixed factor each time'}`]);
      }],
    ] },
  ] },
];

const DX = (v = 'x') => `\\,d${v}`;
const int_ = (a, b) => `\\int_{${a}}^{${b}}`;
const integrals = [
  { n: 20, title: 'The integral: area and accumulation', skills: [
    { id: 'riemann-sums', name: 'Riemann sums and their limits', rungs: [
      [1300, 70, (r) => {
        const a = nonzero(r, -3, 3), b = int(r, -5, 5), c = int(r, -9, 9), lo = int(r, -4, 3), n = int(r, 3, 5), w = pick(r, [1, 2]), kind = pick(r, ['left', 'right', 'midpoint']), at = Array.from({ length: n }, (_, i) => lo + w * (i + { left: 0, right: 1, midpoint: 0.5 }[kind])), f = [a, b, c], ans = w * at.reduce((s, x) => s + P(f, x), 0);
        return num(`Estimate $${int_(lo, lo + n * w)} (${poly(f)})${DX()}$ with ${n} equal strips, using the height at the ${kind === 'midpoint' ? 'midpoint' : `${kind}-hand end`} of each.`, ans,
          [`Each strip is ${w} wide. Take heights at $x = ${at.join(',\\ ')}$`, `The heights are $${at.map((x) => P(f, x)).join(',\\ ')}$, which add to $${round(ans / w, 4)}$`, `Times ${w}: $${ans}$`]);
      }],
      [1650, 90, (r) => {
        const a = int(r, 0, 6), h = int(r, 1, 5), p = int(r, 1, 3), c = int(r, 0, 7), k = int(r, 1, 4), F = (x) => x ** (p + 1);
        const inner = a ? `\\left(${a}+\\frac{${co(h)}i}{n}\\right)${p === 1 ? '' : `^${p}`}` : `\\left(\\frac{${co(h)}i}{n}\\right)${p === 1 ? '' : `^${p}`}`, body = c ? `\\left[${co(k)}${inner}+${c}\\right]` : `${co(k)}${inner}`;
        return ratio(`Find $\\lim_{n \\to \\infty} \\frac{${h}}{n} \\sum_{i=1}^{n} ${body}$.`, k * (F(a + h) - F(a)) + c * h * (p + 1), p + 1,
          [`$\\frac{${h}}{n}$ is a strip width and $${a ? `${a}+` : ''}\\frac{${co(h)}i}{n}$ runs from ${a} to ${a + h}`, `So the limit is $${int_(a, a + h)} (${plus(term(k, pw('x', p)), term(c))})${DX()}$`, `$= ${fr(k * (F(a + h) - F(a)) + c * h * (p + 1), p + 1)}$`]);
      }],
    ] },
    { id: 'integral-properties', name: 'Signed area and what integrals can do', rungs: [
      [1350, 60, (r) => {
        const [a, b, c] = inOrder(several(r, -5, 9, 3)), I = nonzero(r, -12, 12), J = nonzero(r, -12, 12), G = nonzero(r, -9, 9), p = pick(r, [2, 3, -2, -1, 4]), q = pick(r, [2, 3, -2, -3]), k = nonzero(r, -5, 5), ans = p * (J - I) + q * -G + k * (c - b);
        return num(`$${int_(a, b)} f${DX()} = ${I}$, $${int_(a, c)} f${DX()} = ${J}$ and $${int_(c, b)} g${DX()} = ${G}$. Find $${int_(b, c)} \\left(${plus(term(p, 'f(x)'), term(q, 'g(x)'), term(k))}\\right)${DX()}$.`, ans,
          [`$${int_(b, c)} f = ${J} - ${par(I)} = ${J - I}$`, `Swapping the limits changes the sign: $${int_(b, c)} g = ${-G}$`, `The constant adds $${k} \\times ${c - b} = ${k * (c - b)}$`, `$${p} \\times ${par(J - I)} + ${par(q)} \\times ${par(-G)} + ${par(k * (c - b))} = ${ans}$`]);
      }],
      [1600, 90, (r) => {
        const x = [0], y = [int(r, -4, 5)]; for (let i = 0; i < 4; i++) { x.push(x[i] + pick(r, [1, 2])); y.push(int(r, -4, 5)); } if (y.some((v, i) => i && v * y[i - 1] < 0 && (x[i] - x[i - 1]) * y[i - 1] % (y[i - 1] - v)) || Math.min(...y) >= 0) return null;
        let s = 0, g = 0; for (let i = 1; i < 5; i++) { const h = x[i] - x[i - 1], u = y[i - 1], v = y[i]; s += h * (u + v) / 2; g += u * v >= 0 ? h * Math.abs(u + v) / 2 : (h * (u * u + v * v)) / (2 * Math.abs(u - v)); } if (!Number.isInteger(100 * g) || s === g) return null; const b = x[4]; if (s === -g) return null;
        return nums(`The graph of $f$ is made of straight pieces joining the labelled points. Find the integral of $f$ from 0 to ${b}, and the total area between the graph and the $x$-axis.`, [['Integral', s], ['Total area', g]],
          ['Cut the picture into triangles and trapeziums at the corners and where the graph crosses the axis', 'Parts below the axis count as negative in the integral', `Signed total: $${s}$. Counting every part as positive: $${g}$`],
          { show: { plot: { x: [0, b], y: [-5, 6], curves: [x.map((v, i) => [v, y[i]])], points: x.map((v, i) => [v, y[i], `(${v}, ${y[i]})`]) } } });
      }],
    ] },
  ] },
  { n: 21, title: 'The Fundamental Theorem of Calculus', skills: [
    { id: 'moving-limits', name: 'Differentiate an integral with moving limits', rungs: [
      [1400, 60, (r) => {
        const m = int(r, 2, 4), s = int(r, 1, 30), x = int(r, 1, 3), n = pick(r, [2, 3]), q = s * s, top = pw('x', m), a = int(r, 0, 5), neg = r() < 0.4, u = x ** m, v = u ** n + q, rt = Math.sqrt(v), use = Number.isInteger(rt), ans = (neg ? -1 : 1) * m * x ** (m - 1) * (use ? rt : v); if (ans > 99999) return null;
        const f = use ? `\\sqrt{t^${n}+${q}}` : `(t^${n}+${q})`;
        return num(`Let $F(x) = ${neg ? int_(top, a) : int_(a, top)} ${f}${DX('t')}$. Find $F'(${x})$.`, ans,
          [`With upper limit $u = ${top}$ the integral changes at rate $${f.replace(/t/g, 'u').replace('squ', 'sqr')}$ in $u$`.replace(/\\sqr\w*\{/, '\\sqrt{'), `Chain rule: multiply by $\\frac{du}{dx} = ${m}${pw('x', m - 1)}$${neg ? ', and by $-1$ because the moving limit is at the bottom' : ''}`, `At $x = ${x}$: $u = ${u}$, so $F'(${x}) = ${neg ? '-' : ''}${m * x ** (m - 1)} \\times ${use ? rt : v} = ${ans}$`]);
      }],
      [1650, 100, (r) => {
        const x = int(r, -2, 3), a = nonzero(r, -4, 5), b = int(r, -6, 6), c = nonzero(r, -3, 3), d = int(r, -6, 6), k = int(r, 1, 3), e = int(r, -5, 5), lo = a * x + b, hi = c * x * x + d, g = (t) => k * t * t + e, ans = g(hi) * 2 * c * x - g(lo) * a; if (Math.abs(ans) > 5000 || !x) return null;
        return num(`Let $F(x) = ${int_(poly([a, b]), poly([c, 0, d]))} (${poly([k, 0, e], 't')})${DX('t')}$. Find $F'(${x})$.`, ans,
          ["$F'(x) = f(\\text{top}) \\times \\text{top}' - f(\\text{bottom}) \\times \\text{bottom}'$", `At $x = ${x}$ the limits are $${lo}$ and $${hi}$, with $f = ${g(lo)}$ and $f = ${g(hi)}$`, `$${g(hi)} \\times ${par(2 * c * x)} - ${par(g(lo))} \\times ${par(a)} = ${ans}$`]);
      }],
      [1950, 130, (r) => {
        const k = int(r, 0, 1), x = int(r, 1, 4), a = nonzero(r, -4, 5), b = int(r, -6, 6), c = int(r, -6, 6), f = [a, b, c], n = int(r, 1, 2);
        if (k) return num(`Let $F(x) = \\int_0^x (x-t)${n > 1 ? '^2' : ''} f(t)\\,dt$, where $f(t) = ${poly(f, 't')}$. Find $F${n > 1 ? "'''" : "''"}(${x})$.`, n * P(f, x), [`$x$ is inside the integrand as well as at the limit, so expand: $F = ${n > 1 ? 'x^2\\int_0^x f - 2x\\int_0^x tf + \\int_0^x t^2f' : 'x\\int_0^x f - \\int_0^x tf'}$`, `Product rule and the Fundamental Theorem: the boundary terms cancel, leaving $F' = ${n > 1 ? '2\\int_0^x (x-t)f(t)\\,dt' : '\\int_0^x f(t)\\,dt'}$`, n > 1 ? "Again: $F'' = 2\\int_0^x f(t)\\,dt$, and then $F''' = 2f(x)$" : "So $F'' = f(x)$", `At $x = ${x}$: $${n * P(f, x)}$`]);
        const p = int(r, 1, 6), q = nonzero(r, -9, 9), s = int(r, 1, 6), m = int(r, 1, 3), g = pick(r, ['\\sin', '\\tan', '\\arctan']);
        return ratio(`Find $\\lim_{x \\to 0} \\frac{1}{${co(s)}x^{${m + 1}}} \\int_0^{${co(p)}x} ${g}(${co(q)}${pw('t', m)})\\,dt$.`, q * p ** (m + 1), s * (m + 1), [`Both the integral and $x^{${m + 1}}$ tend to 0, so differentiate top and bottom`, `Top, by the Fundamental Theorem and the chain rule: $${p}${g}(${q}(${co(p)}x)^{${m}})$. Bottom: $${s * (m + 1)}${pw('x', m)}$`, `Near 0, $${g} u$ behaves like $u$, so the top behaves like $${q * p ** (m + 1)}${pw('x', m)}$`, `The limit is $${fr(q * p ** (m + 1), s * (m + 1))}$`]);
      }],
    ] },
    { id: 'accumulation', name: 'Accumulated change and its extremes', rungs: [
      [1400, 70, (r) => {
        const [a, b] = inOrder(several(r, 0, 9, 2)), T = b + int(r, 1, 6), k = pick(r, (a + b) % 2 ? [6, 12, 18] : [3, 6, 9, 12]), F = (t) => round(k * (t ** 3 / 3 - (a + b) * t * t / 2 + a * b * t), 6), parts = [F(a), F(b) - F(a), F(T) - F(b)], tot = parts.reduce((s, z) => s + Math.abs(z), 0);
        return nums(`A particle moves on a line with velocity $v(t) = ${poly([k, -k * (a + b), k * a * b], 't')}$ m/s. Between $t = 0$ and $t = ${T}$, find its displacement and the total distance it travels, in metres.`, [['Displacement', F(T)], ['Distance', tot]],
          [`$v = ${k}${off(a, 't')}${off(b, 't')}$, so it reverses at $t = ${a || b}$${a ? ` and $t = ${b}$` : ''}`, `$\\int v\\,dt = ${poly([k / 3, -k * (a + b) / 2, k * a * b, 0], 't')}$`, `Changes on each stretch: $${parts.filter((z) => z).join(',\\ ')}$`, `They add to $${F(T)}$; their sizes add to $${tot}$`]);
      }],
      [1650, 100, (r) => {
        const x = [0], y = [int(r, -3, 4)]; for (let i = 0; i < 4; i++) { x.push(x[i] + pick(r, [1, 2])); y.push(int(r, -4, 5)); } const b = x[4]; if (y.some((v, i) => i && ((v * y[i - 1] < 0 && (x[i] - x[i - 1]) * y[i - 1] % (y[i - 1] - v)) || v === 0 && y[i - 1] === 0))) return null;
        const f = (t) => { let i = 1; while (i < 4 && t > x[i]) i++; return y[i - 1] + ((y[i] - y[i - 1]) * (t - x[i - 1])) / (x[i] - x[i - 1]); }, S = [0]; for (let t = 0; t < b; t += 0.5) S.push(S[S.length - 1] + 0.25 * (f(t) + f(t + 0.5))); const M = Math.max(...S), m = Math.min(...S), i = S.indexOf(M); if (S.lastIndexOf(M) !== i || i === 0 || i === S.length - 1) return null;
        return nums(`The graph of $f$ is made of straight pieces joining the labelled points. Let $F(x) = \\int_0^x f(t)${DX('t')}$ for $0 \\le x \\le ${b}$. Find the $x$ where $F$ is greatest, the greatest value of $F$, and its least value.`, [['x', i / 2], ['Greatest F', M], ['Least F', m]],
          [`$F' = f$, so $F$ rises while the graph is above the axis and falls while it's below`, `Candidates are 0, ${b} and the crossings of the axis. Add up signed areas to each`, `The greatest total is $${M}$, at $x = ${i / 2}$. The least is $${m}$`],
          { show: { plot: { x: [0, b], y: [-5, 6], curves: [x.map((v, j) => [v, y[j]])], points: x.map((v, j) => [v, y[j], `(${v}, ${y[j]})`]) } } });
      }],
    ] },
  ] },
  { n: 22, title: 'Integration by substitution', skills: [
    { id: 'substitute', name: 'Substitute and carry the limits', rungs: [
      [1400, 70, (r) => {
        const k = int(r, 0, 1), a = int(r, 1, 4), c = int(r, 1, 9);
        if (k) { const u = int(r, 0, 4), v = u + int(r, 1, 4), p = pick(r, [1, 2, 3]), lo = u, hi = v, b = int(r, -4, 5); if (Math.max(Math.abs(v * v + 2 * b * v), Math.abs(u * u + 2 * b * u)) ** (p + 1) > 9000) return null; return ratio(`Evaluate $${int_(lo, hi)} ${co(c)}(x${sg(b)})(x^2${sg(2 * b)}x)^${p}${DX()}$.`.replace(/x([+-])0\)/g, 'x)').replace(/([+-])0x/g, ''), c * ((v * v + 2 * b * v) ** (p + 1) - (u * u + 2 * b * u) ** (p + 1)), 2 * (p + 1), [`Let $u = ${poly([1, 2 * b, 0])}$, so $du = (${poly([2, 2 * b])})\\,dx$ and $${bare(-b) === 'x' ? 'x' : `(${bare(-b)})`}\\,dx = \\frac{du}{2}$`, `The limits become $${u * u + 2 * b * u}$ and $${v * v + 2 * b * v}$`, `$\\frac{${c}}{2}\\left[\\frac{u^{${p + 1}}}{${p + 1}}\\right] = ${fr(c * ((v * v + 2 * b * v) ** (p + 1) - (u * u + 2 * b * u) ** (p + 1)), 2 * (p + 1))}$`]); }
        const s = int(r, 1, 6), t = s + int(r, 1, 5), hi2 = (t * t - s * s) / a, hi = Math.sqrt(hi2); if (!Number.isInteger(hi)) return null; const up = r() < 0.5;
        return up ? ratio(`Evaluate $${int_(0, hi)} ${co(c)}x\\sqrt{${poly([a, 0, s * s])}}${DX()}$.`, c * (t ** 3 - s ** 3), 3 * a, [`Let $u = ${poly([a, 0, s * s])}$, so $x\\,dx = \\frac{du}{${2 * a}}$`, `The limits become ${s * s} and ${t * t}`, `$\\frac{${c}}{${2 * a}}\\left[\\frac23u^{3/2}\\right] = ${fr(c, 3 * a)}(${t ** 3} - ${s ** 3}) = ${fr(c * (t ** 3 - s ** 3), 3 * a)}$`])
          : ratio(`Evaluate $${int_(0, hi)} \\frac{${co(c)}x}{\\sqrt{${poly([a, 0, s * s])}}}${DX()}$.`, c * (t - s), a, [`Let $u = ${poly([a, 0, s * s])}$, so $x\\,dx = \\frac{du}{${2 * a}}$`, `The limits become ${s * s} and ${t * t}`, `$\\frac{${c}}{${2 * a}}\\left[2\\sqrt u\\right] = ${fr(c, a)}(${t} - ${s}) = ${fr(c * (t - s), a)}$`]);
      }],
      [1550, 80, (r) => {
        const k = int(r, 0, 2), p = int(r, 1, 5), q = int(r, 1, 6), c = int(r, 2, 9);
        if (k === 0) { const a = int(r, 1, 8), b = int(r, 1, 3), lo = int(r, 0, 3), hi = lo + int(r, 1, 6), d = int(r, 0, 3), A = b * lo * lo + 2 * b * d * lo + a, B = b * hi * hi + 2 * b * d * hi + a; if (B % A) { const [n, m] = red(B, A); return ratio(`$${int_(lo, hi)} \\frac{${poly([2 * b, 2 * b * d])}}{${poly([b, 2 * b * d, a])}}${DX()} = \\ln R$. Find $R$.`, n, m, ['The top is the derivative of the bottom, so the integral is the log of the bottom', `At the ends the bottom is ${A} and ${B}`, `$\\ln ${B} - \\ln ${A} = \\ln ${fr(n, m)}$`]); } return num(`$${int_(lo, hi)} \\frac{${poly([2 * b, 2 * b * d])}}{${poly([b, 2 * b * d, a])}}${DX()} = \\ln R$. Find $R$.`, B / A, ['The top is the derivative of the bottom, so the integral is the log of the bottom', `At the ends the bottom is ${A} and ${B}`, `$\\ln ${B} - \\ln ${A} = \\ln ${B / A}$`]); }
        if (k === 1) { const n = int(r, 1, 6), e = int(r, 1, 4); if ((q * e + p) ** (n + 1) > 9000) return null; return ratio(`Evaluate $\\int_1^{e^{${e}}} \\frac{${c}(${co(q)}\\ln x${p > 0 ? `+${p}` : ''})^{${n}}}{x}${DX()}$.`.replace('^{1}}{x}', '}{x}').replace('e^{1}', 'e'), c * ((q * e + p) ** (n + 1) - p ** (n + 1)), q * (n + 1), [`Let $u = ${co(q)}\\ln x+${p}$, so $\\frac{dx}{x} = \\frac{du}{${q}}$`, `The limits become ${p} and ${q * e + p}`, `$\\frac{${c}}{${q}}\\left[\\frac{u^{${n + 1}}}{${n + 1}}\\right] = ${fr(c * ((q * e + p) ** (n + 1) - p ** (n + 1)), q * (n + 1))}$`]); }
        const n = int(r, 2, 7), m = int(r, 1, 4); return ratio(`$\\int_0^{\\pi/${2 * m}} ${c}\\sin^{${n}}(${co(m)}x)\\cos(${co(m)}x)${DX()}$ has what value?`, c, m * (n + 1), [`Let $u = \\sin(${co(m)}x)$, so $\\cos(${co(m)}x)\\,dx = \\frac{du}{${m}}$`, 'The limits become 0 and 1', `$\\frac{${c}}{${m}} \\times \\frac{1}{${n + 1}} = ${fr(c, m * (n + 1))}$`]);
      }],
    ] },
    { id: 'symmetry', name: 'Integrals that fall to symmetry', rungs: [
      [1650, 80, (r) => {
        const k = int(r, 0, 2), c = int(r, 1, 12), n = int(r, 2, 9), a = int(r, 1, 9), b = a + int(r, 1, 11);
        if (k === 0) { const f = pick(r, ['\\sin', '\\cos']), m = int(r, 1, 5); return ratio(`$\\int_0^{\\pi/${2 * m}} \\frac{${co(c)}${f}^{${n}} ${co(m)}x}{\\sin^{${n}} ${co(m)}x + \\cos^{${n}} ${co(m)}x}${DX()} = K\\pi$. Find $K$.`, c, 4 * m, [`Call it $I$ and replace $x$ by $\\frac{\\pi}{${2 * m}} - x$: sine and cosine swap`, `Add the two forms: $2I = \\int_0^{\\pi/${2 * m}} ${c}\\,dx = \\frac{${c}\\pi}{${2 * m}}$`, `$I = ${fr(c, 4 * m)}\\pi$, whatever the power`]); }
        if (k === 1) { const f = pick(r, [[`\\sqrt{x}`, `\\sqrt{${a + b}-x}`], ['\\ln x', `\\ln(${a + b}-x)`], [`x^{${n}}`, `(${a + b}-x)^{${n}}`], ['e^x', `e^{${a + b}-x}`]]); if (f[0] === '\\ln x' && a === 1 && b === 2) return null; return ratio(`Evaluate $${int_(a, b)} \\frac{${co(c)}${f[0]}}{${f[0]} + ${f[1]}}${DX()}$.`, c * (b - a), 2, [`Call it $I$ and replace $x$ by $${a + b} - x$: the two terms below swap, and the limits stay ${a} and ${b}`, `Add the two forms: $2I = ${int_(a, b)} ${c}\\,dx = ${c * (b - a)}$`, `$I = ${fr(c * (b - a), 2)}$`]); }
        const p = nonzero(r, -9, 9), q = nonzero(r, -9, 9), s = int(r, 1, 9), L = int(r, 1, 5), odd = pick(r, ['x^3\\cos x', '\\sin x\\,e^{x^2}', 'x\\sqrt{x^2+1}', '\\arctan x', `\\frac{x^5}{x^4+${n}}`]);
        return ratio(`Evaluate $${int_(-L, L)} \\left(${plus(term(p, odd), term(3 * q, 'x^2'), term(s))}\\right)${DX()}$.`, 2 * q * L ** 3 + 2 * s * L, 1, [`$${odd}$ changes sign when $x$ does, so it's odd and contributes 0 on $[-${L}, ${L}]$`, `The rest is even: $2\\int_0^{${L}} (${plus(term(3 * q, 'x^2'), term(s))})\\,dx$`, `$2(${q * L ** 3} + ${s * L}) = ${2 * q * L ** 3 + 2 * s * L}$`]);
      }],
      [1950, 140, (r) => {
        const n = int(r, 1, 7), c = int(r, 1, 30), odd = n % 2, m = int(r, 1, 4); let a = 1, b = 1; for (let i = n; i > 1; i -= 2) { a *= i - 1; b *= i; }
        return ratio(`$\\int_0^{\\pi${m > 1 ? `/${m}` : ''}} ${co(c)}x\\sin${n > 1 ? `^{${n}}` : ''} ${co(m)}x\\,dx = K\\pi${odd ? '' : '^2'}$. Find $K$.`, c * a, (odd ? 1 : 2) * b * m * m, [`Call it $I$ and replace $x$ by $\\frac{\\pi}{${m}} - x$: the sine is unchanged and $x$ turns into $\\frac{\\pi}{${m}} - x$`.replaceAll('\\frac{\\pi}{1}', '\\pi'), `Add the two forms: $2I = \\frac{\\pi}{${m}}\\int_0^{\\pi${m > 1 ? `/${m}` : ''}} ${co(c)}\\sin${n > 1 ? `^{${n}}` : ''} ${co(m)}x\\,dx$, so the $x$ has gone`.replaceAll('\\frac{\\pi}{1}', '\\pi '), `$\\int_0^{\\pi} \\sin${n > 1 ? `^{${n}}` : ''} u\\,du = ${odd ? fr(2 * a, b) : `${fr(a, b)}\\pi`}$, with $u = ${co(m)}x$ bringing a factor $\\frac{1}{${m}}$`.replace('\\frac{1}{1}', '1').replace('$1\\pi', '$\\pi'), `$K = ${fr(c * a, (odd ? 1 : 2) * b * m * m)}$`]);
      }],
    ] },
  ] },
  { n: 23, title: 'Integration by parts', skills: [
    { id: 'parts', name: 'Parts, once or several times', rungs: [
      [1500, 90, (r) => {
        const a = nonzero(r, -9, 9), b = int(r, -9, 9), k = nonzero(r, -3, 3), L = int(r, 1, 4), kind = int(r, 0, 2);
        if (kind === 0) { if (!clean(a * L * k + b * k - a, k * k) || !clean(b * k - a, k * k)) return null; const p = (a * L * k + b * k - a) / (k * k), q = -(b * k - a) / (k * k); return nums(`$${int_(0, L)} (${poly([a, b])})e^{${co(k)}x}${DX()} = Ae^{${k * L}} + B$ with $A$ and $B$ rational. Find $A$ and $B$.`, [['A', p], ['B', q]], [`Take $u = ${poly([a, b])}$ and $dv = e^{${co(k)}x}\\,dx$: $\\left[(${poly([a, b])})\\frac{e^{${co(k)}x}}{${k}}\\right] - \\int \\frac{${a}}{${k}}e^{${co(k)}x}\\,dx$`, `Antiderivative: $e^{${co(k)}x}\\left(\\frac{${poly([a, b])}}{${k}} - \\frac{${a}}{${k * k}}\\right)$`, `Top limit: $A = ${p}$. Bottom limit, subtracted: $B = ${q}$`]); }
        if (kind === 1) { const n = int(r, 1, 8), e = int(r, 1, 3), c = int(r, 1, 6) * (n + 1), A = c * (e * (n + 1) - 1) / (n + 1) ** 2, B = c / (n + 1) ** 2; if (!clean(c * (e * (n + 1) - 1), (n + 1) ** 2) || !clean(c, (n + 1) ** 2)) return null; return nums(`$\\int_1^{e^{${e}}} ${co(c)}${pw('x', n)}\\ln x${DX()} = Ae^{${e * (n + 1)}} + B$ with $A$ and $B$ rational. Find $A$ and $B$.`.replace('e^{1}', 'e'), [['A', A], ['B', B]], ['Take $u = \\ln x$: its derivative $\\frac1x$ lowers the power', `Antiderivative: $${c}\\left(\\frac{x^{${n + 1}}\\ln x}{${n + 1}} - \\frac{x^{${n + 1}}}{${(n + 1) ** 2}}\\right)$`, `At $e^{${e}}$ the logarithm is ${e}, giving $A = ${A}$; at 1 it is 0, giving $B = ${B}$`]); }
        const m = int(r, 1, 6), sin = r() < 0.5; // int_0^{pi/m} (ax+b) sin mx = (a pi/m + 2b)/m ; cos: -2a/m^2
        return sin ? (clean(a, m * m) && clean(2 * b, m) ? nums(`$\\int_0^{\\pi${m > 1 ? `/${m}` : ''}} ${b ? `(${poly([a, b])})` : poly([a, b])}\\sin ${co(m)}x${DX()} = A\\pi + B$ with $A$ and $B$ rational. Find $A$ and $B$.`, [['A', a / (m * m)], ['B', 2 * b / m]], [`Take $u = ${poly([a, b])}$, $dv = \\sin ${co(m)}x\\,dx$, $v = -\\frac{\\cos ${co(m)}x}{${m}}$`, 'The leftover cosine integral is a full half-wave and gives 0', `Boundary: $\\frac{1}{${m}}\\left(${fr(a, m)}\\pi ${sg(b)}\\right) + \\frac{${b}}{${m}}$, so $A = ${a / (m * m)}$ and $B = ${2 * b / m}$`]) : null)
          : ratio(`Evaluate $\\int_0^{\\pi${m > 1 ? `/${m}` : ''}} ${b ? `(${poly([a, b])})` : poly([a, b])}\\cos ${co(m)}x${DX()}$.`, -2 * a, m * m, [`Take $u = ${poly([a, b])}$, $v = \\frac{\\sin ${co(m)}x}{${m}}$. The boundary term is 0 at both ends`, `What's left is $${fr(-a, m)}\\int_0^{\\pi${m > 1 ? `/${m}` : ''}} \\sin ${co(m)}x\\,dx = ${fr(-a, m)} \\times \\frac{2}{${m}}$`, `$= ${fr(-2 * a, m * m)}$`]);
      }],
      [1700, 120, (r) => {
        const k = pick(r, [1, 1, -1, 2]), a = nonzero(r, -4, 5), b = int(r, -6, 6), c = int(r, -9, 9), A = a / k, B = (b - 2 * A) / k, C = (c - B) / k; if (r() < 0.5) return nums(`$\\int (${poly([a, b, c])})e^{${co(k)}x}${DX()} = (Ax^2+Bx+C)e^{${co(k)}x} + \\text{constant}$. Find $A$, $B$ and $C$.`, [['A', A], ['B', B], ['C', C]], ['Two rounds of parts, or differentiate the right side and compare', `$${co(k)}A = ${a}$, $${co(k)}B + 2A = ${b}$, $${co(k)}C + B = ${c}$`, `$A = ${A}$, $B = ${B}$, $C = ${C}$`]);
        const p = nonzero(r, -5, 5), q = int(r, 1, 6), u = int(r, 1, 5), sin = r() < 0.5, d = p * p + q * q; const g = int(r, 1, 3);
        const [X, Y] = sin ? [-g * u * q, g * u * p] : [g * u * p, g * u * q]; if (!clean(X, d) || !clean(Y, d)) return null;
        return nums(`$\\int ${co(g * u)}e^{${co(p)}x}\\${sin ? 'sin' : 'cos'} ${co(q)}x${DX()} = e^{${co(p)}x}(A\\cos ${co(q)}x + B\\sin ${co(q)}x) + \\text{constant}$. Find $A$ and $B$.`, [['A', X / d], ['B', Y / d]], ['Integrate by parts twice: the original integral returns, so solve for it', `Or compare coefficients: $${co(p)}A + ${co(q)}B = ${sin ? 0 : g * u}$ and $${co(p)}B - ${co(q)}A = ${sin ? g * u : 0}$`, `$A = ${X / d}$ and $B = ${Y / d}$`]);
      }],
    ] },
    { id: 'reduction', name: 'Reduction formulas', rungs: [
      [1550, 80, (r) => {
        const m = int(r, 1, 6), n = int(r, 2, 7), t = int(r, 1, 12), odd = n % 2, sin = r() < 0.5; let a = 1, b = 1; for (let i = n; i > 1; i -= 2) { a *= i - 1; b *= i; } const N = t * a, d = m * b * (odd ? 1 : 2);
        return ratio(`$\\int_0^{\\pi/${2 * m}} ${co(t)}\\${sin ? 'sin' : 'cos'}^{${n}} ${co(m)}x${DX()}${odd ? '$ has what value' : ' = K\\pi$. What is $K$'}?`, N, d, [`${m > 1 ? `Put $u = ${co(m)}x$: the` : 'The'} integral is $${t % m ? `\\frac{${t}}{${m}}` : co(t / m)}W_{${n}}$ with $W_n = \\int_0^{\\pi/2} \\${sin ? 'sin' : 'cos'}^n u\\,du$`, `Parts gives $W_n = \\frac{n-1}{n}W_{n-2}$, and $W_0 = \\frac{\\pi}{2}$, $W_1 = 1$`, `$W_{${n}} = ${odd ? fr(a, b) : `${fr(a, b)} \\times \\frac{\\pi}{2}`}$, so the answer is $${fr(N, d)}$`]);
      }],
      [1750, 110, (r) => {
        const n = int(r, 2, 5);
        if (r() < 0.4) { let A = 1, B = -1; const c = int(r, 1, 12), h = int(r, 0, 9); for (let i = 1; i <= n; i++) { [A, B] = [1 - i * A, -i * B]; } return nums(`Let $J_n = \\int_1^e (\\ln x)^n${DX()}$. Then $${co(c)}J_{${n}}${h ? ` + ${co(h)}J_0` : ''} = Ae + B$ with $A$ and $B$ integers. Find $A$ and $B$.`, [['A', c * A + h], ['B', c * B - h]], ['Parts with $dv = dx$: $J_n = e - nJ_{n-1}$', '$J_0 = e - 1$, so $J_1 = e - (e-1) = 1$', `Climb to $J_{${n}} = ${plus(term(A, 'e'), term(B))}$`, `So $A = ${c * A + h}$ and $B = ${c * B - h}$`]); }
        const c = int(r, 1, 15), e = int(r, 0, 12); let A = 1, B = -1; for (let i = 1; i <= n; i++) [A, B] = [1 - i * A, -i * B];
        return nums(`Let $I_n = \\int_0^1 x^ne^x${DX()}$. Then $${co(c)}I_{${n}}${e ? ` + ${co(e)}I_0` : ''} = Ae + B$ with $A$ and $B$ integers. Find $A$ and $B$.`, [['A', c * A + e], ['B', c * B - e]], ['Parts: $I_n = e - nI_{n-1}$, and $I_0 = e - 1$', `Climb: $I_1 = 1$, and so on to $I_{${n}} = ${plus(term(A, 'e'), term(B))}$`, `So $A = ${c * A + e}$ and $B = ${c * B - e}$`]);
      }],
      [1950, 140, (r) => {
        const m = int(r, 1, 8), n = int(r, 2, 6), c = int(r, 1, 24), a = int(r, 1, 3), D_ = fact(m + n + 1), N = c * fact(m) * fact(n) * a ** (m + n + 1); if (a > 1 && m + n > 6) return null;
        return ratio(`Evaluate $\\int_0^{${a}} ${co(c)}${pw('x', m)}(${a}-x)^{${n}}\\,dx$.`.replace(')^{1}', ')'), N, D_, [`Expanding works but is long. Parts, with $dv = ${pw('x', m)}\\,dx$, has no boundary term at either end`, `Each round swaps one power: $\\int_0^{${a}} x^p(${a}-x)^q\\,dx = \\frac{q}{p+1}\\int_0^{${a}} x^{p+1}(${a}-x)^{q-1}\\,dx$`, `After ${n} ${n === 1 ? 'round' : 'rounds'}: $\\frac{${m}!\\,${n}!}{${m + n}!}\\int_0^{${a}} x^{${m + n}}\\,dx = \\frac{${m}!\\,${n}!}{${m + n + 1}!}${a > 1 ? ` \\times ${a}^{${m + n + 1}}` : ''}$`, `${c > 1 ? `Times ${c}: ` : ''}$${fr(N, D_)}$`]);
      }],
    ] },
  ] },
  { n: 24, title: 'Partial fractions and trig integrals', skills: [
    { id: 'partial-fractions', name: 'Split into partial fractions', rungs: [
      [1400, 70, (r) => {
        const x = several(r, -6, 7, 3), A = [nonzero(r, -6, 6), nonzero(r, -6, 6), nonzero(r, -6, 6)], two = r() < 0.35, y = two ? x.slice(0, 2) : x, B = two ? A.slice(0, 2) : A, L = 'ABC'; let c = Array(y.length).fill(0); y.forEach((_, i) => { const z = roots(...y.filter((_, j) => j !== i)).map((t) => t * B[i]); c = c.map((t, j) => t + z[j]); });
        return nums(`$\\frac{${poly(c)}}{${y.map((z) => off(z)).join('')}} = ${y.map((z, i) => `\\frac{${L[i]}}{${bare(z)}}`).join('+')}$. Find the constants.`, y.map((_, i) => [L[i], B[i]]), [`Cover up $${off(y[0])}$ and put $x = ${y[0]}$ in the rest`, `$A = \\frac{${P(c, y[0])}}{${y.slice(1).map((z) => par(y[0] - z)).join(' \\times ')}} = ${B[0]}$`, `Do the same at ${y.slice(1).map((z) => `$x = ${z}$`).join(' and ')}: $${y.slice(1).map((_, i) => `${L[i + 1]} = ${B[i + 1]}`).join(',\\ ')}$`]);
      }],
      [1600, 100, (r) => {
        const quad = r() < 0.5, [a, b] = several(r, -4, 5, 2), A = nonzero(r, -5, 5), B = nonzero(r, -5, 5), C = nonzero(r, -6, 6);
        if (quad) { const q = int(r, 1, 6), c = [A + B, C - a * B, A * q - a * C]; return nums(`$\\frac{${poly(c)}}{${off(a)}(x^2+${q})} = \\frac{A}{${bare(a)}} + \\frac{Bx+C}{x^2+${q}}$. Find $A$, $B$ and $C$.`, [['A', A], ['B', B], ['C', C]], [`Cover-up at $x = ${a}$: $A = \\frac{${P(c, a)}}{${a * a + q}} = ${A}$`, `Match $x^2$: $A + B = ${c[0]}$, so $B = ${B}$`, `Match constants: $${co(q)}A ${a ? `${sg(-a).replace(/1$/, Math.abs(a) === 1 ? '' : '1')}C` : ''} = ${c[2]}$${a ? `, so $C = ${C}$` : `; and matching $x$ gives $C = ${C}$`}`]); }
        const c = mul([A], roots(a, b)).map((v, i) => v + [0, B, -B * b][i]).map((v, i) => v + C * roots(a, a)[i]);
        return nums(`$\\frac{${poly(c)}}{${pw(off(a), 2)}${off(b)}} = \\frac{A}{${bare(a)}} + \\frac{B}{${pw(off(a), 2)}} + \\frac{C}{${bare(b)}}$. Find $A$, $B$ and $C$.`, [['A', A], ['B', B], ['C', C]], [`Cover up the square at $x = ${a}$: $B = \\frac{${P(c, a)}}{${a - b}} = ${B}$`, `Cover up at $x = ${b}$: $C = \\frac{${P(c, b)}}{${(b - a) ** 2}} = ${C}$`, `Cover-up can't reach $A$. Match $x^2$: $A + C = ${c[0]}$, so $A = ${A}$`]);
      }],
      [1750, 130, (r) => {
        const [a, b] = several(r, -5, 1, 2), A = nonzero(r, -4, 4), B = nonzero(r, -4, 4), m = int(r, 0, 2), lo = Math.max(a, b) + int(r, 1, 3), hi = lo + int(r, 1, 4), R = ((hi - a) / (lo - a)) ** A * ((hi - b) / (lo - b)) ** B; let n = 1, d = 1; for (const [t, p] of [[a, A], [b, B]]) { if (p > 0) { n *= (hi - t) ** p; d *= (lo - t) ** p; } else { n *= (lo - t) ** -p; d *= (hi - t) ** -p; } } const [N, M] = red(n, d); if (N > 400 || M > 400 || R <= 0) return null; const c = mul([m], roots(a, b)).map((v, i) => v + [0, A + B, -A * b - B * a][i]);
        return ratio(`$${int_(lo, hi)} \\frac{${poly(c)}}{${poly(roots(a, b))}}${DX()} = ${m ? `${m * (hi - lo)} + ` : ''}\\ln R$. Find $R$.`, N, M, [m ? `Divide first: the integrand is $${m} + \\frac{${poly([A + B, -A * b - B * a])}}{${off(a)}${off(b)}}$` : `Factorise the bottom: $${off(a)}${off(b)}$`, `Partial fractions: $\\frac{${A}}{${bare(a)}} + \\frac{${B}}{${bare(b)}}$`, `Integrate: $${A}\\ln\\frac{${hi - a}}{${lo - a}} ${sg(B)}\\ln\\frac{${hi - b}}{${lo - b}}$`, `As one logarithm: $R = ${fr(N, M)}$`]);
      }],
    ] },
    { id: 'trig-integrals', name: 'Powers of sine and cosine', rungs: [
      [1550, 80, (r) => {
        const s3 = r() < 0.5, m = pick(r, [3, 5]), n = int(r, 0, 6), c = int(r, 1, 12), k = int(r, 1, 4), j = (m - 1) / 2; const terms = Array.from({ length: j + 1 }, (_, i) => [(-1) ** i * choose(j, i), n + 2 * i + 1]); const d = terms.reduce((a, [, q]) => a * q, 1), N = terms.reduce((a, [p, q]) => a + p * d / q, 0), [f, g] = s3 ? ['\\sin', '\\cos'] : ['\\cos', '\\sin'];
        return ratio(`Evaluate $\\int_0^{\\pi/${2 * k}} ${co(c)}${f}^{${m}} ${co(k)}x${n ? `\\,${g}${n > 1 ? `^{${n}}` : ''} ${co(k)}x` : ''}${DX()}$.`, c * N, d * k, [`The power of $${f}$ is odd: keep one for $du$ and turn the rest into $${g}$ with $${f}^2 = 1 - ${g}^2$`, `With $u = ${g} ${co(k)}x$ it becomes $\\frac{${c}}{${k}}\\int_0^1 ${n ? pw('u', n) : ''}(1-u^2)${j > 1 ? `^${j}` : ''}\\,du$`, `$= ${fr(c * N, d * k)}$`]);
      }],
      [1700, 100, (r) => {
        if (r() < 0.5) { const [m, n] = several(r, 1, 9, 2), c = int(r, 1, 9); if ((m + n) % 2 === 0) return null; return ratio(`Evaluate $\\int_0^{\\pi} ${co(c)}\\sin ${co(m)}x\\cos ${co(n)}x${DX()}$.`, 2 * m * c, m * m - n * n, [`$\\sin A\\cos B = \\frac12[\\sin(A+B) + \\sin(A-B)]$`, `$\\int_0^\\pi \\sin px\\,dx = \\frac{2}{p}$ for odd $p$: here $p = ${m + n}$ and $p = ${m - n}$`, `$\\frac{${c}}{2}\\left(\\frac{2}{${m + n}} + \\frac{2}{${m - n}}\\right) = ${fr(2 * m * c, m * m - n * n)}$`]); }
        const a = int(r, 1, 8), c = int(r, 1, 20), k = int(r, 0, 1);
        if (k) return ratio(`$\\int_0^{${a}} ${co(c)}x^2\\sqrt{${a * a}-x^2}${DX()} = K\\pi$. Find $K$.`, c * a ** 4, 16, [`Put $x = ${co(a)}\\sin\\theta$: the root becomes $${co(a)}\\cos\\theta$ and $dx = ${co(a)}\\cos\\theta\\,d\\theta$`, `$${c * a ** 4}\\int_0^{\\pi/2} \\sin^2\\theta\\cos^2\\theta\\,d\\theta$, and $\\sin^2\\theta\\cos^2\\theta = \\frac{1-\\cos 4\\theta}{8}$`, `$${c * a ** 4} \\times \\frac{\\pi}{16}$, so $K = ${fr(c * a ** 4, 16)}$`]);
        const h = int(r, -5, 6); return ratio(`$${int_(h, h + a)} \\frac{${c}}{${poly([1, -2 * h, h * h + a * a])}}${DX()} = K\\pi$. Find $K$.`, c, 4 * a, [`Complete the square: the bottom is $${pw(off(h), 2)}+${a * a}$`, `$\\int \\frac{dx}{(x-h)^2+a^2} = \\frac1a\\arctan\\frac{x-h}{a}$`, `$\\frac{${c}}{${a}}(\\arctan 1 - \\arctan 0) = \\frac{${c}}{${a}} \\times \\frac{\\pi}{4}$, so $K = ${fr(c, 4 * a)}$`]);
      }],
      [1950, 130, (r) => {
        const k = int(r, 0, 1), c = int(r, 1, 40);
        if (k) { const a = int(r, 1, 9), b = int(r, 1, 9); if (a === b) return null; return ratio(`$\\int_0^{\\pi/2} \\frac{${c}\\,d\\theta}{${co(a * a)}\\cos^2\\theta+${co(b * b)}\\sin^2\\theta} = K\\pi$. Find $K$.`, c, 2 * a * b, [`Divide top and bottom by $\\cos^2\\theta$ and put $t = \\tan\\theta$, so $dt = \\sec^2\\theta\\,d\\theta$`, `It becomes $\\int_0^\\infty \\frac{${c}\\,dt}{${a * a}+${co(b * b)}t^2}$`, `$= ${c} \\times \\frac{1}{${a * b}} \\times \\frac{\\pi}{2}$, so $K = ${fr(c, 2 * a * b)}$`]); }
        const [q, p, h] = triple(r, 2), e = pick(r, [1, -1]); return ratio(`$\\int_0^{2\\pi} \\frac{${c}\\,d\\theta}{${h}${e > 0 ? '+' : '-'}${co(p)}\\cos\\theta} = K\\pi$. Find $K$.`, 2 * c, q, [`Use symmetry: twice the integral from 0 to $\\pi$. Put $t = \\tan\\frac{\\theta}{2}$, so $\\cos\\theta = \\frac{1-t^2}{1+t^2}$ and $d\\theta = \\frac{2\\,dt}{1+t^2}$`, `It becomes $2\\int_0^\\infty \\frac{${2 * c}\\,dt}{${h + e * p}+${co(h - e * p)}t^2}$`, `$= ${4 * c} \\times \\frac{1}{\\sqrt{${h + e * p} \\times ${h - e * p}}} \\times \\frac{\\pi}{2}$, and the root is $${q}$`, `$K = ${fr(2 * c, q)}$`]);
      }],
    ] },
  ] },
  { n: 25, title: 'Improper integrals', skills: [
    { id: 'improper-values', name: 'Value an improper integral', rungs: [
      [1450, 60, (r) => {
        const c = int(r, 1, 12), k = int(r, 0, 2), a = int(r, 1, 6);
        if (k === 0) { const p = int(r, 2, 5), b = int(r, -3, 9), m = int(r, 1, 3), v = m * a + b; if (v < 1) return null; return ratio(`Evaluate $${int_(a, '\\infty')} \\frac{${c}}{${pw(m === 1 && !b ? 'x' : `(${poly([m, b])})`, p)}}${DX()}$.`, c, m * (p - 1) * v ** (p - 1), [`Integrate to $T$: $\\frac{${c}}{${m * (p - 1)}}\\left(\\frac{1}{${pw(`${v}`, p - 1)}} - \\frac{1}{${pw(`(${poly([m, b], 'T')})`, p - 1)}}\\right)$`, 'The second part tends to 0', `$${fr(c, m * (p - 1) * v ** (p - 1))}$`]); }
        if (k === 1) { const n = int(r, 1, 4), s = int(r, 1, 5); return ratio(`Evaluate $${int_(0, '\\infty')} ${co(c)}${pw('x', n)}e^{-${co(s)}x}${DX()}$.`, c * fact(n), s ** (n + 1), [`Parts: the boundary term is 0 at both ends, so $I_n = \\frac{n}{${s}}I_{n-1}$, with $I_0 = \\frac{1}{${s}}$`, `$I_{${n}} = \\frac{${n}!}{${s}^{${n + 1}}}$`, `Times ${c}: $${fr(c * fact(n), s ** (n + 1))}$`]); }
        const q = int(r, 2, 6), p = int(r, 1, q - 1), s = int(r, 1, 3), top = s ** q; if (top > 800) return null;
        return ratio(`Evaluate $${int_(0, top)} \\frac{${c}}{x^{${p}/${q}}}${DX()}$.`.replace(/x\^\{(\d)\/2\}/, (_, z) => (z === '1' ? '\\sqrt{x}' : `x^{${z}/2}`)), c * q * s ** (q - p), q - p, ['The integrand blows up at 0, so start at $\\varepsilon$ and let $\\varepsilon \\to 0^+$', `Antiderivative: $${fr(c * q, q - p)}x^{${q - p}/${q}}$, and its value at $\\varepsilon$ tends to 0`, `$${fr(c * q, q - p)} \\times ${s ** (q - p)} = ${fr(c * q * s ** (q - p), q - p)}$`]);
      }],
      [1650, 90, (r) => {
        const c = int(r, 1, 20), k = int(r, 0, 3);
        if (k === 0) { const a = int(r, 1, 7), b = int(r, 1, 3); return ratio(`$${int_(0, '\\infty')} \\frac{${c}}{\\sqrt{x}\\,(${poly([b * b, a * a])})}${DX()} = K\\pi$. Find $K$.`, c, a * b, ['It is improper at both ends. Put $u = \\sqrt x$, so $\\frac{dx}{\\sqrt x} = 2\\,du$', `$2 \\times ${c}\\int_0^\\infty \\frac{du}{${co(b * b)}u^2+${a * a}} = ${2 * c} \\times \\frac{1}{${a * b}} \\times \\frac{\\pi}{2}$`, `$K = ${fr(c, a * b)}$`]); }
        if (k === 1) { const p = int(r, 2, 6), n = int(r, 1, 3); return ratio(`Evaluate $\\int_1^{\\infty} \\frac{${co(c)}(\\ln x)^{${n}}}{x^{${p}}}${DX()}$.`.replace('(\\ln x)^{1}', '\\ln x').replace('{1\\ln', '{\\ln'), c * fact(n), (p - 1) ** (n + 1), [`Put $x = e^t$: it becomes $\\int_0^\\infty ${co(c)}${pw('t', n)}e^{-${co(p - 1)}t}\\,dt$`, `$= \\frac{${c} \\times ${n}!}{${p - 1}^{${n + 1}}}$`, `$= ${fr(c * fact(n), (p - 1) ** (n + 1))}$`]); }
        if (k === 2) { const n = int(r, 1, 4), p = int(r, 1, 6); return ratio(`Evaluate $\\int_0^1 ${co(c)}${pw('x', p - 1) === 'x^{0}' ? '' : pw('x', p - 1)}(\\ln x)^{${n}}${DX()}$.`.replace('^{1}\\,dx', '\\,dx').replace('(\\ln x)\\,', '\\ln x\\,'), (-1) ** n * c * fact(n), p ** (n + 1), [`Put $x = e^{-t}$: it becomes $\\int_0^\\infty ${co(c)}${n % 2 ? '(-t)' : 't'}${n > 1 ? `^{${n}}` : ''}e^{-${co(p)}t}\\,dt$`, `$= ${n % 2 ? '-' : ''}\\frac{${c} \\times ${n}!}{${p}^{${n + 1}}}$`, `$= ${fr((-1) ** n * c * fact(n), p ** (n + 1))}$`]); }
        const a = int(r, 1, 8), b = int(r, 1, 8), lo = int(r, 0, 5); if (a === b) return null; const [p, q] = inOrder([a, b]), R = red((lo + q) ** 1, lo + p); if (lo + p < 1) return null; return ratio(`$${int_(lo, '\\infty')} \\frac{${q - p}}{(x+${p})(x+${q})}${DX()} = \\ln R$. Find $R$.`, ...R, [`Partial fractions: $\\frac{1}{x+${p}} - \\frac{1}{x+${q}}$`, `Up to $T$: $\\ln\\frac{T+${p}}{T+${q}} - \\ln\\frac{${lo + p}}{${lo + q}}$. Each half alone would diverge`, `The first logarithm tends to 0, so $R = ${fr(...R)}$`]);
      }],
      [2050, 150, (r) => {
        const a = int(r, 1, 12), k = int(r, 0, 2), n = int(r, 1, 9);
        if (!k) { const b = a + int(r, 1, 20); return ratio(`$\\int_0^\\infty \\frac{e^{-${co(a)}x}-e^{-${co(b)}x}}{x}\\,dx = \\ln R$. Find $R$.`, b, a, [`Write $\\frac{e^{-${co(a)}x}-e^{-${co(b)}x}}{x} = \\int_{${a}}^{${b}} e^{-sx}\\,ds$`, 'Swap the order of integration: the integral in $x$ is now $\\int_0^\\infty e^{-sx}\\,dx = \\frac1s$', `$\\int_{${a}}^{${b}} \\frac{ds}{s} = \\ln ${fr(b, a)}$, so $R = ${fr(b, a)}$`]); }
        const b = int(r, 1, 12), top = k === 1; if (a === b) return null; const den = (z) => `(x^2+${z * z})`;
        return ratio(`$\\int_0^\\infty \\frac{${top ? `${co(n)}x^2` : n}}{${den(a)}${den(b)}}\\,dx = K\\pi$. Find $K$.`, n, top ? 2 * (a + b) : 2 * a * b * (a + b), [`Partial fractions in $x^2$: $\\frac{1}{${den(a)}${den(b)}} = \\frac{1}{${b * b - a * a}}\\left(\\frac{1}{x^2+${a * a}} - \\frac{1}{x^2+${b * b}}\\right)$`, top ? `Times $x^2$: $\\frac{1}{${b * b - a * a}}\\left(\\frac{${b * b}}{x^2+${b * b}} - \\frac{${a * a}}{x^2+${a * a}}\\right)$` : `$\\int_0^\\infty \\frac{dx}{x^2+c^2} = \\frac{\\pi}{2c}$ for each part`, top ? `$\\int_0^\\infty \\frac{c^2\\,dx}{x^2+c^2} = \\frac{c\\pi}{2}$, so the total is $\\frac{${n}}{${b * b - a * a}} \\times \\frac{(${b}-${a})\\pi}{2}$` : `Total: $\\frac{${n}}{${b * b - a * a}}\\left(\\frac{\\pi}{${2 * a}} - \\frac{\\pi}{${2 * b}}\\right)$`, `$K = ${fr(n, top ? 2 * (a + b) : 2 * a * b * (a + b))}$`]);
      }],
    ] },
    { id: 'convergence-range', name: 'For which powers does it converge?', rungs: [
      [1700, 90, (r) => {
        const a = int(r, 2, 6), b = int(r, 1, 7), m = int(r, 2, 6), s = int(r, 1, 3), k = int(r, 0, 1), c = int(r, 1, 20);
        if (k === 0) { // int_0^inf dx / (x^{p/a} (x^s... )): x^{-p/a}(c + x^m)^{-1}: need p/a<1 and p/a+m>1
          const lo = a * (1 - m), hi = a, tot = hi - lo - 1; return num(`For how many integers $p$ (positive, negative or zero) does $${int_(0, '\\infty')} \\frac{x^{p/${a}}}{x^{${m}}+${c}}${DX()}$ converge?`, tot, [`Near 0 the integrand behaves like $x^{p/${a}}$, so we need $\\frac{p}{${a}} > -1$: $p > -${a}$`, `For large $x$ it behaves like $x^{p/${a}-${m}}$, so we need $${m} - \\frac{p}{${a}} > 1$: $p < ${a * (m - 1)}$`, `The integers from $${1 - a}$ to $${a * (m - 1) - 1}$: ${tot} of them`]); }
        // near 0: sin(x^s)~x^s ; tail (1+x)^b : int x^{-p/a} * x^s-ish/(c+x)^b
        const N = a * (s + 1), low = a * (1 - b); if (N - 1 - low < 1) return null;
        const cnt = Math.ceil(a * (s + 1)) - 1 - Math.floor(a * (1 - b)); return num(`For how many integers $p$ does $${int_(0, '\\infty')} \\frac{\\arctan(${pw('x', s)})}{x^{p/${a}}\\,(x+${c})^{${b}}}${DX()}$ converge?`.replace('^{1}}', '}'), cnt, [`Near 0, $\\arctan(${pw('x', s)})$ behaves like $${pw('x', s)}$, so the power is $${s} - \\frac{p}{${a}}$, which must exceed $-1$: $p < ${N}$`, `For large $x$ the arctan tends to $\\frac\\pi2$, so we need $\\frac{p}{${a}} + ${b} > 1$: $p > ${low}$`, `The integers strictly between $${low}$ and $${N}$: ${cnt}`]);
      }],
    ] },
  ] },
  { n: 26, title: 'Applications of integration', skills: [
    { id: 'areas-volumes', name: 'Areas and volumes of revolution', rungs: [
      [1450, 80, (r) => {
        const [a, b] = inOrder(several(r, -4, 6, 2)), k = int(r, 1, 3), m = int(r, -4, 4), c = int(r, -9, 9), up = r() < 0.5, s = up ? 1 : -1, f = [s * k, -s * k * (a + b) + m, s * k * a * b + c]; // f - line = s k (x-a)(x-b)
        return ratio(`Find the area enclosed between $y = ${poly(f)}$ and $y = ${poly([m, c])}$.`, k * (b - a) ** 3, 6, [`They meet where $${poly([k, -k * (a + b), k * a * b])} = 0$: $x = ${a}$ and $x = ${b}$`, `Between them the gap is $${co(k)}(${bare(a)})(${b}-x)$`.replace(`(${bare(a)})`, off(a)), `$${int_(a, b)} ${co(k)}${off(a)}(${b}-x)\\,dx = ${fr(k * (b - a) ** 3, 6)}$`]);
      }],
      [1650, 110, (r) => {
        const k = int(r, 0, 2), p = int(r, 1, 4), q = p + int(r, 1, 3), b = int(r, 1, 5), c = int(r, 1, 9);
        if (c * c * b ** (2 * q + 1) > 400000) return null;
        if (k === 0) return ratio(`The region between $y = ${co(c * b ** (q - p))}${pw('x', p)}$ and $y = ${co(c)}${pw('x', q)}$ for $0 \\le x \\le ${b}$ is rotated about the $x$-axis. Its volume is $K\\pi$. Find $K$.`, c * c * b ** (2 * q + 1) * ((2 * q + 1) - (2 * p + 1)), (2 * p + 1) * (2 * q + 1), [`Washers: outer radius $${co(c * b ** (q - p))}${pw('x', p)}$, inner radius $${co(c)}${pw('x', q)}$`, `$K = ${int_(0, b)} (${c * c * b ** (2 * q - 2 * p) === 1 ? '' : c * c * b ** (2 * q - 2 * p)}x^{${2 * p}} - ${co(c * c)}x^{${2 * q}})\\,dx$. Square each radius, then subtract`, `$K = ${fr(c * c * b ** (2 * q + 1) * 2 * (q - p), (2 * p + 1) * (2 * q + 1))}$`]);
        if (k === 1) { const n = int(r, 1, 4), d = int(r, 0, 4), left = r() < 0.5, D = left ? d : b + d; const N = left ? 2 * c * (b ** (n + 2) * (n + 1) + d * b ** (n + 1) * (n + 2)) : 2 * c * (D * b ** (n + 1) * (n + 2) - b ** (n + 2) * (n + 1)); return ratio(`The region under $y = ${co(c)}${pw('x', n)}$ from $x = 0$ to $x = ${b}$ is rotated about the line $x = ${left ? -d || 0 : D}$. Its volume is $K\\pi$. Find $K$.`, N, (n + 1) * (n + 2), [`Vertical strips parallel to the axis make shells of height $${co(c)}${pw('x', n)}$`, `The radius is the distance to the axis: $${left ? (d ? `x+${d}` : 'x') : `${D}-x`}$`, `$K = 2${int_(0, b)} ${left ? (d ? `(x+${d})` : 'x') : `(${D}-x)`} \\times ${co(c)}${pw('x', n)}\\,dx = ${fr(N, (n + 1) * (n + 2))}$`]); }
        const e = int(r, 1, 5), n = int(r, 1, 3);
        const N = c * c * b ** (2 * n + 1) * (n + 1) + 2 * e * c * b ** (n + 1) * (2 * n + 1); return ratio(`The region between $y = ${co(c)}${pw('x', n)}$ and the $x$-axis, for $0 \\le x \\le ${b}$, is rotated about the line $y = -${e}$. Its volume is $K\\pi$. Find $K$.`, N, (n + 1) * (2 * n + 1), [`Washers: outer radius $${co(c)}${pw('x', n)}+${e}$, inner radius ${e}`, `$K = ${int_(0, b)} \\left[(${co(c)}${pw('x', n)}+${e})^2 - ${e * e}\\right]dx$`, `$K = ${fr(N, (n + 1) * (2 * n + 1))}$`]);
      }],
      [1950, 140, (r) => {
        const k = int(r, 0, 1);
        if (k) { const a = int(r, 1, 6), u = int(r, 1, 24), v = u + int(r, 1, 16), lo = u * u - 4 * a * a, hi = v * v - 4 * a * a; if (lo < 0 || lo % (4 * a) || hi % (4 * a)) return null; const p = lo / (4 * a), q = hi / (4 * a); return ratio(`The curve $y = \\sqrt{${4 * a}x}$ for $${p} \\le x \\le ${q}$ is rotated about the $x$-axis. Its curved surface has area $K\\pi$. Find $K$.`, v ** 3 - u ** 3, 3 * a, [`$y' = \\frac{${2 * a}}{y}$, so $1+(y')^2 = \\frac{${4 * a}x+${4 * a * a}}{${4 * a}x}$`, `Area $= 2\\pi\\int y\\sqrt{1+(y')^2}\\,dx = 2\\pi\\int_{${p}}^{${q}} \\sqrt{${4 * a}x+${4 * a * a}}\\,dx$`, `$K = \\frac{1}{${3 * a}}\\left[(${4 * a}x+${4 * a * a})^{3/2}\\right]$, taken from ${p} to ${q}`, `$K = \\frac{${v}^3-${u}^3}{${3 * a}} = ${fr(v ** 3 - u ** 3, 3 * a)}$`]); }
        const R = int(r, 2, 60), h = int(r, 1, 2 * R - 1); return ratio(`A cylindrical hole is drilled straight through the centre of a solid ball of radius ${R} cm. Measured along its wall, the finished hole is ${h} cm long. The volume left is $K\\pi$ cm³. Find $K$.`, h ** 3, 6, [`If the hole has radius $a$, then $a^2 = ${R * R} - ${fr(h * h, 4)}$`, `At height $y$ the ring has area $\\pi(${R * R}-y^2) - \\pi a^2 = \\pi\\left(${fr(h * h, 4)}-y^2\\right)$: the ball's radius cancels`, `$2\\int_0^{${fr(h, 2)}} \\left(${fr(h * h, 4)}-y^2\\right)dy = ${fr(h ** 3, 6)}$`]);
      }],
    ] },
    { id: 'length-work', name: 'Arc length, work and averages', rungs: [
      [1500, 90, (r) => {
        const k = int(r, 0, 3), g = int(r, 1, 9);
        if (k === 0) { const L = int(r, 4, 30), w = int(r, 2, 20), B = int(r, 0, 50), part = int(r, 1, L); return num(`A uniform rope ${L} m long and weighing ${w} N per metre hangs over the edge of a roof${B ? ` with a ${B} N bucket on its end` : ''}. How much work, in joules, does it take to pull ${part} m of rope up onto the roof?`, w * (L * part - part * part / 2) + B * part, [`When $x$ m is already up, the load is $${w}(${L}-x)${B ? `+${B}` : ''}$ newtons`, `$W = ${int_(0, part)} (${w * L + B} - ${w}x)\\,dx$`, `$= ${(w * L + B) * part} - ${w * part * part / 2} = ${w * (L * part - part * part / 2) + B * part}$`], { unit: 'J' }); }
        if (k === 1) { const F = 5 * int(r, 1, 20), e = 5 * int(r, 1, 8), a = 5 * int(r, 0, 6), b = a + 5 * int(r, 1, 8); return ratio(`A force of ${F} N holds a spring stretched ${e} cm beyond its natural length. How much work, in joules, does it take to stretch it from ${a} cm to ${b} cm beyond its natural length?`, F * (b * b - a * a), 200 * e, [`Hooke: $k = \\frac{${F}}{${e / 100}} = ${fr(100 * F, e)}$ N/m`, `$W = ${int_(a / 100, b / 100)} kx\\,dx = \\frac{k}{2}(${b / 100}^2 - ${a / 100}^2)$`, `$= ${fr(F * (b * b - a * a), 200 * e)}$. Work grows with the square of the stretch`]); }
        if (k === 2) { const a = int(r, -3, 3), b = a + int(r, 1, 6), p = nonzero(r, -4, 5), q = int(r, -6, 6), s = int(r, -9, 9); return ratio(`Find the average value of $f(x) = ${poly([p, q, s])}$ over $[${a}, ${b}]$.`, 2 * p * (b * b + a * b + a * a) + 3 * q * (a + b) + 6 * s, 6, [`Integrate, then divide by the length ${b - a}`, `$\\frac{1}{${b - a}}\\left[${fr(p, 3)}x^3 ${q ? `+ ${fr(q, 2)}x^2` : ''} ${s ? sg(s) + 'x' : ''}\\right]$ from $${a}$ to $${b}$`.replace('+ -', '- '), `$= ${fr(2 * p * (b * b + a * b + a * a) + 3 * q * (a + b) + 6 * s, 6)}$`]); }
        const u = int(r, 1, 6), v = u + int(r, 1, 6), m = pick(r, [1, 2, 3]); // y = (2/(3m)) (m... ) y'=sqrt(m x + c) ; 1+y'^2 = mx+c+1
        const c = int(r, -1, 6), lo = (u * u - c - 1) / m, hi = (v * v - c - 1) / m; if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < 0) return null;
        return ratio(`Find the length of the curve $y = ${fr(2, 3 * m)}${m === 1 && !c ? 'x' : `(${poly([m, c])})`}^{3/2}${g % 3 ? sg(g) : ''}$ from $x = ${lo}$ to $x = ${hi}$.`, 2 * (v ** 3 - u ** 3), 3 * m, [`$y' = \\sqrt{${poly([m, c])}}$, so $1 + (y')^2 = ${poly([m, c + 1])}$`, `Length $= ${int_(lo, hi)} \\sqrt{${poly([m, c + 1])}}\\,dx = ${fr(2, 3 * m)}\\left[(${poly([m, c + 1])})^{3/2}\\right]$`, `$= ${fr(2, 3 * m)}(${v ** 3} - ${u ** 3}) = ${fr(2 * (v ** 3 - u ** 3), 3 * m)}$`]);
      }],
      [1700, 120, (r) => {
        const R = int(r, 1, 6), H = int(r, 2, 10), h = int(r, 1, H), up = int(r, 0, 4), w = int(r, 1, 9), cone = r() < 0.6;
        if (cone) return ratio(`A cone-shaped tank (point down) is ${H} m deep with top radius ${R} m. It holds liquid weighing ${w} kN/m³ to a depth of ${h} m. Pumping all of it to a point ${up ? `${up} m above the rim` : 'level with the rim'} takes $K\\pi$ kJ. Find $K$.`, w * R * R * h ** 3 * (4 * (H + up) - 3 * h), 12 * H * H, [`A slice at height $y$ has radius $${fr(R, H)}y$ and must rise $${H + up} - y$`, `$K = ${w > 1 ? `${w} \\times ` : ''}${fr(R * R, H * H)}${int_(0, h)} y^2(${H + up}-y)\\,dy$`, `$= ${fr(w * R * R, H * H)}\\left(\\frac{${(H + up) * h ** 3}}{3} - \\frac{${h ** 4}}{4}\\right) = ${fr(w * R * R * h ** 3 * (4 * (H + up) - 3 * h), 12 * H * H)}$`]);
        const L = int(r, 2, 12), a = int(r, 1, 9), b = int(r, 1, 9); return nums(`A thin rod lies along $0 \\le x \\le ${L}$ (metres) with density $${plus(term(6 * a, 'x'), term(2 * b))}$ kg/m. Find its mass, and the $x$-coordinate of its centre of mass to 2 decimal places.`, [['Mass in kg', 3 * a * L * L + 2 * b * L], ['Centre x', round((2 * a * L ** 3 + b * L * L) / (3 * a * L * L + 2 * b * L), 2), 0.011]], [`Mass: $${int_(0, L)} (${6 * a}x+${2 * b})\\,dx = ${3 * a * L * L + 2 * b * L}$`, `Moment: $${int_(0, L)} x(${6 * a}x+${2 * b})\\,dx = ${2 * a * L ** 3 + b * L * L}$`, `Centre: moment over mass $= ${round((2 * a * L ** 3 + b * L * L) / (3 * a * L * L + 2 * b * L), 2)}$`]);
      }],
    ] },
  ] },
  { n: 27, title: 'Numerical integration and error', skills: [
    { id: 'simpson-table', name: "Trapezium and Simpson's rules", rungs: [
      [1300, 70, (r) => {
        const h = pick(r, [0.5, 1, 1.5, 2, 3]), n = pick(r, [4, 4, 6]), y = Array.from({ length: n + 1 }, () => int(r, 0, 20)), a = int(r, 0, 5), T = h * (y.reduce((s, v) => s + v, 0) - (y[0] + y[n]) / 2), S4 = y[0] + y[n] + y.slice(1, n).reduce((s, v, i) => s + (i % 2 ? 2 : 4) * v, 0); if (!clean(S4 * h * 2, 6)) return null;
        return nums(`Use the table to estimate $${int_(a, a + n * h)} f(x)${DX()}$ by the trapezium rule and by Simpson's rule, using every value.`, [['Trapezium', T], ['Simpson', S4 * h / 3]], [`The spacing is $h = ${h}$ with ${n} strips`, `Trapezium: $\\frac{${h}}{2}(\\text{ends} + 2 \\times \\text{middles}) = ${T}$`, `Simpson: $\\frac{${h}}{3}$ times the sum weighted $1, 4, 2, \\dots, 4, 1$, which is $${S4}$: $${round(S4 * h / 3, 6)}$`], { show: { table: { head: ['x', 'f(x)'], rows: y.map((v, i) => [round(a + i * h, 2), v]) } } });
      }],
      [1550, 80, (r) => {
        const k = r() < 0.5, n = pick(r, [2, 4, 5, 8, 10]), A = int(r, 10, 900) / 100, d = nonzero(r, -9, 9) * (k ? 3 : 15) / 1000, B = round(A + d, 3), p = k ? 2 : 4, ans = round(B + (B - A) / (2 ** p - 1), 4); const need = k ? 'trapezium' : "Simpson's", The = k ? 'The trapezium' : "Simpson's"; if (!k && n % 2) return null;
        const m = r() < 0.4; // predict error
        if (m) { const E = int(r, 1, 9) * (k ? 16 : 256) / 1000, t = pick(r, [2, 4]); return num(`For a smooth function ${k ? 'the ' : ''}${need} rule with ${n} strips has an error of about ${round(E, 4)}. About what error should ${n * t} strips give?`, E / t ** p, [`Its error scales like $h^${p}$`, `$h$ is divided by ${t}, so the error is divided by $${t}^${p} = ${t ** p}$`, `$\\frac{${round(E, 4)}}{${t ** p}} = ${round(E / t ** p, 6)}$`], { near: E / t ** p / 50 }); }
        return num(`${The} rule gives $${A}$ with ${n} strips and $${B}$ with ${2 * n} strips. Use Richardson extrapolation to combine them into a better estimate.`, ans, [`The error scales like $h^${p}$, so halving $h$ leaves $\\frac{1}{${2 ** p}}$ of it`, `The remaining error is about $\\frac{${B} - ${A}}{${2 ** p - 1}} = ${round((B - A) / (2 ** p - 1), 4)}$`, `Add it: $${ans}$`], { near: 0.00005 });
      }],
    ] },
    { id: 'strips-needed', name: 'How many strips guarantee the accuracy', rungs: [
      [1600, 90, (r) => {
        const simp = r() < 0.4, L = int(r, 1, 5), D = int(r, 2, 6), tol = `10^{-${D}}`, c = int(r, 1, 12), k = int(r, 1, 4);
        const [tex, M, why] = simp ? pick(r, [[`${co(c)}e^{-${co(k)}x}`, c * k ** 4, `$|f''''(x)| = ${c * k ** 4}e^{-${co(k)}x} \\le ${c * k ** 4}$`], [`${co(c)}\\sin ${co(k)}x`, c * k ** 4, `$|f''''(x)| \\le ${c * k ** 4}$`], [`${co(c)}x^5`, 120 * c * L, `$|f''''(x)| = ${120 * c}x \\le ${120 * c * L}$`]]) : pick(r, [[`${co(c)}e^{-${co(k)}x}`, c * k * k, `$|f''(x)| = ${c * k * k}e^{-${co(k)}x} \\le ${c * k * k}$`], [`${co(c)}\\cos ${co(k)}x`, c * k * k, `$|f''(x)| \\le ${c * k * k}$`], [`${co(c)}x^3`, 6 * c * L, `$|f''(x)| = ${6 * c}x \\le ${6 * c * L}$`]]);
        const v = simp ? (M * L ** 5 / 180 * 10 ** D) ** 0.25 : (M * L ** 3 / 12 * 10 ** D) ** 0.5; if (Math.abs(v - Math.round(v)) < 1e-4 || v < 2) return null; const n = simp ? 2 * Math.ceil(v / 2) : Math.ceil(v);
        return num(`$${int_(0, L)} ${tex}${DX()}$ is estimated by ${simp ? "Simpson's" : 'the trapezium'} rule with $n$ strips. The error is at most $${simp ? '\\frac{K(b-a)^5}{180n^4}' : '\\frac{K(b-a)^3}{12n^2}'}$, where $K$ is the largest $|f${simp ? "''''" : "''"}(x)|$ on the interval. What is the smallest ${simp ? 'even ' : ''}$n$ for which this guarantees an error of at most $${tol}$?`, n, [`${why} on $[0, ${L}]$`, simp ? `$n^4 \\ge \\frac{${M} \\times ${L ** 5}}{180} \\times 10^{${D}}$, so $n \\ge ${round(v, 2)}$` : `$n^2 \\ge \\frac{${M} \\times ${L ** 3}}{12} \\times 10^{${D}}$, so $n \\ge ${round(v, 2)}$`, simp ? `Simpson needs an even number of strips: $n = ${n}$` : `Round up: $n = ${n}$`]);
      }],
    ] },
  ] },
  { n: 28, title: 'Sequences and limits', skills: [
    { id: 'epsilon-n', name: 'How far along before it stays close', rungs: [
      [1450, 60, (r) => {
        const a = nonzero(r, -6, 7), c = int(r, 1, 6), d = int(r, 0, 9), g = nonzero(r, -9, 9), e = pick(r, [0.1, 0.05, 0.02, 0.01, 0.001, 0.005]), b = [a * c, a * d];
        const need = (Math.abs(g) / e - d) / c, N = Math.floor(need + 1e-9) + 1; if (N < 2) return null;
        return num(`$a_n = \\frac{${poly([b[0], b[1] + g], 'n')}}{${poly([c, d], 'n')}}$ tends to $L$. What is the smallest $N$ such that $|a_n - L| < ${e}$ for every $n \\ge N$?`, N, [`$L = ${a}$ and $a_n - L = \\frac{${g}}{${poly([c, d], 'n')}}$`, `$\\frac{${Math.abs(g)}}{${poly([c, d], 'n')}} < ${e}$ when $${poly([c, d], 'n')} > ${round(Math.abs(g) / e, 4)}$, so $n > ${round(need, 3)}$`, `$N = ${N}$`]);
      }],
      [1650, 90, (r) => {
        const s = int(r, 1, 9), c = int(r, 1, 30), D = pick(r, [10, 20, 50, 100, 200]); // sqrt(n^2 + ...)? use sqrt(n+c)-sqrt(n) < 1/D
        const f = (n) => Math.sqrt(s * n + c) - Math.sqrt(s * n), th = (c * D - 1 / D) / 2, need = th * th / s; if (Math.abs(need - Math.round(need)) < 1e-6) return null; const N = Math.floor(need) + 1; if (f(N) >= 1 / D || f(N - 1) < 1 / D) return null; if (N > 200000) return null;
        return num(`$a_n = \\sqrt{${poly([s, c], 'n')}} - \\sqrt{${poly([s, 0], 'n')}}$ decreases to 0. What is the smallest $n$ with $a_n < \\frac{1}{${D}}$?`, N, [`$\\sqrt{${poly([s, c], 'n')}} < \\sqrt{${poly([s, 0], 'n')}} + \\frac{1}{${D}}$. Square both sides`, `$${c} < \\frac{2\\sqrt{${poly([s, 0], 'n')}}}{${D}} + \\frac{1}{${D * D}}$, so $\\sqrt{${poly([s, 0], 'n')}} > ${round(th, 5)}$`, `$n > ${round(need, 3)}$, so $n = ${N}$`]);
      }],
    ] },
    { id: 'recursive-limits', name: 'Limits of recursive sequences', rungs: [
      [1450, 60, (r) => {
        const L = int(r, 2, 15), k = int(r, 0, 2), x = int(r, 1, 30);
        if (k === 0) { const m = int(r, 1, 9), b = L * L - m * L; if (b < 0) return null; return num(`$a_1 = ${x}$ and $a_{n+1} = \\sqrt{${poly([m, b], 'a_n')}}$. The sequence converges to a positive limit. Find it.`, L, [`Take limits on both sides: $L = \\sqrt{${poly([m, b], 'L')}}$`, `$${poly([1, -m, -b], 'L')} = 0$, so $L = ${L}$ or $L = ${m - L || 0}$`, `The terms stay positive, so $L = ${L}$`]); }
        if (k === 1) { const p = int(r, 1, 9), q = int(r, 1, 9), c = L * L + (q - p) * L; if (c <= 0 || p * q === c) return null; return num(`$a_1 = ${x}$ and $a_{n+1} = \\frac{${poly([p, c], 'a_n')}}{${poly([1, q], 'a_n')}}$. The terms are positive and the sequence converges. Find its limit.`, L, [`The limit satisfies $L(L+${q}) = ${poly([p, c], 'L')}$`, `$${poly([1, q - p, -c], 'L')} = 0$, with roots $${L}$ and $${-c / L}$`, `The terms are positive, so the limit is ${L}`]); }
        const d = pick(r, [2, 3, 4, 5, 10]), n = nonzero(r, 1 - d, d - 1), b = int(r, -20, 20); if (gcd(n, d) > 1) return null; return ratio(`$a_1 = ${x}$ and $a_{n+1} = ${fr(n, d)}a_n ${sg(b)}$. Find the limit of the sequence.`, b * d, d - n, [`The multiplier ${`$${fr(n, d)}$`} is less than 1 in size, so gaps shrink and it converges from any start`, `$L = ${fr(n, d)}L ${sg(b)}$`, `$${fr(d - n, d)}L = ${b}$, so $L = ${fr(b * d, d - n)}$`]);
      }],
      [1650, 90, (r) => {
        const d = int(r, 2, 40); if (r() < 0.7) {
          const kn = int(r, 11, 39), M = 10 * int(r, 1, 30), k = kn / 10; if (kn === 10 || Math.abs(kn - 20) < 1) return null; const st = Math.abs(2 - k) < 1;
          return nums(`$x_{n+1} = ${k}\\,x_n\\left(1-\\frac{x_n}{${M}}\\right)$ has a non-zero fixed point. Find the slope of the update rule there, and type 1 if nearby values are drawn towards the point or 0 if they are pushed away.`, [['Slope', round(2 - k, 1)], ['1 or 0', st ? 1 : 0]], [`Fixed point: $1 = ${k}\\left(1-\\frac{x}{${M}}\\right)$, so $\\frac{x}{${M}} = 1 - \\frac{1}{${k}}$`, `Slope of the rule: $${k}\\left(1-\\frac{2x}{${M}}\\right) = 2 - ${k} = ${round(2 - k, 1)}$`, `Its size is ${st ? 'below' : 'above'} 1, so errors ${st ? 'shrink' : 'grow'}: ${st ? 1 : 0}`]); }
        const s = int(r, 1, 12), sl = 1 - 2 * s / d; if (Math.abs(Math.abs(sl) - 1) < 1e-9 || !clean(2 * s, d)) return null;
        return nums(`$x_{n+1} = x_n + \\frac{${s * s}-x_n^2}{${d}}$ has a positive fixed point. Find the slope of the update rule there, and type 1 if nearby values are drawn towards the point or 0 if they are pushed away.`, [['Slope', round(sl, 6)], ['1 or 0', Math.abs(sl) < 1 ? 1 : 0]], [`Fixed point: $x^2 = ${s * s}$, so $x = ${s}$`, `The slope of the rule is $1 - \\frac{2x}{${d}} = ${round(sl, 4)}$ there`, `Its size is ${Math.abs(sl) < 1 ? 'below' : 'above'} 1, so errors ${Math.abs(sl) < 1 ? 'shrink' : 'grow'} at each step`]);
      }],
      [2050, 150, (r) => {
        const c = int(r, 1, 30), x = int(r, 1, 20), k = int(r, 0, 2), d = int(r, 2, 40);
        if (k === 0) return ratio(`$a_1 = ${x}$ and $a_{n+1} = a_n + \\frac{${c}}{a_n}$. Find $\\lim_{n \\to \\infty} \\frac{a_n^2}{n}$.`, 2 * c, 1, [`Square it: $a_{n+1}^2 = a_n^2 + ${2 * c} + \\frac{${c * c}}{a_n^2}$`, 'The sequence increases, and it has no finite limit, because a limit $L$ would need $' + `\\frac{${c}}{L}` + ' = 0$. So the last term above tends to 0', `The steps of $a_n^2$ tend to $${2 * c}$, so the average step $\\frac{a_n^2}{n}$ does too`]);
        if (k === 1) return ratio(`$0 < a_1 < \\frac{1}{${d}}$ and $a_{n+1} = a_n - ${c > 1 ? c : ''}a_n^2$ with every term positive. Find $\\lim_{n \\to \\infty} n\\,a_n$.`.replace(`\\frac{1}{${d}}`, `\\frac{1}{${c + d}}`), 1, c, [`$a_n$ decreases to 0. Look at reciprocals: $\\frac{1}{a_{n+1}} = \\frac{1}{a_n(1-${co(c)}a_n)}$`, `$\\frac{1}{a_{n+1}} - \\frac{1}{a_n} = \\frac{${c}}{1-${co(c)}a_n}$, which tends to $${c}$`, `So $\\frac{1}{a_n}$ grows like $${co(c)}n$ and $n\\,a_n \\to ${fr(1, c)}$`]);
        return ratio(`$0 < a_1 < \\frac{1}{${c + d}}$ and $a_{n+1} = a_n - ${co(c)}a_n^3$ with every term positive. Find $\\lim_{n \\to \\infty} n\\,a_n^2$.`, 1, 2 * c, [`$a_n$ decreases to 0. Look at $\\frac{1}{a_n^2}$`, `$\\frac{1}{a_{n+1}^2} = \\frac{1}{a_n^2}(1-${co(c)}a_n^2)^{-2} = \\frac{1}{a_n^2} + ${2 * c} + (\\text{terms tending to } 0)$`, `So $\\frac{1}{a_n^2}$ grows like $${2 * c}n$ and $n\\,a_n^2 \\to ${fr(1, 2 * c)}$`]);
      }],
    ] },
  ] },
  { n: 29, title: 'Infinite series', skills: [
    { id: 'exact-sums', name: 'Geometric and telescoping sums', rungs: [
      [1400, 60, (r) => {
        const k = int(r, 0, 2), d = int(r, 2, 9), n = nonzero(r, 1 - d, d - 1), s = int(r, 0, 4), c = int(r, 1, 9); if (gcd(n, d) > 1) return null;
        if (k < 2) return ratio(`Find $\\sum_{n=${s}}^{\\infty} ${c === 1 ? '' : c}\\left(${fr(n, d)}\\right)^n$.`, c * n ** s * d, d ** s * (d - n), [`Ratio $${fr(n, d)}$, less than 1 in size, so it converges`, `First term, at $n = ${s}$: $${fr(c * n ** s, d ** s)}$`, `Sum: $${fr(c * n ** s, d ** s)} \\div \\left(1 - ${n < 0 ? `\\left(${fr(n, d)}\\right)` : fr(n, d)}\\right) = ${fr(c * n ** s * d, d ** s * (d - n))}$`]);
        const p = pick(r, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), D = 5 * int(r, 1, 60); return ratio(`A patient takes ${D} mg of a drug every day. Each day the body removes ${p}% of whatever is there. In the long run, how many mg are in the body just after a dose?`, D * 100, p, [`Just after a dose: ${D} from today, $${D} \\times ${(100 - p) / 100}$ from yesterday, and so on`, `A geometric series with ratio ${(100 - p) / 100}`, `$\\frac{${D}}{1-${(100 - p) / 100}} = ${fr(D * 100, p)}$`], { unit: 'mg' });
      }],
      [1600, 90, (r) => {
        const g = int(r, 1, 3), a = int(r, 1, 9), m = int(r, 1, 5), c = int(r, 1, 15), q = m * g; let N = 0; const terms = Array.from({ length: g }, (_, i) => m * (1 + i) + a - m); // terms with f(n)=1/(m n + b), b=a-m... first denominators
        const b = a - m, D = terms.reduce((x, y) => x * y, 1); N = terms.reduce((s, t) => s + D / t, 0);
        const nn = poly([m, b], 'n'), mm = poly([m, b + q], 'n'), f1 = b || m > 1 ? `(${nn})` : 'n';
        return ratio(`Find $\\sum_{n=1}^{\\infty} \\frac{${c}}{${f1}(${mm})}$.`, c * N, q * D, [`Partial fractions: $\\frac{${c}}{${f1}(${mm})} = ${fr(c, q)}\\left(\\frac{1}{${nn}} - \\frac{1}{${mm}}\\right)$`, `Each negative part cancels the positive part ${g === 1 ? 'of the next term' : `${g} terms later`}, so only the first ${g === 1 ? 'term survives' : `${g} positive terms survive`}`, `$${fr(c, q)}\\left(${terms.map((t) => (t === 1 ? '1' : `\\frac{1}{${t}}`)).join('+')}\\right) = ${fr(c * N, q * D)}$`]);
      }],
      [1900, 120, (r) => {
        const d = int(r, 2, 6), n = nonzero(r, 1 - d, d - 1), a = int(r, 0, 3), b = int(r, -4, 5), c = int(r, -4, 5); if (gcd(n, d) > 1 || !a && !b) return null; const e = d - n;
        const N = a * n * d * (d + n) + b * n * d * e + c * d * e * e; if (!N) return null; return ratio(`Find $\\sum_{n=0}^{\\infty} ${a && !b && !c ? `${co(a)}n^2` : `(${poly([a, b, c], 'n')})`}\\left(${fr(n, d)}\\right)^n$.`, N, e ** 3, ['Differentiate $\\sum x^n = \\frac{1}{1-x}$ and multiply by $x$: $\\sum nx^n = \\frac{x}{(1-x)^2}$', 'Do it again: $\\sum n^2x^n = \\frac{x(1+x)}{(1-x)^3}$', `At $x = ${fr(n, d)}$ the sums with $n^2$, $n$ and $1$ are $${fr(n * d * (d + n), e ** 3)}$, $${fr(n * d, e * e)}$ and $${fr(d, e)}$`, `Combine: $${fr(N, e ** 3)}$`]);
      }],
    ] },
    { id: 'convergence-tests', lesson: '29.1', name: 'Converge or diverge?', rungs: [
      [1500, 80, (r) => {
        const pool = [];
        for (let i = 0; i < 5; i++) { const k = int(r, 0, 9), a = int(r, 1, 9), b = int(r, 2, 6), p = int(r, 1, 4), q = int(r, 2, 5);
          pool.push([[`\\frac{n^{${b + 3}}}{${a + 1}^n}`, 1, 'ratio test'], [`\\frac{(-1)^n}{n^{1/${b}}}`, 1, 'alternating, shrinking to 0'], [`\\frac{n}{${co(a)}n+${b}}`, 0, `terms tend to $\\frac{1}{${a}}$, not 0`.replace('$\\frac{1}{1}$', '1')], [`\\frac{1}{n^{${b + 1}/${b}}}`, 1, `$p$-series with $p = \\frac{${b + 1}}{${b}} > 1$`], [`\\frac{1}{n^{${b - 1}/${b}}}`, 0, `$p$-series with $p = \\frac{${b - 1}}{${b}} \\le 1$`], [`\\frac{${co(a)}n^${p}+1}{n^${p + 1}+${b}}`, 0, 'compares with the harmonic series'], [`\\frac{${a + 1}^n}{n!}`, 1, 'ratio test'], [`\\frac{\\sqrt{n}+${a}}{n^2+${b}}`, 1, 'compares with $n^{-3/2}$'], [`\\frac{1}{n(\\ln n)^{${q}}}`, 1, `integral test, power ${q} > 1`], [`\\frac{n!}{${a + 1}^n}`, 0, 'the terms grow']][k].concat(k)); }
        if (new Set(pool.map((x) => x[3])).size < 5) return null; const good = pool.map((x, i) => (x[1] ? 'ABCDE'[i] : '')).filter(Boolean); if (good.length < 1 || good.length > 4) return null;
        return { kind: 'text', ask: 'These are the $n$th terms of five series, each summed from $n = 2$ to $\\infty$. Which series converge? Type their letters.', answer: good.join(' '), hint: 'like A C', show: { table: { head: ['', 'Term'], rows: pool.map((x, i) => ['ABCDE'[i], `$${x[0].replace(/n\^1(?!\d)/g, 'n')}$`]) } }, accept: [good.join(','), good.join(' and ')], steps: pool.map((x, i) => `${'ABCDE'[i]} ${x[1] ? 'converges' : 'diverges'}: ${x[2]}`).concat(`So: ${good.join(', ')}`) };
      }],
      [1650, 70, (r) => {
        const k = int(r, 0, 2), D = int(r, 2, 5), c = int(r, 1, 9);
        if (k === 0) { const p = int(r, 2, 6), a = int(r, 0, 5), v = (c * 10 ** D) ** (1 / p) - a; if (Math.abs(v - Math.round(v)) < 1e-6 && D < 0) return null; const M = Math.ceil(v - 1e-9), n = M - 1; if (n < 2 || n > 5000) return null; const base = a ? `(n+${a})^{${p}}` : `n^{${p}}`; return num(`$S = \\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}${c > 1 ? `\\,${c}` : ''}}{${base}}$. By the alternating series bound, how many terms guarantee an error of at most $10^{-${D}}$? Give the smallest number.`, n, ['The error is at most the first term left out', `After $N$ terms that is $\\frac{${c}}{(N+${1 + a})^{${p}}} \\le 10^{-${D}}$, so $N + ${1 + a} \\ge ${round((c * 10 ** D) ** (1 / p), 3)}$`, `$N = ${n}$`]); }
        if (k === 1) { const a = int(r, 1, 9), b = a + int(r, 1, 9), m = int(r, 2, 3), g = gcd(a, b); if (g > 1) return null; const kk = int(r, 2, 7); return ratio(`The ratio test is applied to $\\sum \\frac{n^{${kk}}\\,(${m}n)!\\,${a}^n}{(n!)^{${m}}\\,${b}^n}$. What limit does $\\frac{a_{n+1}}{a_n}$ approach?`, m ** m * a, b, [`$\\frac{(${m}n+${m})!}{(${m}n)!} = ${Array.from({ length: m }, (_, i) => `(${m}n+${m - i})`).join('')}$, and $(n!)^{${m}}$ contributes $\\frac{1}{(n+1)^{${m}}}$`, `Together they tend to $${m}^{${m}} = ${m ** m}$; the factor $\\left(\\frac{n+1}{n}\\right)^{${kk}}$ tends to 1`, `The limit is $${m ** m} \\times \\frac{${a}}{${b}} = ${fr(m ** m * a, b)}$, so the series ${m ** m * a > b ? 'diverges' : m ** m * a < b ? 'converges' : 'needs another test'}`]); }
        const p = int(r, 2, 4), m = pick(r, [1, 2, 3]), v = (c * 10 ** D / (m * (p - 1))) ** (1 / (p - 1)); const n = Math.ceil(v - 1e-9); if (n > 100000 || n < 3 || m === 3 || gcd(c, m) > 1) return null;
        return num(`The tail after $N$ terms satisfies $\\sum_{n=N+1}^{\\infty} f(n) \\le \\int_N^{\\infty} f(x)${DX()}$ for a positive decreasing $f$. For $f(x) = \\frac{${c}}{${co(m)}x^{${p}}}$, what is the smallest $N$ for which this bound is at most $10^{-${D}}$?`, n, [`$\\int_N^\\infty \\frac{${c}}{${co(m)}x^{${p}}}\\,dx = \\frac{${c}}{${m * (p - 1)}${pw('N', p - 1)}}$`.replace('{1N', '{N'), `We need $${pw('N', p - 1)} \\ge ${round(c * 10 ** D / (m * (p - 1)), 3)}$`, `So $N = ${n}$`]);
      }],
    ] },
  ] },
  { n: 30, title: 'Power series and Taylor series', skills: [
    { id: 'interval-of-convergence', lesson: '31', name: 'Radius and interval of convergence', rungs: [
      [1450, 70, (r) => {
        const a = int(r, -9, 9), b = int(r, 1, 6), c = int(r, 2, 9), k = int(r, 0, 3), g = gcd(b, c); if (g > 1 || !clean(c, b)) return null; const R = c / b, bn = b === 1 ? '' : `${b}^n`, X = a ? `(x${sg(-a)})^n` : 'x^n'; const [bot, left, right] = [['n', 1, 0], ['n^2', 1, 1], ['', 0, 0], ['\\sqrt{n}', 1, 0]][k];
        return nums(`$\\sum_{n=1}^{\\infty} \\frac{${bn}${bn ? '\\,' : ''}${X}}{${bot}${bot ? '\\,' : ''}${c}^n}$ converges on an interval. Find its two ends, and the number of integers $x$ at which the series converges.`, [['Lower end', a - R], ['Upper end', a + R], ['Integers', Array.from({ length: 60 }, (_, i) => i - 30).filter((x) => Math.abs(x - a) < R - 1e-9 || (Math.abs(x - a - R) < 1e-9 && right) || (Math.abs(x - a + R) < 1e-9 && left)).length]], [`Ratio test: $\\frac{${co(b)}|${bare(a)}|}{${c}} < 1$, so $|${bare(a)}| < ${R}$`, `At $x = ${a - R}$ the terms are ${['$\\frac{(-1)^n}{n}$: converges', '$\\frac{(-1)^n}{n^2}$: converges', '$(-1)^n$: diverges', '$\\frac{(-1)^n}{\\sqrt n}$: converges'][k]}`, `At $x = ${a + R}$ they are ${['$\\frac1n$: diverges', '$\\frac{1}{n^2}$: converges', '1: diverges', '$\\frac{1}{\\sqrt n}$: diverges'][k]}`, 'Count the integers inside, plus any end that is included']);
      }],
      [1650, 70, (r) => {
        const m = int(r, 2, 3), k = int(r, 1, 4), a = int(r, 1, 9), j = int(r, 0, 1), s = nonzero(r, -9, 9);
        if (j) { const p = int(r, 1, 7); return ratio(`Find the radius of convergence of $\\sum_{n=1}^{\\infty} \\frac{n^{${p}}\\,(n!)^{${m}}}{(${m}n)!\\,${a}^n}(x${sg(s)})^n$.`.replace('\\,1^n', ''), m ** m * a, 1, [`Ratio of coefficients: $\\frac{(n+1)^{${m}}}{${m === 2 ? '(2n+1)(2n+2)' : `(${m}n+1)\\cdots(${m}n+${m})`}} \\times \\frac{1}{${a}} \\times \\left(\\frac{n+1}{n}\\right)^{${p}}$`, `It tends to $\\frac{1}{${m ** m} \\times ${a}}$`, `The radius is the reciprocal: ${m ** m * a}`]); }
        const q = pick(r, [2, 3]), t = int(r, 1, 5), c = t ** q, d = int(r, 1, 5) ** q; if (gcd(c, d) > 1) return null; const [n, e] = [Math.round(c ** (1 / q)), Math.round(d ** (1 / q))]; if (n === 1 && e === 1) return null; return ratio(`Find the radius of convergence of $\\sum_{n=0}^{\\infty} \\frac{${d === 1 ? '' : `${d}^n\\,`}(x${sg(s)})^{${q}n${k - 1 ? `+${k - 1}` : ''}}}{${c === 1 ? '' : `${c}^n\\,`}(n+${a})}$.`, n, e, [`The power goes up by ${q} each time, so the ratio tends to $${fr(d, c)}|x${sg(s)}|^{${q}}$`, `This is below 1 when $|x${sg(s)}|^{${q}} < ${fr(c, d)}$`, `Radius: $${fr(n, e)}$. Taking the root is the step to remember`]);
      }],
    ] },
    { id: 'series-coefficients', name: 'Coefficients and high derivatives', rungs: [
      [1500, 80, (r) => {
        const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), k = int(r, 0, 3), n = int(r, 2, 4), c = int(r, 1, 9);
        const E = (t, m) => Array.from({ length: m + 1 }, (_, i) => [t ** i, fact(i)]); const G = (t, m) => Array.from({ length: m + 1 }, (_, i) => t ** i);
        if (k === 0) { let N = 0; const D = fact(n); for (let i = 0; i <= n; i++) N += c * a ** i * (D / fact(i)) * b ** (n - i); return ratio(`Find the coefficient of $x^${n}$ in the Taylor series of $\\frac{${co(c) || ''}e^{${co(a)}x}}{${plus('1', term(-b, 'x'))}}$ about 0.`, N, D, [`$e^{${co(a)}x} = ${E(a, n).map(([p, q], i) => (i ? `${fr(p, q)}${pw('x', i)}` : '1')).join(' + ').replace(/\+ -/g, '- ').replace(/ 1x/g, ' x')} + \\cdots$`, `$\\frac{1}{${plus('1', term(-b, 'x'))}} = ${G(b, n).map((p, i) => (i ? `${co(p)}${pw('x', i)}` : '1')).join(' + ').replace(/\+ -/g, '- ')} + \\cdots$`, `Collect every pair of terms making $x^${n}$: $${fr(N, D)}$`]); }
        if (k === 1) { const s = int(r, 2, 6); // 1/(s - b x)^2 coefficient (n+1) b^n / s^{n+2}
          return ratio(`Find the coefficient of $x^${n}$ in the Taylor series of $\\frac{${c}}{(${s}${sg(-b).replace(/1$/, '')}x)^2}$ about 0.`, c * (n + 1) * b ** n, s ** (n + 2), [`Differentiate $\\frac{1}{1-u} = \\sum u^n$: $\\frac{1}{(1-u)^2} = \\sum (n+1)u^n$`, `Take out $${s}^2$: $\\frac{${c}}{${s * s}} \\cdot \\frac{1}{(1-u)^2}$ with $u = ${fr(b, s)}x$`, `$\\frac{${c}}{${s * s}} \\times ${n + 1} \\times \\left(${fr(b, s)}\\right)^{${n}} = ${fr(c * (n + 1) * b ** n, s ** (n + 2))}$`]); }
        if (k === 2) { const q = int(r, 2, 3), j = 2; const N = c * b ** j, sgn = r() < 0.5; return ratio(`Find the coefficient of $x^{${q * j + 1}}$ in the Taylor series of $${co(c)}x\\,${sgn ? `\\ln(1${sg(b).replace(/1$/, '')}x^${q})` : `e^{${co(b)}x^${q}}`}$ about 0.`, sgn ? -N : N, 2, [sgn ? '$\\ln(1+u) = u - \\frac{u^2}{2} + \\cdots$' : '$e^u = 1 + u + \\frac{u^2}{2} + \\cdots$', `Put $u = ${co(b)}x^${q}$: the $u^2$ term gives $x^{${2 * q}}$, and the outside $x$ raises it to $x^{${2 * q + 1}}$`, `$${sgn ? '-' : ''}${c} \\times \\frac{${par(b)}^2}{2} = ${fr(sgn ? -N : N, 2)}$`]); }
        const N = c * (-(b ** 3) + 3 * a * a * b), M = 6; return ratio(`Find the coefficient of $x^3$ in the Taylor series of $${co(c)}e^{${co(a)}x}\\sin ${co(Math.abs(b))}x$ about 0.`, Math.sign(b) * N, M, [`$\\sin ${co(Math.abs(b))}x = ${co(Math.abs(b))}x - ${fr(Math.abs(b) ** 3, 6)}x^3 + \\cdots$ and $e^{${co(a)}x} = 1 ${sg(a)}x + ${fr(a * a, 2)}x^2 + \\cdots$`, `$x^3$ comes from $1 \\times \\left(-${fr(Math.abs(b) ** 3, 6)}\\right)$ and $${fr(a * a, 2)} \\times ${Math.abs(b)}$`, `Times ${c}: $${fr(Math.sign(b) * N, M)}$`]);
      }],
      [1700, 90, (r) => {
        const k = int(r, 0, 2), q = int(r, 2, 5), j = int(r, 2, 4), a = nonzero(r, -5, 5), c = int(r, 0, 4), n = q * j + c, front = c ? pw('x', c) : ''; if (n > 12) return null;
        const [tex, N, D, s] = k === 0 ? [`${front}e^{${co(a)}x^${q}}`, a ** j, fact(j), `\\frac{u^{${j}}}{${j}!}`] : k === 1 ? [`\\frac{${front || 1}}{1${sg(-a).replace(/1$/, '')}x^${q}}`, a ** j, 1, `u^{${j}}`] : [`${front}\\ln(1${sg(a).replace(/1$/, '')}x^${q})`, (-1) ** (j + 1) * a ** j, j, `${j % 2 ? '' : '-'}\\frac{u^{${j}}}{${j}}`];
        const v = fact(n) * N / D; if (!Number.isInteger(v) || Math.abs(v) > 5e8) return null;
        const h = r() < 0.5; if (!h && Math.abs(v) > 1e7) return null; if (h) return num(`Let $f(x) = ${tex}$. Then $f^{(${n})}(0) = K \\times ${n}!$. Find $K$${clean(N, D) ? '' : ' to 4 decimal places'}.`, clean(N, D) ? N / D : round(N / D, 4), [`$f^{(${n})}(0) = ${n}!$ times the coefficient of $x^{${n}}$`, `Put $u = ${co(a)}x^${q}$ in the known series. The term $${s}$ gives $x^{${q * j}}$${c ? `, and $${front}$ raises it to $x^{${n}}$` : ''}`, `$K = ${fr(N, D)}$`], clean(N, D) ? {} : { near: 0.00011 });
        return num(`Let $f(x) = ${tex}$. Find $f^{(${n})}(0)$, the ${n}th derivative at 0.`, v, [`$f^{(${n})}(0) = ${n}!$ times the coefficient of $x^{${n}}$`, `Put $u = ${co(a)}x^${q}$ in the known series. The term $${s}$ gives $x^{${q * j}}$${c ? `, and $${front}$ raises it to $x^{${n}}$` : ''}`, `The coefficient is $${fr(N, D)}$, and $${n}! = ${fact(n)}$: $${v}$`]);
      }],
      [2000, 140, (r) => {
        const k = int(r, 0, 2), a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 20);
        if (k === 0) return ratio(`Find $\\lim_{x \\to 0} \\frac{e^{${co(a)}x^2} - \\cos ${co(b)}x ${sg(-a - 0)}x^2 - ${fr(b * b, 2)}x^2}{${co(c)}x^4}$.`.replace(/([+-])1x/g, '$1x'), 12 * a * a - b ** 4, 24 * c, [`$e^{${co(a)}x^2} = 1 + ${co(a)}x^2 + ${fr(a * a, 2)}x^4 + \\cdots$`.replace('+ 1x', '+ x'), `$\\cos ${co(b)}x = 1 - ${fr(b * b, 2)}x^2 + ${fr(b ** 4, 24)}x^4 - \\cdots$`.replace('- 1x', '- x').replace('+ 1x', '+ x'), `Everything below $x^4$ cancels, leaving $${fr(a * a, 2)} - ${fr(b ** 4, 24)} = ${fr(12 * a * a - b ** 4, 24)}$`, `Divide by ${c}: $${fr(12 * a * a - b ** 4, 24 * c)}$`]);
        if (k === 1) { return ratio(`Find $\\lim_{x \\to 0} \\frac{\\sin(${co(a)}x)\\cos(${co(b)}x) - ${co(a)}x}{${co(c)}x^3}$.`, -(a ** 3) - 3 * a * b * b, 6 * c, [`$\\sin ${co(a)}x = ${co(a)}x - ${fr(a ** 3, 6)}x^3 + \\cdots$ and $\\cos ${co(b)}x = 1 - ${fr(b * b, 2)}x^2 + \\cdots$`, `The $x^3$ term of the product is $-${fr(a ** 3, 6)} - ${a} \\times ${fr(b * b, 2)} = ${fr(-(a ** 3) - 3 * a * b * b, 6)}$`, `Divide by ${c}: $${fr(-(a ** 3) - 3 * a * b * b, 6 * c)}$`]); }
        const q = int(r, 2, 4), j = int(r, 2, 6); return ratio(`Estimate $\\int_0^{1/${j}} \\frac{\\sin(${co(a)}x^{${q}})}{x}\\,dx$ by the first non-zero term of its power series. Give that term exactly.`, a, q * j ** q, [`$\\sin(${co(a)}x^{${q}}) = ${co(a)}x^{${q}} - ${fr(a ** 3, 6)}x^{${3 * q}} + \\cdots$`, `Divide by $x$ and integrate term by term: $${fr(a, q)}x^{${q}} - \\cdots$`, `At $\\frac{1}{${j}}$: $${fr(a, q * j ** q)}$, with an error smaller than the next term`]);
      }],
    ] },
  ] },
  { n: 31, title: "Taylor's theorem and convergence", skills: [
    { id: 'taylor-error', name: 'Bound the error of a Taylor polynomial', rungs: [
      [1550, 90, (r) => {
        const s = int(r, 2, 6), k = int(r, 0, 3), n = int(r, 1, 3), c = int(r, 1, 12), h = pick(r, [0.1, 0.2, 0.25, 0.5]);
        const [tex, M, D] = k === 0 ? [`${co(c)}\\ln x`, [c * fact(n), s ** (n + 1)], `\\frac{${c * fact(n)}}{x^{${n + 1}}}`] : k === 1 ? [`\\frac{${c}}{x}`, [c * fact(n + 1), s ** (n + 2)], `\\frac{${c * fact(n + 1)}}{x^{${n + 2}}}`] : k === 2 ? [`\\frac{${c}}{x^2}`, [c * fact(n + 2), s ** (n + 3)], `\\frac{${c * fact(n + 2)}}{x^{${n + 3}}}`] : [`${co(c)}\\sin x`, [c, 1], ''];
        const q = Math.round(1 / h), [N, E] = red(M[0], M[1] * fact(n + 1) * q ** (n + 1)); if ((k === 3 && r() < 0.8) || N / E * 1e6 < 20) return null;
        return num(`$${tex}$ is replaced by its Taylor polynomial of degree ${n} about $x = ${k === 3 ? 0 : s}$. ${k === 3 ? `Use $|f^{(${n + 1})}| \\le ${c}$` : `Use the largest value of $|f^{(${n + 1})}|$ on the interval`} to bound the error at $x = ${round((k === 3 ? 0 : s) + h, 2)}$. The bound is $C \\times 10^{-6}$. Find $C$ to the nearest whole number.`, Math.round(N / E * 1e6), [`Lagrange: the error is at most $\\frac{M}{${n + 1}!}h^{${n + 1}}$ with $h = ${h}$`, k === 3 ? `$M = ${c}$` : `$|f^{(${n + 1})}(x)| = ${D}$, which is largest at $x = ${s}$: $M = ${fr(...M)}$`, `$\\frac{${fr(...M)}}{${fact(n + 1)}} \\times ${h}^{${n + 1}} \\approx ${(N / E).toFixed(7)}$, so $C = ${Math.round(N / E * 1e6)}$`], { near: Math.max(1, N / E * 1e6 / 200) });
      }],
      [1700, 100, (r) => {
        const k = int(r, 0, 2), D = int(r, 2, 10), q = int(r, 1, 12), p = int(r, 1, 2 * q), x = p / q, tol = 10 ** -D; if (gcd(p, q) > 1) return null;
        if (k === 0) { let n = 0; const e = Math.ceil(Math.exp(x)); while (e * x ** (n + 1) / fact(n + 1) > tol) n++; if (Math.abs(e * x ** (n + 1) / fact(n + 1) / tol - 1) < 0.01) return null; return num(`$e^{${fr(p, q)}}$ is estimated with the Taylor polynomial of $e^x$ about 0. Using the fact that $e^{${fr(p, q)}} < ${e}$, what is the smallest degree that Lagrange's bound guarantees is accurate to within $10^{-${D}}$?`, n, [`The bound is $\\frac{${e}}{(n+1)!}\\left(${fr(p, q)}\\right)^{n+1}$`, `Degree ${n - 1}: $${(e * x ** n / fact(n)).toExponential(1).replace('e', ' \\times 10^{')}}$, not small enough`, `Degree ${n}: $${(e * x ** (n + 1) / fact(n + 1)).toExponential(1).replace('e', ' \\times 10^{')}}$, small enough`]); }
        const sin = k === 1; let m = sin ? 1 : 0, t = 1; const pow = (i) => x ** i / fact(i); while (pow(m + 2) > tol) { m += 2; t++; } if (t < 2 || Math.abs(pow(m + 2) / tol - 1) < 0.01) return null;
        return num(`$\\${sin ? 'sin' : 'cos'} ${q === 1 ? p : `\\frac{${p}}{${q}}`}$ (radians) is estimated by adding non-zero terms of its series about 0. By the alternating series bound, how many terms are needed to guarantee an error of at most $10^{-${D}}$?`, t, [`The terms are $\\frac{x^{${sin ? '2k+1' : '2k'}}}{(${sin ? '2k+1' : '2k'})!}$ with alternating signs, and the error is at most the first one left out`, `The power-${m} term is $${pow(m).toExponential(1).replace('e', ' \\times 10^{')}}$, too big to leave out`, `The power-${m + 2} term is $${pow(m + 2).toExponential(1).replace('e', ' \\times 10^{')}}$, so stop after ${t} terms`]);
      }],
    ] },
    { id: 'complex-radius', name: 'The radius you can see in the complex plane', rungs: [
      [1700, 80, (r) => {
        const a = int(r, -8, 8), k = int(r, 0, 2);
        if (k === 0) { const [p, q, h] = triple(r, 2), c = a + p * pick(r, [1, -1]); return num(`The Taylor series of $\\frac{1}{${poly([1, -2 * c, c * c + q * q])}}$ is taken about $x = ${a}$. What is its radius of convergence?`, h, [`The bottom is $${pw(off(c), 2)}+${q * q}$, which is 0 at $x = ${c ? c : ''} \\pm ${co(q)}i$`, `The radius is the distance from ${a} to the nearest zero in the complex plane`, `$\\sqrt{${p}^2+${q}^2} = ${h}$, though nothing goes wrong on the real line`]); }
        if (k === 1) { const c = nonzero(r, -9, 9), q = int(r, 1, 9), d1 = (a - c) ** 2, d2 = a * a + q * q, m = Math.min(d1, d2); if (!m || d1 === d2) return null; return num(`The Taylor series of $\\frac{1}{${off(c)}(x^2+${q * q})}$ is taken about $x = ${a}$, and has radius of convergence $R$. What is $R^2$?`, m, [`The bottom is 0 at $x = ${c}$ and at $x = \\pm ${co(q)}i$`, `Squared distances from ${a}: $${d1}$ to the real one and $${a * a}+${q * q} = ${d2}$ to the others`, `The nearest wins: $R^2 = ${m}$`]); }
        const c = int(r, -8, 8), q = int(r, 1, 9), b = int(r, 1, 9), m = (a - c) ** 2 + q * q, g = pick(r, [`\\ln(${poly([1, -2 * c, c * c + q * q])})`, `\\sqrt{${poly([1, -2 * c, c * c + q * q])}}`, `\\frac{e^{${co(b)}x}}{${poly([1, -2 * c, c * c + q * q])}}`]); return num(`The Taylor series of $${g}$ is taken about $x = ${a}$, and has radius of convergence $R$. What is $R^2$?`, m, [`The function first fails where $${poly([1, -2 * c, c * c + q * q])} = 0$: $x = ${c || ''} \\pm ${co(q)}i$`, 'The series converges out to the nearest such point in the complex plane', `$R^2 = ${par(a - c)}^2+${q}^2 = ${m}$`]);
      }],
    ] },
  ] },
];

const vec = (...c) => `(${c.join(',\\ ')})`;
const severalVariables = [
  { n: 32, title: 'Functions of several variables', skills: [
    { id: 'partials', name: 'Partial derivatives and tangent planes', rungs: [
      [1300, 60, (r) => {
        const x = nonzero(r, -3, 3), y = nonzero(r, -3, 3), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), c = nonzero(r, -5, 5), m = int(r, 1, 3), n = int(r, 1, 3), f = plus(term(a, `${pw('x', m)}${pw('y', n)}`), term(b, 'x^2'), term(c, 'y^3')), fx = a * m * x ** (m - 1) * y ** n + 2 * b * x, fy = a * n * x ** m * y ** (n - 1) + 3 * c * y * y;
        return nums(`Let $f(x, y) = ${f}$. Find $f_x$ and $f_y$ at $(${x}, ${y})$.`, [['$f_x$', fx], ['$f_y$', fy]], [`Hold $y$ still: $f_x = ${plus(term(a * m, `${m > 1 ? pw('x', m - 1) : ''}${pw('y', n)}`), term(2 * b, 'x'))}$, which is $${fx}$`, `Hold $x$ still: $f_y = ${plus(term(a * n, `${pw('x', m)}${n > 1 ? pw('y', n - 1) : ''}`), term(3 * c, 'y^2'))}$, which is $${fy}$`]);
      }],
      [1500, 80, (r) => {
        const k = int(r, 0, 1), x = nonzero(r, -4, 4), y = nonzero(r, -4, 4), a = nonzero(r, -3, 4), b = nonzero(r, -4, 4), c = nonzero(r, -3, 3);
        if (k) { const z = a * x * x + b * x * y + c * y * y, p = 2 * a * x + b * y, q = b * x + 2 * c * y, h = nonzero(r, -3, 3) / 10, l = nonzero(r, -3, 3) / 10; return num(`Use the tangent plane to $f(x, y) = ${plus(term(a, 'x^2'), term(b, 'xy'), term(c, 'y^2'))}$ at $(${x}, ${y})$ to estimate $f(${round(x + h, 1)}, ${round(y + l, 1)})$.`, z + p * h + q * l, [`$f(${x}, ${y}) = ${z}$`, `$f_x = ${plus(term(2 * a, 'x'), term(b, 'y'))} = ${p}$ and $f_y = ${plus(term(b, 'x'), term(2 * c, 'y'))} = ${q}$ there`, `$${z} + ${par(p)} \\times ${par(h)} + ${par(q)} \\times ${par(l)} = ${round(z + p * h + q * l, 3)}$`]); }
        const s = int(r, 1, 5), t = int(r, 1, 5), z = s * x * x + t * y * y; return nums(`The tangent plane to $z = ${plus(term(s, 'x^2'), term(t, 'y^2'))}$ at $(${x}, ${y}, ${z})$ is $z = Ax + By + C$. Find $A$, $B$ and $C$.`, [['A', 2 * s * x], ['B', 2 * t * y], ['C', -z]], [`$A = f_x = ${2 * s}x = ${2 * s * x}$ and $B = f_y = ${2 * t}y = ${2 * t * y}$`, `The plane passes through the point: $C = ${z} - ${par(2 * s * x)} \\times ${par(x)} - ${par(2 * t * y)} \\times ${par(y)} = ${-z}$`]);
      }],
    ] },
    { id: 'path-limits', name: 'Limits that depend on the path', rungs: [
      [1550, 70, (r) => {
        const [a, b, c, p, q] = [nonzero(r, -5, 5), nonzero(r, -5, 5), nonzero(r, -5, 5), int(r, 1, 4), int(r, 1, 4)], f = (m) => [a + b * m + c * m * m, p + q * m * m], [m1, m2] = several(r, -2, 2, 2), [x1, y1] = f(m1), [x2, y2] = f(m2); if (!clean(x1, y1) || !clean(x2, y2) || x1 * y2 === x2 * y1) return null;
        return nums(`Let $f(x, y) = \\frac{${plus(term(a, 'x^2'), term(b, 'xy'), term(c, 'y^2'))}}{${plus(term(p, 'x^2'), term(q, 'y^2'))}}$. Find the limits of $f$ as $(x, y) \\to (0, 0)$ along $y = ${poly([m1, 0]) }$ and along $y = ${poly([m2, 0])}$.`, [[`Along $y = ${poly([m1, 0])}$`, x1 / y1], [`Along $y = ${poly([m2, 0])}$`, x2 / y2]], [`On $y = mx$ every term has a factor $x^2$, which cancels: $f = \\frac{${plus(`${a}`, term(b, 'm'), term(c, 'm^2'))}}{${plus(`${p}`, term(q, 'm^2'))}}$`, `$m = ${m1}$ gives $${fr(x1, y1)}$ and $m = ${m2}$ gives $${fr(x2, y2)}$`, 'They differ, so the two-variable limit does not exist']);
      }],
      [1750, 90, (r) => {
        const n = int(r, 1, 3), a = nonzero(r, -6, 6), p = int(r, 1, 4), q = int(r, 1, 4), k = nonzero(r, -3, 3), N = a * k, D = p + q * k * k; const [X, Y] = r() < 0.5 ? ['x', 'y'] : ['y', 'x'], e = n + 1;
        return ratio(`$f(x, y) = \\frac{${co(a)}${pw(X, e)}${Y}}{${co(p)}${pw(X, 2 * e)}+${co(q)}${Y}^2}$ tends to 0 along every straight line through the origin. What limit does it have along the curve $${Y} = ${co(k)}${pw(X, e)}$?`, N, D, [`Put $${Y} = ${co(k)}${pw(X, e)}$: the top is $${co(N)}${pw(X, 2 * e)}$`, `The bottom is $(${p} + ${q} \\times ${k * k})${pw(X, 2 * e)}$`, `The limit is $${fr(N, D)}$, not 0, so $f$ has no limit at the origin, whatever the straight lines suggest`]);
      }],
    ] },
  ] },
  { n: 33, title: 'The gradient and the chain rule', skills: [
    { id: 'directional', name: 'Directional derivatives and steepest climb', rungs: [
      [1450, 70, (r) => {
        const [u, v, h] = triple(r), s = pick(r, [1, -1]), t = pick(r, [1, -1]), x = nonzero(r, -3, 3), y = nonzero(r, -3, 3), a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), gx = 2 * a * x + b * y, gy = b * x + 2 * c * y;
        if (r() < 0.35) { const [p, q, k] = triple(r, 3), A = p * s, B = q * t, lim_ = pick(r, [1, 2, 3]) * k; if ((A - b * y) % 1 || lim_ === 0) return null; const c1 = A - 0; return num(`At a point, $f_x = ${c1 * lim_ / k}$ and $f_y = ${B * lim_ / k}$. What is the greatest rate at which $f$ can increase from there, per unit of distance?`, lim_, ['The greatest rate is the length of the gradient, reached by moving along it', `$\\sqrt{${par(c1 * lim_ / k)}^2+${par(B * lim_ / k)}^2} = ${lim_}$`]); }
        return ratio(`Find the directional derivative of $f(x, y) = ${plus(term(a, 'x^2'), term(b, 'xy'), term(c, 'y^2'))}$ at $(${x}, ${y})$ in the direction of the vector $${vec(s * u, t * v)}$.`, gx * s * u + gy * t * v, h, [`$\\nabla f = ${vec(plus(term(2 * a, 'x'), term(b, 'y')), plus(term(b, 'x'), term(2 * c, 'y')))} = ${vec(gx, gy)}$ there`, `The vector has length ${h}, so divide by it`, `$\\frac{${par(gx)} \\times ${par(s * u)} + ${par(gy)} \\times ${par(t * v)}}{${h}} = ${fr(gx * s * u + gy * t * v, h)}$`]);
      }],
      [1650, 90, (r) => {
        const [A, B] = [triple(r), triple(r)], p = int(r, -8, 8), q = int(r, -8, 8), d = (T) => p * T[0] + q * T[1]; if (A[0] * B[1] === A[1] * B[0] || !p || !q) return null;
        return nums(`At a point, $f$ has directional derivative $${fr(d(A), A[2])}$ in the direction of $${vec(A[0], A[1])}$ and $${fr(d(B), B[2])}$ in the direction of $${vec(B[0], B[1])}$. Find $f_x$ and $f_y$ there.`, [['$f_x$', p], ['$f_y$', q]], [`The vectors have lengths ${A[2]} and ${B[2]}, so multiply up`, `$${A[0]}f_x+${A[1]}f_y = ${d(A)}$ and $${B[0]}f_x+${B[1]}f_y = ${d(B)}$`, `Solve: $f_x = ${p}$, $f_y = ${q}$`]);
      }],
    ] },
    { id: 'chain-several', name: 'The chain rule in several variables', rungs: [
      [1500, 80, (r) => {
        const t = int(r, 1, 2), a = nonzero(r, -3, 3), b = nonzero(r, -4, 4), c = nonzero(r, -3, 3), d = int(r, -4, 4), x = t * t + d, y = c * t + 1, fx = 2 * a * x * y, fy = a * x * x + b; if (!x || !y) return null; const v = fx * 2 * t + fy * c;
        const abs = r() < 0.5; if (abs) { const s = int(r, 1, 3), u = int(r, 1, 3), p = nonzero(r, -9, 9), q = nonzero(r, -9, 9); return nums(`$z = f(x, y)$ with $x = s^2 - ${co(b * b)}t^2$ and $y = ${co(Math.abs(c) + 1)}st$. At $s = ${s}$, $t = ${u}$ the partial derivatives are $f_x = ${p}$ and $f_y = ${q}$. Find $\\frac{\\partial z}{\\partial s}$ and $\\frac{\\partial z}{\\partial t}$ there.`, [['$z_s$', p * 2 * s + q * (Math.abs(c) + 1) * u], ['$z_t$', -p * 2 * b * b * u + q * (Math.abs(c) + 1) * s]], ['$z_s = f_xx_s + f_yy_s$ and $z_t = f_xx_t + f_yy_t$', `$x_s = ${2 * s}$, $y_s = ${(Math.abs(c) + 1) * u}$, $x_t = ${-2 * b * b * u}$, $y_t = ${(Math.abs(c) + 1) * s}$`, `$z_s = ${p * 2 * s + q * (Math.abs(c) + 1) * u}$ and $z_t = ${-p * 2 * b * b * u + q * (Math.abs(c) + 1) * s}$`]); }
        return num(`Let $z = ${plus(term(a, 'x^2y'), term(b, 'y'))}$ with $x = ${poly([1, 0, d], 't')}$ and $y = ${poly([c, 1], 't')}$. Find $\\frac{dz}{dt}$ at $t = ${t}$.`, v, [`At $t = ${t}$: $x = ${x}$, $y = ${y}$, $x' = ${2 * t}$, $y' = ${c}$`, `$z_x = ${2 * a}xy = ${fx}$ and $z_y = ${plus(term(a, 'x^2'), term(b))} = ${fy}$`, `$${fx} \\times ${2 * t} + ${par(fy)} \\times ${par(c)} = ${v}$`]);
      }],
    ] },
    { id: 'classify-critical', name: 'Classify critical points', rungs: [
      [1600, 90, (r) => {
        const x = int(r, -4, 4), y = int(r, -4, 4), a = nonzero(r, -4, 4), b = nonzero(r, -6, 6), c = nonzero(r, -4, 4), D = 4 * a * c - b * b; if (!D) return null; const p = -(2 * a * x + b * y), q = -(b * x + 2 * c * y), type = D < 0 ? 0 : a > 0 ? 1 : 2;
        return nums(`$f(x, y) = ${plus(term(a, 'x^2'), term(b, 'xy'), term(c, 'y^2'), term(p, 'x'), term(q, 'y'))}$ has one critical point. Find it, then type 1 for a minimum, 2 for a maximum or 0 for a saddle.`, [['x', x], ['y', y], ['Type', type]], [`$f_x = ${plus(term(2 * a, 'x'), term(b, 'y'), term(p))} = 0$ and $f_y = ${plus(term(b, 'x'), term(2 * c, 'y'), term(q))} = 0$ give $(${x}, ${y})$`, `$D = f_{xx}f_{yy} - f_{xy}^2 = ${2 * a} \\times ${par(2 * c)} - ${par(b)}^2 = ${D}$`, D < 0 ? '$D < 0$: a saddle, type 0' : `$D > 0$ and $f_{xx} ${a > 0 ? '> 0$: a minimum, type 1' : '< 0$: a maximum, type 2'}`]);
      }],
      [1800, 140, (r) => {
        const [p, q] = [int(r, 1, 4), int(r, 1, 4)], k = int(r, 0, 1), s = pick(r, [1, -1]), t = pick(r, [1, -1]), c = int(r, -30, 30);
        if (k) { const f = `${plus(term(s, 'x^3'), term(t, 'y^3'), term(-3 * s * p * p, 'x'), term(-3 * t * q * q, 'y'), term(c))}`, mx = [-s * p, -t * q], mn = [s * p, t * q], F = (x, y) => s * x ** 3 + t * y ** 3 - 3 * s * p * p * x - 3 * t * q * q * y + c; return nums(`$f(x, y) = ${f}$ has four critical points. Find the value of $f$ at its local maximum and at its local minimum.`, [['Maximum', F(...mx)], ['Minimum', F(...mn)]], [`$f_x = 0$ gives $x = \\pm ${p}$ and $f_y = 0$ gives $y = \\pm ${q}$`, `$D = f_{xx}f_{yy} = ${36 * s * t}xy$, so two points are saddles`, `Maximum at $(${mx.join(', ')})$, where $f_{xx} < 0$; minimum at $(${mn.join(', ')})$`, `Values: $${F(...mx)}$ and $${F(...mn)}$`]); }
        const m = int(r, 1, 5), A = pick(r, [1, 2]); // f = A x^3 + A y^3 - 3 A m x y + c: crit (0,0) saddle, (m,m) extreme value -A m^3 (min)
        const F = c - s * A * m ** 3; return nums(`$f(x, y) = ${plus(term(s * A, 'x^3'), term(s * A, 'y^3'), term(-3 * s * A * m, 'xy'), term(c))}$ has one saddle and one local extremum. Find the coordinates of the extremum and the value of $f$ there.`, [['x', m], ['y', m], ['Value', F]], [`$f_x = 0$ gives $x^2 = ${co(m)}y$ and $f_y = 0$ gives $y^2 = ${co(m)}x$: the points $(0, 0)$ and $(${m}, ${m})$`, `$D = ${36 * A * A}xy - ${9 * A * A * m * m}$ is negative at the origin, a saddle, and positive at $(${m}, ${m})$`, `$f(${m}, ${m}) = ${F}$, a ${s > 0 ? 'minimum' : 'maximum'}`]);
      }],
      [1950, 150, (r) => {
        const x = int(r, 1, 3), y = int(r, 1, 3), a = int(r, 1, 2), c = int(r, 1, 2), S = x + y + int(r, 1, 5), f = (X, Y) => a * (X - x) ** 2 + c * (Y - y) ** 2, corners = [f(0, 0), f(S, 0), f(0, S)], k = int(r, -9, 9);
        return nums(`Find the greatest and least values of $f(x, y) = ${plus(term(a, 'x^2'), term(c, 'y^2'), term(-2 * a * x, 'x'), term(-2 * c * y, 'y'), term(k))}$ on the triangle $x \\ge 0$, $y \\ge 0$, $x+y \\le ${S}$, edges included.`, [['Greatest', Math.max(...corners) - f(0, 0) + k], ['Least', -f(0, 0) + k]], [`$\\nabla f = 0$ only at $(${x}, ${y})$, which is inside the triangle`, `There $f = ${-f(0, 0) + k}$. The squared terms are positive, so this is the least value`, 'With no other critical point the greatest value is on the edge. Along each edge $f$ is an upward parabola, so it is at a corner', `Corner values: $${corners.map((z) => z - f(0, 0) + k).join(',\\ ')}$`]);
      }],
    ] },
  ] },
  { n: 34, title: 'Multiple integrals', skills: [
    { id: 'double-integrals', name: 'Double integrals and their order', rungs: [
      [1500, 80, (r) => {
        const b = int(r, 1, 4), k = int(r, 0, 1), m = int(r, 1, 3), a = nonzero(r, -5, 5), c = nonzero(r, -5, 5);
        if (k) { const n = int(r, 0, 2), p = int(r, 1, 3), N = a * m ** (p + 1) * b ** (n + p + 2), D = (p + 1) * (n + p + 2); return ratio(`Evaluate $\\int_0^{${b}} \\int_0^{${co(m)}x} ${co(a)}${n ? pw('x', n) : ''}${pw('y', p)}\\,dy\\,dx$.`, N, D, [`Inside, treat $x$ as constant: $${co(a)}${n ? pw('x', n) : ''} \\times \\frac{(${co(m)}x)^{${p + 1}}}{${p + 1}} = ${fr(a * m ** (p + 1), p + 1)}x^{${n + p + 1}}$`, `Outside: $${fr(a * m ** (p + 1), p + 1)} \\times \\frac{${b}^{${n + p + 2}}}{${n + p + 2}}$`, `$= ${fr(N, D)}$`]); }
        const d = int(r, 1, 4); return ratio(`Find the volume under $z = ${plus(term(Math.abs(a), 'x^2'), term(Math.abs(c), 'y'), term(m))}$ above the rectangle $0 \\le x \\le ${b}$, $0 \\le y \\le ${d}$.`, 2 * Math.abs(a) * b ** 3 * d + 3 * Math.abs(c) * b * d * d + 6 * m * b * d, 6, [`Integrate in $y$ first: $${plus(term(Math.abs(a) * d, 'x^2'), fr(Math.abs(c) * d * d, 2), `${m * d}`)}$`, `Then in $x$ from 0 to ${b}: $${fr(Math.abs(a) * d * b ** 3, 3)} + ${fr(Math.abs(c) * d * d * b, 2)} + ${m * d * b}$`, `$= ${fr(2 * Math.abs(a) * b ** 3 * d + 3 * Math.abs(c) * b * d * d + 6 * m * b * d, 6)}$`]);
      }],
      [1750, 110, (r) => {
        const b = int(r, 1, 4), m = int(r, 1, 5), c = int(r, 1, 20), n = int(r, 1, 3), g = n + 1, k = int(r, 0, 1);
        const yp = k ? pw('y', n) : '', P1 = k ? n + 2 : 2; if (b ** P1 > 99) return null; const N = c * m ** (k ? g : 1), D = (k ? g : 1) * P1;
        return ratio(`$\\int_0^{${m * b}} \\int_{${m === 1 ? 'y' : `y/${m}`}}^{${b}} ${co(c)}${yp}\\,e^{x^{${P1}}}\\,dx\\,dy = K(e^{${b ** P1}} - 1)$. Find $K$.`, N, D, [`$e^{x^{${P1}}}$ has no elementary antiderivative, so swap the order`, `The region is $0 \\le x \\le ${b}$, $0 \\le y \\le ${co(m)}x$`, `The inside becomes $${fr(N, k ? g : 1)}${pw('x', P1 - 1)}e^{x^{${P1}}}$, which integrates to $${fr(N, D)}e^{x^{${P1}}}$`, `$K = ${fr(N, D)}$`].map((s) => s.replace(/\$1x/, '$x').replace(/\$1e/, '$e')));
      }],
    ] },
    { id: 'polar-and-jacobian', name: 'Polar, spherical and other coordinates', rungs: [
      [1600, 80, (r) => {
        const a = int(r, 0, 3), b = a + int(r, 1, 3), n = int(r, -1, 4), c = int(r, 1, 12), w = pick(r, [[2, 'the whole ring'], [1, 'the half with $y \\ge 0$'], [0.5, 'the quarter with $x, y \\ge 0$']]); if (n === 0 && r() < 0.8) return null; const N = c * (b ** (n + 2) - a ** (n + 2)) * w[0] * 2, D = 2 * (n + 2), R2 = '(x^2+y^2)', f = n === -1 ? `\\frac{${c}}{\\sqrt{x^2+y^2}}` : n % 2 ? `${co(c)}${n === 1 ? `\\sqrt{x^2+y^2}` : `${R2}^{3/2}`}` : n === 0 ? `${c}` : `${co(c)}${n === 2 ? R2 : `${R2}^2`}`;
        return ratio(`$\\iint_R ${f}\\,dA = K\\pi$, where $R$ is ${a ? `${w[1].replace('ring', 'ring')} between the circles $x^2+y^2 = ${a * a}$ and $x^2+y^2 = ${b * b}$` : `${w[1].replace('ring', 'disc')} of $x^2+y^2 \\le ${b * b}$`}. Find $K$.`.replace('ring between', a && w[0] === 2 ? 'ring between' : 'ring between').replace(/the (half|quarter) with (\$[^$]*\$) between/, 'the $1 with $2 of the ring between').replace(/the (half|quarter) with (\$[^$]*\$) of \$/, 'the $1 with $2 of the disc $'), N, D, ['In polar coordinates $dA = \\rho\\,d\\rho\\,d\\theta$, with an extra factor $\\rho$', `The integrand is $${n ? `${co(c)}\\rho${n === 1 ? '' : `^{${n}}`}` : c}$, so integrate $${co(c)}${pw('\\rho', n + 1).replace('\\rho^{0}', '')}$ from ${a} to ${b}`.replace('$$', `$${c}$`), `Times the angle range $${fr(w[0] * 2, 2)}\\pi$: $K = ${fr(N, D)}$`.replace('1\\pi', '\\pi')]);
      }],
      [1750, 100, (r) => {
        const k = int(r, 0, 2);
        if (k === 0) { const R = int(r, 1, 4), n = int(r, 0, 3), c = int(r, 1, 12), half = r() < 0.4, inner = r() < 0.3 ? int(r, 0, R - 1) : 0, N = c * 4 * (R ** (n + 3) - inner ** (n + 3)), D = (n + 3) * (half ? 2 : 1); if (!n) return null; return ratio(`A ${half ? 'solid half-ball' : inner ? 'thick shell' : 'solid ball'} ${half ? `of radius ${R} m` : inner ? `with inner radius ${inner} m and outer radius ${R} m` : `of radius ${R} m`} has density $${co(c)}${n ? pw('\\rho', n) : ''}$ kg/m³ at distance $\\rho$ from its centre${half ? ' (the centre of its flat face)' : ''}. Its mass is $K\\pi$ kg. Find $K$.`.replace(/density \$\$/, 'density $1$'), half && inner ? c * 4 * R ** (n + 3) : N, D, ['A thin shell at distance $\\rho$ has area $' + (half ? 2 : 4) + '\\pi\\rho^2$ and thickness $d\\rho$', `$K = ${(half ? 2 : 4) * c}\\int_{${half ? 0 : inner}}^{${R}} \\rho^{${n + 2}}\\,d\\rho$`, `$K = ${half && inner ? fr(c * 4 * R ** (n + 3), D) : fr(N, D)}$`]); }
        if (k === 1) { const [a, b, c, d] = Array.from({ length: 4 }, () => nonzero(r, -5, 5)), det = a * d - b * c, p = int(r, 1, 6), q = int(r, 1, 6), u = int(r, -5, 5), v = int(r, -5, 5); if (Math.abs(det) < 2) return null; return ratio(`A region is bounded by the lines $${plus(term(a, 'x'), term(b, 'y'))} = ${u}$, $${plus(term(a, 'x'), term(b, 'y'))} = ${u + p}$, $${plus(term(c, 'x'), term(d, 'y'))} = ${v}$ and $${plus(term(c, 'x'), term(d, 'y'))} = ${v + q}$. What is its area?`, p * q, Math.abs(det), [`Let $u$ and $v$ be the two left sides. In the $uv$-plane the region is a ${p} by ${q} rectangle`, `The map $(x, y) \\to (u, v)$ scales area by $|${par(a)} \\times ${par(d)} - ${par(b)} \\times ${par(c)}| = ${Math.abs(det)}$`, `Going back divides: $\\frac{${p * q}}{${Math.abs(det)}} = ${fr(p * q, Math.abs(det))}$`]); }
        const c = int(r, 1, 20), h = int(r, 0, 1), R = int(r, 1, 5), a = int(r, 1, 4); if (h) return ratio(`A solid lies above $z = 0$ and below $z = ${a * R * R} - ${co(a)}(x^2+y^2)$ (in metres). Its density is ${c} kg/m³, so its mass is $K\\pi$ kg. Find $K$.`, c * a * R ** 4, 2, ['Cylindrical coordinates: $dV = \\rho\\,dz\\,d\\rho\\,d\\theta$', `$2\\pi \\times ${c}\\int_0^{${R}} (${a * R * R}-${co(a)}\\rho^2)\\rho\\,d\\rho$`, `$K = ${2 * c}\\left(${fr(a * R ** 4, 2)} - ${fr(a * R ** 4, 4)}\\right) = ${fr(c * a * R ** 4, 2)}$`]);
        const s = int(r, 1, 20); return ratio(`$\\iint ${co(c)}e^{-${co(s)}(x^2+y^2)}\\,dA$ over the whole plane equals $K\\pi$. Find $K$.`, c, s, ['Polar coordinates: $dA = \\rho\\,d\\rho\\,d\\theta$, and the extra $\\rho$ makes it easy', `$2\\pi \\times ${c}\\int_0^\\infty \\rho e^{-${co(s)}\\rho^2}\\,d\\rho = 2\\pi \\times \\frac{${c}}{${2 * s}}$`, `$K = ${fr(c, s)}$`]);
      }],
      [2050, 160, (r) => {
        const [a, b, c] = [int(r, 0, 3), int(r, 0, 3), int(r, 0, 2)], L = int(r, 1, 2), m = int(r, 1, 24), n = a + b + c + 3, N = m * fact(a) * fact(b) * fact(c) * L ** n; if (a + b + c < 1) return null; const f = [['x', a], ['y', b], ['z', c]].filter((t) => t[1]).map((t) => pw(...t)).join('');
        return ratio(`Evaluate $\\iiint_T ${co(m)}${f}\\,dV$ over the solid $T$ with $x, y, z \\ge 0$ and $x+y+z \\le ${L}$.`, N, fact(n), [`Do $z$ from 0 to $${L}-x-y$, then $y$ from 0 to $${L}-x$, then $x$ from 0 to ${L}`, `At each stage use $\\int_0^s t^p(s-t)^q\\,dt = \\frac{p!\\,q!}{(p+q+1)!}s^{p+q+1}$`, `The factorials telescope to $\\frac{${a}!\\,${b}!\\,${c}!}{${n}!}${L > 1 ? ` \\times ${L}^{${n}}` : ''}$`, `${m > 1 ? `Times ${m}: ` : ''}$${fr(N, fact(n))}$`]);
      }],
    ] },
  ] },
  { n: 35, title: 'Vector calculus', skills: [
    { id: 'line-integrals', name: 'Line integrals and potentials', rungs: [
      [1550, 90, (r) => {
        const [x0, y0, x1, y1] = [int(r, -2, 2), int(r, -2, 2), int(r, -2, 4), int(r, -2, 4)], [a, b, c, d] = [nonzero(r, -4, 4), nonzero(r, -4, 4), nonzero(r, -4, 4), int(r, -5, 5)], u = x1 - x0, v = y1 - y0; if (!u || !v || b === c) return null; // F=(ax+by, cx+dy)
        const N = u * (a * (x0 + x1) + b * (y0 + y1)) + v * (c * (x0 + x1) + d * (y0 + y1));
        return num(`Find the work done by $\\mathbf F = ${vec(plus(term(a, 'x'), term(b, 'y')), plus(term(c, 'x'), term(d, 'y')))}$ along the straight line from $(${x0}, ${y0})$ to $(${x1}, ${y1})$.`, N / 2, [`Path: $x = ${poly([u, x0], 't')}$, $y = ${poly([v, y0], 't')}$ for $0 \\le t \\le 1$, moving by $${vec(u, v)}$`, `$\\mathbf F \\cdot \\mathbf r'(t)$ is linear in $t$, so its integral is its value at the midpoint $(${(x0 + x1) / 2}, ${(y0 + y1) / 2})$`, `There $\\mathbf F = ${vec((a * (x0 + x1) + b * (y0 + y1)) / 2, (c * (x0 + x1) + d * (y0 + y1)) / 2)}$, and the dot product is $${N / 2}$`]);
      }],
      [1700, 100, (r) => {
        const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), [x0, y0, x1, y1] = [int(r, -2, 2), int(r, -2, 2), int(r, -3, 3), int(r, -3, 3)], f = (x, y) => a * x * x * y + b * y * y + c * x; if (x0 === x1 && y0 === y1) return null;
        const A = 2 * a; return nums(`$\\mathbf F = ${vec(plus('Axy', term(c)), plus(term(a, 'x^2'), term(2 * b, 'y')))}$ is the gradient of a function on the whole plane for just one value of $A$. Find it, and with that $A$ find the work $\\mathbf F$ does along any curve from $(${x0}, ${y0})$ to $(${x1}, ${y1})$.`, [['A', A], ['Work', f(x1, y1) - f(x0, y0)]], [`We need $\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$: $Ax = ${A}x$, so $A = ${A}$`, `$f = ${plus(term(a, 'x^2y'), term(b, 'y^2'), term(c, 'x'))}$ has $\\nabla f = \\mathbf F$, so only the endpoints matter`, `$f(${x1}, ${y1}) - f(${x0}, ${y0}) = ${f(x1, y1)} - ${par(f(x0, y0))} = ${f(x1, y1) - f(x0, y0)}$`]);
      }],
    ] },
    { id: 'big-theorems', name: "Green, Stokes and the divergence theorem", rungs: [
      [1650, 80, (r) => {
        const k = int(r, 0, 2), a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), cw = r() < 0.35, s = cw ? -1 : 1, way = cw ? 'clockwise' : 'anticlockwise', p = int(r, 1, 6), q = int(r, 1, 6), c = int(r, 1, 6), junk = pick(r, ['x^3', 'e^x', '\\sin x', 'x\\cos x']), junk2 = pick(r, ['y^2', '\\sqrt{y^4+1}', 'e^{y^2}', '\\cos y']); if (a === b) return null;
        const F = `(${plus(junk, term(b, 'y'))})\\,dx + (${plus(term(a, 'x'), junk2)})\\,dy`, why = `Green: the integral is $\\iint (Q_x - P_y)\\,dA$, and here $Q_x - P_y = ${a} - ${par(b)} = ${a - b}$`;
        if (k === 0) return num(`Find $\\oint ${F}$ once ${way} round the rectangle with corners $(0, 0)$, $(${p}, 0)$, $(${p}, ${q})$ and $(0, ${q})$.`, s * (a - b) * p * q, [why, `The area is ${p * q}`, `${cw ? 'Clockwise reverses the sign' : 'Anticlockwise is the positive direction'}: $${s * (a - b) * p * q}$`]);
        if (k === 1) return num(`$\\oint ${F}$, taken once ${way} round the ellipse $\\frac{x^2}{${p * p}}+\\frac{y^2}{${q * q}} = 1$, equals $K\\pi$. Find $K$.`.replace('\\frac{x^2}{1}', 'x^2').replace('\\frac{y^2}{1}', 'y^2'), s * (a - b) * p * q, [why, `The ellipse has area $\\pi \\times ${p} \\times ${q} = ${p * q}\\pi$`, `${cw ? 'Clockwise reverses the sign' : 'Anticlockwise is the positive direction'}: $K = ${s * (a - b) * p * q}$`]);
        const d = c * a; return ratio(`Find $\\oint (${plus(junk, term(b, 'y'))})\\,dx + (${plus(term(d, 'xy'), junk2)})\\,dy$ once ${way} round the triangle with corners $(0, 0)$, $(${p}, 0)$ and $(0, ${q})$.`, s * (d * p * q * q - 3 * b * p * q), 6, [`Green: $Q_x - P_y = ${plus(term(d, 'y'), term(-b))}$`, `Over the triangle, area is $${fr(p * q, 2)}$ and the average of $y$ is $${fr(q, 3)}$`, `$${fr(p * q, 2)}\\left(${d} \\times ${fr(q, 3)} ${sg(-b)}\\right) = ${fr(d * p * q * q - 3 * b * p * q, 6)}$${cw ? ', and clockwise reverses the sign' : ''}`]);
      }],
      [1800, 110, (r) => {
        const k = int(r, 0, 2), [a, b, c] = [nonzero(r, -5, 5), nonzero(r, -5, 5), nonzero(r, -5, 5)], R = int(r, 1, 5), [p, q, h] = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)];
        if (k === 0) { const s = a + b + c, e = pick(r, ['e^{yz}', 'y^3', '\\cos z', 'yz']), f = pick(r, ['x^2z', '\\sin x', 'e^{xz}']); if (!s) return null; const ball = r() < 0.6; return ball ? ratio(`The outward flux of $\\mathbf F = ${vec(plus(term(a, 'x'), e), plus(term(b, 'y'), f), plus(term(c, 'z'), 'xy'))}$ through the sphere $x^2+y^2+z^2 = ${R * R}$ is $K\\pi$. Find $K$.`, 4 * s * R ** 3, 3, [`Divergence: $${a} ${sg(b)} ${sg(c)} = ${s}$. The untidy terms don't involve their own variable, so they add nothing`, `The ball has volume $\\frac43\\pi \\times ${R ** 3}$`, `$K = ${s} \\times ${fr(4 * R ** 3, 3)} = ${fr(4 * s * R ** 3, 3)}$`])
          : ratio(`Find the outward flux of $\\mathbf F = ${vec(plus(term(a, 'x^2'), e), plus(term(b, 'y'), f), plus(term(c, 'z'), 'xy'))}$ through the whole surface of the box $0 \\le x \\le ${p}$, $0 \\le y \\le ${q}$, $0 \\le z \\le ${h}$.`, (a * p + b + c) * p * q * h, 1, [`Divergence: $${2 * a}x ${sg(b + c)}$`.replace('+0', ''), `Over the box the average of $x$ is $${fr(p, 2)}$, so the average divergence is $${a * p + b + c}$`, `Times the volume ${p * q * h}: $${(a * p + b + c) * p * q * h}$`]); }
        if (k === 1) { const cz = b - a; if (!cz) return null; const H = int(r, 1, 9); return num(`$\\mathbf F = ${vec(plus(term(a, 'y'), 'xz-' + co(H) + 'x'), plus(term(b, 'x'), 'z^2'), term(c, 'xyz'))}$. A smooth dome sits on the circle $x^2+y^2 = ${R * R}$ in the plane $z = ${H}$. The flux of $\\operatorname{curl}\\mathbf F$ upwards through the dome is $K\\pi$. Find $K$.`, cz * R * R, ['Stokes: any surface with the same rim has the same flux, so use the flat disc', `On it only the $z$-component of the curl matters: $Q_x - P_y = ${b} - ${par(a)} = ${cz}$`, `Times the disc's area $${R * R}\\pi$: $K = ${cz * R * R}$`]); }
        const n = nonzero(r, -4, 4), m = nonzero(r, -6, 6), S = int(r, 1, 6), cx = nonzero(r, -8, 8); if (Math.abs(cx) === S) return null; const inside = Math.abs(cx) < S, w = inside ? n : 0, times = ['once', 'twice', '3 times', '4 times'][Math.abs(n) - 1], way = n > 0 ? 'anticlockwise' : 'clockwise';
        return num(`$\\mathbf F = \\frac{${m}}{x^2+y^2}(-y,\\ x)$ has zero curl everywhere except at the origin, where it has no value. The work done by $\\mathbf F$ going ${times} ${way} round the circle of radius ${S} centred at $(${cx}, 0)$ is $K\\pi$. Find $K$.`, 2 * m * w, [`The origin is ${Math.abs(cx)} from the centre and the radius is ${S}, so it is ${inside ? 'inside' : 'outside'} the circle`, ...(inside ? ["The hole is inside, so Green's theorem can't be used on the whole disc", `The path can shrink to a small circle round the hole without changing the work, which is $2\\pi \\times ${par(m)}$ per anticlockwise turn`, `Going ${times} ${way}: $K = ${2 * m * n}$`] : ["The field has zero curl on the whole disc, so Green's theorem gives 0", '$K = 0$'])]);
      }],
      [2100, 170, (r) => {
        const [a, b, c] = [nonzero(r, -5, 5), nonzero(r, -5, 5), nonzero(r, -5, 5)], d = nonzero(r, -6, 6), R = int(r, 1, 5), s = a + b + c, e = pick(r, ['e^{yz}', 'y^3z', '\\cos z']), f = pick(r, ['x^2z', '\\sin xz', 'e^{xz}']);
        if (r() < 0.5) return ratio(`$\\mathbf F = ${vec(plus(term(a, 'x'), e), plus(term(b, 'y'), f), plus(term(c, 'z'), term(d)))}$. Its flux outwards through the curved surface $x^2+y^2+z^2 = ${R * R}$, $z \\ge 0$ (without the flat base) is $K\\pi$. Find $K$.`, 2 * s * R ** 3 + 3 * d * R * R, 3, [`Close the surface with the flat disc $z = 0$. The divergence is $${s}$, so the total outward flux is $${s} \\times \\frac23\\pi \\times ${R ** 3}$`, `On the disc the outward direction is down, and $F_z = ${d}$, so its flux is $${-d * R * R}\\pi$`, `Subtract the disc: $K = ${fr(2 * s * R ** 3, 3)} ${sg(d * R * R)} = ${fr(2 * s * R ** 3 + 3 * d * R * R, 3)}$`]);
        const H = int(r, 1, 6); return num(`$\\mathbf F = ${vec(plus(term(a, 'x'), e), plus(term(b, 'y'), f), plus(term(c, 'z'), term(d)))}$. Its flux outwards through the curved side of the cylinder $x^2+y^2 = ${R * R}$, $0 \\le z \\le ${H}$ (without the two ends) is $K\\pi$. Find $K$.`, (a + b) * R * R * H, [`Close the cylinder with its two ends. The divergence is $${s}$, so the total outward flux is $${s} \\times ${R * R * H}\\pi$`, `Top: $F_z = ${c * H + d}$, flux $${(c * H + d) * R * R}\\pi$. Bottom: $F_z = ${d}$ and outward is down, flux $${-d * R * R}\\pi$`, `Subtract both: $K = ${s * R * R * H} - ${par(c * H * R * R)} = ${(a + b) * R * R * H}$`]);
      }],
    ] },
  ] },
];

const equations = [
  { n: 36, title: 'What a differential equation is', skills: [
    { id: 'fit-solution', name: 'Make a formula satisfy the equation', rungs: [
      [1400, 60, (r) => {
        const k = int(r, 0, 2);
        if (k === 0) { const [a, b] = inOrder(several(r, -7, 7, 2)); const g = int(r, 1, 4); if (!a || !b) return null; return nums(`For which two values of $k$ is $y = e^{kx}$ a solution of $${plus(term(g, "y''"), term(-g * (a + b), "y'"), term(g * a * b, 'y'))} = 0$?`, [['Smaller k', a], ['Larger k', b]], [`Substitute: $(${poly([g, -g * (a + b), g * a * b], 'k')})e^{kx} = 0$`, `$e^{kx}$ is never 0, so $${off(a, 'k')}${off(b, 'k')} = 0$`, `$k = ${a}$ or $k = ${b}$`]); }
        if (k === 1) { const [a, b] = inOrder(several(r, -6, 6, 2)), g = int(r, 1, 3), p = g * (1 - a - b), q = g * a * b; return nums(`For which two values of $n$ is $y = x^n$ a solution of $${plus(term(g, "x^2y''"), term(p, "xy'"), term(q, 'y'))} = 0$ for $x > 0$?`, [['Smaller n', a], ['Larger n', b]], [`Every term becomes a multiple of $x^n$: $${plus(term(g, 'n(n-1)'), term(p, 'n'), term(q))} = 0$`, `${g > 1 ? `Divide by ${g}: ` : ''}$${poly([1, -a - b, a * b], 'n')} = 0$`, `$n = ${a}$ or $n = ${b}$`]); }
        const a = nonzero(r, -5, 5), c = int(r, -9, 9), A = nonzero(r, -4, 5); if (!clean(c - A, a)) return null; return nums(`$y = Ax + B$ is a solution of $${plus("y'", term(a, 'y'))} = ${poly([a * A, c])}$. Find $A$ and $B$.`, [['A', A], ['B', (c - A) / a]], [`Substitute: $A ${sg(a)}(Ax+B) = ${poly([a * A, c])}$`.replace(/([+-])1\(/, '$1('), `Match $x$: $${co(a)}A = ${a * A}$, so $A = ${A}$`, `Match constants: $A ${sg(a).replace(/1$/, '')}B = ${c}$, so $B = ${(c - A) / a}$`]);
      }],
      [1550, 80, (r) => {
        const m = int(r, 1, 9), n = int(r, 1, 5), x0 = int(r, 0, 7), C = nonzero(r, -6, 6), A = nonzero(r, -5, 5);
        const k = int(r, 0, 1); if (k) return ratio(`Solve $y' = ${co(m)}${n > 1 ? pw('t', n - 1) : ''}y^2$ with $y(0) = \\frac{1}{${x0 + 2}}$, and let $T$ be the first positive time at which the solution becomes infinite. Find $T^{${n}}$.`.replace('T^{1}', 'T'), n * (x0 + 2), m, [`Separate: $-\\frac1y = ${fr(m, n)}${pw('t', n)} + C$, and $y(0)$ gives $C = -${x0 + 2}$`, `$y = \\frac{1}{${x0 + 2} - ${fr(m, n)}${pw('t', n)}}$`.replace('- 1t', '- t'), `It blows up when the bottom is 0: $${pw('T', n)} = ${fr(n * (x0 + 2), m)}$. A smooth equation can still have a solution that ends`]);
        const s = int(r, 1, 3); const val = A + C; return nums(`$y = Ae^{${s}x} + Be^{-${co(s)}x}$ solves $y'' = ${s * s > 1 ? s * s : ''}y$ for any constants. Find the $A$ and $B$ for which $y(0) = ${val}$ and $y'(0) = ${s * (A - C)}$.`.replace('e^{1x}', 'e^{x}'), [['A', A], ['B', C]], [`$y(0) = A + B = ${val}$`, `$y'(0) = ${co(s)}(A - B) = ${s * (A - C)}$, so $A - B = ${A - C}$`, `$A = ${A}$ and $B = ${C}$`]);
      }],
    ] },
    { id: 'slope-fields', name: 'Slope fields', rungs: [
      [1450, 60, (r) => {
        const any = () => { const [a, b] = [nonzero(r, -3, 3), nonzero(r, -3, 3)], c = int(r, -3, 3), [p, q] = inOrder(several(r, -3, 3, 2)), s = pick(r, [1, -1, 2, -2]); return pick(r, [
          [plus(term(a, 'x'), term(b, 'y')), (x, y) => a * x + b * y], [plus(term(a, 'x'), term(b, 'y'), term(c)), (x, y) => a * x + b * y + c], [poly([a, c]), (x) => a * x + c], [poly([a, c], 'y'), (x, y) => a * y + c],
          [`${co(a)}${off(c)}y`, (x, y) => a * (x - c) * y], [`${co(a)}x${off(c, 'y')}`, (x, y) => a * x * (y - c)], [`${co(s)}${off(p, 'y')}${off(q, 'y')}`, (x, y) => s * (y - p) * (y - q)], [`${co(s)}${off(p)}${off(q)}`, (x) => s * (x - p) * (x - q)],
          [plus(term(s, 'x^2'), term(b, 'y')), (x, y) => s * x * x + b * y], [plus(term(s, 'y^2'), term(b, 'x')), (x, y) => s * y * y + b * x]]); };
        const all = [any(), any(), any(), any()], pts = [[1, 2], [-1, 1], [2, -1], [-2, -2], [1, 0], [0, 1.5]], gap = (a, b) => pts.filter(([x, y]) => Math.abs(Math.atan(a(x, y)) - Math.atan(b(x, y))) > 0.6).length; if (all.slice(1).some((z) => gap(z[1], all[0][1]) < 3)) return null; const f = all[0][1], four = choices(r, `$y' = ${all[0][0]}$`, all.slice(1).map((z) => `$y' = ${z[0]}$`)); if (!four) return null; const curves = []; const h = r() < 0.5 ? 0.5 : 0.75, z = 0.17 + 0.05 * int(r, 0, 1); for (let x = -3; x <= 3; x += h) for (let y = -3; y <= 3; y += h) { const m = f(x, y), d = z / Math.hypot(1, m); curves.push([[round(x - d, 3), round(y - d * m, 3)], [round(x + d, 3), round(y + d * m, 3)]]); }
        const flat = 'Find where the dashes are flat, then check the sign on each side';
        return { kind: 'pick', ask: 'Which differential equation has this slope field?', show: { plot: { x: [-3.4, 3.4], y: [-3.4, 3.4], curves } }, ...four, steps: [flat, 'If the slope only changes across the page it depends on $x$ alone; if only up the page, on $y$ alone', `$y' = ${all[0][0]}$ matches everywhere`] };
      }],
      [1500, 60, (r) => {
        const b = nonzero(r, -5, 5), m = nonzero(r, -5, 5), k = int(r, -6, 6), f = plus(term(-b * m, 'x'), term(b, 'y'), term(m - b * k));
        return nums(`One solution of $y' = ${f}$ is a straight line $y = mx + k$. Find $m$ and $k$.`, [['m', m], ['k', k]], ['On a straight line the slope is the same everywhere: $m$', `So $${plus(term(-b * m, 'x'), term(b, '(mx+k)'), term(m - b * k))} = m$ for every $x$`, `Match $x$: $${-b * m} ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}m = 0$, so $m = ${m}$`, `Match constants: $${plus(term(b, 'k'), term(m - b * k))} = ${m}$, so $k = ${k}$`]);
      }],
    ] },
  ] },
  { n: 37, title: 'First-order equations', skills: [
    { id: 'separable-linear', name: 'Separable and linear equations', rungs: [
      [1450, 80, (r) => {
        const k = int(r, 0, 1), y0 = int(r, 1, 6), x = int(r, 1, 4), a = int(r, 1, 5);
        if (k) { const Y = int(r, y0 + 1, 15), d = Y * Y - y0 * y0; return ratio(`$y' = \\frac{${co(a)}x}{y}$ with $y(0) = ${y0}$ and $y > 0$. Find the value of $x^2$ at which $y = ${Y}$.`, d, a, [`Separate: $y\\,dy = ${co(a)}x\\,dx$`, `$y^2 = ${co(a)}x^2+${y0 * y0}$`, `$${Y * Y} = ${co(a)}x^2+${y0 * y0}$, so $x^2 = ${fr(d, a)}$`]); }
        const p = int(r, 1, 3), c = int(r, 1, 6), n = nonzero(r, -9, 9), B = r() < 0.6 ? n : 0; // y' = a x^{p}(y - B)
        return ratio(`$y' = ${co(c)}${pw('x', p)}${B ? `(${bare(B, 'y')})` : 'y'}$ with $y(0) = ${B + y0}$. Then $y(${x}) = ${B ? `${B}+` : ''}${co(y0)}e^k$. Find $k$.`, c * x ** (p + 1), p + 1, [`Separate: $\\frac{dy}{${bare(B, 'y')}} = ${co(c)}${pw('x', p)}\\,dx$`, `$\\ln|${bare(B, 'y')}| = ${fr(c, p + 1)}x^{${p + 1}} + C$, so $${bare(B, 'y')} = ${co(y0)}e^{${c === p + 1 ? '' : fr(c, p + 1)}x^{${p + 1}}}$`, `At $x = ${x}$: $k = ${fr(c * x ** (p + 1), p + 1)}$`]);
      }],
      [1650, 110, (r) => {
        const k = int(r, 0, 1), n = int(r, 1, 5), m = int(r, 0, 4), x = int(r, 2, 3), y1 = int(r, -6, 6);
        if (k) { const c = (n + m + 1) * nonzero(r, -4, 4), A = c / (n + m + 1), C = y1 - A; return ratio(`$xy' + ${co(n)}y = ${co(c)}${m ? pw('x', m + 1) : 'x'}$ for $x > 0$, with $y(1) = ${y1}$. Find $y(${x})$.`, A * x ** (m + 1 + n) * 1 + C, x ** n, [`Divide by $x$: $y' + \\frac{${n}}{x}y = ${co(c)}${m ? pw('x', m) : ''}$. The integrating factor is $${pw('x', n)}$`.replace(/= -\$/, '= -1$').replace(/= \$/, '= 1$'), `$(${pw('x', n)}y)' = ${co(c)}x^{${n + m}}$, so $${pw('x', n)}y = ${co(A)}x^{${n + m + 1}} + C$`, `$y(1) = ${y1}$ gives $C = ${C}$`, `$y(${x}) = \\frac{${A * x ** (n + m + 1)} ${sg(C)}}{${x ** n}} = ${fr(A * x ** (m + 1 + n) + C, x ** n)}$`]); }
        const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), q = nonzero(r, -3, 3), A = nonzero(r, -5, 5), C = nonzero(r, -6, 6); if (a + q === 0) return null; return nums(`Solve $y' ${sg(a).replace(/1$/, Math.abs(a) === 1 ? '' : '1')}y = ${co(A * (a + q))}e^{${co(q)}x}$ with $y(0) = ${A + C}$. The solution is $y = Ae^{${co(q)}x} + Be^{${co(-a)}x}$. Find $A$ and $B$.`, [['A', A], ['B', C]], [`Integrating factor $e^{${co(a)}x}$: $(e^{${co(a)}x}y)' = ${co(A * (a + q))}e^{${co(a + q)}x}$`, `So $y = ${co(A)}e^{${co(q)}x} + Be^{${co(-a)}x}$`, `$y(0) = ${A} + B = ${A + C}$, so $B = ${C}$`]);
      }],
    ] },
    { id: 'rate-models', name: 'Mixing, cooling and logistic growth', rungs: [
      [1500, 70, (r) => {
        const k = int(r, 0, 1); if (k) { const E = int(r, 10, 25), [n, d] = pick(r, [[1, 2], [2, 3], [3, 4], [1, 3], [3, 5], [4, 5], [1, 4], [2, 5]]), q = d ** 2 * pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), t = int(r, 2, 15), j = int(r, 2, 4), T0 = E + q; if (q > 160 || q < 15) return null; const v = E + q * (n / d) ** j; if (!Number.isInteger(q * n / d) || !clean(q * n ** j, d ** j)) return null; return num(`By Newton's law of cooling, a metal part at ${T0} °C in a ${E} °C room cools to ${E + q * n / d} °C after ${t} minutes. What is its temperature ${t * j} minutes after the start, in °C?`, v, [`The gap to the room temperature decays exponentially: it starts at ${q} and after ${t} minutes is ${q * n / d}`, `So every ${t} minutes multiplies the gap by $${fr(n, d)}$`, `After ${j} such steps the gap is $${q} \\times \\left(${fr(n, d)}\\right)^{${j}} = ${round(q * (n / d) ** j, 4)}$, so the temperature is $${round(v, 4)}$`], { unit: '°C' }); }
        const V = 50 * int(r, 1, 20), f = pick(r, [1, 2, 4, 5, 10]), c = int(r, 1, 30), s0 = int(r, 0, 20) * 10, S = V * c; if (s0 === S) return null; const [n, d] = pick(r, [[1, 2], [1, 4], [1, 5], [1, 10], [3, 4]]), S1 = S + (s0 - S) * n / d; const tau = V / f; return ratio(`A tank holds ${V} litres of ${s0 ? `water with ${s0} g of salt in it` : 'fresh water'}. Brine with ${c} g of salt per litre flows in at ${f} L/min, and the well-stirred mixture flows out at the same rate. The salt first reaches ${round(S1, 3)} g at time $${tau}\\ln K$ minutes. Find $K$.`, d, n, [`$S' = ${c * f} - \\frac{${f}}{${V}}S$, with equilibrium $${S}$`, `$S = ${S} ${sg(s0 - S)}e^{-t/${tau}}$`, `At ${round(S1, 3)} g the gap from ${S} has shrunk to $${fr(n, d)}$ of its start, so $e^{t/${tau}} = ${fr(d, n)}$`, `$K = ${fr(d, n)}$`]);
      }],
      [1650, 90, (r) => {
        const k = int(r, 0, 1); if (k) { const M = 100 * int(r, 1, 30), a = int(r, 2, 12), s = pick(r, [2, 3, 4, 5]), p0 = M / (1 + a), b = a / s, p1 = M / (1 + b); if (!Number.isInteger(p0) || !Number.isInteger(p1)) return null; const t = int(r, 2, 11), j = int(r, 2, 3), p2 = M / (1 + a / s ** j); return num(`A population follows logistic growth with carrying capacity ${M}. It starts at ${p0} and after ${t} years is ${p1}. What is it after ${t * j} years, to the nearest whole number?`, Math.round(p2), [`Logistic growth: $\\frac{${M}-P}{P}$ decays exponentially`, `It starts at $${fr(M - p0, p0)}$ and after ${t} years is $${fr(M - p1, p1)}$, so ${t} years divide it by ${s}`, `After ${t * j} years it is $${fr(a, s ** j)}$, so $P = \\frac{${M}}{1+${fr(a, s ** j)}} \\approx ${Math.round(p2)}$`], { near: 1 }); }
        const [a, b, c] = inOrder(several(r, -5, 6, 3)), s = pick(r, [1, -1]), y0 = pick(r, [a, b]) + 0.5, f = (y) => s * (y - a) * (y - b) * (y - c); const up = f(y0) > 0, up_ = [a, b, c].filter((z) => z > y0)[0], dn = [a, b, c].filter((z) => z < y0).pop(); return nums(`$y' = ${s < 0 ? '-' : ''}${[a, b, c].map((z) => off(z, 'y')).join('')}$ with $y(0) = ${y0}$. Find the limit of $y$ as $t \\to \\infty$, and as $t \\to -\\infty$.`, [['Forwards', up ? up_ : dn], ['Backwards', up ? dn : up_]], [`The constant solutions are $${a}$, $${b}$ and $${c}$, and no other solution can cross them`, `At $y = ${y0}$, $y'$ is ${up ? 'positive' : 'negative'}, and it keeps that sign between $${dn}$ and $${up_}$`, `So $y$ ${up ? 'rises' : 'falls'} towards $${up ? up_ : dn}$, and came from $${up ? dn : up_}$`]);
      }],
      [1950, 130, (r) => {
        const a = int(r, 1, 6);
        const n = int(r, 1, 3), c = int(r, 1, 9), u0 = int(r, 1, 9), A = u0 - c; if (!A) return null; const B = c * a;
        return nums(`$y' = ${co(a)}y - ${co(B)}y^{${n + 1}}$ with $y > 0$ and $y(0)^{-${n}} = ${u0}$. The solution satisfies $y^{-${n}} = A + Be^{-kt}$. Find $A$, $B$ and $k$.`, [['A', c], ['B', A], ['k', n * a]], [`Put $u = y^{-${n}}$, so $u' = -${co(n)}y^{-${n + 1}}y'$`, `The equation becomes linear: $u' = ${-n * a}u + ${n * B}$`.replace('= -1u', '= -u'), `$u = ${c} + Be^{-${co(n * a)}t}$, and $u(0) = ${u0}$ gives $B = ${A}$`]);
      }],
    ] },
  ] },
  { n: 38, title: 'Second-order linear equations', skills: [
    { id: 'characteristic', name: 'Solve with the characteristic equation', rungs: [
      [1450, 80, (r) => {
        const [a, b] = several(r, -5, 5, 2), A = nonzero(r, -6, 6), B = nonzero(r, -6, 6), e = (z) => (z ? `e^{${co(z)}x}` : ''); return nums(`Solve $${plus("y''", term(-a - b, "y'"), term(a * b, 'y'))} = 0$ with $y(0) = ${A + B}$ and $y'(0) = ${a * A + b * B}$. The solution is $y = A${e(a)} + B${e(b)}$. Find $A$ and $B$.`, [['A', A], ['B', B]], [`$${poly([1, -a - b, a * b], 'k')} = 0$ has roots $${a}$ and $${b}$`, `$A + B = ${A + B}$ and $${plus(term(a, 'A'), term(b, 'B'))} = ${a * A + b * B}$`, `$A = ${A}$, $B = ${B}$`]);
      }],
      [1650, 100, (r) => {
        const p = nonzero(r, -4, 4), q = int(r, 1, 6), A = nonzero(r, -6, 6), B = nonzero(r, -6, 6), rep = r() < 0.4; if (rep) return nums(`Solve $${plus("y''", term(-2 * p, "y'"), term(p * p, 'y'))} = 0$ with $y(0) = ${A}$ and $y'(0) = ${p * A + B}$. The solution is $y = (A+Bx)e^{kx}$. Find $k$, $A$ and $B$.`, [['k', p], ['A', A], ['B', B]], [`$${poly([1, -2 * p, p * p], 'k')} = ${pw(off(p, 'k'), 2)}$: a repeated root, so the second solution gets a factor $x$`, `$A = y(0) = ${A}$`, `$y'(0) = kA + B = ${p * A} + B = ${p * A + B}$, so $B = ${B}$`]);
        return nums(`Solve $${plus("y''", term(-2 * p, "y'"), term(p * p + q * q, 'y'))} = 0$ with $y(0) = ${A}$ and $y'(0) = ${p * A + q * B}$. The solution is $y = e^{px}(A\\cos qx + B\\sin qx)$ with $q > 0$. Find $p$, $q$, $A$ and $B$.`, [['p', p], ['q', q], ['A', A], ['B', B]], [`$${poly([1, -2 * p, p * p + q * q], 'k')} = 0$ gives $k = ${p} \\pm ${co(q)}i$, so $p = ${p}$ and $q = ${q}$`, `$A = y(0) = ${A}$`, `$y'(0) = pA + qB = ${p * A} + ${co(q)}B = ${p * A + q * B}$, so $B = ${B}$`]);
      }],
    ] },
    { id: 'forcing', name: 'Forcing, damping and resonance', rungs: [
      [1550, 80, (r) => {
        const k = int(r, 0, 3), m = int(r, 1, 20), w = int(r, 1, 12), F = int(r, 1, 12), K = m * w * w;
        if (k === 0) return num(`A mass of ${m} kg on a spring of stiffness ${K} N/m is slowed by a damping force of $c$ times its speed. What is the smallest $c$ for which it returns to rest without oscillating?`, 2 * m * w, [`$${co(m)}k^2 + ck + ${K} = 0$ has no complex roots when $c^2 \\ge 4 \\times ${m} \\times ${K}$`, `$c = \\sqrt{${4 * m * K}} = ${2 * m * w}$, critical damping`]);
        if (k === 1) return ratio(`$${plus(term(m, "x''"), term(K, 'x'))} = ${co(F)}\\cos ${co(w)}t$ with $x(0) = x'(0) = 0$. The solution is $x = Ct\\sin ${co(w)}t$. Find $C$.`, F, 2 * m * w, [`The natural frequency is $\\sqrt{${K}/${m}} = ${w}$, the same as the forcing: resonance`, `For $x = t\\sin ${co(w)}t$, $x'' = ${2 * w}\\cos ${co(w)}t - ${co(w * w)}t\\sin ${co(w)}t$`, `$${m} \\times ${2 * w}C = ${F}$, so $C = ${fr(F, 2 * m * w)}$`]);
        if (k === 2) { const [p, q, h] = triple(r), s = int(r, 1, 4), g = int(r, 1, 6); if ((q + s * s) <= 0 || p % s) return null; const c = p / s, G = g * h; return num(`In the long run the solution of $${plus("x''", term(c, "x'"), term(q + s * s, 'x'))} = ${G}\\cos ${co(s)}t$ is a steady oscillation. What is its amplitude?`, g, [`The amplitude is $\\frac{${G}}{\\sqrt{(${q + s * s}-${s * s})^2+(${c} \\times ${s})^2}}$`, `$= \\frac{${G}}{\\sqrt{${q}^2+${p}^2}} = \\frac{${G}}{${h}}$`, `$= ${g}$. The free part dies away because of the damping`]); }
        const [A, B, C] = triple(r, 3); const sA = pick(r, [1, -1]), sB = pick(r, [1, -1]); return num(`$${plus("x''", term(w * w, 'x'))} = 0$ with $x(0) = ${sA * A}$ and $x'(0) = ${sB * B * w}$. What is the amplitude of the motion?`, C, [`$x = ${co(sA * A)}\\cos ${co(w)}t ${sg(sB * B).replace(/([+-])1$/, '$1')}\\sin ${co(w)}t$: divide the starting speed by ${w}`, `Amplitude $= \\sqrt{${A}^2+${B}^2} = ${C}$`]);
      }],
      [1700, 100, (r) => {
        const k = int(r, 0, 2), a = int(r, -4, 5), b = nonzero(r, -6, 6), left = plus("y''", term(a, "y'"), term(b, 'y'));
        if (k === 0) { const q = nonzero(r, -3, 3), A = nonzero(r, -5, 5), d = q * q + a * q + b; if (!d) return null; return ratio(`$${left} = ${co(A)}e^{${co(q)}x}$ has a particular solution $y = Ce^{${co(q)}x}$. Find $C$.`, A, d, [`Substitute: $C(${q * q} ${a * q ? sg(a * q) : ''} ${sg(b)}) = ${A}$`, `The bracket is $${d}$, not 0, so $${co(q)}x$ is not resonant`, `$C = ${fr(A, d)}$`]); }
        if (k === 1) { const [p, q] = several(r, -4, 4, 2), A = nonzero(r, -4, 4) * (p - q), C = A / (p - q); if (!p) return null; if (r() < 0.3) return ratio(`$${plus("y''", term(-2 * p, "y'"), term(p * p, 'y'))} = ${co(A)}e^{${co(p)}x}$ has a particular solution $y = Cx^me^{${co(p)}x}$. Find $C$, given that $m$ is the smallest power that works.`, A, 2, [`$k = ${p}$ is a double root, so $m = 2$`, `Substituting $x^2e^{${co(p)}x}$ leaves only $2e^{${co(p)}x}$`, `$2C = ${A}$, so $C = ${fr(A, 2)}$`]); return num(`$${plus("y''", term(-p - q, "y'"), term(p * q, 'y'))} = ${co(A)}e^{${co(p)}x}$ has a particular solution $y = Cxe^{${co(p)}x}$. Find $C$.`, C, [`$k = ${p}$ is a root of $${poly([1, -p - q, p * q], 'k')}$, so a plain exponential gives 0. That's why there's an extra $x$`, `Substituting leaves $C(2 \\times ${par(p)} ${sg(-p - q)}) = ${p - q}C$`, `$${p - q}C = ${A}$, so $C = ${C}$`]); }
        const C = nonzero(r, -4, 4), D_ = nonzero(r, -4, 4), w = int(r, 1, 3); if (!a) return null; const X = C * (b - w * w) + a * w * D_, Y = D_ * (b - w * w) - a * w * C; return nums(`$${left} = ${plus(term(X, `\\cos ${co(w)}x`), term(Y, `\\sin ${co(w)}x`))}$ has a particular solution $y = C\\cos ${co(w)}x + D\\sin ${co(w)}x$. Find $C$ and $D$.`, [['C', C], ['D', D_]], [`Cosine terms: $${plus(term(b - w * w, 'C'), term(a * w, 'D'))} = ${X}$`, `Sine terms: $${plus(term(b - w * w, 'D'), term(-a * w, 'C'))} = ${Y}$`, `Solve: $C = ${C}$, $D = ${D_}$`]);
      }],
      [2000, 160, (r) => {
        const k = int(r, 0, 1); if (k) { const [p, q] = several(r, -3, 3, 2), s = int(r, -3, 3), A = nonzero(r, -4, 4), B = nonzero(r, -4, 4), C = nonzero(r, -4, 4); if (s === p || s === q || !p || !q || !s) return null; const d = (s - p) * (s - q); return nums(`Solve $${plus("y''", term(-p - q, "y'"), term(p * q, 'y'))} = ${co(C * d)}e^{${co(s)}x}$ with $y(0) = ${A + B + C}$ and $y'(0) = ${A * p + B * q + C * s}$. The solution is $Ae^{${co(p)}x} + Be^{${co(q)}x} + Ce^{${co(s)}x}$. Find $A$, $B$ and $C$.`, [['A', A], ['B', B], ['C', C]], [`Forced part: $C \\times (${par(s - p)} \\times ${par(s - q)}) = ${C * d}$, so $C = ${C}$`, `Only now use the starting values: $A + B = ${A + B}$`, `$${plus(term(p, 'A'), term(q, 'B'))} = ${A * p + B * q}$`, `$A = ${A}$, $B = ${B}$`]); }
        const p = nonzero(r, -4, 4), A = nonzero(r, -6, 6), B = nonzero(r, -6, 6), C = nonzero(r, -5, 5), e = `e^{${co(p)}x}`;
        return nums(`Solve $${plus("y''", term(-2 * p, "y'"), term(p * p, 'y'))} = ${co(2 * C)}${e}$ with $y(0) = ${A}$ and $y'(0) = ${p * A + B}$. The solution is $(A+Bx+Cx^2)${e}$. Find $A$, $B$ and $C$.`, [['A', A], ['B', B], ['C', C]], [`$k = ${p}$ is a double root, so both $${e}$ and $x${e}$ give 0 on the left. The forced part needs $x^2$`, `Substituting $Cx^2${e}$ leaves $2C${e}$, so $C = ${C}$`, `$y(0) = A = ${A}$`, `$y'(0) = ${co(p)}A + B = ${p * A + B}$, so $B = ${B}$`]);
      }],
    ] },
  ] },
  { n: 39, title: 'Systems of differential equations', skills: [
    { id: 'eigen-solutions', name: 'Solve a linear system', rungs: [
      [1500, 80, (r) => {
        const x = int(r, -4, 6), y = int(r, -4, 6), k = int(r, 0, 1), h = pick(r, [0.1, 0.2, 0.5]);
        const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), d = int(r, -4, 4), f = (X, Y) => [a * X + b * Y, k ? c * X * Y + d * Y : c * X + d * Y], S = (X, Y) => { const [u, v] = f(X, Y); return [X + h * u, Y + h * v]; }, [x1, y1] = S(x, y), [x2, y2] = S(x1, y1); if ((!x && !y) || Math.abs(y2) > 500) return null; if (k && h !== 0.5 && !Number.isInteger(1000 * round(y2, 6))) return null;
        return nums(`Take two Euler steps of size ${h} for $x' = ${plus(term(a, 'x'), term(b, 'y'))}$, $y' = ${plus(term(c, k ? 'xy' : 'x'), term(d, 'y'))}$ from $(${x}, ${y})$. Which point do they reach, to 2 decimal places?`, [['x', x2, 0.006], ['y', y2, 0.006]], [`At $(${x}, ${y})$ the rates are $${vec(...f(x, y))}$, so step to $(${round(x1, 4)}, ${round(y1, 4)})$`, `There the rates are $${vec(...f(x1, y1).map((z) => round(z, 4)))}$`, `Step again: $(${round(x2, 4)}, ${round(y2, 4)})$`]);
      }],
      [1600, 110, (r) => {
        const [k, l] = several(r, -5, 5, 2), u = pick(r, [[1, 1], [1, 2], [2, 1], [1, -1], [1, 0], [1, 3]]), v = pick(r, [[1, -1], [0, 1], [-1, 2], [1, -2], [1, 4]]), d = u[0] * v[1] - u[1] * v[0]; if (!d) return null; const M = [[u[0] * k * v[1] - v[0] * l * u[1], (-k + l) * u[0] * v[0]], [(k - l) * u[1] * v[1], -k * u[1] * v[0] + l * v[1] * u[0]]].map((R) => R.map((x) => x / d)); if (M.flat().some((x) => !Number.isInteger(x)) || !M[0][1] && !M[1][0]) return null;
        const A = nonzero(r, -4, 4), B = nonzero(r, -4, 4), p = [A * u[0] + B * v[0], A * u[1] + B * v[1]], X = [A * u[0], B * v[0]]; if (!X[0] && !X[1]) return null; if (!X[0] || !X[1]) return null; const E = (z) => (z ? `e^{${co(z)}t}` : '');
        return nums(`$x' = ${plus(term(M[0][0], 'x'), term(M[0][1], 'y'))}$ and $y' = ${plus(term(M[1][0], 'x'), term(M[1][1], 'y'))}$, with $x(0) = ${p[0]}$ and $y(0) = ${p[1]}$. Then $x(t) = A${E(k)} + B${E(l)}$. Find $A$ and $B$.`, [['A', X[0]], ['B', X[1]]], [`The matrix has eigenvalues $${k}$ and $${l}$`, `$x(0) = A + B = ${p[0]}$`, `$x'(0) = ${plus(term(k, 'A'), term(l, 'B')) } = ${M[0][0] * p[0] + M[0][1] * p[1]}$, from the first equation`, `$A = ${X[0]}$ and $B = ${X[1]}$`]);
      }],
      [1950, 150, (r) => {
        const k = nonzero(r, -4, 4), b = nonzero(r, -4, 4), t = nonzero(r, -2, 2), c = -b * t * t, M = [[k + b * t, b], [c, k - b * t]], x = nonzero(r, -5, 5), y = int(r, -5, 5), B = b * t * x + b * y; if (!B) return null; const E = k ? `e^{${co(k)}t}` : '';
        return nums(`$x' = ${plus(term(M[0][0], 'x'), term(M[0][1], 'y'))}$ and $y' = ${plus(term(M[1][0], 'x'), term(M[1][1], 'y'))}$, with $x(0) = ${x}$ and $y(0) = ${y}$. Then $x(t) = (A + Bt)e^{kt}$. Find $k$, $A$ and $B$.`, [['k', k], ['A', x], ['B', B]], [`Trace $${2 * k}$ and determinant $${k * k}$ give the repeated eigenvalue $k = ${k}$`, `The matrix isn't $${k}$ times the identity, so there's only one eigenvector and a term in $t${E}$ appears`, `$A = x(0) = ${x}$`, `$x'(0) = kA + B = ${M[0][0] * x + M[0][1] * y}$ from the first equation, so $B = ${B}$`]);
      }],
    ] },
    { id: 'phase-portraits', name: 'Classify equilibria', rungs: [
      [1550, 70, (r) => {
        const M = [[int(r, -6, 6), int(r, -6, 6)], [int(r, -6, 6), int(r, -6, 6)]], T = M[0][0] + M[1][1], Dt = M[0][0] * M[1][1] - M[0][1] * M[1][0], disc = T * T - 4 * Dt; if (!Dt || !disc) return null; const kind = Dt < 0 ? 'Saddle' : !T ? 'Centre' : `${T < 0 ? 'Stable' : 'Unstable'} ${disc > 0 ? 'node' : 'spiral'}`;
        const four = choices(r, kind, shuffle(r, ['Saddle', 'Centre', 'Stable node', 'Unstable node', 'Stable spiral', 'Unstable spiral'].filter((x) => x !== kind))); return { kind: 'pick', ask: "What kind of equilibrium does $\\mathbf x' = A\\mathbf x$ have at the origin, for this matrix $A$?", show: { matrix: M }, ...four, steps: [`Trace $${T}$, determinant $${Dt}$`, Dt < 0 ? 'A negative determinant means real eigenvalues of opposite sign' : `$T^2 - 4D = ${disc}$, so the eigenvalues are ${disc > 0 ? 'real, with the same sign' : 'complex'}`, Dt < 0 ? 'One direction grows and another shrinks: a saddle' : `Their real parts are ${T < 0 ? 'negative' : T ? 'positive' : 'zero'}: ${kind.toLowerCase()}`] };
      }],
      [1700, 100, (r) => {
        const k = int(r, 0, 1), a = nonzero(r, -5, 5), b = nonzero(r, -6, 6), c = nonzero(r, -6, 6), s = int(r, 1, 6), t = int(r, 1, 6);
        if (k) { const p = b * c; // [[k, b],[c, a]]: trace k+a<0, det ka - bc>0
          if (a >= 0) return null; const hi = Math.min(-a, 1e9), cut = p / a; const bound = Math.min(hi, cut); const n = Math.ceil(bound - 1e-9) - 1; return num(`Let $A = \\begin{pmatrix} k & ${b} \\\\ ${c} & ${a} \\end{pmatrix}$. What is the largest integer $k$ for which every solution of $\\mathbf x' = A\\mathbf x$ tends to 0?`, n, [`We need trace $< 0$ and determinant $> 0$`, `Trace: $k ${sg(a)} < 0$, so $k < ${-a}$`, `Determinant: $${co(a)}k ${sg(-p)} > 0$, so $k < ${fr(p, a)}$, because dividing by $${a}$ flips the sign`, `Both hold for $k < ${fr(...(bound === cut ? [p, a] : [-a, 1]))}$, so $k = ${n}$`]); }
        // competing: x' = x(A - a1 x - b1 y), y' = y(B - c1 x - d1 y), eq (s,t)
        const [e, f, g, h] = Array.from({ length: 4 }, () => int(r, 1, 4)), A = e * s + f * t, B = g * s + h * t, T = -e * s - h * t, D0 = s * t * (e * h - f * g); if (!D0) return null; return nums(`$x' = x(${A} - ${co(e)}x - ${co(f)}y)$ and $y' = y(${B} - ${co(g)}x - ${co(h)}y)$ have an equilibrium with $x, y > 0$. Find the trace and determinant of the Jacobian there, and type 1 if that equilibrium is stable or 0 if not.`, [['Trace', T], ['Determinant', D0], ['1 or 0', D0 > 0 ? 1 : 0]], [`Both brackets are 0 at $(${s}, ${t})$`, `There the Jacobian is $\\begin{pmatrix} ${-e * s} & ${-f * s} \\\\ ${-g * t} & ${-h * t} \\end{pmatrix}$`, `Trace $${T}$, determinant $${D0}$`, D0 > 0 ? 'Negative trace and positive determinant: stable, so the two coexist' : 'A negative determinant is a saddle: unstable, so one species wins']);
      }],
    ] },
  ] },
];

const appendices = [
  { n: 40, title: 'Appendix: algebra, functions and proof', skills: [
    { id: 'algebra-tools', name: 'Inequalities and binomial coefficients', rungs: [
      [1350, 60, (r) => {
        const [p, q, s] = inOrder(several(r, -8, 8, 3)), k = int(r, 0, 1), c = nonzero(r, -4, 4);
        if (k) { const m = int(r, 2, 4), a = int(r, -9, 9), n = int(r, 3, 25), lo = Math.ceil((-n - a) / m), hi = Math.floor((n - a) / m), b = int(r, 1, 5), out = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((x) => Math.abs(x - c) > b); if (!out.length || out.length === hi - lo + 1) return null; return num(`How many integers $x$ satisfy both $|${poly([m, a])}| \\le ${n}$ and $|${bare(c)}| > ${b}$?`, out.length, [`First: $${-n - a} \\le ${m}x \\le ${n - a}$, so $x$ runs over the integers from $${lo}$ to $${hi}$`, `Second: $x$ is more than ${b} away from $${c}$, which rules out $${c - b}$ to $${c + b}$`, `Count what's left: ${out.length}`]); }
        const flip = r() < 0.5; // (x-p)(x-q)/(x-s) <= 0 integers in range ... count for >=? choose bounded side
        const f = (x) => (x - p) * (x - q) / (x - s), L = -10, U = 10, ok = Array.from({ length: 21 }, (_, i) => L + i).filter((x) => x !== s && (flip ? f(x) >= 0 : f(x) <= 0)); return num(`How many integers $x$ with $-10 \\le x \\le 10$ satisfy $\\frac{${poly([1, -p - q, p * q])}}{${bare(s)}} ${flip ? '\\ge' : '\\le'} 0$?`, ok.length, [`The sign can change only at $x = ${p}$, $x = ${q}$ and $x = ${s}$`, `For $x > ${s}$ all factors are positive, then the sign alternates going left`, `$${p}$ and $${q}$ give 0 and count; $${s}$ is not allowed`, `Counting integers up to $${U}$: ${ok.length}`]);
      }],
      [1500, 70, (r) => {
        const n = int(r, 4, 9), a = nonzero(r, -4, 4), b = pick(r, [1, 2, -1, -2, 3, -3]), m = int(r, 1, 2), j = int(r, 1, n - 1), e = m * (n - j) - j, v = choose(n, j) * a ** (n - j) * b ** j; if (Math.abs(v) > 60000) return null;
        return num(e ? `Find the coefficient of $${e === 1 ? 'x' : `x^{${e}}`}$ in the expansion of $\\left(${co(a)}${pw('x', m)} ${b < 0 ? '-' : '+'} \\frac{${Math.abs(b)}}{x}\\right)^{${n}}$.` : `Find the term that doesn't contain $x$ in the expansion of $\\left(${co(a)}${pw('x', m)} ${b < 0 ? '-' : '+'} \\frac{${Math.abs(b)}}{x}\\right)^{${n}}$.`, v, [`Taking $\\frac1x$ from $j$ brackets gives $x^{${m === 1 ? '' : m}(${n}-j)-j}$`.replace('{(', '{('), `The power is $${e}$ when $j = ${j}$`, `$\\binom{${n}}{${j}} \\times ${par(a)}^{${n - j}} \\times ${par(b)}^{${j}} = ${v}$`]);
      }],
    ] },
    { id: 'induction', name: 'Check a proof by induction', rungs: [
      [1600, 100, (r) => {
        const w = int(r, 0, 3), m = int(r, 2, 9), a = m + 1, bug = int(r, -1, 2), v = pick(r, ['n', 'm', 'k']);
        const why = [`the first case is false`, `the step uses the very statement it is trying to prove`, `the algebra in this line is wrong`, 'the induction hypothesis is used for the wrong value']; let claim, lines, bad = -1, right = -1, steps;
        if (w < 2) { const c = int(r, 1, 8), T = c * m - 1, val = (n) => `${a}^{${n}} + ${T}`; claim = `$${val(v)}$ is a multiple of ${m} for every integer $${v} \\ge 1$.`;
          lines = [`For $${v} = 1$ the value is $${a + T}$, which is $${m} \\times ${(a + T) / m}$.`, `Suppose $${val(v)} = ${m}q$ for some $${v} \\ge 1$ and an integer $q$.`, `Then $${val(`${v}+1`)} = ${a}(${m}q - ${T}) + ${T}$.`, `That equals $${a * m}q - ${T * (a - 1)}$, and both parts are multiples of ${m}.`];
          if (bug === 0) { const T2 = T + 1; claim = `$${a}^{${v}} + ${T2}$ is a multiple of ${m} for every integer $${v} \\ge 1$.`; lines = [`For $${v} = 1$ the value is $${a + T2}$, which is a multiple of ${m}.`, `Suppose $${a}^{${v}} + ${T2} = ${m}q$ for some $${v} \\ge 1$ and an integer $q$.`, `Then $${a}^{${v}+1} + ${T2} = ${a}(${m}q - ${T2}) + ${T2}$.`, `That equals $${a * m}q - ${T2 * m}$, and both parts are multiples of ${m}.`]; bad = 0; right = 0; steps = [`$${a + T2}$ leaves remainder 1 when divided by ${m}`, 'The step from each case to the next is sound, but it never gets started', 'Line 1 is the first to fail']; }
          if (bug === 1) { lines[2] = `Then $${val(`${v}+1`)} = ${m}q'$ for some integer $q'$, by the same statement at $${v}+1$.`; lines[3] = `So the statement holds at $${v}+1$, and the induction is complete.`; bad = 2; right = 1; }
          if (bug === 2) { lines[2] = `Then $${val(`${v}+1`)} = ${a}(${a}^{${v}} + ${T}) = ${a} \\times ${m}q$.`; lines[3] = `That is a multiple of ${m}, so the induction is complete.`; bad = 2; right = 2; steps = [`$${a}(${a}^{${v}} + ${T}) = ${a}^{${v}+1} + ${a * T}$, not $${a}^{${v}+1} + ${T}$`, 'Line 3 is the first to fail', `The right line is $${a}(${m}q - ${T}) + ${T}$`]; }
        } else { const c = int(r, 1, 6), d = int(r, 1, 9); // sum of (2c i + d - c) = c n^2 + d n
          const tm = (n) => poly([2 * c, d - c], n); claim = `$${tm(1).replace(/.*/, `${c + d}`)} + ${3 * c + d} + \\cdots + (${poly([2 * c, d - c], v)}) = ${poly([c, d, 0], v)}$ for every integer $${v} \\ge 1$.`;
          lines = [`For $${v} = 1$ the left side is ${c + d}, and so is the right side.`, `Suppose the formula holds for some $${v} \\ge 1$.`, `Adding the next term, the sum becomes $${poly([c, d, 0], v)} + ${poly([2 * c, d + c], v)}$.`, `That is $${co(c)}(${v}+1)^2 + ${co(d)}(${v}+1)$, the formula at $${v}+1$.`];
          if (bug === 0) { claim = claim.replace(' for every', `+1$ for every`).replace('$+1$', '+1$'); lines = [`For $${v} = 1$ the formula holds, because the sum has one term.`, lines[1], `Adding the next term, the sum becomes $${poly([c, d, 0], v)} + 1 + ${poly([2 * c, d + c], v)}$.`, `That is $${co(c)}(${v}+1)^2 + ${co(d)}(${v}+1) + 1$, the formula at $${v}+1$.`]; bad = 0; right = 0; steps = [`At $${v} = 1$ the left side is ${c + d} and the right side is ${c + d + 1}`, 'The step is sound but it never gets started', 'Line 1 is the first to fail']; }
          if (bug === 1) { lines[2] = `By the formula at $${v}+1$, the sum with the next term is $${co(c)}(${v}+1)^2 + ${co(d)}(${v}+1)$.`; lines[3] = `That is the formula at $${v}+1$, so the induction is complete.`; bad = 2; right = 1; }
          if (bug === 2) { lines[2] = `Adding the next term, the sum becomes $${poly([c, d, 0], v)} + ${poly([2 * c, d - c], v)}$.`; bad = 2; right = 2; steps = [`The next term is $${poly([2 * c, d + c], v)}$, one step further on`, 'Line 3 is the first to fail', 'It adds the last old term again instead of the new one']; }
        }
        if (!steps) steps = bad < 0 ? ['The first case is checked', `The step uses the statement at $${v}$ to reach $${v}+1$, with correct algebra`, 'Every line holds'] : [`Line 3 quotes the statement at $${v}+1$, which is what has to be shown`, 'Only the statement at the earlier value may be assumed', 'Line 3 is the first to fail'];
        const list = shuffle(r, right < 0 ? sample(r, [0, 1, 2, 3], 3) : [right, ...sample(r, [0, 1, 2, 3].filter((i) => i !== right), 2)]); return { kind: 'flaw', ask: 'Find the first line that fails, or say every line holds.', claim, lines, bad, because: list.map((i) => why[i]), right: right < 0 ? -1 : list.indexOf(right), steps, data: { bug, w } };
      }],
    ] },
  ] },
  { n: 41, title: 'Appendix: the real numbers and completeness', skills: [
    { id: 'sup-inf', name: 'Suprema and infima', rungs: [
      [1500, 70, (r) => {
        const k = int(r, 0, 2), c = int(r, 1, 20), d = int(r, -15, 15), m = int(r, 1, 9); let ask, lo, hi, la, ha, s;
        if (k === 0) { [lo, hi, la, ha] = [d - c, d + c / 2, 1, 1]; ask = `S = \\left\\{ ${d ? d + '+' : ''}\\frac{(-1)^n \\times ${c}}{n} : n = 1, 2, 3, \\dots \\right\\}`; s = [`Odd $n$ give values below $${d}$, and the lowest is at $n = 1$: $${lo}$`, `Even $n$ give values above it, and the highest is at $n = 2$: $${hi}$`, 'Both are in the set']; }
        if (k === 1) { const up = nonzero(r, -9, 9), v1 = up / (1 + m) * 1; if (!clean(up, 1 + m)) return null; [lo, hi, la, ha] = up > 0 ? [d, d + v1, 0, 1] : [d + v1, d, 1, 0]; ask = `S = \\left\\{ \\frac{${poly([d, d * m + up], 'n')}}{n+${m}} : n = 1, 2, 3, \\dots \\right\\}`; s = [`Each value is $${d} ${up < 0 ? '-' : '+'} \\frac{${Math.abs(up)}}{n+${m}}$, which moves steadily towards $${d}$`, `At $n = 1$ it is $${round(d + v1, 4)}$, an end that is in the set`, `$${d}$ is approached but never reached`]; }
        if (k === 2) { const a = int(r, 1, 9), h = int(r, 1, 6); [lo, hi, la, ha] = [h - a, h + a, 0, 0]; const q = h * h - a * a; ask = `S = \\{ x \\in \\mathbb{Q} : ${poly([1, -2 * h, q])} < ${m} \\}`.replace(`< ${m}`, '< 0'); if (r() < 0.75) { const inc = r() < 0.5, e = int(r, 1, 6); [lo, hi, la, ha] = [-e, a + e, inc ? 1 : 0, inc ? 1 : 0]; ask = `S = \\left\\{ x \\in \\mathbb{Q} : |x|+|x-${a}| ${inc ? '\\le' : '<'} ${a + 2 * e} \\right\\}`; s = [`Between 0 and ${a} the left side is just ${a}`, `Outside, each unit further adds 2, so it reaches ${a + 2 * e} at a distance of ${e} beyond either end`, `The bounds are $${lo}$ and $${hi}$, and the inequality ${inc ? 'includes' : 'excludes'} them`]; } else s = [`$${poly([1, -2 * h, q])} = ${off(h - a)}${off(h + a)}$`, `It is negative strictly between $${lo}$ and $${hi}$`, 'Rationals get as close as you like to each end, but neither end is included']; }
        return nums(`Let $${ask}$. Find $\\inf S$ and $\\sup S$, and how many of the two belong to $S$.`, [['Infimum', lo], ['Supremum', hi], ['How many in S', la + ha]], s);
      }],
      [1650, 80, (r) => {
        const a = inOrder(several(r, -6, 7, 2)), b = inOrder(several(r, -6, 7, 2)), p = nonzero(r, -4, 4), q = nonzero(r, -4, 4); const A = p > 0 ? a : [a[1], a[0]], B = q > 0 ? b : [b[1], b[0]];
        if (r() < 0.5) return nums(`$A$ and $B$ are non-empty bounded sets with $\\inf A = ${a[0]}$, $\\sup A = ${a[1]}$, $\\inf B = ${b[0]}$ and $\\sup B = ${b[1]}$. Let $C = \\{ ${plus(term(p, 'x'), term(q, 'y'))} : x \\in A,\\ y \\in B \\}$. Find $\\inf C$ and $\\sup C$.`, [['Infimum', p * A[0] + q * B[0]], ['Supremum', p * A[1] + q * B[1]]], ['A negative multiplier swaps infimum and supremum', `Greatest: $${p} \\times ${par(A[1])} + ${par(q)} \\times ${par(B[1])} = ${p * A[1] + q * B[1]}$`, `Least: $${p} \\times ${par(A[0])} + ${par(q)} \\times ${par(B[0])} = ${p * A[0] + q * B[0]}$. $x$ and $y$ are chosen independently, so both are approached`]);
        const v = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]]; return nums(`$A$ and $B$ are non-empty bounded sets with $\\inf A = ${a[0]}$, $\\sup A = ${a[1]}$, $\\inf B = ${b[0]}$ and $\\sup B = ${b[1]}$. Let $C = \\{ xy : x \\in A,\\ y \\in B \\}$. Find $\\inf C$ and $\\sup C$.`, [['Infimum', Math.min(...v)], ['Supremum', Math.max(...v)]], ['For fixed $x$ the product is linear in $y$, so extremes come from the ends of both sets', `The four products are $${v.join(',\\ ')}$`, `Take the least and the greatest: $${Math.min(...v)}$ and $${Math.max(...v)}$`]);
      }],
      [1750, 110, (r) => {
        const a = int(r, 1, 6), b = int(r, 1, 9), c = nonzero(r, -9, 9), k = int(r, 0, 1);
        if (k || r() < 0.4) { const p = int(r, 1, 6), q = int(r, 1, 24), v = (n) => c + (-1) ** n * (p - q / n), all = Array.from({ length: 400 }, (_, i) => v(i + 1)), hi = Math.max(c + p, ...all), lo = Math.min(c - p, ...all), inS = [hi, lo].filter((z) => all.includes(z)).length;
          return nums(`Let $S = \\left\\{ ${c}+(-1)^n\\left(${p}-\\frac{${q}}{n}\\right) : n = 1, 2, 3, \\dots \\right\\}$. Find $\\inf S$ and $\\sup S$, and how many of the two belong to $S$.`, [['Infimum', lo], ['Supremum', hi], ['How many in S', inS]], [`For large $n$ the values close in on $${c + p}$ (even $n$) and $${c - p}$ (odd $n$) without reaching them`, `Small $n$ can lie outside that range: $n = 1$ gives $${v(1)}$ and $n = 2$ gives $${v(2)}$. After that each half moves steadily`, `So $\\inf S = ${lo}$, ${all.includes(lo) ? 'attained' : 'not attained'}, and $\\sup S = ${hi}$, ${all.includes(hi) ? 'attained' : 'not attained'}`]); }
        const f = (n) => a * n + b * b / n, best = Math.min(...Array.from({ length: 40 }, (_, i) => f(i + 1))), at = Array.from({ length: 40 }, (_, i) => i + 1).filter((n) => Math.abs(f(n) - best) < 1e-9)[0]; if (Math.sqrt(b * b / a) < 1.2 || Number.isInteger(Math.sqrt(b * b / a)) || !clean(b * b, at)) return null;
        return nums(`Let $S = \\left\\{ ${co(a)}n + \\frac{${b * b}}{n} ${sg(c)} : n = 1, 2, 3, \\dots \\right\\}$. Find $\\inf S$, and the value of $n$ that attains it (the smaller one if two do).`, [['Infimum', best + c], ['n', at]], [`For real $n$ the least value is at $n = \\sqrt{${fr(b * b, a)}} \\approx ${round(Math.sqrt(b * b / a), 3)}$, which isn't an integer`, `The expression falls before that and rises after, so only the integers on each side matter`, `$n = ${Math.floor(Math.sqrt(b * b / a))}$ gives $${round(f(Math.floor(Math.sqrt(b * b / a))) + c, 3)}$ and $n = ${Math.ceil(Math.sqrt(b * b / a))}$ gives $${round(f(Math.ceil(Math.sqrt(b * b / a))) + c, 3)}$`, `$\\inf S = ${best + c}$, attained, so it's a minimum`]);
      }],
    ] },
    { id: 'archimedes-nesting', name: 'Archimedes, density and nested intervals', rungs: [
      [1500, 70, (r) => {
        const k = int(r, 0, 1), a = int(r, 1, 40), b = int(r, 1, 40);
        if (k) { const [s, t] = inOrder(several(r, 2, 60, 2)), R = [Math.sqrt(s), Math.sqrt(t)]; if (Number.isInteger(R[0]) || Number.isInteger(R[1])) return null; let q = 1, p; for (; ; q++) { p = Math.floor(R[0] * q) + 1; if (p < R[1] * q) break; } if (q < 2 || q > 12) return null; return nums(`Between any two real numbers lies a rational. Find the fraction $\\frac{p}{q}$ with the smallest positive denominator that satisfies $\\sqrt{${s}} < \\frac{p}{q} < \\sqrt{${t}}$. If two share that denominator, take the smaller.`, [['p', p], ['q', q]], [`Square: we need $${s}q^2 < p^2 < ${t}q^2$`, `For $q = 1$${q > 2 ? ` to ${q - 1}` : ''} no square falls strictly between`, `$q = ${q}$: $${s * q * q} < ${p * p} < ${t * q * q}$, so $\\frac{${p}}{${q}}$`]); }
        const c = int(r, 2, 30), d = int(r, 1, 200), e = pick(r, [100, 200, 500, 1000]), N = Math.floor((e * a - b) / c) + 1; if (N < 2 || (e * a - b) % c === 0 && d % 3) return null; return num(`What is the smallest positive integer $n$ with $\\frac{${a}}{${poly([c, b], 'n')}} < \\frac{1}{${e}}$?`, N, [`This says $${poly([c, b], 'n')} > ${a * e}$`, `$n > ${fr(a * e - b, c)} \\approx ${round((a * e - b) / c, 2)}$`, `$n = ${N}$. The Archimedean property says such an $n$ always exists`]);
      }],
      [1650, 90, (r) => {
        const m = int(r, 2, 5), a = int(r, -9, 9), L = int(r, 1, 12), k = int(r, 0, 1);
        if (k) { const D = int(r, 2, 6), n = Math.ceil(Math.log(L * 10 ** D) / Math.log(m) - 1e-9), lo = a; if (Math.abs(Math.log(L * 10 ** D) / Math.log(m) - n) < 1e-6) return null; return num(`Starting from $[${lo}, ${lo + L}]$, each interval is replaced by one of its ${m} equal parts, always keeping one that contains the number you want. How many replacements are needed before the interval is certain to be shorter than $10^{-${D}}$?`, n, [`After $n$ replacements the length is $\\frac{${L}}{${m}^n}$`, `We need $${m}^n > ${L} \\times 10^{${D}}$`, `$n > ${round(Math.log(L * 10 ** D) / Math.log(m), 3)}$, so $n = ${n}$`]); }
        const M = int(r, 2, 6), pt = r() < 0.5 ? [1, 'first'] : [M - 1, 'last'], seq = r() < 0.5; // alternate: keep left part then right part, ratio 1/M^2
        const [p, q] = seq ? [0, M - 1] : [M - 1, 0], N = a * (M * M - 1) + L * (p * M + q); return ratio(`Start with $[${a}, ${a + L}]$. Repeatedly cut the current interval into ${M} equal parts and keep one closed part: the ${seq ? 'leftmost, then the rightmost, then the leftmost' : 'rightmost, then the leftmost, then the rightmost'}, and so on. Exactly one number is in every interval. Find it.`, N, M * M - 1, [`Two steps shrink the interval by a factor of ${M * M} and move its left end by $${fr(L * (p * M + q), M * M)}$`, `Then the pattern repeats at $\\frac{1}{${M * M}}$ of the size: a geometric series`, `$${a} + ${fr(L * (p * M + q), M * M)} \\div \\left(1 - \\frac{1}{${M * M}}\\right) = ${fr(N, M * M - 1)}$`]);
      }],
    ] },
  ] },
];

export default { id: 'calculus', name: 'Calculus', chapters: [...foundations, ...derivatives, ...integrals, ...severalVariables, ...equations, ...appendices] };
