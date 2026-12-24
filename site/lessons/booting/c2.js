// Chapter 2: a cold phone.
import { box, bx, cap, clamp, code, during, film, lane, list, low, mark, mix, now, range, right, slide, tab, words } from './lib.js';
const L = {}, lesson = film(L);

const SUP = [['core', 1, 3], ['memory', 2, 5], ['storage', 4, 4], ['clock', 3, 2]];
lesson(2, 'When may reset be released', [
  'You press the button. A small power chip, which is always on, switches the supplies on one after another.',
  'A supply needs time to rise. Until it is steady, a circuit that uses it may do anything.',
  'The clock needs time too. The storage supply is the last to be ready, at 8 ms.',
  'All this while, reset holds the core still. It is held a little longer, here 2 ms, to be safe.',
  'At 10 ms reset is released, and the core fetches its first instruction. If the last supply is slower, everything waits.',
  'Make the storage supply slower or faster. When does the longest wait move to another part?',
], [slide('s', 'storage settles in (ms)', 1, 8, 4)], (g, at, v, { hand }) => {
  const X = (t) => 80 + t * 20, S = SUP.map((x, i) => (hand && i === 2 ? [x[0], x[1], v.s] : x)), m = Math.max(...S.map((x) => x[1] + x[2])), T = hand ? 99 : 15 * at(0), y = (i) => 24 + i * 42;
  S.forEach(([n, a, d], i) => { words(g, n, 70, y(i) + 14, right); const e = clamp((T - a) / d), pts = [[X(0), y(i) + 28], [X(a), y(i) + 28], [X(a + d), y(i)], [X(15), y(i)]], u = clamp(T < a ? T / a / 3 : T < a + d ? (1 + (T - a) / d) / 3 : (2 + (T - a - d) / (15 - a - d)) / 3); g.line(pts, { c: 'soft', w: 2, upto: u }); if (e >= 1) { const l = i === 3 ? at(2) : at(1); g.rect(X(a + d), y(i), X(15) - X(a + d), 28, { c: 'green', w: 0, fill: 0.3, o: l }); g.dot([X(a + d), y(i)], { c: 'green', r: 4, o: l }); } });
  const r = m + 2, c = at(3); if (c > 0) { words(g, 'reset', 70, 214, right); g.rect(X(0), 200, (X(r) - X(0)) * during(c, 0, 0.9), 28, { c: 'red', w: 1.5, fill: 0.35 }); words(g, 'held', X(r / 2), 214, { c: 'ink', o: during(c, 0.4, 1) }); }
  const l = at(2); if (l > 0) { g.line([[X(m), 14], [X(m), 236]], { c: 'yellow', w: 1.5, dash: true, o: l }); code(g, `${m} ms`, X(m), 248, { size: 13, c: 'yellow', o: l }); } if (at(4) > 0) { now(g, X(r), 196, 236, at(4), 'green'); code(g, `${r} ms`, X(r) + 8, 266, { size: 13, c: 'green', o: at(4) }); g.arrow([X(r) + 2, 214], [X(r) + 40 * at(4) + 6, 214], { c: 'green' }); }
});

const MEMS = [['ROM', 'fuses', 'flash'], ['registers', 'SRAM', 'DRAM']];
lesson('2.1', 'Cold, warm and resumed', [
  'Six places for bytes. The top row needs no power to remember. The bottom row does.',
  'A cold start: every supply was off. Registers, SRAM and DRAM have lost everything.',
  'A warm restart: the supplies stay on, but the core begins again in ROM. Old bytes may still lie in DRAM, until someone writes over them.',
  'DRAM is special. Power is not enough: each row must be refreshed again and again, or its charge leaks away.',
  'Waking from sleep: DRAM kept itself refreshed on its own supply. The kernel goes on where it stopped, with no cold start at all.',
  'The screen was dark each time. Choose what happened, and see what is left.',
], [slide('k', 'case', 0, 3, 1, 1, (i) => ['cold', 'warm', 'forgot', 'sleep'][i])], (g, at, v, { hand }) => {
  const i = range(5).filter((x) => at(x) > 0).at(-1) ?? 0, k = hand ? v.k : [-1, 0, 1, 2, 3][i], t = hand ? 1 : at(i), keep = (n) => k < 0 || ['ROM', 'fuses', 'flash'].includes(n) || (k === 1 && n !== 'registers') || (k === 2 && n === 'SRAM') || (k === 3 && n === 'DRAM');
  MEMS.forEach((r, a) => r.forEach((n, b) => { const x = 24 + b * 122, y = 36 + a * 104, ok = keep(n), f = ok ? 1 : 1 - 0.85 * t; box(g, '', x, y, 108, 76, { c: ok ? 'green' : 'red', o: during(at(0), b / 8, 0.5 + b / 8) }); words(g, n, x + 54, y + 15, { size: 14, c: 'ink', o: at(0) }); range(6).forEach((d) => g.rect(x + 10 + d * 15, y + 34, 12, 26, { c: 'yellow', w: 0, fill: (n === 'DRAM' && k === 3 ? 0.55 + 0.3 * Math.sin(t * 12 + d) : 0.7), o: at(0) * f })); }));
  words(g, 'needs no power', 200, 22, { size: 12, o: at(0) }); words(g, 'needs power', 200, 128, { size: 12, o: at(0) });
  cap(g, ['six places for bytes', 'cold: only the top row is left', 'warm: SRAM and DRAM may hold old bytes', 'without refresh, DRAM forgets', 'the kernel goes on from DRAM'][k + 1], 1, 'yellow', 244, 16); cap(g, ['', 'the core starts in ROM', 'the core starts in ROM', 'the core starts in ROM', 'the core\'s registers were saved in DRAM first'][k + 1], 1, 'soft', 270);
});

lesson('2.2', 'Which first loader will ROM accept', [
  'The first loader comes from storage, and storage can be rewritten. So ROM must ask: who made these bytes?',
  'The maker has a pair of keys. The private one signs, and the public one checks. Only the public one ever leaves the maker.',
  'The loader brings the public key along. But an attacker could bring a key too, with a perfect signature made by it.',
  'So at the factory a fingerprint of the maker\'s public key was burnt into fuses. Nobody can change it later.',
  'ROM compares first: does the key that came along have this fingerprint? Then it checks the signature with that key.',
  'Choose who sends a loader. Which check stops it?',
], [slide('w', 'sender', 0, 3, 1, 1, (i) => ['maker', 'own key', 'guess', 'changed'][i])], (g, at, v, { hand }) => {
  const w = hand ? v.w : at(4) > 0 ? 0 : at(2) > 0 ? 1 : 0, key = w === 1 ? 'red' : 'green', K = w === 1 ? '9f 02' : '4c a7', sig = w === 0 || w === 1, sx = !hand && at(2) > 0 && at(3) <= 0 ? mix(-190, 0, at(2)) : 0;
  bx(g, '', 20 + sx, 40, 170, 150, 'soft', at(0)); words(g, w === 1 ? 'an attacker\'s loader' : 'loader from storage', 105, 28, { o: at(0) }); bx(g, w === 3 ? 'code, one byte changed' : 'code', 32 + sx, 54, 146, 34, w === 3 ? 'red' : 'blue', at(0));
  const a = hand ? 1 : at(1); bx(g, `public key  ${K}`, 32 + sx, 98, 146, 34, key, a); bx(g, sig ? 'signature made with it' : w === 2 ? 'signature: a guess' : 'signature of the old code', 32 + sx, 142, 146, 34, sig ? key : 'red', a, 12);
  const f = hand ? 1 : at(3); bx(g, 'fuses  4c a7', 240, 98, 130, 34, 'yellow', f, 14); words(g, 'burnt at the factory', 305, 84, { size: 12, o: f });
  const c = hand ? 1 : at(4); if (c > 0) { g.arrow([180, 115], [238, 115], { c: 'yellow', upto: during(c, 0, 0.5) }); const o1 = w !== 1, o2 = o1 && sig, z = during(c, 0.5, 1); words(g, 'fingerprint fits', 105, 218, { c: 'ink', o: z }); mark(g, o1, 190, 218, z); words(g, 'signature fits', 285, 218, { c: 'ink', o: o1 ? z : 0.2 }); if (o1) mark(g, o2, 350, 218, z); cap(g, o2 ? 'ROM jumps to it' : 'ROM refuses', z, o2 ? 'green' : 'red', 258, 18); }
});

lesson('2.3', 'A budget for on-chip memory', [
  'The chip\'s SRAM has 128 KiB here. That is all the writable memory there is until DRAM works.',
  'The stack begins at the top and grows down. 8 KiB are set aside for it.',
  'Working data, the storage request and the image\'s header take 12 KiB at the bottom.',
  'The next program gets what is between: 108 KiB. In memory it is larger than its file, because its zeroed variables need room too.',
  'Nothing stops a stack that grows too far. It writes over whatever lies below it.',
  'Spend the budget: a larger program, a deeper stack.',
], [slide('p', 'next program (KiB)', 40, 112, 96, 4), slide('s', 'stack used (KiB)', 0, 40, 6, 2)], (g, at, v, { hand }) => {
  const Y = (k) => 280 - k * 2.05, p = hand ? v.p : 84, s = hand ? v.s : at(4) > 0 ? mix(4, 44, at(4)) : 4 * at(1), hit = 128 - s < 12 + p, R = (a, b, n, c, o) => { if (o <= 0) return; g.rect(150, Y(b), 120, Y(a) - Y(b), { c, w: 1.5, fill: 0.35, o }); if ((b - a) * 2.05 > 15) words(g, n, 210, (Y(a) + Y(b)) / 2, { c: 'ink', o }); };
  g.rect(150, Y(128 * during(at(0), 0, 0.9)), 120, 280 - Y(128 * during(at(0), 0, 0.9)), { c: 'soft', w: 2, fill: 0.08 }); code(g, '128 KiB', 140, Y(128) + 4, { size: 13, align: 'right', o: at(0) }); code(g, '0', 140, Y(0) - 4, { size: 13, align: 'right', o: at(0) });
  R(0, 12, 'data', 'blue', hand ? 1 : at(2)); R(12, 12 + p * (hand ? 1 : during(at(3), 0, 0.9)), 'next program', 'green', hand ? 1 : at(3)); if (s > 0) { g.rect(154, Y(128), 112, Y(128 - s) - Y(128), { c: hit ? 'red' : 'yellow', w: 2, fill: 0.45 }); words(g, 'stack', 292, Y(128 - s / 2), { align: 'left', c: hit ? 'red' : 'yellow' }); g.arrow([282, Y(128) + 2], [282, Y(128 - s) + 6], { c: hit ? 'red' : 'yellow', w: 2 }); }
  const u = 128 - s - 12 - p; if (hand || at(4) > 0) words(g, hit ? `${-Math.round(u)} KiB\noverwritten` : `${Math.round(u)} KiB\nfree`, 70, 150, { size: 17, c: hit ? 'red' : 'green' }); else if (at(3) > 0) words(g, '128 − 8 − 12\n= 108 KiB', 70, 150, { size: 15, c: 'green', o: at(3) });
});

const CODE = ['mov  x9, #0x12', 'lsl  x9, x9, #16', 'mov  sp, x9', 'bl   prepare', 'b    stop', 'sub  sp, sp, #32', 'str  x30, [sp, #16]', 'ldr  x30, [sp, #16]', 'add  sp, sp, #32', 'ret'];
lesson('2.4', 'The first call and the first store', [
  'The first lines of a loader. Two instructions build a number in `x9`, and the third puts it into `sp`, the stack pointer.',
  '0x12 moved left by 16 bits is 0x120000. No memory was touched: these are registers inside the core.',
  '`bl` calls a function. It puts the address of the next line, 0x10, into `x30`. Still no memory.',
  'The function takes 32 bytes: `sp` goes down to 0x11ffe0. That too is only arithmetic.',
  '`str` stores `x30` at `sp` + 16. This is the first instruction that needs working SRAM.',
  'At the end `x30` comes back from memory, `sp` goes up again, and `ret` jumps to 0x10.',
  'Step through it yourself, and watch the registers.',
], [slide('s', 'instructions done', 0, 10, 6)], (g, at, v, { hand }) => {
  const f = hand ? v.s : at(5) > 0 ? mix(6, 10, at(5)) : at(4) > 0 ? mix(5, 6.02, at(4)) : at(3) > 0 ? mix(4, 5.02, at(3)) : at(2) > 0 ? mix(3, 4.02, at(2)) : at(1) > 0 ? mix(0, 3.02, at(1)) : 0, k = Math.floor(f + 1e-6), pc = [0, 1, 2, 3, 5, 6, 7, 8, 9, 4, 4][k];
  range(10).forEach((i) => { const y = 24 + i * 24 + (i > 4 ? 16 : 0), o = during(at(0), i / 14, i / 14 + 0.25); if (i === pc && !(k === 0 && at(0) < 0.9)) g.rect(8, y - 11, 210, 22, { c: 'yellow', w: 0, fill: 0.3 }); code(g, `${(4 * i).toString(16).padStart(2, '0')}  ${CODE[i]}`, 14, y, { size: 13, align: 'left', o, c: i === 6 && k >= 5 ? 'green' : 'ink' }); }); words(g, 'prepare:', 14, 24 + 4 * 24 + 21, { size: 12, align: 'left', o: at(0) });
  const x9 = k < 1 ? '?' : k < 2 ? '0x12' : '0x120000', sp = k < 3 ? '?' : k < 5 || k >= 9 ? '0x120000' : '0x11ffe0', lr = k < 4 ? '?' : '0x10'; [['x9', x9], ['sp', sp], ['x30', lr]].forEach(([n, s], i) => { words(g, n, 256, 32 + i * 34, { ...right, size: 14, o: at(0) }); box(g, s, 264, 18 + i * 34, 104, 28, { size: 14, c: s === '?' ? 'soft' : 'blue', o: at(0) }); });
  const o = hand ? 1 : at(3); if (o > 0) { words(g, 'SRAM', 316, 134, { o }); range(4).forEach((i) => { const live = i === 2 && k >= 6; box(g, live ? '0x10' : '', 264, 246 - i * 32, 104, 28, { size: 14, c: live ? 'green' : 'faint', o }); }); const y = k >= 5 && k < 9 ? 274 : 146; g.arrow([240, y], [262, y], { c: 'yellow', o }); code(g, 'sp', 230, y, { size: 13, c: 'yellow', o }); }
  if (!hand && at(2) > 0 && at(3) <= 0) g.arrow([190, 96], [262, 100], { c: 'blue', w: 2, upto: at(2) }); if (!hand && at(4) > 0 && at(5) <= 0) g.arrow([190, 184], [262, 196], { c: 'green', w: 2, upto: at(4) });
});
void cap; void low; void lane; void list; void tab;
export default L;
