// Chapter 23: key exchange and forward secrecy. Eve in the middle, what a leak opens, triple Diffie–Hellman, replay and downgrade, and keys that bounce back.
import { K, NAMES, S, genRoot, int, listAnd, mixed, nums, pick, primes, pw, range, sample, tick } from './b-lib.js';

const sub = (k) => `${k[0]}_{\\text{${k[1] === 'l' ? 'lt' : 'eph'}}}`, term = ([x, y]) => `g^{${sub(x)}${sub(y)}}`;
const TERMS = [['al', 'be'], ['ae', 'bl'], ['ae', 'be']];
const WHO = { al: 'Alice’s long-term key', ae: 'Alice’s fresh key', bl: 'Bob’s long-term key', be: 'Bob’s fresh key' };
const open = (held, [x, y]) => held.includes(x) || held.includes(y);
const ATTACK = { imA: ['Eve, with no stolen keys, poses as Alice to Bob', ['ae']], imB: ['Eve, with no stolen keys, poses as Bob to Alice', ['be']], kciA: ['Eve, holding Alice’s long-term key, poses as Bob to Alice', ['al', 'be']], kciB: ['Eve, holding Bob’s long-term key, poses as Alice to Bob', ['bl', 'ae']], past: ['Eve, holding both long-term keys, reads a session recorded earlier', ['al', 'bl']] };
const LEAK = { lt: 'the server’s long-term private key, which decrypts in RSA key transport and signs otherwise', ticket: 'the key the server seals its session tickets with', cache: 'the Diffie–Hellman exponent the server is reusing this hour, and nothing else' };
const SESS = [['rsa', 'A session whose key was sent sealed under the long-term RSA key'], ['wiped', 'A session with fresh ECDHE, wiped straight after'], ['now', 'A session this hour, using the reused exponent'], ['old', 'A session last hour, whose reused exponent was wiped when replaced'], ['psk', 'A resumption of an ECDHE session from its ticket alone, with no new Diffie–Hellman'], ['pskdh', 'A resumption from a ticket, with fresh ECDHE mixed in']];
LEAK.ltTicket = 'the server’s long-term private key and its ticket-sealing key'; LEAK.cacheTicket = 'the Diffie–Hellman exponent the server is reusing this hour, and its ticket key';
const READS = { lt: ['rsa'], ticket: ['psk'], cache: ['now'], ltTicket: ['rsa', 'psk'], cacheTicket: ['now', 'psk'] };
// Why a session opens, then why it stays shut. One entry: it never opens.
const WHY = { rsa: ['Its key was sealed under the stolen key.', 'Its key was sealed under the long-term key, which was not taken.'], wiped: ['Its exponents were wiped, and no stolen secret went into its key.'], now: ['Its key was made from the stolen exponent.', 'Its key needs the reused exponent, which was not taken.'], old: ['Its exponent was wiped before the theft.'],
  psk: ['With no new Diffie–Hellman, its key comes from the ticket’s pre-shared key alone.', 'Its key comes from the ticket’s pre-shared key, and the ticket key was not taken.'], pskdh: ['Its key also needs a fresh Diffie–Hellman value, whose exponents were wiped.'] };

export const skills = [
  K('mitm-dh', 'Eve in the middle', 23,
    [1300, 60, (r) => {
      const p = pick(r, primes(23, 59)), g = genRoot(r, p), a = int(r, 2, p - 2), b = int(r, 2, p - 2), e = int(r, 2, 12), A = pw(g, a, p), B = pw(g, b, p), E = pw(g, e, p), kA = pw(A, e, p), kB = pw(B, e, p); if (kA === kB || A === B || E === A || E === B) return null;
      return nums(`Diffie–Hellman mod ${p} with $g = ${g}$. Alice sends $A = ${A}$ and Bob sends $B = ${B}$, but Eve catches both and sends each of them $E = g^{${e}} = ${E}$ instead. Which key does Eve then share with Alice, and which with Bob?`, [['With Alice', kA], ['With Bob', kB]], [`Alice computes $E^a$, which equals $A^e$ because both are $g^{ae}$. Eve knows $e = ${e}$, so she computes $A^{${e}}$`, `$${A}^{${e}} \\equiv ${kA} \\pmod{${p}}$ and $${B}^{${e}} \\equiv ${kB}$`, 'Two keys, one with each side, and each side believes it holds a key with the other. Only authentication tells them apart']);
    }],
    [1700, 90, (r) => {
      const [A, B] = sample(r, NAMES.filter((x) => x[0] !== 'E'), 2), all = [S('Nothing is signed: the two just swap shares', 1, 'Eve swaps in her own share each way.', 'none'), S(`${B} signs his share alone, and ${A} checks it with ${B}’s genuine key`, 1, `Eve replays a signed share from an older session. ${A} accepts it, and ${B} is not in this session at all.`, 'own'),
        S(`${B} signs both shares, ${A}’s and his, and ${A} checks with ${B}’s genuine key`, 0, `A share from Eve is not what ${B} signed next to ${A}’s, and Eve cannot sign for ${B}.`, 'both'), S(`${B} signs both shares, and ${A} checks with the public key sent along with them`, 1, 'Eve sends her own public key and signs with it.', 'sent'), S(`${B} signs his share alone, and ${A} checks with the public key sent along with it`, 1, 'Eve signs her own share with her own key.', 'ownsent'),
        S(`${B} signs both shares and his name, and ${A} checks with ${B}’s genuine key`, 0, `The signature ties this share to ${A}’s and to ${B}.`, 'name'), S(`Each signs both shares, and each checks the other with a genuine key`, 0, 'Neither side accepts a share the other did not sign.', 'mutual')];
      return tick(r, `${A} and ${B} make a key from fresh Diffie–Hellman shares, and Eve controls the network. In which designs can Eve make ${A} accept, as shared with ${B}, a key ${B} does not hold?`, mixed(r, all), { keep: true, head: 'Design', words: ['falls to Eve', 'stops her'], lead: ['A signature helps only if it is checked with the right key and covers this session: both shares'], data: { A, B } });
    }]),

  K('forward-secrecy', 'What a stolen key exposes', '23.1',
    [1800, 110, (r) => {
      const leak = pick(r, Object.keys(LEAK)), rows = mixed(r, SESS.map(([k, s]) => S(s, READS[leak].includes(k), WHY[k][READS[leak].includes(k) ? 0 : 1] ?? WHY[k][0], k)));
      return tick(r, `A server’s traffic was recorded for days. RSA sessions were TLS 1.2, with no ticket; tickets were TLS 1.3 ones, holding a resumption key only. Now an attacker steals ${LEAK[leak]}. Which recorded sessions can she read?`, rows, { keep: true, head: 'Session', words: ['can be read', 'stays shut'], lead: ['A recorded session opens only if the stolen secret is one its key was actually made from'], data: { leak } });
    }]),

  K('three-dh', 'Triple Diffie–Hellman', '23.2',
    [1500, 70, (r) => {
      const held = sample(r, Object.keys(WHO), int(r, 1, 2)), pairs = [['al', 'bl'], ...TERMS], items = [...pairs.map((t) => S(`$${term(t)}$`, open(held, t), open(held, t) ? `She holds ${WHO[t.find((k) => held.includes(k))]}, and the other side is public.` : `She holds neither ${WHO[t[0]]} nor ${WHO[t[1]]}.`, t.join(''))), S('The session key', TERMS.every((t) => open(held, t)), TERMS.every((t) => open(held, t)) ? 'She can compute all three values.' : 'At least one of the three values is out of reach.', 'key')];
      return tick(r, `Triple Diffie–Hellman hashes $${term(TERMS[0])}$, $${term(TERMS[1])}$ and $${term(TERMS[2])}$ into the session key. Eve recorded all public keys and later steals ${listAnd(held.map((k) => WHO[k]))}. Which of these can she compute?`, items, { head: 'Value', words: ['she can compute', 'she cannot'], lead: ['A value $g^{xy}$ needs one of $x$ and $y$; the other end is public'], data: { held } });
    }],
    [1700, 90, (r) => {
      const subsets = []; for (let m = 1; m < 15; m++) subsets.push(Object.keys(WHO).filter((_, i) => (m >> i) & 1)); const rows = sample(r, subsets, 4).map((h) => { const safe = TERMS.some((t) => !open(h, t)), t = TERMS.find((x) => !open(h, x)); return S(listAnd(h.map((k) => WHO[k])), safe, safe ? `$${term(t)}$ needs a secret that was not stolen.` : 'Every one of the three values has a stolen end.', h.join('')); });
      return tick(r, `Triple Diffie–Hellman hashes $${term(TERMS[0])}$, $${term(TERMS[1])}$ and $${term(TERMS[2])}$ into the session key. Eve recorded a session, and later steals the keys in one row. In which rows does that session’s key stay secret?`, rows, { keep: true, head: 'Stolen', words: ['stays secret', 'falls'], lead: ['The key stays secret while at least one of the three values has neither end stolen'] });
    }],
    [2100, 150, (r) => {
      const kept = [[0, 1, 2], [1, 2], [0, 2], [0, 1]], all = []; for (const ks of kept) for (const [a, [s, held]] of Object.entries(ATTACK)) { const ok = ks.every((i) => open(held, TERMS[i])), miss = ks.find((i) => !open(held, TERMS[i])); all.push(S(`Key from $${ks.map((i) => term(TERMS[i])).join(', ')}$: ${s}`, ok, ok ? `With ${listAnd(held.map((k) => WHO[k]))} she computes every value kept.` : `$${term(TERMS[miss])}$ needs a secret she does not have.`, `${ks.join('')} ${a}`)); }
      return tick(r, 'Variants of triple Diffie–Hellman hash only some of its three values into the key. Posing as someone, Eve makes that side’s fresh key herself. Which of these attacks succeed?', mixed(r, all), { keep: true, head: 'Variant and attack', words: ['succeeds', 'fails'], lead: ['Eve gets a value when she holds the secret at either end of it. Each value has its own job, and dropping one opens one door'] });
    }]),

  K('replay-downgrade', 'Replay and downgrade', '23.3',
    [1400, 60, (r) => {
      const B = pick(r, NAMES), all = [S('Fetch the site’s logo', 1, 'Twice is the same as once.', 'logo'), S('Load the front page of a news site', 1, 'Reading changes nothing.', 'news'), S('Read the account balance', 1, 'Reading changes nothing, and the answer is encrypted.', 'bal'), S('Search the catalogue for “lamp”', 1, 'A search changes nothing.', 'search'), S('Check the weather forecast', 1, 'Reading changes nothing.', 'weather'),
        S(`Pay 40 to ${B}`, 0, 'Each replay pays again.', 'pay'), S('Post a comment', 0, 'Each replay posts it again.', 'post'), S('Add one item to the basket', 0, 'Each replay adds another.', 'basket'), S('Cast a vote in a poll', 0, 'Each replay votes again.', 'vote'), S('Ask for a password-reset email', 0, 'Each replay sends another email.', 'reset'), S('Order one copy of a book', 0, 'Each replay orders another.', 'order')];
      return tick(r, 'TLS 1.3 lets a returning client send its first request as 0-RTT data, before the server has added anything fresh. An attacker can record that and replay it to the server. Which requests are safe to send that way?', mixed(r, all), { keep: true, head: 'Request', words: ['is safe', 'is not'], lead: ['0-RTT data has no fresh value from the server, so it can be replayed. That is harmless only if doing it twice is the same as once'] });
    }],
    [2000, 130, (r) => {
      const fmt = (s) => (s < 120 ? `${s} seconds` : `${s / 60} minutes`), x = pick(r, [2, 20, 45, 90, 300, 600]), T = pick(r, [10, 30, 60, 120].filter((t) => t !== x)), y = pick(r, [2, 20, 45, 90, 300, 600].filter((t) => t !== T));
      const all = [S('Nothing at the end checks what was offered', 1, 'Nobody ever compares the two records.', 'none'), S(`Finished MACs over the whole transcript, keyed from the agreed weak group. Eve solves that group in ${fmt(x)}; the handshake times out after ${fmt(T)}`, x < T, x < T ? 'She learns the MAC key in time and fixes both MACs.' : 'She learns the key too late: the handshake has already failed.', 'mac'),
        S(`The server signs only its share and the two nonces; the Finished MACs are keyed from the weak group, which Eve solves in ${fmt(y)}, with a timeout of ${fmt(T)}`, y < T, y < T ? 'The signature does not cover the offer, and she fixes the MACs in time.' : 'She cannot fix the MACs before the timeout.', 'part'), S('The server signs a hash of the whole transcript, offer included, with its long-term key', 0, 'The signed offer differs from what Alice sent, and Eve cannot sign again.', 'all'), S('Alice’s software offers no weak group at all', 0, 'There is nothing weak to fall back to.', 'no')];
      return tick(r, 'Eve deletes the strong options from Alice’s offer so that a weak Diffie–Hellman group is chosen. In which designs does the attack go through unnoticed?', mixed(r, all), { keep: true, head: 'Design', words: ['goes through', 'is caught'], lead: ['A check keyed from the weak group is only as strong as that group. A long-term signature over the offer is not'] });
    }]),

  K('key-derivation', 'Keys from one shared secret', '23.4',
    [1750, 100, (r) => {
      const [A, B] = sample(r, NAMES.filter((x) => x[0] !== 'E'), 2), lab = pick(r, ['traffic', 'key', 'session']), all = []; for (const one of [true, false]) for (const mark of [true, false]) for (const fresh of [true, false]) { const ok = one && !mark && fresh; all.push(S(`${one ? `One key, from the label “${lab}”` : 'Keys from the labels “c2s” and “s2c”'}; ${mark ? 'the sender’s name is inside the MAC' : 'no sender inside the MAC'}; ${fresh ? `${B} has sent nothing yet` : `${A} has had 3 messages from ${B}`}`, ok, ok ? `Both directions use one key and nothing says who sent it, so ${A} takes it as ${B}’s message 0.` : !one ? 'Each direction has its own key, so the bounced message fails to decrypt.' : mark ? `The MAC names ${A} as sender.` : `${A} now expects message number 3.`, `${one}${mark}${fresh}`)); }
      return tick(r, `${A} and ${B} derive their traffic keys from one shared secret, using HKDF. Eve sends ${A}’s first message, number 0, straight back to ${A}. In which designs does ${A} accept it as a message from ${B}?`, mixed(r, all), { keep: true, head: 'Design', words: ['accepts it', 'rejects it'], lead: ['Both sides derive from the same secret, so only the labels make the directions differ'] });
    }]),
];
export const swap = {
  'forward-secrecy': { 1650: ([rt, s, m]) => [rt, s, (r) => { const q = m(r); if (q) q.ask = q.ask.replace(', or a pair kept in memory across sessions, as listed.', ', or a cached pair kept until replaced, then wiped, as listed.'); return q; }], 1700: ([, s, m]) => [1450, s, (r) => { const q = m(r); return q && q.answer !== 0 ? q : null; }] },
  'key-derivation': { 1500: ([, s, m]) => [1350, s, (r) => { const q = m(r); if (q) q.fields[1].label = 'Starting block'; return q; }] },
};
export const lessons = {};
