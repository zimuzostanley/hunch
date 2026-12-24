// Chapter 6, deeper: what the quantifiers demand, how errors are budgeted, and proofs of the limit laws.
import { cases, int, nonzero, pick, plus, round, sample, shuffle, term, lim, fr, ratio } from './lib.js';
import { flawQ, orderQ, paren, pickQ, xm } from './dk.js';

const E = '\\varepsilon', near0 = (a) => `0 < |${xm(a)}| < \\delta`, gap = (f, L) => `|${f} ${L < 0 ? '+' : '-'} ${Math.abs(L)}|`;
const eps = (d) => (d === 1 ? E : `\\frac{${E}}{${d}}`);
/** Which kinds of function satisfy each statement about f, a and L. Kinds: 0 a line through (a, L); 1 L except at a; 2 a jump; 3 a pole; 4 constant L; 5 a line with a displaced point. */
const SAYS = [
  [(b) => `For every $${E} > 0$ there is a $\\delta > 0$ such that $${b(1)}$`, [0, 1, 4, 5], 'This is the definition of the limit: $\\delta$ may depend on $\\varepsilon$, and $x = a$ is exempt.'],
  [(b) => `There is a $\\delta > 0$ such that for every $${E} > 0$, $${b(1)}$`, [1, 4], 'One $\\delta$ must serve every $\\varepsilon$, so on that punctured interval $|f(x) - L|$ is below every positive number: $f(x) = L$ exactly there.'],
  [(b) => `For every $${E} > 0$ there is a $\\delta > 0$ such that $${b(0)}$`, [0, 4], 'Without the $0 <$, the point $x = a$ is tested too, so $f(a)$ itself must be within every $\\varepsilon$ of $L$: $f(a) = L$ as well as the limit.'],
  [(b) => `For every $\\delta > 0$ there is an $${E} > 0$ such that $${b(1)}$`, [0, 1, 2, 4, 5], 'Now $\\varepsilon$ is chosen last and may be huge. This says only that $f$ is bounded on each punctured interval round $a$.'],
  [(b) => `There is an $${E} > 0$ such that for every $\\delta > 0$, $${b(1)}$`, [1, 2, 4], 'One $\\varepsilon$, however large, must cover every $\\delta$, however large: $f$ stays within a fixed distance of $L$ on the whole line.'],
];

export default {
  6: [
    { id: 'quantifier-game', name: 'What the definition demands', lesson: 6, rungs: [
      [1200, 45, (r) => {
        const a = int(r, -6, 6), L = int(r, -9, 9), p = pick(r, [0.5, 0.2, 0.1, 0.05, 0.4]), q = pick(r, [0.01, 0.02, 0.03, 0.04]), V = L + nonzero(r, 20, 90), kind = int(r, 0, 2);
        const [extra, ask, right, wrongs, why] = [
          ['', 'What does this establish?', `$\\delta = ${q}$ answers $${E} = ${p}$ and every larger $${E}$`, [`$\\delta = ${q}$ answers $${E} = ${p}$ and every smaller $${E}$`, `$${lim(a)} f(x) = ${L}$`, `$f(${a})$ is within $${p}$ of $${L}$`], `Being within $${p}$ is stronger than being within anything larger, so larger tolerances are answered too. One round won is not the limit: a smaller $${E}$ may need a smaller $\\delta$, or have no answer.`],
          [` You also learn that $f(${a}) = ${V}$.`, 'What follows?', `$\\delta = ${q}$ still answers $${E} = ${p}$`, [`$\\delta = ${q}$ no longer answers $${E} = ${p}$`, `$${lim(a)} f(x) = ${V}$`, `$${lim(a)} f(x)$ does not exist`], `The left half of $0 < |x - a| < \\delta$ exempts $x = ${a}$, so the value there is never tested.`],
          ['', `Which other $\\delta$ are certain to answer $${E} = ${p}$?`, `Every positive $\\delta$ below $${q}$`, [`Every $\\delta$ above $${q}$`, `None: nothing is certain except $${q}$`, `Only $\\delta = ${round(q / 2, 3)}$`], 'A smaller $\\delta$ tests fewer inputs, all of them already covered by the promise. A larger one admits inputs nobody has checked.'],
        ][kind];
        return pickQ(r, `You know that $${gap('f(x)', L)} < ${p}$ whenever $0 < |${xm(a)}| < ${q}$.${extra} ${ask}`, right, wrongs, [why, 'The output tolerance is the challenge; the input distance is the reply.']);
      }],
      [1550, 90, (r) => {
        const kind = int(r, 0, 3), A = int(r, 1, 6) / (kind === 3 ? 0.5 : 1), B = int(r, -8, 8), a = int(r, -5, 5), s = pick(r, [1, -1]), u = xm(a), low = kind === 3 ? Math.min(B, B + s * A) : B - A, high = kind === 3 ? Math.max(B, B + s * A) : B + A, C = low + int(r, 0, 2 * (high - low)) / 2; if (C > high) return null;
        const f = [cases([`${low}`, `x < ${a}`], [`${high}`, `x \\ge ${a}`]), plus(term(s * A, `\\frac{|${u}|}{${u}}`), term(B)), plus(term(s * A, `\\sin\\frac{1}{${u}}`), term(B)), plus(term(s * A, `\\cos^2\\frac{1}{${u}}`), term(B))][kind], K = Math.max(C - low, high - C);
        return { kind: 'nums', ask: `Let $f(x) = ${f}$. Someone claims $${lim(a)} f(x) = ${C}$. What is the largest $${E}$ for which no $\\delta$ works? And what is the largest $${E}$ for which no $\\delta$ works whatever number they claim?`, fields: [{ label: `Against $${C}$`, answer: K }, { label: 'Against any claim', answer: (high - low) / 2 }],
          steps: [`Every interval round $${a}$, however short, holds inputs with output $${low}$ and inputs with output $${high}$.`, `Against $${C}$, the farther of the two is $${K}$ away, so $${E} = ${K}$ leaks: that output is not strictly within $${K}$. Any larger $${E}$ covers every output.`, `A different claim could sit closer to both. The best is the midpoint, $${(high + low) / 2}$, which is $${(high - low) / 2}$ from each.`, `So $${E} = ${(high - low) / 2}$ defeats every claim at once: no number is within less than that of both outputs. That single tolerance proves there is no limit.`] };
      }],
      [1800, 120, (r) => {
        const a = int(r, -6, 6), L = int(r, -9, 9), V = L + nonzero(r, -6, 6), k = nonzero(r, -5, 5), [say, good, why] = pick(r, SAYS), not = good.length > 2 && r() < 0.7, bad = [0, 1, 2, 3, 4, 5].filter((i) => !good.includes(i));
        const F = [plus(term(k, a ? `(${xm(a)})` : 'x'), term(L)), cases([`${L}`, `x \\ne ${a}`], [`${V}`, `x = ${a}`]), cases([`${L}`, `x < ${a}`], [`${V}`, `x \\ge ${a}`]), cases([plus(`\\frac{${k}}{${xm(a)}}`, term(L)), `x \\ne ${a}`], [`${L}`, `x = ${a}`]), `${L}`, cases([plus(term(k, a ? `(${xm(a)})` : 'x'), term(L)), `x \\ne ${a}`], [`${V}`, `x = ${a}`])];
        const [from, rest] = not ? [bad, good] : [good, bad]; if (rest.length < 3) return null; const f = (i) => `$f(x) = ${F[i]}$`, b = (z) => `${z ? '0 < ' : ''}|${xm(a)}| < \\delta \\Rightarrow ${gap('f(x)', L)} < ${E}`;
        return pickQ(r, `${say(b)}. Which function ${not ? 'does **not** satisfy' : 'satisfies'} this?`.replace(/\*\*/g, ''), f(pick(r, from)), sample(r, rest, 3).map(f), [`Here $a = ${a}$ and $L = ${L}$. ${why}`, `Test each function against that${not ? ', looking for the one that breaks it' : ''}: does it have to equal $${L}$, tend to $${L}$, or merely stay bounded?`, 'Read quantifiers from left to right. Whatever is named later may depend on what was named earlier, never the other way round.'], { data: { a, L } });
      }],
    ] },
    { id: 'error-budget', name: 'Budget the errors', lesson: '6.1', rungs: [
      [1300, 50, (r) => {
        const al = nonzero(r, -6, 6), be = nonzero(r, -6, 6), u = int(r, 1, 9) / 100, v = int(r, 1, 9) / 100, K = round(Math.abs(al) * u + Math.abs(be) * v, 4); if (Math.abs(al) === 1 && Math.abs(be) === 1) return null;
        return { kind: 'num', ask: `At some $x$, $f(x)$ is less than $${u}$ from $L$ and $g(x)$ is less than $${v}$ from $M$. What is the smallest number that $${plus(term(al, 'f(x)'), term(be, 'g(x)'))}$ is certain to be within of $${plus(term(al, 'L'), term(be, 'M'))}$?`, answer: K,
          steps: [`The error is $${plus(term(al, '(f(x) - L)'), term(be, '(g(x) - M)'))}$.`, `Its size is at most $${Math.abs(al)}|f(x) - L| + ${Math.abs(be)}|g(x) - M| < ${Math.abs(al)} \\times ${u} + ${Math.abs(be)} \\times ${v} = ${K}$.`, `The two errors may have whichever signs make them add, so nothing smaller is safe${al * be < 0 ? '. The minus sign does not let them cancel' : ''}. This is the triangle inequality.`] };
      }],
      [1550, 90, (r) => {
        const L = nonzero(r, -9, 9), M = nonzero(r, -9, 9), u = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]), v = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]), a = Math.abs(L), b = Math.abs(M), K = round(a * v + b * u + u * v, 4);
        return { kind: 'num', ask: `At some $x$, $f(x)$ is within $${u}$ of $${L}$ and $g(x)$ is within $${v}$ of $${M}$. What is the farthest $f(x)g(x)$ can be from $${L * M}$?`, answer: K,
          steps: [`Write $f(x) = ${L} + u$ and $g(x) = ${M} + v$, so the product is $${L * M} ${L < 0 ? '-' : '+'} ${a}v ${M < 0 ? '-' : '+'} ${b}u + uv$.`, `The error has three pieces, of size at most $${a} \\times ${v}$, $${b} \\times ${u}$ and $${u} \\times ${v}$.`, `They add to $${round(a * v, 3)} + ${round(b * u, 3)} + ${round(u * v, 3)} = ${K}$. ${L * M > 0 ? 'Moving both factors away from 0 makes all three the same sign.' : 'Moving both factors away from 0 makes all three the same sign, since $L$ and $M$ differ in sign and so do $u$ and $v$.'}`, 'The corner piece $uv$ is a product of two small errors. In the limit it is the least of the three worries.'] };
      }],
      [1700, 110, (r) => {
        const a = int(r, 2, 13), k = int(r, 1, 9), c = int(r, 1, 2 * a - 2) / 2;
        return ratio(`To prove $${lim(a)} \\frac{${k}}{x} = ${fr(k, a)}$, first insist that $\\delta \\le ${c}$. Using only the bound this puts on $x$, what is the largest constant $K$ for which $\\delta = \\min(${c}, K${E})$ is certain to work for every $${E}$?`, a * (2 * a - 2 * c), 2 * k, [
          `The error is $\\left|\\frac{${k}}{x} - \\frac{${k}}{${a}}\\right| = \\frac{${k === 1 ? "" : k}|x - ${a}|}{${a}|x|}$. The danger is a small $|x|$ underneath.`, `With $|x - ${a}| < ${c}$ we have $x > ${a - c}$, so the error is below $\\frac{${k}}{${a} \\times ${a - c}}|x - ${a}|$.`, `That is under $${E}$ when $|x - ${a}| < \\frac{${a * (a - c)}}{${k}}${E}$, so $K = ${fr(a * (2 * a - 2 * c), 2 * k)}$.`, 'The clamp comes first to keep the denominator away from 0; only then can the rest be sized. The quotient law is proved the same way.']);
      }],
    ] },
    { id: 'limit-law-proofs', name: 'Prove the limit laws', lesson: '6.1', rungs: [
      [1600, 110, (r) => {
        const a = int(r, -6, 6), kind = int(r, 0, 2), L = int(r, -9, 9), M = L + nonzero(r, -9, 9), two = (t1, t2) => `there are $\\delta_1, \\delta_2 > 0$ with $${gap('f(x)', L)} < ${t1}$ for $0 < |${xm(a)}| < \\delta_1$`;
        if (kind === 0) { const al = int(r, 2, 6), be = int(r, 2, 6); return orderQ(`If $f(x) \\to ${L}$ and $g(x) \\to ${M}$ as $x \\to ${a}$, then $${al}f(x) + ${be}g(x) \\to ${al * L + be * M}$.`, [
          `Let $${E} > 0$ be given.`, `By hypothesis ${two(eps(2 * al))} and $${gap('g(x)', M)} < ${eps(2 * be)}$ for $0 < |${xm(a)}| < \\delta_2$.`, `Put $\\delta = \\min(\\delta_1, \\delta_2)$, and suppose $${near0(a)}$, so both bounds hold.`,
          `By the triangle inequality, $|${al}f(x) + ${be}g(x) - ${paren(al * L + be * M)}| \\le ${al}${gap('f(x)', L)} + ${be}${gap('g(x)', M)}$.`, `The right side is less than $\\frac{${E}}{2} + \\frac{${E}}{2} = ${E}$.`], [`The two errors can add, so each may use at most half of $${E}$ once multiplied up.`, `The smaller of two distances keeps both promises at once.`, 'The tolerances were chosen by working backwards from the last line; the proof then runs forwards.']); }
        if (kind === 1) { const d = Math.abs(L - M), h = d / 2; return orderQ(`As $x \\to ${a}$, $f(x)$ cannot tend to both $${L}$ and $${M}$.`, [
          `Suppose it tends to both, and take $${E} = ${h}$, half the gap between them.`, `Then ${two(`${h}`)} and $${gap('f(x)', M)} < ${h}$ for $0 < |${xm(a)}| < \\delta_2$.`, `Choose one $x$ with $0 < |${xm(a)}| < \\min(\\delta_1, \\delta_2)$, so that both bounds hold for it.`,
          `For that $x$, the triangle inequality gives $${d} \\le ${gap('f(x)', L)} + ${gap('f(x)', M)}$.`, `The right side is less than $${h} + ${h}$, so $${d} < ${d}$, a contradiction.`], ['One tolerance is enough, because the definition promises a reply to every one.', `No number is within $${h}$ of both $${L}$ and $${M}$: their bands do not overlap.`, 'This is why we may say "the" limit.']); }
        const c = int(r, 2, 9), B = int(r, 2, 9); return orderQ(`If $|g(x)| \\le ${B}$ for every $x$, then $${lim(a)} ${c}${a ? `(${xm(a)})` : 'x\\,'}g(x) = 0$, even if $g$ has no limit.`, [
          `Let $${E} > 0$ be given.`, `Choose $\\delta = ${eps(c * B)}$, which is positive.`, `Suppose $${near0(a)}$.`, `For this $x$, $|${c}${a ? `(${xm(a)})` : 'x\\,'}g(x)| = ${c}|${xm(a)}||g(x)| \\le ${c * B}|${xm(a)}|$.`, `That is less than $${c * B}\\delta = ${E}$.`], [`The factor $g(x)$ may do as it likes, as long as it stays below $${B}$ in size.`, `The other factor is under our control through $\\delta$, so it can be made to pay for both constants.`, 'Small times bounded is small. The proofs of the product and quotient laws are built from this.']);
      }],
      [1850, 130, (r) => {
        const a = int(r, -6, 6), L = int(r, -9, 9), M = int(r, -9, 9), al = int(r, 2, 6), be = -int(r, 2, 6), b = -be, K = al * L + be * M, f = `${al}f(x) - ${b}g(x)`, fits = (p, q) => al / p + b / q <= 1 + 1e-9;
        const plan = shuffle(r, [[2 * al, 2 * b], [3 * al, 3 * b], [al + b, al + b], [2 * Math.max(al, b), 2 * Math.max(al, b)], [al * b, 2 * b], [3 * al, 2 * b]]).find(([p, q]) => fits(p, q)), over = shuffle(r, [[al, b], [2, 2], [Math.max(al, b), Math.max(al, b)], [2 * al, b], [al, 2 * b], [al + b - 1, al + b - 1]]).find(([p, q]) => !fits(p, q));
        const l0 = ([p, q]) => `Let $${E} > 0$. Pick $\\delta_1, \\delta_2 > 0$ so that $${gap('f(x)', L)} < ${eps(p)}$ for $0 < |${xm(a)}| < \\delta_1$ and $${gap('g(x)', M)} < ${eps(q)}$ for $0 < |${xm(a)}| < \\delta_2$.`, l1 = (m, z = '0 < ') => `Let $\\delta = \\${m}(\\delta_1, \\delta_2)$ and suppose $${z}|${xm(a)}| < \\delta$. Then both bounds hold.`;
        const l2 = (s) => `So $|${f} - ${paren(K)}| \\le ${al}${gap('f(x)', L)} ${s} ${b}${gap('g(x)', M)}$.`, l3 = ([p, q], s = '+') => `The right side is less than $${al} \\cdot ${eps(p)} ${s} ${b} \\cdot ${eps(q)} \\le ${E}$.`;
        return flawQ(r, { claim: `If $f(x) \\to ${L}$ and $g(x) \\to ${M}$ as $x \\to ${a}$, then $${f} \\to ${K}$.`, lines: [l0(plan), l1('min'), l2('+'), l3(plan)], sound: 0.18,
          faults: [
            { at: 3, all: [l0(over), l1('min'), l2('+'), l3(over)], why: `These tolerances add up to more than $${E}$`, fix: `$${fr(al, over[0])} + ${fr(b, over[1])} > 1$. Tolerances $${eps(2 * al)}$ and $${eps(2 * b)}$ would fit.` },
            { at: 1, line: l1('max'), why: 'An $x$ inside the larger distance may be outside the smaller one', fix: 'Taking the minimum keeps both promises.' },
            { at: 1, line: l1('min', ''), why: `Nothing is promised at $x = ${a}$ itself`, fix: `The condition must be $${near0(a)}$, because $f(${a})$ and $g(${a})$ may be anything.` },
            { at: 2, line: l2('-'), then: [l3(plan, '-')], why: 'Errors can add even when the functions are subtracted', fix: `The error is $${al}(f(x) - L) - ${b}(g(x) - M)$. Its size is at most the sum of the two sizes.` },
          ],
          decoys: [`$\\delta_1$ and $\\delta_2$ must be equal`, `$\\delta$ is not allowed to depend on $${E}$`, `The definition gives a $\\delta$ only for $${E}$ itself, not for a fraction of it`, 'The triangle inequality needs both terms to be positive'], steps: [`Follow the budget: whatever is allowed to $f$ is multiplied by $${al}$, and to $g$ by $${b}$.`] });
      }],
    ] },
  ],
};
