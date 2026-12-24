// Chapters 14 and 15 of the full subject: which resistance a use needs, the Merkle-Damgard proof walked backwards, sponges, commitments,
// passwords and rainbow tables, passkeys; then what a MAC must stop, mending CBC-MAC, the secret-suffix MAC, the order of encryption and MAC, and timing.
import { Fl, Or, S, T4, box, h1, hs, hx, int, listAnd, mod, num, nums, pick, range, sample, shuffle, skill, text, tick } from './lib.js';

const pow10 = (k) => (k === 0 ? '1' : `10^{${k}}`), popc = (x) => { let c = 0; for (; x; x &= x - 1) c++; return c; };
const fl = (r, claim, L, kind, bad, spare, last, data) => { const lines = bad ? L.map((x, i) => (i === kind ? bad[0] : x)) : L; return Fl(r, claim, lines, bad ? kind : -1, bad ? [bad[1], ...sample(r, spare, 2)] : sample(r, spare, 3), [bad ? `Line ${kind + 1} fails: ${bad[1]}` : 'Every line holds', last], { data }); };
const HASHES = [['SHA-256', 256, 64], ['SHA-512', 512, 128], ['SHA-384', 384, 128], ['SHA3-256', 256, 136], ['SHA3-512', 512, 72], ['SHA-224', 224, 64]];
const SITES = [['bank.example', 'bank-login.example'], ['mail.example', 'mail-example.net'], ['shop.example', 'shop.example.co'], ['work.example', 'work-sso.example'], ['school.example', 'schoo1.example'], ['clinic.example', 'clinic-portal.example']];

// ---------- Chapter 14
export const ch14 = { skills: [
  skill('hash-properties', 'Which resistance a use relies on', '14.1', [
    [1400, 70, (r) => {
      const st = [], B = int(r, 2, 9) * 100, n = pick(r, [128, 160, 256]), M = int(r, 3, 9);
      st.push(S('A checksum that a vendor publishes for its own download relies on second-preimage resistance', 1, 'The attacker did not write the file. She must match a given one.', 'vendor'));
      st.push(S('A signature on $H(\\text{contract})$, where the signer wrote the contract, needs collision resistance', 1, 'A dishonest signer can prepare two contracts with one hash and later disown the one she signed.', 'contract'));
      st.push(S(`Publishing $H(\\text{bid})$ hides a bid between 1 and ${B}`, 0, `Anyone can hash all ${B} bids and compare. Hiding needs a long random nonce.`, 'bid'));
      st.push(S('Storing $H(\\text{password})$ keeps weak passwords safe if $H$ is preimage resistant', 0, 'Preimage resistance is about inputs from a huge set. A dictionary attack hashes the likely passwords.', 'pw'));
      st.push(S('CRC-32 catches accidental errors but not an attacker', 1, 'It is linear, so matching data can be computed on purpose.', 'crc'));
      st.push(S('Collision resistance implies second-preimage resistance', 1, 'A second preimage of a random $x$ is a collision.', 'cr2'));
      st.push(S('Second-preimage resistance implies collision resistance', 0, 'An attacker who picks both inputs has more freedom. That reduction does not go through.', 'conv'));
      st.push(S('A store that merges uploads with equal hashes needs collision resistance if anyone can upload', 1, 'An uploader can plant one of a colliding pair and have the other silently merged with it.', 'dedup'));
      st.push(S(`A ${n}-bit hash gives about $2^{${n / 2}}$ security against collisions`, 1, 'That is the birthday bound, $2^{n/2}$.', ['col', n]));
      st.push(S(`A ${n}-bit hash gives about $2^{${n / 2}}$ security against second preimages`, 0, `A generic second-preimage search needs about $2^{${n}}$.`, ['sec', n]));
      st.push(S(`Fingerprints of ${M} million files under a ${n}-bit hash are safe from accidental clashes`, 1, `About $2^{${2 * Math.ceil(Math.log2(M * 1e6))}}$ pairs against $2^{${n}}$ values: the chance is negligible.`, ['acc', M]));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
    [1750, 130, (r) => {
      const two = r() < 0.5, kind = pick(r, two ? [-1, 1, 2, 3] : [-1, 1, 3, 4]), n = pick(r, [128, 160, 224, 256, 384, 512]), a = int(r, 20, 70);
      if (two) return fl(r, `If a ${n}-bit hash $H$ is collision resistant, so is $H'(x) = H(H(x))$.`, [`Suppose $\\mathcal{A}$ runs for $2^{${a}}$ steps and outputs $x \\ne x'$ with $H(H(x)) = H(H(x'))$.`, 'If $H(x) = H(x\')$, then $(x, x\')$ is itself a collision of $H$.', `Otherwise $H(x) \\ne H(x')$ are two ${n}-bit inputs with the same hash, so $(H(x), H(x'))$ is a collision of $H$.`, `Either way $\\mathcal{B}$ finds a collision of $H$ in about $2^{${a}}$ steps whenever $\\mathcal{A}$ wins.`], kind,
        { 1: ['Since $H(H(x)) = H(H(x\'))$, the inputs to the outer call agree: $H(x) = H(x\')$.', 'equal outputs do not mean equal inputs, and that is exactly what a collision is'], 2: ['Otherwise $(x, x\')$ is a collision of the outer call to $H$.', 'the outer call is fed $H(x)$ and $H(x\')$, not $x$ and $x\'$'], 3: [`Either way $\\mathcal{B}$ finds a collision of $H$, so $H(H(x))$ is harder to break than $H$ itself.`, 'every collision of $H$ is also a collision of $H(H(x))$, so it is never harder to break'] }[kind],
        ['the two cases leave out the pairs where $x$ and $x\'$ have different lengths', '$\\mathcal{B}$ has to run $\\mathcal{A}$ twice, which squares its small chance of winning', `a collision of an ${n}-bit hash must be found on inputs of exactly ${n} bits`], 'Each case hands $\\mathcal{B}$ a collision, so the composition is no weaker than $H$ itself', { two, kind, n, a });
      return fl(r, `If a ${n}-bit hash $H$ is collision resistant, it is second-preimage resistant.`, [`Suppose $\\mathcal{A}$, given a uniformly random $x$ of ${2 * n} bits, finds $x' \\ne x$ with $H(x') = H(x)$ with chance $\\varepsilon$ in $2^{${a}}$ steps.`, '$\\mathcal{B}$ draws $x$ uniformly at random itself and hands it to $\\mathcal{A}$.', '$\\mathcal{A}$ sees exactly the kind of input it was promised, so it succeeds with chance $\\varepsilon$.', '$\\mathcal{B}$ outputs the pair $(x, x\')$.', `So $\\mathcal{B}$ finds collisions with chance $\\varepsilon$ in about $2^{${a}}$ steps, which must be negligible.`], kind,
        { 1: ['$\\mathcal{B}$ hands $\\mathcal{A}$ the all-zero message, on which $\\mathcal{A}$ must do as well as on a random one.', '$\\mathcal{A}$ is promised only random inputs, and on one fixed input it may always fail'], 3: ['$\\mathcal{B}$ outputs the pair $(x\', H(x))$, which is a collision of $H$.', 'a collision is two inputs with one hash, and $H(x)$ is an output'], 4: [`So $\\mathcal{B}$ finds collisions with chance $\\varepsilon^2$ in about $2^{${a}}$ steps, which must be negligible.`, '$\\mathcal{B}$ runs $\\mathcal{A}$ once, so its chance is $\\varepsilon$ itself'] }[kind],
        ['$\\mathcal{B}$ must also find a preimage, which collision resistance does not give it at all', 'the pair might have $x = x\'$, and a repeated input is not a collision of $H$', 'the argument really proves the converse, from collision finders to second preimages'], 'A second-preimage finder is a collision finder that was handed one of the two inputs', { two, kind, n, a });
    }],
  ]),
  skill('hash-levels', 'How many bits of security a hash gives', '14.6', [
    [1450, 60, (r) => {
      const [name, w] = pick(r, HASHES), hexd = r() < 0.4, n = hexd ? 4 * int(r, 10, w / 4 - 1) : 2 * int(r, 20, w / 2 - 1), who = r() < 0.5;
      return nums(`A protocol cuts ${name} down to its first ${hexd ? `${n / 4} hex digits` : `${n} bits`}. Give $x$ where about $2^x$ hash evaluations break it: first when the attacker writes both documents being compared, then when she must match a document someone else wrote.`, [['Both chosen', n / 2], ['One given', n]], [
        `${hexd ? `${n / 4} hex digits are ${n} bits. ` : ''}Writing both documents she only needs any collision. The birthday bound puts that at about $2^{${n}/2} = 2^{${n / 2}}$`,
        `Matching a given document is a second preimage. A generic search needs about $2^{${n}}$`,
        who ? 'So check first which of the two the protocol depends on' : 'To get $b$ bits of collision security the output must have $2b$ bits']);
    }],
    [1650, 100, (r) => {
      const b = pick(r, [1600, 1600, 800, 400]), c = 32 * int(r, 2, b / 32 - 2), n = 32 * int(r, 2, 24), col = Math.min(c / 2, n / 2), pre = Math.min(c / 2, n);
      // past n - r > c/2 the preimage work is 2^(n-r), not 2^(c/2) (Lefevre and Mennink, CRYPTO 2022): those draws are left out
      if (n + c / 2 > b) return null;
      return nums(`A sponge has a ${b}-bit state with capacity $c = ${c}$ and is squeezed for $n = ${n}$ output bits. Give the rate, and $x$ for collision work about $2^x$ and preimage work about $2^x$.`, [['Rate', b - c], ['Collision', col], ['Preimage', pre]], [
        `Rate = $${b} - ${c} = ${b - c}$ bits, the part that meets the message and the output`,
        `Collisions: either two outputs collide, $2^{${n}/2}$, or two hidden capacity values do, $2^{${c}/2}$. The smaller is $2^{${col}}$`,
        `Preimages: $\\min(2^{c/2}, 2^{n}) = 2^{${pre}}$`,
        c < n ? 'Here the capacity, not the output length, sets the limit' : n < c / 2 ? 'Here the output length sets the limit: a longer squeeze would help' : 'A larger capacity buys security and costs rate, so speed']);
    }],
    [1850, 130, (r) => {
      const n = 4 * int(r, 10, 40), t = int(r, 10, 40), salted = r() < 0.5;
      return nums(`A database stores $H(k)$ for $2^{${t}}$ users, each $k$ a random ${n}-bit key, under an ideal ${n}-bit hash. An attacker who breaks any one account is happy. About $2^x$ guesses: give $x$ without salts, and with a different public salt for each user.`, [['No salt', n - t], ['Salted', n]], [
        `Without salts one guess $g$ is checked against all $2^{${t}}$ stored hashes at once, so it hits one of them with chance $2^{${t}}/2^{${n}}$`,
        `So about $2^{${n} - ${t}} = 2^{${n - t}}$ guesses find some account`,
        `With salts a guess is hashed with one user's salt and tests that user only. Breaking any account takes about $2^{${n}}$ again`,
        salted ? 'The salt is not secret. Its whole job is to make every user\'s hash a different function' : 'This is the multi-target loss, and salts are its cure']);
    }],
  ]),
  skill('md-proof', 'Why Merkle-Damgard keeps collisions out', '14.2', [
    [1600, 90, (r) => {
      const n = pick(r, [128, 160, 256, 512]), b = pick(r, [512, 1024]), L1 = int(r, 1, 9000), L2 = int(r, 1, 9000); if (L1 === L2) return null;
      return Or(`If $f$, from a ${n}-bit chaining value and a ${b}-bit block to ${n} bits, is collision resistant, so is the Merkle-Damgard hash with length padding.`, [
        `Take $M \\ne M'$ with $H(M) = H(M')$: the final ${n}-bit chaining values agree.`,
        `If the lengths differ, say ${L1} and ${L2} bits, the length fields make the last blocks differ.`,
        'Then the last calls to $f$ have different inputs and the same output: a collision of $f$.',
        'If the lengths are equal, walk back from the end while the inputs to $f$ agree.',
        'As $M \\ne M\'$, some step has different inputs, and the first one met from the end has equal outputs: a collision of $f$.',
      ], ['Start from the colliding pair, then split into two cases', 'Each case ends in a collision of $f$', 'The case of unequal lengths is where the length padding earns its place'], { needs: [[], [0], [1], [0], [3]] });
    }],
    [1850, 170, (r) => {
      const u = int(r, 2, 99), v = int(r, 2, 99), w = int(r, 0, 100), h0 = int(r, 0, 100), f = (h, x) => mod(u * h + v * x + w, 101), i = int(r, 2, 3), X = range(3, () => int(r, 0, 100)), Y = [...X];
      Y[0] = int(r, 0, 100); if (i === 3 && r() < 0.5) Y[1] = int(r, 0, 100); if (Y[0] === X[0]) return null;
      const chain = (M) => { const s = [h0]; M.forEach((x) => s.push(f(s.at(-1), x))); return s; }, a = chain(X), vi = range(101).find((z) => mod(v * z, 101) === 1);
      Y[i - 1] = mod(X[i - 1] + u * (a[i - 1] - chain(Y.slice(0, i - 1))[i - 1]) * vi, 101); const b = chain(Y); if (b[i - 1] === a[i - 1] || a[3] !== b[3]) return null;
      return nums(`A toy Merkle-Damgard hash starts at $h_0 = ${h0}$ and sets $h_j = f(h_{j-1}, x_j)$ with $f(h, x) = ${u}h + ${v}x + ${w} \\bmod 101$. The messages ${X.join(', ')} and ${Y.join(', ')} have the same length and the same digest. Walk back from the digest: at which block do the inputs to $f$ first differ, and what output do the two calls share?`, [['Block', i], ['Shared output', a[i]]], [
        `Chains: ${a.join(', ')} and ${b.join(', ')}`,
        i === 3 ? 'At block 3 the inputs are already different' : `At block 3 both calls get $(${a[2]}, ${X[2]})$. At block 2 they get $(${a[1]}, ${X[1]})$ and $(${b[1]}, ${Y[1]})$`,
        `So block ${i} gives $f(${a[i - 1]}, ${X[i - 1]}) = f(${b[i - 1]}, ${Y[i - 1]}) = ${a[i]}$: a collision of $f$`,
        'This is the proof of Merkle and Damgard run on numbers: every collision of the hash hands over a collision of $f$'], { data: { u, v, w, h0 } });
    }],
    [2000, 160, (r) => {
      const kind = pick(r, ['len', 'zero', 'one', 'fwd']), n = pick(r, [128, 160, 256, 512]), b = pick(r, [512, 1024]), a = int(r, 20, 80), pad = { len: 'a 1 bit, zeros, and a 64-bit length', zero: 'zero bits only, up to a whole block', one: 'a 1 bit and then zeros, with no length', fwd: 'a 1 bit, zeros, and a 64-bit length' }[kind];
      const L = [`Take $M \\ne M'$ with $H(M) = H(M')$, found in $2^{${a}}$ steps.`, `This padding is one-to-one, so the padded sequences of ${b}-bit blocks differ.`, 'If the sequences have different lengths, the last blocks hold different lengths, so the last calls to $f$ have different inputs and equal outputs.', `If they have the same length, the last index where the inputs to $f$ differ gives equal ${n}-bit outputs from different inputs.`, `Either way a collision of $H$ gives a collision of $f$ in about $2^{${a}}$ steps.`];
      const bad = { zero: [1, 'a message and the same message with a 0 bit added pad to the very same blocks'], one: [2, 'the padding holds no length, so the last blocks of a short and a long message can agree'], fwd: [3, 'after the first difference the outputs need not agree; only walking back from the equal end ensures that'] }[kind];
      const lines = kind === 'fwd' ? L.map((x, j) => (j === 3 ? `If they have the same length, the first index from the start where the inputs to $f$ differ gives equal ${n}-bit outputs from different inputs.` : x)) : L;
      const spare = ['equal digests do not mean that the two final chaining values of the messages agree with each other', 'a collision of $f$ only counts if both of its inputs come from blocks of one and the same message', 'two messages of equal length always get equal padding, so their last blocks must agree as well'];
      return Fl(r, `A Merkle-Damgard hash with ${n}-bit chaining values whose padding adds ${pad} is collision resistant if $f$ is.`, lines, bad ? bad[0] : -1, bad ? [bad[1], ...sample(r, spare, 2)] : sample(r, spare, 3), [bad ? `Line ${bad[0] + 1} fails: ${bad[1]}` : 'Every line holds: this is the standard proof', 'Length padding is what makes the case of different lengths close'], { data: { kind } });
    }],
  ]),
  skill('davies-meyer', 'Why SHA-2 feeds the chain forward', '14.2', [
    [1700, 110, (r) => {
      const [E, D] = T4(r), t = int(r, 0, 15), hits = range(16).filter((h) => (E[h] ^ h) === t);
      return nums(`For one fixed message block, a toy compression function maps a 4-bit chaining value $h$ through the permutation $E$ in the table. Without feed-forward, $f(h) = E(h)$. With it (Davies-Meyer), $f(h) = E(h) \\oplus h$. Eve wants $f(h) = ${h1(t)}$. Which $h$ works without feed-forward, and how many work with it?`, [['Without', D[t]], ['How many with', hits.length]], [
        `Without feed-forward, run the permutation backwards: $h = E^{-1}(${h1(t)}) = ${h1(D[t])}$. That is a preimage at the cost of one step`,
        `With it, check every $h$ for $E(h) \\oplus h = ${h1(t)}$: ${hits.length ? `${listAnd(hits.map(h1))}` : 'none'}`,
        '$E$ is public once the block is chosen, so only the feed-forward stops it being undone. With 256-bit values the search is hopeless'], { show: box(E) });
    }],
  ]),
  skill('length-extension', 'Extending a hash without the key', '15', [
    [1550, 110, (r) => {
      const k = int(r, 1, 3), Lm = int(r, 1, 6 - k), M = range(Lm, () => int(r, 0x61, 0x7a)), S2 = range(int(r, 1, 3), () => int(r, 0x21, 0x7a)), used = k + Lm, pad = [0x80, ...range(6 - used, () => 0), 8 * used], forged = [...M, ...pad, ...S2];
      return text(`A toy Merkle-Damgard hash has 8-byte blocks. Padding adds byte 80, then zero bytes, then one byte giving the length in bits, to fill the block. A server tags $M$ with $H(k \\| M)$ for a ${k}-byte secret $k$. Eve sees $M$ = ${hs(M)} and its tag. She wants to append ${hs(S2)}. Which bytes does she send as the message?`, hs(forged), 'hex bytes, spaced, like 61 80 00 28', [
        `The server hashed $k \\| M$, ${used} bytes, so its padding was 80, ${6 - used} zero byte${6 - used === 1 ? '' : 's'}, and ${hx(8 * used)} for ${8 * used} bits`,
        'The tag is the chaining value after that block. Eve starts there and hashes her suffix with the padding for the new total length',
        `She sends $M$, then the old padding, then the suffix: ${hs(forged)}`,
        'She never learned $k$, only its length, and a short key length can simply be guessed'], { data: { k, M, S: S2 } });
    }],
    [1700, 90, (r) => {
      // only hashes whose digest is the whole chaining value: SHA-224 and SHA-384 already hide 32 and 128 bits of it
      const st = [], [name, w] = pick(r, HASHES.filter((x) => x[0] === 'SHA-256' || x[0] === 'SHA-512')), keep = pick(r, [w - 8, w - 16, w - 128, w / 2, w - 4]), kb = int(r, 8, 64);
      st.push(S('HMAC stops length extension', 1, 'The tag is an outer hash of the inner digest, so the inner state is never shown.', 'hmac'));
      st.push(S('SHA-512/256 stops length extension', 1, 'It shows 256 of the 512 bits of chaining state. The other 256 would have to be guessed.', 'trunc'));
      st.push(S('SHA3-256 stops length extension', 1, 'The capacity part of the sponge state never appears in the output.', 'sha3'));
      st.push(S(`${name} with its full output stops length extension`, 0, 'The digest is the whole chaining value, exactly what an extension resumes from.', ['full', name]));
      st.push(S(`${name} cut to its first ${keep} bits stops length extension`, w - keep >= 128, w - keep >= 128 ? `${w - keep} hidden bits would have to be guessed.` : `Only ${w - keep} bits are hidden. Eve tries all $2^{${w - keep}}$ values for them.`, ['cut', w, keep]));
      st.push(S(`A ${kb}-byte secret key stops length extension of $H(k \\| M)$`, 0, 'Eve only needs the key\'s length, never its value, and the key adds nothing after the message.', ['longkey', kb]));
      st.push(S('$H(M \\| k)$ stops length extension but rests on collision resistance', 1, 'Nothing can follow the unknown key, but two messages with one unkeyed state give one tag.', 'suffix'));
      st.push(S('$H(H(k \\| M))$, hashing the result again, stops length extension', 1, 'The tag is a hash of the inner digest, which is never shown.', 'double'));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
  ]),
  skill('merkle-paths', 'Merkle proofs', '14', [
    [1350, 50, (r) => {
      const d = int(r, 3, 24), N = int(r, 2 ** (d - 1) + 1, 2 ** d);
      return nums(`A Merkle tree is built over ${N} data blocks, padded up to a power of two. How many sibling hashes are in the proof for one block, and how many hashes does the verifier compute, the block's own hash included?`, [['Siblings', d], ['Hashes computed', d + 1]], [`The tree has height $\\lceil \\log_2 ${N} \\rceil = ${d}$: one sibling per level`, `The verifier hashes the block, then one hash per level: ${d + 1}`, 'A million blocks need only 20 siblings, which is why light clients use these proofs']);
    }],
    [1750, 100, (r) => {
      const d = int(r, 6, 14), N = 2 ** d, i = int(r, 1, N), left = popc(i - 1);
      return nums(`A Merkle tree has ${N} leaves, numbered 1 to ${N} from the left. In the proof for leaf ${i}, how many sibling hashes cover leaves to its left, and how many to its right?`, [['Left', left], ['Right', d - left]], [
        `Write $${i} - 1 = ${i - 1}$ in ${d} binary digits: ${(i - 1).toString(2).padStart(d, '0')}`,
        'Read from the last digit up: a 1 means the path is the right child at that level, so the sibling is on the left',
        `${left} ones give ${left} siblings on the left and ${d - left} on the right`,
        'So the proof tells the verifier the position of the leaf as well as its membership']);
    }],
    [1900, 130, (r) => {
      const d = int(r, 3, 9), N = 2 ** d, [i, j] = sample(r, range(N), 2).sort((x, y) => x - y), h = Math.floor(Math.log2(i ^ j)) + 1, need = d + h - 2;
      return num(`A Merkle tree has ${N} leaves, numbered 1 to ${N}. One proof shows that leaves ${i + 1} and ${j + 1} are both in it. How many sibling hashes must it contain, leaving out any hash the verifier can compute from the two leaves?`, need, [
        `The paths meet ${h} level${h === 1 ? '' : 's'} up: $${i} \\oplus ${j}$ in binary, counting from 0, has its top 1 at place ${h - 1}`,
        h > 1 ? `Below that, each path needs its own sibling at each of ${h - 1} level${h === 2 ? '' : 's'}; one level higher the two paths are each other's siblings: $2 \\times ${h - 1} = ${2 * (h - 1)}$ hashes` : 'The two leaves are siblings, so neither needs the other sent',
        `Above the meeting point the paths are one: ${d - h} more`,
        `Total $${2 * (h - 1)} + ${d - h} = ${need}$, against $2 \\times ${d} = ${2 * d}$ for two separate proofs`], { data: { d, i, j } });
    }],
  ]),
  skill('hash-commitments', 'Commitments from a hash', '14.3', [
    [1450, 70, (r) => {
      const st = [], lam = pick(r, [128, 192, 256]), V = int(r, 2, 12);
      st.push(S('$c = H(m \\| r)$ is binding because $H$ is collision resistant', 1, 'Opening $c$ to another message means two inputs with one hash.', 'bind'));
      st.push(S(`$c = H(m)$ hides a vote among ${V} candidates`, 0, `There are ${V} candidates. Hash each one and compare.`, ['vote', V]));
      st.push(S(`$c = H(m \\| r)$ with a ${lam}-bit random $r$ hides $m$ even if $m$ has few possible values`, 1, 'Testing a candidate now means guessing $r$ as well.', ['hide', lam]));
      st.push(S('To open a commitment, Alice reveals $m$ and $r$', 1, 'The verifier recomputes $H(m \\| r)$ and compares it with $c$.', 'open'));
      st.push(S('The nonce $r$ must be kept secret after the opening', 0, 'Once opened, $m$ is public anyway; $r$ only had to hide it until then.', 'secret'));
      st.push(S('The same nonce can be used for every commitment', 0, 'Equal messages would then give equal commitments, and a guessed $m$ can be checked.', 'reuse'));
      st.push(S('The nonce plays the same part for a commitment that a salt plays for a password', 1, 'Both stop an attacker from hashing every candidate in advance.', 'salt'));
      st.push(S(`With a ${lam}-bit nonce, breaking hiding by search takes about $2^{${lam}}$ hashes per candidate`, 1, 'Each candidate message must be tried with every nonce.', ['search', lam]));
      return tick(r, 'Which of these are true of a hash commitment, if $H$ behaves like a random function and nonces have one fixed length?', st, { head: 'Claim' });
    }],
    [1550, 70, (r) => {
      const m = int(r, 1, 30), w = int(r, m + 20, 128), t = w - m + 1;
      return num(`Bob can afford $2^{${w}}$ hash evaluations. Alice commits to one of $2^{${m}}$ possible messages as $c = H(m \\| r)$, with a random nonce $r$ of $t$ bits. What is the smallest $t$ for which trying every pair of message and nonce costs Bob more than he can afford?`, t, [
        `Every pair costs $2^{${m}} \\cdot 2^{t} = 2^{${m} + t}$ evaluations`,
        `$${m} + t > ${w}$ means $t \\ge ${t}$`,
        'In practice the nonce is 256 bits, which makes this search absurd whatever the message space']);
    }],
    [1850, 140, (r) => {
      const kind = pick(r, [-1, -1, 1, 2, 3, 3]), lam = pick(r, [128, 192, 256]), bid = int(r, 10, 9999), n = pick(r, [256, 384, 512]), w = pick(r, [n, lam / 2]); if (kind === 3 && w === n / 2) return null;
      return fl(r, `The commitment $c = H(m \\| r)$, with ${n}-bit $H$ and a ${lam}-bit nonce $r$, is binding.`, [`To cheat, Alice opens her commitment to the bid ${bid} as some $m' \\ne m$, so she needs $r'$ with $H(m' \\| r') = H(m \\| r)$.`, `Every nonce has exactly ${lam} bits, so $m' \\ne m$ makes the strings $m' \\| r'$ and $m \\| r$ different.`, 'So she holds two different inputs with one hash: a collision of $H$.', `Finding one takes about $2^{${n / 2}}$ work, so she cannot cheat.`], kind,
        { 1: ['As $m\' \\ne m$, the strings $m\' \\| r\'$ and $m \\| r$ differ, whatever lengths $m$ and $r$ have.', 'with free lengths, $m$ = ab with $r$ = cd and $m\'$ = a with $r\'$ = bcd give one string'], 2: [pick(r, ['So $c$ has two preimages, and binding rests on preimage resistance.', 'So she found a second preimage of $c$, and binding rests on second-preimage resistance.']), 'Alice chose both inputs herself, so what she found is a collision'],
          3: [`Finding one takes about $2^{${w}}$ work, so she cannot cheat.`, `by the birthday bound a collision of an ${n}-bit hash costs about $2^{${n / 2}}$`] }[kind],
        ['a collision has to use two messages of the same length, which a bid need not be', 'the nonce is random, so Alice cannot choose a second nonce $r\'$ of her own', 'binding also needs the nonce to stay secret long after the commitment is opened'], 'A fixed length for $r$, or any unambiguous encoding, is what makes the two strings different', { kind, lam, n });
    }],
  ]),
  skill('password-hashing', 'Storing passwords', '14.4', [
    [1400, 70, (r) => {
      const a = int(r, 6, 12), b = int(r, 5, 11), c = int(r, 3, 8), w = pick(r, [1, 2, 3, 4, 5, 6, 8]); if (a < b) return null;
      return nums(`A stolen database holds $${pow10(c)}$ accounts, each with its own 16-byte salt and $H(\\text{salt} \\| \\text{password})$. The attacker has a list of $${w === 1 ? '' : `${w} \\times `}${pow10(a)}$ likely passwords and tries $${pow10(b)}$ per second. How many seconds to try the whole list on one account, and on every account?`, [['One account', w * 10 ** (a - b)], ['Every account', w * 10 ** (a - b + c)]], [
        `One account: $${w * 10 ** a} / ${pow10(b)} = ${w * 10 ** (a - b)}$ seconds`,
        `Every salt is different, so each account needs its own pass: $${pow10(c)}$ times as long, ${w * 10 ** (a - b + c)} seconds`,
        'Without salts one pass would test every account at once. The salt adds nothing against a single targeted account']);
    }],
    [1600, 80, (r) => {
      const g = pick(r, [1000, 2000, 5000, 10000, 20000, 50000, 100000]), c = pick(r, [10000, 50000, 100000, 210000, 310000, 600000, 1000000]), s = int(r, 10, 5000), R = g * c, W = g * s;
      return nums(`PBKDF2 runs ${c} iterations of HMAC per guess. A cracking rig computes ${R} HMAC calls a second. How many guesses a second is that, and how many seconds to try a list of ${W} passwords on one account?`, [['Guesses a second', g], ['Seconds', s]], [
        `Each guess costs ${c} HMAC calls: $${R} / ${c} = ${g}$ guesses a second`, `$${W} / ${g} = ${s}$ seconds`,
        'Iterations slow every guess equally, but a GPU or ASIC still runs thousands of them side by side. Memory-hard functions attack that parallelism']);
    }],
    [1750, 90, (r) => {
      const st = [], mem = pick(r, [19, 46, 64, 128, 256]), t = pick(r, [1, 2, 3, 4]);
      st.push(S('Argon2id is the recommended mode of Argon2', 1, 'It starts with data-independent addressing and then switches to data-dependent.', 'id'));
      st.push(S('Argon2d picks memory addresses from the data, which resists time-memory trade-offs best', 1, 'The price is a cache-timing channel on secret-dependent addresses.', 'd'));
      st.push(S('Argon2i is the safer choice where an attacker can watch memory access timing', 1, 'Its addresses come from public counters, never from the password.', 'i'));
      st.push(S('A pepper replaces per-user salts', 0, 'One shared secret leaves equal passwords with equal hashes. It adds a layer, it does not replace salts.', 'pepper'));
      st.push(S('A pepper is stored outside the password database', 1, 'Kept in an HSM or secret store, it stops a database-only leak from being cracked offline.', 'store'));
      st.push(S('Salts must be kept secret to work', 0, 'They are stored openly. They only make each user\'s hash a different function.', 'salt'));
      st.push(S('Rainbow tables are defeated by unique per-user salts', 1, 'A table built in advance would have to be built for every salt.', 'rainbow'));
      st.push(S(`Argon2id with ${mem} MiB and ${t} pass${t === 1 ? '' : 'es'} makes each guess fill ${mem} MiB of memory`, 1, 'Memory costs chip area that custom hardware cannot shrink much.', ['mem', mem, t]));
      st.push(S(`Argon2id with ${mem} MiB needs ${mem * 1024} blocks of 1 KiB`, 1, `${mem} × 1024 = ${mem * 1024}.`, ['blocks', mem]));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
    [2000, 240, (r) => {
      const c = int(r, 1, 96), a = int(r, 1, 47), H = (p) => mod(p * p + c, 97), R = (i, h) => mod(h + a * i, 48), run = (p) => { const P = [p]; for (let i = 1; i <= 3; i++) P.push(R(i, H(P[i - 1]))); return P; };
      const starts = sample(r, range(48), 5), chains = starts.map(run), ci = int(r, 0, 4), j = int(r, 0, 2), target = chains[ci][j], y = H(target), ends = chains.map((P) => P[3]);
      if (new Set(ends).size < 5) return null;
      const tryFrom = (jj) => { let h = y, p; for (let i = jj + 1; i <= 3; i++) { p = R(i, h); h = H(p); } return p; }, look = [2, 1, 0].map((jj) => ({ jj, end: tryFrom(jj) })), first = look.find((x) => ends.includes(x.end));
      if (!first || first.jj !== j || ends.indexOf(first.end) !== ci) return null;
      return num(`A toy rainbow table covers passwords 0 to 47 with $H(p) = p^2 + ${c} \\bmod 97$ and $R_i(h) = h + ${a}i \\bmod 48$. Each chain runs $P_0$, then $H$ and $R_1$, $H$ and $R_2$, $H$ and $R_3$; only $P_0$ and the end $P_3$ are kept, in the table. A stolen hash is ${y}. Which password has it?`, target, [
        `Guess that ${y} is the last hash of a chain: $R_3(${y}) = ${look[0].end}$${ends.includes(look[0].end) ? ', which is an end' : ', not an end'}`,
        ...(j < 2 ? [`Guess it is the middle hash: $R_2$, then $H$ and $R_3$, gives ${look[1].end}${ends.includes(look[1].end) ? ', an end' : ', not an end'}`] : []),
        ...(j < 1 ? [`Guess it is the first hash: $R_1$, $H$, $R_2$, $H$, $R_3$ gives ${look[2].end}, an end`] : []),
        `Rebuild that chain from its start ${chains[ci][0]}: ${chains[ci].join(', ')}. $H(${target}) = ${y}$, so the password is ${target}`,
        'Salts defeat this: a table built in advance would need a copy for every salt'], { show: { table: { head: ['Start', 'End'], rows: chains.map((P) => [`${P[0]}`, `${P[3]}`]) } }, data: { c, a } });
    }],
  ]),
  skill('passkeys', 'Passkeys and phishing', '14.5', [
    [1500, 80, (r) => {
      const st = [], [good, evil] = pick(r, SITES), bits = pick(r, [128, 256]);
      st.push(S('With a passkey, the site stores only a public key', 1, 'A database leak gives the attacker nothing to replay or crack.', 'pk'));
      st.push(S('The browser, not the page, writes the origin into what gets signed', 1, 'It reads the origin from its own address bar.', 'origin'));
      st.push(S(`A passkey made for ${good} can sign a login on ${evil} if the user is fooled`, 0, `The authenticator finds keys by RP ID, and it has none for ${evil}.`, ['fooled', good]));
      st.push(S('The authenticator signs SHA-256 of the client data, which includes the challenge and the origin', 1, 'Changing either changes the hash, so the signature no longer fits.', 'hash'));
      st.push(S(`Each login at ${good} signs a fresh ${bits}-bit random challenge`, 1, 'So a recorded login cannot be replayed later.', ['fresh', good, bits]));
      st.push(S('Passkeys still send a shared secret to the server at every login', 0, 'Only a signature travels. The private key never leaves the authenticator.', 'secret'));
      st.push(S('The hashed origin matters because of second-preimage resistance', 1, 'A relay would need client data with another origin and the same hash.', 'second'));
      st.push(S(`A relay at ${evil} can reuse the signature it gets for ${good}`, 0, `The browser would put ${evil} into the client data, so no signature for ${good} comes out.`, ['relay', evil]));
      return tick(r, 'Which of these are true of passkeys (WebAuthn)?', st, { head: 'Claim' });
    }],
    [1800, 140, (r) => {
      const kind = pick(r, [-1, 1, 2, 3]), [good, evil] = pick(r, SITES), bits = pick(r, [128, 192, 256]), sec = int(r, 2, 30);
      return fl(r, `A real-time phishing relay at ${evil} cannot log in to ${good} with the victim's passkey.`, [`Within ${sec} seconds the relay fetches a fresh ${bits}-bit challenge from ${good} and passes it to the victim's browser.`, `The browser writes the origin from its own address bar, https://${evil}, into the client data.`, `The authenticator holds no key for the RP ID ${evil}, so it signs nothing.`, `Even a faulty authenticator's signature covers the hash of client data naming ${evil}, so ${good} rejects it.`, `So the relay cannot hand ${good} a signature it accepts.`], kind,
        { 1: ['The relay\'s page tells the browser which origin to write into the client data.', 'the origin comes from the browser\'s own address bar, not from the page'], 2: ['The authenticator signs, because the challenge it was given is genuine.', 'keys are looked up by RP ID, and a genuine challenge does not unlock a key bound to another site'], 3: [`A faulty authenticator's signature would pass, because ${good} sees only a hash and cannot check the origin.`, 'the site receives the client data itself, hashes it, and reads the origin inside it'] }[kind],
        ['the challenge is a secret, so the relay could never have fetched it from the real site', 'the victim still types a password, and the relay can simply log in with that instead', 'SHA-256 collisions are cheap enough that the relay could choose any origin it likes'], 'Two separate defences: keys scoped to the site, and the origin hashed into the signed data', { kind });
    }],
  ]),
  skill('hash-status', 'Which named hashes are still safe', '14', [
    [1300, 50, (r) => {
      const st = [], [name, n] = pick(r, HASHES), off = pick(r, [0, 0, -n / 4, n / 2]);
      st.push(S('MD5 collisions can be found in seconds', 1, 'Practical MD5 collisions date from 2004.', 'md5'));
      st.push(S('SHA-1 is still fine for signatures on documents others write', 0, 'Chosen-prefix SHA-1 collisions became practical in 2020.', 'sha1'));
      st.push(S('The first public SHA-1 collision took about $2^{63}$ compressions', 1, 'That was the SHAttered attack of 2017, two PDF files.', 'shattered'));
      st.push(S('Preimages of MD5 and SHA-1 are as easy as their collisions', 0, 'Preimage attacks stay near $2^{n}$. Collisions always fall first.', 'pre'));
      st.push(S('In plain software, without special SHA instructions, SHA-512 is often faster per byte than SHA-256 on 64-bit processors', 1, 'Each round works on 64-bit words.', 'fast'));
      st.push(S('BLAKE3 hashes in a tree, so it can run in parallel', 1, 'It uses a Merkle tree inside.', 'blake'));
      st.push(S('SHA-256 is fast, which makes it a good password hash', 0, 'Speed helps the attacker. Passwords need a slow, memory-hard function.', 'pwfast'));
      st.push(S(`${name} gives about $2^{${n / 2 + off}}$ security against collisions`, !off, `Its output has ${n} bits, so the birthday bound is $2^{${n / 2}}$.`, ['col', name, off]));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
  ]),
], lessons: { 'hash-work': '14.1', 'hash-structure': '14' } };

// ---------- Chapter 15
const toyH = (xs, s = 0) => xs.reduce((t, x) => mod(31 * t + x, 251), s);
export const ch15 = { skills: [
  skill('mac-security', 'What a MAC must stop', '15.1', [
    [1450, 70, (r) => {
      const st = [], t = pick(r, [16, 24, 32, 48, 64]), off = pick(r, [0, 0, t / 2]);
      st.push(S('Resending a recorded $(m, t)$ counts as a forgery under EUF-CMA', 0, 'The message is not new. Replay must be stopped by a counter or timestamp inside $m$.', 'replay'));
      st.push(S('A new valid tag on a message already tagged breaks strong unforgeability', 1, 'Strong unforgeability counts any new pair, not only new messages.', 'strong'));
      st.push(S('A MAC also keeps the message secret', 0, 'It is about integrity. A deterministic tag even shows when two messages are equal.', 'secret'));
      st.push(S('Any pseudorandom function with long enough output is a secure MAC', 1, 'A new message gives an output the attacker cannot predict.', 'prf'));
      st.push(S('In the game the attacker may ask for tags on messages of her choice', 1, 'That is the chosen-message part of EUF-CMA.', 'cma'));
      st.push(S(`A ${t}-bit tag can be forged by guessing with chance $2^{-${t - off}}$ a try`, !off, off ? `Each guess must hit one fixed tag: $2^{-${t}}$. The birthday bound does not apply.` : 'Each wrong guess is just rejected, so many tries add up.', ['guess', t, off]));
      st.push(S('A MAC is secure as long as no one can find the key', 0, 'Forging without the key is what must be hard, and a MAC can fail with the key safe.', 'key'));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
    [1600, 80, (r) => {
      const t = 8 * int(r, 3, 20), a = int(r, 10, Math.min(90, t - 2));
      return nums(`A system truncates its tags to ${t} bits. Each try at a forgery is one message sent with a guessed tag. With $2^{${a}}$ tries, the chance of at least one success is at most $2^{-x}$. Give $x$, and $y$ where about $2^y$ tries give an even chance.`, [['x', t - a], ['y', t - 1]], [
        `Each try wins with chance $2^{-${t}}$, so $2^{${a}}$ tries win with chance at most $2^{${a}} \\cdot 2^{-${t}} = 2^{-${t - a}}$`,
        `An even chance needs about $2^{${t}}/2 = 2^{${t - 1}}$ tries`,
        'Unlike a collision search, the birthday bound does not help here: each try must hit one fixed unknown tag']);
    }],
    [1900, 150, (r) => {
      const kind = pick(r, [-1, 1, 3, 4]), t = pick(r, [64, 96, 128, 256]), q = int(r, 10, 60);
      return fl(r, `If $F$ is a pseudorandom function with ${t}-bit outputs, $\\text{MAC}_k(m) = F_k(m)$ is unforgeable.`, [`Given a forger $\\mathcal{A}$ that asks for $2^{${q}}$ tags, build $D$, which runs $\\mathcal{A}$ and answers each query with its own oracle.`, 'When $\\mathcal{A}$ outputs $(m^*, t^*)$ with $m^*$ never queried, $D$ asks its oracle at $m^*$ and says real if the answer is $t^*$.', 'If the oracle is $F_k$, $D$ says real exactly when $\\mathcal{A}$ forges.', `If the oracle is a random function, its value at the new point $m^*$ is uniform and independent of what $\\mathcal{A}$ saw, so $D$ says real with chance $2^{-${t}}$.`, `So $\\mathcal{A}$ forges with chance at most $D$'s advantage plus $2^{-${t}}$.`], kind,
        { 1: ['When $\\mathcal{A}$ outputs $(m^*, t^*)$, $D$ says real if $t^*$ equals one of the tags $\\mathcal{A}$ was given, since that is what a forgery is.', 'a forgery is on a new message, and old tags say nothing about the oracle at $m^*$'], 3: ['If the oracle is a random function, $D$ never says real.', `a random value still equals $t^*$ with chance $2^{-${t}}$`], 4: [`So $\\mathcal{A}$ forges with chance at most $2^{-${t}}$.`, 'that holds for a truly random function, and for $F_k$ the advantage of $D$ must be added'] }[kind],
        ['$D$ holds no key at all, so it has no way to answer the tag queries made by $\\mathcal{A}$', `after $2^{${q}}$ queries the forger has almost surely repeated a message it already asked about`, '$D$ would have to call its own oracle once for every possible message of the whole game'], 'The whole proof is one idea: an unqueried point of a random function cannot be predicted', { kind, t, q });
    }],
  ]),
  skill('cbc-mac-fixes', 'Mending CBC-MAC', '15.1', [
    [1500, 70, (r) => {
      const st = [], m = int(r, 0, 65535), t = int(r, 0, 65535), wrong = r() < 0.5, x = wrong ? m ^ t ^ (1 << int(r, 0, 15)) : m ^ t, h4 = (v) => hx(v, 4);
      st.push(S('Raw CBC-MAC is secure for messages of one fixed length', 1, 'The splice needs a message longer than one already tagged.', 'fixed'));
      st.push(S('Putting the block count first fixes CBC-MAC for messages of any length', 1, 'A tag on a short message can no longer pose as the chaining value of a longer one.', 'prepend'));
      st.push(S('EMAC encrypts the raw CBC-MAC once more under a second key', 1, 'The chaining value of the last block is then never shown.', 'emac'));
      st.push(S('A random IV, sent with the tag, makes CBC-MAC safer', 0, 'Eve can change the first block and the IV together and keep the tag.', 'iv'));
      st.push(S('CMAC is a standard repaired form of CBC-MAC', 1, 'It masks the last block with keys derived from the main key.', 'cmac'));
      st.push(S(`Raw CBC-MAC gave the one-block message ${h4(m)} the tag ${h4(t)}, so ${h4(m)} ${h4(x)} has the tag ${h4(t)}`, !wrong, wrong ? `The second block must be $m \\oplus t$ = ${h4(m ^ t)}.` : `${h4(m)} ⊕ ${h4(t)} = ${h4(x)} feeds ${h4(m)} into the cipher again.`, ['splice', m, t, x]));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
    [1700, 110, (r) => {
      const w = () => int(r, 0, 65535), IV = w(), m1 = w(), n1 = w(), rest = range(int(r, 0, 2), w), IV2 = IV ^ m1 ^ n1, h4 = (x) => hx(x, 4); if (m1 === n1) return null;
      return text(`A careless CBC-MAC starts from a random IV and sends it with the tag: $t = E_k(\\cdots E_k(\\text{IV} \\oplus m_1) \\cdots)$. Blocks are 16 bits. Eve saw IV ${h4(IV)} with the message ${[m1, ...rest].map(h4).join(' ')} and its tag. She wants the same tag on a message whose first block is ${h4(n1)}${rest.length ? ', the rest unchanged' : ''}. Which IV does she send?`, h4(IV2), 'four hex digits, like 03AF', [
        `Only $\\text{IV} \\oplus m_1$ enters the cipher, so keep it: ${h4(IV)} ⊕ ${h4(m1)} = ${h4(IV ^ m1)}`,
        `New IV: ${h4(IV ^ m1)} ⊕ ${h4(n1)} = ${h4(IV2)}`,
        'Every later step is unchanged, so the tag still verifies. A MAC must start from a fixed IV'], { data: { IV, m1, n1 } });
    }],
  ]),
  skill('keyed-hashes', null, '15.2', [
    [1650, 110, (r) => {
      const x1 = int(r, 0, 250), x2 = int(r, 0, 250), y1 = int(r, 0, 250), y2 = mod(31 * (x1 - y1) + x2, 251), k = range(int(r, 1, 3), () => int(r, 1, 250)), t = toyH([x1, x2, ...k, 128]); if (y1 === x1 || y2 < 5) return null;
      return nums(`A toy hash starts at $s = 0$ and replaces $s$ by $31s + x \\bmod 251$ for each byte $x$. A server tags $m$ with $H(m \\| k \\| 128)$, the key last and the byte 128 as padding. The message ${x1}, ${x2} has tag ${t}. Eve wants a valid tag on a two-byte message that starts with ${y1}. Which second byte works, and what is its tag?`, [['Second byte', y2], ['Tag', t]], [
        `After the message, the state is $31 \\cdot ${x1} + ${x2} \\bmod 251 = ${toyH([x1, x2])}$`,
        `She needs $31 \\cdot ${y1} + y \\equiv ${toyH([x1, x2])}$, so $y = ${y2}$`,
        `The key and padding then act on the same state, so the tag is the same, ${t}. She never needed $k$`,
        'Putting the key last stops length extension, but any offline collision of the unkeyed hash becomes a forgery. HMAC removes both'], { data: { x1, x2, y1 } });
    }],
  ]),
  skill('hmac-design', 'Why HMAC is built as it is', '15.2', [
    [1500, 70, (r) => {
      const st = [], [name, , B] = pick(r, HASHES.filter((x) => x[0].startsWith('SHA-'))), offB = pick(r, [0, 0, B / 2]), pv = pick(r, [0x36, 0x36, 0x5c, 0x63]), qv = pick(r, [0x5c, 0x5c, 0x36, 0x3a]);
      st.push(S('HMAC computes $H((k_0 \\oplus \\text{opad}) \\| H((k_0 \\oplus \\text{ipad}) \\| m))$', 1, 'An inner keyed hash of the message, then an outer keyed hash of that.', 'formula'));
      st.push(S('ipad and opad differ in four of their eight bits', 1, '36 is 00110110 and 5C is 01011100.', 'bits'));
      st.push(S('An attacker can extend an HMAC tag as she extends $H(k \\| m)$', 0, 'The inner digest she would resume from is never shown.', 'ext'));
      st.push(S('A key longer than one block is first hashed down', 1, 'Then it is padded with zeros to the block size, giving $k_0$.', 'long'));
      st.push(S('Using one pad for both calls is just as good', 0, 'The two calls should behave as independent keys. With equal keyed blocks they no longer do.', 'onepad'));
      st.push(S(`For HMAC-${name}, the block size $B$ is ${B + offB} bytes`, !offB, `${name} works on ${B}-byte blocks.`, ['B', name, offB]));
      st.push(S(`ipad is the byte ${hx(pv)} repeated $B$ times`, pv === 0x36, 'ipad is 36 repeated, and opad is 5C repeated.', ['ipad', pv]));
      st.push(S(`opad is the byte ${hx(qv)} repeated $B$ times`, qv === 0x5c, 'opad is 5C repeated, and ipad is 36 repeated.', ['opad', qv]));
      return tick(r, 'Which of these are true of HMAC?', st, { head: 'Claim' });
    }],
  ]),
  skill('mac-and-encrypt', 'Encrypt, then MAC', '15.3', [
    [1450, 70, (r) => {
      const st = [], y1 = pick(r, [2002, 2002, 2005]), y2 = pick(r, [2013, 2013, 2009]);
      st.push(S('Encrypt-then-MAC checks the tag before decrypting anything', 1, 'A forged ciphertext is thrown out unread.', 'etm'));
      st.push(S(`MAC-then-encrypt with CBC let Vaudenay build a padding oracle in ${y1}`, y1 === 2002, 'Vaudenay\'s error-code oracle was 2002.', ['vau', y1]));
      st.push(S(`Lucky 13, a timing attack on MAC-then-encrypt in TLS, came in ${y2}`, y2 === 2013, 'AlFardan and Paterson published Lucky 13 in 2013.', ['lucky', y2]));
      st.push(S('Encrypt-and-MAC shows when two messages are equal', 1, 'The tag is computed on the plaintext and sent in the clear; equal messages give equal tags.', 'eam'));
      st.push(S('With Encrypt-then-MAC one key can safely serve both cipher and MAC', 0, 'The proof needs independent keys; derive two from one master key.', 'onekey'));
      st.push(S('Encrypt-then-MAC should cover the IV or nonce as well as the ciphertext', 1, 'Otherwise the IV can be changed and the first block altered.', 'iv'));
      st.push(S('MAC-then-encrypt hides the tag, so it is the safest order', 0, 'The receiver must decrypt and unpad before it can check, and that is where errors leak.', 'hide'));
      const tb = pick(r, [64, 96, 128]), tw = pick(r, [0, 0, tb / 2]);
      st.push(S(`With a ${tb}-bit tag, a random forgery against Encrypt-then-MAC gets past the check with chance about $2^{-${tb - tw}}$`, !tw, `The tag must be guessed outright: $2^{-${tb}}$.`, ['tag', tb, tw]));
      return tick(r, 'Which of these are true?', st, { head: 'Claim' });
    }],
    [1650, 90, (r) => {
      const n = int(r, 6, 9), k = int(r, 2, n - 2), msgs = range(n, (i) => (i < k ? i : int(r, 0, k - 1))), order = shuffle(r, msgs), tag = range(k, () => int(r, 0, 65535)), C = order.map(() => int(r, 0, 65535));
      if (new Set(tag).size < k) return null; const groups = range(k, (m) => order.filter((x) => x === m).length), big = Math.max(...groups);
      return nums(`A system uses Encrypt-and-MAC: it sends $\\text{Enc}(m)$ with random IVs, and a deterministic tag on $m$ itself. An eavesdropper records the ${n} pairs in the table. How many different messages were sent, and how many times was the most frequent one sent?`, [['Messages', k], ['Most frequent', big]], [
        'The ciphertexts all differ, as they should with random IVs, but the tags are computed on the plaintext',
        `Equal tags mean equal messages: ${k} different tags`,
        `The commonest tag appears ${big} times`,
        'No key was needed. Encrypt-then-MAC tags the ciphertext instead, which is fresh every time'], { show: { table: { head: ['', 'Ciphertext', 'Tag'], rows: order.map((m, i) => [`${i + 1}`, hx(C[i], 4), hx(tag[m], 4)]) } } });
    }],
    [1950, 160, (r) => {
      const kind = pick(r, [-1, -1, 0, 1, 2, 3, 4]), q = int(r, 10, 80), t = pick(r, [96, 112, 128, 160, 256]);
      const kb = pick(r, [128, 192, 256]);
      return fl(r, `Encrypt-then-MAC with ${kb}-bit keys is secure against chosen-ciphertext attacks if the cipher is CPA secure and the MAC is strongly unforgeable.`, ['A ciphertext the attacker submits but did not get from the encryption oracle is a pair $(c, t)$ never returned before.', 'Strong unforgeability says no new pair $(c, t)$ verifies, not even a new tag on an old $c$.', `So her $2^{${q}}$ decryption queries are all rejected, but for a chance of about $2^{${q}} \\cdot 2^{-${t}}$, unless they repeat ciphertexts she was given.`, 'Encryption and MAC use independent keys, so the reduction can run the MAC itself without touching the cipher key.', 'So the decryption oracle can be answered without the key, and the attacker is no better than a chosen-plaintext attacker.'], kind,
        { 0: ['A ciphertext the attacker submits but did not get from the encryption oracle is a pair $(c, t)$ whose $c$ was never returned before.', 'a new pair may keep an old $c$ and change only its tag $t$'],
          1: ['Unforgeability says no tag verifies on a new $c$, and that covers every new pair.', 'a new tag on an old $c$ is a new pair that plain unforgeability allows, and the oracle would decrypt it'],
          2: [`So her $2^{${q}}$ decryption queries are all rejected, but for a chance of about $2^{-${t}}$ in all, unless they repeat ciphertexts she was given.`, `each of the $2^{${q}}$ queries has its own chance of $2^{-${t}}$, so together about $2^{${q} - ${t}}$`],
          4: ['So the decryption oracle can be answered without either key, and the scheme is secure even when the cipher is not CPA secure.', 'what is left is a chosen-plaintext attack, and only CPA security of the cipher stops that'], 3: ['One key may serve both, since the MAC only ever sees ciphertexts.', 'the reduction must hold the MAC key while the cipher key stays hidden, so the keys must be independent'] }[kind],
        ['the attacker can always replay a ciphertext that she got from the encryption oracle earlier, and that one decrypts', 'chosen-plaintext security says nothing at all about the ciphertexts that the attacker goes on to make herself', 'the decryption oracle must also reveal why each rejected pair failed, and those reasons leak the MAC key'], 'The MAC turns the decryption oracle into one that only ever says reject', { kind, q, t });
    }],
  ]),
  skill('tag-timing', 'Comparing tags in constant time', '15.4', [
    [1400, 60, (r) => {
      const L = int(r, 8, 64), s = pick(r, [1, 5, 10, 20, 50, 100, 200, 500, 1000]), hexs = r() < 0.4, units = hexs ? 2 * L : L, vals = hexs ? 16 : 256;
      return nums(`A server checks a ${L}-byte tag ${hexs ? `as a string of ${2 * L} hex digits, ` : ''}with a comparison that stops at the first wrong ${hexs ? 'digit' : 'byte'}. Eve finds the tag one ${hexs ? 'digit' : 'byte'} at a time, trying all ${vals} values for each and timing each try ${s} time${s === 1 ? '' : 's'}. How many candidates does she test, and how many requests does she send?`, [['Candidates', vals * units], ['Requests', vals * units * s]], [
        `${vals} values for each of ${units} ${hexs ? 'digits' : 'bytes'}: $${vals} \\times ${units} = ${vals * units}$`,
        `Each timed ${s} time${s === 1 ? '' : 's'}: ${vals * units * s} requests`,
        `Against $2^{${8 * L}}$ for blind guessing. The MAC itself was never weak; the comparison was`]);
    }],
    [1600, 70, (r) => {
      const st = [], L = pick(r, [16, 20, 32, 48, 64]);
      st.push(S(`Comparing ${L}-byte tags with == on byte strings`, 0, `It stops at the first difference, so its time shows how much matched: about $256 \\times ${L}$ timed tries find the tag.`, ['eq', L]));
      st.push(S('A loop that returns False at the first unequal byte', 0, 'That is the same early exit, written out.', 'loop'));
      st.push(S('A loop that ORs together every $x_i \\oplus y_i$ and tests the total at the end', 1, 'It touches every byte whatever they hold.', 'or'));
      st.push(S('hmac.compare_digest(x, y) in Python', 1, 'It is written to take time that depends only on the length.', 'lib'));
      st.push(S('An early-exit compare followed by a random sleep', 0, 'Averaging many samples removes random noise.', 'sleep'));
      st.push(S('A constant-time loop that first returns False if the lengths differ', 1, 'The tag length is public anyway.', 'len'));
      st.push(S('Comparing $\\text{HMAC}_{k\'}(x)$ with $\\text{HMAC}_{k\'}(y)$ by ==, for a fresh random key $k\'$', 1, 'The early exit now depends on random-looking values the attacker cannot steer.', 'double'));
      return tick(r, 'Which ways of checking a tag leak nothing about where it differs?', st, { head: 'Check' });
    }],
  ]),
], lessons: { 'cbc-mac': '15.1' } };
