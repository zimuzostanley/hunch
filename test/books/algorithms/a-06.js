// Checks for the third pass, chapter 6. Heaps are walked as trees with real nodes, not by slot formulas.
import assert from 'node:assert/strict';
import { ordered, read } from './a-01.js';
import { add, arr, grab, judgeFlaw, lists, rows, sorted, upto } from './kit.js';

/** A tree with d children per node, filled level by level from a queue. Nodes know their number, parent and children. */
const fill = (n, d = 2, from = 1) => { const all = [], q = []; for (let i = 0; i < n; i++) { const x = { id: i + from, kids: [], up: null }; all.push(x); while (q.length && q[0].kids.length === d) q.shift(); if (q.length) { x.up = q[0]; q[0].kids.push(x); } q.push(x); } return all; };
const under = (x) => 1 + add(x.kids.map(under)), leaves = (x) => (x.kids.length ? add(x.kids.map(leaves)) : 1), tall = (x) => (x.kids.length ? 1 + Math.max(...x.kids.map(tall)) : 0), depth = (x) => (x.up ? 1 + depth(x.up) : 0);
const treeOf = (a) => { const t = fill(a.length); t.forEach((x, i) => { x.v = a[i]; }); return t; };
const fine = (x) => x.kids.every((c) => c.v <= x.v && fine(c));
const drop = (x) => { const m = x.kids.filter((c) => c.v > x.v).sort((p, q) => q.v - p.v)[0]; if (m) { [x.v, m.v] = [m.v, x.v]; drop(m); } };
const wrong = (t) => t.filter((x) => x.up && x.v > x.up.v).length;

export default {
  'heap-counting': [
    (q) => { const [n, i] = grab(q.ask, /holds (\d+) keys .* top is slot (\d+)\./), x = fill(n)[i - 1]; return [under(x), leaves(x), tall(x)]; },
    (q) => { const [n] = read(q.ask, /holds (\d+) keys/), t = fill(n)[0]; return t.kids.map(under); },
    (q) => { const [d, n, i] = grab(q.ask, /up to (\d+) children .* A\[0\.\.(\d+)\].* first child of node (\d+),/), t = fill(n + 1, d, 0), x = t[i]; return [x.kids[0].id, x.up.id, depth(t[n])]; }],
  'mending-order': [
    (q) => { const t = treeOf(arr(q.ask)); return [wrong(t), t.filter((x) => x.kids.every(fine)).length]; },
    (q) => { const t = treeOf(arr(q.ask)); t.filter((x) => x.kids.length).forEach(drop); return [t[0].v, wrong(t)]; }],
  'heap-proofs': [
    (q) => { const [n, m] = grab(q.claim, /On (\d+) keys, .* i = (\d+) down/), t = fill(Number(n)); assert.equal(t.filter((x) => x.kids.length).length, m); const [a, b] = grab(q.lines[0], /Slots (\d+) to (\d+) have no children/); assert.deepEqual([a, b], [m + 1, n]); assert.ok(t.slice(m).every((x) => !x.kids.length)); return ordered(q, [q.needs[5].includes(0) && q.needs[5].includes(4), 'start and step'], [q.needs[2].includes(1), 'children need the assumption']); },
    (q) => { const [n, k, i, j] = grab(q.claim, /on (\d+) keys has finished (\d+) rounds?\. A\[1\.\.(\d+)\] is a max-heap, and A\[(\d+)\.\./); assert.equal(i + k, n); assert.equal(j, i + 1); return ordered(q, [q.needs[1].includes(0), 'the exchange needs the maximum'], [q.needs[4].includes(3), 'the sink needs its assumption']); },
    (q) => { const [n, a, b, i, kid] = grab(q.claim, /array of (\d+) keys the subtrees at slots (\d+) and (\d+) .* Max-Heapify\(A, (\d+)\) .* Suppose A\[(\d+)\]/), t = fill(n), x = t[i - 1]; assert.deepEqual(x.kids.map((c) => c.id), [a, b]); assert.ok(x.kids.some((c) => c.id === kid)); const other = a + b - kid;
      return judgeFlaw(q, [[/largest key of the whole subtree/, true], [/largest key of the whole array/, false, /not the root/], [/^Slot (\d+) is untouched/, (m) => Number(m[1]) === other], [/may have to be repaired as well/, false, /touched only one child/], [/^Slot (\d+) now holds a smaller key than before, and/, (m) => Number(m[1]) === kid], [/so the work is done/, false, /goes on one level lower/], [/on a tree one level lower/, true], [/induction on the slot number/, false, /numbers grow/], [/at most (\d+) levels/, (m) => Number(m[1]) === depth(t[n - 1])]]); }],
  'many-lists': [
    (q) => { const Q = lists(q.ask), [t] = grab(q.ask, /After (\d+) keys have/); for (const l of Q) assert.deepEqual(l, sorted(l)); const at = Q.map(() => 0); for (let s = 0; s < t; s++) { let b = -1; Q.forEach((l, i) => { if (at[i] < l.length && (b < 0 || l[at[i]] < Q[b][at[b]])) b = i; }); at[b]++; } const fr = Q.map((l, i) => l[at[i]]).filter((x) => x !== undefined); return [fr.length, add(fr), Math.min(...fr)]; },
    (q) => { const [k, m] = grab(q.ask, /^(\d+) sorted lists of (\d+) keys/); let a = 0, len = m; for (let i = 1; i < k; i++) { len += m; a += len; } let b = 0, L = upto(k).map(() => m); while (L.length > 1) { const N = []; for (let i = 0; i < L.length; i += 2) { N.push(L[i] + L[i + 1]); b += L[i] + L[i + 1]; } L = N; } return [a, b]; }],
  'equal-keys': [
    (q) => rows(q).sort((x, y) => x[1].localeCompare(y[1]) || x[2] - y[2]).map((x) => x[0]).join(' '),
    (q) => { const A = grab(q.ask, /records (.*?) are sorted/)[0].split(', ').map((s) => ({ v: Number(s[0]), l: s[1] })), t = fill(A.length); t.forEach((x, i) => { x.r = A[i]; }); const live = new Set(t), go = (x) => { let m = null; for (const c of x.kids) if (live.has(c) && c.r.v > (m ?? x).r.v) m = c; if (m) { [x.r, m.r] = [m.r, x.r]; go(m); } }; [...t].reverse().forEach(go); for (let i = t.length - 1; i > 0; i--) { [t[0].r, t[i].r] = [t[i].r, t[0].r]; live.delete(t[i]); go(t[0]); } assert.ok(t.every((x, i) => !i || t[i - 1].r.v <= x.r.v)); return t.map((x) => x.r.l).join(' '); }],
};
