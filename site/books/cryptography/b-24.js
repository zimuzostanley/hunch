// Chapter 24: certificates. A chain checked by hand, which forgeries a lazy client lets through, name constraints, how long a stolen key works,
// trust as an OR, Merkle audit paths and cheating logs, what domain validation proves, and the web of trust.
import { K, LET, NAMES, S, int, listAnd, mixed, nums, pick, pickP, pw, range, sample, shuffle, tick } from './b-lib.js';

const ABC = 'ABCD';
// RSA moduli with e = 3 allowed: both primes are 2 mod 3.
const MODS = [[5, 11], [5, 17], [11, 17], [5, 23]].map(([p, q]) => ({ n: p * q, d: [...Array(p * q).keys()].find((d) => d > 0 && (3 * d) % ((p - 1) * (q - 1)) === 1) }));

const CHECKS = { ca: 'the cA flag', date: 'the dates', name: 'the site name', rev: 'revocation', anchor: 'the root store' };
const ATTACKS = [['Eve signs a certificate for bank.example with the key of her own certificate for eve.example, which says cA = FALSE', ['ca']], ['Eve uses a stolen bank.example key whose certificate expired last year', ['date']],
  ['Eve signs for bank.example with the key of her eve.example certificate (cA = FALSE), which expired last month', ['ca', 'date']], ['Eve shows visitors of bank.example her own valid certificate for eve.example', ['name']],
  ['Eve uses a stolen bank.example key whose certificate is in date but revoked', ['rev']], ['Eve sends a chain for bank.example that ends in a root she made herself', ['anchor']],
  ['Eve shows visitors of bank.example her eve.example certificate, which was revoked last week', ['name', 'rev']], ['Eve signs for bank.example under a root she made, with a certificate that expired', ['anchor', 'date']]];

const within = (name, S) => name === S || name.endsWith(`.${S}`);
const REV = { crl: (c) => `Revocation lists pushed in browser updates every ${c.f} days`, soft: () => 'Live OCSP; no answer means carry on, and the thief blocks answers', hard: () => 'Live OCSP, with the browser’s fresh nonce in every answer; no answer means refuse', must: (c) => `Must-Staple; each signed status lasts ${c.f} days`, staple: () => 'Stapling without Must-Staple; no staple means carry on', short: (c) => `No revocation, but certificates last only ${c.l} days and are renewed back to back from day 0` };
const stopOf = (k, c) => ({ crl: c.rv + c.f, soft: c.exp, hard: c.rv, must: c.rv + c.f, staple: c.exp, short: (Math.floor(c.t / c.l) + 1) * c.l })[k];

// RFC 6962 trees over leaves a..b: the left part holds the largest power of 2 below the count.
const nm = (a, b) => (a === b ? `h_{${a}}` : `H_{${a}..${b}}`);
const big = (m) => { let k = 1; while (k * 2 < m) k *= 2; return k; };
const rfcSplit = (n) => `${big(n)} + ${n - big(n)}`;
const rfc = (i, a, b) => { if (a === b) return { sib: [], up: [] }; const k = big(b - a + 1), mid = a + k - 1, left = i <= mid, sub = left ? rfc(i, a, mid) : rfc(i, mid + 1, b); return { sib: [...sub.sib, left ? nm(mid + 1, b) : nm(a, mid)], up: [...sub.up, nm(a, b)] }; };
const LOG = [['issues a timestamp promising to add a certificate, then never adds it', 'browsers or auditors later ask the log for proof the certificate was included', 'nobody ever asks the log for proof of inclusion'],
  ['deletes an old entry and signs a new root without it', 'a monitor that kept an earlier root asks for proof the new tree extends it', 'nobody keeps old roots or asks for such proofs'],
  ['shows one tree to the bank’s monitor and another, holding a false certificate, to users', 'users and monitors compare the signed roots they were given', 'nobody compares the roots they were given'],
  ['sends a made-up proof that an unlogged certificate is in the tree', 'the client recomputes the root from the proof', null],
  ['adds a certificate a week after the deadline it promised', 'auditors ask for proof of inclusion once the deadline has passed', null],
  ['signs two different roots for the same number of entries', 'two monitors swap the roots they were sent', 'every monitor talks only to the log'],
  ['swaps one logged certificate for another, keeping the same number of entries', 'the bank’s monitor checks that the new root extends the one it saw before', 'no one who saw the old root looks again']];

const CHAL = { 'HTTP-01': 'serve a file at /.well-known/acme-challenge/ on port 80', 'DNS-01': 'publish a TXT record in the domain’s DNS', 'TLS-ALPN-01': 'answer a special TLS handshake on port 443' };
const CAN = [['can upload files anywhere on the site’s web server', ['HTTP-01']], ['can edit the domain’s DNS records', ['HTTP-01', 'DNS-01', 'TLS-ALPN-01']], ['can reroute the site’s IP address near the CA, but not the DNS servers’ addresses', ['HTTP-01', 'TLS-ALPN-01']],
  ['controls only the TLS service on port 443, and port 80 does not redirect to it', ['TLS-ALPN-01']], ['can read the CA’s challenge on the network but change nothing', []]];

// Toy RSA keys: p < q primes up to 23, e in 3, 5, 7 coprime to phi, n at most 260.
const SMALL = []; for (const p of [3, 5, 7, 11, 13, 17, 19, 23]) for (const q of [5, 7, 11, 13, 17, 19, 23]) for (const e of [3, 5, 7]) { const f = (p - 1) * (q - 1), n = p * q, d = [...Array(f).keys()].find((x) => x > 1 && (x * e) % f === 1); if (p < q && n <= 260 && d && d !== e) SMALL.push({ p, q, n, e, d, f }); }
const sqm = (h, d, n) => { const bits = d.toString(2), sq = [h % n]; for (let i = 1; i < bits.length; i++) sq.push((sq[i - 1] * sq[i - 1]) % n); const used = [...bits].reverse().map((b, i) => (b === '1' ? i : -1)).filter((i) => i >= 0); return { sq, used }; };

export const skills = [
  K('toy-certificate', 'A certificate by hand', 24,
    [1150, 50, (r) => {
      const { n, d } = pick(r, SMALL.filter((k) => k.e === 3)), h = int(r, 2, n - 2), good = r() < 0.5, s = good ? pw(h, d, n) : (pw(h, d, n) + int(r, 1, 5)) % n, v = pw(s, 3, n); if (!good && v === h) return null;
      return nums(`A toy CA has public key $(n, e) = (${n}, 3)$. A certificate’s body hashes to $h = ${h}$ and carries the signature $\\sigma = ${s}$. What does a browser compute from $\\sigma$, and does it accept? Answer 1 for yes, 0 for no.`, [['$\\sigma^3 \\bmod n$', v], ['Accept', v === h ? 1 : 0]], [`$${s}^2 = ${s * s} \\equiv ${(s * s) % n}$`, `$${(s * s) % n} \\times ${s} = ${((s * s) % n) * s} \\equiv ${v} \\pmod{${n}}$`, v === h ? `${v} is the hash of the body: accepted` : `${v} is not ${h}: the body was changed, or the CA did not sign it`]);
    }],
    [1550, 120, (r) => {
      const { p, q, n, e, d, f } = pick(r, SMALL.filter((k) => k.n <= 120)), h = int(r, 2, n - 2), s = pw(h, d, n), { sq, used } = sqm(h, d, n); if (used.length > 4 || s === h) return null;
      return nums(`A toy CA picks primes $p = ${p}$ and $q = ${q}$ and public exponent $e = ${e}$. Its private exponent $d$ is the inverse of $e$ mod $(p-1)(q-1)$, between 1 and $(p-1)(q-1)$. It signs a certificate whose body hashes to $h = ${h}$ by $\\sigma = h^d \\bmod n$. What are $d$ and $\\sigma$?`, [['$d$', d], ['$\\sigma$', s]], [`$n = ${n}$ and $\\varphi = ${p - 1} \\times ${q - 1} = ${f}$. $${e} \\times ${d} = ${e * d} = ${(e * d - 1) / f} \\times ${f} + 1$, so $d = ${d}$`, `$${d} = ${used.map((i) => 2 ** i).join(' + ')}$`, `Squaring again and again, $h, h^2, h^4, \\ldots$ are ${sq.join(', ')}`, `$\\sigma \\equiv ${used.map((i) => sq[i]).join(' \\times ')} \\equiv ${s} \\pmod{${n}}$`, `Check: $${s}^{${e}} \\equiv ${pw(s, e, n)} = h$`]);
    }]),

  K('chain-validity', 'Checking a certificate chain', '24.1',
    [1450, 120, (r) => {
      const [R, I] = sample(r, MODS, 2), hi = int(r, 2, R.n - 1), names = sample(r, ['shop.example', 'mail.example', 'pay.example', 'docs.example'], int(r, 2, 3)), leaves = names.map((nm) => ({ nm, h: int(r, 2, I.n - 1) })), bad = new Set(sample(r, range(names.length + 1), int(r, 0, 2)));
      const sig = (h, M, i) => { const s = pw(h, M.d, M.n); return bad.has(i) ? (s + int(r, 1, 6)) % M.n : s; }, si = sig(hi, R, 0), ls = leaves.map((l, j) => ({ ...l, s: sig(l.h, I, j + 1) })); if (pw(si, 3, R.n) === hi && bad.has(0)) return null; if (ls.some((l, j) => bad.has(j + 1) && pw(l.s, 3, I.n) === l.h)) return null;
      const okI = pw(si, 3, R.n) === hi, rows = [['Hill CA', `root (${R.n}, 3)`, hi, si], ...ls.map((l) => [l.nm, `Hill CA (${I.n}, 3)`, l.h, l.s])], trusted = rows.map((x, j) => (j === 0 ? okI : okI && pw(ls[j - 1].s, 3, I.n) === ls[j - 1].h));
      return { kind: 'text', ask: `A browser trusts only the root key $(${R.n}, 3)$. The intermediate Hill CA has key $(${I.n}, 3)$. A certificate checks when $s^3 \\bmod n$ equals the hash $h$ of its body, with $n$ from its issuer’s key. Which certificates does the browser trust? Type the letters in order, or NONE.`,
        show: { table: { head: ['', 'certificate', 'checked with', 'h', 's'], rows: rows.map((x, j) => [ABC[j], ...x.map(String)]) } }, answer: rows.map((_, j) => (trusted[j] ? ABC[j] : '')).join('') || 'NONE', hint: 'letters in order, like AC, or NONE',
        steps: [`$${si}^3 \\bmod ${R.n} = ${pw(si, 3, R.n)}$, ${okI ? 'which is' : 'not'} $${hi}$: Hill CA is ${okI ? 'trusted, so its key can vouch' : 'not trusted, so nothing it signed counts'}`, ...ls.map((l, j) => `${ABC[j + 1]}: $${l.s}^3 \\bmod ${I.n} = ${pw(l.s, 3, I.n)}$${pw(l.s, 3, I.n) === l.h ? ` matches ${l.h}` : `, not ${l.h}`}${okI ? '' : ', but its issuer failed'}`)], data: { trusted } };
    }],
    [1900, 130, (r) => {
      const skip = sample(r, Object.keys(CHECKS), int(r, 1, 2)), rows = mixed(r, ATTACKS.map(([s, need], i) => S(s, need.every((c) => skip.includes(c)), need.every((c) => skip.includes(c)) ? `It only gets past ${listAnd(need.map((c) => CHECKS[c]))}, which ${need.length > 1 ? 'are' : 'is'} skipped.` : `It fails the check of ${CHECKS[need.find((c) => !skip.includes(c))]}, which the client still makes.`, String(i))));
      return tick(r, `A client checks every signature in a chain properly, but skips ${listAnd(skip.map((c) => CHECKS[c]))}. Which of these attacks now succeed?`, rows, { keep: true, head: 'Attack', words: ['succeeds', 'fails'], lead: ['An attack succeeds only if every check it would fail is one of those skipped'], data: { skip } });
    }],
    [2050, 150, (r) => {
      const all = []; for (const S0 of ['gov.uk', 'bank.example']) for (const L0 of [`tax.${S0}`, `a.b.${S0}`, S0, `evil${S0}`, `${S0}.evil.example`]) for (const p of [0, 1]) for (const sub of [false, true]) { const nameOk = within(L0, S0), pathOk = !sub || p >= 1, ok = nameOk && pathOk; all.push(S(`Hill CA: names under ${S0} only, path length ${p}. ${sub ? 'Hill CA signs a sub-CA, which signs' : 'Hill CA signs'} a leaf for ${L0}`, ok, !nameOk ? `${L0} is not ${S0} with whole labels added on the left.` : !pathOk ? 'Path length 0 allows no CA below Hill CA.' : `${L0 === S0 ? `${L0} is the given name itself` : `${L0} is ${S0} with labels added on the left`}, and the path length allows ${sub ? 'one CA' : 'it'}.`, `${S0}${L0}${p}${sub}`)); }
      return tick(r, 'Each row gives an intermediate’s limits and what it signed. The browser enforces name constraints, which allow a name only if it is the given name with zero or more whole labels added on the left, and path lengths, the most CAs allowed below. In which rows is the leaf accepted?', mixed(r, all), { keep: true, head: 'Chain', words: ['is accepted', 'is rejected'], lead: ['A name matches by whole labels, not by letters, and the path length counts the CAs below'] });
    }]),

  K('revocation', 'Revocation and exposure windows', '24.2',
    [1700, 120, (r) => {
      const t = int(r, 20, 60), c = { t, rv: t + int(r, 1, 8), exp: t + int(r, 30, 70), f: pick(r, [3, 4, 5, 7]), l: pick(r, [6, 7, 10, 14]) }, D = int(r, 6, 16), keys = shuffle(r, Object.keys(REV)).slice(0, 4);
      const rows = keys.map((k) => { const stop = Math.min(c.exp, stopOf(k, c)), n = stop - t; return S(REV[k](c), n <= D, `The thief is stopped on day ${stop}, ${n} days after the theft.`, k); });
      return tick(r, `A site’s key is stolen on day ${t}. Its certificate is revoked on day ${c.rv} and would expire on day ${c.exp}. The thief can intercept and block the browser’s traffic to the site and to the CA, but not its update channel. With which designs is the thief certain to be refused within ${D} days of the theft?`, rows, { keep: true, head: 'Design', words: ['within the time', 'too late'], lead: ['Take the worst case: the thief blocks anything that can be blocked, and any copy that is still valid is replayed'], data: c });
    }]),

  K('merkle-audit', 'Proofs from a transparency log', '24.4',
    [1300, 60, (r) => {
      const N = r() < 0.05 ? pick(r, [1e3, 1e4, 1e5, 1e6, 1e9, 2 ** int(r, 3, 20)]) : Math.round(10 ** (0.7 + 6 * r())), H = Math.ceil(Math.log2(N) - 1e-9);
      return nums(`A transparency log holds ${N.toLocaleString('en-GB')} certificates in a balanced Merkle tree, with SHA-256. At most how many sibling hashes does a proof that one certificate is in the log contain, and how many bytes is that?`, [['Hashes', H], ['Bytes', 32 * H]], [`One sibling for each level of the tree: the least $k$ with $2^{${'k'}} \\ge ${N}$`, `$2^{${H}} = ${2 ** H} \\ge ${N}$${H > 0 ? ` but $2^{${H - 1}} = ${2 ** (H - 1)}$ is not` : ''}, so ${H} hashes`, `${H} hashes of 32 bytes: ${32 * H} bytes, whatever the size of a certificate`]);
    }],
    [1650, 90, (r) => {
      const n = int(r, 5, 40), i = int(r, 1, n), sent = r() < 0.5, { sib, up } = rfc(i, 1, n), fmt = (a) => `$${a.join(',\\ ')}$`, right = sent ? sib : up;
      const other = rfc(i === n ? i - 1 : i + 1, 1, n), wrongs = sent ? [[...sib].reverse(), up, other.sib, sib.slice(0, -1)] : [[...up].reverse(), sib, other.up, [nm(i, i), ...up.slice(1)]];
      const W = [...new Set(wrongs.filter((w) => w.length).map(fmt))].filter((w) => w !== fmt(right)); if (W.length < 3 || right.length < 2) return null;
      return pickP(r, `A log of ${n} certificates is a Merkle tree built as in RFC 6962: a node over $m$ leaves has a left part of the largest power of 2 below $m$. $h_j$ is the hash of $c_j$, and $H_{a..b}$ the node over $h_a$ to $h_b$. To prove $c_{${i}}$ is included, ${sent ? 'which hashes does the log send' : 'which nodes does the verifier compute, after $h_{' + i + '}$'}, from the leaf up?`, fmt(right), W.slice(0, 3), [`Split ${n} leaves as ${rfcSplit(n)}, and keep splitting the part that holds leaf ${i}`, `The siblings on the way up: ${sib.map((x) => `$${x}$`).join(', ')}`, `The verifier combines them with what it has, getting ${up.map((x) => `$${x}$`).join(', ')}`, sent ? 'Those nodes on the path are computed, so they are never sent' : 'The last is the root, which must equal the signed one'], { data: { n, i, sent } });
    }],
    [1950, 140, (r) => {
      const all = []; LOG.forEach(([act, yes, no], i) => { all.push(S(`The log ${act}, and ${yes}`, 0, i === 3 ? 'Matching the signed root would need a hash collision.' : 'That check fails, and the signed promise or root is proof the log cheated.', `${i}y`)); if (no) all.push(S(`The log ${act}, and ${no}`, 1, 'Nothing ever compares what the log said with what it did.', `${i}n`)); });
      return tick(r, 'A transparency log operator cheats. In which rows does the cheat go unnoticed?', mixed(r, all), { keep: true, head: 'Cheat', words: ['goes unnoticed', 'is caught'], lead: ['A log is trusted only because its signed statements are checked: each cheat breaks one kind of check'] });
    }]),

  K('trust-or', 'Trust is an OR', '24.3',
    [1400, 90, (r) => {
      const ps = sample(r, range(10, (i) => [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5][i]), int(r, 2, 4)), any = 1 - ps.reduce((a, p) => a * (1 - p), 1), both = ps.reduce((a, p) => a * p, 1), f = (x) => Number(x.toFixed(4));
      const D = pick(r, ['bank.example', 'mail.example', 'tax.gov.uk', 'shop.example']); return nums(`A browser trusts ${ps.length} CAs, which this year are broken into with chances ${listAnd(ps.map(String))}, independently. Any one of them can sign for ${D}. What is the chance a false certificate can be made, and what would it be if every one of these CAs had to sign it? Within 1% of each is accepted.`, [['Any one signs', f(any), any * 0.01], ['All must sign', Number(both.toPrecision(6)), both * 0.01]], [`Safe only if no CA falls: $${ps.map((p) => `(1 - ${p})`).join('')} = ${f(1 - any)}$`, `So some CA falls with chance $1 - ${f(1 - any)} = ${f(any)}$`, `If all had to sign: $${ps.join(' \\times ')} = ${Number(both.toPrecision(4))}$. Every CA added raises the first and lowers the second`]);
    }],
    [1800, 120, (r) => {
      const D = pick(r, ['bank.example', 'tax.gov.uk', 'mail.example']), all = []; for (const nc of ['none', 'in', 'out']) for (const ct of ['off', 'logged', 'unlogged']) for (const caa of [false, true]) { const ok = nc !== 'out' && ct !== 'unlogged'; const S0 = nc === 'in' ? D.split('.').slice(-2).join('.') : 'school.example';
        all.push(S(`${nc === 'none' ? 'The CA has no name constraint' : `The CA may issue only under ${S0}`}; ${caa ? `${D} has a CAA record naming another CA; ` : ''}${ct === 'off' ? 'the browser does not ask for transparency' : ct === 'logged' ? 'the browser wants proof of logging, and the CA logs it' : 'the browser wants proof of logging, and the CA does not log it'}`, ok, nc === 'out' ? `${D} is outside the constraint, which the browser checks.` : ct === 'unlogged' ? 'There is no proof of logging, so the browser refuses.' : `Nothing the browser checks stops it${caa ? '; CAA is read only by honest CAs as they issue' : ''}${ct === 'logged' ? `. The owner of ${D} can now find it in the log` : ''}.`, `${nc}${ct}${caa}`)); }
      return tick(r, `Eve has broken into a CA and uses it to sign a certificate for ${D}. In which rows does the browser accept it?`, mixed(r, all), { keep: true, head: 'Setting', words: ['accepts', 'refuses'], lead: ['Ask of each defence who enforces it: the browser, or only an honest CA'], data: { D } });
    }]),

  K('acme-dv', 'What domain validation proves', '24.3',
    [1350, 60, (r) => {
      const D = pick(r, ['secure-bank-login.example', 'bank-support.example', 'paypa1-help.example', 'my-bank-verify.example']), all = [S(`Whoever asked for it controlled ${D} when the CA checked`, 1, 'That is exactly what the challenge tests.', 'ctl'), S(`The connection is encrypted to whoever holds the key for ${D}`, 1, 'The certificate binds that key to that name.', 'enc'), S(`The browser is talking to ${D} and not to someone in the middle`, 1, 'As long as no trusted CA was fooled or broken.', 'mitm'),
        S(`${D} is run by the bank it looks like`, 0, 'Domain validation never asks who runs the site.', 'bank'), S(`${D} is not a phishing site`, 0, 'Phishers get these certificates for free.', 'phish'), S('The CA checked the company’s registration papers', 0, 'That is organisation or extended validation, not domain validation.', 'ov'), S('The site will treat your data well', 0, 'No certificate says anything about that.', 'data')];
      return tick(r, `A browser shows a padlock for https://${D}, which has a domain-validated certificate. Which of these does the certificate show?`, mixed(r, all), { keep: true, head: 'Claim', words: ['is shown', 'is not'], lead: ['A domain-validated certificate proves control of a name, and nothing about who is behind it'], data: { D } });
    }],
    [1750, 110, (r) => {
      const all = []; for (const [ab, pass] of CAN) for (const ch of Object.keys(CHAL)) all.push(S(`Eve ${ab}; the CA uses ${ch}, asking her to ${CHAL[ch]}`, pass.includes(ch), pass.includes(ch) ? 'She can put the answer where the CA looks.' : ab.includes('read') ? 'The answer must include a hash of her own account key, and the token she saw belongs to the owner’s account.' : 'She cannot reach the place the CA looks.', `${ab}${ch}`));
      return tick(r, 'Eve wants a certificate for bank.example, which she does not own, from an ACME CA that checks from one place only. The answer to a challenge is the token, a dot, and a hash of the asking account’s key. In which rows does she get the certificate?', mixed(r, all), { keep: true, head: 'Eve and the challenge', words: ['she gets it', 'she does not'], lead: ['A challenge proves control of whatever the CA looks at, and nothing more'] });
    }]),

  K('web-of-trust', 'A web of trust', '24.5',
    [1450, 100, (r) => wot(r, 1)],
    [1800, 140, (r) => wot(r, 2)]),
];

// You signed some keys yourself. A key is valid if you signed it, or a fully trusted valid key signed it, or enough marginally trusted valid keys did.
function wot(r, deep) {
  const P = sample(r, NAMES, 7), mine = P.slice(0, 3), rest = P.slice(3), need = deep > 1 ? pick(r, [2, 3]) : 2, trust = {}; for (const x of P) trust[x] = pick(r, [0, 1, 1, 2]);
  const sig = []; for (const b of rest) for (const a of P) if (a !== b && (deep > 1 || mine.includes(a)) && r() < 0.45) sig.push([a, b]);
  const valid = new Set(mine); for (let more = true; more;) { more = false; for (const k of rest) { if (valid.has(k)) continue; const by = sig.filter(([a, b]) => b === k && valid.has(a)); if (by.some(([a]) => trust[a] === 2) || by.filter(([a]) => trust[a] === 1).length >= need) { valid.add(k); more = true; } } }
  if (deep > 1 && !rest.some((k) => sig.some(([a, b]) => b === k && rest.includes(a) && valid.has(a)))) return null;
  if (!sig.length) return null; const lv = (k) => (k === 'You' ? 0 : mine.includes(k) ? 1 : 2), row = (k) => (lv(k) === 1 ? mine : lv(k) === 2 ? rest : ['You']).indexOf(k), at = (k) => ({ id: k, x: lv(k) === 2 ? 0.08 + row(k) * 0.28 : lv(k) === 1 ? 0.2 + row(k) * 0.3 : 0.5, y: lv(k) === 2 ? 0.9 - (row(k) % 2) * 0.22 : [0.05, 0.38][lv(k)] });
  const edges = [...mine.map((b) => ['You', b]), ...sig], good = rest.filter((k) => valid.has(k)).sort(), why = (k) => { const by = sig.filter(([, b]) => b === k).map(([a]) => a), use = by.filter((a) => valid.has(a) && trust[a]); return valid.has(k) ? `${k}: valid, from ${listAnd(use)}` : `${k}: not valid${by.length ? `; of ${listAnd(by)}, too few are valid and trusted` : ', nobody signed it'}`; };
  const lvl = (t) => listAnd(P.filter((x) => trust[x] === t)) || 'nobody';
  return { kind: 'text', ask: `In your web of trust, an arrow is a signature on a key. A key is valid if you signed it, or one valid key you trust fully signed it, or ${['', '', 'two', 'three'][need]} valid keys you trust a little did. You trust fully: ${lvl(2)}. A little: ${lvl(1)}. Which of ${listAnd(rest)} have valid keys?`, show: { graph: { directed: true, nodes: ['You', ...P].map(at), edges } }, answer: good.map((k) => k[0]).join('') || 'NONE', hint: 'initials in alphabetical order, like DH, or NONE', steps: ['Work outwards from the keys you signed. A signature counts only from a key that is both valid and trusted', ...rest.map(why).slice(0, 4), ...(rest.length > 4 ? [rest.slice(4).map(why).join('. ')] : [])], data: { need, trust, sig, mine } };
}

export const swap = {
  'chain-validity': { 1600: ([, s, m]) => [1250, s, m] },
  revocation: { 1550: ([, s, m]) => [1200, s, m] },
};
export const lessons = {};
