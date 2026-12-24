// Chapter 9, third pass. The largest delta is found by walking out from the point until the curve drops below the height.
import { fun, get } from './kit.js';
import { near } from './dkit.js';
import { seq } from './gkit.js';

const num = Number;
export default { rungs: { 'far-out-proofs': {
  1300: (q) => { const f = fun(get(q.ask, /f\(x\) = (.*?)\$\. Your/)[0]), H = num(get(q.ask, /height (\d+)/)[0]), a = num(get(q.steps.join(' '), /x \\to (-?\d+)/)[0]); let lo = 0, hi = 4; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(a + m) > H && f(a - m) > H) lo = m; else hi = m; } return lo; },
  1450: (q) => { const [a, f] = get(q.claim, /x \\to (-?\d+)\} \\left\((.*)\\right\) =/), F = fun(f), [D] = get(q.lines[2], /\\delta = (.*?)\$/); return [10, 1000, 1e5].every((H) => { const d = fun(D, 'H')(H); return near(F(num(a) + d), H, 1e-6) && F(num(a) + 0.9 * d) > H && F(num(a) - 0.5 * d) > H; }) && seq(q, [/^Let any height/, /^We want/, /^This suggests/, /^Now take any/, /^So the function/]); },
  1600: (q) => { const [a, f] = get(q.claim, /x \\to (-?\d+)\} \\left\((.*)\\right\)\$/), F = fun(f), grows = F(num(a) + 1e-3) > 1e5; if (!grows) return false; const first = q.lines.findIndex((l) => /has the value \$\\infty|= 0\$|limit is \d+\./.test(l)); return first === q.bad && (q.bad < 0 || [/not a value/, null, /not a number/, /no bound/][q.bad].test(q.because[q.right])); },
} } };
