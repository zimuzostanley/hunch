// Chapter 25: TLS 1.3. What each handshake message proves, which secrets a leaked key opens, nonce designs that repeat, BEAST by hand, Heartbleed, and padding oracles.
import { K, S, hx, int, listAnd, mixed, nums, pick, range, sample, text, tick } from './b-lib.js';

const VAR = { full: 'the server signs the whole transcript in CertificateVerify, and both Finished MACs cover the whole transcript', noCV: 'the server sends its certificate but no CertificateVerify; both Finished MACs cover the whole transcript', lastFin: 'CertificateVerify signs only the server’s own messages, and Finished covers only the last two messages', noFinCheck: 'CertificateVerify signs the whole transcript, but the client never checks the server’s Finished' };
// What each attack needs the design to leave open.
const ATK = { imp: ['Eve, who does not have the server’s key, poses as the server, sending its real certificate', (v) => v === 'noCV'], down: ['Eve deletes the strong options from the ClientHello, hoping a weak one is chosen', (v) => v === 'noCV' || v === 'lastFin'], read: ['Eve only listens, and reads the application data', () => false] };

// Key schedule: what an attacker who knows some inputs can compute. Mode decides the inputs.
const MODES = { full: 'a full handshake with fresh ECDHE, no pre-shared key', pskdhe: 'a resumption mixing the pre-shared key with fresh ECDHE', psk: 'a resumption from the pre-shared key alone, with no new Diffie–Hellman' };
const OUT = [['early', 'the 0-RTT data'], ['hs', 'the handshake messages'], ['app', 'the application data']];
const opens = (mode, has) => { const early = mode === 'full' || has.psk, hs = early && (mode === 'psk' || has.z); return { early: mode !== 'full' && early, hs, app: hs }; };

const NONCE = [['Each direction has its own key and IV; the count starts at 0', 0], ['Both directions share one key and one IV; each side counts its own records from 0', 1], ['After a KeyUpdate the key changes and the count starts again at 0', 0], ['After a KeyUpdate the count starts again at 0, but a bug keeps the old key', 1],
  ['The count is kept in 16 bits, and a connection sends 70,000 records under one key', 1], ['The count is kept in 64 bits, and a KeyUpdate comes every 10 million records', 0], ['A resumed session derives fresh keys from its new handshake; the count starts at 0', 0], ['A resumed session reuses the old session’s traffic keys; the count starts at 0', 1],
  ['The two directions derive their keys with one and the same label', 1], ['Two servers behind a load balancer share one session’s keys, and each counts its records from 0', 1], ['0-RTT data and the later data have keys from different secrets, and both count from 0', 0], ['After a dropped connection the client reconnects with a full new handshake and counts from 0', 0]];
const NONCE_WHY = ['Different keys per direction, and different counts within one.', 'The client’s record 0 and the server’s record 0 use the same key and nonce.', 'A new key has never used any nonce.', 'The old key meets nonces it has already used.', 'At 65,536 the count wraps to 0 under the same key.', 'The count is far from wrapping, and the key changes anyway.', 'New keys, so old nonces do not matter.', 'The old session already used those nonces with those keys.',
  'One label gives both directions one key and one IV, so both record 0s collide.', 'Both machines send a record 0 under the same key.', 'Different secrets give different keys, so equal counts do not matter.', 'A new handshake gives new keys.'];

const ORACLE = [['MAC-then-encrypt with CBC; bad padding and a bad MAC give different error messages', 1, 'The two errors tell Eve whether the padding was right.'], ['MAC-then-encrypt with CBC; one error message, but a bad padding is rejected faster than a bad MAC', 1, 'The time tells the two cases apart: Lucky Thirteen.'],
  ['MAC-then-encrypt with CBC; one error message, and the work is the same in every case', 0, 'Nothing Eve can see depends on the padding.'], ['Encrypt-then-MAC with CBC: the MAC over the ciphertext is checked before anything is decrypted', 0, 'A tampered record fails the MAC before the padding is looked at.'],
  ['An AEAD such as AES-GCM: the tag is checked before any plaintext is released', 0, 'Nothing is decrypted from a record that fails its tag.'], ['SSL 3.0: CBC padding bytes are not checked at all, only the last length byte, and the MAC is checked last', 1, 'A replaced last block passes about one time in 256: POODLE.'],
  ['ChaCha20-Poly1305: the tag is checked before any plaintext is released', 0, 'An AEAD rejects the record whole.'], ['MAC-then-encrypt with CBC; one error message, but a bad padding skips the MAC check entirely', 1, 'Skipping the MAC makes bad padding answer sooner.'],
  ['CBC with an HMAC over the ciphertext, checked in constant time before decrypting', 0, 'Encrypt-then-MAC: the padding is never reached.'], ['MAC-then-encrypt with CBC; the server closes the connection on bad padding but answers an error on a bad MAC', 1, 'Closing or answering is a signal Eve sees.']];

export const skills = [
  K('tls-handshake', 'What each handshake message proves', '25.1',
    [1300, 60, (r) => {
      const all = [S('After the ServerHello the client shares a key with whoever sent it', 1, 'Diffie–Hellman gives a key with the other end, whoever that is.', 'key'), S('After the ServerHello the client knows it is talking to the real server', 0, 'Nothing has been signed yet.', 'who'),
        S('A valid certificate shows the sender holds the server’s private key', 0, 'A certificate is public: anyone can send a copy.', 'cert'), S('A valid CertificateVerify shows the server’s key signed this very handshake', 1, 'It signs a hash of this transcript, with its fresh shares.', 'cv'),
        S('A matching Finished shows both sides saw the same handshake messages', 1, 'It is a MAC over the whole transcript.', 'fin'), S('The ClientHello is encrypted', 0, 'There is no key yet when it is sent.', 'ch'), S('The certificate is sent encrypted', 1, 'In TLS 1.3 everything after the ServerHello is encrypted.', 'enc'), S('Without Encrypted ClientHello, TLS hides which site the client asked for', 0, 'The name goes in the clear in the ClientHello, and the IP address shows too.', 'sni'),
        S('TLS hides how much data each side sends', 0, 'Record sizes and timing are visible on the wire.', 'size'), S('The server’s key share is sent in the clear', 1, 'The ServerHello comes before any key exists.', 'sh'), S('A padlock means the site is honest', 0, 'A phishing site can hold a valid certificate for its own name.', 'honest'), S('Stealing the server’s signing key later opens recorded sessions', 0, 'The traffic keys came from wiped ephemeral shares.', 'fs')];
      return tick(r, 'About a TLS 1.3 handshake, which of these are true?', mixed(r, all), { keep: true, head: 'Claim', words: ['true', 'false'], lead: ['Each message pins down one thing: the shares give a key, CertificateVerify the identity, Finished the transcript'] });
    }],
    [1750, 120, (r) => {
      const all = []; for (const [v, d] of Object.entries(VAR)) for (const [a, [s, ok]] of Object.entries(ATK)) all.push(S(`Design: ${d}. Attack: ${s}`, ok(v), ok(v) ? (a === 'imp' ? 'Nothing ties the connection to the certified key.' : 'No check covers the ClientHello under a key Eve cannot forge.') : a === 'read' ? 'The key comes from fresh Diffie–Hellman; listening gives nothing.' : a === 'imp' ? (v === 'lastFin' ? 'She could replay an old signature over the server’s messages, but she lacks the secret of that old key share, so she cannot make Finished.' : 'She cannot sign this transcript with the server’s key.') : v === 'noFinCheck' ? 'The signed transcript includes the ClientHello, so the edit shows.' : 'A check over the whole transcript sees the edit.', `${v}${a}`));
      return tick(r, 'Some broken TLS designs are listed with an attack by an active Eve. In which rows does the attack succeed?', mixed(r, all), { keep: true, head: 'Design and attack', words: ['succeeds', 'fails'], lead: ['Ask which check would see what Eve did, and whether Eve could make that check pass'] });
    }]),

  K('tls-key-schedule', 'Which secrets a leak opens', '25.2',
    [1900, 150, (r) => {
      const HAS = [[{ psk: 1, z: 0 }, 'has the pre-shared key'], [{ psk: 0, z: 0 }, 'has only the server’s long-term signing key'], [{ psk: 0, z: 1 }, 'has one side’s ECDHE secret, never wiped'], [{ psk: 1, z: 1 }, 'has the pre-shared key and one side’s ECDHE secret']];
      const all = []; for (const [m, md] of Object.entries(MODES)) for (const [has, hd] of HAS) { const o = opens(m, has); if ((has.z && m === 'psk') || (has.psk && m === 'full')) continue; for (const [k, s] of OUT) { if (k === 'early' && m === 'full') continue; all.push(S(`In ${md}, Eve ${hd}: ${s}`, o[k], o[k] ? `She can compute every input on the way to it.` : k === 'early' ? 'The early secret needs the pre-shared key.' : m === 'full' || !has.psk ? 'The chain starts from a secret she does not have.' : 'The handshake secret also needs the fresh Diffie–Hellman value.', `${m}${has.psk}${has.z}${k}`)); } }
      return tick(r, 'TLS 1.3 chains Early secret = Extract(0, PSK or zeros), Handshake secret = Extract(from Early, ECDHE value or zeros), Master = Extract(from Handshake, zeros). Eve recorded a session and later obtains a secret. Which recorded data can she read?', mixed(r, all), { keep: true, head: 'Session, what Eve has, and the data', words: ['she can read it', 'she cannot'], lead: ['Follow the chain: a secret falls only if every input on the way to it is known or zeros'] });
    }]),

  K('tls-records', 'Records, nonces and secrets', '25.3',
    [1750, 100, (r) => {
      const rows = mixed(r, NONCE.map(([s, rep], i) => S(s, rep, NONCE_WHY[i], String(i))));
      return tick(r, 'A record’s AEAD nonce is the static IV XOR the record count. In which of these designs can one key be used twice with the same nonce?', rows, { keep: true, head: 'Design', words: ['repeats', 'never repeats'], lead: ['A repeat needs the same key and the same count. Look for anything that restarts the count, or shares a key'] });
    }]),

  K('tls-attacks', 'Attacks that shaped TLS 1.3', '25.4',
    [1400, 60, (r) => {
      const real = int(r, 1, 200), claim = pick(r, [int(r, 200, 9999), int(r, 10000, 65535), 65535]), head = 3, pad = 16, leaked = claim - real, c = (x) => x.toLocaleString('en-GB');
      return nums(`A heartbeat request carries a payload of ${real} byte${real > 1 ? 's' : ''} but claims its payload is ${c(claim)} bytes. A server that trusts the claim copies that many bytes into its reply, after a ${head}-byte header, then adds ${pad} bytes of padding. How many bytes of the server’s memory leak, and how long is the reply?`, [['Leaked', leaked], ['Reply', head + claim + pad]], [`It copies ${c(claim)} bytes starting at the payload; only ${real} of them were sent`, `So ${c(claim)} − ${real} = ${c(leaked)} bytes come from whatever memory lies next to it`, `Reply: ${head} + ${c(claim)} + ${pad} = ${c(head + claim + pad)} bytes. The fix is one check: the claimed length must fit the packet`]);
    }],
    [1650, 100, (r) => {
      const Cp = int(r, 0, 255), Ci = int(r, 0, 255), G = int(r, 0, 255), P = G ^ Cp ^ Ci;
      return text(`In TLS 1.0 CBC, $C_i = E(P_i \\oplus C_{i-1})$, and Eve sees $C_{i-1} = \\texttt{${hx(Ci)}}$ before she picks $P_i$. An earlier block was $C^* = E(S \\oplus C^*_{\\text{prev}})$ with $C^*_{\\text{prev}} = \\texttt{${hx(Cp)}}$ and one unknown byte $S$. Which one-byte $P_i$ tests the guess $S = \\texttt{${hx(G)}}$? Here blocks are one byte.`, hx(P), 'one byte in hex, like 3F', [`She wants the cipher input to be $G \\oplus C^*_{\\text{prev}}$, because then $C_i = C^*$ exactly when $G = S$`, `So $P_i = G \\oplus C^*_{\\text{prev}} \\oplus C_{i-1}$: the $C_{i-1}$ cancels inside`, `${hx(G)} ⊕ ${hx(Cp)} = ${hx(G ^ Cp)}, and ${hx(G ^ Cp)} ⊕ ${hx(Ci)} = ${hx(P)}`], { data: { Cp, Ci, G } });
    }],
    [1950, 120, (r) => tick(r, 'Eve can replace the last block of a record and send it on, as often as she likes, and sees how the server reacts. With which record designs does she learn something about the plaintext?', mixed(r, ORACLE.map(([s, ok, why], i) => S(s, ok, why, String(i)))), { keep: true, head: 'Record design', words: ['leaks', 'does not'], lead: ['A padding oracle needs the padding to be looked at before the record is known to be genuine, and some visible sign of the result'] })]),
];

// The old 1550 level printed five-digit numbers without commas.
const commas = (q) => { if (!q) return q; const f = (t) => t.replace(/(?<![\w.,])(\d{5,})(?![\w,])/g, (x) => Number(x).toLocaleString('en-GB')); q.ask = f(q.ask); q.steps = q.steps.map(f); return q; };
export const swap = { 'tls-records': { 1550: ([, s, m]) => [1200, s, (r) => commas(m(r))], 1850: ([, s, m]) => [1450, s, m] } };
export const lessons = { 'tls-round-trips': '25' };
