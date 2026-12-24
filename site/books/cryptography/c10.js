// Chapter 10, the deeper pass: generators as a game, nonce discipline, RC4 and ChaCha20, linearity, and what tampering can reach.
import { Fl, Or, S, bn, hx, int, num, nums, pick, range, shuffle, skill, text, tick } from './lib.js';

// Shift registers: cells s1..sn left to right, output the right cell, feed the XOR of the tapped cells into s1.
const TAPS = { 4: [[1, 4], [3, 4]], 5: [[2, 5], [3, 5], [1, 2, 3, 5], [1, 2, 4, 5], [1, 3, 4, 5], [2, 3, 4, 5]], 6: [[1, 6], [5, 6], [1, 2, 5, 6], [1, 4, 5, 6], [1, 3, 4, 6], [2, 3, 5, 6]] };
const stepL = (s, taps) => [taps.reduce((f, t) => f ^ s[t - 1], 0), ...s.slice(0, -1)];
const rotl8 = (x, k) => ((x << k) | (x >> (8 - k))) & 0xff;

export default [
  skill('prg-games', 'Generators as a distinguishing game', 10, [
    [1400, 50, (r) => {
      const a = int(r, 2, 9), pos = int(r, 2, 250), w = pick(r, [0, 255, 128, 1]);
      return num(`In a flawed generator, output byte number ${pos} equals ${w} with probability ${a}/256. In a truly random string it does so with probability 1/256. A distinguisher outputs 1 exactly when that byte equals ${w}. Its advantage is $x/256$. What is $x$?`, a - 1, [`Advantage is the gap between how often it outputs 1 on generator output and on random strings`, `$${a}/256 - 1/256 = ${a - 1}/256$`, `That is a constant, not a negligible function of the key length: one biased byte is enough to fail the definition of a secure generator`]);
    }],
    [1650, 80, (r) => {
      const st = [
        S('$G\'(k) = G(k)$ with its first bit removed, where $G$ doubles the seed length', 1, 'A test that broke it could be run on $G$ by dropping the first bit first.', 'drop'),
        S('$G\'(k) = G(k)$ with every bit flipped', 1, 'Flip the bits back and any test for one is a test for the other.', 'flip'),
        S('$G\'(k) = G(k)$ written backwards', 1, 'Reversing is a fixed, public rearrangement.', 'reverse'),
        S('$G\'(k_1, k_2) = G(k_1)$ followed by $G(k_2)$, for independent seeds', 1, 'Replace one half at a time by random bits: two steps, each undetectable.', 'concat'),
        S('$G\'(k) = G(k)$ followed by $G(k)$ again', 0, 'The second half equals the first: test for that.', 'twice'),
        S('$G\'(k) = k$ followed by $G(k)$', 0, 'Run $G$ on the first part and compare with the rest.', 'seed'),
        S('$G\'(k) = G(k)$ followed by the XOR of all its bits', 0, 'The last bit is a function of the earlier ones, so it is predicted exactly.', 'parity'),
        S('$G\'(k) = G(k)$ with every bit written twice', 0, 'Bit 2 always equals bit 1.', 'double'),
        S('$G\'(k) =$ the output of a 128-bit shift register with XOR feedback, seeded with $k$', 0, 'After 256 bits the rest follows by linear algebra.', 'lfsr'),
        S('$G\'(k) = G(k) \\oplus k$ padded with zeros, when $G$ is only known to be secure', 0, 'Nothing guarantees it: a secure $G$ may carry a copy of part of the seed, and the XOR then turns those bits to zeros.', 'xorseed'),
        S('$G\'(k) = G(k\')$, where $k\'$ is the first seed-length bits of $G(k)$', 1, 'Those bits look like a fresh random seed, so the second call is as good as the first.', 'iterate'),
      ];
      return tick(r, 'Suppose $G$ is a secure pseudorandom generator. Which of these are then certain to be secure generators too?', shuffle(r, st), { head: 'Generator', words: ['is secure', 'is not certain to be'] });
    }],
    [1800, 100, (r) => {
      const e = int(r, 1, 499) / 1000, L = pick(r, [64, 128, 256, 512, 1024, 4096]);
      return Or(`If an eavesdropper tells which of two ${L}-bit messages a stream cipher encrypted with probability ${(0.5 + e).toFixed(3)}, then the generator $G$ can be told from random with advantage ${e}.`, [
        `Build a test $D$ around the eavesdropper $A$: given a ${L}-bit string $p$, flip a coin $b$, hand $A$ the string $m_b \\oplus p$, and output 1 exactly when $A$ names $b$.`,
        `If $p$ is an output of $G$, then $A$ is looking at a real ciphertext, so $D$ outputs 1 with probability ${(0.5 + e).toFixed(3)}.`,
        `If instead $p$ is truly random, $A$ is looking at a one-time pad ciphertext, which is independent of $b$, so $D$ outputs 1 with probability exactly 0.5.`,
        `The gap between the two cases is ${e}, and that gap is the advantage of $D$ against $G$.`,
      ], [`The reduction wraps the attacker on the cipher inside a test for the generator`, `It works because the two worlds differ only in where the pad came from, and in the random world the attacker provably learns nothing`, `So a secure generator forces the eavesdropper's edge to be negligible, for one message`]);
    }],
    [1900, 110, (r) => {
      const e = int(r, 1, 499) / 1000, L = pick(r, [64, 128, 256, 512, 1024, 4096]), kind = pick(r, ['valid', 'reuse', 'perfect']), two = kind === 'reuse';
      const lines = [`Build $D$: given a ${L}-bit string $p$, flip a coin $b$, hand $A$ ${two ? 'the pair $m_b \\oplus p$ and $m\' \\oplus p$' : 'the string $m_b \\oplus p$'}, and output 1 exactly when $A$ names $b$.`, `If $p$ is an output of $G$, $A$ sees exactly what it sees in a real attack, so $D$ outputs 1 with probability ${(0.5 + e).toFixed(3)}.`, `If $p$ is truly random, what $A$ sees is independent of $b$, so $D$ outputs 1 with probability exactly 0.5.`, `So $D$ tells $G$ from random with advantage ${e}.`, kind === 'perfect' ? `Since $G$ is secure, that advantage is negligible, so the ciphertext is statistically independent of the message.` : `Since $G$ is secure, that advantage is negligible: no efficient eavesdropper does noticeably better than a coin flip.`];
      const bad = { valid: -1, reuse: 2, perfect: 4 }[kind], why = { reuse: ['with one pad on two messages, $A$ can XOR the two strings and get $m_b \\oplus m\'$, which depends on $b$', 'a truly random $p$ is not a possible output of $G$, so $A$ was never built to handle that case', 'the test $D$ is not allowed to choose the bit $b$ itself, since the game has to choose it'], perfect: ['the conclusion is only about efficient attackers: with a short seed the ciphertext cannot be independent of the message', 'a negligible advantage means the attacker always fails', 'the generator was not assumed secure'] }[kind];
      return Fl(r, two ? `A stream cipher that encrypts a known message $m'$ and a secret one, $m_0$ or $m_1$, with the same keystream still hides which secret was sent.` : kind === 'perfect' ? `A stream cipher built on a secure generator leaks nothing at all about a single message.` : `A stream cipher built on a secure generator hides which of two messages was sent, from any efficient eavesdropper.`, lines, bad, why ?? ['the random case leaks the coin', 'the conclusion overstates what was shown', '$D$ is not efficient'], [bad < 0 ? 'Every line holds: this is the security proof of a stream cipher for one message' : `Line ${bad + 1} fails: ${why[0]}`, two ? `The proof needs the pad to mask one string. Used twice, even a truly random pad leaks, so no property of $G$ can help` : `Computational secrecy is the most a short key can give: Shannon's bound rules out anything stronger`], { data: { kind } });
    }],
  ]),
  skill('nonce-discipline', 'Never the same keystream twice', 10, [
    [1300, 50, (r) => {
      const c = int(r, 12, 120), b = int(r, 3, 12), bits = r() < 0.5;
      return num(`A stream cipher makes its keystream in blocks of $2^{${b}}$ bytes, numbered by a ${c}-bit counter that starts at 0 for each nonce. One key and nonce can therefore encrypt at most $2^x$ ${bits ? 'bits' : 'bytes'} before the keystream repeats. What is $x$?`, b + c + (bits ? 3 : 0), [`The counter takes $2^{${c}}$ values, each giving one block of $2^{${b}}$ bytes`, `$2^{${c}} \\times 2^{${b}} = 2^{${b + c}}$ bytes${bits ? `, which is $2^{${b + c + 3}}$ bits` : ''}`, `Past that the counter wraps to 0 and the same keystream comes out again: a two-time pad inside one message${c === 32 && b === 6 ? '. This is ChaCha20: 256 GiB' : ''}`]);
    }],
    [1550, 80, (r) => {
      const iv = pick(r, [16, 24, 32]), pk = Math.floor(iv / 2) + int(r, 3, 8), big = pick(r, [96, 128, 192]), few = int(r, 16, 30), cnt = pick(r, [48, 64, 96]), rate = int(r, 2, 900), st = [];
      st.push(S(`A random ${iv}-bit nonce for each of $2^{${pk}}$ packets under one key.`, 0, `Collisions are expected after about $2^{${iv / 2}}$ packets, and $2^{${pk}}$ is well past that.`, ['rand', iv, pk]));
      st.push(S(`A random ${big}-bit nonce for each of $2^{${few}}$ messages under one key.`, 1, `The chance of any repeat is about $2^{${2 * few - 1 - big}}$.`, ['rand', big, few]));
      st.push(S(`A ${cnt}-bit counter nonce that restarts from 0 whenever the device reboots, with the key kept across reboots.`, 0, 'After the first reboot the nonces 0, 1, 2 are used a second time under the same key.', ['reboot']));
      st.push(S(`A ${cnt}-bit counter nonce stored on disk and never reset, with one sender per key.`, 1, 'A counter cannot repeat until it wraps.', ['counter']));
      st.push(S(`Two servers share one key, and each numbers its own messages 0, 1, 2 and so on.`, 0, 'Both servers use nonce 0 under the same key.', ['shared']));
      st.push(S(`Two servers share one key. The nonce is a server number followed by that server's own message counter.`, 1, 'The server number keeps the two ranges apart.', ['prefixed']));
      st.push(S(`The nonce is the time in whole seconds, on a link that sends ${rate} messages a second.`, 0, 'Messages sent within the same second share a nonce.', ['clock', rate]));
      st.push(S(`A fresh random 256-bit key for every message, always with nonce 0.`, 1, 'The pair of key and nonce never repeats, and that pair is what must be unique.', ['freshkey']));
      st.push(S(`The nonce is the length of the message in bytes.`, 0, 'Two messages of the same length share a nonce.', ['length']));
      return tick(r, 'A stream cipher takes a key and a public nonce. Which of these ways of choosing nonces keep every keystream from being used twice?', shuffle(r, st), { head: 'Scheme', words: ['is safe', 'reuses a keystream'] });
    }],
  ]),
  skill('rc4', 'RC4 and its biases', 10, [
    [1500, 150, (r) => {
      const key = range(4, () => int(r, 0, 7)), S0 = range(8), rows = []; let j = 0; const A = [...S0];
      for (let i = 0; i < 8; i++) { j = (j + A[i] + key[i % 4]) % 8; [A[i], A[j]] = [A[j], A[i]]; rows.push(`$i = ${i}$: $j = ${j}$, giving ${A.join(' ')}`); }
      return text(`Run the RC4 key schedule on an array of 8 entries with the key ${key.join(', ')}. Start from $S = 0\\,1\\,2\\,3\\,4\\,5\\,6\\,7$ and $j = 0$. For $i = 0$ to 7: add $S[i]$ and the key entry $i \\bmod 4$ to $j$, modulo 8, then swap $S[i]$ and $S[j]$. What is $S$ at the end?`, A.join(' '), 'eight digits with spaces', [rows.slice(0, 3).join('. '), rows.slice(3, 6).join('. '), rows.slice(6).join('. '), `The key only steers a sequence of swaps, so $S$ is always a permutation. The weakness is that 256 swaps do not mix it evenly, and the first outputs inherit that unevenness`]);
    }],
    [1650, 70, (r) => {
      const k = int(r, 2, 3000), n = 256 * k;
      return nums(`RC4's second keystream byte is 0 with probability about 2/256, twice what it should be. A cookie byte sits at position 2 of ${n.toLocaleString('en-GB')} connections, each with a fresh random key. About how many of the ciphertext bytes at that position equal the cookie byte itself, and how many equal any one other given value?`, [['The cookie byte', 2 * k], ['Another value', k, Math.max(1, Math.round(k / 100))]], [`The ciphertext byte equals the plaintext byte exactly when the keystream byte is 0`, `That happens in $${n} \\times 2/256 = ${2 * k}$ connections`, `Any other value needs one particular non-zero keystream byte, at about 1/256 each: about ${k}`, `So the plaintext is simply the most frequent ciphertext byte. No key is ever recovered. Fresh keys do not help, because the bias is in the cipher`]);
    }],
  ]),
  skill('chacha', 'How ChaCha20 is put together', 10, [
    [1350, 80, (r) => {
      const a = int(r, 1, 255), b = int(r, 1, 255), d = int(r, 0, 255), a2 = (a + b) & 255, x = d ^ a2, d2 = rotl8(x, 4);
      return text(`A toy ChaCha quarter-round on bytes starts as the real one does: $a \\leftarrow a + b \\bmod 256$, then $d \\leftarrow d \\oplus a$, then rotate $d$ left by 4 bits. With $a$ = ${hx(a)}, $b$ = ${hx(b)}, $d$ = ${hx(d)} in hex, give the new $a$ and $d$.`, `${hx(a2)} ${hx(d2)}`, 'two hex bytes, like 3F A2', [`Add: ${hx(a)} + ${hx(b)} = ${hx(a2)}${a + b > 255 ? ', dropping the carry out of the top' : ''}`, `XOR: ${hx(d)} ⊕ ${hx(a2)} = ${hx(x)}`, `Rotate left by 4: the two hex digits swap, giving ${hx(d2)}`, `Add, rotate, XOR: the carry in the addition is the only non-linear part, and none of the three takes a time that depends on the data`]);
    }],
    [1700, 80, (r) => {
      const c = pick(r, [32, 64]), cap = c + 6, st = [], v = (x, y) => (r() < 0.5 ? x : y);
      let x = v(0, 1); st.push(S(`To decrypt block 1000 of a ChaCha20 stream, the receiver ${x ? 'must first compute' : 'need not compute'} blocks 0 to 999.`, !x, 'Each block is a function of key, nonce and block number alone, so any block can be made directly.', ['seek', x]));
      x = v(0, 1); st.push(S(`Adding the input state back to the output of the 20 rounds ${x ? 'is only a speed optimisation' : 'is what stops the rounds from being run backwards to the key'}.`, !x, 'Each round is invertible. Without the final addition, a known keystream block would reveal the whole input, key included.', ['feed', x]));
      x = v(0, 1); st.push(S(`The nonce ${x ? 'must be kept secret' : 'may be sent in the clear'}.`, !x, 'Only the key is secret. The nonce has to be unique, not hidden.', ['public', x]));
      x = v(0, 1); st.push(S(`Addition modulo $2^{32}$ is ${x ? 'linear' : 'not linear'} over single bits, in the way XOR is.`, !x, 'A carry is the AND of two bits. That is where ChaCha gets its non-linearity.', ['carry', x]));
      x = v(0, 1); st.push(S(`ChaCha20 ${x ? 'looks up tables at positions that depend on the key' : 'uses no table lookups indexed by secret data'}.`, !x, 'It uses only additions, XORs and fixed rotations, so its timing does not depend on the key.', ['tables', x]));
      x = v(0, 1); st.push(S(`With a ${c}-bit block counter and 64-byte blocks, one key and nonce cover $2^{${x ? cap + 2 : cap}}$ bytes.`, !x, `$2^{${c}} \\times 2^6 = 2^{${cap}}$.`, ['cap', c, x ? cap + 2 : cap]));
      x = v(0, 1); st.push(S(`It has ${x ? 'been proved' : 'not been proved'} that ChaCha20 is a secure generator.`, !x, 'A proof would settle P against NP. Trust rests on years of failed attacks: the best reach about 7 of the 20 rounds.', ['proof', x]));
      x = v(0, 1); st.push(S(`ChaCha20 on its own ${x ? 'detects' : 'does not detect'} a ciphertext that was altered in transit.`, !x, 'It is a stream cipher: flipped ciphertext bits flip plaintext bits. Integrity needs a MAC such as Poly1305.', ['integrity', x]));
      return tick(r, 'Which of these statements about ChaCha20 are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
  ]),
  skill('lfsr', null, 10, [
    [1700, 150, (r) => {
      const n = pick(r, [4, 5, 5, 6, 6, 6]), taps = pick(r, TAPS[n]), seed = range(n, () => int(r, 0, 1)), t = int(r, 1, 5); if (!seed.includes(1)) return null;
      let s = seed; const states = [s]; for (let i = 0; i < t + n; i++) { s = stepL(s, taps); states.push(s); }
      const z = range(n, (i) => states[t + i][n - 1]), back = range(t + 1, (i) => states[t - i].join(''));
      return text(`A register holds $s_1 \\ldots s_{${n}}$. Each tick it outputs $s_{${n}}$, shifts right, and puts the old $${taps.map((x) => `s_{${x}}`).join(' \\oplus ')}$ into $s_1$. Eve misses the first ${t} output bit${t > 1 ? 's' : ''} and then sees ${z.join(' ')}. What was the starting state $s_1 \\ldots s_{${n}}$?`, seed.join(''), `${n} bits`, [`The ${n} bits seen are the register read from right to left at that moment: its state was ${back[0]}`, `Step backwards. The bit that fell off the right end is the unknown: shift left, and choose it so that the feedback rule reproduces the current $s_1$`, `Going back ${t} tick${t > 1 ? 's' : ''}: ${back.join(' ← ')}`, `Every step is linear and reversible, so any ${n} consecutive output bits fix the whole stream, past and future. A good period and balanced bits do not make a generator unpredictable`], { data: { n, taps, t } });
    }],
  ]),
  skill('malleability', null, 10, [
    [1350, 60, (r) => {
      const digits = range(5, () => int(r, 0, 9)), pos = int(r, 0, 4), to = int(r, 0, 9), label = pick(r, ['AMOUNT=', 'TOTAL=', 'PAY=', 'QTY=', 'PRICE=', 'SUM=']), idx = label.length + pos, mask = (0x30 + digits[pos]) ^ (0x30 + to); if (to === digits[pos]) return null;
      const want = digits.map((d, i) => (i === pos ? to : d)).join('');
      return text(`The ASCII text ${label}${digits.join('')} is sent with a stream cipher and no authentication. The attacker knows the text but not the key. Which ciphertext byte, counting from 0, must be changed, and what must be XORed into it, so that it decrypts to ${label}${want}? The digit $d$ is byte 3$d$ in hex.`, `${idx} ${hx(mask)}`, 'a position and a hex byte, like 7 09', [`Only one character changes: position ${idx}, from ${digits[pos]} to ${to}`, `XORing a mask into the ciphertext XORs the same mask into the plaintext: $(m \\oplus z) \\oplus \\Delta = (m \\oplus \\Delta) \\oplus z$`, `$\\Delta$ = 3${digits[pos]} ⊕ 3${to} = ${hx(mask)}`, `The attacker never learns the keystream. Encryption hides content, and says nothing about whether the content arrived unchanged`]);
    }],
    [1750, 80, (r) => {
      const st = [
        S('XORing a mask into the ciphertext makes it decrypt to the original message XOR that mask.', 1, '$(m \\oplus z \\oplus \\Delta) \\oplus z = m \\oplus \\Delta$.', 'mask'),
        S('To flip a chosen bit of the message, the attacker must first learn the corresponding keystream bit.', 0, 'The keystream cancels by itself. Nothing about it needs to be known.', 'needz'),
        S('An attacker who knows a plaintext byte can make it decrypt to any byte of her choice.', 1, 'XOR in the old value XOR the new one.', 'set'),
        S('An attacker who does not know a plaintext byte can still flip its lowest bit.', 1, 'Flipping needs no knowledge. She just cannot say what the result will be.', 'flip'),
        S('An attacker who does not know a plaintext byte can make it decrypt to a byte of her choice.', 0, 'She controls the change, not the result.', 'blindset'),
        S('Appending a CRC or XOR checksum of the message before encrypting lets the receiver detect the change.', 0, 'Such checksums are linear: the attacker computes how the checksum changes and XORs that in too. WEP failed this way.', 'crc'),
        S('Appending a MAC of the ciphertext under a separate key lets the receiver detect the change.', 1, 'Without the MAC key the attacker cannot produce the tag for the altered ciphertext.', 'mac'),
        S('Replacing RC4 with ChaCha20 stops the attack.', 0, 'It is a property of XORing with a keystream, whatever generates the keystream.', 'cipher'),
        S('Using a fresh nonce for every message stops the attack.', 0, 'Nonces prevent keystream reuse. Tampering works within a single message.', 'nonce'),
        S('Perfect secrecy, as with a one-time pad, stops the attack.', 0, 'The pad is malleable in exactly the same way. Secrecy and integrity are separate goals.', 'otp'),
      ];
      return tick(r, 'A message is encrypted by XOR with a keystream, with nothing else added. An attacker can alter the ciphertext in transit. Which statements are true?', shuffle(r, st), { head: 'Statement', words: ['is true', 'is false'] });
    }],
    [1850, 130, (r) => {
      const m = range(3, () => int(r, 0x30, 0x39)), sum = m[0] ^ m[1] ^ m[2], z = range(4, () => int(r, 0, 255)), c = [...m, sum].map((v, i) => v ^ z[i]), pos = int(r, 0, 2), to = int(r, 0x30, 0x39); if (to === m[pos]) return null;
      const d = m[pos] ^ to, out = c.map((v, i) => (i === pos || i === 3 ? v ^ d : v)), digs = m.map((v) => v - 0x30), want = digs.map((v, i) => (i === pos ? to - 0x30 : v));
      return text(`A sender appends a check byte, the XOR of the three message bytes, then encrypts all four with a stream cipher. The message is the digits ${digs.join('')} in ASCII, where $d$ is byte 3$d$ in hex, and the ciphertext is ${c.map((v) => hx(v)).join(' ')}. Give four ciphertext bytes that decrypt to ${want.join('')} with a correct check byte.`, out.map((v) => hx(v)).join(' '), 'four hex bytes, like 1F 03 A2 9C', [`Change digit ${digs[pos]} to ${want[pos]}: mask 3${digs[pos]} ⊕ 3${want[pos]} = ${hx(d)} on byte ${pos}`, `The check byte is an XOR of the message bytes, so it changes by the same mask ${hx(d)}. XOR that into the fourth ciphertext byte as well`, `Result: ${out.map((v) => hx(v)).join(' ')}`, `A linear checksum under a linear cipher protects nothing: the attacker predicts its change without knowing its value. Integrity needs a keyed, non-linear tag`]);
    }],
  ]),
];
