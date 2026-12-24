// Chapter 5: levels, maps and worlds.
import { box, brace, bx, cap, code, core, during, film, floors, low, mark, mix, range, right, slide, tab, way, words } from './lib.js';
const L = {}, lesson = film(L);

const EV = [['the app runs', 0], ['app: svc', 1], ['kernel: bl driver', 1], ['kernel: eret', 0], ['timer interrupt', 1], ['kernel: hvc', 2], ['hypervisor: eret', 1], ['kernel: eret', 0]];
lesson(5, 'Levels change only through the entrance', [
  'An Arm core is always at one of four levels. Apps run at EL0, the kernel at EL1, a hypervisor at EL2 and the monitor at EL3.',
  'An app can\'t jump into the kernel. It runs `svc`, and the core goes up to a door that the kernel has chosen.',
  'A call or a jump stays on the same level, wherever it goes. Being the root user changes nothing about it either: root\'s programs run at EL0.',
  'Only `eret` goes down. The kernel uses it to give the core back to the app.',
  'An interrupt goes up too, without anyone asking. On this machine interrupts go to EL1. And `hvc` goes from the kernel to the hypervisor.',
  'Step through these events and watch the floor.',
], [slide('s', 'step', 0, 7, 5, 1)], (g, at, v, { hand }) => {
  const Y = floors(g, { o: during(at(0), 0, 0.7) }), P = EV.map(([, l], i) => [i < 1 ? 150 : 150 + i * 29, Y(l)]), t = hand ? v.s : at(4) > 0 ? mix(3, 7, at(4)) : at(3) > 0 ? mix(2, 3, at(3)) : at(2) > 0 ? mix(1, 2, at(2)) : at(1), p = way(P, t / 7);
  range(Math.ceil(t)).forEach((i) => g.line([P[i], P[i + 1]], { c: P[i][1] === P[i + 1][1] ? 'soft' : P[i][1] > P[i + 1][1] ? 'yellow' : 'green', w: 2.5, upto: Math.min(1, t - i) })); core(g, p[0], p[1], at(0)); cap(g, EV[Math.round(t)][0], at(0), 'yellow', 262, 18);
});

lesson('5.1', 'Two maps in a row', [
  'An app uses addresses of its own. The kernel\'s map turns each page of them into what the kernel believes is physical memory.',
  'With a hypervisor below, that belief is only half true. Its own map turns those pages into the real ones.',
  'So every access goes through both. The offset inside the page never changes: 0x164 stays 0x164.',
  'A page missing from the first map is the kernel\'s business. The fault goes to EL1.',
  'A page missing from the second is the hypervisor\'s. The kernel may map what it likes, and still not get there.',
  'Take entries out of either map, and see who is told.',
], [slide('a', 'kernel\'s entry', 0, 1, 1, 1, (i) => ['none', 'there'][i]), slide('b', 'hypervisor\'s entry', 0, 1, 0, 1, (i) => ['none', 'there'][i])], (g, at, v, { hand }) => {
  const a = hand ? v.a : at(3) > 0 && at(4) <= 0 ? 0 : 1, b = hand ? v.b : at(4) > 0 ? 0 : 1, X = [20, 155, 290], N = ['app\'s address', 'kernel\'s "physical"', 'real memory'], V = ['0x410164', '0x0b3164', '0x89d164'];
  range(3).forEach((i) => { const o = i === 2 ? (hand ? 1 : at(1)) : during(at(0), i * 0.3, i * 0.3 + 0.5); words(g, N[i], X[i] + 45, 24, { size: 13, o }); range(6).forEach((k) => box(g, '', X[i], 40 + k * 26, 90, 24, { c: 'faint', o })); });
  const R = [1, 3, 4], y = (i) => 40 + R[i] * 26 + 12, run = hand ? 1 : at(3) > 0 || at(4) > 0 ? at(at(4) > 0 ? 4 : 3) : at(2) > 0 ? at(2) : 1; range(3).forEach((i) => { const o = i === 0 ? at(0) : i === 1 ? a * (hand ? 1 : at(0)) : a * b * (hand ? 1 : at(1)); if (o > 0.02) box(g, V[i], X[i], y(i) - 12, 90, 24, { size: 14, c: ['blue', 'green', 'yellow'][i], o }); });
  if (a) g.arrow([112, y(0)], [153, y(1)], { c: 'green', w: 2, upto: during(at(0), 0.4, 1) }); if (a && b) g.arrow([247, y(1)], [288, y(2)], { c: 'pink', w: 2, upto: hand ? 1 : at(1) }); words(g, 'map 1, by the kernel', 132, 212, { size: 13, c: 'green', o: at(0) }); words(g, 'map 2, by the hypervisor', 290, 212, { size: 13, c: 'pink', o: hand ? 1 : at(1) });
  if (hand || at(2) > 0) { const s = !a ? 'map 1 has no entry: a fault for the kernel' : !b ? 'map 2 has no entry: a fault for the hypervisor' : 'both maps agree: the byte arrives'; cap(g, s, during(run, 0.4, 1), a && b ? 'yellow' : 'red', 254, 15); if (a && b && !hand && run < 0.95) g.dot(way([[65, y(0)], [200, y(1)], [335, y(2)]], run), { c: 'ink', r: 5 }); if (!a) mark(g, false, 132, y(0), 1); else if (!b) mark(g, false, 267, y(1), 1); }
});

lesson('5.2', 'Walking the tables', [
  'How does the core find a page in the map? It cuts the address into pieces: nine bits, nine bits, nine bits, and twelve for the offset.',
  'The first nine bits are an index into a table with 512 entries of 8 bytes. Index 3 is at 3 × 8 = 0x18.',
  'That entry holds the address of the next table. The next nine bits pick an entry there.',
  'And once more. The last entry holds the page itself. Add the twelve bits of offset, and you have the byte.',
  'An entry has room for rights too: may an app use it, is it read only, may code in it run.',
  'Change the indexes, and follow the walk.',
], [slide('a', 'index 1', 0, 7, 3), slide('b', 'index 2', 0, 7, 5), slide('c', 'index 3', 0, 7, 2)], (g, at, v, { hand }) => {
  const I = hand ? [v.a, v.b, v.c] : [3, 5, 2], X = [24, 120, 216], T = ['0x81000', '0x82000', '0x83000'], C = ['blue', 'green', 'pink'], f = (i) => (hand ? 1 : at(i + 1));
  [...I.map((n) => n.toString(2).padStart(9, '0')), '0x2c4'].forEach((s, i) => box(g, s, 14 + i * 94, 18, 90, 28, { size: 13, c: C[i] ?? 'yellow', o: during(at(0), i / 6, i / 6 + 0.4) }));
  range(3).forEach((k) => { const o = f(k); if (o <= 0) return; code(g, T[k], X[k] + 34, 72, { size: 13, c: 'soft', o }); range(8).forEach((i) => box(g, i === I[k] ? low(8 * i) : '', X[k], 84 + i * 20, 68, 18, { size: 12, c: i === I[k] ? C[k] : 'faint', fill: i === I[k] ? 0.5 : 0.1, o })); const y = 93 + I[k] * 20; if (k < 2) { if (f(k + 1) > 0) g.arrow([X[k] + 70, y], [X[k + 1] - 4, 93], { c: C[k], w: 2, upto: f(k + 1) }); } else { g.arrow([X[2] + 70, y], [308, 128], { c: C[2], w: 2, upto: during(o, 0.4, 1) }); box(g, '', 312, 104, 70, 90, { c: 'yellow', o }); words(g, 'the page', 347, 92, { size: 12, o }); g.line([[312, 142], [312 + 70 * during(o, 0.6, 1), 142]], { c: 'yellow', w: 4 }); code(g, '+0x2c4', 347, 156, { size: 12, o: during(o, 0.6, 1) }); } });
  if (!hand && at(4) > 0) cap(g, 'page address | app | read only | run', at(4), 'pink', 268, 15); else if (hand) cap(g, `read ${I.map((n, k) => low(0x81000 + k * 0x1000 + 8 * n)).join(', ')}`, 1, 'yellow', 268, 14);
});

lesson('5.3', 'The second axis, and who may read', [
  'Levels are only one direction. Across them there is a second one: Normal state and Secure state.',
  'Memory is split the same way. A filter in front of it lets a Normal request reach only Normal pages.',
  'So the highest Normal level, EL2, still can\'t read a Secure page. Height is no ticket to the other side.',
  'In each column EL2 watches over its own EL1. pKVM does it on the Normal side, and Hafnium can on the Secure side.',
  'Devices make requests as well. They pass no core\'s map. A separate map, the SMMU, has to stop them.',
  'Choose who asks and for which page.',
], [slide('w', 'asking', 0, 3, 1, 1, (i) => ['Normal EL1', 'Normal EL2', 'Secure EL1', 'device'][i]), slide('p', 'page', 0, 1, 1, 1, (i) => ['Normal', 'Secure'][i])], (g, at, v, { hand }) => {
  const Q = [[62, 142, 0], [62, 92, 0], [172, 142, 1], [117, 236, 0]], N = [['kernel', 'pKVM'], ['trusted OS', 'Hafnium']], o = during(at(0), 0, 0.7);
  range(2).forEach((c) => { words(g, ['Normal', 'Secure'][c], 62 + c * 110, 20, { c: ['blue', 'red'][c], o }); range(3).forEach((l) => box(g, l === 0 ? 'apps' : N[c][l - 1], 12 + c * 110, 176 - l * 50, 100, 40, { size: 13, mono: false, c: ['blue', 'red'][c], fill: !hand && at(3) > 0 && at(4) <= 0 && l === 2 ? 0.2 + 0.4 * at(3) : 0.18, o })); }); box(g, 'EL3 monitor', 12, 32, 210, 28, { size: 13, mono: false, c: 'yellow', o });
  range(2).forEach((p) => { bx(g, `${['Normal', 'Secure'][p]} pages`, 300, 60 + p * 90, 90, 70, ['blue', 'red'][p], hand ? 1 : Math.max(0.3 * o, at(1)), 13); }); g.rect(278, 50, 8, 190, { c: 'yellow', w: 0, fill: 0.8, o: hand ? 1 : at(1) }); words(g, 'filter', 282, 254, { size: 12, o: hand ? 1 : at(1) });
  if (at(4) > 0) { box(g, 'device', 72, 224, 90, 28, { size: 13, mono: false, c: 'pink', o: at(4) }); if (!hand || v.w === 3) { words(g, 'SMMU', 242, 238, { size: 12, c: 'pink', o: at(4) }); g.rect(236, 146, 8, 80, { c: 'pink', w: 0, fill: 0.8, o: at(4) }); } }
  const go = (w, p, t) => { const [x, y, s] = Q[w], ok = s === p, e = [ok ? 298 : 272, ok ? 95 + p * 90 : mix(y, 95 + p * 90, 0.8)]; g.arrow([x + (w === 3 ? 48 : 52), y], e, { c: ok ? 'green' : 'red', w: 2.5, upto: t }); if (!ok) mark(g, false, 266, e[1] - 14, during(t, 0.7, 1)); return ok; };
  if (hand) { const ok = go(v.w, v.p, 1); cap(g, ok ? 'the byte arrives' : v.w === 2 ? 'marked Secure, it does not fit a Normal page' : 'refused by the filter', 1, ok ? 'green' : 'red', 280, 15); } else if (at(1) > 0 && at(2) <= 0) go(0, 0, at(1)); else if (at(2) > 0 && at(3) <= 0) go(1, 1, at(2)); else if (at(3) > 0 && at(4) <= 0) range(2).forEach((c) => g.arrow([102 + c * 110, 108], [102 + c * 110, 128], { c: 'yellow', w: 2.5, upto: at(3) })); else if (at(4) > 0) go(3, 0, at(4));
});
void brace; void right; void tab;
export default L;
