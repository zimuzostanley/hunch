// Chapter 2 of the full subject: a crib that closes on itself, and what it says about the plugboard.
import { int, pick, range, sample, shuffle, skill, text } from './lib.js';

const L8 = 'ABCDEFGH';
const pairing = (r, n = 8) => { const a = shuffle(r, range(n)), p = []; for (let i = 0; i < n; i += 2) { p[a[i]] = a[i + 1]; p[a[i + 1]] = a[i]; } return p; };

export const skills = [
  skill('enigma', null, '2.2', [
    [2150, 240, (r) => {
      const R = range(3, () => pairing(r)), P = range(8), s = shuffle(r, range(8)); range(int(r, 1, 3), (i) => { P[s[2 * i]] = s[2 * i + 1]; P[s[2 * i + 1]] = s[2 * i]; });
      const x = int(r, 0, 7), y = P[R[0][P[x]]], z = P[R[1][P[y]]]; if (z === x || P[R[2][P[z]]] !== x) return null;
      const rows = range(8, (p) => { const q = R[0][p], u = R[1][q], back = R[2][u]; let why = ''; if (back !== p) why = 'open'; else { const m = [[x, p], [y, q], [z, u]], clash = m.find(([a, b]) => m.some(([c, d]) => c === b && d !== a || d === b && c !== a || c === a && d !== b)); if (clash) why = 'clash'; } return { p, q, u, back, why }; }), ok = rows.filter((w) => !w.why), closed = rows.filter((w) => w.back === w.p); if (closed.length < 2 || closed.length > 5 || (ok.length === closed.length && r() < 0.6)) return null;
      const N = (i) => L8[i], bad = closed.find((w) => w.why);
      return text(`A toy Enigma has 8 letters. Before and after the rotors, its plugboard swaps some letters in pairs. The table shows rotors and reflector at three positions. A crib says ${N(x)} became ${N(y)} at position 1, ${N(y)} became ${N(z)} at 2, and ${N(z)} became ${N(x)} at 3. Which letters could the plugboard join to ${N(x)}? List ${N(x)} itself if it could be unplugged.`, ok.map((w) => N(w.p)).join(''), 'letters in order, like ACF', [
        `Say the plugboard sends ${N(x)} to $p$. Position 1 then fixes the partner of ${N(y)}, position 2 the partner of ${N(z)}, and position 3 must bring $p$ back`,
        `Run each $p$ through columns 1, 2 and 3: ${rows.map((w) => `${N(w.p)}→${N(w.back)}`).join(', ')}`,
        `The loop closes only for ${closed.map((w) => N(w.p)).join(', ')}`,
        bad ? `Plugs work in pairs, and that removes ${closed.filter((w) => w.why).map((w) => N(w.p)).join(', ')}. With ${N(x)} joined to ${N(bad.p)}, the partners would be ${N(x)}–${N(bad.p)}, ${N(y)}–${N(bad.q)}, ${N(z)}–${N(bad.u)}, which contradict each other` : `The partners that follow for ${N(y)} and ${N(z)} never contradict a pairing, so all of these stay`,
        `Turing's bombe did this electrically. The plugboard has a vast number of settings, but a closed loop tests the rotors with the plugboard almost cancelled out`],
      { show: { table: { head: ['In', 'Position 1', 'Position 2', 'Position 3'], rows: range(8, (i) => [N(i), ...R.map((k) => N(k[i]))]) } } });
    }],
  ]),
];
export const lessons = { vigenere: '2.1', 'index-of-coincidence': '2.1', kasiski: '2.3', enigma: '2.2' };
