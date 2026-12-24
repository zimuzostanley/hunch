// Chapter 1 of the full subject: how many keys a crowd needs, and which changes to a secure scheme keep it secure.
import { S, choose, int, nums, num, pick, range, round, sample, shuffle, skill, tick } from './lib.js';

const ALG = ['AES-GCM', 'ChaCha20-Poly1305'];
/** Changes to a chosen-plaintext secure scheme Enc. k names the change for the test. */
export const CHANGES = (r) => { const j = int(r, 1, 128), w = 8 * int(r, 1, 16), h = pick(r, ['SHA-256', 'SHA-3', 'BLAKE2']), n = int(r, 2, 9); return [
  S(`$\\mathrm{Enc}(m)$, then bit ${j} of $m$`, 0, `Submit two messages that differ in bit ${j}: the clear bit names the one encrypted.`, 'bit'),
  S(`$\\mathrm{Enc}(m)$, then ${h}$(m)$`, 0, `The hash has no key. The attacker hashes $m_0$ and $m_1$ itself and compares.`, 'hash'),
  S(`$\\mathrm{Enc}(m)$, then a deterministic $\\mathrm{MAC}(m)$ under a second key`, 0, 'Equal messages get equal tags. One query for $m_1$ reveals its tag.', 'macm'),
  S(`$\\mathrm{Enc}(m)$, then $\\mathrm{MAC}(c)$ of that ciphertext $c$ under a second key`, 1, 'The tag is computed from $c$ and an independent key, so it says nothing that $c$ did not.', 'macc'),
  S(`$\\mathrm{Enc}(m)$, then the length of $m$`, 1, 'The game only allows messages of equal length, so the length separates nothing.', 'len'),
  S(`$\\mathrm{Enc}(m)$, then ${n} fresh random bytes`, 1, 'Bytes chosen independently of $m$ carry no news about it.', 'rnd'),
  S(`$r$ fresh and random: send $r \\oplus m$ and $\\mathrm{Enc}(r)$`, 1, '$\\mathrm{Enc}$ hides $r$, and a hidden fresh $r$ is a one-time pad for $m$.', 'pad'),
  S(`$r$ random but fixed for ${n * 10} messages: send $r \\oplus m$ and $\\mathrm{Enc}(r)$`, 0, 'The first part repeats when the message repeats, and one known message reveals $r$.', 'padfix'),
  S(`$r$ fresh and random: send $r$ and $\\mathrm{Enc}(r \\oplus m)$`, 1, 'For any $r$ the two candidates $r \\oplus m_0$ and $r \\oplus m_1$ are equally long messages, which $\\mathrm{Enc}$ hides.', 'mask'),
  S('$\\mathrm{Enc}(m)$, with its random input replaced by a hash of $m$', 0, 'Now the scheme is deterministic: the same message gives the same ciphertext, so one query wins.', 'derand'),
  S('$\\mathrm{Enc}(m)$ written backwards, last bit first', 1, 'A public reversible rearrangement can be done or undone by anyone, so it neither adds nor removes anything.', 'rev'),
  S(`$m$ compressed, then $\\mathrm{Enc}$`, 0, 'Two messages of equal length can compress to different lengths, and the ciphertext length shows which.', 'zip'),
  S('$\\mathrm{Enc}(\\mathrm{Enc}(m))$ under one key', 1, 'An attacker on the inner scheme could apply the outer layer with its own oracle, so breaking this breaks $\\mathrm{Enc}$.', 'twice'),
  S('$\\mathrm{Enc}(m)$, then 1 if $m$ equals the previous message and 0 if not', 0, 'Send $m_1$ first: the flag on the challenge says whether it was encrypted again.', 'flag'),
  S(`$\\mathrm{Enc}(m)$, then the number of messages sent so far`, 1, 'The attacker already knows how many there were.', 'count'),
  S(`$\\mathrm{Enc}(m)$, then the sum of the bytes of $m$ mod ${w}`, 0, 'Choose two messages whose sums differ: anyone can compute the sum.', 'sum'),
]; };

/** What a reduction can put beside the challenge when it holds the oracle but neither the key nor the bit. */
export const EXTRAS = (r) => { const j = int(r, 1, 256), z = pick(r, ['0', '1', '0...0', '1...1', 'START', 'the date', 'the sender\'s name']), h = pick(r, ['SHA-256', 'SHA-3']); return [
  S('$\\mathrm{MAC}_{k_2}(c)$ for an independent key $k_2$', 1, '$B$ draws $k_2$ itself and tags $c^*$.', 'own'),
  S('$\\mathrm{MAC}_{k}(c)$ for the same key $k$', 0, 'This needs $k$, and no oracle for $\\mathrm{MAC}_k$ is on offer.', 'samemac'),
  S(`$\\mathrm{Enc}_k(${/^[01.]+$/.test(z) ? z : `\\text{${z}}`})$`, 1, 'A known plaintext: ask the oracle.', 'const'),
  S('$\\mathrm{Enc}_k(c)$, the ciphertext encrypted again', 1, '$B$ knows $c^*$, so it may send it to the encryption oracle.', 'nest'),
  S('$\\mathrm{Enc}_k(k)$', 0, 'The plaintext is the key, which $B$ does not have. Ordinary security says nothing about encrypting the key itself.', 'cycle'),
  S(`bit ${j} of $k$`, 0, '$B$ has no key to read it from.', 'kbit'),
  S(`${h}$(c)$`, 1, 'A public function of something $B$ holds.', 'hash'),
  S('a signature on $c$ under an independent signing key', 1, '$B$ makes the signing key itself.', 'sign'),
  S(`bit ${j} of $m$`, 0, 'It would have to know which message is inside $c^*$, and that is what it is trying to find out.', 'mbit'),
  S('$\\mathrm{Enc}_{k_2}(m)$ for an independent key $k_2$', 0, '$B$ has $k_2$, but does not know whether to encrypt $m_0$ or $m_1$. A proof exists, in two steps with a halfway game, not in one.', 'second'),
  S('a second, fresh $\\mathrm{Enc}_k(m)$', 0, 'The oracle needs a plaintext, and $B$ does not know which of the two it should be. A proof needs a halfway game.', 'again'),
  S('the length of $m$', 1, '$m_0$ and $m_1$ have the same length, which $B$ knows.', 'len'),
  S(`${h}$(k)$`, 0, 'The hash is public but its input is not.', 'hk'),
  S('a fresh random string', 1, '$B$ draws one.', 'rnd'),
  S('a public-key encryption of $c$ under the receiver\'s published key', 1, 'Encrypting needs only the public key, and $c^*$ is in hand.', 'pk'),
]; };

export const skills = [
  skill('key-counts', 'How many keys a crowd needs', '1.3', [
    [1150, 45, (r) => {
      const n = int(r, 6, 60), j = int(r, 1, 9);
      return nums(`In a group of ${n} people, every pair shares its own secret key. ${j === 1 ? 'One person joins' : `${j} people join`} and must be able to talk privately with everyone, each other included. How many keys were there, and how many new ones must be delivered?`, [['Before', choose(n, 2)], ['New', choose(n + j, 2) - choose(n, 2)]], [`Each of ${n} people shares a key with ${n - 1} others, and each key is counted twice: ${n} × ${n - 1} ÷ 2 = ${choose(n, 2)}`, j === 1 ? `The newcomer needs a key with each of the ${n} already there` : `Each newcomer needs one with each of the ${n} already there, ${j} × ${n} = ${j * n}, and the newcomers need ${choose(j, 2)} among themselves`, `New: ${choose(n + j, 2) - choose(n, 2)}. Each of them must arrive by some channel that is already secret, which is the problem public-key cryptography removes`]);
    }],
    [1450, 70, (r) => {
      const kind = pick(r, ['steal', 'back', 'mixed']);
      if (kind === 'steal') { const n = int(r, 12, 90), s = int(r, 2, 9); return nums(`${n} laptops share a separate key for every pair. ${s} are stolen, with all the keys on them. How many keys must be thrown away, and how many are untouched?`, [['Thrown away', choose(n, 2) - choose(n - s, 2)], ['Untouched', choose(n - s, 2)]], [`A key is safe when both its ends are among the ${n - s} laptops that were not stolen: ${choose(n - s, 2)}`, `The rest of the ${choose(n, 2)} are exposed: ${choose(n, 2) - choose(n - s, 2)}`, `Adding up ${n - 1} keys for each stolen laptop counts keys between two stolen ones twice`, `With key pairs instead, ${s} published keys would be withdrawn and nobody else's would change`]); }
      if (kind === 'back') { const n = int(r, 11, 90), f = int(r, 2, 5); return num(`A network where every pair of users shares its own key uses ${choose(n, 2)} keys. If the number of users is multiplied by ${f}, how many keys will it need?`, choose(f * n, 2), [`$\\frac{n(n-1)}{2} = ${choose(n, 2)}$ gives $n(n - 1) = ${n * (n - 1)}$, so $n = ${n}$`, `With ${f * n} users: ${f * n} × ${f * n - 1} ÷ 2 = ${choose(f * n, 2)}`, `That is nearly ${f * f} times as many, since the count grows with the square. A public key each would grow only ${f} times`]); }
      const a = int(r, 3, 12), b = int(r, 20, 90); return nums(`${a} servers each serve all of ${b} clients. Clients never talk to each other, but servers do. One design gives every pair that talks its own secret key. The other gives every machine a key pair. How many secret keys, and how many key pairs?`, [['Secret keys', a * b + choose(a, 2)], ['Key pairs', a + b]], [`Server and client pairs: ${a} × ${b} = ${a * b}`, `Server and server pairs: ${a} × ${a - 1} ÷ 2 = ${choose(a, 2)}`, `Total ${a * b + choose(a, 2)} secret keys, against one key pair for each of ${a + b} machines`]);
    }],
    [1650, 90, (r) => {
      const alg = pick(r, ALG), ms = int(r, 2, 12), blk = pick(r, [100, 125, 200, 250]), rate = pick(r, [0.5, 1, 2, 4]), mb = pick(r, [2, 3, 4, 5, 6, 8, 10, 12, 20, 30, 40, 50, 60, 80]), all = mb * 1e6 / blk * ms / 1000, bulk = mb / rate;
      return nums(`One public-key encryption takes ${ms} ms and carries up to ${blk} bytes. ${alg} runs at ${rate} GB/s (1 GB is $10^9$ bytes). A file has ${mb} MB ($10^6$ bytes each). How long does it take with public-key encryption alone, in seconds, and with one public-key step for a 32-byte key and ${alg} for the file, in ms?`, [['Alone, s', all], ['Hybrid, ms', round(ms + bulk, 3)]], [`Alone: ${mb * 1e6 / blk} blocks at ${ms} ms each is ${all} s`, `Hybrid: ${ms} ms once, then $${mb} \\times 10^6 \\div (${rate} \\times 10^9)$ s = ${round(bulk, 3)} ms`, `Total ${round(ms + bulk, 3)} ms. The slow step solves key distribution and the fast one does the work, which is why every deployed protocol is built this way`]);
    }],
  ]),
  skill('modified-schemes', 'Which changes keep a scheme secure', '1.1', [
    [1600, 100, (r) => tick(r, 'Enc is secure against chosen-plaintext attack and uses fresh randomness each time. The ciphertext of $m$ is changed to what is shown. Which changed schemes are still secure in the same game?', shuffle(r, CHANGES(r)), { head: 'What is sent for $m$', words: ['is still secure', 'is broken'] })],
    [1800, 110, (r) => {
      const n = int(r, 2, 4), k = int(r, 3, 12), a = sample(r, range(k - 1, (i) => i + 1), n < k - 1 ? n : k - 1); if (a.length < n) return null; const miss = a.reduce((t, x) => t * (k - x), 1), all = k ** n, bitsAt = sample(r, range(128, (i) => i + 1), n).sort((x, y) => x - y);
      return num(`Enc is secure, but a faulty device also sends some message bits in the clear, each decided independently and afresh for every message. The attacker sees which bits were sent. Its best advantage $2\\,|\\Pr[\\text{win}] - \\tfrac12|$ in one challenge is $x/${all}$. Find $x$.`, all - miss, [`The attacker chooses $m_0$ and $m_1$ to differ in every one of these ${n} bits, so any single clear bit settles the game`, `No bit is shown with probability $${a.map((x) => `\\tfrac{${k - x}}{${k}}`).join(' \\cdot ')} = \\tfrac{${miss}}{${all}}$, and then it can only guess`, `$\\Pr[\\text{win}] = (1 - q) + \\tfrac{q}{2}$ with $q = \\tfrac{${miss}}{${all}}$, so the advantage is $1 - q = \\tfrac{${all - miss}}{${all}}$`, 'Adding the probabilities would count the cases where two bits show twice. The advantage is exactly the chance that something decisive leaks'], { show: { table: { head: ['Bit of $m$', 'Chance it is sent'], rows: bitsAt.map((b, i) => [String(b), `${a[i]}/${k}`]) } } });
    }],
    [2000, 140, (r) => tick(r, '$B$ plays the game against $\\mathrm{Enc}_k$: it has the encryption oracle and a challenge $c^* = \\mathrm{Enc}_k(m_b)$, but not $k$ or $b$. To use an attacker on the scheme that sends $c = \\mathrm{Enc}_k(m)$ and $X$, it must put the right $X$ beside $c^*$. For which $X$ can it do so directly?', shuffle(r, EXTRAS(r)), { head: '$X$', words: ['can be supplied', 'cannot'] })],
  ]),
];
export const lessons = { 'which-goals': '1.2', 'ind-game': '1.1', 'attack-models': '1.1', 'ground-rules': '1.2', 'keyspace-time': '1' };
