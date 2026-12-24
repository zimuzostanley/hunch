// Chapter 28, third pass. The identities and bounds inside the proofs are tried with real terms.
import { fun, get } from './kit.js';
import { near, val } from './dkit.js';
import { range, seq } from './gkit.js';

const num = Number;
export default { rungs: {
  'limit-game': {
    1550: (q) => { const [A, B, C] = get(q.claim, /a_n \\to (-?\d+)\$ and \$b_n \\to (-?\d+)\$, then \$a_nb_n \\to (-?\d+)\$/).map(num), T = [[1.3, -2.1], [A + 0.1, B - 0.2]], [l, k] = get(q.lines[0], /\$a_nb_n - (.*?) = a_n\(b_n - (\(?-?\d+\)?)\)/), [c, e] = get(q.lines[0], /\+ (\S*?)\(a_n - (\S+)\)\$/).map((t) => t || '1'), [b, h] = get(q.lines[2] + q.lines[3], /\+ (\d+)\|a_n.*\\frac\{\\varepsilon\}\{(\d+)\}/).map(num); return C === A * B && val(l) === C && val(k) === B && val(e) === A && T.every(([x, y]) => near(x * y - C, x * (y - val(k)) + val(c) * (x - val(e)))) && b === Math.abs(B) && h === 2 * b && seq(q, [/^Split/, /^The factor/, /^By the triangle/, /^Let/, /^From this/]); },
    1950: (q) => { const [b, n] = get(q.claim, /< 1 \+ (.*?)\$ for every \$n > (\d+)/), B = val(b), N = num(n); return [N + 1, N + 2, 2 * N, 100 * N].every((m) => { const v = m ** (1 / m); return v > 1 && v < 1 + B && 2 / (m - 1) < B * B * (1 + 1e-12); }) && seq(q, [/^As \$n > 1/, /^Raise/, /^Multiply/, /^Divide/, /^For/]); },
  },
  'where-it-heads': { 1480: (q) => { const [f, L] = get(q.claim, /a_n = (.*?)\$ tends to \$(.*?)\$/), F = fun(f, 'n'), [lo, hi] = get(q.lines[0], /between \$(.*?)\$ and \$(.*?)\$/).map((x) => fun(x, 'n')); return range(300, (i) => i + 1).every((n) => F(n) >= lo(n) - 1e-9 && F(n) <= hi(n) + 1e-9) && near(F(1e8), val(L), 1e-6) && near(lo(1e8), val(L), 1e-6) && seq(q, [/^Since/, /^These two/, /^Take any/, /^As \$a_n/, /^That is so/]); } },
} };
