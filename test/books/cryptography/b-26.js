// Checks for chapter 26: each answer worked out again from the words of the question.
import { assert, check, closure, eq, near, option, pw, rows, same } from './b-kit.js';

const N = (s) => Number(String(s).replace(/,|\{,\}/g, ''));
const bytes = (s) => s.trim().split(' ').map((x) => parseInt(x, 16));

check('wep:1250', ({ a, g }) => { const [c1, c2, p1] = g(/\$C_1\$ = ([0-9A-F ]+?) and \$C_2\$ = ([0-9A-F ]+?) in hex\. The first frame’s data begins with ([0-9A-F ]+?), which/).map(bytes); eq(a, c1.map((x, i) => (x ^ c2[i] ^ p1[i]).toString(16).toUpperCase().padStart(2, '0')).join(' ')); });
check('wep:1350', ({ a, g }) => { const [b, n, c, k] = g(/random (\d+)-bit IV.*After \$([\d{},]+) =(?: (\d+) \\times)? ?2\^\{(\d+)\}\$ frames/), M = N(n); eq(M, (c ? Number(c) : 1) * 2 ** k); near(a, (M * (M - 1)) / 2 / 2 ** b, 1e-6); });
// Count, for every IV value, how many laptops have used it.
check('wep:1550', ({ a, ask }) => { const n = [...ask.matchAll(/([\d,]+) frames/g)].map((m) => N(m[1])); assert.ok(n.length >= 2); let t = 0; for (let v = 0; v < Math.max(...n); v++) { const m = n.filter((x) => x > v).length; t += (m * (m - 1)) / 2; } eq(a, t); });

const SIZE = { 'random digits': 10, 'random hexadecimal characters': 16, 'random lower-case letters': 26, 'random lower-case letters and digits': 36, 'random letters and digits of either case': 62, 'random words from a list of 7,776': 7776 };
const PAT = [[/two digits/, 1e7], [/year from 1900 to 2099/, 200], [/six digits/, 1e11]];
check('wpa:1450', (v) => { const [k] = v.g(/tests \$10\^\{(\d+)\}\$ passphrases a second for \$10\^5\$ seconds/), B = 10 ** (k + 5); rows(v, (s) => { const m = /^(\d+) (.*)$/.exec(s); if (m) return SIZE[m[2]] ** Number(m[1]) <= B; const p = PAT.find(([re]) => re.test(s)); assert.ok(p, s); return p[1] <= B; }); });
// Find the peer's m from E by search, then its r = s - m, then K = (P^r')^r.
check('wpa:1550', ({ a, g }) => { const [P, q, p, s, E, r] = g(/P = (\d+)\$, of order (\d+) mod (\d+)\..*sends \$s = (\d+)\$ and \$E = (\d+)\$\. .*r = (\d+)/); let o = 1; while (pw(P, o, p) !== 1) o++; eq(o, q); let m = 0; while ((pw(P, m, p) * E) % p !== 1) m++; eq(a, pw(pw(P, (((s - m) % q) + q) % q, p), r, p)); });

check('wpa2-handshake:1200', ({ a, g }) => { const [pmk, an, sn] = g(/PMK is (\d+), ANonce = (\d+) and SNonce = (\d+)\./), ptk = (pmk * (an + sn) + 7) % 101; same(a, [ptk, ((ptk % 10) * sn + 7) % 101]); });
check('wpa2-handshake:1650', (v) => rows(v, (s) => /^Message 1|MIC in message 2|MIC in message 3|GTK travels|Both nonces|different names get|never repeats a nonce|addresses as well/.test(s)));
// Rules of the derivation: [needed, gained].
const RULES = [[['pass'], 'pmk'], [['pmk'], 'ptk1'], [['pmk'], 'ptk2'], [['pmk'], 'ptkC'], [['ptk1'], 'tk1'], [['ptk1'], 'kek1'], [['kek1'], 'gtk'], [['ptk2'], 'tk2'], [['ptkC'], 'tkC'], [['tk1'], 'ben1'], [['tk2'], 'ben2'], [['tkC'], 'chl'], [['gtk'], 'bc']];
check('wpa2-handshake:1900', (v) => rows(v, (s) => { const [, l, f] = /^With (.*?): (.*)$/.exec(s), start = { 'the passphrase': 'pass', 'the PMK': 'pmk', 'the PTK of Ben’s first session': 'ptk1', 'the TK of Ben’s first session': 'tk1', 'the KCK of Ben’s first session': 'kck1', 'the group key of the first session': 'gtk' }[l], want = /^Ben’s frames in that first/.test(f) ? 'ben1' : /^Ben’s frames in a later/.test(f) ? 'ben2' : /^Chloe/.test(f) ? 'chl' : /^broadcast/.test(f) ? 'bc' : null; assert.ok(start && want, s); return closure([start], RULES).has(want); }));

const wifi = (s) => {
  if (/MAC address and the sizes/.test(s)) return true; if (/HTTPS/.test(s)) return false; if (/open network/.test(s)) return true;
  // Insiders can beat PMF, so a disconnect row must name an outsider and say, or imply by WPA3, whether PMF is on.
  if (/disconnect frames/.test(s)) { assert.match(s, /an outsider/); assert.match(s, /PMF|WPA3/); return /without PMF/.test(s); } if (/Enterprise/.test(s)) return false;
  const insider = /knows the password|learns the password/.test(s);
  if (/reads your frames/.test(s)) return insider && !/WPA3/.test(s);
  if (/fake access point/.test(s)) return /knows the password/.test(s); throw new Error(s);
};
check('wifi-threats:1450', (v) => rows(v, wifi));
check('wifi-threats:1950', (v) => rows(v, wifi));

// Keep the set of numbers the phone has used; a frame reuses a nonce if its number is in it.
check('krack:1400', ({ a, g, ask }) => { const [x, y] = g(/phone sends (\d+) frames, numbered from 1.*sends (\d+) frames, counting from 1 again/), z = /once more, and the phone sends (\d+) frames/.exec(ask), used = new Set(); let t = 0; for (const n of [x, y, ...(z ? [Number(z[1])] : [])]) for (let i = 1; i <= n; i++) { if (used.has(i)) t++; used.add(i); } eq(a, t); });
check('krack:1800', (v) => rows(v, (s) => /resets its packet number|all-zero key/i.test(s) && !/never resets/.test(s)));
check('krack:2050', (v) => rows(v, (s) => /read a repeated frame/.test(s) || (/forge/.test(s) && !/CCMP/.test(s))));

check('sae-offline:1700', (v) => rows(v, (s) => /^WPA2-Personal|transition mode|hunting and pecking in MODP group 22|^A broken SAE/.test(s)));
check('sae-offline:1950', (v) => { const [p, s, E] = v.g(/bmod (\d+)\$, in the group.*Eve hears \$s = (\d+)\$ and \$E = (\d+)\$/), map = Object.fromEntries([...v.ask.matchAll(/(\w+) → (\d+)/g)].map((m) => [m[1], Number(m[2])])); option(v, (o) => (pw(map[o], s, p) * E) % p === 1); });
