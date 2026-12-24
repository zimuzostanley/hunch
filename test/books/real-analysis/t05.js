import { PROOF, assert, ev, grab, math, range } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); return hit[0][1]; };
const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), close = (q, x, e = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= e * Math.max(1, Math.abs(x)), `${val(q)} against ${x}`); return true; };
/** Smallest d > 0 where bad(d) holds, for a condition that stays bad. */
const edge = (bad, hi = 200) => { let a = 0, b = hi; if (!bad(hi)) return Infinity; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (bad(m)) b = m; else a = m; } return b; };
const DEL = (t) => { const f = math(t)[0].replace(/\\left|\\right/g, '').replace(/\\varepsilon/g, 'z'); for (const a of [0.01, 0.1, 0.4, 1, 3, 8, 40, 700]) for (const z of [0.001, 0.1, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 30, 200, 5000, 2 * a * a, 2.5 * a * a, 3 * a * a]) { const d = ev(f, { a, z }) * 0.99999; if ((a + d) ** 2 - a * a >= z || (d > a ? a * a : a * a - (a - d) ** 2) >= z) return false; } return true; };
/** Has it a limit at the origin? Tried along many curves x = s t^p, y = c t^q. */
const ORIGIN = (t) => { const f = math(t)[0].replace(/\|([xy])\|/g, '($1)'), sgn = !/\|/.test(t), seen = []; for (const p of [1 / 3, 1 / 2, 2 / 3, 1, 3 / 2, 2, 3]) for (const c of [0, 0.5, 1, 2, ...(sgn ? [-1, -0.5] : [])]) for (const u of [1e-14, 1.7e-14]) for (const [x, y] of [[u, c * u ** p], [c * u ** p, u]]) if (Math.hypot(x, y) < 0.02) seen.push(ev(f, { x, y })); return Math.max(...seen) - Math.min(...seen) < 0.05; };
/** Values of f close to 0 on one side. */
const near = (f, s) => range(4000, (i) => ev(f, { x: s * 10 ** -(5 + i / 3999) * (1 + 0.37 * Math.sin(i)) }));
const side = (f, s) => { const y = near(f, s), hi = Math.max(...y), lo = Math.min(...y); return Number.isFinite(hi) && Number.isFinite(lo) && hi - lo < 0.03 ? (hi + lo) / 2 : null; };
const KIND = (t) => { if (/lfloor/.test(t)) return 'j'; const f = math(t)[0], a = side(f, -1), b = side(f, 1); return a === null || b === null ? 'e' : Math.abs(a - b) < 0.03 ? 'r' : 'j'; };
const UNI = table([[/x\^2\$ on \$\\mathbb R/, false], [/x\^2\$ on \$\(0/, true], [/sqrt/, true], [/sin\(\d*x\^2/, false], [/^\$\\sin \d*x\$ on/, true], [/^\$\\frac\{\d\}\{x\}\$ on \$\(0/, false], [/^\$\\frac\{\d\}\{x\}\$ on \$\[/, true], [/^\$\\sin\\frac/, false], [/^\$x\\sin\\frac/, true], [/^\$\d*x\\sin x/, false], [/^\$e/, true], [/log/, false], [/x\^3/, true]]);
const FORCE = table([[/one point/, true], [/some interval/, true], [/increasing/, true], [/ge 0/, true], [/= q\$/, false], [/sqrt2/, false], [/f\(xy\)/, true], [/rational values/, false], [/only at 0/, false], [/from the right/, true], [/not dense/, true], [/\|q\|/, false], [/100/, true], [/f\(f/, false]]);
const MISS = table([[/^\$f\$ and \$g\$ are bounded/, true], [/^\$f\$ is bounded$/, false], [/Lipschitz$/, false], [/Lipschitz and/, true], [/^\$f\(x\) = 0/, true], [/finite limits/, true], [/g = f/, false], [/\\to 0/, false], [/are periodic/, true], [/fg/, false], [/constant/, true], [/^\$f\$ is bounded and/, true], [/f\(0\)/, false]]);
const table2 = (q) => rows(q).map((x) => x.map((y) => (typeof y === 'number' ? y : ev(math(y)[0])))), certain = (d) => { let c = 0; d.forEach((x, i) => { if (x === 0) c++; else if (i && x * d[i - 1] < 0) c++; }); return c; };
/** Largest d such that |f(x) - f(y)| < e for all points of a fine grid closer than d. */
const spread = (f, a, b, d) => { let m = 0; const n = 400; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; if (x + d <= b) m = Math.max(m, Math.abs(f(x) - f(x + d))); } if (b - d >= a) m = Math.max(m, Math.abs(f(b) - f(b - d))); return m; };
const domain = (t) => { const m = t.match(/\[(-?\d+), (-?\d+|\\infty)[\])]/); return m ? [+m[1], m[2] === '\\infty' ? 1000 : +m[2]] : [-20, 20]; };

export default {
  'find-the-delta': [
    (q) => { const [a, e, f] = grab(q.ask, /\|x - (\d+)\| < .*? < ([\d.]+)\$, for \$f\(x\) = (.*?)\$/), y = ev(f, { x: +a }), out = (x) => (x <= 0 && /frac|sqrt/.test(f) ? true : Math.abs(ev(f, { x }) - y) >= +e); return edge((d) => out(+a + d) || out(a - d)); },
    (q) => { const [f, a, k, e] = grab(q.ask, /f\(x\) = (.*?)\$ is continuous at (\d+), first ask for \$\|x - \d+\| < ([\d.]+)\$.*varepsilon = ([\d.]+)/), y = (x) => ev(f, { x }), M = (y(+a + +k) - y(+a)) / k; return [M, Math.min(+k, e / M)]; },
    (q) => code(q, DEL),
  ],
  'continuity-proofs': [PROOF, PROOF],
  'functions-from-equations': [
    (q) => { const [x, c, u] = grab(q.ask, /and \$f(?:\\left)?\((.*?)(?:\\right)?\) = (-?\d+)\$\. Find \$f(?:\\left)?\((.*?)(?:\\right)?\)\$/); return close(q, (c * ev(u)) / ev(x)); },
    (q) => { if (/f\(x\)f\(y\)/.test(q.ask)) { const [a, b, x] = grab(q.ask, /f\((\d)\) = (\d+)\$\. Find \$f\((.*?)\)\$/); return (+b) ** (ev(x) / a); } if (/xy\$ for all/.test(q.ask)) { const [k, v, x] = grab(q.ask, /f\(y\) ([+-] \d*)xy\$ .*f\(1\) = (-?\d+)\$\. Find \$f\((-?\d+)\)/), K = Number(k.replace(/^([+-]) $/, '$11').replace(' ', '')), f = { 1: +v, 0: 0 }; for (let n = 2; n <= 9; n++) f[n] = f[n - 1] + f[1] + K * (n - 1); for (let n = 1; n <= 9; n++) f[-n] = K * n * n - f[n]; return f[+x]; }
      if (/f\(xy\)/.test(q.ask)) { const [a, v, x] = grab(q.ask, /and \$f\((\d+)\) = (-?\d+)\$\. Find \$f(?:\\left)?\((.*?)(?:\\right)?\)\$/); return close(q, (v * Math.log(ev(x))) / Math.log(+a)); } const [a, u, b, w, x] = grab(q.ask, /Given \$f\((-?\d+)\) = (-?\d+)\$ and \$f\((-?\d+)\) = (-?\d+)\$, find \$f\((\d+)\)/).map(Number); return u + ((w - u) * (x - a)) / (b - a); },
    (q) => code(q, FORCE),
  ],
  'approach-from-all-sides': [
    (q) => { const [f, m] = grab(q.ask, /limit of \$(.*?)\$ as .* line \$y = (-?\d*)x\$/), s = m === '' ? 1 : m === '-' ? -1 : +m; return close(q, ev(f, { x: 1e-5, y: s * 1e-5 }), 1e-9); },
    (q) => { const [f, m, c] = grab(q.ask, /= (\\frac.*?)\$\. Find .*line \$y = (.*?)\$, and along the curve \$y = (.*?)\$/), at = (g, x) => ev(f, { x, y: ev(g, { x }) }); assert.ok(Math.abs(at(m, 1e-9)) < 1e-4); return [0, at(c, 1e-3)]; },
    (q) => code(q, ORIGIN),
  ],
  'roots-you-can-count-on': [
    (q) => { const [a, b] = domain(q.ask), [k, d] = grab(q.ask, /than \$(?:(\d)\\cdot)?10\^\{-(\d+)\}/); let L = b - a, n = 0; while (L > (+(k ?? 1)) * 10 ** -d * (1 + 1e-9)) { L /= 2; n++; } return n; },
    (q) => certain(table2(q).map(([x, y]) => (/f\(x\) = x/.test(q.ask) ? y - x : y))),
    (q) => { const [f, hi, k] = grab(q.ask, /= (.*?)\$ changes its sign on \$\[0, (\d)\]\$\. Halve the interval (\d)/), w = hi / 2 ** k; const i = range(2 ** k).find((j) => ev(f, { x: j * w }) < 0 && ev(f, { x: (j + 1) * w }) > 0); return [i * w, (i + 1) * w]; },
  ],
  'intermediate-value-proofs': [PROOF, PROOF],
  'horizontal-chords': [
    (q) => { const [T] = grab(q.ask, /for (\d+) minutes/); return code(q, (t) => { const L = +grab(t, /(\d+)/)[0], c = Math.sin((Math.PI * T) / L) ** 2; return c < 1e-12; }); },
    (q) => { const y = table2(q).map((x) => x[1]); return certain(y.slice(1).map((v, i) => v - y[i])); },
  ],
  'chord-proofs': [PROOF, PROOF],
  'kinds-of-discontinuity': [
    (q) => { const [f, p, q1, g] = grab(q.ask, /f\(x\) = (.*?)\$ for \$x < (-?\d+)\$.*\\le x \\le (-?\d+)\$, and \$f\(x\) = (.*?)\$/), u = ev(f, { x: +p }), w = ev(g, { x: +q1 }), m = (w - u) / (q1 - p); return [m, u - m * p]; },
    (q) => code(q, (t) => KIND(t) === (/removable discontinuity at/.test(q.ask) ? 'r' : /a jump at/.test(q.ask) ? 'j' : 'e')),
    (q) => { const [f, c, g] = grab(q.ask, /for \$f\(x\) = (.*?)\$ if \$x < 0\$, \$f\(0\) = (-?\d+)\$, \$f\(x\) = (.*?)\$ if/), y = [...near(f, -1), ...near(g, 1), +c]; return Math.round((Math.max(...y) - Math.min(...y)) * 100) / 100; },
  ],
  'counting-raindrops': [
    (q) => { const [a, b, e] = grab(q.ask, /of \$\[(-?\d+), (-?\d+)\]\$ is \$t\(x\) \\ge ([\d.]+)/).map(Number), S = new Set(); for (let k = 1; 1 / k >= e; k++) for (let p = a * k; p <= b * k; p++) S.add((p / k).toFixed(9)); return S.size; },
    (q) => { const [e, s] = grab(q.ask, /t\(x\) < (\\frac\{1\}\{\d\})\$ whenever \$\\left\|x - (.*?)\\right\|/), x = ev(s); let m = 9; for (let k = 1; 1 / k >= ev(e) - 1e-12; k++) for (let p = 0; p <= 12 * k; p++) m = Math.min(m, Math.abs(x - p / k)); return m; },
    (q) => { const [f, g] = grab(q.ask, /f\(x\) = (.*?)\$ for rational \$x\$, and \$f\(x\) = (.*?)\$ for irr/); return range(41, (i) => i - 20).filter((x) => ev(f, { x }) === ev(g, { x })); },
  ],
  'monotone-functions-that-jump': [
    (q) => { const [u, w] = grab(q.ask, /f\(0\) = (-?\d+)\$ and \$f\(1\) = (-?\d+)\$/).map(Number), size = ev(grab(q.ask, /size (?:at least|more than) \$(.*?)\$\?/)[0]), x = (w - u) / size; return /at least/.test(q.ask) ? Math.floor(x + 1e-9) : Math.ceil(x - 1e-9) - 1; },
    (q) => { const [w, s, at] = grab(q.ask, /sum of \$(.*?)\$ over all \$n \\ge 1\$ with \$(.*?) \\le x\$\. Find \$f\\left\((.*?)\\right\)/), sum = (x) => range(60, (i) => i + 1).reduce((t, n) => t + (ev(s, { n }) <= x ? ev(w, { n }) : 0), 0), x = ev(at); return [sum(x + 1e-9), sum(x + 1e-9) - sum(x - 1e-9)]; },
  ],
  'discontinuity-proofs': [PROOF, PROOF],
  'one-delta-for-all': [
    (q) => { const [on, f] = grab(q.ask, /in \$(.*?)\$, for \$f\(x\) = (.*?)\$\?/), [a, b] = domain(on), h = 1e-6 * (b - a); let m = 0; for (let i = 0; i < 4000; i++) { const x = a + ((b - a - h) * i) / 3999; m = Math.max(m, Math.abs(ev(f, { x: x + h }) - ev(f, { x })) / h); } return Math.abs(m - q.answer) < 2e-4 * m + 1e-5 ? q.answer : m; },
    (q) => { const [f, on, e] = grab(q.ask, /f\(x\) = (.*?)\$ on \$(.*?)\$\..*< ([\d.]+)\$ for all/), [a, b] = domain(on), g = (x) => ev(f, { x }); return edge((d) => spread(g, a, b, d) >= +e, b - a); },
    (q) => { const [f] = grab(q.ask, /for \$f\(x\) = (.*?)\$\?/), g = (x) => ev(f.replace(/\\left|\\right/g, ''), { x }), slope = (at, s) => { const u = (h) => Math.abs(g(at + s * h) - g(at)); const [h, k] = /cos/.test(f) || at ? [1e-4, 1e-5] : [1e-60, 1e-90]; return Math.log(u(h) / u(k)) / Math.log(h / k) || 9; }; return close(q, Math.min(1, slope(0, 1), slope(1, -1) || 9), 0.02); },
  ],
  'where-one-delta-fails': [
    (q) => code(q, UNI),
    (q, right) => { const [f] = grab(q.ask, /f\(x\) = (.*?)\$ on/), lim = (t) => { const [x, y] = grab(math(t)[0], /x_n = (.*?),\\ y_n = (.*)$/), n = /e\^x/.test(f) ? 600 : 3000, a = ev(x, { n }), b = ev(y, { n }); return Math.abs(a - b) < 0.02 && Math.abs(ev(f, { x: a }) - ev(f, { x: b })) > 0.3; }; assert.deepEqual(q.options.map(lim), q.options.map((o) => o === right)); return right; },
    (q) => code(q, (t) => side(math(t)[0], 1) !== null || /log x\$/.test(t) && /^\$\d*x/.test(t)),
  ],
  'uniform-continuity-proofs': [PROOF, PROOF],
  'the-missing-hypothesis': [(q) => code(q, MISS)],
  'continuity-theorems': [PROOF, PROOF],
};
