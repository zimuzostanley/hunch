import { choices, choose, fact, frac, gcd, int, nonzero, pick, poly, round, sample, shuffle, TIDY, once, tidyTex, num, nums, red, tidy, ratio, clean, sg, co, pw, term, plus, off, bare, par, cases, fr, lim, P, D, mul, roots, sum, TRIPLES, triple, curve, distinct, several, inOrder, DX, int_, vec } from './lib.js';

/** A cylinder inside a cone again, but now its curved side is to be large, and that wants another shape than its volume. */
const sideArea = (r) => {
  const R = 2 * int(r, 1, 30), t = int(r, 2, 40), K = (R * t) / 2;
  return num(`A cone has base radius ${R} cm and height ${t} cm. A cylinder stands inside it on the same base plane, with the same axis. The largest area its curved side can have is $K\\pi$ cm². Find $K$.`, K, [
    `A cylinder of radius $x$ reaches height $${t}\\left(1-\\frac{x}{${R}}\\right)$`, `Its curved side has area $A = 2\\pi x \\times ${t}\\left(1-\\frac{x}{${R}}\\right)$, and $A' = 0$ gives $x = \\frac12 \\times ${R} = ${R / 2}$`,
    `There the height is half of ${t}, so $K = 2 \\times ${R / 2} \\times ${t / 2} = ${K}$`, `For the largest volume $x$ would be two thirds of ${R}. What you want to be large decides the shape.`]);
};

export default [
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
        if (u < 0.1) { const m = int(r, 2, 7), n = int(r, 2, 7), [p, q] = [m ** 3, n ** 3]; return num(`A corridor ${p} cm wide turns a right-angled corner into one ${q} cm wide. The longest thin rod that can be carried round the corner, kept level, is $L$ cm long. Find $L^{2/3}$, which is a whole number.`, m * m + n * n, [`At angle $\\theta$ a rod touching the inner corner and both outer walls has length $\\frac{${p}}{\\sin\\theta} + \\frac{${q}}{\\cos\\theta}$`, 'The rod must pass the tightest position, so $L$ is the least of these lengths', `The derivative is 0 when $\\tan^3\\theta = \\frac{${p}}{${q}}$, which gives $L = (${p}^{2/3}+${q}^{2/3})^{3/2}$`, `$L^{2/3} = ${m * m} + ${n * n} = ${m * m + n * n}$`]); }
        if (u < 0.16) { const R = int(r, 1, 15); return ratio(`A cone has a flat base and just contains a ball of radius ${R} cm, which touches the base and the sloping side all round. The smallest volume such a cone can have is $K\\pi$ cm³. Find $K$.`, 8 * R ** 3, 3, [`Let the height be $h$ and the base radius $x$. Similar triangles in the cross-section give $x^2 = \\frac{${R * R}h}{h-${2 * R}}$`, `$V = \\frac{\\pi}{3}x^2h = \\frac{${R * R}\\pi}{3} \\cdot \\frac{h^2}{h-${2 * R}}$`, `$V' = 0$ when $2h(h-${2 * R}) = h^2$, so $h = ${4 * R}$ and $x^2 = ${2 * R * R}$`, `$K = \\frac13 \\times ${2 * R * R} \\times ${4 * R} = ${fr(8 * R ** 3, 3)}$`]); }
        if (u < 0.55) return sideArea(r);
        const cone = r() < 0.05, R = 3 * int(r, 1, cone ? 8 : 12), t = int(r, 2, 60); if (!cone && 4 * R * R * t > 27 * 9999) return null; return cone ? ratio(`A cone is cut from a solid ball of radius ${R} cm, with its tip and the rim of its base on the surface. The largest volume it can have is $K\\pi$ cm³. Find $K$.`, 32 * R ** 3, 81, [`With the base $x$ beyond the centre, height is $${R}+x$ and base radius squared is $${R * R}-x^2$`, `$V = \\frac{\\pi}{3}(${R * R}-x^2)(${R}+x)$, and $V' = 0$ gives $x = \\frac{${R}}{3}$`, `$V = \\frac{\\pi}{3} \\times \\frac{8}{9} \\times ${R * R} \\times \\frac43 \\times ${R} = \\frac{32}{81} \\times ${R ** 3}\\pi$`, `$K = ${fr(32 * R ** 3, 81)}$`])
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
