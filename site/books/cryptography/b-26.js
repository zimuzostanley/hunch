// Chapter 26: WiFi. Keystream reuse in WEP by hand, IV collisions at random and from counters, the toy four-way handshake,
// what one leaked WiFi key opens, which passphrases a day of guessing finds, KRACK's nonce reset, who can test a password offline, and who can do what in a cafe.
import { K, S, fmt, hx, int, inv, mixed, nums, num, pick, pickP, pw, range, sample, shuffle, text, tick } from './b-lib.js';

const hs = (a) => a.map((x) => hx(x)).join(' '), asc = (w) => [...w].map((c) => c.charCodeAt(0));
const KNOWN = ['GET ', 'POST', 'HTTP', 'From', 'SSH-', 'USER', 'EHLO', 'HEAD'], SECRET = ['PIN=', 'pass', 'key=', 'card', 'Bob:', '4929', 'user', 'mail', 'k=9z', 'NHS#', 'acct', 'tok='];

// Toy four-way handshake of the source: prf(K, x) = (Kx + 7) mod 101, PTK = prf(PMK, ANonce + SNonce), KCK = PTK mod 10, MIC = prf(KCK, SNonce).
const prf = (k, x) => (k * x + 7) % 101;

const HAND = [S('Message 1, with the access point’s nonce, carries no MIC', 1, 'No key exists yet, so nothing can be checked.', 'm1'), S('The MIC in message 2 shows the phone could compute the PTK, so it knows the PMK', 1, 'Only a holder of the PMK can make the KCK that MIC needs.', 'm2'),
  S('The MIC in message 3 shows the access point knows the PMK too', 1, 'This is what stops an evil twin that lacks the password.', 'm3'), S('The PMK is sent, encrypted, in message 2', 0, 'Neither side ever sends the PMK; each proves it with a MIC.', 'pmk'),
  S('The group key GTK travels in message 3, encrypted under the KEK', 1, 'The KEK is the part of the PTK kept for wrapping keys.', 'gtk'), S('Two phones on the same network get the same PTK', 0, 'Each handshake has fresh nonces and its own pair of MAC addresses.', 'same'),
  S('Both nonces are sent in the clear', 1, 'Messages 1 and 2 go before any key exists.', 'clear'), S('The passphrase is hashed once with SHA-1 to give the PMK', 0, 'It goes through PBKDF2: 4,096 rounds of HMAC-SHA1, salted with the network name.', 'sha'),
  S('Two networks with the same passphrase but different names get different PMKs', 1, 'The network name is the salt of PBKDF2.', 'salt'), S('Data frames are protected by the KCK', 0, 'The KCK only makes handshake MICs; the TK protects data.', 'kck'),
  S('In a correct implementation, CCMP never repeats a nonce while one TK lasts', 1, 'Its 48-bit packet number counts up on every frame.', 'pn'), S('Flipping bits of a CCMP frame and fixing its checksum works as it did in WEP', 0, 'CCMP uses a keyed MAC; without the key Eve cannot repair it.', 'flip'),
  S('CCMP authenticates the frame’s addresses as well as its contents', 1, 'So a frame cannot be redirected by editing its header.', 'hdr'), S('Once message 2 is recorded, Eve can test a guessed passphrase only by talking to the access point', 0, 'She recomputes PMK, PTK and MIC herself and compares: an offline test.', 'off')];

// What one secret opens in WPA2-Personal. The PTK holds KCK, KEK and TK; the KEK unwraps the GTK in message 3.
const LEAK = { pass: 'the passphrase', pmk: 'the PMK', ptk: 'the PTK of Ben’s first session', tk: 'the TK of Ben’s first session', kck: 'the KCK of Ben’s first session', gtk: 'the group key of the first session' };
const FRAMES = { ben1: 'Ben’s frames in that first session', ben2: 'Ben’s frames in a later session, whose handshake she also recorded', chl: 'Chloe’s frames, whose handshake she recorded', bc: 'broadcast frames sent while that first group key was in use' };
const OPENS = { pass: ['ben1', 'ben2', 'chl', 'bc'], pmk: ['ben1', 'ben2', 'chl', 'bc'], ptk: ['ben1', 'bc'], tk: ['ben1'], kck: [], gtk: ['bc'] };
const leakWhy = (l, f, ok) => {
  if (ok) return { pass: 'The passphrase gives the PMK, and the recorded nonces give each PTK.', pmk: 'The PMK and the recorded nonces give each PTK, and its KEK unwraps the group key.', ptk: f === 'bc' ? 'The PTK’s KEK unwraps the group key in message 3.' : 'The PTK holds the TK of that session.', tk: 'The TK is the key of that session’s data.', gtk: 'Broadcast frames are sealed under the group key.' }[l];
  return { ptk: 'Another session has other nonces, so another PTK.', tk: f === 'bc' ? 'Broadcasts use the group key, wrapped under the KEK, not the TK.' : 'Another session has another TK.', kck: 'The KCK only makes handshake MICs; it seals no data.', gtk: 'Unicast frames use each session’s own TK.' }[l];
};

// Passphrase spaces: log10 of the alphabet, as given in the question.
const SPACE = [['random digits', 1, 'digits'], ['random hexadecimal characters', 1.2, 'hex'], ['random lower-case letters', 1.41, 'lower'], ['random lower-case letters and digits', 1.56, 'alnum'], ['random letters and digits of either case', 1.79, 'mixed'], ['random words from a list of 7,776', 3.89, 'words']];
const PATTERN = [['A word from a 100,000-word dictionary followed by two digits', 7], ['The network name followed by a year from 1900 to 2099', 2.3], ['A word from a 100,000-word dictionary followed by six digits', 11]];

// KRACK: designs of the station, and whether Eve, who can block and replay handshake messages, makes it repeat a nonce.
const STATION = [['Installs the key at the first message 3 and ignores any repeat', 0, 'Nothing resets, so every nonce is new.'], ['Reinstalls the key on a repeated message 3 but keeps its packet number', 0, 'This is the patch: the count goes on, so no nonce comes back.'],
  ['Reinstalls the key on a repeated message 3 and resets its packet number', 1, 'Frames 1, 2, … are sent again under the same key.'], ['Resets its packet number on a repeated message 3, and rejects incoming frames whose number is not above the last one seen', 1, 'Checking what it receives does not stop its own sending from repeating.'],
  ['Resets its packet number on a repeated message 3, on a WPA3-SAE network', 1, 'SAE is followed by the same four-way handshake, with the same flaw.'], ['Resets its packet number on a repeated message 3, with a 63-character random passphrase', 1, 'The attack never needs the passphrase.'],
  ['Installs an all-zero key on a repeated message 3 and resets its packet number', 1, 'The first replay installs the zero key; a second restarts the count under it. And Eve knows that key.'], ['Starts its count at 0 after a full new handshake with fresh nonces', 0, 'Fresh nonces give a fresh PTK, so old numbers do not matter.'],
  ['Reinstalls the group key on a repeated group message, resetting only its count of broadcasts received', 0, 'Eve can replay old broadcasts, but the station repeats no nonce of its own.'], ['Counts its packet number in 48 bits and never resets it while the key lasts', 0, 'No count comes back while the key lasts.'],
  ['Resets its packet number whenever the access point resends message 3, even after real radio loss', 1, 'Eve only has to cause the resend.']];

// What nonce reuse gives Eve, by cipher (the KRACK paper: forgery against TKIP and GCMP, not CCMP).
const CIPH = { ccmp: 'CCMP (AES-CTR with CBC-MAC)', gcmp: 'GCMP (AES-GCM)', tkip: 'TKIP (RC4 with the Michael MIC)' };
const GAIN = [['read a repeated frame whose twin’s plaintext she knows', () => 1, () => 'Same keystream: the two ciphertexts XOR to the two plaintexts.'],
  ['forge new frames that pass the integrity check', (c) => c !== 'ccmp', (c) => ({ ccmp: 'CBC-MAC needs the AES key, which no keystream reveals.', gcmp: 'Two tags under one nonce give an equation for the GHASH key; with it she can tag anything.', tkip: 'Reuse lets her recover the Michael MIC key, and Michael is weak.' })[c]],
  ['learn the passphrase', () => 0, () => 'The passphrase never touches the frames; nothing here leads back to it.'], ['learn the cipher’s key itself', () => 0, () => 'A keystream is the cipher’s output, not its key.'],
  ['read frames whose nonce was never repeated', () => 0, () => 'Those have keystream she has never seen twice.'], ['read the pages carried inside HTTPS', () => 0, () => 'TLS encrypts them end to end, under its own keys.']];

// Who can test a password offline: recordings or replies she can check guesses against with no device answering each guess.
const OFF = [['WPA2-Personal, and Eve records a phone’s handshake', 1, 'Each guess gives a PMK, a PTK and a MIC she compares with message 2.'], ['WPA3-SAE, and Eve records the whole exchange', 0, 'The commit values fit every password; the key needs a Diffie–Hellman secret.'],
  ['WPA3-SAE, and Eve tries passwords by running SAE against the access point', 0, 'That is online guessing: one run, and one chance to be refused, per guess.'], ['WPA3 transition mode: the network also takes WPA2, and Eve’s fake access point offers only WPA2 to a phone', 1, 'The phone answers her message 1 with a WPA2 message 2 and its MIC.'],
  ['The first SAE, with hunting and pecking in MODP group 22, and Eve times the access point’s replies', 1, 'The number of loop rounds depends on the password, so she can rule guesses out offline.'], ['WPA3 with hash-to-element, which maps the password in constant time', 0, 'Time no longer depends on the password.'],
  ['A broken SAE in which each side sends $s = m$ and $E = P^{-m}$, with no $r$', 1, 'For the right $P$, $P^s E = 1$: a test for each guess.'], ['A broken SAE in which each side sends the hash of the password in the clear', 1, 'She hashes each guess and compares.'],
  ['WPA2-Enterprise with EAP-TLS, where each user has a certificate and no password', 0, 'There is no password to guess.'], ['WPA3-SAE, and Eve records the exchange and later steals the session key of one connection', 0, 'That key came from fresh secrets; it fits every password equally.'],
  ['WPA2-Personal with PMF, and Eve waits for a phone to join of its own accord and records it', 1, 'PMF only stops her forcing the handshake; the recorded one is still a test.'], ['WPA3-SAE, where the phone also sends a confirm value, a MAC under the new key, and Eve records it', 0, 'The confirm is keyed by the Diffie–Hellman result she cannot compute.'],
  ['A broken SAE in which the phone sends the password element $P$ itself in the clear', 1, 'She maps each guess to its element and compares.'], ['WPA2-Personal, and Eve asks the access point to start a handshake and gets a PMKID in message 1', 1, 'The PMKID is an HMAC under the PMK of public values: a test, with no phone at all.']];
const PW = ['sunflower', 'marmalade', 'letmein', 'dragonfly', 'pancake', 'hunter2', 'larkspur', 'qwerty12', 'bluebird', 'monkey99'];

// Who can do what on a WiFi network. Each answer is [yes, why].
const NETS = { open: 'an open network', wpa2: 'WPA2-Personal without PMF', pmf: 'WPA2-Personal with PMF (protected management frames)', wpa3: 'WPA3-Personal (SAE)', ent: 'WPA2-Enterprise with EAP-TLS and PMF, where phones check the server’s certificate' };
const ROLE = { out: (n) => (n === 'open' ? 'anyone in radio range' : n === 'ent' ? 'an outsider in radio range without a certificate' : 'an outsider in radio range without the password'), in: (n) => (n === 'ent' ? 'another employee with her own certificate' : 'another customer who knows the password'), late: () => 'an outsider who records everything today and learns the password next month' };
const ACT = { read: 'reads your frames from a recording that includes your handshake', meta: 'sees your phone’s MAC address and the sizes and times of its frames', https: 'reads the pages you load over HTTPS', twin: 'gets your phone to join her fake access point with the same name', deauth: 'knocks your phone off with forged disconnect frames' };
const can = (n, ro, a) => {
  if (a === 'meta') return [1, 'Frame headers and timing are never encrypted.'];
  if (a === 'https') return [0, 'TLS encrypts the pages end to end, whatever the WiFi does.'];
  if (n === 'open') return [1, { read: 'Nothing is encrypted on an open network.', twin: 'There is nothing for her access point to prove.', deauth: 'Management frames carry no MAC.' }[a]];
  if (a === 'deauth') return n === 'wpa2' ? [1, 'Without PMF, management frames carry no MAC.'] : [0, `${n === 'wpa3' ? 'WPA3 makes PMF mandatory, and PMF' : 'PMF'} protects disconnect frames under keys an outsider lacks.`];
  if (n === 'ent') return [0, a === 'read' ? 'Each user’s keys come from their own EAP-TLS run.' : 'She cannot show the server’s certificate.'];
  if (a === 'read') { if (ro === 'out') return [0, 'Every key comes from the password she lacks.']; if (n === 'wpa3') return [0, ro === 'in' ? 'SAE gives each device its own key, by Diffie–Hellman.' : 'SAE keys come from a fresh Diffie–Hellman; the password alone does not rebuild them.']; return [1, 'The password gives the PMK, and the recorded nonces give your PTK.']; }
  return ro === 'in' ? [1, n === 'wpa3' ? 'SAE proves only that she knows the password, and she does.' : 'She knows the password, so her message 3 MIC is right.'] : [0, n === 'wpa3' ? 'She cannot finish SAE without the password.' : 'Without the password she cannot make the message 3 MIC.'];
};
// Disconnect rows are about outsiders only: PMF does not stop insiders, who can work out or hold its keys.
const threats =(nets, roles, acts) => { const out = []; for (const n of nets) for (const ro of roles) for (const a of acts) { if ((n === 'open' || a === 'deauth') && ro !== 'out') continue; if (ro === 'late' && (a !== 'read' || n === 'ent')) continue; const [ok, why] = can(n, ro, a); out.push(S(`On ${NETS[n]}, ${ROLE[ro](n)} ${ACT[a]}`, ok, why, `${n}${ro}${a}`)); } return out; };

export const skills = [
  K('wep', 'Keystream reuse in WEP', '26',
    [1250, 60, (r) => {
      const p1 = asc(pick(r, KNOWN)), w = pick(r, SECRET), p2 = asc(w), ks = range(4, () => int(r, 0, 255)), c1 = p1.map((x, i) => x ^ ks[i]), c2 = p2.map((x, i) => x ^ ks[i]), x = c1.map((v, i) => v ^ c2[i]);
      return text(`Two WEP frames went out under the same IV, so with the same keystream. At the place where the application data starts, the same in both, they read $C_1$ = ${hs(c1)} and $C_2$ = ${hs(c2)} in hex. The first frame’s data begins with ${hs(p1)}, which Eve can guess. What are the first four bytes of the second frame’s data?`, hs(p2), '4 bytes in hex, like 0A 1B 2C 3D',
        ['XOR the two ciphertexts: the keystream cancels', `$C_1 \\oplus C_2$ = ${hs(x)} = $P_1 \\oplus P_2$`, `XOR in $P_1$: ${hs(x)} ⊕ ${hs(p1)} = ${hs(p2)}`, `In ASCII that is “${w}”, read without the key`]);
    }],
    [1350, 80, (r) => {
      const b = pick(r, [16, 18, 20, 22, 24, 26, 28]), c = 2 * int(r, 0, 49) + 1, k = int(r, Math.ceil((b - 10) / 2), Math.floor((b + 10) / 2)), N = c * 2 ** k, e = (N * (N - 1)) / 2 / 2 ** b; if (e < 0.25 || e > 3000 || N < 50) return null;
      return num(`A WEP-like card picks a fresh random ${b}-bit IV for every frame. After $${fmt(N).replace(/,/g, '{,}')} = ${c === 1 ? '' : `${c} \\times `}2^{${k}}$ frames, how many pairs of frames share an IV, on average? Within 3% is accepted.`, e,
        [`There are about $N^2/2$ pairs, and each pair shares an IV with chance $2^{-${b}}$`, `$N^2/2 = ${c * c === 1 ? '' : `${c * c} \\times `}2^{${2 * k - 1}}$`, `Divide by $2^{${b}}$: about ${fmt(e)} pairs`, `The birthday bound: repeats start near $\\sqrt{2^{${b}}} = 2^{${b / 2}}$ frames, far sooner than $2^{${b}}$`], { near: e * 0.03 });
    }],
    [1550, 90, (r) => {
      const D = int(r, 2, 4), n = range(D, () => int(r, 1, 90) * 100 + int(r, 0, 99)); if (new Set(n).size < D) return null;
      const s = [...n].sort((a, b) => a - b); let pairs = 0, prev = 0; const lines = [];
      s.forEach((x, j) => { const m = D - j, add = ((m * (m - 1)) / 2) * (x - prev); if (x > prev && m > 1) lines.push(`IVs ${fmt(prev)} to ${fmt(x - 1)}: used by ${m} laptops, ${(m * (m - 1)) / 2} pair${m === 2 ? '' : 's'} each, ${fmt(add)}`); pairs += add; prev = x; });
      return num(`${D === 2 ? 'Two' : D === 3 ? 'Three' : 'Four'} laptops share one WEP key. Each counts its IV up from 0 at power-up, and since then they have sent ${n.map((x) => `${fmt(x)} frames`).join(', ').replace(/, ([^,]*)$/, ' and $1')}. How many pairs of frames were sent under the same IV, and so the same keystream?`, pairs,
        ['A laptop that has sent $n$ frames has used IVs 0 to $n - 1$', ...lines.slice(0, 3), `In all ${fmt(pairs)} pairs. Counting from 0 on every machine makes reuse certain at once`]);
    }]),

  K('wpa2-handshake', 'The four-way handshake', '26.1',
    [1200, 60, (r) => {
      const pmk = int(r, 2, 100), a = int(r, 1, 60), sn = int(r, 1, 60), x = a + sn, ptk = prf(pmk, x), kck = ptk % 10; if (kck === 0) return null; const mic = prf(kck, sn);
      return nums(`A toy four-way handshake uses $\\operatorname{prf}(K, x) = (Kx + 7) \\bmod 101$. The PMK is ${pmk}, ANonce = ${a} and SNonce = ${sn}. The PTK is $\\operatorname{prf}(\\text{PMK}, \\text{ANonce} + \\text{SNonce})$, the KCK is PTK mod 10, and the MIC of message 2 is $\\operatorname{prf}(\\text{KCK}, \\text{SNonce})$. Find the PTK and the MIC.`, [['PTK', ptk], ['MIC', mic]],
        [`$x = ${a} + ${sn} = ${x}$, and $${pmk} \\times ${x} + 7 = ${pmk * x + 7} \\equiv ${ptk}$`, `KCK $= ${ptk} \\bmod 10 = ${kck}$`, `MIC $= ${kck} \\times ${sn} + 7 = ${kck * sn + 7} \\equiv ${mic}$`, 'The access point does the same sum and compares: the phone proved it holds the PMK without sending it']);
    }],
    [1650, 90, (r) => tick(r, 'About the WPA2-Personal four-way handshake and CCMP, which of these are true?', mixed(r, HAND), { keep: true, words: ['true', 'false'], lead: ['Each MIC proves knowledge of the PMK; the nonces are public; data is sealed under the TK'] })],
    [1900, 150, (r) => {
      const all = []; for (const [l, ld] of Object.entries(LEAK)) for (const [f, fd] of Object.entries(FRAMES)) { const ok = OPENS[l].includes(f); all.push(S(`With ${ld}: ${fd}`, ok, leakWhy(l, f, ok), l + f)); }
      return tick(r, 'Eve recorded a WPA2-Personal network for a week. The PTK splits into KCK, KEK and TK; message 3 carries the group key wrapped under the KEK. Then Eve obtains one secret. Which frames can she read?', mixed(r, all), { keep: true, head: 'What Eve obtains, and the frames', words: ['she can read them', 'she cannot'], lead: ['Follow the derivation: passphrase → PMK → PTK (with the nonces) → KCK, KEK, TK, and the KEK unwraps the group key'] });
    }]),

  K('wifi-threats', 'Who can do what on WiFi', '26.1',
    [1450, 70, (r) => tick(r, 'You are in a cafe on its WiFi. In which rows can the person named do what is said?', mixed(r, threats(['open', 'wpa2', 'wpa3'], ['out', 'in'], ['read', 'meta', 'https', 'twin'])), { keep: true, head: 'Network, person and act', words: ['yes', 'no'], lead: ['Ask which key protects what, and who could compute it'] })],
    [1950, 150, (r) => tick(r, 'Your phone is on the WiFi named in each row. In which rows can the person named do what is said?', mixed(r, threats(['wpa2', 'pmf', 'wpa3', 'ent'], ['out', 'in', 'late'], ['read', 'twin', 'deauth'])), { keep: true, head: 'Network, person and act', words: ['yes', 'no'], lead: ['A shared password protects you from outsiders only; SAE and EAP-TLS give each device its own key; PMF guards management frames'] })]),

  K('krack', 'KRACK: forcing a nonce to repeat', '26.2',
    [1400, 70, (r) => {
      const a = int(r, 2, 40), b = int(r, 2, 40), two = r() < 0.5, c = int(r, 2, 40), d = int(r, 2, 50), ans = Math.min(a, b) + (two ? Math.min(c, Math.max(a, b)) : 0);
      return num(`After the handshake a phone sends ${a} frames, numbered from 1. Eve replays message 3; the phone reinstalls the key and sends ${b} frames, counting from 1 again.${two ? ` Eve replays it once more, and the phone sends ${c} frames from 1.` : ''} The access point sends ${d} frames under its own count, never reset. How many frames reuse a nonce?`, ans,
        ['The nonce holds the sender’s address and its count, so only the phone’s own numbers can repeat', `After the first replay, numbers 1 to ${b} repeat ${Math.min(a, b)} of the ${a} already used`, ...(two ? [`After the second, numbers 1 to ${c} repeat ${Math.min(c, Math.max(a, b))} of the ${Math.max(a, b)} used so far`] : []), `In all ${ans}. The access point’s ${d} frames have its address in the nonce, so they collide with none`]);
    }],
    [1800, 100, (r) => tick(r, 'Eve can block and replay handshake messages. For which station designs can she make the station encrypt two frames under the same key and nonce?', mixed(r, STATION.map(([s, ok, why], i) => S(s, ok, why, String(i)))), { keep: true, head: 'The station', words: ['she can', 'she cannot'], lead: ['A repeat needs the same key with a count that starts again; nothing else matters'] })],
    [2050, 150, (r) => {
      const all = []; for (const [c, cd] of Object.entries(CIPH)) GAIN.forEach(([g, ok, why], i) => all.push(S(`With ${cd}, Eve can ${g}`, ok(c), why(c), c + i)));
      return tick(r, 'KRACK made a station send many frames under nonces it had used before. Which of these does that let Eve do?', mixed(r, all), { keep: true, head: 'Cipher and gain', words: ['she can', 'she cannot'], lead: ['Reuse leaks keystream, never the key. Whether she can also forge depends on how the integrity tag is built'] });
    }]),

  K('sae-offline', 'Who can test a password offline', '26.3',
    [1700, 100, (r) => tick(r, 'In which rows can Eve test guesses at the password offline, with no device answering each guess?', mixed(r, OFF.map(([s, ok, why], i) => S(s, ok, why, String(i)))), { keep: true, head: 'Network and what Eve does', words: ['she can', 'she cannot'], lead: ['Offline guessing needs something public that only the right password reproduces'] })],
    [1950, 150, (r) => {
      const p = pick(r, [23, 47]), q = (p - 1) / 2, sq = [...new Set(range(p - 2, (i) => ((i + 2) * (i + 2)) % p))].filter((x) => x > 1), names = sample(r, PW, 4), els = sample(r, sq, 4), s = int(r, 2, Math.min(9, q - 1)), P = els[0], E = inv(pw(P, s, p), p);
      const lines = names.map((w, i) => `${w}: $${els[i]}^{${s}} \\equiv ${pw(els[i], s, p)}$, and $${pw(els[i], s, p)} \\times ${E} \\equiv ${(pw(els[i], s, p) * E) % p}$`);
      return pickP(r, `A broken SAE leaves out $r$: each side sends $s = m$ and $E = P^{-m} \\bmod ${p}$, in the group of squares mod ${p}, of order ${q}. Eve hears $s = ${s}$ and $E = ${E}$. Her list maps four passwords to elements: ${shuffle(r, names.map((w, i) => `${w} → ${els[i]}`)).join(', ')}. Which password is it?`, names[0], names.slice(1),
        [`With no $r$, $P^s E = P^{m - m} = 1$ for the right $P$ only`, ...lines.slice(0, 4), `Real SAE adds $r$: then $P^s E = P^r$, random to Eve, so no guess is ruled out`]);
    }]),
];

// What a day of guessing reaches, closed with logarithms. The older level that asks for the days stays beside it.
const budget = (r) => {
  const k = int(r, 4, 7), B = k + 5, all = [];
  for (const [d, L, key] of SPACE) for (let n = 2; n <= 16; n++) { const t = n * L; if (Math.abs(t - B) >= 0.3 && Math.abs(t - B) <= 4) all.push(S(`${n} ${d}`, t <= B, `$${n} \\times ${L.toFixed(2)} = ${t.toFixed(2)}$, so $10^{${t.toFixed(2)}}$ candidates, ${t <= B ? 'within' : 'beyond'} $10^{${B}}$.`, key + n)); }
  for (const [d, L] of PATTERN) if (Math.abs(L - B) >= 0.3) all.push(S(d, L <= B, `About $10^{${L}}$ candidates, ${L <= B ? 'within' : 'beyond'} $10^{${B}}$.`, d));
  return tick(r, `Eve captured a WPA2 handshake and tests $10^{${k}}$ passphrases a second for $10^5$ seconds, a little over a day. For which kinds of passphrase can she try every one in that time? Take $\\log_{10}$ of 16, 26, 36, 62 and 7,776 as 1.20, 1.41, 1.56, 1.79 and 3.89.`, mixed(r, all), { keep: true, head: 'Passphrase', words: ['found', 'not found'], lead: [`She tries $10^{${B}}$ in all; $n$ symbols from an alphabet of size $a$ give $10^{n \\log_{10} a}$`] });
};
skills.push(K('wpa', 'Passphrases, handshakes and SAE', '26.1', [1450, 80, budget]));
export const swap = { wpa: { 2000: ([, s, m]) => [1550, s, m] } };
export const lessons = { wpa: '26.1' };
