// Checks for chapter 24: each answer worked out again from the words or the picture of the question.
import { assert, check, eq, near, pw, rows, same } from './b-kit.js';

check('toy-certificate:1150', ({ a, g }) => { const [n, h, s] = g(/\(n, e\) = \((\d+), 3\)\$.*h = (\d+)\$.*sigma = (\d+)\$/), v = (s * s % n) * s % n; same(a, [v, v === h ? 1 : 0]); });
// d by search over the exponents, sigma by plain repeated multiplication.
check('toy-certificate:1550', ({ a, g }) => { const [p, q, e, h] = g(/p = (\d+)\$ and \$q = (\d+)\$ and public exponent \$e = (\d+)\$.*h = (\d+)\$/), n = p * q, f = (p - 1) * (q - 1); let d = 1; while ((d * e) % f !== 1) d++; same(a, [d, pw(h, d, n)]); eq(pw(a[1], e, n), h); });

// The re-rated older levels, checked as before.
check('chain-validity:1250', ({ g, p }) => { const [visit, day, trust] = g(/visits (\S+) on (\d+ \w+ \d+) and.*only (.*?)\. What/), now = Date.parse(`${day} UTC`), l = p.show.code.split('\n'), c = [0, 3, 6].map((i) => ({ sub: l[i].slice(8), iss: /issuer (.*?)   CA/.exec(l[i + 1])[1], ca: /CA (\w+)/.exec(l[i + 1])[1], d: l[i + 2].trim().split(' to ').map((x) => Date.parse(`${x} UTC`)) })), bad = [];
  if (c.some((x) => now < x.d[0] || now > x.d[1])) bad.push(/outside its dates/); if (c.slice(1).some((x) => x.ca !== 'yes')) bad.push(/not allowed to be a CA/); if (!(c[0].sub === visit || (c[0].sub.startsWith('*.') && visit.split('.').slice(1).join('.') === c[0].sub.slice(2)))) bad.push(/name is not covered/); if (c[0].iss !== c[1].sub || c[1].iss !== c[2].sub) bad.push(/issuer is not the next/); if (c[2].sub !== trust) bad.push(/untrusted root/); assert.ok(bad.length < 2); assert.match(p.options[p.right], bad[0] ?? /accepts/); });
check('revocation:1200', ({ a, g, has }) => { const D = (s) => Date.parse(`${s} UTC`) / 864e5, [s, v, e] = g(/stolen on (\d+ \w+ \d+)\. .*revoked on (\d+ \w+ \d+) and expires on (\d+ \w+ \d+)\./); if (has(/every (\d+) days/)) { const [n] = g(/every (\d+) days/); assert.ok(D(v) + n < D(e)); eq(a, D(v) + n - D(s)); } else eq(a, D(e) - D(s)); });

// Read the keys from the words and the table, verify each signature, and let a failed issuer poison what it signed.
check('chain-validity:1450', (v) => { const [nr] = v.g(/root key \$\((\d+), 3\)\$/), [ni] = v.g(/Hill CA has key \$\((\d+), 3\)\$/), t = v.table(), okI = pw(Number(t[0][4]), 3, nr) === Number(t[0][3]); assert.match(t[0][1], /Hill CA/); eq(v.a, t.map((x, j) => ((j === 0 ? okI : okI && pw(Number(x[4]), 3, ni) === Number(x[3])) ? x[0] : '')).join('') || 'NONE'); });

// Which check each attack has to get past, read from its words.
const needs = (s) => { const k = new Set(); if (/cA = FALSE/.test(s)) k.add('ca'); if (/expired/.test(s)) k.add('date'); if (/revoked/.test(s)) k.add('rev'); if (/root she made/.test(s)) k.add('anchor'); if (/visitors of bank\.example her/.test(s)) k.add('name'); return k; };
check('chain-validity:1900', (v) => { const t = /skips (.*)\. Which/.exec(v.ask)[1], skip = new Set(); if (/cA flag/.test(t)) skip.add('ca'); if (/dates/.test(t)) skip.add('date'); if (/site name/.test(t)) skip.add('name'); if (/revocation/.test(t)) skip.add('rev'); if (/root store/.test(t)) skip.add('anchor'); assert.ok(skip.size > 0); rows(v, (s) => { const n = needs(s); assert.ok(n.size > 0); return [...n].every((c) => skip.has(c)); }); });
// RFC 5280 dNSName constraints: the name equals the constraint or ends with "." + constraint. pathLen counts CAs below.
check('chain-validity:2050', (v) => rows(v, (s) => { const [, S0, p, mid, L0] = /names under (\S+) only, path length (\d)\. Hill CA signs (a sub-CA, which signs )?a leaf for (\S+)$/.exec(s); const below = mid ? 1 : 0; return (L0 === S0 || L0.endsWith(`.${S0}`)) && below <= Number(p); }));

// Worst case for each design, from the days in the question.
check('revocation:1700', (v) => { const [t, rv, exp, D] = v.g(/stolen on day (\d+)\. Its certificate is revoked on day (\d+) and would expire on day (\d+)\..*within (\d+) days/); rows(v, (s) => { let stop; let m;
  if ((m = /pushed in browser updates every (\d+) days/.exec(s))) stop = rv + Number(m[1]); else if ((m = /Must-Staple; each signed status lasts (\d+) days/.exec(s))) stop = rv + Number(m[1]); else if (/no answer means refuse/.test(s)) stop = rv; else if (/carry on/.test(s)) stop = exp; else { const l = Number(/last only (\d+) days/.exec(s)[1]); stop = (Math.floor(t / l) + 1) * l; }
  return Math.min(stop, exp) - t <= D; }); });

check('merkle-audit:1300', ({ a, g }) => { const [N] = g(/holds ([\d,]+) certificates/).map((x) => Number(String(x).replace(/,/g, ''))); let k = 0; while (2 ** k < N) k++; same(a, [k, 32 * k]); });
// Build the RFC 6962 tree as a real tree of ranges and walk it.
const tree = (a, b) => { if (a === b) return { a, b }; let k = 1; while (k * 2 < b - a + 1) k *= 2; return { a, b, l: tree(a, a + k - 1), r: tree(a + k, b) }; };
const label = (t) => (t.a === t.b ? `h_{${t.a}}` : `H_{${t.a}..${t.b}}`);
check('merkle-audit:1650', (v) => { const [n, i] = v.g(/log of (\d+) certificates.*prove \$c_\{(\d+)\}\$/), sent = /does the log send/.test(v.ask), sib = [], up = []; const walk = (t) => { if (t.a === t.b) return; const inL = i <= t.l.b; walk(inL ? t.l : t.r); sib.push(label(inL ? t.r : t.l)); up.push(label(t)); }; walk(tree(1, n)); eq(v.p.options[v.p.right], `$${(sent ? sib : up).join(',\\ ')}$`); });
check('merkle-audit:1950', (v) => rows(v, (s) => /nobody|every monitor talks only|no one who saw/.test(s)));

check('trust-or:1400', ({ a, ask }) => { const ps = /chances (.*?), independently/.exec(ask)[1].split(/, | and /).map(Number); let none = 1, all = 1; for (const p of ps) { none *= 1 - p; all *= p; } near(a[0], 1 - none, 1e-3); near(a[1], all, 1e-3); });
check('trust-or:1800', (v) => { const D = /certificate for (\S+)\. In/.exec(v.ask)[1]; rows(v, (s) => { const m = /may issue only under (\S+?);/.exec(s); if (m && !(D === m[1] || D.endsWith(`.${m[1]}`))) return false; return !/does not log it/.test(s); }); });

check('acme-dv:1350', (v) => rows(v, (s) => /controlled .* when the CA checked|encrypted to whoever holds|talking to .* and not to someone in the middle/.test(s)));
// What each power lets Eve answer: files on the server pass HTTP-01, DNS control moves every check, an IP reroute moves the two that connect to the site.
check('acme-dv:1750', (v) => rows(v, (s) => { const ch = /uses (\S+),/.exec(s)[1]; if (/upload files/.test(s)) return ch === 'HTTP-01'; if (/edit the domain’s DNS/.test(s)) return true; if (/reroute the site’s IP/.test(s)) return ch !== 'DNS-01'; if (/TLS service on port 443/.test(s)) return ch === 'TLS-ALPN-01'; if (/read the CA’s challenge/.test(s)) return false; throw new Error(s); }));

// Validity by repeated passes over the picture's arrows, with the trust levels read from the words.
const wot = (v) => { const need = /or (two|three) valid keys/.exec(v.ask)[1] === 'two' ? 2 : 3, names = (re) => { const m = re.exec(v.ask)[1]; return m === 'nobody' ? [] : m.split(/, | and /); }, full = names(/You trust fully: (.*?)\. A little/), half = names(/A little: (.*?)\. Which/), asked = /Which of (.*) have valid/.exec(v.ask)[1].split(/, | and /);
  const E = v.p.show.graph.edges, valid = new Set(E.filter(([a]) => a === 'You').map(([, b]) => b)); for (let more = true; more;) { more = false; for (const k of asked) { if (valid.has(k)) continue; const by = E.filter(([a, b]) => b === k && valid.has(a)).map(([a]) => a); if (by.some((a) => full.includes(a)) || by.filter((a) => half.includes(a)).length >= need) { valid.add(k); more = true; } } }
  eq(v.a, asked.filter((k) => valid.has(k)).map((k) => k[0]).sort().join('') || 'NONE'); };
check('web-of-trust:1450', wot);
check('web-of-trust:1800', wot);
