// Chapter 22, deeper: what u must account for, leftover x, folded intervals and mirrored integrals.
import { fr, int, nonzero, nums, bare, par, pick, plus, ratio, round, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), A = Math.abs, N = (x) => round(x, 6);
const OUT = [(u) => `e^{${u}}`, (u) => `\\cos(${u})`, (u) => `(${u})^{7}`, (u) => `\\sqrt{${u}}`, (u) => `\\sin(${u})`, (u) => `\\frac{1}{(${u})^2}`], INU = ['e^u', '\\cos u', 'u^7', '\\sqrt{u}', '\\sin u', '\\frac{1}{u^2}'];

export default {
  22: [
    { id: 'choose-u', name: 'What u has to account for', lesson: 22, rungs: [
      [1200, 50, (r) => {
        const n = int(r, 2, 4), a = int(r, 1, 6), b = int(r, 1, 9), k = int(r, 1, 12), g = int(r, 0, 5), left = r() < 0.25, m = left ? n : n - 1, u = plus(term(a, `x^${n}`), term(b)), c = fr(k, n * a), xm = m === 1 ? 'x' : `x^${m}`; if (k === n * a || k === (n * a) ** 2) return null;
        const it = (q) => `$${q === '1' ? '' : q}\\int ${INU[g]}\\,du$`;
        return pickQ(r, `Put $u = ${u}$ in $\\int ${K(k)}${xm}\\,${OUT[g](u)}\\,dx$. What does it become?`, left ? 'A factor of $x$ is left over, so it is not yet an integral in $u$' : it(c), left ? [it(c), it(`${k}`), it(`${k * n * a}`)] : ['A factor of $x$ is left over, so it is not yet an integral in $u$', it(`${k}`), it(`${k * n * a}`)], [
          `$du = ${n * a}${n === 2 ? 'x' : `x^${n - 1}`}\\,dx$, so $${n === 2 ? 'x' : `x^${n - 1}`}\\,dx = \\frac{1}{${n * a}}\\,du$.`,
          left ? `The integrand holds $${xm}$, one power more than $du$ can use up.` : `The integrand holds exactly that power, times $${k}$. The constant is $${k} \\times \\frac{1}{${n * a}} = ${c}$.`,
          left ? 'A constant could be put right by a number in front. A factor of $x$ cannot, because it is not the same number all along the interval.' : 'Only the constant had to be adjusted, and constants may cross the integral sign.']);
      }],
      [1450, 80, (r) => {
        const t = int(r, 0, 3), J = {}; let ends, back, uu, how, mul;
        const p = int(r, 1, 3), q = p + int(r, 1, 3), c = t === 3 ? nonzero(r, -4, 6) : int(r, 1, 6), k = int(r, 2, 5), W = (x) => { if (J[x] === undefined) J[x] = int(r, -9, 9) * 2; return J[x]; };
        if (t === 0) { ends = [p * p + c, q * q + c]; back = I(p, q, `x f(x^2+${c})`); uu = `x^2+${c}`; how = '$x\\,dx = \\frac12\\,du$'; mul = 0.5; }
        else if (t === 1) { ends = [p, q]; back = I(p * p, q * q, '\\frac{f(\\sqrt x)}{\\sqrt x}'); uu = '\\sqrt x'; how = '$\\frac{dx}{\\sqrt x} = 2\\,du$'; mul = 2; }
        else if (t === 2) { ends = [q, p]; back = I(fr(1, q), fr(1, p), '\\frac{1}{x^2} f\\left(\\frac1x\\right)'); uu = '\\frac1x'; how = '$\\frac{dx}{x^2} = -du$'; mul = -1; }
        else { ends = [k * p + c, k * q + c]; back = I(p, q, `f(${k}${bare(-c)})`); if (ends[0] < 0) return null; uu = `${k}${bare(-c)}`; how = `$dx = \\frac{1}{${k}}\\,du$`; mul = 1 / k; }
        [p, q, ...ends].forEach(W); if (t === 1) { W(p * p); W(q * q); } if (Object.keys(J).length < 3) W(q + 9); const v = mul * (J[ends[1]] - J[ends[0]]); if (!v || !Number.isInteger(N(v))) return null;
        const tab = Object.keys(J).map(Number).sort((a, b) => a - b).map((x) => `$J(${x}) = ${J[x]}$`);
        return { kind: 'num', ask: `$J(t) = ${I(0, 't', 'f(u)', 'u')}$, with ${tab.slice(0, -1).join(', ')} and ${tab.at(-1)}. Find $${back}$.`, answer: N(v), steps: [
          `Put $u = ${uu}$. Then ${how}.`, `The limits move with it, to $u = ${ends[0]}$ and $u = ${ends[1]}$${ends[0] > ends[1] ? ', in that order: as $x$ goes up, $u$ goes down' : ''}.`, `So the integral is $${mul === 0.5 ? '\\frac12' : t === 3 ? fr(1, k) : K(mul)}(J(${ends[1]}) - J(${ends[0]})) = ${mul === 0.5 ? '\\frac12' : t === 3 ? fr(1, k) : K(mul)}(${J[ends[1]]} - ${par(J[ends[0]])}) = ${N(v)}$.`] };
      }],
      [1600, 90, (r) => {
        const a = int(r, -20, 20), b = a + int(r, 1, 60), s = a + b, S = s ? `${s} - x` : '-x', f = `f(${S})`;
        return orderQ(`For every continuous $f$, $${I(a, b, f)} = ${I(a, b, 'f(x)')}$.`, [`In the left integral put $u = ${S}$. Then $${f} = f(u)$ and $dx = -du$.`, `At $x = ${a}$ we get $u = ${b}$, and at $x = ${b}$ we get $u = ${a}$. The limits arrive in reverse order.`, `So the left side is $-${I(b, a, 'f(u)', 'u')}$.`, `Swapping the limits changes the sign, so this is $${I(a, b, 'f(u)', 'u')}$.`, `The letter used inside does not matter, so this is $${I(a, b, 'f(x)')}$.`], ['Two minus signs cancel: one from $du$, one from the reversed limits.', 'In a picture, the graph is reflected in the middle of the interval, and a reflection does not change area.']);
      }],
      [1750, 110, (r) => {
        const p = int(r, 0, 3), q = p + int(r, 1, 2), c = nonzero(r, -7, 9), m = int(r, 1, 2), [B, C] = [p * p + c, q * q + c], um = m === 1 ? 'u' : `u^${m}`, um1 = `u^${m + 1}`, D = 2 * (m + 1) * (m + 2);
        const F = (x, cc = c) => 2 * ((m + 1) * x ** (m + 2) - cc * (m + 2) * x ** (m + 1)) / 2, val = (lo, hi, cc, k = 1) => fr(k * (F(hi, cc) - F(lo, cc)), D), G = (x) => x ** (m + 1), poly = (cc) => `(${um1}${term(-cc, um).replace(/^(?!-)/, '+')})`, U = `x^2${bare(-c).slice(1)}`, V = val(B, C, c); if (q > 3 && m > 1) return null; if (val(B, C, -c) === V || val(p, q, c) === V || val(B, C, c, 2) === V) return null;
        const g = (cc) => `(u${bare(cc, '')})${um}`, lim = `The limits $x = ${p}$ and $x = ${q}$ become $u = ${B}$ and $u = ${C}$.`, l1 = (cc) => `So $x^3(${U})${m > 1 ? `^${m}` : ''}\\,dx = \\frac12 ${g(cc)}\\,du$.`, end = (cc, lo, hi, h = '\\frac12', k = 1) => `The integral is $${h}\\int_{${lo}}^{${hi}} ${poly(cc)}\\,du = ${val(lo, hi, cc, k)}$.`;
        const L0 = `Put $u = ${U}$. Then $x\\,dx = \\frac12\\,du$, and $x^2 = ${bare(c, 'u')}$.`;
        return flawQ(r, { claim: `$${I(p, q, `x^3(${U})${m > 1 ? `^${m}` : ''}`)}$, by substitution.`, lines: [L0, l1(c), lim, end(c, B, C)], sound: 0.2, decoys: ['The function $x^2$ is not one-to-one, so $u$ cannot be used here', 'The limits may be changed only when $u$ is linear', 'The substitution needs $x^3$ to be the derivative of $u$', 'A power of $u$ cannot be multiplied out inside an integral', 'The new variable must be positive', 'A product cannot be integrated', 'The function must be split into partial fractions before a substitution can be made'], faults: [
          { at: 0, line: `Put $u = ${U}$. Then $x\\,dx = \\frac12\\,du$, and $x^2 = ${bare(-c, 'u')}$.`, then: [l1(-c), lim, end(-c, B, C)], why: '$x^2$ was solved for with the wrong sign', fix: `From $u = ${U}$, $x^2 = ${bare(c, 'u')}$.` },
          { at: 1, line: `There is a factor $x^2$ which $du$ does not use up, so it goes in front: $\\frac{x^2}{2}\\int ${um}\\,du$.`, then: [lim, `Putting in both ends, with $x$ and $u$ together, gives $${fr(q * q * G(C) - p * p * G(B), 2 * (m + 1))}$.`], why: 'Only a constant may be taken outside the integral sign, and $x^2$ varies', fix: `Write the leftover $x^2$ as $${bare(c, 'u')}$ and keep it inside.` },
          { at: 2, line: `The interval has not changed, so the limits stay $${p}$ and $${q}$.`, then: [end(c, p, q)], why: 'The limits are still values of $x$, but the variable is now $u$', fix: `They must become $u = ${B}$ and $u = ${C}$.` },
          { at: 3, line: end(c, B, C, '', 2), then: [], why: 'The factor of one half has been dropped', fix: `With it, the value is $${V}$.` }] });
      }],
      [1850, 110, (r) => {
        const a = int(r, -9, 9), b = a + int(r, 1, 9), p = int(r, -9, 9), q = p + int(r, 1, 9);
        return orderQ(`$g$ is increasing on $[${a}, ${b}]$, $g'$ and $f$ are continuous, $g(${a}) = ${p}$ and $g(${b}) = ${q}$. Then $${I(a, b, "f(g(x))\\,g'(x)")} = ${I(p, q, 'f(u)', 'u')}$. Use sums only.`, [`Cut $[${a}, ${b}]$ at points $x_0 < \\dots < x_n$. Since $g$ increases, the points $u_k = g(x_k)$ cut $[${p}, ${q}]$, in the same order.`, "By the Mean Value Theorem, each new width is $u_k - u_{k-1} = g'(c_k)(x_k - x_{k-1})$ for some $c_k$ between.", "Take the heights at $u = g(c_k)$. The sum on the $u$-axis is $\\sum f(g(c_k))(u_k - u_{k-1})$, which equals $\\sum f(g(c_k))\\,g'(c_k)(x_k - x_{k-1})$.", `The last expression is also a sum for $f(g(x))\\,g'(x)$ on $[${a}, ${b}]$. One number serves both integrals.`, `Let the $x$-widths shrink. The $u$-widths shrink too, because $g$ is continuous, so the same numbers tend to both integrals.`], ["Each strip is stretched sideways by $g'$, and this is paid for by the factor $g'$ in the height.", 'So $du = g\'(x)\\,dx$ is a rule about widths, not a cancelled fraction.']);
      }],
    ] },
    { id: 'leftovers', name: 'Leftover x, roots and squares', lesson: 22, rungs: [
      [1400, 80, (r) => {
        const c = nonzero(r, -9, 12), p = int(r, 1, 4), q = p + int(r, 1, 4), k = int(r, 1, 5), v = 2 * k * (q ** 3 - p ** 3) - 6 * k * c * (q - p);
        return { kind: 'num', ask: `Find $${I(p * p - c, q * q - c, `\\frac{${3 * k}x}{\\sqrt{${bare(-c)}}}`)}$.`, answer: v, steps: [
          `Name the root: $u = \\sqrt{${bare(-c)}}$, so $x = u^2${term(-c).replace(/^(?!-)/, '+')}$ and $dx = 2u\\,du$.`, `The $u$ below cancels the $u$ in $dx$: the integrand is $${3 * k} \\cdot 2(u^2${term(-c).replace(/^(?!-)/, '+')})$.`, `The limits become $u = ${p}$ and $u = ${q}$.`, `$${I(p, q, `(${6 * k}u^2${term(-6 * k * c).replace(/^(?!-)/, '+')})`, 'u')} = ${2 * k * (q ** 3 - p ** 3)} ${c < 0 ? '+' : '-'} ${A(6 * k * c * (q - p))} = ${v}$.`] };
      }],
    [1600, 110, (r) => {
        const a = int(r, 1, 8), t = int(r, 1, 8), k = a * t, m = int(r, 1, 9), cube = r() < 0.4; if (cube && (m * 3 * k * k) % 2) return null; const C = t + 1, [P, Q] = cube ? [3 * m * (k * k / 2 - a * k), 3 * m * a * a] : [2 * m * k, -2 * m * a], root = cube ? '\\sqrt[3]{x}' : '\\sqrt{x}';
        return nums(`$${I(0, cube ? k ** 3 : k * k, `\\frac{${m}}{${a} + ${root}}`)} = A + B\\ln ${C}$, with $A$ and $B$ whole numbers. Find them.`, [['A', P], ['B', Q]], cube ? [
          `Put $u = \\sqrt[3]{x}$, so $x = u^3$ and $dx = 3u^2\\,du$. The limits become 0 and $${k}$.`, `The integrand is $\\frac{${3 * m}u^2}{u + ${a}}$. Divide: $\\frac{u^2}{u + ${a}} = u - ${a} + \\frac{${a * a}}{u + ${a}}$.`, `So the value is $${3 * m}\\left[\\frac{u^2}{2} - ${K(a)}u + ${K(a * a)}\\ln(u + ${a})\\right]_0^{${k}}$.`, `The logarithms give $\\ln \\frac{${a + k}}{${a}} = \\ln ${C}$, so $A = ${P}$ and $B = ${Q}$.`] : [
          `Put $u = \\sqrt{x}$, so $x = u^2$ and $dx = 2u\\,du$. The limits become 0 and $${k}$.`, `The integrand is $\\frac{${2 * m}u}{u + ${a}}$. Split off a whole copy of the bottom: $\\frac{u}{u + ${a}} = 1 - \\frac{${a}}{u + ${a}}$.`, `So the value is $${2 * m}\\left[u - ${K(a)}\\ln(u + ${a})\\right]_0^{${k}}$.`, `The logarithms give $\\ln \\frac{${a + k}}{${a}} = \\ln ${C}$, so $A = ${P}$ and $B = ${Q}$.`]);
      }],
      [1700, 100, (r) => {
        const p = nonzero(r, -9, 9), s = int(r, 1, 7), k = int(r, 1, 9), w = int(r, 0, 2), [lo, hi, n] = [[p, p + s, 1], [p - s, p, 1], [p - s, p + s, 2]][w];
        return ratio(`$${I(lo, hi, `\\frac{${k}}{x^2${term(-2 * p, 'x').replace(/^(?!-)/, '+')}+${p * p + s * s}}`)} = K\\pi$. Find $K$.`, k * n, 4 * s, [
          `Complete the square: the bottom is $(${bare(p)})^2 + ${s * s}$.`, `Put $${bare(p)} = ${s === 1 ? 'u' : `${s}u`}$. The bottom becomes ${s === 1 ? '$u^2 + 1$' : `$${s * s}(u^2 + 1)$ and $dx = ${s}\\,du$`}, so the integral is $${fr(k, s).replace(/^1$/, '')}\\int \\frac{du}{u^2 + 1}$.`, `The limits become $u = ${(lo - p) / s}$ and $u = ${(hi - p) / s}$, where $\\arctan$ is $${['0', '-\\frac{\\pi}{4}', '-\\frac{\\pi}{4}'][w]}$ and $${['\\frac{\\pi}{4}', '0', '\\frac{\\pi}{4}'][w]}$.`, `The value is $${fr(k, s)} \\times \\frac{\\pi}{${n === 2 ? 2 : 4}} = ${fr(k * n, 4 * s)}\\pi$.`]);
      }],
    ] },
    { id: 'folds-and-mirrors', name: 'Folded and mirrored intervals', lesson: '22.1', rungs: [
      [1500, 80, (r) => {
        const a = int(r, 1, 9), b = int(r, 1, 9), odd = r() < 0.4, k = 2 * int(r, 1, 9); if (a === b) return null; const h = k === 2 ? '' : k / 2, f = odd ? 'u' : '\\sqrt u', J = (lo, hi) => `\\int_{${lo}}^{${hi}} ${f}\\,du`;
        const one = `$${h}${J(a * a, b * b)}$`, two = `$${h}${J(0, a * a)} + ${h}${J(0, b * b)}$`, dbl = `$${k}${J(0, b * b)}$`, naive = `$${h}${J(-a, b)}$`, minus = `$${h}${J(0, a * a)} - ${h}${J(0, b * b)}$`;
        return pickQ(r, `Rewrite $${I(-a, b, odd ? `${k}x^3` : `${k}x^2`)}$ with $u = x^2$.`, odd ? one : two, [odd ? two : one, minus, r() < 0.5 ? dbl : naive], [
          `$x\\,dx = \\frac12\\,du$, so ${odd ? `$${k}x^3\\,dx = ${h}u\\,du$. The leftover $x^2$ is $u$, whatever the sign of $x$` : `$${k}x^2\\,dx = ${h}x\\,du$, and the leftover $x$ must be written in terms of $u$`}.`,
          odd ? 'So one formula holds along the whole interval, and only the ends matter.' : 'To the right of 0, $x = \\sqrt u$. To the left, $x = -\\sqrt u$. One formula cannot serve both, so split at 0.',
          odd ? `As $x$ goes from $${-a}$ to $${b}$, $u$ starts at $${a * a}$ and ends at $${b * b}$. The trip down to 0 and back cancels.` : `On the left $u$ runs from $${a * a}$ down to 0. That minus sign and the one in $-\\sqrt u$ cancel, so both parts are positive.`,
          odd ? 'The integrand is odd, so the pieces on the two sides of 0 do have opposite signs.' : 'It must be so: the integrand is never negative, and neither part can take away from the other.']);
      }],
      [1650, 80, (r) => {
        const p = int(r, 0, 12), q = p + int(r, 1, 12), s = p + q, g = int(r, 0, 4), k = int(r, 1, 6), n = int(r, 2, 9), S = `${s} - x`, F = [(x) => `\\sqrt{${x}}`, (x) => `e^{${x === 'x' ? 'x' : S}}`, (x) => (x === 'x' ? `x^${n}` : `(${x})^${n}`), (x) => `\\ln(${x === 'x' ? 'x + 2' : `${s + 2} - x`})`, (x) => (x === 'x' ? `${n}^x` : `${n}^{${x}}`)][g], top = r() < 0.6, dot = g === 4 && k > 1 ? ' \\cdot ' : '', [f, h] = [F('x'), F(S)], v = (k * (q - p)) / 2;
        return { kind: 'num', ask: `Find $${I(p, q, `\\frac{${K(k)}${dot}${top ? f : h}}{${f} + ${h}}`)}$.`, answer: v, steps: [
          `Reflect in the middle of the interval: replace $x$ by $${S}$. The limits swap, and so does the sign, so the value $I$ does not change.`, `The bottom is unchanged, and the top becomes $${K(k)}${dot}${top ? h : f}$.`, `Add the two forms. The integrand is now $${k}$ everywhere, so $2I = ${k} \\times ${q - p} = ${k * (q - p)}$.`, `$I = ${v}$. No antiderivative was needed.`] };
      }],
      [1750, 100, (r) => {
        const p = int(r, -6, 6), q = p + int(r, 1, 9), s = p + q, J = nonzero(r, -9, 9) * 2, m = nonzero(r, -5, 5), c = int(r, -9, 9), v = (m * s / 2 + c) * J;
        return { kind: 'num', ask: `$f$ is continuous, $f(${s ? `${s} - x` : '-x'}) = f(x)$ for every $x$, and $${I(p, q, 'f(x)')} = ${J}$. Find $${I(p, q, `${c ? `(${plus(term(m, 'x'), term(c))})` : term(m, 'x')} f(x)`)}$.`, answer: v, steps: [
          `The rule for $f$ says that its graph is symmetric about $x = ${s / 2}$, the middle of the interval.`, `Reflect in the middle: $${I(p, q, 'x f(x)')} = ${I(p, q, `(${s ? `${s} - x` : '-x'}) f(x)`)}$. So twice this integral is $${s} \\times ${par(J)}$, and the integral is $${(s * J) / 2}$.`, `In effect $x$ is replaced by its middle value $${s / 2}$.`, `The answer is $${m} \\times ${par((s * J) / 2)} + ${par(c)} \\times ${par(J)} = ${v}$.`] };
      }],
      [1850, 110, (r) => {
        const a = int(r, 1, 4), k = int(r, 1, 6), c = int(r, 0, 9), n = pick(r, [2, 4]), base = pick(r, ['e', '2', '3', '5']), odd = pick(r, ['x', 'x^3', '\\sin x', 'x^5', '\\arctan x']), v = (k * a ** (n + 1)) + c * a, P = plus(term((n + 1) * k, `x^${n}`), term(c));
        return { kind: 'num', ask: `Find $${I(-a, a, `\\frac{${P}}{1 + ${base}^{${odd}}}`)}$.`, answer: v, steps: [
          `Replace $x$ by $-x$. The interval and the top stay the same, and the bottom becomes $1 + ${base}^{-${odd}}$, since $${odd}$ is odd.`, `$\\frac{1}{1 + w} + \\frac{1}{1 + 1/w} = \\frac{1}{1 + w} + \\frac{w}{w + 1} = 1$, with $w = ${base}^{${odd}}$.`, `So the two forms add up to $${I(-a, a, c ? `(${P})` : P)}$, and each is half of that.`, `Half of it is $${I(0, a, c ? `(${P})` : P)} = ${v}$.`] };
      }],
      [2000, 130, (r) => {
        const n = int(r, 2, 40), k = int(r, 1, 24), w = int(r, 0, 2), [A1, n1, d1, hi, lo] = [['\\sqrt3', 1, 12, '\\frac{\\pi}{3}', '\\frac{\\pi}{6}'], ['(1+\\sqrt2)', 1, 8, '\\frac{3\\pi}{8}', '\\frac{\\pi}{8}'], ['(2+\\sqrt3)', 1, 6, '\\frac{5\\pi}{12}', '\\frac{\\pi}{12}']][w], a = A1.replace(/[()]/g, '');
        return ratio(`$\\int_{1/a}^{a} \\frac{${k}}{(1 + x^2)(1 + x^{${n}})}\\,dx = K\\pi$, where $a = ${a}$ and $\\arctan a = ${hi}$. Find $K$.`, k * n1, d1, [
          'The limits are each other\'s reciprocals, so try $x = \\frac1u$, $dx = -\\frac{du}{u^2}$. The limits swap, which uses up the minus sign.', `$\\frac{1}{(1 + u^{-2})(1 + u^{-${n}})} \\cdot \\frac{1}{u^2} = \\frac{u^{${n}}}{(1 + u^2)(1 + u^{${n}})}$.`, `Add this form to the first one: the factor $1 + x^{${n}}$ cancels, so $2I = \\int_{1/a}^{a} \\frac{${k}}{1 + x^2}\\,dx$.`, `$\\arctan \\frac1a = \\frac{\\pi}{2} - ${hi} = ${lo}$, so $2I = ${k}\\left(${hi} - ${lo}\\right) = ${fr(2 * k * n1, d1)}\\pi$.`, `$K = ${fr(k * n1, d1)}$. The power $${n}$ never mattered.`]);
      }],
    ] },
  ],
};
