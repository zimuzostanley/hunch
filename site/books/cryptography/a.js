// Cryptography, the deeper pass: chapters 1 to 8 (the setting, classical ciphers, and the mathematics).
import { Fl, LET, Or, S, at, choices, choose, cong, factor, fmt, gcd, gmul, ginv, int, inv, isPrime, lcm, listAnd, mod, num, nums, ord, phi, pick, pickP, pol, primes, pw, range, round, sample, shuffle, skill, text, tick, which } from './lib.js';

const sh = (w, k) => [...w].map((c) => LET[mod(at(c) + k, 26)]).join('');
const COMMON = 'ETAOINSHR';
const lg2 = (x) => Math.log2(x);

// ==================== 1: what cryptography is
const MODELS = ['ciphertext-only', 'known-plaintext', 'chosen-plaintext', 'chosen-ciphertext'];
const ACCESS = [ // what a deployment hands the attacker: [description, index of the strongest model it gives]
  ['records encrypted radio traffic and nothing else', 0], ['copies sealed backups from a stolen disk', 0],
  ['knows that every message opens with the same standard header', 1], ['later reads a press release that was sent encrypted the day before', 1],
  ['can post comments that the server stores encrypted beside the secret', 2], ['feeds a smart card any message and reads the result it encrypts', 2],
  ['can post comments that are stored encrypted, and sends altered ciphertexts to a server that shows what each decrypts to', 3], ['borrows a box that both encrypts and decrypts, for an hour before the target message is sent', 3],
];
const ch1 = [
  skill('shift-cipher', 'Shift and substitution ciphers', 2, [
    [1050, 40, (r) => {
      const n = int(r, 5, 6), w = range(n, () => pick(r, [...'ETAOINSHRDLUCMWFGYPBVK'])).join(''), k = int(r, 2, 24), c = sh(w, k);
      return text(`A shift cipher $c = (m + k) \\bmod 26$, with A = 0, turned a ${n}-letter call sign into ${c}. You know the call sign starts with ${w[0]}. What is the call sign?`, w, 'letters, like RADIO', [`${c[0]} is ${at(c[0])} and ${w[0]} is ${at(w[0])}, so $k = ${at(c[0])} - ${at(w[0])} \\equiv ${k} \\pmod{26}$`, `Shift every letter back by ${k}: ${[...c].map((x) => `${x}→${LET[mod(at(x) - k, 26)]}`).join(', ')}`, `One known letter gives the whole key: the cipher has only 26 keys and each letter pins it down`], { data: { k } });
    }],
    [1350, 80, (r) => {
      const top = sample(r, [...COMMON], 5), k = int(r, 1, 25), counts = range(5, () => int(r, 9, 30)).sort((a, b) => b - a); if (new Set(counts).size < 5) return null;
      const fits = range(26).filter((s) => top.every((c) => COMMON.includes(LET[mod(at(c) + k - s, 26)]))); if (fits.length !== 1) return null;
      const cs = top.map((c) => sh(c, k)), naive = mod(at(cs[0]) - 4, 26); if (naive === k && r() < 0.7) return null;
      return num(`A long English text was encrypted with a shift cipher $c = (m + k) \\bmod 26$, A = 0. Its five commonest ciphertext letters are shown. Exactly one shift turns all five back into letters from ${COMMON}, the nine commonest in English. Find $k$.`, k, [`Guessing that the top letter ${cs[0]} is E gives $k = ${naive}$${naive === k ? ', and here that is right' : `, but then ${cs.find((c) => !COMMON.includes(LET[mod(at(c) - naive, 26)]))} would decrypt to ${LET[mod(at(cs.find((c) => !COMMON.includes(LET[mod(at(c) - naive, 26)]))) - naive, 26)]}, which is rare`}`, `With $k = ${k}$ the five decrypt to ${top.join(', ')}, all common`, `A shift slides the whole frequency chart sideways without changing its shape, so the full profile fixes the key, not just the tallest bar`], { show: { table: { head: ['Letter', 'Count'], rows: cs.map((c, i) => [c, counts[i]]) } } });
    }],
    [1600, 80, (r) => {
      const n = int(r, 26, 60), bits = Math.floor(range(n, (i) => lg2(i + 1)).reduce((a, b) => a + b)), bad = pick(r, [0, 1, 2, 3, -1]), e = int(r, 12, 30);
      const count = bad === 0 ? `$${n}^{${n}}$` : `$${n}!$`, B = bad === 0 ? Math.floor(n * lg2(n)) : bits, T = bad === 1 ? B - 1 + e : B - 1 - e;
      const lines = [
        `A key is a one-to-one rearrangement of the ${n} letters, so there are ${count} keys.`,
        `${count} is about $2^{${B}}$. At $2^{${e}}$ trials a second, trying half the keys takes about $2^{${T}}$ seconds.`,
        bad === 2 ? `Since trying keys one by one is out of reach, no attack on the cipher is feasible.` : `So trying keys one by one is out of reach. That rules out exhaustive search and nothing else.`,
        bad === 2 ? `So the cipher is secure for long English messages.` : bad === 3 ? `Each plaintext letter always maps to the same ciphertext letter, but over a long message the counts even out, so frequency analysis fails.` : `Each plaintext letter always maps to the same ciphertext letter, so letter counts survive, and a long English message falls to frequency analysis.`,
      ];
      const why = [['a rearrangement uses each letter once, so the count is a factorial, not a power', 'the keys of a modern cipher are strings of bits, so the count must be a power of two', 'a key also needs a starting position, which multiplies the count by the alphabet size'], ['time is trials divided by rate, so the exponents subtract', 'half the keys means the square root of the key count, so the exponent halves', 'the machines search in parallel, so the rate should be squared'], ['a large key space is necessary, not sufficient: the cipher keeps letter frequencies', 'exhaustive search is feasible here once the attacker buys enough machines', 'the attacker does not know which cipher was used, so no attack can even begin'], ['the counts are only renamed, never evened out: the longer the message, the clearer they show', 'trying half the keys is within reach after all', 'a rearrangement of letters has only as many keys as letters']][Math.max(bad, 0)];
      return Fl(r, `A substitution cipher over a ${n}-symbol alphabet, used on long English messages: is it secure?`, lines, bad, bad < 0 ? ['the key count is wrong', 'the time estimate is wrong', 'frequency analysis needs the key'] : why, [bad < 0 ? 'Every line holds. The argument stops where it should: exhaustive search is out, and the cipher is still broken' : `Line ${bad + 1} fails: ${why[0]}`, `$${n}! \\approx 2^{${bits}}$ keys, and half of them at $2^{${e}}$ a second is $2^{${bits - 1 - e}}$ seconds, yet the cipher is solved by counting letters`, `A large key space is necessary for security, never sufficient`], { data: { n, bits, bad, e } });
    }],
  ]),
  skill('ind-game', 'The indistinguishability game', 8, [
    [1300, 50, (r) => {
      const q = int(r, 5, 95) / 100, b = int(r, 1, 16), z = pick(r, [0, 1]), adv = round(2 * Math.abs(q - 0.5), 3); if (q === 0.5) return null;
      return num(`A scheme leaks: bit ${b} of the ciphertext equals bit ${b} of the message with probability ${q}, for every message. In the indistinguishability game the adversary picks $m_0$ with bit ${b} equal to ${z} and $m_1$ with bit ${b} equal to ${1 - z}, and uses that ciphertext bit ${q < 0.5 ? 'in the best way' : 'as its guess'}. What is its advantage $2\\,|\\Pr[b' = b] - \\tfrac12|$?`, adv, [q < 0.5 ? `The bit is wrong more often than right, so the adversary guesses the opposite and wins with probability $${round(1 - q, 2)}$` : `It wins exactly when the leaked bit is right: probability $${q}$`, `Advantage $= 2 \\times |${q} - 0.5| = ${adv}$`, `The absolute value is there because a guess that is reliably wrong is as useful as one that is reliably right`], { data: { q } });
    }],
    [1550, 80, (r) => {
      const R = int(r, 3, 999), who = pick(r, [0, 1]);
      return num(`Encryption picks one of ${R} nonces uniformly at random and is deterministic once the nonce is fixed. The adversary asks the oracle for one encryption $c$ of $m_${who}$, submits $(m_0, m_1)$, and on the challenge $c^*$ outputs ${who} if $c^* = c$ and ${1 - who} otherwise. Its advantage $2\\,|\\Pr[\\text{win}] - \\tfrac12|$ is $1/x$. Find $x$.`, R, [`If $b = ${who}$: $c^*$ and $c$ encrypt the same message, and match when the nonces agree, probability $1/${R}$. Otherwise it outputs ${1 - who} and loses`, `If $b = ${1 - who}$: different messages never share a ciphertext, so it outputs ${1 - who} and always wins`, `$\\Pr[\\text{win}] = \\tfrac12 \\cdot \\tfrac{1}{${R}} + \\tfrac12 \\cdot 1$, so the advantage is $2 \\cdot \\tfrac{1}{2 \\cdot ${R}} = \\tfrac{1}{${R}}$`, `Randomness helps only as far as nonces do not repeat`], { data: { R, who } });
    }],
    [1650, 90, (r) => {
      const R = pick(r, [10, 20, 25, 50, 100, 125, 250, 500]), q = int(r, 3, 6), seen = range(q, () => int(r, 0, R - 1)), d = new Set(seen).size, who = pick(r, [0, 1]); if (d === q && r() < 0.6) return null;
      return nums(`Encryption picks a nonce uniformly from 0 to ${R - 1}, sends it in the clear, and is deterministic once the nonce is fixed. The adversary already holds encryptions of $m_${who}$ under the nonces ${seen.join(', ')}. It outputs ${who} exactly when the challenge matches one of them. Find $\\Pr[\\text{win}]$ and the advantage.`, [['Pr[win]', 0.5 + d / (2 * R)], ['Advantage', d / R]], [`Only different nonces count: there are ${d} of them`, `If $b = ${who}$ the challenge nonce is one of those with probability $${d}/${R}$, and then the ciphertexts match`, `If $b = ${1 - who}$ nothing can match, and it always wins`, `$\\Pr[\\text{win}] = \\tfrac12 \\cdot \\tfrac{${d}}{${R}} + \\tfrac12 = ${0.5 + d / (2 * R)}$, advantage $${d}/${R} = ${d / R}$`], { data: { R, seen, who } });
    }],
    [1800, 110, (r) => {
      const R = int(r, 3, 999), who = pick(r, [0, 1]);
      return num(`Encryption picks one of ${R} nonces uniformly at random, independently each time, and is deterministic once the nonce is fixed. The adversary gets 2 encryptions of $m_${who}$ from the oracle, then outputs ${who} exactly when the challenge $c^*$ equals one of them. Its advantage is $a / ${R}^2$. Find $a$.`, 2 * R - 1, [`If $b = ${who}$ it wins when the challenge nonce equals either oracle nonce. Both miss with probability $(1 - \\tfrac{1}{${R}})^2$`, `A hit has probability $1 - \\tfrac{(${R} - 1)^2}{${R}^2} = \\tfrac{2 \\cdot ${R} - 1}{${R}^2}$. The two oracle nonces may coincide, which is why it is not $2/${R}$`, `If $b = ${1 - who}$ no match is possible and it always wins`, `Advantage $= 2(\\tfrac12 \\cdot \\text{hit} + \\tfrac12 - \\tfrac12) = \\text{hit}$, so $a = ${2 * R - 1}$`], { data: { R, who } });
    }],
    [1900, 120, (r) => {
      const [x, y] = sample(r, pick(r, [['SELL', 'HOLD', 'BUYS', 'WAIT', 'MOVE', 'STAY', 'OPEN', 'SHUT', 'FIRE', 'CALM', 'EAST', 'WEST', 'TRUE', 'VOID'], ['NORTH', 'SOUTH', 'ABORT', 'START', 'ALPHA', 'OMEGA', 'AGREE', 'CLOSE', 'ENTER', 'LEAVE', 'RAISE', 'LOWER', 'DELAY']]), 2), who = pick(r, [0, 1]);
      const scheme = pick(r, ['the shift cipher', 'a block cipher applied to each block separately', 'a stream cipher whose keystream restarts for every message', 'raw RSA with no padding']), m = [x, y];
      return Or(`With one chosen-plaintext query, an adversary wins the indistinguishability game against ${scheme} with probability 1.`, [
        `Fix $m_0$ = ${x} and $m_1$ = ${y}: different, and of equal length, as the game requires.`,
        `Before the challenge, ask the encryption oracle for $c = \\mathrm{Enc}_k(m_${who})$, the ciphertext of ${m[who]}.`,
        `Then submit $(m_0, m_1)$ and receive the challenge $c^* = \\mathrm{Enc}_k(m_b)$.`,
        `Output ${who} if $c^* = c$, and ${1 - who} otherwise.`,
        `If $b = ${who}$ then $c^* = c$, because encryption under one key is deterministic. If $b = ${1 - who}$ then $c^* \\ne c$, because decryption must tell ${x} from ${y}.`,
        `So the guess is right in both cases: $\\Pr[b' = b] = 1$ and the advantage is $2\\,|1 - \\tfrac12| = 1$.`,
      ], [`The messages are fixed first, since the query is about one of them`, `The oracle answer is what lets the adversary recognise the challenge, so the comparison comes after both`, `Determinism gives equality when $b = ${who}$; correctness gives inequality when $b = ${1 - who}$`, `Any deterministic scheme loses this game: chosen-plaintext security needs fresh randomness in every encryption`], { needs: [[], [0], [1], [2], [2], [3, 4]] });
    }],
  ]),
  skill('attack-models', 'What the attacker is given', 8, [
    [1350, 70, (r) => {
      const st = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) st.push(S(`A scheme proved secure against ${MODELS[i]} attacks is thereby secure against ${MODELS[j]} attacks.`, i > j, i > j ? `Each rung of the ladder includes all the powers below it, and ${MODELS[i]} is above ${MODELS[j]}.` : `${MODELS[j]} gives the attacker more than ${MODELS[i]} does, so the proof says nothing about it.`, ['implies', i, j]));
      for (const [d, lv] of ACCESS) for (let j = 0; j < 4; j++) if (j !== lv && Math.abs(j - lv) < 3) st.push(S(`An attacker who ${d} can mount a ${MODELS[j]} attack.`, lv >= j, lv >= j ? `That access is ${MODELS[lv]}, which includes ${MODELS[j]}.` : `That access is only ${MODELS[lv]}: ${j === 3 ? 'nothing is decrypted for the attacker' : j === 2 ? 'the attacker does not choose what is encrypted' : 'no plaintext is known'}.`, ['access', lv, j]));
      return tick(r, 'The four attack models, weakest first, are ciphertext-only, known-plaintext, chosen-plaintext and chosen-ciphertext. Which claims hold?', shuffle(r, st), { lead: [] });
    }],
  ]),
  skill('ground-rules', 'What counts as cryptography', 1, [
    [1150, 60, (r) => {
      const s = int(r, 15, 40), L = pick(r, [128, 256, 2048]), b = int(r, 60, 90), n = int(r, 3, 6);
      const st = [
        S(`A ${L}-bit key made by a generator that has only $2^{${s}}$ possible seeds gives about ${s} bits of security.`, 1, `The attacker tries seeds, not keys: a deterministic generator cannot add unpredictability.`, ['seed', s, s]),
        S(`A ${L}-bit key made by a generator that has only $2^{${s}}$ possible seeds still gives ${L} bits of security, because the key is ${L} bits long.`, 0, `Length is not entropy. Only $2^{${s}}$ keys can ever come out.`, ['seed', s, L]),
        S(`Kerckhoffs's principle: the system must stay secure when everything except the key is public.`, 1, `Keys can be replaced in milliseconds; a leaked algorithm cannot.`, ['fact', 'kerckhoffs']),
        S(`Kerckhoffs's principle says a design is insecure unless its source code has been published.`, 0, `It forbids relying on the design's secrecy. It does not order anyone to publish.`, ['fact', 'publish']),
        S(`A cipher with $2^{${b}}$ keys cannot be broken in fewer than about $2^{${b - 1}}$ trials.`, 0, `Key count bounds exhaustive search only. The substitution cipher has $2^{88}$ keys and falls to letter counts.`, ['fact', 'keyspace']),
        S(`Base64 with a private alphabet order and no key is encryption in the modern sense.`, 0, `With no key there is nothing to keep secret but the method, and the method is assumed known.`, ['fact', 'encoding']),
        S(`Eve, the passive attacker, can replay a packet she recorded.`, 0, `Eve only listens. Replaying is injecting, which is what the active attacker Mallory does.`, ['fact', 'eve']),
        S(`A scheme can hide every message from a listener and still let an active attacker change what is received.`, 1, `Confidentiality and integrity are separate goals: a one-time pad lets anyone flip chosen plaintext bits.`, ['fact', 'malleable']),
        S(`A tag made with a key shared by two people lets one of them prove to a judge that the other wrote the message.`, 0, `Either holder could have made the tag, so it proves nothing to a third party. That needs a signature.`, ['fact', 'repudiate']),
        S(`Steganography hides that a message exists; cryptography hides what it says.`, 1, `And steganography fails once the hiding method is known.`, ['fact', 'stego']),
        S(`In a hybrid scheme the public-key step runs once to agree a key, and a symmetric cipher carries the data.`, 1, `Public-key operations are hundreds of times slower, so they are used only to solve key distribution.`, ['fact', 'hybrid']),
        S(`$1/n^{${n}}$ is a negligible function of $n$.`, 0, `It is one over a polynomial. Repeating an attack $n^{${n}}$ times would make it succeed.`, ['negl', 'poly', n]),
        S(`$2^{-n/${n}}$ is a negligible function of $n$.`, 1, `It shrinks faster than one over any polynomial.`, ['negl', 'exp', n]),
        S(`Winning the indistinguishability game with probability ${pick(r, [0.01, 0.02, 0.05])} is a break.`, 1, `Flip the guess and it wins almost always: advantage is $2\\,|p - \\tfrac12|$.`, ['fact', 'flip']),
      ];
      return tick(r, 'Which of these statements are true?', st, { words: ['is true', 'is false'], head: 'Statement' });
    }],
  ]),
  skill('which-goals', 'Which goals a design meets', null, [
    [1500, 75, (r) => {
      const body = pick(r, ['Base64, no key', 'AES-ECB', 'AES-CTR, fresh nonce', 'ChaCha20, fresh nonce']), check = pick(r, ['none', 'CRC-32 of the ciphertext', 'SHA-256 of the ciphertext', 'HMAC of the ciphertext', 'signature on the ciphertext']), keyed = /HMAC|signature/.test(check), counter = pick(r, check === 'none' ? ['none', 'sent, nothing covers it'] : ['none', 'sent, outside the check', 'sent, inside the check']), inside = /inside/.test(counter);
      const good = { secret: /fresh/.test(body), change: keyed, fresh: keyed && inside, judge: /signature/.test(check), noise: check !== 'none', forge: keyed };
      const say = { secret: 'a listener learns nothing about a body but its length', change: 'a body altered in transit is always rejected', fresh: 'a recorded packet sent again unchanged or with a new counter is rejected', judge: 'the receiver can prove to a judge who sent a body', noise: 'random line noise in a body is noticed', forge: 'no body is accepted that the sender never sent' };
      const why = { secret: good.secret ? 'a fresh nonce hides everything but length' : body === 'AES-ECB' ? 'ECB shows which blocks repeat' : 'Base64 has no key, so anyone reads it', change: keyed ? 'the check needs a key the attacker lacks' : check === 'none' ? 'nothing would notice the change' : 'the attacker recomputes the unkeyed check', fresh: good.fresh ? 'the counter is under a keyed check, so it cannot be renumbered' : !keyed ? 'no key protects anything, so the attacker renumbers freely' : counter === 'none' ? 'there is no counter, so the same packet passes again' : 'the counter is outside the check, so the attacker sets a new one', judge: good.judge ? 'only the signer could have made the signature' : keyed ? 'the receiver holds the HMAC key and could have made the tag' : 'nothing here points to one person', noise: good.noise ? 'any checksum notices random errors' : 'there is no check at all', forge: keyed ? 'a new body needs a valid keyed check. A replay is a body the sender did send' : check === 'none' ? 'with no check anything is accepted' : 'anyone can compute the check for a new body' };
      const four = sample(r, Object.keys(good), 4), ans = four.map((k, i) => (good[k] ? 'ABCD'[i] : '')).join('') || 'NONE';
      return text('Every packet is body, check and counter as shown. The receiver rejects a wrong check and any counter it has seen before. Keys stay secret. The attacker reads, changes and injects packets. Which claims hold?', ans, 'letters in order, like ACD, or NONE', four.map((k, i) => `${'ABCD'[i]} ${good[k] ? 'holds' : 'fails'}: ${why[k]}`), { show: { code: [`body:    ${body}`, `check:   ${check}`, `counter: ${counter}`, '', ...four.map((k, i) => `${'ABCD'[i]}  ${say[k].length > 40 ? say[k].replace(/^(.{20,40}) /, '$1\n   ') : say[k]}`)].join('\n') }, data: { body, check, counter, four } });
    }],
    [1700, 90, (r) => {
      const order = pick(r, ['EaM', 'MtE', 'EtM']), cipher = pick(r, ['CTR with a random nonce', 'CBC with a random IV and padding', 'a stream cipher with a fresh nonce']), keys = pick(r, ['independent', 'one key used for both']), pad = /CBC/.test(cipher);
      const send = { EaM: '$\\mathrm{Enc}(m) \\,\\|\\, \\mathrm{MAC}(m)$', MtE: '$\\mathrm{Enc}(m \\,\\|\\, \\mathrm{MAC}(m))$', EtM: '$c \\,\\|\\, \\mathrm{MAC}(c)$ with $c = \\mathrm{Enc}(m)$' }[order];
      const st = [
        S('A listener can tell when the same message is sent twice.', order === 'EaM', order === 'EaM' ? 'The tag is a fixed function of the plaintext and travels in the clear.' : 'Everything sent depends on a fresh nonce or IV.', 'repeat'),
        S('The receiver must run decryption before it can reject a forgery.', order !== 'EtM', order !== 'EtM' ? 'The tag is over the plaintext, which exists only after decrypting.' : 'The tag is over the ciphertext and is checked first.', 'decfirst'),
        S('A padding-oracle attack has something to work with.', order !== 'EtM' && pad, order === 'EtM' ? 'Altered ciphertexts are thrown away before any padding is looked at.' : pad ? 'Padding is checked on attacker-chosen ciphertext before authenticity.' : 'CTR has no padding to check.', 'oracle'),
        S('A ciphertext the sender never made cannot reach the decryption routine.', order === 'EtM', order === 'EtM' ? 'Verification of $(c, t)$ comes first and fails for anything new.' : 'Decryption runs before the tag can be checked.', 'door'),
        S('The tag is computed over bytes that a listener also sees.', order === 'EtM', order === 'EtM' ? 'It is over the ciphertext, so it cannot leak anything about the plaintext.' : 'It is over the plaintext.', 'public'),
        S('The standard theorem gives chosen-ciphertext security.', order === 'EtM' && keys === 'independent', order !== 'EtM' ? 'The theorem is for Encrypt-then-MAC only.' : keys === 'independent' ? 'CPA-secure cipher, secure MAC, independent keys, tag over the ciphertext.' : 'The theorem needs independent keys for the two jobs.', 'cca'),
      ];
      // with one key for both jobs the MAC is no longer guaranteed secure, so claims that rest on it are left out
      const kept = order === 'EtM' && keys !== 'independent' ? st.filter((s) => !['door', 'oracle'].includes(s.k)) : st;
      return tick(r, `A deterministic MAC and a cipher (${cipher}) are combined as ${send}. Keys: ${keys}. Which claims hold?`, shuffle(r, kept), { data: { order, pad, keys } });
    }],
  ]),
];

// ==================== 2: classical ciphers
const icSum = (counts) => counts.reduce((t, n) => t + n * (n - 1), 0);
const cycles = (P) => { const seen = new Set(), out = []; for (let i = 0; i < P.length; i++) { if (seen.has(i)) continue; let n = 0; for (let j = i; !seen.has(j); j = P[j]) { seen.add(j); n++; } out.push(n); } return out.sort((a, b) => b - a); };
const randPerm = (r, n) => shuffle(r, range(n));
const OLD = [ // classical ciphers and what is true of them: [name, tries all keys, keeps the sorted counts, never fixes a letter, self-inverse, same letter same output]
  ['a Caesar shift with $k = 3$', 1, 1, 1, 0, 1], ['a general substitution with a random key', 0, 1, 0, 0, 1], ['a Vigenère cipher with the keyword SALT on a long message', 0, 0, 0, 0, 0], ['an Enigma machine', 0, 0, 1, 1, 0],
];
const OLDP = [
  ['is realistically broken by trying every key by hand', 'It has only 26 keys.', 'Its key space is far too large to enumerate: it fell to statistics instead.'],
  ['gives a ciphertext whose sorted list of letter counts equals the plaintext\'s', 'Each plaintext letter has one fixed ciphertext letter, so the counts are only relabelled.', 'One plaintext letter becomes different ciphertext letters at different positions, which flattens the counts.'],
  ['can never encrypt a letter to itself', 'A non-zero shift moves every letter, and Enigma\'s reflector pairs distinct contacts.', 'A random permutation may fix a letter, and the key letter A is a shift of 0.'],
  ['returns the plaintext when the ciphertext is typed in again under the same setting', 'The reflector makes each state of the machine a set of 13 swaps.', 'Encrypting twice applies the key twice, which is not the identity here.'],
  ['always turns equal plaintext letters into equal ciphertext letters', 'It is one fixed substitution for the whole message.', 'The substitution changes from position to position.'],
];
const ch2 = [
  skill('index-of-coincidence', 'The index of coincidence', 2.1, [
    [1250, 50, (r) => {
      const L = int(r, 3, 9), top = int(r, 8, 12), rows = range(top, (i) => { const l = i + 1, hi = l % L === 0; return [l, (hi ? int(r, 610, 700) : l > 1 && gcd(l, L) > 1 ? int(r, 430, 500) : int(r, 360, 420)) / 10000]; }); if (L * 1 > top) return null;
      return num(`A Vigenère ciphertext is cut into $\\ell$ columns (every $\\ell$-th letter), for each trial length $\\ell$. The table gives the average index of coincidence of the columns. English text scores about 0.066 and random letters about 0.038. What is the keyword length?`, L, [`A column is one Caesar shift of English, scoring near 0.066, only when $\\ell$ is a multiple of the true length`, `The high rows are $\\ell = ${rows.filter((x) => x[1] > 0.06).map((x) => x[0]).join(', ')}$`, `The smallest is the length: ${L}. A shift does not change how uneven the letter counts are, and a mixture of shifts flattens them`], { show: { table: { head: ['$\\ell$', 'Average IC'], rows: rows.map(([l, v]) => [l, v.toFixed(4)]) } } });
    }],
    [1400, 70, (r) => {
      const n = pick(r, [16, 25, 25, 51]), k = int(r, 4, 6), cut = sample(r, range(n - 1, (i) => i + 1), k - 1).sort((a, b) => a - b), counts = [...cut, n].map((x, i) => x - (i ? cut[i - 1] : 0)).sort((a, b) => b - a), x = icSum(counts), ic = x / (n * (n - 1)), ls = sample(r, [...LET], k);
      return nums(`A ciphertext of ${n} letters uses only the letters shown, with these counts. The index of coincidence is $\\mathrm{IC} = \\sum_x n_x(n_x - 1) \\,/\\, (n(n-1))$. Find the sum on top, and the IC to 3 decimal places.`, [['Sum', x], ['IC', ic, 0.0011]], [`$${counts.map((c) => `${c} \\cdot ${c - 1}`).join(' + ')} = ${x}$`, `$n(n-1) = ${n} \\times ${n - 1} = ${n * (n - 1)}$`, `$\\mathrm{IC} = ${x}/${n * (n - 1)} \\approx ${round(ic, 3)}$`, `It is the chance that two different positions hold the same letter. Relabelling the letters cannot change it, so a substitution cipher keeps the plaintext's IC`], { show: { table: { head: ['Letter', 'Count'], rows: counts.map((c, i) => [ls[i], c]) } } });
    }],
    [1550, 90, (r) => {
      const L = int(r, 2, 12), N = pick(r, [20, 25, 40, 50]), kr = 1 / N, t = int(r, 20, 90) / 10000, kp = round(kr + L * t + int(r, -4, 4) / 10000, 4), ic = round(kr + t, 4), est = (kp - kr) / (ic - kr); if (kp > 0.13 || kp < kr + 0.015 || Math.abs(est - Math.round(est)) > 0.3 || Math.round(est) !== L) return null;
      return num(`In some language two random letters of ordinary text match with probability ${kp}, on an alphabet of ${N} letters. A long Vigenère ciphertext in that language has index of coincidence ${ic}. Two positions share a key letter with probability about $1/\\ell$. Estimate the keyword length $\\ell$, to the nearest whole number.`, L, [`Random letters match with probability $1/${N} = ${kr}$`, `$\\mathrm{IC} \\approx \\tfrac{1}{\\ell}(${kp}) + (1 - \\tfrac{1}{\\ell})(${kr})$, so $\\mathrm{IC} - ${kr} \\approx (${kp} - ${kr})/\\ell$`, `$\\ell \\approx ${round(kp - kr, 4)} / ${round(ic - kr, 4)} \\approx ${round(est, 2)}$, so ${L}`, `This is Friedman's estimate: pairs in the same column look like the language, all other pairs look random`], { data: { L, N, kp, ic } });
    }],
    [1850, 130, (r) => {
      const L = pick(r, [4, 5, 5, 6]), d = int(r, 2, L - 1), base = sample(r, [...LET], d), key = shuffle(r, [...base, ...range(L - d, () => pick(r, base))]).join(''), mult = base.map((c) => [...key].filter((x) => x === c).length), s = mult.reduce((t, m) => t + m * m, 0), same = s / (L * L), ic = 0.038 + 0.028 * same;
      return num(`A very long English text is encrypted with the Vigenère keyword ${key}. Two positions with the same shift match with probability 0.066, and two with different shifts with probability 0.038. What index of coincidence do you expect for the whole ciphertext, to 3 decimal places?`, ic, [`Two random positions fall under key letters $i$ and $j$, each equally likely among the ${L}. What matters is whether those letters are equal, not whether $i = j$`, `Counts of each key letter: ${mult.join(', ')}. Equal in $${mult.map((m) => `${m}^2`).join(' + ')} = ${s}$ of the ${L * L} ordered pairs`, `$\\mathrm{IC} \\approx 0.038 + 0.028 \\times \\tfrac{${s}}{${L * L}} \\approx ${round(ic, 4)}$`, `A keyword with repeated letters leaks more than its length suggests: Friedman's formula with $1/\\ell$ assumes all its letters differ`], { near: 0.0011, data: { key } });
    }],
  ]),
  skill('vigenere', null, 2.1, [
    [1450, 80, (r) => {
      const a = int(r, 2, 9), b = int(r, 2, 9), k1 = range(a, () => int(r, 0, 25)), k2 = range(b, () => int(r, 0, 25)), L = lcm(a, b), p = int(r, Math.max(a, b) + 1, 60); if (a === b || L > 40 && r() < 0.5) return null;
      const s = mod(k1[(p - 1) % a] + k2[(p - 1) % b], 26);
      return nums(`A message is Vigenère-encrypted with keyword shifts ${k1.join(', ')}, and the result again with shifts ${k2.join(', ')}. Together they act as one Vigenère cipher. How long is its keyword in general, and what total shift (mod 26) does letter ${p} of the message get, counting from 1?`, [['Length', L], [`Shift of letter ${p}`, s]], [`Shifts add, so position $i$ gets the sum of the two key letters lined up with it`, `The pair of key letters repeats when both keywords are back at their start: every $\\mathrm{lcm}(${a}, ${b}) = ${L}$ letters`, `Letter ${p}: shift number ${(p - 1) % a + 1} of the first (${k1[(p - 1) % a]}) plus number ${(p - 1) % b + 1} of the second (${k2[(p - 1) % b]}), which is ${s} mod 26`, `Double encryption gives a longer period but still a Vigenère cipher, open to the same attack`]);
    }],
  ]),
  skill('kasiski', null, 2.1, [
    [1800, 110, (r) => {
      const L = pick(r, [5, 6, 7, 9, 10, 11, 12]), tri = sample(r, [...LET], 9), names = range(3, (i) => tri.slice(3 * i, 3 * i + 3).join('')), good = range(4, () => L * int(r, 2, 14)), fluke = int(r, 15, 150); if (fluke % L === 0 || new Set(good).size < 4) return null;
      const d = shuffle(r, [...good, fluke]), g = d.reduce((x, y) => gcd(x, y)), fits = range(8, (i) => i + 5).filter((l) => d.filter((x) => x % l === 0).length >= 4); if (fits.length !== 1 || g >= 5 || d.filter((x) => x === fluke).length > 1) return null;
      return num(`Five pairs of repeated trigrams in a Vigenère ciphertext lie ${d.join(', ')} letters apart. Exactly one of the five repeats is a coincidence; the other four are the same plaintext meeting the same part of the keyword. The keyword has between 5 and 12 letters. How long is it?`, L, [`The gcd of all five is ${g}, which is too small: the coincidence has spoiled it`, `Leave out each distance in turn. Without ${fluke}, the other four are ${good.map((x) => `$${x} = ${L} \\times ${x / L}$`).join(', ')}`, `No other length from 5 to 12 divides four of the five, so the keyword has ${L} letters`, `Kasiski's test is evidence, not proof: an unaligned repeat has to be recognised and dropped`]);
    }],
  ]),
  skill('enigma', null, 2.2, [
    [1550, 80, (r) => {
      const n = 6, mk = (kind) => { const P = range(n); if (kind === 0) { const o = randPerm(r, n); for (let i = 0; i < n; i += 2) { P[o[i]] = o[i + 1]; P[o[i + 1]] = o[i]; } } else if (kind === 1) { const o = randPerm(r, n); for (let i = 0; i < 4; i += 2) { P[o[i]] = o[i + 1]; P[o[i + 1]] = o[i]; } } else if (kind === 2) { const o = randPerm(r, n); P[o[0]] = o[1]; P[o[1]] = o[2]; P[o[2]] = o[0]; P[o[3]] = o[4]; P[o[4]] = o[5]; P[o[5]] = o[3]; } else { const o = randPerm(r, n); P[o[0]] = o[1]; P[o[1]] = o[0]; P[o[2]] = o[3]; P[o[3]] = o[4]; P[o[4]] = o[5]; P[o[5]] = o[2]; } return P; };
      const kinds = shuffle(r, [0, pick(r, [0, 1, 2, 3]), pick(r, [1, 2, 3]), pick(r, [0, 1, 2, 3])]), Ps = kinds.map(mk), why = ['every letter is swapped with a different one', 'two letters stay where they are', 'it has cycles of length 3, so applying it twice does not undo it', 'one cycle has length 4, so applying it twice does not undo it'];
      const st = Ps.map((P, i) => S(`${P.map((x) => 'ABCDEF'[x]).join('')}`, kinds[i] === 0, `${why[kinds[i]][0].toUpperCase()}${why[kinds[i]].slice(1)}.`, P));
      return tick(r, 'At any one keypress, a reflector machine such as Enigma applies a substitution made only of swapped pairs. Each row gives where A, B, C, D, E, F go on a 6-letter machine. Which rows could be such a substitution?', st, { keep: true, head: 'ABCDEF go to', words: ['could be', 'could not be'], lead: ['The reflector pairs distinct contacts, so the map is its own inverse and moves every letter'] });
    }],
    [1900, 120, (r) => {
      const n = int(r, 7, 9), P = randPerm(r, n), [a, b] = sample(r, range(n), 2), sw = (x) => (x === a ? b : x === b ? a : x), Q = range(n, (x) => sw(P[sw(x)])), cy = cycles(P), names = LET.slice(0, n); if (cy[0] === n || cy.length > 4 || cy[0] < 3) return null;
      return text(`A permutation $P$ of ${names[0]} to ${names[n - 1]} is given by the table. A plugboard cable swaps ${names[a]} and ${names[b]} before and after it, giving $Q = S P S$. List the cycle lengths of $Q$, longest first.`, cy.join(' '), 'like 4 2 1', [`Follow $P$: its cycles have lengths ${cy.join(', ')}`, `$Q = SPS$ sends $S(x)$ to $S(P(x))$, so every cycle of $P$ becomes a cycle of $Q$ with ${names[a]} and ${names[b]} exchanged in the labels`, `Relabelling cannot change lengths: ${cy.join(' ')}`, `This is Rejewski's lever: cycle lengths do not depend on the plugboard, so the rotors can be attacked alone`], { show: { table: { head: ['$x$', ...names], rows: [['$P(x)$', ...P.map((x) => names[x])]] } }, data: { P, a, b } });
    }],
  ]),
  skill('substitution-by-hand', 'Solving a substitution by hand', 2, [
    [1200, 70, (r) => {
      const W = 'HEAT HAND DATE NEAT TENT DEAN HEAD THAN THEN THAT DENT HATE DEATH TENTH EATEN HATED NEEDED TANNED ATTEND DEADEN HANDED TENANT'.split(' '), [w1, w2] = sample(r, W, 2), key = shuffle(r, [...LET]), enc = (w) => [...w].map((c) => key[at(c)]).join(''), which = pick(r, [0, 1]);
      const words = which ? ['THE', w1, 'AND', 'THE', w2] : [w1, 'AND', 'THE', w2, 'THE'], ct = words.map(enc), target = which ? 4 : 0, map = [...'THEAND'].map((c) => `${enc(c)}→${c}`).join(', ');
      return text(`A substitution cipher gave the five words ${ct.join(' ')}. Suppose the three-letter word that appears twice is THE, and the other three-letter word is AND. What is the ${which ? 'last' : 'first'} word?`, words[target], 'a word, like STONE', [`${enc('THE')} = THE and ${enc('AND')} = AND give six letters of the key: ${map}`, `Put them into ${ct[target]}: ${words[target]}`, `Short common words seed the guesses, and each recovered letter is carried through the whole text. None of the $26!$ keys was ever tried`]);
    }],
  ]),
  skill('classical-lessons', 'Why each classical cipher fell', 2, [
    [1300, 70, (r) => {
      const st = [], a = int(r, 2, 24), b = int(r, 2, 24), wrong = r() < 0.5, claim = wrong ? mod(a * b, 26) : mod(a + b, 26), Lk = int(r, 12, 24);
      OLD.forEach(([name, ...v], i) => OLDP.forEach(([prop, yes, no], j) => st.push(S(`${name[0].toUpperCase()}${name.slice(1)} ${prop}.`, v[j], v[j] ? yes : no, ['prop', i, j]))));
      st.push(S(`A Caesar shift by ${a} followed by a Caesar shift by ${b} is the single shift by ${claim}.`, claim === mod(a + b, 26), `Shifts add: $${a} + ${b} \\equiv ${mod(a + b, 26)} \\pmod{26}$. Double encryption stays inside the same 26 keys.`, ['sum', a, b, claim]));
      st.push(S(`A Vigenère cipher with a random keyword of ${Lk} letters has more than $2^{80}$ keys.`, Lk * lg2(26) > 80, `$26^{${Lk}} = 2^{${Lk} \\times 4.7} \\approx 2^{${round(Lk * lg2(26), 1)}}$.`, ['vkeys', Lk]));
      st.push(S(`A general substitution has more than $2^{80}$ keys.`, 1, `$26! \\approx 2^{88}$, which did not save it.`, ['skeys']));
      st.push(S(`Substituting twice with two independent random keys gives a cipher with more keys than substituting once.`, 0, `Two permutations compose into one permutation: still one of $26!$.`, ['compose']));
      return tick(r, 'Which claims about classical ciphers hold?', st);
    }],
  ]),
];

export default { 1: ch1, 2: ch2 };
