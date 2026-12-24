// Chapter 1: the first instruction.
import { box, bx, brace, cap, clamp, code, core, during, film, lane, list, low, mix, now, range, slide, way, words } from './lib.js';
const L = {}, lesson = film(L);

lesson(1, 'What must already work', [
  'The power is on. A program needs instructions it can read and space to work in. Main memory gives neither yet: nobody has set it up.',
  'ROM is built into the chip, and its bytes can be read at once. So the core starts there.',
  'SRAM is small, but it works as soon as it has power. ROM\'s program puts its stack there.',
  'Now it can copy a first loader from storage into SRAM, check it, and jump to it.',
  'The loader runs in SRAM. Its main job is to make the large memory, DRAM, work.',
  'DRAM takes the large loader, and later the kernel. Every step made the next one possible.',
  'Break one part. How far does the start get?',
], [slide('b', 'broken', 0, 4, 2, 1, (i) => ['ROM', 'SRAM', 'storage', 'DRAM', 'nothing'][i])], (g, at, v, { on, end, hand }) => {
  const P = { ROM: [20, 40, 100, 60], SRAM: [150, 40, 100, 60], storage: [280, 40, 100, 60], DRAM: [90, 160, 220, 80] }, bad = hand ? ['ROM', 'SRAM', 'storage', 'DRAM'][v.b] : null, far = hand ? [0, 1, 2, 3, 4][v.b] : 9;
  const lit = { ROM: at(1), SRAM: at(2), storage: during(at(3), 0, 0.3), DRAM: at(4) };
  for (const [k, [x, y, w, h]] of Object.entries(P)) { const l = hand && Object.keys(P).indexOf(k) > v.b ? 0 : lit[k]; box(g, '', x, y, w, h, { c: bad === k ? 'red' : l > 0.5 ? 'green' : 'faint', fill: 0.12 + 0.2 * l, o: during(at(0), 0, 0.6) }); words(g, k, x + w / 2, y + 14, { size: 14, c: bad === k ? 'red' : 'ink', o: during(at(0), 0.2, 0.8) }); }
  const show = (i, n) => (hand ? (far >= n ? 1 : 0) : at(i));
  bx(g, 'stack', 160, 68, 36, 24, 'blue', show(2, 2), 12);
  const t = hand ? (far > 2 ? 1 : 0) : during(at(3), 0.1, 0.6); if (t > 0) bx(g, 'loader', mix(300, 200, t), 68, 46, 24, 'yellow', 1, 12);
  const k = hand ? (far > 3 ? 1 : 0) : at(5); if (k > 0) bx(g, 'large loader, kernel', 125, mix(110, 195, k), 150, 30, 'pink', k, 13);
  const c = hand ? [null, [70, 116], [175, 116], [223, 116], [200, 256]][far] : way([[70, 140], [70, 116]], at(1)); let p = c;
  if (!hand && at(3) > 0) p = way([[70, 116], [223, 116]], during(at(3), 0.65, 1)); if (!hand && at(5) > 0) p = way([[223, 116], [330, 200]], during(at(5), 0.6, 1)); if (hand && far === 4) p = [345, 200];
  if (p && (hand || at(1) > 0)) core(g, p[0], p[1]);
  if (hand) cap(g, ['No first instruction can be read. Nothing happens.', 'ROM runs, but its first store to the stack fails.', 'ROM waits for a loader that never comes.', 'The loader runs, and has nowhere to put the next one.', 'All parts work, and the kernel gets its turn.'][v.b], end, v.b === 4 ? 'green' : 'red'); else cap(g, ['nothing can run yet', 'first instruction: from ROM', 'first stack: in SRAM', 'storage to SRAM, then the jump', 'DRAM is being set up', 'room for the large programs'][range(6).filter((i) => at(i) > 0).at(-1) ?? 0], 1);
  void on;
});

lesson('1.1', 'Does it fit, and where does it end', [
  'A region of memory: it starts at 0x100000 and has 0x20000 bytes, which is 128 KiB.',
  'Add the two: 0x120000. That is the first byte outside, not the last one inside.',
  'An image of 96 KiB is copied to 0x104000. 96 KiB is 0x18000.',
  'It ends just before 0x11c000. Start and end are both inside, so it fits, with 16 KiB to spare.',
  'Loaded at 0x10c000, the start is inside, but the end is not. Checking only the start would let it through.',
  'Move the image and change its size. Watch both ends.',
], [slide('a', 'start + KiB', 0, 48, 48, 4), slide('n', 'size in KiB', 8, 124, 96, 4)], (g, at, v, { on, end, hand }) => {
  const X = (k) => 40 + k * 2, a = hand ? v.a : mix(16, 48, at(4)), n = hand ? v.n : 96, A = 0x100000, ok = a + n <= 128, i = hand ? 1 : at(2);
  g.rect(X(0), 100, 256 * during(at(0), 0, 0.9), 60, { c: 'blue', w: 2, fill: 0.15 }); words(g, 'the region, 128 KiB', X(64), 84, { o: at(0) });
  g.line([[X(0), 165], [X(0), 178]], { c: 'blue', w: 2 }); code(g, '0x100000', X(0) + 2, 190, { size: 13, o: at(0) }); g.line([[X(128), 95], [X(128), 178]], { c: 'red', w: 2, o: at(1) }); code(g, '0x120000', X(128), 190, { size: 13, c: 'red', o: at(1) }); words(g, 'first byte outside', X(128), 208, { size: 12, o: at(1) });
  if (i > 0) { g.rect(X(a), 112, n * 2 * during(i, 0, 0.9), 36, { c: ok ? 'green' : 'red', w: 2, fill: 0.4 }); words(g, `image, ${n} KiB`, X(Math.min(a + n / 2, 100)), 130, { c: 'ink', o: during(i, 0.5, 1) }); }
  const e = hand ? 1 : at(3); if (e > 0 && i > 0.5) { const s = low(A + Math.round(a) * 1024), z = low(A + Math.round(a + n) * 1024); code(g, `${s} + ${low(n * 1024)} = ${z}`, 200, 40, { size: 16, bold: true, c: ok ? 'green' : 'red', o: e }); words(g, ok ? `${128 - Math.round(a + n)} KiB spare` : `${Math.round(a + n) - 128} KiB too far`, 200, 246, { size: 16, c: ok ? 'green' : 'red', o: e }); }
  void on; void end;
});

lesson('1.2', 'How often each instruction runs', [
  'Four lines of machine code. `x0` is a register, a place for one number inside the core.',
  'The first line runs once and puts 3 into `x0`.',
  '`sub` takes 1 away. `cbnz` looks at `x0`: if it is not zero, the core goes back to the line named.',
  ['Follow it. Back, back, and on the third pass `x0` is zero, so the core falls through.', 5],
  'So the two lines of the loop ran 3 times each: 1 + 3 × 2 + 1 = 8 instructions. The branch was taken only twice.',
  'Set the first number and step through it.',
], [slide('n', 'first number', 1, 5, 3), slide('s', 'instructions done', 0, 12, 5)], (g, at, v, { on, end, hand }) => {
  const N = hand ? v.n : 3, T = [[0, null]]; let x = N; T.push([1, N]); for (;;) { x--; T.push([2, x]); T.push([x ? 1 : 3, x]); if (!x) break; } T.push([4, 0]);
  const f = hand ? v.s : at(3) > 0 ? mix(3, T.length - 1, during(at(3), 0, 1)) : at(2) > 0 ? mix(1, 3, at(2)) : at(1), k = clamp(Math.floor(f + 1e-6), 0, T.length - 1), [pc, val] = T[k];
  list(g, [`8000  mov  x0, #${N}`, '8004  sub  x0, x0, #1', '8008  cbnz x0, 0x8004', '800c  nop'], 30, 60, { h: 34, size: 15, upto: at(0), pc: pc > 3 ? -1 : pc });
  box(g, val === null ? '?' : String(val), 290, 78, 70, 60, { size: 30, c: 'yellow', o: during(at(0), 0.4, 1) }); words(g, 'x0', 325, 64, { size: 14, o: during(at(0), 0.4, 1) });
  if (pc === 1 && k > 1) g.arrow([22, 128], [22, 98], { c: 'green', w: 2 });
  const seen = [0, 0, 0, 0]; T.slice(0, k).forEach((t) => { if (t[0] < 4) seen[t[0]]++; }); seen.forEach((c, i) => { words(g, `ran ${c}×`, 58 + i * 95, 206, { c: c ? 'green' : 'soft', o: hand ? 1 : at(1) }); words(g, `line ${i + 1}`, 58 + i * 95, 226, { size: 12, o: hand ? 1 : at(1) }); });
  if (!hand) g.line([[120, 280], [280, 280]], { c: 'yellow', w: 2, upto: at(4) });
  cap(g, hand ? `${k} done in all${k === T.length - 1 ? `: 1 + ${N} × 2 + 1, and the end is reached` : ''}` : at(4) > 0 ? '1 + 3 × 2 + 1 = 8' : `${k} instructions done`, 1, 'yellow', 266, 17); void on; void end;
});

const LOG = [[0, 2, 0, 3, 1], [0, 5, 2, 3, 1], [0, 7, 5, 1, 1], [0, 9, 7, 3, 1], [0, 12, 9, 1, 0], [1, 6, 4, 3, 1], [1, 12, 6, 1, 0]];
lesson('1.3', 'Four questions for every hand-off', [
  'Two cores of one phone, and time running to the right. Each bar is what a core was doing.',
  'When? A line in a log has a time. Everything left of it has already happened.',
  'Which level? EL1 is a kernel\'s level, and EL3 is above it. Core 0 changes level at each step here.',
  'Which state? Red bars are Secure, as EL3 is on this phone, and blue ones Normal. A change of level can come without a change of state.',
  'Which core? The kernel on core 1 begins while core 0 is busy. Nothing moved from one core to the other.',
  'Move the time. Ask all four questions.',
], [slide('t', 'time', 0, 11.5, 6.5, 0.5)], (g, at, v, { on, end, hand }) => {
  const X = (t) => 74 + t * 26, T = hand ? 12 : 12 * during(at(0), 0, 1), S = [[0, 3, 'EL3', 'red'], [3, 5, 'EL1', 'red'], [5, 8, 'EL3', 'red'], [8, 12, 'EL1', 'blue']], S1 = [[4, 6, 'EL3', 'red'], [6, 12, 'EL1', 'blue']];
  lane(g, 'core 0', 70, S, X, T, { h: 40, size: 14 }); lane(g, 'core 1', 140, S1, X, T, { h: 40, size: 14 });
  const t = hand ? v.t : at(4) > 0 ? mix(3, 6, at(4)) : at(3) > 0 ? mix(5, 8, at(3)) : at(2) > 0 ? mix(4, 3, at(2)) : 4 * at(1); if (at(1) > 0) { now(g, X(t), 55, 195); words(g, `${Math.round(t * 10) / 10} ms`, X(t), 42, { c: 'yellow' }); }
  if (hand) { const f = (Q) => { const s = Q.find((q) => t >= q[0] && t < q[1]); return s ? `${s[3] === 'red' ? 'Secure' : 'Normal'} ${s[2]}` : 'off'; }; words(g, `core 0: ${f(S)}`, 120, 226, { size: 16, c: 'ink' }); words(g, `core 1: ${f(S1)}`, 290, 226, { size: 16, c: 'ink' }); }
  else { ['when', 'which level', 'which state', 'which core'].forEach((s, i) => box(g, s, 14 + i * 95, 214, 88, 28, { size: 13, mono: false, c: at(i + 1) > 0.5 ? 'green' : 'soft', o: 0.4 + 0.6 * at(i + 1) })); }
  void LOG; void on; void end; void brace;
});
export default L;
