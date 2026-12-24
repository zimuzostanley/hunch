// Checks for chapter 23: each answer worked out again from the words of the question, by a model of who knows which secret.
import { assert, check, eq, only, pw, range, rows, same } from './b-kit.js';

const dlog = (g, X, p) => only(range(p - 1).filter((x) => pw(g, x, p) === X));

// Alice computes E^a and Bob E^b; the secret exponents are found by search from the public values.
check('mitm-dh:1300', ({ a, g }) => { const [p, b, A, B, e, E] = g(/mod (\d+) with \$g = (\d+)\$\. Alice sends \$A = (\d+)\$ and Bob sends \$B = (\d+)\$.*E = g\^\{(\d+)\} = (\d+)\$/); eq(pw(b, e, p), E); same(a, [pw(E, dlog(b, A, p), p), pw(E, dlog(b, B, p), p)]); });

// Eve wins unless the share Alice takes is under a signature, checked with the genuine key, that also covers Alice's own share.
check('mitm-dh:1700', (v) => rows(v, (s) => { const signs = /signs/.test(s), genuine = /genuine key/.test(s), both = /both shares/.test(s); return !(signs && genuine && both); }));

// A session's key is made from ingredients; it can be read when every ingredient was stolen. Wiped exponents can never be stolen.
const stolen = (ask) => { const t = /steals (.*)\. Which/.exec(ask)[1], k = new Set(); if (/long-term private key/.test(t)) k.add('lt'); if (/ticket/.test(t)) k.add('ticket'); if (/reusing this hour/.test(t)) k.add('now'); return k; };
const made = (s) => { if (/sealed under the long-term RSA key/.test(s)) return ['lt']; if (/ticket alone/.test(s)) return ['ticket']; if (/ticket, with fresh ECDHE/.test(s)) return ['ticket', 'wiped']; if (/this hour, using the reused/.test(s)) return ['now']; return ['wiped']; };
check('forward-secrecy:1800', (v) => { const k = stolen(v.ask); rows(v, (s) => made(s).every((x) => k.has(x))); });
check('forward-secrecy:1450', ({ a, g }) => { const [p, b, X, s, y] = g(/mod (\d+) with \$g = (\d+)\$.*X = (\d+)\$ is.*s = (\d+)\$ and \$y = (\d+)/), x = dlog(b, X, p); assert.notEqual(a, 0); eq(a, (pw(b, x * s, p) + pw(b, x * y, p)) % p); });
check('key-derivation:1350', ({ a, g, p }) => { const [B, item] = g(/of (\d+) bytes and.*first byte of the (.*?) lie/), out = []; for (const l of p.show.code.split('\n')) { const [, nm, n] = /^(.*): (\d+) bytes/.exec(l); for (let i = 0; i < n; i++) out.push(nm); } assert.deepEqual(a, [Math.ceil(out.length / B), Math.floor(out.indexOf(item) / B) + 1]); });

// Triple Diffie–Hellman: Eve knows every public key, so she can compute g^(xy) once she knows x or y.
const KEY = { 'a_{\\text{lt}}': 'al', 'a_{\\text{eph}}': 'ae', 'b_{\\text{lt}}': 'bl', 'b_{\\text{eph}}': 'be' };
const terms = (s) => [...s.matchAll(/g\^\{([ab]_\{\\text\{\w+\}\})([ab]_\{\\text\{\w+\}\})\}/g)].map((m) => [KEY[m[1]], KEY[m[2]]]);
const keysIn = (t) => { const k = new Set(); for (const [w, c] of [['Alice’s long-term', 'al'], ['Alice’s fresh', 'ae'], ['Bob’s long-term', 'bl'], ['Bob’s fresh', 'be']]) if (t.includes(w)) k.add(c); return k; };
const can = (k, t) => k.has(t[0]) || k.has(t[1]);
check('three-dh:1500', (v) => { const all = terms(v.ask.split('. Eve')[0]), k = keysIn(/later steals (.*)\. Which/.exec(v.ask)[1]); eq(all.length, 3); rows(v, (s) => (s === 'The session key' ? all.every((t) => can(k, t)) : can(k, terms(s)[0]))); });
check('three-dh:1700', (v) => { const all = terms(v.ask); eq(all.length, 3); rows(v, (s) => { const k = keysIn(s); return all.some((t) => !can(k, t)); }); });
check('three-dh:2100', (v) => rows(v, (s) => { const [variant, attack] = s.split(': '), kept = terms(variant), k = new Set(); if (/holding both long-term/.test(attack)) { k.add('al'); k.add('bl'); } else { const h = /holding (\w+)’s long-term/.exec(attack); if (h) k.add(h[1] === 'Alice' ? 'al' : 'bl'); } const pose = /poses as (\w+)/.exec(attack); if (pose) k.add(pose[1] === 'Alice' ? 'ae' : 'be'); return kept.length > 0 && kept.every((t) => can(k, t)); }));

// Replaying a request is harmless only when doing it twice is the same as once: here, when it only reads.
check('replay-downgrade:1400', (v) => rows(v, (s) => /^(Fetch|Load|Read|Search|Check)\b/.test(s)));
const secs = (s) => { const m = /(\d+) (seconds|minutes)/.exec(s); return Number(m[1]) * (m[2] === 'minutes' ? 60 : 1); };
check('replay-downgrade:2000', (v) => rows(v, (s) => { if (/offers no weak group/.test(s)) return false; if (/signs a hash of the whole transcript/.test(s)) return false; if (/Nothing at the end checks/.test(s)) return true; const [solve, out] = s.split(/times out after|timeout of/).map(secs); return solve < out; }));

// Simulate: Alice decrypts with the key for messages from Bob, checks the sender if it is inside the MAC, and checks the counter.
check('key-derivation:1750', (v) => rows(v, (s) => { const oneKey = /One key/.test(s), named = /sender’s name is inside/.test(s), expect = /has sent nothing yet/.test(s) ? 0 : Number(/has had (\d+) messages/.exec(s)[1]); const sentWith = oneKey ? 'k' : 'c2s', readWith = oneKey ? 'k' : 's2c'; return sentWith === readWith && !named && expect === 0; }));
