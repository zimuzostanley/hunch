// Checks for the third pass, chapter 19. Groups are kept as plain sets and lists here, trees are rebuilt from the shown parents, and possible trees are found by trying every way to join.
import assert from 'node:assert/strict';
import { only, ordered } from './a-01.js';
import { add, judgeFlaw, plain, rows, sorted, upto } from './kit.js';

const amount = (x) => Number(String(x).replace(/,/g, ''));
const nat = (s, re) => { const m = plain(s).match(re); assert.ok(m, `cannot read ${re} in ${s}`); return m.slice(1).map(amount); };
const couples = (s) => [...s.matchAll(/(\w)[∪–](\w)/g)].map((m) => [m[1], m[2]]);
/** Groups as lists of members: each entry of the result says whether the join merged two of them. */
const merge = (V, E) => { let G = V.map((v) => [v]); const news = E.map(([a, b]) => { const x = G.find((g) => g.includes(a)), y = G.find((g) => g.includes(b)); if (x === y) return false; G = [...G.filter((g) => g !== x && g !== y), [...x, ...y]]; return true; }); return { G, news }; };
const parents = (q) => { const c = q.show.table; return Object.fromEntries(c.head.slice(1).map((v, i) => [v, c.rows[0][i + 1]])); };
const climb = (p, x) => (p[x] === x ? [x] : [x, ...climb(p, p[x])]);
/** Linking by rank with nodes as objects. check says whether equal roots are left alone. */
const ranked = (V, E, check = true) => { const N = Object.fromEntries(V.map((v) => [v, { v, up: null, rank: 0 }])), root = (x) => { while (x.up) x = x.up; return x; }; for (const [a, b] of E) { const u = root(N[a]), v = root(N[b]); if (u === v) { if (!check) u.rank++; continue; } if (u.rank > v.rank) v.up = u; else { u.up = v; if (u.rank === v.rank) v.rank++; } } return { N, root }; };
/** All shapes that linking by rank can build, as strings, by number of members. */
const SHAPES = (() => { const key = (kids) => `(${[...kids].sort().join('')})`, S = [null, new Map([[key([]), { kids: [], rank: 0 }]])]; for (let n = 2; n <= 8; n++) { S.push(new Map()); for (let a = 1; a < n; a++) for (const [, x] of S[a]) for (const [ky, y] of S[n - a]) if (x.rank >= y.rank) { const kids = [...x.kids, ky]; S[n].set(key(kids), { kids, rank: x.rank + (x.rank === y.rank) }); } } return S; })();
const shapeOf = (V, p) => { const root = V.find((v) => p[v] === v), go = (v) => `(${V.filter((w) => w !== v && p[w] === v).map(go).sort().join('')})`; return go(root); };
const lgDown = (n) => { let k = 0; while (n > 1) { n = Math.floor(n / 2); k++; } return k; };
const times = (f, n, x) => { for (let i = 0; i < n; i++) { x = f(x); if (x > 1e13) return Infinity; } return x; };
const level = (c, k) => (j) => (k === 1 && j > 500 ? j + (j + 1) * c : k ? times(level(c, k - 1), j + 1, j) : j + c);
const pow2 = (s) => s.replace(/\s/g, '');

export default {
  'group-leaders': [
    (q) => { const [n] = nat(q.ask, /^(\d+) computers/), V = [...'ABCDEFGHIJKL'].slice(0, n), E = couples(q.ask.slice(q.ask.indexOf(':'))), { G, news } = merge(V, E); return [G.length, news.indexOf(false) + 1]; },
    (q) => { const [n, m, g] = nat(q.ask, /has (\d+) vertices and (\d+) edges.*there are (\d+) group/); let k = 0, left = n; while (left > g) { left--; k++; } assert.ok(k <= m); return [k, m - k]; }],
  'shorter-list': [
    (q) => { const E = couples(q.ask); let a = 0, b = 0, G = [...new Set(E.flat())].map((v) => [v]); for (const [x, y] of E) { const X = G.find((g) => g.includes(x)), Y = G.find((g) => g.includes(y)); assert.notEqual(X, Y); a += Y.length; b += Math.min(X.length, Y.length); G = [...G.filter((g) => g !== X && g !== Y), X.concat(Y)]; } assert.equal(G.length, 1); return [a, b]; },
    (q) => { const [c, n] = nat(q.ask, /costs (\d+)\. (\d+) single/); /* small numbers: try every split; the count of 1 bits below n gives the same */ const W = [0, 0]; for (let m = 2; m <= Math.min(n, 60); m++) W.push(Math.max(...upto(m, 1).map((a) => Math.min(a, m - a) + W[a] + W[m - a]))); let ones = 0; for (let i = 0; i < n; i++) for (let j = i; j; j >>= 1) ones += j & 1; if (n < 60) assert.equal(W[n], ones); return [c * ones, c * add(upto(n))]; },
    (q) => { const [n] = nat(q.claim, /^([\d,]+) members/), [e] = nat(q.claim, /at most (\d+) times/); assert.equal(e, lgDown(n)); assert.equal(nat(q.lines[3], /power \d+ is ([\d,]+)/)[0], 2 ** (e + 1)); assert.ok(2 ** (e + 1) > n); return ordered(q, [q.needs[2].includes(1), 'the power needs the doubling'], [q.needs[4].includes(3), 'the end needs both']); },
    (q) => { const [n] = nat(q.claim, /^([\d,]+) members/), e = lgDown(n); return judgeFlaw(q, [[/^Take a member/, true], [/^So after that.*has (at least|exactly) twice/, (m) => m[1] === 'at least', /much longer/], [/^Between these moments/, (m, l) => /never gets shorter/.test(l), /Shorter lists may join/], [/^After k messages/, (m, l) => /2 to the power k/.test(l) && l.includes(`at most ${e}.`), /gives a power/], [/^That holds for each/, (m, l) => /of the [\d,]+ members/.test(l), /messages to one member/]]); }],
  'link-by-rank': [
    (q) => { const { N } = ranked([...'ABCDEFGH'], couples(q.ask)), all = Object.values(N), R = all.filter((x) => !x.up).sort((a, b) => b.rank - a.rank)[0], under = (x) => 1 + add(all.filter((y) => y.up === x).map(under)); return [R.rank, all.filter((y) => y.up === R).length, under(R)]; },
    (q) => { const V = [...'ABCDEF'], E = couples(q.ask), m = (c) => Math.max(...Object.values(ranked(V, E, c).N).map((x) => x.rank)); return [m(true), m(false)]; },
    (q) => { const V = q.show.table.head.slice(1); return only(q, (o, i) => { const p = Object.fromEntries(V.map((v, j) => [v, rows(q)[i][j + 1]])); assert.ok(V.every((v) => climb(p, v).length <= V.length)); return SHAPES[V.length].has(shapeOf(V, p)); }); }],
  'rank-needs-size': [
    (q) => { const [n] = nat(q.ask, /^([\d,]+) members/), [k] = nat(q.ask, /have rank (\d+)|with rank (\d+)/).filter((x) => !Number.isNaN(x)); let least = 1, r = 0; while (least * 2 <= n) { least *= 2; r++; } let left = n, c = 0; const need = add(upto(k).map((i) => 2 ** i)) + 1; c = (left - (left % need)) / need; return [r, c]; },
    (q) => { const [h] = nat(q.claim, /(?:height|rank) (\d+) /); assert.ok(pow2(q.claim).includes(`2^{${h}}`)); return ordered(q, [q.needs[4].includes(3), 'the second case needs its size'], [q.needs[3].includes(2), 'the cases come one after the other']); },
    (q) => { const [n] = nat(q.claim, /^([\d,]+) members/), e = lgDown(n); assert.ok(q.claim.includes(`higher than ${e}`)); return judgeFlaw(q, [[/^A root of rank r has at least/, true], [/^If two roots of different rank/, (m, l) => /gets more members/.test(l), /hangs below it/], [/^If both have rank r/, (m, l) => pow2(l).includes('2^r+2^r=2^{r+1}'), /added, not multiplied/], [/^So \$2\^r/, (m, l) => /\\le/.test(l) && l.includes(`at most ${e}.`), /more members than there are/], [/^The height of a tree is never (more|less)/, (m) => m[1] === 'more', /lower limit/]]); }],
  compress: [
    (q) => { const p = parents(q), [, x] = q.ask.match(/Find-Set\((\w)\)/), [, y] = q.ask.match(/from (\w) to the root afterwards/), w = climb(p, x), after = { ...p }; w.forEach((v) => { after[v] = w[w.length - 1]; }); return [Object.keys(p).filter((v) => p[v] !== after[v]).length, climb(after, y).length - 1]; },
    (q) => { const A = plain(q.ask).match(/called for (.*?), one after/)[1].split(/, | and /).map(Number); /* a member is still as in the chain as long as no walk passed it, and every walk passes all members below its start */ let done = 0, t = 0; for (const x of A) { t += x <= done ? 1 : x - done + (done ? 1 : 0); done = Math.max(done, x); } return [t, add(A)]; },
    (q) => { const V = q.show.table.head.slice(1); return only(q, (o, i) => { const row = rows(q)[i].slice(1), p = Object.fromEntries(V.map((v, j) => [v, row[j][0]])), k = Object.fromEntries(V.map((v, j) => [v, Number(row[j].slice(1))])); return V.some((v) => { const w = climb(p, v); return w.some((x, j) => j && k[x] <= k[w[j - 1]]); }) || V.some((v) => p[v] === v && 2 ** k[v] > V.filter((x) => climb(p, x).includes(v)).length); }); }],
  'climbing-ranks': [
    (q) => { const K = plain(q.ask).match(/the ranks are (.*?)\. A step/)[1].split(/, | and /).map(Number), [L] = nat(q.ask, /What are (\d+) such walks/), B = [[0, 0], [1, 1], [2, 2], [3, 4], [5, 16], [17, 65536]], b = K.map((k) => B.findIndex(([x, y]) => k >= x && k <= y)); assert.deepEqual(K, sorted(K)); const walk = new Set(b).size - 1; return [walk, K.length - 1 - walk, walk * L]; },
    (q) => { const [k] = nat(q.claim, /which is (\d+)\.$/); assert.ok(q.lines[1].includes(`above ${k}.`)); return ordered(q, [q.needs[1].includes(0), 'the first parent comes first'], [q.needs[4].includes(3), 'the new parent must be named']); },
    (q) => { const [n] = nat(q.claim, /^([\d,]+) members/), e = lgDown(n); return judgeFlaw(q, [[/^When a root goes below/, true], [/^After that, the rank of the lower one/, (m, l) => /never changes/.test(l), /leaves all ranks alone/], [/^Compression gives a member/, (m, l) => /higher rank than the old parent, or it is the same one/.test(l), /some steps further/], [/^So on every path/, (m, l) => /rise with each step/.test(l), /lie far apart/], [/^With ([\d,]+) members no rank is above (\d+)\./, (m, l) => { assert.equal(amount(m[1]), n); return Number(m[2]) === e && l.includes(`at most ${e} steps`); }, /limit the length from above/]]); }],
  ladder: [
    (q) => { const [c] = nat(q.ask, /= j \+ (\d+)\./), [a, b] = nat(q.ask, /What are A₁\((\d+)\) and A₂\((\d+)\)/); return [level(c, 1)(a), level(c, 2)(b)]; },
    (q) => { const [c] = nat(q.ask, /= j \+ (\d+),/), [j, n] = nat(q.ask, /for which Aₖ\((\d+)\) is at least ([\d,]+)\?/); let k = 0; while (k < 4 && level(c, k)(j) < n) k++; return [level(c, 2)(j), k]; }],
  'path-halving': [
    (q) => { const [d] = nat(q.ask, /x is (\d+) steps/); let p = upto(d + 1).map((i) => Math.max(0, i - 1)), first = 0, calls = 0; const steps = () => { let x = d, c = 0; while (x) { x = p[x]; c++; } return c; }; while (steps() > 1) { let x = d; while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } calls++; first ||= steps(); } return [first, calls]; },
    (q) => { const p = parents(q), [, x] = q.ask.match(/Find-Set\((\w)\)/), w = climb(p, x); return w.slice(0, -1).map((v, i) => (i % 2 ? w[i + 1] : w[Math.min(i + 2, w.length - 1)])).join(' '); }],
  'next-free': [
    (q) => { const [n, m] = nat(q.ask, /Places 1 to (\d+) are free\. (\d+) cars/), W = plain(q.ask).match(/want places ([\d, ]+)\./)[1].split(', ').map(Number); assert.equal(W.length, m); let free = upto(n + 1, 1), last = 0, far = 0; for (const w of W) { last = free.find((x) => x >= w); free = free.filter((x) => x !== last); far += last - w; } return [last, far]; },
    (q) => { const L = q.ask.match(/is in it: (.*?)\. Which/)[1].split(', '); let bag = [], out = []; for (const x of L) if (x === 'E') { bag = sorted(bag); out.push(bag.shift()); } else bag.push(Number(x)); return out.join(' '); }],
};
