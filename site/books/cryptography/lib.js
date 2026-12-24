// Helpers shared by the cryptography book and its deeper parts.
import { choices, choose, fmt, gcd, int, lcm, mod, pick, round, sample, shuffle } from '../kit.js';
export { choices, choose, fmt, gcd, int, lcm, mod, pick, round, sample, shuffle };

// ---------- Number theory
export const pw = (a, k, m) => { let r = 1 % m, b = mod(a, m); for (; k > 0; k = Math.floor(k / 2)) { if (k % 2) r = (r * b) % m; b = (b * b) % m; } return r; };
export const nz = (r, m) => (r() < 0.5 ? -1 : 1) * int(r, 1, Math.max(1, m)); // small non-zero noise
export const inv = (a, m) => { let [r0, r1, s0, s1] = [m, mod(a, m), 0, 1]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1]; } return r0 === 1 ? mod(s0, m) : null; };
export const ord = (a, m) => { let k = 1, x = mod(a, m); while (x !== 1) { x = (x * a) % m; k++; } return k; };
export const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
export const primes = (lo, hi) => { const a = []; for (let n = lo; n <= hi; n++) if (isPrime(n)) a.push(n); return a; };
export const factor = (n) => { const f = []; for (let d = 2; d * d <= n; d++) { let e = 0; while (n % d === 0) { n /= d; e++; } if (e) f.push([d, e]); } if (n > 1) f.push([n, 1]); return f; };
export const phi = (n) => factor(n).reduce((t, [p, e]) => t * (p - 1) * p ** (e - 1), 1);
export const genRoot = (r, p) => { const g = []; for (let a = 2; a < p - 1; a++) if (ord(a, p) === p - 1) g.push(a); return pick(r, g.slice(0, 5)); };
export const ofOrder = (r, p, q) => { let g; do g = pw(int(r, 2, p - 2), (p - 1) / q, p); while (g === 1); return g; }; // q prime
export const crt2 = (a, m, b, n) => mod(a + m * mod((b - a) * inv(m, n), n), m * n);
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));

// ---------- Writing
export const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', at = (c) => LET.indexOf(c);
export const hx = (v, w = 2) => v.toString(16).toUpperCase().padStart(w, '0'), bn = (v, w = 8) => v.toString(2).padStart(w, '0'), hs = (a) => a.map((v) => hx(v)).join(' '), ascii = (w) => [...w].map((c) => c.charCodeAt(0));
export const cong = (a, b, m) => `$${a} \\equiv ${b} \\pmod{${m}}$`;
export const sg = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
export const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ask, answer, steps, ...more });
export const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => (near ? { label, answer, near } : { label, answer })), steps, ...more });
export const text = (ask, answer, hint, steps, more = {}) => ({ kind: 'text', ask, answer, hint, steps, ...more });
export const pickP = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
export const powSteps = (a, k, m) => { // repeated squaring, written out
  if (k === 1) return [`$${a}^1 = ${mod(a, m)}$`]; const sq = [], use = []; let v = mod(a, m);
  for (let e = 1; e <= k; e *= 2) { if (e > 1) sq.push(`$${a}^{${e}} \\equiv ${v}$`); if (Math.floor(k / e) % 2) use.unshift([e, v]); v = (v * v) % m; }
  return [`Square repeatedly mod ${m}: ${sq.join(', ')}`, use.length > 1 ? `$${k} = ${use.map((u) => u[0]).join(' + ')}$, so $${a}^{${k}} \\equiv ${use.map((u) => u[1]).join(' \\times ')} \\equiv ${pw(a, k, m)}$` : `So $${a}^{${k}} \\equiv ${pw(a, k, m)}$`];
};
export const invStep = (a, m) => { const x = inv(a, m); return x === 1 ? `1 is its own inverse` : `$${mod(a, m)}^{-1} \\equiv ${x} \\pmod{${m}}$, since $${mod(a, m)} \\times ${x} = ${mod(a, m) * x} = ${(mod(a, m) * x - 1) / m} \\times ${m} + 1$`; };
export const euclid = (a, b) => { const s = []; while (b) { s.push(`$${a} = ${Math.floor(a / b)} \\times ${b} + ${a % b}$`); [a, b] = [b, a % b]; } return s.join(', '); };
export const listAnd = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
export const box = (s) => ({ code: ['x    ' + range(s.length, (i) => i.toString(16).toUpperCase()).join(' '), 'S[x] ' + s.map((v) => v.toString(16).toUpperCase()).join(' ')].join('\n') });
export const perm = (r, n) => shuffle(r, range(n));

// ---------- Binary fields. Elements are integers whose bits are coefficients.
export const gmul = (a, b, m) => { const d = m.toString(2).length - 1; let p = 0; for (; b; b >>= 1) { if (b & 1) p ^= a; a <<= 1; if (a >> d) a ^= m; } return p; };
export const gpow = (a, k, m) => { let r = 1; while (k--) r = gmul(r, a, m); return r; };
export const ginv = (a, m) => gpow(a, 2 ** (m.toString(2).length - 1) - 2, m);
export const pol = (v) => { const t = []; for (let i = 12; i >= 0; i--) if ((v >> i) & 1) t.push(i === 0 ? '1' : i === 1 ? 'x' : `x^{${i}}`); return t.join(' + ') || '0'; };
export const AES = 0x11b;
export const SBOX = range(256, (a) => { const y = a ? ginv(a, AES) : 0, rot = (n) => ((y << n) | (y >> (8 - n))) & 255; return y ^ rot(1) ^ rot(2) ^ rot(3) ^ rot(4) ^ 0x63; });

// ---------- Elliptic curves y^2 = x^3 + ax + b over F_p. null is the point at infinity.
export const slope = (P, Q, a, p) => (P[0] === Q[0] ? mod((3 * P[0] ** 2 + a) * inv(2 * P[1], p), p) : mod((Q[1] - P[1]) * inv(Q[0] - P[0], p), p));
export const ecAdd = (P, Q, a, p) => { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && (P[1] + Q[1]) % p === 0) return null; const m = slope(P, Q, a, p), x = mod(m * m - P[0] - Q[0], p); return [x, mod(m * (P[0] - x) - P[1], p)]; };
export const ecPoints = (a, b, p) => { const o = []; for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if ((y * y - x ** 3 - a * x - b) % p === 0) o.push([x, y]); return o; };
export const curve = (r, list) => { for (;;) { const p = pick(r, list), a = int(r, 0, p - 1), b = int(r, 1, p - 1); if (mod(4 * a ** 3 + 27 * b * b, p)) return { p, a, b, tex: `y^2 = x^3 ${a ? `+ ${a === 1 ? '' : a}x ` : ''}+ ${b}` }; } };

export const WORDS = 'ATTACK DEFEND CIPHER SIGNAL BRIDGE HARBOUR MARKET WINTER GARDEN CANDLE PLANET SILVER BASKET THUNDER VELVET ANCHOR COPPER MEADOW PENCIL TUNNEL ORCHID FALCON'.split(' ').map((w) => w.slice(0, 6));
export const FOUR = 'HOME WORK COLD FIRE GOLD SHIP MOON RAIN KING ROAD TREE WIND LAKE SALT IRON BLUE FISH CORN DUST BELL HAND NORTH'.split(' ').filter((w) => w.length === 4);
export const plainText = (r, n) => range(n, () => pick(r, [...'EEETTAAOINSHRDLU'])).join('');






export const F8 = 0b1011, F16 = 0b10011;
export const mulSteps = (a, b, m) => { const w = m.toString(2).length - 1, parts = [], s = []; for (let i = 0, t = a; b >> i; i++) { s.push(bn(t, w)); if ((b >> i) & 1) parts.push(t); t = gmul(t, 2, m); } return [`Double ${bn(a, w)} again and again, adding ${bn(m, w + 1)} whenever bit ${w} appears: ${s.join(', ')}`, `The second factor is ${bn(b, w)}, so XOR the entries at its 1 bits: ${parts.map((v) => bn(v, w)).join(' ⊕ ')} = ${bn(gmul(a, b, m), w)}`]; };

export const dyadic = (r, n) => { let a = [1]; while (a.length < n) { const k = int(r, 0, a.length - 1); if (a[k] >= 32) return null; a.splice(k, 1, a[k] * 2, a[k] * 2); } return shuffle(r, a); };



export const lfsr = (s, taps, n) => { s = [...s]; const o = []; for (let i = 0; i < n; i++) { o.push(s[s.length - 1]); s = [taps.reduce((t, j) => t ^ s[j - 1], 0), ...s.slice(0, -1)]; } return [o, s]; };

export const rot4 = (v) => ((v << 1) | (v >> 3)) & 15;

export const MIX = [[2, 3, 1, 1], [1, 2, 3, 1], [1, 1, 2, 3], [3, 1, 1, 2]];

export const T4 = (r) => { const S = perm(r, 16); return [S, range(16, (v) => S.indexOf(v))]; };
export const h1 = (v) => hx(v, 1), hsp = (a) => a.map(h1).join(' ');
export const MODES = { // encryption, on 4-bit blocks
  CBC: ['$C_i = E(P_i \\oplus C_{i-1})$ with $C_0$ = IV', (E, D, iv, p) => { let c = iv; return p.map((x) => (c = E[x ^ c])); }, (E, D, iv, c) => c.map((x, i) => D[x] ^ (i ? c[i - 1] : iv))],
  CFB: ['$C_i = P_i \\oplus E(C_{i-1})$ with $C_0$ = IV', (E, D, iv, p) => { let c = iv; return p.map((x) => (c = x ^ E[c])); }, (E, D, iv, c) => c.map((x, i) => x ^ E[i ? c[i - 1] : iv])],
  OFB: ['$C_i = P_i \\oplus O_i$, where $O_i = E(O_{i-1})$ and $O_0$ = IV', (E, D, iv, p) => { let o = iv; return p.map((x) => x ^ (o = E[o])); }, (E, D, iv, p) => { let o = iv; return p.map((x) => x ^ (o = E[o])); }],
  CTR: ['$C_i = P_i \\oplus E(\\text{IV} + i - 1)$, adding mod 16', (E, D, iv, p) => p.map((x, i) => x ^ E[(iv + i) % 16]), (E, D, iv, p) => p.map((x, i) => x ^ E[(iv + i) % 16])],
};





export const EN = [3, 5, 7, 11, 13, 17, 19, 23];
export const pt = (P) => `(${P[0]}, ${P[1]})`;

export const rsa = (r, lo, hi, es = EN) => { for (;;) { const [p, q] = sample(r, primes(lo, hi), 2).sort((a, b) => a - b), f = (p - 1) * (q - 1), e = pick(r, es); if (gcd(e, f) === 1) return { p, q, n: p * q, f, e, d: inv(e, f) }; } };


export const ecMul = (k, P, a, p) => { let R = null; for (let i = 0; i < k; i++) R = ecAdd(R, P, a, p); return R; };
export const PC = (() => { // curves of prime order, small enough for hand work
  const out = []; for (const p of [11, 13, 17, 19, 23, 29, 31]) for (let a = 1; a < 6; a++) for (let b = 1; b < 12; b++) { if (!mod(4 * a ** 3 + 27 * b * b, p)) continue; const P = ecPoints(a, b, p), n = P.length + 1; if (n > 10 && isPrime(n) && n !== p) out.push({ p, a, b, n, P, tex: `y^2 = x^3 + ${a === 1 ? '' : a}x + ${b}` }); } return out;
})();
export const addStep = (P, Q, a, p) => { const m = slope(P, Q, a, p), R = ecAdd(P, Q, a, p), dbl = P[0] === Q[0]; return dbl ? `Double ${pt(P)}: slope $(3 \\times ${P[0]}^2 + ${a}) / (2 \\times ${P[1]}) \\equiv ${m}$, giving ${pt(R)}` : `${pt(P)} + ${pt(Q)}: slope $(${Q[1]} - ${P[1]}) / (${Q[0]} - ${P[0]}) \\equiv ${m}$, giving ${pt(R)}`; };

export const SG = [[23, 11], [29, 7], [43, 7], [47, 23], [53, 13], [59, 29], [67, 11], [71, 7], [79, 13], [83, 41], [89, 11], [103, 17], [107, 53]]; // p, prime q dividing p - 1


export const DN = (d) => { const t = new Date(Date.UTC(2026, 0, 1 + d)); return `${String(t.getUTCDate()).padStart(2, '0')} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][t.getUTCMonth()]} ${t.getUTCFullYear()}`; };








export const lag0 = (xs, q) => xs.map((x, i) => xs.reduce((t, z, j) => (j === i ? t : mod(t * -z * inv(x - z, q), q)), 1));








export const jac = (a, n) => { a = mod(a, n); let t = 1; while (a) { while (a % 2 === 0) { a /= 2; if ([3, 5].includes(n % 8)) t = -t; } [a, n] = [n, a]; if (a % 4 === 3 && n % 4 === 3) t = -t; a %= n; } return n === 1 ? t : 0; };




// ---------- Reasoning problems. A statement is { s, ok, why, k }: k lets the test work its truth out again.
export const skill = (id, name, lesson, rungs) => ({ id, name, ...(lesson ? { lesson: String(lesson) } : {}), rungs });
export const S = (s, ok, why, k) => ({ s, ok: !!ok, why, k });
const ABCDE = 'ABCDE', mark = (st) => st.map(({ s, k, ok }) => ({ s, k, ok }));
/** Type the letters of the statements that hold. Statements go in a table, so they count towards variety. */
export const tick = (r, ask, st, { n = 4, lead = [], head = 'Claim', words = ['holds', 'fails'], keep = false, data = {}, ...more } = {}) => {
  const all = keep ? st.slice(0, n) : sample(r, st, n); if (all.length < n || new Set(all.map((x) => x.s)).size < n) return null;
  const steps = [...lead, ...all.map((x, i) => `${ABCDE[i]} ${words[x.ok ? 0 : 1]}. ${x.why}`)];
  return { kind: 'text', ask: `${ask} Type the letters in order, or NONE.`, show: { table: { head: ['', head], rows: all.map((x, i) => [ABCDE[i], x.s]) } }, answer: all.map((x, i) => (x.ok ? ABCDE[i] : '')).join('') || 'NONE', hint: 'letters in order, like AC, or NONE', steps: steps.length > 6 ? [...steps.slice(0, 5), steps.slice(5).join(' ')] : steps, data: { st: mark(all), ...data }, ...more };
};
/** One statement of the wanted kind among three of the other. The ask must carry what varies. */
export const which = (r, ask, st, { want = true, lead = [], data = {}, ...more } = {}) => {
  const a = shuffle(r, st.filter((x) => x.ok === want))[0], b = shuffle(r, st.filter((x) => x.ok !== want)).slice(0, 3); if (!a || b.length < 3) return null;
  const all = shuffle(r, [a, ...b]); if (new Set(all.map((x) => x.s)).size < 4) return null;
  return { kind: 'pick', ask, options: all.map((x) => x.s), right: all.indexOf(a), steps: [...lead, `${a.s}: ${a.why}`, ...b.map((x) => `Not "${x.s}": ${x.why}`)], data: { st: mark(all), want, ...data }, ...more };
};
/** Find the first line that fails. reasons[0] is the true one; bad is -1 when every line holds. */
/** The true reason often carries its explanation after a colon. That belongs in the steps: as an option it would give itself away by its length. */
const brief = ([a, ...rest]) => { const head = a.split(': ')[0]; return a.length > Math.max(...rest.map((x) => x.length)) && head.length > 24 ? [head, ...rest] : [a, ...rest]; };
export const Fl = (r, claim, lines, bad, given, steps, more = {}) => { const reasons = bad < 0 ? given : brief(given), because = shuffle(r, reasons); return { kind: 'flaw', ask: 'Find the first line that does not follow, and say why.', claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(reasons[0]), steps, ...more }; };
/** Put a proof in order. */
export const Or = (claim, lines, steps, more = {}) => ({ kind: 'order', ask: 'Put the lines in the order that proves the claim.', claim, lines, steps, ...more });
