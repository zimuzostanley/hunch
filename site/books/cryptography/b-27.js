// Chapter 27: secure messaging. What a stolen X3DH key lets Eve read or fake, which property each part of the Double Ratchet buys,
// walking a linear toy chain backwards, skipped message keys, safety numbers, deniability, and sealed sender against timing.
import { K, NAMES, S, int, inv, listAnd, mixed, nums, pick, pickP, range, sample, shuffle, tick } from './b-lib.js';

// X3DH: DH1 = (ik_A, SPK_B), DH2 = (ek_A, IK_B), DH3 = (ek_A, SPK_B), DH4 = (ek_A, OPK_B). A DH falls with either private half.
const KN = { ika: 'Alice’s identity key', eka: 'Alice’s ephemeral key, kept by a bug', ikb: 'Bob’s identity key', spk: 'Bob’s signed prekey', opk: 'Bob’s one-time prekey' };
const DH = [['ika', 'spk'], ['eka', 'ikb'], ['eka', 'spk'], ['eka', 'opk']];
const SETS = [['ika'], ['ikb'], ['spk'], ['opk'], ['ika', 'ikb'], ['spk', 'opk'], ['ikb', 'spk'], ['ikb', 'spk', 'opk'], ['eka'], ['eka', 'spk'], ['ika', 'opk']];
const ACTS = {
  read: ['read Alice’s recorded first message to Bob, which used a one-time prekey', (h) => DH.every((d) => d.some((k) => h.includes(k))), (h, ok) => (ok ? 'Each of the four DHs has a private half she holds.' : `She cannot compute DH${DH.findIndex((d) => !d.some((k) => h.includes(k))) + 1}.`)],
  alice: ['open a new chat with Bob that he takes to be from Alice', (h) => h.includes('ika') || h.includes('spk'), (h, ok) => (ok ? (h.includes('ika') ? 'She has Alice’s identity key, so DH1 is hers to compute.' : 'With Bob’s signed prekey she computes DH1 from Alice’s public key: stealing his key lets her pose as anyone to him.') : 'DH1 needs Alice’s identity key or Bob’s signed prekey.')],
  bob: ['pose as Bob to someone starting a new chat with him, while she runs the server', (h) => h.includes('ikb'), (h, ok) => (ok ? 'She signs a prekey of her own with his identity key and computes DH2 too.' : 'DH2 needs Bob’s identity key, and so does signing a prekey of her own.')],
};

// What each part of the Double Ratchet buys: [design and event, it happens, why].
const PARTS = [['Chain keys are kept after use; a thief copies the phone. She reads earlier messages', 1, 'Kept chain keys are the past, so forward secrecy is gone.'], ['Only the hash ratchet, no Diffie–Hellman ratchet; a thief copies the phone once. She reads every later message', 1, 'Nothing new ever enters the chain, so it never heals.'],
  ['The full Double Ratchet; a thief copies the phone once, then only listens. She reads every later message', 0, 'The next fresh pair from the copied side shuts her out.'], ['The full Double Ratchet; a thief copies the phone and then sits in the middle, swapping in ratchet keys of her own. She reads later messages', 1, 'Healing needs a fresh secret she cannot see; an active thief with the keys can keep swapping.'],
  ['The full Double Ratchet; a thief copies the phone after message 10. She reads messages 1 to 9', 0, 'Their keys were wiped, and a one-way chain cannot be walked back.'], ['Skipped message keys are kept with no time limit; a thief copies the phone. She reads the late messages that arrive afterwards', 1, 'A stored key opens its message whenever that message comes.'],
  ['The root key is replaced by the fresh DH output, dropping the old root key; one DH output leaks through a weak random number. She reads that chain', 1, 'Nothing else guards the chain that output seeds.'], ['The old root key is mixed with each DH output; one DH output leaks through a weak random number. She reads that chain', 0, 'She would also need the old root key.'],
  ['No limit on skipped keys; a forged header claims to be message 2,000,000,000. Bob’s phone tries to make and store that many keys', 1, 'Without a cap the header alone sets the work.'], ['At most 2,000 skipped keys; a forged header claims to be message 2,000,000,000. Bob’s phone tries to make and store that many keys', 0, 'The cap rejects the header first.'],
  ['The chain step is a linear map mod 97, like the toy; a thief copies one chain key. She walks back to earlier message keys', 1, 'A linear map can be inverted, so the chain runs backwards.'], ['The chain step is HMAC-SHA256; a thief copies one chain key. She walks back to earlier message keys', 0, 'HMAC cannot be run backwards.']];

const SAFE = [S('If the server swapped Bob’s identity key, the safety numbers on the two phones differ', 1, 'Each number is made from the keys that phone is using.', 'swap'), S('The safety number changes with every message', 0, 'It depends only on the two identity keys.', 'msg'),
  S('A new phone, with a new identity key, changes the safety number', 1, 'So a warning after a reinstall looks just like a swap.', 'new'), S('Matching safety numbers show the server keeps no record of who talks to whom', 0, 'They say nothing about metadata.', 'meta'),
  S('Reading the numbers aloud inside the same chat is as good as comparing them face to face', 0, 'Whoever sits in the middle of that chat can change what is read out.', 'inside'), S('The safety number is the same in both directions for a pair of people', 1, 'It is made from both identity keys, in a fixed order.', 'both'),
  S('Until the numbers are compared, a dishonest server could be in the middle', 1, 'Only the comparison checks the keys it handed out.', 'window'), S('Comparing safety numbers once also checks every later new phone', 0, 'A new identity key needs a new comparison.', 'once'),
  S('Scanning each other’s QR code compares the same two keys as reading the digits', 1, 'The code encodes the same fingerprint.', 'qr'), S('A matching number means the messages were also signed', 0, 'Signal messages are authenticated by shared secrets, not signatures.', 'sig')];
// Situations: Eve reads Alice’s messages to Bob with no warning seen.
const SIT = [['The server handed out the real keys, and the numbers were never compared', 0, 'No one is in the middle.'], ['The server swapped both keys, and the numbers were never compared', 1, 'Nothing checks the keys it handed out.'],
  ['The server swapped both keys, and Alice and Bob compared numbers face to face', 0, 'The numbers differ, and they see it.'], ['The server swapped both keys, and Alice and Bob read the numbers to each other in the chat Eve relays', 1, 'Eve rewrites what each one reads.'],
  ['The server swapped both keys after a matching comparison; the phones warn that the number changed, and Alice ignores it as a new phone', 1, 'A swap looks just like a new phone.'], ['The server swapped only the key Alice was given, so Bob gets none of her messages, and he soon asks her in person why she is silent', 0, 'Eve reads for a while, but cannot pass the messages on as Alice, and the talk in person exposes her.'],
  ['The server swapped both keys, and Alice and Bob scanned each other’s QR codes in person', 0, 'The codes differ.'], ['The server swapped both keys, and Alice and Bob compared numbers over a phone call Eve does not control', 0, 'The numbers differ, and Eve cannot change what is said.'],
  ['The server swapped both keys, and only Alice looked at her number, without comparing it with Bob’s', 1, 'A number alone shows nothing; only a comparison does.'], ['The server handed out the real keys, and Alice and Bob compared numbers in person', 0, 'The keys are real, and so is the match.'],
  ['The server swapped both keys, and Alice and Bob compared numbers sent by e-mail through a provider Eve does not control', 0, 'The numbers differ, and Eve cannot alter that channel.'], ['The server swapped both keys, and Bob read his number to Alice in a voice message sent through the chat Eve relays, which Eve replaced with a recording', 1, 'Anything carried by the channel Eve controls can be changed.'],
  ['The server handed out the real keys, but the numbers were compared only inside the chat', 0, 'With no one in the middle, there is nothing to hide.'], ['The server handed out the real keys, but Eve has copied the chat’s current keys from Bob’s phone and only listens', 1, 'Until the copied side sends with a fresh pair, she reads; no number changes.']];

// Who is convinced Alice wrote a message: tag mechanism x viewer.
const MECH = { mac: 'a MAC under a key Alice and Bob share', sig: 'Alice’s signature on each message', pub: 'a MAC under a shared key that is published once Bob has read the message', pre: 'a MAC under a shared key, where Alice’s only signature is on her prekey' };
const VIEW = { bob: ['Bob, when the message arrives, is sure Alice wrote it', (m) => true, (m) => (m === 'sig' ? 'Only Alice could sign it.' : 'Only Alice and Bob hold the key, and Bob did not make it.')],
  judge: ['a judge, shown the message and Bob’s phone, is sure Alice wrote it', (m) => m === 'sig', (m) => (m === 'sig' ? 'Only Alice’s private key makes that signature.' : m === 'pub' ? 'Once the key is public anyone could have made the tag.' : m === 'pre' ? 'A signed prekey says nothing about any message.' : 'Bob holds the same key: he could have made it.')],
  server: ['the server, which saw the message pass, can prove to others that Alice sent it', () => false, (m) => (m === 'sig' ? 'With sealed sender it does not know who sent it, and the signature is inside the encryption.' : 'It never holds the key, and the tag is inside the encryption.')] };

const SEEN = [S('With sealed sender, the server learns who the message is for', 1, 'It has to deliver it.', 'to'), S('With sealed sender, the server reads the sender’s account from the envelope', 0, 'The sender’s identity is inside, encrypted to the recipient.', 'from'),
  S('With sealed sender, the server still sees the IP address the message came from', 1, 'Unless the sender uses a proxy or Tor.', 'ip'), S('With sealed sender, the server sees when the message was sent and how big it is', 1, 'Timing and size are outside the encryption.', 'time'),
  S('With sealed sender, the server can read the message', 0, 'It is end-to-end encrypted as always.', 'body'), S('Without sealed sender, the server sees who sent each message to whom', 1, 'The sender authenticates to the server to send.', 'old'),
  S('Delivery tokens let the server check a sender may write to Bob without learning who the sender is', 1, 'Every one of Bob’s contacts holds the same kind of token.', 'tok'), S('Sealed sender stops a watcher of the whole network from linking sender and recipient', 0, 'Matching upload and download times can still link them.', 'global'),
  S('Sealed sender hides from the server that Bob is receiving messages', 0, 'The server delivers each one to his account; only the senders are hidden.', 'bob'), S('The recipient learns who the sender is', 1, 'The sender’s certificate is inside, for the recipient.', 'rec'),
  S('Sending through Tor would hide the sender’s IP address from the server as well', 1, 'Tor hides where the upload comes from.', 'tor'), S('If only one of Bob’s contacts is ever online, sealed sender still hides who wrote to him', 0, 'An anonymity set of one hides nothing.', 'one'),
  S('Many messages from one contact let a watcher intersect who was online each time', 1, 'The sender is in every set; others drop out.', 'inter'), S('Sealed sender changes how the message itself is encrypted end to end', 0, 'It adds an outer layer for the envelope; the message keys are as before.', 'enc'),
  S('The server can still refuse a sealed message whose delivery token is wrong', 1, 'That is how it limits spam without learning the sender.', 'spam')];

export const skills = [
  K('x3dh', 'The X3DH handshake', '27.1',
    [1950, 150, (r) => {
      const all = []; for (const h of SETS) for (const [k, [what, ok, why]] of Object.entries(ACTS)) { const y = ok(h); all.push(S(`Eve has ${listAnd(h.map((x) => KN[x]))}: she can ${what}`, y, why(h, y), h.join('') + k)); }
      return tick(r, 'X3DH mixes DH1 = (Alice identity, Bob signed prekey), DH2 = (Alice ephemeral, Bob identity), DH3 = (Alice ephemeral, Bob signed prekey) and DH4 = (Alice ephemeral, Bob one-time prekey). Bob signs his prekey with his identity key. Which rows hold?', mixed(r, all), { keep: true, head: 'What Eve has stolen, and what she tries', words: ['she can', 'she cannot'], lead: ['A DH needs one private half. Posing as someone, Eve brings her own ephemeral and prekeys, and must still compute every DH'] });
    }]),

  K('ratchets', 'Symmetric and Diffie–Hellman ratchets', '27',
    [1900, 150, (r) => tick(r, 'Each row changes or keeps a part of the Double Ratchet, then says what happens. Which rows are right?', mixed(r, PARTS.map(([s, ok, why], i) => S(s, ok, why, String(i)))), { keep: true, head: 'Design, event and result', words: ['it happens', 'it does not'], lead: ['Deleting keys gives forward secrecy; the DH ratchet gives healing; mixing the old root key guards each chain; a cap guards memory'] })]),

  K('skipped-keys', 'Chains run one way, keys for late messages', '27.2',
    [1350, 90, (r) => {
      const a = pick(r, [3, 5, 7, 9]), p = pick(r, [97, 101, 103]), n = int(r, 3, 9), c1 = int(r, 2, p - 1), c0 = ((c1 - 2) * inv(a, p) % p + p) % p, m0 = (a * c0 + 1) % p, ai = inv(a, p);
      return nums(`A badly built chain uses $f(k, c) = (${a}k + c) \\bmod ${p}$: message key $MK_i = f(CK_i, 1)$ and next chain key $CK_{i+1} = f(CK_i, 2)$. A thief copies Bob’s phone and finds $CK_{${n}} = ${c1}$. Walk the chain back one step: find $CK_{${n - 1}}$ and $MK_{${n - 1}}$.`, [[`CK_${n - 1}`, c0], [`MK_${n - 1}`, m0]],
        [`$CK_{${n}} = ${a}CK_{${n - 1}} + 2$, so $CK_{${n - 1}} = (CK_{${n}} - 2) \\times ${a}^{-1}$`, `$${a}^{-1} \\equiv ${ai} \\pmod{${p}}$, since $${a} \\times ${ai} = ${a * ai} = ${Math.floor((a * ai) / p)} \\times ${p} + 1$`, `$(${c1} - 2) \\times ${ai} = ${(c1 - 2) * ai} \\equiv ${c0}$`, `$MK_{${n - 1}} = ${a} \\times ${c0} + 1 = ${a * c0 + 1} \\equiv ${m0}$`, 'The deleted key came back: a real chain uses HMAC, which no one can run backwards']);
    }],
    [1450, 100, (r) => {
      const cap = int(r, 2, 4), seq = []; let hi = 0; const len = int(r, 5, 7); for (let i = 0; i < len; i++) { const t = r() < 0.3 && seq.length ? pick(r, seq) : r() < 0.45 ? int(r, 0, Math.max(1, hi)) : hi + int(r, 1, cap + 2); seq.push(t); hi = Math.max(hi, t); }
      let next = 0, dropped = 0; const kept = new Set(), log = [];
      for (const j of seq) { if (j >= next) { if (j - next > cap) { dropped++; log.push(`${j}: would skip ${j - next}, more than ${cap}: dropped`); continue; } for (let i = next; i < j; i++) kept.add(i); log.push(`${j}: ${j > next ? `stores ${range(j - next, (i) => next + i).join(', ')}` : 'next in line'}`); next = j + 1; } else if (kept.has(j)) { kept.delete(j); log.push(`${j}: uses its stored key and deletes it`); } else { dropped++; log.push(`${j}: no key for it, so dropped`); } }
      if (dropped === 0 && kept.size === 0) return null;
      return nums(`Bob’s phone stores the key of each skipped message, drops a message that would skip more than ${cap} keys at once, and drops one it holds no key for. Expecting message 0, it receives, in this order, messages ${seq.join(', ')}. How many message keys does it hold at the end, and how many messages did it drop?`, [['Keys held', kept.size], ['Messages dropped', dropped]],
        ['A message ahead stores the keys it skips; a stored one uses and deletes its key; anything else is dropped', ...(log.length > 4 ? [log.slice(0, Math.ceil(log.length / 2)).join('; '), log.slice(Math.ceil(log.length / 2)).join('; ')] : log), `Held at the end: ${kept.size ? `the keys of message${kept.size > 1 ? 's' : ''} ${[...kept].sort((x, y) => x - y).join(', ')}` : 'none'}; dropped: ${dropped}`]);
    }]),

  K('safety-numbers', 'Safety numbers', '27.3',
    [1300, 60, (r) => tick(r, 'About Signal’s safety numbers, which of these are true?', mixed(r, SAFE), { keep: true, words: ['true', 'false'], lead: ['A safety number is a fingerprint of the two identity keys a phone is using'] })],
    [1750, 110, (r) => tick(r, 'Eve controls the server Alice and Bob use. In which rows can she read Alice’s messages to Bob without being found out?', mixed(r, SIT.map(([s, ok, why], i) => S(s, ok, why, String(i)))), { keep: true, head: 'Situation', words: ['she can', 'she cannot'], lead: ['Ask whether Eve holds keys to both sides, and whether any honest comparison would show it'] })]),

  K('deniability', 'Authentic now, deniable later', '27.4',
    [1500, 70, (r) => {
      const all = []; for (const [m, md] of Object.entries(MECH)) for (const [v, [what, ok, why]] of Object.entries(VIEW)) { if (v === 'server' && m !== 'mac' && m !== 'sig') continue; all.push(S(`With ${md}, ${what}`, ok(m), why(m), m + v)); }
      return tick(r, 'Alice sends Bob a message with sealed sender. Its tag or signature travels inside the end-to-end encryption. No private key has leaked. Which of these hold?', mixed(r, all), { keep: true, head: 'How the message is authenticated, and the claim', words: ['true', 'false'], lead: ['A tag convinces only those who could not have made it themselves'] });
    }],
    [1850, 130, (r) => {
      const all = [S('Bob shows a judge a message whose MAC checks under their shared key: the judge learns Alice wrote it', 0, 'Bob could have made that MAC himself.', 'j1'), S('Signal replaces the MAC with a signature by Alice’s identity key: Bob can now prove to anyone what she wrote', 1, 'Only her private key makes the signature: deniability is lost.', 'j2'),
        S('Bob’s signature on his prekey shows a judge that Bob agreed to talk to Alice', 0, 'It was made before Alice ever appeared, for anyone.', 'j3'), S('A forger who knows only public keys can make a message that Bob accepts as from Alice', 0, 'The MAC key comes from DH1 to DH4, which need private keys.', 'j4'),
        S('Anyone who later learns the shared key could have made any of the old tags', 1, 'So the old tags prove nothing to anyone.', 'j5'), S('Because the tags are deniable, Bob cannot be sure who wrote a message', 0, 'Bob knows he did not make it, and only Alice also holds the key.', 'j6'),
        S('Alice’s phone, seized with the chat on it, proves nothing about what she wrote', 0, 'Deniability is about the cryptography; what is on her phone is other evidence.', 'j7'), S('If X3DH signed the whole session with both identity keys, the start of a chat would no longer be deniable', 1, 'Signatures name their signers to everyone.', 'j8'),
        S('A MAC under a shared key and a signature both stop a stranger from forging Alice’s messages', 1, 'Both need a secret the stranger lacks.', 'j9'), S('Deniability means the server cannot tell Alice and Bob are talking', 0, 'That is a metadata question; sealed sender deals with part of it.', 'j10'),
        S('Bob can make a message with a valid MAC that reads as if Alice wrote it', 1, 'He holds the same key; that is why a judge cannot tell.', 'j11'), S('A judge given Bob’s phone and Alice’s phone, with matching chats, still learns nothing from the MACs alone', 1, 'Either phone holds the key that makes every tag.', 'j12'),
        S('With no key stolen, X3DH authenticates Alice to Bob through DH1, which only the two of them can compute', 1, 'DH1 needs Alice’s identity key or Bob’s signed prekey. Anyone can make DH2 with an ephemeral key of her own.', 'j13'), S('Deniability would survive if each message also carried Alice’s signature on its hash', 0, 'The signature alone names her to anyone.', 'j14'),
        S('A transcript Bob writes out by hand convinces a judge as much as one with valid MACs', 1, 'Since Bob could have made the MACs, they add nothing beyond his word.', 'j15')];
      return tick(r, 'Signal authenticates messages with keys shared by Diffie–Hellman. Which of these hold?', mixed(r, all), { keep: true, words: ['true', 'false'], lead: ['Shared-key tags convince the other holder only; a signature convinces everyone'] });
    }]),

  K('sealed-sender', 'Sealed sender and its limits', '27.5',
    [1400, 60, (r) => tick(r, 'About Signal’s sealed sender, which of these are true?', mixed(r, SEEN), { keep: true, words: ['true', 'false'], lead: ['The envelope names the recipient; the sender is inside. Times, sizes and addresses stay visible'] })],
    [1700, 110, (r) => {
      const users = sample(r, NAMES, int(r, 6, 8)), w = int(r, 4, 5), hr = int(r, 1, 9), mins = sample(r, range(56, (i) => i + 2), w).sort((a, b) => a - b), who = 0;
      const on = range(w, () => users.map((_, i) => (i === who ? 1 : r() < 0.5 ? 1 : 0))); if (on.some((row) => row.filter(Boolean).length < 3)) return null;
      const cand = users.map((_, i) => on.every((row) => row[i])); if (cand.filter(Boolean).length !== 1) return null; const lastStep = range(w, (k) => users.filter((_, i) => on.slice(0, k + 1).every((row) => row[i])).length);
      if (lastStep[w - 2] === 1) return null; const others = users.map((u, i) => [u, on.filter((row) => row[i]).length]).filter((_, i) => i !== who).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u]) => u);
      const order = shuffle(r, users.map((_, i) => i)), times = mins.map((m) => `${hr}:${String(m).padStart(2, '0')}`);
      return pickP(r, `Bob received ${w} sealed-sender messages from one contact. A watcher of the network saw which of Bob’s contacts were uploading at each moment Bob received one; a dot marks each. Who sent them?`, users[who], others,
        ['The sender was uploading every time Bob received one', ...range(Math.min(w, 4), (k) => `By ${times[k]}: ${lastStep[k]} name${lastStep[k] === 1 ? '' : 's'} fit every message so far`), `Only ${users[who]} is marked in every column. Sealed sender hid the name, not the timing`],
        { show: { table: { head: ['', ...times], rows: order.map((i) => [users[i], ...on.map((row) => (row[i] ? '●' : ''))]) } } });
    }]),
];

// Replaces the older 1850 level, which could steal a one-time prekey that had run out and drew a legend too wide.
const SH = { ika: 'Alice’s identity key', ikb: 'Bob’s identity key', spk: 'Bob’s signed prekey', opk: 'Bob’s one-time prekey' };
const x3dhRead = (r) => {
  const out = r() < 0.35, h = sample(r, out ? ['ika', 'ikb', 'spk'] : ['ika', 'ikb', 'spk', 'opk'], int(r, 1, 3)), use = out ? DH.slice(0, 3) : DH, has = (d) => d.find((k) => h.includes(k));
  const pair = ['Alice identity, Bob signed prekey', 'Alice ephemeral, Bob identity', 'Alice ephemeral, Bob signed prekey', 'Alice ephemeral, Bob one-time prekey'];
  const rows = use.map((d, i) => S(`DH${i + 1} = (${pair[i]})`, !!has(d), has(d) ? `She has ${SH[has(d)] ?? KN[has(d)]}.` : 'She has neither private half of it.', `d${i}`)), all = use.every(has);
  rows.push(S(`The session key, made from ${out ? 'DH1 to DH3' : 'DH1 to DH4'}`, all, all ? 'Every DH it mixes falls.' : 'One missing DH keeps it secret.', 'sk'));
  return tick(r, `Alice opened an X3DH session with Bob${out ? ' after his one-time prekeys had run out, so DH4 was left out' : ''}. Every public key is on the wire. Later a thief steals ${listAnd(h.map((k) => SH[k]))}, but no key Alice deleted. Which can she compute?`, mixed(r, rows), { keep: true, head: 'Value', words: ['she can', 'she cannot'], lead: ['A DH falls when either private half is known; Alice’s ephemeral key was wiped at once'] });
};
export const swap = { x3dh: { 1750: ([, s, m]) => [1350, s, m], 1850: ([, s]) => [1450, s, x3dhRead] } };
