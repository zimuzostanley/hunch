// Checks for chapter 25: each answer worked out again from the words of the question.
import { assert, check, eq, rows, same } from './b-kit.js';

check('tls-handshake:1300', (v) => rows(v, (s) => /^After the ServerHello the client shares|^A valid CertificateVerify|^A matching Finished|^The certificate is sent encrypted|^The server’s key share is sent in the clear/.test(s)));
// Which check sees each attack: impersonation needs no CertificateVerify; a downgrade needs no check over the ClientHello under an unforgeable key.
check('tls-handshake:1750', (v) => rows(v, (s) => { const noCV = /no CertificateVerify/.test(s), cvAll = /signs the whole transcript/.test(s), finAll = /Finished MACs cover the whole transcript/.test(s) && !/never checks/.test(s); if (/only listens/.test(s)) return false; if (/poses as the server/.test(s)) return noCV; if (/deletes the strong options/.test(s)) return noCV || (!cvAll && !finAll); throw new Error(s); }));

// The chain, computed: a secret is known when its inputs are known or zeros.
check('tls-key-schedule:1900', (v) => rows(v, (s) => { const psk = /has the pre-shared key/.test(s), z = /ECDHE secret/.test(s), full = /full handshake/.test(s), dhe = full || /with fresh ECDHE/.test(s); const early = full || psk, hs = early && (!dhe || z); if (/0-RTT data/.test(s)) return !full && early; return hs; }));

// Repeats: anything that reuses a key with a count that has been used before.
check('tls-records:1750', (v) => rows(v, (s) => /share one key|keeps the old key|16 bits, and a connection sends 70,000|reuses the old session’s traffic keys|one and the same label|share one session’s keys/.test(s)));
check('tls-records:1200', ({ a, g }) => { const [ivs, s] = g(/IV is ((?:[0-9A-F]{2} ){5}[0-9A-F]{2}) in hex.*sequence number ([\d,]+)\?/); const iv = ivs.split(' ').map((x) => parseInt(x, 16)), n = Number(String(s).replace(/,/g, '')), b = [0, 0, 0, 0, n >> 8, n & 255]; eq(a, iv.map((x, i) => (x ^ b[i]).toString(16).toUpperCase().padStart(2, '0')).join(' ')); });

check('tls-records:1450', ({ a, g, has }) => { const [x, y, m, d] = g(/= (\d+)s \+ (\d+)x \\bmod (\d+)\$.*dh = (\d+)\./), psk = has(/no pre-shared/) ? 0 : g(/psk = (\d+),/)[0], early = (y * psk) % m, hs = (x * early + y * d) % m; same(a, [hs, (x * hs) % m]); });
check('tls-attacks:1400', ({ a, g }) => { const [real, claim] = g(/payload of (\d+) bytes?.*payload is ([\d,]+) bytes/).map((x) => Number(String(x).replace(/,/g, ''))); same(a, [claim - real, 3 + claim + 16]); });
// Search all 256 bytes for the one that makes the cipher input equal G xor C*prev.
check('tls-attacks:1650', ({ a, g }) => { const [ci, cp, gs] = g(/C_\{i-1\} = \\texttt\{([0-9A-F]{2})\}.*C\^\*_\{\\text\{prev\}\} = \\texttt\{([0-9A-F]{2})\}.*S = \\texttt\{([0-9A-F]{2})\}/).map((x) => parseInt(x, 16)); const P = [...Array(256).keys()].filter((p) => (p ^ ci) === (gs ^ cp)); eq(P.length, 1); eq(a, P[0].toString(16).toUpperCase().padStart(2, '0')); });
check('tls-attacks:1950', (v) => rows(v, (s) => { if (/AEAD|ChaCha20-Poly1305|over the ciphertext|Encrypt-then-MAC/.test(s)) return false; if (/same in every case/.test(s)) return false; assert.match(s, /MAC-then-encrypt|SSL 3\.0/); return true; }));
