// Chapter 29: polynomials by their values, turning points, butterflies, the way back, and what products of polynomials count.
import { PUT, S, comma, flawed, gcd, int, neg, num, nums, oneOf, pick, pickOf, proof, range, shuffle, sum, tc } from './b-lib.js';

const nz = (r, lo, hi) => { let x = 0; while (!x) x = int(r, lo, hi); return x; };
const poly = (a, x = 'x') => a.map((c, i) => [c, i]).filter(([c]) => c).map(([c, i], j) => `${c < 0 ? (j ? ' - ' : '-') : j ? ' + ' : ''}${Math.abs(c) === 1 && i ? '' : Math.abs(c)}${i ? x : ''}${i > 1 ? `^{${i}}` : ''}`).join('') || '0';
const at = (a, x) => a.reduceRight((s, c) => s * x + c, 0), conv = (a, b) => range(0, a.length + b.length - 2).map((k) => sum(a.map((x, i) => x * (b[k - i] ?? 0))));
const cx = (re, im) => (im === 0 ? neg(re) : re === 0 ? `${im === 1 ? '' : im === -1 ? '−' : neg(im)}i` : `${neg(re)} ${im < 0 ? '−' : '+'} ${Math.abs(im) === 1 ? '' : Math.abs(im)}i`);

// ---------- Two forms
const enough = (r) => { const p = int(r, 3, 900), q = int(r, 3, 900), k = p + q + 1; let m = 1; while (m < k) m *= 2;
  return nums(`A has degree ${p} and B has degree ${q}. We want their product from values of A and B at the same points. At how many points at least? And how many does an FFT take whose length is a power of 2?`, [['Points', k], ['Length', m]], [`The product has degree ${p} + ${q} = ${p + q}, so it has ${k} coefficients.`, `That many values are needed, and enough. Values at fewer points fit many polynomials.`, `The next power of 2 is ${m}. Fill up the lists of coefficients with zeros to this length.`]); };
const nextValue = (r) => { const d = int(r, 2, 3), a = [...range(1, d).map(() => int(r, -6, 6)), nz(r, -3, 3)], v = range(0, d).map((x) => at(a, x)), t = d + 1, y = at(a, t), c = d === 2 ? [1, -3, 3] : [-1, 4, -6, 4]; if (Math.max(...v.map(Math.abs)) > 60) return null;
  return num(`A polynomial of degree at most ${d} has the values ${v.map((x, i) => `$A(${i}) = ${x}$`).join(', ')}. What is $A(${t})$?`, y, [`${d + 1} values fix a polynomial of degree at most ${d}. So $A(${t})$ is settled, though we don’t know the coefficients yet.`, `Take differences of neighbours: ${v.slice(1).map((x, i) => neg(x - v[i])).join(', ')}. Then differences of these, and so on. After ${d} rounds the numbers stay the same.`, `Going back up gives $A(${t}) = ${y}$.`, `As a formula: ${c.map((k, i) => `${i ? (k < 0 ? '−' : '+') : k < 0 ? '−' : ''}${i ? ' ' : ''}${Math.abs(k) === 1 ? '' : `${Math.abs(k)} · `}${v[i] < 0 ? `(${neg(v[i])})` : v[i]}`).join(' ')}. The coefficients are $${poly(a)}$.`]); };
const onlyOne = (r) => { const n = int(r, 3, 900);
  return proof(PUT, `P and Q have degree below ${n}, and agree at ${n} different points. Then P = Q.`, [
    [`Let D = P − Q. Its degree is below ${n} too.`, []],
    [`D is 0 at each of the ${n} points.`, [0]],
    [`A polynomial that isn’t 0 throughout, of degree d, is 0 at no more than d points.`, []],
    [`With its ${n} zeros, D would have too many. So D is 0 throughout.`, [0, 1, 2]],
    ['That means P = Q.', [3]],
  ], ['Look at the difference of the two.', 'So the values at enough points describe a polynomial just as well as its coefficients.'], { data: { n } }); };
const productOk = (r) => { const p = int(r, 2, 400), q = int(r, 2, 400), m = p + q + 1 + int(r, 0, 60);
  return proof(PUT, `A has degree ${p}, B has degree ${q}, and both are known at the same ${m} points. C has degree below ${m}, and its value at each point is the product of the two values. Then C = AB.`, [
    [`AB has degree ${p + q}, which is below ${m}.`, []],
    ['At each of the points, the value of AB is the value of A times the value of B.', []],
    [`So C and AB agree at all ${m} points.`, [1]],
    [`Two polynomials of degree below ${m} that agree at ${m} points are the same. So C = AB.`, [0, 2]],
  ], ['Compare C with AB at the points.', `With fewer than ${p + q + 1} points the last line would fail. That is why the lists are filled up with zeros.`], { data: { p, q, m } }); };

// ---------- Turning points
const turns = (r) => { const n = 2 * int(r, 4, 32), a = int(r, 1, n - 1), b = int(r, 1, n - 1), k = (a * b) % n, w = (e) => `\\omega_{${n}}^{${e}}`; if (a + b === n || a === b) return null; const pr = (a + b) % n, op = (a + n / 2) % n;
  return nums(`Let $\\omega_{${n}}$ be the point at 1/${n} of a full turn on the unit circle. Write each of these as a power of $\\omega_{${n}}$ with an exponent from 0 to ${n - 1}: the product $${w(a)} \\cdot ${w(b)}$, the power $(${w(a)})^{${b}}$, and the point opposite to $${w(a)}$.`, [['Product', pr], ['Power', k], ['Opposite', op]], [`Multiplying adds the angles: ${a} + ${b} = ${a + b}${a + b >= n ? `, and a full turn of ${n} steps can be dropped: ${pr}` : ''}.`, `A power repeats the turn: ${a} · ${b} = ${a * b}, which leaves ${k} when divided by ${n}.`, `Opposite means half a turn more, ${n / 2} steps: ${a} + ${n / 2}${a + n / 2 >= n ? ` − ${n}` : ''} = ${op}.`, 'Opposite points have the same square, for doubling half a turn gives a full one. The FFT rests on this.']); };
const wheel = (r) => { const n = int(r, 3, 20) * int(r, 2, 6), full = r() < 0.2, k = full ? n * int(r, 1, 3) : int(r, 2, 2 * n), g = gcd(n, k); if (!full && k % n === 0) return null;
  return nums(`For $j = 0, 1, \\dots, ${n - 1}$ take the points $\\omega_{${n}}^{${k} j}$, where $\\omega_{${n}} = e^{2\\pi i / ${n}}$. How many different points are they? And what do all ${n} add up to?`, [['Different', n / g], ['Sum', k % n === 0 ? n : 0]], k % n === 0 ? [`${k} is a multiple of ${n}, so every point is a whole number of turns: the point 1, each time.`, `${n} ones add up to ${n}.`, 'This is the one case in which the arrows don’t cancel.'] : [`Each step turns by ${k % n} of ${n} parts. After ${n / g} steps we are back at 1, since ${n / g} · ${k % n} is a multiple of ${n}.`, `So there are ${n / g} different points, evenly spread, each taken ${g === 1 ? 'once' : `${g} times`}.`, 'Turn all the arrows by one step: the same arrows, so the same sum. Only 0 stays the same when it is turned.']); };
const halving = (r) => { const h = int(r, 2, 500), n = 2 * h;
  return proof(PUT, `Take the ${n} points z with $z^{${n}} = 1$. Their squares are just ${h} points, those with $w^{${h}} = 1$.`, [
    [`Square such a z. Then $(z^2)^{${h}} = z^{${n}} = 1$, so $z^2$ is one of the ${h} points.`, []],
    [`If z is one of the ${n} points then so is −z, since ${n} is even. And both have the same square.`, []],
    ['A number other than 0 is the square of no more than two numbers.', []],
    [`So the ${n} points give at least ${n} / 2 = ${h} different squares.`, [2]],
    [`At least ${h} squares, all among ${h} points: they are exactly those, each hit by a pair z and −z.`, [0, 1, 3]],
  ], ['Show that no square lands elsewhere. Then count.', 'So the problem has half as many points, and they are of the same kind again.'], { data: { h } }); };
const cancels = (r) => { const n = int(r, 3, 900), k = int(r, 1, 3 * n); if (k % n === 0) return null;
  return proof(PUT, `Let $\\omega = e^{2\\pi i / ${n}}$ and $q = \\omega^{${k}}$. Then $1 + q + q^2 + \\dots + q^{${n - 1}} = 0$.`, [
    [`Call the sum T. Then $qT = q + q^2 + \\dots + q^{${n}}$.`, []],
    [`$q^{${n}} = (\\omega^{${n}})^{${k}} = 1$.`, []],
    ['So qT has the same terms as T, only in another order: qT = T.', [0, 1]],
    [`${k} is not a multiple of ${n}, so q is not 1.`, []],
    ['From (q − 1)T = 0 it follows that T = 0.', [2, 3]],
  ], ['Multiply the sum by q and see what changes.', 'In the picture: turning the arrows gives the same arrows. Only the sum 0 survives a turn.'], { data: { n, k } }); };

// ---------- Butterflies
const backwards = (r) => { const e = [int(r, -9, 9), int(r, -9, 9)], t = [nz(r, -9, 9), int(r, -9, 9)], n = 2 ** int(r, 3, 12), k = int(r, 0, n / 2 - 1), y = [e[0] + t[0], e[1] + t[1]], z = [e[0] - t[0], e[1] - t[1]];
  return nums(`In an FFT of length ${comma(n)} two of the results are $y_{${k}} = ${cx(...y).replace(/−/g, '-')}$ and $y_{${k + n / 2}} = ${cx(...z).replace(/−/g, '-')}$. The last step made both from the value E of the even part and $T = \\omega^{${k}} \\cdot O$, with the value O of the odd part. What were E and T?`, [['E, real part', e[0]], ['E, imaginary part', e[1]], ['T, real part', t[0]], ['T, imaginary part', t[1]]], [`${k} and ${k + n / 2} are half the length apart, so they are a pair: $y_{${k}} = E + T$ and $y_{${k + n / 2}} = E - T$.`, `Half the sum is E: ${cx(...e)}.`, `Half the difference is T: ${cx(...t)}.`, 'One multiplication, for T, serves two results. That is where the saving comes from.']); };
const workCount = (r) => { const k = int(r, 4, 20), n = 2 ** k, j = int(r, 1, k - 1), b = (n / 2) * k, p = int(r, 0, Math.min(n - 1, 999)), q = Math.floor(p / 2 ** j) % 2 ? p - 2 ** j : p + 2 ** j;
  return nums(`An FFT of length ${comma(n)} works in passes. In each pass, ${comma(n / 2)} pairs are combined with one multiplication each. How many multiplications does it take in all? The first pass combines neighbours: places 0 and 1, 2 and 3, and so on. With which place is place ${p} combined in pass ${j + 1}?`, [['Multiplications', b], ['Place', q]], [`Every pass doubles the size of the finished transforms, from 1 to $${tc(n)} = 2^{${k}}$. So there are ${k} passes.`, `$${k} \\cdot ${tc(n / 2)} = ${tc(b)}$. From the definition it would be about $n^2 = ${tc(n * n)}$.`, `The distances are 1, 2, 4, and so on, so in pass ${j + 1} it is ${comma(2 ** j)}. Blocks of ${comma(2 ** (j + 1))} are made from two halves, and ${p} lies in the ${q > p ? 'first' : 'second'} half of its block. So it goes with ${comma(q)}.`]); };
const together = (r) => { const k = int(r, 4, 10), n = 2 ** k, v = int(r, 1, k - 1), d = 2 ** v * (2 * int(r, 0, 2 ** (k - v - 1) - 1) + 1), i = int(r, 0, n - 1 - d); if (d >= n) return null; const j = i + d;
  return nums(`A recursive FFT gets $a_0, \\dots, a_{${tc(n - 1)}}$ and splits them again and again into even and odd places. How many coefficients does the smallest call have in which both $a_{${tc(i)}}$ and $a_{${tc(j)}}$ occur? And how many splits lead to it?`, [['Coefficients', n / 2 ** v], ['Splits', v]], [`The first split looks at the last binary digit of the index, the next one at the digit before it, and so on.`, `So the two stay together as long as their indexes agree from the right. Their difference is ${comma(d)} = ${comma(2 ** v)} · ${comma(d / 2 ** v)}, so the last ${v === 1 ? 'digit agrees' : `${v} digits agree`} and the next one doesn’t.`, `After ${v} ${v === 1 ? 'split' : 'splits'} a call has ${comma(n)} / ${comma(2 ** v)} = ${n / 2 ** v} coefficients.`, 'For the same reason the bottom row holds the coefficients in the order of their indexes read backwards.']); };
const fftFlaw = (r) => { const k = int(r, 4, 16), n = 2 ** k, h = n / 2, j = int(r, 1, h - 1), [E, O] = pick(r, [['E', 'O'], ['G', 'U'], ['P', 'Q']]), T = tc(n), H = tc(h);
  return flawed(r, `A has $${T}$ coefficients, and $\\omega = e^{2\\pi i / ${T}}$. Halving again and again gives all values $y_k = A(\\omega^k)$ in Θ(n lg n) steps.`, [
    [`Let ${E} have the coefficients at even places and ${O} those at odd places. Then $A(x) = ${E}(x^2) + x\\,${O}(x^2)$.`, `Let ${E} have the coefficients at even places and ${O} those at odd places. Then $A(x) = ${E}(x) + x\\,${O}(x)$.`, `In ${E} and ${O} the powers count only half, so they have to be given x².`],
    [`The squares of the $${T}$ points are only $${H}$ different points, and these are evenly spread again.`, `The squares of the $${T}$ points are $${T}$ different points, and these are evenly spread again.`, 'Opposite points have the same square, so only half as many are left.'],
    [`So two calls of half the length, for ${E} and for ${O}, give all the values we need.`],
    [`For $k = ${j}$: $y_{${j}} = ${E} + \\omega^{${j}} ${O}$ and $y_{${j + h}} = ${E} - \\omega^{${j}} ${O}$, with the values at the same squared point.`, `For $k = ${j}$: $y_{${j}} = ${E} + \\omega^{${j}} ${O}$ and $y_{${j + h}} = ${E} + \\omega^{${j}} ${O}$, with the values at the same squared point.`, 'The opposite point is −x, so the odd part changes its sign.'],
    ['So $T(n) = 2\\,T(n/2) + \\Theta(n)$, which is $\\Theta(n \\lg n)$.', 'So $T(n) = T(n/2) + \\Theta(n)$, which is $\\Theta(n)$.', 'There are two smaller calls. So each level costs as much as the one above it.'],
  ], [`${E} and ${O} must first be made monic.`, 'The base case needs a multiplication by ω.'], { data: { n, j }, moral: 'The points were chosen for one property only: squaring them leaves half as many, of the same kind.' }); };

// ---------- And back
const wrap = (r) => { const m = 2 ** int(r, 4, 11), d = m + int(r, 1, m - 3), good = 2 * m - d - 1, over = d - m + 1, i = int(r, 0, over - 1); if (d >= 2 * m - 1) return null;
  return nums(`The product C of two polynomials has degree ${comma(d)}. Someone computes it with transforms of length only ${comma(m)}. How many of the ${comma(m)} results are right for certain? And which coefficient of C is wrongly added to result number ${i}? (Counting starts at 0.)`, [['Right', good], ['Added', i + m]], [`At all ${comma(m)} points $x^{${tc(m)}} = 1$. So $x^{${tc(m)} + i}$ can’t be told from $x^i$, and its coefficient is added at place i.`, `The coefficients from place ${comma(m)} up to ${comma(d)} wrap round. These are ${comma(over)}, and they spoil the places 0 to ${comma(over - 1)}.`, `So ${comma(m)} − ${comma(over)} = ${comma(good)} places stay right. At place ${i} the coefficient number ${i} + ${comma(m)} = ${comma(i + m)} is added.`, 'If the length is above the degree, nothing wraps round. That is the purpose of filling up with zeros.']); };
const twice = (r) => { const n = 8, a = range(1, n).map(() => int(r, -9, 9)), i = int(r, 1, 7), j = pick(r, [0, 4, ...range(1, 7).filter((x) => x !== i)]); if (new Set(a).size < 7 || i === 4) return null; const back = (k) => a[(n - k) % n];
  return nums(`$a = (${a.join(', ')})$ is transformed forwards, with ω. To get it back, someone transforms the result forwards once more, again with ω, and divides by 8. What stands at places ${i} and ${j} of the list? (Counting starts at 0.)`, [[`Place ${i}`, back(i)], [`Place ${j}`, back(j)]], ['Place i of the result is $\\frac{1}{8} \\sum_j a_j \\sum_k \\omega^{k(i + j)}$.', 'The inner sum is 8 if i + j is a multiple of 8, and otherwise 0.', `So place i holds $a_j$ with j = −i, counted modulo 8: place ${i} holds $a_{${(n - i) % n}}$, place ${j} holds $a_{${(n - j) % n}}$.`, 'The list comes back in reverse, except for place 0. With $\\omega^{-1}$ in place of ω on the way back it would be right.']); };
const inverseProof = (r) => { const n = 2 ** int(r, 2, 14), i = int(r, 2, Math.min(n - 1, 999)), N = tc(n);
  return proof(PUT, `Let $y_k = \\sum_j a_j \\omega^{kj}$ for $\\omega = e^{2\\pi i / ${N}}$, with j and k from 0 to ${comma(n - 1)}. Then $\\frac{1}{${N}} \\sum_k y_k \\omega^{-${i}k} = a_{${i}}$.`, [
    [`Put in the formula for $y_k$, and add up over k first: $\\frac{1}{${N}} \\sum_j a_j \\sum_k \\omega^{k(j - ${i})}$.`, []],
    [`For $j = ${i}$ every term of the inner sum is 1, so it is ${comma(n)}.`, [0]],
    [`For any other j, $\\omega^{j - ${i}}$ is not 1, and the powers go evenly round the circle. The inner sum is 0.`, [0]],
    [`So only the term with $a_{${i}}$ is left, and it is $\\frac{1}{${N}} \\cdot a_{${i}} \\cdot ${N} = a_{${i}}$.`, [1, 2]],
  ], ['Change the order of the two sums.', 'So the way back is the same calculation with the turns reversed, and a division by the length.'], { data: { n, i } }); };
const dotProof = (r) => { const n = 2 ** int(r, 2, 14), N = tc(n), a = int(r, 2, Math.min(n - 1, 900)), b = int(r, 2, Math.min(n - 1, 900)); if (a === b) return null;
  return proof(PUT, `On ${comma(n)} evenly spread points $\\omega^k$, take the values of $x^{${a}}$ and of $x^{-${b}}$. Multiplied point by point and added up, they give 0.`, [
    [`At the point $\\omega^k$ the product of the two values is $\\omega^{k \\cdot (${a} - ${b})}$.`, []],
    [`${a} − ${b} is not a multiple of ${comma(n)}, so $q = \\omega^{${a} - ${b}}$ is not 1.`, []],
    [`The sum is $1 + q + q^2 + \\dots$, with ${comma(n)} terms.`, [0]],
    [`Multiplied by q it doesn’t change, since $q^{${N}} = 1$.`, [2]],
    ['As q is not 1, only the sum 0 can stay the same.', [1, 3]],
  ], ['Turn the product of the two values into one power.', 'So each power of x leaves no trace when we ask for another. That is how the way back picks out one coefficient.'], { data: { n, a, b } }); };

// ---------- What products count
const carry = (r) => { const k = int(r, 3, 4), a = [...range(1, k - 1).map(() => int(r, 1, 9)), int(r, 1, 9)], b = [...range(1, k - 1).map(() => int(r, 0, 9)), int(r, 1, 9)], c = conv(a, b), v = sum(c.map((x, i) => x * 10 ** i)); if (c.every((x) => x < 10)) return null;
  return num(`Two numbers are multiplied as polynomials in 10: their digits are the coefficients, the last digit first. The product polynomial comes out as (${c.join(', ')}), again with the lowest place first. What number is that?`, v, [`Some of these are above 9, so they are not digits yet. The value is the polynomial at 10.`, `${c.map((x, i) => `${x}${i ? ` · ${comma(10 ** i)}` : ''}`).join(' + ')} = ${comma(v)}.`, `Or carry from place to place: write the last digit, and add the rest to the next place.`, 'The product of n digits takes an FFT, the carrying one sweep. So long multiplication costs about n lg n steps.']); };
const MODELS = [['s + t = k', '\\sum x^s', '\\sum x^t', 'x^k'], ['s - t = k', '\\sum x^s', '\\sum x^{N-t}', 'x^{N+k}'], ['t - s = k', '\\sum x^{N-s}', '\\sum x^t', 'x^{N+k}'], ['s + 2t = k', '\\sum x^s', '\\sum x^{2t}', 'x^k'], ['2s + t = k', '\\sum x^{2s}', '\\sum x^t', 'x^k'], ['s + t = N + k', '\\sum x^s', '\\sum x^t', 'x^{N+k}']];
const STORIES = [['houses at places s on a road, and shops at places t', 'house and shop'], ['notes sung at times s, and drum beats at times t', 'note and beat'], ['prices s of starters, and prices t of main courses', 'starter and main course'], ['bolts of length s, and nuts of depth t', 'bolt and nut'], ['trains arriving at minutes s, and buses leaving at minutes t', 'train and bus']];
const model = (r) => { const N = int(r, 5, 99) * 10, i = int(r, 0, 5), [what, pairOf] = pick(r, STORIES), name = (m) => `$${m[1]}$ and $${m[2]}$, at $${m[3]}$`.replace(/N/g, N), near = shuffle(r, MODELS.filter((_, j) => j !== i)).slice(0, 2), odd = ['x^k', 'x^{N+k}'].includes(MODELS[i][3]) ? [MODELS[i][0], MODELS[i][1], MODELS[i][2], MODELS[i][3] === 'x^k' ? 'x^{N+k}' : 'x^k'] : null, wrongs = [...near, odd].map(name).filter((x) => x !== name(MODELS[i])); if (new Set(wrongs).size < 3) return null;
  return pickOf(r, `There are ${what}, all whole numbers from 0 to ${N} and no two alike in one list. For every k we want the number of pairs (${pairOf}) with $${MODELS[i][0].replace(/N/g, N)}$. Which two polynomials should be multiplied, and where is the number read off?`, name(MODELS[i]), wrongs, ['When powers of x are multiplied, the exponents add. So each pair adds 1 to the coefficient at the sum of its two exponents.', `The exponents have to be chosen so that they add up to something that tells us k. That gives ${name(MODELS[i])}.`, /-/.test(MODELS[i][0]) ? `Exponents may not be negative. So use ${N} minus the number, and read ${N} places further on.` : 'No shift is needed beyond what the equation says.', 'With an FFT all k together take about n lg n steps, in place of looking at all pairs.']); };

const manyFactors = (r) => { const k = int(r, 5, 30), n = 2 ** k, N = tc(n), z = pick(r, ['a', 'b', 'c', 'u', 'r', 'p']), v = pick(r, ['x', 't', 'y', 'z']);
  return flawed(r, `The product of the $n = 2^{${k}} = ${N}$ factors $${v} - ${z}_1$ to $${v} - ${z}_n$ can be multiplied out in $\\Theta(n \\lg^2 n)$ steps.`, [
    [`Multiply the factors in pairs, then the results in pairs, and so on. After ${k} rounds one polynomial of degree n is left.`],
    ['In the round where the factors have degree m there are n/(2m) products. With an FFT each takes $\\Theta(m \\lg m)$ steps (for m = 1 a fixed number).', 'In the round where the factors have degree m there are n/(2m) products. With an FFT each takes $\\Theta(m)$ steps.', 'Only multiplying point by point takes m steps. The way to the points and back takes m lg m.'],
    ['So this round takes $\\Theta(n \\lg m)$ steps: fewer products, but larger ones.'],
    [`The logarithm of m runs through 0, 1, …, ${k - 1}. Added up, that is about half of ${k}². So all rounds take $\\Theta(n \\lg^2 n)$ steps.`, `Each round has half as many products as the one before, so it costs half as much. So all rounds take $\\Theta(n \\lg n)$ steps.`, 'Half as many products, but each is a little more than twice as expensive. The rounds don’t get cheaper, they get dearer.'],
    ['Taking in one factor after the other in the ordinary way would need $\\Theta(n^2)$ steps, as the product so far gets longer and longer.', 'Taking in one factor after the other in the ordinary way would be just as good, since each step only multiplies by a short factor.', 'The factor is short, but the product so far is long. A step costs as much as its length, up to n.'],
  ], ['An FFT can only be used once in a calculation.', `The numbers $${z}_1$ to $${z}_n$ would have to be different.`], { data: { k }, moral: 'With numbers of equal length in place of the factors, the same tree gives a quick way to multiply many of them.' }); };

export default [29, 'Polynomials and the FFT',
  S('two-forms', 'Coefficients or values', '29.1', [1200, 50, enough], [1500, 90, nextValue], [1550, 100, oneOf(onlyOne, productOk)]),
  S('turning-points', 'Points that turn', '29.2', [1300, 80, turns]),
  S('arrows-cancel', 'Halving and cancelling', '29.3', [1500, 80, wheel], [1700, 110, oneOf(halving, cancels)]),
  S('butterflies', 'One product, two results', '29.4', [1400, 90, backwards], [1750, 110, fftFlaw]),
  S('fft-passes', 'Passes and splits', '29.5', [1450, 80, workCount], [1600, 90, together]),
  S('there-and-back', 'The way back', '29.6', [1650, 110, twice], [1750, 110, oneOf(inverseProof, dotProof)]),
  S('convolution-models', 'What a product counts', '29.7', [1350, 80, carry], [1650, 100, wrap], [1800, 110, model], [2100, 160, manyFactors]),
];
