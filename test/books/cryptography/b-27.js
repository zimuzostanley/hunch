// Checks for chapter 27: each answer worked out again from the words of the question.
import { assert, check, eq, option, pw, rows, same } from './b-kit.js';

const dlog = (b, y, p) => { for (let x = 0; x < p; x++) if (pw(b, x, p) === y) return x; throw new Error(`no log of ${y}`); };
check('x3dh:1350', ({ a, g }) => { const [p, b, IA, EA, ib, sb, ob] = g(/mod (\d+) with generator (\d+)\. .*key (\d+) and her ephemeral key (\d+)\. .*identity (\d+), signed prekey (\d+), one-time prekey (\d+)\./), i = dlog(b, IA, p), e = dlog(b, EA, p), P = (x) => pw(b, x, p); eq(a, (pw(P(sb), i, p) + pw(P(ib), e, p) + pw(P(sb), e, p) + pw(P(ob), e, p)) % p); });

// Which private keys open which pair: Alice's ephemeral key is never stolen.
const PAIR = { 'Alice identity': 'ika', 'Alice ephemeral': 'eka', 'Bob identity': 'ikb', 'Bob signed prekey': 'spk', 'Bob one-time prekey': 'opk' };
const STOLE = { 'Alice’s identity key': 'ika', 'Bob’s identity key': 'ikb', 'Bob’s signed prekey': 'spk', 'Bob’s one-time prekey': 'opk', 'Alice’s ephemeral key, kept by a bug': 'eka' };
const stolen = (s) => Object.entries(STOLE).filter(([k]) => s.includes(k)).map(([, v]) => v);
check('x3dh:1450', (v) => { const [who] = v.g(/a thief steals (.*?), but no key/), h = stolen(who), out = /run out/.test(v.ask); assert.ok(h.length); const dhs = [['ika', 'spk'], ['eka', 'ikb'], ['eka', 'spk'], ['eka', 'opk']].slice(0, out ? 3 : 4), falls = (d) => d.some((k) => h.includes(k));
  rows(v, (s) => { const m = /^DH\d = \((.*?), (.*?)\)$/.exec(s); if (m) return falls([PAIR[m[1]], PAIR[m[2]]]); assert.match(s, /session key/); return dhs.every(falls); }); });
// Read needs all four DHs; posing as Alice to Bob needs DH1 (her identity key or his signed prekey); posing as Bob needs his identity key, to sign a prekey and to make DH2.
check('x3dh:1950', (v) => rows(v, (s) => { const [, has, act] = /^Eve has (.*?): she can (.*)$/.exec(s), h = stolen(has); assert.ok(h.length, s); if (/^read/.test(act)) return [['ika', 'spk'], ['eka', 'ikb'], ['eka', 'spk'], ['eka', 'opk']].every((d) => d.some((k) => h.includes(k))); if (/from Alice/.test(act)) return h.includes('ika') || h.includes('spk'); if (/pose as Bob/.test(act)) return h.includes('ikb'); throw new Error(s); }));

check('ratchets:1600', ({ a, g }) => { const [m, k, x, n] = g(/mod (\d+) starts from chain key (\d+)\. .*with \$(\d+)k_i \+ 1\$.*message key for message (\d+)/); let c = k; for (let i = 1; i < n; i++) c = (x * c + 2) % m; eq(a, (x * c + 1) % m); });
check('ratchets:1900', (v) => rows(v, (s) => /Chain keys are kept|Only the hash ratchet|sits in the middle|Skipped message keys are kept|replaced by the fresh DH output|No limit on skipped|linear map/.test(s)));

// Brute force: try every CK_{n-1} until one steps forward to the given CK_n.
check('skipped-keys:1350', ({ a, g }) => { const [x, p, c1] = g(/\((\d+)k \+ c\) \\bmod (\d+)\$.*= (\d+)\$\. Walk/); let c0 = 0; while ((x * c0 + 2) % p !== c1) c0++; same(a, [c0, (x * c0 + 1) % p]); });
check('skipped-keys:1450', ({ a, g }) => { const [cap, list] = g(/skip more than (\d+) keys at once.*in this order, messages ([\d, ]+)\. How/), seq = list.split(', ').map(Number), read = new Set(), held = new Set(); let top = -1, drop = 0;
  for (const j of seq) { if (j > top) { if (j - top - 1 > cap) { drop++; continue; } for (let i = top + 1; i < j; i++) held.add(i); read.add(j); top = j; } else if (held.has(j)) { held.delete(j); read.add(j); } else drop++; } same(a, [held.size, drop]); });

check('safety-numbers:1300', (v) => rows(v, (s) => /differ$|A new phone|same in both directions|Until the numbers|QR code/.test(s)));
check('safety-numbers:1750', (v) => rows(v, (s) => { if (/^The server handed out the real keys, but Eve has copied/.test(s)) return true; if (/handed out the real keys/.test(s)) return false; if (/only the key Alice/.test(s)) { assert.match(s, /asks her in person/); return false; } if (/never compared|only Alice looked|ignores it|Eve relays|Eve controls|replaced with a recording/.test(s) && !/does not control/.test(s)) return true; return false; }));

check('deniability:1500', (v) => assert.match(v.ask, /sealed sender.*inside the end-to-end encryption/) ?? rows(v, (s) => (/Bob, when the message arrives/.test(s) ? true : /a judge/.test(s) ? /Alice’s signature on each message/.test(s) : (assert.match(s, /server/), false))));
check('deniability:1850', (v) => rows(v, (s) => /^If X3DH signed|^Anyone who later learns|^A MAC under a shared key and a signature|^Bob can make|^A judge given|^With no key stolen, X3DH authenticates Alice to Bob through DH1|^A transcript Bob writes|^Signal replaces the MAC/.test(s)));

check('sealed-sender:1400', (v) => rows(v, (s) => /learns who the message is for|IP address the message came from|when the message was sent|Without sealed sender|Delivery tokens|recipient learns|through Tor|intersect|can still refuse/.test(s)));
// The sender is the one marked in every column.
check('sealed-sender:1700', (v) => { const t = v.p.show.table.rows, all = t.filter((row) => row.slice(1).every((c) => c === '●')).map((row) => row[0]); eq(all.length, 1); option(v, (o) => o === all[0]); });
