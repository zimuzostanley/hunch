// Chapter 29, deeper: a sum as the limit of its running totals, and how fast is fast enough.
import { clean, fr, gcd, int, nonzero, nums, pick, plus, ratio, red, round, term } from './lib.js';
import { flawQ, pickQ } from './dk.js';

const N = (x) => round(x, 6), K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), OO = '\\infty', S = (a, lo = 1, i = 'n') => `\\sum_{${i}=${lo}}^{${OO}} ${a}`, X = (p, x = 'n') => (p === 0.5 ? `\\sqrt{${x}}` : p === 1 ? x : `${x}^{${p}}`);

export default {
  29: [
    { id: 'sums-as-limits', name: 'A sum is a limit of totals', lesson: 29, rungs: [
      [1200, 60, (r) => {
        const a = nonzero(r, -9, 9), b = int(r, -9, 9), c = int(r, 1, 4), k = int(r, 2, 6), f = (n) => (a * n + b) / (n + c); if (a * c === b) return null; const [p, q] = red((a * k + b) * (k - 1 + c) - (a * (k - 1) + b) * (k + c), (k + c) * (k - 1 + c)); void f; if (!clean(p, q)) return null;
        return nums(`The first $n$ terms of a series add up to $S_n = \\frac{${plus(term(a, 'n'), term(b))}}{n + ${c}}$ for every $n \\ge 1$. Find the term $a_{${k}}$ and the sum of the whole series.`, [[`$a_{${k}}$`, N(p / q), 0.0005], ['Sum', a]], [
          `One more term is what separates two running totals: $a_{${k}} = S_{${k}} - S_{${k - 1}}$.`, `$${fr(a * k + b, k + c)} - ${`\\left(${fr(a * (k - 1) + b, k - 1 + c)}\\right)`} = ${fr(p, q)}$.`, `The sum of the series is defined as the limit of $S_n$, which is ${a}.`, 'The terms tend to 0, as they must when the totals settle. The totals do not tend to 0.']);
      }],
      [1400, 70, (r) => {
        const t = int(r, 0, 2), keep = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9]), D = 10 * int(r, 1, 60), top = D / (1 - keep), pc = N(100 - 100 * keep);
        if (t === 0) { if (Math.abs(top * 100 - Math.round(top * 100)) > 1e-6) return null; return { kind: 'num', ask: `Every day a patient takes ${D} mg of a drug, and in the course of a day the body removes ${pc}% of what is there. Towards what level does the amount just before a dose settle, in mg?`, answer: N(top - D), steps: [`Just after a dose the body holds today's dose, ${keep} of yesterday's, $${keep}^2$ of the one before, and so on.`, `The totals tend to $\\frac{${D}}{1 - ${keep}} = ${N(top)}$.`, `Just before the next dose, one dose less is there: $${N(top)} - ${D} = ${N(top - D)}$.`, 'Check: at a steady level, one day must remove exactly one dose.'] }; }
        if (t === 1) { if (Math.abs(top - Math.round(top)) > 1e-9) return null; return { kind: 'num', ask: `The body removes ${pc}% of a drug each day. A daily dose should settle so that the level just after a dose is ${N(top)} mg. How large must the dose be, in mg?`, answer: D, steps: [`With a dose $D$ the level just after a dose tends to $D + ${keep}D + ${keep}^2D + \\dots = \\frac{D}{1 - ${keep}}$.`, `Set $\\frac{D}{${N(1 - keep)}} = ${N(top)}$, so $D = ${D}$.`, `Another way to see it: at the steady level a day removes ${pc}% of ${N(top)}, and the dose must put exactly that back.`] }; }
        const a = int(r, 0, 9), b = int(r, 1, 98), two = String(b).padStart(2, '0'); if (b % 11 === 0) return null; const n = a * 99 + b; return ratio(`Write $0.${a}\\overline{${two}} = 0.${a}${two}${two}${two}\\dots$ as a fraction.`, n, 990, [`After the ${a} comes a geometric series: first term $\\frac{${b}}{1000}$, ratio $\\frac{1}{100}$.`, `It adds up to $\\frac{${b}/1000}{1 - 1/100} = \\frac{${b}}{990}$.`, `Together with $\\frac{${a}}{10} = \\frac{${99 * a}}{990}$ that is $\\frac{${n}}{990}${gcd(n, 990) > 1 ? ` = ${fr(n, 990)}` : ''}$.`, 'Every repeating decimal is a geometric series, so every one is a fraction.']);
      }],
      [1600, 85, (r) => {
        const L = int(r, 1, 6), s = int(r, 1, 5), c = nonzero(r, -6, 6), m = int(r, 1, 3), b = (k) => [L * (k + s) + c, k + s]; let [p, q] = [0, 1]; for (let k = 1; k <= m; k++) [p, q] = red(p * (k + s) + c * q, q * (k + s)); if (q > 500) return null; const sh = (j) => `\\frac{${plus(term(L, 'k'), term(L * (s + j) + c))}}{k + ${s + j}}`; void b;
        return ratio(`Find $${S(`\\left(${sh(0)} - ${sh(m)}\\right)`, 1, 'k')}$.`, p, q, [`With $b_k = ${sh(0)}$ each term is $b_k - b_{k+${m}}$. ${m === 1 ? 'Each later piece cancels the one before it.' : `Each piece cancels with the one ${m} places on.`}`, `${m === 1 ? 'One piece is' : `${m} pieces are`} left at the front, and ${m === 1 ? 'one' : m} at the back: $S_n = b_1 ${m > 2 ? '+ b_2 + b_3' : m > 1 ? '+ b_2' : ''} - b_{n+1} ${m > 1 ? '- \\dots' : ''}$`.trim() + '.', `The pieces at the back do not vanish. Each tends to ${L}.`, `So the sum is ${m === 1 ? `$b_1 - ${L}$` : `$b_1 + \\dots + b_{${m}} - ${m} \\times ${L}$`}, which is $${fr(p, q)}$.`]);
      }],
      [1750, 75, (r) => {
        const c = nonzero(r, -30, 30), d = nonzero(r, -9, 9), z = pick(r, [2, 4]), p = pick(r, [0.5, 0.9, 1, 1.1, 2, 3]), t = int(r, 0, 9), pos = [0, 1, 1, 0, 1, 1, 1, 0, 1, 0][t] || r() < 0.4 && t !== 1, D = `\\frac{${d}}{${X(p)}}`.replace('{-', '{-');
        const [f, w, why] = [
          [`\\left(${K(c)}a_n ${d < 0 ? '-' : '+'} \\frac{${Math.abs(d)}}{${X(p)}}\\right)`, p > 1 ? 0 : 1, p > 1 ? `$\\sum \\frac{1}{${X(p)}}$ converges too, and two convergent series can be added.` : 'If it converged, subtracting the convergent part would leave a convergent series. But that part diverges.'],
          [`${K(c)}a_n^${z}`, 0, `Far out $a_n < 1$, so $0 < a_n^${z} < a_n$. Comparison settles it.`],
          [`${K(Math.abs(c))}\\sqrt{${K(Math.abs(d))}a_n}`, 2, 'For $a_n = \\frac{1}{n^4}$ it converges. For $a_n = \\frac{1}{n^2}$ it diverges.'],
          [`(${K(c)}a_n ${d < 0 ? '-' : '+'} ${Math.abs(d)})`, 1, `The terms tend to ${d}, not to 0.`],
          [`${`\\frac{${c}a_n}{${X(p)}}`}`, 0, 'Dividing by something that is at least 1 only makes positive terms smaller, and a constant factor in front does not affect convergence.'],
          [`\\frac{${c}}{a_n}`, 1, '$a_n \\to 0$, so these terms grow without limit.'],
          [`${K(c)}\\sin(${K(Math.abs(d))}a_n)`, 0, `$a_n \\to 0$, and near 0 the sine of $${K(Math.abs(d))}a_n$ is at most $${K(Math.abs(d))}a_n$ in size. Comparison settles it.`],
          [`${K(c)}\\cos(${K(Math.abs(d))}a_n)`, 1, `$a_n \\to 0$, so the terms tend to ${c}, not to 0.`],
          [`${K(c)}(-1)^n a_n`, 0, 'The sizes are the same as before, and they add up. So this converges absolutely.'],
          [`${K(c)}a_n^${z}`, 2, `For $a_n = \\frac{1}{n^2}$ it converges. For $a_n = \\frac{(-1)^n}{${z === 2 ? '\\sqrt n' : 'n^{1/4}'}}$ the powers $a_n^${z}$ are $\\frac1n$, and it diverges.`]][t];
        const po = t === 9 ? false : Boolean(pos), O = ['It must converge', 'It must diverge', 'It can do either, depending on $a_n$', 'It must converge, and to the same sum']; void D;
        return pickQ(r, `$\\sum a_n$ converges${po ? ' and every $a_n$ is positive' : '. Nothing is known about the signs of $a_n$'}. What about $\\sum ${f}$?`, O[w], O.filter((_, i) => i !== w), ['Convergence says that the totals settle, and it forces $a_n \\to 0$.', why, ...(w === 2 ? ['Two examples that go different ways prove that nothing can be said.'] : [])]);
      }],
    ] },
    { id: 'fast-enough', name: 'Do the terms shrink fast enough?', lesson: 29.1, rungs: [
      [1300, 50, (r) => {
        const p = pick(r, [0.5, 0.9, 1, 1.5, 2, 3]), c = int(r, 1, 30), k = int(r, 1, 9), t = int(r, 0, 5), O = ['It converges, and so does the sum of the sizes', 'It converges, but the sum of the sizes does not', 'It diverges, although its terms tend to 0', 'It diverges, because its terms do not tend to 0'];
        const P = p > 1, [f, w, why] = [
          [`\\frac{${c}(-1)^n}{${X(p)}}`, P ? 0 : 1, P ? `The sizes have power ${p}, above 1, so they add up on their own.` : `The sizes have power ${p}, not above 1. But they fall steadily to 0 with alternating signs, and that is enough to settle.`],
          [`\\frac{${c}}{${X(p)}+${k}}`, P ? 0 : 2, `Far out this behaves like $\\frac{${c}}{${X(p)}}$. The power ${p} is ${P ? '' : 'not '}above 1.`],
          [`\\frac{${c}\\sin n}{n^2+${k}}`, 0, `The sizes are at most $\\frac{${c}}{n^2}$.`],
          [`\\frac{(-1)^n ${K(c)}n}{n+${k}}`, 3, `The sizes tend to ${c}. The totals keep jumping by about ${c}, so they never settle.`],
          [`(-1)^n\\frac{n+${c}}{n^2+${k}}`, 1, 'The sizes behave like $\\frac1n$, whose sum has no limit. But in the end they fall steadily to 0 with alternating signs.'],
          [`\\cos\\left(\\frac{${c}}{n+${k}}\\right)`, 3, 'The angle tends to 0, so the terms tend to 1.']][t];
        return pickQ(r, `What does $${S(f)}$ do?`, O[w], O.filter((_, i) => i !== w), ['First look at whether the terms tend to 0. If they do, look at how fast.', why]);
      }],
      [1450, 60, (r) => {
        const a = int(r, 1, 9), b = int(r, 0, 14), p = int(r, 1, 3), e = pick(r, p === 1 ? [20, 30, 50, 80, 100, 200, 300] : p === 2 ? [100, 200, 300, 400, 1000, 2000] : [500, 1000, 2000, 5000, 10000]), d = (n) => (a * n + b) ** p; let n = 1; while (d(n) < e) n++; if (n < 3) return null; const B = plus(term(a, 'n'), term(b));
        return { kind: 'num', ask: `$${S(`\\frac{(-1)^{n-1}}{${p === 1 ? B : b || a > 1 ? `(${B})^${p}` : `n^${p}`}}`)}$ is worked out by adding up the first $N$ terms. What is the smallest $N$ for which the error bound for alternating series promises an error of at most $\\frac{1}{${e}}$?`, answer: n - 1, steps: [
          'The sizes fall steadily to 0 and the signs alternate. So the true sum always lies between one total and the next.', 'The error after $N$ terms is therefore at most the first term left out, number $N + 1$.', `Term number ${n} is $\\frac{1}{${d(n)}}$, the first that is small enough.`, `So $N + 1 = ${n}$ and $N = ${n - 1}$.`] };
      }],
    [1550, 75, (r) => {
        const a = int(r, 0, 5), b = int(r, 1, 6), root = r() < 0.5, c = int(r, 1, 9), k = int(r, 1, 9), top = root ? `\\sqrt{${a > 1 ? `n^${a}` : a ? 'n' : ''}${a ? '+' : ''}${c}}` : `${a ? `(n^${a}+${c})` : c}`.replace('n^1', 'n'), al = root ? a / 2 : a, [p, q] = red(root ? a + 2 : a + 1, root ? 2 * b : b);
        return ratio(`$${S(`\\frac{${top}}{(${b === 1 ? 'n' : `n^${b}`}+${k})^{p}}`)}$ converges exactly when $p > c$. Find $c$.`, p, q, [`Far out the top behaves like ${al ? `$n^{${al}}$`.replace('{1}', '{1}') : 'a constant'} and the bottom like $n^{${b === 1 ? '' : b}p}$.`, `So the term behaves like $\\frac{1}{n^{${b === 1 ? '' : b}p${al ? ` - ${al}` : ''}}}$, up to a constant factor.`, `That power must be above 1: $${b === 1 ? '' : b}p > ${al + 1}$, so $p > ${fr(p, q)}$.`, 'At the edge itself the terms behave like $\\frac1n$, and the series diverges.']);
      }],
      [1700, 85, (r) => {
        const k = int(r, 2, 6), j = int(r, 1, k - 1), s = int(r, 0, 9), P = (x) => (x === 1 ? 'n!' : `(${x}n)!`), all = r() < 0.4 && k < 6, [p, q] = all ? [k ** k, 1] : red(k ** k, j ** j * (k - j) ** (k - j)), bot = all ? `(n!)^${k}` : j === k - j ? `${P(j)}^2`.replace('n!^2', '(n!)^2') : `${P(j)}\\,${P(k - j)}`, w = int(r, 1, 9);
        return ratio(`$${S(`\\frac{${s ? `n^{${s}}\\,` : ''}${P(k)}}{${w > 1 ? `${w}\\,` : ''}${bot}\\,x^n}`)}$ is considered for $x > 0$. It converges for $x > c$ and diverges for $x < c$. Find $c$.`, p, q, [
          `Compare neighbours. Powers of $n$${s ? ' such as the factor in front' : ''} give a ratio that tends to 1, and constants cancel.`, `Going from $n$ to $n+1$ multiplies $${P(k)}$ by ${k} new factors, each close to $${k}n$.`, all ? `It multiplies $(n!)^${k}$ by $(n+1)^${k}$. So the ratio tends to $\\frac{${k}^${k}}{x}$.` : `It multiplies the bottom by ${j} factor${j > 1 ? 's' : ''} close to $${K(j)}n$ and ${k - j} close to $${K(k - j)}n$. So the ratio tends to $\\frac{${k}^${k}}{${[j, k - j].filter((z) => z > 1).map((z) => `${z}^${z}`).join(' \\cdot ') || ''}${j === 1 && k - j === 1 ? '' : '\\,'}x}$.`, `It is below 1 exactly when $x > ${fr(p, q)}$.`]);
      }],
      [1800, 100, (r) => {
        const a = int(r, 1, 9), b = int(r, 1, 9), k = pick(r, [2, 2, 2.5, 3, 4]), c = int(r, 1, 9), e = k - 1, conv = e > 1, top = plus(term(a, 'n'), term(b)), f = `\\frac{${top}}{n^{${k}}+${c}}`, E = X(e), V = (y) => (y ? 'converges' : 'diverges');
        const l0 = 'All terms are positive, and they tend to 0.', l1 = `Dividing the term by $\\frac{1}{${E}}$ gives something that tends to ${a}.`, l2 = (y = conv) => `$\\sum \\frac{1}{${E}}$ ${V(y)}, because its power is ${e}.`, l3 = (y = conv) => `The limit ${a} is positive and finite, so the given series ${V(y)} as well.`;
        return flawQ(r, { claim: `Whether $${S(f)}$ converges.`, lines: [l0, l1, l2(), l3()], sound: 0.22, decoys: ['Limit comparison needs one series to lie below the other', 'The limit of the quotient must be 1', 'The first few terms are too large to be ignored', 'The terms are not decreasing from the start', 'A quotient of terms may be used only when both series are known to converge', 'The terms have to be written as powers of one number before any test is used'], faults: [
          { at: 2, line: 'So the totals must settle, and the series converges.', all: [l0, 'Far enough out they are smaller than any number you care to name.', 'So the totals must settle, and the series converges.'], why: 'Terms can tend to 0 and still add up without limit', fix: `The harmonic series does just that. What counts is how fast: here the terms behave like $\\frac{${a}}{${E}}$.` },
          { at: 2, line: 'All these ratios are below 1, so by the ratio test the series converges.', all: [l0, 'From some point on, each term divided by the one before it is a little below 1.', 'All these ratios are below 1, so by the ratio test the series converges.'], why: 'The ratios tend to 1, and then the ratio test decides nothing', fix: 'The ratios must stay below some fixed number that is itself below 1.' },
          { at: 1, line: `Dividing the term by $\\frac{1}{n^{${k}}}$ gives something that tends to ${a}.`, then: [`$\\sum \\frac{1}{n^{${k}}}$ converges, because its power is ${k}.`, `The limit ${a} is positive and finite, so the given series converges as well.`], why: `The $n$ on top has been forgotten: that quotient has no finite limit`, fix: `$\\frac{${top}}{n^{${k}}}$ behaves like $\\frac{${a}}{${E}}$.` }] });
      }],
      [1900, 110, (r) => {
        const [p, q] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [4, 5], [1, 6], [5, 6], [3, 7]]), d = int(r, 1, 9), m = int(r, 1, 3), e = int(r, 1, 9);
        return ratio(`As $n \\to \\infty$, $\\sum_{k=${p === 1 ? '' : p}n+1}^{${q}n} \\frac{${d * m}}{${plus(term(d, 'k'), term(e))}}$ tends to $\\ln R$. Find $R$.`, q ** m, p ** m, [
          `Every term tends to 0, but there are more and more of them: ${q - p === 1 ? '$n$' : `$${q - p}n$`} terms.`, `Read each term as a strip of width 1 under $y = \\frac{${d * m}}{${plus(term(d, 'x'), term(e))}}$. The curve falls, so the error is less than the first strip, which tends to 0.`, `The area from $${K(p)}n$ to $${q}n$ is $${K(m)}\\ln\\frac{${plus(term(d * q, 'n'), term(e))}}{${plus(term(d * p, 'n'), term(e))}}$.`, `That tends to $${K(m)}\\ln\\frac{${q}}{${p}}${m === 1 && gcd(p, q) === 1 ? '' : ` = \\ln ${fr(q ** m, p ** m)}`}$.`, 'This is why the harmonic series has no limit: each such block, however far out, still adds about the same.']);
      }],
      [2050, 140, (r) => {
        const p = int(r, 1, 12), q = int(r, 1, 12), c = int(r, 2, 40), [n, d] = red(4 * p, q); if (p === q) return null;
        return ratio(`$1 - \\frac12 + \\frac13 - \\frac14 + \\dots = \\ln 2$. The same terms are taken in a new order: ${p} positive, ${q} negative, ${p} positive, ${q} negative, and so on. Everything is multiplied by ${2 * c}. The new sum is $${c}\\ln K$. Find $K$.`, n, d, [
          `After $m$ rounds the total is $\\left(1 + \\frac13 + \\dots\\right)$ with $${K(p)}m$ odd bottoms, minus $\\frac12\\left(1 + \\frac12 + \\dots + \\frac{1}{${K(q)}m}\\right)$.`, 'For large $M$, $1 + \\frac12 + \\dots + \\frac1M$ is close to $\\ln M + \\gamma$. The first $M$ odd ones give the first $2M$ terms less the even ones: about $\\ln 2M + \\gamma - \\frac12(\\ln M + \\gamma)$.', `So the total tends to $\\ln 2 + \\frac12\\ln ${K(p)}m - \\frac12\\ln ${K(q)}m = \\ln 2 + \\frac12\\ln\\frac{${p}}{${q}}$. The $m$ and the $\\gamma$ have cancelled.`, `That is $\\frac12\\ln\\left(4 \\times \\frac{${p}}{${q}}\\right)$. Times ${2 * c}: $K = ${fr(n, d)}$.`, 'Both halves alone are infinite. The order decides how they balance, so the order decides the sum.']);
      }],
    ] },
  ],
};
