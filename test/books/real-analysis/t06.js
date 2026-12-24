import { PROOF, area, assert, ev, gcd, grab, math, range } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); const v = hit[0][1]; return typeof v === 'function' ? v(t.match(hit[0][0])) : v; };
const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), close = (q, x, e = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= e * Math.max(1, Math.abs(x)), `${val(q)} against ${x}`); return true; };
const LINE = table([[/^\$\[-?\d+, -?\d+\]/, true], [/^\$\(/, false], [/infty/, true], [/^\$\\\{\\frac\{\d+\}/, false], [/^\$\\\{0/, true], [/Q/, false], [/n \+/, true], [/^\$\\\{\d+m/, true], [/setminus/, false], [/\\frac\{m/, false]]);
const SPACES = table([[/arctan/, false], [/min/, true], [/^\$\(0/, true], [/^\$\\\{/, false], [/^\$C.*infty/, true], [/^\$C.*int/, false], [/polynomials/, false], [/f\(0\) = 0/, true], [/increasing/, true], [/differentiable/, false], [/finitely many/, false], [/its norm/, true], [/tend to 0/, true], [/ell.*with \$\\\|\\cdot\\\|_\\infty/, false]]);
const NESTED = table([[/^\$\[\d*n/, false], [/^\$\\left\(-?\d+, -?\d+ \+/, false], [/^\$\\left\[/, true], [/^\$\\left\(-?\d+ -/, true], [/sqrt/, false], [/Q \\cap \\left\(/, true], [/and by/, true], [/k \\ge/, false], [/f\(0\)/, false], [/0 \\le f/, true]]);
const ADD = table([[/^\$\(-?\d+, -?\d+\]/, 1], [/^\$\(-?\d+, -?\d+\)/, 2], [/^\$\[/, 0], [/Q/, 9], [/^\$\\\{\\frac/, 1], [/setminus/, 1], [/arctan/, 2], [/\\frac1m/, 1], [/without/, 1], [/^\$\\\{\d+m/, 0], [/e\^/, 1], [/adic/, 9]]);
/** A map given as "$Tx$ on $set$": its set as [a, b, a in, b in], its largest slope and its fixed points, by sampling. */
const mapOf = (t) => { const [f, on] = grab(t, /^\$(.*)\$ on \$(.*)\$$/), T = (x) => ev(f, { x }), Q = /Q/.test(on), m = on.match(/([[(])(-?\d+), (.*?)([\])])$/) ?? on.match(/(\\left\[)(0), (.*?)(\\right\])$/), [a, b] = m ? [+m[2], m[3] === '\\infty' ? 1e4 : ev(m[3])] : [-1e4, 1e4], open = m?.[1] === '(', xs = [...range(401, (i) => a + ((b - a) * i) / 400), ...range(801, (i) => Math.max(a, -20) + ((Math.min(b, 20) - Math.max(a, -20)) * i) / 800)].filter((x) => !(open && x === a)).sort((x, y) => x - y); let slope = 0; for (const x of xs) { const h = 1e-6 * Math.max(1, Math.abs(x)), y = x + h <= b ? x + h : x - h; if (y >= a) slope = Math.max(slope, Math.abs(T(y) - T(x)) / Math.abs(y - x)); } const into = xs.every((x) => T(x) >= a - 1e-9 && T(x) <= b + 1e-9 || Math.abs(b) >= 1e4), g = xs.map((x) => T(x) - x), fix = []; g.forEach((y, i) => { if (Math.abs(y) < 1e-9) fix.push(xs[i]); else if (i && y * g[i - 1] < 0 && Math.abs(g[i - 1]) > 1e-9) fix.push((xs[i] + xs[i - 1]) / 2); });
  const real = fix.filter((x) => !Q || !/2x/.test(f)); return { ok: into && slope < 0.999 && !open && !Q, fix: real.length > 0 }; };
const ODES = table([[/= \d*\|y\|\$/, true], [/^\$y' = \|y\|\^\{(\d)\/(\d)\}\$, \$y\(0\) = (\d)\$/, ([, p, q, a]) => +a > 0 || +p >= +q], [/^\$y' = \|y\|\^\{(\d\d)\/(\d)\}/, true], [/\|t\|/, true], [/y\^2 \+ t/, true], [/sqrt/, false], [/y < 0/, false], [/sin/, true]]);
const THIN = table([[/^\$\\\{\\frac\{m\}\{\d+\} :/, true], [/Q/, false], [/^\$\\\{\\frac\{\d+\}\{n\}/, true], [/\\frac\{m\}\{\d\^n/, false], [/without the digit/, true], [/first decimal/, false], [/\\frac1m/, true], [/irrational/, false], [/zeros/, true], [/\\\{\\sin/, false]]);
const DIG = table([[/never/, 'm'], [/infinitely often/, 'c'], [/limiting/, 'm'], [/at least/, 'c'], [/only finitely/, 'm'], [/infinitely many/, 'c'], [/^The digit at place/, 'n'], [/periodic/, 'm'], [/^The first/, 'n'], [/average/, 'm']]);
/** A Runge-Kutta run of y' = f(y) until y is huge: the time it took. */
const blow = (f, y) => { let t = 0; for (let i = 0; i < 4e5 && y < 1e5; i++) { const h = 0.01 * Math.max(1, y) / Math.max(f(y), 1e-9), a = f(y), b = f(y + (h * a) / 2), c = f(y + (h * b) / 2), d = f(y + h * c); y += (h * (a + 2 * b + 2 * c + d)) / 6; t += h; } return t; };

export default {
  'complete-or-not': [
    (q) => code(q, LINE), (q) => code(q, SPACES),
    (q) => { const [c, h] = grab(q.ask, /0 up to \$(.*?)\$, then rises linearly to (\d) at/), [n, m] = grab(q.ask, /f_\{(\d+)\} - f_\{(\d+)\}/).map(Number), s = ev(c), f = (k) => (x) => (x <= s ? 0 : x >= s + 1 / k ? +h : +h * k * (x - s)), d = (x) => Math.abs(f(n)(x) - f(m)(x)); return [Math.max(...range(5001, (i) => d(s + i / 5000 / m)), ...range(5001, (i) => d(s + i / 5000 / n))), 1000 * (area(d, s, s + 1 / m, 200) + area(d, s + 1 / m, s + 1 / n, 200))]; },
  ],
  'completeness-proofs': [PROOF, PROOF],
  'nested-closed-sets': [
    (q) => code(q, NESTED),
    (q) => { const [a, b, k, w] = grab(q.ask, /with \$\[(-?\d+), (-?\d+)\]\$.* into (\d+) equal .* numbers are ([\d, ]+?)(?:, and so on| every time)/), d = w.split(', ').map(Number); let u = +a, L = b - a; for (let i = 0; i < 60; i++) { L /= k; u += d[i % d.length] * L; } return close(q, u, 1e-9); },
  ],
  'what-completing-adds': [
    (q) => { const k = /infinitely/.test(q.ask) ? 9 : /two/.test(q.ask) ? 2 : /no new/.test(q.ask) ? 0 : 1; return code(q, (t) => ADD(t) === k); },
    (q) => { const [a] = grab(q.ask, /1 \+ \\frac\{(\d)\}\{n\}\\right\)\^n\$\?/), n = 1e8; return code(q, (t) => { if (/!/.test(t)) return new RegExp(`^\\$1 \\+ ${a} \\+`).test(t); return Math.abs(Math.log(ev(math(t)[0], { n })) - a) < 1e-3; }); },
    (q) => { if (/adic/.test(q.ask)) { const [p, x, m] = grab(q.ask, /mathbb Q_\{(\d)\}.*come close to \$(.*?)\$\..*0 to (\d+) lies/), M = +m + 1, d = range(12, (i) => i + 1).find((k) => Math.abs(ev(x) * k - Math.round(ev(x) * k)) < 1e-9), n = Math.round(ev(x) * d); assert.equal(Math.round(Math.log(M) / Math.log(+p)) >= 1, true); const hit = range(M).filter((k) => (n - d * k) % M === 0); assert.equal(hit.length, 1); return hit[0]; } const [f, g] = grab(q.ask, /p_n = (.*?)\$ and \$q_n = (.*?)\$/).map((s) => { const [c, a] = grab(s, /^(\d*)\\sum.*\\frac\{x\}\{(\d+)\}/); return (x) => { let t = 0; for (let k = 0; k < 60; k++) t += (x / a) ** k; return (c || 1) * t; }; }), d = (x) => Math.abs(f(x) - g(x)); return /\\int/.test(q.ask) ? area(d, 0, 1, 400) : Math.max(...range(201, (i) => d(i / 200))); },
  ],
  'cantor-and-completion-proofs': [PROOF, PROOF],
  'shrinking-maps': [
    (q) => { const [on, f] = grab(q.ask, /in \$(.*?)\$, for \$Tx = (.*)\$\?/), m = on.match(/\[(\d+), (.*)[)\]]/), a = m ? +m[1] : -7, b = m && m[2] !== '\\infty' ? +m[2] : a + 60, h = 1e-6; let s = 0; for (let i = 0; i <= 3000; i++) { const x = a + ((b - a - h) * i) / 3000; s = Math.max(s, Math.abs(ev(f, { x: x + h }) - ev(f, { x })) / h); } return s; },
    (q) => { const [c, d, k] = grab(q.ask, /c = ([\d.]+)\$ .* = ([\d.]+)\$\. .*10\^\{-(\d)\}/).map(Number); let n = 0, e = d / (1 - c); while (e > 10 ** -k) { e *= c; n++; } return n; },
    (q) => { const [f, g] = grab(q.ask, /= \((.*?),\\ (.*?)\)\$ on/), L = (s, x, y) => ev(s, { x, y }) - ev(s, { x: 0, y: 0 }); let a = 0, b = 0; for (let i = 0; i < 9; i++) { for (const [x, y] of [[Math.cos(i), Math.sin(i)], [1, 1], [1, -1], [1, 0], [0, 1]]) { const u = L(f, x, y), v = L(g, x, y); a = Math.max(a, Math.max(Math.abs(u), Math.abs(v)) / Math.max(Math.abs(x), Math.abs(y))); b = Math.max(b, (Math.abs(u) + Math.abs(v)) / (Math.abs(x) + Math.abs(y))); } } return [a, b]; },
    (q) => { const [f] = grab(q.ask, /Tx = (.*?)\$/), T = (x) => ev(f, { x }), good = (b) => T(b) <= b + 1e-9 && T(b + 1e-4) - T(b) < 1e-4, bs = range(400, (i) => i / 4 + 0.25).filter(good); return [bs[0], range(4, (j) => bs.at(-1) + (j + 1) / 8).find((y) => !good(y))]; },
  ],
  'does-the-theorem-apply': [(q) => code(q, (t) => { const m = mapOf(t); return /theorem apply/.test(q.ask) ? m.ok : /no fixed/.test(q.ask) ? !m.fix : !m.ok && m.fix; })],
  'contraction-proofs': [PROOF, PROOF],
  'picard-iterates': [
    (q) => { const [f, p] = grab(q.ask, /y' = (.*?)\$, \$y\(0\) = (-?\d+)\$/), F = (t, y) => ev(f, { t, y }), n = 60, step = (y) => (t) => +p + area((s) => F(s, y(s)), 0, t, 2 * n), y1 = step(() => +p), Y = [1, 2, 3].map((t) => +p + area((s) => F(s, y1(s)), 0, t, 20) - +p); const [A, B, C] = Y, c3 = (C - 3 * B + 3 * A) / 6, c2 = (B - 2 * A - 6 * c3) / 2; return [A - c2 - c3, c2, c3]; },
    (q) => { const [f, p, A, u, B] = grab(q.ask, /y' = (.*?)\$, \$y\(0\) = (\d+)\$ take the box \$\|t\| \\le (\d)\$, \$\|(.*?)\| \\le (\d)\$/); let M = 0; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) M = Math.max(M, Math.abs(ev(f, { t: -A + (i * A) / 20, y: +p - B + (j * B) / 20 }))); assert.equal(ev(u, { y: +p }), 0); return [M, Math.min(+A, B / M)]; },
    (q) => { const [f, a] = grab(q.ask, /y' = (.*?)\$, \$y\(0\) = (\d+)\$/), t = blow((y) => ev(f, { y }), +a); return close(q, t, 3e-3); },
    (q) => { if (q.kind === 'num') return code(q, ODES); const [f, T, V] = grab(q.ask, /y' = (.*?)\$ for .*value of \$y\((\d+)\)\$, and which \$c\$ gives \$y\(\d+\) = (\d+)\$/), [m] = grab(q.ask, /\^\{(\d)\}\$\. What/), run = (len) => { let y = 1e-9 ** 1, t = 0; const h = len / 4000; for (; t < len - h / 2; t += h) { const a = ev(f, { y }), b = ev(f, { y: y + (h * a) / 2 }); y += h * b; } return y; }, full = run(+T); assert.ok(m > 1); const [w, c] = q.fields.map((x) => x.answer); assert.ok(Math.abs(full - w) < 0.02 * w + 0.1, `${full} against ${w}`); assert.ok(Math.abs(run(T - c) - V) < 0.02 * V + 0.1); return true; },
  ],
  'differential-equation-proofs': [PROOF, PROOF],
  'contraction-for-integrals': [
    (q) => { const [K] = grab(q.ask, /\\int_0\^1(.*?)f\(y\)/), k = (x, y) => ev(K || '1', { x, y }), top = Math.max(...range(5, (i) => area((y) => Math.abs(k(i / 4, y)), 0, 1, 400))); if (q.kind === 'num') return close(q, 1 / top, 1e-4); return [1 / top, 1 / area((x) => k(x, x), 0, 1, 1000)]; },
  ],
  'thin-and-fat-sets': [
    (q) => code(q, THIN),
    (q) => { const [u, P, a, b] = grab(q.ask, /without \$(-?\d+)\$ and the points \$(.*?)\$, .*in \$\((-?[\d.]+), (-?[\d.]+)\)\$/), pts = [+a, ...[+u, ...range(3000, (i) => ev(P, { n: i + 1 }))].filter((x) => x > +a && x < +b), +b].sort((x, y) => x - y); let g = 0; pts.forEach((x, i) => { if (i && x - pts[i - 1] > pts[g + 1] - pts[g]) g = i - 1; }); return [(pts[g] + pts[g + 1]) / 2, (pts[g + 1] - pts[g]) / 2]; },
    (q) => { const k = /are meagre/.test(q.ask) ? 'm' : /neither/.test(q.ask) ? 'n' : 'c'; return code(q, (t) => DIG(t) === k); },
  ],
  'baire-proofs': [PROOF, PROOF],
  'completeness-theorems': [PROOF, PROOF],
};
