// A moving picture for a sum, worked out from the sum itself.
// plan(q) reads the question and returns what to draw, with `ans` worked out
// from the drawing alone (the tests compare it with the real answer), or null
// when a picture wouldn't help. draw(g, w, h, t, p) paints it, t from 0 to 1.
import { exact, fmt as f } from './easy.js';

const BLUE = '#58c4dd', GOLD = '#ffd866', GREEN = '#83c167', RED = '#fc6255', PINK = '#f49ac1', ON = '#f4f3ee', DIM = 'rgba(244,243,238,.62)', FAINT = 'rgba(244,243,238,.26)';
const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a / gcd(a, b)) * b, sum = (l) => l.reduce((a, b) => a + b, 0), tidy = (x) => Math.round(x * 1e8) / 1e8, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const N = (s) => Number(String(s).replace(/[,£]/g, '').replace('−', '-')), show = (x) => exact(tidy(x), 1e-6);
/** 786 is 700 + 80 + 6, and 8.3 is 8 + 0.3. */
const parts = (n) => { const out = []; let left = tidy(n); for (let p = 10 ** Math.floor(Math.log10(n)); left > 1e-9 && p > 1e-4; p /= 10) { const v = tidy(Math.floor(left / p + 1e-9) * p); if (v) { out.push(v); left = tidy(left - v); } } return out; };
/** The round number just above or below, if n is close to one: 98 is 100 − 2. */
const near = (n, by = 0.034) => { if (n % 1) return null; for (const r of [1000, 100, 10]) { const R = Math.round(n / r) * r, d = n - R; if (R && d && Math.abs(d) <= 3 && Math.abs(d) / R <= by) return [R, d]; } return null; };

// ---------- Reading the sum
const NUM = '(£?[\\d,]*\\.?\\d+)', F = '\\$?\\\\dfrac\\{(\\d+|\\?)\\}\\{(\\d+|\\?)\\}\\$?';
const re = (s) => new RegExp(s.replace(/#/g, NUM).replace(/@/g, F));
function times(a, b, q) {
  const id = q.skill, whole = [5, 25, 50, 125].includes(b) && /times5|quarters/.test(id) ? { 5: [10, 2], 25: [100, 4], 50: [100, 2], 125: [1000, 8] }[b] : null;
  if (whole) return { kind: 'slices', a, big: whole[0], n: whole[1], ans: (a * whole[0]) / whole[1] };
  if (id === 'mental/halve' && b % 2 === 0) return { kind: 'stack', a, b, ans: 2 * a * (b / 2) };
  if (id === 'diffsq') { const m = (a + b) / 2, d = Math.abs(a - b) / 2; return { kind: 'corner', m, d, ans: m * m - d * d }; }
  const via = /^Go through ([\d,]+)/.exec(q.steps?.[0] ?? ''), by = via ? [N(via[1]), b - N(via[1])] : id === 'mental/nearly' || id === 'times9' || id === 'times11' ? near(b, 0.11) : null;
  if (by) return { kind: 'area', A: [a], B: by, ans: a * (by[0] + by[1]) };
  const one = Math.min(a, b) < 10 && a % 1 === 0 && b % 1 === 0, A = one ? [Math.min(a, b)] : a % 1 || b % 1 ? parts(a) : [a], B = parts(one ? Math.max(a, b) : b);
  return { kind: 'area', A, B, ans: tidy(sum(A) * sum(B)) };
}
const pct = (p, whole, more) => ({ kind: 'bar', p, whole, ans: tidy((p * whole) / 100), ...more });
const cols = (values, more) => ({ kind: 'columns', values, ans: values.at(-1), ...more });
const READ = [
  [/^mental\/string$|^mental\/decimals$/, re('^#(?: \\+ #)+$'), (m, q) => { const l = q.ask.split(' + ').map(N); if (!q.ask.includes('£')) return { kind: 'line', at: l[0], jumps: l.slice(1), ans: tidy(sum(l)) }; const up = l.map(Math.ceil), over = tidy(sum(l) - sum(up)); return { kind: 'line', at: up[0], jumps: over ? [...up.slice(1), over] : up.slice(1), money: true, ans: tidy(sum(up) + over) }; }],
  [/^mental\/change$/, re('^# − #$'), ([, a, b]) => { const to = N(a), from = N(b), next = Math.ceil(from), jumps = [tidy(next - from), to - next].filter(Boolean); return { kind: 'line', at: from, jumps, money: true, gap: true, ans: tidy(sum(jumps)) }; }],
  [/add$/, re('^# \\+ #$'), ([, a, b]) => { const n = near(N(b)), jumps = n && n[1] < 0 ? n : parts(N(b)); return { kind: 'line', at: N(a), jumps, ans: N(a) + sum(jumps) }; }],
  [/take$/, re('^# − #$'), ([, a, b]) => { const to = N(a), stops = [N(b)]; for (const u of [10, 100, 1000]) { const x = Math.ceil(stops.at(-1) / u) * u; if (x > stops.at(-1) && x < to) stops.push(x); } if (stops.at(-1) < to) stops.push(to); const jumps = stops.slice(1).map((x, i) => x - stops[i]); return { kind: 'line', at: N(b), jumps, gap: true, ans: sum(jumps) }; }],
  [/./, re('^# × #$'), ([, a, b], q) => times(N(a), N(b), q)],
  [/square/, /^(\d+)²$/, ([, a]) => ({ kind: 'area', A: parts(N(a)), B: parts(N(a)), ans: sum(parts(N(a))) ** 2 })],
  [/^div8$/, re('^# ÷ 8$'), ([, a]) => ({ kind: 'halves', n: N(a), ans: N(a) / 8 })],
  [/share|divide/, re('^# ÷ #$'), ([, a, b]) => { const w = N(a) / N(b); return w % 1 ? null : { kind: 'area', A: [N(b)], B: parts(w), deal: N(a), ans: sum(parts(w)) }; }],
  [/^swappct$/, re('^#% of #$'), ([, p, n]) => pct(N(n), N(p), { note: `${f(N(p))}% of ${f(N(n))} is the same as ${f(N(n))}% of ${f(N(p))}` })],
  [/^pctoff$/, re('^# with #% off$'), ([, n, p]) => pct(100 - N(p), N(n), { off: true })],
  [/./, re('^#% of #$'), ([, p, n]) => pct(N(p), N(n), { chunks: true })],
  [/^part$/, re('^(\\d+)/(\\d+) of #$'), ([, a, b, n]) => ({ kind: 'bar', cuts: N(b), lit: N(a), whole: N(n), ans: (N(n) / N(b)) * N(a) })],
  [/as-percent/, /^(\d+)\/(\d+) as a percentage/, ([, a, b]) => ({ kind: 'bar', cuts: N(b), lit: N(a), whole: 100, unit: '%', ans: (100 / N(b)) * N(a) })],
  [/what-percent/, re('^# is what percentage of #\\?'), ([, a, n]) => ({ ...pct((N(a) / N(n)) * 100, N(n)), ask: 'p', ans: (N(a) / N(n)) * 100 })],
  [/whole-from/, re('^# is #% of what'), ([, a, p]) => ({ ...pct(N(p), (N(a) / N(p)) * 100), ask: 'whole', ans: (N(a) / N(p)) * 100 })],
  [/plus-pct/, re('^# (plus|less) #%'), ([, n, way, p]) => pct(100 + (way === 'plus' ? 1 : -1) * N(p), N(n), { off: way === 'less' })],
  [/moved/, re('^From # to #\\.'), ([, a, b]) => ({ ...pct((N(b) / N(a)) * 100, N(a)), ask: 'change', off: N(b) < N(a), ans: (N(b) / N(a)) * 100 - 100 })],
  [/^before$/, re('^After #% off, .* costs #\\.'), ([, p, v]) => ({ ...pct(100 - N(p), (N(v) / (100 - N(p))) * 100, { off: true }), ask: 'whole', ans: (N(v) / (100 - N(p))) * 100 })],
  [/^before$/, re('went up #% to #\\.'), ([, p, v]) => ({ ...pct(100 + N(p), (N(v) / (100 + N(p))) * 100), ask: 'whole', ans: (N(v) / (100 + N(p))) * 100 })],
  [/^before$/, re('worth # rises #%, then falls #%'), ([, v, a, b]) => cols([N(v), N(v) * (1 + N(a) / 100), N(v) * (1 + N(a) / 100) * (1 - N(b) / 100)], { under: ['start', `+${a}%`, `−${b}%`] })],
  [/chained/, /goes ((?:[\d.]+% (?:up|down)(?:, then )?)+)/, ([, s]) => { const v = [100], under = ['100']; for (const [, p, way] of s.matchAll(/([\d.]+)% (up|down)/g)) { v.push(v.at(-1) * (1 + ((way === 'up' ? 1 : -1) * p) / 100)); under.push(`${way === 'up' ? '+' : '−'}${p}%`); } return { ...cols(v, { under, from: 100 }), ans: v.at(-1) - 100 }; }],
  [/undo-loss/, re('falls #%'), ([, p]) => ({ ...cols([100, 100 - N(p), 100], { under: ['start', `−${p}%`, 'back'], from: 100, last: `+${show((100 / (100 - N(p)) - 1) * 100)}%` }), ans: (100 / (100 - N(p)) - 1) * 100 })],
  [/years|on-top/, re('^# at #% a year.* (\\d) years'), ([, v, p, n], q) => { const l = [N(v)]; for (let i = 0; i < n; i++) l.push(l.at(-1) * (1 + N(p) / 100)); const top = q.skill.endsWith('on-top'); return { ...cols(l, { money: true, simple: (N(v) * N(p)) / 100, under: l.map((_, i) => (i ? `year ${i}` : 'now')) }), top, ans: top ? l.at(-1) - N(v) - (n * N(v) * N(p)) / 100 : l.at(-1) }; }],
  [/more-often/, re('^# grows #% a month.* after (\\d) months'), ([, v, p, n]) => { const l = [N(v)]; for (let i = 0; i < n; i++) l.push(l.at(-1) * (1 + N(p) / 100)); return cols(l, { money: true, simple: (N(v) * N(p)) / 100, under: l.map((_, i) => (i ? `month ${i}` : 'now')) }); }],
  [/more-often/, re('^Interest of #% is added every (half year|quarter)'), ([, p, often]) => { const l = [100]; for (let i = 0; i < (often === 'quarter' ? 4 : 2); i++) l.push(l.at(-1) * (1 + N(p) / 100)); return { ...cols(l, { from: 100, simple: N(p), under: l.map((_, i) => (i ? `+${p}%` : 'start')) }), ans: l.at(-1) - 100 }; }],
  [/worth-now/, re('grows #% a year.*have # in (a|\\d) years?'), ([, p, v, n]) => { const l = [N(v)]; for (let i = 0; i < (n === 'a' ? 1 : N(n)); i++) l.unshift(l[0] / (1 + N(p) / 100)); return { ...cols(l, { money: true, back: true, under: l.map((_, i) => (i ? `year ${i}` : 'today')) }), ans: l[0] }; }],
  [/^double$/, re('^# (\\w+) double every # (\\w+)\\. How many after #'), ([, v, , e, unit, t]) => { const l = [N(v)], k = N(t) / N(e); if (k > 6) return null; for (let i = 0; i < k; i++) l.push(l.at(-1) * 2); return cols(l, { under: l.map((_, i) => String(i * N(e))), axis: unit }); }],
  [/simplify/, re('^Put @ in'), ([, n, d]) => { const g = gcd(N(n), N(d)); return { kind: 'strips', rows: [[N(n), N(d)], [N(n) / g, N(d) / g]], same: true, ans: [N(n) / g, N(d) / g] }; }],
  [/missing/, re('^@ = @$'), ([, a, b, c, d]) => { const top = c === '?', n = top ? (N(a) * N(d)) / N(b) : N(c), m = top ? N(d) : (N(b) * N(c)) / N(a); return { kind: 'strips', rows: [[N(a), N(b)], [n, m]], same: true, ans: top ? n : m }; }],
  [/from-decimal/, /^Write (0\.\d+) as/, ([, x]) => { const b = 10 ** (x.length - 2), a = Math.round(N(x) * b), g = gcd(a, b); return { kind: 'strips', rows: [[a, b], [a / g, b / g]], same: true, ans: [a / g, b / g] }; }],
  [/frac-add|frac-take/, re('^@ (\\+|-) @$'), ([, a, b, s, c, d]) => ({ kind: 'strips', rows: [[N(a), N(b)], [N(c), N(d)]], op: s, ans: N(a) / N(b) + (s === '+' ? 1 : -1) * (N(c) / N(d)) })],
  [/frac-order/, re('^@ (\\+|-) @ \\\\times @$'), ([, a, b, s, c, d, e, g]) => ({ kind: 'strips', rows: [[N(a), N(b)], [N(c) * N(e), N(d) * N(g)]], op: s, ans: N(a) / N(b) + ((s === '+' ? 1 : -1) * (N(c) * N(e))) / (N(d) * N(g)) })],
  [/frac-times/, re('^@ \\\\times @$'), ([, a, b, c, d]) => ({ kind: 'cross', a: N(a), b: N(b), c: N(c), d: N(d), ans: (N(a) * N(c)) / (N(b) * N(d)) })],
  [/frac-divide/, re('^@ \\\\div @$'), ([, a, b, c, d]) => ({ kind: 'fits', a: N(a), b: N(b), c: N(c), d: N(d), ans: N(a) / N(b) / (N(c) / N(d)) })],
  [/biggest/, /./, (_, q) => { const rows = q.options.map((o) => /\{(\d+)\}\{(\d+)\}/.exec(o)?.slice(1).map(Number)); return rows.every(Boolean) ? { kind: 'strips', rows, best: true, ans: rows.reduce((b, r, i) => (r[0] / r[1] > rows[b][0] / rows[b][1] ? i : b), 0) } : null; }],
  [/^gcd$/, /^gcd\((\d+), (\d+)\)$/, ([, a, b]) => { const sq = []; let x = 0, y = 0, w = Math.max(a, b), k = Math.min(a, b); while (w && k) { if (w >= k) { sq.push([x, y, k]); x += k; w -= k; } else { sq.push([x, y, w]); y += w; k -= w; } } return sq.length > 40 ? null : { kind: 'tiles', w: Math.max(a, b), k: Math.min(a, b), sq, ans: sq.at(-1)[2] }; }],
  // Word problems
  [/^chase$/, re('leaves at # km/h.* # hours? later at # km/h'), ([, a, l, b]) => { const t = (N(a) * N(l)) / (N(b) - N(a)), T = N(l) + t; return { kind: 'motion', T, D: N(a) * T, lines: [[[0, 0], [T, N(a) * T]], [[N(l), 0], [T, N(a) * T]]], names: ['lorry', 'car'], from: N(l), unit: 'h', ans: T - N(l) }; }],
  [/^bird$/, re('trains # km apart.* at # and # km/h.* at # km/h'), ([, D, a, b, v]) => { const T = N(D) / (N(a) + N(b)), zig = [[0, 0]]; let t = 0, x = 0, way = 1; for (let i = 0; i < 14 && T - t > T / 400; i++) { const dt = way > 0 ? (N(D) - N(b) * t - x) / (N(v) + N(b)) : (x - N(a) * t) / (N(v) + N(a)); t += dt; x += way * dt * N(v); zig.push([t, x]); way = -way; } return { kind: 'motion', T, D: N(D), lines: [[[0, 0], [T, N(a) * T]], [[0, N(D)], [T, N(a) * T]], zig], names: ['train', 'train', 'bird'], unit: 'h', ans: N(v) * T }; }],
  [/^speed$/, re('out at # km/h and come back .* at # km/h'), ([, a, b]) => { const D = lcm(N(a), N(b)), x = D / N(a), y = D / N(b); return { kind: 'motion', T: x + y, D, lines: [[[0, 0], [x, D], [x + y, 0]]], names: [''], legs: [`${x} h`, `${y} h`], unit: 'h', ans: (2 * D) / (x + y) }; }],
  [/^average$/, re('^One team has # people averaging # points\\. Another has # averaging #'), ([, n, a, m, b]) => { const v = [...Array(N(n)).fill(N(a)), ...Array(N(m)).fill(N(b))]; return v.length > 16 ? null : { kind: 'level', v, split: N(n), ans: sum(v) / v.length }; }],
  [/^average$/, re('^Your average over # tests is #\\..* make it #\\?'), ([, n, a, b]) => { const v = [...Array(N(n)).fill(N(a)), (N(n) + 1) * N(b) - N(n) * N(a)]; return v.length > 16 ? null : { kind: 'level', v, split: N(n), last: true, ans: v.at(-1) }; }],
  [/^mix$/, re('^Mix # L of #% juice with # L of #%'), ([, m, a, n, b]) => ({ kind: 'lever', a: N(a), m: N(m), b: N(b), n: N(n), ans: (N(a) * N(m) + N(b) * N(n)) / (N(m) + N(n)) })],
  [/^count$/, /^(\d+) people all shake hands/, ([, n]) => (N(n) > 14 ? null : { kind: 'shake', n: N(n), ans: (N(n) * (N(n) - 1)) / 2 })],
  [/^clock$/, /at (\d+):(\d+)\?/, ([, h, m]) => { const a = (N(h) % 12) * 30 + N(m) / 2, b = N(m) * 6, d = Math.abs(a - b); return { kind: 'clock', a, b, ans: Math.min(d, 360 - d) }; }],
  [/^paths$/, /go (\d+) blocks? north and (\d+) east/, ([, n, e]) => { const c = []; for (let y = 0; y <= N(n); y++) { c.push([]); for (let x = 0; x <= N(e); x++) c[y].push(x && y ? c[y - 1][x] + c[y][x - 1] : 1); } return N(n) > 7 || N(e) > 8 ? null : { kind: 'streets', c, ans: c.at(-1).at(-1) }; }],
  [/^meet$/, re('every # seconds, the other every #'), ([, a, b]) => { const T = lcm(N(a), N(b)); return T / Math.min(N(a), N(b)) > 45 ? null : { kind: 'beats', a: N(a), b: N(b), T, ans: T }; }],
  [/^root$/, /^√([\d,]+)$/, ([, n]) => { const x = Math.round(Math.sqrt(N(n))), k = Math.floor(x / 10) * 10; return { kind: 'gnomon', n: N(n), k, x: x - k, ans: k + (x - k) }; }],
  [/roots$/, /^√([\d,]+), to within/, ([, n]) => { const k = Math.round(Math.sqrt(N(n))); return { kind: 'gnomon', n: N(n), k, x: (N(n) - k * k) / (2 * k), rough: true, ans: k + (N(n) - k * k) / (2 * k) }; }],
  [/^mod$/, /^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) mod (\d+)$/, ([, a, e, m]) => { const n = Number([...e].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')), l = []; let x = N(a) % N(m); while (!l.includes(x) && l.length < 14) { l.push(x); x = (x * N(a)) % N(m); } return x !== l[0] || l.length < 2 || l.length > 12 ? null : { kind: 'cycle', a: N(a), n, l, ans: l[(n - 1) % l.length] }; }],
  [/^together$/, re('fills a bath in # minutes, another in #\\.'), ([, a, b]) => { const T = 1 / (1 / N(a) + 1 / N(b)); return { kind: 'meet', a: T / N(a), T, names: [`${a}-minute tap`, `${b}-minute tap`], says: `They meet after ${show(T)} minutes`, ans: T }; }],
  [/^together$/, re('^(\\w+) and (\\w+) finish a job together in # hours\\. .* alone takes #\\.'), ([, x, y, t, a]) => { const p = N(t) / N(a); return { kind: 'meet', a: p, T: N(t), names: [x, y], says: `In ${t} hours ${y} did ${ratio((N(a) - N(t)) / gcd(N(a), N(t)), N(a) / gcd(N(a), N(t)))} of the job`, ans: N(t) / (1 - p) }; }],
  [/^doors$/, /^([\d,]+) doors/, ([, n]) => ({ kind: 'doors', n: N(n), ans: Math.floor(Math.sqrt(N(n))) })],
  [/^share$/, /share (\d+) identical coins between (\d+) people, if someone may get none/, ([, n, k]) => { let c = 1; for (let i = 1; i < N(k); i++) c = (c * (N(n) + i)) / i; return N(n) + N(k) > 17 ? null : { kind: 'coins', n: N(n), k: N(k), ans: Math.round(c) }; }],
  [/^squares$/, /in an? (\d+) × \1 grid/, ([, n]) => ({ kind: 'windows', n: N(n), ans: sum(Array.from({ length: N(n) }, (_, i) => (i + 1) ** 2)) })],
  [/rule72/, re('^Money grows #% a year\\..*years does it take'), ([, p]) => ({ ...cols([1, 2], { under: ['now', `${show(72 / N(p))} years`], times: true }), ans: 72 / N(p) })],
  [/rule72/, re('^Prices doubled in # years'), ([, y]) => ({ ...cols([1, 2], { under: ['now', `${y} years`], times: true }), ans: 72 / N(y) })],
  [/rule72/, re('^Money grows #% a year for # years'), ([, p, y]) => { const d = 72 / N(p), k = N(y) / d; if (k % 1 || k > 5) return null; const l = Array.from({ length: k + 1 }, (_, i) => 2 ** i); return cols(l, { under: l.map((_, i) => (i ? `${show(i * d)} years` : 'now')), times: true }); }],
  [/part-years/, re('^Something grew #% in (\\d) years.*What was the rate'), ([, p, n]) => { const g = (1 + N(p) / 100) ** (1 / N(n)), l = Array.from({ length: N(n) + 1 }, (_, i) => 100 * g ** i); return { ...cols(l, { under: l.map((_, i) => (i ? `year ${i}` : 'start')), axis: `Each step multiplies by ${show(g)}` }), ans: (g - 1) * 100 }; }],
  [/part-years/, re('^Something grew #% in 3 years.*first 2 years'), ([, p]) => { const g = Math.cbrt(1 + N(p) / 100), l = [0, 1, 2, 3].map((i) => 100 * g ** i); return { ...cols(l, { under: ['start', 'year 1', 'year 2', 'year 3'], axis: `Each step multiplies by ${show(g)}`, hot: 2 }), ans: l[2] - 100 }; }],
  [/part-years/, re('^A fund grows #% a year.*half a year'), ([, p]) => { const g = Math.sqrt(1 + N(p) / 100); return { ...cols([100, 100 * g, 100 * g * g], { under: ['start', 'half a year', 'a year'], axis: `Each half year multiplies by ${show(g)}`, hot: 1 }), ans: (g - 1) * 100 }; }],
  [/part-years/, re('^# grows #% a year.*after 1\\.5 years'), ([, v, p]) => { const g = Math.sqrt(1 + N(p) / 100), l = [0, 1, 2, 3].map((i) => N(v) * g ** i); return cols(l, { money: true, under: ['now', '½ year', '1 year', '1½ years'].map((x) => x.replace('½', '.5').replace('1.5', '1.5').replace(/^\.5/, '0.5')), axis: `Each half year multiplies by ${show(g)}` }); }],
  [/mixed/, /^(\d+)\\dfrac\{(\d+)\}\{(\d+)\} (\+|-) (\d+)\\dfrac\{(\d+)\}\{(\d+)\}$/, ([, w, a, b, s, v, c, d]) => { const k = s === '+' ? 1 : -1, rest = N(a) / N(b) + (k * N(c)) / N(d), whole = N(w) + k * N(v); return rest <= 1e-9 ? null : { kind: 'strips', rows: [[N(a), N(b)], [N(c), N(d)]], op: s, whole, ans: whole + rest }; }],
];
/** What to draw for this problem, or null. */
export function plan(q) {
  if (typeof q.ask !== 'string') return null;
  const ask = q.ask.replace(/^\$(.*)\$$/, (all, x) => (x.includes('$') ? all : x));
  for (const [id, form, make] of READ) if (id.test(q.skill)) { const m = form.exec(ask); if (m) return make(m, { ...q, ask }); }
  return null;
}

// ---------- Drawing it
const part = (t, i, n, over = 0.35) => { const w = 1 / (n - (n - 1) * over), x = clamp((t - i * w * (1 - over)) / w); return x * x * (3 - 2 * x); };
const font = (g, s) => { g.font = `${s}px KaTeX_Main, serif`; };
/** Text centred on x, kept inside the picture and shrunk to a width if there is one. */
function put(g, s, x, y, c = ON, { size = 16, fit = 0, w = 0, alpha = 1, pad = false } = {}) {
  let k = size; font(g, k); let n = g.measureText(s).width; if (fit && n > fit) { k = Math.max(9, (k * fit) / n); font(g, k); n = g.measureText(s).width; }
  const at = w ? clamp(x - n / 2, 3, Math.max(3, w - n - 3)) : x - n / 2; g.globalAlpha = alpha; if (pad) { g.fillStyle = '#0e1116'; g.fillRect(at - 3, y - k * 0.62, n + 6, k * 1.24); } g.fillStyle = c; g.textBaseline = 'middle'; g.fillText(s, at, y); g.textBaseline = 'alphabetic'; g.globalAlpha = 1; return n;
}
const box = (g, x, y, w, h, c, alpha = 0.3, edge = true) => { if (w <= 0 || h <= 0) return; g.globalAlpha = alpha; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; if (edge) { g.strokeStyle = c; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); } };
const line = (g, a, b, c = ON, w = 2, dash = []) => { g.beginPath(); g.setLineDash(dash); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
const spot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
const ratio = (n, d) => (d === 1 ? String(n) : `${n}/${d}`);
/** Lengths that keep their order but leave the small ones room for a label. */
const share = (l, room, least) => { const v = l.map((x) => Math.abs(x) ** 0.45), k = sum(v), low = v.map((x) => (x / k) * room < least), left = room - least * low.filter(Boolean).length, rest = sum(v.filter((_, i) => !low[i])); return left <= 0 ? v.map(() => room / l.length) : v.map((x, i) => (low[i] ? least : (x / rest) * left)); };
const total = (l) => l.map((x, i) => (i ? `${x < 0 ? '−' : '+'} ${show(Math.abs(x))}` : show(x))).join(' ');

const DRAW = {
  // One number up the side, the other along the top in easy pieces.
  area(g, w, h, t, { A, B, deal, ans }) {
    const L = 48, T = 30, W = w - L - 6, H = h - T - 40, xs = share(B, W, 40), ys = share(A, H, 30), n = A.length * B.length; let y = T, i = 0;
    A.forEach((a, r) => { let x = L; put(g, show(a), L / 2 - 2, y + ys[r] / 2, BLUE, { fit: L - 8 }); B.forEach((b, c) => { const k = part(t, i++, n), hue = b < 0 ? RED : GOLD; if (!r) put(g, `${b < 0 ? '−' : ''}${show(Math.abs(b))}`, x + xs[c] / 2, T / 2 + 2, b < 0 ? RED : deal ? GREEN : GOLD, { fit: xs[c] - 4, alpha: deal ? k : 1 }); box(g, x, y, xs[c], ys[r], b < 0 ? RED : FAINT, 0.05); box(g, x, y, xs[c] * k, ys[r], hue, b < 0 ? 0.22 : 0.24); if (k > 0.5) put(g, `${b < 0 ? '−' : ''}${show(Math.abs(a * b))}`, x + xs[c] / 2, y + ys[r] / 2, ON, { size: 18, fit: xs[c] - 6, alpha: (k - 0.5) * 2 }); x += xs[c]; }); y += ys[r]; });
    if (t > 0.9) put(g, deal ? `${total(B)} = ${show(ans)}` : n > 4 ? `All ${n} pieces make ${show(ans)}` : `${total(A.flatMap((a) => B.map((b) => a * b)))} = ${show(ans)}`, w / 2, h - 15, GREEN, { fit: w - 8, size: 18, alpha: (t - 0.9) * 10 });
  },
  // Five is half of ten: cut the ten up and keep one piece.
  slices(g, w, h, t, { a, big, n, ans }) {
    const T = 26, H = h - T - 40, L = 56, W = w - L - 6; put(g, show(a), L + W / 2, 13, GOLD); put(g, show(big), L / 2 - 2, T + H / 2, BLUE);
    for (let i = 0; i < n; i++) { const go = part(t, 1, 2); box(g, L, T + (i * H) / n, W, H / n, i ? FAINT : GOLD, i ? 0.16 * (1 - go) + 0.02 : 0.24); }
    if (t < 0.5) put(g, `${show(a)} × ${show(big)} = ${show(a * big)}`, L + W / 2, T + H / 2, ON, { size: 18, pad: true }); else put(g, show(ans), L + W / 2, T + H / n / 2, ON, { size: Math.min(20, H / n), alpha: t * 2 - 1 });
    put(g, `${show(a * big)} ÷ ${n} = ${show(ans)}`, w / 2, h - 15, GREEN, { size: 18, alpha: clamp(t * 4 - 3) });
  },
  // Halve one side, double the other: the bottom half slides up beside the top.
  stack(g, w, h, t, { a, b, ans }) {
    const W = (w - 70) / 2, H = clamp(((b / 2) * W) / a, 34, (h - 84) / 2), L = (w - 2 * W) / 2 + 14, T = 34, k = part(t, 1, 3, 0), up = part(t, 0, 3, 0);
    const go = clamp(t * 1.6 - 0.35), e = go * go * (3 - 2 * go), right = clamp(e * 2 - 0) , rise = clamp(e * 2 - 1); box(g, L, T, W, H, GOLD, 0.24); box(g, L + W * right, T + H * (1 - rise), W, H, BLUE, 0.24);
    const done = rise >= 1; put(g, show(done ? 2 * a : a), L + (done ? W : W / 2), T - 14, GOLD, { size: 17 }); put(g, show(done ? b / 2 : b), L - 18, T + (done ? H / 2 : H), BLUE, { size: 17 });
    if (up && !k) line(g, [L - 6, T + H], [L + W + 6, T + H], ON, 1.5, [5, 5]);
    put(g, `${show(2 * a)} × ${show(b / 2)} = ${show(ans)}`, w / 2, h - 15, GREEN, { size: 18, alpha: clamp(t * 5 - 4) });
  },
  // 18 × 22 is 20 × 20 with a 2 × 2 corner missing.
  corner(g, w, h, t, { m, d, ans }) {
    const s = Math.min((h - 74) / (m + 0.01), (w - 90) / (m + d)), D = Math.max(d * s, 13), M = m * s, L = (w - M - D) / 2 + 8, T = 28, go = clamp(t * 1.7 - 0.4), e = go * go * (3 - 2 * go), H = M - D;
    box(g, L, T, M, H, GOLD, 0.24); g.save(); const cx = L + M + D / 2, cy = T + H / 2, tx = L + (M - D) / 2, ty = T + H + D / 2, x = cx + (tx - cx) * e, y = cy + (ty - cy) * e; g.translate(x, y); g.rotate((e * Math.PI) / 2); box(g, -D / 2, -H / 2, D, H, BLUE, 0.3); g.restore();
    if (e >= 1) { g.setLineDash([4, 4]); box(g, L + M - D, T + H, D, D, RED, 0.12); g.setLineDash([]); put(g, `${show(m)} × ${show(m)}`, L + M / 2, T + H / 2, ON, { size: 19 }); put(g, `${show(d)} × ${show(d)} missing`, L + M + 6 + 48, T + H + D / 2, RED, { size: 14, w }); } else { put(g, show(m + d), L + (M + D) / 2, 14, GOLD); put(g, show(m - d), L - 18, T + H / 2, GOLD, { w }); }
    put(g, `${show(m * m)} − ${show(d * d)} = ${show(ans)}`, w / 2, h - 13, GREEN, { size: 18, alpha: clamp(t * 5 - 4) });
  },
  halves(g, w, h, t, { n }) {
    const H = (h - 20) / 4; for (let i = 0; i < 4; i++) { const k = part(t, i, 4), W = ((w - 90) / 2 ** i) * k, y = 8 + i * H; if (!k) continue; box(g, 6, y, W, H - 12, i === 3 ? GREEN : GOLD, 0.26); if (i < 3) line(g, [6 + W / 2, y], [6 + W / 2, y + H - 12], ON, 1.5, [4, 4]); put(g, show(n / 2 ** i), 6 + W + 40, y + H / 2 - 6, i === 3 ? GREEN : ON, { size: 18, w, alpha: k }); }
  },
  // Jumps along a number line. A long jump out and a short one back beats lots of small ones.
  line(g, w, h, t, { at, jumps, money, gap, ans }) {
    const stops = [at]; jumps.forEach((j) => stops.push(tidy(stops.at(-1) + j))); const say = (x) => (money ? `£${x % 1 ? x.toFixed(2) : show(x)}` : show(x)), order = [...new Set(stops)].sort((a, b) => a - b), gaps = share(order.slice(1).map((x, i) => x - order[i]), w - 64, Math.min(58, (w - 64) / Math.max(1, order.length - 1))), xs = new Map(); let x = 32; order.forEach((v, i) => { xs.set(v, x); x += gaps[i] ?? 0; });
    const Y = h * 0.62, high = Y - 34; line(g, [8, Y], [w - 8, Y], DIM, 1.5);
    jumps.forEach((j, i) => { const k = part(t, i, jumps.length, 0.1), a = xs.get(stops[i]), b = xs.get(stops[i + 1]); if (!k) return; const wide = Math.abs(b - a), top = Math.min(high, 26 + wide * 0.4), back = j < 0 && jumps.some((z) => z > 0), hue = back || (j > 0 && jumps[0] < 0) ? RED : gap ? GREEN : GOLD, mid = (a + b) / 2; g.beginPath(); const S = 30; for (let s = 0; s <= S * k; s++) { const u = s / S, px = a + (b - a) * u, py = Y - 4 * u * (1 - u) * top; s ? g.lineTo(px, py) : g.moveTo(px, py); } g.strokeStyle = hue; g.lineWidth = 3; g.stroke(); if (k > 0.6) put(g, `${j < 0 ? '−' : '+'}${say(Math.abs(j))}`, mid, Y - top - 13, hue, { size: 16, w, pad: true, alpha: (k - 0.6) * 2.5 }); });
    let last = -1e9, low = false; order.forEach((v) => { const i = stops.lastIndexOf(v), k = i ? part(t, i - 1, jumps.length, 0.1) : 1, end = !gap && i === stops.length - 1, px = xs.get(v); if (k < 0.95) return; font(g, 16); const n = g.measureText(say(v)).width; low = px - n / 2 < last + 4 && !low; last = px + n / 2; spot(g, px, Y, end ? 6 : 4.5, end ? GREEN : ON); put(g, say(v), px, Y + 21 + (low ? 20 : 0), end ? GREEN : ON, { size: end ? 18 : 16, w }); });
    if (gap && t > 0.9) put(g, `${jumps.map(say).join(' + ')} = ${say(ans)}`, w / 2, h - 14, GREEN, { size: 18 });
  },
  // A whole, its hundred percent, and the bit you want.
  bar(g, w, h, t, p) {
    const top = p.p ? Math.max(100, p.p) : 100, L = 12, W = w - 24, Y = h * 0.38, H = Math.min(54, h * 0.26), X = (x) => L + (x / top) * W, k = part(t, 0, 2, 0.2), z = part(t, 1, 2, 0.2), lit = p.p ?? (100 * p.lit) / p.cuts, V = (x) => show(Math.round(x * 100) / 100), unit = p.unit ?? '', on = p.ask ?? 'part', worth = (p.whole * lit) / 100;
    box(g, X(0), Y, X(100) - X(0), H, DIM, 0.06); const pieces = p.chunks && lit <= 100 ? parts(lit).flatMap((c) => (c > 5 && c < 10 ? [5, tidy(c - 5)] : [c])) : lit > 100 ? [100, lit - 100] : [lit]; let from = 0;
    pieces.forEach((c, i) => { box(g, X(from), Y, (X(from + c) - X(from)) * part(k, i, pieces.length), H, [GOLD, BLUE, PINK, GOLD][i % 4], 0.3); if (pieces.length > 1 && p.chunks && z && X(c) - L > 8 * V((p.whole * c) / 100).length) put(g, V((p.whole * c) / 100), X(from + c / 2), Y + H / 2, ON, { size: 16, fit: Math.max(14, X(from + c) - X(from) - 4), alpha: z }); from += c; });
    const cuts = p.cuts ?? 10; for (let i = 1; i < cuts && cuts <= 60; i++) line(g, [X((100 * i) / cuts), Y], [X((100 * i) / cuts), Y + H], p.cuts ? FAINT : 'rgba(244,243,238,.14)', 1);
    if (p.off) { g.setLineDash([5, 4]); box(g, X(lit), Y, X(100) - X(lit), H, RED, 0.1 * k); g.setLineDash([]); put(g, `−${V(100 - lit)}%`, (X(lit) + X(100)) / 2, Y + H / 2, RED, { fit: Math.max(18, X(100) - X(lit) - 4), alpha: k }); }
    if (lit > 100) line(g, [X(100), Y - 6], [X(100), Y + H + 6], ON, 2);
    const small = p.cuts && p.cuts <= 24 && !unit; if (small) put(g, V(p.whole / p.cuts), X(50 / p.cuts), Y + H / 2, ON, { size: 15, fit: X(100 / p.cuts) - L - 2, alpha: k });
    // Percent above, amounts below. Two labels that would touch are pushed apart.
    const above = p.cuts && !unit ? [[lit, `${p.lit}/${p.cuts}`, on === 'p'], [100, `${p.cuts}/${p.cuts}`]] : unit ? [[lit, `${p.lit}/${p.cuts}`], [100, 'whole']] : [[lit, `${V(lit)}%`, on === 'p'], [100, '100%']], below = [[lit, `${V(worth)}${unit}`, on === 'part'], [100, `${V(p.whole)}${unit}`, on === 'whole']];
    for (const [row, y] of [[above, Y - 16], [below, Y + H + 18]]) { font(g, 18); const l = row.filter(([x], i) => i === 0 || Math.abs(x - lit) > 1e-9).map(([x, s, hot]) => ({ s, hot, x: X(x), n: g.measureText(s).width })); l.sort((a, b) => a.x - b.x); l.forEach((o) => { o.l = clamp(o.x - o.n / 2, 2, w - o.n - 2); }); if (l[1] && l[0].l + l[0].n + 10 > l[1].l) l[0].l = l[1].l - 10 - l[0].n; l.forEach((o) => put(g, o.s, o.l + o.n / 2, y, o.hot ? GREEN : ON, { size: 18, alpha: o.hot ? z : 1 })); }
    const note = p.note ?? (on === 'change' ? `${lit > 100 ? '+' : '−'}${V(Math.abs(lit - 100))}%` : p.chunks && pieces.length > 1 ? `${pieces.map((c) => V((p.whole * c) / 100)).join(' + ')} = ${V(worth)}` : small && p.lit > 1 ? `${p.lit} × ${V(p.whole / p.cuts)} = ${V(worth)}` : on === 'whole' ? `${V(worth)} ÷ ${V(lit)} × 100 = ${V(p.whole)}` : ''); put(g, note, w / 2, h - 18, on === 'change' || !p.note ? GREEN : DIM, { size: 17, fit: w - 10, alpha: z });
  },
  // Growth: each column carries the one before it, and what was added on top.
  columns(g, w, h, t, p) {
    const { values, under, money, simple, from, last, back, top, axis, ans } = p;
    const n = values.length, H = h - 84, most = Math.max(...values), floor = simple ? values[0] - (most - values[0]) * 0.9 : 0, low = Math.max(0, floor), Y = (v) => 34 + H - (H * (v - low)) / (most - low), W = Math.min(76, (w - 16) / n - 14), X = (i) => w / 2 + (i - (n - 1) / 2) * ((w - 16) / n), say = (v) => `${money ? '£' : p.times ? '×' : ''}${show(Math.round(v * 100) / 100)}`;
    line(g, [6, 34 + H], [w - 6, 34 + H], DIM, 1.5);
    values.forEach((v, i) => { const j = back ? n - 1 - i : i, k = part(t, j, n); if (!k) return; const x = X(i) - W / 2, base = i ? values[i - 1] : v, hot = p.hot !== undefined ? i === p.hot : back ? i === 0 : i === n - 1; const y = Y(Math.min(v, base)); box(g, x, y, W, 34 + H - y, BLUE, 0.24);
      if (v > base) { const plain = simple ? Math.min(simple * 1, v - base) : v - base, y1 = Y(base + plain * k); box(g, x, y1, W, Y(base) - y1, GOLD, 0.34); if (simple && v - base - plain > 1e-9) { const y2 = Y(v); box(g, x, y2, W, y1 - y2, PINK, 0.6 * k); } } else if (v < base) { g.setLineDash([4, 4]); box(g, x, Y(base), W, (Y(v) - Y(base)) * k, RED, 0.12); g.setLineDash([]); }
      put(g, say(v), X(i), Y(Math.max(v, base)) - 13, hot ? GREEN : ON, { size: 16, fit: (w - 16) / n - 4, alpha: k }); put(g, under[i], X(i), 34 + H + 15, DIM, { size: 15, fit: (w - 16) / n - 4 }); });
    const end = axis ?? (last ? `${show(values[1])} needs ${show(100 - values[1])} more, which is ${last}` : simple && values.length > 2 ? `pink is interest on the interest${top ? `: £${show(ans)}` : ''}` : from ? `${ans < 0 ? '−' : '+'}${show(Math.round(Math.abs(ans) * 100) / 100)}% overall` : ''); put(g, end, w / 2, h - 10, last || (from && !simple) ? GREEN : simple && values.length > 2 ? PINK : DIM, { size: 15, fit: w - 8, alpha: axis ? 1 : clamp(t * 4 - 3) });
  },
  // Fractions as strips. Same-sized pieces can be counted together.
  strips(g, w, h, t, { rows, same, op, best, whole, ans }) {
    const L = 62, W = w - L - 8, all = rows.map(([n, d]) => n / d), most = Math.max(1, op === '+' ? sum(all) : 0), X = (v) => L + (v / most) * W, count = rows.length + (op ? 1 : 0), R = (h - 44) / count, H = Math.min(44, R - 10), M = op ? lcm(rows[0][1], rows[1][1]) : 0, two = op ? part(t, 1, 3, 0.1) : 0, name = ([n, d], y, c, a = 1) => put(g, ratio(n, d), L / 2 - 2, y + H / 2, c, { size: 17, fit: L - 8, alpha: a });
    rows.forEach((r, i) => { const [n, d] = r, y = 8 + i * R, k = op ? part(t, 0, 3, 0.1) : part(t, i, rows.length), hue = best && t > 0.9 && i === ans ? GREEN : [GOLD, BLUE, PINK, '#c3a6ff'][i % 4]; if (same && i && !k) return; box(g, X(0), y, X(1) - X(0), H, DIM, 0.05); box(g, X(0), y, (X(n / d) - X(0)) * k, H, hue, 0.32);
      const cut = (m, c, u) => { if ((X(1) - X(0)) / m > 2.6) for (let j = 1; j < m; j++) line(g, [X(j / m), y], [X(j / m), y + H * u], c, 1); }; cut(d, 'rgba(244,243,238,.5)', 1); if (op && two && M !== d) cut(M, FAINT, two);
      if (op && two > 0.5 && M !== d) name([(n * M) / d, M], y, hue); else name(r, y, hue, same && i ? k : 1); });
    if (same && t > 0.8) line(g, [X(all[0]), 2], [X(all[0]), 8 + 2 * R], ON, 1.5, [4, 4]);
    if (best && t > 0.9) line(g, [X(all[ans]), 2], [X(all[ans]), 8 + rows.length * R - 6], GREEN, 1.5, [4, 4]);
    if (op) { const k = part(t, 2, 3, 0.1), y = 8 + 2 * R, [a, b] = all; if (k) { box(g, X(0), y, X(1) - X(0), H, DIM, 0.05); if (op === '+') { box(g, X(0), y, X(a) - X(0), H, GOLD, 0.32); box(g, X(a), y, (X(a + b) - X(a)) * k, H, BLUE, 0.32); if (a + b > 1) line(g, [X(1), y - 6], [X(1), y + H + 6], ON, 2); } else { box(g, X(0), y, X(a - b) - X(0), H, GREEN, 0.34 * k); g.setLineDash([4, 4]); box(g, X(a - b), y, X(a) - X(a - b), H, RED, 0.12 * k); g.setLineDash([]); }
      const [n1, n2] = rows.map(([n, d]) => (n * M) / d), u = op === '+' ? n1 + n2 : n1 - n2, c = gcd(u, M); name([u, M], y, GREEN, k); put(g, `${n1} ${op === '+' ? '+' : '−'} ${n2} = ${u}, out of ${M}${!whole ? (c > 1 ? `, which is ${ratio(u / c, M / c)}` : '') : `. Then ${whole} for the whole numbers`}`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: k }); } }
    else if (same) put(g, `The same length: ${ratio(...rows[0])} = ${ratio(...rows[1])}`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: clamp(t * 5 - 4) });
  },
  // A fraction of a fraction: one shades columns, the other rows.
  cross(g, w, h, t, { a, b, c, d }) {
    const S = Math.min(h - 62, w - 120), L = (w - S) / 2, T = 26, k = part(t, 0, 3, 0.1), z = part(t, 1, 3, 0.1), e = part(t, 2, 3, 0.1); box(g, L, T, S, S, DIM, 0.05); box(g, L, T, (S * a) / b, S * k, GOLD, 0.22, false); box(g, L, T, S * z, (S * c) / d, BLUE, 0.22, false); if (e) box(g, L, T, (S * a) / b, (S * c) / d, GREEN, 0.42 * e);
    for (let i = 1; i < b; i++) line(g, [L + (S * i) / b, T], [L + (S * i) / b, T + S * k], FAINT, 1); for (let i = 1; i < d; i++) line(g, [L, T + (S * i) / d], [L + S * z, T + (S * i) / d], FAINT, 1);
    put(g, ratio(a, b), L + (S * a) / b / 2, 12, GOLD, { size: 17 }); put(g, ratio(c, d), L - 28, T + (S * c) / d / 2, BLUE, { size: 17, alpha: z }); const u = a * c, v = b * d, m = gcd(u, v); put(g, `${a} × ${c} = ${u} pieces out of ${b} × ${d} = ${v}${m > 1 ? `, so ${ratio(u / m, v / m)}` : ''}`, w / 2, h - 14, GREEN, { size: 17, fit: w - 8, alpha: e });
  },
  // Dividing asks how many of the second fit in the first.
  fits(g, w, h, t, { a, b, c, d, ans }) {
    const x = a / b, y = c / d, most = Math.max(x, y), L = 58, W = w - L - 10, H = Math.min(46, h * 0.22), X = (v) => L + (v / most) * W, M = lcm(b, d), k = part(t, 0, 2, 0.1), z = part(t, 1, 2, 0.1), T1 = 22, T2 = T1 + H + 24; box(g, X(0), T1, (X(x) - X(0)) * k, H, GOLD, 0.3); put(g, ratio(a, b), L / 2, T1 + H / 2, GOLD, { size: 17 }); put(g, ratio(c, d), L / 2, T2 + H / 2, BLUE, { size: 17 });
    for (let i = 0; i < Math.ceil(ans - 1e-9) && i < 40; i++) { const from = i * y, to = Math.min(from + y, Math.max(x, y)), full = from + y <= x + 1e-9, at = clamp(z * Math.ceil(ans) - i); if (!at) continue; if (!full) { g.setLineDash([4, 4]); box(g, X(from), T2, X(to) - X(from), H, FAINT, 0.05); g.setLineDash([]); } box(g, X(from), T2, (X(full ? to : x) - X(from)) * at, H, full ? BLUE : PINK, 0.34); if (full && X(y) - X(0) > 14) put(g, String(i + 1), (X(from) + X(to)) / 2, T2 + H / 2, ON, { size: 16, alpha: at }); }
    line(g, [X(x), T1 - 8], [X(x), T2 + H + 8], ON, 1.5, [4, 4]); const u = (a * M) / b, v = (c * M) / d, m = gcd(u, v); put(g, `In pieces of 1/${M}, that’s ${u} ÷ ${v}`, w / 2, T2 + H + 28, DIM, { size: 16, fit: w - 8, alpha: k }); put(g, ans < 1 ? `Only ${ratio(u / m, v / m)} of ${ratio(c, d)} fits` : `${ratio(c, d)} fits ${ratio(u / m, v / m)}${ans % 1 ? `, about ${show(Math.round(ans * 100) / 100)},` : ''} times`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: z });
  },
  // Euclid: cut off the biggest square you can, again and again. The last square size divides both sides.
  tiles(g, w, h, t, { w: a, k: b, sq, ans }) {
    const s = Math.min((w - 70) / a, (h - 60) / b), L = (w - a * s) / 2 + 12, T = 26; put(g, show(a), L + (a * s) / 2, 12); put(g, show(b), L - 22, T + (b * s) / 2, ON, { w }); box(g, L, T, a * s, b * s, DIM, 0.04); const hues = [GOLD, BLUE, PINK, '#c3a6ff']; let c = -1, size = 0; sq.forEach(([x, y, n], i) => { if (n !== size) { size = n; c++; } const k = part(t, i, sq.length, 0.2), hue = n === ans ? GREEN : hues[c % 4]; if (k) { box(g, L + x * s, T + y * s, n * s, n * s, hue, 0.3 * k); if (n * s > 26) put(g, show(n), L + (x + n / 2) * s, T + (y + n / 2) * s, ON, { size: 15, fit: n * s - 4, alpha: k }); } }); put(g, `The last squares are ${show(ans)} wide, so ${show(ans)} divides both`, w / 2, h - 13, GREEN, { size: 16, fit: w - 8, alpha: clamp(t * 5 - 4) });
  },
  // Distance up, time along.
  motion(g, w, h, t, { T, D, lines, names, from, legs, unit, ans }) {
    const L = 14, W = w - 30, top = 16, H = h - 62, P = ([x, y]) => [L + (x / T) * W, top + H - (y / D) * H], hues = [GOLD, BLUE, GREEN]; line(g, [L, top], [L, top + H], DIM, 1.5); line(g, [L, top + H], [L + W, top + H], DIM, 1.5); if (!from && !legs) line(g, P([0, D]), P([T, D]), FAINT, 1);
    lines.forEach((l, i) => { const now = t * T; g.beginPath(); let end = P(l[0]); g.moveTo(...end); for (let j = 1; j < l.length; j++) { const [a, b] = [l[j - 1], l[j]]; if (now <= a[0]) break; const u = Math.min(1, (now - a[0]) / (b[0] - a[0] || 1)); end = P([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); g.lineTo(...end); } g.strokeStyle = hues[i % 3]; g.lineWidth = 3; g.stroke(); if (now >= l[0][0]) spot(g, ...end, 5, hues[i % 3]); });
    const mid = (l, u = 0.5) => P([l[0][0] + (l[1][0] - l[0][0]) * u, l[0][1] + (l[1][1] - l[0][1]) * u]); if (from) { const [x, y] = mid(lines[0], 0.45), [u, v] = mid(lines[1], 0.35); put(g, names[0], x - 24, y - 14, GOLD, { w, pad: true }); put(g, names[1], u + 24, v + 12, BLUE, { w, pad: true }); const y0 = top + H + 6; if (t > 0.9) { line(g, [P([from, 0])[0], y0], [P([T, 0])[0], y0], GREEN, 3); put(g, `${show(ans)} hours after setting off, the lines cross`, w / 2, h - 16, GREEN, { size: 17, fit: w - 8 }); } }
    else if (legs) { put(g, 'out', ...mid(lines[0], 0.4), GOLD, { pad: true }); put(g, 'back', ...P([(lines[0][1][0] + T) / 2, D / 2]), GOLD, { pad: true }); put(g, legs[0], P([lines[0][1][0] / 2, 0])[0], top + H + 14); put(g, legs[1], P([(lines[0][1][0] + T) / 2, 0])[0], top + H + 14); if (t > 0.9) put(g, `If it’s ${show(D)} km away: ${show(2 * D)} km in ${show(T)} hours`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8 }); }
    else if (t > 0.9) put(g, `They meet after ${show(Math.round(T * 100) / 100)} hours, and it flew the whole time`, w / 2, h - 16, GREEN, { size: 17, fit: w - 8 });
  },
  // An average is where the columns level out.
  level(g, w, h, t, { v, split, last, ans }) {
    const mean = sum(v) / v.length, lo = Math.min(...v) - (Math.max(...v) - Math.min(...v)) * 1.2, base = Math.max(0, lo), H = h - 64, Y = (x) => 24 + H - ((x - base) / (Math.max(...v) - base)) * H, W = (w - 60) / v.length, k = last ? 0 : part(t, 1, 2, 0), z = part(t, 0, 2, 0);
    v.forEach((x, i) => { const now = x + (mean - x) * k, hot = last && i === v.length - 1; box(g, 8 + i * W + 3, Y(now), W - 6, 24 + H - Y(now), i < split ? BLUE : GOLD, 0.3 * (hot ? z : 1)); if (!k || last) put(g, show(x), 8 + (i + 0.5) * W, Y(now) - 11, hot ? GREEN : ON, { size: 16, fit: W - 2, alpha: hot ? z : 1 }); });
    if (last || k) { line(g, [4, Y(mean)], [w - 46, Y(mean)], last ? ON : GREEN, 2, [6, 5]); put(g, show(mean), w - 24, Y(mean), last ? ON : GREEN, { size: 18, w }); } put(g, last ? `The last one has to fill the gaps under ${show(mean)}` : `Levelled out: ${show(ans)}`, w / 2, h - 14, last ? DIM : GREEN, { size: 16, fit: w - 8, alpha: last ? z : k });
  },
  // Mixing balances: the heavier side pulls the answer towards it.
  lever(g, w, h, t, { a, m, b, n, ans }) {
    const L = 40, R = w - 40, Y = h * 0.52, X = (p) => L + ((p - a) / (b - a)) * (R - L), k = part(t, 0, 1), big = Math.max(m, n), r = (x) => 12 + 16 * Math.sqrt(x / big), at = X((a + b) / 2 + (ans - (a + b) / 2) * k); line(g, [L, Y], [R, Y], ON, 3); for (const [p, q, c] of [[a, m, GOLD], [b, n, BLUE]]) { spot(g, X(p), Y - r(q), r(q), c); put(g, `${show(q)} L`, X(p), Y - 2 * r(q) - 12, c, { size: 16, w }); put(g, `${show(p)}%`, X(p), Y + 18, c, { size: 17, w }); }
    g.beginPath(); g.moveTo(at, Y + 3); g.lineTo(at - 11, Y + 23); g.lineTo(at + 11, Y + 23); g.fillStyle = GREEN; g.fill(); put(g, `${show(Math.round((k < 1 ? a + ((at - L) / (R - L)) * (b - a) : ans) * 10) / 10)}%`, at, Y + 38, GREEN, { size: 18, w }); put(g, `It balances at ${show(Math.round(ans * 100) / 100)}%, nearer the bigger amount`, w / 2, h - 13, DIM, { size: 16, fit: w - 8, alpha: m === n ? 0 : clamp(t * 5 - 4) });
  },
  // The square you know, and the strip that's left over, bent round two of its sides.
  gnomon(g, w, h, t, { n, k, x, rough, ans }) {
    const T = 26, S = h - T - 40, d = clamp((x / (k + x)) * S, 20, S * 0.4), K = S - d, L = (w - S) / 2, u = part(t, 0, 3, 0.1), v = part(t, 1, 3, 0.1), z = part(t, 2, 3, 0.1), side = rough ? '?' : show(x);
    if (x < 0) { // Just under a square you know: trim a strip off two sides.
      box(g, L, T, S, S, GOLD, 0.24 * u); put(g, show(k), L + S / 2, 13, GOLD); put(g, `${show(k)}² = ${show(k * k)}`, L + (S - 24) / 2, T + (S - 24) / 2, ON, { size: 18, alpha: u }); g.setLineDash([4, 4]); box(g, L + S - 24, T, 24, S * v, RED, 0.25); box(g, L, T + S - 24, (S - 24) * v, 24, RED, 0.25); g.setLineDash([]);
      put(g, `Trim ${show(k * k - n)} off: ${show(k * k - n)} ÷ ${show(2 * k)} is about ${show(Math.round(-x * 100) / 100)}`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: z }); return;
    }
    box(g, L, T, K * u, K, GOLD, 0.24); if (u > 0.6) put(g, `${show(k)}² = ${show(k * k)}`, L + K / 2, T + K / 2, ON, { size: 18, fit: K - 8, alpha: u }); put(g, show(k), L + K / 2, 13, GOLD); put(g, show(k), L - 18, T + K / 2, GOLD, { w });
    if (v) { box(g, L + K, T, d, K * v, BLUE, 0.3); box(g, L, T + K, K * v, d, BLUE, 0.3); box(g, L + K, T + K, d * z, d, PINK, 0.4); put(g, side, L + K + d / 2, 13, BLUE, { alpha: v }); if (rough) { put(g, `${show(k)} × ?`, L + K / 2, T + K + d / 2, ON, { size: 15, alpha: v }); } else put(g, `${show(k)} × ${show(x)} = ${show(k * x)}`, L + K / 2, T + K + d / 2, ON, { size: 15, fit: K - 6, alpha: v }); }
    put(g, rough ? `Two strips share ${show(n - k * k)}: ${show(n - k * k)} ÷ ${show(2 * k)} is about ${show(Math.round(x * 100) / 100)}` : `${show(k * k)} + 2 × ${show(k * x)} + ${show(x * x)} = ${show(n)}`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: z });
  },
  // Powers go round and round when all you keep is the remainder.
  cycle(g, w, h, t, { a, n, l, ans }) {
    const m = l.length, R = (h - 84) / 2, C = [w / 2, R + 24], P = (i, q = R) => [C[0] + q * Math.sin((i * 2 * Math.PI) / m), C[1] - q * Math.cos((i * 2 * Math.PI) / m)], last = (n - 1) % m, go = part(t, 0, 1), laps = Math.min(1, Math.floor((n - 1) / m)), at = go * (laps * m + last); g.beginPath(); g.arc(...C, R, 0, 7); g.strokeStyle = FAINT; g.lineWidth = 2; g.stroke();
    l.forEach((v, i) => { const [x, y] = P(i), hot = i === last && go === 1; spot(g, x, y, 17, '#0e1116'); g.beginPath(); g.arc(x, y, 16, 0, 7); g.strokeStyle = hot ? GREEN : DIM; g.lineWidth = hot ? 3 : 1.5; g.stroke(); put(g, show(v), x, y, hot ? GREEN : ON, { size: 17 }); }); spot(g, ...P(at, R - 26), 5, GOLD);
    put(g, `${m} in a loop`, ...C, DIM, { size: 15, fit: 2 * R - 74 }); put(g, `${n} ÷ ${m} leaves ${n % m || 0}, so it’s number ${last + 1} in the loop: ${ans}`, w / 2, h - 13, GREEN, { size: 16, fit: w - 8, alpha: clamp(t * 5 - 4) });
  },
  // One starts at each end. Where they meet is how much each one did.
  meet(g, w, h, t, { a, names, says }) {
    const L = 12, W = w - 24, Y = h * 0.34, H = Math.min(60, h * 0.28), k = clamp(t * 1.25); box(g, L, Y, W, H, DIM, 0.05); box(g, L, Y, W * a * k, H, GOLD, 0.32); box(g, L + W - W * (1 - a) * k, Y, W * (1 - a) * k, H, BLUE, 0.32); font(g, 16); const n = g.measureText(names[0]).width; put(g, names[0], L + n / 2, Y - 16, GOLD, { w }); const m = g.measureText(names[1]).width; put(g, names[1], w - L - m / 2, Y - 16, BLUE, { w });
    const pct = (x) => { for (let d = 1; d < 400; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return ratio(Math.round(x * d), d); return ''; }, z = clamp(t * 5 - 4); put(g, pct(a), L + (W * a) / 2, Y + H / 2, ON, { size: 18, fit: W * a - 4, alpha: z }); put(g, pct(1 - a), L + W * a + (W * (1 - a)) / 2, Y + H / 2, ON, { size: 18, fit: W * (1 - a) - 4, alpha: z }); put(g, says, w / 2, h - 24, GREEN, { size: 17, fit: w - 8, alpha: z });
  },
  // A door ends open when an odd number of people touch it, and only squares have that.
  doors(g, w, h, t, { n, ans }) {
    const C = 10, R = 4, D = Math.min((w - 20) / C, (h - 50) / R), L = (w - C * D) / 2; for (let i = 1; i <= Math.min(n, C * R); i++) { const x = L + ((i - 1) % C) * D, y = 6 + Math.floor((i - 1) / C) * D, person = 1 + t * 1.02 * C * R; let open = false; for (let p = 1; p <= Math.min(i, person); p++) if (i % p === 0) open = !open; box(g, x + 2, y + 2, D - 4, D - 4, open ? GREEN : FAINT, open ? 0.4 : 0.06); put(g, String(i), x + D / 2, y + D / 2, open ? ON : DIM, { size: Math.min(16, D * 0.5) }); }
    put(g, `Open: 1, 4, 9, 16 … up to ${show(ans)}² = ${show(ans * ans)}`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: clamp(t * 5 - 4) });
  },
  // Every way of sharing is one row of coins with the dividers somewhere in it.
  coins(g, w, h, t, { n, k, ans }) {
    const all = n + k - 1, D = Math.min((w - 16) / all, 34), L = (w - all * D) / 2, shows = [0, 1, 2].map((s) => { const at = new Set(); let v = [7, 3, 11][s]; while (at.size < k - 1) { v = (v * 5 + 3) % 101; at.add(v % all); } return at; }), R = (h - 46) / 3;
    shows.forEach((at, s) => { const z = part(t, s, 3), y = 8 + s * R + R * 0.32; if (!z) return; let run = 0, from = 0; const got = []; for (let i = 0; i <= all; i++) { const x = L + i * D + D / 2; if (i === all || at.has(i)) { got.push([run, (from + i) / 2]); run = 0; from = i + 1; if (i < all) line(g, [x, y - R * 0.3], [x, y + R * 0.3], BLUE, 3); } else { run++; g.globalAlpha = z; spot(g, x, y, D * 0.32, GOLD); g.globalAlpha = 1; } } got.forEach(([v, m]) => put(g, String(v), L + m * D, y + R * 0.46, ON, { size: 15, alpha: z, w })); });
    put(g, `${all} places, ${k - 1} of them dividers: ${show(ans)} ways`, w / 2, h - 13, GREEN, { size: 17, fit: w - 8, alpha: clamp(t * 5 - 4) });
  },
  // Slide a window of each size over the grid and count where it fits.
  windows(g, w, h, t, { n, ans }) {
    const S = Math.min(h - 48, w * 0.5), D = S / n, L = 16, T = 8, now = Math.min(n - 1, Math.floor(t * n)), size = now + 1, fits = n - size + 1, u = t >= 1 ? 0 : t * n - now, i = Math.min(fits * fits - 1, Math.floor(u * fits * fits)); for (let j = 0; j <= n; j++) { line(g, [L, T + j * D], [L + S, T + j * D], FAINT, 1.5); line(g, [L + j * D, T], [L + j * D, T + S], FAINT, 1.5); } box(g, L + (i % fits) * D, T + Math.floor(i / fits) * D, size * D, size * D, GOLD, 0.3);
    const x = L + S + (w - L - S) / 2, H = Math.min(24, S / n); for (let j = 0; j <= now; j++) put(g, `size ${j + 1}: ${(n - j) ** 2}`, x, T + H * (j + 0.5), j === now && t < 1 ? GOLD : ON, { size: Math.min(16, H * 0.8), fit: w - L - S - 8 }); put(g, `${n * n} + … + 4 + 1 = ${show(ans)}`, w / 2, h - 13, GREEN, { size: 17, alpha: clamp(t * 5 - 4) });
  },
  shake(g, w, h, t, { n, ans }) {
    const R = (h - 60) / 2, C = [w / 2, R + 14], at = (i) => [C[0] + R * Math.sin((i * 2 * Math.PI) / n), C[1] - R * Math.cos((i * 2 * Math.PI) / n)]; let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (k++ < t * ans) line(g, at(i), at(j), [GOLD, BLUE, PINK][i % 3], 1.5); for (let i = 0; i < n; i++) spot(g, ...at(i), 6, ON);
    put(g, `${Array.from({ length: Math.min(4, n - 1) }, (_, i) => n - 1 - i).join(' + ')}${n > 5 ? ' + … + 1' : ''} = ${show(ans)}`, w / 2, h - 13, GREEN, { size: 17, alpha: clamp(t * 5 - 4) });
  },
  clock(g, w, h, t, { a, b, ans }) {
    const R = (h - 44) / 2, C = [w / 2, R + 6], P = (d, r) => [C[0] + r * Math.sin((d * Math.PI) / 180), C[1] - r * Math.cos((d * Math.PI) / 180)]; g.beginPath(); g.arc(...C, R, 0, 7); g.strokeStyle = DIM; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 12; i++) line(g, P(i * 30, R - 7), P(i * 30, R), ON, 2);
    let from = a, d = ((b - a + 540) % 360) - 180; const k = part(t, 0, 1); g.beginPath(); g.moveTo(...C); for (let i = 0; i <= 30; i++) g.lineTo(...P(from + (d * k * i) / 30, R * 0.42)); g.closePath(); g.globalAlpha = 0.35; g.fillStyle = GREEN; g.fill(); g.globalAlpha = 1; line(g, C, P(a, R * 0.55), GOLD, 5); line(g, C, P(b, R * 0.85), BLUE, 3); spot(g, ...C, 4, ON); put(g, `Hour hand at ${show(a)}°, minute hand at ${show(b)}°: ${show(ans)}° apart`, w / 2, h - 13, GREEN, { size: 16, fit: w - 8, alpha: k });
  },
  // Every corner is the sum of the two ways into it.
  streets(g, w, h, t, { c, ans }) {
    const rows = c.length, n = c[0].length, s = Math.min((h - 50) / (rows - 1), (w - 60) / (n - 1), 64), sx = Math.min((w - 60) / (n - 1), s * 1.6), L = (w - sx * (n - 1)) / 2, B = 12 + s * (rows - 1), P = (x, y) => [L + x * sx, B - y * s]; for (let y = 0; y < rows; y++) line(g, P(0, y), P(n - 1, y), FAINT, 2); for (let x = 0; x < n; x++) line(g, P(x, 0), P(x, rows - 1), FAINT, 2);
    c.forEach((r, y) => r.forEach((v, x) => { const k = part(t, x + y, rows + n - 1, 0.3); if (k) put(g, show(v), ...P(x, y), v === ans && x === n - 1 && y === rows - 1 ? GREEN : ON, { size: Math.min(17, s * 0.62), alpha: k, pad: true, w }); })); put(g, 'Ways to each corner: add the one below and the one to its left', w / 2, h - 12, DIM, { size: 15, fit: w - 8 });
  },
  beats(g, w, h, t, { a, b, T, ans }) {
    const L = 14, W = w - 28, X = (x) => L + (x / T) * W; [[a, h * 0.3, GOLD], [b, h * 0.55, BLUE]].forEach(([p, y, c]) => { line(g, [L, y], [L + W, y], FAINT, 1.5); for (let k = 0; k * p <= T * t + 1e-9; k++) spot(g, X(k * p), y, k && (k * p) % ans ? Math.min(5, (X(p) - L) / 3) : 7, k * p === T ? GREEN : c); put(g, `every ${show(p)}`, L + 34, y - 18, c, { w }); }); if (t > 0.97) { line(g, [X(T), h * 0.3], [X(T), h * 0.55], GREEN, 2); put(g, `${T / a} × ${show(a)} = ${T / b} × ${show(b)} = ${show(T)}`, w / 2, h - 18, GREEN, { size: 18, fit: w - 8 }); }
  },
};
export const kinds = Object.keys(DRAW);
/** How long it should take, in ms. */
export const long = (p) => ({ area: 900 + 420 * p.A?.length * p.B?.length, line: 700 + 650 * (p.jumps?.length ?? 0), strips: p.op ? 2600 : 1500, cross: 2400, columns: 600 + 500 * (p.values?.length ?? 0), tiles: 2600, motion: 2600, streets: 2600, stack: 2200, corner: 2400, gnomon: 2600, cycle: 2600, meet: 2000, doors: 4200, coins: 2600, windows: 4000 })[p.kind] ?? 1800;
export function draw(g, w, h, t, p) { DRAW[p.kind](g, w, h, t, p); }
