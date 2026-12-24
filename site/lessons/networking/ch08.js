// Chapter 8: three switches agree which cable to switch off.
import { mix } from '../stage.js';
import { lesson, slide, cross } from './lib.js';

const AT = [[200, 62], [84, 214], [316, 214]], LINKS = [[0, 1], [0, 2], [1, 2]], NAME = ['S1', 'S2', 'S3'];
/** Roles of both ends of every live link: R root port, D designated, B blocked. */
const tree = (prio, cut) => {
  const id = prio.map((p, i) => p * 10 + i), live = LINKS.filter((_, k) => k !== cut), root = id.indexOf(Math.min(...id)), nbrs = (u) => live.filter((l) => l.includes(u)).map((l) => (l[0] === u ? l[1] : l[0]));
  const cost = [9, 9, 9]; cost[root] = 0; for (let pass = 0; pass < 3; pass++) for (let u = 0; u < 3; u++) for (const w of nbrs(u)) cost[u] = Math.min(cost[u], cost[w] + 1);
  const rp = [0, 1, 2].map((u) => (u === root ? -1 : nbrs(u).sort((a, b) => cost[a] - cost[b] || id[a] - id[b])[0]));
  const role = (u, v) => (u === root ? 'D' : rp[u] === v ? 'R' : cost[u] < cost[v] || (cost[u] === cost[v] && id[u] < id[v]) ? 'D' : 'B');
  return { root, live, ends: live.map(([u, v]) => [role(u, v), role(v, u)]) };
};
lesson('8.1', 'Three switches agree to switch one cable off', [
  'Three switches, every pair cabled. That is a loop, and a loop is fatal. They must agree to stop using one cable, with nobody in charge.',
  'Each switch has an ID: a priority you can set, then its own hardware address. To begin with, every switch claims to be the root of the tree.',
  'They exchange claims, and the lowest ID wins. The priorities are equal here, so the lowest address decides: S1 is the root.',
  'Each of the others marks the port with the cheapest path to the root. That is its root port, R.',
  'On the cable S2 to S3, both ends are equally far from the root. The lower ID, S2, keeps its end open. S3 blocks its end.',
  'No loop is left, and the spare cable waits. Lower the priority of S3, or cut a cable, and watch the tree redraw itself.',
], [slide('p', 'S3 priority', 0, 1, 0, 1, (x) => (x ? '4096' : '32768')), slide('c', 'cut cable', 0, 3, 0, 1, (x) => ['none', 'S1-S2', 'S1-S3', 'S2-S3'][x])], (g, at, v) => {
  const end = at(5), prio = [32768, 32768, end && v.p ? 4096 : 32768], cut = end ? v.c - 1 : -1, t = tree(prio, cut), stage = end ? 4 : at(4) > 0 ? 4 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0, fade = end ? 1 : [at(0), at(1), at(2), at(3), at(4)][stage];
  LINKS.forEach(([u, w], k) => { const dead = k === cut, li = t.live.findIndex((l) => l[0] === u && l[1] === w), ends = li >= 0 ? t.ends[li] : null, blocked = ends && stage >= 4 && ends.includes('B');
    g.line([AT[u], AT[w]], { c: dead ? 'faint' : blocked ? 'red' : stage >= 3 ? 'green' : 'soft', w: dead ? 1.5 : 3, dash: dead || blocked, o: at(0) });
    if (!ends) return; [[u, w, ends[0]], [w, u, ends[1]]].forEach(([a, b, role]) => { const p = mix(AT[a], AT[b], 0.24); if (role === 'R' && stage >= 3) g.text('R', p, { size: 13, bold: true, c: 'blue', dx: a && b ? 0 : (a || b) === 1 ? -15 : 15, dy: a && b ? -12 : 0, o: stage === 3 ? fade : 1 }); if (role === 'B' && stage >= 4) { cross(g, p, 7, { c: 'red', w: 3, o: stage === 4 ? fade : 1 }); g.text('blocked', p, { size: 12, c: 'red', dy: a === 0 ? 0 : 18, dx: a === 0 ? 34 : 0, o: stage === 4 ? fade : 1 }); } }); });
  AT.forEach((p, i) => { const isRoot = stage >= 2 && i === t.root; g.node(NAME[i], p, { c: isRoot ? 'yellow' : 'blue', o: at(0), r: 17 });
    g.text(`${prio[i]}.0${i + 1}`, [p[0], p[1] + (i ? 32 : -30)], { size: 12, c: 'soft', o: at(1), mono: true });
    if (stage === 1) g.text('root = me', [p[0] + (i === 1 ? 0 : 0), p[1] + (i ? 48 : -46)], { size: 12, c: 'yellow', o: fade });
    if (isRoot) g.text('root', [p[0] + (i === 0 ? 44 : 0), p[1] + (i ? 48 : 0)], { size: 13, bold: true, c: 'yellow', o: stage === 2 ? fade : 1 }); });
  const loop = t.live.length === 3, b = t.live.map((l, k) => [l, t.ends[k]]).find(([, e]) => e.includes('B'));
  g.text(!end ? '' : !loop ? 'no loop is left, so nothing is blocked' : `${NAME[b[0][b[1].indexOf('B')]]} blocks its port towards ${NAME[b[0][1 - b[1].indexOf('B')]]}`, [200, 286], { size: 14, bold: true, c: loop ? 'red' : 'green', o: end });
});
