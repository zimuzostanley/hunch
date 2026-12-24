// Checks for the second-pass skills of chapter 31, by cutting strings up and comparing the pieces.
import assert from 'node:assert/strict';
import { dice, grab, judgeFlaw, once, only, plain, proved, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const flat = (q) => ({ ...q, claim: big(q.claim), lines: q.lines.map(big) });
/** All borders of s, longest first, by looking at every length. */
const bord = (s) => upto(s.length).reverse().filter((k) => k && s.startsWith(s.slice(s.length - k)));
/** The longest start of P that ends s. */
const tail = (P, s) => Math.max(...upto(P.length + 1).filter((k) => s.endsWith(P.slice(0, k))));
const hits = (P, T) => upto(T.length - P.length + 1).filter((s) => T.slice(s, s + P.length) === P);
const facts = () => once('strings', () => { const r = dice(5); for (let t = 0; t < 300; t++) { const P = upto(3 + Math.floor(r() * 7)).map(() => 'abc'[Math.floor(r() * (t % 2 ? 2 : 3))]).join(''); for (const q of upto(P.length).slice(1)) { const w = P.slice(0, q), [k = 0] = bord(w); assert.deepEqual(bord(w).slice(1), k ? bord(w.slice(0, k)) : []); for (const a of 'abc') if (P[q] !== a) assert.equal(tail(P, w + a), tail(P, P.slice(0, k) + a)); } } });

export default {
  'every-shift': [
    (q) => { const [, P, T] = q.ask.match(/P = (\w+) in T = (\w+)/); let c = 0; for (const s of upto(T.length - P.length + 1)) for (let j = 0; ; j++) { if (j === P.length) break; c++; if (T[s + j] !== P[j]) break; } return [hits(P, T).length, c]; },
    (q) => { const [n] = grab(q.ask, /of (\d+) letters a/), [k] = grab(q.ask, /has (\d+) letters a/), j = Number(q.ask.match(/then (\d+) more/)?.[1] ?? 0), P = 'a'.repeat(k) + 'b' + 'a'.repeat(j), look = new Array(n).fill(0); for (let s = 0; s + P.length <= n; s++) for (let i = 0; i < P.length; i++) { look[s + i]++; if (P[i] !== 'a') break; } return [look.reduce((a, b) => a + b, 0), look[n / 2]]; },
  ],
  'window-prints': [
    (q) => { const [n, m, p] = grab(big(q.ask), /about (\d+) windows of (\d+) letters.*modulo (\d+)/); return [n / p, (n + (n / p) * m) / n]; },
    // Write the windows out as numbers.
    (q) => { const [m, p, t, y, u] = grab(q.ask, /window of (\d+) digits.*modulo (\d+) is kept\. It was (\d+)\..* a (\d+) came .* it is (\d+)/), ok = new Set(); for (let w = 0; w < 10 ** m && ok.size < 10; w++) if (w % p === t && Number(String(w).padStart(m, '0').slice(1) + y) % p === u) ok.add(+String(w).padStart(m, '0')[0]); assert.equal(ok.size, 1); return [...ok][0]; },
    (q) => { const [m, N] = grab(q.ask, /picture of (\d+) × \d+ points inside one of (\d+)/); let a = 0, b = 0; for (let y = 0; y < N; y++) for (let x = 0; x + m <= N; x++) { a++; if (y + m <= N) b++; } return [a, b]; },
    (q) => judgeFlaw(q, [[/^If the pattern occurs/, true], [/^Then they also leave/, true], [/^So no occurrence is passed/, true], [/^So wherever the prints agree/, false, /can’t be turned round/], [/^Where the prints agree, the letters/, true], [/^Where the prints agree, the numbers/, false, /letters must decide/], [/right for any prime/, true], [/if no two windows/, false, /always right/]]),
    // Count the steps row by row and column by column, then raise q until the checks are cheap enough.
    (q) => { const s = big(q.ask), [m, N] = grab(s, /picture of (\d+) × \d+ points in one of (\d+)/), [p] = grab(s, /once in q = (\d+)/), [c] = grab(s, /costs (\d+) steps/); assert.equal(c, m * m); let work = 0, across = 0; for (let y = 0; y < N; y++) work += N; for (let x = 0; x + m <= N; x++) { work += N; across++; } const places = across ** 2; let z = 1; while ((places * c) / z > work) z++; return [work, places / p, z]; },
  ],
  'match-machine': [
    (q) => { const [, P] = q.ask.match(/P = (\w+)\./), [k] = grab(q.ask, /in state (\d+)\./); return [...'abc'].map((a) => tail(P, P.slice(0, k) + a)); },
    (q) => { const [m] = grab(q.ask, /has (\d+) characters/), A = +big(q.ask).match(/made of (?:the )?(\d+)/)[1]; return [A * m + A, m]; },
    // Of all strings of this length, the one whose machine has this table.
    (q) => { const R = rows(q).map((l) => l.map((x) => Number(x))), m = R.length - 1; let L = ['']; for (let i = 0; i < m; i++) L = L.flatMap((w) => [...'abc'].map((a) => w + a)); const ok = L.filter((P) => R.every(([k, ...to]) => [...'abc'].every((a, j) => tail(P, P.slice(0, k) + a) === to[j]))); assert.equal(ok.length, 1); return ok[0]; },
    (q) => { facts(); if (/^The machine/.test(q.claim)) return proved(q); const [, P, k, w, , j] = q.claim.match(/P = (\w+)\. In state (\d+) \(start (\w+)\) with the letter (\w).* from state (\d+)/); assert.equal(P.slice(0, k), w); assert.equal(bord(w)[0] ?? 0, +j); return proved(q); },
  ],
  borders: [
    (q) => bord(q.ask.match(/borders of (\w+),/)[1]).join(' '),
    (q) => { const [, P, k] = q.ask.match(/P = (\w+)\. The first (\d+)/), w = P.slice(0, k); const d = upto(+k + 1).slice(1).find((i) => P.startsWith(w.slice(i))); return [d, k - d]; },
    // Find a string with this table first, trying letter by letter.
    (q) => { const pi = rows(q).map((l) => Number(l[1])), [k] = grab(q.ask, /the first (\d+) letters, from/); let L = ['']; for (const p of pi) L = L.flatMap((w) => [...'ab'].map((a) => w + a)).filter((w) => (bord(w)[0] ?? 0) === p); assert.ok(L.length); return bord(L[0].slice(0, k)).join(' '); },
    (q) => { facts(); if (/^The longest/.test(q.claim)) { const [, P, k] = q.claim.match(/P = (\w+) has length (\d+)/); assert.equal(bord(P)[0], +k); return proved(q); } const [, P, k, d] = q.claim.match(/search for (\w+), the first (\d+) .* less than (\d+)/); assert.equal(upto(+k + 1).slice(1).find((i) => P.startsWith(P.slice(0, k).slice(i))), +d); return proved(q); },
  ],
  'fall-backs': [
    (q) => { const [, P, T] = q.ask.match(/P = (\w+) in T = (\w+)/); let c = 0; for (let s = 0; s + P.length <= T.length;) if (T.startsWith(P, s)) { c++; s += P.length; } else s++; return [hits(P, T).length, c]; },
    (q) => { const [i, k] = grab(q.ask, /read (\d+) letters .* q = (\d+) letters/); assert.ok(k < i); return [i - k, k]; },
    (q) => judgeFlaw(flat(q), [[/^Let q be/, true], [/at most 1\. So all/, true], [/raises q by 1\. So/, false, /doesn’t raise q/], [/by at least 1, since/, true], [/by exactly 1/, false, /fall by many/], [/^q can’t fall/, true], [/^One letter causes/, false, /Only the total/], [/^After each comparison/, true], [/^For each fall-back a whole/, false, /only one comparison/]]),
  ],
  'which-matcher': [
    (q) => { const a = q.ask, want = /can’t store/.test(a) ? /KMP/ : /exactly one look/.test(a) ? /Full table/ : /editor/.test(a) ? /Boyer/ : /forbidden words/.test(a) ? /Aho/ : /occur in both/.test(a) ? /Prints/ : /misread/.test(a) ? /Edit/ : /^Try/; return only(q, (o) => want.test(o)); },
    (q) => { const [, P, T] = q.ask.match(/look for (\w+) in (\w+)\./), m = P.length; let s = 0, c = 0, last; while (s + m <= T.length) { c++; last = s; const a = T[s + m - 1]; do s++; while (s <= last + m - 1 && P[last + m - 1 - s] !== a); } return [c, last]; },
  ],
};
