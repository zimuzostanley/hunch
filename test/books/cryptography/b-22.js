// Checks for chapter 22: every answer worked out again from the words of the question, by search where it can be.
import { assert, check, eq, inv, md, near, only, pw, range, rows, same } from './b-kit.js';

const range1 = (a, b) => range(b - a + 1, (i) => a + i), solve = (m, f) => only(range(m).filter(f));
const day = (s) => Date.parse(`${s} UTC`) / 864e5;

check('who-signed:1250', ({ ask, a }) => { const G = /^(.*?) share a MAC key/.exec(ask)[1].split(/, | and /), W = /(\w+) has a signing key/.exec(ask)[1], cp = /(\w+) has secretly copied (the MAC key|\w+’s signing key)/.exec(ask), mac = /valid under the shared MAC key/.test(ask), who = new Set(mac ? G : [W]); if (cp && (cp[2] === 'the MAC key') === mac) who.add(cp[1]); eq([...who].map((x) => x[0]).sort().join(''), a); });
check('who-signed:1600', (v) => { const q = [...v.ask.matchAll(/"pay (\d+)"/g)].map((m) => m[1]), strong = /strong/.test(v.ask); rows(v, (s) => { const m = /"pay (\d+)"/.exec(s)[1], i = /\\sigma_(\d)/.exec(s), other = /other than/.test(s), ok = /verifies/.test(s), returned = !!i && !other && q[i[1] - 1] === m; return ok && (strong ? !returned : !q.includes(m)); }); });
check('who-signed:1900', (v) => { const L = day(/stolen on (\d\d \w+ \d{4})/.exec(v.ask)[1]); rows(v, (s) => { if (/new key/.test(s)) return true; const t = /(timestamp service|public log) on (\d\d \w+ \d{4})/.exec(s); return !!t && day(t[2]) < L; }); });

check('rsa-signatures:1300', ({ a, g }) => { const [n, e, s] = g(/n = (\d+)\$ and \$e = (\d+)\$.*sigma = (\d+)/); eq(pw(s, e, n), a); });
const reach = (n, m1, m2) => { const S = new Set(), P = (x, k) => (k < 0 ? pw(inv(x, n), -k, n) : pw(x, k, n)); for (let c = 1; c <= 12; c++) for (let x = -1; x <= 3; x++) for (let y = -1; y <= 3; y++) { if (range1(2, c).some((d) => c % d === 0 && n % d === 0)) continue; S.add(md(md(c ** 3, n) * P(m1, x) % n * P(m2, y), n)); } return S; };
check('rsa-signatures:1700', (v) => { const [n, m1, m2] = v.g(/n = (\d+)\$ and \$e = 3.*m_1 = (\d+).*m_2 = (\d+)/), R = reach(n, m1, m2); rows(v, (s) => R.has(Number(s))); });
// A toy modulus stands in for the large one: each structured hash is forged by search, and the others are hash-based.
check('rsa-signatures:2000', (v) => { const n = 253, [e] = v.g(/with \$e = (\d+)\$/); rows(v, (s) => { if (/SHA-256/.test(s)) return false; let H; let m;
  if ((m = /H\(m\) = m \\bmod n/.exec(s))) H = (x) => x % n; else if ((m = /H\(m\) = (\d+)m \+ (\d+) \\bmod n/.exec(s))) H = (x) => (Number(m[1]) * x + Number(m[2])) % n; else if ((m = /H\(m\) = m \+ (\d+)\$/.exec(s))) H = (x) => x + Number(m[1]); else if ((m = /oplus \\texttt\{([0-9A-F]+)\}/.exec(s))) H = (x) => x ^ parseInt(m[1], 16); else if ((m = /H\(m\) = m\^(\d) \\bmod n/.exec(s))) H = (x) => pw(x, Number(m[1]), n); else if ((m = /H\(m\) = (\d)\^m \\bmod n/.exec(s))) H = (x) => pw(Number(m[1]), x, n); else throw new Error(`hash not known: ${s}`);
  const want = new Set(range1(2, 60).filter((x) => x % 11 && x % 23).map((x) => pw(x, e, n))); for (let x = 0; x < 70000; x++) if (want.has(H(x))) return true; return false; }); }, 6);

check('signature-padding:1450', ({ ask, a, g }) => { const [k, pre, D] = g(/(\d+) bytes long.*then the (\d+)-byte name.*its (\d+)-byte digest/); const block = ['00', '01', ...range(k - 3 - pre - D, () => 'FF'), '00', ...range(pre, () => 'N'), ...range(D, () => 'D')]; eq(block.length, k); eq(/How many FF/.test(ask) ? block.filter((x) => x === 'FF').length : block.indexOf('D') + 1, a); });
check('signature-padding:1900', ({ a, g }) => { const [B, e] = g(/a (\d+)-bit RSA modulus and \$e = (\d+)/); near(a, B / e, 1); });
check('signature-padding:2050', ({ a, g }) => { const [e, k, D] = g(/e = (\d+)\$ looks only at the lowest (\d+) bits.*odd value (\d+)/); eq(only(range(2 ** k).filter((s) => s % 2 && pw(s, e, 2 ** k) === D)), a); });

check('dsa:1450', ({ a, g }) => { const [n, d, k, r, h] = g(/order \$n = (\d+)\$.*d = (\d+)\$.*k = (\d+)\$.*r = (\d+)\$.*h = (\d+)\$/); eq(solve(n, (s) => md(s * k - h - d * r, n) === 0), a); });
const NONCE = [[/fresh from a good random/, 1], [/the idea of RFC 6979/, 1], [/signed twice/, 1], [/SHA-256\}\(h\)/, 0], [/SHA-256\}\(d\)/, 0], [/counter/, 0], [/seeded with/, 0], [/top \d bits/, 0], [/k = h \+/, 0]];
check('dsa:1600', (v) => rows(v, (s) => { const m = NONCE.filter(([re]) => re.test(s)); eq(m.length, 1, s); return m[0][1] === 1; }));
check('dsa:1700', ({ a, g }) => { const [q, h, r, s, k] = g(/q = (\d+)\$.*hash (\d+) is \$\(r, s\) = \((\d+), (\d+)\)\$.*k = (\d+)/); eq(solve(q, (x) => x > 0 && md(s * k - h - x * r, q) === 0), a); });
check('dsa:2150', ({ a, g }) => { const [q, A, B, h1, r1, s1, h2, r2, s2] = g(/q = (\d+)\$.*k_2 = (\d+)k_1 \+ (\d+).*hash (\d+) as \$\(r_1, s_1\) = \((\d+), (\d+)\)\$.*hash (\d+) as \$\(r_2, s_2\) = \((\d+), (\d+)\)/); eq(solve(q, (x) => range(q).some((k) => md(s1 * k - h1 - x * r1, q) === 0 && md(s2 * (A * k + B) - h2 - x * r2, q) === 0)), a); });

check('signature-malleability:1400', ({ a, g }) => { const [n, , s] = g(/n = (\d+)\$: \$\(r, s\) = \((\d+), (\d+)\)/); same([n - s, Math.min(s, n - s)], a); assert.ok(Math.min(s, n - s) <= (n - 1) / 2); });
check('signature-malleability:1700', ({ a, g }) => { const [n, h, r, s] = g(/n = (\d+)\$, hash \$h = (\d+)\$ and signature \$\(r, s\) = \((\d+), (\d+)\)/), u = (t) => [md(h * inv(t, n), n), md(r * inv(t, n), n)]; same([...u(s), ...u(n - s)], a); });
check('signature-malleability:1900', ({ a, g }) => { const [l, w, S] = g(/order \$\\ell = (\d+)\$, and \$S\$ travels as a (\d+)-bit.*has \$S = (\d+)\$/); eq(range(2 ** w).filter((x) => x % l === S % l).length, a); });

check('schnorr-eddsa:1250', (v) => { const [K, S] = v.g(/carries (\d+) public keys and (\d+) signatures/), t = Object.fromEntries(v.table().map(([s, k, g]) => [s, [parseInt(k, 10), parseInt(g, 10)]])), names = /with (.*), and with (.*)\?/.exec(v.ask).slice(1); same(names.map((x) => K * t[x][0] + S * t[x][1]), v.a); });
check('schnorr-eddsa:1400', ({ a, g }) => { const [l, A, r, k] = g(/ell = (\d+)\$.*a = (\d+)\$.*r = (\d+)\$.*k = (\d+)\$/); eq(md(r + k * A, l), a); });
check('schnorr-eddsa:1700', ({ a, g }) => { const [l, k1, k2, S1, S2] = g(/ell = (\d+)\$.*k_1 = (\d+)\$ and \$k_2 = (\d+)\$.*S_1 = (\d+)\$ and \$S_2 = (\d+)\$/); eq(solve(l, (x) => range(l).some((r) => md(r + k1 * x - S1, l) === 0 && md(r + k2 * x - S2, l) === 0)), a); });
// Designs simulated in a group of order 101 with a made-up hash: count the keys that fit what the attacker sees, and try the two forgeries.
const Hs = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return (h % 100) + 1; };
const design = (s, l = 101) => { const nonce = /secret prefix/.test(s) ? 'pre' : /alone/.test(s) ? 'pub' : /fixed/.test(s) ? 'fixed' : 'rand', chal = /without \$R\$/.test(s) ? 'AM' : /without \$M\$/.test(s) ? 'RA' : 'RAM', a = 37, A = 'A';
  const r = { pre: (M) => Hs(`prefix${M}`), pub: (M) => Hs(M), fixed: () => 55, rand: (M) => Hs(`rng${M}x`) }[nonce], k = (R, M) => Hs(chal === 'AM' ? `${A}|${M}` : chal === 'RA' ? `${R}|${A}` : `${R}|${A}|${M}`);
  const obs = ['m1', 'm2'].map((M) => { const n = r(M), R = `R${n}`; return { M, R, n, k: k(R, M), S: md(n + k(R, M) * a, l) }; });
  const fits = range(l).filter((x) => { if (nonce === 'pub') return obs.every((o) => md(Hs(o.M) + o.k * x - o.S, l) === 0); if (obs[0].R === obs[1].R) return md(obs[0].S - obs[0].k * x - obs[1].S + obs[1].k * x, l) === 0; return true; });
  const key = fits.length === 1 && fits[0] === a, reuse = k(obs[0].R, 'm3') === obs[0].k, free = k('R1', 'm3') === k('R2', 'm3'); return { key, sign: key || reuse || free };
};
check('schnorr-eddsa:2050', (v) => { const key = /recover the secret/.test(v.ask); rows(v, (s) => design(s)[key ? 'key' : 'sign']); });

// With a key that merely arrives along with the message, anyone can re-sign, and the sender can deny.
const PROMISE = [[/changes one byte/, (real) => real], [/adds a line/, (real) => real], [/last week/, () => 0], [/reads the/, () => 0], [/with her own key/, (real) => real], [/later denies/, (real) => real], [/steals/, () => 0], [/raw digest/, () => 0], [/forwards a signed/, () => 0], [/opposite order/, () => 0], [/alters a word/, () => 1], [/cuts the .* short/, () => 1]];
check('signature-promises:1300', (v) => { const real = /genuine public key/.test(v.ask); rows(v, (s) => { const m = PROMISE.filter(([re]) => re.test(s)); eq(m.length, 1, s); return !!m[0][1](real); }); });
// The forwarding and the re-signing attacks played out move by move.
check('signature-promises:1800', (v) => { const [, A, B] = /(\w+) wants to send (\w+) a message/.exec(v.ask), F = /pass it on/.test(v.ask), C = F ? /so that (\w+) believes/.exec(v.ask)[1] : null; rows(v, (s) => { const ste = /Sign, then encrypt/.test(s), x = /“(.*)”/.exec(s)[1], to = /to (\w+):/.exec(x)?.[1] ?? /to (\w+)/.exec(x)?.[1], from = /from (\w+)/.exec(x)?.[1];
  assert.ok(s.includes(`${A} sends`)); if (to) eq(to, B); if (from) eq(from, A);
  if (F) { const holds = ste ? ['x', 'sigA(x)'] : ['c', 'sigA(c)', 'x'], carolAccepts = holds.includes('sigA(x)') && (!to || to === C); return !carolAccepts; }
  const eveSees = ste ? ['E_B(x, sigA(x))'] : ['c', 'sigA(c)'], canResign = eveSees.includes('c'), bobAccepts = canResign && (!from || from === 'Eve'); return !bobAccepts; }); });
