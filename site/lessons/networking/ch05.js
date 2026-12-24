// Chapter 5: a clock carried by the data, and a division that catches bursts.
import { lesson, slide, dp, upto } from './lib.js';

// ---- 5.1 The receiver's clock. Bit i sits between x = X0 + i*BW and the next.
const X0 = 24, BW = 16, NB = 22, HI = 84, LO = 122;
const pattern = (run) => { const b = [1, 0, ...Array(run).fill(1)]; while (b.length < NB) b.push(b.length % 2 ? 0 : 1); b[2 + run] = 0; return b.slice(0, NB); };
const wave = (bits, manch) => { const pts = []; bits.forEach((b, i) => { const x = X0 + i * BW; if (manch) pts.push([x, b ? LO : HI], [x + BW / 2, b ? LO : HI], [x + BW / 2, b ? HI : LO], [x + BW, b ? HI : LO]); else pts.push([x, b ? HI : LO], [x + BW, b ? HI : LO]); }); return pts; };
/** Sample times in bit units. The receiver's bit time is (1 - e) of the true one; with sync it restarts its count at every edge. */
const samples = (bits, e, sync, manch) => {
  if (manch) return bits.map((_, i) => ({ t: i + 0.5 + 0.25 * (1 - e), bad: false }));
  const edges = sync ? [0, ...upto(NB).filter((i) => i && bits[i] !== bits[i - 1]), NB] : [0, NB], out = [];
  for (let k = 0; k + 1 < edges.length; k++) for (let j = 0; ; j++) { const t = edges[k] + (0.5 + j) * (1 - e); if (t >= edges[k + 1]) break; out.push({ t, bad: j >= edges[k + 1] - edges[k] || Math.floor(t) < edges[k] + j }); }
  return out;
};
lesson('5.1', 'A clock hidden in the data', [
  'The simplest signal holds the line high for a 1 and low for a 0. The receiver reads the level in the middle of each bit.',
  'But it times those readings with its own clock, which is never quite the sender’s. Here it runs 5% fast, and each reading lands a little earlier.',
  'After ten bits it reads one bit twice. From there on, every bit is in the wrong place.',
  'The cure: each edge in the signal shows where a bit begins, so the receiver restarts its count there. Small errors never build up.',
  ['A long run of equal bits has no edges. The count runs free again, and a long enough run still breaks.', 3],
  'Manchester coding puts an edge in the middle of every bit: up for 1, down for 0. No run can starve the clock, but the line changes twice as fast.',
  'Set the run and the clock error. How long a run does the plain signal survive? Then switch the edges on for every bit.',
], [slide('run', 'run of 1s', 1, 18, 12), slide('e', 'clock error', 1, 8, 5, 0.5, (x) => `${dp(x, 1)}%`), slide('m', 'edge in every bit', 0, 1, 0, 1, (x) => (x ? 'yes' : 'no'))], (g, at, v) => {
  const end = at(6), run = end ? v.run : 1 + Math.round(13 * at(4)), e = (end ? v.e : 5) / 100, manch = end ? v.m === 1 : at(5) > 0.4, sync = end || at(3) > 0.5, bits = pattern(run), s = samples(bits, e, sync, manch), shown = end || at(3) > 0 ? s.length : Math.ceil(s.length * (0.45 * at(1) + 0.55 * at(2)));
  bits.forEach((b, i) => g.text(String(b), [X0 + i * BW + BW / 2, 62], { size: 12, c: 'soft', o: at(0), mono: true }));
  g.line(wave(bits, manch), { c: 'blue', w: 2.5, upto: at(0) });
  if (sync && !manch) upto(NB).filter((i) => i && bits[i] !== bits[i - 1]).forEach((i) => g.dot([X0 + i * BW, (HI + LO) / 2], { c: 'yellow', r: 3.5, o: Math.max(at(3), end) }));
  if (manch) bits.forEach((_, i) => g.dot([X0 + i * BW + BW / 2, (HI + LO) / 2], { c: 'yellow', r: 3, o: Math.max(at(5), end) }));
  s.slice(0, shown).forEach((p) => { const x = X0 + p.t * BW; g.line([[x, 136], [x, 158]], { c: p.bad ? 'red' : 'green', w: p.bad ? 3 : 1.5 }); });
  g.text('the receiver reads here', [X0, 176], { size: 12, c: 'soft', align: 'left', o: at(1) }); g.text('edges reset its count', [376, 176], { size: 12, c: 'yellow', align: 'right', o: Math.max(at(3), end) });
  const bad = s.slice(0, shown).some((p) => p.bad), o = Math.max(at(2), end);
  g.text(bad ? 'a bit is read twice' : 'every bit is read once', [200, 222], { size: 15, bold: true, c: bad ? 'red' : 'green', o });
  g.text(manch ? 'two signal changes per bit' : `longest wait for an edge: ${sync ? Math.max(run, 1) : NB} bits`, [200, 246], { size: 12, c: 'soft', o: Math.max(at(4), end) });
  g.text(`safe up to about ${Math.floor(0.5 * (1 - e) / e)} bits at ${dp(e * 100, 1)}%`, [200, 266], { size: 12, c: 'soft', o: manch ? 0 : end });
});

// ---- 5.2 Division by XOR. Fourteen bits across; the generator slides under the leading 1.
const G = [1, 0, 0, 1, 1], MSG = [1, 1, 0, 1, 0, 1, 1, 0, 1, 1], BURST = ['1', '11', '101', '1111', '1001', '11111', '10011'];
const divide = (bits) => { const rows = [[...bits]], lead = []; for (let i = 0; i + G.length <= bits.length; i++) { const cur = rows.at(-1); if (!cur[i]) continue; lead.push(i); rows.push(cur.map((b, j) => (j >= i && j < i + G.length ? b ^ G[j - i] : b))); } return { rows, lead }; };
const CRC = divide([...MSG, 0, 0, 0, 0]).rows.at(-1).slice(-4), CX = (i) => 53 + i * 22;
lesson('5.2', 'A division that catches every short burst', [
  'To protect ten bits, the sender adds four zeros and divides by an agreed pattern, 10011. This division is only XOR: no carries, no borrowing.',
  ['Find the leading 1, put the pattern under it, and XOR. The leading 1 cancels every time. Repeat until only four bits are left.', 5],
  'Those four bits, 1110, are the remainder. The sender puts them where the zeros were.',
  ['Now the whole frame divides exactly. The receiver runs the same division and is left with 0000.', 4],
  ['Noise flips three bits next to each other. The receiver’s remainder is no longer zero, so it throws the frame away.', 3],
  'The remainder depends only on which bits flipped. Slide a burst along the frame, and change its shape. One five-bit shape gets through.',
], [slide('p', 'burst starts at bit', 1, 10, 5), slide('b', 'burst', 0, 6, 2, 1, (i) => BURST[i])], (g, at, v) => {
  const end = at(5), stage = end ? 4 : at(4) > 0 ? 4 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : 1, sent = stage >= 2 ? [...MSG, ...CRC] : [...MSG, 0, 0, 0, 0];
  const shape = end ? BURST[v.b] : '111', pos = Math.min(end ? v.p - 1 : 4, 14 - shape.length), flips = stage === 4 ? [...shape].map((c, i) => (c === '1' ? pos + i : -1)).filter((i) => i >= 0) : [], got = sent.map((b, i) => (flips.includes(i) ? b ^ 1 : b));
  const { rows, lead } = divide(stage === 2 ? [...MSG, 0, 0, 0, 0] : got), prog = end ? 1 : stage === 1 ? at(1) : stage === 2 ? 1 : stage === 3 ? at(3) : at(4), k = Math.min(rows.length - 1, Math.floor(prog * rows.length)), done = k === rows.length - 1, cur = rows[k], rem = cur.slice(-4), zero = rem.every((b) => !b);
  g.text(stage === 1 ? 'message, then four zeros' : stage < 4 ? 'the frame that is sent' : 'the frame that arrives', [200, 26], { size: 12, c: 'soft', o: at(0) });
  got.forEach((b, i) => { const red = flips.includes(i), tail = i >= 10; g.rect(CX(i) - 10, 38, 20, 24, { c: red ? 'red' : tail ? 'green' : 'blue', fill: red ? 0.5 : 0.16, w: 1.5, o: at(0) }); g.text(String(b), [CX(i), 50], { size: 14, mono: true, bold: true, o: at(0) }); });
  if (stage === 2) { const y = 116 - 82 * at(2); g.rect(CX(10) - 13, y, 22 * 3 + 26, 32, { c: 'green', fill: 0, w: 2.5 }); }
  g.text('working', [20, 116], { size: 11, c: 'soft', align: 'left', o: at(0) });
  cur.forEach((b, i) => { const live = !done && i >= lead[k] && i < lead[k] + 5; g.text(String(b), [CX(i), 132], { size: 15, mono: true, bold: live, c: b ? 'ink' : 'soft', o: at(0) }); });
  if (!done) { G.forEach((b, i) => g.text(String(b), [CX(lead[k] + i), 156], { size: 15, mono: true, bold: true, c: 'yellow', o: at(0) })); g.text('XOR', [CX(lead[k]) - 30, 156], { size: 11, c: 'yellow', o: at(0) }); g.line([[CX(lead[k]) - 10, 168], [CX(lead[k] + 4) + 10, 168]], { c: 'yellow', w: 1.5, o: at(0) }); }
  if (done) { g.rect(CX(10) - 12, 118, 22 * 4 + 2, 28, { c: zero ? 'green' : stage === 1 || stage === 2 ? 'green' : 'red', w: 2, fill: 0.12 }); g.text('remainder', [CX(11.5), 162], { size: 12, c: 'soft' }); }
  const verdict = stage < 3 ? '' : !done ? '' : zero ? (flips.length ? 'remainder 0000: the damage is missed' : 'remainder 0000: accept') : `remainder ${rem.join('')}: reject`;
  g.text(verdict, [200, 214], { size: 15, bold: true, c: zero ? (flips.length ? 'red' : 'green') : 'yellow' });
  g.text('a burst shorter than the pattern can never be a multiple of it', [200, 250], { size: 12, c: 'soft', o: end * (shape.length < 5 ? 1 : 0) }); g.text(shape === '10011' ? 'this burst is the pattern itself, so it divides exactly' : shape.length === 5 ? 'five bits is long enough to slip through, but this shape does not' : '', [200, 250], { size: 12, c: shape === '10011' ? 'red' : 'soft', o: end });
});
