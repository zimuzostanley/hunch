// Checks for the deeper pass.
import { all, assert, at, AZ, check, eq, find, flawed, gcd, md, mul, near, only, ord, phi, prime, pw, range, ticks } from './kit.js';
const sh = (w, k) => [...w].map((c) => AZ[md(at(c) + k, 26)]).join('');
const letters = (flags) => flags.map((x, i) => (x ? 'ABCDE'[i] : '')).join('') || 'NONE';

// ---------- 1
check('shift-cipher:1050', ({ a, g }) => { const [c, first] = g(/into ([A-Z]+)\. You know the call sign starts with ([A-Z])/); const ks = all(26, (k) => sh(c, -k)[0] === first); eq(sh(c, -only(ks)), a); });
check('shift-cipher:1350', ({ a, p }) => { const cs = p.show.table.rows.map((x) => x[0]); eq(only(all(26, (k) => cs.every((c) => 'ETAOINSHR'.includes(sh(c, -k))))), a); const n = p.show.table.rows.map((x) => x[1]); assert.ok(n.every((x, i) => !i || x < n[i - 1])); });
check('shift-cipher:1600', ({ p, data }) => { // the first line whose own arithmetic or inference fails
  const n = Number(/over a (\d+)-symbol/.exec(p.claim)[1]); let bits = 0; for (let i = 2; i <= n; i++) bits += Math.log2(i);
  const l1 = /there are \$(\d+)(!|\^\{\d+\})\$ keys/.exec(p.lines[0]), [, B, e, T] = /about \$2\^\{(\d+)\}\$\. At \$2\^\{(\d+)\}\$ trials a second.*about \$2\^\{(\d+)\}\$ seconds/.exec(p.lines[1]).map(Number);
  const ok = [l1[2] === '!', T === B - 1 - e, !/no attack on the cipher is feasible/.test(p.lines[2]), !/frequency analysis fails/.test(p.lines[3])];
  if (ok[0]) eq(B, Math.floor(bits)); assert.ok(bits - 1 - e > 40, 'search must really be out of reach');
  eq(p.bad, ok.indexOf(false)); eq(p.right >= 0, p.bad >= 0); if (p.bad >= 0) assert.match(p.because[p.right], [/factorial/, /subtract/, /necessary, not sufficient/, /only renamed/][p.bad]); });
check('ind-game:1300', ({ a, g }) => { const [b, q, , z] = g(/bit (\d+) of the ciphertext equals bit \d+ of the message with probability ([\d.]+),.*equal to (\d) and \$m_1\$ with bit \d+ equal to (\d)/); // enumerate both of the adversary's rules
  const win = (flip) => 0.5 * (flip ? 1 - q : q) + 0.5 * (flip ? 1 - q : q); near(a, Math.max(...[0, 1].map((f) => 2 * Math.abs(win(f) - 0.5))), 1e-9); assert.ok(z !== undefined && b > 0); });
const nonceGame = (R, held, who) => { // exact win probability by enumerating the coin and the challenge nonce; held = nonces the adversary has for m_who
  let win = 0; for (const b of [0, 1]) for (let n = 0; n < R; n++) { const match = b === who && held.includes(n), out = match ? who : 1 - who; if (out === b) win += 1 / (2 * R); } return win; };
check('ind-game:1550', ({ a, g }) => { const [R, who] = g(/one of (\d+) nonces.*encryption \$c\$ of \$m_(\d)\$/); let win = 0; for (let n = 0; n < R; n++) win += nonceGame(R, [n], who) / R; near(1 / a, 2 * Math.abs(win - 0.5), 1e-12); }, 25);
check('ind-game:1650', ({ a, g }) => { const [R, who, list] = g(/from 0 to (\d+), sends.*encryptions of \$m_(\d)\$ under the nonces ([\d, ]+)\./), held = list.split(', ').map(Number), win = nonceGame(R + 1, held, who); near(a[0], win, 1e-12); near(a[1], 2 * Math.abs(win - 0.5), 1e-12); });
check('ind-game:1800', ({ a, g }) => { const [R, who] = g(/one of (\d+) nonces.*2 encryptions of \$m_(\d)\$/); let hit = 0; const N = Math.min(R, 40); // exact for small R by enumeration, and the closed form compared with it
  if (R <= 40) { let win = 0; for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) win += nonceGame(R, [i, j], who) / (R * R); near(a / R ** 2, 2 * Math.abs(win - 0.5), 1e-9); } hit = 1 - ((R - 1) / R) ** 2; near(a / R ** 2, hit, 1e-9); assert.ok(N > 0); }, 150);
check('ind-game:1900', ({ p }) => { const L = p.lines; assert.match(L[0], /^Fix/); assert.match(L[1], /^Before the challenge/); assert.match(L[2], /^Then submit/); assert.match(L[3], /^Output/); assert.match(L[4], /^If \$b/); assert.match(L[5], /^So the guess/); const [, x, y] = /\$m_0\$ = ([A-Z]+) and \$m_1\$ = ([A-Z]+)/.exec(L[0]); eq(x.length, y.length); assert.notEqual(x, y); const who = Number(/m_(\d)/.exec(L[1])[1]); assert.match(L[3], new RegExp(`^Output ${who} if .* and ${1 - who} otherwise`)); assert.ok(L[1].includes([x, y][who])); });
const RANK = { 'ciphertext-only': 0, 'known-plaintext': 1, 'chosen-plaintext': 2, 'chosen-ciphertext': 3 };
const GIVES = [[/shows what each decrypts|both encrypts and decrypts/, 3], [/records encrypted radio|stolen disk/, 0], [/standard header|press release/, 1], [/post comments|smart card/, 2]];
check('attack-models:1350', (v) => ticks(v, (k, x) => { const m = [...x.s.matchAll(/(ciphertext-only|known-plaintext|chosen-plaintext|chosen-ciphertext)/g)].map((y) => RANK[y[1]]); if (/proved secure against/.test(x.s)) return m[0] > m[1]; const lv = GIVES.find(([re]) => re.test(x.s))[1]; return lv >= m[0]; }));
const RULES = [[/gives about (\d+) bits of security/, (m, s) => Number(m[1]) === Number(/2\^\{(\d+)\}/.exec(s)[1])], [/still gives \d+ bits of security, because/, () => false], [/stay secure when everything except the key is public/, () => true], [/insecure unless its source code/, () => false], [/cannot be broken in fewer than/, () => false], [/Base64/, () => false], [/Eve, the passive attacker, can replay/, () => false], [/still let an active attacker change/, () => true], [/prove to a judge/, () => false], [/Steganography hides that/, () => true], [/hybrid scheme/, () => true],
  [/^\$1\/n\^\{(\d+)\}\$ is a negligible/, (m) => { const c = Number(m[1]) + 1; return [1e3, 1e6].every((n) => n ** -Number(m[1]) < n ** -c); }], [/^\$2\^\{-n\/(\d+)\}\$ is a negligible/, (m) => [10, 50].every((c) => { const n = 1e5; return 2 ** (-n / Number(m[1])) < n ** -c; })], [/with probability (0\.\d+) is a break/, (m) => 2 * Math.abs(Number(m[1]) - 0.5) > 0.5]];
check('ground-rules:1150', (v) => ticks(v, (k, x) => { const hit = RULES.filter(([re]) => re.test(x.s)); eq(hit.length, 1, x.s); return hit[0][1](hit[0][0].exec(x.s), x.s); }));
check('which-goals:1500', ({ a, p }) => { const c = p.show.code.replace(/\n {3}/g, ' '), val = (k) => new RegExp(`^${k}: +(.*)$`, 'm').exec(c)[1], body = val('body'), chk = val('check'), ctr = val('counter');
  // model the attacker directly: what can be done to a packet (body, check, counter) without the key
  const keyed = /HMAC|signature/.test(chk), canRecompute = chk !== 'none' && !keyed, checked = chk !== 'none', ctrBound = keyed && /inside/.test(ctr), hasCtr = ctr !== 'none';
  const newBodyAccepted = !checked || canRecompute, replayAccepted = !hasCtr || !ctrBound, readable = !/fresh nonce/.test(body);
  const truth = [[/listener learns nothing/, !readable], [/altered in transit/, !newBodyAccepted], [/recorded packet sent again/, !replayAccepted], [/prove to a judge/, /signature/.test(chk)], [/line noise/, checked], [/sender never sent/, !newBodyAccepted]];
  eq(a, letters([...c.matchAll(/^[A-D]  (.*)$/gm)].map((m) => only(truth.filter(([re]) => re.test(m[1])))[1]))); });
check('which-goals:1700', (v) => { const ask = v.ask, order = /Enc\}\(m\) \\,\\\|\\, \\mathrm\{MAC\}\(m\)/.test(ask) ? 'EaM' : /Enc\}\(m \\,/.test(ask) ? 'MtE' : 'EtM', pad = /padding/.test(ask), indep = /Keys: independent/.test(ask);
  ticks(v, (k) => ({ repeat: order === 'EaM', decfirst: order !== 'EtM', oracle: order !== 'EtM' && pad, door: order === 'EtM', public: order === 'EtM', cca: order === 'EtM' && indep }[k])); });

// ---------- 2
const cyc = (P) => { const seen = new Set(), out = []; for (let i = 0; i < P.length; i++) { let n = 0; for (let j = i; !seen.has(j); j = P[j]) { seen.add(j); n++; } if (n) out.push(n); } return out.sort((x, y) => y - x); };
check('index-of-coincidence:1250', ({ a, p }) => { const hi = p.show.table.rows.filter((x) => Number(x[1]) > 0.055).map((x) => x[0]); assert.ok(hi.length > 0); eq(a, hi[0]); assert.ok(hi.every((l) => l % a === 0)); assert.ok(p.show.table.rows.every((x) => (Number(x[1]) > 0.055) === (x[0] % a === 0))); });
check('index-of-coincidence:1400', ({ a, p, g }) => { const [n] = g(/ciphertext of (\d+) letters/), c = p.show.table.rows.map((x) => x[1]); eq(c.reduce((x, y) => x + y), n); let pairs = 0; const txt = c.flatMap((k, i) => Array(k).fill(i)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && txt[i] === txt[j]) pairs++; eq(a[0], pairs); near(a[1], pairs / (n * (n - 1)), 1e-9); });
check('index-of-coincidence:1550', ({ a, g }) => { const [kp, N, ic] = g(/probability ([\d.]+), on an alphabet of (\d+) letters.*coincidence ([\d.]+)\./); // which whole length best explains the IC
  const model = (l) => kp / l + (1 - 1 / l) / N; eq(a, range(40).slice(1).sort((x, y) => Math.abs(model(x) - ic) - Math.abs(model(y) - ic))[0]); const est = (kp - 1 / N) / (ic - 1 / N); assert.ok(Math.abs(est - a) <= 0.31); });
check('index-of-coincidence:1850', ({ a, g }) => { const [key] = g(/keyword ([A-Z]+)\./), L = key.length; let same = 0; for (const x of key) for (const y of key) if (x === y) same++; near(a, (same * 0.066 + (L * L - same) * 0.038) / (L * L), 1e-9); });
check('vigenere:1450', ({ a, g }) => { const [x, y, p] = g(/shifts ([\d, ]+), and the result again with shifts ([\d, ]+)\. .*letter (\d+) of/), k1 = x.split(', ').map(Number), k2 = y.split(', ').map(Number), tot = (i) => (k1[i % k1.length] + k2[i % k2.length]) % 26;
  eq(a[1], tot(p - 1)); assert.ok(range(a[0] * 3).every((i) => true)); eq(a[0], find(200, (L) => L % k1.length === 0 && L % k2.length === 0, 1)); });
check('kasiski:1800', ({ a, g }) => { const [list] = g(/lie ([\d, ]+) letters apart/), d = list.split(', ').map(Number); eq(only(all(13, (l) => d.filter((x) => x % l === 0).length === 4, 5)), a); assert.ok(d.reduce((x, y) => gcd(x, y)) < 5); });
check('enigma:1550', (v) => ticks(v, (k, x) => { const P = [...x.s].map((c) => 'ABCDEF'.indexOf(c)); eq(new Set(P).size, 6); return P.every((y, i) => y !== i && P[y] === i); }));
check('enigma:1900', ({ a, p, g }) => { const names = p.show.table.head.slice(1), P = p.show.table.rows[0].slice(1).map((c) => names.indexOf(c)), [x, y] = g(/swaps ([A-Z]) and ([A-Z])/).map((c) => names.indexOf(c)), S = (i) => (i === x ? y : i === y ? x : i), Q = P.map((_, i) => S(P[S(i)])); eq(a, cyc(Q).join(' ')); });
const OLDT = { Caesar: [1, 1, 1, 0, 1], substitution: [0, 1, 0, 0, 1], 'Vigenère': [0, 0, 0, 0, 0], Enigma: [0, 0, 1, 1, 0] };
check('classical-lessons:1300', (v) => ticks(v, (k, x) => { const s = x.s; let m;
  if ((m = /shift by (\d+) followed by a Caesar shift by (\d+) is the single shift by (\d+)/.exec(s))) return [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].every((c) => sh(sh(c, Number(m[1])), Number(m[2])) === sh(c, Number(m[3])));
  if ((m = /keyword of (\d+) letters has more than \$2\^\{80\}\$ keys/.exec(s))) return 26n ** BigInt(m[1]) > 2n ** 80n;
  if (/general substitution has more than/.test(s)) { let f = 1n; for (let i = 2n; i <= 26n; i++) f *= i; return f > 2n ** 80n; }
  if (/Substituting twice/.test(s)) return false;
  const row = OLDT[Object.keys(OLDT).find((n) => s.includes(n))], j = [/trying every key/, /sorted list of letter counts/, /never encrypt a letter to itself/, /typed in again/, /equal plaintext letters into equal/].findIndex((re) => re.test(s)); return !!row[j]; }));
check('substitution-by-hand:1200', ({ a, g }) => { const [ct, which] = g(/five words ([A-Z ]+)\. .*What is the (last|first) word/), w = ct.split(' '), the = w.find((x) => x.length === 3 && w.filter((y) => y === x).length === 2), and = w.find((x) => x.length === 3 && x !== the), key = {}; [...the].forEach((c, i) => { key[c] = 'THE'[i]; }); [...and].forEach((c, i) => { key[c] = 'AND'[i]; });
  const t = which === 'last' ? w[4] : w[0]; eq([...t].map((c) => key[c] ?? '?').join(''), a); eq(new Set(Object.keys(key)).size, 6); });
