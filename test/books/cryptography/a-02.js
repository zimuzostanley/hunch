// Chapter 2: try every possible plugboard on 8 letters.
import { check, eq } from './kit.js';

const boards = []; const grow = (p) => { const i = p.indexOf(-1); if (i < 0) { boards.push(p); return; } const a = [...p]; a[i] = i; grow(a); for (let j = i + 1; j < 8; j++) if (p[j] < 0) { const b = [...p]; b[i] = j; b[j] = i; grow(b); } };
grow(Array(8).fill(-1));
check('enigma:2150', ({ a, ask, table }) => {
  eq(boards.length, 764); const idx = (c) => 'ABCDEFGH'.indexOf(c), rows = table(), R = [1, 2, 3].map((k) => rows.map((w) => idx(w[k]))), crib = [...ask.matchAll(/([A-H]) became ([A-H])/g)].map((m) => [idx(m[1]), idx(m[2])]);
  eq(crib.length, 3); const fine = boards.filter((P) => crib.every(([from, to], i) => P[R[i][P[from]]] === to)); eq(a, [...new Set(fine.map((P) => 'ABCDEFGH'[P[crib[0][0]]]))].sort().join(''));
});
