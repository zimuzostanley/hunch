// Linear algebra from the ground up, chapters 1 to 39. Matrices are built backwards from clean answers.
// The helpers are in linear-algebra/lib.js; the second, deeper pass is in linear-algebra/a.js to d.js, the third in e.js to g.js.
import { An, C, D, F, J, L, M, MOVES, N, P, T, TRIPLES, V, X, XYZ, adj, big, cross, d2, det, dot, exact, eye, frame, full, grid, inverse, minor, mix, mul, mv, nth, power, rankOf, sq, sum, system, tidy, turned, uni, vec, wholeRoot, xs, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle, K, tick, which, Fl, Or, S, staircase, co, plus, minus, by, par } from './linear-algebra/lib.js';
import a from './linear-algebra/a.js'; import b from './linear-algebra/b.js'; import c from './linear-algebra/c.js'; import d from './linear-algebra/d.js'; import e, { widen } from './linear-algebra/e.js'; import f, { more } from './linear-algebra/f.js'; import g3 from './linear-algebra/g.js'; import h4 from './linear-algebra/h.js'; import i5 from './linear-algebra/i.js';
// Skills of the second and third pass, by chapter. Some proof levels get more theorems to choose from.
const wider = { ...widen, ...more }, open = (s) => { if (!wider[s.id]) return s; const [at, list] = wider[s.id]; return { ...s, rungs: s.rungs.map(([a, b, make], i) => [a, b, i === at ? (r) => pick(r, [make, ...list])(r) : make]) }; };
const deep = {}; for (const part of [a, b, c, d, e, f, g3, h4, i5]) for (const [n, list] of Object.entries(part)) deep[n] = [...(deep[n] ?? []), ...list.map(open)];


const linearity = [
  [1350, 50, (r) => {
    const u = full(r, 2, 4), v = full(r, 2, 4), a = nonzero(r, -3, 4), b = nonzero(r, -3, 4), p = vec(r, 2, 6), q = vec(r, 2, 6), w = mix([a, b], [u, v]); if (Math.abs(det([u, v])) < 2) return null;
    return F(`$T$ is linear, with $T${V(u)} = ${V(p)}$ and $T${V(v)} = ${V(q)}$. Find $T${V(w)}$.`, [['first entry', a * p[0] + b * q[0]], ['second entry', a * p[1] + b * q[1]]], [`Write $${V(w)}$ as a mix of the two inputs: $${V(w)} = ${L([a, b], [V(u), V(v)])}$`, `$T$ keeps the same mix: $${L([a, b], [V(p), V(q)])}$`, `That is $${V(mix([a, b], [p, q]))}$`]);
  }],
  [1600, 80, (r) => {
    const [u, v] = [vec(r, 3, 4), vec(r, 3, 4)], a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), p = nonzero(r, -8, 9), q = nonzero(r, -8, 9), w = mix([a, b], [u, v]); if (rankOf([u, v]) < 2 || Math.abs(a) + Math.abs(b) < 4 || [u, v].flat().filter((x) => !x).length > 1) return null;
    return N(`A map $T$ from $\\mathbb{R}^3$ to $\\mathbb{R}$ has $T${V(u)} = ${p}$, $T${V(v)} = ${q}$ and $T${V(w)} = k$. Only one value of $k$ allows $T$ to be linear. Which?`, a * p + b * q, [`The three inputs are dependent. Solve $c${V(u)} + d${V(v)} = ${V(w)}$ using two entries, then check the third`, `$c = ${a}$ and $d = ${b}$`, `So $k = ${P(a)}(${p}) + ${P(b)}(${q}) = ${a * p + b * q}$`]);
  }],
];
const verbs = [
  [1200, 35, (r) => {
    const k = nonzero(r, -3, 3), shear = r() < 0.5 ? [`shear by $(x, y) \\to (${L([1, k], ['x', 'y'])}, y)$`, [[1, k], [0, 1]]] : [`shear by $(x, y) \\to (x, ${L([k, 1], ['x', 'y'])})$`, [[1, 0], [k, 1]]], ms = sample(r, MOVES, 2); ms.splice(1, 0, shear);
    const x = full(r, 2, 6), path = [x]; for (const [, A] of ms) path.push(mv(A, path.at(-1)));
    return F(`Start at $${V(x)}$. First ${ms[0][0]}, then ${ms[1][0]}, then ${ms[2][0]}. Where do you finish?`, xs(path[3], ['x', 'y']), ms.map(([name], i) => `${name[0].toUpperCase()}${name.slice(1)}: $${V(path[i])} \\to ${V(path[i + 1])}$`));
  }],
  [1550, 60, (r) => {
    const ms = sample(r, MOVES, 3), A = ms.reduce((B, [, G]) => mul(G, B), eye(2)), x = full(r, 2, 9), n = int(r, 21, 199); if (Math.abs(x[0]) === Math.abs(x[1])) return null;
    let k = 1, B = A; while (String(B.flat().map((z) => z + 0)) !== '1,0,0,1') { B = mul(B, A); k++; }
    if (n % k === 0 || (k === 2 && r() < 0.7)) return null;
    const y = mv(power(A, n % k), x), out = T(A);
    return F(`Let $T$ mean: ${ms.map(([name]) => name).join(', then ')}. Start at $${V(x)}$ and apply $T$ exactly ${n} times. Where do you finish?`, xs(y, ['x', 'y']), [`Track the basis: $T$ sends $(1, 0)$ to $${V(out[0])}$ and $(0, 1)$ to $${V(out[1])}$`, `Applying $T$ ${k} times gives the identity, and ${n} leaves remainder ${n % k} on division by ${k}`, `So apply $T$ ${n % k === 1 ? 'once' : `${n % k} times`} to $${V(x)}$: $${V(y)}$`]);
  }],
];
const points = [
  [1250, 45, (r) => {
    const a = vec(r, 3, 8), b = vec(r, 3, 8), c = vec(r, 3, 8), k = int(r, 0, 2); if (rankOf([mix([1, -1], [b, a]), mix([1, -1], [c, a])]) < 2) return null;
    if (k === 0) { const d = mix([1, -1, 1], [a, b, c]); return F(`$A = ${V(a)}$, $B = ${V(b)}$ and $C = ${V(c)}$ are corners of a parallelogram $ABCD$, named in order round the edge. Find $D$.`, xs(d, XYZ), ['The arrow from $A$ to $D$ equals the arrow from $B$ to $C$', `$D = A + (C - B) = ${V(a)} + ${V(mix([1, -1], [c, b]))}$`, `$D = ${V(d)}$`]); }
    if (k === 1) { const m = int(r, 1, 4), n = int(r, 1, 4), s = vec(r, 3, 3), e = mix([1, m + n], [a, s]), p = mix([1, m], [a, s]); if (m === n || rankOf([s]) < 1) return null; return F(`$P$ lies on the segment from $A = ${V(a)}$ to $B = ${V(e)}$, with $AP : PB = ${m} : ${n}$. Find $P$.`, xs(p, XYZ), [`$P$ is $\\frac{${m}}{${m + n}}$ of the way along, so $P = A + \\frac{${m}}{${m + n}}(B - A)$`, `$B - A = ${V(mix([m + n], [s]))}$`, `$P = ${V(p)}$`]); }
    const g = vec(r, 3, 5), z = mix([3, -1, -1], [g, a, b]); return F(`The average of the points $${V(a)}$, $${V(b)}$ and $Z$ is $${V(g)}$. Find $Z$.`, xs(z, XYZ), [`The three points add up to $3${V(g)} = ${V(mix([3], [g]))}$`, `Subtract the two known points: $Z = ${V(z)}$`]);
  }],
  [1500, 60, (r) => {
    const a = vec(r, 3, 6), s = full(r, 3, 4), t = pick(r, [-3, -2, 2, 3, 4]), b = mix([1, 1], [a, s]), c = mix([1, t], [a, s]);
    return F(`The points $${V(a)}$, $(${b[0]}, m, ${b[2]})$ and $(${c[0]}, ${c[1]}, k)$ lie on one straight line. Find $m$ and $k$.`, [['$m$', b[1]], ['$k$', c[2]]], [`From the first point, the arrows are $(${s[0]}, ${L([1, -a[1]], ['m', ''])}, ${s[2]})$ and $(${t * s[0]}, ${t * s[1]}, ${L([1, -a[2]], ['k', ''])})$`, `First entries: the second arrow is ${t} times the first`, `Second entries: $${t}(${L([1, -a[1]], ['m', ''])}) = ${t * s[1]}$, so $m = ${b[1]}$`, `Third entries: $k = ${a[2]} + ${P(t)}(${s[2]}) = ${c[2]}$`]);
  }],
];
const lengths = [
  [1250, 40, (r) => {
    const p = turned(r, pick(r, TRIPLES)), n = Math.sqrt(sq(p)), s = int(r, 1, 3), k = int(r, 1, 5), way = r() < 0.7 ? -1 : 1; if (s === k) return null; const v = mix([s], [p]), w = mix([way * k], [p]);
    return F(`Find the vector of length ${k * n} that points in ${way < 0 ? 'the opposite direction to' : 'the same direction as'} $${V(v)}$.`, xs(w, XYZ), [`$\\|${V(v)}\\| = \\sqrt{${sq(v)}} = ${s * n}$`, `Multiply by $${way < 0 ? '-' : ''}\\frac{${k * n}}{${s * n}}${gcd(k, s) * n > 1 ? ` = ${frac(way * k, s)}` : ''}$`, `$${V(w)}$`]);
  }],
  [1500, 100, (r) => {
    const v = full(r, 2, 4), m = int(r, 1, 5), k = nonzero(r, -4, 4), t1 = int(r, 1, 5), two = [-m * v[0] - 2 * k * v[1], -m * v[1] + 2 * k * v[0]]; if (two.some((x) => x % 2)) return null; const start = mix([0.5, -t1], [two, v]), R = sq(two) / 4, b = 2 * dot(start, v), c = sq(start) - R;
    return F(`A point starts at $${V(start)}$ and moves by $${V(v)}$ every second. After how many seconds is it exactly $${wholeRoot(R) ?? `\\sqrt{${R}}`}$ from the origin? Give the earlier time first.`, [['earlier', t1], ['later', t1 + m]], [`After $t$ seconds it is at $${V(start)} + t${V(v)}$`, `Squared distance: $${poly([sq(v), b, sq(start)], 't')} = ${R}$`, `So $${poly([1, b / sq(v), c / sq(v)], 't')} = 0$, which is $(t - ${t1})(t - ${t1 + m}) = 0$`, `$t = ${t1}$ and $t = ${t1 + m}$`]);
  }],
];
const weights = [
  [1200, 45, (r) => {
    const u = full(r, 2, 5), v = full(r, 2, 5), c = full(r, 2, 5), d = det(T([u, v])); if (Math.abs(d) < 2) return null; const b = mix(c, [u, v]);
    return F(`Find the weights with $c_1${V(u)} + c_2${V(v)} = ${V(b)}$.`, xs(c, ['c_1', 'c_2']), [`Match entries: ${system(T([u, v]), b, ['c_1', 'c_2'])}`, `Multiply the first by $${v[1]}$ and the second by $${v[0]}$, then subtract: $${d}c_1 = ${b[0] * v[1] - b[1] * v[0]}$, so $c_1 = ${c[0]}$`, `Put that back: $c_2 = ${c[1]}$`]);
  }],
  [1350, 80, (r) => {
    const d = full(r, 3, 3), Lw = [[d[0], 0, 0], [nonzero(r, -3, 3), d[1], 0], [nonzero(r, -3, 3), nonzero(r, -3, 3), d[2]]], c = full(r, 3, 4), ro = shuffle(r, [0, 1, 2]), cl = shuffle(r, [0, 1, 2]), A = ro.map((i) => cl.map((j) => Lw[i][j])), w = cl.map((j) => c[j]), vs = T(A), b = mix(w, vs), names = ['c_1', 'c_2', 'c_3'];
    if (String(ro) === '0,1,2' && String(cl) === '0,1,2') return null;
    const say = (k) => { const e = ro.indexOf(k), known = [0, 1, 2].filter((t) => t < k).map((t) => cl.indexOf(t)), me = cl.indexOf(k), rest = b[e] - known.reduce((t, m) => t + A[e][m] * w[m], 0); return `${k ? `${nth(e + 1)[0].toUpperCase()}${nth(e + 1).slice(1)} entries, with what is known put in` : `Only the ${nth(me + 1)} vector is non-zero in the ${nth(e + 1)} entry`}: $${L([A[e][me]], [names[me]])} = ${rest}$, so $${names[me]} = ${w[me]}$`; };
    return F(`Find the weights with $c_1${V(vs[0])} + c_2${V(vs[1])} + c_3${V(vs[2])} = ${V(b)}$.`, xs(w, names), ['The zeros decide the order of work. Look for an entry that only one vector reaches', say(0), say(1), say(2)]);
  }],
];
const inSpan = [
  [1400, 60, (r) => {
    const u = vec(r, 3, 5), v = vec(r, 3, 5), c = nonzero(r, -4, 4), d = nonzero(r, -4, 4), b = mix([c, d], [u, v]), at = int(r, 0, 2), rest = [0, 1, 2].filter((i) => i !== at); if (Math.abs(det([rest.map((i) => u[i]), rest.map((i) => v[i])])) < 2) return null;
    return N(`For which $k$ does $(${b.map((x, i) => (i === at ? 'k' : x)).join(', ')})$ lie in the span of $${V(u)}$ and $${V(v)}$?`, b[at], [`Use the two entries you know: ${system(rest.map((i) => [u[i], v[i]]), rest.map((i) => b[i]), ['c', 'd'])}`, `$c = ${c}$, $d = ${d}$`, `The ${nth(at + 1)} entry must follow the same weights: $k = ${D([c, d], [u[at], v[at]])} = ${b[at]}$`]);
  }],
  [1800, 130, (r) => {
    const p = int(r, -5, 5), q = int(r, p + 1, 7), a = int(r, -4, 4), b = p + q - a, sw = a * b - p * q; if (!sw || Math.abs(sw) > 24) return null; const s = pick(r, [1, 2, 3, 4, -1, -2, -3].filter((x) => sw % x === 0)), w = sw / s, [l, m] = full(r, 2, 2), [e, f] = full(r, 2, 3);
    const t = (k) => (k ? `t ${k < 0 ? '-' : '+'} ${Math.abs(k)}` : 't'), cols = [[1, l, m], [e, t(l * e - a), m * e + w], [f, l * f + s, t(m * f - b)]];
    return F(`The vectors $${V(cols[0])}$, $${V(cols[1])}$ and $${V(cols[2])}$ span all of $\\mathbb{R}^3$ except for two values of $t$. Find them, smaller first.`, [['smaller $t$', p], ['larger $t$', q]], ['Put the vectors into the columns of a matrix. They span all of space exactly when elimination finds three pivots', `The first pivot is 1. Below and beside it, elimination leaves $${M([[t(-a), s], [w, t(-b)]])}$`, `Two more pivots come out of this unless its rows are proportional, that is, unless $(${t(-a)})(${t(-b)}) = ${sw}$`, `Bring everything to one side: $${poly([1, -p - q, p * q], 't')} = 0$, so $t = ${p}$ or $t = ${q}$`]);
  }],
];
const perpendicular = [
  [1300, 45, (r) => {
    const u = vec(r, 3, 6), v = vec(r, 3, 5), w = full(r, 3, 5), a = dot(u, w), b = dot(v, w); if (!a || Math.abs(b) < 2 || a % b) return null;
    return N(`Find $k$ so that $${V(u)} + k${V(v)}$ is perpendicular to $${V(w)}$.`, -a / b, [`Dot both parts with $${V(w)}$ and ask for zero`, `$${V(u)} \\cdot ${V(w)} = ${a}$ and $${V(v)} \\cdot ${V(w)} = ${b}$`, `$${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)}k = 0$, so $k = ${-a / b}$`]);
  }],
  [1600, 75, (r) => {
    const a = int(r, 2, 8), b = int(r, 2, 8), d = nonzero(r, 1 - a * b, a * b - 1), m = int(r, 2, 4), n = nonzero(r, -4, 4), s = r() < 0.5 ? 1 : -1, c = a * a + b * b + 2 * s * d, ans = m * m * a * a + 2 * m * n * d + n * n * b * b; if (c < 1 || (m === 1 && Math.abs(n) === 1)) return null; const root = wholeRoot(c);
    return N(`$\\|u\\| = ${a}$, $\\|v\\| = ${b}$ and $\\|u ${s > 0 ? '+' : '-'} v\\| = ${root ?? `\\sqrt{${c}}`}$. Find $\\|${L([m, n], ['u', 'v'])}\\|^2$.`, ans, [`$\\|u ${s > 0 ? '+' : '-'} v\\|^2 = ${a * a} ${s > 0 ? '+' : '-'} 2u \\cdot v + ${b * b} = ${c}$, so $u \\cdot v = ${d}$`, `Expand: $${m * m}\\|u\\|^2 ${m * n < 0 ? '-' : '+'} ${2 * Math.abs(m * n)}u \\cdot v + ${n * n}\\|v\\|^2$`, `$= ${m * m * a * a} ${m * n * d < 0 ? '-' : '+'} ${Math.abs(2 * m * n * d)} + ${n * n * b * b} = ${ans}$`]);
  }],
];
const schwarz = [
  [1500, 60, (r) => {
    const p = turned(r, pick(r, TRIPLES)), n = Math.sqrt(sq(p)), s = int(r, 1, 3), k = int(r, 1, 4), top = r() < 0.6, a = mix([s], [p]), best = mix([top ? k : -k], [p]);
    return F(`Over all points with $x^2 + y^2 + z^2 = ${(k * n) ** 2}$, where is $${L(a, XYZ)}$ ${top ? 'largest' : 'smallest'}?`, xs(best, XYZ), [`It is the dot product of $(x, y, z)$ with $${V(a)}$, so by Cauchy-Schwarz it is extreme when the two are parallel`, `$(x, y, z) = c${V(a)}$ has squared length $${sq(a)}c^2 = ${(k * n) ** 2}$, so $c = \\pm ${frac(k, s)}$`, `Take the ${top ? 'positive' : 'negative'} one: $${V(best)}$`]);
  }],
  [1700, 120, (r) => {
    const p = turned(r, pick(r, TRIPLES.slice(0, 6))), n = Math.sqrt(sq(p)), w = shuffle(r, [1, 2, 3, 4, 5]).slice(0, 3), a = p.map((x, i) => x * w[i]), m = int(r, 2, 9);
    return N(`Find the least value of $${L(w.map((x) => x * x), ['x^2', 'y^2', 'z^2'])}$ when $${L(a, XYZ)} = ${m * n}$.`, m * m, [`Rename the squares: $X = ${L([w[0]], ['x'])}$, $Y = ${L([w[1]], ['y'])}$, $Z = ${L([w[2]], ['z'])}$, so the aim is $X^2 + Y^2 + Z^2$`, `The condition becomes $${L(p, ['X', 'Y', 'Z'])} = ${m * n}$`, `Cauchy-Schwarz: $${m * n}^2 \\le (${sq(p)})(X^2 + Y^2 + Z^2)$`, `So the least value is $\\frac{${(m * n) ** 2}}{${sq(p)}} = ${m * m}$, reached when $(X, Y, Z)$ is parallel to $${V(p)}$`]);
  }],
];
const fromAction = [
  [1450, 75, (r) => {
    const A = grid(r, 2, 2, 5), u = full(r, 2, 3), v = full(r, 2, 3), d = det([u, v]); if (Math.abs(d) < 2 || A.flat().filter((x) => !x).length > 1) return null; const p = mv(A, u), q = mv(A, v);
    return F(`A matrix $A = ${M([['a', 'b'], ['c', 'd']])}$ sends $${V(u)}$ to $${V(p)}$ and $${V(v)}$ to $${V(q)}$. Find its entries.`, xs(A.flat(), ['a', 'b', 'c', 'd']), [`The top row obeys ${system([u, v], [p[0], q[0]], ['a', 'b'])}`, `So $a = ${A[0][0]}$, $b = ${A[0][1]}$`, `The bottom row obeys ${system([u, v], [p[1], q[1]], ['c', 'd'])}`, `So $c = ${A[1][0]}$, $d = ${A[1][1]}$`]);
  }],
  [1600, 80, (r) => {
    const a = int(r, 1, 5), b = nonzero(r, -5, 5), s = nonzero(r, -4, 4), t = nonzero(r, -4, 4); if (gcd(a, b) > 1 || (a === 1 && Math.abs(b) === 1)) return null; const u = [a, b], n = [-b, a], x = mix([s, t], [u, n]), y = mix([s, -t], [u, n]);
    return F(`Reflect the point $${V(x)}$ in the line $y = ${a === 1 ? L([b], ['x']) : `${frac(b, a)}x`}$. Where does it land?`, xs(y, ['x', 'y']), [`The line runs along $u = ${V(u)}$. The part of the point along it is $\\frac{${V(x)} \\cdot u}{u \\cdot u}u = \\frac{${dot(x, u)}}{${sq(u)}}u = ${V(mix([s], [u]))}$`, 'Reflection keeps that part and flips the rest: image $= 2 \\times$ part $-$ point', `$2${V(mix([s], [u]))} - ${V(x)} = ${V(y)}$`]);
  }],
];
const spin = (r, n) => {
  const ops = Array.from({ length: n }, () => (r() < 0.62 ? { flip: true, a: 5 * int(r, 0, 35) } : { flip: false, a: 10 * nonzero(r, -17, 17) })); let flip = false, a = 0; const trail = [];
  for (const o of ops) { if (o.flip) { a = mod(2 * o.a - a, 360); flip = !flip; } else a = mod(a + o.a, 360); trail.push(flip ? `a reflection in the line at $${d2(a / 2)}^\\circ$` : `a rotation by $${a}^\\circ$`); }
  if (!ops.some((o) => o.flip) || !a) return null; for (let i = 1; i < n; i++) if (!ops[i].flip && !ops[i - 1].flip) return null;
  const words = ops.map((o) => (o.flip ? `reflect in the $${o.a}^\\circ$ line` : `rotate by $${Math.abs(o.a)}^\\circ$ ${o.a > 0 ? 'anticlockwise' : 'clockwise'}`));
  return N(`Rotations are about the origin. The $\\beta$ line means the line through the origin at angle $\\beta$, measured anticlockwise from the $x$-axis. ${words.length > 2 ? 'In order' : 'First'}${words.length > 2 ? ': ' : ' '}${words.join(words.length > 2 ? '; ' : ', then ')}. The result is one ${flip ? 'reflection. At what angle is its line, from 0 up to 180?' : 'anticlockwise rotation. By what angle, from 0 to 360?'}`, flip ? a / 2 : a, ['A direction at angle $\\theta$ goes to $\\theta + \\alpha$ under a rotation by $\\alpha$, and to $2\\beta - \\theta$ under a reflection in the line at $\\beta$', ...trail.map((t, i) => (i ? `After step ${i + 1}: ${t}` : `Step 1 is ${t}`))], { unit: 'degrees' });
};

// ---------- Chapters 6 to 10: systems, elimination, products
const howMany = [
  [1300, 45, (r) => {
    const a = nonzero(r, 1, 5), b = nonzero(r, -6, 6), c = nonzero(r, -9, 9), t = pick(r, [-4, -3, -2, 2, 3, 4, 5]), swap = r() < 0.5, rows = [[a, b, c], [a * t, 'k', 'm']]; if (gcd(gcd(a, b), c) > 1) return null;
    const eq = ([p, q, s]) => `$${p === 1 ? '' : p === -1 ? '-' : p}x ${q === 'k' ? '+ ky' : `${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y`} = ${s}$`;
    return F(`Find $k$ and $m$ so that this system has infinitely many solutions: ${(swap ? [...rows].reverse() : rows).map(eq).join(' and ')}.`, [['$k$', b * t], ['$m$', c * t]], ['The two lines must be the same line, so one equation is a multiple of the other', `The $x$ coefficients fix the multiple: $${a * t} \\div ${a} = ${t}$`, `$k = ${t} \\times ${P(b)} = ${b * t}$ and $m = ${t} \\times ${P(c)} = ${c * t}$`]);
  }],
  [1700, 90, (r) => {
    const g = int(r, 1, 3), u = int(r, 1, 4), w = int(r, 1, 5), k = g * u * w * (r() < 0.5 ? 1 : -1), b = g * u * u, d = g * w * w, c = u * nonzero(r, -6, 6), e = (c * k) / b; if (gcd(u, w) > 1 || Math.abs(k) < 2 || u === w || !Number.isInteger(e)) return null;
    return F(`The system $kx + ${b === 1 ? '' : b}y = ${c}$ and $${d === 1 ? '' : d}x + ky = ${e}$ has one solution for every $k$ but two. For one of these it has infinitely many solutions, for the other none. Find both.`, [['infinitely many', k], ['none', -k]], [`One solution fails when the determinant $k^2 - ${b * d}$ is zero, so $k = \\pm ${Math.abs(k)}$`, `At $k = ${k}$ the second row's coefficients are $${frac(k, b)}$ times the first row's, and $${frac(k, b)} \\times ${P(c)} = ${e}$ too: the same line`, `At $k = ${-k}$ the ratio is $${frac(-k, b)}$, and $${frac(-k, b)} \\times ${P(c)} = ${-e}$, not $${e}$: parallel lines`]);
  }],
];
const planes = [
  [1250, 60, (r) => {
    const p = [int(r, 2, 5), int(r, 2, 4) * (r() < 0.5 ? -1 : 1), int(r, 2, 6)], A = [[p[0], nonzero(r, -4, 4), nonzero(r, -4, 4)], [0, p[1], nonzero(r, -5, 5)], [0, 0, p[2]]], x = full(r, 3, 5), b = mv(A, x), at = shuffle(r, [0, 1, 2]); if (at[2] === 2 && at[1] === 1) return null;
    return F(`Three planes meet at one point: ${system(at.map((i) => A[i]), at.map((i) => b[i]))}. Find it.`, xs(x, XYZ), [`Start with the plane that has one unknown: $z = ${b[2]} \\div ${p[2]} = ${x[2]}$`, `Then $${p[1]}y = ${b[1]} - ${J(A[1][2], x[2])} = ${b[1] - A[1][2] * x[2]}$, so $y = ${x[1]}$`, `Then $${p[0]}x = ${p[0] * x[0]}$, so $x = ${x[0]}$`]);
  }],
  [1600, 100, (r) => {
    const a = full(r, 3, 3), b = full(r, 3, 3), s = nonzero(r, -3, 3), t = nonzero(r, -3, 3), c = [nonzero(r, -6, 6), nonzero(r, -6, 6)], e = mix([s, t], [a, b]), m = s * c[0] + t * c[1]; if (Math.abs(det([[a[0], a[1]], [b[0], b[1]]])) < 2 || (Math.abs(s) === 1 && Math.abs(t) === 1) || !e[2] || !e[0] || !e[1]) return null;
    return F(`Three different planes share a whole line: ${system([a, b], c)} and $${L(e.slice(0, 2), ['x', 'y'])} + kz = m$. Find $k$ and $m$.`, [['$k$', e[2]], ['$m$', m]], ['The third equation must be a combination of the first two: $s$ times one plus $t$ times the other', `Match $x$ and $y$: ${system([[a[0], b[0]], [a[1], b[1]]], e, ['s', 't'])}, so $s = ${s}$, $t = ${t}$`, `$k = ${D([s, t], [a[2], b[2]])} = ${e[2]}$`, `$m = ${D([s, t], c)} = ${m}$`]);
  }],
];
const elimination = [
  [1400, 80, (r) => {
    const Lo = [[1, 0, 0], [nonzero(r, -3, 3), 1, 0], [nonzero(r, -3, 3), nonzero(r, -3, 3), 1]], U = [[nonzero(r, -4, 4), nonzero(r, -3, 3), nonzero(r, -3, 3)], [0, nonzero(r, -4, 4), nonzero(r, -4, 4)], [0, 0, nonzero(r, -6, 6)]], A = mul(Lo, U); if (big(A) > 16) return null;
    return F(`Run elimination on $${M(A)}$ with no row exchanges and no scaling of rows. What are the three pivots, in order?`, [['first', U[0][0]], ['second', U[1][1]], ['third', U[2][2]]], [`Row 2 minus $${P(Lo[1][0])}$ row 1 gives $${V(U[1])}$`, `Row 3 minus $${P(Lo[2][0])}$ row 1 gives $${V(mix([1, -Lo[2][0]], [A[2], A[0]]))}$`, `Subtract $${P(Lo[2][1])}$ times the new row 2: $${V(U[2])}$`, `The pivots are the diagonal of $U$: $${V(U.map((row, i) => row[i]))}$`]);
  }],
  [1700, 120, (r) => {
    const p = nonzero(r, -3, 3), l = nonzero(r, -3, 3), m = nonzero(r, -3, 3), a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), w = nonzero(r, -4, 4), y = nonzero(r, -6, 6), z = nonzero(r, -6, 6), g = (y * z) / w; if (!Number.isInteger(g)) return null;
    const A = [[p, a, b], [l * p, 'k', l * b + y], [m * p, m * a + z, m * b + w]]; if (big([[A[1][2], A[2][1], A[2][2], l * a + g]]) > 20) return null;
    return F(`$A = ${M(A)}$. For one value of $k$ elimination needs a row exchange but still finds three pivots. For another, $A$ is singular. Find both.`, [['row exchange', l * a], ['singular', l * a + g]], [`Clear column 1: the lower corner becomes $${M([[`k ${l * a > 0 ? '-' : '+'} ${Math.abs(l * a)}`, y], [z, w]])}$`, `A zero in the second pivot position forces an exchange: $k = ${l * a}$. The $${z}$ below it then moves up`, `Singular when the corner has zero determinant: $${w === 1 ? '' : w === -1 ? '-' : w}(k ${l * a > 0 ? '-' : '+'} ${Math.abs(l * a)}) = ${J(y, z)} = ${y * z}$`, `So $k = ${l * a + g}$`]);
  }],
];
const modular = [
  [1450, 90, (r) => {
    const A = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => int(r, 0, 1))), x = Array.from({ length: 4 }, () => int(r, 0, 1)), ones = A.map(sum); if (det(A) % 2 === 0 || ones.some((n) => n < 2) || ones.filter((n) => n === 2).length > 2) return null; const b = mv(A, x).map((y) => y % 2);
    const start = A.findIndex((row) => sum(row) === 2);
    return { kind: 'text', ask: `Work over $\\mathbb{F}_2$, where $1 + 1 = 0$. Solve ${system(A, b, X)}. Give the digits $x_1x_2x_3x_4$ in that order.`, answer: x.join(''), hint: 'four digits, like 0110', steps: ['Subtracting is the same as adding, so add equations to cancel letters: any letter that appears twice vanishes', start >= 0 ? `The short equation $${L(A[start], X)} = ${b[start]}$ lets you replace one letter by another` : 'Add the first equation to each other one containing $x_1$', ...A.map((row, i) => `Check: $${row.map((a, j) => (a ? x[j] : '')).filter((z) => z !== '').join(' + ')} = ${b[i]}$`).slice(0, 2), `The only solution is $${x.join('')}$`] };
  }],
  [1700, 130, (r) => {
    const p = pick(r, [5, 7]), A = grid(r, 3, 3, 3).map((row) => row.map((x) => mod(x, p))), x = Array.from({ length: 3 }, () => int(r, 0, p - 1)), d = mod(det(A), p); if (!d || d === 1 || !A[0][0] || A.flat().filter((z) => !z).length > 2 || sum(x) < 3) return null; const b = mv(A, x).map((y) => y % p), i = [1, 2, 3, 4, 5, 6].find((z) => (z * A[0][0]) % p === 1);
    const R = A.map((row, k) => (k ? row.map((z, j) => mod(z - row[0] * i * A[0][j], p)) : row)), c = b.map((z, k) => (k ? mod(z - A[k][0] * i * b[0], p) : z));
    return F(`Work with the field $\\mathbb{F}_{${p}}$ (whole numbers modulo ${p}). Solve ${system(A, b, XYZ, '\\equiv')}. Give each answer from 0 to ${p - 1}.`, xs(x, XYZ), [`There are no fractions: divide by multiplying by inverses. ${i === 1 ? 'The first equation already starts with $x$ alone, so no inverse is needed yet' : `Here $${A[0][0]}^{-1} \\equiv ${i}$, because $${A[0][0]} \\cdot ${i} = ${A[0][0] * i}$`}`, `Clear $x$ from the other two rows: ${system([R[1], R[2]], [c[1], c[2]], XYZ, '\\equiv')}`, `Clear $y$ the same way: $z \\equiv ${x[2]}$`, `Work back up: $y \\equiv ${x[1]}$, $x \\equiv ${x[0]}$`]);
  }],
];
const slip = [
  [1500, 100, (r) => {
    const Lo = [[1, 0, 0], [int(r, 2, 4), 1, 0], [nonzero(r, -3, 4), nonzero(r, -3, 3), 1]], U = [[1, nonzero(r, -4, 4), nonzero(r, -4, 4)], [0, 1, nonzero(r, -4, 4)], [0, 0, 1]], x = full(r, 3, 4), A = mul(Lo, U), G = A.map((row, i) => [...row, mv(A, x)[i]]); if (big(G) > 25) return null;
    const bad = pick(r, [-1, 1, 2, 3, 4, 5]), kind = pick(r, [0, 1]), W = G.map((row) => [...row]), show = (row) => `$(${row.slice(0, 3).join(', ')} \\mid ${row[3]})$`, lines = [`Row 1 is ${show(W[0])}, row 2 is ${show(W[1])}, row 3 is ${show(W[2])}.`];
    const take = (i, j, at) => { const f = W[i][j] / W[j][j], old = [...W[i]], good = old.map((z, k) => z - f * W[j][k]); W[i] = [...good]; if (bad === at) { if (kind) W[i][3] = old[3]; else W[i][2] = old[2] + f * W[j][2]; if (String(W[i]) === String(good)) return false; } lines.push(`Row ${i + 1} ${f < 0 ? 'plus' : 'minus'} ${Math.abs(f) === 1 ? '' : `${Math.abs(f)} times `}row ${j + 1} makes row ${i + 1} ${show(W[i])}.`); return true; };
    if (!take(1, 0, 1) || !take(2, 0, 2) || !take(2, 1, 3) || !W[2][2] || W[2][3] % W[2][2]) return null;
    const z = W[2][3] / W[2][2], y0 = W[1][3] - W[1][2] * z, y = bad === 4 ? W[1][3] + W[1][2] * z : y0, x0 = W[0][3] - W[0][1] * y - W[0][2] * z, x1 = bad === 5 ? W[0][3] + W[0][1] * y - W[0][2] * z : x0; if ((bad === 4 && y === y0) || (bad === 5 && x1 === x0)) return null;
    lines.push(`Row 3 gives $z = ${z + 0}$, and then row 2 gives $y = ${y + 0}$.`, `Row 1 gives $x = ${x1 + 0}$.`);
    const because = ['A multiple was added in the third column where it should be subtracted.', 'The right-hand side was left out of the row operation.', 'A term changed sides of an equation without changing sign.'], right = bad < 0 ? -1 : bad > 3 ? 2 : kind, mixUp = shuffle(r, [0, 1, 2]);
    return { kind: 'flaw', ask: 'Find the first line that is wrong, if any.', claim: `The system ${system(A, G.map((row) => row[3]))} has solution $(${x1 + 0}, ${y + 0}, ${z + 0})$.`, lines, bad, because: mixUp.map((i) => because[i]), right: right < 0 ? -1 : mixUp.indexOf(right), steps: [bad < 0 ? 'Every row operation and every substitution checks out' : `Line ${bad + 1} is the first that fails. ${because[right]}`, `The true solution is $${V(x)}$`] };
  }],
];
const products = [
  [1300, 60, (r) => {
    const A = grid(r, 3, 3, 4), G = grid(r, 3, 3, 4), i = int(r, 0, 2), j = int(r, 0, 2), row = A[i], c = T(G)[j], kind = int(r, 0, 2), pm = shuffle(r, [0, 1, 2]), dg = full(r, 3, 3), [ei, ej] = pick(r, [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]]), l = nonzero(r, -3, 3);
    const B = kind === 0 ? pm.map((k) => eye(3)[k]) : kind === 1 ? eye(3).map((w, k) => w.map((x) => x * dg[k])) : eye(3).map((w, k) => w.map((x, t) => (k === ei && t === ej ? l : x))); if ([row, c].flat().some((x) => !x) || String(pm) === '0,1,2' && !kind || new Set(dg).size < 2) return null; const m = mv(B, c);
    return N(`Find the entry in row ${i + 1}, column ${j + 1} of $ABC$, where $A = ${M(A)}$, $B = ${M(B)}$, $C = ${M(G)}$.`, dot(row, m), [`Only row ${i + 1} of $A$ and column ${j + 1} of $C$ matter: the entry is (row of $A$) $B$ (column of $C$)`, ['$B$ is a permutation matrix, so it only reorders the entries of that column', '$B$ is diagonal, so it only scales each entry of that column', `$B$ is the identity with one extra entry, so it only adds $${l}$ times entry ${ej + 1} of that column to entry ${ei + 1}`][kind], `$B${V(c)} = ${V(m)}$`, `$${V(row)} \\cdot ${V(m)} = ${dot(row, m)}$`]);
  }],
  [1500, 110, (r) => {
    const make = () => { const A = grid(r, 2, 2, 4); return Math.abs(det(A)) === 1 && A.flat().filter((x) => !x).length < 2 ? A : null; }, A = make(), B = make(); if (!A || !B) return null; const Y = grid(r, 2, 2, 3), G = mul(mul(A, Y), B); if (big(G) > 60 || Y.flat().filter((x) => !x).length > 1) return null; const H = mul(inverse(A), G);
    return F(`$A = ${M(A)}$, $B = ${M(B)}$ and $C = ${M(G)}$. Solve $AXB = C$ for $X = ${M([['p', 'q'], ['s', 't']])}$.`, xs(Y.flat(), ['p', 'q', 's', 't']), ['Undo each matrix on its own side: $X = A^{-1}CB^{-1}$', `$A^{-1} = ${M(inverse(A))}$ and $B^{-1} = ${M(inverse(B))}$`, `$A^{-1}C = ${M(H)}$`, `Times $B^{-1}$ on the right: $X = ${M(Y)}$`]);
  }],
];
const inverses = [
  [1400, 70, (r) => {
    const A = grid(r, 2, 2, 5), B = grid(r, 2, 2, 5), want = mul(B, A), kind = int(r, 0, 1), G = kind ? mul(B, T(A)) : want; if ([A, B].some((m) => Math.abs(det(m)) < 1 || m.flat().filter((x) => !x).length > 1) || big(G) > 40) return null;
    return kind ? F(`$A^{-1} = ${M(A)}$ and $B^{-1} = ${M(B)}$. Find $(A^{\\mathsf T}B)^{-1} = ${M([['p', 'q'], ['s', 't']])}$.`, xs(G.flat(), ['p', 'q', 's', 't']), ['The order reverses: $(A^{\\mathsf T}B)^{-1} = B^{-1}(A^{\\mathsf T})^{-1}$', `$(A^{\\mathsf T})^{-1} = (A^{-1})^{\\mathsf T} = ${M(T(A))}$`, `$${M(B)}${M(T(A))} = ${M(G)}$`])
      : F(`$A^{-1} = ${M(A)}$ and $B^{-1} = ${M(B)}$. Find $(AB)^{-1} = ${M([['p', 'q'], ['s', 't']])}$.`, xs(G.flat(), ['p', 'q', 's', 't']), ['Undo the last machine first: $(AB)^{-1} = B^{-1}A^{-1}$', `$${M(B)}${M(A)} = ${M(G)}$`]);
  }],
  [1600, 110, (r) => {
    const A = uni(r, 3, 3, 9), I = inverse(A), j = int(r, 0, 2), c = T(I)[j]; if (big(I) > 20 || c.filter((x) => !x).length > 1) return null;
    return F(`Find column ${j + 1} of the inverse of $${M(A)}$, top entry first.`, [['top', c[0]], ['middle', c[1]], ['bottom', c[2]]], (() => { const E = A.map((w, k) => [...w, eye(3)[j][k]]); for (let k = 0; k < 3; k++) for (let t = k + 1; t < 3; t++) { const f = E[t][k] / E[k][k]; E[t] = E[t].map((x, s) => x - f * E[k][s]); } return [`$AA^{-1} = I$, read one column at a time, says that column ${j + 1} of $A^{-1}$ solves $A\\vec x = \\vec e_${j + 1}$. One system, not the whole inverse`, `Eliminate with $${V(eye(3)[j])}$ on the right. The system becomes ${system(E.map((w) => w.slice(0, 3)), E.map((w) => w[3]))}`, `From the bottom up: $z = ${c[2]}$, then $y = ${c[1]}$, then $x = ${c[0]}$`, `Check against the original rows: $A${V(c)} = ${V(eye(3)[j])}$`]; })());
  }],
];
const lu = [
  [1350, 70, (r) => {
    const Lo = [[1, 0, 0], [nonzero(r, -4, 4), 1, 0], [nonzero(r, -4, 4), nonzero(r, -4, 4), 1]], U = [[int(r, 1, 4), nonzero(r, -4, 4), nonzero(r, -4, 4)], [0, nonzero(r, -4, 4), nonzero(r, -4, 4)], [0, 0, nonzero(r, -5, 5)]], x = full(r, 3, 4), c = mv(U, x), b = mv(Lo, c); if (big([b]) > 60 || Math.abs(det(U)) < 4) return null;
    return F(`$A = LU$ with $L = ${M(Lo)}$ and $U = ${M(U)}$. Solve $A\\vec x = ${V(b)}$.`, xs(x), ['Do not multiply out. Solve $L\\vec c = \\vec b$ going down, then $U\\vec x = \\vec c$ going up', `Forward: $c_1 = ${c[0]}$, $c_2 = ${b[1]} - ${J(Lo[1][0], c[0])} = ${c[1]}$, $c_3 = ${c[2]}$`, `Back: $x_3 = ${c[2]} \\div ${P(U[2][2])} = ${x[2]}$`, `$x_2 = ${x[1]}$, $x_1 = ${x[0]}$`]);
  }],
  [1600, 100, (r) => {
    const Lo = [[1, 0, 0], [nonzero(r, -8, 8) / 2, 1, 0], [nonzero(r, -8, 8) / 2, nonzero(r, -6, 6) / 2, 1]], U = [[2 * nonzero(r, -3, 3), 2 * nonzero(r, -2, 2), nonzero(r, -4, 4)], [0, 2 * nonzero(r, -2, 2), nonzero(r, -4, 4)], [0, 0, nonzero(r, -6, 6)]], A = mul(Lo, U); if (big(A) > 20 || A.flat().some((x) => !Number.isInteger(x)) || [Lo[1][0], Lo[2][0], Lo[2][1]].every(Number.isInteger)) return null;
    return F(`Factor $A = ${M(A)}$ as $LU$, with 1s on the diagonal of $L$. Find the entries $\\ell_{21}$, $\\ell_{31}$, $\\ell_{32}$ of $L$ and the last pivot $u_{33}$.`, [['$\\ell_{21}$', Lo[1][0]], ['$\\ell_{31}$', Lo[2][0]], ['$\\ell_{32}$', Lo[2][1]], ['$u_{33}$', U[2][2]]], [`$\\ell_{21} = ${A[1][0]} \\div ${P(A[0][0])} = ${Lo[1][0]}$, leaving row 2 as $${V(U[1])}$`, `$\\ell_{31} = ${A[2][0]} \\div ${P(A[0][0])} = ${Lo[2][0]}$, leaving row 3 as $${V(mix([1, -Lo[2][0]], [A[2], A[0]]))}$`, `$\\ell_{32} = ${Lo[2][1] * U[1][1]} \\div ${P(U[1][1])} = ${Lo[2][1]}$. Multipliers go into $L$ with no sign change`, `What remains is $u_{33} = ${U[2][2]}$`]);
  }],
];
const luCost = [
  [1400, 70, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), g = int(r, 1, 12) * pick(r, [1, 5, 10]), m = g * a * (a + b), k = g * b * (a + b), n = 3 * m; if (gcd(a, b) > 1 || n < 60 || k < 5 || n > 20000) return null;
    return N(`An elimination costs $\\frac13n^3$ steps. Once $L$ and $U$ are known, one right-hand side costs $n^2$ steps. You have to solve $A\\vec x = \\vec b$ for ${k} right-hand sides, with $A$ of size $${n} \\times ${n}$. How many times cheaper is one elimination for $L$ and $U$ than a new elimination every time?`, g * a * b, [`A new elimination every time: $k \\cdot \\frac13n^3$. One elimination: $\\frac13n^3 + kn^2$, because two triangular solves cost only $n^2$`, `Divide top and bottom by $n^2$: the ratio is $\\frac{k \\cdot n/3}{n/3 + k} = \\frac{${k} \\times ${m}}{${m} + ${k}}$`, `$= ${g * a * b}$`], { unit: 'times' });
  }],
  [1650, 90, (r) => {
    const m = int(r, 20, 400), S = int(r, 5, Math.min(m - 5, 60)), n = 3 * m, k = Math.ceil((S * m) / (m - S) - 1e-9), q = (S * m) / (m - S);
    return N(`$A$ is $${n} \\times ${n}$. Plan 1 runs a whole elimination for each right-hand side, at $\\frac13n^3$ steps a time. Plan 2 runs one elimination ($\\frac13n^3$ steps) to get $L$ and $U$, then spends $n^2$ steps on each right-hand side. What is the smallest number of right-hand sides for which plan 2 is at least ${S} times cheaper?`, k, [`With $k$ right-hand sides the saving is $\\frac{k \\cdot \\frac13n^3}{\\frac13n^3 + kn^2} = \\frac{${m}k}{${m} + k}$`, `Ask for $${m}k \\ge ${S}(${m} + k)$, so $${m - S}k \\ge ${S * m}$`, `$k \\ge ${d2(q)}$, so $k = ${k}$`]);
  }],
];
const gram = [
  [1500, 75, (r) => {
    const A = T(grid(r, 3, 3, 3)), G = A.map((u) => A.map((v) => dot(u, v))), c = full(r, 3, 3); if (Math.abs(det(A)) < 1 || c.every((x) => Math.abs(x) === 1)) return null; const y = mv(G, c);
    return N(`$A$ has columns $\\vec a_1, \\vec a_2, \\vec a_3$ and $A^{\\mathsf T}A = ${M(G)}$. Find $\\|${L(c, ['\\vec a_1', '\\vec a_2', '\\vec a_3'])}\\|^2$.`, dot(c, y), [`The vector is $A\\vec c$ with $\\vec c = ${V(c)}$`, '$\\|A\\vec c\\|^2 = \\vec c^{\\mathsf T}(A^{\\mathsf T}A)\\vec c$', `$(A^{\\mathsf T}A)\\vec c = ${V(y)}$`, `$${V(c)} \\cdot ${V(y)} = ${dot(c, y)}$`]);
  }],
  [1650, 85, (r) => {
    const A = grid(r, 3, 3, 4), S = A.map((row, i) => row.map((x, j) => x + A[j][i])), x = full(r, 3, 3), y = full(r, 3, 3), g = dot(x, mv(A, y)), Sy = mv(S, y); if (rankOf([x, y]) < 2 || S.flat().filter((z) => !z).length > 2) return null;
    return N(`A $3 \\times 3$ matrix $A$ has $A + A^{\\mathsf T} = ${M(S)}$. With $\\vec x = ${V(x)}$ and $\\vec y = ${V(y)}$, you are told $\\vec x^{\\mathsf T}A\\vec y = ${g}$. Find $\\vec y^{\\mathsf T}A\\vec x$.`, dot(y, mv(A, x)), ['A number equals its own transpose: $\\vec y^{\\mathsf T}A\\vec x = \\vec x^{\\mathsf T}A^{\\mathsf T}\\vec y$', 'So the two numbers add up to $\\vec x^{\\mathsf T}(A + A^{\\mathsf T})\\vec y$', `$(A + A^{\\mathsf T})\\vec y = ${V(Sy)}$, and dotting with $\\vec x$ gives $${dot(x, Sy)}$`, `$${dot(x, Sy)} - ${P(g)} = ${dot(x, Sy) - g}$`]);
  }],
];
const cyclesOf = (s) => { const seen = new Set(), out = []; s.forEach((_, i) => { if (seen.has(i)) return; const c = []; for (let k = i; !seen.has(k); k = s[k]) { seen.add(k); c.push(k); } out.push(c); }); return out; };
const permutations = [
  [1400, 50, (r) => {
    const n = int(r, 6, 9), s = shuffle(r, eye(n).map((_, i) => i)), cs = cyclesOf(s), k = cs.reduce((a, c) => lcm(a, c.length), 1); if (cs.filter((c) => c.length > 1).length < 2) return null;
    return N(`A permutation matrix $P$ sends $(x_1, \\dots, x_${n})$ to $(${s.map((i) => `x_${i + 1}`).join(', ')})$. What is the smallest $k \\ge 1$ with $P^k = I$?`, k, [`Follow the entries round: ${cs.filter((c) => c.length > 1).map((c) => `$${[...c, c[0]].map((i) => i + 1).join(' \\to ')}$`).join(', ')}`, `The loops have lengths ${cs.filter((c) => c.length > 1).map((c) => c.length).join(', ')}`, `All return together after the least common multiple: ${k}`]);
  }],
  [1600, 60, (r) => {
    const n = int(r, 6, 9), s = shuffle(r, eye(n).map((_, i) => i)), at = int(r, 0, n - 1), c = cyclesOf(s).find((z) => z.includes(at)), N0 = int(r, 40, 999), len = c.length; if (len < 4 || N0 % len < 2) return null; let k = at; for (let i = 0; i < N0 % len; i++) k = s[k]; const loop = [at]; for (let i = s[at]; i !== at; i = s[i]) loop.push(i);
    return N(`A permutation matrix $P$ sends $(x_1, \\dots, x_${n})$ to $(${s.map((i) => `x_${i + 1}`).join(', ')})$. Entry ${at + 1} of $P^{${N0}}\\vec x$ is $x_m$. What is $m$?`, k + 1, [`Entry ${at + 1} of $P\\vec x$ is $x_${s[at] + 1}$. Entry ${at + 1} of $P^2\\vec x$ is entry ${s[at] + 1} of $P\\vec x$, so keep following: $${[...loop, at].map((i) => i + 1).join(' \\to ')}$`, `The loop has length ${len}, and ${N0} leaves remainder ${N0 % len}`, `${N0 % len} steps from ${at + 1} lands on ${k + 1}`]);
  }],
];

// ---------- Chapters 11 to 16: spaces, bases, rank
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
/** Counts how many sets in a list are subspaces. Each entry is [text, is it a subspace, why]. */
const countSpaces = (r, yes, no, n, where) => { const k = int(r, 1, n - 1), all = shuffle(r, [...sample(r, yes, k), ...sample(r, no, n - k)]); return { kind: 'text', hint: 'like 1 3', ask: `Which of these ${n} sets are subspaces of ${where}? Type their numbers in order.`, show: { table: { head: ['', 'All members with'], rows: all.map(([s], i) => [`${i + 1}`, s]) } }, answer: all.map(([, ok], i) => (ok ? i + 1 : '')).filter(Boolean).join(' '), steps: ['Each must contain zero, and be closed under adding and scaling', ...all.map(([, ok, why], i) => `${i + 1} ${ok ? 'is one' : 'is not'}: ${why}`)], data: { all: all.map(([s, ok]) => [s, ok]) } }; };
const subspaces = [
  [1500, 70, (r) => {
    const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9), e = int(r, 1, 9), [x, y, z] = shuffle(r, XYZ); if (gcd(a, b) > 1) return null;
    const yes = [[`$${a}${x} = ${b}${y}$ and $${z} = 0$`, 1, 'two homogeneous equations, so a line through 0'], [`$${x} + ${a}${y} - ${b}${z} = 0$`, 1, 'a plane through 0'], [`$${x}^2 + ${c}${y}^2 = 0$`, 1, `this forces $${x} = ${y} = 0$, so it is the $${z}$-axis`], [`$(${x} - ${a}${z})^2 = 0$`, 1, `this only says $${x} = ${a}${z}$, a plane through 0`], [`$${x}^3 = ${c ** 3}${y}^3$`, 1, `real cube roots are unique, so it is the plane $${x} = ${c}${y}$`], [`$${x} = ${a}s$, $${y} = ${b}t$, $${z} = s - t$ for real $s, t$`, 1, 'the span of two vectors']];
    const no = [[`$${a}${x} + ${b}${y} = ${e}$`, 0, 'it misses 0'], [`$${x}${y} = 0$`, 0, `$(1, 0)$ and $(0, 1)$ in $(${x}, ${y})$ add up to $(1, 1)$`], [`$|${x}| = ${a}|${z}|$`, 0, `$(${a}, 1)$ and $(${a}, -1)$ in $(${x}, ${z})$ add up to $(${2 * a}, 0)$`], [`$${x} \\ge ${b}${y}$`, 0, 'multiplying by $-1$ leaves it'], [`$${x}^2 = ${c * c}${z}^2$`, 0, 'it is two planes joined, not closed under adding'], [`$${y}$ is a whole number`, 0, 'multiplying by $\\frac12$ leaves it'], [`$${x} = s + ${e}$, $${y} = s$, $${z} = t$ for real $s, t$`, 0, 'it misses 0']];
    return countSpaces(r, yes, no, 5, '$\\mathbb{R}^3$');
  }],
  [1750, 90, (r) => {
    const a = int(r, -4, 4), b = int(r, a + 1, 8), c = nonzero(r, -6, 6), n = int(r, 2, 9), v = full(r, 2, 6);
    if (r() < 0.5) return countSpaces(r, [[`$f(${a}) = 0$`, 1, 'the condition is linear and homogeneous'], [`$f(${a}) = ${n}f(${b})$`, 1, 'the condition is linear and homogeneous'], [`$f(${a} + x) = f(${a} - x)$ for all $x$`, 1, 'symmetry survives adding and scaling'], [`$f'' = ${c === 1 ? '' : c === -1 ? '-' : c}f$`, 1, 'a homogeneous linear differential equation'], [`$|f(x)| \\le K$ for all $x$, for some $K$`, 1, 'bounds add, so sums stay bounded'], [`$\\int_{${a}}^{${b}} f(x)\\,dx = 0$`, 1, 'integrals add and scale']], [[`$f(${a}) = ${n}$`, 0, 'the zero function fails'], [`$f(${a})f(${b}) = 0$`, 0, 'one function can vanish at one point, one at the other, and their sum at neither'], [`$f' = f + ${n}$`, 0, 'the zero function fails'], ['$f(x) = 0$ for at least one $x$', 0, '$x^2$ and $(x - 1)^2$ each touch zero, and their sum never does'], [`$f(${b}) \\ge ${n}f(${a})$`, 0, 'multiplying by $-1$ breaks it'], [`$f(x) = f(${a})^2$ for all $x$`, 0, 'the constant 1 is in, the constant 2 is not']], 5, 'the smooth functions $f: \\mathbb{R} \\to \\mathbb{R}$');
    const B = M(grid(r, 2, 2, 5)); return countSpaces(r, [['$\\operatorname{tr} A = 0$', 1, 'the trace adds and scales'], [`$A${V(v)} = \\vec 0$`, 1, 'the condition is linear and homogeneous'], [`$AB = BA$ with $B = ${B}$`, 1, 'if two matrices commute with $B$, so do their sum and multiples'], ['$A^{\\mathsf T} = -A$', 1, 'transposes add and scale'], [`$a_{11} = ${n}a_{22}$`, 1, 'the condition is linear and homogeneous'], [`$A^{\\mathsf T}A = ${M([[0, 0], [0, 0]])}$`, 1, 'the diagonal of $A^{\\mathsf T}A$ holds squared lengths, so only $A = 0$ qualifies']], [['$\\det A = 0$', 0, 'the two diagonal pieces of $I$ are singular, their sum is not'], ['$A^2 = 0$', 0, `$${M([[0, 1], [0, 0]])}$ plus its transpose squares to $I$`], [`$A${V(v)} = ${V(v)}$`, 0, 'the zero matrix fails'], ['$A$ is invertible', 0, 'the zero matrix fails'], [`$a_{11}a_{22} = ${n}a_{12}a_{21}$`, 0, `$${M([[1, 0], [0, 0]])}$ and $${M([[0, 0], [0, 1]])}$ are in, their sum is not`], [`$A${V(v)}$ is a multiple of $${V(v)}$ by a number at least 0`, 0, 'multiplying by $-1$ leaves it']], 5, 'the real $2 \\times 2$ matrices $A$');
  }],
];
const countDim = [
  [1550, 70, (r) => {
    const n = int(r, 4, 9), ps = sample(r, [-4, -3, -2, -1, 0, 1, 2, 3, 4], 3).sort((a, b) => a - b), at = (x) => eye(n + 1).map((_, i) => x ** i), slope = (x) => eye(n + 1).map((_, i) => (i ? i * x ** (i - 1) : 0)), minus = (u, v) => u.map((x, i) => x - v[i]);
    const [p, q, s] = ps, pool = [[`$p(${p}) = p(${q})$`, minus(at(p), at(q))], [`$p(${q}) = p(${s})$`, minus(at(q), at(s))], [`$p(${p}) = p(${s})$`, minus(at(p), at(s))], [`$p'(${p}) = 0$`, slope(p)], [`$p'(${s}) = 0$`, slope(s)], [`$p(${q}) = 0$`, at(q)], [`$p(${s}) = 0$`, at(s)]], use = r() < 0.4 ? shuffle(r, pool.slice(0, 3)) : r() < 0.4 ? shuffle(r, [pool[1], pool[5], pool[6], pick(r, [pool[3], pool[4]])]) : sample(r, pool, int(r, 3, 4)), k = rankOf(use.map(([, row]) => row));
    return N(`What is the dimension of the space of real polynomials $p$ of degree at most ${n} with ${use.map(([t]) => t).join(', ')}?`, n + 1 - k, [`Polynomials of degree at most ${n} have ${n + 1} coefficients`, k === use.length ? `The ${k} conditions are linear and homogeneous, and none follows from the others` : `Only ${k} of the ${use.length} conditions are independent: the comparisons between $p(${q})$ and the other values already imply one of them`, `$${n + 1} - ${k} = ${n + 1 - k}$`]);
  }],
  [1800, 100, (r) => {
    const n = int(r, 3, 5), v = full(r, n, 4), w = full(r, n, 3), kind = pick(r, ['symmetric', 'antisymmetric', 'upper triangular', '']), two = r() < 0.35, trace = r() < 0.4; if (rankOf([v, w]) < 2 || (n === 5 && two)) return null;
    const cells = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (kind === 'symmetric' && j >= i) cells.push([[i, j, 1], ...(i === j ? [] : [[j, i, 1]])]); if (kind === 'antisymmetric' && j > i) cells.push([[i, j, 1], [j, i, -1]]); if (kind === 'upper triangular' && j >= i) cells.push([[i, j, 1]]); if (!kind) cells.push([[i, j, 1]]); }
    const act = (x) => eye(n).map((_, i) => cells.map((c) => c.reduce((s, [a, b, t]) => s + (a === i ? t * x[b] : 0), 0))), eqs = [...act(v), ...(two ? act(w) : []), ...(trace ? [cells.map((c) => c.reduce((s, [a, b, t]) => s + (a === b ? t : 0), 0))] : [])], k = rankOf(eqs);
    const why = kind === 'antisymmetric' ? `Each condition $A\\vec v = 0$ gives fewer than ${n} independent equations, because $\\vec v^{\\mathsf T}A\\vec v = 0$ already holds${trace ? ', and the trace is zero anyway' : ''}` : kind === 'symmetric' && two ? 'The two conditions overlap once, because $\\vec v^{\\mathsf T}A\\vec w = \\vec w^{\\mathsf T}A\\vec v$ already holds' : kind === 'upper triangular' ? `Work up from the bottom row: a row with $m$ free entries loses one for each independent equation on it, so its last row must be zero${trace ? '. The trace condition may add one more' : ''}` : `Each row of $A$ meets ${two ? 'two independent equations' : 'one equation'}${trace ? ', and the trace adds one more' : ''}`;
    return N(`What is the dimension of the space of ${kind ? `${kind} ` : ''}$${n} \\times ${n}$ real matrices $A$ with $A${V(v)} = \\vec 0$${two ? `${trace ? ',' : ' and'} $A${V(w)} = \\vec 0$` : ''}${trace ? ' and trace zero' : ''}?`, cells.length - k, [`${kind ? `${kind[0].toUpperCase()}${kind.slice(1)} matrices` : 'Matrices'} of this size have ${cells.length} free entries`, why, `That makes ${k} independent equation${k === 1 ? '' : 's'}`, `$${cells.length} - ${k} = ${cells.length - k}$`]);
  }],
];
const reduced = (r, m, pivots, n, k = 4) => { const R = Array.from({ length: m }, () => Array(n).fill(0)); for (let j = 0; j < n; j++) { const at = pivots.indexOf(j); if (at >= 0) R[at][j] = 1; else pivots.forEach((p, i) => { if (p < j) R[i][j] = nonzero(r, -k, k); }); } return R; };
const nullspace = [
  [1400, 80, (r) => {
    const R = reduced(r, 2, [0, 2], 4), A = mul(uni(r, 2, 3, 7), R), p = nonzero(r, -4, 4), q = nonzero(r, -4, 4), a = -R[0][1] * p - R[0][3] * q, b = -R[1][3] * q; if (big(A) > 20) return null;
    return F(`$A = ${M(A)}$. Find the vector in the nullspace of $A$ with $x_2 = ${p}$ and $x_4 = ${q}$.`, [['$x_1$', a], ['$x_3$', b]], [`Reduce $A$ to $R = ${M(R)}$, which has the same nullspace`, `The free variables are $x_2$ and $x_4$, and they are given`, `Row 2: $x_3 = ${J(-R[1][3], q)} = ${b}$`, `Row 1: $x_1 = ${J(-R[0][1], p)} + ${J(-R[0][3], q)} = ${a}$`]);
  }],
  [1600, 130, (r) => {
    const piv = pick(r, [[0, 1, 3], [0, 2, 3], [0, 2, 4], [0, 1, 2]]), R = reduced(r, 3, piv, 5, 3), A = mul(uni(r, 3, 2, 6), R), free = [0, 1, 2, 3, 4].filter((j) => !piv.includes(j)), g = full(r, 2, 3), s = piv.map((_, i) => -R[i][free[0]] * g[0] - R[i][free[1]] * g[1] + 0); if (big(A) > 15) return null;
    return F(`$A = ${M(A)}$. Find the vector in the nullspace with $${X[free[0]]} = ${g[0]}$ and $${X[free[1]]} = ${g[1]}$.`, piv.map((p, i) => [`$${X[p]}$`, s[i]]), [`Reduce $A$ to $R = ${M(R)}$`, `Pivots sit in columns ${piv.map((p) => p + 1).join(', ')}, so $${X[free[0]]}$ and $${X[free[1]]}$ are free`, `Read each pivot variable from its row: ${piv.map((p, i) => `$${X[p]} = ${s[i]}$`).join(', ')}`]);
  }],
];
const columnSpace = [
  [1500, 60, (r) => {
    const R = reduced(r, 3, [0, 2], 4), cols = [full(r, 3, 5), full(r, 3, 5)], A = mul(T(cols), R.slice(0, 2)), want = pick(r, [1, 3]); if (rankOf(cols) < 2) return null; const c = T(A)[want];
    return F(`Row operations turn a $3 \\times 4$ matrix $A$ into $R = ${M(R)}$. Column 1 of $A$ is $${V(cols[0])}$ and column 3 is $${V(cols[1])}$. Find column ${want + 1} of $A$.`, [['top', c[0]], ['middle', c[1]], ['bottom', c[2]]], ['Row operations change the columns but keep every relation between them', want === 1 ? `In $R$, column 2 is $${R[0][1]}$ times column 1` : `In $R$, column 4 is $${R[0][3]}$ times column 1 plus $${P(R[1][3])}$ times column 3`, want === 1 ? `So in $A$ it is $${R[0][1]}${V(cols[0])} = ${V(c)}$` : `So in $A$ it is $${L([R[0][3], R[1][3]], cols.map(V))} = ${V(c)}$`]);
  }],
  [1600, 80, (r) => {
    const top = grid(r, 2, 2, 4), d = det(top), s = nonzero(r, -4, 4), t = nonzero(r, -4, 4), last = mix([s, t], top); if (Math.abs(d) < 2 || top.flat().filter((x) => !x).length > 1) return null;
    return F(`$A = ${M([...top, last])}$. The equation $A\\vec x = (b_1, b_2, b_3)$ has a solution exactly when $b_3 = \\alpha b_1 + \\beta b_2$. Find $\\alpha$ and $\\beta$.`, [['$\\alpha$', s], ['$\\beta$', t]], ['Every vector in the column space obeys the relation that the rows of $A$ obey', `So find row 3 as $\\alpha$ row 1 + $\\beta$ row 2: ${system(T(top), last, ['\\alpha ', '\\beta '])}`, `$\\alpha = ${s}$, $\\beta = ${t}$`]);
  }],
];
const complete = [
  [1500, 90, (r) => {
    const R = reduced(r, 2, [0, 2], 4), E = uni(r, 2, 3, 7), A = mul(E, R), c = vec(r, 2, 7), b = mv(E, c), s = [-R[0][3], -R[1][3]]; if (big(A) > 20 || !c[0] || !c[1]) return null;
    return F(`Solve $${M(A)}\\vec x = ${V(b)}$. The solutions are $\\vec x = \\vec p + x_2\\vec s + x_4\\vec t$, where $\\vec p$ has $p_2 = p_4 = 0$. Find $p_1$, $p_3$, $t_1$ and $t_3$.`, [['$p_1$', c[0]], ['$p_3$', c[1]], ['$t_1$', s[0]], ['$t_3$', s[1]]], [`Reduce $A$ and $\\vec b$ together to $R = ${M(R)}$ with right-hand side $${V(c)}$`, `Free variables zero: $\\vec p = (${c[0]}, 0, ${c[1]}, 0)$`, `For $\\vec t$ solve $R\\vec t = \\vec 0$ with $t_2 = 0$, $t_4 = 1$: $\\vec t = (${s[0]}, 0, ${s[1]}, 1)$`]);
  }],
  [1800, 100, (r) => {
    const u = full(r, 3, 4), m = pick(r, [2, 3, -1, -2]), d = full(r, 3, 4), n = pick(r, [2, 3, 4, 5, -1, -2, -3].filter((x) => x !== m)), v = mix([m, 1], [u, d]), c = nonzero(r, -4, 4), x = mix([n, c], [u, d]); if (rankOf([u, d]) < 2 || v.filter((z) => !z).length > 1) return null; const mult = (k) => (k === -1 ? '-' : k);
    return F(`$A$ is a $3 \\times 3$ matrix of rank 2, and $\\vec b \\ne \\vec 0$. You know $A${V(u)} = \\vec b$ and $A${V(v)} = ${mult(m)}\\vec b$. Find the solution of $A\\vec x = ${mult(n)}\\vec b$ with $x_1 = ${x[0]}$.`, [['$x_2$', x[1]], ['$x_3$', x[2]]], [`$${V(v)} - ${P(m)}${V(u)} = ${V(d)}$ is sent to zero, and rank 2 makes the nullspace a single line`, `One solution is $${mult(n)}${V(u)} = ${V(mix([n], [u]))}$, so all of them are $${V(mix([n], [u]))} + c${V(d)}$`, `First entry: $${L([n * u[0], d[0]], ['', 'c'])} = ${x[0]}$, so $c = ${c}$`, `$\\vec x = ${V(x)}$`]);
  }],
];
const coordinates = [
  [1450, 75, (r) => {
    const h = pick(r, [-3, -2, -1, 1, 2, 3]), c = [nonzero(r, -5, 5), nonzero(r, -5, 5), nonzero(r, -5, 5), nonzero(r, -3, 3)], p = [0, 0, 0, 0]; c.forEach((k, i) => { for (let j = 0; j <= i; j++) p[j] += k * choose(i, j) * (-h) ** (i - j); }); const s = `x ${h > 0 ? '-' : '+'} ${Math.abs(h)}`; if (big([p]) > 90) return null;
    return F(`Write $${poly([...p].reverse())}$ in the basis $\\{1,\\ ${s},\\ (${s})^2,\\ (${s})^3\\}$. Give the four coordinates in that order.`, c.map((k, i) => [`$c_${i + 1}$`, k]), [`Put $u = ${s}$, so $x = u ${h > 0 ? '+' : '-'} ${Math.abs(h)}$, or divide by $${s}$ again and again`, `The remainders come out in order: ${c.slice(0, 3).join(', ')}, and the last quotient is ${c[3]}`, `Check at $x = ${h}$: the polynomial is $${c[0]}$, the first coordinate`]);
  }],
  [1700, 100, (r) => {
    const [a, b, c] = sample(r, [-3, -2, -1, 0, 1, 2, 3, 4], 3), k = full(r, 3, 5), f = (z) => (z ? `(x ${z > 0 ? '-' : '+'} ${Math.abs(z)})` : 'x'), pr = [[a, b], [a, c], [b, c]], p = mix(k, pr.map(([s, t]) => [1, -s - t, s * t])), at = (z) => p[0] * z * z + p[1] * z + p[2]; if (!p[0]) return null;
    return F(`Write $${poly(p)}$ as $c_1${f(a)}${f(b)} + c_2${f(a)}${f(c)} + c_3${f(b)}${f(c)}$.`, xs(k, ['c_1', 'c_2', 'c_3']), ['Substitute the values of $x$ that kill two of the three terms', `At $x = ${c}$: $${at(c)} = ${(c - a) * (c - b)}c_1$, so $c_1 = ${k[0]}$`, `At $x = ${b}$: $${at(b)} = ${(b - a) * (b - c)}c_2$, so $c_2 = ${k[1]}$`, `At $x = ${a}$: $${at(a)} = ${(a - b) * (a - c)}c_3$, so $c_3 = ${k[2]}$`]);
  }],
];
const kept = (r, dim, count, rank, k) => {
  const keep = [], vs = [], why = [], where = sample(r, eye(count).map((_, i) => i), rank).sort((a, b) => a - b); if (where[0] > 1) return null;
  for (let i = 0; i < count; i++) {
    if (where.includes(i)) { const v = vec(r, dim, k); if (rankOf([...keep.map((j) => vs[j]), v]) <= keep.length || v.filter((x) => !x).length > 1) return null; vs.push(v); keep.push(i); }
    else if (!keep.length) return null;
    else { const c = keep.map(() => int(r, -2, 2)), v = mix(c, keep.map((j) => vs[j])); if (c.filter(Boolean).length < Math.min(2, keep.length) || big([v]) > 12) return null; vs.push(v); why.push(`$\\vec v_${i + 1} = ${L(c, keep.map((j) => `\\vec v_${j + 1}`))}$`); }
  }
  if (new Set(vs.map(String)).size < count) return null;
  return { kind: 'text', ask: `Go through these vectors in order and keep each one that is not in the span of those before it: ${vs.map((v, i) => `$\\vec v_${i + 1} = ${V(v)}$`).join(', ')}. Which numbers do you keep?`, answer: keep.map((i) => i + 1).join(' '), hint: 'numbers in order, like 1 3 4', steps: ['Put them in the columns of a matrix and eliminate. Keep the pivot columns', ...why.map((w) => `Dropped: ${w}`), `Kept: ${keep.map((i) => i + 1).join(', ')}. They are a basis for the span, which has dimension ${rank}`] };
};
const trimming = [[1550, 90, (r) => kept(r, 3, 5, int(r, 2, 3), 4)], [1800, 150, (r) => kept(r, 4, 5, int(r, 2, 4), 3)]];
const rooms = [
  [1350, 50, (r) => {
    const m = int(r, 3, 12), n = int(r, 3, 12), k = int(r, 1, Math.min(m, n)), l = m - k, f = n - k; if (!l && !f) return null;
    return pick(r, [
      () => N(`$A$ has ${n} columns. Its nullspace has dimension ${f} and its left nullspace has dimension ${l}. How many rows does it have?`, m, [`Rank $= ${n} - ${f} = ${k}$`, `Rows $=$ rank $+$ left nullity $= ${k} + ${l} = ${m}$`]),
      () => N(`$A$ has ${m} rows and ${n} columns. The vectors $\\vec y$ with $\\vec y^{\\mathsf T}A = 0$ form a space of dimension ${l}. What is the dimension of the solutions of $A\\vec x = \\vec 0$?`, f, [`That is the left nullspace, so the rank is $${m} - ${l} = ${k}$`, `Nullity $= ${n} - ${k} = ${f}$`]),
      () => N(`$A^{\\mathsf T}$ is $${n} \\times ${m}$ and the solutions of $A\\vec x = \\vec 0$ form a space of dimension ${f}. What is the dimension of the left nullspace of $A$?`, l, [`$A$ is $${m} \\times ${n}$, so its rank is $${n} - ${f} = ${k}$`, `Left nullity $= ${m} - ${k} = ${l}$`]),
      () => N(`$A$ is a matrix with ${m} rows. The solutions of $A\\vec x = \\vec 0$ form a space of dimension ${f}, and the equation $A\\vec x = \\vec b$ is solvable exactly when $\\vec b$ satisfies ${l} independent linear condition${l === 1 ? '' : 's'}. How many columns has $A$?`, n, [`The conditions say $\\vec b$ is perpendicular to the left nullspace, so that has dimension ${l}`, `Rank $= ${m} - ${l} = ${k}$`, `Columns $=$ rank $+$ nullity $= ${k} + ${f} = ${n}$`]),
    ])();
  }],
  [1700, 80, (r) => {
    const m = int(r, 3, 9), n = int(r, 3, 9), k = int(r, 1, Math.min(m, n)), c = [int(r, 1, 3), int(r, 1, 4), int(r, 1, 3), int(r, 0, 4)], same = r() < 0.5; if (same) c[3] = (c[1] * c[2]) / c[0]; if (!Number.isInteger(c[3])) return null; const d = det([c.slice(0, 2), c.slice(2)]), q = d ? 2 : 1, rows = r() < 0.4, a = (x) => (x === 0 ? '0' : x === 1 ? 'A' : `${x}A`);
    return N(`$A$ is $${m} \\times ${n}$ with rank ${k}. The block matrix $B = ${M([[a(c[0]), a(c[1])], [a(c[2]), a(c[3])]])}$ is $${2 * m} \\times ${2 * n}$. What is the dimension of its ${rows ? 'left nullspace' : 'nullspace'}?`, (rows ? 2 * m : 2 * n) - q * k, [d ? `The pattern $${M([c.slice(0, 2), c.slice(2)])}$ is invertible, so block row operations turn $B$ into $A$ and $A$ down the diagonal` : `The second block row is $${frac(c[2], c[0])}$ times the first, so it clears to zero`, `The rank of $B$ is ${d ? `$2 \\times ${k} = ${2 * k}$` : `just ${k}`}`, `$${rows ? 2 * m : 2 * n} - ${q * k} = ${(rows ? 2 * m : 2 * n) - q * k}$`]);
  }],
];
const splitting = [
  [1600, 95, (r) => {
    const r1 = full(r, 3, 3), r2 = vec(r, 3, 3), c = cross(r1, r2), g = gcd(gcd(c[0], c[1]), c[2]); if (!g) return null; const n = c.map((x) => x / g + 0), a = nonzero(r, -3, 3), s = nonzero(r, -2, 2), t = nonzero(r, -2, 2), row = mix([s, t], [r1, r2]), x = mix([1, a], [row, n]); if (sq(n) < 3 || sq(n) > 30 || n.filter((z) => !z).length > 1) return null;
    return F(`$A = ${M([r1, r2])}$ and $\\vec x = ${V(x)}$. Split $\\vec x$ into a part in the row space of $A$ plus a part in the nullspace. Find the row space part.`, [['first', row[0]], ['second', row[1]], ['third', row[2]]], [`The nullspace is the line along $\\vec n = ${V(n)}$, perpendicular to both rows`, `Null part: $\\frac{\\vec x \\cdot \\vec n}{\\vec n \\cdot \\vec n}\\vec n = \\frac{${dot(x, n)}}{${sq(n)}}\\vec n = ${V(mix([a], [n]))}$`, `Row part: $${V(x)} - ${V(mix([a], [n]))} = ${V(row)}$`]);
  }],
  [1850, 140, (r) => {
    const A = grid(r, 2, 3, 3), c = full(r, 2, 3), x = mix(c, A), b = mv(A, x), G = mul(A, T(A)); if (rankOf(A) < 2 || A.flat().filter((z) => !z).length > 2 || !G[0][1]) return null;
    return F(`$A = ${M(A)}$. Among all solutions of $A\\vec x = ${V(b)}$, find the shortest.`, xs(x), ['The nullspace part only adds length, so the shortest solution lies in the row space: $\\vec x = A^{\\mathsf T}\\vec y$', `Then $AA^{\\mathsf T}\\vec y = \\vec b$, with $AA^{\\mathsf T} = ${M(G)}$`, `$\\vec y = ${V(c)}$`, `$\\vec x = ${L(c, A.map(V))} = ${V(x)}$`]);
  }],
];
const rankOne = [
  [1350, 50, (r) => {
    const u = full(r, 3, 5), v = full(r, 3, 5), A = u.map((a) => v.map((b) => a * b)), cells = shuffle(r, [0, 1, 2]), other = shuffle(r, [0, 1, 2]), [i, k] = cells, [j, l] = other; if (new Set(u.map(Math.abs)).size < 3 || Math.abs(A[i][j]) > 25) return null; const B = A.map((row) => [...row]); B[i][j] = 'p'; B[k][l] = 'q'; const c = cells[2], e = other[2];
    return F(`$${M(B)}$ has rank 1. Find $p$ and $q$.`, [['$p$', A[i][j]], ['$q$', A[k][l]]], ['In a rank 1 matrix every row is a multiple of every other, so every $2 \\times 2$ corner has zero determinant', `Row ${i + 1} is $${frac(A[i][e], A[c][e])}$ times row ${c + 1} (compare column ${e + 1}), so $p = ${frac(A[i][e], A[c][e])} \\times ${P(A[c][j])} = ${A[i][j]}$`, `Row ${k + 1} is $${frac(A[k][e], A[c][e])}$ times row ${c + 1}, so $q = ${frac(A[k][e], A[c][e])} \\times ${P(A[c][l])} = ${A[k][l]}$`]);
  }],
  [1650, 70, (r) => {
    const u = full(r, 3, 4), v = full(r, 3, 4), t = dot(u, v), n = int(r, 4, 8), A = u.map((a) => v.map((b) => a * b)), i = int(r, 0, 2), j = int(r, 0, 2); if (!t || Math.abs(t) > 4 || t === 1) return null;
    return N(`$A = ${M(A)}$. Find the entry in row ${i + 1}, column ${j + 1} of $A^{${n}}$.`, t ** (n - 1) * A[i][j], [`Every row is a multiple of one row, so $A = \\vec u\\vec v^{\\mathsf T}$ has rank 1`, `$A^2 = \\vec u(\\vec v^{\\mathsf T}\\vec u)\\vec v^{\\mathsf T} = (\\vec v \\cdot \\vec u)A$, and $\\vec v \\cdot \\vec u$ is the trace: $${A.map((row, k) => P(row[k])).join(' + ')} = ${t}$`, `$A^{${n}} = ${P(t)}^{${n - 1}}A = ${t ** (n - 1)}A$`, `$${P(t ** (n - 1))} \\times ${P(A[i][j])} = ${t ** (n - 1) * A[i][j]}$`]);
  }],
];
const rankBounds = [
  [1500, 60, (r) => {
    const m = int(r, 3, 12), n = int(r, 3, 12), p = int(r, 3, 12), a = int(r, 1, Math.min(m, n)), b = int(r, 1, Math.min(n, p));
    return pick(r, [
      () => (a < n ? N(`$A$ is $${m} \\times ${n}$ with rank ${a}, $B$ is $${n} \\times ${p}$, and $AB = 0$. What is the largest rank $B$ can have?`, Math.min(p, n - a), [`$AB = 0$ says every column of $B$ is in the nullspace of $A$, which has dimension $${n} - ${a} = ${n - a}$`, `$B$ has only ${p} columns, so the rank is at most the smaller of ${n - a} and ${p}: ${Math.min(p, n - a)}`]) : null),
      () => N(`$A$ is $${m} \\times ${n}$ with rank ${a} and $B$ is $${n} \\times ${p}$ with rank ${b}. What is the smallest rank $AB$ can have?`, Math.max(0, a + b - n), [`The column space of $B$ has dimension ${b}. $A$ destroys at most its nullspace, of dimension $${n} - ${a} = ${n - a}$`, `So at least $${b} - ${n - a} = ${a + b - n}$ dimensions survive`, a + b < n ? 'That is negative, so $AB$ can be zero: rank 0' : `The smallest rank is ${a + b - n}`]),
      () => { const s = int(r, 1, Math.min(m, n)); return F(`$A$ and $B$ are both $${m} \\times ${n}$, with ranks ${a} and ${s}. What are the smallest and largest ranks $A + B$ can have?`, [['smallest', Math.abs(a - s)], ['largest', Math.min(m, n, a + s)]], [`Ranks add at most, so the rank is no more than $${a} + ${s} = ${a + s}$, nor more than the smaller side, ${Math.min(m, n)}`, `$A = (A + B) - B$, so the rank of $A + B$ is at least $|${a} - ${s}| = ${Math.abs(a - s)}$, and overlap can reach it`, `Smallest ${Math.abs(a - s)}, largest ${Math.min(m, n, a + s)}`]); },
    ])();
  }],
  [1900, 120, (r) => {
    const n = int(r, 5, 40), k = int(r, 2, 5), a = int(r, Math.ceil(n / 2), n - 1), b = int(r, Math.max(0, 2 * a - n), a - 1);
    return pick(r, [
      () => (n % k ? N(`$A$ is $${n} \\times ${n}$ and $A^{${k}} = 0$. What is the largest rank $A$ can have?`, n - Math.ceil(n / k), [`Let $d$ be the nullity of $A$. Each further power of $A$ kills at most $d$ more dimensions`, `After ${k} powers everything is gone, so $${k}d \\ge ${n}$ and $d \\ge ${Math.ceil(n / k)}$`, `A matrix that passes basis vectors along in chains of at most ${k}, the last one to 0, reaches this. So the largest rank is $${n} - ${Math.ceil(n / k)} = ${n - Math.ceil(n / k)}$`]) : null),
      () => (2 * b <= a ? null : N(`$A$ is $${n} \\times ${n}$ with rank ${a}, and $A^2$ has rank ${b}. What is the smallest rank $A^3$ can have?`, 2 * b - a, [`Going from $A$ to $A^2$ loses $${a} - ${b} = ${a - b}$ dimensions`, 'What a step loses is the part of the nullspace that lies in the column space reached so far. That space only shrinks, so the next step never loses more', `So the rank of $A^3$ is at least $${b} - ${a - b} = ${2 * b - a}$. Chains of three basis vectors, each sent to the next, reach it`])),
      () => { const c = int(r, 1, n - 1), p = nonzero(r, -6, 6), q = nonzero(r, -6, 6); return p === q ? null : N(`$A$ is a real $${n} \\times ${n}$ matrix with $${L([1, -p - q, p * q], ['A^2', 'A', 'I'])} = 0$, and $${L([1, -p], ['A', 'I'])}$ has rank ${c}. What is the rank of $${L([1, -q], ['A', 'I'])}$?`, n - c, [`The equation factors as $(${L([1, -p], ['A', 'I'])})(${L([1, -q], ['A', 'I'])}) = 0$. When a product is 0, the two ranks add up to at most ${n}`, `The difference of the two factors is $${co(q - p)}I$, which has rank ${n}. Ranks add at most, so together they have at least ${n}`, `So the two ranks add up to exactly ${n}: $${n} - ${c} = ${n - c}$`]); },
    ])();
  }],
];

// ---------- Chapters 17 to 20: perpendiculars, projections, least squares, QR
const complement = [
  [1400, 60, (r) => {
    const u = vec(r, 3, 4), v = vec(r, 3, 4), c = cross(u, v), g = gcd(gcd(c[0], c[1]), c[2]); if (!g || c.some((x) => !x)) return null; const n = c.map((x) => x / g), k = nonzero(r, -2, 2), w = mix([k], [n]); if (big([w]) > 30 || Math.abs(w[0]) < 2) return null;
    return F(`Find the vector perpendicular to both $${V(u)}$ and $${V(v)}$ whose first entry is $${w[0]}$.`, [['second entry', w[1]], ['third entry', w[2]]], [`It must solve ${system([u, v], [0, 0])}`, `The cross product gives one solution: $${V(c)}$`, `Scale it so the first entry is $${w[0]}$: $${V(w)}$`]);
  }],
  [1600, 130, (r) => {
    const B = grid(r, 3, 3, 3), x = full(r, 3, 4), d = pick(r, [1, -1, 2, -2]), e = mv(B, x).map((y) => -y / d + 0); if (Math.abs(det(B)) < 1 || e.some((y) => !Number.isInteger(y) || Math.abs(y) > 9) || B.some((row) => row.filter((y) => !y).length > 1)) return null; const A = B.map((row, i) => [...row, e[i]]);
    return F(`$V$ is the span of $${V(A[0])}$, $${V(A[1])}$ and $${V(A[2])}$ in $\\mathbb{R}^4$. Find the vector in $V^\\perp$ whose last entry is $${d}$.`, xs(x), ['$V^\\perp$ is the nullspace of the matrix with these three rows, a line', `Put $x_4 = ${d}$: ${system(B, mv(B, x), X)}`, (() => { const E = staircase(B.map((row, i) => [...row, mv(B, x)[i]])); return `Clear $x_1$ from the later equations, then $x_2$ from the last: ${system(E.map((w) => w.slice(0, 3)), E.map((w) => w[3]), X)}`; })(), `From the bottom up: $x_3 = ${x[2]}$, then $x_2 = ${x[1]}$, then $x_1 = ${x[0]}$`, `Check one: $${V(A[0])} \\cdot ${V([...x, d])} = ${dot(A[0], [...x, d])}$`]);
  }],
];
const orthonormal = [
  [1400, 65, (r) => {
    const { N: n, Q } = frame(r, [3, 7]), q = T(Q), c = full(r, 3, 6), v = mix(c, q).map((x) => x / n); if (v.some((x) => !Number.isInteger(x)) || c.every((x) => Math.abs(x) === n)) return null; const u = q.map((col) => `\\tfrac1${n}${V(col)}`);
    return F(`The vectors $\\vec q_1 = ${u[0]}$, $\\vec q_2 = ${u[1]}$ and $\\vec q_3 = ${u[2]}$ are orthonormal. Find $c_1, c_2, c_3$ with $${V(v)} = c_1\\vec q_1 + c_2\\vec q_2 + c_3\\vec q_3$.`, xs(c, ['c_1', 'c_2', 'c_3']), ['No system to solve: each weight is one dot product, $c_i = \\vec v \\cdot \\vec q_i$', ...q.map((col, i) => `$c_${i + 1} = \\frac{${dot(v, col)}}{${n}} = ${c[i]}$`)]);
  }],
  [1700, 80, (r) => {
    const { N: n, Q } = frame(r, [3, 7, 9, 11, 13, 14, 15, 17, 18, 21]), s = r() < 0.5 ? 1 : -1, at = int(r, 0, 2), A = Q.map((row) => row.map((x, j) => (j === at ? x * s : x))), B = A.map((row, i) => row.map((x, j) => (j === at ? ['p', 'q', 's'][i] : x))), c = T(A), o = c.filter((_, j) => j !== at), k = cross(o[0], o[1]);
    return F(`$\\frac{1}{${n}}${M(B)}$ is an orthogonal matrix with determinant $${s}$. Find $p$, $q$ and $s$.`, xs(c[at], ['p', 'q', 's']), [`The missing column is perpendicular to both others and has the same length, ${n}`, `The cross product of the known columns, over ${n}, is $${V(k.map((x) => x / n))}$, so the column is this or its negative`, `Determinant $${s}$ picks $${V(c[at])}$`]);
  }],
];
const projecting = [
  [1300, 50, (r) => {
    const a = full(r, 3, 4), k = nonzero(r, -8, 8) / pick(r, [1, 1, 2]), w = cross(a, vec(r, 3, 6)), p = mix([k], [a]), b = mix([1, 1], [p, w]); if (!sq(w) || b.some((x) => !Number.isInteger(x)) || big([b]) > 30) return null;
    return F(`Project $\\vec b = ${V(b)}$ onto the line through the origin along $\\vec a = ${V(a)}$. Give the projection $\\vec p$.`, xs(p, ['p_1', 'p_2', 'p_3']), [`$\\hat x = \\frac{\\vec a \\cdot \\vec b}{\\vec a \\cdot \\vec a} = \\frac{${dot(a, b)}}{${sq(a)}} = ${k}$`, `$\\vec p = ${k}${V(a)} = ${V(p)}$`, `Check: $\\vec b - \\vec p = ${V(w)}$ is perpendicular to $\\vec a$`]);
  }],
  [1550, 110, (r) => {
    const a = vec(r, 3, 2), b = vec(r, 3, 2), x = full(r, 2, 4), c = cross(a, b), g = gcd(gcd(c[0], c[1]), c[2]); if (!g || !dot(a, b)) return null; const n = c.map((z) => z / g + 0), m = nonzero(r, -3, 3), p = mix(x, [a, b]), t = mix([1, m], [p, n]); if (a.filter((z) => !z).length > 1 || b.filter((z) => !z).length > 1) return null;
    return F(`Find the point closest to $${V(t)}$ on the plane spanned by $\\vec a_1 = ${V(a)}$ and $\\vec a_2 = ${V(b)}$.`, xs(p, XYZ), ['The error must be perpendicular to both spanning vectors: $A^{\\mathsf T}A\\hat x = A^{\\mathsf T}\\vec b$', `$${M([[sq(a), dot(a, b)], [dot(a, b), sq(b)]])}\\hat x = ${M([[dot(a, t)], [dot(b, t)]])}$`, `$\\hat x = ${V(x)}$`, `$\\vec p = ${L(x, [V(a), V(b)])} = ${V(p)}$`]);
  }],
];
const projector = [
  [1550, 65, (r) => {
    const p = int(r, 1, 7), e = int(r, 1, 7), a = nonzero(r, -3, 4), b = nonzero(r, -3, 4); if (a === b || p === e) return null; const total = p * p + e * e;
    return N(`$P$ projects onto a subspace of $\\mathbb{R}^n$. A vector $\\vec x$ has $\\|\\vec x\\|^2 = ${total}$ and $\\|P\\vec x\\| = ${p}$. Find $\\|${L([a - b, b], ['P\\vec x', '\\vec x'])}\\|^2$.`, a * a * p * p + b * b * e * e, [`Split $\\vec x$ into $P\\vec x$ and the error $\\vec e = \\vec x - P\\vec x$, which are perpendicular`, `Pythagoras: $\\|\\vec e\\|^2 = ${total} - ${p * p} = ${e * e}$`, `The vector is $${L([a, b], ['P\\vec x', '\\vec e'])}$`, `Squared length: $${a * a} \\times ${p * p} + ${b * b} \\times ${e * e} = ${a * a * p * p + b * b * e * e}$`]);
  }],
  [1750, 80, (r) => {
    const a = pick(r, [-3, -2, -1, 1, 2, 3]), b = nonzero(r, -5, 5), s = a + b, u = full(r, 3, 3), m = nonzero(r, -2, 2), e = cross(u, vec(r, 3, 2)), p = u.map((x) => m * x), y = p.map((x, i) => x + e[i]), c = p.map((x, i) => s * x + a * e[i]); if (!s || e.every((x) => !x) || big([c]) > 60) return null;
    return F(`$P$ is the projection of $\\mathbb{R}^3$ onto the line through $${V(u)}$. Solve $(${L([a, b], ['I', 'P'])})\\vec y = ${V(c)}$.`, y.map((x, i) => [`$y_${i + 1}$`, x]), ['Split $\\vec y$ into its part $\\vec p$ on the line and its part $\\vec e$ perpendicular to it. $P$ keeps $\\vec p$ and removes $\\vec e$', `So the left side is $${co(s)}\\vec p ${a < 0 ? '-' : '+'} ${co(Math.abs(a))}\\vec e$`, `The part of $${V(c)}$ on the line is $${V(p.map((x) => s * x))}$. The rest is $${V(e.map((x) => a * x))}$`, `Divide each part by its own number: $\\vec p = ${V(p)}$ and $\\vec e = ${V(e)}$`, `$\\vec y = ${V(y)}$`]);
  }],
];
const dataLine = (r, m) => {
  const start = int(r, -2, 1), t = Array.from({ length: m }, (_, i) => start + i + (i === m - 1 ? int(r, 0, 1) : 0)), c = int(r, -4, 9), d = nonzero(r, -3, 3), e = Array(m).fill(0); for (let k = 0; k < 2; k++) { const [i, j, l] = sample(r, eye(m).map((_, z) => z), 3), s = int(r, -1, 1); e[i] += s * (t[j] - t[l]); e[j] += s * (t[l] - t[i]); e[l] += s * (t[i] - t[j]); }
  return sq(e) && big([e]) < 6 ? { t, c, d, e, y: t.map((x, i) => c + d * x + e[i]) } : null;
};
const fitting = [
  [1450, 90, (r) => {
    const q = dataLine(r, 4); if (!q) return null; const { t, y, c, d } = q, m = 4;
    return F(`Fit the line $y = c + dt$ by least squares to $${t.map((x, i) => `(${x}, ${y[i]})`).join(',\\ ')}$, written as $(t, y)$.`, [['$c$', c], ['$d$', d]], ['Normal equations: $A^{\\mathsf T}A\\hat x = A^{\\mathsf T}\\vec y$, where $A$ has a column of 1s and a column of times', `$\\sum t = ${sum(t)}$, $\\sum t^2 = ${sq(t)}$, $\\sum y = ${sum(y)}$, $\\sum ty = ${dot(t, y)}$`, `${system([[m, sum(t)], [sum(t), sq(t)]], [sum(y), dot(t, y)], ['c', 'd'])}`, `$c = ${c}$, $d = ${d}$`]);
  }],
  [1600, 130, (r) => {
    const q = dataLine(r, pick(r, [4, 5])); if (!q) return null; const { t, y, c, d, e } = q, m = t.length, mean = sum(y) / m, tot = sq(y) - m * mean * mean, R = 1 - sq(e) / tot; if (!exact(mean) || R < 0.1) return null;
    return N(`The least-squares line $y = c + dt$ is fitted to the points $${t.map((x, i) => `(${x}, ${y[i]})`).join(',\\ ')}$, written as $(t, y)$. Find $R^2$.`, R, [`The line is $y = ${poly([d, c], 't')}$`, `Residuals: $${V(e)}$, so $SS_{res} = ${sq(e)}$`, `The mean of $y$ is ${mean}, and $SS_{tot} = \\sum (y - ${P(mean)})^2 = ${d2(tot)}$`, `$R^2 = 1 - \\frac{${sq(e)}}{${d2(tot)}} = ${d2(R)}$`]);
  }],
];
const residuals = [
  [1600, 80, (r) => {
    const m = 5, start = int(r, -2, 3), t = eye(m).map((_, i) => start + i * 1 + (i > 2 ? 1 : 0)), e = vec(r, m, 5), [i, j] = sample(r, [0, 1, 2, 3, 4], 2).sort((a, b) => a - b), rest = [0, 1, 2, 3, 4].filter((k) => k !== i && k !== j), s = -sum(rest.map((k) => e[k])), w = -sum(rest.map((k) => e[k] * t[k])), b = (w - t[i] * s) / (t[j] - t[i]), a = s - b; if (!Number.isInteger(b) || Math.abs(a) > 9 || Math.abs(b) > 9 || rest.some((k) => !e[k])) return null;
    const row = e.map((x, k) => (k === i ? '$p$' : k === j ? '$q$' : x));
    return F('The line $y = c + dt$ was fitted by least squares. Two residuals $y - (c + dt)$ have been lost. Find $p$ and $q$.', [['$p$', a], ['$q$', b]], ['The residual vector is perpendicular to both columns of $A$: the 1s and the times', `Perpendicular to the 1s: $p + q = ${s}$`, `Perpendicular to the times: $${L([t[i], t[j]], ['p', 'q'])} = ${w}$`, `$p = ${a}$, $q = ${b}$`], { show: { table: { head: ['$t$', ...t], rows: [['residual', ...row]] } } });
  }],
  [1850, 140, (r) => {
    const A = grid(r, 3, 2, 2), lam = int(r, 1, 4), y = vec(r, 3, 3), x = mv(T(A), y), b = mix([1, lam], [mv(A, x), y]), G = mul(T(A), A), g = mv(T(A), b); if (!x[0] || !x[1] || rankOf(A) < 2 || !G[0][1] || big([b]) > 25) return null; const K = [[G[0][0] + lam, G[0][1]], [G[0][1], G[1][1] + lam]];
    return F(`Ridge regression: find the $\\vec x = (x_1, x_2)$ that minimises $\\|A\\vec x - \\vec b\\|^2 ${lam === 1 ? '+' : `+ ${lam}`}\\|\\vec x\\|^2$, where $A = ${M(A)}$ and $\\vec b = ${V(b)}$.`, xs(x), [`Setting the gradient to zero changes the normal equations to $(A^{\\mathsf T}A + ${lam === 1 ? '' : lam}I)\\vec x = A^{\\mathsf T}\\vec b$`, `$A^{\\mathsf T}A = ${M(G)}$ and $A^{\\mathsf T}\\vec b = ${V(g)}$`, `Solve $${M(K)}\\vec x = ${V(g)}$`, `$\\vec x = ${V(x)}$`]);
  }],
];
const perps = (r, k = 2) => { const u = vec(r, 3, k), v = vec(r, 3, k), c = cross(u, v), g = gcd(gcd(c[0], c[1]), c[2]); return dot(u, v) || !g || [u, v, c].some((w) => w.filter((x) => !x).length > 1) ? null : [u, v, c.map((x) => x / g + 0)]; };
const gramSchmidt = [
  [1400, 60, (r) => {
    const o = perps(r, 4); if (!o) return null; const [u, , w] = o, m = nonzero(r, -8, 8) / pick(r, [1, 2]), v = pick(r, [o[1], w]), a = mix([m, 1], [u, v]); if (a.some((x) => !Number.isInteger(x)) || big([v]) > 9 || sq(u) < 3 || Math.abs(m) === 1) return null;
    return F(`Gram-Schmidt starts with $\\vec a_1 = ${V(u)}$ and $\\vec a_2 = ${V(a)}$. It keeps $\\vec v_1 = \\vec a_1$. What is $\\vec v_2$, before it is scaled to length 1?`, [['first', v[0]], ['second', v[1]], ['third', v[2]]], [`Subtract the projection onto $\\vec v_1$: $\\frac{\\vec v_1 \\cdot \\vec a_2}{\\vec v_1 \\cdot \\vec v_1} = \\frac{${dot(u, a)}}{${sq(u)}} = ${m}$`, `$\\vec v_2 = ${V(a)} - ${P(m)}${V(u)} = ${V(v)}$`, `Check: $\\vec v_1 \\cdot \\vec v_2 = 0$`]);
  }],
  [1600, 120, (r) => {
    const o = perps(r); if (!o) return null; const [u, v, w] = o, s = nonzero(r, -2, 2), k = nonzero(r, -2, 2), l = nonzero(r, -3, 3), m = nonzero(r, -3, 3), a = mix([k, 1], [u, v]), z = mix([1, s], [[0, 0, 0], w]), b = mix([l, m, 1], [u, v, z]); if (big([a, b]) > 14 || big([z]) > 9) return null;
    return F(`Run Gram-Schmidt on $\\vec a_1 = ${V(u)}$, $\\vec a_2 = ${V(a)}$, $\\vec a_3 = ${V(b)}$, subtracting projections but never rescaling. What is $\\vec v_3$?`, [['first', z[0]], ['second', z[1]], ['third', z[2]]], [`$\\vec v_1 = ${V(u)}$`, `$\\vec v_2 = \\vec a_2 - ${P(k)}\\vec v_1 = ${V(v)}$`, `Multiples to remove from $\\vec a_3$: $\\frac{${dot(b, u)}}{${sq(u)}} = ${l}$ of $\\vec v_1$ and $\\frac{${dot(b, v)}}{${sq(v)}} = ${m}$ of $\\vec v_2$`, `$\\vec v_3 = ${V(z)}$`]);
  }],
];
const qr = [
  [1550, 80, (r) => {
    const { N: n, Q } = frame(r, [3, 7, 9]), [q1, q2] = T(Q), a = int(r, 1, 3) * n, b = nonzero(r, -9, 9), d = int(r, 1, 12), u = q1.map((x) => (x * a) / n), v = q1.map((x, i) => (x * b + q2[i] * d) / n); if (v.some((x) => !Number.isInteger(x)) || b % n === 0) return null;
    return F(`$A$ has columns $\\vec a_1 = ${V(u)}$ and $\\vec a_2 = ${V(v)}$. In $A = QR$, with a positive diagonal in $R$, find $r_{11}$, $r_{12}$ and $r_{22}$.`, [['$r_{11}$', a], ['$r_{12}$', b], ['$r_{22}$', d]], [`$r_{11} = \\|\\vec a_1\\| = \\sqrt{${sq(u)}} = ${a}$`, `$r_{12} = \\vec q_1 \\cdot \\vec a_2 = \\frac{${dot(u, v)}}{${a}} = ${b}$`, `What is left of $\\vec a_2$ has squared length $\\|\\vec a_2\\|^2 - r_{12}^2 = ${sq(v)} - ${b * b} = ${d * d}$`, `$r_{22} = ${d}$`]);
  }],
  [1850, 130, (r) => {
    const R = [[int(r, 1, 5), int(r, -4, 4), int(r, -4, 4)], [0, int(r, 1, 5), nonzero(r, -4, 4)], [0, 0, int(r, 1, 9)]], G = mul(T(R), R), g = (i, j) => `\\vec a_${i + 1} \\cdot \\vec a_${j + 1} = ${G[i][j]}`; if (!R[0][1] || !R[0][2]) return null;
    return N(`Three vectors have $${g(0, 0)}$, $${g(0, 1)}$, $${g(1, 1)}$, $${g(0, 2)}$, $${g(1, 2)}$, $${g(2, 2)}$. How far is the tip of $\\vec a_3$ from the plane spanned by $\\vec a_1$ and $\\vec a_2$?`, R[2][2], ['The distance is $r_{33}$ in the QR factorisation, and $R^{\\mathsf T}R = A^{\\mathsf T}A$ gives $R$ from the dot products alone', `$r_{11} = ${R[0][0]}$, $r_{12} = ${G[0][1]} \\div ${R[0][0]} = ${R[0][1]}$, $r_{13} = ${G[0][2]} \\div ${R[0][0]} = ${R[0][2]}$`, `$r_{22}^2 = ${G[1][1]} - ${R[0][1] ** 2}$, so $r_{22} = ${R[1][1]}$. Then $r_{23} = (${G[1][2]} - ${P(R[0][1] * R[0][2])}) \\div ${R[1][1]} = ${R[1][2]}$`, `$r_{33}^2 = ${G[2][2]} - ${R[0][2] ** 2} - ${R[1][2] ** 2} = ${R[2][2] ** 2}$, so the distance is ${R[2][2]}`]);
  }],
];

// ---------- Chapters 21 to 25: determinants, eigenvalues, flows
const rowOps = [
  [1400, 55, (r) => {
    const n = pick(r, [3, 4, 5]), d = nonzero(r, -6, 6), ops = []; let v = d; const why = [];
    for (let i = 0; i < 4; i++) { const [a, b] = sample(r, [1, 2, 3], 2), k = pick(r, [-3, -2, 2, 3]); const o = i === 0 ? int(r, 0, 3) : pick(r, [0, 1, 2, 3, 4]); if (o === 0) { ops.push(`swap rows ${a} and ${b}`); v = -v; why.push('the swap changes the sign'); } else if (o === 1) { ops.push(`multiply row ${a} by ${k}`); v *= k; why.push(`scaling one row multiplies by $${k}$`); } else if (o === 2) { ops.push(`add ${k} times row ${a} to row ${b}`); why.push('adding a multiple of another row changes nothing'); } else if (o === 3) { ops.push(`multiply the whole matrix by ${k}`); v *= k ** n; why.push(`scaling all ${n} rows multiplies by $${P(k)}^${n} = ${k ** n}$`); } else { ops.push('transpose'); why.push('transposing changes nothing'); } }
    if (Math.abs(v) > 30000 || new Set(ops).size < 4 || ops.filter((o) => o.startsWith('multiply the whole')).length > 1) return null;
    return N(`A $${n} \\times ${n}$ matrix has determinant $${d}$. In turn: ${ops.join('; ')}. What is the determinant now?`, v, [...why.map((w, i) => `${i + 1}: ${w}`), `Result: $${v}$`]);
  }],
  [1700, 85, (r) => {
    const A = grid(r, 3, 3, 3), k = det(A), d = nonzero(r, -9, 9), names = ['\\vec a', '\\vec b', '\\vec c']; if (Math.abs(k) < 2 || A.some((row) => row.filter(Boolean).length < 2) || A.flat().filter((x) => !x).length < 2) return null;
    return N(`The matrix with rows $\\vec a, \\vec b, \\vec c$ has determinant $${d}$. What is the determinant of the matrix with rows $${A.map((row) => L(row, names)).join(',\\ ')}$?`, k * d, [`The new matrix is $${M(A)}$ times the old one`, `Determinants multiply, so find the determinant of this matrix of weights: $${k}$`, `$${k} \\times ${P(d)} = ${k * d}$`]);
  }],
];
const areas = [
  [1450, 65, (r) => {
    const p = [vec(r, 2, 6), vec(r, 2, 6), vec(r, 2, 6)], u = mix([1, -1], [p[1], p[0]]), v = mix([1, -1], [p[2], p[0]]), d = det(T([u, v])), A = grid(r, 2, 2, 4), k = det(A); if (Math.abs(d) < 3 || Math.abs(k) < 2) return null;
    return N(`The triangle with corners $${p.map(V).join(',\\ ')}$ is moved by the matrix $${M(A)}$. What is the area of its image?`, Math.abs(d * k) / 2, [`Two edges from the first corner: $${V(u)}$ and $${V(v)}$`, `Triangle area: $\\frac12|\\det| = \\frac12 \\times ${Math.abs(d)} = ${Math.abs(d) / 2}$`, `The matrix scales every area by $|\\det| = ${Math.abs(k)}$`, `$${Math.abs(d) / 2} \\times ${Math.abs(k)} = ${Math.abs(d * k) / 2}$`]);
  }],
  [1700, 100, (r) => {
    const u = vec(r, 3, 4), v = vec(r, 3, 4), c = cross(u, v), g = c[2], z = full(r, 2, 4), vol = Math.abs(g) * int(r, 1, 4), base = c[0] * z[0] + c[1] * z[1], ks = [(vol - base) / g, (-vol - base) / g].sort((a, b) => a - b); if (Math.abs(g) < 2 || !ks.every(Number.isInteger) || !base || c.filter((x) => !x).length || big([ks]) > 20) return null;
    return F(`The box with edges $${V(u)}$, $${V(v)}$ and $(${z[0]}, ${z[1]}, k)$ from one corner has volume ${vol}. Find both values of $k$, smaller first.`, [['smaller $k$', ks[0]], ['larger $k$', ks[1]]], ['The volume is the absolute value of the determinant with these edges', `The cross product of the first two is $${V(c)}$, so the determinant is $${base} ${g < 0 ? '-' : '+'} ${Math.abs(g)}k$`, `Set it to ${vol} and to $-${vol}$: both signs are allowed because a box can be left- or right-handed`, `$k = ${ks[0]}$ or $k = ${ks[1]}$`]);
  }],
];
const cofactors = [
  [1500, 90, (r) => {
    const A = grid(r, 4, 4, 5), rows = shuffle(r, [0, 1, 2, 3]), cols = shuffle(r, [0, 1, 2, 3]); [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 0]].forEach(([i, j], z) => { if (z !== 4 || r() < 0.5) A[rows[i]][cols[j]] = 0; }); if (r() < 0.5) A[rows[1]][cols[1]] ||= nonzero(r, -4, 4);
    const j = cols[3], i = rows[0], m = minor(A, i, j), s = (i + j) % 2 ? -1 : 1, d = det(A); if (!d || Math.abs(d) > 400 || A.flat().filter((x) => !x).length > 8 || A[i].filter(Boolean).length !== 1) return null;
    return N(`Find the determinant of $${M(A)}$.`, d, [`Row ${i + 1} has a single nonzero entry, $${A[i][j]}$ in column ${j + 1}, so expand along it`, `The sign there is $(-1)^{${i + 1} + ${j + 1}} = ${s}$`, `The $3 \\times 3$ minor is $\\det ${M(m)} = ${det(m)}$`, `$${P(s)} \\times ${P(A[i][j])} \\times ${P(det(m))} = ${d}$`]);
  }],
  [1750, 100, (r) => {
    const a = nonzero(r, -4, 5), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), n = int(r, 4, 7), q = b * c, ds = [1, a]; for (let i = 2; i <= n; i++) ds.push(a * ds[i - 1] - q * ds[i - 2]); if (Math.abs(q) > 8 || Math.abs(ds[n]) > 5000 || !ds[n]) return null;
    return N(`${An(n)} $${n} \\times ${n}$ matrix has $${a}$ in every diagonal position, $${b}$ in every position just above the diagonal, $${c}$ in every position just below it, and 0 everywhere else. Find its determinant.`, ds[n], ['Let $D_n$ be the $n \\times n$ determinant. Expand along the first row, then along the first column of the second minor', `$D_n = ${a === 1 ? '' : a === -1 ? '-' : a}D_{n-1} - ${J(b, c)}D_{n-2} = ${L([a, -q], ['D_{n-1}', 'D_{n-2}'])}$`, `Start: $D_1 = ${a}$, $D_2 = ${ds[2]}$`, `Then ${ds.slice(3).map((x, i) => `$D_${i + 3} = ${x}$`).join(', ')}`]);
  }],
  [2050, 130, (r) => {
    const n = pick(r, [4, 5]), x = nonzero(r, -4, 5), gaps = Array.from({ length: n }, () => nonzero(r, -3, 4)), all = gaps.reduce((s, g) => s * g, 1), v = all + x * sum(gaps.map((g) => all / g)); if (new Set(gaps).size < 3 || !v || gaps.some((g) => !(g + x))) return null;
    return N(`Find the determinant of the $${n} \\times ${n}$ matrix with diagonal $${gaps.map((g) => g + x).join(',\\ ')}$ and every other entry equal to $${x}$.`, v, [`Split it as $${L([1, x], ['D', 'J'])}$, with $J$ all 1s and $D$ diagonal with entries $${gaps.join(',\\ ')}$`, 'The determinant is linear in each column. Any term using two columns of $J$ is zero, because those columns are equal', `So $\\det = \\prod d_i + ${P(x)}\\sum_i \\prod_{j \\ne i} d_j$`, `$\\prod d_i = ${all}$, and leaving out one $d_i$ at a time gives $${gaps.map((g) => all / g).join(',\\ ')}$, total $${sum(gaps.map((g) => all / g))}$`, `$${all} + ${P(x)}(${sum(gaps.map((g) => all / g))}) = ${v}$`]);
  }],
];
const cramer = [
  [1550, 90, (r) => {
    const A = grid(r, 3, 3, 4), d = det(A), i = int(r, 0, 2), b = vec(r, 3, 9), B = A.map((row, k) => row.map((x, j) => (j === i ? b[k] : x))), e = det(B), cof = [0, 1, 2].map((k) => (k + i) % 2 ? -det(minor(A, k, i)) : det(minor(A, k, i))); if (Math.abs(d) < 3 || Math.abs(d) > 40 || !e || A.flat().filter((x) => !x).length !== 2 || !exact(e / d) || Number.isInteger(e / d) === (r() < 0.5)) return null;
    return N(`Find only $${XYZ[i]}$ from ${system(A, b)}.`, e / d, [`Cramer's rule gives one unknown alone: put the right-hand side into column ${i + 1}, and divide by $\\det A$`, `The two determinants differ only in column ${i + 1}. Expand both along it: the three cofactors are the same, $${cof.join(',\\ ')}$`, `$\\det A = ${A.map((w, k) => J(w[i], cof[k])).join(' + ')} = ${d}$`, `With the right-hand side: $${b.map((x, k) => J(x, cof[k])).join(' + ')} = ${e}$`, `$${XYZ[i]} = \\frac{${e}}{${d}} = ${round(e / d, 2)}$`]);
  }],
  [1700, 75, (r) => {
    const n = pick(r, [2, 3, 4]), a = pick(r, [-3, -2, 2, 3, 4, 5]), b = pick(r, [-2, -1, 2, 3, 4, 6]), k = pick(r, [1, 1, 2, -1, -2, 3]), parts = sample(r, [['A^2', a * a, `$\\det A^2 = ${a * a}$`], ['A^{\\mathsf T}', a, `$\\det A^{\\mathsf T} = ${a}$`], ['B^{-1}', 1 / b, `$\\det B^{-1} = ${frac(1, b)}$`], ['A^{-1}', 1 / a, `$\\det A^{-1} = ${frac(1, a)}$`], ['B^3', b ** 3, `$\\det B^3 = ${b ** 3}$`], ['\\operatorname{adj}(A)', a ** (n - 1), `$\\det \\operatorname{adj}(A) = ${P(a)}^{${n - 1}} = ${a ** (n - 1)}$, from $A\\operatorname{adj}(A) = (\\det A)I$`], ['\\operatorname{adj}(B)', b ** (n - 1), `$\\det \\operatorname{adj}(B) = ${P(b)}^{${n - 1}} = ${b ** (n - 1)}$, from $B\\operatorname{adj}(B) = (\\det B)I$`]], 3), v = k ** n * parts.reduce((s, p) => s * p[1], 1); if (!exact(v) || Math.abs(v) > 5000 || !parts.some((p) => p[0].includes('adj'))) return null;
    return N(`$A$ and $B$ are $${n} \\times ${n}$ with $\\det A = ${a}$ and $\\det B = ${b}$. Find $\\det(${k === 1 ? '' : k === -1 ? '-' : k}${parts.map((p) => p[0]).join('\\,')})$.`, v, [...parts.map((p) => p[2]), ...(k === 1 ? [] : [`The factor $${k}$ scales all ${n} rows: $${P(k)}^${n} = ${k ** n}$`]), `Multiply everything: $${round(v, 2)}$`]);
  }],
];
const eigenpairs = [
  [1300, 50, (r) => {
    const p = int(r, -8, 8), q = int(r, p + 1, 10), a = int(r, -7, 9), d = p + q - a, bc = a * d - p * q; if (!bc || Math.abs(bc) > 36 || Math.abs(d) > 12) return null; const b = pick(r, [1, 2, 3, 4, 5, 6, -1, -2, -3, -4].filter((x) => bc % x === 0));
    return F(`Find the eigenvalues of $${M([[a, b], [bc / b, d]])}$.`, [['smaller', p], ['larger', q]], [`Trace $${a} + ${P(d)} = ${p + q}$ and determinant $${a * d} - ${P(bc)} = ${p * q}$`, `Solve $${poly([1, -p - q, p * q], '\\lambda ')} = 0$: two numbers with sum $${p + q}$ and product $${p * q}$`, `$\\lambda = ${p}$ and $\\lambda = ${q}$`]);
  }],
  [1700, 120, (r) => {
    const S = uni(r, 3, 2, 4), ls = vec(r, 3, 5), A = mul(mul(S, eye(3).map((row, i) => row.map((x) => x * ls[i]))), inverse(S)), v = T(S)[0]; if (new Set(ls).size < 3 || big(A) > 15 || !ls[0] || v.filter((x) => !x).length > 1) return null; const [p, q] = ls.slice(1).sort((a, b) => a - b), e = ls[0] * p * q;
    return F(`$${V(v)}$ is an eigenvector of $A = ${M(A)}$. Find its eigenvalue, then the other two.`, [['its eigenvalue', ls[0]], ['smaller other', p], ['larger other', q]], [`Multiply: $A${V(v)} = ${V(mv(A, v))}$, which is $${ls[0]}$ times the vector`, `Trace: the other two add to $${sum(ls)} - ${P(ls[0])} = ${p + q}$`, `Determinant: $\\det A = ${e}$, so they multiply to $${e} \\div ${P(ls[0])} = ${p * q}$`, `They are $${p}$ and $${q}$`]);
  }],
];
const spectralMap = [
  [1500, 65, (r) => {
    const ls = vec(r, 3, 4).sort((x, y) => x - y), a = nonzero(r, -4, 4), b = nonzero(r, -6, 6), f = (x) => x * x + a * x + b, out = ls.map(f), pr = out.reduce((s, x) => s * x, 1); if (new Set(ls).size < 3 || Math.abs(pr) > 5000 || !pr) return null;
    return F(`A $3 \\times 3$ matrix $A$ has eigenvalues $${ls.join(',\\ ')}$. Let $B = ${L([1, a, b], ['A^2', 'A', 'I'])}$. Find the trace and determinant of $B$.`, [['trace', sum(out)], ['determinant', pr]], ['An eigenvector of $A$ is an eigenvector of $B$, with $\\lambda$ replaced by the same polynomial', `$${L([1, a, b], ['\\lambda^2', '\\lambda', ''])}$ takes the values $${out.join(',\\ ')}$`, `Trace $${sum(out)}$, determinant $${pr}$`]);
  }],
  [1750, 80, (r) => {
    const n = int(r, 3, 6), k = int(r, 1, 2), a = pick(r, [-3, -2, -1, 2, 3]), b = nonzero(r, -5, 5), s = a + b, on = grid(r, k, n, 3), times = (m) => (m === 1 ? 'once' : `${m} times`); if (!s || Math.abs(s) > 5 || on.flat().some((x) => !x) || rankOf(on) < k) return null; const v = a ** (n - k) * s ** k;
    return N(`$P$ is the projection of $\\mathbb{R}^{${n}}$ onto the span of ${on.map((u) => `$${V(u)}$`).join(' and ')}. Find $\\det(${L([a, b], ['I', 'P'])})$.`, v, ['The exact vectors do not matter, only the dimension of their span', `$P$ keeps every vector of the span, so it has eigenvalue 1 there (dimension ${k}). It sends everything perpendicular to 0, so it has eigenvalue 0 there (dimension ${n - k})`, `The same vectors are eigenvectors of $${L([a, b], ['I', 'P'])}$, with eigenvalue $${s}$ (${times(k)}) and $${a}$ (${times(n - k)})`, `The determinant is the product of all ${n}: $${P(s)}^{${k}} \\times ${P(a)}^{${n - k}} = ${v}$`]);
  }],
  [1800, 90, (r) => {
    const ls = vec(r, 3, 12).sort((x, y) => x - y), [p, q, s] = ls, t = sum(ls), e = (t * t - sq(ls)) / 2, d = p * q * s, near0 = [...ls].sort((x, y) => Math.abs(x) - Math.abs(y))[0], at0 = ls.indexOf(near0), rest = ls.filter((_, k) => k !== at0); if (new Set(ls).size < 2 || !near0) return null;
    return F(`A real $3 \\times 3$ matrix has $\\operatorname{tr} A = ${t}$, $\\operatorname{tr}(A^2) = ${sq(ls)}$ and $\\det A = ${d}$. Find its eigenvalues in increasing order, with repeats.`, [['$\\lambda_1$', p], ['$\\lambda_2$', q], ['$\\lambda_3$', s]], [`The sum is $${t}$ and the sum of squares is $${sq(ls)}$`, `Sum of products in pairs: $\\frac12(${P(t)}^2 - ${sq(ls)}) = ${e}$`, `Characteristic polynomial: $${poly([1, -t, e, -d], '\\lambda ')}$`, `Whole roots divide ${Math.abs(d)}. Trying small ones finds $${near0}$, and dividing by $${L([1, -near0], ['\\lambda', ''])}$ leaves $${poly([1, near0 - t, d / near0], '\\lambda ')}$`, `Its roots are $${rest.join('$ and $')}$`]);
  }],
  [1900, 120, (r) => {
    const n = int(r, 5, 40), c = int(r, 1, n - 1), p = nonzero(r, -6, 6), q = nonzero(r, -6, 6); if (p === q) return null; const [Ap, Aq] = [p, q].map((x) => L([1, -x], ['A', 'I'])), t = p * (n - c) + q * c;
    return N(`$A$ is a real $${n} \\times ${n}$ matrix with $${L([1, -p - q, p * q], ['A^2', 'A', 'I'])} = 0$, and $${Ap}$ has rank ${c}. What is the trace of $A$?`, t, [`The equation factors as $(${Ap})(${Aq}) = 0$. So every eigenvalue is $${p}$ or $${q}$`, `The eigenvectors for $${p}$ fill the nullspace of $${Ap}$, of dimension $${n} - ${c} = ${n - c}$`, `$(${Aq})(${Ap}) = 0$ too, so everything $${Ap}$ puts out is an eigenvector for $${q}$: a space of dimension ${c}`, `Together that is ${n} independent eigenvectors, so $${p}$ counts ${n - c === 1 ? 'once' : `${n - c} times`} and $${q}$ ${c === 1 ? 'once' : `${c} times`}`, `The trace is the sum of all eigenvalues: $${D([n - c, c], [p, q])} = ${t}$`]);
  }],
  [2000, 130, (r) => {
    const [a, b, c] = vec(r, 3, 5), n = pick(r, [4, 5]), s = [3, a, a * a - 2 * b, a * (a * a - 2 * b) - b * a + 3 * c]; for (let k = 4; k <= n; k++) s.push(a * s[k - 1] - b * s[k - 2] + c * s[k - 3]); if (!a || !b || !c || Math.abs(s[n]) > 5000) return null;
    return N(`A $3 \\times 3$ matrix has $\\operatorname{tr}A = ${s[1]}$, $\\operatorname{tr}(A^2) = ${s[2]}$ and $\\operatorname{tr}(A^3) = ${s[3]}$. Find $\\operatorname{tr}(A^${n})$.`, s[n], ['Write $p_k = \\operatorname{tr}(A^k)$, the sum of $k$th powers of the eigenvalues, and let the characteristic polynomial be $\\lambda^3 - e_1\\lambda^2 + e_2\\lambda - e_3$', `$e_1 = ${a}$ and $e_2 = \\frac12(e_1^2 - p_2) = ${b}$`, `$p_3 = e_1p_2 - e_2p_1 + 3e_3$ gives $e_3 = ${c}$`, `Every eigenvalue obeys the polynomial, so $p_{k+3} = ${L([a, -b, c], ['p_{k+2}', 'p_{k+1}', 'p_k'])}$`, ...s.slice(4).map((x, i) => `$p_${i + 4} = ${x}$`)]);
  }],
];
const spirals = [
  [1450, 55, (r) => {
    const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), k = int(r, 2, 4), x = full(r, 2, 5), s = a * a + b * b; if (s > 20) return null;
    return N(`$A = ${M([[a, -b], [b, a]])}$. Find $\\|A^{${k}}\\vec x\\|^2$ for $\\vec x = ${V(x)}$.`, s ** k * sq(x), [`The eigenvalues are $${C(a, b)}$ and $${C(a, -b)}$. $A$ turns the plane and stretches every vector by $|\\lambda| = \\sqrt{${s}}$`, `Each step multiplies squared length by ${s}`, `$${s}^${k} \\times ${sq(x)} = ${s ** k * sq(x)}$`]);
  }],
  [1800, 90, (r) => {
    const kind = pick(r, [[1, 1, 3, -1, 60], [2, 2, 4, -1, 45], [3, 3, 6, -1, 30], [0, 1, 2, -1, 90]]), s = nonzero(r, -3, 3), t = kind[0] * s, d = kind[0] ? kind[1] * s * s : int(r, 1, 6), n = kind[2], a = int(r, -9, 9), e = t - a, bc = a * e - d; if (Math.abs(bc) > 90 || !bc || (n === 2 && r() < 0.85)) return null; const b = pick(r, [1, 2, 3, 4, 5, 7, -1, -2, -3, -5, -7].filter((x) => bc % x === 0)), c = n === 3 ? -(s ** 3) : -(d ** (n / 2)), ang = s < 0 && kind[0] ? 180 - kind[4] : kind[4];
    return F(`$A = ${M([[a, b], [bc / b, e]])}$. Find the smallest $n \\ge 1$ for which $A^n$ is a multiple of $I$, and that multiple.`, [['$n$', n], ['multiple', c]], [`Trace $${t}$, determinant ${d}: $\\lambda = \\frac{${t} \\pm \\sqrt{${t * t - 4 * d}}}{2}$, a complex pair with $|\\lambda| = \\sqrt{${d}}$`, `The angle has $\\cos\\theta = \\frac{${t}}{2\\sqrt{${d}}}$, so $\\theta = \\pm ${ang}^\\circ$`, `$\\lambda^n$ must be real, so $n \\times ${ang}^\\circ$ must be a multiple of $180^\\circ$: $n = ${n}$`, `$\\lambda^${n} = ${c}$ for both eigenvalues`]);
  }],
];
const pairOf = (r, pool = [-3, -2, -1, 1, 2, 3], max = 14) => { const S = grid(r, 2, 2, 3), d = det(S), [p, q] = sample(r, pool, 2), A = Math.abs(d) >= 1 ? mul(mul(S, [[p, 0], [0, q]]), inverse(S)).map((row) => row.map((x) => Math.round(x * 1e6) / 1e6 + 0)) : null, [u, v] = T(S); return !A || A.flat().some((x) => !Number.isInteger(x) || !x) || big(A) > max || gcd(...u) > 1 || gcd(...v) > 1 ? null : { A, p, q, u, v }; };
/** The two steps that find eigenvalues and eigenvectors. */
const solveEigen = (A, p, q, u, v) => { const less = (k) => M(A.map((w, i) => w.map((x, j) => x - (i === j ? k : 0)))), name = (k) => `A ${k < 0 ? '+' : '-'} ${co(Math.abs(k))}I`; return [`The eigenvalues solve $${poly([1, -p - q, p * q], '\\lambda ')} = 0$: they are $${p}$ and $${q}$`, `$${name(p)} = ${less(p)}$ sends $${V(u)}$ to $\\vec 0$, and $${name(q)} = ${less(q)}$ sends $${V(v)}$ to $\\vec 0$: these are the eigenvectors`]; };
const powers = [
  [1550, 95, (r) => {
    const g = pairOf(r, [-2, -1, 1, 2, 3, 4, -3]); if (!g) return null; const { A, p, q, u, v } = g, c = nonzero(r, -3, 3), d = nonzero(r, -3, 3), x = mix([c, d], [u, v]), n = int(r, 4, 6), y = mix([c * p ** n, d * q ** n], [u, v]); if (big([y]) > 6000 || x.every((z) => !z)) return null;
    return F(`$A = ${M(A)}$. Find $A^{${n}}\\vec x$ for $\\vec x = ${V(x)}$.`, [['first entry', y[0]], ['second entry', y[1]]], [...solveEigen(A, p, q, u, v), `Split the start: $${V(x)} = ${L([c, d], [V(u), V(v)])}$`, `Each part is only multiplied: $${P(p)}^{${n}} = ${p ** n}$ and $${P(q)}^{${n}} = ${q ** n}$`, `$${L([c * p ** n, d * q ** n], [V(u), V(v)])} = ${V(y)}$`]);
  }],
  [1700, 110, (r) => {
    const [p, q] = sample(r, [-4, -3, -2, -1, 1, 2, 3, 4, 5], 2).sort((a, b) => a - b), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), x0 = a + b, x1 = a * p + b * q; if (p === -q) return null;
    return F(`$a_0 = ${x0}$, $a_1 = ${x1}$ and $a_{k+1} = ${L([p + q, -p * q], ['a_k', 'a_{k-1}'])}$. Then $a_k = \\alpha\\,\\lambda^k + \\beta\\,\\mu^k$ with $\\lambda < \\mu$. Find all four numbers.`, [['$\\lambda$', p], ['$\\mu$', q], ['$\\alpha$', a], ['$\\beta$', b]], [`One step multiplies $(a_k, a_{k-1})$ by $${M([[p + q, -p * q], [1, 0]])}$`, `Its eigenvalues solve $${poly([1, -p - q, p * q], '\\lambda ')} = 0$: $${p}$ and $${q}$`, `Fit the start: $\\alpha + \\beta = ${x0}$ and $${L([p, q], ['\\alpha ', '\\beta '])} = ${x1}$`, `$\\alpha = ${a}$, $\\beta = ${b}$`]);
  }],
];
const defective = [
  [1550, 75, (r) => {
    const a = int(r, -15, 15), m = nonzero(r, -9, 9), bc = -m * m, b = pick(r, [1, 2, 3, 4, 5, 6, 9, 12, -1, -2, -3, -4, -9].filter((x) => bc % x === 0)), c = bc / b, ks = [a - 2 * m, a + 2 * m].sort((x, y) => x - y);
    return F(`For two values of $k$ the matrix $${M([[a, b], [c, 'k']])}$ is not diagonalisable, even with complex numbers. Find both, smaller first.`, [['smaller $k$', ks[0]], ['larger $k$', ks[1]]], ['Two different eigenvalues always give two independent eigenvectors. So the eigenvalue must be repeated, and the matrix is no multiple of $I$', 'A repeated root needs $t^2 - 4d = 0$, with $t$ the trace and $d$ the determinant', `$(${a} + k)^2 - 4(${a === 0 ? '0' : L([a], ['k'])} + ${m * m}) = (k - ${P(a)})^2 - ${4 * m * m}$`, `$k - ${P(a)} = \\pm ${2 * Math.abs(m)}$, so $k = ${ks[0]}$ or $k = ${ks[1]}$`]);
  }],
  [1800, 100, (r) => {
    const l = nonzero(r, -5, 6), u = nonzero(r, -5, 6), a = nonzero(r, -6, 6), c = nonzero(r, -6, 6), g = u - l, up = r() < 0.5; if (!g || (a * c) % g || Math.abs(a * c / g) > 20) return null; const b = (a * c) / g, A = [[l, a, 'k'], [0, u, c], [0, 0, l]], B = up ? A : T(A);
    return N(`For exactly one value of $k$ the matrix $${M(B)}$ is diagonalisable. Find $k$.`, b, [`The eigenvalues are on the diagonal: $${l}$ twice and $${u}$ once`, `So $${l}$ needs two independent eigenvectors, and $${L([1, -l], ['A', 'I'])}$ must have rank 1`, `The only rows and columns left with entries form the block $${M(up ? [[a, 'k'], [g, c]] : [[a, g], ['k', c]])}$. Rank 1 means that its determinant is 0`, `$${a * c} = ${g === 1 ? '' : g === -1 ? '-' : g}k$, so $k = ${b}$`]);
  }],
];
const pw2 = (x) => 2 ** x;
const flows = [
  [1600, 95, (r) => {
    const g = pairOf(r, [-4, -3, -2, -1, 1, 2, 3], 12); if (!g) return null; let { A, p, q, u, v } = g, c = nonzero(r, -3, 3), d = nonzero(r, -3, 3); if (p > q) [p, q, u, v] = [q, p, v, u]; const x = mix([c, d], [u, v]), i = int(r, 0, 1); if (!u[i] || !v[i]) return null; const e = (k) => (k === 1 ? 'e^t' : k === -1 ? 'e^{-t}' : `e^{${k}t}`);
    return F(`$\\vec u' = ${M(A)}\\vec u$ with $\\vec u(0) = ${V(x)}$. The ${nth(i + 1)} component is $\\alpha e^{at} + \\beta e^{bt}$ with $a < b$. Find all four numbers.`, [['$a$', p], ['$b$', q], ['$\\alpha$', c * u[i]], ['$\\beta$', d * v[i]]], [...solveEigen(A, p, q, u, v), `Split the start: $${V(x)} = ${L([c, d], [V(u), V(v)])}$`, `Each part rides its own exponential: $\\vec u(t) = ${L([c, d], [`${e(p)}${V(u)}`, `${e(q)}${V(v)}`])}$`, `The ${nth(i + 1)} component is $${L([c * u[i], d * v[i]], [e(p), e(q)])}$`]);
  }],
  [1750, 110, (r) => {
    const g = pairOf(r, [-2, -1, 1, 2, 3, 4], 12); if (!g) return null; const { A, p, q, u, v } = g, c = nonzero(r, -4, 4), d = nonzero(r, -4, 4), x = mix([c, d], [u, v]), k = pick(r, [2, 2, 3]), y = mix([c * k ** p, d * k ** q], [u, v]); if (!y.every(exact) || !x.some(Boolean)) return null;
    return F(`$\\vec u' = ${M(A)}\\vec u$ and $\\vec u(0) = ${V(x)}$. Find $\\vec u(\\ln ${k})$ exactly, where $\\ln$ is the natural log.`, [['first entry', y[0]], ['second entry', y[1]]], [...solveEigen(A, p, q, u, v), `Split the start: $${V(x)} = ${L([c, d], [V(u), V(v)])}$`, `At $t = \\ln ${k}$, $e^{\\lambda t} = ${k}^\\lambda$: the factors are $${frac(...(p < 0 ? [1, k ** -p] : [k ** p]))}$ and $${frac(...(q < 0 ? [1, k ** -q] : [k ** q]))}$`, `$\\vec u = ${V(y.map((z) => round(z, 2)))}$`]);
  }],
];
const stability = [
  [1650, 90, (r) => {
    const d = int(r, 1, 6), lo = int(r, -12, -d - 1), b = lo * d, first = r() < 0.5, u = pick(r, [1, 2, 3, 4, -1, -2, -3, -4].filter((x) => b % x === 0)), w = b / u, s = int(r, -5, 5), A = [[s ? `k ${s > 0 ? '+' : '-'} ${Math.abs(s)}` : 'k', u], [w, d]]; const B = first ? A : [[d, w], [u, A[0][0]]];
    return F(`Every solution of $\\vec u' = ${M(B)}\\vec u$ tends to $\\vec 0$ exactly when $k$ lies strictly between two numbers. Find them.`, [['lower', lo - s], ['upper', -d - s]], ['Both eigenvalues need negative real part. For a $2 \\times 2$ matrix that means trace below 0 and determinant above 0', `Trace: $k ${s < 0 ? '-' : '+'} ${Math.abs(s)} + ${d} < 0$, so $k < ${-d - s}$`, `Determinant: $${d}(k ${s < 0 ? '-' : '+'} ${Math.abs(s)}) - ${P(b)} > 0$, so $k > ${lo - s}$`]);
  }],
  [1850, 110, (r) => {
    const l = pick(r, [-3, -2, -1, 0, 1, 2]), a = nonzero(r, -3, 3), b = nonzero(r, -3, 3), m = pick(r, [1, 1, -1, 2, -2]), n = [[-a * b * m, a * a * m], [-b * b * m, a * b * m]], A = n.map((row, i) => row.map((x, j) => x + (i === j ? l : 0))), x = full(r, 2, 4), t = int(r, 2, 6), y = mix([1, t], [x, mv(n, x)]); if (gcd(a, b) > 1 || !mv(n, x).some(Boolean) || !l) return null;
    return F(`$\\vec u' = ${M(A)}\\vec u$ with $\\vec u(0) = ${V(x)}$. Then $\\vec u(${t}) = e^{${l * t}}\\vec w$. Find $\\vec w$.`, xs(y, ['w_1', 'w_2']), [`Trace $${2 * l}$ and determinant ${l * l} give one repeated eigenvalue, $${l}$`, `$N = A ${l < 0 ? '+' : '-'} ${Math.abs(l) === 1 ? '' : Math.abs(l)}I = ${M(n)}$ has $N^2 = 0$, so the series stops: $e^{At} = e^{${l === 1 ? '' : l === -1 ? '-' : l}t}(I + tN)$`, `$N\\vec u(0) = ${V(mv(n, x))}$`, `$\\vec w = ${V(x)} + ${t}${V(mv(n, x))} = ${V(y)}$`]);
  }],
];

// ---------- Chapters 26 to 32: symmetric matrices, Jordan form, SVD, bases, complex vectors
const spectral = [
  [1550, 80, (r) => {
    const a = int(r, 1, 4), b = nonzero(r, -4, 4), n = a * a + b * b, m = nonzero(r, -3, 3), l = int(r, -9, 9), p = l + m * n; if (gcd(a, b) > 1 || Math.abs(p) > 40) return null; const A = [[l + m * a * a, m * a * b], [m * a * b, l + m * b * b]];
    return F(`A symmetric $2 \\times 2$ matrix $A$ has eigenvalue $${p}$ with eigenvector $${V([a, b])}$. Its other eigenvalue is $${l}$. Find its entries.`, [['$a_{11}$', A[0][0]], ['$a_{12}$', A[0][1]], ['$a_{22}$', A[1][1]]], [`Symmetry makes the other eigenvector perpendicular: $${V([-b, a])}$`, `$A = ${L([p, l], ['P_1', 'P_2'])}$, with $P_1 = \\frac1{${n}}${M([[a * a, a * b], [a * b, b * b]])}$ and $P_2 = I - P_1$`, `So $A = ${L([l, p - l], ['I', 'P_1'])} = ${M(A)}$`]);
  }],
  [1800, 100, (r) => {
    const v = full(r, 3, 3), n = sq(v), m = nonzero(r, -3, 3), l = nonzero(r, -5, 6), x = vec(r, 3, 5), s = dot(v, x), y = mix([l, m * s], [x, v]), g = gcd(gcd(v[0], v[1]), v[2]); if (g > 1 || !s || Math.abs(m * n) > 45 || x.filter((z) => !z).length > 1) return null;
    return F(`A symmetric $3 \\times 3$ matrix $A$ has eigenvalue $${l + m * n}$ with eigenvector $${V(v)}$. Its other two eigenvalues are both $${l}$. Find $A${V(x)}$.`, [['first', y[0]], ['second', y[1]], ['third', y[2]]], [`Every vector perpendicular to $\\vec v = ${V(v)}$ is multiplied by $${l}$`, `Part of $\\vec x$ along $\\vec v$: $\\frac{${s}}{${n}}\\vec v$`, `$A\\vec x = ${L([l], ['\\vec x'])} + (${l + m * n} - ${P(l)})\\frac{${s}}{${n}}\\vec v = ${L([l, m * s], ['\\vec x', '\\vec v'])}$`, `$= ${V(y)}$`]);
  }],
];
const symmetricPowers = [
  [1600, 85, (r) => {
    const p = int(r, -4, 5), q = nonzero(r, -4, 4), x = full(r, 2, 5), n = int(r, 3, 5), a = x[0] + x[1], b = x[0] - x[1], v = ((p + q) ** n * a * a + (p - q) ** n * b * b) / 2; if (!a || !b || !p || Math.abs(v) > 30000 || p === q || p === -q) return null;
    return N(`$A = ${M([[p, q], [q, p]])}$ and $\\vec x = ${V(x)}$. Find $\\vec x^{\\mathsf T}A^{${n}}\\vec x$.`, v, [`Eigenvectors $(1, 1)$ and $(1, -1)$ are perpendicular, with eigenvalues $${p + q}$ and $${p - q}$`, `Squared lengths of the parts of $\\vec x$ along them: $\\frac{${a * a}}2$ and $\\frac{${b * b}}2$`, `Each is multiplied by $\\lambda^{${n}}$: $${P(p + q)}^{${n}} \\cdot \\frac{${a * a}}2 + ${P(p - q)}^{${n}} \\cdot \\frac{${b * b}}2$`, `$= ${v}$`]);
  }],
  [1800, 110, (r) => {
    const a = int(r, 1, 11), c = int(r, 1, 11), b = nonzero(r, -8, 8), d = a * c - b * b; if (d <= 0) return null; const R = [[a, b], [b, c]], A = mul(R, R), t = a + c;
    return F(`$A = ${M(A)}$ has exactly one symmetric square root $R$ with positive eigenvalues, so $R^2 = A$. Find its entries.`, [['$r_{11}$', a], ['$r_{12}$', b], ['$r_{22}$', c]], [`$\\det R = \\sqrt{\\det A} = \\sqrt{${det(A)}} = ${d}$`, `If $R$ has eigenvalues $\\mu_1, \\mu_2$ then $(\\mu_1 + \\mu_2)^2 = \\operatorname{tr}A + 2\\det R = ${A[0][0] + A[1][1]} + ${2 * d}$, so $\\operatorname{tr}R = ${t}$`, `Every $2 \\times 2$ matrix obeys $R^2 - (\\operatorname{tr}R)R + (\\det R)I = 0$, so $R = \\frac{1}{${t}}(A + ${d}I)$`, `$R = ${M(R)}$`]);
  }],
];
const definite = [
  [1400, 60, (r) => {
    const a = int(r, 2, 24), c = int(r, 2, 24), top = r() < 0.5, k = Math.ceil(Math.sqrt(4 * a * c)) - 1; if (a * c < 3) return null;
    return top ? N(`What is the largest whole number $k$ for which $${L([a], ['x^2'])} + kxy + ${L([c], ['y^2'])}$ is positive for every $(x, y) \\ne (0, 0)$?`, k, [`The matrix is $${M([[a, 'k/2'], ['k/2', c]])}$: the cross term is shared between two entries`, `Positive definite needs $${a * c} - \\frac{k^2}{4} > 0$, so $k^2 < ${4 * a * c}$`, `The largest whole number is $${k}$`]) : N(`How many whole numbers $t$, of either sign, make $${M([[a, 't'], ['t', c]])}$ positive definite?`, 2 * (Math.ceil(Math.sqrt(a * c)) - 1) + 1, [`The first minor, ${a}, is positive already`, `The determinant must be positive: $t^2 < ${a * c}$`, `So $|t| \\le ${Math.ceil(Math.sqrt(a * c)) - 1}$, which allows ${2 * (Math.ceil(Math.sqrt(a * c)) - 1) + 1} values`]);
  }],
  [1700, 85, (r) => {
    const a = int(r, 2, 9), c = int(r, 2, 9), p = nonzero(r, -6, 6), q = nonzero(r, -6, 6), s = nonzero(r, -4, 4), d = a * c - s * s, num = a * q * q - 2 * p * q * s + c * p * p; if (d <= 0) return null; const e = num / d, k = Math.floor(e + 1e-9) + 1;
    return N(`What is the smallest whole number $t$ that makes $${M([[a, s, p], [s, c, q], [p, q, 't']])}$ positive definite?`, k, [`Use the leading minors. The first two are ${a} and $${a * c} - ${s * s} = ${d}$, both positive`, `The full determinant is $${d}t - ${num}$`, `It is positive when $t > \\frac{${num}}{${d}}${Number.isInteger(e) ? ` = ${e}` : ` \\approx ${d2(e)}`}$, so $t = ${k}$`]);
  }],
];
const choleskys = [
  [1400, 60, (r) => {
    const a = int(r, 1, 6), m = nonzero(r, -9, 9) / 2, d = nonzero(r, -15, 20), b = 2 * a * m, c = a * m * m + d; if (!Number.isInteger(c) || !Number.isInteger(b) || !c || Math.abs(m) === 1) return null;
    return F(`Write $${L([a, b, c], ['x^2', 'xy', 'y^2'])}$ as $d_1(x + my)^2 + d_2y^2$.`, [['$d_1$', a], ['$m$', m], ['$d_2$', d]], [`Completing the square is elimination on $${M([[a, b / 2], [b / 2, c]])}$`, `First pivot $d_1 = ${a}$, multiplier $m = ${b / 2} \\div ${a} = ${m}$`, `Second pivot $d_2 = ${c} - ${J(m, b / 2)} = ${d}$${d < 0 ? ', negative, so the form is a saddle' : ''}`]);
  }],
  [1700, 100, (r) => {
    const R = [[int(r, 1, 4), nonzero(r, -4, 4), nonzero(r, -4, 4)], [0, int(r, 1, 5), nonzero(r, -4, 4)], [0, 0, int(r, 1, 6)]], A = mul(T(R), R);
    return F(`$A = ${M(A)}$ is $R^{\\mathsf T}R$, where $R$ is upper triangular with a positive diagonal. Find $r_{22}$, $r_{23}$ and $r_{33}$.`, [['$r_{22}$', R[1][1]], ['$r_{23}$', R[1][2]], ['$r_{33}$', R[2][2]]], [`Top row: $r_{11} = ${R[0][0]}$, $r_{12} = ${R[0][1]}$, $r_{13} = ${R[0][2]}$`, `$r_{22}^2 = ${A[1][1]} - ${R[0][1] ** 2} = ${R[1][1] ** 2}$, so $r_{22} = ${R[1][1]}$`, `$r_{23} = (${A[1][2]} - ${P(R[0][1] * R[0][2])}) \\div ${R[1][1]} = ${R[1][2]}$`, `$r_{33}^2 = ${A[2][2]} - ${R[0][2] ** 2} - ${R[1][2] ** 2} = ${R[2][2] ** 2}$, so $r_{33} = ${R[2][2]}$`]);
  }],
];
const partitions = (n, max = n) => (n ? Array.from({ length: Math.min(n, max) }, (_, i) => i + 1).reverse().flatMap((k) => partitions(n - k, k).map((p) => [k, ...p])) : [[]]);
const jordanBlocks = [
  [1600, 80, (r) => {
    const n = int(r, 5, 10), all = partitions(n).filter((p) => p.length > 1 && p.length < n && p[0] > 2 && p[0] < 6), p = pick(r, all), l = nonzero(r, -9, 9), ds = [1, 2, 3, 4, 5].filter((k) => k <= p[0]).map((k) => sum(p.map((x) => Math.min(x, k)))), N0 = L([1, -l], ['A', 'I']);
    return { kind: 'text', ask: `${An(n)} $${n} \\times ${n}$ matrix $A$ has $${l}$ as its only eigenvalue. The nullities of ${ds.map((_, k) => `$${k ? `(${N0})^${k + 1}` : N0}$`).join(', ')} are ${ds.join(', ')}. List its Jordan block sizes, largest first.`, answer: p.join(' '), hint: 'sizes with spaces, like 3 2 1', steps: [`The first nullity counts the blocks: ${ds[0]}`, `Each increase counts the blocks at least that long: ${ds.map((d, k) => `${d - (ds[k - 1] ?? 0)} of size $\\ge ${k + 1}$`).join(', ')}`, `So the sizes are ${p.join(', ')}`, `Check: they add to ${n}`] };
  }],
  [1850, 110, (r) => {
    const [a, b] = sample(r, [-4, -3, -2, -1, 1, 2, 3, 4, 5], 2), m = int(r, 3, 7), n = int(r, 2, 6), s = int(r, 1, Math.min(m, 4)), t = int(r, 1, Math.min(n, 4)), A = partitions(m).filter((p) => p[0] === s), B = partitions(n).filter((p) => p[0] === t), f = (z, e) => `(\\lambda ${z < 0 ? '+' : '-'} ${Math.abs(z)})${e > 1 ? `^${e}` : ''}`; if (A.length * B.length < 2) return null; const name = (Z) => Z.map((p) => p.join('+')).join(', ');
    return N(`A matrix has characteristic polynomial $${f(a, m)}${f(b, n)}$ and minimal polynomial $${f(a, s)}${f(b, t)}$. How many different Jordan forms are possible, ignoring the order of the blocks?`, A.length * B.length, ['The characteristic exponent is the total size of the blocks. The minimal exponent is the size of the largest', `For $${a}$: ways to write ${m} with largest part ${s}: ${name(A)}`, `For $${b}$: ways to write ${n} with largest part ${t}: ${name(B)}`, `$${A.length} \\times ${B.length} = ${A.length * B.length}$`]);
  }],
  [2000, 130, (r) => {
    const n = int(r, 8, 15), l = nonzero(r, -9, 9), p = pick(r, partitions(n)), k = p.length, m = p.filter((x) => x > 1).length, all = partitions(n).filter((q) => q.length === k && q.filter((x) => x > 1).length === m), B = L([1, -l], ['A', 'I']); if (all.length < 2 || all.length > 9) return null;
    return N(`${An(n)} $${n} \\times ${n}$ matrix $A$ has $${l}$ as its only eigenvalue, $${B}$ has rank ${n - k}, and $(${B})^2$ has rank ${n - k - m}. How many Jordan forms are possible, ignoring the order of the blocks?`, all.length, [`Number of blocks: $${n} - ${n - k} = ${k}$`, `Number of blocks of size at least 2: $${n - k} - ${n - k - m} = ${m}$, leaving ${k - m} of size 1`, `The ${m} larger blocks have sizes at least 2 and total $${n} - ${k - m} = ${n - k + m}$`, `Possible sizes: ${all.map((q) => q.filter((x) => x > 1).join('+')).join(', ')}`, `That is ${all.length}`]);
  }],
  [2200, 150, (r) => {
    const [a, b] = sample(r, [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 2), p = pick(r, partitions(int(r, 3, 7)).filter((z) => z.length > 1 && z[0] > 1)), q = pick(r, partitions(int(r, 2, 5)).filter((z) => z[0] > 1)), size = (z) => sum(z.map((x) => sum(z.map((y) => Math.min(x, y))))), n = sum(p) + sum(q);
    return N(`${An(n)} $${n} \\times ${n}$ matrix $A$ has Jordan blocks of sizes ${p.join(', ')} for the eigenvalue $${a}$ and ${q.length > 1 ? `sizes ${q.join(', ')}` : `one of size ${q[0]}`} for $${b}$. What is the dimension of the space of matrices $X$ with $AX = XA$?`, size(p) + size(q), ['Pass to the Jordan basis, which does not change the dimension, and cut $X$ into blocks to match', 'A block of $X$ linking different eigenvalues must be zero', 'A block linking Jordan blocks of sizes $s$ and $t$ for the same eigenvalue has $\\min(s, t)$ free entries', `For $${a}$, over all ordered pairs of blocks: ${size(p)}`, `For $${b}$: ${size(q)}`, `Total ${size(p) + size(q)}`]);
  }],
];
const jordanPowers = [
  [1650, 95, (r) => {
    const l = pick(r, [-1, 1, 2, -2, 3]), a = nonzero(r, -3, 3), b = nonzero(r, -3, 3), m = pick(r, [1, 1, -1, 2, -2, 3]), n = [[-a * b * m, a * a * m], [-b * b * m, a * b * m]], A = n.map((row, i) => row.map((x, j) => x + (i === j ? l : 0))), k = int(r, 4, Math.abs(l) === 1 ? 20 : Math.abs(l) === 2 ? 7 : 5), B = power(A, k); if (gcd(a, b) > 1) return null;
    return F(`$A = ${M(A)}$ has only one eigenvalue. Find the top row of $A^{${k}}$.`, [['first entry', B[0][0]], ['second entry', B[0][1]]], [`The trace is $${2 * l}$, so the eigenvalue is $${l}$, and $A = ${L([l, 1], ['I', 'N'])}$ with $N = ${M(n)}$`, `$N^2 = 0$, so the binomial expansion stops: $A^{${k}} = ${P(l)}^{${k}}I + ${k}\\cdot ${P(l)}^{${k - 1}}N$`, `$= ${L([l ** k, k * l ** (k - 1)], ['I', 'N'])}$`, `Top row: $${V(B[0])}$`]);
  }],
  [1850, 100, (r) => {
    const l = pick(r, [-1, 1, 2, -2]), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), c = nonzero(r, -5, 5), k = int(r, 4, Math.abs(l) === 1 ? 15 : 7), A = [[l, a, b], [0, l, c], [0, 0, l]], v = power(A, k)[0][2], two = (k * (k - 1)) / 2;
    return N(`Find the top right entry of $${M(A)}^{${k}}$.`, v, [`Write the matrix as $${L([l, 1], ['I', 'N'])}$. $N$ is strictly upper triangular, so $N^3 = 0$`, `$A^{${k}} = ${P(l)}^{${k}}I + ${k}\\cdot${P(l)}^{${k - 1}}N + \\binom{${k}}{2}${P(l)}^{${k - 2}}N^2$`, `Top right entries: $N$ has $${b}$, and $N^2$ has $${J(a, c)} = ${a * c}$`, `$${k * l ** (k - 1)} \\times ${P(b)} + ${P(two * l ** (k - 2))} \\times ${P(a * c)} = ${v}$`]);
  }],
];
let whole; // 2 by 2 matrices with whole singular values, found once
const wholeSingular = () => { if (whole) return whole; whole = []; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) for (let c = -8; c <= 8; c++) for (let d = -8; d <= 8; d++) { const f = a * a + b * b + c * c + d * d, e = Math.abs(a * d - b * c), s = wholeRoot(f + 2 * e), t = wholeRoot(f - 2 * e); if (s && t && s > t && (s + t) % 2 === 0 && a * c + b * d && a * b + c * d && [a, b, c, d].filter((x) => !x).length < 2) whole.push([[[a, b], [c, d]], (s + t) / 2, (s - t) / 2]); } return whole; };
const singular = [
  [1600, 95, (r) => {
    const [A, s, t] = pick(r, wholeSingular()), G = mul(T(A), A);
    return F(`Find the singular values of $${M(A)}$.`, [['larger', s], ['smaller', t]], [`$A^{\\mathsf T}A = ${M(G)}$, with trace ${s * s + t * t} and determinant ${(s * t) ** 2}`, `Its eigenvalues are ${s * s} and ${t * t}`, `The singular values are their square roots, never negative: ${s} and ${t}`]);
  }],
  [1750, 110, (r) => {
    const A = grid(r, 2, 3, 5), G = mul(A, T(A)), t = G[0][0] + G[1][1], d = det(G), s = wholeRoot(t * t - 4 * d), B = r() < 0.5 ? T(A) : A; if (!s || !d || !G[0][1] || A.flat().filter((x) => !x).length > 1) return null; const p = (t + s) / 2, q = (t - s) / 2;
    return F(`$A = ${M(B)}$. As $\\vec x$ runs over unit vectors ${B === A ? 'in the row space of $A$' : `in $\\mathbb{R}^2$`}, find the largest and smallest values of $\\|A\\vec x\\|^2$.`, [['largest', p], ['smallest', q]], ['They are the squares of the largest and smallest nonzero singular values', `Use the smaller product, $${B === A ? 'AA^{\\mathsf T}' : 'A^{\\mathsf T}A'} = ${M(G)}$. The two products share their nonzero eigenvalues`, `Trace ${t}, determinant ${d}: eigenvalues ${p} and ${q}`]);
  }],
];
const lowRank = [
  [1650, 90, (r) => {
    const { Q: Q1, N: m } = frame(r, [3, 7]), { Q: Q2, N: n } = frame(r, [3]), [a, b] = T(Q1), [c, d] = T(Q2), ks = Array.from({ length: 4 }, () => int(r, 1, 3)), s = ks[0] * ks[2] * m * n, t = ks[1] * ks[3] * m * n; if (s === t) return null; const vs = [mix([ks[0]], [a]), mix([ks[2]], [c]), mix([ks[1]], [b]), mix([ks[3]], [d])];
    return F(`$A = \\vec a\\vec b^{\\mathsf T} + \\vec c\\vec d^{\\mathsf T}$, with $\\vec a = ${V(vs[0])}$, $\\vec b = ${V(vs[1])}$, $\\vec c = ${V(vs[2])}$, $\\vec d = ${V(vs[3])}$. Find the largest singular value of $A$, and the smallest Frobenius error $\\|A - B\\|_F$ over all rank 1 matrices $B$.`, [['largest $\\sigma$', Math.max(s, t)], ['error', Math.min(s, t)]], [`Check two dot products: $\\vec a\\cdot\\vec c = 0$ and $\\vec b\\cdot\\vec d = 0$. So the pieces are perpendicular on both sides, and this is the SVD once each vector is scaled to length 1`, `Lengths: ${vs.map((v) => Math.sqrt(sq(v))).join(', ')}`, `Singular values: $${Math.sqrt(sq(vs[0]))} \\times ${Math.sqrt(sq(vs[1]))} = ${s}$ and $${Math.sqrt(sq(vs[2]))} \\times ${Math.sqrt(sq(vs[3]))} = ${t}$`, `Eckart-Young: keep the larger, and the error is the one dropped: ${Math.min(s, t)}`]);
  }],
  [1850, 110, (r) => {
    const u = full(r, 3, 3), v = full(r, 2, 4), A = u.map((a) => v.map((b) => a * b)), b = vec(r, 3, 9), c = dot(u, b) / (sq(u) * sq(v)), x = mix([c], [v]); if (!x.every(exact) || !c || gcd(gcd(u[0], u[1]), u[2]) > 1 || Math.abs(v[0]) === Math.abs(v[1]) || rankOf([u, b]) < 2) return null;
    return F(`$A = ${M(A)}$ and $\\vec b = ${V(b)}$. Find $A^+\\vec b$, the shortest of the vectors that make $\\|A\\vec x - \\vec b\\|$ least.`, xs(x.map((z) => round(z, 2))), [`$A$ has rank 1: $A = \\vec u\\vec v^{\\mathsf T}$ with $\\vec u = ${V(u)}$, $\\vec v = ${V(v)}$`, `The shortest answer lies in the row space, so $\\vec x = c\\vec v$ and $A\\vec x = ${sq(v)}c\\,\\vec u$`, `Project $\\vec b$ onto $\\vec u$: $${sq(v)}c = \\frac{${dot(u, b)}}{${sq(u)}}$, so $c = ${frac(dot(u, b), sq(u) * sq(v))}$`, `$\\vec x = ${V(x.map((z) => round(z, 2)))}$`]);
  }],
];
const cloud = (r, n) => { const B = grid(r, n - 1, 2, 5); B.push([-sum(B.map((p) => p[0])), -sum(B.map((p) => p[1]))]); const m = vec(r, 2, 9), G = mul(T(B), B); return big(B) > 6 || new Set(B.map(String)).size < n ? null : { B, m, X: B.map((p) => [p[0] + m[0], p[1] + m[1]]), G, n }; };
const covariance = [
  [1300, 75, (r) => {
    const q = cloud(r, pick(r, [4, 5])); if (!q) return null; const { B, m, X: pts, G, n } = q; if (!G.flat().every((x) => exact(x / n))) return null;
    return F(`Data points: $${shuffle(r, pts).map(V).join(',\\ ')}$. Find the covariance matrix, dividing by $n = ${n}$: the variance of the first feature, the variance of the second, and their covariance.`, [['first variance', G[0][0] / n], ['second variance', G[1][1] / n], ['covariance', G[0][1] / n]], [`Means: $${V(m)}$. Subtract them from every point`, `Centred points, in some order: $${B.map(V).join(',\\ ')}$`, `Sums of squares ${G[0][0]} and ${G[1][1]}, sum of products $${G[0][1]}$`, `Divide by ${n}: $${round(G[0][0] / n)}$, $${round(G[1][1] / n)}$, $${round(G[0][1] / n)}$`]);
  }],
  [1650, 130, (r) => {
    const q = cloud(r, pick(r, [4, 5])); if (!q) return null; const { B, m, X: pts, G, n } = q, t = G[0][0] + G[1][1], s = wholeRoot(t * t - 4 * det(G)); if (!s || !G[0][1]) return null; const p = (t + s) / 2, share = (100 * p) / t;
    return N(`Data points: $${pts.map(V).join(',\\ ')}$. What percentage of the total variance lies along the first principal component? Give the nearest whole number.`, share, [`Centre on the mean $${V(m)}$: $${B.map(V).join(',\\ ')}$`, `$B^{\\mathsf T}B = ${M(G)}$. Dividing by ${n} would not change the percentage`, `Eigenvalues: trace ${t}, determinant ${det(G)}, so ${p} and ${(t - s) / 2}`, `$\\frac{${p}}{${t}} \\approx ${d2(share)}\\%$`], { unit: '%', near: 0.6 });
  }],
];
const components = [
  [1500, 60, (r) => {
    const s = Array.from({ length: 5 }, () => int(r, 1, 12)).sort((a, b) => b - a), want = pick(r, [70, 75, 80, 85, 90, 95]), tot = sq(s); if (new Set(s).size < 5) return null; let k = 0, got = 0; while (got * 100 < want * tot) got += s[k++] ** 2; let k1 = 0, g1 = 0; while (g1 * 100 < want * sum(s)) g1 += s[k1++]; if (k1 === k || k < 2) return null;
    return F(`Centred data has singular values ${s.join(', ')}. What is the smallest number of principal components that keeps at least ${want}% of the variance, and what percentage do they keep? Give the percentage to the nearest whole number.`, [['components', k], ['% kept', Math.round((got * 100) / tot)]], [`Variance goes with the squares: ${s.map((x) => x * x).join(', ')}, total ${tot}`, `Keeping ${k - 1} gives ${d2(((got - s[k - 1] ** 2) * 100) / tot)}%, not enough`, `Keeping ${k} gives $\\frac{${got}}{${tot}} \\approx ${d2((got * 100) / tot)}\\%$`], { fields: [{ label: 'components', answer: k }, { label: '% kept', answer: (got * 100) / tot, near: 0.6 }] });
  }],
  [1800, 120, (r) => {
    const a = int(r, 1, 4), b = nonzero(r, -4, 4), n = a * a + b * b, m = int(r, 1, 3), l = int(r, 1, 9), K = [[l + m * a * a, m * a * b], [m * a * b, l + m * b * b]], mean = vec(r, 2, 9), c = nonzero(r, -4, 4), e = nonzero(r, -4, 4), x = mix([1, c, e], [mean, [a, b], [-b, a]]), y = mix([1, c], [mean, [a, b]]); if (gcd(a, b) > 1 || (a === 1 && Math.abs(b) === 1)) return null;
    return F(`A data set has mean $${V(mean)}$ and covariance matrix $${M(K)}$. The point $${V(x)}$ is compressed to its first principal component and then rebuilt. What point comes back?`, [['first', y[0]], ['second', y[1]]], [`Eigenvalues ${l + m * n} and ${l}. The first component runs along $\\vec d = ${V([a, b])}$`, `Centre the point: $${V(mix([1, -1], [x, mean]))}$`, `Project onto $\\vec d$: $\\frac{${c * n}}{${n}}\\vec d = ${V([a * c, b * c])}$`, `Add the mean back: $${V(y)}$`]);
  }],
];
const smallBasis = (r) => { const B = grid(r, 2, 2, 3); return Math.abs(det(B)) === 1 && B.flat().filter((x) => !x).length < 2 ? B : null; };
const translate = [
  [1450, 80, (r) => {
    const B = grid(r, 2, 2, 4), G = grid(r, 2, 2, 4), c = full(r, 2, 4), b = full(r, 2, 4), x = mv(G, c); if (Math.abs(det(G)) < 2 || [B, G].some((m) => m.flat().some((z) => !z))) return null; const d = det(B); if (Math.abs(d) < 1) return null; const want = mv(inverse(B), x); if (!want.every((z) => Math.abs(z - Math.round(z)) < 1e-9)) return null; const y = want.map((z) => Math.round(z) + 0), [b1, b2] = T(G), [c1, c2] = T(B); if (String(y) === String(c) || !b) return null;
    return F(`Basis $\\mathcal B$ is $${V(b1)}, ${V(b2)}$. Basis $\\mathcal C$ is $${V(c1)}, ${V(c2)}$. A vector has $\\mathcal B$-coordinates $${V(c)}$. What are its $\\mathcal C$-coordinates?`, [['first', y[0]], ['second', y[1]]], [`Decode to ordinary coordinates: $${L(c, [V(b1), V(b2)])} = ${V(x)}$`, `Encode in $\\mathcal C$: solve $c_1${V(c1)} + c_2${V(c2)} = ${V(x)}$`, `$c_1 = ${y[0]}$, $c_2 = ${y[1]}$`]);
  }],
  [1650, 110, (r) => {
    const B = smallBasis(r), A = grid(r, 2, 2, 4); if (!B || A.flat().filter((x) => !x).length > 1) return null; const H = mul(A, B), G = mul(inverse(B), H), [u, v] = T(B); if (big(G) > 30) return null;
    return F(`$T(\\vec x) = ${M(A)}\\vec x$. In the basis $\\vec b_1 = ${V(u)}$, $\\vec b_2 = ${V(v)}$, used for input and output, $T$ has matrix $${M([['p', 'q'], ['s', 't']])}$. Find it.`, xs(G.flat(), ['p', 'q', 's', 't']), ['The matrix is $B^{-1}AB$: decode, apply $T$, encode', `$AB = ${M(H)}$: its columns are $T\\vec b_1$ and $T\\vec b_2$`, `$B^{-1} = ${M(inverse(B))}$`, `$B^{-1}AB = ${M(G)}$. Check: the trace is still $${A[0][0] + A[1][1]}$`]);
  }],
];
const operators = [
  [1550, 85, (r) => {
    const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = vec(r, 3, 4), p = [c[0] + c[1] + c[2], c[1] + c[2], c[2]], q = [b * p[0] + a * p[1], b * p[1] + 2 * a * p[2], b * p[2]], w = [q[0] - q[1], q[1] - q[2], q[2]]; if (!c[2] || !c[1]) return null; const t3 = [...p].reverse();
    return F(`Let $T(p) = ${L([a, b], ["p'", 'p'])}$ on polynomials of degree at most 2. In the basis $\\{1,\\ 1 + t,\\ 1 + t + t^2\\}$, the polynomial $p$ has coordinates $${V(c)}$. Find the coordinates of $T(p)$.`, [['first', w[0]], ['second', w[1]], ['third', w[2]]], [`Decode: $p = ${poly(t3, 't')}$`, `Apply: $T(p) = ${poly([...q].reverse(), 't')}$`, `Encode from the top power down: the $t^2$ coefficient gives the third coordinate, $${w[2]}$`, `Take that away: second $${w[1]}$, first $${w[0]}$`]);
  }],
  [1800, 90, (r) => {
    const a = nonzero(r, -3, 3), b = nonzero(r, -6, 6), c = nonzero(r, -6, 7), n = pick(r, [2, 3, 4]), e = nonzero(r, -4, 4), ls = Array.from({ length: n + 1 }, (_, k) => a * k + c), d = ls.reduce((s, x) => s * x, 1); if (!d || Math.abs(d) > 5000) return null;
    return F(`On polynomials of degree at most ${n}, let $T(p) = (${L([a, b], ['x', ''])})p' + ${L([e, c], ["p''", 'p'])}$`.replace('+ -', '- ') + '. Find the trace and determinant of $T$.', [['trace', sum(ls)], ['determinant', d]], ['Trace and determinant belong to the operator, so use the easiest basis: $1, x, x^2, \\dots$', `$T(x^k) = ${a === 1 ? '' : a === -1 ? '-' : a}kx^k + ${P(c)}x^k$ plus lower powers, so the matrix is upper triangular`, `Its diagonal is $${ls.join(',\\ ')}$, the eigenvalues`, `Trace $${sum(ls)}$, determinant $${d}$`]);
  }],
];
const cmul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], conj = ([a, b]) => [a, -b], cadd = (u, v) => [u[0] + v[0], u[1] + v[1]];
const hermitian = [
  [1450, 75, (r) => {
    const z = () => vec(r, 2, 4), u = [z(), z()], v = [z(), z()], p = cmul(conj(u[0]), v[0]), q = cmul(conj(u[1]), v[1]), s = cadd(p, q); if ([...u, ...v].filter(([a, b]) => a && b).length < 3 || [...u, ...v].some(([a, b]) => !a && !b)) return null; const W = (w) => `(${w.map(([a, b]) => C(a, b)).join(',\\ ')})`;
    return F(`Find $\\langle \\vec u, \\vec v \\rangle = \\sum \\bar u_kv_k$ for $\\vec u = ${W(u)}$ and $\\vec v = ${W(v)}$.`, [['real part', s[0]], ['imaginary part', s[1]]], [`Conjugate $\\vec u$ first: $${W(u.map(conj))}$`, `First terms: $(${C(...conj(u[0]))})(${C(...v[0])}) = ${C(...p)}$`, `Second terms: $(${C(...conj(u[1]))})(${C(...v[1])}) = ${C(...q)}$`, `Sum: $${C(...s)}$`]);
  }],
  [1700, 85, (r) => {
    const a = int(r, -9, 9), d = int(r, -9, 9), z = full(r, 2, 6), n = sq(z), s = wholeRoot((a - d) ** 2 + 4 * n); if (!s || (a + d + s) % 2) return null; const p = (a + d - s) / 2, q = (a + d + s) / 2;
    return F(`Find the eigenvalues of the Hermitian matrix $${M([[a, C(...z)], [C(...conj(z)), d]])}$.`, [['smaller', p], ['larger', q]], [`The off-diagonal product is $z\\bar z = |z|^2 = ${z[0] ** 2} + ${z[1] ** 2} = ${n}$, a real number`, `Trace $${a + d}$, determinant $${a * d} - ${n} = ${a * d - n}$`, `$${poly([1, -a - d, a * d - n], '\\lambda ')} = 0$ gives $${p}$ and $${q}$, real as promised`]);
  }],
];
const TURN = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const fourier = [
  [1550, 70, (r) => {
    const x = full(r, 4, 6), k = pick(r, [1, 3]), im = vec(r, 4, 3), cx = r() < 0.6 ? im.map((b, i) => (i % 2 ? [x[i], b] : [x[i], 0])) : x.map((a) => [a, 0]), terms = cx.map((z, j) => cmul(TURN[(j * k) % 4], z)), s = terms.reduce(cadd, [0, 0]);
    return F(`The Fourier matrix $F_4$ has entries $\\omega^{jk}$ with $\\omega = i$ and rows and columns numbered from 0. Find the entry in row ${k} of $F_4\\vec x$ for $\\vec x = (${cx.map((z) => C(...z)).join(',\\ ')})$.`, [['real part', s[0]], ['imaginary part', s[1]]], [`Row ${k} is $(${[0, 1, 2, 3].map((j) => C(...TURN[(j * k) % 4])).join(',\\ ')})$`, `The four terms: $${terms.map((z) => C(...z)).join(',\\ ')}$`, `Sum: $${C(...s)}$`]);
  }],
  [1750, 100, (r) => {
    const x = full(r, 4, 7), y = [0, 1, 2, 3].map((k) => x.map((a, j) => cmul(TURN[(j * k) % 4], [a, 0])).reduce(cadd)); if (new Set(x).size < 3 || !y[1][0] || !y[1][1]) return null;
    return F(`$F_4$ has entries $\\omega^{jk}$ with $\\omega = i$ and $j, k = 0, 1, 2, 3$. Find $\\vec x = (x_0, x_1, x_2, x_3)$ with $F_4\\vec x = (${y.map((z) => C(...z)).join(',\\ ')})$.`, x.map((a, i) => [`$x_${i}$`, a]), ['The columns are perpendicular with squared length 4, so $F_4^{-1} = \\frac14\\bar F_4$: use powers of $-i$ and divide by 4', `$x_0 = \\frac14(\\text{sum of all four}) = ${x[0]}$`, `$x_1 = \\frac14(y_0 - iy_1 - y_2 + iy_3) = ${x[1]}$`, `$x_2 = \\frac14(y_0 - y_1 + y_2 - y_3) = ${x[2]}$ and $x_3 = \\frac14(y_0 + iy_1 - y_2 - iy_3) = ${x[3]}$`]);
  }],
];

// ---------- Chapters 33 to 39: numbers in practice, learning, networks, optimisation, appendices
let close; // matrices with large entries and a tiny determinant, found once
const nearlySingular = () => { if (close) return close; close = []; for (let a = 6; a <= 40; a++) for (let b = 6; b <= 40; b++) for (let c = 6; c <= 40; c++) for (const t of [1, -1, 2, -2, 4, 5, -4, -5]) { const d = (t + b * c) / a; if (Number.isInteger(d) && d > 5 && d < 60) close.push([[a, b], [c, d]]); } return close; };
const conditioning = [
  [1500, 75, (r) => {
    const [A, s, t] = pick(r, wholeSingular()), e = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5, 1, 1.5, 2]); if (s === t || !exact((e * s) / t)) return null;
    return N(`$A = ${M(A)}$ and $A\\vec x = \\vec b$. The length of an error in $\\vec b$ is at most ${e}% of the length of $\\vec b$. By at most what percentage of its length can $\\vec x$ be off?`, (e * s) / t, [`The error can grow by the condition number $\\kappa = \\sigma_{max} / \\sigma_{min}$`, `$A^{\\mathsf T}A = ${M(mul(T(A), A))}$ has eigenvalues ${s * s} and ${t * t}, so the singular values are ${s} and ${t}`, `$\\kappa = \\frac{${s}}{${t}}$, so the bound is $\\frac{${s}}{${t}} \\times ${e} = ${round((e * s) / t, 2)}\\%$`], { unit: '%' });
  }],
  [1700, 85, (r) => {
    const A = pick(r, nearlySingular()), d = det(A), e = pick(r, [0.01, 0.02, 0.05, 0.1]); const I = adj(A), w = I.map((row) => (e * (Math.abs(row[0]) + Math.abs(row[1]))) / Math.abs(d)); if (!w.every(exact)) return null;
    return F(`$A = ${M(A)}$ and $A\\vec x = \\vec b$. Each entry of $\\vec b$ is measured with an error of at most ${e}, up or down. What is the greatest possible error in $x_1$, and in $x_2$?`, [['error in $x_1$', w[0]], ['error in $x_2$', w[1]]], [`Errors obey the same equation, so the error in $\\vec x$ is $A^{-1}$ times the error in $\\vec b$`, `$\\det A = ${d}$, so $A^{-1} = ${d === 1 ? '' : `\\frac{1}{${d}}`}${M(I)}$`, `The worst case picks signs so that the terms add: $x_1$ can be off by $\\frac{${e}(${Math.abs(I[0][0])} + ${Math.abs(I[0][1])})}{${Math.abs(d)}} = ${round(w[0], 2)}$`, `$x_2$ can be off by $\\frac{${e}(${Math.abs(I[1][0])} + ${Math.abs(I[1][1])})}{${Math.abs(d)}} = ${round(w[1], 2)}$`]);
  }],
];
const iterating = [
  [1500, 85, (r) => {
    const a = pick(r, [2, 4, 5, 10]), d = pick(r, [2, 4, 5, 10]), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), p = nonzero(r, -9, 12), q = nonzero(r, -9, 12), gs = r() < 0.6; if (Math.abs(b * c) >= a * d) return null; let x = 0, y = 0; const trail = []; for (let i = 0; i < 2; i++) { const nx = (p - b * y) / a, ny = (q - c * (gs ? nx : x)) / d; x = nx; y = ny; trail.push([x, y]); } if (!trail.flat().every((z) => exact(z))) return null;
    return F(`Solve ${system([[a, b], [c, d]], [p, q], ['x', 'y'])} by ${gs ? 'Gauss-Seidel' : 'Jacobi'} iteration, starting from $(0, 0)$ and updating $x$ from the first equation, $y$ from the second. Where are you after two full sweeps?`, xs([x, y], ['x', 'y']), [gs ? 'Gauss-Seidel uses each new value at once' : 'Jacobi updates both entries from the old pair', `$x \\leftarrow \\frac{${L([p, -b], ['', 'y'])}}{${a}}$, $y \\leftarrow \\frac{${L([q, -c], ['', 'x'])}}{${d}}$`, ...trail.map((t, i) => `Sweep ${i + 1}: $${V(t.map((z) => round(z, 2)))}$`)]);
  }],
  [1750, 100, (r) => {
    const a = int(r, 2, 12), d = int(r, 2, 12), b = nonzero(r, -9, 9), c = nonzero(r, -9, 9), q = (a * d) / Math.abs(b * c), gs = r() < 0.5, m = pick(r, [2, 3, 4]), big10 = gs ? m : 2 * m; if (!Number.isInteger(q) || q < 2 || q > 12) return null; let k = 0; while (q ** k < 10 ** big10) k++;
    return N(`${gs ? 'Gauss-Seidel' : 'Jacobi'} iteration is run on the system with matrix $${M([[a, b], [c, d]])}$. In the long run each sweep multiplies the size of the error by a fixed factor $\\rho$. What is the smallest whole $k$ with $\\rho^k \\le \\frac{1}{${10 ** m}}$?`, k, [`For $${M([['a', 'b'], ['c', 'd']])}$, ${gs ? 'one sweep of Gauss-Seidel multiplies the error in $y$ by $\\frac{bc}{ad}$' : `the Jacobi matrix is $${M([[0, '-b/a'], ['-c/d', 0]])}$, whose eigenvalues have $\\lambda^2 = \\frac{bc}{ad}$`}`, `$\\frac{bc}{ad} = ${frac(b * c, a * d)}$, so $\\rho = ${gs ? `\\frac{1}{${q}}` : `\\frac{1}{\\sqrt{${q}}}`}$`, `The condition is $${gs ? `${q}^k \\ge 10^{${m}}` : `${q}^{k/2} \\ge 10^{${m}}$, or $${q}^k \\ge 10^{${big10}}`}$`, `$${q}^{${k - 1}} = ${q ** (k - 1)}$ is too small and $${q}^{${k}} = ${q ** k}$ is enough, so $k = ${k}$`]);
  }],
];
let bowl; // positive definite [a, b, c] whose learning rates are exact to 2 places, found once
const bowls = () => { if (bowl) return bowl; bowl = []; for (let a = 1; a <= 60; a++) for (let c = 1; c <= 60; c++) for (let b = -30; b <= 30; b++) { if (!b) continue; const s = wholeRoot((a - c) ** 2 + 4 * b * b), p = (a + c - s) / 2, q = (a + c + s) / 2; if (s && p >= 1 && Number.isInteger(p) && q <= 60) bowl.push([a, b, c, p, q]); } return bowl; };
const descent = [
  [1500, 85, (r) => {
    const A = grid(r, 3, 2, 3), w = vec(r, 2, 3), y = vec(r, 3, 6), eta = pick(r, [0.01, 0.05, 0.1, 0.5]), e = mix([1, -1], [mv(A, w), y]), g = mv(T(A), e).map((x) => 2 * x), n = mix([1, -eta], [w, g]); if (!sq(w) || !g[0] || !g[1] || !n.every(exact) || A.flat().filter((x) => !x).length > 1) return null;
    return F(`$X = ${M(A)}$, $\\vec y = ${V(y)}$. Take one step of gradient descent on $\\|X\\vec w - \\vec y\\|^2$ from $\\vec w = ${V(w)}$ with learning rate ${eta}. Where do you land?`, xs(n.map((x) => round(x, 2)), ['w_1', 'w_2']), [`Errors: $X\\vec w - \\vec y = ${V(e)}$`, `Gradient: $2X^{\\mathsf T}(X\\vec w - \\vec y) = ${V(g)}$`, `Step: $${V(w)} - ${eta}${V(g)} = ${V(n.map((x) => round(x, 2)))}$`]);
  }],
  [1800, 100, (r) => {
    const [a, b, c, p, q] = pick(r, bowls()), h = full(r, 2, 9);
    return F(`Gradient descent runs on $\\frac12\\vec w\\cdot A\\vec w - ${V(h)} \\cdot \\vec w$ with $A = ${M([[a, b], [b, c]])}$ and learning rate $\\eta$. It converges from every start only if $0 < \\eta < L$. The best $\\eta$ has the smallest worst error factor. Find $1/L$ and 1 over the best $\\eta$.`, [['$1/L$', q / 2], ['1 / best $\\eta$', (p + q) / 2]], ['Each step multiplies the error by $I - \\eta A$, whose eigenvalues are $1 - \\eta\\lambda$', `Eigenvalues of $A$: trace ${a + c}, determinant ${a * c - b * b}, so ${p} and ${q}`, `$|1 - ${q}\\eta| < 1$ gives $\\eta < \\frac{2}{${q}}$, so $1/L = ${q / 2}$`, `The best rate balances $1 - ${p}\\eta = ${q}\\eta - 1$: $\\eta = \\frac{2}{${p + q}}$, so 1 divided by it is ${(p + q) / 2}`]);
  }],
];
const network = [
  [1500, 80, (r) => {
    const W = grid(r, 3, 2, 4), b = vec(r, 3, 5), x = full(r, 2, 4), u = full(r, 3, 4), z = mix([1, 1], [mv(W, x), b]), h = z.map((t) => Math.max(0, t)), y = dot(u, h); if (z.filter((t) => t < 0).length !== 1 || z.some((t) => !t) || W.flat().filter((t) => !t).length > 1) return null;
    return N(`A network computes $\\vec u \\cdot \\operatorname{ReLU}(W\\vec x + \\vec b)$, where ReLU replaces negative entries by 0. Find its output for $\\vec x = ${V(x)}$, with $W = ${M(W)}$, $\\vec b = ${V(b)}$ and $\\vec u = ${V(u)}$.`, y, [`$W\\vec x = ${V(mv(W, x))}$`, `Add the bias: $${V(z)}$`, `ReLU: $${V(h)}$`, `$${V(u)} \\cdot ${V(h)} = ${y}$`]);
  }],
  [1800, 110, (r) => {
    const W = grid(r, 3, 2, 4), b = vec(r, 3, 5), x = full(r, 2, 4), u = full(r, 3, 4), z = mix([1, 1], [mv(W, x), b]), on = z.map((t) => (t > 0 ? 1 : 0)), g = u.map((t, i) => t * on[i]), dx = mv(T(W), g); if (sum(on) !== 2 || z.some((t) => !t) || W.flat().filter((t) => !t).length > 1) return null; const i = pick(r, [0, 1, 2]), j = int(r, 0, 1), t = g[i] * x[j];
    return F(`$y = \\vec u \\cdot \\operatorname{ReLU}(W\\vec x + \\vec b)$ with $W = ${M(W)}$, $\\vec b = ${V(b)}$, $\\vec u = ${V(u)}$. At $\\vec x = ${V(x)}$ find $\\partial y/\\partial x_1$, $\\partial y/\\partial x_2$ and $\\partial y/\\partial W_{${i + 1}${j + 1}}$.`, [['$\\partial y/\\partial x_1$', dx[0]], ['$\\partial y/\\partial x_2$', dx[1]], [`$\\partial y/\\partial W_{${i + 1}${j + 1}}$`, t]], [`Forward: $W\\vec x + \\vec b = ${V(z)}$, so unit ${on.indexOf(0) + 1} is off and passes no gradient`, `Backward: the gradient arriving before ReLU is $\\vec g = ${V(g)}$`, `$\\nabla_x y = W^{\\mathsf T}\\vec g = ${V(dx)}$`, `$\\partial y/\\partial W_{${i + 1}${j + 1}} = g_${i + 1}x_${j + 1} = ${t}$`]);
  }],
];
const attention = [
  [1650, 100, (r) => {
    const d = pick(r, [4, 4, 9]), root = Math.sqrt(d), ws = pick(r, [[1, 1, 2], [1, 2, 2], [2, 2, 4], [1, 4, 5], [2, 3, 5], [1, 3, 4], [1, 2, 5], [3, 3, 4], [1, 1, 8], [2, 4, 4], [1, 3, 6]]), w = shuffle(r, ws), vs = [vec(r, 2, 9), vec(r, 2, 9), vec(r, 2, 9)], tot = sum(w), y = mix(w.map((x) => x / tot), vs), ln = (x) => (x === 1 ? '0' : `${root}\\ln ${x}`); if (!y.every(exact) || new Set(vs.map(String)).size < 3) return null;
    return F(`One query meets three keys. Queries and keys have ${d} entries each. The dot products are $${w.map(ln).join(',\\ ')}$ and the matching values are $${vs.map(V).join(',\\ ')}$. Find the output of scaled dot-product attention.`, [['first', y[0]], ['second', y[1]]], [`Divide by $\\sqrt{${d}} = ${root}$: scores $${w.map((x) => (x === 1 ? '0' : `\\ln ${x}`)).join(',\\ ')}$`, `Softmax takes $e$ to each score: ${w.join(', ')}, total ${tot}`, `Weights: $${w.map((x) => frac(x, tot)).join(',\\ ')}$`, `Weighted average of the values: $${V(y.map((z) => round(z, 2)))}$`]);
  }],
];
const graphOf = (r, n, m) => { const all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]); const es = sample(r, all, Math.min(m, all.length)), A = eye(n).map(() => Array(n).fill(0)); for (const [i, j] of es) A[i][j] = A[j][i] = 1; const Lp = A.map((row, i) => row.map((x, j) => (i === j ? sum(row) : -x))); return rankOf(Lp) === n - 1 ? { es, A, Lp } : null; };
const ring = (n) => Array.from({ length: n }, (_, i) => ({ id: LETTERS[i], x: round(0.5 + 0.42 * Math.sin((2 * Math.PI * i) / n), 3), y: round(0.5 - 0.42 * Math.cos((2 * Math.PI * i) / n), 3) }));
const drawn = (n, es, directed = false) => ({ show: { graph: { directed, nodes: ring(n), edges: es.map(([i, j]) => [LETTERS[i], LETTERS[j]]) } } });
const laplacian = [
  [1550, 80, (r) => {
    const n = pick(r, [4, 5]), g = graphOf(r, n, int(r, n, n + 2)); if (!g) return null; const k = int(r, 3, 5), [i, j] = [int(r, 0, n - 1), int(r, 0, n - 1)], rows = [eye(n)[i]]; for (let s = 0; s < k; s++) rows.push(mv(g.A, rows.at(-1)));
    return N(`How many walks of exactly ${k} steps go from $${LETTERS[i]}$ to $${LETTERS[j]}$? A walk may repeat edges and points.`, rows[k][j], [`The count is an entry of $A^{${k}}$. Build it one step at a time: each point's new number is the sum of its neighbours' old numbers`, `Start with 1 at $${LETTERS[i]}$. In the order ${LETTERS.slice(0, n).join(', ')}:`, ...rows.slice(1).slice(-3).map((v, s) => `After ${k - Math.min(3, k) + s + 1} steps: ${v.join(', ')}`), `At $${LETTERS[j]}$: ${rows[k][j]}`].slice(0, 6), drawn(n, g.es));
  }],
  [1800, 110, (r) => {
    const n = 5, g = graphOf(r, n, int(r, 6, 8)); if (!g) return null; const at = int(r, 0, 4), m = minor(g.Lp, at, at), t = det(m), lead = [1, 2, 3, 4].map((k) => det(m.slice(0, k).map((w) => w.slice(0, k)))), pivots = lead.map((x, k) => [x, k ? lead[k - 1] : 1]); if (t < 4) return null;
    return N(`Let $L = D - A$ be the Laplacian of this graph. The number of spanning trees equals the determinant of $L$ with row and column $${LETTERS[at]}$ removed. How many spanning trees are there?`, t, ['The diagonal of $L$ holds the number of edges at each point, with $-1$ for each edge', `Without $${LETTERS[at]}$: $${M(m)}$`, `Eliminate downwards. The pivots are $${pivots.map(([p, q]) => frac(p, q)).join(',\\ ')}$`, `The determinant is their product, ${t}`], drawn(n, g.es));
  }],
];
const markov = [
  [1550, 95, (r) => {
    const f = Array.from({ length: 3 }, () => int(r, 1, 9)), P0 = Array.from({ length: 3 }, () => { const a = int(r, 0, 9), b = int(r, 0, 10 - a); return [a, b, 10 - a - b]; }), g = [0, 1, 2].map((i) => det(minor(P0.map((row, a) => row.map((x, b) => (a === b ? 10 - x : -x))), i, i))), tot = sum(g); if (g.some((x) => !x) || !f || P0.some((row) => row.filter((x) => !x).length > 1)) return null; const pi = g.map((x) => x / tot); if (!pi.every(exact) || new Set(g).size < 2) return null;
    return F(`A Markov chain moves from state $i$ to state $j$ with probability $P_{ij}$, where $P = ${M(P0.map((row) => row.map((x) => round(x / 10, 1))))}$. Find its long-run distribution.`, pi.map((x, i) => [`state ${i + 1}`, x]), ['Solve $\\vec\\pi P = \\vec\\pi$: the flow into each state equals the flow out', ...[0, 1].map((j) => `State ${j + 1}: $${L([0, 1, 2].map((i) => round((i === j ? P0[i][j] - 10 : P0[i][j]) / 10, 1)), ['\\pi_1', '\\pi_2', '\\pi_3'])} = 0$`), 'Add $\\pi_1 + \\pi_2 + \\pi_3 = 1$', `$\\vec\\pi = ${V(pi.map((x) => round(x, 2)))}$`]);
  }],
  [1850, 160, (r) => {
    const n = 4, al = pick(r, [0.8, 0.85, 0.9, 0.6, 0.5]), es = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && r() < 0.42) es.push([i, j]); const out = eye(n).map((_, i) => es.filter(([a]) => a === i).map(([, b]) => b)); if (out.some((o) => !o.length) || es.length > 7 || eye(n).some((_, j) => !es.some(([, b]) => b === j))) return null;
    const K = eye(n).map((row, j) => row.map((x, i) => x - (out[i].includes(j) ? al / out[i].length : 0))), x = mv(inverse(K), Array(n).fill((1 - al) / n)), at = int(r, 0, 3), rounds = [Array(n).fill(0.25)]; for (let k = 0; k < 6; k++) rounds.push(eye(n).map((_, j) => (1 - al) / n + al * sum(es.filter(([, b]) => b === j).map(([a]) => rounds[k][a] / out[a].length)))); const into = (j) => es.filter(([, b]) => b === j).map(([a]) => (out[a].length === 1 ? LETTERS[a] : `\\frac{${LETTERS[a]}}{${out[a].length}}`)).join(' + ');
    return N(`PageRank: with probability ${al} follow a random link from the current page, otherwise jump to one of the 4 pages at random. What percentage of the time is spent at page $${LETTERS[at]}$ in the long run, to the nearest whole number?`, 100 * x[at], [`Let $A, B, C, D$ be the long-run shares. Each page gets $\\frac{${round(1 - al, 2)}}4 = ${round((1 - al) / 4, 4)}$ from jumps, plus ${al} of what flows in along links`, ...eye(n).map((_, j) => `$${LETTERS[j]} = ${round((1 - al) / 4, 4)} + ${al}\\left(${into(j)}\\right)$`), `Start from 0.25 each and apply the four rules again and again. After 3 rounds: ${rounds[3].map((z) => round(z, 3)).join(', ')}. After 6: ${rounds[6].map((z) => round(z, 3)).join(', ')}. They settle at ${x.map((z, i) => `$${LETTERS[i]} \\approx ${(100 * z).toFixed(1)}\\%$`).join(', ')}`], { ...drawn(n, es, true), unit: '%', near: 0.6 });
  }],
];
const extrema = [
  [1500, 80, (r) => {
    const a = int(r, 1, 5), c = int(r, 1, 5), b = nonzero(r, -6, 6), p = nonzero(r, -5, 5), q = nonzero(r, -5, 5), k = int(r, -9, 9), D4 = 4 * a * c - b * b; if (D4 <= 0) return null; const d = -(2 * a * p + b * q), e = -(b * p + 2 * c * q), v = a * p * p + b * p * q + c * q * q + d * p + e * q + k;
    return F(`Find the minimum point $(x, y)$ of $f = ${L([a, b, c, d, e, k], ['x^2', 'xy', 'y^2', 'x', 'y', ''])}$, and the minimum value.`, [['$x$', p], ['$y$', q], ['minimum', v]], [`Set both slopes to zero: $${L([2 * a, b], XYZ)} = ${-d}$ and $${L([b, 2 * c], XYZ)} = ${-e}$`, `$x = ${p}$, $y = ${q}$`, `The Hessian $${M([[2 * a, b], [b, 2 * c]])}$ has determinant ${D4} and positive corner, so this is a minimum`, `$f(${p}, ${q}) = ${v}$`]);
  }],
  [1750, 100, (r) => {
    const a = nonzero(r, -4, 4), c = nonzero(r, -6, 6), b = 2 * nonzero(r, -9, 9), x = (b * b) / (6 * a * c), h = nonzero(r, -4, 4), y = (-b * x) / (2 * c), d = 6 * a * x * 2 * c - b * b; if (![x, y].every(Number.isInteger) || Math.abs(y) > 40) return null;
    return F(`$f = ${L([a, b, c, h], ['x^3', 'xy', 'y^2', ''])}$ has a critical point at the origin and one more. Find it, and the value of $f$ there.`, [['$x$', x], ['$y$', y], ['value', a * x ** 3 + b * x * y + c * y * y + h]], [`Slopes: $${L([3 * a, b], ['x^2', 'y'])} = 0$ and $${L([b, 2 * c], XYZ)} = 0$`, `The second gives $y = ${frac(-b, 2 * c)}x$. Put it in the first and divide by $x$: $x = ${x}$, $y = ${y}$`, `Hessian: $${M([[L([6 * a], ['x']), b], [b, 2 * c]])} = ${M([[6 * a * x, b], [b, 2 * c]])}$`, `Determinant $${d}$: positive, so ${c > 0 ? 'a minimum' : 'a maximum'}. At the origin it is $${-b * b}$, a saddle`, `$f(${x}, ${y}) = ${a * x ** 3 + b * x * y + c * y * y + h}$`]);
  }],
];
const forms = [
  [1500, 70, (r) => {
    const a = int(r, -9, 12), c = int(r, -9, 12), h = nonzero(r, -8, 8), s = wholeRoot((a - c) ** 2 + 4 * h * h), R2 = int(r, 1, 9); if (!s || (a + c + s) % 2 || !a || !c) return null; const p = (a + c - s) / 2, q = (a + c + s) / 2;
    return F(`Find the largest and smallest values of $${L([a, 2 * h, c], ['x^2', 'xy', 'y^2'])}$ on the circle $x^2 + y^2 = ${R2}$.`, [['largest', q * R2], ['smallest', p * R2]], [`The matrix is $${M([[a, h], [h, c]])}$: halve the cross term`, `Eigenvalues: trace $${a + c}$, determinant $${a * c - h * h}$, so $${q}$ and $${p}$`, `On the unit circle the form runs between them${R2 > 1 ? `. Here squared length is ${R2}, so multiply` : ''}: $${q * R2}$ and $${p * R2}$`]);
  }],
  [1800, 120, (r) => {
    const a = int(r, 1, 5), c = int(r, 1, 5), h = nonzero(r, -4, 4), x = full(r, 2, 4), A = [[a, h], [h, c]], g = mv(A, x), k = gcd(...g), n = g.map((z) => z / k), m = dot(n, x); if (a * c <= h * h || !g[0] || !g[1] || m <= 0) return null; const v = dot(x, g);
    return F(`Minimise $${L([a, 2 * h, c], ['x^2', 'xy', 'y^2'])}$ subject to $${L(n, XYZ)} = ${m}$. Give the point and the minimum value.`, [['$x$', x[0]], ['$y$', x[1]], ['minimum', v]], [`Lagrange: the gradient is a multiple of $${V(n)}$, so $${M(A)}${M([['x'], ['y']])} = \\mu${M(n.map((z) => [z]))}$`, `Solve in terms of $\\mu$: $(x, y) = \\mu\\,${V(mv(inverse(A), n).map((z) => frac(Math.round(z * det(A)), det(A))))}$`, `The constraint gives $\\mu = ${k}$, so $(x, y) = ${V(x)}$`, `Value: $\\mu \\times ${m} = ${v}$`]);
  }],
  [2150, 160, (r) => {
    const [a, b, c, d, e, f] = vec(r, 6, 5), A = [[a, d, e], [d, b, f], [e, f, c]], w = [1, nonzero(r, -2, 2), nonzero(r, -2, 2)], n = sq(w), t = sum([a, b, c]) - dot(w, mv(A, w)) / n, m = dot(w, mv(adj(A), w)) / n; if ([d, e, f].some((x) => !x) || !Number.isInteger(t) || !Number.isInteger(m)) return null; const s = wholeRoot(t * t - 4 * m); if (!s) return null; const [p, q] = [(t - s) / 2, (t + s) / 2];
    return F(`Find the largest and smallest values of $${L([a, b, c, 2 * d, 2 * e, 2 * f], ['x^2', 'y^2', 'z^2', 'xy', 'xz', 'yz'])}$ over unit vectors with $${L(w, XYZ)} = 0$.`, [['largest', q], ['smallest', p]], [`On the plane perpendicular to $\\vec w = ${V(w)}$ the form has two eigenvalues, and they are the extreme values`, `Substitute $x = ${L([-w[1], -w[2]], ['y', 'z'])}$ in the form and in $x^2 + y^2 + z^2$, giving $2 \\times 2$ matrices $K$ and $G$ in $(y, z)$`, `$G = ${M([[1 + w[1] ** 2, w[1] * w[2]], [w[1] * w[2], 1 + w[2] ** 2]])}$, $K = ${M([[a * w[1] ** 2 - 2 * d * w[1] + b, a * w[1] * w[2] - d * w[2] - e * w[1] + f], [a * w[1] * w[2] - d * w[2] - e * w[1] + f, a * w[2] ** 2 - 2 * e * w[2] + c]])}$`, `$\\det(K - \\lambda G) = 0$ becomes $${poly([1, -t, m], '\\lambda ')} = 0$ after dividing by ${n}`, `$\\lambda = ${q}$ and $\\lambda = ${p}$`]);
  }],
];
const rotations = [
  [1650, 90, (r) => {
    for (;;) { const [a, b, c, d] = vec(r, 4, 4), n = a * a + b * b + c * c + d * d; if (n > 27 || gcd(gcd(a, b), gcd(c, d)) > 1 || !a || !b || !c || !d) return null; const Q = [[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a - b * b + c * c - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a - b * b - c * c + d * d]], t = Q[0][0] + Q[1][1] + Q[2][2], cos = (t / n - 1) / 2; return F(`$R = \\frac{1}{${n}}${M(Q)}$ is a rotation of space. Its axis contains $(${b}, p, q)$. Find $p$, $q$ and the cosine of its angle.`, [['$p$', c], ['$q$', d], ['cosine', cos]], ['The axis does not move: solve $R\\vec v = \\vec v$', `Quick way: $R - R^{\\mathsf T}$ holds the axis. The entries $r_{32} - r_{23}$, $r_{13} - r_{31}$, $r_{21} - r_{12}$ are in the ratio $${[b, c, d].map((z) => 4 * a * z).join(' : ')}$`, `So the axis is along $${V([b, c, d])}$`, `Trace $= 1 + 2\\cos\\theta = ${frac(t, n)}$, so $\\cos\\theta = ${frac(t - n, 2 * n)}$`]); }
  }],
  [1850, 110, (r) => {
    const u = turned(r, pick(r, TRIPLES.slice(0, 5))), n = Math.sqrt(sq(u)), x = vec(r, 3, 9), s = dot(u, x), w = cross(u, x), y = u.map((z, i) => (z * s) / (n * n) + w[i] / n), h = u.map((z, i) => (2 * z * s) / (n * n) - x[i]), quarter = r() < 0.6, out = quarter ? y : h; if (!s || !out.every((z) => Math.abs(z - Math.round(z)) < 1e-9) || !sq(w)) return null; const o = out.map((z) => Math.round(z) + 0), p = u.map((z) => frac(z * s, n * n));
    return F(`Rotate $\\vec x = ${V(x)}$ by $${quarter ? 90 : 180}^\\circ$ about the axis through the origin along $\\vec u = ${V(u)}$${quarter ? ', by the right-hand rule' : ''}. Where does it land?`, xs(o, XYZ), [`Part along the axis stays still: $\\frac{\\vec x \\cdot \\vec u}{\\vec u \\cdot \\vec u}\\vec u = \\frac{${s}}{${n * n}}\\vec u = ${V(p)}$`, quarter ? `The rest turns a quarter circle into $\\frac{1}{${n}}\\vec u \\times \\vec x = \\frac{1}{${n}}${V(w)}$` : 'The rest turns half a circle, so it changes sign: the image is twice the part along the axis, minus $\\vec x$', `Together: $${V(o)}$`]);
  }],
];
const functionSpace = [
  [1550, 70, (r) => {
    const [m, n] = sample(r, [1, 2, 3, 4, 5], 2), t = pick(r, [['\\cos', '\\sin'], ['\\cos', '\\cos'], ['\\sin', '\\sin']]), f = full(r, 3, 6), g = full(r, 3, 6), name = (k, fn) => `${fn} ${k === 1 ? '' : k}x`, v = 2 * f[0] * g[0] + f[1] * g[1] + f[2] * g[2], ns = ['', name(m, t[0]), name(n, t[1])];
    return N(`On $[0, 2\\pi]$ let $\\langle f, g \\rangle = \\frac1\\pi\\int_0^{2\\pi} f(x)g(x)\\,dx$. Find $\\langle f, g \\rangle$ for $f = ${L(f, ns)}$ and $g = ${L(g, ns)}$.`, v, [`$1$, $${ns[1]}$ and $${ns[2]}$ are perpendicular to each other, so the cross terms all vanish`, 'Squared lengths: $\\langle 1, 1 \\rangle = 2$, and each sine or cosine has 1', `$2 \\cdot ${J(f[0], g[0])} + ${J(f[1], g[1])} + ${J(f[2], g[2])} = ${v}$`]);
  }],
  [1850, 110, (r) => {
    const c = nonzero(r, -6, 6), k = int(r, 1, 4), j = pick(r, [1, 2, 3, 4, 5].filter((z) => z !== k)), d = nonzero(r, -9, 9), bk = d - (2 * c) / k, bj = (-2 * c) / j; if (![bk, bj].every(exact)) return null; const nm = (z) => (z === 1 ? '' : z);
    return F(`On $[0, 2\\pi]$, project $f(x) = ${L([c, d], ['x', `\\sin ${nm(k)}x`])}$ onto the span of $\\sin ${nm(k)}x$ and $\\sin ${nm(j)}x$, using $\\int_0^{2\\pi} fg\\,dx$ as the inner product. What are the two coefficients?`, [[`of $\\sin ${nm(k)}x$`, bk], [`of $\\sin ${nm(j)}x$`, bj]], ['The sines are perpendicular, each with $\\int \\sin^2 = \\pi$, so the coefficient is $\\frac1\\pi\\int_0^{2\\pi} f(x)\\sin nx\\,dx$', 'By parts, $\\int_0^{2\\pi} x\\sin nx\\,dx = -\\frac{2\\pi}{n}$, so $x$ contributes $-\\frac2n$', `$\\sin ${nm(k)}x$: $${d} + ${P(c)}(-\\frac{2}{${k}}) = ${round(bk, 2)}$`, `$\\sin ${nm(j)}x$: $${P(c)}(-\\frac{2}{${j}}) = ${round(bj, 2)}$`]);
  }],
];
const mappings = [
  [1450, 60, (r) => {
    const n = 6, id = [1, 2, 3, 4, 5, 6], f = shuffle(r, id), g = shuffle(r, id), y = int(r, 1, 6), inv = (h, z) => h.indexOf(z) + 1, kind = int(r, 0, 2);
    const [name, v, steps] = [[`(g \\circ f)^{-1}(${y})`, inv(f, inv(g, y)), [`Undo $g$ first: $g$ sends ${inv(g, y)} to ${y}`, `Then undo $f$: $f$ sends ${inv(f, inv(g, y))} to ${inv(g, y)}`]], [`(f \\circ g^{-1} \\circ f)(${y})`, f[inv(g, f[y - 1]) - 1], [`Work from the right: $f(${y}) = ${f[y - 1]}$`, `$g$ sends ${inv(g, f[y - 1])} to ${f[y - 1]}, so $g^{-1}(${f[y - 1]}) = ${inv(g, f[y - 1])}$`, `$f(${inv(g, f[y - 1])}) = ${f[inv(g, f[y - 1]) - 1]}$`]], [`(f^{-1} \\circ g \\circ f)(${y})`, inv(f, g[f[y - 1] - 1]), [`Work from the right: $f(${y}) = ${f[y - 1]}$`, `$g(${f[y - 1]}) = ${g[f[y - 1] - 1]}$`, `$f$ sends ${inv(f, g[f[y - 1] - 1])} to ${g[f[y - 1] - 1]}`]]][kind];
    return N(`Two bijections of $\\{1, \\dots, ${n}\\}$ are given by this table, except that it stops at $x = 5$. Find $${name}$.`, v, [...steps, `The answer is ${v}`], { show: { table: { head: ['$x$', ...id.slice(0, 5)], rows: [['$f(x)$', ...f.slice(0, 5)], ['$g(x)$', ...g.slice(0, 5)]] } } });
  }],
  [1700, 85, (r) => {
    const a = 5, B = int(r, 5, 7), g = Array.from({ length: B }, () => int(r, 1, 3)), f = Array.from({ length: a }, () => int(r, 1, 3)), size = (c) => g.filter((x) => x === c).length, use = (c) => f.filter((x) => x === c).length, inj = r() < 0.5; if ([1, 2, 3].some((c) => !size(c) || !use(c))) return null; const fall = (n, k) => Array.from({ length: k }, (_, i) => n - i).reduce((s, x) => s * x, 1), v = [1, 2, 3].reduce((s, c) => s * (inj ? fall(size(c), use(c)) : size(c) ** use(c)), 1); if (v < 2) return null;
    return N(`$g: \\{1, \\dots, ${B}\\} \\to \\{1, 2, 3\\}$ has values $g(1), \\dots, g(${B}) = ${g.join(', ')}$. $f: \\{1, \\dots, ${a}\\} \\to \\{1, 2, 3\\}$ has values $${f.join(', ')}$. How many ${inj ? 'injective ' : ''}functions $h: \\{1, \\dots, ${a}\\} \\to \\{1, \\dots, ${B}\\}$ satisfy $g \\circ h = f$?`, v, ['$h(x)$ must be one of the numbers that $g$ sends to $f(x)$', `$g$ sends ${size(1)} number${size(1) > 1 ? 's' : ''} to 1, ${size(2)} to 2 and ${size(3)} to 3. $f$ needs value 1 for ${use(1)} of its inputs, 2 for ${use(2)} and 3 for ${use(3)}`, inj ? 'Injective means no choice may be reused, so the choices shrink by one each time' : 'Each choice is free', `$${[1, 2, 3].flatMap((c) => Array.from({ length: use(c) }, (_, i) => (inj ? size(c) - i : size(c)))).join(' \\times ')} = ${v}$`]);
  }],
];
const fields = [
  [1450, 55, (r) => {
    const p = pick(r, [11, 13, 17, 19, 23, 29]), a = int(r, 3, p - 2), b = int(r, 1, p - 1), x = int(r, 2, p - 1), c = (a * x + b) % p, inv = [...Array(p).keys()].find((z) => (z * a) % p === 1), d = mod(c - b, p);
    return N(`Solve $${a}x + ${b} = ${c}$ in the field $\\mathbb{F}_{${p}}$, whole numbers modulo ${p}. Give $x$ from 0 to ${p - 1}.`, x, [`Subtract ${b}: $${a}x \\equiv ${d}$`, `The inverse of ${a} is ${inv}, because $${a} \\times ${inv} = ${a * inv}$, which is 1 more than a multiple of ${p}`, `$x \\equiv ${inv} \\times ${d} = ${inv * d} \\equiv ${x}$`]);
  }],
  [1750, 110, (r) => {
    const p = pick(r, [2, 3, 5]), n = pick(r, [4, 5]), k = pick(r, [1, 2, 2]), B = Array.from({ length: k }, () => Array.from({ length: n }, () => int(r, 0, p - 1))), E = Array.from({ length: 3 }, () => Array.from({ length: k }, () => int(r, 0, p - 1))), A = mul(E, B).map((row) => row.map((x) => x % p)); const m = A.map((row) => [...row]); let rk = 0; for (let c = 0; c < n && rk < 3; c++) { const q = m.findIndex((row, i) => i >= rk && row[c]); if (q < 0) continue; [m[rk], m[q]] = [m[q], m[rk]]; const inv = [1, 2, 3, 4].find((z) => (z * m[rk][c]) % p === 1); m[rk] = m[rk].map((x) => (x * inv) % p); for (let i = 0; i < 3; i++) if (i !== rk) { const f = m[i][c]; m[i] = m[i].map((x, j) => mod(x - f * m[rk][j], p)); } rk++; }
    if (A.some((row) => !row.some(Boolean)) || rankOf(A) === rk && r() < 0.7) return null; const zero = r() < 0.5;
    return N(`Work in $\\mathbb{F}_{${p}}$, whole numbers modulo ${p}, and let $A = ${M(A)}$. ${zero ? `How many vectors $\\vec x$ in $\\mathbb{F}_{${p}}^{${n}}$ satisfy $A\\vec x = \\vec 0$?` : `How many different vectors $A\\vec x$ are there, as $\\vec x$ runs over $\\mathbb{F}_{${p}}^{${n}}$?`}`, zero ? p ** (n - rk) : p ** rk, [`Row reduce modulo ${p}: the nonzero rows left are $${m.slice(0, rk).map(V).join(',\\ ')}$`, `So the rank is ${rk}`, zero ? `The nullspace has dimension $${n} - ${rk} = ${n - rk}$, and each free variable takes ${p} values` : `The column space has dimension ${rk}, and each coordinate in a basis takes ${p} values`, `$${p}^${zero ? n - rk : rk} = ${zero ? p ** (n - rk) : p ** rk}$`]);
  }],
];
const sums = [
  [1450, 60, (r) => {
    const n = int(r, 10, 30), a = nonzero(r, -3, 4), b = nonzero(r, -6, 6), c = nonzero(r, -9, 9), m = int(r, 1, 6), s1 = (k) => (k * (k + 1)) / 2, s2 = (k) => (k * (k + 1) * (2 * k + 1)) / 6, f = (k) => a * s2(k) + b * s1(k) + c * k, v = f(n) - f(m - 1);
    return N(`Find $\\displaystyle\\sum_{k=${m}}^{${n}} (${poly([a, b, c], 'k')})$.`, v, ['Use $\\sum_{k=1}^n k = \\frac{n(n+1)}2$ and $\\sum_{k=1}^n k^2 = \\frac{n(n+1)(2n+1)}6$', `Up to ${n}: $${P(a)}(${s2(n)}) + ${P(b)}(${s1(n)}) + ${P(c)}(${n}) = ${f(n)}$`, m > 1 ? `Take away the terms up to ${m - 1}: $${f(m - 1)}$` : 'The sum starts at 1, so nothing needs taking away', `Total: $${v}$`]);
  }],
  [1700, 85, (r) => {
    const n = int(r, 5, 14), a = nonzero(r, -4, 5), b = nonzero(r, -4, 5), kind = int(r, 0, 2), t = (n * (n + 1)) / 2, s2 = (n * (n + 1) * (2 * n + 1)) / 6; let v = 0; for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) if (kind === 0 ? j <= i : kind === 1 ? j >= i : 1) v += kind === 2 ? a * i * j + b * Math.abs(i - j) : a * i + b * j;
    if (kind === 2) return N(`${An(n)} $${n} \\times ${n}$ matrix has entries $${L([a, b], ['ij', '|i - j|'])}$. Find the sum of all its entries.`, v, [`$\\sum_i\\sum_j ij = (\\sum i)^2 = ${t}^2 = ${t * t}$`, `$|i - j| = d$ happens $2(${n} - d)$ times, so $\\sum |i - j| = \\frac{(n-1)n(n+1)}{3} = ${((n - 1) * n * (n + 1)) / 3}$`, `$${P(a)}(${t * t}) + ${P(b)}(${((n - 1) * n * (n + 1)) / 3}) = ${v}$`]);
    return N(`${kind ? 'An upper' : 'A lower'} triangular $${n} \\times ${n}$ matrix has entries $${L([a, b], ['i', 'j'])}$ in row $i$, column $j$ wherever $${kind ? 'j \\ge i' : 'j \\le i'}$, and 0 elsewhere. Find the sum of all its entries.`, v, [kind ? `Row number $i$ appears $${n} - i + 1$ times, column number $j$ appears $j$ times` : `Row number $i$ appears $i$ times, column number $j$ appears $${n} - j + 1$ times`, `The one that appears as often as its own value sums to $\\sum k^2 = ${s2}$`, `The other sums to $\\sum k(${n + 1} - k) = ${(n + 1) * t} - ${s2} = ${(n + 1) * t - s2}$`, `$${P(a)}(${kind ? (n + 1) * t - s2 : s2}) + ${P(b)}(${kind ? s2 : (n + 1) * t - s2}) = ${v}$`]);
  }],
];
const toolkit = [
  [1550, 70, (r) => {
    const A = grid(r, 3, 3, 4), b = vec(r, 3, 6), x = full(r, 3, 3), S = A.map((row, i) => row.map((z, j) => z + A[j][i])), g = mix([1, 1], [mv(S, x), b]); if (String(A) === String(T(A)) || A.flat().filter((z) => !z).length > 2) return null;
    return F(`$f(\\vec x) = \\vec x^{\\mathsf T}A\\vec x + \\vec b \\cdot \\vec x$ with $A = ${M(A)}$ and $\\vec b = ${V(b)}$. Find the gradient of $f$ at $${V(x)}$.`, [['first', g[0]], ['second', g[1]], ['third', g[2]]], ['$\\nabla(\\vec x^{\\mathsf T}A\\vec x) = (A + A^{\\mathsf T})\\vec x$, and this is $2A\\vec x$ only when $A$ is symmetric', `$A + A^{\\mathsf T} = ${M(S)}$`, `$(A + A^{\\mathsf T})\\vec x = ${V(mv(S, x))}$`, `Add $\\vec b$: $${V(g)}$`]);
  }],
  [1800, 110, (r) => {
    const S = grid(r, 2, 2, 9).map((row) => row.map(Math.abs)), d = det(S); if (![2, 4, 5, 10, 20, 25].includes(d)) return null; const I = inverse(S), A = I.map((row, i) => row.map((x, j) => (i === j ? 1 : 0) - x)), t = A[0][0] + A[1][1], e = det(A), b = [int(r, 1, 9), int(r, 1, 9)]; if (!A.flat().every(exact) || A.flat().filter((x) => Math.abs(x) < 1e-9).length || !(Math.abs(e) < 0.999 && Math.abs(t) < 1 + e - 1e-9)) return null; const R = A.map((row) => row.map((x) => round(x, 2))), y = mv(S, b);
    return F(`$A = ${M(R)}$ has both eigenvalues smaller than 1 in size. Find $\\vec s = \\vec b + A\\vec b + A^2\\vec b + A^3\\vec b + \\cdots$ for $\\vec b = ${V(b)}$.`, xs(y, ['s_1', 's_2']), ['As with numbers, $I + A + A^2 + \\cdots = (I - A)^{-1}$, so $(I - A)\\vec s = \\vec b$', `$I - A = ${M(I.map((row) => row.map((x) => round(x, 2))))}$, with determinant $${round(1 / d, 2)}$`, `$(I - A)^{-1} = ${M(S)}$`, `$\\vec s = ${V(y)}$`]);
  }],
];
const deMoivre = [
  [1500, 60, (r) => {
    const a = nonzero(r, -3, 3), b = pick(r, [a, -a]), n = int(r, 5, 12), m = int(r, 1, 6), c = nonzero(r, -5, 5), d = int(r, -5, 5), k = Math.abs(a); let z = [1, 0]; for (let i = 0; i < n; i++) z = cmul(z, [a, b]); const w = cmul(z, [c, d]); if (Math.abs(w[0]) + Math.abs(w[1]) > 20000 || !m || !d) return null; const ang = mod((a > 0 ? (b > 0 ? 45 : -45) : b > 0 ? 135 : -135) * n, 360);
    return F(`Find $(${C(c, d)})(${C(a, b)})^{${n}}$.`, [['real part', w[0]], ['imaginary part', w[1]]], [`$${C(a, b)}$ has length $${k === 1 ? '' : k}\\sqrt2$ and angle $${a > 0 ? (b > 0 ? 45 : -45) : b > 0 ? 135 : -135}^\\circ$`, `Lengths multiply and angles add: the power has angle $${ang}^\\circ$ after removing full turns`, `$(${C(a, b)})^{${n}} = ${C(...z)}$`, `Times $${C(c, d)}$: $${C(...w)}$`]);
  }],
  [1700, 80, (r) => {
    const n = int(r, 4, 12), k = int(r, 1, 6), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), t = int(r, 1, 5); if (n % 4 === 0 && r() < 0.3) return null; const c = a * a + b * b, half = r() < 0.5;
    // product of (z - root) over the n-th roots of w is z^n - w
    let z = [1, 0]; const p = pick(r, [[1, 1], [2, 0], [1, 2], [0, 2], [2, 1], [-1, 1], [0, 1], [3, 0], [1, -1], [-1, 2]]); if (n > 6 && Math.abs(p[0] * p[1]) > 1) return null; for (let i = 0; i < n; i++) z = cmul(z, p); const v = [z[0] - a, z[1] - b]; if (Math.abs(v[0]) + Math.abs(v[1]) > 9999 || !c || !k || !t || half === null) return null;
    return F(`$z_1, \\dots, z_{${n}}$ are the solutions of $z^{${n}} = ${C(a, b)}$. Find the product $(${C(...p)} - z_1)(${C(...p)} - z_2)\\cdots(${C(...p)} - z_{${n}})$.`, [['real part', v[0]], ['imaginary part', v[1]]], [`The solutions are the roots of $z^{${n}} - (${C(a, b)})$, so $(z - z_1)\\cdots(z - z_{${n}}) = z^{${n}} - (${C(a, b)})$`, `Put $z = ${C(...p)}$: $(${C(...p)})^{${n}} = ${C(...z)}$`, `Subtract: $${C(...v)}$`]);
  }],
];

const skill = (id, name, rungs) => ({ id, name, rungs });
// Each skill points at the lesson that teaches it: the chapter's own unless FILM names a closer one.
const FILM = {
  linearity: '1.1', verbs: '8', points: '2.1', lengths: '2.2', span: '3.1', schwarz: '4.1', 'turns-flips': '5.2', planes: '6.2', elimination: '7.1', slip: '7.1', products: '8.1', inverses: '8.2', lu: '9.1', transpose: '10.1', permutations: '10',
  'space-size': '11.2', nullspace: '12.2', complete: '13.2', trimming: '14.1', 'four-spaces': '15', splitting: '17.2', 'rank-one': '8.1', complement: '17.2', projecting: '18.2', residuals: '19.2', 'gram-schmidt': '20.2', areas: '21.3', cofactors: '22.2', cramer: '22',
  eigenpairs: '23', 'spectral-map': '23.4', spirals: '23.2', powers: '24.1', defective: '24.2', flows: '25', stability: '25.3', spectral: '26.1', 'functions-of-a': '26', cholesky: '27.3', 'jordan-blocks': '28.2', 'jordan-powers': '28.2', 'low-rank': '29.3', covariance: '30.1', components: '30.3',
  translate: '31', operators: '31.2', hermitian: '32.1', iterating: '33.4', network: '34.4', attention: '34.3', 'graph-matrices': '35.8', extrema: '36.2', rotations: '37.1', 'function-space': '37', mappings: '38.1', sums: '39.6', 'de-moivre': '39.7', toolkit: '39.5',
};
const chapter = (n, title, ...skills) => ({ n, title, skills: [...skills, ...(deep[n] ?? [])].map((s) => ({ ...s, lesson: s.lesson ?? FILM[s.id] ?? String(n) })) });

export default {
  id: 'linear-algebra',
  name: 'Linear algebra',
  chapters: [
    chapter(1, 'What linear algebra is about', skill('linearity', 'What linearity forces', linearity), skill('verbs', 'Chains of simple moves', verbs)),
    chapter(2, 'Vectors', skill('points', 'Points and displacements', points), skill('lengths', 'Length and direction', lengths)),
    chapter(3, 'Linear combinations and span', skill('weights', 'Weights to reach a target', weights), skill('span', 'Inside the span', inSpan)),
    chapter(4, 'Dot products and angles', skill('perpendicular', 'Dot products and right angles', perpendicular), skill('schwarz', 'Cauchy-Schwarz', schwarz)),
    chapter(5, 'Matrices as machines', skill('from-action', 'A matrix from what it does', fromAction), skill('turns-flips', 'Rotations and reflections', [[1450, 60, (r) => spin(r, 2)], [1650, 85, (r) => spin(r, 3)]])),
    chapter(6, 'Linear systems and their geometry', skill('how-many', 'None, one or infinitely many', howMany), skill('planes', 'Planes that meet', planes)),
    chapter(7, 'Gaussian elimination', skill('elimination', 'Pivots', elimination), skill('modular', 'Elimination modulo p', modular), skill('slip', 'Find the slip', slip)),
    chapter(8, 'Matrix multiplication and inverses', skill('products', 'Products and matrix equations', products), skill('inverses', 'Inverses', inverses)),
    chapter(9, 'LU factorisation', skill('lu', 'Solve and factor with LU', lu), skill('lu-cost', 'The cost of solving', luCost)),
    chapter(10, 'Transposes and permutations', skill('transpose', 'Transposes and Gram matrices', gram), skill('permutations', 'Permutation matrices', permutations)),
    chapter(11, 'Vector spaces and subspaces', skill('subspaces', 'Is it a subspace?', subspaces), skill('space-size', 'Dimension by counting conditions', countDim)),
    chapter(12, 'Column space and nullspace', skill('nullspace', 'Vectors in the nullspace', nullspace), skill('column-space', 'The column space', columnSpace)),
    chapter(13, 'The complete solution', skill('complete', 'The complete solution', complete)),
    chapter(14, 'Independence, basis and dimension', skill('coordinates', 'Coordinates in a basis', coordinates), skill('trimming', 'Trim a set to a basis', trimming)),
    chapter(15, 'The four fundamental subspaces', skill('four-spaces', 'Four dimensions', rooms), skill('splitting', 'Row space and nullspace parts', splitting)),
    chapter(16, 'Rank and the fundamental theorem', skill('rank-one', 'Rank one matrices', rankOne), skill('rank-bounds', 'What rank allows', rankBounds)),
    chapter(17, 'Orthogonality', skill('complement', 'Orthogonal complements', complement), skill('orthonormal', 'Orthonormal bases', orthonormal)),
    chapter(18, 'Projections', skill('projecting', 'Closest points', projecting), skill('projector', 'Projection matrices', projector)),
    chapter(19, 'Least squares', skill('fitting', 'Fit a line', fitting), skill('residuals', 'Residuals and ridge', residuals)),
    chapter(20, 'Gram-Schmidt and QR', skill('gram-schmidt', 'Gram-Schmidt', gramSchmidt), skill('qr', 'The R in QR', qr)),
    chapter(21, 'Determinants', skill('row-ops', 'How operations change a determinant', rowOps), skill('areas', 'Area and volume', areas)),
    chapter(22, 'Cofactors and Cramer\'s rule', skill('cofactors', 'Cofactor expansion', cofactors), skill('cramer', 'Cramer\'s rule and the adjugate', cramer)),
    chapter(23, 'Eigenvalues and eigenvectors', skill('eigenpairs', 'Find the eigenvalues', eigenpairs), skill('spectral-map', 'Trace, determinant and polynomials', spectralMap), skill('spirals', 'Complex eigenvalues', spirals)),
    chapter(24, 'Diagonalisation', skill('powers', 'Powers and recurrences', powers), skill('defective', 'When it cannot be done', defective)),
    chapter(25, 'Differential equations', skill('flows', 'The matrix exponential at work', flows), skill('stability', 'Stability and repeated roots', stability)),
    chapter(26, 'Symmetric matrices and the spectral theorem', skill('spectral', 'Rebuild from eigenvectors', spectral), skill('functions-of-a', 'Powers and square roots', symmetricPowers)),
    chapter(27, 'Positive definite matrices', skill('definite', 'Tests for definiteness', definite), skill('cholesky', 'Squares and Cholesky', choleskys)),
    chapter(28, 'Similarity and Jordan form', skill('jordan-blocks', 'Read the Jordan form', jordanBlocks), skill('jordan-powers', 'Powers of a defective matrix', jordanPowers)),
    chapter(29, 'The singular value decomposition', skill('singular', 'Singular values', singular), skill('low-rank', 'Low rank and the pseudoinverse', lowRank)),
    chapter(30, 'Principal component analysis', skill('covariance', 'Covariance and its axes', covariance), skill('components', 'Keep and rebuild', components)),
    chapter(31, 'Change of basis', skill('translate', 'Translate between bases', translate), skill('operators', 'Operators on polynomials', operators)),
    chapter(32, 'Complex, Hermitian and Fourier matrices', skill('hermitian', 'Complex dot products and Hermitian matrices', hermitian), skill('fourier', 'The Fourier matrix', fourier)),
    chapter(33, 'Numerical linear algebra', skill('conditioning', 'How errors grow', conditioning), skill('iterating', 'Jacobi and Gauss-Seidel', iterating)),
    chapter(34, 'Linear algebra in machine learning', skill('descent', 'Gradient descent', descent), skill('network', 'Forward and backward', network), skill('attention', 'Attention', attention)),
    chapter(35, 'Graphs and Markov chains', skill('graph-matrices', 'Walks and spanning trees', laplacian), skill('markov', 'Long-run behaviour', markov)),
    chapter(36, 'Optimisation and quadratic forms', skill('extrema', 'Critical points', extrema), skill('forms', 'Quadratic forms with constraints', forms)),
    chapter(37, 'Connections', skill('rotations', 'Rotations of space', rotations), skill('function-space', 'Functions as vectors', functionSpace)),
    chapter(38, 'Sets, functions and fields', skill('mappings', 'Composing functions', mappings), skill('fields', 'Finite fields', fields)),
    chapter(39, 'Sums, complex numbers and gradients', skill('sums', 'Sums and double sums', sums), skill('de-moivre', 'Powers and roots of complex numbers', deMoivre), skill('toolkit', 'Gradients and geometric series', toolkit)),
  ],
};
