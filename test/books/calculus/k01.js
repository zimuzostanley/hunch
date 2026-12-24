// Checks for the skills that open the last seven lessons. Areas are added up from pieces, forces are balanced or stepped,
// orders of a series are really carried out, and fluxes are integrated over a curved surface of another shape.
import { diff, fun, get, gl, maths, near, parse, quad, rk4, run, val } from './kit.js';
import { assert, only, table } from './dkit.js';
import { comps, pd, seq } from './gkit.js';

const { PI, abs, cosh, exp, hypot, log, max, min, sqrt } = Math;
const N = (s, re) => get(s, re).map(Number);
/** Adds f(x) over n thin steps from a to b, taking the middle of each. */
const add = (f, a, b, n = 4000) => { const w = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * w); return s * w; };
/** The area of a tile or ring, counted out as thin arcs that are cut into short chords. */
const tile = (a, b, angle = 2 * PI) => add((x) => { const n = 400, t = angle / n; return n * 2 * x * Math.sin(t / 2); }, a, b, 400);

// ---------- Fading areas: the signal itself is integrated, or solved for by steps
const fade = (f, s) => quad((t) => f(t) * exp(-s * t), 0, Infinity);

// ---------- Chains: links of equal length, each hanging at the slope that balances what is below it
/** Follows a chain from its lowest point for the length s; w N per metre, level pull H. Gives [across, up, pull at the end]. */
const follow = (w, H, s, n = 4000) => { let x = 0, y = 0; const d = s / n; for (let i = 0; i < n; i++) { const up = w * (i + 0.5) * d, T = hypot(H, up); x += (d * H) / T; y += (d * up) / T; } return [x, y, hypot(H, w * s)]; };

// ---------- The same terms in another order
/** Carries out the recipe: positive terms until the total is above T, negative ones until it is below. pos(k), neg(k) from k = 0. */
const recipe = (pos, neg, T, n) => { let s = 0, i = 0, j = 0, up = true; const runs = [0], tot = []; for (let k = 0; k < n; k++) { if (up) s += pos(i++); else s -= neg(j++); runs[runs.length - 1]++; tot.push(s); if (up ? s > T : s < T) { up = !up; runs.push(0); } } return { runs, tot }; };

// ---------- Surfaces and rims
/** Work of F once round the loop at(t), t from 0 to 2 pi. */
const round = (F, at) => gl((t) => { const p = at(t), h = 1e-4, a = at(t + h), b = at(t - h), f = F(...p); return f.reduce((s, x, i) => s + (x * (a[i] - b[i])) / (2 * h), 0); }, 0, 2 * PI, 8);
/** Flux of G through the surface S(u, v), with the normal S_u x S_v. */
const flux = (G, S, [a, b], [c, d], n = 4) => gl((u) => gl((v) => { const h = 1e-4, A = S(u + h, v).map((x, i) => (x - S(u - h, v)[i]) / (2 * h)), B = S(u, v + h).map((x, i) => (x - S(u, v - h)[i]) / (2 * h)), g = G(...S(u, v)); return g[0] * (A[1] * B[2] - A[2] * B[1]) + g[1] * (A[2] * B[0] - A[0] * B[2]) + g[2] * (A[0] * B[1] - A[1] * B[0]); }, c, d, n), a, b, n);
const field = (s) => { const t = comps(s).map(parse); assert.equal(t.length, 3); return (x, y, z) => t.map((p) => run(p, { x, y, z })); };

export default { new: {
  'rings-and-strips': [
    (q) => { const [a, b] = N(q.ask, /from \$r = (\d+)\$ to \$r = (\d+)\$/); return { near: add((x) => 2 * PI * x, a, b) / PI, tol: 1e-9 }; },
    (q) => { const R = N(q.ask, /sides of (\d+) cm/)[0], area = (L) => tile(0, R, L / R), m = q.ask.match(/covers ([\d.]+) cm²/); return { near: m ? Number(m[1]) / area(1) : area(N(q.ask, /edge of (\d+) cm/)[0]), tol: 1e-4 }; },
    // The roll is wound turn by turn: every turn is as long as the circle through its middle.
    (q, [x]) => { const [a, b] = N(q.ask, /radius (\d+) cm until the roll has a radius of (\d+) cm/), m = q.ask.match(/A band ([\d.]+) mm/), t = m ? Number(m[1]) : x, n = Math.round(((b - a) * 10) / t); let L = 0; for (let i = 0; i < n; i++) L += 2 * PI * (a + ((i + 0.5) * t) / 10); assert.ok(near(n * t, (b - a) * 10)); const K = L / 100 / PI; return m ? { near: K, tol: 1e-9 } : near(K, Number(q.ask.match(/is \$([\d.]*)\\pi\$ metres/)[1] || 1), 1e-9); },
    (q, [n]) => { const [R] = N(q.ask, /radius (\d+) cm/), [e] = N(q.ask, /than \$([\d.]+)\\pi/), k0 = /outer rim/.test(q.ask) ? 1 : 0, off = (n) => { let s = 0; for (let k = 0; k < n; k++) s += (2 * (k + k0) * R * R) / n / n; return abs(s - R * R); }; return n < 2 || (off(n) < e && off(n - 1) >= e - 1e-9); },
    (q) => { const K = Number(q.claim.match(/area \$(\d*)\\pi/)[1] || 1), r = q.claim.match(/radius (\d+)(?: and (\d+))?/), [a, b] = r[2] ? [Number(r[1]), Number(r[2])] : [0, Number(r[1])]; return near(tile(a, b), K * PI, 1e-4) && near(val(maths(q.lines[5]).at(-1).split(' = ')[0]), K * PI, 1e-9) && seq(q, [/^Cut/, /^The thin ring/, /^Stand/, /same two totals/, /tends to 0/, /^The region under/]); },
  ],
  'fading-areas': [
    (q) => { const [, f] = [0, maths(q.ask).find((m) => /^f\(t\) = [^\\]/.test(m)).slice(7)], s = N(q.ask, /\$F\((\d+)\)\$/)[0]; return { near: fade(fun(f, 't'), s), tol: 1e-6 }; },
    // Found from the signal alone: how fast its largest size grows far out.
    (q) => { const f = fun(maths(q.ask)[0].slice(7), 't'), size = (t) => { let m = 0; for (let i = 0; i < 40; i++) m = max(m, abs(f(t + i * 0.05))); return log(m); }, g = (size(60) - size(30)) / 30; assert.ok(abs(g - Math.round(g)) < 0.35, `${g}`); return Math.round(g); },
    // A signal with this start and this area is built, and the area for its slope is measured.
    (q) => { const s = N(q.ask, /e\^\{-(\d+)t\}/)[0], [p] = N(q.ask, /f\(0\) = (-?\d+)/), m = q.ask.match(/f'\(0\) = (-?\d+)/), F = N(q.ask, /dt = (-?[\d.]+)\$/)[0], basis = [(t) => exp(-t), (t) => t * exp(-t), (t) => t * t * exp(-t)], S = basis.map((f) => fade(f, s));
      let c; if (m) { const c0 = p, c1 = Number(m[1]) + p; c = [c0, c1, (F - c0 * S[0] - c1 * S[1]) / S[2]]; } else c = [p, (F - p * S[0]) / S[1], 0]; const f = (t) => c.reduce((a, k, i) => a + k * basis[i](t), 0), h = 1e-3, g = m ? (t) => (f(t + h) - 2 * f(t) + f(t - h)) / h / h : (t) => (f(t + h) - f(t - h)) / 2 / h; return { near: fade(g, s), tol: 1e-4 }; },
    (q) => { const [law, y0] = get(q.ask, /obeys \$(.*?)\$ and starts at \$y\(0\) = (-?\d+)\$/), s = N(q.ask, /\$Y\((\d+)\) = /)[0], [l, b] = law.split(' = '), a = val(l.replace("y' + ", ''), { y: 1 }); let S = 0; const y = rk4((t, [u, A]) => [Number(b) - a * u, u * exp(-s * t)], [Number(y0), 0], 0, 40, 8000); S = y[1]; return { near: S, tol: 1e-6 }; },
    (q, [A, B]) => { const F = fun(maths(q.ask)[1], 's'), f = maths(q.ask)[3].slice(7).replace('A', `(${A})`).replace('B', `(${B})`), g = fun(f.replace(/\)e/g, ') e'), 't'); return [12, 15].every((s) => near(fade(g, s), F(s), 1e-6)); },
    (q) => { const [c, m, s] = [...get(q.ask, /\\frac\{(.*?)\}\{s\^2 \+ (\d+)\}/), get(q.ask, /t\\,f\(t\)e\^\{-(\d*)t\}/)[0] || 1], w = sqrt(Number(m)), k = c.includes('s') ? Number(c.replace('s', '') || 1) : Number(c), f = c.includes('s') ? (t) => k * Math.cos(w * t) : (t) => (k / w) * Math.sin(w * t), T = 45 / s; return { near: gl((t) => t * f(t) * exp(-s * t), 0, T, 160), tol: 1e-6 }; },
    // Tried on a signal that keeps to the bound.
    (q) => { const [p] = N(q.claim, /f\(0\) = (-?\d+)/), a = Number(get(q.claim, /every \$s > (\d+)\$/)[0]), [M] = N(q.claim, /\\le (\d+)/), [sg, k] = get(q.claim, /= sF\(s\) ([+-]) (\d+)\$/), f = (t) => p * exp(a * t) * Math.cos(3 * t); assert.ok(abs(p) <= M); /* not a + 1: for a = 9 both sides are 0 there */ return [a + 1.3, a + 2.6].every((s) => near(fade((t) => diff(f, t), s), s * fade(f, s) + (sg === '+' ? 1 : -1) * k, 1e-4)) && seq(q, [/^Stop at a wall/, /lower end/, /upper end its/, /drops out/, /^So the bracket/]); },
  ],
  'hanging-by-its-weight': [
    (q) => { const [w, H, s] = N(q.ask, /weighs (\d+) N .* sideways with (\d+) N.* following it (\d+) m/), e = 1e-4, a = follow(w, H, s - e, 20), b = follow(w, H, s + e, 20); const up = w * s, i = up / H; assert.ok(b[1] > a[1]); return i; },
    (q) => { const [w, s, T] = N(q.ask, /weighs (\d+) N .* it (\d+) m long .*?(\d+) N/), back = /How strong is the pull at the lowest/.test(q.ask); if (!back) return { near: follow(w, T, s, 10)[2], tol: 1e-9 }; let lo = 0, hi = T; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (follow(w, m, s, 1)[2] < T) lo = m; else hi = m; } return { near: lo, tol: 1e-7 }; },
    // Straight bits of cable between hangers: at each the upward pull grows by the piece of road below.
    (q) => { const [w, H, x] = N(q.ask, /weighs (\d+) kN .* with (\d+) kN\. .* cable (\d+) m further/), n = 2000, d = x / n; let y = 0, up = 0; for (let i = 0; i < n; i++) { up += (w * d) / (i ? 1 : 2); y += (up / H) * d; } return { near: y, tol: 1e-6 }; },
    (q) => { const A = N(q.ask, /\\frac\{1\}\{(\d+)\}/)[0], m = val(get(q.ask, /where it is \$(.*?)\$/)[0]), s = m * A, e = 1e-3 * A, a = follow(1, A, s - e, 6000), b = follow(1, A, s + e, 6000); return { near: (2 * e) / A / (b[0] - a[0]), tol: 1e-4 }; },
    (q) => { const [L, d, w] = N(q.ask, /cable (\d+) m long .* is (\d+) m lower .* weighs (\d+) N/); let lo = 1e-3, hi = 1e7; for (let i = 0; i < 70; i++) { const H = sqrt(lo * hi); if (follow(w, H, L / 2, 1500)[1] > d) lo = H; else hi = H; } return { near: lo, tol: 1e-3 }; },
    (q, [h, s]) => { const [w, H, T] = N(q.ask, /weighs (\d+) N .* with (\d+) N .* with (\d+) N/), e = follow(w, H, s); return near(e[2], T, 1e-9) && near(e[1], h, 1e-5); },
    (q, [K]) => { const A = N(q.ask, /y = (\d+)\\cosh/)[0], x = A * log(K), y = (t) => A * cosh(t / A), m = q.ask.match(/(gone|climbed) (\d+) m|chain is \$(.*?)\$/); if (m[1] === 'gone') return near(gl((t) => hypot(1, diff(y, t)), 0, x, 6), Number(m[2]), 1e-6); if (m[1]) return near(y(x) - y(0), Number(m[2]), 1e-7); return near(diff(y, x), val(m[3]), 1e-6); },
    (q) => { const [w, H, a] = N(q.claim, /weighs (\d+) N .* pull is (\d+) N.*y = (\d+)\\cosh/); return [0.4, 1.3].every((k) => { const [x, y] = follow(w, H, k * a, 20000); return near(y, a * cosh(x / a) - a, 1e-5); }) && seq(q, [/^Look at the piece/, /^The pull points/, /^A step/, /^Separate/, /^Integrate this/]); },
  ],
  'another-order': [
    (q) => { const [c] = N(q.ask, /\$(\d+)\\left/), [T] = N(q.ask, /reach the sum ([\d.]+)\./), { runs } = recipe((k) => c / (2 * k + 1), (k) => c / (2 * k + 2), T, 40); assert.equal(runs[1], 1); table(q).rows.forEach(([n, s]) => { let t = 0; for (let k = 0; k < n; k++) t += c / (2 * k + 1); assert.ok(abs(t - Number(s)) < 0.0051); }); return [runs[0], runs[2]]; },
    // Terms tend to 0, and neither kind has a finite total: seen from how the sums from n to 2n behave.
    (q) => only(q, (o) => { const m = maths(o)[0], body = m.replace(/^\\sum_\{n=1\}\^\{\\infty\} /, ''), alt = body.startsWith('(-1)^n'), f = fun(body.replace('(-1)^n', ''), 'n'), block = (n) => { let s = 0; for (let k = n; k < 2 * n; k++) s += f(k); return s; }; const small = f(1e9) < 0.05 * f(1), grows = block(16384) > 0.985 * block(4096); return alt && small && grows; }),
    (q) => { const m = maths(q.ask)[0].replace(' + \\dots', ''), t = m.split(/ (?=[+-] )/).map((x) => val(x.replace(/^\+ /, '').replace(/^- /, '-'))), k = t[1] / t[0]; assert.ok(k < 0 && t.every((x, i) => near(x, t[0] * k ** i, 1e-9))); let s = 0; const keep = /exceed/.test(q.ask) ? max : min; for (let i = 0; i < 3000; i++) s += keep(0, t[0] * k ** i); return { near: s, tol: 1e-7 }; },
    // The recipe is run for 4,000 terms. After each crossing the largest crossing term still to come, this one included, is the bound.
    (q) => { const [, T] = [0, Number(get(q.ask, /aims at ([−\d.]+):/)[0].replace('−', '-'))], [c, m] = N(q.ask, /at most \$\\frac\{(\d+)\}\{(\d+)\}\$/), M = m / c, { runs, tot } = recipe((k) => c / (2 * k + 1), (k) => c / (2 * k + 2), T, 4000), at = []; runs.slice(0, -1).reduce((n, x) => { at.push(n + x - 1); return n + x; }, 0); const term = at.map((i) => tot[i] - (i ? tot[i - 1] : 0));
      table(q).rows.forEach(([n, x], i) => { const [t, b = 1] = x.replace('−', '-').split('/').map(Number); assert.ok(near(t / b, term[i], 1e-9) && Number(n) === at[i] + 1); }); const bound = term.map((_, k) => max(...term.slice(k).map(abs))), k = bound.findIndex((x) => x <= 1 / M + 1e-9); assert.ok(tot.slice(at[k]).every((x) => abs(x - T) <= 1 / M + 1e-9)); return at[k] + 1; },
    (q) => { const [T] = N(q.claim, /sum (?:−)?(\d+)\.$/), sign = /sum −/.test(q.claim) ? -1 : 1, f = fun(maths(q.claim)[0].replace(/^.*\(-1\)\^\{n-1\}/, ''), 'n'); const grows = (from) => { const B = (n) => { let s = 0; for (let k = 0; k < n; k++) s += f(from + 2 * (n + k)); return s; }; return B(8192) > 0.98 * B(2048); }; assert.ok(grows(1) && grows(2) && f(1e9) < 0.05 * f(1));
      // From far along the series the recipe is carried out for a small aim, where the misses must be as small as the terms.
      const aim = sign * T * 1e-3, { tot, runs } = recipe((k) => f(2 * k + 1), (k) => f(2 * k + 2), aim, 4000), late = tot.slice(2000); if (runs.length > 100) assert.ok(late.every((x) => abs(x - aim) < abs(tot[0] - aim) + f(1))); return seq(q, [/^The positive terms/, /recipe never gets stuck/, /exactly once/, /^The term that crosses/, /^The crossing terms/]); },
    (q, [K]) => { const [c] = N(q.ask, /\$(\d+)\\left/), how = (w) => { const m = q.ask.match(new RegExp(`the first (\\d+ )?${w} term`)); return Number(m[1] ?? 1); }, p = how('positive'), n = how('negative'), total = (R) => { let s = 0; for (let k = 0; k < p * R; k++) s += c / (2 * k + 1); for (let k = 1; k <= n * R; k++) s -= c / (2 * k); return s; }, m = maths(q.ask).at(-2).replace('\\ln K', '') || 1; const a = total(2000), b = total(4000); return near(2 * b - a, Number(m) * log(K), 1e-5); },
  ],
  'the-extra-r': [
    (q) => { const [a, b, c, d, t] = N(q.ask, /from (\d+) cm to (\d+) cm from the centre, another from (\d+) cm to (\d+) cm\. .* of (\d+)°/), w = (t * PI) / 180; return { near: tile(c, d, w) / tile(a, b, w), tol: 1e-6 }; },
    (q) => { const [a, b, d, r, side] = get(q.ask, /from (\d+) mm to (\d+) mm .* \$dr = (\d+)\$ and with \$r = (\d+)\$ at its (inner|outer)/), w = 1e-3, true_ = tile(Number(a), Number(b), w), est = r * d * w; assert.equal(Number(b) - a, Number(d)); assert.equal(r, side === 'inner' ? a : b); return { near: abs(est - true_) / true_, tol: 1e-5 }; },
    (q) => { const [R] = N(q.ask, /radius (\d+) cm/), m = q.ask.match(/between (\d+) and (\d+) cm|less than (\d+) cm/), [a, b] = m[3] ? [0, Number(m[3])] : [Number(m[1]), Number(m[2])]; return { near: tile(a, b) / tile(0, R), tol: 1e-9 }; },
    // Seeds on a fine square grid over the bed, column by column.
    (q) => { const m = q.ask.match(/between (\d+) m and (\d+) m|radius (\d+) m/), [a, b] = m[3] ? [0, Number(m[3])] : [Number(m[1]), Number(m[2])], disc = (R, f) => (R ? 4 * quad((x) => quad((y) => f(hypot(x, y)), 0, sqrt(R * R - x * x), 1 / 12), 0, R, 1 / 12) : 0), over = (f) => disc(b, f) - disc(a, f); return { near: over((x) => x) / over(() => 1), tol: 1e-5 }; },
    (q) => { const [R] = N(q.ask, /radius (\d+)\./), dens = (x) => { const h = 1e-3; return (2 * h) / R / tile(x - h, x + h); }, [x, y] = /How many times/.test(q.ask) ? N(q.ask, /distance (\d+) as at the distance (\d+)/) : N(q.ask, /distance (\d+), divided by that at the distance (\d+)/); return { near: dens(x) / dens(y), tol: 1e-6 }; },
    (q) => { const f = get(q.claim, /\\iint_D (.*?)\\,dA/)[0], [a, b, g] = get(q.claim, /\\int_\{(\d+)\}\^\{(\d+)\} (.*) \\cdot r\\,dr/), F = parse(f), H = parse(g.replace(/\\theta/g, 't')), at = [[1.3, 0.4], [2.1, 2.5], [0.7, 4]]; assert.ok(at.every(([r, t]) => near(run(F, { x: r * Math.cos(t), y: r * Math.sin(t) }), run(H, { r, t }), 1e-9))); const m = q.claim.match(/radius (\d+)(?: and (\d+))?/); assert.deepEqual([a, b], m[2] ? [m[1], m[2]] : ['0', m[1]]); return seq(q, [/^Cut/, /^The full ring/, /^Work this out/, /^At the middle/, /^All these terms/, /^Let the tiles/]); },
  ],
  'same-rim': [
    (q) => { const c = table(q).rows.flatMap((x) => x.slice(1)).map((x) => (x === '?' ? null : Number(x.replace('−', '-')))), rim = Number(get(q.ask, /whole net gives ([−\d]+)\./)[0].replace('−', '-')); assert.equal(c.filter((x) => x === null).length, 1); return rim - c.reduce((a, b) => a + (b ?? 0), 0); },
    // A vaulted net over the rectangle, with the normals turned inwards.
    (q) => { const v = comps(get(q.ask, /velocity \$(.*?)\$/)[0]).map(Number), [h, L, W] = N(q.ask, /hoops (\d+) m .* rectangle (\d+) m by (\d+) m/), S = (x, y) => [x, y, h * Math.sin((PI * x) / L) * Math.sin((PI * y) / W)]; return { near: -flux(() => v, S, [0, L], [0, W]), tol: 1e-6 }; },
    // Two nets in one square loop, flat and sagging, for each flow.
    (q) => only(q, (o) => { const G = field(maths(o)[0]), net = (k) => flux(G, (x, y) => [x + 0.3, y + 0.2, k * (x - x * x) * (y - y * y) * (1 + x)], [0, 1], [0, 1], 2); return near(net(0), net(3), 1e-5); }),
    // A field with the stated work round both rims: a turning flow whose strength changes on the way up.
    (q) => { const num = (re) => Number(get(q.ask, re)[0].replace('−', '-')), low = q.ask.match(/lower rim is ([−\d]+)/), up = q.ask.match(/upper rim (?:is )?([−\d]+)/), wall = (A, B) => { const g = (z) => (A + (B - A) * z) / (2 * PI), F = (x, y, z) => [-y * g(z), x * g(z), 0], curl = (...p) => [pd((...w) => F(...w)[2], 1, p) - pd((...w) => F(...w)[1], 2, p), pd((...w) => F(...w)[0], 2, p) - pd((...w) => F(...w)[2], 0, p), pd((...w) => F(...w)[1], 0, p) - pd((...w) => F(...w)[0], 1, p)]; assert.ok(near(round((x, y) => F(x, y, 0), (t) => [Math.cos(t), Math.sin(t), 0]), A, 1e-5)); return flux(curl, (t, z) => [Math.cos(t), Math.sin(t), z], [0, 2 * PI], [0, 1], 3); }, k = wall(1, 0), l = wall(0, 1);
      const A = low && Number(low[1].replace('−', '-')), B = up && Number(up[1].replace('−', '-')); if (/What is the flux/.test(q.ask)) return { near: A * k + B * l, tol: 1e-5 }; const F = num(/wall is ([−\d]+)/); return { near: /What is the work once round the upper/.test(q.ask) ? (F - A * k) / l : (F - B * l) / k, tol: 1e-5 }; },
    // The flux itself, through a paraboloid with this rim and this top.
    (q) => { const F = field(maths(q.ask)[0].replace('\\mathbf F = ', '')), [top, R2, h] = N(q.ask, /top at \$z = (\d+)\$ has the circle \$x\^2 \+ y\^2 = (\d+)\$ in the plane \$z = (\d+)\$/), R = sqrt(R2), curl = (...p) => [pd((...w) => F(...w)[2], 1, p) - pd((...w) => F(...w)[1], 2, p), pd((...w) => F(...w)[0], 2, p) - pd((...w) => F(...w)[2], 0, p), pd((...w) => F(...w)[1], 0, p) - pd((...w) => F(...w)[0], 1, p)];
      const w = round(F, (t) => [R * Math.cos(t), R * Math.sin(t), h]) / PI, small = R <= 2; if (small) assert.ok(near(flux(curl, (s, t) => [s * Math.cos(t), s * Math.sin(t), h + (top - h) * (1 - (s / R) ** 2)], [0, R], [0, 2 * PI], 4) / PI, w, 1e-3), 'flux and work'); return { near: w, tol: 1e-4 }; },
    // The work is walked: x and y go round the shadow, z lies on the bowl, and the plane is checked along the way.
    (q) => { const plane = parse(get(q.ask, /plane \$z = (.*?)\$/)[0]), F = field(get(q.ask, /\\mathbf F = (.*?)\$/)[0]), P = (x, y) => run(plane, { x, y }), c = P(0, 0), p = P(1, 0) - c, s = P(0, 1) - c; let R = 0; { let lo = 0, hi = 50; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2, x = p / 2 + m, y = s / 2; if (x * x + y * y < P(x, y)) lo = m; else hi = m; } R = lo; } const at = (t) => { const x = p / 2 + R * Math.cos(t), y = s / 2 + R * Math.sin(t); return [x, y, x * x + y * y]; }; assert.ok([0.3, 2, 4.4].every((t) => near(at(t)[2], P(...at(t)), 1e-7))); return { near: round(F, at) / PI, tol: 1e-5 }; },
  ],
} };