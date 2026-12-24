// Chapter 26, deeper: what one slice contributes, moving the axis, and lengths, skins and chances as integrals.
import { clean, fr, int, nums, pick, ratio, round } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), N = (x) => round(x, 6);

export default {
  26: [
    { id: 'one-slice', name: 'What one slice contributes', lesson: 26, rungs: [
      [1200, 50, (r) => {
        const a = int(r, 0, 3), b = a + int(r, 1, 5), k = int(r, 1, 6), n = int(r, 2, 4), f = `${K(k)}x^${n}`, t = int(r, 0, 3), g = t === 1 || t === 2 ? int(r, 1, 6) : 0;
        const O = [`\\pi(${f})^2`, `\\pi\\left((${f}+${g})^2 - ${g * g}\\right)`, `2\\pi(x+${g})\\,${f}`, `2\\pi x\\,${f}`], q = I(a, b, O[t]), ax = ['the $x$-axis', `the line $y = ${-g}$`, `the line $x = ${-g}$`, 'the $y$-axis'][t];
        const W = { 0: [`2\\pi x\\,${f}`, `\\pi ${f}`, `2\\pi\\,${f}`], 1: [`\\pi(${f}+${g})^2`, `\\pi(${f}-${g})^2`, `2\\pi(x+${g})\\,${f}`], 2: [`2\\pi x\\,(${f}+${g})`, `\\pi\\left((x+${g})^2 - ${g * g}\\right)`, `\\pi(${f}+${g})^2`], 3: [`\\pi(${f})^2`, `\\pi x^2\\,${f}`, `2\\pi\\,${f}`] }[t];
        return pickQ(r, `The region under $y = ${f}$ from $x = ${a}$ to $x = ${b}$ is spun about ${ax}. Which integral gives the volume?`, `$${q}$`, W.map((w) => `$${I(a, b, w)}$`), [
          t < 2 ? 'Stand a thin strip up at $x$. The axis is horizontal, so the strip cuts straight across it and sweeps a flat disc.' : 'Stand a thin strip up at $x$. The axis is vertical, so the strip runs alongside it and sweeps a thin tube.',
          [`The radius is the height of the strip, and the area of the disc is $${O[0]}$.`, `The disc has a hole. Its outer radius is $${f}+${g}$ and its inner radius is $${g}$. Square each, then subtract.`, `The strip is at distance $x+${g}$ from the axis. Unrolled, the tube is $2\\pi(x+${g})$ long and $${f}$ high.`, `Unrolled, the tube is a slab $2\\pi x$ long and $${f}$ high.`][t], 'Multiply by the thickness $dx$ and add up.']);
      }],
      [1400, 70, (r) => {
        const h = int(r, 4, 30), B = int(r, 20, 200), c = pick(r, [0, 0, 1, 2, 3, 4]), leak = pick(r, [0, 1, 2, 3]), w = B * h + (c * h * h) / 2 - (leak * h * h) / 2; if ((!c && !leak) || leak * h >= B || c === leak) return null;
        return { kind: 'num', ask: `A load of ${B} N is pulled up ${h} m on ${c ? `a chain weighing ${c} N per metre, which is wound in at the top` : 'a light rope'}. ${leak ? `The load leaks steadily and loses ${leak} N for every metre it rises. ` : ''}How much work is done?`, answer: w, unit: 'J', steps: [
          `When the load has risen $y$ metres, ${c ? `$${h} - y$ metres of chain still hang` : 'only the load is being held'}${leak ? `, and $${leak === 1 ? '' : leak}y$ newtons have leaked away` : ''}.`, `The force then is $${B}${leak ? ` - ${K(leak)}y` : ''}${c ? ` + ${K(c)}(${h} - y)` : ''}$, and over a short rise $dy$ it does that much work times $dy$.`, `Add up from 0 to ${h}: $${B * h}${leak ? ` - ${N((leak * h * h) / 2)}` : ''}${c ? ` + ${N((c * h * h) / 2)}` : ''} = ${N(w)}$.`, 'Each part changes steadily, so its average is half its greatest value. That gives the same total without an integral.'] };
      }],
      [1550, 80, (r) => {
        const t = pick(r, [0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]), L = int(r, 1, 6), k = int(r, 1, 12), p = int(r, 0, 9), z = int(r, 2, 9), S = [['square', 1, 1, 's^2'], ['semicircle, with its diameter on the base', 1, 8, '\\frac{\\pi}{8}s^2'], [`triangle, ${z} times as high as its base`, z, 2, `\\frac12 \\times ${z}s^2`], [`rectangle, ${z} times as high as it is wide`, z, 1, `${z}s^2`]][t], n = k * k * L ** 5, d = 30, [P, Q] = [n * S[1], d * S[2]], pi = t === 1; if (P / Q > 700) return null;
        const y = `${K(k)}${p ? `(x - ${p})` : 'x'}(${p + L} - x)`, c = [K(k * k), k === 1 ? '\\frac{\\pi}{8}' : `${K((k * k) / 8 === 1 ? 1 : 0) || fr(k * k, 8)}\\pi `, (k * k * z) % 2 ? `\\frac{${k * k * z}}{2}` : K((k * k * z) / 2), K(k * k * z)][t];
        return ratio(`A solid stands on the region between $y = 0$ and $y = ${y}$. Every cut at right angles to the $x$-axis is a ${S[0]}. Its volume is ${pi ? '$K\\pi$. Find $K$.' : 'what?'}`, P, Q, [
          `The cut at $x$ stands on a segment of length $s = ${y}$, from $x = ${p}$ to $x = ${p + L}$. Its area is $${S[3]}$.`, `${p ? `Measure from the left end: $u = x - ${p}$. Then` : 'With $u = x$,'} $s = ${K(k)}u(${L} - u)$, and the volume is $${I(0, L, `${c}u^2(${L} - u)^2`, 'u')}$.`, `Multiplied out, $${I(0, L, `u^2(${L} - u)^2`, 'u')} = \\frac{${L ** 5}}{3} - \\frac{${L ** 5}}{2} + \\frac{${L ** 5}}{5} = ${fr(L ** 5, 30)}$.`, `So ${pi ? '$K = ' : 'the volume is $'}${fr(P, Q)}$. Circles play no special part in slicing. Any cut whose area you know will do.`]);
      }],
      [1650, 100, (r) => {
        const H = int(r, 2, 7), m = int(r, 1, 3), sp = int(r, 1, 4), wt = int(r, 8, 15), top = H + sp, R = `${K(m)}y`, C = wt * m * m, Y = (e) => (C * (e * H ** 3 / 3 - H ** 4 / 4)), v = Y(top); // W/pi
        const L0 = `Measure $y$ up from the tip. By similar triangles the radius of the surface at height $y$ is $${R}$.`, L1 = (s = `\\pi (${R})^2`) => `A layer of thickness $dy$ weighs $${wt} \\cdot ${s}\\,dy$ kilonewtons.`, L2 = (d) => `It has to rise $${d}$ metres.`, L3 = (x) => `Adding up from $y = 0$ to $y = ${H}$, the work is $${N(x)}\\pi$ kilojoules.`;
        if (2 * sp === H) return null; return flawQ(r, { claim: `A cone with its tip down is ${H} m deep and has radius ${m * H} m at the top. It is full of a liquid weighing ${wt} kN per cubic metre. Find the work to pump it all out through a spout ${sp} m above the rim.`, lines: [L0, L1(), L2(`${top} - y`), L3(v)], sound: 0.2, decoys: ['The layers at the bottom have no weight, so the integral must start higher', 'Work is weight times the square of the distance', 'The layers are not all lifted at the same speed', 'A cone must be cut by upright slices'], faults: [
          { at: 2, line: L2('y'), then: [L3((C * H ** 4) / 4)], why: 'That is how far the layer is from the tip, not how far it has to go', fix: `It goes from height $y$ to height $${top}$, so it rises $${top} - y$.` },
          { at: 2, line: L2(`${H} - y`), then: [L3(Y(H))], why: 'The liquid has to reach the spout, not just the rim', fix: `The spout is at height $${top}$, so the rise is $${top} - y$.` },
          { at: 1, line: L1(`\\pi (${m * H})^2`), then: [L2(`${top} - y`), L3(wt * m * m * H * H * (top * H - (H * H) / 2))], why: 'The layers are not all as wide as the top', fix: `The radius at height $y$ is $${R}$, so the layers get smaller towards the tip.` },
          { at: 3, line: L3((C * H ** 3 * top) / 3), then: [], why: 'The distance was taken as the same for every layer', fix: `The integral of $y^2(${top} - y)$ is needed, not of $${top}y^2$. The work is $${N(v)}\\pi$.` }] });
      }],
    ] },
    { id: 'moving-the-axis', name: 'Shells, centroids and the axis', lesson: '26.2', rungs: [
      [1550, 70, (r) => {
        const A = int(r, 2, 45), k = int(r, 1, 9), V = A * int(r, 1, 12), t = int(r, 0, 1), w = V + 2 * k * A;
        if (t) return { kind: 'num', ask: `A flat region to the right of the $y$-axis has area ${A}. Spun about the $y$-axis it gives a solid of volume $${V}\\pi$. What is the volume, as a multiple of $\\pi$, if it is spun about $x = ${-k}$ instead?`, answer: w, steps: [
          'Cut the region into upright strips. A strip at $x$ with area $dA$ sweeps $2\\pi x\\,dA$ about the $y$-axis.', `About $x = ${-k}$ every strip is ${k} farther away, so it sweeps $2\\pi(x + ${k})\\,dA$.`, `The extra is $2\\pi \\times ${k}$ times the whole area: $${2 * k * A}\\pi$.`, `So the volume is $${V}\\pi + ${2 * k * A}\\pi = ${w}\\pi$. The shape of the region did not matter.`] };
        const d = V / A / 2; return { kind: 'num', ask: `A flat region to the right of the $y$-axis has area ${A}. Spun about the $y$-axis it gives a solid of volume $${V}\\pi$. How far is its centroid from the axis?`, answer: d, steps: ['A strip at $x$ with area $dA$ sweeps the volume $2\\pi x\\,dA$.', `Adding up gives $2\\pi$ times $\\int x\\,dA$, and $\\int x\\,dA$ is the average of $x$ times the area.`, `So $${V}\\pi = 2\\pi \\bar x \\times ${A}$, and $\\bar x = ${d}$.`, 'This is Pappus: volume is area times the distance its centroid travels.'] };
      }],
      [1750, 100, (r) => {
        const A = int(r, 2, 24), L = int(r, 3, 12), s = int(r, 1, 2 * L - 1), V0 = A * s, V1 = A * (2 * L - s), x = s / 2;
        return nums(`A flat region lies between the lines $x = 0$ and $x = ${L}$. Spun about $x = 0$ it gives the volume $${V0}\\pi$. Spun about $x = ${L}$ it gives $${V1}\\pi$. Find its area, and the distance of its centroid from $x = 0$.`, [['Area', A], ['Distance', x]], [
          `A strip at $x$ is $x$ from one line and $${L} - x$ from the other. Together its two tubes have $2\\pi(x + ${L} - x)\\,dA = 2\\pi \\times ${L}\\,dA$, whatever $x$ is.`, `So the two volumes add up to $${2 * L}\\pi A$: $${V0 + V1} = ${2 * L}A$, and $A = ${A}$.`, `The first volume is $2\\pi \\bar x A = ${2 * A}\\bar x\\,\\pi$, so $\\bar x = \\frac{${V0}}{${2 * A}} = ${x}$.`]);
      }],
      [1900, 120, (r) => {
        const b = int(r, 1, 30), h = int(r, 1, 60);
        return orderQ(`$f$ falls from $f(0) = ${h}$ to $f(${b}) = 0$, and $g$ is its inverse. Then shells and discs agree: $${I(0, b, '2\\pi x f(x)')} = ${I(0, h, '\\pi g(y)^2', 'y')}$.`, [`In the shell integral take $u = f(x)$ and $dv = 2\\pi x\\,dx$, so $v = \\pi x^2$.`, `The boundary term $\\pi x^2 f(x)$ is 0 at both ends: $x = 0$ at one, and $f(${b}) = 0$ at the other.`, `So the shell volume is $-${I(0, b, "\\pi x^2 f'(x)")}$.`, `Now put $y = f(x)$, so $f'(x)\\,dx = dy$ and $x = g(y)$. The limits become $${h}$ and 0, in that order.`, `The minus sign turns the limits round, and what is left is $${I(0, h, '\\pi g(y)^2', 'y')}$: a stack of discs of radius $g(y)$.`], ['Cutting the same solid along the axis or across it gives one volume. By parts is the algebra of cutting it the other way.', '$f$ needs a continuous derivative for this argument.']);
      }],
    ] },
    { id: 'lengths-and-chances', name: 'Lengths, skins and densities', lesson: '26.1', rungs: [
      [1350, 60, (r) => {
        const R = int(r, 2, 40), w = int(r, 1, R), t = r() < 0.85, k = pick(r, [2, 3, 4, 5, 10]), o = int(r, 0, R - w);
        if (t) return { kind: 'num', ask: `A ball has radius ${R} cm. Two parallel planes cut it, ${o} cm and ${o + w} cm from the centre, on the same side. The curved surface between them has area $K\\pi$ cm². Find $K$.`, answer: 2 * R * w, steps: [`At distance $x$ from the centre the band has radius $\\sqrt{${R * R} - x^2}$.`, `Its slant width is $\\frac{${R}}{\\sqrt{${R * R} - x^2}}\\,dx$: near the pole the bands are smaller but more tilted.`, `The roots cancel: each band has area $2\\pi \\times ${R}\\,dx$, wherever it is.`, `So $K = 2 \\times ${R} \\times ${w} = ${2 * R * w}$. Only the distance between the planes counts.`] };
        if (R * 2 % k) return null; return { kind: 'num', ask: `A loaf is a perfect ball of radius ${R * 10} mm. It is cut into ${k} slices of equal thickness. What fraction of the crust does the end slice get? Give a decimal.`, answer: N(1 / k), ...(k === 3 && { near: 0.01 }), steps: ['Take a thin slice at distance $x$ from the centre. Its rim has radius $\\sqrt{R^2 - x^2}$ and slant width $\\frac{R}{\\sqrt{R^2 - x^2}}\\,dx$.', 'Multiply: the crust of the slice is $2\\pi R\\,dx$. The position $x$ has cancelled.', `So equal thickness means equal crust, and each slice gets $\\frac{1}{${k}}$.`] };
      }],
      [1500, 70, (r) => {
        const q = pick(r, [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2]), a = int(r, 1, 12), n = pick(r, [2, 3]), t = int(r, 0, 2), v = [q ** n, q, 1 - q ** n][t], who = pick(r, ['a call', 'a bus', 'a customer', 'a particle']);
        return { kind: 'num', ask: `The waiting time for ${who} has the density $\\lambda e^{-\\lambda t}$ for some $\\lambda$. The chance of waiting more than ${a} minutes is ${q}. ${[`What is the chance of waiting more than ${n * a} minutes?`, `You have already waited ${n * a} minutes. What is the chance of waiting more than ${a} more?`, `What is the chance of waiting less than ${n * a} minutes?`][t]}`, answer: N(v), ...(Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-9 && { near: 0.001 }), steps: [
          'The chance of waiting more than $t$ is $\\int_t^\\infty \\lambda e^{-\\lambda s}\\,ds = e^{-\\lambda t}$.', `So $e^{-${a === 1 ? '' : a}\\lambda} = ${q}$, and there is no need to find $\\lambda$.`, t === 1 ? `The chance of more than $${n * a} + ${a}$, out of the cases with more than $${n * a}$, is $\\frac{e^{-${(n + 1) * a}\\lambda}}{e^{-${n * a}\\lambda}} = e^{-${a === 1 ? '' : a}\\lambda} = ${q}$.` : `$e^{-${n * a}\\lambda} = ${q}^${n} = ${N(q ** n)}$${t === 2 ? `, and the rest is $${N(v)}$` : ''}.`, ...(t === 1 ? ['The time already waited makes no difference. Only the exponential density does this.'] : [])] };
      }],
      [1650, 100, (r) => {
        const n = int(r, 2, 4), c = int(r, 1, 5), b = int(r, 2, 3), m = 4 * c, [p, d] = [c * m * (n - 1) * (b ** (n + 1) - 1) * b ** (n - 1) + (n + 1) * (b ** (n - 1) - 1), (n + 1) * m * (n - 1) * b ** (n - 1)], s = int(r, 0, 60); if (p / d > 150 || d > 1500) return null;
        return ratio(`Find the length of $y = ${c === n + 1 ? `x^{${n + 1}}` : `\\frac{${K(c)}x^{${n + 1}}}{${n + 1}}`} + \\frac{1}{${m * (n - 1)}${n === 2 ? 'x' : `x^{${n - 1}}`}}${s ? ` + ${s}` : ''}$ from $x = 1$ to $x = ${b}$.`, p, d, [
          `$y' = ${K(c)}x^{${n}} - \\frac{1}{${m}x^{${n}}}$.`, `Squaring gives $${K(c * c)}x^{${2 * n}} - \\frac12 + \\frac{1}{${m * m}x^{${2 * n}}}$. Adding 1 turns $-\\frac12$ into $+\\frac12$.`, `That is again a square: $1 + (y')^2 = \\left(${K(c)}x^{${n}} + \\frac{1}{${m}x^{${n}}}\\right)^2$.`, `So the length is $\\left[\\frac{${K(c)}x^{${n + 1}}}{${n + 1}} - \\frac{1}{${m * (n - 1)}x^{${n - 1}}}\\right]_1^{${b}} = ${fr(p, d)}$.`, 'This only works because the curve was built for it. For most curves the root stays, and the length has to be found numerically.']);
      }],
      [1800, 100, (r) => {
        const a = int(r, 2, 200), n = int(r, 1, 6), t = int(r, 0, 1), v = t ? a / (n + 1) : (a * n) / (n + 1); if (!clean(t ? a : a * n, n + 1)) return null; const y = n === 1 ? '' : `^${n}`;
        return { kind: 'num', ask: t ? `A lamp lasts at most ${a} months. The chance that it lasts longer than $t$ months is $\\left(1 - \\frac{t}{${a}}\\right)${y}$. How long does it last on average?` : `A lamp lasts at most ${a} months. The chance that it lasts less than $t$ months is $\\left(\\frac{t}{${a}}\\right)${y}$. How long does it last on average?`, answer: N(v), ...(Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 && { near: 0.005 }), steps: [
          `Let $S(t)$ be the chance of lasting longer than $t$. The density is $-S'(t)$, so the average is $-\\int_0^{${a}} t\\,S'(t)\\,dt$.`, `By parts this is $-\\left[t\\,S(t)\\right]_0^{${a}} + \\int_0^{${a}} S(t)\\,dt$. The first part is 0, because $S(${a}) = 0$.`, `So the average life is the area under $S$: $${t ? I(0, a, `\\left(1 - \\frac{t}{${a}}\\right)${y}`, 't') : I(0, a, `\\left(1 - \\left(\\frac{t}{${a}}\\right)${y}\\right)`, 't')} = ${N(v)}$.`, 'Each month counts with the share of lamps still burning in it.'] };
      }],
      [1900, 120, (r) => {
        const a = int(r, 2, 9), m = int(r, 1, 4), n = int(r, 1, 2), B = (p, q) => { let f = 1; for (let i = 1; i <= q; i++) f *= i / (p + i); return f / (p + q + 1); }, mean = (a * (m + 1)) / (m + n + 2), up = Math.round((1 / B(m, n)) * 1e6) / 1e6; if (!Number.isInteger(up)) return null;
        const sh = int(r, 0, 25), X = sh ? `(x-${sh})` : 'x', f = `c${X}${m > 1 ? `^${m}` : ''}(${a + sh} - x)${n > 1 ? `^${n}` : ''}`, D = a ** (m + n + 1); return nums(`A density is $${f}$ for $${sh} \\le x \\le ${a + sh}$ and 0 elsewhere. Then $c = \\frac{A}{${D}}$. Find $A$, and the average value of $x$ to 2 decimal places.`, [['A', up], ['Average', mean + sh, 0.01]], [
          `Put $x = ${sh ? `${sh} + ` : ''}${K(a)}s$, so $s$ goes from 0 to 1. The total chance is $c \\times ${D}\\int_0^1 s^{${m}}(1 - s)^{${n}}\\,ds = 1$.`, `That integral is $\\frac{1}{${up}}$, so $A = ${up}$.`, `The average of $s$ is $${up}\\int_0^1 s^{${m + 1}}(1 - s)^{${n}}\\,ds = ${fr(m + 1, m + n + 2)}$.`, `So the average of $x$ is $${sh ? `${sh} + ` : ''}${a} \\times ${fr(m + 1, m + n + 2)} \\approx ${round(mean + sh, 2)}$. ${m === n ? 'The density is symmetric, so this is simply the middle.' : 'The higher power pushes the balance point away from the end where it makes the density small.'}`]);
      }],
    ] },
  ],
};
