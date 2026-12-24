// Chapter 7: who hands control to whom.
import { box, brace, bx, cap, code, during, film, floors, lane, low, mark, mix, now, range, slide, words } from './lib.js';
const L = {}, lesson = film(L);

const RUN = [['BL1', 0, 1.6, 3], ['BL2', 1.6, 4.2, 1], ['BL1', 4.2, 5, 3], ['BL31', 5, 6.2, 3], ['BL32', 6.2, 7.6, 1], ['BL31', 7.6, 8.6, 3], ['BL33', 8.6, 11, 2]];
lesson(7, 'Load, check, enter', [
  'Several programs run before the kernel. Arm\'s public firmware gives them numbers. BL1 comes first, at EL3, the highest level. Often it is the ROM program itself.',
  'BL1 loads BL2, checks it, and enters it at Secure EL1. BL2 has one job: to load the others.',
  'Loading, checking and entering are three things. BL2 puts three images into memory, and none of them runs yet.',
  'BL2 can\'t give itself EL3. So it asks with `smc`, and BL1 enters BL31, the monitor.',
  'BL31 lets BL32, the trusted system, set itself up. Then it enters BL33, the Normal loader. BL31 stays in memory and waits for calls.',
  'Move through time. Which program has the core, and which only waits?',
], [slide('t', 'time', 0, 10.5, 7, 0.5)], (g, at, v, { hand }) => {
  const X = (t) => 60 + t * 29, y = (l) => 36 + [0, 2, 1, 0][l] * 46, T = hand ? 99 : at(4) > 0 ? mix(6.2, 11, at(4)) : at(3) > 0 ? mix(4.2, 6.2, at(3)) : at(1) > 0 ? mix(1.6, 4.2, at(1)) : 1.6 * at(0);
  [['EL3', 3], ['EL2', 2], ['EL1', 1]].forEach(([n, l]) => { code(g, n, 48, y(l) + 18, { size: 13, align: 'right', c: 'soft' }); g.line([[56, y(l) + 40], [386, y(l) + 40]], { c: 'faint', w: 1 }); });
  RUN.forEach(([n, a, b, l]) => { const e = Math.min(b, T); if (e <= a) return; const c = n === 'BL33' ? 'blue' : l === 3 ? 'red' : 'pink'; g.rect(X(a), y(l), X(e) - X(a), 36, { c, w: 1.5, fill: 0.35 }); if (e >= b) words(g, n, X((a + b) / 2), y(l) + 18, { size: b - a < 1 ? 11 : 13, c: 'ink' }); });
  const t = hand ? v.t : 0, M = hand ? (t < 3 ? [] : ['BL31', 'BL32', 'BL33']) : at(2) > 0 ? ['BL31', 'BL32', 'BL33'] : []; words(g, 'in memory', 60, 196, { size: 13, align: 'left', o: hand || at(2) > 0 ? 1 : 0 }); M.forEach((n, i) => { const o = hand ? 1 : during(at(2), i / 4, i / 4 + 0.4), r = hand ? RUN.find((x) => t >= x[1] && t < x[2])?.[0] === n : false; bx(g, n, 70 + i * 100, 210, 86, 34, r ? 'yellow' : 'green', o, 15); if (hand) words(g, r ? 'running' : 'waiting', 113 + i * 100, 256, { size: 12, c: r ? 'yellow' : 'soft' }); });
  if (hand) { now(g, X(t), 28, 176); const r = RUN.find((x) => t >= x[1] && t < x[2]); cap(g, `${r[0]} has the core`, 1, 'yellow', 280, 15); } else if (at(3) > 0 && at(4) <= 0) { g.arrow([X(4.2), y(1)], [X(4.2), y(3) + 38], { c: 'yellow', upto: at(3) }); words(g, 'smc', X(4.2) - 16, y(2) + 18, { c: 'yellow', o: at(3) }); }
});

lesson('7.1', 'A package of images', [
  'The later images often lie in one package. At its front there is a table: for each image, an offset and a size.',
  'The offset counts from the start of the package. The package itself starts at storage byte 0x20000.',
  'So the monitor, at offset 0x4000, begins at byte 0x24000. With 0x6000 bytes it ends just before 0x2a000.',
  'Where should it go in memory? The table doesn\'t say. This board wants it at 0x800000, up to 0x805fff.',
  'Before copying, the loader checks both ends: inside the package, and inside the memory it is allowed to write.',
  'Lie in the table. Which check catches it?',
], [slide('o', 'offset', 8, 60, 16, 4, (k) => low(k * 1024)), slide('n', 'size', 4, 48, 24, 4, (k) => low(k * 1024))], (g, at, v, { hand }) => {
  const X = (k) => 40 + k * 5, o = hand ? v.o : 16, n = hand ? v.n : 24, q = during(at(0), 0, 0.6), f1 = o + n <= 64, f2 = n <= 32;
  words(g, 'storage', 40, 24, { align: 'left', o: q }); g.rect(X(0), 40, 320 * q, 44, { c: 'soft', w: 2, fill: 0.1 }); g.rect(X(0), 40, 30, 44, { c: 'pink', w: 1, fill: 0.4, o: q }); words(g, 'table', X(3), 62, { size: 12, c: 'ink', o: q }); if (hand || at(1) > 0) code(g, '0x20000', X(0), 100, { size: 13, align: 'left', o: (hand ? 1 : at(1)) });
  const a = hand ? 1 : at(0); const wide = Math.min(n * 5, 392 - X(o)); g.rect(X(o), 44, wide * during(a, 0.5, 1), 36, { c: f1 ? 'green' : 'red', w: 2, fill: 0.4 }); if (wide > 50) words(g, 'monitor', X(o) + wide / 2, 62, { size: 13, c: 'ink', o: during(a, 0.7, 1) });
  if (hand || at(2) > 0) { const w = hand ? 1 : at(2); if (!hand || o > 14) code(g, low(0x20000 + o * 1024), Math.min(X(o), 300), 100 + (hand ? 18 : 18), { size: 13, c: 'green', o: w }); if (!hand) { code(g, '0x2a000', X(o + n), 118, { size: 13, c: 'green', o: during(w, 0.4, 1) }); g.line([[X(o), 86], [X(o), 108]], { c: 'green', w: 1.5, upto: w }); g.line([[X(o + n), 86], [X(o + n), 108]], { c: 'green', w: 1.5, upto: w }); } }
  const m = hand ? 1 : at(3); if (m > 0) { words(g, 'RAM it may write', 288, 186, { size: 13, align: 'left', o: m }); g.rect(X(0), 164, 160, 44, { c: 'blue', w: 2, fill: 0.1, o: m }); g.rect(X(0), 168, n * 5, 36, { c: f2 ? 'green' : 'red', w: 2, fill: 0.4, o: during(m, 0.5, 1) }); code(g, '0x800000', X(0), 224, { size: 13, align: 'left', o: m }); if (!hand) g.arrow([X(o + 6), 124], [X(12), 162], { c: 'yellow', upto: m }); }
  const c = hand ? 1 : at(4); if (c > 0) { words(g, 'inside the package', 120, 258, { o: c }); mark(g, f1, 200, 258, c); words(g, 'inside the RAM', 290, 258, { o: during(c, 0.4, 1) }); mark(g, f2, 356, 258, during(c, 0.4, 1)); }
});

lesson('7.2', 'Asking for another core', [
  'After reset only one core runs. The others are off. And a core without power can\'t start itself.',
  'So core A asks firmware, with `smc`. In `x0`: the number for `CPU_ON`. In `x1`: which core.',
  'In `x2`: where the new core should begin. It must be a physical address, because its maps are still off.',
  'Firmware answers 0. That means accepted. Core B may still be on its way.',
  'Core B comes up, sets its tables, turns its maps on, and reports. Only now may A give it work.',
  'Ask again at different times. What does firmware answer?',
], [slide('t', 'asked at (ms)', 0, 10, 5)], (g, at, v, { hand }) => {
  const X = (t) => 80 + t * 29, T = hand ? 99 : at(4) > 0 ? mix(4, 10.5, at(4)) : at(3) > 0 ? mix(3, 4, at(3)) : 2 * at(0); lane(g, 'core A', 60, [[0, 2, 'runs', 'blue'], [2, 3, 'EL3', 'red'], [3, 10.5, 'runs', 'blue']], X, hand ? 99 : at(3) > 0 ? T : at(1) > 0 ? mix(2, 3, at(1)) : T, { h: 34, size: 13 }); lane(g, 'core B', 140, [[3, 5, 'power', 'soft'], [5, 6.5, 'EL3', 'red'], [6.5, 8, 'maps', 'yellow'], [8, 10.5, 'ready', 'green']], X, T, { h: 34, size: 13 }); if (!hand && at(3) <= 0) { words(g, 'off', X(1), 157, { o: at(0) }); }
  if (!hand) { const a = at(1); [['x0', '0xc4000003', 'CPU_ON', 1], ['x1', '0x100', 'core B', 1], ['x2', '0x82008000', 'physical start', 2]].forEach(([n, s, w, i], k) => { const o = i === 1 ? during(a, k * 0.3, k * 0.3 + 0.5) : at(2); if (o <= 0) return; code(g, n, 60, 204 + k * 26, { size: 14, align: 'right', c: 'soft', o }); code(g, s, 72, 204 + k * 26, { size: 15, align: 'left', c: 'yellow', o }); words(g, w, 190, 204 + k * 26, { align: 'left', o }); }); if (at(3) > 0) { words(g, '0: accepted', X(3) + 24, 46, { c: 'yellow', o: at(3) }); g.arrow([X(3), 96], [X(3), 138], { c: 'yellow', upto: at(3) }); } if (at(4) > 0) g.arrow([X(8), 138], [X(8), 98], { c: 'green', upto: during(at(4), 0.6, 1) }); return; }
  now(g, X(v.t), 50, 186); const r = v.t < 3 ? ['0', 'accepted'] : v.t < 6.5 ? ['−5', 'already on its way'] : ['−4', 'already on']; code(g, r[0], 200, 218, { size: 30, bold: true, c: v.t < 3 ? 'green' : 'red' }); words(g, r[1], 200, 254, { size: 17 });
});
void box; void brace; void floors; void range;
export default L;
