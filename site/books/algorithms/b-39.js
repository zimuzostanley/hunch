// Chapter 39: matrix products and their laws, independence and determinants, degrees, stored graphs, logarithms, factorials, two sums.
import { LETTERS, PUT, S, bin as bits, code, comma, digraph, flawed, int, mark, neg, nums, oneOf, pick, proof, range, round, s, sample, shuffle, sum, table, tc, texMatrix } from './b-lib.js';

const f = (x, d = 3) => String(round(x, d)), lg = Math.log2, fact = (n) => range(2, n).reduce((a, b) => a * b, 1), par = (x) => (x < 0 ? `(−${-x})` : `${x}`);
const mul = (A, B) => A.map((r) => B[0].map((_, j) => sum(r.map((x, k) => x * B[k][j])))), rand = (r, m, n, lo, hi) => range(1, m).map(() => range(1, n).map(() => int(r, lo, hi)));

// ---------- The product
const product = (r) => { const A = rand(r, 2, 3, -4, 5), B = rand(r, 3, 2, -4, 5), C = mul(A, B), D = mul(B, A), i = int(r, 1, 2), j = int(r, 1, 2), a = int(r, 1, 3), b = int(r, 1, 3); if (C[i - 1][j - 1] === D[a - 1][b - 1]) return null;
  return nums(`$A = ${texMatrix(A)}$ and $B = ${texMatrix(B)}$. What is the entry of $AB$ in row ${i}, column ${j}? And the entry of $BA$ in row ${a}, column ${b}? How many entries does $BA$ have?`, [[`AB: (${i}, ${j})`, C[i - 1][j - 1]], [`BA: (${a}, ${b})`, D[a - 1][b - 1]], ['Entries of BA', 9]], [
    `Row ${i} of A meets column ${j} of B: ${range(0, 2).map((k) => `${par(A[i - 1][k])} · ${par(B[k][j - 1])}`).join(' + ')} = ${neg(C[i - 1][j - 1])}.`, `For BA, row ${a} of B meets column ${b} of A: ${range(0, 1).map((k) => `${par(B[a - 1][k])} · ${par(A[k][b - 1])}`).join(' + ')} = ${neg(D[a - 1][b - 1])}.`, 'A is 2 × 3 and B is 3 × 2. So AB is 2 × 2, but BA is 3 × 3 with 9 entries. The two aren’t even of the same shape.']); };
const chain = (r) => { const [p, q, t, u] = range(1, 4).map(() => pick(r, [1, 2, 5, 10, 20, 30, 40, 50, 80, 100, 200])), a = p * q * t + p * t * u, b = q * t * u + p * q * u; if (a === b || Math.max(a, b) > 4e6) return null;
  return nums(`A is ${p} × ${q}, B is ${q} × ${t} and C is ${t} × ${u}. How many multiplications of numbers does (AB)C take, done entry by entry? How many does A(BC) take? How many entries does the result have?`, [['(AB)C', a], ['A(BC)', b], ['Entries', p * u]], [
    `A p × q matrix times a q × r matrix: p · r entries, each with q multiplications. So p · q · r.`, `(AB)C: ${p} · ${q} · ${t} for AB, which is ${p} × ${t}. Then ${p} · ${t} · ${u}. Together ${comma(a)}.`, `A(BC): ${q} · ${t} · ${u} for BC, then ${p} · ${q} · ${u}. Together ${comma(b)}.`, `The result is ${p} × ${u} both times, and it is the same matrix. Only the work differs.`]); };
const laws = (r) => { const n = int(r, 2, 400);
  return mark(r, `A, B and C are any ${n} × ${n} matrices, and I is the identity. Tap what holds for all of them.`, [
    ['(AB)C = A(BC)', true, 'Both sides add up the same products of three numbers.'], ['$(AB)^T = B^T A^T$', true, 'Turned over, columns become rows. So the order turns round.'], ['A(B + C) = AB + AC', true, 'It holds in each entry, as it does for numbers.'], ['$A + A^T$ is symmetric', true, 'Turned over, the two parts change places. The sum stays the same.'], ['$A^T A$ is symmetric', true, '$(A^T A)^T = A^T A$, by the rule for products.'], ['(A + I)(A − I) = AA − I', true, 'The mixed terms are A and −A, as I may stand on either side.'], ['(A + B)(A + B) = AA + AB + BA + BB', true, 'Multiplied out, with the order kept.'],
    ['(A + B)(A + B) = AA + 2AB + BB', false, 'The mixed terms are AB and BA, and those may differ.'], ['$(AB)^T = A^T B^T$', false, 'The order turns round.'], ['If AB = 0, then A = 0 or B = 0', false, 'A may keep only the first coordinate and B only the second. Then AB = 0.'], ['If AB = AC and A isn’t 0, then B = C', false, 'A may flatten the difference of B and C to 0.'], ['If A and B are symmetric, so is AB', false, 'Turned over, AB becomes BA.'], ['(A + B)(A − B) = AA − BB', false, 'The mixed terms are BA and −AB. They need not cancel.'], ['ABC = CBA', false, 'The order matters. Already AB and BA differ.'],
  ], 'Calculate as with numbers, but never change the order of the factors.'); };
const turnProduct = (r) => { const [m, n, p] = sample(r, range(2, 60), 3);
  return proof(PUT, `A is ${m} × ${n} and B is ${n} × ${p}. Then the transpose of AB is the transpose of B times the transpose of A.`, [
    ['Entry (i, j) of the transpose of AB is entry (j, i) of AB.', []],
    [`That is row j of A times column i of B: the sum of A(j, k) · B(k, i) for k from 1 to ${n}.`, [0]],
    ['Row i of the transpose of B is column i of B. Column j of the transpose of A is row j of A.', []],
    ['So the transpose of B times that of A has, at (i, j), the sum of B(k, i) · A(j, k).', [2]],
    ['Both sums have the same terms. So the two matrices agree in each entry.', [1, 3]],
  ], ['Take one entry (i, j) and write it as a sum on both sides.', `Check the shapes too: the transpose of AB is ${p} × ${m}. Only the turned order fits.`]); };
const bracket = (r) => { const [m, n, p, q] = sample(r, range(2, 60), 4);
  return proof(PUT, `A is ${m} × ${n}, B is ${n} × ${p} and C is ${p} × ${q}. Then (AB)C = A(BC).`, [
    [`Entry (i, k) of AB is the sum of A(i, j) · B(j, k) over the ${n} values of j.`, []],
    [`So entry (i, l) of (AB)C is the sum of A(i, j) · B(j, k) · C(k, l) over all ${n * p} pairs (j, k).`, [0]],
    [`Entry (j, l) of BC is the sum of B(j, k) · C(k, l) over the ${p} values of k.`, []],
    ['So entry (i, l) of A(BC) is the sum of A(i, j) · B(j, k) · C(k, l) over the same pairs.', [2]],
    ['The order in which one adds doesn’t matter. So both products agree in each entry.', [1, 3]],
  ], ['Write one entry of each side as a sum over two indices.', 'The numbers of steps may still differ a lot. That is what makes the best order of brackets a problem.']); };

// ---------- Independence, determinant, inverse
const mixing = (r) => { const v = [int(r, -5, 6), int(r, -5, 6)], w = [int(r, -5, 6), int(r, -5, 6)], a = int(r, -5, 6), b = int(r, -5, 6), d = v[0] * w[1] - v[1] * w[0]; if (Math.abs(d) < 2 || !a || !b) return null; const x = v.map((e, i) => a * e + b * w[i]), V = (e) => `(${e.map(neg).join(', ')})`;
  return nums(`u = ${V(v)} and v = ${V(w)}. The vector ${V(x)} is a · u + b · v. What are a and b?`, [['a', a], ['b', b]], [`Two equations: ${neg(v[0])}a ${w[0] < 0 ? '−' : '+'} ${Math.abs(w[0])}b = ${neg(x[0])} and ${neg(v[1])}a ${w[1] < 0 ? '−' : '+'} ${Math.abs(w[1])}b = ${neg(x[1])}.`.replace(/(^|[^\d])1([ab])/g, '$1$2'), `The determinant of the columns u and v is ${par(v[0])} · ${par(w[1])} − ${par(v[1])} · ${par(w[0])} = ${neg(d)}. It isn’t 0, so there is exactly one solution.`, `It is a = ${neg(a)} and b = ${neg(b)}.`, 'As u and v are independent, each vector of the plane can be mixed from them in exactly one way.']); };
const flat = (r) => { const a = int(r, 2, 9), c = int(r, 2, 9), k = int(r, 2, 6), g = int(r, 1, 5), b = a * g, t = pick(r, [int(r, 2, 9), int(r, 10, 20)]), det = a * t - b * c; if (!det) return null; const S0 = c * g;
  return nums(`For which t does the matrix $${texMatrix([[a, b], [c, 't']])}$ have no inverse? For t = ${t}, what is its determinant? By which factor does the matrix with t = ${t} then multiply areas if it is applied ${k === 2 ? 'twice' : `${k} times`}?`, [['No inverse: t', S0], ['Determinant', det], ['Areas', Math.abs(det) ** k]], [`No inverse means determinant 0: ${a} · t − ${b} · ${c} = 0. So t = ${S0}.`, `Then the second column is ${g === 1 ? 'the same as' : `${g} times`} the first. The plane is flattened to a line.`, `t = ${t}: ${a} · ${t} − ${b} · ${c} = ${neg(det)}.`, `Each time areas are multiplied by ${Math.abs(det)}. So $${Math.abs(det)}^${k}$ = ${comma(Math.abs(det) ** k)}. A negative determinant only says that the plane is turned over.`]); };
const NAMES = 'ABCDEFGHKLMNPQRSTVWXYZ'.split('');
const detFacts = (r) => { const n = pick(r, NAMES.filter((x) => x !== 'P')), d = int(r, 2, 9) * pick(r, [1, -1]), zero = r() < 0.4, a = Math.abs(d), k = int(r, 2, 5);
  return zero ? mark(r, `${n} is a 2 × 2 matrix with determinant 0, but not all its entries are 0. P is the point (${int(r, 1, 30)}, ${int(r, 1, 30)}), taken as a column. Tap what is certain.`, [
    [`${n} has no inverse`, true, 'Something flattened to a line can’t be unfolded.'], [`${n}x = 0 for some x other than 0`, true, 'The columns are dependent. The coefficients of the dependence give such an x.'], [`One column of ${n} is a multiple of the other`, true, 'That is what dependence means for two vectors.'], [`${n}${n} has determinant 0 too`, true, 'Determinants multiply: 0 · 0.'], [`All points ${n}x lie on one line`, true, 'Both columns point along the same line.'], [`The transpose of ${n} has determinant 0`, true, 'Its determinant is ad − bc as well.'],
    [`${n}${n} = 0`, false, 'The matrix that keeps only the first coordinate stays the same when multiplied by itself.'], [`${n}x = P has no solution`, false, 'It has solutions if P lies on that line.'], [`${n}x = P has exactly one solution`, false, 'It has none, or a whole line of them.'], [`A row of ${n} is 0`, false, 'Rows (1, 1) and (1, 1) give determinant 0 as well.'], [`${n} + I has determinant 1`, false, `That depends on ${n}. For I alone it is 1.`],
  ], 'Determinant 0 means: the plane is flattened, and no way leads back.') : mark(r, `${n} is a 2 × 2 matrix with determinant ${neg(d)}. P is the point (${int(r, 1, 30)}, ${int(r, 1, 30)}), taken as a column. Tap what is certain.`, [
    [`${n}x = P has exactly one solution`, true, `It is the inverse of ${n} times P.`], [`The inverse of ${n} has determinant ${d < 0 ? '−' : ''}1/${a}`, true, 'It undoes the scaling of areas. Determinants multiply to 1.'], [`${n}${n} has determinant ${d * d}`, true, 'Determinants multiply.'], [`${k} · ${n} has determinant ${neg(k * k * d)}`, true, `Each of the two columns becomes ${k} times as long.`], [`${n} multiplies areas by ${a}`, true, 'Areas change by the size of the determinant.'], [`The columns of ${n} are independent`, true, 'Otherwise the determinant would be 0.'],
    [`${k} · ${n} has determinant ${neg(k * d)}`, false, `Both columns grow, so the factor is ${k} · ${k}.`], [`${n} multiplies lengths by ${a}`, false, 'Only areas are sure. Lengths may grow in one direction and shrink in another.'], [`${n} + ${n} has determinant ${neg(2 * d)}`, false, 'Both columns are doubled: the factor is 4.'], [`${n}x = 0 for some x other than 0`, false, `Multiply by the inverse of ${n}: then x = 0.`], [`The inverse of ${n} has determinant ${neg(-d)}`, false, 'The product of the two has to be 1.'],
  ], 'The determinant measures how areas change. Doing one after the other multiplies the factors.'); };
const depend = (r) => { const V = (e) => `(${e.map(neg).join(', ')})`, d3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]), rows = [];
  for (let i = 0; i < 24; i++) { const u = [int(r, -3, 4), int(r, -3, 4), int(r, -3, 4)], v = [int(r, -3, 4), int(r, -3, 4), int(r, -3, 4)], a = pick(r, [-1, 1, 2]), b = pick(r, [-1, 1, 2]), dep = i % 2 === 0, w = dep ? u.map((x, j) => a * x + b * v[j]) : [int(r, -4, 6), int(r, -4, 6), int(r, -4, 6)], D = d3([u, v, w]), cr = [u[1] * v[2] - u[2] * v[1], u[0] * v[2] - u[2] * v[0], u[0] * v[1] - u[1] * v[0]]; if (cr.every((x) => !x) || (dep ? D !== 0 : D === 0) || Math.max(...w.map(Math.abs)) > 9) continue;
    const q = (x, n) => (x === 1 ? n : x === -1 ? `−${n}` : `${neg(x)}${n}`); rows.push([`${V(u)}, ${V(v)}, ${V(w)}`, dep, dep ? `The third is ${q(a, 'u')} ${b < 0 ? '−' : '+'} ${q(Math.abs(b), 'v')}, with u and v the first two.` : 'No mixture of the first two gives the third, as the determinant isn’t 0.']); }
  return mark(r, 'Tap the rows where one of the three vectors is superfluous, because the other two already give it as a mixture.', rows, 'Try to mix the third from the first two: two coordinates give the factors, the last one decides.'); };
const undo = (r) => { const [a, b] = sample(r, NAMES.filter((x) => x !== 'X'), 2), n = int(r, 2, 90);
  return proof(PUT, `${a} and ${b} are ${n} × ${n} matrices that have an inverse. Then ${a}${b} has one too: the inverse of ${b} times the inverse of ${a}.`, [
    [`Let X be the inverse of ${b} times the inverse of ${a}. Look at the product ${a}${b}X.`, []],
    [`By the law of brackets one may multiply the middle first: ${b} times its own inverse. That is I.`, [0]],
    [`What is left is ${a} times its own inverse. So ${a}${b}X = I.`, [1]],
    [`In X${a}${b}, too, the middle goes first: the inverse of ${a} times ${a}.`, [0]],
    [`What is left there is the inverse of ${b} times ${b}. So X${a}${b} = I.`, [3]],
    [`So X undoes ${a}${b} from both sides.`, [2, 4]],
  ], ['An inverse is checked by multiplying, from both sides.', 'Shoes and socks: what was put on last comes off first.']); };
const noWay = (r) => { const n = int(r, 2, 90), a = pick(r, NAMES.filter((x) => x !== 'B'));
  return proof(PUT, `The ${n} columns of the ${n} × ${n} matrix ${a} are dependent. Then ${a} has no inverse.`, [
    [`Dependent means: there are coefficients, not all 0, with which the columns of ${a} add up to 0.`, []],
    [`Put these coefficients into a column x. Then x isn’t 0, but ${a}x = 0.`, [0]],
    [`Suppose ${a} had an inverse B. Multiply ${a}x = 0 by B from the left.`, [1]],
    [`On the left B${a}x = Ix = x. On the right B · 0 = 0. So x = 0.`, [2]],
    [`That contradicts x not being 0. So there is no inverse.`, [1, 3]],
  ], [`What does ${a} do with the vector of the coefficients?`, 'If two different vectors land in the same place, no matrix can find the way back.']); };

// ---------- Degrees
const degreeSum = (r) => { const n = int(r, 6, 40), a = int(r, 1, n - 3), d1 = int(r, 1, 5), d2 = d1 + int(r, 1, 6), miss = int(r, 1, 9), k = n - a - 1, S0 = a * d1 + k * d2, m = (S0 + miss) / 2; if (k < 1 || S0 + miss & 1 || Math.max(d2, miss) >= n || miss === d1 || miss === d2) return null;
  return nums(`A graph has ${n} vertices and ${m} edges. ${a} ${a === 1 ? 'vertex has' : 'vertices have'} degree ${d1}, ${k} ${k === 1 ? 'has' : 'have'} degree ${d2}. What is the degree of the last one? How many vertices have an odd degree? And if each edge is made into two arrows, one each way, how many arrows leave vertices of degree ${d2}?`, [['Last one', miss], ['Odd degree', (d1 & 1 ? a : 0) + (d2 & 1 ? k : 0) + (miss & 1)], [`Arrows from degree ${d2}`, k * d2]], [`All degrees add up to twice the number of edges: ${2 * m}.`, `Known so far: ${a} · ${d1} + ${k} · ${d2} = ${S0}. So ${2 * m} − ${S0} = ${miss} is missing.`, `The number of odd degrees: ${(d1 & 1 ? a : 0) + (d2 & 1 ? k : 0) + (miss & 1)}. It is always even, as the sum is even.`, `Each edge at a vertex becomes one arrow that leaves it: ${k} · ${d2} = ${k * d2}.`]); };
/** Havel and Hakimi: join the largest to the next largest, over and over. */
const graphic = (L) => { let a = [...L].sort((x, y) => y - x); while (a.length && a[0] > 0) { const [d, ...rest] = a; if (d > rest.length) return false; for (let i = 0; i < d; i++) if (--rest[i] < 0) return false; a = rest.sort((x, y) => y - x); } return true; };
const possible = (r) => { const rows = [], seen = new Set(); for (let i = 0; i < 40; i++) { const n = int(r, 4, 7), L = range(1, n).map(() => int(r, 1, n - 1)).sort((x, y) => y - x), key = L.join(', '), ok = graphic(L), odd = sum(L) & 1; if (seen.has(key) || (odd && r() < 0.7)) continue; seen.add(key); rows.push([key, ok, ok ? 'Join the largest to the next largest, and go on like this. It works out.' : odd ? `The sum is ${sum(L)}. An odd sum is impossible.` : `Join the vertex of degree ${L[0]} to the ${L[0]} next largest. Going on like this, one gets stuck.`]); }
  return mark(r, 'Which of these lists can be the degrees of a graph without loops and without double edges? Tap all.', rows, 'An even sum is necessary, but not enough: a large degree needs enough partners.'); };
const walkWords = (r) => { const V = LETTERS.slice(0, 6), adj = digraph(r, V, int(r, 9, 11), { both: true }), has = (a, b) => adj.some(([x, y]) => x === a && y === b), out = (a) => adj.filter(([x]) => x === a).map((e) => e[1]), rows = [];
  const say = (P) => P.join(' → '), walk = (n, from) => { const P = [from]; while (P.length < n) { const o = out(P.at(-1)); if (!o.length) return null; P.push(pick(r, o)); } return P; };
  for (let i = 0; i < 16; i++) { const P = walk(int(r, 3, 5), pick(r, V)); if (!P) continue; const simple = new Set(P).size === P.length; rows.push([`${say(P)} is a simple path`, simple, simple ? 'Each arrow exists, and no vertex comes twice.' : 'All arrows exist, but a vertex comes twice.']); if (P[0] === P.at(-1)) rows.push([`${say(P)} is a cycle`, new Set(P).size === P.length - 1, new Set(P).size === P.length - 1 ? 'It returns to the start, and nothing else is repeated.' : 'It crosses itself on the way.']); const j = int(r, 0, P.length - 2), Q = [...P]; [Q[j], Q[j + 1]] = [Q[j + 1], Q[j]]; const bad = Q.findIndex((x, k) => k && !has(Q[k - 1], x)); if (bad > 0 && new Set(Q).size === Q.length) rows.push([`${say(Q)} is a simple path`, false, `There is no arrow from ${Q[bad - 1]} to ${Q[bad]}.`]); }
  for (const v of V) { const o = out(v).length, i = adj.filter((e) => e[1] === v).length, w = pick(r, [o, i, o + i]); rows.push([`${s(w, 'arrow')} ${w === 1 ? 'leaves' : 'leave'} ${v}`, w === o, `Out of ${v} go ${o}, and ${i} come in.`]); }
  const own = new Set(), use = rows.filter((x) => !own.has(x[0]) && own.add(x[0])); return mark(r, `A directed graph on A to F has these arrows: ${[...adj].sort((a, b) => (a.join('') < b.join('') ? -1 : 1)).map((e) => e.join('→')).join(', ')}. Tap what is true.`, use, 'An arrow may only be used in its own direction.'); };
const oddEven = (r) => { const n = int(r, 5, 999);
  return proof(PUT, `At a party with ${n} guests some shake hands. The number of guests who shook an odd number of hands is even.`, [
    ['Each handshake has two people, so it adds 2 to the sum of all counts.', []],
    ['So this sum is even.', [0]],
    ['The guests with an even count add something even to it.', [0]],
    ['So the guests with an odd count together give an even number as well.', [1, 2]],
    ['Odd numbers only add up to an even one if there is an even number of them.', []],
    ['So the number of guests with an odd count is even.', [3, 4]],
  ], ['How much does one handshake add to the sum of all counts?', 'Split this sum into the odd and the even counts.']); };
const sameDegree = (r) => { const n = int(r, 3, 999);
  return proof(PUT, `In each graph with ${n} vertices, no loops and no double edges, two vertices have the same degree.`, [
    [`Each degree is one of the ${n} numbers from 0 to ${n - 1}.`, []],
    [`If all degrees were different, each of these numbers would occur exactly once.`, [0]],
    [`Then one vertex would have the degree 0 and another one ${n - 1}.`, [1]],
    [`But a vertex of degree ${n - 1} is joined to all others, so also to the one of degree 0.`, [2]],
    ['That is impossible. So two degrees are equal.', [3]],
  ], ['How many different values can a degree take?', 'There are as many values as vertices. So one has to look at the two extreme ones.']); };
const mustCycle = (r) => { const n = int(r, 4, 999);
  return proof(PUT, `A graph with ${n} vertices, no loops and no double edges, in which each degree is at least 2, has a cycle.`, [
    ['Take a longest path that repeats no vertex. Let v be its last vertex, and u the one before.', []],
    ['v has degree at least 2. So it has a neighbour w other than u.', [0]],
    ['If w were not on the path, one could add it. The path would not have been a longest one.', [0, 1]],
    ['So w lies on the path.', [2]],
    ['From w along the path to v, then back to w by the edge: this is a cycle.', [3]],
  ], ['Take something extreme: a longest path.', 'What can the end of such a path be joined to?']); };
const enoughEdges = (r) => { const n = int(r, 5, 900), g = pick(r, ['computers', 'islands', 'villages', 'rooms', 'stations']);
  return flawed(r, `${n} ${g} are joined by direct links so that each can be reached from each. Then there are at least ${n - 1} links.`, [
    [`Begin without any links. Then there are ${n} separate pieces.`, `Begin without any links. Then there is one piece, the whole set.`, 'Without links nothing is joined, so each one is a piece of its own.'],
    ['Add the links one by one. Each joins at most two pieces into one.', 'Add the links one by one. Each joins exactly two pieces into one.', 'A link within a piece closes a cycle and joins nothing.'],
    ['So each link lowers the number of pieces by at most 1.'],
    ['In the end there is 1 piece.', 'In the end there are 0 pieces.', 'All together still form one piece.'],
    [`So at least ${n - 1} links were added.`, `So exactly ${n - 1} links were added.`, 'More links may be there. The argument only gives a lower bound.'],
  ], ['The links have to be added in the order in which they were built.', 'Pieces of different sizes can’t be counted together.']); };

// ---------- Two ways to store a graph
const spaces = (r) => { const n = int(r, 4, 90) * 100, d = int(r, 2, 12), m = n * d, w = pick(r, [4, 8]);
  return nums(`A directed graph has ${comma(n)} vertices and ${comma(m)} edges. A matrix takes one bit for each cell. Lists take ${w} bytes for each vertex and ${w} bytes for each edge. How many bytes does the matrix take, and how many do the lists? From how many edges on do the lists take more than the matrix?`, [['Matrix', (n * n) / 8], ['Lists', w * (n + m)], ['More from', Math.floor((n * n) / 8 / w - n) + 1]], [`Matrix: ${comma(n)} · ${comma(n)} bits, so ${comma((n * n) / 8)} bytes. The number of edges doesn’t matter.`, `Lists: ${w} · (${comma(n)} + ${comma(m)}) = ${comma(w * (n + m))} bytes.`, `Equal if ${w} · (${comma(n)} + m) = ${comma((n * n) / 8)}, so m = ${comma((n * n) / 8 / w - n)}. From one edge more on, the lists are larger.`, 'So the lists win if there are few edges, the matrix if there are many.']); };
const COSTS = [['Is there an edge from u to v?', '1', 'deg u', 'One cell of the matrix. In the list, one looks through the neighbours of u.'], ['Visit all neighbours of u', 'n', 'deg u', 'In the matrix one has to read the whole row, in the list only the neighbours.'], ['Visit all edges', 'n²', 'n + m', 'The matrix has n² cells, whether empty or not.'], ['Count the edges that enter v (directed)', 'n', 'n + m', 'One column of the matrix. The lists only know what leaves, so one has to read all.'], ['Remove an edge from u to v', '1', 'deg u', 'One cell. In the list, one has to find it first.'], ['Turn all arrows round', 'n²', 'n + m', 'Each cell, or each entry, is moved once.'], ['Run a breadth-first search', 'n²', 'n + m', 'It visits the neighbours of each vertex once. That adds up to all rows, or to all lists.']];
const costs = (r) => { const k = int(r, 2, 60), facts = COSTS.flatMap(([what, a, b, why]) => { const wrongA = pick(r, ['1', 'n', 'n²', 'n + m', 'deg u'].filter((x) => !(a === 'n²' && x === '1') && x !== a && !(a === 'n²' && x === 'n + m') && !(a === 'n' && x === 'deg u'))), wrongB = pick(r, ['1', 'n²', 'deg u', 'n + m'].filter((x) => x !== b && !(b === 'n + m' && x === '1') && !(what.includes('enter') && x === 'n²') && !(what.includes('neighbours of u') && x === '1'))), kind = r() < 0.5; const [side, right, wrong] = kind ? ['matrix', a, wrongA] : ['lists', b, wrongB]; const ok = r() < 0.5; return [[`${what} With the ${side}: Θ(${ok ? right : wrong})`.replace(/([a-z)]) With/, '$1. With'), ok, `Θ(${right}). ${why}`]]; });
  return mark(r, `A graph has n vertices and m edges, stored as a matrix or as lists of the neighbours that each vertex points to. There are between n and ${k} · n edges. Tap the right running times in the worst case.`, facts, null); };
const twoSteps = (r) => { const V = LETTERS.slice(0, 5), E = digraph(r, V, int(r, 8, 10), { both: true }), M = V.map((a) => V.map((b) => (E.some(([x, y]) => x === a && y === b) ? 1 : 0))), M2 = mul(M, M), M3 = mul(M2, M), cells = V.flatMap((_, i) => V.map((_, j) => [i, j])).filter(([i, j]) => M3[i][j] > 1); if (!cells.length) return null; const [i, j] = pick(r, cells), a = int(r, 0, 4), tot = sum(M2[a]);
  return nums(`The table is the matrix M of a directed graph: row A, column B holds 1 if an arrow goes from A to B. How many walks of 3 steps go from ${V[i]} to ${V[j]}? How many walks of 2 steps start at ${V[a]}, whatever their end? Vertices may be repeated.`, [[`3 steps, ${V[i]} to ${V[j]}`, M3[i][j]], [`2 steps from ${V[a]}`, tot]], [`Row ${V[i]} of M: ${M[i].join(' ')}. Row ${V[i]} of $M^2$ counts the walks of 2 steps from ${V[i]}: ${M2[i].join(' ')}.`, `The last step has to lead to ${V[j]}, so take column ${V[j]}: ${M.map((x) => x[j]).join(' ')}. Row times column: ${M3[i][j]}.`, `From ${V[a]} the arrows lead to ${V.filter((_, k) => M[a][k]).join(', ') || 'nowhere'}. Add up how many arrows leave these: ${tot}.`, 'Each product of a row and a column goes through all possible stops in the middle.'], table(['', ...V], V.map((v, k) => [v, ...M[k]]))); };
const squarings = (r) => { const k = int(r, 9, 4000), b = bits(k), c = b.length - 1, o = b.split('').filter((x) => x === '1').length, k2 = 2 ** (b.length + int(r, 1, 6)) - 1, c2 = 2 * (k2.toString(2).length - 1);
  return nums(`$M^{${tc(k)}}$ is to be found by squaring: write ${comma(k)} in binary and start with M for the first 1. For each further digit square the result, and if the digit is 1, multiply by M as well. How many matrix products is that? How many would one after the other take? And how many does squaring take for $M^{${tc(k2)}}$?`, [['Squaring', c + o - 1], ['One by one', k - 1], [`M to the ${comma(k2)}`, c2]], [`${comma(k)} in binary is ${b}: ${b.length} digits, ${o} of them 1.`, `${c} squarings, and ${s(o - 1, 'extra product')} for the 1s after the first: ${c + o - 1}.`, `One by one: ${comma(k - 1)}.`, `${comma(k2)} is a row of ${b.length === 0 ? '' : k2.toString(2).length} ones, the worst case for its length: ${c2 / 2} squarings and ${c2 / 2} products.`, 'So at most twice the logarithm of the exponent.']); };
const countWalks = (r) => { const [i, j] = sample(r, range(1, 60), 2), n = int(r, 60, 900);
  return proof(PUT, `M is the matrix of a graph with ${n} vertices. Then entry (${i}, ${j}) of the k-th power of M is the number of walks with k steps from ${i} to ${j}. (Shown by induction, for all pairs at once.)`, [
    ['For k = 1 it is right: M holds 1 exactly where one step leads from one vertex to the other.', []],
    ['Let it be right for k. Each walk with k + 1 steps has a last stop v before its end.', [0]],
    [`Up to v there are as many ways as entry (${i}, v) of the k-th power says.`, [1]],
    [`The last step from v to ${j} exists M(v, ${j}) times: once or not at all.`, []],
    [`Added up over all v, this is row ${i} of the k-th power times column ${j} of M.`, [2, 3]],
    ['And that is the entry of the next power. So it is right for k + 1 as well.', [4]],
  ], ['Split a walk at its last stop before the end.', 'The sum over all possible stops is just what the matrix product calculates.']); };
const reachable = (r) => { const n = int(r, 4, 900), [a, b] = sample(r, NAMES.filter((x) => x !== 'M'), 2), k = n - 1;
  return proof(PUT, `A graph has ${n} vertices, and M is its matrix. Then ${b} can be reached from ${a} exactly if the entry (${a}, ${b}) of M + I to the power of ${k} is not 0.`, [
    ['In M + I each vertex also has a step to itself, that is, one may wait.', []],
    [`So this entry counts the walks with ${k} steps, where waiting counts as a step.`, [0]],
    [`If it isn’t 0, there is such a walk. Leave out the waiting, and it leads from ${a} to ${b}.`, [1]],
    [`If ${b} can be reached, then also without repeating a vertex, so with at most ${k} steps.`, []],
    [`Fill up with waiting to exactly ${k} steps. So the entry isn’t 0.`, [1, 3]],
    ['So both directions are shown.', [2, 4]],
  ], ['What does the I in M + I mean for a walk?', `Squaring M + I about ${Math.ceil(lg(k))} times is enough: more waiting does no harm.`]); };

// ---------- Logarithms
const halvings = (r) => { const n = int(r, 1100, 900000), k = Math.floor(lg(n)), j = int(r, 3, 12), e = int(r, 2, 4);
  return nums(`${comma(n)} is halved again and again, and each time rounded down. After how many halvings is 1 reached? How many are needed if the start is ${2 ** j} times as large? And what is $\\log_2$ of ${comma(n)} to the power of ${e}, to within 0.1?`, [['Halvings', k], [`${2 ** j} times`, k + j], ['Logarithm', e * lg(n), 0.1]], [`$2^{${k}}$ = ${comma(2 ** k)} is at most ${comma(n)}, and $2^{${k + 1}}$ is more. So ${k} halvings.`, `${2 ** j} = $2^{${j}}$: a product becomes a sum, so ${j} more: ${k + j}.`, `$\\log_2$ ${comma(n)} ≈ ${f(lg(n))}. The power comes to the front: ${e} · ${f(lg(n))} ≈ ${f(e * lg(n), 2)}.`]); };
const stretch = (r) => { const k = int(r, 10, 30), t = int(r, 2, 40), j = int(r, 1, 9), p = int(r, 2, 4);
  return nums(`A search takes c · $\\log_2 n$ microseconds. For n = $2^{${k}}$ that is ${k * t}. How long does it take for ${2 ** j} times as many items? For $n^${p}$ items? And how long would it take for n items if the formula were c · $\\log_{10} n$, with the same c?`, [[`${2 ** j} times`, (k + j) * t], [`Power ${p}`, k * t * p], ['Base 10', k * t * Math.log10(2), 0.05]], [`c = ${k * t} / ${k} = ${t}.`, `${2 ** j} times as many: the logarithm grows by ${j}. So ${t} · ${k + j} = ${t * (k + j)}.`, `$n^${p}$: the logarithm becomes ${p} times as large. So ${k * t * p}.`, `$\\log_{10} n = \\log_2 n / \\log_2 10$. So ${k * t} / 3.3219 ≈ ${f(k * t * Math.log10(2), 2)}. A constant factor: in Θ one can forget it, on the clock one can’t.`]); };
const logLaws = (r) => { const b = pick(r, [2, 2, 3, 5, 10]), k = int(r, 2, 9), c = int(r, 2, 9), l = `\\log_{${b}}`, pw = b ** pick(r, [1, 2]), e = Math.round(Math.log(pw) / Math.log(b));
  return mark(r, `x and y are any numbers larger than ${int(r, 2, 40)}. Tap what holds for all of them.`, [
    [`$${l}(xy) = ${l} x + ${l} y$`, true, 'A product becomes a sum.'], [`$${l}(x^{${k}}) = ${k} \\cdot ${l} x$`, true, 'The exponent comes to the front.'], [`$${l}(${pw}x) = ${l} x + ${e}$`, true, `${pw} = $${b}^{${e}}$ adds ${e}.`], [`$${b}^{${l} x} = x$`, true, 'The power undoes the logarithm.'], [`$${l}(x/y) = -${l}(y/x)$`, true, 'The two logarithms add up to that of 1, which is 0.'], [`$x^{${l} y} = y^{${l} x}$`, true, 'The logarithm of both sides is the product of the two logarithms.'], [`$${l}\\sqrt{x} = \\frac{1}{2}\\, ${l} x$`, true, 'A root is the power 1/2.'],
    [`$${l}(x + y) = ${l} x + ${l} y$`, false, 'The right side is the logarithm of the product.'], [`$(${l} x)^{${k}} = ${k} \\cdot ${l} x$`, false, 'Only an exponent on x itself comes to the front.'], [`$${l}(${c}x) = ${c} \\cdot ${l} x$`, false, 'A factor within the logarithm only adds something.'], [`$${l} x / ${l} y = ${l}(x/y)$`, false, 'The right side is the difference, not the quotient.'], [`$${l}(x^{${k}}) = (${l} x)^{${k}}$`, false, 'The exponent becomes a factor.'], [`$${b === 2 ? 3 : 2}^{${l} x} = x$`, false, 'The two bases have to agree.'],
  ], 'If in doubt, write x as a power and look at the exponents.'); };
const growers = (r) => { const c = int(r, 2, 6), n0 = int(r, 10, 99), rows = [];
  const put = (t, val, why) => rows.push([t, val, why]); const a = pick(r, [3, 5, 6, 7]), ea = lg(a);
  put(`$${a}^{\\log_2 n}$`, ea < c, `This is $n^{\\log_2 ${a}}$, about $n^{${f(ea, 2)}}$.`); const b = pick(r, [2, 4, 8, 16]); put(`$${b}^{\\log_4 n}$`, lg(b) / 2 < c, `This is $n^{${f(lg(b) / 2, 2)}}$.`.replace('$n^{1}$', 'n').replace('$n^{0.5}$', 'the root of n')); put(`$2^{\\sqrt{\\log_2 n}}$`, true, `Its logarithm is the root of $\\log_2 n$. That grows more slowly than ${c} · $\\log_2 n$.`); put(`$(\\log_2 n)^{${int(r, 5, 40)}}$`, true, 'Each fixed power of the logarithm stays below each power of n.'); put(`$n^{${c - 1}} \\log_2 n$`, true, 'The logarithm grows more slowly than n.'); put(`$n^{${c}} / \\log_2 n$`, true, 'The quotient is the logarithm, and it grows without bound.');
  put('$(\\log_2 n)^{\\log_2 n}$', false, `This is $n^{\\log_2 \\log_2 n}$, and this exponent grows beyond ${c}.`); put(`$n^{${c}} \\log_2 n$`, false, 'It is larger by the logarithm.'); put(`$2^{n/${int(r, 2, 90)}}$`, false, 'Exponential growth beats each power of n.'); put(`$n^{\\log_2 \\log_2 n}$`, false, `The exponent grows, slowly, but beyond ${c}.`); put(`$${2 ** (c + 1)}^{\\log_2 n}$`, false, `This is $n^{${c + 1}}$.`);
  return mark(r, `Tap what grows more slowly than $n^{${c}}$. (More slowly means: divided by $n^{${c}}$ it tends to 0. If at n = ${n0} it is still larger, that doesn’t count.)`, rows, 'Take logarithms and compare the exponents.'); };
const productRule = (r) => { const b = int(r, 2, 900), [x, y] = pick(r, [['x', 'y'], ['u', 'v'], ['s', 't'], ['m', 'n']]);
  return proof(PUT, `For positive ${x} and ${y}, the logarithm of ${x}${y} to base ${b} is the sum of the logarithms of ${x} and ${y}.`, [
    [`Let p be the logarithm of ${x} and q that of ${y}, both to base ${b}.`, []],
    [`That means: ${x} is ${b} to the power of p, and ${y} is ${b} to the power of q.`, [0]],
    [`So ${x}${y} is ${b} to the power of p + q, as exponents add up.`, [1]],
    [`Read backwards: the logarithm of ${x}${y} is p + q.`, [2]],
    ['And p + q is the sum of the two logarithms.', [0, 3]],
  ], ['Translate each logarithm into a power.', 'All laws of logarithms are laws of exponents, read backwards.']); };
const baseRule = (r) => { const a = int(r, 2, 30), b = int(r, 2, 30); if (a === b) return null;
  return proof(PUT, `The logarithms to base ${a} and to base ${b} only differ by a constant factor.`, [
    [`Let y be the logarithm of x to base ${b}. So x is ${b} to the power of y.`, []],
    [`Take the logarithm to base ${a} on both sides.`, [0]],
    [`On the right the exponent y comes to the front: y times the logarithm of ${b} to base ${a}.`, [1]],
    [`So the logarithm of x to base ${a} is y times this number.`, [2]],
    [`The logarithm of ${b} to base ${a} doesn’t depend on x. So it can only be a constant factor.`, []],
    ['So in Θ one needn’t name the base.', [3, 4]],
  ], ['Start with x written as a power.', 'Which part of the result depends on x?']); };

// ---------- Factorials
const orderings = (r) => { const n = int(r, 9, 14), k = int(r, 1, 4), t = pick(r, [0.5, 1, 2, 3, 5, 6, 8, 10, 12, 15, 20]), up = range(n + 1, n + k).reduce((a, b) => a * b, 1), F = int(r, 50, 900000), m = (() => { let x = n, w = 1; while (w * (x + 1) <= F) { x++; w *= x; } return x; })(); if (m === n) return null;
  return nums(`A program tries all orders of its tasks. For ${n} tasks it takes ${t} ${t === 1 ? 'second' : 'seconds'}. How many seconds does it take for ${n + k}? A new computer is ${comma(F)} times as fast. For how many tasks does it finish within the old ${t} ${t === 1 ? 'second' : 'seconds'}?`, [[`${n + k} tasks`, t * up], ['New computer', m]], [`One task more at the end: each order can be extended in ${n + 1} ways. So the time grows by the factor ${n + 1}, then ${n + 2}, and so on.`, `${n + k} tasks: ${t}${range(n + 1, n + k).map((x) => ` · ${x}`).join('')} = ${comma(t * up)}.`, `The new one may do ${comma(F)} times as many orders. ${range(n + 1, m).join(' · ')} = ${comma(range(n + 1, m).reduce((a, b) => a * b, 1))} fits, with the factor ${m + 1} it would be too many.`, `So ${m} tasks. The speed hardly helps.`]); };
const overtake = (r) => { const c = int(r, 2, 14), a = int(r, 1, 900); let n = 1, lf = 0; const lc = Math.log(c), la = Math.log(a); const vals = []; for (n = 1; n < 80; n++) { lf += Math.log(n); vals.push(lf - n * lc - la); } let last = 0; vals.forEach((v, i) => { if (v <= 1e-9) last = i + 1; }); if (Math.abs(vals[last - 1] ?? 1) < 1e-6 && last) return null; const first = last + 1; if (first <= c) return null;
  return nums(`The quotient of n! and $${c}^n$ first falls and then rises. At which n does it stand at its smallest value for the last time? And from which n on is n! larger than ${a === 1 ? '' : `${a} · `}$${c}^n$ for good?`.replace(/n!/g, 'the product 1 · 2 · … · n').replace('is the product', 'is that product').replace(/that product 1 · 2 · … · n/, 'the product'), [['Smallest, last time', c], ['Larger from', first]], [`From n − 1 to n the quotient is multiplied by n/${c}. Below n = ${c} it falls, at n = ${c} it stays, after that it rises.`, `So the last smallest value is at n = ${c}.`, `From there on the factors ${c + 1}/${c}, ${c + 2}/${c}, … make up for the start. Trying gives n = ${first}.`, 'Whatever the base: once n is larger than it, each new factor beats it. So the factorial wins in the end.']); };
const sortFloor = (r) => { const n = int(r, 4, 60), lf = sum(range(2, n).map(lg)), a = int(r, 2, 30), b = int(r, 2, 30), ch = sum(range(1, b).map((i) => lg((a + i) / i))), up = (x) => Math.ceil(x - 1e-9);
  return nums(`A method only compares two items at a time. How many comparisons does it need at least in the worst case to sort ${n} items, going by the number of orders? And to merge a sorted list of ${a} and one of ${b} items, where $\\binom{${a + b}}{${a}}$ results are possible? (The logarithms are ${f(lf)} and ${f(ch)}.)`, [['Sort', up(lf)], ['Merge', up(ch)]], [`Each comparison has two answers. So h comparisons can tell apart at most $2^h$ cases.`, `Sorting: all orders of ${n} items must be told apart. So h is at least ${f(lf)}, and a whole number: ${up(lf)}.`, `Merging: the result only says which ${a} of the ${a + b} places belong to the first list. So at least ${up(ch)}.`, 'That is a lower bound for every method, even for those nobody has found yet.']); };
const factFacts = (r) => { const c = int(r, 3, 90), k = int(r, 2, 40), F = '1 · 2 · … · n';
  return mark(r, `F(n) is the product ${F}. Tap what is true for growing n.`, [
    [`$\\log_2 F(n) = \\Theta(n \\log n)$`, true, 'Half of the factors are at least n/2, and all are at most n.'], [`$F(n) = O(n^n)$`, true, 'n factors, each at most n.'], [`$${c}^n = O(F(n))$`, true, `Beyond n = ${c} each new factor is larger than ${c}.`], [`$n^{${k}} = O(F(n))$`, true, 'The factorial even beats each exponential.'], [`$\\log_2 F(n) = \\Theta(\\log_2 n^n)$`, true, `The logarithm of $n^n$ is n · $\\log_2 n$, the same order.`], [`$F(n) = O(F(n + ${k}))$`, true, 'The later value is larger.'],
    [`$F(n) = \\Theta(n^n)$`, false, `$n^n$ is larger by about $e^n$, which isn’t bounded.`], [`$F(n) = O(${c}^n)$`, false, `Beyond n = ${c} each new factor is larger than ${c}.`], [`$F(n + 1) = O(F(n))$`, false, 'The quotient is n + 1, and it isn’t bounded.'], [`$\\log_2 F(n) = O(n)$`, false, 'It is about n · log n.'], [`$F(n) = O(n^{${c}})$`, false, 'It grows faster than each power of n.'], [`$F(2n) = \\Theta(F(n) \\cdot F(n))$`, false, 'The quotient is a binomial coefficient of about $4^n$.'],
  ], 'Equal logarithms up to a constant don’t mean equal size up to a constant.'); };
const halfFactors = (r) => { const n = 2 * int(r, 5, 900);
  return proof(PUT, `The logarithm of 1 · 2 · … · n is at least (n/2) · log(n/2) and at most n · log n. (Shown for n = ${comma(n)}, and in the same way for each even n.)`, [
    ['The logarithm of the product is the sum of the logarithms of its n factors.', []],
    [`Each of these ${comma(n)} logarithms is at most log ${comma(n)}.`, [0]],
    [`So the sum is at most ${comma(n)} · log ${comma(n)}.`, [1]],
    [`The ${comma(n / 2)} largest factors are all at least ${comma(n / 2)}. Leave out all others.`, [0]],
    [`So the sum is at least ${comma(n / 2)} · log ${comma(n / 2)}.`, [3]],
    ['Both bounds grow like n · log n. So the sum does so too.', [2, 4]],
  ], ['Upper bound: replace all factors by the largest one.', 'Lower bound: throw half of them away, and replace the rest by the smallest.']); };
const beatsPower = (r) => { const c = int(r, 2, 900), C2 = 2 * c;
  return proof(PUT, `The product 1 · 2 · … · n divided by the n-th power of ${c} grows beyond each bound.`, [
    [`From n − 1 to n this quotient is multiplied by n/${c}.`, []],
    [`As soon as n is at least ${C2}, this factor is at least 2.`, [0]],
    [`So from n = ${C2} on the quotient at least doubles in each step.`, [1]],
    [`At n = ${C2} it has some positive value q.`, []],
    [`After k more steps it is at least q times the k-th power of 2, and that grows beyond each bound.`, [2, 3]],
  ], ['Look at the quotient of two neighbouring terms.', `Up to n = ${c} the quotient falls. That start may be deep, but it is fixed.`]); };

// ---------- Two sums
const series = (r) => { const a = int(r, 1, 30), d = int(r, 2, 12), k = int(r, 10, 90), last = a + (k - 1) * d, S0 = (k * (a + last)) / 2, q = int(r, 2, 5), m = int(r, 4, 9), G = (q ** (m + 1) - 1) / (q - 1);
  return nums(`An outer loop runs ${k} times. The inner one runs ${a} ${a === 1 ? 'time' : 'times'} at first, and ${d} times more in each round. How often does it run in all? And if it runs once at first and then ${q} times as often in each round, how often in the first ${m + 1} rounds?`, [['Steps of ' + d, S0], [`Factor ${q}`, G]], [`The last round has ${a} + ${k - 1} · ${d} = ${comma(last)}.`, `First and last, second and second to last: each pair gives ${comma(a + last)}. So ${k} · ${comma(a + last)} / 2 = ${comma(S0)}.`, `With the factor ${q}: multiply the sum by ${q}, take the sum away, and only the ends are left: ($${q}^{${m + 1}}$ − 1) / ${q - 1} = ${comma(G)}.`, 'With steps the middle counts. With a factor the last round is about as large as all others together, or larger.']); };
const LOOPS = [[['for i = 1 to n', '  for j = i to n', '    work()'], (n) => (n * (n + 1)) / 2, 'n + (n − 1) + … + 1 = n(n + 1)/2'], [['i = 1', 'while i ≤ n', '  for j = 1 to i', '    work()', '  i = 2i'], (n) => { let t = 0; for (let i = 1; i <= n; i *= 2) t += i; return t; }, '1 + 2 + 4 + … up to the last power of 2 within n'], [['i = n', 'while i ≥ 1', '  for j = 1 to i', '    work()', '  i = ⌊i/2⌋'], (n) => { let t = 0; for (let i = n; i >= 1; i = Math.floor(i / 2)) t += i; return t; }, 'n + n/2 + n/4 + …, always rounded down. So less than 2n'], [['for i = 1 to n', '  j = 1', '  while j ≤ n', '    work()', '    j = 2j'], (n) => n * (Math.floor(lg(n)) + 1), 'n times the number of powers of 2 within n'], [['for i = 1 to n', '  for j = 1 to i', '    if j is even', '      work()'], (n) => sum(range(1, n).map((i) => Math.floor(i / 2))), '0 + 1 + 1 + 2 + 2 + …, about n²/4']];
const loops = (r) => { const [a, b] = sample(r, LOOPS, 2), n = int(r, 8, 90); if (a[0].length + b[0].length > 14) return null;
  return nums(`How often does each of these two programs call work() for n = ${n}?`, [['First', a[1](n)], ['Second', b[1](n)]], [`First: ${a[2]}. That makes ${comma(a[1](n))}.`, `Second: ${b[2]}. That makes ${comma(b[1](n))}.`, 'Write down how often the inner loop runs in each round, then ask: does it grow by steps or by a factor?'], code(['First', ...a[0].map((l) => `  ${l}`), 'Second', ...b[0].map((l) => `  ${l}`)])); };
const gauss = (r) => { const n = int(r, 5, 900);
  return proof(PUT, `The numbers from 1 to ${n} add up to ${n} · ${n + 1} / 2.`, [
    [`Let T be the sum. Write it once as 1 + 2 + … + ${n}, and below as ${n} + … + 2 + 1.`, []],
    [`In each column the two numbers add up to ${n + 1}: one row grows by 1 where the other falls by 1.`, [0]],
    [`There are ${n} columns, so both rows together give ${n} · ${n + 1}.`, [1]],
    ['Both rows are T, so together they are 2T.', [0]],
    [`So T = ${n} · ${n + 1} / 2.`, [2, 3]],
  ], ['Write the sum twice, the second time backwards.', 'So two nested loops, whose inner one grows by one step each round, cost Θ(n²).']); };
const shrink = (r) => { const q = int(r, 2, 30), n = int(r, 2, 999) * 10;
  return proof(PUT, `The top level of a recursion costs ${comma(n)}, and each further one 1/${q} of the one above. Then all levels together cost less than ${comma(n)} · ${q}/${q - 1}.`, [
    [`Let T be the cost of all levels up to some depth.`, []],
    [`T/${q} has the same terms, only one place further on: it lacks the top level, but has one more at the end.`, [0]],
    [`So T − T/${q} is ${comma(n)} minus a last term, which is positive.`, [1]],
    [`So T · ${q - 1}/${q} is less than ${comma(n)}.`, [2]],
    [`Multiply by ${q}/${q - 1}. The bound holds for each depth, so for all levels together.`, [3]],
  ], ['Multiply the sum by the factor of the levels, and compare with the sum itself.', 'So a recursion whose levels shrink by a factor costs about as much as its top level.']); };

export default [39, 'Matrices, logarithms, factorials',
  S('row-times-column', 'Multiply matrices, mind the order', 39.1, [1300, 120, product], [1400, 110, chain], [1600, 120, laws], [1800, 140, oneOf(turnProduct, bracket)]),
  S('flat-or-not', 'See when a matrix can be undone', 39.2, [1350, 110, mixing], [1500, 120, flat], [1650, 130, detFacts], [1750, 150, depend], [1850, 130, oneOf(undo, noWay)]),
  S('count-the-ends', 'Argue with degrees', 39.3, [1400, 110, degreeSum], [1500, 110, walkWords], [1650, 140, possible], [1750, 120, enoughEdges], [1850, 130, oneOf(oddEven, sameDegree, mustCycle)]),
  S('grid-or-list', 'Store a graph, count its walks', 39.4, [1450, 120, spaces], [1550, 120, costs], [1650, 140, twoSteps], [1750, 110, squarings], [1900, 150, oneOf(countWalks, reachable)]),
  S('exponents-backwards', 'Use logarithms', 39.5, [1400, 120, halvings], [1500, 120, stretch], [1600, 110, logLaws], [1750, 110, oneOf(productRule, baseRule)], [1900, 140, growers]),
  S('all-the-orders', 'Bound factorials', 39.6, [1450, 120, orderings], [1600, 110, sortFloor], [1700, 140, overtake], [1800, 120, factFacts], [1900, 130, oneOf(halfFactors, beatsPower)]),
  S('steps-or-factors', 'Add up steps and factors', 39.7, [1400, 120, series], [1600, 140, loops], [1750, 120, oneOf(gauss, shrink)]),
];
