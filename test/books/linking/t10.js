// Chapter 10, worked out again from the wording and the pictures: stubs decoded from their words and bytes, tables walked by hand.
import { assert, grab, hexes, lines, plain, rows } from './kit.js';
const X = (s) => { const t = plain(String(s)).trim(); return BigInt(t.startsWith('0x') ? t : `0x${t}`); };
const NTH = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7 }, nthOf = (a) => NTH[grab(a, /the (first|second|third|fourth|fifth|sixth|seventh) function/)[0]];
const signed = (v, bits) => BigInt.asIntN(bits, v);
/** The address an adrp and an ldr reach, from the two words alone. */
const adrpLdr = (pc, w0, w1) => { const pages = signed((((w0 >> 5n) & 0x7ffffn) << 2n) | ((w0 >> 29n) & 3n), 21); return ((pc >> 12n) << 12n) + pages * 4096n + ((w1 >> 10n) & 0xfffn) * 8n; };
const armWords = (q) => lines(q).map((l) => { const m = l.match(/^([0-9a-f]+): ([0-9a-f]{8})/); assert.ok(m, l); return [X(m[1]), X(m[2])]; });
const xBytes = (q) => lines(q).map((l) => { const m = l.match(/^([0-9a-f]+): ((?:[0-9a-f]{2} )+) /); assert.ok(m, l); return [X(m[1]), m[2].trim().split(' ').map((b) => parseInt(b, 16))]; });
const le32 = (b, i) => signed(BigInt(b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) | (BigInt(b[i + 3]) << 24n), 32);
const dump = (ls) => ls.flatMap((l) => { const m = l.match(/^[0-9a-f]{8}: ((?:[0-9a-f]{2,4} ?)+)  /); assert.ok(m, l); return m[1].replaceAll(' ', '').match(/../g).map((b) => parseInt(b, 16)); });
const symsOf = (a) => Object.fromEntries(grab(a, /symbols are: (.*?)\. /)[0].split(', ').map((s) => s.split(' ')).map(([n, name]) => [n, name]));
const fact = (q, re) => { const r = rows(q).find((x) => re.test(plain(x[0]))); assert.ok(r, String(re)); return plain(r[1]); };
const STAGE = [/puts the return address/, /loads the slot/, /PLT0 saves/, /looks up/, /writes the address/, /first instruction of/, /goes back to main/];
export default {
  'arm-stub': [
    (q) => { const [plt, gp] = hexes(q.ask), k = BigInt(nthOf(q.ask)); return [plt + 32n + 16n * (k - 1n), gp + 24n + 8n * (k - 1n)]; },
    (q) => { const W = armWords(q); assert.equal(W.length, 4); return adrpLdr(W[0][0], W[0][1], W[1][1]); },
    (q) => { const W = armWords(q), [v] = hexes(q.ask); return [adrpLdr(W[0][0], W[0][1], W[1][1]), v]; },
    (q) => { const W = armWords(q); assert.equal(W.length, 2); return adrpLdr(W[0][0], W[0][1], W[1][1]); },
  ],
  'first-call': [
    (q) => { const L = X(fact(q, /in the file/)), at = fact(q, /^program loaded at/), bias = /linked/.test(at) ? 0n : X(at), lb = X(fact(q, /^lib\w+\.so loaded at/)), V = X(fact(q, /nm -D/)), lazy = fact(q, /^binding/) === 'lazy'; return [lazy ? bias + L : lb + V, lb + V]; },
    (q) => { const a = plain(q.ask), calls = new Set(grab(a, /in order: (.*?)\. Since/)[0].split(', ')); return [/lazily/.test(a) ? calls.size : 0, 0]; },
    (q) => { const a = plain(q.ask), m = Number(grab(a, /imports (\d+) functions/)[0]), dv = grab(a, /functions and (no|one|\d+) variable/)[0], d = dv === 'no' ? 0 : dv === 'one' ? 1 : Number(dv), now = /-z now|LD_BIND_NOW=1/.test(a), calls = new Set(grab(a, /in order: (.*?)\. How/)[0].split(', ')); return now ? [m + d, m + d] : [d, d + calls.size]; },
    (q) => { const name = grab(plain(q.ask), /program\. (\w+) has not been called/)[0], l = lines(q).find((x) => x.includes(`<${name}@plt>`)); assert.ok(l); return X(l.split(':')[0]) + 4n; },
    (q) => { const s = q.lines.map((l) => STAGE.findIndex((re) => re.test(l))); assert.ok(s.every((x) => x >= 0), q.lines.join('|')); assert.deepEqual(s, [...s].sort((a, b) => a - b)); assert.equal(new Set(s).size, s.length); return true; },
  ],
  'slot-to-name': [
    (q) => { const a = plain(q.ask), S = symsOf(a), slot = hexes(a).at(-1), row = rows(q).find((x) => X(x[0]) === slot); assert.ok(row); return S[String(X(row[1]) >> 32n)]; },
    (q) => { const a = plain(q.ask), S = symsOf(a), f = grab(a, /Which entry is for (\w+),/)[0], n = Object.keys(S).find((k) => S[k] === f), j = rows(q).findIndex((x) => X(x[0]) >> 32n === BigInt(n)), [gp] = hexes(a); assert.ok(j >= 0); return [j, gp + 24n + 8n * BigInt(j)]; },
    (q) => { const L = lines(q), e = dump(L.slice(1, 4)), at = L.indexOf('.dynstr:'), names = Object.fromEntries(L.slice(5, at).join('   ').split(/ {3}/).map((x) => x.split(': '))), str = dump(L.slice(at + 1)), n = e[12] | (e[13] << 8); let i = Number(names[String(n)]), s = ''; assert.ok(i > 0); while (str[i]) s += String.fromCharCode(str[i++]); return s; },
  ],
  'x86-plt': [
    (q) => { const B2 = xBytes(q), [at, b] = B2[1]; assert.deepEqual(b.slice(0, 2), [0xff, 0x25]); return at + 6n + le32(b, 2); },
    (q) => { const a = plain(q.ask), [plt] = hexes(a), k = nthOf(a); return [k - 1, plt + 16n * BigInt(k) + (/older program/.test(a) ? 6n : 0n)]; },
    (q) => { const L = lines(q), heads = L.map((l) => l.split(': ')[1].slice(0, 5)), key = heads.map((h) => (h.startsWith('f3') ? 'E' : h === 'ff 25' ? 'J' : h === 'ff 35' ? 'P' : h === 'ff 15' ? 'C' : h.startsWith('68') ? 'N' : h.startsWith('e9') ? 'G' : '?')).join('');
      const re = { EJ: /^a stub that code calls/, ENG: /^a lazy stub/, PJ: /^PLT0/, JNG: /^an old-style entry/, C: /^a call with no stub/ }[key]; assert.ok(re, key); return (o) => re.test(o); },
    (q) => { const R = Object.fromEntries(rows(q).map((x) => [x[0], X(x[1])])), k = BigInt(nthOf(plain(q.ask))); return [R['.plt.sec'] + 16n * (k - 1n), R['.got.plt'] + 24n + 8n * (k - 1n), R['.plt'] + 16n * k]; },
  ],
  'lazy-now': [
    (q) => { if (q.show.code) { assert.match(q.show.code, /no dynamic section/); return (o) => /^never/.test(o); }
      const file = rows(q).some((x) => /BIND_NOW|\bNOW\b/.test(x[1])), env = /LD_BIND_NOW=1/.test(plain(q.ask)); return (o) => (file ? /file itself asks/ : env ? /only the environment asks/ : /at its first call/).test(o); },
    (q) => { const a = plain(q.ask), c = q.show.code, lazy = /-z lazy/.test(a), isVar = /^extern int/.test(c), cond = c.match(/if \(argc > (\d+)\)/), said = grab(a, /run with (no|one|\d+) argument/)[0], argc = (said === 'no' ? 0 : said === 'one' ? 1 : Number(said)) + 1, called = !cond || argc > Number(cond[1]), L = c.split('\n'), last = L.findIndex((x) => /puts\("end"\)/.test(x)) < L.findIndex((x) => /\w+\(\);$/.test(x));
      return (o) => (isVar || !lazy ? /^only the error/ : !called ? /no error at all/ : last ? /^"start" and "end", then the error/ : /^"start", then the error/).test(o); },
    (q) => { const [start, size] = hexes(q.ask); return rows(q).filter((x) => X(x[2]) >= start + size).length; },
  ],
  'plt-self-test': [
    (q) => { const [at, w] = armWords(q)[0]; assert.equal(w >> 26n, 0x25n); return at + signed(w & 0x3ffffffn, 26) * 4n; },
    (q) => [X(fact(q, /^bl /)) + 4n, X(fact(q, /^\.plt$/)), X(fact(q, /loaded at/)) + X(fact(q, /nm -D/))],
    (q) => { const bias = X(fact(q, /^program loaded at/)); return [bias + X(fact(q, /^stub /)), bias + X(fact(q, /^\.plt, in the file/)), X(fact(q, /^lib\w+\.so loaded at/)) + X(fact(q, /nm -D/))]; },
  ],
};
