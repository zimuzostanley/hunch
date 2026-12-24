// Chapter 7, deeper: what a failed substitution tells you, which moves are legal, the two sides of a point, and the squeeze.
import { bare, cases, clean, fr, int, lim, nonzero, off, par, pick, plus, poly, ratio, roots, round, several, term } from './lib.js';
import { flawQ, orderQ, pickQ, xm } from './dk.js';

const U = (a, n = 1) => { const b = a ? `(${xm(a)})` : 'x'; return n === 1 ? b : `${b}^${n}`; }, sgn = (x) => (x > 0 ? '+' : '-');
/** Pieces with a known limit at 0: [TeX, value as n/d, why]. */
const TOOLS = [
  (r) => { const c = int(r, 1, 4), q = int(r, 1, 4); return [`\\frac{\\sqrt{x + ${c * c}} - ${c}}{${term(q, 'x')}}`, 1, 2 * c * q, `rationalising gives $\\frac{1}{${q > 1 ? q : ''}(\\sqrt{x + ${c * c}} + ${c})} \\to ${fr(1, 2 * c * q)}$`]; },
  (r) => { const b = nonzero(r, -8, 8), q = int(r, 1, 5); return [`\\frac{${poly([1, b, 0])}}{${term(q, 'x')}}`, b, q, `cancelling $x$ gives $${q > 1 ? `\\frac{${bare(-b)}}{${q}}` : bare(-b)} \\to ${fr(b, q)}$`]; },
  (r) => { const b = int(r, 1, 8), q = int(r, 2, 6); return [`\\frac{\\sin ${term(b, 'x')}}{\\sin ${q}x}`, b, q, `each sine is close to its angle, so the ratio tends to $${fr(b, q)}$`]; },
  (r) => { const b = int(r, 2, 6), q = int(r, 1, 4); return [`\\frac{|${b}x|}{${term(q, 'x')}}`, b, q, `here $x > 0$, so $|${b}x| = ${b}x$ and the piece is $${fr(b, q)}$`]; },
  (r) => { const b = int(r, 2, 6), q = int(r, 1, 3); return [`\\frac{1 - \\cos ${b}x}{${term(q, 'x^2')}}`, b * b, 2 * q, `$1 - \\cos u$ is close to $\\tfrac12u^2$, so it tends to $${fr(b * b, 2 * q)}$`]; },
];
const LEFT = [
  (r) => { const p = int(r, 1, 5); return [`\\frac{\\sin kx}{${term(p, 'x')}}`, 1, p]; }, (r) => { const p = int(r, 1, 4); return [`\\frac{\\sqrt{1 + kx} - 1}{${term(p, 'x')}}`, 1, 2 * p]; },
  (r) => { const p = int(r, 2, 6); return [`\\frac{\\tan kx}{\\sin ${p}x}`, 1, p]; }, (r) => { const p = int(r, 1, 5); return [`\\frac{k|x|}{${term(p, 'x')}}`, -1, p]; },
];

export default {
  7: [
    { id: 'substitution-verdict', name: 'What a failed substitution tells you', lesson: 7, rungs: [
      [1250, 45, (r) => {
        const a = nonzero(r, -6, 6), b = a + nonzero(r, -6, 6), c = nonzero(r, -4, 4), z = int(r, 0, 1), n = int(r, 1, 3), m = n - z, s = Math.sign(c * (a - b)), abs = r() < 0.2; if (n === 1 && !z && r() < 0.5) return null;
        const O = ['It tends to a number', 'It grows without bound, with the same sign on both sides', 'It grows without bound, with opposite signs on the two sides', 'It tends to a different number on each side'];
        const top = z ? poly(roots(a, b).map((x) => c * x)) : poly([c, -c * b]), bot = n === 1 ? bare(a) : n === 2 ? poly(roots(a, a)) : U(a, 3);
        if (abs) { const k = int(r, 1, 2); return pickQ(r, `What does $f(x) = \\frac{${c === 1 ? '' : c === -1 ? '-' : c}|${bare(a)}|}{${k === 1 ? bare(a) : poly(roots(a, a))}}$ do as $x \\to ${a}$?`, O[k === 1 ? 3 : 1], O, [`Substitution gives $\\frac00$. Split at the point where the inside of the modulus changes sign.`, k === 1 ? `For $x > ${a}$ the fraction is $${c}$ and for $x < ${a}$ it is $${-c}$.` : `The bottom is $${U(a, 2)} = |${bare(a)}|^2$, so one modulus cancels and leaves $\\frac{${c}}{|${bare(a)}|}$, which has the same sign on both sides.`]); }
        return pickQ(r, `What does $f(x) = \\frac{${top}}{${bot}}$ do as $x \\to ${a}$?`, O[m <= 0 ? 0 : m % 2 ? 2 : 1], O, [
          z ? `Substitution gives $\\frac00$, which is a question, not an answer. Factorise: the top is $${c === 1 ? '' : c === -1 ? '-' : c}${off(a)}${off(b)}$ and the bottom is $${n === 1 ? bare(a) : U(a, n)}$.` : `Substitution gives $\\frac{${c * (a - b)}}{0}$: a nonzero number over 0. Nothing can cancel, so it blows up.`,
          m <= 0 ? `Cancelling leaves $${poly([c, -c * b])}$, which tends to $${c * (a - b)}$.` : `${z ? `Cancelling leaves $\\frac{${poly([c, -c * b])}}{${m === 1 ? bare(a) : U(a, m)}}$. The` : 'The'} top is near $${c * (a - b)}$, and the bottom is ${m % 2 ? 'negative on the left and positive on the right' : 'positive on both sides'}, so the signs ${m % 2 ? 'are opposite' : `are both $${sgn(s)}$`}.`,
          'Ask first whether the top is also 0. The answer decides everything else.']);
      }],
      [1700, 110, (r) => {
        const a = int(r, -6, 6), b = int(r, -8, 8), p = nonzero(r, -9, 9), d = a - b; if (!d || Math.abs(d) === Math.abs(p) || !clean(p, d)) return null;
        return { kind: 'nums', ask: `There is one value of $k$ for which $\\frac{${p}}{${bare(a)}} - \\frac{k}{${poly(roots(a, b))}}$ tends to a number as $x \\to ${a}$. Find $k$ and the limit.`, fields: [{ label: '$k$', answer: p * d }, { label: 'Limit', answer: round(p / d, 4) }],
          steps: [`Both terms blow up, so nothing can be read off yet. Put them over one bottom, $${off(a)}${off(b)}$: the top is $${p}${off(b)} - k$.`, `The bottom tends to 0, so the whole can stay bounded only if the top does too: $${p} \\times ${par(d)} - k = 0$, so $k = ${p * d}$.`, `Then the top is $${p}${off(a)}$, which cancels, leaving $\\frac{${p}}{${bare(b)}} \\to ${fr(p, d)}$.`, '$\\infty - \\infty$ is as undecided as $\\frac00$: it hides one inside it.'] };
      }],
      [1900, 150, (r) => {
        const p = nonzero(r, -8, 8), q = nonzero(r, -6, 6), m = int(r, 1, 6), s = int(r, 1, 6), c = int(r, 1, 4), v = [[p * q, m], [p, 2 * c], [2 * p * p, s * s]]; if (!v.every(([n, d]) => clean(n, d)) || (q === 1 && m === 1)) return null;
        return { kind: 'nums', ask: `All you know about $f$ is that $\\lim_{x \\to 0} \\frac{f(x)}{x} = ${p}$. Find the limits as $x \\to 0$ of $A = \\frac{f(${term(q, 'x')})}{\\sin ${term(m, 'x')}}$, $B = \\frac{\\sqrt{${c * c} + f(x)} - ${c}}{x}$ and $C = \\frac{f(x)^2}{1 - \\cos ${term(s, 'x')}}$.`, fields: v.map(([n, d], i) => ({ label: 'ABC'[i], answer: round(n / d, 4) })),
          steps: [`Since $f(x) = x \\cdot \\frac{f(x)}{x}$, $f(x) \\to 0$ as well. Rebuild each limit from $\\frac{f(\\text{something})}{\\text{the same something}}$.`, `$A = \\frac{f(${term(q, 'x')})}{${term(q, 'x')}} \\cdot \\frac{${term(q, 'x')}}{\\sin ${term(m, 'x')}} \\to ${p} \\cdot ${fr(q, m).startsWith('-') ? `\\left(${fr(q, m)}\\right)` : fr(q, m)} = ${fr(p * q, m)}$.`, `Rationalise: $B = \\frac{f(x)}{x} \\cdot \\frac{1}{\\sqrt{${c * c} + f(x)} + ${c}} \\to ${fr(p, 2 * c)}$.`, `$C = \\left(\\frac{f(x)}{x}\\right)^2 \\cdot \\frac{x^2}{1 - \\cos ${term(s, 'x')}} \\to ${p * p} \\cdot ${fr(2, s * s)} = ${fr(2 * p * p, s * s)}$.`, 'Only the rate at which $f$ reaches 0 matters. No formula for $f$ was needed.'] };
      }],
    ] },
    { id: 'legal-moves', name: 'Which moves the limit laws allow', lesson: 7, rungs: [
      [1450, 90, (r) => {
        const a = nonzero(r, -7, 7), type = int(r, 0, 1); let lines, faults;
        const law = (f) => ({ at: 1, all: [`As $x \\to ${a}$, the top and the bottom of the fraction both tend to 0.`, `By the quotient law, the limit is the ratio of those two limits.`, 'That ratio is $\\frac{0}{0}$, and anything over itself is $1$.', 'The limit is $1$.'], why: 'The quotient law says nothing when the bottom tends to 0', fix: `Rewrite first, using $x \\ne ${a}$. The limit is $${f}$.` });
        if (type === 0) {
          const k = int(r, 1, 9), c = int(r, -8, 8), v = a + c; if (Math.abs(v) < 2 || k === v * v) return null; const B = bare(-c), top = `\\frac{${k}}{${B}} - ${v < 0 ? `\\left(${fr(k, v)}\\right)` : fr(k, v)}`, K = k === 1 ? '' : k;
          const l = [(s) => `Combine the top: $${top} = \\frac{${s}}{${v}(${B})}$.`, (s) => `For $x \\ne ${a}$, divide by $${bare(a)}$: the fraction is $${s}\\frac{${k}}{${v}(${B})}$.`, (s) => `This is continuous at $${a}$, so substitute: the limit is $${s}$.`], good = `${K}(${a} - x)`.replace('- -', '+ '), rev = `${K}(${bare(a)})`;
          lines = [`Substitution gives $\\frac00$, so rewrite the fraction for $x \\ne ${a}$.`, l[0](good), l[1]('-'), l[2](fr(-k, v * v))];
          faults = [{ at: 1, line: l[0](rev), then: [l[1](''), l[2](fr(k, v * v))], why: 'The subtraction on top was done the wrong way round', fix: `$${v} - (${B}) = ${`${a} - x`.replace('- -', '+ ')}$, so the limit is $${fr(-k, v * v)}$.` }, { at: 2, line: l[1](''), then: [l[2](fr(k, v * v))], why: `$${`${a} - x`.replace('- -', '+ ')}$ over $${bare(a)}$ is $-1$, not $1$`, fix: `The minus sign stays, and the limit is $${fr(-k, v * v)}$.` }, law(fr(-k, v * v))];
          return flawQ(r, { claim: `Finding $${lim(a)} \\frac{${top}}{${bare(a)}}$`, lines, faults, sound: 0.2, decoys: [`Dividing by $${bare(a)}$ is never allowed, because it is 0 at $x = ${a}$`, 'A limit cannot be taken by substitution', 'The two small fractions have no common denominator', 'The limits from the two sides have to be found separately', 'Top and bottom must be positive', 'A limit cannot be negative'] });
        }
        const m = int(r, 1, 6), s = int(r, 2, 8), c = s * s - m * a, root = `\\sqrt{${poly([m, c])}}`; if (m === 2 * s || m === s + 1) return null;
        lines = [`Substitution gives $\\frac00$, so multiply top and bottom by $${root} + ${s}$, which is not 0 near $x = ${a}$.`, `The top becomes $(${root} - ${s})(${root} + ${s}) = ${poly([m, c - s * s])}$.`, `For $x \\ne ${a}$ this is $${m > 1 ? m : ''}${off(a)}$, so the fraction equals $\\frac{${m}}{${root} + ${s}}$.`, `This is continuous at $${a}$, so substitute: the limit is $${fr(m, 2 * s)}$.`];
        faults = [{ at: 1, line: `The top becomes $(${root} - ${s})(${root} + ${s}) = ${poly([m, c - s])}$.`, then: [`So near $x = ${a}$ the top tends to $${s * s - s}$ while the bottom tends to 0.`, 'The fraction blows up and there is no limit.'], why: `The product of the two is a difference of squares, so $${s}$ must be squared`, fix: `It is $${poly([m, c])} - ${s * s}$, and the limit is $${fr(m, 2 * s)}$.` },
          { at: 2, line: `For $x \\ne ${a}$ this is $${m > 1 ? m : ''}${off(a)}$, so the fraction equals $${m === 1 ? '' : m}(${root} + ${s})$.`, then: [`This is continuous at $${a}$, so substitute: the limit is $${2 * s * m}$.`], why: 'The factor multiplied in belongs on the bottom, not the top', fix: `The top's root has gone, but the bottom still carries $${root} + ${s}$. The limit is $${fr(m, 2 * s)}$.` },
          { at: 3, line: `As $x \\to ${a}$ the root tends to $${s}$, so the bottom is $${s}$ and the limit is $${fr(m, s)}$.`, why: `The bottom tends to $${s} + ${s}$, not to $${s}$`, fix: `The limit is $${fr(m, 2 * s)}$.` }, law(fr(m, 2 * s))];
        return flawQ(r, { claim: `Finding $${lim(a)} \\frac{${root} - ${s}}{${bare(a)}}$`, lines, faults, sound: 0.2, decoys: [`Cancelling $${bare(a)}$ is never allowed, because it is 0 at $x = ${a}$`, 'Multiplying by the conjugate changes the value of the fraction', 'A square root is not continuous, so it cannot be substituted into', 'The limits from the two sides have to be found separately'] });
      }],
      [1650, 80, (r) => {
        const L = nonzero(r, -6, 6), S = nonzero(r, -9, 9), a = int(r, -9, 9), kind = int(r, 0, 6), l = (s, v) => `$${lim(a)} ${s} = ${v}$`, F = 'f(x)', G = 'g(x)', nil = `$${G}$ has no limit that is a number`, any = `Nothing about $${lim(a)} ${G}$: it may be any number, or fail to exist`;
        const [told, right, wrongs, why] = [
          [[l(F, L), l(`(${F} + ${G})`, S)], l(G, S - L), [any, l(G, S), nil, l(G, S + L)], `$${G} = (${F} + ${G}) - ${F}$, a difference of two functions with limits, so its limit exists and is $${S} - ${par(L)} = ${S - L}$.`],
          [[l(F, L), l(`${F}${G}`, S)], l(G, fr(S, L)), [any, l(G, S - L), nil, l(G, S)], `$${G} = \\frac{${F}${G}}{${F}}$ near $${a}$, and the bottom tends to $${L} \\ne 0$, so the quotient law gives $${fr(S, L)}$.`],
          [[l(F, 0), l(`${F}${G}`, S)], nil, [any, l(G, 0), l(G, S)], `If $${G}$ tended to a number $M$, the product law would give $0 \\cdot M = 0$, not $${S}$. So it has no such limit.`],
          [[l(F, 0), l(`${F}${G}`, 0)], any, [nil, l(G, 0), l(G, 1), l(G, L)], `Take $${F}$ equal to $${U(a, 2)}$. Then $${G}$ could be constant, or $\\frac{1}{${xm(a)}}$, or $\\sin\\frac{1}{${xm(a)}}$, and the product still tends to 0.`],
          [[l(`(${F} + ${G})`, S)], any, [l(G, S), l(G, 0), nil, l(G, S - L)], `Take any $${G}$ at all, however wild, and put $${F} = ${S} - ${G}$. A limit of a sum says nothing about its parts unless one of them is known to have a limit.`],
          [[l(F, L), l(`\\frac{${F}}{${G}}`, S)], l(G, fr(L, S)), [any, l(G, fr(S, L)), nil, l(G, 0)], `$${G} = ${F} \\div \\frac{${F}}{${G}}$, and the divisor tends to $${S} \\ne 0$, so the limit is $${fr(L, S)}$.`],
          [[l(G, 0), l(`\\frac{${F}}{${G}}`, S)], l(F, 0), [l(F, S), `$${F}$ has no limit that is a number`, `Nothing about $${lim(a)} ${F}$`, l(F, 1)], `$${F} = \\frac{${F}}{${G}} \\cdot ${G}$, so the product law gives $${S} \\cdot 0 = 0$. A ratio over a vanishing bottom can settle only if the top vanishes too.`],
        ][kind];
        return pickQ(r, `You know that ${told.join(' and ')}. What must follow?`, right, [...new Set(wrongs)], [why, 'A limit law can be used only when each limit it mentions exists. Rearrange until the unknown is written in terms of known limits, and check for a zero underneath.']);
      }],
    ] },
    { id: 'sides-agree', name: 'One side at a time', lesson: '4.1', rungs: [
      [1450, 70, (r) => {
        const a = int(r, -6, 6), [b, c] = several(r, -8, 8, 2), k = nonzero(r, -4, 4), n = Math.abs(a - b), d = a - c; if (!n || !d || !clean(n, d)) return null; const v = n / d;
        return { kind: 'nums', ask: `Let $f(x) = \\frac{|${poly(roots(a, b))}|}{${poly(roots(a, c))}}${term(k, 'x').startsWith('-') ? '' : ' +'} ${term(k, 'x')}$. Find $\\lim_{x \\to ${a}^-} f(x)$ and $\\lim_{x \\to ${a}^+} f(x)$.`, fields: [{ label: 'From the left', answer: round(k * a - v, 4) }, { label: 'From the right', answer: round(k * a + v, 4) }],
          steps: [`Factorise: the fraction is $\\frac{|${bare(a)}||${bare(b)}|}{${off(a)}${off(c)}}$.`, `Near $${a}$, $\\frac{|${bare(b)}|}{${bare(c)}} \\to ${fr(n, d)}$.`, `But $\\frac{|${bare(a)}|}{${bare(a)}}$ is $1$ on the right and $-1$ on the left.`, `Adding $${term(k, 'x')} \\to ${k * a}$: the limits are $${k * a} - ${par(fr(n, d))}$ on the left and $${k * a} + ${par(fr(n, d))}$ on the right. They differ, so there is no two-sided limit.`] };
      }],
      [1700, 110, (r) => {
        const [lt, ln, ld] = pick(r, LEFT)(r), [rt, rn, rd, why] = pick(r, TOOLS)(r), n = rn * ld, d = rd * ln;
        return ratio(`Let $f(x) = ${cases([lt, 'x < 0'], [rt, 'x > 0'])}$. For which $k$ does $\\lim_{x \\to 0} f(x)$ exist?`, n, d, [`On the right, ${why}.`, `On the left, the piece tends to $${ld === 1 ? `${ln < 0 ? '-' : ''}k` : `${ln < 0 ? '-' : ''}\\frac{k}{${ld}}`}$${ln < 0 ? ', since $|x| = -x$ there' : lt.includes('sqrt') ? ', after rationalising' : ', since the sine and tangent of a small angle are close to the angle'}.`, `The two-sided limit exists exactly when these agree: $k = ${fr(n, d)}$.`, 'Which formula covers which side does not matter, and neither does $f(0)$, which is not even defined.']);
      }],
    ] },
    { id: 'squeeze-argument', name: 'Squeeze a function to its limit', lesson: '5.1', rungs: [
      [1450, 75, (r) => {
        const [p, q] = several(r, -6, 6, 2).sort((x, y) => x - y), m = nonzero(r, -5, 5), c = int(r, -9, 9), l = poly([m, c]);
        return { kind: 'nums', ask: `For every $x$, $${l} \\le f(x) \\le ${l} + |${poly(roots(p, q))}|$. Nothing else is known about $f$. There are two points $a$ where $\\lim_{x \\to a} f(x)$ is certain. Find them, smaller first, and the limits there.`, fields: [{ label: 'First $a$', answer: p }, { label: 'Limit there', answer: m * p + c }, { label: 'Second $a$', answer: q }, { label: 'Limit there ', answer: m * q + c }],
          steps: [`The squeeze works only where the floor and the ceiling tend to the same height, so the gap $|${poly(roots(p, q))}|$ must tend to 0.`, `$${poly(roots(p, q))} = ${off(p)}${off(q)}$, which vanishes at $${p}$ and $${q}$.`, `There the floor $${l}$ has heights $${m * p + c}$ and $${m * q + c}$.`, 'Anywhere else there is room for $f$ to jump about between the two bounds, so nothing is certain.'] };
      }],
      [1600, 80, (r) => {
        const a = int(r, -6, 6), n = pick(r, [2, 4]), c = int(r, 1, 9), k = int(r, 1, 9), F = pick(r, ['sin', 'cos']), d = int(r, -9, 9), u = U(a, n), w = `\\${F}\\frac{${k}}{${xm(a)}}`, C = c === 1 ? '' : c, D = d ? ` ${d < 0 ? '-' : '+'} ${Math.abs(d)}` : '';
        return orderQ(`$${lim(a)} \\left(${C}${u}${w}${D}\\right) = ${d}$.`, [`For every $x \\ne ${a}$, $-1 \\le ${w} \\le 1$, although this factor has no limit at $${a}$.`, `Multiply these inequalities by $${C}${u}$, which is positive, so they keep their direction.`, `${d ? `Add $${d}$ throughout. The` : 'The'} expression now lies between $${d ? `${d} - ` : '-'}${C}${u}$ and $${d ? `${d} + ` : ''}${C}${u}$.`, `Both of those bounds tend to $${d}$ as $x \\to ${a}$, because $${xm(a)} \\to 0$.`, `By the squeeze theorem the expression in the middle tends to $${d}$ too.`], ['The product law cannot be used, because one factor has no limit. A bound on that factor is enough.', 'The even power matters: it keeps the multiplier positive on both sides.', 'The theorem is applied last, once both bounds are known to share a limit.']);
      }],
      [1800, 110, (r) => {
        const a = int(r, -6, 6), n = pick(r, [1, 3]), c = int(r, 2, 9), k = int(r, 1, 9), F = pick(r, ['sin', 'cos']), u = U(a, n), w = `\\${F}\\frac{${k}}{${xm(a)}}`, A = `|${xm(a)}|${n > 1 ? `^${n}` : ''}`, f = `${c}${u}${w}`;
        const l0 = `For every $x \\ne ${a}$, $-1 \\le ${w} \\le 1$.`, l3 = 'By the squeeze theorem, the limit is 0.';
        return flawQ(r, { claim: `$${lim(a)} ${f} = 0$`, lines: [l0, `Therefore $-${c}${A} \\le ${f} \\le ${c}${A}$.`, `Both outer functions tend to 0 as $x \\to ${a}$.`, l3], sound: 0.22,
          faults: [
            { at: 1, line: `Therefore $-${c}${u} \\le ${f} \\le ${c}${u}$.`, why: `$${u}$ is negative for $x < ${a}$, which turns the inequalities round`, fix: `Use $${A}$, which is never negative.` },
            { at: 3, all: [l0, `Since $|${xm(a)}| < 1$ near $${a}$, $-${c} \\le ${f} \\le ${c}$ there.`, `The outer functions tend to $-${c}$ and $${c}$ as $x \\to ${a}$.`, 'By the squeeze theorem, the limit is halfway between them, which is 0.'], why: 'The squeeze needs both bounds to have the same limit', fix: `Keep the shrinking factor: the bounds $\\pm ${c}${A}$ both tend to 0.` },
            { at: 1, all: [`For every $x \\ne ${a}$, the expression is the product of $${c}${u}$ and $${w}$.`, `By the product law, its limit is the product of the limits of $${c}${u}$ and $${w}$.`, `The first of these is 0, since $${xm(a)} \\to 0$.`, 'Zero times anything is 0, so the limit is 0.'], why: 'The product law needs both limits to exist, and one does not', fix: 'The conclusion is true, but the reason must be a squeeze: one factor is bounded and the other tends to 0.' },
            { at: 0, all: [`As $x \\to ${a}$, $${w}$ tends to some number $s$ between $-1$ and $1$.`, `As $x \\to ${a}$, $${c}${u}$ tends to 0.`, 'By the product law, the limit is $0 \\cdot s$.', 'That is 0.'], why: 'The oscillating factor does not settle on any number', fix: 'It is only bounded, and that is enough for a squeeze.' },
          ],
          decoys: [`The expression is not defined at $x = ${a}$`, 'The squeeze theorem needs strict inequalities', 'The squeeze theorem applies only to functions with no oscillation', 'The bounds must be equal to the function somewhere'], steps: ['A true conclusion can still be reached by a step that does not work.'] });
      }],
    ] },
  ],
};
