// Chapter 26, deeper pass. Solids are measured in thin slabs and tubes, curves by short chords, chances by adding up densities.
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), J = (s, v = 'x', lim) => { const m = s.match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\} (.*)\\,d[xy]$/), f = fun(m[3].replace(/\\left|\\right/g, '').replace(/\\pi/g, `(${Math.PI})`), v); return integ(f, ...(lim ?? [num(m[1]), num(m[2])]), 4000); };

export default {
  'one-slice': [
    (q) => { const [f, a, b, ax, c] = get(q.ask, /y = (.*?)\$ from \$x = (\d+)\$ to \$x = (\d+)\$ is spun about the (?:line \$)?(\$x\$-axis|\$y\$-axis|[xy] = )(-?\d+)?/), F = fun(f, 'x'), A = 0.2, B = 0.7, top = F(B), n = 3000; let V; void a; void b; // the same region on a short interval, where wrong formulas differ clearly
      if (ax === '$x$-axis' || ax === 'y = ') { const k = c ? -num(c) : 0; V = Math.PI * integ((x) => (F(x) + k) ** 2 - k * k, A, B, n); } else { const k = c ? -num(c) : 0; V = 0; const d = top / 40000; for (let i = 0; i < 40000; i++) { const y = (i + 0.5) * d, e = f.match(/^(\d*)x\^(\d)$/), left = Math.max(A, (y / (e[1] ? num(e[1]) : 1)) ** (1 / num(e[2]))); V += Math.PI * ((B + k) ** 2 - (left + k) ** 2) * d; } } // the vertical axis is done by washers
      return only(q, (o) => Math.abs(J(o.slice(1, -1), 'x', [A, B]) - V) < 1e-4); },
    (q) => { const [B, h] = get(q.ask, /A load of (\d+) N is pulled up (\d+) m/).map(num), c = num(q.ask.match(/weighing (\d+) N/)?.[1] ?? 0), l = num(q.ask.match(/loses (\d+) N/)?.[1] ?? 0), n = 2000; let w = 0; for (let i = 0; i < n; i++) { const y = ((i + 0.5) * h) / n; w += ((B - l * y + c * (h - y)) * h) / n; } return { near: w, tol: 1e-5 }; },
    (q, a) => { const f = fun(get(q.ask, /y = 0\$ and \$y = (.*?)\$/)[0], 'x'), m = q.ask.match(/ (\d+) times as high/), c = /square/.test(q.ask) ? 1 : /semicircle/.test(q.ask) ? 1 / 8 : (m ? num(m[1]) : 1) / (/triangle/.test(q.ask) ? 2 : 1); const ends = Array.from({ length: 41 }, (_, i) => i - 10).filter((x) => Math.abs(f(x)) < 1e-9); return ends.length === 2 && near(integ((x) => c * f(x) ** 2, ends[0], ends[1], 6000), a[0], 1e-4); },
    (q) => { const [H, R, w, s] = get(q.claim, /is (\d+) m deep and has radius (\d+) m .* weighing (\d+) kN .* spout (\d+) m/).map(num), W = w * integ((y) => ((R * y) / H) ** 2 * (H + s - y), 0, H, 6000);
      const bad = firstBad(q, (l) => { let m; if ((m = l.match(/at height \$y\$ is \$(.*?)\$/))) return near(val(m[1], { y: 1 }), R / H); if ((m = l.match(/\\pi \((.*?)\)\^2/))) return near(val(m[1], { y: 1.5 }), (1.5 * R) / H); if ((m = l.match(/rise \$(.*?)\$ metres/))) return near(val(m[1], { y: 1.5 }), H + s - 1.5); m = l.match(/work is \$(.*?)\\pi/); return near(num(m[1]), W, 1e-4); }); return flawIs(q, bad, [null, /as wide as the top/, /from the tip|the spout/, /same for every layer/][bad]); },
  ],
  'moving-the-axis': [
    (q) => { const [A, V] = get(q.ask, /has area (\d+)\. .* volume \$(\d+)\\pi/).map(num), k = q.ask.match(/x = -(\d+)/), c = V / (2 * A), W = A / 2; void W; if (!k) return c; const K = num(k[1]), w = Math.min(c, 1) * 1.6; /* a rectangle with that area and centroid */ const h = A / w; return { near: ((c + w / 2 + K) ** 2 - (c - w / 2 + K) ** 2) * h, tol: 1e-6 }; },
    (q, a) => { const [L, V0, V1] = get(q.ask, /x = 0\$ and \$x = (\d+)\$\. .*?volume \$(\d+)\\pi\$\. .*?gives \$(\d+)\\pi/).map(num), [A, x] = a; return near(2 * x * A, V0) && near(2 * (L - x) * A, V1); },
    (q) => { const [h, b, b1, h1] = get(q.claim, /f\(0\) = (\d+)\$ to \$f\((\d+)\) = 0.*?\\int_\{0\}\^\{(\d+)\} 2.*?\\int_\{0\}\^\{(\d+)\} \\pi g/); return h === h1 && b === b1 && starts(q, ['In the shell integral', 'boundary term', 'So the shell volume', 'Now put $y', 'turns the limits round']); },
  ],
  'lengths-and-chances': [
    (q) => { const m = q.ask.match(/radius (\d+) cm\. .* it, (\d+) cm and (\d+) cm/); const skin = (R, a, b) => { let s = 0; const n = 20000, y = (x) => Math.sqrt(Math.max(0, R * R - x * x)), P = (i) => { const t = Math.asin(a / R) + ((Math.asin(b / R) - Math.asin(a / R)) * i) / n; return R * Math.sin(t); }; for (let i = 0; i < n; i++) { const [p, r] = [P(i), P(i + 1)]; s += (y(p) + y(r)) * Math.hypot(r - p, y(r) - y(p)); } return s; };
      if (m) return { near: skin(num(m[1]), num(m[2]), num(m[3])), tol: 1e-3 }; const k = num(q.ask.match(/into (\d+) slices/)[1]); return { near: skin(1, 1 - 2 / k, 1) / skin(1, -1, 1), tol: k === 3 ? 0.01 : 1e-4 }; },
    (q) => { const [a, p] = get(q.ask, /more than (\d+) minutes is ([\d.]+)\./).map(num), L = -Math.log(p) / a, S = (t) => integ((s) => L * Math.exp(-L * s), t, t + 40 / L, 6000); const w = q.ask.match(/already waited (\d+)/); if (w) return { near: S(num(w[1]) + a) / S(num(w[1])), tol: 1e-3 }; const t = num(q.ask.match(/(\d+) minutes\?$/)[1]); return { near: /less than/.test(q.ask) ? 1 - S(t) : S(t), tol: 1e-3 }; },
    (q, a) => { const [f, b] = get(q.ask, /y = (.*?)\$ from \$x = 1\$ to \$x = (\d)/), F = fun(f, 'x'), B = num(b), n = 6000; let L = 0; for (let i = 0; i < n; i++) { const [p, r] = [1 + ((B - 1) * i) / n, 1 + ((B - 1) * (i + 1)) / n]; L += Math.hypot(r - p, F(r) - F(p)); } return near(L, a[0], 1e-4); },
    (q) => { const [a, s] = get(q.ask, /at most (\d+) months\. .* months is \$(.*?)\$\./), S = fun(s.replace(/\\left|\\right/g, ''), 't'), more = /longer than/.test(q.ask), A = num(a), n = 4000; let e = 0; for (let i = 0; i < n; i++) { const [p, r] = [(A * i) / n, (A * (i + 1)) / n]; e += ((p + r) / 2) * Math.abs(S(r) - S(p)); } void more; return { near: e, tol: 0.006 }; },
    (q, a) => { const [f, lo, hi, D] = get(q.ask, /density is \$(.*?)\$ for \$(\d+) \\le x \\le (\d+)\$ .*\{(\d+)\}\$/), F = (x) => val(f, { x, c: a[0] / num(D) }), [p, r] = [num(lo), num(hi)]; return near(integ(F, p, r, 4000), 1, 1e-4) && near(integ((x) => x * F(x), p, r, 4000), a[1], 0.006); },
  ],
};
void assert;
