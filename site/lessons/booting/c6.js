// Chapter 6: calling firmware.
import { bitRow, box, brace, bx, cap, code, core, during, film, floors, left, list, low, mark, mix, range, slide, tab, way, words } from './lib.js';
const L = {}, lesson = film(L);

lesson(6, 'svc, hvc and smc', [
  'Three instructions ask a higher level for something. An app asks the kernel with `svc`.',
  'The kernel asks the hypervisor with `hvc`.',
  'And `smc` asks the monitor at EL3. It passes straight over the hypervisor.',
  'Unless the hypervisor has set a trap. Then `smc` from the kernel stops at EL2, and the kernel can\'t tell.',
  'EL2 may answer itself, or make an `smc` of its own. An app can\'t use `smc` at all.',
  'Choose the instruction and the trap.',
], [slide('i', 'runs', 0, 2, 2, 1, (i) => ['svc', 'hvc', 'smc'][i]), slide('t', 'trap', 0, 1, 1, 1, (i) => ['off', 'set'][i])], (g, at, v, { hand }) => {
  const Y = floors(g, { o: during(at(0), 0, 0.5) }), go = (x, a, b, s, t, c = 'yellow') => { g.arrow([x, Y(a)], [x, Y(b) + 6], { c, w: 3, upto: t }); words(g, s, x + 8, (Y(a) + Y(b)) / 2 + (b - a > 1 ? 0 : 14), { ...left, c, o: during(t, 0.3, 0.8) }); };
  if (hand) { const [a, b] = [[0, 1], [1, 2], [1, v.t ? 2 : 3]][v.i]; go(230, a, b, ['svc', 'hvc', 'smc'][v.i], 1); cap(g, `EL${a} to EL${b}`, 1, 'yellow', 262, 18); return; }
  go(180, 0, 1, 'svc', at(0)); if (at(1) > 0) go(225, 1, 2, 'hvc', at(1)); if (at(2) > 0) go(270, 1, 3, 'smc', at(2)); if (at(3) > 0) { g.line([[300, Y(2) + 14], [350, Y(2) + 14]], { c: 'red', w: 4, upto: at(3) }); go(318, 1, 2, 'smc', at(3), 'red'); } if (at(4) > 0) go(340, 2, 3, 'smc', at(4), 'green'); cap(g, ['EL0 to EL1', 'EL1 to EL2', 'EL1 to EL3', 'trapped: EL1 to EL2', 'passed on: EL2 to EL3'][[4, 3, 2, 1].find((i) => at(i) > 0) ?? 0], 1, 'yellow', 262, 17);
});

const GR = ['same level, SP_EL0', 'same level, own sp', 'lower level, 64-bit', 'lower level, 32-bit'], KD = ['sync', 'IRQ', 'FIQ', 'SError'];
lesson('6.1', 'Finding the vector entry', [
  'When the core goes up a level, where does it land? Not where the caller says. The higher level has prepared a table of doors.',
  'The table has 16 entries of 128 bytes, 0x80. `VBAR` holds its address, and each level has its own.',
  'Four rows say where the core came from: the same level, or a lower one. A row takes 0x200 bytes.',
  'Four columns say why: an instruction or a fault, an IRQ, an FIQ, or an SError. Each step to the right adds 0x80.',
  '`svc` from a 64-bit app: a lower level, 64-bit, and synchronous. That is offset 0x400.',
  'Pick the row and the column.',
], [slide('r', 'row', 0, 3, 2), slide('c', 'column', 0, 3, 1)], (g, at, v, { hand }) => {
  const r0 = hand ? v.r : 2, c0 = hand ? v.c : 0; range(4).forEach((r) => { words(g, GR[r], 138, 70 + r * 42, { size: 12, align: 'right', o: hand ? 1 : at(2) }); range(4).forEach((c) => { const i = r * 4 + c, hot = (hand || at(4) > 0) && r === r0 && c === c0; box(g, low(i * 0x80), 146 + c * 62, 53 + r * 42, 58, 34, { size: 13, c: hot ? 'yellow' : !hand && at(2) > 0 && at(3) <= 0 && c === 0 ? 'green' : !hand && at(3) > 0 && at(4) <= 0 && r === 0 ? 'green' : 'blue', fill: hot ? 0.2 + 0.4 * (hand ? 1 : at(4)) : 0.18, o: during(at(0), i / 20, i / 20 + 0.2) }); }); }); KD.forEach((s, c) => words(g, s, 175 + c * 62, 40, { size: 13, o: hand ? 1 : at(3) }));
  if (hand || at(1) > 0) code(g, hand ? `VBAR + ${v.r} × 0x200 + ${v.c} × 0x80 = VBAR + ${low(r0 * 0x200 + c0 * 0x80)}` : at(4) > 0 ? 'VBAR + 0x400' : '16 × 0x80 = 0x800 bytes', 200, 248, { size: 14, c: 'yellow', o: hand ? 1 : at(4) > 0 ? at(4) : at(1) }); if (!hand && at(4) > 0) words(g, 'svc from a 64-bit app', 200, 272, { o: at(4) });
});

lesson('6.2', 'Why we arrived and where to go back', [
  'The core has landed at a door. Three registers were filled in on the way: `ESR` says why, `ELR` where to go back, `SPSR` how things were.',
  'The top six bits of `ESR` are the class. Here 0x15 means `svc`. The low bits give details.',
  '`svc` has been carried out. So `ELR` holds the address after it, and `eret` goes on there.',
  'A load that hit a missing page has not been carried out. `ELR` points at the load, so that it can run again once the page is there.',
  'A trapped `smc` is like the load: `ELR` points at the `smc` itself. The hypervisor must add 4, or it will come back for ever.',
  'Choose what happened. Where does `eret` go?',
], [slide('k', 'cause', 0, 3, 1, 1, (i) => ['svc', 'load', 'smc', 'trapped'][i])], (g, at, v, { hand }) => {
  const i = [4, 3, 2, 1].find((x) => at(x) > 0) ?? 0, k = hand ? v.k : i === 3 ? 1 : i === 4 ? 3 : 0, I = ['svc  #0', 'ldr  x0, [x1]', 'smc  #0', 'smc  #0'][k], next = k === 0 || k === 2, E = [0x56000000, 0x92000007, 0x5e000000, 0x5e000000][k];
  list(g, ['1000  mov  x0, #1', `1004  ${I}`, '1008  add  x0, x0, #2'], 24, 40, { h: 34, size: 15, pc: 1, upto: at(0) });
  [['ESR', low(E)], ['ELR', next ? '0x1008' : '0x1004'], ['SPSR', k > 1 ? '0x60000005' : '0x60000000']].forEach(([n, s], j) => { words(g, n, 280, 40 + j * 36, { size: 13, align: 'right', o: during(at(0), 0.3 + j / 5, 0.6 + j / 5) }); box(g, s, 286, 26 + j * 36, 102, 28, { size: 14, c: j === 1 ? 'yellow' : 'blue', o: during(at(0), 0.3 + j / 5, 0.6 + j / 5) }); });
  const b = hand ? 1 : at(1) > 0 && at(2) <= 0 ? at(1) : 0; if (b > 0) { bitRow(g, E.toString(2).padStart(32, '0'), 20, 170, { w: 11.3, h: 22, size: 11, o: b, each: (j) => ({ c: j < 6 ? 'yellow' : 'blue' }) }); brace(g, 20, 88, 196, low(E / 0x4000000 | 0), { o: b, size: 14, mono: true }); }
  const t = hand ? 1 : i >= 2 ? at(i) : 0; if (t > 0) { const y = next ? 108 : 74; g.arrow([249, 76], [221, y], { c: 'yellow', w: 2.5, upto: t }); cap(g, next ? 'it is done: go on after it' : k === 3 ? 'not done: the hypervisor must add 4' : 'not done: run it again', t, next ? 'green' : 'red', 256, 17); }
});

lesson('6.3', 'What eret restores', [
  '`eret` doesn\'t only jump. It also puts back the level and the masks, from `SPSR`.',
  'Bits 2 and 3 hold the level. Bit 0 says that it uses its own stack pointer. So 0x5 is EL1, and 0x9 is EL2.',
  'Bits 6 to 9 mask interrupts. Set all four, and no interrupt meant for its own level disturbs the program at first: 0x3c9.',
  'At EL3 there is one thing more. Bit 0 of `SCR_EL3` says which state comes next: 1 for Normal, 0 for Secure.',
  'That is how a kernel gets started. Nobody has ever called it. The monitor "returns" to a place where it has never been.',
  'Set the fields and read the number.',
], [slide('l', 'level', 0, 2, 2), slide('m', 'masks', 0, 1, 1, 1, (i) => ['none', 'all'][i]), slide('n', 'NS bit', 0, 1, 1)], (g, at, v, { hand }) => {
  const l = hand ? v.l : at(1) > 0 ? 2 : 0, m = hand ? v.m : at(2) > 0 ? 1 : 0, ns = hand ? v.n : 1, S = (m ? 0x3c0 : 0) | (l << 2) | (l ? 1 : 0), Y = floors(g, { x: 60, w: 140, y: 100, h: 44, o: during(at(0), 0, 0.5) });
  bitRow(g, S.toString(2).padStart(10, '0'), 76, 24, { w: 26, h: 28, size: 15, o: during(at(0), 0.2, 0.8), each: (j) => ({ c: j < 4 ? 'red' : j > 5 && j < 8 ? 'yellow' : 'green' }) }); code(g, low(S), 372, 38, { size: 16, c: 'yellow', o: at(0) }); words(g, 'SPSR', 68, 38, { align: 'right', o: at(0) });
  if (hand || at(2) > 0) words(g, 'masks', 128, 64, { size: 12, c: 'red', o: hand ? 1 : at(2) }); if (hand || at(1) > 0) words(g, 'level', 258, 64, { size: 12, c: 'yellow', o: hand ? 1 : at(1) });
  const e = hand ? 1 : at(1) > 0 ? at(1) : 0; if (e > 0) { g.arrow([174, Y(3)], [174, mix(Y(3), Y(l), e)], { c: 'yellow', w: 3 }); if (e > 0.7) core(g, 174, Y(l)); } const n = hand ? 1 : at(3); if (n > 0) { box(g, `SCR bit 0 = ${ns}`, 236, 110, 140, 32, { size: 14, c: ns ? 'blue' : 'red', o: n }); words(g, ns ? 'Normal state' : 'Secure state', 306, 160, { size: 16, c: ns ? 'blue' : 'red', o: n }); } if (!hand && at(4) > 0) words(g, 'the kernel\'s\nfirst instruction', 306, 210, { size: 15, c: 'green', o: at(4) }); if (hand) words(g, l === 2 && !ns ? 'Secure EL2 must\nbe switched on too' : `${ns ? 'Normal' : 'Secure'} EL${l}`, 306, 210, { size: 15, c: 'yellow' });
});

lesson('6.4', 'Function numbers', [
  'An `smc` is one instruction for a thousand requests. The number in `x0` says which one is meant.',
  'Bit 31 marks a fast call, one that is finished when it returns. Bit 30 says that the arguments have 64 bits.',
  'The next field names the owner. 4 is the standard secure service, where power control lives.',
  'The low 16 bits are the function. 3 of owner 4 is `CPU_ON`: start another core. Together that is 0xc4000003.',
  'The answer comes back in `x0` too. 0 is success, and errors are negative: 0xfffffffe in 32 bits is −2.',
  'Build a number of your own.',
], [slide('w', '64-bit', 0, 1, 1), slide('o', 'owner', 0, 5, 4), slide('f', 'function', 0, 15, 3)], (g, at, v, { hand }) => {
  const w = hand ? v.w : 1, ow = hand ? v.o : 4, f = hand ? v.f : 3, n = 0x80000000 + w * 0x40000000 + ow * 0x1000000 + f, s = n.toString(2).padStart(32, '0'), O = ['Arm architecture', 'CPU service', 'chip maker', 'phone maker', 'secure service', 'hypervisor'];
  code(g, 'smc', 70, 40, { size: 20, c: 'soft', o: at(0) }); box(g, low(n), 130, 20, 180, 40, { size: 24, c: 'yellow', o: during(at(0), 0.2, 0.9) }); words(g, 'x0', 330, 40, { ...left, o: at(0) });
  const a = hand ? 1 : at(1), b = hand ? 1 : at(2), c = hand ? 1 : at(3); bitRow(g, s, 20, 90, { w: 11.3, h: 24, size: 11, o: a, each: (j) => ({ c: j < 2 ? 'green' : j < 8 ? 'pink' : 'blue', o: j < 2 ? a : j < 8 ? Math.max(0.35 * a, b) : Math.max(0.35 * a, j > 15 ? c : 0) }) });
  if (a > 0) words(g, w ? 'fast, 64-bit' : 'fast, 32-bit', 20, 72, { ...left, size: 13, c: 'green', o: a }); if (b > 0) brace(g, 43, 109, 118, `owner ${ow}`, { c: 'pink', o: b }); if (b > 0) words(g, O[ow], 76, 158, { size: 13, c: 'pink', o: b }); if (c > 0) brace(g, 201, 381, 118, `function ${f}`, { c: 'blue', o: c }); if (c > 0 && ow === 4 && f < 4) words(g, ['PSCI version', 'suspend this core', 'switch this core off', 'CPU_ON'][f], 291, 158, { size: 14, c: 'blue', o: c });
  if (!hand && at(4) > 0) { code(g, 'x0 = 0xfffffffe', 110, 214, { size: 16, o: at(4) }); g.arrow([190, 214], [250, 214], { c: 'yellow', upto: at(4) }); words(g, '−2: invalid', 312, 214, { size: 16, c: 'red', o: during(at(4), 0.6, 1) }); }
});

lesson('6.5', 'Switching worlds', [
  'A core has one set of registers. Linux and the trusted kernel both want to use it. So they take turns, with the monitor in between.',
  'Linux runs `smc`. The core is now at EL3, but the registers still hold Linux\'s values.',
  'The monitor saves them in memory, in the Normal context.',
  'Then it loads the values from the Secure context, clears the NS bit, and runs `eret`.',
  'On the way back it does the same in the other direction. Linux finds everything as it was, plus an answer.',
  'Take a register off the list. What does Linux find?',
], [slide('x', 'on the list', 0, 1, 0, 1, (i) => ['no', 'yes'][i]), slide('s', 'step', 0, 4, 4, 1, (i) => ['Linux', 'saved', 'Secure', 'saved', 'Linux'][i])], (g, at, v, { hand }) => {
  const s = hand ? v.s : at(4) > 0 ? mix(2, 4, at(4)) : at(3) > 0 ? mix(1, 2, at(3)) : at(2), k = Math.floor(s + 0.001), good = !hand || v.x, core0 = [11, 11, 77, 77, good ? 11 : 77][k], o = during(at(0), 0, 0.6), N = k >= 1 && good ? 11 : null, S = k >= 3 && good ? 78 : 77;
  bx(g, 'Normal context', 20, 70, 100, 34, 'blue', o, 12); box(g, N === null ? '' : `x19 = ${N}`, 20, 108, 100, 34, { size: 14, c: 'blue', o }); bx(g, 'Secure context', 280, 70, 100, 34, 'red', o, 12); box(g, good ? `x19 = ${S - (S === 78 ? 1 : 0)}` : '', 280, 108, 100, 34, { size: 14, c: 'red', o });
  const came = !hand && at(1) > 0 && at(2) <= 0, hue = came || k === 1 || k === 3 ? 'yellow' : k === 2 ? 'red' : 'blue'; bx(g, 'the core', 150, 70, 100, 34, hue, o, 14); box(g, `x19 = ${good || k < 2 ? core0 : 77}`, 150, 108, 100, 34, { size: 15, c: 'yellow', o });
  words(g, came ? 'EL3: Linux\'s values still in the registers' : ['Linux runs', 'EL3: Linux\'s values saved', 'the trusted kernel runs', 'EL3: Secure values saved', 'Linux goes on'][k], 200, 36, { size: 17, c: hue, o }); if (!hand) { if (at(1) > 0 && at(2) <= 0) { g.arrow([200, 200], [200, 146], { c: 'yellow', upto: at(1) }); words(g, 'smc', 200, 214, { c: 'yellow', o: at(1) }); } if (at(2) > 0 && at(3) <= 0) g.arrow([148, 160], [90, 146], { c: 'green', upto: at(2) }); if (at(3) > 0 && at(4) <= 0) g.arrow([310, 146], [252, 160], { c: 'green', upto: at(3) }); if (at(4) > 0) { g.arrow([252, 165], [310, 146], { c: 'green', upto: during(at(4), 0, 0.4) }); g.arrow([90, 146], [148, 165], { c: 'green', upto: during(at(4), 0.5, 1) }); } }
  if (hand) cap(g, good ? 'x19 is swapped both ways' : k === 4 ? 'Linux finds 77, a value from the Secure side' : 'x19 is not on the list: nobody swaps it', 1, good ? 'green' : 'red', 210, 16);
});

const XP = [['ring 3', 60, 170], ['ring 0', 60, 80], ['ring 0', 210, 80], ['SMM', 335, 125]];
lesson('6.6', 'The same questions on Intel', [
  'Intel processors ask the same questions with other names. Ring 3 is for apps, ring 0 for the kernel.',
  '`syscall` goes from ring 3 to ring 0, and `sysret` back.',
  'With a hypervisor there is a second axis: guest and host. A VM exit goes from the guest to the host, and a VM entry back.',
  'Both kernels say "ring 0". The ring alone doesn\'t tell you which of the two you see.',
  'And there is a hidden mode, SMM, for firmware. A special interrupt enters it from anywhere. `rsm` goes back to that place.',
  'Move through a sequence. Which place is it?',
], [slide('s', 'step', 0, 7, 3)], (g, at, v, { hand }) => {
  const P = [0, 1, 2, 3, 2, 1, 3, 1], W = ['guest app', 'syscall', 'VM exit', 'hidden interrupt', 'rsm', 'VM entry', 'hidden interrupt', 'rsm'], o = during(at(0), 0, 0.6); words(g, 'guest', 70, 40, { o }); g.rect(14, 52, 112, 160, { c: 'blue', w: 1.5, fill: 0.08, o }); const h = hand ? 1 : at(2); words(g, 'host', 220, 40, { o: h }); g.rect(160, 52, 112, 160, { c: 'pink', w: 1.5, fill: 0.08, o: h }); bx(g, 'app, ring 3', 22, 150, 96, 48, 'blue', o); bx(g, 'kernel, ring 0', 22, 66, 96, 48, 'green', o); bx(g, 'kernel, ring 0', 168, 66, 96, 48, 'pink', h); const m = hand ? 1 : at(4); bx(g, 'SMM', 304, 108, 76, 48, 'red', m, 15);
  if (!hand) { if (at(1) > 0) { g.arrow([50, 148], [50, 116], { c: 'yellow', upto: during(at(1), 0, 0.5) }); g.arrow([90, 116], [90, 148], { c: 'green', upto: during(at(1), 0.5, 1) }); } if (at(2) > 0) { g.arrow([120, 80], [166, 80], { c: 'yellow', upto: during(at(2), 0, 0.5) }); g.arrow([166, 100], [120, 100], { c: 'green', upto: during(at(2), 0.5, 1) }); } if (at(3) > 0 && at(4) <= 0) { [22, 168].forEach((x) => g.rect(x - 3, 63, 102 * at(3), 54, { c: 'yellow', w: 3, fill: 0 })); } if (at(4) > 0) { g.arrow([266, 95], [302, 122], { c: 'yellow', upto: during(at(4), 0, 0.5) }); g.arrow([302, 145], [120, 176], { c: 'yellow', w: 1.5, o: 0 }); } cap(g, ['ring 3 and ring 0', 'syscall up, sysret down', 'VM exit, VM entry', 'ring 0: which one?', 'SMM is outside both'][[4, 3, 2, 1].find((i) => at(i) > 0) ?? 0], 1, 'yellow', 246, 17); return; }
  const p = P[v.s], c = [[70, 212], [70, 128], [216, 128], [342, 168]][p]; core(g, c[0], c[1] - (p === 0 ? 0 : 0)); cap(g, `${W[v.s]}: ${['guest, ring 3', 'guest, ring 0', 'host, ring 0', 'SMM'][p]}`, 1, 'yellow', 256, 17);
});
void XP; void tab; void way; void mark;
export default L;
