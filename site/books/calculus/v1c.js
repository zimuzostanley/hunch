import { choices, choose, fact, frac, gcd, int, nonzero, pick, poly, round, sample, shuffle, TIDY, once, tidyTex, num, nums, red, tidy, ratio, clean, sg, co, pw, term, plus, off, bare, par, cases, fr, lim, P, D, mul, roots, sum, TRIPLES, triple, curve, distinct, several, inOrder, DX, int_, vec } from './lib.js';

export default [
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
        const m = int(r, 2, 4), s = int(r, 1, 30), x = int(r, 1, 3), n = pick(r, [2, 3]), q = s * s, top = pw('x', m), a = int(r, 0, 5), neg = r() < 0.4, u = x ** m, v = u ** n + q, rt = Math.sqrt(v), use = Number.isInteger(rt), ans = (neg ? -1 : 1) * m * x ** (m - 1) * (use ? rt : v); if (Math.abs(ans) > 2500) return null;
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
        const a = nonzero(r, -12, 12), b = int(r, -12, 12), k = nonzero(r, -3, 3), L = int(r, 1, 5), kind = int(r, 0, 2);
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
        const s3 = r() < 0.5, m = pick(r, [3, 5]), n = int(r, 0, 6), c = int(r, 1, 18), k = int(r, 1, 4), j = (m - 1) / 2; const terms = Array.from({ length: j + 1 }, (_, i) => [(-1) ** i * choose(j, i), n + 2 * i + 1]); const d = terms.reduce((a, [, q]) => a * q, 1), N = terms.reduce((a, [p, q]) => a + p * d / q, 0), [f, g] = s3 ? ['\\sin', '\\cos'] : ['\\cos', '\\sin'];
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
        if (k === 0) { const p = int(r, 2, 5), b = int(r, -3, 9), m = int(r, 1, 3), v = m * a + b; if (v < 1 || v ** (p - 1) > 3e4) return null; return ratio(`Evaluate $${int_(a, '\\infty')} \\frac{${c}}{${pw(m === 1 && !b ? 'x' : `(${poly([m, b])})`, p)}}${DX()}$.`, c, m * (p - 1) * v ** (p - 1), [`Integrate to $T$: $\\frac{${c}}{${m * (p - 1)}}\\left(\\frac{1}{${pw(`${v}`, p - 1)}} - \\frac{1}{${pw(`(${poly([m, b], 'T')})`, p - 1)}}\\right)$`, 'The second part tends to 0', `$${fr(c, m * (p - 1) * v ** (p - 1))}$`]); }
        if (k === 1) { const n = int(r, 1, 4), s = int(r, 1, 5); return ratio(`Evaluate $${int_(0, '\\infty')} ${co(c)}${pw('x', n)}e^{-${co(s)}x}${DX()}$.`, c * fact(n), s ** (n + 1), [`Parts: the boundary term is 0 at both ends, so $I_n = \\frac{n}{${s}}I_{n-1}$, with $I_0 = \\frac{1}{${s}}$`, `$I_{${n}} = \\frac{${n}!}{${s}^{${n + 1}}}$`, `Times ${c}: $${fr(c * fact(n), s ** (n + 1))}$`]); }
        const q = int(r, 2, 6), p = int(r, 1, q - 1), s = int(r, 1, 3), top = s ** q; if (top > 800) return null;
        return ratio(`Evaluate $${int_(0, top)} \\frac{${c}}{x^{${p}/${q}}}${DX()}$.`.replace(/x\^\{(\d)\/2\}/, (_, z) => (z === '1' ? '\\sqrt{x}' : `x^{${z}/2}`)), c * q * s ** (q - p), q - p, ['The integrand blows up at 0, so start at $\\varepsilon$ and let $\\varepsilon \\to 0^+$', `Antiderivative: $${fr(c * q, q - p)}x^{${q - p}/${q}}$, and its value at $\\varepsilon$ tends to 0`, `$${fr(c * q, q - p)} \\times ${s ** (q - p)} = ${fr(c * q * s ** (q - p), q - p)}$`]);
      }],
    [1650, 90, (r) => {
        const c = int(r, 1, 30), k = int(r, 0, 3);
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
        const k = int(r, 0, 2), p = int(r, 1, 4), q = p + int(r, 1, 3), b = int(r, 1, 5), c = int(r, 1, 14);
        if (c * c * b ** (2 * q + 1) > 40000) return null;
        if (k === 0) return ratio(`The region between $y = ${co(c * b ** (q - p))}${pw('x', p)}$ and $y = ${co(c)}${pw('x', q)}$ for $0 \\le x \\le ${b}$ is rotated about the $x$-axis. Its volume is $K\\pi$. Find $K$.`, c * c * b ** (2 * q + 1) * ((2 * q + 1) - (2 * p + 1)), (2 * p + 1) * (2 * q + 1), [`Washers: outer radius $${co(c * b ** (q - p))}${pw('x', p)}$, inner radius $${co(c)}${pw('x', q)}$`, `$K = ${int_(0, b)} (${c * c * b ** (2 * q - 2 * p) === 1 ? '' : c * c * b ** (2 * q - 2 * p)}x^{${2 * p}} - ${co(c * c)}x^{${2 * q}})\\,dx$. Square each radius, then subtract`, `$K = ${fr(c * c * b ** (2 * q + 1) * 2 * (q - p), (2 * p + 1) * (2 * q + 1))}$`]);
        if (k === 1) { const n = int(r, 1, 4), d = int(r, 0, 4), left = r() < 0.5, D = left ? d : b + d; const N = left ? 2 * c * (b ** (n + 2) * (n + 1) + d * b ** (n + 1) * (n + 2)) : 2 * c * (D * b ** (n + 1) * (n + 2) - b ** (n + 2) * (n + 1)); return ratio(`The region under $y = ${co(c)}${pw('x', n)}$ from $x = 0$ to $x = ${b}$ is rotated about the line $x = ${left ? -d || 0 : D}$. Its volume is $K\\pi$. Find $K$.`, N, (n + 1) * (n + 2), [`Vertical strips parallel to the axis make shells of height $${co(c)}${pw('x', n)}$`, `The radius is the distance to the axis: $${left ? (d ? `x+${d}` : 'x') : `${D}-x`}$`, `$K = 2${int_(0, b)} ${left ? (d ? `(x+${d})` : 'x') : `(${D}-x)`} \\times ${co(c)}${pw('x', n)}\\,dx = ${fr(N, (n + 1) * (n + 2))}$`]); }
        const e = int(r, 1, 5), n = int(r, 1, 3);
        const N = c * c * b ** (2 * n + 1) * (n + 1) + 2 * e * c * b ** (n + 1) * (2 * n + 1); if (red(N, (n + 1) * (2 * n + 1))[0] > 5e4) return null; return ratio(`The region between $y = ${co(c)}${pw('x', n)}$ and the $x$-axis, for $0 \\le x \\le ${b}$, is rotated about the line $y = -${e}$. Its volume is $K\\pi$. Find $K$.`, N, (n + 1) * (2 * n + 1), [`Washers: outer radius $${co(c)}${pw('x', n)}+${e}$, inner radius ${e}`, `$K = ${int_(0, b)} \\left[(${co(c)}${pw('x', n)}+${e})^2 - ${e * e}\\right]dx$`, `$K = ${fr(N, (n + 1) * (2 * n + 1))}$`]);
      }],
      [1950, 140, (r) => {
        const k = int(r, 0, 1);
        if (k) { const a = int(r, 1, 6), u = int(r, 1, 24), v = u + int(r, 1, 16); if (v > 32) return null; const lo = u * u - 4 * a * a, hi = v * v - 4 * a * a; if (lo < 0 || lo % (4 * a) || hi % (4 * a)) return null; const p = lo / (4 * a), q = hi / (4 * a); return ratio(`The curve $y = \\sqrt{${4 * a}x}$ for $${p} \\le x \\le ${q}$ is rotated about the $x$-axis. Its curved surface has area $K\\pi$. Find $K$.`, v ** 3 - u ** 3, 3 * a, [`$y' = \\frac{${2 * a}}{y}$, so $1+(y')^2 = \\frac{${4 * a}x+${4 * a * a}}{${4 * a}x}$`, `Area $= 2\\pi\\int y\\sqrt{1+(y')^2}\\,dx = 2\\pi\\int_{${p}}^{${q}} \\sqrt{${4 * a}x+${4 * a * a}}\\,dx$`, `$K = \\frac{1}{${3 * a}}\\left[(${4 * a}x+${4 * a * a})^{3/2}\\right]$, taken from ${p} to ${q}`, `$K = \\frac{${v}^3-${u}^3}{${3 * a}} = ${fr(v ** 3 - u ** 3, 3 * a)}$`]); }
        const h = 2 * int(r, 1, 18), R = h / 2 + int(r, 1, 60); return ratio(`A cylindrical hole is drilled straight through the centre of a solid ball of radius ${R} cm. Measured along its wall, the finished hole is ${h} cm long. The volume left is $K\\pi$ cm³. Find $K$.`, h ** 3, 6, [`If the hole has radius $a$, then $a^2 = ${R * R} - ${fr(h * h, 4)}$`, `At height $y$ the ring has area $\\pi(${R * R}-y^2) - \\pi a^2 = \\pi\\left(${fr(h * h, 4)}-y^2\\right)$: the ball's radius cancels`, `$2\\int_0^{${fr(h, 2)}} \\left(${fr(h * h, 4)}-y^2\\right)dy = ${fr(h ** 3, 6)}$`]);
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
        const L = int(r, 2, 12), a = int(r, 1, 9), b = int(r, 1, 9); return nums(`A thin rod lies along $0 \\le x \\le ${L}$ (metres) with density $${plus(term(6 * a, 'x'), term(2 * b))}$ kg/m. Find its mass, and the $x$-coordinate of its centre of mass to 2 decimal places.`, [['Mass in kg', 3 * a * L * L + 2 * b * L], ['Centre x', round((2 * a * L ** 3 + b * L * L) / (3 * a * L * L + 2 * b * L), 2), 0.011]], [`Mass: $${int_(0, L)} (${6 * a}x+${2 * b})\\,dx = ${3 * a * L * L + 2 * b * L}$`, `Moment: $${int_(0, L)} x(${6 * a}x+${2 * b})\\,dx = ${2 * a * L ** 3 + b * L * L}$`, `Centre: moment over mass $${Number.isInteger(round(((2 * a * L ** 3 + b * L * L) * 100) / (3 * a * L * L + 2 * b * L), 6)) ? '=' : '\\approx'} ${round((2 * a * L ** 3 + b * L * L) / (3 * a * L * L + 2 * b * L), 2)}$`]);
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
        const v = simp ? (M * L ** 5 / 180 * 10 ** D) ** 0.25 : (M * L ** 3 / 12 * 10 ** D) ** 0.5; if (Math.abs(v - Math.round(v)) < 1e-4 || v < 2 || (/sin/.test(tex) && k * L < 1.6)) return null; const n = simp ? 2 * Math.ceil(v / 2) : Math.ceil(v);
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
          const kn = int(r, 11, 39), M = 10 * int(r, 1, 30), k = kn / 10; if (kn === 30 || Math.abs(kn - 20) < 1) return null; const st = Math.abs(2 - k) < 1;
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
        return ratio(`Find $\\sum_{n=1}^{\\infty} \\frac{${c}}{${f1}(${mm})}$.`, c * N, q * D, [`Partial fractions: $\\frac{${c}}{${f1}(${mm})} = ${fr(c, q)}\\left(\\frac{1}{${nn}} - \\frac{1}{${mm}}\\right)$`, `Each negative part cancels the positive part ${g === 1 ? 'of the next term' : `${g} terms later`}, so only the first ${g === 1 ? 'term survives' : `${g} positive terms survive`}`, c === q && g === 1 ? `That term is $${fr(N, D)}$.` : `$${fr(c, q)}\\left(${terms.map((t) => (t === 1 ? '1' : `\\frac{1}{${t}}`)).join('+')}\\right) = ${fr(c * N, q * D)}$`]);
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
        const k = int(r, 0, 2), D = int(r, 2, 5), c = int(r, 1, 15);
        if (k === 0) { const p = int(r, 2, 6), a = int(r, 0, 5), v = (c * 10 ** D) ** (1 / p) - a; if (Math.abs(v - Math.round(v)) < 1e-6 && D < 0) return null; const M = Math.ceil(v - 1e-9), n = M - 1; if (n < 2 || n > 5000) return null; const base = a ? `(n+${a})^{${p}}` : `n^{${p}}`; return num(`$S = \\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}${c > 1 ? `\\,${c}` : ''}}{${base}}$. By the alternating series bound, how many terms guarantee an error of at most $10^{-${D}}$? Give the smallest number.`, n, ['The error is at most the first term left out', `After $N$ terms that is $\\frac{${c}}{(N+${1 + a})^{${p}}} \\le 10^{-${D}}$, so $N + ${1 + a} \\ge ${round((c * 10 ** D) ** (1 / p), 3)}$`, `$N = ${n}$`]); }
        if (k === 1) { const a = int(r, 1, 11), b = a + int(r, 1, 11), m = int(r, 2, 3), g = gcd(a, b); if (g > 1) return null; const kk = int(r, 2, 7); return ratio(`The ratio test is applied to $\\sum \\frac{n^{${kk}}\\,(${m}n)!\\,${a}^n}{(n!)^{${m}}\\,${b}^n}$. What limit does $\\frac{a_{n+1}}{a_n}$ approach?`, m ** m * a, b, [`$\\frac{(${m}n+${m})!}{(${m}n)!} = ${Array.from({ length: m }, (_, i) => `(${m}n+${m - i})`).join('')}$, and $(n!)^{${m}}$ contributes $\\frac{1}{(n+1)^{${m}}}$`, `Together they tend to $${m}^{${m}} = ${m ** m}$; the factor $\\left(\\frac{n+1}{n}\\right)^{${kk}}$ tends to 1`, `The limit is $${m ** m} \\times \\frac{${a}}{${b}} = ${fr(m ** m * a, b)}$, so the series ${m ** m * a > b ? 'diverges' : m ** m * a < b ? 'converges' : 'needs another test'}`]); }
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
        const k = int(r, 0, 2), q = int(r, 2, 5), j = int(r, 2, 4), a = nonzero(r, -7, 7), c = int(r, 0, 4), n = q * j + c, front = c ? pw('x', c) : ''; if (n > 12) return null;
        const [tex, N, D, s] = k === 0 ? [`${front}e^{${co(a)}x^${q}}`, a ** j, fact(j), `\\frac{u^{${j}}}{${j}!}`] : k === 1 ? [`\\frac{${front || 1}}{1${sg(-a).replace(/1$/, '')}x^${q}}`, a ** j, 1, `u^{${j}}`] : [`${front}\\ln(1${sg(a).replace(/1$/, '')}x^${q})`, (-1) ** (j + 1) * a ** j, j, `${j % 2 ? '' : '-'}\\frac{u^{${j}}}{${j}}`];
        const v = fact(n) * N / D; if (!Number.isInteger(v) || Math.abs(v) > 5e8) return null;
        const h = r() < 0.5; if (!h && Math.abs(v) > 1e6) return null; if (h) return num(`Let $f(x) = ${tex}$. Then $f^{(${n})}(0) = K \\times ${n}!$. Find $K$${clean(N, D) ? '' : ' to 4 decimal places'}.`, clean(N, D) ? N / D : round(N / D, 4), [`$f^{(${n})}(0) = ${n}!$ times the coefficient of $x^{${n}}$`, `Put $u = ${co(a)}x^${q}$ in the known series. The term $${s}$ gives $x^{${q * j}}$${c ? `, and $${front}$ raises it to $x^{${n}}$` : ''}`, `$K = ${fr(N, D)}$`], clean(N, D) ? {} : { near: 0.00011 });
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
        const q = Math.round(1 / h), [N, E] = red(M[0], M[1] * fact(n + 1) * q ** (n + 1)); if ((k === 3 && r() < 0.8) || N / E * 1e6 < 20 || N / E * 1e6 > 9999) return null;
        return num(`$${tex}$ is replaced by its Taylor polynomial of degree ${n} about $x = ${k === 3 ? 0 : s}$. ${k === 3 ? `Use $|f^{(${n + 1})}| \\le ${c}$` : `Use the largest value of $|f^{(${n + 1})}|$ on the interval`} to bound the error at $x = ${round((k === 3 ? 0 : s) + h, 2)}$. The bound is $C \\times 10^{-6}$. Find $C$ to the nearest whole number.`, Math.round(N / E * 1e6), [`Lagrange: the error is at most $\\frac{M}{${n + 1}!}h^{${n + 1}}$ with $h = ${h}$`, k === 3 ? `$M = ${c}$` : `$|f^{(${n + 1})}(x)| = ${D}$, which is largest at $x = ${s}$: $M = ${fr(...M)}$`, `$\\frac{${fr(...M)}}{${fact(n + 1)}} \\times ${h}^{${n + 1}} \\approx ${(N / E).toFixed(7)}$, so $C = ${Math.round(N / E * 1e6)}$`], { near: Math.max(1, N / E * 1e6 / 200) });
      }],
    [1700, 100, (r) => {
        const k = int(r, 0, 2), D = int(r, 2, 10), q = int(r, 1, 12), p = int(r, 1, 2 * q), x = p / q, tol = 10 ** -D; if (gcd(p, q) > 1) return null;
        if (k === 0) { let n = 0; const e = Math.ceil(Math.exp(x)); while (e * x ** (n + 1) / fact(n + 1) > tol) n++; if ([n, n + 1].some((i) => Math.abs(e * x ** i / fact(i) / tol - 1) < 0.01)) return null; return num(`$e^{${fr(p, q)}}$ is estimated with the Taylor polynomial of $e^x$ about 0. Using the fact that $e^{${fr(p, q)}} < ${e}$, what is the smallest degree that Lagrange's bound guarantees is accurate to within $10^{-${D}}$?`, n, [`The bound is $\\frac{${e}}{(n+1)!}\\left(${fr(p, q)}\\right)^{n+1}$`, `Degree ${n - 1}: $${(e * x ** n / fact(n)).toExponential(1).replace('e', ' \\times 10^{')}}$, not small enough`, `Degree ${n}: $${(e * x ** (n + 1) / fact(n + 1)).toExponential(1).replace('e', ' \\times 10^{')}}$, small enough`]); }
        const sin = k === 1; let m = sin ? 1 : 0, t = 1; const pow = (i) => x ** i / fact(i); while (pow(m + 2) > tol) { m += 2; t++; } if (t < 2 || [m, m + 2].some((i) => Math.abs(pow(i) / tol - 1) < 0.01)) return null;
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
