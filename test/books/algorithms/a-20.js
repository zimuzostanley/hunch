// Checks for the third pass, chapter 20. Heaps are run here with nodes that know their parent, links are made by searching for any equal pair, and smallest sizes come from trying all allowed children.
import assert from 'node:assert/strict';
import { only, ordered } from './a-01.js';
import { judgeFlaw, plain, rows, sorted, upto } from './kit.js';

const amount = (x) => Number(String(x).replace(/,/g, '').replace('−', '-'));
const nat = (s, re) => { const m = plain(s).match(re); assert.ok(m, `cannot read ${re} in ${s}`); return m.slice(1).map(amount); };
const listOf = (s) => s.split(/, | and /).map(Number);
/** Root list with degrees: takes the roots in turn, and for each new one links as long as another settled root has the same degree. */
const settle = (R) => { let done = [], links = 0; for (const [k, d] of R) { let x = { k, d }, y; while ((y = done.find((z) => z.d === x.d))) { done = done.filter((z) => z !== y); x = { k: Math.min(x.k, y.k), d: x.d + 1 }; links++; } done.push(x); } return { done: done.sort((a, b) => a.d - b.d), links }; };
const merge2 = (n) => settle(upto(n).map((i) => [i, 0])).done.length;
/** The heap from the table: nodes with parent and mark. */
const read = (q) => { const [, p, m] = [0, rows(q)[0], rows(q)[1]], K = q.show.table.head.slice(1); return Object.fromEntries(K.map((k, i) => [k, { p: p[i + 1] === '–' ? null : String(p[i + 1]), m: m[i + 1] === 'yes' }])); };
const lose = (H, k) => { if (H[k].p === null) return 0; if (!H[k].m) { H[k].m = true; return 0; } return away(H, k); };
const away = (H, k) => { const p = H[k].p; H[k] = { p: null, m: false }; return 1 + lose(H, p); };
const fib = (n) => (n < 3 ? 1 : (() => { let a = 1, b = 1; for (let i = 2; i < n; i++) [a, b] = [b, a + b]; return b; })());

export default {
  'lazy-trees': [
    (q) => { const m = plain(q.ask).match(/the first (.*?), the second (.*?)\. Then Union makes them one, and (.*?) are inserted/), K = m.slice(1).flatMap(listOf); assert.equal(new Set(K).size, K.length); return [K.length, sorted(K)[0]]; },
    (q) => { const [a, b] = nat(q.ask, /gets (\d+) keys by Insert\. Then Extract-Min runs, and after that (\d+) more/); const first = merge2(a - 1) + b; return [first, merge2(a - 1 + b - 1)]; }],
  'degree-drawers': [
    (q) => { const K = q.show.table.head.slice(1), D = rows(q)[0].slice(1), { done, links } = settle(K.map((k, i) => [k, D[i]])); return [links, done.at(-1).k]; },
    (q) => { const K = listOf(plain(q.ask).match(/gets the keys (.*?) by Insert/)[1]), m = Math.min(...K); return settle(K.filter((k) => k !== m).map((k) => [k, 0])).done.map((x) => x.k).join(' '); },
    (q) => { const [t, m] = nat(q.ask, /has (\d+) trees and (\d+) marked/), [d, left] = nat(q.ask, /which has (\d+) children, and links until (\d+) tree/); let trees = t - 1, cost = 0; for (let i = 0; i < d; i++) { trees++; cost++; } let links = 0; while (trees > left) { trees--; links++; cost++; } return [links, cost + (trees + 2 * m) - (t + 2 * m)]; }],
  'cut-and-mark': [
    (q) => { const H = read(q), [, x] = q.ask.match(/makes (\d+) the smallest/); const c = away(H, x); return [c, Object.values(H).filter((n) => n.m).length]; },
    (q) => { const H = read(q), [, x] = q.ask.match(/first makes (\d+) the smallest/), [, y] = q.ask.match(/of all, then (\d+)\./); away(H, x); away(H, y); return sorted(Object.keys(H).filter((k) => H[k].p === null).map(Number)).join(' '); }],
  'coins-on-marks': [
    (q) => { const [c, w] = nat(q.ask, /makes (\d+) cuts, each costing (\d+)/), a = Number(q.ask.match(/Φ = t \+ (\d*)m/)[1] || 1); /* cut by cut: the first hits an unmarked node */ let sum = w + 1; for (let i = 1; i < c; i++) sum += w + 1 - a; return sum + a; },
    (q) => { const [w] = nat(q.ask, /each cut costs (\d+)/), p = Number(q.ask.match(/Φ = (\d*)t/)[1] || 1), [c] = nat(q.ask, /with (\d+) cuts/), total = (a, n) => w * n + p * n + a * (1 - (n - 1)); let a = 0; while (total(a, 1000) > total(a, 10)) a++; return [a, total(a, c)]; },
    (q) => { const [x] = nat(q.claim, /and ([\d,]+) of them are Decrease-Key/); assert.ok(q.claim.includes(`fewer than ${(2 * x).toLocaleString('en-GB')} cuts`)); assert.deepEqual(nat(q.lines[4], /most ([\d,]+) \+ ([\d,]+) cuts/), [x, x - 1]); return ordered(q, [q.needs[3].includes(1) && q.needs[3].includes(2), 'the count needs making and taking'], [q.needs[4].includes(3), 'the end needs the count']); },
    (q) => { const [c] = nat(q.claim, /makes ([\d,]+) cuts/); return judgeFlaw(q, [[/^Count 1 for each cut/, true], [/^(Each cut makes a new root|The nodes cut off join)/, (m) => m[1].startsWith('Each'), /tree of its own/], [/^All cuts (but the first )?were made.*So ([\d,]+) marks go/, (m) => Boolean(m[1]) && amount(m[2]) === c - 1, /too small, marked or not/], [/^(At the end|Along)/, (m) => m[1] === 'At the end', /goes unmarked/], [/^So Φ changes by at most/, (m, l) => /makes 4\.$/.test(l), /counts twice/]]); }],
  'child-degrees': [
    (q) => only(q, (o, i) => { const D = rows(q)[i].slice(1); /* can the children be put into an order where the i-th has at least i − 2? */ const go = (left, at) => !left.length || left.some((d, j) => d >= at - 2 && go(left.filter((_, k) => k !== j), at + 1)); return !go(D, 1); }),
    (q) => { const [i] = nat(q.claim, /is the (\d+)(?:st|nd|rd|th) of/), [least] = nat(q.claim, /at least (\d+) child/); assert.equal(least, i - 2); return ordered(q, [q.needs[3].includes(2), 'the loss counts from the link'], [q.needs[4].includes(1) && q.needs[4].includes(3), 'the end needs both']); },
    (q) => { const [d] = nat(q.claim, /with (\d+) children/); assert.ok(q.claim.includes(`F_{${d + 2}}`)); const s = [1]; for (let k = 1; k <= 20; k++) s.push(1 + upto(k + 1, 1).reduce((t, i) => t + s[Math.max(0, i - 2)], 0)); s.forEach((x, k) => assert.equal(x, fib(k + 2))); return judgeFlaw(q, [[/^s\(0\) = 1/, true], [/^The i-th child has at least i [−-] (\d) children, for i from 2 to (\d+)\./, (m) => { assert.equal(Number(m[2]), d); return m[1] === '2'; }, /lost one since/], [/s\(d [−-] (\d)\)\. The 2 stands/, (m) => m[1] === '2', /number d, has at least d [−-] 2/], [/^By assumption/, (m, l) => l.includes('2+F_2+F_3'), /index j \+ 2/], [/^And \$1/, (m, l) => l.includes('F_{d+2}'), /Try d = 2/]]); }],
  'worth-the-heap': [
    (q) => { const [V, E] = nat(q.ask, /has ([\d,]+) vertices and ([\d,]+) edges/), k = Math.log2(V); assert.ok(E <= (V * V) / 2); return [V * k + E * k, V * k + E]; },
    (q) => { const k = Number(q.ask.match(/2\^\{(\d+)\}/)[1]), [b, c] = nat(q.ask, /takes (\d+) ns in the binary heap and (\d+) ns/); let d = 1; while (c * (k + d) >= b * (1 + d) * k) d++; return d; },
    (q) => { const F = { 1: () => 1, 'lg lg n': (m) => Math.log2(m), '√(lg n)': (m) => Math.sqrt(m), 'lg n': (m) => m, '√n': (m) => 2 ** (m / 2) }; /* m = lg n; sorting costs n · (insert + extract) and must reach n · m */ return only(q, (o, i) => { const [, a, b] = rows(q)[i], share = (m) => (F[a](m) + F[b](m)) / m; return share(1000) < share(10) * 0.5; }); }],
};
