// Chapter 3, last part: two uses of quotients by the centre.
import { HUES, Q8, Q8N, clamp, dih, dihN, during, hud, link, math, node, pt, range, row, rowC, slider, table } from './lib.js';
const D3 = dih(3), N3 = dihN(3), G = [[dih(3), dihN(3), 'D_3'], [dih(4), dihN(4), 'D_4'], [Q8, Q8N, 'Q_8'], [dih(5), dihN(5), 'D_5'], [dih(6), dihN(6), 'D_6'], [dih(7), dihN(7), 'D_7']];

export default {
  3.12: {
    title: 'How often do two elements commute?',
    beats: [
      { say: 'The table of $D_4$ with a light in place $(a, b)$ whenever $ab = ba$. If the group were abelian, all $64$ would be lit.' },
      { say: 'The rows of the centre are full: here $e$ and $r^2$. We saw that $G/Z$ can\'t have $2$ or $3$ elements, so $Z$ is at most a quarter of a group that is not abelian.' },
      { say: 'In any other row, the lit places are the elements that commute with $a$: the centraliser of $a$, a subgroup that is not everything.' },
      { say: 'By Lagrange a proper subgroup is at most half the group. So every other row is at most half lit.' },
      { say: 'Add up: at most $\\frac14 \\cdot 1 + \\frac34 \\cdot \\frac12 = \\frac58$ of the table is lit.' },
      { say: 'So if more than five eighths of all pairs commute, then all do. $D_4$ sits exactly on the limit: $40$ of $64$.' },
      { say: 'Look at other groups. Which reach $\\frac58$?' },
    ],
    controls: [slider('k', 'group', 0, 5, 1, 0, (i) => ['D₃', 'D₄', 'Q₈', 'D₅', 'D₆', 'D₇'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, [m, names, nm] = G[end ? v.k : 1], n = m.length, s = 180 / (n + 1), row1 = (a) => range(n).filter((b) => m[a][b] === m[b][a]).length, order = range(n).sort((a, b) => row1(b) - row1(a) || a - b), lit = m.reduce((t, r, a) => t + row1(a), 0), z = range(n).filter((a) => row1(a) === n).length;
      table(g, m, { x: 16, y: 8, s, order, cols: order, names, size: Math.min(12, s * 0.55), paint: (_, i, j) => { const a = order[i], b = order[j], on = m[a][b] === m[b][a]; return !on ? 'faint' : i < z && (at(1) || end) ? 'green' : 'yellow'; }, fill: (i, j) => (m[order[i]][order[j]] === m[order[j]][order[i]] ? 0.55 : 0.5), text: false, show: (i, j) => (end ? 1 : clamp(at(0) * 2 * n - i - j)) }); hud(g); if (n < 9) order.forEach((a, i) => { math(g, names[a], 16 + s / 2, 8 + s * (i + 1.5), { size: 12 }); math(g, names[a], 16 + s * (i + 1.5), 8 + s / 2, { size: 12 }); });
      if (!end && at(2)) { const i = 2 + Math.min(5, Math.floor(at(2) * 5.99)) * (at(3) ? 0 : 1); g.rect(16 + s, 8 + s * (i + 1), s * n, s, { c: 'pink', w: 3, o: at(2) }); }
      const x = 222, W = { align: 'left', size: 15 }; if (!end) { math(g, '|Z| \\le \\tfrac14|G|', x, 40, { ...W, c: 'green', o: at(1) }); math(g, 'C(a) \\ne G', x, 72, { ...W, c: 'pink', o: at(2) }); math(g, '|C(a)| \\le \\tfrac12|G|', x, 102, { ...W, c: 'pink', o: at(3) }); rowC(g, 0, '\\tfrac14 \\cdot 1 + \\tfrac34 \\cdot \\tfrac12 = \\tfrac58', at(4), 'yellow', 18); rowC(g, 1.5, `\\tfrac{40}{64} = \\tfrac58`, at(5), 'green', 18); }
      else { math(g, nm, x, 40, { ...W, size: 18 }); math(g, `|Z| = ${z}`, x, 72, { ...W, c: 'green' }); rowC(g, 0, `\\tfrac{${lit}}{${n * n}} \\approx ${(lit / n / n).toFixed(3)}`, 1, 'yellow', 18); rowC(g, 1.5, lit * 8 === 5 * n * n ? '\\text{exactly }\\tfrac58' : '\\text{below }\\tfrac58 = 0.625', 1, 'ink'); }
    },
  },
  3.13: {
    title: 'A group acting on itself by conjugation',
    beats: [
      { say: 'For each $g$ let $c_g$ be the map $x \\mapsto gxg^{-1}$. It is an automorphism of $G$, called inner.' },
      { say: 'Doing $c_h$ and then $c_g$ is $c_{gh}$. So $g \\mapsto c_g$ is a homomorphism from $G$ to $\\operatorname{Aut}(G)$.' },
      { say: 'Its kernel: the $g$ with $gxg^{-1} = x$ for all $x$. That is the centre $Z$.' },
      { say: 'So $G/Z \\cong \\operatorname{Inn}(G)$, the group of inner automorphisms. The first isomorphism theorem again.' },
      { say: 'Take $G = S_3$, with three reflections. They generate the group, so an automorphism is settled by how it shuffles them: at most $6$.' },
      { say: 'The centre of $S_3$ is trivial, so there are $6$ inner ones already. So $\\operatorname{Aut}(S_3) = \\operatorname{Inn}(S_3) \\cong S_3$.' },
      { say: 'Choose $g$ and watch it shuffle the reflections of $D_3$. Every shuffle comes up exactly once.' },
    ],
    controls: [slider('g', '$g$', 0, 5, 1, 1, (x) => ['e', 'r', 'r²', 's', 'rs', 'r²s'][x])], fade: [4],
    draw(g, at, v) {
      const end = at(6) > 0, two = Math.max(at(4), end ? 1 : 0), inv = (a) => D3[a].indexOf(0), conj = (a, x) => D3[D3[a][x]][inv(a)];
      if (!two) { const X = [70, 200, 330]; ['x', 'hxh^{-1}', 'ghxh^{-1}g^{-1}'].forEach((s, i) => { hud(g); const o = i === 2 ? at(1) : at(0); g.rect(X[i] - 52, 64, 104, 44, { c: HUES[i], fill: 0.18, o }); math(g, s, X[i], 86, { size: i === 2 ? 14 : 16, o }); }); link(g, [122, 86], [148, 86], { gap: 2, c: 'yellow', o: at(0) }); link(g, [252, 86], [278, 86], { gap: 2, c: 'yellow', o: at(1) }); math(g, 'c_h', 135, 60, { c: 'yellow', o: at(0) }); math(g, 'c_g', 265, 60, { c: 'yellow', o: at(1) }); link(g, [70, 112], [330, 112], { gap: 6, bend: -36, c: 'green', upto: during(at(1), 0.3, 1) }); math(g, 'c_{gh}', 200, 166, { c: 'green', o: during(at(1), 0.5, 1) }); row(g, 0, '\\ker(g \\mapsto c_g) = Z(G)', at(2)); rowC(g, 1, 'G/Z(G) \\cong \\operatorname{Inn}(G)', at(3), 'yellow', 18); }
      else { const c = [200, 104], P = range(3, (i) => pt(c, 66, 90 - 120 * i)), a = end ? v.g : 1, R = [3, 4, 5]; hud(g); g.poly(P, { c: 'faint', fill: 0.1, o: two }); R.forEach((x, i) => node(g, N3[x], P[i], { c: HUES[i], r: 18, o: two, fill: 0.45 })); R.forEach((x, i) => { const j = R.indexOf(conj(a, x)); if (j !== i) link(g, P[i], P[j], { c: HUES[i], bend: 16, gap: 20, w: 3, upto: end ? 1 : at(4) }); }); math(g, `g = ${N3[a]}`, 62, 40, { c: 'yellow', o: two, size: 18 }); R.forEach((x, i) => math(g, `${N3[x]} \\mapsto ${N3[conj(a, x)]}`, 300, 70 + 28 * i, { align: 'left', size: 14, c: HUES[i], o: two })); rowC(g, 0, '|\\operatorname{Aut}(S_3)| \\le 3! = 6', two, 'ink'); rowC(g, 1, '|\\operatorname{Inn}(S_3)| = \\tfrac{6}{1} = 6', at(5), 'green'); }
    },
  },
};
