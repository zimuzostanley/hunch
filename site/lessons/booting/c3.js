// Chapter 3: storage before an operating system.
import { box, bx, brace, cap, clamp, code, during, dump, film, lane, list, low, mark, mix, range, right, slide, tint, words } from './lib.js';
const L = {}, lesson = film(L);

const REG = [[0x13a00000, 0x200, 'controller'], [0x13a01100, 0x200, 'maker\'s part'], [0x13a04000, 0x3000, 'link']];
lesson(3, 'Registers that are devices', [
  'To the core, a device looks like memory: it has addresses, and you load from them and store to them.',
  'A device tree says where. This one is made up. In `reg`, the first cell is the address and the second is the length.',
  'The first address after the block is the start plus the length: 0x13a00200.',
  'One device may have several blocks. An address belongs to the block that contains it, and the rest is the offset.',
  'A store to such an address does not keep a number. It tells a circuit to do something, such as start a transfer.',
  'Move the address. Which block takes it, and at which offset?',
], [slide('a', 'address', 0, 55, 34, 1, (a) => `…${(a * 0x200).toString(16).padStart(4, '0')}`)], (g, at, v, { hand }) => {
  list(g, ['reg = <0x13a00000 0x200>,', '      <0x13a01100 0x200>,', '      <0x13a04000 0x3000>;'], 40, 34, { h: 26, size: 16, upto: during(at(0), 0.3, 1), pc: hand ? -1 : at(1) > 0 && at(3) <= 0 ? 0 : -1 });
  const X = (a) => 24 + ((a - 0x13a00000) / 0x7000) * 352, o = during(at(0), 0, 0.6); g.line([[24, 170], [376, 170]], { c: 'soft', w: 1, o });
  REG.forEach(([a, n, s], i) => { g.rect(X(a), 150, Math.max(8, X(a + n) - X(a)), 40, { c: ['blue', 'green', 'pink'][i], w: 2, fill: 0.35, o: i ? (hand ? 1 : Math.max(0.25 * o, at(3))) : o }); words(g, s, [30, 88, 300][i], [208, 226, 208][i], { size: 13, align: i < 2 ? 'left' : 'center', o: hand ? 1 : i ? at(3) : o }); });
  if (!hand && at(1) > 0 && at(3) <= 0) { words(g, 'start', 160, 118, { c: 'yellow', o: at(1) }); words(g, 'length', 262, 118, { c: 'yellow', o: at(1) }); } if (!hand && at(2) > 0 && at(3) <= 0) code(g, '0x13a00000 + 0x200 = 0x13a00200', 200, 252, { size: 15, c: 'yellow', o: at(2) });
  const A = hand ? 0x13a00000 + v.a * 0x200 : at(3) > 0 ? mix(0x13a00000, 0x13a05800, at(3)) : 0; if (A) { const h = REG.findIndex(([a, n]) => A >= a && A < a + n), i = h; g.arrow([X(A), 128], [X(A), 148], { c: 'yellow' }); if (hand || at(3) > 0.99) cap(g, i < 0 ? `${low(Math.round(A))}: no device answers here` : `block ${i}, offset ${low(Math.round(A) - REG[i][0])}`, 1, i < 0 ? 'red' : 'yellow', 256, 17); if (!hand && at(4) > 0) words(g, 'store: "start"', X(A), 118 - 10 * at(4), { c: 'yellow', o: at(4) }); }
});

lesson('3.1', 'Time to the first useful byte', [
  'Reading a loader has three parts: starting the link, waiting for the first answer, and the bytes themselves.',
  'Here the link needs 20 ms, the first answer 5 ms, and 8 MB at 800 MB per second need 10 ms more.',
  'A link twice as fast halves only the last part. The whole goes from 35 to 30 ms.',
  'Now many small reads. If each tells you where the next one is, every wait has to be paid.',
  'If all the places are known, ask at once. The waits overlap, and only the answers queue up.',
  'Choose the speed and the size. When does speed matter?',
], [slide('m', 'megabytes', 1, 24, 8), slide('b', 'MB per ms', 0.4, 3.2, 0.8, 0.4)], (g, at, v, { on, hand }) => {
  const X = (t) => 70 + t * 5.4, one = (y, tr, o, T) => lane(g, '', y, [[0, 20, 'link', 'soft'], [20, 25, '', 'yellow'], [25, 25 + tr, tr > 7 ? 'bytes' : '', 'green']], X, T, { h: 34, o, size: 13 });
  if (hand) { const tr = v.m / v.b, s = 25 + tr; one(90, Math.min(tr, 35), 1); words(g, 'link', 60, 107, { o: 0 }); code(g, `20 + 5 + ${Math.round(tr * 10) / 10} = ${Math.round(s * 10) / 10} ms`, 200, 170, { size: 18, c: 'yellow' }); words(g, `${Math.round((100 * tr) / s)}% of the time is transfer`, 200, 206, { size: 16 }); if (tr > 35) words(g, 'the green bar goes on to the right', 200, 60, { size: 13 }); return; }
  const a = on(0, 3); one(70, 10, a, at(1) > 0 ? 99 : 36 * at(0)); if (at(1) > 0) { code(g, '20', X(10), 124, { size: 14, o: a * at(1) }); code(g, '5', X(22.5), 124, { size: 14, c: 'yellow', o: a * during(at(1), 0.3, 1) }); code(g, '10 ms', X(31), 124, { size: 14, c: 'green', o: a * during(at(1), 0.6, 1) }); }
  if (at(2) > 0) { one(160, 5, on(2, 3), 31 * at(2)); words(g, '35 ms', X(35) + 28, 87, { o: on(2, 3) }); words(g, '30 ms', X(30) + 28, 177, { o: on(2, 3), c: 'yellow' }); }
  const Q = (y, dep, o, T) => range(4).forEach((i) => { const s = dep ? i * 13 : 0, w = 9, d = dep ? s + w : w + i * 4; lane(g, '', y + i * 22, [[s, s + w, '', 'yellow'], [d, d + 4, '', 'green']], X, T, { h: 17, o }); if (!dep && i) g.line([[X(w), y + i * 22 + 8], [X(d), y + i * 22 + 8]], { c: 'yellow', w: 1, dash: true, o: o * (T > d ? 1 : 0) }); });
  if (at(3) > 0) { Q(20, 1, on(3, 5), 54 * at(3)); words(g, 'one after another: 4 waits', 200, 122, { o: on(3, 5) }); } if (at(4) > 0) { Q(150, 0, on(4, 5), 54 * at(4)); words(g, 'asked together: 1 wait', 200, 252, { o: on(4, 5), c: 'yellow' }); }
});

lesson('3.2', 'Units, blocks and the boot unit', [
  'A phone\'s storage is several drives in one. Each is called a logical unit, and counts its own blocks from 0.',
  'So "block 1" means nothing until you name the unit. All three have one.',
  'Two small units are for booting. A setting in the storage itself says which of the two is active.',
  'ROM reads its first loader from the active one. It needs no partition table for that.',
  'Android\'s slots a and b are something else: names of partitions in the large unit, chosen by software later.',
  'Change the setting and the slot. They are independent: which loaders run?',
], [slide('b', 'boot unit', 0, 1, 0, 1, (i) => 'AB'[i]), slide('s', 'slot', 0, 1, 1, 1, (i) => 'ab'[i])], (g, at, v, { hand }) => {
  const N = ['boot unit A', 'boot unit B', 'unit 0'], b = hand ? v.b : at(2) > 0 ? Math.round(1 - during(at(2), 0.4, 0.6)) : -1, w = 34;
  range(3).forEach((u) => { const y = 30 + u * 62, o = during(at(0), u / 5, u / 5 + 0.5); words(g, N[u], 86, y + 15, { ...right, o, c: b === u ? 'green' : 'soft' }); range(8).forEach((i) => box(g, String(i), 96 + i * w, y, w - 3, 30, { size: 13, c: u === b ? 'green' : at(1) > 0 && at(2) <= 0 && i === 1 ? 'yellow' : 'soft', fill: at(1) > 0 && at(2) <= 0 && i === 1 ? 0.5 * at(1) : 0.15, o })); });
  if (at(3) > 0) { const y = 30 + b * 62; brace(g, 96 + w, 96 + 8 * w - 3, y + 32, 'first loader', { c: 'green', o: at(3), size: 13 }); g.arrow([12, 268], [12, mix(268, y + 15, at(3))], { c: 'green', w: 2 }); words(g, 'ROM', 24, 280, { size: 13, c: 'green', o: at(3) }); }
  if (at(4) > 0) { const s = hand ? v.s : 1; ['loader_a', 'loader_b'].forEach((n, i) => brace(g, 96 + (2 + 3 * i) * w, 96 + (5 + 3 * i) * w - 3, 188, n, { c: i === s ? 'yellow' : 'soft', o: at(4), size: 13 })); cap(g, `${N[b]}, then ${['loader_a', 'loader_b'][s]}`, at(4), 'yellow', 246, 17); }
});

const ENT = [...range(16).map(() => 0), ...range(16).map((i) => (i * 37 + 91) % 256), 0, 0x48, 0, 0, 0, 0, 0, 0, 0xff, 0x57, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...[...'boot_a'].flatMap((c) => [c.charCodeAt(0), 0]), 0, 0, 0, 0];
lesson('3.3', 'A partition entry in a dump', [
  'A partition table is a list of entries, 128 bytes each. Here is the useful part of one, from +0x20 on.',
  'Eight bytes hold the first block, lowest byte first: `00 48` and zeros is 0x4800.',
  'The next eight hold the last block: 0x57ff. That block still belongs to the partition.',
  'So its size is last − first + 1 = 0x1000 blocks. With 4 KiB blocks that is 16 MiB.',
  'After eight bytes of flags comes the name. Every character takes two bytes, so there is a zero after each letter.',
  'Pick a field and find its bytes.',
], [slide('f', 'field', 0, 3, 3, 1, (i) => ['first', 'last', 'flags', 'name'][i])], (g, at, v, { hand }) => {
  const S = [[0, 8, 'yellow'], [8, 16, 'green'], [16, 24, 'pink'], [24, 36, 'blue']], f = hand ? [S[v.f]] : [[0, 1], [1, 1], [2, 4]].length && [S[0], S[1], S[3]].filter((_, i) => at([1, 2, 4][i]) > 0.4), D = dump(g, ENT.slice(32, 72), 30, 50, { size: 15, gap: 32, at: 0x2020, hi: tint(f), row: (r) => during(at(0), r / 8, r / 8 + 0.4) }); void D;
  const s = hand ? ['first block: 0x4800', 'last block: 0x57ff, still inside', 'flags: nothing set', 'name: boot_a'][v.f] : at(4) > 0 ? 'name: boot_a' : at(3) > 0 ? '0x57ff − 0x4800 + 1 = 0x1000' : at(2) > 0 ? 'last block: 0x57ff' : at(1) > 0 ? 'first block: 0x4800' : '', i = [4, 3, 2, 1].find((k) => at(k) > 0) ?? 0; code(g, s, 200, 236, { size: 17, c: 'yellow', o: hand ? 1 : during(at(i), 0.3, 1) }); if (!hand && at(3) > 0 && at(4) <= 0) words(g, '0x1000 blocks × 4 KiB = 16 MiB', 200, 264, { size: 15, o: during(at(3), 0.6, 1) });
});

lesson('3.4', 'A read the core does not copy', [
  'Reading thousands of bytes one by one would keep the core busy. So the storage controller writes to memory itself.',
  'First the core checks the size. The controller will write whatever it is told to, and it does not stop at the end of the buffer.',
  'Then the core writes a request into memory: which blocks, how many, and where to put them.',
  'It rings a doorbell: one store to a register. Now the controller reads the request and starts to work.',
  'The blocks arrive in the buffer. The core only looks at a status register until it says "finished".',
  'Finished is not yet right. The core drops any old cached copy, then checks the signature, and only then jumps.',
  'Ask for more blocks than fit, and see why the check comes first.',
], [slide('n', 'blocks asked for', 1, 9, 4)], (g, at, v, { hand }) => {
  const n = hand ? v.n : 4, o = during(at(0), 0, 0.6), big = n > 6; bx(g, 'core', 20, 30, 80, 44, 'yellow', o, 15); bx(g, 'controller', 20, 190, 90, 44, 'blue', o, 14); bx(g, 'storage', 20, 250, 90, 30, 'soft', o, 13);
  words(g, 'SRAM', 290, 18, { o }); bx(g, 'request', 230, 30, 120, 30, at(2) > 0.5 ? 'yellow' : 'faint', o); range(6).forEach((i) => box(g, '', 230, 70 + i * 24, 120, 22, { c: 'soft', fill: 0.08, o })); bx(g, big && hand ? '' : 'the loader\'s own stack', 230, 218, 120, 46, big && hand ? 'red' : 'pink', o, 12);
  words(g, 'buffer: 6 blocks', 356, 60, { size: 12, align: 'right', o: 0 }); if (!hand && at(1) > 0 && at(2) <= 0) { words(g, '4 blocks asked, 6 fit', 165, 100, { c: 'green', o: at(1) }); mark(g, true, 165, 122, at(1)); }
  const a = hand ? 1 : at(2); if (a > 0) { g.arrow([102, 45], [228, 45], { c: 'yellow', w: 2, upto: a }); } const b = hand ? 1 : at(3); if (b > 0) { g.arrow([60, 76], [60, 188], { c: 'yellow', w: 2, upto: b }); words(g, 'doorbell', 66, 130, { align: 'left', c: 'yellow', o: b }); g.arrow([112, 200], [228, 56], { c: 'blue', w: 1.5, upto: during(b, 0.5, 1) }); }
  const c = hand ? 1 : at(4); if (c > 0) { range(n).forEach((i) => { const t = during(c, i / (n + 2), (i + 2) / (n + 2)); if (t > 0) box(g, `block ${i}`, 230, mix(250, 70 + i * 24, t), 120, 22, { c: i > 5 ? 'red' : 'green', fill: 0.45, size: 12, mono: false, o: t }); }); g.arrow([112, 215], [228, 215], { c: 'green', w: 2, upto: c }); }
  const d = hand ? 0 : at(5); if (d > 0) ['no old copy', 'signature right', 'jump'].forEach((s, i) => { words(g, s, 172, 236 + i * 20, { size: 13, c: 'green', o: during(d, i / 4, i / 4 + 0.3) }); }); if (hand) words(g, big ? 'It writes over\nthe stack' : 'It fits', 170, 252, { size: 15, c: big ? 'red' : 'green' });
});
void clamp;
export default L;
