// The top of the book, 2000 to 2300: one or two hard problems for the late chapters, each with the step that needs care.
import { clean, fr, gcd, inOrder, int, nonzero, nums, pick, pw, ratio, term } from './lib.js';
import { join, orderQ, pickQ, times, xm } from './dk.js';

const over = (n, d) => (n % d ? fr(n, d) : `${n / d}`), one = (k, s) => (k === 1 ? s : `${k}${s}`);

// ---------- Chapter 15: what a derivative cannot do
const whichIsSlope = (r) => {
  const c = int(r, -9, 9), v = int(r, -9, 9), k = int(r, 1, 8), s = nonzero(r, -5, 5), t = nonzero(r, -9, 9), u = c ? `(${xm(c)})` : 'x', b = xm(c), V = v ? (v < 0 ? ` - ${-v}` : ` + ${v}`) : '', wild = `${one(k, '')}\\left(2${u}\\sin\\frac{1}{${b}} - \\cos\\frac{1}{${b}}\\right)${V}`;
  const osc = (w) => `$g(x)$, with the value $${w}$ at $${c}$`, kink = `$${k === 1 ? '' : k}|${b}|${V}$, with the value $${v}$ at $${c}$`, step = `$${v}$ for $x < ${c}$, and $${v + t}$ for $x \\ge ${c}$`, spike = `$${times(t, `${u}^2`)}${V}$, with the value $${v + s}$ at $${c}$`, calm = r() < 0.5;
  return pickQ(r, `Let $g(x) = ${wild}$ for $x \\ne ${c}$. Only one of these functions is the derivative of some function on the whole line. Which?`,calm ? kink : osc(v), [osc(v + s), step, spike], [
    'A derivative may be discontinuous, but it takes every value between any two of its values. The step leaves values out, so it is no derivative.', `Next look at $${c}$. If $F' = f$, then $\\frac{F(x) - F(${c})}{${b}}$, which is the average of $f$ between $${c}$ and $x$, must tend to $f(${c})$.`,
    `For the function with the square the average tends to $${v}$, not to $${v + s}$.`, `$g$ is the slope of $${k === 1 ? '' : k}${u}^2\\sin\\frac{1}{${b}}${v ? `${v < 0 ? ' - ' : ' + '}${times(Math.abs(v), u)}` : ''}$. At $${c}$ that function has the slope $${v}$, because the square squeezes the swings away. So the value there must be $${v}$${calm ? `, not $${v + s}$` : ''}.`,
    calm ? 'The one with the corner is continuous. So the area under it up to $x$ is a function with this derivative.' : `With the value $${v}$ it is a true derivative, though it has no limit at $${c}$.`]);
};
const betweenSlopes = (r) => {
  const a = int(r, -9, 9), b = a + int(r, 1, 9), [p, m, q] = inOrder([int(r, -12, 12), int(r, -12, 12), int(r, -12, 12)]); if (p === m || m === q) return null; const mx = times(m, 'x');
  return orderQ(`$F$ has a derivative at every point of $[${a}, ${b}]$, which need not be continuous. $F'(${a}) = ${p}$ and $F'(${b}) = ${q}$. Then $F'(c) = ${m}$ for some $c$ between $${a}$ and $${b}$.`, [
    `Let $g(x) = ${m ? join('F(x)', times(-m, 'x')) : 'F(x)'}$. Then $g'(${a}) = ${p - m} < 0$ and $g'(${b}) = ${q - m} > 0$.`, `$g$ has a derivative, so it is continuous. So it has a least value on $[${a}, ${b}]$, at some point $c$.`, `$c$ is not $${a}$: since $g'(${a}) < 0$, there are smaller values just to the right of $${a}$.`, `$c$ is not $${b}$ either: since $g'(${b}) > 0$, there are smaller values just to the left of $${b}$.`,
    `So $c$ lies inside, and at a least value inside the slope is 0. So $g'(c) = 0$, which means $F'(c) = ${m}$.`], [`The intermediate value theorem cannot be used on $F'$, because $F'$ may be discontinuous. It is $F${m ? ` - ${m < 0 ? `(${mx})` : mx}` : ''}$ that is continuous.`, 'So no derivative has a jump. A step function is the derivative of nothing.']);
};

// ---------- Chapter 19: which starts are caught
const caught = (r) => {
  const c = int(r, -12, 12), k = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), A = int(r, 1, 9), up = r() < 0.5, u = c ? `(${xm(c)})` : 'x', s = up ? 1 : -1, n = c * k - s, f = `${A === 1 ? '' : A}${c ? u : 'x'}e^{${times(s * k, 'x')}}`;
  return ratio(`Newton's method looks for the zero of $f(x) = ${f}$. There is a number $B$ such that every start ${up ? 'above' : 'below'} $B$ leads to the zero, and no start ${up ? 'below' : 'above'} $B$ does. Find $B$.`, n, k, [
    `Let $u = ${xm(c)}$, the distance past the zero. Then $f = ${A === 1 ? '' : A}u\\,e^{${times(s * k, 'x')}}$ and $f' = ${A === 1 ? '' : A}(1 ${up ? '+' : '-'} ${k === 1 ? '' : k}u)\\,e^{${times(s * k, 'x')}}$.`, `One step sends $u$ to $u - \\frac{u}{1 ${up ? '+' : '-'} ${k === 1 ? '' : k}u} = ${up ? '' : '-'}\\frac{${k === 1 ? '' : k}u^2}{1 ${up ? '+' : '-'} ${k === 1 ? '' : k}u}$.`,
    `If $1 ${up ? '+' : '-'} ${k === 1 ? '' : k}u > 0$, the new $u$ is ${up ? 'positive' : 'negative'} or 0. From then on each step makes it smaller in size, down to 0.`, `If $1 ${up ? '+' : '-'} ${k === 1 ? '' : k}u < 0$, the new $u$ is ${up ? 'below' : 'above'} the old one, and so on for ever. The starts run away along the flat tail, where the tangents point the wrong way.`, `The border is $u = ${over(-s, k)}$, where the tangent is flat. So $B = ${c} ${up ? '-' : '+'} ${over(1, k)} = ${over(n, k)}$.`]);
};

// ---------- Chapter 25: a logarithm folded over
const folded = (r) => {
  const p = int(r, 1, 6), q = int(r, 1, 12), b = int(r, 1, 30), m = int(r, 1, 12), M = (b * q) / p, way = r() < 0.6; if (gcd(p, q) > 1 || !Number.isInteger(M) || M < 2) return null;
  const I = `\\int_0^\\infty \\frac{${m === 1 ? '' : m}\\ln ${b === 1 ? 'x' : `(${b}x)`}}{${term(p * p, 'x^2')} + ${q * q}}\\,dx`, steps = [`$\\ln ${b === 1 ? 'x' : `(${b}x)`}$ runs from $-\\infty$ to $\\infty$, but the bottom keeps the area at both ends finite. ${p === q ? 'Write $t$ for $x$.' : `First put $x = ${fr(q, p)}t$, so that the bottom becomes $${q === 1 ? '' : q * q}(t^2 + 1)$ and $dx = ${fr(q, p)}\\,dt$.`}`, `This gives $${m === p * q ? '' : fr(m, p * q)}\\int_0^\\infty \\frac{\\ln ${M} + \\ln t}{t^2 + 1}\\,dt$.`,
    'Now put $t = \\frac1s$. The part with $\\ln t$ turns into $-\\int_0^\\infty \\frac{\\ln s}{s^2 + 1}\\,ds$, which is minus itself. So it is 0.', `What is left is $${fr(m, p * q)}\\ln ${M} \\cdot \\frac{\\pi}{2} = ${fr(m, 2 * p * q)}\\pi\\ln ${M}$.`];
  if (!way) return { kind: 'num', ask: `$${I} = ${fr(m, 2 * p * q) === '1' ? '' : fr(m, 2 * p * q)}\\pi\\ln M$. Find $M$.`, answer: M, steps };
  return ratio(`$${I} = K\\pi\\ln ${M}$. Find $K$.`, m, 2 * p * q, steps);
};

// ---------- Chapter 28: a root of a factorial
const rootOfFactorial = (r) => {
  const p = int(r, 1, 4), q = int(r, 0, p - 1), b = int(r, 1, 60), d = int(r, 1, 5), w = p - q, fac = (k) => (k === 1 ? 'n!' : `(${k}n)!`), n = b * p ** p, m = (q ? q ** q : 1) * d ** w; if (n / gcd(n, m) > 20000 || m / gcd(n, m) > 500) return null;
  const B = b === 1 ? '' : `${b}^n\\,`, inside = q ? `\\frac{${B}${fac(p)}}{${fac(q)}}` : `${B}${fac(p)}`, bot = d === 1 ? pw('n', w) : w === 1 ? `${d}n` : `(${d}n)^{${w}}`;
  return ratio(`As $n \\to \\infty$, $\\frac{1}{${bot}}\\sqrt[n]{${inside}}$ tends to $K e^{-${w === 1 ? '1' : w}}$. Find $K$.`, n, m, [
    `Take logarithms: products become sums. ${q ? `$\\frac{${fac(p)}}{${fac(q)}}$ is the product of the whole numbers from $${one(q, 'n')} + 1$ to $${one(p, 'n')}$, so there are $${one(w, 'n')}$ factors.` : `$${fac(p)}$ has $${one(p, 'n')}$ factors.`}`, `Divide each factor by $n$. That uses up $n^{${one(w, 'n')}}$, whose $n$th root is $${pw('n', w)}$. What is left is $\\frac1n\\sum \\ln\\frac jn$, over $j$ from $${q ? `${one(q, 'n')} + 1` : 1}$ to $${one(p, 'n')}$.`,
    `This is a Riemann sum for $\\int_{${q}}^{${p}} \\ln x\\,dx = \\Big[x\\ln x - x\\Big]_{${q}}^{${p}} = ${q > 1 ? `${p}\\ln ${p} - ${q}\\ln ${q}` : p > 1 ? `${p}\\ln ${p}` : ''}${p > 1 ? ' - ' : '-'}${w}$.`, ...(q ? [] : ['$\\ln x$ has no bound near 0. But it only rises, so the sum lies between two integrals that both tend to this value.']),
    `So the limit is $${[b === 1 && d === 1 && p > 1 ? '' : over(b, d ** w), q > 1 ? `\\frac{${p}^{${p}}}{${q}^{${q}}}` : p > 1 ? `${p}^{${p}}` : '', `e^{-${w}}`].filter(Boolean).join(' \\cdot ')}$, and $K = ${over(n, m)}$.`]);
};

// ---------- Chapter 30: a power that eats itself
const selfPower = (r) => {
  const a = int(r, 1, 40), C = int(r, 1, 30), neg = r() < 0.5, K = C === 1 ? '' : `${C}`, ax = one(a, 'x'), an = a === 1 ? '1' : `${a}^n`, top = neg ? an : a === 1 ? '(-1)^n' : `(-${a})^n`, base = `${neg ? (a === 1 ? '' : a) : `-${a === 1 ? '' : a}`}`;
  return orderQ(`$\\int_0^1 ${K}x^{${neg ? '-' : ''}${ax}}\\,dx = ${K}\\sum_{n=0}^{\\infty} \\frac{${top}}{(n+1)^{n+1}}$.`, [
    `Let $w = -x\\ln x$. Then $x^{${neg ? '-' : ''}${ax}} = e^{${base}w} = \\sum_{n=0}^{\\infty} \\frac{${top}\\,w^n}{n!}$ for every $x$ in $(0, 1]$.`.replace('1\\,w^n', 'w^n'), `On $(0, 1]$ we have $0 \\le w \\le \\frac1e$. So the term with $n$ has at most the size $\\frac{1}{n!}\\left(\\frac{${a}}{e}\\right)^n$, wherever $x$ is.`, 'These bounds have a finite sum. So the series converges uniformly, and it may be integrated term by term.',
    'With $x = e^{-t/(n+1)}$ we get $\\int_0^1 w^n\\,dx = \\frac{1}{(n+1)^{n+1}}\\int_0^\\infty t^n e^{-t}\\,dt = \\frac{n!}{(n+1)^{n+1}}$.', `In the term with $n$ the $n!$ cancels, and $\\frac{${top}}{(n+1)^{n+1}}$ is left. Their sum${C === 1 ? '' : `, times ${C},`} is the claim.`], [
    'An infinite sum and an integral may not always change places. Here one bound for all $x$ allows it.', '$-x\\ln x$ is greatest at $x = \\frac1e$, where it is $\\frac1e$.', 'The sum settles very fast: the bottoms are 1, 4, 27, 256, and so on.']);
};

// ---------- Chapter 34: an integral that converges only by cancelling
const sineOverX = (r) => {
  const a = int(r, 1, 30), A = int(r, 1, 60), s = `\\sin ${one(a, 'x')}`, aa = a * a, K = A === 1 ? '' : `${A}`;
  return orderQ(`$\\int_0^\\infty \\frac{${K}${s}}{x}\\,dx = ${A === 2 ? '' : A % 2 ? `\\frac{${K}\\pi}{2}` : A / 2}${A % 2 ? '' : '\\pi'}$.`, [
    `Stop at $R$ first. For $x > 0$, $\\frac1x = \\int_0^\\infty e^{-xy}\\,dy$. So $\\int_0^R \\frac{${s}}{x}\\,dx = \\int_0^R\\!\\int_0^\\infty e^{-xy}${s}\\,dy\\,dx$.`, `The sizes have a finite total too: $\\int_0^R \\frac{|${s}|}{x}\\,dx \\le ${one(a, 'R')}$, as $|${s}| \\le ${one(a, 'x')}$. So the order may be swapped.`,
    `Now the inner integral is $\\int_0^R e^{-xy}${s}\\,dx = \\frac{${a}}{${aa} + y^2} - e^{-Ry}\\,\\frac{${one(a, '')}\\cos ${one(a, 'R')} + y\\sin ${one(a, 'R')}}{${aa} + y^2}$.`, `The first part gives $\\int_0^\\infty \\frac{${a}}{${aa} + y^2}\\,dy = \\frac{\\pi}{2}$, whatever $R$ is.`, `The second part gives at most $\\int_0^\\infty ${a === 1 ? '' : `\\frac{1}{${a}}`}e^{-Ry}\\,dy = \\frac{1}{${one(a, 'R')}}$ in size.`,
    `Let $R \\to \\infty$. The second part goes away, and $\\frac{\\pi}{2}$ is left.${A === 1 ? '' : ` Times ${A} this is the claim.`}`], [
    `Why stop at $R$? Over the whole quarter-plane the sizes add up to $\\int_0^\\infty \\frac{|${s}|}{x}\\,dx = \\infty$. Then nothing allows the swap.`, 'With $R$ everything is finite. The limit is taken at the end, when there is only one integral left.', 'The value does not depend on how fast the sine swings, only on the factor in front.']);
};

// ---------- Chapter 35: two holes and a curve that winds
const S = [['(2xy,\\ x^2)', 'x^2y'], ['(y,\\ x)', 'xy'], ['(3x^2,\\ 2y)', 'x^3 + y^2'], ['(y^2,\\ 2xy)', 'xy^2']];
const twoHoles = (r) => {
  const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), up = r() < 0.5, side = () => [0.6, 1.6, 2.1, 2.6].filter(() => r() < 0.6), L = side(), R = side(), [G, pot] = pick(r, S), all = [...L.map((x) => -x), ...R], s = up ? 1 : -1; if (!L.length || !R.length || all.length < 3) return null;
  const wind = (l) => l.filter((x) => x > 1).length, P = s * wind(L) || 0, Q = -s * wind(R) || 0, K = 2 * (a * P + b * Q), pts = [[0, 0]]; if (!P || !Q) return null;
  // Every loop is a circle through the origin with its centre on the x-axis, and is run through the origin in the same direction.
  for (const c of r() < 0.5 ? all : all.reverse()) for (let i = 1; i <= 40; i++) { const t = (2 * Math.PI * i) / 40; pts.push([Math.round(1000 * (c - c * Math.cos(t))) / 1000, Math.round(1000 * s * Math.abs(c) * Math.sin(t)) / 1000 || 0]); }
  const turns = (w) => `${Math.abs(w)} time${Math.abs(w) === 1 ? '' : 's'} ${w > 0 ? 'counterclockwise' : 'clockwise'}`, small = [...L, ...R].filter((x) => x < 1).length;
  return { kind: 'num', ask: `$\\mathbf F = \\frac{${times(a, '(-y,\\ x+2)')}}{(x+2)^2 + y^2} + \\frac{${times(b, '(-y,\\ x-2)')}}{(x-2)^2 + y^2} + ${G}$. The curve starts at the origin and passes it several times, always going ${up ? 'up' : 'down'}. It runs through each loop once. The circulation of $\\mathbf F$ along it is $K\\pi$. Find $K$.`, answer: K, steps: [
    `The last part is the gradient of $${pot}$. Round a closed curve it gives 0.`, 'Each of the other parts has no spin, except at its hole, $P$ or $Q$. A loop that leaves the hole outside gives 0. A loop that goes once round it counterclockwise gives $2\\pi$ times the number in front, however it bends.', `Loops on the left run ${up ? 'counterclockwise' : 'clockwise'}, loops on the right ${up ? 'clockwise' : 'counterclockwise'}.${small ? ` The small${small > 1 ? ' ones go' : ' one goes'} round no hole.` : ''}`,
    `So the curve winds round $P$ ${turns(P)}, and round $Q$ ${turns(Q)}.`, `The circulation is $2\\pi\\left(${a} \\cdot ${P < 0 ? `(${P})` : P} + ${b < 0 ? `(${b})` : b} \\cdot ${Q < 0 ? `(${Q})` : Q}\\right) = ${K}\\pi$.`], show: { plot: { x: [-5.85, 5.85], y: [-3.9, 3.9], curves: [pts], points: [[-2, 0, 'P'], [2, 0, 'Q']] } } };
};

// ---------- Chapter 36: a bound on f_y and only one solution
const onlyOne = (r) => {
  const a = int(r, 1, 12), b = int(r, 1, 9), t = int(r, 0, 9), y = int(r, -9, 9), k = int(r, 0, 2), by = one(b, 'y'), L = a * b, [f, fy] = [[`${one(a, '')}\\sin ${by} + t`, `|${one(L, '')}\\cos ${by}|`], [`${one(a, '')}\\cos ${by} - t^2`, `|-${one(L, '')}\\sin ${by}|`], [`t + ${one(a, '')}\\arctan ${by}`, `\\frac{${L}}{1 + ${b === 1 ? 'y^2' : `${b * b}y^2`}}`]][k];
  return orderQ(`The equation $y' = ${f}$ with $y(${t}) = ${y}$ has at most one solution to the right of $t = ${t}$.`, [
    `Everywhere $|f_y| = ${fy} \\le ${L}$. So by the mean value theorem $|f(t, u) - f(t, v)| \\le ${one(L, '')}|u - v|$ for all $u$ and $v$.`, `Let $u(t)$ and $v(t)$ be two solutions. For $${t} \\le t \\le ${t === 0 ? '' : `${t} + `}\\frac{1}{${2 * L}}$, let $M$ be the greatest value of $|u - v|$.`,
    `On this stretch $|u' - v'| \\le ${one(L, 'M')}$. And $u - v$ is 0 at the start.`, `So $|u - v|$ never gets above $\\frac{1}{${2 * L}} \\cdot ${one(L, 'M')} = \\frac M2$ there.`, 'But it does reach $M$. So $M \\le \\frac M2$, and that leaves only $M = 0$.', 'So the two agree on the whole stretch, also at its end. Start again from there, with a stretch of the same length, and so on.'], [
    'The bound on $f_y$ keeps two solutions from parting faster than in proportion to their gap. With no gap they cannot begin to part.', 'Without a bound the proof fails at its first line. $y\' = \\sqrt{|y|}$ with $y(0) = 0$ has many solutions.']);
};

// ---------- Chapter 38: a push that no guess fits
const secantPush = (r) => {
  const k = int(r, 1, 10), j = nonzero(r, -60, 60), sec = r() < 0.5, A = k * j, kx = one(k, 'x'), n = j * (sec ? 1 : -1); if (!clean(j, k)) return null;
  const [g, h] = sec ? ['\\cos', '\\sin'] : ['\\sin', '\\cos'], push = times(A, `${sec ? '\\sec' : '\\csc'} ${kx}`);
  return nums(`$y'' + ${k === 1 ? '' : k * k}y = ${push}$ for $0 < x < ${k === 1 ? '\\frac{\\pi}{2}' : `\\frac{\\pi}{${2 * k}}`}$ has a solution of the form $y = P${g} ${kx}\\,\\ln|${g} ${kx}| + Q\\,x${h} ${kx}$. Find $P$ and $Q$.`, [['$P$', j / k], ['$Q$', n]], [
    `Without the push the solutions are mixtures of $\\cos ${kx}$ and $\\sin ${kx}$. Let the weights vary: $y = u\\cos ${kx} + v\\sin ${kx}$.`, `Ask for $u'\\cos ${kx} + v'\\sin ${kx} = 0$. Then the equation leaves $${k === 1 ? '' : k}(-u'\\sin ${kx} + v'\\cos ${kx}) = ${push}$.`, sec ? `Solve the two: $v' = ${over(A, k)}$ and $u' = ${times(-j, `\\tan ${kx}`)}$.` : `Solve the two: $u' = ${over(-A, k)}$ and $v' = ${times(j, `\\cot ${kx}`)}$.`,
    `Integrate: $${sec ? 'u' : 'v'} = ${j === k ? '' : j === -k ? '-' : over(j, k)}\\ln|${g} ${kx}|$ and $${sec ? 'v' : 'u'} = ${times(n, 'x')}$. So $P = ${over(j, k)}$ and $Q = ${n}$.`, `No sum of powers, exponentials, sines and cosines could have been guessed here, because the derivatives of $${sec ? '\\sec' : '\\csc'} ${kx}$ never stop giving new functions.`]);
};

// ---------- Chapter 41: the edge of a sum
const edgeOfSum = (r) => {
  const k = int(r, 1, 12), m = int(r, 1, 12), c = int(r, -20, 20), sup = r() < 0.5, C = c ? (c < 0 ? ` - ${-c}` : ` + ${c}`) : '', e = (p, q) => `${one(k, p)} + ${one(m, q)}${C}`, w = sup ? 'sup' : 'inf', [above, upper, least, less, more] = sup ? ['above', 'an upper bound', 'least upper bound', '<', '>'] : ['below', 'a lower bound', 'greatest lower bound', '>', '<'], sign = sup ? '-' : '+';
  return orderQ(`$A$ and $B$ are not empty and bounded ${above}, with $S = \\${w} A$ and $T = \\${w} B$. Then the set $C$ of all $${e('a', 'b')}$, with $a$ in $A$ and $b$ in $B$, has $\\${w} C = ${e('S', 'T')}$.`, [
    `Let $U = ${e('S', 'T')}$. Always $a ${sup ? '\\le' : '\\ge'} S$ and $b ${sup ? '\\le' : '\\ge'} T$, so $${e('a', 'b')} ${sup ? '\\le' : '\\ge'} U$. So $U$ is ${upper} of $C$.`, `Now take any number $s ${less} U$, and let $\\varepsilon = |U - s| > 0$.`, `$S$ is the ${least} of $A$. So some $a$ in $A$ has $a ${more} S ${sign} \\frac{\\varepsilon}{${2 * k}}$.`, `In the same way some $b$ in $B$ has $b ${more} T ${sign} \\frac{\\varepsilon}{${2 * m}}$.`,
    `For these two, $${e('a', 'b')} ${more} U ${sign} \\frac{\\varepsilon}{2} ${sign} \\frac{\\varepsilon}{2} = s$. So $s$ is not ${upper} of $C$.`, `So $U$ is ${upper} of $C$, and no ${sup ? 'smaller' : 'greater'} number is one. That is $\\${w} C = U$.`], [
    'To show that a number is a supremum or an infimum takes two things: it is a bound, and no better number is one.', 'Neither edge need belong to its set. That is why the proof steps in by a small amount from each.', `The two errors, ${k === 1 ? '' : `${k} times `}$\\frac{\\varepsilon}{${2 * k}}$ and ${m === 1 ? '' : `${m} times `}$\\frac{\\varepsilon}{${2 * m}}$, are chosen so that they add up to $\\varepsilon$.`]);
};

export default [
  { n: 15, rungs: { 'mvt-arguments': [[2000, 110, whichIsSlope], [2100, 120, betweenSlopes]] } },
  { n: 19, rungs: { 'newton-fate': [[2100, 150, caught]] } },
  { n: 25, rungs: { 'tails-and-ends': [[2100, 150, folded]] } },
  { n: 28, rungs: { 'where-it-heads': [[2050, 150, rootOfFactorial]] } },
  { n: 30, rungs: { 'series-at-work': [[2300, 150, selfPower]] } },
  { n: 34, rungs: { 'sweeping-a-region': [[2200, 150, sineOverX]] } },
  { n: 35, rungs: { 'work-and-paths': [[2150, 130, twoHoles]] } },
  { n: 36, rungs: { 'one-start-one-curve': [[2050, 130, onlyOne]] } },
  { n: 38, rungs: { 'what-linear-gives': [[2150, 180, secantPush]] } },
  { n: 41, rungs: { 'what-sup-promises': [[2000, 130, edgeOfSum]] } },
];
