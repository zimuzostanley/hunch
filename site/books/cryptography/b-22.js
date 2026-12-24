// Chapter 22: digital signatures. Who could have made it, textbook RSA and the hash, padding, DSA and ECDSA nonces, twins, EdDSA, and what a signature does not promise.
import { DN, K, NAMES, S, SG, gcd, hx, int, inv, invStep, listAnd, mixed, mod, num, nums, ofOrder, pick, primes, pw, range, rsa, sample, shuffle, tab, text, tick } from './b-lib.js';

const SZ = [['RSA-PSS, 3072-bit', 384, 384], ['DSA, 3072-bit', 384, 64], ['ECDSA, P-256', 33, 64], ['Ed25519', 32, 64]];
const sig = (i) => `$\\sigma_${i + 1}$`;
// EdDSA-like designs: where the nonce comes from, and what the challenge hashes.
const NONCE = { pre: 'hash of a secret prefix and $M$', pub: 'hash of $M$ alone', fixed: 'one fixed secret value', rand: 'fresh random value' };
const CHAL = { RAM: '$H(R \\| A \\| M)$', AM: '$H(A \\| M)$, without $R$', RA: '$H(R \\| A)$, without $M$' };
const keyLost = (n, c) => n === 'pub' || (n === 'fixed' && c !== 'RA');
const canSign = (n, c) => keyLost(n, c) || c !== 'RAM';
const designWhy = (n, c, key) => {
  if (n === 'pub') return key ? 'Anyone can compute $r$, and then $a = (S - r)/k$ from one signature.' : 'Anyone can compute $r$, find $a$ from one signature, and sign anything.';
  if (n === 'fixed' && c !== 'RA') return key ? 'Two messages share $r$ but have different $k$: subtract, and $a$ falls out.' : 'Two signatures share $r$ and give $a$, which signs anything.';
  if (c === 'RA') return key ? '$k$ ignores $M$, so nothing ties two signatures to their messages, but $a$ stays hidden.' : 'The challenge ignores $M$, so one signature is valid for every message.';
  if (c === 'AM') return key ? 'The key stays hidden, though signatures can be faked.' : 'Pick $S$, compute $k$ from $M$, and set $R = SB - kA$: it verifies.';
  return key ? `Each nonce is unknown and used once, so each signature has its own unknown.` : 'This is Ed25519, or Schnorr with random nonces: no attack is known.';
};

export const skills = [
  K('who-signed', 'Who could have made it', '22.1',
    [1250, 50, (r) => {
      const nm = sample(r, NAMES.slice(0, 12), 5), W = nm[0], G = nm.slice(1, 1 + int(r, 2, 3)), V = nm.filter((x) => x !== W && !G.includes(x))[0], mac = r() < 0.5, leak = pick(r, ['none', 'k', 'sk']);
      const who = (mac ? [...G, ...(leak === 'k' ? [V] : [])] : [W, ...(leak === 'sk' ? [V] : [])]).sort(), lk = leak === 'k' ? ` ${V} has secretly copied the MAC key.` : leak === 'sk' ? ` ${V} has secretly copied ${W}’s signing key.` : '';
      return text(`${listAnd(G)} share a MAC key and check tags with it. ${W} has a signing key, and everyone has the matching public key.${lk} A message arrives with ${mac ? 'a tag that is valid under the shared MAC key' : `a valid signature under ${W}’s public key`}. Who could have made it?`, who.map((x) => x[0]).join(''), 'initials in alphabetical order, like ABD', [mac ? 'The MAC key both makes and checks tags, so everyone who can check a tag can also make one' : 'Only the signing key makes signatures. The public key only checks them', leak === 'none' ? 'Nobody else holds a key that matters' : `${V}’s copy ${(leak === 'k') === mac ? 'counts too' : 'is of the other key, so it does not help'}`, `So: ${listAnd(who)}. ${who.length === 1 ? 'One suspect, so a judge can hold the signer to it' : 'More than one suspect, so it proves nothing to a judge'}`]);
    }],
    [1600, 80, (r) => {
      const v = sample(r, range(90, (i) => i + 10), 6), q = v.slice(0, 3), fresh = v.slice(3), strong = r() < 0.5;
      const make = { newok: () => [`"pay ${pick(r, fresh)}" with a signature that verifies`, 1, 1], oldnew: () => { const i = int(r, 0, 2); return [`"pay ${q[i]}" with a signature other than ${sig(i)} that verifies`, 0, 1]; }, same: () => { const i = int(r, 0, 2); return [`"pay ${q[i]}" with ${sig(i)}, which verifies`, 0, 0]; }, newbad: () => [`"pay ${pick(r, fresh)}" with a signature that fails`, 0, 0], swap: () => [`"pay ${pick(r, fresh)}" with ${sig(int(r, 0, 2))}, which verifies`, 1, 1], oldother: () => { const i = int(r, 0, 2); return [`"pay ${q[i]}" with ${sig((i + int(r, 1, 2)) % 3)}, which verifies`, 0, 1]; } };
      const why = { newok: 'A message never asked for, with a valid signature.', oldnew: strong ? 'The oracle never returned this pair.' : 'The message was asked for, so it does not count.', same: 'It is the oracle’s own answer handed back.', newbad: 'It does not verify.', swap: 'The message is new and the signature verifies, wherever it came from.', oldother: strong ? 'The oracle never returned this pair, and it verifies.' : 'The message was asked for, so it does not count.' };
      const ks = shuffle(r, [pick(r, ['oldnew', 'oldother']), pick(r, ['newok', 'swap']), ...sample(r, Object.keys(make), 2)]);
      return tick(r, `In the ${strong ? 'strong ' : ''}unforgeability game the forger asked for signatures on "pay ${q[0]}", "pay ${q[1]}" and "pay ${q[2]}" and got ${sig(0)}, ${sig(1)} and ${sig(2)}. Which of these final outputs win?`, ks.map((k) => { const [s, e, se] = make[k](); return S(s, strong ? se : e, why[k], k); }), { keep: true, head: 'Output', words: ['wins', 'does not win'], lead: [strong ? 'Strong game: any valid pair the oracle never returned wins, even on an old message' : 'Ordinary game: a valid signature on a message never asked for wins'], data: { strong } });
    }],
    [1900, 120, (r) => {
      const A = pick(r, NAMES), L = int(r, 120, 330), kinds = shuffle(r, ['none', 'ts', 'log', pick(r, ['ts', 'log', 'none', 'newkey'])]);
      const rows = kinds.map((k) => { const before = r() < 0.5, t = before ? L - int(r, 2, 90) : L + int(r, 1, 40);
        if (k === 'none') return S(`Dated ${DN(L - int(r, 5, 120))} in its own text, with no other record`, 0, 'A date inside is written by whoever signs, and the thief can sign too.', k);
        if (k === 'ts') return S(`Countersigned by a timestamp service on ${DN(t)}`, before, before ? `So the signature existed on ${DN(t)}, when only ${A} had the key.` : `On ${DN(t)} the thief had the key as well.`, k);
        if (k === 'log') return S(`Its hash was printed in a public log on ${DN(t)}`, before, before ? `So it existed on ${DN(t)}, before the theft.` : `On ${DN(t)} the thief could have made it.`, k);
        return S(`Signed instead with a new key ${A} registered on ${DN(L + int(r, 1, 9))}, which has stayed secret`, 1, `That key never left ${A}.`, k); });
      return tick(r, `${A}’s laptop, and the signing key on it, was stolen on ${DN(L)}. A judge now sees four documents, each with a signature that verifies. Which give the judge good reason to think ${A} signed them?`, rows, { keep: true, head: 'Document', words: ['counts', 'does not count'], lead: ['A signature carries no time of its own. After the theft, any signature under the old key could be new'], data: { L } });
    }]),

  K('rsa-signatures', 'Forging textbook RSA signatures', '22.2',
    [1300, 60, (r) => {
      const { n, e } = rsa(r, 7, 31, [3, 5, 7]), s = int(r, 2, n - 2); if (gcd(s, n) > 1) return null; const P = range(e, (i) => pw(s, i + 1, n)), m = P[e - 1]; if (m === s || m < 2) return null;
      return num(`Textbook RSA accepts $(m, \\sigma)$ when $\\sigma^e \\equiv m \\pmod n$, here with $n = ${n}$ and $e = ${e}$. A forger holds no signatures at all. She picks $\\sigma = ${s}$. For which message $m$, from 0 to ${n - 1}, is the pair valid?`, m, ['Work backwards: choose the signature first, then compute the message it signs, $m = \\sigma^e \\bmod n$', `Powers of ${s} mod ${n}: ${P.map((x, i) => `${i + 1}: ${x}`).join(', ')}`, `So $m = ${m}$. The forger cannot choose what it says, but the game counts any valid pair`, `With a hash in front, she would need a message whose hash is ${m}, and no way to find one is known`]);
    }],
    [1700, 110, (r) => {
      const { n } = rsa(r, 7, 41, [3]); if (n < 300) return null; const m1 = int(r, 2, n - 1), m2 = int(r, 2, n - 1); if (m1 === m2 || gcd(m1 * m2, n) > 1) return null;
      const P = (x, k) => (k < 0 ? pw(inv(x, n), -k, n) : pw(x, k, n)), reach = new Set(); for (let c = 1; c <= 15; c++) if (gcd(c, n) === 1) for (let a = -2; a <= 3; a++) for (let b = -2; b <= 3; b++) reach.add(mod(pw(c, 3, n) * P(m1, a) % n * P(m2, b), n));
      const c = int(r, 2, 5), cb = int(r, 3, Math.floor(Math.cbrt(n - 1))), w = pick(r, [[m1, '\\sigma_1'], [m2, '\\sigma_2']]);
      const yes = [S(String((m1 * m2) % n), 1, `$${m1} \\times ${m2} \\equiv ${(m1 * m2) % n}$, so $\\sigma_1\\sigma_2$ signs it.`, 'prod'), S(String(pw(w[0], 2, n)), 1, `It is $${w[0]}^2$, so $${w[1]}^2$ signs it.`, 'sq'), S(String(mod(c ** 3 * m1, n)), 1, `It is $${c}^3 \\times ${m1}$, so $${c}\\sigma_1$ signs it.`, 'cube1'), S(String(cb ** 3), 1, `It is $${cb}^3$, so $\\sigma = ${cb}$ works with no signature at all.`, 'cube'), S(String(inv(w[0], n)), 1, `It is the inverse of ${w[0]}, so the inverse of $${w[1]}$ signs it.`, 'inv')];
      const no = [[(m1 + m2) % n, 'sum'], [(m1 + 1) % n, 'plus'], [int(r, 2, n - 1), 'rand'], [int(r, 2, n - 1), 'rand']].filter(([x]) => !reach.has(x)).map(([x, k]) => S(String(x), 0, 'No product of known signatures and whole-number cube roots reaches it. It would need a cube root mod $n$.', k));
      const rows = mixed(r, [...sample(r, yes, 3), ...no]); if (rows.some((x) => [String(m1), String(m2)].includes(x.s))) return null;
      return tick(r, `Textbook RSA with $n = ${n}$ and $e = 3$, and no hash. You hold signatures $\\sigma_1$ on $m_1 = ${m1}$ and $\\sigma_2$ on $m_2 = ${m2}$. Treat $n$ as too big to factor or search: use only products and inverses of what you hold, and whole cube roots. Which messages can you sign?`, rows, { keep: true, head: 'Message', words: ['can be signed', 'cannot'], lead: ['Signatures multiply as messages do, and a whole number that is a perfect cube is signed by its cube root'], data: { n, m1, m2 } });
    }],
    [2000, 130, (r) => {
      const e = pick(r, [3, 17, 65537]), a = int(r, 2, 60), b = int(r, 2, 99), c = hx(int(r, 4096, 65535), 4), g = int(r, 2, 9), k = pick(r, [2, 3, 5]);
      const yes = [S('$H(m) = m \\bmod n$', 1, 'Pick any $\\sigma$. Then $m = \\sigma^e \\bmod n$ is a message it signs.', 'id'), S(`$H(m) = ${a}m + ${b} \\bmod n$`, 1, `Pick $\\sigma$, then solve $${a}m + ${b} \\equiv \\sigma^e$ for $m$.`, 'lin'), S(`$H(m) = m + ${b}$`, 1, `Pick $\\sigma$ and take $m = (\\sigma^e \\bmod n) - ${b}$.`, 'add'), S(`$H(m) = m \\oplus \\texttt{${c}}$, a public constant`, 1, 'XOR with the constant again runs it backwards.', 'xor'), S(`$H(m) = m^${k} \\bmod n$`, 1, `Take $\\sigma = 2^${k}$: then $\\sigma^e = (2^e)^${k} = H(2^e)$.`, 'pow'), S(`$H(m) = ${g}^m \\bmod n$`, 1, `Take $\\sigma = ${g}$: then $\\sigma^e = ${g}^e = H(e)$.`, 'exp')];
      const hard = 'Every route needs a message with a chosen SHA-256 output, and no way to find one is known.';
      const no = [S('$H(m)$ is SHA-256 of $m$, padded as in PKCS #1 v1.5', 0, hard, 'pkcs'), S('$H(m)$ is SHA-256 of $m$ in the PSS encoding, with a fresh salt', 0, hard, 'pss'), S(`$H(m)$ is SHA-256 of $m$, XORed with $\\texttt{${c}}$`, 0, hard, 'shaxor'), S('$H(m)$ is the square of SHA-256 of $m$, mod $n$', 0, `Squaring adds structure, but the forger still needs a message whose SHA-256 output is a chosen number.`, 'shasq'), S(`$H(m)$ is SHA-256 of $m$, plus ${b}`, 0, hard, 'shaadd')];
      return tick(r, `RSA signs $\\sigma = H(m)^d \\bmod n$ and accepts when $\\sigma^e \\equiv H(m) \\pmod n$, with $e = ${e}$ and a large $n$ whose factors only the signer knows. For which choices of $H$ can someone with no signatures at all make a valid pair $(m, \\sigma)$?`, mixed(r, [...yes, ...no]), { keep: true, head: 'Hash', words: ['can be forged', 'cannot, as far as is known'], lead: ['Choose $\\sigma$ first. A forgery then needs a message with $H(m) = \\sigma^e$, which is easy when $H$ has structure that runs backwards'], data: { e } });
    }]),

  K('signature-padding', 'Padding and the lazy verifier', '22.2',
    [1450, 60, (r) => {
      const [hn, pre, D] = pick(r, [['SHA-1', 15, 20], ['SHA-224', 19, 28], ['SHA-256', 19, 32], ['SHA-384', 19, 48], ['SHA-512', 19, 64]]), k = int(r, 128, 512), ff = r() < 0.5;
      return num(`An RSA modulus is ${k} bytes long. PKCS #1 v1.5 fills a block of that length with 00 01, then bytes FF, then 00, then the ${pre}-byte name of ${hn}, then its ${D}-byte digest. ${ff ? 'How many FF bytes are there?' : 'Counting bytes from the left, starting at 1, at which byte does the digest begin?'}`, ff ? k - 3 - pre - D : k - D + 1, [`Fixed parts: 3 bytes for 00, 01 and 00, ${pre} for the name and ${D} for the digest, ${3 + pre + D} in all`, ff ? `$${k} - ${3 + pre + D} = ${k - 3 - pre - D}$ bytes of FF` : `The digest is the last ${D} bytes, so it begins at byte $${k} - ${D} + 1 = ${k - D + 1}$`, 'A careful verifier rebuilds this whole block itself and compares every byte, instead of parsing it from the left']);
    }],
    [1900, 120, (r) => {
      const B = 8 * int(r, 128, 512), e = pick(r, [3, 5, 7]), P = Math.round(B / e), up = Math.round((B * (e - 1)) / e);
      return num(`A lazy verifier with a ${B}-bit RSA modulus and $e = ${e}$ checks only the top $P$ bits of $\\sigma^e$, where the format and digest sit, and ignores the rest. A forger wants a whole number $\\sigma$ whose ${e === 3 ? 'cube' : `${e}th power`}, below $n$, starts with the wanted $P$ bits. Roughly up to which $P$ can she always find one?`, P, [`$\\sigma^{${e}}$ is about $2^{${B}}$, so $\\sigma$ is about $2^{${(B / e).toFixed(1)}}$`, `Moving from $\\sigma$ to $\\sigma + 1$ moves $\\sigma^{${e}}$ by about $${e}\\sigma^{${e - 1}}$, roughly $2^{${up}}$`, `The free low part spans $2^{${B} - P}$ values, so some power lands in it once $${B} - P$ passes ${up}`, `That is $P$ up to about $${B}/${e} \\approx ${P}$. For $e = 65537$ it is almost nothing, which is why the 2006 forgery needed $e = 3$`], { near: Math.max(3, Math.round(P * 0.03)) });
    }],
    [2050, 150, (r) => {
      const k = pick(r, [6, 7, 8]), M = 2 ** k, e = pick(r, [3, 5, 7, 11, 13]), D = 2 * int(r, 1, M / 2 - 1) + 1, o = 2 ** (k - 2), ei = inv(e, o), s = pw(D, ei, M), sq = range(k - 2, (i) => pw(D, 2 ** (i + 1), M)); if (s === D) return null;
      return num(`A careless RSA verifier with $e = ${e}$ looks only at the lowest ${k} bits of $\\sigma^e \\bmod n$, where the digest ends. There the digest has the odd value ${D}. Which odd $\\sigma$ from 1 to ${M - 1} passes, made with no key at all?`, s, [`$\\sigma$ is tiny, so $\\sigma^{${e}}$ is below $n$ and the reduction mod $n$ changes nothing. Only $\\sigma^{${e}} \\bmod ${M}$ matters`, `Every odd $x$ has $x^{${o}} \\equiv 1 \\pmod{${M}}$. So raising to $e'$ with $${e}e' \\equiv 1 \\pmod{${o}}$ undoes the power ${e}: $e' = ${ei}$`, `Squaring again and again, mod ${M}: ${sq.map((x, i) => `$${D}^{${2 ** (i + 1)}} \\equiv ${x}$`).join(', ')}`, `$\\sigma \\equiv ${D}^{${ei}} \\equiv ${s}$. Check: $${s}^{${e}} \\equiv ${D} \\pmod{${M}}$`, 'A real forger does this for all the digest bits at once. Checking the low end of the block is never safe for small $e$']);
    }]),

  K('dsa', 'DSA, ECDSA and their nonces', '22.3',
    [1450, 70, (r) => {
      const n = pick(r, primes(19, 101)), d = int(r, 2, n - 1), k = int(r, 2, n - 1), h = int(r, 1, n - 1), R = int(r, 1, n - 1), t = mod(h + d * R, n), s = mod(inv(k, n) * t, n); if (!s) return null;
      return num(`ECDSA with a base point of prime order $n = ${n}$. The private key is $d = ${d}$ and the nonce $k = ${k}$, and the $x$-coordinate of $kG$, reduced mod ${n}, is $r = ${R}$. Sign the hash $h = ${h}$: what is $s = k^{-1}(h + dr) \\bmod ${n}$?`, s, [invStep(k, n), `$h + dr = ${h} + ${d} \\times ${R} = ${h + d * R} \\equiv ${t} \\pmod{${n}}$`, `$s \\equiv ${inv(k, n)} \\times ${t} \\equiv ${s}$, so the signature is $(${R}, ${s})$`, 'Both $d$ and $k$ enter $s$. Anyone who learns one of them, with the signature, learns the other']);
    }],
    [1600, 80, (r) => {
      const c = int(r, 1000, 9000), b = int(r, 16, 32), t = int(r, 4, 8), z = int(r, 2, 99);
      const all = [S('$k$ drawn fresh from a good random generator for each signature', 1, 'Each signature then has its own unknown, so the equations never pin down $d$.', 'rand'), S('$k = \\text{HMAC}(d, h)$, the idea of RFC 6979', 1, 'Nobody without $d$ can predict it, and different hashes give unrelated nonces.', 'hmac'), S('$k = \\text{HMAC}(d, h)$, with one message signed twice', 1, 'The same $k$ gives the same signature twice, which tells nothing new.', 'twice'),
        S('$k = \\text{SHA-256}(h)$', 0, 'Anyone can compute $k$, and then $d = (sk - h)/r$ from one signature.', 'sha'), S('$k = \\text{SHA-256}(d)$', 0, 'The same $k$ for every message: two signatures share $r$ and give $d$.', 'shad'), S(`$k$ from a counter: ${c}, ${c + 1}, ${c + 2} and so on`, 0, 'Two signatures give two equations in $d$ and the first $k$.', 'count'),
        S(`$k$ from a generator seeded with a ${b}-bit clock value`, 0, `Only $2^{${b}}$ nonces are possible: try each against one signature.`, 'seed'), S(`$k$ random, except that its top ${t} bits are always 0`, 0, 'A small bias over many signatures gives $d$ by lattice methods.', 'bias'), S(`$k = h + ${z}$`, 0, 'Anyone can compute $k$ from the hash.', 'hz')];
      return tick(r, 'Which ways of choosing the ECDSA nonce $k$ keep the private key $d$ safe?', mixed(r, all), { keep: true, head: 'Nonce', words: ['is safe', 'gives $d$ away'], lead: ['Each signature is one equation $sk \\equiv h + rd$. It is safe only while every $k$ is a fresh unknown nobody can guess'] });
    }],
    [1700, 100, (r) => {
      const [p, q] = pick(r, SG.filter((x) => x[1] >= 11)), g = ofOrder(r, p, q), x = int(r, 2, q - 1), k = int(r, 2, q - 1), h = int(r, 1, q - 1), R = pw(g, k, p) % q; if (R < 2) return null; const s = mod(inv(k, q) * (h + x * R), q); if (!s) return null; const t = mod(s * k - h, q);
      return num(`DSA with $p = ${p}$, $q = ${q}$, $g = ${g}$. A signature on hash ${h} is $(r, s) = (${R}, ${s})$, and a timing leak gave away its nonce, $k = ${k}$. Find the private key $x$, from 1 to ${q - 1}.`, x, [`Signing used $sk \\equiv h + xr \\pmod{${q}}$, and now only $x$ is unknown`, `$sk - h = ${s} \\times ${k} - ${h} \\equiv ${t}$`, invStep(R, q), `$x \\equiv ${t} \\times ${inv(R, q)} \\equiv ${x} \\pmod{${q}}$. One leaked nonce is worth the whole key`]);
    }],
    [2150, 200, (r) => {
      const [p, q] = pick(r, SG.filter((x) => x[1] >= 13)), g = ofOrder(r, p, q), x = int(r, 2, q - 1), k1 = int(r, 2, q - 1), a = int(r, 2, 9), b = int(r, 1, q - 1), k2 = mod(a * k1 + b, q), h1 = int(r, 1, q - 1), h2 = int(r, 1, q - 1); if (!k2 || k2 === k1 || h1 === h2) return null;
      const r1 = pw(g, k1, p) % q, r2 = pw(g, k2, p) % q; if (!r1 || !r2) return null; const s1 = mod(inv(k1, q) * (h1 + x * r1), q), s2 = mod(inv(k2, q) * (h2 + x * r2), q); if (!s1 || !s2) return null;
      const C = mod(a * s2 * r1 - s1 * r2, q), Rr = mod(s1 * h2 - a * s2 * h1 - s1 * s2 * b, q); if (!C) return null;
      const co = (u, t) => (u === 1 ? t : `${u}${t}`), by = (u) => (u === 1 ? '' : `${u}`);
      return num(`A DSA signer with $q = ${q}$ makes each nonce from the last: $k_2 = ${a}k_1 + ${b} \\bmod ${q}$. It signed hash ${h1} as $(r_1, s_1) = (${r1}, ${s1})$, then hash ${h2} as $(r_2, s_2) = (${r2}, ${s2})$. Find the private key $x$, from 1 to ${q - 1}.`, x, [`Two equations: $${co(s1, 'k_1')} \\equiv ${h1} + ${co(r1, 'x')}$ and $${by(s2)}(${a}k_1 + ${b}) \\equiv ${h2} + ${co(r2, 'x')} \\pmod{${q}}$`, `Multiply the second by $s_1 = ${s1}$ and put in $s_1k_1 = ${h1} + ${co(r1, 'x')}$: $${a} \\cdot ${s2}(${h1} + ${co(r1, 'x')}) + ${s1} \\cdot ${s2} \\cdot ${b} \\equiv ${by(s1)}(${h2} + ${co(r2, 'x')})$`, `Collect the terms in $x$: $${co(C, 'x')} \\equiv ${Rr} \\pmod{${q}}$`, invStep(C, q), `$x \\equiv ${Rr} \\times ${inv(C, q)} \\equiv ${x}$. A known link between nonces is as fatal as reuse: two equations, two unknowns`]);
    }]),

  K('signature-malleability', 'Twin signatures', '22.4',
    [1400, 50, (r) => {
      const n = pick(r, primes(19, 199)), R = int(r, 1, n - 1), s = int(r, 1, n - 1), lo = Math.min(s, n - s);
      return nums(`ECDSA on a group of prime order $n = ${n}$: $(r, s) = (${R}, ${s})$ is a valid signature. Give the other value of $s$ that makes a valid signature with the same $r$ on the same message, and the one of the two that the low-$s$ rule keeps.`, [['Twin s', n - s], ['Kept by the low-s rule', lo]], [`The twin is $(r, n - s) = (${R}, ${n - s})$: changing the sign of $s$ sends the verifier to the mirror point, with the same $x$`, `The low-$s$ rule keeps only $s \\le (n - 1)/2 = ${(n - 1) / 2}$, so ${lo}`, 'Nobody without the key can now make a second signature for the same message, so a signature can safely name a transaction']);
    }],
    [1700, 100, (r) => {
      const n = pick(r, primes(19, 103)), h = int(r, 1, n - 1), R = int(r, 1, n - 1), s = int(r, 2, n - 1), w = inv(s, n), u1 = mod(h * w, n), u2 = mod(R * w, n);
      return nums(`ECDSA with $n = ${n}$, hash $h = ${h}$ and signature $(r, s) = (${R}, ${s})$. The verifier finds $w = s^{-1}$, $u_1 = hw$ and $u_2 = rw$, all mod ${n}, and then the point $u_1G + u_2Q$. Find $u_1$ and $u_2$, then the same two numbers for the twin $(r, n - s)$.`, [['u1', u1], ['u2', u2], ['u1 for the twin', mod(-u1, n)], ['u2 for the twin', mod(-u2, n)]], [invStep(s, n), `$u_1 \\equiv ${h} \\times ${w} \\equiv ${u1}$ and $u_2 \\equiv ${R} \\times ${w} \\equiv ${u2}$`, `The twin has $(n - s)^{-1} \\equiv -w$, so both numbers change sign: ${mod(-u1, n)} and ${mod(-u2, n)}`, 'So the twin reaches $-(u_1G + u_2Q)$, the mirror image, whose $x$-coordinate is the same. Both are accepted']);
    }],
    [1900, 110, (r) => {
      const l = pick(r, primes(17, 61)), w = pick(r, [6, 7, 8, 9]), top = 2 ** w - 1, S0 = int(r, 0, l - 1), c = Math.floor((top - S0) / l) + 1; if (c < 3) return null;
      return num(`In a toy EdDSA the base point $B$ has prime order $\\ell = ${l}$, and $S$ travels as a ${w}-bit number, 0 to ${top}. A verifier checks $SB = R + kA$ but never that $S < \\ell$. A genuine signature has $S = ${S0}$. How many ${w}-bit values of $S$, this one included, pass with the same $R$?`, c, [`$B$ has order ${l}, so $SB$ depends only on $S$ mod ${l}`, `The values are $${S0}, ${S0 + l}, ${S0 + 2 * l}, \\ldots$ up to ${top}`, `$\\lfloor (${top} - ${S0})/${l} \\rfloor + 1 = ${c}$`, 'RFC 8032 rejects $S \\ge \\ell$, which leaves exactly one: that is what makes Ed25519 strongly unforgeable']);
    }]),

  K('schnorr-eddsa', 'EdDSA and the family of schemes', 22,
    [1250, 50, (r) => {
      const [X, Y] = sample(r, SZ, 2), kk = int(r, 2, 12), ss = kk + int(r, 0, 10);
      return nums(`A handshake carries ${kk} public keys and ${ss} signatures. With the sizes in the table, how many bytes do they take in all with ${X[0]}, and with ${Y[0]}?`, [[X[0], kk * X[1] + ss * X[2]], [Y[0], kk * Y[1] + ss * Y[2]]], [`${X[0]}: $${kk} \\times ${X[1]} + ${ss} \\times ${X[2]} = ${kk * X[1] + ss * X[2]}$`, `${Y[0]}: $${kk} \\times ${Y[1]} + ${ss} \\times ${Y[2]} = ${kk * Y[1] + ss * Y[2]}$`, 'Curve keys are small because the best attack on a good curve is generic, while RSA and DSA keys must outgrow sub-exponential attacks'], { show: tab(['Scheme', 'Public key', 'Signature'], SZ.map((x) => [x[0], `${x[1]} bytes`, `${x[2]} bytes`])) });
    }],
    [1400, 60, (r) => {
      const l = pick(r, primes(11, 97)), a = int(r, 2, l - 1), n = int(r, 2, l - 1), k = int(r, 2, l - 1), S0 = mod(n + k * a, l);
      return num(`EdDSA works in a group of prime order $\\ell = ${l}$ generated by $B$. The secret scalar is $a = ${a}$, so $A = ${a}B$. The nonce is $r = ${n}$, so $R = ${n}B$, and the hash gives the challenge $k = ${k}$. What is $S = r + ka \\bmod \\ell$?`, S0, [`$r + ka = ${n} + ${k} \\times ${a} = ${n + k * a}$`, `Reduced mod ${l}: $S = ${S0}$`, `Check: $R + kA = (${n} + ${k} \\times ${a})B = ${S0}B = SB$. No inverse was needed, unlike ECDSA`]);
    }],
    [1700, 100, (r) => {
      const l = pick(r, primes(23, 199)), a = int(r, 2, l - 1), n = int(r, 2, l - 1), k1 = int(r, 1, l - 1), k2 = int(r, 1, l - 1); if (k1 === k2) return null; const S1 = mod(n + k1 * a, l), S2 = mod(n + k2 * a, l), dS = mod(S1 - S2, l), dk = mod(k1 - k2, l);
      return num(`Two Schnorr signatures in a group of prime order $\\ell = ${l}$ share the same $R$, because a nonce was used twice. Their challenges are $k_1 = ${k1}$ and $k_2 = ${k2}$, and their responses $S_1 = ${S1}$ and $S_2 = ${S2}$, where $S = r + ka \\bmod \\ell$. Find the secret $a$.`, a, [`Subtract: $S_1 - S_2 \\equiv (k_1 - k_2)a$, so $${dS} \\equiv ${dk}a \\pmod{${l}}$`, invStep(dk, l), `$a \\equiv ${dS} \\times ${inv(dk, l)} \\equiv ${a}$`, 'Ed25519 makes $r$ from a secret prefix and the message, so one nonce never meets two messages']);
    }],
    [2050, 150, (r) => {
      const key = r() < 0.5, all = []; for (const n of Object.keys(NONCE)) for (const c of Object.keys(CHAL)) all.push(S(`nonce: ${NONCE[n]}; challenge ${CHAL[c]}`, key ? keyLost(n, c) : canSign(n, c), designWhy(n, c, key), `${n} ${c}`));
      return tick(r, `A Schnorr-style scheme signs $M$ with $R = rB$ and $S = r + ka$, and checks $SB = R + kA$. Each design below sets the nonce $r$ and the challenge $k$ its own way. An attacker sees signatures on two different messages. In which designs can she ${key ? 'recover the secret $a$' : 'then sign a third message of her choice'}?`, mixed(r, all), { keep: true, head: 'Design', words: key ? ['gives $a$ away', 'keeps $a$'] : ['can be forged', 'cannot'], lead: [key ? 'Each signature is one equation $S = r + ka$. The key falls when the nonces add no new unknowns' : 'She can sign if she gets $a$, or if the check stops tying $R$ or $M$ into the challenge'], data: { key } });
    }]),

  K('signature-promises', 'What a signature promises', '22.5',
    [1300, 60, (r) => {
      const [A, B] = sample(r, NAMES, 2), t = pick(r, ['gate command', 'payment order', 'firmware update', 'contract', 'meter reading']), real = r() < 0.5;
      const resign = `Eve signs the changed text with her own key and sends that key along, and ${B} checks with whatever key arrives.`;
      const all = [S(`Eve changes one byte of the ${t} on the way`, real, real ? 'The signature covers every byte.' : resign, 'flip'), S(`Eve adds a line to the end of the ${t}`, real, real ? 'That is a different message, and its signature fails.' : resign, 'add'),
        S(`Eve forwards a signed ${t} meant for ${B} to someone else who trusts ${A}`, 0, `Nothing signed names ${B}, so it is valid anywhere.`, 'fwd'), S(`Eve delivers two signed ${t}s in the opposite order`, 0, 'Each is still validly signed; only a counter inside would show the order.', 'order'), S(`Eve sends last week’s signed ${t} again`, 0, 'It is still valid. A counter, a nonce or a time inside what is signed is needed.', 'replay'), S(`Eve reads the ${t} as it passes`, 0, 'A signature hides nothing. That needs encryption.', 'read'),
        S(`Eve signs a ${t} with her own key and says it is from ${A}`, real, real ? `${B} checks with ${A}’s genuine key, so Eve’s signature fails.` : `${B} checks with whatever key arrives, so Eve’s key passes. Tying keys to names is the job of certificates.`, 'own'), S(`${A}, whose key never left them, later denies sending the ${t}`, real, real ? 'Only that key could have made the signature.' : `A key that merely arrived with the ${t} is not tied to ${A}, so ${A} can say it was someone else’s.`, 'deny'), S(`Eve alters a word of the ${t} but passes on ${A}’s signature, and the key with it, untouched`, 1, 'The signature was made on the old bytes, so it fails on the new ones under that same key.', 'alter'), S(`Eve cuts the ${t} short and passes on ${A}’s original signature and key`, 1, 'A signature on the whole text fails on part of it.', 'cut'),
        S(`Eve steals ${A}’s signing key and signs a new ${t}`, 0, 'A stolen key makes signatures nobody can tell from real ones.', 'stolen'), S(`Eve gets ${A}’s device to sign a raw digest it cannot display`, 0, 'The key processed the bytes, but nobody read them.', 'blind')];
      return tick(r, `${A} signs every ${t} sent to ${B}. ${B} ${real ? `holds ${A}’s genuine public key` : 'checks each signature with the public key that is sent along with it'}. Which of these attacks does the signature alone stop?`, mixed(r, all), { keep: true, head: 'Attack', words: ['is stopped', 'is not stopped'], lead: ['A valid signature says only that the holder of the key signed these exact bytes'], data: { real } });
    }],
    [1800, 130, (r) => {
      const [A, B, C] = sample(r, NAMES.filter((x) => x[0] !== 'E'), 3), F = r() < 0.5, all = [];
      for (const order of ['StE', 'EtS']) for (const pre of ['', `to ${B}`, `from ${A}`, `from ${A} to ${B}`]) { const inside = pre ? `“${pre}: m”` : '“m”', s = order === 'StE' ? `Sign, then encrypt: ${A} sends $E_{${B[0]}}(x, \\text{Sig}_{${A[0]}}(x))$, $x$ = ${inside}` : `Encrypt, then sign: ${A} sends $c = E_{${B[0]}}(x)$ and $\\text{Sig}_{${A[0]}}(c)$, $x$ = ${inside}`;
        const stop = F ? order === 'EtS' || pre.includes('to') : order === 'StE' || pre.includes('from'), why = F ? (order === 'EtS' ? `${A}’s signature covers a ciphertext for ${B}, which ${C} cannot open.` : pre.includes('to') ? `${C} reads “to ${B}” inside the signed words.` : `${B} can open it and re-encrypt the signed $x$ for ${C}, and nothing in $x$ names the reader.`) : (order === 'StE' ? 'The signature is inside the encryption, out of Eve’s reach.' : pre.includes('from') ? `${B} reads “from ${A}” inside, which does not match Eve’s signature.` : 'Eve can drop the outer signature and sign $c$ herself.');
        all.push(S(s, stop, why, `${order} ${pre}`)); }
      return tick(r, `${A} wants to send ${B} a message m, signed and encrypted. ${F ? `Can ${B} pass it on so that ${C} believes ${A} wrote to ${C}?` : `Can Eve, who knows no secrets, make ${B} believe that Eve wrote m?`} Which designs stop that?`, mixed(r, all), { keep: true, head: 'Design', words: ['stops it', 'does not'], lead: ['Bind the names inside what is protected: the reader inside the signed part, the writer inside the encrypted part'], data: { F, A, B, C } });
    }]),
];
export const lessons = {};
