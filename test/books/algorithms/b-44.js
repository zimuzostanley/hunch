// Checks for chapter 44: machines are run on every word, grammars are spelled out, programs and collectors are followed step by step.
import assert from 'node:assert/strict';
import { add, closure, grab, graphOf, judged, plain, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const lines = (q) => plain(q.show.code).split('\n');
const names = (s) => (s === 'none' || s === 'nothing' ? [] : s.split(', '));
const has = (s) => s === 'yes';

// ---------- Machines
const machine = (q) => Object.fromEntries(rows(q).map(([v, a, b, good]) => [v, { a: names(a), b: names(b), good: has(good) }]));
/** All states at the ends of all ways for a word, way by way. */
const ends = (M, w, at = 'A') => (w ? M[at][w[0]].flatMap((v) => ends(M, w.slice(1), v)) : [at]);
const uniq = (a) => [...new Set(a)].sort();
const words = (n) => (n ? words(n - 1).flatMap((w) => [`${w}a`, `${w}b`]) : ['']);

// ---------- Grammars. A place is a rule with all that still follows it.
const isRule = (c) => /^[A-Z]$/.test(c);
const read = (L) => Object.fromEntries(L.map((l) => l.split(' → ')).map(([x, a]) => [x, a.split(' | ').map((w) => (w === 'ε' ? '' : w.replace(/ /g, '')))]));
/** Which letters can stand first in what a string of signs turns into. */
const heads = (G, w) => { const seen = new Set([w]), out = new Set(), todo = [w]; while (todo.length) { const x = todo.pop(); if (!x) continue; if (!isRule(x[0])) { out.add(x[0]); continue; } for (const a of G[x[0]]) { const y = a + x.slice(1); if (!seen.has(y)) { seen.add(y); todo.push(y); } } assert.ok(seen.size < 5000); } return out; };
const places = (G) => { const seen = new Set(['S#']), todo = ['S#']; for (const p of todo) for (const w of G[p[0]]) [...w].forEach((c, i) => { const z = c + w.slice(i + 1) + p.slice(1); if (isRule(c) && !seen.has(z)) { seen.add(z); todo.push(z); } }); assert.ok(todo.length < 5000); return todo; };
const signs = (Z) => [...Z].sort((a, b) => (a === '#') - (b === '#') || (a < b ? -1 : 1));

/** Joins signs from the strongest to the weakest, by editing the row itself. */
const joinAll = (T, strong) => { const t = [...T]; for (const [ops, side] of strong) for (;;) { const at = t.map((x, i) => (ops.includes(x) ? i : -1)).filter((i) => i >= 0); if (!at.length) break; const i = side === 'left' ? at[0] : at.at(-1), [a, o, b] = t.slice(i - 1, i + 2); t.splice(i - 1, 3, o === '+' ? a + b : o === '-' ? a - b : a * b); } assert.equal(t.length, 1); return t[0]; };
const tokens = (s) => s.trim().split(/ +/).map((x) => (/^\d+$/.test(x) ? Number(x) : x));

/** Replaces the longest right side on top of the stack, unless a T has to wait. */
const parser = (q) => {
  const R = lines(q).map((l) => l.match(/^(\d) +(\w) → (.*)$/).slice(1)).map(([n, x, w]) => [Number(n), x, w.split(' ')]), t = grab(q.ask, /The text is ([^.]*)\./)[0].split(' '), st = [], before = [], used = [];
  for (const x of [...t, '#']) { for (;;) { const fit = R.filter(([, , w]) => w.length <= st.length && w.every((c, i) => c === st[st.length - w.length + i])).sort((a, b) => b[2].length - a[2].length)[0]; if (!fit || (st.at(-1) === 'T' && x === '*' && fit[1] === 'E')) break; st.splice(-fit[2].length, fit[2].length, fit[1]); used.push(fit[0]); } before.push(st.join(' ')); st.push(x); }
  assert.equal(st.join(' '), 'E #'); return { t, before, used };
};

// ---------- Programs with jumps. Is the value of x read on some way from the start of i?
const wanted = (P, i, x, seen = new Set()) => { if (seen.has(i)) return false; seen.add(i); if (P[i].use.includes(x)) return true; if (P[i].def.includes(x)) return false; return P[i].to.some((j) => wanted(P, j, x, seen)); };
const flow = (q) => rows(q).map(([, u, d, to]) => ({ use: names(u), def: names(d), to: to === 'end' ? [] : to.split(' or ').map((x) => Number(x) - 1) }));
const rounds = (P, order) => { let sets = P.map(() => ''), n = 0; for (;;) { n++; const was = sets.join('|'); sets = [...sets]; for (const i of order) sets[i] = 'abcde'.split('').filter((x) => P[i].use.includes(x) || (!P[i].def.includes(x) && P[i].to.some((j) => sets[j].includes(x)))).join(''); if (sets.join('|') === was) { sets.forEach((s, i) => assert.equal(s, 'abcde'.split('').filter((x) => wanted(P, i, x)).join(''))); return n; } } };
const vars = (s) => s.match(/\b[a-f]\b/g) ?? [];

// ---------- Objects and pointers
const world = (q) => { const { V, E } = graphOf(q), R = closure(V, E); return { V, E, R }; };
const held = (q) => grab(q.ask, /p points to (\w), and q to (\w)\./);
/** Frees one object with no pointer to it at a time, until there is none. */
const counting = (V, E, vars_) => { let left = [...V]; const count = (v) => E.filter(([a, b]) => b === v && left.includes(a)).length + vars_.filter((x) => x === v).length; for (;;) { const v = left.find((x) => count(x) === 0); if (!v) return { left, freed: V.filter((x) => !left.includes(x)), count }; left = left.filter((x) => x !== v); } };

export default {
  'pattern-to-machine': [
    (q) => uniq(ends(machine(q), grab(q.ask, /after reading (\w+)\?/)[0])).join(' '),
    (q) => { const M = machine(q), [w] = grab(q.claim, /reads (\w+)\./), wrong = []; let kind, z; q.lines.forEach((l, i) => { const [c, set] = grab(l, /next letter is (\w)\. After it the set is \{(.*)\}/), now = uniq(ends(M, w.slice(0, i + 1))); assert.equal(c, w[i]); if (set !== now.join(', ')) { wrong.push(i); const S = set.split(', '); kind = S.length < now.length ? 'is missing' : 'doesn’t belong'; [z] = kind === 'is missing' ? now.filter((v) => !S.includes(v)) : S.filter((v) => !now.includes(v)); } });
      assert.ok(wrong.length < 2); assert.equal(q.bad, wrong[0] ?? -1); if (wrong.length) assert.deepEqual(q.because.map((b, i) => (b.startsWith(`${z} ${kind}`) ? i : -1)).filter((i) => i >= 0), [q.right], q.because.join(' | ')); else assert.equal(q.right, -1); return null; },
    (q) => { const M = machine(q), S = new Set(), next = (Q, c) => uniq([...Q].flatMap((v) => M[v][c])).join(''); let level = new Set(['A']); for (let n = 0; n < 16; n++) { level.forEach((x) => S.add(x)); level = new Set([...level].flatMap((Q) => ['a', 'b'].map((c) => next(Q, c))).filter(Boolean)); } return [S.size, [...S].filter((Q) => [...Q].some((v) => M[v].good)).length]; },
  ],
  'fewest-states': [
    (q) => { const [n, , p] = q.ask.match(/exactly (\d+) letters fit the whole pattern (`)([ab|*()]+)`/).slice(1), re = new RegExp(`^(?:${p})$`); return words(Number(n)).filter((w) => re.test(w)).length; },
    (q) => { const M = machine(q), W = upto(6).flatMap(words), end = (v, w) => [...w].reduce((s, c) => M[s][c][0], v), mark = Object.fromEntries(Object.keys(M).map((v) => [v, W.map((w) => (M[end(v, w)].good ? 1 : 0)).join('')])), [x, y] = grab(q.ask, /shows that (\w) and (\w) are not alike/); return [new Set(Object.values(mark)).size, W[upto(W.length).find((i) => mark[x][i] !== mark[y][i])].length]; },
  ],
  'begins-with': [
    (q) => signs(heads(read(lines(q)), 'S')).join(' '),
    (q) => { const G = read(lines(q)), [X] = grab(q.ask, /made from (\w)\?/), out = new Set(); places(G).filter((p) => p[0] === X).forEach((p) => heads(G, p.slice(1)).forEach((c) => out.add(c))); return signs(out).join(' '); },
    (q) => { const G = read(lines(q)), fit = {}; places(G).forEach((p) => G[p[0]].forEach((w, i) => heads(G, w + p.slice(1)).forEach((c) => { (fit[p[0] + c] ??= new Set()).add(i); }))); return [Object.keys(fit).length, Object.values(fit).filter((x) => x.size > 1).length]; },
  ],
  'function-per-rule': [
    (q) => { const t = grab(q.ask, /called for (.*?)\? And/)[0], n = (re) => (t.match(re) ?? []).length, E = 1 + n(/\(/g), T = E + n(/[+-]/g); let d = 0, top = 0; for (const c of t) { if (c === '(') top = Math.max(top, ++d); if (c === ')') d--; } return [E, T, T + n(/\*/g), 3 * (top + 1)]; },
    (q) => { const R = lines(q).slice(0, 3).map((l) => [l.match(/[-+*]/)[0], l.includes('{') ? 'left' : 'right']), T = tokens(grab(q.ask, /these rules give for (.*?)\?/)[0]); return joinAll(T, R.reverse()); },
    (q) => { const S = Object.fromEntries(lines(q).slice(0, 3).map((l) => l.match(/^(\S) +strength (\d), groups from the (\w+)/).slice(1)).map(([o, p, side]) => [o, [Number(p), side]])), T = tokens(grab(q.ask, /parse\(1\) for (.*?)\. How/)[0]), open = [1]; let top = 1, last = 1; T.forEach((x) => { if (typeof x === 'number') { last = open.length; top = Math.max(top, last); return; } const [p, side] = S[x]; while (open.at(-1) > p) open.pop(); open.push(side === 'left' ? p + 1 : p); }); return [top, last]; },
    // Runs the functions from S, every choice, and stops a run at the first letter of the text. again: one is called while it is still open. call(x) says if x can end without a letter.
    (q) => { assert.match(q.ask, /starts with S\..* call itself again, perhaps through others, before the first letter of the whole text is read\./); return rows(q).filter(([, t]) => { const G = read(t.split('; ')); let again = false; const call = (x, open) => { if (open.includes(x)) { again = true; return false; } return G[x].map((w) => [...w].every((c) => isRule(c) && call(c, [...open, x]))).some(Boolean); }; call('S', []); return again; }).map((x) => x[0]).join(' '); },
  ],
  'push-or-join': [
    (q) => { const { t, before } = parser(q), [k, x] = grab(q.ask, /sign number (\d+), the (\S+), is put/); assert.equal(t[k - 1], x); return before[k - 1]; },
    (q) => { const { used } = parser(q), [k] = grab(q.ask, /replacement number (\d+)\?/); return [used.length, used[k - 1], used.filter((x) => x === 2).length]; },
    (q) => { const R = Object.fromEntries(rows(q).map(([o, ...x]) => [o, Object.fromEntries(['+', '-', '*'].map((c, i) => [c, x[i]]))])), T = tokens(grab(q.ask, /value does (.*?) get\? How many/)[0]); let st = [], top = 0; const join = () => { const [a, o, b] = st.slice(-3); st = [...st.slice(0, -3), joinAll([a, o, b], [['+-*', 'left']])]; }; T.forEach((x) => { if (typeof x !== 'number') while (st.length > 2 && R[st.at(-2)][x] === 'join') join(); st.push(x); top = Math.max(top, st.length); }); while (st.length > 1) join(); return [st[0], top]; },
  ],
  'needed-later': [
    (q) => { const P = flow(q), [k] = grab(q.ask, /start of block (\d)\?/); return 'abcde'.split('').filter((x) => wanted(P, k - 1, x)).join(' '); },
    (q) => { const P = flow(q); return [rounds(P, [0, 1, 2, 3, 4]), rounds(P, [4, 3, 2, 1, 0])]; },
    (q) => { let P = lines(q).map((l, i) => { const t = l.replace(/^\d+ +/, ''); if (t.startsWith('return')) return { use: vars(t), def: [], to: [] }; if (t.startsWith('if')) return { use: vars(t.split(':')[0]), def: [], to: [Number(t.match(/line (\d+)/)[1]) - 1, i + 1] }; const [d, e] = t.split(' = '); return { use: vars(e), def: [d], to: [i + 1] }; }); let first, all = 0; for (;;) { const dead = upto(P.length).filter((i) => P[i].def.length && !P[i].to.some((j) => wanted(P, j, P[i].def[0]))); first ??= dead.length; if (!dead.length) return [first, all]; all += dead.length; P = P.map((p, i) => (dead.includes(i) ? { use: [], def: [], to: p.to } : p)); } },
  ],
  'colours-for-registers': [
    (q) => { const L = lines(q).map((l) => l.replace(/^\d+ +/, '')).map((t) => (t.startsWith('return') ? { use: vars(t.slice(6)), def: [] } : { use: vars(t.split(' = ')[1]), def: [t[0]] })), later = (i, x) => { for (let j = i; j < L.length; j++) { if (L[j].use.includes(x)) return true; if (L[j].def.includes(x)) return false; } return false; }, E = new Set(); upto(L.length).forEach((i) => { const Z = 'abcdef'.split('').filter((x) => later(i, x)); Z.forEach((x) => Z.forEach((y) => { if (x < y) E.add(x + y); })); }); const [v] = grab(q.ask, /end at (\w)\?/); assert.deepEqual(vars(grab(q.ask, /later\. (.*?) have values/)[0]), 'abcdef'.split('').filter((x) => later(0, x))); return [E.size, [...E].filter((e) => e.includes(v)).length]; },
    (q) => { const { E } = graphOf(q), [K] = grab(q.ask, /There are (\d+) registers/), [x, y] = grab(q.ask, /The line (\w) = (\w) only/), F = new Set(E.map((e) => e.slice(0, 2).map((v) => (v === y ? x : v)).sort().join(''))), deg = (v) => [...F].filter((e) => e.includes(v)).length, N = [...F].filter((e) => e.includes(x)).map((e) => e.replace(x, '')); assert.ok(!E.some(([a, b]) => a + b === x + y || b + a === x + y)); return [N.length, N.filter((v) => deg(v) >= K).length]; },
    (q) => { const { V, E } = graphOf(q), [K] = grab(q.ask, /There are (\d+)\./), side = (v, S) => S.filter((u) => E.some(([a, b]) => (a === v && b === u) || (a === u && b === v))); let S = [...V].sort(), high = 0; const pile = []; while (S.length) { const m = Math.min(...S.map((v) => side(v, S).length)), v = S.find((u) => side(u, S).length === m); if (m >= K) high++; pile.push(v); S = S.filter((u) => u !== v); } const reg = {}; let out = 0; while (pile.length) { const v = pile.pop(), taken = side(v, Object.keys(reg)).map((u) => reg[u]), c = upto(K + 1, 1).find((x) => !taken.includes(x)); if (c) reg[v] = c; else out++; } return [high, out]; },
  ],
  'mark-and-sweep': [
    (q) => { const { V, R } = world(q), [a, b] = grab(q.ask, /variables point to (\w) and (\w)\./); return V.filter((v) => !R(a, v) && !R(b, v)).join(' '); },
    (q) => { const s = big(q.ask), [H, L] = grab(s, /room for (\d+) cells, and (\d+) of/), [m, w] = grab(s, /at (\d+) steps each, .* at (\d+) steps? each/), [c] = grab(s, /get by with (\d+) step/), cost = (h) => (m * L + w * h) / (h - L); let lo = L + 1, hi = 100 * L; while (lo < hi) { const x = Math.floor((lo + hi) / 2); if (cost(x) <= c) hi = x; else lo = x + 1; } return [cost(H), lo]; },
    (q) => { const { V, E } = world(q), [k, w, b, x] = grab(q.ask, /After (\d+) objects? (?:is|are) done, the program stores a pointer to (\w) in (\w), and then deletes the one in (\w)\./); let P = E.map((e) => e.slice(0, 2).join('')); const marked = ['A']; for (let i = 0; i < marked.length; i++) { if (i === k) { assert.ok(P.includes(x + w)); assert.ok(marked.indexOf(b) < k && marked.includes(b)); P = [...P.filter((e) => e !== x + w), b + w]; } P.filter((e) => e[0] === marked[i]).map((e) => e[1]).sort().forEach((v) => { if (!marked.includes(v)) marked.push(v); }); } const R = closure(V, P.map((e) => [...e])); assert.ok(P.includes(b + w)); return V.filter((v) => R('A', v) && !marked.includes(v)).join(' '); },
  ],
  'counting-pointers': [
    (q) => { const { V, E } = world(q), [p, z] = held(q); assert.equal(counting(V, E, [p, z]).freed.length, 0); return counting(V, E, [z]).freed.join(' '); },
    (q) => { const { V, E, R } = world(q), [, z] = held(q), C = counting(V, E, [z]); return judged(q, [[/^Counting frees (\w)$/, (m) => C.freed.includes(m[1])], [/sweeping would free (\w)$/, (m) => !R(z, m[1])], [/^The count of (\w) is (\d+) afterwards$/, (m) => { assert.ok(C.left.includes(m[1])); return C.count(m[1]) === Number(m[2]); }]]); },
    (q) => { const { V, E, R } = world(q), [, z] = held(q), C = counting(V, E, [z]), S = C.left.filter((v) => !R(z, v)); return [S.length, add(S.map(C.count))]; },
    (q) => { const T = rows(q).map(([v, c, to]) => [v, Number(c), names(to)]), own = (v) => T.filter((t) => t[2].includes(v)).length, stay = new Set(T.filter(([v, c]) => { assert.ok(c >= own(v)); return c > own(v); }).map((t) => t[0])); for (const v of stay) T.find((t) => t[0] === v)[2].forEach((u) => stay.add(u)); return T.map((t) => t[0]).filter((v) => !stay.has(v)).join(' '); },
  ],
};
